# 📄 Kern (Central de Documentações) — Documentação Técnica Completa

> Mapa da mina para o desenvolvimento full-stack de uma **plataforma SaaS B2B multi-tenant de gestão documental e governança**, com **Next.js (React/TypeScript)** no front-end e **Node.js (TypeScript/NestJS)** no back-end.
> Este documento é uma referência arquitetural, derivada do protótipo visual já produzido no Google Stitch (17 telas). Ele **não contém o código-fonte da aplicação** — apenas decisões, estruturas, contratos de API e roteiro de execução.

## 📚 Índice

1. [Visão Geral do Produto](#visão-geral-do-produto)
2. [Decisões Tecnológicas](#parte-1---decisões-tecnológicas-justificadas)
3. [Arquitetura do Sistema](#parte-2---arquitetura-do-sistema)
   - 2.1 [Diagrama de Arquitetura](#21-diagrama-de-arquitetura-em-textoascii)
   - 2.2 [Estrutura de Pastas](#22-estrutura-de-pastas-completa)
   - 2.3 [Modelagem do Banco de Dados](#23-modelagem-do-banco-de-dados)
   - 2.4 [Endpoints da API](#24-endpoints-da-api-rest--tempo-real)
   - 2.5 [Fluxos de Autenticação e Autorização](#25-fluxos-de-autenticação-e-autorização)
4. [Boas Práticas e Diretrizes](#parte-3---boas-práticas-e-diretrizes)
5. [Roteiro de Desenvolvimento](#parte-4---roteiro-de-desenvolvimento-passo-a-passo)
6. [Telas já prototipadas no Stitch](#parte-5---telas-já-prototipadas-no-stitch)

---

## Visão Geral do Produto

**Kern** é uma plataforma onde uma empresa (a "Central Interna" — operadora do Kern) gerencia e publica documentação técnica/contratual para múltiplos **clientes** (empresas contratantes), organizada por **Cliente → Projeto → Documento**, com fluxo formal de aprovação e trilha de auditoria completa. O vocabulário do protótipo (plantas baixas, EIA/RIMA, cronogramas físico-financeiros, arquitetura VPC/EKS) indica um domínio de **consultoria técnica/engenharia/infraestrutura** que presta serviço documental a clientes de setores como logística, bancário, mineração e óleo & gás — mas o modelo é genérico o suficiente para qualquer relação B2B que precise entregar e formalizar aceite de documentos técnicos.

### Papéis de usuário (RBAC)

| Papel | Vínculo | Acesso |
|---|---|---|
| **Administrador** | Central Interna | Acesso total: Clientes, Projetos, Documentações, Aprovações, Usuários, Auditoria, Configurações |
| **Equipe interna** | Central Interna | Operacional — cria/edita documentações, participa de aprovações, sem gestão de usuários/configurações globais |
| **Gestor do cliente** | Empresa cliente | Aprova/reprova documentos em nome do cliente, visualiza tudo do próprio tenant |
| **Cliente** | Empresa cliente | Portal limitado: visualiza/baixa documentos do próprio projeto, aceita pendências, envia evidências, fala com consultor |

### Entidades de domínio principais

`Empresa (tenant)` · `Projeto` · `Documento` (com versionamento) · `Usuário` · `Aprovação` · `Comentário` · `Log de Auditoria`.

### Fluxo principal de ponta a ponta

1. Admin/Equipe interna faz login e cria uma **Nova documentação** (seleciona Cliente + Projeto, preenche metadados, faz upload, define visibilidade e se exige aceite do cliente).
2. Documento entra em **Em revisão/Pendente** e aparece na fila de aprovações.
3. Um aprovador (Gestor do cliente ou Admin) revisa (preview nativo ou PDF) e decide **Aprovar** ou **Reprovar** (reprovação exige justificativa) — dispara notificação automática.
4. Documento aprovado é publicado na Biblioteca; se **exige aceite do cliente**, aparece como pendente no Portal do Cliente até ser confirmado.
5. Toda ação relevante (upload, publicação, nova versão, aprovação, mudança de permissão) é registrada na **Trilha de Auditoria** (usuário, timestamp, IP, status), exportável em CSV.

---

## PARTE 1 - DECISÕES TECNOLÓGICAS (Justificadas)

> ⚠️ Cada decisão abaixo é otimizada para o contexto de um **SaaS B2B multi-tenant desktop-first**: telas densas em dados (tabelas com filtros por cliente/projeto/status), fluxos de aprovação com forte necessidade de **consistência transacional e trilha de auditoria imutável**, upload/versionamento de arquivos, controle de acesso fino por tenant e por papel, e uso predominante em navegador de trabalho — não em campo/mobile.

### 1.1 Front-end: Next.js (React/TypeScript) vs. Flutter Web vs. Vue/Nuxt

| Critério | Next.js (React) ✅ | Flutter Web | Vue/Nuxt |
|---|---|---|---|
| Adequação a dashboards multi-tenant com tabelas/filtros densos | Ecossistema maduro de componentes de dashboard (TanStack Table, shadcn/ui, React Hook Form) — exatamente o que as telas de Gerenciamento de Documentações/Usuários/Auditoria exigem | Componentes de tabela densa e formulários multi-etapa (como "Nova Documentação") exigem mais trabalho manual | Maduro, mas ecossistema de componentes enterprise é menor que o do React |
| Renderização "nativa" de conteúdo de documento em HTML estruturado | HTML real, fácil de compor com componentes React para o modo "Visualização de Documento Nativa" visto no protótipo | Renderiza em canvas — pior fit para exibir texto técnico longo, selecionável e indexável | Também renderiza HTML real, mas ecossistema de editor/visualizador rico é menor |
| Acessibilidade e uso prolongado (analistas usam o painel o dia todo) | HTML semântico, ARIA nativo | Historicamente fraco no Flutter Web | Boa |
| Preview de PDF/arquivos e integração com storage assinado | Bibliotecas maduras (`react-pdf`, `pdf.js`) e SDKs de storage (S3/R2) bem documentados em Node | Possível, mas menos direto | Possível, ecossistema menor |

**✅ Escolha final: Next.js 14+ (React 18, TypeScript, App Router).**
**Por quê:** o protótipo do Stitch já define um produto **desktop-first, denso em tabelas e formulários** (Dashboard, Gerenciamento de Documentações, Usuários, Auditoria) com duas experiências distintas (Admin Portal e Portal do Cliente) que compartilham o mesmo design system. Esse é o caso de uso canônico de dashboard administrativo em que o ecossistema React lidera — tabelas com paginação/filtro server-side, upload com progresso, preview de documento (PDF e HTML nativo) e formulários multi-etapa como o de "Nova Documentação". SSR do Next.js também favorece a tela de Login/convite de usuário, que pode precisar ser acessada por link direto e indexável internamente.

### 1.2 Back-end: Node.js (NestJS/TypeScript) vs. Go vs. Python (Django) vs. Java (Spring Boot)

| Critério | Node.js + NestJS (TS) ✅ | Go | Python (Django) | Java (Spring Boot) |
|---|---|---|---|---|
| Domínio rico em RBAC multi-tenant e regras de fluxo (aprovação, versionamento) | Guards/Decorators (`@Roles`, `@Tenant`) organizam autorização por papel e por tenant de forma legível e testável | Ótima concorrência, mas precisaria reconstruir manualmente os mesmos padrões de Guard/DI | Bom para CRUD, mas tipagem dinâmica pesa num domínio com múltiplos papéis e regras de visibilidade cruzadas | Robusto, mas overhead de boilerplate desproporcional ao escopo inicial |
| Tipagem compartilhada front/back para contratos de API (metadados de documento, status) | TypeScript ponta a ponta reduz bugs de contrato entre o formulário "Nova Documentação" e a API | Sem compartilhamento de tipos com o front | Sem compartilhamento nativo com TS | Sem compartilhamento com TS |
| Processamento de upload/arquivos (até 50MB, múltiplos formatos) | Bom suporte via streams e SDKs de storage; adequado à carga moderada esperada (não é um sistema de mídia de altíssimo volume) | Melhor para throughput extremo, não é o gargalo aqui | Bom, ecossistema maduro (mas stack diferente do front) | Bom, mas peso arquitetural maior |
| Auditoria/logging estruturado e filas para notificações assíncronas | `@nestjs/schedule`, `bullmq`, interceptors de logging prontos para popular a Trilha de Auditoria em toda mutação | Precisa de mais código próprio | Celery cobre bem, mas stack heterogênea | Spring Batch maduro, porém pesado para o escopo |

**✅ Escolha final: Node.js + NestJS + TypeScript.**
**Por quê:** o domínio do Kern gira em torno de **autorização fina por papel e por tenant** (um Gestor do cliente só vê o próprio tenant; um Administrador vê tudo) combinada com fluxos de estado bem definidos (Rascunho → Em revisão → Pendente → Aprovado/Rejeitado → Arquivado). O NestJS foi desenhado para exatamente esse tipo de regra — `Guards` e `Interceptors` decoram cada rota com verificação de papel e tenant, e um `AuditInterceptor` global pode gravar automaticamente cada mutação relevante na Trilha de Auditoria sem espalhar esse código em cada Controller. TypeScript ponta a ponta com o Next.js reduz divergência entre os campos do formulário de "Nova Documentação" e o schema aceito pela API — crítico dado o volume de metadados por documento (cliente, projeto, tipo, categoria, versão, tags, visibilidade, exige_aceite).

### 1.3 Banco de Dados: PostgreSQL vs. MongoDB vs. MySQL

| Critério | PostgreSQL ✅ | MongoDB | MySQL |
|---|---|---|---|
| Isolamento multi-tenant com integridade referencial | FKs garantem que todo Documento/Usuário/Projeto pertence a exatamente um `tenant_id`, com constraints impedindo vazamento entre clientes | Exigiria disciplina manual de aplicação para não misturar dados entre tenants — risco real num sistema que promete isolamento como diferencial de venda | Também ACID, mas recursos avançados (RLS, JSONB rico) são mais limitados |
| Row-Level Security nativo | `CREATE POLICY` por `tenant_id` é uma camada extra de defesa contra bugs de aplicação que vazariam dados entre clientes | Sem RLS nativo | Sem RLS nativo |
| Trilha de auditoria imutável e consultável (filtros por período, ação, cliente, exportação CSV) | `GROUP BY`/window functions/particionamento por data para a tabela `audit_logs`, que cresce indefinidamente | Agregação funcional, mas relatórios tabulares tradicionais (como a tela de Auditoria) são mais naturais em SQL | Suporta, com tooling analítico mais limitado |
| Versionamento de documentos (histórico de versões, aprovações vinculadas) | Relacionamentos N:1 nativos entre `document_versions` → `documents`, com FK garantindo integridade do histórico | Precisaria de arrays/subdocumentos, dificultando queries relacionais (ex: "todas as versões pendentes de um cliente") | Similar ao Postgres, funcional |

**✅ Escolha final: PostgreSQL.**
**Por quê:** um SaaS multi-tenant que vende **isolamento de dados entre clientes** como parte central da proposta de valor precisa de garantias fortes de integridade referencial — um Documento, uma Aprovação ou um Log de Auditoria nunca podem ficar associados ao `tenant_id` errado. O PostgreSQL permite reforçar isso em duas camadas: FKs/constraints no schema e, opcionalmente, **Row-Level Security** como cinto de segurança adicional contra bugs de query na camada de aplicação. A natureza fortemente relacional do domínio (Cliente → Projeto → Documento → Versão → Aprovação) também se beneficia de JOINs eficientes que o MongoDB exigiria reconstruir via `$lookup` ou desnormalização arriscada.

### 1.4 ORM no Node.js: Prisma vs. TypeORM vs. Drizzle

| Critério | Prisma ✅ | TypeORM | Drizzle |
|---|---|---|---|
| Produtividade em schema com múltiplas entidades relacionadas (tenant, projeto, documento, versão, aprovação, log) | `schema.prisma` único gera migrations e tipos TS automaticamente | Mais boilerplate, entidades como classes decoradas espalhadas | Leve e performático, mas tooling menos completo |
| Middleware para escopo automático por tenant | `Prisma Client Extensions`/middleware permite injetar `WHERE tenant_id = ?` automaticamente em queries, reduzindo risco de esquecer o filtro em algum endpoint | Possível via subscribers, mais manual | Possível, mas exige mais disciplina manual |
| Integração com NestJS | Padrão de mercado (`@nestjs/prisma`) | Integração nativa histórica, mas com problemas conhecidos de N+1 | Menos madura com Nest especificamente |
| Segurança contra SQL Injection | Queries sempre parametrizadas pelo Query Engine | Parametrizadas, mas Query Builder manual é mais fácil de usar incorretamente | Parametrizadas, API mais "SQL-like" |

**✅ Escolha final: Prisma.**
**Por quê:** além da produtividade padrão de ter uma única fonte de verdade do schema, o Prisma permite implementar um **middleware/extension de escopo por tenant** — uma camada que intercepta toda query e garante que `tenant_id` do usuário autenticado é sempre aplicado, mesmo que um desenvolvedor esqueça o filtro num Controller novo. Isso é uma proteção estrutural crítica para um produto cujo principal risco de segurança é o vazamento de dados entre clientes.

### 1.5 Framework Web no Node.js: NestJS vs. Express vs. Fastify

| Critério | NestJS ✅ | Express | Fastify |
|---|---|---|---|
| Estrutura para domínio com múltiplos módulos (tenants, projetos, documentos, aprovações, usuários, auditoria) | Módulos isolados e testáveis por domínio | Sem estrutura opinativa — risco de acoplamento conforme o número de módulos cresce | Rápido, mas também sem estrutura imposta |
| Guards compostos (papel + tenant) | `RolesGuard` + `TenantGuard` combináveis via decorators (`@Roles('admin')`, `@RequireSameTenant()`) | Middlewares customizados, mais artesanal e fácil de esquecer numa rota nova | Hooks funcionais, mas menos padronizado |
| Interceptor global de auditoria | `AuditInterceptor` aplicado globalmente grava metadado de toda mutação sem duplicar código em cada Controller | Precisaria de middleware customizado replicado | Possível via hooks, mas menos idiomático |

**✅ Escolha final: NestJS** (adapter **Fastify** por baixo, para ganhar performance de serialização sem abrir mão da estrutura).
**Por quê:** o Kern tem dois eixos de autorização simultâneos — **papel** (Admin/Equipe interna/Gestor do cliente/Cliente) e **tenant** (a qual empresa cliente o recurso pertence) — que precisam ser verificados em quase toda rota. A composição de Guards do NestJS torna essa checagem dupla declarativa e visível no topo de cada Controller, em vez de espalhada em condicionais dentro dos handlers.

### 1.6 Gerenciamento de Estado/Dados no Front-end: TanStack Query + Zustand vs. Redux Toolkit vs. Context API pura

| Critério | TanStack Query + Zustand ✅ | Redux Toolkit | Context API pura |
|---|---|---|---|
| Cache de listagens paginadas/filtradas (Documentações, Usuários, Auditoria) | Feito sob medida: cache, invalidação automática após aprovar/rejeitar/criar, refetch em foco | Precisaria de RTK Query, redundante | Sem suporte nativo — inviável com dezenas de listagens filtráveis |
| Estado de wizard multi-etapa (Nova Documentação) e UI (sidebar, modais) | Zustand cobre com API mínima | Boilerplate desproporcional para estado simples | Funciona para estado pequeno, mas re-renderiza em excesso |
| Invalidação após mutações de fluxo de aprovação | `useMutation` + `invalidateQueries` mantém a fila de "Aprovações Pendentes" sempre correta após uma decisão | Exigiria disparo manual de actions equivalentes | Não resolve cache remoto |

**✅ Escolha final: TanStack Query (estado de servidor) + Zustand (estado de UI local/global).**
**Por quê:** praticamente toda tela do protótipo é uma view sobre dados remotos paginados/filtrados (Documentações por cliente/projeto/status, Usuários por perfil, Auditoria por período/ação) mais um conjunto pequeno de estado de UI (wizard de nova documentação, sidebar). TanStack Query resolve o primeiro problema nativamente, incluindo a invalidação automática da fila de aprovações pendentes assim que uma decisão é registrada — comportamento que o protótipo já modela via feedback visual imediato ("Ação Concluída").

### 1.7 Armazenamento de Arquivos: S3-compatible (AWS S3 / Cloudflare R2) com URLs assinadas

| Critério | S3 / R2 ✅ | Armazenamento em banco (bytea) | Disco local do servidor |
|---|---|---|---|
| Arquivos de até 50MB (PDF, DOCX, PNG) por documento, multi-versão | Escalável, custo previsível, não infla o Postgres | Infla o banco, degrada performance de backup/restore | Não escala horizontalmente, perde-se em redeploy/containers efêmeros |
| Controle de acesso por documento (Público Time&Cliente vs. Restrito Admin) | URLs assinadas com expiração curta respeitam a visibilidade definida no cadastro do documento | Controle de acesso replicado na camada de aplicação apenas | Idem, sem granularidade nativa |
| Auditoria de download | Eventos de geração de URL assinada podem ser logados como evento de auditoria (`document_downloaded`) | Possível, mas acoplado ao mesmo banco transacional | Difícil de instrumentar de forma confiável |

**✅ Escolha final: Cloudflare R2 (ou AWS S3) com URLs assinadas de curta duração.**
**Por quê:** o protótipo mostra upload de arquivos até 50MB e dois níveis de visibilidade por documento. URLs assinadas garantem que mesmo um link levado para fora do sistema expira, e que o parâmetro `visibilidade` do documento é sempre resolvido no momento da geração da URL — nunca embutido permanentemente no arquivo público.

### 1.8 Autenticação: JWT (Access + Refresh Token) com RBAC + escopo de tenant

| Componente | Duração | Armazenamento | Propósito |
|---|---|---|---|
| **Access Token** | Curta (15 min) | Memória do app (nunca `localStorage`) | Autoriza requisições, carrega claims `user_id`, `role`, `tenant_id` (`null` para Central Interna) |
| **Refresh Token** | Longa (7 dias, renovável) | Cookie `HttpOnly` + `Secure` + `SameSite=Strict` | Gera novos Access Tokens sem novo login |

**Por quê esse desenho:**
- ✅ Claim `tenant_id` no JWT permite que o `TenantGuard` filtre recursos sem consulta adicional ao banco a cada requisição.
- ✅ Refresh Token em Cookie `HttpOnly` é imune a XSS — essencial dado que o sistema guarda documentos contratuais/técnicos sensíveis de terceiros.
- ✅ Convite de usuário (visto implicitamente na tela de Gerenciamento de Usuários) usa um token de uso único separado, com expiração curta, para definição de senha inicial — nunca senha temporária enviada em texto claro.
- ❌ **Nunca** armazenar tokens em `localStorage`/`sessionStorage`.

### 1.9 Hospedagem e Deploy

| Camada | Opção Recomendada | Justificativa |
|---|---|---|
| **Back-end NestJS** | Railway ou Render | Deploy via Docker, Postgres gerenciado, escala vertical simples adequada à carga moderada esperada |
| **Front-end Next.js** | Vercel | Integração nativa, preview deployments por PR (útil para aprovar mudanças de UI com o cliente antes do deploy) |
| **Armazenamento de arquivos** | Cloudflare R2 | Custo previsível, sem taxa de egress, URLs assinadas nativas |

---

## PARTE 2 - ARQUITETURA DO SISTEMA

### 2.1 Diagrama de Arquitetura (em texto/ASCII)

```
┌──────────────────────────────────────────────────────────────────────────┐
│                         CLIENTE (Next.js / React)                         │
│   ┌────────────────────────┐        ┌────────────────────────────────┐   │
│   │   Admin Portal           │        │   Portal do Cliente             │   │
│   │   (Central Interna:       │        │   (Gestor do cliente / Cliente) │   │
│   │   Admin, Equipe interna)  │        │                                  │   │
│   └────────────┬──────────────┘        └────────────────┬─────────────────┘   │
│                │                                          │                    │
│                └──────────────────────┬───────────────────┘                    │
│                                        │                                       │
│                        api_client.ts (Fetch) — HTTPS + JWT Bearer               │
└────────────────────────────────────────┼──────────────────────────────────────┘
                                          ▼
                     ┌─────────────────────────────────────────────────┐
                     │        API GATEWAY (NestJS + adapter Fastify)     │
                     │  Middlewares: Helmet, CORS, RateLimit             │
                     │  Guards: JwtAuthGuard, RolesGuard, TenantGuard    │
                     │  Interceptor global: AuditInterceptor             │
                     └───────────────────────┬─────────────────────────┘
                                              │
      ┌──────────────────┬────────────────────┼────────────────────┬──────────────────┐
      ▼                  ▼                    ▼                    ▼                  ▼
┌───────────┐   ┌──────────────────┐  ┌───────────────┐  ┌──────────────────┐ ┌───────────────┐
│ Tenants /  │   │  Documents /      │  │  Approvals     │  │  Users /          │ │  Audit Logs    │
│ Projects   │   │  Document Versions │  │  (workflow)    │  │  Invitations      │ │  (read-only    │
│ Controller │   │  Controller         │  │  Controller    │  │  Controller       │ │  Controller)   │
└─────┬─────┘   └─────────┬─────────┘  └───────┬───────┘  └─────────┬─────────┘ └───────┬───────┘
      └────────────────────┴───────────────────┴────────────────────┴───────────────────┘
                                              ▼
                 ┌───────────────────────────────────────────┐
                 │       CAMADA DE SERVIÇOS (NestJS)            │
                 │  tenants · projects · documents · versions · │
                 │  approvals · users · notifications · audit   │
                 └──────────────────┬──────────────────────────┘
                                     ▼
                 ┌───────────────────────────────────────┐
                 │    CAMADA DE ACESSO A DADOS (Prisma)     │
                 │    middleware de escopo por tenant_id    │
                 └───────┬───────────────────┬───────────────┘
                          ▼                   ▼
            ┌───────────────────────┐  ┌───────────────────────┐
            │   PostgreSQL            │  │   Redis                 │
            │   (dados relacionais,   │  │   (cache de listagens,  │
            │   RLS por tenant)       │  │   filas BullMQ p/        │
            │                         │  │   notificações/e-mail)   │
            └───────────────────────┘  └───────────────────────┘

                       ┌───────────────────────┐
                       │   Cloudflare R2          │
                       │   (arquivos de           │
                       │   documentos, versões)    │
                       └───────────────────────┘
                                  ▲
                                  │  Upload via URL assinada
                          App Next.js / API NestJS
```

**Papel do `AuditInterceptor`:** aplicado globalmente na API, captura toda requisição que muta estado (POST/PATCH/DELETE em rotas de documentos, aprovações, usuários e permissões) e grava automaticamente um registro em `audit_logs` com usuário, ação, IP de origem, tenant e recurso afetado — exatamente os campos vistos na tela de Trilha de Auditoria. Isso evita que cada módulo precise lembrar de logar manualmente, e garante que a trilha não fique incompleta por esquecimento.

**Papel do BullMQ/Redis:** processa de forma assíncrona o envio de notificações (e-mail/painel) quando uma aprovação é decidida ou um documento passa a exigir aceite do cliente, sem bloquear a resposta HTTP da ação original.

### 2.2 Estrutura de Pastas COMPLETA

#### Front-end (Next.js)

```
kern-web/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   └── accept-invite/page.tsx        # Definição de senha inicial via convite
│   ├── (admin)/                          # Grupo de rotas do Admin Portal
│   │   ├── layout.tsx                     # Sidebar: Dashboard, Clientes, Projetos, Documentações, Aprovações, Usuários, Auditoria, Configurações
│   │   ├── dashboard/page.tsx
│   │   ├── clients/                       # Módulo Clientes (tenants)
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── projects/
│   │   ├── documents/                     # Gerenciamento de Documentações
│   │   │   ├── page.tsx                    # Listagem com filtros (cliente/projeto/tipo/status)
│   │   │   ├── new/page.tsx                # Wizard "Nova Documentação"
│   │   │   └── [id]/page.tsx               # Detalhes do documento (metadados, histórico, comentários)
│   │   ├── approvals/
│   │   │   └── [id]/page.tsx               # Fluxo de Aprovação (focus mode, sem sidebar)
│   │   ├── users/                          # Gerenciamento de Usuários
│   │   ├── audit/                          # Trilha de Auditoria
│   │   └── settings/
│   └── (client)/                         # Grupo de rotas do Portal do Cliente
│       ├── layout.tsx                     # Sidebar: Início, Meus documentos, Pendentes de aceite, Projetos, Notificações, Minha conta
│       ├── home/page.tsx
│       ├── documents/                     # Biblioteca de Documentos do Cliente
│       └── account/page.tsx
├── components/
│   ├── ui/                               # Componentes base (Button, Input, Dialog, Badge de status)
│   ├── layout/                           # Sidebars (Admin/Cliente), Topbar, Breadcrumbs
│   ├── data-table/                       # Tabela genérica reutilizada por Documentações, Usuários, Auditoria
│   ├── document-viewer/                  # Preview de PDF e renderização "nativa" HTML de documento
│   └── approval-panel/                   # Painel de decisão (Aprovar/Reprovar) reutilizado nas duas variantes de tela
├── features/
│   ├── documents/
│   │   ├── api.ts
│   │   ├── hooks.ts                       # useDocuments(), useCreateDocument(), useDocumentVersions()
│   │   └── types.ts
│   ├── approvals/
│   ├── users/
│   ├── audit/
│   └── clients/
├── lib/
│   ├── api-client.ts                      # Fetch com interceptor de JWT + refresh
│   └── auth.ts                            # Helpers de sessão (role, tenant_id do token)
├── stores/
│   ├── ui-store.ts
│   └── new-document-wizard-store.ts       # Estado do formulário multi-etapa
├── styles/
│   └── globals.css                        # Tokens do design system (ver Parte 5)
├── public/
├── next.config.ts
├── package.json
└── tsconfig.json
```

| Pasta | Responsabilidade |
|---|---|
| `app/(auth)` | Rotas públicas — login, recuperação de senha, aceite de convite. |
| `app/(admin)` | Rotas do Admin Portal, protegidas por sessão + `role in (admin, equipe_interna)`. |
| `app/(client)` | Rotas do Portal do Cliente, protegidas por sessão + `role in (gestor_cliente, cliente)`; layout com sidebar reduzida (sem Usuários/Auditoria/Clientes). |
| `components/document-viewer/` | Componente único que alterna entre preview de arquivo (PDF/imagem) e renderização nativa HTML, conforme o tipo de conteúdo do documento. |
| `components/approval-panel/` | Painel de Aprovar/Reprovar reutilizado tanto na tela de Detalhes do Documento quanto na tela dedicada de Fluxo de Aprovação. |
| `features/<domínio>/` | Única camada que conhece os endpoints da API para aquele domínio. |

#### Back-end (NestJS)

```
kern-api/
├── src/
│   ├── main.ts                          # Bootstrap: Fastify adapter, Helmet, CORS, pipes globais
│   ├── app.module.ts
│   ├── common/
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   ├── roles.guard.ts            # @Roles('admin', 'equipe_interna')
│   │   │   └── tenant.guard.ts           # Garante que o recurso acessado pertence ao tenant do usuário
│   │   ├── decorators/                   # @Roles(), @CurrentUser(), @CurrentTenant()
│   │   ├── interceptors/
│   │   │   └── audit.interceptor.ts      # Grava evento em audit_logs para toda mutação relevante
│   │   ├── filters/
│   │   └── pipes/
│   ├── modules/
│   │   ├── auth/                        # Login, refresh, convite/aceite de usuário
│   │   ├── tenants/                     # Empresas clientes ("Clientes" no Admin Portal)
│   │   ├── projects/                    # Projetos, vinculados a um tenant
│   │   ├── documents/                   # Documentos + versionamento
│   │   │   ├── documents.controller.ts
│   │   │   ├── documents.service.ts
│   │   │   └── document-versions.service.ts
│   │   ├── approvals/                   # Workflow de aprovação (aprovar/reprovar, histórico de decisões)
│   │   ├── comments/                    # Comentários/thread por documento
│   │   ├── users/                       # Usuários e papéis, convites
│   │   ├── audit/                       # Consulta e exportação (CSV) de audit_logs — somente leitura
│   │   ├── notifications/               # Disparo de notificações (e-mail + painel) via fila
│   │   └── storage/                     # Geração de URLs assinadas de upload/download (R2/S3)
│   ├── jobs/
│   │   └── notifications.processor.ts   # Worker BullMQ — envio assíncrono de e-mails de notificação
│   ├── prisma/
│   │   ├── prisma.service.ts            # Middleware de escopo automático por tenant_id
│   │   └── schema.prisma
│   └── config/
├── prisma/
│   └── migrations/
├── test/
├── .env.example
├── Dockerfile
├── package.json
└── tsconfig.json
```

| Pasta | Responsabilidade |
|---|---|
| `common/guards/tenant.guard.ts` | Verifica que o `tenant_id` do recurso solicitado (via param ou body) corresponde ao `tenant_id` do usuário autenticado — Administradores e Equipe interna (Central Interna) passam por essa verificação para qualquer tenant; Gestor do cliente/Cliente só para o próprio. |
| `common/interceptors/audit.interceptor.ts` | Loga automaticamente toda mutação relevante — elimina a necessidade de cada módulo chamar manualmente um serviço de auditoria. |
| `modules/documents/document-versions.service.ts` | Isola a lógica de criação de nova versão (incrementa `version`, preserva histórico, associa nova aprovação pendente). |
| `modules/storage/` | Único módulo que fala com o bucket S3/R2 — resolve visibilidade do documento (`publico` vs `restrito`) antes de gerar a URL assinada de download. |
| `jobs/notifications.processor.ts` | Consome a fila BullMQ para enviar e-mails de notificação de decisão de aprovação sem bloquear a requisição HTTP original. |

### 2.3 Modelagem do Banco de Dados

#### Diagrama Entidade-Relacionamento (descritivo)

```
tenants (empresas clientes; null/"central" para a operadora do Kern)
   │
   ├──< users (role: admin | equipe_interna | gestor_cliente | cliente)
   │
   └──< projects ──< documents ──< document_versions ──< approvals
                         │                                    │
                         │                                    └──── decided_by (users)
                         ├──< document_comments ──── author (users)
                         └──< document_tags (N:N via document_tag_links)

audit_logs ──── actor (users), tenant (tenants), resource (polymorphic: document/user/permission)

invitations ──── tenant (tenants), invited_by (users)
```

- `tenants` representa tanto empresas clientes quanto a própria operadora (`is_internal = true` para a "Central Interna") — unifica o modelo de usuário sob uma única tabela `users`, cada um vinculado a exatamente um tenant.
- `projects` pertence a um `tenant` e agrupa `documents`.
- `documents` é a entidade central; cada alteração de conteúdo gera uma nova linha em `document_versions` (não sobrescreve a anterior), preservando o histórico visto na tela de Detalhes do Documento.
- `approvals` referencia uma `document_version` específica — a decisão (aprovar/reprovar) é sempre sobre uma versão exata, nunca sobre o documento de forma genérica.
- `audit_logs` é append-only (sem UPDATE/DELETE permitido a nível de aplicação) e referencia o recurso afetado de forma polimórfica (`resource_type` + `resource_id`).

#### Tabelas, campos e índices

**`tenants`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| name | VARCHAR(150) | NOT NULL |
| is_internal | BOOLEAN | NOT NULL DEFAULT false (`true` apenas para a Central Interna) |
| status | VARCHAR(15) | NOT NULL DEFAULT 'active' (`active`, `suspended`) |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `INDEX(status)`.

**`users`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| tenant_id | UUID | FK → tenants.id, NOT NULL |
| email | VARCHAR(255) | UNIQUE, NOT NULL |
| password_hash | VARCHAR(255) | NOT NULL (argon2) |
| full_name | VARCHAR(150) | NOT NULL |
| role | VARCHAR(20) | NOT NULL (`admin`, `equipe_interna`, `gestor_cliente`, `cliente`) |
| job_title | VARCHAR(100) | NULL (ex: "Diretor de Projetos" — exibido no aprovador) |
| is_active | BOOLEAN | DEFAULT true |
| last_login_at | TIMESTAMPTZ | NULL |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `UNIQUE(email)`, `INDEX(tenant_id, role)`.

**`projects`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| tenant_id | UUID | FK → tenants.id, NOT NULL |
| name | VARCHAR(150) | NOT NULL |
| status | VARCHAR(15) | NOT NULL DEFAULT 'active' (`active`, `completed`, `archived`) |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `INDEX(tenant_id, status)`.

**`documents`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| tenant_id | UUID | FK → tenants.id, NOT NULL |
| project_id | UUID | FK → projects.id, NOT NULL |
| title | VARCHAR(200) | NOT NULL |
| type | VARCHAR(40) | NOT NULL (`manual_tecnico`, `relatorio_auditoria`, `arquitetura`, `contrato`, `termo_aceite`, ...) |
| category | VARCHAR(80) | NULL (texto livre, ex: "Infraestrutura/Segurança") |
| description | TEXT | NULL |
| visibility | VARCHAR(15) | NOT NULL DEFAULT 'restrito' (`publico`, `restrito`) |
| requires_client_acceptance | BOOLEAN | NOT NULL DEFAULT false |
| current_status | VARCHAR(20) | NOT NULL DEFAULT 'rascunho' (`rascunho`, `em_revisao`, `pendente`, `aprovado`, `rejeitado`, `arquivado`) |
| owner_id | UUID | FK → users.id, NOT NULL (responsável) |
| created_at | TIMESTAMPTZ | DEFAULT now() |
| updated_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `INDEX(tenant_id, project_id, current_status)`, `INDEX(tenant_id, type)`, full-text search em `title` (`pg_trgm`).

**`document_tags`** / **`document_tag_links`**

| Campo | Tipo | Constraints |
|---|---|---|
| `document_tags.id` | UUID | PK |
| `document_tags.name` | VARCHAR(50) | UNIQUE, NOT NULL |
| `document_tag_links.document_id` | UUID | FK → documents.id |
| `document_tag_links.tag_id` | UUID | FK → document_tags.id |

Índices: `UNIQUE(document_id, tag_id)`.

**`document_versions`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| document_id | UUID | FK → documents.id, NOT NULL |
| version_label | VARCHAR(20) | NOT NULL (ex: "4.2.0-beta") |
| file_key | TEXT | NOT NULL (chave do objeto no bucket R2/S3) |
| file_mime_type | VARCHAR(100) | NOT NULL |
| file_size_bytes | BIGINT | NOT NULL |
| native_content | JSONB | NULL (conteúdo estruturado para renderização nativa HTML, quando aplicável) |
| status | VARCHAR(20) | NOT NULL DEFAULT 'pendente' (`pendente`, `aprovado`, `rejeitado`) |
| created_by | UUID | FK → users.id, NOT NULL |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `UNIQUE(document_id, version_label)`, `INDEX(document_id, created_at DESC)` (histórico de versões).

**`approvals`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| document_version_id | UUID | FK → document_versions.id, NOT NULL |
| decided_by | UUID | FK → users.id, NOT NULL |
| decision | VARCHAR(15) | NOT NULL (`aprovado`, `rejeitado`) |
| comments | TEXT | NULL (obrigatório na aplicação quando `decision = 'rejeitado'`) |
| decided_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `INDEX(document_version_id)`.

**`document_comments`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| document_id | UUID | FK → documents.id, NOT NULL |
| author_id | UUID | FK → users.id, NOT NULL |
| parent_comment_id | UUID | FK → document_comments.id, NULL (thread de respostas) |
| body | TEXT | NOT NULL |
| attachment_key | TEXT | NULL |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `INDEX(document_id, created_at)`.

**`audit_logs`** (append-only)

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| tenant_id | UUID | FK → tenants.id, NOT NULL |
| actor_id | UUID | FK → users.id, NOT NULL |
| action | VARCHAR(40) | NOT NULL (`document_uploaded`, `document_published`, `new_version_created`, `document_approved`, `document_rejected`, `permission_changed`, `document_downloaded`) |
| resource_type | VARCHAR(30) | NOT NULL (`document`, `user`, `permission`) |
| resource_id | UUID | NOT NULL |
| ip_address | INET | NOT NULL |
| status | VARCHAR(15) | NOT NULL DEFAULT 'sucesso' (`sucesso`, `atencao`) |
| metadata | JSONB | NULL (contexto adicional, ex: nome do arquivo, cliente/projeto) |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `INDEX(tenant_id, created_at DESC)`, `INDEX(action)`, `INDEX(actor_id)`. Particionamento por mês recomendado a partir de volume alto (ex: `pg_partman`), já que a tabela só cresce.

**`invitations`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| tenant_id | UUID | FK → tenants.id, NOT NULL |
| email | VARCHAR(255) | NOT NULL |
| role | VARCHAR(20) | NOT NULL |
| token_hash | VARCHAR(255) | NOT NULL, UNIQUE |
| invited_by | UUID | FK → users.id, NOT NULL |
| expires_at | TIMESTAMPTZ | NOT NULL |
| accepted_at | TIMESTAMPTZ | NULL |

Índices: `UNIQUE(token_hash)`, `INDEX(tenant_id, email)`.

### 2.4 Endpoints da API (REST)

> Todas as rotas exigem `Authorization: Bearer <access_token>`, exceto `POST /auth/login` e `POST /auth/refresh`. Rotas marcadas com 🔒 exigem `role in (admin, equipe_interna)`.

#### Auth

| Método | Rota | Descrição |
|---|---|---|
| POST | `/auth/login` | `{ email, password }` → `{ access_token, refresh_token (cookie) }` |
| POST | `/auth/refresh` | Renova access token via cookie de refresh |
| POST | `/auth/invitations/:token/accept` | `{ password }` → cria o usuário e ativa a conta |
| POST | `/auth/logout` | Invalida o refresh token atual |

#### Tenants (Clientes) 🔒

| Método | Rota | Descrição |
|---|---|---|
| GET | `/tenants` | Lista clientes com paginação e busca por nome |
| POST | `/tenants` | Cria novo cliente (tenant) |
| GET | `/tenants/:id` | Detalhes do cliente + contagem de projetos/documentos |
| PATCH | `/tenants/:id` | Atualiza dados/status do cliente |

#### Projects

| Método | Rota | Headers/Escopo | Descrição |
|---|---|---|---|
| GET | `/projects?tenantId=` | Tenant do usuário (ou qualquer, se 🔒) | Lista projetos |
| POST | `/projects` | 🔒 | Cria projeto vinculado a um tenant |
| GET | `/projects/:id` | Escopo de tenant | Detalhes do projeto |

#### Documents

| Método | Rota | Descrição |
|---|---|---|
| GET | `/documents?tenantId=&projectId=&type=&status=&publishedFrom=&publishedTo=` | Listagem filtrada (Gerenciamento de Documentações / Biblioteca do Cliente) |
| POST | `/documents` 🔒 | Cria documento (metadados) — corpo abaixo |
| GET | `/documents/:id` | Detalhes: metadados + versão atual + histórico resumido |
| PATCH | `/documents/:id` 🔒 | Atualiza metadados (título, categoria, tags, visibilidade) |
| POST | `/documents/:id/versions` 🔒 | Envia nova versão (multipart ou `{ fileKey, versionLabel }` após upload assinado) |
| GET | `/documents/:id/versions` | Histórico completo de versões |
| POST | `/documents/:id/archive` 🔒 | Move para status `arquivado` |
| GET | `/documents/:id/download-url` | Gera URL assinada de download respeitando `visibility` |
| POST | `/documents/:id/comments` | Adiciona comentário (thread) |
| GET | `/documents/:id/comments` | Lista thread de comentários |

**Corpo de `POST /documents`:**
```json
{
  "tenantId": "uuid",
  "projectId": "uuid",
  "title": "Arquitetura de Sistemas v2.0",
  "type": "arquitetura",
  "category": "Infraestrutura/Segurança",
  "description": "Resumo da arquitetura de migração cloud.",
  "tags": ["Cloud", "AWS"],
  "visibility": "publico",
  "requiresClientAcceptance": true,
  "versionLabel": "1.0.0",
  "fileKey": "uploads/tmp/abc123.pdf"
}
```
**Resposta de sucesso (201):**
```json
{
  "id": "uuid",
  "status": "rascunho",
  "currentVersion": { "id": "uuid", "versionLabel": "1.0.0", "status": "pendente" }
}
```
**Erros:** 400 (metadados inválidos/arquivo ausente), 401, 403 (tenant/role sem permissão), 404 (projeto inexistente), 500.

#### Approvals (Fluxo de Aprovação)

| Método | Rota | Descrição |
|---|---|---|
| GET | `/approvals/pending?tenantId=` | Fila de aprovações pendentes (Dashboard Admin) |
| GET | `/approvals/:documentVersionId` | Detalhe da versão + checklist de instruções + histórico |
| POST | `/approvals/:documentVersionId/decide` | `{ decision: "aprovado" \| "rejeitado", comments?: string }` — `comments` obrigatório se rejeitado |

**Resposta de sucesso:**
```json
{ "id": "uuid", "decision": "rejeitado", "decidedAt": "2026-09-15T14:00:00Z" }
```
**Erros:** 400 (`comments` ausente em rejeição), 401, 403 (usuário sem papel de aprovador para o tenant), 404, 409 (versão já decidida).

#### Users 🔒

| Método | Rota | Descrição |
|---|---|---|
| GET | `/users?tenantId=&role=&status=` | Listagem com filtros (Gerenciamento de Usuários) |
| POST | `/users/invitations` | `{ email, role, tenantId }` → cria convite e envia e-mail |
| PATCH | `/users/:id` | Atualiza papel/status (ativar/desativar) |
| DELETE | `/users/:id` | Remove/desativa usuário |

#### Audit 🔒 (somente leitura)

| Método | Rota | Descrição |
|---|---|---|
| GET | `/audit?tenantId=&action=&from=&to=&page=` | Lista eventos com filtros |
| GET | `/audit/export?...` | Exporta CSV com os mesmos filtros aplicados |

### 2.5 Fluxos de Autenticação e Autorização

**Login:** `POST /auth/login` valida `email`/`password_hash` (argon2), verifica `is_active = true`, gera Access Token (claims `sub`, `role`, `tenant_id`) e Refresh Token (armazenado como hash no banco, permitindo revogação). O front guarda o Access Token em memória (store da aplicação) e nunca em `localStorage`.

**Convite de usuário:** Admin ou Gestor do cliente cria um convite (`POST /users/invitations`) — gera `invitations` com `token_hash` e `expires_at` (ex: 72h), dispara e-mail via fila BullMQ com link `accept-invite?token=...`. O usuário convidado define a própria senha em `POST /auth/invitations/:token/accept`, que ativa a conta já vinculada ao `tenant_id` e `role` definidos no convite.

**Middleware de autorização (por requisição):**
1. `JwtAuthGuard` valida assinatura/expiração do Access Token.
2. `RolesGuard` verifica se `role` do usuário está entre os aceitos pela rota (`@Roles(...)`).
3. `TenantGuard` verifica se o `tenant_id` do recurso solicitado (via param de rota ou corpo) é igual ao `tenant_id` do usuário — **exceto** quando `role in (admin, equipe_interna)`, que têm acesso cross-tenant por definição.
4. `AuditInterceptor` (pós-execução) grava o evento relevante em `audit_logs`, incluindo o IP de origem extraído do request.

---

## PARTE 3 - BOAS PRÁTICAS E DIRETRIZES

### 3.1 Padrões de Código
- **Back-end (NestJS):** ESLint + Prettier padrão da comunidade Nest; nomenclatura de módulos em inglês (`documents`, `approvals`), DTOs validados com `class-validator` em toda rota de escrita.
- **Front-end (Next.js):** componentes em PascalCase, hooks de domínio prefixados `use` dentro de `features/<domínio>/hooks.ts`; nunca chamar `fetch` diretamente de um componente — sempre via `features/*/api.ts`.
- **Commits:** Conventional Commits (`feat:`, `fix:`, `chore:`).
- **Linters:** ESLint + Prettier compartilhados via config raiz do monorepo (ver estrutura de pastas).

### 3.2 Segurança
- Validação de todos os inputs em ambas as camadas (Zod no front espelhando os DTOs `class-validator` do back).
- Proteção contra SQL Injection via Prisma (queries sempre parametrizadas).
- **Isolamento multi-tenant** reforçado em duas camadas: `TenantGuard` na API + Row-Level Security no Postgres como defesa adicional.
- Rate Limiting (ex: 100 req/min por IP) em `/auth/login` especialmente, para mitigar força bruta.
- CORS restrito às origens do Admin Portal e Portal do Cliente.
- Upload seguro: validar MIME type real (não apenas extensão), limite de 50MB, scan antivírus assíncrono antes de disponibilizar o arquivo para download (fila dedicada).
- URLs assinadas de download com expiração curta (ex: 5 min), sempre resolvendo `visibility` do documento no momento da geração.

### 3.3 Performance
- **Cache com Redis:** listagens de Documentos/Auditoria com filtros comuns podem ser cacheadas por curto período (ex: 30s) com invalidação em toda mutação relevante.
- **Índices compostos** por `(tenant_id, status)` e `(tenant_id, created_at)` nas tabelas de alto volume (`documents`, `audit_logs`).
- **Paginação server-side obrigatória** em toda listagem — nunca carregar tabela completa no front.
- Geração de PDF/preview processada de forma assíncrona quando o arquivo original não for PDF nativo.

### 3.4 Testes
- **Back-end:** testes unitários de Services (regras de transição de status do documento, obrigatoriedade de `comments` na rejeição) + testes de integração de Guards (`TenantGuard` bloqueando acesso cross-tenant) com banco de teste isolado.
- **Front-end:** testes de componente para `document-viewer` e `approval-panel` (estados de aprovar/reprovar), E2E do fluxo completo "criar documento → aprovar → aceite do cliente" com Playwright.

### 3.5 DevOps e Deploy
- **Docker:** `Dockerfile` multi-stage para a API NestJS; `docker-compose.yml` local com Postgres, Redis e um bucket S3-compatible (MinIO) para desenvolvimento sem depender de credenciais reais de produção.
- **CI/CD:** GitHub Actions rodando lint + testes + build em cada PR; deploy automático em Railway (API) e Vercel (front) a partir de `main`.
- **Variáveis de ambiente:** `DATABASE_URL`, `REDIS_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_ENDPOINT`, `SMTP_*` (envio de convites/notificações).

---

## PARTE 4 - ROTEIRO DE DESENVOLVIMENTO (PASSO A PASSO)

Cronograma em **Sprints de 7 dias** (10 sprints), cobrindo back-end e front-end em paralelo.

- **Sprint 0 — Setup:** monorepo, Docker Compose (Postgres/Redis/MinIO), CI básico, schema Prisma inicial (`tenants`, `users`), scaffolding Next.js com design system aplicado (tokens extraídos do protótipo Stitch, ver Parte 5).
- **Sprint 1 — Auth + Tenants:** login, refresh token, `JwtAuthGuard`/`RolesGuard`/`TenantGuard`, CRUD de `tenants`, tela de Login funcional (já prototipada).
- **Sprint 2 — Usuários e Convites:** módulo `users`, fluxo de convite/aceite por e-mail, tela de Gerenciamento de Usuários.
- **Sprint 3 — Projetos e Documentos (metadados):** CRUD de `projects` e `documents` (sem versionamento ainda), tela "Nova Documentação" (wizard) e listagem de Gerenciamento de Documentações.
- **Sprint 4 — Upload e Versionamento:** integração com storage (URLs assinadas), `document_versions`, histórico de versões, `document-viewer` (preview PDF + modo nativo).
- **Sprint 5 — Fluxo de Aprovação:** módulo `approvals`, painel de decisão (Aprovar/Reprovar com `comments` obrigatório), fila de "Aprovações Pendentes" no Dashboard, tela dedicada de Fluxo de Aprovação.
- **Sprint 6 — Comentários e Notificações:** thread de comentários por documento, disparo assíncrono de notificações (e-mail) via BullMQ quando uma decisão é registrada.
- **Sprint 7 — Portal do Cliente:** layout `(client)`, Dashboard do cliente, Biblioteca de Documentos do Cliente, tela de "Pendentes de aceite" (fluxo de aceite formal).
- **Sprint 8 — Trilha de Auditoria:** `AuditInterceptor` global, módulo `audit` (listagem filtrada + exportação CSV), tela de Trilha de Auditoria.
- **Sprint 9 — Polimento, RLS e Deploy:** Row-Level Security no Postgres como camada extra de isolamento, testes E2E do fluxo completo, revisão de segurança (rate limiting, headers), deploy em produção (Railway + Vercel + R2).

Para cada sprint: critério de aceite mínimo é a(s) tela(s) correspondente(s) do protótipo Stitch funcionando ponta a ponta contra a API real (não mockada).

---

## PARTE 5 - TELAS JÁ PROTOTIPADAS NO STITCH

O protótipo visual completo já existe (17 telas exportadas), eliminando a necessidade de um novo prompt de UI/UX — ele deve ser usado como fonte de verdade do design. Localização: `C:\Users\DaviCezárioBorges\Downloads\sss\stitch_login_central_de_documenta_es\`.

### Design System (extraído do protótipo)

| Token | Valor |
|---|---|
| Cor primária | `#002045` (primary), `#1A365D` (primary-container) |
| Cor de fundo | `#F7FAFC` (background/surface) |
| Cor de erro | `#BA1A1A` |
| Tipografia | Inter (400/500/700), ícones Material Symbols Outlined |
| Arredondamento | `0.125rem` padrão, `0.25rem`–`0.5rem` em cards/botões (`rounded-lg`/`rounded-xl`) |
| Base de espaçamento | grid de 8px (`xs=4px`, `base=8px`, `md=16px`, `lg/gutter=24px`, `xl=32px`) |
| Estilo geral | Material Design 3-like, tema claro, cards com borda sutil (`outline-variant`) + sombra leve |

Este design system está documentado formalmente em `DESIGN.md` dentro da pasta `portal_de_governan_a_corporativa` do export e deve ser portado para `styles/globals.css` como variáveis CSS/tokens Tailwind no Sprint 0.

### Inventário de telas por módulo

| Módulo | Tela (pasta no export) | Perfil | Status |
|---|---|---|---|
| Autenticação | `login_central_de_documenta_es` | Todos | ✅ Pronta |
| Admin Portal | `dashboard_administrador_refinado` | Admin/Equipe interna | ✅ Pronta (usar versão refinada) |
| Documentos | `gerenciamento_de_documenta_es_refinado` | Admin/Equipe interna | ✅ Pronta |
| Documentos | `nova_documenta_o_refinado` | Admin/Equipe interna | ✅ Pronta |
| Documentos | `detalhes_do_documento_refinado` | Admin/Equipe interna | ✅ Pronta |
| Documentos | `detalhes_do_documento_conte_do_nativo` | Admin/Equipe interna | ✅ Pronta (variante modo nativo) |
| Documentos | `visualiza_o_de_documento_nativa` | Aprovador | ✅ Pronta |
| Aprovação | `fluxo_de_aprova_o_de_documento` | Gestor do cliente/Admin | ✅ Pronta |
| Usuários | `gerenciamento_de_usu_rios` | Admin | ✅ Pronta |
| Auditoria | `trilha_de_auditoria` | Admin | ✅ Pronta |
| Portal do Cliente | `portal_do_cliente_in_cio` | Gestor do cliente/Cliente | ✅ Pronta |
| Portal do Cliente | `biblioteca_de_documentos_cliente` | Cliente | ⚠️ Pronta, mas usa sidebar do Admin Portal — trocar pela sidebar reduzida do Portal do Cliente na implementação |
| Governança | `portal_de_governan_a_corporativa` | — | ⚠️ Apenas `DESIGN.md` (design system), sem wireframe de tela — funcionalidade ainda não especificada, tratar como item de backlog futuro |

**Ação recomendada antes do Sprint 0:** revisar `biblioteca_de_documentos_cliente` e regerar essa tela no Stitch com a sidebar correta do Portal do Cliente (Início, Meus documentos, Pendentes de aceite, Projetos, Notificações, Minha conta), já que o export atual reaproveita por engano o menu do Admin Portal.
