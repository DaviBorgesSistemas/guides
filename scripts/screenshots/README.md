# screenshots

Tira print de **cada tela** de um protótipo HTML, sem IA: abre a página num navegador headless (Playwright), navega tela por tela e salva um PNG de cada uma.

## Primeira vez

Precisa de Node.js. A dependência (Playwright) fica em `scripts/package.json`, uma pasta acima:

```bash
cd scripts
npm install
npx playwright install chromium   # baixa o navegador (uma vez só)
```

## Como usar

```bash
cd scripts/screenshots
node shoot.mjs                                    # usa o nfc-lab.html padrão
node shoot.mjs caminho/do/app.html                # outro HTML
node shoot.mjs caminho/do/app.html minha-pasta    # escolhe a pasta de saída
node shoot.mjs caminho/do/app.html --theme=dusk   # troca o tema antes do print
```

Os PNGs saem em `scripts/screenshots/out/`, numerados na ordem das telas:

```
out/01-home.png
out/02-nfc.png
out/09-printer.png
...
```

## O que ele faz, dependendo do HTML

| Se o HTML tem... | Resultado |
|---|---|
| telas `.scr`, a função `nav()` e o contêiner `.phone` (como o `nfc-lab.html`) | **um print por tela**, só da área do celular (375×812, escala 2x) |
| qualquer outra estrutura | **um único print** da página inteira, com rolagem completa |

## Limites

- O print é só da área **visível** do celular. Telas longas, como a Home, saem cortadas embaixo pela barra de navegação.
- Não captura estados que dependem de clique, como modais, erros ou BLE ligado/desligado. A página tem funções para simular isso (`simNfcOff()`, `simError()`...), e dá para acrescentar uma lista de estados por tela ao script.
- `--theme=` chama `NFCTheme.set(...)` da página (não testado). Só funciona em HTMLs que tenham esse objeto.
- Um HTML com outro tipo de navegação (abas por `data-tab`, rotas por hash) precisa de uma lista de ações própria para o script.

## Dica: prints de todos os temas

Gere o app em todos os temas com o [themify](../themify/README.md) e rode o script em cada um:

```bash
node shoot.mjs ../../projects/nfc/prototypes/neobrut/neobrut/nfc-lab-neobrut.html out/neobrut
```

## Arquivos

```
screenshots/
├─ shoot.mjs   o script
└─ out/        os PNGs gerados (ignorado pelo git)
```
