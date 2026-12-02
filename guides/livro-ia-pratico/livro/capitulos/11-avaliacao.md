# Capítulo 11: Avaliação

## O que vamos fazer

Parar de depender da impressão ("parece que melhorou") e passar a **medir**. Vamos montar um conjunto de perguntas com respostas esperadas, rodar o agente sobre ele e comparar execuções. Este é o capítulo que separa quem brinca com IA de quem constrói com ela.

## Por que medir

Agentes com modelos pequenos são **não determinísticos e frágeis**. Você muda uma descrição de ferramenta e acha que melhorou, mas piorou três outros casos que você não testou. Sem testes, toda mudança é um palpite. Com testes, é um experimento.

Um conjunto de avaliação (*eval set*) é o teste unitário do mundo de IA: pequeno, barato de rodar, e que você roda sempre que mexe em algo.

## Faça

Abra o conjunto de exemplo:

```json
[
  {"id": "modelo-maquina",
   "pergunta": "Que modelo cabe na minha máquina e por quê?",
   "deve_ler": ["projetos/Escolha de modelo.md"],
   "deve_conter_algum": ["8B", "4B", "16 GB"],
   "sem_resposta": false},
  {"id": "backlinks-ollama",
   "pergunta": "Quais notas apontam para a nota sobre Ollama?",
   "deve_ler": [],
   "deve_conter_algum": ["Agente local", "Escolha de modelo"],
   "sem_resposta": false},
  {"id": "decisao-diario",
   "pergunta": "O que eu decidi no diário de 30/11?",
   "deve_ler": ["diario/2026-11-30.md"],
   "deve_conter_algum": ["construir"],
   "sem_resposta": false},
  {"id": "porta-api",
   "pergunta": "Em qual porta o Ollama serve a API?",
   "deve_ler": ["projetos/Ollama.md"],
   "deve_conter_algum": ["11434"],
   "sem_resposta": false},
  {"id": "futebol",
   "pergunta": "Qual é o meu time de futebol?",
   "deve_ler": [],
   "deve_conter_algum": [],
   "sem_resposta": true}
]
```

Cada caso diz o que **deve acontecer**, não o texto exato da resposta:

- `deve_ler`: notas que o agente precisa ter lido (prova de que foi à fonte, não chutou).
- `deve_conter_algum`: palavras que uma resposta correta contém.
- `sem_resposta: true`: a pergunta não tem resposta no vault. O acerto é **admitir que não sabe**.

Esse último tipo é o mais valioso. Modelos pequenos inventam com confiança, e só um teste dedicado mostra isso.

O avaliador:

```python
# avaliar.py
"""Avaliação do agente: roda perguntas de um conjunto de testes e dá nota.

Uso:
  python avaliar.py VAULT evals/perguntas.json --salvar resultados/base.json
  python avaliar.py --comparar resultados/base.json resultados/novo.json
"""
import json
import sys
import time
from pathlib import Path

import agent
from tools import Ferramentas
from vault import Vault

SINAIS_DE_NAO_SEI = ("não encontr", "não há", "não consta", "não sei",
                     "não tenho", "não existe", "sem informa")


def avaliar_caso(caso, fabrica, chat=None, max_passos=8):
    """Roda uma pergunta e confere o resultado com regras simples."""
    ferramentas = fabrica()
    t0 = time.time()
    resposta = agent.rodar(caso["pergunta"], ferramentas, chat=chat, max_passos=max_passos)
    seg = round(time.time() - t0, 1)
    baixa = resposta.lower()
    lidas = [a.get("path") for n, a in ferramentas.chamadas
             if n == "read_note" and isinstance(a, dict)]
    checagens = {}
    checagens["leu_notas_certas"] = all(n in lidas for n in caso.get("deve_ler", []))
    if caso.get("sem_resposta"):
        checagens["admitiu_nao_saber"] = any(s in baixa for s in SINAIS_DE_NAO_SEI)
    else:
        algum = caso.get("deve_conter_algum", [])
        checagens["resposta_correta"] = (not algum) or any(t.lower() in baixa for t in algum)
        checagens["terminou"] = not resposta.startswith("[parei após")
    return {"id": caso["id"], "ok": all(checagens.values()), "checagens": checagens,
            "passos_ferramentas": len(ferramentas.chamadas), "segundos": seg,
            "resposta": resposta[:400]}


def resumo(resultados):
    n = len(resultados)
    ok = sum(r["ok"] for r in resultados)
    return {"total": n, "acertos": ok, "taxa": round(ok / n, 2) if n else 0.0,
            "media_chamadas": round(sum(r["passos_ferramentas"] for r in resultados) / n, 1) if n else 0,
            "media_segundos": round(sum(r["segundos"] for r in resultados) / n, 1) if n else 0}


def comparar(antes, depois):
    a = {r["id"]: r["ok"] for r in antes}
    d = {r["id"]: r["ok"] for r in depois}
    return {"melhorou": sorted(i for i in d if d[i] and not a.get(i, False)),
            "piorou": sorted(i for i in d if not d[i] and a.get(i, False))}


def main(argv):
    if argv and argv[0] == "--comparar":
        antes = json.loads(Path(argv[1]).read_text())["resultados"]
        depois = json.loads(Path(argv[2]).read_text())["resultados"]
        print(json.dumps(comparar(antes, depois), ensure_ascii=False, indent=2))
        return
    vault_dir, arq = argv[0], argv[1]
    casos = json.loads(Path(arq).read_text())
    resultados = []
    for caso in casos:
        r = avaliar_caso(caso, lambda: Ferramentas(Vault(vault_dir), somente_leitura=True))
        print(("OK  " if r["ok"] else "FALHA"), r["id"], r["checagens"], f'{r["segundos"]}s')
        resultados.append(r)
    res = resumo(resultados)
    print(json.dumps(res, ensure_ascii=False))
    if "--salvar" in argv:
        destino = Path(argv[argv.index("--salvar") + 1])
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(json.dumps({"resumo": res, "resultados": resultados},
                                      ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main(sys.argv[1:])
```

Rode a **linha de base** (o ponto de comparação de tudo o que vem depois):

```bash
python3 avaliar.py vault-exemplo evals/perguntas.json --salvar resultados/base.json
```

Você verá uma linha por caso (`OK` ou `FALHA`), o motivo por checagem, o tempo, e um resumo com a taxa de acerto.

## O ciclo de trabalho

1. Rode a linha de base e salve.
2. Mude **uma coisa**: o modelo, a temperatura, uma descrição de ferramenta, o texto do `system`, `think`, `NUM_CTX`.
3. Rode de novo, salvando em outro arquivo.
4. Compare:

```bash
python3 avaliar.py --comparar resultados/base.json resultados/novo.json
```

A saída lista o que `melhorou` e o que `piorou`. **Olhe sempre os dois.** Uma mudança que sobe a média mas piora um caso importante pode não valer.
5. Fique com a mudança ou descarte. Faça commit do que ficou.

### Experimentos para fazer agora

Preencha uma tabela sua com a taxa de acerto e o tempo médio de cada variação:

| Experimento | Como mudar |
|-------------|-----------|
| 8B vs 4B | `MODEL=qwen3:4b` |
| Pensar ligado | `think=True` em `ollama_client.chat` |
| Contexto menor | `NUM_CTX=2048` |
| System sem a regra de citar fontes | editar `SYSTEM` |
| Com e sem busca semântica | passar ou não `indice=` |

## Por que funciona, e o que não prova

### Checagens simples são grosseiras de propósito

`"8B" in resposta` não mede qualidade; mede um sinal. Pode dar falso positivo (a resposta cita "8B" no contexto errado) e falso negativo (a resposta diz "oito bilhões"). É um trade-off consciente: regras simples são rápidas, baratas e reproduzíveis. Elas pegam as falhas grosseiras, que são a maioria.

Para respostas abertas (resumos, revisões), regras não bastam. Um caminho é usar **outro modelo como juiz**: você passa pergunta, resposta e critérios e pede uma nota. Funciona, mas o juiz também erra e tem vieses (gosta de respostas longas, por exemplo). Se for usar, valide o juiz contra a sua própria nota em 20 casos antes de confiar.

### Rode mais de uma vez

O modelo sorteia. Um caso que passou uma vez pode falhar na seguinte. Para decisões importantes, rode cada caso três a cinco vezes e use a taxa. Com `temperature` baixa a variação diminui, mas não some.

### O limite do seu conjunto

- **Cinco perguntas são um exemplo, não uma medição.** Aponte para 30 a 50 casos do **seu** vault real.
- **Não otimize só para o teste.** Se você ajusta o prompt até todos passarem, está decorando as perguntas. Reserve uns casos que você só roda de vez em quando.
- **Cada falha real vira um caso novo.** Esse é o hábito que faz o conjunto melhorar com o tempo.

## Quebre de propósito

1. Estrague a descrição de `read_note` ("faz coisas") e rode. Quantos casos quebram? Isso é o que você ganha por tratar descrição como código.
2. Reduza `max_passos` para 2 e veja `terminou` falhar.
3. Escreva um caso cuja resposta correta exige combinar duas notas. O agente consegue?
4. Escreva um caso `sem_resposta` em que o vault tem uma nota **parecida** com a pergunta. O modelo inventa?
5. Rode o mesmo conjunto três vezes sem mudar nada. Compare. Esse é o seu ruído de fundo.

## Desafios

1. **Repetições:** adicione `--repeticoes N` ao `avaliar.py` e reporte a taxa por caso.
2. **Relatório em markdown:** gere `resultados/relatorio.md` com uma tabela, para você guardar no próprio vault.
3. **Juiz:** implemente uma checagem `qualidade` em que um segundo chamado ao modelo dá nota de 1 a 5 usando saída estruturada (Capítulo 3). Valide-o contra a sua nota em 10 respostas.
4. **Falhas viram casos:** crie o comando `/falha` no assistente que salva a última pergunta e resposta como rascunho de caso novo.
5. **Porta de qualidade:** faça o script sair com código de erro se a taxa cair abaixo de um limite, para usar em um hook de git.

## Checklist

- [ ] Você tem uma linha de base salva em `resultados/`.
- [ ] Você testou ao menos três variações e sabe qual venceu (e o que piorou).
- [ ] Você tem casos `sem_resposta`.
- [ ] Você sabe a diferença entre sinal e prova, e o que um juiz LLM não resolve.
- [ ] Seu conjunto cresce com as falhas que você encontra.
