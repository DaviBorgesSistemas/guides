# Vistoria — Prompts Stitch (app de campo)

Prompts em inglês para o Google Stitch, para o **app de campo** (Flutter) da Fidelix & Cavalcante, Engenharia Diagnóstica. Conteúdo, campos e dados vêm de [ARQUITETURA.md](ARQUITETURA.md) (2.3 modelagem, 2.4 regras, 2.5 sincronização offline) e de [prototipo/dados.js](prototipo/dados.js). Cores e fontes vêm do [tokens.css](prototipo/shared/tokens.css) (identidade da cliente: azul-marinho e dourado). O estilo de componentes (cartões arredondados, sombra suave, barra inferior flutuante com botão central, pílulas) segue as referências visuais da pasta `.claude/estilo-referencia/`.

**Como usar:** cole primeiro o **Design System** em um projeto novo do Stitch; depois gere uma tela por vez. Cada prompt de tela repete o essencial do estilo para funcionar isolado.

**Atenção à logo:** a logo da cliente não deve ser redesenhada. A logo real está em [assets/logo.png](assets/logo.png) (fundo azul-marinho) e [assets/logo_transparent_bg.png](assets/logo_transparent_bg.png) (fundo transparente). Anexe a imagem ao Stitch junto do prompt, ou gere a tela com o marcador abaixo e troque pela logo depois.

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
- Logo: use the attached company logo image exactly as provided (gold diamond mark with "FIDELIX&CAVALCANTE / Engenharia Diagnóstica" on navy #0C2543); never redraw or restyle it. If no image is attached, use a rounded-square navy mark with a gold monogram as a placeholder.

Tone: technical, trustworthy, efficient. Feels like a precise field instrument, not a consumer app.
```

---

## 1. Entrar

```
Design the LOGIN screen of "Vistoria" (mobile 375x812, Brazilian Portuguese UI), field app of an engineering diagnostics consultancy. Style: light #F5F6F8 background, white 16px cards with soft shadow, brand navy #0C2543 and gold #E3B714, Inter body, Source Serif 4 titles, Montserrat small labels, pill buttons.

Top to bottom:
1. Upper third: navy gradient band (#0C2543 to a slightly lighter #17365F) with a soft curved bottom edge, the attached company logo (gold on navy, unaltered) centered, wordmark "Vistoria" in Source Serif 4 white, subtitle "Fidelix & Cavalcante · Engenharia Diagnóstica" in light gray.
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
