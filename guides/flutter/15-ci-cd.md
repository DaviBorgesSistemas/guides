# CI/CD para Flutter – Guia de Referência

## Índice

- [1. O que é CI/CD?](#1-o-que-é-cicd)
- [2. Conceitos fundamentais](#2-conceitos-fundamentais)
  - [Mini-projeto: Cache de pub e Gradle](#mini-projeto-cache-de-pub-e-gradle)
- [3. Pipeline mínimo recomendado](#3-pipeline-mínimo-recomendado)
- [4. GitHub Actions – passo a passo](#4-github-actions--passo-a-passo)
  - [4.1 CI básico (lint, análise e testes)](#41-ci-básico-lint-análise-e-testes)
  - [Mini-projeto: CI de PR com cobertura](#mini-projeto-ci-de-pr-com-cobertura)
  - [4.2 Build Android debug](#42-build-android-debug)
  - [Mini-projeto: Matriz de builds](#mini-projeto-matriz-de-builds)
  - [4.3 Build Android release assinado](#43-build-android-release-assinado)
  - [Mini-projeto: AAB assinado com secrets](#mini-projeto-aab-assinado-com-secrets)
  - [4.4 Build iOS](#44-build-ios)
  - [Mini-projeto: Deploy no Firebase App Distribution](#mini-projeto-deploy-no-firebase-app-distribution)
- [5. GitLab CI – passo a passo](#5-gitlab-ci--passo-a-passo)
  - [5.1 CI básico](#51-ci-básico)
  - [5.2 Build Android debug](#52-build-android-debug)
  - [5.3 Build Android release assinado](#53-build-android-release-assinado)
- [6. Versionamento](#6-versionamento)
  - [Mini-projeto: Versão automática por tag](#mini-projeto-versão-automática-por-tag)
- [7. Assinatura mobile](#7-assinatura-mobile)
- [8. Estratégia de evolução](#8-estratégia-de-evolução)
- [9. Boas práticas](#9-boas-práticas)
- [10. Projeto: Pipeline completo: PR checks, release por tag, deploy interno e notificação](#10-projeto-pipeline-completo-pr-checks-release-por-tag-deploy-interno-e-notificação)

---

## 1. O que é CI/CD?

### CI – Integração Contínua

Integração Contínua é a prática de integrar código frequentemente ao repositório principal, validando cada alteração automaticamente. Em um projeto Flutter, o pipeline de CI normalmente executa:

1. Checkout do código
2. Instalação do Flutter SDK
3. Cache de dependências
4. `flutter pub get`
5. Verificação de formatação (`dart format`)
6. Análise estática (`flutter analyze`)
7. Testes unitários (`flutter test`)
8. (Opcional) Relatório de cobertura
9. (Opcional) Build de validação

**Objetivos:** detectar erros cedo, impedir código quebrado na branch principal, padronizar o ambiente e automatizar validações.

### CD – Entrega e Implantação Contínua

| Modalidade | Descrição |
|---|---|
| **Continuous Delivery** | Build gerado automaticamente; publicação pode ser manual. |
| **Continuous Deployment** | Build gerado e publicado automaticamente (Play Store, TestFlight, etc.). |

### Por que CI/CD é crítico no Flutter?

Flutter depende de versão específica do SDK, JDK, Gradle, CocoaPods e Xcode. Sem automação, builds variam por ambiente e o processo de release se torna manual e propenso a erros.

---

## 2. Conceitos fundamentais

### Triggers – quando o pipeline roda

| Evento | O que executar |
|---|---|
| Pull Request / Merge Request | Lint + Testes |
| Push na branch principal | Lint + Testes + Build |
| Tag (`v1.0.0`) | Build + Deploy |
| Schedule / Manual | Conforme necessidade |

### Stages, Jobs e Pipeline

- **Stage:** fase do pipeline (ex: `test`, `build`, `deploy`).
- **Job:** tarefa executável dentro de um stage.
- **Pipeline:** conjunto organizado de stages executados em sequência.

### Cache vs Artifacts

| Conceito | Finalidade | Exemplos |
|---|---|---|
| **Cache** | Acelera builds reutilizando arquivos entre execuções | `.pub-cache`, `.gradle`, `Pods` |
| **Artifacts** | Arquivos gerados pelo build, disponíveis para download ou stages seguintes | `.apk`, `.aab`, `.ipa`, relatórios de teste |

### Secrets

Nunca commitar no repositório: keystore Android, senhas, certificados iOS, chaves de API.

Armazene em:
- **GitHub:** Settings → Secrets and variables → Actions
- **GitLab:** Settings → CI/CD → Variables

### Mini-projeto: Cache de pub e Gradle

**Objetivo:** reduzir o tempo de PR cacheando `~/.pub-cache` e o Gradle, e provar o ganho no log.

Arquivo: `.github/workflows/ci-cache.yml`

```yaml
name: CI com cache
on: pull_request

env:
  FLUTTER_VERSION: "3.35.0"

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "17"
          cache: gradle            # cacheia ~/.gradle (chave: hash dos *.gradle*)

      - uses: subosito/flutter-action@v2
        with:
          flutter-version: ${{ env.FLUTTER_VERSION }}
          cache: true              # cacheia o SDK do Flutter

      - name: Cache pub
        id: pub-cache
        uses: actions/cache@v4
        with:
          path: ~/.pub-cache
          key: pub-${{ runner.os }}-${{ hashFiles('**/pubspec.lock') }}
          restore-keys: pub-${{ runner.os }}-

      - run: flutter pub get
      - run: flutter test
      - run: echo "pub cache hit=${{ steps.pub-cache.outputs.cache-hit }}"
```

**Como rodar/verificar:** abra um PR, deixe rodar, faça um novo push sem alterar o `pubspec.lock` e compare as durações.

**O que observar:** na 2ª execução o passo "Cache pub" mostra `Cache restored` e `cache-hit=true`; `flutter pub get` cai de dezenas de segundos para ~2 s. Alterar o `pubspec.lock` muda a chave e invalida o cache (cai no `restore-keys`, que reaproveita parte).

---

## 3. Pipeline mínimo recomendado

Checklist para qualquer projeto Flutter:

- [ ] Fixar versão do Flutter SDK
- [ ] `flutter pub get`
- [ ] `dart format --set-exit-if-changed .`
- [ ] `flutter analyze`
- [ ] `flutter test`
- [ ] Build Android (debug em PRs, release em tags)
- [ ] Build iOS (release em tags, requer macOS)

---

## 4. GitHub Actions – passo a passo

### 4.1 CI básico (lint, análise e testes)

Arquivo: `.github/workflows/ci.yml`

```yaml
name: CI

on:
  pull_request:
  push:
    branches: ["main"]

jobs:
  flutter-ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-java@v4
        with:
          distribution: "temurin"
          java-version: "17"

      - uses: subosito/flutter-action@v2
        with:
          flutter-version: "3.35.0"
          cache: true

      - run: flutter pub get
      - run: dart format --set-exit-if-changed .
      - run: flutter analyze
      - run: flutter test
```

### Mini-projeto: CI de PR com cobertura

**Objetivo:** workflow de PR que cancela execuções antigas do mesmo PR, roda analyze + testes com cobertura e publica o relatório.

Arquivo: `.github/workflows/pr.yml`

```yaml
name: PR
on:
  pull_request:
    paths-ignore: ["**.md", "docs/**"]

permissions:
  contents: read

concurrency:
  group: pr-${{ github.event.pull_request.number }}
  cancel-in-progress: true         # novo push cancela a execução anterior

jobs:
  checks:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
      - uses: subosito/flutter-action@v2
        with:
          flutter-version: "3.35.0"
          cache: true

      - run: flutter pub get
      - run: dart format --output=none --set-exit-if-changed .
      - run: flutter analyze --fatal-infos
      - run: flutter test --coverage --reporter=github

      - name: Resumo de cobertura
        run: |
          sudo apt-get install -y lcov >/dev/null
          lcov --summary coverage/lcov.info | tee -a "$GITHUB_STEP_SUMMARY"

      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: coverage
          path: coverage/lcov.info
```

**Como rodar/verificar:** crie um PR com um arquivo mal formatado; o job deve falhar em `dart format`. Em seguida corrija e dê push duas vezes seguidas.

**O que observar:** a execução antiga aparece como *Cancelled*; o resumo de cobertura aparece na aba *Summary*; PRs só de `.md` não disparam o workflow. Marque o job `checks` como *required* na proteção de branch.

---

### 4.2 Build Android debug

Adicione ao mesmo arquivo como um job separado, dependente do CI:

```yaml
  build-android-debug:
    runs-on: ubuntu-latest
    needs: flutter-ci
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-java@v4
        with:
          distribution: "temurin"
          java-version: "17"

      - uses: subosito/flutter-action@v2
        with:
          flutter-version: "3.35.0"
          cache: true

      - run: flutter pub get
      - run: flutter build apk --debug

      - uses: actions/upload-artifact@v4
        with:
          name: app-debug-apk
          path: build/app/outputs/flutter-apk/app-debug.apk
```

### Mini-projeto: Matriz de builds

**Objetivo:** testar em duas versões do Flutter e em Linux/macOS/Windows com uma única definição.

Arquivo: `.github/workflows/matrix.yml`

```yaml
name: Matriz
on:
  pull_request:
  workflow_dispatch:

jobs:
  test:
    name: test (${{ matrix.os }}, flutter ${{ matrix.flutter }})
    runs-on: ${{ matrix.os }}
    strategy:
      fail-fast: false             # um combo quebrado não cancela os demais
      matrix:
        os: [ubuntu-latest, macos-latest, windows-latest]
        flutter: ["3.32.x", "3.35.x"]
        exclude:
          - os: windows-latest
            flutter: "3.32.x"      # exemplo de combinação ignorada
    steps:
      - uses: actions/checkout@v4
      - uses: subosito/flutter-action@v2
        with:
          flutter-version: ${{ matrix.flutter }}
          channel: stable
          cache: true
      - run: flutter pub get
      - run: flutter test
```

**Como rodar/verificar:** *Actions → Matriz → Run workflow*.

**O que observar:** 5 jobs paralelos (3x2 menos 1 excluído); com `fail-fast: false` você vê todos os resultados de uma vez. Cada combinação custa minutos de runner (macOS custa ~10x o Linux): use matriz ampla só em `main`/agendado e uma combinação em PR.

---

### 4.3 Build Android release assinado

Secrets necessários no repositório:
- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_PASSWORD`
- `ANDROID_KEY_ALIAS`

```yaml
  build-android-release:
    runs-on: ubuntu-latest
    needs: flutter-ci
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-java@v4
        with:
          distribution: "temurin"
          java-version: "17"

      - uses: subosito/flutter-action@v2
        with:
          flutter-version: "3.35.0"
          cache: true

      - name: Decode keystore
        run: |
          echo "${{ secrets.ANDROID_KEYSTORE_BASE64 }}" | base64 --decode > android/app/release.jks

      - name: Create key.properties
        run: |
          cat > android/key.properties <<EOF
          storePassword=${{ secrets.ANDROID_KEYSTORE_PASSWORD }}
          keyPassword=${{ secrets.ANDROID_KEY_PASSWORD }}
          keyAlias=${{ secrets.ANDROID_KEY_ALIAS }}
          storeFile=app/release.jks
          EOF

      - run: flutter pub get
      - run: flutter build appbundle --release

      - uses: actions/upload-artifact@v4
        with:
          name: app-release-aab
          path: build/app/outputs/bundle/release/app-release.aab
```

### Mini-projeto: AAB assinado com secrets

**Objetivo:** gerar um `.aab` assinado em CI sem nunca commitar o keystore, com `versionCode` vindo do número do run.

Passo 1 - gerar o keystore e o secret (local):

```bash
keytool -genkey -v -keystore release.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
base64 -w 0 release.jks   # copie a saída para o secret ANDROID_KEYSTORE_BASE64
```

Passo 2 - `android/app/build.gradle.kts` lê `key.properties` (ausente em PRs, então cai em debug):

```kotlin
import java.util.Properties

val keyProps = Properties().apply {
    val f = rootProject.file("key.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}

android {
    signingConfigs {
        create("release") {
            if (keyProps.isNotEmpty()) {
                keyAlias = keyProps["keyAlias"] as String
                keyPassword = keyProps["keyPassword"] as String
                storeFile = file(keyProps["storeFile"] as String)
                storePassword = keyProps["storePassword"] as String
            }
        }
    }
    buildTypes {
        release {
            signingConfig = if (keyProps.isNotEmpty()) signingConfigs.getByName("release")
                            else signingConfigs.getByName("debug")
        }
    }
}
```

Passo 3 - workflow `.github/workflows/aab.yml` (secrets conforme a seção 4.3):

```yaml
name: AAB assinado
on:
  workflow_dispatch:
  push:
    tags: ["v*"]

jobs:
  aab:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { distribution: temurin, java-version: "17", cache: gradle }
      - uses: subosito/flutter-action@v2
        with: { flutter-version: "3.35.0", cache: true }

      - name: Keystore e key.properties
        env:
          KS: ${{ secrets.ANDROID_KEYSTORE_BASE64 }}
        run: |
          echo "$KS" | base64 --decode > android/app/release.jks
          printf 'storePassword=%s\nkeyPassword=%s\nkeyAlias=%s\nstoreFile=release.jks\n' \
            "${{ secrets.ANDROID_KEYSTORE_PASSWORD }}" "${{ secrets.ANDROID_KEY_PASSWORD }}" \
            "${{ secrets.ANDROID_KEY_ALIAS }}" > android/key.properties

      - run: flutter pub get
      - run: flutter build appbundle --release --build-number=${{ github.run_number }}

      - name: Verificar assinatura
        run: jarsigner -verify -verbose build/app/outputs/bundle/release/app-release.aab | tail -n 3

      - name: Limpar segredos
        if: always()
        run: rm -f android/app/release.jks android/key.properties

      - uses: actions/upload-artifact@v4
        with:
          name: app-release-aab
          path: build/app/outputs/bundle/release/app-release.aab
```

**Como rodar/verificar:** *Run workflow* manualmente ou `git tag v1.0.0 && git push --tags`.

**O que observar:** `jarsigner` imprime `jar verified.`; o `storeFile` é relativo a `android/app`; os valores de secrets aparecem mascarados (`***`) no log. Se a verificação falhar, alias/senha estão trocados.

---

### 4.4 Build iOS

Requer runner `macos-latest`. Sem assinatura (`--no-codesign`) para validação em CI:

```yaml
  build-ios:
    runs-on: macos-latest
    needs: flutter-ci
    steps:
      - uses: actions/checkout@v4

      - uses: subosito/flutter-action@v2
        with:
          flutter-version: "3.35.0"

      - run: flutter pub get
      - run: flutter build ios --release --no-codesign
```

### Mini-projeto: Deploy no Firebase App Distribution

**Objetivo:** distribuir o APK de cada merge na `main` para um grupo de testadores.

Pré-requisitos: projeto Firebase com o app Android registrado, grupo `testers` criado em *App Distribution*, e uma service account com o papel *Firebase App Distribution Admin*.

Secrets: `FIREBASE_APP_ID` (formato `1:123:android:abc`), `FIREBASE_SERVICE_ACCOUNT` (JSON completo da chave).

Arquivo: `.github/workflows/distribute.yml`

```yaml
name: Distribuir
on:
  push:
    branches: ["main"]

jobs:
  distribute:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { distribution: temurin, java-version: "17", cache: gradle }
      - uses: subosito/flutter-action@v2
        with: { flutter-version: "3.35.0", cache: true }

      - run: flutter pub get
      - run: flutter build apk --release --build-number=${{ github.run_number }}

      - uses: wzieba/Firebase-Distribution-Github-Action@v1
        with:
          appId: ${{ secrets.FIREBASE_APP_ID }}
          serviceCredentialsFileContent: ${{ secrets.FIREBASE_SERVICE_ACCOUNT }}
          groups: testers
          file: build/app/outputs/flutter-apk/app-release.apk
          releaseNotes: |
            Commit: ${{ github.sha }}
            ${{ github.event.head_commit.message }}
```

**Como rodar/verificar:** faça merge de qualquer PR na `main`.

**O que observar:** o release aparece no console Firebase em *App Distribution* e os testadores recebem e-mail; as notas trazem o commit. Sem `key.properties` o build cai no signing de debug, aceitável para distribuição interna.

---

## 5. GitLab CI – passo a passo

Arquivo: `.gitlab-ci.yml`

### 5.1 CI básico

```yaml
stages:
  - quality
  - test

variables:
  FLUTTER_VERSION: "3.35.0"

quality:
  stage: quality
  image: ghcr.io/cirruslabs/flutter:${FLUTTER_VERSION}
  script:
    - flutter pub get
    - dart format --set-exit-if-changed .
    - flutter analyze

test:
  stage: test
  image: ghcr.io/cirruslabs/flutter:${FLUTTER_VERSION}
  script:
    - flutter pub get
    - flutter test
```

### 5.2 Build Android debug

```yaml
build_android_debug:
  stage: build
  image: ghcr.io/cirruslabs/flutter:${FLUTTER_VERSION}
  script:
    - flutter pub get
    - flutter build apk --debug
  artifacts:
    paths:
      - build/app/outputs/flutter-apk/app-debug.apk
```

### 5.3 Build Android release assinado

Variáveis necessárias no GitLab (Settings → CI/CD → Variables):
- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_PASSWORD`
- `ANDROID_KEY_ALIAS`

```yaml
build_android_release:
  stage: build
  image: ghcr.io/cirruslabs/flutter:${FLUTTER_VERSION}
  script:
    - echo "$ANDROID_KEYSTORE_BASE64" | base64 -d > android/app/release.jks
    - |
      cat > android/key.properties <<EOF
      storePassword=$ANDROID_KEYSTORE_PASSWORD
      keyPassword=$ANDROID_KEY_PASSWORD
      keyAlias=$ANDROID_KEY_ALIAS
      storeFile=app/release.jks
      EOF
    - flutter pub get
    - flutter build appbundle --release
  artifacts:
    paths:
      - build/app/outputs/bundle/release/app-release.aab
```

---

## 6. Versionamento

Flutter usa o campo `version` no `pubspec.yaml`:

```yaml
version: 1.4.2+103
```

- `1.4.2` → `versionName` (exibido na loja)
- `103` → `versionCode` (inteiro incremental para Android / `CFBundleVersion` para iOS)

| Estratégia | Descrição |
|---|---|
| Manual | Desenvolvedor atualiza antes de cada release |
| Por tag | Pipeline lê a tag git e aplica como versão |
| Build number automático | `versionCode` incrementado pelo número do build no CI |

### Mini-projeto: Versão automática por tag

**Objetivo:** a tag `v1.4.2` define o `versionName`; o número do run define o `versionCode`, sem editar o `pubspec.yaml`.

Arquivo: `scripts/version.sh`

```bash
#!/usr/bin/env bash
set -euo pipefail

TAG="${1:?uso: version.sh <tag> <build-number>}"
BUILD="${2:?informe o build number}"

if [[ ! "$TAG" =~ ^v([0-9]+\.[0-9]+\.[0-9]+)$ ]]; then
  echo "tag inválida: $TAG (esperado vX.Y.Z)" >&2
  exit 1
fi
NAME="${BASH_REMATCH[1]}"

echo "--build-name=$NAME --build-number=$BUILD"
```

Uso no workflow:

```yaml
      - run: flutter build appbundle --release $(bash scripts/version.sh "${{ github.ref_name }}" "${{ github.run_number }}")
```

**Como rodar/verificar:** localmente, `bash scripts/version.sh v1.4.2 103` imprime `--build-name=1.4.2 --build-number=103`; com `v1.4` sai com erro 1.

**O que observar:** os flags `--build-name/--build-number` sobrescrevem o `version:` do `pubspec.yaml` só no build. Use `github.run_number` (monotônico) e nunca reutilize um `versionCode`: a Play Store rejeita.

---

## 7. Assinatura mobile

### Android

Arquivos necessários: `.jks` (keystore), alias e senhas.

**Recomendação:** converter o keystore para Base64 e armazenar como secret:

```bash
base64 -w 0 release.jks > release.jks.b64
```

### iOS

Arquivos necessários: certificado de distribuição, provisioning profile e conta Apple Developer.

**Recomendação:** usar [Fastlane Match](https://docs.fastlane.tools/actions/match/) para gerenciar certificados e profiles de forma centralizada e segura.

---

## 8. Estratégia de evolução

Ordem ideal de adoção:

1. CI básico (formato, análise, testes) bloqueando merge
2. Build debug automático em PRs
3. Build release assinado na branch principal
4. Deploy interno automático (Firebase App Distribution / TestFlight)
5. Deploy para produção por tag + aprovação manual

### Estrutura final de pipeline

```
CI (PR / push)
├── format
├── analyze
└── test

Build (merge na main)
├── build android debug
├── build android release
└── build ios

Deploy (tag v*)
├── publish android (Play Store)
└── publish ios (App Store / TestFlight)
```

---

## 9. Boas práticas

- **Fixe a versão do Flutter** para garantir reprodutibilidade entre builds.
- **Separe o pipeline de PR do pipeline de release:** PRs rodam apenas lint e testes; releases geram e publicam builds.
- **Use artifacts** para preservar e compartilhar os binários gerados entre jobs.
- **Nunca commite secrets** no repositório; use variáveis de ambiente do CI.
- **Use Fastlane** para automatizar o deploy nas lojas (especialmente iOS).
- **Crie pipelines por tag** para controlar exatamente o que vai para produção.
- **Ative proteção de branch** para bloquear merges quando o CI falha.

---

## 10. Projeto: Pipeline completo: PR checks, release por tag, deploy interno e notificação

**Objetivo:** juntar o que foi visto em workflows que reutilizam um *composite action*: PR checks, build de release por tag, distribuição interna e aviso no Slack.

Estrutura:

```
.github/
├── actions/setup-flutter/action.yml
└── workflows/
    ├── pr.yml
    └── release.yml
scripts/version.sh        # do mini-projeto "Versão automática por tag"
```

### 10.1 Composite action reutilizável

Arquivo: `.github/actions/setup-flutter/action.yml`

```yaml
name: Setup Flutter
description: Java, Flutter, cache de pub e pub get
runs:
  using: composite
  steps:
    - uses: actions/setup-java@v4
      with:
        distribution: temurin
        java-version: "17"
        cache: gradle
    - uses: subosito/flutter-action@v2
      with:
        flutter-version: "3.35.0"
        cache: true
    - uses: actions/cache@v4
      with:
        path: ~/.pub-cache
        key: pub-${{ runner.os }}-${{ hashFiles('**/pubspec.lock') }}
    - run: flutter pub get
      shell: bash
```

### 10.2 PR checks

Arquivo: `.github/workflows/pr.yml` (versão enxuta; a versão com cobertura está no mini-projeto da seção 4.1)

```yaml
name: PR
on: pull_request
permissions: { contents: read }
concurrency:
  group: pr-${{ github.event.pull_request.number }}
  cancel-in-progress: true

jobs:
  checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: ./.github/actions/setup-flutter
      - run: dart format --output=none --set-exit-if-changed .
      - run: flutter analyze --fatal-infos
      - run: flutter test
```

### 10.3 Release por tag

Arquivo: `.github/workflows/release.yml`

```yaml
name: Release
on:
  push:
    tags: ["v*"]

permissions:
  contents: write          # criar GitHub Release

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: ./.github/actions/setup-flutter
      - run: flutter analyze && flutter test

  build:
    needs: verify
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: ./.github/actions/setup-flutter

      - name: Keystore
        run: |
          echo "${{ secrets.ANDROID_KEYSTORE_BASE64 }}" | base64 --decode > android/app/release.jks
          printf 'storePassword=%s\nkeyPassword=%s\nkeyAlias=%s\nstoreFile=release.jks\n' \
            "${{ secrets.ANDROID_KEYSTORE_PASSWORD }}" "${{ secrets.ANDROID_KEY_PASSWORD }}" \
            "${{ secrets.ANDROID_KEY_ALIAS }}" > android/key.properties

      - name: Build AAB e APK
        run: |
          V=$(bash scripts/version.sh "${{ github.ref_name }}" "${{ github.run_number }}")
          flutter build appbundle --release $V --obfuscate --split-debug-info=build/symbols
          flutter build apk --release $V --obfuscate --split-debug-info=build/symbols

      - uses: actions/upload-artifact@v4
        with:
          name: release
          path: |
            build/app/outputs/bundle/release/app-release.aab
            build/app/outputs/flutter-apk/app-release.apk
            build/symbols

  deploy-interno:
    needs: build
    runs-on: ubuntu-latest
    environment: internal            # permite aprovadores e secrets por ambiente
    steps:
      - uses: actions/download-artifact@v4
        with: { name: release, path: out }
      - uses: wzieba/Firebase-Distribution-Github-Action@v1
        with:
          appId: ${{ secrets.FIREBASE_APP_ID }}
          serviceCredentialsFileContent: ${{ secrets.FIREBASE_SERVICE_ACCOUNT }}
          groups: testers
          file: out/app/outputs/flutter-apk/app-release.apk
          releaseNotes: "Release ${{ github.ref_name }}"
      - uses: softprops/action-gh-release@v2
        with:
          generate_release_notes: true
          files: out/app/outputs/bundle/release/app-release.aab

  notificar:
    needs: [verify, build, deploy-interno]
    if: always()                     # avisa também em falha
    runs-on: ubuntu-latest
    steps:
      - name: Slack
        env:
          WEBHOOK: ${{ secrets.SLACK_WEBHOOK_URL }}
          RESULT: ${{ needs.deploy-interno.result == 'success' && 'sucesso' || 'FALHA' }}
        run: |
          curl -sS -X POST -H 'Content-type: application/json' "$WEBHOOK" \
            --data "{\"text\":\"Release ${{ github.ref_name }}: $RESULT - ${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}\"}"
```

### 10.4 Como rodar e verificar

1. Cadastre os secrets: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_PASSWORD`, `ANDROID_KEY_ALIAS`, `FIREBASE_APP_ID`, `FIREBASE_SERVICE_ACCOUNT`, `SLACK_WEBHOOK_URL`.
2. Crie o *environment* `internal` em *Settings → Environments* (opcional: adicione revisores obrigatórios).
3. Abra um PR: apenas o workflow `PR` deve rodar.
4. Após o merge: `git tag v1.0.0 && git push origin v1.0.0`.

**O que observar:**

- O grafo do run mostra `verify → build → deploy-interno → notificar`; se `verify` falha, nada é buildado.
- Com revisores no environment, o deploy fica em *Waiting* até a aprovação.
- A mensagem do Slack chega mesmo quando um job falha (`if: always()`).
- Guarde o artifact `build/symbols`: sem ele os stack traces ofuscados não são legíveis (ver capítulo de segurança, ofuscação).
