"""Leitura de um vault do Obsidian: notas .md, frontmatter, wikilinks."""
import re
from pathlib import Path

IGNORADAS = {".obsidian", ".git", ".trash", ".agent-backups"}
WIKILINK = re.compile(r"\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]")


class CaminhoInvalido(Exception):
    pass


def parse_nota(texto):
    """Separa o frontmatter (entre ---) do corpo. Aceita `chave: valor`,
    `chave: [a, b]` e listas com `- item`. Para casos complexos, use PyYAML."""
    if not texto.startswith("---\n"):
        return {}, texto
    fim = texto.find("\n---", 4)
    if fim == -1:
        return {}, texto
    bloco = texto[4:fim]
    corpo = texto[fim + 4:].lstrip("\n")
    meta, chave = {}, None
    for linha in bloco.splitlines():
        if linha.strip().startswith("- ") and chave:
            meta.setdefault(chave, []).append(linha.strip()[2:].strip())
        elif ":" in linha:
            chave, _, valor = linha.partition(":")
            chave, valor = chave.strip(), valor.strip()
            if valor.startswith("[") and valor.endswith("]"):
                meta[chave] = [v.strip() for v in valor[1:-1].split(",") if v.strip()]
            elif valor:
                meta[chave] = valor
            else:
                meta[chave] = []
    return meta, corpo


def links_da_nota(texto):
    return sorted({m.strip() for m in WIKILINK.findall(texto)})


class Vault:
    def __init__(self, raiz):
        self.raiz = Path(raiz).resolve()
        if not self.raiz.is_dir():
            raise CaminhoInvalido(f"Vault não encontrado: {raiz}")

    def resolver(self, rel):
        """Converte um caminho relativo em absoluto, garantindo que fica
        dentro do vault e fora das pastas internas."""
        alvo = (self.raiz / rel).resolve()
        if alvo != self.raiz and self.raiz not in alvo.parents:
            raise CaminhoInvalido(f"Fora do vault: {rel}")
        partes = alvo.relative_to(self.raiz).parts
        if any(p in IGNORADAS for p in partes):
            raise CaminhoInvalido(f"Pasta interna não permitida: {rel}")
        return alvo

    def notas(self, pasta=""):
        base = self.resolver(pasta)
        for p in sorted(base.rglob("*.md")):
            rel = p.relative_to(self.raiz)
            if not any(parte in IGNORADAS for parte in rel.parts):
                yield rel.as_posix()

    def ler(self, rel):
        p = self.resolver(rel)
        if p.suffix != ".md" or not p.is_file():
            raise CaminhoInvalido(f"Nota não encontrada: {rel}")
        return p.read_text(encoding="utf-8")

    def buscar(self, consulta, limite=5):
        """Busca simples por palavras. Pontua título (peso 3) e corpo."""
        termos = [t for t in re.findall(r"\w+", consulta.lower()) if len(t) >= 2]
        if not termos:
            return []
        resultados = []
        for rel in self.notas():
            texto = self.ler(rel)
            baixo = texto.lower()
            titulo = Path(rel).stem.lower()
            pontos = sum(baixo.count(t) + 3 * titulo.count(t) for t in termos)
            if pontos:
                pos = min((baixo.find(t) for t in termos if t in baixo), default=0)
                trecho = texto[max(0, pos - 60): pos + 140].replace("\n", " ")
                resultados.append((pontos, rel, trecho))
        resultados.sort(key=lambda r: (-r[0], r[1]))
        return [{"caminho": r, "trecho": t} for _, r, t in resultados[:limite]]

    def backlinks(self, rel):
        nome = Path(rel).stem
        achados = []
        for outra in self.notas():
            if outra != rel and nome in links_da_nota(self.ler(outra)):
                achados.append(outra)
        return achados
