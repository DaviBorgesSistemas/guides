# Guias DIY de jogos de tabuleiro

Site estático (sem build de frontend) com um guia HTML por jogo, em português do Brasil, juntados em um hub com uma aba por jogo.

## Estrutura
- `games/*_diy_guia.html` — um guia autocontido por jogo (fonte da verdade; edite direto). Jogos: Senet, Jogo Real de Ur, Hnefatafl, Onitama, Ludo, Senet+Ur (2 em 1), Trilha (Nine Men's Morris), Tsuro.
- `hub_template.html` — barra de abas + iframes com placeholders `{{SRCDOC_<aba>}}`.
- `build_hub.py` — injeta cada guia (escapando `&` e `"`) no template e gera `dist/jogos_diy_guia.html`. Rode: `python3 build_hub.py`.
- `dist/jogos_diy_guia.html` — hub final (~2 MB).

## Convenções de cada guia
- CSS próprio e par de fontes Google distinto por jogo; sidebar de navegação (230px, sticky) + conteúdo; no mobile a nav vira barra horizontal.
- Seções: materiais, passo a passo, esquemas SVG (tabuleiro, caixa+gaveta, peças), regras completas.
- Links da navegação usam `href="javascript:void(0)" data-target="id"` + `scrollIntoView` (âncoras `#` quebram dentro do iframe).
- SVGs têm `width`/`height` intrínsecos; `.schema-wrap` rola na horizontal no mobile, com `.scroll-hint`.
- Materiais padrão: MDF 0,5–0,6 cm no tampo/tabuleiro; compensado 0,8–1 cm no corpo/fundo da caixa e 0,5–0,8 cm na gaveta; pinus só como alternativa rústica.
- Fotos de referência: só embutir a foto oficial que o usuário pediu (Senet, Ur, Hnefatafl, Onitama). Nunca embutir fotos de inspiração.
- Jogo Morris: nome "Trilha" (BR), citando "Nine Men's Morris"/"Moinho"; "moinho" = linha de 3 peças.

## Ao editar
1. Edite o HTML em `games/`. 2. `python3 build_hub.py`. 3. Confira 8 iframes e teste em ~375px (wkhtmltoimage não suporta grid/sticky; use Chromium/Playwright).
Novo jogo: arquivo em `games/`, botão de aba + iframe com placeholder no `hub_template.html`, entrada em `files` no `build_hub.py`.
