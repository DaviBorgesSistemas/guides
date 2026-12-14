# Tagfit — Prompts Stitch

![Tagfit: aproxime, treine, evolua](assets/banner.svg)

Prompts em inglês para o Google Stitch, gerados a partir do protótipo [tagfit.html](prototipo/tagfit.html) (cores, fontes, componentes, telas e dados reais do app).

**Como usar:** cole primeiro o **Design System** (abaixo) em uma conversa/projeto novo do Stitch; depois gere uma tela por vez colando o prompt da tela. Cada prompt de tela já repete o essencial do estilo para funcionar isolado.

---

## Design System (colar primeiro)

```
Create a mobile design system for "Tagfit", a gym companion app where every machine has an NFC tag. The user taps the phone on the machine, the app identifies it, shows history and suggested load, and logs sets. Used mid-workout, one-handed: big tap targets, strong contrast, no tiny text. Portrait 375x812, iOS-style status bar.

LOOK & FEEL: "tactile", like a physical NFC tag or luggage label. Light UI with chunky ink outlines, hard offset shadows and pressable, sticker-like components; the indigo-to-cyan gradient is reserved for "signal" moments (NFC button, workout hero card, scan ring). One sharp electric-lime highlight ("volt"). Never dark mode, no soft blurry shadows, no glassmorphism.

COLORS
- Page background: #DCDACF (raw paper) with a faint 18px dot grid in ink at 16% opacity; app surface #F6F4EE; cards #FFFFFF; subtle fill #ECEBE3; dashed divider #CFCCBF.
- Ink (all outlines and hard shadows): #151B30. Text: #151B30. Muted text: #6F7590.
- Primary accent: indigo-blue #4559E8. Secondary accent: cyan #2BB3E0. Signal gradient: linear 135deg #4559E8 -> #3A8EE6 -> #2BB3E0 (primary buttons, workout hero card, center NFC button, avatar, scan ring when active).
- Volt highlight: #D6FF3A (active nav tab, today in the week strip, status badges, the white-on-gradient button, section-label marker). Always paired with ink text or ink outline.
- Tint (icon tiles, tag chips): #E4E7FD.
- Semantic: success #1FB57A (bg #E3F6EE), danger #E5487D (bg #FDE8EF), warning/PR gold #C9761A text on #FDF0E0, info teal #0F9FA0 (bg #E0F4F4).
- Muscle-group identity colors (icon tile bg / stroke): Chest #E8ECFD/#4559E8, Back #E0F4F4/#0F9FA0, Legs #E3F6EE/#1A9E6B, Shoulders #FDE8EF/#E5487D, Arms #FDF0E0/#D97B12, Core #EEF0F4/#6B7280.
- Heart-rate zones: Z1 #9AA3B8, Z2 #0F9FA0, Z3 #1FB57A, Z4 #F29A2E, Z5 #E5487D.

TYPOGRAPHY: Space Grotesk. Screen titles 30px bold, tight letter-spacing (-0.035em); body 14px medium; meta 11-12px regular muted. Section labels are small caps-like: DM Mono 11.5px, uppercase, letter-spaced 0.1em, preceded by a 10px volt square with a 2px ink outline. All numbers (stats, set values, weekdays dates, ring counter) and NFC tag IDs (e.g. NFC:EQ:001) in DM Mono; also the thermal receipt.

SHAPE & ELEVATION: every card, button, input, chip and nav bar has a 2px solid ink outline and a hard, un-blurred offset shadow (3px 3px 0 ink; small elements 2px 2px 0). Radii: cards 16px, buttons and inputs 12-14px, icon tiles 10px, chips and badges 6px (rectangular label look). Pressed state: the element translates 3px down-right and the shadow disappears. TAG MOTIF: the workout hero card and the scan card look like a hanging tag: a small outlined slot (46x11px pill, page-colored) centered at the top edge, and a dashed 2px perforation line separating header from stats. Lists use dashed (not solid) hairline dividers. Generous 20px side margins, 12px between cards.

COMPONENTS
- Floating bottom nav: white bar with ink outline and hard shadow (18px radius), 5 items: Home, Treinos (clipboard), NFC (center, raised 58px gradient circle with ink outline, hard shadow and a 5px surface-colored ring, contactless icon), Evolução (chart), Perfil (user). Active item: ink bold label + volt rounded-square behind the icon with ink outline.
- Primary button: gradient fill, white bold text, ink outline, hard shadow. Secondary: white fill, ink text. On gradient: volt fill with ink text (outlined), or translucent white 22% with ink outline. Destructive text button: no outline.
- Segmented control: white track with ink outline and small hard shadow; active segment filled ink with volt text.
- Filter chips: white, 2px ink outline, 10px radius; active one filled ink with volt text.
- Chips/badges: rectangular 6px-radius labels, 1.5px ink outline, DM Mono 10px; status badge volt fill; tag chip dashed outline, indigo-blue on tint, with a small NFC icon.
- Week strip: 7 outlined day cards with mono dates; today volt; future days dashed outline, no shadow.
- Set chips ("80x12"): rounded 10px, #ECEBE3; personal-record variant: gradient fill, white text, trophy.
- List card: white card, ink outline, hard shadow, rows (outlined icon tile, bold name, muted meta line, trailing chip/chevron) separated by dashed dividers.
- Inputs: white, 2px ink outline, 12px radius, small hard shadow; focus turns the shadow indigo-blue (#4559E8).
- Icons: outline (1.8px stroke, round caps), consistent. Language: Brazilian Portuguese for all UI text.

LOGO / BRAND MARK: a rounded-square app icon (24% radius) filled with the signature indigo-to-cyan gradient. Inside, a bold white geometric "T" with fully rounded ends (thick crossbar, short stem) and two thin NFC signal arcs (inner solid, outer 60% opacity) to the right of the stem. Wordmark "tagfit" in Space Grotesk: "tag" regular ink #151B30, "fit" bold accent #4559E8, tight letter-spacing. Splash and login use the icon on the gradient; headers use the icon at 28px next to the wordmark.

Tone: energetic, physical, a bit playful — like a gym locker tag you can press, not a soft wellness app.
```

---

## 1. Splash e login

```
Design the SPLASH and LOGIN screens of "Tagfit" (mobile 375x812, Brazilian Portuguese UI), following the Tagfit design system (tactile NFC-tag look: raw-paper #DCDACF page with faint dot grid, #F6F4EE surface, 2px ink #151B30 outlines, hard un-blurred offset shadows, indigo->cyan gradient only for "signal" moments, volt #D6FF3A highlight, Space Grotesk + DM Mono). Show TWO phone frames side by side.

FRAME A — SPLASH: full-bleed signature gradient (linear 135deg #4559E8 -> #3A8EE6 -> #2BB3E0), no status clutter. Centered: the app icon (96px rounded square, translucent white 25% fill with a 2px ink outline and a hard 4px ink shadow) holding the white "T" mark with two NFC signal arcs; around the icon two faint concentric rounded-square rings that suggest an NFC signal expanding. Below it the wordmark "Tagfit" in Space Grotesk bold 34px white, and the tagline "Aproxime. Treine. Evolua." 14px white at 90% opacity. At the bottom, a tiny DM Mono caption "v1.0.0" in white at 60%. Calm and confident, nothing else on screen.

FRAME B — LOGIN: raw-paper background with faint dot grid, content left-aligned with 24px side margins, top third empty.
1. App icon 72px (gradient fill, ink outline, hard 3px shadow) with the white "T" and NFC arcs.
2. Title "Tagfit" Space Grotesk bold 30px, tight letter-spacing; below it muted "Entre para registrar seus treinos com NFC."
3. Field "E-mail ou matrícula" (small muted label, white input, 2px ink outline, 12px radius, small hard shadow) pre-filled "rafael.souza@email.com".
4. Field "Senha" (same style) showing six dots.
5. Primary button "Entrar": full width, gradient fill, white bold text, ink outline and hard 3px shadow (pressed state: moves 3px down-right, shadow gone).
6. Centered text link "Esqueci minha senha" in indigo-blue #4559E8.
7. Pinned to the bottom: small muted "Primeira vez?" followed by an indigo-blue link "Fale com a recepção". Add a dashed 2px perforation line above this footer, like a tag's tear-off edge.
No social logins, no illustration.
```

---

## 2. Home

```
Design the HOME screen of "Tagfit" (mobile, 375x812, Brazilian Portuguese UI), following the Tagfit design system (tactile NFC-tag look): raw-paper #DCDACF page with faint dot grid, #F6F4EE surface, white 16px cards with 2px ink (#151B30) outline and hard 3px offset shadow, indigo->cyan gradient only for the hero card and NFC button, volt #D6FF3A highlight, Space Grotesk + DM Mono for numbers, floating outlined bottom nav with a raised gradient NFC button in the center.

Top to bottom:
1. Header: small muted date "Quarta, 4 de novembro"; big bold greeting "Bom treino, Rafael 💪" with the name in gradient text; on the right a 46px gradient circular avatar with initials "RS".
2. Week strip: 7 small white day cards (D S T Q Q S S) with date number and a small indigo-blue dot under days already trained; today's card filled volt with ink text; future days with dashed outline and no shadow.
3. Hero gradient card shaped like a hanging tag (18px radius, ink outline, hard shadow, a small outlined slot centered on the top edge, dashed perforation above the stats): label "Treino em andamento", title "Treino A", subtitle "Peito + Tríceps · Hipertrofia ABC"; on the right a white progress ring "2/5". Below, 3 translucent-white stat boxes: "38'" Duração, "4.250" Volume (kg), "12" Séries. Note pill "▲ 8% de volume vs. Treino A de 28 out". Two buttons: white "Encerrar treino" (flag icon) and translucent "Escanear" (NFC icon).
4. BLE pill (white, rounded 20px): green glowing dot, "Polar H10 conectado" with subtitle "Monitor cardíaco · BLE", and on the right a big red "132 bpm".
5. Section label "Exercícios de hoje" with muted "2 de 5".
6. White list card of 5 exercise rows, each with a muscle-colored icon tile, name, meta "4 × 10 · 60 kg". Done rows have a gradient circular check at the right and muted name; the next one has a small tint chip "Próximo" and the others show a faint NFC icon: Supino Reto (done), Supino Inclinado (done), Crucifixo Máquina (Próximo), Tríceps Corda, Tríceps Francês.
7. Bottom nav with "Início" active.
```

---

## 3. Treinos — Da academia / Meus treinos

```
Design the TREINOS (workout plans) screen of "Tagfit" (mobile 375x812, pt-BR), same design system: raw-paper background, white 16px ink-outlined cards with hard shadows, indigo->cyan gradient, volt highlight, Space Grotesk, floating bottom nav ("Treinos" active, volt tile behind the icon).

1. Title "Treinos" (26px bold) with a small gradient circular "+" icon button on the right.
2. Segmented control (white pill track, active gradient): "Da academia" (active) | "Meus treinos".
3. Gym banner card: tint icon tile with a building icon, "Academia Forma", muted "Fichas da personal Ana Lima · sincronizado há 2 dias", and a small round refresh icon button.
4. Program card "Hipertrofia ABC" with a small "ACADEMIA" badge and a green "Divisão ativa" chip. Inside, three rows A / B / C, each with a 38px gradient rounded-square letter tile, name ("Treino A", "Peito + Tríceps"), meta "5 exercícios · 18 séries", and a chevron; Treino A has a "Hoje" chip. At the bottom two soft tint buttons: "Duplicar e editar" (copy icon).
Also design a second phone frame with the other tab: "Meus treinos" selected, with the program card "Full body de domingo" (dark ink letter tile "A"), then section label "Nova divisão — treinos em rotação" and a 4-column grid of dashed indigo-blue buttons "A / 1 treino", "AB / 2 treinos", "ABC / 3 treinos", "ABCD / 4 treinos".
```

---

## 4. Detalhe do treino

```
Design the WORKOUT DETAIL screen of "Tagfit" (mobile 375x812, pt-BR), same design system.

1. Header: round white back button, title "Treino A · Peito + Tríceps" (21px bold, ellipsis), tint badge "ACADEMIA".
2. White card: bold "Peito + Tríceps"; info lines with indigo-blue icons: building "Ficha da Academia Forma · personal Ana Lima" and refresh "Hipertrofia ABC · treino A de ABC". A divided 4-column mini-stat row: "5 Exercícios", "18 Séries", "~47' Duração", "5/5 Com tag".
3. Section label "Exercícios"; white list card with 5 rows: muscle-colored icon tile, exercise name, meta "4 × 10 · 60 kg", and a trailing mono tag chip with NFC icon (e.g. "001", "006", "007", "008").
4. Buttons: primary gradient "Treinar hoje" (play icon); secondary white "Duplicar divisão para editar" (copy icon).
```

---

## 5. Editar treino

```
Design the EDIT WORKOUT screen of "Tagfit" (mobile 375x812, pt-BR), same design system (white inputs 12px radius, 2px ink outline, small hard shadow turning indigo-blue on focus).

1. Header: back button, title "Editar Treino A", muted hint "Minha divisão ABC · treino A de ABC".
2. Fields with small muted labels: "Nome" (Treino A), "Foco" (Peito + Tríceps).
3. Section "Exercícios 3". Each exercise is a white card: top row with muscle icon tile, name "Supino Reto", muted "Peitoral · Tríceps", small round "x" remove button; below a row with a mono tag chip "NFC:EQ:001" and an indigo-blue link "Trocar máquina"; one exercise unlinked shows an amber pill button "Vincular a uma máquina" with a link icon. Under that, three centered numeric inputs (tint #EEF1FB, 12px radius) labeled "Séries 4", "Reps 10", "Carga (kg) 60".
4. Dashed indigo-blue-border full-width button "+ Adicionar exercício".
5. Primary gradient button "Salvar treino" with check icon.
```

---

## 6. Sheet — adicionar / vincular exercício

```
Design a BOTTOM SHEET for "Tagfit" (mobile 375x812, pt-BR), same design system, over a dimmed (rgba(21,27,48,.35)) background. Sheet: #F5F7FC, 30px top radius, small grab handle, max 82% height.

1. Header "Adicionar exercício" with a small round "x" button.
2. A gradient card (16px radius, ink outline, hard shadow) with a translucent icon tile: bold "Ler tag NFC da máquina" and small text "Aproxime o celular para vincular".
3. Search field with a magnifier icon: "Buscar máquina...".
4. Horizontal filter chips: Todos (active, dark), Peito, Costas, Pernas, Ombro, Braços, Core.
5. Label "ou escolha no catálogo"; white list card with machine rows: icon tile in muscle color, name, muscle meta ("Supino Reto — Peitoral · Tríceps"), and a mono tag chip "NFC:EQ:001".
6. Label "Exercício livre — sem máquina" with an input "Nome do exercício" and a small gradient "Adicionar" button.
```

---

## 7. NFC — Escanear (aguardando e lido)

```
Design the NFC SCAN screen of "Tagfit" (mobile 375x812, pt-BR), same design system. This is the core screen, show TWO states side by side as two phone frames.

STATE A — waiting/scanning:
- Header: title "Escanear" and a tint badge "AGUARDANDO".
- Muted hint: "aproxime o celular da tag NFC da máquina".
- Large white tag-shaped card (20px radius, ink outline, hard shadow, outlined slot at the top edge, dashed perforation above the hint) with a 108px volt circle (ink outline, hard shadow) with an ink NFC icon. In the scanning variant the circle turns gradient with white icon and two concentric ripple rings (indigo-blue and cyan, fading). Label "TOQUE PARA LER TAG" (13px semibold, letter-spaced) and muted "Cada máquina tem sua tag NFC".
- Section "Próximo do plano": a list row with muscle icon tile, "Crucifixo Máquina", "4 × 12 · 30 kg", mono tag chip "NFC:EQ:007".
- Section "Simular tag de outra máquina": horizontal scroll of white pill chips with small icon tiles (Supino Reto, Leg Press, Puxada Alta, Desenvolvimento...).

STATE B — tag read:
- Badge "LIDO". A green-tinted bar "Tag lida — NFC:EQ:001 · sup_reto_01" with a link "Ler outra".
- Machine card: 56px icon tile, "Supino Reto", "Peitoral · Tríceps", chip "No plano · 4 × 10 · 60 kg". Three stat columns: "60 kg Última carga / há 3 dias", "70 kg Recorde / 🏆 PR (gold)", "24 Sessões / total". A mini progression row: "Progressão · 8 sessões" with an indigo-blue sparkline ending in a cyan dot and green "+10 kg".
- Suggestion banner with bolt icon: "Sugestão de hoje: 62,5 kg" with green chip "+2,5 kg" and small text "bateu todas as reps na última sessão".
- "Última vez:" with set chips 60×10, 60×10, 60×8.
- Section "Séries de hoje — kg × reps": white card with 4 set rows, each: round "S1" label (trophy icon on a PR set), two big numeric inputs "62,5" × "10" separated by "×", and a circular check toggle (gradient when done). One set with a PR highlight. Dashed "+ Adicionar série".
- Section "Como foi o esforço? — ajusta a próxima carga": 4 tiles with emoji and label: 😌 Fácil (sobrou 3+), 🙂 Moderado (sobrou 1–2) selected dark, 😤 Difícil (no limite), 🥵 Falhei (não completei).
- Note input "Anotação (ex.: banco no furo 3, pegada)".
- Buttons: primary gradient "Finalizar Exercício" + square white printer icon button.
```

---

## 8. Resumo do treino

```
Design the WORKOUT SUMMARY screen of "Tagfit" (mobile 375x812, pt-BR), same design system.

1. Header with back button and title "Resumo do treino".
2. Gradient hero: label "Treino concluído 🎉", title "Treino A", subtitle "Peito + Tríceps". 4 translucent stat boxes: "52'" Duração, "6.840" Vol (kg), "18" Séries, "2" Recordes. Note pill "▲ 8% de volume vs. Treino A de 28 out".
3. White heart-rate card: red-tinted heart icon tile, "128 bpm média", "151 bpm máx", "310 kcal", and a small chip "Z3" colored in zone green.
4. Section "Exercícios 5". For each, a white card: muscle icon tile, name "Supino Reto" with an effort chip "🙂 Moderado", meta "NFC:EQ:001 · Banco no furo 3", right-aligned bold volume "2.400 kg"; below, set chips (60×10, 62,5×10, 62,5×9 🏆 as a gradient PR chip).
5. Primary gradient button "Concluir e salvar" (check icon). Row: secondary white "Imprimir comprovante" (printer icon) + square white button with file icon (PDF).
```

---

## 9. Comprovante (recibo térmico)

```
Design the RECEIPT screen of "Tagfit" (mobile 375x812, pt-BR), same app chrome but the main content is a thermal-printer paper slip (58mm).

1. Header: back button, title "Comprovante", tint badge "N7" (printer model).
2. A cream/white paper card with torn zig-zag edges at top and bottom, DM Mono typography (the only monospace screen), centered content: "TAGFIT" bold; "Academia Forma · Unidade Centro"; "Comprovante de Treino"; dashed divider; two-column rows ALUNO / RAFAEL SOUZA, DATA / 04/11/2026, HORA / 18:42, DURAÇÃO / 52 min, FC / 128 / 151 máx bpm, GASTO EST. / ~310 kcal, TREINO / TREINO A · PEITO + TRÍCEPS; dashed divider; exercise block "SUPINO RETO", "Tag: NFC:EQ:001", rows SÉRIE 1 — 60kg × 10, SÉRIE 2 — 62,5kg × 10, SÉRIE 3 ★PR — 65kg × 8, SUBTOTAL — 1.800 kg, ESFORÇO — MODERADO, "OBS: BANCO NO FURO 3"; dashed divider; totals EXERCÍCIOS, SÉRIES, VOLUME TOTAL, RECORDES; dashed divider; centered indigo-blue bold "✓ TREINO REGISTRADO" and small "BLE_PRINTER_58 · 58mm".
3. Below the paper: primary gradient "Imprimir" button and secondary white "Salvar PDF".
```

---

## 10. Evolução (resumo e histórico)

```
Design the EVOLUÇÃO (progress) screen of "Tagfit" (mobile 375x812, pt-BR), same design system, bottom nav "Evolução" active. Show TWO states as two phone frames.

STATE A — "Resumo" tab:
- Title "Evolução". Segmented control: "Resumo" (active gradient) | "Histórico".
- Filter chips: "4 semanas" | "12 semanas" (active dark).
- 2x2 KPI cards (white, small icon + muted label, big number, muted sub): Treinos "34 / 2,8 por semana"; Volume "186.400 kg / 5.482 kg por treino"; Recordes "9 / no período"; Duração média "51 min / FC média 127 bpm".
- Card "Volume por semana — kg levantados": bar chart of 12 weekly bars in indigo-blue (latest bar gradient), rounded tops, light gridlines, tiny week labels.
- Card "Frequência — 34 dias treinados": GitHub-style heatmap grid in 5 shades from #E8ECFD to #4559E8 with legend "Menos ▢▢▢▢▢ Mais".
- Section "Composição corporal — há 3 meses": card with three columns "78,4 kg Peso −1,2 kg (green)", "18,2% Gordura −1,1 pp", "84 cm Cintura −2 cm", info line "3 avaliações desde 12 ago", full-width white button "Nova avaliação".
- Section "Carga por máquina": horizontal pill chips with icon tiles, one active dark (Supino Reto). Card "Supino Reto — maior carga por sessão" with a smooth indigo-blue line chart with dots and a cyan last point, three stats "Início 50 kg", "Atual 70 kg", "+20 kg +40%" in green.
- Section "Recordes recentes": list rows with icon tile, name, "28 out · há 7 dias", right gold chip with trophy "70 × 5".

STATE B — "Histórico" tab:
- Filter chips: Todos (active dark), Peito, Costas, Pernas, Ombro, Braços.
- Month divider "Novembro 2026" (small uppercase muted). Session cards: left date badge (day number "4" over "QUA"), name "Treino A · Peito + Tríceps", meta "18:42 · 52 min · 6.840 kg", gold chip "🏆 2"; under it exercise rows "Supino Reto" with set chips 60×10, 62,5×10, 65×8 🏆 (PR chip gradient).
```

---

## 11. Perfil

```
Design the PERFIL (profile & settings) screen of "Tagfit" (mobile 375x812, pt-BR), same design system, bottom nav "Perfil" active.

1. Title "Perfil". White card: 56px gradient avatar "RS", bold "Rafael Souza", muted "Academia Forma · Unidade Centro / Aluno desde mar 2025"; divided mini-stats "34 Treinos", "9 Recordes", "186.400 kg Volume total".
2. Section "Treino" (white list card of settings rows with tint icon tiles): "Fonte dos treinos — Fichas da academia + 1 divisão(ões) sua(s)" with chevron; "Unidade de carga — Usada em todo o app" with a mini segmented kg|lb; "Incremento sugerido — Quando você bate as reps" with mini segmented 1 | 2,5 | 5.
3. Section "Frequência cardíaca": rows with steppers (− value +): "Idade 29", "FC de repouso 62", "FC máxima 188 — Estimada (Tanaka: 208 − 0,7 × idade)". Under them a 5-column zone bar with colored dots: Z1 125–137, Z2 137–150, Z3 150–162, Z4 162–175, Z5 175–188, caption "Zonas por Karvonen (FC de reserva)".
4. Section "Corpo e calculadoras": "Avaliação física — 78,4 kg · 18,2% gordura · há 3 meses", "Meta diária — 2.450 kcal/dia", "Calculadoras — FC e zonas, gasto calórico, pace, conversor..." with chevrons.
5. Section "Dispositivos": "Monitor cardíaco — Polar H10 · conectado" with green "ON" chip; "Impressora térmica — BLE_PRINTER_58 · N7 · 58mm" with "ON"; "Testar impressão".
6. Section "Conta": "Sincronizar com a academia — Última sincronização há 2 dias"; "Sair" in red with a red-tinted icon tile.
```

---

## 12. Calculadoras (lista e formulário)

```
Design the CALCULATORS screens of "Tagfit" (mobile 375x812, pt-BR), same design system. Show TWO phone frames.

FRAME A — list: header with back button and title "Calculadoras"; muted hint "Ferramentas do FitCalc com os seus dados já preenchidos". White list card with 6 rows, each with a colored icon tile (muscle-group palette), title, meta and chevron: "Avaliação física — IMC 24,7 · 18,2% gordura · há 3 meses" (body icon), "FC e zonas — FC máx 188 · repouso 62 bpm" (heart), "Gasto calórico — ~260 kcal no seu treino médio (52 min)" (flame), "Consumo calórico — Meta: 2.450 kcal/dia" (apple), "Velocidade e pace — Ritmo, tempo e distância de corrida" (clock), "Conversor — Peso, distância, velocidade e temperatura" (refresh).

FRAME B — form: header "Avaliação física"; a sex selector (two-option pill grid "Masculino" | "Feminino"); 2-column grid of labeled inputs with unit suffix (Idade, Peso kg, Altura cm, Cintura cm, Quadril cm, FC repouso bpm), pre-filled; section "Resultado" in a white card with three big columns: "IMC 24,7 — chip 'Peso normal' (green)", "% gordura 18,2% — chip 'Aceitável'", "VO2 máx 46,3"; then a primary gradient button "Salvar avaliação" and a "Histórico — 3 avaliações" list.
```

---

## 13. Dispositivos (BLE)

```
Design the DEVICES screen of "Tagfit" (mobile 375x812, pt-BR), same design system.

1. Header: back button, title "Dispositivos", tint badge "BLE".
2. Large white heart-rate card: left "Polar H10" with green subtitle "♥ Conectado · RSSI -44 dBm"; right a huge bold "132" with "bpm" below; a bar-style heart-rate history chart (rounded indigo-blue bars, last bars colored by zone); a 5-zone bar Z1–Z5 with colored dots and BPM ranges, current zone (Z3) highlighted; centered info line "FC máx 188 · repouso 62 bpm · ajuste em Perfil".
3. Section "Dispositivos encontrados": white cards, each with a tint icon tile, bold name, muted "Tipo · AC:67:B2:3F:11:EA" (monospace address), a green "CONECTADO" chip when connected, and on the right a signal value ("-44dBm" colored green/amber/red by strength) above a 4-bar signal indicator. Devices: Polar H10 (Monitor Cardíaco, heart icon, -44 dBm, connected), BLE_PRINTER_58 (Impressora térmica, printer icon, 66:1B:0C:9F:20:58, -52 dBm, connected), Garmin Fenix 7 (Monitor Cardíaco, watch icon, -61 dBm), ESP32_GYM_LAB (Sensor IoT, chip icon, -72 dBm), JBL Clip 4 (Áudio, speaker icon, -85 dBm, weak red signal).
```
