# Fundamentos de LLMs

*Como um modelo de linguagem realmente funciona por dentro (tokens, embeddings, atenção, contexto, amostragem, treino) e o que isso implica na prática: custo, limites, alucinação e escolha de modelo. Para quem usa LLMs no dia a dia e quer parar de tratá-los como caixa-preta.*

> Pré-requisito: [Fundamentos de IA e Machine Learning](00-fundamentos-ia-e-ml.md). Este capítulo assume que você sabe o que são pesos, loss, gradiente e rede neural.

> ⚠️ **Sobre fatos voláteis.** Nomes de modelos, versões, preços e tamanhos de contexto mudam em semanas. Neste capítulo, nomes aparecem só como exemplo e valores aparecem como ordem de grandeza. Sempre confira na documentação oficial do provedor. Os princípios (tokens, atenção, amostragem, treino) envelhecem muito mais devagar.

---

## 1. A ideia central: prever o próximo token

Um LLM (Large Language Model) é, no fundo, uma função que recebe uma sequência de tokens e devolve uma **distribuição de probabilidade sobre o próximo token**. Para gerar texto, o sistema sorteia (ou escolhe) um token, anexa à sequência e repete.

```text
 "O céu é"  -->  [ LLM ]  -->  P(próximo token)
                                 " azul"   0.62
                                 " lindo"  0.11
                                 " o"      0.05
                                 ...
        escolhe " azul"  -->  "O céu é azul"  -->  [ LLM ]  -->  ...
```

Analogia: o autocompletar do celular, mas treinado em uma fração enorme da internet, livros e código, com bilhões de parâmetros capazes de capturar gramática, fatos, estilos e até padrões de raciocínio.

Consequências importantes já aqui:

- O modelo **não consulta um banco de fatos**. Ele reproduz padrões estatísticos aprendidos.
- Gerar é **sequencial**: cada token depende dos anteriores (isso explica latência e KV cache, seção 6).
- A saída é **probabilística**: o mesmo prompt pode render respostas diferentes (seção 7).

---

## 2. Tokens e tokenização

### 2.1. O que é um token

O modelo não lê caracteres nem palavras: lê **tokens**, pedaços de texto de um vocabulário fixo (tipicamente dezenas de milhares a algumas centenas de milhares de entradas). Um token pode ser uma palavra comum, um pedaço de palavra, um espaço + palavra ou um byte isolado.

```text
Texto:    "Anticonstitucionalissimamente"
Tokens:   ["Ant", "icon", "stit", "ucion", "al", "issim", "amente"]   (exemplo ilustrativo)
```

Os cortes reais dependem do tokenizador de cada modelo. **Tokenizadores diferentes geram contagens diferentes para o mesmo texto**, então nunca compare custo entre provedores só por "preço por milhão de tokens" sem medir.

### 2.2. BPE (Byte Pair Encoding) em intuição

A maioria dos tokenizadores modernos usa BPE ou variantes:

1. Comece com um vocabulário de bytes (ou caracteres).
2. Conte qual **par adjacente** aparece mais no corpus.
3. Funda esse par em um novo token.
4. Repita até atingir o tamanho de vocabulário desejado.

```text
corpus: "banana banana bana"
passo 0: b a n a n a ...
passo 1: par mais frequente "an" -> token "an":   b an an a
passo 2: "an"+"an" -> "anan"? ou "ba"+"n"... (depende da frequência)
...
resultado: palavras frequentes viram 1 token; raras viram vários pedaços
```

Efeito prático: **idiomas e domínios sub-representados no corpus viram mais tokens por palavra**. Português costuma gastar mais tokens que inglês para a mesma ideia (ordem de grandeza: algo como 1,2x a 1,5x, varia por tokenizador). Código, JSON com muitas aspas e números longos também são "caros".

### 2.3. Contando tokens na prática

Exemplo com `tiktoken` (tokenizador de modelos da OpenAI; serve para ver o fenômeno, a contagem de outros modelos difere):

```python
# pip install tiktoken
import tiktoken

enc = tiktoken.get_encoding("cl100k_base")

textos = [
    "The quick brown fox jumps over the lazy dog.",
    "A rápida raposa marrom pula sobre o cão preguiçoso.",
    "12345678901234567890",
    '{"nome": "Ana", "idade": 30}',
]

for t in textos:
    ids = enc.encode(t)
    pedacos = [enc.decode([i]) for i in ids]
    print(f"{len(t):3d} chars -> {len(ids):3d} tokens | {pedacos}")
```

Para modelos de outros provedores, use o contador oficial deles (a maioria expõe um endpoint ou biblioteca de contagem de tokens; confira na documentação oficial).

Regra de bolso (apenas estimativa): em inglês, 1 token ≈ 4 caracteres ≈ 0,75 palavra. Para português, conte um pouco menos de palavras por token.

### 2.4. Armadilhas causadas pela tokenização

| Sintoma | Causa |
|---|---|
| Modelo erra "quantos R tem em morango" | Ele vê tokens, não letras |
| Inverter uma string falha | Idem: não há acesso nativo a caracteres |
| Aritmética com números grandes falha | Números são quebrados em pedaços arbitrários |
| Espaços e maiúsculas mudam a resposta | "casa", " casa" e "Casa" são tokens distintos |
| Custo maior que o esperado em PT-BR/JSON | Mais tokens por unidade de informação |

---

## 3. Embeddings: tokens viram vetores

Cada token é mapeado para um **vetor de números** (embedding), com algumas centenas a alguns milhares de dimensões. Esse vetor é aprendido no treino: tokens com usos parecidos ficam "perto" no espaço.

```text
token id 4821 ("gato")  -->  [0.12, -0.83, 0.05, ..., 0.44]   (d números)
```

Analogia: coordenadas num mapa de significado. "gato" fica perto de "felino" e longe de "imposto".

Dentro do modelo, esses vetores passam por dezenas de camadas que os refinam, misturando informação de outros tokens (atenção). No fim, o vetor da última posição é projetado de volta para o vocabulário, gerando a distribuição do próximo token.

> 💡 Não confunda o embedding **interno** de token (parte do LLM) com **modelos de embedding** para busca semântica, que são modelos separados e treinados para representar frases/documentos inteiros. Veja [Embeddings e busca vetorial](03-embeddings-e-busca-vetorial.md).

---

## 4. Atenção e Transformer, em nível intuitivo

### 4.1. O problema que a atenção resolve

Em "O banco recusou o empréstimo porque **ele** estava sem fundos", a que se refere "ele"? Para decidir, o token "ele" precisa **olhar para outros tokens** e pesar a relevância de cada um. Isso é atenção.

### 4.2. Query, Key, Value

Analogia da biblioteca: cada token faz uma **pergunta** (Query), todos os outros têm uma **etiqueta** (Key) e um **conteúdo** (Value). O token compara sua pergunta com todas as etiquetas, calcula pesos e devolve uma média ponderada dos conteúdos.

```text
Para cada token t:
    pesos = softmax( Q_t · K_todos / sqrt(d) )      # quanto olhar para cada token
    saída_t = soma( pesos_i * V_i )                  # mistura ponderada de informação

Atenção causal: o token t só olha para tokens <= t (não vê o futuro).
```

Cada camada tem **várias "cabeças" de atenção** em paralelo (multi-head), cada uma podendo especializar-se em um tipo de relação (sintaxe, correferência, posição etc.).

### 4.3. O bloco Transformer

```text
 entrada (tokens -> embeddings + posição)
            |
   +--------v---------+
   |  Atenção (multi- |   x N camadas
   |  head, causal)   |   (dezenas a ~100+)
   |  + residual/norm |
   |  Feed-forward    |
   |  + residual/norm |
   +--------+---------+
            |
   projeção para vocabulário --> softmax --> P(próximo token)
```

- **Feed-forward (MLP):** onde grande parte dos "fatos" parece ficar armazenada nos pesos.
- **Residual/normalização:** estabilizam o treino de redes profundas.
- **Posição:** o modelo precisa saber a ordem dos tokens; isso é feito por codificações posicionais (ex.: RoPE em muitos modelos atuais).

### 4.4. Custo da atenção

Atenção compara cada token com todos os anteriores: custo **quadrático** no comprimento do contexto na formulação ingênua. Por isso contextos longos são caros e há muitas otimizações (FlashAttention, atenção em janela, GQA/MQA, etc.). Você não precisa implementá-las, mas precisa saber: **dobrar o contexto mais que dobra o esforço de computação do prefill** (seção 6).

### 4.5. Mixture of Experts (MoE)

Alguns modelos usam MoE: o modelo tem muitos "especialistas" no feed-forward, mas **ativa só alguns por token**. Resultado: total de parâmetros alto, parâmetros **ativos** por token bem menores, o que reduz custo de inferência. Em compensação, **todos os pesos precisam caber na memória**. Importante ao rodar modelos abertos localmente.

---

## 5. Janela de contexto

A **janela de contexto** é o máximo de tokens que o modelo consegue processar de uma vez: **entrada + saída** (em geral soma tudo: system prompt, histórico, documentos, ferramentas, resposta).

```text
|<------------------ janela de contexto ------------------>|
| system | histórico | docs recuperados | pergunta | resposta |
```

Ordem de grandeza (confira na documentação oficial, muda rápido): modelos atuais vão de dezenas de milhares a centenas de milhares de tokens, e alguns oferecem cerca de 1 milhão ou mais.

Pontos que o iniciante ignora:

- **Contexto grande não é memória.** Cada chamada recomeça do zero; o "histórico" é reenviado por você.
- **Mais contexto = mais custo e mais latência** (você paga por token de entrada em toda chamada).
- **Qualidade não é uniforme no contexto** (seção 14.3).
- O limite de **saída** costuma ser bem menor que o de entrada.

### 5.1. O "chat" é uma ilusão de histórico

```python
# Toda chamada reenvia o histórico completo.
mensagens = [
    {"role": "user", "content": "Meu nome é Davi."},
    {"role": "assistant", "content": "Prazer, Davi!"},
    {"role": "user", "content": "Qual é o meu nome?"},   # só funciona porque as 2 de cima foram reenviadas
]
```

Gerenciar o que entra nessa lista é o tema central de [Prompt e Context Engineering](02-prompt-e-context-engineering.md).

---

## 6. Inferência: prefill, decode e KV cache

A geração tem duas fases:

| Fase | O que faz | Característica |
|---|---|---|
| **Prefill** | Processa todo o prompt de entrada de uma vez | Paralelizável; limitada por computação; define o *time to first token* |
| **Decode** | Gera 1 token por vez | Sequencial; limitada por banda de memória; define tokens/segundo |

### 6.1. KV cache

No decode, cada novo token precisa das Keys e Values de **todos** os tokens anteriores. Recalcular isso a cada passo seria desperdício; então o sistema **guarda K e V em memória** (KV cache).

```text
Sem cache:  passo n recalcula K,V de n tokens   -> custo cresce muito
Com cache:  passo n calcula K,V só do token novo e reusa o resto
```

Consequências práticas:

- O KV cache **consome memória de GPU proporcional ao contexto x número de requisições simultâneas**. É um dos principais limitadores de throughput em produção (veja [Inferência e produção](11-inferencia-local-e-producao.md)).
- **Cache de prompt (prompt caching)** dos provedores é a mesma ideia levada para a API: se o **prefixo** do seu prompt é idêntico a uma chamada recente, o provedor reaproveita o KV já calculado e cobra menos (e responde mais rápido). Isso exige colocar o conteúdo estável **no início** do prompt. Detalhes no capítulo [Prompt e Context Engineering](02-prompt-e-context-engineering.md).

---

## 7. Parâmetros de amostragem

O modelo devolve probabilidades; **você** (ou o provedor) decide como escolher o token.

### 7.1. Temperature

Divide os logits antes do softmax.

```text
temperature -> 0  : quase sempre o token mais provável (determinístico-ish)
temperature = 1   : distribuição "natural" do modelo
temperature > 1   : achata a distribuição, mais aleatório/criativo, mais erros
```

### 7.2. Top-k e top-p (nucleus)

- **top-k:** considera só os k tokens mais prováveis.
- **top-p:** considera o menor conjunto de tokens cuja probabilidade acumulada ≥ p (ex.: 0,9).

### 7.3. Seed

Fixa a semente do sorteio, buscando reprodutibilidade. Mesmo com seed e temperature 0, **nem toda API garante saída idêntica** (paralelismo em GPU, versões do modelo, batching). Trate determinismo como "melhor esforço" (confira na documentação do provedor).

### 7.4. Demonstração executável

```python
import numpy as np

def amostrar(logits, temperature=1.0, top_k=None, top_p=None, rng=None):
    rng = rng or np.random.default_rng()
    logits = np.array(logits, dtype=float)
    if temperature <= 1e-6:                       # greedy
        return int(np.argmax(logits))
    probs = np.exp((logits - logits.max()) / temperature)
    probs /= probs.sum()

    ordem = np.argsort(-probs)                    # do mais para o menos provável
    if top_k:
        ordem = ordem[:top_k]
    if top_p:
        acumulada = np.cumsum(probs[ordem])
        corte = np.searchsorted(acumulada, top_p) + 1
        ordem = ordem[:corte]

    p = probs[ordem] / probs[ordem].sum()         # renormaliza
    return int(rng.choice(ordem, p=p))

vocab = ["azul", "lindo", "o", "nublado", "banana"]
logits = [3.0, 1.5, 1.0, 0.5, -2.0]

rng = np.random.default_rng(42)                   # "seed"
for temp in (0.0, 0.7, 1.5):
    amostras = [vocab[amostrar(logits, temp, top_p=0.95, rng=rng)] for _ in range(10)]
    print(f"T={temp}: {amostras}")
```

### 7.5. O que usar quando

| Tarefa | Temperature | Observação |
|---|---|---|
| Extração, classificação, código, SQL | 0 a 0,3 | Queremos consistência |
| Resumo, Q&A factual | 0 a 0,5 | |
| Escrita criativa, brainstorming | 0,7 a 1,0 | Varie e escolha |
| Gerar N variações para votar (self-consistency) | 0,7 a 1,0 | Veja o capítulo 02 |

> ⚠️ Alguns provedores e modelos de raciocínio **restringem ou ignoram** esses parâmetros (por exemplo, fixam temperature). Confira na documentação oficial do modelo que você usa. Ajuste **temperature ou top-p, não os dois ao mesmo tempo** (recomendação comum).

---

## 8. Como um LLM é treinado

```text
  Dados brutos           Pré-treino              Pós-treino
 (web, livros,   -->   prever próximo   -->   SFT --> RLHF/DPO --> RL verificável
  código)               token (self-sup.)     (obedecer)  (preferir)   (acertar tarefas)
        |                      |                    |
   "base model"       sabe completar texto     "assistente"
```

### 8.1. Pré-treino

Prever o próximo token em trilhões de tokens. Custo gigantesco (milhares de GPUs, semanas a meses). Produz o **modelo base**: conhece muito, mas apenas completa texto, não "obedece" instruções.

### 8.2. SFT (Supervised Fine-Tuning)

Ajuste com milhares a milhões de exemplos `(instrução, resposta ideal)`. Ensina o formato de assistente: seguir instruções, responder em turnos, recusar certas coisas.

### 8.3. RLHF e DPO

- **RLHF:** humanos comparam respostas; treina-se um **modelo de recompensa** que prevê preferência; otimiza-se o LLM contra essa recompensa (ex.: PPO).
- **DPO (Direct Preference Optimization):** usa pares "preferida vs. rejeitada" diretamente, sem modelo de recompensa separado nem loop de RL. Mais simples e estável.

Efeito colateral conhecido: o modelo aprende a **agradar** (sycophancy), o que pode levá-lo a concordar com você mesmo quando você está errado.

### 8.4. RL com recompensa verificável (RLVR)

Em domínios com resposta checável (matemática, código com testes, puzzles), a recompensa é **automática**: passou no teste? resposta bate? O modelo gera muitas tentativas e reforça as que acertam. É a base dos modelos de raciocínio atuais.

### 8.5. Tabela-resumo

| Etapa | Dados | Objetivo | Resultado |
|---|---|---|---|
| Pré-treino | Trilhões de tokens | Prever próximo token | Conhecimento e linguagem |
| SFT | Exemplos instrução/resposta | Seguir instruções | Assistente básico |
| RLHF/DPO | Preferências humanas ou sintéticas | Alinhar a preferências | Tom, utilidade, segurança |
| RLVR | Tarefas com verificador | Acertar problemas | Raciocínio, código, matemática |

Quando faz sentido você mesmo ajustar um modelo: capítulo [Fine-tuning](06-fine-tuning.md).

---

## 9. Modelos de raciocínio (reasoning)

Modelos de raciocínio gastam **tokens extras "pensando"** antes de responder (cadeia de pensamento interna), treinados via RL para usar esse espaço de forma útil.

```text
Modelo padrão:       pergunta ------------------------> resposta
Modelo de raciocínio: pergunta --> [pensamento longo] --> resposta
                                    (tokens cobrados como saída; pode ficar oculto ou resumido)
```

| Aspecto | Padrão | Raciocínio |
|---|---|---|
| Latência | Baixa | Maior (segundos a minutos) |
| Custo | Menor | Maior (tokens de pensamento são cobrados) |
| Forte em | Texto, extração, chat, tarefas simples | Matemática, lógica, código difícil, planejamento |
| Prompt | Pode precisar guiar passo a passo | Instrução direta costuma bastar; "pense passo a passo" é redundante |

Muitos provedores deixam você controlar o **esforço/orçamento de raciocínio** (confira na documentação oficial). Regra prática: comece sem raciocínio; ative quando a tarefa exigir múltiplas etapas e o modelo padrão falhar de forma mensurável (veja [Avaliação](05-avaliacao-e-observabilidade.md)).

---

## 10. Modelos multimodais

Aceitam (e às vezes produzem) mais que texto: imagens, áudio, vídeo, PDFs. Em geral, a imagem é dividida em *patches*, convertida em embeddings e **entra na mesma sequência de tokens** do texto.

Pontos práticos:

- Imagens **consomem tokens** (proporcional a resolução/tamanho; confira a regra do provedor).
- Boa para OCR leve, leitura de gráficos, screenshots, diagramas; menos confiável para contagem precisa, medidas finas e texto minúsculo.
- Para documentos longos, avalie se vale extrair texto estruturado antes (mais barato e verificável) em vez de enviar páginas como imagem.

---

## 11. Modelos abertos x fechados

| Critério | Fechados (API) | Abertos (pesos disponíveis) |
|---|---|---|
| Acesso | API paga | Baixa os pesos, roda onde quiser |
| Qualidade topo de linha | Em geral lidera | Próxima, a depender da tarefa e do tamanho |
| Privacidade/controle de dados | Depende de contrato e região | Total, se roda no seu ambiente |
| Custo | Por token, sem infra | Infra (GPU) + operação; compensa em volume alto e constante |
| Fine-tuning | Limitado/oferecido pelo provedor | Total (LoRA etc.) |
| Operação | Zero | Você cuida de servir, escalar, atualizar |
| Risco de descontinuação | Provedor pode aposentar versões | Você controla a versão |

"Aberto" tem graus: **open weights** (pesos liberados, licença pode restringir uso) ≠ **open source** no sentido estrito (dados e código de treino abertos). Leia a licença.

Rodar localmente: veja o guia de Ollama em [Guia de IA](00-guia-de-estudos.md) e [Inferência e produção](11-inferencia-local-e-producao.md). Conta de cabeça de memória para pesos: `parâmetros x bytes por parâmetro`. Um modelo de 7B em 16 bits (2 bytes) ocupa ~14 GB; quantizado a 4 bits, ~3,5 a 4 GB, mais o KV cache.

---

## 12. Famílias de modelos (exemplos, sujeitos a mudança)

> ⚠️ A lista abaixo é um retrato ilustrativo. Modelos são lançados e aposentados continuamente; **não escolha por esta tabela**. Consulte a documentação e rode a sua própria avaliação.

| Tipo | Exemplos de famílias | Observação |
|---|---|---|
| Fechados de fronteira | Claude (Anthropic), GPT (OpenAI), Gemini (Google) | Costumam ter variantes "grande/capaz", "equilibrada" e "pequena/rápida" |
| Abertos (pesos) | Llama (Meta), Mistral, Qwen, DeepSeek, Gemma | Vários tamanhos; muitos com versões quantizadas |
| Especializados | Modelos de código, de embeddings, de visão, de áudio | Menores e mais baratos para tarefa estreita |

Padrão que **não envelhece**: cada família oferece uma escada de tamanhos. Modelos menores são mais baratos e rápidos; maiores raciocinam melhor. A decisão é sempre custo x qualidade x latência para **a sua tarefa**.

---

## 13. Alucinação: o que é e por que acontece

**Alucinação** é uma resposta fluente e confiante, porém falsa ou sem sustentação.

### 13.1. Causas

1. **Objetivo de treino:** o modelo é treinado para produzir texto *plausível*, não verdadeiro. Se não sabe, o caminho de menor resistência ainda é gerar algo plausível.
2. **Conhecimento esparso:** fatos raros (cauda longa) aparecem pouco no treino; o modelo "preenche lacunas".
3. **Pós-treino que recompensa responder:** avaliações que punem "não sei" incentivam chutar.
4. **Contexto ausente ou contraditório:** sem a informação na janela, ele recorre à memória paramétrica.
5. **Pressão do prompt:** "cite 5 fontes" quando só existem 2 induz invenção.
6. **Erros acumulados:** um token errado no começo contamina o resto (a geração é autorregressiva).

### 13.2. Tipos comuns

| Tipo | Exemplo |
|---|---|
| Fato inventado | Citar artigo, lei ou API que não existe |
| Referência falsa | URL ou DOI plausível, porém inexistente |
| Inconsistência com o contexto | Resumo que contradiz o documento |
| Raciocínio inválido | Passos que parecem lógicos mas não fecham |

### 13.3. Mitigações (da mais forte à mais fraca)

1. **Dar a fonte na janela** (RAG) e exigir resposta *apenas* com base nela: [RAG](04-rag.md).
2. **Ferramentas** para o que é computável/verificável (calculadora, SQL, busca): [Agentes](07-agentes-e-tool-use.md).
3. **Citações verificáveis** (trecho literal + origem) e checagem automática.
4. **Permitir "não sei"** explicitamente no prompt.
5. **Avaliação contínua** com casos de teste: [Avaliação](05-avaliacao-e-observabilidade.md).
6. **Temperature baixa** ajuda na consistência, mas **não elimina** alucinação.

> ⚠️ Pedir "não alucine" no prompt tem efeito pequeno. Estrutura (fonte + verificação) vale mais que adjetivos.

---

## 14. Limites que você precisa conhecer

### 14.1. Data de corte do conhecimento

O conhecimento paramétrico termina numa **data de corte** de treino. O modelo não sabe de eventos posteriores, a menos que você forneça via contexto, busca ou ferramentas. Ele também pode **errar a própria data de corte** e assumir que "hoje" é o fim do treino. Boa prática: injete a data atual no prompt quando importar.

### 14.2. Aritmética e contagem

Modelos aproximam cálculo por padrão aprendido; falham mais com números longos, contagem de itens e letras. **Delegue a ferramentas** (código/calculadora). Modelos de raciocínio melhoram, mas ferramenta é mais barata e exata.

### 14.3. Contexto longo e "lost in the middle"

Pesquisas mostram que a precisão ao recuperar informação tende a ser **maior no início e no fim** do contexto e **pior no meio**. Modelos recentes melhoraram, mas o efeito não sumiu em todos os cenários, e cresce com distração (muitos trechos parecidos).

```text
precisão de recuperação (qualitativo)
alta |*                                   *
     | *                                 *
     |   *                             *
baixa|     * * * * * * * * * * * * * *
     +--------------------------------------> posição da informação no contexto
      início                          fim
```

Mitigações: colocar o essencial no início/fim, **recuperar menos e melhor** (reranking), resumir, repetir a instrução crítica ao final. Veja [Prompt e Context Engineering](02-prompt-e-context-engineering.md).

### 14.4. Outros limites

- **Não determinismo** e sensibilidade à formulação do prompt.
- **Seguir instruções complexas** degrada conforme o número de restrições cresce.
- **Sem estado entre chamadas** e **sem acesso ao mundo** sem ferramentas.
- **Viés e sycophancy** herdados do treino.
- **Injeção de prompt:** instruções escondidas em dados podem sequestrar o modelo: [Segurança](10-seguranca-e-guardrails.md).

---

## 15. Noções de custo

Provedores cobram por **tokens**, normalmente com preços separados para:

| Categoria | Observação |
|---|---|
| Entrada (input) | Prompt inteiro a cada chamada |
| Saída (output) | Em geral **bem mais cara** por token que a entrada (ordem de grandeza: algumas vezes mais) |
| Entrada com cache (cache hit) | Com desconto grande sobre a entrada normal |
| Escrita em cache | Alguns provedores cobram um adicional para gravar o prefixo |
| Tokens de raciocínio | Contam como saída |
| Imagens/áudio | Convertidos em tokens ou cobrados por unidade (confira) |

> Preços mudam com frequência. Use a página oficial de preços e faça a conta com seus volumes reais.

### 15.1. Estimativa de custo em código

```python
def custo_mensal(req_dia, tok_in, tok_out, preco_in_mtok, preco_out_mtok,
                 frac_cache=0.0, desconto_cache=0.9, dias=30):
    """Preços em USD por 1 milhão de tokens. Valores abaixo são HIPOTÉTICOS."""
    in_normal = tok_in * (1 - frac_cache) * preco_in_mtok
    in_cache = tok_in * frac_cache * preco_in_mtok * (1 - desconto_cache)
    out = tok_out * preco_out_mtok
    por_req = (in_normal + in_cache + out) / 1_000_000
    return por_req * req_dia * dias

# Cenário fictício: 10 mil req/dia, 6 mil tokens de entrada (80% prefixo fixo), 500 de saída
base = custo_mensal(10_000, 6_000, 500, preco_in_mtok=3.0, preco_out_mtok=15.0)
com_cache = custo_mensal(10_000, 6_000, 500, 3.0, 15.0, frac_cache=0.8)
print(f"sem cache: US$ {base:,.0f}/mês | com cache: US$ {com_cache:,.0f}/mês")
```

Alavancas de economia, em ordem típica de impacto:

1. **Cache de prompt** (prefixo estável no início).
2. **Modelo menor** para tarefas simples (roteamento por dificuldade).
3. **Enxugar contexto** (menos documentos, melhor recuperação).
4. **Limitar saída** (`max_tokens`, formato conciso).
5. **Processamento em lote (batch)** para cargas não urgentes, quando o provedor oferece desconto (confira).
6. **Desligar raciocínio** onde não ajuda.

---

## 16. Como escolher um modelo

Não existe "o melhor modelo"; existe o melhor **para a tarefa, restrição e orçamento**.

```text
                 +-------------------------+
                 | Tarefa bem definida?    |
                 +------------+------------+
                              |
        monte 20-100 casos de teste reais (capítulo 05)
                              |
      rode em 2-4 modelos de tamanhos/famílias diferentes
                              |
         mede: qualidade | latência | custo por tarefa
                              |
       escolha o MENOR que atinge a qualidade exigida
                              |
        reavalie quando surgirem modelos novos
```

### 16.1. Critérios

| Critério | Pergunta-guia |
|---|---|
| Qualidade | Passa nos **meus** casos de teste? |
| Latência | Precisa responder em < 2 s (chat) ou pode levar minutos (batch)? |
| Custo | Qual o custo por tarefa concluída, não por token? |
| Contexto | Meus documentos cabem? Preciso de RAG? |
| Modalidades | Preciso de imagem, áudio, PDF? |
| Ferramentas | Suporta tool calling e saída estruturada confiáveis? |
| Privacidade/compliance | Dados podem sair do meu ambiente? Região? Retenção? |
| Idioma | Desempenho em português foi medido? |
| Estabilidade | Há política de versões e aposentadoria? |

### 16.2. Estratégia em camadas

- **Roteador:** pergunta fácil vai para o modelo pequeno; difícil, para o grande ou de raciocínio.
- **Cascata:** tente o barato, valide, escale se falhar.
- **Fixe a versão** do modelo em produção e reavalie antes de trocar.

---

## 17. Armadilhas comuns

1. Achar que o modelo "sabe" ou "lembra". Ele só vê a janela atual.
2. Comparar modelos por benchmark público em vez de teste próprio.
3. Usar temperature alta em extração estruturada.
4. Pagar contexto enorme sem necessidade (e piorar a qualidade).
5. Pedir aritmética exata sem ferramenta.
6. Confiar em citações/URLs geradas sem verificar.
7. Não medir tokens por idioma e formato (JSON verboso, PT-BR).
8. Ignorar a data de corte em perguntas sobre "o mais recente".
9. Trocar de modelo sem reavaliar: prompts "afinados" para um modelo podem piorar em outro.
10. Tratar a saída como verdade em decisões de alto risco sem revisão humana.

---

## Resumo

- LLM = prevê o próximo token; tudo o mais (chat, raciocínio, ferramentas) é construído sobre isso.
- Texto vira **tokens** (BPE), tokens viram **embeddings**, a **atenção** mistura informação entre posições, camada após camada.
- A **janela de contexto** é o limite de entrada + saída; não é memória e custa a cada chamada.
- **KV cache** acelera a geração; **prompt caching** leva o mesmo princípio à API e barateia prefixos estáveis.
- **Amostragem** (temperature, top-p, top-k, seed) controla aleatoriedade; baixa para tarefas determinísticas.
- Treino: pré-treino, SFT, RLHF/DPO, RL com recompensa verificável; modelos de raciocínio gastam tokens pensando.
- **Alucinação** é consequência do objetivo "texto plausível"; mitigue com fontes, ferramentas e avaliação, não com adjetivos no prompt.
- Escolha o **menor modelo** que passa nos **seus** testes; reavalie periodicamente.

## Checklist

- [ ] Sei estimar tokens do meu prompt típico (medi com o tokenizador/contador oficial)?
- [ ] Defini temperature adequada por tarefa (baixa para extração/código)?
- [ ] Meu prompt coloca o conteúdo estável no início para aproveitar cache?
- [ ] Informações críticas não estão "perdidas no meio" de um contexto longo?
- [ ] Cálculos e contagens exatas são delegados a ferramentas?
- [ ] A resposta factual está ancorada em fonte fornecida (RAG/ferramenta)?
- [ ] Tenho casos de teste próprios para comparar modelos?
- [ ] Calculei o custo por tarefa (entrada, saída, cache, raciocínio)?
- [ ] A versão do modelo está fixada e há plano de reavaliação ao trocar?
- [ ] Considerei privacidade, região e retenção de dados do provedor?

Próximo capítulo: [Prompt e Context Engineering](02-prompt-e-context-engineering.md).
