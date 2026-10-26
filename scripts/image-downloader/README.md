# image-downloader

Script em Python que baixa as N primeiras imagens de uma busca no **Pinterest** ou no **DeviantArt** (busca, galeria de um artista ou o seu feed). As imagens são salvas numa pasta, numeradas (`001.jpg`, `002.png`, ...).

## Requisitos

- Python 3.9 ou mais novo
- Computador (Windows, macOS ou Linux)

```bash
pip install requests
pip install playwright && playwright install chromium   # Pinterest e feed do DeviantArt
```

Só precisa instalar uma vez. Busca e galeria do DeviantArt usam só o `requests`.

## Uso

```bash
python image_downloader.py pinterest "BUSCA" QUANTIDADE [-o PASTA] [--ver]
python image_downloader.py deviantart "BUSCA" [QUANTIDADE] [-o PASTA] [--popular]
python image_downloader.py deviantart --galeria USUARIO [QUANTIDADE]
python image_downloader.py deviantart --feed [QUANTIDADE]
python image_downloader.py login pinterest|deviantart
```

Exemplos:

```bash
# 30 imagens de "ui ux" do Pinterest na pasta ui_ux/
python image_downloader.py pinterest "ui ux" 30

# Pinterest com o navegador visível (útil se pedir login ou captcha)
python image_downloader.py pinterest "cafe" 20 --ver

# DeviantArt: 50 mais populares de uma busca, numa pasta própria
python image_downloader.py deviantart "ui design" 50 -o minhas_fotos --popular

# DeviantArt: 20 imagens da galeria de um artista
python image_downloader.py deviantart --galeria nome_do_artista 20

# DeviantArt: 40 imagens do seu feed (artistas que você segue)
python image_downloader.py login deviantart
python image_downloader.py deviantart --feed 40
```

### Opções

| Opção | Onde | O que faz |
|---|---|---|
| `busca` | os dois | Termo pesquisado (use aspas se tiver espaços) |
| `quantidade` | os dois | Quantas imagens baixar (DeviantArt: padrão 30) |
| `-o`, `--saida` | os dois | Pasta de destino. Padrão: nome da busca (ou `feed`) |
| `--ver` | os dois | Mostra o navegador em vez de rodar escondido (só nos modos que usam navegador) |
| `--popular` | deviantart | Ordena a busca por popularidade |
| `--galeria USUARIO` | deviantart | Baixa da galeria de um artista em vez de buscar |
| `--feed` | deviantart | Baixa do seu feed; exige `login deviantart` antes |
| `login SITE` | — | Entra no site uma vez e salva a sessão |

## Como funciona

| Modo | Como busca | Precisa de |
|---|---|---|
| Pinterest | Abre a busca num Chromium, rola a página e lê as respostas JSON da paginação. Tenta a imagem original e cai para 736 px | Playwright |
| DeviantArt busca / galeria | Consulta o feed RSS público (`backend.deviantart.com/rss.xml`), de 60 em 60, só itens do tipo imagem | só `requests` |
| DeviantArt feed | Abre `deviantart.com/watch/deviations` logado, rola e coleta as imagens carregadas | Playwright + `login` |

As sessões ficam em `.perfil/<site>/` (fora do git). Quando expirarem, rode `login` de novo.

## Problemas comuns

- **Pinterest veio com menos imagens:** ele costuma pedir login depois de rolar um pouco, ou os resultados acabaram. Pedidos grandes (100 ou mais) são os mais afetados. Rode `login pinterest` ou use `--ver`.
- **Pinterest não encontrou nada:** rode com `--ver` para ver o que ele mostra (login, captcha, mudança de layout).
- **DeviantArt resolução:** busca e galeria trazem a que o feed expõe, normalmente menor que o original (centenas a ~1000 px). Conteúdo adulto não aparece.
- **DeviantArt feed não testado com login real:** a parte sem sessão foi testada (ele avisa para rodar `login deviantart`), mas a coleta com a sua conta depende do layout do site e pode precisar de ajuste. Se vier vazio, use `--ver`.
- **`playwright: command not found`:** use `python -m playwright install chromium`.
- **Parou de funcionar de repente:** os sites mudam com frequência. O feed RSS do DeviantArt é um serviço antigo; se sair do ar, o caminho é a [API oficial](https://www.deviantart.com/developers/) (cadastro de app e OAuth).

## Aviso

O scraping vai contra os termos de uso do Pinterest, e as obras de ambos os sites têm direitos autorais de quem as criou. Use apenas como referência pessoal e não redistribua nem use comercialmente o material. Respeite os termos de uso de cada site.
