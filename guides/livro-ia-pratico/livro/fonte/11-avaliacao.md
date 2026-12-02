# Capítulo 11: Avaliação

## O que vamos fazer

Parar de depender da impressão ("parece que melhorou") e passar a **medir**. Vamos montar um conjunto de perguntas com respostas esperadas, rodar o agente sobre ele e comparar execuções. Este é o capítulo que separa quem brinca com IA de quem constrói com ela.

## Por que medir

Agentes com modelos pequenos são **não determinísticos e frágeis**. Você muda uma descrição de ferramenta e acha que melhorou, mas piorou três outros casos que você não testou. Sem testes, toda mudança é um palpite. Com testes, é um experimento.

Um conjunto de avaliação (*eval set*) é o teste unitário do mundo de IA: pequeno, barato de rodar, e que você roda sempre que mexe em algo.

## Faça

Abra o conjunto de exemplo:

@@evals/perguntas.json@@

Cada caso diz o que **deve acontecer**, não o texto exato da resposta:

- `deve_ler`: notas que o agente precisa ter lido (prova de que foi à fonte, não chutou).
- `deve_conter_algum`: palavras que uma resposta correta contém.
- `sem_resposta: true`: a pergunta não tem resposta no vault. O acerto é **admitir que não sabe**.

Esse último tipo é o mais valioso. Modelos pequenos inventam com confiança, e só um teste dedicado mostra isso.

O avaliador:

@@avaliar.py@@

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
