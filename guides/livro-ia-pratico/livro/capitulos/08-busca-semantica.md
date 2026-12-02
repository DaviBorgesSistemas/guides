# Capítulo 8: Busca semântica

## O que vamos fazer

Dar ao agente uma busca que entende **significado**. Hoje, perguntar "que hardware eu tenho?" falha, porque a nota diz "16 GB de RAM" e nenhuma palavra coincide. Vamos indexar o vault com *embeddings* e criar a ferramenta `semantic_search`.

## A ideia em três linhas

Um modelo de embedding transforma um texto em uma lista de números (um **vetor**). Textos com significado parecido geram vetores parecidos. Buscar vira: transformar a pergunta em vetor e achar os pedaços de nota com vetores mais próximos. A medida de proximidade que usamos é a **similaridade de cosseno**: como os vetores são normalizados, ela se reduz a uma soma de produtos.

## Faça: baixar o modelo de embedding

```bash
ollama pull qwen3-embedding:0.6b
```

É um modelo pequeno, feito só para gerar vetores (não conversa). Se o nome mudou na biblioteca, procure por "embedding" em `ollama.com/library` e use `export EMBED_MODEL=nome-novo`. Veja um vetor de verdade:

```python
import ollama_client as ol
v = ol.embed(["16 GB de RAM"])[0]
print(len(v), v[:5])   # a dimensão do vetor e os primeiros números
```

## Faça: o índice

```python
# index.py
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
```

Leia em três blocos:

1. **`chunkar`** corta cada nota por cabeçalhos e, se a seção for grande, por parágrafos. Pedaços pequenos e coesos recuperam melhor que notas inteiras, e economizam contexto.
2. **`atualizar`** é incremental. Guarda o hash de cada nota e só reindexa as que mudaram. Notas apagadas somem do índice. Rodar duas vezes seguidas não gasta nenhum embedding novo (o teste `test_busca_e_incremental` prova isso).
3. **`buscar`** compara a pergunta com todos os pedaços e devolve os melhores com `score`.

Note que o texto embutido é `caminho + trecho`: o nome da nota entra no significado do vetor, o que ajuda quando o título é informativo.

Use na mão:

```python
from pathlib import Path
from vault import Vault
from index import Indice

ind = Indice(Vault("vault-exemplo"), Path(".indice.db"))
print(ind.atualizar())               # (4, 0) na primeira vez
for r in ind.buscar("qual hardware eu tenho?", 3):
    print(r["score"], r["caminho"], "|", r["trecho"][:60])
```

Compare com a busca por palavras: `Vault("vault-exemplo").buscar("hardware")`. Anote as diferenças. Este é o experimento mais importante do capítulo.

## Faça: ligar ao agente

`Ferramentas` já aceita o índice:

```python
from tools import Ferramentas
ferramentas = Ferramentas(vault, indice=ind)
```

Quando há índice, o catálogo ganha `semantic_search` e o modelo passa a escolher entre `search_notes` (palavras exatas) e `semantic_search` (significado). Rode o assistente completo (Capítulo 13) ou o seu próprio script e pergunte "qual hardware eu tenho?".

## Por que funciona, e onde falha

- **Busca por significado não substitui busca por palavras.** Para nomes próprios, siglas e códigos (`11434`), a busca textual é melhor. Por isso as duas existem como ferramentas separadas. Você pode combiná-las (busca híbrida): é um desafio abaixo.
- **O índice é um cache.** A fonte da verdade são os arquivos. Se o índice corromper, apague `.indice.db` e reconstrua.
- **Trocar o modelo de embedding invalida o índice.** Vetores de modelos diferentes não são comparáveis, e nem têm o mesmo tamanho. Nosso código **não protege** contra isso: ele compara com `zip`, que trunca em silêncio. É uma armadilha real, e o primeiro desafio é fechá-la.
- **Escala.** O cálculo é Python puro, percorrendo todos os pedaços. Para alguns milhares de pedaços é aceitável; para dezenas de milhares, use `numpy` ou uma extensão vetorial do SQLite. Meça antes de otimizar.

## Quebre de propósito

1. Mude `max_chars` em `chunkar` para 150 e depois para 3000. Reindexe (apague o `.db`) e compare as respostas para as mesmas cinco perguntas.
2. Remova o `caminho` do texto embutido em `atualizar`. Perguntas que citam o nome da nota pioram?
3. Troque `EMBED_MODEL` por outro modelo **sem** apagar o `.db`. O que a busca devolve?
4. Pergunte algo que não existe no vault. Olhe os `score`: o primeiro resultado ainda tem pontuação alta? Isso mostra por que não dá para confiar no "mais parecido" como se fosse "relevante".
5. Indexe uma nota de 100 mil caracteres. Quanto tempo leva?

## Desafios

1. **Proteja contra troca de modelo.** Grave o nome do modelo de embedding numa tabela `meta` e recuse buscar (ou reindexe tudo) se mudou. Escreva o teste primeiro.
2. **Busca híbrida.** Combine o ranking de `Vault.buscar` com o de `Indice.buscar` (por exemplo, somando as posições de cada um: *reciprocal rank fusion*). Meça no Capítulo 11 se melhorou.
3. **Limiar de relevância.** Descarte resultados abaixo de um `score` mínimo. Qual valor funciona no seu vault? Você só descobre medindo.
4. **Reindexar sozinho.** Faça o assistente chamar `atualizar()` antes de cada pergunta se algum arquivo mudou (compare datas de modificação).
5. **Cabeçalhos como contexto.** Prefixe cada pedaço com o título da nota e da seção antes de gerar o vetor. Melhora?

## Checklist

- [ ] Você explica o que é um embedding e o que o cosseno mede.
- [ ] Você indexou o seu vault e a segunda execução não gerou embeddings novos.
- [ ] Você achou ao menos uma pergunta em que a busca semântica vence a textual e uma em que perde.
- [ ] Você sabe por que trocar de modelo exige reindexar.
