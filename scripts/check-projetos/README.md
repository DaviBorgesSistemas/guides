# check-projetos

Confere as pastas de projeto contra o [padrão de documentação](../../projects/PADRAO.md): nomes de arquivo, ficha com estado, documentos exigidos por estado e campos `{{...}}` esquecidos. Só lê, não altera nada.

```bash
node scripts/gtw projetos                              # fila, _pausados e projects-docs
node scripts/gtw projetos projects/fila/evolift        # uma pasta
node scripts/gtw projetos --strict                     # sai com código 1 se houver pendência
```

Cada argumento é uma pasta de projeto; só os arquivos do primeiro nível são conferidos.
