"""Chat de terminal com streaming e histórico (Capítulo 2)."""
import ollama_client as ol

mensagens = [{"role": "system", "content": "Você é um assistente direto. Responda em português."}]
print("Digite 'sair' para encerrar.")
while True:
    pergunta = input("\nvocê> ").strip()
    if pergunta.lower() in {"sair", "exit"}:
        break
    mensagens.append({"role": "user", "content": pergunta})
    resposta = ""
    print("modelo> ", end="", flush=True)
    for pedaco in ol.chat_stream(mensagens):
        print(pedaco, end="", flush=True)
        resposta += pedaco
    print()
    mensagens.append({"role": "assistant", "content": resposta})
