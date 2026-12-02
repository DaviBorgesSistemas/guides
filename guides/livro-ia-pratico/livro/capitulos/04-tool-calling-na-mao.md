# Capítulo 4: Tool calling na mão

## O que vamos fazer

Dar uma ferramenta a um modelo e completar a volta inteira: o modelo pede, o seu código executa, o resultado volta, o modelo responde. Sem framework, para você ver cada peça.

## O modelo não executa nada

Esta é a ideia central do capítulo e a mais mal entendida do assunto. Um modelo de linguagem só produz texto. Quando dizemos que ele "usa uma ferramenta", o que acontece é:

1. Você descreve as ferramentas disponíveis (nome, descrição, parâmetros) na requisição.
2. O modelo, em vez de responder, pode produzir um **pedido estruturado**: "quero chamar `hora_atual` com estes argumentos".
3. **Seu programa** decide se executa, executa, e devolve o resultado como uma nova mensagem.
4. O modelo lê o resultado e escreve a resposta final.

Quem tem as mãos é o seu código. Isso é ótimo: todo o controle (permissões, limites, logs) fica com você.

## Faça

```python
# tool_na_mao.py
"""Uma ferramenta, uma volta completa (Capítulo 4)."""
import json
from datetime import datetime

import ollama_client as ol


def hora_atual():
    return datetime.now().strftime("%d/%m/%Y %H:%M")


TOOLS = [{"type": "function", "function": {
    "name": "hora_atual",
    "description": "Devolve a data e a hora atuais do computador do usuário.",
    "parameters": {"type": "object", "properties": {}}}}]

mensagens = [{"role": "user", "content": "Que dia e hora são agora?"}]
resp = ol.chat(mensagens, tools=TOOLS)
print("1) o modelo respondeu:", json.dumps(resp, ensure_ascii=False, indent=1))

mensagens.append(resp)
for chamada in resp.get("tool_calls", []):
    nome = chamada["function"]["name"]
    print("2) o modelo pediu:", nome, chamada["function"]["arguments"])
    resultado = hora_atual() if nome == "hora_atual" else "ferramenta desconhecida"
    mensagens.append({"role": "tool", "tool_name": nome, "content": resultado})

final = ol.chat(mensagens, tools=TOOLS)
print("3) resposta final:", final["content"])
```

```bash
python3 tool_na_mao.py
```

Você deve ver três blocos: a resposta do modelo (com `tool_calls` e sem texto), o pedido que você executou e a resposta final usando o resultado.

## Por que funciona: a anatomia

A definição da ferramenta é um JSON Schema:

```json
{"type": "function", "function": {
  "name": "hora_atual",
  "description": "Devolve a data e a hora atuais do computador do usuário.",
  "parameters": {"type": "object", "properties": {}}}}
```

A resposta do modelo que pede a ferramenta:

```json
{"role": "assistant", "content": "",
 "tool_calls": [{"function": {"name": "hora_atual", "arguments": {}}}]}
```

A mensagem que você devolve:

```json
{"role": "tool", "tool_name": "hora_atual", "content": "01/12/2026 07:30"}
```

Observe três coisas:

- A mensagem do assistente com `tool_calls` **entra no histórico** (`mensagens.append(resp)`). Sem isso o modelo perde o fio.
- O resultado é sempre **texto**. Se a sua função devolve dados, serialize.
- O modelo escolhe a ferramenta lendo a **descrição**. Ela é o prompt mais importante do seu agente.

## Quebre de propósito

1. **Descrição ruim.** Troque a descrição por `"faz coisas"`. Pergunte as horas de novo. O modelo ainda chama?
2. **Pergunta que não precisa.** Pergunte "quanto é 2 + 2?". Ele deve responder sem ferramenta. Se chamar, a descrição está convidando demais.
3. **Duas ferramentas parecidas.** Crie `hora_atual` e `data_hoje`. Veja qual ele escolhe e se erra.
4. **Argumento obrigatório.** Crie `somar(a, b)` com `required: ["a", "b"]`. Pergunte "some quarenta e dois com oito". Os argumentos chegam como números ou texto? Lembre-se: modelos pequenos às vezes erram o tipo.
5. **Modelo sem suporte.** Tente com um modelo sem o selo `tools` e leia o erro.
6. **Ferramenta que falha.** Faça a função levantar exceção. O que o seu script faz? (No Capítulo 5 vamos tratar isso direito.)

## Desafios

1. Adicione a ferramenta `somar(a, b)` e faça o script lidar com um dicionário de ferramentas em vez de `if`.
2. Peça "que horas são e quanto é 17 mais 25?". O modelo pode pedir **duas ferramentas na mesma resposta**. Seu código trata a lista toda? Trate.
3. Escreva três versões da descrição de uma ferramenta e meça, em 10 perguntas, qual faz o modelo acertar mais. Parabéns: você acabou de fazer engenharia de prompt com dados.

## Checklist

- [ ] Você explica por que o modelo não executa nada.
- [ ] Você sabe os três tipos de mensagem envolvidos (assistant com `tool_calls`, tool, assistant final).
- [ ] Você viu uma descrição ruim derrubar a taxa de acerto.
- [ ] Você sabe que argumentos podem vir com tipo errado e que precisa validar.
