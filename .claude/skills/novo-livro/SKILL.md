---
name: novo-livro
description: Cria o esqueleto de um novo livro (PDF) a partir dos guias deste repo — definição de livro em scripts/book-pdf/livros/<nome>.mjs com paleta, capa e motivos de parte ligados ao assunto — e valida com check-guides e build. Use quando o usuário pedir "novo livro", "gerar livro de X" ou "transformar estes guias em livro".
disable-model-invocation: true
---

# Novo Livro

Pipeline: `guides/<tema>/*.md` → `scripts/book-pdf/livros/<nome>.mjs` → `node build.mjs <nome>` → `scripts/book-pdf/out/pdf/`. Documentação completa em `scripts/book-pdf/README.md` (leia antes de começar).

## Regra de identidade visual (obrigatória)

Paleta, ícones, capa e SVG de cada parte precisam **remeter ao assunto do livro e da parte** — não decoração genérica. Ex.: Docker → azul e contêineres; Flutter → azul/ciano e widgets; IA prática → roxo e rede neural/agente/cofre/escudo.

## Passos

1. **Definir o livro** com o usuário se faltar: tema, pasta dos `.md` de origem, público, título/subtítulo. Leia os capítulos para entender as partes naturais.
2. **Escolher a identidade**: 1 cor-base do tema + variações (`navy`, `accent`, `tip`, `link`, `codeBg`…) e 1 motivo visual por parte (`motif`), mais um SVG de capa. Explique a escolha em uma linha por parte.
3. **Criar `scripts/book-pdf/livros/<nome>.mjs`** copiando o livro mais próximo (`livro-ia-pratico.mjs` é o mais recente; `flutter.mjs` o mais completo) e ajustando `root`, `pdf`, textos de capa, `colophon`, `palette`, `cover()`, `motif()` e `parts` (arquivo → rótulo de capítulo). Reutilize helpers de `_comum.mjs`.
4. **Validar a fonte**: `node scripts/check-guides/check-guides.mjs guides/<tema>` — corrija links, âncoras, imagens órfãs e cercas de código quebrados antes de gerar.
5. **Gerar**: `cd scripts/book-pdf && node build.mjs <nome>` (requer Chrome; `--html`/`--epub` não exigem). Se falhar por dependência ausente, avise o usuário em vez de instalar por conta própria.
6. **Conferir qualidade**: `node qa/overflow.mjs <nome>`, e `node qa/render.mjs out/pdf/<arquivo>.pdf 1 <páginas>` para olhar capa, uma página de parte e uma de código.
7. **Registrar**: o `README.md` raiz tem uma árvore que o `check-guides` confere; mantenha-a atualizada e o `scripts/book-pdf/README.md` com a linha do novo livro.

## Não faça

- Não commite nem publique o PDF sem o usuário pedir.
- Não altere o conteúdo dos capítulos além de corrigir problemas achados pelo `check-guides` — mudança editorial é decisão do autor.
