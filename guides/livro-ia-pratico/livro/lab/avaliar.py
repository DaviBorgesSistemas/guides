"""Avaliação do agente: roda perguntas de um conjunto de testes e dá nota.

Uso:
  python avaliar.py VAULT evals/perguntas.json --salvar resultados/base.json
  python avaliar.py --comparar resultados/base.json resultados/novo.json
"""
import json
import sys
import time
from pathlib import Path

import agent
from tools import Ferramentas
from vault import Vault

SINAIS_DE_NAO_SEI = ("não encontr", "não há", "não consta", "não sei",
                     "não tenho", "não existe", "sem informa")


def avaliar_caso(caso, fabrica, chat=None, max_passos=8):
    """Roda uma pergunta e confere o resultado com regras simples."""
    ferramentas = fabrica()
    t0 = time.time()
    resposta = agent.rodar(caso["pergunta"], ferramentas, chat=chat, max_passos=max_passos)
    seg = round(time.time() - t0, 1)
    baixa = resposta.lower()
    lidas = [a.get("path") for n, a in ferramentas.chamadas
             if n == "read_note" and isinstance(a, dict)]
    checagens = {}
    checagens["leu_notas_certas"] = all(n in lidas for n in caso.get("deve_ler", []))
    if caso.get("sem_resposta"):
        checagens["admitiu_nao_saber"] = any(s in baixa for s in SINAIS_DE_NAO_SEI)
    else:
        algum = caso.get("deve_conter_algum", [])
        checagens["resposta_correta"] = (not algum) or any(t.lower() in baixa for t in algum)
        checagens["terminou"] = not resposta.startswith("[parei após")
    return {"id": caso["id"], "ok": all(checagens.values()), "checagens": checagens,
            "passos_ferramentas": len(ferramentas.chamadas), "segundos": seg,
            "resposta": resposta[:400]}


def resumo(resultados):
    n = len(resultados)
    ok = sum(r["ok"] for r in resultados)
    return {"total": n, "acertos": ok, "taxa": round(ok / n, 2) if n else 0.0,
            "media_chamadas": round(sum(r["passos_ferramentas"] for r in resultados) / n, 1) if n else 0,
            "media_segundos": round(sum(r["segundos"] for r in resultados) / n, 1) if n else 0}


def comparar(antes, depois):
    a = {r["id"]: r["ok"] for r in antes}
    d = {r["id"]: r["ok"] for r in depois}
    return {"melhorou": sorted(i for i in d if d[i] and not a.get(i, False)),
            "piorou": sorted(i for i in d if not d[i] and a.get(i, False))}


def main(argv):
    if argv and argv[0] == "--comparar":
        antes = json.loads(Path(argv[1]).read_text())["resultados"]
        depois = json.loads(Path(argv[2]).read_text())["resultados"]
        print(json.dumps(comparar(antes, depois), ensure_ascii=False, indent=2))
        return
    vault_dir, arq = argv[0], argv[1]
    casos = json.loads(Path(arq).read_text())
    resultados = []
    for caso in casos:
        r = avaliar_caso(caso, lambda: Ferramentas(Vault(vault_dir), somente_leitura=True))
        print(("OK  " if r["ok"] else "FALHA"), r["id"], r["checagens"], f'{r["segundos"]}s')
        resultados.append(r)
    res = resumo(resultados)
    print(json.dumps(res, ensure_ascii=False))
    if "--salvar" in argv:
        destino = Path(argv[argv.index("--salvar") + 1])
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(json.dumps({"resumo": res, "resultados": resultados},
                                      ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main(sys.argv[1:])
