# Beatspan — Prompts Stitch

![Beatspan: escaneie a carta, ouça e posicione na linha do tempo](assets/banner.svg)

Prompts em inglês para o Google Stitch, gerados a partir do app em `C:\Projetos\mine\Beatspan` (`color_manager.dart`, fontes, telas, textos e imagens). A identidade é a do próprio app; as imagens de `.claude/estilo-referencia/` **não** foram usadas, porque o Beatspan já tem estilo definido.

**Referências visuais:** as capturas reais do app, o logo, o wordmark e os SVGs estão em [referencia/](referencia/). Os prompts abaixo foram conferidos contra elas (splash, primeira vez, conexão Spotify, sem Premium, privacidade, câmera, scanner, vire o telefone, players, erros, offline, configurações, como jogar e FAQ).

**Como usar:** cole primeiro o **Design System** em um projeto novo do Stitch; depois gere uma tela por vez. Cada prompt de tela repete o essencial do estilo para funcionar isolado.

## Onde os prompts diferem do app atual

Os prompts desenham a tela corrigida, não o defeito. Os IDs são de [DEBITOS-E-RISCOS.md](DEBITOS-E-RISCOS.md).

| Tela | No app hoje | No prompt | ID |
|---|---|---|---|
| 4. Consentimento Spotify | diz que o app lê playlists | trecho removido (alinhar com os escopos) | R-09 |
| 9. Vire o telefone | selo fixo "Pre-escuta" | mostra o modo real | R-16 |
| 12. Prévia | título, artista e capa visíveis assim que toca | estado oculto + revelar (**proposta de produto, validar**) | R-18 |
| 14. Sem internet | texto em português de Portugal | português do Brasil | R-19 |
| 15. Configurações | sem entrada para Contato; descrição repetida na contagem regressiva | linha "Contato" e descrição própria | R-16, R-17 |
| 16. Como jogar | foto do produto Hitster no topo; grito "HITSTER" | ilustração própria; grito "BEATSPAN" | R-08 |
| 17. FAQ | texto do Hitster | perguntas novas, derivadas do comportamento do app (**revisar**) | R-08 |
| 18. Contato | campo obrigatório "Num. do item" (código de barras) | campo removido | R-17 |

---

## Design System (colar primeiro)

```
Create a mobile design system for "Beatspan", a Brazilian gospel music party card game. Each physical card has a QR code on the back; players scan it with the app, a song plays, and they place the card on a timeline by guessing the release year. The app only scans and plays: score and timeline happen on the table. Used by groups around a table, often at night, with the phone passed from hand to hand: big targets, few elements per screen, readable at a glance. Android, portrait 375x812.

BRAND: logo is a bold rounded letter "B" with a Latin cross cut out of its counter, preceded on the left by three rounded vertical equalizer bars of increasing height (the bars hug the B and the tallest one wraps its stem), filled with a diagonal gradient from violet #6C2BFF at the top to pink in the middle to orange #FF8A1F at the bottom. Wordmark "BEATSPAN" in white: wide, squared, geometric uppercase with thin outline-like strokes (Orbitron-like, very wide letter spacing), where both letters "A" are replaced by small faceted crystal triangles (the first dark violet, the second burnt orange). Tagline "MUSIC. FAITH. CONNECT." in widely spaced uppercase with a violet -> pink -> coral gradient.

LOOK & FEEL: dark only, nightclub-neon but clean and welcoming. Near-black violet background, soft colored glows, large centered headlines, one clear primary action at the bottom of each screen. No light mode, no bottom navigation bar. Two full-screen gradient exceptions: the offline screen and the "preview unavailable" error.

COLORS
- Background: #08050D (splash only: slightly lighter violet #1A1024). Card surface: #110B1A. Camera and overlay black: #000000.
- Brand diagonal background (preview-unavailable error): #6C2BFF top-left -> #E84BC7 middle -> #FF8A3D bottom-right, with a white pill button and a violet #6C2BFF label.
- Primary gradient (main buttons, selected states): left to right #6C2BFF -> #FF469E.
- "Play now" gradient (home only): #6C2BFF -> #FF7A1A.
- Brand / loading gradient: #6C2BFF -> #E84BC7 -> #FF8A3D.
- Error gradient: #FF1B8D -> #FF5A1B. Offline screen: diagonal #FF1B8D -> #FF8A00.
- Accent pink: #FF1B8D. Soft pink (outline buttons, pills): #FFB0CB. Lavender (settings title, radio rings): #CDBDFF.
- Cyan (icons in glowing circles, accordion, bullets): #2CCBF5; preview badge #06B6D4.
- Text: #F8F7FC. Muted text: #A9A2B5. Inline links: #FFC850, underlined.
- Spotify green #1DB954, only for Spotify account elements. Form error red #E32636.

TYPOGRAPHY: Montserrat. Screen headlines 22-32px ExtraBold or Black, usually uppercase and centered; section titles 20-24px Bold; body 14-18px Regular, line height 1.5, secondary text at 70% white; button labels 14px Black uppercase.

SHAPE & ELEVATION: buttons are 56px tall full pills (28px radius). Cards: 12px radius, #110B1A, 1px white border at 15% opacity; form and player cards use 16px and 32px radius with a deep black shadow. Hero icons sit inside a circle with a 2px #FF469E ring and a pink glow. 16-24px side margins.

COMPONENTS
- Primary button: gradient pill, white label. Secondary button: transparent pill with 2px colored outline and matching label.
- Round header buttons: 44px circle; back = thin lavender outline with arrow, close = white 8% fill with X.
- Selectable option card: 12px radius with a 1px gradient border (violet -> pink) when selected, radio with a lavender ring and a gradient dot inside when selected (empty lavender ring when not).
- Switch: pill track with the primary gradient and a white knob when on; dark gray track with a lavender knob when off.
- Round header buttons sit in a slightly lighter dark strip at the top of the screen.
- Text field: white 6% fill, 12px radius, white 15% border, #FF469E border on focus.
- Loading: 72px spinning ring with the brand gradient and a spaced uppercase caption below.
- Icons: Material rounded, white or cyan.

All UI text in Brazilian Portuguese.
```

---

## 1. Splash

```
Design the SPLASH screen of "Beatspan" (mobile 375x812, Brazilian Portuguese UI). Dark violet background #1A1024, Montserrat. Show TWO phone frames.

FRAME 1 (system launch): only the brand mark centered, about 200px (bold rounded "B" with a Latin cross cut out and three rounded equalizer bars on its left, diagonal gradient violet #6C2BFF -> pink -> orange #FF8A1F), nothing else.

FRAME 2 (app splash): centered, stacked: the brand mark about 200px; below it the wordmark "BEATSPAN" (wide squared geometric thin white uppercase, the two "A" letters as small faceted crystal triangles, dark violet then burnt orange); below, the tagline "MUSIC. FAITH. CONNECT." 14px, letter spacing 3.5px, gradient text #6C5CE7 -> #E84BC7 -> #FF8A3D.
Near the bottom: a row of five small dots that light up in sequence (dim gray, dim gray, magenta, coral, orange) and "CARREGANDO..." 14px light, letter spacing 4px, muted #A9A2B5.
```

## 2. Privacidade e termos

```
Design the PRIVACY CONSENT screen of "Beatspan" (mobile 375x812, pt-BR), dark #08050D, Montserrat. Shown once, before first use; no back button.

1. A 96px circle with a 2px pink #FF469E ring and glow, surface #110B1A, containing a cyan #2CCBF5 shield icon.
2. Headline "PRIVACIDADE E TERMOS" (24px ExtraBold, centered).
3. Body, centered, 15px at 70% white: "Para funcionar, o BEATSPAN consulta o catálogo de músicas no Firestore e conecta com sua conta Spotify para tocar as faixas das cartas. Também usamos o Firebase Crashlytics para diagnosticar erros e manter o app estável."
4. Two underlined yellow #FFC850 links separated by a dot: "Política de Privacidade" • "Termos de Uso".
5. Card (#110B1A, 12px radius, subtle border) with a gradient switch (off) and: "Compartilhar dados de uso anônimos" (semibold) / muted "Opcional. Ajuda a melhorar o app via Firebase Analytics. Pode ser alterado depois em Configurações."
6. Pinned at the bottom: gradient pill (#6C2BFF -> #FF469E) "ACEITAR E CONTINUAR".
```

## 3. Primeira vez

```
Design the FIRST TIME screen of "Beatspan" (mobile 375x812, pt-BR), dark #08050D, Montserrat.

1. Centered "BEATSPAN" wordmark at the top.
2. Headline "PRIMEIRA VEZ JOGANDO BEATSPAN?" (28px ExtraBold, centered).
3. Text 18px: "Comece lendo as regras - depois você estará pronto para escanear sua primeira carta!"
4. Two tall game cards side by side (aspect about 1:2, very dark #0F0A17, 16px radius, hairline 1px border at 15% white), each empty except for a small light-weight year centered in soft pink #FFB0CB (16px Regular): "1983" and "2009". No shadow, no fill pattern.
5. Gradient pill "LER AS REGRAS"; below it an outline pill in soft pink "CONTINUAR".
```

## 4. Conexão Spotify Premium (com diálogo de consentimento)

```
Design the CONNECT SPOTIFY screen of "Beatspan" (mobile 375x812, pt-BR), dark #08050D, Montserrat. Show TWO phone frames.

FRAME 1 - screen: round back button (white outline, in a slightly lighter top strip). Centered small title "CONEXÃO SPOTIFY PREMIUM" (16px Regular, uppercase) and left-aligned 70% white text "Se você tem uma conta Spotify Premium, conecte o app ao Beatspan. Certifique-se de que o app está instalado no dispositivo." Center illustration: a 280px dark disc (#110B1A) with a 2px violet #6824FC ring and a soft violet outer glow, holding a white 5-bar equalizer icon; two 48px dark round badges with a pink #FF469E glow, each with a pink music note, floating at the upper right and lower left of the disc. Bottom: gradient pill "LIGAR COM SPOTIFY" with a small equalizer icon on the left; below, soft pink #FFB0CB outline pill "NÃO TENHO SPOTIFY PREMIUM".

FRAME 2 - the same screen dimmed with a dialog (#08050D, 20px radius, white 10% border): title "Conectar com o Spotify"; text "Para tocar as músicas das cartas, o BEATSPAN pede acesso à sua conta Spotify para controlar a reprodução e verificar o estado do player. O BEATSPAN não acessa seu login ou senha do Spotify: a autorização é feita inteiramente pelo próprio Spotify."; yellow underlined link "Leia a Política de Privacidade completa"; two actions side by side: muted text button "Cancelar" and a 48px gradient pill "Aceitar e conectar".
```

## 5. Jogar sem Premium

```
Design the "WITHOUT SPOTIFY PREMIUM" screen of "Beatspan" (mobile 375x812, pt-BR), dark #08050D, Montserrat.

Round back button (white outline, in a slightly lighter top strip). Centered small title "BEATSPAN SEM SPOTIFY PREMIUM" (16px Regular, uppercase) and left-aligned 70% white text "Você pode jogar Beatspan sem Spotify Premium. Após escanear uma carta, vire o telefone para ouvir um preview de 30s." Center: neon line illustration of the back of a phone in cyan (rounded rectangle with a camera circle at the top left), surrounded by magenta glowing music notes, a treble clef, a bass clef and sound waves on pure black #000000. Bottom: gradient pill "CONTINUAR"; below, soft pink #FFB0CB outline pill "LER AS REGRAS".
```

## 6. Home

```
Design the HOME screen of "Beatspan" (mobile 375x812, pt-BR), dark #08050D, Montserrat. No app bar, no bottom navigation.

1. "BEATSPAN" wordmark centered at the top, about 40px tall.
2. Under it, an outlined pill in soft pink #FFB0CB: "O JOGO DA FESTA DA MÚSICA".
3. Center, 80% of the width: a large round loudspeaker (woofer: metal ring with eight small screws, concentric ribbed cone, glossy dome in the middle), lit with a violet-to-orange neon rim glow and concentric sound rings; optional small gradient equalizer bars on its left and right edges.4. Bottom: 56px pill with gradient #6C2BFF -> #FF7A1A, "JOGAR AGORA"; below it, soft pink outline pill "REGRAS E CONFIGURAÇÕES".
```

## 7. Permissão de câmera

```
Design the CAMERA PERMISSION screen of "Beatspan" (mobile 375x812, pt-BR), dark #08050D, Montserrat.

Close X at top right. Headline "BEATSPAN PRECISA ACESSAR\nSUA CÂMERA." (22px Black, centered) and 70% white text "O app BEATSPAN precisa acessar a câmera do dispositivo para escanear os QR codes das cartas." Center: a 256px circle with a 2px pink #FF469E ring and glow, surface #110B1A, with a large cyan QR code icon. Bottom: gradient pill "PERMITIR".
```

## 8. Scanner (lendo e buscando)

```
Design the QR SCANNER screen of "Beatspan" (mobile 375x812, pt-BR), Montserrat. This is the core screen. Show TWO phone frames.

FRAME 1 - scanning: full-screen camera view, very dark (almost black) under a radial vignette (clear center, 80% black edges). Round dark close button with a thin border at top right. Centered 285px-wide frame made of four thick rounded pink #FF1B8D corner brackets, each with a soft blurred pink glow filling its corner, a thin horizontal laser line (violet -> light pink #FFB0CB -> violet) sweeping inside, and a faint gray crop-corners icon in the middle. Below, centered 16px white on two lines: "Escaneie o verso da próxima\ncarta Beatspan".

FRAME 2 - searching: same view under a 75% black overlay with a spinning 72px ring (gradient #6C2BFF, #E84BC7, #FF8A3D) and "BUSCANDO MÚSICA..." 14px Black, letter spacing 2px.
```

## 9. Vire o telefone

```
Design the "FLIP YOUR PHONE" screen of "Beatspan" (mobile 375x812, pt-BR), dark #08050D, Montserrat. It hides the song details before playback. Show TWO phone frames.

Common to both: at the top, a pill with white 8% fill showing muted "Modo Jogo" and below it the current mode in white ("Pré-escuta" in frame 1, "Faixa completa" in frame 2). Center: neon illustration of the back of a phone (cyan) with magenta music notes. Large title "VIRE O TELEFONE" 32px ExtraBold with gradient text #FF469E -> #6C2BFF.

FRAME 1 (gyroscope): muted text "Coloque o dispositivo virado para baixo para começar a música."
FRAME 2 (countdown): muted text "A música começará em..." and a huge white "3" (56px Black).
```

## 10. Player Premium

```
Design the PREMIUM PLAYER of "Beatspan" (mobile 375x812, pt-BR), dark #08050D, Montserrat. The song must stay secret: NO title, artist, year or cover art anywhere.

Faint violet radial glow at the top and pink glow at the bottom. Round dark close button with a thin border at top right. Center: a 350px square card (24px radius, white 5% fill, 1px violet border) with four concentric rings made of thick (6-8px) rounded-cap arcs of different lengths and gaps, gradient #6C2BFF -> #FF469E, rotating in alternating directions; in the middle an 88px off-white circle button with a dark pause icon and a soft white glow. 40px below: gradient pill "PRÓXIMA CARTA" with an arrow.

Also show the loading state: spinning gradient ring with "CONECTANDO AO SPOTIFY..." and a second caption variant "SPOTIFY INDISPONÍVEL, TOCANDO PRÉVIA...".
```

## 11. Player de prévia — revelado (como o app é hoje)

```
Design the 30-SECOND PREVIEW PLAYER of "Beatspan" (mobile 375x812, pt-BR), dark #08050D, Montserrat.

Round dark close button with a thin border at top right. A large card (#110B1A, 32px radius, 24px padding, deep shadow): square album cover with 20px radius (placeholder art with abstract violet-orange gradient and a white music note); song title "Faz Um Milagre em Mim" (16px white); artist "Regis Danese" (18px muted) next to a small cyan outlined badge "PRÉVIA"; bottom row with, on the left, a thin outlined "+" circle icon and "SALVAR NO SPOTIFY" (13px, uppercase, regular) and, on the right, a 60px light-gray circular pause button that overlaps the card edge. Below the card: gradient pill "PRÓXIMA CARTA" with an arrow.

Also show the saved variant (check icon, "SALVO NO SPOTIFY") and the loading state "CARREGANDO PRÉVIA...".
```

## 12. Player de prévia — oculto (proposta)

```
Design a HIDDEN variant of the Beatspan 30-second preview player (mobile 375x812, pt-BR), dark #08050D, Montserrat, so players cannot read the answer while guessing.

Same layout as the preview player: round close button, large #110B1A card with 32px radius. Instead of the album cover, a square with four concentric dashed rings in gradient #6C2BFF -> #FF469E and a big "?" in the middle. Instead of title and artist: "Qual é o ano desta música?" and the cyan badge "PRÉVIA". A thin 30-second progress bar with gradient fill and "0:12 / 0:30". A 56px white circular pause button. Secondary outline pill "REVELAR MÚSICA" (soft pink #FFB0CB) and primary gradient pill "PRÓXIMA CARTA".
```

## 13. Erros de jogo

```
Design the GAME ERROR screen of "Beatspan" (mobile 375x812, pt-BR), Montserrat. Template: close X at top right; centered white icon, headline 32px ExtraBold uppercase, message 16px at 60-70% white; one full-width pill "PRÓXIMA CARTA" pinned at the bottom. Two looks, both from the app:

LOOK A (dark): background #08050D, 48px white icon with no ring, button with arrow in gradient #FF1B8D -> #FF5A1B and a pink glow. Used by variants 1, 2, 3, 5 and 6.
LOOK B (brand gradient): full-screen diagonal gradient #6C2BFF -> #E84BC7 -> #FF8A3D, the white icon inside a 104px circle with a 2px white ring, headline 24px ExtraBold, white pill button (no arrow) with a violet #6C2BFF label. Used by variant 4 only.

Show these variants as separate phone frames:
1. (A) QR scanner icon - "OPS, CÓDIGO QR\nDESCONHECIDO!" - "Você escaneou um QR code que não pertence a uma carta Beatspan. Tente outra carta do jogo!"
2. (A) QR scanner icon - "MÚSICA NÃO ENCONTRADA" - "Não encontramos essa carta no nosso catálogo. Tente escanear novamente."
3. (A) Wi-Fi off icon - "ERRO DE CONEXÃO" - "Não foi possível conectar à internet. Verifique sua conexão e tente escanear a carta novamente."
4. (B) QR scanner icon in the ring - "PRÉVIA INDISPONÍVEL" - "Essa faixa não tem uma prévia de 30 segundos disponível no plano Free. Tente outra carta ou use o Spotify Premium."
5. (A) Lock icon - "SPOTIFY NÃO AUTORIZADO" - "Não foi possível autorizar o acesso ao Spotify. Verifique se o app do Spotify está instalado, atualizado e conectado à sua conta, então tente novamente."
6. (A) Error icon - "ALGO DEU ERRADO" - "Ocorreu um erro inesperado ao preparar a música. Tente escanear a carta novamente."
```

## 14. Sem internet

```
Design the NO INTERNET screen of "Beatspan" (mobile 375x812, pt-BR), Montserrat. Full-screen vertical-diagonal gradient from hot pink #FF1B8D at the top to orange #FF8A00 at the bottom. Close X at top right. Centered: an 80px white "signal tower with an exclamation mark" icon (radar arcs around a dot, small "!" on the right), "ATENÇÃO!" (40px ExtraBold), and 18px white text "O Beatspan precisa de internet para tocar as músicas no seu celular. Prefira uma rede Wi-Fi segura para evitar custos extras com a operadora." Bottom: a white pill button (margin 20px) with a pink #E8187F 14px ExtraBold uppercase label "ENTENDI".
```

## 15. Configurações

```
Design the SETTINGS screen of "Beatspan" (mobile 375x812, pt-BR), dark #08050D, Montserrat, scrollable. Centered app bar title "Configurações" in lavender #CDBDFF with a back button. Section labels are muted #A9A2B5 regular 14px; groups are #110B1A cards with 12px radius and 15% white border; rows inside a group are separated by a 1px divider and use 17px regular white text.

1. "Geral": grouped rows "Como Jogar", "Perguntas frequentes", "Contato", each with a white link icon on the right.
2. "Configurações do Spotify": one row with a green #1DB954 music note and "Spotify" (18px, green) on the left and the account tier in green 14px uppercase on the right ("FREE"; show "PREMIUM" in a second frame).
3. "Modo de jogo": two selectable cards. "Faixas Completas" - "Reproduza a faixa inteira desde o início. Requer Spotify Premium." shown disabled with the label "Indisponível". "Pré-escuta de 30s" - "Reproduza pré-escutas de 30 segundos. Não requer Spotify Premium." selected, with gradient border and radio dot.
4. A card with a gradient switch ON: "Usar Vire o Telefone" - "Após escanear uma carta, coloque o dispositivo virado para baixo. Isso oculta detalhes da faixa e mantém o jogo justo." Attached below it, two radio options as boxes with square (2px) corners, #110B1A, 1px border (selected one with a violet -> pink gradient border): "Usar Giroscópio" - "A faixa começa a tocar quando você vira o telefone." (selected) and "Usar Contagem Regressiva" - "A faixa começa a tocar após 3 segundos."
5. "Privacidade": card with a switch OFF "Compartilhar dados de uso anônimos" - "Opcional, via Firebase Analytics."; grouped rows "Política de Privacidade" and "Termos de Uso" with link icons.
```

## 16. Como jogar

```
Design the HOW TO PLAY screen of "Beatspan" (mobile 375x812, pt-BR), dark #08050D, Montserrat, long scroll. App bar with back button and the "BEATSPAN" wordmark.

1. Hero banner (height about 250px): original illustration of colorful square cards with large years (1998, 2008, 2015) arranged as a timeline on a dark table, with round game tokens; overlaid "COMO JOGAR" (32px) and "Beatspan".
2. "Preparação" - bullet list with cyan bullets: "Decidam se vocês estão jogando em equipes ou individualmente." / "Cada jogador ou equipe recebe uma carta virada para cima, com música, artista e ano. Ela inicia a linha do tempo." / "Para uma partida mais desafiadora, distribua 2 fichas para cada jogador ou equipe."
3. "Preparação da música" - two cards side by side: "Spotify Free": "Sensor de giro: a música toca ao virar o celular", "Contagem regressiva: 3 segundos". "Spotify Premium": "Faixas completas: a música inteira", "Prévias de 30s: modo rápido".
4. "Como jogar" - three step cards with gradient number circles: 1 "Escanear" - "Um jogador escaneia uma carta usando o aplicativo, e uma música começa a tocar." 2 "Colocar" - "O jogador à esquerda do DJ coloca a carta, virada para baixo, onde acha correto na sua linha do tempo." 3 "Virar" - "Vire a carta para verificar se ela está na posição correta."
5. "Vitória" - "O primeiro jogador ou equipe a acertar a posição de 10 cartas vence o jogo!"
6. "Usando as fichas" - bullets: "No seu turno: use 1 ficha para pular a música." / "No turno do oponente: grite \"BEATSPAN\" e use 1 ficha para colocar a carta também na sua linha do tempo." / "A qualquer momento: use 3 fichas para pegar uma carta sem adivinhar."
7. "Variantes" - cards "Profissional", "Especialista", "Cooperativo".
8. Centered yellow link "Ver todas as perguntas".
```

## 17. Perguntas frequentes

```
Design the FAQ screen of "Beatspan" (mobile 375x812, pt-BR), dark #08050D, Montserrat. App bar with back button and "BEATSPAN" wordmark. Title "Perguntas frequentes" (24px Bold).

Two sections with 20px bold UPPERCASE headers, each an accordion list with no boxes: question in 20px Medium UPPERCASE with a 40px left indent, an outlined plus-circle icon (white, thin) on the right; the open item turns cyan #2CCBF5 with a minus-circle icon and a 14px white answer; links in yellow #FFC850.

Section "FAQ SOBRE O JOGO": "Como eu toco as músicas?" (open: "Toque em Jogar Agora e escaneie o QR code no verso da carta. A música começa a tocar pelo Spotify."), "Preciso das cartas para jogar?", "Quais músicas estão no Beatspan?".
Section "SPOTIFY E APP": "Preciso de Spotify Premium?", "Preciso de internet?", "Como falo com vocês?" (with link "formulário de contato").
```

## 18. Contato

```
Design the CONTACT screen of "Beatspan" (mobile 375x812, pt-BR), dark #08050D, Montserrat, scrollable.

1. "BEATSPAN" wordmark, headline "ENTRE EM CONTATO" (20px ExtraBold).
2. Centered 70% white text: "Você tem uma pergunta, sugestão ou comentário? Envie uma mensagem pelo formulário abaixo. Se ainda não viu o FAQ, ele está aqui." ("aqui" as a yellow underlined link).
3. Form card (#110B1A, 16px radius) with a 4px top gradient bar #FF469E -> #6C2BFF -> #2CCBF5. Fields with labels and a pink asterisk: "Seu nome" (hint "ex.: João Silva"), "Seu e-mail" (hint "ex.: joaosilva@mail.com"), "Assunto" dropdown ("Selecione um assunto": Dúvida, Sugestão, Problema técnico, Outro), "Mensagem" (5 lines, hint "Escreva sua mensagem aqui...").
4. Full-width pill with gradient #FF469E -> #2CCBF5: "ENVIAR" with a send icon.

Also show the validation state: red #E32636 borders with "Campo obrigatório" and "E-mail inválido".
```
