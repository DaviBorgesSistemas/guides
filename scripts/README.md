# scripts

Ferramentas de apoio do repositório. Cada pasta tem o seu `README.md` com uso, opções e problemas comuns.

| Pasta | Para quê | Linguagem | Precisa de |
|---|---|---|---|
| [`book-pdf/`](book-pdf/README.md) | Gera os livros em PDF a partir de `guides/` e `roadmaps/` | Node.js | `npm install` na pasta, Chrome |
| [`image-downloader/`](image-downloader/README.md) | Baixa imagens do Pinterest e do DeviantArt (busca, galeria, feed) | Python | `pip install requests`; Playwright para Pinterest e feed |
| [`genImages/`](genImages/README.md) | Baixa imagens aleatórias de placeholder (picsum.photos) | Node.js | só Node.js 18+ |
| [`prototipo/`](prototipo/README.md) | Protótipos HTML: temas (themify), storybook, design system e prints de tela, num `proto.mjs` só | Node.js | só Node.js; Playwright para storybook/prints |
| [`analise-arquitetural/`](analise-arquitetural/README.md) | Roda a análise arquitetural de um projeto com o Claude Code | Node.js | Node.js 18+, Claude Code logado (**gasta créditos**) |
| [`check-guides/`](check-guides/README.md) | Valida os `.md`: links, âncoras, imagens órfãs, numeração, cercas de código | Node.js | só Node.js |
| [`watermark-tool/`](watermark-tool/README.md) | Marca d'água de autoria em código e limpeza de rastros de IA | Node.js | só Node.js |

## Dependências compartilhadas

`prototipo/` (storybook, design-system, prints) usa o Playwright declarado em `scripts/package.json`:

```bash
cd scripts
npm install
npx playwright install chromium   # baixa o navegador (uma vez só)
```

As demais ferramentas Node.js não têm dependências, exceto `book-pdf/`, que tem o próprio `package.json` (`cd book-pdf && npm install`). O `image-downloader/` é em Python e tem as suas dependências no próprio README.

## Atalhos

```bash
node scripts/check-guides/check-guides.mjs                  # valida os .md (links, órfãs, README)
cd scripts/book-pdf && node build.mjs all                   # gera todos os livros em PDF
cd scripts/prototipo && node proto.mjs tudo app.html        # temas + storybook + design system + prints
```

## Relações entre as ferramentas

- Em `prototipo/`, `proto.mjs tudo` encadeia temas → storybook → design system → prints.
- `analise-arquitetural` usa o prompt `prompts/PROMPT_ANALISE_ARQUITETURAL.md`.
- `book-pdf` lê os guias em `guides/` e `roadmaps/`.
