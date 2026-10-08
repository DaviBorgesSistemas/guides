# storybook

Esta pasta tem **duas ferramentas** que leem um app HTML e geram documentação dele:

| Ferramenta | Gera | Comando |
|---|---|---|
| `gen.mjs` | **Storybook** de componentes (preview, HTML, CSS, onde é usado) | `node gen.mjs <app.html> --stories <arquivo.json>` |
| `design-system.mjs` | **Design System** de tokens (cores, tipografia, raios, sombras...) | `node design-system.mjs <app.html>` |

As duas usam o app como fonte, então rodando em uma versão tematizada (feita com o [themify](../themify/README.md)) o resultado sai no tema.

---

## Storybook (`gen.mjs`)

Gera um **storybook de componentes** a partir de um app HTML (protótipo mobile no formato do `nfc-lab.html`). Não usa IA: o script abre o app no navegador headless, encontra os componentes pelas classes CSS e monta uma página navegável com cada um.

O storybook usa o **CSS do próprio app**. Então, se você gerar a partir de uma versão em outro tema (feita com o [themify](../themify/README.md)), o storybook já sai nesse tema.

## Primeira vez

Precisa de Node.js. A dependência (Playwright) fica em `scripts/package.json`:

```bash
cd scripts
npm install
npx playwright install chromium   # baixa o navegador (uma vez só)
```

## Como usar

```bash
cd scripts/storybook
node gen.mjs ../../projects/nfc/prototypes/nfc-lab.html --stories nfc-lab.stories.json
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
node gen.mjs ../../projects/nfc/prototypes/neobrut/neobrut/nfc-lab-neobrut.html --stories nfc-lab.stories.json
```

## O que aparece no storybook

- **Menu lateral** com os componentes por grupo e as telas, com busca.
- Em cada componente, quatro abas:
  - **preview**: uma amostra de cada variante encontrada no app, isolada num quadro.
  - **html**: o HTML de cada variante.
  - **css**: as regras CSS do componente.
  - **uso**: em quais telas e quantas vezes ele aparece.
- Grupo **Screens**: cada tela completa do app, com status bar e navegação.
- Botões de fundo: App, Branco, Escuro e Xadrez.

## O jeito híbrido: script + curadoria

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

## Limites

- Só funciona com apps no formato do protótipo: contêiner `.phone`, telas `.scr` e barra `.nav`.
- Os componentes são capturados como estão na tela. Estados criados por JavaScript depois de um clique (modais abertos, erros) só aparecem se já estiverem no HTML.
- Elementos muito grandes (mais de 6000 caracteres de HTML) são descartados como amostra. Para esses, use a aba de telas.
- Ícones e fontes vêm do Google Fonts, então precisa de internet para o visual ficar completo.
- Não há controles interativos (props), como no Storybook oficial. É um catálogo visual com código.

---

## Design System (`design-system.mjs`)

Gera uma página com os **tokens** do app, lidos das variáveis CSS (`--algo`) do `:root`. Não precisa de arquivo de curadoria.

```bash
cd scripts/storybook
node design-system.mjs ../../projects/nfc/prototypes/nfc-lab.html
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

## Arquivos

```
storybook/
├─ gen.mjs                gerador do storybook
├─ design-system.mjs      gerador do design system
├─ template.html          o visual do storybook (menu, abas, quadros)
├─ nfc-lab.stories.json   a lista curada de componentes do NFC Lab
└─ out/                   saídas de teste (ignorado pelo git)
```
