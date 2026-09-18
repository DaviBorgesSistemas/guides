> Gerado por `/avaliar-projeto` em 2026-09-18.

# Beatspan — Diagnóstico do projeto

## Stack

- **Linguagem/Framework:** Dart / Flutter (SDK `^3.9.2`).
- **Gerenciador de pacotes:** `pub` (via `pubspec.yaml`/`pubspec.lock`).
- **Dependências principais:**
  - DI: `get_it`
  - Result/Either: `dartz`
  - Persistência local: `shared_preferences`
  - Backend: `firebase_core`, `cloud_firestore`, `firebase_crashlytics`, `firebase_analytics`
  - Integração Spotify: `spotify_sdk`
  - QR code: `mobile_scanner`
  - Áudio: `just_audio`
  - Rede: `http`, `connectivity_plus`, `cached_network_image`
  - Sensores: `sensors_plus`, `proximity_sensor`
- **Dev dependencies:** `flutter_lints`, `mocktail`, `flutter_launcher_icons`.
- Configuração por ambiente via `--dart-define-from-file` (compile-time), não `.env` em runtime — arquivo `env.json` (gitignored) gerado a partir de `env.json.example`.

## Estrutura

Clean Architecture simplificada:

```
lib/
├── app/            # App widget, AppPreferences, DI (get_it)
├── data/
│   ├── data_source/
│   ├── network/       # SpotifyService, SpotifyWebApi, MusicaFirestoreDataSource, ItunesSearchApi, NetworkInfo
│   └── repository/
├── domain/
│   ├── enum/
│   ├── exception/ e exceptions/  ← duas pastas coexistindo (ver Lacunas)
│   ├── model/
│   ├── repository/
│   └── usecase/
└── presentation/   # organizada por feature: splash, home, game, rules, settings, faqs,
                     # contact, change_spotify, share, first_time, camera_permission,
                     # privacy_consent, spotify_free_transition
                     # + resource/ (cores, fontes, estilos, tema, assets)
```

`test/` espelha 1:1 a estrutura de `lib/` (`test/app`, `test/data`, `test/domain`, `test/presentation`) — boa cobertura de repositórios, usecases e data sources; README indica que falta cobrir `GameView`/players.

Projeto também inclui `hosting/` (landing page estática do Firebase Hosting), `scripts/` (Python: sync com Spotify, geração de QR/prensa, import Firestore) e `docs/` (análise arquitetural completa).

## Convenções observadas

- Nomes de arquivo em `snake_case.dart` (padrão Dart), ex.: `game_error_view.dart`, `musica_playback_result.dart`.
- Sufixos por papel na camada `presentation`: `*_view.dart`, `*_viewmodel.dart`, `*_navigation_event.dart`.
- Um tipo público por arquivo, como de costume em Dart/Flutter.
- Linter: `flutter_lints` + regras adicionais em `analysis_options.yaml` (`prefer_relative_imports`, `prefer_single_quotes`, `prefer_final_locals`/`prefer_final_fields`, `always_declare_return_types`, `require_trailing_commas`). Não foi rodado `flutter analyze` nesta avaliação para confirmar se o código atual passa limpo.
- Conventional Commits obrigatório (`feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `security`, `style`, `perf`), reforçado por CI (`.github/workflows/ci.yml`) e hook local opcional (`.githooks`).
- CI/CD: `ci.yml` roda `flutter analyze`/`flutter test`; `cd.yml` gera APK de release e publica no Firebase App Distribution ao dar push de tag `vX.Y.Z`.

## Documentação existente

- **Sem `CLAUDE.md` na raiz.**
- **`.claude/` existe mas está vazio** — sem `agents/` nem `skills/` com conteúdo.
- **README.md muito completo**: descreve funcionalidades, stack, arquitetura, fluxo principal do jogo, pré-requisitos, configuração de Spotify e Firebase, convenção de commits, processo de release e status do projeto. Tem versão em inglês (`README.en.md`).
- **`docs/` com análise arquitetural completa**, gerada a partir de `guides/prompts/PROMPT_ANALISE_ARQUITETURAL.md`:
  - `1-ARCHITECTURAL_REVIEW.md` — relatório técnico com achados identificados por ID (ex.: `ARQ-001`, `DOC-004`)
  - `2-SECURITY_REPORT.md` — achados de segurança, checklist LGPD/GDPR, supply chain
  - `3-TECH_DEBT_REGISTER.md` — débito técnico priorizado
  - `4-ACTION_PLAN.md` — plano de ação com checklist de progresso
  - `5-IMPROVEMENT_ROADMAP.md` — roadmap por fase
  - `ROADMAP_PROXIMAS_VERSOES.md` — próximas versões do produto
  - `GERAR_SHA1.md` — guia operacional (Spotify/Android signing)

## Lacunas / divergências observadas

- `lib/domain/` tem **duas pastas de exceções** (`exception/` e `exceptions/`) coexistindo — inconsistência de nomenclatura não documentada.
- O próprio README já documenta (achado `ARQ-001`) que o fluxo de reprodução dentro de `GameView` fala direto com `SpotifyService`/`SpotifyWebApi`/`ItunesSearchApi`, sem passar por repository/usecase — quebra da Clean Architecture aplicada ao resto do projeto.
- README confirma cobertura de testes ainda incompleta (falta `GameView`/players) e build iOS não configurado (só Android funcional).
- Sem `CLAUDE.md` na raiz do projeto apesar de já ter `.claude/` criado — a pasta existe mas não foi populada.
