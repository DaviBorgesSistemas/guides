---
name: resumo-diario
description: Use quando o usuário pedir um resumo do dia ou da semana a partir das notas do diário.
---
# Resumo diário

1. Use list_notes na pasta `diario` para ver as datas disponíveis.
2. Leia com read_note apenas as notas do período pedido.
3. Escreva o resumo neste formato, em português:
   - **Fatos**: o que aconteceu, em até 5 itens.
   - **Pendências**: tarefas ou lembretes encontrados (cite a nota de origem).
   - **Ligações**: wikilinks `[[...]]` mencionados que merecem atenção.
4. Não invente nada que não esteja nas notas. Se o período não tiver notas, diga isso.
5. Só grave o resumo em `resumos/AAAA-MM-DD.md` se o usuário pedir.
