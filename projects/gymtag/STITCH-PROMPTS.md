# GymTag — Prompts Stitch

Prompts em inglês gerados pela skill `/gerar-prompt-stitch` para novas propostas de layout do GymTag.
O estilo vem das imagens de referência em `.claude/estilo-referencia/`; o conteúdo/domínio vem de `gymtag.md` e do protótipo `gymtag.html`.

---

## Proposta 1 — Light/clean fitness UI (alternativa ao protótipo dark/cyan atual)

```
Design a mobile app called "GymTag" — a gym companion app where every piece of equipment has an NFC tag stuck on it. The user taps their phone on the machine, the app instantly identifies it, shows their history, and lets them log a set right there, one-handed, between reps. Design 4 screens as a single connected flow for a modern fitness tracking app.

STYLE DIRECTION (apply consistently across all screens):
- Light, clean, airy UI: white or very light off-white/gray backgrounds (#FFFFFF, #F7F8FA), never dark mode.
- Cards with soft rounded corners (18–24px radius), either a very subtle 1px border or a soft low-opacity drop shadow — no heavy borders, no neon glow.
- Generous whitespace and breathing room between elements; comfortable padding inside cards (16–20px).
- Typography: a clean geometric sans-serif (like Inter, Poppins, or SF Pro) — bold/heavy weight for headings and big numeric stats, medium/regular for body and labels. No monospace, no techy/hacker fonts.
- One confident accent color used consistently for primary actions, active states, and highlights — pick a fresh energetic color that fits a fitness/gym context (e.g. a vivid lime-green, coral-orange, or electric violet) instead of the generic teal/blue seen in typical fintech apps. Use it sparingly against neutral grays/whites so it pops.
- Icons: thin outline style, consistent stroke width, simple and friendly (not sharp/tactical).
- Big, bold numeric stat displays inside colored or neutral cards (large number + small uppercase label underneath) for things like reps, weight, BPM, volume.
- Bottom navigation bar: rounded, floating or flush, with a filled pill/circle highlighting the active tab icon.
- Buttons: fully rounded or large-radius rectangular, solid accent-color fill for primary actions, soft gray/outline for secondary actions. Large tap targets — this app is used mid-workout with sweaty hands, often one-handed, so all interactive elements must be big and thumb-friendly, with strong contrast and no tiny text.
- Overall tone: energetic, motivating, and premium-feeling — like a modern fitness tracker (think Whoop/Strava-adjacent polish) rather than a clinical dashboard.

SCREENS TO DESIGN:

1. HOME
   - Friendly greeting header with user's name and a small avatar/icon.
   - A prominent "Today's Workout" card showing: workout name (e.g. "Chest + Triceps"), a status pill ("In Progress"), and 4 big stats in a row: Exercises, Sets, Total Volume (kg), Duration.
   - A live heart rate pill/widget: connected device name, a small BPM value with a heart icon, tappable to go to the devices screen.
   - A large, unmissable primary "Scan Equipment" button/card with an NFC/scan icon and a subtle pulse animation cue, positioned prominently since it's the main action of the app.
   - Below that, a list of "Today's Exercises" — each row showing an icon, exercise name, muscle group + set count, and the top set's weight with total volume.

2. SCAN / MACHINE
   - Header with back button and a status badge ("Waiting" / "Read").
   - A large circular NFC scan target in the center with an icon and instructional text ("Tap your phone on the tag"), with a ripple/radar animation cue when scanning.
   - After a successful scan, reveal a "Machine" card: equipment icon, name, muscle group, tag ID, and 3 stat tiles (Last Weight, Personal Record with a trophy accent, Total Sessions).
   - A "Today's Sets" section: repeatable rows with a set number, two big numeric inputs (Weight in kg, Reps) separated by an "×", and a large checkmark toggle button to mark the set as done.
   - An "Add Set" dashed-outline button.
   - Bottom action row: a primary "Finish Exercise" button and a secondary icon button for printing/sharing a receipt.

3. HISTORY
   - Header with title and a session-count badge.
   - Horizontal scrollable filter pills for muscle groups (All, Chest, Back, Legs, Shoulders, Arms), with the active pill filled in the accent color.
   - Sessions grouped by date (date as a small uppercase label), each session shown as a card with: exercise icon, name, time, and a row of small pill chips per set showing "weight×reps", with a special highlighted/accent chip style for sets that hit a personal record (with a trophy icon).

4. DEVICES (Bluetooth / Heart Rate)
   - Header with title and a "BLE" status badge.
   - A large heart-rate widget card: connected device name and connection status, a big bold BPM number with unit label, a simple bar-style heart rate history chart, and a 5-zone breakdown (Z1–Z5) with each zone's percentage range and a small color dot.
   - Below, a "Nearby/Found Devices" list: each row with device icon, name, device type, connection badge if connected, signal strength (dBm) and a small signal-bars indicator, tappable to connect/disconnect.

5. RECEIPT (workout summary / thermal print preview)
   - Header with back button, title ("Receipt"), and a small printer-model badge.
   - The main content styled like a thermal-printer receipt: a torn/perforated edge effect at the top and bottom, cream/paper-colored background, monospace-style receipt typography for this section only (a deliberate contrast to the rest of the app's clean sans-serif, evoking an actual paper slip).
   - Receipt content, top to bottom: app name centered as a title, "Workout Log" subtitle, a dashed divider, then rows of Date / Time / Heart Rate, another dashed divider, the exercise name centered in bold with its muscle group underneath, another dashed divider, one row per set ("SET 1" — "80kg × 12 reps"), another dashed divider, Total Volume and Personal Record rows, a final dashed divider, a centered "✓ Workout Logged" confirmation line, and the equipment tag ID in small print at the bottom.
   - Below the receipt card, two large action buttons: a primary "Print" button (sends to the Bluetooth thermal printer) and a secondary "Save as PDF" button.

Design all 5 screens as a cohesive set sharing the same header style, spacing system, corner radius, accent color, and bottom navigation bar (4 tabs: Home, Scan, History, Devices) — the Receipt screen is reached from the Scan screen and is the one deliberate exception where paper/receipt styling and monospace type are used, framed within the app's clean light card system (e.g. the receipt sits inside a rounded card with soft shadow, like the rest of the app).
```

---

Uma segunda proposta, fiel ao protótipo `gymtag.html` existente (mesmas cores, fontes e componentes, sem novo estilo), está em [STITCH-PROMPTS-V2-FIEL.md](STITCH-PROMPTS-V2-FIEL.md).

