# prototipo

Ferramentas para **protótipos HTML** num ponto de entrada só: `node proto.mjs <comando>`. Substitui as antigas pastas `themify/`, `storybook/` e `screenshots/`.

| Comando | Faz | Arquivo |
|---|---|---|
| `temas list\|build\|learn` | Refaz um `.md`/`.html` em todos os temas | `themify.mjs` |
| `storybook <app.html>` | Storybook de componentes | `storybook.mjs` |
| `design-system <app.html>` | Página de tokens (cores, tipografia, raios...) | `design-system.mjs` |
| `prints [app.html] [saida]` | Um PNG por tela do protótipo | `prints.mjs` |
| `projeto <pasta|--todos dir>` | Design System e Storybook de um projeto a partir de `design/design.json`, sem protótipo e sem Playwright | `projeto-design.mjs` |
| (direto) `node prototipo/stitch-proto.mjs <pasta-stitch> <fluxo.json> <saida>` | Protótipo navegável (moldura de celular + painel lateral no padrão do Folio, configurado em `painel` no `fluxo.json`) a partir de uma exportação do Stitch (`*/code.html`); o `fluxo.json` diz qual botão leva a qual tela. Com `"moldura": "navegador"` usa uma janela de desktop 1440×900 reduzida (telas web); `"global"` liga hrefs do Stitch em todas as telas. Com `--so-moldura` no lugar da pasta, refaz só o `index.html` e preserva as telas já retocadas | `stitch-proto.mjs` |
| `tudo <app.html>` | Tudo acima, para cada tema, em `out/<tema>/` | `proto.mjs` |

```bash
cd scripts/prototipo
node proto.mjs tudo ../../../DeviceHub/docs/prototypes/nfc-lab.html --stories nfc-lab.stories.json
node proto.mjs tudo app.html --themes dusk,folio --out minha-saida
```

`tudo` gera, por tema: `<nome>-<tema>.html`, `-storybook.html`, `-design-system.html` e `prints/`. `--stories` é opcional (sem ele, o storybook usa o modo automático).

**Requisitos:** Node.js 18+. `storybook`, `design-system`, `prints` e `tudo` usam Playwright (`cd scripts && npm install && npx playwright install chromium`). `temas` não precisa de nada.

Arquivos: `themes/` `base/` `adapters/` (temas), `template.html` e `nfc-lab.stories.json` (storybook).

### Design System e Storybook de projeto (sem protótipo)

`storybook` e `design-system` abaixo foram feitos para protótipos no formato do NFC Lab (`.phone`, `.scr`, `.nav`). Para os projetos de `projects/projects-docs/`, que na maioria não têm esse protótipo, use `projeto`: ele lê `<projeto>/design/design.json` (cores, fontes, raios, temas, rótulos de exemplo) e escreve `design-system.html` e `storybook.html` na mesma pasta.

```bash
node proto.mjs projeto ../../projects/projects-docs/cafe        # um projeto
node proto.mjs projeto --todos ../../projects/projects-docs      # todos com design/design.json
```

Os componentes do storybook (button, chip, input, card, list item, navegação, alerta, progresso) são montados a partir dos tokens; não são o código do app. Projeto novo: copie um `design.json` existente, troque os valores pelos da seção "Identidade visual" da DOCUMENTACAO.md e rode o comando. Modo escuro aparece quando `tokens` tem `light` e `dark`.

**Estilo tátil (opcional):** o campo `estilo` do `design.json` troca o visual padrão (borda fina, cantos redondos) por contorno grosso e sombra dura: `{ "contorno": "2px solid var(--line)", "sombraDura": "3px 3px 0 var(--line)", "destaque": "#D6FF3A", "etiqueta": true }`. `destaque` pinta o botão secundário, o chip e a aba ativos; `etiqueta` põe furo de cordão e picote no cartão principal. Sem o campo, nada muda. Hoje só o Tagfit usa.

---

# Temas (themify)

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

### Começo rápido

Abra o terminal **dentro de `scripts/prototipo`** e rode:

```bash
# ver os temas disponíveis
node proto.mjs temas list

# qualquer HTML, em todos os temas
node proto.mjs temas build caminho/da/tela.html --out caminho/da/saida

# só em alguns temas
node proto.mjs temas build caminho/da/tela.html --themes neobrut,dusk --out caminho/da/saida

# qualquer markdown vira página de documentação temática
node proto.mjs temas build caminho/do/guia.md --out caminho/da/saida
```

Se não passar `--out`, a saída vai para `scripts/prototipo/out/`.

> Os layouts prontos `@nfc-lab`, `@design-system` e `@storybook` (pasta `base/`) são atalhos para telas que já vêm no repositório. Para os seus próprios arquivos, use o caminho do arquivo.

#### O HTML precisa de uma coisa

O script troca o tema mexendo nas **variáveis de cor** do HTML. Por isso:

| Seu HTML... | O que fazer |
|---|---|
| usa os tokens do Radiance (`--primary`, `--surface`, `--on-surface`...) | Nada. Roda direto. |
| tem variáveis próprias (`--bg`, `--accent`...) | Criar um [adapter](#adapters) uma vez, dizendo o que cada variável representa. |
| tem cores fixas (`#hex`) soltas sem variável | Só as cores que batem com o Radiance são trocadas. O resto fica como está. |

Markdown (`.md`) não tem essa exigência: o script gera a página inteira.

#### Antes de rodar, três pegadinhas

| Problema | Solução |
|---|---|
| Rodei com `python themify.mjs` e deu `SyntaxError` | É Node, não Python: `node proto.mjs temas ...` |
| No **PowerShell**, `@nfc-lab` dá erro de "uso" | O `@` é especial lá. Coloque entre aspas: `'@nfc-lab'` |
| Os arquivos saíram numa pasta dupla (`neobrut/neobrut/`) | Normal: o script cria uma subpasta por tema dentro do `--out` |

---

### Os temas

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

`node proto.mjs temas list` mostra a lista atual direto do código.

---

### O que dá para gerar

#### 1. Um layout pronto (`@nome`)
A pasta `base/` guarda três telas prontas em Radiance: `@design-system`, `@storybook` e `@nfc-lab`.
```bash
node proto.mjs temas build @design-system --out caminho/da/saida
```
Não depende de nenhum outro arquivo seu.

Para `@storybook` e `@design-system` (ou qualquer build cujo `--name` contenha `storybook` ou `design-system`) com **mais de um tema**, sai também `todos/<nome>-todos.html`: uma página com a barra de temas no topo (Radiance, Dusk, Folio...) que troca entre eles sem sair da página. Também funciona com as setas ← →. Ela carrega os arquivos das pastas irmãs (`../<tema>/`), então mantenha a pasta `todos/` junto das pastas dos temas.

#### 2. Um HTML seu
```bash
node proto.mjs temas build minha-tela.html --name minha-tela --themes dusk,folio
```
O HTML precisa estar em Radiance (usar variáveis como `--primary` e `--surface`). Se ele tem variáveis próprias, veja [Adapters](#adapters).

#### 3. Um markdown vira página de documento
```bash
node proto.mjs temas build guia.md --out caminho/da/saida
```
Gera uma página com topbar, índice lateral (feito dos `##`), tabelas e código.

#### 4. Markdown como livro
Com `--book`, cada `##` vira um capítulo, mostrado um por vez, com botões Anterior/Próximo, setas do teclado e barra de progresso.
```bash
node proto.mjs temas build guia.md --book --out caminho/da/saida
```
Passando uma **pasta** de `.md`, cada arquivo vira um capítulo, na ordem do número no nome (`01-`, `02-`...):
```bash
node proto.mjs temas build ../../guides/flutter --book --name flutter --title "Guias Flutter" --brand "Guias Flutter"
```

---

### Opções do `build`

| Opção | Para quê | Padrão |
|---|---|---|
| `--out <pasta>` | Onde criar as pastas dos temas | `./out` |
| `--name <slug>` | Nome base dos arquivos (`<slug>-<tema>.html`) | nome do arquivo de entrada |
| `--themes a,b` | Gerar só esses temas | todos |
| `--book` | Modo livro/documentação (só para `.md`) | desligado |
| `--title <texto>` | Título da página inicial do livro | nome da pasta |
| `--brand <texto>` | Texto do topo das páginas de `.md` | `Documentação` |
| `--adapter <nome>` | Forçar um adapter de `adapters/` | automático pelo nome do arquivo |
| `--todos` | Gerar `todos/<nome>-todos.html` (seletor de temas) para qualquer nome, não só storybook/design-system | só storybook/design-system |
| `--no-extra` | Não aplicar o CSS extra do tema (`themes/<id>.css`) | aplica |

---

### Criar um tema novo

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

Depois rode `node proto.mjs temas list` para confirmar que apareceu.

> **Dica:** copie um tema parecido e ajuste. O `neobrut` (cores + `.css` com bordas e sombras) é um bom exemplo completo.

---

### Adapters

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

### Estrutura da pasta

```
prototipo/
├─ proto.mjs        ponto de entrada
├─ themify.mjs      o script de temas
├─ base/            layouts prontos em Radiance (@design-system, @storybook, @nfc-lab)
├─ themes/          um .json (e um .css opcional) por tema; _base.json é o Radiance
└─ adapters/        receitas para HTMLs com variáveis próprias
```

### Comando raro: `learn`

```bash
node proto.mjs temas learn --from caminho/da/pasta
```
Reconstrói `themes/` comparando o `radiance/` com cada tema de uma pasta. Serve só para importar temas feitos à mão e **sobrescreve** os arquivos de `themes/`. Na dúvida, não use.

---

---

# Storybook e Design System
Esta pasta tem **duas ferramentas** que leem um app HTML e geram documentação dele:

| Ferramenta | Gera | Comando |
|---|---|---|
| `gen.mjs` | **Storybook** de componentes (preview, HTML, CSS, onde é usado) | `node proto.mjs storybook <app.html> --stories <arquivo.json>` |
| `design-system.mjs` | **Design System** de tokens (cores, tipografia, raios, sombras...) | `node proto.mjs design-system <app.html>` |

As duas usam o app como fonte, então rodando em uma versão tematizada (feita com o tema (`proto.mjs temas`)) o resultado sai no tema.

---

### Storybook (`storybook.mjs`)

Gera um **storybook de componentes** a partir de um app HTML (protótipo mobile no formato do `nfc-lab.html`). Não usa IA: o script abre o app no navegador headless, encontra os componentes pelas classes CSS e monta uma página navegável com cada um.

O storybook usa o **CSS do próprio app**. Então, se você gerar a partir de uma versão em outro tema (feita com o tema (`proto.mjs temas`)), o storybook já sai nesse tema.

#### Primeira vez

Precisa de Node.js. A dependência (Playwright) fica em `scripts/package.json`:

```bash
cd scripts
npm install
npx playwright install chromium   # baixa o navegador (uma vez só)
```

### Como usar

```bash
cd scripts/prototipo
node proto.mjs storybook ../../../DeviceHub/docs/prototypes/nfc-lab.html --stories nfc-lab.stories.json
```

Gera `nfc-lab-storybook.html` ao lado do app. Abra no navegador.

| Opção | Para quê |
|---|---|
| `--stories <arquivo.json>` | Lista curada de componentes (nomes, grupos, descrições). **Recomendado.** |
| `--out <arquivo.html>` | Onde salvar (padrão: ao lado do app, `<nome>-storybook.html`) |
| `--title "Nome"` | Título do storybook (padrão: o do JSON, ou o `<title>` do app) |
| `--draft` | Não gera o storybook; só lista os candidatos a componente em `<nome>.draft.json` |

Para um tema diferente, gere o app naquele tema e aponte para ele:

```bash
node proto.mjs storybook ../../../DeviceHub/docs/prototypes/neobrut/neobrut/nfc-lab-neobrut.html --stories nfc-lab.stories.json
```

### O que aparece no storybook

- **Menu lateral** com os componentes por grupo e as telas, com busca.
- Em cada componente, quatro abas:
  - **preview**: uma amostra de cada variante encontrada no app, isolada num quadro.
  - **html**: o HTML de cada variante.
  - **css**: as regras CSS do componente.
  - **uso**: em quais telas e quantas vezes ele aparece.
- Grupo **Screens**: cada tela completa do app, com status bar e navegação.
- Botões de fundo: App, Branco, Escuro e Xadrez.

### O jeito híbrido: script + curadoria

O script sozinho encontra tudo que tem classe, mas não sabe dar nome nem agrupar. Por isso o fluxo é em duas etapas:

1. **Rascunho automático.** Rode com `--draft`. Sai uma lista de classes com quantas vezes aparecem, onde, e dentro de quem. Sem `--stories`, o script procura `<app>.stories.json` ao lado do app ou nesta pasta. Se não achar, gera no modo automático: classes que aparecem 2 vezes ou mais, **sem as partes** (uma classe que vive dentro de outra, como `hbd` dentro de `hi`, ou que começa com o nome dela, como `flow-card-ico`, aparece na amostra do pai e não vira item). O nome vem da classe em Title Case (`flow-card` → "Flow Card"; classes de até 4 letras ganham o seletor: "Mc (.mc)"). O grupo vem do prefixo comum (4+ letras) ou do tipo de elemento (botões em "Ações", campos em "Formulários"). Abreviações como `mc` ou `sb2` não têm como ser traduzidas sem curadoria.
2. **Curadoria.** Você (ou o Claude) escolhe quais classes são componentes de verdade e dá nome, grupo e descrição, num arquivo `<app>.stories.json`:

```json
{
  "title": "NFC Lab",
  "components": [
    {
      "id": "btn",
      "name": "Button",
      "group": "Ações",
      "selector": ".btn",
      "desc": "Botão principal do app. .bp é o primário, .bo o ghost."
    }
  ]
}
```

| Campo | O que é |
|---|---|
| `id` | Identificador único (aparece na URL: `#btn`) |
| `name` | Nome mostrado no menu |
| `group` | Seção do menu onde o componente fica |
| `selector` | Seletor CSS que encontra o componente no app |
| `desc` | Texto curto sobre o componente (opcional) |

As variantes são descobertas sozinhas: cada combinação diferente de classes no mesmo elemento (`btn bp`, `btn bo`, `badge gr`...) vira uma amostra, até 12 por componente.

O arquivo curado do NFC Lab já existe: `nfc-lab.stories.json`.

### Limites

- Só funciona com apps no formato do protótipo: contêiner `.phone`, telas `.scr` e barra `.nav`.
- Os componentes são capturados como estão na tela. Estados criados por JavaScript depois de um clique (modais abertos, erros) só aparecem se já estiverem no HTML.
- Elementos muito grandes (mais de 6000 caracteres de HTML) são descartados como amostra. Para esses, use a aba de telas.
- Ícones e fontes vêm do Google Fonts, então precisa de internet para o visual ficar completo.
- Não há controles interativos (props), como no Storybook oficial. É um catálogo visual com código.

---

### Design System (`design-system.mjs`)

Gera uma página com os **tokens** do app, lidos das variáveis CSS (`--algo`) do `:root`. Não precisa de arquivo de curadoria.

```bash
cd scripts/prototipo
node proto.mjs design-system ../../../DeviceHub/docs/prototypes/nfc-lab.html
```

Salva `nfc-lab-design-system.html` ao lado do app. Opções: `--out <arquivo.html>` e `--title "Nome"`.

| Seção | O que mostra |
|---|---|
| **Cores** | cada token de cor com o valor final, agrupado por papel (superfícies e texto, primária, secundária, terciária, erro, status, outras). Tokens `on-x` aparecem como texto sobre o `x` correspondente |
| **Gradientes** | tokens que são gradiente |
| **Tipografia** | as famílias declaradas e a **escala que o app realmente usa** (tamanho, peso, fonte e quantas vezes aparece), sem contar fontes de ícone |
| **Raios** | arredondamentos |
| **Espaçamento** | escala de espaços e margens, quando existe como token |
| **Sombras e elevação** | níveis de sombra |
| **Outros tokens** | o que sobrou do `:root` |

Seções sem nenhum token (por exemplo, espaçamento num app que não define esses tokens) não aparecem.

**Limites**
- Só enxerga variáveis declaradas em `:root` ou `html`. Cores fixas (`#hex`) soltas no CSS não entram.
- O agrupamento de cores segue nomes no estilo Material/Radiance (`primary`, `surface`, `on-surface`...). Variáveis com outros nomes caem em "Outras cores".
- Se o app tem uma variável que o tema não troca (por exemplo, um `--bg` próprio), o valor mostrado é o do app, não o do tema.

---

# Prints das telas
Tira print de **cada tela** de um protótipo HTML, sem IA: abre a página num navegador headless (Playwright), navega tela por tela e salva um PNG de cada uma.

#### Primeira vez

Precisa de Node.js. A dependência (Playwright) fica em `scripts/package.json`, uma pasta acima:

```bash
cd scripts
npm install
npx playwright install chromium   # baixa o navegador (uma vez só)
```

### Como usar

```bash
cd scripts/prototipo
node proto.mjs prints                                    # usa o nfc-lab.html padrão
node proto.mjs prints caminho/do/app.html                # outro HTML
node proto.mjs prints caminho/do/app.html minha-pasta    # escolhe a pasta de saída
node proto.mjs prints caminho/do/app.html --theme=dusk   # troca o tema antes do print
```

Os PNGs saem em ``out/` da pasta de saída informada`, numerados na ordem das telas:

```
out/01-home.png
out/02-nfc.png
out/09-printer.png
...
```

### O que ele faz, dependendo do HTML

| Se o HTML tem... | Resultado |
|---|---|
| telas `.scr`, a função `nav()` e o contêiner `.phone` (como o `nfc-lab.html`) | **um print por tela**, só da área do celular (375×812, escala 2x) |
| qualquer outra estrutura | **um único print** da página inteira, com rolagem completa |

### Limites

- O print é só da área **visível** do celular. Telas longas, como a Home, saem cortadas embaixo pela barra de navegação.
- Não captura estados que dependem de clique, como modais, erros ou BLE ligado/desligado. A página tem funções para simular isso (`simNfcOff()`, `simError()`...), e dá para acrescentar uma lista de estados por tela ao script.
- `--theme=` chama `NFCTheme.set(...)` da página (não testado). Só funciona em HTMLs que tenham esse objeto.
- Um HTML com outro tipo de navegação (abas por `data-tab`, rotas por hash) precisa de uma lista de ações própria para o script.

### Dica: prints de todos os temas

Gere o app em todos os temas com o `proto.mjs temas` e rode o script em cada um:

```bash
node proto.mjs prints ../../../DeviceHub/docs/prototypes/neobrut/neobrut/nfc-lab-neobrut.html out/neobrut
```
