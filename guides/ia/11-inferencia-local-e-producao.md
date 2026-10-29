# Inferência Local e Produção

*Como rodar modelos de linguagem por API, em servidor próprio ou no seu computador: quantização, conta de memória, motores de inferência, latência, custo e o que fazer antes de ir para produção.*

Este capítulo conversa com [01-fundamentos-llm.md](01-fundamentos-llm.md) (tokens, contexto), [03-embeddings-e-busca-vetorial.md](03-embeddings-e-busca-vetorial.md) e [10-seguranca-e-guardrails.md](10-seguranca-e-guardrails.md). Para uma prática guiada com Ollama e n8n, veja também [00-pratica-ollama-dolphin3-n8n.md](00-pratica-ollama-dolphin3-n8n.md).

---

## 1. Três formas de rodar um modelo

| Aspecto | API gerenciada | Auto-hospedado (servidor/nuvem sua) | Local (sua máquina) |
|---|---|---|---|
| Quem opera | O provedor | Você | Você |
| Qualidade máxima | Normalmente os modelos mais capazes | Modelos abertos (qualidade variável, evoluindo rápido) | Modelos abertos pequenos/médios |
| Custo | Por token (variável) | Fixo (GPU) + operação | Hardware que você já tem |
| Privacidade | Dados saem da sua rede (contrato/região) | Dados ficam na sua infra | Dados ficam na máquina |
| Latência | Boa, depende da rede e da carga | Controlável | Depende do hardware |
| Escala | Elástica (limites de taxa) | Você dimensiona | Uma máquina |
| Esforço | Baixo | Alto (GPU, drivers, monitoramento) | Baixo a médio |
| Offline | Não | Possível | Sim |

### 1.1 Quando escolher cada uma

- **API gerenciada:** começo de produto, picos de tráfego, necessidade de qualidade máxima, equipe pequena. Quase sempre o melhor ponto de partida.
- **Auto-hospedado:** volume alto e estável (o custo fixo compensa), exigências de privacidade/residência, necessidade de personalizar (fine-tuning, LoRA), controle de latência.
- **Local:** desenvolvimento, protótipos, dados sensíveis, uso pessoal/offline, aprendizado, automações internas (ex.: n8n com Ollama).

> 💡 Comece por API, meça (capítulo [05-avaliacao-e-observabilidade.md](05-avaliacao-e-observabilidade.md)) e só migre quando houver um motivo mensurável: custo, privacidade ou controle. Muitos sistemas acabam **híbridos**: modelo local para tarefas simples/sensíveis e API para as difíceis.

---

## 2. Precisão numérica e quantização

Um modelo é um conjunto enorme de números (pesos). Quantização é guardar esses números com menos bits, trocando um pouco de qualidade por muito menos memória e, frequentemente, mais velocidade.

| Formato | Bytes por parâmetro (aprox.) | Observação |
|---|---|---|
| FP32 | 4 | Treino/pesquisa; raro em inferência |
| FP16 / BF16 | 2 | Padrão "sem perdas relevantes" para inferência em GPU; BF16 tem faixa dinâmica maior |
| INT8 / FP8 | 1 | Perda geralmente pequena; FP8 depende de suporte de hardware |
| 4-bit (INT4, Q4) | ~0,5 a 0,6 | Ótimo custo-benefício; a perda costuma ser perceptível só em tarefas exigentes |
| 3-bit, 2-bit | ~0,3 a 0,4 | Perda crescente; use só se for o único jeito de caber |

### 2.1 Formatos e métodos populares

| Nome | O que é | Onde se usa |
|---|---|---|
| **GGUF** | Formato de arquivo do ecossistema llama.cpp: um arquivo único com pesos quantizados + metadados + tokenizador | llama.cpp, Ollama, LM Studio |
| **Q4_K_M, Q5_K_M, Q6_K, Q8_0...** | Variantes de quantização dentro do GGUF. O número indica bits aproximados; "K" indica o esquema em blocos ("k-quants"); S/M/L (small/medium/large) indica quanto de precisão extra se mantém em camadas sensíveis | GGUF |
| **AWQ** | Quantização (geralmente 4-bit) que preserva os pesos mais importantes observando as ativações | GPUs, vLLM e outros |
| **GPTQ** | Quantização pós-treino por camada (geralmente 4-bit), baseada em minimização de erro | GPUs, vários motores |
| **bitsandbytes (NF4)** | Quantização 4/8-bit usada sobretudo para carregar modelos em fine-tuning (QLoRA); ver [06-fine-tuning.md](06-fine-tuning.md) | Treino e inferência em Python |
| **safetensors** | Formato seguro de pesos (sem execução de código ao carregar) | Hugging Face, vLLM, TGI |

Regra prática para GGUF: **Q4_K_M** é o ponto de partida mais comum (bom equilíbrio); **Q5_K_M** e **Q6_K** perdem menos qualidade e ocupam mais; **Q8_0** é quase indistinguível do original e ocupa cerca de metade do FP16. Confira os nomes e tamanhos exatos de cada modelo na página dele.

### 2.2 Perda de qualidade: quando importa

- Modelos **maiores** toleram quantização melhor que modelos pequenos (um 70B em 4-bit costuma ser melhor que um 8B em 16-bit; um 3B em 4-bit sofre mais).
- Tarefas simples (resumo, classificação, chat) sofrem pouco. Tarefas de **raciocínio longo, matemática, código preciso, tool calling/JSON estrito e idiomas menos representados** sentem mais.
- Contextos muito longos acumulam erro de forma mais visível.
- **Meça no seu eval**: compare Q4 vs Q8 no *seu* dataset antes de decidir.
- A quantização do **KV cache** (seção 3) é outra decisão, separada da dos pesos.

---

## 3. A conta de memória (VRAM/RAM)

Para rodar, o modelo precisa caber na memória onde a computação acontece (VRAM da GPU, RAM unificada do Apple Silicon ou RAM do sistema).

```text
memória ≈ pesos + KV cache + ativações/overhead
```

### 3.1 Pesos: regra de bolso

```text
pesos (GB) ≈ parâmetros (em bilhões) × bytes por parâmetro
```

| Modelo | FP16 (2 B) | 8-bit (~1 B) | 4-bit (~0,55 B) |
|---|---|---|---|
| 3B | ~6 GB | ~3 GB | ~1,7 GB |
| 7-8B | ~14-16 GB | ~7-8 GB | ~4-5 GB |
| 14B | ~28 GB | ~14 GB | ~8 GB |
| 32B | ~64 GB | ~32 GB | ~18 GB |
| 70B | ~140 GB | ~70 GB | ~40 GB |

São ordens de grandeza; o tamanho real do arquivo aparece na página do modelo. Soma-se ainda o resto da conta.

### 3.2 KV cache

Durante a geração, o modelo guarda chaves e valores (K e V) de cada token já processado, para não recalculá-los. Esse **KV cache** cresce com o contexto e com o número de requisições simultâneas.

```text
KV cache (bytes) ≈ 2 × camadas × cabeças_KV × dim_cabeça × bytes_por_elemento × tokens × sequências
```

(o "2" são K e V; modelos com GQA/MQA têm menos cabeças KV, o que reduz muito o cache). Os valores de camadas/cabeças estão na configuração do modelo (`config.json`).

Calculadora em Python:

```python
def kv_cache_gb(camadas, cabecas_kv, dim_cabeca, tokens, sequencias=1, bytes_elem=2):
    total = 2 * camadas * cabecas_kv * dim_cabeca * bytes_elem * tokens * sequencias
    return total / 1024**3

def pesos_gb(params_bilhoes, bytes_por_param):
    return params_bilhoes * bytes_por_param   # 1e9 params * bytes / 1e9 = GB

# Exemplo hipotético de um modelo ~8B: 32 camadas, 8 cabeças KV, dim 128
print(f"pesos 4-bit : {pesos_gb(8, 0.55):.1f} GB")
print(f"KV 8k tokens: {kv_cache_gb(32, 8, 128, 8_000):.2f} GB")
print(f"KV 8k x 16 sequências: {kv_cache_gb(32, 8, 128, 8_000, 16):.1f} GB")
```

Lições: (a) com contexto longo ou muitos usuários simultâneos, o KV cache pode rivalizar com os pesos; (b) reduzir o contexto máximo ou quantizar o KV cache libera memória; (c) servir muitos usuários exige planejar memória por sequência.

### 3.3 Overhead

Ativações temporárias, buffers do motor, fragmentação e o próprio sistema. Reserve uma margem (algo como 10-20%, confira a recomendação do motor) e não planeje usar 100% da VRAM.

### 3.4 Offload

Quando o modelo não cabe inteiro na GPU, motores como o llama.cpp permitem **offload parcial**: parte das camadas na GPU, o resto na RAM/CPU. Funciona, porém a velocidade cai bastante porque a CPU e o barramento viram gargalo. Útil para "fazer caber", não para alta performance.

---

## 4. Hardware: CPU, GPU e Apple Silicon

Gerar tokens é, na maior parte do tempo, limitado pela **largura de banda de memória** (cada token exige ler os pesos), enquanto o processamento do prompt (prefill) é limitado por **computação**.

| Hardware | Pontos fortes | Pontos fracos |
|---|---|---|
| **CPU** | Qualquer máquina, muita RAM barata | Lento; bom para modelos pequenos/quantizados e uso pessoal |
| **GPU NVIDIA** | Melhor suporte (CUDA), alto throughput, todos os motores | VRAM limitada e cara; modelo precisa caber |
| **GPU AMD** | Suporte crescente (ROCm/Vulkan) | Compatibilidade varia por motor e placa (confira a documentação) |
| **Apple Silicon (M1-M4...)** | Memória unificada grande, boa largura de banda, silencioso; ótimo para rodar modelos médios localmente | Menor throughput que GPUs de datacenter; menos opções de motor (llama.cpp/Ollama/MLX) |
| **Datacenter (H100, A100, L4...)** | Throughput e memória altos, servem muitos usuários | Custo elevado (alugue por hora) |

Orientações:

- 8 GB de VRAM: modelos 7-8B em 4-bit com contexto moderado.
- 16-24 GB: modelos 14B em 4-bit com conforto; 7-8B em 8-bit/16-bit.
- 48 GB ou mais (ou 64+ GB de memória unificada): modelos de 30B+ em 4-bit; 70B exige multi-GPU ou bastante memória unificada.
- Sem GPU: CPU com RAM suficiente roda modelos pequenos; espere poucos tokens por segundo.

(Valores aproximados; sempre faça a conta da seção 3.)

---

## 5. Motores de inferência

| Motor | Para que serve | Quando usar |
|---|---|---|
| **llama.cpp** | Motor em C/C++ com GGUF, roda em CPU/GPU/Apple Silicon, servidor HTTP compatível com OpenAI embutido | Máxima flexibilidade local, controle fino, hardware modesto |
| **Ollama** | Empacota llama.cpp com gestão de modelos (`pull`, `run`), API REST e Modelfile | Desenvolvimento local, automações, simplicidade |
| **LM Studio** | Aplicativo desktop com interface gráfica, catálogo de modelos e servidor local compatível com OpenAI | Quem prefere interface gráfica; experimentação |
| **vLLM** | Servidor de alto throughput para GPU: batching contínuo, PagedAttention, prefix caching, API compatível com OpenAI | Produção com muitos usuários simultâneos |
| **TGI (Text Generation Inference)** | Servidor da Hugging Face para modelos do Hub, com batching e streaming | Stack já baseada em Hugging Face (confira o estado de manutenção na documentação) |
| **SGLang** | Servidor/engine de alta performance com foco em prefix caching e programas de geração estruturada | Cargas com muito prefixo compartilhado, agentes, saída estruturada |
| **TensorRT-LLM** | Biblioteca NVIDIA otimizada para GPUs NVIDIA (compilação de engines) | Máximo desempenho em NVIDIA, com disposição para complexidade operacional |
| **MLX** | Framework da Apple para Apple Silicon | Rodar/ajustar modelos em Mac |

Regra de decisão simples:

```text
Seu notebook/PC, 1 usuário          -> Ollama ou LM Studio (ou llama.cpp direto)
Servidor com GPU, vários usuários   -> vLLM (ou SGLang)
Só NVIDIA e precisa do último ganho -> TensorRT-LLM
Mac                                 -> Ollama/llama.cpp/MLX
```

---

## 6. Técnicas que fazem o servidor render

### 6.1 Batching contínuo (continuous batching)

Processar uma requisição por vez desperdiça a GPU. Com batching contínuo, o servidor junta tokens de várias requisições no mesmo passo e **admite novas requisições no meio do caminho** assim que outras terminam, mantendo a GPU ocupada. É a principal razão de vLLM/TGI/SGLang atenderem muito mais usuários que um servidor ingênuo.

### 6.2 PagedAttention

Técnica (popularizada pelo vLLM) que gerencia o KV cache em **blocos paginados**, como a memória virtual de um sistema operacional, em vez de reservar um bloco contíguo gigante por requisição. Reduz o desperdício e a fragmentação, permitindo mais sequências simultâneas na mesma VRAM.

### 6.3 Prefix / prompt caching

Se muitas requisições começam com o mesmo prefixo (system prompt, instruções, documentos longos), o servidor pode **reutilizar o KV cache já calculado** daquele prefixo. Efeito: menos latência (TTFT) e custo. Em APIs gerenciadas existe como "prompt caching" (com desconto em tokens em cache; confira regras e preços do provedor). Para aproveitar: **coloque o conteúdo estável no começo do prompt e o variável no fim**.

### 6.4 Speculative decoding

Um modelo pequeno ("rascunho") propõe vários tokens à frente e o modelo grande os **verifica em paralelo**; os aceitos economizam passos. Mantém a qualidade da saída do modelo grande (a verificação garante) e pode acelerar a geração. O ganho depende de quão bem o rascunho prevê o grande e da carga do servidor.

### 6.5 Outras

- **FlashAttention:** implementação eficiente de attention que reduz uso de memória e tempo.
- **Paralelismo de tensor/pipeline:** dividir o modelo entre várias GPUs.
- **Quantização do KV cache:** guardar K/V em 8-bit para caber mais contexto.
- **Chunked prefill:** fatiar prompts longos para não travar os outros usuários.

---

## 7. Latência e desempenho

| Métrica | Significado | Influenciado por |
|---|---|---|
| **TTFT** (time to first token) | Tempo até o primeiro token | Fila, tamanho do prompt (prefill), prefix cache, rede |
| **Tokens/s** (taxa de geração, ou TPOT = tempo por token de saída) | Velocidade de escrita | Largura de banda de memória, tamanho/quantização do modelo, batch |
| **Latência total** | TTFT + (tokens de saída × tempo por token) | Tamanho da resposta |
| **Throughput** | Tokens/s agregados do servidor | Batching, GPU, concorrência |
| **p95/p99** | Cauda de latência | Picos, filas, requisições longas |

Existe um **trade-off**: mais concorrência aumenta o throughput total, mas pode piorar a latência de cada usuário. Defina SLOs (ex.: p95 de TTFT) e dimensione para eles.

### 7.1 Streaming

Transmitir os tokens conforme são gerados faz a resposta *parecer* instantânea (o usuário lê enquanto o resto é gerado) e permite cancelar. Quase sempre vale a pena em interfaces de chat. Cuidado: com streaming, a validação de saída completa (schema, guardrails) só pode ocorrer ao final ou em janelas; planeje isso.

### 7.2 Concorrência

- Ajuste o número máximo de requisições simultâneas ao que a memória (KV cache) suporta.
- Use filas e limites de concorrência em vez de deixar o servidor engasgar.
- Para clientes: limite o paralelismo (semáforo) e respeite os limites de taxa.

---

## 8. Exemplos práticos

### 8.1 Ollama

Instalação e uso básico:

```bash
ollama pull llama3.2          # baixa o modelo (confira nomes e tags em ollama.com/library)
ollama run llama3.2           # chat interativo
ollama list                   # modelos instalados
ollama ps                     # modelos carregados e uso de memória
```

**Modelfile**: define um modelo derivado com prompt de sistema e parâmetros.

```text
# Modelfile
FROM llama3.2
PARAMETER temperature 0.2
PARAMETER num_ctx 8192
SYSTEM """Você é um assistente técnico que responde em português do Brasil, de forma objetiva."""
```

```bash
ollama create assistente-tecnico -f Modelfile
ollama run assistente-tecnico
```

**API REST nativa** (porta 11434 por padrão):

```bash
curl http://localhost:11434/api/chat -d '{
  "model": "llama3.2",
  "messages": [{"role": "user", "content": "Explique KV cache em 2 frases."}],
  "stream": false
}'
```

**Endpoint compatível com OpenAI** em `/v1`:

```bash
curl http://localhost:11434/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "llama3.2",
    "messages": [{"role": "user", "content": "Olá!"}]
  }'
```

```python
# pip install openai
from openai import OpenAI

client = OpenAI(base_url="http://localhost:11434/v1", api_key="ollama")  # a chave é ignorada
r = client.chat.completions.create(
    model="llama3.2",
    messages=[{"role": "user", "content": "Diga olá em uma frase."}],
)
print(r.choices[0].message.content)
```

Docker (Ollama em contêiner, com GPU NVIDIA; confira a documentação para outras GPUs):

```bash
docker run -d --gpus=all -v ollama:/root/.ollama -p 11434:11434 --name ollama ollama/ollama
```

Variáveis úteis (confira os nomes atuais na documentação): `OLLAMA_HOST` (endereço de escuta), `OLLAMA_KEEP_ALIVE` (quanto tempo manter o modelo na memória), `OLLAMA_NUM_PARALLEL` (requisições paralelas). ⚠️ Não exponha a porta 11434 na internet sem autenticação: a API não tem login por padrão.

### 8.2 llama.cpp server

```bash
# baixe um .gguf (ex.: do Hugging Face) e rode o servidor
llama-server -m ./modelos/meu-modelo-Q4_K_M.gguf \
  --host 127.0.0.1 --port 8080 \
  -c 8192 \
  -ngl 99
# -c: tamanho do contexto; -ngl: camadas enviadas à GPU (confira as flags na documentação da sua versão)
```

```bash
curl http://127.0.0.1:8080/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Olá"}],"temperature":0.2}'
```

### 8.3 vLLM

```bash
pip install vllm          # requer GPU compatível; confira os requisitos
vllm serve <id-do-modelo-no-hugging-face> \
  --max-model-len 8192 \
  --gpu-memory-utilization 0.90 \
  --port 8000
# expõe API compatível com OpenAI em http://localhost:8000/v1 (confira as flags na documentação da sua versão)
```

Em contêiner:

```bash
docker run --gpus all -p 8000:8000 --ipc=host \
  -v ~/.cache/huggingface:/root/.cache/huggingface \
  vllm/vllm-openai:latest --model <id-do-modelo> --max-model-len 8192
```

### 8.4 Cliente Python com streaming, retries e backoff

Funciona com qualquer endpoint compatível com OpenAI (Ollama, llama.cpp, vLLM, provedores).

```python
# cliente_robusto.py  —  pip install openai
import os, random, time
from openai import OpenAI, APIConnectionError, APITimeoutError, RateLimitError, APIStatusError

client = OpenAI(
    base_url=os.getenv("LLM_BASE_URL", "http://localhost:11434/v1"),
    api_key=os.getenv("LLM_API_KEY", "ollama"),
    timeout=60,
    max_retries=0,           # controlamos os retries nós mesmos
)

ERROS_RETENTAVEIS = (APIConnectionError, APITimeoutError, RateLimitError)

def deve_retentar(e: Exception) -> bool:
    if isinstance(e, ERROS_RETENTAVEIS):
        return True
    return isinstance(e, APIStatusError) and e.status_code >= 500

def chamar_com_retry(func, tentativas=5, base=0.5, teto=20.0):
    for i in range(tentativas):
        try:
            return func()
        except Exception as e:
            if not deve_retentar(e) or i == tentativas - 1:
                raise
            espera = min(teto, base * 2 ** i) * random.uniform(0.5, 1.5)   # backoff exponencial + jitter
            print(f"[retry {i+1}] {type(e).__name__}; aguardando {espera:.1f}s")
            time.sleep(espera)

def gerar_stream(mensagens, modelo=os.getenv("MODELO", "llama3.2")):
    """Gera com streaming; mede TTFT e tokens/s aproximados."""
    t0 = time.perf_counter()
    ttft = None
    partes = []

    def abrir():
        return client.chat.completions.create(model=modelo, messages=mensagens, stream=True, temperature=0.3)

    stream = chamar_com_retry(abrir)       # o retry cobre só a abertura da conexão
    for chunk in stream:
        if not chunk.choices:
            continue
        delta = chunk.choices[0].delta.content or ""
        if delta and ttft is None:
            ttft = time.perf_counter() - t0
        partes.append(delta)
        print(delta, end="", flush=True)

    total = time.perf_counter() - t0
    texto = "".join(partes)
    print(f"\n\n[TTFT={ttft or 0:.2f}s total={total:.2f}s ~{len(texto)/4/total:.1f} tok/s (estimativa por caracteres)]")
    return texto

if __name__ == "__main__":
    gerar_stream([{"role": "user", "content": "Explique em 3 frases o que é batching contínuo."}])
```

⚠️ Retry só é seguro quando a operação é **idempotente**. Gerar texto é; já uma chamada que executa uma ferramenta com efeito colateral exige chave de idempotência ou não deve ser repetida cegamente.

---

## 9. Arquitetura de produção

### 9.1 Roteamento entre modelos (pequeno/grande)

Nem toda requisição precisa do modelo mais caro. Um roteador decide:

```text
Requisição
   │
   v
[Classificador/roteador] ── simples ──> modelo pequeno (barato, rápido)
   │
   └── difícil/ambígua ───────────────> modelo grande (caro, capaz)
        │
        └── (opcional) se o pequeno não tiver confiança -> escala para o grande
```

Critérios: tipo de tarefa, tamanho do contexto, confiança/validação (se o pequeno falhou na validação, tente o grande), nível do usuário, sensibilidade dos dados (sensível vai para o modelo local). Valide a economia com o eval: o ganho só existe se a qualidade se mantiver.

### 9.2 Fallback

Provedor fora do ar ou com limite estourado: tenha alternativa (outro modelo, outro provedor, modelo local). Faça o fallback com **disjuntor** (circuit breaker): após N falhas, para de tentar o primário por um tempo. Teste o fallback; ele tem prompts e comportamentos diferentes e pode degradar a qualidade.

### 9.3 Rate limit e retries

- Respeite cabeçalhos de limite e `Retry-After` quando existirem.
- Backoff exponencial com jitter (exemplo acima); número máximo de tentativas e timeout total.
- Limite a taxa **do seu lado** (token bucket) para nem chegar ao 429.
- Para trabalhos em lote não urgentes, algumas APIs oferecem modo batch/assíncrono mais barato (confira com o provedor).

### 9.4 Custo por requisição

```text
custo = (tokens_entrada × preço_entrada) + (tokens_saída × preço_saída) − desconto_cache
```

Preços são por milhão de tokens e **mudam**: leia a tabela oficial do provedor. Tokens de saída costumam custar mais que os de entrada.

```python
from dataclasses import dataclass

@dataclass
class Preco:
    entrada_por_mtok: float          # preencha com os valores da tabela oficial
    saida_por_mtok: float
    entrada_cache_por_mtok: float | None = None

def custo_requisicao(p: Preco, tok_in: int, tok_out: int, tok_in_cache: int = 0) -> float:
    normais = tok_in - tok_in_cache
    c = normais * p.entrada_por_mtok / 1e6 + tok_out * p.saida_por_mtok / 1e6
    if p.entrada_cache_por_mtok is not None:
        c += tok_in_cache * p.entrada_cache_por_mtok / 1e6
    return c

# valores FICTÍCIOS, só para o exemplo
p = Preco(entrada_por_mtok=1.0, saida_por_mtok=4.0, entrada_cache_por_mtok=0.1)
por_req = custo_requisicao(p, tok_in=3000, tok_out=400, tok_in_cache=2000)
print(f"por requisição: US$ {por_req:.5f} | 100k req/mês: US$ {por_req*100_000:,.0f}")
```

Para comparar com auto-hospedagem: `custo/hora da GPU ÷ (tokens/s sustentados × 3600)` dá o custo por token, **se a GPU estiver bem utilizada**. GPU ociosa é dinheiro jogado fora; por isso APIs ganham em tráfego baixo ou irregular.

Reduza custo com: prompts mais curtos, prefix caching, modelo menor via roteamento, limitar `max_tokens`, cache de respostas, RAG com poucos chunks bem escolhidos, batch assíncrono.

### 9.5 Cache semântico

Guarda respostas e, para uma nova pergunta, procura uma pergunta **semanticamente parecida** (via embeddings) já respondida; se a similaridade passar de um limiar, devolve a resposta salva.

- Vantagem: custo e latência quase zero em perguntas repetidas (FAQ).
- Riscos: falsos positivos (perguntas parecidas com respostas diferentes: "cancelar pedido 123" vs "cancelar pedido 124"), respostas desatualizadas, vazamento entre usuários (inclua permissão/tenant na chave).
- Mitigação: limiar alto, TTL, invalidação, não cachear respostas personalizadas ou com dados privados, medir a taxa de acerto e a de erro.

### 9.6 Filas

Para trabalho pesado ou não interativo (processar milhares de documentos), use fila (Redis/RabbitMQ/SQS/Celery etc.) com workers que respeitam a concorrência do modelo, retries, dead-letter queue e idempotência. Desacopla picos do ritmo do modelo e permite escalar workers.

### 9.7 Saída estruturada e constrained decoding

Quando você precisa de JSON válido, há níveis de garantia:

| Técnica | Garantia |
|---|---|
| Pedir JSON no prompt e validar/repetir | Fraca; funciona na maioria dos casos |
| "JSON mode" / saída estruturada do provedor com schema | Forte (depende do provedor; confira) |
| **Constrained decoding** (gramática/regex/JSON Schema aplicados durante a geração, mascarando tokens inválidos) | Garante sintaxe válida |

Ferramentas: llama.cpp aceita gramáticas (GBNF) e schemas JSON; Ollama aceita um schema no campo `format`; vLLM e SGLang suportam geração guiada por schema; bibliotecas como Outlines, XGrammar e instructor ajudam (confira a documentação atual de cada uma). Atenção: garantir **sintaxe** não garante **correção semântica**. Valide valores no código (veja [10-seguranca-e-guardrails.md](10-seguranca-e-guardrails.md)).

```bash
# Ollama: saída estruturada via schema no campo "format"
curl http://localhost:11434/api/chat -d '{
  "model": "llama3.2",
  "messages": [{"role":"user","content":"Extraia: Ana, 31 anos, mora em Recife."}],
  "stream": false,
  "format": {
    "type": "object",
    "properties": {"nome": {"type":"string"}, "idade": {"type":"integer"}, "cidade": {"type":"string"}},
    "required": ["nome","idade","cidade"]
  }
}'
```

### 9.8 Multimodal (visão geral)

| Modalidade | O que faz | Notas de produção |
|---|---|---|
| **Visão (imagem → texto)** | Descrever, extrair texto/tabelas, responder sobre imagens | Imagens consomem muitos tokens (confira como o modelo conta); redimensione; modelos de visão locais existem (confira os disponíveis no Ollama/llama.cpp) |
| **Áudio → texto (ASR)** | Transcrição (ex.: família Whisper, rodável localmente) | Processe em trechos; diarização (quem falou) costuma ser etapa separada |
| **Texto → voz (TTS)** | Síntese de fala | Latência importa em voz; use streaming de áudio |
| **Voz em tempo real** | Conversa por voz fim a fim | Latência baixíssima é requisito; considere modelos/serviços específicos de voz |
| **Geração de imagem** | Modelos de difusão (ex.: Stable Diffusion/FLUX, rodáveis localmente com GPU) | GPU intensiva; fila e limites são essenciais; atenção a direitos autorais e conteúdo impróprio |

Em geral, multimodal aumenta custo, latência e superfície de ataque (instruções escondidas em imagens, ver capítulo 10).

### 9.9 Embeddings em produção

Detalhes de modelagem em [03-embeddings-e-busca-vetorial.md](03-embeddings-e-busca-vetorial.md). Para produção:

- **Versione o modelo de embeddings**: trocar de modelo exige **reindexar tudo** (vetores de modelos diferentes não são comparáveis).
- Gere embeddings em **lotes** (batching) e com fila; são muito mais baratos e rápidos que geração.
- Cache de embeddings por hash do texto para não recalcular.
- Dimensões maiores custam mais armazenamento e busca; algumas famílias permitem reduzir dimensão (confira).
- Monitore latência da busca e a qualidade do retrieval (ver [04-rag.md](04-rag.md) e [05-avaliacao-e-observabilidade.md](05-avaliacao-e-observabilidade.md)).
- Embeddings de consulta e de documento podem precisar de prefixos/instruções específicas do modelo (confira a documentação dele).
- Embeddings de dados pessoais continuam sendo dados pessoais (LGPD): atenção a retenção e exclusão.

---

## 10. Segurança e operação do servidor

- Não exponha Ollama/llama.cpp/vLLM diretamente à internet; coloque atrás de proxy reverso com **autenticação, TLS e rate limit**.
- Isole por rede/contêiner, atualize as imagens e dependências com regularidade (servidores de inferência recebem correções de segurança).
- Baixe modelos de fontes confiáveis e prefira safetensors/GGUF.
- Limite `max_tokens`, tamanho de contexto e concorrência por usuário.
- Monitore GPU (uso, memória, temperatura), fila, TTFT, tokens/s, erros e custo (ver capítulo 05).
- Faça health checks e *warm-up* (a primeira requisição carrega o modelo e é lenta).
- Planeje o **cold start**: carregar um modelo grande leva de segundos a minutos.

---

## 11. Armadilhas comuns

- Esquecer o KV cache na conta de memória e tomar *out of memory* com contexto longo ou muitos usuários.
- Comparar tokens/s de uma máquina com batch 1 com o throughput de um servidor com batching.
- Ajustar `num_ctx` alto "por precaução" e consumir memória à toa (ou deixar baixo demais e truncar o prompt silenciosamente; Ollama já truncou contextos por padrão baixo, verifique o valor).
- Usar quantização muito agressiva em modelos pequenos e culpar o modelo pela baixa qualidade.
- Trocar o modelo de embeddings sem reindexar.
- Retentar sem backoff nem limite (tempestade de retries que piora a indisponibilidade).
- Cache semântico com limiar baixo devolvendo resposta errada com confiança.
- Expor a API local sem autenticação.
- Medir só latência média e ignorar p95/p99.
- Migrar para auto-hospedado sem calcular utilização da GPU e custo operacional.
- Usar prefixo variável no começo do prompt e perder o benefício do prefix caching.

---

## Resumo

- Comece por API, migre para auto-hospedado/local por motivos mensuráveis (custo, privacidade, controle); híbrido é comum.
- Memória ≈ pesos (parâmetros × bytes) + KV cache (cresce com contexto e concorrência) + overhead.
- Quantização 4-bit (ex.: GGUF Q4_K_M, AWQ, GPTQ) reduz a memória a cerca de um quarto do FP16 com perda geralmente pequena; meça no seu caso.
- Escolha do motor: Ollama/LM Studio/llama.cpp para local; vLLM/SGLang para servir muitos usuários; TensorRT-LLM para ganho máximo em NVIDIA.
- Desempenho vem de batching contínuo, PagedAttention, prefix caching, speculative decoding; acompanhe TTFT, tokens/s, p95.
- Produção: roteamento, fallback com disjuntor, retries com backoff e jitter, limites, cache, filas, saída estruturada, custo por requisição monitorado.
- Multimodal e embeddings têm requisitos próprios (versionar embeddings, reindexar, filas).

## Checklist de ida para produção

- [ ] Defini por que API/auto-hospedado/local e calculei o custo total (inclusive operação)?
- [ ] Fiz a conta de memória (pesos + KV cache na concorrência esperada + margem)?
- [ ] Testei a quantização escolhida no meu dataset de eval?
- [ ] O motor suporta o necessário (API compatível, saída estruturada, batching)?
- [ ] Defini SLOs (TTFT, tokens/s, p95) e fiz teste de carga?
- [ ] Streaming habilitado onde faz sentido, com validação de saída planejada?
- [ ] Retries com backoff e jitter, timeout total e idempotência?
- [ ] Rate limiting do meu lado e tratamento de 429/5xx?
- [ ] Fallback entre modelos/provedores com disjuntor, testado?
- [ ] Roteamento pequeno/grande validado por eval?
- [ ] Prompt organizado para prefix caching (estável no início)?
- [ ] Custo por requisição e por usuário medido, com limites e alertas?
- [ ] Cache (exato/semântico) com chaves por tenant, TTL e métricas de erro?
- [ ] Filas e DLQ para cargas não interativas?
- [ ] Embeddings versionados, com plano de reindexação?
- [ ] Servidor atrás de proxy com autenticação, TLS e isolamento de rede?
- [ ] Traces, logs sem PII, métricas de GPU e de qualidade em dashboards?
- [ ] Plano de cold start, warm-up e health checks?
- [ ] Revisão de segurança concluída ([10-seguranca-e-guardrails.md](10-seguranca-e-guardrails.md))?

Próximo capítulo: [12-glossario-e-roteiro.md](12-glossario-e-roteiro.md).
