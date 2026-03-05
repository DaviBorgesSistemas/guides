# Flavors no Flutter – Guia de Referência

## Índice

- [1. O que são Flavors](#1-o-que-são-flavors)
- [2. Quando usar (e quando não usar)](#2-quando-usar-e-quando-não-usar)
- [3. O que muda por flavor](#3-o-que-muda-por-flavor)
- [4. Como o Dart descobre o flavor](#4-como-o-dart-descobre-o-flavor)
- [5. Configuração Dart: app_env.dart](#5-configuração-dart-app_envdart)
- [6. Android: Product Flavors](#6-android-product-flavors)
- [7. Android: nome e ícone por flavor](#7-android-nome-e-ícone-por-flavor)
- [8. iOS: Schemes e Build Configurations](#8-ios-schemes-e-build-configurations)
- [9. iOS: nome e ícone por flavor](#9-ios-nome-e-ícone-por-flavor)
- [10. Comandos padronizados](#10-comandos-padronizados)
- [11. Firebase por flavor](#11-firebase-por-flavor)
- [12. Boas práticas](#12-boas-práticas)
- [13. Checklist](#13-checklist)

---

## 1. O que são Flavors

Flavors são variações do mesmo aplicativo Flutter geradas a partir de um único código-base, mas com **configurações diferentes** por ambiente ou contexto:

- `dev` / `hml` / `prod`
- cliente A / cliente B (white label)
- builds internos vs. builds de loja

Flavors não são um recurso nativo do Dart. Eles combinam **configurações nativas de Android e iOS** com uma forma de **informar o ambiente ao código Dart** em tempo de compilação.

> **Modelo mental:**
> - **Flavor** → identidade do app (nome, ícone, bundle ID, Firebase)
> - **`--dart-define`** → comportamento do app (URLs, flags, logs)

---

## 2. Quando usar (e quando não usar)

### Use flavors quando:

- Precisar de `applicationId` / `bundleId` diferentes por ambiente
- Quiser instalar `dev` e `prod` no mesmo dispositivo simultaneamente
- Usar Firebase separado por ambiente (projetos distintos)
- Precisar de ícones, nomes ou comportamentos nativos diferentes
- Trabalhar com CI/CD e múltiplos ambientes

### Evite flavors quando:

- A diferença é apenas uma URL controlável via variável de ambiente
- O comportamento deveria mudar via feature flag dinâmica (sem rebuild)
- Não há diferença nativa entre os builds

---

## 3. O que muda por flavor

| Camada | O que pode mudar |
|---|---|
| **Nativo (Android/iOS)** | Application ID / Bundle Identifier, nome do app, ícone, arquivos do Firebase, URL Schemes, entitlements |
| **Dart / Flutter** | Base URL de APIs, flags (logs, mocks, debug menu), chaves de integração, comportamentos específicos por ambiente |

---

## 4. Como o Dart descobre o flavor

As abordagens mais comuns são:

| Abordagem | Descrição |
|---|---|
| **`--dart-define`** (recomendado) | Passa variáveis em tempo de compilação; simples e compatível com CI/CD |
| Múltiplos `main_*.dart` | Um entry point por flavor; maior flexibilidade, mais arquivos |
| Arquivos de configuração externos | JSON ou `.env` lidos em runtime; menos seguro para segredos |

Este guia usa `--dart-define`.

---

## 5. Configuração Dart: app_env.dart

### Criar `lib/app_env.dart`

```dart
enum AppEnv { dev, hml, prod }

class EnvConfig {
  final AppEnv env;
  final String baseUrl;
  final bool enableLogs;

  const EnvConfig({
    required this.env,
    required this.baseUrl,
    required this.enableLogs,
  });
}

AppEnv _parseEnv(String raw) {
  switch (raw.toLowerCase()) {
    case 'dev':
      return AppEnv.dev;
    case 'hml':
    case 'stg':
    case 'staging':
      return AppEnv.hml;
    default:
      return AppEnv.prod;
  }
}

class Env {
  static const _flavor =
      String.fromEnvironment('FLAVOR', defaultValue: 'prod');
  static const _baseUrl =
      String.fromEnvironment('BASE_URL', defaultValue: 'https://api.seuapp.com');

  static final config = EnvConfig(
    env: _parseEnv(_flavor),
    baseUrl: _baseUrl,
    enableLogs: _flavor != 'prod',
  );
}
```

### Usar no `main.dart`

```dart
void main() {
  debugPrint('FLAVOR: ${Env.config.env}');
  debugPrint('BASE_URL: ${Env.config.baseUrl}');
  runApp(const MyApp());
}
```

### Rodar com defines

```bash
flutter run \
  --flavor dev \
  --dart-define=FLAVOR=dev \
  --dart-define=BASE_URL=https://dev-api.seuapp.com
```

---

## 6. Android: Product Flavors

Em `android/app/build.gradle`, dentro do bloco `android {}`:

```groovy
flavorDimensions "env"

productFlavors {
    dev {
        dimension "env"
        applicationIdSuffix ".dev"
        versionNameSuffix "-dev"
        resValue "string", "app_name", "SeuApp DEV"
    }
    hml {
        dimension "env"
        applicationIdSuffix ".hml"
        versionNameSuffix "-hml"
        resValue "string", "app_name", "SeuApp HML"
    }
    prod {
        dimension "env"
        resValue "string", "app_name", "SeuApp"
    }
}
```

---

## 7. Android: nome e ícone por flavor

### Nome do app

No `AndroidManifest.xml`, use a string resource definida no flavor:

```xml
<application android:label="@string/app_name" ...>
```

### Ícones por flavor

Crie as pastas de recursos por flavor e coloque os ícones correspondentes:

```
android/app/src/dev/res/mipmap-hdpi/ic_launcher.png
android/app/src/dev/res/mipmap-xhdpi/ic_launcher.png
...
android/app/src/hml/res/mipmap-*/ic_launcher.png
android/app/src/prod/res/mipmap-*/ic_launcher.png
```

O Gradle usa automaticamente os recursos da pasta do flavor ativo.

---

## 8. iOS: Schemes e Build Configurations

### 8.1 Criar Schemes

No Xcode, abra `ios/Runner.xcworkspace`:

1. Vá em **Product → Scheme → Manage Schemes**
2. Crie três schemes: `Runner-Dev`, `Runner-Hml`, `Runner-Prod`

### 8.2 Criar Build Configurations

No projeto (`Runner` → `Info` → `Configurations`), adicione:

- `Debug-Dev`, `Debug-Hml`, `Debug-Prod`
- `Release-Dev`, `Release-Hml`, `Release-Prod`

### 8.3 Criar arquivos `.xcconfig`

Em `ios/Flutter/`, crie um arquivo por configuração. Exemplo para `Debug-Dev.xcconfig`:

```
#include "Debug.xcconfig"
PRODUCT_BUNDLE_IDENTIFIER=com.suaempresa.seuapp.dev
APP_DISPLAY_NAME=SeuApp DEV
```

Repita para `Debug-Hml`, `Debug-Prod`, `Release-Dev`, `Release-Hml` e `Release-Prod`, ajustando o bundle ID e o nome.

### 8.4 Mapear Scheme → Build Configuration

Em cada scheme (Edit Scheme), associe:

| Scheme | Run / Archive |
|---|---|
| `Runner-Dev` | `Debug-Dev` / `Release-Dev` |
| `Runner-Hml` | `Debug-Hml` / `Release-Hml` |
| `Runner-Prod` | `Debug-Prod` / `Release-Prod` |

---

## 9. iOS: nome e ícone por flavor

### Nome do app

No `Info.plist`, use a variável do `.xcconfig`:

```xml
<key>CFBundleDisplayName</key>
<string>$(APP_DISPLAY_NAME)</string>
```

### Ícone por flavor

Crie um `AppIcon` distinto por flavor no `Assets.xcassets` e referencie no `.xcconfig`:

```
ASSETCATALOG_COMPILER_APPICON_NAME=AppIconDev
```

---

## 10. Comandos padronizados

Centralize os comandos por flavor para evitar erros manuais. Recomenda-se um `Makefile` ou scripts shell no repositório.

### Dev

```bash
flutter run \
  --flavor dev \
  --dart-define=FLAVOR=dev \
  --dart-define=BASE_URL=https://dev-api.seuapp.com
```

### Hml

```bash
flutter run \
  --flavor hml \
  --dart-define=FLAVOR=hml \
  --dart-define=BASE_URL=https://hml-api.seuapp.com
```

### Prod (build release)

```bash
flutter build appbundle \
  --flavor prod \
  --dart-define=FLAVOR=prod \
  --dart-define=BASE_URL=https://api.seuapp.com
```

---

## 11. Firebase por flavor

Quando cada flavor usa um projeto Firebase separado, os arquivos de configuração devem ficar isolados por ambiente.

### Android

Coloque o `google-services.json` correto na pasta do flavor:

```
android/app/src/dev/google-services.json
android/app/src/hml/google-services.json
android/app/src/prod/google-services.json
```

O plugin do Google Services carrega automaticamente o arquivo da pasta do flavor ativo.

### iOS

Adicione os três arquivos `GoogleService-Info.plist` ao projeto e associe cada um à sua Build Configuration no Xcode (ou via script de Run Phase que copia o arquivo correto antes do build).

```
ios/GoogleService-Info-Dev.plist
ios/GoogleService-Info-Hml.plist
ios/GoogleService-Info-Prod.plist
```

---

## 12. Boas práticas

- **Flavor não é segurança.** Não guarde segredos sensíveis em `--dart-define`; eles ficam no binário compilado.
- **Não confunda `buildType` com flavor.** `debug` / `release` é o tipo de build; `dev` / `prod` é o flavor. São dimensões ortogonais.
- **Padronize os scripts.** Use `Makefile`, scripts shell ou tasks de CI para garantir que os parâmetros corretos sejam sempre passados juntos.
- **Use flavors para identidade, feature flags para comportamento dinâmico.** Se a diferença pode mudar em runtime sem rebuild, use feature flags (remoto ou local).

---

## 13. Checklist

- [ ] App `dev` e `prod` instalam juntos no mesmo dispositivo
- [ ] `applicationId` / `bundleId` diferentes por flavor
- [ ] URLs corretas carregadas via `--dart-define` por flavor
- [ ] Firebase com projeto separado por ambiente
- [ ] Ícones e nomes distintos por flavor (Android e iOS)
- [ ] CI consegue buildar cada flavor com os parâmetros corretos
