# Guides

Repositório pessoal de guias, documentações e materiais de estudo para desenvolvimento de software, abrangendo desde arquitetura mobile até segurança backend, DevOps e escrita criativa.

## Estrutura do Projeto

```text
guides/
├── Backend/
│   ├── go.md                                         # Guia de Go para backend
│   └── Security.md                                   # Segurança em Golang: SOLID, criptografia, LGPD e testes
├── Flutter/
│   ├── Animacao.md                                   # Animações no Flutter
│   ├── Architeture.md                                # MVVM Google-style, Clean Architecture, Provider vs Riverpod
│   ├── Automated Testing.md                          # Unit, Widget, Integration e Golden tests
│   ├── CI-CD-Flutter-Guia-Completo.md                # Pipeline completo (GitHub Actions/GitLab CI + Fastlane)
│   ├── firebase.md                                   # Firebase no Flutter: Auth, Firestore, FlutterFire CLI,
│   │                                                 #   multi-flavors, App Check, Crashlytics e CI/CD
│   ├── Flavors.md                                    # Ambientes dev/staging/prod no Android e iOS
│   ├── guia_definitivo_login_flutter_modular.md      # Fluxo completo de autenticação com Flutter Modular e guards
│   ├── Mason+Melos.md                                # Orquestrando geração de código em estruturas monorepo
│   ├── Mason.md                                      # Bricks, hooks e geração de código padronizado
│   ├── Melos.md                                      # Gestão centralizada de pacotes e versionamento automático
│   ├── Modular.md                                    # Modularização enterprise, lazy loading e Micro-frontends
│   ├── Opmistic-UI.md                                # Optimistic UI: atualizações imediatas antes da confirmação
│   ├── Scripts.md                                    # Automação de tarefas com rps e pubspec customizado
│   ├── Security.md                                   # Armazenamento seguro, AES-256, SSL Pinning e LGPD
│   └── Spotify.md                                    # Integração com Spotify SDK: tokens e controle de reprodução
├── docker/
│   ├── 01_conceitos.md                               # O que são containers, VMs, Docker Engine e Docker Hub
│   ├── 02_imagens.md                                 # Layers, OverlayFS, Copy-on-Write e comandos docker image
│   ├── 03_containers.md                              # Ciclo de vida completo: run, stop, exec, logs, stats
│   ├── 04_redes.md                                   # Drivers bridge/host/overlay/macvlan e testes com curl
│   ├── 05_volumes.md                                 # Volumes gerenciados, bind mounts e docker volume *
│   ├── 06_macvlan_trunk.md                           # Macvlan 802.1Q trunk: múltiplas VLANs em um único link
│   │                                                 #   físico com sub-interfaces (eth0.10, eth0.20...)
│   ├── 07_automacao_infra.md                         # Ansible + role geerlingguy.docker para provisionar Docker
│   │                                                 #   em servidores; simulação de redes complexas com GNS3
│   ├── 08_armazenamento.md                           # Armazenamento avançado no Docker
│   ├── 09_mount_e_entrypoint.md                      # Bind mounts, volumes e configuração de entrypoint
│   ├── 10_volume_local_nginx.md                      # Volume local com Nginx: servindo arquivos estáticos
│   ├── 12factor.md                                   # Os 12 fatores para construção de apps cloud-native
│   └── novos conceiros.md                            # Rascunho de novos conceitos Docker (em construção)
├── general/
│   ├── claude.md                                     # Diretrizes de arquitetura para IA assistente (ERP/CRM)
│   ├── devops_guia_completo.md                       # CI/CD, IaC, observabilidade, containers e cultura DevOps
│   ├── guia-rabbitmq-kafka-activemq.md               # Comparativo de message brokers: casos de uso e trade-offs
│   ├── Premature_return.md                           # Cláusulas de guarda e retorno antecipado para código limpo
│   ├── tutorial-firebase-hosting-react-typescript.md # Deploy de React + TypeScript (Vite) no Firebase Hosting
│   └── image_prompt/                                 # Prompts fotorrealistas para geração de personagens com IA
│       ├── aiko.md              # Aiko Himemiya von Eisenberg — nobre de herança japonesa e alemã
│       ├── ashly_winters.md     # Ashley Valentina Winters — jovem gótica latina e nadadora competitiva
│       ├── catalina.md          # Catalina Aurora De Lucca Finnegan — herança sul-americana e europeia
│       ├── irrsa.md             # Irrsa Nael Ashvael — mulher de beleza perturbadora e presença marcante
│       ├── maris_velaris.md     # Maris Adriana Velaris — beleza luminosa e graça mediterrânea
│       ├── meldo_hero_ostonda.md# Meldo Heru Ostonda — personagem masculino
│       ├── rena.md              # Rena — personagem feminina
│       ├── theodora_helen.md    # Theodora Helena Kraus-Papadakis — presença de gravidade e autoridade silenciosa
│       ├── tiffany.md           # Tiffany Moira Callaghan di Belladonna — etérea, herança irlandesa e italiana
│       └── tokiko_zaizen.md     # Tokiko Zaizen — personagem feminina
└── Ideias/
    ├── ideias.md                                     # Ideias gerais e anotações livres
    ├── Ideias apps.md                                # Trilha de apps Flutter para portfólio sênior
    ├── ideias app first offline.md                   # Arquitetura SaaS offline-first: sync, conflitos e UX
    └── proto/                                        # Protótipos HTML/CSS/JS
        ├── aurora_site/                              # Site institucional da Aurora Motores
        │   ├── assets/  (logos PNG)
        │   ├── v1/  (index.html, script.js, style.css)
        │   └── v2/  (index.html, script.js, style.css — redesign)
        ├── ecclesia_site/                            # Site da Ecclesia Popularis
        │   └── (index.html, script.js, style.css + ecclesia_popularis.md)
        └── fit_calculator/                           # Calculadora fitness modular
            ├── js/  (app.js + módulo por página: imc, idade, gravidez,
            │         gasto calórico, consumo calórico, conversor, velocidade)
            ├── exercises_ideias.md                   # Links de referência para cálculos e avaliações físicas
            └── (index.html + página por ferramenta de saúde)
```

## Conteúdo Detalhado

### Flutter

| Guia                  | Descrição                                                                                                                                                                                                                                                                                               |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Architecture**      | MVVM Google-style, Clean Architecture, Provider vs Riverpod, modularização feature-oriented.                                                                                                                                                                                                            |
| **Modular**           | Monorepo com/sem Melos, lazy loading manual, arquitetura enterprise e escala.                                                                                                                                                                                                                           |
| **Automated Testing** | Testes unitários, widget, integração, golden tests e Firebase Test Lab.                                                                                                                                                                                                                                 |
| **CI/CD**             | Guia completo de automação com GitHub Actions e GitLab CI para builds e deploys.                                                                                                                                                                                                                        |
| **Melos**             | Gestão centralizada de múltiplos pacotes, versionamento automático e publicação.                                                                                                                                                                                                                        |
| **Mason**             | Templates reutilizáveis (bricks), hooks e geração de código padronizado.                                                                                                                                                                                                                                |
| **Mason + Melos**     | Orquestrando geração de código em estruturas monorepo.                                                                                                                                                                                                                                                  |
| **Flavors**           | Configuração de múltiplos ambientes (dev, staging, prod) no Android e iOS.                                                                                                                                                                                                                              |
| **Login + Modular**   | Fluxo completo de autenticação com Flutter Modular, guards e injeção de dependência.                                                                                                                                                                                                                    |
| **Scripts**           | Automação com `rps`, organização de comandos customizados no pubspec.                                                                                                                                                                                                                                   |
| **Security**          | Armazenamento seguro, criptografia AES-256, SSL Pinning e compliance LGPD.                                                                                                                                                                                                                              |
| **Spotify**           | Integração técnica com SDK, leitura de tokens e controle de reprodução.                                                                                                                                                                                                                                 |
| **Firebase**          | Configuração completa do Firebase no Flutter via FlutterFire CLI: Auth por e-mail/senha, recuperação de senha, verificação de e-mail, `StreamBuilder` com `authStateChanges`, Firestore para perfil do usuário, multi-flavors (dev/prod), App Check, Crashlytics, Analytics e CI/CD com GitHub Actions. |

### Backend

| Guia         | Descrição                                                             |
| ------------ | --------------------------------------------------------------------- |
| **Go**       | Guia de Go para desenvolvimento backend.                              |
| **Security** | Segurança para ERP/CRM em Golang: SOLID, criptografia, LGPD e testes. |

### Docker

| Guia                          | Descrição                                                                                                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **01 — Conceitos**            | O que são containers, VMs, Docker Engine (dockerd, containerd, runc) e Docker Hub.                                                                                        |
| **02 — Imagens**              | Estrutura de layers, OverlayFS, Copy-on-Write e comandos `docker image *`.                                                                                                |
| **03 — Containers**           | Ciclo de vida completo: `run`, `start`, `stop`, `pause`, `exec`, `logs`, `stats`.                                                                                         |
| **04 — Redes**                | Drivers de rede (bridge, host, overlay, macvlan, ipvlan) e testes com curl.                                                                                               |
| **05 — Volumes**              | Volumes gerenciados, bind mounts, persistência e `docker volume *`.                                                                                                       |
| **06 — Macvlan/Trunk**        | Macvlan 802.1Q trunk bridge mode: VLANs, sub-interfaces (`eth0.10`), isolamento por VLAN, limitações do host e persistência via systemd-networkd.                         |
| **07 — Automação de Infra**   | Ansible com a role `geerlingguy.docker` para provisionar Docker em múltiplos servidores; simulação de topologias complexas com GNS3 + containers Docker como nós de rede. |
| **08 — Armazenamento**        | Armazenamento avançado no Docker.                                                                                                                                         |
| **09 — Mount e Entrypoint**   | Bind mounts, volumes e configuração de entrypoint em containers.                                                                                                          |
| **10 — Volume Local + Nginx** | Servindo arquivos estáticos via volume local com Nginx.                                                                                                                   |
| **12 Factor**                 | Os 12 fatores para construção de aplicações cloud-native.                                                                                                                 |
| **Novos Conceitos**           | Rascunho de conceitos Docker em estudo (em construção).                                                                                                                   |

### Geral

| Guia                            | Descrição                                                                                            |
| ------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **Claude**                      | Diretrizes de arquitetura para assistente de IA: ERP/CRM com Go + Flutter, Clean Architecture, LGPD. |
| **Cláusulas de Guarda**         | Uso de _Premature Return_ para código limpo.                                                         |
| **DevOps**                      | Guia completo: CI/CD, infra como código, observabilidade, containers e cultura DevOps.               |
| **RabbitMQ / Kafka / ActiveMQ** | Comparativo de message brokers: casos de uso, garantias e trade-offs.                                |
| **Firebase Hosting**            | Deploy de projeto React + TypeScript (Vite) no Firebase Hosting.                                     |
| **Image Prompts**               | Prompts detalhados para geração de personagens com IA.                                               |

### Ideias & Protótipos

| Arquivo                       | Descrição                                                                                                                                                                    |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Ideias apps**               | Trilha de apps Flutter para prática técnica e construção de portfólio sênior.                                                                                                |
| **Offline-first**             | Arquitetura SaaS offline-first: estratégias de sync, resolução de conflitos e UX sem rede.                                                                                   |
| **Proto — Aurora Site v1/v2** | Protótipo de site institucional da Aurora Motores em duas versões; inclui assets de logo.                                                                                    |
| **Proto — Ecclesia Site**     | Protótipo de site da Ecclesia Popularis (HTML/CSS/JS) com lore em markdown embutido.                                                                                         |
| **Proto — Fit Calculator**    | Calculadora fitness com 8 ferramentas independentes: IMC, idade biológica, gravidez, gasto calórico, consumo calórico, conversor de unidades, velocidade e avaliação física. |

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

<!-- docker run -it -p 9443:9443 -p 8243:8243 --name wso2am wso2/wso2am -->
