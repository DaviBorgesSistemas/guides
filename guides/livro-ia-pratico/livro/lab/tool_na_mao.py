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
