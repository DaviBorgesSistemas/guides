# Vistoria — Documentação Técnica

> Nome provisório. Plataforma de vistoria de imóveis: app offline para o vistoriador, painel administrativo (clientes, vistorias, financeiro), portal do cliente para ver e assinar o laudo, e landing page.
>
> Contexto de mercado: [PESQUISA.md](PESQUISA.md). Protótipos: [prototipo.html](prototipo.html) (landing, painel, portal) e [prototipo-app.html](prototipo-app.html) (app do vistoriador).
>
> ⚠️ O escopo ainda está amadurecendo. Este documento fixa as decisões que dependem pouco do escopo (stack, sync offline, modelo de dados central) e marca como **[a definir]** o que depende de decisões de produto.

## Índice

- [Visão do produto](#visão-do-produto)
- [Parte 1 — Decisões tecnológicas](#parte-1--decisões-tecnológicas)
- [Parte 2 — Arquitetura do sistema](#parte-2--arquitetura-do-sistema)
  - [2.1 Diagrama](#21-diagrama)
  - [2.2 Estrutura de pastas](#22-estrutura-de-pastas)
  - [2.3 Modelagem do banco](#23-modelagem-do-banco)
  - [2.4 Sincronização offline](#24-sincronização-offline)
  - [2.5 Endpoints da API](#25-endpoints-da-api)
  - [2.6 Autenticação e autorização](#26-autenticação-e-autorização)
  - [2.7 Geração do laudo](#27-geração-do-laudo)
- [Parte 3 — Boas práticas](#parte-3--boas-práticas)
- [Parte 4 — Roteiro de sprints](#parte-4--roteiro-de-sprints)
- [Pendências de produto](#pendências-de-produto)

---

## Visão do produto

### As quatro frentes

| Frente | Quem usa | O que faz | Tecnologia |
|---|---|---|---|
| **App do vistoriador** | Vistoriador em campo | Faz a vistoria ambiente por ambiente, com fotos, vídeos, voz e checklist, **sem internet** | Flutter (Android + iOS) |
| **Painel administrativo** | Dono e equipe da empresa de vistoria/imobiliária | Agenda vistorias, cadastra clientes e imóveis, acompanha cobranças e pagamentos | Next.js |
| **Portal do cliente** | Proprietário, inquilino, imobiliária contratante | Abre o laudo por link, contesta itens, assina | Next.js (mesmo app do painel) |
| **Landing page** | Visitante | Apresenta o produto, planos, formulário de contato/teste grátis | Next.js (mesmo app, páginas estáticas) |

### Público e tipos de vistoria

Decidido: o produto atende **vistoria locativa e engenharia diagnóstica** (ver [REFERENCIAS-WEB.md](REFERENCIAS-WEB.md#impacto-no-produto)). O "site web" é **só a landing de venda do produto**.

| Tipo (`kind`) | Público principal | O que muda no app e no laudo |
|---|---|---|
| `move_in` / `move_out` | Imobiliária, vistoriador | Estado por item; saída compara com a entrada |
| `periodic` | Imobiliária | Igual à entrada, sem comparação obrigatória |
| `purchase` (compra e venda) | Vistoriador, corretor | Estado por item; sem partes locador/locatário |
| `new_property` (recebimento de imóvel novo) | Engenharia, comprador | Itens viram **não conformidades** com norma de referência; laudo vai para a construtora |
| `neighborhood` (cautelar de vizinhança) | Engenharia, construtora | Registro de fissuras com **medidas**; vários imóveis por obra |
| `building` (inspeção predial) | Engenharia, condomínio | Áreas comuns; cada achado com **classificação de risco** e prazo de manutenção |
| `technical` (laudo técnico) | Engenharia, advogado | Texto técnico longo; **responsável técnico, registro profissional e ART** obrigatórios |
| `custom` | Todos | Checklist livre |

Os tipos de engenharia usam a mesma estrutura ambiente → item → mídia. A diferença está em campos opcionais do item (risco, medidas, normas) e no modelo de laudo.

### Papéis

| Papel | Onde atua | Pode |
|---|---|---|
| `owner` | Painel | Tudo, incluindo usuários e plano da conta |
| `admin` | Painel | Clientes, imóveis, vistorias, financeiro |
| `inspector` | App (e painel só leitura das próprias vistorias) | Executar vistorias atribuídas a ele |
| Cliente (sem login) | Portal | Ver laudo, contestar, assinar, via link com token |

### O que entra na v1

Baseado no que o mercado já oferece (ver [PESQUISA.md](PESQUISA.md#o-que-isso-diz-para-o-nosso-produto)):

- ✅ Vistoria offline com sincronização
- ✅ Ambientes → itens com estado (novo/bom/regular/ruim/danificado) + fotos e observações
- ✅ Modelos de checklist personalizáveis
- ✅ Laudo PDF + assinatura eletrônica pelo portal
- ✅ Comparação entrada × saída (lado a lado, por item)
- ✅ Painel: clientes, imóveis, agenda, cobranças com baixa manual
- ✅ **Ditado por voz com IA** organizando o texto em itens. Subiu da v2: a pesquisa mostrou que 5 de 6 concorrentes já têm
- ✅ Tipos locativos (`move_in`, `move_out`, `periodic`, `purchase`) e `custom`
- ⏳ v1.5: tipos de engenharia (`new_property`, `neighborhood`, `building`, `technical`) com risco, medidas, normas e ART
- ⏳ v2: vários vistoriadores na mesma vistoria, descrição de fotos por IA, vídeo no laudo, cobrança integrada (Pix/boleto via gateway)

---

## Parte 1 — Decisões tecnológicas

### 1. App: Flutter

| | Flutter | React Native | App nativo (Kotlin + Swift) |
|---|---|---|---|
| Uma base para Android e iOS | ✅ | ✅ | ❌ dois apps |
| SQLite local maduro | ✅ Drift | ⚠️ várias libs, menos tipadas | ✅ |
| Câmera / vídeo / microfone | ✅ plugins oficiais | ✅ | ✅ |
| Domínio do autor | ✅ stack principal | ❌ | ❌ |

**Escolha: Flutter.** O requisito central é offline com banco local relacional (vistoria → ambientes → itens → mídias), e Drift resolve isso com queries tipadas e migrations. Os concorrentes de iOS da pesquisa são fracos, então sair em Android e iOS juntos com uma base só é vantagem real.

### 2. Back-end: Go

| | Go | Node.js (NestJS) | Python (FastAPI) |
|---|---|---|---|
| Upload/stream de mídia pesada | ✅ goroutines, baixo consumo | ⚠️ ok, mais memória | ⚠️ ok |
| Workers (PDF, miniaturas) no mesmo binário | ✅ | ⚠️ processo separado comum | ⚠️ Celery à parte |
| Deploy | ✅ binário único | ⚠️ node_modules | ⚠️ |
| Alinhado ao estudo [offline-first.md](../../ideias/02-saas/produtos-offline-first.md) | ✅ | ❌ | ❌ |

**Escolha: Go.** O back-end aqui é mais "trabalho pesado" (receber centenas de fotos por vistoria, gerar miniaturas, montar PDF) do que regra de negócio complexa, e Go faz isso com pouca memória num binário só.

### 3. Banco: PostgreSQL

| | PostgreSQL | MongoDB | MySQL |
|---|---|---|---|
| Relações vistoria → ambiente → item → mídia | ✅ FKs | ⚠️ documentos aninhados ficam enormes | ✅ |
| JSONB para checklist flexível | ✅ | ✅ | ⚠️ JSON menos maduro |
| Multi-tenant com Row Level Security | ✅ | ❌ | ❌ |

**Escolha: PostgreSQL.** Dados financeiros e laudos assinados pedem transação e integridade referencial. O JSONB cobre a parte flexível (respostas de checklist customizado).

### 4. Acesso ao banco: sqlc + pgx

| | sqlc | GORM | pgx puro |
|---|---|---|---|
| SQL explícito, revisável | ✅ | ❌ gerado em runtime | ✅ |
| Tipagem gerada | ✅ | ⚠️ reflection | ❌ manual |
| Queries de sync (cursor por `updated_at`, upsert em lote) | ✅ SQL direto | ⚠️ brigando com o ORM | ✅ |

**Escolha: sqlc** (que usa pgx por baixo). O sync faz `INSERT ... ON CONFLICT` em lote e queries por cursor; isso é natural em SQL e desconfortável em ORM.

### 5. Framework web: chi

| | chi | Gin | Fiber |
|---|---|---|---|
| Compatível com `net/http` padrão | ✅ | ⚠️ contexto próprio | ❌ fasthttp |
| Middleware | ✅ padrão `http.Handler` | ✅ | ✅ |
| Peso | ✅ mínimo | ⚠️ | ⚠️ |

**Escolha: chi.** Desde o Go 1.22 o roteador padrão já faz quase tudo; chi adiciona só grupos de rota e middlewares, sem prender o código a um framework.

### 6. Estado no Flutter: Riverpod

| | Riverpod | BLoC | Provider |
|---|---|---|---|
| Reage a streams do Drift | ✅ `StreamProvider` | ✅ | ⚠️ |
| Boilerplate | ✅ baixo | ❌ alto | ✅ |
| Testável sem widget | ✅ | ✅ | ⚠️ |

**Escolha: Riverpod.** A UI do app lê sempre do banco local (Drift expõe streams); Riverpod liga esses streams à tela com pouco código.

### 7. Web: Next.js (painel + portal + landing)

| | Next.js | Flutter Web | SPA (Vite + React) |
|---|---|---|---|
| SEO da landing | ✅ SSG | ❌ | ⚠️ |
| Tabelas e formulários densos do painel | ✅ ecossistema React | ⚠️ | ✅ |
| Um deploy para as três frentes web | ✅ route groups | ⚠️ | ❌ landing à parte |

**Escolha: Next.js (App Router)**, com três grupos de rota: `(marketing)`, `(painel)`, `(portal)`. O Next.js só consome a API Go; não tem banco próprio.

### 8. Mídia: armazenamento compatível com S3 (Cloudflare R2)

Fotos e vídeos vão direto do app para o storage via **URL pré-assinada**; a API só registra os metadados. R2 não cobra saída de dados, o que importa porque laudos são abertos e baixados várias vezes.

### 9. Fila: Redis + asynq

Geração de PDF, miniaturas e (v2) descrição por IA rodam em background. asynq dá retry, agendamento e painel com pouco código.

### 10. Autenticação

- **Painel e app:** JWT de acesso (15 min) + refresh token opaco (30 dias, rotativo, guardado no banco).
- **Portal do cliente:** sem conta. Link com token de uso restrito a um laudo, validade de 15 dias.
- Detalhes em [2.6](#26-autenticação-e-autorização).

### 11. Hospedagem

| Parte | Onde |
|---|---|
| API + workers Go | Fly.io (ou Railway) |
| PostgreSQL | Neon ou Supabase (só o Postgres) |
| Redis | Upstash |
| Next.js | Vercel |
| Mídia e PDFs | Cloudflare R2 |
| App | Firebase App Distribution (teste) → Play Store / App Store |

---

## Parte 2 — Arquitetura do sistema

### 2.1 Diagrama

```
 ┌────────────────────────┐        ┌───────────────────────────────┐
 │  App Flutter           │        │  Next.js (Vercel)             │
 │  (vistoriador)         │        │  (marketing) (painel) (portal)│
 │                        │        └──────────────┬────────────────┘
 │  UI ← Riverpod ← Drift │                       │ REST
 │            ▲     │     │                       │
 │            │  outbox   │                       ▼
 │      sync engine ──────┼── REST /sync ──► ┌────────────────────┐
 │            │           │                  │  API Go (chi)      │
 └────────────┼───────────┘                  │  handlers          │
              │                              │  services          │
              │ PUT direto (URL pré-assinada)│  repositories(sqlc)│
              ▼                              └──┬──────┬──────┬───┘
       ┌─────────────┐   presign / confirma     │      │      │
       │ Cloudflare  │◄─────────────────────────┘      │      │ enfileira
       │ R2 (mídia,  │                                 ▼      ▼
       │ PDFs)       │◄──── grava PDF ──────┐   ┌──────────┐ ┌───────┐
       └─────────────┘                      │   │PostgreSQL│ │ Redis │
                                            │   └──────────┘ └───┬───┘
                                       ┌────┴──────────────┐     │
                                       │ Workers Go (asynq)│◄────┘
                                       │ PDF, miniaturas   │
                                       └───────────────────┘
```

Regras do desenho:
- O app **nunca** espera a rede para mostrar ou salvar algo: escreve no Drift, e o sync engine empurra depois.
- Arquivo binário não passa pela API. A API só assina URLs e confirma o upload.
- PDF é gerado por worker, nunca na requisição HTTP.

### 2.2 Estrutura de pastas

**Back-end (Go)**

```
vistoria-api/
├── cmd/
│   ├── api/main.go           # sobe o servidor HTTP
│   └── worker/main.go        # sobe os workers asynq (mesmo código, outro entrypoint)
├── internal/
│   ├── config/               # leitura de env vars
│   ├── http/
│   │   ├── router.go         # rotas chi agrupadas por recurso
│   │   ├── middleware/       # auth, tenant, rate limit, request id, recover
│   │   └── handlers/         # um arquivo por recurso; só decodifica, valida e chama service
│   ├── service/              # regras de negócio (transições de status, sync, cobrança)
│   ├── repository/           # sqlc gerado + wrappers de transação
│   ├── storage/              # cliente R2: presign, head, delete
│   ├── jobs/                 # tarefas asynq: report.generate, media.thumbnail
│   ├── report/               # templates HTML do laudo + chamada ao Gotenberg
│   └── domain/               # tipos e enums de domínio (InspectionStatus, ItemCondition...)
├── db/
│   ├── migrations/           # goose ou golang-migrate, arquivos .sql numerados
│   └── queries/              # .sql lidos pelo sqlc
├── sqlc.yaml
├── Dockerfile
└── docker-compose.yml
```

**App (Flutter)**, organizado por feature:

```
vistoria_app/lib/
├── main.dart
├── core/
│   ├── db/                   # Drift: tabelas, DAOs, migrations
│   ├── sync/                 # sync engine: outbox, push, pull, upload de mídia
│   ├── api/                  # cliente HTTP (dio) + interceptor de token
│   ├── media/                # câmera, compressão, caminho local dos arquivos
│   └── theme/                # tokens de cor/tipografia (vindos da paleta)
├── features/
│   ├── auth/                 # login
│   ├── agenda/               # lista de vistorias do dia/semana
│   ├── inspection/           # execução: ambientes, itens, fotos, observações
│   ├── compare/              # entrada × saída
│   ├── signature/            # coleta de assinatura no próprio aparelho (opcional)
│   └── settings/             # conta, status de sync, armazenamento usado
└── shared/widgets/           # componentes reutilizáveis (ItemConditionChip, PhotoGrid...)
```

Cada feature segue `data/` (DAO + repositório), `application/` (providers Riverpod) e `presentation/` (telas e widgets).

**Web (Next.js)**

```
vistoria-web/app/
├── (marketing)/              # landing, planos, contato — SSG
├── (painel)/                 # rotas autenticadas do painel
│   ├── dashboard/
│   ├── vistorias/
│   ├── clientes/
│   ├── imoveis/
│   ├── financeiro/
│   └── configuracoes/        # equipe, modelos de checklist, dados da empresa
├── (portal)/laudo/[token]/   # laudo público para o cliente
└── lib/api.ts                # cliente tipado da API (gerado do OpenAPI)
```

### 2.3 Modelagem do banco

Toda tabela de negócio tem `organization_id` (multi-tenant) e as colunas de sync: `id UUID` gerado no cliente (UUIDv7), `updated_at`, `deleted_at` (soft delete, para o pull propagar exclusões).

```
organizations ─┬─< users
               ├─< clients ──< properties ──< inspections ─┬─< rooms ──< items ──< media
               ├─< checklist_templates                     ├─< signatures
               └─< charges ──< payments                    └─< reports
                    (charge ligada a client e, opcionalmente, a inspection)
```

| Tabela | Campos principais | Observações |
|---|---|---|
| `organizations` | `id`, `name`, `document` (CNPJ/CPF), `logo_key`, `plan` | O tenant. Logo vai no cabeçalho do laudo |
| `users` | `id`, `organization_id`, `name`, `email` UNIQUE, `password_hash`, `role`, `professional_registry` nullable | `role IN ('owner','admin','inspector')`. Registro = CREA/CAU/CNAI, impresso nos laudos técnicos |
| `clients` | `id`, `organization_id`, `kind` (`owner`/`tenant`/`agency`/`builder`/`condo`/`other`), `name`, `document`, `email`, `phone` | O "CRM": quem contrata ou participa da vistoria |
| `properties` | `id`, `organization_id`, `client_id` FK, endereço (campos separados), `type`, `area_m2` | |
| `checklist_templates` | `id`, `organization_id`, `name`, `rooms JSONB` | Ex.: "Apartamento 2Q" com ambientes e itens padrão |
| `inspections` | `id`, `organization_id`, `property_id`, `inspector_id`, `kind` (ver [tipos](#público-e-tipos-de-vistoria)), `status`, `scheduled_at`, `reference_inspection_id` FK nullable, `technical_lead_id` FK nullable, `art_number` nullable, `campaign_id` FK nullable | `reference_inspection_id`: a entrada de uma saída. `technical_lead_id` + `art_number`: obrigatórios em `technical`. `campaign_id`: agrupa os imóveis de uma cautelar de vizinhança |
| `rooms` | `id`, `inspection_id`, `name`, `position` | |
| `items` | `id`, `room_id`, `name`, `condition`, `notes`, `position`, `risk` nullable, `measurements JSONB` nullable, `norm_refs TEXT[]` nullable | `condition IN ('new','good','fair','poor','damaged')`. Campos de engenharia: `risk IN ('critical','regular','minimal')` (inspeção predial), `measurements` (ex.: `{"crack_width_mm": 0.4, "length_cm": 32}` na cautelar), `norm_refs` (ex.: `{"NBR 15575"}`) |
| `media` | `id`, `item_id` ou `room_id`, `kind` (`photo`/`video`), `storage_key`, `upload_status`, `taken_at`, `caption` | `upload_status` = `pending`/`uploaded` |
| `reports` | `id`, `inspection_id`, `version`, `pdf_key`, `sha256`, `generated_at` | Cada regeração cria versão nova; o hash prova integridade |
| `signatures` | `id`, `report_id`, `client_id`, `signed_at`, `ip`, `user_agent`, `image_key` | Evidências da assinatura eletrônica simples |
| `charges` | `id`, `organization_id`, `client_id`, `inspection_id` nullable, `amount_cents`, `due_date`, `status` | `status IN ('open','paid','overdue','canceled')` |
| `payments` | `id`, `charge_id`, `amount_cents`, `paid_at`, `method` | v1 é baixa manual; v2 vem do webhook do gateway |
| `campaigns` | `id`, `organization_id`, `name`, `client_id`, `address` | Obra que motiva uma cautelar de vizinhança; agrupa várias `inspections` |
| `refresh_tokens` | `id`, `user_id`, `token_hash`, `expires_at`, `revoked_at` | |

**Status da vistoria** (state machine, transições validadas no service):

```
scheduled ──► in_progress ──► completed ──► report_ready ──► signed
    │              │                              │
    └──► canceled ◄┘                              └──► disputed ──► report_ready (nova versão)
```

**Exemplo de schema** (trecho):

```sql
CREATE TABLE inspections (
  id                      UUID PRIMARY KEY,
  organization_id         UUID NOT NULL REFERENCES organizations(id),
  property_id             UUID NOT NULL REFERENCES properties(id),
  inspector_id            UUID REFERENCES users(id),
  kind                    TEXT NOT NULL CHECK (kind IN ('move_in','move_out','periodic','purchase',
                                                'new_property','neighborhood','building',
                                                'technical','custom')),
  status                  TEXT NOT NULL DEFAULT 'scheduled',
  scheduled_at            TIMESTAMPTZ NOT NULL,
  reference_inspection_id UUID REFERENCES inspections(id),
  technical_lead_id       UUID REFERENCES users(id),
  art_number              TEXT,
  campaign_id             UUID REFERENCES campaigns(id),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at              TIMESTAMPTZ
);
CREATE INDEX ON inspections (organization_id, scheduled_at);
CREATE INDEX ON inspections (inspector_id, updated_at);   -- pull do app
```

Índices de sync: `(organization_id, updated_at)` em toda tabela que o app baixa.

### 2.4 Sincronização offline

É a parte mais importante do sistema. Segue o modelo do [offline-first.md](../../ideias/02-saas/produtos-offline-first.md).

**No app**
1. Toda escrita vai para o Drift **e** para a tabela `outbox` (`entity`, `entity_id`, `op`, `payload`, `created_at`) na mesma transação.
2. O sync engine roda ao abrir o app, ao recuperar conexão e a cada N minutos com conexão.
3. **Push:** envia o outbox em lotes para `POST /sync/push`. Itens confirmados saem do outbox.
4. **Pull:** `GET /sync/pull?since=<cursor>` devolve tudo que mudou para aquele vistoriador desde o cursor; o app faz upsert no Drift e guarda o novo cursor.
5. **Mídia:** fila separada. Para cada `media` com `upload_status = pending`: pede URL pré-assinada → `PUT` do arquivo → `POST /media/{id}/confirm`. Só usa dados móveis se o usuário permitir (configuração).

**Conflitos**, por entidade:

| Entidade | Estratégia | Por quê |
|---|---|---|
| `items`, `rooms`, `media` | Last-write-wins por `updated_at` do cliente | Na v1, uma vistoria tem um vistoriador só |
| `inspections.status` | Status-driven: só aceita transição válida a partir do status atual do servidor | Evita que um aparelho desatualizado "reabra" uma vistoria assinada |
| Vistoria em `report_ready` ou depois | Somente leitura no app | O laudo gerado é o documento; mudar exige nova versão pelo painel |

⚠️ Quando entrar "vários vistoriadores na mesma vistoria" (v2), a unidade de posse passa a ser o **ambiente**: cada ambiente tem um responsável, e só ele edita os itens dali. Isso evita merge de campo a campo.

### 2.5 Endpoints da API

Prefixo `/v1`. Todas as rotas, exceto auth e portal, exigem `Authorization: Bearer <access>`. Erros seguem `{ "error": { "code": "...", "message": "..." } }` com 400 (validação), 401, 403, 404, 409 (conflito de status), 422 (regra de negócio).

| Recurso | Método e rota | Uso |
|---|---|---|
| Auth | `POST /auth/login` | e-mail + senha → access + refresh |
| | `POST /auth/refresh` | refresh → novo par (o antigo é revogado) |
| | `POST /auth/logout` | revoga o refresh |
| Sync (app) | `POST /sync/push` | lote de operações do outbox |
| | `GET /sync/pull?since=` | mudanças desde o cursor |
| Mídia | `POST /media/presign` | `{id, kind, content_type, size}` → `{upload_url, storage_key}` |
| | `POST /media/{id}/confirm` | confere no R2 (HEAD) e marca `uploaded` |
| Vistorias | `GET/POST /inspections`, `GET/PATCH/DELETE /inspections/{id}` | CRUD no painel |
| | `POST /inspections/{id}/transitions` | `{to: "completed"}`; 409 se inválida |
| | `GET /inspections/{id}/compare` | itens da saída lado a lado com a entrada de referência |
| Laudos | `POST /inspections/{id}/reports` | enfileira geração; responde 202 |
| | `GET /reports/{id}` | status + URL temporária do PDF |
| | `POST /reports/{id}/share` | gera link do portal para um cliente |
| Clientes | `GET/POST /clients`, `GET/PATCH/DELETE /clients/{id}` | |
| Imóveis | `GET/POST /properties`, `GET/PATCH/DELETE /properties/{id}` | |
| Modelos | `GET/POST /checklist-templates`, `PATCH/DELETE /checklist-templates/{id}` | |
| Financeiro | `GET/POST /charges`, `PATCH /charges/{id}` | |
| | `POST /charges/{id}/payments` | baixa manual |
| | `GET /finance/summary?month=` | recebido, a receber, em atraso |
| Equipe | `GET/POST /users`, `PATCH/DELETE /users/{id}` | só `owner`/`admin` |
| Portal | `GET /portal/{token}` | laudo + itens (sem login) |
| | `POST /portal/{token}/disputes` | contestação de item |
| | `POST /portal/{token}/sign` | assinatura |

Exemplo, `POST /sync/push`:

```json
{
  "device_id": "a1f…",
  "ops": [
    { "entity": "items", "op": "upsert", "id": "0192…",
      "data": { "room_id": "0192…", "name": "Piso", "condition": "fair",
                "notes": "Riscos próximos à porta", "updated_at": "2026-10-12T14:03:11Z" } }
  ]
}
```

Resposta: `{ "applied": ["0192…"], "rejected": [{ "id": "…", "code": "invalid_transition" }], "cursor": "…" }`.

### 2.6 Autenticação e autorização

- **Login:** senha com `argon2id`. Resposta traz access JWT (claims: `sub`, `org`, `role`, `exp`) e refresh opaco.
- **Refresh rotativo:** cada uso revoga o anterior. Se um refresh revogado for reutilizado, revoga a família inteira (sinal de roubo).
- **Armazenamento:** app em `flutter_secure_storage`; web em cookie `HttpOnly; Secure; SameSite=Lax` gravado por uma rota do Next.js que faz proxy do login.
- **Middleware Go:** valida o JWT → coloca `user_id`, `org_id` e `role` no contexto → toda query do repositório recebe `org_id` como parâmetro obrigatório. Opcionalmente reforçar com Row Level Security no Postgres.
- **Autorização:** tabela papel × ação no service (ex.: `inspector` só vê vistorias onde `inspector_id = user_id`).
- **Portal:** token aleatório de 32 bytes, guardado como hash, escopo de um relatório e um cliente, expira em 15 dias.

### 2.7 Geração do laudo

1. Painel ou app pede `POST /inspections/{id}/reports` → 202.
2. Worker `report.generate` monta um HTML (template Go `html/template`) com cabeçalho da empresa, dados do imóvel, ambientes e itens, miniaturas das fotos e, na saída, a coluna da entrada.
3. Envia o HTML ao **Gotenberg** (container que converte HTML → PDF com Chromium).
4. Salva no R2, calcula `sha256`, grava em `reports` e muda a vistoria para `report_ready`.
5. Assinaturas posteriores entram como página final numa nova versão, mantendo o hash da versão assinada.

⚠️ Validade jurídica: assinatura eletrônica simples (aceite com IP, data e evidências) costuma bastar para vistoria de locação, mas isso precisa ser confirmado. Alternativa: integrar um provedor de assinatura (v2).

---

## Parte 3 — Boas práticas

### 3.1 Padrões de código

| Stack | Formatação e lint | Convenções |
|---|---|---|
| Go | `gofmt`, `golangci-lint` | Erros com `fmt.Errorf("...: %w", err)`; handlers não têm regra de negócio |
| Flutter | `dart format`, `flutter_lints` | Arquivos `snake_case`, uma tela por arquivo, widgets pequenos |
| Next.js | ESLint + Prettier, TypeScript `strict` | Server Components por padrão; `"use client"` só onde há interação |

Commits: Conventional Commits (`feat:`, `fix:`, `chore:`...).

### 3.2 Segurança

- Validar entrada nas duas pontas (Go: struct tags + validação no service; web: zod).
- SQL sempre parametrizado (sqlc garante).
- Rate limit: 10 req/min por IP em `/auth/login` e `/portal/*`; 300 req/min por usuário no resto.
- CORS só para o domínio do Next.js.
- Upload: URL pré-assinada com `Content-Type` e tamanho máximo fixados; o `confirm` confere o objeto no R2.
- Dados pessoais (CPF, endereço): LGPD — política de retenção e exclusão por organização.

### 3.3 Performance

- **App:** fotos comprimidas no aparelho (lado maior 2048 px, JPEG ~80%) antes do upload; miniaturas geradas pelo worker para o painel.
- **Pull:** paginado (500 registros por página) para a primeira sincronização de um aparelho novo.
- **Postgres:** índices `(organization_id, updated_at)` e `(organization_id, status)`; listagens do painel com paginação por cursor.
- **Redis:** fila asynq; cache só se medição mostrar necessidade.

### 3.4 Testes

| Camada | O quê | Ferramenta |
|---|---|---|
| Go service | State machine, regras de sync e conflito | `testing` + tabelas de casos |
| Go repository | Queries reais | `testcontainers-go` com Postgres |
| Flutter sync | Outbox, push/pull com API falsa, perda de conexão no meio | `flutter_test` + Drift em memória + `mocktail` |
| Flutter UI | Fluxo de vistoria | `integration_test` |
| Web | Fluxos do painel e portal | Playwright |

### 3.5 DevOps

- `docker-compose.yml` local: `postgres`, `redis`, `gotenberg`, `minio` (substitui o R2 em dev), `api`, `worker`.
- `Dockerfile` multi-stage: build com `golang:1.x`, roda em `distroless/static`.
- GitHub Actions: lint + testes nos três projetos; deploy da API no Fly.io ao dar merge em `main`; Vercel faz o deploy do web sozinho.

Variáveis de ambiente:

| Variável | Uso |
|---|---|
| `DATABASE_URL` | Postgres |
| `REDIS_URL` | asynq |
| `JWT_SECRET` | assinatura do access token |
| `R2_ENDPOINT`, `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | Mídia e PDFs |
| `GOTENBERG_URL` | Geração de PDF |
| `WEB_ORIGIN` | CORS e links do portal |

---

## Parte 4 — Roteiro de sprints

Sprints de 7 dias. 12 sprints (0 a 11).

| Sprint | Back-end (Go) | App (Flutter) | Web (Next.js) | Critério de aceite |
|---|---|---|---|---|
| **0** | Repo, compose, migrations base, CI | Projeto, tema a partir da paleta, Drift configurado | Projeto, layout dos 3 grupos de rota | Tudo sobe com `docker compose up` e CI verde |
| **1** | Organizations, users, auth (login/refresh/logout) | Tela de login + secure storage | Login do painel + cookie | Login funciona no app e no painel |
| **2** | Clients e properties (CRUD) | — | Telas de clientes e imóveis | Cadastrar cliente com imóvel pelo painel |
| **3** | Inspections, rooms, items + state machine | — | Agenda e criação de vistoria, atribuição ao vistoriador | Vistoria agendada aparece na lista via API |
| **4** | `/sync/pull` | Tabelas Drift + pull + agenda offline | — | App mostra vistorias do dia em modo avião |
| **5** | `/sync/push` + regras de conflito | Execução da vistoria: ambientes, itens, estado, observações + outbox | — | Vistoria feita offline sobe ao reconectar, sem perda |
| **6** | Presign + confirm, worker de miniatura | Câmera, compressão, fila de upload | Galeria por item no detalhe da vistoria | 100 fotos tiradas offline sobem sozinhas depois |
| **7** | Checklist templates | Criar vistoria a partir de modelo | Editor de modelos | Vistoria nova já vem com ambientes e itens do modelo |
| **8** | Worker de laudo + Gotenberg | Botão "finalizar e gerar laudo" | Ver/baixar PDF | PDF com fotos gerado em menos de 1 min |
| **9** | Portal: share, sign, disputes | — | Página do portal (laudo, contestação, assinatura) | Cliente assina pelo link e o laudo vira `signed` |
| **10** | `/compare`, charges, payments, summary | Tela de comparação entrada × saída | Comparação, financeiro e dashboard | Vistoria de saída mostra diferenças; cobranças com baixa manual |
| **11** | Rate limit, logs, deploy produção | Testes de integração, build de loja | Landing page, Playwright, deploy | Ambiente de produção no ar, landing publicada |

**Depois da v1:**

| Sprint | Entrega |
|---|---|
| **12** | Tipos de engenharia no app: campos de risco, medidas e normas no item; responsável técnico e ART na vistoria |
| **13** | Modelos de laudo de engenharia (imóvel novo, inspeção predial, laudo técnico) e campanhas de cautelar de vizinhança no painel |

O ditado com IA entra dentro das sprints 5 e 6 (execução da vistoria e mídia): transcrição gravada offline, enviada como mídia, processada por um worker `dictation.organize` que devolve sugestões de itens pelo pull.

---

## Pendências de produto

Decisões que mudam este documento:

- [ ] **Nome e paleta final.** O protótipo usa uma paleta provisória.
- [x] **"Site web"** = landing de venda do produto (decidido em 12/10/2026)
- [x] **Público:** vistoria locativa + engenharia diagnóstica (decidido em 12/10/2026)
- [ ] **Modelos de laudo por tipo de engenharia:** quais seções e normas cada um precisa (validar com um engenheiro)
- [ ] **Financeiro:** só controle interno (baixa manual) ou cobrar de fato via Pix/boleto (Asaas, Mercado Pago, Stripe)?
- [ ] **Cobrança do próprio SaaS:** plano por vistoria, por vistoriador ou mensal fixo? (ainda fora deste documento)
- [ ] **Assinatura:** eletrônica simples basta, ou integrar provedor com certificado?
- [ ] **Integrações com ERPs de locação** (o Pleno integra com o próprio ERP): quais seriam relevantes?
