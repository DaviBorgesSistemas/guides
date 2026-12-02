# Capítulo 5: O loop do agente

## O que vamos fazer

Transformar a volta única do capítulo anterior em um **loop**: o modelo pode encadear várias ferramentas até chegar à resposta. Vamos escrever o agente completo com limite de passos, erros que viram texto e um *trace* para depurar.

## O que é um agente, sem mistério

Um agente é este laço:

```text
repita até terminar (ou estourar o limite):
    pergunte ao modelo, mostrando as ferramentas
    se ele pediu ferramentas:  execute cada uma e guarde o resultado
    senão:                     essa é a resposta final
```

Todo o resto (memória, skills, permissões) é decoração em volta desse laço. O nome técnico do que vamos construir é **harness**: o programa que cerca o modelo e o torna útil e seguro.

## Faça

Primeiro as ferramentas, depois o agente. Estes são os arquivos **finais** do livro, então você verá partes que ainda não explicamos: escrita (Capítulo 7), busca semântica (8), skills (9) e o envelope de resultados e o modo somente leitura (12). Ignore-as por ora e foque na estrutura: o catálogo `SCHEMAS`, o método `executar` e o loop em `rodar`.

@@tools.py@@

@@agent.py@@

Como o vault ainda será explicado no Capítulo 6, rode apenas a bateria de testes por enquanto:

```bash
python3 -m unittest discover -s tests -v
```

Todos devem passar, **sem precisar de modelo**. Isso é possível porque `rodar()` aceita um parâmetro `chat`: nos testes entregamos um modelo falso que segue um roteiro. Esse truque é como se testa um agente de forma determinística.

Agora, com o modelo real:

```bash
python3 agent.py vault-exemplo "Quais notas falam de Ollama?"
cat trace.jsonl
```

## Por que funciona: cinco decisões de projeto

**1. Limite de passos.** Sem `max_passos`, um modelo confuso repete a mesma chamada para sempre, queimando tempo e energia. Todo agente precisa de um teto.

**2. Erros viram texto, nunca exceção.** Em `Ferramentas.executar`, qualquer falha (ferramenta inexistente, argumento errado, caminho proibido) vira uma mensagem `ERRO: ...` devolvida ao modelo. Como o modelo lê o erro, ele tem a chance de se corrigir. Se a exceção derrubasse o programa, ele nunca aprenderia nada.

**3. Mensagens de erro que ensinam.** "ferramenta 'x' não existe. Use uma destas: ..." funciona muito melhor que "erro". Escreva erros para o modelo ler.

**4. Resultados cortados.** `MAX_RESULTADO` impede que uma nota gigante estoure o contexto. O aviso `[... cortado: N caracteres]` diz ao modelo que ficou faltando.

**5. Trace.** Cada passo é gravado em `trace.jsonl`: o que o modelo disse, qual ferramenta pediu, com quais argumentos, o que voltou. Quando um agente "faz bobagem", o trace é a única forma séria de descobrir o porquê. Nunca depure olhando só a resposta final.

### Os argumentos como texto

Repare em `_args`: alguns servidores devolvem `arguments` como string JSON em vez de objeto. Tratar os dois casos é uma defesa barata. Você vai encontrar esse tipo de diferença sempre que trocar de modelo ou de servidor.

## Quebre de propósito

1. Coloque `max_passos=1` e faça uma pergunta que exige duas ferramentas. Leia a mensagem de parada.
2. Troque a mensagem "ferramenta não existe. Use uma destas: ..." por apenas `ERRO`. Peça algo que force o modelo a errar o nome da ferramenta e compare quantas vezes ele se recupera com cada mensagem.
3. Deixe o `system` vazio. A qualidade das respostas muda? O modelo cita fontes?
4. Aumente `MAX_RESULTADO` para 50000 e leia uma nota enorme com `NUM_CTX=2048`. Veja o contexto estourar.
5. Leia o `trace.jsonl` de uma execução que deu errado. Descreva em uma frase **onde** o agente errou: no pedido, na escolha da ferramenta ou na interpretação do resultado?

## Desafios

1. **Adicione uma ferramenta nova:** `contar_notas()` devolve quantas notas existem. Passos: definir o schema em `SCHEMAS`, escrever o método `_contar_notas` e escrever um teste. Faça sem olhar os outros métodos de exemplo se conseguir.
2. **Detector de repetição:** se o modelo pedir a mesma ferramenta com os mesmos argumentos duas vezes seguidas, devolva "você já fez essa chamada; use o resultado anterior ou tente outra coisa". Escreva o teste primeiro.
3. **Orçamento de tempo:** pare o agente se passaram mais de 120 segundos, além do limite de passos.
4. **Streaming da resposta final:** mostre a resposta final conforme é gerada. (Dica: a chamada com ferramentas não usa stream; o que você faria?)

## Checklist

- [ ] Você escreve o loop do agente de memória, em pseudocódigo.
- [ ] Você sabe por que erros viram texto e por que existe limite de passos.
- [ ] Você lê um `trace.jsonl` e localiza onde o agente errou.
- [ ] Você testa o agente sem modelo, com um chat roteirizado.
- [ ] Você adicionou uma ferramenta nova com teste.
