"""Servidor MCP mínimo, só com a biblioteca padrão.

MCP (Model Context Protocol) usa mensagens JSON-RPC. No transporte stdio,
cada mensagem é uma linha de JSON em stdin/stdout. REGRA DE OURO: stdout é
exclusivo do protocolo. Qualquer log vai para stderr.

Este servidor expõe o vault em MODO SOMENTE LEITURA: um cliente MCP não tem
como mostrar o nosso diff de confirmação, então não oferecemos escrita."""
import json
import sys

from tools import Ferramentas
from vault import Vault

VERSAO_PADRAO = "2025-06-18"


def tratar(msg, ferramentas):
    """Recebe uma mensagem JSON-RPC (dict). Devolve a resposta ou None."""
    metodo, id_ = msg.get("method"), msg.get("id")
    if id_ is None:          # notificação (ex.: notifications/initialized)
        return None
    if metodo == "initialize":
        resultado = {
            "protocolVersion": (msg.get("params") or {}).get("protocolVersion", VERSAO_PADRAO),
            "capabilities": {"tools": {}},
            "serverInfo": {"name": "vault-mcp", "version": "0.1.0"},
        }
    elif metodo == "ping":
        resultado = {}
    elif metodo == "tools/list":
        resultado = {"tools": [
            {"name": s["function"]["name"],
             "description": s["function"]["description"],
             "inputSchema": s["function"]["parameters"]}
            for s in ferramentas.schemas()]}
    elif metodo == "tools/call":
        params = msg.get("params") or {}
        texto = ferramentas.executar(params.get("name", ""), params.get("arguments") or {})
        resultado = {"content": [{"type": "text", "text": texto}],
                     "isError": texto.startswith(("ERRO", "NEGADO"))}
    else:
        return {"jsonrpc": "2.0", "id": id_,
                "error": {"code": -32601, "message": f"método não suportado: {metodo}"}}
    return {"jsonrpc": "2.0", "id": id_, "result": resultado}


def servir(ferramentas, entrada=sys.stdin, saida=sys.stdout):
    for linha in entrada:
        linha = linha.strip()
        if not linha:
            continue
        try:
            msg = json.loads(linha)
        except json.JSONDecodeError:
            resp = {"jsonrpc": "2.0", "id": None,
                    "error": {"code": -32700, "message": "JSON inválido"}}
        else:
            print(f"<- {msg.get('method')}", file=sys.stderr)
            resp = tratar(msg, ferramentas)
        if resp is not None:
            saida.write(json.dumps(resp, ensure_ascii=False) + "\n")
            saida.flush()


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("uso: python mcp_server.py CAMINHO_DO_VAULT", file=sys.stderr)
        sys.exit(1)
    servir(Ferramentas(Vault(sys.argv[1]), somente_leitura=True))
