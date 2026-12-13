# 📱 Instagram Clone — Documentação Técnica Completa

> Mapa da mina para o desenvolvimento full-stack de um clone do Instagram com **Flutter** (front-end) e **Golang** (back-end).
> Este documento é uma referência arquitetural. Ele **não contém o código-fonte da aplicação** — apenas decisões, estruturas, contratos de API e roteiro de execução.

## 📚 Índice

1. [Decisões Tecnológicas](#parte-1---decisões-tecnológicas-justificadas)
2. [Arquitetura do Sistema](#parte-2---arquitetura-do-sistema)
   - 2.1 [Diagrama de Arquitetura](#21-diagrama-de-arquitetura-em-textoascii)
   - 2.2 [Estrutura de Pastas](#22-estrutura-de-pastas-completa)
   - 2.3 [Modelagem do Banco de Dados](#23-modelagem-do-banco-de-dados)
   - 2.4 [Endpoints da API](#24-endpoints-da-api-rest--websocket)
   - 2.5 [Fluxos de Autenticação](#25-fluxos-de-autenticação-e-autorização)
3. [Boas Práticas e Diretrizes](#parte-3---boas-práticas-e-diretrizes)
4. [Roteiro de Desenvolvimento](#parte-4---roteiro-de-desenvolvimento-passo-a-passo)
5. [Prompt para Google Stitch (UI/UX)](#parte-5---prompt-para-google-stitch-uiux)

---

## PARTE 1 - DECISÕES TECNOLÓGICAS (Justificadas)

> ⚠️ Cada decisão abaixo é otimizada para o contexto de **uma rede social de alta performance**: muitas leituras, escrita em rajadas (bursts), necessidade de tempo real e consistência de relacionamento entre entidades (usuários, posts, curtidas, seguidores).

### 1.1 Front-end: Flutter vs. React Native vs. Ionic

| Critério | Flutter ✅ | React Native | Ionic |
|---|---|---|---|
| Performance de renderização | Compila para código nativo (ARM), motor gráfico próprio (Skia/Impeller) — 60-120fps consistente | Ponte JS ↔ Nativo (bridge) pode gerar gargalos em listas complexas | WebView — pior performance, especialmente em animações |
| Um único código para Mobile + Web | Sim, com adaptação de layout (mesma base) | Web requer React Native Web (fork/adaptação, menos maduro) | Sim, mas sempre como WebView, nunca nativo real |
| Consistência visual entre plataformas | Widgets próprios, pixel-perfect idêntico em iOS/Android | Depende de componentes nativos, pode variar | Depende do WebView do SO |
| Curva de aprendizado | Dart é simples, mas novo para a maioria | JS/TS, curva menor se já se conhece React | HTML/CSS/JS, curva menor ainda |
| Ecossistema de pacotes para redes sociais (câmera, cache de imagem, animações) | Maduro (`image_picker`, `cached_network_image`, `flutter_animate`) | Maduro também, grande comunidade | Mais limitado, geralmente wrappers de plugins nativos |

**✅ Escolha final: Flutter.**
**Por quê:** um clone do Instagram é extremamente visual (feed com scroll infinito, stories com animações, transições de tela, upload de mídia). O Flutter garante **60fps nativo estável** e permite compartilhar +95% do código entre iOS, Android e Web (PWA), sem depender de uma ponte JS que pode se tornar gargalo em listas grandes (feed). O React Native seria uma escolha válida, mas exigiria mais trabalho para atingir a mesma consistência visual entre plataformas.

### 1.2 Back-end: Golang vs. Node.js vs. Python vs. Java

| Critério | Golang ✅ | Node.js | Python (Django/FastAPI) | Java (Spring Boot) |
|---|---|---|---|---|
| Concorrência | Goroutines nativas (leves, ~2KB cada) — milhares de conexões simultâneas com baixo custo | Event loop single-thread, bom para I/O mas limitado em CPU-bound | GIL limita paralelismo real de CPU | Threads pesadas (~1MB cada), mas robustas |
| Performance bruta | Compilado, próximo de C/C++ | Interpretado/JIT (V8), bom mas inferior ao Go | Interpretado, mais lento | Compilado (JVM), rápido mas com overhead de startup/GC |
| Ideal para WebSocket em massa (chat, notificações) | Excelente — cada conexão é uma goroutine barata | Bom, mas single-thread pode virar gargalo com milhares de sockets | Requer async (asyncio), mais complexo | Bom, mas overhead de threads é maior |
| Deploy e binário final | Binário único estático, sem runtime — deploy trivial em containers | Precisa do runtime Node + node_modules | Precisa do runtime Python + dependências | Precisa da JVM, imagens Docker maiores |
| Tratamento de erros | Explícito (`if err != nil`) — mais verboso, porém previsível | Try/catch ou promises rejeitadas, pode mascarar erros | Try/except, similar ao Node | Checked exceptions, verboso também |

**✅ Escolha final: Golang.**
**Por quê:** uma rede social precisa lidar com **alta concorrência real** — milhares de usuários conectados via WebSocket (Direct, notificações), processamento de feed e uploads simultâneos. As **goroutines** do Go permitem lidar com essa carga usando uma fração da memória que threads tradicionais (Java) ou um único event loop (Node.js) usariam. Além disso, o binário compilado facilita deploy em containers leves (imagens Docker de poucos MB), reduzindo custo de infraestrutura — crítico em fases iniciais de um produto.

### 1.3 Banco de Dados: PostgreSQL vs. MongoDB vs. MySQL

| Critério | PostgreSQL ✅ | MongoDB | MySQL |
|---|---|---|---|
| Consistência relacional | Nativa (ACID completo, FKs, transações complexas) | Eventual/documento — relacionamentos exigem `$lookup` (custoso) | ACID, mas recursos avançados (JSONB, window functions) mais limitados |
| Modelagem de redes sociais (users → posts → comments → likes → follows) | Relacionamentos N:N nativos (tabelas de junção), integridade referencial garantida | Requer desnormalização ou referências manuais — risco de inconsistência | Similar ao Postgres, mas motor menos rico em tipos e extensões |
| Tipos avançados | JSONB (flexibilidade híbrida), Full Text Search nativo, Arrays, `pg_trgm` | JSON nativo, mas sem JOINs eficientes | JSON existe mas com suporte mais fraco a indexação |
| Escalabilidade de leitura | Read replicas, particionamento, índices parciais | Escala horizontalmente "de fábrica" (sharding) | Read replicas também disponíveis |

**✅ Escolha final: PostgreSQL.**
**Por quê:** uma rede social é fundamentalmente **relacional**: um usuário segue outros usuários, curte posts, comenta, salva — tudo isso é uma teia de relacionamentos N:N que o modelo relacional resolve nativamente com integridade referencial (uma curtida não pode existir sem o post e o usuário existirem). O MongoDB brilharia em cenários de dados não estruturados, mas aqui geraria duplicação de lógica de consistência na aplicação. O PostgreSQL ainda oferece **JSONB** para campos híbridos (ex: metadados de post) quando necessário, e função de busca full-text para o Explorar/pesquisa.

### 1.4 Biblioteca de Banco no Go: GORM vs. sqlc vs. pgx

| Critério | pgx (puro) | sqlc | GORM ✅ |
|---|---|---|---|
| Produtividade (CRUD rápido) | Baixa — SQL manual para tudo | Média — SQL manual, mas gera código type-safe | Alta — Structs Go viram tabelas automaticamente |
| Segurança contra SQL Injection | Alta (queries parametrizadas manuais) | Alta (SQL escrito e validado em compile-time) | Alta (todas as queries são parametrizadas internamente) |
| Curva de aprendizado | Alta (SQL puro) | Média (SQL + geração de código) | Baixa (API em Go, similar a outros ORMs) |
| Migrations e relacionamentos automáticos | Manual | Manual (usar `golang-migrate` separado) | `AutoMigrate`, Preload de relacionamentos nativo |
| Performance em queries complexas | Máxima (controle total) | Muito boa (SQL explícito) | Boa, mas Preload mal usado gera N+1 |

**✅ Escolha final: GORM.**
**Por quê:** para o ritmo de desenvolvimento de um MVP com múltiplas entidades relacionadas (posts, comments, likes, follows), o GORM acelera drasticamente o CRUD e o gerenciamento de migrations via `AutoMigrate`, mantendo segurança contra SQL Injection (todas as queries usam prepared statements internamente). A desvantagem (risco de N+1 em Preloads mal feitos) é mitigada com boas práticas descritas na seção [3.3 Performance](#33-performance). Para relatórios/analytics futuros que exijam SQL cru otimizado, é possível usar `db.Raw()` do próprio GORM sem abandonar a lib.

### 1.5 Framework Web no Go: Gin vs. Fiber vs. Echo

| Critério | Gin ✅ | Fiber | Echo |
|---|---|---|---|
| Performance | Muito alta (baseado em `net/http` + httprouter) | Altíssima (baseado em `fasthttp`, não é `net/http` padrão) | Muito alta, similar ao Gin |
| Compatibilidade com middlewares padrão do ecossistema Go | Total (usa `net/http` como base) | Parcial — `fasthttp` não é 100% compatível com libs que esperam `net/http` (ex: alguns SDKs de observabilidade) | Total |
| Maturidade e comunidade | Maior comunidade Go web, mais exemplos e middlewares prontos | Comunidade menor, inspirado em Express.js | Comunidade sólida, um pouco menor que Gin |
| Facilidade de middleware (auth, CORS, rate limit) | Excelente — middleware chain simples e bem documentada | Boa, mas com API própria (não `net/http`) | Excelente, muito similar ao Gin |

**✅ Escolha final: Gin.**
**Por quê:** Gin oferece o melhor equilíbrio entre performance e **compatibilidade com o ecossistema padrão do Go** (`net/http`), o que facilita integrar bibliotecas de terceiros (ex: `gorilla/websocket`, SDKs de observabilidade, middlewares de terceiros) sem adaptadores extras — problema comum com o Fiber por usar `fasthttp`. Além disso, tem a maior comunidade entre os frameworks web em Go, o que significa mais exemplos prontos para autenticação JWT, CORS e rate limiting.

### 1.6 Gerenciamento de Estado no Flutter: Riverpod vs. BLoC vs. Provider

| Critério | Riverpod ✅ | BLoC | Provider |
|---|---|---|---|
| Escalabilidade em apps grandes (múltiplos módulos) | Excelente — providers compostos, sem dependência de `BuildContext` | Excelente, mas verboso (Events → States boilerplate) | Boa até certo ponto, mas cresce difícil de rastrear |
| Testabilidade | Alta (providers são puros, fáceis de mockar) | Alta (Bloc/Cubit isolados) | Média |
| Boilerplate | Baixo/médio (com `riverpod_generator`) | Alto (Events, States, Bloc classes para cada feature) | Baixo |
| Segurança em tempo de compilação | Alta (sem `context.watch` propenso a erro, providers tipados) | Alta | Depende do uso correto do `Consumer` |
| Recomendado pela comunidade Flutter (2025+) | Sim, sucessor espiritual do Provider, mantido pelo mesmo autor | Sim, para apps enterprise complexos | Legado, ainda usado mas sendo substituído |

**✅ Escolha final: Riverpod.**
**Por quê:** o app terá múltiplos módulos independentes (auth, feed, stories, direct, notifications) que precisam compartilhar estado (ex: usuário logado) sem acoplamento via `BuildContext`. O Riverpod resolve isso nativamente, com **compile-time safety** (erros de provider não encontrado aparecem em tempo de compilação, não em runtime como no Provider tradicional) e menos boilerplate que o BLoC, mantendo alta testabilidade — essencial para features críticas como feed e autenticação.

### 1.7 WebSocket no Go: gorilla/websocket vs. net/http nativo

| Critério | gorilla/websocket ✅ | net/http nativo |
|---|---|---|
| Suporte a WebSocket | Implementação completa do protocolo RFC 6455 | `net/http` **não implementa WebSocket nativamente** — seria necessário implementar o handshake e framing manualmente |
| Maturidade | Biblioteca padrão de fato da comunidade Go, usada em produção há anos | N/A |
| Facilidade de uso (Hub pattern, broadcast) | Padrões prontos (Hub + Client) amplamente documentados | Exigiria reimplementar tudo do zero |

**✅ Escolha final: gorilla/websocket.**
**Por quê:** o pacote `net/http` da standard library do Go **não implementa o protocolo WebSocket** — apenas HTTP puro. `gorilla/websocket` é a implementação de referência da comunidade, estável, com suporte a ping/pong, controle de deadlines e o padrão **Hub** (um gerenciador central de conexões) que é ideal para broadcast de mensagens de Direct e notificações em tempo real.

### 1.8 Autenticação: Fluxo JWT + Refresh Token

| Componente | Duração | Armazenamento | Propósito |
|---|---|---|---|
| **Access Token** | Curta (15 min) | Memória do app (Flutter) — nunca em disco | Autoriza requisições à API |
| **Refresh Token** | Longa (30 dias) | **Mobile**: `flutter_secure_storage` (Keychain/Keystore) · **Web**: Cookie `HttpOnly` + `Secure` + `SameSite=Strict` | Gera novos Access Tokens sem novo login |

**Por quê esse desenho:**
- ✅ Access Token curto reduz a janela de exposição caso seja vazado (XSS, log, etc).
- ✅ Refresh Token em `HttpOnly Cookie` na Web é **imune a XSS** (JavaScript não consegue lê-lo), mitigando o maior risco de JWT em SPA/PWA.
- ✅ No mobile, `flutter_secure_storage` usa o **Keychain (iOS)** e **Keystore (Android)** — armazenamento criptografado a nível de SO, não acessível por outros apps.
- ❌ **Nunca** armazenar Refresh Token em `localStorage` ou `SharedPreferences` sem criptografia — vulnerável a XSS e acesso direto ao dispositivo.

### 1.9 Hospedagem e Deploy

| Camada | Opção Recomendada | Justificativa |
|---|---|---|
| **Back-end Go** | Railway ou Fly.io | Deploy direto de binário/Docker, escala automática, Postgres/Redis gerenciados no mesmo painel (Railway) ou proximidade de edge (Fly.io) |
| **Front-end Flutter Web (PWA)** | Vercel ou Netlify | CDN global, deploy automático via Git, suporte nativo a builds estáticos (`flutter build web`) |
| **APK/iOS (build mobile)** | Firebase App Distribution (beta interna) → TestFlight (iOS) / Play Console (Android) para produção | Firebase App Distribution é gratuito e rápido para testes com QA/stakeholders antes de publicar nas lojas oficiais |

---

## PARTE 2 - ARQUITETURA DO SISTEMA

### 2.1 Diagrama de Arquitetura (em texto/ASCII)

```
┌──────────────────────────────────────────────────────────────────────┐
│                         CLIENTES (Flutter)                            │
│   ┌───────────────┐   ┌───────────────┐   ┌───────────────┐          │
│   │  App Mobile   │   │  App Mobile   │   │  Flutter Web  │          │
│   │    (iOS)      │   │  (Android)    │   │    (PWA)      │          │
│   └───────┬───────┘   └───────┬───────┘   └───────┬───────┘          │
│           │                   │                   │                   │
│           └───────────────────┴───────────────────┘                   │
│                               │                                        │
│                    api_client.dart (Dio)      socket_service.dart      │
│                    HTTPS + JWT Bearer          WSS (WebSocket)         │
└───────────────────────────────┼────────────────────┼──────────────────┘
                                 │                    │
                                 ▼                    ▼
                  ┌──────────────────────────────────────────┐
                  │         API GATEWAY (Gin Router)          │
                  │  Middlewares: CORS, Auth(JWT), RateLimit  │
                  └───────────────────┬────────────────────────┘
                                       │
              ┌────────────────────────┼─────────────────────────┐
              ▼                        ▼                         ▼
   ┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐
   │  REST Handlers       │  │  WebSocket Handler   │  │  Background Workers │
   │  (auth, posts,       │  │  (Hub + Client)      │  │  (goroutines:        │
   │   comments, follows) │  │  Direct + Notif.      │  │   notificações,      │
   │                      │  │  em tempo real        │  │   processamento de   │
   └──────────┬───────────┘  └───────────┬───────────┘  │   mídia assíncrono)  │
              │                          │               └──────────┬──────────┘
              └──────────────┬───────────┴──────────────────────────┘
                              ▼
              ┌───────────────────────────────────────┐
              │         CAMADA DE SERVIÇOS (Go)         │
              │  auth_service · feed_service ·          │
              │  notification_service · post_service     │
              └──────────────────┬───────────────────────┘
                                  ▼
              ┌───────────────────────────────────────┐
              │       CAMADA DE REPOSITÓRIOS (Go)       │
              │     user_repo · post_repo · ...          │
              └───────┬───────────────────┬───────────────┘
                       ▼                   ▼
         ┌───────────────────────┐  ┌───────────────────────┐
         │   PostgreSQL           │  │   Redis                │
         │   (dados relacionais,  │  │   (cache de feed,      │
         │   fonte da verdade)    │  │   sessões, pub/sub de  │
         │                        │  │   notificações)        │
         └───────────────────────┘  └───────────────────────┘

                       ┌───────────────────────┐
                       │   Cloudinary            │
                       │   (upload/transformação │
                       │   de imagens e vídeos)   │
                       └───────────────────────┘
                                  ▲
                                  │  Upload direto (signed URL) ou via API
                                  │
                        App Flutter / API Go
```

**Papel do WebSocket:** o `websocket_handler.go` mantém conexões persistentes por usuário autenticado no **Hub** (`internal/websocket/hub.go`). Quando uma nova mensagem de Direct chega ou uma notificação é gerada (curtida, comentário, novo seguidor), o `notification_service` publica o evento no **Redis Pub/Sub**, que é consumido pelo Hub e retransmitido (broadcast) apenas para as conexões WebSocket dos usuários destinatários conectados naquele momento — o Redis Pub/Sub garante que isso funcione mesmo com **múltiplas instâncias da API** rodando (escalabilidade horizontal).

### 2.2 Estrutura de Pastas COMPLETA

#### Front-end (Flutter)

```
instagram_clone/
├── lib/
│   ├── main.dart                  # Ponto de entrada, inicialização do ProviderScope
│   ├── app/                       # Configuração global do app
│   │   ├── app.dart                # MaterialApp/CupertinoApp, tema, rotas
│   │   ├── router.dart             # GoRouter — definição de todas as rotas
│   │   └── theme/                  # Cores, tipografia, dark/light mode
│   ├── core/                       # Utilitários e infraestrutura transversal
│   │   ├── constants/               # URLs de API, chaves de storage, tamanhos fixos
│   │   ├── utils/                   # Formatadores de data, validadores, extensions
│   │   └── widgets/                 # Widgets reutilizáveis (botões, inputs, loaders)
│   ├── features/                   # Módulos por funcionalidade (feature-first)
│   │   ├── auth/                    # Login, Cadastro, Recuperação de senha
│   │   │   ├── data/                 # Models (DTOs), implementação de repositório
│   │   │   ├── domain/               # Interfaces de repositório, entidades puras
│   │   │   └── presentation/         # Telas + Providers (Riverpod)
│   │   ├── feed/                    # Timeline, listagem de Posts
│   │   ├── profile/                 # Perfil do usuário, edição, grade de posts
│   │   ├── stories/                 # Criação e visualização de Stories (24h)
│   │   ├── direct/                  # Lista de conversas + Chat (WebSocket)
│   │   └── notifications/           # Central de notificações
│   ├── services/                   # Integrações externas (não são "features")
│   │   ├── api_client.dart          # Instância do Dio + Interceptors (anexa JWT, refresh automático)
│   │   └── socket_service.dart      # Gerencia conexão WebSocket única do app
│   └── shared/                     # Models/entidades usados por 2+ features (ex: User)
├── assets/                         # Imagens estáticas, ícones, fontes
├── pubspec.yaml
└── README.md
```

| Pasta | Responsabilidade |
|---|---|
| `app/` | Configuração de nível de aplicativo: tema, rotas, providers globais. Não contém lógica de negócio. |
| `core/` | Código transversal reutilizado por **todas** as features — não deve importar nada de `features/`. |
| `features/<nome>/data` | Implementação concreta: chamadas HTTP, parsing de JSON (`fromJson`/`toJson`), cache local. |
| `features/<nome>/domain` | Contratos abstratos (interfaces de repositório) e entidades de negócio puras — não depende de `data`. |
| `features/<nome>/presentation` | Telas (Widgets) e Providers/ViewModels — a única camada que conhece `BuildContext`. |
| `services/` | Clientes de infraestrutura compartilhados por todas as features (HTTP, WebSocket, Storage). |
| `shared/` | Entidades usadas por múltiplas features (ex: `UserModel` é usado por `auth`, `feed` e `profile`). |

#### Back-end (Golang)

```
instagram-clone-api/
├── cmd/
│   └── api/                       # Ponto de entrada da aplicação
│       └── main.go                 # Inicializa config, DB, router e sobe o servidor HTTP
├── internal/                      # Código privado — não importável por outros módulos Go
│   ├── handlers/                   # Camada HTTP: recebe request, valida input, chama service, devolve JSON
│   │   ├── auth_handler.go
│   │   ├── post_handler.go
│   │   └── websocket_handler.go
│   ├── services/                   # Regras de negócio puras (não conhecem HTTP nem SQL diretamente)
│   │   ├── auth_service.go
│   │   ├── feed_service.go
│   │   └── notification_service.go
│   ├── repositories/                # Única camada que fala com o banco (PostgreSQL/Redis)
│   │   ├── user_repo.go
│   │   └── post_repo.go
│   ├── models/                     # Structs que representam tabelas (tags GORM)
│   │   └── models.go
│   ├── middlewares/                 # Interceptadores de requisição (Auth, CORS, Rate Limit)
│   │   ├── auth.go
│   │   └── cors.go
│   └── websocket/                   # Gerenciamento de conexões em tempo real
│       ├── hub.go                    # Registro central de clientes conectados + broadcast
│       └── client.go                 # Representa uma conexão individual (read/write pumps)
├── pkg/                            # Código reutilizável, potencialmente extraível como lib própria
│   ├── database/                    # Conexão e inicialização do PostgreSQL/Redis
│   ├── jwt/                         # Geração/validação de Access e Refresh Tokens
│   └── cloudinary/                  # Cliente de upload/transformação de mídia
├── migrations/                     # Scripts SQL versionados (golang-migrate)
├── .env.example
├── go.mod
├── go.sum
└── Dockerfile
```

| Pasta | Responsabilidade |
|---|---|
| `cmd/api/` | Único ponto de "montagem": lê config, injeta dependências, inicia o servidor. Sem lógica de negócio. |
| `internal/handlers/` | Tradução HTTP ↔ Go: parse do JSON de entrada, chamada ao service, serialização da resposta. **Nunca** acessa o banco diretamente. |
| `internal/services/` | O "cérebro" da aplicação — validações de regra de negócio (ex: "usuário não pode seguir a si mesmo"). Não sabe se foi chamado via REST ou WebSocket. |
| `internal/repositories/` | Isola todo o SQL/GORM. Se trocar de ORM no futuro, só esta camada muda. |
| `internal/models/` | Definição das entidades e suas tags de banco (`gorm:"..."`) e serialização (`json:"..."`). |
| `internal/middlewares/` | Funções que interceptam a requisição antes do handler (autenticação, CORS, limitação de taxa). |
| `internal/websocket/` | Padrão **Hub**: um goroutine central gerencia o mapa de conexões ativas e distribui mensagens. |
| `pkg/` | Utilitários que **poderiam** virar um módulo Go independente — sem dependência de `internal/`. |
| `migrations/` | Histórico versionado do schema do banco, aplicado via `golang-migrate` no CI/CD. |

### 2.3 Modelagem do Banco de Dados

#### Diagrama Entidade-Relacionamento (descritivo)

```
users ──┬──< posts >──┬──< comments
        │              ├──< likes (post_id, user_id)
        │              └──< saves (post_id, user_id)
        │
        ├──< stories
        │
        ├──< follows (follower_id, following_id) >── users (auto-relacionamento)
        │
        ├──< messages (sender_id, receiver_id) >── users (auto-relacionamento)
        │
        └──< notifications (recipient_id, actor_id, ...) 
```

- `users` é a entidade central; quase tudo referencia `users.id`.
- `follows`, `likes`, `saves` são **tabelas de junção** (N:N) com chave composta ou `UNIQUE(user_id, target_id)`.
- `messages` e `follows` são **auto-relacionamentos** (referenciam `users` duas vezes: origem e destino).
- `notifications` guarda um `actor_id` (quem gerou a ação) e `recipient_id` (quem recebe).

#### Tabelas, campos e índices

**`users`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK, default `gen_random_uuid()` |
| username | VARCHAR(30) | UNIQUE, NOT NULL |
| email | VARCHAR(255) | UNIQUE, NOT NULL |
| password_hash | VARCHAR(255) | NOT NULL (bcrypt/argon2) |
| full_name | VARCHAR(100) | NULL |
| bio | VARCHAR(150) | NULL |
| avatar_url | TEXT | NULL |
| is_private | BOOLEAN | DEFAULT false |
| created_at | TIMESTAMPTZ | DEFAULT now() |
| updated_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `UNIQUE(username)`, `UNIQUE(email)`, `INDEX` em `username` com `pg_trgm` (busca parcial no Explorar).

**`posts`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| user_id | UUID | FK → users.id, NOT NULL |
| caption | TEXT | NULL |
| media_urls | JSONB | NOT NULL (array de URLs Cloudinary, suporta carrossel) |
| location | VARCHAR(255) | NULL |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `INDEX(user_id, created_at DESC)` (feed do perfil), `INDEX(created_at DESC)` (feed global paginado).

**`comments`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| post_id | UUID | FK → posts.id, NOT NULL |
| user_id | UUID | FK → users.id, NOT NULL |
| content | VARCHAR(500) | NOT NULL |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `INDEX(post_id, created_at)`.

**`likes`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| post_id | UUID | FK → posts.id, NOT NULL |
| user_id | UUID | FK → users.id, NOT NULL |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `UNIQUE(post_id, user_id)` (impede curtida duplicada), `INDEX(post_id)` (contagem rápida).

**`follows`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| follower_id | UUID | FK → users.id, NOT NULL |
| following_id | UUID | FK → users.id, NOT NULL |
| status | VARCHAR(10) | DEFAULT 'accepted' (ou 'pending' se conta privada) |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `UNIQUE(follower_id, following_id)`, `INDEX(following_id)` (contar seguidores), `INDEX(follower_id)` (contar seguindo). Constraint `CHECK(follower_id <> following_id)`.

**`saves`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| user_id | UUID | FK → users.id, NOT NULL |
| post_id | UUID | FK → posts.id, NOT NULL |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `UNIQUE(user_id, post_id)`.

**`stories`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| user_id | UUID | FK → users.id, NOT NULL |
| media_url | TEXT | NOT NULL |
| created_at | TIMESTAMPTZ | DEFAULT now() |
| expires_at | TIMESTAMPTZ | NOT NULL (created_at + 24h) |

Índices: `INDEX(user_id, expires_at)`. Job periódico (ou filtro em query) remove/ignora expirados.

**`messages`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| sender_id | UUID | FK → users.id, NOT NULL |
| receiver_id | UUID | FK → users.id, NOT NULL |
| content | TEXT | NULL (texto) |
| media_url | TEXT | NULL (imagem/áudio opcional) |
| read_at | TIMESTAMPTZ | NULL |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `INDEX(sender_id, receiver_id, created_at)`, `INDEX(receiver_id, read_at)` (contagem de não lidas).

**`notifications`**

| Campo | Tipo | Constraints |
|---|---|---|
| id | UUID | PK |
| recipient_id | UUID | FK → users.id, NOT NULL |
| actor_id | UUID | FK → users.id, NOT NULL |
| type | VARCHAR(20) | NOT NULL (`like`, `comment`, `follow`, `mention`) |
| entity_id | UUID | NULL (id do post/comment relacionado) |
| read_at | TIMESTAMPTZ | NULL |
| created_at | TIMESTAMPTZ | DEFAULT now() |

Índices: `INDEX(recipient_id, created_at DESC)`, `INDEX(recipient_id, read_at)`.

#### Exemplo de Schema SQL

```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(30) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    bio VARCHAR(150),
    avatar_url TEXT,
    is_private BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_users_username_trgm ON users USING gin (username gin_trgm_ops);

CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    caption TEXT,
    media_urls JSONB NOT NULL,
    location VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_posts_user_created ON posts(user_id, created_at DESC);
CREATE INDEX idx_posts_created ON posts(created_at DESC);

CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content VARCHAR(500) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_comments_post_created ON comments(post_id, created_at);

CREATE TABLE likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(post_id, user_id)
);
CREATE INDEX idx_likes_post ON likes(post_id);

CREATE TABLE follows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    follower_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    following_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(10) NOT NULL DEFAULT 'accepted',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(follower_id, following_id),
    CHECK (follower_id <> following_id)
);
CREATE INDEX idx_follows_following ON follows(following_id);
CREATE INDEX idx_follows_follower ON follows(follower_id);

CREATE TABLE saves (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(user_id, post_id)
);

CREATE TABLE stories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    media_url TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX idx_stories_user_expires ON stories(user_id, expires_at);

CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    receiver_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT,
    media_url TEXT,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_messages_conversation ON messages(sender_id, receiver_id, created_at);
CREATE INDEX idx_messages_unread ON messages(receiver_id, read_at);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    actor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL,
    entity_id UUID,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notifications_recipient_created ON notifications(recipient_id, created_at DESC);
CREATE INDEX idx_notifications_unread ON notifications(recipient_id, read_at);
```

### 2.4 Endpoints da API (REST + WebSocket)

> Convenção: todas as rotas protegidas exigem `Authorization: Bearer <access_token>`. Respostas de erro seguem o formato:
> ```json
> { "error": { "code": "VALIDATION_ERROR", "message": "descrição legível" } }
> ```

#### Auth

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| POST | `/api/v1/auth/register` | - | `{ "username", "email", "password" }` | `201` `{ "user": {...} }` | `400` (validação), `409` (email/username já existe) |
| POST | `/api/v1/auth/login` | - | `{ "email", "password" }` | `200` `{ "access_token", "user" }` + Set-Cookie refresh_token | `401` (credenciais inválidas) |
| POST | `/api/v1/auth/refresh` | Cookie `refresh_token` | - | `200` `{ "access_token" }` | `401` (token inválido/expirado) |
| POST | `/api/v1/auth/logout` | Bearer | - | `204` | `401` |

#### Users

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| GET | `/api/v1/users/:username` | Bearer | - | `200` `{ "id", "username", "bio", "followers_count", ... }` | `404` |
| PATCH | `/api/v1/users/me` | Bearer | `{ "bio", "avatar_url", ... }` | `200` `{ "user": {...} }` | `400`, `401` |
| GET | `/api/v1/users/search?q=` | Bearer | - | `200` `{ "users": [...] }` | `401` |

#### Posts

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| POST | `/api/v1/posts` | Bearer | `{ "caption", "media_urls": [], "location" }` | `201` `{ "post": {...} }` | `400`, `401` |
| GET | `/api/v1/posts/feed?cursor=` | Bearer | - | `200` `{ "posts": [...], "next_cursor" }` | `401` |
| GET | `/api/v1/posts/:id` | Bearer | - | `200` `{ "post": {...} }` | `404` |
| DELETE | `/api/v1/posts/:id` | Bearer | - | `204` | `403` (não é o dono), `404` |

#### Comments

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| POST | `/api/v1/posts/:id/comments` | Bearer | `{ "content" }` | `201` `{ "comment": {...} }` | `400`, `404` |
| GET | `/api/v1/posts/:id/comments` | Bearer | - | `200` `{ "comments": [...] }` | `404` |
| DELETE | `/api/v1/comments/:id` | Bearer | - | `204` | `403`, `404` |

#### Likes

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| POST | `/api/v1/posts/:id/like` | Bearer | - | `200` `{ "liked": true, "likes_count" }` | `404` |
| DELETE | `/api/v1/posts/:id/like` | Bearer | - | `200` `{ "liked": false, "likes_count" }` | `404` |

#### Follows

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| POST | `/api/v1/users/:id/follow` | Bearer | - | `200` `{ "status": "accepted" \| "pending" }` | `400` (auto-seguir), `404` |
| DELETE | `/api/v1/users/:id/follow` | Bearer | - | `204` | `404` |
| GET | `/api/v1/users/:id/followers` | Bearer | - | `200` `{ "users": [...] }` | `404` |
| GET | `/api/v1/users/:id/following` | Bearer | - | `200` `{ "users": [...] }` | `404` |

#### Saves

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| POST | `/api/v1/posts/:id/save` | Bearer | - | `200` `{ "saved": true }` | `404` |
| DELETE | `/api/v1/posts/:id/save` | Bearer | - | `200` `{ "saved": false }` | `404` |
| GET | `/api/v1/users/me/saved` | Bearer | - | `200` `{ "posts": [...] }` | `401` |

#### Stories

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| POST | `/api/v1/stories` | Bearer | `{ "media_url" }` | `201` `{ "story": {...} }` | `400`, `401` |
| GET | `/api/v1/stories/feed` | Bearer | - | `200` `{ "stories_by_user": [...] }` | `401` |

#### Direct (Messages)

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| GET | `/api/v1/messages/conversations` | Bearer | - | `200` `{ "conversations": [...] }` | `401` |
| GET | `/api/v1/messages/:userId` | Bearer | - | `200` `{ "messages": [...] }` | `404` |
| POST | `/api/v1/messages/:userId` | Bearer | `{ "content", "media_url" }` | `201` `{ "message": {...} }` (também emitido via WS) | `400`, `404` |

#### Notifications

| Método | Rota | Headers | Body | Sucesso | Erros |
|---|---|---|---|---|---|
| GET | `/api/v1/notifications` | Bearer | - | `200` `{ "notifications": [...] }` | `401` |
| PATCH | `/api/v1/notifications/read` | Bearer | `{ "ids": [] }` | `204` | `401` |

#### WebSocket — `wss://api.exemplo.com/ws?token=<access_token>`

| Evento | Direção | Payload |
|---|---|---|
| `new_message` | Server → Client | `{ "type": "new_message", "data": { "id", "sender_id", "content", "created_at" } }` |
| `typing` | Client ↔ Server | `{ "type": "typing", "data": { "to_user_id" } }` |
| `notification` | Server → Client | `{ "type": "notification", "data": { "id", "actor", "type", "entity_id" } }` |
| `story_update` | Server → Client | `{ "type": "story_update", "data": { "user_id", "story_id" } }` |

### 2.5 Fluxos de Autenticação e Autorização

**Cadastro:**
1. Cliente envia `POST /auth/register` com username/email/senha.
2. Servidor valida unicidade (username/email), aplica hash da senha (`bcrypt`, cost 12).
3. Cria o usuário; opcionalmente dispara e-mail de verificação (fora do MVP inicial, pode ser feature flag).
4. Retorna `201` — usuário deve fazer login em seguida (ou já recebe tokens, dependendo da decisão de produto).

**Login:**
1. Cliente envia `POST /auth/login` com email/senha.
2. Servidor valida a senha com `bcrypt.CompareHashAndPassword`.
3. Gera **Access Token** (JWT, exp 15 min, claims: `user_id`, `exp`) e **Refresh Token** (JWT opaco ou aleatório, exp 30 dias, persistido em tabela `refresh_tokens` ou Redis para permitir revogação).
4. Access Token retorna no corpo da resposta; Refresh Token é setado como Cookie `HttpOnly; Secure; SameSite=Strict` (Web) — no mobile, o cliente Flutter recebe o refresh token no corpo e o persiste manualmente em `flutter_secure_storage`.

**Renovação (Refresh):**
1. Quando o Access Token expira (interceptor do Dio detecta `401`), o app chama `POST /auth/refresh` enviando o Refresh Token (via cookie na Web, ou header customizado no mobile).
2. Servidor valida o Refresh Token (assinatura + verifica se não foi revogado), emite novo Access Token.
3. Se o Refresh Token também estiver expirado/inválido, força novo login.

**Middleware de autenticação (Go):**
```go
// internal/middlewares/auth.go — ilustrativo, não é implementação completa
func AuthMiddleware() gin.HandlerFunc {
    return func(c *gin.Context) {
        token := extractBearerToken(c.GetHeader("Authorization"))
        claims, err := jwt.ValidateAccessToken(token)
        if err != nil {
            c.AbortWithStatusJSON(401, gin.H{"error": "invalid or expired token"})
            return
        }
        c.Set("user_id", claims.UserID)
        c.Next()
    }
}
```
Esse middleware é aplicado a todas as rotas do grupo `/api/v1` exceto `auth/register`, `auth/login` e `auth/refresh`.

---

## PARTE 3 - BOAS PRÁTICAS E DIRETRIZES

### 3.1 Padrões de Código

- **Golang**: seguir `gofmt` e `go vet` obrigatoriamente (idealmente via hook de pre-commit). Exportados em `CamelCase` (ex: `func GetUserByID`), internos em `camelCase` (ex: `func hashPassword`). Erros sempre tratados explicitamente: `if err != nil { return err }` — nunca ignorar com `_`.
- **Flutter**: arquivos em `snake_case.dart`. Preferir `StatelessWidget` sempre que possível; usar `StatefulWidget` apenas quando há estado local real (não gerenciado por Riverpod). Usar construtores `const` sempre que o widget não depender de estado dinâmico (reduz rebuilds).
- **Commits**: [Conventional Commits](https://www.conventionalcommits.org/) — `feat:`, `fix:`, `chore:`, `refactor:`, `test:`, `docs:`.
- **Linters**: `golangci-lint` (Go) configurado no CI; `flutter analyze` (Flutter) como gate obrigatório antes de merge.

### 3.2 Segurança

- ✅ Validação de input: `go-playground/validator` via tags em structs Go (`binding:"required,email"`); no Flutter, validação de formulário com `Form` + `TextFormField.validator`.
- ✅ Proteção contra SQL Injection: uso exclusivo de GORM (queries parametrizadas) — **nunca** concatenar strings SQL manualmente.
- ✅ Rate Limiting: ex. 100 req/min por IP (middleware `gin-contrib/limiter` ou implementação com Redis + sliding window) para mitigar brute-force em `/auth/login`.
- ✅ CORS: configurado apenas para as origens do front-end hospedado (nunca `AllowAllOrigins: true` em produção).
- ✅ Upload seguro: validar `Content-Type` real do arquivo (não confiar só na extensão), limitar tamanho máximo (10MB), delegar transformação/sanitização de mídia ao Cloudinary.
- ❌ Nunca logar senhas, tokens ou dados sensíveis, mesmo em ambiente de desenvolvimento.

### 3.3 Performance

- **Cache com Redis**: feed do usuário (invalidado ao criar novo post de quem ele segue), contagem de curtidas/comentários (contador incremental, sincronizado periodicamente com Postgres), sessões e refresh tokens revogáveis.
- **Otimização de queries**: usar índices compostos (ver seção 2.3), evitar N+1 usando `Preload()` do GORM de forma deliberada (ex: carregar `User` junto do `Post` em uma única query) — **nunca** fazer loop chamando o banco por item.
- **Flutter**: usar `.select()` do Riverpod para rebuildar apenas o widget que depende do dado específico (não a árvore inteira); `cached_network_image` para todas as imagens de rede, evitando redownload.
- **Go**: usar goroutines para processamento assíncrono não bloqueante (ex: `go notificationService.Notify(...)` ao criar uma curtida), sempre com `context.Context` para cancelamento e `sync.WaitGroup`/canais quando for necessário aguardar conclusão.

### 3.4 Testes

- **Go**: testes unitários com o pacote `testing` padrão + `testify/assert` para legibilidade; testes de integração contra um banco de teste (container Postgres efêmero via `testcontainers-go` ou banco de teste dedicado).
- **Flutter**: testes unitários (`test`) para lógica de providers/repositórios; testes de widget (`WidgetTester`) para telas isoladas; testes de integração (`integration_test`) para fluxos críticos (login, criar post).
- **Mocks**: `gomock` (ou `mockery`) no Go; `mocktail` no Flutter.

### 3.5 DevOps e Deploy

**Dockerfile multi-stage (Go) — ilustrativo:**
```dockerfile
FROM golang:1.23-alpine AS builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o server ./cmd/api

FROM alpine:latest
WORKDIR /app
COPY --from=builder /app/server .
EXPOSE 8080
CMD ["./server"]
```

**docker-compose.yml (ambiente local) — ilustrativo:**
```yaml
services:
  api:
    build: .
    ports: ["8080:8080"]
    env_file: .env
    depends_on: [postgres, redis]
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: instagram_clone
      POSTGRES_PASSWORD: postgres
    ports: ["5432:5432"]
  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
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
      - uses: actions/setup-go@v5
        with: { go-version: '1.23' }
      - run: go test ./...
      - run: golangci-lint run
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
| `CLOUDINARY_URL` | Credenciais da conta Cloudinary |
| `ALLOWED_ORIGINS` | Lista de origens permitidas para CORS |
| `PORT` | Porta do servidor HTTP |

---

## PARTE 4 - ROTEIRO DE DESENVOLVIMENTO (PASSO A PASSO)

> Cada Sprint dura 7 dias. ✅ = critério de aceite obrigatório para considerar o sprint concluído.

### Sprint 0 — Configuração do Ambiente
- **Arquivos criados**: `go.mod`, `Dockerfile`, `docker-compose.yml`, `.env.example`, projeto Flutter inicial (`flutter create`), `.github/workflows/ci.yml`.
- **Dependências**: Go (`gin`, `gorm`, `godotenv`), Flutter (`riverpod`, `dio`, `go_router`).
- **Critérios de aceite**: ✅ `docker-compose up` sobe Postgres+Redis+API; ✅ `flutter run` exibe tela padrão; ✅ CI roda `go test` e `flutter analyze` sem erros.

### Sprint 1 — Modelagem do BD + CRUD de Usuários (Back-end)
- **Arquivos**: `internal/models/models.go`, `migrations/0001_create_users.sql`, `internal/repositories/user_repo.go`, `internal/handlers/user_handler.go`.
- **Dependências**: `golang-migrate/migrate`.
- **Critérios de aceite**: ✅ Migration cria tabela `users`; ✅ endpoints de criar/buscar usuário funcionam via Postman/curl.

### Sprint 2 — Autenticação JWT + Middlewares
- **Arquivos**: `pkg/jwt/jwt.go`, `internal/services/auth_service.go`, `internal/middlewares/auth.go`, `internal/handlers/auth_handler.go`.
- **Dependências**: `golang-jwt/jwt`, `golang.org/x/crypto/bcrypt`.
- **Critérios de aceite**: ✅ Registro e login funcionais; ✅ rotas protegidas retornam `401` sem token válido; ✅ refresh token funcional.

### Sprint 3 — Telas de Login/Cadastro no Flutter + Integração
- **Arquivos**: `features/auth/presentation/*`, `services/api_client.dart`.
- **Dependências**: `flutter_secure_storage`, `dio`.
- **Critérios de aceite**: ✅ Usuário consegue se cadastrar e logar pelo app; ✅ token persistido e reenviado automaticamente em requisições.

### Sprint 4 — CRUD de Posts + Feed (Back-end e Front-end)
- **Arquivos**: `internal/handlers/post_handler.go`, `internal/services/feed_service.go`, `features/feed/presentation/*`.
- **Dependências**: integração Cloudinary (`pkg/cloudinary`), `cached_network_image` (Flutter).
- **Critérios de aceite**: ✅ Criar post com upload de imagem; ✅ feed paginado (cursor) renderizado no app.

### Sprint 5 — Interações (Curtidas, Comentários) e Salvos
- **Arquivos**: `internal/handlers/{like,comment,save}_handler.go`, widgets de interação no `feed`.
- **Critérios de aceite**: ✅ Curtir/descurtir atualiza contador em tempo real na UI; ✅ comentar e salvar funcionam ponta a ponta.

### Sprint 6 — Seguir/Deixar de Seguir + Explorar/Sugestões
- **Arquivos**: `internal/handlers/follow_handler.go`, `features/profile/*`, tela de Explorar.
- **Critérios de aceite**: ✅ Seguir/deixar de seguir reflete em contadores; ✅ tela de Explorar lista sugestões (posts de não-seguidos).

### Sprint 7 — Stories (24h) + WebSocket para Direct
- **Arquivos**: `internal/websocket/{hub,client}.go`, `features/stories/*`, `features/direct/*`, `socket_service.dart`.
- **Dependências**: `gorilla/websocket`, `web_socket_channel` (Flutter).
- **Critérios de aceite**: ✅ Stories expiram após 24h (não aparecem mais no feed de stories); ✅ mensagens de Direct trafegam em tempo real via WebSocket.

### Sprint 8 — Notificações em Tempo Real + Central
- **Arquivos**: `internal/services/notification_service.go`, integração Redis Pub/Sub, `features/notifications/*`.
- **Critérios de aceite**: ✅ Curtida/comentário/novo seguidor geram notificação em tempo real; ✅ central de notificações lista histórico com paginação.

### Sprint 9 — Testes E2E, Polimento, Deploy e Documentação Final
- **Arquivos**: suíte de testes de integração, ajustes de Dark Mode, PWA manifest.
- **Critérios de aceite**: ✅ Deploy do back-end em produção (Railway/Fly.io); ✅ deploy do Flutter Web (Vercel/Netlify); ✅ testes E2E cobrindo os fluxos críticos passam no CI.

---

## PARTE 5 - PROMPT PARA GOOGLE STITCH (UI/UX)

> Copie o bloco abaixo integralmente para o Google Stitch (ou Figma AI) para gerar as telas do Instagram Clone.
>
> **Nota**: a paleta e a tipografia abaixo refletem o design system "Vibrant Social System" já gerado no Google Stitch (26 telas produzidas — ver [STITCH-PROMPTS.md](STITCH-PROMPTS.md), que agora traz também os prompts por tela em inglês), e não mais um ponto de partida hipotético. Use este prompt como referência para replicar/estender o design existente com consistência.

```
Crie o design completo de um aplicativo mobile-first (com adaptação responsiva para tablet e web) chamado "Instagram Clone", inspirado visualmente no Instagram mas com identidade própria.

IDENTIDADE VISUAL (design system "Vibrant Social System", já gerado no Google Stitch)
- Paleta de cores:
  - Primária (ações, botões, links): #413FD6 · container/variante de destaque: #5B5BF0
  - Secundária: #575897
  - Terciária (acentos, badges, elementos de marca): #8F4000
  - Fundo claro: #FCF8FF
  - Erro/Sucesso: sem token confirmado no Stitch — se necessário, usar valores convencionais (ex.: erro #ED4956, sucesso #2ECC71) apenas como fallback provisório, sujeitos a ajuste no próprio Stitch.
- Tipografia: Google Fonts "Poppins" (pesos 600/700) para títulos e branding; "Inter" para textos de UI/corpo.
- Espaçamento base: grid de 8px (paddings/margins múltiplos de 8: 8, 16, 24, 32).
- Cantos arredondados: 16px para cards, 8px para botões, circular para avatares e stories.

TELAS OBRIGATÓRIAS

1. LOGIN
   - Logo centralizado no topo, campos de Email/Usuário e Senha (inputs com bordas 1px, foco em cor primária), botão "Entrar" full-width, link "Esqueci minha senha", divisor "ou", link para Cadastro.

2. CADASTRO
   - Campos: Nome completo, Usuário, Email, Senha (com indicador de força), checkbox de termos, botão "Cadastrar" full-width.

3. FEED
   - AppBar superior fixa com logo à esquerda e ícones de Direct (envelope) e notificações (coração) à direita.
   - Barra horizontal de Stories logo abaixo do AppBar: círculos de 64px com borda em gradiente (não visualizado = gradiente colorido, visualizado = cinza), avatar do próprio usuário com "+" primeiro na lista.
   - Lista vertical de PostCards (scroll infinito): cada card com header (avatar 32px + username + localização + menu "..."), mídia (proporção 1:1 ou 4:5, suporte a carrossel com dots indicadores), barra de ações (like/comment/share/save com ícones outline que preenchem ao ativar), contagem de curtidas em negrito, legenda (username em negrito + texto), "ver todos os N comentários", timestamp relativo ("há 2h").

4. PERFIL
   - Header com avatar grande (86px), username, contadores (Posts/Seguidores/Seguindo) em linha, bio, botão "Editar perfil" (próprio) ou "Seguir/Seguindo" + "Mensagem" (outro usuário).
   - Destaques de Stories em círculos horizontais abaixo do header.
   - Grade de posts 3 colunas, gap de 2px, thumbnails quadrados.

5. CRIAÇÃO DE POST
   - Etapa 1: seleção de mídia da galeria (grid) ou câmera.
   - Etapa 2: preview da mídia + campo de legenda (multiline) + campo de localização + botão "Compartilhar" fixo no rodapé.

6. EXPLORAR
   - Grid de 3 colunas com posts de tamanhos variados (um item ocasional ocupa 2x2), sem gap, carregamento infinito.

7. DIRECT — Lista de Conversas
   - Lista vertical: avatar (48px) + username + preview da última mensagem + timestamp, indicador de não lida (ponto colorido).

8. DIRECT — Chat
   - Bolhas de mensagem (enviadas à direita em cor primária, recebidas à esquerda em cinza claro/escuro), indicador de "digitando...", campo de input fixo no rodapé com botão de anexo e enviar.

9. NOTIFICAÇÕES
   - Lista agrupada por período ("Hoje", "Esta semana", "Mais antigas"): avatar do ator + texto ("username curtiu sua foto") + thumbnail do post relacionado (se aplicável) + timestamp.

10. MODAIS
    - Comentários: modal bottom-sheet com lista de comentários + input fixo no rodapé.
    - Configurações: modal/tela com lista de opções (Editar perfil, Privacidade, Notificações, Tema, Sair) em formato de lista com ícones à esquerda.

COMPONENTES REUTILIZÁVEIS
- PostCard, StoryCircle (com borda em gradiente animada), BottomNavigation (5 ícones: Home, Buscar, Criar [+ central destacado], Reels/Explorar, Perfil), Sidebar (versão desktop/web substituindo a BottomNavigation, fixa à esquerda).

MICROINTERAÇÕES
- Animação de "like": coração aumenta de escala (1 → 1.3 → 1) com leve rotação ao tocar, duplo toque na imagem também curte com animação de coração grande no centro (fade + scale).
- Loading skeletons: blocos cinza pulsantes (shimmer) no formato exato dos elementos (avatar circular, linhas de texto, retângulo de imagem) enquanto o conteúdo carrega.
- Transição de tela: slide horizontal padrão em mobile, fade em modais/bottom-sheets.

RESPONSIVIDADE
- 375px (mobile): BottomNavigation visível, feed em coluna única, largura total.
- 768px (tablet): feed centralizado com largura máxima de 600px, BottomNavigation ainda visível ou migrando para Sidebar compacta (apenas ícones).
- 1024px+ (web/desktop): Sidebar fixa à esquerda (ícones + labels), feed central com largura máxima de 470px, coluna direita opcional com sugestões de "Seguir" (estilo Instagram Web).
```

---

> ⚠️ **Lembrete final**: este documento é uma referência arquitetural. O código-fonte completo do projeto deve ser desenvolvido incrementalmente seguindo o roteiro da Parte 4 — os trechos de código aqui são **ilustrativos**, não a implementação final.
