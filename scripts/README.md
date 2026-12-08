# scripts

## Gateway: um comando para tudo

```bash
cd scripts
node gtw                                # lista as ferramentas (e pergunta qual rodar, se for terminal)
node gtw check                          # roda uma ferramenta sem entrar na pasta dela
node gtw livros all
node gtw <ferramenta> --help-gateway    # exemplos da ferramenta
# da raiz do repo: node scripts/gtw <ferramenta>
```

| Ferramenta | Roda | Pasta |
|---|---|---|
| `check` | valida os `.md` | `check-guides/` |
| `projetos` | confere a documentação dos projetos | `check-projetos/` |
| `livros` | PDFs (`livros all`, `livros flutter`) | `book-pdf/` |
| `proto` | temas, storybook, design-system, projeto, prints, tudo | `prototipo/` |
| `plataforma` | site navegável de `projects/projects-docs` (docs, protótipos, assets, design) | `plataforma/` |
| `analise` | análise arquitetural | `analise-arquitetural/` |
| `imagens` | Pinterest/DeviantArt | `image-downloader/` |
| `duplicadas` | acha/move imagens duplicadas | `achar-duplicadas/` |
| `placeholder` | imagens aleatórias | `genImages/` |
| `massa` | massa de teste: txt, csv, pdf, xlsx, docx, jpg, png | `gerar-massa/` |
| `marca` / `limpar` | `watermark.js` / `clean-ai-traces.js` | `watermark-tool/` |

`check`, `projetos`, `analise`, `imagens`, `duplicadas`, `placeholder`, `massa`, `marca` e `limpar` rodam na **pasta onde você chamou** (caminhos relativos funcionam, e `marca` age no projeto atual). `livros` e `proto` rodam dentro da pasta da ferramenta. Para ferramenta nova, acrescente uma entrada em `TOOLS` no topo de `gtw`.

## Ferramentas

Ferramentas de apoio do repositório. Cada pasta tem o seu `README.md`; o `gtw` roda todas a partir daqui. com uso, opções e problemas comuns.

| Pasta | Para quê | Linguagem | Precisa de |
|---|---|---|---|
| [`check-projetos/`](check-projetos/README.md) | Confere a documentação dos projetos contra `projects/PADRAO.md` | Node.js | só Node.js |
| [`book-pdf/`](book-pdf/README.md) | Gera os livros em PDF a partir de `guides/` e `roadmaps/` | Node.js | `npm install` na pasta, Chrome |
| [`image-downloader/`](image-downloader/README.md) | Baixa imagens do Pinterest e do DeviantArt (busca, galeria, feed) | Node.js | Playwright para Pinterest e feed |
| [`achar-duplicadas/`](achar-duplicadas/README.md) | Acha imagens duplicadas (idênticas e parecidas) numa pasta e move para `_duplicadas` | Node.js | só Node.js; `sharp` para parecidas |
| [`genImages/`](genImages/README.md) | Baixa imagens aleatórias de placeholder (picsum.photos) | Node.js | só Node.js 18+ |
| [`gerar-massa/`](gerar-massa/README.md) | Gera massa de teste (dados falsos pt-BR) em txt, csv, pdf, xlsx, docx, jpg e png | Node.js | só Node.js 18+ |
| [`plataforma/`](plataforma/README.md) | Site estático de `projects/projects-docs`: documentação em html, protótipos, assets e design de cada projeto (`gtw plataforma`) | Node.js | `marked` (`npm install`) |
| [`prototipo/`](prototipo/README.md) | Protótipos HTML: temas (themify), storybook, design system e prints de tela, num `proto.mjs` só (`gtw proto`) | Node.js | só Node.js; Playwright para storybook/prints |
| [`analise-arquitetural/`](analise-arquitetural/README.md) | Roda a análise arquitetural de um projeto com o Claude Code | Node.js | Node.js 18+, Claude Code logado (**gasta créditos**) |
| [`check-guides/`](check-guides/README.md) | Valida os `.md`: links, âncoras, imagens órfãs, numeração, README raiz | Node.js | só Node.js |
| [`watermark-tool/`](watermark-tool/README.md) | Marca d'água de autoria em código e limpeza de rastros de IA | Node.js | só Node.js |

## Dependências compartilhadas

`prototipo/` (storybook, design-system, prints) e `image-downloader/` (Pinterest e feed do DeviantArt) usam o Playwright declarado em `scripts/package.json`:

```bash
cd scripts
npm install
npx playwright install chromium   # baixa o navegador (uma vez só)
```

As demais ferramentas Node.js não têm dependências, exceto `book-pdf/`, que tem o próprio `package.json` (`cd book-pdf && npm install`). Todas as ferramentas são em Node.js: não é preciso ter Python instalado.

## Atalhos (de dentro de `scripts/`)

```bash
node gtw check                          # valida os .md (links, órfãs, README)
node gtw livros all                     # gera todos os livros em PDF
node gtw proto tudo app.html            # temas + storybook + design system + prints
```

## Relações entre as ferramentas

- Em `prototipo/`, `proto.mjs tudo` encadeia temas → storybook → design system → prints.
- `analise-arquitetural` usa o prompt `prompts/PROMPT_ANALISE_ARQUITETURAL.md`.
- `book-pdf` lê os guias em `guides/` e `roadmaps/`.
