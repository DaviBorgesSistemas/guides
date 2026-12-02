"""Ferramentas que o agente pode chamar, com schemas e permissões."""
import difflib
import json
import shutil
from datetime import datetime

from vault import CaminhoInvalido, Vault, links_da_nota, parse_nota

MAX_RESULTADO = 6000  # caracteres devolvidos ao modelo por chamada
MAX_ESCRITA = 20000


def _cortar(texto):
    if len(texto) <= MAX_RESULTADO:
        return texto
    return texto[:MAX_RESULTADO] + f"\n[... cortado: {len(texto)} caracteres no total]"


def _schema(nome, descricao, props, obrigatorios=()):
    return {"type": "function", "function": {
        "name": nome, "description": descricao,
        "parameters": {"type": "object", "properties": props,
                       "required": list(obrigatorios)}}}


SCHEMAS = [
    _schema("list_notes", "Lista os caminhos das notas do vault, opcionalmente "
            "dentro de uma pasta.",
            {"folder": {"type": "string", "description": "Pasta relativa, ex: projetos. Vazio = tudo."}}),
    _schema("read_note", "Lê o conteúdo completo de uma nota pelo caminho relativo.",
            {"path": {"type": "string", "description": "Ex: projetos/agente.md"}}, ["path"]),
    _schema("search_notes", "Busca notas por palavras-chave. Devolve caminho e trecho.",
            {"query": {"type": "string"}, "limit": {"type": "integer"}}, ["query"]),
    _schema("backlinks", "Lista as notas que apontam para a nota dada via [[wikilink]].",
            {"path": {"type": "string"}}, ["path"]),
    _schema("write_note", "Cria uma nota nova. Só sobrescreve se overwrite=true. "
            "O usuário precisa confirmar antes de gravar.",
            {"path": {"type": "string"}, "content": {"type": "string"},
             "overwrite": {"type": "boolean"}}, ["path", "content"]),
]

SCHEMA_SEMANTICA = _schema(
    "semantic_search", "Busca por SIGNIFICADO nas notas (mesmo sem palavras em comum). "
    "Devolve pedaços de notas com caminho, seção e pontuação.",
    {"query": {"type": "string"}, "limit": {"type": "integer"}}, ["query"])

SCHEMA_SKILL = _schema(
    "load_skill", "Carrega as instruções completas de uma skill do catálogo.",
    {"name": {"type": "string", "description": "Nome exato da skill"}}, ["name"])

TOOLS_ESCRITA = {"write_note"}


class Ferramentas:
    def __init__(self, vault: Vault, confirmar=None, indice=None, skills=None,
                 somente_leitura=False):
        """`confirmar(texto) -> bool` decide se uma escrita acontece.
        Sem ele, toda escrita é negada (o padrão seguro).
        `somente_leitura` remove as ferramentas de escrita do catálogo."""
        self.vault = vault
        self.confirmar = confirmar or (lambda _texto: False)
        self.indice = indice
        self.skills = skills
        self.somente_leitura = somente_leitura
        self.chamadas = []  # registro de (nome, args), útil para avaliação

    def schemas(self):
        """O catálogo de ferramentas que o modelo enxerga NESTA sessão."""
        lista = list(SCHEMAS)
        if self.indice:
            lista.append(SCHEMA_SEMANTICA)
        if self.skills and self.skills.nomes():
            lista.append(SCHEMA_SKILL)
        if self.somente_leitura:
            lista = [s for s in lista if s["function"]["name"] not in TOOLS_ESCRITA]
        return lista

    def executar(self, nome, args):
        """Roda uma ferramenta. Nunca levanta exceção: erros viram texto,
        para o modelo poder ler e corrigir."""
        self.chamadas.append((nome, args))
        validas = [s["function"]["name"] for s in self.schemas()]
        funcao = getattr(self, f"_{nome}", None)
        if funcao is None or nome not in validas:
            return f"ERRO: ferramenta '{nome}' não existe. Use uma destas: {', '.join(validas)}."
        if not isinstance(args, dict):
            return "ERRO: os argumentos devem ser um objeto JSON."
        try:
            return _cortar(funcao(**args))
        except TypeError as e:
            return f"ERRO: argumentos inválidos para {nome}: {e}"
        except (CaminhoInvalido, OSError) as e:
            return f"ERRO: {e}"

    def _list_notes(self, folder=""):
        notas = list(self.vault.notas(folder))
        if not notas:
            return "(nenhuma nota encontrada)"
        return "\n".join(notas[:200])

    def _read_note(self, path):
        return self.vault.ler(path)

    def _search_notes(self, query, limit=5):
        achados = self.vault.buscar(query, int(limit))
        return json.dumps(achados, ensure_ascii=False, indent=1) if achados else "(nada encontrado)"

    def _semantic_search(self, query, limit=5):
        achados = self.indice.buscar(query, int(limit))
        return json.dumps(achados, ensure_ascii=False, indent=1) if achados else "(índice vazio)"

    def _load_skill(self, name):
        return self.skills.carregar(name)

    def _backlinks(self, path):
        achados = self.vault.backlinks(path)
        return "\n".join(achados) if achados else "(nenhuma nota aponta para esta)"

    def _write_note(self, path, content, overwrite=False):
        alvo = self.vault.resolver(path)
        if alvo.suffix != ".md":
            return "ERRO: só é permitido gravar arquivos .md."
        if len(content) > MAX_ESCRITA:
            return f"ERRO: conteúdo grande demais (máx. {MAX_ESCRITA} caracteres)."
        existe = alvo.exists()
        if existe and not overwrite:
            return "ERRO: a nota já existe. Use overwrite=true se for mesmo substituir."
        antigo = alvo.read_text(encoding="utf-8") if existe else ""
        diff = "".join(difflib.unified_diff(
            antigo.splitlines(True), content.splitlines(True),
            fromfile=f"a/{path}", tofile=f"b/{path}"))
        pergunta = f"O agente quer {'SOBRESCREVER' if existe else 'CRIAR'} {path}:\n{diff or content}"
        if not self.confirmar(pergunta):
            return "NEGADO: o usuário não autorizou a gravação. Não tente de novo sem perguntar."
        if existe:
            pasta = self.vault.raiz / ".agent-backups"
            pasta.mkdir(exist_ok=True)
            carimbo = datetime.now().strftime("%Y%m%d-%H%M%S")
            shutil.copy2(alvo, pasta / f"{carimbo}-{alvo.name}")
        alvo.parent.mkdir(parents=True, exist_ok=True)
        alvo.write_text(content, encoding="utf-8")
        return f"OK: {path} gravada ({len(content)} caracteres)."
