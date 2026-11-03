# Glossário e Roteiro de Estudos

*Glossário A–Z de termos de IA e LLMs, uma árvore de decisão de técnicas, uma trilha de estudos em três níveis com projetos práticos e fontes para continuar aprendendo.*

Este é o capítulo de fechamento do livro. Use a parte 1 como consulta rápida, a parte 2 para decidir qual técnica aplicar, a parte 3 como plano de estudo e a parte 4 para ir além.

Capítulos do livro:

0. [00-guia-de-estudos.md](00-guia-de-estudos.md) (mapa de leitura e quando instalar cada ferramenta), [00-fundamentos-ia-e-ml.md](00-fundamentos-ia-e-ml.md) (como uma máquina aprende) e [00-pratica-ollama-dolphin3-n8n.md](00-pratica-ollama-dolphin3-n8n.md) (prática opcional)
1. [01-fundamentos-llm.md](01-fundamentos-llm.md)
2. [02-prompt-e-context-engineering.md](02-prompt-e-context-engineering.md)
3. [03-embeddings-e-busca-vetorial.md](03-embeddings-e-busca-vetorial.md)
4. [04-rag.md](04-rag.md)
5. [05-avaliacao-e-observabilidade.md](05-avaliacao-e-observabilidade.md)
6. [06-fine-tuning.md](06-fine-tuning.md)
7. [07-agentes-e-tool-use.md](07-agentes-e-tool-use.md)
8. [08-harness-de-agentes.md](08-harness-de-agentes.md)
9. [09-mcp-skills-e-extensoes.md](09-mcp-skills-e-extensoes.md)
10. [10-seguranca-e-guardrails.md](10-seguranca-e-guardrails.md)
11. [11-inferencia-local-e-producao.md](11-inferencia-local-e-producao.md)

Os capítulos seguem a ordem de estudo: cada um só depende dos anteriores. Leia de 01 a 11 e consulte este aqui quando precisar.

---

## Parte 1: Glossário A–Z

### A

- **Agente** — Sistema em que um LLM decide, em loop, quais ferramentas chamar e quando parar, até cumprir um objetivo. Ver [07-agentes-e-tool-use.md](07-agentes-e-tool-use.md).
- **Alignment (alinhamento)** — Conjunto de técnicas para fazer o modelo seguir intenções e valores humanos (ser útil, honesto e seguro). Inclui SFT, RLHF e DPO.
- **Alucinação (hallucination)** — Resposta fluente e confiante, porém falsa ou inventada. Mitigada com RAG, verificação e avaliação.
- **Attention (atenção)** — Mecanismo que deixa cada token ponderar a relevância de todos os outros tokens do contexto ao calcular sua representação. É o coração do transformer.
- **Autoregressivo** — Modo de geração em que o modelo produz um token por vez, condicionado aos anteriores.
- **AWQ** — Método de quantização (tipicamente 4-bit) que protege os pesos mais importantes segundo as ativações. Ver [11-inferencia-local-e-producao.md](11-inferencia-local-e-producao.md).

### B

- **Batch (lote)** — Grupo de exemplos ou requisições processados juntos para aproveitar o hardware. Em servidores, o *batching contínuo* admite novas requisições durante a geração.
- **Benchmark** — Conjunto público de tarefas para comparar modelos. Útil para triagem, limitado por contaminação e distância do seu caso.
- **BM25** — Algoritmo clássico de busca lexical que pontua documentos pela frequência de termos, com normalização de tamanho. Base da busca por palavras-chave e da busca híbrida.
- **BPE (byte-pair encoding)** — Algoritmo de tokenização que funde pares frequentes de símbolos para formar o vocabulário de subpalavras.

### C

- **Chain-of-thought (CoT)** — Técnica de pedir ou induzir raciocínio passo a passo antes da resposta final, que melhora tarefas de lógica e matemática.
- **Chat template** — Formato textual com marcadores de papéis (system, user, assistant) que o modelo espera. Usar o template errado degrada o resultado.
- **Chunk** — Pedaço de um documento (por tamanho, parágrafo ou estrutura) indexado para recuperação em RAG.
- **Chunking** — Estratégia de dividir documentos em chunks, com ou sem sobreposição.
- **Classificador (guardrail)** — Modelo pequeno que rotula entradas/saídas (tóxico, injection, fora de escopo) para bloquear ou rotear.
- **Context engineering** — Disciplina de decidir o que entra na janela de contexto (instruções, dados, histórico, ferramentas) a cada passo. Ver [02-prompt-e-context-engineering.md](02-prompt-e-context-engineering.md).
- **Context window (janela de contexto)** — Quantidade máxima de tokens (entrada + saída) que o modelo processa de uma vez.
- **Contaminação** — Vazamento de dados de teste para o treino, que infla resultados de benchmarks.
- **Cosine similarity (similaridade do cosseno)** — Medida de proximidade entre vetores baseada no ângulo entre eles; padrão para comparar embeddings.

### D

- **Decoding (decodificação)** — Processo de escolher o próximo token a partir das probabilidades (greedy, amostragem, beam search).
- **Distillation (destilação)** — Treinar um modelo menor ("aluno") para imitar as saídas de um maior ("professor").
- **DPO (Direct Preference Optimization)** — Método de alinhamento que treina diretamente com pares "resposta preferida vs. rejeitada", sem modelo de recompensa separado nem RL explícito.

### E

- **Embedding** — Vetor numérico que representa o significado de um texto (ou imagem); textos semanticamente próximos ficam próximos no espaço. Ver [03-embeddings-e-busca-vetorial.md](03-embeddings-e-busca-vetorial.md).
- **Eval (avaliação)** — Conjunto de casos, métricas e um executor que mede a qualidade do sistema; o "teste unitário" da IA. Ver [05-avaliacao-e-observabilidade.md](05-avaliacao-e-observabilidade.md).
- **Exact match** — Métrica binária: a saída é idêntica à referência (após normalização)?

### F

- **Few-shot** — Incluir alguns exemplos de entrada e saída no prompt para demonstrar a tarefa.
- **Fine-tuning (ajuste fino)** — Continuar o treino de um modelo com dados próprios para especializá-lo em estilo, formato ou tarefa. Ver [06-fine-tuning.md](06-fine-tuning.md).
- **Foundation model (modelo de fundação)** — Modelo grande pré-treinado em dados amplos, adaptável a muitas tarefas.
- **Function calling** — Ver *Tool calling*.

### G

- **GGUF** — Formato de arquivo do llama.cpp com pesos quantizados, metadados e tokenizador num só arquivo (ex.: Q4_K_M).
- **Golden set** — Dataset curado e verificado por humanos, usado como referência estável em evals.
- **GPTQ** — Método de quantização pós-treino por camada, geralmente em 4-bit.
- **GQA (grouped-query attention)** — Variante de atenção em que várias cabeças de consulta compartilham cabeças de chave/valor, reduzindo o KV cache.
- **Grounding (fundamentação)** — Basear a resposta em fontes fornecidas, com citação, para reduzir invenção.
- **Guardrail** — Controle (regra, filtro, classificador, política) que limita entradas, saídas ou ações de um sistema de IA. Ver [10-seguranca-e-guardrails.md](10-seguranca-e-guardrails.md).

### H

- **Hallucination** — Ver *Alucinação*.
- **Harness (de agente)** — Código ao redor do modelo que gerencia o loop, ferramentas, contexto, permissões, memória e erros. Ver [08-harness-de-agentes.md](08-harness-de-agentes.md).
- **HNSW (Hierarchical Navigable Small World)** — Índice em grafo para busca aproximada de vizinhos mais próximos, rápido e muito usado em bancos vetoriais.
- **Human in the loop** — Ponto do fluxo em que uma pessoa revisa ou aprova antes de uma ação.
- **Hybrid search (busca híbrida)** — Combina busca lexical (BM25) e vetorial, geralmente com fusão de rankings.
- **HyDE** — Técnica em que o modelo gera uma resposta hipotética e usa o embedding dela para buscar documentos reais.

### I

- **In-context learning** — Capacidade de aprender a tarefa a partir de exemplos e instruções no próprio prompt, sem atualizar pesos.
- **Inferência** — Uso do modelo treinado para gerar saídas (em oposição ao treino).
- **Instruction tuning** — Ajuste fino com pares instrução-resposta para que o modelo siga comandos.
- **IVF** — Índice vetorial que agrupa vetores em clusters e busca só nos mais próximos da consulta.

### J

- **Jailbreak** — Técnica para levar o modelo a violar suas políticas de segurança.
- **JSON mode / saída estruturada** — Recurso que força a saída a ser JSON válido, às vezes conforme um schema.
- **LLM-as-judge** — Usar um LLM para avaliar saídas de outro (ou do mesmo) modelo, com rubrica.

### K

- **KV cache** — Memória das chaves e valores de atenção dos tokens já processados, que evita recálculo e cresce com o contexto.
- **k-quants** — Esquema de quantização em blocos do llama.cpp (Q4_K_M, Q5_K_M etc.).

### L

- **Latência** — Tempo de resposta; em LLMs costuma-se separar TTFT e tempo por token.
- **LLM (Large Language Model)** — Modelo de linguagem de grande escala, em geral baseado em transformer, treinado para prever o próximo token.
- **Logits** — Pontuações brutas, por token do vocabulário, antes de virarem probabilidades (softmax).
- **LoRA (Low-Rank Adaptation)** — Fine-tuning eficiente que treina pequenas matrizes de baixo posto acopladas aos pesos congelados.
- **Lethal trifecta** — Combinação perigosa: dados privados + conteúdo não confiável + canal de saída no mesmo agente.

### M

- **MCP (Model Context Protocol)** — Protocolo aberto para conectar modelos/agentes a ferramentas, recursos e prompts via servidores padronizados. Ver [09-mcp-skills-e-extensoes.md](09-mcp-skills-e-extensoes.md).
- **Memória (de agente)** — Informação persistida entre passos ou sessões (resumos, fatos, preferências) e reinjetada no contexto.
- **MMR (maximal marginal relevance)** — Reordenação que equilibra relevância e diversidade dos resultados.
- **MoE (Mixture of Experts)** — Arquitetura com vários "especialistas" em que só parte deles é ativada por token, permitindo muitos parâmetros com menos computação por token.
- **Multimodal** — Modelo que processa mais de um tipo de dado (texto, imagem, áudio).

### N

- **Needle in a haystack** — Teste que verifica se o modelo encontra um fato isolado dentro de um contexto muito longo.
- **NER (reconhecimento de entidades)** — Tarefa de identificar nomes, datas, locais etc. no texto; útil para anonimização.

### O

- **Observabilidade** — Capacidade de entender o que o sistema faz em produção via traces, logs e métricas.
- **Ollama** — Ferramenta para baixar e rodar modelos localmente com API REST e compatibilidade OpenAI.
- **Overfitting** — Ajustar demais aos dados de treino (ou ao dataset de eval) e generalizar mal.

### P

- **PagedAttention** — Gestão do KV cache em blocos paginados, usada pelo vLLM, que reduz desperdício de memória.
- **PEFT** — Famílias de fine-tuning eficiente em parâmetros (LoRA, adapters, prefix tuning).
- **Pré-treinamento (pretraining)** — Fase inicial e cara de treinar o modelo em grandes volumes de texto para prever o próximo token.
- **Prefill** — Fase em que o prompt é processado antes do primeiro token de saída; determina o TTFT.
- **Prefix caching** — Reaproveitar o KV cache de um prefixo de prompt repetido entre requisições.
- **Prompt** — Texto de entrada (instruções, contexto, exemplos) enviado ao modelo.
- **Prompt injection** — Ataque em que texto malicioso (direto ou indireto) altera o comportamento do modelo. Sem solução completa.
- **pass@k** — Probabilidade de ao menos uma de k amostras estar correta.

### Q

- **QLoRA** — LoRA aplicado sobre um modelo base quantizado em 4-bit, reduzindo muito a memória de treino.
- **Quantização** — Representar pesos (e às vezes ativações/KV) com menos bits para economizar memória e acelerar a inferência.
- **Query rewriting** — Reescrever a pergunta do usuário (expandir, desambiguar) antes da busca.

### R

- **RAG (Retrieval-Augmented Generation)** — Recuperar trechos relevantes de uma base e fornecê-los ao modelo para fundamentar a resposta. Ver [04-rag.md](04-rag.md).
- **ReAct** — Padrão de agente que alterna raciocínio (Thought), ação (Action) e observação, em loop.
- **Red teaming** — Atacar o próprio sistema de forma sistemática para descobrir falhas de segurança.
- **Reranker** — Modelo (geralmente cross-encoder) que reordena os candidatos recuperados avaliando consulta e documento juntos, com mais precisão que a busca vetorial.
- **Reasoning model (modelo de raciocínio)** — Modelo treinado/configurado para "pensar" por mais tokens antes de responder, útil em problemas difíceis, com mais custo e latência.
- **RLHF** — Aprendizado por reforço com feedback humano: um modelo de recompensa treinado em preferências guia o ajuste do modelo.
- **RLAIF** — Variante em que parte do feedback vem de outro modelo de IA em vez de humanos.
- **RoPE** — Codificação posicional rotacional, comum em modelos modernos, base de técnicas de extensão de contexto.

### S

- **Sampling (amostragem)** — Escolher o próximo token sorteando conforme as probabilidades, controlado por temperature, top-p e top-k.
- **Sandbox** — Ambiente isolado para executar código ou ferramentas com permissões mínimas.
- **Schema** — Descrição formal (JSON Schema, Pydantic) da estrutura esperada de uma saída ou de argumentos de ferramenta.
- **Skill** — Pacote de instruções, scripts e recursos que o agente carrega sob demanda para uma tarefa específica. Ver [09-mcp-skills-e-extensoes.md](09-mcp-skills-e-extensoes.md).
- **Slopsquatting** — Ataque que registra nomes de pacotes inexistentes que modelos alucinam, para distribuir malware.
- **Speculative decoding** — Um modelo pequeno propõe tokens e o grande os verifica em paralelo para acelerar a geração.
- **SFT (Supervised Fine-Tuning)** — Ajuste fino supervisionado com exemplos de entrada e saída desejada.
- **Streaming** — Enviar a resposta token a token conforme é gerada.
- **System prompt** — Instruções de nível superior que definem papel, regras e formato do assistente.

### T

- **Temperature** — Parâmetro que controla a aleatoriedade da amostragem: baixa deixa a saída mais determinística, alta mais variada.
- **TGI** — Servidor de inferência da Hugging Face.
- **Token** — Unidade de texto que o modelo processa (pedaço de palavra, símbolo); base de limites de contexto e de cobrança.
- **Tokenizer** — Componente que converte texto em tokens e vice-versa; é específico de cada modelo.
- **Tool calling (function calling)** — Capacidade de o modelo emitir uma chamada estruturada a uma função/ferramenta que o harness executa. Ver [07-agentes-e-tool-use.md](07-agentes-e-tool-use.md).
- **Top-k** — Limita a amostragem aos k tokens mais prováveis.
- **Top-p (nucleus sampling)** — Limita a amostragem ao menor conjunto de tokens cuja probabilidade acumulada atinge p.
- **Tracing** — Registro de uma requisição como árvore de spans (chamadas de modelo e de ferramentas).
- **Transformer** — Arquitetura de rede neural baseada em atenção, base dos LLMs modernos.
- **TTFT (time to first token)** — Tempo até o primeiro token de saída.

### V

- **Vector database (banco vetorial)** — Banco otimizado para armazenar embeddings e buscar vizinhos mais próximos (ex.: pgvector, Qdrant, Milvus, Chroma, Weaviate).
- **vLLM** — Servidor de inferência de alto throughput com batching contínuo e PagedAttention.
- **VRAM** — Memória da GPU; limita o tamanho do modelo e do KV cache.

### Z

- **Zero-shot** — Pedir a tarefa sem nenhum exemplo, só com instruções.

---

## Parte 2: Qual técnica usar?

### 2.1 Árvore de decisão

Regra de ouro: **comece pela técnica mais barata e só suba de nível quando o eval mostrar que ela não basta.** Cada degrau adiciona custo, complexidade e superfície de falha.

```text
O modelo base, com um bom prompt, resolve?
│
├─ SIM ──> PARE. Prompt claro + exemplos de formato + saída estruturada.
│          (02-prompt-e-context-engineering.md)
│
└─ NÃO: por que falha?
     │
     ├─ Não entende o FORMATO/ESTILO esperado
     │     └─> FEW-SHOT (3-5 exemplos bons no prompt)
     │            └─ ainda inconsistente, muitos exemplos caros? -> considere FINE-TUNING
     │
     ├─ Falta CONHECIMENTO (dados privados, recentes, específicos)
     │     └─> RAG (buscar e injetar contexto)    (04-rag.md)
     │            └─ recupera mal? -> melhore chunking, busca híbrida, reranker
     │
     ├─ O comportamento/estilo/formato precisa ser CONSISTENTE em volume,
     │  ou quer modelo menor mais barato com a mesma qualidade na tarefa
     │     └─> FINE-TUNING (SFT/LoRA)             (06-fine-tuning.md)
     │            └─ só depois de ter eval e dados de qualidade
     │
     ├─ Precisa AGIR (consultar sistemas, executar, várias etapas dependentes)
     │     └─> TOOL CALLING -> AGENTE              (06, 07, 08)
     │            └─ comece com workflow fixo; só use loop autônomo se necessário
     │
     └─ Precisa de MAIS RACIOCÍNIO em problema difícil
           └─> modelo de raciocínio / mais tempo de pensamento / decomposição

Em TODOS os casos: eval antes (09), guardrails (10), custo e latência (11).
```

Ordem típica de escalada:

```text
prompt  ->  few-shot  ->  RAG  ->  fine-tuning  ->  agente
(barato)                                            (caro, mais risco)
```

Observação: não é uma escada rígida. RAG e fine-tuning resolvem problemas diferentes (conhecimento vs. comportamento) e podem ser combinados; agente é uma forma de orquestrar as outras, não necessariamente o "nível final".

### 2.2 Tabela: que problema, qual técnica

| Problema | Técnica principal | Por quê | Capítulo |
|---|---|---|---|
| Respostas vagas ou fora do formato | Prompt melhor + exemplos + saída estruturada | Barato e rápido de iterar | 02 |
| Precisa responder com dados da empresa | RAG | Conhecimento atualizável sem retreinar | 04 |
| Os dados mudam toda semana | RAG | Fine-tuning "congela" o conhecimento | 04 |
| Estilo/tom de voz da marca consistente | Few-shot, depois fine-tuning | Comportamento é mais bem ensinado por exemplos | 02, 05 |
| Extração/classificação em alto volume e baixo custo | Fine-tuning de modelo pequeno | Troca custo por tarefa estreita | 05 |
| Citar fontes e reduzir alucinação | RAG com citação + verificação | Resposta ancorada em evidência | 04 |
| Buscar por significado, não por palavra | Embeddings + busca vetorial (híbrida) | Similaridade semântica | 03 |
| Tarefa em várias etapas com sistemas externos | Agente com tool calling | O modelo decide o próximo passo | 06 |
| Conectar ferramentas padronizadas | MCP | Interface comum de ferramentas | 08 |
| Reutilizar procedimentos especializados | Skills | Carregam instruções sob demanda | 08 |
| Agente precisa ser confiável e controlável | Harness com permissões, limites e aprovação | O loop é código seu | 07 |
| Não sei se melhorou | Evals + LLM-as-judge + dataset | Sem medir, é opinião | 09 |
| Dados sensíveis/regulados | Inferência local ou região controlada + mascaramento | Privacidade e LGPD | 10, 11 |
| Risco de prompt injection e vazamento | Privilégio mínimo, sandbox, humano no loop | Defesa em camadas | 10 |
| Custo ou latência altos | Roteamento, cache, modelo menor, quantização | Otimização de produção | 11 |
| Raciocínio matemático/lógico difícil | Modelo de raciocínio, decomposição, execução de código | Mais computação na inferência | 01, 06 |
| Contexto gigante (livros, repositórios) | RAG, resumo hierárquico, context engineering | Janela finita e cara | 02, 04 |

### 2.3 Perguntas para decidir

1. **É um problema de conhecimento ou de comportamento?** Conhecimento: RAG. Comportamento: prompt, few-shot, fine-tuning.
2. **Os dados mudam?** Sim: RAG. Não e é estilo: fine-tuning pode servir.
3. **Quantas requisições por dia e que custo aceitável?** Alto volume empurra para modelos menores e fine-tuning.
4. **A tarefa tem etapas dependentes e ações no mundo?** Agente, com cuidado de segurança.
5. **Existe um eval?** Sem ele, nenhuma dessas decisões é defensável.

---

## Parte 3: Trilha de estudos

Tempos são estimativas para quem estuda algumas horas por semana. Cada nível termina com um projeto entregável: **construir é o que fixa**.

```text
Iniciante ──> Intermediário ──> Avançado
 (usar bem)    (construir sistemas)   (operar com qualidade e segurança)
 01 02          03 04 06 07 09        05 08 10 11
```

### 3.1 Nível iniciante: entender e usar bem

**Objetivo:** saber o que um LLM é, o que ele não é, e conseguir resultados consistentes com prompts.

**Pré-requisitos:** lógica de programação básica; Python é um plus.

**Estude:**

- [01-fundamentos-llm.md](01-fundamentos-llm.md): tokens, contexto, temperatura, limitações, alucinação.
- [02-prompt-e-context-engineering.md](02-prompt-e-context-engineering.md): instruções claras, few-shot, saída estruturada, organização do contexto.
- Complemento prático: [00-pratica-ollama-dolphin3-n8n.md](00-pratica-ollama-dolphin3-n8n.md) e a parte de Ollama do [11-inferencia-local-e-producao.md](11-inferencia-local-e-producao.md), para rodar um modelo na sua máquina.

**Competências ao final:**

- Explica o que é token, janela de contexto e temperatura.
- Escreve prompts com papel, tarefa, formato e exemplos.
- Sabe que o modelo pode errar com confiança e verifica a saída.
- Roda um modelo local e chama sua API.

**Projetos práticos:**

1. **Biblioteca de prompts:** crie 10 prompts reutilizáveis (resumo, e-mail, extração de dados, revisão de texto) com variáveis e exemplos. Teste cada um com 5 entradas diferentes e anote onde falha.
2. **Extrator de dados:** dado um texto livre (e-mails de pedido), devolva JSON com campos fixos. Compare zero-shot e few-shot e conte os acertos à mão.
3. **Chat local:** instale o Ollama, crie um Modelfile com persona e system prompt e faça um script Python de chat com streaming.

**Teste de domínio:** consegue explicar, sem consulta, por que a mesma pergunta pode ter respostas diferentes e como reduzir essa variação?

### 3.2 Nível intermediário: construir sistemas

**Objetivo:** construir aplicações reais com dados próprios, ferramentas e medição.

**Pré-requisitos:** nível iniciante; Python e APIs HTTP; noções de banco de dados.

**Estude:**

- [03-embeddings-e-busca-vetorial.md](03-embeddings-e-busca-vetorial.md): embeddings, similaridade, índices, busca híbrida.
- [04-rag.md](04-rag.md): chunking, recuperação, reranking, citação, avaliação.
- [07-agentes-e-tool-use.md](07-agentes-e-tool-use.md): tool calling, loops, planejamento.
- [08-harness-de-agentes.md](08-harness-de-agentes.md): controle do loop, contexto, erros, permissões.
- [05-avaliacao-e-observabilidade.md](05-avaliacao-e-observabilidade.md): evals, juiz, tracing.

**Competências ao final:**

- Indexa documentos e responde com citações.
- Diagnostica se uma falha de RAG é de recuperação ou de geração.
- Implementa um agente simples com 2-4 ferramentas e limites de passos.
- Mantém um dataset de eval e roda no CI.

**Projetos práticos:**

1. **Chat com seus documentos (RAG):** indexe um conjunto de PDFs/Markdown (por exemplo, os guias deste repositório), com busca híbrida e citação de fonte. Crie 30 perguntas com resposta esperada e meça acerto de recuperação e fidelidade.
2. **Agente de suporte:** um agente com ferramentas `buscar_pedido`, `consultar_faq` e `abrir_ticket`, com limite de 8 passos e log de cada chamada. Meça taxa de sucesso e passos médios em 20 cenários.
3. **Harness de eval:** adapte o script do capítulo 05, adicione um juiz com rubrica e relatório por categoria; faça-o falhar o build quando a nota cair.
4. **Automação n8n:** use um modelo local para classificar e-mails e rotear para filas, com saída em JSON validada (ver [00-pratica-ollama-dolphin3-n8n.md](00-pratica-ollama-dolphin3-n8n.md)).

**Teste de domínio:** dado um sistema de RAG com respostas ruins, você consegue listar, em ordem, as cinco primeiras hipóteses e como testar cada uma?

### 3.3 Nível avançado: qualidade, segurança e operação

**Objetivo:** especializar modelos quando necessário, estender agentes com segurança e operar em produção.

**Pré-requisitos:** nível intermediário; noções de GPU/contêineres; fundamentos de segurança.

**Estude:**

- [06-fine-tuning.md](06-fine-tuning.md): SFT, LoRA/QLoRA, preparação de dados, avaliação do ajuste.
- [09-mcp-skills-e-extensoes.md](09-mcp-skills-e-extensoes.md): servidores MCP, skills, plugins.
- [10-seguranca-e-guardrails.md](10-seguranca-e-guardrails.md): injection, trifecta, sandbox, LGPD.
- [11-inferencia-local-e-producao.md](11-inferencia-local-e-producao.md): quantização, vLLM, custo, roteamento.
- Retorne a [05-avaliacao-e-observabilidade.md](05-avaliacao-e-observabilidade.md) para A/B, juiz calibrado e métricas de produção.

**Competências ao final:**

- Decide, com dados, entre prompt, RAG, fine-tuning e agente.
- Faz fine-tuning com LoRA e prova ganho num eval separado.
- Escreve um servidor MCP e o revisa sob a ótica de segurança.
- Projeta com a trifecta em mente, aplica privilégio mínimo e sandbox.
- Calcula memória, custo por requisição e dimensiona o servidor.

**Projetos práticos:**

1. **Fine-tuning com LoRA:** escolha uma tarefa estreita (classificação ou extração), monte 500-2000 exemplos de qualidade, ajuste um modelo pequeno e compare com o modelo base com prompt e few-shot no mesmo eval. Documente custo e ganho.
2. **Servidor MCP próprio:** exponha 2-3 ferramentas (por exemplo, consulta a uma API interna somente leitura), com validação de argumentos, allowlist e log de auditoria. Faça uma revisão de segurança com o checklist do capítulo 10.
3. **Red team do seu agente:** crie 30 ataques (injeções diretas e indiretas em documentos, tentativas de exfiltração) e meça a taxa de sucesso antes e depois das defesas.
4. **Serviço de inferência em produção:** suba um modelo quantizado com vLLM (ou llama.cpp) atrás de proxy com autenticação, roteamento entre modelo pequeno e grande, cache, métricas de TTFT/tokens/s/custo e teste de carga.
5. **Painel de observabilidade:** instrumente tudo com OpenTelemetry/Langfuse/Phoenix, com alertas de custo, latência e qualidade amostrada.

**Teste de domínio:** consegue defender, para um time, por que um agente com acesso a e-mail, web e envio de mensagens foi redesenhado, usando o conceito de trifecta letal?

### 3.4 Cronograma sugerido

| Etapa | Foco | Entregável | Estimativa |
|---|---|---|---|
| 1 | Capítulos 01-02 | Biblioteca de prompts e chat local | 1-2 semanas |
| 2 | Capítulos 03-04 | RAG sobre seus documentos | 2-3 semanas |
| 3 | Capítulo 05 | Harness de eval no CI | 1-2 semanas |
| 4 | Capítulos 07-08 | Agente com 2-4 ferramentas | 2-3 semanas |
| 5 | Capítulos 06 e 09 | LoRA e servidor MCP | 3-4 semanas |
| 6 | Capítulos 10-11 | Red team e serviço em produção | 3-4 semanas |

### 3.5 Como estudar bem

- **Construa em cada etapa.** Ler sem programar gera falsa sensação de domínio.
- **Meça cedo.** Mesmo 20 casos de teste mudam a qualidade das suas decisões.
- **Leia as saídas.** Abra falhas uma a uma; não confie só em médias.
- **Mude uma coisa por vez** e anote o resultado.
- **Mantenha um diário de experimentos:** modelo, prompt, parâmetros, resultado. Daqui a um mês você agradece.
- **Acompanhe o campo com ceticismo:** novidades surgem toda semana; priorize fundamentos que não envelhecem (atenção, embeddings, avaliação, segurança de sistemas).

---

## Parte 4: Fontes para continuar estudando

Sem links numerados: busque pelo nome. Confira sempre a versão atual da documentação.

### 4.1 Documentações oficiais

| Fonte | Para quê |
|---|---|
| Documentação da Anthropic (Claude) | Referência de API, tool use, prompt engineering, prompt caching, boas práticas de agentes |
| Documentação da OpenAI | API, function calling, saídas estruturadas, guias de avaliação |
| Documentação do Google (Gemini) | API e recursos multimodais |
| Hugging Face (Hub, Transformers, PEFT, TRL, cursos) | Modelos abertos, bibliotecas de treino e ajuste, cursos gratuitos |
| Documentação do Ollama e do llama.cpp | Rodar modelos localmente, GGUF, Modelfile |
| Documentação do vLLM | Servir modelos com alto throughput |
| Site do Model Context Protocol | Especificação do MCP e guias de servidores/clientes |
| OWASP (projeto sobre riscos de aplicações com LLM) | Lista de riscos e boas práticas de segurança |
| Documentação do OpenTelemetry | Convenções semânticas para observabilidade, incluindo GenAI |
| Documentação de Langfuse, LangSmith, Arize Phoenix, promptfoo, DeepEval, Ragas | Observabilidade e avaliação |
| Lei Geral de Proteção de Dados (Lei nº 13.709/2018) e ANPD | Texto legal e orientações oficiais sobre tratamento de dados no Brasil |

### 4.2 Cursos e materiais didáticos

- **DeepLearning.AI:** cursos curtos sobre prompting, RAG, agentes, avaliação e fine-tuning, em colaboração com vários fornecedores.
- **Hugging Face Learn:** cursos de NLP/LLMs, agentes e uso da biblioteca Transformers.
- **Andrej Karpathy:** série "Neural Networks: Zero to Hero" e vídeos sobre construir um GPT do zero e sobre tokenização; excelentes para entender por dentro.
- **Stanford CS224N (NLP com Deep Learning)** e **CS336 (modelos de linguagem do zero)**: aulas disponíveis publicamente.
- **fast.ai (Practical Deep Learning):** abordagem prática e de cima para baixo.
- **Cursos de ML de Andrew Ng:** base de aprendizado de máquina.
- **Livros:** "Deep Learning" (Goodfellow, Bengio, Courville) como referência de base; "Speech and Language Processing" (Jurafsky e Martin) para PLN, com rascunhos abertos online; "Designing Machine Learning Systems" (Chip Huyen) para sistemas em produção; "AI Engineering" (Chip Huyen) sobre construir aplicações com modelos de fundação.
- **Blogs técnicos de engenharia dos fornecedores:** artigos sobre construir agentes eficazes, context engineering e avaliação; busque pelos blogs de engenharia da Anthropic, OpenAI e Hugging Face.

### 4.3 Papers clássicos

Todos podem ser encontrados pelo título no arXiv ou em Google Scholar.

| Paper | Autores principais | Tema |
|---|---|---|
| *Attention Is All You Need* (2017) | Vaswani et al. | Introduz o transformer |
| *BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding* (2018) | Devlin et al. | Pré-treino bidirecional, embeddings contextuais |
| *Language Models are Few-Shot Learners* (2020) | Brown et al. (GPT-3) | In-context learning, few-shot |
| *Scaling Laws for Neural Language Models* (2020) | Kaplan et al. | Leis de escala |
| *Training Compute-Optimal Large Language Models* (2022) | Hoffmann et al. (Chinchilla) | Relação ótima entre dados e parâmetros |
| *Training language models to follow instructions with human feedback* (2022) | Ouyang et al. (InstructGPT) | RLHF aplicado a instruções |
| *Chain-of-Thought Prompting Elicits Reasoning in Large Language Models* (2022) | Wei et al. | Raciocínio passo a passo |
| *ReAct: Synergizing Reasoning and Acting in Language Models* (2022) | Yao et al. | Padrão de agente raciocínio + ação |
| *Toolformer: Language Models Can Teach Themselves to Use Tools* (2023) | Schick et al. | Uso de ferramentas |
| *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks* (2020) | Lewis et al. | RAG |
| *Dense Passage Retrieval for Open-Domain Question Answering* (2020) | Karpukhin et al. | Recuperação densa |
| *LoRA: Low-Rank Adaptation of Large Language Models* (2021) | Hu et al. | Fine-tuning eficiente |
| *QLoRA: Efficient Finetuning of Quantized LLMs* (2023) | Dettmers et al. | Fine-tuning com modelo quantizado em 4-bit |
| *Direct Preference Optimization: Your Language Model is Secretly a Reward Model* (2023) | Rafailov et al. | DPO |
| *Constitutional AI: Harmlessness from AI Feedback* (2022) | Bai et al. (Anthropic) | Alinhamento com feedback de IA |
| *FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness* (2022) | Dao et al. | Atenção eficiente |
| *Efficient Memory Management for Large Language Model Serving with PagedAttention* (2023) | Kwon et al. | Base do vLLM |
| *Fast Inference from Transformers via Speculative Decoding* (2022) | Leviathan et al. | Decodificação especulativa |
| *Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena* (2023) | Zheng et al. | LLM-as-judge e seus vieses |
| *Lost in the Middle: How Language Models Use Long Contexts* (2023) | Liu et al. | Uso do contexto longo |
| *Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection* (2023) | Greshake et al. | Prompt injection indireta |
| *Mixtral of Experts* (2024) | Jiang et al. | Mixture of Experts em modelo aberto |
| *Llama 2: Open Foundation and Fine-Tuned Chat Models* (2023) | Touvron et al. | Modelo aberto e receita de alinhamento |

### 4.4 Comunidades e prática contínua

- Seções de discussão e fóruns do Hugging Face, comunidades de Ollama, llama.cpp e vLLM.
- Competições e problemas práticos (por exemplo, Kaggle) para exercitar dados e avaliação.
- Releia a documentação oficial dos fornecedores a cada trimestre: nomes de modelos, limites e preços mudam rápido.
- Contribua: abra issues, escreva sobre o que aprendeu, publique seus evals. Ensinar é a melhor revisão.

---

### Encerramento

Os fundamentos que mais duram são poucos: **entender o que o modelo vê (contexto), dar-lhe os dados certos (RAG), medir (evals), proteger (segurança) e operar com custo sob controle.** O resto é ferramenta que muda a cada trimestre. Volte ao [01-fundamentos-llm.md](01-fundamentos-llm.md) quando precisar recomeçar, ou ao [05-avaliacao-e-observabilidade.md](05-avaliacao-e-observabilidade.md) quando precisar decidir com dados.
