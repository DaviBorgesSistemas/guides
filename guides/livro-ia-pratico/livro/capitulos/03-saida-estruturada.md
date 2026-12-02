# Capítulo 3: Saída estruturada

## O que vamos fazer

Fazer o modelo devolver JSON que o seu programa consegue usar sem adivinhar. Vamos construir um extrator de metadados para notas do Obsidian (título, resumo, tags, se há tarefas) e uma rede de segurança: validar a resposta e pedir correção quando falhar.

Esse é o primeiro passo para agentes: um agente é um programa que lê saídas do modelo e age sobre elas. Se a saída for texto solto, o programa quebra.

## Faça

```python
# extrair.py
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
```

Rode sobre uma nota do vault de exemplo:

```bash
python3 extrair.py vault-exemplo/diario/2026-11-30.md
```

A saída deve ser algo como (o texto exato varia):

```json
{
  "titulo": "Início dos estudos de IA",
  "resumo": "Decidi construir em vez de só ler e usar um agente local para resumir as notas.",
  "tags": ["ia", "estudos"],
  "tem_tarefas": true
}
```

## Por que funciona

O parâmetro `format` do Ollama recebe um **JSON Schema**. Com ele, o servidor restringe a geração, token a token, para que a saída respeite a estrutura. Isso elimina a maior parte dos erros de sintaxe (vírgula faltando, texto antes do JSON).

Mas o schema não garante **significado**. O modelo ainda pode devolver `tags: []` ou um resumo ruim. Por isso o código tem duas camadas:

1. **Estrutura**: garantida pelo `format`.
2. **Regras de negócio**: a função `validar` confere o que o schema não expressa bem (de 1 a 5 tags).

Quando a validação falha, devolvemos ao modelo a própria resposta dele e a lista de problemas, e pedimos de novo. É um laço de correção, com limite de tentativas. Guarde esse padrão: ele reaparece nos agentes.

### Dicas para modelos pequenos

- Coloque o schema **também no prompt**, não só no parâmetro `format`. A documentação do Ollama recomenda isso para ancorar a resposta.
- Use `description` em cada campo do schema. É instrução gratuita.
- `temperature=0` para extração. Você quer consistência, não criatividade.
- Se o resultado for ruim, mostre um exemplo pronto no `system` (*few-shot*). Funciona melhor que explicar mais.
- Esquemas pequenos e planos funcionam melhor. Quebre tarefas grandes em chamadas pequenas.

## Quebre de propósito

1. Remova o schema do prompt (deixe só o `format`) e compare a qualidade das tags em dez notas.
2. Peça `tags` com no máximo 1 item no schema, mas deixe a regra de 1 a 5 em `validar`. Veja o laço de correção brigar com o schema.
3. Mande uma nota vazia. Mande uma nota em inglês. Mande um texto com 50 mil caracteres (estoura o contexto: o que acontece?).
4. Troque `tentativas=3` por `1` e rode em 20 notas. Quantas falham?

## Rodando em todo o vault

Escreva um script `tagear_vault.py` que percorra todas as notas, extraia os metadados e imprima uma tabela. Isso você faz sozinho, usando `Vault.notas()` do Capítulo 6 ou `Path.rglob("*.md")` por enquanto.

## Desafios

1. Adicione ao schema o campo `prioridade` com valores `"alta"`, `"media"`, `"baixa"` (use `enum`). O modelo respeita?
2. Faça o script gravar as tags sugeridas no frontmatter da nota. Pense: isso é uma escrita. Que cuidado você tomaria? (O Capítulo 7 responde.)
3. Meça: em 20 notas, quantas vezes a primeira tentativa já vem válida? Esse número é a sua primeira **métrica de avaliação**.

## Checklist

- [ ] Você usa `format` com JSON Schema e valida o resultado.
- [ ] Você sabe a diferença entre estrutura válida e conteúdo correto.
- [ ] Você tem um laço de correção com limite de tentativas.
- [ ] Você mediu a taxa de acerto da primeira tentativa.
