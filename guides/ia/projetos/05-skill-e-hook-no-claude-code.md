# Projeto 5: Skill e hook no Claude Code

*Objetivo: automatizar a revisão dos guias deste repositório no Claude Code com quatro peças que se complementam: uma skill (`revisar-guia`), um hook PostToolUse que valida o Markdown após cada edição, um subagente (`revisor-de-guias`) e um comando de atalho (`/revisar`). Tempo estimado: 1,5 a 2 horas. Nível: intermediário. Pré-requisitos: Claude Code instalado, Python 3.10+ e Node.js (o validador do repositório é em Node). Capítulos relacionados: [MCP, Skills e extensões](../08-mcp-skills-e-extensoes.md), [Harness de agentes](../07-harness-de-agentes.md), [Agentes e tool use](../06-agentes-e-tool-use.md) e [Segurança e guardrails](../10-seguranca-e-guardrails.md).*

O capítulo [MCP, Skills e extensões](../08-mcp-skills-e-extensoes.md) compara skills, comandos, hooks e subagentes. Aqui você usa os quatro num problema real e pequeno: manter os guias do repositório consistentes. A pergunta que guia o projeto é a do capítulo: **o que deve ser garantido (hook), o que deve ser orientado (skill), o que deve rodar isolado (subagente) e o que o usuário aciona à mão (comando)?** Se quiser expor os guias para outros clientes, veja o [Projeto 4](04-servidor-mcp-dos-guias.md).

## 1. Objetivo e resultado final

Ao final, estes quatro comportamentos funcionam:

```text
você> /revisar guides/ia/04-rag.md
  (o Claude delega ao subagente revisor-de-guias, que aplica a skill)

Arquivo: guides/ia/04-rag.md
Validador: OK
Achados:
1. [baixo] seção 8.3: ...
Veredito: aprovado com ajustes
```

```text
você> corrija o título do guia X      (o Claude edita um .md em guides/)
  hook PostToolUse: "Validacao de guides/ia/x.md falhou: - 5: bloco de codigo sem linguagem"
  (o Claude lê o erro e corrige na mesma volta)
```

| Peça | Quem aciona | Natureza | Por que existe |
|---|---|---|---|
| Skill `revisar-guia` | O modelo (pela descrição) ou você (`/revisar-guia`) | Orientação + script | Receita de revisão reutilizável |
| Hook PostToolUse | O harness, após `Edit`/`Write` | Determinístico | **Garante** a validação; o modelo não "esquece" |
| Subagente `revisor-de-guias` | O modelo ou você (`@agent-...`) | Contexto isolado, só leitura | Revisão independente sem poluir a conversa |
| Comando `/revisar` | Você | Atalho | Um comando para o fluxo todo |

## 2. Pré-requisitos e o que foi validado

Você precisa do Claude Code, de Python 3.10+, de Node.js e deste repositório (o validador está em `scripts/check-guides`, que só usa Node, sem dependências).

Formatos de frontmatter, locais de arquivos, estrutura de hooks e códigos de saída foram conferidos na documentação oficial do Claude Code (páginas de skills, subagentes e hooks) ao escrever este tutorial. Isso muda com as versões: onde algo é incerto, está marcado "(confira na documentação)".

O que foi efetivamente executado:

- `validar.py` e `validar-md.py` rodaram num repositório de teste temporário (com cópia do `check-guides`) contra um guia correto e um guia com problemas (H1 duplicado, bloco sem linguagem, link quebrado): saída e códigos de saída (0 e 2) conforme descrito.
- O hook foi exercitado alimentando-o com o JSON do evento (Git Bash e PowerShell via `cmd /c`), inclusive evento inválido, arquivo que não é `.md` e caminho com acento.
- Os frontmatters YAML da skill, do subagente e do comando foram lidos com um parser YAML, e o JSON do `settings.json` foi validado.
- **Não executado**: o Claude Code em si (disparo real da skill, do hook, do subagente e do comando), por exigir uma sessão interativa autenticada. As seções de teste (9) dizem como você mesmo confirma cada peça.

## 3. Onde cada arquivo vai: projeto x usuário

O Claude Code procura cada tipo de extensão em dois lugares principais:

| Peça | No projeto (versionável, vale para quem clonar) | No usuário (só você, todos os projetos) |
|---|---|---|
| Skill | `.claude/skills/<nome>/SKILL.md` | `~/.claude/skills/<nome>/SKILL.md` |
| Subagente | `.claude/agents/<nome>.md` | `~/.claude/agents/<nome>.md` |
| Comando | `.claude/commands/<nome>.md` | `~/.claude/commands/<nome>.md` |
| Hook | `.claude/settings.json` (compartilhado) ou `.claude/settings.local.json` (pessoal, fora do git) | `~/.claude/settings.json` |

No Windows, `~` é a sua pasta de usuário (`C:\Users\<voce>`). Em conflito de nomes, a precedência (confira na documentação) é: para skills, nível corporativo > pessoal > projeto; para subagentes, projeto > usuário.

**Regra prática**: o que depende do repositório (como o script que chama `scripts/check-guides`) vai no **projeto**; o que é preferência sua (um atalho genérico, um estilo de resposta) vai no **usuário**. Aqui tudo é do projeto, para o time inteiro se beneficiar. Estrutura final:

```text
repo/
├── guides/                            # os guias (já existe)
├── scripts/check-guides/              # validador (já existe)
└── .claude/
    ├── settings.json                  # + bloco "hooks"
    ├── hooks/validar-md.py            # hook
    ├── commands/revisar.md            # comando /revisar
    ├── agents/revisor-de-guias.md     # subagente
    └── skills/revisar-guia/
        ├── SKILL.md                   # a skill
        └── scripts/validar.py         # script de apoio
```

## 4. O script de apoio: `validar.py`

Comece pelo que é **determinístico**: um script que valida o guia. Skill e hook vão reutilizá-lo, então a lógica fica num lugar só. Ele faz duas coisas: regras estruturais rápidas em Python (H1 único na primeira linha, blocos de código com linguagem, seções H2 numeradas) e a checagem de links do `check-guides` (Node), filtrando só as linhas do arquivo em questão, porque o validador do repositório trabalha com **pastas**, não com arquivos.

Crie `.claude/skills/revisar-guia/scripts/validar.py`:

```python
# .claude/skills/revisar-guia/scripts/validar.py
"""Valida um guia Markdown. Uso: python validar.py guides/ia/04-rag.md

Saida: lista de problemas (uma por linha) ou "OK". Exit code 0 = sem problemas, 1 = com problemas.
"""
import os
import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(os.environ.get("CLAUDE_PROJECT_DIR") or Path(__file__).resolve().parents[4]).resolve()
CHECK = RAIZ / "scripts" / "check-guides" / "check-guides.mjs"


def checar_estrutura(arquivo: Path) -> list[str]:
    """Regras locais (rapidas, sem Node): H1 unico na 1a linha, cercas com linguagem, H2 numerado."""
    problemas = []
    linhas = arquivo.read_text(encoding="utf-8").splitlines()
    if not linhas or not linhas[0].startswith("# "):
        problemas.append("1: a primeira linha deve ser o titulo H1 ('# Titulo')")
    em_codigo, h1, h2 = False, 0, []
    for n, linha in enumerate(linhas, 1):
        m = re.match(r"^\s{0,3}(```+|~~~+)(.*)$", linha)
        if m:
            if not em_codigo:
                em_codigo = True
                if not m.group(2).strip():
                    problemas.append(f"{n}: bloco de codigo sem linguagem")
            elif not m.group(2).strip():
                em_codigo = False
            continue
        if em_codigo:
            continue
        if linha.startswith("# "):
            h1 += 1
        elif linha.startswith("## "):
            h2.append((n, linha[3:].strip()))
    if h1 != 1:
        problemas.append(f"1: esperado exatamente 1 H1, encontrei {h1}")
    if em_codigo:
        problemas.append("fim: cerca de codigo nunca fechada")
    sem_numero = [(n, t) for n, t in h2 if not re.match(r"\d+\.\s", t)]
    if h2 and len(sem_numero) > 3:  # Resumo/Checklist/Proximos passos ficam sem numero
        for n, t in sem_numero[:5]:
            problemas.append(f"{n}: secao H2 sem numero: '{t}'")
    return problemas


def checar_links(arquivo: Path) -> list[str]:
    """Roda o validador do repo (Node, so a checagem de links) na pasta do arquivo e filtra so as linhas dele."""
    if not CHECK.exists():
        return [f"aviso: {CHECK} nao encontrado; pulei a checagem de links"]
    r = subprocess.run(
        ["node", str(CHECK), str(arquivo.parent), "--only=links"],
        cwd=RAIZ, capture_output=True, text=True, encoding="utf-8", timeout=60,
    )
    alvo = arquivo.resolve().relative_to(RAIZ).as_posix()
    return [l.strip() for l in r.stdout.splitlines() if alvo in l]


def validar(caminho: str) -> list[str]:
    arquivo = (RAIZ / caminho).resolve() if not Path(caminho).is_absolute() else Path(caminho).resolve()
    if arquivo.suffix != ".md" or not arquivo.is_file():
        return [f"'{caminho}' nao e um arquivo .md existente"]
    if RAIZ not in arquivo.parents:
        return [f"'{caminho}' esta fora do repositorio"]
    return checar_estrutura(arquivo) + checar_links(arquivo)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("uso: python validar.py <arquivo.md>")
    achados = validar(sys.argv[1])
    print("\n".join(achados) if achados else "OK")
    sys.exit(1 if achados else 0)
```

Pontos de atenção:

- **Raiz do repositório**: vem de `CLAUDE_PROJECT_DIR` (o Claude Code exporta essa variável para hooks) ou, na falta dela, de quatro níveis acima do script. Assim o script funciona dentro e fora do Claude Code.
- **Por que o filtro `alvo in l`?** O `check-guides` varre a pasta inteira (e acusa problemas de outros arquivos, como links ainda não criados em arquivos vizinhos). Mostrar ao Claude problemas que não são do arquivo editado o levaria a "consertar" o que não deve.
- **Exit code**: 0 sem problemas, 1 com problemas. Quem chama decide o que fazer.
- **Sem dependências**: só biblioteca padrão e `node`.

Teste agora, antes de ligar qualquer coisa ao Claude Code (a partir da raiz do repositório):

```bash
python .claude/skills/revisar-guia/scripts/validar.py guides/ia/04-rag.md
```

Windows (PowerShell):

```powershell
python .claude\skills\revisar-guia\scripts\validar.py guides\ia\04-rag.md
```

```text
OK
```

Em um guia com problemas, a saída é uma linha por problema (exemplo do repositório de teste):

```text
5: bloco de codigo sem linguagem
1: esperado exatamente 1 H1, encontrei 2
guides/ia/outro.md:11 -> nao-existe.md (arquivo não existe)
```

💡 No Linux/macOS o executável costuma ser `python3`; se `python` não existir, ajuste os comandos deste tutorial (ou crie um alias).

## 5. A skill `revisar-guia`

Uma skill é uma pasta com um `SKILL.md`: frontmatter YAML + instruções em Markdown. O Claude vê só o **nome e a descrição** de cada skill (sempre no contexto); o corpo só é carregado quando a skill é acionada ([progressive disclosure](../08-mcp-skills-e-extensoes.md)). Por isso a **descrição é o gatilho**.

Crie `.claude/skills/revisar-guia/SKILL.md`:

````markdown
---
name: revisar-guia
description: Revisa um guia Markdown deste repositório (pasta guides/) quanto a estrutura (H1 único, seções numeradas, blocos de código com linguagem, Resumo/Checklist/Próximos passos), links relativos e qualidade técnica. Use quando o usuário pedir para "revisar guia", "revisar capítulo", "checar o markdown", "validar o guia" ou citar um arquivo .md de guides/ para revisão.
argument-hint: [caminho-do-guia]
allowed-tools: Bash(python ${CLAUDE_SKILL_DIR}/scripts/validar.py *) Read Grep
---

# Revisar guia

Revise o guia indicado em `$ARGUMENTS` (caminho relativo à raiz do repositório, por exemplo `guides/ia/04-rag.md`). Se nenhum caminho foi informado, pergunte qual guia revisar e pare.

## Passos

1. **Validação automática.** Execute `python ${CLAUDE_SKILL_DIR}/scripts/validar.py $ARGUMENTS` e guarde a saída. O script verifica H1, blocos sem linguagem, numeração de seções e links relativos quebrados. Não repita à mão o que ele já checa.
2. **Leia o guia inteiro** com a ferramenta Read (em partes, se for grande).
3. **Aplique o checklist abaixo** e anote cada problema com o número da linha ou o título da seção.
4. **Responda** no formato da seção "Formato do relatório".

## Checklist

- Exatamente um H1, na primeira linha, seguido de uma linha em itálico (objetivo, tempo, nível, pré-requisitos).
- Seções H2 numeradas; as finais são "Resumo", "Checklist de conclusão" e "Próximos passos".
- Todo bloco de código tem linguagem; comandos de terminal aparecem para Windows (PowerShell) e Linux/macOS quando diferem.
- Links relativos apontam para arquivos inteiros que existem (sem âncora de outro arquivo).
- Afirmações técnicas conferem com o restante do repositório; fatos voláteis (versões, modelos, flags) usam placeholders ou "confira na documentação".
- Saídas esperadas estão em blocos `text`; nada de emojis além de ⚠️ e 💡.

## Formato do relatório

```text
Arquivo: <caminho>
Validador: OK | <N problemas>
Achados:
1. [alto|médio|baixo] <seção ou linha>: <problema>. Sugestão: <correção>.
Veredito: aprovado | aprovado com ajustes | reprovado
```

## Regras

- **Não edite** o guia: apenas reporte. Edite só se o usuário pedir depois.
- Cite sempre a localização de cada achado; sem localização, não é achado.
- Se o script falhar por falta de Node ou Python, diga isso e siga só com o checklist manual.
- Se o arquivo não estiver em `guides/`, avise e pergunte antes de continuar.
````

Campos do frontmatter usados (confira a lista completa e as regras na documentação de skills):

| Campo | Função |
|---|---|
| `name` | Nome do comando (`/revisar-guia`); por padrão, o nome da pasta |
| `description` | O que faz **e quando usar**, com as frases que o usuário diria. Ponha o caso principal no começo: a descrição é truncada na listagem (limite na casa de 1.500 caracteres) |
| `argument-hint` | Dica de autocompletar ao digitar `/revisar-guia` |
| `allowed-tools` | Ferramentas liberadas sem pedir permissão **enquanto a skill roda**. Aqui: só o nosso script (padrão exato do comando) e leitura |

No corpo: `$ARGUMENTS` é substituído pelo que você digita depois do nome; `${CLAUDE_SKILL_DIR}` é a pasta da skill (por isso o script é achado de qualquer diretório). Repare em três decisões de design: o passo 1 usa o **script** para o que é mecânico, os passos seguintes pedem **julgamento** (o que só o modelo faz), e a seção "Regras" diz o que **não** fazer (editar) e quando parar e perguntar.

⚠️ Uma skill pode executar scripts e seguir instruções: trate como código. Revise skills de terceiros antes de instalar ([capítulo de MCP, seção de skills](../08-mcp-skills-e-extensoes.md)).

## 6. O subagente `revisor-de-guias`

Um subagente é um agente com **contexto, prompt e ferramentas próprios**. Vale a pena aqui porque revisar um guia de 900 linhas enche o contexto; o subagente faz o trabalho pesado e devolve só o relatório. Também é **somente leitura** por construção: a lista `tools` não inclui `Edit` nem `Write`.

Crie `.claude/agents/revisor-de-guias.md`:

```markdown
---
name: revisor-de-guias
description: Revisor de guias Markdown do repositório. Use proativamente depois que um guia em guides/ for criado ou alterado, ou quando o usuário pedir uma revisão independente de um ou vários guias. Somente leitura.
tools: Read, Grep, Glob, Bash
model: inherit
---

Você é um revisor técnico de guias em Markdown, em português do Brasil. Seu trabalho é encontrar problemas, não corrigi-los.

Ao ser invocado:

1. Identifique os guias a revisar (os caminhos recebidos; se vier uma pasta, use Glob em `*.md`).
2. Para cada guia, rode `python .claude/skills/revisar-guia/scripts/validar.py <caminho>` e leia a saída.
3. Leia o guia e aplique o checklist da skill `revisar-guia` (estrutura, blocos de código, links, correção técnica, coerência com os demais guias).
4. Devolva um relatório curto por guia: veredito, lista de achados com localização (seção ou linha), severidade e sugestão de correção.

Regras:

- Nunca edite ou crie arquivos. Use Bash apenas para o script de validação e para leitura (`git diff`, `git log`).
- Não invente: se não conseguiu verificar algo, diga "não verifiquei".
- Seja conciso: no máximo 10 achados por guia, os mais graves primeiro.
- O contexto da conversa principal não é visível para você; trabalhe só com o que foi passado no pedido e com os arquivos.
```

- `name` e `description` são os únicos campos obrigatórios; a descrição diz **quando delegar** ("use proativamente depois que um guia for alterado"). Para o Claude tender a delegar sozinho, ela deve ser específica.
- `tools` é uma allowlist; se omitida, o subagente herda todas as ferramentas. Prefira sempre restringir.
- `model: inherit` usa o mesmo modelo da conversa; também é possível fixar um modelo mais barato para revisões (confira os valores aceitos na documentação).
- O corpo é o **prompt de sistema** do subagente. Ele não vê a sua conversa: tudo que precisa vem do pedido e dos arquivos. É o custo do isolamento ([Agentes e tool use](../06-agentes-e-tool-use.md)).

Como invocar: por linguagem natural ("use o revisor-de-guias para ..."), por @-menção (`@agent-revisor-de-guias`) ou delegação automática pela descrição. Se você criou a **primeira** pasta `.claude/agents/` com a sessão aberta, reinicie o Claude Code.

## 7. O comando de atalho `/revisar`

Comandos personalizados são arquivos Markdown em `.claude/commands/`: o nome do arquivo vira o comando e o corpo é o prompt. (Em versões recentes, comandos e skills foram aproximados: a própria skill já responde a `/revisar-guia`; o comando existe aqui para amarrar skill **e** subagente num atalho curto.)

Crie `.claude/commands/revisar.md`:

```markdown
---
description: Revisa um guia com a skill revisar-guia, delegando ao subagente revisor-de-guias
argument-hint: [caminho-do-guia]
---

Use o subagente `revisor-de-guias` para revisar o guia `$ARGUMENTS`, aplicando a skill `revisar-guia`.

Quando ele responder, mostre o relatório sem reescrevê-lo e destaque em uma linha o veredito. Não edite nenhum arquivo; pergunte se devo aplicar as correções sugeridas.
```

Uso: `/revisar guides/ia/04-rag.md`. Note que o comando só descreve o fluxo; a inteligência está na skill e no subagente. Um comando de uma linha que aponta para eles é fácil de manter.

## 8. O hook PostToolUse: validar após cada edição

Skills e subagentes dependem de o modelo decidir usá-los. Um **hook** não: é um comando que o harness executa em um evento, sempre ([Harness de agentes](../07-harness-de-agentes.md)). O `PostToolUse` roda **depois** que uma ferramenta termina; o casamento é pelo nome da ferramenta (`matcher`). O comando recebe o evento como JSON no **stdin** (com `tool_name` e `tool_input.file_path` para `Edit` e `Write`) e se comunica por **código de saída**:

| Código | Significado |
|---|---|
| `0` | Sucesso; nada é mostrado ao Claude |
| `2` | Erro bloqueante: o **stderr é devolvido ao Claude** (no `PostToolUse` a edição já aconteceu; o Claude vê a mensagem e reage) |
| outro | Erro não bloqueante: aparece no transcript, mas o Claude **não** recebe o stderr |

Por isso o script usa `2`, não `1`. (Há também uma saída em JSON com `decision`/`reason`; use uma forma ou a outra, não as duas. Confira na documentação.)

Crie `.claude/hooks/validar-md.py`:

```python
# .claude/hooks/validar-md.py
"""Hook PostToolUse (Edit|Write): valida guias .md apos cada edicao.

Entrada: JSON do evento no stdin. Saida: exit 0 (ok/ignorado) ou exit 2 com o motivo no stderr.
"""
import json
import os
import sys
from pathlib import Path

RAIZ = Path(os.environ.get("CLAUDE_PROJECT_DIR") or Path(__file__).resolve().parents[2]).resolve()
sys.path.insert(0, str(RAIZ / ".claude" / "skills" / "revisar-guia" / "scripts"))
from validar import validar  # noqa: E402  (reutiliza a logica da skill)

try:
    evento = json.loads(sys.stdin.buffer.read().decode("utf-8"))  # utf-8 explicito (Windows)
    caminho = Path(evento["tool_input"]["file_path"]).resolve()
except (ValueError, KeyError, OSError):
    sys.exit(0)  # evento inesperado: nao atrapalhe o agente

guides = RAIZ / "guides"
if caminho.suffix != ".md" or guides not in caminho.parents or not caminho.is_file():
    sys.exit(0)  # so nos interessam guias existentes

problemas = validar(str(caminho))
if problemas:
    print(f"Validacao de {caminho.relative_to(RAIZ).as_posix()} falhou:", file=sys.stderr)
    for p in problemas:
        print(f"  - {p}", file=sys.stderr)
    print("Corrija os problemas acima.", file=sys.stderr)
    sys.exit(2)  # exit 2 = o stderr volta para o Claude
sys.exit(0)
```

Decisões do script:

- **Filtra cedo**: só arquivos `.md` existentes dentro de `guides/`; o resto sai com `0` em microssegundos.
- **Falha aberta**: JSON inválido ou campo ausente vira `exit 0`. Um hook com defeito não deve travar o seu trabalho.
- **UTF-8 explícito** (`sys.stdin.buffer`): o Windows decodifica o stdin com a página de código local, e um caminho com acento (como `C:\Users\Davi Cezário`) viraria lixo, o arquivo "não existiria" e o hook passaria em silêncio. Isso aconteceu nos testes deste tutorial.
- **Reuso**: importa `validar` da skill; uma regra, dois consumidores.

Agora ligue o hook em `.claude/settings.json`. O repositório já tem esse arquivo com `permissions`; **acrescente** a chave `hooks` ao lado, sem apagar o que existe:

```json
{
  "permissions": {
    "allow": []
  },
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "python",
            "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/validar-md.py"],
            "timeout": 30
          }
        ]
      }
    ]
  }
}
```

(O bloco `permissions` acima está vazio só para o exemplo; mantenha o seu.) A estrutura tem três níveis: **evento**, **grupo com `matcher`** e **handler**. `Edit|Write` lista nomes exatos de ferramentas; `timeout` é em segundos. Com `args`, o campo `command` é o executável e não há shell no meio (mais seguro com caminhos com espaços); a forma antiga em uma única string também existe: `"command": "python \"$CLAUDE_PROJECT_DIR/.claude/hooks/validar-md.py\""` (confira na documentação qual a sua versão aceita). Se `python` não existir no seu sistema, use `python3` ou `py`.

💡 O hook roda a cada edição, inclusive no meio de um guia ainda incompleto (por exemplo, antes de o Claude escrever o "Resumo"). Isso gera mensagens que o Claude vai tentar "corrigir" cedo demais. Duas saídas: restringir a `Write` (arquivo completo) ou aceitar o ruído até o fim da edição. Há ainda um campo opcional `if` (filtro por regra de permissão, como `Edit(guides/**/*.md)`) para nem iniciar o processo em outros arquivos (confira na documentação).

⚠️ Um hook executa comandos com as **suas** permissões, automaticamente. Revise hooks de `settings.json` que vierem de terceiros ou de um PR ([segurança](../10-seguranca-e-guardrails.md)).

## 9. Testar cada peça

Teste de baixo para cima: do mais determinístico ao mais dependente do modelo.

**9.1 Script** (seção 4): rode `validar.py` em um guia bom e em um ruim. Para ter um ruim, crie temporariamente `guides/ia/exemplo-ruim.md` (apague no fim; o validador de links espera que ele esteja dentro do repositório):

````markdown
# Exemplo ruim

## 1. Seção

```
bloco sem linguagem
```

# Segundo H1
````

**9.2 Hook, sem o Claude Code**: simule o evento. Em Linux/macOS ou Git Bash:

```bash
echo '{"tool_name":"Write","tool_input":{"file_path":"'"$PWD"'/guides/ia/exemplo-ruim.md"}}' \
  | python .claude/hooks/validar-md.py
echo "exit=$?"
```

Windows (PowerShell). ⚠️ Não use `echo ... | python`: o PowerShell 5.1 recodifica o texto enviado pelo pipe e quebra acentos no caminho. Grave o JSON em UTF-8 sem BOM e redirecione com `cmd`:

```powershell
$ev = '{"tool_name":"Write","tool_input":{"file_path":"' + ((Get-Location).Path -replace '\\','/') + '/guides/ia/exemplo-ruim.md"}}'
[System.IO.File]::WriteAllText("evento.json", $ev, (New-Object System.Text.UTF8Encoding($false)))
cmd /c "python .claude\hooks\validar-md.py < evento.json"
"exit=$LASTEXITCODE"
Remove-Item evento.json
```

```text
Validacao de guides/ia/exemplo-ruim.md falhou:
  - 5: bloco de codigo sem linguagem
  - 1: esperado exatamente 1 H1, encontrei 2
Corrija os problemas acima.
exit=2
```

Com um arquivo que não é `.md`, ou um guia correto, a saída é vazia e `exit=0`.

**9.3 Hook, no Claude Code**: com o `settings.json` salvo, peça ao Claude "crie `guides/ia/exemplo-ruim.md` com dois títulos H1 e um bloco de código sem linguagem". Se tudo estiver ligado, após o `Write` você verá o resultado do hook (o erro `2` aparece para o Claude, que normalmente corrige em seguida). Se nada acontecer, vá para a seção 10. Apague o arquivo de exemplo depois. A listagem dos hooks ativos fica no comando `/hooks` (confira na documentação).

**9.4 Skill**: digite `/revisar-guia guides/ia/04-rag.md`. A skill deve carregar, rodar o script e responder no formato do relatório. Depois teste o **disparo automático** com frases naturais, sem o comando: "revisa o guia guides/ia/04-rag.md" (deve acionar) e "explica o que é RAG" (**não** deve). Testar o negativo é tão importante quanto o positivo: descrição ampla demais faz a skill disparar fora de hora.

**9.5 Subagente**: "use o subagente revisor-de-guias para revisar guides/ia/06-agentes-e-tool-use.md". Confirme que a conversa mostra a delegação e que ele **não** edita nada.

**9.6 Comando**: `/revisar guides/ia/04-rag.md` deve disparar o fluxo completo.

## 10. Depuração: quando algo não dispara

### 10.1 A skill não dispara sozinha

A skill funciona com `/revisar-guia` mas o Claude não a usa quando você pede em linguagem natural? Quase sempre é a **descrição**. Verifique, nesta ordem:

1. **Frontmatter válido.** O `---` de abertura precisa estar na **primeira linha**; YAML inválido faz a skill carregar sem campos (e nomes de campo errados são ignorados em silêncio). Confira a grafia: `allowed-tools`, `argument-hint`.
2. **A descrição diz *quando* usar?** "Revisa guias" é fraca. Melhor: o que faz + as frases do usuário ("revisar guia", "checar o markdown", um caminho em `guides/`). Ponha o caso principal **primeiro**.
3. **Está estreita demais ou ampla demais?** Estreita: nunca casa. Ampla ("ajuda com documentos"): dispara em tudo. Ajuste e teste com 5 frases que devem acionar e 5 que não.
4. **Está visível?** Pergunte "quais skills você tem disponíveis?". Se ela não aparece, a pasta está no lugar errado (o caminho é `.claude/skills/<nome>/SKILL.md`, com o arquivo chamado exatamente `SKILL.md`) ou a sessão não a carregou. As edições de `SKILL.md` valem na hora, mas se você criou a pasta `skills/` **durante** a sessão, rode `/reload-skills` (ou reinicie).
5. **Está desativada?** `disable-model-invocation: true` impede o disparo automático (só você a chama). Regras `Skill(...)` em `permissions.deny` também escondem skills.
6. **Conflito de nome.** Outra skill de nível mais alto com o mesmo nome pode sobrepor a sua.
7. **Muitas skills.** As descrições disputam espaço no contexto; descrições longas e numerosas são truncadas.
8. **Logs.** `claude --debug` mostra o carregamento das skills (confira na documentação o que procurar).

Quando dispara mas faz coisa errada, o problema está no **corpo**: passos vagos, falta de exemplo, ausência de "o que não fazer".

### 10.2 O hook não roda ou não avisa

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| Nada acontece após editar | `settings.json` com JSON inválido ou hook em local errado | Valide o JSON; confira `/hooks`; reinicie a sessão se as configurações não recarregaram |
| O script roda mas o Claude não "vê" o erro | Saída com código `1` em vez de `2`; ou erro impresso no stdout | Use `exit 2` e escreva no **stderr** |
| Passa em silêncio em Windows | Caminho com acento lido com a codificação errada | Ler o stdin como UTF-8 (já feito) |
| `python` não encontrado | O Claude Code usa o PATH do ambiente dele | Use o caminho completo do Python ou `python3`/`py` |
| Roda em arquivo que não é guia | Filtro do script frouxo | O script já sai com `0` fora de `guides/` e de `.md` |
| Lento a cada edição | `check-guides` varre a pasta inteira | Aceitável (centenas de milissegundos); ou use o campo `if` |

Para depurar um hook, reproduza **fora** do Claude Code (seção 9.2), com o mesmo JSON. Se funciona lá e não funciona dentro, o problema é de configuração (local, `matcher`, PATH), não de lógica.

### 10.3 O subagente não é encontrado ou não é usado

- Arquivo sem `name`, com YAML inválido ou com `---` fora da primeira linha é ignorado em silêncio.
- Primeira pasta `.claude/agents/` criada com a sessão aberta: reinicie.
- Não delega sozinho: descrição genérica. Seja explícito sobre **quando** usar, ou chame por @-menção.

## 11. Compartilhar com o time

Tudo o que está em `.claude/` do projeto é **configuração versionável**: um `git clone` entrega skill, subagente, comando e hook a toda a equipe.

1. **Versione** `.claude/skills/`, `.claude/agents/`, `.claude/commands/`, `.claude/hooks/` e `.claude/settings.json`. **Não** versione `.claude/settings.local.json` (preferências e permissões pessoais): confirme que está no `.gitignore`.
2. **Dependências explícitas**: Python 3.10+ e Node.js. Documente no README do repositório (ou na descrição do PR) e deixe o script avisar quando faltar algo (o `validar.py` já avisa se `check-guides` não existir).
3. **Revise como código**: hooks e skills executam comandos. Trate mudanças em `.claude/` com o mesmo rigor de mudanças em `scripts/` (revisão de PR, sem segredos).
4. **Caminhos portáteis**: use `${CLAUDE_PROJECT_DIR}` e `${CLAUDE_SKILL_DIR}`, nunca caminhos absolutos da sua máquina.
5. **Multiplataforma**: se o time mistura Windows e Linux/macOS, o nome do executável Python pode divergir (`python`, `python3`, `py`). Uma solução é um wrapper que escolhe o disponível; outra é cada pessoa criar um alias.
6. **Distribuição maior**: para compartilhar entre vários repositórios, empacote como **plugin** (agrupa skills, agentes, comandos, hooks e servidores MCP; confira na documentação). O que é só seu fica em `~/.claude/`.
7. **Combine com MCP**: o servidor do [Projeto 4](04-servidor-mcp-dos-guias.md) pode ser registrado em `.mcp.json` ao lado destas peças.

## 12. Resumo

- Skill, hook, subagente e comando resolvem coisas diferentes: **orientar** (skill), **garantir** (hook), **isolar** (subagente) e **atalhar** (comando).
- Coloque a lógica determinística num script e faça skill e hook o reutilizarem.
- A descrição da skill é o gatilho: diga o que faz, quando usar, com as frases do usuário; teste casos positivos e negativos.
- No `PostToolUse`, `exit 2` devolve o stderr ao Claude; o hook não desfaz a edição.
- Leia o stdin do hook como UTF-8 e falhe aberto: um hook com defeito não pode travar o trabalho.
- Arquivos de projeto (`.claude/`) são versionáveis; `settings.local.json` e `~/.claude/` são pessoais.

## Checklist de conclusão

- [ ] `validar.py` imprime `OK` em um guia correto e lista problemas em um ruim.
- [ ] `/revisar-guia <guia>` carrega a skill e devolve um relatório no formato definido.
- [ ] Uma frase natural ("revisa o guia ...") aciona a skill, e uma pergunta não relacionada **não** aciona.
- [ ] O subagente `revisor-de-guias` aparece, é acionado e não edita arquivos.
- [ ] `/revisar <guia>` percorre o fluxo completo.
- [ ] O hook, alimentado com um JSON de evento, sai com `2` em guia ruim e `0` em guia bom.
- [ ] Editar um guia com problema no Claude Code faz o hook avisar, e o Claude corrige.
- [ ] Você sabe onde cada peça fica (projeto x usuário) e o que versionar.

## Próximos passos

- Acrescente ao `validar.py` regras próprias do seu time (por exemplo, exigir a linha em itálico logo após o H1) e veja skill e hook as herdarem.
- Crie um hook `PreToolUse` que bloqueie comandos perigosos, como no exemplo do [capítulo de harness](../07-harness-de-agentes.md).
- Experimente a skill com `context: fork` (executa em um subagente) e compare com o subagente explícito (confira na documentação).
- Veja o [Projeto 3](03-agente-assistente-de-arquivos.md) para construir à mão o loop que o Claude Code executa por baixo dessas peças.
- Revise a [segurança de skills e MCP de terceiros](../08-mcp-skills-e-extensoes.md) antes de instalar extensões de outras pessoas.
