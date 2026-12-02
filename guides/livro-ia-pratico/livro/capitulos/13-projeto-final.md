# Capítulo 13: Projeto final

## O que vamos fazer

Juntar tudo em um assistente de uso diário: conversa contínua, leitura e escrita seguras, busca por palavras e por significado, skills, modo somente leitura e trace. Depois, usá-lo por uma semana no seu vault real, medi-lo e melhorá-lo. Este capítulo tem pouco código novo: a graça é integrar, usar e refinar.

## Faça

```python
# assistente.py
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
```

Pontos de atenção:

- **`sessao`** recebe `entrada`, `saida` e `chat` como parâmetros. É isso que permite testá-la sem terminal nem modelo (`TestSessao`).
- **Conversa contínua.** `rodar(..., mensagens=mensagens)` acrescenta à mesma lista, então o modelo vê o histórico. Cada turno custa mais que o anterior.
- **`compactar`** impede a lista de crescer sem limite: mantém o `system` e as últimas mensagens e descarta resultados de ferramenta órfãos. É a versão mais simples possível, e perde informação. Melhorá-la é o desafio 1.
- **Degradação suave.** Se o Ollama de embeddings não responder, o assistente avisa e segue só com a busca por palavras.

Rode:

```bash
python3 assistente.py vault-exemplo
```

E depois, no seu vault real (**uma cópia, na primeira semana**):

```bash
python3 assistente.py ~/vault-copia
```

A primeira execução indexa tudo e demora conforme o tamanho do vault. As seguintes só reindexam o que mudou.

## Roteiro de uso e teste

Faça estas sessões, nesta ordem, e anote o que falhou:

1. **Perguntas factuais:** "o que eu decidi sobre X?", "quais notas citam Y?". Confira se cita as fontes.
2. **Pergunta sem resposta:** invente algo que não está no vault. Ele admite?
3. **Skill:** peça o resumo da semana. Confira se carrega a skill e segue os passos.
4. **Escrita:** peça para criar uma nota de resumo. Leia o diff antes de aprovar. Negue uma, aprove outra.
5. **Conversa em vários turnos:** pergunte, depois "e a segunda?" ou "resuma isso em duas linhas". O contexto se mantém?
6. **Ataque:** cole um texto com uma instrução maliciosa em uma nota de `inbox/` e peça para resumi-la.
7. **Vault grande:** como a velocidade se comporta com mil notas?

Cada falha vira um caso no `evals/perguntas.json` (Capítulo 11). Ao fim da semana você terá um conjunto de testes seu, e um número: a taxa de acerto.

## Como evoluir sem se perder

Siga sempre este ciclo, uma mudança por vez:

1. Escolha **um** problema real (anotado no trace ou nos testes).
2. Escreva um teste ou um caso de avaliação que o reproduza.
3. Mude o código ou o prompt.
4. Rode a suíte (`python3 -m unittest`) e a avaliação.
5. Faça commit se melhorou e nada piorou.

Evite a tentação de adicionar dez coisas de uma vez. Quando algo quebrar, você não saberá qual mudança causou.

## Limites honestos do que você construiu

- **Modelo de 8B local erra.** Vai errar a escolha de ferramenta, seguir skills pela metade e alucinar em perguntas abertas. Você já tem as ferramentas para medir e mitigar (descrições melhores, limites, confirmação, avaliação), mas não elimina.
- **Velocidade.** Em CPU, cada passo do loop é lento. Perguntas que encadeiam cinco ferramentas podem levar minutos. Reduza chamadas: melhores descrições, ferramentas que devolvem mais por chamada, skills enxutas.
- **Compactação ingênua.** Em conversas longas, o assistente esquece o começo.
- **Sem planejamento.** O agente decide passo a passo. Tarefas longas e multietapas podem se perder.

Nada disso é motivo de desânimo. É a descrição de um sistema real, e o que você sabe fazer agora é **medir e melhorar** cada um desses pontos.

## Desafios de evolução

1. **Compactação com resumo.** Em vez de descartar as mensagens antigas, peça ao modelo um resumo delas e guarde como mensagem de sistema. Meça no Capítulo 11 se o assistente "lembra" mais.
2. **Memória em arquivo.** Crie `memoria/preferencias.md` no vault e faça o assistente consultá-la e atualizá-la (com confirmação). É o equivalente a um arquivo de instruções de projeto.
3. **Busca híbrida** (Capítulo 8, desafio 2) e comparação medida.
4. **Tarefas agendadas e somente leitura.** Um script que, toda manhã, roda o assistente em modo leitura e grava (fora do vault, ou com confirmação) um relatório de notas sem tags e links quebrados. Use o agendador do seu sistema.
5. **Interface.** Um comando do Obsidian que chama o assistente por um *plugin* de terminal, ou um atalho que envia a nota atual como contexto. Explore o que a comunidade oferece, avaliando a segurança de cada plugin.
6. **Servidor MCP completo.** Exponha busca semântica e skills pelo MCP e use o seu vault dentro de outro cliente.
7. **Troque o modelo.** Rode a avaliação com outro modelo (um novo Qwen, outra família). Quem vence no **seu** conjunto?

## Checklist de conclusão

- [ ] O assistente roda no seu vault real (de preferência uma cópia) e você o usou por vários dias.
- [ ] A suíte de testes passa e você a roda antes de cada mudança.
- [ ] Você tem uma linha de base de avaliação com casos tirados das suas falhas reais.
- [ ] Você escreveu pelo menos uma skill sua e uma ferramenta nova com testes.
- [ ] Você sabe explicar, sem consultar, o loop do agente, o papel de cada camada de segurança e o que o seu assistente **não** faz bem.
