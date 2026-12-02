"""Skills: pastas com instruções em markdown, carregadas sob demanda.

Estrutura:  skills/NOME/SKILL.md  com frontmatter (name, description) e
o corpo com as instruções. Só o catálogo (nome + descrição) vai para o
prompt; o corpo só entra quando o modelo pede com load_skill."""
from pathlib import Path

from vault import parse_nota


class Skills:
    def __init__(self, pasta):
        self.pasta = Path(pasta)
        self._skills = {}
        if self.pasta.is_dir():
            for arq in sorted(self.pasta.glob("*/SKILL.md")):
                meta, corpo = parse_nota(arq.read_text(encoding="utf-8"))
                nome = meta.get("name") or arq.parent.name
                self._skills[nome] = {"descricao": meta.get("description", ""),
                                      "corpo": corpo.strip()}

    def nomes(self):
        return list(self._skills)

    def texto_catalogo(self):
        if not self._skills:
            return ""
        linhas = [f"- {n}: {s['descricao']}" for n, s in self._skills.items()]
        return "Skills disponíveis (carregue com load_skill quando forem úteis):\n" + "\n".join(linhas)

    def carregar(self, nome):
        """Só aceita nomes do catálogo: o modelo não escolhe caminhos."""
        if nome not in self._skills:
            return f"ERRO: skill '{nome}' não existe. Disponíveis: {', '.join(self._skills) or 'nenhuma'}."
        return self._skills[nome]["corpo"]
