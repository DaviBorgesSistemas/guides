# pinterest_dl

Script em Python que baixa as N primeiras imagens de uma busca no Pinterest.

Você passa o termo de busca e a quantidade, e as imagens são salvas numa pasta, numeradas (`001.jpg`, `002.jpg`, ...).

## Requisitos

- Python 3.9 ou mais novo
- Computador (Windows, macOS ou Linux). O script usa um navegador Chromium controlado pelo Playwright, então não roda direto no celular.

## Instalação

```bash
pip install playwright requests
playwright install chromium
```

Só precisa fazer isso uma vez.

## Uso

```bash
python pinterest_dl.py "BUSCA" QUANTIDADE [opções]
```

Exemplos:

```bash
# 30 imagens de "ui ux" na pasta ui_ux/
python pinterest_dl.py "ui ux" 30

# 50 imagens numa pasta de sua escolha
python pinterest_dl.py "arquitetura brutalista" 50 -o minhas_fotos

# abre o navegador visível (útil se o Pinterest pedir login ou captcha)
python pinterest_dl.py "cafe" 20 --ver
```

### Opções

| Opção | O que faz |
|---|---|
| `busca` | Termo pesquisado no Pinterest (use aspas se tiver espaços) |
| `quantidade` | Quantas imagens baixar |
| `-o`, `--saida` | Pasta de destino. Padrão: nome da busca |
| `--ver` | Mostra o navegador em vez de rodar escondido |

## Como funciona

1. Abre a página de busca do Pinterest num Chromium.
2. Rola a página para carregar mais resultados e coleta as imagens, ignorando avatares e ícones.
3. Para cada uma, tenta baixar a versão original e, se não existir, cai para a de 736 px.

## Problemas comuns

- **Veio menos imagens do que pedi:** o Pinterest costuma pedir login depois de rolar um pouco, ou os resultados acabaram. Pedidos grandes (100 ou mais) são os mais afetados.
- **Não encontrou nada:** rode com `--ver` para ver o que o Pinterest está mostrando (login, captcha, mudança de layout).
- **`playwright: command not found`:** use `python -m playwright install chromium`.
- **Parou de funcionar de repente:** o Pinterest muda o site com frequência, então o script pode precisar de ajuste.

## Aviso

O scraping vai contra os termos de uso do Pinterest, e as imagens têm direitos autorais de quem as criou. Use apenas para referência pessoal e não redistribua o material.
