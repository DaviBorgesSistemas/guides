> Gerado por `/avaliar-projeto` em 2026-09-18.

# Nexus Core — Diagnóstico do projeto

## Stack

- **Linguagem/Framework:** Dart / Flutter (SDK `^3.9.2`), com suporte a mobile, tablet e web.
- **Gerenciador de pacotes:** `pub`, em estrutura de **monorepo local**: app principal + package próprio `packages/login_module` (path dependency) + geração de código via **Mason** (`bricks/clean_module`, `bricks/clean_page`, `mason.yaml`, `mason-lock.json`).
- **Dependências principais:**
  - Backend/Auth: `firebase_core`, `cloud_firestore`, `firebase_auth`
  - DI: `get_it`
  - HTTP: `dio`
  - i18n: `flutter_localizations` + `intl` (`flutter: generate: true`, arquivos `.arb`)
  - Persistência local: `shared_preferences`
  - UI: `flutter_svg`, `auto_size_text`, `timeline_tile`
  - Plataforma: `device_info_plus`, `permission_handler`, `path_provider`, `open_file`, `universal_html`, `url_launcher`
- **Dev dependencies:** `flutter_lints`, `flutter_launcher_icons`.
- Sem testes (`test/` não encontrado).

## Estrutura

**Divergente do que o README descreve** (ver Lacunas). Estrutura real:

```
lib/
├── main.dart
├── firebase_options.dart
├── l10n/                      # arquivos .arb (i18n)
└── src/
    ├── core/resources/        # color_manager, theme_manager, font_manager, style_manager, ...
    ├── infra/auth/            # api_auth_repository, firebase_auth_repository, shared_prefs_session_storage
    └── modules/
        ├── portfolio/         # site público: home, skills, experience, projects, contacts, main (shell)
        │   ├── models/
        │   ├── pages/{main,home,skills,experience,projects,contacts}/
        │   └── widgets/
        └── admin/             # painel administrativo — Clean Architecture completa
            ├── domain/{contracts,entities,usecases}/
            ├── infrastructure/{datasources,models,repositories}/
            ├── external/datasources/
            └── presentation/pages/{configuracoes,experiencias,habilidades,profile,projetos,seguranca}/
                (cada um com controller + page + state)

packages/login_module/         # package próprio, Clean Architecture
└── lib/src/
    ├── domain/{contracts,entities,errors,usecases}/   # auth_repository, sign_in, sign_out, Result
    ├── infra/                                          # in_memory_session_storage
    └── presentation/{controllers,pages,states}/         # login_controller, login_page, login_state
```

Padrão por módulo: `domain` (contratos/entidades/usecases) → `infrastructure`/`infra` (implementações) → `external` (datasources externos) → `presentation` (controller + page + state, um trio por tela).

## Convenções observadas

- Nomes de arquivo em `snake_case.dart`.
- Cada tela do admin segue o trio `*_controller.dart` / `*_page.dart` / `*_state.dart` — padrão consistente e repetido nas 5 seções (perfil, projetos, experiências, habilidades, configurações, segurança).
- Geração de módulos/páginas via Mason bricks (`clean_module`, `clean_page`) — indica intenção de manter a mesma estrutura Clean Architecture em qualquer novo módulo, de forma repetível.
- `login_module` isolado como package próprio (não uma pasta em `lib/src/modules/`) — desacoplado o suficiente para, em tese, ser reutilizado em outro app.
- Linter: apenas `flutter_lints` default, sem customização em `analysis_options.yaml`.
- Docs internas (`docs/guia_admin_shell.md`) escritas como guia passo a passo de implementação, marcando arquivos como `CRIAR`/`MODIFICAR` — sugere um fluxo de trabalho onde a arquitetura é planejada em Markdown antes de codar.

## Documentação existente

- **Sem `CLAUDE.md` na raiz do projeto.**
- **`.claude/` existe mas só tem `settings.local.json`** — sem `agents/` ou `skills/`.
- **README.md bem escrito, porém desatualizado** (ver Lacunas) — descreve funcionalidades (Hero, Habilidades, Experiências, navegação, troca de idioma, tema escuro), stack e "Como Executar" (`flutter gen-l10n` antes de `flutter run`).
- **`docs/`** com 3 arquivos:
  - `guia_admin_shell.md` — guia de implementação do shell do admin (AppBar + side nav + `IndexedStack`)
  - `como_criar_package_local.md` — guia operacional para criar novos packages locais (relacionado ao padrão usado em `login_module`)
  - `nexus-core-stitch-prompts.md` — prompts de design usados no Google Stitch

## Lacunas / divergências observadas

- **README descreve uma estrutura que não existe mais no código**: fala em `lib/src/features/portfolio/` — a estrutura real é `lib/src/modules/{portfolio,admin}/`. Além disso, o README não menciona o módulo `admin` (painel inteiro com CRUD de perfil/projetos/experiências/habilidades/configurações/segurança), nem o `login_module`, nem Firebase Auth/Firestore, nem o uso de Mason — está desatualizado em relação ao estado real, que é bem mais avançado do que o README sugere.
- **Divergência com o backlog do usuário** (`ORDEM-PROJETOS.md`, no repo `guides`): esse documento descreve o Nexus Core como "boilerplate puro" fora do protótipo HTML — na prática, o código Flutter já tem um app funcional com auth, painel admin completo em Clean Architecture e i18n, não boilerplate.
- Sem testes automatizados.
- Sem `analysis_options.yaml` customizado (diferente do Beatspan, que já tem regras extras de lint).
- Sem convenção de commit documentada (não verificado se há CI equivalente ao do Beatspan).
