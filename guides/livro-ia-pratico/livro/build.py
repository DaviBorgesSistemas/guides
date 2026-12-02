"""Gera capitulos/*.md a partir de fonte/*.md, trocando linhas @@arquivo@@
pelo conteúdo real de lab/arquivo dentro de um bloco de código.
Assim o código do livro é sempre o código que foi testado."""
import re
from pathlib import Path

raiz = Path(__file__).parent
LANG = {".py": "python", ".md": "markdown", ".sh": "bash", ".js": "javascript",
        ".yml": "yaml", ".json": "json", ".html": "html", ".css": "css"}
COMENTARIO = {".js": "//"}
SEM_CABECALHO = {".json", ".html", ".css"}   # formatos onde um comentário de nome atrapalharia
POR_NOME = {"Dockerfile": "dockerfile", ".dockerignore": "text"}
for src in sorted((raiz / "fonte").glob("*.md")):
    def troca(m):
        arq = raiz / "lab" / m.group(1)
        c = COMENTARIO.get(arq.suffix, "#")
        cab = "" if arq.suffix in SEM_CABECALHO else f"{c} {m.group(1)}\n"
        lang = LANG.get(arq.suffix) or POR_NOME.get(arq.name, "")
        return f"```{lang}\n{cab}{arq.read_text().rstrip()}\n```"
    texto = re.sub(r"^@@(.+?)@@$", troca, src.read_text(), flags=re.M)
    (raiz / "capitulos" / src.name).write_text(texto)
    print("ok", src.name)
