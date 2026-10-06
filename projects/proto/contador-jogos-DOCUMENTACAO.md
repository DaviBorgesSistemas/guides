# Contador de Jogos - protótipo HTML (contador-jogos.html)

Protótipo funcional, em um único arquivo HTML/CSS/JS vanilla, de um placar para jogos de tabuleiro: escolha de jogo, modo grupo ou solo, pontuação por categoria, ranking, tracker de nível de Munchkin e histórico de partidas. Para jogadores de tabuleiro usando o celular à mesa. É o protótipo que serve de fonte de verdade do domínio para o app Flutter descrito em `projects/contador-jogos/ARQUITETURA.md`.

## 1. Visão geral e objetivo

O app é utilitário e offline: o usuário escolhe um dos 7 jogos do catálogo, informa jogadores (ou joga sozinho em "Minha pontuação"), soma pontos por categoria com botões +/-, acompanha o ranking e, ao encerrar, a partida vai para o histórico. O estado é salvo em `localStorage`, sem backend nem conta.

Relação com o projeto `contador-jogos`: o `ARQUITETURA.md` (contexto) descreve a migração deste protótipo para Flutter (com Hive no lugar de `localStorage`, Riverpod, go_router) e cita o design system "Tabletop Chronical" gerado no Google Stitch. Este HTML já traz esse design system nos tokens CSS (comentário "STITCH DESIGN SYSTEM - Tabletop Chronical, Material Design 3 + Boardgame tactile aesthetic").

## 2. Conteúdo

Arquivo único de 1933 linhas.

| Parte | Linhas aprox. | Conteúdo |
|---|---|---|
| `<style>` | 7-561 | Tokens MD3, temas por jogo (`body.theme-*`), componentes, `@media (min-width: 540px)` |
| Tela de seleção `#screen-select` | 568-634 | Título, alternância de modo, 7 cards de jogo, botão de histórico |
| Tela de histórico `#screen-history` | 639-649 | Lista de partidas encerradas e botão Limpar |
| Tela de jogo `#screen-game` | 654-799 | Header, 4 conjuntos de abas, 9 views, navegação inferior |
| `<script>` | 801-1931 | Catálogo `GAMES`, estado, funções de tela, persistência, histórico, wrappers de salvamento |

## 3. Funcionalidades e fluxos

### 3.1 Seleção de jogo e modo
- Alternância "Partida em grupo" / "Minha pontuação" (`setMode`).
- Cards dos jogos (com imagem remota e fallback para emoji): Puerto Rico (2-5 jogadores), Viticulture (2-6), Terraforming Mars (1-5), Maracaibo (1-4), Munchkin (3-6, tracker de nível), Carcassonne (2-5), Nucleum (2-4).
- Botão "Ver histórico de partidas".

### 3.2 Modo grupo (jogos por categoria)
Abas: Jogadores, Pontos, Placar.
1. **Jogadores**: botões para número de jogadores (de `minPlayers` a `maxPlayers`, padrão `min(4, max)`), campos de nome com cor própria (`PLAYER_COLORS`), botão "Começar Partida" (texto próprio por jogo).
2. **Pontos**: um card por jogador com total, barra de progresso (`total / maxScore`, limitada a 100%) e linhas por categoria agrupadas em seções, com botões - e + (mínimo 0).
3. **Placar**: ranking ordenado por total (coroa para o primeiro), detalhe por categoria em emojis e botão "Nova Partida".

### 3.3 Modo solo ("Minha pontuação")
Abas: Meu Nome, Meus Pontos, Resultado. Uma única ficha de pontuação; resultado exibe total, detalhamento e botão "Copiar resultado" (usa `navigator.clipboard`, com aviso "Copiado!"), e "Novo Jogo".

### 3.4 Munchkin
- **Grupo** (abas Jogadores, Níveis, Placar): nível de 1 a 10 por jogador; trilha de 10 "pips" clicáveis, botões "- Nível"/"+ Nível"; nível 10 marca vencedor (selo com troféu). Ranking por nível, com "VENCEDOR!" no nível 10.
- **Solo** (abas Meu Nome, Meu Tracker): calcula "Força de Combate" = nível + capacete + armadura + calçado + mão principal + mão secundária + raça + classe + outros. Nível limitado a 1-10; demais campos a partir de 0. Exibe um resumo textual (ex.: "Nível 3 · Capacete +2").

### 3.5 Navegação
- Abas superiores por modo (`tabs-group`, `tabs-solo`, `tabs-munchkin`, `tabs-munchkin-solo`) e navegação inferior fixa com Jogadores/Pontos/Placar (`bottomNavSetup/Score/Rank`, sincronizada por `syncBottomNav`). `showTab(tab)` ativa a view `view-<tab>` e as abas correspondentes.
- `goBack()` volta à seleção; se houver partida em andamento, pede confirmação ("A partida atual será perdida").

### 3.6 Histórico
- `archiveGame()` cria uma entrada `{gameId, mode, date, results:[{name, score, colorIdx, unit}]}` ao acionar "Nova Partida" (grupo, Munchkin grupo, solo) ou ao voltar à seleção. Unidades: `pts`, `nível` e `força`. Novas entradas entram no início; máximo de 50.
- Tela de histórico lista cards com emoji, jogo, selo Solo/Grupo, data (pt-BR) e posições (medalhas para 1º a 3º). "Limpar" apaga tudo após confirmação.

### 3.7 Persistência e restauração
- Chave de estado: `contador_jogos_v1`; chave de histórico: `contador_jogos_history_v1`.
- `saveState()` grava jogo atual, modo, jogadores, pontuações, flags de início e dados de Munchkin/solo. `loadState()`, ao `DOMContentLoaded`, reabre diretamente o jogo salvo na aba correta.
- O salvamento é acoplado por "monkey-patching" no fim do script: `change`, `changeSolo`, `changeLevel`, `setLevel`, `changeMSolo`, `startGame`, `startSolo`, `startMunchkin`, `startMunchkinSolo`, `resetGame`, `resetSolo`, `resetMunchkin` e `goBack` são reatribuídas para chamar `saveState()` (e `archiveGame()` nos resets e em `goBack`).

### 3.8 Catálogo de categorias (dados embutidos)

Cada jogo em `GAMES` tem `title`, `subtitle`, `emoji`, `theme`, `minPlayers`, `maxPlayers`, `defaultNames`, `startBtn`, `maxScore` e `categories` (id, label, emoji, section).

| Jogo | maxScore | Categorias (resumo) |
|---|---|---|
| Puerto Rico | 60 | Edifícios, Palácio, Navios, Colonos, Plantações, Extras (6) |
| Viticulture | 25 | Trilha de VP, Residência, Estruturas, Cartas de vinho, Bônus Mama, Bônus Papa, Extras (7) |
| Terraforming Mars | 100 | TR, Marcos, Prêmios, Florestas, Cidades, Outros tiles, Cartas, Animais/Microbiota, Extras (9) |
| Maracaibo | 120 | Presença, Alianças, Missões, Cartas de história, Construções, Ouro, Cartas VP, Extras (8) |
| Munchkin | 10 | Sem categorias (`isMunchkin: true`; nível 1-10) |
| Carcassonne | 150 | Cidades, Estradas, Mosteiros, Jardins; Cidades/Estradas/Mosteiros incompletos, Fazendas, Extras (9) |
| Nucleum | 120 | Usinas, Linhas, Cidades conectadas, Urânio, Tecnologias, Contratos, Trilha do Império, Fichas de vitória, Extras (9) |

## 4. Arquitetura e tecnologias

- **Stack**: HTML, CSS e JavaScript vanilla, sem framework e sem build. Renderização por `innerHTML` com template strings; atualizações pontuais por `getElementById` em `change()` e `changeSolo()` para evitar redesenho completo.
- **Dependências externas**: Google Fonts via `@import` (Cinzel, Inter, Material Symbols Outlined); textura `https://www.transparenttextures.com/patterns/wood-pattern.png`; imagens dos cards em `lh3.googleusercontent.com` (URLs geradas pelo Stitch). Imagens com falha caem para emoji (`onerror` e checagem em `DOMContentLoaded`). Texturas de papel e padrões por tema usam SVG em `data:` URI.
- **Estado em memória**: `currentGame`, `currentMode`, `numPlayers`, `players`, `scores` (`scores[jogador][categoria]`), `gameStarted`; `soloName/soloScores/soloStarted`; `munchkinPlayers/munchkinLevels/munchkinStarted`; `munchkinSoloName/munchkinSoloStarted/munchkinSoloData`.
- **Funções principais**: `selectGame` (aplica tema, cabeçalho e abas e reinicia estado), `startGame`, `change`, `getTotal`, `renderScore`, `renderRank`, `resetGame`, `startSolo`, `changeSolo`, `getSoloTotal`, `renderSoloScore`, `renderSoloResult`, `copyResult`, `startMunchkin`, `changeLevel`, `setLevel`, `renderMunchkinTrack`, `startMunchkinSolo`, `getMunchkinCombat`, `changeMSolo`, `buildBreakdown`, `renderMunchkinSolo`, `showTab`, `saveState`, `loadState`, `getHistory`, `archiveGame`, `renderHistory`, `clearHistory`.
- **Cálculos**: total do jogador = soma das categorias; barra = `min(100, total/maxScore*100)`; Força de Combate = soma de 9 campos (ver 3.4).

## 5. Design e identidade visual

- **Design system**: "Tabletop Chronical", Material Design 3 com estética tátil de jogo de tabuleiro (madeira e pergaminho).
- **Tipografia**: Cinzel (títulos, estilo medieval) e Inter (corpo).
- **Tokens base** (`:root`): superfícies bege (`--surface #fff8f5`, `--background #f2e8cc`), primária marrom escuro (`#251001`, container `#3d2410`), secundária dourada (`#785a00`, container `#fed16c`), erro `#ba1a1a`; raios 12px (cards) e 8px (botões); sombras "wood", card e elevated em marrom; transição 0,18s.
- **Temas por jogo** (classe no `body`, sobrescrevem `--bg`, `--hbg`, `--accent`, `--accent2`, `--hfont`): default (dourado/marrom), Puerto Rico (azul), Viticulture (vinho e dourado), Terraforming Mars (escuro com laranja), Maracaibo (azul caribe), Munchkin (roxo escuro), Carcassonne (verde), Nucleum (escuro com verde néon). Cada tema também ajusta o fundo da tela de jogo com padrões SVG.
- **Cores de jogadores**: `#e05c3a, #3a7de0, #3ab86a, #d4a017, #9b59b6, #2ec4b6`.
- Textura de grão de papel em `body::before` (ruído SVG fractal, opacidade 0,035); `padding-bottom: 80px` para a navegação inferior; ajuste de layout em telas >= 540px.
- Componentes: cards de jogo, toggle de modo, abas, count-buttons, ctrl-btn (+/-), score-card com barra, rank-card, pips de nível, solo-total-display, history-card, bottom-nav.

## 6. Como visualizar ou executar

Abrir `projects/proto/contador-jogos.html` em um navegador (preferencialmente em viewport de celular). Funciona offline, exceto fontes e imagens remotas, que têm fallback (fontes do sistema, emoji). Em `file://` o `localStorage` funciona na maioria dos navegadores, mas pode variar (inferido).

## 7. Pendências e próximos passos visíveis

- Nenhum TODO explícito no arquivo.
- O próximo passo documentado fora dele é a migração para Flutter descrita em `projects/contador-jogos/ARQUITETURA.md`.

## 8. Lacunas e inconsistências

- O `ARQUITETURA.md` diz "8 jogos catalogados" mas lista 7 nomes; o protótipo implementa 7.
- O `ARQUITETURA.md` cita `STITCH.md` e `TEMPLATE.md`, que não foram consultados neste lote.
- Nomes de jogadores são inseridos via `innerHTML` sem escape (renderScore, renderRank, histórico), o que permitiria injeção de HTML pelo próprio usuário (inferido do código; impacto baixo por ser app local).
- Nomes com aspas em Munchkin são tratados apenas com escape de apóstrofo nos `onclick`; jogadores com nomes repetidos compartilham a mesma chave em `scores`/`munchkinLevels` (inferido: os objetos são indexados pelo nome).
- Em Munchkin solo, a aba "Placar" da navegação inferior leva ao mesmo tracker (não há resultado separado).
- `archiveGame()` só roda ao reiniciar ou voltar; fechar o app sem isso não gera histórico (o estado em andamento permanece salvo).
- `selectGame` não limpa explicitamente o `munchkinSolo` no ramo de grupo e `tabs-munchkin-solo` não é ocultado ali (os outros são), mas só um conjunto é exibido por vez no fluxo normal; `loadState` oculta os quatro.
- `maxScore` por jogo são valores de referência definidos no próprio arquivo, sem fonte.
- A reatribuição de funções ao final do script (wrappers) é frágil para manutenção (inferido).

## 9. Fontes

- `projects/proto/contador-jogos.html` (leitura integral do HTML e script; CSS lido parcialmente por Grep nos temas e tokens).
- `projects/contador-jogos/ARQUITETURA.md` (apenas contexto, trecho inicial).
