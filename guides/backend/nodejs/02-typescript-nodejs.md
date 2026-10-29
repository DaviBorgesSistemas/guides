# TypeScript Profundo para Backend em Node.js

## Índice

1. [Por que TypeScript no backend](#1-por-que-typescript-no-backend)
2. [tsconfig para Node](#2-tsconfig-para-node)
3. [Tipos essenciais e narrowing](#3-tipos-essenciais-e-narrowing)
4. [Interfaces vs type aliases](#4-interfaces-vs-type-aliases)
5. [Generics](#5-generics)
6. [Utility types](#6-utility-types)
7. [Mapped types](#7-mapped-types)
8. [Conditional types e infer](#8-conditional-types-e-infer)
9. [Template literal types e tipos avançados](#9-template-literal-types-e-tipos-avançados)
10. [Decorators](#10-decorators)
11. [Validação em runtime x tipos (Zod)](#11-validação-em-runtime-x-tipos-zod)
12. [Aplicação: DTOs, repositories e services tipados](#12-aplicação-dtos-repositories-e-services-tipados)
13. [Erros comuns e boas práticas](#13-erros-comuns-e-boas-práticas)
14. [Ordem de estudo](#14-ordem-de-estudo)

---

## 1. Por que TypeScript no backend

- Tipos existem **só em tempo de compilação**: são apagados no JavaScript gerado.
- Pegam erros de contrato entre camadas (controller, service, repository) antes de rodar.
- Tornam refatoração segura e documentam o formato dos dados.
- **Não validam dados externos**: um `req.body` tipado como `CreateUserDto` continua sendo qualquer coisa que o cliente enviar. Por isso a seção 11 existe.

```ts
function dobrar(n: number) { return n * 2; }
dobrar('3'); // erro de compilação, mas JSON.parse('"3"') chegaria assim em runtime
```

---

## 2. tsconfig para Node

O exemplo básico está no guia de arquitetura. Aqui, o que cada opção significa e uma configuração estrita para Node 22 com ESM.

```json
{
  "compilerOptions": {
    "target": "ES2023",
    "lib": ["ES2023"],
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "dist",
    "rootDir": "src",

    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "verbatimModuleSyntax": true,

    "esModuleInterop": true,
    "skipLibCheck": true,
    "sourceMap": true,
    "declaration": true,
    "types": ["node"]
  },
  "include": ["src"]
}
```

### 2.1 Opções que mais importam

| Opção | Efeito |
|---|---|
| `module` / `moduleResolution: NodeNext` | Segue as regras reais do Node: respeita `"type"` e `exports`, exige extensão `.js` nos imports relativos |
| `target: ES2023` | Node 22 suporta; não transpila `async/await`, classes etc. |
| `strict` | Liga `strictNullChecks`, `noImplicitAny`, `strictFunctionTypes` e outras |
| `noUncheckedIndexedAccess` | `arr[0]` e `obj[chave]` passam a ser `T \| undefined` |
| `exactOptionalPropertyTypes` | `{ a?: string }` não aceita `a: undefined` explícito |
| `verbatimModuleSyntax` | Obriga `import type` para tipos; o que é import normal é mantido |
| `skipLibCheck` | Não checa `.d.ts` de dependências (mais rápido) |
| `declaration` | Gera `.d.ts`; necessário só para bibliotecas |

### 2.2 Executar e compilar

```bash
npm i -D typescript @types/node tsx
```

```json
{
  "scripts": {
    "dev": "tsx watch --env-file=.env src/server.ts",
    "typecheck": "tsc --noEmit",
    "build": "tsc",
    "start": "node dist/server.js"
  }
}
```

- `tsx` executa TypeScript em desenvolvimento **sem checar tipos**; o `tsc --noEmit` roda no CI.
- Node 22.18+ roda `.ts` direto por type stripping; use `erasableSyntaxOnly: true` para o compilador barrar `enum`, `namespace` e parameter properties.
- Produção: compile com `tsc` e rode o JavaScript.

---

## 3. Tipos essenciais e narrowing

### 3.1 `unknown` em vez de `any`

`any` desliga o sistema de tipos. `unknown` obriga a verificar antes de usar.

```ts
function parse(json: string): unknown {
  return JSON.parse(json);
}

const dado = parse('{"id":1}');
// dado.id           // erro
if (typeof dado === 'object' && dado !== null && 'id' in dado) {
  console.log(dado.id);
}
```

No `catch`, o erro é `unknown` (com `strict`):

```ts
try {
  await salvar();
} catch (err) {
  const msg = err instanceof Error ? err.message : String(err);
}
```

### 3.2 Union types e narrowing

```ts
type Resultado = string | number | null;

function formatar(v: Resultado) {
  if (v === null) return '-';
  if (typeof v === 'number') return v.toFixed(2);
  return v.toUpperCase();
}
```

### 3.3 Discriminated unions

Padrão ideal para resultados, eventos e estados.

```ts
type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

function dividir(a: number, b: number): Result<number, 'DIV_ZERO'> {
  return b === 0 ? { ok: false, error: 'DIV_ZERO' } : { ok: true, value: a / b };
}

const r = dividir(4, 2);
if (r.ok) console.log(r.value);   // value existe aqui
else console.log(r.error);        // error existe aqui
```

Exaustividade com `never`:

```ts
type Evento =
  | { tipo: 'pedido.criado'; id: string }
  | { tipo: 'pedido.pago'; id: string; valor: number };

function tratar(e: Evento) {
  switch (e.tipo) {
    case 'pedido.criado': return;
    case 'pedido.pago': return;
    default: {
      const _naoTratado: never = e; // erro se surgir um novo tipo sem case
      throw new Error(`Evento não tratado: ${JSON.stringify(_naoTratado)}`);
    }
  }
}
```

### 3.4 `as const` e `satisfies`

```ts
const ROLES = ['admin', 'user', 'guest'] as const;
type Role = (typeof ROLES)[number];   // 'admin' | 'user' | 'guest'

const config = {
  port: 3000,
  env: 'production',
} satisfies Record<string, string | number>;
// valida o formato e mantém os tipos literais (config.port continua number)
```

- Evite `as` (type assertion) para "calar" o compilador; é mentir para ele.
- `!` (non-null assertion) só quando há garantia que o compilador não enxerga.

---

## 4. Interfaces vs type aliases

```ts
interface User {
  id: string;
  email: string;
  readonly createdAt: Date;
  nickname?: string;
}

interface Admin extends User {
  permissions: string[];
}

type UserId = string;
type Maybe<T> = T | null;
type Resposta = User | Admin;
```

| | `interface` | `type` |
|---|---|---|
| Objetos e extensão | Sim (`extends`) | Sim (`&`) |
| Union, tupla, primitivo, condicional | Não | Sim |
| Declaration merging | Sim | Não |
| Mensagens de erro | Mais claras | Às vezes expandidas |

Regra prática: `interface` para contratos de objetos e classes (`UserRepository`); `type` para unions, utilitários e tipos derivados (inclusive os inferidos do Zod).

---

## 5. Generics

Generics permitem escrever código que funciona com vários tipos **preservando** a relação entre entrada e saída.

### 5.1 Funções genéricas

```ts
function primeiro<T>(arr: readonly T[]): T | undefined {
  return arr[0];
}

primeiro([1, 2, 3]);       // number | undefined
primeiro(['a']);           // string | undefined
```

### 5.2 Constraints com `extends`

```ts
function porId<T extends { id: string }>(itens: T[], id: string): T | undefined {
  return itens.find((i) => i.id === id);
}

function pegar<T, K extends keyof T>(obj: T, chave: K): T[K] {
  return obj[chave];
}

pegar({ nome: 'Ana', idade: 30 }, 'idade'); // number
// pegar({ nome: 'Ana' }, 'x');             // erro
```

### 5.3 Interfaces e tipos genéricos

```ts
interface Paginado<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

interface ApiResponse<T> {
  data: T;
  meta?: { requestId: string };
}

const resp: ApiResponse<Paginado<User>> = await listar();
```

### 5.4 Classes genéricas

```ts
class Cache<V> {
  private store = new Map<string, { valor: V; expira: number }>();

  constructor(private readonly ttlMs: number) {}

  set(chave: string, valor: V): void {
    this.store.set(chave, { valor, expira: Date.now() + this.ttlMs });
  }

  get(chave: string): V | undefined {
    const item = this.store.get(chave);
    if (!item) return undefined;
    if (item.expira < Date.now()) {
      this.store.delete(chave);
      return undefined;
    }
    return item.valor;
  }
}

const cacheUsers = new Cache<User>(60_000);
cacheUsers.set('1', usuario);
cacheUsers.get('1');       // User | undefined
// cacheUsers.set('2', 42); // erro
```

Valor padrão e constraint no parâmetro de tipo:

```ts
class Fila<T extends { id: string }, P extends number = 0 | 1 | 2> {
  private itens: { item: T; prioridade: P }[] = [];

  push(item: T, prioridade: P) {
    this.itens.push({ item, prioridade });
  }
}
```

### 5.5 Mixins

Mixin é uma função que recebe uma classe e devolve outra estendida, para compor comportamento sem herança múltipla. O tipo do construtor é um generic:

```ts
type Constructor<T = {}> = new (...args: any[]) => T;

function ComTimestamps<TBase extends Constructor>(Base: TBase) {
  return class extends Base {
    createdAt = new Date();
    updatedAt = new Date();

    touch() {
      this.updatedAt = new Date();
    }
  };
}

function ComSoftDelete<TBase extends Constructor>(Base: TBase) {
  return class extends Base {
    deletedAt: Date | null = null;

    softDelete() {
      this.deletedAt = new Date();
    }

    get excluido() {
      return this.deletedAt !== null;
    }
  };
}

class Entidade {
  constructor(public readonly id: string) {}
}

class Produto extends ComSoftDelete(ComTimestamps(Entidade)) {
  constructor(id: string, public nome: string) {
    super(id);
  }
}

const p = new Produto('1', 'Teclado');
p.touch();
p.softDelete();
p.excluido;   // true; id, createdAt e deletedAt são tipados
```

Exigir que a classe base tenha um membro:

```ts
function ComLog<TBase extends Constructor<{ id: string }>>(Base: TBase) {
  return class extends Base {
    log(msg: string) {
      console.log(`[${this.id}] ${msg}`);
    }
  };
}
```

Mixins ficam difíceis de ler quando empilhados demais; se há mais de dois, prefira composição (injetar objetos em vez de estender).

---

## 6. Utility types

Tipos prontos da biblioteca padrão. Servem para **derivar** tipos em vez de duplicá-los.

Base:

```ts
interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'user';
  createdAt: Date;
}
```

| Utility | O que faz | Exemplo |
|---|---|---|
| `Partial<T>` | Todas as props opcionais | `Partial<User>` (PATCH) |
| `Required<T>` | Todas obrigatórias | `Required<Config>` |
| `Readonly<T>` | Todas somente leitura | `Readonly<User>` |
| `Pick<T, K>` | Só as chaves K | `Pick<User, 'id' \| 'name'>` |
| `Omit<T, K>` | Remove as chaves K | `Omit<User, 'passwordHash'>` |
| `Record<K, V>` | Objeto chave a valor | `Record<Role, string[]>` |
| `Exclude<U, X>` | Remove X da union | `Exclude<Role, 'admin'>` |
| `Extract<U, X>` | Mantém só X da union | `Extract<Evento, {tipo: 'x'}>` |
| `NonNullable<T>` | Remove `null`/`undefined` | `NonNullable<string \| null>` |
| `ReturnType<F>` | Tipo de retorno | `ReturnType<typeof criar>` |
| `Parameters<F>` | Tupla dos parâmetros | `Parameters<typeof criar>` |
| `Awaited<T>` | Desembrulha Promise | `Awaited<ReturnType<typeof f>>` |
| `InstanceType<C>` | Tipo da instância | `InstanceType<typeof Service>` |

### 6.1 Aplicados ao domínio

```ts
type PublicUser = Omit<User, 'passwordHash'>;
type CreateUserInput = Pick<User, 'name' | 'email'> & { password: string };
type UpdateUserInput = Partial<Pick<User, 'name' | 'email'>>;
type PermissoesPorRole = Record<User['role'], string[]>;

const permissoes: PermissoesPorRole = {
  admin: ['*'],
  user: ['read:own'],
};
```

`Record` com união como chave obriga a cobrir todos os casos: esquecer `'user'` é erro.

---

## 7. Mapped types

Criam um tipo novo iterando as chaves de outro.

```ts
type Nullable<T> = { [K in keyof T]: T[K] | null };
type Mutavel<T> = { -readonly [K in keyof T]: T[K] };       // remove readonly
type Obrigatorio<T> = { [K in keyof T]-?: T[K] };           // remove ?
```

(`Partial`, `Required`, `Readonly` e `Pick` são mapped types simples.)

### 7.1 Remapeamento de chaves com `as`

```ts
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

type UserGetters = Getters<Pick<User, 'name' | 'email'>>;
// { getName: () => string; getEmail: () => string }
```

Filtrar chaves por tipo do valor:

```ts
type ChavesDeTipo<T, V> = {
  [K in keyof T as T[K] extends V ? K : never]: T[K];
};

type DatasDoUser = ChavesDeTipo<User, Date>; // { createdAt: Date }
```

---

## 8. Conditional types e infer

### 8.1 Conditional types

Sintaxe: `T extends U ? X : Y`.

```ts
type IsString<T> = T extends string ? true : false;

type A = IsString<'x'>;      // true
type B = IsString<number>;   // false
```

Distribuem sobre unions quando `T` é parâmetro "nu":

```ts
type ToArray<T> = T extends unknown ? T[] : never;
type R = ToArray<string | number>; // string[] | number[]

type NaoDistribui<T> = [T] extends [unknown] ? T[] : never; // (string | number)[]
```

### 8.2 `infer`

`infer` captura um tipo dentro de um padrão.

```ts
type ElementoDe<T> = T extends (infer U)[] ? U : never;
type E = ElementoDe<User[]>; // User

type Resolvido<T> = T extends Promise<infer U> ? U : T;
type P = Resolvido<Promise<string>>; // string

type PrimeiroParametro<F> = F extends (first: infer P, ...rest: any[]) => any ? P : never;
```

É assim que `ReturnType` e `Awaited` são implementados:

```ts
type MeuReturnType<F> = F extends (...args: any[]) => infer R ? R : never;
```

---

## 9. Template literal types e tipos avançados

### 9.1 Template literal types

```ts
type Metodo = 'GET' | 'POST' | 'DELETE';
type Rota = `/${string}`;
type Endpoint = `${Metodo} ${Rota}`;

const e: Endpoint = 'GET /users';
// const x: Endpoint = 'PUT /users'; // erro

type EventoNome = `${'user' | 'order'}.${'created' | 'deleted'}`;
// 'user.created' | 'user.deleted' | 'order.created' | 'order.deleted'
```

---

## 10. Decorators

TypeScript 5 implementa o padrão **TC39 (Stage 3)**, sem flags. Os decorators "experimentais" (`experimentalDecorators`, usados historicamente por NestJS, TypeORM e `reflect-metadata`) são outra API, com assinatura diferente.

| | Padrão TC39 (TS 5+) | Experimental |
|---|---|---|
| Ativação | Nenhuma | `experimentalDecorators: true` |
| Decorator de parâmetro | Não existe | Existe |
| `emitDecoratorMetadata` | Não | Sim (usado por DI/ORMs) |
| Quem usa | Código novo | NestJS, TypeORM, class-validator |

Siga o que o framework do projeto exige: NestJS continua com a versão experimental.

### 10.1 Decorator de método (padrão TC39)

```ts
function logExecucao<This, Args extends unknown[], Ret>(
  alvo: (this: This, ...args: Args) => Ret,
  contexto: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Ret>,
) {
  const nome = String(contexto.name);
  return function (this: This, ...args: Args): Ret {
    const inicio = performance.now();
    const resultado = alvo.call(this, ...args);
    const fim = () => console.log(`${nome} levou ${(performance.now() - inicio).toFixed(1)}ms`);
    if (resultado instanceof Promise) resultado.finally(fim);
    else fim();
    return resultado;
  };
}

class UserService {
  @logExecucao
  async buscar(id: string) {
    return { id };
  }
}
```

---

## 11. Validação em runtime x tipos (Zod)

### 11.1 O problema

```ts
app.post('/users', (req, res) => {
  const body = req.body as CreateUserInput; // só uma afirmação, nada foi verificado
  body.email.toLowerCase();                 // quebra se email não veio
});
```

Tipos garantem consistência **dentro** do código. Na borda (HTTP, fila, arquivo, variável de ambiente, resposta de API externa) o dado é `unknown` até ser validado.

### 11.2 Zod: um schema, validação e tipo

Fonte única da verdade: o schema valida em runtime e `z.infer` gera o tipo.

```ts
import { z } from 'zod';

export const CreateUserSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().email().toLowerCase(),
  password: z.string().min(8).max(72),
  role: z.enum(['admin', 'user']).default('user'),
  birthDate: z.coerce.date().optional(),
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;
```

### 11.3 `parse` e `safeParse`

```ts
const r = CreateUserSchema.safeParse(req.body);

if (!r.success) {
  return res.status(400).json({ errors: z.flattenError(r.error).fieldErrors });
}

const dto = r.data; // CreateUserInput, agora de verdade
```

- `parse` lança `ZodError`: bom quando um handler central de erros converte para 400.
- `safeParse` devolve union discriminada `{ success, data | error }`.

### 11.4 Variáveis de ambiente validadas

```ts
// src/config/env.ts
import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
});

export const env = EnvSchema.parse(process.env); // falha no boot se estiver errado
```

`env.PORT` é `number`, não `string | undefined`.

### 11.5 Composição de schemas

```ts
const UserSchema = CreateUserSchema.omit({ password: true }).extend({
  id: z.string().uuid(),
  createdAt: z.date(),
});

const UpdateUserSchema = CreateUserSchema.pick({ name: true, email: true }).partial();

const PaginacaoSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

const ListUsersQuery = PaginacaoSchema.extend({
  role: z.enum(['admin', 'user']).optional(),
});
```

`omit`, `pick`, `partial` e `extend` espelham `Omit`, `Pick`, `Partial` e a extensão de interfaces.

### 11.6 Cliente HTTP validado com Zod

Resposta de API externa também é `unknown`: valide na borda do cliente e o resto do código recebe tipos confiáveis.

```ts
import { z } from 'zod';

export class HttpError extends Error {
  constructor(readonly status: number, readonly url: string) {
    super(`HTTP ${status} em ${url}`);
  }
}

export class ApiClient {
  constructor(
    private readonly baseUrl: string,
    private readonly token?: string,
  ) {}

  async get<S extends z.ZodType>(path: string, schema: S): Promise<z.infer<S>> {
    return this.request('GET', path, schema);
  }

  async post<S extends z.ZodType>(path: string, body: unknown, schema: S): Promise<z.infer<S>> {
    return this.request('POST', path, schema, body);
  }

  private async request<S extends z.ZodType>(
    method: string,
    path: string,
    schema: S,
    body?: unknown,
  ): Promise<z.infer<S>> {
    const url = new URL(path, this.baseUrl).toString();
    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) throw new HttpError(res.status, url);
    return schema.parse(await res.json()); // ZodError se a API mudou o contrato
  }
}
```

Uso:

```ts
const RepoSchema = z.object({
  id: z.number(),
  full_name: z.string(),
  stargazers_count: z.number().int(),
});
type Repo = z.infer<typeof RepoSchema>;

const github = new ApiClient('https://api.github.com');
const repo: Repo = await github.get('/repos/nodejs/node', RepoSchema);
const lista = await github.get('/orgs/nodejs/repos', z.array(RepoSchema));
```

- `z.infer<S>` faz o retorno de `get` acompanhar o schema passado: não há `as` em lugar nenhum.
- O schema declara só os campos que você usa; o Zod ignora o resto por padrão.
- Timeout obrigatório (`AbortSignal.timeout`) e `HttpError` para status diferente de 2xx; retry e circuit breaker ficam fora do cliente básico.
- Falha de validação (`ZodError`) significa contrato quebrado pelo provedor: logue e alerte, não devolva o dado parcial.

---

## 12. Aplicação: DTOs, repositories e services tipados

Um fluxo completo ligando os conceitos. A organização de pastas está no guia de arquitetura; aqui o foco é a tipagem.

### 12.1 DTOs derivados de schemas

```ts
// user.dto.ts
import { z } from 'zod';

export const CreateUserDto = z.object({
  name: z.string().trim().min(2),
  email: z.string().email().toLowerCase(),
  password: z.string().min(8),
});
export type CreateUserDto = z.infer<typeof CreateUserDto>;

export const UpdateUserDto = CreateUserDto.omit({ password: true }).partial();
export type UpdateUserDto = z.infer<typeof UpdateUserDto>;

export interface UserEntity {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
}

export type UserResponseDto = Omit<UserEntity, 'passwordHash'>;
```

Usar o mesmo nome para valor e tipo (`CreateUserDto`) é permitido: o import traz os dois.

### 12.2 Repository genérico

Só vale quando há mais de um repository com as mesmas operações. Se há um só, escreva-o direto.

```ts
export interface Repository<T extends { id: string }, TCreate, TUpdate = Partial<TCreate>> {
  findById(id: T['id']): Promise<T | null>;
  list(opts: { page: number; pageSize: number }): Promise<Paginado<T>>;
  create(data: TCreate): Promise<T>;
  update(id: T['id'], data: TUpdate): Promise<T>;
  delete(id: T['id']): Promise<void>;
}

export interface UserRepository
  extends Repository<UserEntity, Omit<UserEntity, 'id' | 'createdAt'>, UpdateUserDto> {
  findByEmail(email: string): Promise<UserEntity | null>;
}
```

### 12.3 Repository em memória tipado

Implementação genérica do contrato acima, útil em testes e protótipos. A classe base cobre as operações comuns e o repository concreto adiciona as consultas específicas.

```ts
import { randomUUID } from 'node:crypto';

export class InMemoryRepository<
  T extends { id: string },
  TCreate extends object = Omit<T, 'id'>,
  TUpdate = Partial<TCreate>,
> implements Repository<T, TCreate, TUpdate>
{
  protected items = new Map<string, T>();

  async findById(id: string): Promise<T | null> {
    return this.items.get(id) ?? null;
  }

  async list({ page, pageSize }: { page: number; pageSize: number }): Promise<Paginado<T>> {
    const todos = [...this.items.values()];
    const inicio = (page - 1) * pageSize;
    return { items: todos.slice(inicio, inicio + pageSize), total: todos.length, page, pageSize };
  }

  async create(data: TCreate): Promise<T> {
    // cast isolado: o spread de um TCreate genérico não é reconhecido como T
    const entity = { ...data, id: randomUUID(), createdAt: new Date() } as unknown as T;
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(id: string, data: TUpdate): Promise<T> {
    const atual = this.items.get(id);
    if (!atual) throw new Error(`Registro ${id} não encontrado`);
    const novo = { ...atual, ...data };
    this.items.set(id, novo);
    return novo;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}

export class InMemoryUserRepository
  extends InMemoryRepository<UserEntity, Omit<UserEntity, 'id' | 'createdAt'>, UpdateUserDto>
  implements UserRepository
{
  async findByEmail(email: string): Promise<UserEntity | null> {
    return [...this.items.values()].find((u) => u.email === email) ?? null;
  }
}
```

No teste do service, `new UserService(new InMemoryUserRepository(), hasherFalso)` dispensa banco e mocks.

Em produção, o mesmo contrato é implementado por um repository com Prisma, Drizzle ou SQL; o service não muda, porque depende da interface `UserRepository`.

### 12.4 Service com erros tipados

Erros esperados de negócio como parte do tipo de retorno; falhas de infraestrutura sobem como exceção.

```ts
type CreateUserError = 'EMAIL_EM_USO';

export class UserService {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: { hash(s: string): Promise<string> },
  ) {}

  async create(dto: CreateUserDto): Promise<Result<UserResponseDto, CreateUserError>> {
    if (await this.users.findByEmail(dto.email)) {
      return { ok: false, error: 'EMAIL_EM_USO' };
    }

    const { password, ...resto } = dto;
    const entity = await this.users.create({
      ...resto,
      passwordHash: await this.hasher.hash(password),
    });

    const { passwordHash: _omit, ...publico } = entity;
    return { ok: true, value: publico };
  }
}
```

Injeção de dependência por construtor, tipada por interface: o teste passa um repository falso.

### 12.5 Controller: validação na borda, tipos no resto

```ts
import type { Request, Response } from 'express';

const STATUS: Record<CreateUserError, number> = { EMAIL_EM_USO: 409 };

export const createUser = (service: UserService) =>
  async (req: Request, res: Response) => {
    const parsed = CreateUserDto.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: z.flattenError(parsed.error).fieldErrors });
    }

    const result = await service.create(parsed.data);
    if (!result.ok) return res.status(STATUS[result.error]).json({ error: result.error });

    res.status(201).json(result.value);
  };
```

`Record<CreateUserError, number>` obriga a mapear todo erro de negócio novo para um status: o compilador lembra.

---

## 13. Erros comuns e boas práticas

- `any` espalhado: use `unknown` + narrowing ou Zod. Ligue a regra `@typescript-eslint/no-explicit-any`.
- `as Tipo` em dados externos: valide em vez de afirmar.
- Duplicar tipos: derive com `Pick`, `Omit`, `z.infer`, `ReturnType`.
- Tipos complexos demais: se ninguém consegue ler, simplifique. Mensagens de erro ilegíveis são um custo real.
- Esquecer `import type` com `verbatimModuleSyntax`: o import de um tipo vira import de runtime e pode falhar.
- Confundir tipo com valor: `interface` não existe em runtime, então `instanceof Interface` é impossível; use classes, type guards ou schemas.
- `Promise` não aguardada: ligue `@typescript-eslint/no-floating-promises`.
- `JSON.parse` retorna `any`: sempre atribua a `unknown` e valide.
- Nunca confie em tipos para segurança: autorização e tenant vêm do dado autenticado, não de um campo tipado do body.
- Performance de build: `skipLibCheck`, `incremental: true` e `tsc --noEmit` separado do build.

---

## 14. Ordem de estudo

1. **Base**: seções 1 a 4 (tsconfig, `unknown`, narrowing, unions, interfaces).
2. **Generics**: seção 5; escreva um `Cache<V>` e um `retry<T>` do zero.
3. **Utility types e mapped types**: seções 6 e 7; derive DTOs de uma entidade.
4. **Conditional types e `infer`**: seção 8; reimplemente `ReturnType`, `Awaited` e `Parameters`.
5. **Tipos avançados**: seção 9; escreva um tipo que extrai os parâmetros de uma rota (`/users/:id`).
6. **Zod**: seção 11; valide `.env` e body.
7. **Prática integrada**: seção 12; monte um módulo `users` e teste o service com um repository falso.
8. **Decorators**: seção 10, depois de dominar generics; estude a versão experimental ao entrar no NestJS.

Material relacionado: `01-fundamentos-nodejs.md` (base do runtime), `03-arquitetura-backend.md` (camadas e pastas) e `06-seguranca-nodejs.md` (validação, autenticação e hardening).

---

## Referências

- Handbook: https://www.typescriptlang.org/docs/handbook/intro.html
- Utility types: https://www.typescriptlang.org/docs/handbook/utility-types.html
- TSConfig reference: https://www.typescriptlang.org/tsconfig
- Zod: https://zod.dev
- Type Challenges: https://github.com/type-challenges/type-challenges
