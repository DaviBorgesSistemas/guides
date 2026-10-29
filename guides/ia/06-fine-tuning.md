# Fine-tuning de LLMs: quando, como e a que custo

*Este capítulo explica quando ajustar (fine-tunar) um modelo vale a pena, quais técnicas existem (SFT, LoRA/QLoRA, DPO, GRPO, destilação), como preparar dados, estimar VRAM, treinar com TRL/PEFT, exportar para GGUF e avaliar. É para quem já usa LLMs e RAG e quer decidir com critério se precisa treinar.*

> Pré-requisitos: [Fundamentos de LLM](01-fundamentos-llm.md) e [Prompt e context engineering](02-prompt-e-context-engineering.md). Para a alternativa mais comum, veja [RAG](04-rag.md).

## 1. O que é fine-tuning

**Fine-tuning** é continuar o treinamento de um modelo já pré-treinado com **seus** dados, ajustando os pesos para que ele se comporte de um jeito específico.

Analogia: o modelo base é um profissional recém-formado, generalista. Prompt e RAG são o **manual e as anotações** que você entrega a ele em cada tarefa. Fine-tuning é o **treinamento no emprego**: depois dele, ele já faz do seu jeito, sem precisar do manual a cada vez.

```text
Modelo base (pré-treinado, bilhões de tokens)
        │  + seus exemplos (centenas a dezenas de milhares)
        ▼
Treino adicional (atualiza pesos, total ou parcialmente)
        ▼
Modelo ajustado  ─► mesma arquitetura, comportamento novo
```

## 2. Quando vale (e quando NÃO vale)

Fine-tuning é a **última** ferramenta a tentar, não a primeira. Quase todo mundo que "precisa de fine-tuning" precisa, na verdade, de um prompt melhor, de exemplos ou de RAG.

### 2.1 Árvore de decisão

```text
O modelo erra na tarefa?
│
├─ 1. PROMPT: instruções claras, papel, formato, restrições (cap. 02)
│     resolveu? ─ sim ─► pare aqui
│
├─ 2. FEW-SHOT: 3-10 exemplos bons no prompt
│     resolveu? ─ sim ─► pare aqui
│
├─ 3. O erro é falta de CONHECIMENTO (fatos privados, atuais, citáveis)?
│     └─ sim ─► RAG (cap. 04). Não fine-tune para "ensinar fatos".
│
├─ 4. Modelo maior / melhor roteamento / ferramentas resolvem?
│
└─ 5. FINE-TUNING quando o problema é COMPORTAMENTO, e:
      • estilo/tom/formato rígido e consistente, em escala
      • tarefa estreita onde um modelo pequeno ajustado iguala um grande (custo/latência)
      • prompt gigante repetido em milhões de chamadas (embutir no peso)
      • domínio com jargão/formato que o modelo trata mal
      • comportamento difícil de descrever, fácil de demonstrar
      • precisa rodar local/offline, com modelo pequeno
```

### 2.2 Tabela comparativa

| Técnica | Melhor para | Custo inicial | Atualizar | Principal limite |
|---|---|---|---|---|
| Prompt | Instruções, formato, tom | Mínimo | Instantâneo | Gasta tokens a cada chamada |
| Few-shot | Padrões por demonstração | Baixo | Instantâneo | Contexto limitado, custo por chamada |
| RAG | Fatos privados/atuais, citações | Médio | Reindexa | Qualidade da busca |
| Fine-tuning | Estilo, formato, tarefa, comportamento | Alto | Retreinar | Ensina mal fatos novos; precisa de dados |
| Prompt + RAG + FT | Produto maduro | Alto | Misto | Complexidade |

### 2.3 Quando NÃO fazer

- Você não tem **dados** de qualidade nem avaliação definida (sem métrica, não saberá se melhorou).
- O objetivo é "o modelo saber a nossa documentação": isso é RAG.
- O conhecimento muda toda semana.
- Você ainda não esgotou prompt, few-shot e um modelo melhor.
- Precisa controlar acesso por usuário: dado vira pesos, e não existe ACL em pesos.
- Não há necessidade de escala: se são 200 chamadas por dia, um prompt bom num modelo forte custa menos que o projeto de fine-tuning.

## 3. O que fine-tuning ensina bem (e mal)

| Ensina bem | Ensina mal |
|---|---|
| **Estilo e tom** (voz da marca, formalidade) | **Conhecimento factual novo** (nomes, datas, políticas) |
| **Formato** (JSON no schema exato, estrutura de laudo) | Fatos que mudam |
| **Tarefa** (classificar tickets em 40 categorias, extrair campos) | Raciocínio profundo que o modelo base não tem |
| **Comportamento** (recusar fora do escopo, perguntar antes de agir, usar ferramentas no padrão) | Informação rastreável/citável |
| **Eficiência** (resposta curta e certa, sem prompt longo) | Atualizações pontuais |

Por que fatos novos falham? Treinar com poucos exemplos de um fato tende a gerar **memorização frágil e alucinação**: o modelo aprende a *soar* como quem sabe, sem de fato armazenar de forma confiável. Há evidência de que ensinar fatos novos por fine-tuning pode até **aumentar** alucinação em geral. Regra: **RAG para o que o modelo sabe; fine-tuning para como ele age**.

⚠️ Uma exceção legítima é **continued pretraining** em grande volume de texto de domínio (seção 4.1), que muda o conhecimento do modelo, mas é caro e exige milhões a bilhões de tokens.

## 4. Tipos de treinamento

```text
Pré-treino ─► Continued pretraining ─► SFT ─► Preference tuning ─► RL (recompensa verificável)
(do zero)     (domínio, sem rótulo)    (demonstrações) (A é melhor que B)   (certo/errado automático)
```

### 4.1 Continued pretraining (CPT)

Continua o treino por **previsão do próximo token** em texto bruto do domínio (jurídico, médico, código interno, idioma específico). Ensina vocabulário e conhecimento do domínio. Exige muito texto, muita GPU e cuidado com esquecimento (misture dados gerais, "replay"). Raramente é o que uma empresa precisa; considere para idiomas/domínios muito sub-representados.

### 4.2 SFT (Supervised Fine-Tuning) / instruction tuning

Treina com pares **entrada → saída desejada** (demonstrações). É o ponto de partida de 90% dos projetos. A perda (loss) normalmente é calculada **só nos tokens da resposta** (o prompt é contexto, não alvo).

### 4.3 Preference tuning

Em vez de "a resposta certa é X", ensina "A é melhor que B". Útil para qualidade subjetiva: tom, segurança, concisão, preferência humana.

| Método | Ideia | Observações |
|---|---|---|
| **RLHF** (PPO) | Treina um *reward model* com preferências humanas; depois otimiza o LLM com RL contra ele | Poderoso, complexo e instável; caro (vários modelos em memória) |
| **DPO** | Otimiza diretamente com pares (escolhida, rejeitada), sem reward model nem RL | Simples, estável; é o padrão pragmático. Usa um modelo de referência (ou adaptadores para evitar cópia) |
| **ORPO** | Funde SFT e preferência numa só etapa, sem modelo de referência | Menos memória e menos etapas |
| **KTO** | Aprende com rótulos binários "bom/ruim" por exemplo, sem precisar de pares | Útil quando você só tem 👍/👎 |

Formato típico de dados DPO: `prompt`, `chosen`, `rejected`.

### 4.4 RL com recompensa verificável (RLVR) e GRPO

Para tarefas em que o acerto é **checável automaticamente** (matemática com resposta numérica, código com testes, JSON válido, SQL que executa), dá para treinar por reforço sem reward model humano: gera-se várias respostas, uma função verifica e dá recompensa. **GRPO** (Group Relative Policy Optimization) compara respostas do mesmo grupo entre si, dispensando o modelo crítico do PPO. É a base de muitos modelos de "raciocínio". Requer tarefa verificável, boa função de recompensa (cuidado com *reward hacking*: o modelo explora brechas) e bastante computação. Bibliotecas como TRL e Unsloth trazem trainers de GRPO; a API é recente e muda, **confira a documentação**.

### 4.5 Destilação

Um modelo **professor** (grande, caro) gera respostas, e um **aluno** (pequeno, barato) é treinado nelas via SFT. É a forma mais comum de obter um modelo pequeno bom numa tarefa estreita.

⚠️ Confira os **termos de uso** do modelo professor: alguns provedores proíbem usar suas saídas para treinar modelos concorrentes (seção 15).

## 5. Métodos eficientes: full FT, LoRA, QLoRA

### 5.1 Full fine-tuning

Atualiza **todos** os pesos. Máxima capacidade, máximo custo de memória (seção 9), e gera uma cópia completa do modelo por tarefa. Reserve para quando LoRA comprovadamente não basta ou quando há muita GPU.

### 5.2 LoRA (Low-Rank Adaptation)

Congela os pesos originais W e treina **duas matrizes pequenas** A e B cujo produto é a atualização:

```text
W' = W + (α / r) · B · A

W: d × k  (congelado, enorme)
B: d × r  ┐ treináveis, r pequeno (8, 16, 32, 64)
A: r × k  ┘
Parâmetros treináveis: r · (d + k)  em vez de  d · k
```

Analogia: em vez de reescrever o livro inteiro (W), você cola um **adesivo fino** (B·A) por cima das páginas importantes. Só o adesivo é treinado e guardado.

Hiperparâmetros:

| Parâmetro | O que é | Valores usuais |
|---|---|---|
| **r (rank)** | Capacidade do adaptador. Maior = mais expressivo e mais memória | 8-64; comece com 16 |
| **lora_alpha (α)** | Escala da atualização (α/r). Controla a "força" do adaptador | Costuma-se usar α = r ou α = 2r |
| **target_modules** | Quais camadas recebem LoRA | Atenção: `q_proj,k_proj,v_proj,o_proj`; para mais capacidade, também MLP: `gate_proj,up_proj,down_proj`. Nomes variam por arquitetura (confira o modelo) |
| **lora_dropout** | Regularização | 0 a 0,1 |
| **bias** | Treinar vieses? | `"none"` |
| **use_rslora** | Estabiliza o escalonamento para r alto | opcional |

Adaptar **todas** as camadas lineares costuma render melhor do que só atenção. Resultados da literatura indicam que LoRA bem configurado chega perto do full FT em muitas tarefas, com menos esquecimento, mas pode ficar atrás em tarefas que exigem aprender muito conteúdo novo.

Vantagens: poucos MBs por adaptador (guarde um por tarefa/cliente), troca de adaptador em tempo de execução, treino em GPU de consumo, menos esquecimento.

### 5.3 QLoRA

LoRA aplicado sobre um modelo base **quantizado em 4 bits**, para caber em GPUs menores.

- **Quantização NF4** (NormalFloat 4-bit): formato de 4 bits desenhado para pesos com distribuição aproximadamente normal, preservando mais informação que 4 bits uniformes.
- **Double quantization**: quantiza também as constantes de quantização, economizando mais memória.
- **Paged optimizers**: evitam estouro de memória em picos, paginando estados do otimizador.
- Os pesos ficam em 4 bits **só para armazenamento**; no cálculo são desquantizados para `bfloat16`. Os adaptadores LoRA são treinados em alta precisão.

Custo: treino algo mais lento que LoRA em 16 bits (desquantização) e pequena perda de qualidade possível. Ganho: modelos de 7-8B treinam em ~12-16 GB de VRAM, e 30B+ cabem em 24-48 GB (ordens de grandeza; seção 9).

### 5.4 Comparativo

| | Full FT | LoRA (16 bits) | QLoRA (4 bits) |
|---|---|---|---|
| Pesos treináveis | 100% | ~0,1-2% | ~0,1-2% |
| VRAM | Muito alta | Média | Baixa |
| Qualidade | Teto | Próxima do full, na maioria dos casos | Próxima da LoRA |
| Velocidade | Boa | Boa | Mais lenta |
| Saída | Modelo inteiro | Adaptador (MBs) | Adaptador (MBs) |
| Esquecimento | Maior risco | Menor | Menor |

### 5.5 Adaptadores e merge

O treino produz um **adaptador** (`adapter_model.safetensors` + `adapter_config.json`). Você pode:

1. **Carregar** o adaptador sobre o modelo base na inferência (flexível: vários adaptadores, um base).
2. **Fazer merge**: somar a atualização aos pesos e salvar um modelo único (mais simples de servir; necessário para converter a GGUF).

```text
base + adapter ─► merge_and_unload() ─► modelo mesclado (pesos 16 bits) ─► GGUF ─► Ollama/llama.cpp
```

⚠️ Faça o merge sobre o modelo base em **16 bits** (bf16/fp16), não sobre os pesos 4 bits. Mesclar em cima de pesos quantizados degrada a qualidade.

## 6. Dados: o que decide o resultado

> "Lixo entra, lixo sai" vale em dobro aqui. **Qualidade vence quantidade.** O artigo LIMA mostrou que ~1.000 exemplos cuidadosamente curados já alinham bem um modelo forte para estilo e formato.

### 6.1 Formatos

**Conversacional (messages / ChatML)**: o padrão atual. Cada exemplo é uma lista de mensagens com papéis.

```json
{"messages": [
  {"role": "system", "content": "Você é um assistente de suporte da Acme. Responda em até 3 frases."},
  {"role": "user", "content": "Como redefino minha senha?"},
  {"role": "assistant", "content": "Acesse Configurações > Segurança > Redefinir senha. Você receberá um e-mail com o link. O link vale por 30 minutos."}
]}
```

O arquivo costuma ser **JSONL** (um JSON por linha). O tokenizador aplica o **chat template** do modelo, que insere os tokens especiais (`<|im_start|>` etc. no ChatML). **Use o template do modelo base**; template errado é uma das causas mais comuns de modelo "burro" depois do treino.

**Alpaca (instruction/input/output)**: formato mais antigo.

```json
{"instruction": "Classifique o sentimento.", "input": "O atendimento foi péssimo.", "output": "negativo"}
```

**Preferência (DPO)**:

```json
{"prompt": "Explique o que é um índice de banco de dados.",
 "chosen": "Um índice é uma estrutura auxiliar que acelera buscas...",
 "rejected": "Índice é uma coisa de banco de dados."}
```

**Com ferramentas (tool use)**: inclua chamadas e resultados de ferramenta no formato que o modelo base espera (veja [Agentes e tool use](07-agentes-e-tool-use.md)).

### 6.2 Quantidade

| Objetivo | Ordem de grandeza (varia muito) |
|---|---|
| Formato/estilo simples | 100 a 1.000 |
| Classificação/extração estreita | 500 a 5.000 |
| Tarefa complexa, comportamento amplo | 5.000 a 50.000+ |
| Preferência (DPO) | 1.000 a dezenas de milhares de pares |
| Continued pretraining | Milhões de tokens a bilhões |

Comece pequeno (algumas centenas de exemplos ótimos), avalie, e só então escale. Plote a curva "desempenho × nº de exemplos" para saber se mais dados ajudam.

### 6.3 Qualidade e curadoria

- **Consistência**: se 30% dos exemplos usam um estilo e 70% outro, o modelo faz uma média ruim. Padronize.
- **Diversidade**: cubra variações reais de entrada (erros de digitação, perguntas vagas, casos-limite, recusas).
- **Inclua os casos difíceis e os "não sei/fora do escopo"** que você quer que o modelo trate.
- **Respostas corretas**: revise por especialista uma amostra; erros viram comportamento.
- **Remova** exemplos truncados, com lixo de formatação, PII desnecessária, respostas "como modelo de linguagem...".
- **Distribuição**: espelhe o tráfego real. Se 80% das perguntas reais são sobre X, o dataset não deve ser 10% X.

### 6.4 Deduplicação

Duplicatas e quase-duplicatas fazem o modelo memorizar e inflacionam a avaliação (o mesmo exemplo no treino e no teste). Use hash exato do texto normalizado e, para quase-duplicatas, MinHash/LSH ou similaridade de embedding com limiar.

```python
import hashlib, json

def normaliza(s: str) -> str:
    return " ".join(s.lower().split())

def deduplica(linhas: list[dict]) -> list[dict]:
    vistos, saida = set(), []
    for ex in linhas:
        chave_txt = normaliza(ex["messages"][-2]["content"])   # a pergunta do usuário
        h = hashlib.sha1(chave_txt.encode()).hexdigest()
        if h not in vistos:
            vistos.add(h)
            saida.append(ex)
    return saida
```

### 6.5 Divisão treino / validação / teste

| Conjunto | Função | Regra |
|---|---|---|
| Treino | Atualiza os pesos | A maior parte |
| Validação | Monitora overfitting, escolhe hiperparâmetros e quando parar | 5-10%, nunca treina |
| Teste | Nota final, **uma vez** | Intocável; idealmente com dados reais |

Divida **depois** de deduplicar e **por grupo** quando houver dependência (todas as conversas de um mesmo cliente/documento no mesmo conjunto), para evitar vazamento por similaridade.

### 6.6 Dados sintéticos

Usar um LLM forte para gerar (ou ampliar) exemplos é prática comum: gerar variações de perguntas, respostas no estilo desejado, casos difíceis, raciocínio passo a passo.

Boas práticas:

1. **Semeie com dados reais** (exemplos reais como few-shot para o gerador), para evitar distribuição artificial.
2. **Filtre**: juiz LLM, regras de validação (JSON válido), execução (código que roda), deduplicação.
3. **Mantenha humano no ciclo** em amostra.
4. Evite **colapso de diversidade** (tudo com o mesmo estilo): varie temperatura, personas, tópicos.
5. Verifique **termos de uso** do modelo gerador (seção 15).
6. Dado sintético **não substitui** o teste real: avalie sempre em dados reais.

### 6.7 Vazamento (leakage)

Vazamento = informação do teste entrando no treino, o que gera nota inflada e decepção em produção.

- Exemplos duplicados ou parafraseados entre treino e teste.
- Respostas sintéticas geradas a partir dos mesmos documentos que viram o teste.
- Benchmarks públicos que o modelo base já viu (contaminação do pré-treino).
- Divisão aleatória em dados com agrupamento natural (mesmo cliente, mesmo contrato).
- Usar o conjunto de teste para decidir hiperparâmetros (vazamento por "overfitting no avaliador").

## 7. Hiperparâmetros

| Parâmetro | Ponto de partida (LoRA/QLoRA) | Notas |
|---|---|---|
| **learning rate** | ~1e-4 a 2e-4 (LoRA); ~1e-5 a 2e-5 (full FT) | O mais sensível. LoRA tolera taxas maiores que full FT |
| **Scheduler** | cosine ou linear, com *warmup* de ~3-10% dos passos | Warmup evita instabilidade inicial |
| **Épocas** | 1-3 | Mais que isso em dataset pequeno = decorar |
| **Batch size efetivo** | 8-64 (`per_device_batch × grad_accum × GPUs`) | Use acumulação de gradiente quando a VRAM limita |
| **max_seq_len** | O percentil ~95-99 do comprimento do seu dado (ex.: 1024-4096) | Maior = mais VRAM (ativações) |
| **packing** | Ativar para exemplos curtos | Concatena exemplos para encher a sequência e acelera; cuide da atenção entre exemplos e do mascaramento |
| **weight decay** | 0 a 0,1 | Regularização leve |
| **optimizer** | `adamw_8bit`/`paged_adamw_8bit` (economiza memória) | AdamW 32 bits é o padrão clássico |
| **Precisão** | `bf16` se a GPU suporta; senão `fp16` | bf16 é mais estável |
| **Seed** | Fixe | Reprodutibilidade |

Receita: rode um treino curto com LR médio, observe as curvas; se a loss de treino cai e a de validação sobe, reduza épocas/LR ou aumente dados. Mude **uma variável por vez**.

### 7.1 Loss só na resposta

Para SFT de chat, treine a loss **apenas nos tokens do assistente**. Treinar também no prompt do usuário desperdiça capacidade e pode fazer o modelo imitar o usuário. Em TRL isso se configura via opções do trainer (por exemplo `assistant_only_loss` ou `completion_only_loss`, dependendo do formato do dataset e da versão; confira na documentação da sua versão), ou com ferramentas como Unsloth (`train_on_responses_only`).

### 7.2 Overfitting

Sinais: loss de treino despenca e a de validação sobe; o modelo repete trechos do treino textualmente; ótimo nos exemplos e fraco em variações. Remédios: menos épocas, LR menor, mais dados/diversidade, dropout, rank menor, *early stopping* pela validação, ou reaproveitar o melhor checkpoint.

### 7.3 Esquecimento catastrófico

Ao treinar numa tarefa estreita, o modelo perde habilidades gerais (seguir instruções, outros idiomas, segurança). Mitigação:

- Prefira **LoRA** (menos esquecimento) e ranks moderados.
- LR baixo e poucas épocas.
- **Replay**: misture 5-30% de dados gerais/instrucionais ao dataset.
- Se o modelo base é "instruct", parta dele e preserve o template.
- **Meça** habilidades gerais antes/depois (seção 12), não presuma.
- Mantenha o adaptador separado: dá para desligá-lo ou rotear só quando necessário.

## 8. Ferramentas

| Ferramenta | O que é | Quando escolher |
|---|---|---|
| **Hugging Face Transformers + PEFT + TRL** | Base do ecossistema. `PEFT` implementa LoRA/QLoRA; `TRL` traz SFT, DPO, ORPO, KTO, GRPO, etc. | Controle total, padrão da indústria, melhor documentação |
| **bitsandbytes** | Quantização 4/8 bits e otimizadores 8 bits | Necessário para QLoRA clássico |
| **Unsloth** | Kernels otimizados: treino mais rápido e com menos VRAM; notebooks prontos; suporte a GRPO e exportação para GGUF | GPU única/pequena, iterar rápido |
| **Axolotl** | Treino orientado a **arquivo YAML** de configuração; multi-GPU, muitos formatos | Reprodutibilidade, configs versionadas, multi-GPU |
| **LLaMA-Factory** | Interface web (e CLI) com muitos modelos e métodos prontos | Quem prefere interface a código |
| **torchtune** | Receitas nativas em PyTorch | Quem quer simplicidade PyTorch puro (confira estado atual do projeto) |
| **DeepSpeed / FSDP / Accelerate** | Distribuição e economia de memória em multi-GPU | Modelos maiores que uma GPU |
| **Serviços gerenciados** | Você envia o dataset e escolhe o modelo base; o provedor treina e hospeda o resultado | Sem infraestrutura de GPU; menos controle, dados saem da sua máquina, o modelo fica preso ao provedor |

Sobre os serviços gerenciados: a ideia é terceirizar o treino. Você sobe um arquivo JSONL (geralmente no formato de mensagens), define alguns hiperparâmetros, e recebe um identificador de modelo ajustado para chamar via API. Prós: zero infraestrutura. Contras: opções limitadas de método/modelo, privacidade (seus dados vão ao provedor), custo de inferência do modelo ajustado e dependência. Quais modelos e métodos são suportados muda com frequência: **confira a documentação do provedor**.

⚠️ Verificações para qualquer ferramenta: versões compatíveis de `torch`, `transformers`, `peft`, `trl`, `bitsandbytes` e CUDA. Fixe as versões num `requirements.txt` e registre-as junto do experimento.

## 9. Hardware e conta de VRAM

### 9.1 O que ocupa memória no treino

```text
VRAM ≈  pesos do modelo
      + gradientes            (só dos parâmetros treináveis)
      + estados do otimizador (Adam guarda 2 números por parâmetro treinável)
      + ativações             (cresce com batch × comprimento da sequência × camadas)
      + overhead (kernels, fragmentação, caches)
```

Bytes por parâmetro (aprox.):

| Item | Precisão | Bytes/param |
|---|---|---|
| Pesos | fp32 / bf16-fp16 / int8 / 4-bit | 4 / 2 / 1 / ~0,5 |
| Gradiente | bf16 / fp32 | 2 / 4 |
| Adam (momentos) | fp32 (2 estados) | 8 |
| Cópia mestre fp32 (mixed precision) | fp32 | 4 |

### 9.2 Ordens de grandeza para um modelo de 7B parâmetros

| Método | Pesos | Grad + Otimizador | Total aproximado (sem ativações) |
|---|---|---|---|
| Full FT, mixed precision, AdamW | ~14 GB (bf16) | ~14 + 56-ish GB (grad, momentos, cópia fp32) | **~100+ GB** |
| Full FT com otimizador 8 bits / offload | ~14 GB | menor | ~40-80 GB |
| LoRA (base em bf16) | ~14 GB | milhões de parâmetros: desprezível | **~16-24 GB** com ativações |
| QLoRA (base em 4 bits) | **~4-5 GB** | desprezível | **~8-16 GB** com ativações |

Ou seja, a regra de bolso: **full FT custa ~12-16 bytes por parâmetro**, enquanto QLoRA custa **~0,5 byte por parâmetro + ativações**. Para 7B: ~100 GB vs ~5 GB de pesos. São estimativas: o consumo real depende de `max_seq_len`, batch, arquitetura e biblioteca. Meça na prática com um treino curto.

Ordem de grandeza por tamanho de modelo com QLoRA (muito aproximado, seq. curtas): 7-8B em 12-16 GB, 13-14B em ~16-24 GB, 30-35B em ~24-48 GB, 70B em ~48-80 GB.

### 9.3 Ativações e como reduzi-las

| Técnica | O que faz | Custo |
|---|---|---|
| **Gradient checkpointing** | Não guarda todas as ativações; recalcula na volta | ~20-30% mais tempo, grande economia de memória |
| **Gradient accumulation** | Simula batch grande somando gradientes de micro-batches | Mais tempo por passo efetivo, sem custo de memória |
| **Flash Attention** | Atenção sem materializar a matriz N×N: memória linear no comprimento e mais rápida | Precisa de GPU/driver compatível; confira suporte |
| **Menor `max_seq_len` / packing** | Menos ativações, menos padding | Truncar pode cortar exemplos |
| **Otimizador 8 bits / paged** | Estados do otimizador menores | Pequena perda numérica |
| **Offload (CPU/NVMe), DeepSpeed ZeRO, FSDP** | Distribui/descarrega estados | Mais lento; configuração mais complexa |
| **Liger kernels e similares** | Kernels fundidos que reduzem memória da loss/embeddings | Depende da biblioteca, confira |

### 9.4 Que hardware usar

| Cenário | Opção |
|---|---|
| Experimentar, modelo ≤ 8B | GPU de consumo com 12-24 GB + QLoRA; ou instância de nuvem por hora |
| Modelos 13-34B | GPU de 24-48 GB com QLoRA, ou 80 GB com LoRA |
| 70B+ ou full FT | Várias GPUs de 80 GB com FSDP/DeepSpeed |
| Sem GPU | Serviço gerenciado ou notebooks de nuvem |

⚠️ No Windows, o suporte a `bitsandbytes` e a alguns kernels melhorou, mas costuma ser mais tranquilo via WSL2 ou Linux. GPUs sem suporte a bf16 (mais antigas) exigem fp16 e mais cuidado com estabilidade.

## 10. Exemplo completo: QLoRA com TRL + PEFT

Objetivo: ajustar um modelo *instruct* pequeno para responder como um assistente de suporte (estilo e formato fixos). Código com comentários; **versões das bibliotecas mudam e alguns nomes de parâmetros foram renomeados recentemente** (marcados abaixo).

```bash
pip install -U torch transformers peft trl bitsandbytes datasets accelerate
```

Dataset em `dados/treino.jsonl` e `dados/val.jsonl`, formato `messages` (seção 6.1).

```python
# treino_qlora.py
import torch
from datasets import load_dataset
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from peft import LoraConfig
from trl import SFTConfig, SFTTrainer

# Escolha um modelo base/instruct com licença adequada ao seu uso (seção 15).
# O nome abaixo é um PLACEHOLDER: use o repositório do modelo que você escolheu.
BASE = "org/modelo-instruct-7b"
SAIDA = "saida/adaptador-suporte"

# 1) Quantização 4-bit NF4 do modelo base (a parte "Q" do QLoRA)
bnb = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",             # NormalFloat 4-bit
    bnb_4bit_use_double_quant=True,        # quantiza também as constantes
    bnb_4bit_compute_dtype=torch.bfloat16, # cálculo em bf16 (use float16 se a GPU não tem bf16)
)

tok = AutoTokenizer.from_pretrained(BASE)
if tok.pad_token is None:                  # muitos modelos não definem pad_token
    tok.pad_token = tok.eos_token

modelo = AutoModelForCausalLM.from_pretrained(
    BASE,
    quantization_config=bnb,
    device_map="auto",
    torch_dtype=torch.bfloat16,
    # attn_implementation="flash_attention_2",  # se instalado e a GPU suportar
)

# 2) Configuração do LoRA
lora = LoraConfig(
    r=16,                                   # rank
    lora_alpha=32,                          # escala = alpha / r = 2
    lora_dropout=0.05,
    bias="none",
    task_type="CAUSAL_LM",
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj",
                    "gate_proj", "up_proj", "down_proj"],   # nomes típicos de Llama/Mistral/Qwen; confira o seu
)

# 3) Dados: o SFTTrainer aplica o chat template do tokenizador ao campo "messages"
ds = load_dataset("json", data_files={"train": "dados/treino.jsonl",
                                      "validation": "dados/val.jsonl"})

# 4) Hiperparâmetros de treino
cfg = SFTConfig(
    output_dir=SAIDA,
    num_train_epochs=2,
    per_device_train_batch_size=2,
    gradient_accumulation_steps=8,          # batch efetivo = 16
    learning_rate=2e-4,
    lr_scheduler_type="cosine",
    warmup_ratio=0.05,
    weight_decay=0.0,
    bf16=True,                              # troque por fp16=True se a GPU não suporta bf16
    optim="paged_adamw_8bit",               # requer bitsandbytes
    gradient_checkpointing=True,            # troca tempo por memória
    max_length=2048,                        # em versões antigas do TRL o nome era max_seq_length
    packing=False,                          # True acelera com exemplos curtos
    logging_steps=10,
    eval_strategy="steps",                  # em versões antigas: evaluation_strategy
    eval_steps=50,
    save_steps=50,
    save_total_limit=2,
    load_best_model_at_end=True,
    metric_for_best_model="eval_loss",
    report_to="none",                       # ou "tensorboard" / "wandb"
    seed=42,
    # assistant_only_loss=True,             # loss só nas respostas; exige template com marcadores de geração.
    #                                         Disponibilidade depende da versão do TRL: confira a documentação.
)

# 5) Treinador. Em versões recentes do TRL o argumento é processing_class=tok;
#    em versões antigas era tokenizer=tok.
treinador = SFTTrainer(
    model=modelo,
    args=cfg,
    train_dataset=ds["train"],
    eval_dataset=ds["validation"],
    peft_config=lora,                       # o TRL aplica o PEFT e prepara o modelo k-bit
    processing_class=tok,
)

treinador.train()
treinador.save_model(SAIDA)                 # salva só o ADAPTADOR (alguns MB)
tok.save_pretrained(SAIDA)
```

Teste rápido do adaptador:

```python
# testar.py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from peft import PeftModel

BASE, ADAPTADOR = "org/modelo-instruct-7b", "saida/adaptador-suporte"
tok = AutoTokenizer.from_pretrained(BASE)
base = AutoModelForCausalLM.from_pretrained(
    BASE, device_map="auto",
    quantization_config=BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4",
                                           bnb_4bit_compute_dtype=torch.bfloat16))
modelo = PeftModel.from_pretrained(base, ADAPTADOR)

msgs = [{"role": "system", "content": "Você é um assistente de suporte da Acme. Responda em até 3 frases."},
        {"role": "user", "content": "Como redefino minha senha?"}]
ids = tok.apply_chat_template(msgs, add_generation_prompt=True, return_tensors="pt").to(modelo.device)
saida = modelo.generate(ids, max_new_tokens=200, do_sample=False)
print(tok.decode(saida[0][ids.shape[-1]:], skip_special_tokens=True))
```

Exemplo de DPO com TRL (esboço; a API de `DPOTrainer`/`DPOConfig` mudou entre versões, **confira**):

```python
from trl import DPOConfig, DPOTrainer
# dataset com colunas: prompt, chosen, rejected
cfg_dpo = DPOConfig(output_dir="saida/dpo", beta=0.1, learning_rate=5e-6,
                    per_device_train_batch_size=2, gradient_accumulation_steps=8,
                    num_train_epochs=1, bf16=True)
# Partindo do modelo já passado por SFT (mesclado ou com adaptador):
# treinador = DPOTrainer(model=modelo_sft, args=cfg_dpo, train_dataset=ds_pref,
#                        processing_class=tok, peft_config=lora)
# treinador.train()
```

LR de DPO é tipicamente **bem menor** que de SFT (da ordem de 1e-6 a 5e-6 em full FT; um pouco maior com LoRA). `beta` controla o quanto o modelo pode se afastar da referência.

## 11. Exportar: merge, GGUF e Ollama / llama.cpp

Fluxo:

```text
adaptador LoRA + base (16 bits) ─► merge ─► pasta HF mesclada ─► convert_hf_to_gguf.py (f16)
                                                              ─► llama-quantize (Q4_K_M, Q5_K_M, Q8_0)
                                                              ─► Ollama (Modelfile) ou llama.cpp
```

### 11.1 Merge

```python
# merge.py: carrega a base em 16 bits (NÃO em 4 bits) e funde o adaptador
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from peft import PeftModel

BASE, ADAPTADOR, DESTINO = "org/modelo-instruct-7b", "saida/adaptador-suporte", "saida/mesclado"

base = AutoModelForCausalLM.from_pretrained(BASE, torch_dtype=torch.bfloat16, device_map="cpu")
mesclado = PeftModel.from_pretrained(base, ADAPTADOR).merge_and_unload()
mesclado.save_pretrained(DESTINO, safe_serialization=True)
AutoTokenizer.from_pretrained(BASE).save_pretrained(DESTINO)
```

### 11.2 Converter para GGUF com llama.cpp

```bash
git clone https://github.com/ggml-org/llama.cpp
cd llama.cpp
pip install -r requirements.txt            # dependências do script de conversão

# 1) HF -> GGUF em f16
python convert_hf_to_gguf.py ../saida/mesclado --outfile ../saida/modelo-f16.gguf --outtype f16

# 2) Quantizar (precisa compilar o llama.cpp para ter o binário llama-quantize)
#    cmake -B build && cmake --build build --config Release
./build/bin/llama-quantize ../saida/modelo-f16.gguf ../saida/modelo-q4_k_m.gguf Q4_K_M
```

Nomes de scripts, binários e opções de build mudam com as versões do llama.cpp (já mudaram no passado): **confira o README atual**.

Quantizações usuais:

| Tipo | Ideia | Uso |
|---|---|---|
| Q8_0 | ~8 bits, quase sem perda | Qualidade máxima quantizada |
| Q5_K_M | Bom equilíbrio | Quando sobra memória |
| **Q4_K_M** | Padrão de custo-benefício | Uso geral em máquina modesta |
| Q3/Q2 | Muito pequenos, perda perceptível | Só se não houver alternativa |

### 11.3 Rodar no llama.cpp

```bash
./build/bin/llama-cli -m ../saida/modelo-q4_k_m.gguf -p "Como redefino minha senha?" -n 200
# ou como servidor com API compatível com OpenAI:
./build/bin/llama-server -m ../saida/modelo-q4_k_m.gguf --port 8080
```

### 11.4 Rodar no Ollama

Arquivo `Modelfile`:

```text
FROM ./saida/modelo-q4_k_m.gguf

# O template DEVE corresponder ao chat template com que você treinou (exemplo ChatML):
TEMPLATE """{{ if .System }}<|im_start|>system
{{ .System }}<|im_end|>
{{ end }}<|im_start|>user
{{ .Prompt }}<|im_end|>
<|im_start|>assistant
"""
SYSTEM "Você é um assistente de suporte da Acme. Responda em até 3 frases."
PARAMETER temperature 0.2
PARAMETER stop "<|im_end|>"
```

```bash
ollama create suporte-acme -f Modelfile
ollama run suporte-acme "Como redefino minha senha?"
```

Alternativa sem merge: o Ollama aceita a instrução `ADAPTER` apontando para um adaptador LoRA convertido para GGUF (script `convert_lora_to_gguf.py` do llama.cpp), sobre o `FROM` do modelo base. Confira a documentação do Ollama para o formato suportado e arquiteturas compatíveis.

⚠️ O erro número 1 pós-exportação é o **template**: se o Modelfile usa um template diferente do usado no treino, a qualidade desaba e parece que "o fine-tuning não funcionou". Mais sobre servir modelos em [Inferência local e produção](11-inferencia-local-e-producao.md).

## 12. Avaliação antes e depois

Sem baseline, "melhorou" é impressão. Defina a avaliação **antes** de treinar. Visão geral em [Avaliação e observabilidade](05-avaliacao-e-observabilidade.md).

### 12.1 Protocolo

```text
1. Congele o conjunto de teste (dados reais, nunca usados no treino/validação)
2. Meça o BASELINE: modelo base + melhor prompt (+ few-shot, + RAG se for o caso)
3. Treine
4. Meça o modelo ajustado com o MESMO protocolo
5. Compare por categoria, não só na média
6. Meça regressões em habilidades gerais
7. A/B em tráfego real antes do 100%
```

O baseline justo é o **modelo base com o melhor prompt possível**, não com o prompt ruim. Muito "ganho de fine-tuning" desaparece diante de um bom prompt.

### 12.2 O que medir

| Tipo | Exemplos |
|---|---|
| Métricas da tarefa | Acurácia/F1 (classificação), exact match/F1 (extração), taxa de JSON válido, execução de SQL correta |
| Qualidade aberta | LLM-juiz com rubrica, comparação pareada (A vs B), revisão humana em amostra |
| Estilo/formato | Regras automáticas (tamanho, campos obrigatórios, idioma) |
| Segurança/recusa | Taxa de recusa correta e de falsa recusa |
| Regressão geral | Pequena suíte de habilidades gerais (instruções, raciocínio, idioma, código) |
| Eficiência | Latência, tokens por resposta, custo por chamada |

### 12.3 Regressões

Monte uma **suíte de regressão** com perguntas fora da sua tarefa (seguir instruções, matemática simples, outros idiomas, recusas de segurança). Se o ajuste piorou isso além do tolerável, reduza épocas/LR/rank, adicione dados de replay, ou mantenha o adaptador ativado só nas rotas que precisam.

### 12.4 A/B e implantação

- **Shadow**: o modelo novo responde em paralelo sem exibir; compare offline.
- **Canário**: 1-5% do tráfego, com métricas de negócio e de qualidade.
- **A/B**: grupos comparáveis, métrica definida antes, tamanho de amostra suficiente.
- Tenha **rollback** imediato (manter o modelo/adaptador anterior servível).
- Versione: dataset, código, hiperparâmetros, modelo base, adaptador, avaliação (como em qualquer experimento de ML).

### 12.5 Ciclo de melhoria

```text
avaliar ─► ler falhas ─► classificar causa ─► corrigir os DADOS (casos faltantes, rótulos errados)
   ▲                                                              │
   └──────────────────────── retreinar ◄──────────────────────────┘
```

Na maioria dos casos, melhorar o **dataset** rende mais que mexer em hiperparâmetros.

## 13. Custos

Sem preços (mudam rápido), mas as parcelas são estas:

| Parcela | Observação |
|---|---|
| Curadoria de dados | Geralmente a maior (tempo de especialista, revisão) |
| Geração sintética | Chamadas a um modelo forte, proporcional ao volume |
| Computação de treino | GPU-horas: tamanho do modelo × tokens × épocas. QLoRA em 7B com poucos milhares de exemplos costuma ser de minutos a poucas horas em uma GPU |
| Iterações | Você vai treinar várias vezes; multiplique |
| Avaliação | Juiz LLM, revisão humana |
| Inferência | Modelo próprio: GPU sempre ligada ou sob demanda. Modelo ajustado em serviço gerenciado: tarifa de inferência própria (confira a documentação) |
| Manutenção | Retreinar quando o modelo base é atualizado ou o domínio muda |

Comparação honesta: o ganho de **custo por chamada** (modelo menor, prompt curto) só compensa se o volume for alto o bastante para amortizar o projeto. Faça a conta com o seu volume.

## 14. Riscos

| Risco | Descrição | Mitigação |
|---|---|---|
| Vazamento de dados privados | O modelo pode **regurgitar** trechos do treino (PII, segredos) | Anonimize, remova segredos, teste extração, não treine com dados que usuários não podem ver |
| Controle de acesso | Dado em pesos não tem ACL | Dados sensíveis por perfil via RAG com ACL ([RAG](04-rag.md)) |
| Envenenamento de dados | Exemplos maliciosos plantam comportamento | Proveniência e revisão do dataset |
| Alucinação "confiante" | Modelo ajustado soa seguro e errado | Avaliação, RAG para fatos, recusa treinada |
| Perda de segurança | Fine-tuning pode enfraquecer alinhamento de segurança do modelo base | Suíte de segurança antes/depois ([Segurança e guardrails](10-seguranca-e-guardrails.md)) |
| Obsolescência | O modelo base envelhece | Plano de retreino e de migração |
| Dependência | Modelo ajustado preso a um provedor | Preferir pesos abertos quando portabilidade importa |

## 15. Licenças e privacidade

- **Licença do modelo base**: "aberto" não significa "livre". Licenças variam (Apache 2.0 e MIT são permissivas; outras, "community licenses", restringem uso comercial acima de certa escala, exigem atribuição ou proíbem certos usos). Leia a licença do modelo **que você escolheu**; ela se aplica também ao derivado (seu modelo ajustado).
- **Licença dos dados**: dados raspados da web, conteúdo protegido por direitos autorais, datasets com licença não comercial. Registre a **proveniência** de cada fonte.
- **Termos de uso do modelo gerador**: usar saídas de um modelo (professor) para treinar outro pode ser proibido ou restrito pelos termos do provedor. Confira antes de destilar ou gerar dados sintéticos.
- **Privacidade e LGPD**: dados pessoais no treino exigem base legal, minimização e atenção a direitos de exclusão; **apagar um dado de um modelo já treinado é difícil**. Anonimize antes. Serviços gerenciados significam enviar dados a terceiro: verifique contrato, retenção e uso para treino do provedor.
- **Segredos**: nunca inclua chaves, senhas e tokens no dataset.
- Documente tudo num **model card** simples: base, dados, método, métricas, limitações, licença.

## 16. Armadilhas comuns

- Tentar ensinar **fatos** por fine-tuning em vez de usar RAG.
- Pular o baseline com prompt bom e atribuir ao fine-tuning o ganho do prompt.
- Chat template diferente entre treino e inferência.
- Treinar a loss também no prompt do usuário.
- Dataset inconsistente (estilos misturados) ou com respostas erradas.
- Teste contaminado (duplicatas, parafrases, mesmo cliente).
- Muitas épocas em dataset pequeno: decoração.
- Mesclar adaptador sobre pesos 4 bits.
- Não medir regressões em habilidades gerais.
- Esquecer `pad_token`/EOS, causando respostas que não terminam ou terminam cedo.
- Pular a leitura de exemplos gerados pelo modelo: as curvas de loss não dizem se a resposta ficou boa.
- Ignorar licenças e dados pessoais até o dia do lançamento.

## 17. Resumo

- Ordem: **prompt → few-shot → RAG → fine-tuning**. Fine-tuning ensina **comportamento** (estilo, formato, tarefa), não **fatos**.
- Tipos: CPT (conhecimento de domínio em escala), **SFT** (demonstrações), **preference tuning** (RLHF, **DPO**, ORPO, KTO), **RL com recompensa verificável** (GRPO), **destilação** (professor para aluno).
- **LoRA** treina matrizes de baixo ranque (`W + (α/r)·B·A`); **QLoRA** faz o mesmo sobre base em 4 bits NF4. Para a maioria, QLoRA/LoRA com r=16 em todas as camadas lineares é o começo.
- **Dados decidem**: poucos, consistentes, diversos e corretos vencem muitos e sujos. Deduplique, divida por grupo, mantenha o teste intocável e desconfie de vazamento.
- VRAM: pesos + gradientes + otimizador + ativações. Full FT ~12-16 bytes/param; QLoRA ~0,5 byte/param + ativações. Gradient checkpointing, accumulation e Flash Attention aliviam.
- Ferramental: Transformers + PEFT + TRL (base), Unsloth (velocidade), Axolotl (YAML), LLaMA-Factory (interface), serviços gerenciados (sem infraestrutura, menos controle).
- Exportação: merge em 16 bits, converter para GGUF, quantizar (Q4_K_M), Ollama/llama.cpp com o **template correto**.
- Avalie antes e depois contra um baseline forte, com suíte de regressão e A/B; planeje custos, licenças e privacidade.

## 18. Checklist

**Decisão**
- [ ] Esgotei prompt, few-shot, modelo maior e RAG?
- [ ] O problema é de comportamento (e não de conhecimento)?
- [ ] Há volume que justifique o custo (ou necessidade de rodar local/pequeno)?
- [ ] Métrica e conjunto de teste definidos **antes** de treinar

**Dados**
- [ ] Formato correto (messages/ChatML) e chat template do modelo base
- [ ] Qualidade revisada por especialista em amostra; estilo consistente
- [ ] Casos difíceis, recusas e "fora do escopo" incluídos
- [ ] Deduplicado; divisão treino/val/teste por grupo; sem vazamento
- [ ] Dados sintéticos filtrados, semeados com dados reais e com termos de uso verificados
- [ ] Sem PII desnecessária nem segredos

**Treino**
- [ ] Método escolhido (QLoRA/LoRA/full) e VRAM estimada
- [ ] LR, épocas, batch efetivo, `max_seq_len` justificados; seed fixa
- [ ] Loss apenas nas respostas
- [ ] Monitoramento de loss de treino × validação; *early stopping*/melhor checkpoint
- [ ] Versões de bibliotecas fixadas e registradas

**Avaliação**
- [ ] Baseline com o melhor prompt (e RAG, se aplicável)
- [ ] Comparação por categoria; leitura manual de falhas
- [ ] Suíte de regressão (habilidades gerais e segurança)
- [ ] Shadow/canário/A/B antes de 100%; rollback pronto

**Entrega e governança**
- [ ] Merge em 16 bits, GGUF quantizado, template do Modelfile igual ao do treino
- [ ] Licenças do modelo base e dos dados verificadas; proveniência registrada
- [ ] Privacidade/LGPD avaliada; model card escrito
- [ ] Plano de retreino e monitoramento em produção

Próximos passos: [RAG](04-rag.md) para fatos e citações, [Avaliação e observabilidade](05-avaliacao-e-observabilidade.md), [Segurança e guardrails](10-seguranca-e-guardrails.md) e [Inferência local e produção](11-inferencia-local-e-producao.md).
