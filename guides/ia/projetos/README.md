# Projetos práticos de IA

*Sete projetos de ponta a ponta que aplicam os capítulos do livro. Cada um tem objetivo, pré-requisitos, passo a passo, código completo, como testar e desafios extras. Para quem já leu (ou está lendo) a parte teórica e quer construir.*

## Como usar esta trilha

Os projetos seguem a ordem dos capítulos: cada um vem logo depois da teoria que ele pratica. Os projetos 01 e 02 formam uma sequência (construir um RAG local e medi-lo); os demais reaproveitam ideias dos anteriores e indicam o que precisam.

| # | Projeto | Você aprende | Capítulos de apoio | Nível |
|---|---|---|---|---|
| 01 | [Chat com seus documentos (RAG local)](01-chat-com-seus-documentos-rag.md) | ingestão, chunking, busca híbrida, citações | [RAG](../04-rag.md), [Embeddings](../03-embeddings-e-busca-vetorial.md) | intermediário |
| 02 | [Avaliando seu RAG](02-avaliando-seu-rag.md) | golden set, recall@k, MRR, LLM-as-judge, gate de regressão | [Avaliação](../05-avaliacao-e-observabilidade.md) | intermediário |
| 03 | [Fine-tuning QLoRA do zero](03-fine-tuning-qlora-do-zero.md) | dataset, treino, avaliação antes/depois, GGUF + Ollama | [Fine-tuning](../06-fine-tuning.md) | avançado |
| 04 | [Agente assistente de arquivos](04-agente-assistente-de-arquivos.md) | tool calling, loop de agente, permissões, trace | [Agentes](../07-agentes-e-tool-use.md), [Harness](../08-harness-de-agentes.md) | intermediário |
| 05 | [Servidor MCP dos guias](05-servidor-mcp-dos-guias.md) | tools, resources e prompts MCP, stdio, Claude Code | [MCP e Skills](../09-mcp-skills-e-extensoes.md) | intermediário |
| 06 | [Skill e hook no Claude Code](06-skill-e-hook-no-claude-code.md) | skills, hooks, subagentes, compartilhar com o time | [MCP e Skills](../09-mcp-skills-e-extensoes.md) | iniciante |
| 07 | [Assistente com RAG no n8n](07-n8n-assistente-com-rag.md) | n8n + Ollama + vector store, webhook, Docker Compose | [Inferência local](../11-inferencia-local-e-producao.md) | intermediário |

## Antes de começar

- **Instale só quando chegar.** Cada projeto diz o que precisa no próprio texto; não prepare nada antes.

| Projeto | Ferramenta nova que ele introduz |
|---|---|
| 01 | Python 3.11+, Git e **Ollama** (e os modelos `ollama pull`) |
| 02 | nenhuma (reusa o Ollama do 01) |
| 03 | GPU de 8 a 16 GB ou Google Colab |
| 04 | nenhuma (reusa o Ollama) |
| 05 e 06 | Claude Code |
| 07 | **Docker Desktop** (n8n e Qdrant vêm pelo Compose) |
- **Hardware:** os projetos 01, 02 e 04 a 07 rodam com modelos pequenos em CPU ou GPU modesta. O projeto 03 pede uma GPU de 8 a 16 GB (ou o Google Colab).
- **Nomes de modelos e versões mudam.** Os tutoriais usam variáveis de ambiente para o modelo e indicam onde conferir a documentação oficial.
- **Segurança:** não ponha chaves de API em código nem no Git. Use variáveis de ambiente e `.env` fora do repositório.

## Sugestão de ordem

```text
cap 04 RAG ──► projeto 01 ──► cap 05 Avaliação ──► projeto 02
cap 06 Fine-tuning ──► projeto 03
cap 07-08 Agentes e harness ──► projeto 04
cap 09 MCP e Skills ──► projetos 05 e 06
cap 11 Inferência e produção ──► projeto 07
```

Faça o 01 e o 02 antes de qualquer outro: medir o que você construiu é o hábito que mais separa um protótipo de um sistema confiável.
