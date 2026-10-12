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
│   │   ├── arquitetura-backend.md                     # Arquitetura modular e escalável em Node.js + TypeScript
│   │   └── seguranca-nodejs.md                        # Segurança exaustiva para Node.js
│   └── php/
│       ├── architecture-php.md                        # Arquitetura PHP
│       └── security-php.md                            # Segurança em APIs REST com PHP + MySQL
├── barramento/
│   └── wso2.md                                        # API Gateway e integração corporativa com WSO2
├── ia/
│   ├── guia-ollama-dolphin3-n8n.md                    # Ollama + Dolphin3 + n8n: gerar histórias e salvar em .md
│   ├── ollama-dolphin3-para-md.json                   # Workflow n8n de exemplo (import direto no n8n)
│   ├── guia-ia.md                                     # Roadmap de estudos: Docker → Ollama → n8n → MCP & Skills
│   └── guia-ia.html                                   # Versão interativa do roadmap (com checklist de progresso)
├── impressao-3d/
│   ├── manual-upgrade-ender3v2.md                     # Upgrades da Ender 3 V2 em ordem de prioridade custo x benefício
│   ├── README.md                                      # Índice do guia "Impressão 3D Total — do zero ao avançado"
│   ├── 01-lojas-e-mercado.md                          # Lojas de impressoras e filamentos no Brasil
│   ├── 02-escolhendo-impressora.md                    # Maker/hobbista x profissional: o que priorizar
│   ├── 03-materiais-filamentos.md                     # PLA, ABS, PETG, TPU, Nylon, PC, PVA, compostos e mais
│   ├── 04-manutencao-e-setup.md                       # Checklist pré-impressão e manutenção preventiva
│   ├── 05-fatiamento-cura.md                          # Fatiamento no Cura: camadas, suportes, adesão, bridging
│   ├── 06-acessorios-acabamento-tecnologias.md        # Ferramentas, acabamento e FDM x SLA x DLP x SLS
│   └── cura-*.png                                     # Screenshots de referência do Cura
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
│   └── 18-kite.md                                     # Kite Framework: guia aplicado para quem nunca fez um framework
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
├── scripts/                                           # Ferramentas em Node.js (cada pasta tem README.md)
│   ├── analise-arquitetural/                          # Roda PROMPT_ANALISE_ARQUITETURAL.md ponta a ponta:
│   │                                                  #   coleta evidências reais e chama `claude -p` headless
│   ├── genImages/                                     # Baixa imagens aleatórias de placeholder
│   ├── screenshots/                                   # Print de cada tela de um protótipo HTML
│   ├── storybook/                                     # Gera storybook de componentes a partir de um app HTML
│   └── themify/                                       # Refaz um .md/.html em todos os temas
└── projects/
    ├── TEMPLATE.md                                    # Template de documentação técnica para novos projetos
    ├── ideias/                                        # Material de estudo e ideias (não é backlog)
    │   ├── apps.md                                    # Trilha de apps Flutter para portfólio sênior
    │   ├── erp-crm-nodejs.md                          # Diretrizes de desenvolvimento para ERP/CRM em Node.js
    │   ├── offline-first.md                           # Arquitetura SaaS offline-first: sync, conflitos e UX
    │   └── saas.md                                    # 10 ideias de Micro-SaaS com análise e roadmap
    ├── x-system-design-system.html                    # X System — Design System (tokens, componentes)
    ├── x-system-storybook.html                        # X System — Storybook de componentes
    ├── vistoria/                                      # Vistoria de imóveis — app offline, painel, portal, landing
    │   ├── PESQUISA.md                                #   pesquisa de concorrentes
    │   ├── ARQUITETURA.md                             #   stack, sync offline, modelo de dados, sprints
    │   ├── REFERENCIAS-WEB.md                         #   análise de sites de referência para a parte web
    │   ├── prototipo.html                             #   protótipo web: landing, painel, portal do cliente
    │   └── prototipo-app.html                         #   protótipo mobile: app do vistoriador
    ├── instagram-clone-docs/                          # Documentação arquitetural de um clone do Instagram
    │   └── ARQUITETURA.md
    ├── gymtag/                                        # GymTag — app de academia com NFC
    │   ├── gymtag.md
    │   └── gymtag.html
    ├── cafe/                                          # Imaji — protótipos do app de café
    │   ├── imaji-customer-app.html
    │   └── imaji-dashboard.html
    ├── nfc/                                           # Guia ESP32+NFC, laboratório e backend
    │   ├── arquitetura_flutter_nfc_lab.md
    │   ├── ESP32_Flutter_NFC_Guia_Completo.md
    │   ├── nivel4-backend.md
    │   ├── nfc-lab.html
    │   ├── x-system-design-system.html
    │   └── x-system-storybook.html
    └── proto/                                         # Protótipos HTML/CSS/JS
        ├── aurora_site/                                # Site institucional da Aurora Motores (v1 e v2)
        ├── ecclesia_site/                               # Site da Ecclesia Popularis
        ├── fit_calculator/                              # Calculadora fitness modular (múltiplas ferramentas)
        ├── carro_financiamento.html                     # Simulador de financiamento de veículo
        ├── contador-jogos.html                          # Contador de pontos para jogos de tabuleiro
        ├── guia-ia.html                                  # Guia de estudos — stack de IA moderno
        └── santo_novela_literatura.html                  # Protótipo de literatura/novela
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

### Backend

| Guia | Descrição |
| --- | --- |
| **Go** | Guia de Go para desenvolvimento backend. |
| **Security (Golang)** | Segurança para backend em Golang: OWASP Top 10, boas práticas Go 1.22+. |
| **Architecture (PHP)** | Arquitetura de aplicações PHP. |
| **Security PHP** | Guia unificado: Composer, sessão, CSRF, XSS, JWT, HTTPS, headers, testes e monitoramento. |
| **Arquitetura (Node.js)** | Arquitetura modular e escalável em Node.js + TypeScript com DDD e Clean Arch. |
| **Security (Node.js)** | Segurança exaustiva para Node.js: dependências, OWASP, headers, rate limit. |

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

| Guia | Descrição |
| --- | --- |
| **Manual de Upgrade Ender 3 V2** | Upgrades em ordem de prioridade custo x benefício, calibração pós-upgrade e manutenção preventiva. |
| **Impressão 3D Total — 01 Lojas e Mercado** | Onde comprar impressoras e filamentos no Brasil, e como escolher fornecedor. |
| **Impressão 3D Total — 02 Escolhendo Impressora** | Perfil maker/hobbista x profissional: o que priorizar e exemplos de modelos. |
| **Impressão 3D Total — 03 Materiais e Filamentos** | Guia completo de PLA, ABS, PETG, TPU, Nylon, PC, PVA, compostos, fibra de carbono e mais, com temperaturas, conservação e fornecedores. |
| **Impressão 3D Total — 04 Manutenção e Setup** | Checklist antes de imprimir e plano de manutenção preventiva (limpeza, lubrificação, regulagem, troca de bico). |
| **Impressão 3D Total — 05 Fatiamento com Cura** | O tripé da impressão 3D, camadas, temperatura, suportes, adesão, bridging, peças detalhadas/pequenas/múltiplas e otimização avançada. |
| **Impressão 3D Total — 06 Ferramentas, Acabamento e Tecnologias** | Kit de ferramentas, pós-processamento de peças e comparativo FDM x SLA x DLP x SLS. |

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
| **Ideias apps** | Trilha de apps Flutter para prática técnica e construção de portfólio sênior. |
| **Offline-first** | Arquitetura SaaS offline-first: estratégias de sync, resolução de conflitos e UX sem rede. |
| **Micro-SaaS** | 10 ideias de Micro-SaaS com análise de problema, monetização, stack, riscos e roadmap. |
| **ERP/CRM (Node.js)** | Diretrizes de desenvolvimento para sistema ERP/CRM completo em Node.js. |
| **X System — Design System** | Design system com tokens, componentes e variantes de tema. |
| **X System — Storybook** | Storybook de componentes do X System. |
| **Instagram Clone Docs** | Documentação arquitetural completa de um clone do Instagram (Flutter + Golang). |
| **GymTag** | App de academia com NFC: usuário aproxima o celular da máquina e registra a série. |
| **Imaji (café)** | Protótipos do app de café: tela do cliente e dashboard. |
| **NFC — Arquitetura Flutter NFC Lab** | Arquitetura do laboratório Flutter para testes de NFC. |
| **ESP32 + Flutter + NFC** | Guia completo de ESP32-WROOM-32 + Flutter + NFC + BLE + Supabase, do firmware ao app. |
| **NFC — Nível 4 (Backend)** | Integração NFC + API/Supabase: tag guarda só um ID leve, app resolve os dados reais com fallback em cache local (Hive). |
| **NFC Lab** | Protótipo de design system do laboratório NFC. |
| **Proto — Aurora Site v1/v2** | Protótipo de site institucional da Aurora Motores em duas versões. |
| **Proto — Ecclesia Site** | Protótipo de site da Ecclesia Popularis (HTML/CSS/JS) com lore em markdown. |
| **Proto — Fit Calculator** | Calculadora fitness com múltiplas ferramentas independentes. |
| **Proto — Financiamento de Carro** | Simulador de financiamento de veículo. |
| **Proto — Contador de Jogos** | Contador de pontos para jogos de tabuleiro. |
| **Proto — Guia de IA** | Guia de estudos sobre a stack de IA moderna. |
| **Proto — Santo/Novela Literatura** | Protótipo de literatura/novela. |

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
