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
