# Projeto: fine-tuning com QLoRA do zero (notas soltas viram mensagem de commit)

*Objetivo: treinar um modelo pequeno (~1B a 3B parâmetros) com QLoRA para gerar mensagens de commit no padrão Conventional Commits, em português, a partir de notas soltas, e provar com números que ele ficou melhor que o modelo base. Tempo estimado: 4 a 6 horas na primeira vez (a maior parte é dataset e avaliação; o treino leva minutos). Nível: intermediário. Pré-requisitos: Python, noções de terminal, conta no Google (Colab) ou GPU de 8 a 16 GB, Ollama instalado. Capítulos relacionados: [Fine-tuning](../06-fine-tuning.md), [Inferência local e produção](../11-inferencia-local-e-producao.md), [RAG](../04-rag.md), [Avaliação e observabilidade](../05-avaliacao-e-observabilidade.md).*

> 💡 Este tutorial é a versão "mão na massa" do capítulo [Fine-tuning](../06-fine-tuning.md). A teoria (LoRA, NF4, hiperparâmetros, VRAM) fica lá; aqui você executa o ciclo completo: definir, medir, treinar, medir de novo, exportar.

## 1. Escolha da tarefa e critério de sucesso

Escolhemos **uma** tarefa: dado um texto livre com notas sobre uma alteração de código, produzir **uma linha** de commit no formato:

```text
tipo(escopo): descrição curta no imperativo
```

Exemplo de entrada e saída esperada:

```text
ENTRADA: mexi no login, agora o token expira em 15 min e não mais 1h. atualizei o teste.
SAÍDA:   fix(auth): reduz expiração do token para 15 minutos
```

### 1.1 Por que esta tarefa (e não "resumo técnico")

Comparando com um "resumo técnico no padrão do repositório": o commit tem saída verificável por código (regex, tipo, tamanho), formato fixo (o que fine-tuning faz bem), dados fáceis de obter (o seu `git log` serve de semente) e baixo risco de exigir conhecimento factual. O resumo livre exigiria juiz humano ou LLM.

Fine-tuning ensina **forma, formato e estilo** muito bem; ensina **fatos** mal (veja a seção 3 do capítulo de [Fine-tuning](../06-fine-tuning.md)). Uma tarefa de formato fixo com avaliação automática é o melhor primeiro projeto: você enxerga o ganho em um número, não numa impressão.

### 1.2 Critério de sucesso (definido ANTES de treinar)

Escreva isto agora e não mude depois de ver os resultados. Caso contrário você ajusta a meta ao resultado.

| Métrica | Como mede | Meta |
|---|---|---|
| `formato_ok` | Linha única casa com o regex, tipo válido, até 72 caracteres, sem ponto final | >= 95% |
| `tipo_ok` | O tipo (`feat`, `fix`...) é igual ao do gabarito | >= 80% |
| `escopo_ok` | Quando o gabarito tem escopo, o modelo acerta o escopo | >= 60% |

E uma meta relativa: o modelo ajustado precisa superar o baseline (modelo base com um bom prompt) em `formato_ok` e `tipo_ok` por margem clara. Se um prompt bem escrito já chega nas metas, **não treine** (seção 12).

## 2. Visão geral e ambiente

```text
definir tarefa -> dataset (manual + sintético revisado) -> dedupe/split
      -> BASELINE (modelo base, prompt) -> treino QLoRA -> avaliação (mesmo teste)
      -> merge -> GGUF -> quantização -> Modelfile -> Ollama -> teste final
```

Arquivos do projeto (em `projeto-commits/`, fora do repositório do livro): `dados/` (JSONL), `saida/` (adaptador, modelo mesclado, GGUF) e os scripts `metricas.py`, `gerar_sintetico.py`, `preparar_dataset.py`, `avaliar.py`, `comparar.py`, `treino_qlora.py`, `merge.py`.

Crie o ambiente. Linux/macOS:

```bash
mkdir -p projeto-commits/dados projeto-commits/saida && cd projeto-commits
python3 -m venv .venv && source .venv/bin/activate
pip install -U torch transformers peft trl bitsandbytes datasets accelerate
```

Windows (PowerShell):

```powershell
mkdir projeto-commits\dados, projeto-commits\saida; cd projeto-commits
python -m venv .venv; .\.venv\Scripts\Activate.ps1
pip install -U torch transformers peft trl datasets accelerate
# bitsandbytes no Windows nativo pode exigir versão específica: confira na documentação.
# Alternativa mais simples: treinar no Colab ou no WSL2 (seção 6).
```

> ⚠️ Treinar com QLoRA no Windows nativo costuma dar atrito (bitsandbytes, CUDA). O caminho de menor dor é o Google Colab ou o WSL2. Os scripts de dataset e avaliação rodam em qualquer sistema, sem GPU, usando só a biblioteca padrão do Python (exceto o backend `hf` do avaliador).

### 2.1 Modelo base

Escolha um modelo **instruct** pequeno. Famílias comuns de 1B a 3B (nomes só como exemplo; versões e licenças mudam, **confira a licença e o uso permitido** no repositório do modelo):

Exemplos de famílias (só como ilustração; confira o catálogo e as licenças atuais): Llama 3.2 (1B e 3B, licença própria da Meta), Qwen 2.5 (0.5B a 3B, licença varia por tamanho) e Gemma (termos de uso do Google).

Neste tutorial o nome é o placeholder `org/modelo-instruct-1b`. Substitua pelo repositório real que você escolheu (confira na documentação oficial do modelo).

## 3. Módulo de métricas e regras do formato

Tudo parte de uma única fonte de verdade: o arquivo `metricas.py`. Dataset, avaliação e treino usam as mesmas regras. Isso evita a classe de bug mais comum: treinar em um formato e avaliar em outro.

```python
# metricas.py
import re

TIPOS = ("feat", "fix", "docs", "refactor", "test", "chore", "perf", "build", "ci")

SISTEMA = (
    "Você converte notas soltas sobre uma alteração de código em UMA linha de commit "
    "no padrão Conventional Commits, em português, no formato tipo(escopo): descrição. "
    "Tipos permitidos: " + ", ".join(TIPOS) + ". Descrição no imperativo, até 72 "
    "caracteres no total, sem ponto final. Responda somente com a linha de commit."
)

_RE = re.compile(
    r"^(?P<tipo>" + "|".join(TIPOS) + r")(\((?P<escopo>[a-z0-9._/-]+)\))?: (?P<desc>\S.*)$"
)

def analisar(texto):
    """Devolve (tipo, escopo, descricao) se o texto for um commit válido; senão None."""
    linha = (texto or "").strip()
    if not linha or "\n" in linha or len(linha) > 72 or linha.endswith("."):
        return None
    m = _RE.match(linha)
    if not m:
        return None
    return m.group("tipo"), m.group("escopo"), m.group("desc")

def pontuar(predito, gabarito):
    """Pontua uma predição contra o gabarito. Devolve um dict de 0/1 (None = não se aplica)."""
    p, g = analisar(predito), analisar(gabarito)
    r = {"formato_ok": int(p is not None), "tipo_ok": 0, "escopo_ok": None, "exato": 0}
    if p and g:
        r["tipo_ok"] = int(p[0] == g[0])
        if g[1] is not None:
            r["escopo_ok"] = int(p[1] == g[1])
    elif g and g[1] is not None:
        r["escopo_ok"] = 0
    r["exato"] = int((predito or "").strip() == (gabarito or "").strip())
    return r

def agregar(pontos):
    """Média de cada métrica ignorando None (escopo_ok só conta quando há escopo no gabarito)."""
    saida = {}
    for k in ("formato_ok", "tipo_ok", "escopo_ok", "exato"):
        vals = [p[k] for p in pontos if p[k] is not None]
        saida[k] = round(sum(vals) / len(vals), 4) if vals else None
    saida["n"] = len(pontos)
    return saida
```

> 💡 Se a sua equipe usa outra convenção (tickets no escopo, inglês), mude **aqui** e nos exemplos: o método vale para qualquer saída de formato fixo.

## 4. Montando o dataset

Meta: 150 a 500 exemplos limpos. O capítulo de [Fine-tuning](../06-fine-tuning.md) explica por que qualidade pesa mais que quantidade: 200 exemplos revisados vencem 2000 ruidosos.

### 4.1 Formato bruto: pares notas/commit

Formato intermediário (uma linha por exemplo) em `dados/manual.jsonl`. Escreva à mão **pelo menos 40** (use o seu `git log` como inspiração, trocando a mensagem original por notas soltas como você as escreveria no calor do momento):

```json
{"notas": "mexi no login, token agora expira em 15 min em vez de 1h. atualizei o teste", "commit": "fix(auth): reduz expiração do token para 15 minutos"}
{"notas": "adicionei botão de exportar csv na tela de relatórios", "commit": "feat(relatorios): adiciona exportação para CSV"}
{"notas": "só corrigi typo no readme, seção instalação", "commit": "docs(readme): corrige erro de digitação na instalação"}
```

Cubra todos os tipos, inclusive os raros: um tipo ausente no treino não será aprendido.

### 4.2 Geração sintética com um modelo maior

Gerar tudo à mão é lento. A técnica: um modelo maior (o "professor", local via Ollama ou API) escreve pares a partir de exemplos seus, e **você revisa**. Os riscos (homogeneidade, alucinação, vazamento) estão na seção 6.6 do capítulo de fine-tuning; por isso a revisão manual não é opcional. Confira também os termos de uso do professor: alguns proíbem usar saídas para treinar outros modelos.

```python
# gerar_sintetico.py
# Uso: python gerar_sintetico.py --modelo NOME_DO_PROFESSOR --lotes 20
import argparse, json, random, re, urllib.request
from pathlib import Path

PEDIDO = """Gere {n} exemplos DIFERENTES de pares (notas, commit) para treinar um modelo.
- "notas": texto solto e informal, em português, como um desenvolvedor anotaria (10 a 40 palavras).
- "commit": uma linha no padrão Conventional Commits em português: tipo(escopo): descrição.
- Tipos permitidos: feat, fix, docs, refactor, test, chore, perf, build, ci.
- Descrição no imperativo, até 72 caracteres no total, sem ponto final.
- Tema deste lote: {tema}. Varie escopos, vocabulário e nível de detalhe.
Exemplos do estilo desejado:
{exemplos}
Responda SOMENTE com um array JSON de objetos {{"notas": ..., "commit": ...}}."""

TEMAS = ["API REST", "interface web", "banco de dados", "autenticação", "testes",
         "CI/CD e Docker", "documentação", "desempenho", "scripts de automação", "configuração"]

def chamar(base, modelo, prompt):
    corpo = json.dumps({"model": modelo, "stream": False, "format": "json",
                        "messages": [{"role": "user", "content": prompt}],
                        "options": {"temperature": 0.9}}).encode()
    req = urllib.request.Request(f"{base}/api/chat", corpo, {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=600) as r:
        return json.load(r)["message"]["content"]

def extrair_lista(texto):
    """Aceita array puro ou objeto contendo um array; tolera texto em volta."""
    try:
        obj = json.loads(texto)
    except json.JSONDecodeError:
        m = re.search(r"\[.*\]", texto, re.S)
        obj = json.loads(m.group(0)) if m else []
    if isinstance(obj, dict):
        obj = next((v for v in obj.values() if isinstance(v, list)), [])
    return [o for o in obj if isinstance(o, dict) and "notas" in o and "commit" in o]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://localhost:11434")
    ap.add_argument("--modelo", required=True, help="modelo maior que você tem no Ollama")
    ap.add_argument("--lotes", type=int, default=20)
    ap.add_argument("--por-lote", type=int, default=10)
    ap.add_argument("--manual", default="dados/manual.jsonl")
    ap.add_argument("--saida", default="dados/sintetico_bruto.jsonl")
    a = ap.parse_args()

    semente = [json.loads(l) for l in Path(a.manual).read_text(encoding="utf-8").splitlines() if l.strip()]
    total = 0
    with open(a.saida, "w", encoding="utf-8") as f:
        for i in range(a.lotes):
            ex = random.sample(semente, min(4, len(semente)))
            exemplos = "\n".join(json.dumps(e, ensure_ascii=False) for e in ex)
            prompt = PEDIDO.format(n=a.por_lote, tema=TEMAS[i % len(TEMAS)], exemplos=exemplos)
            try:
                pares = extrair_lista(chamar(a.base, a.modelo, prompt))
            except Exception as e:  # lote ruim não derruba a geração
                print(f"lote {i + 1}: falhou ({e})")
                continue
            for p in pares:
                f.write(json.dumps({"notas": p["notas"], "commit": p["commit"],
                                    "origem": "sintetico"}, ensure_ascii=False) + "\n")
            total += len(pares)
            print(f"lote {i + 1}/{a.lotes}: {len(pares)} pares")
    print(f"total bruto: {total} -> {a.saida}")

if __name__ == "__main__":
    main()
```

Execute (o professor é um modelo maior que você tenha baixado; o nome abaixo é placeholder):

```bash
python gerar_sintetico.py --modelo NOME_DO_PROFESSOR --lotes 25
```

Cada lote imprime `lote 1/25: 10 pares` e, no fim, `total bruto: N -> dados/sintetico_bruto.jsonl`.

### 4.3 Revisão manual (a parte que ninguém quer fazer)

Abra `dados/sintetico_bruto.jsonl`, revise cada linha e salve o que sobrar como `dados/sintetico_revisado.jsonl`. O filtro automático da próxima seção pega formato; **só você pega sentido**. Critérios:

- O tipo bate com as notas? (`fix` para bug, `feat` para funcionalidade nova, `refactor` quando o comportamento não muda.)
- O escopo é plausível e escrito em minúsculas?
- Há variedade, ou 30 exemplos começando com "adiciona"?
- Apague duplicatas óbvias e exemplos que ensinam coisa errada. Um exemplo ruim custa mais que um ausente.

Junte o manual com o revisado. Linux/macOS:

```bash
cat dados/manual.jsonl dados/sintetico_revisado.jsonl > dados/bruto.jsonl
```

PowerShell:

```powershell
Get-Content dados\manual.jsonl, dados\sintetico_revisado.jsonl | Set-Content dados\bruto.jsonl -Encoding utf8
```

### 4.4 Validar, deduplicar e dividir

O script abaixo aplica as regras de `metricas.py`, remove duplicatas exatas e quase duplicatas (similaridade de Jaccard sobre palavras) **antes** de dividir, para que o mesmo exemplo não caia em treino e teste (vazamento), e grava os três conjuntos.

```python
# preparar_dataset.py
# Uso: python preparar_dataset.py dados/bruto.jsonl --saida dados
import argparse, collections, json, random, re, unicodedata
from pathlib import Path
from metricas import SISTEMA, analisar

def normalizar(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9 ]+", " ", t)

def tokens(t):
    return set(normalizar(t).split())

def jaccard(a, b):
    return len(a & b) / len(a | b) if a | b else 0.0

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("entrada")
    ap.add_argument("--saida", default="dados")
    ap.add_argument("--limiar", type=float, default=0.8, help="Jaccard acima disso = quase duplicata")
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--p-val", type=float, default=0.15)
    ap.add_argument("--p-teste", type=float, default=0.15)
    a = ap.parse_args()

    brutos = [json.loads(l) for l in Path(a.entrada).read_text(encoding="utf-8").splitlines() if l.strip()]
    stats = collections.Counter()
    mantidos, toks = [], []
    for ex in brutos:
        notas, commit = (ex.get("notas") or "").strip(), (ex.get("commit") or "").strip()
        if len(notas) < 10 or analisar(commit) is None:
            stats["invalido"] += 1
            continue
        t = tokens(notas)
        if any(jaccard(t, u) >= a.limiar for u in toks):
            stats["duplicata"] += 1
            continue
        toks.append(t)
        mantidos.append({"notas": notas, "commit": commit})

    random.Random(a.seed).shuffle(mantidos)
    n = len(mantidos)
    n_teste, n_val = max(1, round(n * a.p_teste)), max(1, round(n * a.p_val))
    teste, val, treino = mantidos[:n_teste], mantidos[n_teste:n_teste + n_val], mantidos[n_teste + n_val:]

    def chat(ex):
        return {"messages": [
            {"role": "system", "content": SISTEMA},
            {"role": "user", "content": ex["notas"]},
            {"role": "assistant", "content": ex["commit"]},
        ]}

    out = Path(a.saida)
    out.mkdir(parents=True, exist_ok=True)
    for nome, conj, fmt in (("treino", treino, chat), ("val", val, chat), ("teste", teste, lambda e: e)):
        with open(out / f"{nome}.jsonl", "w", encoding="utf-8") as f:
            for ex in conj:
                f.write(json.dumps(fmt(ex), ensure_ascii=False) + "\n")

    print(f"lidos={len(brutos)} invalidos={stats['invalido']} duplicatas={stats['duplicata']} mantidos={n}")
    print(f"treino={len(treino)} val={len(val)} teste={len(teste)}")
    for nome, conj in (("treino", treino), ("teste", teste)):
        dist = collections.Counter(analisar(e["commit"])[0] for e in conj)
        print(f"tipos em {nome}: " + ", ".join(f"{k}={v}" for k, v in sorted(dist.items())))

if __name__ == "__main__":
    main()
```

```bash
python preparar_dataset.py dados/bruto.jsonl --saida dados
```

Saída esperada (a forma; os números dependem dos seus dados):

```text
lidos=286 invalidos=9 duplicatas=21 mantidos=256
treino=180 val=38 teste=38
tipos em treino: build=6, chore=18, ci=7, docs=24, feat=48, fix=44, perf=6, refactor=19, test=8
tipos em teste: build=1, chore=4, ci=1, docs=6, feat=10, fix=9, perf=1, refactor=4, test=2
```

Verifique a distribuição: se um tipo some do teste ou do treino, aumente os exemplos dele. O teste (`teste.jsonl`) **não entra em nenhum treino nem decisão de hiperparâmetro**; é o juiz final. Para escolher hiperparâmetros use só `val.jsonl`.

> ⚠️ Com ~40 exemplos de teste, a margem de erro é grande (uma diferença de 2 pontos percentuais é ruído). Diferenças de 15 a 30 pontos entre baseline e ajustado é o que se espera ver.

## 5. Baseline: meça o modelo base antes de treinar

Sem baseline você não sabe se o treino ajudou ou se um prompt melhor bastava. O avaliador abaixo tem dois backends: `ollama` (modelo servido localmente, ótimo para o baseline e para o teste final) e `hf` (Transformers, necessário para avaliar o adaptador antes do merge). Ambos usam o **mesmo** prompt de sistema e decodificação gulosa (temperatura 0), para a comparação ser justa.

```python
# avaliar.py
# Baseline via Ollama:
#   python avaliar.py --backend ollama --modelo NOME_NO_OLLAMA --saida saida/baseline.json
# Adaptador via Transformers:
#   python avaliar.py --backend hf --modelo org/modelo-instruct-1b --adaptador saida/adaptador --saida saida/ajustado.json
import argparse, json, urllib.request
from pathlib import Path
from metricas import SISTEMA, agregar, pontuar

def gerar_ollama(base, modelo, notas):
    corpo = json.dumps({
        "model": modelo, "stream": False,
        "messages": [{"role": "system", "content": SISTEMA}, {"role": "user", "content": notas}],
        "options": {"temperature": 0, "num_predict": 60},
    }).encode()
    req = urllib.request.Request(f"{base}/api/chat", corpo, {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=300) as r:
        return json.load(r)["message"]["content"].strip()

def carregar_hf(modelo, adaptador):
    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
    tok = AutoTokenizer.from_pretrained(modelo)
    bnb = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4",
                             bnb_4bit_compute_dtype=torch.bfloat16)   # T4: torch.float16
    m = AutoModelForCausalLM.from_pretrained(modelo, quantization_config=bnb, device_map="auto")
    if adaptador:
        from peft import PeftModel
        m = PeftModel.from_pretrained(m, adaptador)
    m.eval()
    return tok, m

def gerar_hf(tok, m, notas):
    import torch
    msgs = [{"role": "system", "content": SISTEMA}, {"role": "user", "content": notas}]
    # (confira na documentação: em versões recentes apply_chat_template pode devolver um dict; use return_dict=True se preciso)
    ids = tok.apply_chat_template(msgs, add_generation_prompt=True, return_tensors="pt").to(m.device)
    with torch.no_grad():
        out = m.generate(ids, max_new_tokens=60, do_sample=False,
                         pad_token_id=tok.pad_token_id or tok.eos_token_id)
    return tok.decode(out[0][ids.shape[1]:], skip_special_tokens=True).strip()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--backend", choices=["ollama", "hf"], required=True)
    ap.add_argument("--modelo", required=True)
    ap.add_argument("--adaptador")
    ap.add_argument("--base", default="http://localhost:11434")
    ap.add_argument("--teste", default="dados/teste.jsonl")
    ap.add_argument("--saida", required=True)
    a = ap.parse_args()

    teste = [json.loads(l) for l in Path(a.teste).read_text(encoding="utf-8").splitlines() if l.strip()]
    if a.backend == "hf":
        tok, m = carregar_hf(a.modelo, a.adaptador)
        gerar = lambda n: gerar_hf(tok, m, n)
    else:
        gerar = lambda n: gerar_ollama(a.base, a.modelo, n)

    itens, pontos = [], []
    for ex in teste:
        pred = gerar(ex["notas"])
        p = pontuar(pred, ex["commit"])
        pontos.append(p)
        itens.append({"notas": ex["notas"], "gabarito": ex["commit"], "predito": pred, **p})
    resumo = agregar(pontos)
    Path(a.saida).parent.mkdir(parents=True, exist_ok=True)
    Path(a.saida).write_text(json.dumps({"resumo": resumo, "itens": itens},
                                        ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(resumo, ensure_ascii=False))

if __name__ == "__main__":
    main()
```

Baixe o modelo base no Ollama (o nome é placeholder; use o equivalente instruct do que você escolheu) e meça:

```bash
ollama pull NOME_DO_MODELO_BASE
python avaliar.py --backend ollama --modelo NOME_DO_MODELO_BASE --saida saida/baseline.json
```

Saída esperada (ilustrativa; modelos pequenos sem ajuste costumam falhar no formato rígido):

```text
{"formato_ok": 0.5789, "tipo_ok": 0.4474, "escopo_ok": 0.2143, "exato": 0.0263, "n": 38}
```

Abra `saida/baseline.json` e leia os erros. Modelos pequenos típicos: respondem com explicação em volta, escrevem em inglês, passam de 72 caracteres, colocam ponto final. **Se o baseline já passa das metas, pare aqui** e use o prompt (seção 12). Se quiser, melhore o prompt do baseline com 3 a 5 exemplos (few-shot) e meça de novo: é a comparação honesta contra o fine-tuning.

## 6. Treino com QLoRA (TRL + PEFT)

### 6.1 Conta de VRAM e tempo

Estimativa para um modelo de 1B a 3B em QLoRA (ordem de grandeza; o capítulo [Fine-tuning](../06-fine-tuning.md) tem a conta detalhada):

Ordem de grandeza (1B / 3B): pesos em NF4 ~0.6 / ~1.8 GB (parâmetros x ~0.5 byte); adaptador LoRA r=16 com gradientes e otimizador ~0.2 / ~0.5 GB; ativações (seq 512, lote 4, checkpointing) ~1 / ~2 GB; overhead de CUDA/framework ~1 GB. **Total: ~3 GB para 1B e ~5 a 6 GB para 3B**, cabendo em 8 GB e folgado em 16 GB.

Tempo: nossos exemplos são curtos (cerca de 100 a 200 tokens com o prompt de sistema). 200 exemplos x 3 épocas são ~100 mil tokens. Numa GPU T4 do Colab gratuito, espere de **poucos minutos a ~20 minutos** para 1B a 3B; numa GPU local de 16 GB, algo parecido ou menor. São estimativas: o tempo real depende da GPU, das versões e do `max_length` (meça o primeiro passo).

> 💡 Se a conta der estouro de memória: reduza `per_device_train_batch_size` (mantendo o batch efetivo via `gradient_accumulation_steps`), reduza `max_length`, mantenha `gradient_checkpointing`, ou use um modelo menor.

### 6.2 Colab ou máquina local

No Colab: Ambiente de execução, alterar tipo, GPU (T4 é suficiente). Envie a pasta `dados/` e `metricas.py` pelo painel de arquivos e instale:

```bash
pip install -U transformers peft trl bitsandbytes datasets accelerate
```

(Em células de notebook o comando começa com `!`.) Localmente, confirme a GPU com `python -c "import torch; print(torch.cuda.is_available())"`.

### 6.3 O script de treino

Os nomes de parâmetros do TRL e do Transformers mudaram entre versões (os pontos incertos estão marcados com "confira na documentação"). Se o script reclamar de argumento desconhecido, é quase sempre isso.

```python
# treino_qlora.py
import torch
from datasets import load_dataset
from peft import LoraConfig
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from trl import SFTConfig, SFTTrainer

BASE = "org/modelo-instruct-1b"        # PLACEHOLDER: repositório do modelo escolhido (confira a licença)
SAIDA = "saida/adaptador"

# 1) Modelo base em 4 bits (a parte "Q" do QLoRA)
bnb = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_use_double_quant=True,
    bnb_4bit_compute_dtype=torch.bfloat16,   # GPU sem bf16 (ex.: T4): use torch.float16
)
tok = AutoTokenizer.from_pretrained(BASE)
if tok.pad_token is None:
    tok.pad_token = tok.eos_token

modelo = AutoModelForCausalLM.from_pretrained(
    BASE, quantization_config=bnb, device_map="auto",
    torch_dtype=torch.bfloat16,              # T4: torch.float16 (confira na documentação)
)

# 2) LoRA. r maior = mais capacidade e mais memória. Para formato fixo, r=16 sobra.
lora = LoraConfig(
    r=16,
    lora_alpha=32,                           # escala efetiva = alpha / r = 2
    lora_dropout=0.05,
    bias="none",
    task_type="CAUSAL_LM",
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj",
                    "gate_proj", "up_proj", "down_proj"],  # típico de Llama/Qwen/Gemma; confira os nomes no seu modelo
)

# 3) Dados no formato chat: o trainer aplica o chat template do tokenizador
ds = load_dataset("json", data_files={"train": "dados/treino.jsonl",
                                      "validation": "dados/val.jsonl"})

# 4) Hiperparâmetros
cfg = SFTConfig(
    output_dir=SAIDA,
    num_train_epochs=3,                      # dataset pequeno: 2 a 4. Mais que isso decora (seção 6.5)
    per_device_train_batch_size=4,
    gradient_accumulation_steps=4,           # batch efetivo = 16
    learning_rate=2e-4,                      # típico de LoRA/QLoRA; se a loss oscilar, baixe para 1e-4
    lr_scheduler_type="cosine",
    warmup_ratio=0.05,
    weight_decay=0.0,
    bf16=True,                               # T4: troque por fp16=True, bf16=False
    optim="paged_adamw_8bit",                # exige bitsandbytes
    gradient_checkpointing=True,
    max_length=512,                          # exemplos curtos; versões antigas: max_seq_length (confira na documentação)
    packing=False,
    logging_steps=5,
    eval_strategy="epoch",                   # versões antigas: evaluation_strategy (confira na documentação)
    save_strategy="epoch",
    save_total_limit=2,
    load_best_model_at_end=True,
    metric_for_best_model="eval_loss",
    report_to="none",
    seed=42,
    # assistant_only_loss=True,              # loss só na resposta; exige template com marcadores de geração
    #                                          e depende da versão do TRL (confira na documentação)
)

# 5) Treinador. Em versões recentes o argumento é processing_class=tok; nas antigas, tokenizer=tok.
treinador = SFTTrainer(
    model=modelo,
    args=cfg,
    train_dataset=ds["train"],
    eval_dataset=ds["validation"],
    peft_config=lora,
    processing_class=tok,
)
treinador.train()
treinador.save_model(SAIDA)                  # só o adaptador (dezenas de MB)
tok.save_pretrained(SAIDA)
print("adaptador salvo em", SAIDA)
```

```bash
python treino_qlora.py
```

Saída esperada (forma; os valores variam):

```text
{'loss': 2.31, 'grad_norm': 1.2, 'learning_rate': 0.00019, 'epoch': 0.11}
...
{'eval_loss': 0.84, 'eval_runtime': 3.1, 'epoch': 1.0}
{'eval_loss': 0.71, 'eval_runtime': 3.0, 'epoch': 2.0}
{'eval_loss': 0.73, 'eval_runtime': 3.0, 'epoch': 3.0}
adaptador salvo em saida/adaptador
```

### 6.4 Por que estes hiperparâmetros

Pontos-chave (detalhes nos comentários do script): `r=16` e `lora_alpha=32` bastam para formato fixo, e mais rank só aumenta o risco de decorar; `learning_rate=2e-4` é a faixa típica de LoRA (bem acima da de full fine-tuning); 3 épocas, porque com ~200 exemplos mais que isso vira memorização; batch efetivo 16 (4 x 4); `load_best_model_at_end` fica com a época de menor `eval_loss`, não com a última.

### 6.5 Sinais de overfitting

- `eval_loss` sobe enquanto a `loss` de treino continua caindo (no log acima: 0.71 na época 2, 0.73 na 3).
- Loss de treino perto de 0 e métricas do teste piores que as da época anterior.
- O modelo repete literalmente commits do treino, mesmo para notas diferentes.
- Responde bem a notas parecidas com o treino e mal às redigidas de outro jeito. Teste com 5 notas escritas por você em estilo diferente.
- Perde o jeito geral: pergunte algo fora da tarefa (esquecimento catastrófico; veja o capítulo [Fine-tuning](../06-fine-tuning.md)). Aqui isso é aceitável, pois o modelo é especializado, mas saiba que aconteceu.

Remédios: menos épocas, `lora_dropout` maior, mais dados variados, `r` menor.

### 6.6 Alternativa: Unsloth

O Unsloth acelera o QLoRA e reduz memória, com uma API própria. Os nomes mudam rápido, então trate o trecho como esqueleto e **confira na documentação oficial do Unsloth**.

```python
# treino_unsloth.py  (esqueleto; confira na documentação oficial do Unsloth)
from unsloth import FastLanguageModel

modelo, tok = FastLanguageModel.from_pretrained(model_name="org/modelo-instruct-1b",
                                                max_seq_length=512, load_in_4bit=True)
modelo = FastLanguageModel.get_peft_model(
    modelo, r=16, lora_alpha=32, lora_dropout=0.0,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
    use_gradient_checkpointing="unsloth")   # valor específico da biblioteca (confira na documentação)
# Depois: o mesmo SFTConfig/SFTTrainer do treino_qlora.py, com model=modelo e processing_class=tok.
```

O Unsloth também oferece exportação direta para GGUF (confira na documentação); siga o caminho padrão das seções 8 e 9 se quiser entender cada etapa.

## 7. Avaliação: antes x depois

Com o adaptador pronto, rode o **mesmo** teste e compare com o baseline:

```bash
python avaliar.py --backend hf --modelo org/modelo-instruct-1b --adaptador saida/adaptador --saida saida/ajustado.json
```

```text
{"formato_ok": 0.9737, "tipo_ok": 0.8421, "escopo_ok": 0.6429, "exato": 0.2105, "n": 38}
```

Script de comparação lado a lado (e dos erros restantes):

```python
# comparar.py
# Uso: python comparar.py saida/baseline.json saida/ajustado.json
import json, sys
from pathlib import Path

a, b = (json.loads(Path(p).read_text(encoding="utf-8")) for p in sys.argv[1:3])

def pct(v):
    return "-" if v is None else f"{v * 100:.1f}%"

print(f"{'metrica':<12}{'baseline':>10}{'ajustado':>10}{'delta':>10}")
for k in ("formato_ok", "tipo_ok", "escopo_ok", "exato"):
    x, y = a["resumo"][k], b["resumo"][k]
    delta = "-" if x is None or y is None else f"{(y - x) * 100:+.1f} pp"
    print(f"{k:<12}{pct(x):>10}{pct(y):>10}{delta:>10}")

print("\nErros de tipo do ajustado (até 5):")
for it in [i for i in b["itens"] if not i["tipo_ok"]][:5]:
    print(f"- notas:    {it['notas']}\n  gabarito: {it['gabarito']}\n  predito:  {it['predito']}")
```

Saída esperada (forma):

```text
metrica       baseline  ajustado     delta
formato_ok       57.9%     97.4%  +39.5 pp
tipo_ok          44.7%     84.2%  +39.5 pp
escopo_ok        21.4%     64.3%  +42.9 pp
exato             2.6%     21.1%  +18.4 pp
```

Estes números são **ilustrativos**: mostram a forma do relatório, não prometem resultado. Compare com as metas da seção 1.2. Se não bateu, leia os erros em `saida/ajustado.json`: são de formato (dados ou template) ou de julgamento (tipo errado)? Erros de tipo concentrados em uma classe indicam falta de exemplos dela. Resultado pior no teste que no `val` sugere ruído por poucos exemplos.

> ⚠️ `exato` é métrica severa: há várias redações corretas para o mesmo commit. Use-a como pista, não como meta. Para qualidade da descrição, a revisão humana de ~20 saídas vale mais; veja [Avaliação e observabilidade](../05-avaliacao-e-observabilidade.md).

## 8. Merge do adaptador

O adaptador sozinho só funciona acoplado à base. Para servir no Ollama, funda-o. **Carregue a base em 16 bits, não em 4** (fundir sobre pesos quantizados degrada o resultado):

```python
# merge.py
import torch
from peft import PeftModel
from transformers import AutoModelForCausalLM, AutoTokenizer

BASE, ADAPTADOR, DESTINO = "org/modelo-instruct-1b", "saida/adaptador", "saida/mesclado"

base = AutoModelForCausalLM.from_pretrained(BASE, torch_dtype=torch.bfloat16, device_map="cpu")
mesclado = PeftModel.from_pretrained(base, ADAPTADOR).merge_and_unload()
mesclado.save_pretrained(DESTINO, safe_serialization=True)
AutoTokenizer.from_pretrained(BASE).save_pretrained(DESTINO)
print("modelo mesclado em", DESTINO)
```

```bash
python merge.py
```

O merge na CPU precisa de RAM para o modelo em bf16 (~2 GB para 1B, ~6 GB para 3B).

## 9. Converter para GGUF e quantizar (llama.cpp)

Nomes de scripts, binários e opções de build do llama.cpp mudam com o tempo: **confira o README atual** do repositório. Linux/macOS:

```bash
git clone https://github.com/ggml-org/llama.cpp
cd llama.cpp
pip install -r requirements.txt

# 1) HF -> GGUF em f16
python convert_hf_to_gguf.py ../saida/mesclado --outfile ../saida/commits-f16.gguf --outtype f16

# 2) Compilar e quantizar para Q4_K_M
cmake -B build && cmake --build build --config Release
./build/bin/llama-quantize ../saida/commits-f16.gguf ../saida/commits-q4_k_m.gguf Q4_K_M
```

Windows (PowerShell), dentro do clone do llama.cpp (precisa de CMake e compilador C++; alternativamente use os binários prontos da página de releases do projeto, confira na documentação):

```powershell
pip install -r requirements.txt
python convert_hf_to_gguf.py ..\saida\mesclado --outfile ..\saida\commits-f16.gguf --outtype f16
cmake -B build; cmake --build build --config Release
.\build\bin\Release\llama-quantize.exe ..\saida\commits-f16.gguf ..\saida\commits-q4_k_m.gguf Q4_K_M
```

Q8_0 é a escolha se sobra memória (menor perda); Q5_K_M é o equilíbrio; Q4_K_M é o padrão. Para formato fixo a perda costuma ser pequena, mas **meça** (seção 10.1).

## 10. Modelfile, Ollama e teste final

O erro número 1 após a exportação é o **template**: o Ollama precisa formatar a conversa exatamente como o chat template usado no treino. A forma mais segura é copiar o `TEMPLATE` do modelo base equivalente no Ollama:

```bash
ollama show --modelfile NOME_DO_MODELO_BASE
```

Copie o bloco `TEMPLATE` e os `PARAMETER stop` dele. Exemplo de `Modelfile` (o template ChatML abaixo é só ilustração; use o do seu modelo, confira na documentação):

```text
FROM ./saida/commits-q4_k_m.gguf

TEMPLATE """{{ if .System }}<|im_start|>system
{{ .System }}<|im_end|>
{{ end }}<|im_start|>user
{{ .Prompt }}<|im_end|>
<|im_start|>assistant
"""
PARAMETER stop "<|im_end|>"
PARAMETER temperature 0
SYSTEM """Você converte notas soltas sobre uma alteração de código em UMA linha de commit no padrão Conventional Commits, em português, no formato tipo(escopo): descrição. Tipos permitidos: feat, fix, docs, refactor, test, chore, perf, build, ci. Descrição no imperativo, até 72 caracteres no total, sem ponto final. Responda somente com a linha de commit."""
```

Crie e use o modelo:

```bash
ollama create commits-ft -f Modelfile
ollama run commits-ft "mudei o timeout do healthcheck do docker de 5s para 30s"
```

Saída esperada (exemplo):

```text
fix(docker): aumenta timeout do healthcheck para 30s
```

### 10.1 Teste final (mesmo conjunto de teste, modelo quantizado)

```bash
python avaliar.py --backend ollama --modelo commits-ft --saida saida/final-q4.json
python comparar.py saida/baseline.json saida/final-q4.json
```

Se as métricas caírem bem em relação a `ajustado.json`, suspeite do **template do Modelfile** antes de culpar a quantização. Tente Q8_0 para isolar a causa. Depois escreva 5 notas suas, em estilos diferentes, para sentir o resultado fora do conjunto de teste.

Para integrar o modelo a um fluxo automatizado, o Ollama em `http://localhost:11434/api/chat` aceita o formato usado em `avaliar.py`; veja o [guia Ollama + n8n](../00-pratica-ollama-dolphin3-n8n.md) e [Inferência local e produção](../11-inferencia-local-e-producao.md).

## 11. O que foi validado neste tutorial

Para não vender o que não foi rodado:

- **Executado localmente (sem GPU):** `metricas.py`, `preparar_dataset.py` (validação, dedupe, split, distribuição por tipo), `comparar.py`, `gerar_sintetico.py` e o backend `ollama` de `avaliar.py`, estes dois últimos contra um servidor HTTP simulado que imita `/api/chat`, com dados fabricados só para o teste.
- **Compilado (`python -m py_compile`) mas não executado:** `treino_qlora.py`, `treino_unsloth.py`, `merge.py` e o backend `hf` de `avaliar.py`, que exigem GPU, modelo e versões específicas de TRL/PEFT.
- **Não executado:** conversão GGUF, quantização, Modelfile e Ollama reais. Os comandos seguem o capítulo [Fine-tuning](../06-fine-tuning.md); confira os nomes na documentação atual.
- Todos os números de VRAM, tempo e métricas "esperadas" são estimativas ou ilustrações.

## 12. Quando desistir e usar RAG ou prompt

Interrompa o fine-tuning, sem culpa, quando:

- O **baseline com few-shot** já bate o critério de sucesso: o prompt resolve e é mais barato de manter.
- O problema é **conhecimento** (nomes de módulos, regras internas que mudam): isso é caso de [RAG](../04-rag.md), não de treino. Fine-tuning ensina forma, não fatos atualizáveis.
- Você tem menos de ~100 exemplos bons e não consegue produzir mais: o ganho será instável.
- Os erros são de **julgamento** que nem um modelo grande acerta com o mesmo prompt: o dado é ambíguo; refine a tarefa.
- A tarefa muda toda semana: cada mudança exige retreino. Prompt e RAG mudam em minutos.
- Depois de duas rodadas de correção de dados as métricas não sobem: o teto está no modelo ou na tarefa.

Regra prática: prompt, depois few-shot, depois RAG se faltar contexto, e só então fine-tuning se faltar **comportamento** consistente.

## Resumo

- Tarefa escolhida: notas soltas para commit Conventional Commits, pela saída verificável por código.
- Critério de sucesso e conjunto de teste definidos antes de qualquer treino; teste intocável até o fim.
- Dataset: manual + sintético revisado, validado por regex, sem duplicatas e quase duplicatas, dividido em treino/val/teste.
- Baseline medido com o modelo base; QLoRA com TRL + PEFT (alternativa Unsloth) cabe em 8 GB para 1B a 3B.
- Avaliação antes x depois com o mesmo script; merge em 16 bits, GGUF Q4_K_M, Modelfile com o template correto.
- Se o prompt resolve ou o problema é conhecimento, não treine.

## Checklist de conclusão

- [ ] Tarefa, métricas e metas escritas antes do treino
- [ ] `dados/manual.jsonl` com pelo menos 40 exemplos escritos por você
- [ ] Sintéticos revisados à mão, e não só filtrados por regex
- [ ] `treino.jsonl`, `val.jsonl`, `teste.jsonl` gerados; distribuição de tipos verificada
- [ ] `baseline.json` gerado com o modelo base
- [ ] Adaptador treinado; `eval_loss` inspecionado quanto a overfitting
- [ ] `ajustado.json` comparado com o baseline; metas atingidas ou decisão registrada de desistir
- [ ] Modelo mesclado, GGUF Q4_K_M gerado e registrado no Ollama com o template correto
- [ ] `final-q4.json` sem queda relevante em relação ao ajustado
- [ ] Licença do modelo base conferida para o seu uso

## Próximos passos

- Ampliar o teste e acompanhar as métricas ao longo do tempo: [Avaliação e observabilidade](../05-avaliacao-e-observabilidade.md).
- Experimentar preference tuning (DPO) com pares bom/ruim de commits: veja a seção de preferências em [Fine-tuning](../06-fine-tuning.md).
- Servir o modelo para a equipe e dimensionar: [Inferência local e produção](../11-inferencia-local-e-producao.md).
- Combinar o modelo ajustado com contexto recuperado (histórico do repositório): [Assistente com RAG no n8n](07-n8n-assistente-com-rag.md).
