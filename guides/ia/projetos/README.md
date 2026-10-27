# Projetos práticos de IA

*Sete projetos de ponta a ponta que aplicam os capítulos do livro. Cada um tem objetivo, pré-requisitos, passo a passo, código completo, como testar e desafios extras. Para quem já leu (ou está lendo) a parte teórica e quer construir.*

## Como usar esta trilha

Os projetos 01 a 04 formam uma sequência: você constrói um RAG local, mede a qualidade dele, cria um agente e expõe a base como servidor MCP. Os projetos 05 a 07 são independentes e podem ser feitos em qualquer ordem.

| # | Projeto | Você aprende | Capítulos de apoio | Nível |
|---|---|---|---|---|
| 01 | [Chat com seus documentos (RAG local)](01-chat-com-seus-documentos-rag.md) | ingestão, chunking, busca híbrida, citações | [RAG](../04-rag.md), [Embeddings](../03-embeddings-e-busca-vetorial.md) | intermediário |
| 02 | [Avaliando seu RAG](02-avaliando-seu-rag.md) | golden set, recall@k, MRR, LLM-as-judge, gate de regressão | [Avaliação](../09-avaliacao-e-observabilidade.md) | intermediário |
| 03 | [Agente assistente de arquivos](03-agente-assistente-de-arquivos.md) | tool calling, loop de agente, permissões, trace | [Agentes](../06-agentes-e-tool-use.md), [Harness](../07-harness-de-agentes.md) | intermediário |
| 04 | [Servidor MCP dos guias](04-servidor-mcp-dos-guias.md) | tools, resources e prompts MCP, stdio, Claude Code | [MCP e Skills](../08-mcp-skills-e-extensoes.md) | intermediário |
| 05 | [Skill e hook no Claude Code](05-skill-e-hook-no-claude-code.md) | skills, hooks, subagentes, compartilhar com o time | [MCP e Skills](../08-mcp-skills-e-extensoes.md) | iniciante |
| 06 | [Fine-tuning QLoRA do zero](06-fine-tuning-qlora-do-zero.md) | dataset, treino, avaliação antes/depois, GGUF + Ollama | [Fine-tuning](../05-fine-tuning.md) | avançado |
| 07 | [Assistente com RAG no n8n](07-n8n-assistente-com-rag.md) | n8n + Ollama + vector store, webhook, Docker Compose | [Inferência local](../11-inferencia-local-e-producao.md) | intermediário |

## Antes de começar

- **Python 3.11+**, **Git** e um terminal. Nos projetos locais, o **Ollama** instalado (veja o [guia de Ollama e n8n](../guia-ollama-dolphin3-n8n.md)).
- **Hardware:** os projetos 01 a 05 e 07 rodam com modelos pequenos em CPU ou GPU modesta. O projeto 06 pede uma GPU de 8 a 16 GB (ou o Google Colab).
- **Nomes de modelos e versões mudam.** Os tutoriais usam variáveis de ambiente para o modelo e indicam onde conferir a documentação oficial.
- **Segurança:** não ponha chaves de API em código nem no Git. Use variáveis de ambiente e `.env` fora do repositório.

## Sugestão de ordem

```text
01 RAG local ──► 02 Avaliação ──► 03 Agente ──► 04 Servidor MCP
                                       │
                          05 Skill/hook  ·  06 Fine-tuning  ·  07 n8n
```

Faça o 01 e o 02 antes de qualquer outro: medir o que você construiu é o hábito que mais separa um protótipo de um sistema confiável.
