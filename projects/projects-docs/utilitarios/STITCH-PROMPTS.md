# Utilitários — Prompts Stitch

Prompts em inglês para o Google Stitch, gerados a partir do site atual ([index.html](index.html), as ferramentas em `combustivel/`, `parcelar/`, `rachar/`, [autofin/](autofin/) e [santo-novela/](santo-novela/)) e dos tokens de [design/design.json](design/design.json) e [shared/ui.css](shared/ui.css): cores, componentes, textos e dados reais.

**Como usar:** cole primeiro o **Design System** em um projeto novo do Stitch; depois gere uma tela por vez. Cada prompt de tela repete o essencial do estilo para funcionar isolado. O site é **responsivo (celular primeiro, 375x812; no computador, coluna central de até 720px, e 1000px no AutoFin)**: gere cada tela no celular e, se quiser, uma segunda vez em desktop. O estilo de referência (verde, cartões brancos suaves, controle ativo em tinta escura) já está embutido nos prompts.

**Telas:** 1 Início · 2 AutoFin (simular e resultado) · 3 Álcool ou gasolina · 4 À vista ou parcelado · 5 Rachar a conta · 6 Santo, novela, literatura · 7 Estados (vazio, erro e tema escuro).

---

## Design System (colar primeiro)

```
Create a responsive web design system (mobile-first, 375px, scaling to a centered column on desktop) for "Utilitários", a small site of everyday money and decision tools: financing a car, ethanol vs gasoline, cash vs installments, splitting a restaurant bill, baby names by birth date. No sign-up, no backend: everything is calculated in the browser, results appear instantly and are explained in plain Portuguese. All UI text in Brazilian Portuguese.

LOOK & FEEL: clean, calm and trustworthy, like a pocket calculator that explains itself. Soft green-tinted page, white cards with a 1px hairline border and a gentle layered shadow, moderate rounded corners, generous spacing, large friendly numbers. Active controls are filled in dark ink (not in the accent color); the accent color appears only as a thin marker, icon tile, focus ring and result highlight. Each of the five tools owns one accent color so the user always knows where they are. Light and dark themes, switched by a small "Tema" button in the header.

COLORS (light)
- Page background #EAF0EE; secondary fill #F3F6F5; cards #FFFFFF; hairline border #DCE5E2, stronger border #C8D4D1.
- Text #1B2A2E; muted text #5D6E73. Ink for active controls #1B2A2E with white text.
- Site accent (home) #0F7A5A, bright green #0F9D54. Success #0F9D54. Danger #C2415B.
- Tool accents: AutoFin #0F9D54 (green), Combustível #D97706 (amber), Parcelar #2563EB (blue), Rachar #C2415B (rose), Santo-novela #7C5CD6 (violet). Each tool page uses only its own accent for the icon tile, the kicker label, the focus ring and the main result highlight; tints at 12% for chip backgrounds.
COLORS (dark)
- Page #1F2A2F; cards #2A373D; secondary fill #34444B; border #3D4E56 / #52656D; text #EEF3F2; muted #A8B8BD; bright green #35D585 with dark text #06261A; danger #FF8FA5; ink for active controls is light #EEF3F2 with dark text. No shadows in dark, borders only.

TYPOGRAPHY: system UI sans-serif (-apple-system, Segoe UI, system-ui). Page titles 26-30px bold with tight letter-spacing (-0.02em); body 15px / 1.55; small labels 11-12px uppercase, letter-spaced, semibold, muted or in the tool accent. All money and results use tabular monospace numerals (ui-monospace, Cascadia Mono, Consolas), large (32-44px) for the key result.

SHAPE & ELEVATION: radii 10px (inputs, chips), 14px (buttons, small cards), 18px (large cards, hero). Cards: white, 1px hairline border, shadow 0 2px 4px rgba(20,50,40,.05) + 0 18px 32px -18px rgba(20,50,40,.28); small elements use 0 1px 2px + 0 6px 14px -8px. Focus ring 2px in the tool accent with 2px offset. Subtle motion only (cards rise in with a short stagger, arrow nudges on hover); respect reduced motion.

COMPONENTS
- Header: left "← Utilitários" back link (40px tall tap target), right a small "Tema" toggle button; on tool pages the center shows the tool name. Max width 720px, 16px side padding.
- Tool card (home): white card, 48px rounded icon tile tinted with the tool color (emoji-style icon: car, fuel pump, credit card, pizza, baby), bold title, one-line muted description, trailing arrow "→".
- Form field: small uppercase label above, white input with 10px radius, 1.5px border #C8D4D1, 2px accent border on focus, numeric keypad on mobile, "R$" prefix where it is money; optional fields say "(opcional)" in the label.
- Segmented control and chips: pill/rounded buttons; selected one filled in dark ink with white text; presets as chips (e.g. 12x, 24x, 36x, 48x, 60x).
- Slider with synced number field (AutoFin entry and interest rate).
- Primary button: dark ink fill, white semibold text, 14px radius, 52px tall, full width on mobile, label "Calcular". Secondary: white with hairline border.
- Result card: tool-accent 12% tint header strip with a small kicker ("RESULTADO"), the verdict in one bold sentence, the key number huge in monospace, then a plain-language explanation paragraph and a compact breakdown list (label left, value right, hairline dividers).
- Verdict banner: green (good), amber (warning) or rose (bad) tint with a dot icon and a one-line message.
- Stacked bar for cost composition (down payment / financed / interest and fees), with a legend.
- Glossary hint: underlined term with a small "?" that opens a modal sheet.
- Footer line: "Utilitários · contas e decisões rápidas" and a note "Nada sai do seu aparelho".

Tone: practical, plain-spoken, reassuring; never financial jargon without an explanation next to it.
```

---

## 1. Início

```
Design the home screen of "Utilitários" (responsive web, mobile 375x812, all UI text in Brazilian Portuguese): a calm, soft-green page (#EAF0EE) with white cards, hairline borders, moderate rounded corners, a small "Tema" toggle top right, active controls in dark ink, system sans-serif, tabular monospace numerals.

Header: wordmark "Utilitários" on the left, "Tema" button on the right.
Hero: small uppercase kicker "Cinco ferramentas", big title "Contas e decisões rápidas", subtitle "Sem cadastro: os cálculos são feitos no seu navegador."
Five tool cards stacked (a 2-column grid on desktop), each with a tinted rounded icon tile, bold title, muted one-liner and a trailing "→":
- 🚗 AutoFin — "Quanto o financiamento do carro custa de verdade." (green #0F9D54)
- ⛽ Álcool ou gasolina — "Qual compensa hoje no seu carro." (amber #D97706)
- 💳 À vista ou parcelado — "O juro escondido nas parcelas." (blue #2563EB)
- 🍕 Rachar a conta — "Cada um paga o que consumiu." (rose #C2415B)
- 👶 Santo, novela, literatura — "Nomes de bebê pela data de nascimento." (violet #7C5CD6)
Below, three short value blocks numbered 01, 02, 03: "Sem cadastro — Abriu, preencheu, viu o resultado. Nada para criar nem confirmar.", "Tudo no seu aparelho — Os cálculos rodam no navegador e nenhum dado sai do celular ou do computador.", "Em português simples — Cada resultado vem explicado, sem jargão e sem letras miúdas."
Footer: "Utilitários · contas e decisões rápidas".
Each card has a thin left-edge or icon tint in its own tool color. Subtle shadow, generous spacing.
```

---

## 2. AutoFin — simular

```
Design the "AutoFin" screen (responsive web, mobile 375x812, all UI text in Brazilian Portuguese) of the Utilitários site: a car-financing simulator for people who do not know finance terms. Soft-green page #EAF0EE, white cards with 1px hairline borders and gentle layered shadows, 14-18px radii, system sans-serif, tabular monospace numbers, active controls filled in dark ink #1B2A2E, tool accent green #0F9D54 only for markers, icon tile and focus ring.

Header: "← Utilitários", center "AutoFin", "Tema" toggle.
Hero: kicker "FINANCIAMENTO", title "Vai financiar um carro? Descubra quanto ele realmente vai custar."
Four numbered step cards:
1. Carro — a row with a colored dot (used later in charts), name "Hatch 1.0" and price "R$ 68.000"; a second row "SUV compacto — R$ 112.000"; link-style button "+ Comparar com outro carro"; a "×" on each row when there is more than one.
2. Entrada — slider from 0 to 80% synced with a money field "R$ 13.600"; preset chips "Sem entrada", "10%", "20%", "30%", "40%"; one muted sentence commenting the choice.
3. Prazo — button row 12x, 24x, 36x, 48x, 60x, 72x; each shows the smallest installment below the label (e.g. "R$ 1.420"); selected one is filled in dark ink; at 60x+ an amber note "Prazos longos custam mais juros".
4. Taxa de juros — slider 0,50% to 4,00% a.m. synced with a number field "1,69 %"; preset chips 0,99% (promoção), 1,30%, 1,69%, 1,97% (média), 2,20%, 2,50%; below it the yearly equivalent "≈ 22,3% ao ano" and a small tag comparing with the market average.
Optional "Extra" card: "Renda mensal (opcional)" and a collapsed "Opções avançadas" (incluir IOF, tarifas, seguro, Price ou SAC).
Sticky summary: on mobile a fixed bottom bar "Parcela R$ 1.296 · Total R$ 77.760" with a "Ver resultado" button; on desktop a side panel with the same figures.
```

---

## 2b. AutoFin — resultado e conferir o vendedor

```
Design the result section of the "AutoFin" car-financing page (responsive web, mobile 375x812, all UI text in Brazilian Portuguese; Utilitários site: soft-green page #EAF0EE, white cards with hairline borders and layered shadows, tabular monospace numbers, dark-ink active controls, green accent #0F9D54).

Top: a verdict banner (green tint #0F9D54 at 12%, dot icon): "O Hatch 1.0 é o mais barato no total: você paga R$ 9.760 a mais que o preço."
One result card per car (two cars compared, each with its own color dot): car name and price; the installment huge in monospace "R$ 1.296 /mês" (with Price selected; if SAC show first and last installment); a stacked bar split into Entrada / Financiado / Juros e encargos with a legend; the sentence "A cada R$ 100 financiados, você devolve R$ 143"; key lines: Total pago R$ 77.760 · Paga a mais R$ 9.760 · CET 24,1% a.a.; an expandable "Ver detalhes" block (IOF, tarifas, seguro, tabela de parcelas). Underlined terms such as "CET" and "IOF" carry a small "?" that opens a glossary modal sheet.
Then a card "Conferir a proposta do vendedor": choose the car, a field "Parcela que o vendedor falou (R$)", optional fields "Número de parcelas" and "Valor financiado", button "Conferir" (dark ink). Result: a rose banner "Essa parcela embute juros de 2,9% ao mês, acima da média de mercado (1,97%)." with a small comparison line.
Below: short sections "Perguntas frequentes", "Seus direitos" and "Glossário" as collapsed accordions.
```

---

## 3. Álcool ou gasolina

```
Design the "Álcool ou gasolina" screen (responsive web, mobile 375x812, all UI text in Brazilian Portuguese) of the Utilitários site: soft-green page #EAF0EE, white cards, 1px hairline borders, gentle layered shadows, 14-18px radii, system sans-serif, tabular monospace numerals, dark-ink active controls; tool accent amber #D97706 for the icon tile, kicker, focus ring and result highlight.

Header: "← Utilitários", center "Álcool ou gasolina", "Tema" toggle.
Title block: kicker "COMBUSTÍVEL", title "⛽ Álcool ou gasolina?", subtitle "Informe os dois preços e veja qual compensa abastecer."
Form card: "Gasolina (R$/litro)" 6,29 · "Etanol (R$/litro)" 4,19 · "Km/l com gasolina (opcional)" 12 · "Km/l com etanol (opcional)" 8,4. Helper line: "Sem o consumo, usamos a regra dos 70%." Primary button "Calcular" (dark ink, 52px, full width).
Result card (amber tint strip): kicker "RESULTADO", verdict "Abasteça com etanol", huge monospace "R$ 0,499 por km" for etanol vs "R$ 0,524 por km" for gasolina shown as two bars side by side with the winner highlighted in amber and a check mark; explanation: "O etanol custa 66,6% do preço da gasolina. Abaixo de 70%, ele compensa." Small footnote on how the calculation works.
Also show a compact state with only the two prices filled (70% rule) beneath as a collapsed variant.
```

---

## 4. À vista ou parcelado

```
Design the "À vista ou parcelado" screen (responsive web, mobile 375x812, all UI text in Brazilian Portuguese) of the Utilitários site: soft-green page #EAF0EE, white cards, 1px hairline borders, layered soft shadows, 14-18px radii, system sans-serif, tabular monospace numerals, dark-ink active controls; tool accent blue #2563EB for the icon tile, kicker, focus ring and highlights.

Header: "← Utilitários", center "À vista ou parcelado", "Tema" toggle.
Title block: kicker "COMPRAS", title "💳 À vista ou parcelado?", subtitle "Descubra o juro escondido e qual opção compensa de verdade."
Form card: "Preço à vista, com desconto (R$)" 2.400 · "Número de parcelas" 10 · "Valor de cada parcela (R$)" 270 · segmented control "Primeira parcela": "daqui a 30 dias" (selected, dark ink) / "no ato da compra" · "Seu dinheiro rende (% ao mês)" 0,8. Button "Calcular" (dark ink).
Result card (blue tint strip): verdict "Pague à vista", the hidden interest rate huge in monospace "2,6% ao mês" with the sentence "O parcelamento embute esse juro. Seu dinheiro rende só 0,8%."; a two-column comparison: "À vista R$ 2.400" vs "Parcelado: valor presente R$ 2.510"; "Você economiza R$ 110 pagando à vista". A small timeline of the 10 installments as dots, and a line explaining valor presente in plain words.
Include a variant where the verdict is "Parcelar compensa" in green.
```

---

## 5. Rachar a conta

```
Design the "Rachar a conta" screen (responsive web, mobile 375x812, all UI text in Brazilian Portuguese) of the Utilitários site: soft-green page #EAF0EE, white cards, 1px hairline borders, layered soft shadows, 14-18px radii, system sans-serif, tabular monospace numerals, dark-ink active controls; tool accent rose #C2415B for the icon tile, kicker, focus ring and highlights.

Header: "← Utilitários", center "Rachar a conta", "Tema" toggle.
Title block: kicker "CONTAS EM GRUPO", title "🍕 Rachar a conta", subtitle "Cada um paga só o que consumiu, sem perder nem sobrar centavo."
Step 1 "Quem estava na mesa": a "Nome" field with button "Adicionar pessoa"; below, removable colored chips for Ana, Bruno, Carla, Diego.
Step 2 "O que foi pedido": fields "Item" and "Valor (R$)", button "Adicionar item"; each added item is a row card, e.g. "Pizza grande — R$ 78,00" with the line "Quem dividiu este item:" and person chips as toggles (selected chips filled in dark ink: Ana, Bruno, Carla), plus a remove icon; another row "Refrigerante 2L — R$ 14,00" shared by all four.
Step 3 "Quanto cada um paga": a switch "Incluir 10% de serviço" (on), then a card per person with name, huge monospace amount and a small breakdown of items (Ana R$ 31,40 …), and a final total line "Total da conta R$ 101,20 (com serviço R$ 111,32)". A check line "A soma bate com a conta" in green. Button "Copiar resumo" (secondary).
Show a second version with the empty state of step 2: dashed outline "Adicione pessoas e itens para ver quanto cada um paga."
```

---

## 6. Santo, novela, literatura

```
Design the "Santo, novela, literatura" screen (responsive web, mobile 375x812, all UI text in Brazilian Portuguese) of the Utilitários site: soft-green page #EAF0EE, white cards, 1px hairline borders, layered soft shadows, 14-18px radii, system sans-serif, dark-ink active controls; tool accent violet #7C5CD6 for the icon tile, kicker, focus ring and source badges.

Header: "← Utilitários", center "Santo, novela, literatura", "Tema" toggle.
Title block: kicker "NOMES DE BEBÊ", title "👶 Três fontes, um nome para a vida toda", legend with three colored badges: Santo, Novela, Literatura.
Form card: two selects "Dia" (24) and "Mês" (Junho) and a primary button "Descobrir nomes" (dark ink, full width).
Result: a pill with the date "24 de Junho"; a saint card "São João Batista" with a two-line description; then two cards, "Menino" and "Menina", each with three blocks tagged by a colored source badge: Santo — João / Joana; Novela — name with "Obra (ano)", e.g. "Pedro — Pantanal (1990)"; Literatura — name with "Obra — Autor", e.g. "Capitu — Dom Casmurro — Machado de Assis". Footer note: "As três fontes são independentes: cada nome tem sua própria origem."
Include the error variants: "Selecione o dia e o mês." as a rose inline message under the form.
```

---

## 7. Estados e tema escuro

```
Design a states sheet for the Utilitários site (responsive web, mobile 375x812, all UI text in Brazilian Portuguese), showing the same "Álcool ou gasolina" screen in three states side by side:
1. Empty form with all fields blank, placeholders in muted text, "Calcular" button disabled (muted fill).
2. Validation error: the two price fields highlighted with a rose #C2415B 1.5px border and the message "Informe o preço da gasolina e do etanol." under the form; no result yet.
3. Dark theme with a result: page #1F2A2F, cards #2A373D with #3D4E56 borders and no shadows, text #EEF3F2, muted #A8B8BD, bright accent amber, active controls light #EEF3F2 with dark text, result "Abasteça com etanol".
Keep the same header ("← Utilitários", tool name, "Tema" toggle), system sans-serif, tabular monospace numerals, 14-18px radii.
```
