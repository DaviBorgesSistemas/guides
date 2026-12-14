# Progride — Prompts Stitch

![Progride: desafios de treino em casa](assets/banner.svg)

Prompts em inglês para o Google Stitch, gerados a partir dos tokens do design system do Progride ([design.json](design/design.json)), do [logo](assets/logo.svg) e das telas do protótipo ([index.html](prototipo/index.html) e [site.html](prototipo/site.html)). O projeto está pausado; estes prompts servem para retomar o design. Textos e valores são fictícios.

**Como usar:** cole primeiro o **Design System** (abaixo) em um projeto novo do Stitch; depois gere uma tela por vez. Cada prompt repete o essencial do estilo para funcionar isolado.

## Projeto no Stitch

Gerado no Stitch (link: _a registrar aqui_); telas ainda não exportadas para a pasta.

---

## Design System (colar primeiro)

```
Create a mobile-first design system for "Progride", a home-workout challenge app: the user picks a challenge (100 push-ups, 50 pull-ups, 300 squats, 300 sit-ups, run 40 minutes, stretching), takes a max test, follows a progressive 3-workouts-per-week plan and trains with a guided timer. A responsive website version shares the same components. All UI text in Brazilian Portuguese.

LOOK & FEEL: energetic but friendly, motivational without being aggressive. A purple-to-magenta gradient is the brand; cards are white and rounded over a soft lilac background; numbers are big and monospaced. Own identity, light theme. No neon, no stock-fitness clichés.

COLORS
- PER-EXERCISE THEME: the whole app re-colors by the chosen exercise (buttons, gradient, rings, tab pill, background glow). Push-ups purple #6C3CE0 -> #C13CB4 (default); pull-ups blue #2F6BF0 -> #27B3E6; squats amber #E0771A -> #F2B02E; sit-ups coral #E5487D -> #F2765E; running green #139A68 -> #2FC9A0; stretching magenta #A63CC1 -> #E0589E. Home, Progress and Tips stay purple. Show the Program, Session and Done screens in two or three of these themes.
- Brand gradient: linear 135deg #6C3CE0 -> #9A3CCC -> #C13CB4 (primary buttons, active tab pill, rings, headers). Accent solids #6C3CE0 and #C13CB4.
- Background #ECE8F6; cards #FFFFFF; surfaces #F7F5FC and #F2EEFB; hairlines #DDD7EE.
- Text #1B1530; muted #8E89A3.
- States / program colors: pink #E5487D (error), amber #F29A2E, green #1FB57A (done, success), blue #3D7BF2.

TYPOGRAPHY
- Poppins 400-700 for text and titles; DM Mono for numbers, timers and set lists. Uppercase micro labels 11px with letter spacing.

SPACING, SHAPE & ELEVATION
- 8px grid, side margin 16px. Radii 10 / 16 / 22px (chips / cards / sheets); buttons 16px; progress bars fully round.
- Cards: 1px hairline plus layered soft shadows (0 1px 2px and 0 8px 24px in purple at 8-10% opacity).

COMPONENTS
- Bottom navigation, 4 tabs (Início, Desafios, Progresso, Dicas) with stroke icons; the active tab gets a gradient pill.
- Program card: colored stroke icon, name, target, level badge, thin progress bar. Level badges: Iniciante, Intermediário, Avançado, Elite.
- Progress ring (gradient stroke, DM Mono percentage). Streak card with a flame and a 7-dot week strip.
- Set chips in DM Mono ("12 · 14 · 11"), numeric stepper, week selector, accordion for tips.
- Timer ring for the guided session on a deep purple gradient screen, with pause, skip and sound controls.
- Buttons: gradient filled (white text, 48px, 16px radius), secondary (#F2EEFB fill, #6C3CE0 text), text link. Inputs 44px.
- Icons: stroke 1.75px, rounded caps.

MOTION: screen transitions slide with direction; cards enter in a cascade; progress bars grow and counters count up; timer ring animates smoothly; respect reduced motion.

LOGO: three ascending steps with an upward arrow, white on the purple-magenta gradient; wordmark "progride" in Poppins 700 lowercase.
```

---

## 1. Início

```
Design the HOME screen of "Progride", a home-workout challenge app (mobile 375x812, Brazilian Portuguese UI), following the Progride look: purple-to-magenta gradient (#6C3CE0 -> #9A3CCC -> #C13CB4) as the brand, soft lilac background #ECE8F6, white rounded cards (16px, 1px #DDD7EE hairline, layered soft shadows), surfaces #F7F5FC / #F2EEFB, text #1B1530, muted #8E89A3, state colors pink #E5487D, amber #F29A2E, green #1FB57A, blue #3D7BF2, Poppins 400-700 for text and DM Mono for numbers and timers, uppercase micro labels, 10/16/22px radii, 8px grid.

Header "Olá!" with today's date. Streak card with a flame icon and "5 dias seguidos" and a mini week strip (7 dots, done days filled with the gradient). Card "Próximo treino": program icon, "Flexões — Semana 2, dia 1", the set preview "12 · 14 · 11 · 12 · 15" in DM Mono and a gradient "Começar" button. Section "Em andamento" with horizontal program cards showing a progress ring and percentage. Bottom navigation with 4 tabs (Início active, Desafios, Progresso, Dicas); active tab with a gradient pill.
```

---

## 2. Desafios

```
Design the CHALLENGES screen of "Progride", a home-workout challenge app (mobile 375x812, Brazilian Portuguese UI), following the Progride look: purple-to-magenta gradient (#6C3CE0 -> #9A3CCC -> #C13CB4) as the brand, soft lilac background #ECE8F6, white rounded cards (16px, 1px #DDD7EE hairline, layered soft shadows), surfaces #F7F5FC / #F2EEFB, text #1B1530, muted #8E89A3, state colors pink #E5487D, amber #F29A2E, green #1FB57A, blue #3D7BF2, Poppins 400-700 for text and DM Mono for numbers and timers, uppercase micro labels, 10/16/22px radii, 8px grid.

Title "Desafios" and filter chips (Todos, Força, Cardio, Mobilidade). Six program cards in a 2-column grid, each with a color, a stroke icon, name and target: "100 flexões", "50 barras", "300 agachamentos", "300 abdominais", "Correr 40 minutos", "Alongar" (flexibility). Each card shows level badge (Iniciante / Intermediário / Avançado / Elite) or "Novo", duration in weeks and a thin progress bar. Bottom navigation.
```

---

## 3. Programa

```
Design the PROGRAM DETAIL screen of "Progride", a home-workout challenge app (mobile 375x812, Brazilian Portuguese UI), following the Progride look: purple-to-magenta gradient (#6C3CE0 -> #9A3CCC -> #C13CB4) as the brand, soft lilac background #ECE8F6, white rounded cards (16px, 1px #DDD7EE hairline, layered soft shadows), surfaces #F7F5FC / #F2EEFB, text #1B1530, muted #8E89A3, state colors pink #E5487D, amber #F29A2E, green #1FB57A, blue #3D7BF2, Poppins 400-700 for text and DM Mono for numbers and timers, uppercase micro labels, 10/16/22px radii, 8px grid.

Top gradient header with back arrow, the program icon, "100 flexões" and the goal. Card "Teste de máximo": explanation "Faça o máximo de flexões que conseguir, sem parar" with a numeric stepper in DM Mono (e.g. 18) and a gradient "Iniciar desafio" button. Below, "Seu plano" as a week selector (Semana 1 to 6) and day rows ("Dia 1" with 5 sets as chips "8 · 9 · 7 · 8 · 10", "Dia 2", "Dia 3") where completed days show a green check and the next day is highlighted. A level badge and "Meta: 100" progress bar on top. Include a variant frame for the running program: level picker with 4 options ("menos de 1 min", "1 a 5 min", "5 a 15 min", "mais de 15 min").
```

---

## 4. Treinar (sessão)

```
Design the GUIDED SESSION screen of "Progride", a home-workout challenge app (mobile 375x812, Brazilian Portuguese UI), following the Progride look: purple-to-magenta gradient (#6C3CE0 -> #9A3CCC -> #C13CB4) as the brand, soft lilac background #ECE8F6, white rounded cards (16px, 1px #DDD7EE hairline, layered soft shadows), surfaces #F7F5FC / #F2EEFB, text #1B1530, muted #8E89A3, state colors pink #E5487D, amber #F29A2E, green #1FB57A, blue #3D7BF2, Poppins 400-700 for text and DM Mono for numbers and timers, uppercase micro labels, 10/16/22px radii, 8px grid.

Immersive screen on a deep purple gradient. Top: close button and "Série 3 de 5". Center: a large circular timer ring in DM Mono showing "00:45" of the rest, or the target reps "12" in a huge number during a set. Row of 5 set dots (done filled, current ringed). Under it a card "Próxima série: 14 repetições". Controls: pause, skip and sound toggle. Show TWO frames: "Faça 12 repetições" with a big "Concluí a série" button, and "Descanso" with the ring counting down and "Pular descanso". Finish state frame: confetti-free summary "Treino concluído", total reps, time and "Registrar".
```

---

## 5. Progresso

```
Design the PROGRESS screen of "Progride", a home-workout challenge app (mobile 375x812, Brazilian Portuguese UI), following the Progride look: purple-to-magenta gradient (#6C3CE0 -> #9A3CCC -> #C13CB4) as the brand, soft lilac background #ECE8F6, white rounded cards (16px, 1px #DDD7EE hairline, layered soft shadows), surfaces #F7F5FC / #F2EEFB, text #1B1530, muted #8E89A3, state colors pink #E5487D, amber #F29A2E, green #1FB57A, blue #3D7BF2, Poppins 400-700 for text and DM Mono for numbers and timers, uppercase micro labels, 10/16/22px radii, 8px grid.

Title "Progresso". Stat tiles: "Treinos feitos" 14, "Sequência" 5 dias, "Melhor sequência" 9, "Repetições totais" 1.240 (DM Mono). Weekly bar chart of workouts in the gradient. Per-program progress list with rings and level badges. "Histórico" list: date, program, sets and total reps, each row with a colored icon. Bottom navigation with Progresso active.
```

---

## 6. Dicas

```
Design the TIPS screen of "Progride", a home-workout challenge app (mobile 375x812, Brazilian Portuguese UI), following the Progride look: purple-to-magenta gradient (#6C3CE0 -> #9A3CCC -> #C13CB4) as the brand, soft lilac background #ECE8F6, white rounded cards (16px, 1px #DDD7EE hairline, layered soft shadows), surfaces #F7F5FC / #F2EEFB, text #1B1530, muted #8E89A3, state colors pink #E5487D, amber #F29A2E, green #1FB57A, blue #3D7BF2, Poppins 400-700 for text and DM Mono for numbers and timers, uppercase micro labels, 10/16/22px radii, 8px grid.

Title "Dicas" and a program selector as horizontal chips. For the selected program ("Flexões") show accordion cards: "Técnica", "Versão mais fácil" (joelhos no chão), "Respiração", "Erros comuns", each with a small stroke illustration placeholder and short text. A footer notice in muted text: "Os planos são uma referência geral e não substituem orientação profissional."
```

---

## 7. Site responsivo

```
Design the RESPONSIVE WEBSITE version, home page of "Progride", a home-workout challenge app (mobile 375x812, Brazilian Portuguese UI), following the Progride look: purple-to-magenta gradient (#6C3CE0 -> #9A3CCC -> #C13CB4) as the brand, soft lilac background #ECE8F6, white rounded cards (16px, 1px #DDD7EE hairline, layered soft shadows), surfaces #F7F5FC / #F2EEFB, text #1B1530, muted #8E89A3, state colors pink #E5487D, amber #F29A2E, green #1FB57A, blue #3D7BF2, Poppins 400-700 for text and DM Mono for numbers and timers, uppercase micro labels, 10/16/22px radii, 8px grid.

Desktop 1440x900 landing + app shell: top navigation with logo, links (Desafios, Progresso, Dicas) and a gradient "Começar" button, collapsing to a hamburger on mobile (show a small mobile frame too). Hero with a gradient headline "Treine em casa, evolua toda semana", subtitle, CTA and a phone mockup of the session screen; a 3-step section (Teste, Plano, Treino) with numbered cards; a grid of the six challenge cards; footer with the disclaimer. Scroll-reveal friendly spacing.
```

---

**Depois de gerar:** exporte as telas para `design/telas/` e atualize o [PROJECTS.MD](../PROJECTS.MD).
