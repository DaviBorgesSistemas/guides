# CI/CD para Flutter – Guia de Referência

## Índice

- [1. O que é CI/CD?](#1-o-que-é-cicd)
- [2. Conceitos fundamentais](#2-conceitos-fundamentais)
- [3. Pipeline mínimo recomendado](#3-pipeline-mínimo-recomendado)
- [4. GitHub Actions – passo a passo](#4-github-actions--passo-a-passo)
  - [4.1 CI básico (lint, análise e testes)](#41-ci-básico-lint-análise-e-testes)
  - [4.2 Build Android debug](#42-build-android-debug)
  - [4.3 Build Android release assinado](#43-build-android-release-assinado)
  - [4.4 Build iOS](#44-build-ios)
- [5. GitLab CI – passo a passo](#5-gitlab-ci--passo-a-passo)
  - [5.1 CI básico](#51-ci-básico)
  - [5.2 Build Android debug](#52-build-android-debug)
  - [5.3 Build Android release assinado](#53-build-android-release-assinado)
- [6. Versionamento](#6-versionamento)
- [7. Assinatura mobile](#7-assinatura-mobile)
- [8. Estratégia de evolução](#8-estratégia-de-evolução)
- [9. Boas práticas](#9-boas-práticas)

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
          flutter-version: "3.22.3"
          cache: true

      - run: flutter pub get
      - run: dart format --set-exit-if-changed .
      - run: flutter analyze
      - run: flutter test
```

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
          flutter-version: "3.22.3"
          cache: true

      - run: flutter pub get
      - run: flutter build apk --debug

      - uses: actions/upload-artifact@v4
        with:
          name: app-debug-apk
          path: build/app/outputs/flutter-apk/app-debug.apk
```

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
          flutter-version: "3.22.3"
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
          flutter-version: "3.22.3"

      - run: flutter pub get
      - run: flutter build ios --release --no-codesign
```

---

## 5. GitLab CI – passo a passo

Arquivo: `.gitlab-ci.yml`

### 5.1 CI básico

```yaml
stages:
  - quality
  - test

variables:
  FLUTTER_VERSION: "3.22.3"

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
