# Filas, Mensageria e Cache em Node.js – Guia Exaustivo para Estudo

## Índice

1. [Redis com ioredis](#1-redis-com-ioredis)
2. [Filas com BullMQ](#2-filas-com-bullmq)
3. [RabbitMQ](#3-rabbitmq)
4. [Kafka](#4-kafka)
5. [Quando Usar Cada Um](#5-quando-usar-cada-um)
6. [Cache: Estratégias e TTL](#6-cache-estratégias-e-ttl)
7. [Invalidação e Cache Stampede](#7-invalidação-e-cache-stampede)
8. [Cache Distribuído](#8-cache-distribuído)
9. [Idempotência](#9-idempotência)
10. [Outbox Pattern](#10-outbox-pattern)

---

## 1. Redis com ioredis

### Conexão

```typescript
import Redis from 'ioredis';

export const redis = new Redis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
});

redis.on('error', (err) => logger.error({ err }, 'redis'));
```

* O `ioredis` reconecta sozinho; sempre registre o evento `error`.
* Uma conexão por processo, reaproveitada. Conexões em modo `subscribe` e conexões de `BullMQ` bloqueantes precisam de conexão própria (`redis.duplicate()`).
* Chaves com namespace: `app:entidade:id` (ex.: `loja:produto:42`).

### Strings (valor, contador, lock simples)

```typescript
await redis.set('sessao:abc', JSON.stringify(sessao), 'EX', 3600);
const sessao = JSON.parse((await redis.get('sessao:abc')) ?? 'null');

await redis.incr('visitas:home');
await redis.incrby('estoque:42', -1);

// Só cria se não existir (NX), com expiração: base de lock e idempotência
const ok = await redis.set('lock:fatura:7', '1', 'EX', 30, 'NX'); // 'OK' ou null
```

### Lists (fila simples / pilha)

```typescript
await redis.lpush('fila:emails', JSON.stringify(job));
const item = await redis.brpop('fila:emails', 5); // bloqueia até 5 s
await redis.ltrim('ultimos:logs', 0, 99);          // mantém só os 100 últimos
```

* Sem ack nem retry: para trabalho real use BullMQ.
### Sets e Sorted Sets

```typescript
await redis.sadd('tags:post:1', 'node', 'redis'); // unicidade, presença online
await redis.zadd('ranking', 1500, 'ana');          // score + membro
```

---

## 2. Filas com BullMQ

### Por que filas

* Tirar trabalho lento do ciclo da requisição (e-mail, PDF, vídeo, webhook).
* Absorver picos: a fila bufferiza, os workers consomem no próprio ritmo.
* Retry automático, agendamento e isolamento de falhas.
* Escala: mais workers, mais vazão.

### Arquitetura

* **Queue**: produtor, adiciona jobs (na API).
* **Worker**: consumidor, processa (processo separado, escalável).
* **QueueEvents**: escuta eventos globais (completed, failed).
* Tudo persiste no Redis (configure persistência e `maxmemory-policy noeviction`).

### Produtor

```typescript
import { Queue } from 'bullmq';

const connection = { host: 'localhost', port: 6379 };

export const emailQueue = new Queue<{ para: string; template: string }>('email', {
  connection,
  defaultJobOptions: {
    attempts: 5,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: { age: 3600, count: 1000 },
    removeOnFail: { age: 7 * 24 * 3600 },
  },
});

await emailQueue.add('boas-vindas', { para: 'ana@x.com', template: 'welcome' });
```

* `removeOnComplete`/`removeOnFail` limitam o crescimento do Redis.
* O payload deve ser pequeno e serializável: envie IDs e busque os dados no worker.

### Worker

```typescript
import { Worker, UnrecoverableError } from 'bullmq';

const worker = new Worker<{ para: string; template: string }>(
  'email',
  async (job) => {
    const usuario = await buscarUsuario(job.data.para);
    if (!usuario) throw new UnrecoverableError('usuário não existe'); // não adianta repetir

    await job.updateProgress(50);
    await enviarEmail(job.data);
    return { enviadoEm: new Date().toISOString() };
  },
  { connection, concurrency: 10 },
);

worker.on('failed', (job, err) => logger.error({ jobId: job?.id, err }, 'job falhou'));
worker.on('error', (err) => logger.error({ err }, 'erro no worker'));
```

* `concurrency`: jobs paralelos por processo. Ideal para I/O; para CPU, use *sandboxed processors* (processo separado) ou mais processos.
* `UnrecoverableError` pula os retries restantes.
* Se o processo cair durante um job, o job é detectado como "stalled" e reenfileirado: o handler precisa ser **idempotente** (seção 9).

### Delayed e prioridade

```typescript
await queue.add('lembrete', data, { delay: 60 * 60 * 1000 }); // daqui 1 h
await queue.add('urgente', data, { priority: 1 });            // menor número = maior prioridade
await queue.add('x', data, { jobId: `pedido:${id}` });        // id fixo: não duplica job com mesmo id
```

* `jobId` customizado dá deduplicação simples na enfileiração.
* Prioridade tem custo; use só se necessário.

### Repeatable / Job Schedulers

```typescript
await queue.upsertJobScheduler(
  'relatorio-diario',
  { pattern: '0 8 * * *', tz: 'America/Sao_Paulo' }, // cron
  { name: 'gerar-relatorio', data: { tipo: 'diario' } },
);

await queue.upsertJobScheduler('healthcheck', { every: 60_000 }, { name: 'ping' });
```

* `upsertJobScheduler` é idempotente: pode ser chamado no boot de toda instância sem duplicar.
* (Versões antigas usavam `add(..., { repeat })`; em versões atuais prefira Job Schedulers.)

### Rate limit

```typescript
const worker = new Worker('api-externa', processar, {
  connection,
  limiter: { max: 10, duration: 1000 }, // 10 jobs por segundo, somando todos os workers
});
```

* O limite é global da fila (entre todos os workers).
* Para respeitar um 429 de API externa: `await worker.rateLimit(ms); throw Worker.RateLimitError();`.

### Dead Letter Queue (DLQ)

BullMQ mantém jobs que esgotaram tentativas no estado `failed`. Para um DLQ explícito:

```typescript
const dlq = new Queue('email-dlq', { connection });

worker.on('failed', async (job, err) => {
  if (job && job.attemptsMade >= (job.opts.attempts ?? 1)) {
    await dlq.add('falha-definitiva', {
      origem: job.queueName,
      data: job.data,
      erro: err.message,
      falhouEm: Date.now(),
    });
  }
});
```

* DLQ guarda o que precisa de intervenção humana ou reprocessamento manual.
* Alerte quando a DLQ crescer; DLQ ignorada é perda de dados silenciosa.
* `await job.retry()` reprocessa um job falho após corrigir a causa.

---

## 3. RabbitMQ

### Modelo

```
Producer → Exchange → (binding + routing key) → Queue → Consumer
```

* O produtor nunca publica direto na fila: publica numa **exchange**.
* A exchange roteia para filas conforme o tipo e as **bindings**.
* O consumidor lê da fila e dá **ack**.

| Exchange  | Roteamento                                              | Uso                               |
| --------- | ------------------------------------------------------- | --------------------------------- |
| `direct`  | routing key exata                                       | Tarefas por tipo                  |
| `topic`   | padrão com `*` e `#` (`pedido.*.criado`)                | Eventos por assunto               |
| `fanout`  | todas as filas ligadas                                  | Broadcast para vários serviços    |
| `headers` | cabeçalhos da mensagem                                  | Raro                              |

### Produtor e consumidor com amqplib

```typescript
import amqp from 'amqplib';

const conn = await amqp.connect(process.env.AMQP_URL!);
const ch = await conn.createChannel();

await ch.assertExchange('pedidos', 'topic', { durable: true });
await ch.assertQueue('faturamento', { durable: true });
await ch.bindQueue('faturamento', 'pedidos', 'pedido.criado');

// produtor
ch.publish('pedidos', 'pedido.criado', Buffer.from(JSON.stringify({ id: 1 })), {
  persistent: true,
  messageId: randomUUID(),
  contentType: 'application/json',
});

// consumidor
await ch.prefetch(10); // no máximo 10 mensagens sem ack por consumidor
await ch.consume('faturamento', async (msg) => {
  if (!msg) return;
  try {
    await faturar(JSON.parse(msg.content.toString()));
    ch.ack(msg);
  } catch (err) {
    ch.nack(msg, false, false); // false = não recolocar: vai para a DLX
  }
});
```

* Durabilidade exige três coisas: exchange `durable`, fila `durable` e mensagem `persistent`.
* `prefetch` controla backpressure: sem ele, o broker despeja tudo no consumidor.
* **ack** só depois de processar. Sem ack, a mensagem volta se a conexão cair (entrega at-least-once).
* `nack(requeue=true)` em erro permanente gera loop infinito: prefira DLX.

### Dead Letter Exchange e retry com delay

```typescript
await ch.assertExchange('pedidos.dlx', 'direct', { durable: true });
await ch.assertQueue('faturamento.dlq', { durable: true });
await ch.bindQueue('faturamento.dlq', 'pedidos.dlx', 'faturamento');

await ch.assertQueue('faturamento', {
  durable: true,
  arguments: {
    'x-dead-letter-exchange': 'pedidos.dlx',
    'x-dead-letter-routing-key': 'faturamento',
    'x-queue-type': 'quorum', // replicada, recomendada para dados importantes
  },
});
```

* Mensagem rejeitada (`nack` sem requeue), expirada (TTL) ou fila cheia vai para a DLX.
* Retry com atraso: fila de espera com `x-message-ttl` cuja DLX devolve para a fila original.
* Use filas **quorum** para alta disponibilidade (classic mirrored foi descontinuado).

---

## 4. Kafka

### Modelo

* **Tópico**: log de eventos imutável e ordenado, retido por tempo/tamanho (não é removido ao consumir).
* **Partição**: subdivisão do tópico. A ordem só é garantida **dentro** de uma partição.
* **Chave**: define a partição (`hash(key) % partições`). Mesma chave = mesma partição = ordem preservada por entidade.
* **Offset**: posição do consumidor em cada partição.
* **Consumer group**: conjunto de consumidores que dividem as partições de um tópico. Cada partição é lida por **um** consumidor do grupo.
* Grupos diferentes recebem o mesmo dado de forma independente (cada um com seus offsets).

* Máximo de consumidores úteis por grupo = nº de partições. Planeje partições para o paralelismo desejado.

### Cliente com kafkajs

```typescript
import { Kafka, CompressionTypes } from 'kafkajs';

const kafka = new Kafka({ clientId: 'api-pedidos', brokers: process.env.KAFKA_BROKERS!.split(',') });

// Produtor
const producer = kafka.producer({ idempotent: true });
await producer.connect();

await producer.send({
  topic: 'pedidos',
  compression: CompressionTypes.GZIP,
  messages: [
    { key: String(pedido.clienteId), value: JSON.stringify(pedido), headers: { 'event-id': randomUUID() } },
  ],
});
```

* A chave por `clienteId` garante que os eventos do mesmo cliente cheguem em ordem.
* `idempotent: true` evita duplicatas causadas por retries do produtor.
* `acks: -1` (all) e `min.insync.replicas` no broker para não perder dado.

### Consumidor

```typescript
const consumer = kafka.consumer({ groupId: 'faturamento' });
await consumer.connect();
await consumer.subscribe({ topic: 'pedidos', fromBeginning: false });

await consumer.run({
  partitionsConsumedConcurrently: 3,
  eachMessage: async ({ topic, partition, message }) => {
    const pedido = JSON.parse(message.value!.toString());
    await faturar(pedido); // se lançar erro, a mensagem será reprocessada
  },
});

process.on('SIGTERM', () => consumer.disconnect());
```

* O commit de offset é automático após o handler; se o handler falha, o consumidor reprocessa (at-least-once): faça o handler idempotente.
* Rebalanceamento ocorre quando consumidores entram/saem: handlers longos podem estourar `sessionTimeout`; chame `heartbeat()` em processamento demorado.
* Para ordem estrita, nunca processe mensagens da mesma partição em paralelo.

---

## 5. Quando Usar Cada Um

### Comparativo

| Critério               | BullMQ (Redis)                     | RabbitMQ                           | Kafka                                   |
| ---------------------- | ---------------------------------- | ---------------------------------- | --------------------------------------- |
| Modelo                 | Fila de jobs                       | Broker de mensagens com roteamento | Log distribuído particionado            |
| Mensagem após consumo  | Removida                           | Removida (ack)                     | Mantida (retenção); relê por offset     |
| Retry / delay          | Nativo                             | DLX + TTL (manual)                 | Manual (retry topics)                   |
| Agendamento / cron     | Nativo                             | Não                                | Não                                     |
| Roteamento             | Por fila                           | Rico (topic, fanout, headers)      | Por tópico/partição                     |
| Ordem                  | Por fila (sem concorrência)        | Por fila (1 consumidor)            | Por partição                            |
| Vazão                  | Alta (milhares/s)                  | Alta (dezenas de milhares/s)       | Muito alta (centenas de milhares+/s)    |
| Reprocessar histórico  | Não                                | Não                                | Sim                                     |
| Complexidade operação  | Baixa (já tem Redis)               | Média                              | Alta                                    |

### Guia de decisão

* **BullMQ**: jobs de background dentro de **uma aplicação** Node (e-mail, relatórios, thumbnails, webhooks), com retry, delay, cron e rate limit prontos. Ponto de partida padrão.
* **RabbitMQ**: comunicação entre **vários serviços/linguagens** com roteamento flexível, RPC, tarefas com prioridade, filas por consumidor. Mensagem é "tarefa a executar".
* **Kafka**: **stream de eventos** com alto volume, múltiplos consumidores independentes, reprocessamento/replay, event sourcing, pipelines de dados e analytics. Mensagem é "fato que aconteceu".
* Não precisa de nada disso? Uma tabela de jobs no Postgres com `FOR UPDATE SKIP LOCKED` atende muitos casos, sem infra extra.

---

## 6. Cache: Estratégias e TTL

### Cache-aside (lazy loading)

O padrão mais comum: a aplicação gerencia o cache.

```typescript
export async function buscarProduto(id: string): Promise<Produto | null> {
  const chave = `produto:${id}`;

  const emCache = await redis.get(chave);
  if (emCache) return JSON.parse(emCache);

  const produto = await db.produto.findUnique({ where: { id } });
  if (produto) await redis.set(chave, JSON.stringify(produto), 'EX', 300);
  return produto;
}
```

* Leitura: cache → miss → banco → preenche cache.
* Escrita: grava no banco e **invalida** a chave.
* Se o Redis cair, a aplicação continua funcionando (mais lenta): trate falha do cache como miss.

```typescript
async function lerCache(chave: string) {
  try {
    return await redis.get(chave);
  } catch (err) {
    logger.warn({ err }, 'cache indisponível');
    return null;
  }
}
```

### Write-through

```typescript
export async function atualizarProduto(id: string, dados: Partial<Produto>) {
  const atualizado = await db.produto.update({ where: { id }, data: dados });
  await redis.set(`produto:${id}`, JSON.stringify(atualizado), 'EX', 300);
  return atualizado;
}
```

* Escreve no banco e no cache na mesma operação: leituras seguintes já acham o dado fresco.
* Custo: toda escrita paga o cache, mesmo para dados que ninguém vai ler.
* Se a escrita no banco passa e a do cache falha, o cache fica desatualizado: o TTL é a rede de segurança.

### Estratégias de TTL

* Todo cache tem TTL, mesmo com invalidação ativa: é a rede de segurança.
* Escolha por tolerância de atraso do negócio, não por tamanho.

| Tipo de dado                  | TTL típico           |
| ----------------------------- | -------------------- |
| Catálogo / configuração       | 5 a 60 min           |
| Perfil de usuário             | 1 a 15 min           |
| Resultado de agregação pesada | 30 s a 5 min         |
| Sessão                        | Sliding (renova no uso) |
| "Não encontrado"              | 10 a 60 s            |
| Token/ticket de uso único     | 30 s a 5 min         |

* **Jitter** no TTL: evita expirar milhares de chaves ao mesmo tempo.

```typescript
const ttl = (base: number) => Math.round(base * (0.9 + Math.random() * 0.2));
await redis.set(chave, valor, 'EX', ttl(300));
```

* **Sliding expiration**: renove com `EXPIRE` a cada acesso (sessões).
* **TTL absoluto** + sliding: limite máximo de vida independente de uso.

---

## 7. Invalidação e Cache Stampede

### Invalidação

> "Há apenas duas coisas difíceis em ciência da computação: invalidação de cache e nomear coisas."

Abordagens, da mais simples à mais robusta:

* **Por TTL**: aceita dado velho por até N segundos. Simples e suficiente em muitos casos.
* **Explícita**: apaga a chave ao escrever.

```typescript
export async function atualizarPreco(id: string, preco: number) {
  await db.produto.update({ where: { id }, data: { preco } });
  await redis.del(`produto:${id}`, 'produtos:lista');
}
```

* **Por versão/namespace**: troca a versão em vez de apagar muitas chaves.

```typescript
const versao = (await redis.get('catalogo:versao')) ?? '1';
const chave = `catalogo:v${versao}:pagina:${pagina}`;

// invalidar tudo do catálogo = 1 operação
await redis.incr('catalogo:versao'); // chaves antigas expiram sozinhas por TTL
```

* **Por tags**: guarde as chaves de uma entidade num Set e apague em lote.

```typescript
await redis.sadd('tag:produto:42', chave);
// invalidar
const chaves = await redis.smembers('tag:produto:42');
if (chaves.length) await redis.del(...chaves, 'tag:produto:42');
```

* **Por evento**: um evento `produto.atualizado` (fila, Pub/Sub) dispara a invalidação em outros serviços/instâncias.

### Cache stampede (thundering herd)

Uma chave quente expira, e centenas de requisições batem no banco ao mesmo tempo para recalcular.

Defesas:

1. **TTL com jitter** (seção 6): evita expiração em massa.
2. **Coalescing local**: requisições concorrentes na mesma instância compartilham uma Promise.

```typescript
const emVoo = new Map<string, Promise<unknown>>();

export function singleflight<T>(chave: string, fn: () => Promise<T>): Promise<T> {
  const atual = emVoo.get(chave);
  if (atual) return atual as Promise<T>;
  const p = fn().finally(() => emVoo.delete(chave));
  emVoo.set(chave, p);
  return p;
}
```

3. **Lock distribuído**: só uma instância recalcula; as outras esperam ou servem o dado antigo.

```typescript
export async function cachedComLock<T>(chave: string, ttlSeg: number, carregar: () => Promise<T>): Promise<T> {
  const hit = await redis.get(chave);
  if (hit) return JSON.parse(hit);

  const token = randomUUID();
  const lockKey = `lock:${chave}`;
  const ganhou = await redis.set(lockKey, token, 'PX', 10_000, 'NX');

  if (ganhou) {
    try {
      const valor = await carregar();
      await redis.set(chave, JSON.stringify(valor), 'EX', ttl(ttlSeg));
      return valor;
    } finally {
      await liberarLock(lockKey, token); // script Lua: só apaga se for o dono
    }
  }

  await new Promise((r) => setTimeout(r, 100));
  return cachedComLock(chave, ttlSeg, carregar); // tenta de novo (limite tentativas em produção)
}
```

4. **Stale-while-revalidate**: sirva o valor expirado e renove em background (guarde `expiraEm` dentro do valor e dispare `singleflight` ao detectar expiração).
5. **Refresh antecipado** para chaves muito quentes (job que renova antes de expirar).

---

## 8. Cache Distribuído

### Invalidação entre instâncias (Pub/Sub)

* Cada instância pode ter um cache local (LRU de poucos segundos) na frente do Redis: absorve hot keys, mas fica desatualizado.
* Para invalidar em todas, publique a chave num canal e cada instância apaga a sua cópia.

```typescript
const sub = redis.duplicate();
await sub.subscribe('cache:invalidar');
sub.on('message', (_c, chave) => l1.delete(chave));

await redis.del(chave);
await redis.publish('cache:invalidar', chave);
```

* Redis Pub/Sub é fire-and-forget: quem estava desconectado perde a mensagem; o TTL curto do L1 cobre isso.

### Consistência e falhas

* Cache distribuído é eventualmente consistente com o banco: projete para isso.
* Falha do Redis: trate como miss, com timeouts curtos (`commandTimeout`) e circuit breaker para não derrubar a API junto.
* Evite que a aplicação dependa do cache para funcionar; dados que **não podem** sumir não pertencem ao cache.

---

## 9. Idempotência

### Idempotency-Key em APIs HTTP

```typescript
app.post('/pagamentos', requireAuth, async (req, res) => {
  const key = req.header('Idempotency-Key');
  if (!key) return res.status(400).json({ erro: 'Idempotency-Key obrigatório' });

  const chave = `idem:${req.user.id}:${key}`; // escopo por usuário
  const reservou = await redis.set(chave, JSON.stringify({ estado: 'processando' }), 'EX', 24 * 3600, 'NX');

  if (!reservou) {
    const anterior = JSON.parse((await redis.get(chave))!);
    if (anterior.estado === 'processando') return res.status(409).json({ erro: 'em processamento' });
    return res.status(anterior.status).json(anterior.corpo); // devolve a resposta original
  }

  try {
    const corpo = await criarPagamento(req.user.id, req.body);
    await redis.set(chave, JSON.stringify({ estado: 'concluido', status: 201, corpo }), 'EX', 24 * 3600);
    res.status(201).json(corpo);
  } catch (err) {
    await redis.del(chave); // permite nova tentativa
    throw err;
  }
});
```

* Compare também o hash do corpo: mesma chave com payload diferente deve retornar 422.
* Em operações financeiras, a fonte de verdade da idempotência é o **banco** (restrição única), o Redis é só otimização (ele pode perder dados).

### Idempotência no consumidor (banco)

Garantia mais forte: registre o ID da mensagem na **mesma transação** do efeito.

```typescript
export async function processarEvento(eventoId: string, pedido: Pedido) {
  await db.$transaction(async (tx) => {
    try {
      await tx.eventoProcessado.create({ data: { id: eventoId } }); // PK = eventoId
    } catch (e) {
      if (isUniqueViolation(e)) return; // já processado: ignora
      throw e;
    }
    await tx.fatura.create({ data: { pedidoId: pedido.id, valor: pedido.total } });
  });
}
```

* Se a transação falha, nenhum dos dois persiste; se o evento chegar de novo, a PK barra a duplicata.
* Limpe `evento_processado` por data (retenção maior que a janela de reentrega).
* Alternativas: `INSERT ... ON CONFLICT DO NOTHING`, versão/sequência no agregado.

---

## 10. Outbox Pattern

### O problema do dual write

```typescript
// Perigoso: duas escritas em sistemas diferentes, sem atomicidade
await db.pedido.create({ data: pedido });
await broker.publish('pedido.criado', pedido); // e se cair aqui? Pedido salvo, evento perdido
```

* Inverter a ordem também falha (evento publicado, pedido não salvo).
* Transação distribuída (2PC) entre banco e broker é impraticável.

### Solução

Grave o evento numa tabela **outbox** na mesma transação do dado de negócio. Um processo separado lê a outbox e publica no broker.

```
[API] --(1 transação)--> pedidos + outbox
                              |
              [Relay] lê outbox não publicada
                              |
                         publica no broker --> marca como publicada
```

### Escrita atômica

```typescript
export async function criarPedido(dados: NovoPedido) {
  return db.$transaction(async (tx) => {
    const pedido = await tx.pedido.create({ data: dados });
    await tx.outbox.create({
      data: {
        agregado: 'pedido',
        agregadoId: pedido.id,
        tipo: 'pedido.criado',
        payload: { id: pedido.id, clienteId: pedido.clienteId, total: pedido.total },
      },
    });
    return pedido;
  });
}
```

### Relay (publicador)

```typescript
import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function publicarPendentes(lote = 100) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `SELECT id, tipo, agregado_id, payload
         FROM outbox
        WHERE publicado_em IS NULL
        ORDER BY criado_em
        LIMIT $1
        FOR UPDATE SKIP LOCKED`, // vários relays em paralelo sem conflito
      [lote],
    );

    for (const ev of rows) {
      await producer.send({
        topic: 'pedidos',
        messages: [{ key: ev.agregado_id, value: JSON.stringify(ev.payload), headers: { 'event-id': ev.id, tipo: ev.tipo } }],
      });
    }

    if (rows.length) {
      await client.query('UPDATE outbox SET publicado_em = now() WHERE id = ANY($1)', [rows.map((r) => r.id)]);
    }
    await client.query('COMMIT');
    return rows.length;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

setInterval(() => publicarPendentes().catch((e) => logger.error({ e }, 'outbox')), 1000);
```

* `FOR UPDATE SKIP LOCKED` permite escalar relays sem pegar a mesma linha.
* Se o processo cair entre publicar e marcar, o evento é publicado **de novo**: entrega at-least-once. O consumidor precisa ser idempotente (seção 9), usando o `event-id` do header.
* A ordem por agregado é preservada usando a chave de partição = `agregado_id`.
* Com BullMQ como destino, o relay faz `queue.add(tipo, payload, { jobId: ev.id })`, e o `jobId` deduplica.
