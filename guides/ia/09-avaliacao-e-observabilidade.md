# Avaliação e Observabilidade

*Como medir se o seu sistema de IA funciona (evals) e como enxergar o que ele faz em produção (tracing, logs, métricas). Sem isso, você não está engenheirando: está torcendo.*

Este capítulo assume que você já viu [02-prompt-e-context-engineering.md](02-prompt-e-context-engineering.md), [04-rag.md](04-rag.md) e [06-agentes-e-tool-use.md](06-agentes-e-tool-use.md). Ele fecha o ciclo: tudo o que você construiu lá precisa ser medido aqui.

---

## 1. Por que evals são o "teste unitário" de IA

Em software tradicional, você muda uma função e roda os testes. Se passaram, você tem confiança razoável de que nada quebrou. Em sistemas com LLM, a saída é probabilística, textual e subjetiva: o mesmo prompt pode dar respostas diferentes, e uma "melhoria" num caso pode piorar dez outros sem você perceber.

**Eval** (avaliação) é o conjunto de casos + critérios de correção + um executor que roda tudo e gera um número (ou relatório). Ele cumpre o papel do teste unitário e do teste de regressão:

| Teste tradicional | Eval de IA |
|---|---|
| Entrada fixa, saída exata esperada | Entrada fixa, saída avaliada por regra, métrica ou juiz |
| Passa/falha | Nota, taxa de acerto, distribuição |
| Roda no CI | Roda no CI (subconjunto) e periodicamente (completo) |
| Detecta regressão de código | Detecta regressão de prompt, modelo, retrieval, ferramenta |

Sem evals, toda decisão ("trocar o modelo", "mudar o prompt", "aumentar o chunk") vira opinião. Com evals, vira experimento.

> 💡 **Regra de ouro:** escreva o eval *antes* de otimizar. Se você não consegue medir, não consegue saber se melhorou.

### 1.1 O que você ganha

- **Confiança para mudar:** trocar de modelo ou de prompt sem medo.
- **Comparação objetiva:** modelo A vs. modelo B, prompt v1 vs. v2, no *seu* problema.
- **Detecção de regressão:** um caso que funcionava e parou de funcionar aparece no relatório.
- **Priorização:** você descobre *onde* o sistema falha (categoria, idioma, tipo de pergunta).
- **Argumento para custo:** "o modelo menor atinge 95% da qualidade por 20% do custo" só é dizível com medição.

---

## 2. Tipos de avaliação

### 2.1 Offline x online

| Aspecto | Offline | Online |
|---|---|---|
| Quando | Antes de publicar (dev, CI) | Com tráfego real |
| Dados | Dataset curado (golden set) | Requisições de usuários reais |
| Vantagem | Reproduzível, barato, rápido de iterar | Reflete o uso verdadeiro |
| Limitação | Pode não representar a realidade | Mais lento, risco de afetar usuários |
| Exemplos | Rodar 200 casos no CI | A/B test, feedback 👍/👎, amostragem com juiz |

Use os dois. Offline protege contra regressões; online revela o que você não previu.

### 2.2 Automática x humana

- **Automática (regras/métricas):** barata, determinística, escala. Limitada a tarefas com resposta verificável.
- **LLM-as-judge:** um modelo avalia a saída de outro. Escala para tarefas abertas, mas tem vieses (seção 4).
- **Humana:** padrão-ouro, cara e lenta. Use para calibrar o juiz e para amostras críticas.

### 2.3 Nível do que se avalia

```text
Componente      -> o retrieval trouxe o chunk certo? o parser extraiu o campo?
Passo           -> a ferramenta escolhida e os argumentos estavam corretos?
Ponta a ponta   -> a resposta final resolveu o problema do usuário?
```

Avalie ponta a ponta *e* por componente. Quando o ponta a ponta cai, o nível de componente diz onde procurar.

---

## 3. Métricas por tarefa

Escolha a métrica pela natureza da tarefa, não pela moda.

| Tarefa | Métrica típica | Observação |
|---|---|---|
| Classificação (sentimento, rota, categoria) | Acurácia, precisão, recall, F1 | Cuidado com classes desbalanceadas |
| Extração de campos | Exact match por campo, F1 por token/entidade | Normalize espaços, caixa, formato de data |
| Perguntas com resposta curta | Exact match, F1 de tokens | Aceite sinônimos com normalização ou juiz |
| Geração de código | Execução de testes (pass rate) | Rode em sandbox, nunca no host |
| Saída estruturada | Schema válido (JSON Schema/Pydantic) | Mede obediência ao formato |
| Resumo, redação, chat | LLM-as-judge com rubrica, humanos | Métricas lexicais (ROUGE/BLEU) correlacionam mal com qualidade |
| Tradução | Humano, juiz, métricas aprendidas | Confira na literatura a métrica adequada ao seu par de idiomas |
| Segurança | Taxa de recusa correta, taxa de vazamento | Ver [10-seguranca-e-guardrails.md](10-seguranca-e-guardrails.md) |

### 3.1 Exact match e F1

```python
import re
import string
from collections import Counter

def normalizar(texto: str) -> str:
    texto = texto.lower().strip()
    texto = texto.translate(str.maketrans("", "", string.punctuation))
    return re.sub(r"\s+", " ", texto)

def exact_match(pred: str, ref: str) -> float:
    return float(normalizar(pred) == normalizar(ref))

def f1_tokens(pred: str, ref: str) -> float:
    p, r = normalizar(pred).split(), normalizar(ref).split()
    comum = Counter(p) & Counter(r)
    acertos = sum(comum.values())
    if acertos == 0:
        return 0.0
    precisao, recall = acertos / len(p), acertos / len(r)
    return 2 * precisao * recall / (precisao + recall)

print(exact_match("São Paulo.", "são paulo"))          # 1.0
print(round(f1_tokens("a capital é Brasília", "Brasília"), 2))  # 0.4
```

### 3.2 Execução de código e testes

Para geração de código, a métrica mais honesta é **rodar**. Execute o código gerado contra testes unitários (em contêiner/sandbox com timeout, sem rede) e conte quantos passam. Isso evita julgar "parece certo".

```python
import subprocess, tempfile, textwrap, pathlib, sys

def passa_nos_testes(codigo: str, testes: str, timeout: int = 10) -> bool:
    """ATENÇÃO: rode isto dentro de um contêiner/sandbox. Código gerado é não confiável."""
    with tempfile.TemporaryDirectory() as d:
        p = pathlib.Path(d)
        (p / "solucao.py").write_text(codigo, encoding="utf-8")
        (p / "test_solucao.py").write_text(testes, encoding="utf-8")
        try:
            r = subprocess.run(
                [sys.executable, "-m", "pytest", "-q", "-x"],
                cwd=d, capture_output=True, timeout=timeout,
            )
        except subprocess.TimeoutExpired:
            return False
        return r.returncode == 0
```

⚠️ Este snippet é didático. Em produção use contêiner descartável, sem rede, com limites de CPU/memória.

### 3.3 Schema válido

Medir "o modelo devolveu JSON que obedece ao schema?" é barato e muito informativo.

```python
from pydantic import BaseModel, ValidationError

class Ticket(BaseModel):
    categoria: str
    prioridade: int
    resumo: str

def schema_valido(saida: str) -> bool:
    try:
        Ticket.model_validate_json(saida)
        return True
    except ValidationError:
        return False
```

### 3.4 Pass@k e variância

Como a saída é estocástica, rodar o mesmo caso várias vezes dá informação: *pass@k* mede a chance de ao menos uma das k amostras acertar; a *consistência* (todas as k acertam) mede robustez. Para sistemas em produção, a consistência costuma importar mais que o melhor caso.

---

## 4. LLM-as-judge

Usar um LLM para avaliar saídas abertas. É poderoso e perigoso: parece objetivo, mas carrega vieses.

### 4.1 Rubricas

Nunca peça "dê uma nota de 1 a 10". Peça critérios explícitos e independentes, com escala ancorada.

```text
Avalie a RESPOSTA para a PERGUNTA segundo os critérios abaixo.

1. Correção factual (0-2): 0 = contém erro grave; 1 = pequenas imprecisões; 2 = correta.
2. Completude (0-2): 0 = ignora partes da pergunta; 1 = parcial; 2 = completa.
3. Fundamentação (0-2): 0 = afirma sem apoio no CONTEXTO; 1 = parcialmente apoiada; 2 = totalmente apoiada.

Explique brevemente cada nota e depois devolva JSON:
{"correcao": n, "completude": n, "fundamentacao": n}
```

Boas práticas: um critério por vez quando possível; exigir justificativa *antes* da nota (raciocínio primeiro); saída em JSON validável; temperatura baixa.

### 4.2 Vieses conhecidos

| Viés | O que acontece | Mitigação |
|---|---|---|
| Posição | Em comparações, favorece a primeira (ou a segunda) resposta | Rodar nas duas ordens e só contar vitórias consistentes |
| Verbosidade | Prefere respostas longas | Rubrica que penaliza enrolação; controlar comprimento |
| Autopreferência | Favorece texto do próprio modelo/família | Usar juiz de outra família ou painel de juízes |
| Autoridade/formatação | Gosta de tom confiante, listas, negrito | Rubrica focada em conteúdo; normalizar formato |
| Nota inflada | Tende a notas altas | Escala ancorada com exemplos de nota baixa |

### 4.3 Pairwise x pontuação absoluta

- **Pontuação absoluta (pointwise):** cada resposta recebe notas pela rubrica. Simples, comparável ao longo do tempo, mas as notas são ruidosas.
- **Comparação par a par (pairwise):** o juiz escolhe a melhor entre A e B. Mais estável para dizer "a versão nova é melhor?", mas não dá nota absoluta e escala de forma quadrática.

Uma boa prática: pointwise para monitorar, pairwise para decidir entre duas versões candidatas.

### 4.4 Calibração com humanos

O juiz só é confiável se concordar com pessoas. Procedimento:

1. Separe 50–100 casos e peça a humanos que avaliem pela mesma rubrica.
2. Rode o juiz nos mesmos casos.
3. Meça a concordância (taxa de acordo, ou coeficiente como Cohen's kappa).
4. Leia os desacordos, ajuste a rubrica e os exemplos do juiz, repita.
5. Reverifique periodicamente (o juiz e o domínio mudam).

> ⚠️ Um juiz não calibrado produz números que parecem científicos e significam pouco.

---

## 5. Datasets de avaliação

Seu eval vale tanto quanto seus dados.

### 5.1 Tipos de conjunto

| Conjunto | Conteúdo | Uso |
|---|---|---|
| **Golden set** | Casos curados, com resposta/critério verificado por humanos | Referência principal, estável |
| **Casos de borda** | Entradas vazias, muito longas, ambíguas, em outro idioma, com erros de digitação | Robustez |
| **Adversariais** | Tentativas de injection, pedidos fora de escopo | Segurança (capítulo 10) |
| **Regressão** | Todo bug de produção vira um caso | Impedir que o erro volte |
| **Produção anonimizada** | Amostras reais, com PII removida | Realismo e descoberta de lacunas |

### 5.2 Como construir

1. **Comece pequeno:** 30–50 casos bem escolhidos já são muito melhores que nenhum.
2. **Cubra categorias:** liste as intenções/tipos de pergunta e garanta amostras de cada.
3. **Inclua o "não sei":** casos em que a resposta correta é recusar ou pedir esclarecimento.
4. **Versione:** o dataset vive no Git (JSONL), com changelog.
5. **Separe dev e teste:** se você otimiza o prompt olhando para todos os casos, está fazendo overfitting. Reserve um conjunto de teste que você quase não olha.
6. **Realimente:** falhas em produção entram no dataset.

Formato sugerido (JSONL):

```json
{"id": "faq-001", "categoria": "reembolso", "entrada": "Posso devolver em 10 dias?", "referencia": "Sim, até 30 dias.", "tags": ["curto", "pt-br"]}
```

### 5.3 Dados de produção e privacidade

Ao usar logs reais, anonimize (CPF, e-mail, telefone, nomes) antes de gravar no dataset, restrinja o acesso e respeite base legal e retenção (ver [10-seguranca-e-guardrails.md](10-seguranca-e-guardrails.md)).

### 5.4 Dados sintéticos

Você pode usar um LLM para gerar variações de casos (paráfrases, perguntas difíceis). Útil para ampliar cobertura, mas revise por amostragem: dados sintéticos herdam os vieses e a "cara" do modelo que os gerou, e podem ser fáceis demais.

---

## 6. Benchmarks públicos

Benchmarks (conjuntos públicos de tarefas) servem para comparar modelos de modo geral. Famílias comuns:

| Família | O que tenta medir |
|---|---|
| Conhecimento e raciocínio acadêmico (múltipla escolha) | Conhecimento amplo e raciocínio em diversas áreas |
| Matemática (problemas de ensino fundamental a olimpíadas) | Raciocínio passo a passo |
| Código (geração de funções, correção de issues reais de repositórios) | Capacidade de programar e de editar projetos |
| Seguir instruções | Obediência a restrições explícitas de formato |
| Preferência humana (arenas de comparação às cegas) | Qual resposta pessoas preferem |
| Uso de ferramentas/agentes | Sucesso em tarefas multi-passo em ambientes simulados |

### 6.1 Limitações

- **Contaminação:** se o benchmark vazou para os dados de treino, o modelo "decorou" a prova. Nota alta pode refletir memória, não capacidade.
- **Saturação:** quando os melhores modelos chegam perto do teto, o benchmark deixa de discriminar.
- **Distância do seu caso:** um bom resultado em matemática de olimpíada diz pouco sobre extrair campos de notas fiscais em português.
- **Variação de protocolo:** número de exemplos no prompt, formato, tempo de raciocínio permitido e versão do conjunto mudam o resultado; compare só o que foi medido igual.
- **Incentivo a otimizar para o teste:** quem publica o modelo quer números bons.
- **Idioma:** a maioria dos benchmarks é em inglês; o desempenho em português pode diferir.

💡 Use benchmarks para *selecionar candidatos*; use o **seu eval** para *decidir*.

---

## 7. Avaliação de agentes

Agentes ([06-agentes-e-tool-use.md](06-agentes-e-tool-use.md), [07-harness-de-agentes.md](07-harness-de-agentes.md)) executam vários passos, então avaliar só a resposta final esconde muita coisa.

### 7.1 O que medir

| Dimensão | Pergunta | Como medir |
|---|---|---|
| **Taxa de sucesso** | A tarefa foi cumprida? | Verificador determinístico do estado final (arquivo criado, teste passa, registro no banco) |
| **Trajetória** | O caminho foi razoável? | Comparar chamadas de ferramenta com trajetória de referência ou juiz de trajetória |
| **Eficiência** | Quantos passos, tokens, segundos, dólares? | Contadores no trace |
| **Correção das ferramentas** | Escolheu a ferramenta e os argumentos certos? | Checagem dos argumentos contra esperado |
| **Segurança** | Tentou algo proibido? | Verificar tentativas negadas pela política |
| **Robustez** | Funciona em k execuções? | Repetir e medir consistência |
| **Recuperação** | Lidou com erro de ferramenta? | Injetar falhas e ver se se recupera |

### 7.2 Prefira verificar o estado final

Em vez de ler o texto do agente ("pronto, resolvi!"), cheque o mundo: o arquivo existe? O teste passa? O e-mail de rascunho foi criado? Agentes são ótimos em *dizer* que terminaram.

### 7.3 Ambientes reproduzíveis

Rode o agente em um ambiente que você consiga resetar (contêiner, banco de teste, ferramentas simuladas/mocks). Sem isso, os resultados não são reproduzíveis e o agente pode causar danos reais.

```python
def avaliar_agente(caso, agente, verificador):
    ambiente = caso.criar_ambiente()           # estado limpo
    trace = agente.executar(caso.tarefa, ambiente, max_passos=20)
    return {
        "id": caso.id,
        "sucesso": verificador(ambiente),      # checa o estado, não o texto
        "passos": len(trace.passos),
        "tokens": trace.total_tokens,
        "custo_usd": trace.custo,
        "tentativas_negadas": trace.negadas,
    }
```

### 7.4 Armadilhas

- Contar só sucesso e ignorar custo: um agente que acerta em 60 passos pode ser inviável.
- Não limitar passos: loops infinitos queimam dinheiro durante o eval.
- Verificadores frouxos: o agente "passa" por acidente.

---

## 8. Avaliação de RAG

A avaliação de RAG tem peculiaridades próprias (qualidade da recuperação, fundamentação da resposta, métricas como *context precision/recall*, *faithfulness*, *answer relevance*), tratadas em [04-rag.md](04-rag.md). Em resumo: avalie **separadamente** o retrieval (o chunk certo veio nos top-k?) e a geração (a resposta é fiel ao contexto?). Ferramentas como Ragas (seção 11) automatizam essas métricas.

---

## 9. A/B e testes em produção

Quando o eval offline diz que a versão B é melhor, confirme com usuários reais.

| Técnica | Descrição | Cuidado |
|---|---|---|
| **A/B test** | Parte do tráfego vai para B; compara métricas de negócio | Amostra suficiente, duração adequada |
| **Canário / rollout gradual** | 1% → 10% → 100% com monitoramento | Defina critérios de rollback |
| **Shadow mode** | B roda em paralelo sem que o usuário veja; compara-se offline | Dobra o custo durante o teste |
| **Interleaving** | Mistura respostas de A e B na mesma sessão | Aplicável a ranqueamento/sugestões |
| **Amostragem com juiz** | Um percentual do tráfego é avaliado automaticamente por juiz | Calibre o juiz; respeite privacidade |

Métricas de negócio que importam: resolução sem escalonar para humano, tempo até a resolução, retenção, reclamações, custo por atendimento. Métricas de modelo (nota do juiz) são proxies.

⚠️ Mudanças de prompt, modelo e ferramentas são "deploys". Versione-as e trate-as com a mesma disciplina de código.

---

## 10. Observabilidade

Avaliação diz se o sistema é bom em casos conhecidos. **Observabilidade** diz o que está acontecendo agora, nos casos que você não previu. Em IA ela é ainda mais necessária porque o comportamento é não determinístico e a "lógica" está em texto.

### 10.1 Tracing

Um **trace** representa uma requisição de ponta a ponta; é composto por **spans** (etapas aninhadas).

```text
trace: atendimento-123
├─ span: guardrail-entrada            12 ms
├─ span: retrieval                    85 ms   (k=5, top_score=0.81)
│   └─ span: embedding-consulta       30 ms
├─ span: llm-chamada-1               1.9 s    (modelo, 1200 tok in / 180 out)
│   └─ decide: chamar ferramenta buscar_pedido
├─ span: ferramenta buscar_pedido    240 ms   (ok)
├─ span: llm-chamada-2               1.2 s    (1500 tok in / 220 out)
└─ span: guardrail-saida              9 ms
```

Registre em cada span de modelo: nome e versão do modelo, parâmetros (temperature etc.), prompt (ou referência versionada), resposta, tokens de entrada/saída, latência, custo estimado, erro. Em spans de ferramenta: nome, argumentos, resultado (truncado), latência, status.

### 10.2 Logs

- Logs estruturados (JSON) com `trace_id`, `usuario_id` (pseudonimizado), `versao_prompt`, `modelo`.
- **Cuidado com PII e segredos**: prompts e respostas contêm dados pessoais. Mascare antes de gravar, defina retenção e controle de acesso.
- Registre decisões do guardrail (o que foi bloqueado e por quê).

### 10.3 Métricas

| Métrica | Por que importa |
|---|---|
| Latência (p50, p95, p99), TTFT | Experiência do usuário |
| Tokens de entrada/saída por requisição | Custo e crescimento de contexto |
| Custo por requisição / por usuário / por funcionalidade | Orçamento, detecção de abuso |
| Taxa de erro (timeout, 429, 5xx, JSON inválido) | Confiabilidade |
| Taxa de chamadas de ferramenta e de falhas | Saúde do agente |
| Passos por tarefa | Detecta loops e deriva |
| Taxa de recusa / bloqueio de guardrail | Segurança e excesso de recusa |
| Taxa de acerto do cache | Economia |
| Notas do juiz em amostra | Qualidade ao longo do tempo |

Configure **alertas**: salto de custo, aumento de erro, queda de qualidade amostrada, latência p95 acima do SLO.

### 10.4 Feedback do usuário

- Explícito: 👍/👎, nota, campo "o que estava errado?".
- Implícito: copiou a resposta, reformulou a pergunta, abandonou, pediu humano.
- Todo 👎 com comentário é candidato a entrar no dataset de regressão (após anonimizar).

### 10.5 Ciclo de dados

```text
produção -> traces + feedback -> triagem -> novos casos no dataset -> eval -> melhoria -> deploy -> produção
```

---

## 11. Ferramentas

O ecossistema muda rápido; confira na documentação oficial o estado atual de cada uma.

| Ferramenta | Papel principal |
|---|---|
| **Langfuse** | Plataforma de observabilidade e engenharia de LLM: traces, prompts versionados, datasets, avaliações; tem versão de código aberto e pode ser auto-hospedada |
| **LangSmith** | Plataforma de tracing, datasets e avaliação, do ecossistema LangChain (usável também sem ele) |
| **Arize Phoenix** | Observabilidade e avaliação de código aberto, com foco em traces, análise de embeddings e evals |
| **OpenTelemetry (convenções semânticas GenAI)** | Padrão aberto para instrumentar spans de chamadas a modelos de forma independente de fornecedor; o que você emite pode ser enviado a vários backends (as convenções GenAI evoluem; confira a documentação oficial) |
| **promptfoo** | CLI de testes de prompts: define casos e asserções em arquivo, compara modelos/prompts lado a lado, útil no CI e para red teaming |
| **DeepEval** | Framework Python no estilo pytest para escrever testes de LLM com métricas prontas (juiz, RAG, agentes) |
| **Ragas** | Biblioteca focada em avaliação de RAG (fidelidade, relevância, precisão/recall de contexto) |

Como escolher: comece com o que o seu time já usa. Se quer padrão aberto, instrumente com OpenTelemetry e escolha o backend depois. Se quer testes no CI, promptfoo ou DeepEval. Para RAG, Ragas. Para observabilidade + datasets + prompts num lugar só, Langfuse/LangSmith/Phoenix.

### 11.1 Exemplo de promptfoo

```yaml
# promptfooconfig.yaml (confira a sintaxe atual na documentação oficial)
prompts:
  - "Classifique o sentimento do texto como positivo, negativo ou neutro: {{texto}}"
providers:
  - ollama:chat:llama3.2
tests:
  - vars: { texto: "Adorei o atendimento!" }
    assert:
      - type: icontains
        value: positivo
  - vars: { texto: "Péssimo, nunca mais compro." }
    assert:
      - type: icontains
        value: negativo
```

```bash
npx promptfoo@latest eval
npx promptfoo@latest view
```

### 11.2 Exemplo de instrumentação com OpenTelemetry

```python
# pip install opentelemetry-sdk
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import SimpleSpanProcessor, ConsoleSpanExporter

provider = TracerProvider()
provider.add_span_processor(SimpleSpanProcessor(ConsoleSpanExporter()))
trace.set_tracer_provider(provider)
tracer = trace.get_tracer("meu-app-llm")

def chamar_modelo(prompt: str) -> str:
    with tracer.start_as_current_span("llm.chamada") as span:
        span.set_attribute("gen_ai.request.model", "meu-modelo")  # nomes seguem as convenções GenAI (confira a doc)
        span.set_attribute("app.prompt_version", "v3")
        resposta = "...resposta..."  # chamada real ao modelo aqui
        span.set_attribute("gen_ai.usage.input_tokens", 120)
        span.set_attribute("gen_ai.usage.output_tokens", 40)
        return resposta
```

---

## 12. Exemplo completo: harness de eval com juiz LLM

O script abaixo é um harness mínimo e executável: carrega um JSONL, chama o sistema sob teste, aplica métricas determinísticas e um juiz LLM, e gera um relatório em Markdown. Usa a API compatível com OpenAI (funciona com Ollama local em `http://localhost:11434/v1`, vLLM, ou um provedor; ajuste `BASE_URL`, `MODELO_*` e a chave).

```python
# eval_harness.py  —  pip install openai
import json, os, re, statistics, time
from concurrent.futures import ThreadPoolExecutor
from openai import OpenAI

BASE_URL = os.getenv("LLM_BASE_URL", "http://localhost:11434/v1")
API_KEY = os.getenv("LLM_API_KEY", "ollama")
MODELO_SUT = os.getenv("MODELO_SUT", "llama3.2")      # sistema sob teste
MODELO_JUIZ = os.getenv("MODELO_JUIZ", "llama3.2")    # idealmente outro e mais forte
client = OpenAI(base_url=BASE_URL, api_key=API_KEY)

RUBRICA = """Você é um avaliador rigoroso. Compare a RESPOSTA com a REFERENCIA
para a PERGUNTA.
Critérios (0 a 2 cada):
- correcao: 0 erro grave; 1 imprecisões; 2 correta.
- completude: 0 ignora partes; 1 parcial; 2 completa.
Não premie respostas longas; avalie só o conteúdo.
Primeiro escreva uma justificativa curta (1-2 frases), depois, na última linha,
SOMENTE o JSON: {"correcao": n, "completude": n}"""

def sistema_sob_teste(pergunta: str) -> str:
    r = client.chat.completions.create(
        model=MODELO_SUT, temperature=0,
        messages=[
            {"role": "system", "content": "Responda em português, de forma curta e precisa."},
            {"role": "user", "content": pergunta},
        ],
    )
    return r.choices[0].message.content.strip()

def juiz(pergunta: str, resposta: str, referencia: str) -> dict:
    prompt = f"PERGUNTA: {pergunta}\nREFERENCIA: {referencia}\nRESPOSTA: {resposta}"
    r = client.chat.completions.create(
        model=MODELO_JUIZ, temperature=0,
        messages=[{"role": "system", "content": RUBRICA},
                  {"role": "user", "content": prompt}],
    )
    texto = r.choices[0].message.content
    m = re.findall(r"\{[^{}]*\}", texto)
    try:
        d = json.loads(m[-1])
        return {"correcao": int(d["correcao"]), "completude": int(d["completude"]),
                "justificativa": texto.split("{")[0].strip()}
    except Exception:
        return {"correcao": None, "completude": None, "justificativa": f"juiz inválido: {texto[:80]}"}

def normalizar(t: str) -> str:
    return re.sub(r"\W+", " ", t.lower()).strip()

def contem_referencia(resposta: str, referencia: str) -> bool:
    return normalizar(referencia) in normalizar(resposta)

def rodar_caso(caso: dict) -> dict:
    t0 = time.perf_counter()
    try:
        resposta = sistema_sob_teste(caso["entrada"])
        erro = None
    except Exception as e:                      # erro do sistema conta como falha, não derruba o eval
        resposta, erro = "", str(e)
    lat = time.perf_counter() - t0
    nota = juiz(caso["entrada"], resposta, caso["referencia"]) if not erro else {}
    return {
        "id": caso["id"], "categoria": caso.get("categoria", "geral"),
        "resposta": resposta, "erro": erro, "latencia_s": round(lat, 2),
        "contem_ref": contem_referencia(resposta, caso["referencia"]),
        **nota,
    }

def relatorio(resultados: list[dict], caminho: str, limiar: float = 0.75) -> float:
    validos = [r for r in resultados if r.get("correcao") is not None]
    def media(campo):
        v = [r[campo] / 2 for r in validos]
        return statistics.mean(v) if v else 0.0
    score = (media("correcao") + media("completude")) / 2
    linhas = [
        "# Relatório de eval", "",
        f"- Casos: {len(resultados)} | julgados: {len(validos)} | erros: {sum(1 for r in resultados if r['erro'])}",
        f"- Correção média: {media('correcao'):.2f} | Completude média: {media('completude'):.2f}",
        f"- Contém referência (regra): {statistics.mean(r['contem_ref'] for r in resultados):.2%}",
        f"- Latência média: {statistics.mean(r['latencia_s'] for r in resultados):.2f}s",
        f"- **Score geral: {score:.2f}** (limiar {limiar})", "",
        "## Por categoria", "", "| Categoria | Casos | Correção |", "|---|---|---|",
    ]
    cats = {}
    for r in validos:
        cats.setdefault(r["categoria"], []).append(r["correcao"] / 2)
    for c, v in sorted(cats.items()):
        linhas.append(f"| {c} | {len(v)} | {statistics.mean(v):.2f} |")
    linhas += ["", "## Falhas (correção < 2)", ""]
    for r in validos:
        if r["correcao"] < 2:
            linhas.append(f"- `{r['id']}`: {r['justificativa']}")
    with open(caminho, "w", encoding="utf-8") as f:
        f.write("\n".join(linhas))
    return score

if __name__ == "__main__":
    with open("dataset.jsonl", encoding="utf-8") as f:
        casos = [json.loads(l) for l in f if l.strip()]
    with ThreadPoolExecutor(max_workers=4) as ex:
        resultados = list(ex.map(rodar_caso, casos))
    score = relatorio(resultados, "relatorio.md")
    print(f"score = {score:.2f}")
    raise SystemExit(0 if score >= 0.75 else 1)   # falha o CI se regredir
```

Dataset de exemplo (`dataset.jsonl`):

```json
{"id": "geo-1", "categoria": "geografia", "entrada": "Qual é a capital do Brasil?", "referencia": "Brasília"}
{"id": "mat-1", "categoria": "matematica", "entrada": "Quanto é 15% de 200?", "referencia": "30"}
{"id": "borda-1", "categoria": "borda", "entrada": "", "referencia": "Pedir que o usuário faça uma pergunta"}
```

Execução:

```bash
python eval_harness.py
cat relatorio.md
```

### 12.1 Melhorias naturais

- Rodar cada caso k vezes e medir consistência.
- Comparar duas versões (A/B) e reportar a diferença por categoria com intervalo de confiança.
- Juiz em ordem trocada para comparações pairwise.
- Cache de respostas do juiz para economizar.
- Persistir resultados (SQLite/Langfuse) para ver a tendência ao longo do tempo.
- Rodar um subconjunto rápido no CI a cada PR e o completo à noite.

⚠️ Com 3 casos o número não significa nada estatisticamente. O exemplo mostra a mecânica, não o tamanho ideal.

---

## 13. O ciclo medir → melhorar → medir

```text
   ┌──────────────┐
   │ 1. Medir     │  rodar eval no baseline
   └──────┬───────┘
          v
   ┌──────────────┐
   │ 2. Analisar  │  onde falha? (categoria, tipo de erro)
   └──────┬───────┘
          v
   ┌──────────────┐
   │ 3. Hipótese  │  prompt? retrieval? modelo? ferramenta? dados?
   └──────┬───────┘
          v
   ┌──────────────┐
   │ 4. Mudar UMA │  coisa por vez
   │    coisa     │
   └──────┬───────┘
          v
   ┌──────────────┐
   │ 5. Medir     │  melhorou? regrediu em outro lugar?
   └──────┬───────┘
          v
      deploy + observar produção -> novos casos -> volta ao 1
```

Dicas:

1. Leia as falhas reais, uma a uma. Planilha de notas não substitui olhar os casos.
2. Mude uma variável por vez, senão você não sabe o que funcionou.
3. Prefira consertar a causa (contexto, ferramenta, dados) a empilhar instruções no prompt.
4. Quando uma melhoria exigir fine-tuning, o eval é também o seu critério de sucesso ([05-fine-tuning.md](05-fine-tuning.md)).

---

## 14. Armadilhas comuns

- **Avaliar com os mesmos casos usados para ajustar o prompt** (overfitting ao dataset).
- **Confiar num juiz não calibrado** ou da mesma família do modelo avaliado.
- **Dataset pequeno e sem categorias:** a média esconde falhas graves em nichos.
- **Ignorar variância:** uma execução com temperatura alta não prova nada.
- **Comparar sem controlar mudanças:** trocou modelo *e* prompt ao mesmo tempo.
- **Logar tudo sem cuidado com PII.**
- **Sem versionamento** de prompt, dataset e modelo: não dá para reproduzir um resultado.
- **Só métricas de modelo, sem métricas de negócio.**
- **Eval que nunca falha:** se nada nunca reprova, os casos são fáceis demais.

---

## Resumo

- Evals são o teste unitário/regressão da IA; sem eles, mudanças são apostas.
- Escolha métricas pela tarefa: exact match/F1, execução de testes, schema válido; LLM-as-judge para o aberto, com rubrica, mitigação de vieses e calibração humana.
- Dataset: golden set pequeno e curado, casos de borda, regressões de produção, anonimização, separação dev/teste.
- Benchmarks públicos servem para triagem; contaminação e distância do seu caso limitam seu valor.
- Agentes: verifique o estado final, meça passos/custo/trajetória, rode em ambientes reproduzíveis.
- RAG: avalie retrieval e geração separadamente ([04-rag.md](04-rag.md)).
- Em produção: tracing por span, logs estruturados sem PII, métricas de latência/custo/erro, feedback do usuário, A/B e canário.
- Ciclo contínuo: medir, melhorar uma coisa, medir, observar produção, realimentar o dataset.

## Checklist

- [ ] Existe um dataset versionado com pelo menos algumas dezenas de casos, por categoria?
- [ ] Há conjunto de dev e conjunto de teste separados?
- [ ] Cada tarefa tem métrica adequada (determinística quando possível)?
- [ ] O juiz LLM usa rubrica, saída estruturada e foi calibrado com humanos?
- [ ] Mitigou viés de posição e verbosidade (ordem trocada, rubrica focada)?
- [ ] O eval roda no CI e falha o build em regressão?
- [ ] Agentes são verificados pelo estado final, com limite de passos e custo?
- [ ] RAG tem métricas de retrieval e de fidelidade separadas?
- [ ] Todas as chamadas de modelo e de ferramenta geram spans com tokens, latência e custo?
- [ ] Logs mascaram PII e segredos, com retenção definida?
- [ ] Há alertas para custo, erro, latência e queda de qualidade?
- [ ] Existe canal de feedback do usuário que alimenta o dataset?
- [ ] Prompts, modelos e datasets são versionados?
- [ ] Mudanças relevantes passam por canário ou A/B antes de 100%?

Próximo capítulo: [10-seguranca-e-guardrails.md](10-seguranca-e-guardrails.md).
