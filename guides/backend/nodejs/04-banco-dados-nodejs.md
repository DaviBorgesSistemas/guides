# Banco de Dados em Node.js – PostgreSQL, ORMs e Performance

## Índice

1. [Setup do PostgreSQL com Node](#1-setup-do-postgresql-com-node)
2. [Modelagem e Relacionamentos](#2-modelagem-e-relacionamentos)
3. [Joins](#3-joins)
4. [Índices e EXPLAIN](#4-índices-e-explain)
5. [Transações](#5-transações)
6. [Migrations e Seeds](#6-migrations-e-seeds)
7. [Pool de Conexões](#7-pool-de-conexões)
8. [Prisma x Sequelize x TypeORM](#8-prisma-x-sequelize-x-typeorm)
9. [Problema N+1](#9-problema-n1)
10. [Paginação: Offset x Cursor](#10-paginação-offset-x-cursor)
11. [Soft Delete](#11-soft-delete)
12. [Query Builder e SQL Cru](#12-query-builder-e-sql-cru)
13. [Checklist](#13-checklist)

---

## 1. Setup do PostgreSQL com Node

Suba o banco com Docker:

```yaml
# docker-compose.yml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: app
      POSTGRES_DB: app
    ports: ["5432:5432"]
    volumes: [pgdata:/var/lib/postgresql/data]
volumes:
  pgdata:
```

Driver oficial: `pg`. Os ORMs usam o `pg` por baixo.

```bash
npm i pg
npm i -D @types/pg
```

```ts
// src/infra/db.ts
import { Pool } from "pg";

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const { rows } = await pool.query("SELECT id, email FROM users WHERE id = $1", [id]);
```

Regra: **sempre** use parâmetros (`$1`, `$2`). Nunca concatene input em SQL.

---

## 2. Modelagem e Relacionamentos

### Princípios

- Toda tabela tem chave primária (`uuid` ou `bigint identity`).
- Use `NOT NULL`, `UNIQUE`, `CHECK` e `FOREIGN KEY` no banco, não só na aplicação.
- Dinheiro em `numeric(12,2)` ou inteiro em centavos, nunca `float`.
- Datas em `timestamptz`.
- Normalize até a 3ª forma normal; desnormalize só com motivo medido.

### Schema base

```sql
CREATE TABLE users (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email      text NOT NULL UNIQUE,
  name       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE posts (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  author_id  uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title      text NOT NULL,
  status     text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE tags (
  id   int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE
);
```

### Tipos de relacionamento

**1:N** (um usuário, vários posts): FK no lado "N" (`posts.author_id`).

**1:1** (usuário e perfil): FK com `UNIQUE`, ou a PK do filho é a própria FK.

```sql
CREATE TABLE profiles (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  bio     text
);
```

**N:N** (posts e tags): tabela de junção com PK composta.

```sql
CREATE TABLE post_tags (
  post_id bigint NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  tag_id  int    NOT NULL REFERENCES tags(id)  ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);
```

### ON DELETE

- `CASCADE`: apaga os filhos junto. Use para dados que não existem sem o pai.
- `RESTRICT`: impede apagar o pai com filhos. Padrão seguro para dados financeiros.
- `SET NULL`: mantém o filho, zera a referência (coluna precisa ser nullable).

## 3. Joins

```sql
-- INNER: só quem tem correspondência nos dois lados
SELECT p.title, u.name
FROM posts p
JOIN users u ON u.id = p.author_id;

-- LEFT: todos os usuários, mesmo sem posts (p.* vira NULL)
SELECT u.name, count(p.id) AS total_posts
FROM users u
LEFT JOIN posts p ON p.author_id = u.id
GROUP BY u.id;

-- N:N: posts com suas tags
SELECT p.title, t.name
FROM posts p
JOIN post_tags pt ON pt.post_id = p.id
JOIN tags t ON t.id = pt.tag_id
WHERE t.name = 'nodejs';

-- Agregar filhos em array JSON (uma linha por post)
SELECT p.id, p.title,
       coalesce(json_agg(t.name) FILTER (WHERE t.id IS NOT NULL), '[]') AS tags
FROM posts p
LEFT JOIN post_tags pt ON pt.post_id = p.id
LEFT JOIN tags t ON t.id = pt.tag_id
GROUP BY p.id;
```

Resumo:

- `INNER JOIN`: interseção.
- `LEFT JOIN`: tudo da esquerda + o que casar da direita.
- Filtro na tabela da direita de um `LEFT JOIN` vai no `ON`, não no `WHERE`, senão vira `INNER`.
- Join sem índice na coluna da FK é a causa mais comum de query lenta.

---

## 4. Índices e EXPLAIN

PostgreSQL cria índice automático para `PRIMARY KEY` e `UNIQUE`. **Não** cria para FKs.

```sql
CREATE INDEX posts_author_id_idx ON posts (author_id);

-- Composto: a ordem importa (igualdade primeiro, depois ordenação/range)
CREATE INDEX posts_author_created_idx ON posts (author_id, created_at DESC);

-- Parcial: indexa só o que você consulta
CREATE INDEX posts_published_idx ON posts (created_at DESC) WHERE status = 'published';

-- Sem bloquear escrita em produção
CREATE INDEX CONCURRENTLY posts_title_idx ON posts (title);
```

Um índice composto `(a, b)` atende `WHERE a = ?` e `WHERE a = ? AND b = ?`, mas não `WHERE b = ?` sozinho.

### EXPLAIN

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM posts WHERE author_id = '...' ORDER BY created_at DESC LIMIT 20;
```

O que ler no resultado:

- `Seq Scan` em tabela grande com filtro seletivo: falta índice.
- `Index Scan` / `Index Only Scan` / `Bitmap Heap Scan`: usando índice.
- `rows=` estimado muito diferente de `actual rows`: estatísticas defasadas, rode `ANALYZE`.
- `Sort` com `external merge Disk`: sort estourou `work_mem`; um índice na ordenação resolve.
- `Execution Time`: o número que importa.

`EXPLAIN ANALYZE` **executa** a query. Em `UPDATE`/`DELETE`, envolva em `BEGIN; ... ROLLBACK;`.

Nem todo índice ajuda: cada um custa espaço e deixa `INSERT`/`UPDATE` mais lento. Em tabelas pequenas o planner prefere `Seq Scan` mesmo.

`LIKE '%texto%'` não usa B-tree. Para busca de texto use `pg_trgm` (índice GIN) ou full-text search.

---

## 5. Transações

Use quando várias operações precisam ser atômicas (tudo ou nada). Exemplo: transferência entre contas.

### Com `pg` (precisa do mesmo client)

```ts
import { pool } from "../infra/db";

export async function transfer(fromId: string, toId: string, amount: number) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const { rowCount } = await client.query(
      "UPDATE accounts SET balance = balance - $1 WHERE id = $2 AND balance >= $1",
      [amount, fromId],
    );
    if (rowCount === 0) throw new Error("Saldo insuficiente");

    await client.query("UPDATE accounts SET balance = balance + $1 WHERE id = $2", [amount, toId]);
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release(); // sem isso o pool esgota
  }
}
```

`pool.query` pega uma conexão qualquer a cada chamada. Transação exige `pool.connect()` e o mesmo `client` do começo ao fim.

### Com Prisma

```ts
await prisma.$transaction(async (tx) => {
  const from = await tx.account.update({
    where: { id: fromId },
    data: { balance: { decrement: amount } },
  });
  if (from.balance.lt(0)) throw new Error("Saldo insuficiente"); // lança => rollback
  await tx.account.update({ where: { id: toId }, data: { balance: { increment: amount } } });
});
```

### Concorrência

- Isolamento padrão do Postgres: `READ COMMITTED`.
- `UPDATE ... SET balance = balance - $1 WHERE balance >= $1` é atômico; evite "ler, calcular no Node, gravar".
- Para ler e depois decidir, trave a linha: `SELECT ... FOR UPDATE`.
- Para estoque/saldo crítico, considere `SERIALIZABLE` e trate o erro de serialização (`40001`) com retry.
- Mantenha transações curtas. Nunca faça chamada HTTP externa dentro de uma transação.

```ts
await client.query("SELECT balance FROM accounts WHERE id = $1 FOR UPDATE", [fromId]);
```

---

## 6. Migrations e Seeds

Migrations são o histórico versionado do schema. O schema nunca é alterado "na mão" em produção.

### Regras

- Uma migration = uma mudança; arquivos commitados, nunca editados depois de aplicados.
- O mesmo fluxo roda em dev, CI e produção.
- Mudanças destrutivas em duas etapas (expand/contract): adicione a coluna nova, migre o código, só depois remova a antiga.
- Adicionar coluna `NOT NULL` em tabela grande: adicione nullable, preencha em lotes, depois aplique a constraint.

### Prisma Migrate

```bash
npx prisma migrate dev --name add_posts      # dev: gera e aplica
npx prisma migrate deploy                    # produção/CI: só aplica pendentes
```

### Migration SQL pura com node-pg-migrate

```bash
npm i -D node-pg-migrate
npx node-pg-migrate create add-posts-status
```

```ts
// migrations/1730000000000_add-posts-status.ts
import type { MigrationBuilder } from "node-pg-migrate";

export async function up(pgm: MigrationBuilder) {
  pgm.addColumn("posts", { status: { type: "text", notNull: true, default: "draft" } });
  pgm.createIndex("posts", "status");
}

export async function down(pgm: MigrationBuilder) {
  pgm.dropColumn("posts", "status");
}
```

```bash
npx node-pg-migrate up --database-url-var DATABASE_URL
```

Sequelize e TypeORM têm CLIs próprias (`sequelize-cli db:migrate`, `typeorm migration:run`). Em TypeORM nunca use `synchronize: true` em produção.

### Seeds

Seeds populam dados iniciais (roles, admin, categorias) ou de desenvolvimento. Devem ser **idempotentes**: rodar duas vezes não duplica.

```ts
// prisma/seed.ts
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  for (const name of ["admin", "editor", "user"]) {
    await prisma.role.upsert({ where: { name }, update: {}, create: { name } });
  }
}

main().finally(() => prisma.$disconnect());
```

```json
// package.json
{ "prisma": { "seed": "tsx prisma/seed.ts" } }
```

```bash
npx prisma db seed
```

Dados de referência (roles) rodam em todos os ambientes. Dados fake (`@faker-js/faker`) só em dev, protegidos por `if (process.env.NODE_ENV === "production") process.exit(1)`.

---

## 7. Pool de Conexões

Abrir conexão com Postgres é caro. O pool reaproveita conexões abertas.

```ts
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,                       // conexões simultâneas por processo
  idleTimeoutMillis: 30_000,     // fecha conexões ociosas
  connectionTimeoutMillis: 5_000 // falha rápido se o pool estiver cheio
});

pool.on("error", (err) => console.error("Erro em conexão ociosa", err));
```

### Dimensionando

- O Postgres tem `max_connections` (padrão 100). Total = `max` do pool x instâncias da API x workers.
- 10 instâncias com `max: 20` = 200 conexões: estoura.
- Mais conexões não é mais rápido. Algo entre 5 e 20 por instância costuma bastar.
- Em serverless ou muitas réplicas, coloque um pooler externo (PgBouncer, ou o pooler do provedor) na frente.

## 8. Prisma x Sequelize x TypeORM

Mesmo modelo (User com Posts) nos três. O Prisma básico (schema, client) já está em `03-arquitetura-backend.md`; aqui o foco é a comparação.

### Sequelize

```ts
import { Sequelize, DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from "sequelize";

const sequelize = new Sequelize(process.env.DATABASE_URL!, { logging: false });

class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id: CreationOptional<string>;
  declare email: string;
}
User.init(
  { id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    email: { type: DataTypes.STRING, allowNull: false, unique: true } },
  { sequelize, tableName: "users" },
);

class Post extends Model<InferAttributes<Post>, InferCreationAttributes<Post>> {
  declare id: CreationOptional<number>;
  declare title: string;
  declare authorId: string;
}
Post.init(
  { id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    title: DataTypes.STRING,
    authorId: DataTypes.UUID },
  { sequelize, tableName: "posts" },
);

User.hasMany(Post, { foreignKey: "authorId", as: "posts" });
Post.belongsTo(User, { foreignKey: "authorId", as: "author" });

const users = await User.findAll({ include: [{ model: Post, as: "posts" }] });
```

### TypeORM

```ts
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, Index } from "typeorm";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn("uuid") id!: string;
  @Column({ unique: true }) email!: string;
  @OneToMany(() => Post, (p) => p.author) posts!: Post[];
}

@Entity("posts")
export class Post {
  @PrimaryGeneratedColumn() id!: number;
  @Column() title!: string;
  @Index() @Column() authorId!: string;
  @ManyToOne(() => User, (u) => u.posts, { onDelete: "CASCADE" }) author!: User;
}

const users = await dataSource.getRepository(User).find({
  relations: { posts: true },
  where: { email: Like("%@acme.com") },
});

// Query builder para casos mais complexos
const rows = await dataSource
  .createQueryBuilder(User, "u")
  .leftJoinAndSelect("u.posts", "p")
  .where("p.title ILIKE :t", { t: "%node%" })
  .getMany();
```

### Comparação

| Critério | Prisma | Sequelize | TypeORM |
|---|---|---|---|
| Definição do modelo | Arquivo `.prisma` (gera client) | Classes + `init` | Classes + decorators |
| Tipagem TS | Excelente, inferida do schema | Média, tipos manuais | Boa, mas relações podem ser `undefined` em runtime |
| Migrations | Embutido, geradas por diff | CLI separada, escritas à mão | Geradas por diff, CLI própria |
| Queries complexas | `$queryRaw` ou TypedSQL | `sequelize.query` | Query builder forte |
| Padrão | Data mapper (client) | Active record | Data mapper ou active record |
| Maturidade | Mais usado em projetos novos | O mais antigo, manutenção estável | Muito usado com NestJS |

### Quando escolher

- **Prisma**: projeto novo, time TypeScript, foco em produtividade e tipagem. Padrão deste repositório.
- **TypeORM**: NestJS, ou quando você prefere entidades com decorators e query builder rico.
- **Sequelize**: manutenção de projeto legado já em Sequelize. Para projeto novo, raramente a melhor escolha.
- Nenhum ORM: serviços pequenos ou muito dependentes de SQL (relatórios): `pg` + Kysely (seção 12).

Independente da escolha, você precisa saber SQL: ORM não substitui `EXPLAIN` nem índice.

---

## 9. Problema N+1

Ocorre quando você faz 1 query para a lista e mais N queries, uma por item.

### Exemplo do problema

```ts
const posts = await prisma.post.findMany({ take: 50 });          // 1 query
for (const post of posts) {
  post.author = await prisma.user.findUnique({ where: { id: post.authorId } }); // +50 queries
}
```

Com 50 posts são 51 queries. Cada uma paga latência de rede.

### Soluções

**Carregar a relação junto** (JOIN ou query em lote):

```ts
// Prisma
await prisma.post.findMany({ take: 50, include: { author: true } });
// Sequelize
await Post.findAll({ limit: 50, include: [{ model: User, as: "author" }] });
// TypeORM
await postRepo.find({ take: 50, relations: { author: true } });
```

O Prisma resolve `include` em 2 queries (`WHERE id IN (...)`), sem JOIN. Isso é intencional e evita explosão cartesiana.

**Buscar em lote manualmente** (SQL cru):

```ts
const ids = posts.map((p) => p.authorId);
const { rows: authors } = await pool.query("SELECT * FROM users WHERE id = ANY($1)", [ids]);
const byId = new Map(authors.map((a) => [a.id, a]));
```

**DataLoader** (GraphQL ou composição de resolvers): agrupa chamadas do mesmo tick em uma query.

```ts
import DataLoader from "dataloader";

const userLoader = new DataLoader<string, User>(async (ids) => {
  const users = await prisma.user.findMany({ where: { id: { in: [...ids] } } });
  const byId = new Map(users.map((u) => [u.id, u]));
  return ids.map((id) => byId.get(id)!); // mesma ordem das chaves
});
```

## 10. Paginação: Offset x Cursor

### Offset (`LIMIT` / `OFFSET`)

```ts
const page = Number(req.query.page ?? 1);
const size = 20;
const [items, total] = await Promise.all([
  prisma.post.findMany({ skip: (page - 1) * size, take: size, orderBy: { id: "desc" } }),
  prisma.post.count(),
]);
res.json({ items, total, pages: Math.ceil(total / size) });
```

- Prós: simples, permite "pular para a página 7" e mostrar total de páginas.
- Contras: `OFFSET 100000` lê e descarta 100 mil linhas (fica lento); se registros entram ou saem entre requisições, itens aparecem duplicados ou somem; `count(*)` em tabela grande é caro.

### Cursor (keyset)

Em vez de "pule N", você diz "me dê os itens depois deste".

```sql
-- Ordenação estável por (created_at, id); id desempata
SELECT id, title, created_at
FROM posts
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 21;  -- pede 1 a mais para saber se existe próxima página
```

```ts
type Cursor = { createdAt: string; id: number };

const encode = (c: Cursor) => Buffer.from(JSON.stringify(c)).toString("base64url");
const decode = (s: string): Cursor => JSON.parse(Buffer.from(s, "base64url").toString());

export async function listPosts(limit: number, after?: string) {
  const cursor = after ? decode(after) : null;
  const { rows } = await pool.query(
    `SELECT id, title, created_at AS "createdAt" FROM posts
     WHERE ($1::timestamptz IS NULL OR (created_at, id) < ($1, $2))
     ORDER BY created_at DESC, id DESC
     LIMIT $3`,
    [cursor?.createdAt ?? null, cursor?.id ?? null, limit + 1],
  );
  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  const last = items.at(-1);
  return {
    items,
    nextCursor: hasMore && last ? encode({ createdAt: last.createdAt.toISOString(), id: last.id }) : null,
  };
}
```

Com Prisma, o cursor nativo faz o mesmo:

```ts
await prisma.post.findMany({
  take: 20,
  skip: lastId ? 1 : 0,           // pula o próprio cursor
  cursor: lastId ? { id: lastId } : undefined,
  orderBy: { id: "desc" },
});
```

- Prós: custo constante (usa índice), resultado estável com inserções concorrentes.
- Contras: sem "ir para página X", sem total barato.
- Precisa de índice cobrindo a ordenação: `CREATE INDEX ON posts (created_at DESC, id DESC)`.
- A ordenação precisa ser única e determinística (sempre inclua `id` como desempate).

### Qual usar

- Feed, timeline, infinite scroll, API pública, tabelas grandes: **cursor**.
- Painel administrativo com poucos milhares de linhas e navegação por página: **offset**.
- Sempre imponha um `limit` máximo no servidor (por exemplo, 100).

---

## 11. Soft Delete

Em vez de `DELETE`, marca a linha como removida (`deleted_at`).

```sql
ALTER TABLE posts ADD COLUMN deleted_at timestamptz;

-- Índices únicos devem ignorar removidos
CREATE UNIQUE INDEX users_email_active_idx ON users (email) WHERE deleted_at IS NULL;
```

### Quando usar

- Precisa de auditoria, restauração ou histórico (pedidos, contas, documentos).
- Há FKs de outras tabelas que não podem quebrar.

### Quando não usar

- Dados que a LGPD exige apagar de verdade: soft delete **não** é exclusão. Faça anonimização ou purge agendado.
- Tabelas de alto volume sem necessidade de histórico: o lixo acumula e pesa nos índices.

### Implementação com Prisma (Client Extension)

O risco do soft delete é esquecer `deleted_at IS NULL` em alguma query. Centralize:

```ts
import { PrismaClient } from "@prisma/client";

const base = new PrismaClient();

export const prisma = base.$extends({
  query: {
    post: {
      async findMany({ args, query }) {
        args.where = { deletedAt: null, ...args.where };
        return query(args);
      },
      async findFirst({ args, query }) {
        args.where = { deletedAt: null, ...args.where };
        return query(args);
      },
      async delete({ args }) {
        return base.post.update({ where: args.where, data: { deletedAt: new Date() } });
      },
    },
  },
});
```

Lembre de cobrir `findUnique`, `count` e relações incluídas (`include`), que não passam por `findMany` do modelo pai.

## 12. Query Builder e SQL Cru

### Quando usar cada um

| Situação | Ferramenta |
|---|---|
| CRUD, relações simples | ORM |
| Filtros dinâmicos (busca avançada com vários campos opcionais) | Query builder |
| Relatórios, `GROUP BY`, CTE, window function | SQL cru |
| Recursos específicos do Postgres (`ON CONFLICT`, `LATERAL`, full-text) | SQL cru |
| Operação em massa (`INSERT ... SELECT`, `UPDATE ... FROM`) | SQL cru |
| Query que o ORM gera lenta e você já mediu com `EXPLAIN` | SQL cru |

### SQL cru com segurança

```ts
// Prisma: template tag parametriza automaticamente
const rows = await prisma.$queryRaw<{ day: Date; total: bigint }[]>`
  SELECT date_trunc('day', created_at) AS day, count(*) AS total
  FROM posts
  WHERE author_id = ${authorId}
  GROUP BY 1
  ORDER BY 1 DESC
`;
```

Nunca use `$queryRawUnsafe` com input de usuário. Nomes de coluna ou direção de ordenação não podem ser parâmetros: valide contra uma whitelist.

```ts
const SORTABLE = { createdAt: "created_at", title: "title" } as const;
const col = SORTABLE[req.query.sort as keyof typeof SORTABLE] ?? "created_at";
const dir = req.query.dir === "asc" ? "ASC" : "DESC";
await pool.query(`SELECT * FROM posts ORDER BY ${col} ${dir} LIMIT 20`);
```

`count(*)` retorna `bigint` no Postgres: o `pg` entrega como string e o Prisma como `BigInt`. Converta com `Number()` antes de serializar JSON (`BigInt` quebra o `JSON.stringify`).

## 13. Checklist

- [ ] Toda FK tem índice; colunas de filtro e ordenação frequentes também.
- [ ] Constraints (`NOT NULL`, `UNIQUE`, `CHECK`, FK) estão no banco.
- [ ] Dinheiro em `numeric` ou centavos; datas em `timestamptz`.
- [ ] Queries lentas analisadas com `EXPLAIN (ANALYZE, BUFFERS)`.
- [ ] Operações multi-passo atômicas estão em transação curta, com `release()`/rollback garantidos.
- [ ] Migrations versionadas e aplicadas por CI; nunca `synchronize` ou `db push` em produção.
- [ ] Seeds idempotentes; dados fake nunca em produção.
- [ ] Pool dimensionado: `max` x instâncias < `max_connections`.
- [ ] Log de queries ligado em dev para flagrar N+1.
- [ ] Listagens têm `limit` máximo; tabelas grandes usam cursor.
- [ ] Soft delete centralizado (extension, `paranoid`, view), com índices únicos parciais.
- [ ] Todo SQL cru parametrizado; ordenação dinâmica via whitelist.

## Referências

- PostgreSQL docs: https://www.postgresql.org/docs/current/
- Use The Index, Luke: https://use-the-index-luke.com
- Prisma: https://www.prisma.io/docs
- Sequelize: https://sequelize.org/docs/v6/
- TypeORM: https://typeorm.io
- Kysely: https://kysely.dev
- node-postgres: https://node-postgres.com
