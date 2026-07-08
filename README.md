# Guides

Repositório pessoal de guias, documentações e materiais de estudo para desenvolvimento de software, abrangendo desde arquitetura mobile até segurança backend, DevOps e escrita criativa.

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
├── flutter/
│   ├── animacao.md                                    # Guia completo de animações no Flutter
│   ├── architecture.md                                # MVVM Google-style, Clean Architecture, Provider vs Riverpod
│   ├── automated-testing.md                           # Unit, Widget, Integration e Golden tests
│   ├── ci-cd.md                                       # Pipeline completo (GitHub Actions/GitLab CI + Fastlane)
│   ├── firebase.md                                    # Firebase no Flutter: Auth, Firestore, FlutterFire CLI,
│   │                                                  #   multi-flavors, App Check, Crashlytics e CI/CD
│   ├── flavors.md                                     # Ambientes dev/staging/prod no Android e iOS
│   ├── kite.md                                        # Kite Framework: guia aplicado para quem nunca fez um framework
│   ├── login-flutter-modular.md                       # Login como módulo reutilizável com Flutter Modular
│   ├── mason-melos.md                                 # Orquestrando geração de código em estruturas monorepo
│   ├── mason.md                                       # Bricks, hooks e geração de código padronizado
│   ├── melos.md                                       # Gestão centralizada de pacotes e versionamento automático
│   ├── modular.md                                     # Modularização enterprise, lazy loading e Micro-frontends
│   ├── optimistic-ui.md                               # Optimistic UI: atualizações imediatas antes da confirmação
│   ├── scripts.md                                     # Automação de tarefas com rps e pubspec customizado
│   ├── security.md                                    # Armazenamento seguro, AES-256, SSL Pinning e LGPD
│   ├── spotify.md                                     # Integração com Spotify SDK: tokens e controle de reprodução
│   └── theming.md                                     # Sistema de temas: ThemeExtension, dark mode e design tokens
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
├── characters/
│   └── character_prompt/                              # Prompts fotorrealistas para geração de personagens com IA
│       ├── template.md                                # Template base para criação de novos personagens
│       ├── aiko.md
│       ├── aria_voss.md
│       ├── ashly_winters.md
│       ├── catalina.md
│       ├── devon_heru_ostonda.md
│       ├── irrsa.md
│       ├── maris_velaris.md
│       ├── mary_morstan.md
│       ├── rena.md
│       ├── theodora_helen.md
│       └── tiffany.md
└── projects/
    ├── ideias-apps.md                                 # Trilha de apps Flutter para portfólio sênior
    ├── ideias-offline-first.md                        # Arquitetura SaaS offline-first: sync, conflitos e UX
    ├── ideias-saas.md                                 # 10 ideias de Micro-SaaS com análise e roadmap
    ├── erp-crm-nodejs.md                               # Diretrizes de desenvolvimento para ERP/CRM em Node.js
    ├── x-system-design-system.html                    # X System — Design System (tokens, componentes)
    ├── x-system-storybook.html                        # X System — Storybook de componentes
    ├── gymtag/                                        # GymTag — app de academia com NFC
    │   ├── gymtag.md
    │   ├── gymtag.html
    │   └── flutter_hardcore_nfc_v2.md (ver nfc/)
    ├── cafe/                                          # Imaji — protótipos do app de café
    │   ├── imaji-customer-app.html
    │   └── imaji-dashboard.html
    ├── nfc/                                            # Design system e labs de NFC (variantes blue/normal)
    │   ├── arquitetura_flutter_nfc_lab.md
    │   ├── flutter_hardcore_nfc_v2.md
    │   ├── ESP32_Flutter_NFC_Guia_Completo.md
    │   ├── blue/                                       # NFC Lab · Blue
    │   └── normal/                                     # NFC Lab v3
    └── proto/                                          # Protótipos HTML/CSS/JS
        ├── aurora_site/                                 # Site institucional da Aurora Motores (v1 e v2)
        ├── ecclesia_site/                                # Site da Ecclesia Popularis
        ├── fit_calculator/                               # Calculadora fitness modular (8 ferramentas)
        ├── carro_financiamento.html                      # Simulador de financiamento de veículo
        ├── contador-jogos.html                           # Contador de pontos para jogos de tabuleiro
        └── guia-ia.html                                  # Guia de estudos — stack de IA moderno
```

## Conteúdo Detalhado

### Flutter

| Guia | Descrição |
| --- | --- |
| **Animação** | Guia completo de animações no Flutter: implícitas, explícitas, Hero, Lottie e mais. |
| **Architecture** | MVVM Google-style, Clean Architecture, Provider vs Riverpod, modularização feature-oriented. |
| **Modular** | Monorepo com/sem Melos, lazy loading manual, arquitetura enterprise e escala. |
| **Login + Modular** | Login como módulo reutilizável com Flutter Modular, guards e injeção de dependência. |
| **Automated Testing** | Testes unitários, widget, integração, golden tests e Firebase Test Lab. |
| **CI/CD** | Guia completo de automação com GitHub Actions e GitLab CI para builds e deploys. |
| **Kite** | Kite Framework: construção de um framework do zero. |
| **Melos** | Gestão centralizada de múltiplos pacotes, versionamento automático e publicação. |
| **Mason** | Templates reutilizáveis (bricks), hooks e geração de código padronizado. |
| **Mason + Melos** | Orquestrando geração de código em estruturas monorepo. |
| **Flavors** | Configuração de múltiplos ambientes (dev, staging, prod) no Android e iOS. |
| **Scripts** | Automação com `rps`, organização de comandos customizados no pubspec. |
| **Security** | Armazenamento seguro, criptografia AES-256, SSL Pinning e compliance LGPD. |
| **Spotify** | Integração técnica com SDK, leitura de tokens e controle de reprodução. |
| **Firebase** | Configuração completa do Firebase no Flutter via FlutterFire CLI: Auth, Firestore, multi-flavors, App Check, Crashlytics, Analytics e CI/CD. |
| **Optimistic UI** | Atualizações imediatas na UI antes da confirmação do servidor: padrões e rollback. |
| **Theming** | Sistema de temas com ThemeExtension, dark mode e design tokens. |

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
| **Ideias apps** | Trilha de apps Flutter para prática técnica e construção de portfólio sênior. |
| **Offline-first** | Arquitetura SaaS offline-first: estratégias de sync, resolução de conflitos e UX sem rede. |
| **Micro-SaaS** | 10 ideias de Micro-SaaS com análise de problema, monetização, stack, riscos e roadmap. |
| **ERP/CRM (Node.js)** | Diretrizes de desenvolvimento para sistema ERP/CRM completo em Node.js. |
| **X System — Design System** | Design system com tokens, componentes e variantes de tema. |
| **X System — Storybook** | Storybook de componentes do X System. |
| **GymTag** | App de academia com NFC: usuário aproxima o celular da máquina e registra a série. |
| **NFC — Arquitetura Flutter NFC Lab** | Arquitetura do laboratório Flutter para testes de NFC. |
| **Flutter + NFC v2** | Guia hardcore Flutter + NFC v2: implementação avançada com hardware real. |
| **ESP32 + Flutter + NFC** | Guia completo de ESP32-WROOM-32 + Flutter + NFC + BLE + Supabase, do firmware ao app. |
| **NFC Lab · Blue / v3** | Protótipos de design system NFC em variantes de tema (blue e normal). |
| **Proto — Aurora Site v1/v2** | Protótipo de site institucional da Aurora Motores em duas versões. |
| **Proto — Ecclesia Site** | Protótipo de site da Ecclesia Popularis (HTML/CSS/JS) com lore em markdown. |
| **Proto — Fit Calculator** | Calculadora fitness com 8 ferramentas independentes. |
| **Proto — Financiamento de Carro** | Simulador de financiamento de veículo. |
| **Proto — Contador de Jogos** | Contador de pontos para jogos de tabuleiro. |
| **Proto — Guia de IA** | Guia de estudos sobre a stack de IA moderna. |

### Characters

Prompts fotorrealistas para geração de personagens com IA (template + 10 personagens).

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
