# Frameworks Avançados em Node.js – Fastify, NestJS e Hono

## Índice

1. [Visão geral e o endpoint de referência](#1-visão-geral-e-o-endpoint-de-referência)
2. [Express (baseline)](#2-express-baseline)
3. [Fastify](#3-fastify)
4. [NestJS](#4-nestjs)
5. [Hono](#5-hono)
6. [Comparação com Express](#6-comparação-com-express)
7. [Critério de escolha](#7-critério-de-escolha)
8. [Checklist](#8-checklist)

---

## 1. Visão geral e o endpoint de referência

| Framework | Filosofia | Ponto forte |
|---|---|---|
| Express | Minimalista, middleware | Ecossistema e familiaridade |
| Fastify | Plugins + schema | Performance e validação nativa |
| NestJS | Opinativo, DI, módulos | Estrutura para times e sistemas grandes |
| Hono | Web Standards, ultraleve | Multi-runtime (edge, Bun, Deno, Node) |

Para comparar, o mesmo recurso nos quatro: **CRUD de `users`** com validação de entrada, 404 quando não existe e código 201/204 corretos.

Contrato (igual em todos):

| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| GET | `/users` | - | 200 lista |
| GET | `/users/:id` | - | 200 ou 404 |
| POST | `/users` | `{ name, email }` | 201 |
| PUT | `/users/:id` | `{ name, email }` | 200 ou 404 |
| DELETE | `/users/:id` | - | 204 ou 404 |

Camada de dados compartilhada (um repositório em memória, para focar no framework; em produção seria Prisma/SQL):

```ts
// src/users/users.store.ts
export interface User { id: string; name: string; email: string }
export type UserInput = Omit<User, 'id'>;

const users = new Map<string, User>();

export const usersStore = {
  list: () => [...users.values()],
  get: (id: string) => users.get(id),
  create: (data: UserInput): User => {
    const user = { id: crypto.randomUUID(), ...data };
    users.set(user.id, user);
    return user;
  },
  update: (id: string, data: UserInput): User | undefined => {
    if (!users.has(id)) return undefined;
    const user = { id, ...data };
    users.set(id, user);
    return user;
  },
  remove: (id: string) => users.delete(id),
};
```

Schema Zod compartilhado (usado em Express, NestJS e Hono; o Fastify usa JSON Schema ou o provider Zod):

```ts
// src/users/users.schema.ts
import { z } from 'zod';

export const userInput = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
});
export type UserInputDto = z.infer<typeof userInput>;
```

---

## 2. Express (baseline)

```ts
// src/express/app.ts
import express, { type NextFunction, type Request, type Response } from 'express';
import { ZodError } from 'zod';
import { usersStore } from '../users/users.store.js';
import { userInput } from '../users/users.schema.js';

export const app = express();
app.use(express.json({ limit: '100kb' }));

const users = express.Router();

users.get('/', (_req, res) => res.json(usersStore.list()));

users.get('/:id', (req, res) => {
  const user = usersStore.get(req.params.id);
  if (!user) return res.status(404).json({ message: 'Usuário não encontrado' });
  res.json(user);
});

users.post('/', (req, res) => {
  const data = userInput.parse(req.body);
  res.status(201).json(usersStore.create(data));
});

users.put('/:id', (req, res) => {
  const user = usersStore.update(req.params.id, userInput.parse(req.body));
  if (!user) return res.status(404).json({ message: 'Usuário não encontrado' });
  res.json(user);
});

users.delete('/:id', (req, res) => {
  if (!usersStore.remove(req.params.id)) return res.status(404).json({ message: 'Usuário não encontrado' });
  res.status(204).end();
});

app.use('/users', users);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ZodError) return res.status(400).json({ errors: err.flatten().fieldErrors });
  console.error(err);
  res.status(500).json({ message: 'Erro interno' });
});

app.listen(3000);
```

---

## 3. Fastify

Foco: performance, validação por **JSON Schema** e arquitetura de **plugins** com encapsulamento.

```bash
npm i fastify
npm i fastify-type-provider-zod   # opcional: usar Zod no lugar de JSON Schema
```

### 3.1 CRUD

```ts
// src/fastify/users.routes.ts
import type { FastifyPluginAsync } from 'fastify';
import { usersStore } from '../users/users.store.js';

const user = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    email: { type: 'string' },
  },
} as const;

const body = {
  type: 'object',
  required: ['name', 'email'],
  additionalProperties: false,
  properties: {
    name: { type: 'string', minLength: 2, maxLength: 100 },
    email: { type: 'string', format: 'email' },
  },
} as const;

const params = {
  type: 'object',
  required: ['id'],
  properties: { id: { type: 'string' } },
} as const;

const notFound = { type: 'object', properties: { message: { type: 'string' } } } as const;

interface Body { name: string; email: string }
interface Params { id: string }

export const usersRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', { schema: { response: { 200: { type: 'array', items: user } } } }, async () =>
    usersStore.list(),
  );

  app.get<{ Params: Params }>(
    '/:id',
    { schema: { params, response: { 200: user, 404: notFound } } },
    async (req, reply) => {
      const found = usersStore.get(req.params.id);
      return found ?? reply.code(404).send({ message: 'Usuário não encontrado' });
    },
  );

  app.post<{ Body: Body }>(
    '/',
    { schema: { body, response: { 201: user } } },
    async (req, reply) => reply.code(201).send(usersStore.create(req.body)),
  );

  app.put<{ Params: Params; Body: Body }>(
    '/:id',
    { schema: { params, body, response: { 200: user, 404: notFound } } },
    async (req, reply) => {
      const updated = usersStore.update(req.params.id, req.body);
      return updated ?? reply.code(404).send({ message: 'Usuário não encontrado' });
    },
  );

  app.delete<{ Params: Params }>(
    '/:id',
    { schema: { params, response: { 404: notFound } } },
    async (req, reply) => {
      if (!usersStore.remove(req.params.id)) return reply.code(404).send({ message: 'Usuário não encontrado' });
      return reply.code(204).send();
    },
  );
};
```

```ts
// src/fastify/server.ts
import Fastify from 'fastify';
import { usersRoutes } from './users.routes.js';

const app = Fastify({ logger: true });

app.register(usersRoutes, { prefix: '/users' });

await app.listen({ port: 3000, host: '0.0.0.0' });
```

O que o schema entrega sem código adicional:

* **Validação de entrada**: corpo inválido responde 400 automaticamente, com mensagem do Ajv.
* **Serialização rápida**: o schema de `response` compila uma função de serialização (`fast-json-stringify`) e **descarta campos não declarados**, evitando vazar dados como `passwordHash`.
* Documentação OpenAPI/Swagger gerada dos mesmos schemas via `@fastify/swagger`.

### 3.2 Plugins e encapsulamento

Tudo no Fastify é plugin. Cada `register` cria um **contexto encapsulado**: decorators, hooks e plugins registrados dentro dele **não vazam** para o pai ou para os irmãos.

```ts
import Fastify from 'fastify';
import fp from 'fastify-plugin';

// Plugin "quebra encapsulamento" com fastify-plugin: o decorator fica visível para o pai
const db = fp(async (app) => {
  const pool = createPool();
  app.decorate('db', pool);
  app.addHook('onClose', () => pool.end());
});

declare module 'fastify' {
  interface FastifyInstance { db: Pool }
}

const app = Fastify();
await app.register(db);                              // app.db disponível em todo o app

await app.register(async (publico) => {
  publico.get('/health', async () => ({ ok: true }));
});

await app.register(async (privado) => {
  privado.addHook('onRequest', autenticar);          // vale só para rotas deste contexto
  privado.register(usersRoutes, { prefix: '/users' });
});
```

Regra prática: sem `fastify-plugin` = isolado (padrão, bom para módulos de rotas); com `fastify-plugin` = compartilhado (bom para infraestrutura: db, auth, config).

### 3.3 Hooks (ciclo de vida)

Ordem de uma requisição:

`onRequest` → `preParsing` → `preValidation` → `preHandler` → **handler** → `preSerialization` → `onSend` → `onResponse`

Erros passam por `onError`; o encerramento usa `onClose`.

```ts
app.addHook('onRequest', async (req, reply) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return reply.code(401).send({ message: 'Não autenticado' });
  req.user = await verificarToken(token);
});

app.setErrorHandler((err, _req, reply) => {
  if (err.validation) return reply.code(400).send({ message: 'Entrada inválida', detalhes: err.validation });
  reply.log.error(err);
  reply.code(500).send({ message: 'Erro interno' });
});
```

---

## 4. NestJS

Foco: arquitetura opinativa com **módulos**, **injeção de dependência** e decorators, inspirada no Angular. Roda sobre Express (padrão) ou Fastify.

```bash
npm i -g @nestjs/cli
nest new api
npm i zod nestjs-zod   # ou class-validator + class-transformer (padrão da doc oficial)
```

### 4.1 CRUD

```ts
// src/users/dto/user.dto.ts
import { createZodDto } from 'nestjs-zod';
import { userInput } from '../../users-shared/users.schema.js';

export class UserDto extends createZodDto(userInput) {}
```

```ts
// src/users/users.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { usersStore, type UserInput } from './users.store.js';

@Injectable()
export class UsersService {
  list() {
    return usersStore.list();
  }

  get(id: string) {
    const user = usersStore.get(id);
    if (!user) throw new NotFoundException('Usuário não encontrado');
    return user;
  }

  create(data: UserInput) {
    return usersStore.create(data);
  }

  update(id: string, data: UserInput) {
    const user = usersStore.update(id, data);
    if (!user) throw new NotFoundException('Usuário não encontrado');
    return user;
  }

  remove(id: string) {
    if (!usersStore.remove(id)) throw new NotFoundException('Usuário não encontrado');
  }
}
```

```ts
// src/users/users.controller.ts
import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { UserDto } from './dto/user.dto.js';

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {} // injeção por construtor

  @Get()
  list() {
    return this.users.list();
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.users.get(id);
  }

  @Post() // 201 por padrão
  create(@Body() body: UserDto) {
    return this.users.create(body);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: UserDto) {
    return this.users.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    this.users.remove(id);
  }
}
```

```ts
// src/users/users.module.ts
import { Module } from '@nestjs/common';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

@Module({
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService], // outros módulos que importarem UsersModule podem injetá-lo
})
export class UsersModule {}
```

```ts
// src/app.module.ts
import { Module } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { ZodValidationPipe } from 'nestjs-zod';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [UsersModule],
  providers: [{ provide: APP_PIPE, useClass: ZodValidationPipe }], // validação global
})
export class AppModule {}
```

```ts
// src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

const app = await NestFactory.create(AppModule);
await app.listen(3000);
```

### 4.2 Módulos e injeção de dependência

* **Módulo**: unidade de organização (`@Module`). Declara `controllers`, `providers`, `imports`, `exports`.
* **Provider**: qualquer classe `@Injectable()` (serviços, repositórios, factories).
* O contêiner resolve as dependências pelo tipo do construtor; o escopo padrão é **singleton**.
* Para trocar uma implementação (testes, ambientes), use providers customizados:

```ts
@Module({
  providers: [
    { provide: 'MAILER', useClass: process.env.NODE_ENV === 'test' ? FakeMailer : SesMailer },
    { provide: 'CONFIG', useFactory: () => loadConfig() },
  ],
})
export class MailModule {}

// uso
constructor(@Inject('MAILER') private readonly mailer: Mailer) {}
```

### 4.3 Ciclo de uma requisição

`Middleware` → `Guards` → `Interceptors (antes)` → `Pipes` → **Handler** → `Interceptors (depois)` → `Exception Filters`

### 4.4 Guards (autorização)

Decidem se a requisição pode seguir. Retornam `boolean`; lançam `ForbiddenException`/`UnauthorizedException`.

```ts
// src/auth/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
```

```ts
// src/auth/roles.guard.ts
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string[]>('roles', [ctx.getHandler(), ctx.getClass()]);
    if (!required) return true;
    const { user } = ctx.switchToHttp().getRequest(); // preenchido por um AuthGuard anterior
    return required.includes(user?.role);
  }
}
```

```ts
@Delete(':id')
@Roles('admin')
@UseGuards(AuthGuard, RolesGuard)
remove(@Param('id') id: string) { /* ... */ }
```

### 4.5 Pipes (validação e transformação)

Rodam antes do handler, sobre os argumentos.

```ts
import { ParseUUIDPipe, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';

@Get(':id')
get(@Param('id', ParseUUIDPipe) id: string) { /* id garantidamente UUID; senão 400 */ }

@Get()
list(
  @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
) { /* ... */ }
```

### 4.6 Interceptors

Envolvem o handler com acesso ao fluxo antes e depois (RxJS). Usos: logging, métricas, cache, transformação de resposta, timeout.

```ts
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';

@Injectable()
export class TimingInterceptor implements NestInterceptor {
  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = ctx.switchToHttp().getRequest();
    const inicio = performance.now();
    return next.handle().pipe(
      tap(() => console.log(`${req.method} ${req.url} ${(performance.now() - inicio).toFixed(1)}ms`)),
    );
  }
}

// global: app.useGlobalInterceptors(new TimingInterceptor());
```

### 4.7 Decorators customizados

```ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  return ctx.switchToHttp().getRequest().user;
});

@Get('me')
me(@CurrentUser() user: AuthUser) { return user; }
```

---

## 5. Hono

Foco: framework minúsculo baseado em **Web Standards** (`Request`/`Response`/`fetch`). O mesmo código roda em Node, Bun, Deno, Cloudflare Workers, Vercel Edge e AWS Lambda.

```bash
npm i hono @hono/node-server @hono/zod-validator
```

### 5.1 CRUD

```ts
// src/hono/app.ts
import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { usersStore } from '../users/users.store.js';
import { userInput } from '../users/users.schema.js';

const users = new Hono()
  .get('/', (c) => c.json(usersStore.list()))

  .get('/:id', (c) => {
    const user = usersStore.get(c.req.param('id'));
    return user ? c.json(user) : c.json({ message: 'Usuário não encontrado' }, 404);
  })

  .post('/', zValidator('json', userInput), (c) => {
    const data = c.req.valid('json'); // tipado
    return c.json(usersStore.create(data), 201);
  })

  .put('/:id', zValidator('json', userInput), (c) => {
    const user = usersStore.update(c.req.param('id'), c.req.valid('json'));
    return user ? c.json(user) : c.json({ message: 'Usuário não encontrado' }, 404);
  })

  .delete('/:id', (c) => {
    return usersStore.remove(c.req.param('id')) ? c.body(null, 204) : c.json({ message: 'Usuário não encontrado' }, 404);
  });

export const app = new Hono()
  .route('/users', users)
  .onError((err, c) => {
    console.error(err);
    return c.json({ message: 'Erro interno' }, 500);
  });

export type AppType = typeof app;
```

```ts
// src/hono/server.ts (Node)
import { serve } from '@hono/node-server';
import { app } from './app.js';

serve({ fetch: app.fetch, port: 3000 });
```

O mesmo `app` em outros runtimes:

```ts
// Cloudflare Workers / Bun / Deno
export default app;               // Workers e Bun
Deno.serve(app.fetch);            // Deno

// AWS Lambda
import { handle } from 'hono/aws-lambda';
export const handler = handle(app);
```

### 5.2 RPC tipado

Como as rotas são encadeadas, o tipo da API é exportado e o cliente é totalmente tipado, sem gerar código:

```ts
import { hc } from 'hono/client';
import type { AppType } from './hono/app.js';

const client = hc<AppType>('http://localhost:3000');

const res = await client.users.$post({ json: { name: 'Ana', email: 'ana@x.com' } });
if (res.ok) {
  const user = await res.json(); // tipo inferido do servidor
}
```

### 5.3 Cuidados no edge

* Sem APIs específicas do Node em runtimes de edge (`fs`, `net`, parte do `crypto`): use Web APIs (`crypto.subtle`, `fetch`, `Request`).
* Limites de CPU/memória por requisição são baixos: nada de trabalho pesado.
* Conexão com banco tradicional (TCP) normalmente não funciona; use drivers HTTP/serverless (Neon, D1, Turso) ou um pooler.
* Estado global não é garantido entre requisições.

---

## 6. Comparação com Express

### 6.1 Performance

Ordem de grandeza em "hello world" JSON (varia muito com hardware e versão; sempre meça o seu caso):

| Framework | Req/s aproximado |
|---|---|
| Fastify | 70–80 mil |
| Hono (Node adapter) | 50–70 mil |
| Express | 15–25 mil |
| NestJS (Express) | ~15–20 mil |
| NestJS (Fastify) | ~50–70 mil |

Por que Fastify é mais rápido: roteador baseado em radix tree, serialização compilada por schema, logger `pino` assíncrono e menos alocações por requisição. Em apps reais o banco domina o tempo, então a diferença percebida costuma ser bem menor que nos benchmarks sintéticos; ela pesa mais em endpoints de alto volume e na conta de infraestrutura.

### 6.2 Experiência de desenvolvimento (DX)

| Aspecto | Express | Fastify | NestJS | Hono |
|---|---|---|---|---|
| Curva de aprendizado | Baixíssima | Baixa/média | Alta | Baixa |
| TypeScript | Tipos soltos, `any` no body | Bom com type provider | Excelente (decorators + DI) | Excelente (inferência, RPC) |
| Validação | Manual (Zod/Joi) | Nativa (schema) | Pipes/DTOs | Middleware (`zValidator`) |
| Estrutura imposta | Nenhuma | Plugins | Módulos/camadas | Nenhuma |
| Boilerplate | Baixo | Médio (schemas) | Alto | Baixo |
| Testes | `supertest` | `app.inject()` sem subir porta | `Test.createTestingModule` | `app.request()` |
| Docs OpenAPI | Manual/libs | `@fastify/swagger` | `@nestjs/swagger` | `@hono/zod-openapi` |

### 6.3 Ecossistema e maturidade

* **Express**: o maior; quase todo pacote de middleware existe. Muitos pacotes antigos sem manutenção.
* **Fastify**: ecossistema oficial grande (`@fastify/*`: cors, helmet, jwt, rate-limit, multipart, swagger, cookie); menos opções de terceiros, porém de boa qualidade.
* **NestJS**: integrações oficiais para ORMs, filas, GraphQL, microsserviços (gRPC, NATS, Kafka), WebSocket, CQRS, schedule, cache.
* **Hono**: menor e mais novo, mas cresce rápido; middlewares nativos cobrem o essencial; depende da compatibilidade com Web Standards.

Compatibilidade com Express: middlewares `(req, res, next)` não funcionam direto no Hono; no Fastify use `@fastify/express` ou `@fastify/middie` como ponte temporária; no NestJS funcionam no adaptador Express.

---

## 7. Critério de escolha

Perguntas, nesta ordem:

1. **Onde roda?** Edge/serverless/multi-runtime → **Hono**. Servidor Node tradicional → os outros.
2. **Qual o tamanho do time e da base de código?** Muitos devs, domínio complexo, necessidade de padronização → **NestJS**. Time pequeno e serviço focado → **Fastify**/**Hono**.
3. **Throughput/latência são requisito?** Sim → **Fastify** (ou Nest com adaptador Fastify).
4. **Há código legado ou dependência de middleware Express?** Sim → manter **Express** (ou Nest sobre Express) e migrar sob demanda.
5. **O time conhece Angular, Java/Spring ou .NET?** → **NestJS** reduz a fricção.

Resumo:

| Cenário | Escolha |
|---|---|
| API HTTP de alto volume, microsserviço enxuto | Fastify |
| Monólito modular ou plataforma com muitos devs e domínios | NestJS |
| Funções em edge, Workers, API leve multi-runtime, BFF | Hono |
| Protótipo rápido, legado, equipe iniciante | Express |
| Microsserviços com mensageria/gRPC e padrão único | NestJS |

---

## 8. Checklist

- [ ] Gargalo real medido antes de trocar de framework (ver guia de performance)
- [ ] Validação de entrada e saída declarada por schema (JSON Schema ou Zod), não em cada handler
- [ ] Schema de resposta definido para não vazar campos internos
- [ ] Erros centralizados (`setErrorHandler`, `ExceptionFilter`, `onError`, error middleware)
- [ ] Fastify: infraestrutura com `fastify-plugin`, módulos de rotas encapsulados
- [ ] NestJS: um módulo por domínio, `exports` explícitos, pipe de validação global
- [ ] NestJS: autorização em Guards, não dentro dos services
- [ ] Hono: nenhuma API exclusiva do Node se o alvo é edge
- [ ] Testes sem subir porta (`inject`, `Test.createTestingModule`, `app.request`)
- [ ] OpenAPI gerado do próprio schema, não mantido à mão
- [ ] Decisão de framework registrada (ADR) com o critério usado
