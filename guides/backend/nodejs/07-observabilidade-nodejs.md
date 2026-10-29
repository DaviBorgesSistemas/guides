# Observabilidade em Node.js – Logs, Métricas, Tracing e Operação

## Índice

1. [Os três pilares e o que perguntar a cada um](#1-os-três-pilares-e-o-que-perguntar-a-cada-um)
2. [Logs estruturados](#2-logs-estruturados)
3. [Níveis de log e redaction de dados sensíveis](#3-níveis-de-log-e-redaction-de-dados-sensíveis)
4. [Correlation ID com AsyncLocalStorage](#4-correlation-id-com-asynclocalstorage)
5. [Métricas com Prometheus e prom-client](#5-métricas-com-prometheus-e-prom-client)
6. [Tracing distribuído com OpenTelemetry](#6-tracing-distribuído-com-opentelemetry)
7. [Health checks: liveness e readiness](#7-health-checks-liveness-e-readiness)
8. [Graceful shutdown](#8-graceful-shutdown)
9. [Alertas](#9-alertas)
10. [Checklist final](#10-checklist-final)

---

## 1. Os três pilares e o que perguntar a cada um

| Pilar | Pergunta que responde | Custo | Ferramenta típica |
| --- | --- | --- | --- |
| Logs | O que aconteceu neste request específico? | Alto (volume) | Pino, Loki, ELK |
| Métricas | O sistema está saudável agora? Qual a tendência? | Baixo (agregado) | prom-client, Prometheus, Grafana |
| Traces | Onde o tempo foi gasto entre serviços? | Médio (amostragem) | OpenTelemetry, Jaeger, Tempo |

Regras de uso:

- Métrica detecta o problema, trace localiza, log explica.

---

## 2. Logs estruturados

Log estruturado é JSON, uma linha por evento. Máquinas filtram por campo; humanos leem com um pretty-printer só em desenvolvimento.

Ruim:

```ts
console.log(`Usuário ${userId} criou pedido ${orderId} em ${ms}ms`);
```

Bom:

```json
{"level":30,"time":1730000000000,"msg":"order created","userId":"u_1","orderId":"o_9","durationMs":42}
```

### 2.1 Pino (recomendado)

Mais rápido do que Winston porque serializa JSON de forma enxuta e delega transporte para fora do processo (stdout, coletado pelo Docker/Kubernetes).

```bash
npm install pino pino-http
npm install -D pino-pretty
```

```ts
// src/shared/logger.ts
import pino from "pino";
import { env } from "../config/env";

export const logger = pino({
  level: env.LOG_LEVEL,
  base: { service: "orders-api", env: env.NODE_ENV },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (label) => ({ level: label }), // "info" em vez de 30
  },
  ...(env.NODE_ENV === "development" && {
    transport: { target: "pino-pretty", options: { colorize: true } },
  }),
});
```

Uso:

```ts
logger.info({ orderId, userId, total }, "order created");
logger.error({ err }, "payment failed"); // `err` é serializado com stack
```

Convenções:

- O objeto de contexto vem primeiro, a mensagem depois.
- Mensagem é constante (`"order created"`), dados variáveis vão em campos. Isso permite agrupar e contar.
- Erros sempre na chave `err` para o serializer padrão do Pino extrair `message`, `stack` e `type`.
- Escreva em stdout; rotação e envio são da plataforma.

### 2.2 Log de requisições com pino-http

```ts
// src/app.ts
import pinoHttp from "pino-http";
import { randomUUID } from "node:crypto";
import { logger } from "./shared/logger";

app.use(
  pinoHttp({
    logger,
    genReqId: (req, res) => {
      const id = (req.headers["x-request-id"] as string) ?? randomUUID();
      res.setHeader("x-request-id", id);
      return id;
    },
    customLogLevel: (_req, res, err) => {
      if (err || res.statusCode >= 500) return "error";
      if (res.statusCode >= 400) return "warn";
      return "info";
    },
    autoLogging: { ignore: (req) => req.url === "/health/live" || req.url === "/metrics" },
  }),
);
```

Ignorar health checks e `/metrics` evita poluir os logs com milhares de linhas inúteis.

### 2.3 Winston (quando já existe no projeto)

Winston é mais flexível em transportes e formatos, porém mais lento. Use se o projeto já depende dele.

```ts
import winston from "winston";

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL ?? "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  ),
  defaultMeta: { service: "orders-api" },
  transports: [new winston.transports.Console()],
});

logger.info("order created", { orderId, userId }); // assinatura (msg, meta), inversa à do Pino
```

Para código novo, escolha Pino (mais rápido, redaction nativa). Não misture os dois no mesmo serviço.

### 2.4 Child loggers

`logger.child(bindings)` cria um logger que herda nível, redaction e transporte do pai e acrescenta campos fixos a toda linha. Use para marcar o módulo ou o componente de origem sem repetir o campo em cada chamada.

```ts
// src/modules/payments/payment.service.ts
import { logger as rootLogger } from "../../shared/logger";

const logger = rootLogger.child({ module: "payments" });

export async function charge(orderId: string, amount: number) {
  const log = logger.child({ orderId }); // contexto da operação
  log.info({ amount }, "charge started");
  // ...
  log.info("charge approved");
}
// {"module":"payments","orderId":"o_9","amount":1000,"msg":"charge started"}
```

Regras:

- Child por **módulo** fica em constante no topo do arquivo; child por **operação** é criado dentro da função. Ambos são baratos (não clonam o logger inteiro).
- Os bindings do child entram em toda linha e o `mixin` da seção 4 continua valendo: `requestId` e `userId` aparecem sem você passá-los.
- Não coloque nos bindings dados de alta variação ou sensíveis; eles valem para todas as linhas do child e a redaction por caminho precisa cobri-los (`*.cpf`, etc.).
- Com `pino-http`, cada request já tem um child pronto em `req.log`, com o `req.id` nos bindings.

---

## 3. Níveis de log e redaction de dados sensíveis

### 3.1 Níveis

| Nível | Quando usar | Produção |
| --- | --- | --- |
| `fatal` | O processo não consegue continuar (vai encerrar) | Sim |
| `error` | Operação falhou e exige atenção (5xx, dependência fora) | Sim |
| `warn` | Situação anormal tolerada (4xx repetido, retry, fallback) | Sim |
| `info` | Eventos de negócio e ciclo de vida (start, pedido criado) | Sim |
| `debug` | Detalhe para diagnóstico (payload de integração, SQL) | Só sob demanda |
| `trace` | Passo a passo extremo | Nunca por padrão |

Regras:

- Um 404 ou erro de validação do cliente é `warn` ou `info`, não `error`. Se for `error`, o alerta dispara por culpa do cliente.
- Não logue e relance a mesma exceção em cada camada. Logue uma vez, no handler central de erros.
- O nível vem de variável de ambiente (`LOG_LEVEL`), permitindo subir para `debug` sem novo deploy.

```ts
// src/config/env.ts (trecho)
LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
```

### 3.2 Redaction

O erro em si é logado uma única vez, no handler global de erros (`req.log.error({ err }, "unhandled error")` para 5xx e `warn` para `AppError`).

Nunca logue senha, token, cookie, número de cartão, CPF completo ou corpo bruto de request. O Pino remove por caminho antes de serializar.

```ts
export const logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      'res.headers["set-cookie"]',
      "*.password",
      "*.token",
      "*.refreshToken",
      "*.cpf",
      "*.card.number",
    ],
    censor: "[REDACTED]",
  },
});
```

Pontos de atenção:

- `*` casa apenas um nível. Para estruturas profundas, liste os caminhos explicitamente.
- Prefira logar identificadores (`userId`) a objetos inteiros (`user`).
- Teste a redaction: um teste que loga um objeto com `password` e verifica que a saída não contém o valor evita regressão.
- Redaction por caminho não protege dados dentro de strings livres (`"login with senha123"`). Não interpole dados sensíveis em mensagens.

---

## 4. Correlation ID com AsyncLocalStorage

Problema: o `requestId` nasce no middleware, mas services e repositories não recebem `req`. Passar o logger por parâmetro em toda função polui a assinatura.

Solução: `AsyncLocalStorage` (nativo em `node:async_hooks`) mantém um contexto que acompanha toda a cadeia assíncrona de um request, mesmo através de `await`, timers e callbacks.

### 4.1 Contexto

```ts
// src/shared/context.ts
import { AsyncLocalStorage } from "node:async_hooks";

export interface RequestContext {
  requestId: string;
  userId?: string;
}

export const requestContext = new AsyncLocalStorage<RequestContext>();

export const getContext = () => requestContext.getStore();
```

### 4.2 Middleware que abre o contexto

```ts
// src/shared/middlewares/request-context.ts
import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { requestContext } from "../context";

export function requestContextMiddleware(req: Request, res: Response, next: NextFunction) {
  const incoming = req.header("x-request-id");
  // Aceita o id do cliente/gateway só se tiver formato seguro (evita log injection)
  const requestId = incoming && /^[\w-]{8,64}$/.test(incoming) ? incoming : randomUUID();

  res.setHeader("x-request-id", requestId);
  requestContext.run({ requestId }, next);
}
```

O `next` precisa ser chamado dentro de `run`; tudo o que executar depois herda o contexto.

Depois da autenticação, enriqueça o mesmo objeto:

```ts
const ctx = getContext();
if (ctx) ctx.userId = payload.sub;
```

### 4.3 Logger que lê o contexto automaticamente

O Pino tem o hook `mixin`, executado a cada linha de log.

```ts
export const logger = pino({
  level: env.LOG_LEVEL,
  mixin: () => ({ ...getContext() }),
});
```

Agora qualquer parte do código loga sem receber nada:

```ts
// src/modules/orders/order.service.ts
logger.info({ orderId }, "order created");
// {"requestId":"3f1c...","userId":"u_1","orderId":"o_9","msg":"order created"}
```

Com isso, `pino-http` pode ser substituído por um log de acesso simples, ou mantido usando o mesmo `genReqId` lendo `getContext()`. O importante é existir uma única fonte do id.

### 4.4 Propagação em chamadas de saída

O id só ajuda a rastrear o fluxo completo se for repassado aos outros serviços. Como o `AsyncLocalStorage` já acompanha a cadeia assíncrona, o cliente HTTP lê o contexto sem receber nada por parâmetro. O serviço de destino aproveita o header pelo middleware da seção 4.2.

Com `fetch` (Node 18+):

```ts
// src/shared/http.ts
import { getContext } from "./context";

export function tracedFetch(input: string | URL, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  const requestId = getContext()?.requestId;
  if (requestId) headers.set("x-request-id", requestId);

  return fetch(input, { ...init, headers, signal: init.signal ?? AbortSignal.timeout(5_000) });
}
```

Com axios, um interceptor numa instância dedicada:

```ts
import axios from "axios";
import { getContext } from "./context";

export const inventoryApi = axios.create({ baseURL: process.env.INVENTORY_URL, timeout: 5_000 });

inventoryApi.interceptors.request.use((config) => {
  const requestId = getContext()?.requestId;
  if (requestId) config.headers.set("x-request-id", requestId);
  return config;
});
```

Cuidados:

- Envie o header apenas a serviços **internos**. Para APIs de terceiros ele vazaria um identificador sem utilidade para eles; use uma instância/wrapper só para chamadas internas.
- Fora de um request (cron, worker), `getContext()` é `undefined`; o `if` evita o erro e o destino gera um id próprio. Para jobs, abra um contexto com `requestContext.run({ requestId: randomUUID() }, job)`.
- Se o OpenTelemetry está ativo, o header `traceparent` já é propagado automaticamente pela instrumentação de `http`/`undici`. O `x-request-id` continua útil para correlacionar logs com gateways e sistemas sem OTel.
- Callbacks de bibliotecas que não preservam o contexto assíncrono (pools antigos, alguns emitters) perdem o store; nesses casos use `AsyncResource.bind` para fixar o contexto.

## 5. Métricas com Prometheus e prom-client

Logs respondem sobre um evento; métricas respondem sobre o comportamento agregado ao longo do tempo. O Prometheus faz scraping (pull) do endpoint `/metrics` a cada 15-30s.

```bash
npm install prom-client
```

### 5.1 Tipos de métrica

| Tipo | Comportamento | Exemplo |
| --- | --- | --- |
| Counter | Só cresce | Total de requests, erros, pedidos criados |
| Gauge | Sobe e desce | Conexões abertas, tamanho de fila |
| Histogram | Distribui valores em buckets | Latência de request, tempo de query |
| Summary | Quantis calculados no cliente | Raro; prefira Histogram (agregável) |

### 5.2 Registro e métricas padrão

```ts
// src/shared/metrics.ts
import client from "prom-client";

export const register = new client.Registry();
register.setDefaultLabels({ service: "orders-api" });

// CPU, memória, event loop lag, GC, handles ativos
client.collectDefaultMetrics({ register });

export const httpRequestDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Duração das requisições HTTP",
  labelNames: ["method", "route", "status_code"] as const,
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [register],
});

export const ordersCreated = new client.Counter({
  name: "orders_created_total",
  help: "Pedidos criados",
  labelNames: ["payment_method"] as const,
  registers: [register],
});
```

### 5.3 Middleware de latência

```ts
// src/shared/middlewares/metrics.ts
import type { NextFunction, Request, Response } from "express";
import { httpRequestDuration } from "../metrics";

export function metricsMiddleware(req: Request, res: Response, next: NextFunction) {
  const end = httpRequestDuration.startTimer();

  res.on("finish", () => {
    end({
      method: req.method,
      // Template da rota ("/orders/:id"), nunca a URL real
      route: req.route?.path ? `${req.baseUrl}${req.route.path}` : "unmatched",
      status_code: res.statusCode,
    });
  });

  next();
}
```

Regra de ouro: **cardinalidade**. Cada combinação distinta de labels cria uma série temporal nova. Nunca use `userId`, `orderId`, URL com parâmetros ou mensagem de erro como label; isso derruba o Prometheus. Labels devem ter poucos valores conhecidos.

### 5.4 Endpoint `/metrics`

```ts
app.get("/metrics", async (_req, res) => {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
});
```

Proteja o endpoint: exponha em porta interna separada ou restrinja por rede/NetworkPolicy. Métricas revelam detalhes da infraestrutura.

### 5.5 Métodos RED e USE

Dois roteiros para decidir o que medir, sem inventar métrica ao acaso.

**RED** (para serviços que atendem requests):

- **R**ate: requests por segundo.
- **E**rrors: proporção de respostas 5xx.
- **D**uration: latência em p50/p95/p99.

**USE** (para recursos: CPU, pool de conexões, fila):

- **U**tilization: percentual ocupado.
- **S**aturation: trabalho esperando (fila, event loop lag).
- **E**rrors: falhas do recurso.

Consultas PromQL para RED, a partir do histograma acima:

```promql
# Rate
sum(rate(http_request_duration_seconds_count[5m])) by (route)

# Errors (% de 5xx)
sum(rate(http_request_duration_seconds_count{status_code=~"5.."}[5m]))
  / sum(rate(http_request_duration_seconds_count[5m]))

# Duration p95
histogram_quantile(0.95,
  sum(rate(http_request_duration_seconds_bucket[5m])) by (le, route))
```

Para Node, a métrica de saturação mais importante é o event loop lag (`nodejs_eventloop_lag_seconds`, já em `collectDefaultMetrics`): se sobe, o processo está ocupado demais, mesmo com CPU aparentemente folgada.

---

## 6. Tracing distribuído com OpenTelemetry

Um trace é a árvore de spans de um request atravessando serviços, banco e filas. O OpenTelemetry (OTel) é o padrão vendor-neutral: você instrumenta uma vez e exporta para Jaeger, Tempo, Datadog, etc.

```bash
npm install @opentelemetry/sdk-node \
  @opentelemetry/auto-instrumentations-node \
  @opentelemetry/exporter-trace-otlp-http
```

### 6.1 Bootstrap da instrumentação

A instrumentação precisa carregar **antes** de qualquer outro módulo, pois ela intercepta `http`, `express`, `pg` etc. no momento do import.

```ts
// src/instrumentation.ts
import { NodeSDK } from "@opentelemetry/sdk-node";
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";

const sdk = new NodeSDK({
  serviceName: "orders-api",
  traceExporter: new OTLPTraceExporter({
    url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT ?? "http://localhost:4318/v1/traces",
  }),
  instrumentations: [
    getNodeAutoInstrumentations({
      "@opentelemetry/instrumentation-fs": { enabled: false }, // muito ruidoso
    }),
  ],
});

sdk.start();

process.on("SIGTERM", () => {
  sdk.shutdown().catch(() => undefined); // descarrega spans pendentes
});
```

Carregue com a flag `--import` (Node 20+):

```json
{
  "scripts": {
    "dev": "tsx watch --import ./src/instrumentation.ts src/server.ts",
    "start": "node --import ./dist/instrumentation.js dist/server.js"
  }
}
```

Com ESM e TypeScript compilado, mantenha o arquivo de instrumentação como primeiro `--import`.

### 6.2 Spans manuais para regra de negócio

```ts
import { trace, SpanStatusCode } from "@opentelemetry/api";

const tracer = trace.getTracer("orders");

export async function checkout(orderId: string) {
  return tracer.startActiveSpan("checkout", async (span) => {
    try {
      span.setAttribute("order.id", orderId);
      const result = await chargeCustomer(orderId);
      span.setAttribute("payment.approved", result.approved);
      return result;
    } catch (err) {
      span.recordException(err as Error);
      span.setStatus({ code: SpanStatusCode.ERROR });
      throw err;
    } finally {
      span.end();
    }
  });
}
```

Crie span manual apenas em operações que importam para diagnóstico (checkout, chamada a gateway), não em cada função.

### 6.3 Ligar logs ao trace

Adicione `traceId` e `spanId` a cada log, no mesmo `mixin` da seção 4:

```ts
import { trace } from "@opentelemetry/api";

mixin: () => {
  const span = trace.getActiveSpan()?.spanContext();
  return {
    ...getContext(),
    ...(span && { traceId: span.traceId, spanId: span.spanId }),
  };
},
```

No Grafana/Datadog, do trace lento você pula para os logs exatos daquele request.

## 7. Health checks: liveness e readiness

Dois endpoints com propósitos diferentes. Confundir os dois causa reinícios em cascata.

| Probe | Pergunta | Se falhar | Verifica |
| --- | --- | --- | --- |
| Liveness | O processo está vivo/travado? | Orquestrador **reinicia** o container | Apenas o próprio processo |
| Readiness | Posso receber tráfego agora? | Orquestrador **remove do balanceador** | Dependências críticas (banco, cache) |
| Startup | Já terminou de subir? | Adia os outros probes | Inicialização lenta |

Regra central: liveness **não** consulta o banco. Se o banco cair e o liveness falhar, todos os pods reiniciam sem resolver nada e pioram o incidente.

```ts
// src/shared/health.ts
import { Router } from "express";
import { prisma } from "../infra/prisma";
import { redis } from "../infra/redis";

export const health = Router();

let shuttingDown = false;
export const markShuttingDown = () => { shuttingDown = true; };

health.get("/health/live", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

health.get("/health/ready", async (_req, res) => {
  if (shuttingDown) return res.status(503).json({ status: "shutting_down" });

  const checks = await Promise.allSettled([
    withTimeout(prisma.$queryRaw`SELECT 1`, 1000),
    withTimeout(redis.ping(), 1000),
  ]);

  const [database, cache] = checks.map((c) => (c.status === "fulfilled" ? "up" : "down"));
  const ready = database === "up" && cache === "up";

  res.status(ready ? 200 : 503).json({ status: ready ? "ok" : "degraded", database, cache });
});

function withTimeout<T>(promise: PromiseLike<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)),
  ]);
}
```

Boas práticas:

- Sempre use timeout nas verificações; um banco lento não pode travar o probe.
- Inclua como dependência de readiness só o que torna o serviço inútil se faltar. Um serviço de e-mail opcional fica de fora.
- O endpoint não exige autenticação, mas não deve expor versão, credenciais ou mensagens de erro detalhadas.
- Respostas rápidas e baratas; probes rodam a cada poucos segundos em cada réplica.

Configuração no Kubernetes:

```yaml
livenessProbe:
  httpGet: { path: /health/live, port: 3333 }
  periodSeconds: 10
  failureThreshold: 3
readinessProbe:
  httpGet: { path: /health/ready, port: 3333 }
  periodSeconds: 5
  failureThreshold: 2
```

Em Docker Compose, use `healthcheck` com `wget -qO- http://localhost:3333/health/ready` e `depends_on: condition: service_healthy`.

---

## 8. Graceful shutdown

Em deploys e scale-down, o orquestrador envia `SIGTERM` e, após um prazo (30s no Kubernetes), `SIGKILL`. Sem tratamento, requests em andamento são cortados e conexões ficam penduradas.

Sequência correta:

1. Receber `SIGTERM`/`SIGINT`.
2. Marcar readiness como `503` para o balanceador parar de enviar tráfego.
3. Esperar uma pequena janela para a remoção propagar.
4. Parar de aceitar conexões novas e aguardar as em andamento (`server.close`).
5. Fechar recursos: banco, Redis, filas, exporters de telemetria.
6. Sair com código `0`; se estourar o prazo, forçar saída com código `1`.

```ts
// src/server.ts
import { createServer } from "node:http";
import { app } from "./app";
import { env } from "./config/env";
import { logger } from "./shared/logger";
import { markShuttingDown } from "./shared/health";
import { prisma } from "./infra/prisma";
import { redis } from "./infra/redis";

const server = createServer(app);
server.listen(env.PORT, () => logger.info({ port: env.PORT }, "server started"));

let closing = false;

async function shutdown(signal: string) {
  if (closing) return;
  closing = true;
  logger.info({ signal }, "shutdown started");

  markShuttingDown();

  const forceExit = setTimeout(() => {
    logger.error("shutdown timeout, forcing exit");
    process.exit(1);
  }, 25_000);
  forceExit.unref();

  await new Promise((r) => setTimeout(r, 5_000)); // propagação do readiness

  server.close(async (err) => {
    if (err) logger.error({ err }, "error closing server");

    try {
      await Promise.all([prisma.$disconnect(), redis.quit()]);
      logger.info("shutdown complete");
      process.exit(err ? 1 : 0);
    } catch (e) {
      logger.error({ err: e }, "error closing resources");
      process.exit(1);
    }
  });

  server.closeIdleConnections(); // Node 18.2+: libera keep-alive ociosos
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
```

### 8.1 Armadilhas

- `CMD ["npm", "start"]` no Dockerfile faz o `npm` ser o PID 1 e **não repassa** `SIGTERM` ao Node. Use `CMD ["node", "dist/server.js"]`.
- O `terminationGracePeriodSeconds` do Kubernetes deve ser maior que o seu timeout interno.
- Conexões longas (WebSocket, SSE) precisam ser fechadas ativamente, pois `server.close` espera por elas indefinidamente.
- Workers de fila devem parar de pegar jobs novos e terminar o atual antes de fechar (`worker.close()` no BullMQ).

### 8.2 Erros fatais: uncaughtException e unhandledRejection

Uma exceção não capturada ou uma Promise rejeitada sem `catch` deixa o processo em estado desconhecido (recursos pela metade, locks não liberados). O comportamento seguro é **logar, tentar fechar rápido e encerrar com código 1**, deixando o orquestrador subir um processo limpo. Continuar rodando como se nada tivesse acontecido é o erro clássico.

Desde o Node 15 uma rejeição não tratada já derruba o processo por padrão; o handler existe para garantir o log estruturado antes da saída. Acrescente ao `server.ts` da seção anterior:

```ts
function crash(err: unknown, origin: string) {
  logger.fatal({ err, origin }, "fatal error, exiting");
  markShuttingDown();

  // O estado é incerto: janela curta, bem menor que a do shutdown normal
  setTimeout(() => process.exit(1), 10_000).unref();

  server.close(() => process.exit(1));
  server.closeIdleConnections();
}

process.on("uncaughtException", (err, origin) => crash(err, origin));
process.on("unhandledRejection", (reason) => crash(reason, "unhandledRejection"));
```

Pontos de atenção:

- Registre os handlers **uma vez**, no entrypoint. Não use `uncaughtException` como `try/catch` global para manter o processo vivo.
- Não faça trabalho pesado ou dependente do estado corrompido (consultas ao banco) no handler. Registre, feche e saia.
- O Pino escrevendo em stdout é síncrono por padrão, então `fatal` chega antes do `process.exit`. Se usar `transport` (worker thread), chame `logger.flush()` antes de sair, senão a última linha pode se perder.
- Garanta que `reason` seja logado em `err` mesmo quando não for um `Error` (alguém deu `reject("texto")`); o stack ajuda a achar a origem.
- Alerte sobre reinícios (`kube_pod_container_status_restarts_total`) para que o crash não passe despercebido atrás do auto-restart.

---

## 9. Alertas

Monitorar sem alertar é só um dashboard bonito; alertar demais faz todos ignorarem o alerta.

### 9.1 Princípios

- Alerte sobre **sintomas** que afetam o usuário (taxa de erro, latência), não sobre causas internas (CPU a 80%).
- Todo alerta deve ser acionável: quem recebe sabe o que fazer. Inclua link para runbook e dashboard.
- Dois níveis: **page** (acorda alguém: usuário afetado agora) e **ticket** (resolver em horário comercial).
- Use janela e `for:` para evitar disparo em pico momentâneo.

### 9.2 SLO e burn rate

Defina um objetivo, por exemplo "99,9% das requisições sem 5xx em 30 dias". O orçamento de erro é 0,1%. Alerte quando o orçamento está sendo consumido rápido demais, não a cada erro isolado.

### 9.3 Regras no Prometheus

```yaml
groups:
  - name: orders-api
    rules:
      - alert: HighErrorRate
        expr: |
          sum(rate(http_request_duration_seconds_count{status_code=~"5.."}[5m]))
            / sum(rate(http_request_duration_seconds_count[5m])) > 0.02
        for: 5m
        labels: { severity: page }
        annotations:
          summary: "Mais de 2% de erros 5xx nos últimos 5 minutos"
          runbook: "https://wiki.interna/runbooks/orders-api-5xx"

      - alert: HighLatencyP95
        expr: |
          histogram_quantile(0.95,
            sum(rate(http_request_duration_seconds_bucket[5m])) by (le)) > 1
        for: 10m
        labels: { severity: ticket }
        annotations:
          summary: "p95 acima de 1s por 10 minutos"

      - alert: EventLoopLagHigh
        expr: nodejs_eventloop_lag_p99_seconds > 0.2
        for: 5m
        labels: { severity: ticket }

      - alert: InstanceDown
        expr: up{job="orders-api"} == 0
        for: 2m
        labels: { severity: page }
```

## 10. Checklist final

- [ ] Logs em JSON no stdout, com nível configurável por variável de ambiente.
- [ ] Redaction de `authorization`, `cookie`, senhas, tokens e documentos.
- [ ] `requestId` gerado/validado na borda e propagado com AsyncLocalStorage.
- [ ] `requestId` e `traceId` presentes em todas as linhas de log.
- [ ] Erro logado uma vez, no handler central, com `err` completo.
- [ ] `/metrics` com métricas padrão, histograma de latência e métricas de negócio.
- [ ] Labels de baixa cardinalidade (rota por template, sem ids).
- [ ] OpenTelemetry carregado antes da aplicação, com amostragem configurada.
- [ ] Liveness sem dependências externas; readiness com timeout em cada dependência.
- [ ] Graceful shutdown com `SIGTERM`, readiness 503, `server.close` e fechamento de recursos.
- [ ] `uncaughtException` e `unhandledRejection` logam `fatal` e encerram o processo com código 1.
- [ ] `requestId` repassado em chamadas de saída para serviços internos.
- [ ] Dockerfile executa `node` diretamente (sem `npm start`) para receber sinais.
- [ ] Alertas por sintoma, com `for:`, severidade e runbook.

## Referências

- Pino: https://getpino.io
- prom-client: https://github.com/siimon/prom-client
- OpenTelemetry JS: https://opentelemetry.io/docs/languages/js/
- Prometheus (alerting): https://prometheus.io/docs/practices/alerting/
- Google SRE Book, capítulo "Monitoring Distributed Systems"
