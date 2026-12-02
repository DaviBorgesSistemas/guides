# Capítulo 15: Histórias longas

## O que vamos fazer

Escrever uma história de vários capítulos sem que o modelo esqueça nomes, repita cenas ou conclua cedo demais. Vamos construir um **pipeline**: premissa, plano, bíblia da história, capítulo a capítulo, com memória guardada **fora** do modelo, no Obsidian, e com progresso salvo para retomar de onde parou.

## Por que um pedido só não funciona

Se você pedir "escreva uma novela" de uma vez, três coisas dão errado, e você já conhece as causas:

1. **Limite de tokens e de tamanho.** O modelo escreve menos do que o pedido e corta no meio (Capítulo 14).
2. **Contexto finito.** Quando o texto cresce, o início sai da janela e o modelo esquece os fatos (Capítulo 2).
3. **Sem plano.** Cada trecho nasce do anterior sem destino: a trama deriva, os nomes mudam, o final chega sem preparação.

A solução vem de engenharia, não de modelo maior: **decompor** a tarefa e dar ao modelo, a cada passo, só o contexto que importa.

## A arquitetura

```text
premissa
   │
   ▼
PLANO (JSON validado): título, tom, personagens, capítulos com resumo
   │            └─► bíblia + fichas de personagem no vault
   ▼
para cada capítulo:
   contexto = plano + resumo do que já aconteceu + final do capítulo anterior
   texto    = modelo escreve o capítulo
   resumo   = modelo resume o capítulo em 2-3 frases   ──► entra no contexto do próximo
   salva a nota e o progresso (_estado.json)
```

Três ideias carregam o sistema:

- **O plano é saída estruturada** (Capítulo 3): JSON com esquema, validado, com nova tentativa se o plano vier com o número errado de capítulos ou nomes repetidos.
- **A memória é um resumo rolante** e o **final literal** do capítulo anterior. O resumo guarda os fatos; o final garante a continuidade do estilo e da cena.
- **O estado em disco** permite interromper e retomar. Em CPU, uma história pode levar muito tempo, e uma queda de energia não deveria custar tudo.

## Faça

@@escritor.py@@

Rode com poucos capítulos e poucas palavras na primeira vez:

```bash
python3 escritor.py vault-historias "Uma faroleira descobre que a luz do farol atrai algo do mar" --capitulos 3 --palavras 350
```

Estime o tempo antes: tokens ≈ palavras × 1,5 a 2 em português (meça no seu modelo); divida pelo seu `eval rate`. Três capítulos de 350 palavras, mais os resumos e o plano, podem levar de vários minutos a algumas dezenas, dependendo da máquina.

Depois abra o Obsidian em `vault-historias/historias/` e olhe:

- `00-biblia.md`: premissa, tom, personagens e capítulos, tudo com `[[links]]`.
- `personagens/`: uma ficha por personagem.
- `01-...md`, `02-...md`: os capítulos, com um rodapé "Personagens neste capítulo" linkando às fichas.
- O **grafo** do Obsidian (painel de grafo): a bíblia no centro, capítulos e personagens ligados a ela. É a sua história como mapa.

### Interrompa e retome

Aperte `Ctrl+C` durante o capítulo 2. Rode o **mesmo comando** de novo. Você verá `retomando: 1 capítulo(s) já escrito(s)` e o capítulo 1 não será refeito. O progresso mora em `_estado.json`; para recomeçar do zero, apague a pasta da história.

## Por que funciona

### O que vai no prompt de cada capítulo

Leia `prompt_capitulo`. Cada chamada recebe o título, o tom, **todos** os personagens, o plano completo, o resumo do que já aconteceu, o final do capítulo anterior e uma tarefa explícita. Duas frases fazem diferença: "Não repita o que já aconteceu" e "Não conclua a história: ela continua" (trocada por "conclua a história" só no último capítulo). Sem elas, modelos pequenos tendem a fechar a trama em todo capítulo.

### O resumo rolante é limitado de propósito

`juntar_resumos` descarta os resumos mais **antigos** quando passam de 2500 caracteres. Em histórias muito longas isso perde fatos do começo. A solução de verdade é mais cara (por exemplo, um resumo de resumos, ou buscar na bíblia com a busca semântica do Capítulo 8) e está nos desafios.

### Avisos em vez de erros silenciosos

Cada capítulo recebe duas verificações baratas:

- `truncado: true` se o modelo foi cortado pelo limite de tokens.
- `alerta` se **nenhum** personagem do plano aparece no texto. Um capítulo sem personagens costuma indicar que o modelo se perdeu.

Elas não provam que a história é boa, mas pegam falhas grosseiras, e o Capítulo 17 as reúne em um relatório.

### Nomes seguros

`nome_seguro` remove caracteres que quebrariam arquivo ou `[[link]]` (`/`, `:`, `[`, `#`...). Nomes de personagens vêm do modelo, ou seja, de fora do seu controle: trate-os como entrada não confiável.

## Quebre de propósito

1. Em `prompt_capitulo`, apague a seção "O QUE JÁ ACONTECEU" e escreva três capítulos. Compare a continuidade com a versão completa.
2. Tire "FINAL DO CAPÍTULO ANTERIOR". O que muda no começo de cada capítulo?
3. Peça 8 capítulos com um modelo pequeno. O plano sai com 8? Observe as tentativas de correção.
4. Altere o plano à mão em `_estado.json` (troque o nome de um personagem) e retome. O que acontece com os capítulos já escritos?
5. Faça `num_predict` baixo e veja os avisos de truncamento.
6. Interrompa durante a geração do **resumo**, não do capítulo. A retomada refaz o quê?

## Desafios

1. **Reescrever um capítulo.** Adicione `--refazer N`, que apaga o capítulo N e os seguintes do estado e gera de novo a partir dele.
2. **Voz.** Acrescente ao plano um campo `ponto_de_vista` ("primeira pessoa, Marina") e faça `prompt_capitulo` usá-lo.
3. **Estado dos personagens.** Depois de cada capítulo, peça ao modelo (com saída estruturada) para atualizar a ficha de cada personagem citado: onde está, o que sabe, o que mudou. Reinsira isso no próximo prompt.
4. **Memória por busca.** Em vez de só o resumo rolante, indexe os capítulos já escritos com `Indice` (Capítulo 8) e traga os 3 trechos mais relevantes ao resumo do capítulo atual.
5. **Primeira cena, depois o resto.** Experimente gerar primeiro uma lista de cenas por capítulo e escrever cena a cena. Melhora a coerência? Como você mede?
6. **Estimativa de tempo.** Exiba uma previsão de duração antes de começar, usando o `eval rate` medido no Capítulo 14.

## Checklist

- [ ] Você gerou uma história de 3 capítulos e a abriu no Obsidian, com bíblia, personagens e grafo.
- [ ] Você interrompeu e retomou sem refazer capítulos prontos.
- [ ] Você sabe por que o contexto de cada capítulo tem plano, resumo rolante e final anterior.
- [ ] Você sabe o que os avisos `truncado` e `alerta` significam e o que **não** garantem.
- [ ] Você sabe nomear dois limites desse pipeline.
