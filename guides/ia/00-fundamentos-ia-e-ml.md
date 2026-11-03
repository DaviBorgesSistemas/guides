# Fundamentos de IA e Machine Learning

*O que é inteligência artificial, como uma máquina "aprende" a partir de exemplos, o que são pesos, loss e gradiente, como funciona uma rede neural e como se chega daí a um LLM. É o capítulo-base do livro: tudo que vem depois assume este vocabulário. Para quem nunca estudou machine learning e quer entender o que acontece por baixo antes de usar LLMs.*

> 💡 **Sem matemática pesada.** Aqui só aparecem multiplicação, soma e a ideia de "descer a ladeira". Quem quiser a matemática formal (cálculo e álgebra linear) encontra as fontes no [Glossário e roteiro](12-glossario-e-roteiro.md), mas ela não é necessária para seguir o livro.

---

## 1. O mapa: IA, ML, deep learning e IA generativa

Esses termos são usados como sinônimos, mas são círculos um dentro do outro:

```text
┌──────────────────────────────────────────────────────────────┐
│ Inteligência Artificial (IA)                                 │
│ qualquer técnica que faz a máquina realizar tarefas          │
│ "inteligentes": regras, busca, lógica, aprendizado...        │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ Machine Learning (ML)                                  │  │
│  │ a máquina aprende o comportamento a partir de DADOS,   │  │
│  │ em vez de alguém escrever as regras                    │  │
│  │  ┌──────────────────────────────────────────────────┐  │  │
│  │  │ Deep Learning                                    │  │  │
│  │  │ ML com redes neurais de muitas camadas           │  │  │
│  │  │  ┌────────────────────────────────────────────┐  │  │  │
│  │  │  │ IA generativa                              │  │  │  │
│  │  │  │ modelos que GERAM conteúdo novo:           │  │  │  │
│  │  │  │ texto (LLMs), imagem, áudio, código        │  │  │  │
│  │  │  └────────────────────────────────────────────┘  │  │  │
│  │  └──────────────────────────────────────────────────┘  │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

- Um jogo de xadrez dos anos 90 que testa jogadas com regras escritas à mão é **IA**, mas não é ML.
- Um filtro de spam que aprendeu com milhares de e-mails marcados é **ML**.
- Um reconhecedor de rostos com uma rede neural de 50 camadas é **deep learning**.
- Um LLM que escreve um e-mail é **IA generativa**, o assunto deste livro.

---

## 2. Programar regras x aprender com exemplos

Na programação tradicional, você escreve as regras:

```text
Programação tradicional:   dados + REGRAS (você escreve)  ──►  respostas
Machine learning:          dados + RESPOSTAS (exemplos)   ──►  regras (o modelo aprende)
```

Exemplo: detectar spam.

- **Com regras:** `se contém "ganhe dinheiro" ou mais de 3 links: spam`. Funciona até o spammer escrever "g4nhe d1nheiro". Você vira refém de manter uma lista infinita de regras.
- **Com ML:** você junta 100 mil e-mails já marcados como spam ou não spam e deixa um algoritmo descobrir sozinho quais padrões separam um do outro. Quando surge um padrão novo, você adiciona exemplos e treina de novo.

ML vale a pena quando as regras são **difíceis de escrever** (reconhecer um gato numa foto, entender o sentido de uma frase) e há **muitos exemplos** disponíveis.

---

## 3. Vocabulário dos dados

| Termo | O que é | No exemplo do spam |
|---|---|---|
| **Exemplo** (amostra) | Uma unidade de dado | Um e-mail |
| **Features** (características) | Os números que descrevem o exemplo para o modelo | Quantidade de links, palavras presentes, remetente |
| **Rótulo** (label) | A resposta certa, quando existe | "spam" ou "não spam" |
| **Dataset** | O conjunto de exemplos | Os 100 mil e-mails |
| **Modelo** | A função que aprende a ligar features ao rótulo | O classificador |

O modelo **só enxerga números**. Texto, imagem e som precisam ser convertidos em números antes. Para texto, essa conversão vira os **tokens** e os **embeddings** do [capítulo 01](01-fundamentos-llm.md).

### 3.1 Treino, validação e teste

Você nunca avalia o modelo com os mesmos dados que usou para treiná-lo, assim como uma prova não deve repetir os exercícios resolvidos em aula:

```text
Dataset (100%)
 ├── Treino     (~80%)  o modelo aprende com estes
 ├── Validação  (~10%)  você ajusta escolhas (tamanho, tempo de treino) olhando estes
 └── Teste      (~10%)  usado UMA vez no fim, para saber a nota real
```

Essa ideia volta no [capítulo 05](05-avaliacao-e-observabilidade.md) com o nome de **eval**: um conjunto de casos separado, usado para medir se o sistema funciona.

---

## 4. Os tipos de aprendizado

| Tipo | Como aprende | Exemplo |
|---|---|---|
| **Supervisionado** | Exemplos com resposta certa (rótulo) | Spam/não spam, preço de imóvel |
| **Não supervisionado** | Só os dados, sem rótulo; acha grupos e padrões | Agrupar clientes parecidos |
| **Por reforço** (RL) | Tenta ações e recebe recompensa ou punição | Robô aprendendo a andar, IA de jogos |
| **Auto-supervisionado** | O próprio dado fornece o rótulo | Esconder a próxima palavra de um texto e pedir que o modelo adivinhe |

O último é o mais importante para este livro: **um LLM é treinado de forma auto-supervisionada**. Pegue qualquer frase da internet, esconda a próxima palavra e peça que o modelo a adivinhe. Não precisa de ninguém rotulando nada, então dá para treinar com trilhões de palavras. Depois, aprendizado supervisionado e por reforço são usados para ajustar o comportamento (capítulo 01, seção 8, e o [capítulo 06](06-fine-tuning.md)).

---

## 5. Um modelo é uma função com botões (pesos)

Imagine que você quer prever o preço de um apartamento pelo tamanho. O modelo mais simples possível é uma reta:

```text
preço = w × tamanho + b
```

- `tamanho` é a **entrada** (feature).
- `preço` é a **saída** (previsão).
- `w` e `b` são os **parâmetros**, também chamados de **pesos**. São os "botões" que o treino vai girar até a reta passar perto dos dados.

```text
preço
  │                    •  /
  │               •    /•
  │           •   /  •
  │        •   /                    a reta é o modelo;
  │      •  /  •                    treinar = achar w e b
  │      /•                         que deixam a reta
  │   /  •                          perto dos pontos
  └──────────────────────── tamanho
```

Um LLM é a mesma ideia em escala absurda: em vez de 2 botões, **bilhões**. Quando você lê "modelo de 7B", significa 7 bilhões de pesos. Ao "baixar um modelo" no Ollama, o arquivo de vários GB é basicamente essa lista de números.

---

## 6. Como a máquina aprende: loss e gradiente

Treinar é um ciclo de quatro passos, repetido milhões de vezes:

```text
     ┌───────────────────────────────────────────────┐
     ▼                                               │
1. PREVER     o modelo faz uma previsão com os       │
              pesos atuais                           │
2. MEDIR      a loss diz o tamanho do erro           │
3. CALCULAR   o gradiente diz para que lado girar    │
              cada peso para o erro diminuir         │
4. AJUSTAR    gira cada peso um pouquinho nessa      │
              direção ───────────────────────────────┘
```

### 6.1 Loss (função de perda)

A **loss** é um número que mede o quanto o modelo errou. Quanto menor, melhor. Para preço, uma loss comum é o **erro quadrático médio**: a média de (previsão − valor real)². Elevar ao quadrado deixa tudo positivo e pune mais os erros grandes.

Para um LLM, a loss mede o quanto o modelo "se surpreendeu" com a palavra que realmente veio. Se ele dava 90% de chance para " azul" e veio " azul", a loss é baixa; se dava 1%, é alta.

### 6.2 Gradiente descendente

Analogia: você está numa montanha, à noite, com neblina, e quer chegar ao vale (o ponto de menor erro). Você não vê o vale, mas sente com os pés para que lado o chão desce. Dá um passo nessa direção e repete.

- O **gradiente** é essa "inclinação do chão": para cada peso, diz se aumentá-lo faz a loss subir ou descer, e com que intensidade.
- **Gradiente descendente** é andar sempre morro abaixo.
- A **learning rate** (taxa de aprendizado) é o tamanho do passo. Passo pequeno demais: demora uma eternidade. Passo grande demais: você pula o vale e fica oscilando de um lado para o outro.

Mais três termos que aparecem em todo treino:

| Termo | Significado |
|---|---|
| **Época** | Uma passada completa por todo o dataset de treino |
| **Batch** (lote) | Quantos exemplos o modelo vê antes de cada ajuste dos pesos |
| **Hiperparâmetros** | As escolhas que *você* faz e o treino não aprende: learning rate, tamanho do batch, número de épocas |

Esses nomes voltam idênticos no [capítulo 06](06-fine-tuning.md) e no [Projeto 03](projetos/03-fine-tuning-qlora-do-zero.md), quando você treinar um modelo de verdade.

### 6.3 Demonstração executável

Este script, sem nenhuma biblioteca, aprende `w` e `b` a partir de cinco apartamentos. Rode com `python treino_minimo.py`:

```python
# treino_minimo.py: gradiente descendente sem bibliotecas
dados = [  # (tamanho em m², preço em milhares)
    (30, 160), (45, 230), (60, 310), (75, 380), (90, 460),
]

w, b = 0.0, 0.0        # pesos começam "sem saber nada"
learning_rate = 0.0002

for epoca in range(1, 200_001):
    grad_w = grad_b = loss = 0.0
    for x, y in dados:
        previsao = w * x + b                 # 1. prever
        erro = previsao - y
        loss += erro ** 2                    # 2. medir
        grad_w += 2 * erro * x               # 3. calcular o gradiente
        grad_b += 2 * erro
    n = len(dados)
    w -= learning_rate * grad_w / n          # 4. ajustar (descer a ladeira)
    b -= learning_rate * grad_b / n
    if epoca in (1, 10, 1000, 200_000):
        print(f"época {epoca:>7}: loss={loss / n:10.1f}  w={w:.3f}  b={b:.2f}")

print(f"\nPrevisão para 70 m²: {w * 70 + b:.0f} mil")
```

Saída:

```text
época       1: loss=  106120.0  w=8.292  b=0.12
época      10: loss=      32.6  w=5.074  b=0.08
época    1000: loss=      12.4  w=5.112  b=0.42
época  200000: loss=       6.0  w=5.000  b=8.00

Previsão para 70 m²: 358 mil
```

Repare: a loss despenca nas primeiras épocas e depois melhora devagar. Na primeira época, `w` até passa do ponto (8,3) e volta: é o passo do gradiente "pulando" o vale antes de assentar. Ninguém programou "cada m² vale uns 5 mil". O modelo **descobriu** isso a partir dos exemplos. Treinar um LLM é este mesmo laço, com bilhões de pesos e trilhões de exemplos, rodando em milhares de GPUs por semanas.

---

## 7. Redes neurais

Uma reta só captura relações simples. Para reconhecer um rosto ou entender uma frase, é preciso empilhar muitas funções simples. É isso que é uma rede neural.

### 7.1 O neurônio artificial

Um neurônio faz três coisas: multiplica cada entrada por um peso, soma tudo com um viés e passa o resultado por uma **função de ativação**:

```text
 entrada x1 ──(× w1)──┐
 entrada x2 ──(× w2)──┼──► soma + b ──► ativação ──► saída
 entrada x3 ──(× w3)──┘
```

A **ativação** (por exemplo, ReLU: "se for negativo, vira zero") é o que permite à rede aprender curvas, não só retas. Sem ela, empilhar mil camadas seria equivalente a uma única reta.

### 7.2 Camadas

Neurônios são organizados em camadas. A saída de uma camada é a entrada da próxima:

```text
  entrada        camadas ocultas          saída
   (pixels)                              ("gato": 0.94)

    ○ ──────┐   ○ ───┐   ○ ───┐
    ○ ──────┼── ○ ───┼── ○ ───┼──── ○
    ○ ──────┼── ○ ───┼── ○ ───┘
    ○ ──────┘   ○ ───┘
              bordas    formas    "orelha",
                                  "focinho"
```

Cada camada aprende conceitos mais abstratos que a anterior: numa rede de imagens, as primeiras detectam bordas, as do meio detectam formas e as últimas detectam partes de objetos. **Deep** learning significa apenas "muitas camadas". Ninguém diz à rede o que cada camada deve aprender; isso emerge do treino.

### 7.3 Backpropagation

Com milhões de pesos espalhados em várias camadas, como saber o gradiente de cada um? O algoritmo de **backpropagation** (retropropagação) resolve isso: calcula o erro na saída e o propaga **de trás para frente**, camada por camada, atribuindo a cada peso sua "parcela de culpa" no erro. Depois, cada peso é ajustado pelo gradiente descendente da seção 6.

Você nunca vai implementar backpropagation à mão: bibliotecas como **PyTorch** fazem isso automaticamente. Mas é por causa dele que treinar exige muito mais memória do que só usar o modelo: é preciso guardar os resultados intermediários de cada camada para calcular a volta.

---

## 8. Overfitting: decorar não é aprender

| Situação | O que acontece | Analogia |
|---|---|---|
| **Underfitting** | Modelo simples demais, erra até no treino | Aluno que não estudou |
| **Bom ajuste** | Erra pouco no treino e também em dados novos | Aluno que entendeu a matéria |
| **Overfitting** | Acerta tudo no treino e erra em dados novos | Aluno que decorou o gabarito da lista |

Você detecta overfitting comparando a loss de treino com a de validação:

```text
loss
  │\
  │ \  validação
  │  \_______      ┌── aqui a validação volta a subir:
  │   \      \____/    o modelo começou a decorar.
  │    \               Pare o treino neste ponto.
  │     \___ treino
  │         \_______________
  └─────────────────────────── épocas
```

Defesas comuns: mais dados e dados mais variados, parar o treino mais cedo (*early stopping*), modelos menores e técnicas de **regularização** (como *dropout*, que desliga neurônios aleatórios no treino para a rede não depender de nenhum deles).

Overfitting é o principal risco do fine-tuning ([capítulo 06](06-fine-tuning.md)): com poucos exemplos, o modelo decora suas respostas e piora no resto.

---

## 9. Treino x inferência

| | Treino | Inferência |
|---|---|---|
| O que é | Ajustar os pesos com dados | Usar os pesos prontos para responder |
| Frequência | Uma vez (ou de vez em quando) | A cada pergunta |
| Custo de um LLM grande | Milhões de dólares, semanas, milhares de GPUs | Frações de centavo por pergunta |
| Pesos mudam? | Sim | **Não** |

Esse último ponto é fundamental: **quando você conversa com um LLM, ele não aprende com a conversa**. Os pesos ficam congelados. Toda "memória" de uma conversa é texto reenviado a cada chamada (capítulo 01, seção 5.1). É por isso que existem técnicas como RAG ([capítulo 04](04-rag.md)): em vez de treinar de novo, você entrega a informação junto com a pergunta.

### 9.1 Por que GPU

Uma rede neural é, na prática, uma quantidade gigantesca de multiplicações e somas independentes entre si. Uma CPU tem poucos núcleos muito rápidos; uma GPU tem milhares de núcleos simples que fazem essas contas **em paralelo**. A memória da GPU (**VRAM**) precisa caber os pesos do modelo, e é ela que decide quais modelos você consegue rodar em casa ([capítulo 11](11-inferencia-local-e-producao.md)).

---

## 10. Da rede neural ao LLM

Com as peças acima, dá para entender a linha do tempo até os LLMs:

```text
anos 1950-80   neurônio artificial e primeiras redes (pequenas, pouco dado)
anos 1980      backpropagation torna viável treinar várias camadas
2012           redes profundas + GPUs vencem com folga em reconhecimento de imagens:
               começa a era do deep learning
2013           word2vec: palavras viram vetores com significado (embeddings)
2014-2017      redes recorrentes leem texto palavra por palavra (lentas, esquecem o início)
2017           Transformer ("Attention Is All You Need"): lê tudo em paralelo
               e cada palavra "presta atenção" nas outras
2018-2020      GPT, BERT, GPT-3: Transformers treinados em quantidades enormes de texto
2022 em diante ChatGPT e afins: LLMs ajustados para conversar e seguir instruções
```

Um **LLM** (Large Language Model) junta tudo deste capítulo:

1. **Dados:** trilhões de tokens de texto e código.
2. **Tarefa auto-supervisionada:** prever o próximo token.
3. **Arquitetura:** uma rede neural profunda do tipo Transformer.
4. **Treino:** loss, gradiente e backpropagation, como na seção 6, em escala gigantesca.
5. **Ajuste fino:** exemplos supervisionados e reforço para virar um assistente útil.

A descoberta que mudou a área foi a das **leis de escala**: aumentar juntos parâmetros, dados e computação melhora o modelo de forma previsível, e certas habilidades (seguir instruções, traduzir, programar) aparecem sem terem sido ensinadas explicitamente.

### 10.1 Além do texto

O mesmo princípio de "rede neural treinada com muitos dados" gera outros tipos de conteúdo:

| Tipo | Ideia em uma linha | Exemplos de uso |
|---|---|---|
| **Imagem (difusão)** | Aprende a remover ruído de imagens; para gerar, parte de ruído puro e "limpa" aos poucos guiado pelo texto | Gerar ilustrações a partir de um prompt |
| **Visão** | Transformer que lê pedaços da imagem como se fossem tokens | Descrever fotos, ler documentos escaneados |
| **Áudio** | Fala vira tokens/espectrogramas e entra num Transformer | Transcrição (fala para texto) e síntese de voz |
| **Multimodal** | Um só modelo recebe texto, imagem e áudio juntos | Perguntar sobre um gráfico ou uma captura de tela |

Este livro foca em texto e agentes; modelos multimodais aparecem no capítulo 01, seção 10.

---

## 11. O vocabulário que vai reaparecer

| Termo deste capítulo | Onde volta |
|---|---|
| Pesos, parâmetros, "7B" | 01 (tamanho dos modelos), 11 (memória e quantização) |
| Loss, gradiente, learning rate, épocas | 06 e Projeto 03 (fine-tuning) |
| Auto-supervisionado, supervisionado, reforço | 01, seção 8 (como um LLM é treinado) |
| Embeddings (texto vira vetor) | 01, seção 3, e capítulo 03 inteiro |
| Treino x validação x teste | 05 (evals) e Projeto 02 |
| Overfitting | 06 (fine-tuning com poucos dados) |
| Pesos congelados na inferência | 02 (contexto), 04 (RAG) |
| GPU e VRAM | 06 (QLoRA), 11 (inferência local) |

---

## Resumo

- IA ⊃ machine learning ⊃ deep learning ⊃ IA generativa.
- Machine learning troca "escrever regras" por "aprender com exemplos".
- Um modelo é uma função com parâmetros (pesos); treinar é ajustar esses pesos.
- O treino repete: prever, medir a loss, calcular o gradiente, ajustar os pesos.
- Uma rede neural empilha camadas de neurônios simples; backpropagation distribui a culpa do erro entre os pesos.
- Overfitting é decorar em vez de generalizar; detecte comparando treino e validação.
- Na inferência os pesos não mudam: o modelo não aprende com a conversa.
- Um LLM é um Transformer treinado de forma auto-supervisionada para prever o próximo token, em escala gigantesca.

## Checklist

- [ ] Sei explicar a diferença entre IA, ML, deep learning e IA generativa?
- [ ] Sei o que são pesos e o que significa "um modelo de 7B"?
- [ ] Sei descrever o ciclo prever → loss → gradiente → ajuste?
- [ ] Rodei o `treino_minimo.py` e vi a loss cair?
- [ ] Sei por que dados de teste precisam ficar separados do treino?
- [ ] Sei reconhecer overfitting num gráfico de loss?
- [ ] Entendo por que um LLM não aprende com a minha conversa?

**Próximo:** [01 Fundamentos de LLMs](01-fundamentos-llm.md), que abre o Transformer por dentro: tokens, embeddings, atenção, contexto e amostragem.
