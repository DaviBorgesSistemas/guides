"""Índice semântico do vault: pedaços de notas viram vetores (embeddings)
guardados em SQLite. Busca por significado, não só por palavras."""
import hashlib
import json
import math
import re
import sqlite3
from pathlib import Path

import ollama_client


def chunkar(texto, max_chars=800):
    """Corta a nota por seções (cabeçalhos #) e, se a seção for grande,
    por parágrafos. Devolve lista de (secao, trecho)."""
    secoes, atual, titulo = [], [], ""
    for linha in texto.splitlines():
        if re.match(r"^#{1,6}\s", linha):
            if "".join(atual).strip():
                secoes.append((titulo, "\n".join(atual).strip()))
            titulo, atual = linha.lstrip("# ").strip(), [linha]
        else:
            atual.append(linha)
    if "".join(atual).strip():
        secoes.append((titulo, "\n".join(atual).strip()))
    pedacos = []
    for titulo, corpo in secoes:
        if len(corpo) <= max_chars:
            pedacos.append((titulo, corpo))
            continue
        bloco = ""
        for par in corpo.split("\n\n"):
            if bloco and len(bloco) + len(par) > max_chars:
                pedacos.append((titulo, bloco.strip()))
                bloco = ""
            bloco += par + "\n\n"
        if bloco.strip():
            pedacos.append((titulo, bloco.strip()))
    return pedacos


def _normalizar(v):
    n = math.sqrt(sum(x * x for x in v)) or 1.0
    return [x / n for x in v]


class Indice:
    def __init__(self, vault, db_path, embedder=None):
        self.vault = vault
        self.embedder = embedder or ollama_client.embed
        self.db = sqlite3.connect(str(db_path))
        self.db.executescript("""
            CREATE TABLE IF NOT EXISTS notas(caminho TEXT PRIMARY KEY, hash TEXT);
            CREATE TABLE IF NOT EXISTS pedacos(
                id INTEGER PRIMARY KEY, caminho TEXT, secao TEXT,
                texto TEXT, vetor TEXT);
        """)

    def atualizar(self, lote=16):
        """Reindexa só o que mudou. Devolve (notas_reindexadas, notas_removidas)."""
        atuais = set(self.vault.notas())
        guardadas = dict(self.db.execute("SELECT caminho, hash FROM notas"))
        removidas = set(guardadas) - atuais
        for caminho in removidas:
            self._apagar(caminho)
        reindexadas = 0
        for caminho in sorted(atuais):
            texto = self.vault.ler(caminho)
            h = hashlib.sha256(texto.encode()).hexdigest()
            if guardadas.get(caminho) == h:
                continue
            self._apagar(caminho)
            pedacos = chunkar(texto)
            vetores = []
            for i in range(0, len(pedacos), lote):
                grupo = [f"{caminho}\n{t}" for _, t in pedacos[i:i + lote]]
                vetores += self.embedder(grupo)
            for (secao, trecho), v in zip(pedacos, vetores):
                self.db.execute(
                    "INSERT INTO pedacos(caminho, secao, texto, vetor) VALUES (?,?,?,?)",
                    (caminho, secao, trecho, json.dumps(_normalizar(v))))
            self.db.execute("INSERT INTO notas VALUES (?,?)", (caminho, h))
            reindexadas += 1
        self.db.commit()
        return reindexadas, len(removidas)

    def _apagar(self, caminho):
        self.db.execute("DELETE FROM pedacos WHERE caminho=?", (caminho,))
        self.db.execute("DELETE FROM notas WHERE caminho=?", (caminho,))

    def buscar(self, consulta, limite=5):
        q = _normalizar(self.embedder([consulta])[0])
        pontuados = []
        for caminho, secao, texto, vetor in self.db.execute(
                "SELECT caminho, secao, texto, vetor FROM pedacos"):
            v = json.loads(vetor)
            score = sum(a * b for a, b in zip(q, v))
            pontuados.append((score, caminho, secao, texto))
        pontuados.sort(key=lambda p: -p[0])
        return [{"caminho": c, "secao": s, "trecho": t[:300], "score": round(sc, 3)}
                for sc, c, s, t in pontuados[:limite]]
