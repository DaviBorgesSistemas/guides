# Guides

Repositório pessoal de guias, documentações e materiais de estudo para desenvolvimento de software, abrangendo desde arquitetura mobile até segurança backend, DevOps e escrita técnica.

## Estrutura do Projeto

```text
guides/
├── backend/
│   ├── golang/
│   │   ├── go.md                                     # Guia de Go para backend
│   │   └── security-golang.md                        # Segurança em Golang: OWASP Top 10, boas práticas
│   ├── nodejs/
│   │   ├── README.md                                     # Livro Node.js Profissional: índice dos capítulos
│   │   ├── 01-fundamentos-nodejs.md                      # Fundamentos: event loop, core modules, módulos e npm
│   │   ├── 02-typescript-nodejs.md                       # TypeScript profundo para backend
│   │   ├── 03-arquitetura-backend.md                     # Arquitetura modular e escalável em Node.js + TypeScript
│   │   ├── 04-banco-dados-nodejs.md                      # PostgreSQL, ORMs (Prisma, Sequelize, TypeORM), migrations e performance
│   │   ├── 05-autenticacao-uploads-nodejs.md             # Autenticação avançada (sessions, refresh, OAuth2, RBAC) e uploads
│   │   ├── 06-seguranca-nodejs.md                        # Segurança exaustiva para Node.js
│   │   ├── 07-observabilidade-nodejs.md                  # Logs estruturados, métricas, tracing e health checks
│   │   ├── 08-testes-cicd-nodejs.md                      # Jest/Vitest, Supertest, Testcontainers e GitHub Actions
│   │   ├── 09-streams-tempo-real-nodejs.md               # Streams, WebSocket, Socket.IO e SSE
│   │   ├── 10-filas-cache-nodejs.md                      # Redis, BullMQ, RabbitMQ, Kafka e estratégias de cache
│   │   ├── 11-performance-nodejs.md                      # Cluster, worker threads, profiling e memory leaks
│   │   ├── 12-frameworks-nodejs.md                       # Fastify, NestJS e Hono comparados com Express
│   │   ├── 13-microsservicos-graphql-nodejs.md           # Microsserviços, gRPC e GraphQL
│   │   ├── 14-seguranca-avancada-cloud-nodejs.md         # OAuth2/OIDC, OWASP API, AWS, Kubernetes e serverless
│   │   ├── 15-internals-distribuidos-nodejs.md           # Internals do Node, sistemas distribuídos e engenharia de escala
│   │   └── 16-arquitetura-enterprise-ia-nodejs.md        # Event Sourcing, CQRS, Saga, Hexagonal e IA com Node.js
│   └── php/
│       ├── architecture-php.md                        # Arquitetura PHP
│       └── security-php.md                            # Segurança em APIs REST com PHP + MySQL
├── barramento/
│   └── wso2.md                                        # API Gateway e integração corporativa com WSO2
├── ia/
│   ├── 00-guia-de-estudos.md                          # Parte 0: ordem de leitura do livro e quando instalar cada ferramenta (Ollama, Docker, n8n)
│   ├── 00-guia-de-estudos.html                        # Versão interativa do roadmap (com checklist de progresso)
│   ├── 00-fundamentos-ia-e-ml.md                      # Parte 0: IA x ML x deep learning, pesos, loss, gradiente, redes neurais, até o LLM
│   ├── 00-pratica-ollama-dolphin3-n8n.md              # Parte 0: Ollama + Dolphin3 + n8n, gerar histórias e salvar em .md
│   ├── ollama-dolphin3-para-md.json                   # Workflow n8n de exemplo (import direto no n8n)
│   ├── 01-fundamentos-llm.md                          # Como LLMs funcionam: tokens, contexto, treino, limites
│   ├── 02-prompt-e-context-engineering.md             # Prompt e context engineering
│   ├── 03-embeddings-e-busca-vetorial.md              # Embeddings, bancos vetoriais, busca híbrida, reranking
│   ├── 04-rag.md                                      # RAG completo: chunking, retrieval, avaliação, falhas
│   ├── projetos/01-chat-com-seus-documentos-rag.md    # Projeto 01: RAG local sobre os seus guias
│   ├── 05-avaliacao-e-observabilidade.md              # Evals, LLM-as-judge, tracing e métricas
│   ├── projetos/02-avaliando-seu-rag.md               # Projeto 02: golden set, recall@k, juiz LLM, gate de regressão
│   ├── 06-fine-tuning.md                              # Fine-tuning: SFT, LoRA/QLoRA, DPO, dados, GGUF
│   ├── projetos/03-fine-tuning-qlora-do-zero.md       # Projeto 03: QLoRA, GGUF e Ollama
│   ├── 07-agentes-e-tool-use.md                       # Agentes, tool calling, padrões e frameworks
│   ├── 08-harness-de-agentes.md                       # Harness: loop, contexto, permissões, sandbox, hooks
│   ├── projetos/04-agente-assistente-de-arquivos.md   # Projeto 04: agente com tool calling e permissões
│   ├── 09-mcp-skills-e-extensoes.md                   # MCP, Skills, hooks, subagentes e plugins
│   ├── projetos/05-servidor-mcp-dos-guias.md          # Projeto 05: servidor MCP dos guias
│   ├── projetos/06-skill-e-hook-no-claude-code.md     # Projeto 06: skill, hook e subagente no Claude Code
│   ├── 10-seguranca-e-guardrails.md                   # Prompt injection, privilégio mínimo, LGPD, guardrails
│   ├── 11-inferencia-local-e-producao.md              # Quantização, VRAM, vLLM/llama.cpp/Ollama, produção
│   ├── projetos/07-n8n-assistente-com-rag.md          # Projeto 07: assistente com RAG no n8n
│   ├── 12-glossario-e-roteiro.md                      # Glossário, árvore de decisão e trilha de estudos
│   └── projetos/README.md                             # Índice dos 7 projetos práticos
├── impressao-3d/
│   ├── README.md                                      # Índice do livro "Impressão 3D Total — do zero ao avançado"
│   ├── 01-lojas-e-mercado.md                          # Lojas de impressoras e filamentos no Brasil
│   ├── 02-escolhendo-impressora.md                    # Maker/hobbista x profissional: o que priorizar
│   ├── 03-materiais-filamentos.md                     # PLA, ABS, PETG, TPU, Nylon, PC, PVA, compostos e mais
│   ├── 04-manutencao-e-setup.md                       # Checklist pré-impressão e manutenção preventiva
│   ├── 05-fatiamento.md                               # Conceitos de fatiamento: camadas, suportes, adesão, bridging
│   ├── 06-acessorios-acabamento-tecnologias.md        # Ferramentas, acabamento e FDM x SLA x DLP x SLS
│   ├── 07-calibracao-e-troubleshooting.md             # Guia mestre de calibração e árvore de diagnóstico
│   ├── apendice-slicers/                              # Cura, PrusaSlicer e OrcaSlicer (+ img/)
│   ├── assets/                                        # Imagens extraídas do manual oficial do CR Touch
│   └── ender3v2/
│       ├── manual-upgrade.md                          # Upgrades por prioridade + checklist "Meus upgrades"
│       ├── guia-venda.md                              # Preparo, anúncio e venda da Ender 3 V2
│       └── instalacao/                                # Guias de instalação (tutorial CR Touch, mecânica, hotend, eletrônica...)
├── flutter/
│   ├── 01-scripts.md                                  # Automação de tarefas com rps e pubspec customizado
│   ├── 02-flavors.md                                  # Ambientes dev/staging/prod no Android e iOS
│   ├── 03-theming.md                                  # Sistema de temas: ThemeExtension, dark mode e Material 3
│   ├── 04-multi-theming.md                            # Múltiplos temas selecionáveis em runtime + flavors
│   ├── 05-animacao.md                                 # Guia completo de animações no Flutter
│   ├── 06-optimistic-ui.md                            # Optimistic UI: atualizações imediatas antes da confirmação
│   ├── 07-architecture.md                             # MVVM Google-style, Clean Architecture, Provider vs Riverpod
│   ├── 08-login-flutter-modular.md                    # Login como módulo reutilizável com Flutter Modular
│   ├── 09-melos.md                                    # Gestão centralizada de pacotes e versionamento automático
│   ├── 10-mason.md                                    # Bricks, hooks e geração de código padronizado
│   ├── 11-mason-melos.md                              # Orquestrando geração de código em estruturas monorepo
│   ├── 12-modular.md                                  # Modularização enterprise, lazy loading e Micro-frontends
│   ├── 13-firebase.md                                 # Firebase no Flutter: Auth, Firestore, FlutterFire CLI,
│   │                                                  #   multi-flavors, App Check, Crashlytics e CI/CD
│   ├── 14-automated-testing.md                        # Unit, Widget, Integration e Golden tests
│   ├── 15-ci-cd.md                                    # Pipeline completo (GitHub Actions/GitLab CI + Fastlane)
│   ├── 16-security.md                                 # Armazenamento seguro, AES-256, SSL Pinning e LGPD
│   ├── 17-spotify.md                                  # Integração com Spotify SDK: tokens e controle de reprodução
│   ├── 18-kite.md                                     # Kite Framework: guia aplicado para quem nunca fez um framework
│   ├── 19-guia_completo_flame_flutter.md              # Jogos 2D com Flame
│   ├── 20-packages-monorepo-flutter.md                # Packages e monorepo Flutter
│   ├── 21-dart-essencial.md                           # Dart moderno: null safety, records, patterns, async e isolates
│   ├── 22-widgets-e-layout.md                         # Widgets, árvore, layout, listas e formulários
│   ├── 23-estado.md                                   # setState, ChangeNotifier, Provider, Riverpod e Bloc
│   ├── 24-navegacao-gorouter.md                       # GoRouter, guards, deep links e navegação aninhada
│   ├── 25-api-dio-json.md                             # REST com Dio, interceptors, JSON e Repository
│   ├── 26-persistencia-local.md                       # SharedPreferences, Hive/Isar, SQLite e Drift
│   ├── 27-offline-first-sync.md                       # Offline-first, outbox, conflitos, CRDT e event sourcing
│   ├── 28-performance-e-internals.md                  # Pipeline de render, Impeller, DevTools e jank
│   ├── 29-platform-channels-ffi.md                    # Platform Channels, Pigeon, FFI e serviços nativos
│   ├── 30-realtime-websocket-mqtt.md                  # WebSocket, Socket.IO, MQTT e WebRTC
│   ├── 31-publicacao-e-monitoramento.md               # Release Android/iOS, Crashlytics, Sentry e rollout
│   ├── 32-ble-fundamentos.md                          # BLE, GATT, permissões e Scanner BLE
│   ├── 33-ble-protocolos-esp32.md                     # Protocolos binários, ESP32, OTA e dashboard de sensor
│   ├── 34-nfc.md                                      # NFC, NDEF, HCE e sistema de acesso
│   ├── 35-ble-nfc-iot.md                              # Pairing via NFC, MQTT, smart home e segurança
│   ├── 36-web-desktop.md                              # Flutter Web e Desktop
│   ├── 37-ia-no-flutter.md                            # LLMs, TFLite, OCR e IA on-device
│   ├── 38-backend-para-flutter.md                     # NestJS, Firebase/Supabase, GraphQL e Dart no servidor
│   ├── 39-banco-de-dados-remoto.md                    # PostgreSQL, MongoDB, Redis, CQRS e cache
│   ├── 40-sensores-camera-e-conectividade.md          # Sensores, câmera, AR, USB serial e Wi-Fi
│   └── 41-engine-dart-vm-embarcado.md                 # Engine, Dart VM, AOT e Flutter embarcado
├── docker/
│   ├── 01_conceitos.md                                # O que são containers, VMs, Docker Engine e Docker Hub
│   ├── 02_imagens.md                                  # Layers, OverlayFS, Copy-on-Write e comandos docker image
│   ├── 03_containers.md                               # Ciclo de vida completo: run, stop, exec, logs, stats
│   ├── 04_redes.md                                    # Drivers bridge/host/overlay/macvlan e testes com curl
│   ├── 05_volumes.md                                  # Volumes gerenciados, bind mounts e docker volume *
│   ├── 06_macvlan_trunk.md                            # Macvlan 802.1Q trunk: múltiplas VLANs em um único link
│   ├── 07_automacao_infra.md                          # Ansible + role geerlingguy.docker; simulação com GNS3
│   ├── 08_armazenamento.md                            # Armazenamento avançado no Docker
│   ├── 09_mount_e_entrypoint.md                       # Bind mounts, volumes e configuração de entrypoint
│   ├── 10_volume_local_nginx.md                       # Volume local com Nginx: servindo arquivos estáticos
│   └── 12factor.md                                    # Os 12 fatores para construção de apps cloud-native
├── roadmaps/
│   ├── flutter.md                                     # Flutter: do zero ao nível avançado
│   ├── flutter-ble-nfc.md                             # Flutter + BLE/NFC: engenheiro de sistemas móveis/IoT
│   ├── golang.md                                      # Roadmap de Golang
│   ├── nodejs.md                                      # Roadmap de Node.js
│   └── reactjs.md                                     # Roadmap de React.js
├── prompts/
│   ├── PROMPT_ANALISE_ARQUITETURAL.md                 # Prompt: análise arquitetural completa (fundamentos,
│   │                                                  #   segurança, UX/DX, operações) com relatórios em docs/
│   └── PROMPT_ANALISE_MONOREPO_MELOS.md               # Prompt: viabilidade de migração para monorepo com Melos
├── scripts/                                           # Ferramentas em Node.js (índice em scripts/README.md)
│   ├── gtw                                            # Gateway: `node gtw <ferramenta>` (dentro de scripts/), sem extensão
│   ├── check-guides/                                  # Valida os .md: links, âncoras, imagens órfãs, numeração, README
│   ├── analise-arquitetural/                          # Roda PROMPT_ANALISE_ARQUITETURAL.md ponta a ponta:
│   │                                                  #   coleta evidências reais e chama `claude -p` headless
│   ├── book-pdf/                                      # Gera os livros em PDF a partir dos guias: `node build.mjs <livro|all>`
│   ├── image-downloader/                              # Baixa imagens do Pinterest e do DeviantArt
│   ├── genImages/                                     # Baixa imagens aleatórias de placeholder
│   ├── prototipo/                                     # Protótipos HTML: temas, storybook, design system e prints (proto.mjs)
│   └── watermark-tool/                                # Marca d'água de autoria em código e limpeza de rastros de IA
└── projects/
    ├── ORDEM-PROJETOS.md                              # Ordem de prioridade dos projetos (portfólio/emprego)
    ├── TEMPLATE.md                                    # Template de documentação técnica para novos projetos
    ├── ideias/                                        # Banco de ideias e estudo (índice em ideias/README.md)
    │   ├── roadmap.md                                 # Ordem de execução: trilha de estudo + produto
    │   ├── 01-estudo/                                 # Trilha Flutter (apps 1–15 + backlog) e ferramentas
    │   ├── 02-saas/                                   # Catálogo de 26 ideias, playbook, detalhes e produtos offline-first
    │   ├── 03-arquitetura/                            # Diretrizes para ERP/CRM em Node.js
    │   └── 04-versoes/                                # Sistemas existentes que quero recriar (Skoob, Oku, sistemashugo)
    ├── _pausados/                                     # Projetos parados aguardando próxima versão
    │   └── beatspan/                                  # Beatspan — v1 lançada; v2 depois dos demais (arquitetura, cartas, roadmap)
    └── fila/                                          # Projetos na fila de ORDEM-PROJETOS.md
        ├── nfc/                                       # NFC Lab: guia ESP32+NFC, arquitetura Flutter e backend
        ├── gymtag/                                    # GymTag — app de academia com NFC (protótipo + calculadoras FitCalc)
        ├── nexus-core/                                # Nexus Core — documentação, estado atual e roadmap
        ├── carro_financiamento/                       # Simulador de financiamento de veículo
        ├── santo_novela/                              # Sugestor de nomes: santo, novela, literatura
        ├── progride/                                  # Desafios de treino em casa (site + app)
        ├── cafe/                                      # Imaji — protótipos do app de café
        ├── contador-jogos/                            # Contador de pontos para jogos de tabuleiro
        ├── instagram-clone-docs/                      # Documentação arquitetural de um clone do Instagram
        ├── geracaosonora/                             # Geração Sonora — protótipo e prompts
        ├── music-school-admin/                        # Administração de escola de música
        ├── vistoria/                                  # Vistoria de imóveis — app offline, painel, portal, landing
        └── Anagennesi/                                # Documentação e prompts Stitch
```

## Conteúdo Detalhado

### Flutter

| Guia | Descrição |
| --- | --- |
| **01 — Scripts** | Automação com `rps`, organização de comandos customizados no pubspec. |
| **02 — Flavors** | Configuração de múltiplos ambientes (dev, staging, prod) no Android e iOS. |
| **03 — Theming** | Sistema de temas com ThemeExtension, dark mode e Material 3. |
| **04 — Multi-theming** | Múltiplos temas selecionáveis pelo usuário em runtime (famílias de design) integrados a flavors. |
| **05 — Animação** | Guia completo de animações no Flutter: implícitas, explícitas, Hero, Lottie e mais. |
| **06 — Optimistic UI** | Atualizações imediatas na UI antes da confirmação do servidor: padrões e rollback. |
| **07 — Architecture** | MVVM Google-style, Clean Architecture, Provider vs Riverpod, modularização feature-oriented. |
| **08 — Login + Modular** | Login como módulo reutilizável com Flutter Modular, guards e injeção de dependência. |
| **09 — Melos** | Gestão centralizada de múltiplos pacotes, versionamento automático e publicação. |
| **10 — Mason** | Templates reutilizáveis (bricks), hooks e geração de código padronizado. |
| **11 — Mason + Melos** | Orquestrando geração de código em estruturas monorepo. |
| **12 — Modular** | Monorepo com/sem Melos, lazy loading manual, arquitetura enterprise e escala. |
| **13 — Firebase** | Configuração completa do Firebase no Flutter via FlutterFire CLI: Auth, Firestore, multi-flavors, App Check, Crashlytics, Analytics e CI/CD. |
| **14 — Automated Testing** | Testes unitários, widget, integração, golden tests e Firebase Test Lab. |
| **15 — CI/CD** | Guia completo de automação com GitHub Actions e GitLab CI para builds e deploys. |
| **16 — Security** | Armazenamento seguro, criptografia AES-256, SSL Pinning e compliance LGPD. |
| **17 — Spotify** | Integração técnica com SDK, leitura de tokens e controle de reprodução. |
| **18 — Kite** | Kite Framework: construção de um framework do zero. |
| **Flame** | Guia completo de jogos 2D com Flame. |
| **Packages e monorepo** | Organização de packages e monorepo Flutter. |

### Backend

| Guia | Descrição |
| --- | --- |
| **Go** | Guia de Go para desenvolvimento backend. |
| **Security (Golang)** | Segurança para backend em Golang: OWASP Top 10, boas práticas Go 1.22+. |
| **Architecture (PHP)** | Arquitetura de aplicações PHP. |
| **Security PHP** | Guia unificado: Composer, sessão, CSRF, XSS, JWT, HTTPS, headers, testes e monitoramento. |
| **Arquitetura (Node.js)** | Arquitetura modular e escalável em Node.js + TypeScript com DDD e Clean Arch. |
| **Security (Node.js)** | Segurança exaustiva para Node.js: dependências, OWASP, headers, rate limit. |
| **Fundamentos (Node.js)** | Event loop, core modules, módulos e npm. |
| **TypeScript (Node.js)** | Generics, utility types, mapped/conditional types e Zod. |
| **Banco de dados (Node.js)** | PostgreSQL, Prisma x Sequelize x TypeORM, migrations, N+1, paginação. |
| **Auth e uploads (Node.js)** | Sessions, refresh token, OAuth2, RBAC, Multer, S3 e presigned URL. |
| **Observabilidade (Node.js)** | Pino, métricas, OpenTelemetry, health checks. |
| **Testes e CI/CD (Node.js)** | Jest/Vitest, Supertest, Testcontainers, GitHub Actions. |
| **Streams e tempo real (Node.js)** | Streams, backpressure, WebSocket, Socket.IO, SSE. |
| **Filas e cache (Node.js)** | Redis, BullMQ, RabbitMQ, Kafka, cache-aside. |
| **Performance (Node.js)** | Cluster, worker threads, profiling, memory leaks. |
| **Frameworks (Node.js)** | Fastify, NestJS e Hono. |
| **Microsserviços e GraphQL (Node.js)** | gRPC, API gateway, resiliência, Apollo e Federation. |
| **Segurança avançada e cloud (Node.js)** | OAuth2/OIDC, OWASP API, AWS, Kubernetes, serverless. |
| **Internals e distribuídos (Node.js)** | libuv, V8, CAP, sharding, replicação, escala. |
| **Enterprise e IA (Node.js)** | Event Sourcing, CQRS, Saga, Hexagonal, LLM, RAG. |

### Docker

| Guia | Descrição |
| --- | --- |
| **01 — Conceitos** | O que são containers, VMs, Docker Engine (dockerd, containerd, runc) e Docker Hub. |
| **02 — Imagens** | Estrutura de layers, OverlayFS, Copy-on-Write e comandos `docker image *`. |
| **03 — Containers** | Ciclo de vida completo: `run`, `start`, `stop`, `pause`, `exec`, `logs`, `stats`. |
| **04 — Redes** | Drivers de rede (bridge, host, overlay, macvlan, ipvlan) e testes com curl. |
| **05 — Volumes** | Volumes gerenciados, bind mounts, persistência e `docker volume *`. |
| **06 — Macvlan/Trunk** | Macvlan 802.1Q trunk bridge mode: VLANs, sub-interfaces, isolamento e persistência. |
| **07 — Automação de Infra** | Ansible com a role `geerlingguy.docker`; simulação com GNS3. |
| **08 — Armazenamento** | Armazenamento avançado no Docker. |
| **09 — Mount e Entrypoint** | Bind mounts, volumes e configuração de entrypoint em containers. |
| **10 — Volume Local + Nginx** | Servindo arquivos estáticos via volume local com Nginx. |
| **12 Factor** | Os 12 fatores para construção de aplicações cloud-native. |

### Barramento / Integração

| Guia | Descrição |
| --- | --- |
| **WSO2** | Instalação, configuração, conceitos e uso do WSO2 API Manager, Identity Server e MI. |

### IA

| Guia | Descrição |
| --- | --- |
| **Ollama + Dolphin3 + n8n** | Instalação do Ollama, modelo Dolphin3 e integração com n8n para gerar histórias e salvar em Markdown, com workflow de exemplo em JSON. |
| **Guia de Estudos — Stack de IA Moderno** | Roadmap Docker → Ollama → n8n → MCP & Skills, do zero ao stack completo (também disponível como página interativa em `.html`). |

### Impressão 3D

Livro completo: [guides/impressao-3d/README.md](guides/impressao-3d/README.md). PDF gerado por `scripts/book-pdf` (`node build.mjs impressao-3d`).

| Guia | Descrição |
| --- | --- |
| **01 — Lojas e Mercado** | Onde comprar impressoras e filamentos no Brasil, importação, usados e custo real por peça. |
| **02 — Escolhendo Impressora** | Perfil maker/hobbista x profissional: o que priorizar, famílias de modelos e checklist de compra. |
| **03 — Materiais e Filamentos** | PLA, ABS, PETG, TPU, Nylon, PC, PVA, compostos e mais, com temperaturas, secagem e segurança. |
| **04 — Manutenção e Setup** | Primeira impressão, checklist pré-impressão e manutenção preventiva. |
| **05 — Fatiamento** | Tripé da impressão, camadas, temperatura, retração, suportes, adesão, pontes e comparativo de slicers. |
| **06 — Ferramentas, Acabamento e Tecnologias** | Kit de ferramentas, pós-processamento, design para impressão e FDM x resina x SLS. |
| **07 — Calibração e Troubleshooting** | Guia mestre: checklist sequencial de calibração e árvore de diagnóstico. |
| **Apêndice — Slicers** | Guias de Cura, PrusaSlicer e OrcaSlicer. |
| **Ender 3 V2 — Manual de Upgrade** | Upgrades por prioridade custo x benefício, Klipper, calibração, manutenção e guias de instalação. |
| **Ender 3 V2 — Guia de Venda** | Firmware, preparo, anúncio, preço, golpes comuns e embalagem. |

### Prompts

| Prompt | Descrição |
| --- | --- |
| **Análise Arquitetural** | Prompt para atuar como arquiteto sênior e produzir uma análise arquitetural completa e crítica (fundamentos, segurança/compliance, UX/DX, operações), com relatórios versionados em `docs/`. |
| **Análise Monorepo (Melos)** | Prompt para avaliar viabilidade, riscos, esforço e estratégia de migração de um projeto Flutter para monorepo com Melos, de forma 100% read-only. |

### Roadmaps

| Guia | Descrição |
| --- | --- |
| **Flutter** | Roadmap Flutter: do zero ao nível avançado. |
| **Flutter + BLE/NFC** | Roadmap para engenheiro de sistemas móveis/IoT com BLE e NFC. |
| **Golang** | Roadmap de Golang para desenvolvimento backend. |
| **Node.js** | Roadmap de Node.js. |
| **React.js** | Roadmap de React.js. |

### Projects & Protótipos

| Arquivo | Descrição |
| --- | --- |
| **TEMPLATE** | Template de documentação técnica para bootstrapar novos projetos. |
| **Ideias** | Banco de ideias: trilha Flutter, catálogo de 26 SaaS, produtos offline-first, arquitetura ERP/CRM e sistemas para recriar. Índice em `ideias/README.md`. |
| **Vistoria** | Vistoria de imóveis: pesquisa, arquitetura offline e protótipos (web e app). |
| **Instagram Clone Docs** | Documentação arquitetural completa de um clone do Instagram (Flutter + Golang). |
| **GymTag** | App de academia com NFC: usuário aproxima o celular da máquina e registra a série. |
| **NFC Lab** | Arquitetura Flutter NFC Lab, guia ESP32 + Flutter + NFC + BLE + Supabase e backend (nível 4). |
| **Nexus Core** | Documentação, estado atual e proposta de roadmap. |
| **Beatspan** | Arquitetura, pipeline de cartas, débitos e roadmap das próximas versões. |
| **Music School Admin** | Arquitetura e documentação de administração de escola de música. |
| **Anagennesi / Geração Sonora** | Documentação e prompts Stitch dos projetos. |
| **Imaji (café)** | Protótipos do app de café: tela do cliente e dashboard. |
| **Fit Calculator** | Calculadora fitness com múltiplas ferramentas independentes. |
| **Financiamento de Carro** | Simulador de financiamento de veículo. |
| **Contador de Jogos** | Contador de pontos para jogos de tabuleiro. |
| **Santo/Novela Literatura** | Protótipo de literatura/novela. |
| **Watermark Tool** | Ferramenta de marca d'água e limpeza de rastros de IA. |
| **Proto — Guia de IA** | Guia de estudos sobre a stack de IA moderna. |
| **Ordem de Projetos** | Prioridade dos projetos com foco em portfólio/emprego. |

## Tecnologias & Ferramentas

- **Linguagens**: Dart, Go, JavaScript, TypeScript, PHP, SQL
- **Frameworks**: Flutter, React, Node.js/Express/Fastify
- **Gerência de Estado**: Provider, Riverpod, Bloc, ChangeNotifier
- **Banco de Dados**: PostgreSQL, SQLite, Hive, Drift, Supabase, SQL Server
- **DevOps**: Docker, GitHub Actions, GitLab CI, Fastlane, Melos, Ansible
- **Mensageria**: Kafka, RabbitMQ, ActiveMQ
- **Cloud**: Firebase, AWS, Azure
- **IoT/Hardware**: ESP32, NFC, BLE
- **API Gateway / Integração**: WSO2 API Manager, Kong OSS, Keycloak
- **Code Gen**: Mason, Bricks
- **Paradigmas**: Clean Architecture, SOLID, DDD, Offline-first, 12-Factor App

## Licença

Uso pessoal, educacional e profissional. Sinta-se à vontade para adaptar para seu fluxo de trabalho.
