# Prompts para Google Stitch — NFC Lab (tema Blue · Dark + Light)

> Gerados a partir de `projects/nfc/nfc-lab.html` em 2026-09-21.
> Cole um prompt de cada vez no Stitch (um por tela). Todos compartilham o mesmo bloco
> **STYLE SYSTEM** (dois disponíveis: Dark e Light) para manter consistência visual entre
> as telas.
> App: mobile, tela única (375×812, iPhone-like), status bar simulada, bottom navigation fixa.
> Cada prompt já começa com **"MOBILE APP SCREEN — native phone UI..."** para evitar que o
> Stitch renderize como janela de desktop/browser — não remova essa linha ao colar.
>
> **Dois temas:** o arquivo traz um bloco **STYLE SYSTEM — DARK** e um **STYLE SYSTEM — LIGHT**
> (ambos vêm do próprio `nfc-lab.html`, que já define os tokens `[data-theme="dark"]` e a
> raiz `:root` clara). Ao colar um prompt de tela no Stitch, troque
> `[Insert STYLE SYSTEM block above]` pelo bloco do tema que você quiser gerar naquela rodada
> — dark e light usam exatamente a mesma estrutura de layout, só as cores mudam.
>
> Telas: 0) Design System · 1) Home · 2-5) NFC (empty / scanning+result / error / write) ·
> 6) Actions · 7) History · 8) BLE · 9) Tools · 10) Backend · 11) Printer · 12) Native ·
> 13) Wi-Fi HTTP · 14) Splash screen · 15) Ícone do app.

---

## STYLE SYSTEM — DARK (padrão)

```
PLATFORM: Native Android/iOS mobile app screen. NOT a website, NOT a desktop app, NOT a browser window, NOT a landing page. Do not add a browser chrome, window title bar, desktop taskbar, or any cursor/mouse pointer. Portrait orientation only, 375x812px (iPhone-sized) viewport, content fills the entire frame edge to edge. If a device frame is shown, it must be a phone frame (rounded corners ~48px, notch/status bar at top) — never a laptop/monitor/tablet frame.

STYLE SYSTEM — "NFC Lab", dark mode, blue theme:
- Mobile app screen, 375x812px frame, rounded device corners, status bar at top (time left, signal/battery icons right).
- Typography: 'DM Sans' for UI text (headings weight 700-800, body weight 400-600), 'JetBrains Mono' for all technical/code/data content (IDs, JSON, hex, timestamps, MAC addresses). Headings are tight, letter-spacing slightly negative (-0.01 to -0.02em).
- Color palette (dark mode):
  - Background: near-black navy #050D1A
  - Surface 1 (cards): #0D1F35
  - Surface 2 (nested/inputs): #122843
  - Surface 3: #1A3355
  - Border: #2A4F7A (thin, 1px, subtle)
  - Primary (brand/CTA/active): #60AAFF (light blue)
  - Secondary (purple accent): #4A90E8
  - Tertiary (cyan accent, used for JSON numbers/BLE): #38BFFF
  - Success (green): #40E090, on success-container text: #80F0B8, container bg: #0A3A20
  - Error (red): #FF8070, on error-container text: #FFB0A8, container bg: #5A1A0A
  - Warning (amber): #FFBA40, on warning-container text: #FFD888, container bg: #3A2200
  - Info (blue): #38BFFF
  - Text primary: #D0E8FF, text muted/secondary: #7AAAD0
  - Primary gradient (used on hero cards, active status banners, active tab pills): 135deg from #1A4A8A through #0A2A5A to #0A3A6A
- Shape: large rounded corners on cards and containers (18-24px radius), pill-shaped buttons and badges/chips (fully rounded, ~50px radius), inputs with 14px radius.
- Elevation: soft dark shadows (card shadow: 0 4px 16px rgba(0,0,0,.4)), thin 1px border on every card/surface instead of heavy shadows — borders do most of the separation work, shadows are subtle.
- Buttons: primary button = full gradient fill, white text, pill-shaped, soft glow shadow in primary color; secondary/outline button = surface-1 background, 1.5px border, primary-colored text; tertiary/ghost = flat container-colored background, no border.
- Badges/chips/status pills: small pill shape, monospace uppercase text, letter-spacing wide (~0.06-0.1em), colored via a "container" background + matching foreground text (e.g. green container bg + green text for success, red container bg + red text for error).
- Icons: simple line-style / Material Symbols outlined icons, circular or rounded-square icon wells with a tinted translucent background matching the icon's semantic color.
- Bottom navigation: fixed bar, 5 items (Home, NFC, History, BLE, Tools), icon + tiny uppercase label, active item shows filled rounded pill background in primary-container color behind the icon and primary-colored icon+label; inactive items are muted gray.
- Overall tone: technical "dev console" / lab tool aesthetic — precise, data-dense, monospace labels like "// SECTION NAME" style micro-labels in muted uppercase, but with soft rounded friendly shapes (not brutalist/sharp).
```

---

## STYLE SYSTEM — LIGHT

```
PLATFORM: Native Android/iOS mobile app screen. NOT a website, NOT a desktop app, NOT a browser window, NOT a landing page. Do not add a browser chrome, window title bar, desktop taskbar, or any cursor/mouse pointer. Portrait orientation only, 375x812px (iPhone-sized) viewport, content fills the entire frame edge to edge. If a device frame is shown, it must be a phone frame (rounded corners ~48px, notch/status bar at top) — never a laptop/monitor/tablet frame.

STYLE SYSTEM — "NFC Lab", light mode, blue theme:
- Mobile app screen, 375x812px frame, rounded device corners, status bar at top (time left, signal/battery icons right, dark icons on light background).
- Typography: 'DM Sans' for UI text (headings weight 700-800, body weight 400-600), 'JetBrains Mono' for all technical/code/data content (IDs, JSON, hex, timestamps, MAC addresses). Headings are tight, letter-spacing slightly negative (-0.01 to -0.02em).
- Color palette (light mode):
  - Background: very light cool blue-white #F0F6FF
  - Surface 1 (cards): pure white #FFFFFF
  - Surface 2 (nested/inputs): #E8F1FD
  - Surface 3: #D6E8FF
  - Border: #C0D4EE (thin, 1px, subtle)
  - Primary (brand/CTA/active): #1A6FD4 (strong blue)
  - Secondary (purple accent... actually deep blue accent here): #0A52A8
  - Tertiary (cyan accent, used for JSON numbers/BLE): #0284C7
  - Success (green): #0A7A3A, on success-container text: same #0A7A3A, container bg: #CCFCE6
  - Error (red): #D4290A, on error-container text: same #D4290A, container bg: #FFE4DE
  - Warning (amber): #B45309, on warning-container text: same #B45309, container bg: #FEF3C7
  - Info (blue): #0284C7, container bg: #BAE6FD
  - Text primary: #0A1929 (near-black navy), text muted/secondary: #3D5A7A
  - Primary gradient (used on hero cards, active status banners, active tab pills): 135deg from #1A6FD4 through #0A52A8 to #0284C7
- Shape: large rounded corners on cards and containers (18-24px radius), pill-shaped buttons and badges/chips (fully rounded, ~50px radius), inputs with 14px radius.
- Elevation: soft, mostly-blue-tinted shadows on white cards (card shadow: 0 2px 8px rgba(26,111,212,.10), 0 1px 3px rgba(0,0,0,.06)), thin 1px light-blue border on every card/surface — borders + soft blue-tinted shadow do the separation work, shadows are gentle, never harsh/black.
- Buttons: primary button = full gradient fill, white text, pill-shaped, soft blue glow shadow; secondary/outline button = white surface background, 1.5px light-blue border, primary-colored text; tertiary/ghost = flat container-colored background (light blue tint), no border.
- Badges/chips/status pills: small pill shape, monospace uppercase text, letter-spacing wide (~0.06-0.1em), colored via a light pastel "container" background + matching saturated foreground text (e.g. mint-green container bg + dark green text for success, light red container bg + dark red text for error).
- Icons: simple line-style / Material Symbols outlined icons, circular or rounded-square icon wells with a light tinted pastel background matching the icon's semantic color (icon itself in the saturated version of that color).
- Bottom navigation: fixed white bar, thin top border, 5 items (Home, NFC, History, BLE, Tools), icon + tiny uppercase label, active item shows filled rounded pill background in light-blue container color behind the icon and primary-blue icon+label; inactive items are muted slate gray.
- Overall tone: same technical "dev console" / lab tool aesthetic as the dark theme, but airy and bright instead of moody — crisp white surfaces, soft blue accents, high legibility, still data-dense with monospace micro-labels like "// SECTION NAME" in muted uppercase, soft rounded friendly shapes (not brutalist/sharp).
```

---

## 0) DESIGN SYSTEM (gerar primeiro, antes das telas)

```
MOBILE APP SCREEN — native phone UI, portrait orientation, NOT a website, NOT a desktop app, NOT inside a browser window. Design a "Design System" reference screen for "NFC Lab" app — a single scrollable catalog screen documenting the app's visual language (colors, typography, components), used internally by the team as a living style guide. This is the first screen to generate, establishing the palette and components every other screen in the app must reuse exactly.

[Insert STYLE SYSTEM block above]

Layout, top to bottom:
1. Sub-header: back button, title "Design System", small pill badge on the right reading "v3.0.0".
2. Small uppercase label "Cores" (Colors) followed by a grid of color swatches (2-3 per row), each swatch a rounded square filled with the color, with a small label below showing the color's role name and hex code in monospace:
   - Background #050D1A, Surface 1 #0D1F35, Surface 2 #122843, Surface 3 #1A3355, Border #2A4F7A
   - Primary #60AAFF, Secondary #4A90E8, Tertiary #38BFFF
   - Success #40E090, Warning #FFBA40, Error #FF8070, Info #38BFFF
   - Text Primary #D0E8FF, Text Muted #7AAAD0
   Include one extra swatch showing the primary gradient (135deg, #1A4A8A → #0A2A5A → #0A3A6A) used on hero cards and status banners.
3. Small uppercase label "Tipografia" (Typography) followed by a stacked list of text style samples, each showing the sample text plus a small monospace caption naming the style:
   - "Aa Heading Bold 32px" — DM Sans Bold, large
   - "Aa Heading Bold 22px" — DM Sans Bold, medium
   - "Aa Body Regular 14px" — DM Sans Regular
   - "Aa Body Medium 13px" — DM Sans Medium, muted color
   - "Aa Label Uppercase 10px" — DM Sans SemiBold, wide letter-spacing, muted color, uppercase
   - "0xAF3B monospace 12px" — JetBrains Mono Regular, used for IDs/JSON/timestamps/hex/MAC addresses
4. Small uppercase label "Badges & Status Pills" followed by a wrapped row of small pill badges in each semantic color: "SUCESSO" (green), "FALHA" (red), "AGUARDANDO" (gray/idle), "EXECUTANDO" (amber), "INFO" (blue), "N1".."N8" level badges (blue outline pills).
5. Small uppercase label "Botões" (Buttons) followed by 3 button examples stacked or in a row: a primary gradient pill button labeled "Ação Primária", a secondary outline pill button labeled "Ação Secundária", and a small flat tertiary/ghost pill button labeled "Ação Terciária".
6. Small uppercase label "Cards & Superfícies" followed by 2-3 example card shapes side by side showing the corner-radius scale: a small card (14px radius), a medium card (18px radius), a large card (24px radius) — each just an empty rounded rectangle with the surface-1 fill, thin border, and soft shadow, labeled with its radius value below.
7. Small uppercase label "Ícones" (Icons) followed by a row of 5-6 small circular/rounded-square icon wells, each with a tinted translucent background in a different semantic color (primary, secondary, info, success, warning, error) containing a simple line icon (nfc, bluetooth, cloud, print, folder, power) — same icon-well pattern used throughout the app.

Fixed bottom navigation bar, 5 items (Home, NFC, Histórico, BLE, Ferramentas) — none active, Design System is a secondary reference screen reached from Home.
```

---

## 1) HOME

```
MOBILE APP SCREEN — native phone UI, portrait orientation, NOT a website, NOT a desktop app, NOT inside a browser window. Design the home screen for "NFC Lab", a Flutter learning/demo app that teaches NFC, BLE, backend and hardware integration through 8 progressive levels.

[Insert STYLE SYSTEM block above]

Layout, top to bottom:
1. Header row: app title "NFC Lab" (large, bold) on the left; on the right, a small circular dark-mode toggle icon button and a pill badge showing "v3.0.0" in monospace.
2. Hero card (full-width, rounded 24px, primary gradient background, two large soft translucent white circles bleeding off the top-right and bottom-right corners as decoration):
   - Small label "Em progresso" in translucent white
   - Bold white title "Em progresso: 5 de 8 níveis"
   - A progress row: left text "Progresso", right bold text "5 / 8 níveis"
   - A thin rounded progress bar (track = translucent white 20%, fill = solid white, ~62% filled)
3. Small muted uppercase label: "Ordem de implementação"
4. A 2-column grid of 8 "module cards" (rounded 24px, card surface background, thin border, small shadow), each containing:
   - Small monospace level badge top-right corner (e.g. "N1".."N8") in a rounded pill
   - A 40x40 rounded-square icon well with tinted background matching the module's accent color, containing a line icon
   - Bold title (e.g. "Base", "NFC", "BLE", "Backend", "Impressora", "Actions", "Histórico", "Nativo")
   - Two-line muted subtitle/description below the title
   Cards and their accent colors:
   - N1 Base — icon: construction/tools — primary (blue) — subtitle "Setup Flutter / Permissões"
   - N2 NFC — icon: nfc symbol — primary (blue) — subtitle "Read / Write / NDEF tags"
   - N3 BLE — icon: bluetooth — info (blue) — subtitle "Scanner BLE / Dispositivos por perto"
   - N4 Backend — icon: cloud — success (green) — subtitle "NFC + API / Supabase"
   - N5 Impressora — icon: printer — warning (amber) — subtitle "Térmica BT / Comprovante"
   - N6 Actions — icon: bolt/lightning — primary (blue) — subtitle "JSON parser / Executor"
   - N7 Histórico — icon: folder open — secondary (purple) — subtitle "Hive local / 16 eventos"
   - N8 Nativo — icon: power plug — error (red) — subtitle "Platform / Channel"
5. A row of 3 equal stat tiles (rounded cards, centered text): big bold primary-colored number on top, small muted uppercase label below — "20 / Leituras", "5 / Tag Types", "4 / Devices".
6. Fixed bottom navigation bar with 5 items: Home (active), NFC, Histórico, BLE, Ferramentas.

The Home item in the bottom nav is active/selected.
```

---

## 2) NFC — modo Ler (estado "aguardando leitura" / empty state)

```
MOBILE APP SCREEN — native phone UI, portrait orientation, NOT a website, NOT a desktop app, NOT inside a browser window. Design the "NFC" screen of "NFC Lab" app, in its default/empty read state (user opened NFC but hasn't scanned a tag yet).

[Insert STYLE SYSTEM block above]

Layout, top to bottom:
1. Sub-header row: circular back button (left), title "NFC" (bold, large), status pill badge on the right reading "PRONTO" in green (success container colors).
2. A segmented tab switcher directly below the header: rounded pill container with two tabs "Ler" (active) and "Escrever" (inactive). Active tab has a filled darker background and primary-colored bold text; inactive tab is transparent with muted text.
3. Main content area, centered empty-state card (rounded 24px, soft gradient-tinted background):
   - A circular icon well (72px) with a dashed animated-looking ring around it, containing an NFC/wifi-style concentric-arcs icon in primary color
   - Bold title: "Nenhuma leitura ainda"
   - Muted 2-line description: "Toque no botão abaixo e aproxime uma tag NFC do celular."
   - A pill-shaped primary gradient button with a small target/scan icon: "Iniciar leitura"
4. Below that, a horizontally-scrollable row of small "simulate" pill buttons (dev/debug affordance) labeled things like "Equipment", "Wi-Fi WSC", "JSON", "Text UTF-8", "HTTPS URL", "HTTP URL" — small monospace text, subtle outline style.
5. A second row of simulate pills for error/hardware states: "NFC inexistente", "NFC Off", "Novo usuário", "JSON inválido", "Tag perdida", "Não NDEF", "Tag vazia", "Timeout" — same small pill style but a few use red/error tint (the destructive/error simulation ones).
6. Fixed bottom navigation bar, 5 items (Home, NFC active, Histórico, BLE, Ferramentas).

Keep generous padding, centered empty-state illustration, and a clear visual hierarchy: the empty-state card should dominate the screen, simulate-pills are a secondary dev-tool strip below it.
```

---

## 3) NFC — modo Ler (estado "escaneando" e "tag detectada")

```
MOBILE APP SCREEN — native phone UI, portrait orientation, NOT a website, NOT a desktop app, NOT inside a browser window. Design two states of the "NFC" screen read mode for "NFC Lab" app, shown as two variants of the same screen (scanning state, and success/result state after a tag is detected).

[Insert STYLE SYSTEM block above]

Shared layout: same sub-header (back button, "NFC" title, status badge) and "Ler / Escrever" tab switcher as the base NFC screen, with "Ler" tab active.

VARIANT A — Scanning state:
- Full-width card with solid primary gradient background, rounded 24px corners, soft pulsing glow shadow.
- Centered concentric "radar ping" rings (3 expanding circles, decreasing opacity outward) around a central circle containing a scan/target icon, all in white/translucent-white over the gradient.
- Below the rings: bold white uppercase label "Aguardando tag", a row of 3 small pulsing dots, and small translucent-white hint text "Aproxime a tag NFC · Toque para cancelar".

VARIANT B — Result/success state:
- A horizontal result banner (rounded, green success-container background): circular checkmark icon on the left, "Tag detectada" bold text and "Toque para ler novamente" muted hint stacked to the right.
- Below it, a "record type" info card (rounded, tinted background matching payload type — here purple/JSON tint): small icon well on the left, stacked label "Record Type" (tiny monospace uppercase) + title "Media : application/json" (bold) + mono subtitle "NDEF · TNF 0x02 · Media", and a small pill badge on the right reading "MEDIA".
- Below that, a data card titled "Última leitura" with a green "SUCESSO" status pill in the top-right, containing a syntax-highlighted JSON block in monospace font: keys in purple, string values in blue/primary, numbers in cyan — showing content like:
  "version": 1,
  "type": "action",
  "action": "open_screen",
  "screen": "history"

Fixed bottom navigation bar, 5 items (Home, NFC active, Histórico, BLE, Ferramentas), same as other NFC screens.
```

---

## 4) NFC — modo Ler (estado de erro)

```
MOBILE APP SCREEN — native phone UI, portrait orientation, NOT a website, NOT a desktop app, NOT inside a browser window. Design the "NFC" screen read mode in its error state for "NFC Lab" app — a failed tag read.

[Insert STYLE SYSTEM block above]

Shared layout: sub-header (back button, "NFC" title, status badge) and "Ler / Escrever" tab switcher, "Ler" active.

Content, top to bottom:
1. An error banner (rounded, red error-container background, subtle "shake" implied by slight visual emphasis): on the left a circular icon well with an alert/warning-circle icon in red, next to it bold text "Falha na leitura" and a smaller monospace line below it in muted red "NfcException: TAG_LOST". On the right, a small red pill button with a retry icon and label "Tentar".
2. A "Diagnóstico" card: title row with small uppercase label "Diagnóstico" and a red "FALHA" status pill on the right. Below, a small key-value diagnostic list (monospace), each row separated by a thin bottom border: keys in muted gray, values color-coded (red for critical, amber for warning, gray for neutral) — e.g. rows like "tipo → erro de leitura", "código → TAG_LOST", "tentativas → 2/3".
3. A "Como resolver" (how to fix) card: title row with a small lightbulb icon in amber on the right. Below it, 2-3 numbered tip rows, each showing a small circular monospace number badge ("01", "02") next to a short muted explanatory sentence.
4. A full-width primary gradient pill button: "Tentar novamente".

Fixed bottom navigation bar, 5 items (Home, NFC active, Histórico, BLE, Ferramentas).
```

---

## 5) NFC — modo Escrever

```
MOBILE APP SCREEN — native phone UI, portrait orientation, NOT a website, NOT a desktop app, NOT inside a browser window. Design the "NFC" screen in "Escrever" (write) mode for "NFC Lab" app — composing and writing an NDEF payload to a tag, plus a danger-zone "erase tag" section.

[Insert STYLE SYSTEM block above]

Shared layout: sub-header (back button, "NFC" title, status badge) and "Ler / Escrever" segmented tab switcher, with "Escrever" tab now active (filled).

Content, top to bottom:
1. A "record type" preview card (rounded, tinted background matching the currently selected payload type — purple/JSON tint in this example): icon well on the left, stacked "Record Type" tiny label + "Media : application/json" bold title + "NDEF · TNF 0x02 · Media" mono subtitle, pill badge "MEDIA" on the right.
2. Small uppercase label "Tipo de payload", followed by a horizontal row of pill-shaped selectable chips: "Aa Texto", "🔗 HTTPS", "🔗 HTTP", "{ } JSON" (selected/active state — filled primary-container background, primary border and text), "📶 Wi-Fi".
3. Small uppercase label "Conteúdo", followed by a large multi-line textarea (rounded, dark input surface, monospace text, no visible border except subtle outline) pre-filled with a JSON snippet:
   {
     "version": 1,
     "type": "action",
     "action": "open_screen",
     "screen": "history"
   }
4. A button row: primary gradient pill button "Gravar Tag" (wider, ~2/3 width) and an outline pill button "Limpar" (~1/3 width).
5. A "danger zone" divider: a thin horizontal line, small uppercase red label "zona de perigo" centered, thin line continuing on both sides.
6. A danger card (rounded, red error-container tinted background): top row with a trash-can icon well, title "Limpar Tag" bold + muted subtitle "Apaga todo o conteúdo NDEF da tag", and a small red pill button "Limpar" on the far right. Below, a warning strip with a small warning icon and text: "Esta ação apaga permanentemente o conteúdo da tag e não pode ser desfeita."
7. Below that, a row of small dev "simulate" pill buttons: "Gravação OK", "Erro de gravação", "Limpeza OK", "Erro de limpeza".

Fixed bottom navigation bar, 5 items (Home, NFC active, Histórico, BLE, Ferramentas).
```

---

## 6) ACTIONS

```
MOBILE APP SCREEN — native phone UI, portrait orientation, NOT a website, NOT a desktop app, NOT inside a browser window. Design the "Actions" screen for "NFC Lab" app — a JSON payload parser and action-executor playground, showing what an NFC tag's JSON content can trigger inside the app.

[Insert STYLE SYSTEM block above]

Layout, top to bottom:
1. Sub-header: back button, title "Actions", pill badge "Nível 6" on the right.
2. A row of small dev "simulate NFC state" pills: "NFC inexistente" (error tint), "NFC Off", "NFC OK" (success tint).
3. An empty-state card (same pattern as NFC empty state): circular dashed-ring icon well with a scan icon, bold title "Nenhuma leitura ainda", muted description "Toque no botão abaixo e aproxime uma tag NFC do celular.", primary gradient pill button "Iniciar leitura". (This represents the state before a tag is scanned.)
4. [Result state, shown below/alternate] A small uppercase label "Tag lida" and a card showing syntax-highlighted JSON of the scanned tag content (same JSON color scheme as the NFC read screen: purple keys, blue strings, cyan numbers).
5. A small uppercase label "NfcPayloadParser" and a card titled "Objeto parseado" with a green "VÁLIDO" pill, containing a clean key-value list (monospace key left / colored value right, thin separators) showing parsed fields like version, type, action, screen.
6. Small uppercase label "NfcActionExecutor" followed by a vertical list of 5 "action rows" (rounded cards, icon + name + description on the left, small status pill on the right showing "—" when idle):
   - open_screen — icon: compass/explore — "Navega para uma tela do app"
   - register_event — icon: edit note — "Salva evento no histórico local"
   - api_call — icon: cloud upload — "Consulta backend com o ID da tag"
   - ble_command — icon: bluetooth — "Envia comando BLE para o ESP32"
   - print_receipt — icon: printer — "Gera e envia comprovante"
7. Small uppercase label "Fluxos completos (guia)" followed by a vertical list of 5 "flow cards" (rounded, icon well + title + description + step-count badge + play icon on the right):
   - "NFC → BLE → ESP32" (blue icon) — "Tag dispara comando BLE, ESP32 acende o LED e confirma via notify()" — badge "10 passos"
   - "NFC → Backend (Supabase)" (green icon) — "Tag consulta equipamento na API e cacheia no Hive" — badge "6 passos"
   - "NFC → Backend (offline / cache)" (purple icon) — "Supabase falha e o Repository cai pro fallback do Hive" — badge "6 passos"
   - "NFC → Impressora térmica" (amber icon) — "Busca dados, salva histórico e imprime comprovante ESC/POS" — badge "6 passos"
   - "Fluxo completo: NFC → BLE → API → Impressão" (primary icon) — "Automação multi-etapa encadeando os 3 fluxos acima" — badge "7 passos"

Fixed bottom navigation bar, 5 items (Home, NFC, Histórico, BLE, Ferramentas) — none marked active since Actions is a secondary/nested screen reached from Home.
```

---

## 7) HISTORY

```
MOBILE APP SCREEN — native phone UI, portrait orientation, NOT a website, NOT a desktop app, NOT inside a browser window. Design the "Histórico" (History) screen for "NFC Lab" app — a log of all NFC/BLE/API/print events, filterable by type.

[Insert STYLE SYSTEM block above]

Layout, top to bottom:
1. Sub-header: back button, title "Histórico", purple pill badge on the right reading "20 eventos".
2. A horizontally-scrollable row of filter pill chips: "Todos" (active/selected — filled primary background), "NFC", "BLE", "API", "Impressão", "Nativo", "Wi-Fi", "Erros" (inactive — outline style, muted text).
3. A vertical list of history entries (each row: small circular icon well on the left with a color/icon matching its category, event title + muted metadata line stacked in the middle, and on the right a small monospace timestamp plus a tiny colored status dot). Rows are separated by thin bottom borders, no card backgrounds (flat list).
   Category icon colors: NFC = primary/blue, BLE = info/blue, API = success/green, Impressão (print) = secondary/purple, Wi-Fi = tertiary/cyan, Erros = error/red.
   Status dot colors: green = success, red = failure, amber = warning.
   Include ~8-10 example rows mixing categories, e.g.:
   - NFC icon — "Tag lida: equipment" — "leg_press_01 · há 2 min" — timestamp "09:41" — green dot
   - BLE icon — "Dispositivo conectado" — "ESP32_LAB_01 · há 5 min" — timestamp "09:36" — green dot
   - API icon — "Consulta Supabase" — "GET /equipment/leg_press_01 · há 5 min" — timestamp "09:36" — green dot
   - Impressão icon — "Comprovante impresso" — "BLE_PRINTER_58 · há 8 min" — timestamp "09:33" — green dot
   - Erros icon (red) — "Falha na leitura" — "TAG_LOST · há 12 min" — timestamp "09:29" — red dot
   - Wi-Fi icon — "GET /sensor" — "192.168.0.42 · há 15 min" — timestamp "09:26" — green dot
   - NFC icon — "Tag gravada: JSON" — "há 20 min" — timestamp "09:21" — green dot
   - BLE icon — "Comando enviado: LED ON" — "ESP32_LAB_01 · há 22 min" — timestamp "09:19" — amber dot

Fixed bottom navigation bar, 5 items (Home, NFC, Histórico active, BLE, Ferramentas).
```

---

## 8) BLE

```
MOBILE APP SCREEN — native phone UI, portrait orientation, NOT a website, NOT a desktop app, NOT inside a browser window. Design the "Bluetooth" screen for "NFC Lab" app — scanning for and listing nearby BLE devices (ESP32 boards), including hardware-unavailable and empty states.

[Insert STYLE SYSTEM block above]

Layout, top to bottom:
1. Sub-header: back button, title "Bluetooth", blue pill badge on the right reading "SCANNING".
2. Main content — show the "results found" state:
   - A header banner card (full-width, rounded 24px, primary gradient background): small circular translucent icon well with a bluetooth icon on the left, stacked text "Busca concluída" (bold white) + "4 dispositivos encontrados" (translucent white, smaller) in the middle, and a translucent-white pill button "Buscar" on the right.
   - Below it, a vertical list of device cards (rounded, surface background, thin border, small shadow), each containing: a circular icon well with a bluetooth icon (tinted primary), device name in bold monospace-ish style (e.g. "ESP32_LAB_01"), a muted small MAC-address line below in monospace (e.g. "24:6F:28:AA:BB:01"), a small pill badge underneath showing device type (e.g. "ESP32"), and on the right side a signal-strength indicator (4 small vertical bars of increasing height, colored green/amber/red depending on strength) plus a signal quality label like "-45 dBm" in a color matching strength. One device card should show a "connected" state variant: filled solid primary background instead of outline, white text throughout.
   Include ~4 example devices with varying signal strength and one already connected.
3. Below the device list (as alternate/secondary states to also depict faintly or as a note): an "unavailable" empty state (grayed circular icon with a crossed-out bluetooth icon, title "Bluetooth não disponível", description, a code-style status line "FlutterBluePlus.isSupported → false", and small outline chips "SEM CHIP BLE" / "SCAN BLOQUEADO" / "CONEXÃO BLOQUEADA") — can be a secondary panel or omitted if only one state fits, prioritize the main scanning/found state above.

Fixed bottom navigation bar, 5 items (Home, NFC, Histórico, BLE active, Ferramentas).
```

---

## 9) TOOLS

```
MOBILE APP SCREEN — native phone UI, portrait orientation, NOT a website, NOT a desktop app, NOT inside a browser window. Design the "Ferramentas" (Tools) screen for "NFC Lab" app — a menu linking to secondary feature screens (Backend, Printer, Native, Wi-Fi) plus an appearance/theme picker.

[Insert STYLE SYSTEM block above]

Layout, top to bottom:
1. Sub-header: back button, title "Ferramentas", pill badge on the right reading "Nív 4, 5, 8".
2. Small uppercase label "Nível 4 — backend" followed by a full-width tool row card (rounded, icon well with cloud icon tinted green, title "NFC + Backend" bold + muted description "Tag com ID → consulta Supabase → exibe dados reais", small green pill badge "N4" on the right).
3. Small uppercase label "Nível 5 — impressora" followed by a similar tool row card (amber-tinted print icon, title "Impressora Térmica", description "NFC lida → gera comprovante → envia via Bluetooth", amber pill badge "N5").
4. Small uppercase label "Nível 8 — nativo" followed by a tool row card (purple-tinted power-plug icon, title "Platform Channel", description "Dart → MethodChannel → Android Kotlin → retorno nativo", purple pill badge "N8").
5. Small uppercase label "Parte 2B — alternativa ao BLE" followed by a tool row card (cyan-tinted wifi icon, title "Wi-Fi HTTP", description "ESP32 como servidor REST na rede local, sem BLE", cyan/tertiary pill badge "HTTP").
6. Small uppercase label "Aparência" followed by a wrapped row of 6 small "theme swatch" pill buttons, each showing a small colored circle dot + short label: "Blue" (selected/active — highlighted border and tinted background), "X-System", "Capri", "Material", "Neo-Brutalism", "Glass".

Fixed bottom navigation bar, 5 items (Home, NFC, Histórico, BLE, Ferramentas active).
```

---

## 10) BACKEND

```
MOBILE APP SCREEN — native phone UI, portrait orientation, NOT a website, NOT a desktop app, NOT inside a browser window. Design the "Backend" screen for "NFC Lab" app — showing an NFC tag lookup against a Supabase backend, with a connection status banner and a step-by-step technical pipeline diagram.

[Insert STYLE SYSTEM block above]

Layout, top to bottom:
1. Sub-header: back button, title "Backend", green pill badge on the right reading "Nível 4".
2. A connection status banner (full-width, rounded 24px, primary gradient background): small translucent circular icon well with a "cloud-connected" icon on the left, stacked white text "Supabase conectado" (bold) + "xyzabc.supabase.co/rest/v1" (translucent white, smaller monospace) in the middle, and a translucent-white pill on the right showing latency "42ms".
3. A row of small state-toggle pills below the banner: "Conectado" (active/selected), "Lento", "Erro", "Conectando" — small outline pills, monospace uppercase text.
4. Small uppercase label "Fluxo técnico" followed by a connected vertical step list (steps joined into one continuous rounded card block, each step separated by thin border): 5 rows, each with a circular numbered badge on the left (1-5), a step name in the middle ("Tag NFC lida", "Extrair ID", "Consultar API", "Exibir dados", "Salvar histórico"), and a small status pill on the right reading "AGUARDANDO" (muted/idle style) for all steps in this default state.
5. A response card titled "Resposta backend" with an idle "—" pill badge, containing italic muted placeholder text: "Nenhuma consulta ainda. Toque em 'Simular Leitura NFC' ou leia uma tag de equipamento no Nível 2."
6. A button row: primary gradient pill button "Simular Leitura NFC" and an outline pill button "Offline".

Fixed bottom navigation bar, 5 items (Home, NFC, Histórico, BLE, Ferramentas) — none active, Backend is reached via Tools.
```

---

## 11) PRINTER

```
MOBILE APP SCREEN — native phone UI, portrait orientation, NOT a website, NOT a desktop app, NOT inside a browser window. Design the "Impressora" (Printer) screen for "NFC Lab" app — connecting to a Bluetooth thermal printer and previewing/printing an NFC-triggered receipt.

[Insert STYLE SYSTEM block above]

Layout, top to bottom:
1. Sub-header: back button, title "Impressora", amber pill badge on the right reading "Nível 5".
2. A printer status banner (full-width, rounded 24px, primary gradient background): translucent circular icon well with a printer icon on the left, stacked white text "BLE_PRINTER_58" (bold) + "12:34:56:78:9A:BC — conectada" (translucent white, smaller monospace) in the middle, and a small green status dot on the right indicating connected.
3. A row of small state-toggle pills below the banner: "Conectada" (active/selected), "Bateria baixa", "Imprimindo", "Desconectada".
4. Small uppercase label "Pré-visualização" followed by a realistic thermal-receipt mockup: a torn/perforated edge strip at the top (small semi-circle notches suggesting perforated paper), then a light/cream colored receipt body block with monospace black/dark text, center-aligned:
   - Bold header "NFC LAB SYSTEM"
   - Small gray subtext "github.com/nfc-lab"
   - A dashed horizontal divider
   - Key-value rows (label left, value right, monospace): "DATA — 07/05/2026", "HORA — 09:41:00", "TIPO — equipment", "ID — leg_press_01"
   - Another dashed divider
   - More key-value rows: "EQUIPAMENTO — Leg Press", "CARGA ATUAL — 80 kg", "PRÓXIMA — 85 kg"
   - Another dashed divider
   - Bold centered "RESULTADO: SUCESSO"
   - Small centered "Obrigado!"
   - A matching torn/perforated edge strip at the bottom (mirrored)
   This receipt block should visually contrast against the dark app background — it reads as a distinct "paper" surface (light background) floating inside the dark UI.
5. A button row: primary gradient pill button "Imprimir" and an outline pill button "PDF".

Fixed bottom navigation bar, 5 items (Home, NFC, Histórico, BLE, Ferramentas) — none active, Printer is reached via Tools.
```

---

## 12) NATIVE (Platform Channel)

```
MOBILE APP SCREEN — native phone UI, portrait orientation, NOT a website, NOT a desktop app, NOT inside a browser window. Design the "Channel" screen for "NFC Lab" app — a technical/educational screen showing how Flutter/Dart communicates with native Android code via a MethodChannel, ending with a live native result (battery level).

[Insert STYLE SYSTEM block above]

Layout, top to bottom:
1. Sub-header: back button, title "Channel", purple pill badge on the right reading "Nível 8".
2. Small uppercase label "Arquitetura" followed by an architecture diagram card (rounded, surface background): three stacked horizontal "layer" rows, each a rounded rectangle containing a small icon (tinted per layer) + layer name + a small pill tag describing its role:
   - Layer 1: target/crosshair icon (primary/blue) — "Flutter / Dart" — tag "UI + Lógica"
   - A small centered vertical connector between rows labeled "↕ MethodChannel" (muted small text)
   - Layer 2: power-plug icon (secondary/purple) — "Android Kotlin" — tag "SDK Nativo"
   - A small centered connector "↕" (muted)
   - Layer 3: smartphone icon (info/blue) — "Sistema Android" — tag "API OS"
3. Small uppercase label "Código Dart" followed by a code-block card: a header bar with a filename "native_device_service.dart" (monospace) on the left and a small "COPIAR" (copy) pill button on the right, then a syntax-highlighted Dart code snippet below (dark code background, keywords in primary blue, types in purple, strings in cyan/teal) showing a MethodChannel invocation to get battery level.
4. Small uppercase label "Resultado nativo" followed by a result banner (full-width, rounded 24px, primary gradient background): on the left, stacked small label "BATERIA" (translucent white, uppercase, letter-spaced) + smaller muted subtext "BatteryManager → getBatteryLevel" (monospace); on the right, a very large bold white percentage value "87%".
5. A button row: primary gradient pill button "Chamar Channel" and an outline pill button "+ SDK".

Fixed bottom navigation bar, 5 items (Home, NFC, Histórico, BLE, Ferramentas) — none active, Native is reached via Tools.
```

---

## 13) WI-FI HTTP

```
MOBILE APP SCREEN — native phone UI, portrait orientation, NOT a website, NOT a desktop app, NOT inside a browser window. Design the "Wi-Fi HTTP" screen for "NFC Lab" app — controlling an ESP32 board over local Wi-Fi via plain REST endpoints (no BLE), as an alternative integration path.

[Insert STYLE SYSTEM block above]

Layout, top to bottom:
1. Sub-header: back button, title "Wi-Fi HTTP", small pill badge on the right (tertiary/cyan tint) reading "Parte 2B".
2. A connection status banner (full-width, rounded 24px, primary gradient background): translucent circular icon well with a wifi icon on the left, stacked white text "ESP32 conectado (Station)" (bold) + "http://192.168.0.42" (translucent white, smaller monospace) in the middle, translucent-white pill on the right showing latency "8ms".
3. A row of small state-toggle pills: "Conectado" (active/selected), "Lento", "Erro", "Conectando".
4. A muted note/info box (rounded, subtle background, small body text) explaining: the phone talks directly to the ESP32 over local Wi-Fi network, no BLE and no external server involved — mentions it must be on the same 2.4GHz network, with a couple of inline monospace code terms.
5. Small uppercase label "Endpoints" followed by a vertical list of 3 "action rows" (rounded cards, icon + name + description on the left, idle "—" status pill on the right):
   - lightbulb icon — "GET /led/on" — "Acende o LED do ESP32"
   - lightbulb-outline icon — "GET /led/off" — "Apaga o LED do ESP32"
   - sensors icon — "GET /sensor" — "Lê o valor simulado do sensor"
6. A response card titled "Resposta HTTP" with an idle "—" pill badge, containing placeholder JSON-style monospace text: "status": "aguardando requisição...".

Fixed bottom navigation bar, 5 items (Home, NFC, Histórico, BLE, Ferramentas) — none active, Wi-Fi HTTP is reached via Tools.
```

---

## 14) SPLASH SCREEN

```
MOBILE APP SCREEN — native phone UI, portrait orientation, NOT a website, NOT a desktop app, NOT inside a browser window. Design the splash/launch screen for "NFC Lab", a Flutter learning/demo app about NFC, BLE and hardware integration.

STYLE SYSTEM — "NFC Lab", dark mode, blue theme:
- Full-bleed 375x812px phone screen, no status bar, no navigation bar, no visible chrome of any kind — just the splash content centered on the background.
- Background: solid near-black navy #050D1A, optionally with a very subtle soft radial glow of the primary blue (#1A4A8A, low opacity) behind the logo, fading into the dark background — no busy patterns, no gradients elsewhere.
- Typography: 'DM Sans', bold/extrabold weight for the wordmark.
- Primary brand color: #60AAFF (light blue). Primary gradient (135deg, #1A4A8A → #0A2A5A → #0A3A6A) may be used inside the icon mark.

Content, centered vertically and horizontally:
1. An app icon/mark: a rounded-square (superellipse, ~28% corner radius) tile, filled with the primary gradient, containing a simple white/light-blue line icon that reads as an NFC signal — concentric radiating arcs (like a wifi/NFC broadcast symbol) coming from a small solid dot, centered inside the tile. Icon tile size roughly 96x96px.
2. Below the icon, the wordmark "NFC Lab" in bold white DM Sans, medium-large size (~28-32px).
3. Below the wordmark, a small muted subtitle in regular weight, smaller size, text-muted blue-gray color: "NFC · BLE · Hardware Lab".
4. Near the bottom of the screen (not centered — anchored ~80px from bottom edge), a minimal loading indicator: either a thin horizontal progress bar (rounded, track in translucent white/blue 15%, fill in primary blue, indeterminate/partial fill) or 3 small pulsing dots in primary blue, small and unobtrusive.
5. Optionally, small muted monospace version text at the very bottom edge: "v3.0.0".

Keep it minimal, calm and centered — no cards, no buttons, no navigation, no lists. This is a pure branding/loading moment, high contrast (bright icon+wordmark against near-black background), nothing else on screen.
```

---

## 15) ÍCONE DO APP

```
APP ICON — a single square app icon asset (not a screen, not a phone frame, not a UI mockup), for "NFC Lab", a Flutter learning/demo app about NFC, BLE and hardware integration. Deliver as one clean icon composition on a solid square canvas (1024x1024), following the modern rounded-square adaptive-icon convention (the platform will apply corner masking, so keep the important content within the safe center ~66% zone).

STYLE SYSTEM — "NFC Lab", dark mode, blue theme:
- Background fill: the primary gradient, 135deg, from deep navy-blue #1A4A8A through #0A2A5A to #0A3A6A — smooth diagonal gradient filling the entire square, no background pattern, no noise, no texture.
- Foreground mark: a single simple, bold, geometric line-art symbol representing NFC — concentric radiating arcs/waves (2-3 arcs) emanating from a small solid dot or rounded square at the center-bottom-left of the arcs, like a stylized "signal broadcast" or NFC contactless icon. Rendered in clean white or very light blue (#D0E8FF), medium-thick uniform stroke weight, perfectly centered, generous padding around it (icon occupies roughly the center 55-60% of the canvas).
- No text, no letters, no wordmark, no additional decoration — icon mark only.
- Style: flat, modern, minimal, geometric — not skeuomorphic, not photorealistic, no drop shadows or bevels on the mark itself (the mark is flat white/light-blue on the gradient).
- Overall feel should match a professional dev-tool / tech product icon: clean, high-contrast, instantly legible at small sizes (as it will be shown at 48px on a home screen).

Output: single square icon image, centered composition, gradient background edge-to-edge, no visible phone frame, no browser, no mockup device around it — just the icon itself.
```
