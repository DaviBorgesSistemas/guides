# book-pdf

Motor único que gera o PDF de um livro a partir de `guides/<tema>/*.md` (markdown-it → HTML editorial → Chrome headless, sumário com nº de página em 2 passadas).

```bash
cd scripts/book-pdf && npm install
node build.mjs flutter          # Flutter Profissional
node build.mjs docker           # Docker do Zero à Infra
node build.mjs backend          # Backend e Segurança
node build.mjs ia-local         # IA na Prática (do LLM ao agente)
node build.mjs roadmaps         # Roadmaps de Carreira Dev
node build.mjs impressao-3d     # Impressão 3D Total
node build.mjs all              # todos os livros + resumo (páginas, tamanho, tempo); exit 1 se algum falhar
node build.mjs all flutter docker   # só alguns
# PDFs em out/pdf/ (HTML intermediário em out/<livro>/book.html)

node build.mjs flutter --html   # HTML único e autônomo (imagens embutidas) em out/html/, abre em qualquer navegador; sem Chrome nem pdftotext
node build.mjs flutter --epub   # EPUB 3 em out/epub/ (sem Chrome; funciona também com `all --epub`)
```

O EPUB usa o mesmo conteúdo e links internos do PDF, com um capítulo por arquivo, imagens embutidas e sumário de navegação. Tem capa simples em texto e estilo próprio para leitores (sem os SVGs da capa e das partes).

## Novo livro

Crie `livros/<nome>.mjs` (copie `flutter.mjs`) e ajuste:

| Campo | O que é |
| --- | --- |
| `root`, `pdf` | pasta dos `.md` (relativa à raiz do repo) e nome do PDF |
| `title`, `running`, `eyebrow`, `subtitle`, `foot` | capa e cabeçalho das páginas |
| `colophon` | HTML da página "Sobre este livro" |
| `palette` | cores (navy, accent, tip, link, codeBg…); devem lembrar o tema do livro |
| `cover()` / `motif(key)` | SVG da capa e da página de cada parte, ligados ao assunto |
| `parts` | `{ key, num, title, desc, files: [[arquivo.md, 'Capítulo N']] }` |

Requer Chrome (`CHROME_PATH` para outro caminho) e, para numerar o sumário, `pdftotext` (Git for Windows já traz).

## Conferência de qualidade (`qa/`)

Rode a partir de `scripts/book-pdf/`, depois de gerar o livro.

| Script | Para quê | Uso |
| --- | --- | --- |
| `qa/overflow.mjs` | Lista tabelas, blocos de código, imagens e citações mais largos que a página (usa o `out/<livro>/book.html`) | `node qa/overflow.mjs flutter` |
| `qa/render.mjs` | Salva páginas do PDF como PNG em `out/prev/` para conferir o visual (pdfjs-dist) | `node qa/render.mjs out/pdf/<livro>.pdf 1 12 40` |
| `qa/find.mjs` | Em que páginas do PDF aparece cada texto (pdfjs-dist) | `node qa/find.mjs out/pdf/<livro>.pdf "Docker Hub"` |

Para links quebrados, âncoras e imagens órfãs nos `.md` de origem, use [`check-guides`](../check-guides/README.md).
