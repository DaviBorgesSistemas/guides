# Modelos de Pedido — Geração de Personagem

Copie o modelo adequado, substitua os campos `[entre colchetes]` e envie.

---

## Modelo A — Arquivo único com apenas um prompt de imagem

```
Tenho o arquivo [nome].md em confabulacoes/geracao_imagem/ com apenas um prompt de imagem.

Quero que:

1. Leia o arquivo e analise o que o prompt dá e o que falta
2. Reescreva o prompt de aparência seguindo o mesmo padrão de aiko.md, catalina.md e tiffany.md — descrição pura de aparência sem cena, roupa ou pose específica, com os 4 blocos:
   - Abertura de presença
   - Ancestralidade
   - Rosto detalhado
   - Físico + tags: (realistic style, ...) (masterpiece, best quality, official art...)
3. Preencha todo o _template.md com as informações do prompt + invente o restante de forma coerente com a personagem
4. Inclua Busto, Cintura e Quadril na seção Informações com valores coerentes com o físico descrito
5. Ao final, adicione uma seção ## Exemplo de Prompt Completo combinando a parte fixa (aparência) com a parte variável do prompt original (cena, roupa, pose)
6. Salve tudo como draft/[nome].md para avaliação
```

---

## Modelo B — Dois arquivos para combinar (prompt + ficha de personagem)

```
Tenho dois arquivos sobre a mesma personagem em confabulacoes/geracao_imagem/:
- [nome].md — ficha com informações da personagem
- [nome 2].md — prompt de imagem

Quero que:

1. Leia ambos os arquivos e cruze as informações
2. Reescreva o prompt de aparência seguindo o mesmo padrão de aiko.md, catalina.md e tiffany.md — descrição pura de aparência sem cena, roupa ou pose específica, com os 4 blocos:
   - Abertura de presença
   - Ancestralidade
   - Rosto detalhado
   - Físico + tags: (realistic style, ...) (masterpiece, best quality, official art...)
3. Preencha todo o _template.md priorizando as informações existentes nos dois arquivos + invente o restante de forma coerente com a personagem
4. Inclua Busto, Cintura e Quadril na seção Informações — use os valores já existentes ou invente valores coerentes com o físico descrito
5. Ao final, adicione uma seção ## Exemplo de Prompt Completo combinando a parte fixa (aparência) com a parte variável do prompt original (cena, roupa, pose)
6. Salve tudo como draft/[nome].md para avaliação
```

---

## Modelo C — Arquivo com ficha parcialmente preenchida (sem prompt de imagem)

```
Tenho o arquivo [nome].md em confabulacoes/geracao_imagem/ com informações parciais da personagem, mas sem prompt de imagem.

Quero que:

1. Leia o arquivo e identifique o que já está definido e o que falta
2. Crie o prompt de aparência seguindo o mesmo padrão de aiko.md, catalina.md e tiffany.md — descrição pura de aparência sem cena, roupa ou pose específica, com os 4 blocos:
   - Abertura de presença
   - Ancestralidade
   - Rosto detalhado
   - Físico + tags: (realistic style, ...) (masterpiece, best quality, official art...)
3. Preencha todo o _template.md priorizando as informações já existentes + invente o restante de forma coerente com a personagem
4. Inclua Busto, Cintura e Quadril na seção Informações com valores coerentes com o físico descrito
5. Ao final, adicione uma seção ## Exemplo de Prompt Completo com:
   - Parte fixa: o prompt de aparência criado
   - Parte variável: exemplo inventado de cena, roupa e pose típica da personagem
6. Salve tudo como draft/[nome].md para avaliação
```

---

## Referência rápida — o que cada modelo pressupõe

| Modelo | Arquivos de entrada | Tem prompt de imagem? | Tem ficha/info? |
|--------|--------------------|-----------------------|-----------------|
| A | 1 arquivo | ✅ Sim | ❌ Não |
| B | 2 arquivos | ✅ Sim (arquivo 2) | ✅ Sim (arquivo 1) |
| C | 1 arquivo | ❌ Não | ✅ Parcial |
