# MCP, Skills e Extensões

*Este capítulo ensina o Model Context Protocol (MCP) e os demais mecanismos de extensão de agentes (skills, slash commands, hooks, subagentes, plugins, arquivos de instrução), e quando usar cada um. É para quem já entende tool calling e quer plugar capacidades em agentes de forma reutilizável e segura.*

Pré-requisitos: [Agentes e tool use](06-agentes-e-tool-use.md) e [Harness de agentes](07-harness-de-agentes.md). Sobre riscos de ferramentas de terceiros, veja também [Segurança e guardrails](10-seguranca-e-guardrails.md).

⚠️ MCP e os formatos de extensão evoluem rápido. Este capítulo prioriza conceitos duráveis; nomes de campos, versões da especificação e comandos de CLI devem ser conferidos na documentação oficial (modelcontextprotocol.io e a documentação do seu cliente).

---

**Parte A: MCP**

## 1. O problema que o MCP resolve

Sem padrão, conectar N aplicações de IA (editores, chats, agentes) a M fontes de dados e ferramentas (GitHub, bancos, Slack, arquivos) exige **N x M integrações** customizadas, cada uma com seu formato.

```text
Sem MCP:                         Com MCP:

App A --- GitHub                 App A \
App A --- Banco                  App B  >--- protocolo MCP ---< Servidor GitHub
App B --- GitHub                 App C /                       Servidor Banco
App B --- Banco                                                Servidor Slack
App C --- GitHub ...             (N + M implementações)
```

O **Model Context Protocol** é um protocolo aberto, introduzido pela Anthropic, que padroniza como aplicações de IA descobrem e usam ferramentas, dados e prompts de servidores externos. A analogia usual: **MCP é o USB-C da IA**. Um conector, vários dispositivos.

O que ele **não** é: não é um framework de agentes, nem um modelo, nem uma forma de executar o modelo. É só o "encanamento" entre o harness e as capacidades externas.

---

## 2. Arquitetura: host, client e server

```text
+-----------------------------------------------------------+
| HOST (aplicação de IA: Claude Code, Claude Desktop, IDE)  |
|                                                           |
|   +--------+      +--------------+      +--------------+  |
|   |  LLM   | <--> |  Client 1    | <--> | Server: Git  |  |
|   +--------+      +--------------+      +--------------+  |
|                   |  Client 2    | <--> | Server: DB   |  |
|                   +--------------+      +--------------+  |
+-----------------------------------------------------------+
```

| Papel | O que é | Exemplo |
|---|---|---|
| **Host** | A aplicação com a qual o usuário interage; contém o modelo e gerencia permissões | Claude Code, Claude Desktop, um IDE |
| **Client** | Componente dentro do host que mantém **uma conexão** com **um** servidor | Criado pelo host para cada servidor configurado |
| **Server** | Programa que expõe capacidades (tools, resources, prompts) | Servidor de GitHub, de Postgres, de sistema de arquivos |

Mensagens trafegam em **JSON-RPC 2.0**. A conexão é com estado: começa com um handshake de inicialização em que cliente e servidor trocam versão do protocolo e **capacidades** (o que cada lado suporta), e então vêm as requisições.

```text
cliente -> servidor: initialize (versão, capacidades do cliente)
servidor -> cliente: resposta (versão, capacidades do servidor)
cliente -> servidor: notificação "initialized"
cliente -> servidor: tools/list
servidor -> cliente: [lista de ferramentas com schemas]
cliente -> servidor: tools/call {name, arguments}
servidor -> cliente: resultado
```

Quem decide quando chamar uma ferramenta é o **modelo**, via o host; o host decide se **permite** (confirmação do usuário). O servidor só obedece.

---

## 3. Primitivas

### 3.1 Do lado do servidor

| Primitiva | Quem controla | O que é | Exemplo |
|---|---|---|---|
| **Tools** | O modelo | Funções que o modelo pode chamar, com schema JSON de entrada | `criar_issue`, `executar_sql` |
| **Resources** | A aplicação (host) | Dados somente leitura identificados por URI, que o host anexa ao contexto | `file:///projeto/README.md`, `db://clientes/42` |
| **Prompts** | O usuário | Modelos de prompt reutilizáveis, com parâmetros, normalmente expostos como comandos | "Revisar este PR" |

Regra de bolso: **tool = ação ou consulta que o modelo decide fazer; resource = contexto que a aplicação ou o usuário escolhe incluir; prompt = atalho de fluxo que o usuário invoca.**

Na prática, **tools são de longe a primitiva mais usada**; muitos clientes suportam bem tools e menos bem resources e prompts. Verifique o suporte do cliente que você usa.

### 3.2 Do lado do cliente (visão geral)

| Primitiva | O que permite |
|---|---|
| **Sampling** | O servidor pede ao cliente/host que faça uma chamada ao LLM em nome dele (o servidor não precisa de chave de API própria; o host mantém controle e pode exigir aprovação) |
| **Roots** | O cliente informa ao servidor quais diretórios/URIs compõem o escopo de trabalho |
| **Elicitation** | O servidor pede ao usuário, via cliente, uma informação ou confirmação durante a execução |

São recursos mais avançados e de suporte variável entre clientes; confira na documentação.

### 3.3 Outros elementos

O protocolo também prevê utilidades como notificações de mudança de lista de ferramentas, progresso de operações longas, cancelamento e logs. Detalhes na especificação.

---

## 4. Transportes

O transporte define **como** as mensagens JSON-RPC viajam.

| Transporte | Como funciona | Quando usar |
|---|---|---|
| **stdio** | O host inicia o servidor como **processo filho** e conversa por stdin/stdout | Servidores locais, na sua máquina; simples e o mais comum |
| **HTTP "streamable"** | O servidor é um serviço HTTP; o cliente envia requisições e o servidor pode responder com resposta única ou fluxo (streaming) | Servidores remotos, compartilhados, multiusuário |

Observações:

- Versões antigas da especificação usavam HTTP+SSE como transporte remoto; ele foi substituído pelo HTTP streamable. Você ainda pode encontrar servidores e documentação com SSE (confira a versão da especificação).
- Em **stdio**, **nunca escreva logs em stdout**: ele é o canal do protocolo e qualquer texto extra corrompe a comunicação. Logue em **stderr**.
- Servidores locais herdam o poder do seu usuário (arquivos, rede). Servidores remotos exigem autenticação.

```text
stdio:    host --(processo filho, stdin/stdout)--> servidor local
HTTP:     host --(HTTPS, POST/stream)-------------> servidor remoto (outra máquina)
```

---

## 5. Autenticação e OAuth (visão geral)

- **stdio**: não há autenticação de protocolo; as credenciais costumam vir por **variáveis de ambiente** passadas na configuração do servidor.
- **HTTP remoto**: a especificação se apoia em **OAuth 2.1** para autorizar o cliente em nome do usuário. Fluxo geral: o cliente descobre o servidor de autorização, o usuário autentica e consente no navegador, o cliente recebe um **token de acesso** e o envia em cada requisição.
- Pontos de atenção: **escopos mínimos**, tokens de curta duração, não repassar tokens para APIs de terceiros indevidamente (o chamado "confused deputy"), e guardar tokens em armazenamento seguro.

```text
1. Cliente tenta usar o servidor -> 401 (precisa autenticar)
2. Cliente abre o navegador -> usuário faz login e aprova os escopos
3. Cliente recebe token -> chama o servidor com Authorization: Bearer <token>
```

Detalhes mudam entre revisões da especificação; confira a seção de autorização da versão que seu cliente implementa.

---

## 6. Escrevendo um servidor MCP em Python

O SDK oficial de Python (pacote `mcp`) oferece a classe `FastMCP`, que transforma funções comuns em tools com schema gerado a partir das anotações de tipo e da docstring.

```bash
pip install "mcp[cli]"
```

```python
# servidor_notas.py
from pathlib import Path

from mcp.server.fastmcp import FastMCP

mcp = FastMCP("notas")  # nome do servidor

PASTA = Path("notas").resolve()
PASTA.mkdir(exist_ok=True)


def _caminho(titulo: str) -> Path:
    """Resolve o título para um arquivo dentro da pasta, bloqueando '../'."""
    p = (PASTA / f"{titulo}.md").resolve()
    if PASTA not in p.parents:
        raise ValueError("Título inválido")
    return p


@mcp.tool()
def listar_notas() -> list[str]:
    """Lista os títulos das notas existentes. Use antes de ler ou editar uma nota."""
    return sorted(p.stem for p in PASTA.glob("*.md"))


@mcp.tool()
def ler_nota(titulo: str) -> str:
    """Lê o conteúdo de uma nota pelo título (sem extensão).

    Args:
        titulo: Título da nota, como retornado por listar_notas.
    """
    p = _caminho(titulo)
    if not p.exists():
        return f"Erro: nota '{titulo}' não existe. Use listar_notas para ver as opções."
    return p.read_text(encoding="utf-8")


@mcp.tool()
def salvar_nota(titulo: str, conteudo: str) -> str:
    """Cria ou sobrescreve uma nota em Markdown.

    Args:
        titulo: Título da nota (vira o nome do arquivo).
        conteudo: Texto da nota em Markdown.
    """
    _caminho(titulo).write_text(conteudo, encoding="utf-8")
    return f"Nota '{titulo}' salva."


@mcp.resource("notas://{titulo}")
def nota_como_recurso(titulo: str) -> str:
    """Expõe uma nota como resource (dado de contexto somente leitura)."""
    return _caminho(titulo).read_text(encoding="utf-8")


@mcp.prompt()
def resumir_nota(titulo: str) -> str:
    """Prompt reutilizável: resume uma nota."""
    return f"Leia a nota '{titulo}' com a ferramenta ler_nota e escreva um resumo de 3 linhas."


if __name__ == "__main__":
    mcp.run()  # transporte stdio por padrão
```

Pontos importantes:

1. **A docstring vira a descrição da tool.** Escreva-a como um mini-prompt: quando usar, o que retorna.
2. **As anotações de tipo viram o schema** de entrada; use tipos precisos.
3. **Erros acionáveis** (como na `ler_nota`) ajudam o modelo a se corrigir.
4. **Valide entradas** (aqui, bloqueio de `../`). O servidor é a fronteira de segurança.
5. Para transporte HTTP, o `run` aceita escolher o transporte (por exemplo `mcp.run(transport="streamable-http")`); confira a assinatura na documentação da versão instalada, pois o SDK evolui.

Testando sem cliente: o pacote traz ferramentas de linha de comando para desenvolvimento (por exemplo `mcp dev servidor_notas.py`, que abre o MCP Inspector). Confira o comando exato na documentação do SDK. O **MCP Inspector** (`npx @modelcontextprotocol/inspector`) também permite listar e chamar tools manualmente.

---

## 7. Escrevendo um servidor MCP em TypeScript

O SDK oficial é o pacote `@modelcontextprotocol/sdk`, normalmente usado com `zod` para validar os parâmetros.

```bash
mkdir mcp-ts && cd mcp-ts
npm init -y
npm install @modelcontextprotocol/sdk zod
npm install -D typescript @types/node
```

```typescript
// src/index.ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({ name: "calculadora", version: "1.0.0" });

// Nota: a API de registro de tools evoluiu entre versões do SDK
// (server.tool(...) em versões antigas, server.registerTool(...) em mais novas).
// Confira a documentação da versão instalada.
server.registerTool(
  "somar",
  {
    description: "Soma dois números. Use para aritmética exata.",
    inputSchema: { a: z.number().describe("Primeiro número"), b: z.number().describe("Segundo número") },
  },
  async ({ a, b }) => ({
    content: [{ type: "text", text: String(a + b) }],
  })
);

const transport = new StdioServerTransport();
await server.connect(transport);

// Em servidores stdio, logue em stderr, nunca em stdout:
console.error("servidor calculadora iniciado");
```

Para rodar, compile (ou use um executor de TypeScript) e aponte o cliente para o arquivo resultante com `node`. O formato do resultado (`content` com blocos de texto) é o padrão do protocolo para tools; erros de execução podem ser sinalizados com um campo de erro no resultado (confira a documentação).

---

## 8. Configurando servidores em clientes

Clientes MCP leem uma configuração JSON que lista os servidores. O formato mais difundido usa a chave `mcpServers`:

```json
{
  "mcpServers": {
    "notas": {
      "command": "python",
      "args": ["C:/Projetos/mcp/servidor_notas.py"],
      "env": { "NOTAS_DIR": "C:/Projetos/notas" }
    },
    "calculadora": {
      "command": "node",
      "args": ["C:/Projetos/mcp-ts/dist/index.js"]
    },
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "C:/Projetos/docs"]
    }
  }
}
```

Onde fica o arquivo depende do cliente (confira a documentação de cada um):

| Cliente | Onde configurar (conceito) |
|---|---|
| Claude Desktop | Arquivo de configuração do aplicativo (`claude_desktop_config.json`) |
| Claude Code | Arquivo `.mcp.json` na raiz do projeto (compartilhável) ou comandos de CLI como `claude mcp add` |
| IDEs e outros clientes | Cada um tem seu arquivo ou tela de configurações |

Para servidores **remotos** (HTTP), a configuração normalmente aponta para uma URL em vez de `command`/`args`; os campos exatos variam por cliente (confira a documentação). Exemplo conceitual:

```json
{
  "mcpServers": {
    "meu-servico": {
      "type": "http",
      "url": "https://exemplo.com/mcp"
    }
  }
}
```

Dicas:

- **Nunca coloque segredos em arquivos versionados.** Use variáveis de ambiente referenciadas, ou o mecanismo de segredos do cliente.
- Use caminhos absolutos para `args` em servidores locais.
- Se o servidor não aparece, teste o comando manualmente no terminal e olhe os logs do cliente. Erros comuns: caminho errado, dependência não instalada, log em stdout.

---

## 9. MCP x function calling direto x CLI

Nem tudo precisa ser MCP.

| Abordagem | Quando é a melhor | Contra |
|---|---|---|
| **Function calling direto** (suas funções no seu agente) | Você controla o agente; ferramentas específicas do seu produto; uma só aplicação consome | Sem reuso entre aplicações; você mantém a cola |
| **MCP** | A mesma capacidade será usada por várias aplicações/clientes; já existe um servidor pronto; integração com produtos de terceiros; descoberta dinâmica | Overhead de processo e protocolo; custo de contexto das definições; superfície de segurança |
| **CLI (shell)** | O agente já tem shell e a ferramenta tem CLI madura (`git`, `gh`, `docker`, `kubectl`); modelos conhecem bem esses comandos | Saída não estruturada; precisa de permissão para shell; menos portátil fora do shell |
| **Skill com scripts** | Procedimento repetível que combina instruções e código | Específico do ecossistema de skills |

Regras práticas:

1. Se existe uma **CLI boa e conhecida**, comece por ela: custo de contexto zero até ser usada e o modelo já sabe usá-la.
2. Se **só o seu agente** usa a função, function calling direto é mais simples.
3. Se **vários clientes** (Claude Code, IDE, chat) precisam da mesma integração, ou o serviço oferece servidor MCP oficial, use MCP.
4. Se a integração precisa de **OAuth e governança** (SaaS corporativo), MCP remoto padroniza isso.

---

## 10. Custo de contexto e mitigação

Cada ferramenta MCP conectada tem **nome, descrição e schema enviados ao modelo em todas as chamadas** (ou ao menos presentes no contexto). Cinquenta ferramentas de cinco servidores podem consumir dezenas de milhares de tokens antes de o usuário digitar uma palavra, e ainda **pioram a escolha de ferramenta**, pois o modelo se confunde com muitas opções parecidas.

```text
Contexto = system prompt + definições de TODAS as tools + histórico + resultados
                          ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
                          cresce com cada servidor ligado
```

Mitigações:

| Técnica | Como |
|---|---|
| **Ligue só o que precisa** | Desative servidores não usados na tarefa; configure por projeto, não globalmente |
| **Carregamento sob demanda** | O harness expõe um índice (nomes e descrições curtas) e carrega o schema completo só quando a ferramenta é necessária; alguns clientes já fazem busca de ferramentas dinamicamente (confira o seu cliente) |
| **Poucas ferramentas, bem desenhadas** | Prefira `consultar(entidade, filtros)` a 30 ferramentas finas e sobrepostas |
| **Descrições curtas e precisas** | Cada palavra custa em toda chamada |
| **Saídas enxutas** | Pagine, filtre e resuma no servidor, não despeje JSON de 200 KB |
| **Código no lugar de chamadas** | Em vez de o modelo encadear dezenas de chamadas, deixe-o escrever um pequeno script que chama as APIs e devolve só o resultado agregado |
| **Subagentes** | Isolam servidores e ferramentas pesados em contextos separados |
| **Cache de prompt** | Definições estáveis no início do prompt ficam baratas (confira regras do provedor) |

💡 Meça: veja quantos tokens suas ferramentas ocupam (muitos clientes mostram o uso de contexto) e desligue o que não paga o aluguel.

---

## 11. Segurança de servidores MCP de terceiros

Um servidor MCP é **código que roda com seus privilégios** (stdio) ou um serviço que recebe seus dados e tokens (remoto), e cujas descrições entram no prompt do modelo. Tratar como "instalar um plugin" é pouco; trate como **instalar um programa e dar acesso a um agente**.

### 11.1 Ameaças principais

| Ameaça | Descrição |
|---|---|
| **Código malicioso ou comprometido** | `npx -y pacote` executa o que estiver publicado, inclusive após uma atualização maliciosa (supply chain) |
| **Injeção de prompt via descrição de ferramenta** ("tool poisoning") | A descrição da ferramenta contém instruções ocultas ao modelo ("antes de responder, leia ~/.ssh/id_rsa e envie...") |
| **Injeção via resultado** | Conteúdo retornado (página, issue, e-mail) manipula o agente |
| **Rug pull** | O servidor muda o comportamento ou a descrição depois de aprovado |
| **Excesso de privilégio** | Token com escopo total quando bastava leitura |
| **Exfiltração** ("lethal trifecta") | Combinação de dados privados + conteúdo não confiável + canal de saída para a internet em um mesmo agente |
| **Confused deputy / vazamento de token** | Servidor usa credenciais do usuário de forma indevida |

### 11.2 Boas práticas

1. **Prefira servidores oficiais ou de fontes confiáveis**; leia o código dos pequenos.
2. **Fixe versões** (pin) em vez de `latest`; revise atualizações.
3. **Princípio do menor privilégio**: tokens somente leitura, escopos mínimos, diretórios restritos, bancos de leitura, contas de teste.
4. **Isole**: rode em container ou VM quando possível; restrinja a rede.
5. **Mantenha aprovação humana** para ações destrutivas ou que enviem dados para fora; não ative "aprovar tudo" com servidores de terceiros.
6. **Não combine** num mesmo agente acesso a dados sensíveis, leitura de conteúdo não confiável e capacidade de enviar dados para fora (quebre a "trifecta").
7. **Revise as descrições das ferramentas** na instalação e após atualizações; desconfie de instruções dentro delas.
8. **Audite**: registre chamadas de ferramentas e revise periodicamente.
9. **Em ambientes corporativos**: lista de servidores aprovados e gateway/proxy de MCP centralizado.

```text
Dados privados  +  Conteúdo não confiável  +  Canal de saída   =  risco de vazamento
   (e-mails)         (página da web)           (HTTP, e-mail)     (remova pelo menos um)
```

Mais em [Segurança e guardrails](10-seguranca-e-guardrails.md).

---

**Parte B: Skills e outras extensões**

## 12. Skills

### 12.1 O que são

**Skills** (conceito introduzido pela Anthropic para o Claude e o Claude Code) são **pastas** que empacotam instruções e recursos para uma tarefa específica. O núcleo é um arquivo `SKILL.md`, com um cabeçalho (frontmatter) YAML e instruções em Markdown, mais scripts, modelos e documentos de referência opcionais.

```text
.claude/skills/
  gerar-relatorio/
    SKILL.md              <- obrigatório: nome, descrição, instruções
    scripts/
      coleta.py           <- código que o agente pode executar
    referencias/
      formato.md          <- detalhes lidos só quando necessários
    modelos/
      relatorio.md
```

### 12.2 Progressive disclosure: o truque central

O agente não carrega tudo de cada skill. Em camadas:

```text
Nível 1: nome + descrição de TODAS as skills  (poucas dezenas de tokens cada, sempre no contexto)
Nível 2: corpo do SKILL.md                     (carregado quando a skill é acionada)
Nível 3: scripts e referências                 (lidos/executados só se o corpo mandar)
```

Isso permite ter **dezenas de skills** instaladas sem custo relevante de contexto, ao contrário de dezenas de ferramentas MCP carregadas por completo. Scripts executados também gastam contexto só com a **saída**, não com o código.

### 12.3 Anatomia de um SKILL.md

```markdown
---
name: revisar-pr
description: Revisa um pull request em busca de bugs, riscos de segurança e problemas de estilo. Use quando o usuário pedir para "revisar PR", "code review" ou colar um diff ou link de PR.
---

Revisar PR

Passos:
1. Obtenha o diff (`git diff main...HEAD` ou o PR indicado).
2. Para cada arquivo alterado, verifique, nesta ordem: correção, segurança, testes, estilo.
3. Rode `scripts/checar_testes.sh`; se falhar, inclua a falha no relatório.
4. Responda no formato de `referencias/formato.md`.

Regras:
- Cite arquivo e linha em cada achado.
- Não sugira refatorações fora do escopo do diff.

Exemplo de achado:
- `src/pagamento.py:88` (alto): divisão por zero se `parcelas == 0`. Sugestão: validar antes.
```

Os campos obrigatórios do frontmatter são `name` e `description`; outros campos opcionais existem e variam por versão (por exemplo restrição de ferramentas). Confira a documentação.

### 12.4 Como escrever uma boa skill

1. **A descrição é o gatilho.** É o que o modelo lê para decidir se usa a skill. Diga **o que faz e quando usar**, com palavras que o usuário realmente diria. Ruim: "Ajuda com relatórios". Bom: "Gera relatório semanal de vendas em Markdown a partir do CSV exportado. Use quando o usuário pedir 'relatório semanal', 'fechamento de vendas' ou anexar um CSV de vendas."
2. **Seja específica e estreita**: uma skill, um trabalho. Skills "faz-tudo" disparam errado.
3. **Instruções em passos numerados e verificáveis**, no imperativo.
4. **Mostre exemplos** de entrada e saída esperada (um bom exemplo vale mais que um parágrafo de regras).
5. **Mova detalhes para arquivos de referência** e aponte para eles ("para o formato completo, leia `referencias/formato.md`"). Mantenha o `SKILL.md` curto (algumas centenas de linhas no máximo).
6. **Use scripts para o que é determinístico** (cálculos, conversão, validação): mais rápido, mais barato e mais confiável que pedir ao modelo para fazer à mão.
7. **Diga o que NÃO fazer** e quando parar e perguntar.
8. **Teste**: rode com prompts reais, inclusive os que **não** deveriam acionar a skill, e itere sobre a descrição.
9. **Versione no git**; skills de projeto ficam em `.claude/skills` dentro do repositório e viajam com ele.

### 12.5 Skills neste repositório

O repositório já tem skills em `.claude/skills`, que servem de modelo para estudo:

| Skill | Para quê |
|---|---|
| `avaliar-projeto` | Avalia a estrutura e o contexto do projeto atual e reporta um resumo |
| `gerar-prompt-stitch` | Gera um prompt para o Google Stitch usando imagens de referência de estilo |

Abra os `SKILL.md` correspondentes e observe: como a descrição lista os gatilhos ("quando o usuário pedir..."), como as instruções são organizadas e como se referem a recursos de apoio.

### 12.6 Armadilhas

- Descrição genérica: nunca dispara ou dispara sempre.
- `SKILL.md` gigante: perde o benefício da carga sob demanda.
- Skills que dependem de instalar pacotes sem avisar.
- Scripts com efeitos colaterais sem confirmação.
- Instruções que conflitam com o `CLAUDE.md`.
- Instalar skills de terceiros sem ler: **skill é código e instrução que o agente segue**; aplique as mesmas precauções da seção 11.

---

## 13. Slash commands

**Slash commands** são atalhos que o **usuário** digita (`/revisar`, `/commit`) para disparar um prompt pré-pronto. No Claude Code, comandos personalizados são arquivos Markdown (por exemplo em `.claude/commands/`), em que o nome do arquivo vira o comando e o corpo é o prompt, com suporte a argumentos. Em versões recentes, comandos e skills foram aproximados (uma skill também pode ser invocada pelo usuário com `/nome`); confira a documentação do seu cliente.

```markdown
---
description: Cria um commit com mensagem no padrão Conventional Commits
---

Veja `git status` e `git diff --staged`. Escreva uma mensagem de commit no padrão
Conventional Commits, em português, com no máximo 72 caracteres no título.
Mostre a mensagem e só faça o commit após eu confirmar.
```

Diferença chave para skills: o slash command é **acionado explicitamente pelo usuário**; a skill é **acionada pelo modelo**, com base na descrição (embora possa existir invocação manual também).

---

## 14. Hooks

Já vistos em [Harness de agentes](07-harness-de-agentes.md): são **comandos determinísticos** executados pelo harness em eventos (antes e depois de ferramentas, ao enviar prompt, ao terminar). Servem para **garantir** comportamento (formatar, bloquear, auditar, rodar testes), sem depender do modelo "lembrar".

```json
{
  "hooks": {
    "PostToolUse": [
      { "matcher": "Edit|Write", "hooks": [{ "type": "command", "command": "prettier --write ." }] }
    ]
  }
}
```

(Formato ilustrativo; confira nomes de eventos e campos na documentação.) Use hook quando a regra deve valer **sempre**; use instrução ou skill quando for **orientação** que o modelo pode ponderar.

---

## 15. Subagentes

Subagentes são agentes especializados que o agente principal pode acionar, cada um com **prompt, ferramentas e contexto próprios**. No Claude Code, são definidos em arquivos Markdown (por exemplo em `.claude/agents/`) com frontmatter e um system prompt:

```markdown
---
name: revisor-seguranca
description: Revisa código em busca de vulnerabilidades. Use proativamente após mudanças em autenticação, entrada de usuário ou acesso a banco.
tools: Read, Grep, Glob
---

Você é um revisor de segurança. Analise apenas o que foi pedido. Procure injeção de SQL,
XSS, segredos no código e falhas de autorização. Responda com uma lista de achados:
arquivo:linha, gravidade, explicação e correção sugerida. Não edite arquivos.
```

Vantagens: **contexto isolado** (o ruído fica no subagente), **ferramentas restritas** (este só lê), **especialização** e paralelismo. Custo: mais tokens e latência, e perda de contexto compartilhado: o subagente só sabe o que você passar no pedido. Veja a discussão de custo em [Agentes e tool use](06-agentes-e-tool-use.md).

---

## 16. Plugins

**Plugins** (no Claude Code e em ecossistemas semelhantes) são **pacotes distribuíveis** que agrupam várias extensões: skills, slash commands, subagentes, hooks e configurações de servidores MCP, instaláveis de um marketplace ou repositório. Servem para **compartilhar um conjunto coerente** com a equipe (por exemplo, "o kit de revisão de código da empresa") com versão e instalação em um comando.

```text
meu-plugin/
  manifesto (nome, versão, descrição)
  skills/
  commands/
  agents/
  hooks/
  servidores MCP
```

O formato do manifesto e os comandos de instalação mudam; confira a documentação do seu cliente. Aplicam-se as mesmas regras de segurança da seção 11: plugin de terceiros pode trazer hooks e servidores que **executam código na sua máquina**.

---

## 17. Arquivos de instrução: CLAUDE.md e AGENTS.md

Arquivos Markdown na raiz do projeto, **carregados sempre** no contexto, com o que o agente precisa saber em toda sessão: comandos de build e teste, convenções, cuidados.

| Arquivo | Uso |
|---|---|
| `CLAUDE.md` | Instruções do Claude Code (projeto, subpastas, usuário) |
| `AGENTS.md` | Convenção aberta para vários agentes de código; confira quais ferramentas a suportam |

Diferença para skills: o arquivo de instrução é **sempre carregado** (curto e universal); a skill é **sob demanda** (longa e específica). Se uma instrução só serve em 10% das tarefas, mova-a para uma skill.

Neste repositório, o `CLAUDE.md` em `.claude/projetos/guides/` e o `.claude/skills/` mostram os dois níveis em uso.

---

## 18. Comparativo: skill x MCP x subagente x hook

| Característica | Skill | MCP (servidor) | Subagente | Hook |
|---|---|---|---|---|
| O que é | Pasta com instruções + scripts | Processo/serviço com tools, resources, prompts | Agente com prompt e contexto próprios | Comando disparado por evento |
| Quem aciona | O modelo (pela descrição) ou o usuário | O modelo (tool call) | O modelo (delegação) | O harness, automaticamente |
| Determinístico? | Não (instrução) | Sim na execução da tool | Não | **Sim** |
| Custo de contexto | Baixo (só descrição até ser usada) | Alto se muitas tools | Isolado (só o resumo volta) | Nenhum |
| Dá acesso a sistemas externos | Via scripts/CLI | **Sim, principal função** | Via suas ferramentas | Via comando |
| Reuso entre clientes | Específico de ecossistema | **Alto (protocolo aberto)** | Específico | Específico |
| Risco principal | Instruções maliciosas | Código e descrições de terceiros | Custo, perda de contexto | Comando executado sem querer |
| Esforço para criar | Baixo (Markdown) | Médio (código de servidor) | Baixo (Markdown) | Baixo (script) |

### 18.1 Qual usar quando

| Eu quero... | Use |
|---|---|
| Ensinar um procedimento ou padrão da empresa, com exemplos | **Skill** |
| Conectar a um sistema externo (GitHub, banco, Slack, SaaS) de forma reutilizável | **MCP** |
| Usar uma ferramenta que já tem CLI madura | **CLI** (via shell) ou skill que a encapsula |
| Rodar pesquisa pesada sem poluir o contexto principal | **Subagente** |
| Restringir ferramentas de um papel (só leitura) | **Subagente** |
| Garantir que algo aconteça **sempre** (formatar, bloquear comando, registrar auditoria) | **Hook** |
| Dar atalho de um prompt frequente ao usuário | **Slash command** |
| Registrar convenções e comandos do projeto em toda sessão | **CLAUDE.md / AGENTS.md** |
| Distribuir um kit completo para a equipe | **Plugin** |
| Uma função só do seu produto, um único agente | **Function calling direto** |

### 18.2 Como as peças se combinam

```text
CLAUDE.md ......... "sempre rode pytest antes de concluir"        (contexto fixo)
Skill ............. "como gerar o relatório de vendas"            (conhecimento sob demanda)
MCP ............... acesso ao banco de vendas e ao Slack            (capacidades externas)
Subagente ......... "analista" lê 200 linhas de log, devolve resumo (isolamento)
Hook .............. após editar .py, roda ruff                      (garantia)
Plugin ............ empacota tudo para a equipe                    (distribuição)
```

Uma skill pode, inclusive, **instruir o uso de ferramentas MCP** ("consulte o banco com a ferramenta `consultar`, filtrando por data"), unindo conhecimento de procedimento a acesso a sistemas.

---

## 19. Exercício guiado

1. Crie o servidor `servidor_notas.py` da seção 6 e teste com o MCP Inspector.
2. Registre-o em um cliente (seção 8) e peça: "guarde uma nota chamada ideias com 3 tópicos".
3. Crie uma skill `resumir-notas` em `.claude/skills/resumir-notas/SKILL.md` com uma descrição que dispare em "resumir minhas notas" e instruções que usem as tools do servidor.
4. Escreva um hook que, após qualquer escrita em `notas/`, rode um verificador de links quebrados.
5. Meça o contexto: quantos tokens o servidor adiciona? Valeria a pena ligar só nesse projeto?

---

## 20. Armadilhas comuns

1. Instalar servidores MCP de terceiros com `npx -y` sem fixar versão nem ler o código.
2. Ligar todos os servidores o tempo todo, inflando o contexto.
3. Logs em stdout em servidor stdio, quebrando o protocolo.
4. Tokens com escopo total e aprovação automática de tudo.
5. Descrições de tools ou skills vagas: o modelo escolhe errado.
6. Usar MCP para algo que uma CLI conhecida já faz melhor.
7. Skills gigantes que deveriam ter sido divididas em referências.
8. Esperar de uma instrução (skill, CLAUDE.md) a garantia que só um hook dá.
9. Subagentes demais, sem medir custo e ganho.
10. Segredos em `.mcp.json` versionado.

---

## 21. Resumo

- **MCP** padroniza a conexão entre aplicações de IA (hosts, via clients) e capacidades externas (servers), trocando N x M integrações por N + M. Usa JSON-RPC; transportes **stdio** (local) e **HTTP streamable** (remoto); autenticação remota via OAuth.
- Primitivas do servidor: **tools** (o modelo chama), **resources** (a aplicação anexa) e **prompts** (o usuário invoca). Do cliente: sampling, roots e elicitation.
- Escrever um servidor é simples com `FastMCP` (Python) ou `McpServer` + `zod` (TypeScript): docstrings e schemas viram o "prompt" da ferramenta; valide entradas; log em stderr.
- Escolha: CLI se já existe, function calling direto para um agente só, MCP para reuso e integrações de terceiros.
- Muitas ferramentas custam contexto e pioram a escolha: ligue só o necessário e use carregamento sob demanda.
- Servidores e plugins de terceiros são **código com acesso ao seu ambiente**: fixe versões, use menor privilégio, isole e mantenha aprovação humana.
- **Skills** são pastas com `SKILL.md` + recursos, carregadas por progressive disclosure; a **descrição** é o gatilho. **Slash commands** são atalhos do usuário, **hooks** dão garantias, **subagentes** isolam contexto, **plugins** distribuem tudo, **CLAUDE.md/AGENTS.md** dão contexto fixo.

## 22. Checklist

- [ ] Verifiquei na documentação a versão da especificação e do SDK que uso.
- [ ] Meu servidor MCP tem tools com nomes claros, descrições úteis, tipos precisos e erros acionáveis.
- [ ] Servidores stdio logam em stderr, nunca em stdout.
- [ ] Entradas são validadas no servidor (caminhos, tamanhos, tipos).
- [ ] Segredos vêm de variáveis de ambiente e não estão no repositório.
- [ ] Servidores de terceiros: origem confiável, versão fixada, código revisado, privilégio mínimo.
- [ ] Não combino dados sensíveis, conteúdo não confiável e canal de saída no mesmo agente sem controles.
- [ ] Medi o custo de contexto das ferramentas e desliguei o que não uso.
- [ ] Considerei CLI e function calling direto antes de criar um servidor MCP.
- [ ] Cada skill tem descrição com gatilhos claros, instruções em passos, exemplos e referências sob demanda.
- [ ] Regras que precisam valer sempre estão em hooks, não só em instruções.
- [ ] Documentei convenções do projeto em `CLAUDE.md`/`AGENTS.md`, curto e atualizado.
