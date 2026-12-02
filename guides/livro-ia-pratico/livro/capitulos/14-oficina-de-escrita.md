# Capítulo 14: Oficina de escrita com Dolphin3

## O que vamos fazer

Usar o Ollama para escrever histórias de verdade: gerar um conto com o Dolphin3, controlar o estilo pelos parâmetros, salvar como nota do Obsidian e comparar modelos **às cegas** para decidir qual escreve melhor em português. Esta é a Parte III do livro: a mesma base dos capítulos anteriores aplicada à ficção.

## O Dolphin3 em duas linhas

O Dolphin3 é um modelo de uso geral de 8 bilhões de parâmetros, baseado no Llama 3.1. O download padrão tem cerca de 4,9 GB e a página do modelo anuncia janela de contexto de 128 mil tokens. Ele foi treinado para seguir bem o *system prompt* que **você** define, o que o torna um bom ponto de partida para escrita guiada. Cabe nos seus 16 GB, e é por isso que o usamos aqui.

Duas observações honestas:

- A janela anunciada (128K) não é a que você vai usar. Contexto grande consome RAM e deixa tudo lento; nossos scripts fixam `num_ctx` em 8192 (Capítulo 2).
- Um modelo que segue o que você pede segue também o que você pede **sem pensar**. O conteúdo e o uso das histórias são responsabilidade sua, e a licença do modelo (Llama 3.1) tem condições de uso. Leia-a na página do modelo.

## Faça

```bash
ollama pull dolphin3
ollama run dolphin3 --verbose
```

Escreva "Escreva três linhas de abertura para um conto de terror em uma casa que muda à noite" e anote o `eval rate`. Saia com `/bye`.

### Gerar uma história e salvá-la no Obsidian

Crie um vault só para as histórias (assim você não mistura com o vault de exemplo dos capítulos anteriores) e abra essa pasta no Obsidian:

```bash
mkdir vault-historias
```

```python
# historia.py
"""Gera UMA história e salva como nota markdown (Capítulo 14).

Uso:
  python historia.py "Título" "Prompt da história" --pasta ../meu-vault/historias
  python historia.py "Título" "Prompt" --modelo dolphin3 --criatividade alta --seed 7
"""
import argparse
import re
import sys
import unicodedata
from datetime import date
from pathlib import Path

import ollama_client

PERSONA = ("Você é um escritor de ficção em português do Brasil. Escreva prosa "
           "narrativa com cenas, diálogos e detalhes sensoriais. Mostre em vez de "
           "explicar. Entregue só a história, com título implícito: nada de "
           "comentários seus, avisos ou resumos no final.")

# Valores iniciais. São ponto de partida, não verdade: experimente (Quebre de propósito).
CRIATIVIDADE = {
    "baixa": {"temperature": 0.7, "top_p": 0.9, "repeat_penalty": 1.05},
    "media": {"temperature": 0.9, "top_p": 0.95, "repeat_penalty": 1.1},
    "alta":  {"temperature": 1.1, "top_p": 0.97, "repeat_penalty": 1.1},
}


def slug(titulo):
    """'A Cidade que Esqueceu o Sol' -> 'a-cidade-que-esqueceu-o-sol'."""
    sem_acento = unicodedata.normalize("NFD", titulo.lower())
    sem_acento = "".join(c for c in sem_acento if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "-", sem_acento).strip("-") or "sem-titulo"


def montar_md(titulo, texto, modelo, dia, criatividade, truncada, seed=None):
    campos = ["---", f'titulo: "{titulo}"', f"data: {dia}", f"modelo: {modelo}",
              f"criatividade: {criatividade}"]
    if seed is not None:
        campos.append(f"seed: {seed}")
    if truncada:
        campos.append("truncada: true")
    campos += ["tags: [historia]", "---", "", f"# {titulo}", "", texto.strip(), ""]
    return "\n".join(campos)


def caminho_livre(pasta, dia, titulo):
    """Nunca sobrescreve: acrescenta -2, -3... se o nome já existe."""
    base = f"{dia}-{slug(titulo)}"
    alvo = Path(pasta) / f"{base}.md"
    n = 2
    while alvo.exists():
        alvo = Path(pasta) / f"{base}-{n}.md"
        n += 1
    return alvo


def gerar_historia(titulo, prompt, pasta, modelo=None, criatividade="media",
                   max_tokens=1500, seed=None, chat_texto=None, hoje=None):
    chat_texto = chat_texto or ollama_client.chat_texto
    params = dict(CRIATIVIDADE[criatividade])
    temperatura = params.pop("temperature")
    opcoes = {**params, "num_predict": max_tokens}
    if seed is not None:
        opcoes["seed"] = seed
    texto, motivo = chat_texto(
        [{"role": "system", "content": PERSONA}, {"role": "user", "content": prompt}],
        model=modelo, temperature=temperatura, opcoes=opcoes)
    truncada = motivo == "length"
    dia = (hoje or date.today()).isoformat()
    Path(pasta).mkdir(parents=True, exist_ok=True)
    alvo = caminho_livre(pasta, dia, titulo)
    alvo.write_text(montar_md(titulo, texto, modelo or ollama_client.MODEL, dia,
                              criatividade, truncada, seed), encoding="utf-8")
    return alvo, truncada


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("titulo")
    ap.add_argument("prompt")
    ap.add_argument("--pasta", default="historias")
    ap.add_argument("--modelo")
    ap.add_argument("--criatividade", choices=CRIATIVIDADE, default="media")
    ap.add_argument("--max-tokens", type=int, default=1500)
    ap.add_argument("--seed", type=int)
    a = ap.parse_args(argv)
    try:
        alvo, truncada = gerar_historia(a.titulo, a.prompt, a.pasta, a.modelo,
                                        a.criatividade, a.max_tokens, a.seed)
    except ollama_client.OllamaError as e:
        print(f"ERRO: {e}")
        sys.exit(1)
    print(f"salvo em {alvo}")
    if truncada:
        print("AVISO: a história foi cortada pelo limite de tokens. "
              "Aumente --max-tokens ou peça uma história mais curta.")


if __name__ == "__main__":
    main()
```

```bash
python3 historia.py "A Casa que Muda" \
  "Escreva um conto de terror curto sobre uma casa que muda de formato à noite. Foque em suspense. Português do Brasil." \
  --pasta vault-historias/historias --modelo dolphin3
```

Abra o resultado no Obsidian: o arquivo `AAAA-MM-DD-a-casa-que-muda.md` tem frontmatter com título, data, modelo e criatividade, e o texto abaixo. Rode de novo com `--criatividade alta` e compare. Rode com `--seed 7` duas vezes e veja o que acontece com a repetição.

## Por que funciona: os botões de um escritor

Cada parâmetro muda **como o modelo escolhe a próxima palavra**:

| Parâmetro | O que faz | Efeito na escrita |
|-----------|-----------|-------------------|
| `temperature` | Sorteio mais ou menos ousado | Baixa: previsível e repetitiva. Alta: surpreendente, mas pode perder o fio |
| `top_p` | Corta as opções improváveis | Alta demais deixa passar palavras estranhas; baixa demais empobrece |
| `repeat_penalty` | Penaliza repetir palavras | Ajuda contra "ela olhou, ela olhou, ela olhou". Exagero causa palavras esquisitas |
| `num_predict` | Máximo de tokens | Corta o texto onde bater o limite, no meio da frase se precisar |
| `seed` | Semente do sorteio | Mesma semente e mesmos parâmetros tendem a repetir o texto: útil para comparar |

Os valores do script (`CRIATIVIDADE`) são **pontos de partida**, não receita. Você descobre os seus experimentando.

### Truncamento: o erro silencioso

Se `num_predict` for pequeno, a história é cortada no meio, sem aviso. O Ollama informa isso em `done_reason`: `"stop"` quando o modelo terminou sozinho, `"length"` quando o limite cortou. O nosso `chat_texto` devolve esse motivo e `historia.py` grava `truncada: true` no frontmatter. Acostume-se: **em escrita longa, sempre verifique o motivo de término**.

### O prompt de um escritor

Um pedido vago ("escreva um conto") dá um texto genérico. Os ingredientes que mais mudam o resultado:

- **Gênero e tom:** "terror psicológico, sem sangue", "comédia leve".
- **Premissa concreta:** quem, onde, qual é o conflito.
- **Ponto de vista e tempo verbal:** "primeira pessoa, passado".
- **Tamanho:** "cerca de 400 palavras". Modelos pequenos erram o tamanho; meça.
- **O que evitar:** clichês que você já viu o modelo repetir.
- **Idioma:** "português do Brasil" explícito. Sem isso, modelos às vezes escorregam para o inglês.

### O modelo "escritor" pronto

Em vez de repetir a persona e os parâmetros toda vez, crie um modelo derivado:

```
# modelos/escritor.Modelfile
# Um modelo "escritor" pronto para uso: Dolphin3 + persona + parâmetros de escrita.
# Criar:   ollama create escritor -f modelos/escritor.Modelfile
# Usar:    ollama run escritor      (ou MODEL=escritor nos scripts)
FROM dolphin3

SYSTEM """Você é um escritor de ficção em português do Brasil. Escreva prosa narrativa com cenas, diálogos e detalhes sensoriais. Mostre em vez de explicar. Entregue só a história, sem comentários seus, avisos ou resumos no final."""

PARAMETER temperature 0.9
PARAMETER top_p 0.95
PARAMETER repeat_penalty 1.1
PARAMETER num_ctx 8192
```

```bash
ollama create escritor -f modelos/escritor.Modelfile
MODEL=escritor python3 chat.py
```

`FROM` escolhe a base, `SYSTEM` fixa a persona, `PARAMETER` define os padrões. O modelo `escritor` não é um novo treinamento: é o Dolphin3 com configuração embutida, por isso ocupa praticamente o mesmo espaço em disco.

## Faça: qual modelo escreve melhor em português?

Não confie em opinião de internet nem na minha: decida com o **seu** olho, às cegas.

```python
# comparar_modelos.py
"""Comparação às cegas de modelos para escrita (Capítulo 14).

Gera o MESMO prompt em vários modelos, embaralha e grava A.md, B.md... sem revelar
qual é qual. Você lê, escolhe, e só depois revela.

  python comparar_modelos.py "prompt" dolphin3 qwen3:8b --pasta comparacao
  python comparar_modelos.py --revelar comparacao
"""
import argparse
import json
import random
from pathlib import Path

import ollama_client
from historia import PERSONA


def comparar(prompt, modelos, pasta, chat_texto=None, seed=None):
    chat_texto = chat_texto or ollama_client.chat_texto
    pasta = Path(pasta)
    pasta.mkdir(parents=True, exist_ok=True)
    ordem = list(modelos)
    random.Random(seed).shuffle(ordem)
    gabarito = {}
    for letra, modelo in zip("ABCDEFGH", ordem):
        texto, motivo = chat_texto(
            [{"role": "system", "content": PERSONA}, {"role": "user", "content": prompt}],
            model=modelo, temperature=0.9,
            opcoes={"repeat_penalty": 1.1, "num_predict": 1200, "seed": 42})
        cabecalho = f"# Texto {letra}\n\n" + ("(cortado pelo limite de tokens)\n\n" if motivo == "length" else "")
        (pasta / f"{letra}.md").write_text(cabecalho + texto.strip() + "\n", encoding="utf-8")
        gabarito[letra] = modelo
    (pasta / "gabarito.json").write_text(json.dumps(gabarito, indent=1), encoding="utf-8")
    return sorted(gabarito)


def revelar(pasta):
    return json.loads((Path(pasta) / "gabarito.json").read_text(encoding="utf-8"))


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("prompt", nargs="?")
    ap.add_argument("modelos", nargs="*")
    ap.add_argument("--pasta", default="comparacao")
    ap.add_argument("--revelar", metavar="PASTA")
    a = ap.parse_args(argv)
    if a.revelar:
        for letra, modelo in revelar(a.revelar).items():
            print(letra, "=", modelo)
        return
    if not a.prompt or len(a.modelos) < 2:
        ap.error("informe o prompt e pelo menos dois modelos")
    letras = comparar(a.prompt, a.modelos, a.pasta)
    print(f"Leia {', '.join(l + '.md' for l in letras)} em {a.pasta}/, escolha o melhor "
          f"e só então rode: python comparar_modelos.py --revelar {a.pasta}")


if __name__ == "__main__":
    main()
```

```bash
ollama pull qwen3:8b
python3 comparar_modelos.py "Escreva uma cena de 300 palavras: uma faroleira ouve batidas vindas do mar." \
  dolphin3 qwen3:8b --pasta comparacao
```

Leia `A.md` e `B.md` sem saber quem é quem. Anote qual prefere e por quê (ritmo, vocabulário, naturalidade do português, repetições). Só então revele:

```bash
python3 comparar_modelos.py --revelar comparacao
```

Repita com três prompts diferentes. Um empate é resultado válido. Se um dos modelos tiver o selo de "raciocínio", lembre que o nosso cliente desliga o `think` por padrão (Capítulo 2): teste também com ele ligado e veja se a prosa melhora ou só demora mais.

## Quebre de propósito

1. Gere a mesma história com `temperature` 0.2 e 1.5. Descreva a diferença em uma frase.
2. Tire a persona (`PERSONA`) e veja o texto: aparecem comentários do modelo ("Aqui está o seu conto:")?
3. Use `--max-tokens 100` e confira o aviso de truncamento e o frontmatter.
4. Peça "uma história de 3000 palavras". Quantas ele escreve de verdade? Isso mostra por que o próximo capítulo divide o trabalho.
5. Gere dez começos com `repeat_penalty` 1.0 e depois 1.3. O que muda?
6. Peça o conto sem dizer o idioma, em inglês e em português. Observe.

## Desafios

1. Adicione `--formato` ao `historia.py`, com opções `conto`, `cena` e `poema`, cada uma com um prompt-base diferente.
2. Faça o script gerar **três versões** com sementes diferentes e salvar as três, para você escolher.
3. Crie uma segunda persona (humor, ficção científica) e um segundo Modelfile.
4. Meça o tempo de geração por palavra no seu computador e escreva na nota do vault: será a base para estimar prazos no Capítulo 15.
5. Faça uma checagem automática de "história cortada": termina em ponto final? Combine com `done_reason`.

## Checklist

- [ ] O Dolphin3 roda e você sabe o `eval rate` dele na sua máquina.
- [ ] Você gerou histórias salvas no vault com frontmatter.
- [ ] Você sabe o efeito de `temperature`, `top_p`, `repeat_penalty`, `num_predict` e `seed`.
- [ ] Você sabe ler `done_reason` e identificar texto cortado.
- [ ] Você comparou dois modelos às cegas e tem uma preferência baseada no que leu.
