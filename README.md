# Guides

Repositório pessoal de guias, documentações e materiais de estudo para desenvolvimento de software, abrangendo desde arquitetura mobile até segurança backend e produtividade com IA.

## 📂 Estrutura do Projeto

```text
guides/
├── Backend/
│   └── Security.md                  # Diretrizes de segurança para sistemas backend
├── confabulacoes/
│   ├── aurora_motores.md            # Confabulação sobre Aurora Motores
│   ├── ecclesia_popularis.md        # Confabulação sobre Ecclesia Popularis
│   └── obra-prima-chrono-trigger.md # Análise de Chrono Trigger como obra-prima
├── Dev MD/
│   └── claude.md                    # Instruções e prompts para Claude
├── docker/
│   ├── 01_conceitos.md              # Containers, VMs, Docker Engine, Docker Hub
│   ├── 02_imagens.md                # Layers, OverlayFS, docker image *
│   ├── 03_containers.md             # Ciclo de vida, logs, exec, attach, stats
│   ├── 04_redes.md                  # Network drivers, docker network *, curl
│   ├── 05_volumes.md                # Volumes, bind mounts, docker volume *
│   └── 12factor.md                  # Os 12 fatores para apps cloud-native
├── Flutter/
│   ├── Animacao.md                  # Animações no Flutter
│   ├── Architeture.md               # MVVM, Clean Arch, Feature-first
│   ├── Automated Testing.md         # Unit, Widget, Integration e Golden tests
│   ├── CI-CD-Flutter-Guia-Completo  # Pipeline completo (GitHub Actions/GitLab)
│   ├── Flavors.md                   # Ambientes dev/prod no Android e iOS
│   ├── Mason+Melos.md               # Integração geração de código em monorepos
│   ├── Mason.md                     # Uso de bricks e templates reutilizáveis
│   ├── Melos.md                     # Gestão de monorepos Dart/Flutter
│   ├── Modular.md                   # Modularização enterprise e Micro-frontends
│   ├── Opmistic-UI.md               # Optimistic UI no Flutter
│   ├── Scripts.md                   # Automação de tarefas com rps
│   ├── Security.md                  # Blindagem de apps e criptografia
│   └── Spotify.md                   # Integração com Spotify SDK
├── general/
│   ├── devops_guia_completo.md      # Guia completo de DevOps
│   ├── guia-rabbitmq-kafka-activemq # Message brokers comparados
│   ├── image_prompt/                # Prompts de geração de imagens (personagens)
│   └── Premature_return.md          # Cláusulas de guarda e proteção contratual
└── Ideias/
    ├── ideias.md                    # Ideias gerais e anotações
    ├── Ideias apps.md               # Roadmap de apps para portfólio
    ├── ideias app first offline.md  # Conceitos SaaS offline-first
    └── proto/                       # Protótipos e rascunhos de projetos
```

## 📖 Conteúdo Detalhado

### 📱 Flutter

| Guia | Descrição |
|------|-----------|
| **Architecture** | MVVM Google-style, Clean Architecture, Provider vs Riverpod, modularização feature-oriented. |
| **Modular** | Monorepo com/sem Melos, lazy loading manual, arquitetura enterprise e escala. |
| **Automated Testing** | Testes unitários, widget, integração, golden tests e Firebase Test Lab. |
| **CI/CD** | Guia completo de automação com GitHub Actions e GitLab CI para builds e deploys. |
| **Melos** | Gestão centralizada de múltiplos pacotes, versionamento automático e publicação. |
| **Mason** | Templates reutilizáveis (bricks), hooks e geração de código padronizado. |
| **Mason + Melos** | O "pulo do gato": orquestrando geração de código em estruturas monorepo. |
| **Flavors** | Configuração de múltiplos ambientes (dev, staging, prod) no Android e iOS. |
| **Scripts** | Automação com `rps`, organização de comandos customizados no pubspec. |
| **Security** | Armazenamento seguro, criptografia AES-256, SSL Pinning e compliance LGPD. |
| **Spotify** | Integração técnica com SDK, leitura de tokens e controle de reprodução. |

### ⚙️ Backend

| Guia | Descrição |
|------|-----------|
| **Security** | Segurança para ERP/CRM em Golang, SOLID, offline-first e integridade de dados. |

### 🐳 Docker

| Guia | Descrição |
|------|-----------|
| **01 — Conceitos** | O que são containers, VMs, Docker Engine (dockerd, containerd, runc) e Docker Hub. |
| **02 — Imagens** | Estrutura de layers, OverlayFS, Copy-on-Write e comandos `docker image *`. |
| **03 — Containers** | Ciclo de vida completo: `run`, `start`, `stop`, `pause`, `exec`, `logs`, `stats`. |
| **04 — Redes** | Drivers de rede (bridge, host, overlay, macvlan, ipvlan), `docker network *` e testes com curl. |
| **05 — Volumes** | Volumes gerenciados, bind mounts, persistência e `docker volume *`. |
| **12 Factor** | Os 12 fatores para construção de aplicações cloud-native. |

### 🌐 Geral (Arquitetura & Design Patterns)

| Guia | Descrição |
|------|-----------|
| **Cláusulas de Guarda** | Uso de *Premature Return* para código limpo e proteção em contratos empresariais. |
| **DevOps** | Guia completo de DevOps: CI/CD, infraestrutura, observabilidade e cultura. |
| **RabbitMQ / Kafka / ActiveMQ** | Comparativo de message brokers: casos de uso, garantias e trade-offs. |

### 🤖 Dev MD (IA Assisted Coding)

Arquivos de instruções otimizados para assistentes (Claude), focando em:
- Padrões de arquitetura e Clean Code.
- Estrutura de pastas e convenções de nomes.
- Estratégias de teste e segurança.

### 💡 Ideias de Projetos

| Guia | Descrição |
|------|-----------|
| **Ideias apps** | Trilha de 15 apps Flutter: 10 para prática técnica e 5 para portfólio sênior. |
| **Offline-first** | Arquitetura SaaS para produtos que funcionam sem rede (FieldService, RetailNow). |

## 🛠️ Tecnologias & Ferramentas

- **Linguagens**: Dart, Golang, JavaScript (Node.js), SQL.
- **Frameworks**: Flutter (Mobile/Web), Express, Prisma.
- **Gerência de Estado**: Provider, Riverpod, Bloc, ChangeNotifier.
- **Banco de Dados**: PostgreSQL, SQLite, Hive, Drift.
- **DevOps**: Docker, GitHub Actions, GitLab CI, Fastlane, Melos.
- **Mensageria**: RabbitMQ, Kafka, ActiveMQ.
- **Code Gen**: Mason, Bricks.
- **Paradigmas**: Clean Architecture, SOLID, DDD, Offline-first, 12-Factor App.

## 🚀 Como Usar

1. Explore as pastas por categoria de interesse.
2. Utilize os guias `.md` como referência técnica ou material de estudo.
3. Adapte os arquivos do `Dev MD` para configurar o contexto das suas IAs.
4. Aplique os padrões sugeridos em seus projetos reais para garantir escalabilidade.

## 📄 Licença

Uso pessoal, educacional e profissional. Sinta-se à vontade para adaptar para seu fluxo de trabalho.
