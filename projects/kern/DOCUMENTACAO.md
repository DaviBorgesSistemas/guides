# Kern (Central de Documentações) — Documentação do Projeto

O **Kern** é uma plataforma web SaaS B2B multi-tenant de gestão documental e governança: uma empresa operadora publica documentos técnicos/contratuais para vários clientes, com fluxo formal de aprovação/aceite e trilha de auditoria. Público: empresas de serviços técnicos recorrentes (engenharia, consultoria, infraestrutura, TI) e seus clientes contratantes.
**Estado:** protótipo visual pronto (17 telas exportadas do Google Stitch) + documentação de arquitetura e proposta comercial. O desenvolvimento full-stack **ainda não começou** (a proposta cita "próxima etapa").

---

## 1. Visão geral e objetivo

### Problema (conforme `PROPOSTA.md`)
- Documentos técnicos trocados por e-mail, sem controle de versão confiável.
- Aprovações informais ("ok, pode seguir"), sem registro de quem aprovou e sobre qual versão.
- Sem visibilidade centralizada de pendências de aceite do cliente.
- Sem trilha de auditoria para disputas ou auditorias externas.
- Cada cliente pede um formato diferente de acompanhamento, gerando retrabalho.

### Proposta de valor
Dois ambientes conectados — **Portal Administrativo** (equipe interna) e **Portal do Cliente** (isolado por empresa) — com **fluxo de aprovação formal** (Aprovar / Reprovar com justificativa obrigatória) e **trilha de auditoria exportável em CSV**. Isolamento total de dados entre clientes é descrito como princípio central.

### Hierarquia de domínio
`Cliente (tenant) -> Projeto -> Documento -> Versão -> Aprovação`, mais Comentários e Logs de Auditoria.

### Perfis de acesso (RBAC)

| Perfil | Vínculo | Acesso |
|---|---|---|
| Administrador | Central Interna | Total: clientes, projetos, documentos, aprovações, usuários, auditoria, configurações |
| Equipe interna | Central Interna | Cria/edita documentação e participa de aprovações; sem gestão de usuários/configurações globais |
| Gestor do cliente | Empresa cliente | Aprova/reprova em nome do cliente; vê tudo do próprio tenant |
| Cliente | Empresa cliente | Visualiza/baixa documentos do próprio projeto, aceita pendências, envia evidências, fala com consultor |

---

## 2. Conteúdo da pasta

| Arquivo | Tipo | Para que serve |
|---|---|---|
| `ARQUITETURA.md` (~55 KB) | Documento técnico | Decisões tecnológicas justificadas, arquitetura, estrutura de pastas, modelo de dados, endpoints, auth, boas práticas, roteiro de 10 sprints, inventário de telas |
| `PROPOSTA.md` (~9 KB) | Proposta comercial | Resumo executivo, problema, solução, perfis, escopo, cronograma e próximos passos |
| `STITCH-PROMPTS.md` (~52 KB) | Prompts (inglês) | Conjunto de prompts para regenerar cada tela/modal no Google Stitch |

---

## 3. Funcionalidades, telas e fluxos

### 3.1 Fluxo ponta a ponta
1. Admin/Equipe interna faz login e cria uma **Nova documentação** (cliente, projeto, metadados, upload, visibilidade, se exige aceite).
2. O documento entra em revisão/pendente e aparece na fila de aprovações.
3. Um aprovador (Gestor do cliente ou Admin) revisa (preview PDF ou conteúdo nativo HTML) e decide **Aprovar** ou **Reprovar** (reprovação exige justificativa); notificação automática.
4. Aprovado, o documento é publicado na biblioteca; se exige aceite, fica como pendente no Portal do Cliente até confirmação.
5. Toda ação relevante (upload, publicação, nova versão, aprovação, mudança de permissão) vai para a trilha de auditoria (usuário, timestamp, IP, status).

### 3.2 Máquina de estados do documento
`rascunho -> em_revisao -> pendente -> aprovado | rejeitado -> arquivado` (campo `current_status`). A decisão incide sempre sobre uma **versão** específica (`document_versions.status`: pendente/aprovado/rejeitado), nunca sobre o documento genérico.

### 3.3 Inventário de telas
O `ARQUITETURA.md` lista o protótipo exportado (pastas do export Stitch); o `STITCH-PROMPTS.md` amplia com telas ainda não desenhadas.

**Telas do protótipo exportado (ARQUITETURA.md, Parte 5):**

| Módulo | Tela | Perfil | Observação |
|---|---|---|---|
| Autenticação | Login | Todos | Pronta |
| Admin | Dashboard administrador (refinado) | Admin/Equipe | Pronta |
| Documentos | Gerenciamento de documentações (listagem com filtros) | Admin/Equipe | Pronta |
| Documentos | Nova documentação (formulário) | Admin/Equipe | Pronta |
| Documentos | Detalhes do documento + variante "conteúdo nativo" | Admin/Equipe | Pronta |
| Documentos | Visualização de documento nativa | Aprovador | Pronta |
| Aprovação | Fluxo de aprovação (modo foco, sem sidebar) | Gestor/Admin | Pronta |
| Usuários | Gerenciamento de usuários | Admin | Pronta |
| Auditoria | Trilha de auditoria | Admin | Pronta |
| Portal do Cliente | Início | Gestor/Cliente | Pronta |
| Portal do Cliente | Biblioteca de documentos | Cliente | Pronta, mas usa por engano a sidebar do Admin |
| Governança | Portal de governança corporativa | — | Só `DESIGN.md` (design system), sem wireframe; item de backlog |

**Prompts Stitch (`STITCH-PROMPTS.md`), resumo por seção:**

- **A. Autenticação (3):** A1 Login (card centralizado 440px, e-mail/senha, "Esqueci minha senha"); A2 Recuperar senha (inclui estado "Link enviado", expira em 30 min); A3 Aceite de convite (nome, senha com indicador de força, estado "convite expirado").
- **B. Admin Portal (14):** B1 Dashboard (sidebar 280px com 8 itens, 4 KPIs, tabela "Aprovações Pendentes", timeline de atividade); B2 Listagem de documentações (filtros por cliente/projeto/tipo/status/data, ações ao hover); B3 Nova documentação (3 cards: identificação, conteúdo, arquivos; painel lateral de publicação com toggle "Exige aceite" e visibilidade; rodapé fixo Cancelar/Salvar rascunho/Publicar); B4 Detalhes do documento (metadados, histórico, barra Aprovar/Reprovar, conteúdo HTML nativo, comentários, modal de reprovação); B5 variante compacta de B4; B6 Fluxo de aprovação em modo foco (preview A4 com marca d'água "REVISÃO TÉCNICA", painel de instruções, painel de decisão, modal "Ação Concluída"); B7 variante de B6 com conteúdo HTML nativo; B8 Usuários e permissões (KPIs, tabela, 4 perfis de exemplo); B9 Trilha de auditoria (KPIs, filtros, exportar CSV, tabela de logs); B10 Detalhes do cliente; B11 Detalhes do projeto (progresso circular, linha do tempo); B12 Fila de aprovações pendentes (tabela + visão kanban alternativa); B13 Configurações (abas Geral, Segurança e Acesso, Notificações, Integrações, Marca, Backup e Retenção); B14 Meu perfil.
- **C. Portal do Cliente (6):** C1 Início (sidebar reduzida: Início, Meus documentos, Pendentes de aceite, Projetos, Notificações, Minha conta); C2 Biblioteca (já com a sidebar correta; estado vazio); C3 Pendentes de aceite (cartões com "Aceitar e Assinar"; aviso de 5 dias úteis; estado "Tudo em dia!"); C4 Projetos (cartões com progresso); C5 Notificações (abas, não lidas, "Marcar todas como lidas"); C6 Minha conta.
- **D. Modais (6):** D1 Reprovar documento (motivo mínimo 20 caracteres); D2 Convidar usuário (link válido 72 h); D3 Menu de ações do usuário; D4 Detalhe de evento de auditoria (payload JSON, hash SHA-256); D5 Nova versão (sugestão semântica, reiniciar fluxo de aprovação); D6 Confirmar arquivamento.

Os prompts trazem a ordem de geração recomendada (A, B, C, D) e a prioridade de implementação sugerida: modais D1–D6, depois B10–B12, depois A2–A3, B13–B14 e C3–C6.

---

## 4. Arquitetura e tecnologias

### 4.1 Stack escolhida (e alternativas descartadas)

| Camada | Escolha | Alternativas comparadas | Justificativa resumida |
|---|---|---|---|
| Front-end | Next.js 14+ (React 18, TypeScript, App Router) | Flutter Web, Vue/Nuxt | Ecossistema para dashboards densos (TanStack Table, shadcn/ui, React Hook Form), HTML real para visualização nativa, acessibilidade |
| Back-end | Node.js + NestJS + TypeScript (adapter Fastify) | Go, Django, Spring Boot; Express/Fastify puros | Guards/Interceptors para RBAC por papel e tenant, tipagem ponta a ponta |
| Banco | PostgreSQL | MongoDB, MySQL | FKs, Row-Level Security opcional, queries relacionais, particionamento de auditoria |
| ORM | Prisma | TypeORM, Drizzle | Schema único, extensão/middleware de escopo automático por `tenant_id` |
| Estado no front | TanStack Query + Zustand | Redux Toolkit, Context | Cache/invalidação de listagens; Zustand para wizard e UI |
| Arquivos | Cloudflare R2 (ou AWS S3) com URLs assinadas | bytea no banco, disco local | Custo previsível, sem egress, visibilidade resolvida na geração da URL |
| Fila/cache | Redis + BullMQ | — | Notificações assíncronas e cache de listagens |
| Hospedagem | API em Railway ou Render; front na Vercel; arquivos no R2 | — | Deploy via Docker, previews por PR |

### 4.2 Diagrama de arquitetura (resumo do original em ASCII)

```mermaid
flowchart TD
  A[Next.js: Admin Portal e Portal do Cliente] -->|HTTPS + JWT Bearer| B[API NestJS/Fastify<br/>Helmet, CORS, RateLimit<br/>JwtAuthGuard, RolesGuard, TenantGuard<br/>AuditInterceptor global]
  B --> C[Controllers: tenants/projects, documents/versions, approvals, users/invitations, audit]
  C --> D[Camada de serviços]
  D --> E[Prisma com escopo por tenant_id]
  E --> F[(PostgreSQL com RLS)]
  E --> G[(Redis: cache e filas BullMQ)]
  D --> H[(Cloudflare R2: arquivos e versões)]
```

- **AuditInterceptor:** captura toda mutação (POST/PATCH/DELETE em documentos, aprovações, usuários, permissões) e grava em `audit_logs` (usuário, ação, IP, tenant, recurso), sem depender de cada módulo.
- **BullMQ/Redis:** envia notificações (e-mail/painel) de forma assíncrona.

### 4.3 Estrutura de pastas planejada
- **`kern-web/` (Next.js):** `app/(auth)` (login, forgot-password, accept-invite), `app/(admin)` (dashboard, clients, projects, documents, approvals, users, audit, settings), `app/(client)` (home, documents, account), `components/` (ui, layout, data-table, document-viewer, approval-panel), `features/<domínio>/{api,hooks,types}`, `lib/` (api-client, auth), `stores/` (ui-store, wizard), `styles/globals.css`.
- **`kern-api/` (NestJS):** `common/` (guards, decorators, interceptors, filters, pipes), `modules/` (auth, tenants, projects, documents, approvals, comments, users, audit, notifications, storage), `jobs/notifications.processor.ts`, `prisma/schema.prisma`, `Dockerfile`, `.env.example`.

### 4.4 Modelo de dados
Relações: `tenants` 1:N `users`; `tenants` 1:N `projects` 1:N `documents` 1:N `document_versions` 1:N `approvals`; `documents` 1:N `document_comments` e N:N `document_tags` (via `document_tag_links`); `audit_logs` (append-only, recurso polimórfico) e `invitations`.

| Tabela | Campos-chave | Observações |
|---|---|---|
| `tenants` | id, name, `is_internal`, status (active/suspended) | A operadora é um tenant com `is_internal = true` |
| `users` | tenant_id, email (único), password_hash (argon2), role, job_title, is_active, last_login_at | Índice (tenant_id, role) |
| `projects` | tenant_id, name, status (active/completed/archived) | |
| `documents` | tenant_id, project_id, title, type, category, description, visibility (publico/restrito), requires_client_acceptance, current_status, owner_id | Busca textual em title (`pg_trgm`) |
| `document_versions` | document_id, version_label, file_key, file_mime_type, file_size_bytes, native_content (JSONB), status, created_by | Único (document_id, version_label) |
| `approvals` | document_version_id, decided_by, decision, comments, decided_at | `comments` obrigatório na rejeição (regra de aplicação) |
| `document_comments` | document_id, author_id, parent_comment_id, body, attachment_key | Threads |
| `audit_logs` | tenant_id, actor_id, action, resource_type, resource_id, ip_address (INET), status (sucesso/atencao), metadata (JSONB) | Append-only; particionamento mensal recomendado em alto volume |
| `invitations` | tenant_id, email, role, token_hash (único), invited_by, expires_at, accepted_at | |

Ações de auditoria previstas: `document_uploaded`, `document_published`, `new_version_created`, `document_approved`, `document_rejected`, `permission_changed`, `document_downloaded`.

### 4.5 API REST (resumo)
Todas as rotas exigem `Authorization: Bearer`, exceto login e refresh. Rotas "restritas" exigem `admin` ou `equipe_interna`.

| Grupo | Rotas |
|---|---|
| Auth | `POST /auth/login`, `/auth/refresh`, `/auth/invitations/:token/accept`, `/auth/logout` |
| Tenants (restrito) | `GET/POST /tenants`, `GET/PATCH /tenants/:id` |
| Projects | `GET /projects?tenantId=`, `POST /projects` (restrito), `GET /projects/:id` |
| Documents | `GET /documents` (filtros tenantId, projectId, type, status, publishedFrom/To), `POST /documents` (restrito), `GET/PATCH /documents/:id`, `POST/GET /documents/:id/versions`, `POST /documents/:id/archive`, `GET /documents/:id/download-url`, `POST/GET /documents/:id/comments` |
| Approvals | `GET /approvals/pending`, `GET /approvals/:documentVersionId`, `POST /approvals/:documentVersionId/decide` (erros 400 sem comentário na rejeição, 409 se já decidida) |
| Users (restrito) | `GET /users`, `POST /users/invitations`, `PATCH/DELETE /users/:id` |
| Audit (restrito, leitura) | `GET /audit`, `GET /audit/export` (CSV) |

O original traz exemplos de corpo para `POST /documents` (201 com status `rascunho` e versão `pendente`) e para a decisão de aprovação.

### 4.6 Autenticação e autorização
- **Access Token JWT:** 15 min, em memória (nunca localStorage), claims `user_id`, `role`, `tenant_id` (`null` para a Central Interna).
- **Refresh Token:** 7 dias, cookie `HttpOnly` + `Secure` + `SameSite=Strict`, guardado como hash no banco (revogável).
- **Convite:** token de uso único (hash), expiração de exemplo 72 h, senha definida pelo convidado.
- **Cadeia por requisição:** `JwtAuthGuard` -> `RolesGuard` -> `TenantGuard` (admin e equipe interna têm acesso cross-tenant) -> `AuditInterceptor` (pós-execução).

### 4.7 Segurança, performance, testes e DevOps
- **Segurança:** validação em ambas as camadas (Zod no front, class-validator no back), Prisma parametrizado, isolamento por TenantGuard + RLS, rate limit (ex.: 100 req/min por IP em login), CORS restrito, upload com validação de MIME real, limite de 50 MB e antivírus assíncrono, URLs de download com expiração curta (ex.: 5 min).
- **Performance:** cache Redis (ex.: 30 s) invalidado nas mutações, índices compostos, paginação server-side obrigatória, geração assíncrona de preview quando o arquivo não for PDF.
- **Testes:** unitários de Services (transições de status, justificativa obrigatória), integração de Guards (bloqueio cross-tenant), componentes (`document-viewer`, `approval-panel`) e E2E com Playwright (criar -> aprovar -> aceite).
- **DevOps:** Dockerfile multi-stage, docker-compose local (Postgres, Redis, MinIO), GitHub Actions (lint, testes, build), deploy a partir de `main` em Railway e Vercel. Variáveis: `DATABASE_URL`, `REDIS_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `S3_*`, `SMTP_*`. Commits em Conventional Commits.

---

## 5. Design / identidade visual

| Token | Valor |
|---|---|
| Primária | `#002045`; primary-container `#1A365D` |
| Secondary-container (prompts) | `#D5E2E9` |
| Fundo | `#F7FAFC` |
| Erro | `#BA1A1A`; error-container `#FFDAD6` (prompts) |
| Tipografia | Inter (400/500/700); ícones Material Symbols Outlined |
| Arredondamento | 0.125rem padrão; 0.25–0.5rem em cards/botões |
| Espaçamento | grid de 8px (xs 4, base 8, md 16, lg 24, xl 32) |
| Estilo | Material Design 3, tema claro, "Corporate Minimalism": sóbrio, sem gradientes, bordas finas em vez de sombras pesadas |

Layout padrão: sidebar fixa de 280px + topbar (~80px) + conteúdo; o Portal do Cliente usa sidebar reduzida (6 itens). O design system está formalizado em um `DESIGN.md` na pasta `portal_de_governan_a_corporativa` do export (não incluído nesta pasta) e deve ser portado para `styles/globals.css` no Sprint 0.

---

## 6. Como visualizar ou executar

Não há código executável nem HTML nesta pasta; só Markdown.
- **Telas:** o export do Stitch estaria em `C:\Users\DaviCezárioBorges\Downloads\sss\stitch_login_central_de_documenta_es\` (caminho citado em `ARQUITETURA.md`; não está no repositório).
- **Regenerar telas:** colar cada bloco de `STITCH-PROMPTS.md` no Google Stitch, seguindo a ordem A, B, C, D e usando a opção de manter consistência com telas já criadas.
- **Ambiente de desenvolvimento previsto (ainda não existente):** docker-compose com Postgres, Redis e MinIO.

---

## 7. Roadmap e próximos passos

**10 sprints semanais (~2,5 meses)** — o `ARQUITETURA.md` os numera de 0 a 9; o critério de aceite é a tela do protótipo funcionando contra a API real (não mockada).

| Sprint | Entrega (ARQUITETURA.md) |
|---|---|
| 0 | Setup: monorepo, Docker Compose, CI, schema Prisma inicial, scaffolding Next.js com tokens do design |
| 1 | Auth + Tenants: login, refresh, Guards, CRUD de tenants, tela de Login |
| 2 | Usuários e convites por e-mail |
| 3 | Projetos e documentos (metadados), wizard "Nova documentação", listagem |
| 4 | Upload e versionamento (URLs assinadas), `document-viewer` |
| 5 | Fluxo de aprovação, fila de pendentes, tela dedicada |
| 6 | Comentários e notificações assíncronas (BullMQ) |
| 7 | Portal do Cliente: dashboard, biblioteca, pendentes de aceite |
| 8 | Trilha de auditoria: AuditInterceptor, listagem, exportação CSV |
| 9 | Polimento, RLS, E2E, revisão de segurança, deploy (Railway + Vercel + R2) |

**Próximos passos da proposta:** (1) validar escopo e cronograma; (2) definir infraestrutura (hospedagem, domínio, e-mail transacional); (3) iniciar a Sprint 0.
**Ação recomendada antes do Sprint 0:** regerar no Stitch a tela da biblioteca do cliente com a sidebar correta (o `STITCH-PROMPTS.md` já traz o prompt corrigido).
**Fora de escopo nesta fase (PROPOSTA.md):** faturamento integrado, assinatura eletrônica avançada com certificado digital, app mobile nativo, portal de "Governança Corporativa". **Entregáveis previstos:** os dois portais, autenticação com convites, armazenamento com versionamento (PDF, DOCX, imagens), notificações por e-mail/painel, infraestrutura com backups e monitoramento básico.

---

## 8. Lacunas e inconsistências

1. **Contagem de telas:** a proposta e a arquitetura falam em 17 telas, mas a tabela de inventário lista 12 linhas (11 prontas + governança só com DESIGN.md); o mapeamento exato das 17 não está documentado.
2. **Cronograma:** a `PROPOSTA.md` divide em 7 fases com "Fundação" nas semanas 1–2, "Estabilização" nas 9–10 etc., enquanto a `ARQUITETURA.md` usa Sprints 0–9; os agrupamentos não coincidem (ex.: proposta junta documentos em 3–4 e Comentários em 6, arquitetura separa em sprints 3, 4 e 6; proposta tem "Governança" na semana 8, arquitetura na sprint 8 — 0-indexada, ou seja, semana 9).
3. **Modelo de dados vs. prompts Stitch:** os prompts mostram funcionalidades sem tabelas/endpoints correspondentes na arquitetura: notificações (listagem/"marcar como lidas"), 2FA, sessões ativas, configurações (marca, backup e retenção, integrações), plano e faturamento do cliente (storage, renovação), CNPJ/razão social/endereço do tenant, progresso e marcos do projeto, prioridade/SLA na fila de aprovações, "Aceitar e Assinar", "Enviar evidência", "Falar com consultor", estado "Pendente" de usuário, notas de versão. Em `tenants` só existem nome, `is_internal`, status e data.
4. **Aceite do cliente:** `requires_client_acceptance` existe, mas não há campo/endpoint específico para registrar o aceite (distinto da aprovação); o status "Publicado" aparece nos prompts mas não em `current_status`.
5. **"Código React atual":** o `STITCH-PROMPTS.md` afirma documentar "cada tela implementada no código React", enquanto o `ARQUITETURA.md` diz que não contém código e a proposta indica que só há protótipo visual; não há código nesta pasta.
6. **Expiração de URLs assinadas:** 5 minutos na arquitetura vs. campo "Dias de expiração de URLs assinadas = 5" na tela de Configurações (B13).
7. **Arquivamento:** o prompt D6 diz reversível em até 30 dias pelo histórico de auditoria; a arquitetura só prevê `POST /documents/:id/archive` sem reversão.
8. **Auditoria "imutável / ledger interno / hash SHA-256"** (D4) não aparece no modelo `audit_logs` (sem campo de hash).
9. **Convite:** a arquitetura diz que Admin ou Gestor do cliente cria convites, mas os endpoints de `/users` são marcados como restritos a admin/equipe interna.
10. **Dados de exemplo inconsistentes entre telas** (clientes e nomes fictícios variam), esperado em protótipo, mas sem fonte única de mock.
11. Falta definição de: provedor de e-mail transacional, estimativa de custos/preço, requisitos de LGPD/retenção, política de senha (só "mínimo 8, letras e números" no prompt A3), versão mobile (prompts citam barra mobile, arquitetura diz desktop-first).
12. A proposta marca elementos com emojis e um item "Governança Corporativa" sem especificação funcional.

---

## 9. Fontes

- `C:\Projetos\mine\guides\projects\kern\ARQUITETURA.md`
- `C:\Projetos\mine\guides\projects\kern\PROPOSTA.md`
- `C:\Projetos\mine\guides\projects\kern\STITCH-PROMPTS.md`
