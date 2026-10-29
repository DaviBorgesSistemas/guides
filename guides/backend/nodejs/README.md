# Node.js Profissional — Do básico ao HERO

Livro de backend com Node.js e TypeScript, seguindo o [roadmap de Node.js](../../../roadmaps/nodejs.md): dos fundamentos do runtime até sistemas distribuídos, cloud e IA. Cada capítulo é um guia independente, mas a ordem abaixo é a de estudo.

> **Sobre a confiabilidade:** versões de bibliotecas, preços de cloud e recomendações de segurança mudam rápido. Confira nas fontes oficiais e adapte ao seu modelo de ameaças antes de ir para produção. Os exemplos de código servem de ponto de partida e não foram executados em cada versão citada.

## Capítulos

### Parte I — Fundamentos

1. [Fundamentos do Node.js](01-fundamentos-nodejs.md) — event loop, core modules, CommonJS x ESM, npm, pnpm e CLI própria.
2. [TypeScript para backend](02-typescript-nodejs.md) — generics, utility types, mapped e conditional types, Zod.

### Parte II — Backend real

3. [Arquitetura de backend](03-arquitetura-backend.md) — módulos, camadas, Prisma, JWT, Docker e testes básicos.
4. [Banco de dados](04-banco-dados-nodejs.md) — PostgreSQL, Prisma x Sequelize x TypeORM, migrations, N+1, paginação.
5. [Autenticação avançada e uploads](05-autenticacao-uploads-nodejs.md) — sessions, refresh token, OAuth2, RBAC, Multer, S3.
6. [Segurança](06-seguranca-nodejs.md) — dependências, validação, headers, CSRF/SSRF, criptografia.

### Parte III — Qualidade e operação

7. [Observabilidade](07-observabilidade-nodejs.md) — logs estruturados, métricas, OpenTelemetry, health checks.
8. [Testes e CI/CD](08-testes-cicd-nodejs.md) — Jest/Vitest, Supertest, Testcontainers, GitHub Actions.

### Parte IV — Tempo real e escala

9. [Streams e tempo real](09-streams-tempo-real-nodejs.md) — streams, backpressure, WebSocket, Socket.IO, SSE.
10. [Filas e cache](10-filas-cache-nodejs.md) — Redis, BullMQ, RabbitMQ, Kafka, estratégias de cache.
11. [Performance](11-performance-nodejs.md) — cluster, worker threads, profiling, memory leaks.
12. [Frameworks](12-frameworks-nodejs.md) — Fastify, NestJS e Hono comparados com Express.

### Parte V — Avançado e HERO

13. [Microsserviços e GraphQL](13-microsservicos-graphql-nodejs.md) — gRPC, gateway, resiliência, Apollo, Federation.
14. [Segurança avançada e cloud](14-seguranca-avancada-cloud-nodejs.md) — OAuth2/OIDC, OWASP API, AWS, Kubernetes, serverless.
15. [Internals e sistemas distribuídos](15-internals-distribuidos-nodejs.md) — libuv, V8, CAP, sharding, replicação, escala.
16. [Arquitetura enterprise e IA](16-arquitetura-enterprise-ia-nodejs.md) — Event Sourcing, CQRS, Saga, Hexagonal, LLM, RAG e o projeto final HERO.

PDF gerado por `scripts/book-pdf` (`node build.mjs nodejs`).
