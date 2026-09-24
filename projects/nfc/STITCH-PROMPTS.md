# Stitch Prompts — NFC Lab (todas as telas)

Prompts em inglês, prontos para colar no Google Stitch, gerados a partir do protótipo
`nfc-lab.html` e da arquitetura em `arquitetura_flutter_nfc_lab.md`.

Estilo aplicado em todos: paleta **Royal Blue Glass** do próprio protótipo (primária
Royal Blue `#4169E1`, glassmorphism, DM Sans + JetBrains Mono) combinada com a
clareza/densidade de composição das imagens em `.claude/estilo-referencia/`
(cards bem definidos, respiro generoso, hierarquia de dados tipo fintech).

Cobre as 14 telas de produto do protótipo. A tela interna "Design System" (documentação
de referência, não uma tela do app) foi deixada de fora.

---

## 1. Home (Dashboard de níveis)

```
Design a mobile app home screen for "NFC Lab", a Flutter developer-testing lab app for NFC/BLE/IoT features (paired with an ESP32).

STYLE DIRECTION (apply to every element):
- Primary color Royal Blue (#4169E1), with a secondary indigo-violet (#6C63FF) and a cyan accent (#17B2E8) used sparingly for gradients and small icon tints.
- Background is a very light blue-lavender (#EEF1FC) with soft, large, low-opacity radial color blobs (blue, violet, cyan) blurred behind the content for depth — never busy, always airy.
- Cards are glassmorphic: semi-transparent white (~50-70% opacity), soft frosted blur, a hairline light border, and a soft diffused blue-tinted shadow. Corner radius is generously rounded (18-24px on cards, fully pill-shaped on buttons and chips).
- Typography: a clean modern geometric sans-serif for all UI text and headings (bold, tight letter-spacing on large titles); a monospace font reserved only for technical labels, badges, status chips, IDs and version numbers.
- Borrow the layout discipline and clarity of premium fintech dashboard apps: generous whitespace, a clear top-to-bottom hierarchy (identity → key stats → primary content), soft drop shadows instead of hard borders, rounded stat tiles with a big bold number and a small uppercase mono label underneath, and a consistent 2-column card grid.
- Icons are simple filled/outlined material-style icons, tinted to match each item's accent color inside a soft rounded icon chip.
- Overall tone: technical but approachable, calm, "engineering lab meets premium consumer app."

SCREEN CONTENT:
- Top header row: app title "NFC Lab" (large bold) on the left, small pill badge "v3.0.0" on the right (mono font, blue background).
- Below the header, a row of 3 compact stat tiles side by side: "20 / LEITURAS", "5 / TAG TYPES", "4 / DEVICES" — big bold number on top, small uppercase gray mono label below.
- Small uppercase section label: "ORDEM DE IMPLEMENTAÇÃO".
- A 2-column grid of 8 tappable module cards, each with: a small colored level badge in the top-right corner (N1 through N8), a rounded icon chip with a tinted icon, a bold title, and a 2-line gray subtitle. Cards:
  1. N1 — NFC icon — "NFC" — "Read / Write NDEF tags" (blue accent)
  2. N2 — Bluetooth icon — "BLE" — "Scanner BLE / Dispositivos por perto" (cyan/info accent)
  3. N3 — Cloud icon — "Backend" — "NFC + API / Supabase" (green/success accent)
  4. N4 — Printer icon — "Impressora" — "Térmica BT / Comprovante" (amber/warning accent)
  5. N5 — Bolt icon — "Actions" — "JSON parser / Executor" (blue accent)
  6. N6 — Folder icon — "Histórico" — "Hive local / 16 eventos" (violet/secondary accent)
  7. N7 — Power icon — "Nativo" — "Platform Channel" (red/error accent)
  8. N8 — Sensors icon — "Sensores" — "Acelerômetro e mais sensores" (teal/tertiary accent)
- A bottom navigation bar with 4-5 icon tabs (Home active/highlighted, plus icons for a scan action, history, and tools).

Portrait mobile screen, 375x812.
```

---

## 2. NFC — Ler/Escrever (Nível 1)

```
Design a mobile screen for "NFC Lab" — the core NFC read/write screen (Level 1 of a Flutter developer-testing lab app).

STYLE DIRECTION: Royal Blue Glass — primary Royal Blue #4169E1 with violet #6C63FF and cyan #17B2E8 gradient accents, very light blue-lavender background (#EEF1FC) with soft blurred color blobs behind content, glassmorphic frosted cards with soft blue shadows and generous rounded corners (18-24px), pill-shaped buttons and chips. Clean geometric sans-serif for UI text, monospace only for technical values/status/JSON. Layout should feel as clear and uncluttered as a premium fintech app: one focal action per screen state, strong visual hierarchy, soft shadows over hard borders.

SCREEN CONTENT:
- Sub-header: back arrow, title "NFC", small status pill badge top-right reading "PRONTO" (blue).
- A segmented pill toggle below the header with two tabs: "Ler" (active) and "Escrever".
- Main focal area, showing the active "waiting to scan" state: a large rounded card filled with the blue gradient, containing a pulsing circular scan target with concentric ripple rings, an NFC icon at the center, the label "AGUARDANDO TAG" in uppercase, three animated loading dots, and a hint line "Aproxime a tag NFC · Toque para cancelar".
- Below it, alternate/secondary states to depict as smaller reference cards further down the mock (or as annotated variants):
  - Success state: a green success-tinted result row with a checkmark icon, "Tag detectada" title and "Toque para ler novamente" subtext, followed by a "record type" info card (icon + "Media : application/json" + mono mime tag + "MEDIA" badge) and a card showing a pretty-printed JSON payload with syntax-highlighted keys/strings/numbers and a green "SUCESSO" status chip.
  - Error state: a red-tinted error bar with error icon, "Falha na leitura" title, mono error code "NfcException: TAG_LOST", and a small "Tentar" retry pill button.
- Design this as a single cohesive screen prioritizing the scanning state as the hero, with the result/error states shown as supporting variant cards beneath.

Portrait mobile screen, 375x812.
```

---

## 3. Actions (Nível 5 — executor de JSON)

```
Design a mobile screen for "NFC Lab" — the "Actions" screen (Level 5): a JSON action parser/executor triggered by NFC tags, for a Flutter developer-testing lab app.

STYLE DIRECTION: Royal Blue Glass — primary Royal Blue #4169E1, violet #6C63FF, cyan #17B2E8 accents, light lavender-blue background with soft blurred color blobs, glassmorphic frosted cards, soft blue shadows, generously rounded corners, pill buttons/chips/badges. Clean sans-serif UI type, monospace for JSON, IDs, technical fields and status chips. Favor the clean data-dense but airy card layout of premium fintech/dev-tool apps — each data block in its own card with a small uppercase label above it.

SCREEN CONTENT:
- Sub-header: back arrow, title "Actions", pill badge "Nível 5".
- A small row of outlined pill toggle buttons to simulate NFC hardware state: "NFC inexistente" (red outline), "NFC Off", "NFC OK" (green outline, active).
- A card showing the last-scanned NDEF content: label "Tag lida" above a card titled "Conteúdo NDEF" containing syntax-highlighted JSON (version, type: "action", action: "open_screen", screen: "history").
- Below it, a card titled "NfcPayloadParser" with a "VÁLIDO" green status chip, listing parsed key/value rows (version, type, action, screen) each in mono font with the key in gray and the value in blue/teal.
- A section labeled "NfcActionExecutor" with a vertical list of 5 tappable action rows, each with a left icon, a bold action name in mono/code style (open_screen, register_event, api_call, ble_command, print_receipt), a small gray description line, and a neutral "—" idle status chip on the right (indicating not yet triggered).
- A section labeled "Fluxos completos (guia)" with a vertical list of 5 flow cards, each with a colored icon chip, a bold flow name (e.g. "NFC → BLE → ESP32", "NFC → Backend (Supabase)", "NFC → Impressora térmica", "Fluxo completo: NFC → BLE → API → Impressão"), a short gray description, a step-count badge (e.g. "10 passos"), and a play icon on the right.
- Two full-width action buttons near top of result area: an outlined "Nova leitura" button and, further down, a primary gradient "Escanear tag" button plus a tonal "Simular próxima tag" button.

Portrait mobile screen, 375x812.
```

---

## 4. Histórico (Nível 6)

```
Design a mobile screen for "NFC Lab" — the "Histórico" (event history) screen (Level 6) of a Flutter developer-testing lab app, backed by local Hive storage.

STYLE DIRECTION: Royal Blue Glass palette (#4169E1 primary, #6C63FF secondary, #17B2E8 tertiary), light lavender background with soft blurred color blobs, glassmorphic cards, soft blue shadows, rounded corners, pill chips/buttons. Clean sans-serif for text, monospace for timestamps/IDs. Borrow the clean transaction-list style of finance apps: a horizontally scrollable filter chip row up top, then a clean vertical list of history rows with a leading colored icon circle, bold title, gray metadata line, and right-aligned timestamp + status dot.

SCREEN CONTENT:
- Sub-header: back arrow, title "Histórico", violet pill badge showing "20 eventos".
- A horizontally scrollable row of filter chips: "Todos" (active, filled blue), "NFC", "BLE", "API", "Impressão", "Nativo", "Wi-Fi", "Erros" (all inactive, outlined).
- A full-width tonal button: printer icon + "Imprimir histórico (20)".
- A vertical list of ~8 visible history rows, each row: a small circular icon (color varies by category — blue NFC icon, cyan bluetooth icon, green cloud icon, violet printer icon, teal wifi icon, red error icon), a bold event title, a gray mono subtitle (e.g. tag ID or device name), and on the right a small mono timestamp plus a colored status dot (green=ok, red=failed, amber=warning). Rows separated by thin hairline dividers.

Portrait mobile screen, 375x812.
```

---

## 5. Bluetooth / BLE (Nível 2)

```
Design a mobile screen for "NFC Lab" — the Bluetooth (BLE) scanner screen (Level 2) used to discover an ESP32 device, part of a Flutter developer-testing lab app.

STYLE DIRECTION: Royal Blue Glass palette, light lavender background with soft blurred blobs, glassmorphic cards, soft blue shadows, rounded corners, pill buttons/badges. Clean sans-serif for UI text, monospace for MAC addresses/RSSI/technical values. Favor clean, confident data-list styling like a premium fintech "accounts" list — each discovered device as its own elevated card with a status accent.

SCREEN CONTENT:
- Sub-header: back arrow, title "Bluetooth", cyan pill badge "SCANNING".
- A hero header card filled with the blue gradient: a pulsing bluetooth icon on the left, "Escaneando..." title and "Procurando dispositivos por perto" subtitle, and a translucent "Parar" pill button on the right.
- Below, a vertical list of discovered device cards (4 devices), each: a circular icon chip (bluetooth icon), device name in bold (mono-ish technical name like "ESP32_NFC_LAB"), a gray mono line with MAC address and connection state, a small signal-strength bar indicator (4 vertical bars, colored green/amber/red by strength), and a small pill showing an RSSI value.
- One of the device cards shown in a "connected" state: fully filled with the blue gradient instead of white, white text, and a small circular print icon button on the right.
- Below the device list, two labeled simulation control groups shown as small outlined pill button rows: "Simular hardware Bluetooth" (BLE inexistente / BLE Off / BLE ligado) and "Simular resultado da busca" (Nunca buscou / Com dispositivos / Sem dispositivos).

Portrait mobile screen, 375x812.
```

---

## 6. Ferramentas (Tools hub)

```
Design a mobile "Tools" menu screen for "NFC Lab", a Flutter developer-testing lab app — a hub linking to Backend, Printer, Native Channel, Wi-Fi and Sensors features.

STYLE DIRECTION: Royal Blue Glass palette, light lavender background with soft blurred blobs, glassmorphic cards, soft blue shadows, generously rounded corners, pill badges. Clean sans-serif UI type. Compose this as a clean vertical menu list, each item its own elevated rounded card with a colored icon chip, title, short description, and a trailing chevron or level badge — similar to a settings/menu screen in a premium consumer app.

SCREEN CONTENT:
- Sub-header: back arrow, title "Ferramentas", small badge "Nív 3, 4, 7, 8".
- A featured hero row filled with the blue gradient labeled "Sensores" with tag "app dentro do app", a sensors icon, description "Acelerômetro, giroscópio, proximidade, luminosidade e mais", and a trailing chevron.
- A "Relatórios" utility row (teal icon, summarize/report icon) — "Imprima histórico, dispositivo BLE, impressora e gráficos de sensores".
- A "NFC + Backend" row (green cloud icon) — "Tag com ID → consulta Supabase → exibe dados reais" with a green "N3" badge.
- An "Impressora Térmica" row (amber printer icon) — "NFC lida → gera comprovante → envia via Bluetooth" with an amber "N4" badge.
- A "Platform Channel" row (violet power icon) — "Dart → MethodChannel → Android Kotlin → retorno nativo" with a violet "N7" badge.
- A "Wi-Fi HTTP" row (teal wifi icon) — "ESP32 como servidor REST na rede local, sem BLE" with a teal "HTTP" badge.
- Each row grouped under a small uppercase gray section label above it (e.g. "Nível 8 — sensores do dispositivo", "Utilitário — relatórios", etc).

Portrait mobile screen, 375x812.
```

---

## 7. Relatórios (central de impressão)

```
Design a mobile "Relatórios" (reports/print center) screen for "NFC Lab", a Flutter developer-testing lab app, which aggregates printable data from history, BLE device, printer and sensors.

STYLE DIRECTION: Royal Blue Glass palette, light lavender background with soft blurred blobs, glassmorphic cards, soft blue shadows, rounded corners, pill buttons/chips. Clean sans-serif UI type, monospace for counts/technical values. Structure the screen as clearly separated content cards, each focused on one data source, consistent with clean dashboard/report UI patterns.

SCREEN CONTENT:
- Sub-header: back arrow, title "Relatórios", badge "ESC/POS".
- An info banner strip with an info icon and text explaining this is a print center for thermal receipts.
- Card "Histórico de eventos": shows a "Filtro atual" row with a neutral pill chip "Todos", an "Eventos no filtro" row showing "20", and two buttons side by side: outlined "Ajustar filtro" and primary gradient "Imprimir".
- Card "Dispositivo Bluetooth": "Conexão atual" row with a neutral chip "NENHUM", a "Nome" row showing "—", and a full-width tonal button "Imprimir dispositivo".
- Card "Impressora": a full-width tonal button "Imprimir informações da impressora".
- Card "Gráfico de sensores": a wrapped row of 7 small outlined pill buttons — Acelerômetro, Giroscópio, Magnetômetro, Proximidade, Luminosidade, Barômetro, Pedômetro.

Portrait mobile screen, 375x812.
```

---

## 8. Backend (Nível 3 — NFC + Supabase)

```
Design a mobile screen for "NFC Lab" — the "Backend" screen (Level 3): shows an NFC tag triggering a Supabase API lookup, for a Flutter developer-testing lab app.

STYLE DIRECTION: Royal Blue Glass palette, light lavender background with soft blurred blobs, glassmorphic cards, soft blue shadows, rounded corners, pill buttons/badges. Clean sans-serif UI type, monospace for endpoint URLs, latency values and JSON responses. Model the connection-status card after a clean "system status" banner as seen in fintech/ops dashboards — a colored gradient strip with an icon, status text, and a latency value on the right.

SCREEN CONTENT:
- Sub-header: back arrow, title "Backend", green pill badge "Nível 3".
- A connection-status banner filled with the blue gradient: cloud-check icon on the left, "Supabase conectado" title, small subtitle showing the endpoint URL in mono ("xyzabc.supabase.co/rest/v1"), and a latency value on the right ("42ms").
- A row of 4 small outlined pill toggle buttons to simulate connection states: "Conectado" (active), "Lento", "Erro", "Conectando".
- Section label "Fluxo técnico" followed by a vertical connected step-list (5 steps) showing a numbered circle, a step label ("Tag NFC lida", "Extrair ID", "Consultar API", "Exibir dados", "Salvar histórico"), and a status tag on the right reading "AGUARDANDO" for each, styled as a joined/attached list (no gaps between rows, only the first/last rounded).
- A card titled "Resposta backend" with a neutral pill chip "—" and italic gray placeholder text: "Nenhuma consulta ainda. Toque em 'Simular Leitura NFC'...".
- Two buttons at the bottom: primary gradient "Simular Leitura NFC" and outlined "Offline".

Portrait mobile screen, 375x812.
```

---

## 9. Impressora (Nível 4 — impressão térmica)

```
Design a mobile screen for "NFC Lab" — the "Impressora" (thermal printer) screen (Level 4) of a Flutter developer-testing lab app, showing a connected BLE thermal printer and a receipt preview.

STYLE DIRECTION: Royal Blue Glass palette, light lavender background with soft blurred blobs, glassmorphic cards, soft blue shadows, rounded corners, pill buttons/badges. Clean sans-serif UI for chrome; the receipt preview itself should look like an actual thermal-printer paper receipt: white background, black monospace text, a dashed/torn paper edge illustration at top and bottom.

SCREEN CONTENT:
- Sub-header: back arrow, title "Impressora", amber pill badge "Nível 4".
- A printer connection status row: printer icon chip, bold device name in mono ("BLE_PRINTER_58"), gray subtitle with MAC address and "conectada", and a small green status dot on the right.
- A row of 4 small outlined pill toggle buttons: "Conectada" (active), "Bateria baixa", "Imprimindo", "Desconectada".
- Section label "Pré-visualização" followed by a realistic receipt-paper card with torn edges top and bottom, monospace black text centered/left-right justified showing: bold header "NFC LAB SYSTEM", small gray url line, a dashed divider, label/value rows (DATA, HORA, TIPO, ID), another dashed divider, more label/value rows (EQUIPAMENTO: Leg Press, CARGA ATUAL: 80 kg, PRÓXIMA: 85 kg), another divider, bold "RESULTADO: SUCESSO", and a small "Obrigado!" line.
- Two buttons side by side below the receipt: primary gradient "Imprimir" and outlined "PDF".
- A full-width tonal button below: "Imprimir informações da impressora".

Portrait mobile screen, 375x812.
```

---

## 10. Nativo / Platform Channel (Nível 7)

```
Design a mobile screen for "NFC Lab" — the "Channel" screen (Level 7): demonstrates a Flutter-to-native Android Kotlin MethodChannel call, for a Flutter developer-testing lab app.

STYLE DIRECTION: Royal Blue Glass palette, light lavender background with soft blurred blobs, glassmorphic cards, soft blue shadows, rounded corners, pill buttons/badges. Clean sans-serif for UI chrome; use a dark code-editor-style block with syntax-highlighted monospace text for the code sample (keywords in one accent color, types in another, strings in a third), similar to a VS Code dark theme snippet embedded in a light app.

SCREEN CONTENT:
- Sub-header: back arrow, title "Channel", violet pill badge "Nível 7".
- Section label "Arquitetura" followed by a vertical architecture diagram: three stacked layer cards connected by small arrow labels ("↕ MethodChannel", "↕") — "Flutter / Dart" (blue icon, tag "UI + Lógica"), "Android Kotlin" (violet icon, tag "SDK Nativo"), "Sistema Android" (cyan icon, tag "API OS").
- Section label "Código Dart" followed by a dark rounded code block with a header bar showing the filename "native_device_service.dart" and a small "COPIAR" copy button, containing syntax-highlighted Dart code calling a MethodChannel to get battery level.
- Section label "Resultado nativo" followed by a result row card: left side shows label "BATERIA" and subtitle "BatteryManager → getBatteryLevel", right side shows a large bold value "87%".
- Two buttons at the bottom: primary gradient "Chamar Channel" and outlined "+ SDK".

Portrait mobile screen, 375x812.
```

---

## 11. Wi-Fi HTTP (Parte 2B)

```
Design a mobile screen for "NFC Lab" — the "Wi-Fi HTTP" screen: the phone talks directly to an ESP32 acting as a local REST server over Wi-Fi, for a Flutter developer-testing lab app.

STYLE DIRECTION: Royal Blue Glass palette, light lavender background with soft blurred blobs, glassmorphic cards, soft blue shadows, rounded corners, pill buttons/badges. Clean sans-serif UI chrome, monospace for endpoint paths, IPs and JSON responses.

SCREEN CONTENT:
- Sub-header: back arrow, title "Wi-Fi HTTP", small teal badge "Parte 2B".
- A connection-status banner filled with the blue gradient: wifi icon, "ESP32 conectado (Station)" title, subtitle showing the local IP in mono ("http://192.168.0.42"), and a latency value on the right ("8ms").
- A row of 4 small outlined pill toggle buttons: "Conectado" (active), "Lento", "Erro", "Conectando".
- An info note card explaining the phone and ESP32 must share the same 2.4GHz Wi-Fi network.
- Section label "Endpoints" followed by a vertical list of 3 tappable rows, each with an icon (lightbulb on, lightbulb outline, sensors), a bold mono endpoint path ("GET /led/on", "GET /led/off", "GET /sensor"), a short gray description, and a neutral "—" idle status chip.
- A card titled "Resposta HTTP" with a neutral pill chip "—" and a mono JSON placeholder line: "status": "aguardando requisição...".

Portrait mobile screen, 375x812.
```

---

## 12. Sensores — Hub (Nível 8)

```
Design a mobile screen for "NFC Lab" — the "Sensores" hub screen (Level 8), a self-contained sub-app showing all device sensors, for a Flutter developer-testing lab app.

STYLE DIRECTION: Royal Blue Glass palette, light lavender background with soft blurred blobs, glassmorphic cards, soft blue shadows, rounded corners, pill badges. Clean sans-serif UI type, monospace for live sensor readout values. Borrow the compact tile-grid style of fitness-tracking apps for the sensor tiles — small square cards with a centered icon, bold label, and a small live readout line beneath.

SCREEN CONTENT:
- Sub-header: back arrow, title "Sensores", badge "Nível 8".
- An info banner strip with an info icon explaining sensors come from the sensors_plus package.
- Section label "Movimento" followed by a 3-column grid of small tiles: "Acelerômetro" (speed icon, blue), "Giroscópio" (3d-rotation icon, cyan), "Magnetômetro" (explore icon, violet) — each tile shows the icon in a colored rounded chip, a bold title, and a small gray mono live-value line (e.g. "X 0.00 · Y 0.00 · Z 9.81").
- Section label "Ambiente" followed by another 3-column grid: "Proximidade" (amber icon) showing "Longe", "Luminosidade" (green icon) showing "320 lux", "Barômetro" (teal icon) showing "1013 hPa".
- Section label "Atividade" followed by a full-width row card: walking icon, "Pedômetro" title, "0 passos desde a abertura" subtitle, trailing chevron.
- Section label "Sobre o aparelho" followed by a full-width row card: phone icon, "Informações do dispositivo" title, "Modelo, bateria, rede, tela, armazenamento…" subtitle, trailing chevron.

Portrait mobile screen, 375x812.
```

---

## 13. Sensor — Detalhe (leitura ao vivo)

```
Design a mobile screen for "NFC Lab" — a single sensor detail screen showing a live 3-axis sensor readout (e.g. accelerometer), for a Flutter developer-testing lab app.

STYLE DIRECTION: Royal Blue Glass palette, light lavender background with soft blurred blobs, glassmorphic cards, soft blue shadows, rounded corners, pill buttons/badges. Clean sans-serif UI chrome, monospace for axis values and code. Borrow the clean "live metric" visualization style of fitness/health apps: horizontal bar gauges per axis, and a small bar-chart sparkline for history.

SCREEN CONTENT:
- Sub-header: back arrow, dynamic title (e.g. "Acelerômetro"), green pill badge "AO VIVO".
- A card showing the sensor package name in mono ("sensors_plus") and a green frequency chip ("~60 Hz"), followed by 3 horizontal axis rows — each with a colored single-letter axis label (X in red, Y in green, Z in blue/cyan), a horizontal progress-bar track with a colored fill, and a right-aligned mono numeric value.
- Section label "Histórico (últimas amostras)" followed by a card containing a small bar-chart sparkline (vertical bars in the blue gradient, varying heights) and a row showing "min — · max —" on the left and a sample count on the right.
- Section label "Código Dart" followed by a dark rounded code block with a header showing a filename and a "COPIAR" button, containing syntax-highlighted Dart sensor-stream code.
- Two buttons: primary gradient "Pausar leitura" and outlined "Valor extremo".
- A full-width tonal button below: printer icon + "Imprimir gráfico".

Portrait mobile screen, 375x812.
```

---

## 14. Dispositivo (Informações do device)

```
Design a mobile "Dispositivo" (device info) screen for "NFC Lab", a Flutter developer-testing lab app, showing detailed hardware/software info about the phone.

STYLE DIRECTION: Royal Blue Glass palette, light lavender background with soft blurred blobs, glassmorphic cards, soft blue shadows, rounded corners, pill badges. Clean sans-serif UI type, monospace for technical values (versions, IPs, resolutions, build numbers). Borrow the clean stacked-card info-list style of premium settings screens: each topic in its own card with a small header icon and a series of label/value rows.

SCREEN CONTENT:
- Sub-header: back arrow, title "Dispositivo", badge "device_info_plus".
- Card "Dispositivo" (phone icon): rows for Modelo ("Pixel 8 Pro"), Fabricante ("Google"), Sistema ("Android 15"), SDK ("API 35").
- Card "Aplicativo" (apps icon): rows for Pacote ("dev.nfclab.app"), Versão ("3.0.0"), Build number ("42").
- Card "Bateria · battery_plus" (battery icon, green): a horizontal progress bar at 82%, rows for Nível ("82%") and Estado ("Descarregando"), plus a full-width tonal button "Simular carregador".
- Card "Rede · connectivity_plus" (wifi icon): a 3-way segmented toggle (Wi-Fi active / Dados móveis / Offline), rows for Conexão ("Wi-Fi") and IP local ("192.168.0.24").
- Card "Tela" (aspect-ratio icon): rows for Resolução ("1344 × 2992 px"), Densidade ("3.0x (480 dpi)"), Orientação ("Retrato").
- Card "Armazenamento" (storage icon, amber): a horizontal progress bar at 61%, rows for Usado ("78 GB de 128 GB") e Cache do app ("14 MB").
- Card "Localidade" (language icon): rows for Idioma ("pt_BR") e Fuso horário ("America/Sao_Paulo").

Portrait mobile screen, 375x812.
```
