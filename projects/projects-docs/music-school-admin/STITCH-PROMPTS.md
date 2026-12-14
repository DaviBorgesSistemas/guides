# Music School Admin — Prompts Stitch

![Music School Admin: painel da escola de música](assets/banner.svg)

Prompts em inglês para o Google Stitch, gerados a partir dos tokens do design system "Melodic Enterprise" ([design.json](design/design.json)), do [logo](assets/logo.svg) e das telas da [ARQUITETURA.md, Parte 5](ARQUITETURA.md). Nomes, valores e textos dos prompts são fictícios.

**Como usar:** cole primeiro o **Design System** (abaixo) em um projeto novo do Stitch; depois gere uma tela por vez colando o prompt da tela. Cada prompt repete o essencial do estilo para funcionar isolado.

## Projeto no Stitch

O link de projeto que constava aqui (`7177640488207648010`) não pôde ser confirmado e foi removido, junto com a thumbnail (era um link temporário do Google). Os 22 prompts foram rodados no Stitch em 2026-12-14 (link do novo projeto: _a registrar aqui_).

## Quais prompts

| Grupo | Prompts | Origem |
|---|---|---|
| Painel e portais (14 telas da Parte 5, mais Relatórios) | 1 a 15 | [ARQUITETURA.md](ARQUITETURA.md) |
| Telas extras da versão anterior (L'Harmonie) | 16 a 22 | [design/referencia/](design/referencia/), ver a seção 3.1 do [DOCUMENTACAO.md](DOCUMENTACAO.md) |

O Relatórios (prompt 13) vem das telas de referência; o Financeiro já traz a aba de relatórios financeiros.

---

## Design System (colar primeiro)

```
Create a desktop-first design system for "Music School Admin", a management system for a music school (conservatory): secretary and coordinators manage students, guardians, instructors, classes, enrollments, schedule, attendance, payments, materials, assessments and recitals. Responsive: tablet with a 72px icon sidebar, mobile with bottom navigation for the instructor and student/guardian portals. All UI text in Brazilian Portuguese.

LOOK & FEEL: "Melodic Enterprise" — Material Design 3 structure with a classic-modern feel: the authority and elegance of a conservatory combined with the clarity of a modern SaaS dashboard. Calm, precise, premium. Gold is used sparingly for the main action and prestige moments. Own identity; light theme only. No neon, no glassmorphism, no heavy shadows.

COLORS
- Primary Deep Indigo #170338 (container and hover #2D1B4E): sidebar, headers, primary buttons, key icons.
- Secondary Gold #735C00, container #FED65B: main CTAs ("Nova matrícula", "Registrar pagamento"), "paid/confirmed" badges, progress and recital highlights.
- Background #F8F9FA; cards #FFFFFF; hairlines #E3E3E8.
- Text #1A1A1A; muted text #6B6B6B.
- Semantic: success #2E7D32 (paid, present, active), warning #B45309 (pending), error #C62828 (overdue, cancelled, absent).

TYPOGRAPHY
- Headings, section and card titles, KPI values, logo wordmark: EB Garamond 500/600.
- Body, labels, table data and buttons: Inter 400/500/600.

SPACING, SHAPE & ELEVATION
- 8px grid. Content container max width 1440px, 32px side padding.
- Radii: cards and panels 16px; buttons, inputs and badges 8px.
- Cards: 1px hairline and a faint shadow 0 1px 3px rgba(23,3,56,0.08). Only drawers, modals and menus get a stronger shadow.

COMPONENTS
- Sidebar: fixed 280px, Deep Indigo, logo on top, items in Inter 500 with icons (Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações); active item with #2D1B4E fill and a 3px gold left border; collapsible to 72px icons only.
- Topbar: breadcrumb left, centered global search, notification bell with unread dot and user avatar right.
- StatusBadge (pill 8px): green / amber / red tints with matching text. KPICard: icon, small uppercase label, big EB Garamond value, variation arrow. DataTable: sticky header, sortable columns, row hover fill #F8F9FA, pagination. ClassCard with occupancy bar in gold. StepperWizard (numbered steps, gold check when done). EmptyState (illustration + text). NotificationDropdown. Toasts at top right with semantic icon.
- Buttons: primary (indigo fill, white text), CTA (gold fill #FED65B with #170338 text), outline, text link. 40px tall, 8px radius. Inputs 44px, white fill, 1px hairline, focus 1.5px indigo, error 1px #C62828 with helper text.
- Tabs with a 2px gold underline on the active tab. Chips with indigo tint for selected.
- Loading skeletons in the exact shape of rows, KPI cards and avatars.
- Icons: outline, 1.75px stroke, rounded caps.

MOTION: tabs and wizard steps fade + slide 200ms; drawers slide in from the right over a dimmed overlay; hover on table rows lifts slightly; primary buttons darken on hover.

LOGO: three gold ascending notes on a five-line staff over Deep Indigo; the staircase of notes reads as a growth chart. Wordmark "Music School Admin" in EB Garamond 600.
```

---

## 1. Login

```
Design the LOGIN screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Split screen. Left half: deep indigo #170338 background with a subtle gold music-staff texture and faint instrument silhouettes, the logo mark (three gold notes climbing a five-line staff) and the tagline "Gestão com a elegância de um conservatório" in EB Garamond. Right half on white: logo, title "Entrar" (EB Garamond 32px), inputs "E-mail" and "Senha" (eye icon), solid gold "Entrar" button full width, link "Esqueci minha senha". No sign-up link: accounts are created only by the admin. Show an inline error variant in a small inset: "E-mail ou senha incorretos" under the password input.
```

---

## 2. Dashboard (admin)

```
Design the ADMIN DASHBOARD screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Topbar: breadcrumb left, global search centered, notification bell with unread dot and user avatar right. Title "Visão geral" (EB Garamond) and a gold "+ Nova matrícula" button.
1. Four KPI cards in a row, each with icon, small uppercase label, big EB Garamond value and a green/red variation arrow: "Alunos ativos" 412 (+2,4%), "Receita do mês" R$ 42.560 (+1,1%), "Inadimplência" 6,2% (red), "Turmas ativas" 38. Values must fit inside the cards without overflow.
2. Area line chart "Receita nos últimos 12 meses" in indigo with a soft fill (about two thirds of the width).
3. Right card "Próximas aulas de hoje": compact rows with time, class name, instructor, room chip; one cancelled row struck through in muted red.
4. Table "Pagamentos pendentes" (5 rows: student, class, due date, amount, status badge) with link "Ver todos".
5. Feed "Atividade recente": new enrollment, payment received, class rescheduled, each with icon and relative time.
6. Optional small card "Ações pendentes" with two items: "3 cobranças vencidas" (red outline) and "2 pedidos de reagendamento".
```

---

## 3. Alunos (listagem)

```
Design the STUDENTS LIST screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Title "Alunos" and a gold "+ Novo aluno" button on the right. Filter bar: search by name, status select, instrument select, chips "Todos / Ativos / Inativos / Menores / Inadimplentes".
Dense data table with sticky header and sortable columns: avatar + name, instrument(s), class(es), status badge (Ativo green, Inativo gray, Inadimplente red), guardian (only for minors), last class date, row actions (view, edit, inactivate). 8 realistic rows (Clara Schumann, Violino; Theo Martins, 12 anos, Piano with guardian Renata Martins; ...). Row hover: faint #F8F9FA fill and a lift. Pagination at the bottom "1–8 de 412".
```

---

## 4. Nova matrícula (wizard)

```
Design the NEW ENROLLMENT WIZARD screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Horizontal stepper at the top: 1. Dados do aluno, 2. Responsável (only if minor), 3. Escolher turma, 4. Confirmar pagamento. Show STEP 3 active with steps 1 and 2 completed (gold check).
Centered card (max 720px): heading "Escolha a turma" and a grid of selectable class cards, each with instrument icon, class name, instructor avatar and name, recurring schedule ("Seg e qua, 18h"), seats bar "8/10 vagas" in gold, monthly price, one card selected (indigo border and gold check), one card full "Turma lotada" disabled. Footer inside the card: "Voltar" secondary and "Continuar" primary. Add a small inset showing step 4 summary with the final gold "Confirmar matrícula" button.
```

---

## 5. Perfil do aluno

```
Design the STUDENT PROFILE screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Breadcrumb "Alunos > Perfil". Header card: large round avatar, name "Clara Schumann" (EB Garamond), "Violino (principal)", badges "Nível avançado IV" and "Matrícula: set/2021", buttons "Mensagem" (primary) and "Editar" (outline).
Tabs: Visão geral (active), Matrículas, Frequência, Pagamentos, Avaliações, Notas do instrutor.
Visão geral content: "Dados de contato" card (e-mail, phone, guardian / emergency contact), "Progresso atual" card with progress bar "Domínio do nível IV — 75%" and a "No ritmo" badge plus two repertoire chips (Partita nº 2 em Ré menor — J.S. Bach; Concerto para violino em Mi menor — Mendelssohn), "Disponibilidade" chips, "Sessões recentes" list with a green check, and a warm cream "Notas do instrutor" card with a quote and author.
```

---

## 6. Turmas

```
Design the CLASSES screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Title "Turmas", segmented toggle Grade / Lista (Grade selected), instrument and instructor filters, gold "+ Nova turma" button.
Grid of class cards: class name, instrument icon, instructor avatar and name, recurring schedule, occupancy "8/10 vagas" with a gold progress bar, monthly price, status badge. Include a full class (10/10, "Lotada" badge) and an individual class (1/1).
Also show the "Nova turma" modal over a dimmed background in an inset: instrument, instructor, type (Individual / Grupo), capacity, recurring schedule, monthly price, and a red inline warning "Conflito de horário: Prof. Dubois já tem aula às 18h".
```

---

## 7. Agenda

```
Design the SCHEDULE screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Weekly calendar (Google-Calendar style) with day columns Seg–Sáb, hour rows 8h–21h, blocks colored per instrument (legend on top) and an instructor filter. Current day highlighted with a gold header.
On the right, a slide-in drawer (overlay dimmed) for the selected session: class name, date and time, room, enrolled students list, and buttons "Registrar presença" (gold), "Reagendar" and "Cancelar aula" (red text).
Add a second frame, "Registrar presença": list of students with avatar, a Presente / Ausente toggle (green / red) and an observation field, with "Salvar presença" button.
```

---

## 8. Financeiro

```
Design the FINANCE screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Three KPI cards: "Total a receber", "Recebido no mês", "Inadimplência total" (red). Tabs: Cobranças (active) and Relatórios.
Cobranças: table with student, class, reference month, amount, due date, status badge (Pendente amber, Pago green, Atrasado red) and a "Marcar como pago" action. Show a small modal in an inset asking the payment method (Pix, Boleto, Cartão, Dinheiro) with a gold "Confirmar" button.
Relatórios (second frame): bar chart "Receita por instrumento" (Piano, Violino, Violão, Canto, Flauta) in indigo and gold, and a line chart "Inadimplência ao longo do tempo" with a red line. All currency in R$.
```

---

## 9. Materiais

```
Design the MATERIALS screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Title "Materiais didáticos", class selector on top and a gold "+ Enviar material" button. List of files grouped by class: file-type icon (PDF sheet music, audio, video), title, author, upload date, size, download button. Show a drag-and-drop upload modal in an inset with a dashed gold border, title field, class select and progress bar of a file being uploaded.
```

---

## 10. Avaliações

```
Design the ASSESSMENTS screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Left card "Nova avaliação": selects for student and class, date, two sliders 0–10 for "Nota técnica" and "Nota teórica" with the numeric value shown in EB Garamond, a comments textarea and a gold "Salvar avaliação" button.
Right: "Progresso do aluno" with a line chart of both grades over time (indigo and gold lines) and a timeline of previous assessments (date, grades, comment excerpt, instructor).
```

---

## 11. Eventos e recitais

```
Design the EVENTS screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Title "Eventos e recitais" and a gold "+ Novo evento" button. Grid of event cards: illustrated top (stylized sheet music or stage), EB Garamond title ("Recital de Primavera"), date, venue, attendance counter "24/40" with a gold bar and a status badge.
Second frame: event detail with full info, enrolled-students list (avatar, name, class, remove) and a "Inscrever aluno" button.
```

---

## 12. Configurações

```
Design the SETTINGS screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Tabs: Perfil (active), Escola, Usuários e permissões, Notificações. Perfil: avatar upload, name, e-mail, "Trocar senha" section (current, new, confirm). Include a second frame for "Usuários e permissões": table of admins and instructors with a role badge and "Convidar usuário" button, plus "Notificações" toggles (lembrete de aula 24 h antes, aviso de cobrança vencida, nova matrícula, turma lotada).
```

---

## 13. Relatórios

```
Design the REPORTS screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Title "Relatórios" with period selector and an "Exportar" button (CSV / PDF). Cards: "Frequência por turma" (horizontal bars), "Matrículas por mês" (columns), "Inadimplência por faixa de atraso" (donut with 1–15, 16–30, 30+ days) and a table "Evasão" with student, last class and reason. Keep numbers realistic and fitted inside the cards.
```

---

## 14. Portal do instrutor (mobile)

```
Design the INSTRUCTOR PORTAL, screen "Minha agenda de hoje" of "Music School Admin", a management system for a music school (mobile 375x812, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E), Gold #735C00 with container #FED65B for the main call-to-action, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, bottom navigation instead of the sidebar, very soft shadows only.

Top bar with the school logo mark and the avatar. Greeting "Bom dia, Prof. Dubois" in EB Garamond and the date. Vertical list of today's classes as cards: time, class name, room or "Online" chip, number of students, quick button "Registrar presença" (gold); the next class is highlighted with indigo border and a "Em 15 min" badge. Bottom navigation (Agenda active, Minhas turmas, Alunos, Perfil).
```

---

## 15. Portal do aluno e responsável (mobile)

```
Design the STUDENT / GUARDIAN PORTAL, screen "Início" of "Music School Admin", a management system for a music school (mobile 375x812, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E), Gold #735C00 with container #FED65B for the main call-to-action, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, bottom navigation instead of the sidebar, very soft shadows only.

Top bar with logo and a dependent switcher chip for guardians ("Theo ▾"). Large highlighted card "Próxima aula": Violino — hoje, 16h, Prof. Chen, "Entrar na aula" gold button if online. Card "Mensalidade de dezembro" with a status badge (Pago green / Pendente amber) and amount. Section "Materiais recentes" as a horizontal scroll of cards (partitura, vídeo, áudio) and quick actions (Cronômetro de estudo, Mensagem ao professor, Agenda completa). Bottom navigation (Início active, Minhas aulas, Pagamentos, Materiais).
```

---

## 16. Aula online (lista)

```
Design the ONLINE CLASSES LIST screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Title "Aulas online". Tabs "Ao vivo e agendadas" (active) and "Gravadas". Rows/cards: instrument icon, class name, instructor, date and time, a "Começa em 15 min" or "AO VIVO" badge (gold), participants count and a gold "Entrar" button; past rows show a duration and a "Assistir gravação" link. Filters by instrument and instructor.
```

---

## 17. Sala de aula virtual

```
Design the VIRTUAL CLASSROOM screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Full-width video stage with the instructor large and student thumbnails in a strip below; control bar at the bottom (microfone, câmera, compartilhar tela, partitura, levantar a mão, gravar, sair in red). A collapsible right panel with tabs "Partitura" (sheet music viewer with page controls), "Chat" and "Participantes". Header with class name, elapsed time and a red "Gravando" dot. Dark indigo chrome around the video, EB Garamond only on the title.
```

---

## 18. Aulas gravadas

```
Design the RECORDED CLASSES HISTORY screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Title "Histórico de aulas gravadas". Grid or table of recordings with video thumbnail, class, instructor, date, duration, view count and actions (assistir, baixar, compartilhar com a turma). Search and filters by class and period; an empty-state variant with an illustration and the text "Nenhuma gravação por aqui ainda".
```

---

## 19. Biblioteca musical

```
Design the MUSIC LIBRARY screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Title "Biblioteca musical", search bar, filter chips (Partituras, Áudios, Vídeos, Guias), instrument and level selects and a gold "+ Enviar material" button. Grid of material cards: cover image (sheet music, score cover), type chip, title (EB Garamond), composer or author, instrument, level, and a bookmark icon to add to a collection. Left column "Minhas coleções" with 3 collections and a "+ Nova coleção".
```

---

## 20. Visualizador de material

```
Design the MATERIAL VIEWER screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Reader view of a PDF score: large page in the center with zoom and page controls, a left strip of page thumbnails, a right panel with details (title, composer, instrument, level, uploaded by), "Adicionar à coleção", "Baixar" and an annotations list. For audio and video materials show a compact player bar variant at the bottom.
```

---

## 21. Perfil e painel do instrutor

```
Design the INSTRUCTOR PROFILE and DASHBOARD screen of "Music School Admin", a management system for a music school (desktop 1440x900, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E) for sidebar and primary buttons, Gold #735C00 with container #FED65B for the main call-to-action and premium highlights, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, fixed 280px indigo sidebar with a gold left border on the active item, content max width 1440px, very soft shadows only. Sidebar items: Dashboard, Alunos, Instrutores, Turmas, Matrículas, Agenda, Financeiro, Materiais, Avaliações, Eventos, Configurações (the item of the current screen active).

Header with avatar, name "Prof. Yehudi Menuhin", instruments, badges (Violino, Viola), hourly rate hidden for non-admins and buttons "Mensagem" and "Editar". KPI cards: alunos ativos, aulas no mês, frequência média, avaliação média. Weekly mini-schedule, "Minhas turmas" list with occupancy bars and "Alunos que precisam de atenção" (low attendance, overdue assessment).
```

---

## 22. Onboarding do aluno

```
Design the STUDENT ONBOARDING screen of "Music School Admin", a management system for a music school (mobile 375x812, Brazilian Portuguese UI), following the "Melodic Enterprise" system: Deep Indigo #170338 (container #2D1B4E), Gold #735C00 with container #FED65B for the main call-to-action, background #F8F9FA, white cards, text #1A1A1A / muted #6B6B6B, success #2E7D32, warning #B45309, error #C62828, EB Garamond 500/600 for titles and Inter for UI, 8px grid, cards 16px radius, buttons and inputs 8px radius, bottom navigation instead of the sidebar, very soft shadows only.

First-access flow after the "define your password" e-mail, shown as 3 phone frames side by side. Frame 1: welcome with the school logo and "Bem-vindo à [nome da escola]", password creation with strength meter. Frame 2: "Seu instrumento e nível" with instrument cards and level chips. Frame 3: "Pronto!" with the next class card and a gold "Ir para o início" button. Progress dots at the top.
```

---

**Depois de gerar:** exporte as telas do Stitch para `design/telas/` (HTML e PNG) e atualize a coluna "Telas do Stitch na pasta" do [PROJECTS.MD](../PROJECTS.MD).
