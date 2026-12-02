"""Saída estruturada: extrai metadados de uma nota (Capítulo 3)."""
import json
import sys

import ollama_client as ol

ESQUEMA = {
    "type": "object",
    "properties": {
        "titulo": {"type": "string", "description": "Título curto da nota"},
        "resumo": {"type": "string", "description": "Resumo em uma frase"},
        "tags": {"type": "array", "items": {"type": "string"},
                 "description": "De 1 a 5 tags em minúsculas, sem #"},
        "tem_tarefas": {"type": "boolean"},
    },
    "required": ["titulo", "resumo", "tags", "tem_tarefas"],
}


def validar(d):
    """Devolve a lista de problemas. Lista vazia = válido."""
    erros = []
    for campo in ESQUEMA["required"]:
        if campo not in d:
            erros.append(f"falta o campo {campo}")
    if not isinstance(d.get("tags", []), list) or not 1 <= len(d.get("tags", [])) <= 5:
        erros.append("tags deve ser lista de 1 a 5 itens")
    return erros


def extrair(texto, tentativas=3, chat=ol.chat):
    mensagens = [
        {"role": "system", "content": "Extraia metadados da nota. Responda só com JSON no esquema pedido:\n"
                                      + json.dumps(ESQUEMA, ensure_ascii=False)},
        {"role": "user", "content": texto},
    ]
    for _ in range(tentativas):
        resp = chat(mensagens, format=ESQUEMA, temperature=0)
        try:
            dados = json.loads(resp["content"])
        except json.JSONDecodeError:
            dados, erros = {}, ["não era JSON válido"]
        else:
            erros = validar(dados)
        if not erros:
            return dados
        mensagens += [resp, {"role": "user",
                             "content": "Corrija estes problemas e responda de novo: " + "; ".join(erros)}]
    raise ValueError(f"sem resposta válida após {tentativas} tentativas: {erros}")


if __name__ == "__main__":
    print(json.dumps(extrair(open(sys.argv[1], encoding="utf-8").read()),
                     ensure_ascii=False, indent=2))
