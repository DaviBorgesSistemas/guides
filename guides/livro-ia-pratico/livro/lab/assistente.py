"""O assistente completo: conversa contínua, vault, busca semântica, skills.

Uso:  python assistente.py CAMINHO_DO_VAULT
Comandos:  /sair  /limpar  /trace  /reindexar  /skills  /leitura  /escrita"""
import sys
from pathlib import Path

import agent
import ollama_client
from index import Indice
from skills import Skills
from tools import Ferramentas
from vault import Vault

AJUDA = "/sair  /limpar  /trace  /reindexar  /skills  /leitura  /escrita"
MAX_MENSAGENS = 30  # acima disso, compactamos o começo da conversa


def compactar(mensagens, manter=20):
    """Mantém o system e as últimas `manter` mensagens. Simples e previsível.
    (Uma versão melhor resumiria o trecho removido; é um dos desafios.)"""
    if len(mensagens) <= MAX_MENSAGENS:
        return mensagens
    cauda = mensagens[-manter:]
    while cauda and cauda[0]["role"] == "tool":   # não começar por um resultado órfão
        cauda = cauda[1:]
    return [mensagens[0]] + cauda


def sessao(ferramentas, entrada=input, saida=print, chat=None, trace=Path("trace.jsonl")):
    mensagens = None
    while True:
        try:
            texto = entrada("\nvocê> ").strip()
        except EOFError:
            break
        if not texto:
            continue
        if texto == "/sair":
            break
        if texto == "/limpar":
            mensagens = None
            saida("(conversa reiniciada)")
        elif texto == "/trace":
            saida(trace.read_text()[-2000:] if trace.exists() else "(sem trace)")
        elif texto == "/skills":
            saida(ferramentas.skills.texto_catalogo() if ferramentas.skills else "(sem skills)")
        elif texto == "/reindexar" and ferramentas.indice:
            saida("reindexadas/removidas: %s" % (ferramentas.indice.atualizar(),))
        elif texto == "/leitura":
            ferramentas.somente_leitura = True
            saida("modo somente leitura ligado")
        elif texto == "/escrita":
            ferramentas.somente_leitura = False
            saida("escrita liberada (com confirmação)")
        elif texto.startswith("/"):
            saida("comandos: " + AJUDA)
        else:
            if mensagens is None:
                mensagens = [{"role": "system", "content": agent.montar_system(ferramentas)}]
            mensagens[:] = compactar(mensagens)
            saida(agent.rodar(texto, ferramentas, chat=chat, trace=trace, mensagens=mensagens))


def main():
    if len(sys.argv) != 2:
        print("uso: python assistente.py CAMINHO_DO_VAULT")
        sys.exit(1)
    vault = Vault(sys.argv[1])
    indice = Indice(vault, Path(".indice.db"))
    print("indexando o vault (a primeira vez demora)...")
    try:
        print("reindexadas/removidas:", indice.atualizar())
    except ollama_client.OllamaError as e:
        print(f"Aviso: sem busca semântica ({e})")
        indice = None
    ferramentas = Ferramentas(vault, confirmar=agent.confirmar_no_terminal,
                              indice=indice, skills=Skills(Path(__file__).parent / "skills"))
    print("Assistente pronto. Comandos:", AJUDA)
    try:
        sessao(ferramentas)
    except ollama_client.OllamaError as e:
        print(f"ERRO: {e}")


if __name__ == "__main__":
    main()
