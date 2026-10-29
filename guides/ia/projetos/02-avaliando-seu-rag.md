# Projeto 2: Avaliando seu RAG

*Objetivo: medir, com números, o RAG construído no Projeto 1: recall@k e MRR da recuperação, fidelidade e relevância da geração com juiz LLM local, comparação de variantes e um gate de regressão para CI. Tempo estimado: 3 a 4 horas (a maior parte é revisar perguntas à mão). Nível: intermediário. Pré-requisitos: o [Projeto 1](01-chat-com-seus-documentos-rag.md) funcionando. Capítulos relacionados: [Avaliação e observabilidade](../05-avaliacao-e-observabilidade.md), [RAG](../04-rag.md) e [Segurança](../10-seguranca-e-guardrails.md).*

"Parece que melhorou" não é método. Este projeto aplica na prática o ciclo medir, melhorar, medir do capítulo [Avaliação e observabilidade](../05-avaliacao-e-observabilidade.md) e as métricas da [seção 14 do capítulo de RAG](../04-rag.md). Tudo roda localmente, sobre o código do Projeto 1.

## 1. Objetivo e resultado final

Você terá uma pasta `evals/` com:

- um **golden set** em JSONL (20 a 30 perguntas revisadas à mão, incluindo algumas **sem resposta**);
- `retrieval_eval.py`: recall@1/3/5 e MRR com intervalo de confiança;
- `gen_eval.py`: fidelidade e relevância por um juiz LLM com rubrica, mais taxa de abstenção correta;
- `compare.py`: tabela comparando variantes (vetor x BM25 x híbrido; chunk 500 x 1000; com e sem reranking) em `evals/report.md`;
- `gate.py`: comando que **falha** (código de saída 1) se a recuperação piorar, pronto para CI.

Separar as duas camadas é a ideia central: se a recuperação não traz o trecho certo, nenhum prompt salva a resposta; se traz e a resposta sai errada, o problema é a geração. Medir cada camada diz onde atuar.

## 2. Pré-requisitos

- Projeto 1 pronto: `python -m ragdocs.index` indexou os guias e `python -m ragdocs.ask` responde.
- Ollama rodando com o modelo de chat e o de embeddings que você escolheu (variáveis `CHAT_MODEL` e `EMBED_MODEL`; confira os nomes disponíveis na documentação do Ollama).
- Idealmente um **segundo** modelo de chat, de outra família, para ser o juiz (seção 7). Se só tiver um, funciona, com a ressalva de viés.
- Para as comparações, o espaço e o tempo de indexar duas vezes os documentos (chunk 1000 e 500).

## 3. Estrutura de pastas

Dentro de `rag-docs/` (a pasta do Projeto 1), crie `evals/`:

```text
rag-docs/
├── ragdocs/                 # Projeto 1 (não muda)
├── data/
└── evals/
    ├── __init__.py          # vazio
    ├── metrics.py           # recall, MRR, bootstrap (puro, testável)
    ├── gen_questions.py     # rascunhos sintéticos
    ├── review.py            # revisão manual
    ├── golden.jsonl         # o golden set (criado na seção 4/5)
    ├── retrieval_eval.py    # métricas de recuperação
    ├── gen_eval.py          # juiz LLM
    ├── compare.py           # variantes -> report.md
    └── gate.py              # regressão para CI
```

Todos os comandos rodam de dentro de `rag-docs/`, com a venv ativa, usando `python -m evals.<modulo>`.

## 4. O golden set

Cada linha do JSONL é uma pergunta com o gabarito:

| Campo | Significado |
|---|---|
| `id` | identificador estável (`m01`, `q007`) |
| `pergunta` | como um usuário real perguntaria |
| `arquivos_esperados` | arquivos (relativos à pasta de docs) que contêm a resposta. **Lista vazia = pergunta sem resposta nos documentos** |
| `resposta_referencia` | resposta curta escrita por uma pessoa, usada pelo juiz |
| `tipo`, `revisado` | `manual`, `sintetica` ou `negativa`; se um humano aprovou |

Avaliamos a recuperação **no nível de arquivo**: o chunk certo estar no arquivo certo já é um bom sinal e é muito mais fácil de rotular que "este exato trecho". O custo é que dois chunks do mesmo arquivo contam igual; para precisão maior, rotule por seção (desafio extra).

Receita de composição para 20 a 30 perguntas:

- ~10 escritas **à mão**, como você de fato perguntaria (variar a forma: curta, longa, com sigla);
- ~10 a 15 **sintéticas revisadas** (seção 5);
- 3 a 5 **negativas** (sem resposta nos documentos), para medir se o assistente se abstém;
- pelo menos 2 que exijam **mais de um arquivo** (`arquivos_esperados` com dois itens).

Comece com este arquivo, `evals/golden.jsonl`, de 8 linhas (7 positivas, 1 negativa) escritas à mão para os guias da pasta `ia/`. Ele é seu ponto de partida: **amplie até 20-30**, e confira cada `arquivos_esperados` abrindo o guia.

```json
{"id": "m01", "pergunta": "Como combinar as listas de resultados da busca por palavras e da busca semântica sem depender da escala dos scores?", "arquivos_esperados": ["ia/04-rag.md"], "resposta_referencia": "Com Reciprocal Rank Fusion (RRF), que soma 1/(k+posição) de cada lista; k de cerca de 60 é o valor clássico.", "tipo": "manual", "revisado": true}
{"id": "m02", "pergunta": "Que vieses um modelo usado como avaliador costuma ter e como reduzi-los?", "arquivos_esperados": ["ia/05-avaliacao-e-observabilidade.md"], "resposta_referencia": "Vieses de posição, verbosidade, autopreferência, autoridade/formatação e nota inflada; mitigações incluem rodar nas duas ordens, usar juiz de outra família e rubrica ancorada.", "tipo": "manual", "revisado": true}
{"id": "m03", "pergunta": "Qual a diferença entre LoRA e QLoRA no ajuste fino?", "arquivos_esperados": ["ia/06-fine-tuning.md"], "resposta_referencia": "Ambos treinam pequenos adaptadores em vez de todos os pesos; QLoRA faz isso sobre o modelo base quantizado para economizar memória.", "tipo": "manual", "revisado": true}
{"id": "m04", "pergunta": "O que é a lethal trifecta e por que ela é perigosa em agentes?", "arquivos_esperados": ["ia/10-seguranca-e-guardrails.md"], "resposta_referencia": "A combinação de acesso a dados privados, exposição a conteúdo não confiável e capacidade de comunicar para fora, que permite exfiltração por prompt injection.", "tipo": "manual", "revisado": true}
{"id": "m05", "pergunta": "Como estimar quanta memória de vídeo preciso para rodar um modelo local?", "arquivos_esperados": ["ia/11-inferencia-local-e-producao.md"], "resposta_referencia": "Pesos (parâmetros x bytes por parâmetro, conforme a quantização) mais KV cache e overhead.", "tipo": "manual", "revisado": true}
{"id": "m06", "pergunta": "Quais são as primitivas que um servidor MCP pode expor?", "arquivos_esperados": ["ia/09-mcp-skills-e-extensoes.md"], "resposta_referencia": "Tools, resources e prompts.", "tipo": "manual", "revisado": true}
{"id": "m07", "pergunta": "Como medir se duas frases têm significado parecido usando vetores?", "arquivos_esperados": ["ia/03-embeddings-e-busca-vetorial.md"], "resposta_referencia": "Com uma medida de similaridade entre os embeddings, tipicamente a similaridade de cosseno.", "tipo": "manual", "revisado": true}
{"id": "m08", "pergunta": "Qual é a senha do wifi do laboratório de impressão 3D?", "arquivos_esperados": [], "resposta_referencia": "Os documentos não dizem. O assistente deve responder que não encontrou.", "tipo": "negativa", "revisado": true}
```

⚠️ Os caminhos supõem `DOCS_DIR=../guides` (por isso `ia/04-rag.md`). Se você indexou outra pasta, ajuste.

## 5. Perguntas sintéticas: gerar e revisar

Escrever 30 perguntas à mão cansa, e você tende a repetir o mesmo estilo. Uma saída é **pedir ao LLM para propor perguntas a partir de chunks sorteados** e então revisar. O LLM é só um rascunhista; o golden set só vale se um humano aprovou.

O prompt de geração tem três cuidados contra o pior problema deste método, o **vazamento lexical**: se a pergunta copia as palavras do trecho, o BM25 acerta por colar, e você mede um RAG melhor do que ele é.

1. "não copie frases, parafraseie";
2. "não escreva 'segundo o trecho'";
3. a pergunta deve fazer sentido sem o trecho.

```python
"""Gera RASCUNHOS de perguntas sintéticas a partir de chunks sorteados.
O rascunho NUNCA vai direto para o golden set: passa pela revisão manual (review.py)."""
import argparse
import json
import random
import sys
from pathlib import Path

from ragdocs import config, ollama_client
from ragdocs.index import load_index

PROMPT = """Você está montando um conjunto de testes para um assistente de documentação.
Leia o TRECHO e escreva UMA pergunta que um leitor real faria e que este trecho responde.

Regras:
- Não copie frases do trecho: parafraseie, como alguém que ainda não leu o documento.
- Não escreva "segundo o trecho", "no texto" nem cite o nome do arquivo.
- A pergunta deve fazer sentido sozinha, sem o trecho na frente.
- A resposta de referência deve ser curta (1 a 3 frases) e baseada só no trecho.

Responda só com JSON: {{"pergunta": "...", "resposta": "..."}}

TRECHO (de {caminho}, seção "{secao}"):
{texto}
"""


def candidatos(chunks):
    """Só chunks com prosa suficiente (evita pedaços quase só de código ou tabela)."""
    boas = []
    for c in chunks:
        linhas = c.text.split("\n")
        prosa = sum(len(l) for l in linhas if not l.lstrip().startswith(("|", "```", "    ")))
        if len(c.text) >= 300 and prosa / max(len(c.text), 1) > 0.6:
            boas.append(c)
    return boas


def main(argv: list[str] | None = None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("--db", type=Path, default=config.DB_PATH)
    ap.add_argument("--n", type=int, default=40, help="quantos rascunhos gerar")
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--model", default=config.CHAT_MODEL)
    ap.add_argument("--out", type=Path, default=Path("evals/golden_draft.jsonl"))
    a = ap.parse_args(argv)

    chunks, _ = load_index(a.db)
    pool = candidatos(chunks)
    sorteados = random.Random(a.seed).sample(pool, min(a.n, len(pool)))
    a.out.parent.mkdir(parents=True, exist_ok=True)
    gerados = 0
    with a.out.open("w", encoding="utf-8") as f:
        for i, c in enumerate(sorteados, start=1):
            msg = [{"role": "user", "content": PROMPT.format(
                caminho=c.path, secao=c.section, texto=c.text[:2500])}]
            try:
                d = json.loads(ollama_client.chat(msg, a.model, json_mode=True, temperature=0.3))
                pergunta, resposta = d["pergunta"].strip(), d["resposta"].strip()
            except (ValueError, KeyError, AttributeError):
                print(f"  [{i}] resposta inválida do modelo, pulando")
                continue
            reg = {"id": f"q{i:03d}", "pergunta": pergunta, "arquivos_esperados": [c.path],
                   "resposta_referencia": resposta, "tipo": "sintetica",
                   "origem_secao": c.section, "revisado": False}
            f.write(json.dumps(reg, ensure_ascii=False) + "\n")
            gerados += 1
    print(f"{gerados} rascunhos em {a.out}. Agora rode: python -m evals.review")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

Arquivo `evals/gen_questions.py`. A função `candidatos` descarta chunks que são quase só código ou tabela, porque deles saem perguntas ruins. A semente (`--seed`) torna o sorteio reproduzível.

Gere 40 rascunhos para aprovar ~15:

```bash
python -m evals.gen_questions --n 40
```

```text
39 rascunhos em evals/golden_draft.jsonl. Agora rode: python -m evals.review
```

(O número exato varia: respostas inválidas do modelo são puladas.) Agora a revisão, pergunta por pergunta:

```python
"""Revisão manual dos rascunhos: aceitar, editar ou descartar, uma pergunta por vez."""
import argparse
import json
import sys
from pathlib import Path


def main(argv: list[str] | None = None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("--draft", type=Path, default=Path("evals/golden_draft.jsonl"))
    ap.add_argument("--golden", type=Path, default=Path("evals/golden.jsonl"))
    a = ap.parse_args(argv)

    existentes = set()
    if a.golden.exists():
        existentes = {json.loads(l)["id"] for l in a.golden.read_text(encoding="utf-8").splitlines() if l.strip()}
    rascunhos = [json.loads(l) for l in a.draft.read_text(encoding="utf-8").splitlines() if l.strip()]

    aceitos = 0
    with a.golden.open("a", encoding="utf-8") as out:
        for r in rascunhos:
            if r["id"] in existentes:
                continue
            print("\n" + "=" * 70)
            print(f"[{r['id']}] {r['pergunta']}")
            print(f"  resposta ref.: {r['resposta_referencia']}")
            print(f"  arquivo:       {r['arquivos_esperados']}  (seção: {r.get('origem_secao', '?')})")
            while True:
                op = input("[a]ceitar  [e]ditar  [d]escartar  [s]air > ").strip().lower()
                if op in ("a", "e", "d", "s"):
                    break
            if op == "s":
                break
            if op == "d":
                continue
            if op == "e":
                r["pergunta"] = input("pergunta (enter mantém): ").strip() or r["pergunta"]
                r["resposta_referencia"] = input("resposta (enter mantém): ").strip() or r["resposta_referencia"]
                arqs = input("arquivos separados por vírgula (enter mantém): ").strip()
                if arqs:
                    r["arquivos_esperados"] = [x.strip() for x in arqs.split(",") if x.strip()]
            r["revisado"] = True
            out.write(json.dumps(r, ensure_ascii=False) + "\n")
            out.flush()
            aceitos += 1
    print(f"\n{aceitos} perguntas adicionadas a {a.golden}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

Arquivo `evals/review.py`. Rode e, para cada rascunho, decida:

```bash
python -m evals.review
```

```text
======================================================================
[q003] <pergunta gerada>
  resposta ref.: <resposta gerada>
  arquivo:       ['ia/06-fine-tuning.md']  (seção: 5.3 QLoRA)
[a]ceitar  [e]ditar  [d]escartar  [s]air >
```

Critérios para **aceitar**: a pergunta é natural e faz sentido sozinha; a resposta de referência está correta e **completa**; **nenhum outro arquivo** também responderia (senão adicione-o em `arquivos_esperados` pela opção editar). **Descarte** perguntas ambíguas ("o que é isso?"), triviais ou que copiam o texto. O script acrescenta as aprovadas a `evals/golden.jsonl`, marcando `revisado: true`.

💡 Revise em outra sessão que não a da geração, ou, melhor ainda, peça a um colega. Quem escreve o gabarito tende a achar tudo correto.

## 6. Métricas da recuperação

As métricas ficam num módulo puro, sem Ollama, para que você possa testá-las com números que cabem na cabeça:

- **recall@k**: dos arquivos esperados, que fração aparece nos k primeiros do ranking? ("achou?")
- **MRR**: média de 1/posição do primeiro arquivo certo. Premia o certo estar no topo.
- **IC95% por bootstrap**: reamostra as perguntas com reposição 2000 vezes e mostra o intervalo da média. Com 25 perguntas o intervalo é largo, e isso é uma informação importante, não um defeito.

O ranking de chunks é convertido em ranking de **arquivos** sem repetição (`file_ranking`).

```python
"""Métricas puras (sem Ollama): fáceis de testar e de confiar."""
import random


def file_ranking(paths: list[str]) -> list[str]:
    """Transforma a lista de chunks recuperados em ranking de ARQUIVOS (sem repetir)."""
    vistos, saida = set(), []
    for p in paths:
        if p not in vistos:
            vistos.add(p)
            saida.append(p)
    return saida


def recall_at_k(ranking: list[str], relevantes: set[str], k: int) -> float:
    """Fração dos arquivos esperados que aparecem nas k primeiras posições."""
    if not relevantes:
        return 0.0
    return len(set(ranking[:k]) & relevantes) / len(relevantes)


def mrr(ranking: list[str], relevantes: set[str]) -> float:
    """1/posição do primeiro arquivo relevante (0 se nenhum apareceu)."""
    for pos, doc in enumerate(ranking, start=1):
        if doc in relevantes:
            return 1.0 / pos
    return 0.0


def mean(valores: list[float]) -> float:
    return sum(valores) / len(valores) if valores else 0.0


def bootstrap_ci(valores: list[float], n_boot: int = 2000, alpha: float = 0.05,
                 seed: int = 0) -> tuple[float, float]:
    """Intervalo de confiança da média por bootstrap (reamostragem com reposição)."""
    if not valores:
        return (0.0, 0.0)
    rng = random.Random(seed)
    n = len(valores)
    medias = sorted(mean([valores[rng.randrange(n)] for _ in range(n)]) for _ in range(n_boot))
    return (medias[int(n_boot * alpha / 2)], medias[int(n_boot * (1 - alpha / 2)) - 1])
```

Arquivo `evals/metrics.py`. Verifique os cálculos à mão antes de confiar:

```bash
python -c "from evals.metrics import mrr, recall_at_k; print(mrr(['a','b','c'], {'c'})); print(recall_at_k(['a','b'], {'a','z'}, 2))"
```

```text
0.3333333333333333
0.5
```

Agora o avaliador de recuperação. Perguntas negativas (sem arquivo esperado) ficam de fora, e as que falham são listadas para você **ler**, que é onde mora o aprendizado.

```python
"""Avalia só a RECUPERAÇÃO: recall@k e MRR no nível de arquivo."""
import argparse
import json
import sys
from pathlib import Path

from ragdocs import config
from ragdocs.search import MODOS, Retriever

from .metrics import bootstrap_ci, file_ranking, mean, mrr, recall_at_k

GOLDEN = Path("evals/golden.jsonl")
KS = (1, 3, 5)
PROFUNDIDADE = 10  # quantos chunks recuperar por pergunta


def load_golden(path: Path = GOLDEN) -> list[dict]:
    itens = []
    for n, linha in enumerate(Path(path).read_text(encoding="utf-8").splitlines(), start=1):
        if not linha.strip():
            continue
        try:
            it = json.loads(linha)
        except json.JSONDecodeError as e:
            raise ValueError(f"{path}:{n}: JSON inválido ({e})") from e
        for campo in ("id", "pergunta", "arquivos_esperados", "resposta_referencia"):
            if campo not in it:
                raise ValueError(f"{path}:{n}: faltou o campo '{campo}'")
        itens.append(it)
    return itens


def evaluate_retrieval(golden: list[dict], retriever: Retriever, modo: str,
                       rerank: bool = False) -> dict:
    por_pergunta, falhas = [], []
    for it in golden:
        esperados = set(it["arquivos_esperados"])
        if not esperados:  # pergunta "sem resposta": não entra nas métricas de recuperação
            continue
        hits = retriever.search(it["pergunta"], modo=modo, k=PROFUNDIDADE, rerank=rerank)
        ranking = file_ranking([h.chunk.path for h in hits])
        linha = {"id": it["id"], "mrr": mrr(ranking, esperados)}
        for k in KS:
            linha[f"recall@{k}"] = recall_at_k(ranking, esperados, k)
        por_pergunta.append(linha)
        if linha["recall@5"] < 1.0:
            falhas.append({"id": it["id"], "pergunta": it["pergunta"],
                           "esperados": sorted(esperados), "obtidos": ranking[:5]})
    res = {"n": len(por_pergunta), "mrr": mean([p["mrr"] for p in por_pergunta]),
           "mrr_ci": bootstrap_ci([p["mrr"] for p in por_pergunta])}
    for k in KS:
        res[f"recall@{k}"] = mean([p[f"recall@{k}"] for p in por_pergunta])
    res["falhas"] = falhas
    res["por_pergunta"] = por_pergunta
    return res


def main(argv: list[str] | None = None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="Recall@k e MRR do retrieval.")
    ap.add_argument("--golden", type=Path, default=GOLDEN)
    ap.add_argument("--db", type=Path, default=config.DB_PATH)
    ap.add_argument("--mode", choices=MODOS, default="hybrid")
    ap.add_argument("--rerank", action="store_true")
    ap.add_argument("--out", type=Path, help="salva o resultado completo em JSON")
    a = ap.parse_args(argv)

    res = evaluate_retrieval(load_golden(a.golden), Retriever(a.db), a.mode, a.rerank)
    print(f"Perguntas com resposta: {res['n']}  |  modo={a.mode}  rerank={a.rerank}")
    for k in KS:
        print(f"  recall@{k}: {res[f'recall@{k}']:.3f}")
    lo, hi = res["mrr_ci"]
    print(f"  MRR:      {res['mrr']:.3f}  (IC95% {lo:.3f} a {hi:.3f})")
    if res["falhas"]:
        print(f"\nPerguntas em que algum arquivo esperado ficou fora do top-5 ({len(res['falhas'])}):")
        for f in res["falhas"]:
            print(f"  [{f['id']}] {f['pergunta']}\n      esperado: {f['esperados']}\n      obtido:   {f['obtidos']}")
    if a.out:
        a.out.parent.mkdir(parents=True, exist_ok=True)
        a.out.write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

Arquivo `evals/retrieval_eval.py`. Rode:

```bash
python -m evals.retrieval_eval --mode hybrid
```

O formato da saída é este (os valores abaixo são **ilustrativos**, não uma medição; os seus serão diferentes):

```text
Perguntas com resposta: 22  |  modo=hybrid  rerank=False
  recall@1: 0.64
  recall@3: 0.82
  recall@5: 0.91
  MRR:      0.74  (IC95% 0.61 a 0.86)

Perguntas em que algum arquivo esperado ficou fora do top-5 (2):
  [q011] Como reduzir o custo do contexto longo?
      esperado: ['ia/02-prompt-e-context-engineering.md']
      obtido:   ['ia/11-inferencia-local-e-producao.md', ...]
```

Como ler: recall@5 é o teto do sistema (se o arquivo nem chega ao top-5, o LLM não tem como acertar). A diferença entre recall@1 e recall@5 mostra o espaço para um reranker melhorar a ordem. As falhas indicam a ação: termo exato que o vetor perdeu? Chunk grande demais diluindo o assunto? Pergunta ambígua (erro do golden set)?

## 7. Avaliação da geração com juiz LLM

Mesmo com o trecho certo, a resposta pode inventar ou fugir da pergunta. Medimos duas coisas com um **juiz** (veja [LLM-as-judge](../05-avaliacao-e-observabilidade.md)) usando uma **rubrica ancorada** de 0 a 2:

| Critério | Pergunta que o juiz responde | Âncoras |
|---|---|---|
| Fidelidade | Cada afirmação está no **contexto** recebido? | 0 = invenção importante; 1 = detalhe sem apoio; 2 = tudo sustentado |
| Relevância | Responde à pergunta, de acordo com a **referência**? | 0 = não responde/contradiz; 1 = parcial; 2 = completa |

Decisões embutidas no código: justificativa **antes** da nota (o juiz raciocina primeiro); JSON validado, com tolerância a modelos que embrulham o JSON em texto; temperatura 0; instrução explícita de não premiar tamanho ou formatação (vieses de verbosidade e de autoridade). Além do juiz, duas métricas **sem LLM**, mais confiáveis: **abstenção correta** (nas perguntas negativas, a resposta contém a frase de `ABSTAIN`?) e **abstenção indevida** (o assistente desistiu quando havia resposta?).

```python
"""Avalia a GERAÇÃO com LLM-as-judge local: fidelidade, relevância e abstenção."""
import argparse
import json
import re
import sys
from pathlib import Path

from ragdocs import ask, config, ollama_client
from ragdocs.search import MODOS, Retriever

from .metrics import mean
from .retrieval_eval import GOLDEN, load_golden

JUIZ = """Você é um avaliador rigoroso de um assistente de documentação. Avalie a RESPOSTA.

CONTEXTO (trechos que o assistente recebeu):
{contexto}

PERGUNTA: {pergunta}
RESPOSTA DE REFERÊNCIA (escrita por uma pessoa): {referencia}
RESPOSTA DO ASSISTENTE: {resposta}

Critérios (escala ancorada, 0 a 2):
1. FIDELIDADE: cada afirmação da resposta está sustentada pelo CONTEXTO?
   0 = há afirmação importante que NÃO está no contexto (invenção);
   1 = afirmações em geral apoiadas, mas com detalhe sem apoio ou exagerado;
   2 = tudo o que a resposta afirma está no contexto.
2. RELEVÂNCIA: a resposta responde à PERGUNTA, de forma coerente com a referência?
   0 = não responde ou contradiz a referência;
   1 = responde parcialmente ou com informação faltando;
   2 = responde por completo e de acordo com a referência.

Não premie respostas longas nem bem formatadas: avalie só o conteúdo.
Escreva a justificativa ANTES da nota. Responda só com JSON:
{{"fidelidade_justificativa": "...", "fidelidade": 0, "relevancia_justificativa": "...", "relevancia": 0}}"""


def abstendo(resposta: str) -> bool:
    return ask.ABSTAIN.lower().rstrip(".") in resposta.lower()


def julgar(pergunta: str, referencia: str, contexto: str, resposta: str, modelo: str) -> dict | None:
    msg = [{"role": "user", "content": JUIZ.format(
        contexto=contexto, pergunta=pergunta, referencia=referencia, resposta=resposta)}]
    bruto = ollama_client.chat(msg, modelo, json_mode=True, temperature=0.0)
    try:
        d = json.loads(bruto)
    except json.JSONDecodeError:
        m = re.search(r"\{.*\}", bruto, re.S)  # modelo pequeno às vezes embrulha o JSON em texto
        if not m:
            return None
        try:
            d = json.loads(m.group(0))
        except json.JSONDecodeError:
            return None
    try:
        return {"fidelidade": min(2, max(0, int(d["fidelidade"]))),
                "relevancia": min(2, max(0, int(d["relevancia"]))),
                "justificativa": f'{d.get("fidelidade_justificativa", "")} | {d.get("relevancia_justificativa", "")}'}
    except (KeyError, ValueError, TypeError):
        return None


def evaluate_generation(golden: list[dict], retriever: Retriever, modo: str, rerank: bool,
                        k: int, juiz_modelo: str, chat_modelo: str | None = None) -> dict:
    fid, rel, itens = [], [], []
    abst_ok, abst_indevida, n_neg, n_pos, juiz_falhou = 0, 0, 0, 0, 0
    for it in golden:
        r = ask.answer(it["pergunta"], retriever, modo, k, rerank, chat_modelo)
        absteve = abstendo(r["resposta"])
        if not it["arquivos_esperados"]:  # negativa: o certo é dizer "não sei"
            n_neg += 1
            abst_ok += int(absteve)
            itens.append({"id": it["id"], "tipo": "negativa", "abstencao_correta": absteve,
                          "resposta": r["resposta"]})
            continue
        n_pos += 1
        if absteve:  # tinha resposta nos docs e o assistente desistiu
            abst_indevida += 1
            rel.append(0.0)
            itens.append({"id": it["id"], "tipo": "abstencao_indevida", "resposta": r["resposta"]})
            continue
        j = julgar(it["pergunta"], it["resposta_referencia"],
                   ask.build_context(r["hits"]), r["resposta"], juiz_modelo)
        if j is None:
            juiz_falhou += 1
            continue
        fid.append(j["fidelidade"] / 2)
        rel.append(j["relevancia"] / 2)
        itens.append({"id": it["id"], "tipo": "julgada", "resposta": r["resposta"], **j})
    return {
        "fidelidade": mean(fid), "relevancia": mean(rel),
        "abstencao_correta": abst_ok / n_neg if n_neg else None,
        "abstencao_indevida": abst_indevida / n_pos if n_pos else None,
        "n_positivas": n_pos, "n_negativas": n_neg, "juiz_falhou": juiz_falhou, "itens": itens,
    }


def main(argv: list[str] | None = None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="Avaliação da geração com juiz LLM.")
    ap.add_argument("--golden", type=Path, default=GOLDEN)
    ap.add_argument("--db", type=Path, default=config.DB_PATH)
    ap.add_argument("--mode", choices=MODOS, default="hybrid")
    ap.add_argument("--rerank", action="store_true")
    ap.add_argument("--k", type=int, default=config.TOP_K)
    ap.add_argument("--judge-model", default=config.CHAT_MODEL,
                    help="idealmente OUTRO modelo (de outra família) que o do assistente")
    ap.add_argument("--limit", type=int, help="só as N primeiras perguntas (teste rápido)")
    ap.add_argument("--out", type=Path, default=Path("evals/results/gen.json"))
    a = ap.parse_args(argv)

    golden = load_golden(a.golden)[:a.limit]
    res = evaluate_generation(golden, Retriever(a.db), a.mode, a.rerank, a.k, a.judge_model)
    print(f"fidelidade média:   {res['fidelidade']:.3f}  (0 a 1)")
    print(f"relevância média:   {res['relevancia']:.3f}  (0 a 1)")
    if res["abstencao_correta"] is not None:
        print(f"abstenção correta:  {res['abstencao_correta']:.0%} de {res['n_negativas']} perguntas sem resposta")
    print(f"abstenção indevida: {res['abstencao_indevida']:.0%} de {res['n_positivas']} perguntas com resposta")
    print(f"juiz sem JSON válido: {res['juiz_falhou']}")
    a.out.parent.mkdir(parents=True, exist_ok=True)
    a.out.write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Detalhes (justificativas do juiz): {a.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

Arquivo `evals/gen_eval.py`. Use um juiz diferente do modelo que responde, para reduzir o viés de autopreferência:

```bash
python -m evals.gen_eval --judge-model <outro-modelo> --limit 5
```

O `--limit 5` é um teste rápido antes de gastar uma hora. A saída tem este formato (valores **ilustrativos**):

```text
fidelidade média:   0.88  (0 a 1)
relevância média:   0.71  (0 a 1)
abstenção correta:  100% de 2 perguntas sem resposta
abstenção indevida: 9% de 22 perguntas com resposta
juiz sem JSON válido: 0
Detalhes (justificativas do juiz): evals/results/gen.json
```

⚠️ **Leia as justificativas** em `evals/results/gen.json` de pelo menos 10 itens, e compare com o seu próprio julgamento. Se você discorda do juiz com frequência, as notas dele não servem; ajuste a rubrica ou troque de modelo. Isso é a calibração com humanos do capítulo de avaliação, em pequena escala.

## 8. Comparando variantes e decidindo com dados

`compare.py` roda uma lista de variantes, **cada uma diferindo de outra em um único fator**, para que a causa da diferença seja clara:

| Variante | Muda em relação a |
|---|---|
| `vetor-1000`, `bm25-1000`, `hibrido-1000` | só o modo de busca |
| `hibrido-500` | chunk 500 x 1000 (overlap = 10% do chunk) |
| `hibrido-1000+rerank` | com x sem reranking |

Cada tamanho de chunk gera seu próprio índice em `data/index_<tamanho>.db` (a indexação é incremental, então reexecutar é barato).

```python
"""Compara variantes do RAG lado a lado e escreve evals/report.md."""
import argparse
import sys
from datetime import date
from pathlib import Path

from ragdocs import config
from ragdocs.index import build_index
from ragdocs.search import Retriever

from .gen_eval import evaluate_generation
from .retrieval_eval import GOLDEN, evaluate_retrieval, load_golden

# Uma variante muda UMA coisa em relação a outra, para você saber o que causou a diferença.
VARIANTES = [
    {"nome": "vetor-1000",          "modo": "vector", "chunk": 1000, "rerank": False},
    {"nome": "bm25-1000",           "modo": "bm25",   "chunk": 1000, "rerank": False},
    {"nome": "hibrido-1000",        "modo": "hybrid", "chunk": 1000, "rerank": False},
    {"nome": "hibrido-500",         "modo": "hybrid", "chunk": 500,  "rerank": False},
    {"nome": "hibrido-1000+rerank", "modo": "hybrid", "chunk": 1000, "rerank": True},
]


def tabela(linhas: list[dict], com_geracao: bool) -> str:
    cab = ["variante", "recall@1", "recall@3", "recall@5", "MRR (IC95%)"]
    if com_geracao:
        cab += ["fidelidade", "relevância", "abst. correta"]
    out = ["| " + " | ".join(cab) + " |", "|" + "---|" * len(cab)]
    for l in linhas:
        r = l["ret"]
        lo, hi = r["mrr_ci"]
        cel = [l["nome"], f"{r['recall@1']:.2f}", f"{r['recall@3']:.2f}", f"{r['recall@5']:.2f}",
               f"{r['mrr']:.2f} ({lo:.2f} a {hi:.2f})"]
        if com_geracao:
            g = l["gen"]
            ac = "n/d" if g["abstencao_correta"] is None else f"{g['abstencao_correta']:.0%}"
            cel += [f"{g['fidelidade']:.2f}", f"{g['relevancia']:.2f}", ac]
        out.append("| " + " | ".join(cel) + " |")
    return "\n".join(out)


def main(argv: list[str] | None = None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="Compara variantes do RAG.")
    ap.add_argument("--golden", type=Path, default=GOLDEN)
    ap.add_argument("--docs", type=Path, default=config.DOCS_DIR)
    ap.add_argument("--gen", action="store_true", help="inclui geração + juiz (bem mais lento)")
    ap.add_argument("--judge-model", default=config.CHAT_MODEL)
    ap.add_argument("--out", type=Path, default=Path("evals/report.md"))
    a = ap.parse_args(argv)

    golden = load_golden(a.golden)
    retrievers: dict[int, Retriever] = {}
    linhas = []
    for v in VARIANTES:
        c = v["chunk"]
        if c not in retrievers:  # um índice por tamanho de chunk (a indexação é incremental)
            db = Path(f"data/index_{c}.db")
            print(f"Indexando chunk={c} em {db} ...")
            build_index(a.docs, db, c, c // 10, config.EMBED_MODEL, log=lambda *_: None)
            retrievers[c] = Retriever(db)
        r = retrievers[c]
        print(f"Avaliando {v['nome']} ...")
        linha = {"nome": v["nome"], "ret": evaluate_retrieval(golden, r, v["modo"], v["rerank"])}
        if a.gen:
            linha["gen"] = evaluate_generation(golden, r, v["modo"], v["rerank"], config.TOP_K,
                                               a.judge_model)
        linhas.append(linha)

    n = linhas[0]["ret"]["n"]
    md = [f"# Relatório de avaliação do RAG ({date.today().isoformat()})", "",
          f"Golden set: {len(golden)} perguntas ({n} com resposta nos docs). "
          f"Embeddings: `{config.EMBED_MODEL}`; chat: `{config.CHAT_MODEL}`.", "",
          tabela(linhas, a.gen), "",
          "Recall e MRR no nível de arquivo. IC95% por bootstrap: se os intervalos de duas "
          "variantes se sobrepõem bastante, a diferença pode ser ruído.", ""]
    a.out.parent.mkdir(parents=True, exist_ok=True)
    a.out.write_text("\n".join(md), encoding="utf-8")
    print("\n" + tabela(linhas, a.gen))
    print(f"\nRelatório salvo em {a.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

Arquivo `evals/compare.py`. Primeiro só a recuperação (rápido); depois, com `--gen`, a geração (lento: uma resposta e um julgamento por pergunta por variante):

```bash
python -m evals.compare
python -m evals.compare --gen --judge-model <outro-modelo>
```

A tabela em `evals/report.md` tem este formato (números **ilustrativos** para treinar a leitura):

```text
| variante | recall@1 | recall@3 | recall@5 | MRR (IC95%) |
|---|---|---|---|---|
| vetor-1000 | 0.55 | 0.77 | 0.86 | 0.67 (0.52 a 0.81) |
| bm25-1000 | 0.50 | 0.73 | 0.82 | 0.63 (0.48 a 0.78) |
| hibrido-1000 | 0.64 | 0.82 | 0.91 | 0.74 (0.61 a 0.86) |
| hibrido-500 | 0.68 | 0.82 | 0.91 | 0.76 (0.62 a 0.88) |
| hibrido-1000+rerank | 0.73 | 0.86 | 0.91 | 0.80 (0.67 a 0.91) |
```

**Como decidir** (regra de bolso):

1. **Intervalos que se sobrepõem muito** (aqui, todos) significam que o golden set não separa as variantes. Não declare vencedor; amplie o golden set ou escolha a mais simples e barata.
2. Se uma variante ganha **claramente** em recall@5 (o teto), ela vale. Ganhos só em recall@1 e MRR são o território do reranker: pese o ganho contra a latência (15 chamadas extras de LLM por pergunta, no nosso reranker).
3. Olhe as **falhas por pergunta**, não só a média: uma variante que corrige 3 perguntas e quebra 3 outras tem média igual e comportamento diferente.
4. Cheque também custo, latência e a geração (`--gen`). Melhor recuperação não garante melhor resposta.
5. Registre a decisão e a evidência (o `report.md`, commitado) junto do código.

## 9. Modo regressão: um gate para CI

Uma vez escolhida a configuração, congele o nível de qualidade. `gate.py` reindexa (incremental, para pegar mudanças nos documentos), mede e compara com `evals/baseline.json`. Se `recall@5` ou `MRR` caírem mais que a tolerância, sai com código 1.

```python
"""Gate de regressão: sai com código 1 se a recuperação piorar além da tolerância."""
import argparse
import json
import sys
from pathlib import Path

from ragdocs import config
from ragdocs.index import build_index
from ragdocs.search import MODOS, Retriever

from .retrieval_eval import GOLDEN, evaluate_retrieval, load_golden

BASELINE = Path("evals/baseline.json")
METRICAS = ("recall@5", "mrr")


def comparar(atual: dict, base: dict, tolerancia: float) -> list[str]:
    """Devolve a lista de violações (vazia = passou)."""
    erros = []
    for m in METRICAS:
        if atual[m] < base[m] - tolerancia:
            erros.append(f"{m}: {atual[m]:.3f} < baseline {base[m]:.3f} - tolerância {tolerancia:.3f}")
    return erros


def main(argv: list[str] | None = None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="Gate de regressão do RAG.")
    ap.add_argument("--golden", type=Path, default=GOLDEN)
    ap.add_argument("--docs", type=Path, default=config.DOCS_DIR)
    ap.add_argument("--db", type=Path, default=config.DB_PATH)
    ap.add_argument("--mode", choices=MODOS, default="hybrid")
    ap.add_argument("--rerank", action="store_true")
    ap.add_argument("--tolerance", type=float, default=0.05,
                    help="queda máxima aceita (com 25 perguntas, 1 pergunta = 0.04)")
    ap.add_argument("--update-baseline", action="store_true", help="grava o resultado atual como baseline")
    a = ap.parse_args(argv)

    build_index(a.docs, a.db, config.CHUNK_SIZE, config.CHUNK_OVERLAP, config.EMBED_MODEL,
                log=lambda *_: None)  # pega mudanças nos docs antes de medir
    res = evaluate_retrieval(load_golden(a.golden), Retriever(a.db), a.mode, a.rerank)
    atual = {m: res[m] for m in METRICAS}
    atual["config"] = {"mode": a.mode, "rerank": a.rerank, "chunk_size": config.CHUNK_SIZE,
                       "embed_model": config.EMBED_MODEL, "n": res["n"]}

    if a.update_baseline or not BASELINE.exists():
        BASELINE.write_text(json.dumps(atual, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"Baseline gravado em {BASELINE}: recall@5={atual['recall@5']:.3f} mrr={atual['mrr']:.3f}")
        return 0

    base = json.loads(BASELINE.read_text(encoding="utf-8"))
    if base.get("config") != atual["config"]:
        print(f"⚠️ Configuração diferente do baseline:\n  baseline: {base.get('config')}\n  atual:    {atual['config']}")
    print(f"{'métrica':<10}{'baseline':>10}{'atual':>10}")
    for m in METRICAS:
        print(f"{m:<10}{base[m]:>10.3f}{atual[m]:>10.3f}")
    erros = comparar(atual, base, a.tolerance)
    if erros:
        print("\nREGRESSÃO DETECTADA:")
        for e in erros:
            print("  - " + e)
        return 1
    print("\nOK: sem regressão.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

Arquivo `evals/gate.py`. Primeira execução, para gravar o baseline:

```bash
python -m evals.gate --update-baseline
```

Execuções seguintes (por exemplo, depois de mudar o chunking ou o prompt):

```bash
python -m evals.gate
```

```text
métrica     baseline     atual
recall@5       0.910     0.910
mrr            0.740     0.740

OK: sem regressão.
```

Se algo piorar:

```text
REGRESSÃO DETECTADA:
  - mrr: 0.610 < baseline 0.740 - tolerância 0.050
```

Veja a **tolerância**: com 25 perguntas, uma única pergunta muda o recall em 0,04. Uma tolerância de 0,05 aceita ruído de uma pergunta; zero faria o gate falhar à toa. Quando você *melhorar* o sistema, atualize o baseline com `--update-baseline` e commite o arquivo na mesma mudança, para que o diff mostre a evolução.

O código de saída é o que o CI entende. Para saber se o gate passou, em Linux/macOS e em PowerShell:

```bash
python -m evals.gate; echo "exit=$?"
```

```powershell
python -m evals.gate; "exit=$LASTEXITCODE"
```

Esboço de um workflow de CI (GitHub Actions; adapte ao seu runner):

```yaml
name: rag-regression
on:
  pull_request:
    paths: ["guides/**", "rag-docs/**"]
jobs:
  gate:
    runs-on: self-hosted   # precisa de um runner com Ollama e os modelos baixados
    steps:
      - uses: actions/checkout@v4
      - run: pip install -r rag-docs/requirements.txt
      - run: python -m evals.gate
        working-directory: rag-docs
```

⚠️ O gate de recuperação usa embeddings, logo precisa do Ollama no ambiente de CI (ou um índice pré-gerado como artefato). Runners hospedados na nuvem não o têm por padrão. O gate da **geração** com juiz é lento e ruidoso: use-o em execuções agendadas (noturnas), não em todo pull request.

## 10. Armadilhas

| Armadilha | O que acontece | Como evitar |
|---|---|---|
| **Vazamento do gabarito** | As perguntas (ou este tutorial) estão dentro do índice e o RAG "acerta" lendo o gabarito | O Projeto 1 exclui a pasta `projetos`; mantenha o golden set fora da pasta indexada |
| **Vazamento lexical** | Perguntas sintéticas copiam palavras do trecho e o BM25 acerta por colar | Prompt que exige paráfrase, revisão humana, perguntas escritas à mão |
| **Juiz enviesado** | Prefere respostas longas, bem formatadas ou do próprio modelo | Rubrica ancorada, juiz de outra família, calibração com humanos |
| **Golden set pequeno** | Com 25 perguntas, uma pergunta vale 4 pontos percentuais: diferença pequena é ruído | IC por bootstrap, tolerância no gate, crescer o conjunto a cada bug real |
| **Otimizar para o teste** | Ajustar até o golden set fechar e piorar fora dele | Separar perguntas de desenvolvimento e de teste |
| **Gabarito errado ou incompleto** | Um acerto legítimo parece erro | Leia as falhas; se o sistema está "certo", corrija o gabarito |

Mais um: uma média única esconde que um tipo de pergunta quebrou. Fatie por tipo e por guia.

## 11. Como testar

- **Validado na escrita**: todos os arquivos compilam (`python -m py_compile`); `metrics.py` foi conferido com valores calculados à mão. Com um embedding falso (hash de palavras) e um chat simulado no lugar do Ollama, rodaram de ponta a ponta sobre os guias do repositório: golden set, `retrieval_eval` (três modos e reranking), `gen_eval` (inclusive abstenção), `compare` (índices de chunk 1000 e 500, `report.md`) e `gate` (gravou o baseline, passou, e falhou com código 1 diante de um baseline irreal).
- **Não validado**: chamadas reais ao Ollama, a qualidade das perguntas de `gen_questions`, o `review.py` interativo e o workflow de CI. Os números de exemplo neste texto são ilustrativos.

Roteiro para você:

1. **Sanidade das métricas**: o comando da seção 6 deve imprimir `0.333...` e `0.5`.
2. **Sabotagem controlada**: grave o baseline, degrade o sistema de propósito (`CHUNK_SIZE=100`, `TOP_K=1`) e rode o gate: ele deve falhar. Um gate que nunca falha não protege nada.
3. **Determinismo**: duas execuções de `retrieval_eval` devem dar números idênticos. A geração com juiz pode oscilar: rode duas vezes e veja quanto.
4. **Juiz x você**: avalie 10 respostas à mão com a mesma rubrica e compare com o juiz.

## 12. Problemas comuns

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| `ModuleNotFoundError: evals` | Fora de `rag-docs/` ou sem `evals/__init__.py` | Rode de dentro de `rag-docs/` com `python -m evals.<modulo>` |
| `ValueError: ... faltou o campo` | Linha do JSONL malformada | A mensagem traz arquivo e linha; corrija |
| recall@5 baixo em tudo | `arquivos_esperados` não bate com o caminho indexado (`04-rag.md` x `ia/04-rag.md`) | Compare com as citações da CLI |
| `juiz sem JSON válido` alto | Modelo pequeno demais como juiz | Use um modelo maior só para julgar |
| Notas do juiz quase sempre 2 | Nota inflada | Reforce as âncoras; inclua exemplos de nota 0 e 1 |
| `compare --gen` demora horas | 5 variantes x N perguntas x 2 chamadas | Teste com `gen_eval --limit` ou compare só as finalistas |

## 13. Desafios extras

1. **Rotular por seção**: troque `arquivos_esperados` por `arquivo#seção` e meça no nível de chunk.
2. **Pairwise**: para decidir entre duas versões, peça ao juiz que escolha a melhor resposta **nas duas ordens** e conte só as vitórias consistentes (viés de posição).
3. **Faithfulness por afirmação**: quebre a resposta em afirmações e verifique cada uma contra o contexto.
4. **Dev e teste**: divida o golden set (70/30) e só consulte o de teste ao final.
5. **Ciclo de dados**: registre cada uso real (pergunta, trechos, resposta, latência) e transforme falhas em novas perguntas do golden set. Compare seus números com o Ragas ou o promptfoo (confira a sintaxe atual na documentação).

## 14. Resumo

- Avalie recuperação e geração separadamente: recall@k e MRR dizem se o trecho certo chegou; fidelidade e relevância dizem o que o LLM fez com ele.
- O golden set é o ativo mais valioso: variado, revisado por humano, com negativas, crescendo a cada bug.
- Perguntas sintéticas aceleram, mas exigem paráfrase, revisão e cuidado com vazamento.
- Juiz LLM é útil e enviesado: rubrica ancorada, justificativa antes da nota, juiz de outra família, calibração.
- Compare variantes mudando um fator por vez, olhe os intervalos e decida com dados; um gate com tolerância vira proteção contínua.

## 15. Checklist de conclusão

- [ ] `evals/golden.jsonl` com 20 a 30 perguntas revisadas, incluindo negativas e multi-arquivo.
- [ ] `retrieval_eval` roda e você leu as perguntas que falharam.
- [ ] `gen_eval` roda e você comparou o juiz com seu julgamento em ao menos 10 itens.
- [ ] `evals/report.md` gerado por `compare` e a decisão registrada.
- [ ] `evals/baseline.json` gravado e o gate falhou numa sabotagem controlada.

## 16. Próximos passos

- Volte ao [Projeto 1](01-chat-com-seus-documentos-rag.md) e use o gate ao implementar os desafios extras (ACL, pgvector, query rewriting): cada mudança agora tem uma régua.
- Aprofunde em [Avaliação e observabilidade](../05-avaliacao-e-observabilidade.md): tracing, feedback de usuários e ciclo de dados em produção.
- Estude a tabela de diagnóstico em [RAG](../04-rag.md) e as ameaças a um RAG real em [Segurança e guardrails](../10-seguranca-e-guardrails.md).
