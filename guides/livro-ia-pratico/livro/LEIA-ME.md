# Livro: IA Prática, mãos à obra (edição completa)

- `capitulos/`  → os 21 arquivos finais `NN-nome.md` (00 a 20; o 19 e o 20 são os Apêndices A e B). **É isto que vai para o script de diagramação.**
- `fonte/`      → os mesmos capítulos, com marcadores `@@arquivo@@` no lugar do código.
- `lab/`        → o código do livro, testado (94 testes, sem precisar de modelo).
- `build.py`    → regenera `capitulos/` a partir de `fonte/` + `lab/`. Rode `python3 build.py`
                  sempre que mudar o código ou o texto-fonte.

Validar o código: `cd lab && python3 -m unittest`

Observações para quem for diagramar:
- Cada bloco de código de arquivo começa com um comentário `# nome_do_arquivo.py`.
- Há tabelas markdown, blocos `text`, `bash`, `python`, `json` e listas de tarefa `- [ ]`.
- Os capítulos começam com `# Capítulo N: Título` (o 00 começa com `# Como usar este livro`; os apêndices começam com `# Apêndice A:` e `# Apêndice B:`).
