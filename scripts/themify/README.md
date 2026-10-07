# themify

Pega **um arquivo de entrada** (um `.md` ou um `.html`) e o refaz em **todos os temas** disponíveis, criando uma pasta por tema:

```
<out>/dusk/<nome>-dusk.html
<out>/folio/<nome>-folio.html
<out>/mindora/<nome>-mindora.html
... (um por tema)
```

Funciona sozinho: não depende de `projects/nfc/prototypes` nem de outra pasta do repo. Requer só Node.js (sem `npm install`).

## Comandos

Rode sempre de dentro de `scripts/themify`:

```bash
cd scripts/themify
```

### `list` — ver o que existe
```bash
node themify.mjs list
```
Mostra os temas cadastrados (`themes/`) e os layouts prontos (`base/`, aparecem como `@nome`). Não gera nada.

### `build <arquivo.md>` — documento markdown → páginas temáticas
```bash
node themify.mjs build guia.md --out ../../projects/nfc/prototypes
```
- Converte o markdown em uma página de documento (topbar, índice lateral gerado pelos `##`, título/resumo no topo, tabelas, código, listas).
- Aplica cada tema e salva em `<out>/<tema>/guia-<tema>.html`.
- `--out` é a pasta onde as pastas dos temas serão criadas. Sem ele, usa `scripts/themify/out/`.
- `--book` gera no **modo livro/documentação**: menu lateral com os capítulos (cada `##` é um capítulo, cada `#` é uma parte que agrupa o menu), mostra **um capítulo por vez**, com botões Anterior/Próximo, setas ←/→ do teclado e barra de progresso. Os links internos do markdown (`#sumario`, `#parte-2--...`) trocam de capítulo sozinhos.
  ```bash
  node themify.mjs build guia.md --book --out ../../projects/nfc/prototypes
  ```
- **Pasta como livro:** passe uma pasta no lugar do arquivo (exige `--book`) e **cada `.md` vira um capítulo**, na ordem do número do nome (`01-`, `02-`…; os sem número vão no fim). O capítulo ativo mostra no menu os `##` do arquivo, com destaque da seção atual ao rolar. A página inicial lista todos os capítulos em cards. Links entre arquivos (`03-theming.md#secao`) viram links para o capítulo/seção certos.
  ```bash
  node themify.mjs build ../../guides/flutter --book --name flutter --title "Guias Flutter" --brand "Guias Flutter"
  ```
  `--title` é o título da página inicial (padrão: nome da pasta).

### `build @layout` — layout pronto da pasta `base/`
```bash
node themify.mjs build @design-system
```
- `@` significa "use o arquivo que já está em `base/`". Existem `@design-system`, `@storybook` e `@nfc-lab` (todos em Radiance).
- Útil para gerar uma dessas telas em todos os temas sem ter o HTML à mão.

### `build <arquivo.html>` — refazer um HTML seu em outros temas
```bash
node themify.mjs build tela.html --name minha-tela --themes dusk,folio
```
- O HTML precisa estar no tema **Radiance** (usar as variáveis `--primary`, `--surface`, etc.). Se usar variáveis próprias, veja [Adapters](#adapters).
- O script troca o `:root` (cores, fontes, raios), remapeia as cores fixas (`#hex` e `rgba(...)`) e a fonte do Google Fonts, e troca o nome do tema no texto.

### `learn --from <pasta>` — migração (raramente usado)
```bash
node themify.mjs learn --from ../../projects/nfc/prototypes
```
Reconstrói `themes/` comparando `radiance/` com cada `<tema>/` da pasta informada. Só serve para importar temas feitos à mão; **sobrescreve** os arquivos em `themes/`.

## Opções do `build`

| Opção | O que faz | Padrão |
|---|---|---|
| `--out <dir>` | Pasta onde criar as pastas dos temas | `./out` |
| `--name <slug>` | Nome base dos arquivos (`<slug>-<tema>.html`) | nome do arquivo de entrada |
| `--themes a,b` | Gera só esses temas (ids separados por vírgula) | todos |
| `--no-extra` | Não injeta o CSS extra do tema (`themes/<id>.css`) | injeta |
| `--adapter <nome>` | Força um adapter de `adapters/` | automático só para `.html` cujo nome (ou `--name`) bata com um adapter; nunca para `.md` ou `@base` |
| `--brand <texto>` | Texto do topo das páginas geradas a partir de `.md` | `Documentação` |

## Estrutura da pasta

| Caminho | Conteúdo |
|---|---|
| `themify.mjs` | O script. |
| `base/` | Layouts whitelabel em Radiance: `design-system.html`, `storybook.html`, `nfc-lab.html`. |
| `themes/_base.json` | Referência do Radiance: nome, fontes e todos os tokens `:root`. |
| `themes/<id>.json` | Um tema: `name`, `fonts` (link do Google Fonts), `vars` (tokens `:root` que diferem do Radiance) e `colors` (mapa de cores fixas Radiance → tema). |
| `themes/<id>.css` | CSS extra opcional do tema, injetado antes de `</head>` (só em HTML, não em adapter). |
| `adapters/<nome>.json` | Receita para HTMLs com variáveis próprias (ver abaixo). |

### Criar um tema novo
Crie `themes/<id>.json`:
```json
{ "name": "Meu Tema", "fonts": "https://fonts.googleapis.com/css2?family=...", "vars": { "--primary": "#...", "--surface": "#..." } }
```
Só precisa listar os tokens que mudam em relação ao Radiance (os demais herdam). Inclua `colors` se o HTML tiver cores fixas fora das variáveis. Rode `list` para confirmar.

## Adapters

Alguns HTMLs não usam os tokens do Radiance. Exemplo: `projects/gymtag/gymtag.html` define `--bg`, `--s1`, `--cy`, `--pu`... O adapter diz a que "papel" de cor cada variável corresponde, e o script busca o valor desse papel em cada tema.

`adapters/gymtag.json`:
```json
{
  "vars":     { "--bg": "surface", "--cy": "primary", "--tx": "on-surface" },
  "fonts":    { "--mono": "font-mono", "--sans": "font-ui" },
  "literals": { "#f5f0e8": "inverse-on-surface" }
}
```
- `vars`: variável do HTML → token do tema (sem `--`). Os valores dessas variáveis são trocados no `:root`.
- `fonts`: variável de fonte do HTML → token de fonte do tema.
- `literals`: cores fixas no CSS que não são variável → papel do tema.
- Além do `:root`, o script troca no resto do arquivo as cores iguais às dessas variáveis, inclusive `rgba(r,g,b,a)` mantendo o alpha, e o link do Google Fonts.
- Cores que não estiverem mapeadas ficam como estão.

O adapter é usado automaticamente se o nome do arquivo bater (`gymtag.html` → `adapters/gymtag.json`). Caso contrário, use `--adapter nome`.

```bash
node themify.mjs build ../../projects/gymtag/gymtag.html --out ../../projects/gymtag/temas
```

> HTML escuro refeito em tema claro (e o contrário) é uma inversão por papel de cor: confira o resultado no navegador e ajuste os papéis no adapter se algo ficar com pouco contraste.
