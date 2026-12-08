# plataforma

Gera um **site estático** com todos os projetos de [`projects/projects-docs/`](../../projects/projects-docs/): documentação, protótipos, assets e design de cada um, num lugar só.

```bash
node scripts/gtw plataforma                # gera o site em projects/plataforma/
node scripts/gtw plataforma --servir       # gera e abre em http://localhost:4173
node scripts/gtw plataforma --servir 8080  # outra porta
```

O site também abre direto do disco: dê duplo clique em `projects/plataforma/index.html`. Todos os links são relativos, então a pasta pode ser copiada para qualquer hospedagem estática.

**Requisitos:** Node.js 18+ e a dependência `marked` (`cd scripts && npm install`). Não usa Playwright.

## O que o site mostra

| Onde | O que aparece |
|---|---|
| **Home** | Um card por projeto: banner, nome, descrição, estado, plataforma e contagem de documentos, protótipos e imagens. Campo "Filtrar…" por nome, descrição e stack |
| **Documentação** | Cada `.md` do projeto vira uma página, com a lista dos outros documentos à esquerda e o índice da página à direita. Tabelas, código, imagens e diagramas `mermaid` são desenhados; os links entre os documentos funcionam |
| **Protótipos** | Todo `.html` do projeto, dentro da página, com botões Celular, Tablet e Largura total e "Abrir em nova aba" |
| **Assets** | Galeria de logos, banners e imagens (clique para ampliar). Um `.html` dentro de `assets/` aparece num quadro |
| **Design** | O design system e o storybook do projeto (ver [`prototipo/`](../prototipo/README.md), comando `projeto`) |
| **Busca** | Campo no topo: procura em títulos, seções e texto de todos os documentos |

Cada projeto usa a cor de acento da própria identidade (lida de `design/design.json`). O tema claro/escuro vale para o site inteiro.

## De onde vêm os dados

Só a pasta `projects/projects-docs/<projeto>/` é lida. Uma pasta entra no site se tiver `DOCUMENTACAO.md`.

| Dado | Fonte |
|---|---|
| Nome e descrição | Título `# Nome — descrição` da `DOCUMENTACAO.md` |
| Estado e plataforma | Tabela "Ficha" da `DOCUMENTACAO.md` |
| Banner do card | `assets/banner.svg`; se não existir, o logo; se não, a primeira imagem |
| Logo do projeto | `assets/logo.svg`, `icon.svg`, `mark.svg`, `icon.png`, `logo-completo.png` ou `logo-simbolo.png`, nessa ordem |
| Cor de acento | `design/design.json` (`tokens.accent`) |

## Onde colocar cada coisa

Depois de colocar ou alterar arquivos, **gere de novo** (`node scripts/gtw plataforma`): o site é estático e não percebe mudanças sozinho.

| Quero mostrar | Ponha em | Aparece em |
|---|---|---|
| Protótipo HTML | `prototipo/` (ou qualquer pasta do projeto, exceto `assets/` e `design/`) | Protótipos |
| Logo, banner, ícone, imagem | `assets/` | Assets |
| Página HTML solta (por exemplo um banner animado) | `assets/` | Assets, num quadro |
| Documento | `.md` em qualquer pasta do projeto | Documentação |
| Design system e storybook | `design/` (gerados por `gtw proto projeto <pasta>`) | Design |

- **Botões de largura:** Celular, Tablet e Largura total só aparecem para protótipos responsivos, isto é, com media query de tablet ou desktop (`min-width` a partir de 600px ou `max-width` a partir de 700px), no HTML ou nos `.css` locais que ele carrega. Queries menores só tiram a moldura de celular e não contam. Os demais mostram o aviso "tamanho único (celular)". É uma estimativa pelo CSS.
- O nome de um protótipo na lista vem do `<title>` do HTML; sem `<title>`, usa o nome do arquivo.
- As imagens fora de `assets/` (por exemplo `prototipo/shared/img/`) aparecem em Assets, agrupadas por pasta.
- Os arquivos do projeto são **copiados** para o site; os `.md` viram `.html` no mesmo caminho, e `DOCUMENTACAO.md` vira `index.html`.

## Links dentro dos documentos

| Link no `.md` | No site |
|---|---|
| Outro `.md` do projeto | Vira link para a página gerada (a âncora `#secao` é mantida) |
| Arquivo ou imagem do projeto | Continua igual, pois o arquivo é copiado |
| Arquivo `.html` | Abre em nova aba |
| Endereço `http(s)` | Abre em nova aba |
| Arquivo **fora** da pasta do projeto (`../../fila/...`) | Vira texto com tooltip: a plataforma não enxerga o que não está em `projects-docs/` |
| Arquivo que não existe | Aparece riscado, e o comando lista no fim: `N link(s) para arquivo inexistente` |

## Limites

- Mermaid e fontes do Google vêm da internet; sem rede, os diagramas aparecem como texto e as fontes caem para as do sistema.
- Um protótipo que carrega arquivos de fora da pasta do projeto não os encontra dentro do site.
- A saída (`projects/plataforma/`) é gerada: não edite à mão, porque o comando apaga e recria a pasta.
- O comando só gera; **não publica nada**. Hospedar (Firebase, GitHub Pages etc.) é um passo à parte.

## Arquivos

```
plataforma/
├─ plataforma.mjs   o gerador (markdown → html, páginas, estáticos, busca, servidor)
└─ README.md        este arquivo
```

Opções do comando: `--src <pasta>` (padrão `projects/projects-docs`), `--out <pasta>` (padrão `projects/plataforma`) e `--servir [porta]`.
