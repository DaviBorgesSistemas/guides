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
- [12. Theming por flavor](#12-theming-por-flavor)
- [13. Boas práticas](#13-boas-práticas)
- [14. Projeto: App com 3 flavors (dev, hml, prod)](#14-projeto-app-com-3-flavors-dev-hml-prod)
- [15. Checklist](#15-checklist)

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

### Mini-projeto: entry points `main_dev.dart` e `main_prod.dart`

**Objetivo:** a abordagem de múltiplos `main_*.dart`: cada flavor tem seu ponto de entrada, que injeta a configuração e chama um `bootstrap` comum. Não depende de `--dart-define`.

`lib/app_config.dart`:

```dart
class AppConfig {
  final String nome;
  final String baseUrl;
  final bool logs;

  const AppConfig({
    required this.nome,
    required this.baseUrl,
    required this.logs,
  });

  static late AppConfig atual;
}
```

`lib/bootstrap.dart`:

```dart
import 'package:flutter/material.dart';
import 'app_config.dart';

void bootstrap(AppConfig config) {
  AppConfig.atual = config;
  runApp(const MeuApp());
}

class MeuApp extends StatelessWidget {
  const MeuApp({super.key});

  @override
  Widget build(BuildContext context) {
    final c = AppConfig.atual;
    return MaterialApp(
      title: c.nome,
      home: Scaffold(
        appBar: AppBar(title: Text(c.nome)),
        body: Center(child: Text(c.baseUrl)),
      ),
    );
  }
}
```

`lib/main_dev.dart` e `lib/main_prod.dart`:

```dart
// lib/main_dev.dart
import 'app_config.dart';
import 'bootstrap.dart';

void main() => bootstrap(const AppConfig(
      nome: 'SeuApp DEV',
      baseUrl: 'https://dev-api.seuapp.com',
      logs: true,
    ));
```

```dart
// lib/main_prod.dart
import 'app_config.dart';
import 'bootstrap.dart';

void main() => bootstrap(const AppConfig(
      nome: 'SeuApp',
      baseUrl: 'https://api.seuapp.com',
      logs: false,
    ));
```

**Como rodar:**

```bash
flutter run --flavor dev -t lib/main_dev.dart
flutter run --flavor prod -t lib/main_prod.dart
```

**O que observar:** trocar de flavor muda título e URL sem nenhum `--dart-define`. O custo é lembrar sempre do `-t` (por isso os scripts do [capítulo 01](01-scripts.md)). Valores sensíveis continuam não pertencendo ao código.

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

### Mini-projeto: tela que exibe o ambiente

**Objetivo:** uma tela de diagnóstico que mostra flavor, URL e logs ativos, com faixa `Banner` nos ambientes que não são produção. Serve para confirmar visualmente que o build certo está no aparelho.

`lib/main.dart` (usa o `Env` da seção anterior, em `lib/app_env.dart`):

```dart
import 'package:flutter/material.dart';
import 'app_env.dart';

void main() => runApp(const EnvApp());

class EnvApp extends StatelessWidget {
  const EnvApp({super.key});

  @override
  Widget build(BuildContext context) {
    final cfg = Env.config;
    final seed = switch (cfg.env) {
      AppEnv.dev => Colors.deepOrange,
      AppEnv.hml => Colors.amber,
      AppEnv.prod => Colors.indigo,
    };

    return MaterialApp(
      debugShowCheckedModeBanner: false,
      theme: ThemeData(colorSchemeSeed: seed, useMaterial3: true),
      builder: (context, child) => cfg.env == AppEnv.prod
          ? child!
          : Banner(
              message: cfg.env.name.toUpperCase(),
              location: BannerLocation.topEnd,
              child: child!,
            ),
      home: const EnvPage(),
    );
  }
}

class EnvPage extends StatelessWidget {
  const EnvPage({super.key});

  @override
  Widget build(BuildContext context) {
    final cfg = Env.config;
    final linhas = {
      'Flavor': cfg.env.name,
      'Base URL': cfg.baseUrl,
      'Logs': cfg.enableLogs ? 'ligados' : 'desligados',
    };

    return Scaffold(
      appBar: AppBar(title: const Text('Ambiente')),
      body: ListView(
        children: [
          for (final e in linhas.entries)
            ListTile(title: Text(e.key), subtitle: Text(e.value)),
        ],
      ),
    );
  }
}
```

**Como rodar:**

```bash
flutter run --flavor dev --dart-define=FLAVOR=dev --dart-define=BASE_URL=https://dev-api.seuapp.com
flutter run --flavor prod --dart-define=FLAVOR=prod
```

**O que observar:** em `dev` há faixa e cor laranja; em `prod`, nenhuma faixa e a URL padrão. Esquecer o `--dart-define=FLAVOR` cai silenciosamente em `prod` (o `defaultValue`), por isso essa tela vale como teste de fumaça antes de enviar um build.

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

### Mini-projeto: flavors `dev` e `prod` no Android

**Objetivo:** instalar `dev` e `prod` lado a lado no mesmo aparelho, com `applicationId`, nome e ícone diferentes.

`android/app/build.gradle` (Groovy), dentro de `android {}`:

```groovy
flavorDimensions "env"

productFlavors {
    dev {
        dimension "env"
        applicationIdSuffix ".dev"
        versionNameSuffix "-dev"
        resValue "string", "app_name", "SeuApp DEV"
    }
    prod {
        dimension "env"
        resValue "string", "app_name", "SeuApp"
    }
}
```

Equivalente em `android/app/build.gradle.kts` (projetos criados em versões recentes do Flutter):

```kotlin
flavorDimensions += "env"

productFlavors {
    create("dev") {
        dimension = "env"
        applicationIdSuffix = ".dev"
        versionNameSuffix = "-dev"
        resValue("string", "app_name", "SeuApp DEV")
    }
    create("prod") {
        dimension = "env"
        resValue("string", "app_name", "SeuApp")
    }
}
```

`android/app/src/main/AndroidManifest.xml`:

```xml
<application
    android:label="@string/app_name"
    android:icon="@mipmap/ic_launcher">
```

Ícones (um conjunto por flavor, o de `main` pode ser removido para evitar duplicidade):

```
android/app/src/dev/res/mipmap-xxhdpi/ic_launcher.png    # ícone com faixa laranja
android/app/src/prod/res/mipmap-xxhdpi/ic_launcher.png   # ícone oficial
```

**Como rodar:**

```bash
flutter run --flavor dev -t lib/main_dev.dart
flutter run --flavor prod -t lib/main_prod.dart
```

Conferir os dois pacotes instalados:

```powershell
adb shell pm list packages | Select-String seuapp
```

```bash
adb shell pm list packages | grep seuapp
```

**O que observar:** aparecem `com.suaempresa.seuapp.dev` e `com.suaempresa.seuapp`, e a gaveta do launcher mostra dois apps com nomes e ícones distintos. Se o Flutter reclamar que o APK não foi encontrado, confira se `--flavor` bate exatamente com o nome em `productFlavors`.

---

## 8. iOS: Schemes e Build Configurations

### 8.1 Criar Schemes

No Xcode, abra `ios/Runner.xcworkspace`:

1. Vá em **Product → Scheme → Manage Schemes**
2. Crie três schemes, com o mesmo nome do flavor (é assim que o Flutter os encontra): `dev`, `hml`, `prod`

### 8.2 Criar Build Configurations

No projeto (`Runner` → `Info` → `Configurations`), adicione:

- `Debug-dev`, `Debug-hml`, `Debug-prod`
- `Release-dev`, `Release-hml`, `Release-prod`

### 8.3 Criar arquivos `.xcconfig`

Em `ios/Flutter/`, crie um arquivo por configuração. Exemplo para `Debug-dev.xcconfig`:

```
#include "Debug.xcconfig"
PRODUCT_BUNDLE_IDENTIFIER=com.suaempresa.seuapp.dev
APP_DISPLAY_NAME=SeuApp DEV
```

Repita para `Debug-hml`, `Debug-prod`, `Release-dev`, `Release-hml` e `Release-prod`, ajustando o bundle ID e o nome.

### 8.4 Mapear Scheme → Build Configuration

Em cada scheme (Edit Scheme), associe:

| Scheme | Run / Archive |
|---|---|
| `dev` | `Debug-dev` / `Release-dev` |
| `hml` | `Debug-hml` / `Release-hml` |
| `prod` | `Debug-prod` / `Release-prod` |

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

### Mini-projeto: flavor iOS com schemes e xcconfig

**Objetivo:** `dev` e `prod` no iOS com bundle ID, nome e ícone próprios, todos controlados por `.xcconfig`.

> **Atenção ao nome:** o Flutter procura um scheme com o **mesmo nome do flavor** e configurações `Debug-<flavor>` / `Release-<flavor>`. Para `--flavor dev`, nomeie o scheme `dev` e as configurações `Debug-dev` e `Release-dev` (e `prod`). É o mesmo padrão da seção 8.

`ios/Flutter/Debug-dev.xcconfig`:

```
#include "Debug.xcconfig"
PRODUCT_BUNDLE_IDENTIFIER=com.suaempresa.seuapp.dev
APP_DISPLAY_NAME=SeuApp DEV
ASSETCATALOG_COMPILER_APPICON_NAME=AppIconDev
```

`ios/Flutter/Release-dev.xcconfig`:

```
#include "Release.xcconfig"
PRODUCT_BUNDLE_IDENTIFIER=com.suaempresa.seuapp.dev
APP_DISPLAY_NAME=SeuApp DEV
ASSETCATALOG_COMPILER_APPICON_NAME=AppIconDev
```

`ios/Flutter/Debug-prod.xcconfig` e `Release-prod.xcconfig` seguem o mesmo molde, com `PRODUCT_BUNDLE_IDENTIFIER=com.suaempresa.seuapp`, `APP_DISPLAY_NAME=SeuApp` e `AppIcon`.

No Xcode, em `Runner` > `Info` > `Configurations`, associe cada configuração ao seu `.xcconfig` e use `$(PRODUCT_BUNDLE_IDENTIFIER)` no `Info.plist` (já é o padrão do template), junto com:

```xml
<key>CFBundleDisplayName</key>
<string>$(APP_DISPLAY_NAME)</string>
```

**Como rodar (macOS):**

```bash
flutter run --flavor dev -t lib/main_dev.dart
flutter build ipa --flavor prod -t lib/main_prod.dart
```

**O que observar:** no simulador aparecem dois apps distintos. Se o nome ou o bundle ID não mudar, verifique se a configuração do target `Runner` aponta para o `.xcconfig` do flavor e não para o `Debug.xcconfig` padrão.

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

## 12. Theming por flavor

Flavor e tema são **conceitos ortogonais**, do mesmo jeito que flavor e `buildType`:

- **Flavor** → qual marca/ambiente é (define **quais** cores/assets existem)
- **Light/Dark mode** → preferência do usuário/sistema (define **quando** cada variante é usada)

Não misture os dois num só enum. O flavor escolhe a *paleta de marca*; o `Brightness` escolhe a *variante* dessa paleta.

### 12.1 Modelo mental

```
Flavor (dev/hml/prod ou clienteA/clienteB)
   → AppBranding (seedColor, logo, nome)
        → ThemeData.light() / ThemeData.dark() gerados a partir do seed
```

### 12.2 Definir a marca por flavor

```dart
// lib/branding/app_branding.dart
import 'package:flutter/material.dart';

class AppBranding {
  final Color seedColor;
  final String logoAsset;

  const AppBranding({required this.seedColor, required this.logoAsset});
}

const _brandings = {
  AppEnv.dev: AppBranding(
    seedColor: Colors.deepOrange, // cor de aviso: fácil de distinguir do prod
    logoAsset: 'assets/logo_dev.png',
  ),
  AppEnv.hml: AppBranding(
    seedColor: Colors.amber,
    logoAsset: 'assets/logo_hml.png',
  ),
  AppEnv.prod: AppBranding(
    seedColor: Colors.indigo,
    logoAsset: 'assets/logo.png',
  ),
};

AppBranding brandingFor(AppEnv env) => _brandings[env]!;
```

> Em builds white-label (cliente A / cliente B), o mapa usa um enum/identificador de cliente no lugar de `AppEnv`, mas a mecânica é a mesma.

### 12.3 Gerar os temas claro/escuro a partir da marca

```dart
// lib/branding/app_theme.dart
import 'package:flutter/material.dart';

class AppTheme {
  static ThemeData light(AppBranding branding) => ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: branding.seedColor,
          brightness: Brightness.light,
        ),
        useMaterial3: true,
      );

  static ThemeData dark(AppBranding branding) => ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: branding.seedColor,
          brightness: Brightness.dark,
        ),
        useMaterial3: true,
      );
}
```

### 12.4 Conectar em `main.dart`

```dart
void main() {
  final branding = brandingFor(Env.config.env);

  runApp(MyApp(branding: branding));
}

class MyApp extends StatelessWidget {
  final AppBranding branding;
  const MyApp({super.key, required this.branding});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      theme: AppTheme.light(branding),
      darkTheme: AppTheme.dark(branding),
      themeMode: ThemeMode.system, // segue a preferência do usuário
      home: const HomePage(),
    );
  }
}
```

O flavor decide **qual** `seedColor`/logo entram no app no momento do build; o `ThemeMode` continua controlando light/dark normalmente em runtime, sem depender do flavor.

### 12.5 Quando ir além de `ColorScheme.fromSeed`

Se cada flavor precisa de tipografia, ícones customizados ou tokens de design totalmente distintos (não só cor), troque `AppBranding` por um objeto de tema completo por flavor em vez de gerar via seed — mas mantenha a mesma separação: **flavor escolhe o objeto, `Brightness` escolhe a variante dele**.

---

## 13. Boas práticas

- **Flavor não é segurança.** Não guarde segredos sensíveis em `--dart-define`; eles ficam no binário compilado.
- **Não confunda `buildType` com flavor.** `debug` / `release` é o tipo de build; `dev` / `prod` é o flavor. São dimensões ortogonais.
- **Padronize os scripts.** Use `Makefile`, scripts shell ou tasks de CI para garantir que os parâmetros corretos sejam sempre passados juntos.
- **Use flavors para identidade, feature flags para comportamento dinâmico.** Se a diferença pode mudar em runtime sem rebuild, use feature flags (remoto ou local).

---

## 14. Projeto: App com 3 flavors (dev, hml, prod)

**Objetivo:** app com três ambientes, cada um com URL e projeto Firebase próprios, configuração em arquivos JSON (`--dart-define-from-file`), builds por script (PowerShell e bash) e atalhos no VS Code. Complementa as seções 6, 7 e 11 (Gradle, ícones e Firebase nativos).

### Estrutura

```
meu_app/
├── config/
│   ├── dev.json
│   ├── hml.json
│   └── prod.json
├── lib/
│   ├── env.dart
│   ├── main.dart
│   └── firebase/
│       ├── firebase_options_dev.dart    # gerado pelo flutterfire
│       ├── firebase_options_hml.dart
│       ├── firebase_options_prod.dart
│       └── firebase_selector.dart
├── android/app/src/{dev,hml,prod}/google-services.json
├── scripts/flavor.ps1 e flavor.sh
└── .vscode/launch.json
```

### `config/*.json` (sem segredos)

```json
{
  "FLAVOR": "dev",
  "BASE_URL": "https://dev-api.seuapp.com",
  "FIREBASE_PROJECT": "seuapp-dev"
}
```

`hml.json` usa `"hml"`, `https://hml-api.seuapp.com` e `seuapp-hml`; `prod.json` usa `"prod"`, `https://api.seuapp.com` e `seuapp-prod`.

### `lib/env.dart`

```dart
enum AppEnv { dev, hml, prod }

class Env {
  static const _flavor = String.fromEnvironment('FLAVOR', defaultValue: 'prod');
  static const baseUrl = String.fromEnvironment('BASE_URL');
  static const firebaseProject = String.fromEnvironment('FIREBASE_PROJECT');

  static AppEnv get env => AppEnv.values.firstWhere(
        (e) => e.name == _flavor,
        orElse: () => AppEnv.prod,
      );

  static bool get logs => env != AppEnv.prod;
}
```

### Firebase por flavor

Gere um arquivo de opções por projeto (uma vez, com o `flutterfire` CLI):

```bash
flutterfire configure --project=seuapp-dev --out=lib/firebase/firebase_options_dev.dart --android-app-id=com.suaempresa.seuapp.dev --ios-bundle-id=com.suaempresa.seuapp.dev
```

Repita para `hml` e `prod`. Depois, `lib/firebase/firebase_selector.dart`:

```dart
import 'package:firebase_core/firebase_core.dart';
import '../env.dart';
import 'firebase_options_dev.dart' as dev;
import 'firebase_options_hml.dart' as hml;
import 'firebase_options_prod.dart' as prod;

FirebaseOptions firebaseOptionsFor(AppEnv env) => switch (env) {
      AppEnv.dev => dev.DefaultFirebaseOptions.currentPlatform,
      AppEnv.hml => hml.DefaultFirebaseOptions.currentPlatform,
      AppEnv.prod => prod.DefaultFirebaseOptions.currentPlatform,
    };
```

### `lib/main.dart`

```dart
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';
import 'env.dart';
import 'firebase/firebase_selector.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(options: firebaseOptionsFor(Env.env));
  runApp(const App());
}

class App extends StatelessWidget {
  const App({super.key});

  @override
  Widget build(BuildContext context) {
    final seed = switch (Env.env) {
      AppEnv.dev => Colors.deepOrange,
      AppEnv.hml => Colors.amber,
      AppEnv.prod => Colors.indigo,
    };
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      theme: ThemeData(colorSchemeSeed: seed, useMaterial3: true),
      home: const AmbientePage(),
    );
  }
}

class AmbientePage extends StatelessWidget {
  const AmbientePage({super.key});

  @override
  Widget build(BuildContext context) {
    final linhas = {
      'Flavor': Env.env.name,
      'Base URL': Env.baseUrl,
      'Firebase (config)': Env.firebaseProject,
      'Firebase (ativo)': Firebase.app().options.projectId,
      'Logs': Env.logs ? 'ligados' : 'desligados',
    };
    return Scaffold(
      appBar: AppBar(title: Text('SeuApp ${Env.env.name.toUpperCase()}')),
      body: ListView(
        children: [
          for (final e in linhas.entries)
            ListTile(title: Text(e.key), subtitle: Text(e.value)),
        ],
      ),
    );
  }
}
```

### Android: terceiro flavor

Acrescente o bloco `hml` da seção 6 ao `productFlavors` e confira os três `google-services.json` em `android/app/src/<flavor>/`. O `applicationIdSuffix` de cada flavor deve bater com o app Android cadastrado no projeto Firebase correspondente.

### `scripts/flavor.ps1`

```powershell
param(
    [Parameter(Mandatory)][ValidateSet("run", "apk", "aab")][string]$Acao,
    [Parameter(Mandatory)][ValidateSet("dev", "hml", "prod")][string]$Flavor
)
$ErrorActionPreference = "Stop"

$args2 = @("--flavor", $Flavor, "--dart-define-from-file=config/$Flavor.json")

switch ($Acao) {
    "run" { flutter run @args2 }
    "apk" { flutter build apk --release @args2 }
    "aab" { flutter build appbundle --release @args2 }
}
if ($LASTEXITCODE -ne 0) { throw "flutter falhou ($Acao $Flavor)" }
```

### `scripts/flavor.sh`

```bash
#!/usr/bin/env bash
set -euo pipefail

acao="${1:?uso: flavor.sh run|apk|aab dev|hml|prod}"
flavor="${2:?uso: flavor.sh run|apk|aab dev|hml|prod}"
args=(--flavor "$flavor" "--dart-define-from-file=config/${flavor}.json")

case "$acao" in
  run) flutter run "${args[@]}" ;;
  apk) flutter build apk --release "${args[@]}" ;;
  aab) flutter build appbundle --release "${args[@]}" ;;
  *) echo "ação inválida: $acao"; exit 1 ;;
esac
```

### `.vscode/launch.json`

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "dev",
      "request": "launch",
      "type": "dart",
      "args": ["--flavor", "dev", "--dart-define-from-file=config/dev.json"]
    },
    {
      "name": "hml",
      "request": "launch",
      "type": "dart",
      "args": ["--flavor", "hml", "--dart-define-from-file=config/hml.json"]
    },
    {
      "name": "prod",
      "request": "launch",
      "type": "dart",
      "args": ["--flavor", "prod", "--dart-define-from-file=config/prod.json"]
    }
  ]
}
```

### Como rodar

```powershell
.\scripts\flavor.ps1 run dev
.\scripts\flavor.ps1 apk hml
foreach ($f in "dev", "hml", "prod") { .\scripts\flavor.ps1 apk $f }
```

```bash
bash scripts/flavor.sh run dev
bash scripts/flavor.sh aab prod
```

### O que observar

- A tela mostra `Firebase (config)` e `Firebase (ativo)`; se divergirem, o flavor do Dart e o `google-services.json` nativo estão desalinhados.
- Os três APKs instalam juntos (IDs `...dev`, `...hml` e o de produção), cada um com cor, nome e projeto Firebase próprios.
- Esquecer `--dart-define-from-file` deixa `BASE_URL` vazio e cai em `prod`; por isso o script sempre passa os dois argumentos juntos.
- Os JSON não têm segredos: tudo que vai em `--dart-define` fica legível no binário (seção 13).

---

## 15. Checklist

- [ ] App `dev` e `prod` instalam juntos no mesmo dispositivo
- [ ] `applicationId` / `bundleId` diferentes por flavor
- [ ] URLs corretas carregadas via `--dart-define` por flavor
- [ ] Firebase com projeto separado por ambiente
- [ ] Ícones e nomes distintos por flavor (Android e iOS)
- [ ] CI consegue buildar cada flavor com os parâmetros corretos
- [ ] Cada flavor carrega sua própria `AppBranding` (cor/logo)
- [ ] Light/dark mode funciona igual em todos os flavors (`ThemeMode` não depende do flavor)
