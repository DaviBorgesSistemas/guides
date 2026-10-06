# themify

Gera uma pasta por tema (`<out>/<tema>/<nome>-<tema>.html`) a partir de um `.md`, de um `.html` em Radiance ou de um layout whitelabel. Não depende de nenhuma outra pasta do repo.

```bash
cd scripts/themify
node themify.mjs list                              # temas e bases disponíveis
node themify.mjs build guia.md --out ../../projects/nfc/prototypes
node themify.mjs build @design-system              # layout whitelabel de base/
node themify.mjs build tela.html --name minha-tela --themes dusk,folio
```
Opções: `--name slug`, `--themes a,b`, `--out dir` (padrão `./out`), `--no-extra` (omite o CSS extra do tema).

## Estrutura
- `base/` — layouts whitelabel em Radiance (`design-system`, `storybook`, `nfc-lab`). Use com `@nome`.
- `themes/_base.json` — tokens, fontes e nome do Radiance (referência).
- `themes/<id>.json` — `name`, `fonts`, `vars` (tokens `:root` que diferem do Radiance), `colors` (mapa de cores literais `#hex` / `rgb:r,g,b` → tema).
- `themes/<id>.css` — CSS extra opcional, injetado antes de `</head>`.

Novo tema: crie `themes/<id>.json` com `name`, `fonts` e `vars` (e `colors` se o HTML tiver cores fixas) e rode `list`.

`learn --from <pasta>` só serve para migrar temas existentes (compara `radiance/` com cada `<tema>/`) e regrava `themes/`.
