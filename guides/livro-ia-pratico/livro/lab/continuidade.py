"""Checagens determinísticas de continuidade de uma história no vault (Capítulo 17).

Não "entende" a história: só pega falhas mecânicas e baratas de achar, e aponta
suspeitos para você (ou para o agente) olhar. Uso:
  python continuidade.py CAMINHO_DO_VAULT historias/NOME-DA-HISTORIA
"""
import re
import sys
from collections import Counter
from pathlib import Path

from vault import Vault, links_da_nota, parse_nota

# Palavras capitalizadas comuns no meio de frases que não são nomes próprios.
IGNORAR = {"Brasil", "Deus", "Senhor", "Senhora", "Dona", "Dom"}


def nomes_proprios_suspeitos(texto, conhecidos, minimo=2):
    """Palavras capitalizadas NO MEIO de frases, repetidas, que não são personagens
    conhecidos. Podem ser lugares (ok) ou um personagem que o modelo inventou."""
    conhecidos_baixo = {p.lower() for c in conhecidos for p in c.split()}
    contagem = Counter()
    for m in re.finditer(r"(?<![.!?…\n\"“—\-] )(?<!^)(?<=[a-zà-ú,;:] )([A-ZÀ-Ú][a-zà-ú]{2,})", texto):
        palavra = m.group(1)
        if palavra not in IGNORAR and palavra.lower() not in conhecidos_baixo:
            contagem[palavra] += 1
    return sorted(p for p, n in contagem.items() if n >= minimo)


def verificar(vault, pasta):
    """Devolve um relatório (dict) sobre a história em `pasta` (relativa ao vault)."""
    notas = list(vault.notas(pasta))
    existentes = {Path(n).stem for n in vault.notas()}
    biblia = f"{pasta}/00-biblia.md"
    rel = {"pasta": pasta, "tem_biblia": biblia in notas, "capitulos": [],
           "personagens": [], "links_quebrados": {}, "alertas": {}, "suspeitos": {}}
    rel["personagens"] = sorted(Path(n).stem for n in notas if "/personagens/" in n)
    for n in notas:
        nome = Path(n).name
        if not re.match(r"^\d\d-", nome) or nome.startswith("00-"):
            continue
        meta, corpo = parse_nota(vault.ler(n))
        rel["capitulos"].append(n)
        quebrados = [l for l in links_da_nota(corpo) if l not in existentes]
        if quebrados:
            rel["links_quebrados"][n] = quebrados
        flags = [k for k in ("truncado", "alerta") if k in meta]
        if flags:
            rel["alertas"][n] = flags
        sus = nomes_proprios_suspeitos(corpo, rel["personagens"])
        if sus:
            rel["suspeitos"][n] = sus
    return rel


def formatar(rel):
    linhas = [f"História: {rel['pasta']}",
              f"Bíblia: {'ok' if rel['tem_biblia'] else 'AUSENTE'} | "
              f"capítulos: {len(rel['capitulos'])} | personagens: {', '.join(rel['personagens']) or '-'}"]
    for titulo, dado in (("Links quebrados", rel["links_quebrados"]),
                         ("Capítulos com alerta", rel["alertas"]),
                         ("Nomes suspeitos (confira)", rel["suspeitos"])):
        if dado:
            linhas.append(f"{titulo}:")
            linhas += [f"  {k}: {', '.join(v)}" for k, v in dado.items()]
    if len(linhas) == 2:
        linhas.append("Nenhum problema mecânico encontrado (isso não prova que a história é coerente).")
    return "\n".join(linhas)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("uso: python continuidade.py CAMINHO_DO_VAULT historias/NOME")
        sys.exit(1)
    print(formatar(verificar(Vault(sys.argv[1]), sys.argv[2])))
