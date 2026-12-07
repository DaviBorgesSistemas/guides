# Beatspan — Do catálogo à carta impressa

> Como uma música vira uma carta jogável: lista de músicas → playlist no Spotify → coleção `musicas` no Firestore → lote da Prensa → impressão. Baseado em `scripts/`, `assets/lista_corrigida_apenas_musicas.txt` e [ferramentas/prensa-beatspan.html](ferramentas/prensa-beatspan.html). Complementa a [DOCUMENTACAO.md](DOCUMENTACAO.md).

![Frente e verso de uma carta](assets/carta.svg)

## 1. A invariante que tudo sustenta

**O número da carta é a posição da faixa na playlist "Beatspan" do Spotify.** O código `0006` impresso no QR é o ID do documento `musicas/0006`, e esse ID foi atribuído por `enumerate(playlist, start=1)`. Se a playlist mudar de ordem depois do import, as cartas já impressas apontam para músicas erradas, e **nada no app ou no Firestore detecta isso**.

```mermaid
flowchart LR
    subgraph antes["Quando a carta foi impressa"]
        A1["Carta 0002"] --> A2["2ª faixa da playlist: Raridade ✅"]
    end
    subgraph depois["Se a 1ª faixa for removida e o import rodar de novo"]
        B1["Carta 0002"] --> B2["Outra música ❌"]
    end
    antes --> depois
```

Regras que decorrem disso:

1. Nunca reordenar nem remover faixas da playlist depois de imprimir. Só acrescentar no fim.
2. Para acrescentar cartas, re-rodar `firestore_musicas_import.py` **sem `--start`** (padrão 1) sobre a playlist completa: como a escrita é `set` por código e a ordem não mudou, os documentos antigos são regravados com o mesmo conteúdo e os novos entram no fim. `--start` renumera a playlist **inteira** a partir do valor informado (não pula faixas já importadas); usá-lo com valor diferente de 1 desloca todos os códigos.
3. Gerar o lote da Prensa (`generate_prensa_bulk.py`) a partir da **mesma** playlist e ordem do import.

## 2. Etapas

```mermaid
flowchart TD
    A["assets/lista_corrigida_apenas_musicas.txt<br/>455 linhas: N:ANO - Título (Artista)"] -->|spotify_playlist_sync.py| B["Playlist Spotify 'Beatspan'"]
    A -->|e relatório CSV| R["scripts/spotify_sync_report.csv"]
    B -->|firestore_musicas_import.py| C[("Firestore musicas/0001…0409")]
    B -->|generate_prensa_bulk.py + A + R| D["scripts/prensa_bulk.txt<br/>codigo;ano;artista;musica"]
    D -->|Colar em lote| E["Prensa Beatspan (HTML)"]
    E -->|imprimir frente e verso| F["Cartas físicas com QR"]
    F -->|escanear no app| C
```

### 2.1 Lista de origem

`assets/lista_corrigida_apenas_musicas.txt`: cabeçalho "Lista Gospel Brasileira Revisada - 300 Músicas" e **455 linhas** no formato `N:ANO - Título (Artista)`. O ano é a fonte do ano impresso na frente da carta (não existe no Firestore). O artista pode conter parênteses; os scripts leem o último par de parênteses balanceado.

### 2.2 Sincronizar com a playlist — `spotify_playlist_sync.py`

- Procura cada música no Spotify com consultas cada vez mais frouxas e confere o artista; adiciona à playlist `Beatspan` as que ainda não estão nela.
- Estados no relatório `scripts/spotify_sync_report.csv`: `confident_match`, `low_confidence_match`, `not_found`, `already_in_playlist`.
- Estado atual do relatório: **450 linhas; 439 `already_in_playlist`; 11 `low_confidence_match`**. As 11 de baixa confiança precisam de revisão manual (várias músicas têm vários intérpretes; hinos da Harpa Cristã podem não existir com aquele nome).
- `--dry-run` simula sem alterar a playlist.
- Escopos OAuth: `playlist-modify-public/private`, `playlist-read-private/collaborative`.

Diferença de contagem: 455 linhas na lista contra 450 no relatório; as 5 restantes provavelmente não casaram com o formato esperado **(inferido; não verificado)**.

### 2.3 Importar para o Firestore — `firestore_musicas_import.py`

```bash
python scripts/firestore_musicas_import.py --service-account <chave.json> --dry-run
python scripts/firestore_musicas_import.py --service-account <chave.json>
```

- Lê as faixas da playlist (`--playlist`, padrão `Beatspan`), atribui `0001, 0002, …` na ordem (`--start` muda o primeiro número) e escreve em `musicas/<código>` os campos `spotify_id` e `spotify_uri`.
- Escrita em lotes de 400 documentos (`set`, sobrescreve).
- Usa **Admin SDK** (service account) — por isso as regras de segurança, que bloqueiam escrita de clientes, não se aplicam.
- Resultado atual: **409 faixas** → documentos `0001`–`0409`.

> A chave da service account **não deve ficar no repositório** (ver R-01 em [DEBITOS-E-RISCOS.md](DEBITOS-E-RISCOS.md)).

### 2.4 Gerar o lote da Prensa — `generate_prensa_bulk.py`

Cruza a playlist (ordem e URIs) com a lista (anos) e o relatório CSV (URI → ano/artista/título) e escreve `scripts/prensa_bulk.txt`, uma carta por linha:

```
0001;2008;Regis Danese;Faz Um Milagre em Mim
0002;2013;Anderson Freire;Raridade
```

Faixas da playlist sem correspondência no relatório saem com ano `?` e o artista/título do Spotify; o script as lista para correção manual. Atual: **409 linhas**.

### 2.5 Imprimir

Cole o conteúdo em **"Colar em lote"** na Prensa, confira o domínio, imprima frente e verso.

## 3. Formato do QR e domínio

- Conteúdo do QR: `https://<domínio>/<código>`; ex.: `https://beatspan.web.app/0006`.
- O app aceita três domínios (`GameViewModel._beatspanHosts`): `beatspangame.com`, `beatspan.web.app`, `beatspan.firebaseapp.com`. A Prensa oferece os mesmos três; o padrão dela é `beatspan.web.app`.
- Único domínio que o `firebase.json` publica: o padrão do projeto (`beatspan.web.app` / `beatspan.firebaseapp.com`). Para `beatspangame.com` funcionar para quem **não** tem o app, o domínio precisa estar conectado ao Hosting **(não verificado)**.
- **Escolha o domínio antes de imprimir**: ele fica gravado no QR. O app valida o host, então um domínio que o app não aceite produz carta inútil dentro do app.
- Qualquer caminho cai na landing (rewrite `**` → `/index.html`), então quem lê o QR sem o app vê a página de download; as lojas ainda estão desabilitadas.

## 4. Prensa Beatspan (`prensa-beatspan.html`)

Página única, sem servidor. Barra lateral de controles + área de "prova de impressão". HTML/CSS/JS puro; `qrcodejs` 1.0.0 (cdnjs) e Google Fonts (Archivo Black, Barlow Condensed, Work Sans); estado em `localStorage` (chave `beatspan-prensa-v1`). Precisa de internet para carregar a biblioteca de QR e as fontes.

**Entrada**
- "Nova carta": código, ano, artista, música, URL opcional do QR.
- "Colar em lote": uma carta por linha, campos separados por `;`, três formatos: `ano;artista;música`, `código;ano;artista;música`, `código;ano;artista;música;url`. Código omitido é gerado em sequência (`0001`…); URL omitida usa domínio padrão + código.
- Lista do baralho: trocar cor (clique no quadrado), editar URL do QR, remover, "Limpar baralho" (confirma).

**Impressão**
- Tamanho da carta 3–9 cm (padrão 4,9) e 2–8 cartas por linha (padrão 4).
- Domínio padrão: `beatspan.web.app`, `beatspangame.com` ou `beatspan.firebaseapp.com`.
- Espelhar versos (borda longa; ligado), guias de corte (ligado), mostrar código no verso (desligado).
- "Imprimir baralho" → `window.print()`; o CSS de impressão esconde a barra e quebra página entre "Frentes" e "Versos". Na impressora, usar "virar na borda longa".
- Estimativa de páginas: `ceil(cartas / (colunas × 6)) × 2` — aproximada; o número de linhas por página é fixo, independente do tamanho da carta.

**Aparência**
- **Frente:** fundo em 12 cores Material em rotação (`#E53935, #D81B60, #8E24AA, #5E35B1, #3949AB, #1E88E5, #00897B, #43A047, #C0CA33, #FFB300, #FB8C00, #546E7A`), artista em maiúsculas no topo, ano grande ao centro (Archivo Black), título embaixo; cor do texto por luminância.
- **Verso:** fundo `#0B0910` com anéis em gradiente roxo → rosa e QR central (50 % da carta), nível de correção **H**, convertido para **branco sobre transparente**.

**Tema da ferramenta**

| Token | Claro | Escuro |
|---|---|---|
| `--bg` | `#EEECF4` | `#131019` |
| `--paper` | `#FFFFFF` | `#1B1725` |
| `--panel` | `#F7F6FB` | `#1F1A2C` |
| `--line` | `#DAD6E6` | `#332C46` |
| `--text` | `#1C1A22` | `#F1EEF8` |
| `--accent` | `#6C2BFF` | `#9B6BFF` |
| `--accent-2` | `#FF469E` | `#FF6FB0` |

Claro/escuro automático (`prefers-color-scheme`), com sobrescrita por `data-theme`. Primeira abertura carrega 3 cartas de exemplo (Carpenters, Cássia Eller, Legião Urbana) — **não fazem parte do catálogo real**.

**Limites conhecidos**
- QR invertido (branco sobre escuro) pode não ser lido por todo leitor; testar com aparelhos reais antes de imprimir tudo **(não testado)**.
- O arquivo não tem `<!DOCTYPE>`, `<html>`, `<head>` nem `<body>`; roda em modo quirks.
- O código da Prensa **não valida** se o código existe no Firestore: nada impede imprimir `0500` sem documento correspondente.

## 5. Gerador de QR de teste (`gerador-qr-teste.html`)

Mostra na tela o verso de uma carta, no mesmo desenho da Prensa, para escanear sem imprimir. Recebe o **código** (setas para o anterior e o próximo) e o domínio, e gera `https://<domínio>/<código>`. Avisa quando o código está fora do catálogo (`0001`–`0409`) e tem a opção "Preto no branco", para comparar a leitura com a versão escura. Precisa de internet para carregar a biblioteca de QR e as fontes.

## 6. Checklist para acrescentar cartas

1. Adicionar as músicas ao **fim** da lista de origem (`N:ANO - Título (Artista)`).
2. `python scripts/spotify_playlist_sync.py --dry-run`, depois sem `--dry-run`; revisar `low_confidence_match` e `not_found` no CSV.
3. Conferir que as novas faixas entraram **no fim** da playlist.
4. `python scripts/firestore_musicas_import.py --service-account <chave> --dry-run`; conferir que `0001` e o último código antigo apontam para as mesmas faixas de antes; depois rodar sem `--dry-run`.
5. `python scripts/generate_prensa_bulk.py` (sempre numera de 1) e usar só as linhas novas.
6. Escanear uma carta nova no app (plano Free e Premium) antes de imprimir o lote.

Atalhos: `rps spotify:sync` e `rps spotify:sync:dry`.
