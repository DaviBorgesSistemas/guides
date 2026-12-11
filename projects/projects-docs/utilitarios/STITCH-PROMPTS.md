# Utilitários — Prompts Stitch

Prompts em inglês para o Google Stitch, gerados a partir do site atual ([index.html](index.html), as ferramentas em `combustivel/`, `parcelar/`, `rachar/`, [autofin/](autofin/) e [santo-novela/](santo-novela/)) e dos tokens de [design/design.json](design/design.json), [shared/base.css](shared/base.css) e [shared/ui.css](shared/ui.css): cores, componentes, textos e dados reais. Os rótulos e textos de interface citados nos prompts foram conferidos contra o HTML das páginas (o AutoFin, já com carro, imóvel e outro bem). Os números de exemplo vêm da própria página ou do `calc.js`.

**Como usar:** cole primeiro o **Design System** em um projeto novo do Stitch; depois gere uma tela por vez. **O Stitch gera um tamanho de tela por vez**, então cada tela tem **dois prompts rotulados, "Mobile 375x812" e "Desktop 1280x800"**, e cada um descreve só o seu layout: gere os dois e compare. Cada prompt repete o essencial do estilo para funcionar isolado. No desktop (conteúdo de até 1120px) as ferramentas têm **duas colunas** (formulário à esquerda, resultado fixo à direita) e o início tem **grade de 3 colunas**; no celular tudo vira coluna única, com o resultado logo abaixo do formulário (no AutoFin, uma barra fixa no rodapé). Os ícones são **SVG de traço** (nada de emoji). O estilo de referência (verde, cartões brancos suaves, controle ativo em tinta escura) já está embutido nos prompts.

**Telas:** 1 Início · 2 AutoFin (2a Carro, com o seletor de tipo; 2b Imóvel; 2c Outro bem; 2d Resultado e tabela de amortização; 2e Conferir o vendedor) · 3 Álcool ou gasolina · 4 À vista ou parcelado · 5 Rachar a conta · 6 Santo, novela, literatura · 7 Estados e tema escuro.

---

## Design System (colar primeiro)

```
Create a responsive web design system (mobile-first 375px; desktop 1280px with a content width of up to 1120px) for "Utilitários", a small site of everyday money and decision tools: financing a car, a home or any other good (with a full amortization table), ethanol vs gasoline, cash vs installments, splitting a restaurant bill, baby names by birth date. No sign-up, no backend: everything is calculated in the browser, results appear instantly and are explained in plain Portuguese. All UI text in Brazilian Portuguese.

LOOK & FEEL: clean, calm and professional, like a pocket calculator that explains itself. Soft green-tinted page, white cards with a 1px hairline border and a gentle layered shadow, moderate rounded corners, a strict 4px spacing scale, large friendly numbers. Active controls and the primary button are filled in dark ink (not in the accent color); the accent color appears only as a thin top rule on the result card, the icon tile, the small uppercase kicker, the focus ring and the key number. Each of the five tools owns one accent color so the user always knows where they are. Light and dark themes, switched by a round icon button (moon / sun) in the header. NO emojis anywhere: all icons are consistent 24px stroke SVG icons (1.75px stroke, round caps and joins, Lucide-like): car, house, box (package), fuel pump, credit card, receipt, open book, arrow, check, alert, info, calendar, trash, plus, chevron.

COLORS (light)
- Page background #EAF0EE; secondary fill #F3F6F5; cards #FFFFFF; hairline border #DCE5E2, stronger border #BCCAC6.
- Text #1B2A2E; muted text #526367 (AA contrast on page and cards). Ink for active controls and primary button #1B2A2E with white text.
- Site accent (home hero, brand) #0F7A5A to #0A4B3A gradient. Success #09723D, warning #A34A07, danger #B83550 (each also used as 13% tint backgrounds for pills and alerts).
- Tool accents: AutoFin #0F9D54 (green), Combustível #D97706 on the home tile and #B45309 (darker, AA text contrast) on its own page (amber), Parcelar #2563EB (blue), Rachar #C2415B (rose), Santo-novela #7C5CD6 (violet). A tool page uses only its own accent for the icon tile (13% tint + 22% border), the kicker, the focus ring and the main result highlight.
COLORS (dark)
- Page #1F2A2F; cards #2A373D; secondary fill #34444B; borders #3D4E56 / #52656D; text #EEF3F2; muted #A8B8BD; success #35D585; warning #F5B44A; danger #FF8FA5; accents are lightened ~48% toward white for text. Ink for active controls is light #EEF3F2 with dark text. No shadows in dark, borders only.

TYPOGRAPHY: system UI sans-serif (-apple-system, Segoe UI, system-ui); no web fonts. Scale 12 / 14 / 16 / 18 / 22 / 30 / 48px. Page titles 30px bold, letter-spacing -0.03em; hero title up to 48px; body 16px / 1.55 (15px for descriptions); small kickers 12px uppercase, letter-spaced 0.1em, bold. All money and result figures use tabular numerals (a monospaced-feeling numeric face in tables and stat rows); the big result number is 34-48px bold in the tool accent.

SPACING & SHAPE: spacing scale 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64; page gutter 16px mobile, 24px tablet, 32px desktop. Radii 10px (inputs), 14px (tiles, stat boxes), 18px (cards), 24px (hero), full pill for buttons and chips. Cards: white, 1px hairline border, shadow 0 1px 2px rgba(20,50,40,.05) + 0 6px 14px -8px rgba(20,50,40,.14); the result card uses the stronger 0 2px 4px + 0 18px 32px -18px rgba(20,50,40,.28). Touch targets at least 44px. Focus ring 2px in the accent with 2px offset. Subtle motion only (cards rise in with a short stagger, arrow nudges on hover); respect reduced motion.

LAYOUT: sticky header 64px (brand mark + "Utilitários", breadcrumb with the tool name, round theme button) over a hairline. Desktop tool pages: a compact page head (56px accent icon tile, kicker, 30px title, one-line subtitle), then two columns - form cards on the left, a sticky result card (up to 440px) on the right. Mobile: a single column with the result card right below the form. The page never scrolls sideways; wide tables scroll inside their own box.

COMPONENTS
- Header: left a 32px ink rounded square with a 2x2 grid icon + "Utilitários" (name hidden on small mobile when a breadcrumb is shown), then "› Tool name", right the 44px round theme button.
- Tool card (home): white card, 52px rounded icon tile tinted with the tool color and a stroked SVG icon, small uppercase category on the right, bold 22px title, one-line muted description, a hairline and a footer row with an action label and a 32px round arrow button that turns ink on hover. The first card (AutoFin) is wider (spans 2 of 3 columns on desktop) and shows three small tags in the footer.
- Home hero: deep green gradient card with a faint 32px grid pattern, kicker, 48px title, one-line subtitle, three stats in tabular numerals (5 ferramentas · 0 cadastros · 100% no seu aparelho) and, on desktop, a loose cluster of five glass icon tiles on the right.
- Value strip: one white card divided into three columns (stacked on mobile), each with a 44px outlined icon tile (shield-check, phone, chat), a bold title and a muted sentence.
- Form field: 14px semibold label above; 48px tall input with 10px radius, light fill, 1px border #BCCAC6, and inline prefix ("R$") and suffix ("/litro", "km/l", "% ao mês", "% ao ano", "anos", "meses", "x") in muted text; focus = accent border + 3px soft ring on white; error = rose border, rose tint and a message with an alert icon below; disabled = 55% opacity; helper text 13px muted under the field; optional fields say "(opcional)" in the label; numeric keypad on mobile.
- Select: same field style with a chevron icon on the right.
- Chips and toggles: pill chips 44px tall; selected = filled dark ink. Switch: 44x26 track, ink when on.
- Type selector (AutoFin): three equal tiles in a row, each with a 22px icon above a short label (Carro, Imóvel, Outro bem); the selected tile is filled in dark ink, the others are outlined; it stays three columns even at 375px.
- Slider with synced number field (AutoFin entry and interest rate).
- Primary button: dark ink pill, white semibold text, 44-48px tall, optional leading 18px icon; full width on mobile where it is the main action. Secondary: light fill with hairline border. Icon button 44px round.
- Result card: 4px accent rule on top, row with kicker "RESULTADO" and a status pill (check icon + short label), the verdict in one bold 22px sentence, the key number huge in the accent, one muted explanation sentence, then a visual comparison (meter or bars) and 2-column stat boxes (14px radius, light fill, label 12px muted over a bold tabular value; the winning box gets an accent border and tint).
- Empty state: dashed hairline box, 56px round icon tile, bold title, one muted sentence. Error state: same box with rose dashed border, rose-tint icon and the message.
- Meter: 14px bar with a green zone up to the limit, a filled bar to the current value, an ink tick at the limit and a 0% / limit / 100% scale.
- Verdict banner and alerts: green, amber or rose tint with a round check / alert / x icon and a one-line message; alert list items are white cards with a 6px colored left border (green, amber, rose or blue for information).
- Reference note: muted text on a light-fill rounded box, used for "valores de referência" disclaimers.
- Stacked bar for cost composition (down payment / financed / interest and fees), with a legend.
- Amortization table: a white card with a header row (columns Nº, Prestação, Juros, Amortização, Saldo devedor, plus Seguros e taxa and Total do mês for real estate), 12px uppercase muted headers, tabular numerals, right-aligned money, interest in rose, hairline row separators, sticky header and sticky first column, scrolling inside a box about 360px tall (also horizontally on mobile); a "Copiar tabela (CSV)" secondary pill button above it.
- Accordion: white card with a chevron that rotates when open, 44px min height.
- Glossary hint: underlined dotted term with a small "?" badge that opens a modal sheet (bottom sheet on mobile, centered dialog on desktop).
- Footer line: "Utilitários · contas e decisões rápidas" and "Nada sai do seu aparelho", over a hairline.

Tone: practical, plain-spoken, reassuring; never financial jargon without an explanation next to it.
```

---

## 1. Início

**Mobile 375x812**

```
Design the home screen of "Utilitários" at 375x812 (mobile only, single column). Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px.

LAYOUT (mobile): everything in one column with 16px gutters. The hero is full width with the three stats in a row below the subtitle; no icon cluster. The five tool cards are stacked one per row, all the same width (AutoFin keeps its three tags in the footer, wrapping to two lines if needed). The value card stacks its three parts vertically with hairlines between them.

Header (sticky): a 32px dark-ink rounded square with a 2x2 grid icon and the wordmark "Utilitários" on the left, the round theme button on the right.
Hero: deep green gradient card (#0F7A5A to #0A4B3A) with a faint grid pattern; small uppercase kicker "Cinco ferramentas", big title "Contas e decisões rápidas", subtitle "Sem cadastro: os cálculos são feitos no seu navegador e o resultado vem explicado."; three stats in tabular numerals: "5 ferramentas", "0 cadastros", "100% no seu aparelho".
Tool cards, each with a 52px icon tile tinted with the tool color, small uppercase category at the top right, bold title, muted one-liner, a hairline and a footer with an action label and a 32px round arrow button:
- Car icon · FINANCIAMENTO · AutoFin - "Quanto o financiamento de carro, imóvel ou outro bem custa de verdade." (green #0F9D54); footer tags "Carro, imóvel e outros", "Price, SAC e CET", "Tabela de amortização"
- Fuel pump icon · COMBUSTÍVEL · Álcool ou gasolina - "Qual compensa hoje no seu carro." (amber #D97706) · "Comparar"
- Credit card icon · COMPRAS · À vista ou parcelado - "O juro escondido nas parcelas." (blue #2563EB) · "Comparar"
- Receipt icon · CONTAS EM GRUPO · Rachar a conta - "Cada um paga o que consumiu." (rose #C2415B) · "Dividir"
- Open book icon · NOMES DE BEBÊ · Santo, novela, literatura - "Nomes de bebê pela data de nascimento." (violet #7C5CD6) · "Descobrir"
Below the cards, one white card in three parts, each with a 44px outlined icon tile: shield-check "Sem cadastro - Abriu, preencheu, viu o resultado. Nada para criar nem confirmar.", phone "Tudo no seu aparelho - Os cálculos rodam no navegador e nenhum dado sai do celular ou do computador.", chat "Em português simples - Cada resultado vem explicado, sem jargão e sem letras miúdas."
Footer over a hairline: "Utilitários · contas e decisões rápidas" and "Nada sai do seu aparelho".
Press state of a card: lifts 3px, border takes a tint of the tool color, the arrow button turns dark ink.
```

**Desktop 1280x800**

```
Design the home screen of "Utilitários" at 1280x800 (desktop only). Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px.

LAYOUT (desktop): content centered, 1120px wide. The hero is a wide card with the text on the left and, on the right, a loose cluster of five translucent glass icon tiles (car, fuel pump, credit card, receipt, open book). The tool cards sit in a 3-column grid: AutoFin spans 2 columns (wider), then Álcool ou gasolina, À vista ou parcelado, Rachar a conta and Santo, novela, literatura fill the next cells. The value card is split into three columns side by side.

Header (sticky): a 32px dark-ink rounded square with a 2x2 grid icon and the wordmark "Utilitários" on the left, the round theme button on the right.
Hero: deep green gradient card (#0F7A5A to #0A4B3A) with a faint grid pattern; small uppercase kicker "Cinco ferramentas", big title "Contas e decisões rápidas", subtitle "Sem cadastro: os cálculos são feitos no seu navegador e o resultado vem explicado."; three stats in tabular numerals: "5 ferramentas", "0 cadastros", "100% no seu aparelho".
Tool cards, each with a 52px icon tile tinted with the tool color, small uppercase category at the top right, bold title, muted one-liner, a hairline and a footer with an action label and a 32px round arrow button:
- Car icon · FINANCIAMENTO · AutoFin - "Quanto o financiamento de carro, imóvel ou outro bem custa de verdade." (green #0F9D54); footer tags "Carro, imóvel e outros", "Price, SAC e CET", "Tabela de amortização"
- Fuel pump icon · COMBUSTÍVEL · Álcool ou gasolina - "Qual compensa hoje no seu carro." (amber #D97706) · "Comparar"
- Credit card icon · COMPRAS · À vista ou parcelado - "O juro escondido nas parcelas." (blue #2563EB) · "Comparar"
- Receipt icon · CONTAS EM GRUPO · Rachar a conta - "Cada um paga o que consumiu." (rose #C2415B) · "Dividir"
- Open book icon · NOMES DE BEBÊ · Santo, novela, literatura - "Nomes de bebê pela data de nascimento." (violet #7C5CD6) · "Descobrir"
Below the cards, one white card in three parts, each with a 44px outlined icon tile: shield-check "Sem cadastro - Abriu, preencheu, viu o resultado. Nada para criar nem confirmar.", phone "Tudo no seu aparelho - Os cálculos rodam no navegador e nenhum dado sai do celular ou do computador.", chat "Em português simples - Cada resultado vem explicado, sem jargão e sem letras miúdas."
Footer over a hairline: "Utilitários · contas e decisões rápidas" and "Nada sai do seu aparelho".
Hover state of a card: lifts 3px, border takes a tint of the tool color, the arrow button turns dark ink.
```

---

## 2. AutoFin

O AutoFin tem um seletor **"O que você vai financiar?"** (Carro, Imóvel, Outro bem). Cada tipo troca os passos do formulário; o resultado, a tabela de amortização e o glossário são comuns. Gere 2a a 2e, cada uma em Mobile e Desktop.

### 2a. AutoFin: seletor de tipo e simular Carro

**Mobile 375x812**

```
Design the "AutoFin" screen at 375x812 (mobile only), top of the page, with the type 'Carro' selected. Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent green #0F9D54 (icon tile, kicker, focus ring, key number); step-number circles in green #0F7A5A.

LAYOUT (mobile): single column, 16px gutters. Sticky header, two rows: row 1 = 32px ink rounded square with a 2x2 grid icon, '› AutoFin', round theme button on the right; row 2 = horizontally scrollable text links 'Simular', 'Resultado', 'Conferir vendedor', 'Perguntas', 'Seus direitos', 'Glossário' with a fade at the right edge. Fixed bottom bar (white, hairline top border, 3px green top rule): small label 'Parcela' over bold 'R$ 2.819', small label 'Total pago' over bold 'R$ 161.325', and a dark-ink pill button 'Detalhes'. No side summary on mobile. Cards stack vertically with 16px gaps; the money fields and the interest-rate field are full width; the six term tiles form a 3-column grid (2 rows); chips wrap onto several lines.

Hero card (deep green gradient #0F7A5A to #0A4B3A with a faint 32px grid pattern): kicker 'Financiamento de carro, imóvel e outros bens', title 'Vai financiar? Descubra quanto vai realmente custar.', subtitle 'Escolha o que você vai financiar e responda poucas perguntas. Mostramos, em português claro, o total que você vai pagar e a tabela de amortização. No carro, também conferimos se a proposta do vendedor é justa.', and three translucent pills with a check icon: 'Grátis e sem cadastro', 'Seus dados ficam só neste aparelho', 'Sem letras miúdas'.
Card without a step number: title 'O que você vai financiar?' and muted line 'Os três usam a mesma conta (Price ou SAC); mudam os campos, os encargos e os avisos.' Below it a segmented selector of three equal tiles, each with a 22px stroke icon above a label: car icon 'Carro', house icon 'Imóvel', box icon 'Outro bem'. The selected tile is filled in dark ink with white text, the others are outlined. Selected tile: 'Carro'.

Step cards with a 34px numbered green circle and a 19px bold title with a muted line:
1. 'Qual carro você quer comprar?' (muted: 'Digite o nome e o preço anunciado pela loja. Pode colocar mais de um carro para comparar.'). Rows on a light fill: a 26px colored dot (the car's chart color), a text field 'Onix Plus Premier 1.0 Turbo' and a money field with prefix 'Preço R$' '111007'; two more rows 'City LX' '111015' and 'Versa Advance' '110269', each with a 44px round 'x' icon button; below, a dashed full-width button '+ Comparar com outro carro'.
2. 'Quanto você dá de entrada?' (muted: 'É o dinheiro que você paga na hora. Quanto maior, menos juros você paga depois.'). A green slider (0 to 80%) synced with a money field 'R$ 26000'; chips 'Sem entrada', '10% do carro', '20% do carro', '30% do carro', '40% do carro'; a muted sentence on a light fill: 'Você dá R$ 26.000 do seu bolso (23,6% do carro mais barato) e financia o resto.'
3. 'Em quantas vezes quer pagar?' (muted: 'Toque no prazo. Embaixo de cada um mostramos a parcela e o total que você pagaria.'). Six tiles '12x', '24x', '36x', '48x', '60x', '72x', each with the monthly installment ('R$ 8.119/mês') and the total ('total R$ 123.429') in small text; '48x' selected in dark ink; a note '48 parcelas = 4 anos pagando. Mais parcelas deixam cada parcela menor, mas você paga bem mais juros no total. Compare os totais nos botões acima.'
4. 'Qual a taxa de juros?' (muted: 'Se o vendedor já falou, digite abaixo. Se não, deixe a média do mercado e depois confira a proposta dele.', with 'média do mercado' underlined and a small '?'). A green slider synced with a number field '1,97' and suffix '% ao mês'; chips '0,99% — promoção da montadora', '1,30% — excelente histórico', '1,69% — bom histórico', '1,97% — média do mercado' (selected), '2,20% — histórico ruim', '2,50% — histórico muito ruim'; the sentence '1,97% ao mês equivale a 26,4% ao ano. A média do mercado é 1,97% ao mês.' and a green pill with a check icon 'Na média do mercado ou abaixo'.
5. A card with a small gray 'extra' pill: 'Quer que a gente avise se a parcela pesar no seu bolso?' (muted: 'Opcional. Informe quanto você ganha por mês.'), a money field with placeholder 'Renda mensal', and a collapsed section 'Opções avançadas (IOF, tarifas, seguro, tipo de parcela)'.
```

**Desktop 1280x800**

```
Design the "AutoFin" screen at 1280x800 (desktop only), top of the page, with the type 'Carro' selected. Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent green #0F9D54 (icon tile, kicker, focus ring, key number); step-number circles in green #0F7A5A.

LAYOUT (desktop): content 1120px wide, two columns - the cards on the left (about 760px), a sticky live-summary card on the right (340px). Sticky header, one 64px row: ink grid mark + 'Utilitários', '› AutoFin', text links 'Simular', 'Resultado', 'Conferir vendedor', 'Perguntas', 'Seus direitos', 'Glossário', round theme button on the right. Right column (about 340px, sticky under the header): white card with a 5px green top rule, kicker 'RESUMO AO VIVO', bold name 'Versa Advance', huge green number 'R$ 2.819,26' with muted line 'por mês · 48 meses', then rows separated by hairlines: 'Total pago no fim' with 'R$ 161.325'; 'Preço do carro' with 'R$ 110.269'; 'Você paga a mais' with 'R$ 51.056 (46,3%), in rose', and a full-width dark-ink button 'Ver o resultado completo'. The six term tiles sit in one row of six; each car row shows dot, name and price on a single line.

Hero card (deep green gradient #0F7A5A to #0A4B3A with a faint 32px grid pattern): kicker 'Financiamento de carro, imóvel e outros bens', title 'Vai financiar? Descubra quanto vai realmente custar.', subtitle 'Escolha o que você vai financiar e responda poucas perguntas. Mostramos, em português claro, o total que você vai pagar e a tabela de amortização. No carro, também conferimos se a proposta do vendedor é justa.', and three translucent pills with a check icon: 'Grátis e sem cadastro', 'Seus dados ficam só neste aparelho', 'Sem letras miúdas'.
Card without a step number: title 'O que você vai financiar?' and muted line 'Os três usam a mesma conta (Price ou SAC); mudam os campos, os encargos e os avisos.' Below it a segmented selector of three equal tiles, each with a 22px stroke icon above a label: car icon 'Carro', house icon 'Imóvel', box icon 'Outro bem'. The selected tile is filled in dark ink with white text, the others are outlined. Selected tile: 'Carro'.

Step cards with a 34px numbered green circle and a 19px bold title with a muted line:
1. 'Qual carro você quer comprar?' (muted: 'Digite o nome e o preço anunciado pela loja. Pode colocar mais de um carro para comparar.'). Rows on a light fill: a 26px colored dot (the car's chart color), a text field 'Onix Plus Premier 1.0 Turbo' and a money field with prefix 'Preço R$' '111007'; two more rows 'City LX' '111015' and 'Versa Advance' '110269', each with a 44px round 'x' icon button; below, a dashed full-width button '+ Comparar com outro carro'.
2. 'Quanto você dá de entrada?' (muted: 'É o dinheiro que você paga na hora. Quanto maior, menos juros você paga depois.'). A green slider (0 to 80%) synced with a money field 'R$ 26000'; chips 'Sem entrada', '10% do carro', '20% do carro', '30% do carro', '40% do carro'; a muted sentence on a light fill: 'Você dá R$ 26.000 do seu bolso (23,6% do carro mais barato) e financia o resto.'
3. 'Em quantas vezes quer pagar?' (muted: 'Toque no prazo. Embaixo de cada um mostramos a parcela e o total que você pagaria.'). Six tiles '12x', '24x', '36x', '48x', '60x', '72x', each with the monthly installment ('R$ 8.119/mês') and the total ('total R$ 123.429') in small text; '48x' selected in dark ink; a note '48 parcelas = 4 anos pagando. Mais parcelas deixam cada parcela menor, mas você paga bem mais juros no total. Compare os totais nos botões acima.'
4. 'Qual a taxa de juros?' (muted: 'Se o vendedor já falou, digite abaixo. Se não, deixe a média do mercado e depois confira a proposta dele.', with 'média do mercado' underlined and a small '?'). A green slider synced with a number field '1,97' and suffix '% ao mês'; chips '0,99% — promoção da montadora', '1,30% — excelente histórico', '1,69% — bom histórico', '1,97% — média do mercado' (selected), '2,20% — histórico ruim', '2,50% — histórico muito ruim'; the sentence '1,97% ao mês equivale a 26,4% ao ano. A média do mercado é 1,97% ao mês.' and a green pill with a check icon 'Na média do mercado ou abaixo'.
5. A card with a small gray 'extra' pill: 'Quer que a gente avise se a parcela pesar no seu bolso?' (muted: 'Opcional. Informe quanto você ganha por mês.'), a money field with placeholder 'Renda mensal', and a collapsed section 'Opções avançadas (IOF, tarifas, seguro, tipo de parcela)'.
```

### 2b. AutoFin: simular Imóvel

**Mobile 375x812**

```
Design the "AutoFin" simulator at 375x812 (mobile only), scrolled just below the hero, with the type 'Imóvel' selected. Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent green #0F9D54 (icon tile, kicker, focus ring, key number); step-number circles in green #0F7A5A.

LAYOUT (mobile): single column, 16px gutters. Sticky header, two rows: row 1 = 32px ink rounded square with a 2x2 grid icon, '› AutoFin', round theme button on the right; row 2 = horizontally scrollable text links 'Simular', 'Resultado', 'Conferir vendedor', 'Perguntas', 'Seus direitos', 'Glossário' with a fade at the right edge. In this type the links 'Conferir vendedor' and 'Perguntas' do not exist (they appear only for Carro). Fixed bottom bar (white, hairline top border, 3px green top rule): small label 'Parcela' over bold 'R$ 3.916', small label 'Total pago' over bold 'R$ 955.845', and a dark-ink pill button 'Detalhes'. No side summary on mobile. Fields that sit side by side on desktop stack one per row; the three-tile selector stays in one row.

Card without a step number: title 'O que você vai financiar?' and muted line 'Os três usam a mesma conta (Price ou SAC); mudam os campos, os encargos e os avisos.' Below it a segmented selector of three equal tiles, each with a 22px stroke icon above a label: car icon 'Carro', house icon 'Imóvel', box icon 'Outro bem'. The selected tile is filled in dark ink with white text, the others are outlined. Selected tile: 'Imóvel'.

Step cards (numbered 34px green circles, 19px bold titles, muted lines):
1. 'Quanto custa o imóvel e quanto você dá de entrada?' (muted: 'O banco financia só uma parte do valor, a cota de financiamento. O resto é a sua entrada.'). Two fields side by side: label 'Valor do imóvel' with prefix 'R$' '400000', label 'Entrada' with prefix 'R$' '80000'. Chips '10% do imóvel', '20% do imóvel' (selected), '30% do imóvel', '40% do imóvel'. A muted sentence on a light fill: 'Você dá R$ 80.000 (20,0% do imóvel) e financia R$ 320.000 (80,0%). Pela cota de financiamento de referência, no SAC o banco financia até 80%: entrada mínima de R$ 80.000.' ('cota de financiamento' underlined with a small '?'). Then A muted note box on a light fill: 'Valores de referência (taxa, seguros, TR, cota e limites) conferidos em dez/2026 em fontes públicas e sujeitos a mudança. Mudam por banco, perfil e época: troque pelos da sua proposta. A simulação oficial do banco é a que vale.'
2. 'Em quantos anos quer pagar?' (muted: 'Financiamento de imóvel costuma ter de 10 a 35 anos.'). Label 'Prazo (em anos, até 35)', field '30' with suffix 'anos'; chips '10 anos', '15 anos', '20 anos', '30 anos' (selected), '35 anos'; note '360 parcelas mensais. Prazo maior deixa a parcela menor, mas você paga bem mais juros no total.'
3. 'Qual a taxa de juros?' (muted: 'Os bancos falam a taxa ao ano. Convertemos para ao mês, como o cálculo exige. Referência: de 10% a 12% ao ano, mais a TR.'). Label 'Taxa de juros (% ao ano)', field '11,5' with suffix '% ao ano'; chips '10% ao ano', '11,5% ao ano' (selected), '12% ao ano'; note '11,50% ao ano equivale a 0,9112% ao mês (juros compostos: (1 + taxa anual)^(1/12) − 1).'
4. A card with a small gray 'extra' pill: 'Sua idade e sua renda' (muted: 'Opcional. A idade define o seguro MIP; a renda mostra se a primeira parcela cabe no limite de 30%.'). Two fields: 'Sua idade' '30' suffix 'anos' and 'Renda bruta mensal' prefix 'R$' placeholder 'Opcional'. Label 'Tipo de parcela' with two chips 'Parcela fixa (Price)' and 'Parcela que diminui (SAC)' (selected). An open collapsible 'Seguros, taxa e correção (valores de referência, editáveis)' with four compact fields: 'Seguro MIP (% do saldo devedor, ao mês)' placeholder '0,0181' suffix '% ao mês' with hint 'Vazio = referência para a idade de 30 anos: 0,0181% ao mês do saldo.'; 'Seguro DFI (% do valor do imóvel, ao mês)' placeholder '0,007' with hint 'Vazio = referência de 0,007% ao mês do valor do imóvel.'; 'Taxa de administração' prefix 'R$' '25' suffix 'ao mês'; 'TR (correção do saldo, % ao mês)' '0' with hint 'Padrão 0. Se o contrato tiver TR, digite o valor do mês.' The terms 'MIP', 'DFI' and 'TR' are underlined with a small '?' glossary hint.
```

**Desktop 1280x800**

```
Design the "AutoFin" simulator at 1280x800 (desktop only), scrolled just below the hero, with the type 'Imóvel' selected. Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent green #0F9D54 (icon tile, kicker, focus ring, key number); step-number circles in green #0F7A5A.

LAYOUT (desktop): content 1120px wide, two columns - the cards on the left (about 760px), a sticky live-summary card on the right (340px). Sticky header, one 64px row: ink grid mark + 'Utilitários', '› AutoFin', text links 'Simular', 'Resultado', 'Conferir vendedor', 'Perguntas', 'Seus direitos', 'Glossário', round theme button on the right. In this type the links 'Conferir vendedor' and 'Perguntas' do not exist (they appear only for Carro). Right column (about 340px, sticky under the header): white card with a 5px green top rule, kicker 'RESUMO AO VIVO', bold name 'Imóvel', huge green number 'R$ 3.915,66' with muted line 'na 1ª parcela, depois diminui · 360 meses', then rows separated by hairlines: 'Total pago no fim' with 'R$ 955.845'; 'Valor do imóvel' with 'R$ 400.000'; 'Você paga a mais' with 'R$ 555.845 (139,0%), in rose'; 'Renda mínima' with 'R$ 13.052', and a full-width dark-ink button 'Ver o resultado completo'. Fields inside a card sit two per row.

Card without a step number: title 'O que você vai financiar?' and muted line 'Os três usam a mesma conta (Price ou SAC); mudam os campos, os encargos e os avisos.' Below it a segmented selector of three equal tiles, each with a 22px stroke icon above a label: car icon 'Carro', house icon 'Imóvel', box icon 'Outro bem'. The selected tile is filled in dark ink with white text, the others are outlined. Selected tile: 'Imóvel'.

Step cards (numbered 34px green circles, 19px bold titles, muted lines):
1. 'Quanto custa o imóvel e quanto você dá de entrada?' (muted: 'O banco financia só uma parte do valor, a cota de financiamento. O resto é a sua entrada.'). Two fields side by side: label 'Valor do imóvel' with prefix 'R$' '400000', label 'Entrada' with prefix 'R$' '80000'. Chips '10% do imóvel', '20% do imóvel' (selected), '30% do imóvel', '40% do imóvel'. A muted sentence on a light fill: 'Você dá R$ 80.000 (20,0% do imóvel) e financia R$ 320.000 (80,0%). Pela cota de financiamento de referência, no SAC o banco financia até 80%: entrada mínima de R$ 80.000.' ('cota de financiamento' underlined with a small '?'). Then A muted note box on a light fill: 'Valores de referência (taxa, seguros, TR, cota e limites) conferidos em dez/2026 em fontes públicas e sujeitos a mudança. Mudam por banco, perfil e época: troque pelos da sua proposta. A simulação oficial do banco é a que vale.'
2. 'Em quantos anos quer pagar?' (muted: 'Financiamento de imóvel costuma ter de 10 a 35 anos.'). Label 'Prazo (em anos, até 35)', field '30' with suffix 'anos'; chips '10 anos', '15 anos', '20 anos', '30 anos' (selected), '35 anos'; note '360 parcelas mensais. Prazo maior deixa a parcela menor, mas você paga bem mais juros no total.'
3. 'Qual a taxa de juros?' (muted: 'Os bancos falam a taxa ao ano. Convertemos para ao mês, como o cálculo exige. Referência: de 10% a 12% ao ano, mais a TR.'). Label 'Taxa de juros (% ao ano)', field '11,5' with suffix '% ao ano'; chips '10% ao ano', '11,5% ao ano' (selected), '12% ao ano'; note '11,50% ao ano equivale a 0,9112% ao mês (juros compostos: (1 + taxa anual)^(1/12) − 1).'
4. A card with a small gray 'extra' pill: 'Sua idade e sua renda' (muted: 'Opcional. A idade define o seguro MIP; a renda mostra se a primeira parcela cabe no limite de 30%.'). Two fields: 'Sua idade' '30' suffix 'anos' and 'Renda bruta mensal' prefix 'R$' placeholder 'Opcional'. Label 'Tipo de parcela' with two chips 'Parcela fixa (Price)' and 'Parcela que diminui (SAC)' (selected). An open collapsible 'Seguros, taxa e correção (valores de referência, editáveis)' with four compact fields: 'Seguro MIP (% do saldo devedor, ao mês)' placeholder '0,0181' suffix '% ao mês' with hint 'Vazio = referência para a idade de 30 anos: 0,0181% ao mês do saldo.'; 'Seguro DFI (% do valor do imóvel, ao mês)' placeholder '0,007' with hint 'Vazio = referência de 0,007% ao mês do valor do imóvel.'; 'Taxa de administração' prefix 'R$' '25' suffix 'ao mês'; 'TR (correção do saldo, % ao mês)' '0' with hint 'Padrão 0. Se o contrato tiver TR, digite o valor do mês.' The terms 'MIP', 'DFI' and 'TR' are underlined with a small '?' glossary hint.
```

### 2c. AutoFin: simular Outro bem

**Mobile 375x812**

```
Design the "AutoFin" simulator at 375x812 (mobile only), scrolled just below the hero, with the type 'Outro bem' selected. Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent green #0F9D54 (icon tile, kicker, focus ring, key number); step-number circles in green #0F7A5A.

LAYOUT (mobile): single column, 16px gutters. Sticky header, two rows: row 1 = 32px ink rounded square with a 2x2 grid icon, '› AutoFin', round theme button on the right; row 2 = horizontally scrollable text links 'Simular', 'Resultado', 'Conferir vendedor', 'Perguntas', 'Seus direitos', 'Glossário' with a fade at the right edge. In this type the links 'Conferir vendedor' and 'Perguntas' do not exist (they appear only for Carro). Fixed bottom bar (white, hairline top border, 3px green top rule): small label 'Parcela' over bold 'R$ 952', small label 'Total pago' over bold 'R$ 25.140', and a dark-ink pill button 'Detalhes'. No side summary on mobile. Fields stack one per row; chips wrap.

Card without a step number: title 'O que você vai financiar?' and muted line 'Os três usam a mesma conta (Price ou SAC); mudam os campos, os encargos e os avisos.' Below it a segmented selector of three equal tiles, each with a 22px stroke icon above a label: car icon 'Carro', house icon 'Imóvel', box icon 'Outro bem'. The selected tile is filled in dark ink with white text, the others are outlined. Selected tile: 'Outro bem'.

Step cards (numbered 34px green circles, 19px bold titles, muted lines):
1. 'Quanto custa o bem e quanto você dá de entrada?' (muted: 'Serve para moto, reforma, equipamento ou qualquer compra financiada.'). Two fields side by side: 'Valor do bem' prefix 'R$' '20000' and 'Entrada' prefix 'R$' '2000'. Chips 'Sem entrada', '10% do bem' (selected), '20% do bem', '30% do bem', '40% do bem'. Note 'Você dá R$ 2.000 (10,0% do bem) e financia R$ 18.000 (90,0%).'
2. 'Em quantas vezes quer pagar?' (muted: 'Digite o número de parcelas mensais.'). Label 'Prazo (em meses)', field '24' suffix 'meses'; chips '6 meses', '12 meses', '24 meses' (selected), '36 meses', '48 meses', '60 meses'; note '24 parcelas = 2 anos pagando. Mais parcelas deixam cada uma menor, mas o total de juros sobe.'
3. 'Qual a taxa de juros?' (muted: 'Se o vendedor já falou, digite abaixo. A taxa é ao mês.'). Label 'Taxa de juros (% ao mês)', field '2' suffix '% ao mês'; chips '1% ao mês', '1,5% ao mês', '2% ao mês' (selected), '3% ao mês', '5% ao mês'; note '2,00% ao mês equivale a 26,8% ao ano. Para comparar propostas, use sempre a mesma medida.'
4. A card with a small gray 'extra' pill: 'Tarifas e tipo de parcela' (muted: 'Opcional. Informe tarifas cobradas na contratação, se houver.'). Field 'Tarifas pagas na contratação (R$)' prefix 'R$' '300' and label 'Tipo de parcela' with chips 'Parcela fixa (Price)' (selected) and 'Parcela que diminui (SAC)'.
```

**Desktop 1280x800**

```
Design the "AutoFin" simulator at 1280x800 (desktop only), scrolled just below the hero, with the type 'Outro bem' selected. Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent green #0F9D54 (icon tile, kicker, focus ring, key number); step-number circles in green #0F7A5A.

LAYOUT (desktop): content 1120px wide, two columns - the cards on the left (about 760px), a sticky live-summary card on the right (340px). Sticky header, one 64px row: ink grid mark + 'Utilitários', '› AutoFin', text links 'Simular', 'Resultado', 'Conferir vendedor', 'Perguntas', 'Seus direitos', 'Glossário', round theme button on the right. In this type the links 'Conferir vendedor' and 'Perguntas' do not exist (they appear only for Carro). Right column (about 340px, sticky under the header): white card with a 5px green top rule, kicker 'RESUMO AO VIVO', bold name 'Outro bem', huge green number 'R$ 951,68' with muted line 'por mês · 24 meses', then rows separated by hairlines: 'Total pago no fim' with 'R$ 25.140'; 'Valor do bem' with 'R$ 20.000'; 'Você paga a mais' with 'R$ 5.140 (25,7%), in rose', and a full-width dark-ink button 'Ver o resultado completo'. Fields inside a card sit two per row.

Card without a step number: title 'O que você vai financiar?' and muted line 'Os três usam a mesma conta (Price ou SAC); mudam os campos, os encargos e os avisos.' Below it a segmented selector of three equal tiles, each with a 22px stroke icon above a label: car icon 'Carro', house icon 'Imóvel', box icon 'Outro bem'. The selected tile is filled in dark ink with white text, the others are outlined. Selected tile: 'Outro bem'.

Step cards (numbered 34px green circles, 19px bold titles, muted lines):
1. 'Quanto custa o bem e quanto você dá de entrada?' (muted: 'Serve para moto, reforma, equipamento ou qualquer compra financiada.'). Two fields side by side: 'Valor do bem' prefix 'R$' '20000' and 'Entrada' prefix 'R$' '2000'. Chips 'Sem entrada', '10% do bem' (selected), '20% do bem', '30% do bem', '40% do bem'. Note 'Você dá R$ 2.000 (10,0% do bem) e financia R$ 18.000 (90,0%).'
2. 'Em quantas vezes quer pagar?' (muted: 'Digite o número de parcelas mensais.'). Label 'Prazo (em meses)', field '24' suffix 'meses'; chips '6 meses', '12 meses', '24 meses' (selected), '36 meses', '48 meses', '60 meses'; note '24 parcelas = 2 anos pagando. Mais parcelas deixam cada uma menor, mas o total de juros sobe.'
3. 'Qual a taxa de juros?' (muted: 'Se o vendedor já falou, digite abaixo. A taxa é ao mês.'). Label 'Taxa de juros (% ao mês)', field '2' suffix '% ao mês'; chips '1% ao mês', '1,5% ao mês', '2% ao mês' (selected), '3% ao mês', '5% ao mês'; note '2,00% ao mês equivale a 26,8% ao ano. Para comparar propostas, use sempre a mesma medida.'
4. A card with a small gray 'extra' pill: 'Tarifas e tipo de parcela' (muted: 'Opcional. Informe tarifas cobradas na contratação, se houver.'). Field 'Tarifas pagas na contratação (R$)' prefix 'R$' '300' and label 'Tipo de parcela' with chips 'Parcela fixa (Price)' (selected) and 'Parcela que diminui (SAC)'.
```

### 2d. AutoFin: resultado e tabela de amortização (exemplo: Imóvel)

**Mobile 375x812**

```
Design the result area of the "AutoFin" page at 375x812 (mobile only), scrolled to the results, example with the type 'Imóvel'. Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent green #0F9D54 (icon tile, kicker, focus ring, key number); step-number circles in green #0F7A5A.

LAYOUT (mobile): single column, 16px gutters, no side summary; Fixed bottom bar (white, hairline top border, 3px green top rule): small label 'Parcela' over bold 'R$ 3.916', small label 'Total pago' over bold 'R$ 955.845', and a dark-ink pill button 'Detalhes'. No side summary on mobile. The result card is full width; the amortization table scrolls inside its own box both vertically and horizontally (only the first column 'Nº' stays fixed), so the page itself never scrolls sideways; the button 'Copiar tabela (CSV)' sits above the table.

Section title 'O resultado, sem enrolação' (23px bold) with the muted line 'Toque nas palavras sublinhadas (com ?) para ver o que cada termo significa.' Then:
- A reference note box: 'Valores de referência (taxa, seguros, TR, cota e limites) conferidos em dez/2026 em fontes públicas e sujeitos a mudança. Mudam por banco, perfil e época: troque pelos da sua proposta. A simulação oficial do banco é a que vale.'
- A verdict banner (amber tint, 2px amber border, 40px round alert icon): 'Atenção: dá para melhorar essa simulação' with 'Você paga R$ 955.845 no total e R$ 555.845 a mais que o valor do imóvel (139,0%). Ver pontos de atenção' (the last words are a link).
- One result card (white, 18px radius, a green dot and the name 'Imóvel'): huge number 'R$ 3.915,66' with the muted line 'na 1ª parcela, diminuindo até R$ 950,15 · 360 meses, já com seguros e taxa'; a stacked bar (blue entrada, green financiado, rose juros e encargos) with the legend 'Sua entrada R$ 80.000', 'O valor financiado R$ 320.000', 'Juros e encargos R$ 555.845'; the sentence 'No final você terá pago R$ 955.845 por um imóvel de R$ 400.000.'; the rose line 'R$ 555.845 a mais que o valor (139,0%).'; the line 'Renda mínima necessária: R$ 13.052 por mês (1ª parcela ÷ 0,30)' ('Renda mínima necessária' underlined with a '?'); a secondary pill button 'Ver a tabela de amortização'; and an expandable 'Ver como chegamos nesses números' with rows: Valor do imóvel R$ 400.000,00; Entrada (20,0%) R$ 80.000,00; Valor financiado R$ 320.000,00; Juros pagos R$ 526.336,18 (rose); Seguro MIP (total) R$ 10.428,89; Seguro DFI (total) R$ 10.080,00; Taxa de administração (total) R$ 9.000,00; CET (custo real) '0,95% ao mês · 12,0% ao ano'; 1ª parcela (com seguros e taxa) R$ 3.915,66; Última parcela R$ 950,15; Total pago R$ 955.845,00; Renda mínima necessária R$ 13.052,00.

Section title 'Pontos de atenção da sua simulação' with 'Verde: tudo certo. Amarelo: vale negociar. Vermelho: cuidado antes de assinar.' and a list of white alert cards with a 6px colored left border and a round icon: amber 'Você paga mais que o dobro do que financiou' ('Juros, seguros e taxas somam R$ 555.845 (173,7% do financiado). Entrada maior ou prazo menor reduzem isso.'); blue 'Informe sua renda para conferir o limite de 30%' ('Sem a renda, mostramos só a renda mínima necessária: R$ 13.052 por mês.'); blue 'Compare pelo CET, não pela taxa'; blue 'A simulação oficial do banco é a que vale' ('Taxas, seguros e limites usados aqui são de referência (conferidos em dez/2026).'); green 'Entrada dentro da cota de referência'.

Section title 'Quer ver todos os números?' and an open accordion 'Tabela de amortização, mês a mês (quanto é juros e quanto abate a dívida)'. Inside: a right-aligned secondary pill button 'Copiar tabela (CSV)' (after tapping, it reads 'Copiado! Cole numa planilha'), then the amortization table in a scrolling box about 360px tall with a sticky header and sticky first column. Columns: 'Nº', 'Prestação', 'Juros' (values in rose), 'Amortização', 'Saldo devedor', 'Seguros e taxa', 'Total do mês'. Rows: 1 · R$ 3.804,88 · R$ 2.915,99 · R$ 888,89 · R$ 319.111,11 · R$ 110,78 · R$ 3.915,66; 2 · R$ 3.796,78 · R$ 2.907,89 · R$ 888,89 · R$ 318.222,22 · R$ 110,62 · R$ 3.907,40; and so on up to 360 (show about eight rows). Below it, a section 'Glossário: o que cada palavra significa' with collapsed accordions such as 'TR — Taxa Referencial', 'Seguro MIP (morte e invalidez)', 'Seguro DFI (danos ao imóvel)', 'Cota de financiamento', 'Renda mínima necessária'.
```

**Desktop 1280x800**

```
Design the result area of the "AutoFin" page at 1280x800 (desktop only), scrolled to the results, example with the type 'Imóvel'. Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent green #0F9D54 (icon tile, kicker, focus ring, key number); step-number circles in green #0F7A5A.

LAYOUT (desktop): content 1120px wide, results use the full width (no side column at this scroll position): the result card is limited to about 560px and sits at the left under the banner. The amortization table is wide enough to show all seven columns without horizontal scroll, with only vertical scroll inside a 360px box.

Section title 'O resultado, sem enrolação' (23px bold) with the muted line 'Toque nas palavras sublinhadas (com ?) para ver o que cada termo significa.' Then:
- A reference note box: 'Valores de referência (taxa, seguros, TR, cota e limites) conferidos em dez/2026 em fontes públicas e sujeitos a mudança. Mudam por banco, perfil e época: troque pelos da sua proposta. A simulação oficial do banco é a que vale.'
- A verdict banner (amber tint, 2px amber border, 40px round alert icon): 'Atenção: dá para melhorar essa simulação' with 'Você paga R$ 955.845 no total e R$ 555.845 a mais que o valor do imóvel (139,0%). Ver pontos de atenção' (the last words are a link).
- One result card (white, 18px radius, a green dot and the name 'Imóvel'): huge number 'R$ 3.915,66' with the muted line 'na 1ª parcela, diminuindo até R$ 950,15 · 360 meses, já com seguros e taxa'; a stacked bar (blue entrada, green financiado, rose juros e encargos) with the legend 'Sua entrada R$ 80.000', 'O valor financiado R$ 320.000', 'Juros e encargos R$ 555.845'; the sentence 'No final você terá pago R$ 955.845 por um imóvel de R$ 400.000.'; the rose line 'R$ 555.845 a mais que o valor (139,0%).'; the line 'Renda mínima necessária: R$ 13.052 por mês (1ª parcela ÷ 0,30)' ('Renda mínima necessária' underlined with a '?'); a secondary pill button 'Ver a tabela de amortização'; and an expandable 'Ver como chegamos nesses números' with rows: Valor do imóvel R$ 400.000,00; Entrada (20,0%) R$ 80.000,00; Valor financiado R$ 320.000,00; Juros pagos R$ 526.336,18 (rose); Seguro MIP (total) R$ 10.428,89; Seguro DFI (total) R$ 10.080,00; Taxa de administração (total) R$ 9.000,00; CET (custo real) '0,95% ao mês · 12,0% ao ano'; 1ª parcela (com seguros e taxa) R$ 3.915,66; Última parcela R$ 950,15; Total pago R$ 955.845,00; Renda mínima necessária R$ 13.052,00.

Section title 'Pontos de atenção da sua simulação' with 'Verde: tudo certo. Amarelo: vale negociar. Vermelho: cuidado antes de assinar.' and a list of white alert cards with a 6px colored left border and a round icon: amber 'Você paga mais que o dobro do que financiou' ('Juros, seguros e taxas somam R$ 555.845 (173,7% do financiado). Entrada maior ou prazo menor reduzem isso.'); blue 'Informe sua renda para conferir o limite de 30%' ('Sem a renda, mostramos só a renda mínima necessária: R$ 13.052 por mês.'); blue 'Compare pelo CET, não pela taxa'; blue 'A simulação oficial do banco é a que vale' ('Taxas, seguros e limites usados aqui são de referência (conferidos em dez/2026).'); green 'Entrada dentro da cota de referência'.

Section title 'Quer ver todos os números?' and an open accordion 'Tabela de amortização, mês a mês (quanto é juros e quanto abate a dívida)'. Inside: a right-aligned secondary pill button 'Copiar tabela (CSV)' (after tapping, it reads 'Copiado! Cole numa planilha'), then the amortization table in a scrolling box about 360px tall with a sticky header and sticky first column. Columns: 'Nº', 'Prestação', 'Juros' (values in rose), 'Amortização', 'Saldo devedor', 'Seguros e taxa', 'Total do mês'. Rows: 1 · R$ 3.804,88 · R$ 2.915,99 · R$ 888,89 · R$ 319.111,11 · R$ 110,78 · R$ 3.915,66; 2 · R$ 3.796,78 · R$ 2.907,89 · R$ 888,89 · R$ 318.222,22 · R$ 110,62 · R$ 3.907,40; and so on up to 360 (show about eight rows). Below it, a section 'Glossário: o que cada palavra significa' with collapsed accordions such as 'TR — Taxa Referencial', 'Seguro MIP (morte e invalidez)', 'Seguro DFI (danos ao imóvel)', 'Cota de financiamento', 'Renda mínima necessária'.
```

### 2e. AutoFin: conferir o vendedor (só no tipo Carro)

**Mobile 375x812**

```
Design the seller-check area of the "AutoFin" page at 375x812 (mobile only), type 'Carro'. Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent green #0F9D54 (icon tile, kicker, focus ring, key number); step-number circles in green #0F7A5A.

LAYOUT (mobile): single column, 16px gutters; Fixed bottom bar (white, hairline top border, 3px green top rule): small label 'Parcela' over bold 'R$ 2.819', small label 'Total pago' over bold 'R$ 161.325', and a dark-ink pill button 'Detalhes'. No side summary on mobile. The form fields are stacked full width, the result box comes below them, and the four mini-boxes form a single column.

Section title 'Confira a proposta do vendedor' (23px bold) with the lead 'O vendedor falou uma parcela? Digite aqui. Mostramos quanto de juros está escondido nela e se está acima do que o mercado costuma cobrar.' One white card containing the form: select 'Qual carro?' (Onix Plus Premier 1.0 Turbo), money field 'Valor da parcela que o vendedor falou' with prefix 'R$' and placeholder 'Ex.: 2.500' (value 3100), field 'Em quantas parcelas? (vazio = prazo escolhido acima)' with suffix 'parcelas' (48), money field 'Valor financiado (vazio = preço − entrada)' (85007). Result box (rose tint, 2px rose border): title 'Atenção: parcela bem acima do esperado' and the text 'Para esse valor e prazo, com a taxa média do mercado, a parcela seria perto de R$ 2.843,95. A diferença costuma vir de seguro, tarifas ou comissão da loja embutidos. Peça o detalhamento e o CET por escrito.'; four white mini-boxes: 'Taxa que a proposta embute (tudo incluso)' '2,57% ao mês' '35,5% ao ano'; 'Esperado na média do mercado (com IOF)' '2,13% ao mês' '28,7% ao ano'; 'Parcela da proposta' 'R$ 3.100,00' 'esperado: R$ 2.843,95'; 'Diferença no total' '+R$ 12.290,40' (rose) 'a mais em 48 parcelas'; then 'Por R$ 85.007,00 emprestados, você devolveria R$ 148.800,00: R$ 63.793,00 de juros e encargos (75,0% a mais).' and a small muted note 'Cálculo considera parcela fixa e que o valor financiado é o informado ao lado. Se o vendedor financiou outro valor, preencha o campo “valor financiado”.' Empty state of the result box (before typing): 'Digite ao lado o valor da parcela que o vendedor falou. Vamos mostrar na hora se ela está justa.'
After it, a section 'Pergunte isto ao vendedor' with the lead 'Leve essa lista para a loja. Vá marcando conforme ele responder — e peça as respostas por escrito.', a checklist card (round-cornered checkboxes, first items 'Qual é o preço do carro à vista, sem financiar?' and 'Qual é o CET (Custo Efetivo Total), ao mês e ao ano?', each with a muted explanation) and a secondary button 'Copiar lista (para mandar no WhatsApp)'. Then 'Pegadinhas mais comuns' (accordions such as '“A parcela cabe no seu bolso!”' and '“É juros zero!”') and 'Seus direitos como consumidor' (a check list in a white card).
```

**Desktop 1280x800**

```
Design the seller-check area of the "AutoFin" page at 1280x800 (desktop only), type 'Carro'. Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent green #0F9D54 (icon tile, kicker, focus ring, key number); step-number circles in green #0F7A5A.

LAYOUT (desktop): content 1120px wide. Inside the white card, two columns: the form on the left (about 360px), the result box on the right filling the rest; the four mini-boxes form a 2x2 grid.

Section title 'Confira a proposta do vendedor' (23px bold) with the lead 'O vendedor falou uma parcela? Digite aqui. Mostramos quanto de juros está escondido nela e se está acima do que o mercado costuma cobrar.' One white card containing the form: select 'Qual carro?' (Onix Plus Premier 1.0 Turbo), money field 'Valor da parcela que o vendedor falou' with prefix 'R$' and placeholder 'Ex.: 2.500' (value 3100), field 'Em quantas parcelas? (vazio = prazo escolhido acima)' with suffix 'parcelas' (48), money field 'Valor financiado (vazio = preço − entrada)' (85007). Result box (rose tint, 2px rose border): title 'Atenção: parcela bem acima do esperado' and the text 'Para esse valor e prazo, com a taxa média do mercado, a parcela seria perto de R$ 2.843,95. A diferença costuma vir de seguro, tarifas ou comissão da loja embutidos. Peça o detalhamento e o CET por escrito.'; four white mini-boxes: 'Taxa que a proposta embute (tudo incluso)' '2,57% ao mês' '35,5% ao ano'; 'Esperado na média do mercado (com IOF)' '2,13% ao mês' '28,7% ao ano'; 'Parcela da proposta' 'R$ 3.100,00' 'esperado: R$ 2.843,95'; 'Diferença no total' '+R$ 12.290,40' (rose) 'a mais em 48 parcelas'; then 'Por R$ 85.007,00 emprestados, você devolveria R$ 148.800,00: R$ 63.793,00 de juros e encargos (75,0% a mais).' and a small muted note 'Cálculo considera parcela fixa e que o valor financiado é o informado ao lado. Se o vendedor financiou outro valor, preencha o campo “valor financiado”.' Empty state of the result box (before typing): 'Digite ao lado o valor da parcela que o vendedor falou. Vamos mostrar na hora se ela está justa.'
After it, a section 'Pergunte isto ao vendedor' with the lead 'Leve essa lista para a loja. Vá marcando conforme ele responder — e peça as respostas por escrito.', a checklist card (round-cornered checkboxes, first items 'Qual é o preço do carro à vista, sem financiar?' and 'Qual é o CET (Custo Efetivo Total), ao mês e ao ano?', each with a muted explanation) and a secondary button 'Copiar lista (para mandar no WhatsApp)'. Then 'Pegadinhas mais comuns' (accordions such as '“A parcela cabe no seu bolso!”' and '“É juros zero!”') and 'Seus direitos como consumidor' (a check list in a white card).
```

---

## 3. Álcool ou gasolina

**Mobile 375x812**

```
Design the "Álcool ou gasolina" screen at 375x812 (mobile only). Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent amber #B45309 for the icon tile, kicker, focus ring and the result highlight.

LAYOUT (mobile): single column with 16px gutters; sticky header with the ink grid mark, '› Álcool ou gasolina' and the round theme button; the page head stacks the tile above the text; the result card comes right below the form, full width; fields that sit side by side keep two columns only if they fit, otherwise they stack.

Page head: 56px amber-tinted tile with a fuel pump stroke icon, kicker 'Combustível' (uppercase), title 'Álcool ou gasolina?', subtitle 'Informe os dois preços e veja qual compensa abastecer.'
Form card, section 'Preços no posto': two fields side by side, 'Gasolina' with prefix 'R$', placeholder '6,29' and suffix '/litro', and 'Etanol' with prefix 'R$', placeholder '4,19', suffix '/litro'. Section 'Consumo do carro (opcional)': 'Com gasolina' placeholder '12' with suffix 'km/l' and 'Com etanol' placeholder '8,5' with suffix 'km/l'. Helper line: 'Sem o consumo, usamos a regra dos 70%: etanol compensa quando custa menos que 70% da gasolina.'
Result card (4px amber rule on top), filled example (form filled with 6,29 / 4,19 / 12 / 8,5): kicker 'Resultado' and a green pill with a check icon 'Etanol compensa'; verdict 'Abasteça com etanol'; huge amber figure '66,6%' with 'é quanto o etanol custa da gasolina'; the sentence 'O etanol compensa quando custa menos de 70,8% da gasolina.'; a meter bar with a green zone up to the limit, an amber fill to 66,6%, an ink tick at the limit and the scale '0%', 'limite 70,8%', '100%'; two stat boxes 'Gasolina a cada 100 km' 'R$ 52,42' and 'Etanol a cada 100 km' 'R$ 49,29' (the cheaper one with an amber border and tint).
```

**Desktop 1280x800**

```
Design the "Álcool ou gasolina" screen at 1280x800 (desktop only). Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent amber #B45309 for the icon tile, kicker, focus ring and the result highlight.

LAYOUT (desktop): content 1120px wide; sticky 64px header with the ink grid mark + 'Utilitários', '› Álcool ou gasolina' and the round theme button; compact page head (tile left of the text); two columns - the form card on the left, a sticky result card (up to 440px) on the right. The result updates live while typing (no submit button).

Page head: 56px amber-tinted tile with a fuel pump stroke icon, kicker 'Combustível' (uppercase), title 'Álcool ou gasolina?', subtitle 'Informe os dois preços e veja qual compensa abastecer.'
Form card, section 'Preços no posto': two fields side by side, 'Gasolina' with prefix 'R$', placeholder '6,29' and suffix '/litro', and 'Etanol' with prefix 'R$', placeholder '4,19', suffix '/litro'. Section 'Consumo do carro (opcional)': 'Com gasolina' placeholder '12' with suffix 'km/l' and 'Com etanol' placeholder '8,5' with suffix 'km/l'. Helper line: 'Sem o consumo, usamos a regra dos 70%: etanol compensa quando custa menos que 70% da gasolina.'
Result card (4px amber rule on top), filled example (form filled with 6,29 / 4,19 / 12 / 8,5): kicker 'Resultado' and a green pill with a check icon 'Etanol compensa'; verdict 'Abasteça com etanol'; huge amber figure '66,6%' with 'é quanto o etanol custa da gasolina'; the sentence 'O etanol compensa quando custa menos de 70,8% da gasolina.'; a meter bar with a green zone up to the limit, an amber fill to 66,6%, an ink tick at the limit and the scale '0%', 'limite 70,8%', '100%'; two stat boxes 'Gasolina a cada 100 km' 'R$ 52,42' and 'Etanol a cada 100 km' 'R$ 49,29' (the cheaper one with an amber border and tint).
```

---

## 4. À vista ou parcelado

**Mobile 375x812**

```
Design the "À vista ou parcelado" screen at 375x812 (mobile only). Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent blue #2563EB for the icon tile, kicker, focus ring and the result highlight.

LAYOUT (mobile): single column with 16px gutters; sticky header with the ink grid mark, '› À vista ou parcelado' and the round theme button; the page head stacks the tile above the text; the result card comes right below the form, full width; fields that sit side by side keep two columns only if they fit, otherwise they stack.

Page head: 56px blue-tinted tile with a credit-card stroke icon, kicker 'Compras', title 'À vista ou parcelado?', subtitle 'Descubra o juro escondido e qual opção compensa de verdade.'
Form card, section 'A compra': 'Preço à vista, com desconto' with prefix 'R$' (900,00, full width); 'Número de parcelas' 10 with suffix 'x' and 'Valor de cada parcela' with prefix 'R$' (100,00) side by side; select 'Primeira parcela' with the options 'daqui a 30 dias' (selected) and 'no ato da compra'. Section 'Seu dinheiro': 'Quanto ele rende' 0,8 with suffix '% ao mês' and the helper 'Se você deixasse o valor à vista aplicado. Poupança e CDB costumam render entre 0,6% e 1%.'
Result card (4px blue rule): kicker 'Resultado', green pill with a check icon 'Melhor escolha', verdict 'Pague à vista', huge blue figure 'R$ 57,37' with 'de vantagem, em dinheiro de hoje'; three horizontal bars with a colored square and a value - 'Preço à vista' R$ 900,00 (ink), 'As parcelas valem hoje' R$ 957,37 (blue), 'Total das parcelas' R$ 1.000,00 (amber); a stat box 'Juro embutido' '1,96% ao mês'.
Variants (generate separately by changing the result): verdict 'Parcele'; verdict 'Tanto faz' with an amber pill with a scale icon 'Empate' and the note 'de diferença: as duas opções se equivalem'; empty state with 'Informe o preço e as parcelas' and 'O resultado aparece aqui, na hora, conforme você digita.'
```

**Desktop 1280x800**

```
Design the "À vista ou parcelado" screen at 1280x800 (desktop only). Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent blue #2563EB for the icon tile, kicker, focus ring and the result highlight.

LAYOUT (desktop): content 1120px wide; sticky 64px header with the ink grid mark + 'Utilitários', '› À vista ou parcelado' and the round theme button; compact page head (tile left of the text); two columns - the form card on the left, a sticky result card (up to 440px) on the right. The result updates live while typing (no submit button).

Page head: 56px blue-tinted tile with a credit-card stroke icon, kicker 'Compras', title 'À vista ou parcelado?', subtitle 'Descubra o juro escondido e qual opção compensa de verdade.'
Form card, section 'A compra': 'Preço à vista, com desconto' with prefix 'R$' (900,00, full width); 'Número de parcelas' 10 with suffix 'x' and 'Valor de cada parcela' with prefix 'R$' (100,00) side by side; select 'Primeira parcela' with the options 'daqui a 30 dias' (selected) and 'no ato da compra'. Section 'Seu dinheiro': 'Quanto ele rende' 0,8 with suffix '% ao mês' and the helper 'Se você deixasse o valor à vista aplicado. Poupança e CDB costumam render entre 0,6% e 1%.'
Result card (4px blue rule): kicker 'Resultado', green pill with a check icon 'Melhor escolha', verdict 'Pague à vista', huge blue figure 'R$ 57,37' with 'de vantagem, em dinheiro de hoje'; three horizontal bars with a colored square and a value - 'Preço à vista' R$ 900,00 (ink), 'As parcelas valem hoje' R$ 957,37 (blue), 'Total das parcelas' R$ 1.000,00 (amber); a stat box 'Juro embutido' '1,96% ao mês'.
Variants (generate separately by changing the result): verdict 'Parcele'; verdict 'Tanto faz' with an amber pill with a scale icon 'Empate' and the note 'de diferença: as duas opções se equivalem'; empty state with 'Informe o preço e as parcelas' and 'O resultado aparece aqui, na hora, conforme você digita.'
```

---

## 5. Rachar a conta

**Mobile 375x812**

```
Design the "Rachar a conta" screen at 375x812 (mobile only). Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent rose #C2415B for the icon tile, kicker, focus ring and the result highlight.

LAYOUT (mobile): single column with 16px gutters; sticky header with the ink grid mark, '› Rachar a conta' and the round theme button; card 1, card 2 and then the result card, stacked; added-item rows keep the name and value on one line and wrap the names of the sharers below.

Page head: 56px rose-tinted tile with a receipt stroke icon, kicker 'Contas em grupo', title 'Rachar a conta', subtitle 'Cada um paga só o que consumiu, sem perder nem sobrar centavo.'
Card 1, ink numbered circle '1', 'Quem estava na mesa': field 'Nome' (placeholder 'Ana') with an inline dark-ink pill button 'Adicionar'; below, pill chips Ana, Bruno, Carla.
Card 2, '2', 'O que foi pedido': fields 'Item' (placeholder 'Pizza') and 'Valor' (prefix 'R$', placeholder '68,00'); a fieldset 'Quem dividiu este item' with toggle chips (selected = dark ink: Ana, Bruno; Carla unselected); an inline rose alert with an alert icon for errors ('Informe o valor.' / 'Adicione e marque pelo menos uma pessoa.'); a dark-ink button with a plus icon 'Adicionar item'; added items as rows with name, value in tabular numerals, the sharers in muted small text and a 44px round trash icon button (e.g. 'Pizza R$ 68,00 · Ana, Bruno, Carla'; 'Refrigerante R$ 12,50 · Ana, Bruno').
Result card (4px rose rule): kicker '3 · Quanto cada um paga', a switch 'Incluir 10% de serviço' (on, ink track), huge rose 'R$ 88,55' with 'total da mesa, para 3 pessoas'; one row per person with a 32px rose-tint initial avatar, name, amount in tabular numerals and a thin bar proportional to the amount (Ana R$ 31,81, Bruno R$ 31,81, Carla R$ 24,93); a ruled total row.
Empty state in the result card: dashed box, receipt icon, 'Nada para dividir ainda', 'Adicione as pessoas e o que foi pedido. A divisão aparece aqui.'; before anyone is added, the sharers area says 'Adicione pessoas no passo 1.'
```

**Desktop 1280x800**

```
Design the "Rachar a conta" screen at 1280x800 (desktop only). Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent rose #C2415B for the icon tile, kicker, focus ring and the result highlight.

LAYOUT (desktop): content 1120px wide; sticky 64px header; compact page head; two columns - cards 1 and 2 stacked on the left, a sticky result card on the right (empty state until there is data).

Page head: 56px rose-tinted tile with a receipt stroke icon, kicker 'Contas em grupo', title 'Rachar a conta', subtitle 'Cada um paga só o que consumiu, sem perder nem sobrar centavo.'
Card 1, ink numbered circle '1', 'Quem estava na mesa': field 'Nome' (placeholder 'Ana') with an inline dark-ink pill button 'Adicionar'; below, pill chips Ana, Bruno, Carla.
Card 2, '2', 'O que foi pedido': fields 'Item' (placeholder 'Pizza') and 'Valor' (prefix 'R$', placeholder '68,00'); a fieldset 'Quem dividiu este item' with toggle chips (selected = dark ink: Ana, Bruno; Carla unselected); an inline rose alert with an alert icon for errors ('Informe o valor.' / 'Adicione e marque pelo menos uma pessoa.'); a dark-ink button with a plus icon 'Adicionar item'; added items as rows with name, value in tabular numerals, the sharers in muted small text and a 44px round trash icon button (e.g. 'Pizza R$ 68,00 · Ana, Bruno, Carla'; 'Refrigerante R$ 12,50 · Ana, Bruno').
Result card (4px rose rule): kicker '3 · Quanto cada um paga', a switch 'Incluir 10% de serviço' (on, ink track), huge rose 'R$ 88,55' with 'total da mesa, para 3 pessoas'; one row per person with a 32px rose-tint initial avatar, name, amount in tabular numerals and a thin bar proportional to the amount (Ana R$ 31,81, Bruno R$ 31,81, Carla R$ 24,93); a ruled total row.
Empty state in the result card: dashed box, receipt icon, 'Nada para dividir ainda', 'Adicione as pessoas e o que foi pedido. A divisão aparece aqui.'; before anyone is added, the sharers area says 'Adicione pessoas no passo 1.'
```

---

## 6. Santo, novela, literatura

**Mobile 375x812**

```
Design the "Santo, novela, literatura" screen at 375x812 (mobile only). Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent violet #7C5CD6 for the icon tile, kicker, focus ring and the result highlight.

LAYOUT (mobile): single column with 16px gutters; sticky header with the ink grid mark, '› Santo, novela, literatura' and the round theme button; the page head stacks the tile above the text; the result card comes right below the form, full width; fields that sit side by side keep two columns only if they fit, otherwise they stack.

Page head: 56px violet-tinted tile with an open-book stroke icon, kicker 'Nomes de bebê', title 'Santo · Novela · Literatura', subtitle 'Três fontes, um nome para a vida toda. Cada sugestão traz a sua origem.'
Form card, 'Data de nascimento': selects 'Dia' (19) and 'Mês' (Março) with chevron icons, a full-width dark-ink button with a sparkle icon 'Descobrir nomes', and below three source badges, each with its own icon and color (never color alone): cross 'Santo' (amber-brown), tv 'Novela' (violet), open book 'Literatura' (green).
Result: a saint card with a violet top rule: badge 'Santo do dia' and a date pill with a calendar icon '19 de Março', title 'São José', a two-line muted description; then a card with kicker 'Sugestões de nome' and two columns 'Menino' (user icon) and 'Menina' (user icon), each a light-fill box with three blocks separated by hairlines tagged by the source badge: Santo - José / José; Novela - 'Zaquieu' / 'Deborah' with 'Mar do Sertão (2023)'; Literatura - 'Bingley' with 'Orgulho e Preconceito — Jane Austen' / 'Dona Flor' with 'Dona Flor e Seus Dois Maridos — Jorge Amado'. Footnote: 'As três fontes são independentes: cada nome tem a sua própria origem.'
Empty state in the result column: dashed box, calendar icon, 'Escolha o dia e o mês', 'Mostramos o santo do dia e nomes de menino e menina por fonte.' Error variant: a rose inline message with an alert icon under the selects: 'Selecione o dia e o mês.'
```

**Desktop 1280x800**

```
Design the "Santo, novela, literatura" screen at 1280x800 (desktop only). Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent violet #7C5CD6 for the icon tile, kicker, focus ring and the result highlight.

LAYOUT (desktop): content 1120px wide; sticky 64px header with the ink grid mark + 'Utilitários', '› Santo, novela, literatura' and the round theme button; compact page head (tile left of the text); two columns - the form card on the left, the result column (empty state until the user asks) on the right. The result updates live while typing (no submit button).

Page head: 56px violet-tinted tile with an open-book stroke icon, kicker 'Nomes de bebê', title 'Santo · Novela · Literatura', subtitle 'Três fontes, um nome para a vida toda. Cada sugestão traz a sua origem.'
Form card, 'Data de nascimento': selects 'Dia' (19) and 'Mês' (Março) with chevron icons, a full-width dark-ink button with a sparkle icon 'Descobrir nomes', and below three source badges, each with its own icon and color (never color alone): cross 'Santo' (amber-brown), tv 'Novela' (violet), open book 'Literatura' (green).
Result: a saint card with a violet top rule: badge 'Santo do dia' and a date pill with a calendar icon '19 de Março', title 'São José', a two-line muted description; then a card with kicker 'Sugestões de nome' and two columns 'Menino' (user icon) and 'Menina' (user icon), each a light-fill box with three blocks separated by hairlines tagged by the source badge: Santo - José / José; Novela - 'Zaquieu' / 'Deborah' with 'Mar do Sertão (2023)'; Literatura - 'Bingley' with 'Orgulho e Preconceito — Jane Austen' / 'Dona Flor' with 'Dona Flor e Seus Dois Maridos — Jorge Amado'. Footnote: 'As três fontes são independentes: cada nome tem a sua própria origem.'
Empty state in the result column: dashed box, calendar icon, 'Escolha o dia e o mês', 'Mostramos o santo do dia e nomes de menino e menina por fonte.' Error variant: a rose inline message with an alert icon under the selects: 'Selecione o dia e o mês.'
```

---

## 7. Estados e tema escuro

**Mobile 375x812**

```
Design a states screen of the Utilitários site at 375x812 (mobile only): single column, result card right below the form. Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent amber #B45309 (lightened in dark).

Show the "Álcool ou gasolina" tool in DARK theme (page #1F2A2F, cards #2A373D with #3D4E56 borders and no shadows, text #EEF3F2, muted #A8B8BD, lightened amber accent, active controls light #EEF3F2 with dark text, a round sun icon button in the header) in its VALIDATION-ERROR state: the 'Gasolina' field contains 'abc' and has a rose #FF8FA5 border, a rose tint fill and the message 'Use só números, como 6,29.' with an alert icon below it; 'Etanol' contains 4,19; the result card shows a rose dashed box with an alert icon, the title 'Confira os campos' and 'Algum valor não parece um número. Corrija o campo marcado em vermelho.'
Keep the same header (ink grid mark + 'Utilitários', '› Álcool ou gasolina'), system sans-serif, tabular numerals, stroke SVG icons and the 10/14/18px radii.
Other states of the same screen (generate separately by replacing the state above): EMPTY (all fields blank with placeholders 6,29 / 4,19 / 12 / 8,5; result card with the dashed empty state, a fuel pump icon, 'Informe os dois preços' and 'O resultado aparece aqui, na hora, conforme você digita.') and RESULT IN DARK (verdict 'Abasteça com etanol', green pill 'Etanol compensa', huge lightened-amber '66,6%'). For the AutoFin, the equivalent error is a rose-tint box above the results: 'A entrada é maior ou igual ao valor. Diminua a entrada ou corrija o valor.'
```

**Desktop 1280x800**

```
Design a states screen of the Utilitários site at 1280x800 (desktop only): two columns, the form card on the left, the sticky result card (up to 440px) on the right. Utilitários site (all UI text in Brazilian Portuguese): soft-green page #EAF0EE, white cards with 1px hairline borders (#DCE5E2) and gentle layered shadows, radii 10px (inputs) / 14px / 18px (cards) / 24px (hero), system sans-serif, tabular numerals, 24px stroke SVG icons (1.75px, no emojis), active controls and primary buttons filled in dark ink #1B2A2E with white text, a round moon/sun theme button in the header, touch targets of at least 44px. Tool accent amber #B45309 (lightened in dark).

Show the "Álcool ou gasolina" tool in DARK theme (page #1F2A2F, cards #2A373D with #3D4E56 borders and no shadows, text #EEF3F2, muted #A8B8BD, lightened amber accent, active controls light #EEF3F2 with dark text, a round sun icon button in the header) in its VALIDATION-ERROR state: the 'Gasolina' field contains 'abc' and has a rose #FF8FA5 border, a rose tint fill and the message 'Use só números, como 6,29.' with an alert icon below it; 'Etanol' contains 4,19; the result card shows a rose dashed box with an alert icon, the title 'Confira os campos' and 'Algum valor não parece um número. Corrija o campo marcado em vermelho.'
Keep the same header (ink grid mark + 'Utilitários', '› Álcool ou gasolina'), system sans-serif, tabular numerals, stroke SVG icons and the 10/14/18px radii.
Other states of the same screen (generate separately by replacing the state above): EMPTY (all fields blank with placeholders 6,29 / 4,19 / 12 / 8,5; result card with the dashed empty state, a fuel pump icon, 'Informe os dois preços' and 'O resultado aparece aqui, na hora, conforme você digita.') and RESULT IN DARK (verdict 'Abasteça com etanol', green pill 'Etanol compensa', huge lightened-amber '66,6%'). For the AutoFin, the equivalent error is a rose-tint box above the results: 'A entrada é maior ou igual ao valor. Diminua a entrada ou corrija o valor.'
```
