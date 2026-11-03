# Instagram Clone (Blue Edition) — Documentação

Documentação de planejamento de um clone do Instagram full-stack: front-end **Flutter** (mobile iOS/Android + Web/PWA) e back-end **Golang** (Gin, GORM, PostgreSQL, Redis, WebSocket, Cloudinary). Público: quem vai desenvolver o produto. Estado: **ideia/planejamento com UI já gerada no Google Stitch** (26 telas); a pasta contém apenas documentação, **nenhum código-fonte** (o próprio documento afirma isso).

## 1. Visão geral e objetivo

- **O que é**: um "mapa da mina" arquitetural para construir uma rede social inspirada no Instagram "com identidade própria". Reúne decisões tecnológicas justificadas, arquitetura, modelo de dados, contrato de API, boas práticas, roteiro em sprints e um prompt de UI para o Stitch.
- **Contexto de projeto declarado**: rede social de alta performance (muitas leituras, escrita em rajadas, tempo real, relacionamentos fortes entre usuários, posts, curtidas e seguidores).
- **Funcionalidades-alvo**: autenticação, feed com scroll infinito, perfil, posts com carrossel, curtidas, comentários, salvos, seguir (com contas privadas), Explorar/busca, Stories de 24 h, Direct em tempo real, notificações em tempo real.
- **Proposta**: mesmo código Flutter para mobile e web (o documento cita "+95%" de reaproveitamento), back-end concorrente em Go e banco relacional.

## 2. Conteúdo da pasta

| Arquivo | Tipo | Para que serve |
|---|---|---|
| `ARQUITETURA.md` (~57 KB) | Documentação técnica | 5 partes: decisões tecnológicas, arquitetura (diagrama, pastas, banco, API, auth), boas práticas, roteiro de sprints, prompt de UI para o Stitch |
| `STITCH.md` | Registro de projeto de UI | Link do projeto no Google Stitch, design system "Vibrant Social System", resumo de telas geradas e thumbnail |
| `DOCUMENTACAO.md` | Este documento | Síntese das fontes acima |

## 3. Funcionalidades, telas e fluxos

### 3.1 Telas previstas (Parte 5 de `ARQUITETURA.md`)

| Tela | Descrição resumida |
|---|---|
| Login | Logo, email/usuário e senha, "Entrar", "Esqueci minha senha", divisor "ou", link para Cadastro |
| Cadastro | Nome completo, usuário, email, senha com indicador de força, termos, "Cadastrar" |
| Feed | AppBar com Direct e notificações; barra de Stories (círculos 64 px, borda em gradiente se não visto, cinza se visto, o próprio usuário com "+" primeiro); PostCards com scroll infinito, carrossel com dots, ações like/comentar/compartilhar/salvar, contagem de curtidas, legenda, "ver todos os N comentários" e tempo relativo |
| Perfil | Avatar 86 px, contadores Posts/Seguidores/Seguindo, bio, "Editar perfil" (próprio) ou "Seguir/Seguindo" + "Mensagem"; destaques de Stories; grade 3 colunas com gap de 2 px |
| Criação de post | Etapa 1: galeria/câmera; Etapa 2: preview, legenda, localização, "Compartilhar" fixo no rodapé |
| Explorar | Grade de 3 colunas com tamanhos variados (item ocasional 2x2), sem gap, carregamento infinito |
| Direct - lista | Avatar 48 px, username, prévia, horário, ponto de não lida |
| Direct - chat | Bolhas (enviadas à direita em cor primária), "digitando...", input fixo com anexo e enviar |
| Notificações | Agrupadas em "Hoje", "Esta semana", "Mais antigas", com avatar do ator, texto e thumbnail |
| Modais | Comentários (bottom-sheet) e Configurações (Editar perfil, Privacidade, Notificações, Tema, Sair) |

Componentes reutilizáveis: PostCard, StoryCircle (borda em gradiente animada), BottomNavigation (5 ícones: Home, Buscar, Criar central, Reels/Explorar, Perfil) e Sidebar (versão desktop/web).

Microinterações: animação de like (escala 1 -> 1.3 -> 1 com leve rotação; duplo toque exibe coração grande), skeletons com shimmer, transições slide (mobile) e fade (modais).

Responsividade: 375 px (mobile, BottomNavigation, coluna única), 768 px (feed centralizado até 600 px, navegação inferior ou Sidebar compacta), 1024 px+ (Sidebar fixa com ícones e labels, feed até 470 px, coluna direita opcional com sugestões).

### 3.2 Fluxos de autenticação (seção 2.5)

- **Cadastro**: `POST /auth/register`; valida unicidade, hash `bcrypt` (cost 12); verificação de e-mail "fora do MVP, pode ser feature flag"; retorna `201`, e o login subsequente ou tokens imediatos "dependem da decisão de produto".
- **Login**: valida com `bcrypt.CompareHashAndPassword`; gera Access Token (JWT, 15 min, claims `user_id`, `exp`) e Refresh Token (30 dias, persistido em tabela `refresh_tokens` ou Redis para permitir revogação). Web: refresh em cookie `HttpOnly; Secure; SameSite=Strict`. Mobile: refresh recebido no corpo e salvo em `flutter_secure_storage`.
- **Refresh**: o interceptor do Dio detecta `401` e chama `POST /auth/refresh` (cookie na Web, header customizado no mobile); se o refresh falhar, força novo login.
- **Middleware Go**: `AuthMiddleware` extrai o Bearer, valida e injeta `user_id`; aplicado a `/api/v1` exceto register, login e refresh.

### 3.3 Tempo real

O `websocket_handler.go` mantém uma conexão por usuário no **Hub** (`internal/websocket/hub.go`). Quando chega mensagem de Direct ou notificação (curtida, comentário, seguidor), o `notification_service` publica no **Redis Pub/Sub**; o Hub retransmite só aos destinatários conectados. O Pub/Sub permite várias instâncias da API (escala horizontal).

## 4. Arquitetura e tecnologias

### 4.1 Decisões tecnológicas (Parte 1)

| Camada | Escolha | Alternativas comparadas | Justificativa resumida (do original) |
|---|---|---|---|
| Front-end | Flutter | React Native, Ionic | Renderização nativa 60-120 fps, um código para mobile e web, consistência visual |
| Back-end | Golang | Node.js, Python, Java | Goroutines baratas para WebSocket em massa, binário único, imagens Docker pequenas |
| Banco | PostgreSQL | MongoDB, MySQL | Domínio relacional (N:N), ACID, JSONB, full-text, `pg_trgm` |
| ORM/DB lib | GORM | pgx, sqlc | Produtividade em MVP, `AutoMigrate`, Preload; mitigar N+1; `db.Raw()` para SQL cru |
| Framework web | Gin | Fiber, Echo | Compatível com `net/http`, maior comunidade |
| Estado Flutter | Riverpod | BLoC, Provider | Segurança em compilação, pouco boilerplate, sem `BuildContext` |
| WebSocket | gorilla/websocket | `net/http` nativo | Padrão de fato, Hub pattern, ping/pong |
| Auth | JWT + Refresh Token | - | Access curto, refresh em storage seguro/cookie HttpOnly |
| Mídia | Cloudinary | - | Upload e transformação de imagens/vídeos (signed URL ou via API) |
| Cache/pubsub | Redis | - | Cache de feed, sessões, refresh tokens revogáveis, Pub/Sub |

Hospedagem recomendada: back-end em Railway ou Fly.io; Flutter Web em Vercel ou Netlify; builds mobile via Firebase App Distribution, depois TestFlight / Play Console.

### 4.2 Diagrama de arquitetura (resumo textual do original)

```
Clientes Flutter (iOS, Android, Web/PWA)
  api_client.dart (Dio, HTTPS + JWT)   socket_service.dart (WSS)
            |                                   |
            v                                   v
   API Gateway (Gin: CORS, Auth JWT, RateLimit)
     |-- REST Handlers  |-- WebSocket Handler (Hub+Client)  |-- Background Workers (goroutines)
            \________________ Camada de Serviços ________________/
                                  |
                        Camada de Repositórios
                         |                     |
                   PostgreSQL (fonte       Redis (cache, sessões,
                   da verdade)              pub/sub)
   Cloudinary (upload/transformação de mídia), usado pelo app ou pela API
```

### 4.3 Estrutura de pastas

**Flutter** (`instagram_clone/lib`): `main.dart`; `app/` (app, router com GoRouter, theme); `core/` (constants, utils, widgets); `features/` (auth, feed, profile, stories, direct, notifications, cada uma com `data`, `domain`, `presentation`); `services/` (`api_client.dart`, `socket_service.dart`); `shared/` (entidades usadas por 2+ features). Regras: `core` não importa de `features`; `domain` não depende de `data`; só `presentation` conhece `BuildContext`.

**Go** (`instagram-clone-api`): `cmd/api/main.go`; `internal/` com `handlers`, `services`, `repositories`, `models`, `middlewares`, `websocket` (`hub.go`, `client.go`); `pkg/` (`database`, `jwt`, `cloudinary`); `migrations/` (golang-migrate); `.env.example`, `Dockerfile`. Handlers nunca acessam o banco; services não conhecem HTTP/SQL; repositories isolam todo o SQL/GORM.

### 4.4 Modelo de dados (PostgreSQL)

Relações: `users` central; `follows`, `likes`, `saves` como tabelas de junção; `messages` e `follows` como auto-relacionamentos; `notifications` com `actor_id` e `recipient_id`.

| Tabela | Campos principais | Índices / constraints notáveis |
|---|---|---|
| `users` | id UUID, username (30), email (255), password_hash, full_name, bio (150), avatar_url, is_private, created_at, updated_at | UNIQUE username e email; GIN `pg_trgm` em username |
| `posts` | id, user_id, caption, media_urls JSONB (carrossel), location, created_at | (user_id, created_at DESC), (created_at DESC) |
| `comments` | id, post_id, user_id, content (500), created_at | (post_id, created_at) |
| `likes` | id, post_id, user_id, created_at | UNIQUE(post_id, user_id); INDEX(post_id) |
| `follows` | id, follower_id, following_id, status ('accepted'/'pending'), created_at | UNIQUE par; CHECK follower <> following; índices por ambos os lados |
| `saves` | id, user_id, post_id, created_at | UNIQUE(user_id, post_id) |
| `stories` | id, user_id, media_url, created_at, expires_at | (user_id, expires_at); job periódico ou filtro por query remove/ignora expirados |
| `messages` | id, sender_id, receiver_id, content, media_url, read_at, created_at | (sender_id, receiver_id, created_at); (receiver_id, read_at) |
| `notifications` | id, recipient_id, actor_id, type (`like`, `comment`, `follow`, `mention`), entity_id, read_at, created_at | (recipient_id, created_at DESC); (recipient_id, read_at) |

O original traz o script SQL completo (extensões `pgcrypto` e `pg_trgm`, FKs com `ON DELETE CASCADE`).

### 4.5 API REST e WebSocket

Prefixo `/api/v1`; rotas protegidas usam `Authorization: Bearer`. Erro padrão: `{ "error": { "code", "message" } }`.

| Grupo | Rotas |
|---|---|
| Auth | `POST /auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout` |
| Users | `GET /users/:username`, `PATCH /users/me`, `GET /users/search?q=` |
| Posts | `POST /posts`, `GET /posts/feed?cursor=`, `GET /posts/:id`, `DELETE /posts/:id` |
| Comments | `POST` e `GET /posts/:id/comments`, `DELETE /comments/:id` |
| Likes | `POST` e `DELETE /posts/:id/like` |
| Follows | `POST` e `DELETE /users/:id/follow`, `GET /users/:id/followers`, `GET /users/:id/following` |
| Saves | `POST` e `DELETE /posts/:id/save`, `GET /users/me/saved` |
| Stories | `POST /stories`, `GET /stories/feed` |
| Direct | `GET /messages/conversations`, `GET` e `POST /messages/:userId` |
| Notificações | `GET /notifications`, `PATCH /notifications/read` |

WebSocket `wss://api.exemplo.com/ws?token=<access_token>`: eventos `new_message` (S->C), `typing` (C<->S), `notification` (S->C), `story_update` (S->C).

### 4.6 Segurança, performance, testes e DevOps

- **Segurança**: validação com `go-playground/validator`; apenas GORM (sem SQL concatenado); rate limit exemplo de 100 req/min por IP; CORS restrito; upload com validação de Content-Type real e limite de 10 MB; nunca logar senhas/tokens.
- **Performance**: Redis para feed (invalidado ao novo post de quem se segue), contadores de curtidas/comentários e refresh tokens; `Preload()` deliberado contra N+1; `.select()` do Riverpod; `cached_network_image`; goroutines com `context.Context`.
- **Testes**: Go com `testing` + `testify`, testcontainers-go; Flutter com `test`, `WidgetTester`, `integration_test`; mocks `gomock`/`mockery` e `mocktail`.
- **Padrões**: gofmt/go vet, `golangci-lint`, `flutter analyze` como gate, Conventional Commits.
- **DevOps**: o original traz exemplos ilustrativos de Dockerfile multi-stage (Go 1.23), `docker-compose` (api, postgres:16, redis:7) e GitHub Actions (test + deploy).
- **Variáveis de ambiente**: `DATABASE_URL`, `REDIS_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CLOUDINARY_URL`, `ALLOWED_ORIGINS`, `PORT`.

## 5. Design / identidade visual ("Vibrant Social System")

Segundo `STITCH.md` (dispositivo Mobile, 26 telas, última atualização 2026-08-19, projeto Stitch `6014852401916255642`): estilo energético de alto contraste, com gradiente "spectrum" reservado a momentos de marca (stories, live, badges).

| Token | Valor |
|---|---|
| Primary | `#413fd6` (container `#5b5bf0`) |
| Secondary | `#575897` |
| Tertiary | `#8f4000` |
| Background (light) | `#fcf8ff` |
| Título / corpo | Poppins (600/700) / Inter |
| Grid base | 8 px |
| Raio | cards 16 px, botões 8 px, avatares e stories circulares |

Cores de erro/sucesso: não há token confirmado; o prompt sugere fallback provisório (#ED4956 e #2ECC71).

## 6. Prompt do Stitch (Parte 5)

O bloco da Parte 5 pede um app mobile-first com adaptação para tablet/web, listando identidade visual, 10 grupos de telas obrigatórias, componentes reutilizáveis, microinterações e responsividade (ver seção 3.1). O texto afirma que a paleta reflete o design system já gerado e que serve para replicar/estender o design com consistência.

## 7. Como visualizar ou executar

- Não há código executável na pasta. Leitura: abrir `ARQUITETURA.md` e `STITCH.md` em um visualizador Markdown.
- UI: o projeto está no Google Stitch (link em `STITCH.md`; requer acesso ao projeto).
- Comandos citados no roteiro para futura execução: `docker-compose up` (Postgres + Redis + API), `flutter run`, `flutter create`, `go test ./...`, `golangci-lint run`, `flutter analyze`, `flutter build web`.

## 8. Roadmap (Parte 4 - sprints de 7 dias)

| Sprint | Escopo | Critérios de aceite principais |
|---|---|---|
| 0 | Ambiente: go.mod, Docker, compose, `.env.example`, `flutter create`, CI | `docker-compose up` sobe tudo; `flutter run` abre; CI roda `go test` e `flutter analyze` |
| 1 | Modelagem + CRUD de usuários (back) | Migration de `users`; criar/buscar usuário via curl |
| 2 | Auth JWT + middlewares | Register/login; `401` sem token; refresh funcional |
| 3 | Telas de login/cadastro + integração (Flutter) | Cadastrar/logar pelo app; token reenviado automaticamente |
| 4 | Posts + feed | Post com upload; feed paginado por cursor |
| 5 | Curtidas, comentários, salvos | Contador atualiza na UI; ponta a ponta |
| 6 | Seguir + Explorar/sugestões | Contadores refletem; Explorar lista sugestões |
| 7 | Stories 24 h + WebSocket Direct | Stories expiram; mensagens em tempo real |
| 8 | Notificações em tempo real + central | Notificação em tempo real; histórico paginado |
| 9 | E2E, polimento, deploy, documentação | Deploy back e Flutter Web; E2E no CI; Dark Mode e PWA manifest |

Total: 10 sprints (0 a 9), ou seja, aproximadamente 70 dias (inferido: 10 x 7 dias).

## 9. Lacunas e inconsistências

- **Banco de refresh tokens**: o texto diz "tabela `refresh_tokens` ou Redis", mas a tabela não existe no schema SQL; a escolha não é fechada.
- **Entrega do refresh token**: no login, a tabela de endpoints cita "Set-Cookie refresh_token" apenas; o fluxo mobile (refresh no corpo) e o "header customizado" do refresh não estão definidos no contrato.
- **Deploy divergente**: Parte 1 recomenda Railway ou Fly.io; o exemplo de CI cita "Railway/Render".
- **Telas sem API correspondente**: Explorar (sem endpoint dedicado; Sprint 6 fala em "posts de não-seguidos"), busca de posts, destaques de Stories (sem tabela), "visto/não visto" de stories, "Esqueci minha senha" e Configurações/Privacidade (sem endpoints), aprovação de follow requests `pending` (sem rota para aceitar/recusar), comentários e posts sem endpoints de edição, upload via signed URL (citado, sem rota).
- **Notificações do tipo `mention`**: existe no schema, sem fluxo de menções descrito; "Reels" aparece na BottomNavigation ("Reels/Explorar") sem nenhuma outra especificação; "live" é citado apenas no `STITCH.md`.
- **Sprint 0** lista dependência `godotenv` mas outras dependências (validator, testify, etc.) só aparecem em boas práticas.
- Rate limit "100 req/min por IP" para mitigar brute force em login é amplo; limite específico por rota de login não definido.
- Cadastro: se o usuário recebe tokens no `201` ou precisa logar fica em aberto ("decisão de produto").
- Sem requisitos não funcionais quantificados (usuários, latência) nem estratégia de moderação, LGPD, push notifications (FCM/APNs) ou observabilidade, embora o documento mencione "SDKs de observabilidade".
- `STITCH.md` registra 26 telas; o prompt da Parte 5 descreve 10 grupos de telas; não há mapeamento entre ambos.
- Cores de erro e sucesso sem token oficial.

## 10. Fontes

- `projects/fila/instagram-clone-docs/ARQUITETURA.md` (lido integralmente, linhas 1-905)
- `projects/fila/instagram-clone-docs/STITCH.md`
