# Guides

Repositório pessoal de guias, documentações e materiais de estudo para desenvolvimento de software, abrangendo desde arquitetura mobile até segurança backend, DevOps e escrita criativa.

## Estrutura do Projeto

```text
guides/
├── backend/
│   ├── security-php.md                               # Segurança exaustiva para PHP backend
│   ├── golang/
│   │   ├── go.md                                     # Guia de Go para backend
│   │   └── security-golang.md                        # Segurança em Golang: OWASP Top 10, boas práticas
│   └── nodejs/
│       ├── arquitetura-backend.md                    # Arquitetura modular e escalável em Node.js + TypeScript
│       └── seguranca-nodejs.md                       # Segurança exaustiva para Node.js
├── flutter/
│   ├── 1-animacao.md                                 # Guia completo de animações no Flutter
│   ├── 2-login_flutter_modular.md                    # Login como módulo reutilizável com Flutter Modular
│   ├── Architeture.md                                # MVVM Google-style, Clean Architecture, Provider vs Riverpod
│   ├── Automated Testing.md                          # Unit, Widget, Integration e Golden tests
│   ├── CI-CD-Flutter-Guia-Completo.md                # Pipeline completo (GitHub Actions/GitLab CI + Fastlane)
│   ├── firebase.md                                   # Firebase no Flutter: Auth, Firestore, FlutterFire CLI,
│   │                                                 #   multi-flavors, App Check, Crashlytics e CI/CD
│   ├── Flavors.md                                    # Ambientes dev/staging/prod no Android e iOS
│   ├── kite.md                                       # Kite Framework: guia aplicado para quem nunca fez um framework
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
│   └── 12factor.md                                   # Os 12 fatores para construção de apps cloud-native
└── general/
    ├── devops_guia_completo.md                       # CI/CD, IaC, observabilidade, containers e cultura DevOps
    ├── erp-crm-nodejs.md                             # Diretrizes de desenvolvimento para sistema ERP/CRM em Node.js
    ├── ideias-saas.md                                # 10 ideias de Micro-SaaS com análise completa e roadmap
    ├── mensageria_assincrona_kafka.md                # Arquitetura de mensageria assíncrona: Kafka, eventos, DLQ
    ├── barramento/                                   # ESB — Barramento de Serviço Corporativo
    │   ├── 1-guia_barramento_servico_corporativo_esb.md  # Guia estruturado de ESB
    │   ├── 2-guia_completo_wso2.md                       # Guia completo do WSO2
    │   ├── 3-esb_com_wso2_implementacao.md               # Implementação de ESB com WSO2
    │   └── 4-relatorio_arquitetura_previdencia_brb.md    # Relatório de arquitetura: Previdência BRB
    ├── character_prompt/                             # Prompts fotorrealistas para geração de personagens com IA
    │   ├── template.md          # Template base para criação de novos personagens
    │   ├── aiko.md              # Aiko Himemiya von Eisenberg — nobre de herança japonesa e alemã
    │   ├── ashly_winters.md     # Ashley Valentina Winters — jovem gótica latina e nadadora competitiva
    │   ├── catalina.md          # Catalina Aurora De Lucca Finnegan — herança sul-americana e europeia
    │   ├── devon_heru_ostonda.md# Devon Heru Ostonda — personagem masculino
    │   ├── irrsa.md             # Irrsa Nael Ashvael — mulher de beleza perturbadora e presença marcante
    │   ├── maris_velaris.md     # Maris Adriana Velaris — beleza luminosa e graça mediterrânea
    │   ├── mary_morstan.md      # Mary Morstan — personagem feminina
    │   ├── rena.md              # Rena — personagem feminina
    │   ├── theodora_helen.md    # Theodora Helena Kraus-Papadakis — presença de gravidade e autoridade silenciosa
    │   └── tiffany.md           # Tiffany Moira Callaghan di Belladonna — etérea, herança irlandesa e italiana
    ├── Ideias/
    │   ├── Ideias apps.md                            # Trilha de apps Flutter para portfólio sênior
    │   ├── ideias app first offline.md               # Arquitetura SaaS offline-first: sync, conflitos e UX
    │   ├── gymtag/                                   # GymTag — app de academia com NFC
    │   │   ├── gymtag.md                             # Conceito e visão do produto GymTag
    │   │   ├── flutter_hardcore_nfc_v2.md            # Flutter + NFC guia hardcore v2
    │   │   └── ESP32_Flutter_NFC_Guia_Completo.md    # ESP32 + Flutter + NFC: firmware, BLE e Supabase
    │   └── proto/                                    # Protótipos HTML/CSS/JS
    │       ├── aurora_site/                          # Site institucional da Aurora Motores
    │       │   ├── assets/  (logos PNG)
    │       │   ├── v1/  (index.html, script.js, style.css)
    │       │   └── v2/  (index.html, script.js, style.css — redesign)
    │       ├── ecclesia_site/                        # Site da Ecclesia Popularis
    │       │   └── (index.html, script.js, style.css + ecclesia_popularis.md)
    │       └── fit_calculator/                       # Calculadora fitness modular
    │           ├── js/  (app.js + módulo por página: imc, idade, gravidez,
    │           │         gasto calórico, consumo calórico, conversor, velocidade)
    │           ├── exercises_ideias.md               # Links de referência para cálculos e avaliações físicas
    │           └── (index.html + página por ferramenta de saúde)
    └── Roadmap/                                      # Roadmaps de tecnologias
        ├── flutter.md                                # Flutter: do zero ao nível avançado
        ├── flutter_ble_nfc_roadmap.md                # Flutter + BLE/NFC: engenheiro de sistemas móveis/IoT
        ├── golang.md                                 # Roadmap de Golang
        ├── nodejs.md                                 # Roadmap de Node.js
        └── reactjs.md                               # Roadmap de React.js
```

## Conteúdo Detalhado

### Flutter

| Guia                  | Descrição                                                                                                                                                                                                                                                                                               |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Animação**          | Guia completo de animações no Flutter: implícitas, explícitas, Hero, Lottie e mais.                                                                                                                                                                                                                     |
| **Architecture**      | MVVM Google-style, Clean Architecture, Provider vs Riverpod, modularização feature-oriented.                                                                                                                                                                                                            |
| **Modular**           | Monorepo com/sem Melos, lazy loading manual, arquitetura enterprise e escala.                                                                                                                                                                                                                           |
| **Login + Modular**   | Login como módulo reutilizável com Flutter Modular, guards e injeção de dependência.                                                                                                                                                                                                                    |
| **Automated Testing** | Testes unitários, widget, integração, golden tests e Firebase Test Lab.                                                                                                                                                                                                                                 |
| **CI/CD**             | Guia completo de automação com GitHub Actions e GitLab CI para builds e deploys.                                                                                                                                                                                                                        |
| **Kite**              | Kite Framework: construção de um framework do zero, explicando o que é, por que existe e o que acontece em cada passo.                                                                                                                                                                                  |
| **Melos**             | Gestão centralizada de múltiplos pacotes, versionamento automático e publicação.                                                                                                                                                                                                                        |
| **Mason**             | Templates reutilizáveis (bricks), hooks e geração de código padronizado.                                                                                                                                                                                                                                |
| **Mason + Melos**     | Orquestrando geração de código em estruturas monorepo.                                                                                                                                                                                                                                                  |
| **Flavors**           | Configuração de múltiplos ambientes (dev, staging, prod) no Android e iOS.                                                                                                                                                                                                                              |
| **Scripts**           | Automação com `rps`, organização de comandos customizados no pubspec.                                                                                                                                                                                                                                   |
| **Security**          | Armazenamento seguro, criptografia AES-256, SSL Pinning e compliance LGPD.                                                                                                                                                                                                                              |
| **Spotify**           | Integração técnica com SDK, leitura de tokens e controle de reprodução.                                                                                                                                                                                                                                 |
| **Firebase**          | Configuração completa do Firebase no Flutter via FlutterFire CLI: Auth por e-mail/senha, recuperação de senha, verificação de e-mail, `StreamBuilder` com `authStateChanges`, Firestore para perfil do usuário, multi-flavors (dev/prod), App Check, Crashlytics, Analytics e CI/CD com GitHub Actions. |
| **Optimistic UI**     | Atualizações imediatas na UI antes da confirmação do servidor: padrões e rollback.                                                                                                                                                                                                                      |

### Backend

| Guia                        | Descrição                                                                        |
| --------------------------- | -------------------------------------------------------------------------------- |
| **Go**                      | Guia de Go para desenvolvimento backend.                                         |
| **Security (Golang)**       | Segurança para backend em Golang: OWASP Top 10, boas práticas Go 1.22+.          |
| **Security (PHP)**          | Segurança exaustiva para PHP: Composer, injeção, CSRF, XSS, autenticação e mais. |
| **Arquitetura (Node.js)**   | Arquitetura modular e escalável em Node.js + TypeScript com DDD e Clean Arch.    |
| **Security (Node.js)**      | Segurança exaustiva para Node.js: dependências, OWASP, headers, rate limit.      |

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

### Geral

| Guia                         | Descrição                                                                                            |
| ---------------------------- | ---------------------------------------------------------------------------------------------------- |
| **DevOps**                   | Guia completo: CI/CD, infra como código, observabilidade, containers e cultura DevOps.               |
| **ERP/CRM (Node.js)**        | Diretrizes de desenvolvimento para sistema ERP/CRM completo em Node.js.                              |
| **Micro-SaaS**               | 10 ideias de Micro-SaaS com análise de problema, monetização, stack, riscos e roadmap.               |
| **Mensageria / Kafka**       | Arquitetura assíncrona com Kafka: eventos, pub/sub, idempotência, retry, DLQ e observabilidade.      |
| **Character Prompts**        | Prompts fotorrealistas para geração de personagens com IA (template + 10 personagens).               |

### ESB / Barramento

| Guia                            | Descrição                                                                                    |
| ------------------------------- | -------------------------------------------------------------------------------------------- |
| **ESB — Conceitos**             | Guia estruturado de Barramento de Serviço Corporativo.                                       |
| **WSO2 — Guia Completo**        | Instalação, configuração e uso do WSO2 API Manager.                                          |
| **WSO2 — Implementação ESB**    | Implementação prática de ESB com WSO2.                                                       |
| **Arquitetura Previdência BRB** | Relatório de arquitetura de integração para o sistema de Previdência do BRB.                 |

### Roadmaps

| Guia                        | Descrição                                                                    |
| --------------------------- | ---------------------------------------------------------------------------- |
| **Flutter**                 | Roadmap Flutter: do zero ao nível avançado.                                  |
| **Flutter + BLE/NFC**       | Roadmap para engenheiro de sistemas móveis/IoT com BLE e NFC.                |
| **Golang**                  | Roadmap de Golang para desenvolvimento backend.                              |
| **Node.js**                 | Roadmap de Node.js.                                                          |
| **React.js**                | Roadmap de React.js.                                                         |

### Ideias & Protótipos

| Arquivo                       | Descrição                                                                                                                                                                    |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Ideias apps**               | Trilha de apps Flutter para prática técnica e construção de portfólio sênior.                                                                                                |
| **Offline-first**             | Arquitetura SaaS offline-first: estratégias de sync, resolução de conflitos e UX sem rede.                                                                                   |
| **GymTag**                    | App de academia com NFC: o usuário aproxima o celular da máquina e registra a série sem digitar nada.                                                                        |
| **Flutter + NFC v2**          | Guia hardcore Flutter + NFC v2: implementação avançada com hardware real.                                                                                                    |
| **ESP32 + Flutter + NFC**     | Guia completo de ESP32-WROOM-32 + Flutter + NFC + BLE + Supabase, do firmware ao app.                                                                                        |
| **Proto — Aurora Site v1/v2** | Protótipo de site institucional da Aurora Motores em duas versões; inclui assets de logo.                                                                                    |
| **Proto — Ecclesia Site**     | Protótipo de site da Ecclesia Popularis (HTML/CSS/JS) com lore em markdown embutido.                                                                                         |
| **Proto — Fit Calculator**    | Calculadora fitness com 8 ferramentas independentes: IMC, idade biológica, gravidez, gasto calórico, consumo calórico, conversor de unidades, velocidade e avaliação física. |

## Tecnologias & Ferramentas

- **Linguagens**: Dart, Go, JavaScript, TypeScript, PHP, SQL
- **Frameworks**: Flutter, React, Node.js/Express
- **Gerência de Estado**: Provider, Riverpod, Bloc, ChangeNotifier
- **Banco de Dados**: PostgreSQL, SQLite, Hive, Drift, Supabase
- **DevOps**: Docker, GitHub Actions, GitLab CI, Fastlane, Melos, Ansible
- **Mensageria**: Kafka, RabbitMQ, ActiveMQ
- **Cloud**: Firebase, AWS, Azure
- **IoT/Hardware**: ESP32, NFC, BLE
- **ESB/Integração**: WSO2 API Manager
- **Code Gen**: Mason, Bricks
- **Paradigmas**: Clean Architecture, SOLID, DDD, Offline-first, 12-Factor App

## Licença

Uso pessoal, educacional e profissional. Sinta-se à vontade para adaptar para seu fluxo de trabalho.
