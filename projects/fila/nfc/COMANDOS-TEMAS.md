# Comandos: temas do NFC Lab

Todos rodam **da raiz do repo**. Os caminhos com `../../` existem porque o `gtw proto` executa dentro de `scripts/prototipo/`.

## Gerar tudo

```bash
# 1. nfc-lab.html com todos os temas embutidos + tela de Configurações -> prototypes/todos/nfc-lab.html
node projects/fila/nfc/tools/build-todos.mjs

# 2. App: uma pasta por tema -> <tema>/nfc-lab-<tema>.html
node scripts/gtw proto temas build ../../projects/fila/nfc/prototypes/nfc-lab.html --out ../../projects/fila/nfc/prototypes

# 3. Design System: <tema>/nfc-lab-design-system-<tema>.html + todos/nfc-lab-design-system-todos.html
node scripts/gtw proto temas build ../../projects/fila/nfc/prototypes/nfc-lab-design-system.html --out ../../projects/fila/nfc/prototypes

# 4. Storybook: <tema>/nfc-lab-storybook-<tema>.html + todos/nfc-lab-storybook-todos.html
node scripts/gtw proto temas build ../../projects/fila/nfc/prototypes/nfc-lab-storybook.html --out ../../projects/fila/nfc/prototypes
```

- Só o passo 1 gera a tela de Configurações. Ele lê o `nfc-lab.html` base e grava em `todos/nfc-lab.html`.
- Os passos 3 e 4 geram a página `todos/` com a barra de temas. Ela carrega `../<tema>/`, então `todos/` precisa ficar junto das pastas de tema.
- Se mudar o `nfc-lab.html` base, rode de novo os passos 1 e 2.

## Publicar (Firebase Hosting)

Site `prototype-9f679` → https://prototype-9f679.web.app. Config em `projects/fila/nfc/firebase.json` (publica `prototypes/`, ignora os `.html` da raiz e os `.md`).

```bash
cd projects/nfc && firebase deploy --only hosting
```

- `/` redireciona para `/todos/nfc-lab.html`; `/nfc-lab/storybook` e `/nfc-lab/design-system` são rewrites para as páginas `todos`.
- O deploy **substitui o site inteiro**. Gere os passos 1 a 4 antes, e mantenha `todos/` junto das pastas de tema (a página `todos` carrega `../<tema>/`).
- Para testar sem mexer no site no ar: `firebase hosting:channel:deploy teste`.

## Variações

```bash
# só alguns temas (vale para o build-todos e para o temas build)
node projects/fila/nfc/tools/build-todos.mjs --themes dusk,folio
node scripts/gtw proto temas build ../../projects/fila/nfc/prototypes/nfc-lab.html --themes dusk,folio --out ../../projects/fila/nfc/prototypes

# lista os temas disponíveis
node scripts/gtw proto temas list

# importa um tema feito à mão (ver README do prototipo)
node scripts/gtw proto temas learn ...

# storybook + design system + prints de cada tema, a partir do app (usa Playwright, demora mais)
node scripts/gtw proto tudo ../../projects/fila/nfc/prototypes/nfc-lab.html --out ../../projects/fila/nfc/prototypes
node scripts/gtw proto tudo ../../projects/fila/nfc/prototypes/nfc-lab.html --themes dusk,folio --stories ../../projects/fila/nfc/prototypes/nfc-lab.stories.json --out ../../projects/fila/nfc/prototypes

# peças soltas
node scripts/gtw proto storybook ../../projects/fila/nfc/prototypes/nfc-lab.html --stories nfc-lab.stories.json
node scripts/gtw proto design-system ../../projects/fila/nfc/prototypes/nfc-lab.html
node scripts/gtw proto prints ../../projects/fila/nfc/prototypes/nfc-lab.html
```

Requisitos: Node 18+. `storybook`, `design-system`, `prints` e `tudo` precisam do Playwright (`cd scripts && npm install && npx playwright install chromium`). `temas` e `build-todos` não precisam.

## Onde ajustar os temas

| O que mudar | Arquivo |
| --- | --- |
| Cores e variáveis de um tema | `scripts/prototipo/themes/<tema>.json` |
| CSS extra do tema (bordas, sombras, formas) | `scripts/prototipo/themes/<tema>.css` |
| Base comum a todos os temas | `scripts/prototipo/themes/_base.json` |
| O que cada variável do app representa (usado pelo `build-todos`) | `projects/fila/nfc/tools/nfc-lab.adapter.json` |
| Tela de Configurações | `projects/fila/nfc/tools/settings.html`, `settings.css`, `settings.js` |
| Nomes e agrupamento dos componentes do storybook | `scripts/prototipo/nfc-lab.stories.json` |

Mais detalhes: [scripts/prototipo/README.md](../../../scripts/prototipo/README.md).
