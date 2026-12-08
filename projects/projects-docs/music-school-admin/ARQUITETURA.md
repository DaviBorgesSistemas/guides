# 🎼 Music School Admin Dashboard — Documentação Técnica Completa

> Mapa da mina para o desenvolvimento full-stack de um **dashboard administrativo para escola de música** (conservatório/escola de instrumentos), com **Next.js (React/TypeScript)** no front-end e **Node.js (TypeScript/NestJS)** no back-end.
> Este documento é uma referência arquitetural. Ele **não contém o código-fonte da aplicação** — apenas decisões, estruturas, contratos de API e roteiro de execução.

## 📚 Índice

1. [Decisões Tecnológicas](#parte-1---decisões-tecnológicas-justificadas)
2. [Arquitetura do Sistema](#parte-2---arquitetura-do-sistema)
   - 2.1 [Diagrama de Arquitetura](#21-diagrama-de-arquitetura-em-textoascii)
   - 2.2 [Estrutura de Pastas](#22-estrutura-de-pastas-completa)
   - 2.3 [Modelagem do Banco de Dados](#23-modelagem-do-banco-de-dados)
   - 2.4 [Endpoints da API](#24-endpoints-da-api-rest--tempo-real)
   - 2.5 [Fluxos de Autenticação](#25-fluxos-de-autenticação-e-autorização)
3. [Boas Práticas e Diretrizes](#parte-3---boas-práticas-e-diretrizes)
4. [Roteiro de Desenvolvimento](#parte-4---roteiro-de-desenvolvimento-passo-a-passo)
5. [Prompt para Google Stitch (UI/UX)](#parte-5---prompt-para-google-stitch-uiux)

---

## PARTE 1 - DECISÕES TECNOLÓGICAS (Justificadas)

> ⚠️ Cada decisão abaixo é otimizada para o contexto de um **dashboard administrativo desktop-first**: telas densas em dados (tabelas, formulários multi-etapa, calendários, relatórios financeiros), múltiplos perfis de acesso (admin, instrutor, aluno/responsável), forte necessidade de **consistência transacional** (matrícula ↔ turma ↔ pagamento) e uso majoritário em navegador de trabalho (secretaria, coordenação pedagógica), não em campo/mobile.

### 1.1 Front-end: Next.js (React/TypeScript) vs. Flutter Web vs. Vue/Nuxt

| Critério | Next.js (React) ✅ | Flutter Web | Vue/Nuxt |
|---|---|---|---|
| Adequação a dashboards desktop com muitas tabelas/forms | Ecossistema maduríssimo de componentes de dashboard (TanStack Table, shadcn/ui, React Hook Form) | Bom para apps visuais/animados, mas componentes de "tabela densa de dados" e formulários complexos exigem mais trabalho manual (widgets não foram desenhados para isso) | Também maduro, mas ecossistema de componentes enterprise é menor que o do React |
| SEO / SSR (login, páginas públicas de matrícula) | Nativo (App Router, SSR/SSG/ISR) | Fraco — Flutter Web renderiza em `<canvas>`/CanvasKit, HTML semântico limitado, SEO ruim | Bom (Nuxt tem SSR nativo), mas ecossistema menor |
| Acessibilidade (a11y) | HTML real, ARIA nativo, leitor de tela funciona bem — importante para um sistema usado por secretaria/administração o dia todo | HTML sintético; acessibilidade historicamente fraca no Flutter Web | Boa, HTML real |
| Tamanho do bundle inicial / TTI (Time to Interactive) | Code-splitting automático por rota, bundle inicial pequeno | Bundle inicial pesado (motor de renderização + fontes embarcadas), ruim para primeira carga de um dashboard acessado via link direto | Bundle pequeno, comparável ao React |
| Contratação/mão de obra e maturidade de bibliotecas para "admin dashboard" (gráficos, DataGrid, DatePicker, calendário de agenda) | Enorme: Recharts/Nivo, TanStack Table/Query, FullCalendar, React Big Calendar | Ecossistema mais voltado a apps mobile-first; menos exemplos prontos de "admin panel" | Bom, mas menor que React |

**✅ Escolha final: Next.js 14+ (React 18, TypeScript, App Router).**
**Por quê:** este produto é, por definição, um **admin dashboard desktop-first** — o oposto do caso de uso onde Flutter brilha (apps visuais mobile multiplataforma com muita animação, como o Instagram Clone). Aqui o que importa é: tabelas densas com paginação/filtro/ordenação server-side, formulários multi-etapa (wizards de matrícula), calendário de aulas, HTML semântico acessível para uso profissional prolongado (8h/dia por uma secretaria), e SEO/SSR para páginas de login e talvez um portal público de matrícula. O ecossistema React tem, de longe, o maior catálogo de componentes prontos para exatamente esse tipo de aplicação (TanStack Table, shadcn/ui, React Hook Form + Zod, FullCalendar). Flutter Web ainda tem problemas reais de acessibilidade e SEO por renderizar em canvas, o que é uma desvantagem direta para um painel administrativo. Uma versão mobile mínima (para instrutores consultarem a agenda, ou responsáveis verem boletos) é viável como **PWA responsivo** do próprio Next.js, sem precisar de um segundo código-base.

### 1.2 Back-end: Node.js (NestJS/TypeScript) vs. Go vs. Python (Django) vs. Java (Spring Boot)

| Critério | Node.js + NestJS (TS) ✅ | Go | Python (Django) | Java (Spring Boot) |
|---|---|---|---|---|
| Adequação ao domínio (CRUD rico, regras de negócio, muitas entidades relacionadas) | Excelente — NestJS traz Injeção de Dependência, Módulos e Decorators que organizam bem domínios complexos (matrícula, turma, pagamento, presença) | Ótimo em concorrência, mas escrever CRUDs ricos e validação de DTO é mais verboso — Go não tem um framework "batteries included" equivalente ao Nest | Excelente para CRUD (Django Admin, ORM maduro), mas tipagem dinâmica pesa em um domínio com muitas regras de negócio entrelaçadas | Excelente para domínios corporativos complexos, mas overhead de boilerplate e tempo de desenvolvimento maior |
| Concorrência/carga esperada | Um dashboard administrativo de escola tem carga **moderada e previsível** (dezenas a poucas centenas de usuários simultâneos: secretaria, professores, alunos) — event loop do Node é mais que suficiente, sem exigir o paralelismo massivo de uma rede social | Concorrência altíssima (goroutines) — poder computacional não aproveitado neste domínio | Boa para a carga esperada | Boa, mas footprint de memória/JVM é desproporcional para a escala do produto |
| Tipagem compartilhada front/back | TypeScript ponta a ponta — DTOs, tipos de resposta e até validação (Zod) podem ser compartilhados/espelhados entre Next.js e NestJS, reduzindo bugs de contrato de API | Tipagem forte, mas sem compartilhamento de tipos com o front (linguagens diferentes) | Tipagem opcional (type hints), sem compartilhamento nativo com TS | Tipagem forte, mas sem compartilhamento com TS |
| Curva de aprendizado / produtividade para CRUD+regras de negócio | Alta produtividade — Decorators (`@Controller`, `@Injectable`), Pipes de validação e Guards prontos aceleram exatamente o tipo de tela que este produto tem (formulários, listagens, permissões por papel) | Precisa montar mais manualmente (roteamento, DI, validação) | Alta produtividade também (Django), mas stack seria inteiramente diferente da do front (perde o benefício do TS compartilhado) | Alta robustez, mas produtividade menor no dia a dia de features |
| Ecossistema para regras de negócio "corporativas" (RBAC, agendamento, cálculo de mensalidade/atraso, jobs agendados) | Maduro: `@nestjs/schedule` (cron de geração de boletos/lembretes), `casl`/Guards para RBAC, `bullmq` para filas | Exigiria mais código próprio para os mesmos padrões | Maduro (Celery, Django permissions) | Muito maduro (Spring Security, Spring Batch), mas peso arquitetural desproporcional ao escopo |

**✅ Escolha final: Node.js + NestJS + TypeScript.**
**Por quê:** o domínio de uma escola de música é **rico em regras de negócio e relacionamentos** (aluno → matrícula → turma → instrutor → horário → pagamento → avaliação), mas com **carga de tráfego moderada** — não é um sistema que precisa de milhares de conexões concorrentes como uma rede social, então o diferencial de concorrência do Go não é o fator decisivo aqui. O que pesa mais é **velocidade de desenvolvimento de CRUDs bem estruturados com regras de autorização por papel (admin/instrutor/aluno)** — e é exatamente para isso que o NestJS foi desenhado (Módulos, Guards, Interceptors, Pipes de validação). Usar **TypeScript em toda a stack** (Next.js + NestJS) permite compartilhar contratos de tipos/DTOs entre front e back, reduzindo uma classe inteira de bugs de integração — vantagem que nenhuma combinação com Go, Python ou Java oferece com a mesma naturalidade.

### 1.3 Banco de Dados: PostgreSQL vs. MongoDB vs. MySQL

| Critério | PostgreSQL ✅ | MongoDB | MySQL |
|---|---|---|---|
| Consistência relacional/transacional | ACID completo, essencial para: uma matrícula não pode existir sem aluno e turma; um pagamento não pode ficar "órfão"; vagas de turma não podem estourar sob concorrência (`SELECT ... FOR UPDATE`) | Eventual/documento — o domínio é fortemente relacional (aluno↔turma↔instrutor↔pagamento), forçaria `$lookup`s custosos ou desnormalização arriscada | ACID também, mas recursos avançados (JSONB rico, CTEs recursivas, particionamento nativo, extensões) são mais limitados |
| Modelagem do domínio (alunos, turmas M:N via matrículas, horários recorrentes, pagamentos parcelados) | Relacionamentos N:N nativos com integridade referencial garantida por FK — crítico para não cobrar mensalidade de matrícula cancelada, por exemplo | Requereria replicar dados entre coleções (ex: nome do aluno duplicado em várias matrículas), risco real de inconsistência em um sistema financeiro | Similar ao Postgres, funcional, mas ecossistema de tooling/relatórios é menos rico |
| Relatórios financeiros e consultas analíticas (inadimplência, ocupação de turma, receita por instrumento) | Window functions, CTEs, `GROUP BY` avançado, extensões como `pg_stat_statements` para tuning | Agregação via pipeline é poderosa mas menos natural para relatórios tabulares tradicionais | Suporta, mas com menos recursos analíticos que o Postgres |
| Tipos avançados úteis ao domínio | `JSONB` (ex: preferências de horário, metadados de avaliação), `daterange`/`tsrange` (períodos de matrícula, bloqueios de agenda), Full Text Search (busca de alunos/instrutores) | JSON nativo, mas sem JOINs eficientes para o restante do modelo relacional | JSON existe, suporte a tipos de intervalo é mais limitado |

**✅ Escolha final: PostgreSQL.**
**Por quê:** um sistema de gestão escolar é o exemplo canônico de domínio **fortemente relacional e transacional**: matrícula depende de aluno e turma existirem; pagamento depende de matrícula; presença depende de aula agendada; vaga de turma não pode ser vendida duas vezes sob concorrência. O PostgreSQL garante essas invariantes via **FKs, constraints e transações ACID** de forma nativa, algo que o MongoDB exigiria reconstruir na camada de aplicação (com risco real de inconsistência financeira — inaceitável em um sistema que lida com mensalidades). Além disso, o Postgres oferece `JSONB` para os poucos campos verdadeiramente semiestruturados (ex: metadados de uma avaliação de repertório) sem abrir mão da integridade relacional no restante do schema.

### 1.4 ORM no Node.js: Prisma vs. TypeORM vs. Drizzle

| Critério | Prisma ✅ | TypeORM | Drizzle |
|---|---|---|---|
| Segurança contra SQL Injection | Queries sempre parametrizadas via Query Engine próprio | Parametrizadas, mas Query Builder manual é mais fácil de usar incorretamente | Parametrizadas, API mais "SQL-like" exige mais atenção do dev |
| Produtividade (schema, migrations, tipos) | `schema.prisma` declarativo gera migrations E tipos TypeScript automaticamente a partir de uma única fonte de verdade | Migrations e entidades como classes decoradas — mais boilerplate, geração de tipos menos automática | Muito leve e performático, mas migrations/tooling ainda menos "batteries included" que o Prisma |
| Integração com NestJS | Excelente, padrão de mercado (`@nestjs/prisma` / módulo customizado) | Integração histórica/nativa do Nest (`@nestjs/typeorm`), mas com problemas conhecidos de N+1 e lazy loading confuso | Integração possível, porém menos madura/documentada com Nest especificamente |
| DX (Prisma Studio, autocomplete, type-safety ponta a ponta) | Prisma Studio (GUI de inspeção de dados), autocomplete rico, erros de tipo em compile-time quando o schema muda | DX inferior, decorators espalhados nas entidades tornam o schema menos "visível" em um único lugar | DX muito boa para quem prefere SQL explícito, mas exige mais conhecimento de SQL da equipe |
| Suporte a transações e relações complexas (matrícula + pagamento + atualização de vaga na mesma transação) | `$transaction()` interativo bem documentado | Suporta, via `QueryRunner`, mais verboso | Suporta, API baixo nível |

**✅ Escolha final: Prisma.**
**Por quê:** o domínio tem dezenas de entidades relacionadas e a produtividade de ter **um único `schema.prisma`** como fonte de verdade — gerando migrations versionadas E os tipos TypeScript do cliente automaticamente — reduz drasticamente o retrabalho manual de manter models sincronizados com o banco (problema recorrente no TypeORM). A segurança contra SQL Injection é garantida por padrão (todas as queries parametrizadas pelo Query Engine do Prisma), e o suporte a transações interativas (`prisma.$transaction`) cobre bem o caso crítico de "criar matrícula + gerar primeira cobrança + decrementar vaga da turma" como operação atômica.

### 1.5 Framework Web no Node.js: NestJS vs. Express vs. Fastify

| Critério | NestJS ✅ | Express | Fastify |
|---|---|---|---|
| Estrutura para domínio grande (dezenas de entidades: alunos, turmas, matrículas, pagamentos, avaliações, eventos) | Arquitetura modular imposta (Módulos, Controllers, Providers) — escala bem em equipes e em número de entidades | Sem estrutura opinativa — cresce desorganizado se a equipe não impuser convenções próprias | Performance altíssima, mas também sem estrutura opinativa por padrão |
| Validação e DI nativas | `class-validator` + `class-transformer` integrados via Pipes; DI nativa facilita testes (mock de serviços) | Requer bibliotecas de terceiros montadas manualmente (`express-validator`, container de DI externo) | Schema-based validation nativo (JSON Schema), rápido, mas DI não é nativa |
| RBAC (papéis admin/instrutor/aluno) e Guards | `Guards` + `Decorators` customizados (`@Roles('admin')`) — padrão consolidado e legível | Implementado via middlewares customizados, mais artesanal | Também via plugins/hooks, funcional mas menos padronizado que Nest |
| Performance | Muito boa (roda sobre Express ou, opcionalmente, sobre o adapter Fastify) | Boa, mas sem otimizações de serialização | A mais rápida do ecossistema Node (schema-based serialization) |
| Curva de aprendizado | Média-alta (Decorators, Módulos, Injeção de Dependência — inspirado em Angular) | Baixa | Baixa-média |

**✅ Escolha final: NestJS** (usando o adapter **Fastify** por baixo, para ganhar a performance de serialização do Fastify sem abrir mão da estrutura do Nest).
**Por quê:** um dashboard administrativo com múltiplos papéis de acesso (admin, instrutor, aluno/responsável) e dezenas de entidades relacionadas se beneficia diretamente da **estrutura modular imposta pelo NestJS** — cada domínio (Alunos, Turmas, Matrículas, Pagamentos, Agenda) vira um `Module` isolado e testável, com `Guards` padronizados para controle de acesso por papel. Isso evita o "espaguete de middlewares" comum em projetos Express que crescem sem disciplina. Rodando o **adapter Fastify** dentro do Nest, ainda se ganha desempenho de serialização JSON sem abrir mão dessa organização.

### 1.6 Gerenciamento de Estado/Dados no Front-end: TanStack Query + Zustand vs. Redux Toolkit vs. só Context API

| Critério | TanStack Query + Zustand ✅ | Redux Toolkit | Context API pura |
|---|---|---|---|
| Cache de dados de servidor (listagens paginadas, filtros, refetch automático) | TanStack Query é feito exatamente para isso: cache, invalidação, refetch em foco de janela, paginação/infinite scroll prontos | Redux não resolve cache de servidor nativamente — precisaria de RTK Query (redundante com a proposta) | Nenhum suporte nativo — reimplementar cache manualmente é inviável em um dashboard com dezenas de listagens |
| Estado de UI local/global simples (sidebar aberta, tema, wizard em andamento) | Zustand — API mínima, sem boilerplate de actions/reducers | Muito boilerplate para estados simples, mesmo com Toolkit | Funciona para estados pequenos, mas re-renderiza a árvore inteira sem seletores |
| Boilerplate | Baixo (hooks declarativos: `useQuery`, `useMutation`, stores Zustand de poucas linhas) | Médio mesmo com Toolkit (slices, actions) | Baixo, mas não escala bem para estados globais complexos |
| Adequação ao padrão de dashboard (tabelas com paginação/filtro/ordenação server-side, formulários com autosave) | Ideal — `useQuery` por endpoint de listagem, `useMutation` para forms, invalidação automática após criar/editar/excluir | Possível mas redundante com o que TanStack Query já resolve melhor para dados remotos | Insuficiente sozinho |

**✅ Escolha final: TanStack Query (estado de servidor) + Zustand (estado de UI local/global).**
**Por quê:** um admin dashboard é, essencialmente, uma interface sobre **dados remotos paginados e filtráveis** (lista de alunos, turmas, pagamentos) mais um punhado de estado de UI (sidebar, modais, wizard). O TanStack Query resolve o primeiro problema — cache, invalidação automática após mutações, refetch — de forma muito mais direta que Redux, que foi desenhado para estado de aplicação genérico, não para dados de servidor. O Zustand cobre o restante (estado de UI compartilhado) com uma fração do boilerplate do Redux Toolkit, mantendo o código enxuto conforme o número de telas cresce.

### 1.7 Tempo real: Socket.IO vs. Server-Sent Events (SSE) nativo

| Critério | Socket.IO ✅ | SSE nativo |
|---|---|---|
| Casos de uso do produto (notificações de novo pagamento recebido, lembrete de aula em X minutos, atualização ao vivo do calendário quando outro admin edita) | Bidirecional — permite também que o cliente emita eventos (ex: "estou editando esta turma agora", presença colaborativa no calendário) | Apenas servidor → cliente; suficiente para notificações simples, mas não para eventos colaborativos |
| Reconexão automática e fallback | Reconexão automática nativa, fallback para long-polling se WebSocket for bloqueado (redes corporativas de escolas às vezes bloqueiam WS) | Reconexão automática do browser, mas sem fallback de transporte |
| Integração com NestJS | `@nestjs/websockets` com Gateway decorator, first-class support | Precisa implementar manualmente via `EventSource`/streaming de resposta HTTP |
| Salas/broadcast segmentado (ex: notificar só os instrutores de uma turma) | Suporte nativo a "rooms" — essencial para não notificar todo mundo de tudo | Precisaria de lógica própria de filtragem por conexão |

**✅ Escolha final: Socket.IO.**
**Por quê:** embora o produto não seja um chat, ele tem casos reais de tempo real com granularidade por grupo: notificar apenas os **instrutores de uma turma específica** sobre uma alteração de horário, atualizar o **calendário de agenda** ao vivo para quem está com a tela aberta quando outro admin move uma aula, e notificações de pagamento recebido para o financeiro. O suporte nativo a **"rooms"** do Socket.IO resolve exatamente esse broadcast segmentado, e o fallback automático para long-polling é relevante porque escolas às vezes operam atrás de redes/firewalls corporativos restritivos que podem bloquear WebSocket puro.

### 1.8 Autenticação: JWT (Access + Refresh Token) com RBAC

| Componente | Duração | Armazenamento | Propósito |
|---|---|---|---|
| **Access Token** | Curta (15 min) | Memória do app (store em memória no Next.js, nunca em `localStorage`) | Autoriza requisições à API, carrega claims `user_id` + `role` (`admin`, `instructor`, `student`, `guardian`) |
| **Refresh Token** | Longa (7 dias, renovável) | Cookie `HttpOnly` + `Secure` + `SameSite=Strict` (Next.js roda como app web único, sem necessidade de storage mobile dedicado) | Gera novos Access Tokens sem novo login |

**Por quê esse desenho:**
- ✅ Access Token curto reduz a janela de exposição em caso de vazamento (XSS).
- ✅ Refresh Token em Cookie `HttpOnly` é **imune a XSS** (JavaScript não consegue lê-lo) — importante porque este é um painel administrativo com acesso a dados sensíveis (financeiro, dados de menores de idade).
- ✅ Claim `role` no JWT permite que o **Guard de autorização** do NestJS decida acesso por rota sem consulta adicional ao banco a cada requisição.
- ❌ **Nunca** armazenar tokens em `localStorage`/`sessionStorage` — vulnerável a XSS, inaceitável dado que o sistema lida com dados de alunos menores de idade (LGPD).

### 1.9 Hospedagem e Deploy

| Camada | Opção Recomendada | Justificativa |
|---|---|---|
| **Back-end NestJS** | Railway ou Render | Deploy via Docker, Postgres gerenciado no mesmo painel (Railway), escala vertical simples adequada à carga moderada esperada |
| **Front-end Next.js** | Vercel | Integração nativa com Next.js (criador do framework), SSR/ISR sem configuração extra, preview deployments por PR |
| **Armazenamento de arquivos (fotos de alunos, materiais didáticos, partituras em PDF)** | Cloudflare R2 ou AWS S3 | Custo previsível, URLs assinadas para acesso controlado a documentos sensíveis |

---

## PARTE 2 - ARQUITETURA DO SISTEMA

### 2.1 Diagrama de Arquitetura (em texto/ASCII)

```
┌──────────────────────────────────────────────────────────────────────────┐
│                         CLIENTE (Next.js / React)                         │
│   ┌────────────────────┐   ┌────────────────────┐   ┌──────────────────┐ │
│   │  Painel Admin       │   │  Painel Instrutor   │   │ Portal Aluno/    │ │
│   │  (desktop, 1440px)  │   │  (desktop/tablet)    │   │ Responsável (PWA)│ │
│   └──────────┬──────────┘   └──────────┬───────────┘   └────────┬─────────┘ │
│              │                          │                        │           │
│              └──────────────────────────┴────────────────────────┘           │
│                                    │                                          │
│                     api_client.ts (Axios/Fetch)      socket_client.ts         │
│                     HTTPS + JWT Bearer                 WSS (Socket.IO)        │
└────────────────────────────────────┼────────────────────────┼────────────────┘
                                      │                        │
                                      ▼                        ▼
                     ┌─────────────────────────────────────────────────┐
                     │        API GATEWAY (NestJS + adapter Fastify)     │
                     │  Middlewares: Helmet, CORS, RateLimit             │
                     │  Guards: JwtAuthGuard, RolesGuard                 │
                     └───────────────────────┬─────────────────────────┘
                                              │
              ┌────────────────────────────────┼──────────────────────────────┐
              ▼                                ▼                              ▼
   ┌─────────────────────┐        ┌─────────────────────────┐    ┌─────────────────────┐
   │  Controllers REST    │        │  Gateway WebSocket        │    │  Jobs Agendados      │
   │  (alunos, turmas,    │        │  (Socket.IO — rooms por    │    │  (@nestjs/schedule:  │
   │   matrículas,        │        │   turma/usuário)           │    │   gerar cobranças     │
   │   pagamentos, ...)   │        │  notificações em tempo real │    │   mensais, lembretes  │
   └──────────┬───────────┘        └─────────────┬─────────────┘    │   de aula, marcar      │
              │                                   │                  │   inadimplência)       │
              └─────────────────┬─────────────────┘                  └──────────┬───────────┘
                                 ▼                                              │
                 ┌───────────────────────────────────────┐                     │
                 │       CAMADA DE SERVIÇOS (NestJS)        │◄────────────────┘
                 │  students · classes · enrollments ·      │
                 │  payments · schedule · notifications     │
                 └──────────────────┬─────────────────────────┘
                                      ▼
                 ┌───────────────────────────────────────┐
                 │    CAMADA DE ACESSO A DADOS (Prisma)     │
                 └───────┬───────────────────┬───────────────┘
                          ▼                   ▼
            ┌───────────────────────┐  ┌───────────────────────┐
            │   PostgreSQL            │  │   Redis                 │
            │   (dados relacionais,   │  │   (cache de listagens,  │
            │   fonte da verdade)     │  │   filas de jobs BullMQ, │
            │                         │  │   pub/sub p/ Socket.IO) │
            └───────────────────────┘  └───────────────────────┘

                       ┌───────────────────────┐
                       │   Cloudflare R2 / S3     │
                       │   (fotos de alunos,       │
                       │   materiais didáticos,    │
                       │   partituras PDF)          │
                       └───────────────────────┘
                                  ▲
                                  │  Upload via URL assinada
                                  │
                          App Next.js / API NestJS
```

**Papel do Socket.IO:** o `NotificationsGateway` mantém conexões autenticadas por usuário, organizadas em **rooms** (`user:<id>`, `class:<id>`, `role:admin`). Quando um pagamento é registrado, uma aula é remarcada, ou uma matrícula é criada, o serviço correspondente publica o evento no **Redis Pub/Sub**; o Gateway consome e retransmite apenas para as rooms relevantes — isso garante broadcast correto mesmo com **múltiplas instâncias da API** rodando atrás de um load balancer.

**Papel dos Jobs Agendados:** `@nestjs/schedule` roda tarefas cron dentro do próprio processo NestJS (ou em um processo `worker` dedicado usando **BullMQ** sobre Redis, para não bloquear a API): geração automática de cobrança mensal no dia configurado, envio de lembrete de aula (24h antes), marcação de matrícula como inadimplente após N dias de atraso.

### 2.2 Estrutura de Pastas COMPLETA

#### Front-end (Next.js)

```
music-school-admin-web/
├── app/                             # App Router do Next.js
│   ├── (auth)/                       # Grupo de rotas públicas
│   │   ├── login/page.tsx
│   │   └── forgot-password/page.tsx
│   ├── (dashboard)/                  # Grupo de rotas protegidas (layout com Sidebar)
│   │   ├── layout.tsx                 # Sidebar fixa 280px + Topbar + guarda de sessão
│   │   ├── dashboard/page.tsx         # Home/overview (KPIs, gráficos)
│   │   ├── students/                  # Módulo Alunos
│   │   │   ├── page.tsx                # Listagem
│   │   │   ├── [id]/page.tsx           # Perfil do aluno
│   │   │   └── new/page.tsx            # Wizard de novo aluno/matrícula
│   │   ├── instructors/               # Módulo Instrutores
│   │   ├── classes/                   # Módulo Turmas/Aulas
│   │   ├── enrollments/               # Módulo Matrículas
│   │   ├── schedule/                  # Agenda/Calendário
│   │   ├── payments/                  # Módulo Financeiro/Mensalidades
│   │   ├── materials/                 # Materiais didáticos
│   │   ├── assessments/               # Avaliações/Progresso
│   │   ├── events/                    # Recitais/Eventos
│   │   └── settings/                  # Configurações da escola/usuário
│   └── api/                          # Route handlers (proxy/BFF, se necessário)
├── components/
│   ├── ui/                           # Componentes base (shadcn/ui): Button, Input, Dialog...
│   ├── layout/                       # Sidebar, Topbar, Breadcrumbs
│   ├── data-table/                   # Tabela genérica (TanStack Table) reutilizada por todos os módulos
│   └── charts/                       # Componentes de gráfico (Recharts) para KPIs
├── features/                         # Lógica por domínio (hooks + tipos + mutations)
│   ├── students/
│   │   ├── api.ts                     # Funções de chamada à API (queries/mutations)
│   │   ├── hooks.ts                   # useStudents(), useCreateStudent(), etc (TanStack Query)
│   │   └── types.ts                   # Tipos TS espelhando os DTOs do back-end
│   ├── classes/
│   ├── enrollments/
│   ├── payments/
│   ├── schedule/
│   └── notifications/
├── lib/
│   ├── api-client.ts                  # Instância Axios/Fetch com interceptor de JWT + refresh
│   ├── socket-client.ts               # Conexão Socket.IO única do app
│   └── auth.ts                        # Helpers de sessão (ler claims do token, checar role)
├── stores/                            # Zustand — estado de UI global
│   ├── ui-store.ts                    # Sidebar aberta/fechada, tema
│   └── wizard-store.ts                # Estado do wizard multi-etapa de matrícula
├── styles/
│   └── globals.css                    # Tokens de design system (cores, tipografia) via CSS vars
├── public/
├── next.config.ts
├── package.json
└── tsconfig.json
```

| Pasta | Responsabilidade |
|---|---|
| `app/(auth)` | Rotas públicas — sem Sidebar, layout minimalista de autenticação. |
| `app/(dashboard)` | Rotas protegidas por sessão; o `layout.tsx` do grupo valida o token e redireciona para `/login` se ausente. |
| `components/ui/` | Componentes visuais puros e reutilizáveis, sem lógica de negócio (design system "Melodic Enterprise"). |
| `components/data-table/` | Tabela genérica parametrizável (colunas, filtros, paginação server-side) usada por Alunos, Turmas, Pagamentos, etc — evita reimplementar paginação em cada módulo. |
| `features/<domínio>/` | Toda a lógica de acesso a dados de um domínio: chamadas HTTP, hooks de query/mutation, tipos — a única camada que conhece os endpoints da API. |
| `lib/` | Infraestrutura transversal (cliente HTTP, WebSocket, sessão) — não conhece nenhum domínio específico. |
| `stores/` | Estado de UI compartilhado entre componentes que não vem do servidor. |

#### Back-end (NestJS)

```
music-school-admin-api/
├── src/
│   ├── main.ts                      # Bootstrap: Fastify adapter, Helmet, CORS, pipes globais
│   ├── app.module.ts                # Módulo raiz — importa todos os módulos de domínio
│   ├── common/                      # Código transversal
│   │   ├── guards/                   # JwtAuthGuard, RolesGuard
│   │   ├── decorators/                # @Roles(), @CurrentUser()
│   │   ├── filters/                   # ExceptionFilter global (formata erros padronizados)
│   │   ├── interceptors/              # LoggingInterceptor, TransformInterceptor
│   │   └── pipes/                     # ValidationPipe customizado
│   ├── modules/
│   │   ├── auth/                      # Login, refresh, recuperação de senha
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── strategies/             # JwtStrategy (Passport)
│   │   ├── users/                     # Usuários do sistema (admin/instrutor/aluno/responsável)
│   │   ├── students/                  # Alunos (dados cadastrais, responsável se menor)
│   │   ├── instructors/               # Instrutores (especialidades, disponibilidade)
│   │   ├── classes/                   # Turmas/Aulas (individual ou em grupo, instrumento)
│   │   ├── enrollments/               # Matrículas (vincula aluno ↔ turma)
│   │   ├── schedule/                  # Sessões de aula agendadas (recorrência, calendário)
│   │   ├── attendance/                # Registro de presença por sessão
│   │   ├── payments/                  # Mensalidades, cobranças, histórico de pagamento
│   │   ├── materials/                 # Materiais didáticos (upload, vínculo com turma)
│   │   ├── assessments/               # Avaliações/progresso do aluno
│   │   ├── events/                    # Recitais/eventos e inscrições
│   │   └── notifications/             # Gateway WebSocket + histórico de notificações
│   ├── jobs/                         # Tarefas agendadas (cron) e processors de fila (BullMQ)
│   │   ├── billing.job.ts             # Geração mensal de cobranças
│   │   ├── reminders.job.ts           # Lembretes de aula/pagamento
│   │   └── overdue.job.ts             # Marcação de inadimplência
│   ├── prisma/
│   │   ├── prisma.service.ts          # Cliente Prisma injetável
│   │   └── schema.prisma              # Schema único do banco (fonte de verdade)
│   └── config/                        # Validação de variáveis de ambiente (Joi/Zod)
├── prisma/
│   └── migrations/                    # Histórico de migrations versionadas
├── test/                              # Testes e2e (Supertest)
├── .env.example
├── Dockerfile
├── package.json
└── tsconfig.json
```

| Pasta | Responsabilidade |
|---|---|
| `common/guards/` | `JwtAuthGuard` valida o token em toda rota protegida; `RolesGuard` verifica se o `role` do usuário tem permissão para a rota (`@Roles('admin')`). |
| `common/filters/` | Captura exceções e as transforma em um formato de erro JSON padronizado em toda a API. |
| `modules/<domínio>/` | Cada módulo segue o padrão `Controller` (HTTP) → `Service` (regras de negócio) → `Prisma` (dados), isolado e testável independentemente. |
| `jobs/` | Processos assíncronos que não são disparados por requisição HTTP direta — cron jobs e workers de fila. |
| `prisma/schema.prisma` | Única fonte de verdade do schema — gera migrations e os tipos TypeScript do `PrismaClient`. |
| `config/` | Valida na inicialização que todas as variáveis de ambiente obrigatórias existem e têm o formato esperado — falha rápido em vez de quebrar em runtime. |

### 2.3 Modelagem do Banco de Dados

#### Diagrama Entidade-Relacionamento (descritivo)

```
users (admin/instructor/student/guardian) ──┬──< students (perfil, 1:1 com user quando aluno)
                                             │        │
                                             │        └──< guardians_students (N:N, aluno menor ↔ responsável)
                                             │
                                    instructors (perfil, 1:1 com user quando instrutor)
                                             │
                                             └──< classes >──┬──< enrollments >──── students
                                                              │            │
                                                              │            └──< payments
                                                              │
                                                              ├──< class_sessions >──< attendance >──── students
                                                              │
                                                              └──< materials

students ──< assessments (avaliação de progresso, vinculada a instructor + class)

events ──< event_registrations >──── students

notifications ──── users (recipient)
```

- `users` é a entidade de autenticação central; `students` e `instructors` guardam dados de perfil específicos e referenciam `users` (1:1) quando aquele papel tem login próprio — um aluno menor de idade pode não ter `user` próprio, apenas o `guardian`.
- `classes` (turmas) é o núcleo do agendamento: pode ser individual (1 aluno) ou em grupo (N alunos via `enrollments`), sempre vinculada a um `instructor` e um `instrument`.
- `class_sessions` são as ocorrências concretas de uma `class` no calendário (uma turma semanal recorrente gera várias sessões) — é sobre `class_sessions` que a `attendance` (presença) é registrada.
- `enrollments` é a tabela de junção N:N entre `students` e `classes`, e é a partir dela que `payments` (mensalidades) são geradas.
- `guardians_students` resolve o caso de alunos menores de idade, permitindo múltiplos responsáveis por aluno (ex: pai e mãe) e múltiplos alunos por responsável (irmãos).

#### Tabelas, campos e índices

**`users`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK, default `gen_random_uuid()` |
| email | VARCHAR(255) | UNIQUE, NOT NULL |
| password_hash | VARCHAR(255) | NOT NULL (argon2) |
| full_name | VARCHAR(150) | NOT NULL |
| role | VARCHAR(20) | NOT NULL (`admin`, `instructor`, `student`, `guardian`) |
| avatar_url | TEXT | NULL |
| is_active | BOOLEAN | DEFAULT true |
| created_at | TIMESTAMPTZ | DEFAULT now() |
| updated_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `UNIQUE(email)`, `INDEX(role)`.

**`students`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| user_id | UUID | FK → users.id, NULL (nulo se aluno menor sem login próprio) |
| full_name | VARCHAR(150) | NOT NULL |
| birth_date | DATE | NOT NULL |
| document_number | VARCHAR(30) | NULL (CPF, quando maior de idade) |
| phone | VARCHAR(20) | NULL |
| enrollment_status | VARCHAR(20) | NOT NULL DEFAULT 'active' (`active`, `inactive`, `suspended`) |
| notes | TEXT | NULL |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `INDEX(enrollment_status)`, `INDEX` em `full_name` com `pg_trgm` (busca por nome).

**`guardians_students`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| guardian_user_id | UUID | FK → users.id, NOT NULL |
| student_id | UUID | FK → students.id, NOT NULL |
| relationship | VARCHAR(30) | NULL (ex: "mãe", "pai", "responsável legal") |

Índices: `UNIQUE(guardian_user_id, student_id)`.

**`instructors`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| user_id | UUID | FK → users.id, UNIQUE, NOT NULL |
| specialties | JSONB | NOT NULL (array de instrumentos, ex: `["piano", "teoria musical"]`) |
| bio | TEXT | NULL |
| hourly_rate | NUMERIC(10,2) | NULL (repasse por hora, uso interno/financeiro) |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `UNIQUE(user_id)`.

**`instruments`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| name | VARCHAR(60) | UNIQUE, NOT NULL (ex: "Piano", "Violão", "Canto") |

**`classes`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| name | VARCHAR(120) | NOT NULL (ex: "Piano Intermediário — Turma B") |
| instructor_id | UUID | FK → instructors.id, NOT NULL |
| instrument_id | UUID | FK → instruments.id, NOT NULL |
| type | VARCHAR(10) | NOT NULL (`individual`, `group`) |
| capacity | SMALLINT | NOT NULL DEFAULT 1 (1 para individual, N para grupo) |
| weekday | SMALLINT | NOT NULL (0-6, dia recorrente) |
| start_time | TIME | NOT NULL |
| duration_minutes | SMALLINT | NOT NULL DEFAULT 50 |
| monthly_price | NUMERIC(10,2) | NOT NULL |
| status | VARCHAR(15) | NOT NULL DEFAULT 'active' (`active`, `archived`) |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `INDEX(instructor_id, weekday, start_time)` (checar conflito de agenda do instrutor), `INDEX(status)`.

**`enrollments`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| student_id | UUID | FK → students.id, NOT NULL |
| class_id | UUID | FK → classes.id, NOT NULL |
| status | VARCHAR(15) | NOT NULL DEFAULT 'active' (`active`, `cancelled`, `completed`) |
| started_at | DATE | NOT NULL |
| ended_at | DATE | NULL |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `UNIQUE(student_id, class_id, status)` parcial (`WHERE status = 'active'` — impede matrícula ativa duplicada), `INDEX(class_id)` (checar capacidade).

**`class_sessions`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| class_id | UUID | FK → classes.id, NOT NULL |
| session_date | DATE | NOT NULL |
| start_time | TIME | NOT NULL |
| duration_minutes | SMALLINT | NOT NULL |
| status | VARCHAR(15) | NOT NULL DEFAULT 'scheduled' (`scheduled`, `completed`, `cancelled`) |
| room | VARCHAR(50) | NULL |

Índices: `UNIQUE(class_id, session_date)`, `INDEX(session_date, start_time)` (renderizar calendário por período).

**`attendance`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| session_id | UUID | FK → class_sessions.id, NOT NULL |
| student_id | UUID | FK → students.id, NOT NULL |
| present | BOOLEAN | NOT NULL |
| notes | TEXT | NULL |

Índices: `UNIQUE(session_id, student_id)`.

**`payments`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| enrollment_id | UUID | FK → enrollments.id, NOT NULL |
| reference_month | DATE | NOT NULL (primeiro dia do mês referente) |
| amount | NUMERIC(10,2) | NOT NULL |
| due_date | DATE | NOT NULL |
| paid_at | TIMESTAMPTZ | NULL |
| status | VARCHAR(15) | NOT NULL DEFAULT 'pending' (`pending`, `paid`, `overdue`, `cancelled`) |
| payment_method | VARCHAR(20) | NULL (`pix`, `card`, `boleto`, `cash`) |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `UNIQUE(enrollment_id, reference_month)`, `INDEX(status, due_date)` (job de inadimplência e relatórios).

**`materials`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| class_id | UUID | FK → classes.id, NOT NULL |
| title | VARCHAR(150) | NOT NULL |
| file_url | TEXT | NOT NULL |
| uploaded_by | UUID | FK → users.id, NOT NULL |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `INDEX(class_id)`.

**`assessments`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| student_id | UUID | FK → students.id, NOT NULL |
| class_id | UUID | FK → classes.id, NOT NULL |
| instructor_id | UUID | FK → instructors.id, NOT NULL |
| assessment_date | DATE | NOT NULL |
| technical_score | SMALLINT | NULL (0-10) |
| theory_score | SMALLINT | NULL (0-10) |
| comments | TEXT | NULL |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `INDEX(student_id, assessment_date DESC)`.

**`events`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| title | VARCHAR(150) | NOT NULL (ex: "Recital de Fim de Ano") |
| description | TEXT | NULL |
| event_date | TIMESTAMPTZ | NOT NULL |
| location | VARCHAR(255) | NULL |
| capacity | SMALLINT | NULL |
| created_at | TIMESTAMPTZ | DEFAULT now() |

**`event_registrations`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| event_id | UUID | FK → events.id, NOT NULL |
| student_id | UUID | FK → students.id, NOT NULL |
| registered_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `UNIQUE(event_id, student_id)`.

**`notifications`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| recipient_id | UUID | FK → users.id, NOT NULL |
| type | VARCHAR(30) | NOT NULL (`payment_received`, `class_rescheduled`, `overdue_alert`, `new_enrollment`) |
| payload | JSONB | NOT NULL |
| read_at | TIMESTAMPTZ | NULL |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `INDEX(recipient_id, created_at DESC)`, `INDEX(recipient_id, read_at)`.

#### Exemplo de Schema SQL

```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin','instructor','student','guardian')),
    avatar_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_users_role ON users(role);

CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    full_name VARCHAR(150) NOT NULL,
    birth_date DATE NOT NULL,
    document_number VARCHAR(30),
    phone VARCHAR(20),
    enrollment_status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (enrollment_status IN ('active','inactive','suspended')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_students_status ON students(enrollment_status);
CREATE INDEX idx_students_name_trgm ON students USING gin (full_name gin_trgm_ops);

CREATE TABLE guardians_students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    guardian_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    relationship VARCHAR(30),
    UNIQUE(guardian_user_id, student_id)
);

CREATE TABLE instructors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    specialties JSONB NOT NULL DEFAULT '[]',
    bio TEXT,
    hourly_rate NUMERIC(10,2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE instruments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(60) UNIQUE NOT NULL
);

CREATE TABLE classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL,
    instructor_id UUID NOT NULL REFERENCES instructors(id) ON DELETE RESTRICT,
    instrument_id UUID NOT NULL REFERENCES instruments(id) ON DELETE RESTRICT,
    type VARCHAR(10) NOT NULL CHECK (type IN ('individual','group')),
    capacity SMALLINT NOT NULL DEFAULT 1,
    weekday SMALLINT NOT NULL CHECK (weekday BETWEEN 0 AND 6),
    start_time TIME NOT NULL,
    duration_minutes SMALLINT NOT NULL DEFAULT 50,
    monthly_price NUMERIC(10,2) NOT NULL,
    status VARCHAR(15) NOT NULL DEFAULT 'active' CHECK (status IN ('active','archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_classes_instructor_schedule ON classes(instructor_id, weekday, start_time);
CREATE INDEX idx_classes_status ON classes(status);

CREATE TABLE enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    status VARCHAR(15) NOT NULL DEFAULT 'active' CHECK (status IN ('active','cancelled','completed')),
    started_at DATE NOT NULL,
    ended_at DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX idx_enrollments_active_unique ON enrollments(student_id, class_id)
    WHERE status = 'active';
CREATE INDEX idx_enrollments_class ON enrollments(class_id);

CREATE TABLE class_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    session_date DATE NOT NULL,
    start_time TIME NOT NULL,
    duration_minutes SMALLINT NOT NULL,
    status VARCHAR(15) NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','completed','cancelled')),
    room VARCHAR(50),
    UNIQUE(class_id, session_date)
);
CREATE INDEX idx_sessions_date ON class_sessions(session_date, start_time);

CREATE TABLE attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES class_sessions(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    present BOOLEAN NOT NULL,
    notes TEXT,
    UNIQUE(session_id, student_id)
);

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    enrollment_id UUID NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
    reference_month DATE NOT NULL,
    amount NUMERIC(10,2) NOT NULL,
    due_date DATE NOT NULL,
    paid_at TIMESTAMPTZ,
    status VARCHAR(15) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','overdue','cancelled')),
    payment_method VARCHAR(20),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(enrollment_id, reference_month)
);
CREATE INDEX idx_payments_status_due ON payments(status, due_date);

CREATE TABLE materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    file_url TEXT NOT NULL,
    uploaded_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_materials_class ON materials(class_id);

CREATE TABLE assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    instructor_id UUID NOT NULL REFERENCES instructors(id),
    assessment_date DATE NOT NULL,
    technical_score SMALLINT CHECK (technical_score BETWEEN 0 AND 10),
    theory_score SMALLINT CHECK (theory_score BETWEEN 0 AND 10),
    comments TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_assessments_student_date ON assessments(student_id, assessment_date DESC);

CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(150) NOT NULL,
    description TEXT,
    event_date TIMESTAMPTZ NOT NULL,
    location VARCHAR(255),
    capacity SMALLINT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE event_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    registered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(event_id, student_id)
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(30) NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}',
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notifications_recipient_created ON notifications(recipient_id, created_at DESC);
CREATE INDEX idx_notifications_unread ON notifications(recipient_id, read_at);
```

### 2.4 Endpoints da API (REST + Tempo Real)

> Convenção: todas as rotas protegidas exigem `Authorization: Bearer <access_token>`. Respostas de erro seguem o formato:
> ```json
> { "error": { "code": "VALIDATION_ERROR", "message": "descrição legível" } }
> ```
> Papéis: `admin` (acesso total), `instructor` (suas turmas/alunos/avaliações), `student`/`guardian` (dados próprios/do dependente, somente leitura na maioria dos recursos).

#### Auth

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| POST | `/api/v1/auth/login` | - | `{ "email", "password" }` | `200` `{ "access_token", "user" }` + Set-Cookie refresh_token | `401` (credenciais inválidas) |
| POST | `/api/v1/auth/refresh` | Cookie `refresh_token` | - | `200` `{ "access_token" }` | `401` |
| POST | `/api/v1/auth/logout` | Bearer | - | `204` | `401` |
| POST | `/api/v1/auth/forgot-password` | - | `{ "email" }` | `200` `{ "message" }` | `400` |
| POST | `/api/v1/auth/reset-password` | - | `{ "token", "new_password" }` | `200` | `400` (token inválido/expirado) |

#### Users

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| GET | `/api/v1/users` | Bearer (admin) | - | `200` `{ "users": [...], "total" }` | `403` |
| POST | `/api/v1/users` | Bearer (admin) | `{ "email", "full_name", "role", "password" }` | `201` `{ "user": {...} }` | `400`, `403`, `409` |
| PATCH | `/api/v1/users/me` | Bearer | `{ "full_name", "avatar_url" }` | `200` `{ "user": {...} }` | `400`, `401` |
| PATCH | `/api/v1/users/:id/deactivate` | Bearer (admin) | - | `200` | `403`, `404` |

#### Students (Alunos)

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| GET | `/api/v1/students?page=&search=&status=` | Bearer (admin, instructor) | - | `200` `{ "students": [...], "total", "page" }` | `401` |
| POST | `/api/v1/students` | Bearer (admin) | `{ "full_name", "birth_date", "document_number", "guardians": [...] }` | `201` `{ "student": {...} }` | `400`, `403` |
| GET | `/api/v1/students/:id` | Bearer | - | `200` `{ "student": {...}, "enrollments": [...] }` | `403` (fora do escopo), `404` |
| PATCH | `/api/v1/students/:id` | Bearer (admin) | `{ "full_name", "phone", "notes", ... }` | `200` `{ "student": {...} }` | `400`, `403`, `404` |
| DELETE | `/api/v1/students/:id` | Bearer (admin) | - | `204` (soft delete → `enrollment_status = inactive`) | `403`, `404` |

#### Instructors (Instrutores)

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| GET | `/api/v1/instructors` | Bearer | - | `200` `{ "instructors": [...] }` | `401` |
| POST | `/api/v1/instructors` | Bearer (admin) | `{ "user_id" \| "email"+"full_name", "specialties": [], "hourly_rate" }` | `201` `{ "instructor": {...} }` | `400`, `403` |
| GET | `/api/v1/instructors/:id` | Bearer | - | `200` `{ "instructor": {...}, "classes": [...] }` | `404` |
| PATCH | `/api/v1/instructors/:id` | Bearer (admin) | `{ "specialties", "bio", "hourly_rate" }` | `200` | `400`, `403`, `404` |
| GET | `/api/v1/instructors/:id/availability?date=` | Bearer | - | `200` `{ "busy_slots": [...] }` | `404` |

#### Classes (Turmas)

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| GET | `/api/v1/classes?instrument=&instructor_id=&status=` | Bearer | - | `200` `{ "classes": [...], "total" }` | `401` |
| POST | `/api/v1/classes` | Bearer (admin) | `{ "name", "instructor_id", "instrument_id", "type", "capacity", "weekday", "start_time", "duration_minutes", "monthly_price" }` | `201` `{ "class": {...} }` | `400` (conflito de agenda do instrutor), `403` |
| GET | `/api/v1/classes/:id` | Bearer | - | `200` `{ "class": {...}, "enrolled_count" }` | `404` |
| PATCH | `/api/v1/classes/:id` | Bearer (admin) | `{ "name", "start_time", "status", ... }` | `200` | `400`, `403`, `404` |
| DELETE | `/api/v1/classes/:id` | Bearer (admin) | - | `204` (arquiva, não deleta se houver histórico) | `403`, `404`, `409` (matrículas ativas) |

#### Enrollments (Matrículas)

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| GET | `/api/v1/enrollments?student_id=&class_id=&status=` | Bearer | - | `200` `{ "enrollments": [...] }` | `401` |
| POST | `/api/v1/enrollments` | Bearer (admin) | `{ "student_id", "class_id", "started_at" }` | `201` `{ "enrollment": {...} }` (gera 1ª cobrança automaticamente) | `400`, `403`, `409` (turma lotada ou já matriculado) |
| PATCH | `/api/v1/enrollments/:id/cancel` | Bearer (admin) | `{ "ended_at", "reason" }` | `200` | `403`, `404` |

#### Schedule / Class Sessions (Agenda)

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| GET | `/api/v1/schedule?from=&to=&instructor_id=` | Bearer | - | `200` `{ "sessions": [...] }` (formato compatível com calendário) | `401` |
| POST | `/api/v1/schedule/sessions/:id/reschedule` | Bearer (admin, instructor) | `{ "session_date", "start_time", "room" }` | `200` `{ "session": {...} }` (emite evento WS `class_rescheduled`) | `400`, `403`, `404` |
| POST | `/api/v1/schedule/sessions/:id/cancel` | Bearer (admin, instructor) | `{ "reason" }` | `200` | `403`, `404` |
| POST | `/api/v1/schedule/sessions/:id/attendance` | Bearer (instructor) | `{ "records": [{ "student_id", "present", "notes" }] }` | `200` `{ "attendance": [...] }` | `400`, `403`, `404` |

#### Payments (Financeiro/Mensalidades)

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| GET | `/api/v1/payments?status=&student_id=&reference_month=` | Bearer | - | `200` `{ "payments": [...], "total_amount" }` | `401` |
| GET | `/api/v1/payments/:id` | Bearer | - | `200` `{ "payment": {...} }` | `403`, `404` |
| PATCH | `/api/v1/payments/:id/mark-paid` | Bearer (admin) | `{ "payment_method", "paid_at" }` | `200` `{ "payment": {...} }` (emite evento WS `payment_received`) | `400`, `403`, `404` |
| GET | `/api/v1/payments/reports/overdue` | Bearer (admin) | - | `200` `{ "overdue": [...], "total_amount" }` | `403` |
| GET | `/api/v1/payments/reports/revenue?from=&to=` | Bearer (admin) | - | `200` `{ "by_month": [...], "by_instrument": [...] }` | `403` |

#### Materials (Materiais Didáticos)

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| GET | `/api/v1/classes/:classId/materials` | Bearer | - | `200` `{ "materials": [...] }` | `403`, `404` |
| POST | `/api/v1/classes/:classId/materials` | Bearer (admin, instructor) | `multipart/form-data { file, title }` | `201` `{ "material": {...} }` | `400`, `403` |
| DELETE | `/api/v1/materials/:id` | Bearer (admin, instructor) | - | `204` | `403`, `404` |

#### Assessments (Avaliações/Progresso)

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| GET | `/api/v1/students/:studentId/assessments` | Bearer | - | `200` `{ "assessments": [...] }` | `403`, `404` |
| POST | `/api/v1/assessments` | Bearer (instructor) | `{ "student_id", "class_id", "assessment_date", "technical_score", "theory_score", "comments" }` | `201` `{ "assessment": {...} }` | `400`, `403` |

#### Events (Recitais/Eventos)

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| GET | `/api/v1/events` | Bearer | - | `200` `{ "events": [...] }` | `401` |
| POST | `/api/v1/events` | Bearer (admin) | `{ "title", "description", "event_date", "location", "capacity" }` | `201` `{ "event": {...} }` | `400`, `403` |
| POST | `/api/v1/events/:id/register` | Bearer | `{ "student_id" }` | `201` `{ "registration": {...} }` | `400`, `404`, `409` (lotado) |

#### Notifications

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| GET | `/api/v1/notifications` | Bearer | - | `200` `{ "notifications": [...] }` | `401` |
| PATCH | `/api/v1/notifications/read` | Bearer | `{ "ids": [] }` | `204` | `401` |

#### WebSocket — `wss://api.exemplo.com/ws?token=<access_token>` (Socket.IO)

| Evento | Direção | Payload |
|---|---|---|
| `payment_received` | Server → Client (room `role:admin`) | `{ "payment_id", "student_name", "amount" }` |
| `class_rescheduled` | Server → Client (room `class:<id>`) | `{ "session_id", "class_id", "new_date", "new_time" }` |
| `overdue_alert` | Server → Client (room `role:admin`) | `{ "payment_id", "student_name", "days_overdue" }` |
| `new_enrollment` | Server → Client (room `role:admin`) | `{ "enrollment_id", "student_name", "class_name" }` |

### 2.5 Fluxos de Autenticação e Autorização

**Cadastro de usuário** (feito apenas por um `admin`, não é auto-cadastro público — é um sistema administrativo interno):
1. Admin envia `POST /users` com email, nome, `role` desejado.
2. Servidor gera senha temporária (ou aceita senha definida pelo admin), aplica hash (`argon2`).
3. Envia e-mail de boas-vindas com link de definição de senha (`reset-password` reaproveitado).

**Login:**
1. Cliente envia `POST /auth/login` com email/senha.
2. Servidor valida com `argon2.verify`.
3. Gera **Access Token** (JWT, exp 15 min, claims: `sub` (user_id), `role`, `exp`) e **Refresh Token** (armazenado com hash em tabela `refresh_tokens`, exp 7 dias, permite revogação/logout de todos os dispositivos).
4. Access Token retorna no corpo; Refresh Token é setado como Cookie `HttpOnly; Secure; SameSite=Strict`.

**Renovação (Refresh):**
1. Quando o Access Token expira (interceptor Axios detecta `401`), o front chama `POST /auth/refresh` (cookie enviado automaticamente pelo browser).
2. Servidor valida o Refresh Token contra o hash armazenado, emite novo Access Token.
3. Se inválido/expirado/revogado, força novo login.

**Guard de autorização (NestJS):**
```typescript
// common/guards/roles.guard.ts — ilustrativo, não é implementação completa
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<string[]>('roles', context.getHandler());
    if (!requiredRoles) return true;

    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.includes(user.role);
  }
}

// Uso em um controller:
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Post()
createClass(@Body() dto: CreateClassDto) { /* ... */ }
```
Esse par de Guards é aplicado globalmente via `APP_GUARD` no `app.module.ts`, exceto nas rotas de `auth` marcadas com `@Public()`.

**Regras de autorização por escopo (além do papel):** um `instructor` só pode ler/editar dados de **suas próprias** turmas e alunos matriculados nelas (verificado no `Service`, não apenas no `Guard` de papel); um `guardian` só acessa dados dos alunos vinculados a ele via `guardians_students`. Essa verificação de "propriedade do recurso" é feita na camada de serviço, comparando `user.sub` com os relacionamentos do registro solicitado.

---

## PARTE 3 - BOAS PRÁTICAS E DIRETRIZES

### 3.1 Padrões de Código

- **Back-end (NestJS/TypeScript)**: seguir `eslint` + `prettier` com a config recomendada do NestJS. Classes em `PascalCase` (`StudentsService`), arquivos em `kebab-case.type.ts` (`students.service.ts`, `create-student.dto.ts`). DTOs de entrada sempre validados com `class-validator` (`@IsUUID()`, `@IsDateString()`); nunca confiar em `body` bruto sem `ValidationPipe`.
- **Front-end (Next.js/React)**: componentes em `PascalCase.tsx`, hooks em `useCamelCase.ts`. Componentes de servidor (Server Components) por padrão; `"use client"` apenas onde há interatividade/estado. Formulários usando `React Hook Form` + `zodResolver` para validação compartilhada com os schemas de DTO.
- **Commits**: [Conventional Commits](https://www.conventionalcommits.org/) — `feat:`, `fix:`, `chore:`, `refactor:`, `test:`, `docs:`.
- **Linters**: `eslint` + `@typescript-eslint` em ambos os projetos; `prettier` compartilhando a mesma config (`.prettierrc` na raiz do monorepo, se optar por monorepo).

### 3.2 Segurança

- ✅ Validação de input: `class-validator`/DTOs no back-end; `zod` + `React Hook Form` no front — o mesmo schema Zod pode, idealmente, ser espelhado/reexportado para ambas as camadas.
- ✅ Proteção contra SQL Injection: uso exclusivo do Prisma Client (queries sempre parametrizadas) — **nunca** usar `$queryRawUnsafe` com input do usuário.
- ✅ Rate Limiting: `@nestjs/throttler` configurado para, por exemplo, 100 req/min por IP nas rotas gerais e um limite mais agressivo (5 req/min) em `/auth/login` para mitigar força bruta.
- ✅ CORS: configurado apenas para o domínio do front-end em produção (nunca `origin: '*'`).
- ✅ Upload seguro (materiais didáticos, avatares): validar `mimetype` real (não confiar na extensão), limite de tamanho (ex: 20MB para PDFs de partitura), URLs assinadas de curta duração para download de documentos sensíveis.
- ✅ **LGPD**: o sistema armazena dados de menores de idade — aplicar princípio de minimização (só coletar o necessário), logs de acesso a dados sensíveis, e permitir exportação/exclusão de dados de um aluno a pedido do responsável.
- ❌ Nunca logar senhas, tokens, ou dados de pagamento em texto plano, mesmo em desenvolvimento.

### 3.3 Performance

- **Cache com Redis**: listagens frequentemente acessadas e pouco voláteis (lista de instrumentos, especialidades), contadores de vagas por turma (invalidado a cada nova matrícula/cancelamento), sessões de refresh token revogáveis.
- **Otimização de queries**: índices compostos (ver seção 2.3), usar `include`/`select` do Prisma de forma deliberada para evitar N+1 (ex: carregar `enrollments` já com `student` e `class` em uma única query), paginação **sempre** via `skip`/`take` ou cursor nas listagens (nunca retornar tabela inteira).
- **Front-end**: `React Server Components` para reduzir JS enviado ao cliente em telas majoritariamente de leitura (relatórios); `TanStack Query` com `staleTime` ajustado por tipo de dado (ex: lista de instrutores muda pouco, cache mais longo; agenda do dia muda mais, cache curto); virtualização de listas longas (`@tanstack/react-virtual`) na grade de alunos/pagamentos quando a paginação não for suficiente.
- **Back-end**: jobs pesados (geração em lote de cobranças mensais, envio de e-mails/notificações) sempre via fila (**BullMQ**) e nunca de forma síncrona dentro da requisição HTTP.

### 3.4 Testes

- **Back-end**: testes unitários com `Jest` (padrão do NestJS, já incluído no boilerplate) para `Services`; testes de integração/e2e com `Supertest` contra um banco de teste (Postgres efêmero via `testcontainers` ou banco Docker dedicado a testes).
- **Front-end**: testes unitários de hooks/utilitários com `Vitest`; testes de componente com `React Testing Library`; testes E2E de fluxos críticos (login, criar matrícula, registrar pagamento) com `Playwright`.
- **Mocks**: `jest.mock()`/`ts-mockito` no back-end para isolar `Services` de suas dependências (Prisma, filas); `msw` (Mock Service Worker) no front-end para simular respostas da API em testes de componente.

### 3.5 DevOps e Deploy

**Dockerfile multi-stage (NestJS) — ilustrativo:**
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
EXPOSE 3000
CMD ["node", "dist/main.js"]
```

**docker-compose.yml (ambiente local) — ilustrativo:**
```yaml
services:
  api:
    build: .
    ports: ["3000:3000"]
    env_file: .env
    depends_on: [postgres, redis]
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: music_school_admin
      POSTGRES_PASSWORD: postgres
    ports: ["5432:5432"]
    volumes: ["pgdata:/var/lib/postgresql/data"]
  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
volumes:
  pgdata:
```

**CI/CD (GitHub Actions) — ilustrativo:**
```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - run: npx prisma generate
      - run: npm run lint
      - run: npm run test
      - run: npm run test:e2e
  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - run: echo "Deploy para Railway/Render via CLI ou webhook"
```

**Variáveis de ambiente necessárias:**

| Variável | Descrição |
|---|---|
| `DATABASE_URL` | String de conexão PostgreSQL |
| `REDIS_URL` | String de conexão Redis |
| `JWT_ACCESS_SECRET` | Chave de assinatura do Access Token |
| `JWT_REFRESH_SECRET` | Chave de assinatura do Refresh Token |
| `S3_BUCKET` / `S3_ACCESS_KEY` / `S3_SECRET_KEY` | Credenciais de armazenamento de arquivos (R2/S3) |
| `SMTP_HOST` / `SMTP_USER` / `SMTP_PASSWORD` | Envio de e-mails transacionais (boas-vindas, lembretes) |
| `ALLOWED_ORIGINS` | Lista de origens permitidas para CORS |
| `PORT` | Porta do servidor HTTP |

---

## PARTE 4 - ROTEIRO DE DESENVOLVIMENTO (PASSO A PASSO)

> Cada Sprint dura 7 dias. ✅ = critério de aceite obrigatório para considerar o sprint concluído.

### Sprint 0 — Configuração do Ambiente
- **Arquivos criados**: `package.json` (API e Web), `Dockerfile`, `docker-compose.yml`, `.env.example`, `prisma/schema.prisma` inicial, projeto Next.js (`create-next-app`), `.github/workflows/ci.yml`.
- **Dependências**: NestJS (`@nestjs/core`, `@nestjs/platform-fastify`, `prisma`), Next.js (`react`, `@tanstack/react-query`, `zustand`, `tailwindcss`).
- **Critérios de aceite**: ✅ `docker-compose up` sobe Postgres+Redis+API; ✅ `npm run dev` do front exibe página padrão; ✅ CI roda lint e testes sem erros.

### Sprint 1 — Modelagem do BD + CRUD de Usuários/Autenticação (Back-end)
- **Arquivos**: `prisma/schema.prisma` (users, students, instructors), `modules/auth/*`, `modules/users/*`.
- **Dependências**: `@nestjs/jwt`, `@nestjs/passport`, `passport-jwt`, `argon2`.
- **Critérios de aceite**: ✅ Migration cria tabelas base; ✅ login retorna tokens válidos; ✅ rota protegida retorna `401` sem token.

### Sprint 2 — Design System + Layout Base + Login no Front-end
- **Arquivos**: `styles/globals.css` (tokens "Melodic Enterprise"), `components/ui/*` (shadcn/ui configurado), `app/(auth)/login`, `app/(dashboard)/layout.tsx` (Sidebar 280px).
- **Dependências**: `shadcn/ui`, `tailwindcss`, `lucide-react` (ícones), fontes Google (EB Garamond, Inter).
- **Critérios de aceite**: ✅ Login funcional integrado à API; ✅ Sidebar/Topbar renderizam conforme design system; ✅ sessão persiste (refresh automático).

### Sprint 3 — Módulo Alunos (CRUD completo, back + front)
- **Arquivos**: `modules/students/*`, `features/students/*`, `app/(dashboard)/students/*`, `components/data-table/*`.
- **Critérios de aceite**: ✅ Listagem paginada/filtrável de alunos; ✅ criação/edição de aluno com wizard (dados + responsável se menor); ✅ perfil do aluno exibe dados cadastrais.

### Sprint 4 — Módulo Instrutores + Turmas (Classes)
- **Arquivos**: `modules/instructors/*`, `modules/classes/*`, `app/(dashboard)/instructors/*`, `app/(dashboard)/classes/*`.
- **Critérios de aceite**: ✅ Cadastro de instrutor com especialidades; ✅ criação de turma valida conflito de horário do instrutor; ✅ listagem de turmas com ocupação (X/Y vagas).

### Sprint 5 — Matrículas + Agenda/Calendário
- **Arquivos**: `modules/enrollments/*`, `modules/schedule/*`, `app/(dashboard)/enrollments/*`, `app/(dashboard)/schedule/*` (FullCalendar/React Big Calendar).
- **Dependências**: `react-big-calendar` ou `@fullcalendar/react`.
- **Critérios de aceite**: ✅ Matricular aluno em turma respeita capacidade; ✅ calendário exibe sessões geradas a partir da recorrência da turma; ✅ reagendamento de sessão funciona ponta a ponta.

### Sprint 6 — Financeiro (Pagamentos) + Jobs Agendados
- **Arquivos**: `modules/payments/*`, `jobs/billing.job.ts`, `jobs/overdue.job.ts`, `app/(dashboard)/payments/*`.
- **Dependências**: `@nestjs/schedule`, `bullmq`.
- **Critérios de aceite**: ✅ Job mensal gera cobranças para matrículas ativas; ✅ marcar pagamento como pago atualiza status; ✅ relatório de inadimplência lista pagamentos vencidos.

### Sprint 7 — Presença, Materiais Didáticos e Avaliações
- **Arquivos**: `modules/attendance` (dentro de schedule), `modules/materials/*`, `modules/assessments/*`, telas correspondentes no front (`app/(dashboard)/materials`, `app/(dashboard)/assessments`).
- **Dependências**: cliente S3/R2 (`@aws-sdk/client-s3`) para upload de materiais.
- **Critérios de aceite**: ✅ Instrutor registra presença por sessão; ✅ upload de material vinculado à turma funciona; ✅ avaliação de progresso salva notas técnica/teórica.

### Sprint 8 — Notificações em Tempo Real + Eventos/Recitais
- **Arquivos**: `modules/notifications/*` (Gateway Socket.IO), `modules/events/*`, `lib/socket-client.ts`, `app/(dashboard)/events/*`.
- **Dependências**: `socket.io`, `socket.io-client`.
- **Critérios de aceite**: ✅ Pagamento recebido dispara notificação em tempo real para admins conectados; ✅ reagendamento de aula notifica instrutor/alunos da turma; ✅ inscrição em evento/recital funciona com controle de capacidade.

### Sprint 9 — Portal do Aluno/Responsável (versão reduzida) + Dashboard de KPIs
- **Arquivos**: `app/(dashboard)/dashboard/page.tsx` (gráficos com Recharts: receita mensal, ocupação de turmas, inadimplência), permissões de escopo (`guardian`/`student` só veem seus próprios dados).
- **Critérios de aceite**: ✅ Dashboard exibe KPIs principais com dados reais; ✅ usuário `guardian` vê apenas os alunos vinculados a ele; ✅ Guards de escopo testados (tentar acessar aluno de outro responsável retorna `403`).

### Sprint 10 — Testes E2E, Polimento, Deploy e Documentação Final
- **Arquivos**: suíte `Playwright` cobrindo fluxos críticos (login, matrícula completa, pagamento, reagendamento), ajustes finos de responsividade/acessibilidade, `README.md` de deploy.
- **Critérios de aceite**: ✅ Deploy do back-end em produção (Railway/Render); ✅ deploy do front-end na Vercel; ✅ testes E2E cobrindo os fluxos críticos passam no CI; ✅ checklist de LGPD revisado.

---

## PARTE 5 - PROMPT PARA GOOGLE STITCH (UI/UX)

> Copie o bloco abaixo integralmente para o Google Stitch para gerar/expandir as telas do Music School Admin Dashboard, mantendo consistência com o design system "Melodic Enterprise" já iniciado no projeto (link: https://stitch.withgoogle.com/projects/7177640488207648010).

```
Crie o design completo de um dashboard administrativo desktop-first (com adaptação responsiva para tablet, e versões mobile simplificadas para os papéis de Instrutor e Aluno/Responsável) chamado "Music School Admin Dashboard" — um sistema de gestão para escola de música (conservatório/escola de instrumentos), com estética "clássica-moderna": autoridade, prestígio e sofisticação de conservatório, combinada com a clareza funcional de um dashboard SaaS moderno.

IDENTIDADE VISUAL — Design System "Melodic Enterprise"
- Paleta de cores:
  - Primária (Deep Indigo): #170338, container/hover #2d1b4e — usada em sidebar, cabeçalhos, botões primários, ícones de destaque.
  - Secundária (Gold/Amber, para CTAs e destaques premium): #735c00, container #fed65b — usada em botões de ação principal (ex: "Nova Matrícula", "Registrar Pagamento"), badges de status "pago"/"confirmado", elementos de prestígio (medalhas de progresso, destaques de recital).
  - Fundo (light mode): #f8f9fa · Fundo de cards: #ffffff.
  - Texto principal: #1a1a1a · Texto secundário: #6b6b6b.
  - Estados: Sucesso #2e7d32 (pago, presente, ativo) · Alerta #b45309 (pendente, aguardando) · Erro #c62828 (atrasado, cancelado, ausente).
- Tipografia:
  - Títulos e headings: Google Font "EB Garamond", pesos 500/600 — usar em `<h1>`/`<h2>` de páginas, nomes de seções, títulos de card, logotipo textual "Music School Admin".
  - Corpo, labels, dados de tabela, botões: Google Font "Inter", pesos 400/500/600.
- Layout base:
  - Sidebar fixa de 280px de largura, fundo Deep Indigo (#170338), com logo no topo, itens de navegação em Inter 500 com ícones (Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações), item ativo destacado com fundo #2d1b4e e borda esquerda dourada (#fed65b).
  - Container de conteúdo com largura máxima de 1440px, centralizado, padding lateral de 32px.
  - Topbar fixa acima do conteúdo: breadcrumb à esquerda, busca global centralizada, avatar do usuário + sino de notificações à direita.
  - Cantos arredondados: 16px em cards e painéis, 8px em botões/inputs/badges.
  - Espaçamento base: grid de 8px (paddings/margins múltiplos de 8).
  - Sombra sutil em cards (`0 1px 3px rgba(23,3,56,0.08)`), sem sombras pesadas — visual "clean enterprise".

TELAS OBRIGATÓRIAS

1. LOGIN
   - Painel dividido: metade esquerda com ilustração/textura relacionada a música (partitura estilizada, instrumentos em silhueta, tons dourado sobre indigo), metade direita com formulário (logo, campo Email, campo Senha, botão "Entrar" em dourado sólido, link "Esqueci minha senha").

2. DASHBOARD (Home/Overview) — visão do Admin
   - Linha de KPI cards no topo (4 cards): Total de Alunos Ativos, Receita do Mês, Taxa de Inadimplência, Turmas Ativas — cada card com ícone, valor grande em EB Garamond, variação percentual (seta verde/vermelha).
   - Gráfico de linha "Receita nos últimos 12 meses" (área principal, 2/3 da largura).
   - Card lateral "Próximas Aulas de Hoje" (lista compacta com horário + turma + instrutor).
   - Seção "Pagamentos Pendentes" (tabela resumida, 5 primeiros, com link "ver todos").
   - Seção "Atividade Recente" (feed de eventos: nova matrícula, pagamento recebido, aula reagendada).

3. LISTAGEM DE ALUNOS
   - Barra de filtros superior (busca por nome, filtro por status, filtro por instrumento), botão dourado "+ Novo Aluno" à direita.
   - Tabela densa: Avatar+Nome, Instrumento(s), Turma(s), Status (badge colorido), Responsável (se menor), Última Aula, ações (ver/editar/inativar).
   - Paginação no rodapé.

4. WIZARD DE NOVA MATRÍCULA (multi-etapa)
   - Indicador de progresso horizontal no topo (steps: 1. Dados do Aluno → 2. Responsável [se menor] → 3. Escolher Turma → 4. Confirmar Pagamento).
   - Cada etapa em card centralizado (máx. 720px), botões "Voltar"/"Continuar" fixos no rodapé do card, botão final "Confirmar Matrícula" em dourado.
   - Etapa 3 mostra grade de turmas disponíveis com vagas, horário, instrutor e preço mensal em cards selecionáveis.

5. PERFIL DO ALUNO
   - Header com avatar grande, nome, badges de status e instrumento(s), botões "Editar" e "Nova Avaliação".
   - Abas: Visão Geral (dados cadastrais + responsável), Matrículas/Turmas, Frequência (histórico de presença em lista/heatmap), Pagamentos (histórico), Avaliações (linha do tempo de progresso com notas).

6. LISTAGEM DE TURMAS (Classes)
   - Toggle de visualização Grade/Lista. Cards de turma: nome, instrumento (ícone), instrutor (avatar+nome), horário recorrente, ocupação "8/10 vagas" (barra de progresso dourada), preço mensal, badge de status.
   - Botão "+ Nova Turma" abre modal/wizard (instrumento, instrutor, tipo individual/grupo, capacidade, horário recorrente, preço).

7. AGENDA/CALENDÁRIO
   - Visualização de calendário semanal (estilo Google Calendar), colunas por dia, blocos coloridos por instrumento, filtro por instrutor no topo.
   - Clique em um bloco abre painel lateral (drawer) com detalhes da sessão: turma, alunos matriculados, botões "Registrar Presença", "Reagendar", "Cancelar".
   - Tela de "Registrar Presença": lista de alunos da turma com toggle Presente/Ausente e campo de observação.

8. FINANCEIRO / PAGAMENTOS
   - KPI cards no topo: Total a Receber, Recebido no Mês, Inadimplência Total.
   - Tabela de cobranças: Aluno, Turma, Mês de Referência, Valor, Vencimento, Status (badge: Pendente/Pago/Atrasado), ação "Marcar como Pago" (abre modal com método de pagamento).
   - Aba de Relatórios: gráfico de receita por instrumento (barras), gráfico de inadimplência ao longo do tempo.

9. MATERIAIS DIDÁTICOS
   - Visualização por turma: lista de arquivos (ícone por tipo — PDF de partitura, áudio, vídeo) com nome, data de upload, autor, botão de download.
   - Botão "+ Enviar Material" abre modal de upload (drag-and-drop) com campo de título e seleção de turma.

10. AVALIAÇÕES / PROGRESSO
    - Formulário de nova avaliação: seleção de aluno+turma, data, sliders/inputs de nota técnica e teórica (0-10), campo de comentários (textarea).
    - Visualização de progresso do aluno: gráfico de linha mostrando evolução das notas ao longo do tempo, lista de avaliações anteriores.

11. EVENTOS / RECITAIS
    - Grid de cards de eventos (imagem/ilustração de topo, título em EB Garamond, data, local, contador de inscritos "24/40"), botão "+ Novo Evento".
    - Página de detalhe do evento: informações completas + lista de alunos inscritos + botão "Inscrever Aluno".

12. CONFIGURAÇÕES
    - Abas: Perfil (dados do usuário logado, trocar senha), Escola (nome, logo, dados de contato), Usuários e Permissões (lista de admins/instrutores com papel), Notificações (preferências de e-mail/sistema).

13. PORTAL DO INSTRUTOR (versão mobile/tablet simplificada)
    - Bottom navigation (Agenda, Minhas Turmas, Alunos, Perfil) substituindo a Sidebar em telas < 768px.
    - Tela "Minha Agenda de Hoje": lista vertical de aulas do dia com horário, turma, ação rápida "Registrar Presença".

14. PORTAL DO ALUNO/RESPONSÁVEL (versão mobile simplificada)
    - Bottom navigation (Início, Minhas Aulas, Pagamentos, Materiais).
    - Tela "Início": próxima aula em destaque (card grande), status de pagamento do mês (badge), atalhos para materiais recentes.

COMPONENTES REUTILIZÁVEIS
- StatusBadge (cores semânticas: verde/dourado/vermelho conforme pago/pendente/atrasado), DataTable (cabeçalho fixo, ordenação por coluna, paginação), KPICard (ícone + valor + variação), StudentAvatar (com indicador de status online/ativo), ClassCard, CalendarEventBlock, Sidebar (colapsável para modo compacto, apenas ícones), StepperWizard (indicador de progresso multi-etapa), NotificationDropdown (lista com marcação de lida/não lida), EmptyState (ilustração + texto para listas vazias), ConfirmDialog (para ações destrutivas como cancelar matrícula).

MICROINTERAÇÕES
- Hover em linhas de tabela: leve elevação de sombra + fundo #f8f9fa.
- Botões primários (dourado): leve escurecimento no hover, ripple sutil no clique.
- Loading skeletons: blocos cinza-claro pulsantes no formato exato dos elementos (linhas de tabela, KPI cards, avatar) durante carregamento de dados.
- Transição de abas/steps do wizard: fade + slide horizontal sutil (200ms).
- Toast de confirmação (canto superior direito) após ações de sucesso ("Matrícula criada com sucesso", "Pagamento registrado"), com ícone e cor semântica.
- Drawer lateral (detalhes de sessão da agenda): slide-in da direita, overlay escurecido no fundo.

RESPONSIVIDADE
- Desktop (1440px+, público principal — secretaria/admin/coordenação): Sidebar fixa expandida (280px) + conteúdo com container máx. 1440px, tabelas com todas as colunas visíveis.
- Tablet (768px–1439px): Sidebar colapsa para modo compacto (apenas ícones, 72px), tabelas priorizam colunas essenciais com scroll horizontal para o restante, KPI cards em grade 2x2 em vez de linha única.
- Mobile (até 767px, usado principalmente pelos portais de Instrutor e Aluno/Responsável): Sidebar substituída por Bottom Navigation, telas de listagem viram cards empilhados em vez de tabela, wizards ocupam a tela cheia em vez de modal centralizado.
```

---

> ⚠️ **Lembrete final**: este documento é uma referência arquitetural. O código-fonte completo do projeto deve ser desenvolvido incrementalmente seguindo o roteiro da Parte 4 — os trechos de código aqui são **ilustrativos**, não a implementação final.
