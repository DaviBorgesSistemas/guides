"""Comparação às cegas de modelos para escrita (Capítulo 14).

Gera o MESMO prompt em vários modelos, embaralha e grava A.md, B.md... sem revelar
qual é qual. Você lê, escolhe, e só depois revela.

  python comparar_modelos.py "prompt" dolphin3 qwen3:8b --pasta comparacao
  python comparar_modelos.py --revelar comparacao
"""
import argparse
import json
import random
from pathlib import Path

import ollama_client
from historia import PERSONA


def comparar(prompt, modelos, pasta, chat_texto=None, seed=None):
    chat_texto = chat_texto or ollama_client.chat_texto
    pasta = Path(pasta)
    pasta.mkdir(parents=True, exist_ok=True)
    ordem = list(modelos)
    random.Random(seed).shuffle(ordem)
    gabarito = {}
    for letra, modelo in zip("ABCDEFGH", ordem):
        texto, motivo = chat_texto(
            [{"role": "system", "content": PERSONA}, {"role": "user", "content": prompt}],
            model=modelo, temperature=0.9,
            opcoes={"repeat_penalty": 1.1, "num_predict": 1200, "seed": 42})
        cabecalho = f"# Texto {letra}\n\n" + ("(cortado pelo limite de tokens)\n\n" if motivo == "length" else "")
        (pasta / f"{letra}.md").write_text(cabecalho + texto.strip() + "\n", encoding="utf-8")
        gabarito[letra] = modelo
    (pasta / "gabarito.json").write_text(json.dumps(gabarito, indent=1), encoding="utf-8")
    return sorted(gabarito)


def revelar(pasta):
    return json.loads((Path(pasta) / "gabarito.json").read_text(encoding="utf-8"))


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("prompt", nargs="?")
    ap.add_argument("modelos", nargs="*")
    ap.add_argument("--pasta", default="comparacao")
    ap.add_argument("--revelar", metavar="PASTA")
    a = ap.parse_args(argv)
    if a.revelar:
        for letra, modelo in revelar(a.revelar).items():
            print(letra, "=", modelo)
        return
    if not a.prompt or len(a.modelos) < 2:
        ap.error("informe o prompt e pelo menos dois modelos")
    letras = comparar(a.prompt, a.modelos, a.pasta)
    print(f"Leia {', '.join(l + '.md' for l in letras)} em {a.pasta}/, escolha o melhor "
          f"e só então rode: python comparar_modelos.py --revelar {a.pasta}")


if __name__ == "__main__":
    main()
