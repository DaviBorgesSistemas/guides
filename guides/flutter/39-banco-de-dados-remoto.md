# Bancos de Dados Remotos para Flutter – Guia de Referência

## Índice

- [1. Panorama e como escolher](#1-panorama-e-como-escolher)
- [2. PostgreSQL](#2-postgresql)
  - [2.1 Modelagem](#21-modelagem)
  - [2.2 Índices](#22-índices)
  - [2.3 Migrações](#23-migrações)
  - [2.4 Transações e concorrência](#24-transações-e-concorrência)
- [3. MongoDB](#3-mongodb)
- [4. Redis](#4-redis)
- [5. Cassandra](#5-cassandra)
- [6. Indexação em profundidade](#6-indexação-em-profundidade)
- [7. Replicação e alta disponibilidade](#7-replicação-e-alta-disponibilidade)
- [8. Estratégias de cache](#8-estratégias-de-cache)
- [9. CQRS](#9-cqrs)
- [10. Paginação por cursor](#10-paginação-por-cursor)
- [11. Multi-tenancy](#11-multi-tenancy)
- [12. Backup e recuperação](#12-backup-e-recuperação)
- [13. Segurança](#13-segurança)
- [14. Relação com o app Flutter e sincronização](#14-relação-com-o-app-flutter-e-sincronização)
- [15. Docker para desenvolvimento](#15-docker-para-desenvolvimento)
- [16. Projeto: API de pedidos com Postgres, Redis e cursor](#16-projeto-api-de-pedidos-com-postgres-redis-e-cursor)
- [17. Erros comuns](#17-erros-comuns)
- [18. Checklist](#18-checklist)

Mini-projetos (cada um no fim da seção do conceito): [Postgres com índice e EXPLAIN](#mini-projeto-postgres-local-com-índice-e-explain), [MongoDB](#mini-projeto-pedido-como-documento-no-mongodb), [rate limit](#mini-projeto-rate-limit-com-janela-deslizante), [cache-aside](#mini-projeto-cache-aside-com-trava-contra-stampede), [CQRS](#mini-projeto-cqrs-enxuto-com-outbox), [cursor](#mini-projeto-paginação-por-cursor-em-node), [RLS](#mini-projeto-isolamento-por-tenant-com-rls).

Os mini-projetos 2.2, CQRS, cursor e RLS compartilham o mesmo ambiente Postgres (pasta `lab-pg`, criada no mini-projeto da seção 2.2).

---

## 1. Panorama e como escolher

O app Flutter nunca fala direto com um banco tradicional pela internet; ele fala com uma API (ou com um BaaS que aplica regras de acesso). O banco remoto é a fonte da verdade; o banco local (Drift, Isar, sqflite) é cache e fila de escrita. Este capítulo cobre o lado remoto.

| Banco | Modelo | Ponto forte | Fraqueza | Uso típico em apps |
|---|---|---|---|---|
| PostgreSQL | Relacional | Integridade, SQL, JSONB, extensões | Escala de escrita horizontal exige esforço | Padrão para a maioria dos apps |
| MongoDB | Documentos | Esquema flexível, agregações | Joins limitados, consistência por design | Catálogos, conteúdo, eventos variados |
| Redis | Chave-valor em memória | Latência mínima, estruturas, pub/sub | Memória cara, persistência secundária | Cache, sessões, filas, rate limit |
| Cassandra | Colunar distribuído | Escrita massiva, multi-região | Modelagem por consulta, sem joins | Séries temporais, logs, IoT em larga escala |
| Firestore | Documentos (BaaS) | Offline e realtime prontos | Consultas limitadas, custo por operação | MVPs e apps com sincronização simples |

Regra prática: PostgreSQL por padrão; acrescente Redis quando a latência ou a carga pedir; escolha outro apenas com requisito claro (volume de escrita, esquema muito variável, distribuição geográfica).

---

## 2. PostgreSQL

### 2.1 Modelagem

Normalize até a 3ª forma normal para dados transacionais; desnormalize de forma consciente para leitura. Use tipos corretos: `uuid`, `timestamptz`, `numeric` para dinheiro, `text` com `check` em vez de `varchar(n)` arbitrário, `jsonb` para atributos realmente variáveis.

```sql
create extension if not exists pgcrypto;

create table users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

create table projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references users(id) on delete cascade,
  name text not null check (length(name) between 1 and 120),
  archived boolean not null default false
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  title text not null check (length(title) between 1 and 200),
  status text not null default 'todo' check (status in ('todo', 'doing', 'done')),
  priority smallint not null default 0,
  due_at timestamptz,
  meta jsonb not null default '{}',
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table task_tags (
  task_id uuid references tasks(id) on delete cascade,
  tag text not null,
  primary key (task_id, tag)
);
```

Decisões úteis para apps móveis:

- UUID gerado no cliente (v4 ou v7) permite criar registros offline sem colisão. UUID v7 é ordenável por tempo e melhora a localidade do índice.
- `updated_at` e `deleted_at` (soft delete) viabilizam sincronização incremental e propagação de exclusões.
- `version` serve para controle otimista de concorrência.

Trigger para manter `updated_at`:

```sql
create or replace function touch_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  new.version = old.version + 1;
  return new;
end $$ language plpgsql;

create trigger tasks_touch before update on tasks
for each row execute function touch_updated_at();
```

### 2.2 Índices

| Tipo | Uso | Exemplo |
|---|---|---|
| B-tree (padrão) | Igualdade, faixa, ordenação | `(project_id, created_at)` |
| Hash | Só igualdade | Raro; B-tree costuma bastar |
| GIN | `jsonb`, arrays, busca textual | `meta`, `tsvector` |
| GiST/SP-GiST | Geometria, intervalos | PostGIS, faixas de data |
| BRIN | Tabelas enormes ordenadas por tempo | Logs, eventos |
| Parcial | Subconjunto de linhas | `where deleted_at is null` |
| Covering | `include` evita acesso à tabela | `include (title)` |

```sql
create index tasks_project_created_idx
  on tasks (project_id, created_at desc, id desc)
  where deleted_at is null;

create index tasks_due_idx on tasks (due_at) where status <> 'done' and deleted_at is null;
create index tasks_meta_gin on tasks using gin (meta jsonb_path_ops);

-- busca textual em português
alter table tasks add column search tsvector
  generated always as (to_tsvector('portuguese', title)) stored;
create index tasks_search_gin on tasks using gin (search);

select id, title from tasks
 where search @@ plainto_tsquery('portuguese', 'comprar café');
```

Ferramenta indispensável: `EXPLAIN (ANALYZE, BUFFERS)`.

```sql
explain (analyze, buffers)
select id, title from tasks
 where project_id = '...' and deleted_at is null
 order by created_at desc, id desc limit 20;
```

Procure `Index Scan` ou `Index Only Scan` em vez de `Seq Scan` em tabelas grandes. Cada índice custa escrita e espaço: crie para consultas reais, remova os que `pg_stat_user_indexes` mostra sem uso.

### Mini-projeto: Postgres local com índice e EXPLAIN

Objetivo: subir um Postgres com 200 mil pedidos e comparar o plano de execução de uma consulta antes e depois de criar o índice composto.

```text
lab-pg/
  docker-compose.yml
  init/01-schema.sql
  sql/explain.sql
```

```yaml
# lab-pg/docker-compose.yml
services:
  postgres:
    image: postgres:16
    environment: { POSTGRES_USER: app, POSTGRES_PASSWORD: app, POSTGRES_DB: lab }
    ports: ["5432:5432"]
    volumes:
      - ./init:/docker-entrypoint-initdb.d:ro
      - ./sql:/sql:ro
```

```sql
-- lab-pg/init/01-schema.sql
create table orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'shipped')),
  total numeric(12,2) not null,
  created_at timestamptz not null default now()
);

insert into orders (customer_id, status, total, created_at)
select ('00000000-0000-0000-0000-' || lpad((n % 50)::text, 12, '0'))::uuid,
       (array['pending', 'paid', 'shipped'])[1 + n % 3],
       round((random() * 500)::numeric, 2),
       now() - (n || ' minutes')::interval
  from generate_series(1, 200000) n;

analyze orders;
```

```sql
-- lab-pg/sql/explain.sql
\echo '--- SEM índice'
explain (analyze, buffers)
select id, total from orders
 where customer_id = '00000000-0000-0000-0000-000000000007'
 order by created_at desc, id desc limit 20;

create index orders_cust_idx on orders (customer_id, created_at desc, id desc);
analyze orders;

\echo '--- COM índice'
explain (analyze, buffers)
select id, total from orders
 where customer_id = '00000000-0000-0000-0000-000000000007'
 order by created_at desc, id desc limit 20;
```

Como rodar:

```bash
cd lab-pg
docker compose up -d
docker compose exec postgres psql -U app -d lab -f /sql/explain.sql
```

O que observar: sem índice o plano mostra `Seq Scan` (possivelmente paralelo) sobre as 200 mil linhas seguido de `Sort`/`top-N heapsort`, com dezenas de milhares de buffers lidos. Com o índice aparece `Index Scan using orders_cust_idx` sem nenhum `Sort` (a ordem já vem do índice) e poucas dezenas de buffers. Os tempos exatos variam por máquina; compare `Execution Time` e `Buffers: shared hit/read` entre os dois planos. Para recomeçar do zero: `docker compose down -v`.

### 2.3 Migrações

Nunca altere o esquema à mão em produção. Versione scripts em ordem e rode-os no CI e no deploy.

| Ferramenta | Linguagem | Observação |
|---|---|---|
| Flyway | SQL / Java | Simples, scripts `V1__nome.sql` |
| Prisma Migrate | TypeScript | Gera SQL a partir do schema |
| TypeORM / MikroORM | TypeScript | Migrações geradas ou manuais |
| golang-migrate | Go | Arquivos up/down |
| Supabase CLI | SQL | `supabase migration new` e `db push` |

Migração segura (sem derrubar o app em uso):

```sql
-- V12__add_priority.sql
alter table tasks add column if not exists priority smallint not null default 0;

create index concurrently if not exists tasks_priority_idx on tasks (priority);
```

Padrão expandir e contrair para renomear ou remover colunas, pois versões antigas do app continuam chamando a API:

1. Expandir: adicione a coluna nova e grave nas duas.
2. Migre os dados em lotes.
3. Troque a leitura para a nova coluna.
4. Contraia: remova a antiga só depois que a versão mínima do app não depender mais dela.

### 2.4 Transações e concorrência

```sql
begin;
  update accounts set balance = balance - 100 where id = 'A';
  update accounts set balance = balance + 100 where id = 'B';
commit;
```

| Nível de isolamento | Evita | Observação |
|---|---|---|
| Read Committed (padrão) | Leitura suja | Suficiente na maioria dos casos |
| Repeatable Read | Leitura não repetível | Pode falhar com erro de serialização |
| Serializable | Anomalias de escrita | Requer retry |

Controle otimista com `version` (ideal para edição vinda de app offline):

```sql
update tasks
   set title = $1
 where id = $2 and version = $3
returning version;
-- 0 linhas => conflito (409); o app busca a versão atual e resolve
```

Fila de trabalho com `skip locked` (sem precisar de outro broker em volumes moderados):

```sql
with next as (
  select id from jobs where status = 'pending'
  order by created_at limit 10
  for update skip locked
)
update jobs set status = 'running' from next where jobs.id = next.id returning jobs.*;
```

Use pool de conexões (PgBouncer ou o pool do driver). Cada conexão Postgres é um processo: muitas instâncias de API sem pool esgotam o servidor.

---

## 3. MongoDB

Documentos BSON com esquema flexível. Bom quando o formato varia por registro e as leituras buscam o documento inteiro.

```javascript
// mongosh
db.products.insertOne({
  sku: "CAM-001",
  name: "Camiseta",
  price: NumberDecimal("59.90"),
  attrs: { color: "azul", sizes: ["P", "M", "G"] },
  createdAt: new Date()
});

db.products.createIndex({ sku: 1 }, { unique: true });
db.products.createIndex({ "attrs.color": 1, price: 1 });

db.products.aggregate([
  { $match: { "attrs.color": "azul" } },
  { $group: { _id: "$attrs.color", media: { $avg: "$price" }, total: { $sum: 1 } } }
]);
```

Modelagem: incorpore (embed) o que é lido junto e tem ciclo de vida comum; referencie o que cresce sem limite (o documento tem limite de 16 MB).

| Critério | PostgreSQL | MongoDB |
|---|---|---|
| Relacionamentos e integridade | Forte (FK, constraints) | Aplicação garante |
| Esquema | Rígido, migrações | Flexível, validação opcional (`$jsonSchema`) |
| Transações multi-documento | Nativas | Suportadas, com custo |
| Escala horizontal | Particionamento e extensões | Sharding nativo |
| Consultas ad hoc e relatórios | Excelentes | Boas, via agregações |

Acesso a partir do servidor (Node com driver oficial; confira a versão atual):

```typescript
import { MongoClient } from 'mongodb';
const client = new MongoClient(process.env.MONGO_URL!);
const products = client.db('shop').collection('products');
const page = await products.find({ price: { $lt: 100 } }).sort({ _id: 1 }).limit(20).toArray();
```

Evite expor o MongoDB diretamente ao app (Atlas Device Sync e Realm foram descontinuados; confira o estado atual antes de depender). Passe sempre por uma API.

### Mini-projeto: pedido como documento no MongoDB

Objetivo: modelar o pedido com itens incorporados (embed), validar o formato com `$jsonSchema`, indexar a consulta principal e conferir no `explain` que o índice é usado.

```javascript
// orders.js
db.orders.drop();
db.createCollection('orders', {
  validator: { $jsonSchema: {
    bsonType: 'object',
    required: ['customerId', 'items', 'total', 'createdAt'],
    properties: {
      customerId: { bsonType: 'string' },
      items: { bsonType: 'array', minItems: 1 },
      total: { bsonType: 'decimal' },
      createdAt: { bsonType: 'date' }
    }
  } }
});
db.orders.createIndex({ customerId: 1, createdAt: -1 });

db.orders.insertMany(Array.from({ length: 5000 }, (_, i) => {
  const qty = 1 + (i % 3);
  return {
    customerId: `c${i % 50}`,
    // preço copiado para o pedido: o histórico não muda se o catálogo mudar
    items: [{ sku: `SKU-${i % 10}`, name: 'Camiseta', unitPrice: NumberDecimal('59.90'), qty }],
    total: NumberDecimal((59.9 * qty).toFixed(2)),
    createdAt: new Date(Date.now() - i * 60000)
  };
}));

const ex = db.orders.find({ customerId: 'c7' }).sort({ createdAt: -1 }).limit(20)
  .explain('executionStats').executionStats;
printjson({ nReturned: ex.nReturned, keys: ex.totalKeysExamined,
            docs: ex.totalDocsExamined, ms: ex.executionTimeMillis });

db.orders.aggregate([
  { $unwind: '$items' },
  { $group: { _id: '$items.sku', qtd: { $sum: '$items.qty' } } },
  { $sort: { qtd: -1 } },
  { $limit: 3 }
]).forEach(printjson);

try { db.orders.insertOne({ customerId: 'x' }); }
catch (e) { print('rejeitado pela validação: ' + e.codeName); }
```

Como rodar:

```bash
docker run -d --name lab-mongo -p 27017:27017 mongo:7
docker exec -i lab-mongo mongosh --quiet lab < orders.js
docker rm -f lab-mongo   # limpeza
```

O que observar: `keys` e `docs` ficam em 20 (o índice entrega os 20 pedidos já ordenados, sem varrer a coleção); remova o `createIndex` e rode de novo para ver `docs` igual ao número de pedidos do cliente ou da coleção inteira. A última linha mostra `DocumentValidationFailure`: o esquema flexível continua podendo ser protegido.

---

## 4. Redis

Armazenamento em memória com estruturas de dados. Complementa o banco principal; não o substitui como fonte da verdade.

| Estrutura | Uso |
|---|---|
| String | Cache de resposta, contadores (`INCR`), sessão |
| Hash | Objeto parcial (perfil) |
| List | Fila simples |
| Set / Sorted Set | Tags, ranking, janelas de tempo, rate limit |
| Stream | Fila durável com consumer groups |
| Pub/Sub | Mensagens efêmeras entre instâncias |

Cache com expiração:

```bash
SET user:42:profile '{"name":"Ana"}' EX 300
GET user:42:profile
INCR rate:login:ip:10.0.0.1
EXPIRE rate:login:ip:10.0.0.1 60
```

Rate limit com janela fixa em Node (ioredis):

```typescript
import Redis from 'ioredis';
const redis = new Redis(process.env.REDIS_URL!);

export async function allow(key: string, limit = 5, windowSec = 60) {
  const n = await redis.incr(key);
  if (n === 1) await redis.expire(key, windowSec);
  return n <= limit;
}
```

Pub/Sub para propagar eventos entre várias instâncias da API (cada instância mantém seus WebSockets e republica o evento recebido):

```typescript
const sub = new Redis(process.env.REDIS_URL!);
await sub.subscribe('tasks.updated');
sub.on('message', (_ch, msg) => broadcastToLocalSockets(JSON.parse(msg)));

await redis.publish('tasks.updated', JSON.stringify({ id: 't1', done: true }));
```

Pub/Sub não guarda mensagens: quem estava desconectado perde. Para garantia de entrega use Streams:

```bash
XADD jobs '*' type email to ana@exemplo.com
XGROUP CREATE jobs workers '$' MKSTREAM
XREADGROUP GROUP workers w1 COUNT 10 BLOCK 5000 STREAMS jobs '>'
XACK jobs workers 1700000000000-0
```

Configuração importante: `maxmemory` e `maxmemory-policy allkeys-lru` para cache; AOF (`appendonly yes`) se houver dados que não podem sumir. Nunca exponha Redis sem senha e sem rede privada. Filas em Node costumam usar BullMQ sobre Redis (confira a versão atual).

### Mini-projeto: rate limit com janela deslizante

Objetivo: complementar o contador de janela fixa acima com uma janela deslizante em Sorted Set, que não permite rajada dobrada na virada da janela.

```javascript
// ratelimit.mjs  (npm i ioredis)
import Redis from 'ioredis';
const redis = new Redis();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Cada requisição é um membro do ZSET com score = instante. A MULTI executa em bloco.
export async function allowSliding(key, limit, windowMs) {
  const now = Date.now();
  const res = await redis.multi()
    .zremrangebyscore(key, 0, now - windowMs)
    .zadd(key, now, `${now}-${Math.random()}`)
    .zcard(key)
    .pexpire(key, windowMs)
    .exec();
  return res[2][1] <= limit; // res[i] = [erro, valor]
}

await redis.del('rl:demo');
const out = [];
for (let i = 1; i <= 7; i++) out.push(await allowSliding('rl:demo', 5, 1000));
console.log('rajada :', out.join(' '));

await sleep(1100);
console.log('depois :', await allowSliding('rl:demo', 5, 1000));
await redis.quit();
```

Como rodar:

```bash
docker run -d --name lab-redis -p 6379:6379 redis:7-alpine
npm init -y && npm i ioredis && node ratelimit.mjs
docker rm -f lab-redis
```

O que observar: saída `true true true true true false false` na rajada e `true` depois de 1,1 s. Neste desenho, tentativas rejeitadas também entram no ZSET (quem insiste continua bloqueado); para não penalizá-las, remova o último membro quando `zcard > limit`. Inspecione com `docker exec lab-redis redis-cli ZRANGE rl:demo 0 -1 WITHSCORES` e `TTL`.

---

## 5. Cassandra

Banco distribuído, sem ponto único de falha, otimizado para escrita em volume e multi-datacenter. A modelagem parte das consultas, não das entidades.

```sql
-- CQL
create keyspace telemetria
  with replication = {'class': 'NetworkTopologyStrategy', 'dc1': 3};

create table telemetria.leituras_por_dispositivo (
  device_id uuid,
  dia date,
  ts timestamp,
  temperatura double,
  primary key ((device_id, dia), ts)
) with clustering order by (ts desc);

select ts, temperatura from telemetria.leituras_por_dispositivo
 where device_id = ? and dia = '2026-10-27' limit 100;
```

A chave de partição `(device_id, dia)` limita o tamanho de cada partição e a consulta sempre informa a partição inteira.

| Use quando | Evite quando |
|---|---|
| Milhões de escritas por segundo, séries temporais, telemetria IoT | Dados relacionais com joins e transações |
| Disponibilidade multi-região é requisito | Equipe pequena sem experiência operacional |
| Consultas previsíveis e conhecidas | Consultas ad hoc e relatórios flexíveis |

Alternativas gerenciadas ou compatíveis: ScyllaDB e Amazon Keyspaces. Para séries temporais menores, TimescaleDB (extensão do PostgreSQL) costuma ser suficiente e muito mais simples.

---

## 6. Indexação em profundidade

Conceitos que valem para qualquer banco:

- A ordem das colunas em um índice composto importa: igualdade primeiro, faixa/ordenação depois (`where project_id = ? order by created_at`).
- Seletividade: índice em coluna com poucos valores distintos (booleano) costuma ser inútil, a menos que seja parcial.
- Cobertura: se o índice contém todas as colunas pedidas, o banco nem lê a tabela (`include` no Postgres).
- Funções na coluna anulam o índice comum: `where lower(email) = ?` exige índice em `lower(email)`.
- `like '%texto'` não usa B-tree; use busca textual (`tsvector`, `pg_trgm`) ou um motor dedicado.

```sql
create extension if not exists pg_trgm;
create index users_name_trgm on users using gin (name gin_trgm_ops);
select * from users where name ilike '%silv%';

create unique index users_email_lower_uk on users (lower(email));
```

Para reduzir custo de manutenção: monitore índices duplicados e não usados, rode `ANALYZE` após cargas grandes e acompanhe `pg_stat_statements` para achar as consultas mais caras.

---

## 7. Replicação e alta disponibilidade

| Modelo | Descrição | Trade-off |
|---|---|---|
| Primário e réplicas de leitura | Escritas no primário, leituras distribuídas | Atraso de replicação (leitura pode estar defasada) |
| Replicação síncrona | Commit só após confirmar na réplica | Mais segura, mais lenta |
| Multi-primário | Várias escritas simultâneas | Conflitos complexos |
| Sharding | Dados divididos por chave | Consultas entre shards difíceis |

Failover automático (Patroni, serviços gerenciados como RDS, Cloud SQL, Supabase) troca o primário em caso de falha.

Impacto no app: depois de gravar, uma leitura em réplica pode não enxergar o dado. Soluções: ler do primário logo após a escrita (read-your-writes), devolver o recurso criado na própria resposta do POST e deixar o app atualizar o estado local com ela.

Relações a conhecer:

- RPO (quanto de dado se aceita perder) e RTO (quanto tempo fora do ar).
- Teorema CAP: em partição de rede, escolha entre consistência e disponibilidade; Cassandra tende a AP, Postgres com réplica síncrona tende a CP.

---

## 8. Estratégias de cache

| Estratégia | Funcionamento | Quando usar |
|---|---|---|
| Cache-aside | App consulta o cache; no miss lê o banco e preenche | Padrão mais comum, leitura intensa |
| Read-through | A camada de cache busca sozinha no banco | Bibliotecas de cache gerenciado |
| Write-through | Escreve no cache e no banco juntos | Leitura logo após a escrita |
| Write-behind | Escreve no cache, persiste depois | Alto volume; risco de perda |
| Refresh-ahead | Renova antes de expirar | Dados quentes previsíveis |

Cache-aside com invalidação em Node:

```typescript
async function getProfile(id: string) {
  const key = `user:${id}:profile`;
  const hit = await redis.get(key);
  if (hit) return JSON.parse(hit);

  const { rows } = await db.query('select id, name, avatar_url from users where id = $1', [id]);
  if (rows[0]) await redis.set(key, JSON.stringify(rows[0]), 'EX', 300);
  return rows[0];
}

async function updateProfile(id: string, name: string) {
  await db.query('update users set name = $1 where id = $2', [name, id]);
  await redis.del(`user:${id}:profile`); // invalida
}
```

Problemas clássicos:

| Problema | Sintoma | Mitigação |
|---|---|---|
| Cache stampede | Chave quente expira e milhares vão ao banco | Lock por chave, TTL com jitter |
| Cache penetration | Consultas a chaves inexistentes | Cachear o "não encontrado" por pouco tempo |
| Dado obsoleto | Usuário vê valor antigo | TTL curto, invalidação na escrita |
| Chave sem prefixo de versão | Mudança de formato quebra leitura | `v2:user:42` |

HTTP também é cache: envie `ETag` e `Cache-Control`; o Dio responde 304 sem baixar o corpo. No app, o cache local (banco, `dio_cache_interceptor`) reduz rede e permite abrir offline.

### Mini-projeto: cache-aside com trava contra stampede

Objetivo: medir o efeito de 50 requisições simultâneas a uma chave fria, com e sem trava por chave, e aplicar TTL com jitter.

```javascript
// cache.mjs  (npm i ioredis)
import Redis from 'ioredis';
const redis = new Redis();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let dbHits = 0;
async function loadFromDb(id) {
  dbHits++;
  await sleep(200); // simula consulta lenta
  return { id, name: 'Ana' };
}

export async function cached(key, ttl, loader) {
  for (let i = 0; i < 20; i++) {
    const hit = await redis.get(key);
    if (hit) return JSON.parse(hit);

    // só um processo ganha a trava (NX); a trava expira sozinha (EX) se ele cair
    if (await redis.set(`lock:${key}`, '1', 'EX', 5, 'NX')) {
      try {
        const again = await redis.get(key); // rechecagem: outro pode ter preenchido
        if (again) return JSON.parse(again);
        const value = await loader();
        const jitter = Math.floor(Math.random() * ttl * 0.1); // evita expirações em massa
        await redis.set(key, JSON.stringify(value), 'EX', ttl + jitter);
        return value;
      } finally {
        await redis.del(`lock:${key}`);
      }
    }
    await sleep(50); // quem perdeu a trava espera e tenta ler o cache de novo
  }
  return loader(); // fallback: não trava o usuário se algo der errado
}

await redis.del('user:1');
await Promise.all(Array.from({ length: 50 }, () => cached('user:1', 60, () => loadFromDb(1))));
console.log('acessos ao banco:', dbHits);
console.log('TTL da chave:', await redis.ttl('user:1'));
await redis.quit();
```

Como rodar:

```bash
docker run -d --name lab-redis -p 6379:6379 redis:7-alpine
node cache.mjs
docker rm -f lab-redis
```

O que observar: `acessos ao banco: 1` e um TTL entre 54 e 66 s. Troque `cached(...)` por uma versão sem trava (só `get`, `loader`, `set`) para ver o contador chegar perto de 50: é o stampede que a trava evita.

---

## 9. CQRS

Command Query Responsibility Segregation separa o modelo de escrita (comandos, regras e consistência) do modelo de leitura (consultas otimizadas).

```text
Comando  ->  Modelo de escrita (Postgres normalizado)
                 |  evento
                 v
           Projeção -> Modelo de leitura (view materializada, Redis, Mongo, busca)
Consulta ->  Modelo de leitura
```

Versão leve dentro do PostgreSQL com view materializada:

```sql
create materialized view project_stats as
select p.id as project_id,
       count(*) filter (where t.status = 'done') as done,
       count(*) filter (where t.status <> 'done') as open
  from projects p
  left join tasks t on t.project_id = p.id and t.deleted_at is null
 group by p.id;

create unique index on project_stats (project_id);
refresh materialized view concurrently project_stats;
```

| Use quando | Evite quando |
|---|---|
| Leitura e escrita têm perfis muito diferentes | CRUD simples |
| Telas agregadas pesadas (dashboards) | Equipe sem maturidade em eventos |
| Precisa de auditoria por eventos (event sourcing) | Consistência imediata é obrigatória em tudo |

Preço: consistência eventual entre escrita e leitura. O app precisa tolerar que um dado recém-criado demore a aparecer nas listas agregadas (atualize o estado local de forma otimista).

### Mini-projeto: CQRS enxuto com outbox

Objetivo: separar escrita (`orders`) de leitura (`customer_stats`) usando uma tabela outbox e uma projeção em lote, mostrando a consistência eventual na prática. Usa o ambiente `lab-pg` da seção 2.2.

```sql
-- lab-pg/sql/cqrs.sql
create table if not exists customer_stats (
  customer_id uuid primary key,
  orders_count integer not null default 0,
  revenue numeric(14,2) not null default 0
);

create table if not exists outbox (
  id bigserial primary key,
  customer_id uuid not null,
  total numeric(12,2) not null,
  processed boolean not null default false
);

-- lado da escrita: cada pedido gera um evento na MESMA transação
create or replace function orders_to_outbox() returns trigger as $$
begin
  insert into outbox (customer_id, total) values (new.customer_id, new.total);
  return new;
end $$ language plpgsql;

drop trigger if exists orders_outbox on orders;
create trigger orders_outbox after insert on orders
for each row execute function orders_to_outbox();

-- lado da leitura: consome eventos em lote e atualiza o modelo de leitura
create or replace function project_outbox() returns integer as $$
declare n integer;
begin
  with batch as (
    update outbox set processed = true
     where id in (select id from outbox where not processed
                   order by id limit 1000 for update skip locked)
    returning customer_id, total
  ), agg as (
    select customer_id, count(*) c, sum(total) s from batch group by customer_id
  )
  insert into customer_stats (customer_id, orders_count, revenue)
  select customer_id, c, s from agg
  on conflict (customer_id) do update
    set orders_count = customer_stats.orders_count + excluded.orders_count,
        revenue = customer_stats.revenue + excluded.revenue;
  get diagnostics n = row_count;
  return n;
end $$ language plpgsql;

\echo '--- comandos'
insert into orders (customer_id, total) values
  ('00000000-0000-0000-0000-0000000000aa', 100.00),
  ('00000000-0000-0000-0000-0000000000aa', 50.50),
  ('00000000-0000-0000-0000-0000000000bb', 20.00);

\echo '--- leitura ANTES da projeção (vazia)'
select * from customer_stats;

\echo '--- projeção'
select project_outbox() as clientes_atualizados;

\echo '--- leitura DEPOIS'
select * from customer_stats order by customer_id;
```

Como rodar:

```bash
docker compose exec postgres psql -U app -d lab -f /sql/cqrs.sql
```

O que observar: a primeira leitura volta vazia e a segunda mostra `aa` com 2 pedidos e 150.50, `bb` com 1 pedido e 20.00. Esse intervalo é a consistência eventual. Em produção, `project_outbox()` roda em um worker a cada poucos segundos (ou o evento vai a um broker). Rodar a função duas vezes seguidas não duplica nada, pois a marca `processed` é gravada na mesma instrução que lê o lote.

---

## 10. Paginação por cursor

Offset (`offset 100000`) percorre e descarta linhas. A paginação por keyset usa o último item visto como ponto de partida e aproveita o índice.

```sql
-- primeira página
select id, title, created_at from tasks
 where project_id = $1 and deleted_at is null
 order by created_at desc, id desc
 limit 21;

-- próximas páginas: comparação de tupla usa o índice composto
select id, title, created_at from tasks
 where project_id = $1 and deleted_at is null
   and (created_at, id) < ($2, $3)
 order by created_at desc, id desc
 limit 21;
```

Pega-se `limit + 1` para saber se há mais páginas sem uma consulta de contagem. O cursor enviado ao app é opaco (base64 do par `created_at,id`); o app nunca interpreta o conteúdo. A ordenação precisa ser total (inclua `id` como desempate) para não pular ou repetir itens.

| Aspecto | Offset | Cursor/Keyset |
|---|---|---|
| Custo em páginas profundas | Cresce | Constante |
| Estabilidade com inserções | Itens duplicados ou pulados | Estável |
| Total de páginas | Fácil (`count`) | Não disponível |
| Ordenação arbitrária | Fácil | Requer índice por ordenação |

### Mini-projeto: paginação por cursor em Node

Objetivo: implementar um cursor opaco sobre a tabela `orders` do `lab-pg` e percorrer todas as páginas de um cliente, conferindo que nada se repete nem se perde. Requer o índice `orders_cust_idx` criado em `explain.sql` (seção 2.2).

```javascript
// lab-pg/pages.mjs  (npm i pg)
import pg from 'pg';
const pool = new pg.Pool({ connectionString: 'postgres://app:app@localhost:5432/lab' });

const encode = (r) => Buffer.from(JSON.stringify([r.ts, r.id])).toString('base64url');
const decode = (c) => JSON.parse(Buffer.from(c, 'base64url').toString());

// created_at vai como texto: o timestamptz do Postgres tem microssegundos, o Date do JS só milissegundos
export async function page(customerId, cursor, limit = 500) {
  const params = [customerId, limit + 1];
  let where = '';
  if (cursor) {
    const [ts, id] = decode(cursor);
    params.push(ts, id);
    where = 'and (created_at, id) < ($3::timestamptz, $4::uuid)';
  }
  const { rows } = await pool.query(
    `select id, total, created_at::text as ts from orders
      where customer_id = $1 ${where}
      order by created_at desc, id desc limit $2`, params);
  const hasMore = rows.length > limit;
  const items = rows.slice(0, limit);
  return { items, nextCursor: hasMore ? encode(items.at(-1)) : null };
}

const cust = '00000000-0000-0000-0000-000000000007';
const seen = new Set();
let cursor = null, pages = 0;
do {
  const p = await page(cust, cursor);
  p.items.forEach((o) => seen.add(o.id));
  pages++;
  cursor = p.nextCursor;
} while (cursor);

console.log({ paginas: pages, distintos: seen.size }); // 4000 pedidos = 8 páginas de 500
console.log(await pool.query(
  `explain select id from orders where customer_id = $1
    and (created_at, id) < (now(), gen_random_uuid()) order by created_at desc, id desc limit 501`,
  [cust]).then((r) => r.rows.map((x) => x['QUERY PLAN']).join('\n')));
await pool.end();
```

Como rodar:

```bash
cd lab-pg && npm init -y && npm i pg
docker compose exec postgres psql -U app -d lab -f /sql/explain.sql   # garante o índice
node pages.mjs
```

O que observar: `{ paginas: 8, distintos: 4000 }` (200 mil pedidos divididos por 50 clientes), sem duplicatas; o plano final usa `Index Scan using orders_cust_idx` com a comparação de tupla em `Index Cond`, o que mantém o custo da página 8 igual ao da página 1. Experimente trocar para `offset` e `limit` e compare `Execution Time` nas páginas profundas.

---

## 11. Multi-tenancy

Várias organizações (tenants) usando o mesmo sistema com dados isolados.

| Modelo | Isolamento | Custo | Quando |
|---|---|---|---|
| Banco por tenant | Máximo | Alto | Clientes enterprise, requisitos de compliance |
| Schema por tenant | Alto | Médio | Dezenas a centenas de tenants |
| Tabela compartilhada com `tenant_id` | Lógico (RLS) | Baixo | Milhares de tenants, SaaS padrão |

Modelo compartilhado com RLS:

```sql
alter table tasks add column tenant_id uuid not null;
create index tasks_tenant_idx on tasks (tenant_id, created_at desc);

alter table tasks enable row level security;
alter table tasks force row level security;

create policy tenant_isolation on tasks
  using (tenant_id = current_setting('app.tenant_id')::uuid)
  with check (tenant_id = current_setting('app.tenant_id')::uuid);
```

Na API, defina o tenant por transação a partir do token verificado:

```typescript
await client.query('begin');
await client.query("select set_config('app.tenant_id', $1, true)", [tenantId]);
// ... consultas ...
await client.query('commit');
```

O `true` limita o valor à transação, o que é essencial com pool de conexões. O `tenant_id` deve vir do JWT validado no servidor, nunca de um parâmetro enviado pelo app. Inclua `tenant_id` como primeira coluna dos índices e das chaves únicas (`unique (tenant_id, email)`).

### Mini-projeto: isolamento por tenant com RLS

Objetivo: provar, com dois tenants, que a política bloqueia leitura e escrita cruzadas. Usa o `lab-pg` da seção 2.2.

Dois detalhes que costumam quebrar o teste: o superusuário ignora RLS (por isso o script usa `set local role` para um papel comum) e, depois de um `set_config(..., true)`, o parâmetro volta como texto vazio, não como `null` (por isso o `nullif`).

```sql
-- lab-pg/sql/rls.sql
do $$ begin
  if not exists (select from pg_roles where rolname = 'api_user') then
    create role api_user nologin;
  end if;
end $$;

drop table if exists notes;
create table notes (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  body text not null
);
create index on notes (tenant_id);

alter table notes enable row level security;
alter table notes force row level security;
create policy tenant_isolation on notes
  using (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid)
  with check (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
grant select, insert, update, delete on notes to api_user;

-- dados de dois tenants (superusuário ignora a RLS)
insert into notes (tenant_id, body) values
  ('11111111-1111-1111-1111-111111111111', 'nota da empresa A'),
  ('22222222-2222-2222-2222-222222222222', 'nota da empresa B');

\echo '--- tenant A lê: só vê a dele'
begin;
set local role api_user;
select set_config('app.tenant_id', '11111111-1111-1111-1111-111111111111', true);
select body from notes;
commit;

\echo '--- sem tenant definido: nenhuma linha'
begin;
set local role api_user;
select count(*) from notes;
commit;

\echo '--- tenant A tenta gravar no tenant B: ERRO esperado'
begin;
set local role api_user;
select set_config('app.tenant_id', '11111111-1111-1111-1111-111111111111', true);
insert into notes (tenant_id, body) values ('22222222-2222-2222-2222-222222222222', 'invasão');
rollback;
```

Como rodar:

```bash
docker compose exec postgres psql -U app -d lab -f /sql/rls.sql
```

O que observar: a primeira consulta devolve só `nota da empresa A`; a segunda, `count = 0`; a terceira falha com `new row violates row-level security policy for table "notes"`. Na API real, o `set_config` recebe o `tenant_id` do JWT validado e a conexão usa o papel `api_user`, nunca o dono das tabelas.

---

## 12. Backup e recuperação

| Tipo | Ferramenta | Característica |
|---|---|---|
| Lógico | `pg_dump` / `pg_restore` | Portável, lento em bases grandes |
| Físico | `pg_basebackup`, snapshots | Rápido, restaura a instância inteira |
| PITR | WAL arquivado (pgBackRest, WAL-G) | Volta a qualquer instante |
| Gerenciado | RDS, Cloud SQL, Supabase | Backups e PITR automáticos |

```bash
pg_dump -h localhost -U app -Fc tasks > backup_$(date +%F).dump
createdb -h localhost -U app tasks_restore
pg_restore -h localhost -U app -d tasks_restore --no-owner backup_2026-10-27.dump
```

Regra 3-2-1: três cópias, em duas mídias, uma fora do local (outra região). Backup que nunca foi restaurado não é backup: agende um teste de restauração periódico e meça o RTO. Criptografe os arquivos e restrinja o acesso. Para Redis, `BGSAVE`/AOF; para MongoDB, `mongodump` ou snapshots.

LGPD e GDPR: planeje exclusão de dados do titular, inclusive nos backups (prazo de retenção definido) e em caches e bancos locais do app.

---

## 13. Segurança

Princípio do menor privilégio: cada componente usa um usuário de banco com o mínimo necessário.

```sql
create role app_api login password 'trocar-por-segredo-forte';
create role app_migrator login password 'outro-segredo';
create role app_readonly nologin;

revoke all on schema public from public;
grant usage on schema public to app_api, app_readonly;
grant select, insert, update, delete on all tables in schema public to app_api;
grant select on all tables in schema public to app_readonly;
alter default privileges in schema public
  grant select, insert, update, delete on tables to app_api;
-- DDL só pelo app_migrator; a API não precisa de create/drop
```

Row Level Security (RLS) protege linha por linha. Em Supabase, o `auth.uid()` vem do JWT:

```sql
alter table projects enable row level security;

create policy "membros leem"
  on projects for select
  using (exists (select 1 from project_members m
                  where m.project_id = projects.id and m.user_id = auth.uid()));

create policy "dono altera"
  on projects for update
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
```

Lista de proteção:

| Camada | Medida |
|---|---|
| Rede | Banco em rede privada; sem IP público; security groups restritos |
| Transporte | TLS obrigatório (`sslmode=require` ou `verify-full`) |
| Credenciais | Gerenciador de segredos, rotação, sem senha em repositório |
| Consultas | Sempre parametrizadas (evita SQL injection) |
| Autorização | RLS ou filtro por dono/tenant em toda consulta |
| Dados sensíveis | Criptografia em repouso, colunas sensíveis com `pgcrypto`, máscara em logs |
| Auditoria | Tabela de auditoria ou `pgaudit`; logs de acesso |
| Limites | `statement_timeout`, limite de conexões por papel |

Consulta parametrizada versus concatenada:

```typescript
// ERRADO: injeção de SQL
await db.query(`select * from users where email = '${email}'`);

// CERTO
await db.query('select * from users where email = $1', [email]);
```

Em Supabase, a chave `service_role` ignora a RLS e jamais pode estar no app; use apenas no servidor.

---

## 14. Relação com o app Flutter e sincronização

O app mantém um banco local (Drift ou Isar, tratados no capítulo de persistência e offline-first) e sincroniza com o servidor. O remoto precisa oferecer:

1. IDs gerados no cliente (UUID).
2. `updated_at` (ou número de versão/sequência) e `deleted_at` em toda tabela sincronizável.
3. Endpoint de mudanças incrementais.
4. Escrita idempotente e detecção de conflito.

Endpoint de delta no servidor:

```sql
select id, title, status, version, updated_at, deleted_at
  from tasks
 where project_id = $1 and updated_at > $2
 order by updated_at, id
 limit 500;
```

Para evitar perder linhas com o mesmo `updated_at`, prefira um cursor composto `(updated_at, id)` ou uma sequência monotônica (`bigserial` de mudanças).

Tabela local no Drift (confira a versão atual do pacote):

```dart
class Tasks extends Table {
  TextColumn get id => text()();
  TextColumn get title => text()();
  TextColumn get status => text().withDefault(const Constant('todo'))();
  IntColumn get version => integer().withDefault(const Constant(1))();
  DateTimeColumn get updatedAt => dateTime()();
  BoolColumn get dirty => boolean().withDefault(const Constant(false))();
  DateTimeColumn get deletedAt => dateTime().nullable()();
  @override
  Set<Column> get primaryKey => {id};
}
```

Ciclo de sincronização (push das alterações locais, depois pull do delta):

```dart
class SyncService {
  SyncService(this._db, this._api, this._prefs);
  final AppDatabase _db;
  final TasksApi _api;
  final SharedPreferences _prefs;

  Future<void> sync() async {
    await _push();
    await _pull();
  }

  Future<void> _push() async {
    final dirty = await _db.dirtyTasks();
    for (final t in dirty) {
      try {
        final remote = await _api.upsert(t); // idempotente por id
        await _db.markClean(t.id, remote.version);
      } on ConflictException catch (e) {
        await _db.applyServer(e.serverVersion); // política: servidor vence
      }
    }
  }

  Future<void> _pull() async {
    var since = _prefs.getString('sync_cursor');
    while (true) {
      final page = await _api.changes(since: since);
      await _db.transaction(() async {
        for (final c in page.items) {
          c.deleted ? await _db.removeTask(c.id) : await _db.upsertTask(c);
        }
      });
      since = page.nextCursor;
      await _prefs.setString('sync_cursor', since ?? '');
      if (!page.hasMore) break;
    }
  }
}
```

Políticas de conflito:

| Política | Como funciona | Quando usar |
|---|---|---|
| Último a escrever vence | Compara `updated_at` | Dados simples, baixo risco |
| Servidor vence | Descarta mudança local em conflito | Dados de autoridade central |
| Mesclagem por campo | Aplica campos alterados | Formulários com campos independentes |
| Intervenção do usuário | Mostra as duas versões | Dados críticos |
| CRDT | Estruturas que convergem | Edição colaborativa em tempo real |

Alternativas prontas de sincronização: Firestore (offline nativo), Supabase com Realtime mais fila local, PowerSync (sincroniza Postgres com SQLite do app) e ElectricSQL. Confira o estado atual de cada uma antes de adotar.

---

## 15. Docker para desenvolvimento

Ambiente local com Postgres, MongoDB e Redis:

```yaml
# docker-compose.yml
services:
  postgres:
    image: postgres:16
    environment: { POSTGRES_USER: app, POSTGRES_PASSWORD: app, POSTGRES_DB: tasks }
    ports: ["5432:5432"]
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./db/init:/docker-entrypoint-initdb.d:ro
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d tasks"]
      interval: 5s
      retries: 10
  mongo:
    image: mongo:7
    ports: ["27017:27017"]
    environment: { MONGO_INITDB_ROOT_USERNAME: root, MONGO_INITDB_ROOT_PASSWORD: root }
    volumes: ["mongodata:/data/db"]
  redis:
    image: redis:7-alpine
    command: ["redis-server", "--appendonly", "yes", "--maxmemory", "256mb", "--maxmemory-policy", "allkeys-lru"]
    ports: ["6379:6379"]
    volumes: ["redisdata:/data"]
volumes:
  pgdata:
  mongodata:
  redisdata:
```

Comandos úteis:

```bash
docker compose up -d postgres redis
docker compose exec postgres psql -U app -d tasks -c "\dt"
docker compose down -v   # remove volumes (apaga os dados)
```

Scripts em `db/init/*.sql` rodam apenas na primeira criação do volume. Para o resto, use a ferramenta de migração. Credenciais acima são só para desenvolvimento local; produção usa segredos gerenciados e rede privada. Para Cassandra local, a imagem `cassandra:5` serve para estudo, mas consome bastante memória.

---

## 16. Projeto: API de pedidos com Postgres, Redis e cursor

Objetivo: um sistema funcional que combina modelagem e índice (seção 2), cache com invalidação por versão (8), paginação por cursor (10), controle otimista (2.4) e rate limit (4), consumido por um app Flutter com rolagem infinita. A API é didática: sem autenticação (em produção, JWT e RLS como nas seções 11 e 13).

```text
pedidos/
  docker-compose.yml
  db/init/01-schema.sql
  api/
    package.json
    src/infra.mjs
    src/cursor.mjs
    src/orders.mjs
    src/server.mjs
  app/
    pubspec.yaml          (dependência: dio)
    lib/orders_api.dart
    lib/main.dart
```

Infraestrutura e esquema:

```yaml
# pedidos/docker-compose.yml
services:
  postgres:
    image: postgres:16
    environment: { POSTGRES_USER: app, POSTGRES_PASSWORD: app, POSTGRES_DB: orders }
    ports: ["5432:5432"]
    volumes: ["./db/init:/docker-entrypoint-initdb.d:ro"]
  redis:
    image: redis:7-alpine
    command: ["redis-server", "--maxmemory", "128mb", "--maxmemory-policy", "allkeys-lru"]
    ports: ["6379:6379"]
```

```sql
-- pedidos/db/init/01-schema.sql
create table orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'shipped')),
  total numeric(12,2) not null check (total >= 0),
  version integer not null default 1,
  created_at timestamptz not null default now()
);

create index orders_customer_cursor_idx on orders (customer_id, created_at desc, id desc);

insert into orders (customer_id, total, created_at)
select '00000000-0000-0000-0000-000000000001',
       round((random() * 300)::numeric, 2),
       now() - (n || ' minutes')::interval
  from generate_series(1, 5000) n;
```

API Node (Express):

```json
{
  "name": "pedidos-api",
  "type": "module",
  "scripts": { "start": "node src/server.mjs" },
  "dependencies": { "express": "^4.19.2", "ioredis": "^5.4.1", "pg": "^8.12.0" }
}
```

```javascript
// api/src/infra.mjs
import pg from 'pg';
import Redis from 'ioredis';

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL ?? 'postgres://app:app@localhost:5432/orders',
  max: 10
});
export const redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379');
```

```javascript
// api/src/cursor.mjs
export const encode = (row) =>
  Buffer.from(JSON.stringify([row.ts, row.id])).toString('base64url');

export function decode(cursor) {
  try {
    const [ts, id] = JSON.parse(Buffer.from(cursor, 'base64url').toString());
    return typeof ts === 'string' && typeof id === 'string' ? { ts, id } : null;
  } catch {
    return null;
  }
}
```

```javascript
// api/src/orders.mjs
import { pool, redis } from './infra.mjs';
import { encode, decode } from './cursor.mjs';

// Invalidação por versão: toda escrita incrementa o contador do cliente e as chaves
// antigas (que embutem a versão) simplesmente deixam de ser lidas e expiram pelo TTL.
const verKey = (cid) => `orders:${cid}:ver`;
const bad = (msg) => Object.assign(new Error(msg), { code: '22000' });

export async function list(customerId, cursor, limit) {
  const ver = (await redis.get(verKey(customerId))) ?? '0';
  const key = `v1:orders:${customerId}:${ver}:${cursor ?? 'first'}:${limit}`;
  const hit = await redis.get(key);
  if (hit) return { ...JSON.parse(hit), cached: true };

  const c = cursor ? decode(cursor) : null;
  if (cursor && !c) throw bad('cursor inválido');

  const params = [customerId, limit + 1];
  let where = '';
  if (c) {
    params.push(c.ts, c.id);
    where = 'and (created_at, id) < ($3::timestamptz, $4::uuid)';
  }
  const { rows } = await pool.query(
    `select id, status, total, version, created_at::text as ts
       from orders where customer_id = $1 ${where}
      order by created_at desc, id desc limit $2`, params);

  const items = rows.slice(0, limit);
  const page = {
    items: items.map(({ ts, ...o }) => ({ ...o, createdAt: ts })),
    nextCursor: rows.length > limit ? encode(items.at(-1)) : null
  };
  await redis.set(key, JSON.stringify(page), 'EX', 60);
  return { ...page, cached: false };
}

export async function create(customerId, total) {
  const { rows: [o] } = await pool.query(
    'insert into orders (customer_id, total) values ($1, $2) returning id, status, total, version',
    [customerId, total]);
  await redis.incr(verKey(customerId));
  return o;
}

// controle otimista: null significa conflito (versão antiga ou pedido inexistente)
export async function setStatus(id, status, version) {
  const { rows: [o] } = await pool.query(
    `update orders set status = $1, version = version + 1
      where id = $2 and version = $3
      returning id, customer_id, status, total, version`, [status, id, version]);
  if (!o) return null;
  await redis.incr(verKey(o.customer_id));
  return o;
}
```

```javascript
// api/src/server.mjs
import express from 'express';
import { redis } from './infra.mjs';
import * as orders from './orders.mjs';

const app = express();
app.use(express.json());
const ah = (fn) => (req, res, next) => fn(req, res).catch(next);

// rate limit por IP: 60 requisições por minuto (janela fixa)
app.use(ah(async (req, res, next) => {
  const key = `rl:${req.ip}:${Math.floor(Date.now() / 60000)}`;
  const n = await redis.incr(key);
  if (n === 1) await redis.expire(key, 60);
  if (n > 60) return res.status(429).json({ error: 'muitas requisições' });
  next();
}));

app.get('/customers/:cid/orders', ah(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 100);
  res.json(await orders.list(req.params.cid, req.query.cursor, limit));
}));

app.post('/customers/:cid/orders', ah(async (req, res) => {
  const total = Number(req.body.total);
  if (!(total >= 0)) return res.status(400).json({ error: 'total inválido' });
  res.status(201).json(await orders.create(req.params.cid, total));
}));

app.patch('/orders/:id', ah(async (req, res) => {
  const { status, version } = req.body;
  const o = await orders.setStatus(req.params.id, status, version);
  if (!o) return res.status(409).json({ error: 'conflito de versão' });
  res.json(o);
}));

// erros de dados (classe 22/23 do Postgres) viram 400; o resto, 500
app.use((err, _req, res, _next) => {
  const bad = ['22', '23'].includes(String(err.code ?? '').slice(0, 2));
  if (!bad) console.error(err);
  res.status(bad ? 400 : 500).json({ error: bad ? err.message : 'erro interno' });
});

app.listen(3000, () => console.log('API em http://localhost:3000'));
```

App Flutter (confira a versão atual do `dio`):

```dart
// app/lib/orders_api.dart
import 'package:dio/dio.dart';

class Order {
  Order.fromJson(Map<String, dynamic> j)
      : id = j['id'] as String,
        status = j['status'] as String,
        total = double.parse('${j['total']}'), // numeric chega como texto
        createdAt = DateTime.parse(j['createdAt'] as String);
  final String id;
  final String status;
  final double total;
  final DateTime createdAt;
}

class OrdersPage {
  OrdersPage(this.items, this.nextCursor);
  final List<Order> items;
  final String? nextCursor;
}

class OrdersApi {
  OrdersApi(String baseUrl) : _dio = Dio(BaseOptions(baseUrl: baseUrl));
  final Dio _dio;

  Future<OrdersPage> list(String customerId, {String? cursor}) async {
    final r = await _dio.get<Map<String, dynamic>>(
      '/customers/$customerId/orders',
      queryParameters: {'limit': 20, if (cursor != null) 'cursor': cursor},
    );
    final d = r.data!;
    return OrdersPage(
      (d['items'] as List).map((e) => Order.fromJson(e as Map<String, dynamic>)).toList(),
      d['nextCursor'] as String?,
    ); // o cursor é opaco: o app só o devolve
  }
}
```

```dart
// app/lib/main.dart
import 'package:flutter/material.dart';
import 'orders_api.dart';

const customerId = '00000000-0000-0000-0000-000000000001';
// 10.0.2.2 é o host visto pelo emulador Android; em iOS/desktop use localhost
final api = OrdersApi('http://10.0.2.2:3000');

void main() => runApp(const MaterialApp(home: OrdersScreen()));

class OrdersScreen extends StatefulWidget {
  const OrdersScreen({super.key});
  @override
  State<OrdersScreen> createState() => _OrdersScreenState();
}

class _OrdersScreenState extends State<OrdersScreen> {
  final _items = <Order>[];
  final _scroll = ScrollController();
  String? _cursor;
  bool _loading = false, _done = false;

  @override
  void initState() {
    super.initState();
    _scroll.addListener(() {
      if (_scroll.position.pixels >= _scroll.position.maxScrollExtent - 300) _loadMore();
    });
    _loadMore();
  }

  Future<void> _loadMore() async {
    if (_loading || _done) return;
    setState(() => _loading = true);
    try {
      final page = await api.list(customerId, cursor: _cursor);
      setState(() {
        _items.addAll(page.items);
        _cursor = page.nextCursor;
        _done = page.nextCursor == null;
      });
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: Text('Pedidos (${_items.length})')),
        body: ListView.builder(
          controller: _scroll,
          itemCount: _items.length + (_done ? 0 : 1),
          itemBuilder: (_, i) => i == _items.length
              ? const Padding(padding: EdgeInsets.all(16), child: Center(child: CircularProgressIndicator()))
              : ListTile(
                  title: Text('R\$ ${_items[i].total.toStringAsFixed(2)}'),
                  subtitle: Text('${_items[i].status} - ${_items[i].createdAt.toLocal()}'),
                ),
        ),
      );
}
```

Como rodar:

```bash
cd pedidos && docker compose up -d
cd api && npm install && npm start
# em outro terminal
curl -s "localhost:3000/customers/00000000-0000-0000-0000-000000000001/orders?limit=2"
cd ../app && flutter create . --platforms=android && flutter pub add dio && flutter run
```

O que observar:

1. Primeira chamada com `"cached":false`; repetida em seguida, `"cached":true` (veja a chave com `docker compose exec redis redis-cli KEYS 'v1:*'`).
2. Copie o `nextCursor` e passe em `?cursor=...`: a página seguinte começa exatamente onde a anterior terminou. Na última página, `nextCursor` vem `null`.
3. Crie um pedido (`curl -X POST -H 'content-type: application/json' -d '{"total":99.9}' localhost:3000/customers/00000000-0000-0000-0000-000000000001/orders`) e repita a primeira página: `cached` volta a `false` e o pedido novo aparece no topo, porque a versão do cliente mudou.
4. Atualize um pedido com `PATCH /orders/<id>` enviando `{"status":"paid","version":1}`; repetir o mesmo corpo devolve 409, pois a versão agora é 2.
5. Faça mais de 60 chamadas em um minuto para receber 429.
6. No app, role a lista: cada página extra é uma chamada com o cursor da anterior; com `docker compose exec postgres psql -U app -d orders` e `explain` da consulta, confirme `Index Scan using orders_customer_cursor_idx`.

---

## 17. Erros comuns

| Erro | Consequência | Correção |
|---|---|---|
| Expor o banco direto ao app | Credenciais extraídas, acesso total | API ou BaaS com RLS |
| `select *` e sem `limit` | Tráfego e memória excessivos | Colunas explícitas e paginação |
| Offset em tabela grande | Lentidão progressiva | Keyset por cursor |
| Índice ausente em FK | Deletes e joins lentos | Indexar colunas de FK usadas em consultas |
| Dinheiro em `float` | Erros de arredondamento | `numeric` ou inteiro em centavos |
| Horário sem fuso | Datas erradas entre regiões | `timestamptz` em UTC |
| Migração que trava a tabela | App fora do ar | `create index concurrently`, expandir e contrair |
| Sem pool de conexões | Esgota conexões do servidor | PgBouncer ou pool do driver |
| Cache sem invalidação | Dados obsoletos | TTL e `del` na escrita |
| Redis como única cópia | Perda de dados no reinício | Banco principal mais persistência |
| Backup nunca testado | Falha na hora do desastre | Restauração periódica |
| RLS desativada ou `service_role` no app | Vazamento de dados | Habilitar RLS, chave de serviço só no servidor |
| Tenant vindo do cliente | Acesso a outro tenant | Derivar o tenant do token validado |
| Sync sem `deleted_at` | Registros apagados reaparecem | Soft delete propagado no delta |

---

## 18. Checklist

- [ ] PostgreSQL como padrão; outro banco só com requisito claro e justificado.
- [ ] Tipos corretos (`uuid`, `timestamptz`, `numeric`) e restrições (`check`, FK, `unique`).
- [ ] Tabelas sincronizáveis com `updated_at`, `deleted_at` e `version`; IDs gerados no cliente.
- [ ] Índices desenhados a partir das consultas reais, validados com `EXPLAIN ANALYZE`.
- [ ] Migrações versionadas no CI, compatíveis com versões antigas do app (expandir e contrair).
- [ ] Paginação por cursor com ordenação total e `limit + 1`.
- [ ] Pool de conexões configurado e `statement_timeout` definido.
- [ ] Cache com estratégia explícita, TTL, invalidação e proteção contra stampede.
- [ ] Papéis de banco com menor privilégio; DDL separado da API.
- [ ] RLS ou filtro por dono/tenant em toda consulta; tenant derivado do token.
- [ ] TLS no banco, segredos em gerenciador, consultas sempre parametrizadas.
- [ ] Backups automáticos, PITR se necessário, restauração testada e RTO/RPO conhecidos.
- [ ] Política de conflito de sincronização definida e testada com cenários offline.
- [ ] Ambiente local reproduzível com Docker Compose.
- [ ] Versões de imagens e pacotes conferidas antes de adotar.
