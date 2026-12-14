# Evolift — Prompts Stitch

![Evolift: um toque por série, evolução à vista](assets/banner.svg)

Prompts em inglês para o Google Stitch, gerados a partir do protótipo [evolift.html](prototipo/evolift.html) e do recorte de MVP da [DOCUMENTACAO.md](DOCUMENTACAO.md).

**Como usar:** cole primeiro o **Design System** em um projeto novo do Stitch; depois gere uma tela por vez. O logo (também em [logo.svg](assets/logo.svg)), o splash e as telas 1 a 10 são o MVP; a 11 e a 12 ficam para depois.

---

## Design System (colar primeiro)

```
Create a mobile design system for "Evolift", a workout logging app for people who train at any gym, at home or outdoors. No account, works offline. Used mid-workout, one-handed: big tap targets, strong contrast, large numbers. Portrait 375x812.

LOOK & FEEL: soft, light, premium warm orange fitness UI. Airy, rounded, friendly. No neon, no heavy borders. Light theme is the default.

COLORS (light)
- Surface #faf7f5; cards #FFFFFF; subtle fill #f5eeea; divider #ede4df; dashed border #f2c9b3.
- Accent orange #e8430c; secondary light orange #ff8a1f. Signature gradient: 135deg #e8430c -> #f4631a -> #ff8a1f (primary buttons, hero card, active chips and segments).
- Accent tint #fdeadf (icon tiles, tags, active nav pill).
- Text #221712; muted #8f827b.
- Success #1FB57A (bg #E3F6EE); danger #E5487D (bg #FDE8EF); record gold #A8780A; rest timer teal #0E8C8C.
COLORS (dark variant)
- Surface #171210; cards #231c19 with border #3d312b; fill #2e2521; text #fbf4f0; muted #b3a39a; accent #ff8a4c; same gradient.

TYPOGRAPHY: Poppins. Root screen titles 26px bold, left aligned, tight letter-spacing; section labels 16px semibold; body 14px medium; meta 11-12px muted. Numbers semibold with tabular figures. DM Mono for timers and muscle tags.

SHAPE: cards 22px radius with soft warm-tinted shadow; hero card 28px; inputs 16px; buttons and chips fully rounded. 20px side margins, 12px between cards.

LOGO: a white mark on the signature gradient, inside a rounded square: three solid slanted bars (parallelograms leaning forward) stacked to form a stylized letter E, the middle bar shorter. Flat, geometric, sharp corners. The wordmark is "evolift", lowercase, Poppins bold italic.

COMPONENTS
- Floating bottom nav (white, 26px radius), 4 items: "Meu treino" (dumbbell), "Exercícios" (search), "Estatísticas" (bar chart), "Perfil" (user). Active: orange label and tint pill behind the icon.
- Primary button: gradient, white semibold, pill, soft orange shadow. Secondary: white pill with soft shadow. Destructive: #FDE8EF with #E5487D text.
- Chips: white pills, active filled with gradient. Segmented control: fill track, active gradient.
- Bottom sheet: #faf7f5, 30px top radius, grab handle, dimmed backdrop.
- Icons: outline, 1.8px stroke, round caps.

All UI text in Brazilian Portuguese.
```

---

## Logo e ícone do app

```
Design the logo and app icon for "Evolift", a workout logging app for training anywhere. Mark: white on a 135deg gradient #e8430c -> #f4631a -> #ff8a1f inside a rounded square: three solid slanted bars (parallelograms leaning forward) stacked to form a stylized letter E, the middle bar shorter. Flat, geometric, sharp corners, legible at 48px. Show: (a) the app icon, (b) horizontal lockup with the wordmark "evolift" (lowercase) in Poppins bold italic #221712 on white, (c) a single-color orange #e8430c version.
```

## Splash

```
Design the splash screen of "Evolift" (mobile 375x812, Brazilian Portuguese). Full-bleed 135deg gradient #e8430c -> #f4631a -> #ff8a1f. Centered: the white logo mark at 132px (three solid slanted bars (parallelograms leaning forward) stacked to form a stylized letter E, the middle bar shorter), then the wordmark "evolift" in Poppins bold italic 36px white, and "Seu treino, em qualquer lugar" in 13px white at 85% opacity. No buttons, no navigation, no loading bar.
```

---

## 1. Boas-vindas e Nova rotina

```
Design two screens for "Evolift" (mobile 375x812, all UI text in Brazilian Portuguese). Style: soft light fitness UI, surface #faf7f5, white rounded cards, orange gradient #e8430c->#ff8a1f, Poppins.

Screen A - Welcome, centered: 96px gradient circle with the white logo mark (three slanted bars forming a letter E); title "Evolift"; muted text "Na academia, em casa ou na rua. Registre cada série e acompanhe sua evolução."; white input "Como podemos te chamar?"; gradient button "Começar"; white button "Explorar com dados de exemplo".

Screen B - bottom sheet "Nova rotina" over a dimmed home screen: group "Objetivo" with chips Hipertrofia (selected), Força, Emagrecer; group "Dias por semana" with chips 2x, 3x (selected), 4x, 5x, 6x; group "Onde você vai treinar?" with chips Academia (selected), Casa, Sem equipamento; full-width gradient button "Gerar rotina".
```

## 2. Meu treino (início)

```
Design the home screen "Meu treino" of "Evolift" (mobile 375x812, Brazilian Portuguese). Style: surface #faf7f5, white 22px cards, orange gradient, Poppins, floating 4-item bottom nav with "Meu treino" active.

Top: a white rounded bar showing the routine name "Superiores" and muted "7 exerc.", plus a round "more" button. Below, a horizontal row of routine chips: Superiores (active, gradient), Pernas, Pernas 2, and a gradient chip "Nova rotina".

Gradient hero card (28px radius, translucent white circle in the corner): "Olá, Rafael"; translucent pill "3 semanas" with a runner icon; subtitle "Treino Superiores · 7 exercícios · ~54 min"; a week strip of 7 rounded squares labelled S T Q Q S S D, trained days filled white with a check, today ringed in white.

Exercise cards: name, muscle tag, a small "Sugestão: +2,5 kg" pill on one of them, muted "Descanso · 01:15", and a filled strip with three values "4 Séries · 10 Reps · 20 Kg". Show "Supino Reto Barra" (Peito) and "Supino Inclinado com Halteres" (Peito, 12,5 Kg).

Floating action row above the nav: round "+" button, wide gradient pill "Iniciar treino" with a play icon, round "more" button.

Also show two variants: (a) a banner "Treino em andamento · Superiores · 12:40" with buttons "Retomar" and "x"; (b) empty state "Você ainda não tem nenhuma rotina. Gere uma pelo seu objetivo ou comece um treino livre." with buttons "Gerar minha rotina" and "Treino livre".
```

## 3. Treino em andamento

```
Design the live workout screen of "Evolift" (mobile 375x812, Brazilian Portuguese). No bottom nav. This is used while training: very large touch targets. Style: surface #faf7f5, white cards, orange gradient, Poppins and DM Mono.

Top white panel with rounded bottom corners: back button, large centered elapsed time "18:42"; a stepper of 7 numbered circles joined by lines (1 and 2 done with check in gradient, 3 current in gradient, the rest gray); a small drag handle that opens the exercise list.

Title "CRUCIFIXO MÁQUINA" with two round buttons: history (chart) and edit (pencil). Muted line: "Última vez 4×10 · 25 kg · Recorde 25 kg · sugestão: +2,5 kg (aplicar)".

Set rows, one white card each: number circle, big reps box "10" labelled Reps, big load box with dashed border "25" labelled Kg, and a 40px check button. Row 1 done, row 2 done with a gold trophy (new record), row 3 current (accent border, tint background, timer icon), row 4 pending (faded check). Dashed button "Série" below.

Gradient full-width button "Finalizar treino". Bottom rest bar: teal label "Descanso", large "00:48" with teal outline, button "Pular".

Also show the bottom sheet "Série 3 · Crucifixo Máquina": two steppers (Reps 10, Kg 25) with round minus and plus buttons, hint "O ajuste vale também para as próximas séries pendentes.", buttons "Remover série" (destructive) and "Salvar".
```

## 4. Finalizar treino

```
Design the finish-workout bottom sheet of "Evolift" (mobile 375x812, Brazilian Portuguese), over the live workout screen. Style: soft light, orange gradient, Poppins.

Centered title "Bom treino!" and elapsed time "48:12" with a timer icon. A white card with three columns: "6.240" Volume (kg) with green "+8% vs. último"; "26" Séries; "2" Recordes with green "novo!". Label "FORÇA" and a simple front and back body silhouette with chest, shoulders and triceps highlighted in orange. Muscle tags with counts: Peito 12, Ombros 8, Tríceps 6. A toggle row "Salvar cargas na rotina" (on). Two buttons: "Voltar ao treino" (white) and "Salvar treino" (gradient).
```

## 5. Editar exercício e descanso

```
Design the exercise editor of "Evolift" (mobile 375x812, Brazilian Portuguese). Style: surface #faf7f5, white 22px cards, orange gradient, Poppins.

Top bar: back button, "Excluir" (destructive pill) and "Salvar" (gradient pill). Card: "SUPINO RETO BARRA", small caps "FORÇA · BARRA", tag "Peito", button "Ver histórico e evolução". Card with a table: columns Reps and Kg, four numbered rows (10 / 20) each with a remove "x"; dashed button "Série" and link "Descanso: 01:15". Card "Anotações" with placeholder "Ajuste do banco, pegada, sensação…".

Also show the bottom sheet "Descanso entre séries": two number wheels (1 min, 15 seg) with up and down arrows, buttons "Sem descanso" and "Salvar".
```

## 6. Exercícios e Novo exercício

```
Design the exercise library of "Evolift" (mobile 375x812, Brazilian Portuguese), bottom nav "Exercícios" active. Style: surface #faf7f5, white rounded cards, orange gradient, Poppins.

Title "Exercícios". Section "Seu foco nos últimos 3 meses" with two cards. Search field "Nome do exercício ou músculo" with an equipment filter button and a "create" button. Horizontal chips: Todos (active), Peito, Costas, Ombros, Bíceps, Tríceps, Core, Pernas. List cards: tint icon tile, name, muscle tag, meta "Barra · 6 treinos · há 2 dias" or "Halteres · Novo". Items: Supino Reto Barra, Puxada Frontal, Leg Press 45, Prancha Abdominal.

Also show the bottom sheet "Novo exercício": input "Nome do exercício"; chips "Músculo principal"; chips "Equipamento" (Máquina, Barra, Halteres, Peso corporal); chips "Registro por" (Repetições, Tempo); gradient button "Criar exercício".
```

## 7. Detalhe do exercício

```
Design the exercise detail screen of "Evolift" (mobile 375x812, Brazilian Portuguese). Style: white cards, orange gradient, Poppins.

Back button and title "SUPINO RETO BARRA". Segmented control "Histórico" | "Evolução".

Variant A (Histórico): muted "Peito · Barra", then a timeline: "há 2 dias · 05 de dez. de 2026" with a filled pill "4 Séries · 10 Reps · 20 Kg", repeated for three sessions.

Variant B (Evolução): inner segmented "Carga máx." | "Reps máx." | "Volume" | "1RM est." (last active); bar chart of the last 6 workouts with values under each bar rising from 20 to 26,7, latest bar solid gradient, others faded; caption "Últimos 6 treinos · tendência de alta".

Fixed bottom gradient button "Adicionar à rotina Superiores". Empty state: "Precisa de pelo menos 2 treinos com este exercício para mostrar a evolução."
```

## 8. Estatísticas e Treinos

```
Design two screens of "Evolift" (mobile 375x812, Brazilian Portuguese). Style: surface #faf7f5, white 22px cards, orange gradient, Poppins.

Screen A "Estatísticas" (bottom nav active on it): three large tappable cards with tint icon tiles: "Treinos - Suas sessões e frequência", "Exercícios - Biblioteca e histórico de cada um", "Recordes pessoais - Cargas máximas e 1RM estimado" (gold trophy).

Screen B "Treinos" with back button: card with three stats "2 Últimos 7 dias", "2,4 Por semana (média de 12 sem.)", "48 min Sessão média (últimos 30 dias)" and a 12-bar weekly chart captioned "Treinos por semana · últimas 12 semanas". Below, a vertical timeline with dashed line: date and time on the left, dot, card with routine name, exercise count and duration (Superiores, 7, 47:10; Pernas, 3, 42:00).
```

## 9. Detalhe do treino e Recordes

```
Design two screens of "Evolift" (mobile 375x812, Brazilian Portuguese). Style: white cards, orange gradient, gold #A8780A for records, Poppins.

Screen A, title "Pernas": card with "42:00 Duração", "5.400 Volume", "9 Séries" and caption "quinta-feira, 03 de dezembro de 2026". Per exercise: heading "Leg Press 45" with tag "Pernas" and one filled pill per set "1 Série · 15 Reps · 80 Kg". Destructive button "Excluir treino" at the end.

Screen B "Recordes pessoais": rows with a gold trophy tile, exercise name, "há 2 dias", and right aligned "80 kg × 15" with small "1RM est. 120 kg". Items: Leg Press 45, Agachamento Smith, Supino Reto Barra. Empty state: "Seus recordes aparecem aqui depois do primeiro treino."
```

## 10. Perfil e Ajustes

```
Design two screens of "Evolift" (mobile 375x812, Brazilian Portuguese). The app has no account or login. Style: surface #faf7f5, white cards, orange gradient, Poppins.

Screen A "Perfil" (bottom nav active), with a settings gear button at the top: card with a gradient initials avatar "RA", "Rafael", "Toque para editar o nome"; card "Seus dados ficam só neste aparelho"; white button "Exportar histórico (CSV)".

Screen B "Ajustes": section "Durante o treino" with toggles "Manter a tela ligada", "Vibrar ao fim do descanso", "Tocar aviso ao fim do descanso" (all on); section "Tema" with segmented "Sistema" | "Escuro" | "Claro" (active); section "Dados" with "Carregar dados de exemplo" and destructive "Apagar todos os dados".
```

---

## Depois do MVP

### 11. Cobertura muscular

```
Design the "Cobertura muscular" screen of "Evolift" (mobile 375x812, Brazilian Portuguese). Style: white cards, orange gradient, Poppins.

Segmented "Básico" | "Hipertrofia"; dropdown "Últimas 4 semanas"; card with a front and back body silhouette, trained muscles in orange, legend "TREINADO", tags with set counts (Peito 48, Pernas 40, Ombros 32). Card "Metas semanais por músculo", hint "Toque para definir a meta.", one row per muscle with progress bar and "12 / 10 séries" (green when reached).
```

### 12. Medidas

```
Design two screens of "Evolift" (mobile 375x812, Brazilian Portuguese). Style: white cards, orange gradient, green #1FB57A charts, Poppins.

Screen A "Medidas": cards with icon tile, label, big value, small sparkline, "há 2 dias" and a change pill: "Peso 77,6 kg -0,4 kg", "Gordura corporal 18,4 % -0,5 %". Bottom gradient button "Acompanhar outra medida".

Screen B "Peso": period button "Tudo", line chart with dots, list "Todos os dados registrados" with value, date, edit and delete buttons. Bottom gradient button "Adicionar dado".
```
