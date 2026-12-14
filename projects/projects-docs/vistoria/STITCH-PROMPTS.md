# Vistoria — Prompts Stitch (app de campo e web)

![Vistoria: da vistoria em campo ao laudo, sem retrabalho](assets/banner.svg)

Prompts em inglês para o Google Stitch, para o **app de campo** (Flutter) da Fidelix & Cavalcante, Engenharia Diagnóstica. A parte web (site, portal e painel) vem depois das telas do app, na seção "Parte web". Conteúdo, campos e dados vêm de [ARQUITETURA.md](ARQUITETURA.md) (2.3 modelagem, 2.4 regras, 2.5 sincronização offline) e de [prototipo/dados.js](prototipo/dados.js). Cores e fontes vêm do [tokens.css](prototipo/shared/tokens.css) (identidade da cliente: azul-marinho e dourado). O estilo de componentes (cartões arredondados, sombra suave, barra inferior flutuante com botão central, pílulas) segue as referências visuais da pasta `.claude/estilo-referencia/`.

**Como usar:** cole primeiro o **Design System** em um projeto novo do Stitch; depois gere uma tela por vez. Cada prompt de tela repete o essencial do estilo para funcionar isolado.

**Atenção à logo:** a logo da cliente não deve ser redesenhada. Ela está em [assets/logo-completa.png](assets/logo-completa.png) (símbolo e nome), [simbolo.png](assets/simbolo.png) (só o losango) e [nome.png](assets/nome.png), todas douradas com fundo transparente, que funcionam sobre o azul-marinho. **Anexe a imagem ao Stitch junto do prompt** (a tela de login usa a logo completa; o ícone do app e a barra de topo usam só o símbolo). Sem a imagem anexada, o Stitch usa o marcador descrito abaixo, a ser trocado depois.

---

## Design System (colar primeiro)

```
Create a mobile design system for "Vistoria", the field app used by engineers and an architect of a building-pathology consultancy (Fidelix & Cavalcante, Engenharia Diagnóstica). On site they walk through a property, record "findings" (cracks, leaks, corrosion...) with photos, location, severity and measurements, often with NO internet and one hand holding a phone, sometimes in bright sun. Big tap targets, strong contrast, no tiny text. Portrait 375x812, iOS-style status bar. All UI text in Brazilian Portuguese.

LOOK & FEEL: clean, calm, professional technical-engineering app with a soft, modern touch: light cool-gray page, white rounded cards with soft shadows, generous spacing, pill buttons. Navy and gold identity, serious but friendly. Never neon, never dark mode, no heavy borders.

COLORS
- Brand navy #0C2543 (primary buttons, header bands, active nav, titles). Brand gold #E3B714 (accent: raised center button icon, highlights, active indicators, small badges). Gold readable on white (text/icons on light): #8A6A00.
- Page background #F5F6F8; cards/surfaces #FFFFFF; divider/line #DCE1E8; ink/text #0C2543; muted text #5A6B80.
- Severity (semantic, outside the brand): Leve (light) green #1F8A55, Moderada (moderate) amber #B26B00, Grave (severe) red #C2382B. Each with a 12% tint background for chips (e.g. #E3F2EA, #F8EBD6, #F9E3E0).
- Sync states: synced green #1F8A55, pending amber #B26B00, offline muted gray #5A6B80, error red #C2382B.

TYPOGRAPHY: Source Serif 4 for large screen titles (26-28px semibold) and key numbers; Inter for body (14-15px medium), buttons and inputs; Montserrat for small uppercase labels and chips (10-11px, semibold, letter-spacing +0.06em). Minimum 14px for anything the user must read in the field.

SHAPE & ELEVATION: cards 16px radius, white, soft navy-tinted shadow (0 4px 14px -6px rgba(12,37,67,.18)); inputs 10px radius, white, 1.5px #DCE1E8 border, navy 2px border on focus; buttons and chips fully rounded pills (min height 52px for primary buttons); icon tiles 12px radius on #EEF1F6. 20px side margins, 12px between cards.

COMPONENTS
- Floating bottom nav: white rounded bar (24px radius, soft shadow), 4 items plus a raised center button: Agenda (calendar), Vistorias (clipboard), center "Novo apontamento" (raised 58px navy circle with a white 5px ring and a gold "+" icon), Sincronizar (cloud with arrows), Perfil (user). Active item: navy label with a soft tint pill behind the icon.
- Primary button: navy fill, white semibold text, pill, 52px. Secondary: white pill with soft shadow and navy text. Destructive: white pill with red text. Gold button only for the single most important camera/capture action.
- Severity chips: pill with a small dot, Montserrat 10px uppercase: LEVE green, MODERADA amber, GRAVE red. Severity selector: three large segmented tiles, selected one filled with its color and white text.
- Status chips for inspection state: A agendar (gray), Agendada (navy tint), Realizada (green tint), Laudo em revisão (amber tint), Laudo entregue (green).
- Sync badge: small pill with icon, "Offline", "3 pendentes", "Sincronizado" in the semantic sync colors; also a thin top banner when offline.
- List card: white card with rows (icon tile or photo thumbnail, bold title, muted meta line, trailing chip or chevron) separated by hairline dividers.
- Photo thumbnails: 12px radius, 64px square, gold dot when annotated.
- Icons: outline, 1.8px stroke, round caps, consistent; construction/inspection feel (crack, droplet, ruler, camera, map pin).
- Logo: use the attached company logo image exactly as provided (gold diamond mark above "FIDELIX&CAVALCANTE / Engenharia Diagnóstica", transparent background, made to sit on navy #0C2543); never redraw, recolor or restyle it. In compact places (top bar, app icon) use only the attached gold diamond symbol. If no image is attached, use a rounded-square navy mark with a gold monogram as a placeholder.

Tone: technical, trustworthy, efficient. Feels like a precise field instrument, not a consumer app.
```

---

## 1. Entrar

```
Design the LOGIN screen of "Vistoria" (mobile 375x812, Brazilian Portuguese UI), field app of an engineering diagnostics consultancy. Style: light #F5F6F8 background, white 16px cards with soft shadow, brand navy #0C2543 and gold #E3B714, Inter body, Source Serif 4 titles, Montserrat small labels, pill buttons.

Top to bottom:
1. Upper third: navy gradient band (#0C2543 to a slightly lighter #17365F) with a soft curved bottom edge, the attached full company logo (gold diamond plus name, transparent, unaltered) centered at about 200px wide, below it the wordmark "Vistoria" in Source Serif 4 white and a short light-gray line "Laudos e vistorias em campo". Do not repeat the company name as text, the logo already carries it.
2. White card overlapping the band: heading "Entrar" (26px serif), muted line "Use o login da equipe.", field "E-mail" with a mail icon, field "Senha" with a lock icon and show/hide eye, text link "Esqueci a senha". Primary navy pill button "Entrar" (52px).
3. Below the card: a small outlined pill "Usar biometria" with a fingerprint icon.
4. Footer: tiny muted note with an offline icon: "Depois do primeiro acesso o app funciona sem internet."
Also show an error state variant (red inline message "E-mail ou senha incorretos" under the password field, red border).
```

---

## 2. Agenda do dia

```
Design the AGENDA (today's inspections) screen of "Vistoria" (mobile 375x812, Brazilian Portuguese). Same design system: #F5F6F8 background, white 16px cards, soft shadow, navy #0C2543 and gold #E3B714, Source Serif 4 titles, Inter body, Montserrat labels, floating rounded bottom nav with a raised navy center button with a gold "+" ("Agenda" active).

1. Header: muted date "Sexta, 30 de outubro", big serif title "Agenda" and a small greeting "Bom dia, engenheira"; on the right a sync badge pill "Sincronizado" (green dot) and a 40px navy circular avatar with initials.
2. Week strip: 7 small white day cards (S T Q Q S S D) with date numbers; today's card filled navy with white text and a small gold dot; days with inspections have a navy dot.
3. Section label "Hoje" with a muted "2 vistorias".
4. Inspection card (large, 16px): top row has code "VST-021" in Montserrat and a status chip "Agendada"; below a bold address "Rua das Acácias, 120, bloco B", muted "Florianópolis · Edifício residencial"; a row with a clock icon "09:00" and a user icon "Engenheira (sócia)"; a small chip "Laudo de patologia". Bottom row: a ghost pill "Rota" (map pin) and a navy pill "Iniciar vistoria".
5. Second card, same style: "VST-019", "Rua dos Ipês, 45", "Palhoça · 14:00", status "Agendada", chip "Laudo de patologia".
6. Section label "Próximos dias" with one compact card: "Av. Beira Mar, 540, ap. 302" "Florianópolis · Seg, 2 nov · 10:00", chip "Cautelar" in gold tint with #8A6A00 text.
7. Floating bottom nav, Agenda active.
Also show an empty state variant: calendar illustration (outline, navy and gold), "Nenhuma vistoria para hoje", muted "Quando a equipe agendar, ela aparece aqui.".
```

---

## 3. Vistoria em andamento (lista de apontamentos)

```
Design the INSPECTION IN PROGRESS screen of "Vistoria" (mobile 375x812, Brazilian Portuguese). Same design system: #F5F6F8 page, white 16px cards, navy #0C2543, gold #E3B714, severity colors (Leve #1F8A55, Moderada #B26B00, Grave #C2382B), Source Serif 4 titles, Inter body, Montserrat labels, floating bottom nav with raised navy center button.

1. Navy header band with back arrow, code "VST-021" (Montserrat, gold), serif white title "Rua das Acácias, 120, bloco B", white-translucent chips "Em campo" and "Patologia", and on the right a sync pill "2 pendentes" (amber). Under it, a thin "Offline" banner in muted gray with a cloud-off icon: "Sem internet. Tudo é salvo no aparelho."
2. Three summary tiles in a row (white, 16px): "5" Apontamentos, "11" Fotos, "1" Graves (in red).
3. GPS strip: small card with a map pin and "Localização registrada · ±6 m" with a green check.
4. Section label "Apontamentos" with a filter chip row: Todos (active navy), Grave, Moderada, Leve.
5. List card with finding rows, each with a 64px photo thumbnail (gold dot if annotated), bold name, muted meta "Local · medida", severity chip, and a small sync icon (cloud with check = synced, clock = pending): 
   - "Fissura na fachada" · "Bloco B · 0,8 mm" · GRAVE · pending
   - "Infiltração no teto" · "Sala · —" · MODERADA · pending
   - "Eflorescência" · "Garagem · —" · LEVE · synced
   - "Corrosão de armadura" · "Varanda 302 · 12 mm" · GRAVE · synced
   - "Trinca em parede" · "Hall · 0,3 mm" · LEVE · synced
6. Bottom row: secondary pill "Pausar" and navy pill "Encerrar vistoria".
7. Floating bottom nav with Vistorias active; the center "+" adds a finding.
```

---

## 4. Novo apontamento

```
Design the NEW FINDING form screen of "Vistoria" (mobile 375x812, Brazilian Portuguese), the main screen of the field app. Style: #F5F6F8 page, white 16px cards, navy #0C2543, gold #E3B714, severity colors Leve #1F8A55 / Moderada #B26B00 / Grave #C2382B, Inter body, Montserrat labels, Source Serif 4 title, 52px pill buttons, minimum 14px text, one-handed use.

1. Top bar: back arrow, title "Novo apontamento", muted "VST-021 · Rua das Acácias, 120" and a green pill "Salvo no aparelho".
2. Photo area: a wide white card with a dashed navy border, a camera icon, "Adicionar fotos" and a gold pill button "Tirar foto" (the single gold CTA). Below it a horizontal row of 3 captured thumbnails (12px radius) with an "x" remove and a gold dot on the annotated one.
3. Field "Patologia" as a dropdown/chip picker: chips for Infiltração, Trinca, Fissura, Rachadura, Umidade ascendente, Eflorescência, Corrosão de armadura (selected: Fissura, navy fill).
4. Field "Local" text input with a map-pin icon, value "Bloco B, fachada norte", and small suggestion chips: Sala, Cozinha, Garagem, Fachada.
5. "Gravidade": three large segmented tiles Leve / Moderada / Grave; Grave selected filled red #C2382B with white text and a check.
6. "Medida (mm)" numeric input with a ruler icon and unit "mm", value "0,8"; a small stepper.
7. "Observações" multiline input with a mic icon for dictation, placeholder "Descreva o que você viu".
8. GPS row: "Localização: -27.5954, -48.5480 · ±6 m" with a pin icon and a refresh button.
9. Sticky bottom: secondary pill "Salvar e novo" and navy primary pill "Salvar apontamento".
Show a validation state variant: "Gravidade" and "Local" required, with red helper text "Escolha a gravidade".
```

---

## 5. Anotar foto

```
Design the PHOTO ANNOTATION screen of "Vistoria" (mobile 375x812, Brazilian Portuguese): the engineer draws arrows, circles and text on a photo of a building pathology before saving. Style: navy #0C2543 and gold #E3B714 identity, Inter, rounded 16px controls, soft shadows.

1. Full-bleed dark-neutral screen (the only dark screen, because it frames a photo): a realistic photo of a cracked exterior wall with a diagonal crack, fills most of the screen. Over it: a gold arrow pointing to the crack, a red circle around it, and a text label "0,8 mm" in a rounded navy label with white text.
2. Top bar (translucent navy): close "x", title "Anotar foto", and a navy "Concluir" pill with a check.
3. Right edge: a small vertical toolbar with 5 round tools (pointer, arrow, circle, text, ruler), the selected tool with a gold ring.
4. Color picker row above the bottom: 4 round swatches (gold #E3B714, red #C2382B, white, navy #0C2543); selected has a thick ring.
5. Bottom floating white card: caption input "Legenda da foto" with value "Fissura na fachada norte", and buttons "Desfazer" (undo icon) and "Limpar".
```

---

## 6. Sincronização

```
Design the SYNC screen of "Vistoria" (mobile 375x812, Brazilian Portuguese): shows what is saved on the device and what already reached the server, because the field app works offline. Style: #F5F6F8 page, white 16px cards, navy #0C2543, gold #E3B714, Source Serif 4 titles, Inter body, Montserrat labels, floating bottom nav with a raised navy center button ("Sincronizar" active).

1. Title "Sincronização" (serif 26px) and muted "Última sincronização: hoje, 09:31".
2. Status hero card (navy fill, 16px radius, translucent white circle decoration): a cloud icon with an amber badge, big "3 pendentes", muted white "2 apontamentos e 1 foto aguardando conexão", and a white pill button "Sincronizar agora" (disabled gray state when offline, with "Sem internet").
3. A card "Conexão" with a toggle row: "Enviar fotos com dados móveis" (off by default) and helper text "Por padrão, fotos só sobem no Wi-Fi."
4. Section label "Fila de envio" and a list card of items with an icon tile, title, meta, and a status trailing: 
   - "Fissura na fachada · VST-021" · "Apontamento" · Pendente (amber)
   - "Infiltração no teto · VST-021" · "Apontamento" · Pendente (amber)
   - "IMG_0412.jpg · VST-021" · "Foto · 2,4 MB" · Enviando 60% with a navy progress bar
   - "Eflorescência · VST-021" · "Apontamento" · Enviado (green)
   - One error row in red tint: "IMG_0398.jpg" · "Falha no envio" with a small "Tentar de novo" text button.
5. Footer: muted note "Nada é apagado do aparelho até a confirmação do servidor."
```

---

## 7. Encerrar vistoria

```
Design the FINISH INSPECTION summary screen of "Vistoria" (mobile 375x812, Brazilian Portuguese). The engineer reviews the visit before sending it for the report. Style: #F5F6F8 page, white 16px cards, navy #0C2543, gold #E3B714, severity colors Leve #1F8A55 / Moderada #B26B00 / Grave #C2382B, Source Serif 4 titles, Inter body, Montserrat labels, 52px pill buttons.

1. Top bar: back arrow and title "Encerrar vistoria", muted "VST-021 · Rua das Acácias, 120, bloco B".
2. Summary card: serif "Resumo da visita"; three stat tiles "5 apontamentos", "11 fotos", "00:48 duração"; below, a severity bar split in three segments (1 Grave red, 1 Moderada amber, 3 Leve green) with a legend.
3. Highest-severity callout: a red-tint card with an alert icon, "Maior gravidade: Grave", muted "A conclusão sugerida do laudo segue a maior gravidade encontrada.".
4. Checklist card with green check / amber warning rows: "Todos os apontamentos têm foto" (check), "Todos têm local e gravidade" (check), "Localização GPS registrada" (check), "1 apontamento com envio pendente" (amber warning, "Sincroniza quando houver internet").
5. Field "Observações gerais" multiline.
6. Sticky bottom: secondary pill "Voltar e revisar" and navy pill "Encerrar e enviar". Below, a muted line: "Depois de encerrada, a vistoria vai para revisão no painel da equipe."
Also show a success state: large green circle with a check, "Vistoria encerrada", muted "A equipe já pode revisar o laudo.", and a navy pill "Voltar para a agenda".
```

---

# Parte web: site, portal do cliente e painel da equipe

Prompts para a **parte web**, escritos a partir do protótipo completo ([index.html](prototipo/index.html), [entrar.html](prototipo/entrar.html), [portal.html](prototipo/portal.html), [admin.html](prototipo/admin.html) e [dados.js](prototipo/dados.js)): textos, campos, status e números de exemplo são os do protótipo. São **10 telas** (site, login, portal do cliente e as 7 telas do painel).

**Como usar:** crie um projeto **Web** (desktop 1440) novo no Stitch, cole o Design System web e gere uma tela por vez. Anexe a logo em cada prompt que a cita: [assets/logo-horizontal.png](assets/logo-horizontal.png) nos cabeçalhos e na barra lateral, [assets/logo-completa.png](assets/logo-completa.png) no login, no rodapé e no laudo. Todas são douradas, com fundo transparente, para usar sobre o azul-marinho. As telas do painel e do portal usam os mesmos dados de exemplo (Condomínio Aurora, VST-021, proposta P-044), então a sequência fica coerente.

---

## Web: Design System (colar primeiro)

```
Create a desktop web design system for "Vistoria", the web platform of a building-pathology consultancy (Fidelix & Cavalcante, Engenharia Diagnóstica, Florianópolis, Brazil). Three areas share one identity: a public marketing website, a client portal and an internal staff dashboard. Desktop 1440, responsive down to 375. All UI text in Brazilian Portuguese.

LOOK & FEEL: serious, trustworthy technical-engineering firm with a modern, calm touch. Deep navy and gold, generous whitespace, editorial serif headlines, crisp tables in the dashboard. Never neon, never playful. Light dashboard (not dark mode) with a navy sidebar.

COLORS
- Brand navy #0C2543 (header bands, sidebar, primary buttons, titles); lighter navy #17365F for gradients. Brand gold #E3B714 (call-to-action on light and dark, active indicators, avatar background, counters). Gold readable on white (text on light): #8A6A00.
- Page background #F5F6F8; surfaces #FFFFFF; divider #DCE1E8; ink #0C2543; muted text #5A6B80.
- Severity (semantic, outside the brand): Leve green #1F8A55, Moderada amber #B26B00, Grave red #C2382B, each with a soft tint background (#E3F2EA, #F8EBD6, #F9E3E0).

TYPOGRAPHY: Source Serif 4 for page titles, card titles and big numbers (semibold); Inter for body, tables, buttons, inputs; Montserrat for small uppercase labels and eyebrows (11px, semibold, letter-spacing .14em).

SHAPE & ELEVATION: cards 16px radius, white, soft navy-tinted shadow (0 4px 14px -6px rgba(12,37,67,.18)); inputs 10px radius, 1.5px #DCE1E8 border, navy 2px border on focus; buttons 10px radius, 44px high (small variant 34px).

COMPONENTS
- Buttons: primary navy fill; gold fill for the main action ("Solicitar orçamento", "Criar proposta", "Aprovar proposta"); secondary white with border; "vazado" outlined white on dark bands. Optional trailing arrow icon.
- Badges (pills with a small dot, 12px semibold): neutral gray, "aço" navy tint, leve green, moderada amber, grave red. Mapping: A agendar amber, Agendada gray, Realizada navy tint, Laudo em revisão amber, Laudo entregue green; Rascunho gray, Enviada navy tint, Aprovada green, Recusada red; Pago green, A receber navy tint, Atrasado red; Novo amber, Proposta enviada green.
- Tables: white card, header row in muted uppercase Montserrat, comfortable rows with a muted second line under the main text, mono-style code column (VST-021, P-044, F-112), hairline dividers, clickable rows with hover tint.
- Icon tiles: 42px rounded squares with an outline icon on a pale tint; gold-tint variant for highlights, red-tint for alerts, navy variant for the money card.
- Avatars: gold circle with navy initials.
- Timeline: horizontal stepper with 5 steps joined by a line, done = gold circle with check, current = navy circle with the step number, upcoming = outlined gray circle.
- Dialogs: centered white card 520px, serif title, optional tinted info box with an icon, form fields in a two-column grid, actions at the bottom right (secondary + gold primary).
- Toast: dark navy pill at the bottom for confirmations.
- Icons: outline, 1.8px stroke, round caps; construction/inspection feel (crack, droplet, ruler, clipboard, shield, building).
- Logo: use the attached company logo images exactly as provided, never redraw, recolor or restyle them.

Tone: technical, trustworthy, clear. A firm that explains the cause, not only the symptom.
```

---

## Web 1. Site institucional (página inicial)

```
Design the public HOME PAGE of "Vistoria" (desktop 1440, Brazilian Portuguese), the website of Fidelix & Cavalcante, Engenharia Diagnóstica. Navy #0C2543 and gold #E3B714, light #F5F6F8 and white sections, Source Serif 4 headlines, Inter body, Montserrat eyebrows, white 16px cards with soft shadow. Use the attached horizontal logo in the header and the attached full logo in the footer, unaltered.

Top to bottom:
1. Thin dark-navy strip: pin icon "Florianópolis e região metropolitana" on the left; phone "(48) 90000-0000" and e-mail "contato@exemplo.com.br" with icons on the right.
2. Navy header: horizontal logo left; links "O escritório", "Serviços", "Patologias", "Como trabalhamos", "Equipe"; right "Área do cliente" with a padlock icon and a gold button "Solicitar orçamento".
3. Hero: navy gradient over a photo of a residential building facade with balconies. Gold eyebrow "ENGENHARIA DIAGNÓSTICA" with a short gold line, white serif headline "Laudos técnicos que explicam a causa, não só o sintoma.", lead "Vistoria, laudo e perícia de trincas, infiltrações, corrosão e outras manifestações patológicas em edificações. Trabalho conduzido e assinado por engenheiras civis e arquiteta.", gold button "Solicitar orçamento →" and outlined button "Conhecer os serviços". At the bottom, a row of 4 credential tiles: "ABNT NBR 16747 / Inspeção predial", "ABNT NBR 13752 / Perícias de engenharia", "ART / RRT / Em todo laudo emitido", "2 dias úteis / Para enviar a proposta".
4. Slim strip "Atendemos" with 4 icon items: Condomínios e síndicos, Construtoras e incorporadoras, Advogados e seguradoras, Proprietários e compradores.
5. "O escritório": left a tall framed photo of two professionals analysing plans and spreadsheets on a table; right eyebrow "O escritório", serif headline "Rigor técnico na investigação, clareza na hora de explicar.", two paragraphs about investigating the origin of pathologies and writing reports a síndico, lawyer or owner can understand, and a 3-item numbers row: "Engenharia civil e arquitetura / 3 sócias", "Responsabilidade técnica / ART/RRT", "Entrega do laudo / Até 7 dias úteis".
6. "Serviços" on light gray: headline "Do diagnóstico à solução, com responsabilidade técnica" with a short paragraph on the right. A 4-card grid, each with a photo on top, a gold number and text: "01 Vistoria e diagnóstico" (inspeção no local com registro fotográfico, medições e mapeamento), "02 Laudo técnico" (causa provável, grau de risco e recomendações, assinado por profissional habilitada), "03 Perícia" (disputas com construtora, vizinhança, seguradora ou condomínio), "04 Acompanhamento do reparo" (conferimos se a solução trata a causa, não só o sintoma).
7. "Patologias": left eyebrow, headline "Cada sintoma tem uma causa. Nosso trabalho é encontrá-la." and an 8-item list with outline icons: Trincas e fissuras, Infiltração e umidade, Eflorescência, Corrosão de armadura, Destacamento de revestimento, Recalque de fundação, Deformação de laje, Bolor e mofo, each with a one-line muted description. Right: an interactive crack-gauge card: photo of a concrete wall with a fissure and a label "Fissurômetro", title "Fissura, trinca ou rachadura?", subtitle "A abertura ajuda a classificar. Arraste para ver.", a ruler drawing, a range slider, the value "0,4 mm" with a chip "Fissura", a reading line and a small note "Classificação usual, só para ilustrar. Cada caso exige vistoria."
8. "Como trabalhamos" on light gray: headline "Um processo claro, do pedido ao laudo no seu portal" and a link "Solicitar orçamento →"; 4 numbered steps: 01 Pedido e proposta, 02 Vistoria técnica, 03 Análise e laudo, 04 Acompanhamento, each with 1-2 lines.
9. Dark navy block "O que você recebe": headline "Um laudo que você entende e consegue usar", paragraph, a checklist with gold checks (Causa provável, Grau de gravidade, Fotos e medições, Recomendações de reparo). Right: a mock report sheet with a navy top strip holding the logo, title "Laudo técnico de patologia", small line "VST-021 · Condomínio Aurora · Emitido em 30/10/2026", gray text lines, a table (Trinca inclinada, fachada / 1,2 mm / Grave; Infiltração, garagem / - / Moderada; Fissura de retração, sala / 0,3 mm / Leve) and a signature line "Engenheira civil · CREA".
10. "Equipe": headline "Quem assina o seu laudo" with a short paragraph; 3 cards with a round portrait placeholder (silhouette and "Foto da sócia"), "Nome da sócia", role (Engenheira civil, especialista em patologia das construções; Engenheira civil; Arquiteta) and registration "CREA nº 000000" / "CAU nº 000000".
11. Call-to-action band in navy with a gold edge: "Notou uma trinca, mancha ou infiltração? Fale com uma engenheira antes de contratar o reparo." and a gold button.
12. "Contato": left eyebrow, headline "Conte o que está acontecendo no seu imóvel", paragraph "Quanto mais detalhes, mais precisa a proposta. Respondemos em até 2 dias úteis." and 4 icon rows (Telefone e WhatsApp, E-mail, Horário "Segunda a sexta, das 8h às 18h", Atendimento "Florianópolis e região metropolitana"). Right a form card: Nome, E-mail ou telefone, Tipo de imóvel (select: Casa, Apartamento, Prédio ou condomínio, Comercial ou industrial), Cidade, "O que está acontecendo?" textarea, note "Seus dados são usados só para responder este pedido.", gold button "Enviar pedido". Also show the validation error state and a green success message.
13. Navy footer: the attached full logo with "Vistoria, laudo e perícia de patologias em edificações."; columns Escritório (Sobre, Como trabalhamos, Equipe, Contato), Serviços (Vistoria e diagnóstico, Laudo técnico, Perícia, Acompanhamento), Contato (phone, e-mail, "Área do cliente"); bottom line "© 2026 Fidelix & Cavalcante Engenharia Diagnóstica" and "CNPJ 00.000.000/0001-00".
```

---

## Web 2. Entrar

```
Design the LOGIN page shared by the client portal and the staff dashboard of "Vistoria" (desktop 1440, Brazilian Portuguese). Split screen.
Left half: navy gradient (#0C2543 to #17365F) with a faint gold diamond pattern at the bottom. Top: text link "Voltar ao site" with a back chevron. Then the attached full company logo (gold, unaltered) at about 300px wide. Then a gold eyebrow "ÁREA DO CLIENTE E DA EQUIPE", a white serif headline "Um acesso só para acompanhar cada vistoria", and three rows each with a gold icon tile: clock "Clientes acompanham proposta, contrato, laudo e pagamento", dashboard "A equipe vê os mesmos dados no painel interno", shield "Cada pessoa vê só o que é dela".
Right half on white: serif heading "Entrar", muted line "Use o e-mail ou telefone que você informou no pedido.", fields "E-mail ou telefone" and "Senha", an inline red error area, full-width navy button "Entrar →". A hairline, then the muted caption "Atalhos da demonstração (qualquer senha funciona):" and two outlined buttons with icons: "Cliente de exemplo: Marina Alves" and "Equipe: equipe@exemplo.com.br".
Also show the error state: red message "Não encontramos uma conta com esse contato. Peça um orçamento no site para criar a sua."
```

---

## Web 3. Portal do cliente

```
Design the CLIENT PORTAL page of "Vistoria" (desktop 1440, Brazilian Portuguese) for the customer "Condomínio Aurora" following the service. Style: navy #0C2543 and gold #E3B714, #F5F6F8 background, white 16px cards, Source Serif 4 titles, Inter body.

1. Navy header: attached horizontal logo, a thin divider and the label "PORTAL DO CLIENTE" in Montserrat; on the right a gold avatar "CA", the name "Condomínio Aurora" and a ghost button "Sair" with an exit icon.
2. Navy band under it: gold eyebrow "PROPOSTA P-044" with a short line, big white serif title "Vistoria e laudo de fachada", and a gold pin icon with "Rua das Acácias, 120, bloco B, Florianópolis".
3. A white card overlapping the band, titled "Andamento": a 5-step horizontal timeline "Proposta aprovada" (done), "Contrato assinado" (done), "Vistoria realizada" (done), "Laudo em revisão" (current, navy circle with 4), "Laudo entregue" (upcoming). Below, a pale-gold "next step" box with a bold serif title "Vistoria concluída" and the text "A equipe está preparando o laudo com as fotos e medições." The box can hold buttons on the right depending on the step.
4. Two columns of white cards. Left "Documentos": rows with a file icon tile, bold name, a muted note and a small secondary button "Baixar": "Proposta P-044 / Aprovada", "Contrato de prestação de serviço / Assinado", and a locked row, grayed with no button: "Laudo VST-021 / Disponível quando for entregue". Right "Pagamentos": a table with columns Cobrança, Vence em, Valor and a trailing action; one row "Entrada, 50% (P-044)", "05/11/2026", "R$ 2.400,00" and a navy button with a Pix icon "Pagar com Pix". A paid row shows a green badge "Pago".
5. Full-width card "Histórico": a list of dated events, for example "Apontamentos da vistoria VST-021 recebidos do app de campo. 30/10/2026, 09:31".
Also design these variants as separate frames: (a) step "Aprove a proposta para começar" with the text "Proposta P-046: vistoria cautelar do apartamento, no valor de R$ 1.900,00. Válida até 12/11/2026." and buttons "Ver proposta" and gold "Aprovar proposta"; (b) step "Assine o contrato" with "Ler contrato" and gold "Assinar contrato"; (c) final step "Seu laudo está pronto" with a gold button "Baixar laudo"; (d) a waiting step with a clock and "Aguardando a equipe"; (e) confirmation dialog "Aprovar a proposta?" with buttons "Cancelar" and gold "Aprovar proposta"; (f) dialog "Pagar com Pix" with the text "Entrada, 50% (P-044): R$ 2.400,00. Copie o código e cole no app do seu banco.", a monospace Pix code block, and buttons "Copiar código" and gold "Já paguei (simulado)"; (g) the whole page at 375px mobile with a stacked layout and a vertical timeline.
```

---

## Web 4. Painel da equipe: visão geral

```
Design the STAFF DASHBOARD home ("Painel") of "Vistoria" (desktop 1440, Brazilian Portuguese). Layout: 264px navy sidebar on the left, content on #F5F6F8.

Sidebar (navy #0C2543): attached horizontal logo on top, the small label "PAINEL INTERNO", then groups with small uppercase labels. "OPERAÇÃO": Painel (active: gold bar on the left and a slightly lighter navy tile), Vistorias, Laudos. "COMERCIAL": Pedidos do site with a gold round counter "1", Clientes, Propostas. "GESTÃO": Equipe e contratos, Financeiro. Bottom: a gold avatar "NS", "Nome da sócia", "Sócia, acesso total" and an exit icon.

Top bar (white, hairline): a wide search field "Buscar cliente, vistoria ou proposta"; right side a secondary small button "Ver o site" with a building icon, a bell icon button and a small gold avatar "NS".

Content: serif title "Painel" with the muted date "Sexta, 30 de outubro de 2026".
1. Four number cards: "1 vistorias na agenda" (calendar tile), "2 laudos para revisar" (gold tile), "2 propostas aguardando o cliente" (send tile), and a highlighted navy card with a faint diamond watermark "R$ 4.600 a receber" (wallet tile).
2. Two columns. Left card "Precisa da sua atenção" with an amber badge "4 pendentes": rows with an icon tile, bold title, muted subtitle and a trailing link with an arrow: "Pedido PED-007, Rogério Lima / Chegou pelo site em 29/10/2026 / Criar proposta" (gold tile), "Laudo VST-019, Paulo Menezes / Em revisão / Emitir", "Laudo VST-021, Condomínio Aurora / Vistoria feita, apontamentos recebidos / Revisar", "Cobrança F-112 atrasada / Paulo Menezes, R$ 2.200,00 / Cobrar" (red tile). Right card "Vistorias de hoje" with the link "Ver todas →": a table Cliente / Hora / Situação with one row "Condomínio Aurora, Rua das Acácias, 120, bloco B, Florianópolis / 09:00 / Realizada".
3. Full-width card "Atividade recente" with the muted note "Site, portal e equipe no mesmo lugar": a feed of rows, each with a timestamp, a sentence and an origin tag (CAMPO, SITE, EQUIPE, PORTAL): "Apontamentos da vistoria VST-021 recebidos do app de campo.", "Novo pedido de orçamento de Rogério Lima.", "Proposta P-046 enviada para Marina Alves.", "Marina Alves pagou a cobrança F-114."
```

---

## Web 5. Painel: pedidos do site

```
Design the "PEDIDOS DO SITE" screen of the "Vistoria" staff dashboard (desktop 1440, Brazilian Portuguese), same sidebar and top bar as the dashboard home with "Pedidos do site" active. Serif title "Pedidos do site" with the muted line "O formulário de orçamento da landing page cai aqui. Cada pedido vira cliente e pode virar proposta."
A white table card with columns Código, Cliente e mensagem, Imóvel, Recebido, Situação and an action column. Row: "PED-007", a gold avatar "RL" with "Rogério Lima" and the muted "rogerio@exemplo.com.br", and below a quoted message "Rachadura diagonal na parede da sala, aumentando desde o inverno."; "Casa" with muted "Biguaçu"; "29/10/2026"; amber badge "Novo"; gold small button with a send icon "Criar proposta". Include a second row already answered with the green badge "Proposta enviada" and no button. Show the empty state: "Nenhum pedido ainda. Envie um pelo formulário do site."
Also design the dialog "Nova proposta para Rogério Lima": a pale info box with a message icon and the quoted message, then a two-column form: "Serviço" (full width, value "Vistoria e laudo de patologia"), "Valor (R$)" (2400), "Cidade" (disabled, Biguaçu), "Endereço da vistoria" (full width, placeholder "Rua, número, complemento"), actions "Cancelar" and gold "Enviar ao portal do cliente". Add a toast: "Proposta P-048 enviada. Rogério já vê no portal."
```

---

## Web 6. Painel: vistorias

```
Design the "VISTORIAS" screen of the "Vistoria" staff dashboard (desktop 1440, Brazilian Portuguese), same sidebar and top bar, "Vistorias" active. Serif title "Vistorias" with the muted line "Toque numa linha para abrir o laudo."
Below, a row of filter pills with the selected one in navy: Todas, A agendar, Agendada, Realizada, Laudo em revisão, Laudo entregue.
A white table: Código, Cliente (name plus muted address), Data (date plus muted time), Responsável, Apontamentos (a count), Situação (badge), action column. Rows: "VST-021 / Condomínio Aurora, Rua das Acácias, 120, bloco B, Florianópolis / 30/10/2026 09:00 / Engenheira (sócia) / 2 / Realizada"; "VST-019 / Paulo Menezes, Rua dos Ipês, 45, Palhoça / 27/10/2026 14:00 / Engenheira (sócia) / 2 / Laudo em revisão"; "VST-017 / Marina Alves, Av. Beira Mar, 540, ap. 302, Florianópolis / 20/10/2026 10:00 / Arquiteta / 1 / Laudo entregue". Show a variant row with "-" for date, amber badge "A agendar" and a gold small button with a calendar icon "Agendar", and a variant with a gray badge "Agendada" and a small navy button with a check "Marcar realizada". Empty state: "Nenhuma vistoria com essa situação."
Also design the dialog "Agendar vistoria VST-022": a pale info box with a pin icon "Marina Alves, Av. Beira Mar, 540, ap. 302, Florianópolis", fields Data (date), Hora (10:00), Responsável (select: Engenheira (sócia), Arquiteta), actions "Cancelar" and gold "Confirmar e avisar o cliente". Toast: "Vistoria VST-022 agendada. A data já aparece no portal do cliente."
```

---

## Web 7. Painel: laudo

```
Design the "LAUDO" screen of the "Vistoria" staff dashboard (desktop 1440, Brazilian Portuguese), same sidebar and top bar, "Laudos" active. Serif title "Laudo" with the muted line "Os apontamentos do campo entram no documento sem redigitar." On the right of the header: a secondary button with a printer icon "Imprimir ou PDF" and a navy button with a check "Enviar para revisão" (variants: gold "Emitir e liberar no portal"; green badge "Entregue ao cliente").
Two columns. Left, a 320px white card of controls: select "Vistoria" (VST-021, Condomínio Aurora), select "Modelo" (Laudo de patologia / Vistoria cautelar), textarea "Conclusão técnica" with "Há manifestações de gravidade alta que exigem avaliação estrutural prioritária. Recomenda-se isolar a área afetada e iniciar o monitoramento imediatamente.", and a pale-gold note with a cloud icon "Apontamentos do app de campo: 2."
Right, a paper-like A4 report: navy top strip with the attached full logo on the left and "contato@exemplo.com.br / (48) 90000-0000" in light text on the right, with a gold bottom edge. Body in a serif: title "Laudo técnico de patologia", muted "Código VST-021. Emitido em 30/10/2026.", a tinted definition block (Cliente: Condomínio Aurora; Endereço: Rua das Acácias, 120, bloco B, Florianópolis; Data da vistoria: 30/10/2026; Responsável: Engenheira (sócia)), then "1. Objetivo", "2. Metodologia" (inspeção visual, registro fotográfico, medição com fissurômetro, localização georreferenciada), "3. Constatações" as a table Patologia (with a muted observation), Local, Medida, Gravidade: "Infiltração, Mancha úmida no teto, perto da junta de dilatação / Garagem / - / Moderada (amber)", "Trinca, Trinca inclinada a partir do canto da janela do 2º andar / Fachada / 1,2 mm / Grave (red)"; "4. Conclusão técnica" repeating the textarea text; "5. Recomendações" as a list with bold lead-ins ("Infiltração:", "Trinca:") and a short recommendation each; and a signature line "Nome da engenheira / Engenheira civil, CREA nº 00000".
```

---

## Web 8. Painel: clientes e propostas

```
Design two staff dashboard screens of "Vistoria" (desktop 1440, Brazilian Portuguese), same sidebar and top bar.

A) "Clientes" (item active): serif title, muted line "Quem pede orçamento pelo site entra aqui automaticamente e já pode usar o portal." White table: Cliente (gold avatar with initials plus name), Tipo, Contato (e-mail plus muted phone), Cidade, Origem (a small tag: Site or Indicação), Vistorias (right-aligned count). Rows: Condomínio Aurora (Condomínio, sindico@exemplo.com.br, (48) 90000-0010, Florianópolis, Indicação, 1), Marina Alves (Apartamento, Florianópolis, Site, 1), Oficina Rocha (Comercial, São José, Indicação, 0), Paulo Menezes (Casa, Palhoça, Site, 1), Rogério Lima (Casa, Biguaçu, Site, 0).

B) "Propostas": serif title, muted line "O cliente aprova pelo portal. Proposta aprovada gera o contrato de prestação de serviço." White table: Código, Cliente e serviço (muted line), Valor (right), Validade, Situação (badge), action. Rows: "P-047 / Paulo Menezes, Acompanhamento de reparo (3 visitas) / R$ 3.300,00 / 20/11/2026 / Rascunho / navy small button 'Enviar ao cliente'"; "P-046 / Marina Alves, Vistoria cautelar do apartamento / R$ 1.900,00 / 12/11/2026 / Enviada / muted 'Aguardando o cliente'"; "P-045 / Oficina Rocha, Laudo de infiltração em cobertura / R$ 2.600,00 / 10/11/2026 / Enviada"; "P-044 / Condomínio Aurora, Vistoria e laudo de fachada / R$ 4.800,00 / 15/11/2026 / Aprovada / badge 'Contrato assinado'"; and a variant with a gold button "Gerar contrato" and another with the badge "Aguardando assinatura".
Also design the dialog "Contrato de prestação de serviço": a pale-gold warning box with an alert icon "Rascunho gerado a partir da proposta P-044. Revise o modelo com um advogado antes de usar.", a scrollable contract text with headings Partes (Contratada: Fidelix & Cavalcante Engenharia Diagnóstica, CNPJ 00.000.000/0001-00; Contratante: Condomínio Aurora), Objeto, Valor e pagamento (R$ 4.800,00), Prazo (vistoria em até 10 dias úteis após a assinatura; laudo em até 7 dias úteis após a vistoria), Responsabilidade técnica (laudo assinado por profissional habilitada, com ART/RRT); actions "Fechar" and gold "Enviar para assinatura no portal".
```

---

## Web 9. Painel: equipe e contratos

```
Design the "EQUIPE E CONTRATOS" screen of the "Vistoria" staff dashboard (desktop 1440, Brazilian Portuguese), same sidebar and top bar, "Equipe e contratos" active. Serif title with the muted line "Contratos de pessoas com vigência e alerta de vencimento. Sem folha de pagamento." and, on the right, a navy button with a plus icon "Novo contrato".
White table: Pessoa (gold avatar plus name), Função, Vínculo, Início, Fim, Situação (badge). Rows: "Nome da sócia / Engenheira civil / Sócia / 01/10/2026 / - / Sem prazo (gray)" twice, "Nome da sócia / Arquiteta / Sócia / 01/10/2026 / - / Sem prazo", "Nome do funcionário / Comercial / PJ / 01/09/2026 / 15/12/2026 / Vence em 46 dias (amber)", "Nome da estagiária / Estagiária de engenharia / Estágio / 03/08/2026 / 03/02/2027 / Vigente (green)". Include a variant badge "Vencido" in red.
Also design the dialog "Novo contrato de pessoa": fields Nome (full width), Função (placeholder "Ex.: Marketing"), Vínculo (select CLT, PJ, Estágio, Sócia), Início (date), Fim se houver (date); actions "Cancelar" and navy "Salvar contrato". Toast "Contrato salvo."
```

---

## Web 10. Painel: financeiro

```
Design the "FINANCEIRO" screen of the "Vistoria" staff dashboard (desktop 1440, Brazilian Portuguese), same sidebar and top bar, "Financeiro" active. Serif title with the muted line "Cobranças geradas pelas propostas aprovadas e pelos laudos entregues. Pagamentos por Pix no portal baixam aqui."
1. Four number cards: green check tile "R$ 1.900 recebido", highlighted navy card with a diamond watermark "R$ 2.400 a receber", red alert tile "R$ 2.200 em atraso", laudo tile "3 cobranças".
2. White table: Código, Cliente e descrição (muted line), Vencimento, Valor (right), Situação (badge), action. Rows: "F-114 / Marina Alves, Vistoria cautelar (VST-017) / 22/10/2026 / R$ 1.900,00 / Pago (green)"; "F-113 / Condomínio Aurora, Entrada, 50% (P-044) / 05/11/2026 / R$ 2.400,00 / A receber (navy tint)"; "F-112 / Paulo Menezes, Vistoria e laudo de umidade (P-041) / 25/10/2026 / R$ 2.200,00 / Atrasado (red) / secondary small button 'Cobrar'". Toast: "Lembrete de pagamento da F-112 enviado ao cliente (simulado)."
```
