# Performance em Node.js – Guia Prático

## Índice

1. [Medir antes de otimizar](#1-medir-antes-de-otimizar)
2. [Benchmark com autocannon](#2-benchmark-com-autocannon)
3. [Profiling de CPU](#3-profiling-de-cpu)
4. [Event loop e gargalos de CPU](#4-event-loop-e-gargalos-de-cpu)
5. [Cluster](#5-cluster)
6. [Worker Threads e Piscina](#6-worker-threads-e-piscina)
7. [Memory leaks](#7-memory-leaks)
8. [Garbage Collection e flags de memória](#8-garbage-collection-e-flags-de-memória)
9. [JSON e serialização](#9-json-e-serialização)
10. [Keep-alive e compressão](#10-keep-alive-e-compressão)
11. [N+1 e pool de conexões](#11-n1-e-pool-de-conexões)
12. [Checklist](#12-checklist)

---

## 1. Medir antes de otimizar

Otimização sem medição é palpite. O fluxo é sempre o mesmo:

1. Defina uma meta objetiva (ex.: p99 < 200 ms a 500 req/s).
2. Meça o estado atual com carga reproduzível.
3. Encontre o gargalo real (CPU, event loop, memória, banco, rede).
4. Mude **uma** coisa.
5. Meça de novo e compare.

Regras:

* Meça em build de produção (`NODE_ENV=production`), nunca em modo dev.
* Olhe percentis (p95, p99), não só a média.
* Benchmark na mesma máquina do app distorce resultado: use uma máquina separada para o gerador de carga quando possível.
* Na maioria das APIs o gargalo é o **banco de dados**, não o Node. Confirme antes de mexer no código.

Medição pontual no código:

```ts
import { performance } from 'node:perf_hooks';

const inicio = performance.now();
await executar();
console.log(`executar: ${(performance.now() - inicio).toFixed(1)} ms`);
```

Medição nomeada, visível em profilers:

```ts
performance.mark('db:start');
await db.query(sql);
performance.mark('db:end');
performance.measure('db', 'db:start', 'db:end');
```

---

## 2. Benchmark com autocannon

```bash
npm i -D autocannon

# 100 conexões, 30 segundos, 10 requisições em pipeline por conexão
npx autocannon -c 100 -d 30 -p 10 http://localhost:3000/users
```

POST com corpo:

```bash
npx autocannon -c 50 -d 20 -m POST \
  -H "content-type: application/json" \
  -b '{"name":"Ana","email":"ana@x.com"}' \
  http://localhost:3000/users
```

Como ler a saída:

| Campo | O que significa |
|---|---|
| Latency (2.5%, 50%, 97.5%, 99%) | Distribuição de latência; foque em 97.5% e 99% |
| Req/Sec | Throughput; compare entre execuções |
| Bytes/Sec | Volume de resposta |
| 2xx / non-2xx | Se houver erros, o número de req/s não vale |

Uso programático, útil em CI para falhar se regredir:

```ts
import autocannon from 'autocannon';

const r = await autocannon({ url: 'http://localhost:3000/users', connections: 100, duration: 20 });

if (r.latency.p99 > 200 || r.non2xx > 0) {
  console.error('Regressão de performance', r.latency.p99, r.non2xx);
  process.exit(1);
}
```

Cuidados:

* Faça aquecimento (warm-up) de 5–10 s: o JIT do V8 só otimiza código quente.
* Rode 3 vezes e use a mediana.
* Teste endpoints reais com autenticação e dados realistas, não só `/health`.

---

## 3. Profiling de CPU

### 3.1 `--prof` (profiler nativo do V8)

```bash
node --prof dist/server.js
# gere carga com autocannon, depois encerre o processo
node --prof-process isolate-*.log > profile.txt
```

O `profile.txt` tem seções `[Summary]`, `[JavaScript]`, `[C++]` e `[Bottom up (heavy) profile]`. Procure funções com alto `ticks` e GC alto.

### 3.2 `--inspect` e Chrome DevTools

```bash
node --inspect dist/server.js
# abra chrome://inspect → inspect → aba Performance/Profiler → Record
```

Em produção/containers, exponha a porta apenas via túnel (nunca publicamente):

```bash
node --inspect=127.0.0.1:9229 dist/server.js
ssh -L 9229:127.0.0.1:9229 usuario@servidor
```

Profile sob demanda sem DevTools:

```bash
node --cpu-prof --cpu-prof-dir=./profiles dist/server.js
# gera .cpuprofile; abra no DevTools (aba Performance → Load profile)
```

### 3.3 clinic.js

```bash
npm i -D clinic

npx clinic doctor  -- node dist/server.js   # diagnóstico geral: CPU, memória, event loop, handles
npx clinic flame   -- node dist/server.js   # flamegraph de CPU
npx clinic bubbleprof -- node dist/server.js # fluxo assíncrono, útil para esperas em I/O
```

Em outro terminal, rode o autocannon enquanto o clinic grava; ao parar (Ctrl+C) ele abre um relatório HTML.

* `doctor` aponta o tipo de problema e sugere a próxima ferramenta.
* `flame` mostra onde o tempo de CPU é gasto.
* `bubbleprof` mostra operações assíncronas encadeadas e lentas.

### 3.4 0x

```bash
npm i -D 0x
npx 0x -- node dist/server.js
# gere carga, Ctrl+C: abre flamegraph interativo
```

### 3.5 Lendo um flamegraph

* Eixo X: proporção de tempo (largura), **não** cronologia.
* Eixo Y: pilha de chamadas (embaixo é o chamador).
* Procure blocos **largos no topo**: são as funções que realmente consomem CPU.
* Blocos de `JSON.parse`, `RegExp`, `crypto`, `zlib` ou GC largos indicam o que atacar.

---

## 4. Event loop e gargalos de CPU

Node executa seu JavaScript em **uma thread**. Qualquer código síncrono longo bloqueia todas as requisições.

### 4.1 Medir o atraso do event loop

```ts
import { monitorEventLoopDelay } from 'node:perf_hooks';

const h = monitorEventLoopDelay({ resolution: 20 });
h.enable();

setInterval(() => {
  console.log({
    p50: h.percentile(50) / 1e6,
    p99: h.percentile(99) / 1e6,
    max: h.max / 1e6,
  }); // em ms
  h.reset();
}, 10_000).unref();
```

Referência: p99 acima de ~100 ms indica bloqueio. Exponha esses valores como métricas (Prometheus) e alerte.

### 4.2 Culpados comuns

| Causa | Solução |
|---|---|
| `fs.readFileSync`, `execSync`, `pbkdf2Sync` em request | Versões assíncronas |
| `JSON.parse`/`stringify` de payloads de MBs | Streaming, paginação, worker |
| Regex com backtracking catastrófico (ReDoS) | Reescrever, limitar entrada, `re2` |
| `for` sobre milhões de itens | Dividir em lotes com `setImmediate`, ou worker |
| Hash/compressão/criptografia pesada | Versões assíncronas (threadpool libuv) ou worker |
| Imagem/PDF/planilha gerados na request | Fila + worker |

### 4.3 Threadpool do libuv

`fs`, `crypto` (pbkdf2, scrypt, randomBytes), `zlib` e `dns.lookup` rodam no threadpool, com **4 threads por padrão**. Muitas operações simultâneas ficam em fila.

```bash
UV_THREADPOOL_SIZE=16 node dist/server.js   # máximo 1024; ajuste conforme medição
```

Defina antes de o processo iniciar (variável de ambiente), não via `process.env` no código.

---

## 5. Cluster

Uma instância Node usa um núcleo. O módulo `cluster` cria vários processos que compartilham a mesma porta.

```ts
// src/cluster.ts
import cluster from 'node:cluster';
import { availableParallelism } from 'node:os';

if (cluster.isPrimary) {
  const total = availableParallelism();
  for (let i = 0; i < total; i++) cluster.fork();

  cluster.on('exit', (worker, code) => {
    console.error(`worker ${worker.process.pid} saiu (${code}); recriando`);
    cluster.fork();
  });
} else {
  await import('./server.js'); // cada worker sobe o servidor
}
```

Pontos de atenção:

* Cada worker é um processo separado: **memória não é compartilhada**. Cache em memória, rate limit em memória e sessões em memória ficam inconsistentes; use Redis.
* WebSocket/SSE precisam de sticky session ou broker (Redis pub/sub).
* Jobs agendados (cron) devem rodar em um único processo, não em todos os workers.
* Aumento de throughput é perto de linear só para carga limitada por CPU.

### Cluster vs orquestrador

Em Kubernetes/ECS/Docker, prefira **um processo por container** e escale réplicas: o orquestrador já faz balanceamento, restart e limites de recursos. Use `cluster` (ou PM2 `-i max`) em VMs ou servidores únicos.

```bash
pm2 start dist/server.js -i max   # alternativa pronta ao código acima
```

Encerramento gracioso (vale para cluster e processo único):

```ts
const server = app.listen(3000);

process.on('SIGTERM', () => {
  server.close(() => process.exit(0));        // para de aceitar e espera requisições em curso
  setTimeout(() => process.exit(1), 10_000).unref(); // limite de segurança
});
```

---

## 6. Worker Threads e Piscina

Worker threads rodam JavaScript em threads separadas dentro do mesmo processo, ideais para **CPU-bound** (criptografia, parsing pesado, imagem, cálculo). Para I/O não ajudam: o event loop já resolve.

### 6.1 API nativa

```ts
// src/workers/fib.worker.ts
import { parentPort, workerData } from 'node:worker_threads';

const fib = (n: number): number => (n < 2 ? n : fib(n - 1) + fib(n - 2));
parentPort!.postMessage(fib(workerData.n));
```

```ts
// uso
import { Worker } from 'node:worker_threads';

function fibonacci(n: number): Promise<number> {
  return new Promise((resolve, reject) => {
    const w = new Worker(new URL('./workers/fib.worker.js', import.meta.url), { workerData: { n } });
    w.once('message', resolve);
    w.once('error', reject);
  });
}
```

Criar um worker por requisição é caro (dezenas de ms e ~MBs de memória). Use um **pool**.

### 6.2 Piscina

```bash
npm i piscina
```

```ts
// src/workers/hash.worker.ts
import { pbkdf2Sync } from 'node:crypto';

export default function ({ senha, salt }: { senha: string; salt: string }) {
  return pbkdf2Sync(senha, salt, 600_000, 64, 'sha512').toString('hex');
}
```

```ts
// src/infra/pool.ts
import Piscina from 'piscina';

export const pool = new Piscina({
  filename: new URL('../workers/hash.worker.js', import.meta.url).href,
  minThreads: 2,
  maxThreads: 4,         // em geral <= núcleos disponíveis
  maxQueue: 100,         // evita fila infinita
});
```

```ts
// uso em uma rota
app.post('/hash', async (req, res) => {
  try {
    const hash = await pool.run({ senha: req.body.senha, salt: 'abc' });
    res.json({ hash });
  } catch (e) {
    if (pool.queueSize >= 100) return res.status(503).json({ erro: 'ocupado' });
    throw e;
  }
});
```

### 6.3 Cluster ou workers?

| Cenário | Escolha |
|---|---|
| Aumentar throughput de requisições HTTP | Cluster/réplicas |
| Uma tarefa pesada isolada dentro da request | Worker threads (Piscina) |
| Isolar crash de código instável | Processos (child_process/cluster) |
| Trabalho longo e assíncrono | Fila (BullMQ) + processo worker |

---

## 7. Memory leaks

Sintoma: `heapUsed`/RSS cresce continuamente e não volta após GC; o processo reinicia por OOM.

### 7.1 Observar

```ts
setInterval(() => {
  const m = process.memoryUsage();
  console.log({
    rssMB: (m.rss / 1e6) | 0,
    heapUsedMB: (m.heapUsed / 1e6) | 0,
    externalMB: (m.external / 1e6) | 0,
  });
}, 30_000).unref();
```

* `heapUsed` sobe: objetos JS retidos.
* `external`/`arrayBuffers` sobem: Buffers retidos (streams não consumidos, uploads).
* `rss` sobe e heap não: memória nativa/fragmentação.

### 7.2 Heap snapshot

```ts
import { writeHeapSnapshot } from 'node:v8';

process.on('SIGUSR2', () => {
  console.log('snapshot:', writeHeapSnapshot());
});
```

```bash
node --heapsnapshot-signal=SIGUSR2 dist/server.js   # alternativa sem código
kill -USR2 <pid>
```

Procedimento (técnica dos 3 snapshots):

1. Suba o app e gere carga leve para estabilizar. Tire o snapshot A.
2. Gere carga por alguns minutos. Snapshot B.
3. Mais carga. Snapshot C.
4. No Chrome DevTools → Memory → carregue C e escolha **Comparison** com A/B.
5. Ordene por `# Delta` e `Retained Size`; abra os objetos que só crescem e leia a seção **Retainers** para ver quem os mantém vivos.

Atenção: gerar snapshot pausa o processo e consome memória extra (~2x o heap). Faça em uma réplica fora do balanceador.

### 7.3 Causas comuns

**Cache sem limite**

```ts
// vaza: cresce para sempre
const cache = new Map<string, User>();

// correto: LRU com limite e TTL
import { LRUCache } from 'lru-cache';
const cache = new LRUCache<string, User>({ max: 5000, ttl: 60_000 });
```

**Listeners nunca removidos**

```ts
// vaza: um listener novo por request
app.get('/x', (req, res) => {
  emitter.on('evento', () => res.write('...'));
});

// correto
app.get('/x', (req, res) => {
  const h = () => res.write('...');
  emitter.on('evento', h);
  res.on('close', () => emitter.off('evento', h));
});
```

O aviso `MaxListenersExceededWarning` é um sinal real, não ruído.

**Timers e intervals sem `clear`**

```ts
const t = setInterval(tick, 1000);
// ao encerrar o recurso: clearInterval(t)
```

**Closures capturando objetos grandes**

```ts
function handler(req: Request) {
  const corpo = req.bigPayload;            // 20 MB
  return () => corpo.id;                   // retém 20 MB inteiros; extraia só o id antes
}
```

**Variáveis globais e arrays acumuladores** (logs em memória, filas internas sem limite, `requests.push(...)`).

**Streams e conexões não fechadas**: stream aberta sem `destroy`, query sem liberar a conexão ao pool, `AbortController` não usado em `fetch` pendurado.

```ts
import { pipeline } from 'node:stream/promises';
await pipeline(origem, transformacao, destino); // fecha tudo, inclusive em erro
```

**`WeakMap`/`WeakRef`** para associar metadados a objetos sem impedir coleta:

```ts
const meta = new WeakMap<object, Meta>(); // entrada some quando a chave é coletada
```

---

## 8. Garbage Collection e flags de memória

O V8 usa GC geracional:

* **Young generation (scavenge)**: objetos novos; coleta rápida e frequente.
* **Old generation (mark-sweep-compact)**: objetos sobreviventes; coleta mais cara, com pausas curtas por ser incremental/concorrente.

Se muitos objetos de vida curta sobrevivem ao scavenge, eles são promovidos e o GC da old gen trabalha mais.

### 8.1 Flags úteis

```bash
# Limite do heap (MB). Padrão depende da memória disponível.
node --max-old-space-size=2048 dist/server.js

# Tamanho do semi-space da young gen (MB). Aumentar reduz promoções em apps com muita alocação
node --max-semi-space-size=64 dist/server.js

# Log de GC no stdout
node --trace-gc dist/server.js
```

Em containers: Node moderno respeita o limite do cgroup, mas defina o heap explicitamente em ~75% da memória do container (o resto é para buffers, código e stack).

```dockerfile
# container com 1 GB
ENV NODE_OPTIONS="--max-old-space-size=768"
```

### 8.2 Reduzir pressão no GC

* Evite criar objetos/arrays temporários em loops quentes (`map().filter().map()` encadeados sobre listas grandes).
* Reutilize `Buffer`s com `Buffer.allocUnsafe` apenas quando sobrescrever tudo; use streams em vez de carregar arquivos inteiros.
* Não aumente o heap para mascarar vazamento: ele só adia o OOM.
* `--expose-gc` e `global.gc()` manual: só para testes/benchmarks, nunca como solução em produção.

---

## 9. JSON e serialização

`JSON.stringify` e `JSON.parse` são síncronos e custam CPU proporcional ao tamanho.

### 9.1 Reduza o que serializa

* Selecione apenas as colunas necessárias na query (`select` do Prisma) em vez de devolver a entidade inteira.
* Pagine listas; limite o tamanho do corpo aceito (`express.json({ limit: '100kb' })`).
* Evite serializar o mesmo dado a cada request: cacheie o JSON já pronto (string) quando for estável.

```ts
let cacheJson: string | null = null;
app.get('/config', (_req, res) => {
  cacheJson ??= JSON.stringify(carregarConfig());
  res.type('json').send(cacheJson);
});
```

### 9.2 Serialização com schema

Com um schema, a serialização compila para uma função específica e fica várias vezes mais rápida que `JSON.stringify`. O Fastify faz isso nativamente com `fast-json-stringify`:

```ts
import fastJson from 'fast-json-stringify';

const stringify = fastJson({
  type: 'object',
  properties: {
    id: { type: 'integer' },
    name: { type: 'string' },
    email: { type: 'string' },
  },
});

res.type('json').send(stringify(user)); // também remove campos não declarados (evita vazar dados)
```

---

## 10. Keep-alive e compressão

### 10.1 Keep-alive no servidor

Reaproveitar conexões TCP evita handshakes repetidos. O Node já ativa keep-alive por padrão, mas os timeouts importam atrás de load balancer:

```ts
const server = app.listen(3000);

// deve ser MAIOR que o idle timeout do balanceador (AWS ALB = 60 s),
// senão o LB reutiliza uma conexão já fechada e retorna 502 intermitente
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;
```

### 10.2 Compressão

* Comprimir respostas de texto (JSON, HTML) reduz banda, mas gasta CPU.
* **Faça na borda** (Nginx, CDN, ALB) sempre que possível, liberando o processo Node.
* Se for no Node, use nível baixo e só acima de um tamanho mínimo:

```ts
import compression from 'compression';

app.use(
  compression({
    threshold: 1024, // não comprime respostas menores que 1 KB
    level: 4,        // equilíbrio velocidade/tamanho (padrão 6)
  }),
);
```

* Não comprima imagens, vídeos e arquivos já comprimidos.
* Brotli comprime mais que gzip, porém mais lento; use pré-compressão para estáticos.

---

## 11. N+1 e pool de conexões

### 11.1 N+1

Um N+1 acontece quando 1 query lista registros e outras N buscam dados relacionados.

```ts
// N+1: 1 + N queries
const posts = await prisma.post.findMany();
for (const p of posts) {
  p.autor = await prisma.user.findUnique({ where: { id: p.autorId } });
}

// 1 query com JOIN
const posts = await prisma.post.findMany({ include: { autor: true } });

// ou 2 queries em lote
const autores = await prisma.user.findMany({ where: { id: { in: posts.map((p) => p.autorId) } } });
const porId = new Map(autores.map((a) => [a.id, a]));
```

Como detectar: ative log de queries em desenvolvimento e conte as queries por requisição.

```ts
const prisma = new PrismaClient({ log: ['query'] });
```

Outras práticas de banco:

* Crie índices para colunas de `WHERE`, `JOIN` e `ORDER BY`; confirme com `EXPLAIN ANALYZE`.
* Prefira paginação por cursor a `OFFSET` alto.
* Consultas independentes em paralelo: `await Promise.all([a(), b()])`.
* Evite `await` em loop quando as operações são independentes.

### 11.2 Pool de conexões

Abrir conexão com o banco é caro; o pool as reaproveita.

```ts
import { Pool } from 'pg';

export const pool = new Pool({
  max: 10,                       // conexões por processo
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 2_000, // falha rápido em vez de enfileirar para sempre
});
```

Dimensionamento:

* O total de conexões = `max` × processos (cluster) × réplicas. Isso **não pode passar** do `max_connections` do Postgres (padrão 100).
* Pool grande demais piora a latência: o banco satura. Comece pequeno (10) e meça.
* Com muitas réplicas ou serverless, use um pooler externo (PgBouncer, Prisma Accelerate/RDS Proxy).
* No Prisma, o tamanho vem da URL: `?connection_limit=10&pool_timeout=10`.

Sempre libere a conexão:

```ts
const client = await pool.connect();
try {
  await client.query('BEGIN');
  // ...
  await client.query('COMMIT');
} catch (e) {
  await client.query('ROLLBACK');
  throw e;
} finally {
  client.release(); // sem isso o pool esgota e as requisições travam
}
```

Cache de leitura frequente (Redis ou LRU) alivia o banco antes de pensar em escalar.

---

## 12. Checklist

### Método

- [ ] Meta de latência/throughput definida
- [ ] Benchmark reproduzível (autocannon) com warm-up e dados realistas
- [ ] Gargalo confirmado por profiler (flamegraph/clinic), não por suposição
- [ ] Uma mudança por vez, com medição antes e depois

### Runtime

- [ ] `monitorEventLoopDelay` exposto como métrica com alerta
- [ ] Nenhuma API `*Sync` em caminho de request
- [ ] Trabalho CPU-bound em Piscina ou fila, com `maxQueue` definido
- [ ] Múltiplos núcleos aproveitados (réplicas, `cluster` ou PM2)
- [ ] Estado compartilhado fora da memória do processo (Redis)
- [ ] Encerramento gracioso em `SIGTERM`

### Memória

- [ ] `--max-old-space-size` em ~75% do limite do container
- [ ] Caches com limite e TTL
- [ ] Listeners, timers e streams liberados
- [ ] Alerta para crescimento contínuo de `heapUsed`
- [ ] Procedimento de heap snapshot conhecido pela equipe

### Rede e dados

- [ ] Respostas enxutas (select de campos, paginação)
- [ ] Serialização com schema nas rotas quentes
- [ ] `keepAliveTimeout` maior que o do load balancer
- [ ] Compressão na borda (ou `threshold` e `level` baixos no Node)
- [ ] Sem N+1; índices conferidos com `EXPLAIN ANALYZE`
- [ ] Pool dimensionado: `max` × processos × réplicas < `max_connections`
- [ ] Conexões sempre liberadas (`finally`)
