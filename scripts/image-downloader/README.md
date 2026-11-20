# image-downloader

Script em Node.js que baixa as N primeiras imagens de uma busca no **Pinterest** ou no **DeviantArt** (busca, galeria de um artista, o seu feed ou as recomendações da página inicial). As imagens vão para `scripts/image-downloader/download/<nome da busca>/` (fora do git), não importa de onde o comando foi rodado, com o nome original de cada imagem (o mesmo nome do arquivo no site), 6 downloads ao mesmo tempo. No DeviantArt dá para baixar em partes com `--pagina`: hoje as 1000 primeiras, amanhã as 1000 seguintes, na mesma pasta (como os nomes são os originais, nada se sobrescreve nem se duplica).

## Requisitos

- Node.js 20 ou mais novo
- Computador (Windows, macOS ou Linux)

```bash
cd scripts
npm install
npx playwright install chromium   # Pinterest e feed do DeviantArt
```

Só precisa instalar uma vez. Busca e galeria do DeviantArt não usam navegador, só o `fetch` do Node. Também dá para rodar da raiz do repo com `node scripts/gtw imagens ...`.

## Uso

```bash
node image_downloader.mjs pinterest "BUSCA" QUANTIDADE [-o PASTA] [--ver]
node image_downloader.mjs deviantart "BUSCA" [QUANTIDADE] [-o PASTA] [--popular]
node image_downloader.mjs deviantart --galeria USUARIO [QUANTIDADE]
node image_downloader.mjs deviantart --feed [QUANTIDADE]
node image_downloader.mjs deviantart --home [QUANTIDADE]
node image_downloader.mjs login pinterest|deviantart
```

Exemplos:

```bash
# 30 imagens de "ui ux" do Pinterest em download/ui_ux/
node image_downloader.mjs pinterest "ui ux" 30

# Pinterest acima de ~40 imagens: entre uma vez para não cair no modal de login
node image_downloader.mjs login pinterest
node image_downloader.mjs pinterest "ui ux" 100

# Pinterest com o navegador visível (útil se pedir login ou captcha)
node image_downloader.mjs pinterest "cafe" 20 --ver

# DeviantArt: 50 mais populares de uma busca, numa pasta escolhida (relativa a onde você está)
node image_downloader.mjs deviantart "ui design" 50 -o minhas_fotos --popular

# DeviantArt em partes: hoje as 1000 primeiras, amanhã as 1000 seguintes
node image_downloader.mjs deviantart "ui design" 1000 --popular
node image_downloader.mjs deviantart "ui design" 1000 --popular --pagina 2

# DeviantArt: 20 imagens da galeria de um artista
node image_downloader.mjs deviantart --galeria nome_do_artista 20

# DeviantArt: 40 imagens do seu feed (artistas que você segue)
node image_downloader.mjs login deviantart
node image_downloader.mjs deviantart --feed 40

# DeviantArt: 100 imagens das recomendações da página inicial
node image_downloader.mjs deviantart --home 100
```

### Opções

| Opção | Onde | O que faz |
|---|---|---|
| `busca` | os dois | Termo pesquisado (use aspas se tiver espaços) |
| `quantidade` | os dois | Quantas imagens baixar (DeviantArt: padrão 30) |
| `-o`, `--saida` | os dois | Pasta de destino, relativa a onde você rodou o comando. Padrão: `download/<nome da busca>` (ou `download/feed`, `download/home`) dentro de `image-downloader/` |
| `--ver` | os dois | Mostra o navegador em vez de rodar escondido (só nos modos que usam navegador) |
| `--popular` | deviantart | Ordena a busca por popularidade |
| `--pagina P` | deviantart | Pula as `(P-1) × quantidade` primeiras, para baixar em partes e juntar tudo na mesma pasta. Use sempre a mesma quantidade entre as páginas |
| `--galeria USUARIO` | deviantart | Baixa da galeria de um artista em vez de buscar |
| `--feed` | deviantart | Baixa do seu feed; exige `login deviantart` antes |
| `--home` | deviantart | Baixa das recomendações da página inicial; exige `login deviantart` antes |
| `login SITE` | — | Entra no site uma vez e salva a sessão (Pinterest: necessário para passar de ~40 imagens) |

## Como funciona

| Modo | Como busca | Precisa de |
|---|---|---|
| Pinterest | Abre a busca num Chromium, rola a página e lê as respostas JSON da paginação. Tenta a imagem original e cai para 736 px. Sem sessão para em ~40 imagens (modal de login); o script detecta isso e avisa | Playwright (+ `login pinterest` para pedidos maiores que ~40) |
| DeviantArt busca / galeria | Consulta o feed RSS público (`backend.deviantart.com/rss.xml`), de 60 em 60, só itens do tipo imagem | só Node.js |
| DeviantArt feed | Abre `deviantart.com/watch/deviations` logado, rola e coleta as imagens carregadas | Playwright + `login` |
| DeviantArt home | Abre `deviantart.com/` logado (recomendações, rolagem infinita), rola e coleta as imagens | Playwright + `login` |

As sessões ficam em `.perfil/<site>/` (fora do git). Quando expirarem, rode `login` de novo.

## Problemas comuns

- **Pinterest veio com menos imagens (~40):** sem sessão, ele abre um modal de login depois de rolar um pouco e para de carregar mais. Rode `node image_downloader.mjs login pinterest` uma vez (o script avisa quando é esse o caso). Se os resultados da busca simplesmente acabaram, o script diz isso.
- **Pinterest não encontrou nada:** rode com `--ver` para ver o que ele mostra (login, captcha, mudança de layout).
- **DeviantArt resolução:** busca, galeria e feed tentam o arquivo original; se não for liberado, caem para o maior tamanho permitido e, por último, para a prévia. Conteúdo adulto não aparece na busca e na galeria.
- **DeviantArt `--pagina` repetiu ou pulou algumas imagens:** a página é uma posição na lista, e a lista muda entre um dia e outro. Na busca sem `--popular` e no `--feed`, obras novas entram no topo e empurram as outras, então a página 2 de amanhã pode repetir algumas do fim da página 1. Com `--popular` ou `--galeria` a ordem muda pouco. No `--home` não faz sentido, porque as recomendações mudam a cada visita (e ele precisa rolar tudo o que pula).
- **DeviantArt feed vazio:** o `--feed` só mostra quem você segue (botão *Watch* no perfil do artista). Se a conta não segue ninguém, o script avisa e para. Para as recomendações da página inicial, use `--home`.
- **DeviantArt `--home` com imagem borrada:** obras restritas (adultas ou pagas) aparecem como prévia borrada de 300 px, e o script baixa essa prévia. Foi 1 em 100 no teste; apague à mão.
- **Google diz "Esse navegador ou app pode não ser seguro" no login:** o script usa o Chrome instalado para evitar isso. Se o Chrome não estiver instalado, ele cai no Chromium do Playwright, que o Google bloqueia; nesse caso instale o Chrome ou entre com e-mail e senha do próprio site em vez de "Continuar com Google".
- **`Cannot find package 'playwright'`:** rode `npm install` em `scripts/`.
- **Parou de funcionar de repente:** os sites mudam com frequência. O feed RSS do DeviantArt é um serviço antigo; se sair do ar, o caminho é a [API oficial](https://www.deviantart.com/developers/) (cadastro de app e OAuth).

## Aviso

O scraping vai contra os termos de uso do Pinterest, e as obras de ambos os sites têm direitos autorais de quem as criou. Use apenas como referência pessoal e não redistribua nem use comercialmente o material. Respeite os termos de uso de cada site.
