# Santo, Novela, Literatura - sugestor de nomes por data de nascimento (santo_novela_literatura.html)

Página única que, a partir do dia e do mês de nascimento, sugere nomes de menino e de menina a partir de três fontes independentes: o santo do dia (calendário católico), personagens de novelas e personagens da literatura. Voltada a pais e futuros pais em busca de nome; protótipo funcional e totalmente offline, com base de dados de 366 datas embutida no arquivo.

## 1. Visão geral e objetivo

Subtítulo da página: "Três fontes, um nome para a vida toda". O usuário seleciona dia e mês, clica em "Descobrir nomes" e recebe:
- o santo do dia, com nome e breve descrição;
- para menino e para menina, uma sugestão de cada fonte (Santo, Novela, Literatura), cada uma com a origem identificada por selo de cor. O rodapé do resultado reforça: "As três fontes são independentes - cada nome tem sua própria origem."

## 2. Conteúdo

Arquivo único (566 linhas, ~172 KB; a maior parte do peso são três linhas de dados).

| Parte | Linhas | Conteúdo |
|---|---|---|
| `<style>` | 7-348 | Variáveis, layout, formulário, cartões de resultado, selos, animação `fadeIn` |
| HTML | 350-460 | Cabeçalho, legenda, formulário (dia, mês), caixa de erro, resultado (cartão do santo e cartões menino/menina) |
| `NOMES_DATA` | 463 (~120 KB) | Para cada data `"MM-DD"`: `novela_m`, `novela_f` (nome, obra, ano), `livro_m`, `livro_f` (nome, obra, autor) |
| `SANTOS_DATA` | 464 (~35 KB) | Para cada data: `[nome do santo ou festa, descrição]` |
| `SANTO_NOME_OVERRIDES` | 465 | 28 datas com nomes manuais `[masculino, feminino]` |
| Lógica JS | 468-565 | Preenchimento de dias, validação, busca e renderização |

## 3. Funcionalidades e fluxo

1. Seletor de **dia** (1 a 31, inicialmente) e **mês**. Ao escolher o mês, `populateDays(n)` refaz a lista de dias conforme `MONTHS_DAYS = [31,29,31,30,31,30,31,31,30,31,30,31]` (fevereiro tem 29, para cobrir 29/02).
2. Botão "Descobrir nomes": se dia ou mês estiverem vazios, exibe "Selecione o dia e o mês."; se a chave `MM-DD` não existir nas bases, exibe "Data não encontrada na base de dados." (as duas bases têm as 366 chaves, então esse caso não ocorre com dados atuais).
3. Resultado: pílula com a data ("24 de Junho"), cartão do santo (nome e descrição) e dois cartões (Menino e Menina), cada um com blocos Santo, Novela (nome e "Obra (ano)") e Literatura (nome e "Obra - Autor").

### Regra de nome do santo (`getSantoNomes`)
- Se a data tem entrada em `SANTO_NOME_OVERRIDES`, usa o par `[menino, menina]` (por exemplo 25/12: Natal / Natália; 24/06: João / Joana; 25/03: Gabriel / Gabriela).
- Caso contrário, remove prefixos (`São`, `Santo`, `Santa`, `Santos`, `Santas`, `Beato`, `Beata`), corta em vírgula ou parêntese e usa a primeira palavra como nome para ambos os gêneros.

### Dados embutidos (verificados por contagem)
- 366 datas em `NOMES_DATA` e 366 em `SANTOS_DATA`, com as mesmas chaves.
- Exemplos de pares data/fonte: 01/01 Santa Maria, Mãe de Deus; novela Odorico (O Bem Amado, 1973) e Gabriela (Gabriela, 1975); literatura Dom Quixote (Cervantes) e Elizabeth (Orgulho e Preconceito, Jane Austen).
- Variedade: cerca de 84 nomes distintos de novela masculinos e 83 femininos; 62 nomes de literatura masculinos e 58 femininos (os nomes se repetem em várias datas).

## 4. Arquitetura e tecnologias

- **Stack**: HTML, CSS e JavaScript puros, sem bibliotecas, sem CDN, sem fontes externas (fontes do sistema: Iowan Old Style, Palatino Linotype, Georgia, Times New Roman). Funciona offline.
- **Dados**: objetos JavaScript literais, em formato JSON, no próprio script; consulta direta por chave `MM-DD` (formada com `padStart(2, '0')`).
- **Renderização**: atribuição de `textContent` a elementos com id fixo (`santo-nome`, `santo-desc`, `m-santo`, `f-santo`, `m-novela-nome`, `m-novela-sub`, `f-novela-nome`, `f-novela-sub`, `m-livro-nome`, `m-livro-sub`, `f-livro-nome`, `f-livro-sub`); o resultado aparece pela classe `visible` em `#result-wrap`. Por usar `textContent`, não há injeção de HTML.
- **Funções**: `populateDays`, `showError`, `hideError`, `getSantoNomes` e o handler de clique de `#consult-btn`. Não há persistência.

## 5. Design e identidade visual

- **Tema**: escuro e místico. Fundo em gradiente de 160 graus de `#0f0720` a `#1a0d38` e `#08151f`.
- **Paleta**: dourado `#f5d87a` (títulos, `--gold-dim #c9ab5e`), roxo `#a78bfa` (`--purple-dim #8870c0`), verde `#6ee7b7` (`--green-dim #4fae8c`), azul `#7ba8f0`, rosa `#f090c0`; textos `#ffffff`, `#c0aed8`, `#7a6898`.
- **Código de cores por fonte**: selos Santo, Novela e Literatura têm classes próprias (`.badge.santo|novela|livro`), repetidas na legenda superior. Cartões Menino e Menina têm estilos próprios (`.gender-card.boy|girl`; azul e rosa).
- **Tipografia**: serifada (display e corpo); título com `clamp(24px, 5vw, 36px)`, espaçamento de letras e sombra dourada.
- **Componentes**: cabeçalho com ícones, legenda, cartão de formulário, caixa de erro, botão "Descobrir nomes", pílula de data, cartão do santo, grade de gêneros, divisores e rodapé em itálico. Animação `fadeIn` na exibição do resultado.

## 6. Como visualizar ou executar

Abrir `projects/proto/santo_novela_literatura.html` em qualquer navegador moderno. Sem servidor, build ou internet.

## 7. Pendências e próximos passos visíveis

Nenhum TODO explícito no arquivo.

## 8. Lacunas e inconsistências

- Para as datas sem override (a grande maioria: 338 de 366), o nome de menina do santo é igual ao de menino (`[firstWord, firstWord]`), o que não gera forma feminina (por exemplo, um santo "Basílio" sugere "Basílio" também para menina). Isto decorre do código; a contagem de datas sem override é calculada como 366 menos 28.
- Alguns overrides misturam grafias: "Sebastián" e "Ángel" (com acento espanhol) ao lado de "Sebastiana" e "Angela"; "Isabel" e "Apresentação" aparecem iguais para ambos os gêneros; "Maria" é usado como nome feminino de santos masculinos (05/08 Maximiliano / Maria e 30/12 José / Maria).
- A mesma personagem de literatura ("Jane", de Orgulho e Preconceito) se repete em várias datas (por exemplo 02/01, 29/02 e 24/06); a base reaproveita nomes e obras (cerca de 42 obras de novela e 48 de literatura masculinas, 39 e 49 femininas).
- A descrição de 29/02 ("Bispo francês do século V, venerado em anos bissextos") é curta e não há fonte para o conteúdo do santo; o arquivo não indica a origem das datas, descrições, novelas ou autores. Fatos históricos e litúrgicos não foram verificados nesta documentação.
- O arquivo não informa a fonte do calendário (por exemplo, calendário romano geral ou outro); a atribuição de uma festa por dia é do próprio arquivo.
- O texto da legenda e do `<h1>` fala em "um nome para a vida toda"; não há botão para limpar, compartilhar ou favoritar sugestões.
- Não há ano de nascimento nem filtro por gênero único; sempre mostra os dois gêneros.

## 9. Fontes

- `projects/proto/santo_novela_literatura.html`: leitura integral do HTML e da lógica JS; os blocos de dados (linhas 463-465) foram analisados por script (contagens, chaves e amostras), não lidos linha a linha; CSS lido parcialmente (variáveis e lista de seletores).
