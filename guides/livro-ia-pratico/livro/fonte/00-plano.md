# Como usar este livro

Este é um livro de laboratório. Você não vai ler sobre agentes: vai construir um, do zero, na sua máquina, sem pagar nada.

## O que você vai construir

Um **assistente de vault do Obsidian** que roda 100% local:

- conversa com um modelo Qwen rodando no Ollama;
- lê, busca e conecta as suas notas (frontmatter, `[[wikilinks]]`, backlinks);
- escreve notas novas só com a sua permissão, mostrando o que mudou e guardando backup;
- carrega *skills* suas (instruções em markdown) sob demanda;
- é medido com perguntas de teste, para você saber se melhorou ou piorou;
- pode ser exposto como servidor MCP para outras ferramentas.

Cada capítulo entrega uma peça que funciona sozinha. No final, as peças formam o sistema.

## Para quem é

Para quem já programa em alguma linguagem e quer aprender a construir sistemas com IA, sem cartão de crédito. O Python do livro é simples e usa **só a biblioteca padrão**: nenhum `pip install` é necessário.

## O que você precisa

- Um computador com 16 GB de RAM (sem GPU dedicada). O livro assume isso. Com menos memória, use modelos menores e leia a nota do Capítulo 1.
- Ollama, Obsidian e Python 3.10 ou mais novo. Todos gratuitos para uso pessoal.
- Algumas horas por semana. Cada capítulo pede de 1 a 2 horas.

## Como cada capítulo funciona

Todo capítulo segue o mesmo ritmo:

1. **O que vamos fazer**: o resultado final, em poucas linhas.
2. **Faça**: comandos e código para rodar. Rode antes de ler a explicação.
3. **Por que funciona**: o que aconteceu por baixo.
4. **Quebre de propósito**: mudanças para ver o sistema falhar. É aqui que se aprende de verdade.
5. **Desafios**: exercícios sem resposta pronta. Tente sozinho antes de pedir ajuda a qualquer IA.
6. **Checklist**: o que você deve conseguir fazer ao terminar.

## A regra de ouro: tente sozinho primeiro

Se você pedir a uma IA para resolver cada exercício, vai terminar o livro sem ter aprendido nada. Dê a si mesmo meia hora antes de perguntar. Quando perguntar, peça uma **pista**, não a solução. Depois compare com a sua tentativa.

## Mapa do livro

| Cap. | Título | Você sai com |
|------|--------|--------------|
| 01 | O laboratório | Ollama, Qwen e Obsidian funcionando; pasta do projeto com git |
| 02 | Conversando com o modelo | Cliente em Python, streaming e chat de terminal |
| 03 | Saída estruturada | JSON garantido e validado, com nova tentativa automática |
| 04 | Tool calling na mão | Uma ferramenta, uma volta completa, sem framework |
| 05 | O loop do agente | Agente com limite de passos, tratamento de erro e trace |
| 06 | Obsidian: leitura | Ferramentas de listar, buscar, ler e seguir links |
| 07 | Escrita segura | Permissão, diff, backup e proteção de caminhos |
| 08 | Busca semântica | Embeddings locais e busca por significado no vault |
| 09 | Skills | Instruções carregadas sob demanda, no seu agente |
| 10 | MCP | O vault como servidor MCP |
| 11 | Avaliação | Conjunto de testes e nota do agente |
| 12 | Segurança | Prompt injection em notas, limites e sandbox |
| 13 | Projeto final | O assistente completo e como evoluí-lo |
| 14 | Oficina de escrita | Dolphin3 escrevendo contos, parâmetros de estilo e comparação às cegas de modelos |
| 15 | Histórias longas | Pipeline com plano, bíblia no Obsidian, resumo rolante e retomada |
| 16 | n8n e Docker | Fluxo visual que gera histórias e grava `.md`, rodando em Docker |
| 17 | Editor e continuidade | Verificador mecânico, skills de estilo e revisão, erros plantados |
| 18 | Para onde ir | Multiagente, fine-tuning e como continuar sozinho |
| A | Apêndice A: Docker | O laboratório em contêineres isolados (testes, agente e app) |
| B | Apêndice B: App com IA | Web app com Ollama local, Groq e outros, com plano B, limites e privacidade |

Os capítulos 01 a 07 constroem o agente (Parte I). Os capítulos 08 a 13 o tornam mais capaz, medido e seguro (Parte II). Os capítulos 14 a 17 aplicam tudo à escrita de histórias, com Dolphin3, Obsidian e n8n (Parte III). O 18 é o mapa do que vem depois. Os dois apêndices levam o laboratório para Docker e mostram como construir um app que consulta IA, local ou na nuvem. Se você já programa bem, pode ler a Parte I rápido; se é a sua primeira vez com agentes, não pule os exercícios "Quebre de propósito".

## O que foi testado e o que não foi

Seja crítico com este material, como com qualquer outro.

- **Testado:** todo o código Python deste livro roda e passa na suíte de testes (`tests/`), que usa um Ollama simulado. Isso valida a lógica do agente, das ferramentas, do vault e do cliente HTTP.
- **Não testado aqui:** o comportamento de um modelo Qwen real. Modelos pequenos erram de maneiras que um simulador não reproduz. Quando algo se comportar diferente do descrito, anote o que viu: isso é dado, não fracasso, e é exatamente o que o Capítulo 11 ensina a medir.
- **Muda rápido:** nomes e tamanhos de modelos no Ollama mudam. Confira `ollama.com/library` antes de baixar. O livro usa variáveis de ambiente (`MODEL`, `EMBED_MODEL`) justamente para você trocar sem mexer no código.

## Estrutura de pastas do laboratório

```text
lab/
├── ollama_client.py   # Cap. 2: fala com o Ollama
├── chat.py            # Cap. 2: chat de terminal
├── extrair.py         # Cap. 3: saída estruturada
├── tool_na_mao.py     # Cap. 4: uma ferramenta, na mão
├── agent.py           # Cap. 5: o loop do agente
├── tools.py           # Caps. 5-9: ferramentas e permissões
├── vault.py           # Cap. 6: lê o vault do Obsidian
├── index.py           # Cap. 8: busca semântica (embeddings)
├── skills.py          # Cap. 9: skills sob demanda
├── skills/            # Cap. 9: duas skills de exemplo
├── mcp_server.py      # Cap. 10: servidor MCP
├── avaliar.py         # Cap. 11: avaliação
├── evals/             # Cap. 11: perguntas de teste
├── vault-ataque/      # Cap. 12: notas com injeção de prompt
├── assistente.py      # Cap. 13: o assistente completo
├── historia.py        # Cap. 14: gera uma história e salva no vault
├── comparar_modelos.py# Cap. 14: comparação às cegas
├── modelos/           # Cap. 14: Modelfile do modelo "escritor"
├── escritor.py        # Cap. 15: história longa, capítulo a capítulo
├── n8n/               # Cap. 16: docker-compose e código do fluxo
├── continuidade.py    # Cap. 17: verificador de continuidade
├── Dockerfile         # Apêndice A: imagem do laboratório
├── docker-compose.yml # Apêndice A: testes, agente e app em contêineres
├── provedores.py      # Apêndice B: Ollama, Groq e outros, com plano B
├── app.py + app/      # Apêndice B: o app web
├── vault-exemplo/     # um vault de teste pequeno
└── tests/             # testes que rodam sem modelo
```

Para rodar a suíte inteira, dentro de `lab/`:

```bash
python3 -m unittest
```

Vamos começar.
