# Arquitetura de Backend em Node.js

Este documento apresenta uma estrutura recomendada para criação de um backend em **Node.js com TypeScript**, usando uma arquitetura modular, escalável e fácil de manter.

A proposta considera o uso de:

- Node.js
- TypeScript
- Express
- Prisma
- JWT
- Docker
- PostgreSQL

---

# 1. Estrutura geral de pastas

```bash
backend/
│
├── src/
│   ├── config/
│   │   ├── env.ts
│   │   ├── database.ts
│   │   └── auth.ts
│   │
│   ├── modules/
│   │   ├── users/
│   │   │   ├── controllers/
│   │   │   │   └── user.controller.ts
│   │   │   ├── services/
│   │   │   │   └── user.service.ts
│   │   │   ├── repositories/
│   │   │   │   └── user.repository.ts
│   │   │   ├── dtos/
│   │   │   │   ├── create-user.dto.ts
│   │   │   │   └── update-user.dto.ts
│   │   │   ├── validators/
│   │   │   │   └── user.validator.ts
│   │   │   └── user.routes.ts
│   │   │
│   │   └── auth/
│   │       ├── controllers/
│   │       │   └── auth.controller.ts
│   │       ├── services/
│   │       │   └── auth.service.ts
│   │       ├── dtos/
│   │       │   └── login.dto.ts
│   │       └── auth.routes.ts
│   │
│   ├── shared/
│   │   ├── errors/
│   │   │   ├── AppError.ts
│   │   │   └── errorHandler.ts
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.ts
│   │   │   ├── validate.middleware.ts
│   │   │   └── requestLogger.middleware.ts
│   │   ├── utils/
│   │   │   ├── hash.ts
│   │   │   ├── jwt.ts
│   │   │   └── date.ts
│   │   └── types/
│   │       └── express.d.ts
│   │
│   ├── infra/
│   │   ├── prisma/
│   │   │   └── prisma.client.ts
│   │   └── http/
│   │       └── express.ts
│   │
│   ├── routes.ts
│   ├── app.ts
│   └── server.ts
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── tests/
│   ├── unit/
│   └── integration/
│
├── .env
├── .env.example
├── .gitignore
├── docker-compose.yml
├── Dockerfile
├── package.json
├── tsconfig.json
└── README.md
```

---

# 2. Responsabilidade de cada pasta

## 2.1 `src/config`

A pasta `config` centraliza os arquivos de configuração da aplicação.

Exemplo:

```bash
config/
├── env.ts
├── database.ts
└── auth.ts
```

Ela pode ser usada para:

- Ler variáveis de ambiente.
- Configurar JWT.
- Configurar banco de dados.
- Centralizar configurações globais.
- Evitar valores fixos espalhados no código.

Exemplo de `env.ts`:

```ts
// src/config/env.ts

import "dotenv/config";

function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key] ?? defaultValue;

  if (!value) {
    throw new Error(`Variável de ambiente ${key} não definida.`);
  }

  return value;
}

export const env = {
  PORT: Number(getEnv("PORT", "3333")),
  DATABASE_URL: getEnv("DATABASE_URL"),
  JWT_SECRET: getEnv("JWT_SECRET"),
  JWT_EXPIRES_IN: getEnv("JWT_EXPIRES_IN", "1d"),
};
```

Exemplo de `auth.ts`:

```ts
// src/config/auth.ts

import { env } from "./env";

export const authConfig = {
  secret: env.JWT_SECRET,
  expiresIn: env.JWT_EXPIRES_IN,
};
```

---

## 2.2 `src/modules`

A pasta `modules` concentra as funcionalidades principais da aplicação.

Exemplo:

```bash
modules/
├── users/
└── auth/
```

Cada módulo representa uma área do sistema.

Exemplos de módulos:

```bash
modules/
├── users/
├── auth/
├── products/
├── orders/
├── payments/
└── reports/
```

Essa organização ajuda a manter o projeto escalável, pois cada funcionalidade tem sua própria estrutura interna.

---

# 3. Estrutura de um módulo

Exemplo do módulo de usuários:

```bash
modules/users/
├── controllers/
│   └── user.controller.ts
├── services/
│   └── user.service.ts
├── repositories/
│   └── user.repository.ts
├── dtos/
│   └── create-user.dto.ts
├── validators/
│   └── user.validator.ts
└── user.routes.ts
```

---

# 4. Camadas da arquitetura

## 4.1 Routes

As rotas definem os endpoints da API.

Exemplo:

```ts
// user.routes.ts

import { Router } from "express";
import { UserController } from "./controllers/user.controller";

const userRoutes = Router();
const userController = new UserController();

userRoutes.post("/", userController.create);

export { userRoutes };
```

Responsabilidades:

- Definir URLs.
- Definir métodos HTTP.
- Conectar a rota ao controller.
- Aplicar middlewares específicos, quando necessário.

Exemplo de rota:

```txt
POST /users
```

---

## 4.2 Controllers

O controller recebe a requisição HTTP, chama o serviço responsável e devolve a resposta.

Exemplo:

```ts
// user.controller.ts

import { Request, Response } from "express";
import { UserService } from "../services/user.service";

export class UserController {
  async create(request: Request, response: Response) {
    const data = request.body;

    const userService = new UserService();
    const user = await userService.create(data);

    return response.status(201).json(user);
  }
}
```

Responsabilidades:

- Receber dados da requisição.
- Chamar os serviços da aplicação.
- Retornar a resposta HTTP.
- Não deve conter regra de negócio pesada.

---

## 4.3 Services

A camada de service contém as regras de negócio.

Exemplo:

```ts
// user.service.ts

import { UserRepository } from "../repositories/user.repository";

export class UserService {
  private userRepository = new UserRepository();

  async create(data: any) {
    const userExists = await this.userRepository.findByEmail(data.email);

    if (userExists) {
      throw new Error("Usuário já cadastrado.");
    }

    return this.userRepository.create(data);
  }
}
```

Responsabilidades:

- Validar regras de negócio.
- Orquestrar processos.
- Chamar repositórios.
- Chamar integrações externas, se necessário.
- Evitar dependência direta de HTTP.

Exemplo de regra:

> Antes de criar um usuário, o sistema deve verificar se já existe outro usuário cadastrado com o mesmo e-mail.

---

## 4.4 Repositories

A camada de repository é responsável pela comunicação com o banco de dados.

Exemplo:

```ts
// user.repository.ts

import { prisma } from "../../../infra/prisma/prisma.client";

export class UserRepository {
  async create(data: any) {
    return prisma.user.create({
      data,
    });
  }

  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }
}
```

Responsabilidades:

- Consultar dados.
- Criar registros.
- Atualizar registros.
- Remover registros.
- Isolar a aplicação da tecnologia de banco usada.

---

## 4.5 DTOs

DTO significa **Data Transfer Object**.

A pasta `dtos` define a estrutura dos dados que entram ou saem da aplicação.

Exemplo:

```ts
// create-user.dto.ts

export interface CreateUserDTO {
  name: string;
  email: string;
  password: string;
}
```

Exemplo de DTO de atualização, com campos opcionais:

```ts
// update-user.dto.ts

export interface UpdateUserDTO {
  name?: string;
  email?: string;
  password?: string;
}
```

Responsabilidades:

- Padronizar entrada de dados.
- Evitar uso excessivo de `any`.
- Facilitar manutenção.
- Melhorar a legibilidade do código.

---

## 4.6 Validators

A pasta `validators` pode conter validações de entrada.

Exemplo usando Zod:

```ts
// user.validator.ts

import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(6),
});
```

Uso do schema na rota, junto com o `validate.middleware.ts` (ver seção 4.7):

```ts
// user.routes.ts

import { Router } from "express";
import { UserController } from "./controllers/user.controller";
import { validate } from "../../shared/middlewares/validate.middleware";
import { createUserSchema } from "./validators/user.validator";

const userRoutes = Router();
const userController = new UserController();

userRoutes.post("/", validate(createUserSchema), userController.create);

export { userRoutes };
```

Responsabilidades:

- Validar dados antes de chegar ao service.
- Evitar dados inválidos.
- Padronizar mensagens de erro.
- Reduzir validações repetidas.

---

## 4.7 Middlewares

Middlewares executam lógicas antes ou depois das rotas.

Exemplo de middleware de autenticação:

```ts
// auth.middleware.ts

import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";

export function authMiddleware(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  const authHeader = request.headers.authorization;

  if (!authHeader) {
    return response.status(401).json({
      message: "Token não informado.",
    });
  }

  const [, token] = authHeader.split(" ");

  try {
    const decoded = verifyToken(token);
    request.user = decoded;
    return next();
  } catch {
    return response.status(401).json({
      message: "Token inválido.",
    });
  }
}
```

Exemplo de middleware de validação com Zod:

```ts
// validate.middleware.ts

import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";

export function validate(schema: ZodSchema) {
  return (request: Request, response: Response, next: NextFunction) => {
    const result = schema.safeParse(request.body);

    if (!result.success) {
      return response.status(400).json({
        message: "Dados inválidos.",
        errors: result.error.flatten().fieldErrors,
      });
    }

    request.body = result.data;
    return next();
  };
}
```

Exemplo de middleware de log de requisições:

```ts
// requestLogger.middleware.ts

import { Request, Response, NextFunction } from "express";

export function requestLogger(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  console.log(`[${request.method}] ${request.url}`);
  return next();
}
```

Exemplo de extensão de tipos do Express, usada pelo `auth.middleware.ts` ao atribuir `request.user`:

```ts
// src/shared/types/express.d.ts

declare namespace Express {
  export interface Request {
    user?: {
      id: string;
      email: string;
    };
  }
}
```

Exemplos de middlewares:

- Autenticação.
- Validação de payload.
- Logs.
- Controle de erro.
- Controle de permissões.
- Rate limit.

---

## 4.8 Shared

A pasta `shared` contém recursos compartilhados por vários módulos.

Exemplo:

```bash
shared/
├── errors/
├── middlewares/
├── utils/
└── types/
```

Ela deve conter apenas recursos genéricos, usados por mais de um módulo.

---

## 4.9 Infra

A pasta `infra` concentra configurações técnicas e integrações de infraestrutura.

Exemplo:

```bash
infra/
├── prisma/
│   └── prisma.client.ts
└── http/
    └── express.ts
```

Responsabilidades:

- Configurar Prisma.
- Configurar banco de dados.
- Configurar servidor HTTP.
- Configurar integrações técnicas.
- Separar detalhes técnicos das regras de negócio.

---

# 5. Arquivos principais da aplicação

## 5.1 `src/app.ts`

Configura o Express.

```ts
// src/app.ts

import express from "express";
import cors from "cors";
import { routes } from "./routes";
import { errorHandler } from "./shared/errors/errorHandler";

const app = express();

app.use(cors());
app.use(express.json());

app.use(routes);

app.use(errorHandler);

export { app };
```

Responsabilidades:

- Criar a aplicação Express.
- Registrar middlewares globais.
- Registrar rotas.
- Registrar tratamento global de erros.

---

## 5.2 `src/server.ts`

Inicializa o servidor.

```ts
// src/server.ts

import { app } from "./app";
import { env } from "./config/env";

app.listen(env.PORT, () => {
  console.log(`Servidor rodando na porta ${env.PORT}`);
});
```

Responsabilidades:

- Subir o servidor.
- Definir a porta de execução.
- Separar inicialização da configuração do app.

---

## 5.3 `src/routes.ts`

Centraliza as rotas da aplicação.

```ts
// src/routes.ts

import { Router } from "express";
import { userRoutes } from "./modules/users/user.routes";
import { authRoutes } from "./modules/auth/auth.routes";

const routes = Router();

routes.use("/users", userRoutes);
routes.use("/auth", authRoutes);

export { routes };
```

Responsabilidades:

- Importar rotas dos módulos.
- Agrupar endpoints.
- Facilitar manutenção da API.

---

# 6. Fluxo recomendado da arquitetura

```txt
Request HTTP
   ↓
Route
   ↓
Controller
   ↓
Service
   ↓
Repository
   ↓
Database
```

Exemplo prático:

```txt
POST /users
   ↓
user.routes.ts
   ↓
user.controller.ts
   ↓
user.service.ts
   ↓
user.repository.ts
   ↓
Prisma/PostgreSQL
```

---

# 7. Exemplo de `.env`

```env
PORT=3333
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/backend_db"
JWT_SECRET="sua_chave_secreta"
JWT_EXPIRES_IN="1d"
```

Boas práticas:

- Nunca subir `.env` para o Git.
- Criar um `.env.example`.
- Manter senhas e tokens fora do código.
- Usar variáveis diferentes por ambiente.

---

# 8. Exemplo de `package.json`

```json
{
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "test": "vitest"
  },
  "dependencies": {
    "@prisma/client": "^5.0.0",
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.0.0",
    "express": "^4.18.0",
    "jsonwebtoken": "^9.0.0",
    "zod": "^3.0.0"
  },
  "devDependencies": {
    "@types/bcryptjs": "^2.4.0",
    "@types/cors": "^2.8.0",
    "@types/express": "^4.17.0",
    "@types/jsonwebtoken": "^9.0.0",
    "prisma": "^5.0.0",
    "tsx": "^4.0.0",
    "typescript": "^5.0.0",
    "vitest": "^1.0.0"
  }
}
```

---

# 9. Exemplo de `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "CommonJS",
    "rootDir": "./src",
    "outDir": "./dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

---

# 10. Exemplo de Prisma Client

```ts
// src/infra/prisma/prisma.client.ts

import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();
```

---

# 11. Exemplo de schema Prisma

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(uuid())
  name      String
  email     String   @unique
  password  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

---

# 12. Tratamento global de erros

## 12.1 Classe de erro personalizada

```ts
// src/shared/errors/AppError.ts

export class AppError {
  public readonly message: string;
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    this.message = message;
    this.statusCode = statusCode;
  }
}
```

## 12.2 Middleware de erro

```ts
// src/shared/errors/errorHandler.ts

import { Request, Response, NextFunction } from "express";
import { AppError } from "./AppError";

export function errorHandler(
  error: Error,
  request: Request,
  response: Response,
  next: NextFunction,
) {
  if (error instanceof AppError) {
    return response.status(error.statusCode).json({
      message: error.message,
    });
  }

  return response.status(500).json({
    message: "Erro interno do servidor.",
  });
}
```

---

# 13. Autenticação com JWT

## 13.1 Utilitário de JWT

```ts
// src/shared/utils/jwt.ts

import jwt from "jsonwebtoken";
import { env } from "../../config/env";

export function generateToken(payload: object) {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

export function verifyToken(token: string) {
  return jwt.verify(token, env.JWT_SECRET);
}
```

## 13.2 Exemplo de service de autenticação

```ts
// src/modules/auth/services/auth.service.ts

import { UserRepository } from "../../users/repositories/user.repository";
import { generateToken } from "../../../shared/utils/jwt";
import { compare } from "bcryptjs";

export class AuthService {
  private userRepository = new UserRepository();

  async login(email: string, password: string) {
    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      throw new Error("E-mail ou senha inválidos.");
    }

    const passwordMatches = await compare(password, user.password);

    if (!passwordMatches) {
      throw new Error("E-mail ou senha inválidos.");
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
    });

    return {
      user,
      token,
    };
  }
}
```

---

# 14. Docker

## 14.1 Exemplo de `Dockerfile`

```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

EXPOSE 3333

CMD ["npm", "start"]
```

## 14.2 Exemplo de `docker-compose.yml`

```yaml
version: "3.8"

services:
  database:
    image: postgres:15
    container_name: backend_database
    restart: always
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: backend_db
    volumes:
      - pgdata:/data/postgres

  app:
    build: .
    container_name: backend_app
    restart: always
    ports:
      - "3333:3333"
    depends_on:
      - database
    environment:
      DATABASE_URL: postgresql://postgres:postgres@database:5432/backend_db
      PORT: 3333
      JWT_SECRET: sua_chave_secreta
      JWT_EXPIRES_IN: 1d

volumes:
  pgdata:
```

---

# 15. Testes

A pasta de testes pode ser dividida assim:

```bash
tests/
├── unit/
└── integration/
```

## 15.1 Testes unitários

Testam uma função, service ou regra de negócio isoladamente.

Exemplo:

```txt
tests/unit/user.service.spec.ts
```

## 15.2 Testes de integração

Testam o comportamento completo de uma rota ou fluxo.

Exemplo:

```txt
tests/integration/create-user.spec.ts
```

---

# 16. Padrão para criar novas funcionalidades

Sempre que for criar uma nova funcionalidade, crie um novo módulo dentro de `src/modules`.

Exemplo:

```bash
modules/
├── users/
├── auth/
├── products/
├── orders/
├── payments/
└── reports/
```

Cada módulo pode seguir este padrão:

```bash
nome-do-modulo/
├── controllers/
├── services/
├── repositories/
├── dtos/
├── validators/
└── nome-do-modulo.routes.ts
```

---

# 17. Resumo das responsabilidades

| Camada       | Responsabilidade                                |
| ------------ | ----------------------------------------------- |
| Routes       | Define os endpoints                             |
| Controllers  | Recebe requisições e retorna respostas          |
| Services     | Contém regras de negócio                        |
| Repositories | Acessa o banco de dados                         |
| DTOs         | Define dados de entrada e saída                 |
| Validators   | Valida payloads                                 |
| Middlewares  | Executa lógicas antes das rotas                 |
| Config       | Centraliza configurações                        |
| Infra        | Integrações técnicas, como Prisma, banco e HTTP |
| Shared       | Recursos reutilizáveis por vários módulos       |
| Tests        | Testes unitários e de integração                |

---

# 18. Boas práticas recomendadas

1. Separe responsabilidades por camada.
2. Evite regra de negócio dentro dos controllers.
3. Evite acesso direto ao banco dentro dos controllers.
4. Use DTOs para padronizar entrada e saída de dados.
5. Use validators para validar payloads.
6. Use tratamento global de erros.
7. Use variáveis de ambiente.
8. Não exponha senhas, tokens ou chaves no código.
9. Crie módulos separados para cada domínio da aplicação.
10. Escreva testes unitários para services.
11. Escreva testes de integração para rotas principais.
12. Mantenha o README atualizado.
13. Padronize nomes de arquivos e pastas.
14. Use TypeScript com modo `strict`.
15. Use Docker para facilitar ambiente local.

---

# 19. Ordem sugerida para estudar

1. Entenda o fluxo geral: Route → Controller → Service → Repository → Database.
2. Estude a estrutura de pastas.
3. Entenda o papel de cada camada.
4. Crie o projeto base com Express e TypeScript.
5. Configure o Prisma.
6. Crie o primeiro módulo, por exemplo `users`.
7. Crie DTOs e validators.
8. Implemente autenticação com JWT.
9. Adicione tratamento global de erros.
10. Configure Docker.
11. Adicione testes unitários e de integração.

---

# 20. Conclusão

Essa arquitetura é uma boa base para criação de APIs REST profissionais em Node.js.

Ela permite que o backend cresça de forma organizada, mantendo separação clara entre:

- Rotas.
- Controllers.
- Services.
- Repositories.
- Banco de dados.
- Configurações.
- Middlewares.
- Recursos compartilhados.

Com essa estrutura, fica mais simples evoluir o projeto, adicionar novas funcionalidades e manter o código limpo.
