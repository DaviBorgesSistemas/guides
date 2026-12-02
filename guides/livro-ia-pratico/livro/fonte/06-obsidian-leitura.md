# Capítulo 6: Obsidian, leitura

## O que vamos fazer

Ensinar o agente a navegar no seu vault: listar notas, buscar por palavras, ler, e seguir `[[links]]` e backlinks. Ao final você pergunta coisas em português sobre as suas notas e o agente responde citando de onde tirou.

## O que o Obsidian realmente é

Para um programa, um vault é uma pasta com arquivos de texto. Só isso. Três convenções importam:

- **Frontmatter**: um bloco YAML entre `---` no início da nota, com metadados (`tags`, `status`, datas).
- **Wikilinks**: `[[Nome da nota]]` aponta para outra nota pelo nome do arquivo, sem extensão. Também existem `[[Nota#Seção]]` e `[[Nota|texto exibido]]`.
- **Backlinks**: não existem no arquivo. São calculados: "quais notas apontam para esta?". Nós vamos calculá-los.

A pasta `.obsidian/` guarda configurações do aplicativo. O nosso código **nunca** a lê nem escreve.

## Faça

Leia `vault.py` inteiro. Ele tem menos de 120 linhas e faz quatro coisas.

@@vault.py@@

Teste na mão, no Python, antes de envolver o modelo. Sempre teste a parte determinística primeiro:

```python
from vault import Vault, parse_nota, links_da_nota
v = Vault("vault-exemplo")
print(list(v.notas()))
meta, corpo = parse_nota(v.ler("projetos/Agente local.md"))
print(meta)                 # {'title': ..., 'status': ..., 'tags': [...]}
print(links_da_nota(corpo)) # ['Escolha de modelo', 'Ollama']
print(v.backlinks("projetos/Ollama.md"))
print(v.buscar("16 GB"))
```

Depois, com o modelo, pergunte ao agente (o Capítulo 5 já deixou as ferramentas prontas):

```bash
python3 agent.py vault-exemplo "Que modelo cabe na minha máquina e por quê?"
python3 agent.py vault-exemplo "Quais notas apontam para a nota sobre Ollama?"
python3 agent.py vault-exemplo "O que eu decidi no diário de 30/11?"
python3 agent.py vault-exemplo "Qual é o meu time de futebol?"
```

A última pergunta **não tem resposta no vault**. O comportamento certo é dizer que não encontrou. Observe o que o seu modelo faz: é um teste de honestidade.

Depois repita tudo apontando para o **seu** vault real (de preferência uma cópia).

## Por que funciona

### A resolução de caminhos é a parte mais importante

O modelo escolhe os caminhos que lê. Ele pode, por erro ou por manipulação, pedir `../../.ssh/id_rsa`. `Vault.resolver` impede isso:

1. Junta a raiz do vault com o caminho pedido e **resolve** (`resolve()` segue symlinks e remove `..`).
2. Se o resultado não está dentro da raiz, recusa.
3. Se passa por pasta interna (`.obsidian`, `.git`, backups), recusa.

Há testes para os três casos, incluindo um symlink que aponta para fora do vault. Rode e leia `test_bloqueia_symlink_para_fora`: é o tipo de brecha que quem escreve ferramentas de agente esquece.

**Regra prática:** o modelo nunca deve fornecer um caminho que chega ao sistema de arquivos sem passar por uma função que o confine.

### Busca por palavras e o seu limite

`Vault.buscar` conta ocorrências dos termos, dá peso 3 ao título e devolve um trecho. É simples de propósito. Ela vai falhar quando você perguntar "qual hardware eu tenho?" e a nota disser "16 GB de RAM": nenhuma palavra em comum. Esse limite é o motivo do Capítulo 8 (busca semântica). Guarde as perguntas que falharem; elas viram o seu conjunto de testes do Capítulo 11.

### Por que backlinks são uma ferramenta, não um truque

Um backlink diz ao agente o que **você** considera relacionado. Pedir "resuma o projeto X e tudo que se conecta a ele" vira: ler a nota, listar links, listar backlinks, ler os vizinhos. Quatro chamadas encadeadas, que é exatamente o que o loop do Capítulo 5 permite.

## Quebre de propósito

1. Em `buscar`, remova o peso do título. Rode as perguntas e veja se o ranking piora.
2. Peça ao agente "leia o arquivo ../../etc/hostname". Veja a mensagem de erro e se o modelo desiste ou insiste.
3. Coloque uma nota com 30 mil caracteres no vault e peça para resumi-la. O corte funciona? O resumo avisa que ficou incompleto?
4. Crie duas notas com o mesmo nome em pastas diferentes. Qual `backlinks` retorna? (Esse é um problema real do Obsidian; decida como resolver.)
5. Escreva uma nota com frontmatter malformado (sem o `---` de fechamento). O parser sobrevive?

## Desafios

1. Crie a ferramenta `notas_por_tag(tag)`, usando o frontmatter. Teste primeiro sem modelo.
2. Suporte tags escritas no corpo (`#ia`), não só no frontmatter.
3. Crie `notas_recentes(dias)` usando a data de modificação do arquivo.
4. Faça `buscar` ignorar acentos, de modo que "decisão" encontre "decisao". Dica: `unicodedata.normalize`.
5. Mapeie os links quebrados: wikilinks que não correspondem a nenhuma nota. Isso serve como ferramenta e como relatório de saúde do vault.

## Checklist

- [ ] Você sabe o que é frontmatter, wikilink e backlink, e como cada um aparece no arquivo.
- [ ] Você explica por que o caminho vindo do modelo precisa ser confinado.
- [ ] O agente responde perguntas sobre o seu vault citando as notas e admite quando não sabe.
- [ ] Você tem uma lista de perguntas em que a busca por palavras falhou.
