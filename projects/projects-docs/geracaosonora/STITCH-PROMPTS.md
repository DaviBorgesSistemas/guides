# Geração Sonora — Prompts para o Google Stitch

![Geração Sonora: app da escola de música](assets/banner.svg)

**Como usar:** no Stitch escolha o modo **App** e anexe a logo indicada em cada tela (assets/logo-completo.png no Splash/Login, assets/logo-nome.png na Home); sem anexo ele redesenha a logo em texto. Cole primeiro o bloco "Design System" (uma vez, para o Stitch fixar o estilo) e, em seguida, gere cada tela colando o prompt correspondente. Os prompts estão em inglês porque geradores de UI por IA costumam responder com mais qualidade e consistência nesse idioma — mas todo o conteúdo de texto das telas já vem em português, exatamente como deve aparecer no app.

Todos os prompts referenciam o mesmo sistema visual ("Sonora Aurora"), então repita a paleta/tipografia em cada um — isso ajuda o modelo a manter consistência mesmo gerando telas em conversas separadas.

---

## 🎨 Design System (cole isso antes de cada tela, ou no início da conversa com o Stitch)

```
Design system name: "Sonora Aurora" — a warm, modern 2026 music-school app.
Style: soft, elegant, music-inspired, generous rounded corners, floating glass elements, subtle gradients. Avoid flat Material Design 2018 look; avoid neon/cyberpunk; avoid pure black/white.

Colors:
- Ink (primary text): #171410 (warm near-black, not pure black)
- Ink secondary (muted text): #5B5548
- Ink faint (borders/placeholders): #B9B2A2
- Background/paper: #FBF8F2 (warm bone/ivory, not pure white)
- Surface tint (inputs, chips): #F2ECDD
- Amber 400 (primary brand): #EFB13C
- Amber 500 (primary accent): #E7A73C
- Amber 600 (deep accent/text on light): #C9862A
- Amber 100 (soft badge bg): #FBE8C3
- Teal 500 (secondary accent, success): #1FAFA0
- Coral 500 (alerts/delete): #E15A46

Typography: clean modern sans-serif (system UI font, like SF Pro / Inter), bold and slightly tight letter-spacing on headings; body text regular weight, warm dark gray. Numeric data (times, durations, dates, counters) rendered in a monospace font for a "data" feel.

Shape language: large border radius (20–28px) on cards and buttons, fully rounded pill shapes for buttons and the bottom navigation bar. Soft, diffused drop shadows (never harsh).

Signature components:
- Floating bottom navigation bar: NOT edge-to-edge — a pill-shaped glass/frosted bar with margin from the screen edges, semi-transparent white with blur, soft elevated shadow, 5 icon+label tabs (Home, Agenda, Notificações, Material, Perfil), active tab shows a small filled amber circle chip behind the icon.
- Buttons: full pill shape, amber gradient fill (light to deep amber), soft glow shadow, white bold text.
- Cards: rounded 20-28px corners, soft shadow, white/paper surface, sometimes a thin colored left accent bar.
- Top bar: back button and bookmark/save button as small circular "ghost" buttons with soft tinted background, thin bottom hairline divider.
- A small 5-bar animated equalizer/waveform icon used as a musical signature motif.

Platform: native mobile app (Stitch "App" mode), portrait, 375x812.
Canvas rules (important): design the screen itself, full-bleed, filling the entire 375x812 canvas. Do NOT draw a phone/device mockup, bezel or frame, do NOT place a small phone inside a wider desktop/web canvas, and do NOT add empty margins around the screen. Status bar at the top and the floating bottom nav inside the screen edges.
Brand assets: when a logo image is attached, place it exactly as supplied (transparent PNG). Never redraw, retype or substitute the logo with text in a font.
```

---

## 1. Splash Screen
```
Mobile app splash screen for "Geração Sonora", a music school app, following the Sonora Aurora design system (see above).
Dark warm background (#0E0C08) with a soft radial amber glow coming from the top center.
Centered vertically: the official Geração Sonora stacked logo (attach assets/logo-completo.png): an amber icon of four dancing figures around a music note with two sound-wave arcs, above the wordmark "GERAÇÃO" in amber and "SONORA" in warm gray, both in a retro-futuristic inline/double-stroke display typeface with a tilde on the Ã. Use the logo exactly as supplied (transparent PNG), do not redraw it.
Below the logo, a small animated 5-bar equalizer/waveform graphic in amber-to-teal gradient.
Near the bottom, small muted uppercase text: "toque para continuar".
No status bar content needed besides time. Minimal, cinematic, elegant.
```

## 2. Login
```
Mobile login screen for "Geração Sonora" music school app, Sonora Aurora design system.
Warm ivory background (#FBF8F2). Centered near top: the official stacked logo lockup (attach assets/logo-completo.png: icon above "GERAÇÃO SONORA" wordmark), about 170px wide, used exactly as supplied.
Below: a form with:
- Label "Email" above a rounded input field (background #F2ECDD, 20px radius) containing "borges.davi.cezar@gmail.com"
- Label "Password" above a similar rounded field with masked dots and an eye icon on the right to toggle visibility
- Right-aligned small bold text link "Esqueceu sua senha?"
- A full-width pill-shaped button with amber gradient fill and white bold text "Entrar"
- Below the button, centered small text: "Não tem conta? Criar conta" (the "Criar conta" part in bold amber, clickable-looking)
Clean, warm, friendly, generous spacing.
```

## 3. Home ("Quem somos")
```
Mobile home/about screen for "Geração Sonora" music school app, Sonora Aurora design system, ivory background.
Top: small centered brand wordmark logo (attach assets/logo-nome.png: "GERAÇÃO" amber over "SONORA" gray, wordmark only, about 150px wide, used exactly as supplied).
Below: large bold heading "Quem somos".
A rounded photo (20px radius, soft shadow) of a warm, dimly lit music rehearsal studio with a drum kit and mic stand.
Below the photo, two short paragraphs of body text in muted dark gray:
"Desenvolvemos pessoas através da música. A Geração Sonora é uma escola de música em Brasília, com unidades em Águas Claras, Sudoeste, Asa Sul e Asa Norte, para crianças, adolescentes, adultos e pessoas 50+."
"Nossa jornada vai além da aula: o Tour Musical™ ajuda a descobrir o instrumento certo, o Método Descoberta Musical™ conduz o aprendizado, o Gerson App™ acompanha a evolução do aluno e os Recitais transformam o estudo em palco."
Below that, a row of 3 rounded stat chips with tinted background, each showing a bold monospace number and a small uppercase label underneath: "4 / unidades", "17 / modalidades", "Brasília / DF".
Bottom: the floating glass pill bottom navigation bar with 5 tabs (home active, calendar, alert-bell, book, user), home tab highlighted with amber chip.
```

## 4. Agenda (calendar)
```
Mobile calendar/schedule screen for "Geração Sonora" music school app, Sonora Aurora design system, ivory background.
Top: bold heading "Junho 2026" and small muted subtitle below it "Águas Claras · Seg a sex, 8h–21h · Sáb, 8h–17h".
Below: a full month calendar grid, 7 columns (D S T Q Q S S), each day cell showing the date number in monospace font, rounded corner highlight on hover state. Three specific days show a small amber dot underneath the number indicating a scheduled event, and are shown in bold amber text.
Muted gray numbers for days belonging to adjacent months at the grid edges.
Bottom: the floating glass pill bottom navigation bar, Agenda tab active with amber chip highlight.
```

## 5. Agenda — Day Detail (bottom sheet)
```
Mobile bottom sheet / modal overlay on top of a calendar screen, Sonora Aurora design system.
Background: the calendar screen dimmed behind a soft dark overlay with blur.
A white rounded panel (28px top corners) slides up from the bottom, small drag handle bar at the top center, small circular "X" close button top right.
Inside: bold heading "20 de junho".
Below it, a list item row with a bold amber monospace time "10:00" on the left, and on the right a bold title "Aula de Violão" with a muted subtitle "Prof. Daniel Barbosa · Unidade Águas Claras" below it, separated by a thin hairline from the next item.
Clean, friendly, elevated shadow under the panel.
```

## 6. Notificações
```
Mobile notifications screen for "Geração Sonora" music school app, Sonora Aurora design system.
Top: a rounded header banner (bottom corners rounded 28px) filled with an amber gradient (light to deep amber), containing bold white heading "(3) Notificações" and a small circular white "ghost" trash icon button on the right.
Below, a scrollable list of notification rows on ivory background, each row with:
- a small rounded dark square icon (cake, envelope, or book icon) with a small colored status dot badge (green check or red x) on its corner
- title text in bold deep amber color
- muted monospace date/time below the title
- a small muted trash icon on the far right of the row for individual delete
Rows separated by thin hairlines. One row example: cake icon, "Aniversáriante", "27/05 · 15:40". Another: envelope icon with red dot, "Seu plano vence daqui a 5 dias", "27/05 · 12:30".
Bottom: floating glass pill navigation bar, Notificações tab active.
```

## 7. Material Hub
```
Mobile "learning materials" hub screen for "Geração Sonora" music school app, Sonora Aurora design system, ivory background.
Top: small muted greeting label "Bom dia" above bold heading "Luis Araujo", with a small circular profile avatar photo on the top right with a thin amber ring border.
Below: section label "Materiais" and a rounded hero banner (24px radius) with a warm dark photo of an open book, dark overlay gradient, and bold white overlaid text "O que você quer aprender hoje?".
Below the hero, three rounded white cards stacked vertically, each with a colored left accent bar and soft shadow:
1. Teal accent — title "Vídeos", small monospace subtitle "17 modalidades", circular amber play icon on the right
2. Pink/magenta accent — title "Partituras", subtitle "Repertório clássico", circular amber play icon
3. Purple accent — title "Apostilas", subtitle "Guias e conteúdos", circular amber play icon
Bottom: floating glass pill navigation bar, Material tab active.
```

## 8. Lista de Vídeos
```
Mobile video list screen for "Geração Sonora" music school app, Sonora Aurora design system, ivory background.
Top bar: circular ghost back-arrow button on the left, circular ghost bookmark button on the right.
Below: bold heading "Videos".
Below: a rounded pill-shaped search bar with a magnifying glass icon and placeholder text "Buscar vídeos, instrumento, professor...".
Below: a scrollable list of rounded white cards (24px radius, soft shadow), each showing a small square thumbnail illustration (abstract colored icon representing an instrument family: green for strings/guitar, blue-purple for piano keys, purple for drums, warm yellow for voice/mic) on the left, and on the right: bold title "Aulas de Violão", a muted description line "Acompanhe suas músicas favoritas e descubra sua própria sonoridade.", a small monospace duration "02:16" below it, and two small rounded tag chips "Cordas" "Iniciante". Some cards have a small teal checkmark badge in the top-right corner indicating completed.
Bottom: floating glass pill navigation bar, Material tab active.
```

## 9. Video Player (portrait, sideways video layout)
```
Mobile full-screen video player, dark cinematic style, Sonora Aurora design system.
Full-bleed dark background photo of a warm recording studio scene with a spotlight glow, slightly dimmed with an overlay.
Top-right: a small circular frosted-glass back/up-arrow button.
Left edge: a thin vertical rounded progress bar spanning most of the screen height, filled from the bottom in a teal-to-amber gradient, with a glowing amber circular knob/handle, small monospace time labels above ("17:04") and below ("57:40") the bar.
Right edge, vertically centered: the video title "Aulas de Violão" written in white bold text rotated vertically (reading top to bottom).
Center: three stacked control icons — an up-chevron (skip back), a large amber play triangle in the middle, and a double-chevron-down (skip forward).
Bottom-right corner: a row of 4 small white ghost icons — running-person, star, heart, volume/speaker.
```

## 10. Lista de Partituras
```
Mobile sheet-music list screen for "Geração Sonora" music school app, Sonora Aurora design system, ivory background.
Top bar: circular ghost back button left, circular ghost bookmark button right.
Bold heading "Partituras". Below: rounded pill search bar with placeholder "Buscar partituras, compositor...".
Below: a scrollable list of rounded white cards, each with a small square thumbnail showing a cream-colored sheet-music illustration (staff lines and note dots) on the left, and on the right a bold title (composer's famous piece name) and a muted subtitle with the composer's name below it. Example rows: "Für Elise" / "Ludwig van Beethoven", "Fantasia" / "Johann Sebastian Bach", "Adieu" / "Franz Schubert".
Bottom: floating glass pill navigation bar, Material tab active.
```

## 11. Visualizador de Partitura
```
Mobile sheet music viewer screen, Sonora Aurora design system, ivory background.
Top bar: circular ghost back button left, small bold centered title "Für Elise", circular ghost bookmark button right.
Below: centered large bold title "Für Elise", subtitle row with small muted text "WoO 59" on the left and "Ludwig van Beethoven" on the right.
Below: a rounded white card (24px radius, soft shadow) containing a stylized sheet-music staff illustration: a decorative treble clef symbol on the left, five thin horizontal staff lines, and a row of small dark music note dots placed along the staff at varying heights. Repeat this staff block 3–4 times stacked vertically inside the card, like printed sheet music.
Bottom: floating glass pill navigation bar, Material tab active.
```

## 12. Guias e Conteúdos (lista)
```
Mobile articles/guides list screen for "Geração Sonora" music school app, Sonora Aurora design system, ivory background.
Top bar: circular ghost back button left, circular ghost bookmark button right.
Bold heading "Guias e Conteúdos". Below: rounded pill search bar with placeholder "Buscar guias e conteúdos...".
Below: a scrollable list of rounded white cards, each with a small square thumbnail illustration (a soft purple background with a glowing amber lightbulb icon) on the left, and on the right a bold article title and a muted subtitle showing category and audience. Example rows:
- "Como escolher um instrumento musical para uma criança?" / "Descoberta musical · Para famílias"
- "É tarde para aprender música depois de adulto?" / "Realização pessoal · Para adultos"
- "Como escolher uma escola de música em Brasília?" / "Guia local · Para alunos e famílias"
Bottom: floating glass pill navigation bar, Material tab active.
```

## 13. Guia — Detalhe do Artigo
```
Mobile article detail screen, Sonora Aurora design system, ivory background.
Top bar: circular ghost back button left, small bold title "Como escolher um instrumento musical para uma criança?" (wrapping to two lines if needed), circular ghost bookmark button right.
Below the top bar: a row of two small rounded amber-tinted tag chips "Descoberta musical" and "Para famílias", and a small monospace reading-time label "7 min de leitura" below them.
Below: article body content with several sections, each with a bold subheading followed by a short paragraph of muted dark body text. Example sections: "A escolha não precisa vir pronta", "Cinco sinais de interesse", "Por que experimentar muda tudo".
Bottom: floating glass pill navigation bar, Material tab active.
```

## 14. Perfil
```
Mobile profile screen for "Geração Sonora" music school app, Sonora Aurora design system.
Top: a full-width warm photo banner (recording studio scene) as a cover image, with a small circular frosted "edit/pencil" button floating top-right.
Below the cover, a large circular profile avatar photo overlapping the banner and the white content card beneath, with a white ring border and soft shadow.
The white rounded content card (28px top corners, elevated) starts below the avatar, containing:
- centered bold name "Luis Araujo"
- a vertical list of rows separated by hairlines, each with a small icon on the left, a muted small label, and a bold value on the right: "Documento / 147.910.293-80", "Telefone / (61) 98352-7325", "Instrumento / Violão", "Unidade / Águas Claras" (with a small muted address line below it), "Pacote / 48 Aulas", "Aulas Restantes / 35", "Central de Ajuda / (61) 99934-3704"
- final row in red/coral tone with a logout icon and text "Sair da conta"
Bottom: floating glass pill navigation bar, Perfil tab active.
```

## 15. Esqueci minha senha
```
Mobile "forgot password" screen, Sonora Aurora design system, ivory background.
Top bar: circular ghost back button on the left.
Centered below: a circular soft amber-tinted icon badge with a key icon inside.
Bold centered heading "Esqueceu sua senha?" and centered muted subtitle text below: "Digite o email cadastrado e enviaremos um link para você criar uma nova senha."
Below: label "Email" above a rounded input field showing "borges.davi.cezar@gmail.com".
Full-width pill-shaped amber gradient button with white bold text "Enviar link".
```

## 16. Verifique seu email (confirmação)
```
Mobile confirmation screen, Sonora Aurora design system, ivory background.
Top bar: circular ghost back button on the left.
Centered: a circular soft teal-tinted icon badge with an envelope-check icon inside.
Bold centered heading "Verifique seu email" and centered muted subtitle: "Enviamos um link de redefinição para borges.davi.cezar@gmail.com. Ele expira em 30 minutos." (email address in bold).
Full-width pill-shaped amber gradient button with white bold text "Voltar para o login".
Below it, small centered text link "Não recebeu? Reenviar email".
```

## 17. Criar conta
```
Mobile sign-up/registration screen for "Geração Sonora" music school app, Sonora Aurora design system, ivory background.
Top bar: circular ghost back button left, bold centered title "Criar conta".
Below: a vertical form with rounded input fields (each with a small label above), pre-filled with example values:
- "Nome completo" — "Luis Araujo"
- "Email" — "luis.araujo@email.com"
- "Telefone" — "(61) 8352-7325"
- "Instrumento de interesse" — "Violão"
- "Password" — masked dots with an eye icon toggle
Below the form: a full-width pill-shaped amber gradient button with white bold text "Criar conta".
Below that, centered small text "Já tem conta? Entrar" (the "Entrar" part bold amber).
```

## 18. Editar perfil
```
Mobile "edit profile" screen, Sonora Aurora design system, ivory background.
Top bar: circular ghost back button left, bold centered title "Editar perfil", and on the right a small bold amber text button "Salvar".
Below: centered circular avatar photo with a small amber circular camera-icon badge overlapping its bottom-right edge, for changing the photo.
Below: a vertical form of rounded input fields with labels above each, pre-filled: "Nome completo" — "Luis Araujo", "Documento" — "147.910.293-80", "Telefone" — "(61) 8352-7325", "Instrumento" — "Violão", "Nova senha (opcional)" — placeholder text "Deixe em branco para manter" with an eye icon.
Below the form: a full-width pill-shaped amber gradient button with white bold text "Salvar alterações".
```
