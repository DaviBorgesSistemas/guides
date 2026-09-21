# DeviceHub — Avaliação de Projeto

> Gerado por `/avaliar-projeto` em 2026-09-21.

## Stack

- **Linguagem/Framework:** Flutter (Dart), SDK `^3.9.2`.
- **Gerenciador de pacotes:** pub (pubspec.yaml / pubspec.lock).
- **Dependências principais:**
  - `flutter_blue_plus` — BLE (nível 5 do roadmap, ainda não implementado).
  - `hive` + `hive_flutter` — persistência local (histórico, nível 4, ainda não implementado).
  - `permission_handler` — permissões de sistema.
  - `go_router` — está declarado no pubspec, mas o app ainda navega via `Navigator.push`/`MaterialPageRoute` direto (não há uso de `go_router` no código encontrado).
  - `flutter_svg` — ícones SVG customizados em `assets/icons/`.
  - `get_it` — declarado, mas não há uso de service locator identificado no código.
  - `nfc_manager` + `nfc_manager_ndef` — leitura/escrita de tags NFC (nível 2, implementado).
  - `flutter_lints` (dev) — lint padrão do Flutter, sem regras customizadas.
- Nenhum backend/API integrada ainda (nível 6 "Backend/Supabase" é roadmap futuro).

## Estrutura

Organização por **feature/domínio** (não por tipo):

```
lib/
  core/
    permissions/       → permission_service.dart
    resources/          → app.dart (MyApp/tema), color_manager.dart (design tokens)
  features/
    home/
      home_page.dart
      widgets/           → header, button_tile, list_button, counter_widget, implementation_progress
    nfc/
      data/               → nfc_service.dart, wifi_nfc_data.dart
      domain/             → nfc_action.dart, nfc_tag_model.dart
      domain/entities/
      presentation/       → nfc_controller.dart, nfc_playground_page.dart
        widget/            → button_scan, nfc_mode_switch, read_nfc_widget, write_nfc_widget, type_payload_option
    widgets/               → device_hub_toast.dart (componente global)
  main.dart
```

A feature `nfc` já segue um recorte por camadas (`data` / `domain` / `presentation`), enquanto `home` é mais simples (só `widgets/`). Não há uma camada `domain`/`data` na home ainda, o que é esperado dado que ela é puramente de navegação/roadmap.

## Convenções observadas

- **Nomenclatura de arquivos:** `snake_case.dart` (padrão Dart/Flutter).
- **Nomenclatura de classes:** `PascalCase`, um widget público por arquivo.
- **Widgets:** majoritariamente `StatelessWidget`; estado mutável concentrado em controllers (`NfcController extends ChangeNotifier`, usado com `AnimatedBuilder`) ou em `StatefulWidget` pontual (`HomePage`, `NfcPlaygroundPage`).
- **Design tokens centralizados:** toda cor do app passa por `ColorManager` (`lib/core/resources/color_manager.dart`), organizada em camadas comentadas (Background → Surface → Border → Brand → Semantic → Text → Feature → Alpha). Não há uso de `Theme.of(context).colorScheme` — o tema é montado manualmente em `app.dart` só com `scaffoldBackgroundColor` e `appBarTheme`.
- **Tom visual:** dark-mode only, estética "dev console / cyberpunk terminal" — comentários tipo `// roadmap de implementação`, `// ÚLTIMA LEITURA` usados como labels de UI, tipografia monoespaçada para código/dados, cantos arredondados (8–16px), bordas finas (0.5–1px) semitransparentes, badges outline.
- **Paleta:** fundo quase preto azulado (`#07080D`), ciano primário (`#00E5C8`), roxo secundário (`#7B5CF0`), azul info (`#3B82F6`), âmbar warning (`#F59E0B`), verde success (`#22C55E`), vermelho error (`#EF4444`). Cada "feature" (NFC, Histórico, BLE, Backend, Impressora, Nativo) tem uma cor fixa associada.
- **Ícones:** SVGs próprios em `assets/icons/`, tintados via `ColorFilter`/`colorFilter` para branco, dentro de containers circulares/arredondados com fundo em alpha da cor da feature.
- **Toast/feedback:** componente próprio `DeviceHubToast` (overlay customizado, não `SnackBar` padrão) — exceto no fluxo de escrita NFC bem-sucedida, que usa `SnackBar` diretamente (inconsistência menor).
- **Linter:** `flutter_lints` padrão (via `analysis_options.yaml`), sem regras extras habilitadas ou desabilitadas.

## Documentação existente

- `README.md`: é o boilerplate padrão gerado pelo `flutter create`, sem informação específica do projeto.
- `.claude/` existe na raiz do projeto mas está **vazio** (sem agents, sem skills, sem CLAUDE.md prévio).
- Não há pasta `docs/` nem documentação de arquitetura/produto.
- O nome interno do app (em `MaterialApp.title`) é **"Nexus Core"**, embora o pacote/projeto se chame `devicehub` e a AppBar da home mostre o título **"NFC LAB"**. Três nomes diferentes convivendo (`devicehub`, `Nexus Core`, `NFC LAB`) — vale checar com o time qual é o nome "oficial" do produto.

## Lacunas / divergências

- Não havia `CLAUDE.md` prévio na raiz do projeto — nada a comparar/divergir.
- `go_router` e `get_it` estão como dependências no `pubspec.yaml` mas não têm uso identificado no código atual — provavelmente planejados para os próximos níveis do roadmap (navegação com rotas nomeadas e DI, respectivamente) e ainda não adotados.
- O roadmap de 8 níveis é hardcoded em `HomePage` (`nivelAtual = 2`, `totalNiveis = 8`) — hoje só os níveis 1 (setup) e 2 (NFC read/write) estão realmente navegáveis; níveis 3–8 são tiles inativos (`active: false` implícito) sem `onTap`.
- Feedback de sucesso na escrita NFC usa `SnackBar` do Material padrão, destoando do padrão de `DeviceHubToast` usado no resto do app (ex.: nível 1 na home).
