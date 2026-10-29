# Internals do Node.js, Sistemas Distribuídos e Engenharia de Escala

## Índice

1. [Arquitetura do Node.js](#1-arquitetura-do-nodejs)
2. [libuv e o event loop em detalhe](#2-libuv-e-o-event-loop-em-detalhe)
3. [Thread pool e worker threads](#3-thread-pool-e-worker-threads)
4. [V8: JIT, hidden classes e GC](#4-v8-jit-hidden-classes-e-gc)
5. [N-API e native addons](#5-n-api-e-native-addons)
6. [Diagnóstico e profiling](#6-diagnóstico-e-profiling)
7. [CAP e PACELC](#7-cap-e-pacelc)
8. [Modelos de consistência](#8-modelos-de-consistência)
9. [Consenso: Paxos e Raft](#9-consenso-paxos-e-raft)
10. [Replicação](#10-replicação)
11. [Sharding](#11-sharding)
12. [Relógios, ordenação e idempotência](#12-relógios-ordenação-e-idempotência)
13. [CDN e edge computing](#13-cdn-e-edge-computing)
14. [Load balancing](#14-load-balancing)
15. [Autoscaling](#15-autoscaling)
16. [Capacity planning e bilhões de requests](#16-capacity-planning-e-bilhões-de-requests)
17. [Checklist final](#17-checklist-final)

---

## 1. Arquitetura do Node.js

Node é a combinação de:

- **V8**: engine JavaScript do Chrome (compila e executa JS, gerencia memória).
- **libuv**: biblioteca C que fornece event loop, I/O assíncrono, thread pool, timers e sockets multiplataforma.
- **Bindings C++**: ponte entre JS e C/C++ (`fs`, `net`, `crypto`, `zlib`).
- **Bibliotecas embutidas**: OpenSSL, llhttp (parser HTTP), c-ares (DNS), zlib, nghttp2, ICU.
- **Core em JS** (`lib/`): módulos como `http`, `stream`, `events`, que usam os bindings.

Fluxo de uma chamada como `fs.readFile`:

```
JS (fs.readFile) → binding C++ (node_file.cc) → libuv (uv_fs_read)
   → thread pool executa read() bloqueante → callback na fila do event loop → JS
```

Ponto-chave: **JavaScript executa em uma única thread** (a main thread), mas o Node como processo usa várias threads (thread pool do libuv, threads do V8 para GC e compilação, workers).

---

## 2. libuv e o event loop em detalhe

O event loop é um laço que processa eventos em **fases**, cada uma com sua fila de callbacks. A cada iteração ("tick") ele percorre:

```
   ┌───────────────────────────┐
┌─▶│          timers           │  setTimeout / setInterval vencidos
│  └─────────────┬─────────────┘
│  ┌─────────────▼─────────────┐
│  │     pending callbacks     │  alguns erros de sistema (ex.: TCP ECONNREFUSED)
│  └─────────────┬─────────────┘
│  ┌─────────────▼─────────────┐
│  │       idle, prepare       │  uso interno
│  └─────────────┬─────────────┘
│  ┌─────────────▼─────────────┐
│  │           poll            │  novos eventos de I/O; calcula quanto bloquear
│  └─────────────┬─────────────┘
│  ┌─────────────▼─────────────┐
│  │           check           │  setImmediate
│  └─────────────┬─────────────┘
│  ┌─────────────▼─────────────┐
└──│      close callbacks      │  socket.on('close')
   └───────────────────────────┘
```

### Microtasks: entre as fases

Entre cada callback (desde o Node 11), o Node esgota duas filas antes de continuar:

1. `process.nextTick` (maior prioridade)
2. Microtasks de Promises (`.then`, `await`)

Ordem de execução:

```ts
setTimeout(() => console.log('timeout'), 0);
setImmediate(() => console.log('immediate'));
Promise.resolve().then(() => console.log('promise'));
process.nextTick(() => console.log('nextTick'));
console.log('sync');

// sync → nextTick → promise → timeout → immediate (timeout/immediate podem inverter no módulo principal)
```

Dentro de um callback de I/O, `setImmediate` **sempre** roda antes de `setTimeout(0)`, porque após a fase poll vem a fase check:

```ts
import { readFile } from 'node:fs';
readFile(import.meta.filename, () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate')); // sempre primeiro
});
```

### Poll em detalhe

- Se há callbacks de I/O prontos, executa-os.
- Se não há, mas existem `setImmediate` agendados, segue para a fase check.
- Se não há nada, **bloqueia** esperando I/O (epoll no Linux, kqueue no macOS, IOCP no Windows) até o próximo timer vencer.

Por isso o event loop não consome CPU quando está ocioso.

### Bloqueio do event loop

Qualquer CPU-bound síncrono (JSON gigante, regex catastrófico, `crypto.pbkdf2Sync`, loops) para **todas** as requests. Meça o atraso do loop:

```ts
import { monitorEventLoopDelay } from 'node:perf_hooks';

const h = monitorEventLoopDelay({ resolution: 20 });
h.enable();

setInterval(() => {
  console.log({
    p50: h.percentile(50) / 1e6,
    p99: h.percentile(99) / 1e6,   // ms
    max: h.max / 1e6,
  });
  h.reset();
}, 10_000);
```

Alerte quando o p99 passar de dezenas de milissegundos. Também existe `performance.eventLoopUtilization()` (ELU), útil como sinal de autoscaling.

---

## 3. Thread pool e worker threads

### 3.1 Thread pool do libuv

Operações que não têm API assíncrona nativa no SO vão para um pool de threads (padrão **4**):

- `fs` (quase tudo)
- `dns.lookup` (resolução via `getaddrinfo`)
- `crypto` (`pbkdf2`, `scrypt`, `randomBytes`, `randomFill`)
- `zlib`

Rede (sockets TCP/UDP/HTTP) **não** usa o pool: usa epoll/kqueue/IOCP diretamente.

Ajuste com `UV_THREADPOOL_SIZE` (máx. 1024), antes de qualquer uso do pool:

```bash
UV_THREADPOOL_SIZE=16 node dist/server.js
```

Sintoma de pool saturado: `bcrypt`, `fs` e `dns.lookup` ficam lentos juntos mesmo com CPU livre. Cuidado: aumentar sem critério só cria contenção; o ideal é próximo ao número de núcleos disponíveis.

Demonstração:

```ts
import { pbkdf2 } from 'node:crypto';

const start = Date.now();
for (let i = 1; i <= 8; i++) {
  pbkdf2('senha', 'sal', 500_000, 64, 'sha512', () => {
    console.log(`#${i}`, Date.now() - start, 'ms'); // 4 terminam juntos, depois os outros 4
  });
}
```

### 3.2 Worker threads

Para CPU-bound em JavaScript, use `worker_threads`: cada worker tem seu próprio isolate V8, event loop e heap.

```ts
// pool simples: piscina é a opção madura
import Piscina from 'piscina';

const pool = new Piscina({
  filename: new URL('./hash-worker.js', import.meta.url).href,
  maxThreads: 4,
});

const result = await pool.run({ data: 'conteúdo grande' });
```

```ts
// hash-worker.ts
import { createHash } from 'node:crypto';

export default ({ data }: { data: string }) =>
  createHash('sha256').update(data).digest('hex');
```

Comunicação:

- `postMessage` copia os dados (structured clone).
- `transferList` move `ArrayBuffer` sem copiar.
- `SharedArrayBuffer` + `Atomics` compartilha memória entre threads (precisa de sincronização).

---

## 4. V8: JIT, hidden classes e GC

### 4.1 Pipeline de execução

1. **Parser** gera a AST.
2. **Ignition** (interpretador) gera bytecode e executa, coletando feedback de tipos.
3. **Sparkplug** (compilador baseline) gera código de máquina rápido sem otimizações pesadas.
4. **Maglev** (compilador intermediário) otimiza código moderadamente quente.
5. **TurboFan** (compilador otimizador) gera código muito rápido para funções "quentes", baseado no feedback de tipos.
6. **Deoptimização**: se uma suposição falha (ex.: a função recebia sempre números e agora recebe string), o V8 descarta o código otimizado e volta ao interpretador.

Consequência prática: código com tipos **estáveis** (monomórfico) é muito mais rápido que código polimórfico.

### 4.2 Hidden classes (shapes) e inline caches

Objetos com as mesmas propriedades, criadas na mesma ordem, compartilham uma *hidden class*. O acesso `obj.x` vira um deslocamento fixo na memória, com cache (inline cache).

```ts
// BOM: mesma forma sempre
class Point { constructor(public x: number, public y: number) {} }

// RUIM: formas diferentes para o mesmo "tipo"
const a = { x: 1 }; a.y = 2;
const b = { y: 2 }; b.x = 1;      // ordem diferente => hidden class diferente
```

Evite:

- Adicionar/remover propriedades após criar o objeto (`delete obj.x` degrada para modo dicionário lento).
- Inicializar propriedades condicionalmente em ordens diferentes.
- Funções que recebem muitas formas de objeto (megamórfico).
- Arrays com "buracos" ou misturando tipos (`[1, 'a', {}]`), que perdem otimizações de elementos (SMI → double → generic).

Defina todas as propriedades no construtor, sempre na mesma ordem, com valor inicial (`null` em vez de ausente).

### 4.3 Garbage Collector

Heap em gerações (hipótese geracional: a maioria dos objetos morre jovem):

- **Young generation (Scavenger / semi-space)**: GC frequente, rápido, copia sobreviventes. Objetos que sobrevivem a duas coletas são promovidos.
- **Old generation (Mark-Sweep-Compact)**: coleta menos frequente, mais cara. Usa marcação incremental e concorrente e varredura paralela para reduzir pausas ("Orinoco").

Impacto: alocações em excesso aumentam a frequência de Scavenge; objetos de longa vida enchem o old space e provocam pausas maiores (latência de cauda).

---

## 5. N-API e native addons

Addons são módulos compilados em C/C++/Rust, carregados com `require('./addon.node')`. Casos reais: acesso a bibliotecas nativas, hardware, algoritmos CPU-bound críticos, reaproveitar código C existente.

### Opções de API

| API | Característica |
| --- | --- |
| **Node-API (N-API)** | ABI **estável**: o binário funciona entre versões do Node sem recompilar. Recomendada. |
| `node-addon-api` | Wrapper C++ sobre N-API, mais ergonômico |
| NAN / V8 direto | Acopla a versões do V8; quebra a cada atualização. Evitar |
| **napi-rs** (Rust) | Addons seguros em Rust sobre N-API; geração de tipos TS |
| WebAssembly | Alternativa portátil e sandboxada, sem compilar por plataforma |

### Exemplo com `node-addon-api`

```cpp
// src/addon.cc
#include <napi.h>

Napi::Number Fib(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() < 1 || !info[0].IsNumber()) {
    Napi::TypeError::New(env, "number esperado").ThrowAsJavaScriptException();
    return Napi::Number::New(env, 0);
  }
  int n = info[0].As<Napi::Number>().Int32Value();
  long a = 0, b = 1;
  for (int i = 0; i < n; i++) { long t = a + b; a = b; b = t; }
  return Napi::Number::New(env, a);
}

Napi::Object Init(Napi::Env env, Napi::Object exports) {
  exports.Set("fib", Napi::Function::New(env, Fib));
  return exports;
}

NODE_API_MODULE(addon, Init)
```

```json
// binding.gyp
{
  "targets": [{
    "target_name": "addon",
    "sources": ["src/addon.cc"],
    "include_dirs": ["<!@(node -p \"require('node-addon-api').include\")"],
    "defines": ["NAPI_DISABLE_CPP_EXCEPTIONS"]
  }]
}
```

```bash
npm i node-addon-api && npx node-gyp configure build
```

```ts
import { createRequire } from 'node:module';
const addon = createRequire(import.meta.url)('./build/Release/addon.node');
console.log(addon.fib(40));
```

---

---

## 6. Diagnóstico e profiling

| Necessidade | Ferramenta |
| --- | --- |
| CPU hotspots | `node --cpu-prof` (abre no DevTools), `0x`, `clinic flame` |
| Event loop atrasado | `clinic doctor`, `monitorEventLoopDelay` |
| Heap / vazamento | `--heapsnapshot-signal=SIGUSR2`, `v8.writeHeapSnapshot()`, DevTools Memory |
| GC | `node --trace-gc` |
| Contexto assíncrono | `AsyncLocalStorage` (traceId por request) |
| Carga | `autocannon`, `k6`, `wrk` |

Fluxo: reproduza carga (`npx autocannon -c 100 -d 30 http://localhost:3000/orders`), gere o flame graph, ache a função dominante, otimize e meça de novo. Nunca otimize sem medir, e nunca exponha `--inspect` publicamente.

---

## 7. CAP e PACELC

Em um sistema distribuído, **partições de rede acontecem**. O teorema CAP diz que, durante uma partição, você escolhe entre:

- **Consistency (C)**: toda leitura vê a escrita mais recente (linearizabilidade).
- **Availability (A)**: toda requisição a um nó saudável recebe resposta.
- **Partition tolerance (P)**: o sistema continua operando apesar da perda de mensagens entre nós. Não é opcional.

Logo, a escolha real é **CP** ou **AP** durante a partição.

- **CP**: recusa requisições (ou bloqueia) para não devolver dado inconsistente. Ex.: etcd, ZooKeeper, HBase, bancos com consenso (Spanner, CockroachDB).
- **AP**: continua respondendo, possivelmente com dado defasado, e reconcilia depois. Ex.: Cassandra, DynamoDB (padrão), Riak.

### PACELC

CAP só trata o caso de falha. PACELC acrescenta o dia a dia: se há **P**artição, escolha **A** ou **C**; **E**lse (sem partição), escolha **L**atência ou **C**onsistência.

- Replicar de forma síncrona = mais consistência, mais latência.
- Replicar de forma assíncrona = baixa latência, risco de leituras defasadas ou perda em failover.

Decida por operação, não pelo sistema inteiro: saldo bancário pede consistência; contagem de likes aceita consistência eventual.

---

## 8. Modelos de consistência

Do mais forte ao mais fraco:

| Modelo | Garantia | Custo |
| --- | --- | --- |
| **Linearizável** | Comporta-se como uma única cópia; ordem real do tempo respeitada | Alta latência, coordenação |
| **Sequencial** | Todos veem a mesma ordem das operações (não necessariamente a do tempo real) | Alto |
| **Causal** | Operações causalmente relacionadas são vistas na ordem correta | Médio |
| **Read-your-writes** | Você sempre lê o que acabou de escrever | Baixo |
| **Monotonic reads** | Você nunca "volta no tempo" em leituras sucessivas | Baixo |
| **Eventual** | Sem novas escritas, todas as réplicas convergem | Mínimo |

---

## 9. Consenso: Paxos e Raft

**Consenso**: vários nós concordam em um valor (ou uma sequência de comandos) mesmo com falhas de nós e mensagens perdidas. É a base de eleição de líder, replicação de log e armazenamentos consistentes (etcd, Consul, Kafka KRaft, CockroachDB).

Premissa: com `N = 2f + 1` nós, o sistema tolera `f` falhas. Cluster de 3 tolera 1; de 5 tolera 2. Exige **quórum** (maioria) para progredir.

### Raft (desenhado para ser compreensível)

Três papéis: **Follower**, **Candidate**, **Leader**. Três subproblemas:

1. **Eleição de líder**: followers sem notícias do líder dentro de um timeout aleatório viram candidatos, incrementam o **term** (época) e pedem votos. A maioria elege o líder daquele term.
2. **Replicação de log**: apenas o líder aceita escritas, adiciona ao log e envia `AppendEntries` aos followers. A entrada é **committed** quando replicada na maioria; só então é aplicada à máquina de estados.
3. **Segurança**: um candidato só ganha se seu log estiver pelo menos tão atualizado quanto o da maioria, garantindo que um líder novo contém todas as entradas já commitadas.

Esboço do ciclo:

```
Cliente → Líder: SET x=1
Líder: append no log (term 3, index 17)
Líder → Followers: AppendEntries
Maioria confirma → Líder marca index 17 como committed, aplica, responde ao cliente
Líder cai → timeout → novo candidato (term 4) → maioria vota → novo líder
```

### O que isso significa para quem usa Node

Você raramente implementa Raft; você **usa** quem o implementa.

- Coordenação, configuração, eleição de líder e locks: etcd, Consul, ZooKeeper.
- Bancos distribuídos com consenso: CockroachDB, YugabyteDB, TiDB, Spanner.
- Filas/logs: Kafka (KRaft), RabbitMQ quorum queues, NATS JetStream.
- Use clusters com número **ímpar** de nós, em zonas diferentes, e entenda que perder o quórum significa indisponibilidade (escolha CP).
- Eleição de líder em um job único: use lease com TTL no etcd/Redis ou advisory lock do PostgreSQL (`pg_try_advisory_lock`), com ciência de suas limitações.

```ts
// líder único para um cron entre N réplicas, usando advisory lock do Postgres
const [{ locked }] = await prisma.$queryRaw<{ locked: boolean }[]>`
  SELECT pg_try_advisory_lock(42) AS locked`;
if (locked) await runScheduledJob();
```

Falhas bizantinas (nós maliciosos) exigem outros protocolos (PBFT, blockchains); Paxos e Raft assumem que nós falham por parada, não que mentem.

---

## 10. Replicação

Copiar dados em múltiplos nós para **disponibilidade**, **durabilidade** e **escala de leitura**.

### Topologias

- **Líder-seguidor (primário/réplicas)**: escritas no líder; réplicas leem. É o padrão em PostgreSQL/MySQL.
  - Replicação **síncrona**: não perde dados no failover, mas aumenta a latência de escrita.
  - Replicação **assíncrona**: rápida, mas pode perder as últimas escritas em failover e causa *replication lag*.
- **Multi-líder**: várias regiões aceitam escrita; exige resolução de conflitos (last-write-wins, CRDTs, merge customizado).
- **Sem líder (Dynamo-style)**: escrita e leitura em quóruns (`W + R > N` garante interseção); usado por Cassandra e DynamoDB.

### Quóruns

Com `N` réplicas, escreva em `W` e leia de `R`. Se `W + R > N`, a leitura intersecta a última escrita. Exemplo `N=3, W=2, R=2`: tolera 1 nó fora, com consistência forte na prática.

### Cuidados

- **Replication lag**: monitore (`pg_stat_replication`); leituras críticas vão ao primário.
- **Failover**: automatizado (Patroni, RDS Multi-AZ); aplicações devem **reconectar** e retentar operações idempotentes.
- **Split-brain**: dois nós acreditando ser líder. Evitado com quórum/fencing.
- **Cache**: cache também é uma réplica e pode estar defasado; defina TTL e invalidação por evento.

---

## 11. Sharding

Particionar dados **horizontalmente** em vários bancos/nós, de modo que cada um guarde um subconjunto. Usa-se quando um único nó (mesmo com réplicas) não aguarda mais volume de escrita ou dados.

Antes de shardear: índices, cache, réplicas de leitura, particionamento nativo de tabela, arquivamento de dados antigos e escalar verticalmente. Sharding aumenta muito a complexidade.

### Estratégias

| Estratégia | Como | Prós | Contras |
| --- | --- | --- | --- |
| **Hash** | `hash(chave) % N` | Distribui bem | Resharding muda quase tudo |
| **Consistent hashing** | Anel de hash com nós virtuais | Adicionar nó move só ~1/N das chaves | Mais complexo |
| **Range** | Faixas de chave | Consultas por faixa eficientes | Hotspots (ex.: IDs crescentes) |
| **Diretório/lookup** | Tabela mapeia chave → shard | Flexível (ex.: tenant → shard) | Ponto central a manter |
| **Geográfico** | Por região | Latência e residência de dados | Distribuição desigual |

### Consistent hashing: o anel com nós virtuais

Com `hash(chave) % N`, trocar `N` de 4 para 5 muda o destino de ~80% das chaves: num cache, é uma enxurrada de misses; num banco, uma migração gigante. O **consistent hashing** resolve isso:

1. O espaço de hash (0 a 2^32 - 1) é tratado como um **anel**.
2. Cada nó é posicionado no anel por `hash(nó)`.
3. Uma chave pertence ao **primeiro nó encontrado andando no sentido horário** a partir de `hash(chave)`.
4. Ao adicionar ou remover um nó, só as chaves do trecho vizinho mudam de dono (~1/N do total).

Com poucos nós, as posições ficam desiguais e um nó pode receber muito mais chaves que os outros. A correção são os **nós virtuais** (vnodes): cada nó físico ocupa dezenas ou centenas de pontos do anel (`hash("nó-a#0")`, `hash("nó-a#1")`, ...), o que espalha a carga e faz a carga de um nó removido se distribuir entre vários vizinhos, e não sobre um só. Também permite pesos: um nó maior recebe mais vnodes.

```ts
import { createHash } from 'node:crypto';

// 32 bits iniciais do MD5: distribuição uniforme e determinística entre processos (não use para segurança)
const hash32 = (value: string) => createHash('md5').update(value).digest().readUInt32BE(0);

export class HashRing {
  private ring: { point: number; node: string }[] = []; // sempre ordenado por point
  private nodes = new Set<string>();

  constructor(nodes: string[] = [], private readonly vnodes = 150) {
    nodes.forEach((n) => this.add(n));
  }

  add(node: string, weight = 1) {
    if (this.nodes.has(node)) return;
    this.nodes.add(node);
    for (let i = 0; i < this.vnodes * weight; i++) {
      this.ring.push({ point: hash32(`${node}#${i}`), node });
    }
    this.ring.sort((a, b) => a.point - b.point);
  }

  remove(node: string) {
    this.nodes.delete(node);
    this.ring = this.ring.filter((e) => e.node !== node);
  }

  // dono da chave: busca binária pelo primeiro ponto >= hash(chave), com volta ao início do anel
  get(key: string): string {
    if (this.ring.length === 0) throw new Error('Anel vazio');
    const h = hash32(key);
    let lo = 0;
    let hi = this.ring.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (this.ring[mid].point < h) lo = mid + 1;
      else hi = mid;
    }
    return this.ring[lo % this.ring.length].node;
  }

  // N nós distintos para replicação: segue o anel pulando vnodes do mesmo nó físico
  getReplicas(key: string, count: number): string[] {
    const h = hash32(key);
    let start = this.ring.findIndex((e) => e.point >= h);
    if (start === -1) start = 0;
    const found = new Set<string>();
    for (let i = 0; i < this.ring.length && found.size < Math.min(count, this.nodes.size); i++) {
      found.add(this.ring[(start + i) % this.ring.length].node);
    }
    return [...found];
  }
}
```

Uso e verificação de que só uma fração das chaves muda de dono:

```ts
const ring = new HashRing(['cache-1', 'cache-2', 'cache-3', 'cache-4']);
const keys = Array.from({ length: 100_000 }, (_, i) => `user:${i}`);

const before = new Map(keys.map((k) => [k, ring.get(k)]));
ring.add('cache-5');
const moved = keys.filter((k) => ring.get(k) !== before.get(k)).length;
console.log(`${((moved / keys.length) * 100).toFixed(1)}% das chaves mudaram`); // ~20% (1/5), contra ~80% com hash % N

ring.getReplicas('user:42', 2); // ex.: ['cache-3', 'cache-1']
```

Pontos de atenção:

- O custo de `get` é O(log V) (V = nós x vnodes); o `sort` em `add`/`remove` é raro e aceitável. Com milhares de nós, use uma estrutura incremental.
- Todos os clientes precisam da **mesma lista de nós, vnodes e função de hash**; senão roteiam a mesma chave para lugares diferentes. Mantenha a configuração em um registro único (etcd, config) e versionada.
- Ao mudar o anel, os dados nos nós antigos ficam órfãos: em cache, deixe expirar; em banco, é preciso **migrar** as faixas movidas (e dual-read durante a transição).
- Chave quente (hot key) não é resolvida pelo anel: um único usuário gigante continua caindo em um nó. Use réplicas de leitura ou divida a chave (`key#0..k`).
- Já está pronto em Redis Cluster (16384 *hash slots*, variante com slots fixos), Cassandra, DynamoDB e `ketama` em clientes de memcached; implemente você mesmo só quando o roteamento é da aplicação (sharding manual, afinidade de WebSocket, cache local por instância).

### Escolha da shard key

A decisão mais importante e difícil de reverter:

- Alta **cardinalidade** e distribuição uniforme.
- Presente nas consultas mais frequentes (evita *scatter-gather*).
- Estável (não muda após a criação).
- Evite chaves monotônicas (timestamp/auto-incremento) com sharding por range: todas as escritas caem no último shard.
- Em SaaS, `tenantId` costuma ser a chave natural.

---

---

## 12. Relógios, ordenação e idempotência

- Relógios físicos divergem (NTP, saltos para trás): não use `Date.now()` para ordenar eventos entre máquinas. Use relógios lógicos (Lamport, vector clocks) ou a ordem por partição de um log (Kafka).
- Entrega: *at-most-once* (pode perder), *at-least-once* (pode duplicar). *Exactly-once* na prática é at-least-once com processamento **idempotente**.
- Idempotência: chave por operação, upsert ou constraint única na tabela de eventos processados.

```ts
await prisma.$transaction(async (tx) => {
  await tx.processedEvent.create({ data: { id: event.id } }); // PK única: lança P2002 se repetido
  await applyEvent(tx, event);
});
```

- Falácias da computação distribuída: a rede não é confiável, a latência não é zero, a topologia muda. Projete com timeouts, retries e reconciliação.

---

## 13. CDN e edge computing

### 13.1 CDN

Rede de servidores (PoPs) distribuídos geograficamente que **cacheiam conteúdo perto do usuário**.

Benefícios: latência menor, menos carga na origem, absorção de picos e ataques DDoS, TLS terminado na borda.

Hierarquia: usuário → **PoP de borda** → **cache regional (origin shield)** → origem. O shield concentra cache misses e protege a origem.

### Cache efetivo

```ts
// estáticos com hash no nome: cache longo e imutável
reply.header('Cache-Control', 'public, max-age=31536000, immutable');

// API pública cacheável por pouco tempo, com revalidação em segundo plano
reply.header('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');

// dado do usuário: nunca em cache compartilhado
reply.header('Cache-Control', 'private, no-store');
```

- `s-maxage` vale para caches compartilhados (CDN); `max-age` para o navegador.
- `stale-while-revalidate` e `stale-if-error` mantêm a disponibilidade quando a origem falha.
- **ETag/Last-Modified** habilitam `304 Not Modified`.
- `Vary` define as dimensões da chave de cache (cuidado: `Vary: Cookie` anula o cache).
- Normalize a **cache key** (ordem de query strings, ignore parâmetros de tracking).
- **Invalidação**: prefira versionar URLs; purga por *surrogate keys/tags* para conteúdo dinâmico.
- Nunca cacheie respostas com `Set-Cookie` ou dados autenticados em cache compartilhado.

### 13.2 Edge computing

Executar código **na borda** da CDN (Cloudflare Workers, Lambda@Edge, CloudFront Functions, Vercel/Netlify Edge, Deno Deploy), próximo ao usuário.

Bons usos: autenticação/validação de token, redirects, reescrita de URL, A/B testing, geolocalização, personalização leve, rate limiting, cache programável.

Limitações: runtime restrito (APIs Web, não todo o Node), tempo e memória limitados, banco centralizado distante (a latência volta). Use bancos globais ou réplicas regionais (D1, Turso, DynamoDB Global Tables) e cache na borda para dados de leitura.

```ts
// Cloudflare Worker: cache na borda para uma API
export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const cache = caches.default;
    const hit = await cache.match(req);
    if (hit) return hit;

    const res = await fetch(`${env.ORIGIN}${new URL(req.url).pathname}`, req);
    const out = new Response(res.body, res);
    out.headers.set('Cache-Control', 'public, s-maxage=60');
    ctx.waitUntil(cache.put(req, out.clone()));
    return out;
  },
};
```

---

## 14. Load balancing

Distribui requisições entre instâncias para escalar e tolerar falhas.

### Camadas

- **L4 (TCP/UDP)**: decide por IP/porta; rápido, não vê HTTP (NLB, HAProxy em modo TCP).
- **L7 (HTTP)**: roteia por host, path, header, cookie; pode terminar TLS, fazer retry e limitar taxa (ALB, NGINX, Envoy, Traefik).

### Algoritmos

- **Round robin** e **weighted round robin**: simples; bom com requests homogêneas.
- **Least connections**: melhor com requests de duração variável ou conexões longas (WebSocket).
- **Power of two choices**: sorteia dois nós e escolhe o menos carregado; ótima distribuição com pouca coordenação.
- **IP hash / consistent hash**: afinidade por cliente ou chave (cache local, WebSocket).
- **Latência/EWMA**: prefere o nó mais rápido.

### Health checks e conexões

- Ativo (o LB consulta `/health/ready`) e passivo (remove nó após erros consecutivos).
- **Connection draining** (*deregistration delay*): ao remover um nó, deixa terminar as requests em andamento. Combine com graceful shutdown no Node.
- **Keep-Alive**: configure o timeout do Node **maior** que o do LB, senão há resets esporádicos (502) quando o Node fecha a conexão ociosa primeiro.

```ts
const server = app.server;
server.keepAliveTimeout = 65_000; // > idle timeout do ALB (60s)
server.headersTimeout = 66_000;
```

---

## 15. Autoscaling

Ajusta a capacidade conforme a demanda.

### Tipos

- **Horizontal**: mais instâncias (ideal para serviços stateless).
- **Vertical**: instância maior (limite físico, normalmente com reinício).
- **Por agenda**: horários conhecidos (campanhas, horário comercial).
- **Preditivo**: baseado no histórico.

### Métricas boas para escalar

- CPU média (simples, adequada para cargas CPU-bound).
- **Requests por instância** ou latência p95 (melhor sinal para APIs).
- **Tamanho/idade da fila** (workers): KEDA, SQS ApproximateAgeOfOldestMessage.
- **Event loop utilization** como métrica customizada para Node.
- Memória raramente é bom gatilho em Node (o heap do V8 não devolve memória de imediato).

### Regras práticas

- Escale **rápido para cima e devagar para baixo** (janela de estabilização), para evitar *flapping*.
- Mantenha folga (headroom) de 30 a 40%: subir instâncias leva minutos.
- **Warm-up**: instâncias novas só recebem tráfego após `readiness`; pré-aqueça caches e conexões.
- Defina **mínimo** (disponibilidade) e **máximo** (proteção de custo e do banco).
- **O gargalo migra**: escalar a API não adianta se o banco, o Redis ou uma API externa limitam. Dimensione `max connections`, use pool/proxy e cache.
- Teste o autoscaling com carga real (k6) antes de uma data crítica.

```yaml
# Exemplo: escalar workers por fila (KEDA + SQS)
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata: { name: orders-worker }
spec:
  scaleTargetRef: { name: orders-worker }
  minReplicaCount: 1
  maxReplicaCount: 50
  triggers:
    - type: aws-sqs-queue
      metadata:
        queueURL: https://sqs.us-east-1.amazonaws.com/123456789012/orders
        queueLength: "20"      # alvo de mensagens por réplica
        awsRegion: us-east-1
```

---

## 16. Capacity planning e bilhões de requests

### 16.1 Matemática básica

Converta volume em taxa:

- 1 bilhão de requests/dia ≈ 11.600 req/s **médios**.
- Pico costuma ser 3 a 10x a média: planeje ~35 a 120 mil req/s.
- **Lei de Little**: `L = λ × W` (requisições simultâneas = taxa × tempo médio). A 10.000 req/s com 50 ms, há ~500 requisições em voo.

Capacidade por instância: meça com carga real (`k6`/`autocannon`), não adivinhe. Se uma instância sustenta 800 req/s com p95 < 150 ms, para 40.000 req/s no pico com 35% de folga:

```
instâncias = 40.000 / 800 / (1 - 0,35) ≈ 77
```

### 16.2 Processo

1. Defina **SLOs** (ex.: 99,9% de disponibilidade, p95 < 200 ms).
2. Estime tráfego médio e de pico, crescimento e sazonalidade.
3. Faça teste de carga para obter capacidade por unidade e o ponto de saturação.
4. Dimensione cada camada (app, cache, banco, fila, rede, armazenamento).
5. Calcule custo e redundância (N+1, multi-AZ).
6. Valide com testes de estresse e de caos; revise periodicamente.

### 16.3 Estratégias para escala extrema

- **Cache em camadas**: CDN → cache de aplicação (Redis) → cache local (LRU em memória) → banco. Cada camada elimina ordens de grandeza de carga.
- **Cache stampede**: quando uma chave expira e milhares de requests batem no banco. Use *request coalescing* (single-flight), TTL com jitter e refresh antecipado.
- **Escritas assíncronas**: filas e batch; o usuário recebe `202 Accepted`.
- **CQRS e réplicas de leitura**: separar o caminho de leitura do de escrita.
- **Sharding** do banco por tenant ou chave de alto cardinalidade.
- **Particionamento de filas/tópicos** e consumidores em paralelo.
- **Denormalização e views materializadas** para leituras quentes.
- **Compressão** (Brotli/gzip), HTTP/2 ou HTTP/3, conexões persistentes e payloads menores.
- **Degradação graciosa**: desligar funcionalidades não essenciais sob estresse (feature flags, circuit breakers).
- **Isolamento de tenants** grandes (células/cell-based architecture): falha de uma célula não afeta as demais.

```ts
// single-flight: requests concorrentes para a mesma chave compartilham uma única consulta
const inflight = new Map<string, Promise<unknown>>();

export function singleFlight<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const running = inflight.get(key) as Promise<T> | undefined;
  if (running) return running;
  const p = fn().finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}

const product = await singleFlight(`product:${id}`, () => loadProductFromDb(id));
```

---

## 17. Checklist final

- [ ] Monitoro event loop delay/ELU; nenhum CPU-bound síncrono na main thread; trabalho pesado em worker threads (Piscina).
- [ ] `UV_THREADPOOL_SIZE` dimensionado conscientemente; heap dimensionado em relação ao contêiner.
- [ ] Objetos com forma estável, caches com limite; addon nativo só com evidência de ganho (N-API/napi-rs ou WASM).
- [ ] Escolha CP/AP e nível de consistência definidos por operação; read-your-writes tratado onde importa.
- [ ] Clusters de consenso com número ímpar de nós em várias zonas; replication lag monitorado e failover testado.
- [ ] Shard key por cardinalidade e padrão de acesso; IDs globais ordenáveis; consumidores idempotentes.
- [ ] CDN com `Cache-Control` explícito; serviço stateless; Keep-Alive do Node maior que o do load balancer.
- [ ] Autoscaling por métrica relevante com mínimo, máximo e estabilização; capacity planning medido em teste de carga.
- [ ] Proteção contra stampede, load shedding, SLOs e RTO/RPO definidos.
