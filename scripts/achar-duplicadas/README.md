# Achar imagens duplicadas

Script em Node.js que encontra imagens repetidas em uma pasta (e subpastas).

## O que ele faz

- **Idênticas:** compara o conteúdo dos arquivos (hash SHA-256). Acha cópias exatas, mesmo com nomes diferentes.
- **Parecidas (opcional):** usa hash perceptual (dHash via sharp) para achar imagens redimensionadas, recomprimidas ou com pequenas edições.
- **Mover (opcional):** separa as duplicadas idênticas em uma pasta `_duplicadas`, mantendo uma cópia de cada grupo. Nada é apagado.

Formatos: jpg, jpeg, png, gif, bmp, webp, tif, tiff, heic.

## Requisitos

- Node.js 16 ou superior
- Só para o modo `--parecidas`:

```bash
npm install sharp
```

O modo padrão (idênticas) não precisa de nenhuma instalação.

## Uso

```bash
# Só listar idênticas
node achar-duplicadas.mjs "C:\minhas_fotos"

# Listar idênticas e parecidas
node achar-duplicadas.mjs "C:\minhas_fotos" --parecidas

# Ajustar a tolerância das parecidas (0 = quase iguais, padrão = 5)
node achar-duplicadas.mjs "C:\minhas_fotos" --parecidas --limite 3

# Mover as duplicadas idênticas para PASTA/_duplicadas
node achar-duplicadas.mjs "C:\minhas_fotos" --mover

# Mover também as parecidas (idênticas primeiro, depois parecidas)
node achar-duplicadas.mjs "C:\minhas_fotos" --mover --mover-parecidas --limite 3

# Pelo gateway, de qualquer pasta
node scripts/gtw duplicadas ./fotos --mover
```

## Opções

| Opção | Descrição |
|---|---|
| `pasta` | Pasta a ser verificada (obrigatório) |
| `--parecidas` | Também procura imagens parecidas |
| `--limite N` | Tolerância para parecidas. Menor = mais rígido (padrão: 5) |
| `--mover` | Move duplicadas idênticas para `_duplicadas` |
| `--mover-parecidas` | Também move as parecidas (implica `--parecidas`). Use com cautela |

## Exemplo de saída

```
120 imagem(ns) encontrada(s).

=== Idênticas: 1 grupo(s) ===

Grupo 1:
  fotos/viagem/img01.jpg  (2310 KB)
  fotos/backup/img01 - copia.jpg  (2310 KB)
```

## Mover as parecidas

`--mover-parecidas` move também os grupos de imagens parecidas para `_duplicadas`:

- Implica `--parecidas`; combina com `--mover` (idênticas primeiro, sem processar o mesmo arquivo duas vezes).
- Em cada grupo, o primeiro arquivo encontrado fica e os outros são movidos. Nomes repetidos em `_duplicadas` ganham sufixo (`img01_1.jpg`).
- Parecidas podem ser fotos diferentes (rajadas). Use `--limite` baixo (1 a 3) e confira a lista antes.
- Nada é apagado: para desfazer, devolva os arquivos de `_duplicadas`.

## Dicas

- Rode primeiro **sem** `--mover` e confira a lista.
- Em `--parecidas`, revise com atenção: fotos em sequência (rajada) podem ser marcadas como parecidas sem serem duplicadas.
- O `--mover` só atua nas idênticas. As parecidas só são movidas com `--mover-parecidas`, depois de mover as idênticas.
- Em cada grupo, o primeiro arquivo encontrado é mantido e os demais são movidos.
