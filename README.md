# Guides

Repositório pessoal de guias, documentações e materiais de estudo para desenvolvimento de software, abrangendo desde arquitetura mobile até segurança backend, DevOps e escrita criativa.

## Estrutura do Projeto

```text
guides/
├── Backend/
│   ├── go.md                                     # Guia de Go para backend
│   └── Security.md                               # Diretrizes de segurança para sistemas backend
├── Flutter/
│   ├── Animacao.md                               # Animações no Flutter
│   ├── Architeture.md                            # MVVM, Clean Arch, Feature-first
│   ├── Automated Testing.md                      # Unit, Widget, Integration e Golden tests
│   ├── CI-CD-Flutter-Guia-Completo.md            # Pipeline completo (GitHub Actions/GitLab)
│   ├── Flavors.md                                # Ambientes dev/prod no Android e iOS
│   ├── guia_definitivo_login_flutter_modular.md  # Login completo com Flutter Modular
│   ├── Mason+Melos.md                            # Integração geração de código em monorepos
│   ├── Mason.md                                  # Uso de bricks e templates reutilizáveis
│   ├── Melos.md                                  # Gestão de monorepos Dart/Flutter
│   ├── Modular.md                                # Modularização enterprise e Micro-frontends
│   ├── Opmistic-UI.md                            # Optimistic UI no Flutter
│   ├── Scripts.md                                # Automação de tarefas com rps
│   ├── Security.md                               # Blindagem de apps e criptografia
│   └── Spotify.md                                # Integração com Spotify SDK
├── docker/
│   ├── 01_conceitos.md                           # Containers, VMs, Docker Engine, Docker Hub
│   ├── 02_imagens.md                             # Layers, OverlayFS, docker image *
│   ├── 03_containers.md                          # Ciclo de vida, logs, exec, attach, stats
│   ├── 04_redes.md                               # Network drivers, docker network *, curl
│   ├── 05_volumes.md                             # Volumes, bind mounts, docker volume *
│   └── 12factor.md                               # Os 12 fatores para apps cloud-native
├── general/
│   ├── claude.md                                 # Diretrizes de arquitetura para IA (ERP/CRM)
│   ├── devops_guia_completo.md                   # Guia completo de DevOps
│   ├── guia-rabbitmq-kafka-activemq.md           # Message brokers comparados
│   ├── Premature_return.md                       # Cláusulas de guarda e retorno antecipado
│   ├── tutorial-firebase-hosting-react-typescript.md  # Deploy React + TS no Firebase
│   └── image_prompt/                             # Prompts de geração de imagens (personagens)
├── confabulacoes/
│   ├── aurora_motores.md                         # Universo fictício: Aurora Motores do Brasil
│   ├── ecclesia_popularis.md                     # Universo fictício: Ecclesia Popularis
│   └── Chrono_Trigger/
│       ├── obra-prima-chrono-trigger.md          # Estrutura e diretrizes do romance
│       ├── possivel_escritor.md                  # Perfil literário do escritor (E. K. Atherton)
│       └── cap_1.md                              # Capítulo 1 — A Feira Milenar
└── Ideias/
    ├── ideias.md                                 # Ideias gerais e anotações
    ├── Ideias apps.md                            # Roadmap de apps para portfólio
    ├── ideias app first offline.md               # Conceitos SaaS offline-first
    └── proto/                                    # Protótipos HTML/CSS/JS
        ├── aurora_site/                          # Site da Aurora Motores (v1 e v2)
        ├── ecclesia_site/                        # Site da Ecclesia Popularis
        └── fit_calculator/                       # Calculadora fitness
```

## Conteúdo Detalhado

### Flutter

| Guia | Descrição |
|------|-----------|
| **Architecture** | MVVM Google-style, Clean Architecture, Provider vs Riverpod, modularização feature-oriented. |
| **Modular** | Monorepo com/sem Melos, lazy loading manual, arquitetura enterprise e escala. |
| **Automated Testing** | Testes unitários, widget, integração, golden tests e Firebase Test Lab. |
| **CI/CD** | Guia completo de automação com GitHub Actions e GitLab CI para builds e deploys. |
| **Melos** | Gestão centralizada de múltiplos pacotes, versionamento automático e publicação. |
| **Mason** | Templates reutilizáveis (bricks), hooks e geração de código padronizado. |
| **Mason + Melos** | Orquestrando geração de código em estruturas monorepo. |
| **Flavors** | Configuração de múltiplos ambientes (dev, staging, prod) no Android e iOS. |
| **Login + Modular** | Fluxo completo de autenticação com Flutter Modular, guards e injeção de dependência. |
| **Scripts** | Automação com `rps`, organização de comandos customizados no pubspec. |
| **Security** | Armazenamento seguro, criptografia AES-256, SSL Pinning e compliance LGPD. |
| **Spotify** | Integração técnica com SDK, leitura de tokens e controle de reprodução. |

### Backend

| Guia | Descrição |
|------|-----------|
| **Go** | Guia de Go para desenvolvimento backend. |
| **Security** | Segurança para ERP/CRM em Golang: SOLID, criptografia, LGPD e testes. |

### Docker

| Guia | Descrição |
|------|-----------|
| **01 — Conceitos** | O que são containers, VMs, Docker Engine (dockerd, containerd, runc) e Docker Hub. |
| **02 — Imagens** | Estrutura de layers, OverlayFS, Copy-on-Write e comandos `docker image *`. |
| **03 — Containers** | Ciclo de vida completo: `run`, `start`, `stop`, `pause`, `exec`, `logs`, `stats`. |
| **04 — Redes** | Drivers de rede (bridge, host, overlay, macvlan, ipvlan) e testes com curl. |
| **05 — Volumes** | Volumes gerenciados, bind mounts, persistência e `docker volume *`. |
| **12 Factor** | Os 12 fatores para construção de aplicações cloud-native. |

### Geral

| Guia | Descrição |
|------|-----------|
| **Claude** | Diretrizes de arquitetura para assistente de IA: ERP/CRM com Go + Flutter, Clean Architecture, LGPD. |
| **Cláusulas de Guarda** | Uso de *Premature Return* para código limpo. |
| **DevOps** | Guia completo: CI/CD, infra como código, observabilidade, containers e cultura DevOps. |
| **RabbitMQ / Kafka / ActiveMQ** | Comparativo de message brokers: casos de uso, garantias e trade-offs. |
| **Firebase Hosting** | Deploy de projeto React + TypeScript (Vite) no Firebase Hosting. |
| **Image Prompts** | Prompts detalhados para geração de personagens com IA. |

### Confabulações (Universos Fictícios)

| Arquivo | Descrição |
|---------|-----------|
| **Aurora Motores** | Worldbuilding completo de uma montadora brasileira fictícia (1988–2025). |
| **Ecclesia Popularis** | Universo fictício da Ecclesia Popularis. |
| **Chrono Trigger — Romance** | Adaptação literária do jogo em 25 capítulos, estilo E. K. Atherton. |

### Ideias & Protótipos

| Arquivo | Descrição |
|---------|-----------|
| **Ideias apps** | Trilha de apps Flutter para prática técnica e portfólio sênior. |
| **Offline-first** | Arquitetura SaaS para produtos que funcionam sem rede. |
| **Proto — Aurora Site** | Protótipo de site institucional da Aurora Motores (v1 e v2). |
| **Proto — Ecclesia Site** | Protótipo de site da Ecclesia Popularis. |
| **Proto — Fit Calculator** | Calculadora fitness com múltiplas ferramentas de saúde. |

## Tecnologias & Ferramentas

- **Linguagens**: Dart, Go, JavaScript, SQL
- **Frameworks**: Flutter, React, Express
- **Gerência de Estado**: Provider, Riverpod, Bloc, ChangeNotifier
- **Banco de Dados**: PostgreSQL, SQLite, Hive, Drift
- **DevOps**: Docker, GitHub Actions, GitLab CI, Fastlane, Melos
- **Mensageria**: RabbitMQ, Kafka, ActiveMQ
- **Cloud**: Firebase, AWS, Azure
- **Code Gen**: Mason, Bricks
- **Paradigmas**: Clean Architecture, SOLID, DDD, Offline-first, 12-Factor App

## Licença

Uso pessoal, educacional e profissional. Sinta-se à vontade para adaptar para seu fluxo de trabalho.
