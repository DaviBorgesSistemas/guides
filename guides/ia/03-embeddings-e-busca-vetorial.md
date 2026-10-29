# Embeddings e busca vetorial

*O que são embeddings, como medir similaridade, como escolher modelo e banco vetorial, e como combinar busca lexical, vetorial e reranking com filtros. Inclui a conta de cabeça de memória e um exemplo executável com pgvector e FAISS, para quem vai construir busca semântica ou RAG.*

> ⚠️ Modelos de embedding, preços, dimensões e versões de bancos mudam rápido. Aqui aparecem só como exemplo; os princípios e as contas de memória não envelhecem. Confira detalhes na documentação oficial de cada ferramenta.

---

## 1. O que é um embedding

Um **embedding** é um vetor de números (por exemplo, 384, 768, 1024, 1536 ou 3072 dimensões) que representa o **significado** de um texto (ou imagem, áudio, código). Textos com significado parecido ficam **próximos** no espaço; textos diferentes ficam longe.

```text
"como redefinir minha senha"      --> [ 0.12, -0.40, 0.88, ... ]
"esqueci a senha de acesso"       --> [ 0.10, -0.38, 0.85, ... ]   (perto)
"receita de bolo de cenoura"      --> [-0.70,  0.22, 0.05, ... ]   (longe)
```

Analogia: um endereço GPS do significado. Duas frases com palavras diferentes mas mesma ideia ficam na mesma vizinhança; busca por palavra-chave não encontraria essa ligação.

Importante:

- Um modelo de embedding é **diferente** do LLM gerador: é treinado (em geral com aprendizado contrastivo) para que pares semanticamente próximos tenham vetores próximos. Veja o contexto em [Fundamentos de LLMs](01-fundamentos-llm.md).
- **Vetores de modelos diferentes não são comparáveis** entre si. Trocar de modelo exige **reindexar tudo**.
- Embeddings capturam **similaridade semântica**, não verdade. "O prazo é 30 dias" e "O prazo não é 30 dias" ficam muito próximos.

### 1.1. Para que serve

| Caso de uso | Como |
|---|---|
| Busca semântica | Embedding da consulta vs. embeddings dos documentos |
| RAG | Recuperar trechos para injetar no prompt ([RAG](04-rag.md)) |
| Deduplicação | Vetores quase idênticos = conteúdo repetido |
| Clusterização/agrupamento | Agrupar tickets, notícias, feedbacks |
| Classificação leve | Vizinho mais próximo / regressão logística sobre vetores |
| Recomendação | "Itens parecidos com este" |
| Seleção de few-shot | Exemplos mais similares à entrada ([Prompt e Context Engineering](02-prompt-e-context-engineering.md)) |
| Memória de agentes | Recuperar episódios passados ([Agentes](07-agentes-e-tool-use.md)) |

---

## 2. Medidas de similaridade

Dados dois vetores `a` e `b`:

| Medida | Fórmula (intuição) | Maior = mais parecido? | Observação |
|---|---|---|---|
| **Cosseno** | `a·b / (‖a‖‖b‖)` (ângulo entre vetores) | Sim (−1 a 1) | Ignora o comprimento; padrão para texto |
| **Produto interno (dot)** | `a·b` | Sim | Se vetores são **normalizados** (norma 1), equivale ao cosseno e é mais rápido |
| **Distância L2 (euclidiana)** | `‖a−b‖` | **Não**: menor = mais parecido | Considera magnitude |

Relação útil: para vetores normalizados, `L2² = 2 − 2·cos`. Logo, **os três produzem o mesmo ranking** se os vetores têm norma 1. Muitos modelos de embedding já entregam vetores normalizados (confira); se não, normalize.

```python
import numpy as np

def cosseno(a, b):
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))

def normalizar(m):
    return m / np.linalg.norm(m, axis=-1, keepdims=True)

a = np.array([1.0, 2.0, 3.0])
b = np.array([2.0, 4.0, 6.1])
print("cosseno:", cosseno(a, b))
print("dot:", float(a @ b))
print("L2:", float(np.linalg.norm(a - b)))

an, bn = normalizar(a), normalizar(b)
print("dot normalizado == cosseno:", np.isclose(an @ bn, cosseno(a, b)))
print("L2^2 == 2-2cos:", np.isclose(np.sum((an - bn) ** 2), 2 - 2 * cosseno(a, b)))
```

Regra prática: **use a métrica para a qual o modelo foi treinado** (a documentação do modelo diz). Na dúvida, vetores normalizados + cosseno/dot.

> 💡 Escores de similaridade **não são probabilidades** nem são comparáveis entre modelos. Um cosseno de 0,8 pode ser ótimo em um modelo e medíocre em outro. Calibre limiares (cutoffs) com seus dados.

---

## 3. Dimensões

Mais dimensões podem capturar mais nuances, mas custam **memória, disco e latência** linearmente.

| Dimensão (ordem de grandeza) | Uso típico |
|---|---|
| 256-384 | Modelos pequenos, rápidos, bons para protótipos e edge |
| 768-1024 | Equilíbrio comum em modelos abertos |
| 1536-3072 | Modelos de API maiores |

### 3.1. Embeddings Matryoshka

Alguns modelos são treinados para que os **primeiros k valores** do vetor ainda funcionem bem se você **truncar** (e renormalizar). Isso permite escolher a dimensão (ex.: reduzir de 1024 para 256) trocando um pouco de qualidade por 4x menos memória. Funciona **só** se o modelo foi treinado assim (confira). Truncar vetores de modelos comuns degrada muito.

```python
def truncar(v, k):
    v = v[..., :k]
    return v / np.linalg.norm(v, axis=-1, keepdims=True)
```

---

## 4. Modelos de embedding: como escolher

### 4.1. Critérios

| Critério | O que olhar |
|---|---|
| **Idioma** | Se o corpus é em português, use modelo **multilíngue** ou com PT-BR comprovado. Modelo só inglês degrada |
| **Domínio** | Jurídico, médico, código: modelos específicos ou *fine-tuned* podem ganhar muito |
| **Tamanho de entrada** | Limite de tokens por texto (de centenas a alguns milhares): afeta o tamanho dos chunks |
| **Dimensão** | Custo de armazenamento e busca |
| **Latência/custo** | API (preço por token) x modelo local (GPU/CPU) |
| **Assimetria consulta/documento** | Alguns modelos exigem **prefixos** diferentes ("query: ...", "passage: ..."); esquecer degrada a qualidade |
| **Licença e privacidade** | Dados podem ir para API de terceiros? |
| **Benchmark** | Use rankings públicos (como o MTEB e variantes multilíngues) só como **triagem**; valide com seus dados |
| **Estabilidade** | Versão será descontinuada? Trocar = reindexar |

### 4.2. Exemplo com modelo local (sentence-transformers)

```python
# pip install sentence-transformers numpy
from sentence_transformers import SentenceTransformer
import numpy as np

# Modelo multilíngue pequeno, usado só como exemplo; confira alternativas atuais.
modelo = SentenceTransformer("paraphrase-multilingual-MiniLM-L12-v2")

docs = [
    "Para redefinir a senha, clique em 'Esqueci minha senha' na tela de login.",
    "O prazo de reembolso é de 7 dias corridos após a compra.",
    "Nosso horário de atendimento é de segunda a sexta, das 9h às 18h.",
]
consulta = "como recupero o acesso à minha conta?"

E = modelo.encode(docs, normalize_embeddings=True)          # (3, d), norma 1
q = modelo.encode([consulta], normalize_embeddings=True)[0]

scores = E @ q                                               # produto interno = cosseno
for i in np.argsort(-scores):
    print(f"{scores[i]:.3f}  {docs[i]}")
```

> ⚠️ Modelos como E5/BGE costumam pedir prefixos (`"query: "` e `"passage: "`). Leia o *model card*.

---

## 5. Busca exata x aproximada

### 5.1. Exata (força bruta, "flat")

Compara a consulta com **todos** os vetores. Custo `O(N·d)` por consulta. Resultado perfeito (recall 100%).

```python
def topk_exato(E, q, k=5):
    scores = E @ q
    idx = np.argpartition(-scores, k)[:k]
    return idx[np.argsort(-scores[idx])]
```

Para até algumas centenas de milhares de vetores (ordem de grandeza), força bruta em CPU/GPU costuma ser suficiente e **simples**. Não adote índice aproximado por reflexo.

### 5.2. Aproximada (ANN: Approximate Nearest Neighbors)

Troca um pouco de **recall** (ocasionalmente deixa escapar um vizinho verdadeiro) por **velocidade** muito maior em milhões ou bilhões de vetores.

```text
Recall@k = (vizinhos corretos retornados) / k      --> mede a qualidade do ANN
Trade-off: mais recall = mais lento / mais memória
```

### 5.3. HNSW (Hierarchical Navigable Small World)

Grafo em camadas. Camadas altas têm poucos nós e "saltos longos"; as baixas têm todos e "saltos curtos". A busca desce de camada em camada, sempre indo ao vizinho mais próximo.

```text
Camada 2:   o-----------------------o            (poucos nós, saltos longos)
Camada 1:   o-------o---------o-----o
Camada 0:   o-o-o-o-o-o-o-o-o-o-o-o-o            (todos os nós, vizinhos próximos)
                      ^
          entra no topo, desce refinando até o vizinho mais próximo
```

Parâmetros típicos:

| Parâmetro | Significado | Efeito de aumentar |
|---|---|---|
| `M` | Conexões por nó | Mais recall e **mais memória** |
| `ef_construction` | Largura da busca ao construir | Índice melhor, construção mais lenta |
| `ef_search` | Largura da busca na consulta | Mais recall, mais lento (ajustável sem reindexar) |

Prós: excelente recall/latência, suporta inserções incrementais. Contras: **tudo em RAM** (grafo + vetores), memória alta, construção cara, deleções complicadas.

### 5.4. IVF (Inverted File)

Divide o espaço em `nlist` regiões (clusters, via k-means). Cada vetor é atribuído ao cluster mais próximo. Na consulta, olha só `nprobe` clusters mais próximos.

```text
Treino: k-means -> nlist centróides
Índice: cada vetor vai para a lista do centróide mais próximo
Busca:  acha os nprobe centróides mais próximos da consulta -> varre só essas listas
```

| Parâmetro | Efeito de aumentar |
|---|---|
| `nlist` | Listas menores/mais rápido; precisa de treino com dados representativos |
| `nprobe` | Mais recall, mais lento |

Prós: menos memória que HNSW, bom com compressão (IVF-PQ). Contras: requer **fase de treino**; recall depende de `nprobe`; piora se a distribuição dos dados muda muito.

### 5.5. Quantização e PQ

Comprimem vetores para caber em menos memória.

| Técnica | Ideia | Compressão típica | Custo |
|---|---|---|---|
| **float16** | 2 bytes por valor | 2x | Perda mínima |
| **Escalar int8 (SQ8)** | 1 byte por valor | 4x | Perda pequena |
| **Binária** | 1 bit por valor | 32x | Perda maior; usada com **rescoring** |
| **PQ (Product Quantization)** | Divide o vetor em `m` sub-vetores; cada um vira um código de 1 byte (índice num dicionário de 256 centróides) | 10x a 100x+ | Perda maior; distâncias aproximadas |

Padrão comum em produção: **busca grossa em vetores comprimidos + rescoring** dos candidatos com vetores originais (mantidos em disco ou RAM) para recuperar a precisão.

### 5.6. Escolha rápida

| Cenário | Índice |
|---|---|
| < ~100k a 500k vetores, simplicidade | **Flat** (exata) |
| Milhões, baixa latência, RAM disponível | **HNSW** |
| Dezenas/centenas de milhões, RAM limitada | **IVF-PQ** ou HNSW + quantização / índice em disco |
| Muitas escritas/deleções | HNSW em banco que gerencia isso (Qdrant, Weaviate, pgvector) |

---

## 6. Conta de cabeça: tamanho do índice e memória

Fórmula base (vetores float32):

```text
bytes = N x d x 4
```

| N (vetores) | d | float32 | float16 | int8 | PQ (m=64, 1 byte/sub) |
|---|---|---|---|---|---|
| 1 milhão | 384 | ~1,5 GB | ~0,77 GB | ~0,38 GB | ~64 MB |
| 1 milhão | 1024 | ~4,1 GB | ~2 GB | ~1 GB | ~64 MB |
| 1 milhão | 1536 | ~6,1 GB | ~3 GB | ~1,5 GB | ~64 MB |
| 10 milhões | 768 | ~30,7 GB | ~15,4 GB | ~7,7 GB | ~640 MB |
| 100 milhões | 1024 | ~410 GB | ~205 GB | ~102 GB | ~6,4 GB |

Conta rápida: **1 milhão de vetores x 1536 dims x 4 bytes = 6,1 GB** (1.000.000 x 1536 x 4 = 6.144.000.000).

Mais overhead (ordens de grandeza, depende da implementação):

- **HNSW:** grafo adiciona aproximadamente `M x 2 x 4` bytes por vetor na camada 0 (com `M=16`, ~128 bytes/vetor, isto é ~128 MB por milhão), além de metadados. Some 10% a 50% em cima dos vetores, conforme `M` e `d`.
- **Metadados e texto original:** muitas vezes **maiores que os vetores** (os chunks de texto). Planeje à parte.
- **Réplicas, WAL, índices secundários, folga para rebuild:** multiplique por 1,5 a 3x em produção.
- **Construção do índice** pode precisar de RAM extra temporária.

```python
def memoria_gb(n, d, bytes_por_valor=4, overhead=1.3):
    return n * d * bytes_por_valor * overhead / 1e9

for n, d in [(1_000_000, 1536), (10_000_000, 768), (100_000_000, 1024)]:
    print(f"N={n:>11,} d={d:>4}: float32 ~{memoria_gb(n, d):7.1f} GB | int8 ~{memoria_gb(n, d, 1):6.1f} GB")
```

Quando a conta não cabe: reduzir `d` (Matryoshka ou modelo menor), quantizar, mover vetores para disco com índice em disco, **particionar** por tenant/data, ou reduzir o número de chunks (chunking mais inteligente, deduplicar).

---

## 7. Bancos vetoriais: quando usar cada um

| Ferramenta | Tipo | Pontos fortes | Limitações | Use quando |
|---|---|---|---|---|
| **pgvector** (extensão do PostgreSQL) | Extensão em banco relacional | SQL, joins, transações, filtros, um único sistema; HNSW e IVFFlat | Escala vertical; bilhões de vetores é desafio | Você já usa Postgres e tem até dezenas de milhões de vetores |
| **Qdrant** | Banco vetorial dedicado (Rust) | Filtros por payload eficientes, quantização, híbrido, boa performance | Mais um serviço para operar | Busca vetorial é central e há filtros ricos |
| **Weaviate** | Banco vetorial com módulos | Busca híbrida nativa, esquema e vetorizadores integrados | Mais "opinativo" e pesado | Quer híbrido pronto e integração com modelos |
| **Chroma** | Banco leve embarcado/servidor | Simplicidade, ótimo para protótipo e apps locais | Menos recursos de produção em larga escala (confira estado atual) | Prototipagem, notebooks, apps pequenos |
| **FAISS** | **Biblioteca** (Meta), não banco | Muito rápida, vários índices (Flat, IVF, HNSW, PQ), GPU | Sem persistência/filtros/transações prontos; você constrói em volta | Pesquisa, batch, controle total, componente embutido |
| **Milvus** | Banco distribuído | Escala massiva (bilhões), múltiplos índices, nuvem | Operação complexa (vários componentes) | Escala muito grande e time de infra |
| **OpenSearch/Elasticsearch** | Motor de busca com k-NN | Lexical (BM25) + vetorial + filtros no mesmo motor; já existente em muitas empresas | Vetorial é um recurso entre muitos; consumo de recursos | Já usa o stack e quer híbrido sem outro sistema |

Árvore de decisão simplificada:

```text
Protótipo / < 100k vetores?            --> Chroma, FAISS flat, ou pgvector
Já tem Postgres e escala moderada?     --> pgvector
Já tem OpenSearch/Elastic?             --> use k-NN + BM25 neles
Filtros pesados + performance dedicada --> Qdrant (ou Weaviate)
Centenas de milhões a bilhões?         --> Milvus (ou serviço gerenciado)
Componente embutido, controle total?   --> FAISS
```

> 💡 Comece pelo mais simples que atende. A maioria dos projetos de RAG em empresa cabe em pgvector. Existem também serviços gerenciados (Pinecone e outros) e ofertas vetoriais em bancos de nuvem; confira custos e lock-in.

---

## 8. Busca lexical: BM25

**BM25** é o ranking clássico por palavras-chave: pontua documentos pela frequência dos termos da consulta no documento (com saturação), raridade do termo no corpus (IDF) e normalização por tamanho.

| | Lexical (BM25) | Vetorial |
|---|---|---|
| Acha termos exatos (SKU, código de erro, nome próprio, sigla) | Excelente | Fraco |
| Entende sinônimos e paráfrases | Fraco | Excelente |
| Funciona com jargão novo/raro | Sim | Depende do modelo |
| Explicável | Sim (termos casados) | Pouco |
| Multilíngue / cross-lingual | Não | Sim, com modelos multilíngues |

Consulta como `erro E-4021 impressora` : o vetor pode trazer "problemas de impressão em geral", mas só o BM25 garante o documento que cita **E-4021**.

```python
# pip install rank-bm25
from rank_bm25 import BM25Okapi
import re

def tok(s): return re.findall(r"\w+", s.lower())

corpus = [
    "Erro E-4021: falha ao alinhar o cabeçote da impressora.",
    "Como trocar o cartucho de tinta da impressora.",
    "Guia de conexão Wi-Fi do roteador.",
]
bm25 = BM25Okapi([tok(d) for d in corpus])
scores = bm25.get_scores(tok("erro E-4021"))
print(sorted(zip(scores, corpus), reverse=True)[0])
```

Em produção, use o BM25 nativo do motor (OpenSearch/Elasticsearch, ou `tsvector`/`ts_rank` no Postgres, ou índices esparsos em bancos vetoriais) em vez de uma lib em memória. Para português, configure o **analisador** (stemming, stopwords, remoção de acentos).

---

## 9. Busca híbrida e RRF

Combine lexical e vetorial: cada um cobre o ponto cego do outro. O desafio: as pontuações têm **escalas diferentes** (BM25 vai de 0 a dezenas; cosseno de −1 a 1). Somá-las diretamente é frágil.

**RRF (Reciprocal Rank Fusion)** ignora os escores e usa só as **posições** nos rankings:

```text
RRF(doc) = soma sobre cada ranking r de   1 / (k + posição_r(doc))       # k ~ 60 (padrão comum)
```

```python
from collections import defaultdict

def rrf(rankings, k=60, top=10):
    """rankings: lista de listas de ids, cada uma ordenada do melhor ao pior."""
    score = defaultdict(float)
    for ranking in rankings:
        for pos, doc_id in enumerate(ranking, start=1):
            score[doc_id] += 1.0 / (k + pos)
    return [d for d, _ in sorted(score.items(), key=lambda x: -x[1])][:top]

lexical  = ["d7", "d2", "d9", "d1"]
vetorial = ["d2", "d5", "d7", "d3"]
print(rrf([lexical, vetorial]))   # d2 e d7 sobem: aparecem nos dois
```

```text
Consulta --+--> BM25 -----> top-50 --+
           |                         +--> RRF --> top-50 --> reranker --> top-5 --> LLM
           +--> Vetorial -> top-50 --+
```

Alternativa: soma ponderada de escores **normalizados** (min-max/z-score), com pesos calibrados em seu conjunto de testes. RRF é robusto e sem ajuste, ótimo ponto de partida. Vários bancos (Qdrant, Weaviate, OpenSearch, Elasticsearch) já oferecem fusão híbrida pronta.

---

## 10. Reranking com cross-encoder

Há dois tipos de modelo:

| | **Bi-encoder** (embedding) | **Cross-encoder** (reranker) |
|---|---|---|
| Entrada | Texto isolado (consulta **ou** documento) | O **par** (consulta, documento) juntos |
| Saída | Vetor | Um escore de relevância |
| Pré-computável | **Sim** (índice) | Não (calcula por par) |
| Velocidade | Muito rápida | Lenta (um passe por candidato) |
| Precisão | Boa | **Melhor** (vê consulta e texto interagindo) |

Estratégia em dois estágios (**recuperar e depois reranquear**):

1. **Recuperação** barata e ampla: top-50 a top-100 por busca híbrida.
2. **Reranking** caro e preciso só nesses candidatos: devolve top-3 a top-10 para o LLM.

```python
# pip install sentence-transformers
from sentence_transformers import CrossEncoder

# Exemplo de cross-encoder multilíngue; confira modelos atuais.
reranker = CrossEncoder("cross-encoder/mmarco-mMiniLMv2-L12-H384-v1")

def reranquear(consulta, candidatos, top=5):
    pares = [(consulta, c) for c in candidatos]
    escores = reranker.predict(pares)
    ordem = sorted(zip(escores, candidatos), key=lambda x: -x[0])
    return [c for _, c in ordem[:top]]
```

Também existem rerankers via API (Cohere, Voyage, Jina e outros) e o uso de um LLM como reranker (mais caro, às vezes mais preciso). Reranking é frequentemente **a melhoria isolada de maior retorno** em RAG; mede-se com [Avaliação](05-avaliacao-e-observabilidade.md).

---

## 11. Filtros por metadado

Quase toda busca real tem restrições: tenant/cliente, permissão, idioma, data, tipo de documento, versão do produto.

```text
Consulta: "política de férias"   +   filtro: {empresa = "acme", ano >= 2024, publico = true}
```

Duas abordagens:

| Abordagem | Como | Risco |
|---|---|---|
| **Pós-filtro** | Busca top-K e depois descarta quem não passa no filtro | Pode sobrar **zero ou poucos** resultados (o filtro corta quase tudo) |
| **Pré-filtro / filtro durante a busca** | O índice respeita o filtro ao navegar | Mais correto; em ANN pode reduzir recall ou desempenho se o filtro for muito seletivo (cada banco trata de forma diferente) |

Dicas:

- Crie **índices nos campos de metadado** usados em filtro (B-tree/payload index).
- Para **multi-tenant**, considere partições/coleções por tenant quando houver poucos tenants grandes; filtro por `tenant_id` quando houver muitos pequenos.
- ⚠️ **Segurança:** filtro de permissão é parte da **busca**, não do prompt. Nunca recupere documentos que o usuário não pode ver "e peça ao modelo para ignorar": veja [Segurança](10-seguranca-e-guardrails.md).
- Em pgvector com HNSW, filtros muito seletivos podem exigir aumentar `hnsw.ef_search` (e versões recentes têm opções de varredura iterativa; confira na documentação da sua versão).
- Guarde `fonte`, `data`, `seção` e `chunk_id` para citações e atualização incremental.

---

## 12. Exemplo prático A: pgvector com Python

Subindo um Postgres com pgvector:

```bash
docker run -d --name pgvector -p 5432:5432 \
  -e POSTGRES_PASSWORD=senha -e POSTGRES_DB=kb \
  pgvector/pgvector:pg16
```

Instalação das dependências:

```bash
pip install "psycopg[binary]" pgvector sentence-transformers numpy
```

Script completo (esquema, ingestão, busca vetorial com filtro, busca lexical e híbrida com RRF):

```python
import numpy as np
import psycopg
from pgvector.psycopg import register_vector
from sentence_transformers import SentenceTransformer

DIM = 384
modelo = SentenceTransformer("paraphrase-multilingual-MiniLM-L12-v2")   # d = 384

conn = psycopg.connect("postgresql://postgres:senha@localhost:5432/kb", autocommit=True)
conn.execute("CREATE EXTENSION IF NOT EXISTS vector")
register_vector(conn)

conn.execute("DROP TABLE IF EXISTS chunks")
conn.execute(f"""
CREATE TABLE chunks (
    id        bigserial PRIMARY KEY,
    doc       text NOT NULL,
    tenant    text NOT NULL,
    ano       int  NOT NULL,
    conteudo  text NOT NULL,
    embedding vector({DIM}),
    tsv       tsvector GENERATED ALWAYS AS (to_tsvector('portuguese', conteudo)) STORED
)""")

dados = [
    ("manual", "acme", 2024, "Para redefinir a senha, use a opção Esqueci minha senha na tela de login."),
    ("politica", "acme", 2024, "O reembolso pode ser solicitado em até 7 dias corridos após a compra."),
    ("politica", "acme", 2022, "O reembolso pode ser solicitado em até 30 dias após a compra."),
    ("faq", "beta", 2024, "Nosso atendimento funciona de segunda a sexta, das 9h às 18h."),
    ("erros", "acme", 2024, "Erro E-4021: falha ao alinhar o cabeçote da impressora. Reinicie o equipamento."),
]
E = modelo.encode([d[3] for d in dados], normalize_embeddings=True)
for (doc, tenant, ano, texto), emb in zip(dados, E):
    conn.execute(
        "INSERT INTO chunks (doc, tenant, ano, conteudo, embedding) VALUES (%s,%s,%s,%s,%s)",
        (doc, tenant, ano, texto, emb),
    )

# Índices: HNSW para vetor (cosseno), GIN para lexical, B-tree para filtros.
conn.execute("CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops) WITH (m = 16, ef_construction = 64)")
conn.execute("CREATE INDEX ON chunks USING gin (tsv)")
conn.execute("CREATE INDEX ON chunks (tenant, ano)")

def busca_vetorial(consulta, tenant, ano_min, k=10):
    q = modelo.encode([consulta], normalize_embeddings=True)[0]
    # <=> é a distância de cosseno (menor = mais parecido)
    return conn.execute(
        """SELECT id, conteudo, embedding <=> %s AS dist
           FROM chunks WHERE tenant = %s AND ano >= %s
           ORDER BY embedding <=> %s LIMIT %s""",
        (q, tenant, ano_min, q, k),
    ).fetchall()

def busca_lexical(consulta, tenant, ano_min, k=10):
    # ts_rank é um ranking lexical tipo TF-IDF/BM25-like (não é BM25 exato)
    return conn.execute(
        """SELECT id, conteudo, ts_rank(tsv, plainto_tsquery('portuguese', %s)) AS r
           FROM chunks
           WHERE tenant = %s AND ano >= %s AND tsv @@ plainto_tsquery('portuguese', %s)
           ORDER BY r DESC LIMIT %s""",
        (consulta, tenant, ano_min, consulta, k),
    ).fetchall()

def rrf(rankings, k=60, top=5):
    from collections import defaultdict
    s = defaultdict(float)
    for r in rankings:
        for pos, id_ in enumerate(r, 1):
            s[id_] += 1 / (k + pos)
    return sorted(s, key=s.get, reverse=True)[:top]

def busca_hibrida(consulta, tenant="acme", ano_min=2024):
    v = [r[0] for r in busca_vetorial(consulta, tenant, ano_min)]
    l = [r[0] for r in busca_lexical(consulta, tenant, ano_min)]
    ids = rrf([v, l])
    linhas = conn.execute("SELECT id, conteudo FROM chunks WHERE id = ANY(%s)", (ids,)).fetchall()
    por_id = dict(linhas)
    return [(i, por_id[i]) for i in ids]

for pergunta in ["como recupero o acesso da conta?", "erro E-4021", "em quantos dias posso pedir reembolso?"]:
    print("\n>", pergunta)
    for id_, txt in busca_hibrida(pergunta):
        print(f"  [{id_}] {txt}")
```

Pontos a notar: o filtro `ano >= 2024` exclui a política antiga de 30 dias (que levaria a resposta errada); a consulta "erro E-4021" é resolvida pelo lado lexical; e o operador `<=>` precisa casar com `vector_cosine_ops` no índice (use `<->` para L2 com `vector_l2_ops` e `<#>` para produto interno negativo com `vector_ip_ops`). Para ajustar recall em tempo de consulta: `SET hnsw.ef_search = 100;`.

Para o passo seguinte (reranquear e gerar resposta com citações), siga para [RAG](04-rag.md).

---

## 13. Avaliando a busca (antes de confiar)

Monte um conjunto de **consultas reais** com os documentos corretos marcados (50 a 200 já ajudam). Meça:

| Métrica | Pergunta que responde |
|---|---|
| **Recall@k** | O documento certo apareceu entre os k primeiros? |
| **MRR** | Em que posição, em média, aparece o primeiro certo? |
| **nDCG@k** | A ordem do ranking está boa, considerando graus de relevância? |
| **Latência p95** | A consulta é rápida o suficiente? |
| **Recall do ANN** vs. busca exata | O índice aproximado está perdendo vizinhos? |

Use isso para escolher modelo, tamanho de chunk, `ef_search`/`nprobe`, peso híbrido e reranker. Mais em [Avaliação](05-avaliacao-e-observabilidade.md).

---

## 14. Armadilhas comuns

1. **Misturar modelos:** indexar com um modelo e consultar com outro. Resultado sem sentido.
2. **Esquecer prefixos** de consulta/documento exigidos pelo modelo.
3. **Métrica errada** (índice L2 com vetores não normalizados para um modelo treinado para cosseno).
4. **Modelo só inglês** em corpus em português.
5. **Chunks ruins** (cortados no meio de uma ideia, sem título/contexto).
6. **Confiar só em vetores** para códigos, siglas, nomes: falta o lexical.
7. **Limiar fixo de similaridade** copiado de tutorial; calibre com seus dados.
8. **Não reindexar** após trocar de modelo, de versão ou de pré-processamento.
9. **Filtro de permissão aplicado depois** (vazamento de dados entre tenants).
10. **Subestimar memória** (esquecer texto, réplicas, overhead do HNSW).
11. **Índice aproximado sem medir recall**: você não sabe o que está perdendo.
12. **Documentos desatualizados** sem data/versão: a busca traz a política antiga.
13. **Top-K grande demais** injetado no LLM: ruído e custo ([Prompt e Context Engineering](02-prompt-e-context-engineering.md)).
14. **Ignorar o reranker**, deixando precisão na mesa.

---

## Resumo

- **Embedding** = vetor que representa significado; proximidade no espaço = similaridade semântica. Não compare vetores de modelos diferentes.
- **Cosseno, dot e L2** dão o mesmo ranking com vetores normalizados; use a métrica do modelo.
- Escolha o modelo por **idioma, domínio, limite de entrada, dimensão e custo**, validando com **seus** dados.
- **Busca exata** serve até algumas centenas de milhares de vetores; **ANN** (HNSW, IVF, PQ) vale em escala, trocando recall por velocidade e memória.
- Conta de cabeça: `N x d x 4 bytes` (1M x 1536 = ~6 GB), mais overhead, metadados e réplicas. Quantização reduz 4x a 100x.
- **pgvector** para a maioria dos casos com Postgres; **Qdrant/Weaviate** para foco vetorial com filtros; **Milvus** para escala enorme; **OpenSearch** se já é seu stack; **FAISS** como biblioteca; **Chroma** para protótipos.
- **Híbrido (BM25 + vetor com RRF)** cobre termos exatos e semântica; **reranker cross-encoder** refina o top-K.
- **Filtros por metadado** pertencem à busca (e à segurança), não ao prompt.
- Meça **recall@k, MRR, nDCG** e a perda do ANN antes de ir para produção.

## Checklist

- [ ] Escolhi o modelo de embedding testando com consultas e documentos reais em português?
- [ ] Usei os prefixos e a métrica recomendados pelo modelo? Vetores normalizados quando necessário?
- [ ] Respeitei o limite de tokens do modelo no tamanho dos chunks?
- [ ] Calculei a memória (vetores + overhead + texto + réplicas) para o N esperado?
- [ ] Defini o tipo de índice (flat/HNSW/IVF-PQ) com base em escala, RAM e latência, e medi o recall do ANN?
- [ ] Tenho busca lexical (BM25/tsvector) combinada por RRF para termos exatos?
- [ ] Há reranker sobre o top-50/100, entregando poucos trechos ao LLM?
- [ ] Filtros de tenant e permissão são aplicados na busca, com índices nos campos?
- [ ] Guardo fonte, data, versão e id do chunk para citação e reindexação?
- [ ] Existe plano de reindexação (troca de modelo, mudanças de chunking, dados atualizados)?
- [ ] Tenho um conjunto de avaliação com recall@k/MRR rodando a cada mudança?

Capítulo anterior: [Prompt e Context Engineering](02-prompt-e-context-engineering.md). Próximo: [RAG](04-rag.md).
