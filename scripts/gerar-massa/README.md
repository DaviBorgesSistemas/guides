# gerar-massa

Gera **arquivos de massa de teste** com dados falsos em português, para testar upload, importação, listagem, paginação, leitura de arquivos e telas com muitos itens.

Formatos: `txt`, `csv`, `pdf`, `xlsx`, `docx`, `jpg` e `png`.

## Requisitos

| Precisa de | Para quê |
|---|---|
| Node.js 18+ | tudo |
| `npm install` em `scripts/` (uma vez) | só `jpg` e `png` (usam o `sharp`) |
| Internet | só com `--fotos` |

`txt`, `csv`, `pdf`, `xlsx` e `docx` não têm dependência: o PDF e o zip dos arquivos Office são escritos pelo próprio script.

```bash
cd scripts
npm install
```

## Como usar

Pelo gateway (de qualquer pasta, a saída vai para onde você está):

```bash
node gtw massa <tipo> [arquivos] [opções]
# da raiz do repo: node scripts/gtw massa <tipo> ...
```

Ou direto:

```bash
node gerar-massa/massa.mjs <tipo> [arquivos] [opções]
```

### Exemplos

```bash
node gtw massa csv 3 --linhas 500            # 3 CSVs com 500 linhas cada
node gtw massa xlsx 1 --saida ./dados        # 1 planilha em ./dados/xlsx/
node gtw massa docx 3 --linhas 20            # 3 documentos Word com 20 parágrafos
node gtw massa pdf 5 --linhas 200            # 5 PDFs de ~5 páginas
node gtw massa txt 10 --nome relatorio       # relatorio_txt_01.txt ... relatorio_txt_10.txt
node gtw massa jpg 100                       # 100 JPGs de formas coloridas
node gtw massa jpg 20 --fotos                # 20 fotos reais (internet)
node gtw massa png 10 --tamanho 800x600      # 10 PNGs 800x600
node gtw massa all 2                         # 2 arquivos de cada tipo (14 no total)
```

## Argumentos e opções

| Argumento | Padrão | O que faz |
|---|---|---|
| `tipo` | — (obrigatório) | `txt`, `csv`, `pdf`, `xlsx`, `docx`, `jpg`, `png` ou `all` |
| `arquivos` | `1` | Quantos arquivos gerar **de cada tipo** |
| `--linhas N` | `100` | Tamanho de cada arquivo (ver tabela abaixo) |
| `--saida pasta` | `./massa` | Pasta base; cada tipo vai para a sua subpasta (`massa/jpg`, `massa/docx`...), criadas se não existirem. Caminho relativo vale a partir de onde você chamou |
| `--nome prefixo` | `massa` | Prefixo do nome dos arquivos |
| `--tamanho LxA` | `500x500` | Largura x altura das imagens, ex.: `800x600` (só `jpg`/`png`) |
| `--fotos` | desligado | Em `jpg`/`png`, baixa fotos reais do [picsum.photos](https://picsum.photos) em vez de gerar formas |
| `--help` | — | Mostra o uso |

### O que `--linhas` significa em cada tipo

| Tipo | `--linhas` conta | Observação |
|---|---|---|
| `csv`, `xlsx` | linhas de dados | O cabeçalho vem a mais: `--linhas 100` dá 101 linhas no arquivo |
| `txt` | parágrafos | Cada parágrafo tem de 3 a 6 frases, separados por linha em branco |
| `docx` | parágrafos | Mais o título, que vem a mais |
| `pdf` | linhas de texto | 46 por página: `--linhas 100` dá 3 páginas |
| `jpg`, `png` | ignorado | Use `--tamanho` |

## Onde os arquivos ficam

Cada tipo vai para a sua subpasta dentro da pasta de saída:

```
massa/
├── csv/    massa_csv_1.csv ...
├── docx/   massa_docx_1.docx ...
├── jpg/    massa_jpg_01.jpg ...
├── pdf/
├── png/
├── txt/
└── xlsx/
```

## Nome dos arquivos

Formato: `<nome>_<tipo>_<número>.<tipo>`. O número ganha zeros à esquerda conforme a quantidade pedida, para a ordenação alfabética bater com a numérica:

| Comando | Arquivos |
|---|---|
| `massa csv 3` | `massa_csv_1.csv`, `massa_csv_2.csv`, `massa_csv_3.csv` |
| `massa csv 12` | `massa_csv_01.csv` ... `massa_csv_12.csv` |
| `massa jpg 100 --nome foto` | `foto_jpg_001.jpg` ... `foto_jpg_100.jpg` |

Com `all`, cada tipo ganha a sua própria subpasta e a sua própria sequência.

## Conteúdo gerado

### csv e xlsx

Colunas, na ordem: `id, nome, email, cidade, uf, data_nascimento, valor, status`.

| Coluna | Exemplo | Regra |
|---|---|---|
| `id` | `7` | Sequencial, começa em 1 (número) |
| `nome` | `Paulo Lima` | Nome + sobrenome comuns no Brasil |
| `email` | `paulo.lima7@exemplo.com` | Sem acento, com o `id` no fim (cada e-mail é único) |
| `cidade`, `uf` | `Curitiba`, `PR` | 10 capitais |
| `data_nascimento` | `1993-01-04` | Entre 1960 e 2004, formato ISO |
| `valor` | `1701.28` | De 0 a 9999,99, 2 casas (número) |
| `status` | `ativo` | `ativo`, `inativo`, `pendente` ou `cancelado` |

- **csv**: separador `;`, quebra de linha `\r\n` e BOM UTF-8. O Excel em pt-BR abre direto, com acentos corretos e colunas separadas.
- **xlsx**: uma aba chamada `Dados`. `id` e `valor` são células numéricas; o resto é texto (a data fica como texto ISO, não como data do Excel). Sem formatação.

### txt

Parágrafos de lorem ipsum separados por linha em branco, UTF-8.

### docx

Título centralizado "Documento de teste" e parágrafos de lorem ipsum. Sem estilos, imagens ou tabelas.

### pdf

Páginas A4, fonte Helvetica 10, só texto (frases de lorem ipsum, a primeira de cada página marcada com `[p1]`, `[p2]`...). Sem imagens.

### jpg e png

- **Padrão (formas):** fundo em degradê de duas cores aleatórias com 12 a 21 círculos e retângulos translúcidos. Sem texto. Cada imagem é diferente. JPG com qualidade 85.
- **`--fotos`:** baixa uma foto aleatória do picsum.photos no tamanho de `--tamanho`, uma por arquivo, em sequência. No `jpg` salva a foto como veio; no `png` converte antes de salvar. É o mesmo serviço do `genImages`, mas aqui o nome, a pasta e o tamanho seguem as opções desta ferramenta.

## Quando usar `massa jpg --fotos` e quando usar `genImages`

| | `massa jpg --fotos` | `placeholder` (`genImages`) |
|---|---|---|
| Pasta de saída | `--saida`/`jpg` (padrão `massa/jpg`) | sempre a pasta do próprio script |
| Nome | `massa_jpg_N.jpg` (muda com `--nome`) | `imagem_N.jpg` |
| Tamanho | qualquer (`--tamanho`) | fixo 500x500 |
| Também gera png | sim | não |

O `genImages` continua do jeito que estava e funciona normalmente (`node gtw placeholder 5`).

## Cuidados

- Os dados são aleatórios e **fictícios**; e-mails usam `@exemplo.com`. Não há CPF, telefone ou qualquer dado de pessoa real.
- Os valores mudam a cada execução (não há semente fixa), então duas execuções nunca dão o mesmo conteúdo.
- Rodar de novo com o mesmo `--nome` e `--saida` **sobrescreve** os arquivos de mesmo nome (arquivos soltos de versões antigas, direto em `massa/`, não são tocados).
- Quantidades muito grandes demoram: `xlsx`/`csv` com centenas de milhares de linhas ficam pesados em memória, e `--fotos` faz uma requisição por arquivo.
- A saída é relativa à pasta onde você chamou o comando, não à do script.

## Problemas comuns

| Mensagem / sintoma | Causa e solução |
|---|---|
| `Erro: tipo invalido: ...` | O primeiro argumento não é um dos tipos. Veja a lista em `--help` |
| `Erro: arquivos deve ser inteiro maior que zero` | A quantidade veio como `0`, negativa ou com letras |
| `Erro: --linhas deve ser inteiro maior que zero` | Mesmo caso, para `--linhas` |
| `Erro: --tamanho deve ser LARGURAxALTURA, ex: 800x600` | Formato errado; use `800x600` (letra `x` minúscula, sem espaços) |
| `Erro: opcao desconhecida: --...` | Opção com nome errado |
| `Erro: falta o valor de --saida` | Opção com valor sem o valor |
| `jpg/png precisam do sharp: rode "npm install" em scripts/` | Falta instalar as dependências |
| `Erro ao baixar foto: HTTP ...` | O picsum.photos recusou ou está fora do ar; tente de novo. Sem internet, falha com erro de conexão |
| Excel mostra tudo numa coluna só | Abra o CSV pelo Excel em pt-BR (separador `;`); em outras línguas use *Dados > Obter dados* e escolha `;` |
