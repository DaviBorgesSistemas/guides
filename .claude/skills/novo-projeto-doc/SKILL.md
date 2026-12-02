---
name: novo-projeto-doc
description: Cria a documentação de um novo projeto de app a partir de projects/TEMPLATE.md (entrevista as variáveis, cria a pasta em projects/fila/ e registra em ORDEM-PROJETOS.md). Use quando o usuário pedir "novo projeto", "documentar o app X" ou "preencher o template".
disable-model-invocation: true
---

# Novo projeto (documentação)

## Passos

1. **Ler** `projects/TEMPLATE.md` inteiro (variáveis `{{...}}` e tabela de exemplo) e `projects/ORDEM-PROJETOS.md` (regras de triagem e formato da tabela). Olhe uma pasta existente em `projects/fila/` como exemplo de resultado.
2. **Entrevistar o essencial**, no máximo 4 perguntas por rodada, só o que não der para inferir do pedido: nome e descrição em uma frase, front-end, back-end, banco, autenticação, e se há tempo real, cache, mídia ou integrações. Para cada tecnologia escolhida, peça (ou proponha, para o usuário aprovar) as alternativas descartadas que o template compara. **Não invente decisões técnicas**: o que o usuário não definiu, pergunte ou marque como "a definir".
3. **Criar a pasta** `projects/fila/<nome-em-kebab-case>/` e gravar o documento preenchido, sem deixar nenhum `{{...}}`. Confira com `Grep '\{\{' <pasta>`.
4. **Registrar** em `projects/ORDEM-PROJETOS.md`: proponha a posição e a justificativa (valor de portfólio, cliente real, reaproveitamento, esforço, risco — os critérios do arquivo) e **peça confirmação antes de gravar**, pois isso reordena a fila do usuário.
5. **Rodar** `node scripts/gtw check` na pasta nova para pegar links quebrados.
6. **Reportar**: caminho criado, lacunas marcadas como "a definir" e a posição proposta na fila.

## Regras

- Respeite a regra de triagem do `ORDEM-PROJETOS.md`: protótipo existente é material de partida, não especificação; o documento cobre só o MVP combinado.
- Não gere o prompt do Stitch aqui; para isso existe `/gerar-prompt-stitch`.
- Não commite sem pedido.
