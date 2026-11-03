# Prompts do Google Stitch — Estante

Cole o **Prompt 1** primeiro para criar o projeto com o sistema visual. Depois use os prompts de tela (2 a 6) um a um, no mesmo projeto, para manter a consistência. Estilo derivado das imagens de `.claude/estilo-referencia/` (apenas visual: paleta, cantos, densidade).

## Prompt 1 — Projeto completo (design system + tela inicial)

```
Design a mobile app called "Estante", a reading tracker with a light social layer, for Brazilian Portuguese readers. It combines a complete bookshelf (Reading, Want to read, Read, Dropped) with a clean, fast, progress-focused interface. UI text in Brazilian Portuguese.

DESIGN DIRECTION
- Tone: calm, warm, premium, bookish but modern. Airy and uncluttered, never childish.
- Background: warm off-white (#F4F1EA). Cards: pure white with very soft, diffused shadows (no hard borders), 20px corner radius. Inner chips and buttons use fully rounded pill shapes.
- Primary color: deep forest green (#2F5D46) for primary buttons, active tab, progress bars and the center action button. Soft green tint (#E3EDE6) for highlighted areas and selected chips. Accent amber (#D98E3F) only for star ratings and the reading streak flame. Text: near-black green (#1F2A24), muted gray-green (#6B766F) for secondary text. Error/destructive: muted brick red.
- Typography: a rounded geometric sans-serif (Poppins or similar) for UI, with weights 400/500/600/700. Book titles use a refined serif (Lora or similar) to evoke reading. Clear hierarchy: large friendly greeting, medium section titles with a small green "View all" link on the right.
- Icons: simple outlined line icons, 1.5px stroke, consistent size (24px), rounded caps. Active tab icons are filled.
- Spacing: 8px grid, 16px screen margins, 12px gaps between cards, comfortable medium density.
- Book covers: portrait 2:3 rectangles, 10px radius, subtle shadow; use realistic generated cover art in varied colors.
- Bottom navigation: 5 items — Início, Estante, Buscar (center, large circular green button with a plus/search icon floating slightly above the bar), Metas, Perfil.

FIRST SCREEN: "Início" (home)
1. Header: avatar at left, greeting "Boa noite, Davi 👋" with small subtitle "Você leu 23 dias seguidos", notification bell at right. Amber flame chip showing the streak "23".
2. Large white card "Lendo agora": cover on the left, title (serif), author, a green progress bar with "212 / 368 páginas · 58%", and a pill button "+ páginas" plus a small "Detalhes" text button. If there is more than one book being read, show a small horizontal pager indicator.
3. Card "Meta de 2026": circular progress ring in green showing "14 de 24 livros", with a line below "Você está 2 livros à frente do ritmo" and a small "Editar meta" link.
4. Section "Quero ler" with a horizontal scroll of 5 book covers and titles underneath.
5. Section "Seus amigos estão lendo" with 3 compact rows: avatar, "Marina terminou *Dom Casmurro*" with 5 amber stars, and time ago.
6. Bottom navigation as described.
```

## Prompt 2 — Estante

```
Using the same Estante design system (warm off-white background, white rounded cards, forest green primary, serif book titles), design the "Estante" (bookshelf) screen.
- Title "Minha estante" with a search icon and a grid/list view toggle at the top right.
- Segmented pill tabs below: "Lendo (3)", "Quero ler (18)", "Lidos (42)", "Abandonados (2)". "Lendo" is selected (filled green pill, white text).
- Sort chip row: "Recentes", "Título", "Autor", "Nota" (selected chip uses soft green tint).
- 3-column grid of portrait book covers. Under each cover: title (serif, 2 lines max), author in muted text. For books being read, a thin green progress bar under the cover with the percentage. For read books, show the amber star rating instead.
- A pill banner at the bottom of the list: "Importar do Skoob ou Goodreads (CSV)".
- Bottom navigation with "Estante" active.
```

## Prompt 3 — Buscar e adicionar livro

```
Using the same Estante design system, design the "Buscar" (search) screen.
- Large rounded search field "Título, autor ou ISBN" with a barcode-scan icon button on the right.
- Filter chips: "Todos", "Português", "Ficção", "Não ficção", "Quadrinhos".
- Result list of white cards: cover at left, title (serif), author, year and page count in muted text, a short rating line, and at the right a green pill button "+ Adicionar" with a chevron. 
- Show one result expanded with a bottom sheet "Adicionar à estante" offering four large selectable options with icons: "Quero ler", "Lendo agora", "Já li", "Abandonei". Primary confirm button "Adicionar".
- Empty state variant: soft illustration of an open book and the text "Procure um livro para começar".
```

## Prompt 4 — Detalhe do livro

```
Using the same Estante design system, design the "Detalhe do livro" screen as a full-height sheet.
- Top: large cover centered with a soft shadow, serif title, author, tags (pages, year, genre) as small pills.
- Status selector as a segmented control: Quero ler / Lendo / Lido / Abandonado (current = Lendo).
- Card "Progresso": slider in green, "Página 212 de 368 · 58%", quick buttons "+10", "+25", "Editar", and a primary button "Registrar sessão de leitura".
- Card "Sua nota": five amber stars with half-star support and a text field "Escreva sua resenha" with a toggle "Resenha pública".
- Card "Anotações e trechos": list of quotes with page numbers and a "+ Adicionar anotação" link.
- Collapsible "Sinopse" and a section "Edições e leituras anteriores".
```

## Prompt 5 — Metas e estatísticas

```
Using the same Estante design system, design the "Metas" screen.
- Hero card with a large circular progress ring in green: "14 / 24 livros", subtitle "Meta de 2026", and a small pill "2 livros à frente do ritmo".
- Row of three compact stat cards: "Páginas lidas 4.812", "Sequência 23 dias" (amber flame), "Tempo médio 38 min/dia".
- Card "Livros por mês": a bar chart with 12 rounded green bars, the current month highlighted darker, clean axis labels.
- Card "Gêneros mais lidos": horizontal stacked bar with a legend using tints of green and amber.
- Button "Retrospectiva 2026" with a sparkle icon.
```

## Prompt 6 — Perfil e listas

```
Using the same Estante design system, design the "Perfil" screen.
- Header with large avatar, name "Davi Borges", handle "@davi", short bio, and a pill button "Editar perfil"; small counters "42 lidos · 128 seguidores · 96 seguindo".
- Segmented tabs: "Estante", "Resenhas", "Listas".
- "Listas" tab: 2-column grid of white cards, each showing a collage of 3 overlapping covers, list title ("Melhores de 2026", "Ficção científica"), and the number of books, plus a card "+ Nova lista".
- A "Compartilhar estante" pill button that generates an image card.
- Bottom navigation with "Perfil" active.
```
