# Guides

Repositório pessoal de guias, documentações e materiais de estudo para desenvolvimento de software, abrangendo desde arquitetura mobile até segurança backend e produtividade com IA.

## 📂 Estrutura do Projeto

```text
guides/
├── Backend/
│   └── Security.md          # Diretrizes de segurança para sistemas backend
├── Dev MD/
│   ├── claude.md            # Instruções e prompts para Claude
│   ├── deepseek.md          # Instruções e prompts para DeepSeek
│   └── gemini.md            # Instruções e prompts para Gemini
├── Flutter/
│   ├── Architeture.md       # Arquitetura (MVVM, Clean Arch, Feature-first)
│   ├── Automated Testing.md # Unit, Widget, Integration e Golden tests
│   ├── CI-CD-Flutter...md   # Pipeline completo (GitHub Actions/GitLab)
│   ├── Flavors.md           # Ambientes dev/prod no Android e iOS
│   ├── Mason+Melos.md       # Integração para geração de código em monorepos
│   ├── Mason.md             # Uso de bricks e templates reutilizáveis
│   ├── Melos.md             # Gestão de monorepos Dart/Flutter
│   ├── Modular.md           # Modularização enterprise e Micro-frontends
│   ├── Scripts.md           # Automação de tarefas com rps
│   ├── Security.md          # Blindagem de apps e criptografia
│   └── Spotify.md           # Integração com Spotify SDK
├── general/
│   ├── clausulas_de_guarda...md # Premature return e proteção contratual
│   └── desenvolvimento_otimista...md # Optimistic UI e Optimistic Locking
└── Ideias/
    ├── Ideias apps.md       # Roadmap de apps para portfólio
    └── ideias app first...  # Conceitos SaaS offline-first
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

### 🌐 Geral (Arquitetura & Design Patterns)

| Guia | Descrição |
|------|-----------|
| **Cláusulas de Guarda** | Uso de *Premature Return* para código limpo e proteção em contratos empresariais. |
| **Desenv. Otimista** | Implementação de *Optimistic UI* no Flutter e *Optimistic Locking* no Node.js. |

### 🤖 Dev MD (IA Assisted Coding)

Arquivos de instruções otimizados para assistentes (Claude, Gemini, DeepSeek), focando em:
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
- **DevOps**: GitHub Actions, GitLab CI, Fastlane, Melos.
- **Code Gen**: Mason, Bricks.
- **Paradígmas**: Clean Architecture, SOLID, DDD, Offline-first.

## 🚀 Como Usar

1. Explore as pastas por categoria de interesse.
2. Utilize os guias `.md` como referência técnica ou material de estudo.
3. Adapte os arquivos do `Dev MD` para configurar o contexto das suas IAs.
4. Aplique os padrões sugeridos em seus projetos reais para garantir escalabilidade.

## 📄 Licença

Uso pessoal, educacional e profissional. Sinta-se à vontade para adaptar para seu fluxo de trabalho.
