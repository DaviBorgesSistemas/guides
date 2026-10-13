# themify

Pega **qualquer arquivo** `.md` ou `.html` e refaz ele em **todos os temas** de uma vez, criando uma pasta por tema:

```
out/dusk/<arquivo>-dusk.html
out/folio/<arquivo>-folio.html
out/neobrut/<arquivo>-neobrut.html
... (um por tema)
```

Funciona com qualquer projeto: protótipos, telas soltas, documentação em markdown. Os exemplos com `nfc-lab` neste README são só exemplos.

Precisa só do **Node.js**. Não tem `npm install`.

---

## Começo rápido

Abra o terminal **dentro de `scripts/themify`** e rode:

```bash
# ver os temas disponíveis
node themify.mjs list

# qualquer HTML, em todos os temas
node themify.mjs build caminho/da/tela.html --out caminho/da/saida

# só em alguns temas
node themify.mjs build caminho/da/tela.html --themes neobrut,dusk --out caminho/da/saida

# qualquer markdown vira página de documentação temática
node themify.mjs build caminho/do/guia.md --out caminho/da/saida
```

Se não passar `--out`, a saída vai para `scripts/themify/out/`.

> Os layouts prontos `@nfc-lab`, `@design-system` e `@storybook` (pasta `base/`) são atalhos para telas que já vêm no repositório. Para os seus próprios arquivos, use o caminho do arquivo.

### O HTML precisa de uma coisa

O script troca o tema mexendo nas **variáveis de cor** do HTML. Por isso:

| Seu HTML... | O que fazer |
|---|---|
| usa os tokens do Radiance (`--primary`, `--surface`, `--on-surface`...) | Nada. Roda direto. |
| tem variáveis próprias (`--bg`, `--accent`...) | Criar um [adapter](#adapters) uma vez, dizendo o que cada variável representa. |
| tem cores fixas (`#hex`) soltas sem variável | Só as cores que batem com o Radiance são trocadas. O resto fica como está. |

Markdown (`.md`) não tem essa exigência: o script gera a página inteira.

### Antes de rodar, três pegadinhas

| Problema | Solução |
|---|---|
| Rodei com `python themify.mjs` e deu `SyntaxError` | É Node, não Python: `node themify.mjs ...` |
| No **PowerShell**, `@nfc-lab` dá erro de "uso" | O `@` é especial lá. Coloque entre aspas: `'@nfc-lab'` |
| Os arquivos saíram numa pasta dupla (`neobrut/neobrut/`) | Normal: o script cria uma subpasta por tema dentro do `--out` |

---

## Os temas

| Id | Jeito dele |
|---|---|
| `radiance` | O tema base (azul royal, vidro e gradientes). Os outros são variações dele. |
| `dusk` | Escuro, roxo profundo com dourado |
| `folio` | Papel quente, editorial, coral |
| `mindora` | "Névoa sobre o lago": sálvia e azul-névoa, calmo |
| `monoblock` | Neo-brutalismo **preto e branco** |
| `nebula` | Escuro, azul-noite com rosa |
| `neobrut` | Neo-brutalismo **colorido**: fundo amarelo, ações em roxo, borda preta e sombra dura |
| `tala` | "Horizonte oceânico": areia e verde-azulado profundo |
| `tidal` | Claro e frio, azul sobre branco-gelo |
| `verdant` | "Menta fresca": esmeralda sobre verde claro |
| `zenith` | Branco-lavanda com roxo, minimalista |
| `win95` | Janelas do **Windows 95**: cinza, barra de título azul-marinho, relevo 3D e fonte pixel (inspirado na lib `flutter95`) |
| `nokia` | Celular antigo: **LCD verde de 4 tons**, grade de pixels, fonte de matriz de pontos e item ativo invertido |

`node themify.mjs list` mostra a lista atual direto do código.

---

## O que dá para gerar

### 1. Um layout pronto (`@nome`)
A pasta `base/` guarda três telas prontas em Radiance: `@design-system`, `@storybook` e `@nfc-lab`.
```bash
node themify.mjs build @design-system --out caminho/da/saida
```
Não depende de nenhum outro arquivo seu.

Para `@storybook` e `@design-system` (ou qualquer build cujo `--name` contenha `storybook` ou `design-system`) com **mais de um tema**, sai também `todos/<nome>-todos.html`: uma página com a barra de temas no topo (Radiance, Dusk, Folio...) que troca entre eles sem sair da página. Também funciona com as setas ← →. Ela carrega os arquivos das pastas irmãs (`../<tema>/`), então mantenha a pasta `todos/` junto das pastas dos temas.

### 2. Um HTML seu
```bash
node themify.mjs build minha-tela.html --name minha-tela --themes dusk,folio
```
O HTML precisa estar em Radiance (usar variáveis como `--primary` e `--surface`). Se ele tem variáveis próprias, veja [Adapters](#adapters).

### 3. Um markdown vira página de documento
```bash
node themify.mjs build guia.md --out caminho/da/saida
```
Gera uma página com topbar, índice lateral (feito dos `##`), tabelas e código.

### 4. Markdown como livro
Com `--book`, cada `##` vira um capítulo, mostrado um por vez, com botões Anterior/Próximo, setas do teclado e barra de progresso.
```bash
node themify.mjs build guia.md --book --out caminho/da/saida
```
Passando uma **pasta** de `.md`, cada arquivo vira um capítulo, na ordem do número no nome (`01-`, `02-`...):
```bash
node themify.mjs build ../../guides/flutter --book --name flutter --title "Guias Flutter" --brand "Guias Flutter"
```

---

## Opções do `build`

| Opção | Para quê | Padrão |
|---|---|---|
| `--out <pasta>` | Onde criar as pastas dos temas | `./out` |
| `--name <slug>` | Nome base dos arquivos (`<slug>-<tema>.html`) | nome do arquivo de entrada |
| `--themes a,b` | Gerar só esses temas | todos |
| `--book` | Modo livro/documentação (só para `.md`) | desligado |
| `--title <texto>` | Título da página inicial do livro | nome da pasta |
| `--brand <texto>` | Texto do topo das páginas de `.md` | `Documentação` |
| `--adapter <nome>` | Forçar um adapter de `adapters/` | automático pelo nome do arquivo |
| `--no-extra` | Não aplicar o CSS extra do tema (`themes/<id>.css`) | aplica |

---

## Criar um tema novo

Um tema são **dois arquivos** em `themes/`:

**`<id>.json`** (obrigatório) — as cores e fontes:
```json
{
  "name": "Meu Tema",
  "fonts": "https://fonts.googleapis.com/css2?family=...",
  "vars": { "--primary": "#...", "--surface": "#..." },
  "colors": { "#4169e1": "#ff0000" }
}
```
- `vars`: só os tokens que **mudam** em relação ao Radiance. O resto é herdado. A lista completa está em `themes/_base.json`.
- `colors`: troca de cores fixas (`#hex` e `rgb:r,g,b`) que aparecem soltas no HTML, fora das variáveis.

**`<id>.css`** (opcional) — o visual que cor não resolve: bordas, sombras, formas, botões. Tem que começar com `<style id="<id>-theme">` e é inserido antes de `</head>`.

Depois rode `node themify.mjs list` para confirmar que apareceu.

> **Dica:** copie um tema parecido e ajuste. O `neobrut` (cores + `.css` com bordas e sombras) é um bom exemplo completo.

---

## Adapters

Normalmente o script infere tudo sozinho (veja abaixo). Quando a inferência erra, crie um **adapter** manual em `adapters/`: ele diz a que "papel" cada variável corresponde, e o script pega o valor desse papel em cada tema. Exemplo para um HTML com `--bg`, `--s1`, `--cy`...

`adapters/exemplo.json`:
```json
{
  "vars":     { "--bg": "surface", "--cy": "primary", "--tx": "on-surface" },
  "fonts":    { "--mono": "font-mono", "--sans": "font-ui" },
  "literals": { "#f5f0e8": "inverse-on-surface" }
}
```
- `vars`: variável do HTML → token do tema (sem `--`)
- `fonts`: variável de fonte → token de fonte do tema
- `literals`: cor fixa no CSS → papel do tema
- `fontNames`: família escrita direto no CSS, sem variável (`Inter`) → token de fonte do tema (troca todas as ocorrências)

**Não precisa criar adapter para cada projeto.** Se o HTML não usa os tokens do Radiance, o script monta um adapter sozinho olhando o `:root`:
- pelo **nome** da variável (`--bg`, `--card`, `--border`, `--text-muted`, `--primary-hover`, `--success`, `--danger`...);
- quando o nome não diz nada, pelo **matiz** (vermelho = erro, verde = sucesso, âmbar = aviso...) ou, se for cinza, pela distância ao fundo;
- fontes em variáveis (`--mono`, `--font-*`) e famílias escritas direto no CSS (`font-family: Inter`) também são trocadas.

`--show-adapter` imprime o que foi inferido. O JSON em `adapters/` só serve para **corrigir** um caso que a inferência erra; ele tem prioridade (automático pelo nome do arquivo, ou `--adapter nome`).
O adapter aplica cores, fontes e sombra; o CSS extra do tema (bordas duras, relevo 3D) não entra, porque é escrito para as classes do Radiance.

O adapter entra sozinho se o nome do arquivo bater (`exemplo.html` → `adapters/exemplo.json`). Senão, use `--adapter nome`.

> HTML escuro refeito em tema claro (e o contrário) é uma inversão por papel de cor. Confira o resultado no navegador e ajuste o adapter se algo ficar com pouco contraste.

---

## Estrutura da pasta

```
themify/
├─ themify.mjs      o script
├─ base/            layouts prontos em Radiance (@design-system, @storybook, @nfc-lab)
├─ themes/          um .json (e um .css opcional) por tema; _base.json é o Radiance
└─ adapters/        receitas para HTMLs com variáveis próprias
```

## Comando raro: `learn`

```bash
node themify.mjs learn --from caminho/da/pasta
```
Reconstrói `themes/` comparando o `radiance/` com cada tema de uma pasta. Serve só para importar temas feitos à mão e **sobrescreve** os arquivos de `themes/`. Na dúvida, não use.

---

## Ferramentas irmãs

Em `scripts/` também existem:
- `screenshots/shoot.mjs` — tira print de cada tela de um protótipo HTML.
- `storybook/gen.mjs` — gera um storybook de componentes a partir de um app HTML (em desenvolvimento).
