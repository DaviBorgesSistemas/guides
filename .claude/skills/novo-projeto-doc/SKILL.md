---
name: novo-projeto-doc
description: Cria a documentação de um novo projeto de app seguindo projects/PADRAO.md e os modelos de projects/_modelos/ (entrevista o essencial, cria a pasta em projects/projects-docs/ e registra em ORDEM-PROJETOS.md). Use quando o usuário pedir "novo projeto", "documentar o app X" ou "preencher o template".
disable-model-invocation: true
---

# Novo projeto (documentação)

## Passos

1. **Ler** `projects/PADRAO.md`, os modelos em `projects/_modelos/` e `projects/ORDEM-PROJETOS.md` (regras de triagem e formato da tabela). `projects/projects-docs/evolift/DOCUMENTACAO.md` é um bom exemplo de profundidade.
2. **Entrevistar o essencial**, no máximo 4 perguntas por rodada, só o que não der para inferir do pedido: nome, descrição em uma frase, público, funcionalidades, plataforma e stack. **Não invente decisões**: o que não foi definido vai em "Pontos em aberto".
3. **Criar** `projects/projects-docs/<nome-em-kebab-case>/DOCUMENTACAO.md` a partir do modelo. Os outros arquivos só entram quando o estado exigir (seção 3 do padrão). Se o usuário quiser a arquitetura extensa de um sistema com backend, use `projects/TEMPLATE.md` e salve como `ARQUITETURA.md`.
4. **Registrar** em `projects/ORDEM-PROJETOS.md`: proponha a posição e a justificativa (critérios do arquivo) e **peça confirmação antes de gravar**, pois isso reordena a fila do usuário.
5. **Rodar** `node scripts/gtw projetos <pasta>` e `node scripts/gtw check <pasta>`.
6. **Reportar**: caminho criado, pontos em aberto e a posição proposta na fila.

## Regras

- Respeite a regra de triagem do `ORDEM-PROJETOS.md`: protótipo existente é material de partida, não especificação; o documento cobre só o MVP combinado.
- Não gere o prompt do Stitch aqui; para isso existe `/gerar-prompt-stitch`.
- Não commite sem pedido.
