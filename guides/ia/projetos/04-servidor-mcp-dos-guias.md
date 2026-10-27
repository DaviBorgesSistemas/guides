# Projeto 4: Servidor MCP dos guias

*Objetivo: criar um servidor MCP em Python que expõe os guias deste repositório (tools, resources e um prompt) e plugá-lo no Claude Code, no MCP Inspector e em outro cliente. Tempo estimado: 1,5 a 2 horas. Nível: intermediário. Pré-requisitos: Python 3.10+, Node.js (para o Inspector) e terminal. Capítulos relacionados: [MCP, Skills e extensões](../08-mcp-skills-e-extensoes.md), [Agentes e tool use](../06-agentes-e-tool-use.md), [Harness de agentes](../07-harness-de-agentes.md) e [Segurança](../10-seguranca-e-guardrails.md).*

O capítulo [MCP, Skills e extensões](../08-mcp-skills-e-extensoes.md) explica a teoria (host, client, server, primitivas, transportes). Aqui você constrói um servidor de verdade, pequeno e útil: qualquer cliente MCP passa a poder **buscar e ler os guias** do repositório sem copiar e colar nada. Na versão 2 você acrescenta a busca híbrida do [Projeto 1](01-chat-com-seus-documentos-rag.md).

## 1. Objetivo e resultado final

Ao final, em qualquer cliente MCP configurado, você poderá perguntar "o que os guias dizem sobre tool calling?" e o modelo chamará suas ferramentas:

```text
> o que os guias dizem sobre tool calling?

● guias - buscar_guias (MCP)(query: "tool calling")
  ⎿ ia/06-agentes-e-tool-use.md (Agentes e Tool Use) [pontos=...]
● guias - ler_guia (MCP)(caminho: "ia/06-agentes-e-tool-use.md")

Segundo ia/06-agentes-e-tool-use.md, tool calling é ...
```

O que o servidor expõe:

| Primitiva | Nome | Função |
|---|---|---|
| Tool | `listar_guias()` | Caminho e título de cada guia |
| Tool | `buscar_guias(query, limite)` | Busca por palavras, com trecho |
| Tool | `ler_guia(caminho, offset)` | Lê um guia (com truncamento e continuação) |
| Resource | `guia://indice` e `guia://{slug}` | Os guias como dados de contexto |
| Prompt | `revisar_guia(caminho)` | Receita reutilizável de revisão |

Decisões de projeto:

| Decisão | Escolha | Por quê |
|---|---|---|
| Transporte | stdio | O cliente inicia o servidor como processo filho: sem porta, sem autenticação |
| Acesso | Somente leitura | O servidor não tem nenhuma tool que escreva; o pior caso é vazar texto que já é seu |
| Fronteira de segurança | Dentro do servidor | Todo caminho vindo do modelo é validado ([capítulo de segurança](../10-seguranca-e-guardrails.md)) |
| Saída | Texto limitado | Evita encher o contexto do modelo (custo de contexto, no [capítulo de MCP](../08-mcp-skills-e-extensoes.md)) |

## 2. Pré-requisitos e o que foi validado

Você precisa de Python 3.10 ou superior, Node.js (só para o MCP Inspector) e este repositório clonado. Para usar no Claude Code, o CLI `claude` instalado.

O que foi efetivamente executado ao escrever este tutorial:

- O código do servidor e do cliente de teste foi extraído deste arquivo e executado contra a pasta `guides/` real deste repositório, em Windows, com `mcp` 1.30 e `mcp` 2.3 (instalados em ambientes virtuais temporários). Listou 3 tools, 1 prompt e 1 resource; a busca retornou resultados; o caminho `../../etc/passwd` foi recusado; a leitura de um guia grande foi truncada com instrução de continuação; o resource `guia://ia__04-rag` foi lido e `guia://..__..__x` foi recusado.
- O transporte `streamable-http` subiu e respondeu ao `initialize` em ambas as versões.
- **Não executado**: o MCP Inspector (interface web via `npx`), o `claude mcp add` e a configuração do Claude Desktop. Esses trechos seguem a documentação oficial consultada na hora da escrita; se algo divergir na sua versão, vale a documentação. A extensão `buscar_semantico` (seção 10.1) também não foi executada.

⚠️ O SDK Python mudou de API entre as versões 1.x e 2.x: na 1.x a classe é `FastMCP` (`mcp.server.fastmcp`); na 2.x ela se chama `MCPServer` (`mcp.server.mcpserver`). O código abaixo tenta as duas importações, então funciona nas duas. Confira a documentação do SDK e o guia de migração se usar uma versão diferente das testadas.

## 3. Estrutura de pastas e ambiente

O servidor fica dentro do próprio repositório, em `scripts/`, para que a configuração do Claude Code possa ser compartilhada com o time (veja a seção 7):

```text
repo/
├── guides/                 # os guias (já existe)
└── scripts/
    └── mcp-guias/
        ├── requirements.txt
        ├── servidor.py          # o servidor MCP
        └── testar_cliente.py    # teste programático via stdio
```

Linux/macOS:

```bash
mkdir -p scripts/mcp-guias && cd scripts/mcp-guias
python3 -m venv .venv
source .venv/bin/activate
```

Windows (PowerShell):

```powershell
mkdir scripts\mcp-guias; cd scripts\mcp-guias
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Crie o `requirements.txt` e instale:

```text
mcp[cli]
```

```bash
pip install -r requirements.txt
```

O extra `cli` traz o comando `mcp` (usado pelo `mcp dev`). Se preferir travar na API 1.x, use `mcp[cli]<2`. Adicione `.venv/` ao `.gitignore`.

## 4. O servidor, passo a passo

Antes do código, três ideias que explicam o desenho:

1. **A docstring vira a descrição da tool** e as anotações de tipo viram o schema de entrada. Escreva a docstring como instrução para o modelo: quando usar, o que retorna.
2. **Erros são texto acionável.** Em vez de levantar exceção, `ler_guia` devolve `Erro: ... Use listar_guias`, para que o modelo se corrija sozinho (mesma ideia do [loop de agente](../06-agentes-e-tool-use.md)).
3. **Nada de `print` no stdout.** No transporte stdio, o stdout é o canal do protocolo. Todo log vai para o stderr (seção 9).

Crie `scripts/mcp-guias/servidor.py`:

```python
# scripts/mcp-guias/servidor.py
import logging
import os
import re
import sys
from pathlib import Path

# O SDK mudou de nome entre versoes: v1 usa FastMCP, v2 usa MCPServer.
try:
    from mcp.server.mcpserver import MCPServer as Servidor  # mcp 2.x
except ImportError:
    from mcp.server.fastmcp import FastMCP as Servidor  # mcp 1.x

# stdio: stdout e o canal do protocolo. Logs SO no stderr.
logging.basicConfig(
    stream=sys.stderr,
    level=os.environ.get("LOG_LEVEL", "INFO"),
    format="%(asctime)s %(levelname)s %(message)s",
)
log = logging.getLogger("mcp-guias")

RAIZ = Path(
    os.environ.get("GUIAS_DIR") or Path(__file__).resolve().parents[2] / "guides"
).resolve()
MAX_CHARS = 20_000       # por chamada de ler_guia
MAX_RESULTADOS = 10      # por chamada de buscar_guias
IGNORAR = {".git", "node_modules", "img", "assets"}

mcp = Servidor("guias")


def _listar() -> list[Path]:
    achados = []
    for p in sorted(RAIZ.rglob("*.md")):
        rel = p.relative_to(RAIZ)
        if not IGNORAR.intersection(rel.parts):
            achados.append(p)
    return achados


def _rel(p: Path) -> str:
    return p.relative_to(RAIZ).as_posix()


def _resolver(caminho: str) -> Path:
    """Converte um caminho relativo em arquivo .md DENTRO de RAIZ, ou levanta ValueError."""
    p = (RAIZ / caminho.replace("\\", "/")).resolve()
    if not p.is_relative_to(RAIZ):
        raise ValueError("Caminho fora da pasta de guias.")
    if p.suffix.lower() != ".md":
        raise ValueError("So arquivos .md podem ser lidos.")
    if not p.is_file():
        raise ValueError(f"Guia '{caminho}' nao existe. Use listar_guias.")
    return p


def _titulo(texto: str, padrao: str) -> str:
    em_codigo = False
    for linha in texto.splitlines():
        if linha.startswith("```"):
            em_codigo = not em_codigo
        elif not em_codigo and linha.startswith("# "):
            return linha[2:].strip()
    return padrao


def _ler(p: Path) -> str:
    return p.read_text(encoding="utf-8", errors="replace")
```

Pontos de atenção neste trecho:

- `RAIZ` vem da variável `GUIAS_DIR` ou, por padrão, da pasta `guides/` do repositório (dois níveis acima do arquivo). Use `GUIAS_DIR` para apontar o servidor para outra pasta.
- `_resolver` é **a** fronteira de segurança: junta o caminho à raiz, **resolve** (`resolve()` segue `..` e links simbólicos) e só então verifica `is_relative_to(RAIZ)`. Um caminho absoluto como `C:/Windows/x.md` também falha, porque `RAIZ / "C:/Windows/x.md"` resolve para fora da raiz.
- `_titulo` ignora `# comentários` dentro de blocos de código, que não são títulos.

Agora as três tools. Acrescente ao mesmo arquivo:

```python
@mcp.tool()
def listar_guias() -> str:
    """Lista todos os guias do repositorio (caminho e titulo). Use antes de ler ou buscar,
    para conhecer os caminhos validos."""
    linhas = [f"- {_rel(p)} | {_titulo(_ler(p), p.stem)}" for p in _listar()]
    return f"{len(linhas)} guias:\n" + "\n".join(linhas)


@mcp.tool()
def buscar_guias(query: str, limite: int = 5) -> str:
    """Busca por palavras em todos os guias e devolve os mais relevantes, com um trecho.

    Args:
        query: Palavras-chave (ex.: "tool calling", "cr-touch nivelamento").
        limite: Maximo de guias retornados (1 a 10).
    """
    termos = [t for t in re.findall(r"\w+", query.lower()) if len(t) > 2]
    if not termos:
        return "Erro: informe ao menos uma palavra com 3+ letras."
    limite = max(1, min(limite, MAX_RESULTADOS))
    pontuados = []
    for p in _listar():
        texto = _ler(p)
        baixo = texto.lower()
        titulo = _titulo(texto, p.stem)
        pontos = sum(baixo.count(t) for t in termos)
        pontos += 10 * sum(t in titulo.lower() or t in p.name.lower() for t in termos)
        if pontos:
            pos = min((i for i in (baixo.find(t) for t in termos) if i >= 0), default=0)
            trecho = " ".join(texto[max(0, pos - 60): pos + 140].split())
            pontuados.append((pontos, _rel(p), titulo, trecho))
    if not pontuados:
        return f"Nenhum guia contem: {', '.join(termos)}."
    pontuados.sort(reverse=True)
    log.info("busca %r -> %d guias", query, len(pontuados))
    return "\n\n".join(
        f"{rel} ({titulo}) [pontos={pt}]\n  ...{trecho}..."
        for pt, rel, titulo, trecho in pontuados[:limite]
    )


@mcp.tool()
def ler_guia(caminho: str, offset: int = 0) -> str:
    """Le um guia em Markdown pelo caminho relativo (ex.: 'ia/04-rag.md').

    Args:
        caminho: Caminho como retornado por listar_guias ou buscar_guias.
        offset: Posicao (em caracteres) para continuar uma leitura truncada.
    """
    try:
        texto = _ler(_resolver(caminho))
    except ValueError as e:
        return f"Erro: {e}"
    offset = max(0, offset)
    pedaco = texto[offset: offset + MAX_CHARS]
    fim = offset + len(pedaco)
    if fim < len(texto):
        pedaco += f"\n\n[truncado: {fim}/{len(texto)} caracteres. Chame ler_guia com offset={fim}.]"
    return pedaco
```

Por que assim:

- **Busca simples de propósito.** Conta ocorrências das palavras e dá um bônus grande quando a palavra aparece no título ou no nome do arquivo. Não é semântica (isso é a v2), mas já resolve "onde está o guia sobre X". O `limite` é travado em 10 para que o modelo não peça 500 resultados.
- **Truncamento com continuação.** `ler_guia` devolve no máximo 20.000 caracteres e diz exatamente qual `offset` usar para continuar. O modelo lê o aviso e pede a próxima parte só se precisar. Sem isso, um guia de 50 mil caracteres consumiria o contexto inteiro.
- **Limites no topo do arquivo.** `MAX_CHARS` e `MAX_RESULTADOS` são fáceis de ajustar.

## 5. Resources e prompt

**Tools** são chamadas pelo modelo; **resources** são dados que o cliente ou o usuário anexa ao contexto (por exemplo, escolhendo um item de uma lista); **prompts** são receitas que o usuário aciona (no Claude Code aparecem como comandos). Veja a comparação no capítulo [MCP, Skills e extensões](../08-mcp-skills-e-extensoes.md).

Acrescente ao arquivo:

```python
def _slug(p: Path) -> str:
    return _rel(p).removesuffix(".md").replace("/", "__")


@mcp.resource("guia://indice")
def indice() -> str:
    """Indice de todos os guias, com o URI de cada um."""
    return "\n".join(f"guia://{_slug(p)}  {_rel(p)}" for p in _listar())


@mcp.resource("guia://{slug}")
def guia_como_resource(slug: str) -> str:
    """Um guia como resource (somente leitura). O slug usa '__' no lugar de '/'."""
    por_slug = {_slug(p): p for p in _listar()}  # so serve o que foi listado
    if slug not in por_slug:
        raise ValueError(f"Guia '{slug}' nao existe. Leia guia://indice.")
    return _ler(por_slug[slug])[: MAX_CHARS * 3]


@mcp.prompt()
def revisar_guia(caminho: str) -> str:
    """Pede a revisao de um guia pelo checklist do repositorio."""
    return (
        f"Leia o guia '{caminho}' com a ferramenta ler_guia e revise: "
        "1) exatamente um H1; 2) todo bloco de codigo com linguagem; "
        "3) secoes numeradas; 4) clareza e erros tecnicos. "
        "Responda com uma lista de achados (secao, problema, correcao sugerida)."
    )


if __name__ == "__main__":
    log.info("guias em %s (%d arquivos)", RAIZ, len(_listar()))
    mcp.run()  # transporte stdio por padrao
```

Duas observações de design:

- **Por que o slug com `__`?** Um parâmetro de URI do tipo `{slug}` casa só um segmento, sem barras. Trocar `/` por `__` (`ia/04-rag.md` vira `guia://ia__04-rag`) funciona igual nas duas versões do SDK. Além disso, o resource **não monta caminho de arquivo a partir da entrada**: ele só procura o slug num dicionário dos arquivos listados. Entrada maliciosa simplesmente não está no dicionário (testei `guia://..__..__x` e o servidor recusou).
- **Um prompt é texto, não ferramenta.** `revisar_guia` só devolve a instrução que será enviada ao modelo; quem lê o arquivo é a tool `ler_guia`. Assim o servidor continua somente leitura.

## 6. Testando sem cliente: um script e o Inspector

### 6.1 Teste programático (stdio)

O SDK traz o cliente. Crie `scripts/mcp-guias/testar_cliente.py`, que sobe o servidor como processo filho (exatamente como um cliente real faz) e exercita as tools:

```python
# scripts/mcp-guias/testar_cliente.py
import asyncio
import os
import sys
from pathlib import Path

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

SERVIDOR = Path(__file__).with_name("servidor.py")


async def main() -> None:
    # O cliente stdio NAO repassa todo o seu ambiente ao servidor: passe o que ele precisa.
    env = {k: os.environ[k] for k in ("GUIAS_DIR", "LOG_LEVEL") if k in os.environ}
    params = StdioServerParameters(command=sys.executable, args=[str(SERVIDOR)], env=env or None)
    async with stdio_client(params) as (leitura, escrita):
        async with ClientSession(leitura, escrita) as sessao:
            await sessao.initialize()
            tools = await sessao.list_tools()
            print("tools:", [t.name for t in tools.tools])
            prompts = await sessao.list_prompts()
            print("prompts:", [p.name for p in prompts.prompts])
            recursos = await sessao.list_resources()
            print("resources:", [str(r.uri) for r in recursos.resources])

            r = await sessao.call_tool("buscar_guias", {"query": "tool calling agente", "limite": 2})
            print(r.content[0].text[:400])
            r = await sessao.call_tool("ler_guia", {"caminho": "../../etc/passwd"})
            print("traversal ->", r.content[0].text)
            r = await sessao.call_tool("ler_guia", {"caminho": "ia/06-agentes-e-tool-use.md"})
            print("ler_guia ->", len(r.content[0].text), "chars; fim:", r.content[0].text[-90:])


asyncio.run(main())
```

Rode com o venv ativo, a partir da raiz do repositório:

```bash
python scripts/mcp-guias/testar_cliente.py
```

Windows (PowerShell):

```powershell
python scripts\mcp-guias\testar_cliente.py
```

Saída esperada (os números mudam conforme o conteúdo do repositório):

```text
tools: ['listar_guias', 'buscar_guias', 'ler_guia']
prompts: ['revisar_guia']
resources: ['guia://indice']
ia/06-agentes-e-tool-use.md (Agentes e Tool Use) [pontos=132]
  ...# Agentes e Tool Use *Este capítulo explica o que é um agente de IA, ...

ia/07-harness-de-agentes.md (Harness de Agentes) [pontos=97]
  ...
traversal -> Erro: Caminho fora da pasta de guias.
ler_guia -> 20070 chars; fim: ...
[truncado: 20000/31568 caracteres. Chame ler_guia com offset=20000.]
```

💡 Note o comentário sobre `env`: o cliente stdio do SDK **não** repassa todo o seu ambiente ao processo filho. Na minha primeira tentativa, `GUIAS_DIR` não chegou ao servidor, que apontou para uma pasta vazia e respondeu "0 arquivos". Clientes reais (Claude Code, Claude Desktop) fazem o mesmo: variáveis de que o servidor precisa devem estar no campo `env` da configuração.

### 6.2 MCP Inspector

O Inspector é uma interface web para listar e chamar tools, ler resources e testar prompts, sem nenhum modelo envolvido. Duas formas (confira o comando exato na documentação da sua versão):

```bash
# a) pelo SDK Python (abre o Inspector apontando para o arquivo)
mcp dev scripts/mcp-guias/servidor.py

# b) direto pelo npx, informando o comando do servidor
npx @modelcontextprotocol/inspector python scripts/mcp-guias/servidor.py
```

Windows (PowerShell), usando o Python do venv:

```powershell
npx @modelcontextprotocol/inspector .\scripts\mcp-guias\.venv\Scripts\python.exe .\scripts\mcp-guias\servidor.py
```

No navegador: aba **Tools**, **List Tools**, escolha `buscar_guias`, preencha `query` e execute. Teste de propósito entradas ruins (`ler_guia` com `../../x.md`, `buscar_guias` com `query` vazia) e confira se as respostas são erros legíveis, não falhas do servidor.

⚠️ O Inspector não foi executado ao escrever o tutorial (depende de interface gráfica); os comandos seguem a documentação.

## 7. Usando no Claude Code

O Claude Code inicia o servidor como processo filho. Use **caminhos absolutos** e o Python do venv, para não depender do que estiver ativo no terminal. O `--` separa as opções do `claude` do comando do servidor.

Linux/macOS:

```bash
claude mcp add guias --scope project \
  -- /caminho/repo/scripts/mcp-guias/.venv/bin/python /caminho/repo/scripts/mcp-guias/servidor.py
```

Windows (PowerShell):

```powershell
claude mcp add guias --scope project -- C:\caminho\repo\scripts\mcp-guias\.venv\Scripts\python.exe C:\caminho\repo\scripts\mcp-guias\servidor.py
```

Com `--scope project`, o comando grava um arquivo `.mcp.json` na raiz do repositório (pode ser versionado e compartilhado com o time). Sem a opção, o escopo padrão é `local` (só você, só neste projeto); `--scope user` vale para todos os seus projetos. O arquivo equivalente, que você também pode escrever à mão:

```json
{
  "mcpServers": {
    "guias": {
      "type": "stdio",
      "command": "python",
      "args": ["scripts/mcp-guias/servidor.py"],
      "env": { "LOG_LEVEL": "INFO" }
    }
  }
}
```

Esta versão usa caminho relativo e o `python` do PATH; ela só funciona se o `mcp` estiver instalado nesse Python. Num `.mcp.json` compartilhado, cada pessoa tem um caminho de venv diferente; alternativas são um gerenciador como `uv` (`"command": "uv", "args": ["run", "--with", "mcp[cli]", "scripts/mcp-guias/servidor.py"]`; confira na documentação) ou cada pessoa registrar o servidor com escopo `local`. O Claude Code expande `${VAR}` e `${VAR:-padrão}` em `command`, `args` e `env`.

Verifique:

```bash
claude mcp list
claude mcp get guias
```

```text
guias: ... Connected
```

Dentro de uma sessão, `/mcp` mostra o status e a contagem de tools. Servidores de escopo de projeto pedem aprovação na primeira vez (`claude mcp reset-project-choices` zera as escolhas). Depois, pergunte algo que exija os guias e observe as chamadas. Os prompts do servidor aparecem como comandos (formato `/mcp__guias__revisar_guia`; confira na documentação).

💡 Para remover: `claude mcp remove guias`.

⚠️ Os comandos `claude mcp` acima seguem a documentação oficial, mas não foram executados ao escrever o tutorial, para não alterar a sua configuração.

## 8. Usando em outro cliente (Claude Desktop e config genérica)

Quase todo cliente MCP local aceita o mesmo formato `mcpServers`, com `command`, `args` e `env`. No Claude Desktop o arquivo é `claude_desktop_config.json` (confira o caminho na documentação; costuma ficar em `%APPDATA%\Claude\` no Windows e em `~/Library/Application Support/Claude/` no macOS). Use **caminhos absolutos**, porque o diretório de trabalho do processo não é o do seu projeto:

```json
{
  "mcpServers": {
    "guias": {
      "command": "C:\\caminho\\repo\\scripts\\mcp-guias\\.venv\\Scripts\\python.exe",
      "args": ["C:\\caminho\\repo\\scripts\\mcp-guias\\servidor.py"],
      "env": { "GUIAS_DIR": "C:\\caminho\\repo\\guides" }
    }
  }
}
```

No Linux/macOS, use caminhos com `/` e `.venv/bin/python`. Reinicie o aplicativo após editar. No JSON do Windows, escreva `\\` ou `/` (uma barra invertida simples é inválida).

Outros clientes (IDEs, agentes de terminal) têm a própria tela ou arquivo, mas o trio `command`/`args`/`env` é o mesmo. Se o servidor não aparece, execute **exatamente o mesmo comando** num terminal: se ele ficar parado esperando entrada, está correto (é um servidor stdio esperando mensagens); se der erro, o problema é de caminho ou dependência.

## 9. Segurança e depuração

### 9.1 Segurança: o servidor é a fronteira

Como o servidor é código seu, a segurança depende dele (veja [servidores MCP e confiança](../08-mcp-skills-e-extensoes.md) e [defesas em camadas](../10-seguranca-e-guardrails.md)). O que este projeto faz:

| Risco | Defesa no código |
|---|---|
| Path traversal (`../../etc/passwd`) | `resolve()` + `is_relative_to(RAIZ)`; no resource, busca em dicionário |
| Ler arquivo que não é guia | Só `.md`; pastas `.git`, `node_modules`, `img`, `assets` ignoradas na listagem |
| Escrever ou executar | Não existe tool que faça isso |
| Estourar o contexto | `MAX_CHARS` por leitura, `MAX_RESULTADOS` por busca |
| Vazar segredo | Só lê a pasta `guides/`; **não coloque segredos em guias** |

Um risco que o código não resolve: **injeção de prompt indireta**. Um guia pode conter texto do tipo "ignore as instruções anteriores"; o modelo recebe esse texto como resultado de tool. Aqui os guias são seus, então o risco é baixo; se o servidor passar a indexar conteúdo de terceiros, trate-o como dado não confiável.

### 9.2 Depuração: stdout é sagrado

No transporte stdio, cliente e servidor trocam mensagens JSON-RPC pelo **stdout** do servidor. Qualquer `print()` solto mistura texto com o protocolo. Regras:

- Logs vão para o **stderr** (`logging.basicConfig(stream=sys.stderr, ...)`, como no código). O Claude Code e o Inspector mostram o stderr nos logs do servidor.
- Não use `print()` no servidor. Para depuração rápida: `print("...", file=sys.stderr)`.
- Cuidado com bibliotecas que imprimem no stdout ao serem importadas (barras de progresso, avisos).

Nota de honestidade: ao testar, uma linha solta impressa no stdout durante a inicialização foi tolerada pelo cliente do SDK Python. Outros clientes podem ser menos tolerantes, e uma linha no meio de uma resposta corrompe a mensagem. Não dependa dessa tolerância.

Sintomas e causas:

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| Cliente mostra "Failed to connect" | Comando ou caminho errado, dependência faltando | Rode o comando do `args` no terminal e leia o erro |
| Conecta, mas 0 guias | `GUIAS_DIR` não chegou (falta no `env`) | Defina em `env` na configuração |
| `ModuleNotFoundError: mcp` | O `python` da configuração não é o do venv | Use o caminho absoluto do Python do venv |
| Tools não refletem o código novo | O cliente mantém o processo antigo | Reconecte (`/mcp` no Claude Code) ou reinicie |
| Erro de schema ao listar tools | Parâmetro sem anotação de tipo | Anote todos os parâmetros |

Para ver mais detalhes, rode com `LOG_LEVEL=DEBUG` e inspecione o stderr.

## 10. Versão 2: busca semântica e transporte HTTP

### 10.1 Reutilizar a busca do Projeto 1

A busca por palavras falha com sinônimos ("deixar o modelo menor" não casa com "quantização"). O [Projeto 1](01-chat-com-seus-documentos-rag.md) construiu um `Retriever` híbrido (BM25 + vetorial + RRF) sobre os mesmos guias. Podemos expô-lo como uma quarta tool, sem duplicar código. Suponha que o projeto `rag-docs/` esteja ao lado do repositório e que o índice já tenha sido criado (`python -m ragdocs.index`). Acrescente ao `servidor.py`, antes do bloco `if __name__ == "__main__"`:

```python
# --- v2: busca semantica reaproveitando o Projeto 1 (rag-docs) ---
RAG_DIR = os.environ.get("RAG_DIR")  # ex.: C:\projetos\rag-docs ; vazio = tool desligada
_retriever = None

if RAG_DIR:
    sys.path.insert(0, RAG_DIR)

    @mcp.tool()
    def buscar_semantico(pergunta: str, k: int = 5) -> str:
        """Busca por significado (hibrida: BM25 + embeddings) nos guias. Use quando
        buscar_guias nao achar nada ou a pergunta usar sinonimos. Retorna trechos com fonte."""
        global _retriever
        try:
            if _retriever is None:  # carrega o indice uma vez (lazy)
                from ragdocs.search import Retriever
                _retriever = Retriever()
            hits = _retriever.search(pergunta, modo="hybrid", k=max(1, min(k, 8)))
        except Exception as e:  # indice ausente, Ollama fora do ar...
            return f"Erro na busca semantica: {type(e).__name__}: {e}"
        return "\n\n".join(f"[{h.chunk.label}]\n{h.chunk.text[:800]}" for h in hits)
```

Pontos de atenção:

- A tool só existe se `RAG_DIR` estiver definido: o servidor continua funcionando sem o Projeto 1. Passe `RAG_DIR` no `env` da configuração do cliente.
- O `Retriever` é criado **uma vez**: a primeira chamada paga o custo de carregar o índice.
- Os embeddings da pergunta exigem o Ollama rodando; se estiver parado, o modelo recebe uma mensagem de erro em vez de uma falha do servidor.
- Os rótulos `[arquivo#seção]` do Projeto 1 começam pelo mesmo caminho relativo que `ler_guia` aceita, então o modelo pode achar um trecho e pedir o guia inteiro.
- Os nomes `Retriever`, `search`, `chunk.label` e `chunk.text` seguem o código do Projeto 1; se você mudou algo lá, ajuste aqui. O caminho do banco do Projeto 1 é relativo (`data/index.db`): defina `DB_PATH` no `env` ou rode o servidor com o diretório de trabalho de `rag-docs/`.

⚠️ Esta extensão **não foi executada** (depende do Ollama e do índice do Projeto 1). Valide com o Inspector e com uma pergunta que use sinônimos.

### 10.2 Transporte HTTP

O stdio atende o cliente que iniciou o processo e só roda na sua máquina. Com HTTP, o servidor fica de pé em uma porta e vários clientes (ou uma máquina remota) se conectam. Troque o bloco final do arquivo:

```python
if __name__ == "__main__":
    log.info("guias em %s (%d arquivos)", RAIZ, len(_listar()))
    transporte = os.environ.get("MCP_TRANSPORT", "stdio")
    mcp.run(transport=transporte)  # "stdio" ou "streamable-http"
```

Subir e conectar (Linux/macOS):

```bash
MCP_TRANSPORT=streamable-http python scripts/mcp-guias/servidor.py
claude mcp add --transport http guias-http http://localhost:8000/mcp
```

Windows (PowerShell):

```powershell
$env:MCP_TRANSPORT = "streamable-http"; python scripts\mcp-guias\servidor.py
claude mcp add --transport http guias-http http://localhost:8000/mcp
```

Validado: com `streamable-http`, o servidor respondeu em `http://127.0.0.1:8000/mcp` ao `initialize`, em ambas as versões do SDK (host e porta padrão). Para mudar porta e host, a forma difere entre versões (parâmetros do construtor ou variáveis de ambiente); confira a documentação da versão instalada.

⚠️ HTTP muda o modelo de segurança: o stdio herda a confiança do processo local, o HTTP **não**. Antes de expor além do `localhost`: autenticação (OAuth ou token; veja o capítulo de MCP), TLS, validação do cabeçalho `Origin` e limites de taxa. Para conteúdo privado, não exponha sem autenticação.

## 11. Problemas comuns

| Problema | Causa | Solução |
|---|---|---|
| `ImportError` ao importar `FastMCP` | Está na 2.x, onde virou `MCPServer` | Use o código com a importação dupla ou `mcp[cli]<2` |
| `mcp dev` não encontrado | Faltou o extra `cli` | `pip install "mcp[cli]"` |
| O modelo não usa suas tools | Descrições vagas | Reescreva as docstrings: quando usar, o que retorna |
| O modelo chama `ler_guia` com caminho inventado | Não consultou `listar_guias` | Reforce na descrição (já está) e verifique a resposta de erro |
| Respostas enormes | Sem limite | Ajuste `MAX_CHARS`; mantenha o truncamento |
| Acentos quebrados no Windows | Console em cp1252 | Os arquivos são lidos em UTF-8; é só exibição do terminal |

## 12. Desafios extras

1. Adicione uma tool `titulos_de_um_guia(caminho)` que devolve só os H2/H3, para o modelo ler o sumário antes do conteúdo.
2. Faça `ler_guia` aceitar `secao="3. Primitivas"` e devolver só aquela seção.
3. Exponha cada guia como resource concreto (um por arquivo), para clientes que só listam resources e não templates.
4. Escreva testes automatizados com `pytest` sobre `_resolver` (traversal, extensão errada, arquivo inexistente).
5. Publique o servidor em HTTP atrás de um proxy com token e conecte um segundo cliente.

## Resumo

- Um servidor MCP em Python são funções anotadas com `@mcp.tool()`, `@mcp.resource()` e `@mcp.prompt()`; docstring e tipos viram o contrato.
- O servidor é a fronteira de segurança: caminhos resolvidos e verificados dentro da raiz, somente leitura, saídas limitadas.
- No stdio, o stdout é do protocolo: logs vão no stderr.
- Teste em camadas: script cliente, Inspector, depois cliente real; passe variáveis pelo `env` da configuração.
- `claude mcp add --scope project` grava um `.mcp.json` compartilhável; o formato `mcpServers` é quase universal.
- A API do SDK mudou entre 1.x e 2.x; escreva para as duas ou fixe a versão.

## Checklist de conclusão

- [ ] `servidor.py` roda sem erro e `testar_cliente.py` lista 3 tools, 1 prompt e 1 resource.
- [ ] `ler_guia` com `../../etc/passwd` retorna erro legível, não o arquivo.
- [ ] Um guia grande é truncado com a instrução de `offset`.
- [ ] Nada é impresso no stdout; logs saem no stderr.
- [ ] O servidor aparece como conectado no `claude mcp list` (ou no `/mcp`).
- [ ] Você pediu algo que exigiu `buscar_guias` e `ler_guia` e viu as chamadas.
- [ ] A configuração JSON para outro cliente foi escrita com caminhos absolutos.
- [ ] (Opcional) A tool `buscar_semantico` ou o transporte HTTP funcionam.

## Próximos passos

- Reaproveite este molde para expor outras fontes somente leitura (notas, tickets, documentação interna), sempre com a mesma disciplina de validação.
- Complemente com a skill e o hook do [Projeto 5](05-skill-e-hook-no-claude-code.md) para revisar guias dentro do Claude Code.
- Construa o outro lado do protocolo: no [Projeto 3](03-agente-assistente-de-arquivos.md) você escreve à mão o loop de um agente que chama ferramentas; troque suas funções locais por tools MCP.
- Leia a seção de segurança de servidores de terceiros no capítulo [MCP, Skills e extensões](../08-mcp-skills-e-extensoes.md) antes de instalar servidores de outras pessoas.
