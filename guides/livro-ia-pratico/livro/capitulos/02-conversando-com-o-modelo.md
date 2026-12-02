# Capítulo 2: Conversando com o modelo

## O que vamos fazer

Falar com o Ollama primeiro com `curl`, depois com um cliente Python de 70 linhas e, por fim, com um chat de terminal com streaming. Ao final você entende o que realmente trafega entre o seu código e o modelo.

## Faça: a primeira chamada, com curl

```bash
curl http://localhost:11434/api/chat -d '{
  "model": "qwen3:8b",
  "messages": [{"role": "user", "content": "Explique o que é um token em uma frase."}],
  "stream": false,
  "think": false
}'
```

A resposta é um JSON. Olhe estes campos:

- `message.content`: o texto gerado.
- `done`: `true` quando terminou.
- `eval_count` e `eval_duration`: quantos tokens gerou e em quanto tempo (em nanossegundos). Divida um pelo outro e você recalcula o seu `eval rate`.

O parâmetro `think: false` desliga a fase de "pensar em voz alta" que modelos de raciocínio como o Qwen3 fazem por padrão. Para agentes locais em CPU, ela costuma gastar tempo demais. No Capítulo 11 você vai medir se vale a pena ligar.

## Faça: o cliente em Python

O arquivo abaixo é o único que fala HTTP com o Ollama. Todo o resto do livro importa ele.

```python
# ollama_client.py
"""Cliente mínimo do Ollama, só com a biblioteca padrão do Python."""
import json
import os
import urllib.error
import urllib.request

HOST = os.environ.get("OLLAMA_HOST", "http://localhost:11434")
if not HOST.startswith("http"):
    HOST = "http://" + HOST
MODEL = os.environ.get("MODEL", "qwen3:8b")
EMBED_MODEL = os.environ.get("EMBED_MODEL", "qwen3-embedding:0.6b")
NUM_CTX = int(os.environ.get("NUM_CTX", "8192"))


class OllamaError(Exception):
    pass


def _request(path, payload, timeout):
    req = urllib.request.Request(
        HOST + path,
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
    )
    try:
        return urllib.request.urlopen(req, timeout=timeout)
    except urllib.error.HTTPError as e:
        detalhe = e.read().decode(errors="replace")
        raise OllamaError(f"HTTP {e.code}: {detalhe}") from e
    except urllib.error.URLError as e:
        raise OllamaError(
            f"Não consegui falar com o Ollama em {HOST} ({e.reason}). "
            "Ele está rodando? Tente: ollama serve"
        ) from e


def _payload(messages, tools, format, model, temperature, num_ctx, think, stream,
             opcoes=None):
    p = {
        "model": model or MODEL,
        "messages": messages,
        "stream": stream,
        "think": think,
        "options": {"temperature": temperature, "num_ctx": num_ctx or NUM_CTX,
                    **(opcoes or {})},
    }
    if tools:
        p["tools"] = tools
    if format:
        p["format"] = format
    return p


def chat(messages, tools=None, format=None, model=None, temperature=0.2,
         num_ctx=None, think=False, timeout=600, opcoes=None):
    """Uma chamada completa. Devolve a mensagem do assistente (dict).
    `opcoes` aceita parâmetros extras do Ollama (top_p, repeat_penalty,
    num_predict, seed...)."""
    p = _payload(messages, tools, format, model, temperature, num_ctx, think,
                 False, opcoes)
    with _request("/api/chat", p, timeout) as r:
        data = json.loads(r.read())
    return data["message"]


def chat_texto(messages, format=None, model=None, temperature=0.8, num_ctx=None,
               think=False, timeout=1800, opcoes=None):
    """Para escrita: devolve (texto, motivo_do_fim). O motivo é "stop" quando
    o modelo terminou sozinho e "length" quando o limite de tokens CORTOU o texto."""
    p = _payload(messages, None, format, model, temperature, num_ctx, think,
                 False, opcoes)
    with _request("/api/chat", p, timeout) as r:
        data = json.loads(r.read())
    return data["message"]["content"], data.get("done_reason", "stop")


def chat_stream(messages, model=None, temperature=0.2, num_ctx=None,
                think=False, timeout=600, opcoes=None):
    """Gera pedaços de texto conforme o modelo escreve."""
    p = _payload(messages, None, None, model, temperature, num_ctx, think, True, opcoes)
    with _request("/api/chat", p, timeout) as r:
        for linha in r:
            if not linha.strip():
                continue
            parte = json.loads(linha)
            yield parte.get("message", {}).get("content", "")
            if parte.get("done"):
                break


def embed(textos, model=None, timeout=600):
    """Devolve uma lista de vetores, um por texto."""
    p = {"model": model or EMBED_MODEL, "input": textos}
    with _request("/api/embed", p, timeout) as r:
        return json.loads(r.read())["embeddings"]
```

Leia o código com calma. Cinco decisões importam:

1. **Só biblioteca padrão** (`urllib`). Zero dependências, nada para quebrar.
2. **Configuração por ambiente**: `OLLAMA_HOST`, `MODEL`, `NUM_CTX`. Trocar de modelo não exige editar código.
3. **`num_ctx` sempre explícito**, para não depender do padrão da versão instalada.
4. **Erro amigável** quando o servidor está desligado, em vez de um traceback de rede.
5. **`chat_stream`** devolve pedaços conforme chegam, em vez de esperar a resposta toda.

Teste no terminal do Python:

```python
import ollama_client as ol
print(ol.chat([{"role": "user", "content": "Diga oi em três idiomas."}])["content"])
```

## Faça: o chat de terminal

```python
# chat.py
"""Chat de terminal com streaming e histórico (Capítulo 2)."""
import ollama_client as ol

mensagens = [{"role": "system", "content": "Você é um assistente direto. Responda em português."}]
print("Digite 'sair' para encerrar.")
while True:
    pergunta = input("\nvocê> ").strip()
    if pergunta.lower() in {"sair", "exit"}:
        break
    mensagens.append({"role": "user", "content": pergunta})
    resposta = ""
    print("modelo> ", end="", flush=True)
    for pedaco in ol.chat_stream(mensagens):
        print(pedaco, end="", flush=True)
        resposta += pedaco
    print()
    mensagens.append({"role": "assistant", "content": resposta})
```

```bash
python3 chat.py
```

Converse por alguns turnos. Pergunte seu nome na primeira mensagem e peça para ele repetir na terceira.

## Por que funciona: o modelo não tem memória

O fato mais importante do livro inteiro: **o modelo não lembra nada entre chamadas**. Quem "lembra" é o seu programa, que reenvia o histórico completo a cada turno. Olhe `chat.py`: a lista `mensagens` cresce, e ela inteira vai na requisição seguinte.

Consequências que você vai sentir:

- Conversas longas ficam mais lentas, porque o modelo reprocessa o histórico.
- Quando o histórico ultrapassa `num_ctx`, o começo é cortado. O modelo "esquece" por falta de espaço, sem avisar.
- A "personalidade" vem da mensagem `system`. Ela é só texto no começo da lista.

Os três papéis das mensagens:

| Papel | Quem escreve | Para quê |
|-------|--------------|----------|
| `system` | Você, o desenvolvedor | Regras e contexto fixos |
| `user` | A pessoa | Pedidos |
| `assistant` | O modelo | Respostas (e, no Cap. 4, pedidos de ferramenta) |

## Quebre de propósito

1. **Esqueça o contexto.** Rode `NUM_CTX=512 python3 chat.py`. Cole um texto grande e depois pergunte sobre o começo dele. Veja o modelo errar ou inventar. Agora você viu a janela de contexto acontecendo.
2. **Mude a temperatura.** Em `chat_stream` e `chat`, `temperature` controla a aleatoriedade. Faça a mesma pergunta criativa cinco vezes com `0` e cinco com `1.0`. Compare.
3. **Apague o histórico.** Comente a linha que acrescenta a resposta do assistente em `mensagens`. O modelo passa a falar sozinho.
4. **Desligue o Ollama** e rode o chat. Leia a mensagem de erro que escrevemos.

## Desafios

1. Faça o `chat.py` salvar a conversa em um arquivo `.md` ao sair, com um título por data. (Sim: já é o embrião do assistente de vault.)
2. Adicione o comando `/limpar` que zera o histórico mantendo o `system`.
3. Mostre ao fim de cada resposta quantos tokens por segundo foram gerados. Dica: a última parte do stream traz `eval_count` e `eval_duration`; hoje o cliente as descarta.
4. Estime quanto do contexto está ocupado. Dica: não existe contador exato sem o tokenizador, mas o campo `prompt_eval_count` da resposta informa os tokens de entrada.

## Checklist

- [ ] Você chamou a API com `curl` e leu os campos da resposta.
- [ ] Você explica por que o histórico é reenviado a cada turno.
- [ ] Você viu o modelo "esquecer" ao reduzir `NUM_CTX`.
- [ ] Você sabe o que `temperature` e `think` fazem.
- [ ] O chat de terminal roda com streaming.
