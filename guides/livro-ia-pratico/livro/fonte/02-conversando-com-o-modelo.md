# Capítulo 2: Conversando com o modelo

## O que vamos fazer

Falar com o Ollama primeiro com `curl`, depois com um cliente Python de 70 linhas e, por fim, com um chat de terminal com streaming. Ao final você entende o que realmente trafega entre o seu código e o modelo.

## Faça: a primeira chamada, com curl

```bash
curl http://localhost:11434/api/chat -d '{
  "model": "qwen3:8b",
  "messages": [{"role": "user", "content": "Explique o que é um token em uma frase."}],
  "stream": false,
  "think": false
}'
```

A resposta é um JSON. Olhe estes campos:

- `message.content`: o texto gerado.
- `done`: `true` quando terminou.
- `eval_count` e `eval_duration`: quantos tokens gerou e em quanto tempo (em nanossegundos). Divida um pelo outro e você recalcula o seu `eval rate`.

O parâmetro `think: false` desliga a fase de "pensar em voz alta" que modelos de raciocínio como o Qwen3 fazem por padrão. Para agentes locais em CPU, ela costuma gastar tempo demais. No Capítulo 11 você vai medir se vale a pena ligar.

## Faça: o cliente em Python

O arquivo abaixo é o único que fala HTTP com o Ollama. Todo o resto do livro importa ele.

@@ollama_client.py@@

Leia o código com calma. Cinco decisões importam:

1. **Só biblioteca padrão** (`urllib`). Zero dependências, nada para quebrar.
2. **Configuração por ambiente**: `OLLAMA_HOST`, `MODEL`, `NUM_CTX`. Trocar de modelo não exige editar código.
3. **`num_ctx` sempre explícito**, para não depender do padrão da versão instalada.
4. **Erro amigável** quando o servidor está desligado, em vez de um traceback de rede.
5. **`chat_stream`** devolve pedaços conforme chegam, em vez de esperar a resposta toda.

Teste no terminal do Python:

```python
import ollama_client as ol
print(ol.chat([{"role": "user", "content": "Diga oi em três idiomas."}])["content"])
```

## Faça: o chat de terminal

@@chat.py@@

```bash
python3 chat.py
```

Converse por alguns turnos. Pergunte seu nome na primeira mensagem e peça para ele repetir na terceira.

## Por que funciona: o modelo não tem memória

O fato mais importante do livro inteiro: **o modelo não lembra nada entre chamadas**. Quem "lembra" é o seu programa, que reenvia o histórico completo a cada turno. Olhe `chat.py`: a lista `mensagens` cresce, e ela inteira vai na requisição seguinte.

Consequências que você vai sentir:

- Conversas longas ficam mais lentas, porque o modelo reprocessa o histórico.
- Quando o histórico ultrapassa `num_ctx`, o começo é cortado. O modelo "esquece" por falta de espaço, sem avisar.
- A "personalidade" vem da mensagem `system`. Ela é só texto no começo da lista.

Os três papéis das mensagens:

| Papel | Quem escreve | Para quê |
|-------|--------------|----------|
| `system` | Você, o desenvolvedor | Regras e contexto fixos |
| `user` | A pessoa | Pedidos |
| `assistant` | O modelo | Respostas (e, no Cap. 4, pedidos de ferramenta) |

## Quebre de propósito

1. **Esqueça o contexto.** Rode `NUM_CTX=512 python3 chat.py`. Cole um texto grande e depois pergunte sobre o começo dele. Veja o modelo errar ou inventar. Agora você viu a janela de contexto acontecendo.
2. **Mude a temperatura.** Em `chat_stream` e `chat`, `temperature` controla a aleatoriedade. Faça a mesma pergunta criativa cinco vezes com `0` e cinco com `1.0`. Compare.
3. **Apague o histórico.** Comente a linha que acrescenta a resposta do assistente em `mensagens`. O modelo passa a falar sozinho.
4. **Desligue o Ollama** e rode o chat. Leia a mensagem de erro que escrevemos.

## Desafios

1. Faça o `chat.py` salvar a conversa em um arquivo `.md` ao sair, com um título por data. (Sim: já é o embrião do assistente de vault.)
2. Adicione o comando `/limpar` que zera o histórico mantendo o `system`.
3. Mostre ao fim de cada resposta quantos tokens por segundo foram gerados. Dica: a última parte do stream traz `eval_count` e `eval_duration`; hoje o cliente as descarta.
4. Estime quanto do contexto está ocupado. Dica: não existe contador exato sem o tokenizador, mas o campo `prompt_eval_count` da resposta informa os tokens de entrada.

## Checklist

- [ ] Você chamou a API com `curl` e leu os campos da resposta.
- [ ] Você explica por que o histórico é reenviado a cada turno.
- [ ] Você viu o modelo "esquecer" ao reduzir `NUM_CTX`.
- [ ] Você sabe o que `temperature` e `think` fazem.
- [ ] O chat de terminal roda com streaming.
