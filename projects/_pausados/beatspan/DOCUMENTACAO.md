# Beatspan — Documentação consolidada

> App Flutter (Android) que acompanha um jogo de cartas de música no estilo Hitster. Cada carta física tem um QR code; o app lê o código, resolve a faixa no Firestore e toca no Spotify. O catálogo atual é de **música gospel brasileira** (409 cartas numeradas `0001`–`0409`).
>
> **Fonte desta documentação:** o código do projeto original em `C:\Projetos\mine\Beatspan` (84 commits, `master` em `a7ea1ed`, revisado em 2026-12-07), lido diretamente: `lib/`, `test/`, `scripts/`, `hosting/`, `android/`, `.github/`, `firestore.rules`, `pubspec.yaml`. Onde algo é inferência ou depende de configuração externa (console Firebase, Spotify Dashboard), está marcado como **(inferido)** ou **(não verificado)**.

Documentos desta pasta:

| Arquivo | Conteúdo |
|---|---|
| `DOCUMENTACAO.md` | Este arquivo: visão geral, funcionalidades, stack, configuração, execução. |
| [ARQUITETURA.md](ARQUITETURA.md) | Camadas, DI, fluxos de ponta a ponta, tratamento de erros, modelo de dados, integrações. |
| [PIPELINE-CARTAS.md](PIPELINE-CARTAS.md) | Como uma música vira carta: lista → playlist Spotify → Firestore → Prensa → impressão. |
| [DEBITOS-E-RISCOS.md](DEBITOS-E-RISCOS.md) | Achados verificados no código, com severidade e correção sugerida. **Leia antes de publicar.** |
| [STITCH-PROMPTS.md](STITCH-PROMPTS.md) | Design System e prompts de tela para o Google Stitch. |
| `README.md` | Espelho do README do app (atualizado a partir do original). |
| `ROADMAP_PROXIMAS_VERSOES.md` | Proposta de versões v1.1 a v1.6 (idêntica à do original em `docs/`). |
| `prensa-beatspan.html` | Ferramenta web para montar e imprimir o baralho (idêntica à do original). |
| `gerador-qr-teste.html` | Gerador de QR de teste (idêntico ao original; **desatualizado**, ver [DEBITOS-E-RISCOS.md](DEBITOS-E-RISCOS.md) item R-07). |

---

## 1. Visão geral

| Item | Valor |
|---|---|
| Aplicativo | `beatspan`, versão `1.0.0+1` (`pubspec.yaml`) |
| Plataforma | Android apenas (`applicationId br.com.dcbsys.beatspan`, `targetSdk 34`); iOS não configurado |
| Idioma | Somente pt-BR |
| Framework | Flutter, Dart SDK `^3.9.2`; CI fixa Flutter `3.35.7` |
| Backend | Firebase (projeto `beatspan`): Firestore, Hosting, Crashlytics, Analytics, App Distribution (via CI) |
| Repositório | `github.com/DaviBorgesSistemas/Beatspan` (**público**, ver R-01) |
| Estado | Pré-lançamento: distribuição por Firebase App Distribution; botões de loja na landing estão **desabilitados** (`hosting/index.html`) |

**Como o jogo funciona.** Cada carta traz no verso um QR com uma URL `https://<domínio>/<código>` (ex.: `.../0006`). Os jogadores escaneiam, ouvem a música e tentam posicionar a carta na linha do tempo adivinhando o ano; o ano vem impresso na frente da carta. **Decisão de produto:** rodadas, pontuação e linha do tempo são feitas pelos jogadores com as cartas físicas; o app só escaneia e toca. Sem multiplayer.

**Quem lê o QR fora do app** cai na landing page (Firebase Hosting, `hosting/index.html`), porque `firebase.json` reescreve qualquer caminho (`**`) para `/index.html`.

## 2. Funcionalidades (comportamento real do código)

### 2.1 Primeiro acesso

1. **Splash** animada (3,7 s) e decisão de rota: sem consentimento de privacidade → `PrivacyConsentView`; com consentimento e **sem plano salvo** → `FirstTimeView`; com plano → `HomeView`.
2. **Privacidade/LGPD:** tela com links para Política e Termos (`beatspan.web.app/privacidade` e `/termos`) e **opt-in** (padrão desligado) para Firebase Analytics. Revogável em Configurações → Privacidade.
3. **Primeira vez:** explica as regras e leva a escolher o modo de acesso ao Spotify (Premium ou Free).

### 2.2 Escolha do plano (`PlanType`)

| Plano | Como é definido | Efeito |
|---|---|---|
| `premium` | `ChangeSpotifyView` → `ConnectSpotifyPremiumViewModel.connect()`: obtém token do Spotify SDK, conecta ao App Remote; em sucesso grava plano `premium` **e** modo de jogo `fullTrack` | Toca a faixa completa no app do Spotify |
| `free` | `SpotifyFreeTransition` → botão "Continuar" grava `free` e vai para a Home | Toca prévia de 30 s |

Antes de qualquer chamada ao Spotify o app exige o **consentimento do Spotify** (`SpotifyConsentRequiredException`), apresentado em `SpotifyConsentDialog`. Sem ele, `SpotifyService` lança exceção em `connect`, `getAccessToken` e `authorizeAndConnect`.

### 2.3 Jogo

1. `HomeView` → "JOGAR AGORA": se a permissão de câmera já está concedida, abre `GameView`; senão mostra `CameraPermissionView` e só segue se concedida.
2. `GameView` abre o scanner (`mobile_scanner`). Um flag (`_isHandlingCode`) evita processar o mesmo QR duas vezes.
3. `GameViewModel.handleDetectedCode`: valida a URL, extrai o código, consulta o Firestore e decide a reprodução (detalhes em [ARQUITETURA.md](ARQUITETURA.md#3-fluxo-de-escaneamento-ponta-a-ponta)).
4. Resultado: `NavigateToPlayer` (tela de player) ou `NavigateToError` (tela de erro com título/mensagem específicos).
5. Se **"Vire o telefone"** estiver ativo, passa antes por `TurnPhoneReadyView`, que só libera o player quando o aparelho é virado para baixo (acelerômetro com `z` abaixo de `-8,5`, apoiado por sensor de proximidade com fallback de 1,5 s) ou quando a contagem regressiva termina.

O player Premium não mostra dados da faixa; o de prévia mostra capa, título e artista (R-18). Se o Premium falha por autorização, o app tenta tocar a prévia.

### 2.4 Configurações

| Seção | Opções |
|---|---|
| Modo de jogo | **Faixas completas** (Premium) ou **Pré-escuta de 30 s**; a opção de faixa completa aparece "Indisponível" sem Premium |
| Vire o telefone | Liga/desliga; modo **Giroscópio** (vira o aparelho) ou **Contagem regressiva** |
| Conta Spotify | Trocar conta / virar Premium (`ChangeSpotifyView`) |
| Geral | Como jogar (regras) e Perguntas frequentes (FAQ) |
| Privacidade | Analytics opt-in, links para Política e Termos |

### 2.5 FAQ, regras e contato

- **FAQ:** `assets/json/faq.json`, duas seções (14 + 11 perguntas). **O texto é do jogo Hitster** (cita "app HITSTER", "mais de 300 músicas… entre 1908 e 2021"); ver R-08.
- **Contato:** aberto só por links dentro do FAQ (R-17). Grava um documento na coleção `contact_messages` com `created_at` do servidor. **As regras versionadas bloqueiam essa escrita** (R-03).

### 2.6 Observabilidade

- **Crashlytics:** coleta desligada em debug (`!kDebugMode`); captura `FlutterError`, erros da plataforma e da zona (`runZonedGuarded`).
- **Analytics** (só com opt-in): `qr_scanned`, `qr_invalid`, `musica_lookup_failed`, `playback_started` (`source`: `spotify_full` ou `spotify_preview`), `playback_failed`, `itunes_fallback_used`. Todas as chamadas são silenciosas em caso de falha.

## 3. Stack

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

## 4. Identidade visual (app)

Tema escuro fixo; fundo `#08050D`. Fonte da verdade: `lib/presentation/resource/color_manager.dart`.

| Token | Hex | Uso |
|---|---|---|
| `backgroundColor` | `#08050D` | fundo de todas as telas |
| `cardBackground` | `#110B1A` | cartões |
| `gradientPurple` → `gradientPink` | `#6C2BFF` → `#FF469E` | botões primários, gradiente de marca |
| `accentPink` | `#FF1B8D` | destaque |
| `textLight` / `textMuted` | `#F8F7FC` / `#A9A2B5` | texto |
| `primary` | `#2CCBF5` | ciano |
| `spotifyGreen` | `#1DB954` | elementos Spotify |
| `errorOrange` | `#FF5A1B` | erros |

Marca: um "B" com uma cruz vazada e barras de equalizador em gradiente violeta → rosa → laranja; assinatura "MUSIC. FAITH. CONNECT." na splash. O arquivo de design é `assets/Beatspan.fig` (cerca de 20 MB, versionado; não inspecionado nesta revisão).

A landing page (`hosting/index.html`) usa a mesma base (`#08050D`, roxo `#6C2BFF`, rosa `#FF1B8D`, laranja `#FF5A1B`). A Prensa usa a variante clara/escura própria descrita em [PIPELINE-CARTAS.md](PIPELINE-CARTAS.md#4-prensa-beatspan-prensa-beatspanhtml).

## 5. Estrutura do repositório original

```
Beatspan/
├── lib/                 app (app/, data/, domain/, presentation/) — ver ARQUITETURA.md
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

## 6. Configurar e executar

Pré-requisitos: Flutter `^3.9.2`; app Spotify instalado no aparelho (necessário ao App Remote); app no Spotify Dashboard com Client ID e Redirect URI; projeto Firebase com Firestore e Hosting.

```bash
cp env.json.example env.json      # preencher SPOTIFY_CLIENT_ID e SPOTIFY_REDIRECT_URL
flutter pub get
flutter run --dart-define-from-file=env.json
```

- Sem as duas variáveis, `initAppModule` lança `StateError` descritivo ao iniciar.
- O manifest registra o esquema de retorno `spotify-sdk://auth` (`redirectSchemeName`/`redirectHostName`); `SPOTIFY_REDIRECT_URL` precisa ser compatível **(não verificado contra o Dashboard)**.
- **Impressão digital SHA-1** para registrar o app no Firebase/Spotify: `docs/GERAR_SHA1.md` (usa `keytool` no keystore de debug; o de release precisa do seu próprio).

Atalhos `rps` (`rps.yaml`): `run`, `run:release`, `build:apk:debug`, `build:apk` (release, ofuscado, símbolos em `build/symbols`), `build:appbundle`, `test`, `analyze`, `format`, `icons`, `splash`, `env`, `deps:scan`, `spotify:sync`, `spotify:sync:dry`.

### CI (`.github/workflows/ci.yml`)

Em PR e em push para `master`/`beatspan_v2`: gitleaks; checagem de Conventional Commits; `flutter analyze --fatal-infos`; `dart format --set-exit-if-changed`; `flutter test --coverage` com **gate de 60 %** de linhas; osv-scanner sobre `pubspec.lock`.

### CD (`.github/workflows/cd.yml`)

Tag `vX.Y.Z` → analyze, test, restaura keystore/`key.properties`/`env.json` de secrets, `flutter build apk --release`, publica no Firebase App Distribution (grupo `testers`) e apaga os segredos do runner. Secrets: `ANDROID_KEYSTORE_BASE64`, `ANDROID_STORE_PASSWORD`, `ANDROID_KEY_PASSWORD`, `ANDROID_KEY_ALIAS`, `SPOTIFY_CLIENT_ID`, `SPOTIFY_REDIRECT_URL`, `FIREBASE_APP_ID`, `FIREBASE_SERVICE_ACCOUNT`.

> **Atenção:** o `build.gradle.kts` assina o release com a chave de **debug** e não lê `key.properties`; o passo de keystore do CD, hoje, não tem efeito (R-02).

### Commits e release

Conventional Commits (`feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `security`, `style`, `perf`), validados pelo CI e pelo hook `.githooks/commit-msg` (`git config core.hooksPath .githooks`). Processo de release e formato do `CHANGELOG.md` (Keep a Changelog + SemVer) estão no próprio `CHANGELOG.md`; hoje tudo está em "[Não lançado]".

Verificado em 2026-12-07 com Flutter `3.35.7`, numa cópia do projeto: `flutter test` com 225 testes aprovados e `flutter analyze` sem apontamentos. Cobertura, build de APK e execução em aparelho **não** foram verificados.

## 7. Roadmap

`ROADMAP_PROXIMAS_VERSOES.md` é **proposta**, não plano aprovado (versão base `1.0.0+1`). Resumo:

| Versão | Eixo | Tema | Esforço | Risco |
|---|---|---|---|---|
| v1.1 | Conteúdo | Catálogo dinâmico e packs | Médio | Baixo |
| v1.2 | Modos de jogo | Equipes, blitz, desafio temático | Médio-Alto | Baixo-Médio |
| v1.3 | Digital | Linha do tempo em tela única (web/tablet) | Alto | Médio |
| v1.4 | Conteúdo + Social | Cartão de resultado, estatísticas, deep link de pack | Baixo-Médio | Baixo |
| v1.5 | Multiplayer | Auth anônimo, salas, turnos | Alto | Alto |
| v1.6 | Multiplayer | Sincronização, reconexão, rankings | Alto | Médio |

Pontos que o roadmap herda do estado real do código: v1.1 já é tecnicamente possível porque o catálogo é Firestore; v1.2 em diante revertem a decisão "pontuação é física"; v1.3 esbarra no fato de `spotify_sdk` não funcionar em web; v1.5 exigiria revisar `firestore.rules`, hoje `allow write: if false`.

## 8. Lacunas que continuam abertas

- Domínio oficial dos QRs: o app aceita `beatspangame.com`, `beatspan.web.app` e `beatspan.firebaseapp.com`, mas `firebase.json` só publica o domínio padrão do Firebase; se `beatspangame.com` está conectado ao Hosting **(não verificado)**.
- Regras de Firestore **publicadas** no console podem diferir das versionadas **(não verificado)**.
- Leitura de QR branco sobre fundo escuro (Prensa) em aparelhos reais **(não testado)**.
- Status real do lançamento: `projects/ORDEM-PROJETOS.md` diz que a v1 "já foi lançada"; README e landing dizem pré-lançamento.
