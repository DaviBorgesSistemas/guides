# Beatspan — Débitos e riscos verificados

> Achados confirmados lendo o código e o histórico git de `C:\Projetos\mine\Beatspan` (branch `master`, igual a `origin/master` em `a7ea1ed`, que só acrescenta `assets/Beatspan.fig`). Cada item traz a evidência e a correção sugerida. **Nenhum valor secreto é reproduzido aqui.**
>
> Severidade: **Crítico** (agir antes de qualquer outra coisa) · **Alto** (bloqueia publicar) · **Médio** · **Baixo**.
> Os documentos `docs/1-ARCHITECTURAL_REVIEW.md` a `5-IMPROVEMENT_ROADMAP.md`, citados no README, foram removidos do repositório (commit `991e1a9`); estes IDs `R-xx` são novos e **não** correspondem aos antigos `ARQ-`/`SEC-`/`DEBT-`.

| ID | Sev. | Resumo |
|---|---|---|
| R-01 | Crítico | Credenciais versionadas e já enviadas ao GitHub |
| R-02 | Alto | Release assinado com a chave de debug; CD não usa a keystore |
| R-03 | Alto | Formulário de contato bloqueado pelas regras do Firestore |
| R-04 | Médio | Prévia Free depende do `preview_url` do Spotify |
| R-05 | Médio | Número da carta depende da ordem da playlist, sem proteção |
| R-06 | Médio | Catálogo inteiro legível por qualquer pessoa, sem App Check |
| R-07 | Médio | Gerador de QR de teste não funciona com o app |
| R-08 | Médio | FAQ e nomes herdados do Hitster |
| R-09 | Baixo | Escopos do Spotify maiores que o uso |
| R-10 | Baixo | Referências a documentos removidos (resta `firestore.rules`) |
| R-11 | Baixo | Estado "plano nulo" no jogo termina em silêncio |
| R-12 | Baixo | Estado de lançamento inconsistente entre documentos |
| R-13 | Baixo | Metadados do catálogo inconsistentes |
| R-14 | Baixo | Pastas de exceção duplicadas |
| R-15 | Médio | Abrir Configurações sobrescreve "Vire o telefone" |
| R-16 | Baixo | Textos errados em "Vire o telefone" |
| R-17 | Médio | Contato quase inacessível e com campo do Hitster |
| R-18 | Médio | Player de prévia revela a resposta |
| R-19 | Baixo | Tela sem internet em pt-PT e checagem só na Home |

---

## R-01 — Credenciais versionadas e já no GitHub (Crítico)

**Evidência.** O commit `2496539` (2026-09-20, mensagem "apk") adicionou ao git, mesmo com o `.gitignore` listando-os:

| Arquivo | O que contém |
|---|---|
| `scripts/beatspan-firebase-adminsdk-fbsvc-*.json` | chave de **service account** do Firebase Admin SDK (acesso de escrita ao Firestore, ignorando as regras) |
| `.env` | credenciais do Spotify, incluindo, em linhas comentadas, o **client secret** |
| `.cache` | token OAuth do `spotipy` (access/refresh) |
| `env.json` | Client ID e Redirect URI do Spotify (menos sensível, mas não deveria ir) |

`git ls-files` os lista e `master` está igual a `origin/master`: já foram enviados. O `.gitignore` não remove arquivos que já estão rastreados. O CI roda `gitleaks`, mas só olha commits do PR/push **(não verificado se alertou)**.

**Correção, nesta ordem:**
1. **Revogar:** no console do Google Cloud/Firebase, excluir a chave da service account e gerar outra; no Spotify Dashboard, **regenerar o client secret**; revogar o token em "apps com acesso" na conta Spotify.
2. `git rm --cached .env .cache env.json scripts/beatspan-firebase-adminsdk-*.json` e commit.
3. Reescrever o histórico (`git filter-repo --path ... --invert-paths`) e `force push`, avisando quem tem clone — **ou** considerar o histórico comprometido (a revogação do passo 1 é o que realmente protege).
4. Guardar a chave de Admin fora da árvore do projeto e passá-la por `--service-account <caminho>`.
5. Remover o secret em texto claro dos comentários do `.env`.

**O repositório `DaviBorgesSistemas/Beatspan` é público** (conferido com `gh repo view` em 2026-12-07). Qualquer pessoa pode ter copiado esses arquivos: o passo 1 é urgente.

## R-02 — Release assinado com a chave de debug (Alto)

**Evidência.** `android/app/build.gradle.kts`, bloco `release`: `signingConfig = signingConfigs.getByName("debug")` com `TODO: Add your own signing config`. O arquivo não referencia `key.properties` nem `storeFile`. O `cd.yml` restaura `upload-keystore.jks` e `key.properties`, mas nada os consome; o APK publicado no App Distribution sai assinado com a chave de debug.

Agravantes:
- O `cd.yml` roda `flutter build apk --release` **sem** `--obfuscate --split-debug-info`, ao contrário de `rps build:apk`; stack traces do Crashlytics diferem entre build local e CI.
- Chave de debug muda por máquina: não serve para Play Store nem para registrar SHA-1 de release (ver `docs/GERAR_SHA1.md`, que só trata do debug).

**Correção.** Ler `key.properties` no `build.gradle.kts` (bloco `signingConfigs.release`), usar essa config no `release` e confirmar com `apksigner verify --print-certs` no APK do CD. Alinhar flags de ofuscação e guardar `build/symbols`.

## R-03 — Contato bloqueado pelas regras (Alto)

**Evidência.** `ContactFirestoreDataSource` faz `collection('contact_messages').add(...)`. `firestore.rules` só libera `musicas` (leitura) e termina com `match /{document=**} { allow read, write: if false; }`. Resultado esperado: `permission-denied`, que o app traduz em `ContactEnvioException` (mensagem de falha ao usuário).

**Ressalva.** As regras **publicadas** no console podem diferir das versionadas **(não verificado)**; confirme com um envio real.

**Correção.** Adicionar regra restrita, por exemplo `allow create` em `contact_messages` com validação de campos, tamanho máximo e `created_at == request.time`, sem `read`/`update`/`delete`. Considerar App Check (R-06).

## R-04 — Prévia Free depende do `preview_url` do Spotify (Médio)

O plano Free e o modo "Pré-escuta" usam `preview_url` de `GET /v1/tracks/{id}`; sem ele, o fallback é o iTunes.

- **Conhecimento externo, validar:** o Spotify anunciou em novembro de 2024 restrições a vários endpoints/campos da Web API para apps novos, incluindo `preview_url`. Se isso vale para este app, **todo** acesso Free passa pelo fallback iTunes. O evento `itunes_fallback_used` permite medir a proporção real; ele depende do opt-in de analytics.
- O fallback busca `nome + artista` com `limit=1` e `country=BR`, **sem verificar** que o resultado é a mesma faixa. Em catálogo gospel brasileiro, com muitos regravadores, pode tocar outro intérprete ou outra versão sem aviso.
- Não há teste automatizado que valide as 409 faixas contra a prévia.

**Correção.** Medir a taxa de fallback; comparar `trackName`/`artistName` do iTunes com os do Spotify antes de aceitar; rodar um script de checagem sobre `prensa_bulk.txt` que informe quais cartas ficam sem prévia.

## R-05 — Número da carta depende da ordem da playlist (Médio)

Ver [PIPELINE-CARTAS.md](PIPELINE-CARTAS.md#1-a-invariante-que-tudo-sustenta). Reordenar ou remover faixa da playlist, ou rodar o import com `--start` diferente de 1, desloca códigos e invalida cartas impressas sem nenhum erro visível. A Prensa também não consulta o Firestore, então imprime códigos inexistentes sem aviso.

**Correção.** Guardar no Firestore (campo extra, p.ex. `ano`, `titulo`, `artista`) e/ou exportar um snapshot versionado `codigo → spotify_id`; o import deve falhar se um código existente passar a apontar para outro `spotify_id`. A Prensa pode validar o lote contra esse snapshot.

## R-06 — Catálogo legível por qualquer pessoa (Médio)

`allow read: if true` em `musicas/{codigo}` inclui `list`: qualquer cliente pode listar os 409 documentos e obter o mapa completo código → faixa. Não há **App Check** (`pubspec.yaml` não o inclui), então também não há barreira contra uso abusivo da cota de leitura.

**Correção.** Separar `get` de `list` (`allow get: if true; allow list: if false;`) e adotar App Check.

## R-07 — Gerador de QR de teste não funciona (Médio)

`gerador-qr-teste.html` gera QR de um link `open.spotify.com/track/...`. `GameViewModel.extractCodigo` só aceita hosts Beatspan e consulta o Firestore pelo código; um QR do Spotify cai em "inválido". A ferramenta induz a testar o app com algo que o app rejeita.

**Correção.** Reescrever para receber um código (ou escolher o domínio) e gerar `https://<domínio>/<código>`; opcionalmente validar o código no Firestore.

## R-08 — FAQ e nomes herdados do Hitster (Médio)

- `assets/json/faq.json` (25 perguntas) é texto do jogo Hitster: "app gratuito HITSTER", "mais de 300 músicas… entre 1908 e 2021", "QUAL É A DIFERENÇA…". O catálogo do Beatspan é gospel brasileiro e as respostas não o descrevem.
- `assets/images/How-to-Play.png`, no topo da tela de regras, é uma **foto do produto Hitster** (cartas e fichas, com artistas internacionais).
- O FAQ aponta para a playlist "Hitster Original" no Spotify.
- `rules_view.dart` manda gritar "HITSTER" e diz que o catálogo tem "diversas décadas e gêneros", sem mencionar que é gospel.
- Identificadores como `ScaffoldHitster` (`presentation/share/widgets/scaffold_hitster.dart`) e referências em `rules_view.dart` e no README.
- Risco de marca e de direitos autorais ao publicar nas lojas; **decisão e avaliação jurídica ficam com o autor**.

**Correção.** Reescrever o FAQ com conteúdo próprio; renomear o widget; revisar textos de regras e README.

## R-09 — Escopos do Spotify maiores que o uso (Baixo)

`SpotifyService.scopes` inclui `playlist-read-private`, mas nenhum código do app lê playlists **(conferido em `spotify_webapi.dart`)**. O diálogo de consentimento diz que o app lê playlists "para localizar as faixas", o que não é o que acontece (a localização é por Firestore). Revisar escopos e texto; escopos a mais aumentam o que o usuário autoriza e o risco em revisão de privacidade.

## R-10 — Referências a documentos removidos (Baixo)

`docs/1-ARCHITECTURAL_REVIEW.md` a `5-IMPROVEMENT_ROADMAP.md` foram removidos em `991e1a9`. Em 2026-12-07 as referências saíram de `README.md`, `README.en.md`, `.gitignore` e do template de PR (alterações locais, sem commit). `firestore.rules` não os cita.

---

## R-11 — Plano nulo termina em silêncio (Baixo)

`GameViewModel._handleSpotifyTrack` retorna sem evento quando `getAppPlanType()` é `null`; a tela fica no scanner sem feedback. O fluxo normal evita o caso (Splash exige plano), mas dados locais limpos parcialmente ou rota direta podem causá-lo. Emitir `NavigateToError` ou levar à escolha de plano.

## R-12 — Estado de lançamento inconsistente (Baixo)

`projects/ORDEM-PROJETOS.md` diz que "Beatspan já teve sua v1 lançada"; README e `hosting/index.html` (botões de loja `disabled`) indicam pré-lançamento; o `CHANGELOG.md` tem tudo em "[Não lançado]". Definir o estado real e alinhar os três.

## R-13 — Metadados do catálogo inconsistentes (Baixo)

Lista de origem intitulada "300 Músicas" com 455 linhas; relatório com 450 linhas; playlist/Firestore com 409 faixas. As diferenças parecem vir de duplicatas e linhas não casadas **(inferido)**, mas nenhuma contagem está documentada no repositório. Registrar a contagem oficial e a regra de deduplicação.

## R-14 — Pastas de exceção duplicadas (Baixo)

`lib/domain/exception/` e `lib/domain/exceptions/` coexistem (o README já admite). Consolidar em uma.

---

## R-15 — Abrir Configurações sobrescreve "Vire o telefone" (Médio)

**Evidência.** `GameMode.initState` chama `onTap` depois do primeiro quadro, e `SettingsView` traduz isso em `_isTurnPhoneEnabled.value = value == 1`. Só de abrir a tela, o interruptor vira **ligado** no modo prévia (o padrão) e **desligado** no modo faixa completa. Ao religar, o modo volta para giroscópio. Reproduzido em 2026-12-07 com um teste de widget temporário (fora do repositório): a preferência `false` virou `true`.

**Correção.** Chamar `onTap` apenas em toque do usuário; remover o `addPostFrameCallback`. Cobrir com um teste de `SettingsView`.

## R-16 — Textos errados em "Vire o telefone" (Baixo)

- `TurnPhoneReadyView._modeBadge` mostra sempre "Pre-escuta" (sem acento), mesmo no modo faixa completa.
- Em Configurações, "Usar Contagem Regressiva" repete a descrição do giroscópio ("quando você vira o telefone").

## R-17 — Contato quase inacessível e com campo do Hitster (Médio)

- A rota `/contact` só é alcançada por links `@contact` dentro do FAQ. Não há entrada em Configurações.
- O campo obrigatório "Num. do item" pede os dígitos "próximos ao código de barras" de uma caixa que o Beatspan não tem.
- Mesmo preenchido, o envio tende a falhar (R-03).

## R-18 — Player de prévia revela a resposta (Médio)

`PlayerMusicFreeView` mostra capa, título e artista assim que a música toca; o player Premium não mostra nada. Quem opera o aparelho vê a resposta. "Vire o telefone" só adia a revelação até o aparelho ser levantado. Se a revelação for intencional, vale um botão "Revelar" (há proposta em [STITCH-PROMPTS.md](STITCH-PROMPTS.md), tela 12).

## R-19 — Tela sem internet em pt-PT e checagem só na Home (Baixo)

`NoInternetView` usa "teu dispositivo" e "Certifica-te", num app só pt-BR. `requireInternetConnection` só é chamado em "JOGAR AGORA"; quedas depois disso caem nas telas de erro do jogo.

---

## Pontos fortes confirmados

- Falhas tipadas (`sealed`) com `switch` exaustivo; sem códigos numéricos.
- Retry/timeout/rate limit explícitos e testados (`retry_test`, `spotify_webapi_test`).
- Consentimentos de privacidade e do Spotify antes de qualquer coleta/chamada; analytics opt-in; Crashlytics fora do debug.
- Cache só de sucesso no catálogo; analytics e relatório de erro que nunca derrubam o fluxo.
- CI com gitleaks, osv-scanner, formatação, análise estrita, cobertura mínima de 60 % e Conventional Commits.
- DI idempotente, que facilita testes.

## Ordem sugerida

1. R-01 (revogar e limpar) — antes de qualquer coisa.
2. R-02 e R-03 — bloqueiam um lançamento real.
3. R-05 e R-04 — protegem as cartas já impressas.
4. R-08 (inclui trocar a foto das regras), R-15, R-17, R-18.
5. R-07, R-06.
6. Baixos, junto de outras mudanças.
