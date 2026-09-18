> Gerado por `/avaliar-projeto` em 2026-09-18.

# DeviceHub (NFC Lab) — Diagnóstico do projeto

## Stack

- **Linguagem/Framework:** Dart / Flutter (SDK `^3.9.2`).
- **Gerenciador de pacotes:** `pub` (via `pubspec.yaml`/`pubspec.lock`).
- **Dependências principais (declaradas):**
  - `nfc_manager` + `nfc_manager_ndef` — leitura/escrita de tags NDEF (em uso)
  - `flutter_blue_plus` — BLE (declarada, **não usada em código ainda**)
  - `hive` + `hive_flutter` — persistência local (declaradas, **não usadas em código ainda**)
  - `go_router` — navegação (declarada, **não usada** — app usa `Navigator.push` direto)
  - `get_it` — DI (declarada, **não usada** — nenhum service locator configurado)
  - `permission_handler` — permissões (em uso, `PermissionService`)
  - `flutter_svg` — ícones dos módulos da home
- **Dev dependencies:** `flutter_lints` (default, sem regras extras habilitadas).
- Sem testes (`test/` não existe no projeto).

## Estrutura

```
lib/
├── core/
│   ├── permissions/   # PermissionService (bluetooth, storage)
│   └── resources/     # app.dart (MyApp), color_manager.dart
├── features/
│   ├── home/
│   │   ├── home_page.dart
│   │   └── widgets/   # button_tile, counter_widget, header, implementation_progress, list_button
│   ├── nfc/
│   │   ├── data/          # nfc_service.dart, wifi_nfc_data.dart
│   │   ├── domain/         # entities/nfc_action.dart, nfc_tag_model.dart
│   │   └── presentation/   # nfc_controller.dart, nfc_playground_page.dart, widget/
│   └── widgets/        # device_hub_toast.dart (compartilhado, fora de core/)
└── main.dart
```

Organização por feature (`home`, `nfc`) com camadas `data/domain/presentation` dentro de cada uma — mesmo padrão do GymTag/Beatspan, mas só a feature `nfc` está com as três camadas povoadas; `home` é só presentation.

## Convenções observadas

- Nomes de arquivo em `snake_case.dart`.
- Widgets compartilhados fora de `core/` (`lib/features/widgets/device_hub_toast.dart`) — inconsistente com a intenção de `core/` centralizar o que é transversal (mistura com o padrão descrito nos docs de arquitetura do projeto, que propõem `core/design_system/widgets/`).
- `NfcController` usa `ChangeNotifier` (não o padrão `ValueNotifier<Estado>` que os próprios docs do projeto, em `nivel4-backend.md`, descrevem como já adotado no BLE/NFC — ver Lacunas).
- Um enum de estado por controller (`NFCStatus`), com getters derivados (`statusText`, `badgeColor`) mapeando o enum via `switch` — padrão único de estado ainda, dado que só uma feature tem controller implementado.
- Linter: apenas `flutter_lints` default — regras extras do template estão comentadas, não habilitadas (diferente do Beatspan, que já customizou `analysis_options.yaml`).
- Commits em português, curtos, sem padrão de tipo (`gravar`, `ajustes`, `teste leitura`, `nivel2`) — não segue Conventional Commits.

## Documentação existente

- **Sem `CLAUDE.md` na raiz do projeto.**
- **Sem `.claude/`** (nem `agents/` nem `skills/`) no repositório do DeviceHub.
- **README.md é o boilerplate padrão do `flutter create`** — nunca foi customizado com descrição do projeto, stack ou como rodar.
- Documentação de arquitetura e produto existe, mas **fora deste repositório**, em `guides/projects/nfc/` (outro repo, o de guides):
  - `arquitetura_flutter_nfc_lab.md` — design system tokenizado completo (temas, cores, tipografia, componentes reutilizáveis) proposto para o projeto, ainda não aplicado ao código atual
  - `ESP32_Flutter_NFC_Guia_Completo.md` — guia técnico dos 8 níveis de funcionalidade planejados
  - `nivel4-backend.md` — detalha o fluxo Nível 2 (NFC) → Nível 4 (Backend/Supabase), inclusive citando arquivos e linhas específicas do código deste projeto
  - `x-system-design-system.html` / `x-system-storybook.html` — protótipos visuais do design system "X-System"

## Lacunas / divergências observadas

- **Progresso real: Nível 2 de 8** (`nivelAtual = 2` em `home_page.dart`) — só leitura/escrita de tags NFC (texto, URL, JSON, Wi-Fi) está implementada. Níveis 3-8 (Actions/JSON parser, Histórico, BLE, Backend, Impressora, Nativo) existem só como botões na home, a maioria sem `onTap`.
- **Dependências declaradas e não usadas:** `flutter_blue_plus`, `hive`/`hive_flutter`, `go_router`, `get_it` estão no `pubspec.yaml` mas não aparecem em nenhum import de `lib/` — sinal de que foram adicionadas antecipando os próximos níveis, não que já suportam algo.
- **Divergência entre docs e código:** os documentos de arquitetura (no repo `guides`) descrevem um design system tokenizado (`AppColors`, `AppSpacing`, `AppRadius`, `ThemeExtension`) e uma estrutura de pastas mais rica (`core/design_system/theme`, `core/design_system/widgets`) que **ainda não existe no código real** — hoje o app usa um `ColorManager` simples em `core/resources/`.
- **Inconsistência de formato de payload da tag NFC não resolvida** (apontada no próprio `nivel4-backend.md`): duas seções do guia propõem formatos diferentes para o Nível 4 (`type: "equipment"` vs. `type: "action", action: "api_call"`), e o guia reconhece explicitamente que essa decisão ainda não foi tomada.
- Sem testes automatizados.
- README nunca foi escrito — está no estado padrão gerado pelo `flutter create`.
- Commits não seguem convenção formal (diferente do Beatspan, que já adota Conventional Commits com verificação em CI).
