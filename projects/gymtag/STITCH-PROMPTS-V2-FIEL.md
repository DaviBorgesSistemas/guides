# GymTag — Prompt Stitch v2 (fiel ao gymtag.html)

Esta versão NÃO propõe um novo estilo: reproduz fielmente as cores, tipografia, componentes e layout exatos já implementados no protótipo `gymtag.html`, para gerar as mesmas 5 telas no Stitch como uma versão "oficial" de alta fidelidade (ex.: para exportar assets, iterar variações pequenas, ou repassar para um design system).

---

```
Design a mobile app called "GymTag" — a gym companion app where every piece of equipment has an NFC tag stuck on it. The user taps their phone on the machine, the app instantly identifies it, shows their history, and lets them log a set right there. Reproduce the exact visual style described below with high fidelity — this is a dark, techy, "engineering console" aesthetic, not a generic light fitness app.

GLOBAL STYLE (apply exactly, on every screen):
- Dark theme only. Base app background: near-black #07080d. Screen/content background: #0e1018. Card background (level 2): #141720. Card background (level 3, nested/inputs): #1a1f2e. Borders everywhere are 1px solid #1e2230 — thin, subtle, never bold.
- Primary text color: #e2e4ed (soft off-white, not pure white). Muted/secondary text and labels: #525870.
- Accent colors used purposefully, never mixed randomly: cyan #00e5c8 is the PRIMARY brand accent (main CTAs, active nav icon, focus states, positive progress). Violet #7b5cf0 is a secondary accent (used sparingly, e.g. history badge). Blue #3b82f6 marks Bluetooth-related elements. Amber #f59e0b marks personal records / warnings. Red #ef4444 marks heart rate / destructive meaning. Green #22c55e marks "connected" / success states.
- Typography: two fonts only. "Barlow Condensed" (weights 400/600/700/800) for all headings, labels, buttons, names — always condensed, bold, uppercase with slight letter-spacing for headings/labels/badges. "Space Mono" (400/700) for ALL numeric data, stats, timestamps, IDs, and small technical annotations — this monospace font is what gives the app its console/terminal feel and must be used consistently for every number on screen.
- Corner radius: cards 14–16px, small chips/inputs 8–11px, buttons 11px, circular scan ring fully round. Radius is moderate, not overly soft — this is a technical tool, not a lifestyle app.
- Small uppercase monospace "comment" labels prefixed with "//" (like code comments) are used as section headers throughout, in muted gray, e.g. "// exercícios de hoje", "// aproxime o celular da tag NFC" — reproduce this exact convention as section dividers.
- Badges/pills: small rounded-rectangle tags with colored 1px border, low-opacity tinted background matching the border color, and monospace uppercase text in the accent color (cyan by default; colored variants for green/red/amber/violet/blue states).
- Buttons: primary button = solid cyan fill with dark near-black text, bold uppercase Barlow Condensed, 11px radius. Secondary/outline button = transparent background, 1px border matching card border color, same text color as body. Icon-only square buttons (e.g. back button, print button) use the level-2 card background with a border.
- Subtle radial gradient glow accents in the background (cyan and violet at very low opacity, ellipse shapes) add depth without being distracting.
- Top status bar mimics a real phone: time on the left in bold, on the right a small red heart icon + live BPM number in monospace, then signal/battery glyphs.
- Bottom navigation: 4 tabs (Home, NFC/Scan, Histórico, BLE) as thin outline icons with small uppercase Barlow Condensed labels; inactive tabs are muted gray, the active tab (icon + label) turns solid cyan.
- A floating toast notification (dark card, cyan border, monospace cyan text) appears near the bottom above the nav bar to confirm actions (e.g. "✅ Leg Press detectado via NFC").

SCREENS (reproduce structure and hierarchy exactly):

1. HOME
   - Header: "// segunda-feira" small mono label, then large bold heading "Bom treino, Rafael 💪" with the user's name highlighted in cyan; a workout emoji icon top-right.
   - "Today's Workout" card: soft cyan/violet gradient tint background, cyan-tinted border, large "TREINO" watermark text rotated vertically and very low opacity in the background. Top row: workout title + day/muscle-group subtitle on the left, an "EM ANDAMENTO" (in progress) cyan badge on the right. Below: a 4-column stat row (Exercícios, Séries, Vol (kg), Tempo) each with a big bold monospace cyan number and a small uppercase muted label, separated by thin cyan-tinted vertical dividers.
   - A horizontal "connected device" pill below it: a small green glowing dot, device name "Polar H10 conectado" + subtitle "Monitor cardíaco · BLE", and the live BPM value in red monospace on the right — tapping it goes to the Devices screen.
   - A large, full-width solid-cyan "Escanear Máquina" button with a small circular icon-badge on the left (radar/NFC emoji) that has a soft pulsing ripple ring animation, dark text, bold uppercase.
   - A "// exercícios de hoje" section label, followed by a simple list of today's exercises: each row has a colored square icon, exercise name (bold, uppercase) + muscle group/set-count in muted mono below, and on the right the top set's weight in bold cyan mono plus total volume in small muted mono underneath. Rows separated by thin 1px dividers, no card background.

2. SCAN / MACHINE
   - Header: square icon back button ("‹"), title "Escanear", and a status badge on the right cycling through "AGUARDANDO" → "LENDO" → "LIDO".
   - "// aproxime o celular da tag NFC" section label.
   - A large centered dashed-border scan zone card: inside it, a circular ring (radar icon inside) that gains expanding ripple rings in cyan when actively scanning, a bold uppercase mono label below it ("TOQUE PARA LER TAG" / "LENDO TAG NFC..." / "TAG DETECTADA ✓" — turning green when done), and a smaller muted hint line underneath (hint text or the tag ID once read).
   - After a successful scan, reveal a "Machine" card below: top section has a colored square icon, equipment name (bold uppercase), muscle group in cyan mono, and tag ID in tiny muted mono, on a subtle cyan gradient top strip with a divider. Below it, 3 equal stat tiles side by side (level-3 background): Última Carga (with a green "+2.5kg sugerido" delta), Recorde (amber "🏆 PR" tag), Sessões total — each with a bold mono value and small muted label.
   - "// séries de hoje" label, then a card containing repeatable set rows: a small muted set number ("S1"), two connected numeric inputs (weight in kg, reps) separated by a small "×", each input is a small dark rounded box with mono centered text and a cyan focus border; and a square checkbox-style toggle on the right that turns green with a checkmark when the set is marked done.
   - A dashed-outline "+ Adicionar série" row below the sets card.
   - Bottom action row: a wide primary cyan "Finalizar Exercício" button plus a small square secondary outline button with a printer icon.

3. HISTORY
   - Header: title "Histórico" and a violet-tinted badge showing session count ("24 sessões").
   - A horizontally scrollable row of filter chips (Todos, Peito, Costas, Pernas, Ombro, Braços): inactive chips are muted gray outline, the active chip has a cyan-tinted background, border and text.
   - Sessions grouped under small uppercase muted date labels (e.g. "HOJE", "SEXTA · 09 MAI"). Each session is a card with: a colored square icon + exercise name (bold uppercase) + time in muted mono on one row, followed by a wrapped row of small pill chips per set showing "peso×reps" in mono — chips for sets that hit a personal record get a cyan-tinted background, border and a small trophy emoji.

4. DEVICES (BLE)
   - Header: title "Dispositivos" and a blue "BLE" badge.
   - A heart-rate widget card at the top: left side shows the connected device name (bold) with a small green line below ("♥ Conectado · RSSI -44 dBm"); right side shows a very large bold red monospace BPM number with a small "bpm" unit label underneath. Below that, a bar-chart made of many thin vertical red bars of varying height (live-updating heart rate history) sitting on the card. Under the chart, a 5-column heart-rate zone legend (Z1–Z5) each with a colored zone label and its percentage range in small muted mono.
   - "// dispositivos encontrados" label, then a list of device cards: each has a colored square icon, device name (bold) + type and MAC address in muted mono underneath, a small green "CONECTADO" badge if connected; on the right, the signal strength in dBm (colored green/amber/red by strength) plus a 4-bar signal-strength indicator (bars fill/color according to signal quality). The currently connected device's card has a subtle green-tinted border.

5. RECEIPT
   - Header: square back button, title "Comprovante", and a small amber badge showing a printer model code (e.g. "N7").
   - Below it, a thermal-receipt card styled like real paper: warm off-white/cream background (#f5f0e8), a perforated/torn-edge strip at the top and bottom (small repeating semi-circle cutout pattern against the dark page background), and inside, monospace black text on the cream background: centered bold "GYMTAG" title, small "Registro de Treino" subtitle, a dashed divider, rows for DATA / HORA / FC, another dashed divider, the exercise name centered bold uppercase + muscle group subtitle, another dashed divider, one row per set ("SÉRIE 1" — "80kg × 12 reps"), another dashed divider, rows for VOLUME TOTAL and RECORDE, a final dashed divider, a centered bold "✓ TREINO REGISTRADO" confirmation line, and the tag ID in tiny gray print at the very bottom.
   - Below the receipt, a two-button row matching the app's dark theme: a primary solid-cyan "Imprimir" button and a secondary outline "Salvar PDF" button.

Render all 5 screens as iPhone-style mockups sharing the exact same dark background, borders, fonts (Barlow Condensed for text/labels, Space Mono for all numbers/data), accent color usage, badge style, button style, and bottom navigation bar described above. Fidelity to this exact dark console aesthetic matters more than adding new visual ideas.
```
