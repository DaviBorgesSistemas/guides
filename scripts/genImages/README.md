# genImages

Baixa **imagens aleatórias** (500×500, fotos de exemplo) para usar como placeholder em protótipos e telas. Usa o serviço [picsum.photos](https://picsum.photos).

Precisa só de Node.js 18+ e internet. Não tem dependência para instalar.

## Como usar

```bash
cd scripts/genImages
node genimage.mjs 5
```

O número é a quantidade de imagens. O comando acima salva:

```
genImages/imagem_1.jpg
genImages/imagem_2.jpg
...
genImages/imagem_5.jpg
```

Cada imagem é diferente da outra (o serviço sorteia uma foto a cada pedido).

## Cuidados

- As imagens são salvas **na própria pasta do script**, não na pasta onde você rodou o comando.
- Rodar de novo **sobrescreve** `imagem_1.jpg`, `imagem_2.jpg`... com fotos novas. Mova as que quiser guardar antes.
- Sem internet, o script falha com erro de conexão.
- O tamanho (500) e o nome (`imagem_N.jpg`) estão fixos no código. Para mudar, edite `URL_BASE` e `destino` em `genimage.mjs`.

## Mensagens de erro

| Mensagem | Causa |
|---|---|
| `Uso: node genimage.mjs <quantidade de imagens>` | Faltou o número, ou passou argumentos demais |
| `Erro: informe um numero inteiro...` | A quantidade não é um número inteiro |
| `Erro: a quantidade deve ser maior que zero.` | Passou `0` ou negativo |
