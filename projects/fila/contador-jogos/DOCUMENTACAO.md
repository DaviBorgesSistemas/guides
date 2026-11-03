# Contador de Jogos (Game Counter / "Tabletop Chronical")

Placar e contador de pontos para jogos de tabuleiro, pensado para uso mobile, local e offline (sem back-end, sem conta de usuário). Destina-se a jogadores de board games que querem registrar pontuação por categoria, ver ranking em tempo real e guardar histórico de partidas. Estado: **ideia/especificação** — a pasta contém apenas a documentação técnica e os prompts de design; o app Flutter ainda não existe nesta pasta. Existe um protótipo HTML em `projects/proto/contador-jogos.html`, citado apenas como referência (documentado por outro agente).

## 1. Visão geral e objetivo

- **Problema**: durante uma partida de board game complexo (Puerto Rico, Terraforming Mars etc.) a pontuação é dividida em muitas categorias, e somá-las em papel é lento e sujeito a erro.
- **Público**: jogadores de jogos de tabuleiro, em grupo ou sozinhos ("Minha Pontuação", modo solo).
- **Proposta de valor** (conforme `ARQUITETURA.md`):
  - App utilitário de uso rápido, mobile-first, 100% local/offline.
  - Catálogo de jogos com categorias de pontuação prontas, mais jogos customizados criados pelo usuário.
  - Ranking em tempo real e histórico das últimas partidas.
  - Identidade visual própria por jogo (cor e layout temático).
  - Opcionais no MVP: sincronização P2P entre celulares da mesma mesa e impressão do placar final em impressora térmica 58 mm.
- Nome: "Contador de Jogos" no documento de arquitetura; "Game Counter" (codinome do projeto: "Tabletop Chronical") nos prompts do Stitch.

## 2. Conteúdo da pasta

| Arquivo | Tipo | Para que serve |
|---|---|---|
| `ARQUITETURA.md` (~64 KB, 785 linhas) | Documentação técnica | Contexto, decisões tecnológicas justificadas, arquitetura, modelo de dados Hive, fluxos, regras de negócio, boas práticas, roteiro de 7 sprints (0 a 6) e um prompt único (em português) para o Google Stitch. |
| `stitch_prompts_game_counter_v2_per_game.md` (~46 KB, 303 linhas) | Prompts de design | Versão 2 (com atualizações v2.1 e v2.2) dos prompts do Stitch, em inglês: prompt mestre, ícone do app e um prompt por tela/modal, com identidade de cor e layout por jogo. |

Referência externa (fora da pasta): `projects/proto/contador-jogos.html`, protótipo funcional em HTML/CSS/JS vanilla com `localStorage`, descrito em `ARQUITETURA.md` como fonte de verdade do domínio.

## 3. Funcionalidades, telas e fluxos

### 3.1 Fluxo principal (`ARQUITETURA.md`, seção 2.5)

1. **Seleção de jogo** (tela inicial): escolhe-se o modo ("Partida em grupo" ou "Minha pontuação"/solo) e o jogo num grid. Jogos criados pelo usuário aparecem em "Meus Jogos".
2. **Setup de partida**: no modo grupo, define-se o número de jogadores (dentro do min/max do jogo) e os nomes; no solo, só o próprio nome. Opção "Cada jogador no seu celular" ativa o modo host com sincronização.
3. **Entrar em Partida** (guests, opcional): o guest digita o código de sala exibido no host.
4. **Placar** (laço principal): por jogador, lista de categorias com controle `[-] valor [+]`; total recalculado a cada toque.
5. **Ranking**: jogadores por pontuação total decrescente, 1º lugar com coroa/borda dourada.
6. **Finalizar partida**: o host grava um `HistoricoEntry`, limpa a partida ativa e (se sincronizado) envia o resultado final aos guests. Opcionalmente imprime o recibo ou salva como texto/PDF.
7. **Histórico**: lista das últimas partidas com pódio resumido; botão "Limpar histórico".
8. Sair antes de finalizar pede confirmação ("a partida atual será perdida").

### 3.2 Modos e regras especiais (seção 2.6)

| Modo / regra | Comportamento |
|---|---|
| Solo ("Minha Pontuação") | Mesmo motor de pontuação com um único jogador; tela de resultado com número grande e botão de compartilhar (apenas texto formatado, sem imagem no MVP). |
| Munchkin | Não usa categorias numéricas: cada jogador tem nível de 1 a 10 (10 = vitória), mostrado como trilha de "pips". Tipo de partida próprio (`isMunchkin: true`) com tela própria. |
| Jogo customizado | O usuário define nome, ícone, cor, min/max de jogadores e o tipo de pontuação: "Categorias de Pontuação" (lista livre com -/+) ou "Trilha de Nível" (mesma mecânica do Munchkin). |
| Sincronização P2P | Opcional em partidas de grupo; host é a fonte da verdade; guests só espelham o estado e nunca gravam histórico próprio. |
| Impressão | Só do placar final, ação opcional que nunca bloqueia o salvamento no histórico. |
| Temas por jogo | Cada jogo tem `themeKey` que sobrescreve a paleta durante a partida; o tema padrão ("Tabletop Chronical") só vale na seleção e no histórico. |

### 3.3 Catálogo inicial

Sete jogos: Puerto Rico, Viticulture, Terraforming Mars, Maracaibo, Munchkin (modo especial), Carcassonne e Nucleum. Categorias citadas nos prompts do Stitch:

| Jogo | Categorias / estrutura de pontuação mencionadas |
|---|---|
| Puerto Rico | "Buildings", "Shipping", "Other" (três "porões" no layout) |
| Viticulture | VP Track, Residence, Special Structures, Wine Order Cards, Mama Bonus, Papa Bonus |
| Terraforming Mars | TR Track, Milestones, Awards, Greeneries, Cities, Cards & Bonuses |
| Maracaibo | Presence, Alliances, Missions, Stories, Buildings, Gold, VP Cards, Extras |
| Munchkin | Trilha de nível 1-10 (solo inclui seção de "combate": equipamento, raça, classe, bônus) |
| Carcassonne | Cities, Roads, Monasteries, Gardens, e linha de bônus de fim de jogo (Fields/Farmers, Trade goods, outros) |
| Nucleum | Power Plants, Transmission, Connected Cities, Uranium, Technologies, Contracts, Empire Track, Victory Tokens, Extras |

### 3.4 Telas e modais cobertos pelos prompts do Stitch v2

Cada seção abaixo resume o que o prompt correspondente gera (o texto não é copiado).

| Seção | Tela | O que o prompt gera |
|---|---|---|
| 0 | Prompt Mestre | Contexto e design system compartilhado (ver seção 6). Não gera tela. |
| 0.5 | Ícone do app | Ícone 1024x1024, fundo madeira `#3d2410`, pena/contador combinado com dado de seis faces em linha dourada `#c8a040`; só símbolo, sem texto. |
| 1 | Seleção de jogo | Toggle Grupo/Solo, lista de cards com borda esquerda e título na cor do jogo, badge de fones de ouvido (playlist configurada), seção "My Games" com chip CUSTOM, linhas "Create Custom Game" e "View match history". |
| 1.5 | Criar jogo customizado | Formulário: nome, ícone (~12 opções), cor (8-10 amostras), steppers Min/Max, controle segmentado "Score Categories" / "Level Track", lista de categorias reordenável, botão salvar na cor escolhida. |
| 1.6 | Modal de categoria | Diálogo (kraft, raio 8px) com nome, seção opcional e ícone; botões Cancelar/Adicionar; "Remove Category" ao editar. |
| 1.7 | Pontuação de jogo customizado | Layout genérico tingido na cor do usuário (categorias agrupadas ou trilha de nível reaproveitando a do Munchkin sobre pergaminho padrão). |
| 2 | Configuração de partida | Stepper de jogadores, seleção de jogadores participantes, adição rápida, toggle "Each player on their own phone", botão "Start Match". |
| 3 | Gerenciamento de jogadores | Paleta neutra, busca, cards com cor pessoal, avatar, estatísticas (partidas, vitórias) e FAB dourado. |
| 4 | Puerto Rico | "Livro-Razão do Porto": fundo azul-marinho com padrão de carta náutica, cards como "berços de doca", total em escotilha circular, três porões. |
| 5 | Viticulture | "Rótulo de Vinho": fundo bordô com veio de barril, card do jogador como rótulo oval com VP como "safra", categorias como prateleiras de adega. |
| 6 | Terraforming Mars | "HUD de Controle de Missão": fundo quase preto, curvas de nível topográficas, mostrador circular de TR, grade de painéis com interruptores. |
| 7 | Maracaibo | "Mapa de Viagem": fundo turquesa, seletor de jogadores como fichas de navio numa rota tracejada, categorias como linha do tempo de portos. |
| 8 | Munchkin | "Ficha de Personagem": magenta e painéis quase pretos, parede de pedra rachada, escudo com nível, botões "+ Level / - Level", fichas dos outros jogadores. |
| 9 | Carcassonne | "Mapa de Ladrilhos": fundo verde-floresta, faixa de castelo com total, grade 2x2 de ladrilhos, linha tracejada terracota para bônus de fim de jogo. |
| 10 | Nucleum | "Painel de Controle do Reator": grafite com brilho verde neon, medidor circular do núcleo, grade bento de painéis analógicos. |
| 11 | Minha pontuação solo | Placar centralizado com cor do jogo, categorias com botões -5, -1, +1, +5. |
| 12 | Resultado solo | Moldura decorativa, nota final, "Breakdown" por categoria, mini player em estado de encerramento, botão "Save to History". |
| 13 | Classificação final | Ranking com 1º dourado e coroa, demais com cor pessoal do jogador, botão "Save to History". |
| 14 | Histórico | Tela neutra, "Top Winners" (3 colunas com medalhas), lista de partidas com borda na cor do jogo, botão Clear. |
| 15 | Playlist ambiente | Tela por jogo: toggle de auto-play, importar áudio do dispositivo, lista de faixas, barra de volume, estado vazio. |
| 16.1-16.9 | Modais | Adicionar jogador, editar/remover jogador, sair da partida, zerar pontuação, limpar histórico, encerrar partida (com mini-ranking), excluir jogo customizado, conexão perdida (P2P), falha ao imprimir. |
| 17 | Código de sala (host) | Código de 4 caracteres estilo selo de cera, lista de conectados em tempo real, botão "Start Match" habilitado após um guest entrar. |
| 18 | Entrar em partida (guest) | Campo de código em segmentos, três variantes: digitando, procurando (radar), erro. |
| 19 | Preview do recibo | Recibo estilo papel térmico com cor-tema do jogo, banner "No printer connected", botões Print e "Save as Text". |
| 19.1 | Arte real do recibo | Referência visual literal do que sai de impressora 58 mm (384 px, preto e branco, monoespaçado), sem cromo de UI. |

A "Nota técnica" no fim do arquivo de prompts informa que o Stitch só gera a aparência (HTML/Tailwind estático): áudio local, sincronização P2P e envio à impressora precisam ser implementados fora dele.

### 3.5 Recurso presente só nos prompts v2: playlist de áudio ambiente

O prompt mestre e as seções 1, 4-11 e 15 descrevem uma playlist local por jogo (arquivos de áudio importados do próprio celular, sem streaming), com mini player fixo nas telas de pontuação e indicador de fones de ouvido na seleção. Esse recurso não aparece em `ARQUITETURA.md` (ver seção 9).

## 4. Arquitetura e tecnologias

### 4.1 Stack decidida (`ARQUITETURA.md`, Parte 1)

| Camada | Escolha | Alternativas descartadas | Justificativa resumida |
|---|---|---|---|
| Front-end | Flutter (Dart), Android e iOS | React Native, Ionic | Consistência com outros apps do portfólio (Beatspan, GymTag, Instagram Clone), performance de UI para toques repetidos, fidelidade ao design tátil. |
| Persistência local | Hive (`hive`, `hive_flutter`) | sqflite/drift, shared_preferences | Partida é um documento aninhado; volume pequeno; sem necessidade de JOINs. `shared_preferences` complementar só para flags (tema, onboarding). |
| Estado | Riverpod (`flutter_riverpod`, `riverpod_generator`) | BLoC, Provider | App pequeno; estado derivado (ranking) como provider computado. |
| Navegação | go_router | Navigator 2.0 manual, auto_route | Fluxo raso; rotas: `/`, `/jogo/:jogoId/setup`, `/jogo/:jogoId/placar`, `/jogo/:jogoId/resultado`, `/historico`. |
| Back-end | Nenhum | - | Sem conta, sem sincronização remota, sem mídia dinâmica. |
| Sync multi-dispositivo | `nearby_connections` (Bluetooth/Wi-Fi Direct/BLE), topologia estrela host/guests | - | Host é a fonte da verdade; guests enviam eventos `+1 categoria X` e recebem broadcast do estado. |
| Impressão | ESC/POS via Bluetooth, impressora térmica 58 mm (`esc_pos_bluetooth` ou SDK do fabricante) | - | Mesmo padrão do GymTag. Só texto preto e branco; identidade do jogo expressa em texto. |
| Testes | `flutter_test`, `hive_test`, `integration_test` | - | Unitário (ranking, repositórios, nível Munchkin), widget (Placar, Ranking), E2E do fluxo completo. |
| CI/CD | GitHub Actions (`flutter analyze`, `flutter test`, `flutter build apk --release`) | - | Exemplo ilustrativo no documento. |
| Distribuição | Google Play, TestFlight/App Store, Firebase App Distribution | - | Analytics/Crashlytics opcionais, sem PII. |

### 4.2 Estrutura de pastas prevista

Organização por feature em `lib/`: `core/` (theme, routes, storage, widgets reutilizáveis), `features/` (`catalog`, `custom_games`, `match_setup`, `scoreboard`, `munchkin_tracker`, `history`, `sync`, `printing`) e `shared/models/hive_adapters/`. Cada feature segue as camadas `data` (acesso ao Hive), `domain` (models e regras puras) e `presentation` (telas, que não acessam o Hive diretamente).

### 4.3 Modelo de dados local (Hive)

| Box / classe | Campos principais |
|---|---|
| `partida_ativa` / `Partida` (typeId 0) | `id`, `jogoId`, `modo` ("grupo"/"solo"), `jogadores`, `iniciadaEm`, `isMunchkin`, `syncRole` ("host"/"guest"/"none"), `syncCode`. No máximo 1 registro. |
| `JogadorPartida` (typeId 1, embutido) | `nome`, `corHex` (paleta fixa de 6 cores), `pontuacoesPorCategoria` (Map categoriaId para int), `nivelMunchkin` (1-10), `deviceId`. |
| `historico` / `HistoricoEntry` (typeId 2) | `id`, `jogoId`, `modo`, `encerradaEm`, `resultados`. Capado em 50 entradas. |
| `ResultadoJogador` (typeId 3) | `nome`, `corHex`, `pontuacaoTotal`, `nivelMunchkinFinal`. |
| `config` | Preferências simples (tema, onboarding), via shared_preferences ou Box Hive. |
| `jogos_customizados` | Jogos criados pelo usuário (mencionada em 2.2 e 2.4; sem classe `@HiveType` definida). |

Catálogo estático: `GameDefinition` (id, title, emoji, themeKey, minPlayers, maxPlayers, isMunchkinStyle, categories, isCustom) e `ScoreCategory` (id, label, emoji, section), migrado do objeto `GAMES` do protótipo HTML.

Regras de integridade (em `domain`, não no banco): jogadores dentro de min/max; histórico limitado a 50 (remove o mais antigo); cores ciclam em 6; nome de jogador com fallback "Jogador N" e limite sugerido de 20 caracteres; jogo customizado exige nome, `min <= max` (ambos >= 1) e pelo menos 2 categorias no modo categorias. Excluir um jogo customizado não afeta o histórico (o `HistoricoEntry` guarda cópia do nome/tema).

### 4.4 Protocolo de sincronização (resumo)

- Host cria a partida e gera `syncCode` curto; guests entram digitando o código.
- Guest envia `ScoreEvent`; host aplica no Hive e faz broadcast do estado consolidado.
- Perda de conexão: guest segue localmente (otimista), mostra "offline — sincronizando..." e tenta reconectar; o host nunca trava.
- Só o host persiste o histórico. P2P é aditivo; o modo de celular único continua sendo o padrão.
- Riscos aceitos: permissões de Bluetooth/localização no Android 12+, interferência de rádio em locais cheios.

### 4.5 Robustez dos dados locais

`try/catch` na leitura de Boxes críticas com opção de "resetar histórico"; novos campos Hive sempre com índice novo (nunca reordenar/remover); avisar em configurações que desinstalar apaga o histórico. Preocupações de API (SQL injection, CORS, rate limit) não se aplicam.

## 5. Convenções de código (`ARQUITETURA.md`, 3.1 e 3.3)

`snake_case.dart` com sufixo por papel; classes de domínio em português (`Partida`), termos técnicos em inglês; models com `copyWith`; widgets com no máximo ~200 linhas; Conventional Commits; `flutter_lints` mais regras para proibir `print()` e exigir `const`; `ref.watch` com seletores granulares; ranking como função pura; animações leves (`AnimatedSwitcher`, `TweenAnimationBuilder`).

## 6. Design e identidade visual

### 6.1 Design system "Tabletop Chronical"

Estilo "tátil e skeuomórfico leve": estrutura Material Design 3 com pele física de jogo de tabuleiro (papel kraft/pergaminho, sombras de bloco de madeira, grão de papel ~3-4%).

| Item | Valores |
|---|---|
| Tipografia | Cinzel (títulos, placares, números grandes; pesos 600-900, caixa alta) e Inter (corpo, rótulos). |
| Grid / raios | Grid de 8 px; cards 8-12 px, botões/inputs 4-8 px; sem pílulas em botões primários (exceto controles +/- circulares, segundo o prompt de `ARQUITETURA.md`). |
| Sombras | Quentes, tom madeira (`rgba(61,36,16,...)`). |
| Header / navegação | Barra superior com textura de madeira; navegação inferior com 3 itens (Players, Scores, Leaderboard), ativo em pílula dourada. |
| Viewport | Mobile ~390x844 (`ARQUITETURA.md` cita 375x812 como base); tablet 600 px+ com 2 colunas na seleção; sem versão desktop/web. |
| Toque | Alvos mínimos de 44-48 px. |

### 6.2 Paleta: duas versões que divergem

| Papel | `ARQUITETURA.md` (Parte 5) | Prompts v2 (seção 0) |
|---|---|---|
| Fundo | parchment `#fff8f5`; superfícies `#fbf2ee`, `#f5ece8`, `#efe6e3` | parchment `#f2e8cc`; superfície kraft `#ede4d0` |
| Texto | `#1e1b19` | `#1e1b19` |
| Madeira | primária `#251001`, container `#3d2410` | `#3d2410` (borda/divisor/ícone neutro) |
| Dourado | `#785a00`, container `#fed16c` | `#c8a040` (ícone do app e botões primários dos modais) |

### 6.3 Identidade por jogo (prompts v2)

| Jogo | Identidade | Destaque primário | Secundária / acabamento |
|---|---|---|---|
| Puerto Rico | Azul colonial e latão | `#0a2540` | `#b8860b` |
| Viticulture | Adega toscana | `#6b1029` | `#c9a13b` |
| Terraforming Mars | Ferrugem e teal | `#c1440e` | `#1f7a6c` |
| Maracaibo | Teal caribenho | `#0f8b8d` | `#e0b354` |
| Munchkin | Masmorra neon | `#9b1fb0` | `#2b2b2b` |
| Carcassonne | Floresta medieval e terracota | `#37552c` | `#b5533c` |
| Nucleum | Reator industrial | `#232323` | `#39ff88` (só brilho) |

Na v2 a cor ocupa fundos inteiros e cada tela de pontuação tem textura e composição próprias (substituem o grão de pergaminho). Terraforming Mars, Munchkin e Nucleum abandonam deliberadamente o visual de pergaminho. O Munchkin v1 usava roxo neon (citado em `ARQUITETURA.md`: "roxo masmorra" / "roxo neon").

### 6.4 Componentes e microinterações

Componentes de domínio: `ScoreControl`, `PlayerDot`, `GameCard`, `RankCard` (medalhas para o top 3), `TotalBadge`, `SyncStatusBadge`, `RoomCodeCard`, `ReceiptPreview`, `empty_state`.

Microinterações: escala 0.95 para 1 em ~150 ms nos botões +/-; contagem animada do total; elevação de -2 px nos cards de jogo; transição de tema em ~200 ms; pulso contínuo no 1º lugar ao fim do jogo; linha de novo jogador "desliza + fade in" no host; spinner no botão Imprimir.

## 7. Como visualizar ou executar

Não há projeto executável nesta pasta (sem `pubspec.yaml`, sem código). Formas de usar o material:

- Ler `ARQUITETURA.md` como especificação para iniciar o projeto Flutter (Sprint 0).
- Colar o "Prompt Mestre" (seção 0 dos prompts v2) no Google Stitch e depois um prompt por tela. `ARQUITETURA.md` cita o projeto Stitch existente em `https://stitch.withgoogle.com/projects/7229397567565030990` (~19 telas) como base de continuação.
- Para ver o fluxo funcional já existente, abrir `projects/proto/contador-jogos.html` no navegador (protótipo, fora do escopo deste documento).
- Comandos previstos na seção de CI (exemplo ilustrativo): `flutter pub get`, `flutter analyze`, `flutter test`, `flutter build apk --release`; no Sprint 6 também `flutter build appbundle` e `flutter build ipa`.

## 8. Roadmap e próximos passos (`ARQUITETURA.md`, Parte 4)

Seis sprints de 7 dias (mais o Sprint 0), só front-end.

| Sprint | Entrega | Critério de aceite |
|---|---|---|
| 0 | Projeto Flutter, lints, estrutura de pastas, Hive, Riverpod, go_router, tema "Tabletop Chronical", CI básico | App navega entre telas vazias com o tema aplicado. |
| 1 | Catálogo (7 jogos) migrado do protótipo, `GameSelectionScreen`, `MatchSetupScreen`, `game_themes.dart` | Escolher jogo, definir jogadores e ver o placar vazio com o tema correto. |
| 2 | `Partida`/`JogadorPartida` no Hive, `PartidaRepository`, `ScoreboardScreen`, `ranking_calculator`, `RankingScreen`, modo solo | Partida completa jogável, pontuação persiste após fechar e reabrir o app. |
| 3 | Modo Munchkin, jogos customizados (repositório, criação, modal de categoria), histórico (cap. 50), testes unitários e de widget | Munchkin jogável; jogo customizado criado e jogado nos dois modos; histórico reflete todos os modos. |
| 4 | Sync P2P (`NearbySyncService`, `ScoreEvent`, `JoinMatchScreen`, reconexão) | Dois dispositivos físicos completam uma partida sincronizada. |
| 5 | Impressão térmica (`printer_service`, `receipt_builder`, `PrintPreviewScreen`, fallback texto/PDF) | Imprimir em 58 mm pareada ou salvar o mesmo conteúdo. |
| 6 | Testes E2E (incluindo P2P), acessibilidade (toque >= 48 dp, contraste), responsividade, ícone/splash, builds de release e publicação em faixa de teste | Release instalável sem crashes nos fluxos principais. |

Pendências explícitas: telas do Stitch ainda por gerar/implementar (playlist, sync, recibo); a "Nota técnica" dos prompts indica que áudio local, P2P e impressão "precisam ser implementados depois, fora do Stitch". Evolução futura mencionada: migrar para `drift` se surgirem consultas complexas no histórico.

## 9. Lacunas e inconsistências encontradas

1. **Arquivos referenciados ausentes na pasta**: `STITCH.md` (design system "Tabletop Chronical" e ~19 telas) e `../../TEMPLATE.md` são citados em `ARQUITETURA.md`, mas não existem em `contador-jogos/`. (Há um `STITCH.md` em `projects/fila/music-school-admin/`, que não é este.)
2. **Contagem de jogos do protótipo**: o texto diz "8 jogos catalogados" mas lista 7 nomes; o restante do documento fala em 7. Não foi aberto o protótipo para conferir.
3. **Recurso de playlist de áudio ambiente**: presente nos prompts v2 (telas 1, 4-11, 12 e 15) e ausente de `ARQUITETURA.md` (sem pacote de áudio, pasta `features/`, modelo de dados, sprint ou rota).
4. **Paletas divergentes**: `#fff8f5`/`#251001`/`#785a00` em `ARQUITETURA.md` contra `#f2e8cc`/`#3d2410`/`#c8a040` nos prompts v2 (ver 6.2). O prompt da Parte 5 não menciona as cores por jogo da v2 (por exemplo, descreve Terraforming Mars como "laranja industrial sobre preto" e Nucleum como "verde urânio sobre preto industrial", enquanto a v2 usa ferrugem `#c1440e` e grafite com neon).
5. **Prompts desatualizados vs. documentação**: o prompt da Parte 5 usa navegação inferior "Jogadores / Pontos / Placar", a v2 usa "Players / Scores / Leaderboard" (equivalente, mas com ícones/nomes diferentes); o prompt v2 prevê tela "Gerenciamento de Jogadores" (jogadores salvos, estatísticas de vitórias, "Top Winners") que não tem feature, modelo de dados nem sprint em `ARQUITETURA.md` (o modelo só guarda nomes dentro de cada partida).
6. **Botões em pílula**: Parte 5 diz "nunca pill-shape em botões primários", enquanto a navegação ativa e o toggle de modo usam pílula (permitido apenas implicitamente).
7. **Viewport**: 375x812 (Parte 5) contra ~390x844 (prompts v2).
8. **Box `jogos_customizados`**: citada, mas sem `@HiveType`/typeId nem schema (`CustomGameDraft` é só o rascunho).
9. **Idioma**: prompt da Parte 5 em português; prompts v2 em inglês (os textos de UI dos prompts v2 também estão em inglês, ex. "Start Match", enquanto o app é pt-BR). Não há decisão registrada sobre i18n.
10. **Fluxo Munchkin solo**: o prompt v2 (seção 8 do Stitch na Parte 5, item "Tracker de Nível — Munchkin (modo solo)") descreve seção de "combate" com equipamento e total de combate, mas o modelo de dados (`nivelMunchkin` apenas) não tem campos para isso.
11. **Código de sala**: `ARQUITETURA.md` fala em "digitar/escanear" o código, mas só define entrada por digitação de 4 caracteres; não há especificação de como o código mapeia ao anúncio do `nearby_connections`.
12. **Compartilhar resultado solo** e **Salvar como PDF**: citados, mas sem pacote ou especificação técnica (para PDF).
13. **Escolha em aberto**: "config" via `shared_preferences` ou Box Hive "à escolha do dev".
14. Itens não respondidos: nome final do app e bundle id, versão mínima de Android/iOS, política de privacidade/permissões, política de idiomas, acessibilidade dos temas escuros além da menção a contraste, e estimativa para a tela de gerenciamento de jogadores.
15. Os typeIds do Hive são descritos como "ilustrativos".

## 10. Fontes

- `C:\Projetos\mine\guides\projects\fila\contador-jogos\ARQUITETURA.md` (lido integralmente)
- `C:\Projetos\mine\guides\projects\fila\contador-jogos\stitch_prompts_game_counter_v2_per_game.md` (lido integralmente)
- Referência apenas por nome (não lido para este documento): `C:\Projetos\mine\guides\projects\proto\contador-jogos.html`
