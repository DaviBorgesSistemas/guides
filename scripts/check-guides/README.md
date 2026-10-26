# check-guides

Valida os `.md` do repositório (`guides/`, `roadmaps/`, `prompts/` por padrão). Só Node.js, sem dependências.

```bash
node scripts/check-guides/check-guides.mjs                  # tudo que é erro de verdade
node scripts/check-guides/check-guides.mjs guides/flutter   # só uma pasta
node scripts/check-guides/check-guides.mjs --only=links     # só um tipo de checagem
node scripts/check-guides/check-guides.mjs --pedantic       # inclui estilo (ver abaixo)
node scripts/check-guides/check-guides.mjs --strict         # exit 1 se houver problema (CI)
```

| Checagem | O que acusa |
| --- | --- |
| `links` | link relativo para arquivo ou âncora `#título` que não existe |
| `orphans` | imagem que nenhum `.md` referencia |
| `gaps` | buraco na numeração `NN-` dentro de uma pasta |
| `fences` | cerca de código nunca fechada (com `--pedantic`, também bloco sem linguagem) |
| `readme` | arquivo de `guides/`, `roadmaps/` ou `prompts/` que falta na árvore do `README.md` raiz, ou nome da árvore sem arquivo |
| `h1` | só com `--pedantic`: arquivo sem exatamente um H1 |

Código dentro de cercas é ignorado nas checagens de links e títulos.
