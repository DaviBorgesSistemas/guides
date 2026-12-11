# Utilitários — Prompts Stitch

Prompts em inglês para o Google Stitch, gerados a partir do site atual ([index.html](index.html), as ferramentas em `combustivel/`, `parcelar/`, `rachar/`, [autofin/](autofin/) e [santo-novela/](santo-novela/)) e dos tokens de [design/design.json](design/design.json), [shared/base.css](shared/base.css) e [shared/ui.css](shared/ui.css): cores, componentes, textos e dados reais.

**Como usar:** cole primeiro o **Design System** em um projeto novo do Stitch; depois gere uma tela por vez. Cada prompt de tela repete o essencial do estilo para funcionar isolado. O site é **responsivo (celular primeiro, 375x812; no computador, 1280x800 com conteúdo de até 1120px)**: gere cada tela nos dois tamanhos. No computador, as ferramentas têm **duas colunas** (formulário à esquerda, resultado fixo à direita) e o início tem **grade de 3 colunas**; no celular tudo vira coluna única com o resultado logo abaixo do formulário. Os ícones são **SVG de traço** (nada de emoji). O estilo de referência (verde, cartões brancos suaves, controle ativo em tinta escura) já está embutido nos prompts.

**Telas:** 1 Início · 2 AutoFin (simular e resultado) · 3 Álcool ou gasolina · 4 À vista ou parcelado · 5 Rachar a conta · 6 Santo, novela, literatura · 7 Estados (vazio, erro e tema escuro).

---

## Design System (colar primeiro)

```
Create a responsive web design system (mobile-first 375px; desktop 1280px with a content width of up to 1120px) for "Utilitários", a small site of everyday money and decision tools: financing a car, ethanol vs gasoline, cash vs installments, splitting a restaurant bill, baby names by birth date. No sign-up, no backend: everything is calculated in the browser, results appear instantly and are explained in plain Portuguese. All UI text in Brazilian Portuguese.

LOOK & FEEL: clean, calm and professional, like a pocket calculator that explains itself. Soft green-tinted page, white cards with a 1px hairline border and a gentle layered shadow, moderate rounded corners, a strict 4px spacing scale, large friendly numbers. Active controls and the primary button are filled in dark ink (not in the accent color); the accent color appears only as a thin top rule on the result card, the icon tile, the small uppercase kicker, the focus ring and the key number. Each of the five tools owns one accent color so the user always knows where they are. Light and dark themes, switched by a round icon button (moon / sun) in the header. NO emojis anywhere: all icons are consistent 24px stroke SVG icons (1.75px stroke, round caps and joins, Lucide-like): car, fuel pump, credit card, receipt, open book, arrow, check, alert, info, calendar, trash, plus, chevron.

COLORS (light)
- Page background #EAF0EE; secondary fill #F3F6F5; cards #FFFFFF; hairline border #DCE5E2, stronger border #BCCAC6.
- Text #1B2A2E; muted text #526367 (AA contrast on page and cards). Ink for active controls and primary button #1B2A2E with white text.
- Site accent (home hero, brand) #0F7A5A to #0A4B3A gradient. Success #09723D, warning #A34A07, danger #B83550 (each also used as 13% tint backgrounds for pills and alerts).
- Tool accents: AutoFin #0F9D54 (green), Combustível #D97706 on the home tile and #B45309 (darker, AA text contrast) on its own page (amber), Parcelar #2563EB (blue), Rachar #C2415B (rose), Santo-novela #7C5CD6 (violet). A tool page uses only its own accent for the icon tile (13% tint + 22% border), the kicker, the focus ring and the main result highlight.
COLORS (dark)
- Page #1F2A2F; cards #2A373D; secondary fill #34444B; borders #3D4E56 / #52656D; text #EEF3F2; muted #A8B8BD; success #35D585; warning #F5B44A; danger #FF8FA5; accents are lightened ~48% toward white for text. Ink for active controls is light #EEF3F2 with dark text. No shadows in dark, borders only.

TYPOGRAPHY: system UI sans-serif (-apple-system, Segoe UI, system-ui); no web fonts. Scale 12 / 14 / 16 / 18 / 22 / 30 / 48px. Page titles 30px bold, letter-spacing -0.03em; hero title up to 48px; body 16px / 1.55 (15px for descriptions); small kickers 12px uppercase, letter-spaced 0.1em, bold. All money and result figures use tabular numerals; the big result number is 36-48px bold in the tool accent.

SPACING & SHAPE: spacing scale 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64; page gutter 16px mobile, 24px tablet, 32px desktop. Radii 10px (inputs), 14px (tiles, stat boxes), 18px (cards), 24px (hero), full pill for buttons and chips. Cards: white, 1px hairline border, shadow 0 1px 2px rgba(20,50,40,.05) + 0 6px 14px -8px rgba(20,50,40,.14); the result card uses the stronger 0 2px 4px + 0 18px 32px -18px rgba(20,50,40,.28). Touch targets at least 44px. Focus ring 2px in the accent with 2px offset. Subtle motion only (cards rise in with a short stagger, arrow nudges on hover); respect reduced motion.

LAYOUT: sticky header 64px (brand mark + "Utilitários", breadcrumb with the tool name, round theme button) over a hairline. Tool pages: a compact page head (56px accent icon tile, kicker, 30px title, one-line subtitle), then on desktop two columns - form cards on the left, a sticky result card (up to 440px) on the right; on mobile a single column with the result card right below the form.

COMPONENTS
- Header: left a 32px ink rounded square with a 2x2 grid icon + "Utilitários" (name hidden on small mobile when a breadcrumb is shown), then "› Tool name", right the 44px round theme button.
- Tool card (home): white card, 52px rounded icon tile tinted with the tool color and a stroked SVG icon, small uppercase category on the right, bold 22px title, one-line muted description, a hairline and a footer row with an action label and a 32px round arrow button that turns ink on hover. The first card (AutoFin) is wider (spans 2 of 3 columns) and shows three small tags in the footer.
- Home hero: deep green gradient card with a faint 32px grid pattern, kicker, 48px title, one-line subtitle, three stats in tabular numerals (5 ferramentas · 0 cadastros · 100% no seu aparelho) and, on desktop, a loose cluster of five glass icon tiles on the right.
- Value strip: one white card divided into three columns (stacked on mobile), each with a 44px outlined icon tile (shield-check, phone, chat), a bold title and a muted sentence.
- Form field: 14px semibold label above; 48px tall input with 10px radius, light fill, 1px border #BCCAC6, and inline prefix ("R$") and suffix ("/litro", "km/l", "% ao mês", "x") in muted text; focus = accent border + 3px soft ring on white; error = rose border, rose tint and a message with an alert icon below; disabled = 55% opacity; helper text 13px muted under the field; optional fields say "(opcional)" in the label; numeric keypad on mobile.
- Select: same field style with a chevron icon on the right.
- Chips and toggles: pill chips 44px tall; selected = filled dark ink with a radio dot. Switch: 44x26 track, ink when on.
- Slider with synced number field (AutoFin entry and interest rate).
- Primary button: dark ink pill, white semibold text, 44-48px tall, optional leading 18px icon; full width on mobile where it is the main action. Secondary: transparent with hairline border. Icon button 44px round.
- Result card: 4px accent rule on top, row with kicker "RESULTADO" and a status pill (check icon + short label), the verdict in one bold 22px sentence, the key number huge in the accent, one muted explanation sentence, then a visual comparison (meter or bars) and 2-column stat boxes (14px radius, light fill, label 12px muted over a bold tabular value; the winning box gets an accent border and tint).
- Empty state: dashed hairline box, 56px round icon tile, bold title, one muted sentence. Error state: same box with rose dashed border, rose-tint icon and the message.
- Meter: 14px bar with a green zone up to the limit, a filled bar to the current value, an ink tick at the limit and a 0% / limit / 100% scale.
- Verdict banner and alerts: green, amber or rose tint with a round check / alert / x icon and a one-line message.
- Stacked bar for cost composition (down payment / financed / interest and fees), with a legend.
- Glossary hint: underlined term with a small "?" that opens a modal sheet.
- Footer line: "Utilitários · contas e decisões rápidas" and "Nada sai do seu aparelho", over a hairline.

Tone: practical, plain-spoken, reassuring; never financial jargon without an explanation next to it.
```

---

## 1. Início

```
Design the home screen of "Utilitários" (responsive web, mobile 375x812 and desktop 1280x800, all UI text in Brazilian Portuguese): a calm, soft-green page (#EAF0EE) with white cards, 1px hairline borders, moderate rounded corners (18px cards, 24px hero), a round moon/sun theme button top right, active controls in dark ink, system sans-serif, tabular numerals, consistent 24px stroke SVG icons (no emojis).

Header (sticky, 64px): a 32px dark-ink rounded square with a 2x2 grid icon and the wordmark "Utilitários" on the left, the round theme button on the right.
Hero: deep green gradient card (#0F7A5A to #0A4B3A) with a faint grid pattern; small uppercase kicker "Cinco ferramentas", big title "Contas e decisões rápidas", subtitle "Sem cadastro: os cálculos são feitos no seu navegador e o resultado vem explicado."; below, three stats in tabular numerals: "5 ferramentas", "0 cadastros", "100% no seu aparelho". On desktop, a loose cluster of five glass icon tiles (car, fuel pump, credit card, receipt, open book) on the right.
Tool cards in a 3-column grid on desktop (AutoFin spans 2 columns), 1 column on mobile. Each card: 52px icon tile tinted with the tool color, small uppercase category at the top right, bold title, muted one-liner, a hairline, and a footer with an action label and a 32px round arrow button:
- Car icon · FINANCIAMENTO · AutoFin — "Quanto o financiamento do carro custa de verdade." (green #0F9D54); footer tags "Price e SAC", "CET e IOF", "Confere o vendedor"
- Fuel pump icon · COMBUSTÍVEL · Álcool ou gasolina — "Qual compensa hoje no seu carro." (amber #D97706) · "Comparar"
- Credit card icon · COMPRAS · À vista ou parcelado — "O juro escondido nas parcelas." (blue #2563EB) · "Comparar"
- Receipt icon · CONTAS EM GRUPO · Rachar a conta — "Cada um paga o que consumiu." (rose #C2415B) · "Dividir"
- Open book icon · NOMES DE BEBÊ · Santo, novela, literatura — "Nomes de bebê pela data de nascimento." (violet #7C5CD6) · "Descobrir"
Below, one white card split into three columns (stacked on mobile), each with a 44px outlined icon tile: shield-check "Sem cadastro — Abriu, preencheu, viu o resultado. Nada para criar nem confirmar.", phone "Tudo no seu aparelho — Os cálculos rodam no navegador e nenhum dado sai do celular ou do computador.", chat "Em português simples — Cada resultado vem explicado, sem jargão e sem letras miúdas."
Footer over a hairline: "Utilitários · contas e decisões rápidas" and "Nada sai do seu aparelho".
Hover state of a card: lifts 3px, border takes a tint of the tool color, the arrow button turns dark ink.
```

---

## 2. AutoFin — simular

```
Design the "AutoFin" screen (responsive web, mobile 375x812 and desktop 1280x800, all UI text in Brazilian Portuguese) of the Utilitários site: a car-financing simulator for people who do not know finance terms. Soft-green page #EAF0EE, white cards with 1px hairline borders and gentle layered shadows, 10/14/18px radii, system sans-serif, tabular numerals, stroke SVG icons (no emojis), active controls and primary buttons filled in dark ink #1B2A2E, green accent #0F7A5A for step numbers, slider and focus ring.

Header (sticky, same as the other tools): ink grid mark + "Utilitários", "› AutoFin", section links "Simular · Resultado · Conferir vendedor · Perguntas · Seus direitos · Glossário" (second row on mobile, horizontally scrollable), round theme button.
Hero: deep green gradient card with faint grid, kicker "Financiamento de carro", title "Vai financiar um carro? Descubra quanto ele realmente vai custar.", subtitle "Responda 4 perguntas simples...", three pills with a check icon: "Grátis e sem cadastro", "Seus dados ficam só neste aparelho", "Sem letras miúdas".
Desktop: two columns - four numbered step cards on the left, a sticky live-summary card on the right ("RESUMO AO VIVO", car name, "R$ 1.296" huge with "por mês · 48 meses", lines Total pago no fim / Preço do carro / Você paga a mais in rose, dark-ink button "Ver resultado completo"). Mobile: single column with a fixed bottom bar "Parcela R$ 1.296 · Total R$ 77.760" and a "Detalhes" button.
Step cards (numbered circles):
1. Carro — a row with a colored dot (used later in charts), name "Hatch 1.0" and price "R$ 68.000"; a second row "SUV compacto — R$ 112.000"; dashed button "+ Comparar com outro carro"; a 44px round "x" icon button on each row when there is more than one.
2. Entrada — slider from 0 to 80% synced with a money field "R$ 13.600"; preset chips "Sem entrada", "10% do carro", "20% do carro", "30% do carro", "40% do carro"; one muted sentence on a light fill commenting the choice.
3. Prazo — six tiles 12x, 24x, 36x, 48x, 60x, 72x; each shows the installment and the total below the label; the selected one is filled in dark ink; one muted note about longer terms costing more interest.
4. Taxa de juros — slider synced with a number field "1,97 % ao mês"; preset chips "0,99% — promoção da montadora", "1,30% — excelente histórico", "1,69% — bom histórico", "1,97% — média do mercado" (selected), "2,20% — histórico ruim", "2,50% — histórico muito ruim"; the yearly equivalent sentence and a green pill with a check icon "Na média do mercado ou abaixo".
Optional card with a small "extra" pill: "Quer que a gente avise se a parcela pesar no seu bolso?" with a "Renda mensal" field and a collapsed "Opções avançadas (IOF, tarifas, seguro, tipo de parcela)".
```

---

## 2b. AutoFin — resultado e conferir o vendedor

```
Design the result section of the "AutoFin" car-financing page (responsive web, mobile 375x812 and desktop 1280x800, all UI text in Brazilian Portuguese; Utilitários site: soft-green page #EAF0EE, white cards with hairline borders and layered shadows, tabular numerals, stroke SVG icons, dark-ink active controls and buttons, green accent).

Top: a verdict banner (amber tint, 2px amber border, 40px round alert icon): "Atenção: dá para melhorar essa simulação" with "O carro que sai mais barato no fim é o Hatch 1.0: você paga R$ 77.760 no total e R$ 9.760 a mais que o preço (14,4%)." and a link "Ver pontos de atenção". (Green with check icon for good news, rose with x icon for worrying ones.)
Cards grid (3 columns on desktop, 1 on mobile), one result card per car with its own color dot; the cheapest gets a green 2px outline and a pill "Mais barato no total": car name; the installment huge "R$ 1.296" with "por mês, durante 48 meses"; a stacked bar split into Sua entrada / O carro financiado / Juros e encargos with a legend of values; the sentence "No final você terá pago R$ 77.760 por um carro de R$ 68.000."; the rose line "R$ 9.760 a mais que o preço (14,4%)."; a small muted line "A cada R$ 100 financiados, você devolve R$ 143."; an expandable "Ver como chegamos nesses números" (IOF, tarifas, seguro, tabela de parcelas). Underlined terms such as "CET" and "IOF" carry a small "?" that opens a glossary modal sheet.
Then a card "Conferir a proposta do vendedor": choose the car, a field "Parcela que o vendedor falou" with "R$" prefix, optional "Número de parcelas" and "Valor financiado", live result on the right on desktop: a rose box "Essa parcela embute juros de 2,9% ao mês, acima da média de mercado (1,97%)." with a two-box comparison (parcela do vendedor / parcela justa).
Below: alerts list with colored left border and round icons, then "Perguntas frequentes", "Seus direitos" (check list) and "Glossário" as accordions with a chevron.
```

---

## 3. Álcool ou gasolina

```
Design the "Álcool ou gasolina" screen (responsive web, mobile 375x812 and desktop 1280x800, all UI text in Brazilian Portuguese) of the Utilitários site: soft-green page #EAF0EE, white cards, 1px hairline borders, gentle layered shadows, 10/14/18px radii, system sans-serif, tabular numerals, stroke SVG icons (no emojis), dark-ink active controls; tool accent amber #B45309 for the icon tile, kicker, focus ring and result highlight.

Header (sticky): ink grid mark + "Utilitários", "› Álcool ou gasolina", round moon/sun theme button.
Page head: 56px amber-tinted tile with a fuel pump stroke icon, kicker "COMBUSTÍVEL", title "Álcool ou gasolina?", subtitle "Informe os dois preços e veja qual compensa abastecer."
Desktop: two columns - form card on the left, sticky result card (440px) on the right. Mobile: single column, result right below the form. The result updates live while typing (there is no submit button).
Form card, section "Preços no posto": two fields side by side, "Gasolina" with prefix "R$", value 6,29, suffix "/litro", and "Etanol" 4,19. Section "Consumo do carro (opcional)": "Com gasolina" 12 with suffix "km/l" and "Com etanol" 8,5 "km/l". Helper line: "Sem o consumo, usamos a regra dos 70%: etanol compensa quando custa menos que 70% da gasolina."
Result card (4px amber rule on top): kicker "RESULTADO" and a green pill with check "Etanol compensa"; verdict "Abasteça com etanol"; huge amber figure "66,6%" with "é quanto o etanol custa da gasolina"; the sentence "O etanol compensa quando custa menos de 70,8% da gasolina."; a meter bar with a green zone up to the limit, an amber fill to 66,6%, an ink tick at the limit and the scale "0% · limite 70,8% · 100%"; two stat boxes "Gasolina a cada 100 km R$ 52,42" and "Etanol a cada 100 km R$ 49,29" (the cheaper one highlighted with an amber border and tint).
Also show the empty state in the result column (dashed box, fuel pump icon, "Informe os dois preços", "O resultado aparece aqui, na hora, conforme você digita.") and a variant where the verdict is "Abasteça com gasolina" with an amber warning pill.
```

---

## 4. À vista ou parcelado

```
Design the "À vista ou parcelado" screen (responsive web, mobile 375x812 and desktop 1280x800, all UI text in Brazilian Portuguese) of the Utilitários site: soft-green page #EAF0EE, white cards, 1px hairline borders, layered soft shadows, 10/14/18px radii, system sans-serif, tabular numerals, stroke SVG icons (no emojis), dark-ink active controls; tool accent blue #2563EB for the icon tile, kicker, focus ring and highlights.

Header (sticky): ink grid mark + "Utilitários", "› À vista ou parcelado", round theme button.
Page head: 56px blue-tinted tile with a credit-card stroke icon, kicker "COMPRAS", title "À vista ou parcelado?", subtitle "Descubra o juro escondido e qual opção compensa de verdade."
Desktop: two columns - form card on the left, sticky result card on the right. Mobile: single column, result right below. Live result, no submit button.
Form card, section "A compra": "Preço à vista, com desconto" with prefix "R$" 900,00 (full width); "Número de parcelas" 10 with suffix "x" and "Valor de cada parcela" R$ 100,00 side by side; select "Primeira parcela": "daqui a 30 dias" / "no ato da compra". Section "Seu dinheiro": "Quanto ele rende" 0,8 with suffix "% ao mês" and the helper "Se você deixasse o valor à vista aplicado. Poupança e CDB costumam render entre 0,6% e 1%."
Result card (4px blue rule): kicker "RESULTADO", green pill with check "Melhor escolha", verdict "Pague à vista", huge blue "R$ 57,37" with "de vantagem, em dinheiro de hoje"; three horizontal bars with a colored square and values - "Preço à vista R$ 900,00" (ink), "As parcelas valem hoje R$ 957,37" (blue), "Total das parcelas R$ 1.000,00" (amber); a stat box "Juro embutido 1,96% ao mês"; muted footnote "Considera que você tem o dinheiro à vista e o deixaria rendendo. Impostos sobre o rendimento não entram."
Include the variant with verdict "Parcele" and the "Tanto faz" variant (amber pill with a scale icon, "Empate"), plus the empty state "Informe o preço e as parcelas".
```

---

## 5. Rachar a conta

```
Design the "Rachar a conta" screen (responsive web, mobile 375x812 and desktop 1280x800, all UI text in Brazilian Portuguese) of the Utilitários site: soft-green page #EAF0EE, white cards, 1px hairline borders, layered soft shadows, 10/14/18px radii, system sans-serif, tabular numerals, stroke SVG icons (no emojis), dark-ink active controls; tool accent rose #C2415B for the icon tile, kicker, focus ring and highlights.

Header (sticky): ink grid mark + "Utilitários", "› Rachar a conta", round theme button.
Page head: 56px rose-tinted tile with a receipt stroke icon, kicker "CONTAS EM GRUPO", title "Rachar a conta", subtitle "Cada um paga só o que consumiu, sem perder nem sobrar centavo."
Desktop: two columns - the two step cards stacked on the left, a sticky result card on the right. Mobile: single column, result card last.
Card 1, ink numbered circle "1" "Quem estava na mesa": field "Nome" with an inline dark-ink pill button "Adicionar"; below, pill chips for Ana, Bruno, Carla.
Card 2, "2" "O que foi pedido": fields "Item" (Pizza) and "Valor" (prefix "R$", 68,00); a fieldset "Quem dividiu este item" with toggle chips (selected = dark ink with a radio dot: Ana, Bruno; Carla unselected); dark-ink button with plus icon "Adicionar item"; an inline rose alert with an alert icon for errors ("Informe o valor." / "Adicione e marque pelo menos uma pessoa."); added items as rows: name and value in tabular numerals, the sharers in muted small text and a 44px round trash icon button ("Pizza R$ 68,00 · Ana, Bruno, Carla", "Refrigerante R$ 12,50 · Ana, Bruno").
Result card (4px rose rule): kicker "3 · QUANTO CADA UM PAGA", a switch "Incluir 10% de serviço" (on, ink track), huge rose "R$ 88,55" with "total da mesa, para 3 pessoas"; one row per person with a 32px rose-tint initial avatar, name, amount in tabular numerals and a thin bar proportional to the amount (Ana R$ 31,81, Bruno R$ 31,81, Carla R$ 24,93); a ruled total row "Total R$ 88,55".
Empty state in the result card: dashed box, receipt icon, "Nada para dividir ainda", "Adicione as pessoas e o que foi pedido. A divisão aparece aqui."
```

---

## 6. Santo, novela, literatura

```
Design the "Santo, novela, literatura" screen (responsive web, mobile 375x812 and desktop 1280x800, all UI text in Brazilian Portuguese) of the Utilitários site: soft-green page #EAF0EE, white cards, 1px hairline borders, layered soft shadows, 10/14/18px radii, system sans-serif (same family as the other tools, no serif), stroke SVG icons (no emojis), dark-ink active controls and buttons; tool accent violet #7C5CD6 for the icon tile, kicker, focus ring and the top rule of the result card.

Header (sticky): ink grid mark + "Utilitários", "› Santo, novela, literatura", round theme button.
Page head: 56px violet-tinted tile with an open-book stroke icon, kicker "NOMES DE BEBÊ", title "Santo · Novela · Literatura", subtitle "Três fontes, um nome para a vida toda. Cada sugestão traz a sua origem."
Desktop: two columns - form card on the left, result column on the right (empty state until the user asks). Mobile: single column.
Form card "Data de nascimento": selects "Dia" (19) and "Mês" (Março) with chevron icons, a full-width dark-ink button with a sparkle icon "Descobrir nomes", and below three source badges, each with its own icon and color (never color alone): cross "Santo" (amber-brown), tv "Novela" (violet), open book "Literatura" (green).
Result: a saint card with a violet top rule: badge "Santo do dia" and a date pill with a calendar icon "19 de Março", title "São José", two-line muted description; then a card "Sugestões de nome" with two columns "Menino" (blue user icon) and "Menina" (rose user icon), each a light-fill box with three blocks separated by hairlines, tagged by the source badge: Santo — José / José; Novela — "Zaquieu" / "Deborah" with "Mar do Sertão (2023)"; Literatura — "Bingley" with "Orgulho e Preconceito — Jane Austen" / "Dona Flor" with "Dona Flor e Seus Dois Maridos — Jorge Amado". Footnote: "As três fontes são independentes: cada nome tem a sua própria origem."
Empty state in the result column: dashed box, calendar icon, "Escolha o dia e o mês", "Mostramos o santo do dia e nomes de menino e menina por fonte."
Error variant: a rose inline message with an alert icon under the selects: "Selecione o dia e o mês."
```

---

## 7. Estados e tema escuro

```
Design a states sheet for the Utilitários site (responsive web, mobile 375x812 and desktop 1280x800, all UI text in Brazilian Portuguese), showing the same "Álcool ou gasolina" screen in three states side by side:
1. Empty: all fields blank with muted placeholders (6,29 / 4,19 / 12 / 8,5), the result card showing the dashed empty state with a fuel pump icon, "Informe os dois preços" and "O resultado aparece aqui, na hora, conforme você digita."
2. Validation error: the "Gasolina" field with the text "abc" has a rose #B83550 border, a rose tint fill and the message "Use só números, como 6,29." with an alert icon below it; the result card shows a rose dashed box with an alert icon, "Confira os campos" and "Algum valor não parece um número. Corrija o campo marcado em vermelho."
3. Dark theme with a result: page #1F2A2F, cards #2A373D with #3D4E56 borders and no shadows, text #EEF3F2, muted #A8B8BD, lightened amber accent for the kicker and the big "66,6%", active controls light #EEF3F2 with dark text, a green pill "Etanol compensa", verdict "Abasteça com etanol".
Keep the same header (ink grid mark + "Utilitários", "› Álcool ou gasolina", round sun icon button in dark), the two-column desktop layout with the sticky result card, system sans-serif, tabular numerals, stroke SVG icons and the 10/14/18px radii.
```
