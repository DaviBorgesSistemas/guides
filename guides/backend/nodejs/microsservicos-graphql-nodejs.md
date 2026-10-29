# Microsserviços e GraphQL em Node.js

## Índice

1. [Quando (não) usar microsserviços](#1-quando-não-usar-microsserviços)
2. [Decomposição e fronteiras](#2-decomposição-e-fronteiras)
3. [API Gateway](#3-api-gateway)
4. [Comunicação síncrona: HTTP e gRPC](#4-comunicação-síncrona-http-e-grpc)
5. [Mensageria entre serviços](#5-mensageria-entre-serviços)
6. [Service Discovery](#6-service-discovery)
7. [Resiliência: timeout, retry e circuit breaker](#7-resiliência-timeout-retry-e-circuit-breaker)
8. [Contratos entre serviços](#8-contratos-entre-serviços)
9. [GraphQL: conceitos e abordagem de schema](#9-graphql-conceitos-e-abordagem-de-schema)
10. [Apollo Server com TypeScript](#10-apollo-server-com-typescript)
11. [Resolvers e o problema N+1 (DataLoader)](#11-resolvers-e-o-problema-n1-dataloader)
12. [Subscriptions](#12-subscriptions)
13. [Federation](#13-federation)
14. [Segurança e limites de query](#14-segurança-e-limites-de-query)
15. [Checklist final](#15-checklist-final)

---

## 1. Quando (não) usar microsserviços

Microsserviços trocam complexidade de código por complexidade operacional. Chamadas de função viram chamadas de rede, transações viram consistência eventual, e debug passa a exigir tracing distribuído.

### Use quando

- Times diferentes precisam fazer deploy de forma independente.
- Partes do sistema têm perfis de escala muito distintos (ex.: transcodificação de vídeo vs. cadastro).
- Há requisitos de isolamento de falha ou conformidade (ex.: pagamentos separados).
- O domínio já é bem entendido e as fronteiras são estáveis.

### Não use quando

- O produto é novo e o domínio ainda muda toda semana.
- O time é pequeno (menos de ~8 pessoas) e não há plataforma/DevOps madura.
- O motivo é "performance": rede é mais lenta que chamada local.

---

## 2. Decomposição e fronteiras

Fronteiras vêm do domínio (Bounded Contexts do DDD), não de camadas técnicas. Não existe "serviço de controllers" nem "serviço de banco".

Regras práticas:

- **Cada serviço é dono dos seus dados.** Nenhum outro serviço lê ou escreve no banco dele.
- Serviços conversam por API ou eventos, nunca por tabelas compartilhadas.
- Um dado pode ser duplicado em outro serviço como **cópia de leitura** alimentada por eventos.
- Evite chamadas síncronas encadeadas (A → B → C → D): a disponibilidade final é o produto das disponibilidades.

Exemplo de estrutura de monorepo:

```
platform/
├── apps/
│   ├── gateway/
│   ├── users-service/
│   ├── orders-service/
│   └── notifications-service/
├── packages/
│   ├── contracts/        # protos, schemas de eventos, tipos
│   └── observability/    # logger, tracing compartilhado
├── docker-compose.yml
└── pnpm-workspace.yaml
```

Compartilhe **contratos** e utilitários de infraestrutura; nunca regra de negócio.

### Empacotando um serviço: Dockerfile e Compose

Cada serviço vira uma imagem própria. O build **multi-stage** compila o TypeScript num estágio com todas as ferramentas e copia para a imagem final só o que roda em produção: imagem menor, menos superfície de ataque e sem código-fonte nem devDependencies.

```dockerfile
# apps/orders-service/Dockerfile  (contexto do build: raiz do monorepo)
# syntax=docker/dockerfile:1
ARG NODE_VERSION=22

# 1) deps + build
FROM node:${NODE_VERSION}-alpine AS build
WORKDIR /repo
RUN corepack enable
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/orders-service/package.json apps/orders-service/
COPY packages/contracts/package.json packages/contracts/
RUN --mount=type=cache,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile                      # camada cacheada enquanto os manifestos não mudam
COPY packages/contracts packages/contracts
COPY apps/orders-service apps/orders-service
RUN pnpm --filter orders-service build \
 && pnpm --filter orders-service deploy --prod /out     # /out: dist + só dependências de produção

# 2) runtime
FROM node:${NODE_VERSION}-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
RUN apk add --no-cache tini                             # PID 1 correto: repassa sinais e colhe zumbis
COPY --from=build --chown=node:node /out ./
USER node                                               # usuário não-root (uid 1000, já existe na imagem)
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=3s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/health/live || exit 1
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "dist/server.js"]
```

```
# .dockerignore (na raiz)
node_modules
**/dist
.git
.env*
**/*.test.ts
```

Pontos importantes:

- **Fixe a versão** da imagem base (e, em produção, o digest `@sha256:...`); nunca `latest`.
- Execute `node` diretamente (não `npm start`), para que `SIGTERM` chegue ao processo e o graceful shutdown funcione; o `tini` cuida do PID 1.
- Segredos nunca entram na imagem (`ENV`, `COPY .env`): chegam em runtime por variável de ambiente, secret do orquestrador ou volume. Se precisar de um segredo no build, use `RUN --mount=type=secret`.
- Escaneie no CI (`trivy image`) e use tags imutáveis (SHA do commit ou versão semântica).
- Com `readOnlyRootFilesystem` no orquestrador, monte um `tmpfs` em `/tmp`.
- O `HEALTHCHECK` serve a Docker/Compose/Swarm; o Kubernetes ignora e usa suas próprias probes.

Compose mínimo para desenvolvimento e testes de integração, com dois serviços, banco e broker. Cada serviço enxerga o outro pelo nome (DNS interno) e só o gateway publica porta:

```yaml
# docker-compose.yml
services:
  orders:
    build:
      context: .
      dockerfile: apps/orders-service/Dockerfile
    environment:
      DATABASE_URL: postgres://orders:orders@orders-db:5432/orders
      AMQP_URL: amqp://rabbitmq:5672
      USERS_URL: http://users:3000          # nome do serviço = host
    depends_on:
      orders-db: { condition: service_healthy }
      rabbitmq: { condition: service_healthy }
    restart: unless-stopped
    networks: [backend]

  users:
    build:
      context: .
      dockerfile: apps/users-service/Dockerfile
    environment:
      DATABASE_URL: postgres://users:users@users-db:5432/users
    depends_on:
      users-db: { condition: service_healthy }
    restart: unless-stopped
    networks: [backend]

  gateway:
    build:
      context: .
      dockerfile: apps/gateway/Dockerfile
    ports: ["3000:3000"]                    # única porta exposta ao host
    environment:
      ORDERS_URL: http://orders:3000
      USERS_URL: http://users:3000
      JWT_SECRET: ${JWT_SECRET:?defina JWT_SECRET}
    depends_on: [orders, users]
    networks: [backend]

  orders-db:
    image: postgres:16-alpine
    environment: { POSTGRES_USER: orders, POSTGRES_PASSWORD: orders, POSTGRES_DB: orders }
    volumes: [orders-data:/var/lib/postgresql/data]
    healthcheck: { test: ["CMD-SHELL", "pg_isready -U orders"], interval: 5s, retries: 10 }
    networks: [backend]

  users-db:
    image: postgres:16-alpine
    environment: { POSTGRES_USER: users, POSTGRES_PASSWORD: users, POSTGRES_DB: users }
    volumes: [users-data:/var/lib/postgresql/data]
    healthcheck: { test: ["CMD-SHELL", "pg_isready -U users"], interval: 5s, retries: 10 }
    networks: [backend]

  rabbitmq:
    image: rabbitmq:3-management-alpine
    healthcheck: { test: ["CMD", "rabbitmq-diagnostics", "-q", "ping"], interval: 10s, retries: 10 }
    networks: [backend]

volumes:
  orders-data:
  users-data:

networks:
  backend:
```

`docker compose up --build` sobe tudo; `docker compose logs -f orders` acompanha um serviço. Cada serviço tem o **seu** banco (regra da seção 2), e as credenciais acima servem só para desenvolvimento local: em produção, venham de um secret manager.

---

## 3. API Gateway

Ponto único de entrada para clientes externos. Responsabilidades:

- Roteamento para os serviços internos.
- Autenticação (validar JWT uma vez na borda e propagar identidade).
- Rate limiting, CORS, compressão, logs de acesso.
- Agregação de respostas (BFF - Backend for Frontend), quando o cliente precisaria de várias chamadas.

O gateway **não** contém regra de negócio.

### Opções

- Prontas: Kong, Traefik, NGINX, AWS API Gateway, Envoy.
- Em Node: Fastify com `@fastify/http-proxy`, útil para BFF e quando se precisa de lógica customizada.

### Gateway com Fastify

```ts
import Fastify from 'fastify';
import proxy from '@fastify/http-proxy';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';

const app = Fastify({ logger: true });

await app.register(rateLimit, { max: 100, timeWindow: '1 minute' });
await app.register(jwt, { secret: process.env.JWT_SECRET! });

app.addHook('onRequest', async (req, reply) => {
  if (req.url.startsWith('/public')) return;
  try {
    await req.jwtVerify();
  } catch {
    reply.code(401).send({ message: 'Unauthorized' });
  }
});

await app.register(proxy, {
  upstream: process.env.ORDERS_URL!,
  prefix: '/orders',
  rewritePrefix: '/orders',
  // identidade resolvida no servidor, nunca vinda do cliente
  replyOptions: {
    rewriteRequestHeaders: (req, headers) => ({
      ...headers,
      'x-user-id': (req as any).user.sub,
    }),
  },
});

await app.listen({ port: 3000, host: '0.0.0.0' });
```

Os serviços internos confiam em `x-user-id` apenas porque a rede interna só aceita tráfego vindo do gateway (network policy / mTLS). Remova esses headers se vierem do cliente.

---

## 4. Comunicação síncrona: HTTP e gRPC

| Critério | REST/HTTP JSON | gRPC |
| --- | --- | --- |
| Formato | JSON (texto) | Protobuf (binário) |
| Contrato | OpenAPI (opcional) | `.proto` (obrigatório) |
| Streaming | Limitado (SSE/WebSocket) | Nativo (4 modos) |
| Browser | Nativo | Precisa de gRPC-Web |
| Uso ideal | API pública | Comunicação interna entre serviços |

### 4.1 Definindo o contrato (`.proto`)

```proto
syntax = "proto3";
package orders.v1;

service OrdersService {
  rpc GetOrder (GetOrderRequest) returns (Order);                    // unary
  rpc WatchOrder (GetOrderRequest) returns (stream OrderEvent);      // server streaming
  rpc UploadItems (stream Item) returns (UploadSummary);             // client streaming
  rpc Chat (stream ChatMessage) returns (stream ChatMessage);        // bidirecional
}

message GetOrderRequest { string id = 1; }

message Order {
  string id = 1;
  string user_id = 2;
  int64 total_cents = 3;
  Status status = 4;
  enum Status { STATUS_UNSPECIFIED = 0; PENDING = 1; PAID = 2; CANCELED = 3; }
}

message OrderEvent { string order_id = 1; Order.Status status = 2; }
message Item { string sku = 1; int32 quantity = 2; }
message UploadSummary { int32 count = 1; }
message ChatMessage { string from = 1; string text = 2; }
```

Regras de evolução do proto:

- Nunca reutilize nem mude o número de um campo.
- Adicionar campos é compatível; remover exige `reserved`.
- Sempre tenha o valor `0` do enum como `UNSPECIFIED`.
- Versione o package (`orders.v1`).

### 4.2 Servidor gRPC em Node

Use `@grpc/grpc-js` com tipos gerados (`@grpc/proto-loader` ou `ts-proto`/`buf`). Exemplo com `proto-loader`:

```ts
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';

const def = protoLoader.loadSync('orders.proto', {
  keepCase: false, longs: String, enums: String, defaults: true,
});
const proto = grpc.loadPackageDefinition(def) as any;

const server = new grpc.Server();

server.addService(proto.orders.v1.OrdersService.service, {
  getOrder: async (call: any, cb: grpc.sendUnaryData<any>) => {
    const order = await ordersRepo.findById(call.request.id);
    if (!order) {
      return cb({ code: grpc.status.NOT_FOUND, message: 'Order not found' });
    }
    cb(null, order);
  },

  watchOrder: (call: any) => {
    const unsubscribe = bus.on(`order.${call.request.id}`, (evt) => call.write(evt));
    call.on('cancelled', unsubscribe);
    call.on('error', unsubscribe);
  },
});

server.bindAsync('0.0.0.0:50051', grpc.ServerCredentials.createInsecure(), (err) => {
  if (err) throw err;
  // em produção use credenciais TLS/mTLS no lugar de createInsecure()
});
```

---

## 5. Mensageria entre serviços

Use comunicação assíncrona quando o chamador **não precisa da resposta agora**. Desacopla disponibilidade e absorve picos.

### 5.2 Brokers

| Broker | Modelo | Bom para |
| --- | --- | --- |
| RabbitMQ | Fila / exchange, roteamento | Tarefas, work queues, RPC assíncrono |
| Kafka | Log particionado e replayável | Alto volume, event streaming, reprocessamento |
| SQS/SNS | Gerenciado AWS | Fan-out simples, sem operar infraestrutura |
| NATS | Leve, rápido | Baixa latência, request/reply |

### 5.3 Publicando e consumindo (RabbitMQ com `amqplib`)

```ts
import amqp from 'amqplib';

const conn = await amqp.connect(process.env.AMQP_URL!);
const ch = await conn.createChannel();

await ch.assertExchange('orders', 'topic', { durable: true });

// publicar
export function publish(key: string, payload: unknown) {
  ch.publish('orders', key, Buffer.from(JSON.stringify(payload)), {
    persistent: true,
    contentType: 'application/json',
    messageId: crypto.randomUUID(),
  });
}

// consumir
await ch.assertQueue('notifications.order-paid', { durable: true });
await ch.bindQueue('notifications.order-paid', 'orders', 'order.paid');
await ch.prefetch(10);

await ch.consume('notifications.order-paid', async (msg) => {
  if (!msg) return;
  try {
    const event = JSON.parse(msg.content.toString());
    await handleOrderPaid(event);
    ch.ack(msg);
  } catch (err) {
    // sem requeue infinito: manda para a DLQ configurada na fila
    ch.nack(msg, false, false);
  }
});
```

### 5.4 Garantias que você precisa projetar

- **At-least-once é o padrão**: o mesmo evento pode chegar duas vezes. Consumidores devem ser **idempotentes** (guarde o `messageId` processado ou use upsert).
- **Dead Letter Queue**: mensagens que falham repetidamente vão para uma DLQ para análise, sem travar a fila.
- **Ordenação**: só é garantida dentro de uma partição/fila; use chave de partição (ex.: `orderId`) no Kafka.
- **Versionamento de eventos**: inclua `type`, `version` e `occurredAt` no envelope.

### 5.5 Outbox pattern

Problema: gravar no banco e publicar no broker não é atômico. Se o processo cair entre os dois, o estado e os eventos divergem.

Solução: gravar o evento numa tabela `outbox` **na mesma transação** da mudança de estado; um relay publica depois.

```ts
await prisma.$transaction(async (tx) => {
  const order = await tx.order.update({ where: { id }, data: { status: 'PAID' } });
  await tx.outbox.create({
    data: { type: 'order.paid', payload: { orderId: order.id, totalCents: order.totalCents } },
  });
});

// relay (worker separado)
async function relay() {
  const rows = await prisma.outbox.findMany({
    where: { publishedAt: null }, orderBy: { id: 'asc' }, take: 100,
  });
  for (const row of rows) {
    publish(row.type, row.payload);
    await prisma.outbox.update({ where: { id: row.id }, data: { publishedAt: new Date() } });
  }
}
```

---

## 6. Service Discovery

Em ambientes dinâmicos, instâncias sobem e caem; endereços fixos não funcionam.

### Abordagens

- **Kubernetes (padrão hoje)**: cada `Service` ganha um nome DNS estável (`http://orders.default.svc.cluster.local`) e o kube-proxy faz o balanceamento. Não precisa de biblioteca.
- **Docker Compose / Swarm**: o nome do serviço resolve via DNS interno (`http://orders:3000`).
- **Consul / etcd**: registro explícito com health check, útil fora do Kubernetes.
- **Service mesh (Istio, Linkerd)**: discovery, mTLS, retry e métricas na camada de infraestrutura.

---

## 7. Resiliência: timeout, retry e circuit breaker

Chamadas remotas **vão** falhar. Projete para isso.

### 7.1 Timeout

Sem timeout, uma dependência lenta esgota o pool de conexões e derruba quem chama.

```ts
const res = await fetch(`${process.env.USERS_URL}/users/${id}`, {
  signal: AbortSignal.timeout(2000),
});
```

Regra: o timeout de uma chamada deve ser menor que o timeout de quem a originou.

### 7.2 Retry com backoff e jitter

Retente apenas operações **idempotentes** e erros transitórios (rede, 502/503/504). Nunca retente um POST de pagamento sem chave de idempotência.

```ts
async function retry<T>(fn: () => Promise<T>, attempts = 3, baseMs = 100): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i === attempts - 1) break;
      const delay = baseMs * 2 ** i * (0.5 + Math.random()); // backoff exponencial + jitter
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastError;
}
```

Retry sem limite amplifica incidentes (retry storm). Use poucas tentativas e, idealmente, um orçamento de retry global.

### 7.3 Circuit breaker

Depois de N falhas, "abre" o circuito e falha rápido por um tempo, dando fôlego ao serviço degradado. Depois de um intervalo, entra em meio-aberto e testa algumas chamadas.

Estados: **closed** (normal) → **open** (falha rápido) → **half-open** (testa) → closed.

Com a lib `opossum`:

```ts
import CircuitBreaker from 'opossum';

const breaker = new CircuitBreaker(
  (id: string) => fetch(`${process.env.USERS_URL}/users/${id}`, {
    signal: AbortSignal.timeout(2000),
  }).then((r) => {
    if (!r.ok) throw new Error(`status ${r.status}`);
    return r.json();
  }),
  {
    errorThresholdPercentage: 50, // abre com 50% de falhas
    resetTimeout: 10_000,         // tenta half-open após 10s
    volumeThreshold: 10,          // mínimo de chamadas para avaliar
  },
);

breaker.fallback(() => ({ name: 'Usuário indisponível' }));
breaker.on('open', () => logger.warn('circuit users: OPEN'));

const user = await breaker.fire('42');
```

---

## 8. Contratos entre serviços

Um contrato quebrado derruba consumidores em produção. Trate-o como API pública.

- **Síncrono**: `.proto` (gRPC) ou OpenAPI (REST), versionados no repositório de contratos.
- **Assíncrono**: schema do evento em JSON Schema, Avro ou Zod, com `version`.
- **Compatibilidade**: adicionar campo opcional é seguro; remover, renomear ou mudar tipo é quebra.

Estratégia **expand/contract** para mudanças incompatíveis:

1. Adicione o novo campo/versão mantendo o antigo.
2. Migre os consumidores.
3. Remova o antigo quando ninguém mais usar.

---

## 9. GraphQL: conceitos e abordagem de schema

GraphQL é uma linguagem de consulta: o cliente declara exatamente os campos que quer, em **uma** requisição, contra um **schema tipado**.

### Schema-first vs. code-first

| | Schema-first | Code-first |
| --- | --- | --- |
| Fonte da verdade | Arquivo `.graphql` (SDL) | Código TypeScript |
| Tipagem dos resolvers | Via codegen (`graphql-codegen`) | Inferida (Pothos, TypeGraphQL, NestJS) |
| Vantagem | Contrato legível, bom para federation e colaboração | Sem duplicação, refatoração segura |
| Risco | Schema e código divergirem sem codegen | Schema gerado menos legível |

Escolha um e seja consistente. Neste guia: schema-first com codegen, que é o mais comum com Apollo.

Exemplo de SDL, com paginação por cursor e `input` types (evolua por adição e `@deprecated`, nunca versione o endpoint):

```graphql
type Query {
  user(id: ID!): User
  posts(first: Int = 20, after: String): PostConnection!
}
type Mutation { createPost(input: CreatePostInput!): Post! }
type User { id: ID!, name: String!, posts: [Post!]! }
type Post { id: ID!, title: String!, author: User! }
input CreatePostInput { title: String!, body: String! }
type PostConnection { edges: [PostEdge!]!, pageInfo: PageInfo! }
type PostEdge { node: Post!, cursor: String! }
type PageInfo { hasNextPage: Boolean!, endCursor: String }
```

---

## 10. Apollo Server com TypeScript

### Instalação

```bash
npm i @apollo/server graphql graphql-tag
npm i -D @graphql-codegen/cli @graphql-codegen/typescript @graphql-codegen/typescript-resolvers   # tipos a partir do schema
```

### Servidor (standalone)

```ts
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { GraphQLError } from 'graphql';
import { readFileSync } from 'node:fs';
import type { Resolvers } from './generated/graphql.js';
import type { Context } from './context.js';

const typeDefs = readFileSync('./src/schema.graphql', 'utf8');

const resolvers: Resolvers<Context> = {
  Query: {
    user: (_, { id }, ctx) => ctx.loaders.userById.load(id),
  },
  Mutation: {
    createPost: async (_, { input }, ctx) => {
      if (!ctx.user) throw new GraphQLError('Unauthenticated', { extensions: { code: 'UNAUTHENTICATED' } });
      return ctx.services.posts.create(ctx.user.id, input);
    },
  },
};

const server = new ApolloServer<Context>({ typeDefs, resolvers });

const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 },
  context: async ({ req }) => buildContext(req),
});
```

O contexto é criado **por request**: carrega o usuário autenticado (token verificado em `buildContext`), os serviços e os DataLoaders, que nunca são compartilhados entre requests. Lance `GraphQLError` com `extensions.code` estável e use `formatError` para ocultar detalhes internos em produção.

---

## 11. Resolvers e o problema N+1 (DataLoader)

Resolver recebe `(parent, args, context, info)`. O GraphQL resolve campo a campo; sem cuidado, cada item de uma lista dispara uma query própria.

### O problema

```graphql
{ posts { title author { name } } }
```

```ts
Post: {
  // ingênuo: 1 query para posts + N queries de autor
  author: (post) => db.user.findUnique({ where: { id: post.authorId } }),
}
```

Com 100 posts são 101 queries.

### A solução: DataLoader

DataLoader coleta todos os `load(id)` feitos no mesmo tick do event loop e chama a função de batch **uma vez**, com cache por request.

```ts
import DataLoader from 'dataloader';

export function createLoaders() {
  return {
    userById: new DataLoader<string, User | null>(async (ids) => {
      const users = await db.user.findMany({ where: { id: { in: [...ids] } } });
      const map = new Map(users.map((u) => [u.id, u]));
      // a ordem do retorno DEVE casar com a ordem de `ids`
      return ids.map((id) => map.get(id) ?? null);
    }),

    postsByAuthor: new DataLoader<string, Post[]>(async (authorIds) => {
      const posts = await db.post.findMany({ where: { authorId: { in: [...authorIds] } } });
      return authorIds.map((id) => posts.filter((p) => p.authorId === id));
    }),
  };
}

// resolvers
const resolvers: Resolvers<Context> = {
  Post: { author: (post, _, ctx) => ctx.loaders.userById.load(post.authorId) },
  User: { posts: (user, _, ctx) => ctx.loaders.postsByAuthor.load(user.id) },
};
```

Regras:

- **Um DataLoader por request** (criado no contexto); compartilhar vaza dados entre usuários.
- O batch deve retornar um array do mesmo tamanho e ordem das chaves.
- Para relações 1:N, o loader retorna array de arrays.
- Após mutation, invalide com `loader.clear(id)` se for ler de novo na mesma request.

---

## 12. Subscriptions

Subscriptions entregam eventos ao cliente via WebSocket, usando o protocolo `graphql-ws`.

### Schema

```graphql
type Subscription {
  orderStatusChanged(orderId: ID!): Order!
}
```

### Pub/Sub

Em desenvolvimento use `graphql-subscriptions` (`PubSub` em memória). **Em produção com várias instâncias, o PubSub em memória não funciona**: o evento publicado numa instância não chega a clientes conectados em outra. Use Redis (`graphql-redis-subscriptions`) ou Kafka/NATS.

```ts
import { RedisPubSub } from 'graphql-redis-subscriptions';
import Redis from 'ioredis';

export const pubsub = new RedisPubSub({
  publisher: new Redis(process.env.REDIS_URL!),
  subscriber: new Redis(process.env.REDIS_URL!),
});

const resolvers = {
  Mutation: {
    updateOrderStatus: async (_: unknown, { id, status }: any, ctx: Context) => {
      const order = await ctx.services.orders.updateStatus(id, status);
      await pubsub.publish(`ORDER_${id}`, { orderStatusChanged: order });
      return order;
    },
  },
  Subscription: {
    orderStatusChanged: {
      subscribe: async (_: unknown, { orderId }: any, ctx: Context) => {
        await ctx.services.orders.assertCanRead(ctx.user, orderId); // autorização na assinatura
        return pubsub.asyncIterator(`ORDER_${orderId}`);
      },
    },
  },
};
```

---

## 13. Federation

Federation compõe vários subgrafos (um por serviço/domínio) em um **supergrafo** único, exposto por um **router**. O cliente enxerga um schema só; cada time é dono do seu pedaço.

### Entidades

Uma entidade é um tipo que vários subgrafos podem estender, identificada por `@key`.

**Subgrafo `users`:**

```graphql
extend schema @link(url: "https://specs.apollo.dev/federation/v2.5", import: ["@key"])

type User @key(fields: "id") {
  id: ID!
  name: String!
}

type Query { user(id: ID!): User }
```

**Subgrafo `reviews`** (estende `User` sem conhecer o resto):

```graphql
extend schema @link(url: "https://specs.apollo.dev/federation/v2.5", import: ["@key", "@external"])

type User @key(fields: "id") {
  id: ID!
  reviews: [Review!]!
}

type Review @key(fields: "id") {
  id: ID!
  body: String!
  author: User!
}
```

### Pontos de atenção

- `__resolveReference` é chamado em lote pelo router: use DataLoader dentro dele.
- Subgrafos não são expostos publicamente; só o router.
- Propague identidade do router para subgrafos (headers) e valide lá também.
- Mudanças de schema passam por checagem de composição no CI (`rover subgraph check`).
- Federation traz custo operacional: só vale com múltiplos times/serviços. Um único servidor GraphQL é suficiente para a maioria dos casos.

---

## 14. Segurança e limites de query

GraphQL permite ao cliente montar consultas arbitrárias; sem limites, uma única query derruba o servidor.

### 14.1 Profundidade

```graphql
{ user { posts { author { posts { author { posts { id } } } } } } }
```

```ts
import depthLimit from 'graphql-depth-limit';

const server = new ApolloServer<Context>({
  typeDefs,
  resolvers,
  validationRules: [depthLimit(7)],
});
```

### 14.2 Custo/complexidade

Atribua custo por campo e rejeite consultas acima de um orçamento (`graphql-query-complexity`). Listas devem ter `first` com máximo imposto no resolver (ex.: `Math.min(first, 100)`).

### 14.3 Outras proteções

- **Introspecção e playground desligados em produção** (ou restritos a usuários autorizados).
- **Persisted queries / allowlist**: aceitar só consultas registradas pelo build do cliente; elimina queries arbitrárias em APIs privadas.
- **Limite de tamanho do body** e **timeout** por operação.
- **Batching**: desative ou limite o array de operações por request, senão rate limit por request é burlado.
- **Rate limit por custo**, não só por número de requests.
- **Alias abuse**: `{ a: login(...) b: login(...) ... }` multiplica tentativas em uma request; conte aliases ou limite operações sensíveis.
- **CSRF**: se aceita `GET` ou `application/x-www-form-urlencoded`, o Apollo exige `csrfPrevention: true` (padrão no 4); mantenha ligado.
- **Autorização por campo**: verifique permissão onde o dado é resolvido (ex.: `User.email` só para o próprio usuário), nunca confie que o cliente "não vai pedir".
- **Validação de input**: `input` types validam forma, não regra; valide com Zod no service.
- **Erros**: não vazar detalhes internos (use `formatError` do Apollo para mascarar `INTERNAL_SERVER_ERROR`).

---

## 15. Checklist final

**Microsserviços**

- [ ] Existe um motivo concreto (escala, time, deploy) para separar o serviço.
- [ ] Cada serviço é dono do seu banco; nada de tabelas compartilhadas.
- [ ] Gateway só roteia, autentica e limita; sem regra de negócio.
- [ ] Toda chamada remota tem timeout/deadline.
- [ ] Retry apenas em operações idempotentes, com backoff e jitter.
- [ ] Circuit breaker e fallback nas dependências críticas.
- [ ] Consumidores de eventos são idempotentes e têm DLQ.
- [ ] Outbox garante atomicidade entre banco e broker.
- [ ] Contratos (proto/OpenAPI/schemas de evento) versionados e testados.
- [ ] Graceful shutdown e probes de saúde implementados.

**GraphQL**

- [ ] Abordagem de schema definida (schema-first ou code-first) e tipos gerados.
- [ ] DataLoader por request em todas as relações.
- [ ] Paginação por cursor com limite máximo.
- [ ] Depth limit, complexity limit, timeout e limite de body.
- [ ] Introspecção restrita em produção; considerar persisted queries.
- [ ] Autorização por campo na camada de serviço.
- [ ] Subscriptions com PubSub distribuído e autorização por assinatura.
- [ ] Federation apenas se houver múltiplos times/serviços.
- [ ] Erros padronizados sem vazar detalhes internos.
