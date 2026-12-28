# Salão de Jogos

App de 18 jogos de tabuleiro em um único `index.html` (HTML, CSS, SVG e JavaScript puro, sem build).
Fale com o dono do projeto em português.

## Jogos
Xadrez, Senet, Jogo Real de Ur (código próprio) e 15 "mesas": Hnefatafl (tafl), Trilha (morris),
Duelo dos Mestres (duel), Ludo (ludo), Caminhos (paths), Damas, Gamão, Reversi, Mancala, Go, Patolli,
Duelo de Lasers (lasers), Jogo da Onça (onca), Quatro em Linha (quatro), Dominó.

## Requisitos do dono
- Todo jogo tem IA, regras e história.
- Há um menu inicial.
- Com duas pessoas no mesmo celular, o lado do adversário fica virado para ele.
- Em isométrico as peças NÃO ficam invertidas.
- Visual profissional, sem cara de template. Tema atual: "Clube" (variáveis CSS --bg, --felt, --brass...).
- Conferir cada mudança de tela com captura em largura de celular (390px) antes de entregar.

## Como o index.html está dividido
- Vários blocos <style>; os últimos têm prioridade.
- <script id="engine"> e id="ai": xadrez (a IA roda em Web Worker feito do texto desses blocos).
- id="iso": desenho isométrico (figure, isoWrap, isoPick, isoMirror).
- ids "senet-engine", "ur-engine": regras de Senet e Ur.
- id="games-engine": G[id] = {init, moves, apply, winner, score, order?, think}. Não pode usar o DOM,
  porque o texto desse bloco vira um Web Worker.
- Último <script>: interface. V[id] = {name, desc, sides, rules, box, high, draw, tap, info, ...};
  STATS, TINT, SHELF e HISTORY.

## Para criar um jogo novo (mesa)
1. G[id] em games-engine.  2. V[id].  3. STATS[id], TINT[id], SHELF e HISTORY[id].
4. Botão `id="go-<id>"` no menu inicial.  5. `flat:true` se o jogo não tiver versão isométrica.

## Cuidados
- Há linhas longas: um comentário `//` no meio de uma linha engole o resto do código.
- Salvamento em localStorage: xadrez2d, senet, ur, mesas, vista.
- Fonte Inter vem do Google Fonts.

## Limitações conhecidas
- Não testado em celular real.
- IA fraca no Hnefatafl; no Senet e Gamão, Difícil joga quase como Médio. Os níveis Elo do xadrez são estimativas.
- Várias regras são reconstruções ou versões simplificadas (ver o texto de cada jogo).

## Próximos passos sugeridos
Separar em arquivos (um por jogo), usar git e transformar em PWA para instalar no celular.
