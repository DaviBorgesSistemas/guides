---
name: gerar-prompt-stitch
description: Gera um prompt em inglês para o Google Stitch para uma tela/projeto pedido pelo usuário, usando as imagens em .claude/estilo-referencia/ apenas como referência de estilo visual (paleta, tipografia, densidade, tom), nunca como conteúdo/domínio a ser copiado. Use quando o usuário pedir para "gerar um prompt do Stitch", "criar uma tela no estilo de referência" ou equivalente.
---

# Gerar Prompt Stitch

Gera um prompt em **inglês**, pronto para colar no Google Stitch, para a tela ou projeto que o usuário descrever nesta conversa. O prompt final descreve o que aquele projeto/tela específico precisa (conteúdo, campos, fluxo, domínio) — o estilo visual vem das imagens de referência, não o inverso.

## Regra central

As imagens em `.claude/estilo-referencia/` são referência de **estilo**, não de **conteúdo**. Ao olhar para elas, extraia apenas:

- Paleta de cores (cores primárias/secundárias/erro, background).
- Tipografia (família, pesos usados).
- Estilo de ícones.
- Densidade e espaçamento (compacto vs. arejado, grid de espaçamento aparente).
- Forma de cantos/bordas (arredondado vs. reto, sombra vs. borda fina).
- Tom geral (corporativo/sóbrio, lúdico, minimalista, etc.).

Nunca copie para o prompt: o domínio, os textos, os nomes de entidades, o layout específico de tela ou a estrutura de navegação das imagens de referência — isso vem do que o usuário pedir para o **novo** projeto/tela, não das imagens.

Se `.claude/estilo-referencia/` estiver vazia, avise o usuário e pergunte se ele quer adicionar imagens antes de continuar, ou gerar o prompt sem uma referência de estilo definida (nesse caso, pergunte por atributos de estilo diretamente).

## Passos

1. **Entender o pedido**: identifique, a partir da conversa, qual tela ou projeto o usuário quer (ex.: "tela de login de um app de finanças", "dashboard de vendas"). Se faltar informação essencial sobre o conteúdo/campos da tela, pergunte antes de gerar o prompt — não invente domínio.

2. **Ler as imagens de referência**: leia os arquivos de imagem presentes em `.claude/estilo-referencia/` (ignore arquivos que não sejam imagem). Extraia os atributos de estilo listados acima.

3. **Compor o prompt em inglês**: monte um prompt autocontido, no mesmo espírito de `docs/STITCH-PROMPTS.md` (veja esse arquivo como exemplo de nível de detalhe e estrutura esperados), contendo:
   - Descrição da tela/projeto pedido (conteúdo, campos, estados, fluxo).
   - Bloco de estilo derivado das imagens de referência (cores, tipografia, ícones, densidade, cantos/bordas, tom) — escrito como direção de design, não como descrição das imagens em si.
   - Instruções de layout específicas da tela pedida.

4. **Entregar**: mostre o prompt final em um bloco de código, pronto para copiar. Não salve em arquivo a menos que o usuário peça.
