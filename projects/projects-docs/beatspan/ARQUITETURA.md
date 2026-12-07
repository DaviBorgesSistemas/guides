# Beatspan — Arquitetura

> Atualizado em 2026-12-07. Base: código no commit `a7ea1ed`. Visão de produto na [DOCUMENTACAO.md](DOCUMENTACAO.md).

## 1. Visão em camadas

Clean Architecture simplificada. `presentation/` é organizada por feature; `data/` e `domain/` são genéricas.

```mermaid
flowchart LR
    subgraph app["App Flutter"]
        direction LR
        P["presentation<br/>telas e view models"] --> Dm["domain<br/>use cases, modelos, contratos"]
        Da["data<br/>repositórios e rede"] -- implementa --> Dm
    end
    Da --> FS[("Firestore<br/>catálogo e contato")]
    Da --> SP["Spotify<br/>App Remote e Web API"]
    Da --> IT["iTunes Search<br/>prévia alternativa"]
    Da --> LS[("shared_preferences")]
```

### Injeção de dependências (`di.dart`)

- Todos os registros são **idempotentes** (`registerLazySingletonIfAbsent`, `registerFactoryIfAbsent`): módulos podem ser inicializados mais de uma vez sem `StateError`.
- **`initAppModule`** (no `main`): `SharedPreferences`, `AppPreferences`, `NetworkInfo`, `SpotifyService` (lê `SPOTIFY_CLIENT_ID`/`SPOTIFY_REDIRECT_URL` com `String.fromEnvironment`, falha cedo se vazias), `MusicaFirestoreDataSource` → `MusicaRepository` → `GetMusicaUseCase`, `ItunesSearchApi` → `MusicaPlaybackRepository` → `MusicaPlaybackUseCase`, `SpotifyPlaybackControlRepository` → `SpotifyPlaybackUseCase`, `PreviewPlaybackUseCase`, `GameViewModel` (factory).
- **Módulos por rota:** `initFaqsModule`, `initContactModule`, `initSpotifyModule` são chamados pelo `RouteGenerator` ao abrir cada rota; `disposeFaqsModule`/`disposeContactModule` desregistram.
- Singletons com cache em memória: `MusicaRepositoryImpl` (cacheia só **sucesso** por código) e `MusicaPlaybackRepositoryImpl` (cacheia a prévia por `trackId`, inclusive o resultado `null`).

### Rotas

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

## 2. Decisões

| Tema | Escolha | Descartado | Por quê |
|---|---|---|---|
| Pontuação e linha do tempo | Nas cartas físicas | Modelar no app | Decisão de produto: o app só escaneia e toca |
| Plataforma e idioma | Android, pt-BR | iOS, seleção de idioma | Decisão de produto |
| Catálogo | Firestore, sem login | não registrado | Cartas novas sem publicar o app (inferido) |
| Código da carta | Posição na playlist | não registrado | Simples; custo: reordenar a playlist invalida cartas (R-05) |
| Configuração | `--dart-define-from-file=env.json` | `.env` como asset | O arquivo não vai como asset extraível no APK |
| Erros | `sealed class` + `switch` exaustivo | códigos numéricos | O compilador cobra o tratamento de cada falha |

### Stack

| Categoria | Pacote / serviço | Uso |
|---|---|---|
| DI | `get_it` | `lib/app/di.dart`, registro idempotente |
| Result | `dartz` | `Either<Failure, T>` nos use cases |
| Persistência local | `shared_preferences` | `AppPreferences` (plano, modo, consentimentos) |
| Config | `--dart-define-from-file=env.json` | `SPOTIFY_CLIENT_ID`, `SPOTIFY_REDIRECT_URL` |
| Backend | `firebase_core`, `cloud_firestore` | coleções `musicas` (leitura) e `contact_messages` (escrita) |
| Observabilidade | `firebase_crashlytics`, `firebase_analytics` | ver 2.6 |
| Spotify | `spotify_sdk` + Web API (`http`) | App Remote e prévia |
| Fallback de prévia | iTunes Search API (`http`) | busca `previewUrl` por nome/artista, `country=BR` |
| Áudio | `just_audio` | toca a prévia de 30 s |
| QR | `mobile_scanner` | leitura |
| Sensores | `sensors_plus`, `proximity_sensor` | "Vire o telefone" |
| Permissões | `permission_handler` | câmera |
| Rede | `connectivity_plus`, `http` | `NetworkInfo`, `ConnectivityGuard` |
| UI | `cached_network_image`, `fluttertoast`, `url_launcher` | capa, toasts, links |
| Tooling | `flutter_launcher_icons`, `flutter_native_splash`, `mocktail`, `flutter_lints` | |

Fonte: Montserrat (9 pesos, `assets/fonts/`).

## 3. Estrutura de pastas

### Repositório

```
Beatspan/
├── lib/                 app (app/, data/, domain/, presentation/) — ver abaixo
├── test/                37 arquivos de teste, 225 casos (passaram em 2026-12-07), espelha lib/
├── assets/              fonts/ (Montserrat), images/, json/faq.json, lista_corrigida_apenas_musicas.txt
├── scripts/             Python: sync da playlist, import no Firestore, geração do lote da Prensa; env_to_json.py; scan_dependencies.sh
├── hosting/             landing page + /privacidade + /termos (Firebase Hosting)
├── docs/                ROADMAP, GERAR_SHA1.md, Prensa e gerador de QR
├── android/             projeto nativo (applicationId br.com.dcbsys.beatspan)
├── .github/workflows/   ci.yml e cd.yml
├── .githooks/commit-msg Conventional Commits local
├── firestore.rules      regras versionadas
├── firebase.json        hosting + firestore + config FlutterFire
├── rps.yaml             atalhos de comando (get, run, build:apk, test, spotify:sync…)
└── env.json.example     modelo das variáveis de build
```

### `lib/`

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

## 4. Modelo de dados

### Firestore

**`musicas/{codigo}`** (leitura pública, escrita bloqueada pelas regras)

| Campo | Tipo | Exemplo |
|---|---|---|
| `spotify_id` | string | `3n3Ppam7vgaVa1iaRUc9Lp` |
| `spotify_uri` | string | `spotify:track:3n3Ppam7vgaVa1iaRUc9Lp` |

- O ID do documento é o código curto do QR, com zeros à esquerda (`0001`). Ano, artista e título **não** estão no Firestore: ficam só na carta impressa (ver [PIPELINE-CARTAS.md](PIPELINE-CARTAS.md)).
- Modelo no app: `Musica(id, spotifyId, spotifyUri)`; campos ausentes viram `''`, e `spotifyUri` vazio é tratado como "não encontrada".

**`contact_messages/{auto-id}`** — o app grava os campos de `ContactMessage.toMap()` mais `created_at` (server timestamp). **Sem regra que permita escrita** (R-03).

**`firestore.indexes.json`** está vazio (nenhum índice composto).

### Preferências locais (`AppPreferences`)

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

## 5. Fluxos de ponta a ponta

### Escaneamento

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
    VM->>VM: analytics qr_scanned, extractCodigo()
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

#### Validação do QR (`GameViewModel.extractCodigo`)

Aceita somente: esquema `http`/`https`; host (sem `www.`) em `beatspangame.com`, `beatspan.web.app` ou `beatspan.firebaseapp.com`; último segmento do caminho com 1 a 100 caracteres `[a-zA-Z0-9]`. **Qualquer outro QR é inválido**, incluindo links diretos `open.spotify.com` (ver R-07).

#### Decisão de reprodução (`MusicaPlaybackUseCase`)

```mermaid
flowchart TD
    A["spotify_uri da carta"] --> B{"Premium e modo<br/>Faixas completas?"}
    B -- sim --> C["▶️ Faixa completa<br/>no app do Spotify"]
    B -- não --> D{"Spotify tem<br/>preview_url?"}
    D -- sim --> E["▶️ Prévia de 30 s"]
    D -- não --> F{"iTunes achou<br/>a música?"}
    F -- sim --> E
    F -- não --> G["⚠️ Prévia indisponível"]
```

```
usePreview = plano == free  OU  modo == preview
if !usePreview → Right(FullTrackPlayback(spotifyUri))      # nenhuma rede aqui
senão extrai trackId de "spotify:track:<id>" (3 partes exatas)
     → resolvePreview(trackId)
```

Um jogador Premium que escolhe "Pré-escuta de 30 s" também cai no caminho de prévia. Um jogador Free **nunca** vai para faixa completa.

#### Resolução da prévia (`MusicaPlaybackRepositoryImpl._fetchPreview`)

1. Token via `SpotifySdk.getAccessToken` (exige consentimento).
2. `GET /v1/tracks/{id}` → nome, primeiro artista, capa, `preview_url`.
3. Se `preview_url == null` e há nome: iTunes Search (`media=music`, `entity=song`, `limit=1`, `country=BR`, termo `nome artista`); se achar, registra `itunes_fallback_used`.
4. Sem URL → `null` → falha `MusicaPlaybackPreviaIndisponivel`.

#### Mapa de erros → telas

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

### Resiliência de rede (`retry.dart`, `SpotifyWebApi`)

| Mecanismo | Valor |
|---|---|
| Timeout por requisição (Firestore, Spotify, iTunes) | 10 s |
| `withRetry` | no máximo 2 tentativas; backoff `300 ms × tentativa`; só para `TimeoutException`, `SocketException`, `http.ClientException` (Firestore: códigos `unavailable`, `deadline-exceeded`, `aborted`, `internal`) |
| HTTP 429 (Spotify) | lê `Retry-After`, espera no máximo 10 s, 2 tentativas; depois `RateLimitedException` |
| Erros de resposta (status ≠ 200, JSON inválido) | sem retry → `InvalidServerResponseException` |

## 6. Integrações externas

| Serviço | Uso | Auth / escopos |
|---|---|---|
| Spotify App Remote (`spotify_sdk`) | tocar faixa completa (Premium); salvar/consultar faixa curtida | escopos: `app-remote-control, user-read-playback-state, user-modify-playback-state, playlist-read-private, user-library-modify, user-library-read` |
| Spotify Web API | `GET /v1/tracks/{id}`; `PUT /v1/me/tracks`; `GET /v1/me/tracks/contains` | Bearer do SDK |
| iTunes Search API | prévia alternativa | sem auth |
| Firestore | catálogo e mensagens | regras públicas de leitura |
| Firebase Hosting | landing, política, termos | — |
| Firebase Crashlytics / Analytics | observabilidade | consentimento |

Observação sobre escopos: o app pede `playlist-read-private`, mas nenhuma chamada do app lê playlists **(inferido pela leitura de `spotify_webapi.dart`)**; o texto do diálogo de consentimento menciona "ler as playlists necessárias para localizar as faixas". Vale reduzir os escopos ao necessário.

## 7. Segurança

- **Autenticação:** não há login no app. O Spotify é autorizado pelo próprio SDK, após consentimento.
- **Firestore:** `musicas` tem leitura pública e escrita bloqueada (R-06). `contact_messages` não tem regra que permita escrita (R-03).
- **Dados pessoais:** Analytics é opt-in; Crashlytics não coleta em debug; preferências ficam no aparelho.
- **Segredos:** há credenciais versionadas no repositório (**R-01, crítico**).
- **Assinatura:** o release sai assinado com a chave de debug (R-02).

Detalhes em [DEBITOS-E-RISCOS.md](DEBITOS-E-RISCOS.md).

## 8. Testes e entrega

37 arquivos em `test/`, 225 casos (`mocktail`), todos aprovados em 2026-12-07. Cobrem: `AppPreferences`; data sources e repositórios (Firestore, Spotify, iTunes, retry, FAQ); use cases; view models (game, connect Spotify, FAQ); views (game, error, players free/premium, turn-phone, câmera, privacidade, FAQ); recursos de cor/estilo; acessibilidade; widgets de settings. O CI exige 60 % de cobertura de linhas. **Não há** teste de integração nem de `HomeView`, `SettingsView`, `ContactView` e `RulesView` por arquivo próprio.

### CI (`.github/workflows/ci.yml`)

```mermaid
flowchart LR
    PR["PR ou push"] --> A["gitleaks"] --> B["Conventional Commits"] --> C["analyze e format"] --> D["testes<br/>cobertura mín. 60%"] --> E["osv-scanner"]
    TAG["tag vX.Y.Z"] --> F["analyze e test"] --> G["APK release"] --> H["Firebase App Distribution"]
```

Em PR e em push para `master`/`beatspan_v2`: gitleaks; checagem de Conventional Commits; `flutter analyze --fatal-infos`; `dart format --set-exit-if-changed`; `flutter test --coverage` com **gate de 60 %** de linhas; osv-scanner sobre `pubspec.lock`.

### CD (`.github/workflows/cd.yml`)

Tag `vX.Y.Z` → analyze, test, restaura keystore/`key.properties`/`env.json` de secrets, `flutter build apk --release`, publica no Firebase App Distribution (grupo `testers`) e apaga os segredos do runner. Secrets: `ANDROID_KEYSTORE_BASE64`, `ANDROID_STORE_PASSWORD`, `ANDROID_KEY_PASSWORD`, `ANDROID_KEY_ALIAS`, `SPOTIFY_CLIENT_ID`, `SPOTIFY_REDIRECT_URL`, `FIREBASE_APP_ID`, `FIREBASE_SERVICE_ACCOUNT`.

> **Atenção:** o `build.gradle.kts` assina o release com a chave de **debug** e não lê `key.properties`; o passo de keystore do CD, hoje, não tem efeito (R-02).

### Commits e release

Conventional Commits (`feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `security`, `style`, `perf`), validados pelo CI e pelo hook `.githooks/commit-msg` (`git config core.hooksPath .githooks`). Processo de release e formato do `CHANGELOG.md` (Keep a Changelog + SemVer) estão no próprio `CHANGELOG.md`; hoje tudo está em "[Não lançado]".

### Convenções

- Cabeçalho de copyright/watermark em todo arquivo `.dart` (`lib/_copyright.dart`, `.copyright`): `© 2026 Davi Borges`, com token `@wm:AFA32A23171530AD`.
- Falhas e eventos de navegação como `sealed class` + `switch` exaustivo.
- Comentários explicam o *porquê* (por exemplo, política de cache e de silêncio em analytics).
- Mensagens de commit: Conventional Commits.
