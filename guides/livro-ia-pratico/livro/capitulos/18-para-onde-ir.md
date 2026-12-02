# Capítulo 18: Para onde ir

Você construiu, entendeu e mediu um agente completo. Este capítulo é um mapa: o que ficou de fora, quando cada coisa vale a pena e como continuar aprendendo sem depender de um livro.

## O que você sabe fazer agora

- Falar com um modelo local por API, com streaming e controle de contexto.
- Forçar e validar saída estruturada.
- Escrever o loop de um agente com ferramentas, limites, erros úteis e trace.
- Dar ao agente leitura, escrita segura, busca por significado e skills.
- Expor ferramentas por MCP.
- Medir mudanças com um conjunto de avaliação.
- Pensar em segurança como propriedade do código, não do modelo.
- Rodar o laboratório em contêineres isolados e construir um app web que consulta IA local ou na nuvem, com plano B, limites e privacidade (Apêndices A e B).
- Escrever histórias longas com um pipeline (plano, memória fora do modelo, retomada), guardá-las no Obsidian, automatizá-las com n8n e revisá-las com verificação mecânica e editorial.

Isso cobre o que a maioria dos "frameworks de agentes" faz. Agora, quando você olhar um deles, vai reconhecer cada peça e saber o que ele esconde.

## O que ficou de fora, e quando buscar

| Assunto | Quando vale | Cuidado |
|---------|-------------|---------|
| **Multiagente e subagentes** | Quando uma tarefa tem partes independentes (pesquisar em paralelo) ou o contexto de um agente não aguenta tudo | Mais agentes = mais custo, mais falhas, mais difícil de depurar. Comece com um |
| **RAG avançado** (reranking, busca híbrida refinada, metadados) | Quando o vault passa de alguns milhares de notas e a busca atual falha de forma mensurável | Meça antes. Muitas vezes melhorar a descrição da ferramenta resolve mais |
| **Fine-tuning** | Quase nunca no começo. Só se prompt, ferramentas e RAG não bastam e você tem dados bons | Caro, frágil, difícil de manter. Esgote as alternativas |
| **Modelos maiores ou na nuvem** | Quando a qualidade do modelo local limita o resultado e você tiver orçamento | Dados saem da sua máquina; reavalie a segurança. Use o **seu** conjunto de avaliação para decidir se vale |
| **Frameworks** (orquestração de agentes, grafos de estado) | Para fluxos complexos, com pausa e retomada, e equipes | Aprenda com o seu código primeiro; use framework quando souber o que quer delegar |
| **Observabilidade e custo** | Quando for compartilhar ou rodar sem supervisão | Comece pelo trace e pelo avaliador que você já tem |
| **Voz, imagem, multimodal** | Quando o seu caso exigir | Modelos multimodais locais pedem mais memória |

## Plano de 30 dias

**Semana 1: use.** Rode o assistente no seu vault todos os dias. Anote cada falha em um arquivo. Não programe nada novo; só observe.

**Semana 2: meça.** Transforme as falhas em 30 casos de avaliação. Rode a linha de base. Experimente quatro variações (modelo, contexto, descrição de ferramenta, `think`).

**Semana 3: melhore.** Escolha as duas falhas mais frequentes. Para cada uma, escreva o teste, corrija e valide com a avaliação. Escreva duas skills novas para tarefas que você repete.

**Semana 4: conecte.** Exponha o assistente por MCP em um cliente que você usa (editor, chat). Agende uma tarefa somente leitura diária. Revise a segurança antes de dar qualquer ferramenta nova.

No fim, escreva uma nota no próprio vault: o que funcionou, o que não, o que mudaria. É a sua melhor revisão.

## Como estudar daqui em diante

1. **Tenha um problema seu.** Aprender com um problema próprio fixa muito mais que seguir tutorial. O vault é o seu.
2. **Tente sozinho antes de perguntar.** Dê meia hora ao problema. Quando perguntar a uma IA, peça uma pista, não a solução, e compare com a sua tentativa.
3. **Abra as fontes.** Resumos de IA são mapas, não território. Leia a documentação do Ollama, a especificação do MCP e o código do que você usa.
4. **Meça.** Quando uma ferramenta, um modelo ou um artigo prometer melhoria, teste no **seu** conjunto de avaliação.
5. **Desconfie do que muda rápido.** Nomes de modelos, preços e interfaces mudam em semanas. Princípios (contexto limitado, validação, menor privilégio, medir) duram.

## Leituras para aprofundar

Se quiser teoria depois de tanta prática, os dois livros que motivaram este têm trechos úteis:

- *IA na Prática*: os capítulos de **Agentes e Tool Use**, **Harness de Agentes**, **MCP, Skills e Extensões**, **Avaliação e Observabilidade** e **Inferência Local e Produção** aprofundam o que fizemos aqui. O de **Fine-tuning** é o próximo passo, se um dia precisar.
- *Competente o Suficiente* (Fabio Akita): os capítulos 2 a 4 (limites da memória, ferramentas, tendência a concordar), o 16 (segurança de agentes) e o Apêndice D (como estudar com IA) combinam bem com os Capítulos 2, 12 e 18 deste livro.

Leia por curiosidade e para ter um segundo ponto de vista, não como obrigação.

## Uma última lição

O melhor resultado deste livro não é o assistente. É a **confiança de saber o que acontece por baixo**: que o modelo não executa nada, que o contexto é finito, que um erro bem escrito ajuda mais que um erro silencioso, que sem medição tudo é palpite e que segurança está no código que você controla. Essas ideias valem para qualquer modelo, framework ou ferramenta que venha depois.

Agora volte ao seu vault e construa o próximo pedaço.
