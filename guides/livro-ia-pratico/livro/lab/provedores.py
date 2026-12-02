"""Provedores de IA intercambiáveis: Ollama local, Groq e qualquer API compatível
com o formato da OpenAI. Mais uma cadeia com tentativas e plano B (Apêndice B).

Todos expõem a mesma coisa:  gerar(mensagens, ...) -> (texto, motivo)
onde motivo é "stop" (terminou) ou "length" (cortado pelo limite de tokens)."""
import json
import os
import time
import urllib.error
import urllib.request

import ollama_client

USER_AGENT = "livro-ia-pratico/1.0"   # alguns serviços recusam o User-Agent padrão do Python


class ErroProvedor(Exception):
    def __init__(self, provedor, mensagem):
        super().__init__(f"{provedor}: {mensagem}")
        self.provedor, self.mensagem = provedor, mensagem


class ErroLimite(ErroProvedor):
    """HTTP 429: você passou do limite. `retry_after` = segundos pedidos pelo serviço."""
    def __init__(self, provedor, retry_after):
        super().__init__(provedor, f"limite de uso atingido (tente em {retry_after}s)")
        self.retry_after = retry_after


class ErroAutenticacao(ErroProvedor):
    pass


class SemProvedor(Exception):
    pass


class TodosFalharam(Exception):
    def __init__(self, falhas):
        super().__init__("; ".join(f"{f['provedor']}: {f['erro']}" for f in falhas))
        self.falhas = falhas


class ProvedorOllama:
    local = True

    def __init__(self, modelo=None):
        self.modelo = modelo or ollama_client.MODEL
        self.nome = "ollama"

    def gerar(self, mensagens, temperatura=0.8, max_tokens=1500, timeout=600):
        try:
            return ollama_client.chat_texto(
                mensagens, model=self.modelo, temperature=temperatura, timeout=timeout,
                opcoes={"num_predict": max_tokens, "repeat_penalty": 1.1})
        except ollama_client.OllamaError as e:
            raise ErroProvedor(self.nome, str(e)) from e
        except (TimeoutError, OSError) as e:
            raise ErroProvedor(self.nome, f"falha de rede: {e}") from e


class ProvedorOpenAICompat:
    """Serve para Groq, OpenRouter, LM Studio, vLLM e outros que falam o formato
    POST {base_url}/chat/completions."""
    local = False

    def __init__(self, nome, base_url, api_key, modelo):
        self.nome, self.base_url, self.api_key, self.modelo = nome, base_url.rstrip("/"), api_key, modelo

    def gerar(self, mensagens, temperatura=0.8, max_tokens=1500, timeout=120):
        corpo = {"model": self.modelo, "messages": mensagens,
                 "temperature": temperatura, "max_tokens": max_tokens}
        req = urllib.request.Request(
            f"{self.base_url}/chat/completions", data=json.dumps(corpo).encode(),
            headers={"Content-Type": "application/json", "User-Agent": USER_AGENT,
                     "Authorization": f"Bearer {self.api_key}"})
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                dados = json.loads(r.read())
        except urllib.error.HTTPError as e:
            self._traduzir(e)
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            raise ErroProvedor(self.nome, f"falha de rede: {getattr(e, 'reason', e)}") from e
        try:
            escolha = dados["choices"][0]
            return escolha["message"]["content"] or "", escolha.get("finish_reason") or "stop"
        except (KeyError, IndexError, TypeError) as e:
            raise ErroProvedor(self.nome, "resposta em formato inesperado") from e

    def _traduzir(self, e):
        # NUNCA coloque a chave nem os cabeçalhos da requisição em mensagens de erro.
        detalhe = e.read().decode(errors="replace")[:200]
        if e.code in (401, 403):
            raise ErroAutenticacao(self.nome, f"chave recusada (HTTP {e.code})") from e
        if e.code == 429:
            try:
                espera = float(e.headers.get("retry-after", "5"))
            except ValueError:
                espera = 5.0
            raise ErroLimite(self.nome, espera) from e
        raise ErroProvedor(self.nome, f"HTTP {e.code}: {detalhe}") from e


class Cadeia:
    """Tenta os provedores em ordem. Em limite de uso (429), espera e tenta de novo
    uma vez; em qualquer outra falha, passa para o próximo (plano B)."""

    def __init__(self, provedores, tentativas_por_provedor=2, espera_maxima=20, dormir=time.sleep):
        self.provedores = list(provedores)
        self.tentativas = tentativas_por_provedor
        self.espera_maxima = espera_maxima
        self.dormir = dormir

    def gerar(self, mensagens, privado=False, **kw):
        """`privado=True` usa SÓ provedores locais: o texto nunca sai do computador."""
        candidatos = [p for p in self.provedores if p.local or not privado]
        if not candidatos:
            raise SemProvedor("nenhum provedor local configurado para conteúdo privado"
                              if privado else "nenhum provedor configurado")
        falhas = []
        for p in candidatos:
            for tentativa in range(1, self.tentativas + 1):
                try:
                    texto, motivo = p.gerar(mensagens, **kw)
                    return {"texto": texto, "provedor": p.nome, "motivo": motivo, "falhas": falhas}
                except ErroLimite as e:
                    if tentativa < self.tentativas and e.retry_after <= self.espera_maxima:
                        self.dormir(e.retry_after)
                        continue
                    falhas.append({"provedor": p.nome, "erro": e.mensagem})
                    break
                except ErroProvedor as e:
                    falhas.append({"provedor": p.nome, "erro": e.mensagem})
                    break
        raise TodosFalharam(falhas)


def montar_cadeia(env=None):
    """Lê a configuração do ambiente. Devolve (cadeia, avisos).
    PROVEDORES=groq,ollama  (ordem de tentativa; padrão: ollama)
    Groq:    GROQ_API_KEY e GROQ_MODEL (e, se quiser, GROQ_BASE_URL)
    Outro:   LLM_BASE_URL, LLM_API_KEY e LLM_MODEL  (nome: LLM_NOME, padrão "externo")"""
    env = os.environ if env is None else env
    provedores, avisos = [], []
    for nome in [n.strip() for n in env.get("PROVEDORES", "ollama").split(",") if n.strip()]:
        if nome == "ollama":
            provedores.append(ProvedorOllama(env.get("OLLAMA_MODEL")))
        elif nome == "groq":
            faltam = [v for v in ("GROQ_API_KEY", "GROQ_MODEL") if not env.get(v)]
            if faltam:
                avisos.append(f"groq ignorado: faltam {', '.join(faltam)}")
                continue
            provedores.append(ProvedorOpenAICompat(
                "groq", env.get("GROQ_BASE_URL", "https://api.groq.com/openai/v1"),
                env["GROQ_API_KEY"], env["GROQ_MODEL"]))
        elif nome == "externo":
            faltam = [v for v in ("LLM_BASE_URL", "LLM_API_KEY", "LLM_MODEL") if not env.get(v)]
            if faltam:
                avisos.append(f"externo ignorado: faltam {', '.join(faltam)}")
                continue
            provedores.append(ProvedorOpenAICompat(
                env.get("LLM_NOME", "externo"), env["LLM_BASE_URL"], env["LLM_API_KEY"], env["LLM_MODEL"]))
        else:
            avisos.append(f"provedor desconhecido: {nome}")
    return Cadeia(provedores), avisos


def listar_modelos(base_url, api_key, timeout=30):
    """Lista os modelos que o serviço oferece AGORA (GET {base_url}/models).
    Nomes de modelo na nuvem mudam e são aposentados: confira antes de configurar."""
    req = urllib.request.Request(base_url.rstrip("/") + "/models", headers={
        "Authorization": f"Bearer {api_key}", "User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return sorted(m["id"] for m in json.loads(r.read())["data"])


if __name__ == "__main__":
    # python provedores.py  -> lista os modelos do Groq (precisa de GROQ_API_KEY)
    chave = os.environ.get("GROQ_API_KEY")
    if not chave:
        raise SystemExit("defina GROQ_API_KEY para listar os modelos")
    print("\n".join(listar_modelos(os.environ.get("GROQ_BASE_URL", "https://api.groq.com/openai/v1"), chave)))
