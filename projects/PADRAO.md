# Padrão de documentação dos projetos

Vale para os projetos novos e para os já feitos. Os modelos ficam em [`_modelos/`](_modelos/); o que está fora do padrão aparece em `node scripts/gtw projetos`.

## 1. Uma documentação, um lugar

| Situação do projeto | Onde a documentação mora |
|---|---|
| Ainda sem repositório de código | `projects/fila/<nome>/` (ou `projects/_pausados/<nome>/`) |
| Com repositório de código | `projects/projects-docs/<nome>/` |

Quando o repositório de código nascer, **mova** a pasta para `projects-docs/` e ponha o link do repositório na ficha. Não mantenha cópia em `fila/`, `_pausados/` ou no `docs/` do app: duas cópias divergem.

## 2. Estados

| Estado | Significa |
|---|---|
| `ideia` | Descrição do produto, sem protótipo |
| `prototipo` | Há telas navegáveis, o MVP ainda não está fechado |
| `especificado` | MVP triado e arquitetura escrita, pronto para programar |
| `desenvolvimento` | Há código sendo escrito |
| `lancado` | Em uso ou publicado |
| `pausado` | Parado, fora da fila |

## 3. Arquivos

Nomes fixos. Só crie o arquivo quando houver o que escrever nele.

| Arquivo | Responde | Obrigatório a partir de | Modelo |
|---|---|---|---|
| `DOCUMENTACAO.md` | O que é, para quem, o que entra no MVP. **Porta de entrada** | `ideia` | [sim](_modelos/DOCUMENTACAO.md) |
| `ARQUITETURA.md` | Como é construído | `especificado` | [sim](_modelos/ARQUITETURA.md) |
| `ROADMAP.md` | O que vem em cada versão | `lancado` | [sim](_modelos/ROADMAP.md) |
| `DEBITOS-E-RISCOS.md` | O que está errado ou frágil no código | `lancado` | [sim](_modelos/DEBITOS-E-RISCOS.md) |
| `adr/NNNN-titulo.md` | Por que uma decisão foi tomada | opcional | [sim](_modelos/ADR.md) |
| `STITCH-PROMPTS.md` | Prompts de tela | opcional (`/gerar-prompt-stitch`) | não |
| `PESQUISA.md` | Mercado, concorrentes, referências | opcional | não |
| `prototipo/` | HTML navegável | opcional | não |
| `ferramentas/` | Páginas e scripts de apoio ao projeto | opcional | não |
| `assets/` | Logo e imagens | opcional | não |
| `design/` | `design.json` (tokens), `design-system.html` e `storybook.html`, gerados por `node scripts/gtw proto projeto <pasta>`. **Só em `projects-docs/`**: não existe na cópia de `fila/` | opcional | não |

Documento específico do projeto (ex.: `PIPELINE-CARTAS.md`) pode existir, em `MAIUSCULAS-COM-HIFEN.md`, desde que apareça na seção "Arquivos e fontes" da `DOCUMENTACAO.md`.

No repositório de código ficam apenas `README.md` (como rodar) e `CHANGELOG.md`.

## 4. Regras de escrita

1. **Ficha no topo** da `DOCUMENTACAO.md`, logo abaixo do título. O verificador lê a linha `Estado`.
2. **Seções numeradas e na ordem do modelo.** Seção que não se aplica é removida, não deixada vazia.
3. **Não invente.** O que não foi decidido vai em "Pontos em aberto". O que foi deduzido leva `(inferido)`; o que não foi conferido, `(não verificado)`.
4. **Não repita.** Cada informação tem um arquivo dono; os outros apontam para ele com link.
5. **Código manda.** Em projeto com código, a documentação descreve o comportamento real; o plano fica no `ROADMAP.md`.
6. **Datas** no formato `AAAA-MM-DD`.
7. **Mostre, além de contar.** Fluxos, camadas, dependências e proporções viram blocos `mermaid` (o GitHub desenha sozinho). Desenhos próprios (banner, um objeto do produto) vão em `assets/` como SVG, com as cores do app e fundo próprio, para funcionar no tema claro e no escuro.

## 5. Como usar

- **Projeto novo:** `/novo-projeto-doc`, ou copie os modelos e preencha os campos `{{...}}`.
- **Projeto antigo:** não reescreva tudo de uma vez. Quando for mexer nele, acrescente a ficha, renomeie os arquivos e reorganize as seções.
- **Conferir:** `node scripts/gtw projetos` (fila, pausados e com código) ou `node scripts/gtw projetos <pasta>` (uma pasta).

Para sistemas com backend em que vale comparar alternativas em detalhe, o [TEMPLATE.md](TEMPLATE.md) continua disponível como prompt para gerar uma `ARQUITETURA.md` extensa.
