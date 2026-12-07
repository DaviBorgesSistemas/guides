# ADR 0003 — Lixeira própria em pasta oculta

**Status:** Aceita · 2026-12-04 (atualizada em 2026-12-07)

## Contexto

O app apaga arquivos do usuário e precisa permitir desfazer, de forma igual para qualquer arquivo.

## Decisão

- Itens apagados vão para `/storage/emulated/0/.FolioTrash`, com um índice do caminho de origem.
- A opção "Mover para a Lixeira" (ligada por padrão) controla o comportamento.
- O índice é gravado de forma atômica, com cópia `.bak`; arquivos sem registro voltam à lista.
- Itens com mais de 30 dias são apagados ao abrir o app.
- O Cofre reaproveita a mesma implementação com outra pasta.

## Consequências

- Restauração simples, sem depender de API do sistema.
- A pasta é visível a apps com acesso total ([R-04](../DEBITOS-E-RISCOS.md)) e permanece após desinstalar.
- O Cofre depende da classe concreta da Lixeira ([R-13](../DEBITOS-E-RISCOS.md)).
