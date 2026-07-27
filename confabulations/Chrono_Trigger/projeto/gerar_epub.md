# Como Gerar o EPUB — O Rastro do Tempo

## Pré-requisito

Instalar o **Pandoc**: [pandoc.org/installing.html](https://pandoc.org/installing.html)

Verificar instalação:

```bash
pandoc --version
```

---

## Estrutura esperada

```
Chrono_Trigger/
├── book/
│   ├── assets/
│   │   ├── Cover.png
│   │   ├── mapa1.png
│   │   ├── mapa2.png
│   │   └── mapa3.png
│   ├── pre_textuais.md
│   ├── cap_1.md ... cap_25.md
│   └── pos_textuais.md
└── projeto/
    └── gerar_epub.md  ← este arquivo
```

---

## Comando para gerar o EPUB

Executar dentro da pasta `book/`:

```bash
pandoc \
  pre_textuais.md \
  cap_1.md cap_2.md cap_3.md cap_4.md cap_5.md cap_6.md cap_7.md \
  cap_8.md cap_9.md cap_10.md cap_11.md cap_12.md cap_13.md cap_14.md \
  cap_15.md cap_16.md cap_17.md cap_18.md cap_19.md cap_20.md cap_21.md \
  cap_22.md cap_23.md cap_24.md cap_25.md \
  pos_textuais.md \
  --epub-cover-image=assets/Cover.png \
  --metadata title="O Rastro do Tempo" \
  --metadata author="Edric Kane Atherton" \
  --metadata lang=pt \
  --toc --toc-depth=2 \
  -o "O_Rastro_do_Tempo.epub"
```

No **Windows (PowerShell)**, sem as barras de continuação:

```powershell
pandoc pre_textuais.md cap_1.md cap_2.md cap_3.md cap_4.md cap_5.md cap_6.md cap_7.md cap_8.md cap_9.md cap_10.md cap_11.md cap_12.md cap_13.md cap_14.md cap_15.md cap_16.md cap_17.md cap_18.md cap_19.md cap_20.md cap_21.md cap_22.md cap_23.md cap_24.md cap_25.md pos_textuais.md --epub-cover-image=assets/Cover.png --metadata title="O Rastro do Tempo" --metadata author="Edric Kane Atherton" --metadata lang=pt --toc --toc-depth=2 -o "O_Rastro_do_Tempo.epub"
```

---

## O que cada flag faz

| Flag | Função |
|---|---|
| `--epub-cover-image=assets/Cover.png` | Define a capa do EPUB |
| `--metadata title="..."` | Título nos metadados do arquivo |
| `--metadata author="..."` | Autor nos metadados do arquivo |
| `--metadata lang=pt` | Idioma (importante para leitores de EPUB) |
| `--toc` | Gera sumário de navegação automático |
| `--toc-depth=2` | Sumário até dois níveis de cabeçalho |
| `-o "O_Rastro_do_Tempo.epub"` | Nome do arquivo de saída |

---

## Opcional: CSS personalizado

Para controlar tipografia, margens e espaçamento no EPUB, criar um arquivo `estilo.css` dentro de `book/` e adicionar a flag:

```bash
--css=estilo.css
```

Exemplo mínimo de `estilo.css`:

```css
body {
  font-family: "Georgia", serif;
  line-height: 1.7;
  margin: 1.5em;
}

h1, h2, h3 {
  font-family: "Garamond", serif;
}

blockquote {
  font-style: italic;
  margin-left: 2em;
  color: #444;
}
```

---

## Comando para gerar o PDF

Requer o **LaTeX** instalado (recomendado: [MiKTeX](https://miktex.org) no Windows ou [TeX Live](https://tug.org/texlive/) no Linux/Mac).

Executar dentro da pasta `book/`:

```bash
pandoc \
  pre_textuais.md \
  cap_1.md cap_2.md cap_3.md cap_4.md cap_5.md cap_6.md cap_7.md \
  cap_8.md cap_9.md cap_10.md cap_11.md cap_12.md cap_13.md cap_14.md \
  cap_15.md cap_16.md cap_17.md cap_18.md cap_19.md cap_20.md cap_21.md \
  cap_22.md cap_23.md cap_24.md cap_25.md \
  pos_textuais.md \
  --metadata title="O Rastro do Tempo" \
  --metadata author="Edric Kane Atherton" \
  --metadata lang=pt \
  --toc --toc-depth=2 \
  --pdf-engine=xelatex \
  -V mainfont="Georgia" \
  -V fontsize=12pt \
  -V geometry:margin=2.5cm \
  -o "O_Rastro_do_Tempo.pdf"
```

No **Windows (PowerShell)**, sem as barras de continuação:

```powershell
pandoc pre_textuais.md cap_1.md cap_2.md cap_3.md cap_4.md cap_5.md cap_6.md cap_7.md cap_8.md cap_9.md cap_10.md cap_11.md cap_12.md cap_13.md cap_14.md cap_15.md cap_16.md cap_17.md cap_18.md cap_19.md cap_20.md cap_21.md cap_22.md cap_23.md cap_24.md cap_25.md pos_textuais.md --metadata title="O Rastro do Tempo" --metadata author="Edric Kane Atherton" --metadata lang=pt --toc --toc-depth=2 --pdf-engine=xelatex -V mainfont="Georgia" -V fontsize=12pt -V geometry:margin=2.5cm -o "O_Rastro_do_Tempo.pdf"
```

> A capa (`Cover.png`) não é inserida automaticamente no PDF como no EPUB. Para incluí-la, adicione uma página de capa manual no `pre_textuais.md` ou use um template LaTeX customizado.

### O que cada flag extra faz (PDF)

| Flag | Função |
|---|---|
| `--pdf-engine=xelatex` | Usa XeLaTeX (suporte a UTF-8 e fontes do sistema) |
| `-V mainfont="Georgia"` | Fonte do corpo do texto |
| `-V fontsize=12pt` | Tamanho da fonte |
| `-V geometry:margin=2.5cm` | Margens da página |

---

## Verificar o resultado

Abrir o `.epub` gerado com:

- **Calibre** (Windows/Mac/Linux) — [calibre-ebook.com](https://calibre-ebook.com)
- **Apple Books** (Mac/iOS)
- **Google Play Books** (Android)
- **Foliate** (Linux)

---

## Problemas comuns

**Imagens não aparecem**
— Verificar se a pasta `assets/` existe dentro de `book/` e contém os arquivos `Cover.png`, `mapa1.png`, `mapa2.png`, `mapa3.png`.

**Sumário vazio ou errado**
— O sumário é gerado a partir dos cabeçalhos `#` e `##` dos arquivos. Verificar se os capítulos têm `# Capítulo X — Título` no início.

**Caracteres especiais corrompidos**
— Garantir que todos os arquivos `.md` estão salvos em **UTF-8**.
