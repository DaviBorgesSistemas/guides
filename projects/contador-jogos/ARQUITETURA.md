# 🎲 Contador de Jogos App — Documentação Técnica Completa

> Placar/contador de pontos para jogos de tabuleiro. App utilitário, mobile-first, **100% local e offline** — sem backend, sem conta de usuário, sem sincronização remota. Este documento adapta o [template padrão](../TEMPLATE.md) do portfólio ao tamanho real do projeto: como não há back-end, banco relacional remoto, cache distribuído ou autenticação, essas seções foram removidas ou substituídas pelo equivalente local (persistência on-device).

## 📚 Índice

- [Contexto e Escopo](#contexto-e-escopo)
- [PARTE 1 - Decisões Tecnológicas](#parte-1---decisões-tecnológicas-justificadas)
  - [1.1 Front-end: Flutter vs. React Native vs. Ionic](#11-front-end-flutter-vs-react-native-vs-ionic)
  - [1.2 Persistência local: Hive vs. SQLite (sqflite) vs. shared_preferences](#12-persistência-local-hive-vs-sqlite-sqflite-vs-shared_preferences)
  - [1.3 Gerenciamento de estado: Riverpod vs. BLoC vs. Provider](#13-gerenciamento-de-estado-riverpod-vs-bloc-vs-provider)
  - [1.4 Navegação: go_router vs. Navigator 2.0 manual vs. auto_route](#14-navegação-go_router-vs-navigator-20-manual-vs-auto_route)
  - [1.5 Por que NÃO ter back-end (e quando isso mudaria)](#15-por-que-não-ter-back-end-e-quando-isso-mudaria)
  - [1.6 Distribuição e hospedagem](#16-distribuição-e-hospedagem)
- [PARTE 2 - Arquitetura do Sistema](#parte-2---arquitetura-do-sistema)
  - [2.1 Diagrama de Arquitetura](#21-diagrama-de-arquitetura-em-textoascii)
  - [2.2 Estrutura de Pastas Completa](#22-estrutura-de-pastas-completa)
  - [2.3 Modelagem de Dados Local (Hive)](#23-modelagem-de-dados-local-hive)
  - [2.4 Catálogo de Jogos (dados estáticos)](#24-catálogo-de-jogos-dados-estáticos)
  - [2.5 Fluxo Principal de Uso](#25-fluxo-principal-de-uso)
  - [2.6 Regras de Negócio Especiais](#26-regras-de-negócio-especiais)
- [PARTE 3 - Boas Práticas e Diretrizes](#parte-3---boas-práticas-e-diretrizes)
  - [3.1 Padrões de Código](#31-padrões-de-código)
  - [3.2 Segurança e Robustez de Dados Locais](#32-segurança-e-robustez-de-dados-locais)
  - [3.3 Performance](#33-performance)
  - [3.4 Testes](#34-testes)
  - [3.5 CI/CD e Build](#35-cicd-e-build)
- [PARTE 4 - Roteiro de Desenvolvimento](#parte-4---roteiro-de-desenvolvimento-passo-a-passo)
- [PARTE 5 - Prompt para Google Stitch (UI/UX)](#parte-5---prompt-para-google-stitch-uiux)

---

## Contexto e Escopo

"Contador de Jogos" é um app **utilitário de uso rápido**: o jogador abre o app, escolhe um jogo de tabuleiro de um catálogo pré-definido, registra jogadores (ou joga sozinho, modo "Minha Pontuação"), incrementa/decrementa pontos por categoria durante a partida, vê o ranking em tempo real e, ao encerrar, a partida vai para o histórico. Não existe cadastro de conta, login, rede social entre jogadores nem qualquer dado que precise sobreviver à troca de aparelho — cada instalação do app é autocontida.

Já existem dois artefatos anteriores a este documento, usados como fonte de verdade do domínio:

- **[proto/contador-jogos.html](../proto/contador-jogos.html)** — protótipo funcional completo em HTML/CSS/JS vanilla, já implementando o fluxo de ponta a ponta (seleção de jogo → setup de jogadores → pontuação → ranking → histórico), com 8 jogos catalogados (Puerto Rico, Viticulture, Terraforming Mars, Maracaibo, Munchkin, Carcassonne, Nucleum) e persistência via `localStorage`.
- **[STITCH.md](STITCH.md)** — registro do design system "Tabletop Chronical" gerado no Google Stitch, com ~19 telas já desenhadas.

Este documento **não reinventa o domínio**: formaliza a migração desse protótipo para um app Flutter real, mantendo o mesmo modelo conceitual (jogos com categorias de pontuação configuráveis, modo grupo/solo, um modo especial para Munchkin) e trocando `localStorage` por persistência nativa via Hive.

---

## PARTE 1 - Decisões Tecnológicas (Justificadas)

### 1.1 Front-end: Flutter vs. React Native vs. Ionic

| Critério | **Flutter** ✅ | React Native | Ionic |
|---|---|---|---|
| Consistência com portfólio | Já usado em Beatspan, GymTag e Instagram Clone — reaproveita conhecimento, componentes e configuração de CI | Stack diferente, curva de contexto nova | Stack diferente (web-view based) |
| Performance de UI | Compila para código nativo (ARM), renderização via Skia/Impeller — ótimo para animações de contador (+1/-1 rápido) | Boa, mas passa pela ponte JS↔nativo em interações intensas | Roda em WebView — pior para toques rápidos repetidos (score tapping) |
| Fidelidade ao design Stitch | Widgets customizados replicam com exatidão o design tátil "wood/parchment" (radius, sombras, grão de papel) | Possível, mas exige mais libs de estilo | Difícil manter fidelidade pixel-perfect fora de CSS |
| Tamanho do app | APK/IPA compacto para um app sem backend | Similar | Tende a ser maior pelo WebView embutido |
| Offline-first | Nativo — não depende de nenhum runtime de rede | Nativo | Nativo, mas herda overhead de web view |

**Decisão**: **Flutter (Dart)**. Além da consistência com o resto do portfólio do usuário, o app é essencialmente uma máquina de estados de UI local (contadores, listas, temas por jogo) — exatamente o ponto forte do Flutter, sem custo de rede envolvido em nenhuma decisão de arquitetura.

**Plataformas-alvo**: Android e iOS (mobile-first). Não há necessidade de versão web ou desktop no MVP — um placar de jogo de tabuleiro é usado com o celular na mão, ao redor da mesa.

### 1.2 Persistência local: Hive vs. SQLite (sqflite) vs. shared_preferences

| Critério | **Hive** ✅ | SQLite (sqflite) | shared_preferences |
|---|---|---|---|
| Modelo de dados | NoSQL orientado a objetos (`TypeAdapter` gerado), mapeia 1:1 com classes Dart (`Partida`, `Jogador`, `Rodada`) | Relacional, exige SQL/queries e mapeamento manual ou ORM (drift) | Chave-valor simples, sem suporte a listas/objetos complexos |
| Adequação ao domínio | Uma "Partida" é essencialmente um documento aninhado (jogadores + pontuações por categoria) — cai bem em um `HiveObject` | Exigiria normalizar em 3-4 tabelas para um ganho de consulta que este app não precisa (não há queries relacionais complexas) | Insuficiente — não guarda histórico estruturado nem listas de partidas |
| Performance | Sem overhead de SQL parser; leitura/escrita binária muito rápida, ideal para poucas dezenas/centenas de registros (histórico de partidas de um usuário) | Rápido também, mas é over-engineering para o volume de dados do app | Rápido, mas não serve ao propósito |
| Sem dependências nativas | Puro Dart, funciona igual em Android/iOS sem plugins nativos extras | Depende de binding nativo ao SQLite do SO | Depende de binding nativo (mas mínimo) |
| Curva de uso | API simples (`box.add()`, `box.values`), com `hive_flutter` para inicialização | Mais boilerplate (schemas, migrations, queries) | Trivial, mas limitado demais |

**Decisão**: **Hive (`hive` + `hive_flutter`)** como armazenamento único do app. O volume de dados é pequeno (histórico de partidas de um único jogador/grupo, sem crescimento tipo "rede social"), não há necessidade de `JOIN`s nem de queries SQL ad-hoc, e o modelo de objetos do domínio (Partida → Jogadores → Pontuações) mapeia diretamente para `HiveObject`s aninhados. Evita a complexidade de schema/migrations do SQLite para um ganho que este app não vai usar.

> ⚠️ Se no futuro o app crescer para permitir buscas complexas no histórico (ex.: "todas as partidas de Carcassonne com mais de 4 jogadores nos últimos 3 meses, ordenadas por pontuação"), migrar para `drift` (SQLite tipado) é o caminho natural — mas isso é over-engineering para o escopo atual.

`shared_preferences` ainda é usado, em paralelo ao Hive, apenas para 2-3 flags simples e não estruturadas (ex.: "tema claro/escuro preferido", "onboarding já visto") — não para dados de domínio.

### 1.3 Gerenciamento de estado: Riverpod vs. BLoC vs. Provider

| Critério | **Riverpod** ✅ | BLoC | Provider |
|---|---|---|---|
| Complexidade do app | App pequeno com poucos fluxos de estado (jogo ativo, lista de jogadores, pontuações, histórico) — não justifica o boilerplate de Events/States do BLoC | Consistente e testável, mas verboso demais para o tamanho deste app | Mais simples que BLoC, mas Riverpod resolve os mesmos problemas com API mais moderna e sem `BuildContext` |
| Consistência com portfólio | Já é o padrão usado no Instagram Clone (mesmo portfólio) | — | — |
| Reatividade a mudanças no Hive | `StreamProvider`/`NotifierProvider` observam facilmente um `Box` do Hive e re-renderizam a UI quando uma pontuação muda | Possível via `Bloc` observando streams, mas exige mais glue code | Possível, porém menos ergonômico para estado derivado (ex.: ranking calculado a partir das pontuações) |
| Testabilidade | Providers são unidades isoladas, fáceis de mockar em testes de widget | Boa também | Boa também |

**Decisão**: **Riverpod** (`flutter_riverpod` + `riverpod_generator`). Cobre bem o padrão de "estado derivado" do app — por exemplo, o ranking (`List<Jogador>` ordenado por pontuação total) é um `Provider` computado a partir do estado da partida ativa, recalculado automaticamente a cada incremento de ponto.

### 1.4 Navegação: go_router vs. Navigator 2.0 manual vs. auto_route

| Critério | **go_router** ✅ | Navigator 2.0 manual | auto_route |
|---|---|---|---|
| Adequação ao app | Fluxo de telas é raso (seleção → setup → placar → resultado/histórico), sem deep-linking complexo | Controle total, mas verboso para um fluxo simples | Poderoso, mas exige geração de código extra sem ganho real aqui |
| Consistência com portfólio | Já usado no GymTag | — | — |

**Decisão**: **go_router**, com rotas nomeadas simples (`/`, `/jogo/:jogoId/setup`, `/jogo/:jogoId/placar`, `/jogo/:jogoId/resultado`, `/historico`).

### 1.5 Por que NÃO ter back-end (e quando isso mudaria)

O template padrão do portfólio assume back-end + banco remoto + cache + auth. Nenhum desses componentes se justifica aqui:

- **Sem conta/login**: não há necessidade de identidade entre dispositivos — cada jogador usa o app no seu próprio celular, ou um único celular é passado entre jogadores durante a partida (uso majoritário, como no protótipo HTML).
- **Sem sincronização entre dispositivos**: foi cogitado (conforme sugerido no escopo) um modo "cada jogador vê o placar no próprio celular" via Bluetooth/Wi-Fi Direct (`nearby_connections` ou `flutter_p2p_connection`), mas essa é uma feature de **luxo, não essencial**: o padrão de uso observado no protótipo (um celular só, passado de mão em mão, ou cada jogador digitando sua própria pontuação em um app "Minha Pontuação" separado) já resolve o problema real sem exigir pareamento de dispositivos, que é uma fonte grande de bugs/complexidade em campo (mesas de jogo em lugares com Wi-Fi ruim, permissões de Bluetooth em Android 12+, etc.).
- **Sem cache/CDN/mídia**: não há upload de imagens de usuário nem conteúdo dinâmico — os ícones/temas dos jogos são assets estáticos empacotados no app.

**Decisão**: nenhum back-end no MVP. Toda a "Parte 2" deste documento (normalmente API REST + banco remoto) foi substituída por modelagem de **dados locais (Hive)** e um fluxo de app puramente client-side.

> ✅ **Gatilho real para reconsiderar**: se o produto evoluir para permitir que jogadores diferentes, em celulares diferentes, colaborem no mesmo placar em tempo real (ex.: em uma convenção de board games, cada jogador quer ver o placar sem passar o celular) — aí sim se justificaria uma sincronização **P2P local** (Bluetooth/Wi-Fi Direct via `nearby_connections`), não uma API remota, porque a sessão é efêmera (dura a partida) e local à mesma sala. Isso ficou documentado como *feature futura opcional* na Parte 4 (Sprint 5), fora do MVP.

### 1.6 Distribuição e hospedagem

| Item | Escolha |
|---|---|
| Build/distribuição Android | Google Play (faixa interna/fechada para testes, depois produção) |
| Build/distribuição iOS | TestFlight → App Store |
| Distribuição de testes internos | Firebase App Distribution (builds de sprint, sem depender de review da loja) |
| Hospedagem de back-end | **Não aplicável** — sem back-end |
| Hospedagem de front-end web | **Não aplicável** — sem versão web no MVP |
| Analytics (opcional, leve) | Firebase Analytics/Crashlytics — apenas para saber quais jogos são mais usados e capturar crashes, sem PII |

---

## PARTE 2 - Arquitetura do Sistema

### 2.1 Diagrama de Arquitetura (em texto/ASCII)

Como não há back-end, o "diagrama de arquitetura" é inteiramente client-side:

```
┌───────────────────────────────────────────────────────────────┐
│                      DISPOSITIVO DO USUÁRIO                    │
│                                                                 │
│   ┌─────────────────────────────────────────────────────┐     │
│   │                 Flutter App (Dart)                   │     │
│   │                                                       │     │
│   │  ┌───────────────┐   consome    ┌─────────────────┐  │     │
│   │  │  Presentation  │◄────────────►│    Riverpod      │  │     │
│   │  │ (Screens/Widgets) │  observa  │ (Providers/State) │  │     │
│   │  └───────────────┘              └────────┬─────────┘  │     │
│   │                                           │             │     │
│   │                                    lê/escreve           │     │
│   │                                           ▼             │     │
│   │                                  ┌──────────────────┐  │     │
│   │                                  │   Repositories    │  │     │
│   │                                  │ (PartidaRepo,      │  │     │
│   │                                  │  HistoricoRepo)    │  │     │
│   │                                  └────────┬─────────┘  │     │
│   │                                           │             │     │
│   │                                           ▼             │     │
│   │                          ┌─────────────────────────┐   │     │
│   │                          │      Hive (local DB)     │   │     │
│   │                          │  Boxes: partidas,         │   │     │
│   │                          │  historico, config        │   │     │
│   │                          └─────────────────────────┘   │     │
│   │                                                        │     │
│   │  ┌──────────────────────────────────────────────┐     │     │
│   │  │  Catálogo de jogos (asset estático, JSON/Dart) │     │     │
│   │  │  Puerto Rico, Viticulture, Terraforming Mars,  │     │     │
│   │  │  Maracaibo, Munchkin, Carcassonne, Nucleum...  │     │     │
│   │  └──────────────────────────────────────────────┘     │     │
│   └─────────────────────────────────────────────────────┘     │
│                                                                 │
│   (Opcional / pós-MVP)                                          │
│   ┌─────────────────────────────────────────────────────┐     │
│   │  nearby_connections (Bluetooth/Wi-Fi Direct)          │     │
│   │  — sincroniza placar entre celulares na mesma sala    │     │
│   └─────────────────────────────────────────────────────┘     │
└───────────────────────────────────────────────────────────────┘

              (sem servidor, sem API remota, sem internet)
```

Não existem camadas de rede, cache distribuído nem media storage — toda a "arquitetura" vive dentro do processo do app.

### 2.2 Estrutura de Pastas Completa

Organização por feature, mesmo padrão usado no GymTag (outro app pequeno do portfólio):

```
lib/
├── main.dart                    ← inicializa Hive, registra adapters, roda o app
│
├── core/
│   ├── theme/
│   │   ├── app_theme.dart       ← ThemeData base "Tabletop Chronical" (light/dark)
│   │   ├── game_themes.dart     ← mapa de temas por jogo (cores dinâmicas — ver STITCH.md)
│   │   └── app_fonts.dart       ← configuração de Cinzel (títulos/placares) + Inter (corpo)
│   ├── routes/
│   │   └── app_router.dart      ← go_router com todas as rotas
│   ├── storage/
│   │   └── hive_init.dart       ← Hive.initFlutter(), registerAdapter(), abertura das Boxes
│   └── widgets/                 ← componentes reutilizáveis cross-feature
│       ├── score_control.dart   ← botão [-] valor [+] (usado em Placar e Munchkin)
│       ├── player_dot.dart      ← indicador colorido de jogador
│       └── empty_state.dart     ← estado vazio ilustrado (histórico vazio, etc.)
│
├── features/
│   ├── catalog/                 ← catálogo de jogos disponíveis
│   │   ├── data/
│   │   │   └── games_catalog.dart   ← lista estática de GameDefinition (equivalente ao objeto GAMES do protótipo)
│   │   ├── domain/
│   │   │   └── game_definition.dart ← model: id, nome, categorias de pontuação, min/max jogadores, tema
│   │   └── presentation/
│   │       └── game_selection_screen.dart  ← tela inicial (grid de jogos + toggle grupo/solo)
│   │
│   ├── match_setup/              ← configuração de jogadores antes de iniciar
│   │   ├── domain/
│   │   │   └── player_draft.dart
│   │   └── presentation/
│   │       ├── player_count_selector.dart
│   │       └── match_setup_screen.dart
│   │
│   ├── scoreboard/                ← núcleo do app: pontuação durante a partida
│   │   ├── data/
│   │   │   └── partida_repository.dart   ← CRUD da partida ativa no Hive
│   │   ├── domain/
│   │   │   ├── partida.dart
│   │   │   ├── jogador_partida.dart
│   │   │   └── ranking_calculator.dart   ← lógica pura de cálculo/ordenação do ranking
│   │   └── presentation/
│   │       ├── scoreboard_screen.dart     ← lista de categorias com [-] valor [+] por jogador
│   │       ├── ranking_screen.dart        ← ranking ordenado, pódio, coroa no 1º lugar
│   │       └── solo_result_screen.dart    ← tela de resultado do modo solo (compartilhável)
│   │
│   ├── munchkin_tracker/          ← modo especial: trilha de nível 1-10 (não é pontuação numérica livre)
│   │   ├── domain/
│   │   │   └── munchkin_level_state.dart
│   │   └── presentation/
│   │       ├── munchkin_setup_screen.dart
│   │       └── munchkin_track_screen.dart  ← grid de "pips" de nível por jogador
│   │
│   └── history/                    ← histórico de partidas encerradas
│       ├── data/
│       │   └── historico_repository.dart  ← salva/lê/limpa Box "historico" (cap. 50 registros)
│       ├── domain/
│       │   └── historico_entry.dart
│       └── presentation/
│           └── history_screen.dart
│
└── shared/
    └── models/
        └── hive_adapters/          ← *.g.dart gerados pelo build_runner (TypeAdapters)
```

**Responsabilidade de cada camada** (mesmo padrão do GymTag):

| Camada | Responsabilidade |
|---|---|
| `data` | Acesso direto ao Hive — abrir Box, ler, escrever, deletar |
| `domain` | Models imutáveis + regras de negócio puras (cálculo de ranking, validação de nome de jogador, detecção de nível máximo no Munchkin) |
| `presentation` | Telas e widgets — consomem `domain`/`data` via Riverpod, nunca acessam o Hive diretamente |

### 2.3 Modelagem de Dados Local (Hive)

Três *Boxes* Hive cobrem todo o app. Os `typeId` abaixo são ilustrativos (devem ser únicos e nunca reaproveitados após o primeiro release, por causa de compatibilidade de schema do Hive).

```dart
// ── Box: "partida_ativa" (no máximo 1 registro — a partida em andamento) ──
@HiveType(typeId: 0)
class Partida extends HiveObject {
  @HiveField(0) String id;                 // uuid
  @HiveField(1) String jogoId;              // referencia GameDefinition.id (catálogo estático)
  @HiveField(2) String modo;                // "grupo" | "solo"
  @HiveField(3) List<JogadorPartida> jogadores;
  @HiveField(4) DateTime iniciadaEm;
  @HiveField(5) bool isMunchkin;            // atalho para o modo especial de nível
}

// ── Sub-objeto embutido (não é uma Box própria) ──
@HiveType(typeId: 1)
class JogadorPartida extends HiveObject {
  @HiveField(0) String nome;
  @HiveField(1) String corHex;              // uma das 6 cores da paleta PLAYER_COLORS
  @HiveField(2) Map<String, int> pontuacoesPorCategoria;  // categoriaId -> valor
  @HiveField(3) int? nivelMunchkin;         // 1-10, só usado quando isMunchkin == true
}

// ── Box: "historico" (lista, capada em 50 entradas mais recentes) ──
@HiveType(typeId: 2)
class HistoricoEntry extends HiveObject {
  @HiveField(0) String id;
  @HiveField(1) String jogoId;
  @HiveField(2) String modo;                // "grupo" | "solo"
  @HiveField(3) DateTime encerradaEm;
  @HiveField(4) List<ResultadoJogador> resultados;   // já ordenado por posição final
}

@HiveType(typeId: 3)
class ResultadoJogador extends HiveObject {
  @HiveField(0) String nome;
  @HiveField(1) String corHex;
  @HiveField(2) int pontuacaoTotal;
  @HiveField(3) int? nivelMunchkinFinal;    // null se não for partida de Munchkin
}

// ── Box: "config" (preferências simples, chave-valor) ──
// tema claro/escuro, onboarding visto, etc. — via shared_preferences OU
// uma Box Hive simples do tipo Map<String, dynamic>, à escolha do dev.
```

**Por que não normalizar em tabelas relacionais**: uma "Partida" nunca é consultada por critérios cruzados complexos (não existe "buscar todas as pontuações de categoria X acima de Y entre todos os jogadores de todas as partidas") — é sempre lida/escrita como unidade completa (a partida inteira, ou o histórico inteiro). Isso é o caso de uso ideal para um documento aninhado no Hive, evitando `JOIN`s que este app nunca precisará fazer.

**Regras de integridade aplicadas em `domain`, não no banco** (Hive não impõe FK/constraints):
- `jogadores.length` deve respeitar `minPlayers`/`maxPlayers` do `GameDefinition` correspondente.
- `historico` nunca ultrapassa 50 entradas — ao inserir a 51ª, remove a mais antiga (mesma regra do protótipo HTML, `if (history.length > 50) history.pop()`).
- Cores de jogador (`corHex`) são sempre atribuídas a partir de uma paleta fixa de 6 cores, ciclando se houver mais jogadores.

### 2.4 Catálogo de Jogos (dados estáticos)

O catálogo de jogos suportados **não vem de nenhum banco** — é uma lista Dart estática no código-fonte (`games_catalog.dart`), migrada diretamente do objeto `GAMES` do protótipo HTML. Cada jogo define:

```dart
class GameDefinition {
  final String id;                  // "puerto-rico"
  final String title;
  final String emoji;
  final String themeKey;            // referencia game_themes.dart
  final int minPlayers, maxPlayers;
  final bool isMunchkinStyle;       // true só para "munchkin" (usa trilha de nível, não categorias)
  final List<ScoreCategory> categories;  // vazio quando isMunchkinStyle == true
}

class ScoreCategory {
  final String id;                  // "edificios"
  final String label;               // "Edifícios"
  final String emoji;
  final String section;             // agrupamento visual: "Construção", "Embarque"...
}
```

**Catálogo inicial (MVP)** — os 7 jogos já prototipados: Puerto Rico, Viticulture, Terraforming Mars, Maracaibo, Munchkin (modo especial), Carcassonne, Nucleum. Adicionar um novo jogo ao app é uma mudança **puramente de dados** (nova entrada na lista + tema de cores), sem alterar lógica.

> 💡 Evolução natural pós-MVP: permitir que o próprio usuário crie um "jogo customizado" (nome + lista de categorias livres) direto no app, persistido como mais uma `GameDefinition` — mas dentro de uma Box Hive própria (`jogos_customizados`), separada do catálogo estático embutido no app.

### 2.5 Fluxo Principal de Uso

```
Abre o app
   ↓
Tela de Seleção de Jogo
   → escolhe modo: "Partida em grupo" ou "Minha pontuação" (solo)
   → escolhe o jogo no grid (catálogo estático)
   ↓
Tela de Setup
   → modo grupo: escolhe número de jogadores (dentro de min/max do jogo) + nomeia cada um
   → modo solo: apenas digita o próprio nome
   → modo Munchkin: mesmo setup de grupo/solo, mas leva à trilha de nível em vez de categorias
   ↓
Toca em "Começar Partida" → cria um registro `Partida` na Box "partida_ativa"
   ↓
Tela de Placar (loop principal, pode ficar aberta a partida inteira)
   → para cada jogador, lista de categorias de pontuação com [-] valor [+]
   → cada toque atualiza `pontuacoesPorCategoria` no Hive e recalcula o total exibido
   → (modo Munchkin: grid de "pips" de nível 1-10 por jogador, com botões subir/descer nível)
   ↓
Tela de Ranking (aba paralela, sempre disponível)
   → lista jogadores ordenados por pontuação total decrescente
   → 1º lugar destacado com coroa/borda dourada
   ↓
Usuário volta para seleção de jogo (ação explícita "Nova Partida" ou botão voltar)
   → app pergunta confirmação ("a partida atual será perdida?")
   → ao confirmar: partida ativa é convertida em `HistoricoEntry` e persistida na Box "historico"
   → Box "partida_ativa" é limpa
   ↓
(opcional, a qualquer momento) Tela de Histórico
   → lista as últimas partidas encerradas, com pódio resumido de cada uma
   → botão "Limpar histórico" remove todos os registros
```

### 2.6 Regras de Negócio Especiais

- **Modo Solo ("Minha Pontuação")**: mesmo motor de pontuação do modo grupo, mas com um único jogador e uma tela de resultado dedicada com número grande (estilo "score card" de jogo de cartas) e botão de compartilhar (gera texto formatado para enviar por WhatsApp/redes — só texto, sem imagem gerada no MVP).
- **Modo Munchkin**: foge do padrão "categoria numérica" — em vez disso, cada jogador tem um "nível" de 1 a 10 (nível 10 = vitória), representado como uma trilha de células que se preenchem sequencialmente. Isso é modelado como um tipo de partida diferente (`isMunchkin: true`) com sua própria tela (`munchkin_track_screen.dart`), não reaproveitando o widget genérico de categorias.
- **Temas por jogo**: cada `GameDefinition` tem um `themeKey` que sobrescreve a paleta de cores do app inteiro enquanto aquela partida está ativa (ex.: Terraforming Mars usa tons industriais escuros, Carcassonne usa verde medieval) — o tema "Tabletop Chronical" padrão (wood/gold/parchment) é usado apenas na tela de seleção e no histórico.

---

## PARTE 3 - Boas Práticas e Diretrizes

### 3.1 Padrões de Código

- **Nomenclatura de arquivos**: `snake_case.dart`, sufixo pelo papel (`_screen.dart`, `_repository.dart`, `_provider.dart`).
- **Nomenclatura de classes**: `PascalCase`; nomes de domínio em português quando refletem conceito do produto (`Partida`, `Jogador`, mantendo consistência com o restante do produto, que é em pt-BR), termos técnicos genéricos em inglês (`Repository`, `Provider`).
- **Imutabilidade**: models de domínio (`Partida`, `JogadorPartida`) devem oferecer `copyWith` para atualizações sem mutação direta, mesmo sendo `HiveObject` — evita bugs de estado inconsistente com Riverpod.
- **Widgets**: nunca widgets com mais de ~200 linhas; extrair sub-widgets nomeados em vez de métodos `_buildX()` privados sempre que o widget for reutilizável (ex.: `ScoreControl`, `PlayerDot`).
- **Commits**: Conventional Commits (`feat:`, `fix:`, `refactor:`, `chore:`, `test:`) — ex.: `feat(scoreboard): adiciona long-press para incrementar +5 pontos`.
- **Lint**: `flutter_lints` (pacote oficial) + regras extras de `analysis_options.yaml` para proibir `print()` em produção e exigir `const` em widgets sem estado dinâmico.

### 3.2 Segurança e Robustez de Dados Locais

Como não há rede, as preocupações clássicas de segurança de API (SQL Injection, CORS, rate limiting) **não se aplicam**. O foco muda para robustez do dado local:

- **Validação de input**: nomes de jogador limitados a um tamanho razoável (ex.: 20 caracteres) e sempre com fallback para nome padrão (`"Jogador 1"`) se vazio — mesmo comportamento do protótipo HTML.
- **Migração de schema do Hive**: ao adicionar campos em `Partida`/`HistoricoEntry` em versões futuras, sempre usar campos `@HiveField` com índice novo e nunca reordenar/remover índices existentes — isso quebraria a leitura de dados já salvos no dispositivo do usuário.
- **Corrupção de Box**: envolver a leitura de Boxes críticas (`historico`) em `try/catch`; em caso de falha de deserialização, oferecer opção de "resetar histórico" em vez de crashar o app.
- **Backup do usuário**: dados vivem só localmente — documentar claramente na tela de configurações que desinstalar o app apaga o histórico (sem sincronização em nuvem no MVP).

### 3.3 Performance

- **Rebuilds no Flutter**: usar `Consumer`/`ref.watch` com seletores granulares (ex.: observar só a pontuação de um jogador específico, não a `Partida` inteira) para que incrementar o ponto de um jogador não redesenhe a lista inteira.
- **Cálculo de ranking**: `ranking_calculator.dart` deve ser uma função pura e barata (ordenação de uma lista de no máximo ~8 jogadores) — não há necessidade de otimização além de evitar recomputar a cada frame; um `Provider` derivado do estado da partida já garante recomputação só quando necessário.
- **Assets de tema**: ícones/temas por jogo pré-carregados como parte do bundle do app (sem rede), sem necessidade de cache de imagem remota.
- **Animações de contador**: usar `AnimatedSwitcher`/`TweenAnimationBuilder` leves para transição do número ao incrementar/decrementar, evitando rebuilds pesados de árvore.

### 3.4 Testes

| Tipo | Escopo | Ferramenta |
|---|---|---|
| Unitário | `ranking_calculator`, regras de validação de jogadores, lógica de nível do Munchkin | `flutter_test` |
| Unitário | Repositórios (`PartidaRepository`, `HistoricoRepository`) com Hive em modo de teste (`Hive.init` em diretório temporário) | `flutter_test` + `hive_test` |
| Widget | Telas críticas: `ScoreboardScreen` (incrementa/decrementa corretamente), `RankingScreen` (ordena corretamente, destaca 1º lugar) | `flutter_test` (`WidgetTester`) |
| Integração/E2E | Fluxo completo: selecionar jogo → configurar jogadores → pontuar → encerrar → verificar entrada no histórico | `integration_test` (pacote oficial Flutter) |

Não há necessidade de testes de API/contrato (sem back-end) nem de mocks de rede — os únicos "mocks" relevantes são de Hive Boxes em memória/diretório temporário para isolar os testes de repositório.

### 3.5 CI/CD e Build

Sem Docker/back-end, o pipeline é só de build/teste do app Flutter:

```yaml
# .github/workflows/ci.yml (exemplo ilustrativo)
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: subosito/flutter-action@v2
        with: { flutter-version: '3.x', channel: 'stable' }
      - run: flutter pub get
      - run: flutter analyze
      - run: flutter test
  build-android:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: subosito/flutter-action@v2
        with: { flutter-version: '3.x', channel: 'stable' }
      - run: flutter pub get
      - run: flutter build apk --release
```

Não há variáveis de ambiente sensíveis a gerenciar (`DATABASE_URL`, `JWT_SECRET`, etc.) — na prática, o único "segredo" eventual seria a chave de API do Firebase Analytics/Crashlytics (se adotado), gerenciada via `google-services.json`/`GoogleService-Info.plist` fora do controle de versão.

---

## PARTE 4 - Roteiro de Desenvolvimento (Passo a Passo)

Escopo pequeno o suficiente para **4 sprints de 7 dias**, sem necessidade de dividir front-end/back-end (só existe front-end).

### Sprint 0 — Setup do projeto e fundação (7 dias)
- Criar projeto Flutter, configurar lints (`flutter_lints`), estrutura de pastas (seção 2.2).
- Configurar Hive (`hive_flutter`, `build_runner`, adapters vazios) e Riverpod (`flutter_riverpod`).
- Configurar `go_router` com rotas placeholder.
- Portar o design system "Tabletop Chronical" do STITCH.md para `app_theme.dart` (cores, Cinzel/Inter via `google_fonts`, radius 8px cards / 4px botões).
- Configurar CI básico (analyze + test).
- **Critério de aceite**: app roda e navega entre telas vazias com o tema correto aplicado.

### Sprint 1 — Catálogo de jogos + Seleção + Setup de partida (7 dias)
- Migrar o objeto `GAMES` do protótipo HTML para `games_catalog.dart` (7 jogos, categorias, temas).
- Implementar `GameSelectionScreen` (grid de jogos + toggle grupo/solo), fiel ao protótipo.
- Implementar `MatchSetupScreen` (seletor de número de jogadores + inputs de nome com cor por jogador).
- Implementar `game_themes.dart` — troca de paleta de cores por jogo ao entrar na partida.
- **Arquivos-chave**: `games_catalog.dart`, `game_definition.dart`, `game_selection_screen.dart`, `match_setup_screen.dart`.
- **Critério de aceite**: usuário consegue escolher um jogo, definir jogadores e ver a tela de placar vazia com o tema correto.

### Sprint 2 — Motor de pontuação + Ranking + Persistência da partida ativa (7 dias)
- Modelar `Partida`/`JogadorPartida` no Hive (adapters gerados via `build_runner`).
- Implementar `PartidaRepository` (criar, ler, atualizar pontuação, encerrar).
- Implementar `ScoreboardScreen` com `ScoreControl` ([-] valor [+]) por categoria/jogador.
- Implementar `ranking_calculator.dart` + `RankingScreen` (ordenação, destaque do 1º lugar).
- Implementar modo Solo (`solo_result_screen.dart`).
- **Arquivos-chave**: `partida.dart`, `jogador_partida.dart`, `partida_repository.dart`, `scoreboard_screen.dart`, `ranking_calculator.dart`, `ranking_screen.dart`.
- **Critério de aceite**: partida completa jogável do início ao fim, com pontuação persistindo mesmo se o app for fechado e reaberto (Hive recupera `partida_ativa`).

### Sprint 3 — Modo Munchkin + Histórico + Polimento (7 dias)
- Implementar `munchkin_track_screen.dart` (trilha de nível 1-10, botões subir/descer).
- Implementar `HistoricoRepository` (salvar ao encerrar partida, cap de 50 entradas, limpar histórico).
- Implementar `HistoryScreen` (lista de partidas encerradas com pódio resumido).
- Conectar o fluxo de "encerrar partida" → grava em histórico → limpa partida ativa → volta para seleção.
- Testes unitários e de widget das telas críticas (Sprint 3.4 da seção de boas práticas).
- **Arquivos-chave**: `munchkin_level_state.dart`, `munchkin_track_screen.dart`, `historico_repository.dart`, `historico_entry.dart`, `history_screen.dart`.
- **Critério de aceite**: partida de Munchkin jogável de ponta a ponta; histórico reflete partidas de todos os modos (grupo/solo/Munchkin) corretamente.

### Sprint 4 — Testes E2E, Acessibilidade, Build e Publicação (7 dias)
- Testes de integração (`integration_test`) cobrindo o fluxo completo (seleção → setup → pontuação → encerramento → histórico).
- Revisão de acessibilidade (tamanhos de toque ≥ 48dp nos botões de +/-, contraste nas telas escuras dos temas por jogo).
- Ajustes finais de responsividade (telas grandes/tablets, mesmo que não seja o foco principal).
- Configurar ícone do app, splash screen, `pubspec.yaml` final (versão, nome).
- Build de release Android (`flutter build apk`/`appbundle`) e iOS (`flutter build ipa`), publicação em faixa de testes internos (Play Console / TestFlight).
- **Critério de aceite**: build de release instalável, sem crashes nos fluxos principais, publicado em faixa de teste.

> 💡 **Sprint 5 (opcional, pós-MVP)**: sincronização de placar entre celulares na mesma sala via `nearby_connections` (Bluetooth/Wi-Fi Direct) — cada jogador conectado vê o placar atualizado em tempo real no próprio aparelho, sem servidor. Só deve ser priorizada se o uso real mostrar que passar um único celular de mão em mão é de fato uma fricção para os usuários (hipótese a validar, não certeza).

---

## PARTE 5 - Prompt para Google Stitch (UI/UX)

> Prompt autônomo, pronto para colar no Google Stitch. Reaproveita **exatamente** o design system "Tabletop Chronical" já registrado em [STITCH.md](STITCH.md) e as ~19 telas já geradas no projeto Stitch (https://stitch.withgoogle.com/projects/7229397567565030990) — use como continuação/refinamento daquele projeto, não como um novo design do zero.

```
Crie o design completo de um app mobile chamado "Contador de Jogos" — um
placar/contador de pontos para jogos de tabuleiro, com estética tátil que mistura
Material Design 3 com materiais físicos (papel kraft, madeira, couro de mesa de jogo).

IDENTIDADE VISUAL — Design System "Tabletop Chronical"
- Cor primária: #251001 (wood escuro), container #3d2410
- Cor secundária/dourada: #785a00, container #fed16c (usada em indicadores de placar,
  estado ativo, badges de destaque)
- Background padrão (tela de seleção/histórico): parchment #fff8f5
- Superfícies: tons quebrados de parchment (#fbf2ee, #f5ece8, #efe6e3)
- Texto principal: #1e1b19 sobre parchment; branco sobre wood escuro
- Tipografia de títulos e placares/números grandes: Cinzel (Google Fonts), pesos 600-900,
  caixa alta, letter-spacing amplo — transmite peso "de tabuleiro medieval/estratégia"
- Tipografia de corpo (labels, inputs, textos auxiliares): Inter, pesos 400-600
- Grid base: 8px
- Radius: mais quadrado que o Material padrão — cards 8-12px, botões 4-8px
  (nunca pill-shape em botões primários, exceto nos controles de +/- circulares)
- Sombras: sombra "wood" quente (rgba(61,36,16,...)) em vez de cinza neutro — dá
  sensação de peça física sobre a mesa
- Textura: leve grão de papel/ruído em overlay no background (opacidade ~4%)
- Cada jogo do catálogo tem SEU PRÓPRIO tema de cor que substitui a paleta padrão
  enquanto uma partida daquele jogo está ativa (ex.: Puerto Rico = azul colonial +
  parchment náutico; Viticulture = bordô profundo de vinícola; Terraforming Mars =
  laranja industrial sobre preto; Munchkin = roxo masmorra; Carcassonne = verde
  medieval sobre parchment; Nucleum = verde urânio sobre preto industrial)

TELAS OBRIGATÓRIAS (mobile, 375x812 como base, com variante tablet leve):

1. SELEÇÃO DE JOGO (tela inicial)
   - Header estilo "capa de livro de regras": ícone de dado 🎲, título "Contador de
     Jogos" em Cinzel grande, subtítulo em Inter pequeno com letter-spacing
   - Toggle de modo (segmented control): "Partida em grupo" 👥 vs "Minha pontuação" 🙋
   - Grid vertical de cards de jogo — cada card com: thumbnail quadrada 52x52 arredondada
     do jogo (ou emoji como fallback), nome do jogo em Cinzel maiúsculo, subtítulo
     "N–M jogadores · categoria", borda esquerda colorida na cor-tema do jogo, seta ">"
   - Botão secundário no rodapé: "📜 Ver histórico de partidas"

2. SETUP DE PARTIDA (modo grupo)
   - Header sticky com textura de madeira, botão voltar, título do jogo escolhido
   - Card "Número de jogadores": linha de botões numéricos (min-max do jogo), estado
     selecionado com fundo wood escuro
   - Card "Nomes dos jogadores": lista de inputs, cada um com uma bolinha colorida à
     esquerda (cor do jogador, de uma paleta fixa de 6 cores), campo com underline
     em vez de borda completa (input estilo "ficha de anotação")
   - Botão primário grande no rodapé: "Começar Partida" (texto varia por jogo, ex.
     "🏝️ Começar Partida" para Puerto Rico)

3. SETUP DE PARTIDA (modo solo)
   - Mesma estrutura, mas com um único input de nome ("Seu nome")

4. PLACAR / PONTUAÇÃO (tela principal, modo grupo)
   - Um card por jogador: header do card com bolinha colorida + nome em Cinzel +
     badge de total (número grande em destaque, fundo wood escuro)
   - Barra fina de progresso proporcional ao total abaixo do header (gradiente wood→gold)
   - Lista de categorias de pontuação agrupadas por seção (ex. "Construção",
     "Embarque"), cada linha com: emoji + label da categoria + controle [-] valor [+]
     (botões circulares nas pontas, valor central com bordas grossas estilo "contador
     de placar físico")
   - Navegação inferior fixa (bottom nav) com 3 itens: Jogadores ⚙️ / Pontos 📊 / Placar 🏆

5. PLACAR (modo solo)
   - Card único centralizado: nome do jogador pequeno no topo, número GIGANTE
     (Cinzel 80px+) do total, controles de pontuação por categoria abaixo, botão
     "Compartilhar resultado" no rodapé

6. RANKING / RESULTADO FINAL (modo grupo)
   - Lista de cards de ranking ordenados, 1º lugar com destaque visual (borda dourada,
     coroa 👑 flutuando no canto, sombra elevada), número da posição em Cinzel grande,
     nome do jogador, pontuação final grande à direita

7. TRACKER DE NÍVEL — MUNCHKIN (modo especial, grupo)
   - Um card por jogador: header com nome + badge de nível atual (destaque dourado se
     nível 10 = vencedor, com leve animação de pulso)
   - Trilha visual de 10 "pips" circulares numerados em grid, preenchidos até o nível
     atual, pip do nível atual com escala maior e anel de destaque, pip 10 sempre
     dourado
   - Dois botões grandes abaixo: "Subir nível ⬆" e "Descer nível ⬇"

8. TRACKER DE NÍVEL — MUNCHKIN (modo solo)
   - Mesma trilha, mas com seções extras de "combate" (equipamento: elmo, armadura,
     calçado, duas mãos, raça, classe, outros bônus) somando um total de combate
     grande em destaque no topo

9. HISTÓRICO DE PARTIDAS
   - Header estilo wood com botão voltar e botão "🗑 Limpar" no canto
   - Lista de cards, cada um representando uma partida encerrada: emoji + nome do
     jogo + badge de modo (grupo/solo) + data, seguido de mini-ranking (até 3-4
     linhas) com posição, bolinha do jogador, nome e pontuação
   - Estado vazio ilustrado (ícone de pergaminho, texto em itálico convidando a jogar
     a primeira partida)

10. ESTADO VAZIO GENÉRICO (componente reutilizável)
    - Ícone grande semitransparente + texto em itálico centralizado, usado em
      Placar/Ranking antes do setup ser concluído

COMPONENTES REUTILIZÁVEIS ESPECÍFICOS DO DOMÍNIO
- ScoreControl: par de botões circulares [-]/[+] com valor central em Cinzel, feedback
  visual imediato ao toque (leve scale + mudança de cor de fundo)
- PlayerDot: bolinha de 8-12px na cor do jogador, usada em toda listagem
- GameCard: card de jogo no grid de seleção, com borda esquerda colorida
- RankCard: card de ranking com número de posição, medalha emoji (🥇🥈🥉) para top 3
- TotalBadge: badge arredondado com número grande, usado como "placar físico"

MICROINTERAÇÕES
- Toque em [+]/[-]: pequena animação de escala (0.95→1) e mudança de cor de fundo por
  ~150ms ao pressionar
- Transição de número ao pontuar: contagem animada rápida (não instantânea) no total
- Card de jogo no hover/toque: leve elevação (translateY -2px) e sombra mais forte
- Troca de tema ao entrar em uma partida: transição suave de cor de fundo (~200ms)
- 1º lugar no ranking: badge com leve pulso contínuo quando o jogo termina (nível 10
  no Munchkin ou "Encerrar Partida" nos demais)

RESPONSIVIDADE
- Mobile (base, 360-430px): layout de coluna única, bottom nav fixa, cards full-width
  com padding 16px
- Tablet (600px+): grid de jogos em 2 colunas na tela de seleção, cards de placar em
  largura máxima de 600px centralizados, mantendo hierarquia tipográfica idêntica
- Não é necessário desenhar versão desktop/web — o app é mobile-only
```

---

**Notas finais**: este documento cobre o MVP definido para "Contador de Jogos". Por ser um app pequeno e local por natureza, deliberadamente **não** contém seções de API REST, autenticação, cache distribuído, media storage ou Docker/backend deploy presentes no [template padrão](../TEMPLATE.md) — a ausência dessas seções é uma decisão de arquitetura documentada (Parte 1.5), não uma omissão.
