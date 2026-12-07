# Beatspan — Arquitetura

> Descreve o que o código em `C:\Projetos\mine\Beatspan\lib` faz hoje. Complementa a [DOCUMENTACAO.md](DOCUMENTACAO.md).

## 1. Visão em camadas

Clean Architecture simplificada. `presentation/` é organizada por feature; `data/` e `domain/` são genéricas.

```
lib/
├── main.dart                runZonedGuarded → Firebase.initializeApp → Crashlytics → initAppModule → sincroniza consentimento de analytics → runApp
├── app/
│   ├── app.dart             MyApp (MaterialApp, RouteGenerator)
│   ├── app_prefs.dart       AppPreferences (shared_preferences)
│   └── di.dart              GetIt: módulos app / faqs / contact / spotify
├── data/
│   ├── data_source/         FaqLocalDataSource (assets/json/faq.json)
│   ├── network/             SpotifyService, SpotifyWebApi, ItunesSearchApi, MusicaFirestoreDataSource,
│   │                        ContactFirestoreDataSource, NetworkInfo, retry.dart, network_exceptions.dart
│   └── repository/          *RepositoryImpl
├── domain/
│   ├── enum/                FlowState, PlanType, TurnPhoneMode, GameModeType
│   ├── exception/, exceptions/   duas pastas por herança histórica
│   ├── model/               Musica, MusicaPlaybackResult (sealed), PlaybackState, Faqs, ContactMessage
│   ├── repository/          contratos
│   ├── usecase/             BaseUseCase + 6 use cases
│   ├── failure.dart         hierarquias sealed de falhas
│   ├── analytics_reporting.dart / error_reporting.dart
└── presentation/
    ├── splash, privacy_consent, first_time, camera_permission, home, game, rules,
    │   settings, faqs, contact, change_spotify, spotify_free_transition, share
    ├── resource/            color/font/style/theme/screen/value/assets managers, legal_links
    └── routes_manager.dart  Routes + RouteGenerator
```

## 2. Injeção de dependências (`di.dart`)

- Todos os registros são **idempotentes** (`registerLazySingletonIfAbsent`, `registerFactoryIfAbsent`): módulos podem ser inicializados mais de uma vez sem `StateError`.
- **`initAppModule`** (no `main`): `SharedPreferences`, `AppPreferences`, `NetworkInfo`, `SpotifyService` (lê `SPOTIFY_CLIENT_ID`/`SPOTIFY_REDIRECT_URL` com `String.fromEnvironment`, falha cedo se vazias), `MusicaFirestoreDataSource` → `MusicaRepository` → `GetMusicaUseCase`, `ItunesSearchApi` → `MusicaPlaybackRepository` → `MusicaPlaybackUseCase`, `SpotifyPlaybackControlRepository` → `SpotifyPlaybackUseCase`, `PreviewPlaybackUseCase`, `GameViewModel` (factory).
- **Módulos por rota:** `initFaqsModule`, `initContactModule`, `initSpotifyModule` são chamados pelo `RouteGenerator` ao abrir cada rota; `disposeFaqsModule`/`disposeContactModule` desregistram.
- Singletons com cache em memória: `MusicaRepositoryImpl` (cacheia só **sucesso** por código) e `MusicaPlaybackRepositoryImpl` (cacheia a prévia por `trackId`, inclusive o resultado `null`).

## 3. Fluxo de escaneamento ponta a ponta

```mermaid
sequenceDiagram
    participant U as Jogador
    participant GV as GameView
    participant VM as GameViewModel
    participant FS as Firestore (musicas)
    participant PB as MusicaPlaybackUseCase
    participant SP as Spotify (Web API / App Remote)
    participant IT as iTunes Search

    U->>GV: aponta a câmera para o QR
    GV->>VM: handleDetectedCode(rawValue)
    VM->>VM: analytics qr_scanned; extractCodigo()
    alt URL inválida
        VM-->>GV: NavigateToError (qr_invalid)
    end
    VM->>FS: musicas/{codigo}.get() (timeout 10 s, 1 retry)
    FS-->>VM: spotify_uri | não encontrada | erro
    VM->>VM: getAppPlanType() / getGameMode()
    VM->>PB: execute(spotifyUri, plan, gameMode)
    alt plano premium E modo fullTrack
        PB-->>VM: FullTrackPlayback(uri)
    else free OU modo preview
        PB->>SP: getAccessToken() + GET /v1/tracks/{id}
        alt sem preview_url
            PB->>IT: search?term=nome+artista&country=BR
        end
        PB-->>VM: PreviewPlayback | prévia indisponível | erro
    end
    VM-->>GV: NavigateToPlayer | NavigateToError
```

### 3.1 Validação do QR (`GameViewModel.extractCodigo`)

Aceita somente: esquema `http`/`https`; host (sem `www.`) em `beatspangame.com`, `beatspan.web.app` ou `beatspan.firebaseapp.com`; último segmento do caminho com 1 a 100 caracteres `[a-zA-Z0-9]`. **Qualquer outro QR é inválido**, incluindo links diretos `open.spotify.com` (ver R-07).

### 3.2 Decisão de reprodução (`MusicaPlaybackUseCase`)

```
usePreview = plano == free  OU  modo == preview
if !usePreview → Right(FullTrackPlayback(spotifyUri))      # nenhuma rede aqui
senão extrai trackId de "spotify:track:<id>" (3 partes exatas)
     → resolvePreview(trackId)
```

Um jogador Premium que escolhe "Pré-escuta de 30 s" também cai no caminho de prévia. Um jogador Free **nunca** vai para faixa completa.

### 3.3 Resolução da prévia (`MusicaPlaybackRepositoryImpl._fetchPreview`)

1. Token via `SpotifySdk.getAccessToken` (exige consentimento).
2. `GET /v1/tracks/{id}` → nome, primeiro artista, capa, `preview_url`.
3. Se `preview_url == null` e há nome: iTunes Search (`media=music`, `entity=song`, `limit=1`, `country=BR`, termo `nome artista`); se achar, registra `itunes_fallback_used`.
4. Sem URL → `null` → falha `MusicaPlaybackPreviaIndisponivel`.

### 3.4 Mapa de erros → telas

| Origem | Falha de domínio | Tela de erro |
|---|---|---|
| URL fora do padrão | — | genérica (`NavigateToError()` sem título) |
| Doc inexistente ou sem `spotify_uri` | `MusicaNaoEncontrada` | "MÚSICA NÃO ENCONTRADA" |
| Timeout/rede/Firestore | `MusicaConsultaErro` | "ERRO DE CONEXÃO" |
| Sem prévia (Spotify e iTunes) | `MusicaPlaybackPreviaIndisponivel` | "PRÉVIA INDISPONÍVEL" |
| Rede, 429 (após espera), resposta inválida | `MusicaPlaybackErroConexao` | "ERRO DE CONEXÃO" |
| Sem consentimento, plugin ausente, `PlatformException` | `MusicaPlaybackSpotifyNaoAutorizado` | "SPOTIFY NÃO AUTORIZADO" |
| URI mal formada | `MusicaPlaybackUriInvalida` | genérica |
| Qualquer outra | `MusicaPlaybackErroInesperado` | "ALGO DEU ERRADO" (+ `reportNonFatalError`) |

Falhas são `sealed` e tratadas com `switch` exaustivo; não há códigos numéricos.

> Observação de comportamento: em `_handleSpotifyTrack`, se `getAppPlanType()` for `null`, o método simplesmente **retorna** sem emitir evento nem erro (a câmera fica esperando). No fluxo normal isso não ocorre porque a Splash só chega ao jogo com plano salvo.

## 4. Resiliência de rede (`retry.dart`, `SpotifyWebApi`)

| Mecanismo | Valor |
|---|---|
| Timeout por requisição (Firestore, Spotify, iTunes) | 10 s |
| `withRetry` | no máximo 2 tentativas; backoff `300 ms × tentativa`; só para `TimeoutException`, `SocketException`, `http.ClientException` (Firestore: códigos `unavailable`, `deadline-exceeded`, `aborted`, `internal`) |
| HTTP 429 (Spotify) | lê `Retry-After`, espera no máximo 10 s, 2 tentativas; depois `RateLimitedException` |
| Erros de resposta (status ≠ 200, JSON inválido) | sem retry → `InvalidServerResponseException` |

## 5. Modelo de dados

### 5.1 Firestore

**`musicas/{codigo}`** (leitura pública, escrita bloqueada pelas regras)

| Campo | Tipo | Exemplo |
|---|---|---|
| `spotify_id` | string | `3n3Ppam7vgaVa1iaRUc9Lp` |
| `spotify_uri` | string | `spotify:track:3n3Ppam7vgaVa1iaRUc9Lp` |

- O ID do documento é o código curto do QR, com zeros à esquerda (`0001`). Ano, artista e título **não** estão no Firestore: ficam só na carta impressa (ver [PIPELINE-CARTAS.md](PIPELINE-CARTAS.md)).
- Modelo no app: `Musica(id, spotifyId, spotifyUri)`; campos ausentes viram `''`, e `spotifyUri` vazio é tratado como "não encontrada".

**`contact_messages/{auto-id}`** — o app grava os campos de `ContactMessage.toMap()` mais `created_at` (server timestamp). **Sem regra que permita escrita** (R-03).

**`firestore.indexes.json`** está vazio (nenhum índice composto).

### 5.2 Preferências locais (`AppPreferences`)

| Chave | Tipo | Padrão |
|---|---|---|
| `PREFS_KEY_PLAN_TYPE` | `PlanType` (`free`/`premium`) | `null` (define a rota inicial) |
| `PREFS_KEY_GAME_MODE` | `GameModeType` (`fullTrack`/`preview`) | `preview` |
| `PREFS_KEY_TURN_PHONE_ENABLED` | bool | `false` |
| `PREFS_KEY_TURN_PHONE_MODE` | `TurnPhoneMode` (`gyroscope`/`countdown`) | `gyroscope` |
| `PREFS_KEY_SPOTIFY_CONSENT_ACCEPTED` | bool | `false` |
| `PREFS_KEY_PRIVACY_CONSENT_ACCEPTED` | bool | `false` |
| `PREFS_KEY_ANALYTICS_CONSENT_ENABLED` | bool | `false` |

A coleta de Analytics só liga quando **ambos** os consentimentos (privacidade e analytics) estão aceitos (`_syncAnalyticsConsent` no `main`).

## 6. Rotas

| Rota | Tela | Observação |
|---|---|---|
| `/splash` | `SplashView` | decide o próximo destino |
| `/privacy-consent` | `PrivacyConsentView` | fade |
| `/first` | `FirstTimeView` | fade; back duplo para sair |
| `/home` | `HomeView` | fade |
| `/rules` | `RulesView` | |
| `/change-spotify` | `ChangeSpotifyView` | chama `initSpotifyModule` |
| `/connect-spotify-free` | `SpotifyFreeTransition` | grava plano `free` |
| `/settings` | `SettingsView` | chama `initSpotifyModule` |
| `/faq` | `FaqsView` | chama `initFaqsModule` |
| `/contact` | `ContactView` | chama `initContactModule` |
| `/game` | `GameView` | recebe use cases e `PreviewPlaybackUseCase` por factory |

Orientação travada em retrato; modo edge-to-edge.

## 7. Integrações externas

| Serviço | Uso | Auth / escopos |
|---|---|---|
| Spotify App Remote (`spotify_sdk`) | tocar faixa completa (Premium); salvar/consultar faixa curtida | escopos: `app-remote-control, user-read-playback-state, user-modify-playback-state, playlist-read-private, user-library-modify, user-library-read` |
| Spotify Web API | `GET /v1/tracks/{id}`; `PUT /v1/me/tracks`; `GET /v1/me/tracks/contains` | Bearer do SDK |
| iTunes Search API | prévia alternativa | sem auth |
| Firestore | catálogo e mensagens | regras públicas de leitura |
| Firebase Hosting | landing, política, termos | — |
| Firebase Crashlytics / Analytics | observabilidade | consentimento |

Observação sobre escopos: o app pede `playlist-read-private`, mas nenhuma chamada do app lê playlists **(inferido pela leitura de `spotify_webapi.dart`)**; o texto do diálogo de consentimento menciona "ler as playlists necessárias para localizar as faixas". Vale reduzir os escopos ao necessário.

## 8. Testes

37 arquivos em `test/`, 225 casos (`mocktail`), todos aprovados em 2026-12-07. Cobrem: `AppPreferences`; data sources e repositórios (Firestore, Spotify, iTunes, retry, FAQ); use cases; view models (game, connect Spotify, FAQ); views (game, error, players free/premium, turn-phone, câmera, privacidade, FAQ); recursos de cor/estilo; acessibilidade; widgets de settings. O CI exige 60 % de cobertura de linhas. **Não há** teste de integração nem de `HomeView`, `SettingsView`, `ContactView` e `RulesView` por arquivo próprio.

## 9. Convenções observadas

- Cabeçalho de copyright/watermark em todo arquivo `.dart` (`lib/_copyright.dart`, `.copyright`): `© 2026 Davi Borges`, com token `@wm:AFA32A23171530AD`.
- Falhas e eventos de navegação como `sealed class` + `switch` exaustivo.
- Comentários explicam o *porquê* (por exemplo, política de cache e de silêncio em analytics).
- Mensagens de commit: Conventional Commits.
