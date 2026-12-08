# Instagram Clone (Blue Edition) — rede social em Flutter e Go

![Instagram Clone Blue Edition: rede social em Flutter e Go](assets/banner.svg)

| Ficha | |
|---|---|
| Estado | especificado |
| Atualizado em | 2026-12-08 |
| Plataforma | Android, iOS e web/PWA (Flutter) |
| Stack | Flutter e Riverpod; Go com Gin e GORM; PostgreSQL, Redis, WebSocket e Cloudinary |
| Código | ainda não há (só documentação e 26 telas geradas no Google Stitch) |

> **Fonte:** a [ARQUITETURA.md](ARQUITETURA.md) (904 linhas, 5 partes: decisões, arquitetura, boas práticas, roteiro, prompt de UI) e o [STITCH-PROMPTS.md](STITCH-PROMPTS.md). Este arquivo é a porta de entrada; o detalhe técnico (schema SQL, rotas, Dockerfile, CI) mora na ARQUITETURA. É um projeto de estudo de arquitetura: "um clone do Instagram com identidade própria". A triagem da seção 2 é **proposta**.

## 1. Visão

**Em uma frase:** uma rede social de fotos com feed, stories, direct e notificações em tempo real, com um único código Flutter para celular e web.

**Problema e público:** o projeto existe para quem vai desenvolver: reúne as decisões tecnológicas justificadas, o modelo de dados, o contrato de API e o roteiro de um produto de alta leitura, escrita em rajadas e muitos relacionamentos (posts, curtidas, seguidores). O documento cita "+95%" de reaproveitamento de código entre mobile e web.

**Princípios**

1. **Um código só** para iOS, Android e web.
2. **Camadas isoladas:** handlers não acessam o banco; services não conhecem HTTP nem SQL; só os repositories tocam o SQL.
3. **Tempo real barato:** uma conexão WebSocket por usuário e Redis Pub/Sub para escalar.
4. **Identidade própria**, não cópia visual (seção 6).

## 2. Escopo

Triagem **proposta**: a ARQUITETURA define 10 sprints, sem separar MVP.

| Funcionalidade | Triagem | Observação |
|---|---|---|
| Cadastro, login e refresh de token | essencial | Verificação de e-mail "fora do MVP" |
| Posts com carrossel e feed paginado por cursor | essencial | Upload via Cloudinary |
| Curtidas, comentários e salvos | essencial | |
| Seguir, contas privadas e perfil | essencial | Falta a rota de aprovar pedido pendente |
| Explorar e busca de usuários | depois | Sem endpoint dedicado a Explorar |
| Stories de 24 h | depois | Sem destaques nem "visto" modelados |
| Direct em tempo real | depois | |
| Notificações em tempo real | depois | |
| Configurações, privacidade e "esqueci minha senha" | depois | Sem endpoints |
| Menções e Reels | cortar do MVP | Aparecem no schema ou na navegação, sem especificação |

**MVP:** do Sprint 0 ao 6: auth, posts, feed, curtidas, comentários, salvos e seguir. **Pronto quando** duas contas se seguem, postam e veem o feed uma da outra. A [ORDEM-PROJETOS.md](../../ORDEM-PROJETOS.md) recomenda cortar para feed, perfil e direct.

## 3. Telas e fluxos

| Tela | O que se faz nela |
|---|---|
| Login e Cadastro | Entrar, "esqueci minha senha", cadastrar com indicador de força da senha e termos |
| Feed | Ver stories (círculos de 64 px com borda em gradiente se não vistos) e posts com scroll infinito, carrossel, curtir, comentar, compartilhar e salvar |
| Perfil | Avatar, contadores, bio, "Editar perfil" ou "Seguir" e "Mensagem", destaques e grade de 3 colunas |
| Criação de post | Escolher na galeria ou câmera; legenda, localização e "Compartilhar" |
| Explorar | Grade de 3 colunas com itens variados e carregamento infinito |
| Direct (lista e chat) | Conversas com ponto de não lida; bolhas, "digitando..." e anexo |
| Notificações | Agrupadas em "Hoje", "Esta semana" e "Mais antigas" |
| Comentários e Configurações | Bottom sheet de comentários; editar perfil, privacidade, notificações, tema e sair |

Navegação inferior de 5 ícones (Home, Buscar, Criar, Reels/Explorar, Perfil) e Sidebar no desktop. Microinterações: curtir escala de 1 a 1,3 e volta (duplo toque mostra um coração grande), skeletons com shimmer e transições slide (mobile) e fade (modais). Responsivo em 375, 768 e 1024 px.

**Fluxo principal**

```mermaid
flowchart LR
    A["Cadastro"] --> B["Login: JWT 15 min + refresh"] --> C["Seguir contas"] --> D["Feed"] --> E["Curtir e comentar"] --> F["Notificação em tempo real"]
    B --> G["Criar post"] --> D
```

## 4. Regras de negócio

1. Username e e-mail são únicos; senha com `bcrypt` (custo 12).
2. Access token JWT de 15 min e refresh token de 30 dias, persistido para poder ser revogado. Na web o refresh vai em cookie `HttpOnly; Secure; SameSite=Strict`; no mobile vai no corpo e fica em `flutter_secure_storage`.
3. Um usuário não segue a si mesmo (CHECK no banco); seguir conta privada gera `status = pending`.
4. Curtir e salvar são únicos por par usuário-post.
5. Um story expira 24 h depois de criado.
6. O feed é paginado por cursor e é invalidado no cache quando alguém que o usuário segue posta.
7. Upload valida o Content-Type real e limita 10 MB; nunca se loga senha nem token.

## 5. Dados e arquitetura

```mermaid
flowchart TB
    C["Flutter: iOS, Android, Web/PWA"] -->|"Dio, HTTPS + JWT"| G["API Go com Gin: CORS, auth, rate limit"]
    C -->|"WSS"| G
    G --> S["Serviços"] --> R["Repositórios"]
    R --> P[("PostgreSQL")]
    G --> X[("Redis: cache, refresh tokens, pub/sub")]
    C -.->|"mídia"| M["Cloudinary"]
```

Tabelas: `users`, `posts` (mídia em JSONB para o carrossel), `comments`, `likes`, `follows`, `saves`, `stories`, `messages` e `notifications`. A [ARQUITETURA.md](ARQUITETURA.md) traz o script SQL completo, a estrutura de pastas do Flutter e do Go, as rotas `/api/v1`, o contrato do WebSocket (`new_message`, `typing`, `notification`, `story_update`), segurança, testes e DevOps.

## 6. Identidade visual

**Estilo "Vibrant Social System":** energético e de alto contraste, com o gradiente "spectrum" reservado para momentos de marca (stories, live, badges).

![O logo do Instagram Clone Blue Edition](assets/logo.svg)

**Logo (proposta):** um anel em gradiente laranja, magenta e índigo, como o aro de um story, em volta de um avatar, com um botão "+" índigo. O anel é o spectrum do design system e o "+" é o primeiro story da barra. Não imita o logotipo do Instagram. Arquivos: [logo.svg](assets/logo.svg) (ícone), [mark.svg](assets/mark.svg) (só o símbolo) e [banner.svg](assets/banner.svg). As cores laranja e magenta do gradiente são minhas (o design system só fixa o índigo), então precisam de aprovação.

| Token | Valor |
|---|---|
| Primary | `#413fd6` (container `#5b5bf0`) |
| Secondary | `#575897` |
| Tertiary | `#8f4000` |
| Background (claro) | `#fcf8ff` |
| Títulos / corpo | Poppins (600 e 700) / Inter |
| Grid / raios | 8 px; cards 16 px, botões 8 px, avatares e stories circulares |

Cores de erro e sucesso não têm token oficial; o prompt sugere `#ED4956` e `#2ECC71` provisoriamente. O projeto de UI no Stitch (dispositivo mobile, 26 telas, atualizado em 2026-08-19) está registrado no [STITCH-PROMPTS.md](STITCH-PROMPTS.md).

## 7. Como rodar ou visualizar

Não há código. Ler a [ARQUITETURA.md](ARQUITETURA.md) e abrir o projeto no Stitch (link no [STITCH-PROMPTS.md](STITCH-PROMPTS.md), exige acesso). Para a implementação, a ARQUITETURA cita `docker-compose up` (Postgres, Redis e API), `flutter run`, `go test ./...`, `golangci-lint run`, `flutter analyze` e `flutter build web`.

## 8. Roteiro

Sprints de 7 dias, 10 no total (0 a 9), cerca de 70 dias (inferido).

| Sprint | Entrega | Pronto quando |
|---|---|---|
| 0 | Ambiente, Docker, `flutter create` e CI | `docker-compose up` sobe; CI roda `go test` e `flutter analyze` |
| 1 | Modelagem e CRUD de usuários | Migration de `users`; criar e buscar via curl |
| 2 | Auth JWT e middlewares | `401` sem token; refresh funcional |
| 3 | Login e cadastro no Flutter | Cadastrar e logar pelo app |
| 4 | Posts e feed | Post com upload; feed por cursor |
| 5 | Curtidas, comentários e salvos | Contador atualiza na UI |
| 6 | Seguir e Explorar | Contadores refletem; Explorar lista sugestões |
| 7 | Stories e Direct (WebSocket) | Stories expiram; mensagens em tempo real |
| 8 | Notificações em tempo real | Notificação chega ao vivo; histórico paginado |
| 9 | E2E, polimento e deploy | Deploy do back e do Flutter Web; Dark Mode e PWA |

## 9. Pontos em aberto

- [ ] Revisar a triagem da seção 2 e fechar o MVP.
- [ ] **Nome:** "Instagram Clone" é descritivo e usa marca de terceiro; escolher um nome próprio antes de publicar.
- [ ] Aprovar o logo proposto e as duas cores do gradiente.
- [ ] A tabela `refresh_tokens` é citada, mas falta no schema (a alternativa seria Redis); o fluxo de refresh no mobile não está no contrato.
- [ ] Telas sem API: Explorar, busca de posts, destaques e "visto" de stories, "esqueci minha senha", configurações, aprovar ou recusar follow `pending`, editar post ou comentário e upload por URL assinada.
- [ ] `mention` existe no schema sem fluxo; "Reels" aparece na navegação e "live" só no Stitch.
- [ ] Cadastro: o `201` já devolve tokens ou o usuário precisa logar? Decisão de produto.
- [ ] Faltam requisitos não funcionais, moderação, LGPD, push (FCM e APNs) e observabilidade.
- [ ] Hospedagem do back: Railway ou Fly.io (Parte 1) contra Railway ou Render (CI).
- [ ] Mapear as 26 telas do Stitch para os 10 grupos do prompt.
- [ ] **Duas cópias:** a original fica em `fila/instagram-clone-docs/` (ver [PADRAO.md](../../PADRAO.md)) e `projects-docs/instagram-clone-docs/` é uma cópia para o índice de documentação dos projetos. Atualizar as duas juntas.

## 10. Arquivos e fontes

| Arquivo | Conteúdo |
|---|---|
| [ARQUITETURA.md](ARQUITETURA.md) | Decisões tecnológicas, arquitetura, schema SQL, API, boas práticas, 10 sprints e o prompt de UI |
| [STITCH-PROMPTS.md](STITCH-PROMPTS.md) | Registro do projeto de UI no Google Stitch e o design system "Vibrant Social System" |
| [assets/](assets/) | Logo, símbolo e banner |
| [design/design-system.html](design/design-system.html) e [design/storybook.html](design/storybook.html) | Design system (cores, fontes, formas) e catálogo de componentes, gerados de [design/design.json](design/design.json) com `node scripts/gtw proto projeto <pasta>` |
