# Guia de Estudos — Stack de IA Moderno

MCP · Ollama · n8n · Docker — do zero ao stack completo. Versão em Markdown de `guia-ia.html`, para consultar sem abrir o site. Escrito para quem **não conhece nada da área**.

<!-- TOC:INICIO -->
## Índice

- [0. 🧭 Início](#0--início)
  - [0.1 O que vamos construir (a visão geral)](#01-o-que-vamos-construir-a-visão-geral)
  - [0.2 Vocabulário básico (glossário)](#02-vocabulário-básico-glossário)
  - [0.3 Terminal sem medo](#03-terminal-sem-medo)
  - [0.4 O que você precisa (requisitos e custos)](#04-o-que-você-precisa-requisitos-e-custos)
  - [0.5 Como estudar com este guia](#05-como-estudar-com-este-guia)
- [1. 🐳 Docker](#1--docker)
  - [1.1 Por que Docker? Os 5 conceitos que importam](#11-por-que-docker-os-5-conceitos-que-importam)
  - [1.2 Instalar o Docker Desktop](#12-instalar-o-docker-desktop)
  - [1.3 Primeiros comandos essenciais](#13-primeiros-comandos-essenciais)
  - [1.4 Volumes: não perca seus dados](#14-volumes-não-perca-seus-dados)
  - [1.5 Docker Compose: subindo o stack inteiro](#15-docker-compose-subindo-o-stack-inteiro)
  - [1.6 GPU no Docker (opcional)](#16-gpu-no-docker-opcional)
  - [1.7 Manutenção e solução de problemas](#17-manutenção-e-solução-de-problemas)
- [2. 🦙 Modelos de IA](#2--modelos-de-ia)
  - [2.1 Local ou nuvem? Entenda a diferença](#21-local-ou-nuvem-entenda-a-diferença)
  - [2.2 Instalar o Ollama e conversar com um modelo](#22-instalar-o-ollama-e-conversar-com-um-modelo)
  - [2.3 Escolhendo modelos locais pelo seu hardware](#23-escolhendo-modelos-locais-pelo-seu-hardware)
  - [2.4 APIs na nuvem: Claude, GPT, Gemini, Mistral](#24-apis-na-nuvem-claude-gpt-gemini-mistral)
  - [2.5 Open WebUI: seu ChatGPT particular](#25-open-webui-seu-chatgpt-particular)
  - [2.6 LiteLLM (opcional): uma porta para todos os modelos](#26-litellm-opcional-uma-porta-para-todos-os-modelos)
  - [2.7 Qual modelo usar para quê (e como escrever bons prompts)](#27-qual-modelo-usar-para-quê-e-como-escrever-bons-prompts)
- [3. ⚡ n8n](#3--n8n)
  - [3.1 Automação e n8n: os conceitos](#31-automação-e-n8n-os-conceitos)
  - [3.2 Subindo o n8n](#32-subindo-o-n8n)
  - [3.3 Seu primeiro workflow (sem IA)](#33-seu-primeiro-workflow-sem-ia)
  - [3.4 Chamando uma IA dentro do fluxo](#34-chamando-uma-ia-dentro-do-fluxo)
  - [3.5 Agentes de IA com ferramentas](#35-agentes-de-ia-com-ferramentas)
  - [3.6 Projeto prático: resumo diário de notícias](#36-projeto-prático-resumo-diário-de-notícias)
  - [3.7 Boas práticas e segurança](#37-boas-práticas-e-segurança)
- [4. 🔌 MCP — Protocolo](#4--mcp--protocolo)
  - [4.1 O que é MCP e como funciona](#41-o-que-é-mcp-e-como-funciona)
  - [4.2 Pré-requisitos: Node.js e Python](#42-pré-requisitos-nodejs-e-python)
  - [4.3 Seu primeiro MCP pronto: acesso a uma pasta](#43-seu-primeiro-mcp-pronto-acesso-a-uma-pasta)
  - [4.4 Criando seu primeiro servidor MCP em Python](#44-criando-seu-primeiro-servidor-mcp-em-python)
  - [4.5 Servidores oficiais de referência](#45-servidores-oficiais-de-referência)
  - [4.6 Encontrando MCPs e avaliando com segurança](#46-encontrando-mcps-e-avaliando-com-segurança)
  - [4.7 MCP no restante do stack](#47-mcp-no-restante-do-stack)
- [5. 🧩 MCPs por Ferramenta](#5--mcps-por-ferramenta)
  - [5.1 A receita geral para configurar qualquer MCP](#51-a-receita-geral-para-configurar-qualquer-mcp)
  - [5.2 GitHub — repositórios, issues e pull requests](#52-github--repositórios-issues-e-pull-requests)
  - [5.3 Notion — documentos e bancos de dados](#53-notion--documentos-e-bancos-de-dados)
  - [5.4 Google Workspace — Gmail, Drive, Sheets, Calendar](#54-google-workspace--gmail-drive-sheets-calendar)
  - [5.5 Figma — da interface ao código](#55-figma--da-interface-ao-código)
  - [5.6 Browser — automação e extração de dados](#56-browser--automação-e-extração-de-dados)
  - [5.7 Bancos de dados — SQL em linguagem natural](#57-bancos-de-dados--sql-em-linguagem-natural)
  - [5.8 Slack — mensagens e canais](#58-slack--mensagens-e-canais)
  - [5.9 Projeto integrador: juntando todo o stack](#59-projeto-integrador-juntando-todo-o-stack)
- [P1. ✍️ Chat de Histórias](#p1--chat-de-histórias)
  - [P1.1 O que vamos construir](#p11-o-que-vamos-construir)
  - [P1.2 Conhecendo o Dolphin 3.0](#p12-conhecendo-o-dolphin-30)
  - [P1.3 Preparar o ambiente (pasta, Docker e modelo)](#p13-preparar-o-ambiente-pasta-docker-e-modelo)
  - [P1.4 Montar o chat no n8n (versão mínima)](#p14-montar-o-chat-no-n8n-versão-mínima)
  - [P1.5 O prompt do co-autor (o coração do projeto)](#p15-o-prompt-do-co-autor-o-coração-do-projeto)
  - [P1.6 Salvar a história em Markdown automaticamente](#p16-salvar-a-história-em-markdown-automaticamente)
  - [P1.7 Teste de ponta a ponta](#p17-teste-de-ponta-a-ponta)
  - [P1.8 Ajustes de qualidade](#p18-ajustes-de-qualidade)
  - [P1.9 Evoluções do projeto](#p19-evoluções-do-projeto)
  - [P1.10 Problemas comuns (checklist)](#p110-problemas-comuns-checklist)
- [P2. 📰 Resumo Diário](#p2--resumo-diário)
  - [P2.1 Conceitos: RSS, bot e agendamento](#p21-conceitos-rss-bot-e-agendamento)
  - [P2.2 Criar o bot no Telegram e a credencial no n8n](#p22-criar-o-bot-no-telegram-e-a-credencial-no-n8n)
  - [P2.3 Buscar as notícias](#p23-buscar-as-notícias)
  - [P2.4 Resumir com a IA local](#p24-resumir-com-a-ia-local)
  - [P2.5 Enviar para o Telegram e agendar](#p25-enviar-para-o-telegram-e-agendar)
  - [P2.6 Evoluções](#p26-evoluções)
- [P3. 📚 Chat com Documentos (RAG)](#p3--chat-com-documentos-rag)
  - [P3.1 Entendendo o RAG (sem mistério)](#p31-entendendo-o-rag-sem-mistério)
  - [P3.2 Subir o Qdrant e o modelo de embeddings](#p32-subir-o-qdrant-e-o-modelo-de-embeddings)
  - [P3.3 Fluxo 1: ingestão dos documentos](#p33-fluxo-1-ingestão-dos-documentos)
  - [P3.4 Fluxo 2: o chat que consulta a base](#p34-fluxo-2-o-chat-que-consulta-a-base)
  - [P3.5 Avaliar e melhorar a qualidade](#p35-avaliar-e-melhorar-a-qualidade)
  - [P3.6 Atualização, segurança e evoluções](#p36-atualização-segurança-e-evoluções)
- [P4. 🧑‍⚖️ Mesa de Especialistas](#p4--mesa-de-especialistas)
  - [P4.1 A ideia e quando vale a pena](#p41-a-ideia-e-quando-vale-a-pena)
  - [P4.2 Preparar os modelos](#p42-preparar-os-modelos)
  - [P4.3 Montar os três ramos em paralelo](#p43-montar-os-três-ramos-em-paralelo)
  - [P4.4 Anonimizar e montar o texto para o juiz](#p44-anonimizar-e-montar-o-texto-para-o-juiz)
  - [P4.5 A juíza e a resposta final](#p45-a-juíza-e-a-resposta-final)
  - [P4.6 Variações e cuidados](#p46-variações-e-cuidados)
- [P5. 🚦 Roteador de IAs](#p5--roteador-de-ias)
  - [P5.1 O desenho do roteador](#p51-o-desenho-do-roteador)
  - [P5.2 Regras fixas de privacidade (Code)](#p52-regras-fixas-de-privacidade-code)
  - [P5.3 Classificar a dificuldade com um modelo pequeno](#p53-classificar-a-dificuldade-com-um-modelo-pequeno)
  - [P5.4 As rotas e o fallback](#p54-as-rotas-e-o-fallback)
  - [P5.5 Registrar qual IA respondeu (e quanto custou)](#p55-registrar-qual-ia-respondeu-e-quanto-custou)
  - [P5.6 Ajustes e evoluções](#p56-ajustes-e-evoluções)
- [P6. 🧠 Segundo Cérebro](#p6--segundo-cérebro)
  - [P6.1 Estrutura da pasta e convenções](#p61-estrutura-da-pasta-e-convenções)
  - [P6.2 Dar à IA acesso ao cérebro (MCP Filesystem)](#p62-dar-à-ia-acesso-ao-cérebro-mcp-filesystem)
  - [P6.3 Captura rápida com o n8n](#p63-captura-rápida-com-o-n8n)
  - [P6.4 Organização automática com IA](#p64-organização-automática-com-ia)
  - [P6.5 Revisão semanal e perguntas ao cérebro](#p65-revisão-semanal-e-perguntas-ao-cérebro)
  - [P6.6 Hábitos e evoluções](#p66-hábitos-e-evoluções)
- [P7. 🔍 Revisor de Pull Requests](#p7--revisor-de-pull-requests)
  - [P7.1 Conceitos e desenho do fluxo](#p71-conceitos-e-desenho-do-fluxo)
  - [P7.2 Token do GitHub com permissão mínima](#p72-token-do-github-com-permissão-mínima)
  - [P7.3 Listar os PRs e pegar o diff](#p73-listar-os-prs-e-pegar-o-diff)
  - [P7.4 O prompt do revisor](#p74-o-prompt-do-revisor)
  - [P7.5 Comentar no PR e marcar como revisado](#p75-comentar-no-pr-e-marcar-como-revisado)
  - [P7.6 Evoluções e boas práticas](#p76-evoluções-e-boas-práticas)
<!-- TOC:FIM -->

## Sumário

0. 🧭 **Início** — O mapa geral e o vocabulário — leia antes de tudo _(1–2 horas de leitura)_
1. 🐳 **Docker** — Comece aqui — é a base de tudo _(1 semana)_
2. 🦙 **Modelos de IA** — Ollama local + APIs pagas — escolha o melhor para cada tarefa _(3–5 dias)_
3. ⚡ **n8n** — Automação de fluxos com IA _(1–2 semanas)_
4. 🔌 **MCP — Protocolo** — Como a IA conversa com ferramentas externas _(1–2 semanas)_
5. 🧩 **MCPs por Ferramenta** — Figma, Google, GitHub, browser e mais _(1 semana)_
P1. ✍️ **Chat de Histórias** — Ollama + Dolphin 3.0 + n8n — escreva histórias com a IA e salve tudo em Markdown _(1 fim de semana)_
P2. 📰 **Resumo Diário** — n8n + Ollama + Telegram — notícias resumidas no seu celular toda manhã _(1 dia)_
P3. 📚 **Chat com Documentos (RAG)** — Ollama + Qdrant + n8n — pergunte aos seus PDFs e anotações _(1 semana)_
P4. 🧑‍⚖️ **Mesa de Especialistas** — Várias IAs respondem juntas e um juiz consolida — n8n com Ollama + nuvem _(2–3 dias)_
P5. 🚦 **Roteador de IAs** — Um chat que escolhe sozinho entre IA local e de nuvem — privacidade e economia _(2–3 dias)_
P6. 🧠 **Segundo Cérebro** — Notas em Markdown + MCP Filesystem + n8n — a IA organiza e pesquisa o seu conhecimento _(1 semana)_
P7. 🔍 **Revisor de Pull Requests** — n8n + GitHub + IA — uma primeira revisão automática do seu código _(3–5 dias)_

> Itens **P1...** são *Projetos práticos*, para fazer depois do guia.

---

## 0. 🧭 Início

*O mapa geral e o vocabulário — leia antes de tudo*

- **Categoria:** Antes de começar
- **Nível:** Nenhum conhecimento prévio
- **Duração estimada:** 1–2 horas de leitura

Este guia ensina, passo a passo, a montar o seu próprio "laboratório de IA" no computador: conversar com modelos de inteligência artificial que rodam na sua máquina, automatizar tarefas com eles e conectá-los a ferramentas do dia a dia (e-mail, planilhas, GitHub...). Você **não precisa saber programar** para começar. Cada tópico explica o que a coisa é, para que serve, como instalar, como saber se deu certo e o que fazer quando der errado.

### 0.1 O que vamos construir (a visão geral)

- [ ] Concluído

> Um conjunto de quatro peças que trabalham juntas. Pense em uma cozinha profissional.

**Docker** é a bancada organizada: cada equipamento fica dentro de uma "caixa" separada e padronizada, então nada bagunça o resto do seu computador e tudo é fácil de ligar, desligar e apagar.

**Ollama** (e as APIs de IA na nuvem) é o cozinheiro: é o "cérebro" que entende texto e responde. Com o Ollama o cozinheiro mora na sua casa — grátis e privado. Com as APIs na nuvem você contrata um cozinheiro de restaurante famoso — melhor, mas cobra por uso.

**n8n** é a receita automatizada: "quando chegar um e-mail, peça à IA para resumir e mande no meu celular". Você monta o fluxo arrastando blocos, sem precisar programar.

**MCP** é o conjunto de tomadas padronizadas: um jeito único de a IA se conectar a ferramentas (arquivos, GitHub, Google, Notion...) sem cada uma precisar de um adaptador próprio.

Ordem de estudo: **Início → Docker → Modelos de IA → n8n → MCP → MCPs por Ferramenta**. Cada etapa usa a anterior.

✅ **Como saber que deu certo:** Você consegue explicar, com suas palavras, o que cada uma das 4 peças faz.

### 0.2 Vocabulário básico (glossário)

- [ ] Concluído

> Palavras que vão aparecer o tempo todo. Volte aqui sempre que esquecer uma.

- **IA / LLM:** LLM (Large Language Model, 'modelo de linguagem grande') é o tipo de IA que lê e escreve texto, como o ChatGPT ou o Claude. Ele aprendeu com enormes quantidades de texto e responde prevendo, palavra por palavra, o que faz sentido dizer.
- **Modelo:** O 'arquivo-cérebro' da IA. Cada modelo tem nome e tamanho (ex.: llama3.2 3B). Modelos maiores costumam responder melhor, mas exigem computador mais potente.
- **Prompt:** O texto que você escreve para a IA (pergunta, instrução ou pedido). Quanto mais claro e com contexto, melhor a resposta.
- **Token:** Pedaço de texto que a IA processa (aproximadamente 3/4 de uma palavra). APIs na nuvem cobram por token, e todo modelo tem um limite de tokens que consegue ler de uma vez (a 'janela de contexto').
- **API:** Uma 'porta de atendimento' para programas conversarem entre si. Em vez de você digitar num site, outro programa envia o pedido e recebe a resposta automaticamente.
- **Chave de API:** Uma senha longa que identifica você junto a um serviço (e é como ele sabe a quem cobrar). Trate como senha de banco: nunca publique nem envie a ninguém.
- **Terminal:** Janela onde você digita comandos em texto para o computador. No Windows: PowerShell. No Mac: Terminal. No Linux: Terminal.
- **Comando:** Uma instrução digitada no terminal e confirmada com Enter. Neste guia, comandos aparecem em caixas escuras para você copiar e colar.
- **Container:** Uma 'caixa' isolada que contém um programa e tudo o que ele precisa para funcionar. O Docker cria e gerencia essas caixas.
- **Porta:** Número que identifica 'qual porta de entrada' de um programa usar. Ex.: o n8n atende na porta 5678, então você acessa http://localhost:5678.
- **localhost:** Significa 'este mesmo computador'. http://localhost:3000 é um site rodando na sua máquina, que só você acessa.
- **Local vs. nuvem:** Local: roda no seu computador (grátis, privado, depende do seu hardware). Nuvem: roda nos servidores de uma empresa (mais potente, cobra por uso, seus textos viajam pela internet).
- **Open source:** Programa cujo código é público: qualquer um pode usar, estudar e (geralmente) usar de graça.
- **RAM e GPU:** RAM é a memória de trabalho do computador; modelos de IA precisam de bastante. GPU é a placa de vídeo, que acelera muito a IA, mas é opcional para começar.

### 0.3 Terminal sem medo

- [ ] Concluído

> O terminal parece assustador, mas aqui você só vai copiar, colar e apertar Enter.

**Como abrir:** no Windows, aperte a tecla Windows, digite *PowerShell* e abra. No Mac, procure *Terminal* no Spotlight (Cmd+Espaço). No Linux, Ctrl+Alt+T.

**Como usar:** copie o comando da caixa escura, clique com o botão direito no terminal para colar (ou Ctrl+V) e aperte Enter. Aguarde terminar: enquanto o programa roda, você não consegue digitar novos comandos.

**Para interromper** um programa que está rodando, aperte `Ctrl + C`. Se algo parecer travado, esse é o seu botão de emergência.

**Cuidado ao copiar:** trechos como `SEU_USUARIO` ou `sua-chave-aqui` são marcadores: troque pelo seu valor real.

```bash
# Mostra em qual pasta você está
cd

# Lista os arquivos da pasta (Windows PowerShell / Mac / Linux)
ls

# Entra em uma pasta e volta
cd Documentos
cd ..
```

✅ **Como saber que deu certo:** Você abriu o terminal, rodou `ls` e viu uma lista de arquivos.

⚠️ **Erro comum:** Se aparecer "comando não encontrado" ou "not recognized", normalmente o programa ainda não foi instalado ou o terminal precisa ser fechado e aberto de novo depois da instalação.

### 0.4 O que você precisa (requisitos e custos)

- [ ] Concluído

> Antes de instalar qualquer coisa, confira se o seu computador dá conta.

**Sistema:** Windows 10/11 (64 bits), macOS ou Linux.

**Memória RAM:** 8 GB é o mínimo para testar modelos pequenos; **16 GB** é o confortável; 32 GB ou mais permite modelos maiores.

**Disco:** reserve de 20 a 50 GB livres. Os modelos de IA são arquivos grandes (de 2 GB a mais de 10 GB cada).

**Placa de vídeo (GPU):** opcional. Sem ela tudo funciona, só fica mais lento.

**Internet:** necessária para baixar programas e modelos; depois, o Ollama funciona offline.

**Custos:** Docker Desktop, Ollama, n8n (auto-hospedado), Open WebUI e os MCPs usados aqui são gratuitos para uso pessoal. Só as **APIs de IA na nuvem** cobram, por uso. Se a sua empresa tem mais de 250 funcionários ou faturamento alto, o Docker Desktop pode exigir licença paga — confira os termos do Docker.

⚠️ **Erro comum:** Em computadores corporativos, a instalação de programas e a virtualização podem ser bloqueadas pela TI. Se algo não instalar, peça liberação ao suporte.

### 0.5 Como estudar com este guia

- [ ] Concluído

> Um método simples para não se perder.

**Siga a ordem.** Cada tópico usa o que foi montado no anterior.

**Faça, não só leia.** Cada passo tem um item "Como saber que deu certo". Só marque como feito quando você tiver visto esse resultado na tela.

**Quando der erro:** (1) leia a mensagem inteira, ela costuma dizer o problema; (2) veja a caixa "Erro comum" do passo; (3) copie a mensagem de erro e pesquise, ou cole em um assistente de IA pedindo ajuda — informe seu sistema operacional e o comando que você rodou.

**Segurança em primeiro lugar:** nunca cole chaves de API, senhas ou tokens em sites, chats públicos, prints ou repositórios. Use sempre variáveis de ambiente ou os campos de credenciais das ferramentas.

**Depois do guia, vá para os Projetos:** a aba *Projetos* traz tutoriais práticos que combinam tudo (por exemplo, o Chat de Histórias com Dolphin 3.0 + n8n).

**Seu progresso é salvo** neste navegador (no próprio computador). Se limpar os dados do navegador, ele zera.

> 💡 **Dica:** Não tente entender tudo de uma vez. Faça cada passo, veja funcionar e só então avance. É normal ter erros no caminho — quase todo erro tem a solução na própria mensagem que aparece na tela.

---

## 1. 🐳 Docker

*Comece aqui — é a base de tudo*

- **Categoria:** Infraestrutura
- **Nível:** Iniciante → Intermediário
- **Duração estimada:** 1 semana

Docker permite rodar programas dentro de "caixas" isoladas chamadas **containers**. Em vez de instalar Ollama, n8n e um banco de dados direto no seu Windows (e arriscar conflitos e bagunça), você sobe cada um em seu container com um comando e, quando não quiser mais, apaga sem deixar rastro. É a base para montar o seu stack de IA de forma limpa e repetível.

### 1.1 Por que Docker? Os 5 conceitos que importam

- [ ] Concluído

> Docker resolve o clássico "na minha máquina funciona". Analogia: containers de navio — qualquer carga, dentro de uma caixa padronizada, pode ser transportada e empilhada em qualquer navio.

- **Imagem (image):** O 'molde' ou receita pronta de um programa: contém o programa e tudo de que ele precisa. É somente leitura. Ex.: a imagem ollama/ollama.
- **Container:** Uma imagem em execução: o 'bolo' feito a partir da receita. Você pode criar vários containers da mesma imagem; apagar um container não apaga a imagem.
- **Volume:** Um 'pendrive' ligado ao container para guardar dados que precisam sobreviver. Sem volume, tudo o que o container gravou some quando ele é apagado.
- **Rede (network):** A 'rede interna' que permite containers conversarem entre si usando o nome do serviço (ex.: http://ollama:11434).
- **Docker Compose:** Um arquivo (docker-compose.yml) onde você descreve vários containers de uma vez e sobe todos com um único comando.

**Recursos:**
- [Docker — Getting Started](https://docs.docker.com/get-started/)

### 1.2 Instalar o Docker Desktop

- [ ] Concluído

> O Docker Desktop é o programa que instala e gerencia o Docker no Windows e no Mac, com uma janela gráfica.

**Windows:** baixe o Docker Desktop no site oficial e instale aceitando a opção *WSL 2* (recurso do Windows que permite rodar programas Linux). Reinicie o computador quando pedir. Se aparecer um aviso sobre virtualização, ela precisa estar ativada na BIOS do computador (opção "Virtualization / VT-x / SVM").

**Mac:** baixe a versão certa para o seu chip (Apple Silicon ou Intel), arraste para Aplicativos e abra.

**Linux:** siga a página de instalação do Docker Engine da sua distribuição.

Abra o Docker Desktop e aguarde o indicador ficar verde ("Engine running"). O Docker precisa estar aberto para os comandos funcionarem.

```bash
docker --version
docker run hello-world
```

✅ **Como saber que deu certo:** O segundo comando baixa uma imagem minúscula e mostra "Hello from Docker!". Se apareceu, está tudo certo.

⚠️ **Erro comum:** "Cannot connect to the Docker daemon" ou "error during connect" quase sempre significa que o Docker Desktop não está aberto ou ainda está iniciando. Abra o aplicativo e espere o indicador ficar verde.

**Recursos:**
- [Docker Desktop (download)](https://www.docker.com/products/docker-desktop/)
- [Instalar no Windows](https://docs.docker.com/desktop/setup/install/windows-install/)

### 1.3 Primeiros comandos essenciais

- [ ] Concluído

> Cinco ou seis comandos resolvem 90% do dia a dia.

Vamos subir um servidor web de teste (o Nginx) para ver um container funcionando. Explicação das partes: `-d` = roda em segundo plano; `-p 8080:80` = liga a porta 8080 do SEU computador à porta 80 do container; `--name` = dá um nome ao container.

```bash
# Sobe o servidor de teste
docker run -d -p 8080:80 --name meu-site nginx

# Lista containers rodando
docker ps

# Lista todos, inclusive os parados
docker ps -a

# Lista as imagens baixadas
docker images

# Vê o que o container está escrevendo (Ctrl+C para sair)
docker logs -f meu-site

# Para e remove o container
docker stop meu-site
docker rm meu-site
```

✅ **Como saber que deu certo:** Com o container rodando, abrir `http://localhost:8080` no navegador mostra a página "Welcome to nginx!".

⚠️ **Erro comum:** "port is already allocated" quer dizer que outro programa já usa aquela porta. Troque o primeiro número (ex.: `-p 8081:80`) ou pare o programa que a ocupa.

**Recursos:**
- [Referência da CLI do Docker](https://docs.docker.com/reference/cli/docker/)

### 1.4 Volumes: não perca seus dados

- [ ] Concluído

> Containers são descartáveis. Tudo o que importa (modelos baixados, workflows do n8n, banco de dados) precisa ficar em um volume.

Sem volume, apagar o container apaga os dados. Com volume, os dados ficam guardados pelo Docker e você pode recriar o container e continuar de onde parou. Nos próximos tópicos, sempre que um programa guarda dados importantes, você verá um `-v` (ou `volumes:` no Compose).

```bash
# Cria um volume e usa em um container
docker volume create meus-dados
docker run --rm -v meus-dados:/dados alpine sh -c "echo oi > /dados/teste.txt"

# Prova: outro container novo enxerga o arquivo
docker run --rm -v meus-dados:/dados alpine cat /dados/teste.txt

# Lista volumes
docker volume ls
```

✅ **Como saber que deu certo:** O segundo comando imprime `oi`, mesmo sendo um container novo: os dados sobreviveram.

⚠️ **Erro comum:** O comando `docker compose down -v` (com `-v`) APAGA os volumes. Use sem o `-v` a menos que queira zerar tudo.

**Recursos:**
- [Docker — Volumes](https://docs.docker.com/engine/storage/volumes/)

### 1.5 Docker Compose: subindo o stack inteiro

- [ ] Concluído

> Em vez de decorar vários comandos longos, você descreve tudo em um arquivo e usa um comando só.

Crie uma pasta (ex.: `stack-ia`), e dentro dela um arquivo chamado `docker-compose.yml` com o conteúdo abaixo. Ele sobe o Ollama (modelos), o Open WebUI (interface de chat) e o n8n (automação), cada um com seu volume.

Repare que o Open WebUI acessa o Ollama pelo nome do serviço (`http://ollama:11434`): é a rede interna do Compose. Atenção à **indentação** (espaços): o formato YAML é sensível a ela.

```yaml
services:
  ollama:
    image: ollama/ollama
    ports:
      - "11434:11434"
    volumes:
      - ollama_data:/root/.ollama

  open-webui:
    image: ghcr.io/open-webui/open-webui:main
    ports:
      - "3000:8080"
    environment:
      - OLLAMA_BASE_URL=http://ollama:11434
    volumes:
      - open-webui_data:/app/backend/data
    depends_on:
      - ollama

  n8n:
    image: docker.n8n.io/n8nio/n8n
    ports:
      - "5678:5678"
    volumes:
      - n8n_data:/home/node/.n8n

volumes:
  ollama_data:
  open-webui_data:
  n8n_data:
```

```bash
# Dentro da pasta do arquivo:
docker compose up -d          # sobe tudo em segundo plano
docker compose ps             # mostra o estado de cada serviço
docker compose logs -f ollama # acompanha os logs de um serviço
docker compose down           # desliga tudo (os volumes continuam)
```

✅ **Como saber que deu certo:** `docker compose ps` mostra os três serviços "running". Abra `http://localhost:3000` (Open WebUI) e `http://localhost:5678` (n8n).

⚠️ **Erro comum:** Se já instalou o Ollama direto no Windows (próximo tópico), a porta 11434 pode estar ocupada. Use um OU outro, ou mude a porta no Compose (ex.: `"11435:11434"`).

**Recursos:**
- [Referência do arquivo Compose](https://docs.docker.com/reference/compose-file/)
- [Docker Compose — visão geral](https://docs.docker.com/compose/)

### 1.6 GPU no Docker (opcional)

- [ ] Concluído

> A GPU (placa de vídeo) deixa a IA muito mais rápida. Se você não tem uma NVIDIA, pule este passo: tudo funciona na CPU.

No Windows com placa NVIDIA, o Docker Desktop com WSL 2 e o driver da NVIDIA atualizado já costumam permitir o uso da GPU. No Linux, instale o *NVIDIA Container Toolkit*.

No Compose, acrescente ao serviço do Ollama o bloco abaixo. No `docker run`, use `--gpus=all`.

```bash
  ollama:
    image: ollama/ollama
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: all
              capabilities: [gpu]
```

✅ **Como saber que deu certo:** Com um modelo rodando, `nvidia-smi` mostra o processo usando a GPU. Se estiver lento e a GPU parada, a configuração não foi aplicada.

⚠️ **Erro comum:** GPU em Mac não é repassada ao Docker. No Mac, instale o Ollama direto no sistema (não em container) para aproveitar o chip.

**Recursos:**
- [Ollama no Docker (GPU)](https://github.com/ollama/ollama/blob/main/docs/docker.md)
- [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html)

### 1.7 Manutenção e solução de problemas

- [ ] Concluído

> Docker acumula imagens e volumes e ocupa disco. Aprenda a olhar e limpar.

**Lento ou travando?** No Docker Desktop (Settings → Resources) você controla quanta memória e CPU os containers podem usar. Modelos de IA precisam de bastante RAM.

**Container reinicia sozinho?** Quase sempre é erro de configuração; o motivo aparece em `docker logs`.

```bash
# Quanto espaço o Docker está usando
docker system df

# Remove containers parados, redes e imagens sem uso
docker system prune

# Container "morreu"? Veja o motivo no final do log
docker logs NOME_DO_CONTAINER

# Atualizar uma imagem do Compose
docker compose pull
docker compose up -d
```

⚠️ **Erro comum:** `docker system prune -a --volumes` apaga também imagens e volumes sem uso, o que pode incluir dados importantes. Leia a pergunta de confirmação antes de aceitar.

**Recursos:**
- [Docker — prune](https://docs.docker.com/engine/manage-resources/pruning/)

> 💡 **Dica:** Comece aqui mesmo que pareça "só infraestrutura". Entender Docker economiza horas de problemas de instalação nos outros tópicos.

---

## 2. 🦙 Modelos de IA

*Ollama local + APIs pagas — escolha o melhor para cada tarefa*

- **Categoria:** LLM Local & Cloud
- **Nível:** Iniciante
- **Duração estimada:** 3–5 dias

Você não precisa escolher entre IA local e IA na nuvem. O **Ollama** roda modelos no seu computador (grátis e privado). As **APIs** (Claude, GPT, Gemini...) dão qualidade superior em tarefas difíceis, mas cobram por uso. O **Open WebUI** é uma tela de chat parecida com o ChatGPT para usar tudo isso, e o **LiteLLM** (opcional) unifica as APIs.

### 2.1 Local ou nuvem? Entenda a diferença

- [ ] Concluído

> Os dois fazem o mesmo trabalho (responder texto), mas o "onde roda" muda tudo.

- **Local (Ollama):** Roda no seu computador. Vantagens: grátis, funciona sem internet, seus dados nunca saem da máquina. Desvantagens: depende da sua RAM/GPU, modelos menores costumam errar mais.
- **Nuvem (APIs):** Roda nos servidores da empresa. Vantagens: modelos muito mais capazes, nada para instalar. Desvantagens: paga por uso (por token), exige internet, o texto enviado trafega até o provedor.
- **Quando usar cada um:** Dados sensíveis, treino e protótipos: local. Código complexo, textos longos e agentes confiáveis: nuvem. O melhor setup combina os dois.

### 2.2 Instalar o Ollama e conversar com um modelo

- [ ] Concluído

> O Ollama é o programa que baixa e executa modelos de IA no seu computador.

Baixe o instalador no site oficial (Windows, Mac ou Linux) e instale como qualquer programa. Depois, abra o terminal e rode o comando abaixo: na primeira vez ele baixa o modelo (alguns GB, pode demorar) e abre um chat direto no terminal. Para sair do chat, digite `/bye`.

Em segundo plano o Ollama também abre uma API local na porta `11434`, que o Open WebUI e o n8n usam. Se preferir o Ollama em Docker, ele já está no `docker-compose.yml` do tópico anterior — use um modo ou o outro, não os dois ao mesmo tempo.

```bash
ollama --version
ollama run llama3.2

# Outros comandos úteis
ollama list        # modelos baixados
ollama pull qwen2.5:7b   # baixa sem abrir chat
ollama rm llama3.2       # apaga um modelo
ollama ps          # modelos carregados na memória agora
```

```bash
# Se o Ollama estiver em Docker (container chamado "ollama"):
docker exec -it ollama ollama run llama3.2
```

✅ **Como saber que deu certo:** Você digitou uma pergunta em português e recebeu uma resposta. Abrir `http://localhost:11434` no navegador mostra "Ollama is running".

⚠️ **Erro comum:** Resposta muito lenta ou computador travando: o modelo é grande demais para a sua RAM. Troque por um menor (ex.: `llama3.2:1b` ou `3b`).

**Recursos:**
- [ollama.com — Download](https://ollama.com/download)
- [Biblioteca de modelos](https://ollama.com/library)

### 2.3 Escolhendo modelos locais pelo seu hardware

- [ ] Concluído

> Todo modelo tem um tamanho em "bilhões de parâmetros" (3B, 7B, 8B...). Quanto maior, mais inteligente e mais pesado.

**Regra prática** (modelos quantizados, que é o padrão do Ollama): cada 1 bilhão de parâmetros ocupa em torno de 0,6 a 0,8 GB de memória, mais um adicional para o contexto. Na prática:

• 8 GB de RAM → modelos de até 3–4B (ex.: llama3.2:3b, phi3 mini).
• 16 GB de RAM → modelos de 7–8B (ex.: llama3.1:8b, qwen2.5:7b, mistral).
• 32 GB ou mais → modelos de 14B ou mais.

**Famílias úteis:** *Llama* (Meta) — uso geral; *Qwen* (Alibaba) — forte em vários idiomas, incluindo português; *Mistral* — bom raciocínio; *Gemma* (Google) — bom custo-benefício; *Phi* (Microsoft) — muito leve; modelos "coder" — focados em código. Existem também modelos de *embeddings* (como o nomic-embed-text), usados para buscar em documentos (RAG).

Novos modelos surgem a cada mês. Consulte a biblioteca do Ollama e confira se o modelo tem a etiqueta *tools* caso queira usá-lo com agentes no n8n.

✅ **Como saber que deu certo:** `ollama list` mostra o modelo e seu tamanho em disco; durante o uso, `ollama ps` mostra quanto de memória ele ocupa.

**Recursos:**
- [Biblioteca de modelos do Ollama](https://ollama.com/library)

### 2.4 APIs na nuvem: Claude, GPT, Gemini, Mistral

- [ ] Concluído

> Uma API é como "contratar" um modelo muito maior que roda em outro lugar, pagando pelo que usar.

**Passo a passo geral:** (1) crie uma conta no site do provedor; (2) cadastre um meio de pagamento e defina um **limite de gasto** mensal; (3) crie uma **chave de API**; (4) guarde a chave num gerenciador de senhas e a use em variáveis de ambiente ou nos campos de credencial das ferramentas.

**Como é cobrado:** por token de entrada (o que você envia) e de saída (o que a IA responde). Cada provedor tem vários modelos: os "pequenos" são baratos e rápidos, os "grandes" são caros e mais capazes.

**Perfil de cada um:** *Claude* (Anthropic) — forte em código, análise e textos longos; *GPT* (OpenAI) — versátil, grande ecossistema; *Gemini* (Google) — janela de contexto enorme e camada gratuita limitada no AI Studio; *Mistral* — empresa europeia, boa para exigências de privacidade.

Os **nomes e preços dos modelos mudam com frequência**: consulte sempre a página de modelos do provedor antes de configurar.

```bash
# Windows (PowerShell): define a chave só nesta janela do terminal
$env:ANTHROPIC_API_KEY = "sua-chave-aqui"

# Mac / Linux
export ANTHROPIC_API_KEY="sua-chave-aqui"
```

⚠️ **Erro comum:** Nunca coloque a chave direto no código, em prints ou em repositório no GitHub. Se vazar, apague-a no painel do provedor e crie outra imediatamente.

**Recursos:**
- [Claude — documentação](https://docs.anthropic.com)
- [OpenAI — plataforma](https://platform.openai.com)
- [Google AI Studio](https://aistudio.google.com)
- [Mistral AI](https://mistral.ai)

### 2.5 Open WebUI: seu ChatGPT particular

- [ ] Concluído

> Uma interface de chat no navegador que usa os modelos do Ollama (e de APIs) com histórico, upload de arquivos e troca de modelo.

Se você subiu o `docker-compose.yml` do tópico de Docker, ele já está disponível em `http://localhost:3000`. Para rodar somente o Open WebUI apontando para um Ollama já instalado no Windows/Mac, use o comando abaixo.

No primeiro acesso, crie a conta de administrador (fica salva só na sua máquina). Para baixar modelos, use o menu de seleção de modelos: digite o nome (ex.: `llama3.2`) e escolha "Baixar do Ollama".

Recursos úteis: **conversas salvas**, **upload de documentos** para perguntar sobre o conteúdo (RAG), **comparar modelos** lado a lado e **vários usuários**.

```bash
docker run -d -p 3000:8080 --add-host=host.docker.internal:host-gateway -v open-webui:/app/backend/data --name open-webui --restart always ghcr.io/open-webui/open-webui:main
```

✅ **Como saber que deu certo:** Em `http://localhost:3000` você escolhe um modelo, escreve uma pergunta e recebe a resposta.

⚠️ **Erro comum:** Lista de modelos vazia: o Open WebUI não está enxergando o Ollama. No Compose, verifique `OLLAMA_BASE_URL=http://ollama:11434`; com Ollama no host, use `http://host.docker.internal:11434`.

**Recursos:**
- [Open WebUI — GitHub](https://github.com/open-webui/open-webui)
- [Open WebUI — documentação](https://docs.openwebui.com)

### 2.6 LiteLLM (opcional): uma porta para todos os modelos

- [ ] Concluído

> Um "tradutor" que recebe pedidos no formato da OpenAI e os encaminha para Ollama, Claude, GPT, Gemini... Assim você troca de modelo sem mudar o resto.

É um passo **avançado e opcional**: se estiver começando, pule e volte depois. Primeiro crie um arquivo `config.yaml` dizendo quais modelos expor, e depois suba o container montando esse arquivo.

```yaml
model_list:
  - model_name: local-llama
    litellm_params:
      model: ollama/llama3.2
      api_base: http://host.docker.internal:11434
  - model_name: nuvem
    litellm_params:
      model: anthropic/NOME-DO-MODELO-ATUAL
      api_key: os.environ/ANTHROPIC_API_KEY
```

```bash
docker run -p 4000:4000 -v "$PWD/config.yaml:/app/config.yaml" -e ANTHROPIC_API_KEY=$env:ANTHROPIC_API_KEY ghcr.io/berriai/litellm:main-stable --config /app/config.yaml
```

✅ **Como saber que deu certo:** Em `http://localhost:4000` a documentação interativa da API abre. No Open WebUI, em Configurações → Conexões, adicione a URL `http://host.docker.internal:4000/v1` e os modelos aparecem.

⚠️ **Erro comum:** Troque `NOME-DO-MODELO-ATUAL` por um nome real da lista do provedor. No Mac/Linux troque `$env:ANTHROPIC_API_KEY` por `$ANTHROPIC_API_KEY`.

**Recursos:**
- [LiteLLM — documentação](https://docs.litellm.ai)
- [LiteLLM — GitHub](https://github.com/BerriAI/litellm)

### 2.7 Qual modelo usar para quê (e como escrever bons prompts)

- [ ] Concluído

> Um guia rápido de escolha e três hábitos que melhoram qualquer resposta.

• **Código e depuração:** modelo "coder" local para rascunhos; modelo grande de nuvem para problemas difíceis.
• **Textos e e-mails:** modelo local de 7–8B costuma bastar.
• **Documentos muito longos:** modelos de nuvem com janela de contexto grande.
• **Dados sensíveis (clientes, contratos, saúde):** sempre local.
• **Agentes que usam ferramentas:** prefira nuvem; modelos locais pequenos erram mais ao chamar ferramentas.
• **Português:** Qwen e Llama atuais são bons localmente; modelos de nuvem são os mais fluentes.

**Hábitos para bons prompts:** (1) dê *contexto* — quem você é, para que serve a resposta; (2) peça um *formato* — "em 5 tópicos", "em tabela"; (3) dê um *exemplo* do que espera. Se a resposta vier ruim, melhore o pedido em vez de aceitar.

**Confira sempre:** a IA pode "inventar" fatos com muita confiança (alucinação). Verifique números, datas, leis e código antes de usar.

**Recursos:**
- [Ranking de modelos (LMArena)](https://lmarena.ai)

> 💡 **Dica:** Comece com Ollama e um modelo pequeno (llama3.2:3b) para aprender sem gastar nada. Use um modelo de nuvem quando precisar de qualidade máxima ou de um agente que use ferramentas com confiabilidade.

---

## 3. ⚡ n8n

*Automação de fluxos com IA*

- **Categoria:** Automação
- **Nível:** Intermediário
- **Duração estimada:** 1–2 semanas

O n8n é uma ferramenta visual de automação: você liga "blocos" (nodes) em um fluxo (workflow) que roda sozinho. Ex.: "toda manhã, buscar notícias, pedir à IA um resumo e enviar no Telegram". Funciona como o Zapier ou o Make, mas é open source e pode rodar na sua máquina, com seus dados sob seu controle.

### 3.1 Automação e n8n: os conceitos

- [ ] Concluído

> Imagine uma esteira de fábrica: algo dispara o início, e cada estação faz uma tarefa e passa o resultado adiante.

- **Workflow:** O fluxo completo, do gatilho às ações. Pode ser ligado (ativo) ou desligado.
- **Node (nó):** Um bloco do fluxo que faz uma coisa: chamar uma API, enviar e-mail, transformar dados, chamar a IA.
- **Trigger (gatilho):** O node que inicia o fluxo: um horário (Schedule), uma chamada web (Webhook), um e-mail novo, ou um clique manual.
- **Item e JSON:** Os dados que passam de um node para o outro, no formato JSON (pares nome: valor). Ex.: {"nome": "Ana"}.
- **Expressão:** Um trecho entre chaves duplas que busca um dado de um node anterior. Ex.: {{ $json.nome }}.
- **Credencial:** Login ou chave guardado de forma segura no n8n, usado pelos nodes (Google, OpenAI, Telegram...).

**Recursos:**
- [n8n.io](https://n8n.io)
- [n8n — conceitos](https://docs.n8n.io/)

### 3.2 Subindo o n8n

- [ ] Concluído

> O jeito mais simples é Docker. Se você já subiu o docker-compose do tópico anterior, o n8n já está disponível.

Para rodar sozinho, use os comandos abaixo. O volume `n8n_data` guarda seus workflows **e a chave de criptografia das credenciais**: sem ele, você perde tudo ao apagar o container. Acesse `http://localhost:5678` e crie a conta de proprietário.

```bash
docker volume create n8n_data
docker run -it --rm --name n8n -p 5678:5678 -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n
```

✅ **Como saber que deu certo:** A tela de criação de conta do n8n abre em `http://localhost:5678`.

⚠️ **Erro comum:** Com `-it --rm` o n8n para ao fechar o terminal. Para deixá-lo rodando, troque por `-d --restart unless-stopped`. Não exponha o n8n à internet sem autenticação e HTTPS.

**Recursos:**
- [n8n — instalação com Docker](https://docs.n8n.io/hosting/installation/docker/)
- [n8n no Docker Hub](https://hub.docker.com/r/n8nio/n8n)

### 3.3 Seu primeiro workflow (sem IA)

- [ ] Concluído

> Aprender a mover dados entre nodes antes de mexer com IA.

**Passo a passo:** (1) clique em *Create workflow*; (2) adicione o trigger *Manual Trigger*; (3) conecte um node *Edit Fields (Set)* e crie um campo `nome` com o valor "Ana"; (4) conecte outro Edit Fields criando `saudacao` com a expressão `Olá, {{ $json.nome }}!`; (5) clique em *Execute workflow* e abra cada node para ver a entrada e a saída.

**Webhook:** troque o gatilho por um node *Webhook* para o fluxo ser chamado por uma URL. Ele tem uma URL de *teste* (só funciona enquanto você clica em "Listen for test event") e uma de *produção* (só funciona com o workflow **ativado**).

✅ **Como saber que deu certo:** Ao executar, o último node mostra o campo `saudacao` com "Olá, Ana!".

⚠️ **Erro comum:** Webhook de produção retornando 404: o workflow não está ativado (chave no canto superior direito), ou você está usando a URL de teste.

### 3.4 Chamando uma IA dentro do fluxo

- [ ] Concluído

> Adicionar o "cérebro" ao seu fluxo: enviar um texto e receber a resposta.

Adicione o node *Basic LLM Chain* e, no conector de modelo, selecione *Ollama Chat Model* (ou OpenAI/Anthropic). Em *Credentials*, informe a URL do Ollama. No campo de prompt, use uma expressão para incluir dados do passo anterior, por exemplo `Resuma em 3 tópicos: {{ $json.texto }}`.

**URL do Ollama:** se o n8n e o Ollama estão no mesmo Compose, use `http://ollama:11434`; se o Ollama está instalado no seu Windows/Mac e o n8n em Docker, use `http://host.docker.internal:11434`. Escolha o nome de um modelo que você já baixou.

✅ **Como saber que deu certo:** Executando o fluxo com um texto de entrada, a saída do node de IA traz o resumo.

⚠️ **Erro comum:** "Connection refused" ou "ECONNREFUSED": a URL do Ollama está errada para o seu cenário (veja acima) ou o Ollama não está rodando. "Model not found": faça `ollama pull` do modelo antes.

**Recursos:**
- [n8n — Ollama Chat Model](https://docs.n8n.io/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain.lmollama/)
- [n8n — tutorial de IA](https://docs.n8n.io/advanced-ai/intro-tutorial/)

### 3.5 Agentes de IA com ferramentas

- [ ] Concluído

> Um agente é uma IA que decide sozinha quais ferramentas usar para cumprir uma tarefa (calcular, buscar na web, consultar uma planilha).

**Monte assim:** (1) trigger (ex.: *Chat Trigger*, que abre uma janelinha de chat); (2) node *AI Agent*; (3) conecte um *Chat Model*; (4) conecte *Simple Memory* para o agente lembrar a conversa; (5) conecte *Tools* (Calculator, HTTP Request, Wikipedia...). No campo *System Message* diga qual é o papel do agente e como se comportar.

**Teste:** pergunte algo que exija ferramenta ("quanto é 1.847 × 392?") e acompanhe nos logs qual tool o agente escolheu.

**Importante:** agentes dependem de o modelo suportar *tool calling*. Modelos locais pequenos costumam falhar; se o agente se comportar de forma errática, teste com um modelo de nuvem.

✅ **Como saber que deu certo:** O agente responde corretamente e o painel de execução mostra a chamada da ferramenta.

**Recursos:**
- [n8n — AI Agent](https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.agent/)

### 3.6 Projeto prático: resumo diário de notícias

- [ ] Concluído

> Juntando tudo em algo útil de verdade.

**Fluxo:** *Schedule Trigger* (todo dia às 8h) → *RSS Read* (lê um feed de notícias) → *Basic LLM Chain* (prompt: "Resuma estas notícias em 5 tópicos em português") → *Telegram* ou *Gmail* (envia o resumo).

**Dicas:** limite quantas notícias entram (para não estourar o contexto do modelo), teste cada node isolado antes de ligar o seguinte e só ative o workflow quando o teste manual estiver correto.

✅ **Como saber que deu certo:** No horário agendado, a mensagem chega com o resumo. Para testar na hora, execute manualmente.

### 3.7 Boas práticas e segurança

- [ ] Concluído

> Hábitos que evitam perder trabalho e vazar dados.

**Backup:** exporte seus workflows (menu ⋯ → Download) e guarde o volume do Docker. Perder a chave de criptografia significa perder as credenciais.

**Credenciais:** use sempre o gerenciador de credenciais do n8n e chaves com o menor acesso possível.

**Erros:** crie um workflow de erro (Error Trigger) que te avise quando algo falhar; ative o histórico de execuções para depurar.

**Acesso:** mantenha o n8n restrito à sua rede; se precisar expor, use HTTPS e autenticação.

**Recursos:**
- [n8n — documentação](https://docs.n8n.io/)

> 💡 **Dica:** Crie primeiro um fluxo simples sem IA (receber dados → transformar → mostrar). Depois adicione a IA. Separar os problemas acelera muito o aprendizado.

---

## 4. 🔌 MCP — Protocolo

*Como a IA conversa com ferramentas externas*

- **Categoria:** Protocolo
- **Nível:** Intermediário
- **Duração estimada:** 1–2 semanas

Sozinha, uma IA só conversa: ela não abre seus arquivos, não olha seu GitHub, não consulta seu banco. O **MCP (Model Context Protocol)** é um padrão aberto criado pela Anthropic que define como uma IA se conecta a ferramentas externas. Pense no **USB-C**: um único formato de plugue que serve para qualquer aparelho. Quem faz a ferramenta cria um "servidor MCP", e qualquer aplicativo de IA compatível consegue usá-la.

### 4.1 O que é MCP e como funciona

- [ ] Concluído

> Um padrão de comunicação entre o aplicativo de IA e programas que dão a ele novas habilidades.

**Exemplo de fluxo:** você pergunta "quais arquivos há na pasta Documentos?" → a IA lê as descrições das tools disponíveis → escolhe *listar_arquivos* → o host pede ao servidor para executar → o resultado volta → a IA responde com a lista. Normalmente o app pede a sua **aprovação** antes de executar cada ação.

- **Host:** O aplicativo de IA que você usa: Claude Desktop, Claude Code, um editor com IA, o Open WebUI...
- **Client:** A parte do host que fala MCP com cada servidor. Você não mexe nela.
- **Servidor MCP:** Um programa pequeno que oferece capacidades: ler pastas, consultar o GitHub, enviar mensagens no Slack.
- **Tool (ferramenta):** Uma ação que o servidor oferece, com nome e descrição (ex.: 'listar_arquivos'). A IA decide quando usar lendo a descrição.
- **Resource e Prompt:** Resource: um dado que a IA pode ler (um arquivo, um registro). Prompt: um modelo de pedido pronto que o servidor oferece.
- **Transporte:** Como host e servidor conversam: stdio (o host inicia o servidor como programa local — o mais comum) ou HTTP (servidor remoto).

**Recursos:**
- [Documentação oficial do MCP](https://modelcontextprotocol.io)
- [Arquitetura do MCP](https://modelcontextprotocol.io/docs/concepts/architecture)

### 4.2 Pré-requisitos: Node.js e Python

- [ ] Concluído

> A maioria dos servidores MCP é iniciada com `npx` (Node.js) ou `uvx`/`python`.

Instale a versão **LTS** do Node.js (site oficial) e o Python 3.10 ou superior. Opcionalmente, instale o `uv`, gerenciador moderno de Python que oferece o comando `uvx`. Feche e abra o terminal depois de instalar.

```bash
node --version
npx --version
python --version   # no Mac/Linux pode ser python3 --version
```

✅ **Como saber que deu certo:** Os três comandos mostram números de versão.

⚠️ **Erro comum:** No Windows, "python" abrindo a Microsoft Store significa que o Python não está instalado ou não está no PATH. Reinstale marcando "Add python.exe to PATH".

**Recursos:**
- [Node.js](https://nodejs.org)
- [Python](https://www.python.org/downloads/)
- [uv](https://docs.astral.sh/uv/)

### 4.3 Seu primeiro MCP pronto: acesso a uma pasta

- [ ] Concluído

> Vamos dar à IA acesso de leitura/escrita a UMA pasta de testes, usando o servidor oficial Filesystem.

Crie uma pasta de testes (ex.: `C:\Users\SEU_USUARIO\Documents\teste-mcp`) com um ou dois arquivos de texto dentro.

**No Claude Desktop:** Settings → Developer → Edit Config. Isso abre o arquivo `claude_desktop_config.json`. Cole o conteúdo abaixo, troque o caminho pelo da sua pasta (no Windows, use barras duplas `\\`), salve e **reinicie** o aplicativo.

**No Claude Code (terminal):** use o comando `claude mcp add`.

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "C:\\Users\\SEU_USUARIO\\Documents\\teste-mcp"]
    }
  }
}
```

```bash
claude mcp add filesystem -- npx -y @modelcontextprotocol/server-filesystem C:\Users\SEU_USUARIO\Documents\teste-mcp
```

✅ **Como saber que deu certo:** Peça: "Liste os arquivos da minha pasta de testes e resuma o primeiro". O app mostra a ferramenta sendo usada e a resposta traz o conteúdo real dos seus arquivos.

⚠️ **Erro comum:** Erro de JSON (faltou vírgula ou aspas) impede o app de carregar. Valide em um verificador de JSON. A ferramenta não aparece? Reinicie por completo o app. Por segurança, libere apenas a pasta necessária, nunca o disco inteiro.

**Recursos:**
- [Servidores de referência](https://github.com/modelcontextprotocol/servers)

### 4.4 Criando seu primeiro servidor MCP em Python

- [ ] Concluído

> Mais simples do que parece: uma função Python com uma boa descrição vira uma ferramenta da IA.

Instale o SDK, crie o arquivo `servidor.py` e registre-o no config do app como no passo anterior, trocando `command` por `python` e `args` pelo caminho do arquivo. A **descrição** (docstring) da função é o que a IA lê para decidir quando usá-la: escreva de forma clara.

```bash
pip install "mcp[cli]"
```

```python
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("calculadora")

@mcp.tool()
def somar(a: float, b: float) -> float:
    """Soma dois números. Use quando o usuário pedir uma soma."""
    return a + b

if __name__ == "__main__":
    mcp.run()
```

```bash
# Testar no navegador com o Inspector oficial (precisa do Node.js)
mcp dev servidor.py
```

✅ **Como saber que deu certo:** No Inspector, a tool *somar* aparece e retorna o resultado. No app de IA, pedir "quanto é 12,5 + 30?" faz ele chamar a ferramenta.

⚠️ **Erro comum:** Nunca use `print()` para depurar em servidores stdio: a saída padrão é o canal do protocolo e quebra a conexão. Use `logging` (stderr).

**Recursos:**
- [SDK Python](https://github.com/modelcontextprotocol/python-sdk)
- [SDK TypeScript](https://github.com/modelcontextprotocol/typescript-sdk)

### 4.5 Servidores oficiais de referência

- [ ] Concluído

> Alguns servidores mantidos pelo projeto MCP que servem para aprender e usar.

**Filesystem** — ler/escrever arquivos locais com acesso restrito. **Git** — ler e buscar em repositórios. **Memory** — memória persistente em grafo de conhecimento. **Fetch** — baixar páginas web e convertê-las em texto. **Time** — data/hora e fusos.

Os de Node usam `npx`; os de Python usam `uvx`. O repositório muda ao longo do tempo (alguns servidores são movidos ou arquivados), então confirme o nome do pacote no README.

```bash
npx -y @modelcontextprotocol/server-memory
uvx mcp-server-fetch
uvx mcp-server-time
```

**Recursos:**
- [MCP — servidores de referência](https://github.com/modelcontextprotocol/servers)

### 4.6 Encontrando MCPs e avaliando com segurança

- [ ] Concluído

> MCPs executam código no seu computador com as suas permissões. Trate como instalar um programa.

**Onde procurar:** o registro oficial e as listas da comunidade. Antes de criar um servidor do zero, verifique se já existe um pronto.

**Checklist antes de instalar:** (1) quem mantém? prefira oficiais; (2) tem atividade recente? (3) pede permissões demais? (4) você consegue ler o código? (5) o token que ele pede pode ter acesso mínimo (somente leitura)?

**Riscos reais:** um texto malicioso em uma página ou e-mail pode tentar "dar ordens" à IA (*prompt injection*). Por isso, mantenha a aprovação manual das ações, comece com acesso somente leitura e não misture ferramentas poderosas com fontes não confiáveis.

**Recursos:**
- [Registro oficial de MCPs](https://registry.modelcontextprotocol.io)
- [Awesome MCP Servers](https://github.com/punkpeye/awesome-mcp-servers)
- [mcpservers.org](https://mcpservers.org)

### 4.7 MCP no restante do stack

- [ ] Concluído

> Onde o MCP encontra o Docker, o Ollama e o n8n.

Servidores MCP também podem rodar em Docker, isolados do seu sistema — uma boa prática de segurança. O n8n possui nodes para *usar* servidores MCP como ferramentas de um agente e para *expor* seus workflows como um servidor MCP (veja a documentação atual do n8n para os nomes exatos dos nodes). Assim, um workflow que você montou pode virar uma "ferramenta" para a IA.

**Recursos:**
- [n8n — documentação](https://docs.n8n.io/)

> 💡 **Dica:** Primeiro instale um MCP pronto e veja a IA usando-o; só depois crie o seu. Ver o fluxo funcionando uma vez torna toda a arquitetura clara.

---

## 5. 🧩 MCPs por Ferramenta

*Figma, Google, GitHub, browser e mais*

- **Categoria:** MCPs Práticos
- **Nível:** Intermediário → Avançado
- **Duração estimada:** 1 semana

Com MCPs prontos, a IA passa a trabalhar nas ferramentas que você já usa: ler seu Figma, criar tarefas no Notion, abrir pull requests no GitHub, consultar um banco. Aqui está a receita geral de configuração e um guia de cada ferramenta.

### 5.1 A receita geral para configurar qualquer MCP

- [ ] Concluído

> Quase todos seguem os mesmos 5 passos.

**1.** Leia o README do servidor: ele diz o comando e quais credenciais precisa. **2.** Crie a credencial no serviço (token de acesso pessoal, chave de API ou login OAuth) com o menor acesso possível. **3.** Adicione o servidor ao config do app, passando segredos em `env`. **4.** Reinicie o app. **5.** Teste com um pedido simples de leitura.

```json
{
  "mcpServers": {
    "meu-servidor": {
      "command": "npx",
      "args": ["-y", "nome-do-pacote-mcp"],
      "env": { "MEU_TOKEN": "cole-seu-token-aqui" }
    }
  }
}
```

⚠️ **Erro comum:** O arquivo de config guarda o token em texto puro: não o compartilhe nem o envie ao GitHub. Se o token vazar, revogue-o no serviço.

### 5.2 GitHub — repositórios, issues e pull requests

- [ ] Concluído

> A IA pode buscar código, ler arquivos, criar issues e abrir PRs em seus repositórios.

O **GitHub MCP Server** é mantido pelo próprio GitHub e é o mais popular. Você pode usar o servidor remoto hospedado pelo GitHub (autenticação por login ou token) ou rodar a versão local em Docker, passando o token por variável de ambiente. O pacote npm antigo `@modelcontextprotocol/server-github` foi substituído pelo servidor oficial: siga o README atual.

Crie um *Personal Access Token* com o menor escopo possível (comece só com leitura de repositórios).

**Teste:** "Liste minhas últimas 5 issues abertas no repositório X e resuma cada uma."

**Recursos:**
- [GitHub MCP Server (oficial)](https://github.com/github/github-mcp-server)
- [Guia prático do GitHub](https://github.blog/ai-and-ml/generative-ai/a-practical-guide-on-how-to-use-the-github-mcp-server/)

### 5.3 Notion — documentos e bancos de dados

- [ ] Concluído

> A IA lê, cria e edita páginas e databases do Notion.

O servidor é mantido pelo próprio Notion. Crie uma *integração* no Notion para gerar o token e, **importante**, compartilhe com ela as páginas desejadas (menu da página → Conexões). A integração só enxerga o que for compartilhado.

**Teste:** "Busque nas minhas notas de reunião os itens pendentes e crie uma lista de tarefas."

**Recursos:**
- [Notion MCP Server (oficial)](https://github.com/makenotion/notion-mcp-server)

### 5.4 Google Workspace — Gmail, Drive, Sheets, Calendar

- [ ] Concluído

> Ler e-mails, criar eventos, preencher planilhas e organizar documentos por linguagem natural.

O servidor da comunidade *google_workspace_mcp* reúne vários serviços do Google. Ele exige criar um projeto no **Google Cloud Console**, ativar as APIs que quer usar e criar credenciais *OAuth*; no primeiro uso, você faz login e autoriza o acesso. É a configuração mais trabalhosa deste guia: siga o README com calma.

Conceda só os escopos necessários (por exemplo, somente leitura de e-mail). **Teste:** "Quais e-mails não lidos chegaram hoje? Resuma em tópicos."

**Recursos:**
- [Google Workspace MCP](https://github.com/taylorwilsdon/google_workspace_mcp)
- [mcp-google-sheets](https://github.com/xing5/mcp-google-sheets)

### 5.5 Figma — da interface ao código

- [ ] Concluído

> A IA lê a estrutura, cores e componentes do seu design para gerar código.

O *Figma-Context-MCP* usa um token de acesso do Figma e a URL de um frame; o servidor entrega à IA o layout simplificado, e ela gera o código (HTML/CSS, React, Flutter...). Para Flutter existe também o *figma-flutter-mcp*. O Figma também mantém um guia e servidor oficial.

**Teste:** cole o link de um frame e peça "Gere o componente em HTML e CSS seguindo as cores e espaçamentos do design".

**Recursos:**
- [Figma-Context-MCP](https://github.com/GLips/Figma-Context-MCP)
- [figma-flutter-mcp](https://github.com/mhmzdev/figma-flutter-mcp)
- [Guia oficial do Figma MCP](https://github.com/figma/mcp-server-guide)

### 5.6 Browser — automação e extração de dados

- [ ] Concluído

> A IA abre páginas, clica, preenche formulários e extrai informações de sites sem API.

*Puppeteer MCP* e *Browserbase* controlam o navegador (o primeiro de forma local; o segundo em nuvem); *mcp-chrome* usa uma extensão para controlar o seu Chrome real. Útil para tarefas repetitivas em sites.

**Cuidados:** respeite os termos de uso dos sites, não deixe a IA logar em contas sensíveis (banco) e lembre que páginas podem conter instruções maliciosas (prompt injection).

**Recursos:**
- [mcp-chrome](https://github.com/hangwin/mcp-chrome)
- [Puppeteer MCP](https://github.com/merajmehrabi/puppeteer-mcp-server)
- [Browserbase MCP](https://github.com/browserbase/mcp-server-browserbase)

### 5.7 Bancos de dados — SQL em linguagem natural

- [ ] Concluído

> A IA consulta tabelas e responde perguntas como "quais clientes mais compraram este mês?".

O *MCP Toolbox* (Google) e o *dbhub* (Bytebase) conectam PostgreSQL, MySQL, SQLite e outros. **Regra de ouro:** use um usuário do banco com permissão **somente de leitura** e, de preferência, uma cópia/réplica, nunca o banco de produção com escrita liberada.

**Recursos:**
- [mcp-toolbox (Google)](https://github.com/googleapis/mcp-toolbox)
- [dbhub (Bytebase)](https://github.com/bytebase/dbhub)

### 5.8 Slack — mensagens e canais

- [ ] Concluído

> Ler canais, buscar histórico e enviar mensagens.

O *slack-mcp-server* usa um token de um Slack App ou da sua sessão, conforme o README. Útil para resumir canais e preparar respostas. Comece somente com leitura e, ao permitir envio de mensagens, mantenha a aprovação manual: uma mensagem enviada por engano não pode ser desfeita.

**Recursos:**
- [Slack MCP Server](https://github.com/korotovsky/slack-mcp-server)

### 5.9 Projeto integrador: juntando todo o stack

- [ ] Concluído

> Um desafio final que usa o que você aprendeu.

**Ideia:** um "assistente de rotina". O **Docker** sobe Ollama, Open WebUI e n8n. No **n8n**, um workflow agendado pega seus itens do GitHub ou do Notion, pede à **IA** um resumo e envia para você. Via **MCP**, o app de IA consulta seus arquivos e repositórios sob demanda.

Faça em etapas pequenas: primeiro o resumo manual no Open WebUI; depois o workflow no n8n; por fim as integrações. Documente o que fez (um arquivo de texto simples ajuda) — é assim que você aprende de verdade.

✅ **Como saber que deu certo:** Você tem pelo menos um fluxo de ponta a ponta funcionando sozinho, e consegue explicar o papel de cada peça.

> 💡 **Dica:** Comece pelos mais estáveis e simples: Filesystem e GitHub. Use sempre credenciais com o mínimo de permissão (somente leitura) enquanto estiver testando.

---

## P1. ✍️ Chat de Histórias

*Ollama + Dolphin 3.0 + n8n — escreva histórias com a IA e salve tudo em Markdown*

- **Categoria:** Projeto prático
- **Nível:** Intermediário
- **Duração estimada:** 1 fim de semana

Neste projeto você monta um **chat de escrita criativa** que roda inteiro no seu computador. Você conversa com um modelo de IA (o **Dolphin 3.0**, rodando no **Ollama**) que age como co-autor: você dá a ideia, ele escreve o trecho, você pede ajustes e a história avança. O **n8n** faz a ligação entre o chat e o modelo e, a cada resposta, **grava o texto em um arquivo Markdown** (.md) numa pasta do seu computador. Nada sai da sua máquina.

### P1.1 O que vamos construir

- [ ] Concluído

> Um "caderno de rascunhos" automático: você conversa, a IA escreve, o n8n arquiva.

**O resultado final:** você abre uma janela de chat no navegador, escreve algo como "Comece uma história de mistério numa cidade litorânea" e recebe um trecho. Você segue conversando ("agora apareça um vilão", "reescreva em tom mais sombrio") e, ao mesmo tempo, uma pasta no seu computador vai recebendo um arquivo `.md` com a história.

**As peças:**
• **Dolphin 3.0** — o modelo de IA que escreve.
• **Ollama** — o programa que roda o modelo.
• **n8n** — oferece a tela de chat, guarda a memória da conversa e salva os arquivos.
• **Docker** — roda tudo organizado.
• **Markdown** — formato de texto simples (títulos com #, negrito com **) que abre em qualquer editor.

**Antes de começar** você precisa ter feito os tópicos *Docker*, *Modelos de IA* (pelo menos o Ollama) e *n8n* deste guia, ao menos até conseguir abrir o n8n em `http://localhost:5678`.

✅ **Como saber que deu certo:** Você consegue explicar o caminho de uma mensagem: chat → n8n → Ollama/Dolphin → resposta no chat + arquivo .md.

### P1.2 Conhecendo o Dolphin 3.0

- [ ] Concluído

> Um modelo de linguagem de uso geral, ajustado para seguir bem as instruções que você escreve — por isso funciona bem como "personagem" de co-autor.

- **O que é:** O Dolphin 3.0 é uma versão do Llama 3.1 de 8 bilhões de parâmetros, ajustada pelo grupo Cognitive Computations. Na biblioteca do Ollama ele aparece como `dolphin3`.
- **Tamanho e memória:** A versão padrão (`dolphin3`, quantização q4) pesa cerca de 4,9 GB e aceita contexto de até 128 mil tokens. Na prática, 16 GB de RAM é o confortável; com 8 GB ele roda, mas apertado. Existem versões maiores e mais precisas (`q8_0` ≈ 8,5 GB; `fp16` ≈ 16 GB).
- **Por que serve para histórias:** Ele é 'direcionável': obedece bem a um prompt de sistema (as regras do seu co-autor), sem ficar dando sermões nem se recusando a trabalhar com temas dramáticos comuns na ficção (conflito, vilões, tragédia).
- **Responsabilidade:** Por ser menos restritivo que serviços comerciais, o conteúdo gerado é de responsabilidade de quem usa. Rodando localmente, ninguém mais vê o que você escreve; ainda assim, respeite a lei e use com bom senso.
- **Limites:** Modelos de 8B erram fatos, esquecem detalhes de histórias longas e podem repetir expressões. Veja o passo de ajustes de qualidade.

**Recursos:**
- [dolphin3 na biblioteca do Ollama](https://ollama.com/library/dolphin3)
- [Tags e tamanhos do dolphin3](https://ollama.com/library/dolphin3/tags)

### P1.3 Preparar o ambiente (pasta, Docker e modelo)

- [ ] Concluído

> Vamos criar a pasta onde as histórias serão gravadas e deixar o n8n enxergando essa pasta.

**1. Crie uma pasta** chamada `historias` ao lado do seu `docker-compose.yml` (a mesma pasta do tópico de Docker).

**2. Ajuste o serviço `n8n`** do Compose, acrescentando a linha de volume da pasta e a variável que libera essa pasta para o n8n. Os caminhos à direita dos dois pontos (`/home/node/historias`) são os caminhos *dentro do container*: é esse caminho que você usará no n8n.

**3. Recrie os containers e baixe o modelo.** Depois do `pull` (alguns GB), teste o modelo direto no terminal para ver se responde em português.

```yaml
  n8n:
    image: docker.n8n.io/n8nio/n8n
    ports:
      - "5678:5678"
    environment:
      - N8N_RESTRICT_FILE_ACCESS_TO=/home/node/historias
      - GENERIC_TIMEZONE=America/Sao_Paulo
    volumes:
      - n8n_data:/home/node/.n8n
      - ./historias:/home/node/historias
```

```bash
docker compose up -d
docker exec -it ollama ollama pull dolphin3
docker exec -it ollama ollama run dolphin3
```

✅ **Como saber que deu certo:** No chat do terminal, você escreve "Escreva dois parágrafos sobre um farol abandonado" e recebe um texto em português. Para sair, digite `/bye`.

⚠️ **Erro comum:** Mais tarde o n8n pode recusar gravar com "file is not writable". Isso quase sempre é incompatibilidade entre o caminho liberado na variável `N8N_RESTRICT_FILE_ACCESS_TO` e a pasta montada: os dois precisam usar o caminho do container (`/home/node/historias`), e é preciso recriar o container depois de mudar variáveis (`docker compose down` e `up -d`). Se o Ollama estiver instalado direto no Windows em vez de no Docker, rode `ollama pull dolphin3` sem o `docker exec`.

**Recursos:**
- [n8n — Read/Write Files from Disk](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.readwritefile)

### P1.4 Montar o chat no n8n (versão mínima)

- [ ] Concluído

> Primeiro faça o chat funcionar, sem salvar nada. Três blocos ligados: gatilho de chat → agente → modelo.

**1.** No n8n, crie um workflow novo e adicione o node *Chat Trigger* ("When chat message received"). Nas opções, ative *Make Chat Publicly Available* (assim ele ganha uma página de chat própria) e renomeie o node para `Chat`.

**2.** Adicione o node *AI Agent* e ligue-o ao Chat. Em *Source for Prompt*, deixe que ele leia a mensagem do chat (opção do Chat Trigger). Em *System Message* cole o prompt do próximo passo.

**3.** No conector *Chat Model* do agente, escolha *Ollama Chat Model*. Crie a credencial com a URL `http://ollama:11434` (se tudo está no mesmo Compose) e selecione o modelo `dolphin3`. Em *Options*, ajuste: **Temperature** 0,8 e **Context Window Length** 8192.

**4.** No conector *Memory* do agente, adicione *Simple Memory* (ou "Window Buffer Memory") para o agente lembrar o que já foi escrito. Defina o tamanho da janela em cerca de 20 mensagens e use o `sessionId` do Chat Trigger como chave da sessão.

Se a sua versão do n8n reclamar que o agente precisa de ao menos uma ferramenta, adicione a *Calculator* (não será usada) ou troque o agente por uma *Basic LLM Chain* com *Chat Memory Manager*.

- **Chat Trigger:** O node que cria a janelinha de chat e dispara o fluxo a cada mensagem. Entrega o texto em `chatInput` e um identificador da conversa em `sessionId`.
- **AI Agent:** Um node que usa um modelo de IA para responder (e, se houver ferramentas, decidir quando usá-las). Aqui ele só conversa.
- **Prompt de sistema:** Instruções fixas que definem o papel da IA. O usuário não vê, mas o modelo as segue em toda resposta.
- **Memória (Simple Memory):** Guarda as últimas mensagens da conversa e as reenvia ao modelo, que por si só não lembra de nada entre uma pergunta e outra.
- **Sessão:** Uma conversa específica. O `sessionId` separa histórias diferentes para a memória não misturá-las.
- **Contexto (janela de contexto):** O limite de texto que o modelo consegue considerar de uma vez (prompt + memória + resposta). Passou disso, ele esquece o começo.

✅ **Como saber que deu certo:** Clique em *Open chat* no canto inferior do editor, escreva "Oi, você é um escritor?" e a resposta aparece.

⚠️ **Erro comum:** "Connection refused" ao chamar o Ollama: a URL da credencial está errada para o seu cenário (Ollama no mesmo Compose: `http://ollama:11434`; Ollama no Windows/Mac e n8n em Docker: `http://host.docker.internal:11434`). "Model not found": o `pull` do passo anterior não terminou ou o nome está diferente — confira com `ollama list`.

**Recursos:**
- [n8n — Chat Trigger](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-langchain.chattrigger/)
- [n8n — AI Agent](https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.agent/)

### P1.5 O prompt do co-autor (o coração do projeto)

- [ ] Concluído

> Os modelos Dolphin seguem muito bem o "prompt de sistema": um texto fixo que define quem a IA é e como deve se comportar. É aqui que a qualidade da história nasce.

Cole o texto abaixo no campo *System Message* do agente e depois adapte ao seu gosto (gênero, tom, tamanho dos trechos).

- **Dica 1 — Abertura:** Na primeira mensagem, dê o essencial: gênero, época, lugar, protagonista, tom. Ex.: 'Mistério gótico em 1890, Londres. Protagonista: uma legista chamada Clara. Tom: sombrio e lento.'
- **Dica 2 — Mantenha a ficha:** A cada algumas rodadas, lembre fatos importantes: '[Lembre-se: Clara tem medo de fogo e o assassino é canhoto]'. Modelos pequenos esquecem detalhes.
- **Dica 3 — Direcione:** Peça o próximo passo em vez de deixar tudo solto: 'Agora ela encontra uma carta rasgada', 'Escreva a cena do jantar apenas com diálogo'.

```text
Você é um co-autor de ficção, experiente e criativo. Escreva SEMPRE em português do Brasil.

REGRAS:
- Escreva em prosa narrativa, com diálogos quando fizer sentido. Nunca use listas.
- Cada resposta deve ter de 3 a 5 parágrafos e continuar exatamente de onde a história parou.
- Respeite personagens, lugares, nomes e fatos já estabelecidos na conversa. Não os contradiga.
- Mostre em vez de explicar: use ações, falas e detalhes sensoriais.
- Termine sempre em um ponto de tensão ou curiosidade, sem encerrar a história por conta própria.
- Siga o tom e o gênero pedidos pelo autor (eu).
- Se eu pedir uma mudança ("mais sombrio", "reescreva"), refaça apenas o trecho pedido.
- Não comente o que está fazendo, não peça desculpas e não fale como assistente. Entregue só o texto da história.
- Se eu escrever entre colchetes [assim], é uma instrução para você, não parte da história.
```

✅ **Como saber que deu certo:** Pedindo "Comece uma história de terror em uma casa na serra", a resposta vem em português, em prosa, com 3–5 parágrafos, sem comentar o que está fazendo.

⚠️ **Erro comum:** Se a IA responder em inglês ou virar "assistente" ("Claro! Aqui está..."), reforce no prompt: "Responda SOMENTE em português do Brasil e entregue apenas o texto da história".

### P1.6 Salvar a história em Markdown automaticamente

- [ ] Concluído

> A cada resposta, o n8n monta um trecho de Markdown e o acrescenta ao final de um arquivo do dia.

**Ideia:** o agente responde ao chat normalmente; ao mesmo tempo, um segundo caminho prepara o texto e grava no arquivo. Para o chat não depender desse segundo caminho, no *Chat Trigger* ajuste *Response Mode* para *Using Response Nodes* e adicione um node *Respond to Chat* ligado à saída do agente (campo `output`). Os nomes exatos dos nodes podem variar um pouco conforme a versão do n8n.

**Monte o caminho do arquivo** saindo da saída do AI Agent (uma segunda ligação, em paralelo ao Respond to Chat):

**a)** node *Code* (JavaScript): prepara o texto e o nome do arquivo (código abaixo).
**b)** node *Convert to File*, operação *Convert to Text File*: transforma o campo `markdown` em um arquivo.
**c)** node *Read/Write Files from Disk*, operação *Write File to Disk*: em *File Path and Name* use a expressão `{{ $('Code').item.json.arquivo }}` e, em *Options*, ative **Append** para acrescentar sem apagar o que já existe.

O código cria um arquivo por dia e por sessão (ex.: `/home/node/historias/2026-10-09-a1b2c3d4.md`). Cada rodada vira: sua instrução em citação (`>`), o trecho escrito pela IA, e uma linha separadora.

```javascript
const pedido = $('Chat').first().json.chatInput;
const sessao = String($('Chat').first().json.sessionId).slice(0, 8);
const texto = $input.first().json.output;
const hoje = new Date().toISOString().slice(0, 10);

const md = "\n> **Pedido:** " + pedido + "\n\n" + texto + "\n\n---\n";

return [{ json: {
  arquivo: "/home/node/historias/" + hoje + "-" + sessao + ".md",
  markdown: md
} }];
```

✅ **Como saber que deu certo:** Depois de duas ou três mensagens no chat, a pasta `historias` do seu computador contém um arquivo `.md`; ao abri-lo num editor, você vê os pedidos em citação e os trechos da história.

⚠️ **Erro comum:** Erro "The file is not writable": revise o caminho (precisa começar por `/home/node/historias`), a variável `N8N_RESTRICT_FILE_ACCESS_TO` e se o container foi recriado. Em n8n 2.x, se persistir, confira também `N8N_BLOCK_FILE_ACCESS_TO_N8N_FILES`. Erro "Cannot read properties of undefined" no Code: o nome do node do gatilho não é `Chat` (o nome dentro de `$('...')` precisa ser idêntico) ou o campo de saída do agente não se chama `output` — veja a saída do agente.

**Recursos:**
- [n8n — Convert to File](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.converttofile/)
- [n8n — Code node](https://docs.n8n.io/code/code-node/)
- [Guia de Markdown](https://www.markdownguide.org/basic-syntax/)

### P1.7 Teste de ponta a ponta

- [ ] Concluído

> Um roteiro para validar que tudo funciona junto.

**Roteiro:** (1) ative o workflow (chave no canto superior direito); (2) abra a URL do chat (aparece no Chat Trigger); (3) envie: *"Comece um conto de ficção científica: uma engenheira acorda sozinha numa estação espacial."*; (4) envie: *"Ela encontra uma mensagem gravada. Escreva a cena."*; (5) envie: *"[Lembre-se: o nome dela é Marina] Agora ela abre a porta da sala de máquinas."*

**Confira:** a história mantém a mesma personagem e o mesmo tom, e o arquivo do dia tem as três rodadas, em ordem.

✅ **Como saber que deu certo:** O chat responde em até alguns segundos (depende do seu computador) e o arquivo `.md` tem as três rodadas.

⚠️ **Erro comum:** Muito lento? É normal em computadores sem GPU: cada resposta pode levar de 20 s a alguns minutos. Reduza a janela de contexto para 4096, escreva trechos menores (peça "2 parágrafos") ou use um modelo menor.

### P1.8 Ajustes de qualidade

- [ ] Concluído

> Pequenos ajustes que melhoram muito a escrita de um modelo de 8B.

- **Temperature (criatividade):** Entre 0,7 e 1,0 para ficção. Valores baixos deixam o texto previsível; valores altos demais viram texto sem sentido.
- **Context Window (memória do modelo):** Quanto texto o modelo 'enxerga' de uma vez. Histórias longas precisam de 8192 ou mais, mas isso consome mais RAM e deixa mais lento.
- **Tamanho da memória do chat:** No Simple Memory, uma janela maior lembra mais mensagens, mas pode estourar o contexto do modelo. Equilibre os dois valores.
- **Repetição:** Se a IA repete frases, aumente levemente a temperatura, acrescente no prompt 'evite repetir expressões e comece cada parágrafo de forma diferente' ou, nas opções do Ollama, aumente a penalidade de repetição (Repeat Penalty ≈ 1,1).
- **Histórias longas:** A cada capítulo, peça 'faça um resumo curto da história até aqui' e guarde esse resumo; ele serve de 'lembrete' para continuar mais tarde sem enviar tudo.
- **Mais qualidade:** Se tiver RAM de sobra, teste a versão `dolphin3:8b-llama3.1-q8_0` (mais precisa que a padrão).

### P1.9 Evoluções do projeto

- [ ] Concluído

> Ideias para ir além quando a versão básica estiver funcionando.

**Ficha da história:** um arquivo `ficha.md` com personagens, lugares e regras do mundo, lido pelo n8n (node *Read File*) e colocado no prompt de cada rodada. É a melhor forma de a IA "lembrar" de tudo.

**Retomar uma história:** um segundo workflow que lê o arquivo `.md` existente e o envia como contexto para continuar em outro dia.

**Um arquivo por história:** peça um título na primeira mensagem (ex.: "/titulo O Farol") e use-o no nome do arquivo.

**Capítulos:** comande "[Encerre o capítulo e dê um título]" e grave cada capítulo em um arquivo.

**Backup e versionamento:** a pasta `historias` pode ser versionada com Git ou sincronizada com a nuvem.

**Alternativa mais simples:** o Open WebUI (tópico Modelos de IA) também conversa com o Dolphin e tem exportação de conversas. Use-o se quiser só escrever; o n8n vale quando você quer automatizar (salvar, resumir, publicar).

### P1.10 Problemas comuns (checklist)

- [ ] Concluído

> Se algo não funcionar, percorra esta lista na ordem.

**1. O Docker está aberto?** `docker compose ps` deve mostrar ollama e n8n rodando.
**2. O modelo existe?** `docker exec -it ollama ollama list` deve listar `dolphin3`.
**3. O n8n alcança o Ollama?** Teste a credencial no n8n (botão de teste) e revise a URL.
**4. O workflow está ativo e você usa a URL do chat certa?**
**5. A resposta chega mas não grava?** Veja a aba de execuções: em qual node deu erro? Normalmente é o caminho do arquivo.
**6. Está muito lento ou travando?** Menos contexto, trechos menores, ou feche outros programas pesados.
**7. A IA esquece detalhes?** Use a ficha da história e lembretes em colchetes.

⚠️ **Erro comum:** Ao mexer em variáveis de ambiente do Compose, apenas reiniciar o container não basta: use `docker compose down` e depois `docker compose up -d`.

**Recursos:**
- [Comunidade n8n](https://community.n8n.io)
- [Documentação do Ollama](https://github.com/ollama/ollama/tree/main/docs)

> 💡 **Dica:** Faça primeiro a versão mínima (chat conversando com o modelo) e só depois acrescente o salvamento em arquivo. Se algo quebrar, você sabe exatamente qual parte causou o problema.

---

## P2. 📰 Resumo Diário

*n8n + Ollama + Telegram — notícias resumidas no seu celular toda manhã*

- **Categoria:** Projeto prático
- **Nível:** Iniciante → Intermediário
- **Duração estimada:** 1 dia

Todo dia, no horário que você escolher, o n8n busca as notícias de alguns sites (via **RSS**), pede a uma IA local para resumir em poucos tópicos e envia a mensagem para o seu **Telegram**. É o melhor primeiro projeto de automação: pequeno, útil de verdade e usa quase tudo que você aprendeu no tópico de n8n.

### P2.1 Conceitos: RSS, bot e agendamento

- [ ] Concluído

> Três ideias simples formam o projeto.

**Fluxo:** Schedule Trigger → RSS Read → (limitar e juntar as notícias) → IA resume → Telegram envia.

- **RSS:** Um 'endereço' que muitos sites oferecem com a lista das últimas notícias em formato fácil para programas lerem. Procure por 'RSS' ou 'feed' no site, ou teste adicionando /feed ao endereço.
- **Bot do Telegram:** Uma 'conta de robô' que você cria no próprio Telegram, com um token (senha). O n8n usa esse token para enviar mensagens para você.
- **Schedule Trigger:** O gatilho do n8n que dispara o fluxo em horários definidos (por exemplo, todo dia às 8h).

### P2.2 Criar o bot no Telegram e a credencial no n8n

- [ ] Concluído

> Cinco minutos no celular e no n8n.

**1.** No Telegram, procure por **@BotFather**, envie `/newbot` e siga as perguntas (nome e usuário do bot). Ele devolve um **token**: trate como senha.

**2.** Abra uma conversa com o seu novo bot e envie "oi".

**3.** No n8n: Credentials → Create → *Telegram API* → cole o token. Salve (ele testa a conexão).

**4. Descobrir o seu chat id:** abra no navegador o endereço abaixo (troque pelo seu token), procure por `"chat":{"id":123456789` e anote o número. Faça isso em um computador privado: o token fica visível no endereço.

```bash
https://api.telegram.org/botSEU_TOKEN/getUpdates
```

✅ **Como saber que deu certo:** Você tem o token salvo no n8n e anotou o seu chat id.

⚠️ **Erro comum:** A resposta de `getUpdates` vazia significa que você ainda não enviou nenhuma mensagem ao bot. Envie "oi" e atualize a página.

**Recursos:**
- [n8n — Telegram](https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.telegram/)
- [Telegram — BotFather](https://core.telegram.org/bots/features#botfather)

### P2.3 Buscar as notícias

- [ ] Concluído

> Ler o feed e deixar só o que interessa.

**1.** Crie um workflow com o node *Schedule Trigger* (por enquanto, deixe para testar manualmente). **2.** Adicione o node *RSS Feed Read* e cole o endereço do feed. **3.** Adicione *Limit* e mantenha só os 10 primeiros itens. **4.** Adicione *Aggregate* (juntar todos os itens em um só) para a IA receber tudo de uma vez. **5.** Adicione um node *Code* para montar um texto simples com título e resumo de cada item.

```javascript
const itens = $input.first().json.data || [];
const linhas = itens.map((n, i) => (i + 1) + ". " + n.title + " — " + (n.contentSnippet || "").slice(0, 200));
return [{ json: { noticias: linhas.join("\n") } }];
```

✅ **Como saber que deu certo:** Executando até o Code, a saída tem um campo `noticias` com uma lista numerada de manchetes.

⚠️ **Erro comum:** Se o campo `data` não existir, abra a saída do Aggregate e confira o nome do campo (depende da configuração do node). Ajuste o código para esse nome.

**Recursos:**
- [n8n — RSS Feed Read](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.rssfeedread/)

### P2.4 Resumir com a IA local

- [ ] Concluído

> Um prompt claro faz toda a diferença.

Adicione o node *Basic LLM Chain* com *Ollama Chat Model* (modelo `llama3.2` ou `qwen2.5:7b`, que escreve bem em português). No prompt, use a expressão para inserir as notícias:

```text
Você é um editor de notícias. Com base na lista abaixo, escreva em português do Brasil:
1) Um resumo de até 5 tópicos curtos com os fatos mais importantes.
2) Uma frase final com o que merece atenção hoje.
Não invente informações que não estejam na lista.

NOTÍCIAS:
{{ $json.noticias }}
```

✅ **Como saber que deu certo:** A saída do node traz o texto em tópicos, em português, sem fatos que não estavam na lista.

⚠️ **Erro comum:** Modelos pequenos às vezes "inventam" detalhes. A instrução "não invente" ajuda, mas leia o resumo com senso crítico e use o link original para confirmar o que importa.

### P2.5 Enviar para o Telegram e agendar

- [ ] Concluído

> Fechar o ciclo e deixar rodando sozinho.

Adicione o node *Telegram* → operação *Send Message*, informe seu *Chat ID* e, em *Text*, a expressão com o texto da IA (campo `text` da saída do chain). Ajuste o *Schedule Trigger* (ex.: todos os dias às 8h) e **ative o workflow**. Para o horário respeitar o seu fuso, mantenha `GENERIC_TIMEZONE=America/Sao_Paulo` no Compose do n8n.

✅ **Como saber que deu certo:** Executando manualmente, a mensagem chega no seu Telegram. No dia seguinte, ela chega sozinha no horário.

⚠️ **Erro comum:** "Chat not found": o id está errado ou você não iniciou a conversa com o bot. O workflow só roda sozinho se estiver **ativado**, e o computador e o Docker precisam estar ligados.

### P2.6 Evoluções

- [ ] Concluído

> Ideias para deixar o projeto ainda melhor.

• **Vários feeds** (um RSS Read para cada site) juntados com *Merge*.
• **Filtro por palavras-chave** (node Filter) para só ver o que interessa.
• **Arquivo diário em Markdown:** grave o resumo em `diario/AAAA-MM-DD.md`, como no projeto Chat de Histórias.
• **Modelo melhor só no resumo final:** use um modelo de nuvem para a etapa de resumo e o local para o restante.
• **Pergunte ao resumo:** mande o resumo ao Open WebUI ou a um agente para você fazer perguntas sobre ele.

> 💡 **Dica:** Comece com apenas um feed e poucas notícias. Quando funcionar, aumente. Resumir 50 notícias de uma vez estoura o contexto de modelos pequenos.

---

## P3. 📚 Chat com Documentos (RAG)

*Ollama + Qdrant + n8n — pergunte aos seus PDFs e anotações*

- **Categoria:** Projeto prático
- **Nível:** Intermediário → Avançado
- **Duração estimada:** 1 semana

Uma IA não conhece os **seus** documentos. A técnica **RAG** (Retrieval-Augmented Generation, geração com busca) resolve isso: seus textos são cortados em pedaços, transformados em números (**embeddings**) e guardados em um banco especial (**Qdrant**). Quando você pergunta, o sistema busca os trechos mais parecidos com a pergunta e entrega à IA, que responde com base neles. Tudo local, ideal para contratos, manuais, anotações e estudos.

### P3.1 Entendendo o RAG (sem mistério)

- [ ] Concluído

> Analogia: a IA é um estudante muito inteligente, mas que nunca leu o seu material. O RAG entrega a ele só as páginas certas antes de cada pergunta ("prova com consulta").

**Dois fluxos:** (1) *Ingestão* — lê os documentos, corta, gera embeddings e salva no Qdrant (feito uma vez, ou a cada documento novo); (2) *Chat* — recebe a pergunta, busca no Qdrant e responde.

- **Chunk (pedaço):** Trecho de texto (por exemplo, 800 caracteres) em que o documento é cortado, para a busca ser precisa.
- **Embedding:** Uma lista de números que representa o 'significado' de um texto. Textos com significado parecido ficam com números parecidos. Quem gera isso é um modelo próprio de embeddings (ex.: nomic-embed-text).
- **Banco vetorial:** Banco de dados que guarda embeddings e acha os mais parecidos com a sua pergunta. Aqui usamos o Qdrant.
- **Recuperação (retrieval):** Etapa em que o sistema busca os chunks mais relevantes para a pergunta.
- **Geração:** A IA escreve a resposta usando a pergunta + os chunks encontrados.

### P3.2 Subir o Qdrant e o modelo de embeddings

- [ ] Concluído

> Acrescentar duas peças ao seu stack.

Adicione o serviço abaixo ao `docker-compose.yml` (e o volume `qdrant_data` na seção `volumes`), suba com `docker compose up -d` e baixe o modelo de embeddings.

Dica: o projeto *Self-hosted AI Starter Kit*, mantido pelo n8n, já reúne n8n + Ollama + Qdrant + Postgres em um Compose pronto; serve de referência.

```bash
  qdrant:
    image: qdrant/qdrant
    ports:
      - "6333:6333"
    volumes:
      - qdrant_data:/qdrant/storage
```

```bash
docker compose up -d
docker exec -it ollama ollama pull nomic-embed-text
```

✅ **Como saber que deu certo:** Abrir `http://localhost:6333/dashboard` mostra o painel do Qdrant, e `ollama list` inclui o `nomic-embed-text`.

**Recursos:**
- [Qdrant — início rápido](https://qdrant.tech/documentation/quickstart/)
- [Self-hosted AI Starter Kit](https://github.com/n8n-io/self-hosted-ai-starter-kit)

### P3.3 Fluxo 1: ingestão dos documentos

- [ ] Concluído

> Colocar o conhecimento no Qdrant.

**Pasta de entrada:** monte uma pasta `documentos` no n8n (mesmo método da pasta `historias` no projeto Chat de Histórias, liberando o caminho em `N8N_RESTRICT_FILE_ACCESS_TO`) e coloque nela alguns PDFs ou arquivos .md/.txt.

**Montagem:** *Manual Trigger* → *Read/Write Files from Disk* (ler os arquivos) → *Extract From File* (PDF para texto, quando for PDF) → *Qdrant Vector Store* com a operação **Insert Documents**.

**Conectores do Qdrant Vector Store:** *Embeddings Ollama* (modelo `nomic-embed-text`, URL `http://ollama:11434`) e *Default Data Loader* com um *Recursive Character Text Splitter* (tamanho do pedaço 800, sobreposição 100). Credencial do Qdrant: URL `http://qdrant:6333`. Defina o nome da *coleção*, por exemplo `meus_documentos`.

✅ **Como saber que deu certo:** Após executar, o painel do Qdrant mostra a coleção `meus_documentos` com centenas de "pontos" (chunks).

⚠️ **Erro comum:** PDF escaneado (imagem) não tem texto: a extração volta vazia. Precisa de OCR antes. Rodar a ingestão duas vezes duplica os chunks; apague a coleção no painel antes de reimportar.

**Recursos:**
- [n8n — Qdrant Vector Store](https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.vectorstoreqdrant/)

### P3.4 Fluxo 2: o chat que consulta a base

- [ ] Concluído

> Um agente que, antes de responder, consulta o Qdrant.

**Montagem:** *Chat Trigger* → *AI Agent* com *Ollama Chat Model* (ou modelo de nuvem), *Simple Memory* e, em **Tool**, o node *Qdrant Vector Store* em modo de ferramenta (*Retrieve as Tool*/"Retrieve Documents (As Tool for AI Agent)").

**Regras importantes:** use a **mesma coleção** e o **mesmo modelo de embeddings** da ingestão. Dê à ferramenta um nome e uma descrição claros (ex.: *base_de_conhecimento* — "Busca trechos nos documentos do usuário. Use sempre que a pergunta for sobre os documentos").

```bash
Você responde perguntas usando SOMENTE os trechos retornados pela ferramenta base_de_conhecimento.
- Sempre consulte a ferramenta antes de responder.
- Se os trechos não trouxerem a resposta, diga: "Não encontrei isso nos documentos."
- Responda em português do Brasil, de forma direta, e cite de qual documento veio a informação.
```

✅ **Como saber que deu certo:** Perguntando algo que está nos documentos, a resposta traz a informação correta. Perguntando algo que NÃO está, a IA diz que não encontrou.

⚠️ **Erro comum:** Se o agente não usa a ferramenta, o modelo local pode não suportar bem *tool calling*: teste com um modelo de nuvem. Se as respostas vêm erradas, os chunks recuperados provavelmente não são os certos (veja o próximo passo).

### P3.5 Avaliar e melhorar a qualidade

- [ ] Concluído

> RAG ruim responde com confiança, mas errado. Meça.

- **Teste de 10 perguntas:** Escreva 10 perguntas cuja resposta você conhece e confira cada uma. Anote em quantas a IA acertou.
- **Tamanho do chunk:** Chunks muito pequenos perdem contexto; muito grandes diluem a busca. Teste 500, 800 e 1200.
- **Quantidade de trechos:** Aumentar o 'Limit' (quantos chunks a busca devolve) ajuda perguntas amplas, mas enche o contexto do modelo.
- **Metadados:** Guarde nome do arquivo e página junto a cada chunk. Facilita citar a fonte e filtrar por documento.

### P3.6 Atualização, segurança e evoluções

- [ ] Concluído

> Manter a base viva e proteger o que é sensível.

**Atualizar:** um segundo trigger (*Schedule*) que reprocessa só arquivos novos ou modificados. **Privacidade:** se os documentos são sensíveis, mantenha chat e embeddings 100% locais; usar modelo de nuvem no chat envia os trechos recuperados ao provedor. **Evoluções:** várias coleções (uma por assunto), interface de upload (Form Trigger), citar página e link do arquivo, e usar a mesma base no Open WebUI.

> 💡 **Dica:** Teste com poucos documentos e com perguntas cuja resposta você já conhece. É a única forma de saber se a busca está trazendo os trechos certos.

---

## P4. 🧑‍⚖️ Mesa de Especialistas

*Várias IAs respondem juntas e um juiz consolida — n8n com Ollama + nuvem*

- **Categoria:** Projeto prático
- **Nível:** Intermediário → Avançado
- **Duração estimada:** 2–3 dias

Você faz **uma pergunta** e o n8n a envia, ao mesmo tempo, para **várias IAs diferentes** (por exemplo, dois modelos locais e um de nuvem). Depois, uma IA "juíza" lê todas as respostas (sem saber de qual modelo veio cada uma), compara e entrega a melhor resposta final, apontando divergências. É uma forma ótima de aprender o comportamento de cada modelo e de reduzir erros.

### P4.1 A ideia e quando vale a pena

- [ ] Concluído

> Como pedir a opinião de vários especialistas antes de decidir.

**Por que funciona:** modelos diferentes erram em coisas diferentes. Quando todos concordam, a chance de a resposta estar certa aumenta; quando divergem, você sabe que precisa verificar.

**Fluxo:** Chat → (ramo A: modelo local 1) + (ramo B: modelo local 2) + (ramo C: modelo de nuvem) → Merge → Code (anonimiza e monta o texto) → Juiz → resposta no chat.

**Custos e tempo:** cada pergunta vira 4 chamadas. Modelos locais são gratuitos, mas lentos; os de nuvem cobram por token. Defina um limite de gasto no provedor.

**Bom para:** decisões, análises, revisão de textos, conferir fatos, comparar modelos. **Desnecessário para:** perguntas simples.

- **Ensemble (conjunto):** Usar vários modelos para a mesma tarefa e combinar os resultados. A ideia é a mesma de consultar vários médicos: os erros de um tendem a ser corrigidos pelos outros.
- **LLM como juiz:** Usar uma IA para avaliar respostas de outras IAs. Funciona bem para comparar e resumir, mas o juiz também pode errar.
- **Processamento paralelo:** Executar várias coisas ao mesmo tempo em vez de uma depois da outra. No n8n, basta ligar um node a vários nodes seguintes.
- **Viés de posição/marca:** IAs tendem a preferir a primeira resposta ou a de um modelo 'famoso'. Por isso embaralhamos e escondemos os nomes (anonimizar) antes de julgar.
- **Alucinação:** Quando a IA inventa algo com muita confiança. Comparar vários modelos ajuda a perceber quando isso acontece: se cada um diz uma coisa, desconfie.

### P4.2 Preparar os modelos

- [ ] Concluído

> Escolha de 3 "especialistas" com perfis diferentes.

**Sugestão:** `llama3.2` ou `qwen2.5:7b` (local), `dolphin3` (local) e um modelo de nuvem à sua escolha (Claude, GPT ou Gemini) para o ramo C. Para a juíza, use o modelo mais forte que você tiver.

**Memória do computador:** o Ollama carrega os modelos um de cada vez e vai trocando; com pouca RAM, isso deixa tudo lento. É normal na primeira pergunta. Se tiver RAM de sobra, a variável `OLLAMA_MAX_LOADED_MODELS` permite manter mais de um modelo carregado.

Em *Credentials*, crie as credenciais da nuvem com a chave de API (veja o passo de APIs no tópico Modelos de IA).

```bash
docker exec -it ollama ollama pull llama3.2
docker exec -it ollama ollama pull dolphin3
```

✅ **Como saber que deu certo:** `ollama list` mostra os dois modelos locais e a credencial da nuvem passou no teste de conexão do n8n.

### P4.3 Montar os três ramos em paralelo

- [ ] Concluído

> Mesma pergunta, três respostas.

**1.** *Chat Trigger* renomeado para `Chat`, com *Response Mode: Using Response Nodes*. **2.** Ligue a saída do Chat a **três** nodes *Basic LLM Chain* (cada um com seu Chat Model). Em todos, o prompt é a expressão `{{ $('Chat').item.json.chatInput }}`. **3.** Junte as três saídas em um node *Merge* com três entradas (Number of Inputs = 3, modo *Append*).

Opcional: no mesmo prompt dos três, acrescente "Responda em português, de forma objetiva, em no máximo 8 linhas" para a comparação ficar justa.

✅ **Como saber que deu certo:** Ao testar, o Merge entrega 3 itens, um por modelo, na ordem das entradas.

⚠️ **Erro comum:** Se um ramo falhar (por exemplo, a chave de API está errada), o Merge pode esperar para sempre. Nas configurações do node com falha, ative *On Error → Continue* para o fluxo seguir com as outras respostas.

### P4.4 Anonimizar e montar o texto para o juiz

- [ ] Concluído

> Esconder o nome dos modelos evita que a juíza favoreça um deles.

Adicione um node *Code* depois do Merge:

```javascript
const itens = $input.all();
const letras = ["A", "B", "C"];
let texto = "";
itens.forEach((it, i) => {
  texto += "RESPOSTA " + letras[i] + ":\n" + (it.json.text || "(sem resposta)") + "\n\n";
});
return [{ json: {
  pergunta: $('Chat').first().json.chatInput,
  respostas: texto
} }];
```

✅ **Como saber que deu certo:** A saída do Code tem os campos `pergunta` e `respostas`, com as respostas rotuladas A, B e C.

⚠️ **Erro comum:** Se o texto de cada modelo vier em outro campo (por exemplo `output`), troque `it.json.text` pelo nome certo — veja a saída do Merge.

### P4.5 A juíza e a resposta final

- [ ] Concluído

> Uma última IA lê tudo e decide.

Adicione um *Basic LLM Chain* com o seu melhor modelo, seguido de um *Respond to Chat* com o texto do juiz. Prompt do juiz:

```text
Você é um juiz imparcial. Abaixo estão uma pergunta e três respostas independentes (A, B e C).

PERGUNTA:
{{ $json.pergunta }}

{{ $json.respostas }}

Tarefa:
1) Aponte em 2 a 3 linhas onde as respostas concordam e onde divergem.
2) Indique qual resposta é a mais correta e por quê (se houver erro factual, diga qual).
3) Escreva a RESPOSTA FINAL, combinando o melhor das três, em português do Brasil.
Se nenhuma resposta for confiável, diga isso claramente.
```

✅ **Como saber que deu certo:** O chat devolve: pontos de acordo/desacordo, qual resposta foi a melhor e a resposta final.

### P4.6 Variações e cuidados

- [ ] Concluído

> Como evoluir o projeto e evitar armadilhas.

**Variações:** (1) *Só local*: três modelos locais, custo zero; (2) *Debate*: uma segunda rodada em que cada IA vê as respostas das outras e revisa a sua; (3) *Especialistas por papel*: o mesmo modelo com prompts diferentes (advogado, engenheiro, crítico); (4) *Placar*: grave em arquivo qual resposta o juiz escolheu a cada pergunta para descobrir qual modelo vai melhor no seu tipo de tarefa.

**Cuidados:** o juiz também pode errar; para temas importantes, verifique em fontes confiáveis. Cuidado com dados sensíveis: o ramo de nuvem envia a pergunta ao provedor. Para limitar custos, defina limite de gasto no provedor e use modelos menores nos ramos.

> 💡 **Dica:** Comece só com modelos locais (custo zero) para montar a estrutura. Troque um deles por um modelo de nuvem depois, quando o fluxo estiver certo.

---

## P5. 🚦 Roteador de IAs

*Um chat que escolhe sozinho entre IA local e de nuvem — privacidade e economia*

- **Categoria:** Projeto prático
- **Nível:** Intermediário → Avançado
- **Duração estimada:** 2–3 dias

Em vez de você decidir manualmente qual IA usar, o n8n decide por você: dados pessoais ou financeiros vão sempre para a IA **local**; perguntas simples vão para um modelo pequeno e barato; tarefas difíceis (código, raciocínio longo) vão para um modelo de **nuvem** mais forte. Se um modelo falhar, o fluxo tenta outro. O resultado: **privacidade, economia e confiabilidade**.

### P5.1 O desenho do roteador

- [ ] Concluído

> Como um recepcionista que encaminha cada pessoa ao especialista certo.

**Fluxo:** Chat → Code (regras fixas de privacidade) → Text Classifier (modelo local pequeno classifica: simples ou complexo) → Switch (escolhe o ramo) → Ollama pequeno / Ollama maior / Nuvem → Respond to Chat → registro em arquivo.

**Rotas sugeridas:** *sensível* → modelo local (nunca nuvem); *simples* → modelo local pequeno (rápido); *complexo* → modelo de nuvem (qualidade), com *fallback* para o local se a nuvem falhar.

- **Roteamento:** Decidir para onde mandar cada pedido. Em IA, escolher qual modelo atende cada pergunta.
- **Classificação:** Tarefa em que a IA coloca um texto em uma categoria (ex.: simples ou complexo). Modelos pequenos fazem isso bem e rápido.
- **Fallback:** Plano B: se o caminho principal falhar (internet fora, erro de chave), o fluxo usa outro caminho em vez de parar.
- **Expressão regular (regex):** Uma 'fórmula' para achar padrões em texto, como o formato de um CPF. Não usa IA: é uma regra fixa, rápida e previsível.
- **Dados sensíveis / LGPD:** Informações pessoais (CPF, saúde, finanças) que exigem cuidado. Mantê-las em modelos locais evita enviá-las a terceiros.
- **Custo por token:** Modelos de nuvem cobram pelo tamanho do texto. Mandar perguntas simples a um modelo local barato economiza dinheiro.

### P5.2 Regras fixas de privacidade (Code)

- [ ] Concluído

> A primeira barreira não usa IA: ela procura padrões como CPF e cartão.

Node *Code* logo depois do Chat. Ele marca a mensagem como sensível quando encontra algum padrão (ou palavras-chave):

```javascript
const msg = $input.first().json.chatInput || "";
const padroes = [
  /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/,       // CPF
  /\b(?:\d[ -]?){13,16}\b/,                    // possível cartão
  /\b(senha|password|token|api[_ -]?key)\b/i    // segredos
];
const sensivel = padroes.some(p => p.test(msg));
return [{ json: { chatInput: msg, sensivel } }];
```

✅ **Como saber que deu certo:** Enviando "meu cpf é 123.456.789-09", a saída traz `sensivel: true`; com "qual a capital da França?", `false`.

⚠️ **Erro comum:** Regras podem ter falsos positivos (um número longo qualquer vira "cartão"). Para privacidade, é melhor errar para o lado seguro: mandar para o local.

### P5.3 Classificar a dificuldade com um modelo pequeno

- [ ] Concluído

> O node *Text Classifier* usa um modelo local rápido para decidir a categoria.

Adicione *Text Classifier* (modelo `llama3.2:3b`) com o campo *Text to Classify* igual à mensagem e duas categorias: **simples** — "pergunta curta, fato comum, conversa, tradução ou resumo curto" e **complexo** — "programação, matemática, análise longa, raciocínio em várias etapas, textos que exigem alta qualidade".

Antes dele, um node *Switch* (ou *If*) manda direto para a rota local quando `sensivel` for verdadeiro, pulando a classificação e qualquer envio à nuvem.

✅ **Como saber que deu certo:** Um conjunto de 6 mensagens de teste (2 sensíveis, 2 simples, 2 complexas) caem nas rotas esperadas.

### P5.4 As rotas e o fallback

- [ ] Concluído

> Cada saída do Switch leva a um modelo diferente.

**Rota local pequena** e **local maior**: *Basic LLM Chain* com *Ollama Chat Model* (modelos diferentes). **Rota nuvem**: *Basic LLM Chain* com Chat Model de nuvem. Nas configurações do node da nuvem, ative *On Error → Continue (using error output)* e ligue a saída de erro a um chain local, que responde no lugar. Termine as rotas em *Respond to Chat* (Chat Trigger em modo "Using Response Nodes").

✅ **Como saber que deu certo:** Desligando a internet (ou usando uma chave errada de propósito), perguntas complexas ainda recebem resposta do modelo local.

⚠️ **Erro comum:** Todas as rotas precisam chegar ao *Respond to Chat*; uma rota sem resposta deixa o chat "pensando" para sempre.

### P5.5 Registrar qual IA respondeu (e quanto custou)

- [ ] Concluído

> Sem registro, você não sabe se o roteador está ajudando.

Depois de cada resposta, grave uma linha em um arquivo de log (mesmo método do projeto Chat de Histórias, com Convert to File + Write File + Append) contendo data, rota usada, tamanho da pergunta e se houve fallback. Com o tempo, você descobre quantas perguntas poderiam ir para modelos mais baratos. Para o gasto real, use o painel do provedor da nuvem.

```javascript
const agora = new Date().toISOString();
const linha = agora + " | rota=" + $json.rota + " | fallback=" + ($json.fallback || false) + "\n";
return [{ json: { arquivo: "/home/node/historias/log-roteador.txt", linha } }];
```

⚠️ **Erro comum:** Nunca grave o conteúdo da pergunta no log se ela for sensível: registre só metadados.

### P5.6 Ajustes e evoluções

- [ ] Concluído

> Deixando o roteador mais esperto.

**Calibre:** revise o log e ajuste a descrição das categorias. **Evoluções:** uma rota para "código" com modelo especializado; escolher o modelo pelo tamanho da entrada; limite diário de chamadas à nuvem; cache de respostas repetidas; e usar o próprio roteador como "modelo" único para outros apps (via LiteLLM, tópico Modelos de IA).

> 💡 **Dica:** Regras fixas e simples (como detectar CPF) são mais confiáveis que pedir à IA para "decidir" tudo. Use a IA apenas para o que as regras não alcançam.

---

## P6. 🧠 Segundo Cérebro

*Notas em Markdown + MCP Filesystem + n8n — a IA organiza e pesquisa o seu conhecimento*

- **Categoria:** Projeto prático
- **Nível:** Intermediário
- **Duração estimada:** 1 semana

Um **segundo cérebro** é uma pasta de notas em Markdown onde você guarda ideias, estudos, projetos e diário. Com a IA, essa pasta ganha vida: você captura ideias em segundos, a IA organiza e resume, e um assistente (via **MCP Filesystem**) pesquisa e conecta tudo. Como são arquivos `.md` simples, funcionam em qualquer editor (inclusive o Obsidian) e nada fica preso em um serviço.

### P6.1 Estrutura da pasta e convenções

- [ ] Concluído

> Poucas regras simples evitam bagunça.

Crie a pasta `cerebro` com: `00-Inbox` (tudo que chega, sem organizar), `10-Projetos`, `20-Estudos`, `30-Diario` e `90-Arquivo`.

**Cabeçalho de cada nota** (front matter, em YAML no topo do arquivo), para a IA e você filtrarem depois:

**Links entre notas:** use `[[Nome da Nota]]` (formato aceito pelo Obsidian e por vários editores) para ligar ideias.

- **Segundo cérebro:** Método de guardar fora da cabeça o que você aprende e pensa, em um lugar organizado e pesquisável, para reaproveitar depois.
- **Markdown:** Formato de texto simples com marcações leves (# título, ** negrito). Qualquer editor abre; nenhum programa 'prende' as suas notas.
- **Front matter:** O bloco entre --- no topo da nota, com informações como título, data e tags. Programas e IAs usam isso para filtrar notas.
- **Tags e links:** Tags classificam (#ideia); links [[assim]] ligam notas entre si, formando uma rede de ideias.
- **Inbox:** Caixa de entrada: todo mundo anota rápido ali, sem pensar em categoria. A organização acontece depois, de uma vez.

```bash
---
titulo: Ideia de app de receitas
data: 2026-10-09
tags: [ideia, app]
status: inbox
---

Texto da nota aqui...
```

✅ **Como saber que deu certo:** Existe a pasta com as 5 subpastas e uma nota de exemplo com o cabeçalho.

### P6.2 Dar à IA acesso ao cérebro (MCP Filesystem)

- [ ] Concluído

> Com o servidor MCP Filesystem, o seu assistente (Claude Desktop ou Claude Code) lê e escreve só dentro dessa pasta.

Siga o passo "Seu primeiro MCP pronto" do tópico MCP, apontando o caminho para a pasta `cerebro`. Depois teste pedidos como: *"Liste as notas do Inbox e proponha para qual pasta cada uma deve ir."*

**Segurança:** libere apenas a pasta `cerebro`. Peça à IA para **propor** mudanças e aprove antes de mover ou apagar arquivos. Mantenha um backup (ou Git) da pasta.

✅ **Como saber que deu certo:** A IA lista corretamente os arquivos do Inbox e lê o conteúdo de uma nota.

### P6.3 Captura rápida com o n8n

- [ ] Concluído

> Um formulário que cria uma nota no Inbox em um clique.

Monte o fluxo: *Form Trigger* (campos: título e texto) → *Code* (monta o Markdown com o cabeçalho e o nome do arquivo) → *Convert to File* → *Read/Write Files from Disk* gravando em `/home/node/cerebro/00-Inbox/` (monte a pasta no Compose e libere o caminho, como no projeto Chat de Histórias). Salve a URL do formulário nos favoritos do navegador ou do celular (na mesma rede).

**Sobre o Telegram:** receber mensagens no n8n por Telegram exige um endereço público HTTPS, que um n8n local não tem sem túnel; por isso, aqui usamos o formulário.

```javascript
const titulo = $json["Título"] || "sem-titulo";
const texto = $json["Texto"] || "";
const data = new Date().toISOString().slice(0, 10);
const nome = data + "-" + titulo.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 50) + ".md";
const md = "---\ntitulo: " + titulo + "\ndata: " + data + "\ntags: []\nstatus: inbox\n---\n\n" + texto + "\n";
return [{ json: { arquivo: "/home/node/cerebro/00-Inbox/" + nome, markdown: md } }];
```

✅ **Como saber que deu certo:** Enviar o formulário cria um arquivo novo no Inbox, com o cabeçalho certo.

⚠️ **Erro comum:** Os nomes dos campos (`"Título"`, `"Texto"`) devem ser iguais aos do seu formulário. O nome do arquivo remove acentos? O exemplo troca tudo que não é a–z por hífen, então "Ação" vira "a-o"; ajuste se quiser tratar acentos.

### P6.4 Organização automática com IA

- [ ] Concluído

> Toda noite, a IA lê o Inbox e sugere tags, resumo e destino de cada nota.

Fluxo: *Schedule Trigger* → ler os arquivos do Inbox → *Basic LLM Chain* (modelo local) com um prompt que devolve JSON: `{"tags": [...], "resumo": "...", "pasta": "10-Projetos|20-Estudos|30-Diario"}` → gravar uma **nota de sugestões** (ex.: `00-Inbox/_sugestoes.md`). Você revisa e move as notas. Mover automaticamente pode vir depois, quando você confiar nas sugestões.

```bash
Leia a nota abaixo e responda SOMENTE com um JSON válido, sem texto extra, neste formato:
{"tags": ["tag1", "tag2"], "resumo": "uma frase", "pasta": "10-Projetos" ou "20-Estudos" ou "30-Diario"}

NOTA:
{{ $json.data }}
```

⚠️ **Erro comum:** Modelos pequenos às vezes devolvem JSON quebrado. Use o node *Information Extractor* ou o *Structured Output Parser* do n8n para forçar a estrutura, ou trate o erro e tente de novo.

### P6.5 Revisão semanal e perguntas ao cérebro

- [ ] Concluído

> Transformar notas em decisões.

**Revisão semanal:** todo domingo, um workflow lê as notas modificadas nos últimos 7 dias e escreve em `30-Diario/revisao-AAAA-SS.md`: o que foi feito, ideias em aberto, conexões entre notas e três próximos passos.

**Perguntas:** com o MCP Filesystem, pergunte ao assistente: "O que eu já anotei sobre o projeto X?", "Quais ideias do Inbox têm relação com o estudo de Docker?". Quando a pasta crescer muito, adicione o projeto *Chat com Documentos (RAG)* para busca por significado.

### P6.6 Hábitos e evoluções

- [ ] Concluído

> Ferramenta sem hábito não funciona.

**Hábito mínimo:** 5 minutos por dia no Inbox e 20 minutos por semana na revisão. **Evoluções:** captura por e-mail ou por atalho do celular (webhook na rede local), conversão de áudio em nota (Whisper), páginas web salvas com resumo (MCP Fetch), versionamento com Git e sincronização criptografada entre dispositivos.

> 💡 **Dica:** O segredo de um segundo cérebro é capturar sem atrito. Se anotar der trabalho, você para de anotar. Automatize a captura primeiro e a organização depois.

---

## P7. 🔍 Revisor de Pull Requests

*n8n + GitHub + IA — uma primeira revisão automática do seu código*

- **Categoria:** Projeto prático
- **Nível:** Avançado
- **Duração estimada:** 3–5 dias

Quando um *pull request* (PR) é aberto no GitHub, o n8n busca as mudanças, pede a uma IA uma **primeira revisão** (erros prováveis, falta de testes, pontos de segurança, sugestões de clareza) e publica o resultado como comentário no PR. A IA não substitui a revisão humana: ela pega o óbvio e economiza tempo de quem revisa.

### P7.1 Conceitos e desenho do fluxo

- [ ] Concluído

> Entenda as peças antes de montar.

**Decisão importante:** como seu n8n roda no seu computador (sem endereço público), em vez de webhook usaremos **consulta periódica** (*polling*): de tempos em tempos o n8n pergunta ao GitHub "há PRs abertos novos?".

**Fluxo:** Schedule → listar PRs abertos → filtrar os ainda não revisados → baixar o diff → IA revisa → comentar no PR → marcar com a etiqueta `ia-revisado`.

- **Pull request (PR):** Um pedido para incorporar suas mudanças de código ao projeto principal. É o momento em que o código é revisado.
- **Diff:** A lista do que mudou: linhas removidas (-) e adicionadas (+).
- **API do GitHub:** Endereços que programas usam para ler e escrever no GitHub, autenticados com um token.
- **Webhook:** O GitHub 'avisa' o n8n quando algo acontece. Exige que o n8n tenha um endereço público, o que não é o caso de um n8n local.

### P7.2 Token do GitHub com permissão mínima

- [ ] Concluído

> A chave de acesso que o n8n usa.

No GitHub: Settings → Developer settings → Personal access tokens → *Fine-grained tokens*. Escolha **apenas o repositório de teste** e conceda: *Pull requests: Read and write*, *Issues: Read and write* (comentários e etiquetas de PR usam a API de issues) e *Contents: Read*. Defina uma validade curta. No n8n: Credentials → *GitHub API* (ou *Header Auth* para as chamadas HTTP) com o token.

✅ **Como saber que deu certo:** A credencial passa no teste do n8n.

⚠️ **Erro comum:** Nunca use um token com acesso a todos os repositórios nem o coloque em arquivos do repositório.

**Recursos:**
- [GitHub — tokens fine-grained](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)

### P7.3 Listar os PRs e pegar o diff

- [ ] Concluído

> Duas chamadas à API do GitHub.

**1.** *Schedule Trigger* (a cada 10 minutos) → node *GitHub* (ou *HTTP Request*) listando PRs abertos do repositório. **2.** Filtre os que não têm a etiqueta `ia-revisado` (node Filter). **3.** Para cada PR, um *HTTP Request* GET na API que devolve o diff em texto, enviando o cabeçalho `Accept: application/vnd.github.diff`.

**Limite de tamanho:** diffs grandes não cabem no contexto do modelo. Corte em um node Code (ex.: 12 000 caracteres) e avise na revisão que foi truncado.

```bash
GET https://api.github.com/repos/DONO/REPO/pulls/NUMERO
Accept: application/vnd.github.diff
Authorization: Bearer SEU_TOKEN
```

```javascript
const diff = $json.data || "";
const limite = 12000;
return [{ json: {
  diff: diff.slice(0, limite),
  truncado: diff.length > limite,
  numero: $('Filter').item.json.number
} }];
```

✅ **Como saber que deu certo:** A saída do HTTP Request é um texto com linhas começando por `+` e `-`, e o Code devolve `diff` e `numero`.

⚠️ **Erro comum:** O campo onde o n8n coloca a resposta do HTTP Request varia (`data`) conforme a configuração de formato da resposta (escolha "Text"/"File"). Confira na saída e ajuste o Code. Os nomes `number` e do node `Filter` também precisam bater com o seu fluxo.

**Recursos:**
- [API de Pull Requests do GitHub](https://docs.github.com/en/rest/pulls/pulls)

### P7.4 O prompt do revisor

- [ ] Concluído

> Um revisor útil é específico e honesto sobre incertezas.

Use um *Basic LLM Chain*. Para código privado, prefira um modelo local (um modelo "coder" ou um geral de 8B+); para melhor qualidade, nuvem (cuidado: o código sai da sua máquina).

```text
Você é um revisor de código sênior. Revise o diff abaixo e responda em português do Brasil, em Markdown, com estas seções:

## Resumo
Uma frase sobre o que o PR faz.

## Possíveis problemas
Lista de bugs prováveis, casos de borda e riscos de segurança. Cite o arquivo e o trecho. Se não houver, escreva "Nada crítico encontrado".

## Sugestões
Melhorias de clareza, testes que faltam e nomes confusos.

Regras: não invente problemas; se tiver dúvida, diga que é dúvida. Seja direto.

DIFF:
{{ $json.diff }}
```

✅ **Como saber que deu certo:** Em um PR de teste com um bug óbvio plantado de propósito (ex.: divisão por zero), a revisão o menciona.

### P7.5 Comentar no PR e marcar como revisado

- [ ] Concluído

> Publicar o resultado e evitar revisar duas vezes.

**1.** *HTTP Request* POST em `/repos/DONO/REPO/issues/NUMERO/comments` com o corpo `{"body": "texto da revisão"}` (comentário simples no PR). Acrescente no início do texto "🤖 Revisão automática (pode conter erros)". **2.** *HTTP Request* POST em `/repos/DONO/REPO/issues/NUMERO/labels` com `{"labels": ["ia-revisado"]}`. A etiqueta impede que o mesmo PR seja revisado a cada ciclo.

✅ **Como saber que deu certo:** No GitHub, o PR de teste recebe o comentário do bot e a etiqueta `ia-revisado`; no ciclo seguinte, ele é ignorado.

⚠️ **Erro comum:** Erro 403/404: permissões do token insuficientes, ou o repositório não foi liberado no token. Monte o corpo JSON com a expressão do n8n (não concatene texto manualmente) para quebras de linha e aspas não quebrarem o JSON.

### P7.6 Evoluções e boas práticas

- [ ] Concluído

> Como tornar o revisor realmente útil sem virar ruído.

**Evoluções:** comentários por linha (API de reviews), revisão separada por arquivo para diffs grandes, regras do projeto no prompt (guia de estilo), execução de testes antes da revisão e uso do RAG com a documentação do projeto. **Boas práticas:** deixe claro que é um bot, mantenha o humano como decisor, e revise os resultados das primeiras semanas para ajustar o prompt.

**Se um dia o n8n tiver endereço público** (servidor com HTTPS), troque o Schedule pelo node *GitHub Trigger* (evento Pull Request) e a revisão passa a sair no instante em que o PR abre.

**Recursos:**
- [n8n — GitHub Trigger](https://docs.n8n.io/integrations/builtin/trigger-nodes/n8n-nodes-base.githubtrigger/)

> 💡 **Dica:** Teste em um repositório de brincadeira, não no do trabalho. Um bot comentando em PRs reais antes de estar afinado irrita a equipe.

