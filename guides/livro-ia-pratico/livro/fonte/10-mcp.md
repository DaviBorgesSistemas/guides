# Capítulo 10: MCP

## O que vamos fazer

Expor o seu vault como um **servidor MCP**, para que outras ferramentas (um assistente de código, um app de chat, um inspetor de MCP) consultem as suas notas sem saber nada do nosso agente. Vamos escrever o servidor à mão, só com a biblioteca padrão, para você ver que o protocolo é pequeno.

## O que é MCP

MCP (*Model Context Protocol*) é um protocolo aberto para conectar aplicações com IA a ferramentas e dados. Há duas pontas:

- **Servidor**: oferece ferramentas (e, opcionalmente, outros recursos). O nosso expõe `read_note`, `search_notes` e companhia.
- **Cliente/host**: o aplicativo que usa essas ferramentas, com o seu modelo.

Até aqui, as ferramentas viviam dentro do nosso agente. Com MCP, **elas viram um serviço que qualquer cliente compatível usa**. Você escreve uma vez e conecta em vários lugares.

No transporte `stdio`, o cliente inicia o servidor como um processo filho e conversa por linhas de JSON em stdin e stdout. As mensagens são JSON-RPC. Só precisamos de quatro:

| Mensagem | Quem envia | Para quê |
|----------|-----------|----------|
| `initialize` | cliente | apresentações e acordo de versão |
| `notifications/initialized` | cliente | "pronto" (sem resposta) |
| `tools/list` | cliente | "que ferramentas você tem?" |
| `tools/call` | cliente | "execute esta ferramenta" |

## Faça

@@mcp_server.py@@

Três decisões de projeto:

1. **stdout é sagrado.** Qualquer `print` perdido no servidor corrompe o protocolo, porque o cliente tenta ler como JSON. Logs vão para stderr.
2. **Somente leitura.** Um cliente MCP genérico não sabe mostrar o nosso diff de confirmação do Capítulo 7. Sem como pedir permissão de forma segura, o servidor não oferece escrita. (`somente_leitura=True` remove `write_note` do catálogo, e o teste `test_protocolo_basico` confere.)
3. **Reaproveitamento total.** O servidor usa a mesma classe `Ferramentas`. Confinamento de caminhos, corte de resultados e mensagens de erro já vêm de graça.

### Converse com ele na mão

Antes de conectar qualquer cliente, fale com o servidor no terminal:

```bash
printf '%s\n' \
 '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}' \
 '{"jsonrpc":"2.0","method":"notifications/initialized"}' \
 '{"jsonrpc":"2.0","id":2,"method":"tools/list"}' \
 '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"list_notes","arguments":{}}}' \
 | python3 mcp_server.py vault-exemplo
```

Você deve receber três respostas JSON (a notificação não tem resposta). O stderr mostra o log `<- initialize` etc.

### Conecte a um cliente

Os clientes MCP variam, e a forma de cadastrar um servidor muda com o tempo. O formato comum descreve o comando que inicia o servidor, algo como:

```json
{
  "mcpServers": {
    "meu-vault": {
      "command": "python3",
      "args": ["/caminho/absoluto/lab/mcp_server.py", "/caminho/absoluto/do/vault"]
    }
  }
}
```

No Claude Code, o comando de cadastro costuma ser `claude mcp add`; veja `claude mcp add --help` e a documentação atual para a sintaxe exata. Use **caminhos absolutos**: o cliente inicia o processo em uma pasta que você não controla.

Para depurar sem cliente real, existe um inspetor oficial de MCP, que você roda com `npx` (precisa de Node.js). Procure "MCP Inspector" na documentação do protocolo.

## Por que funciona

O servidor tem um laço: lê uma linha, interpreta como JSON, chama `tratar`, escreve a resposta. A função `tratar` é pura (recebe um dicionário, devolve um dicionário), o que a torna fácil de testar sem processo nenhum. Os testes cobrem os dois níveis: o protocolo em memória e um processo real via stdio, verificando que o stdout contém **apenas** JSON.

Nota sobre versões: o servidor devolve a versão de protocolo que o cliente pediu, o que funciona para este subconjunto simples. Um servidor de produção negocia versões e declara suas capacidades com mais cuidado. Para isso, vale usar o SDK oficial (em Python, o pacote `mcp`) depois que você entender o que ele esconde. Verifique a documentação atual do SDK.

## Quebre de propósito

1. Coloque um `print("debug")` no meio de `tratar`. Rode a conversa manual. Depois tente conectar um cliente real. Veja o erro.
2. Chame `tools/call` com uma ferramenta inexistente, depois com argumentos errados. Leia o `isError`.
3. Tire `somente_leitura=True` e liste as ferramentas. Imagine um cliente chamando `write_note` sem diff: por que isso é perigoso?
4. Mande uma linha com JSON quebrado. O servidor sobrevive?
5. Conecte um servidor MCP de terceiros ao seu cliente e leia as descrições das ferramentas dele. Elas são texto que **entra no contexto do seu modelo**. O que um autor malicioso poderia escrever ali? (Capítulo 12.)

## Desafios

1. Exponha também `semantic_search`. O servidor precisa criar o `Indice`; onde guardar o `.db`? E o custo de abrir o Ollama a cada chamada?
2. Implemente **recursos** MCP (`resources/list` e `resources/read`) para expor cada nota como um recurso. Consulte a especificação para os formatos.
3. Registre cada chamada de ferramenta em um arquivo de log (em stderr não basta: o cliente pode descartá-lo). Onde gravar sem poluir o vault?
4. Adicione um limite de chamadas por minuto, para o caso de um cliente em loop.
5. Escreva um cliente MCP mínimo em Python que inicie o servidor e chame uma ferramenta. Ele fecha o ciclo e confirma que você entendeu os dois lados.

## Checklist

- [ ] Você explica a diferença entre servidor e cliente MCP.
- [ ] Você conversou com o servidor à mão pelo terminal.
- [ ] Você sabe por que stdout é exclusivo do protocolo.
- [ ] Você sabe por que este servidor é somente leitura.
- [ ] Você conectou o servidor a pelo menos um cliente (ou ao inspetor).
