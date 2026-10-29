# Testes e CI/CD em Node.js

## Índice

1. [Pirâmide de testes](#1-pirâmide-de-testes)
2. [Jest x Vitest](#2-jest-x-vitest)
3. [Testes unitários e mocking](#3-testes-unitários-e-mocking)
4. [Testes de API com Supertest](#4-testes-de-api-com-supertest)
5. [Integração com banco real (Testcontainers)](#5-integração-com-banco-real-testcontainers)
6. [Fixtures e factories](#6-fixtures-e-factories)
7. [Testes E2E](#7-testes-e2e)
8. [Cobertura](#8-cobertura)
9. [CI/CD: visão geral](#9-cicd-visão-geral)
10. [Pipeline de CI com GitHub Actions](#10-pipeline-de-ci-com-github-actions)
11. [Cache e matriz de versões do Node](#11-cache-e-matriz-de-versões-do-node)
12. [Build e push de imagem Docker](#12-build-e-push-de-imagem-docker)
13. [Deploy automático](#13-deploy-automático)
14. [Secrets e ambientes](#14-secrets-e-ambientes)
15. [Checklist final](#15-checklist-final)

---

## 1. Pirâmide de testes

```txt
        /\
       /E2E\          poucos, lentos, alto valor de confiança
      /------\
     /Integração\     moderados: rotas + banco real
    /------------\
   /  Unitários   \   muitos, rápidos, isolados
  /----------------\
```

Princípios:

- Teste **comportamento**, não implementação. Se refatorar sem mudar o resultado quebra o teste, o teste estava acoplado demais.
- Regra de negócio (cálculo, validação, permissão) vai em unitário. Consulta SQL, transação, constraint e serialização vão em integração.
- Um teste, um motivo para falhar. Nome descreve o cenário: `deve rejeitar pedido sem estoque`.
- Testes são independentes e rodam em qualquer ordem; nenhum depende de estado deixado por outro.

---

## 2. Jest x Vitest

| Aspecto | Jest | Vitest |
| --- | --- | --- |
| TypeScript | Precisa de `ts-jest` ou SWC/Babel | Nativo (esbuild) |
| ESM | Suporte experimental, configuração trabalhosa | Nativo |
| Velocidade | Boa | Muito maior, com watch inteligente |
| API | `jest.fn`, `jest.mock` | `vi.fn`, `vi.mock` (quase idêntica) |

Recomendação:

- Projeto novo em TypeScript/ESM: **Vitest**.
- Projeto existente em Jest funcionando: mantenha; migrar só se ESM/performance incomodar. A API é parecida, então a migração é barata.

### 2.1 Configuração do Vitest

```bash
npm install -D vitest @vitest/coverage-v8 supertest @types/supertest
```

```ts
// vitest.config.ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: false,
    clearMocks: true,
    restoreMocks: true,
    projects: [
      { extends: true, test: { name: "unit", include: ["tests/unit/**/*.spec.ts"] } },
      {
        extends: true,
        test: {
          name: "integration",
          include: ["tests/integration/**/*.spec.ts"],
          globalSetup: ["tests/setup/global-db.ts"],
          testTimeout: 30_000,
          fileParallelism: false,
        },
      },
    ],
    coverage: { provider: "v8", include: ["src/**/*.ts"], exclude: ["src/server.ts", "src/config/**"] },
  },
});
```


## 3. Testes unitários e mocking

### 3.1 Vocabulário

| Termo | O que é | Exemplo |
| --- | --- | --- |
| Stub | Devolve resposta fixa; não verifica uso | Repository que sempre retorna um usuário |
| Mock | Verifica interações (chamado? com quê?) | Garante que o e-mail foi enviado uma vez |
| Spy | Observa função real sem substituí-la (ou a substitui parcialmente) | `vi.spyOn(Date, "now")` |
| Fake | Implementação simplificada funcional | Repository em memória |

### 3.2 Service com dependências injetadas

A forma mais simples de isolar é receber as dependências no construtor (`OrderService(orders, stock, mailer)`), como no padrão do guia de arquitetura.

```ts
// tests/unit/order.service.spec.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { OrderService } from "../../src/modules/orders/order.service";

describe("OrderService.create", () => {
  const orders = { create: vi.fn() };
  const stock = { check: vi.fn() };
  const mailer = { send: vi.fn() };
  const service = new OrderService(orders as never, stock as never, mailer as never);

  const items = [{ productId: "p1", quantity: 2 }];

  beforeEach(() => {
    orders.create.mockResolvedValue({ id: "o1", userId: "u1" });
  });

  it("cria o pedido e notifica o usuário quando há estoque", async () => {
    stock.check.mockResolvedValue(true);

    const order = await service.create("u1", items);

    expect(order.id).toBe("o1");
    expect(mailer.send).toHaveBeenCalledOnce();
    expect(mailer.send).toHaveBeenCalledWith("u1", "order-created", { orderId: "o1" });
  });

  it("rejeita sem estoque e não persiste nada", async () => {
    stock.check.mockResolvedValue(false);

    await expect(service.create("u1", items)).rejects.toMatchObject({ statusCode: 409 });

    expect(orders.create).not.toHaveBeenCalled();
    expect(mailer.send).not.toHaveBeenCalled();
  });
});
```

### 3.3 Quando não mockar

- **Banco**: mockar Prisma em teste de repository só prova que você chamou o mock. Use banco real (seção 5).
- **Código seu e puro**: funções utilitárias entram reais no teste do service.
- **HTTP externo**: mocke na rede (MSW ou `nock`/`undici MockAgent`), não a biblioteca, para exercitar serialização e tratamento de erro real. Chame `agent.disableNetConnect()` no `MockAgent` do undici para que nenhum teste acesse a internet por engano.

### 3.4 Mock de módulo

Quando a dependência é importada diretamente (não injetada), `vi.mock` substitui o módulo inteiro para o arquivo de teste. A chamada é içada (hoisted) para o topo, antes dos imports.

```ts
// src/modules/orders/notify-order.ts
import { sendMail } from "../../shared/mailer";

export async function notifyOrder(email: string, orderId: string) {
  await sendMail({ to: email, template: "order-created", data: { orderId } });
}
```

```ts
// tests/unit/notify-order.spec.ts
import { describe, it, expect, vi } from "vitest";
import { sendMail } from "../../src/shared/mailer";
import { notifyOrder } from "../../src/modules/orders/notify-order";

vi.mock("../../src/shared/mailer", () => ({ sendMail: vi.fn() }));

describe("notifyOrder", () => {
  it("envia o e-mail com o template de pedido criado", async () => {
    await notifyOrder("ana@exemplo.com", "o1");

    expect(sendMail).toHaveBeenCalledWith({
      to: "ana@exemplo.com",
      template: "order-created",
      data: { orderId: "o1" },
    });
  });

  it("propaga a falha do envio", async () => {
    vi.mocked(sendMail).mockRejectedValueOnce(new Error("smtp down"));

    await expect(notifyOrder("ana@exemplo.com", "o1")).rejects.toThrow("smtp down");
  });
});
```

Para trocar só parte do módulo e manter o resto real, use `importOriginal`:

```ts
vi.mock("../../src/shared/mailer", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../src/shared/mailer")>()),
  sendMail: vi.fn(),
}));
```

Com `clearMocks: true` na config (seção 2.1), as chamadas registradas são zeradas entre testes, mas implementações definidas com `mockResolvedValue` persistem; use `mockResolvedValueOnce` quando valer para um teste só. Prefira injeção de dependência quando você controla o código; reserve `vi.mock` para módulos de terceiros ou legados.

### 3.5 Fake timers

Código que depende de tempo (retry com backoff, expiração, debounce) não deve esperar de verdade. `vi.useFakeTimers()` assume `setTimeout`, `setInterval` e `Date`, e o teste avança o relógio manualmente.

```ts
// src/shared/retry.ts
export async function retry<T>(fn: () => Promise<T>, retries: number, delayMs: number): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (retries <= 0) throw err;
    await new Promise((r) => setTimeout(r, delayMs));
    return retry(fn, retries - 1, delayMs * 2);
  }
}
```

```ts
// tests/unit/retry.spec.ts
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { retry } from "../../src/shared/retry";

describe("retry", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers()); // sempre restaure, senão vaza para outros testes

  it("tenta de novo com backoff exponencial até dar certo", async () => {
    const fn = vi.fn().mockRejectedValueOnce(new Error("falha 1")).mockRejectedValueOnce(new Error("falha 2")).mockResolvedValue("ok");

    const result = retry(fn, 3, 1000);

    await vi.advanceTimersByTimeAsync(1000); // 1ª espera
    expect(fn).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(2000); // 2ª espera (dobrou)

    await expect(result).resolves.toBe("ok");
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it("desiste depois de esgotar as tentativas", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("sempre falha"));

    const result = retry(fn, 1, 500);
    const assertion = expect(result).rejects.toThrow("sempre falha"); // registra o handler antes de avançar
    await vi.advanceTimersByTimeAsync(500);

    await assertion;
    expect(fn).toHaveBeenCalledTimes(2);
  });
});
```

Para lógica baseada em data (token expirado, reserva vencida), congele o relógio com `vi.setSystemTime`:

```ts
it("considera a reserva expirada após 15 minutos", () => {
  vi.setSystemTime(new Date("2025-01-01T10:00:00Z"));
  const reservation = createReservation(); // expiresAt = agora + 15 min

  vi.setSystemTime(new Date("2025-01-01T10:16:00Z"));

  expect(isExpired(reservation)).toBe(true);
});
```

Use `advanceTimersByTimeAsync` (e não a versão síncrona) quando houver Promises no meio, e **não** combine fake timers com testes que dependem de I/O real (banco, rede), pois os timeouts internos do driver ficam congelados.

---

## 4. Testes de API com Supertest

Supertest chama o `app` Express direto, sem abrir porta. Para isso o `app.ts` deve exportar o app separado do `server.ts` (que faz `listen`), como no guia de arquitetura.

```ts
import request from "supertest";
import { describe, it, expect } from "vitest";
import { app } from "../../src/app";

describe("POST /users", () => {
  it("retorna 400 com payload inválido", async () => {
    const res = await request(app).post("/users").send({ email: "invalido" });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("message");
  });

  it("retorna 401 em rota protegida sem token", async () => {
    const res = await request(app).get("/orders");
    expect(res.status).toBe(401);
  });
});
```


---

## 5. Integração com banco real (Testcontainers)

SQLite em memória ou mock do ORM escondem diferenças reais: tipos, constraints, `ON CONFLICT`, transações, índices únicos. O Testcontainers sobe um Postgres descartável em Docker durante os testes, igual ao de produção.

```bash
npm install -D @testcontainers/postgresql
```

### 5.1 Setup global (um container por execução)

```ts
// tests/setup/global-db.ts
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { execSync } from "node:child_process";

let container: StartedPostgreSqlContainer;

export async function setup() {
  container = await new PostgreSqlContainer("postgres:16-alpine").start();

  const url = container.getConnectionUri();
  process.env.DATABASE_URL = url;

  execSync("npx prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: url },
    stdio: "inherit",
  });
}

export async function teardown() {
  await container.stop();
}
```

### 5.2 Isolamento entre testes

Opção simples: truncar as tabelas antes de cada teste.

```ts
// tests/setup/db.ts
import { prisma } from "../../src/infra/prisma";

export async function resetDb() {
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'
  `;
  const list = tables.map((t) => `"public"."${t.tablename}"`).join(", ");
  if (list) await prisma.$executeRawUnsafe(`TRUNCATE ${list} RESTART IDENTITY CASCADE`);
}
```



### 5.3 Teste de integração de ponta a ponta na API

```ts
// tests/integration/create-order.spec.ts
import request from "supertest";
import { describe, it, expect, beforeEach } from "vitest";
import { app } from "../../src/app";
import { prisma } from "../../src/infra/prisma";
import { makeUser, makeProduct, tokenFor } from "../factories";
import { resetDb } from "../setup/db";

describe("POST /orders", () => {
  beforeEach(resetDb);

  it("persiste o pedido e baixa o estoque na mesma transação", async () => {
    const user = await makeUser();
    const product = await makeProduct({ stock: 5, price: 1000 });

    const res = await request(app)
      .post("/orders")
      .set("Authorization", `Bearer ${tokenFor(user)}`)
      .send({ items: [{ productId: product.id, quantity: 2 }] });

    expect(res.status).toBe(201);

    const saved = await prisma.order.findUniqueOrThrow({
      where: { id: res.body.id },
      include: { items: true },
    });
    expect(saved.total).toBe(2000);

    const after = await prisma.product.findUniqueOrThrow({ where: { id: product.id } });
    expect(after.stock).toBe(3);
  });

  it("não deixa o estoque negativo em pedidos concorrentes", async () => {
    const user = await makeUser();
    const product = await makeProduct({ stock: 1 });
    const send = () =>
      request(app)
        .post("/orders")
        .set("Authorization", `Bearer ${tokenFor(user)}`)
        .send({ items: [{ productId: product.id, quantity: 1 }] });

    const results = await Promise.all([send(), send()]);

    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
  });
});
```

O segundo teste só é possível com banco real: ele valida a transação e a constraint, que é justamente o que mocks não pegam.

## 6. Fixtures e factories

**Fixture** é dado fixo e pronto (um JSON). Serve para respostas de APIs externas. **Factory** gera dados válidos com valores padrão e permite sobrescrever só o que importa para o teste.

```bash
npm install -D @faker-js/faker
```

```ts
// tests/factories/index.ts
import { faker } from "@faker-js/faker";
import { prisma } from "../../src/infra/prisma";
import { signAccessToken } from "../../src/shared/utils/jwt";
import type { Prisma, User } from "@prisma/client";

export function makeUser(overrides: Partial<Prisma.UserCreateInput> = {}) {
  return prisma.user.create({
    data: {
      name: faker.person.fullName(),
      email: faker.internet.email().toLowerCase(),
      password: "hash-qualquer",
      ...overrides,
    },
  });
}


export const makeProduct = (data: Partial<Prisma.ProductCreateInput> = {}) =>
  prisma.product.create({
    data: { name: faker.commerce.productName(), price: 1000, stock: 10, ...data },
  });

export const tokenFor = (user: User) => signAccessToken({ sub: user.id });
```

Regras:

- O teste declara só o dado relevante ao cenário (`stock: 0`); o resto é padrão. Isso deixa claro o que importa.
- Defina uma seed (`faker.seed(123)`) para falhas reproduzíveis. Factories não duplicam regra de negócio.

---

## 7. Testes E2E

E2E valida a aplicação como o usuário a usa: processo real, HTTP real, banco real. Fica no topo da pirâmide: poucos, cobrindo jornadas críticas (cadastro, login, checkout), não cada regra.

### 7.1 Em API pura

Suba o servidor numa porta aleatória e use `fetch`, sem Supertest:

```ts
// tests/e2e/checkout.spec.ts
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import type { AddressInfo } from "node:net";
import { createServer, type Server } from "node:http";
import { app } from "../../src/app";

let server: Server;
let baseUrl: string;

beforeAll(() => {
  server = createServer(app).listen(0);
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => new Promise((resolve) => server.close(resolve)));

const call = (path: string, body?: unknown, token?: string) =>
  fetch(`${baseUrl}${path}`, {
    method: body ? "POST" : "GET",
    headers: { "content-type": "application/json", ...(token && { authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });

it("jornada: cadastra, autentica, cria pedido e consulta", async () => {
  const creds = { email: "e2e@exemplo.com", password: "Senha@12345" };
  await call("/users", { name: "E2E", ...creds });
  const { accessToken } = await (await call("/auth/login", creds)).json();

  const order = await call("/orders", { items: [{ productId: "seed-product", quantity: 1 }] }, accessToken);
  expect(order.status).toBe(201);

  const { id } = await order.json();
  const found = await call(`/orders/${id}`, undefined, accessToken);
  expect(found.status).toBe(200);
});
```

O `seed-product` vem de um seed do banco de teste (rode `prisma db seed` no `globalSetup`). Para testar a imagem real, suba-a com `GenericContainer` (Testcontainers) ou `docker compose up` no CI e aponte a suíte para `http://localhost:3333`.

### 7.2 Flakiness e front-end

- Nunca use `sleep` fixo; espere por condição (`vi.waitFor`). Dados isolados por teste, relógio e aleatoriedade controlados.
- Para E2E de navegador, use Playwright. Em API pura não é necessário.

---

## 8. Cobertura

Cobertura mede **quais linhas executaram**, não se o comportamento foi verificado. 100% de cobertura com asserts fracos prova pouco; 70% focado em regra de negócio vale mais.

Limites mínimos que quebram o build ao regredir:

```ts
// vitest.config.ts (dentro de coverage)
thresholds: {
  lines: 80,
  branches: 75,
  functions: 80,
  statements: 80,
},
```

Uso prático:

- Defina o piso no CI e **não o reduza**. Suba gradualmente.
- Exclua o que não agrega: bootstrap (`server.ts`), configuração, código gerado.
- Teste de mutação (Stryker) em módulos críticos mede a qualidade real das asserções.

---

## 9. CI/CD: visão geral

- **CI**: todo push/PR valida o código (lint, tipos, testes, build).
- **CD**: merge na `main` gera o artefato (imagem Docker) e o implanta nos ambientes, com aprovação manual em produção.

Fluxo: PR roda lint, tipos, testes e build (bloqueia o merge se falhar); merge na `main` builda a imagem, implanta em staging e, após aprovação, em produção.

- Construa o artefato **uma vez** e promova a mesma imagem entre ambientes.
- Proteja a `main`: exija PR, status checks verdes e revisão.

---

## 10. Pipeline de CI com GitHub Actions

Conceitos: **workflow** (arquivo YAML) contém **jobs** (rodam em runners separados, em paralelo por padrão) que contêm **steps**. Gatilhos em `on:`.

```yaml
# .github/workflows/ci.yml
name: CI

on:
  pull_request:
  push:
    branches: [main]

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true   # cancela execuções antigas do mesmo branch

permissions:
  contents: read             # menor privilégio por padrão

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck   # tsc --noEmit
      - run: npm run build

  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - run: npx prisma generate
      - run: npm run test:coverage   # Testcontainers usa o Docker do runner
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: coverage
          path: coverage/
```

Pontos importantes:

- `npm ci` (não `npm install`): instala exatamente o `package-lock.json`, mais rápido e reprodutível.
- `lint` e `test` rodam em paralelo, em runners separados; use `needs: [lint, test]` em jobs que dependem deles (deploy).
- `concurrency` evita gastar minutos em commits já superados.
- Adicione `npm audit --omit=dev --audit-level=high` como step (veja o guia de segurança) e o Dependabot em `.github/dependabot.yml`.

Alternativa ao Testcontainers no CI: o bloco `services:` do job sobe um `postgres:16-alpine` com `--health-cmd "pg_isready"` e `DATABASE_URL` apontando para `localhost:5432`; rode `npx prisma migrate deploy` antes dos testes. Use um caminho ou outro, não ambos.

---

## 11. Cache e matriz de versões do Node

### 11.1 Cache

`actions/setup-node` com `cache: npm` guarda `~/.npm` com chave baseada no `package-lock.json`; basta na maioria dos casos. O cache de camadas Docker está na seção 12. Nunca cacheie `node_modules` entre versões de Node ou sistemas: módulos nativos quebram.

### 11.2 Matriz de versões

Útil para **bibliotecas** que suportam várias versões. Para uma **aplicação** que roda em uma versão só (a da imagem Docker), testar em várias é desperdício; teste na versão de produção, e opcionalmente na próxima LTS para antecipar migração.

```yaml
  test:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        node: [20, 22, 24]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node }}
          cache: npm
      - run: npm ci
      - run: npm test
```


- Cada combinação consome minutos; limite a matriz ao que o projeto realmente suporta.

---

## 12. Build e push de imagem Docker

Imagem multi-stage, para a produção levar só o necessário (complementa o Dockerfile simples do guia de arquitetura):

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build

FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/node_modules/.prisma ./node_modules/.prisma
USER node
EXPOSE 3333
CMD ["node", "dist/server.js"]
```

Workflow que publica no GitHub Container Registry (GHCR):

```yaml
# .github/workflows/release.yml
name: Release

on:
  push:
    branches: [main]
    tags: ["v*.*.*"]

permissions:
  contents: read
  packages: write            # necessário para publicar no GHCR

env:
  IMAGE: ghcr.io/${{ github.repository }}

jobs:
  image:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: docker/setup-buildx-action@v3

      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - id: meta
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.IMAGE }}
          tags: |
            type=sha,format=short
            type=semver,pattern={{version}}
            type=raw,value=latest,enable={{is_default_branch}}

      - uses: docker/build-push-action@v6
        with:
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
```

Boas práticas:

- Tag por **SHA do commit** (imutável, rastreável). `latest` é conveniência, nunca referência de deploy.
- Para Docker Hub ou ECR, troque o `login-action` e use secrets (`DOCKERHUB_TOKEN`) ou OIDC (seção 14).
- Escaneie a imagem antes de publicar (Trivy: `aquasecurity/trivy-action`) e falhe em vulnerabilidades críticas.
- Use `.dockerignore` (`node_modules`, `.git`, `.env`) para não vazar segredos.
- Só publique depois do CI verde (`workflow_run` ou `needs`).

---

## 13. Deploy automático

### 13.1 Encadeando CI, imagem e deploy

Os jobs abaixo continuam no `release.yml` da seção 12, depois do job `image`. O deploy roda numa máquina remota, onde `GITHUB_SHA` não existe, então a tag é calculada no job `image` e repassada ao script via `envs`. Acrescente ao job `image`:

```yaml
  image:
    outputs:
      tag: sha-${{ steps.short.outputs.sha }}   # mesmo formato do type=sha,format=short
    steps:
      # ... passos da seção 12 ...
      - id: short
        run: echo "sha=${GITHUB_SHA::7}" >> "$GITHUB_OUTPUT"
```

E os jobs de deploy, restritos à `main` (tags `v*` só publicam a imagem):

```yaml
  deploy-staging:
    if: github.ref == 'refs/heads/main'
    needs: image
    runs-on: ubuntu-latest
    environment: staging
    concurrency:
      group: deploy-staging
      cancel-in-progress: false
    steps:
      - name: Deploy via SSH
        uses: appleboy/ssh-action@v1
        env:
          IMAGE_TAG: ${{ needs.image.outputs.tag }}
        with:
          host: ${{ vars.DEPLOY_HOST }}
          username: deploy
          key: ${{ secrets.DEPLOY_SSH_KEY }}
          envs: IMAGE_TAG
          script: |
            set -e
            cd /srv/orders-api
            docker compose pull app
            docker compose run --rm app npx prisma migrate deploy
            docker compose up -d app

  smoke-test-staging:
    needs: deploy-staging
    runs-on: ubuntu-latest
    steps:
      - run: curl -fsS --retry 20 --retry-delay 5 --retry-connrefused "${{ vars.STAGING_URL }}/health/ready"

  deploy-production:
    needs: [image, smoke-test-staging]
    runs-on: ubuntu-latest
    environment:
      name: production            # required reviewers: o job pausa até um humano aprovar
      url: https://api.exemplo.com
    concurrency:
      group: deploy-production
      cancel-in-progress: false   # nunca cancele um deploy em andamento
    steps:
      - name: Deploy via SSH
        uses: appleboy/ssh-action@v1
        env:
          IMAGE_TAG: ${{ needs.image.outputs.tag }}
        with:
          host: ${{ vars.DEPLOY_HOST }}       # valor de produção, vindo do environment
          username: deploy
          key: ${{ secrets.DEPLOY_SSH_KEY }}  # chave de produção, isolada da de staging
          envs: IMAGE_TAG
          script: |
            set -e
            cd /srv/orders-api
            docker compose pull app
            docker compose run --rm app npx prisma migrate deploy
            docker compose up -d app

      - name: Smoke test de produção
        run: curl -fsS --retry 20 --retry-delay 5 --retry-connrefused "${{ vars.PRODUCTION_URL }}/health/ready"
```

Configure o ambiente `production` em Settings > Environments: adicione os **required reviewers**, restrinja a branch `main` e cadastre `DEPLOY_SSH_KEY` e `DEPLOY_HOST` nele. O workflow pausa em `deploy-production` e só segue depois da aprovação; `STAGING_URL` e `PRODUCTION_URL` podem ser variables do repositório. Se o smoke test de produção falhar, o job fica vermelho e o rollback (seção 13.2) é reimplantar a tag anterior.

O mesmo nome de variável (`DEPLOY_HOST`) aponta para servidores diferentes em cada `environment`. Para Kubernetes: `kubectl set image` + `kubectl rollout status`, ou GitOps (Argo CD/Flux) com o pipeline apenas atualizando a tag no repositório de manifests. Em PaaS (Fly.io, Render), um step com a CLI ou webhook.

### 13.2 Cuidados no deploy

- **Migrations**: rode `prisma migrate deploy` (nunca `migrate dev`) como passo antes de subir a versão nova. Migrations devem ser compatíveis com a versão anterior do código (expand/contract) para permitir rollback e deploy sem downtime.
- **Zero downtime**: rolling update com readiness probe (veja o guia de observabilidade) e graceful shutdown.
- **Rollback**: como a imagem é imutável por SHA, reverter é reimplantar a tag anterior. Tenha esse comando documentado.
- **Smoke test** pós-deploy falhando deve interromper a promoção para produção.
- **Evite deploys concorrentes** no mesmo ambiente: o bloco `concurrency` com `cancel-in-progress: false` nos jobs de deploy (seção 13.1) enfileira a execução seguinte em vez de cancelar a atual.

---

## 14. Secrets e ambientes

### 14.1 Secrets e variables

- `secrets.X`: credenciais, tokens, chaves SSH. Mascarados nos logs.
- `vars.X`: configuração não sensível (URLs, nomes). Visíveis.
- Defina em nível de repositório, organização ou **ambiente**.
- Passe o secret só no step que precisa (`env:` do step), nunca imprima (`echo`); a máscara não cobre valores transformados (base64, trechos).
- Secrets não chegam a PRs de forks; não contorne com `pull_request_target`, que executa código não confiável com acesso a eles.
- Reduza `GITHUB_TOKEN` com `permissions:` ao mínimo e rotacione secrets em caso de vazamento.

### 14.2 Environments

Ambientes (`staging`, `production`) têm secrets e variables isolados, **required reviewers** (o job pausa até aprovação humana), restrição de branches que podem implantar (só `main`) e histórico de deployments.

```yaml
environment:
  name: production
  url: https://api.exemplo.com
```

### 14.3 OIDC e segurança da pipeline

Para AWS, GCP e Azure, prefira OIDC: o GitHub emite um token JWT temporário por execução e o provedor o troca por credenciais de curta duração, sem chave estática armazenada nos secrets.

Exemplo completo com GitHub Actions e AWS (publicar a imagem no ECR e atualizar o ECS).

**1. No AWS, crie o provedor de identidade OIDC** (uma vez por conta): URL `https://token.actions.githubusercontent.com`, audience `sts.amazonaws.com`.

**2. Crie a role** com a trust policy abaixo. A condição `sub` é o que limita quem pode assumir a role; sem ela, qualquer repositório do GitHub poderia.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          "token.actions.githubusercontent.com:sub": "repo:minha-org/orders-api:environment:production"
        }
      }
    }
  ]
}
```

Com `environment: production` no job, o `sub` vira `repo:minha-org/orders-api:environment:production`; sem environment seria `repo:minha-org/orders-api:ref:refs/heads/main`. Anexe à role apenas as permissões necessárias (`ecr:*` do repositório específico, `ecs:UpdateService`), nunca `AdministratorAccess`.

**3. Use no workflow:**

```yaml
permissions:
  id-token: write   # permite ao job pedir o token OIDC
  contents: read

jobs:
  deploy-production:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4

      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/github-orders-api-deploy
          aws-region: sa-east-1
          # sem access-key nem secret: credenciais temporárias (1h por padrão)

      - id: ecr
        uses: aws-actions/amazon-ecr-login@v2

      - name: Build e push
        run: |
          IMAGE=${{ steps.ecr.outputs.registry }}/orders-api:sha-${GITHUB_SHA::7}
          docker build -t "$IMAGE" .
          docker push "$IMAGE"

      - name: Atualizar o serviço
        run: |
          aws ecs update-service --cluster orders --service orders-api --force-new-deployment
          aws ecs wait services-stable --cluster orders --services orders-api
```

Vantagens: nada para rotacionar nem vazar, a credencial expira sozinha e a trust policy amarra o acesso a um repositório e ambiente específicos. GCP (`google-github-actions/auth` com Workload Identity Federation) e Azure (`azure/login` com federated credentials) seguem o mesmo princípio.

Nunca interpole conteúdo controlado por terceiros (título de PR, nome de branch) direto em `run:`; é injeção de comando.

```yaml
# Vulnerável: - run: echo "${{ github.event.pull_request.title }}"
- run: echo "$TITLE"
  env:
    TITLE: ${{ github.event.pull_request.title }}
```

Fixe actions de terceiros por SHA, prefira as oficiais (`actions/*`, `docker/*`) e mantenha o Dependabot atualizando as versões. Segredos de runtime da aplicação ficam no gerenciador da plataforma (Secrets Manager, Vault), nunca na imagem.

---

## 15. Checklist final

CI/CD:

- [ ] `npm ci`, lint, typecheck, testes e build em todo PR.
- [ ] Branch `main` protegida com status checks obrigatórios.
- [ ] Node fixado por `.nvmrc`; matriz apenas se for biblioteca.
- [ ] Imagem multi-stage, não root, tag por SHA, promovida de staging para produção.
- [ ] Migrations aplicadas antes do deploy, compatíveis com a versão anterior.
- [ ] Smoke test pós-deploy, aprovação manual em produção, secrets por ambiente e `permissions:` mínimas.
- [ ] Rollback documentado e testado.
