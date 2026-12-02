---
name: conferir-repo
description: Roda a validação dos .md do repositório (scripts/check-guides) e transforma a saída em um plano de ação, separando erro real de artefato de build ou fonte de livro. Use quando o usuário pedir para "conferir", "validar" ou "checar" os guias, links, README ou antes de gerar PDF.
allowed-tools: Read, Glob, Grep, Bash(node scripts/gtw check:*), Bash(node scripts/check-guides/check-guides.mjs:*), Bash(git status:*)
---

# Conferir repo

## Passos

1. Rode `node scripts/gtw check` (ou com uma pasta: `node scripts/gtw check guides/flutter`). Argumento do usuário, se houver, vira a pasta. Use `--pedantic` só se pedirem estilo.
2. **Classifique cada problema** (checagens: `links`, `orphans`, `gaps`, `fences`, `readme`, `h1`):
   - **Real**: link/âncora quebrado, cerca de código aberta, buraco de numeração, arquivo editorial que falta na árvore do `README.md` raiz.
   - **Provável artefato**: arquivos de insumo de build ou de laboratório (ex.: `livro/fonte/`, `livro/lab/`, `out/`, `vault-*`) acusados em `readme` ou `orphans`. Confirme olhando como o livro correspondente em `scripts/book-pdf/livros/*.mjs` usa a pasta (`root`, `parts`) antes de afirmar.
3. **Agrupe por causa**, não por arquivo: 39 avisos de uma mesma pasta são um item ("pasta X fora da árvore do README"), com a contagem.
4. **Proponha a ação** por grupo: corrigir link, atualizar a árvore do README, ou ajustar o `check-guides` para ignorar a pasta (aponte onde fica essa lista no script, lendo-o). Aplique correções **só se o usuário pedir**; esta skill diagnostica.
5. **Relate**: total, quantos reais vs. artefato, e o plano por grupo. Se `git status` mostrar muitas mudanças pendentes, avise que parte dos avisos pode ser de trabalho em andamento.

Não gere PDF nem rode `npm install`.
