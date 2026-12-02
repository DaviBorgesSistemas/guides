# Capítulo 9: Skills

## O que vamos fazer

Dar ao agente **receitas** reutilizáveis: pastas com instruções em markdown, que só entram no contexto quando a tarefa pede. Vamos escrever o carregador (50 linhas), duas skills de exemplo e depois a sua própria.

## O problema que as skills resolvem

Quanto mais instruções você coloca no prompt do sistema, mais contexto gasta (e mais devagar fica o modelo local) e mais as instruções se confundem entre si. Mas uma tarefa como "resumo do diário" realmente precisa de um passo a passo detalhado.

A solução é **divulgação progressiva**:

1. O prompt carrega só um **catálogo**: nome e uma linha de descrição de cada skill.
2. Quando o pedido combina com uma descrição, o modelo chama `load_skill`.
3. Só então o corpo completo entra no contexto.

Um catálogo de dez skills custa poucas linhas. Dez skills completas custariam páginas.

## Faça

```python
# skills.py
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
```

Cada skill é uma pasta com um `SKILL.md`:

```markdown
# skills/resumo-diario/SKILL.md
---
name: resumo-diario
description: Use quando o usuário pedir um resumo do dia ou da semana a partir das notas do diário.
---
# Resumo diário

1. Use list_notes na pasta `diario` para ver as datas disponíveis.
2. Leia com read_note apenas as notas do período pedido.
3. Escreva o resumo neste formato, em português:
   - **Fatos**: o que aconteceu, em até 5 itens.
   - **Pendências**: tarefas ou lembretes encontrados (cite a nota de origem).
   - **Ligações**: wikilinks `[[...]]` mencionados que merecem atenção.
4. Não invente nada que não esteja nas notas. Se o período não tiver notas, diga isso.
5. Só grave o resumo em `resumos/AAAA-MM-DD.md` se o usuário pedir.
```

Duas partes, com papéis diferentes:

- O **frontmatter** (`name`, `description`) é o que o modelo vê o tempo todo. A `description` diz **quando** usar a skill, não o que ela faz por dentro.
- O **corpo** é o procedimento, lido só depois que a skill é carregada.

Ligue ao agente (o assistente do Capítulo 13 já faz isso):

```python
from skills import Skills
ferramentas = Ferramentas(vault, skills=Skills("skills"))
```

Com skills presentes, `montar_system` acrescenta o catálogo ao prompt e o catálogo de ferramentas ganha `load_skill`. Teste:

```bash
python3 assistente.py vault-exemplo
você> /skills
você> faça um resumo do meu diário
você> /trace
```

No trace você deve ver `load_skill` antes de `list_notes` e `read_note`. Se o modelo foi direto sem carregar a skill, a `description` não o convenceu: edite-a e tente de novo.

## Por que funciona

### Skill não é código, é prompt com endereço

Uma skill não executa nada. É texto que o modelo lê e tenta seguir. Isso traz duas consequências importantes:

1. **Ela não aumenta as permissões do agente.** Se a skill manda gravar uma nota, o `write_note` passa pela mesma confirmação com diff do Capítulo 7. Uma skill mal escrita (ou maliciosa) não consegue contornar o harness.
2. **Ela é só tão confiável quanto o modelo ao seguir instruções.** Modelos pequenos pulam passos. Você vai ver isso no Capítulo 11.

### O carregador só aceita nomes do catálogo

`Skills.carregar` procura o nome em um dicionário. O modelo não passa caminho de arquivo, então não há como ler `../../algo`. Padrão geral: **sempre que o modelo escolhe entre opções que você conhece, ofereça a lista e valide contra ela**.

### Um formato que você já pode reaproveitar

Pasta + `SKILL.md` com `name` e `description` é um formato semelhante ao usado por outros assistentes de código. Conferindo a documentação de cada ferramenta, é possível reaproveitar as mesmas skills em mais de um lugar. Verifique os detalhes na documentação atual antes de depender disso.

## Escreva a sua skill

Escolha uma tarefa que você repete no Obsidian. Exemplos: revisão semanal, transformar anotações de reunião em tarefas, criar nota de livro a partir de um modelo. Passos:

1. Faça a tarefa **uma vez, à mão, em passos numerados**.
2. Crie `skills/nome-da-skill/SKILL.md`.
3. Escreva a `description` começando com "Use quando..." e cite as palavras que você usaria ao pedir.
4. No corpo: passos numerados, o formato de saída e o que **não** fazer.
5. Teste com cinco formulações diferentes do mesmo pedido. Quantas carregam a skill? Quantas seguem os passos?

## Quebre de propósito

1. Troque a `description` por "ajuda com notas". A skill é carregada nos pedidos certos? E nos errados?
2. Crie duas skills com descrições parecidas. O modelo escolhe a certa?
3. Escreva um passo contraditório no corpo ("não grave nada" e "grave em resumos/"). O que o modelo faz?
4. Crie quinze skills pequenas. O catálogo cresce, a velocidade cai e a escolha piora? Meça.
5. Peça `load_skill` com um nome que não existe e leia o erro.

## Desafios

1. Suporte arquivos auxiliares: uma skill com `modelo.md` na pasta, e uma ferramenta `ler_arquivo_da_skill(skill, arquivo)` que confine o caminho à pasta da skill (reaproveite a ideia de `Vault.resolver`).
2. Uma skill que exija **saída estruturada** (Capítulo 3): por exemplo, extrair tarefas em JSON. Como o agente chama `extrair` a partir do loop?
3. Um comando `/skill nome` no assistente que carrega a skill à força, sem depender do modelo escolher.
4. Registre no trace quais skills foram carregadas e escreva um teste que conte quantas vezes cada uma foi usada numa sessão.

## Checklist

- [ ] Você explica divulgação progressiva e por que ela economiza contexto.
- [ ] Você escreveu uma skill sua e testou com cinco formulações.
- [ ] Você sabe por que uma skill não amplia as permissões do agente.
- [ ] Você sabe corrigir uma skill que não dispara (a descrição) e uma que dispara mas não é seguida (o corpo).
