> Gerado por `/avaliar-projeto` em 2026-10-26.

# guides

## Stack
Repositório de documentação (Markdown/HTML), sem stack de aplicação na raiz. Tooling em `scripts/` (~2,8k linhas): Node.js ESM (`.mjs`/`.js`) e um script Python. `scripts/package.json` traz Playwright; `book-pdf` tem `package.json` próprio (markdown-it + Chrome headless).

## Estrutura
- `guides/` (~31k linhas): flutter (18 caps + flame + monorepo), backend (golang, nodejs, php), docker (01-10 + 12factor), barramento/wso2, ia, impressao-3d.
- `roadmaps/` (5), `prompts/` (2 prompts de análise arquitetural), `projects/` (18 pastas de docs/protótipos + `ORDEM-PROJETOS.md`, `TEMPLATE.md`), `.claude/` (agents, skills, estilo-referencia, projetos).
- `scripts/`: book-pdf (+ `livros/*.mjs`: backend, docker, flutter, ia-local, impressao-3d, roadmaps; `qa/`: overflow, render, find), analise-arquitetural, genImages, image-downloader, prototipo (themify + storybook + design-system + prints, via `proto.mjs`), check-guides, watermark-tool.

## Convenções observadas
- Capítulos `NN-nome.md`; sem linter/formatter; cada script tem README próprio e há `scripts/README.md` como índice.
- Ferramentas sem dependências, salvo Playwright e book-pdf.

## Documentação existente
README.md raiz (índice), READMEs por script. Sem CLAUDE.md na raiz. Agents: dev-senior-backend/frontend. Skills: avaliar-projeto, gerar-prompt-stitch.

## Lacunas/divergências
- Avaliação anterior citava `scripts/impressao-3d-pdf/` — foi substituído por `scripts/book-pdf/` (6 livros).
- Working tree com muitas mudanças não commitadas (scripts novos, `uiux_web/*`, `PENDENCIAS.md` e pinterest apagados).
- Docker: arquivos numerados 01-10 mais `12factor.md` (não há buraco de numeração real).
- Sem testes/CI para os scripts; `qa/` mistura Python e Node.

## Ideias de script (levantadas na avaliação)
1. `check-guides`: valida todos os `.md` (links internos, imagens órfãs, blocos de código sem linguagem, numeração com buracos como docker/11, títulos duplicados) — generalizar `qa/linkcheck.mjs`.
2. `sync-readme`: gera a árvore do README.md raiz a partir do disco (a árvore já ficou desatualizada uma vez).
3. `new-chapter`: scaffold de capítulo/guia (próximo número, template, registro no livro e no README).
4. `book-all`: build de todos os livros + QA em um comando, com resumo (páginas, tamanho, erros) e modo `--watch`.
5. `epub`/`site`: reaproveitar o pipeline do book-pdf para EPUB ou site estático (mkdocs-like) dos guias.
6. `stale-guides`: detecta versões/comandos desatualizados (Flutter, Go, Node, Docker) e lista `TODO`/`PENDENCIAS` espalhados.
7. `code-blocks-test`: extrai e valida trechos (JSON, YAML, Dockerfile, shell) dos guias.
8. `search`: índice local (ripgrep + tags) para consultar o acervo por tema, com saída em Markdown.
9. `projects-status`: lê `projects/*` e `ORDEM-PROJETOS.md` e gera painel de progresso (docs presentes vs. TEMPLATE.md).
10. `img-optimize`: comprime/converte imagens do repo (`.claude/estilo-referencia`, `apendice-slicers/img`) e acusa arquivos grandes.
11. `repo-clean`: relatório de arquivos pesados/não rastreados (ex.: `uiux_web`) antes de commit.
12. Integração: `analise-arquitetural` + `projects/` para gerar docs padronizados por projeto automaticamente.

## Implementado
- `scripts/gtw` (`node gtw <ferramenta>`): gateway que lista e roda todas as ferramentas sem entrar nas pastas.
- `check-guides` (links, órfãs, numeração, README raiz; `--pedantic`, `--strict`).
- `book-pdf`: `node build.mjs all` gera todos os livros com resumo.
- `prototipo/proto.mjs`: unificou themify, storybook e screenshots; `tudo` encadeia tudo por tema.
