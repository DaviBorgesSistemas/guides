# Progride — Prompts Stitch

![Progride: desafios de treino em casa](assets/banner.svg)

Prompts em inglês para o Google Stitch, gerados a partir dos tokens do design system do Progride ([design.json](design/design.json)), do [logo](assets/logo.svg) e das telas do protótipo ([index.html](prototipo/index.html) e [site.html](prototipo/site.html)). O projeto está pausado; estes prompts servem para retomar o design. Atualizados em 2026-12-18 com o tema escuro, a tela de Configurações, "Antes de começar", "Reiniciar programa" e as estatísticas com tempo e exportação (11 prompts). Textos e valores são fictícios.

**Como usar:** cole primeiro o **Design System** (abaixo) em um projeto novo do Stitch; depois gere uma tela por vez. Cada prompt repete o essencial do estilo para funcionar isolado.

## Projeto no Stitch

Gerado no Stitch (link: _a registrar aqui_) e exportado para o Figma. As telas estão em `referencia/stitch/` e ligadas entre si em [prototipo/stitch/index.html](prototipo/stitch/index.html) (celular) e [prototipo/stitch/web/index.html](prototipo/stitch/web/index.html) (site). Para refazer, na raiz do repositório:

```bash
node scripts/prototipo/stitch-proto.mjs projects/projects-docs/progride/referencia/stitch projects/projects-docs/progride/prototipo/stitch/fluxo.json projects/projects-docs/progride/prototipo/stitch
node scripts/prototipo/stitch-proto.mjs projects/projects-docs/progride/referencia/stitch projects/projects-docs/progride/prototipo/stitch/web/fluxo.json projects/projects-docs/progride/prototipo/stitch/web
```

---

## Design System (colar primeiro)

```
Create a mobile-first design system for "Progride", a home-workout challenge app: the user picks a challenge (100 push-ups, 50 pull-ups, 300 squats, 300 sit-ups, run 40 minutes, stretching), takes a max test, follows a progressive 3-workouts-per-week plan and trains with a guided timer. A responsive website version shares the same components. All UI text in Brazilian Portuguese.

LOOK & FEEL: energetic but friendly, motivational without being aggressive. A purple-to-magenta gradient is the brand; cards are white and rounded over a soft lilac background; numbers are big and monospaced. Own identity, with a light theme and a dark theme (automatic by default). No neon, no stock-fitness clichés.

COLORS
- PER-EXERCISE THEME: the whole app re-colors by the chosen exercise (buttons, gradient, rings, tab pill, background glow). Push-ups purple #6C3CE0 -> #C13CB4 (default); pull-ups blue #2F6BF0 -> #27B3E6; squats amber #E0771A -> #F2B02E; sit-ups coral #E5487D -> #F2765E; running green #139A68 -> #2FC9A0; stretching magenta #A63CC1 -> #E0589E. Home, Progress and Tips stay purple. Show the Program, Session and Done screens in two or three of these themes.
- Brand gradient: linear 135deg #6C3CE0 -> #9A3CCC -> #C13CB4 (primary buttons, active tab pill, rings, headers). Accent solids #6C3CE0 and #C13CB4.
- Background #ECE8F6; cards #FFFFFF; surfaces #F7F5FC and #F2EEFB; hairlines #DDD7EE.
- Text #1B1530; muted #8E89A3.
- DARK THEME (same components, same gradient): background #120E1F; cards #231C3D; surfaces #1A1530 and #2B2349; hairlines #352C58; text #F3EFFC; muted #A29CBB; state colors unchanged; the light tint of each exercise becomes its own color at 20% opacity; shadows turn deeper and neutral. Show the Home and Settings screens in both themes.
- States / program colors: pink #E5487D (error), amber #F29A2E, green #1FB57A (done, success), blue #3D7BF2.

TYPOGRAPHY
- Poppins 400-700 for text and titles; DM Mono for numbers, timers and set lists. Uppercase micro labels 11px with letter spacing.

SPACING, SHAPE & ELEVATION
- 8px grid, side margin 16px. Radii 10 / 16 / 22px (chips / cards / sheets); buttons 16px; progress bars fully round.
- Cards: 1px hairline plus layered soft shadows (0 1px 2px and 0 8px 24px in purple at 8-10% opacity).

COMPONENTS
- Bottom navigation, 4 tabs (Início, Desafios, Progresso, Dicas) with stroke icons plus a round center "Treinar" button; the active tab gets a soft tinted pill. Settings opens from a gear icon button in the Home header.
- Program card: colored stroke icon, name, target, level badge, thin progress bar. Level badges: Iniciante, Intermediário, Avançado, Elite.
- Progress ring (gradient stroke, DM Mono percentage). Streak card with a flame and a 7-dot week strip.
- Set chips in DM Mono ("12 · 14 · 11"), numeric stepper, week selector, accordion for tips. A set line in DM Mono under the next workout ("8 · 9 · 7 · 8 · 10+", the last set is the "max" set).
- Settings components: 3-option segmented control (Automático, Claro, Escuro), switch, round weekday chips (D S T Q Q S S), time field, FAQ accordion with plus/minus, full-width list buttons, destructive text button in pink.
- Confirmation dialog: 24px radius card centered over a dimmed screen, title, 2-3 lines of text, a gradient primary button and a text "Cancelar" under it.
- "Antes de começar" screen: full-screen brand gradient with four white icon-in-circle rows and a white "Continuar" pill button.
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

Header "Bom dia!" with today's date, a streak badge and a round gear icon button (opens Settings). Optional amber reminder banner under the header: bell icon and "Hoje é dia de treino. Seu lembrete está marcado para 18:00." Streak card with a flame icon and "5 dias seguidos" and a mini week strip (7 dots, done days filled with the gradient). Card "Próximo treino": program icon, "Flexões — Semana 2, dia 1", the set preview "12 · 14 · 11 · 12 · 15" in DM Mono and a gradient "Começar" button. Section "Em andamento" with horizontal program cards showing a progress ring and percentage. Bottom navigation with 4 tabs (Início active, Desafios, Progresso, Dicas); active tab with a gradient pill.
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

Top gradient header with back arrow, the program icon, "100 flexões" and the goal. Card "Teste de máximo": explanation "Faça o máximo de flexões que conseguir, sem parar" with a numeric stepper in DM Mono (big number, round minus and plus buttons, e.g. 18) with a small info icon that explains "Complete quantas repetições puder, sem descansar. Essas informações são necessárias para criar seu plano individual", and a gradient "Gerar meu plano" button. Below, "Seu plano" as a week selector (Semana 1 to 6) and day rows ("Dia 1" with 5 sets as chips "8 · 9 · 7 · 8 · 10", "Dia 2", "Dia 3") where completed days show a green check and the next day is highlighted. A level badge and "Meta: 100" progress bar on top. For a started plan, show a hero card "Semana 1 · Dia 1" with the set line "8 · 9 · 7 · 8 · 10+" in DM Mono and a "Treinar agora" button, and at the bottom two buttons: outlined "Reiniciar programa" and a text button "Antes de começar". Include a variant frame for the running program: level picker with 4 options ("menos de 1 min", "1 a 5 min", "5 a 15 min", "mais de 15 min").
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

Title "Progresso". Summary row of three tiles with DM Mono values: "Tempo" 02:41:10, "Repetições" 1.240, "Treinos" 14. Weekly bar chart of workouts in the gradient. Per-program progress list with rings and level badges. "Histórico" section with a small pill button "CSV" (export); each row has a colored icon, the program, "Semana 2 · Dia 1 · 18/12", the sets in DM Mono ("12 14 11 12 15") and, at the right, the total reps with the duration under it ("00:03"). Include an empty-state frame: "Nenhum registro" with a "Ver desafios" button. Bottom navigation with Progresso active.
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

## 8. Antes de começar

```
Design the "BEFORE YOU START" screen of "Progride", a home-workout challenge app (mobile 375x812, Brazilian Portuguese UI), following the Progride look: purple-to-magenta gradient (#6C3CE0 -> #9A3CCC -> #C13CB4) as the brand, soft lilac background #ECE8F6, white rounded cards (16px, 1px #DDD7EE hairline, layered soft shadows), surfaces #F7F5FC / #F2EEFB, text #1B1530, muted #8E89A3, state colors pink #E5487D, amber #F29A2E, green #1FB57A, blue #3D7BF2, Poppins 400-700 for text and DM Mono for numbers and timers, uppercase micro labels, 10/16/22px radii, 8px grid.

It appears once, right after the user finishes the max test and the plan is generated. Full-screen brand gradient (#6C3CE0 -> #9A3CCC -> #C13CB4), no navigation bar. Centered white title "Antes de você começar". Four rows, each with a 46px translucent white circle holding a white stroke icon and white text (14px): (1) clock icon, "Descanse 1 ou 2 dias depois do teste para se recuperar."; (2) calendar icon, "Treine em dias alternados, 3 vezes por semana. Exemplo: seg, qua e sex."; (3) timer icon, "Respeite o descanso entre as séries. O timer avisa a hora de voltar."; (4) target icon, "Na última série, faça o máximo que conseguir, pelo menos o número mostrado na tela." At the bottom a full-width white pill button "Continuar" with purple text. Also show a variant for the running program (alternate days, 5-minute warm-up, conversation pace, repeat a heavy week) in the running green gradient (#139A68 -> #2FC9A0).
```

---

## 9. Reiniciar programa (diálogo)

```
Design the RESTART PROGRAM confirmation dialog of "Progride", a home-workout challenge app (mobile 375x812, Brazilian Portuguese UI), following the Progride look: purple-to-magenta gradient (#6C3CE0 -> #9A3CCC -> #C13CB4) as the brand, soft lilac background #ECE8F6, white rounded cards (16px, 1px #DDD7EE hairline, layered soft shadows), surfaces #F7F5FC / #F2EEFB, text #1B1530, muted #8E89A3, state colors pink #E5487D, amber #F29A2E, green #1FB57A, blue #3D7BF2, Poppins 400-700 for text and DM Mono for numbers and timers, uppercase micro labels, 10/16/22px radii, 8px grid.

Behind the dialog, the dimmed "100 flexões" program screen (purple default theme) with the week list visible. The dialog is a 24px-radius card centered on a 55% black scrim, with a title "Reiniciar o programa", the text "Você volta para a primeira semana e precisa refazer o teste de máximo. Seus testes anteriores e o histórico continuam salvos.", a full-width gradient button "Começar na primeira semana" and a text button "Cancelar" below it. Show light and dark versions. Include a second frame with the dialog "Apagar todos os dados?" ("Planos, testes, histórico e ajustes deste aparelho serão apagados. Isso não pode ser desfeito.") whose confirm button is pink (#E5487D) "Apagar tudo".
```

---

## 10. Configurações

```
Design the SETTINGS screen of "Progride", a home-workout challenge app (mobile 375x812, Brazilian Portuguese UI), following the Progride look: purple-to-magenta gradient (#6C3CE0 -> #9A3CCC -> #C13CB4) as the brand, soft lilac background #ECE8F6, white rounded cards (16px, 1px #DDD7EE hairline, layered soft shadows), surfaces #F7F5FC / #F2EEFB, text #1B1530, muted #8E89A3, state colors pink #E5487D, amber #F29A2E, green #1FB57A, blue #3D7BF2, Poppins 400-700 for text and DM Mono for numbers and timers, uppercase micro labels, 10/16/22px radii, 8px grid.

DARK THEME: background #120E1F, cards #231C3D, surfaces #1A1530 and #2B2349, hairlines #352C58, text #F3EFFC, muted #A29CBB; the gradient and state colors stay the same; the light tint of each exercise becomes its own color at 20% opacity.

Header with back arrow and title "Configurações". Stacked white cards: (1) "Aparência": caption "Tema do app. Automático segue o seu aparelho." and a 3-option segmented control (Automático, Claro, Escuro) with the selected option on a raised surface in purple text. (2) "Lembretes de treino": a switch on the right (on), caption "Avisa no Início nos dias marcados.", seven round weekday chips (D S T Q Q S S) with seg, qua and sex selected in purple, a row "Horário" with a time field "18:00" in DM Mono, and a small muted note "Esta versão é uma página web: o lembrete aparece no Início, sem notificação no aparelho." (3) "Seus dados": three full-width buttons: "Exportar histórico (CSV)" and "Backup completo (JSON)" outlined with a download icon, and "Apagar todos os dados" as a pink text button with a trash icon. (4) "Perguntas frequentes": accordion with plus/minus markers ("Como o plano é calculado?", "Posso mudar o ponto de partida?", "Preciso treinar todo dia?", "Onde ficam meus dados?"). (5) "Privacidade e termos": a short paragraph saying there is no account, ads or data sent out, plus the disclaimer that the plans are a general reference. Show the screen in the light theme and in the dark theme side by side, and a desktop 1440x900 version of the website page with the cards in a 3-column grid.
```

---

## 11. Início no tema escuro

```
Design the HOME screen of "Progride", a home-workout challenge app, in its DARK THEME (mobile 375x812, Brazilian Portuguese UI), following the Progride look: purple-to-magenta gradient (#6C3CE0 -> #9A3CCC -> #C13CB4) as the brand, soft lilac background #ECE8F6, white rounded cards (16px, 1px #DDD7EE hairline, layered soft shadows), surfaces #F7F5FC / #F2EEFB, text #1B1530, muted #8E89A3, state colors pink #E5487D, amber #F29A2E, green #1FB57A, blue #3D7BF2, Poppins 400-700 for text and DM Mono for numbers and timers, uppercase micro labels, 10/16/22px radii, 8px grid.

DARK THEME: background #120E1F, cards #231C3D, surfaces #1A1530 and #2B2349, hairlines #352C58, text #F3EFFC, muted #A29CBB; the gradient and state colors stay the same; the light tint of each exercise becomes its own color at 20% opacity.

Same layout as the light Home: greeting "Bom dia!" with the date, a streak badge and a gear icon button; an amber-tinted reminder banner (bell icon, "Hoje é dia de treino. Seu lembrete está marcado para 18:00."); the gradient hero card "Próximo treino — 100 Flexões, Semana 1 · Dia 2, 5 séries · 47 flexões" with a white "Começar" button; three stat tiles (treinos, repetições, minutos) in DM Mono; "Seus desafios" cards with progress bars; "Explorar" cards with tinted icon tiles. Bottom navigation with a round gradient center "Treinar" button. Keep text contrast at least 4.5:1.
```

---

**Depois de gerar:** exporte as telas para `design/telas/` e atualize o [PROJECTS.MD](../PROJECTS.MD).
