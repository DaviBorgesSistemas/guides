# Music School Admin Dashboard — Documentação

Dashboard administrativo desktop-first para escola de música (conservatório/escola de instrumentos), com **Next.js (React/TypeScript)** no front-end e **NestJS (Node/TypeScript)** no back-end. Público: secretaria, coordenação pedagógica, instrutores e alunos/responsáveis. Estado: **planejamento (documento de arquitetura) com UI já gerada no Google Stitch** (~30 telas); a pasta contém só documentação, **sem código-fonte**.

## 1. Visão geral e objetivo

- **Problema/escopo**: gestão de uma escola de música: alunos (inclusive menores, com responsáveis), instrutores, turmas individuais e em grupo, matrículas, agenda recorrente, presença, mensalidades e inadimplência, materiais didáticos, avaliações de progresso, recitais/eventos e notificações em tempo real.
- **Perfis de acesso**: `admin` (acesso total), `instructor` (suas turmas/alunos/avaliações), `student` e `guardian` (dados próprios/do dependente, majoritariamente leitura).
- **Contexto declarado**: uso majoritário em navegador de trabalho (até 8 h/dia pela secretaria), carga "moderada e previsível" (dezenas a poucas centenas de usuários simultâneos), forte consistência transacional (matrícula, turma, pagamento) e dados sensíveis de menores (LGPD).
- **Proposta**: uma única base TypeScript ponta a ponta (DTOs/validação compartilháveis), PostgreSQL transacional, estética "clássica-moderna" (Melodic Enterprise). Versão mobile mínima via PWA responsivo do próprio Next.js.

## 2. Conteúdo da pasta

| Arquivo | Tipo | Para que serve |
|---|---|---|
| `ARQUITETURA.md` (~86 KB) | Documentação técnica | 5 partes: decisões tecnológicas, arquitetura (diagrama, pastas, banco, API, auth), boas práticas, roteiro de 11 sprints, prompt de UI para o Stitch |
| `STITCH.md` | Registro de projeto de UI | Link do projeto no Google Stitch, conceito, design system "Melodic Enterprise" e thumbnail |
| `DOCUMENTACAO.md` | Este documento | Síntese das fontes acima |

## 3. Funcionalidades, telas e fluxos

### 3.1 Módulos funcionais (pastas de rota do front e módulos do back)

Auth, Users, Students, Instructors, Classes, Enrollments, Schedule (sessões), Attendance, Payments, Materials, Assessments, Events, Notifications, Settings.

### 3.2 Regras de negócio explícitas nas fontes

- Matrícula só existe com aluno e turma; matrícula ativa duplicada é impedida (índice único parcial); turma lotada retorna `409`.
- Criar turma valida **conflito de agenda do instrutor** (`400`); excluir turma com matrículas ativas retorna `409` e turma com histórico é arquivada.
- Criar matrícula gera automaticamente a primeira cobrança; a operação "criar matrícula + primeira cobrança + decrementar vaga" deve ser atômica (`prisma.$transaction`); vagas sob concorrência com `SELECT ... FOR UPDATE`.
- Mensalidades: job mensal gera cobranças; lembrete de aula 24 h antes; marcação de inadimplência após N dias de atraso.
- Exclusão de aluno é lógica (soft delete -> `enrollment_status = inactive`).
- Escopo além do papel: instrutor só vê suas turmas e alunos; responsável só vê alunos vinculados via `guardians_students` (verificado na camada de serviço).
- Cadastro de usuário é feito somente por admin (sem auto-cadastro público).

### 3.3 Telas previstas (Parte 5 de `ARQUITETURA.md`)

| # | Tela | Conteúdo resumido |
|---|---|---|
| 1 | Login | Painel dividido: ilustração musical (partitura, silhuetas, dourado sobre indigo) e formulário com botão dourado |
| 2 | Dashboard (Admin) | 4 KPIs (alunos ativos, receita do mês, inadimplência, turmas ativas), gráfico de receita de 12 meses, "Próximas aulas de hoje", pagamentos pendentes, atividade recente |
| 3 | Listagem de alunos | Filtros (nome, status, instrumento), tabela densa com status e responsável, paginação, "+ Novo Aluno" |
| 4 | Wizard de nova matrícula | 4 etapas: dados do aluno, responsável (se menor), escolha de turma (cards com vagas/horário/instrutor/preço), confirmação de pagamento |
| 5 | Perfil do aluno | Abas Visão Geral, Matrículas/Turmas, Frequência, Pagamentos, Avaliações |
| 6 | Listagem de turmas | Toggle grade/lista, cards com ocupação (ex.: 8/10 vagas), "+ Nova Turma" |
| 7 | Agenda | Calendário semanal, filtro por instrutor, drawer de sessão (registrar presença, reagendar, cancelar) |
| 8 | Financeiro | KPIs, tabela de cobranças com "Marcar como Pago", relatórios (receita por instrumento, inadimplência) |
| 9 | Materiais didáticos | Lista por turma com upload drag-and-drop |
| 10 | Avaliações/progresso | Formulário (notas técnica e teórica 0-10, comentários) e gráfico de evolução |
| 11 | Eventos/recitais | Grid de cards com inscritos "24/40", detalhe e inscrição de aluno |
| 12 | Configurações | Abas Perfil, Escola, Usuários e Permissões, Notificações |
| 13 | Portal do instrutor (mobile/tablet) | Bottom navigation (Agenda, Minhas Turmas, Alunos, Perfil), "Minha Agenda de Hoje" |
| 14 | Portal do aluno/responsável (mobile) | Bottom navigation (Início, Minhas Aulas, Pagamentos, Materiais), próxima aula, status de pagamento |

Componentes: StatusBadge, DataTable, KPICard, StudentAvatar, ClassCard, CalendarEventBlock, Sidebar colapsável, StepperWizard, NotificationDropdown, EmptyState, ConfirmDialog. Microinterações: hover de linhas, skeletons, transição de steps (200 ms), toasts, drawer lateral.

Responsividade: Desktop 1440 px+ (Sidebar 280 px); Tablet 768-1439 px (Sidebar compacta de 72 px, KPIs 2x2); Mobile até 767 px (Bottom Navigation, listagens em cards, wizard em tela cheia).

### 3.4 Autenticação e autorização

- Login com `argon2.verify`; Access Token JWT de 15 min (claims `sub`, `role`, `exp`) em memória; Refresh Token de 7 dias, guardado com hash em tabela `refresh_tokens`, entregue em cookie `HttpOnly; Secure; SameSite=Strict`; interceptor Axios renova ao receber `401`.
- Nunca armazenar tokens em `localStorage`/`sessionStorage`.
- NestJS: `JwtAuthGuard` + `RolesGuard` (`@Roles('admin')`), aplicados globalmente por `APP_GUARD`, exceto rotas `@Public()`.
- Fluxos de senha: `forgot-password` e `reset-password`; novo usuário recebe e-mail com link de definição de senha (reaproveitando `reset-password`).

### 3.5 Tempo real e jobs

- **Socket.IO** com rooms `user:<id>`, `class:<id>`, `role:admin`; eventos `payment_received`, `class_rescheduled`, `overdue_alert`, `new_enrollment`; Redis Pub/Sub para múltiplas instâncias.
- **Jobs** (`@nestjs/schedule`, ou worker dedicado com BullMQ): `billing.job.ts` (cobrança mensal), `reminders.job.ts` (lembretes), `overdue.job.ts` (inadimplência). Tarefas pesadas sempre em fila, nunca síncronas na requisição.

## 4. Arquitetura e tecnologias

### 4.1 Decisões tecnológicas

| Camada | Escolha | Alternativas comparadas | Justificativa resumida (do original) |
|---|---|---|---|
| Front-end | Next.js 14+ (React 18, TS, App Router) | Flutter Web, Vue/Nuxt | Ecossistema de dashboards, SSR/SEO, HTML acessível, bundle por rota |
| Back-end | NestJS (Node, TS) com adapter Fastify | Go, Django, Spring Boot; Express/Fastify puros | Estrutura modular, Guards/RBAC, TS compartilhado, carga moderada |
| Banco | PostgreSQL | MongoDB, MySQL | ACID, FKs, JSONB, ranges, relatórios analíticos |
| ORM | Prisma | TypeORM, Drizzle | `schema.prisma` único, tipos gerados, `$transaction` |
| Estado front | TanStack Query + Zustand | Redux Toolkit, Context | Cache de servidor + estado de UI simples |
| Tempo real | Socket.IO | SSE | Rooms, fallback long-polling, integração Nest |
| Auth | JWT + Refresh em cookie HttpOnly + RBAC | - | Ver 3.4 |
| UI | shadcn/ui, Tailwind, TanStack Table, React Hook Form + Zod, Recharts, FullCalendar/React Big Calendar, lucide-react | - | Citados na estrutura e nos sprints |
| Armazenamento | Cloudflare R2 ou AWS S3 (URLs assinadas) | - | Fotos, materiais, partituras PDF |
| Cache/filas | Redis (+ BullMQ) | - | Cache de listagens, filas, pub/sub |
| Hospedagem | Back: Railway ou Render; Front: Vercel | - | Deploy Docker, integração Next.js |

### 4.2 Diagrama (resumo textual)

```
Cliente Next.js (Painel Admin | Painel Instrutor | Portal Aluno/Responsável PWA)
   api_client.ts (HTTPS + JWT)         socket_client.ts (WSS Socket.IO)
                  |                                |
                  v                                v
        API (NestJS + Fastify; Helmet, CORS, RateLimit; JwtAuthGuard, RolesGuard)
        |-- Controllers REST |-- Gateway Socket.IO |-- Jobs agendados
                 \________ Camada de Serviços (students, classes, enrollments,
                           payments, schedule, notifications) ________/
                                      |
                        Acesso a dados (Prisma)
                         |                    |
                    PostgreSQL            Redis (cache, BullMQ, pub/sub)
         Cloudflare R2 / S3 (upload por URL assinada)
```

### 4.3 Estrutura de pastas

- **Front** (`music-school-admin-web`): `app/` com grupos `(auth)` (login, forgot-password) e `(dashboard)` (layout com Sidebar 280 px + Topbar; dashboard, students, instructors, classes, enrollments, schedule, payments, materials, assessments, events, settings) e `api/` (BFF opcional); `components/` (ui, layout, data-table, charts); `features/<domínio>/` (api.ts, hooks.ts, types.ts); `lib/` (api-client, socket-client, auth); `stores/` (ui-store, wizard-store); `styles/globals.css` (tokens via CSS vars).
- **Back** (`music-school-admin-api`): `src/` com `main.ts`, `app.module.ts`, `common/` (guards, decorators, filters, interceptors, pipes), `modules/` (auth, users, students, instructors, classes, enrollments, schedule, attendance, payments, materials, assessments, events, notifications), `jobs/`, `prisma/` (service e schema), `config/` (validação de env com Joi/Zod); `prisma/migrations/`; `test/` (e2e com Supertest); `Dockerfile`.

### 4.4 Modelo de dados (PostgreSQL)

Relações: `users` (auth) 1:1 com `students` e `instructors` (aluno menor pode não ter `user`); `guardians_students` (N:N); `classes` (individual/grupo, com instrutor e instrumento) <- `enrollments` (N:N aluno-turma) -> `payments`; `classes` -> `class_sessions` -> `attendance`; `classes` -> `materials`; `students` -> `assessments`; `events` <- `event_registrations`; `notifications` por usuário.

| Tabela | Campos principais | Índices / constraints notáveis |
|---|---|---|
| `users` | email, password_hash (argon2), full_name, role (admin/instructor/student/guardian), avatar_url, is_active | UNIQUE email; INDEX role |
| `students` | user_id (nulo p/ menor), full_name, birth_date, document_number (CPF), phone, enrollment_status (active/inactive/suspended), notes | INDEX status; GIN `pg_trgm` em full_name |
| `guardians_students` | guardian_user_id, student_id, relationship | UNIQUE(guardian, student) |
| `instructors` | user_id UNIQUE, specialties JSONB, bio, hourly_rate | - |
| `instruments` | name UNIQUE | - |
| `classes` | name, instructor_id, instrument_id, type (individual/group), capacity, weekday 0-6, start_time, duration_minutes (50), monthly_price, status (active/archived) | INDEX(instructor_id, weekday, start_time) |
| `enrollments` | student_id, class_id, status (active/cancelled/completed), started_at, ended_at | UNIQUE parcial (student, class) WHERE status='active'; INDEX class_id |
| `class_sessions` | class_id, session_date, start_time, duration_minutes, status (scheduled/completed/cancelled), room | UNIQUE(class_id, session_date); INDEX(session_date, start_time) |
| `attendance` | session_id, student_id, present, notes | UNIQUE(session_id, student_id) |
| `payments` | enrollment_id, reference_month, amount, due_date, paid_at, status (pending/paid/overdue/cancelled), payment_method (pix/card/boleto/cash) | UNIQUE(enrollment_id, reference_month); INDEX(status, due_date) |
| `materials` | class_id, title, file_url, uploaded_by | INDEX class_id |
| `assessments` | student_id, class_id, instructor_id, assessment_date, technical_score, theory_score (0-10), comments | INDEX(student_id, date DESC) |
| `events` / `event_registrations` | título, descrição, data, local, capacidade / inscrições | UNIQUE(event_id, student_id) |
| `notifications` | recipient_id, type (payment_received, class_rescheduled, overdue_alert, new_enrollment), payload JSONB, read_at | INDEX por destinatário e leitura |

O original inclui o script SQL completo (extensões `pgcrypto` e `pg_trgm`, CHECKs de enums, `ON DELETE` por tabela).

### 4.5 API REST

Prefixo `/api/v1`; Bearer obrigatório nas rotas protegidas; erros em `{ "error": { "code", "message" } }`.

| Módulo | Rotas (resumo) |
|---|---|
| Auth | `POST /auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password` |
| Users | `GET`/`POST /users` (admin), `PATCH /users/me`, `PATCH /users/:id/deactivate` |
| Students | `GET /students?page=&search=&status=`, `POST`, `GET/PATCH/DELETE /students/:id` |
| Instructors | `GET`/`POST /instructors`, `GET/PATCH /instructors/:id`, `GET /instructors/:id/availability?date=` |
| Classes | `GET /classes?instrument=&instructor_id=&status=`, `POST`, `GET/PATCH/DELETE /classes/:id` |
| Enrollments | `GET /enrollments`, `POST /enrollments`, `PATCH /enrollments/:id/cancel` |
| Schedule | `GET /schedule?from=&to=&instructor_id=`, `POST /schedule/sessions/:id/reschedule`, `/cancel`, `/attendance` |
| Payments | `GET /payments`, `GET /payments/:id`, `PATCH /payments/:id/mark-paid`, `GET /payments/reports/overdue`, `GET /payments/reports/revenue` |
| Materials | `GET`/`POST /classes/:classId/materials` (multipart), `DELETE /materials/:id` |
| Assessments | `GET /students/:studentId/assessments`, `POST /assessments` |
| Events | `GET`/`POST /events`, `POST /events/:id/register` |
| Notifications | `GET /notifications`, `PATCH /notifications/read` |
| WebSocket | `wss://api.exemplo.com/ws?token=<access_token>` (Socket.IO), eventos da seção 3.5 |

### 4.6 Segurança, performance, testes e DevOps

- **Segurança**: `class-validator` + Zod/React Hook Form; Prisma sem `$queryRawUnsafe` com input; `@nestjs/throttler` (100 req/min geral, 5 req/min em login); CORS restrito; upload com validação de mimetype real e limite (ex.: 20 MB), URLs assinadas de curta duração; LGPD (minimização, logs de acesso a dados sensíveis, exportação/exclusão a pedido do responsável); Helmet.
- **Performance**: Redis para listas estáveis e contadores de vagas; `include`/`select` do Prisma contra N+1; paginação sempre; Server Components por padrão; `staleTime` por tipo de dado; `@tanstack/react-virtual`; BullMQ para jobs pesados.
- **Testes**: Jest + Supertest (testcontainers), Vitest, React Testing Library, Playwright, `msw`.
- **Padrões**: ESLint + Prettier (monorepo opcional), Conventional Commits, PascalCase/kebab-case conforme tipo.
- **DevOps**: exemplos ilustrativos de Dockerfile multi-stage (node:20-alpine, `prisma generate`), docker-compose (api, postgres:16, redis:7) e GitHub Actions (lint, test, test:e2e, deploy).
- **Variáveis de ambiente**: `DATABASE_URL`, `REDIS_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `S3_BUCKET`/`S3_ACCESS_KEY`/`S3_SECRET_KEY`, `SMTP_HOST`/`SMTP_USER`/`SMTP_PASSWORD`, `ALLOWED_ORIGINS`, `PORT`.

## 5. Design / identidade visual ("Melodic Enterprise")

Conceito: combinar a estrutura funcional do Material Design 3 com estética "clássica-moderna" (elegância de conservatório). Projeto Stitch `7177640488207648010`, dispositivo Desktop, ~30 telas (dashboard admin, wizards, listagens, versões mobile), última atualização 2026-08-14.

| Token | Valor |
|---|---|
| Primária (Deep Indigo) | `#170338`; container/hover `#2d1b4e` |
| Secundária (Gold/Amber) | `#735c00`; container `#fed65b` (CTAs e destaques premium) |
| Fundo claro / cards | `#f8f9fa` / `#ffffff` |
| Texto principal / secundário | `#1a1a1a` / `#6b6b6b` |
| Sucesso / alerta / erro | `#2e7d32` / `#b45309` / `#c62828` |
| Títulos | EB Garamond (500/600) |
| Corpo, tabelas, botões | Inter (400/500/600) |
| Layout | Sidebar fixa 280 px (fundo indigo, item ativo com borda esquerda dourada), container máx. 1440 px, padding lateral 32 px, topbar com breadcrumb, busca global e notificações |
| Raios / sombra / grid | cards 16 px, botões/inputs 8 px; sombra `0 1px 3px rgba(23,3,56,0.08)`; grid 8 px |

## 6. Prompt do Stitch (Parte 5)

Um único prompt extenso, sem arquivo separado, que gera as 14 telas listadas em 3.3 com o design system acima, componentes reutilizáveis, microinterações e regras de responsividade. Serve para "gerar/expandir" mantendo consistência com o projeto Stitch existente.

## 7. Como visualizar ou executar

- Não há código executável. Ler `ARQUITETURA.md` e `STITCH.md` em visualizador Markdown; as telas estão no projeto Stitch (link em `STITCH.md`, requer acesso).
- Comandos citados para a implementação futura: `docker-compose up` (Postgres, Redis e API), `npm run dev` (front), `create-next-app`, `npx prisma generate`, `npm run lint`, `npm run test`, `npm run test:e2e`.

## 8. Roadmap (Parte 4, sprints de 7 dias)

| Sprint | Escopo | Critério de aceite principal |
|---|---|---|
| 0 | Ambiente (package.json, Docker, compose, `.env.example`, schema Prisma inicial, Next.js, CI) | `docker-compose up`; front exibe página; CI verde |
| 1 | Modelagem + usuários/auth (back) | Migration; login com tokens; `401` sem token |
| 2 | Design system, layout base e login (front) | Login integrado; Sidebar/Topbar; refresh automático |
| 3 | Módulo Alunos | Listagem paginada; wizard; perfil |
| 4 | Instrutores + Turmas | Valida conflito de horário; ocupação X/Y |
| 5 | Matrículas + Agenda | Respeita capacidade; calendário a partir da recorrência; reagendamento |
| 6 | Financeiro + jobs | Job mensal; marcar pago; relatório de inadimplência |
| 7 | Presença, materiais, avaliações | Presença por sessão; upload; notas |
| 8 | Notificações em tempo real + eventos | Notificação de pagamento e reagendamento; inscrição com capacidade |
| 9 | Portal aluno/responsável (reduzido) + KPIs | Dashboard com dados reais; escopo de guardian com `403` testado |
| 10 | E2E, polimento, deploy, documentação | Deploys em produção; Playwright no CI; checklist LGPD |

Total: 11 sprints (0 a 10), aproximadamente 77 dias (inferido: 11 x 7).

## 9. Lacunas e inconsistências

- **Contradição entre fontes**: `STITCH.md` diz "Ainda sem documentação de arquitetura própria — usar TEMPLATE.md", mas `ARQUITETURA.md` existe e é completo; além disso `STITCH.md` referencia `../TEMPLATE.md`, que não está nesta pasta (não verificado fora dela).
- **`refresh_tokens`**: citada no fluxo de login, mas ausente do schema SQL e da lista de tabelas.
- **Índice de matrículas**: a tabela descreve `UNIQUE(student_id, class_id, status)` parcial, enquanto o SQL cria `UNIQUE(student_id, class_id) WHERE status='active'`; se for implementar em Prisma, índices parciais exigem SQL manual na migration (inferido; o original não trata isso).
- **Geração de `class_sessions`**: a Sprint 5 diz que o calendário exibe sessões "geradas a partir da recorrência", mas não há job/endpoint que as gere, nem regra de horizonte (quantas semanas à frente), feriados ou férias.
- **Endpoints ausentes**: instrumentos (CRUD), vínculo de responsáveis (`guardians_students`) fora do `POST /students`, configurações da escola (nome/logo), exportação/exclusão de dados LGPD, remoção de inscrição em evento, edição/exclusão de avaliações, ajuste de cobrança/desconto, criação manual de cobranças. Telas (Configurações, busca global, "Próximas aulas de hoje", atividade recente) não têm endpoint dedicado.
- **Cadastro de aluno por perfil**: aluno/responsável fazem login, mas o fluxo de criação do `user` do aluno ou responsável a partir de `POST /students` não é detalhado; a Sprint 9 trata o portal como "versão reduzida" sem escopo claro.
- **Pagamentos**: `payment_method` lista pix/card/boleto/cash, mas não há integração com gateway ou geração de boleto/PIX; "dia configurado" de cobrança e "N dias" de inadimplência não têm onde ser configurados.
- **Tempo real**: `notifications.type` não inclui lembretes de aula nem eventos citados nos jobs; o evento WS `overdue_alert` depende de job, mas a persistência de preferências (aba Notificações) não é modelada.
- **Deploy**: back em "Railway ou Render" (decisão aberta); monorepo apenas sugerido ("se optar por monorepo").
- **Fastify + Socket.IO**: o documento adota o adapter Fastify, sem discutir compatibilidade com o gateway Socket.IO (apenas citado como "first-class support" do Nest).
- **Tamanho do Stitch**: ~30 telas geradas contra 14 telas descritas no prompt; sem mapeamento entre eles.
- **Tokens do Stitch vs prompt**: `STITCH.md` não lista cores de texto/estado, que só aparecem no prompt da Parte 5 (não é contradição, mas a fonte oficial dos tokens de estado é só o prompt).
- `hourly_rate` (repasse) existe no modelo, mas nenhum fluxo/relatório de folha ou repasse a instrutores é descrito.

## 10. Fontes

- `projects/fila/music-school-admin/ARQUITETURA.md` (lido integralmente, linhas 1-1186)
- `projects/fila/music-school-admin/STITCH.md`
