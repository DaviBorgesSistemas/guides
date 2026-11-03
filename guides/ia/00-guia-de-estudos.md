# Guia de Estudos — Stack de IA Moderno

Leia o livro de IA do capítulo 00 ao 11, em ordem, e instale cada ferramenta só quando o projeto pedir.

> **Por onde começar?** Não instale nada ainda. Comece por [00 Fundamentos de IA e ML](00-fundamentos-ia-e-ml.md). Os capítulos 00 a 04 são só leitura (o 00 tem um script opcional de Python puro). A primeira ferramenta (Ollama) entra no Projeto 01, e Docker e n8n só no Projeto 07.

> 🖥️ **Versão interativa:** abra [00-guia-de-estudos.html](00-guia-de-estudos.html) no navegador para acompanhar este roadmap com checklist de progresso. A prática [Ollama + Dolphin3 + n8n](00-pratica-ollama-dolphin3-n8n.md) é **opcional** e não faz parte da sequência: use como aquecimento antes do Projeto 07.

## Quando instalar cada ferramenta

| Você chegou em | Precisa ter | Onde está o passo a passo |
|---|---|---|
| Capítulos 00 a 04 | nada (só leitura) | — |
| Projetos 01 e 02 | Python 3.11+, Git, **Ollama** | [Ollama](#a--ollama) e a seção 2 do [Projeto 01](projetos/01-chat-com-seus-documentos-rag.md) |
| Projeto 03 (fine-tuning) | GPU de 8 a 16 GB ou Google Colab | [Projeto 03](projetos/03-fine-tuning-qlora-do-zero.md) |
| Projeto 04 | Ollama (já instalado) | [Projeto 04](projetos/04-agente-assistente-de-arquivos.md) |
| Projetos 05 e 06 | Claude Code | [Projeto 05](projetos/05-servidor-mcp-dos-guias.md) e [Projeto 06](projetos/06-skill-e-hook-no-claude-code.md) |
| Projeto 07 | **Docker Desktop** (traz n8n e Qdrant pelo Compose) | [Docker](#b--docker) e o [Projeto 07](projetos/07-n8n-assistente-com-rag.md) |

Esta é a **Parte 0** do livro: o mapa de leitura e a referência das ferramentas. Cada capítulo só depende dos anteriores.

---

## 📖 O livro, em ordem

**Do LLM ao agente**

Siga a sequência abaixo sem pular. Depois de cada capítulo, faça o projeto indicado: construir fixa o que a leitura só apresenta. Quando um passo tiver 🔧, instale o que ele indica; antes disso, não precisa.

> 💡 **Dica:** Faça os projetos 01 e 02 antes dos outros. Medir o que você construiu é o hábito que separa protótipo de sistema confiável.

### Passos

0. **A base: como uma máquina aprende**
   IA x ML x deep learning, pesos, loss, gradiente, rede neural, overfitting e o caminho até o LLM.
   Leia: [00 Fundamentos de IA e ML](00-fundamentos-ia-e-ml.md)

1. **Fundamentos, prompt e embeddings**
   Tokens, contexto, temperatura, treino; depois prompt e context engineering; depois embeddings e busca vetorial.
   Leia: [01 Como LLMs funcionam](01-fundamentos-llm.md) → [02 Prompt e context engineering](02-prompt-e-context-engineering.md) → [03 Embeddings e busca vetorial](03-embeddings-e-busca-vetorial.md)

2. **RAG: dar conhecimento ao modelo**
   Chunking, busca híbrida, reranking e citações.
   Leia: [04 RAG](04-rag.md). 🔧 Instale o [Ollama](#a--ollama). Pratique: [Projeto 01: chat com seus documentos](projetos/01-chat-com-seus-documentos-rag.md)

3. **Avaliação: medir o que você construiu**
   Evals, juiz LLM, tracing e métricas. Daqui em diante tudo é medido.
   Leia: [05 Avaliação e observabilidade](05-avaliacao-e-observabilidade.md). Pratique: [Projeto 02: avaliando seu RAG](projetos/02-avaliando-seu-rag.md)

4. **Fine-tuning: mudar o comportamento**
   Só depois de prompt, RAG e avaliação. SFT, LoRA/QLoRA, dados e avaliação antes/depois.
   Leia: [06 Fine-tuning](06-fine-tuning.md). Pratique: [Projeto 03: QLoRA do zero](projetos/03-fine-tuning-qlora-do-zero.md)

5. **Agentes e harness**
   Tool calling, o loop de agente e o harness que o cerca (contexto, permissões, sandbox).
   Leia: [07 Agentes e tool use](07-agentes-e-tool-use.md) → [08 Harness de agentes](08-harness-de-agentes.md). Pratique: [Projeto 04: agente de arquivos](projetos/04-agente-assistente-de-arquivos.md)

6. **MCP, Skills e extensões**
   O protocolo que pluga ferramentas em agentes, mais skills, hooks e subagentes. Recursos oficiais: [modelcontextprotocol.io](https://modelcontextprotocol.io) · [MCP Servers Registry](https://github.com/modelcontextprotocol/servers).
   Leia: [09 MCP, Skills e extensões](09-mcp-skills-e-extensoes.md). Pratique: [Projeto 05: servidor MCP](projetos/05-servidor-mcp-dos-guias.md) · [Projeto 06: skill e hook](projetos/06-skill-e-hook-no-claude-code.md)

7. **Segurança e produção**
   Prompt injection e privilégio mínimo; depois quantização, servir modelos, custo e operação.
   Leia: [10 Segurança e guardrails](10-seguranca-e-guardrails.md) → [11 Inferência local e produção](11-inferencia-local-e-producao.md). 🔧 Instale o [Docker Desktop](#b--docker) (o [n8n](#c--n8n) vem pelo Compose). Pratique: [Projeto 07: n8n com RAG](projetos/07-n8n-assistente-com-rag.md)

8. **Glossário e trilha de estudos**
   Termos, árvore de decisão (prompt → RAG → fine-tuning → agente) e trilha por nível: [12 Glossário e roteiro](12-glossario-e-roteiro.md). Índice dos projetos: [Projetos práticos](projetos/README.md).

---

# Referência das ferramentas

Consulte cada uma na hora indicada acima.

## A. 🦙 Ollama

**Modelos de IA no seu computador — instale quando chegar no Projeto 01**

> 🔧 **Quando instalar:** antes do [Projeto 01](projetos/01-chat-com-seus-documentos-rag.md), depois de ler os capítulos 00 a 04. Ele também é usado nos projetos 02 e 04. No Projeto 07 ele já vem no Compose.

Ollama permite rodar grandes modelos de linguagem (LLMs) localmente, sem depender de APIs pagas, com privacidade total dos seus dados.

> 💡 **Dica:** Comece com `llama3.2:3b` (leve e rápido). Só mude para modelos maiores quando quiser mais qualidade — você vai sentir a diferença.

### Passos

1. **Instalação do Ollama**
   Download direto em ollama.ai. Disponível para macOS, Linux e Windows. Após instalar, um serviço sobe automaticamente na porta 11434. Ou suba via Docker com: `docker run -d -p 11434:11434 ollama/ollama`
   Recursos: [ollama.ai — Download](https://ollama.ai)

2. **Rodando seu primeiro modelo**
   No terminal: `ollama run llama3.2` — ele baixa e inicia um chat. Use `ollama list` para ver modelos instalados e `ollama pull mistral` para baixar sem iniciar. Para hardware modesto, comece com `llama3.2:3b`.
   Recursos: [Ollama Model Library](https://ollama.ai/library)

3. **API REST local**
   Ollama expõe uma API compatível com OpenAI em `http://localhost:11434`. Você pode usar qualquer cliente que suporte OpenAI (LangChain, LiteLLM, n8n) apontando para localhost.
   Recursos: [Ollama API Docs](https://github.com/ollama/ollama/blob/main/docs/api.md)

4. **Modelos recomendados por uso**
   Llama 3.2 3B (rápido, pouca RAM), Llama 3.2 8B (qualidade boa), Mistral (raciocínio), CodeLlama (código), Phi-3 (leve), Gemma 2 (Google, ótimo custo-benefício), Qwen2.5 (multilingual, bom em português).
   Recursos: [Comparativo de modelos](https://ollama.ai/library)

5. **Ollama + Open WebUI**
   Open WebUI é uma interface gráfica estilo ChatGPT para usar com Ollama. Roda em Docker com um único comando e oferece histórico, upload de documentos (RAG) e múltiplos modelos.
   Recursos: [Open WebUI GitHub](https://github.com/open-webui/open-webui)

---

## B. 🐳 Docker

**Infraestrutura — instale quando chegar no Projeto 07**

> 🔧 **Quando instalar:** só no [Projeto 07](projetos/07-n8n-assistente-com-rag.md). Os projetos 01 a 06 não usam Docker.

Docker permite isolar cada serviço do seu stack de IA em containers independentes. Com ele você sobe Ollama, n8n e qualquer ferramenta com um único comando, sem bagunçar seu sistema.

### Passos

1. **Conceitos fundamentais**
   Image = template imutável. Container = instância rodando. Volume = dados persistentes fora do container. Network = comunicação entre containers. docker-compose = orquestrar múltiplos containers.
   Recursos: [Docker Getting Started](https://docs.docker.com/get-started/) · [Docker Desktop](https://www.docker.com/products/docker-desktop/)

2. **Instalar o Docker Desktop**
   Baixe o Docker Desktop para Windows, Mac ou Linux em docker.com. Após instalar, abra o terminal e rode `docker run hello-world` — se aparecer uma mensagem de boas-vindas, está funcionando.
   Recursos: [Docker Desktop Download](https://www.docker.com/products/docker-desktop/)

3. **Primeiros comandos essenciais**
   `docker ps` lista containers rodando. `docker images` lista imagens baixadas. `docker run -d -p 8080:80 nginx` sobe um servidor web. `docker stop <id>` para um container. `docker logs <id>` vê o que está acontecendo.
   Recursos: [Docker CLI Reference](https://docs.docker.com/reference/cli/docker/)

4. **docker-compose.yml para o stack de IA**
   Crie um arquivo docker-compose.yml com serviços: ollama, open-webui, n8n e postgres. Defina uma network compartilhada para que os containers se comuniquem pelo nome do serviço.
   Recursos: [Compose File Reference](https://docs.docker.com/compose/compose-file/)

5. **Volumes e persistência de dados**
   Sempre defina volumes para dados que devem sobreviver a restarts: modelos do Ollama, dados do n8n, banco de dados do Postgres. Sem volume = dados perdidos ao recriar o container.
   Recursos: [Docker Volumes Docs](https://docs.docker.com/storage/volumes/)

6. **GPU no Docker (para Ollama)**
   Para usar GPU NVIDIA: instale nvidia-container-toolkit e adicione `deploy.resources.reservations.devices` no compose com `driver=nvidia`. Sem GPU? Tudo bem, CPU funciona para modelos pequenos.
   Recursos: [Ollama Docker GPU](https://github.com/ollama/ollama/blob/main/docs/docker.md) · [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html)

---

## C. ⚡ n8n

**Automação de fluxos com IA — chega pelo Projeto 07**

> 🔧 **Quando instalar:** não há instalação separada. O n8n sobe pelo Docker Compose do [Projeto 07](projetos/07-n8n-assistente-com-rag.md).

n8n é uma plataforma de automação low-code/no-code que conecta centenas de serviços. Com nodes de IA, você cria pipelines inteligentes sem escrever muito código.

> 💡 **Dica:** Crie primeiro um workflow simples sem IA (ex: receber webhook → salvar planilha). Depois adicione o AI Agent node. Separar os problemas acelera o aprendizado.

### Passos

1. **O que é n8n e por que usá-lo?**
   n8n é open-source, auto-hospedável e tem nodes nativos para OpenAI, Anthropic, Ollama e agentes de IA. Substitui Zapier/Make quando você quer controle total e privacidade.
   Recursos: [n8n.io](https://n8n.io) · [n8n no Docker Hub](https://hub.docker.com/r/n8nio/n8n)

2. **Subindo n8n com Docker**
   `docker run -p 5678:5678 -v ~/.n8n:/home/node/.n8n n8nio/n8n` — abre em localhost:5678. Para produção, use docker-compose com volume persistente e variáveis de ambiente.
   Recursos: [n8n Docker Docs](https://docs.n8n.io/hosting/installation/docker/)

3. **Nodes de IA no n8n**
   Nodes importantes: AI Agent, OpenAI Chat Model, Anthropic Chat Model, Ollama Chat Model, Vector Store, Embeddings, Tool nodes (para criar tools que o agente usa).
   Recursos: [n8n AI Nodes](https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.agent/)

4. **Criando seu primeiro agente**
   1. Adicione trigger (Webhook ou Manual). 2. Adicione AI Agent node. 3. Conecte um Chat Model (OpenAI ou Ollama). 4. Adicione Tools (Calculator, HTTP Request, etc). 5. Execute e teste.
   Recursos: [n8n AI Agent Tutorial](https://docs.n8n.io/advanced-ai/intro-tutorial/)

5. **Integrando n8n + Ollama**
   No node "Ollama Chat Model", aponte para `http://ollama:11434` (se ambos em Docker na mesma rede) ou `http://host.docker.internal:11434` (Ollama no host, n8n em Docker).
   Recursos: [n8n + Ollama Guide](https://docs.n8n.io/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain.lmollama/)
