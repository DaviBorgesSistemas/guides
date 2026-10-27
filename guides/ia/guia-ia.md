# Guia de Estudos — Stack de IA Moderno

MCP · Ollama · n8n · Docker — do zero ao stack completo, e depois ao livro completo de IA

> **Por onde começar?** Instale o **Docker Desktop** primeiro. Depois rode `docker run hello-world` no terminal — se funcionar, você já está pronto para tudo mais.

## Roadmap

1. 🐳 **Docker** — Infraestrutura (Iniciante → Intermediário, 1 semana)
2. 🦙 **Ollama** — LLM Local (Iniciante, 3–5 dias)
3. ⚡ **n8n** — Automação (Intermediário, 1–2 semanas)
4. 🔌 **MCP & Skills** — Protocolo (Intermediário, 1–2 semanas)
5. 🧠 **IA na Prática** — Do LLM ao agente: RAG, fine-tuning, harness, avaliação, segurança e projetos (Intermediário → Avançado, 6–10 semanas)

---

## 1. 🐳 Docker

**Comece aqui — é a base de tudo**

Docker permite isolar cada serviço do seu stack de IA em containers independentes. Com ele você sobe Ollama, n8n e qualquer ferramenta com um único comando, sem bagunçar seu sistema.

> 💡 **Dica:** Comece aqui mesmo que pareça "só infraestrutura". Entender Docker vai acelerar 3× seu aprendizado dos outros temas.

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

## 2. 🦙 Ollama

**Modelos de IA no seu computador**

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

## 3. ⚡ n8n

**Automação de fluxos com IA**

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

---

## 4. 🔌 MCP & Skills

**Model Context Protocol**

MCP é um protocolo aberto criado pela Anthropic que permite que modelos de IA se conectem a ferramentas externas, APIs e fontes de dados de forma padronizada.

> 💡 **Dica:** Domine Ollama + Docker primeiro. Depois crie um servidor MCP simples em Python que exponha 1 tool — você vai entender toda a arquitetura com um exemplo real.

### Passos

1. **O que é MCP?**
   Model Context Protocol define como um modelo de IA conversa com servidores externos. Pense como um USB universal para IA — qualquer ferramenta que implemente o protocolo pode ser plugada.
   Recursos: [Documentação oficial MCP](https://modelcontextprotocol.io) · [Anthropic MCP Guide](https://docs.anthropic.com/en/docs/build-with-claude/mcp)

2. **Arquitetura: Host, Client e Server**
   Host = aplicação que usa o LLM (ex: Claude Desktop). Client = instância que conecta ao servidor MCP. Server = processo leve que expõe ferramentas, recursos e prompts.
   Recursos: [MCP Architecture Docs](https://modelcontextprotocol.io/docs/concepts/architecture)

3. **Criando seu primeiro servidor MCP**
   Use o SDK oficial (Python ou TypeScript). Defina "tools" com nomes, descrições e schemas de entrada. O modelo chama automaticamente quando necessário.
   Recursos: [Python SDK](https://github.com/modelcontextprotocol/python-sdk) · [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)

4. **Skills no Claude.ai**
   Skills são arquivos SKILL.md que descrevem capacidades ao Claude. Funcionam como memória de procedimento: ensinam o modelo a executar tarefas complexas de forma consistente.
   Recursos: [Claude Skills (claude.ai)](https://claude.ai)

5. **Servidores MCP prontos para usar**
   Existem servidores MCP públicos para GitHub, Google Drive, Slack, bancos de dados SQL, filesystem local e muito mais. Você pode conectar sem escrever código.
   Recursos: [MCP Servers Registry](https://github.com/modelcontextprotocol/servers)

---

## 5. 🧠 IA na Prática

**Depois do stack básico: o livro completo**

Com Docker, Ollama, n8n e MCP funcionando, o próximo passo é entender o que está por trás e construir sistemas de verdade. Os capítulos e projetos desta pasta cobrem isso na ordem abaixo.

> 💡 **Dica:** Faça os projetos 1 e 2 antes dos outros. Medir o que você construiu é o hábito que separa protótipo de sistema confiável.

### Passos

1. **Fundamentos, prompt e embeddings**
   Tokens, contexto, temperatura, treino, prompt e context engineering, embeddings e busca vetorial.
   Leia: [Como LLMs funcionam](01-fundamentos-llm.md) · [Prompt e context engineering](02-prompt-e-context-engineering.md) · [Embeddings e busca vetorial](03-embeddings-e-busca-vetorial.md)

2. **RAG: dar conhecimento ao modelo**
   Chunking, busca híbrida, reranking, citações e avaliação.
   Leia: [RAG](04-rag.md). Pratique: [Projeto 1: chat com seus documentos](projetos/01-chat-com-seus-documentos-rag.md) · [Projeto 2: avaliando seu RAG](projetos/02-avaliando-seu-rag.md)

3. **Fine-tuning: mudar o comportamento**
   Só depois de prompt e RAG. SFT, LoRA/QLoRA, dados e avaliação antes/depois.
   Leia: [Fine-tuning](05-fine-tuning.md). Pratique: [Projeto 6: QLoRA do zero](projetos/06-fine-tuning-qlora-do-zero.md)

4. **Agentes, harness e MCP**
   Tool calling, o loop de agente, o harness que o cerca, MCP, Skills e hooks.
   Leia: [Agentes](06-agentes-e-tool-use.md) · [Harness](07-harness-de-agentes.md) · [MCP e Skills](08-mcp-skills-e-extensoes.md). Pratique: [Projeto 3: agente de arquivos](projetos/03-agente-assistente-de-arquivos.md) · [Projeto 4: servidor MCP](projetos/04-servidor-mcp-dos-guias.md) · [Projeto 5: skill e hook](projetos/05-skill-e-hook-no-claude-code.md)

5. **Avaliação, segurança e produção**
   Evals e tracing, prompt injection e privilégio mínimo, quantização e servir modelos.
   Leia: [Avaliação](09-avaliacao-e-observabilidade.md) · [Segurança](10-seguranca-e-guardrails.md) · [Inferência e produção](11-inferencia-local-e-producao.md). Pratique: [Projeto 7: n8n com RAG](projetos/07-n8n-assistente-com-rag.md)

6. **Glossário e trilha de estudos**
   Termos, árvore de decisão (prompt → RAG → fine-tuning → agente) e trilha por nível: [Glossário e roteiro](12-glossario-e-roteiro.md). Índice dos projetos: [Projetos práticos](projetos/README.md).
