# Guia de Estudos - Stack de IA Moderno (pasta `projects/proto`)

Guia de estudos, escrito para quem não conhece nada da área, que ensina a montar um stack de IA local/híbrido: Docker, modelos de IA (Ollama e APIs), n8n, MCP e MCPs por ferramenta. Existe em duas versões com o mesmo conteúdo: uma página interativa (HTML) e um Markdown para consulta sem navegador.

<!-- TOC:INICIO -->
## Índice

- [1. Arquivos da pasta](#1-arquivos-da-pasta)
- [2. Estrutura do conteúdo](#2-estrutura-do-conteúdo)
  - [Projetos (submenu "🛠️ Projetos")](#projetos-submenu--projetos)
- [3. Funcionalidades da página (`guia-ia.html`)](#3-funcionalidades-da-página-guia-iahtml)
- [4. Arquitetura](#4-arquitetura)
- [5. Como manter (HTML e Markdown em sincronia)](#5-como-manter-html-e-markdown-em-sincronia)
- [6. Como visualizar](#6-como-visualizar)
- [7. Revisão de conteúdo (out/2026)](#7-revisão-de-conteúdo-out2026)
- [8. Lacunas e pontos de atenção](#8-lacunas-e-pontos-de-atenção)
<!-- TOC:FIM -->

## 1. Arquivos da pasta

| Arquivo | Tipo | Para que serve |
|---|---|---|
| `guia-ia.html` | Página única (HTML + CSS + JS) | Versão interativa: abas, roteiro, passos expansíveis, botão de copiar código, progresso salvo no navegador. **É a fonte do conteúdo.** |
| `guia-ia.md` | Markdown | Mesmo conteúdo em texto, para ler quando não der para abrir o site (cada passo tem um checkbox `- [ ]`). Gerado a partir do HTML. |
| `guia-ia-DOCUMENTACAO.md` | Markdown | Este documento: resumo dos arquivos, estrutura do conteúdo e como manter. |

## 2. Estrutura do conteúdo

Seis tópicos de guia (42 passos), na ordem de estudo recomendada, mais um submenu **Projetos** com tutoriais práticos (7 projetos):

| Ordem | id | Tópico | Passos | Resumo |
|---|---|---|---|---|
| 0 | `intro` | Início | 5 | Visão geral (analogia da cozinha), glossário de 14 termos, terminal sem medo, requisitos e custos, como estudar |
| 1 | `docker` | Docker | 7 | Conceitos, instalação do Docker Desktop, comandos essenciais, volumes, Compose com Ollama + Open WebUI + n8n, GPU, manutenção |
| 2 | `ollama` | Modelos de IA | 7 | Local vs. nuvem, instalar o Ollama, escolher modelo pelo hardware, APIs na nuvem, Open WebUI, LiteLLM (opcional), escolha por tarefa e prompts |
| 3 | `n8n` | n8n | 7 | Conceitos, subir o n8n, primeiro workflow sem IA, chamar IA, agentes com ferramentas, projeto prático, boas práticas |
| 4 | `mcp` | MCP - Protocolo | 7 | O que é, pré-requisitos (Node/Python), primeiro MCP pronto (Filesystem), servidor próprio em Python, servidores oficiais, segurança, MCP no stack |
| 5 | `mcps-praticos` | MCPs por Ferramenta | 9 | Receita geral, GitHub, Notion, Google Workspace, Figma, browser, bancos de dados, Slack, projeto integrador |

### Projetos (submenu "🛠️ Projetos")

| id | Projeto | Passos | Resumo |
|---|---|---|---|
| `proj-historias` | P1 Chat de Histórias | 10 | Chat de escrita criativa com Ollama + Dolphin 3.0 (`dolphin3`, ≈ 4,9 GB) + n8n, gravando cada rodada em arquivos Markdown (pasta montada no Docker, `N8N_RESTRICT_FILE_ACCESS_TO`, Chat Trigger + AI Agent + Simple Memory, Code + Convert to File + Read/Write Files com Append) |
| `proj-noticias` | P2 Resumo Diário | 6 | Schedule + RSS Feed Read + resumo por IA local + envio ao Telegram (bot criado no BotFather) |
| `proj-rag` | P3 Chat com Documentos (RAG) | 6 | Qdrant em Docker + `nomic-embed-text` (Ollama) + n8n: fluxo de ingestão (Default Data Loader, splitter) e fluxo de chat com ferramenta de busca; avaliação da qualidade |
| `proj-multi-ia` | P4 Mesa de Especialistas | 6 | Mesma pergunta para 3 IAs em paralelo (locais + nuvem), Merge, anonimização e uma IA "juíza" que consolida |
| `proj-roteador` | P5 Roteador de IAs | 6 | Regras fixas de privacidade (regex), Text Classifier com modelo pequeno, Switch entre local/nuvem, fallback em erro e log de uso |
| `proj-cerebro` | P6 Segundo Cérebro | 6 | Vault de notas em Markdown, MCP Filesystem, captura por Form Trigger, organização e revisão semanal por IA |
| `proj-revisor-pr` | P7 Revisor de Pull Requests | 6 | Polling da API do GitHub (sem webhook público), diff, revisão por IA e comentário/etiqueta no PR, com token de permissão mínima |

Todos os projetos incluem glossário de conceitos nos passos iniciais (o conceito é ensinado junto com a prática).

Os projetos usam o campo `group: "projetos"` em `topics`, não entram no roteiro numerado e aparecem em uma segunda linha de abas quando um deles está ativo. No Markdown são numerados P1, P2...

Cada passo pode ter: `what` (explicação simples/analogia), `content` (parágrafos), `terms` (glossário), `code` (blocos de comando/código), `check` ("Como saber que deu certo"), `pitfall` ("Erro comum") e `resources` (links).

## 3. Funcionalidades da página (`guia-ia.html`)

- Banner "Por onde começar?" (leva à aba Início), roteiro numerado com barra de progresso, abas por tópico e a aba **🛠️ Projetos ▾**, que abre um submenu com os projetos.
- Passos em acordeão (um aberto por vez), com marcação "Marcar como feito"; ao concluir o tópico aparece o botão para o próximo.
- Blocos de código com botão **Copiar**; caixas verdes "Como saber que deu certo" e amarelas "Erro comum".
- **Progresso e aba atual salvos em `localStorage`** (chave `guia_ia_v2`); sem armazenamento disponível, a página funciona normalmente, só não lembra o progresso.
- Tema escuro, largura de 860px, responsivo (breakpoint de 600px).

## 4. Arquitetura

- HTML/CSS/JS puros, sem bibliotecas nem CDN; os únicos recursos externos são os links dos passos (exigem internet).
- Dados: arrays `topics` (campos `id, emoji, tag, title, subtitle, color, accent, level, duration, description, tip, steps`) e `roadmap` (`order`, `id`; a ordem 0 é exibida como "Início"). O campo opcional `group: "projetos"` tira o tópico das abas principais e do roteiro e o coloca no submenu.
- Estado: `activeId`, `openStep`, `completed` (chaves `"<id>-<índice>"`). Funções: `topicProgress`, `setActive`, `toggleStep`, `markDone`, `copyCode`, `stepBody`, `render`.
- Blocos de código são escapados (`esc`); os textos dos passos são HTML confiável embutido (tags `<strong>`, `<em>`, `<code>`, `<br>`).

## 5. Como manter (HTML e Markdown em sincronia)

O conteúdo vive no HTML. Ao editar o texto dos passos, o `guia-ia.md` precisa ser regenerado a partir do array `topics` (conversão: `<strong>` para `**`, `<em>` para `*`, `<code>` para crases, `<br>` para quebra de linha; blocos `code` viram cercas ```). O gerador usado nesta atualização não está versionado no repositório; se for editar com frequência, vale guardá-lo na pasta.

## 6. Como visualizar

Abrir `guia-ia.html` em qualquer navegador moderno (não requer servidor nem build) ou ler `guia-ia.md` em qualquer editor/visualizador de Markdown.

## 7. Revisão de conteúdo (out/2026)

- Texto reescrito para iniciantes: analogias, glossário, passos de instalação em ordem, resultado esperado e erros comuns.
- Corrigidos itens desatualizados: site do Ollama (`ollama.com`), comandos de Docker/Open WebUI/n8n (imagem `docker.n8n.io/n8nio/n8n`), links de documentação do Docker, e o GitHub MCP (pacote npm antigo substituído pelo servidor oficial do GitHub, remoto ou em Docker).
- Removidas referências fixas a versões de modelos (ex.: "GPT-4", "Gemini 1.5") e a contagens de estrelas; o guia orienta a consultar as páginas oficiais, pois mudam com frequência.
- Projeto Chat de Histórias: tamanho/tag do `dolphin3` conferidos na biblioteca do Ollama; regras de escrita em disco do n8n (caminhos do container, `N8N_RESTRICT_FILE_ACCESS_TO`, padrão `~/.n8n-files` no n8n 2.x) conferidas na documentação e na comunidade do n8n.
- Verificação feita por pesquisa web em out/2026 dos comandos de Docker do Ollama, Open WebUI e n8n e da situação do GitHub MCP.

## 8. Lacunas e pontos de atenção

- O fluxo do Chat de Histórias (Respond to Chat em paralelo ao ramo que grava o arquivo, opção Append, saída `output` do agente) foi escrito a partir da documentação, mas **não foi executado no n8n**; nomes de nodes e campos podem variar conforme a versão.
- Os projetos P2 a P7 foram escritos a partir de documentação e exemplos da comunidade (n8n, Qdrant, GitHub, Telegram) e **não foram executados**; nomes de nodes, campos de saída (`text`, `output`, `data`) e opções podem variar conforme a versão do n8n. Comece por P2 e vá aumentando a complexidade.
- Rodar Dolphin 3.0 (8B) sem GPU é lento; o guia indica 16 GB de RAM como confortável.
- O procedimento de OAuth do Google Workspace MCP, a configuração do Figma MCP e os nomes dos nodes MCP do n8n não foram testados passo a passo; o guia remete ao README/documentação de cada projeto.
- Links externos (repositórios e docs) podem mudar; não há verificação automática.
- O `mcp-toolbox` (Google) aparece com o endereço `googleapis/mcp-toolbox`, herdado da versão anterior e não reconfirmado.
- O conteúdo está só em português.
