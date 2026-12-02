"""Gera UMA história e salva como nota markdown (Capítulo 14).

Uso:
  python historia.py "Título" "Prompt da história" --pasta ../meu-vault/historias
  python historia.py "Título" "Prompt" --modelo dolphin3 --criatividade alta --seed 7
"""
import argparse
import re
import sys
import unicodedata
from datetime import date
from pathlib import Path

import ollama_client

PERSONA = ("Você é um escritor de ficção em português do Brasil. Escreva prosa "
           "narrativa com cenas, diálogos e detalhes sensoriais. Mostre em vez de "
           "explicar. Entregue só a história, com título implícito: nada de "
           "comentários seus, avisos ou resumos no final.")

# Valores iniciais. São ponto de partida, não verdade: experimente (Quebre de propósito).
CRIATIVIDADE = {
    "baixa": {"temperature": 0.7, "top_p": 0.9, "repeat_penalty": 1.05},
    "media": {"temperature": 0.9, "top_p": 0.95, "repeat_penalty": 1.1},
    "alta":  {"temperature": 1.1, "top_p": 0.97, "repeat_penalty": 1.1},
}


def slug(titulo):
    """'A Cidade que Esqueceu o Sol' -> 'a-cidade-que-esqueceu-o-sol'."""
    sem_acento = unicodedata.normalize("NFD", titulo.lower())
    sem_acento = "".join(c for c in sem_acento if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "-", sem_acento).strip("-") or "sem-titulo"


def montar_md(titulo, texto, modelo, dia, criatividade, truncada, seed=None):
    campos = ["---", f'titulo: "{titulo}"', f"data: {dia}", f"modelo: {modelo}",
              f"criatividade: {criatividade}"]
    if seed is not None:
        campos.append(f"seed: {seed}")
    if truncada:
        campos.append("truncada: true")
    campos += ["tags: [historia]", "---", "", f"# {titulo}", "", texto.strip(), ""]
    return "\n".join(campos)


def caminho_livre(pasta, dia, titulo):
    """Nunca sobrescreve: acrescenta -2, -3... se o nome já existe."""
    base = f"{dia}-{slug(titulo)}"
    alvo = Path(pasta) / f"{base}.md"
    n = 2
    while alvo.exists():
        alvo = Path(pasta) / f"{base}-{n}.md"
        n += 1
    return alvo


def gerar_historia(titulo, prompt, pasta, modelo=None, criatividade="media",
                   max_tokens=1500, seed=None, chat_texto=None, hoje=None):
    chat_texto = chat_texto or ollama_client.chat_texto
    params = dict(CRIATIVIDADE[criatividade])
    temperatura = params.pop("temperature")
    opcoes = {**params, "num_predict": max_tokens}
    if seed is not None:
        opcoes["seed"] = seed
    texto, motivo = chat_texto(
        [{"role": "system", "content": PERSONA}, {"role": "user", "content": prompt}],
        model=modelo, temperature=temperatura, opcoes=opcoes)
    truncada = motivo == "length"
    dia = (hoje or date.today()).isoformat()
    Path(pasta).mkdir(parents=True, exist_ok=True)
    alvo = caminho_livre(pasta, dia, titulo)
    alvo.write_text(montar_md(titulo, texto, modelo or ollama_client.MODEL, dia,
                              criatividade, truncada, seed), encoding="utf-8")
    return alvo, truncada


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("titulo")
    ap.add_argument("prompt")
    ap.add_argument("--pasta", default="historias")
    ap.add_argument("--modelo")
    ap.add_argument("--criatividade", choices=CRIATIVIDADE, default="media")
    ap.add_argument("--max-tokens", type=int, default=1500)
    ap.add_argument("--seed", type=int)
    a = ap.parse_args(argv)
    try:
        alvo, truncada = gerar_historia(a.titulo, a.prompt, a.pasta, a.modelo,
                                        a.criatividade, a.max_tokens, a.seed)
    except ollama_client.OllamaError as e:
        print(f"ERRO: {e}")
        sys.exit(1)
    print(f"salvo em {alvo}")
    if truncada:
        print("AVISO: a história foi cortada pelo limite de tokens. "
              "Aumente --max-tokens ou peça uma história mais curta.")


if __name__ == "__main__":
    main()
