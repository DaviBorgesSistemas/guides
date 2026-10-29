# Agentes e Tool Use

*Este capítulo explica o que é um agente de IA, como funciona o tool calling por dentro, quais padrões de arquitetura existem e quando (não) usar multiagente. É para quem já sabe chamar um LLM por API e quer construir sistemas que agem, não só respondem.*

Pré-requisitos: [Fundamentos de LLM](01-fundamentos-llm.md) e [Prompt e Context Engineering](02-prompt-e-context-engineering.md). Para o que existe em volta do modelo (permissões, sandbox, contexto), veja [Harness de agentes](08-harness-de-agentes.md). Para plugar ferramentas de forma padronizada, veja [MCP, Skills e extensões](09-mcp-skills-e-extensoes.md).

---

## 1. O que é um agente

### 1.1 Definição prática

Um **agente** é um sistema em que um LLM decide, em um laço, quais ações executar para atingir um objetivo, observando o resultado de cada ação antes de decidir a próxima.

```text
   objetivo
      |
      v
 +---------+    pede ação     +-------------+
 |   LLM   | ---------------> | Ferramentas |
 | (cérebro)|                 | (mãos)      |
 |         | <--------------- |             |
 +---------+   resultado      +-------------+
      ^   |
      |   v
   +---------+
   | Estado  |  (histórico, memória, notas)
   +---------+
```

Quatro ingredientes:

| Ingrediente | Papel | Analogia |
|---|---|---|
| LLM | Decide o próximo passo | O cérebro |
| Ferramentas | Agem no mundo (buscar, ler, escrever, executar) | As mãos |
| Loop | Repete decidir → agir → observar até terminar | O ritmo de trabalho |
| Estado | Guarda o que já aconteceu | O caderno de anotações |

### 1.2 Chatbot x workflow x agente

| | Chatbot | Workflow | Agente |
|---|---|---|---|
| Quem decide o fluxo | O usuário, turno a turno | O código (caminho fixo) | O modelo, em tempo de execução |
| Ferramentas | Nenhuma ou poucas | Chamadas pré-definidas | Escolhidas dinamicamente |
| Previsibilidade | Alta | Alta | Baixa a média |
| Custo e latência | Baixos | Moderados | Altos e variáveis |
| Bom para | Conversa, Q&A | Processos conhecidos | Problemas abertos, passos desconhecidos |

Uma regra que ajuda: **se você consegue desenhar o fluxograma de antemão, é um workflow**. Se o número e a ordem dos passos dependem do que o modelo for descobrindo, é um agente.

💡 A maioria dos produtos de IA que funcionam bem em produção é workflow com um pouco de autonomia nos pontos certos, não um agente totalmente livre.

### 1.3 Espectro de autonomia

```text
Chamada única  ->  Workflow fixo  ->  Workflow com roteamento  ->  Agente com loop  ->  Multiagente
(menos autonomia, mais controle)                                   (mais autonomia, menos controle)
```

Suba um degrau só quando o degrau atual comprovadamente não resolve.

---

## 2. Tool calling (function calling) em detalhe

### 2.1 A ideia central

O modelo **não executa nada**. Ele só emite texto estruturado dizendo "quero chamar a ferramenta X com estes argumentos". Quem executa é o seu código. Depois você devolve o resultado e o modelo continua.

```text
1. Você envia: mensagens + lista de ferramentas (schemas)
2. Modelo responde: "chame get_clima({cidade: 'Recife'})"   (stop reason: tool use)
3. Seu código executa get_clima de verdade
4. Você envia: histórico + resultado da ferramenta
5. Modelo responde com texto final (ou pede outra ferramenta; volta ao passo 3)
```

Analogia: o modelo é um gerente que só escreve bilhetes ("peça isto ao estoque"). Você é o funcionário que vai ao estoque e traz a resposta.

### 2.2 O schema da ferramenta

Cada ferramenta é descrita por **nome**, **descrição** e um **JSON Schema** dos parâmetros. Os nomes exatos dos campos variam entre provedores (por exemplo, `input_schema` em uns e `parameters` em outros; confira na documentação oficial do provedor), mas a estrutura é a mesma.

```json
{
  "name": "buscar_pedido",
  "description": "Busca um pedido pelo número. Use quando o usuário citar um número de pedido ou perguntar o status de uma compra. Retorna status, itens e previsão de entrega. Não serve para buscar por nome de cliente.",
  "input_schema": {
    "type": "object",
    "properties": {
      "numero": {
        "type": "string",
        "description": "Número do pedido, apenas dígitos. Ex.: 104592"
      },
      "incluir_itens": {
        "type": "boolean",
        "description": "Se true, inclui a lista de itens. Padrão: false"
      }
    },
    "required": ["numero"]
  }
}
```

Princípios de um bom schema:

- **Nome verbo+objeto**, claro e distinto dos demais (`buscar_pedido`, não `pedido` nem `tool1`).
- **Descrição diz quando usar e quando não usar**, o que retorna e limites. A descrição é o "prompt" da ferramenta.
- **Parâmetros com tipos, enums e exemplos** reduzem argumentos inventados.
- **Poucos parâmetros obrigatórios.** Cada campo a mais é uma chance de erro.
- Use `enum` sempre que o conjunto de valores for fechado.

### 2.3 O ciclo completo: chamada, execução, resultado

Em termos de mensagens, uma rodada com ferramenta parece com isto (formato ilustrativo, genérico):

```json
[
  {"role": "user", "content": "Qual o status do pedido 104592?"},
  {"role": "assistant", "content": [
    {"type": "text", "text": "Vou consultar o pedido."},
    {"type": "tool_use", "id": "call_01", "name": "buscar_pedido",
     "input": {"numero": "104592"}}
  ]},
  {"role": "user", "content": [
    {"type": "tool_result", "tool_use_id": "call_01",
     "content": "{\"status\": \"em transporte\", \"previsao\": \"2026-11-03\"}"}
  ]},
  {"role": "assistant", "content": "Seu pedido 104592 está em transporte, previsão de entrega em 03/11."}
]
```

Pontos que pegam iniciantes:

1. Cada chamada tem um **id**; o resultado precisa referenciar esse id.
2. O resultado volta como parte do histórico; o modelo não "lembra" nada fora das mensagens que você reenvia.
3. O loop só termina quando o modelo responde **sem** pedir ferramenta.
4. Na API da Anthropic, o resultado vai numa mensagem de papel `user` com blocos `tool_result`; em outras APIs há um papel `tool`. Siga o formato do provedor.

### 2.4 Chamadas paralelas

Muitos modelos podem pedir **várias ferramentas na mesma resposta** quando as chamadas são independentes (por exemplo, consultar o clima de três cidades). Você deve:

- Executar todas (em paralelo, se possível, com `asyncio.gather` ou threads).
- Devolver **todos** os resultados na mensagem seguinte, cada um com seu id.
- Nunca assumir que existe uma única chamada por turno.

Chamadas **dependentes** (o argumento de B vem do resultado de A) acontecem em turnos sucessivos.

### 2.5 Erros de ferramenta

Ferramentas falham: argumento inválido, timeout, permissão negada, registro inexistente. A regra de ouro: **devolva o erro ao modelo como resultado**, não lance exceção que derruba o loop. O modelo é bom em se corrigir quando o erro é claro.

Ruim:

```text
Error: 500
```

Bom:

```text
Erro: pedido '10459' não encontrado (números de pedido têm 6 dígitos).
Verifique o número com o usuário ou use buscar_pedidos_por_cliente.
```

Uma boa mensagem de erro diz **o que deu errado, por quê e o que tentar em seguida**. Muitas APIs têm um sinalizador (como `is_error: true`) para marcar o resultado como falha; confira na documentação do provedor.

### 2.6 Modo de escolha de ferramenta

Provedores normalmente permitem controlar se o modelo pode, deve ou não deve usar ferramentas (algo como `auto`, `any/required`, uma ferramenta específica, ou `none`). Usos comuns:

| Modo | Quando usar |
|---|---|
| auto | Agentes em geral: o modelo decide |
| forçar uma ferramenta | Extração estruturada: você só quer o JSON no schema |
| nenhuma | Etapa final de resposta, quando não quer mais ações |

💡 **Saída estruturada via tool calling**: um truque clássico é definir uma "ferramenta" cujo schema é o formato de saída desejado e forçar o modelo a chamá-la. Vários provedores também têm modo nativo de saída estruturada (confira na documentação).

### 2.7 Armadilhas comuns

- Descrições vagas: o modelo escolhe a ferramenta errada.
- Ferramentas demais (dezenas): a precisão cai e o contexto enche. Veja o capítulo [MCP, Skills e extensões](09-mcp-skills-e-extensoes.md) sobre carregamento sob demanda.
- Resultados gigantes (HTML inteiro, tabelas de 10 mil linhas) estouram o contexto.
- Argumentos com efeitos colaterais sem confirmação (apagar, enviar e-mail, pagar).
- Confiar no argumento sem validar: **sempre valide a entrada** como faria com input de usuário.

---

## 3. Um agente mínimo, escrito à mão

Sem framework, o agente inteiro cabe em cerca de 70 linhas. O exemplo abaixo usa o SDK Python da Anthropic; a estrutura é a mesma para qualquer provedor (troque os nomes de campos conforme a documentação). Defina `ANTHROPIC_API_KEY` e `MODELO` (o identificador do modelo que você usa; confira a lista atual na documentação).

```bash
pip install anthropic
export ANTHROPIC_API_KEY="sua-chave"
export MODELO="id-do-modelo-que-voce-usa"
```

```python
import json
import os
import subprocess
from pathlib import Path

import anthropic

client = anthropic.Anthropic()
MODELO = os.environ["MODELO"]
MAX_PASSOS = 10

# 1) Ferramentas: schema (para o modelo) + função (para você)
TOOLS = [
    {
        "name": "ler_arquivo",
        "description": "Lê um arquivo de texto e retorna o conteúdo. "
                       "Use para inspecionar código ou notas. Caminho relativo ao diretório atual.",
        "input_schema": {
            "type": "object",
            "properties": {"caminho": {"type": "string", "description": "Ex.: src/app.py"}},
            "required": ["caminho"],
        },
    },
    {
        "name": "listar_diretorio",
        "description": "Lista arquivos de um diretório (não recursivo).",
        "input_schema": {
            "type": "object",
            "properties": {"caminho": {"type": "string", "description": "Padrão: ."}},
        },
    },
    {
        "name": "calcular",
        "description": "Avalia uma expressão aritmética simples. Ex.: (3+4)*2",
        "input_schema": {
            "type": "object",
            "properties": {"expressao": {"type": "string"}},
            "required": ["expressao"],
        },
    },
]


def ler_arquivo(caminho: str) -> str:
    p = Path(caminho)
    if not p.is_file():
        return f"Erro: '{caminho}' não existe ou não é arquivo. Use listar_diretorio."
    return p.read_text(encoding="utf-8", errors="replace")[:8000]


def listar_diretorio(caminho: str = ".") -> str:
    p = Path(caminho)
    if not p.is_dir():
        return f"Erro: '{caminho}' não é um diretório."
    return "\n".join(sorted(x.name + ("/" if x.is_dir() else "") for x in p.iterdir()))


def calcular(expressao: str) -> str:
    if not set(expressao) <= set("0123456789+-*/(). "):
        return "Erro: só são permitidos números e + - * / ( )."
    return str(eval(expressao, {"__builtins__": {}}))  # restrito pelo filtro acima


FUNCOES = {"ler_arquivo": ler_arquivo, "listar_diretorio": listar_diretorio, "calcular": calcular}


def executar(nome: str, args: dict) -> tuple[str, bool]:
    """Retorna (texto, é_erro). Nunca levanta exceção para o loop."""
    if nome not in FUNCOES:
        return f"Erro: ferramenta '{nome}' não existe.", True
    try:
        return str(FUNCOES[nome](**args)), False
    except Exception as e:  # o modelo precisa ver a falha
        return f"Erro ao executar {nome}: {type(e).__name__}: {e}", True


# 2) O loop do agente
def agente(objetivo: str) -> str:
    mensagens = [{"role": "user", "content": objetivo}]
    for passo in range(MAX_PASSOS):
        resp = client.messages.create(
            model=MODELO,
            max_tokens=2048,
            system="Você é um assistente que usa ferramentas quando necessário. Seja conciso.",
            tools=TOOLS,
            messages=mensagens,
        )
        mensagens.append({"role": "assistant", "content": resp.content})

        if resp.stop_reason != "tool_use":  # terminou
            return "".join(b.text for b in resp.content if b.type == "text")

        resultados = []
        for bloco in resp.content:
            if bloco.type == "tool_use":
                texto, erro = executar(bloco.name, bloco.input)
                print(f"[passo {passo}] {bloco.name}({json.dumps(bloco.input)}) -> {texto[:80]!r}")
                resultados.append({
                    "type": "tool_result",
                    "tool_use_id": bloco.id,
                    "content": texto,
                    "is_error": erro,
                })
        mensagens.append({"role": "user", "content": resultados})

    return "Parei: limite de passos atingido."


if __name__ == "__main__":
    print(agente("Liste os arquivos deste diretório e me diga quantos são."))
```

O que observar neste código:

1. **Loop com limite** (`MAX_PASSOS`): sem ele, um agente confuso queima dinheiro indefinidamente.
2. **Erros viram resultado**, não exceção.
3. **Truncamento** da saída (`[:8000]`) protege o contexto.
4. **Estado** é a lista `mensagens`; é tudo que o agente "sabe".
5. Não há segurança aqui: `ler_arquivo` lê qualquer caminho. Em um sistema real, restrinja a um diretório e peça confirmação para ações perigosas. O capítulo [Harness de agentes](08-harness-de-agentes.md) mostra como.

⚠️ O `eval` acima só é aceitável porque o filtro limita os caracteres; em produção, use um parser aritmético dedicado. Nunca passe texto do modelo para `eval` ou `shell=True` sem restrições.

---

## 4. Padrões de arquitetura

Os padrões abaixo, popularizados em guias como o "Building effective agents" da Anthropic, vão do mais simples ao mais autônomo. Comece pelo primeiro que resolve.

### 4.1 Prompt chaining (encadeamento)

Divide a tarefa em etapas fixas; a saída de uma é entrada da próxima, com verificações opcionais (gates) entre elas.

```text
entrada -> [LLM: rascunho] -> [gate: tamanho ok?] -> [LLM: traduzir] -> saída
```

Use quando a tarefa se decompõe de forma clara e você aceita latência maior em troca de precisão (por exemplo: gerar outline, depois texto, depois revisão).

### 4.2 Roteamento

Um classificador (LLM ou regra) escolhe qual caminho seguir.

```text
            +--> [prompt de reembolso]
entrada --> [roteador] --> [prompt técnico]
            +--> [prompt geral, modelo barato]
```

Bom para separar casos distintos e **mandar perguntas fáceis para modelos baratos** e as difíceis para modelos maiores.

### 4.3 Paralelização

Duas variantes:

- **Sectioning**: partes independentes rodam ao mesmo tempo (analisar 10 documentos).
- **Voting**: a mesma tarefa roda várias vezes e você agrega (revisão de código por 3 "revisores", votação de segurança).

### 4.4 Orquestrador-trabalhadores

Um LLM central decompõe a tarefa **dinamicamente** e delega subtarefas a trabalhadores, depois sintetiza. Difere da paralelização porque as subtarefas não são conhecidas de antemão.

```text
          +--> [trabalhador A: arquivo 1]
[orquestrador] --> [trabalhador B: arquivo 2] --> [orquestrador sintetiza]
          +--> [trabalhador C: testes]
```

### 4.5 Avaliador-otimizador

Um LLM gera, outro avalia com critérios claros, e o ciclo repete até passar. Funciona quando existem **critérios objetivos** e a iteração melhora o resultado (tradução literária, código com testes).

```text
[gerador] -> rascunho -> [avaliador] -> "falhou: X" -> [gerador] -> ... -> aprovado
```

### 4.6 ReAct (Reason + Act)

O agente alterna **raciocínio** e **ação**: pensa sobre o que falta, age, observa, pensa de novo. É essencialmente o loop da seção 3. Os modelos atuais com tool calling nativo já fazem isso sem o formato textual "Thought/Action/Observation" dos artigos originais.

```text
Pensamento: preciso do preço atual.
Ação: buscar_preco("ABC")
Observação: R$ 12,30
Pensamento: agora posso calcular o total.
```

### 4.7 Plan-and-execute

Primeiro um **plano** completo, depois a execução passo a passo (possivelmente por um modelo mais barato), com replanejamento se algo falhar.

| | ReAct | Plan-and-execute |
|---|---|---|
| Adaptação | Alta, a cada passo | Menor, replaneja sob demanda |
| Custo | Pode crescer (modelo grande em todo passo) | Plano caro, execução barata |
| Risco | Se perder no caminho | Plano ruim contamina tudo |
| Bom para | Exploração, depuração | Tarefas longas com estrutura clara |

### 4.8 Reflexão

O agente critica o próprio resultado e o revisa. Funciona melhor com **feedback externo** (teste que falhou, erro do compilador, resultado de busca) do que com autocrítica "pura", em que o modelo tende a concordar consigo mesmo.

### 4.9 Escolhendo o padrão

| Situação | Padrão |
|---|---|
| Etapas conhecidas e sequenciais | Prompt chaining |
| Entradas de tipos diferentes | Roteamento |
| Itens independentes em lote | Paralelização |
| Subtarefas desconhecidas de antemão | Orquestrador-trabalhadores |
| Qualidade medível e iterável | Avaliador-otimizador |
| Exploração com ferramentas | ReAct (loop simples) |
| Tarefa longa e estruturada | Plan-and-execute |

---

## 5. Memória

O modelo é **sem estado**: só existe o que está na janela de contexto. "Memória" é tudo que você faz para decidir o que entra nela.

### 5.1 Tipos

| Tipo | O que guarda | Onde vive | Exemplo |
|---|---|---|---|
| Curto prazo (working) | Conversa e resultados do episódio atual | Janela de contexto | Histórico de mensagens |
| Longo prazo | Fatos e preferências entre sessões | Arquivo, banco, KV | "Usuário prefere respostas curtas" |
| Episódica | Registros de execuções passadas | Log, banco | "Da última vez, o deploy falhou por X" |
| Semântica/vetorial | Conhecimento buscável por similaridade | Banco vetorial | Documentos, tickets antigos |
| Procedural | Como fazer coisas | Prompts, skills, instruções | Passo a passo de release |

A memória vetorial usa as técnicas dos capítulos [Embeddings e busca vetorial](03-embeddings-e-busca-vetorial.md) e [RAG](04-rag.md).

### 5.2 Estratégias para o contexto não estourar

1. **Janela deslizante**: mantém só as últimas N mensagens. Simples, mas perde o início.
2. **Resumo**: comprime o histórico antigo em um resumo e segue. Risco: perder detalhes importantes.
3. **Limpar resultados de ferramentas antigos**: o conteúdo bruto de um `ler_arquivo` de 20 passos atrás raramente importa; mantenha só o registro de que foi chamado.
4. **Notas externas**: o agente escreve decisões e progresso em um arquivo e relê quando precisar.
5. **Recuperação sob demanda**: guarda tudo fora e busca só o relevante.

```python
def comprimir(mensagens, limite=40):
    """Esboço: resume o miolo e preserva o primeiro pedido e as últimas mensagens."""
    if len(mensagens) <= limite:
        return mensagens
    inicio, miolo, fim = mensagens[:1], mensagens[1:-10], mensagens[-10:]
    resumo = resumir_com_llm(miolo)  # sua função: pede ao LLM um resumo fiel
    return inicio + [{"role": "user", "content": f"Resumo do que já foi feito:\n{resumo}"}] + fim
```

⚠️ Cuidado ao cortar histórico: nunca separe um `tool_use` do seu `tool_result`; a maioria das APIs rejeita o histórico quebrado.

### 5.3 O que vale lembrar

Guarde **fatos duráveis e verificáveis** (preferências, decisões, convenções), não transcrições. Dê à memória um dono e um prazo de validade: memórias antigas ficam erradas. Permita ao usuário ver, editar e apagar.

---

## 6. Planejamento

Planejar é decidir passos antes de agir. Técnicas:

- **Lista de tarefas explícita**: o agente mantém um checklist (pendente, em andamento, feito). Ajuda o modelo e o usuário a ver o progresso. Agentes de código costumam expor uma ferramenta de "todo" por isso.
- **Decomposição hierárquica**: objetivo, submetas, ações.
- **Replanejamento**: após cada falha ou descoberta, revisar o plano.
- **Planejar antes de editar**: em tarefas de código, uma fase somente-leitura (explorar e propor) antes de qualquer escrita reduz retrabalho.

```text
Plano:
[x] 1. Ler o módulo de pagamentos
[x] 2. Reproduzir o bug com um teste
[ ] 3. Corrigir o arredondamento
[ ] 4. Rodar a suíte completa
```

Sinal de alerta: planos longos e detalhados feitos de uma vez, sem olhar o mundo real, costumam envelhecer mal. Planeje em alto nível e detalhe conforme observa.

---

## 7. Multiagente

### 7.1 O que é

Vários agentes, cada um com seu prompt, ferramentas e contexto, colaborando. Padrões comuns: orquestrador com subagentes, equipe com papéis (pesquisador, redator, revisor), debate entre agentes, pipeline.

### 7.2 Quando ajuda

- **Isolamento de contexto**: um subagente pesquisa 50 páginas e devolve 10 linhas; o agente principal nunca vê o ruído.
- **Paralelismo**: pesquisas largas e independentes.
- **Especialização**: prompts e ferramentas distintos por função, com menos ferramentas por agente.
- **Separação de poderes**: quem escreve não é quem revisa.

### 7.3 Quando atrapalha

- Tarefas **fortemente acopladas** (muitas dependências entre as partes, como editar o mesmo código): os agentes divergem e geram conflitos.
- Quando a coordenação custa mais que o trabalho: cada mensagem entre agentes é contexto e tokens.
- Quando um agente único com boas ferramentas já resolve.
- Dificuldade de depurar: o erro pode estar em qualquer handoff.

### 7.4 Custo

Sistemas multiagente tipicamente consomem **várias vezes mais tokens** que um agente único (a ordem de grandeza reportada em relatos de engenharia é de múltiplos, não de percentuais; meça no seu caso). Só compensam quando o valor da tarefa justifica.

```text
Agente único:     [contexto cresce linearmente com os passos]
Multiagente:      [N contextos separados + mensagens de coordenação + síntese]
```

### 7.5 Regras práticas

1. Comece com um agente. Divida só quando houver evidência (contexto estourando, ferramentas demais, paralelismo claro).
2. Dê a cada subagente **uma tarefa bem delimitada**, com formato de retorno definido.
3. Retorne **resumos** do subagente, não transcrições.
4. Evite múltiplos agentes escrevendo no mesmo recurso ao mesmo tempo.
5. Meça: compare o desempenho multiagente com a linha de base de agente único (veja [Avaliação e observabilidade](05-avaliacao-e-observabilidade.md)).

---

## 8. Human-in-the-loop

Humano no laço significa pontos em que o agente **para e pede** aprovação ou informação.

| Ponto | Exemplo |
|---|---|
| Antes de ação irreversível | Apagar dados, enviar e-mail, pagar, fazer deploy |
| Ambiguidade real | "Qual das duas contas?" |
| Baixa confiança | O próprio agente sinaliza incerteza |
| Marcos do plano | Aprovar o plano antes de executar |

Padrões de implementação:

- **Aprovação por ferramenta**: ferramentas "perigosas" exigem confirmação (veja permissões no capítulo [Harness de agentes](08-harness-de-agentes.md)).
- **Interrupção e retomada**: o estado é persistido; o fluxo pausa, espera o humano e continua (frameworks como LangGraph têm suporte nativo a isso).
- **Revisão assíncrona**: o agente trabalha e entrega um pull request ou rascunho para revisão.

💡 O truque é calibrar: pedir confirmação demais gera "fadiga de aprovação" e o usuário passa a clicar "sim" sem ler, o que é pior que não perguntar. Peça só nas ações de risco real.

---

## 9. Limites, custos e confiabilidade

### 9.1 Erros compostos

Se cada passo acerta 95% das vezes, 20 passos seguidos acertam cerca de 36%. Agentes longos precisam de **verificação intermediária**, não só de um bom modelo.

```text
0.95^20 ≈ 0.36
```

### 9.2 Onde os agentes costumam falhar

| Falha | Sintoma | Mitigação |
|---|---|---|
| Loop infinito | Repete a mesma ação | Limite de passos, detecção de repetição |
| Ferramenta errada | Usa busca em vez de leitura | Descrições melhores, menos ferramentas |
| Alucinar resultado | Afirma que testou sem testar | Verificação por ferramenta, exigir evidência |
| Perda de contexto | Esquece restrições do início | Notas, resumos fiéis, instruções fixas |
| Deriva de objetivo | Faz algo parecido, mas diferente | Critérios de aceitação explícitos |
| Ações destrutivas | Apaga o que não devia | Permissões, sandbox, confirmação |

### 9.3 Orçamento

Controle sempre: **máximo de passos, máximo de tokens, tempo limite e custo máximo** por execução. Registre tokens por passo. Modelos menores para etapas simples (roteamento, extração) e maiores para raciocínio difícil. Use cache de prompt quando o provedor oferecer (confira a documentação): prompts longos e estáveis ficam muito mais baratos.

### 9.4 Segurança

Todo conteúdo que o agente lê (páginas, e-mails, arquivos) pode conter **injeção de prompt**: instruções escondidas para sequestrar o agente. Trate saída de ferramenta como dado não confiável e limite o que o agente pode fazer. Detalhes em [Segurança e guardrails](10-seguranca-e-guardrails.md).

---

## 10. "Comece simples"

Uma escada de decisão honesta:

1. **Uma chamada de LLM** com bom prompt e, se precisar, RAG. Resolve mais do que se imagina.
2. **Workflow** (chaining, roteamento) quando houver etapas conhecidas.
3. **Agente com loop** quando o número de passos for imprevisível.
4. **Multiagente** quando contexto, paralelismo ou especialização exigirem.

Perguntas antes de construir um agente:

- Eu consigo descrever o fluxo em um fluxograma? Então é workflow.
- Existe uma forma **verificável** de saber se a tarefa deu certo?
- O custo de um erro é aceitável ou há como reverter?
- O ganho justifica a latência e o custo extra?

Se a resposta à segunda for "não", comece construindo a avaliação, não o agente.

---

## 11. Frameworks: panorama

Você não precisa de framework para começar (a seção 3 provou isso). Frameworks ajudam quando você precisa de estado persistente, pausa e retomada, tracing, vários provedores ou componentes prontos. O custo: abstrações que escondem o que vai para o modelo e que mudam rápido.

| Framework | Foco em uma linha | Observação |
|---|---|---|
| LangGraph | Grafos de estado com checkpoints e human-in-the-loop | Bom controle de fluxo e persistência; curva maior |
| OpenAI Agents SDK | Agentes, handoffs, guardrails e tracing no ecossistema OpenAI | Leve; pensado para os modelos da OpenAI, com suporte a outros |
| Claude Agent SDK | Expõe o mesmo harness do Claude Code como biblioteca | Bom para agentes de código e tarefas com arquivos e shell |
| CrewAI | Times de agentes com papéis | Rápido para prototipar multiagente por papéis |
| AutoGen | Conversação entre múltiplos agentes | Origem em pesquisa da Microsoft; confira o estado atual do projeto |
| Pydantic AI | Agentes tipados com validação Pydantic | Ótimo se você já usa Python tipado e quer saídas validadas |
| Mastra | Framework de agentes e workflows em TypeScript | Opção natural para times JavaScript |
| LlamaIndex / Haystack | Centrados em dados e RAG, com camada de agentes | Fortes quando o problema é recuperação |

⚠️ Este panorama muda rápido: projetos são renomeados, fundidos e descontinuados. Confira o repositório e a documentação de cada um antes de decidir.

### 11.1 Critérios de escolha

| Critério | Pergunta |
|---|---|
| Controle | Preciso decidir exatamente o fluxo (grafo) ou deixo o modelo conduzir? |
| Estado e durabilidade | O fluxo precisa sobreviver a reinícios e pausas longas? |
| Linguagem | Python, TypeScript ou outra? |
| Provedores | Vou trocar de modelo? O framework é neutro? |
| Observabilidade | Tem tracing integrado ou integra com a minha ferramenta? |
| Transparência | Consigo ver o prompt final enviado ao modelo? |
| Manutenção | O projeto é ativo, estável e bem documentado? |
| Saída de emergência | Se eu abandonar o framework, quanto código reescrevo? |

Regra prática: prototipe à mão ou com o SDK do provedor; adote framework quando sentir a dor específica que ele resolve (por exemplo, checkpoints) e não antes.

---

## 12. Computer use e agentes de navegador

**Computer use** é a capacidade do modelo de operar uma interface gráfica: recebe capturas de tela e emite ações (mover o mouse, clicar, digitar, rolar). **Browser agents** fazem o mesmo restritos ao navegador, às vezes usando a árvore de acessibilidade/DOM em vez de (ou além de) pixels.

```text
[screenshot / DOM] -> LLM -> ação (clicar x,y / digitar) -> executor -> novo screenshot -> ...
```

Quando faz sentido: sistemas legados sem API, automação de testes de interface, tarefas web ad hoc.

Limites:

- Mais lento e mais caro que usar API (cada passo envolve imagem).
- Frágil a mudanças de layout, pop-ups, captchas.
- Superfície de ataque grande: uma página pode conter injeção de prompt visual ou textual.

Boas práticas: rode em **VM ou container isolado**, sem credenciais sensíveis da sua máquina, com lista de domínios permitidos e aprovação humana para ações como compras e envios. Se houver API ou CLI, prefira-a.

---

## 13. Agentes de código (visão geral)

Agentes de código (Claude Code, Codex CLI, Cursor, Aider e outros) são agentes especializados: ferramentas de ler e editar arquivos, buscar no código, executar comandos e testes, em um loop até a tarefa passar na verificação.

Por que funcionam relativamente bem:

- **Feedback objetivo**: compilador, linter e testes dizem se deu certo.
- **Ambiente controlável**: sistema de arquivos e git permitem desfazer.
- **Ferramentas maduras**: grep, shell e git já existem.

O que os diferencia é majoritariamente o **harness** (permissões, gestão de contexto, ferramentas), assunto do capítulo [Harness de agentes](08-harness-de-agentes.md).

---

## 14. Armadilhas comuns

1. Construir um agente quando um workflow bastava.
2. Dar dezenas de ferramentas sobrepostas.
3. Descrições de ferramenta de uma linha ("busca coisas").
4. Sem limite de passos, tokens ou custo.
5. Sem avaliação: você não sabe se uma mudança melhorou ou piorou.
6. Autonomia total em ações irreversíveis.
7. Tratar saída de ferramenta como confiável.
8. Multiagente por moda, sem medir contra um agente único.
9. Esconder falhas: erros de ferramenta que não chegam ao modelo.
10. Escolher framework antes de entender o loop.

---

## 15. Resumo

- Agente = LLM + ferramentas + loop + estado. Workflow tem fluxo fixo no código; agente decide em tempo de execução.
- Tool calling: o modelo pede, **seu código executa**, você devolve o resultado com o id correspondente. Trate chamadas paralelas e erros como cidadãos de primeira classe.
- Descrição e schema são o "prompt" da ferramenta; erros devem ser acionáveis.
- Padrões: chaining, roteamento, paralelização, orquestrador-trabalhadores, avaliador-otimizador, ReAct, plan-and-execute e reflexão. Use o mais simples que resolve.
- Memória é gestão de contexto: curto prazo, longo prazo, episódica, vetorial, resumo.
- Multiagente ajuda em isolamento de contexto e paralelismo, mas custa tokens e coordenação.
- Erros se acumulam; verifique, limite passos e custo, e mantenha humanos nas ações de risco.
- Comece simples; adote framework quando sentir a dor que ele resolve.

## 16. Checklist

- [ ] Confirmei que um prompt único ou um workflow não resolve.
- [ ] Defini como medir sucesso (testes, critérios, avaliação) antes de construir.
- [ ] Cada ferramenta tem nome claro, descrição com "quando usar", schema tipado e exemplos.
- [ ] Erros de ferramenta voltam ao modelo com mensagem acionável.
- [ ] Trato várias chamadas de ferramenta por turno e devolvo todos os resultados.
- [ ] Há limites de passos, tokens, tempo e custo.
- [ ] Saídas grandes são truncadas ou resumidas.
- [ ] Ações irreversíveis exigem confirmação humana.
- [ ] Trato conteúdo lido (web, arquivos, e-mails) como não confiável.
- [ ] Tenho logs/traces de cada passo para depuração.
- [ ] Só uso multiagente com evidência de ganho sobre um agente único.
- [ ] Escolhi framework (ou nenhum) por critérios explícitos e sei como sair dele.
