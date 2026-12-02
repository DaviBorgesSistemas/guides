---
name: aplicar-revisao
description: Aplica nos capítulos as correções objetivas de um relatório do agente revisor-guias (comandos Windows/PowerShell, contagens erradas, caminhos, cd lab, versões) e deixa as decisões editoriais para o autor. Use depois de rodar o revisor-guias, ou quando o usuário pedir "aplica a revisão".
disable-model-invocation: true
---

# Aplicar revisão

Entrada: um relatório no formato do agente `revisor-guias` (na conversa ou colado pelo usuário). Se não houver, ofereça rodar o agente primeiro.

## Triagem

Classifique cada achado antes de editar:

- **Aplicar** (objetivo e verificável): número/contagem errada (confira no arquivo real), comando que falha no PowerShell (acrescente a variante, mantendo a bash), `cd` ou pré-requisito faltando, caminho/link errado, nome de campo ou flag errado conforme o código do `lab/`.
- **Perguntar** (editorial ou depende de fato externo): reescrever explicação, mudar exercício, afirmações marcadas "verificar" (versão mínima, tamanho de download, comportamento do Ollama), qualquer mudança de tom ou estrutura. Liste-os ao usuário com uma proposta curta; não edite.
- **Ignorar**: nits de estilo, a menos que o usuário peça.

## Passos

1. Mostre a triagem (aplicar / perguntar / ignorar, uma linha cada) antes de editar.
2. Aplique os itens "aplicar" com edições mínimas: preserve a voz do autor e o ritmo do capítulo (Faça / Por que funciona / Quebre de propósito / Desafios / Checklist).
3. Quando o código impresso no capítulo for alterado, altere o arquivo correspondente em `lab/` (ou o contrário) e confirme com `diff` que ficaram idênticos; rode os testes do `lab/` se existirem e forem locais e rápidos.
4. Rode `node scripts/gtw check <pasta do livro>` e compare com o antes: não pode surgir problema novo.
5. Reporte: arquivos alterados, itens aplicados, itens que aguardam decisão.

Não gere PDF nem commite sem pedido.
