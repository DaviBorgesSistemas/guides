# Capítulo 17: Editor e continuidade

## O que vamos fazer

Escrever é metade do trabalho; revisar é a outra. Vamos montar um **editor** para as histórias do vault: um verificador mecânico de continuidade, duas skills (estilo e revisão de capítulo) e o uso do assistente do Capítulo 13 para revisar com a bíblia da história ao lado.

## Duas camadas de revisão

O Capítulo 11 ensinou que checagens simples pegam falhas grosseiras e que o resto precisa de julgamento. Aqui é igual:

1. **Mecânica, determinística, rápida:** links quebrados, capítulos cortados, capítulos sem personagens, nomes próprios que não estão na bíblia. É código, roda sempre, não alucina.
2. **Editorial, por modelo, com leitura:** coerência de fatos, tom, voz, repetição. O modelo lê o capítulo **e a bíblia** e aponta problemas. Pode errar, e por isso é sempre você quem decide.

Fazer a camada 1 primeiro economiza tempo do modelo e da sua paciência.

## Faça: o verificador

```python
# continuidade.py
"""Checagens determinísticas de continuidade de uma história no vault (Capítulo 17).

Não "entende" a história: só pega falhas mecânicas e baratas de achar, e aponta
suspeitos para você (ou para o agente) olhar. Uso:
  python continuidade.py CAMINHO_DO_VAULT historias/NOME-DA-HISTORIA
"""
import re
import sys
from collections import Counter
from pathlib import Path

from vault import Vault, links_da_nota, parse_nota

# Palavras capitalizadas comuns no meio de frases que não são nomes próprios.
IGNORAR = {"Brasil", "Deus", "Senhor", "Senhora", "Dona", "Dom"}


def nomes_proprios_suspeitos(texto, conhecidos, minimo=2):
    """Palavras capitalizadas NO MEIO de frases, repetidas, que não são personagens
    conhecidos. Podem ser lugares (ok) ou um personagem que o modelo inventou."""
    conhecidos_baixo = {p.lower() for c in conhecidos for p in c.split()}
    contagem = Counter()
    for m in re.finditer(r"(?<![.!?…\n\"“—\-] )(?<!^)(?<=[a-zà-ú,;:] )([A-ZÀ-Ú][a-zà-ú]{2,})", texto):
        palavra = m.group(1)
        if palavra not in IGNORAR and palavra.lower() not in conhecidos_baixo:
            contagem[palavra] += 1
    return sorted(p for p, n in contagem.items() if n >= minimo)


def verificar(vault, pasta):
    """Devolve um relatório (dict) sobre a história em `pasta` (relativa ao vault)."""
    notas = list(vault.notas(pasta))
    existentes = {Path(n).stem for n in vault.notas()}
    biblia = f"{pasta}/00-biblia.md"
    rel = {"pasta": pasta, "tem_biblia": biblia in notas, "capitulos": [],
           "personagens": [], "links_quebrados": {}, "alertas": {}, "suspeitos": {}}
    rel["personagens"] = sorted(Path(n).stem for n in notas if "/personagens/" in n)
    for n in notas:
        nome = Path(n).name
        if not re.match(r"^\d\d-", nome) or nome.startswith("00-"):
            continue
        meta, corpo = parse_nota(vault.ler(n))
        rel["capitulos"].append(n)
        quebrados = [l for l in links_da_nota(corpo) if l not in existentes]
        if quebrados:
            rel["links_quebrados"][n] = quebrados
        flags = [k for k in ("truncado", "alerta") if k in meta]
        if flags:
            rel["alertas"][n] = flags
        sus = nomes_proprios_suspeitos(corpo, rel["personagens"])
        if sus:
            rel["suspeitos"][n] = sus
    return rel


def formatar(rel):
    linhas = [f"História: {rel['pasta']}",
              f"Bíblia: {'ok' if rel['tem_biblia'] else 'AUSENTE'} | "
              f"capítulos: {len(rel['capitulos'])} | personagens: {', '.join(rel['personagens']) or '-'}"]
    for titulo, dado in (("Links quebrados", rel["links_quebrados"]),
                         ("Capítulos com alerta", rel["alertas"]),
                         ("Nomes suspeitos (confira)", rel["suspeitos"])):
        if dado:
            linhas.append(f"{titulo}:")
            linhas += [f"  {k}: {', '.join(v)}" for k, v in dado.items()]
    if len(linhas) == 2:
        linhas.append("Nenhum problema mecânico encontrado (isso não prova que a história é coerente).")
    return "\n".join(linhas)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("uso: python continuidade.py CAMINHO_DO_VAULT historias/NOME")
        sys.exit(1)
    print(formatar(verificar(Vault(sys.argv[1]), sys.argv[2])))
```

Rode na história que você gerou no Capítulo 15:

```bash
python3 continuidade.py vault-historias historias/uma-faroleira-descobre-que-a-luz-do-faro
```

(O nome da pasta é a premissa transformada em slug e cortada em 40 caracteres; confira em `vault-historias/historias/`.) A saída lista:

- se a bíblia existe e quantos capítulos e personagens a história tem;
- **links quebrados:** `[[algo]]` que não aponta para nenhuma nota;
- **capítulos com alerta:** os marcados `truncado` ou `alerta` pelo pipeline;
- **nomes suspeitos:** palavras capitalizadas no meio de frases, repetidas, que não são personagens da bíblia. Podem ser lugares, o que é normal, ou um personagem que o modelo inventou no meio do caminho. A função **não decide**: aponta quem merece o seu olho.

### O que a heurística não pega

Seja explícito sobre os limites. O verificador **não** detecta um personagem que muda de olhos de azuis para castanhos, uma cronologia impossível ou um final apressado. Uma saída limpa significa "nenhuma falha mecânica", e a própria função diz isso no relatório.

## Faça: as skills

Duas skills foram adicionadas à pasta `skills/`:

```markdown
# skills/estilo-narrativo/SKILL.md
---
name: estilo-narrativo
description: Use quando o usuário pedir para escrever, reescrever ou melhorar prosa de ficção, ou para ajustar o estilo de um trecho de história.
---
# Estilo narrativo

Antes de mexer no texto, leia a bíblia da história (`00-biblia.md`) e a nota do personagem principal.

Regras do estilo:
1. Mostre em vez de explicar: troque "ela estava com medo" por uma ação ou sensação.
2. Verbos concretos no lugar de advérbios. Corte "muito", "bastante", "de repente".
3. Diálogos curtos, com a voz de cada personagem diferente das demais. Evite que todos falem igual.
4. Uma imagem sensorial por parágrafo (som, cheiro, textura), sem acumular adjetivos.
5. Mantenha o tom registrado na bíblia. Não mude nomes, fatos nem a ordem dos eventos.
6. Português do Brasil, sem estrangeirismos desnecessários.

Ao reescrever, entregue o trecho novo e uma lista de até 3 mudanças que você fez e por quê.
Só grave a nota se o usuário pedir, mantendo o backup (overwrite=true só na nota revisada).
```

```markdown
# skills/revisar-capitulo/SKILL.md
---
name: revisar-capitulo
description: Use quando o usuário pedir para revisar a continuidade, a coerência ou os erros de um capítulo de uma história que está no vault.
---
# Revisar capítulo

1. Leia `00-biblia.md` da história e o capítulo pedido com read_note.
2. Use backlinks no capítulo para ver quais notas de personagem ele aponta.
3. Confira, apontando a frase exata quando houver problema:
   - nomes: algum personagem aparece com nome diferente do da bíblia?
   - fatos: algo contradiz o resumo do plano ou um capítulo anterior? (leia o anterior se precisar)
   - tom: destoa do tom registrado na bíblia?
   - repetição: o mesmo recurso ou frase aparece mais de duas vezes?
   - fim: o capítulo termina onde o plano diz, sem concluir a história antes da hora?
4. Entregue uma lista numerada de problemas, cada um com a frase e uma sugestão. Se não achar nada, diga que não achou.
5. Não reescreva o capítulo nem grave nada sem o usuário pedir.
```

A de estilo guia **como escrever**; a de revisão guia **como conferir**. Ambas mandam ler a bíblia primeiro, porque revisar sem a referência é opinar no escuro. Ambas também reforçam o que o Capítulo 7 garantiu: nada é gravado sem a sua confirmação.

Rode o assistente apontando para o vault e peça:

```bash
python3 assistente.py vault-historias
você> revise o capítulo 2 da história da faroleira comparando com a bíblia
você> /trace
```

No trace você deve ver `load_skill` (revisar-capitulo), depois `read_note` na bíblia e no capítulo. Se não carregou a skill, ajuste a `description`, como no Capítulo 9.

Agora peça uma reescrita guiada pelo estilo:

```text
você> reescreva o primeiro parágrafo do capítulo 1 seguindo o estilo narrativo
```

O assistente deve entregar o trecho novo e até três mudanças justificadas, sem gravar. Compare com o original e decida.

## O ciclo do editor

Para cada história:

1. Gere com o pipeline (Capítulo 15).
2. Rode `continuidade.py`. Corrija o que for mecânico.
3. Leia o capítulo você mesmo, uma vez, antes de qualquer modelo.
4. Peça a revisão ao assistente e compare os apontamentos com o que você viu.
5. Reescreva à mão (ou peça trechos reescritos e edite).
6. Faça commit do vault: o git guarda a versão boa de cada capítulo.

O passo 3 existe de propósito. Revisar só com a máquina, sem ler, é a armadilha descrita no Capítulo 18: a ferramenta faz o "como", você precisa continuar com o "porquê".

## Medindo o seu editor

Você já tem o avaliador do Capítulo 11. Para o editor, os casos têm a forma:

```json
{"id": "nome-trocado",
 "pergunta": "Revise o capítulo 2 da história da faroleira e aponte erros de continuidade.",
 "deve_ler": ["historias/.../00-biblia.md", "historias/.../02-a-mare.md"],
 "deve_conter_algum": ["Marina"],
 "sem_resposta": false}
```

O truque é **plantar um erro conhecido**: copie uma história para um vault de teste e troque, à mão, o nome de um personagem em um capítulo. Um bom editor encontra; um editor ruim diz que está tudo certo. A taxa de acerto em 10 erros plantados é a sua medida de quanto confiar na revisão do modelo. Para erros de fato (não só de nome), escreva `deve_conter_algum` com palavras que a resposta correta precisa citar.

## Quebre de propósito

1. Plante um personagem fantasma: acrescente a um capítulo "Rodrigo abriu a porta" duas vezes. O verificador acusa nos "suspeitos"?
2. Quebre um link (`[[Marinaa]]`) e confira o relatório.
3. Peça a revisão sem a skill (remova-a do catálogo): o modelo lê a bíblia sozinho? A revisão piora?
4. Plante um erro de fato (um personagem morto no capítulo 1 falando no 3). Quais ferramentas o seu editor detecta, o verificador, o modelo, nenhum?
5. Peça a revisão de um capítulo que **não existe**. Como o assistente reage?

## Desafios

1. Adicione ao `continuidade.py` a checagem "personagem citado em capítulo mas **nunca** apresentado na bíblia" e a inversa, "personagem da bíblia que nunca aparece".
2. Calcule a variação de tamanho entre capítulos (palavras por capítulo, vindo do frontmatter) e sinalize capítulos muito curtos ou muito longos.
3. Crie uma skill `ritmo-de-cena` que oriente o modelo a apontar parágrafos longos sem ação ou diálogo.
4. Registre, em uma nota `historias/_revisoes.md`, cada revisão aceita por você (com confirmação), como histórico editorial.
5. Faça o verificador sair com código de erro quando houver links quebrados, para usar em um hook do git antes do commit.

## Checklist

- [ ] Você rodou o verificador e entende cada seção do relatório.
- [ ] Você sabe o que o verificador **não** detecta.
- [ ] Você revisou um capítulo com a skill e comparou com a sua própria leitura.
- [ ] Você plantou um erro conhecido e mediu se o editor o encontra.
- [ ] Você mantém o vault das histórias sob git.
