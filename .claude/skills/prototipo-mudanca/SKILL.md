---
name: prototipo-mudanca
description: Aplica uma mudança de CSS, componente ou tema em um protótipo HTML e propaga o impacto para storybook e design-system gerados (scripts/prototipo). Use quando o usuário pedir para ajustar o NFC Lab ou qualquer protótipo que tenha storybook/design-system/temas. Nunca faz deploy.
---

# Mudança em protótipo

Protótipo HTML com derivados: o **storybook** tem cópia própria do CSS do app e **não** recebe a mudança sozinho; o **design-system** só reflete tokens. Ferramentas em `scripts/prototipo/` (`node scripts/gtw proto ...`, detalhes em `scripts/prototipo/README.md`).

## Passos

1. **Localizar a fonte.** Descubra onde está o HTML do protótipo e os derivados (`Glob`/`Grep` por `*-storybook.html`, `*-design-system.html`, `base/`, `themes/`, `adapters/`). Nunca presuma o caminho: o repo foi reorganizado e o protótipo pode estar fora dele. Se não achar, pergunte ao usuário.
2. **Editar só a fonte**: HTML base do protótipo, ou `scripts/prototipo/themes/<tema>.json|.css`, `settings.*`, adapters. Não edite saídas geradas (`out/`, `-storybook.html`, `-design-system.html`) à mão.
3. **Avaliar impacto, sempre e sem o usuário pedir.** Faça `Grep` da regra/classe/token alterado:
   - no storybook: se a regra existe lá, é uma cópia → precisa regenerar;
   - no design-system: só muda se mexeu em **tokens** (cores, tipografia, raios, espaçamento).
4. **Regenerar localmente**: `node scripts/gtw proto temas build <html> ...` e, conforme o caso, `proto storybook`/`design-system`/`prints` ou `proto tudo`. Storybook, design-system e prints exigem Playwright; se faltar, diga ao usuário em vez de instalar sozinho.
5. **Conferir**: abra ou renderize ao menos uma tela afetada; se não for possível, diga que o visual não foi verificado.
6. **Relatar** em 3 linhas: arquivos de fonte alterados, resultado da avaliação (storybook: afetado/não; design-system: afetado/não), e o que foi regenerado.

## Limites

- **Não** rode `firebase deploy` nem publique nada. O deploy substitui o site inteiro e só acontece quando o usuário pedir explicitamente.
- Não commite sem pedido.
