# Publicação e Monitoramento – Guia de Referência

## Índice

- [1. Visão geral do ciclo de release](#1-visão-geral-do-ciclo-de-release)
- [2. Versionamento](#2-versionamento)
- [3. Flavors e ambientes](#3-flavors-e-ambientes)
- [4. Android: Gradle e assinatura](#4-android-gradle-e-assinatura)
  - [4.1 Gerando o keystore](#41-gerando-o-keystore)
  - [4.2 Configuração do build.gradle.kts](#42-configuração-do-buildgradlekts)
  - [4.3 Play App Signing](#43-play-app-signing)
- [5. Android: AAB, R8 e shrinking](#5-android-aab-r8-e-shrinking)
  - [5.1 App Bundle versus APK](#51-app-bundle-versus-apk)
  - [5.2 R8, Proguard e shrinking](#52-r8-proguard-e-shrinking)
  - [5.3 Obfuscation e símbolos de debug](#53-obfuscation-e-símbolos-de-debug)
  - [5.4 Reduzindo o tamanho do app](#54-reduzindo-o-tamanho-do-app)
- [6. Android: Play Console e tracks](#6-android-play-console-e-tracks)
- [7. iOS: Xcode, certificados e provisioning](#7-ios-xcode-certificados-e-provisioning)
  - [7.1 Conceitos](#71-conceitos)
  - [7.2 Configuração no Xcode](#72-configuração-no-xcode)
  - [7.3 Build e exportação](#73-build-e-exportação)
- [8. iOS: TestFlight e App Store Connect](#8-ios-testflight-e-app-store-connect)
- [9. Fastlane e Codemagic em resumo](#9-fastlane-e-codemagic-em-resumo)
- [10. Monitoramento de erros](#10-monitoramento-de-erros)
  - [10.1 Firebase Crashlytics](#101-firebase-crashlytics)
  - [10.2 Sentry](#102-sentry)
  - [10.3 Crashlytics ou Sentry](#103-crashlytics-ou-sentry)
- [11. Analytics e métricas](#11-analytics-e-métricas)
- [12. Remote Config e feature flags](#12-remote-config-e-feature-flags)
- [13. Rollout gradual e hotfix](#13-rollout-gradual-e-hotfix)
- [14. Projeto: Pipeline de release de ponta a ponta](#14-projeto-pipeline-de-release-de-ponta-a-ponta)
- [15. Erros comuns](#15-erros-comuns)
- [16. Checklist de release](#16-checklist-de-release)

Mini-projetos do capítulo:

- [Bump de versão](#mini-projeto-bump-de-versão) (seção 2)
- [Flavors e tela de ambiente](#mini-projeto-flavors-e-tela-de-ambiente) (seção 3)
- [Build assinado do AAB](#mini-projeto-build-assinado-do-aab) (seção 4)
- [Lane Fastlane de release](#mini-projeto-lane-fastlane-de-release) (seção 9)
- [Captura global de erros](#mini-projeto-captura-global-de-erros) (seção 10)
- [Feature flag com fallback local](#mini-projeto-feature-flag-com-fallback-local) (seção 12)
- [Gate de release](#mini-projeto-gate-de-release) (seção 13)

---

## 1. Visão geral do ciclo de release

Este capítulo complementa o de CI/CD: lá estão os pipelines completos (GitHub Actions e GitLab CI, secrets, build assinado). Aqui o foco está no que acontece antes e depois do pipeline: configuração das plataformas, lojas, ofuscação, observabilidade e estratégias de lançamento seguro.

```text
Código -> Build assinado -> Distribuição interna -> Beta/Teste fechado
   -> Produção (rollout gradual) -> Monitoramento -> Hotfix ou próxima versão
```

| Etapa | Android | iOS |
|---|---|---|
| Artefato | `.aab` | `.ipa` (arquivo do Xcode) |
| Assinatura | Upload key + Play App Signing | Certificado de distribuição + provisioning profile |
| Distribuição interna | Internal testing / App Distribution | TestFlight interno |
| Beta | Closed/Open testing | TestFlight externo |
| Produção | Production track com percentual | App Store com release em fases |
| Símbolos | `mapping.txt` + símbolos Dart | dSYM + símbolos Dart |

---

## 2. Versionamento

O campo `version` do `pubspec.yaml` alimenta as duas plataformas.

```yaml
version: 2.4.1+57
```

| Parte | Android | iOS |
|---|---|---|
| `2.4.1` | `versionName` | `CFBundleShortVersionString` |
| `57` | `versionCode` | `CFBundleVersion` |

Regras:

- O `versionCode` do Android deve ser estritamente crescente por upload; o limite é 2.100.000.000.
- No iOS, o `CFBundleVersion` deve ser crescente dentro da mesma versão de marketing.
- Sobrescreva na linha de comando sem editar o arquivo:

```bash
flutter build appbundle --build-name=2.4.1 --build-number=57
flutter build ipa --build-name=2.4.1 --build-number=57
```

Estratégias úteis de build number:

| Estratégia | Fórmula | Observação |
|---|---|---|
| Contador do CI | `GITHUB_RUN_NUMBER` | Simples; reinicia se trocar de CI |
| Timestamp | `date +%y%m%d%H%M` | Cabe no limite do Android até 2099 com 10 dígitos? Cuidado: 2610271530 excede 2,1 bi |
| Semântico | `major*10000 + minor*100 + patch` | Previsível; precisa de um sufixo para hotfix |
| Commits | `git rev-list --count HEAD` | Estável e monotônico em uma branch linear |

Marque cada release com uma tag git (`v2.4.1`) e mantenha um `CHANGELOG.md`; isso conecta crash reports ao código exato.

### Mini-projeto: Bump de versão

Objetivo: incrementar `major`, `minor` ou `patch` do `pubspec.yaml` e sempre aumentar o build number, sem editar o arquivo à mão.

`tool/bump_version.dart`:

```dart
import 'dart:io';

/// Uso: dart run tool/bump_version.dart [major|minor|patch] [--tag]
void main(List<String> args) {
  final part = args.isNotEmpty ? args.first : 'patch';
  final file = File('pubspec.yaml');
  final text = file.readAsStringSync();

  final re = RegExp(r'^version:\s*(\d+)\.(\d+)\.(\d+)\+(\d+)\s*$',
      multiLine: true);
  final m = re.firstMatch(text);
  if (m == null) {
    stderr.writeln('Formato esperado em pubspec.yaml: version: x.y.z+n');
    exit(1);
  }

  var [major, minor, patch, build] = [
    for (var i = 1; i <= 4; i++) int.parse(m.group(i)!),
  ];

  switch (part) {
    case 'major':
      major++;
      minor = 0;
      patch = 0;
    case 'minor':
      minor++;
      patch = 0;
    case 'patch':
      patch++;
    default:
      stderr.writeln('Parte inválida: $part (use major, minor ou patch)');
      exit(64);
  }
  build++; // o build number nunca repete, mesmo em hotfix

  final name = '$major.$minor.$patch';
  file.writeAsStringSync(
      text.replaceFirst(re, 'version: $name+$build'));
  stdout.writeln('version: $name+$build');

  if (args.contains('--tag')) {
    final r = Process.runSync('git', ['tag', 'v$name']);
    if (r.exitCode != 0) {
      stderr.write(r.stderr);
      exit(r.exitCode);
    }
    stdout.writeln('tag v$name criada');
  }
}
```

Como rodar:

```bash
dart run tool/bump_version.dart patch      # 2.4.1+57 -> 2.4.2+58
dart run tool/bump_version.dart minor      # 2.4.2+58 -> 2.5.0+59
git diff pubspec.yaml                      # só a linha version mudou
```

O que observar: o build number sobe em todas as execuções (exigência do `versionCode`), e a tag só é criada com `--tag`, depois que você confirmou o diff. Em CI, troque `build++` por `GITHUB_RUN_NUMBER` se preferir o contador do CI.

---

## 3. Flavors e ambientes

Flavors separam dev, staging e produção, com `applicationId`, ícone e backend próprios, permitindo instalar as três versões lado a lado.

```bash
flutter run --flavor dev -t lib/main_dev.dart
flutter build appbundle --flavor prod -t lib/main_prod.dart --release
```

Android (`android/app/build.gradle.kts`):

```kotlin
android {
    flavorDimensions += "env"
    productFlavors {
        create("dev") {
            dimension = "env"
            applicationIdSuffix = ".dev"
            versionNameSuffix = "-dev"
            resValue("string", "app_name", "MeuApp Dev")
        }
        create("prod") {
            dimension = "env"
            resValue("string", "app_name", "MeuApp")
        }
    }
}
```

Lembre: valores via `--dart-define` ficam no binário e podem ser extraídos; não são segredo real.

### Mini-projeto: Flavors e tela de ambiente

Objetivo: um único `main.dart` que descobre o ambiente por `--dart-define` e uma tela que deixa claro em qual ambiente o app está rodando (evita testar em produção sem perceber).

`lib/env.dart`:

```dart
enum Env {
  dev('MeuApp Dev', Colors.orange),
  prod('MeuApp', Colors.green);

  const Env(this.title, this.color);
  final String title;
  final Color color;

  static const _name = String.fromEnvironment('ENV', defaultValue: 'dev');
  static const apiUrl = String.fromEnvironment(
    'API_URL',
    defaultValue: 'https://api-dev.exemplo.com',
  );

  static Env get current => Env.values.byName(_name);
  bool get isProd => this == Env.prod;
}
```

Adicione `import 'package:flutter/material.dart';` no topo. `lib/main.dart`:

```dart
import 'package:flutter/material.dart';

import 'env.dart';

void main() => runApp(const App());

class App extends StatelessWidget {
  const App({super.key});

  @override
  Widget build(BuildContext context) {
    final env = Env.current;
    return MaterialApp(
      title: env.title,
      debugShowCheckedModeBanner: !env.isProd,
      theme: ThemeData(colorSchemeSeed: env.color, useMaterial3: true),
      home: const EnvScreen(),
    );
  }
}

class EnvScreen extends StatelessWidget {
  const EnvScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final env = Env.current;
    return Scaffold(
      appBar: AppBar(title: Text(env.title)),
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Chip(label: Text('Ambiente: ${env.name.toUpperCase()}')),
            const SizedBox(height: 12),
            Text('API: ${Env.apiUrl}'),
            Text('Modo: ${const bool.fromEnvironment('dart.vm.product') ? 'release' : 'debug/profile'}'),
          ],
        ),
      ),
    );
  }
}
```

Como rodar:

```bash
flutter run --dart-define=ENV=dev
flutter run --release --dart-define=ENV=prod --dart-define=API_URL=https://api.exemplo.com
flutter run --dart-define=ENV=staging     # deve falhar: valor fora do enum
```

O que observar: a cor do tema, o título e a URL mudam sem tocar no código; o valor inválido falha cedo (`byName` lança `ArgumentError`) em vez de cair silenciosamente em produção. Para ter `applicationId` e ícone por ambiente, combine com `--flavor` e os `productFlavors` acima.

---

## 4. Android: Gradle e assinatura

### 4.1 Gerando o keystore

```bash
keytool -genkey -v -keystore upload-keystore.jks \
  -keyalg RSA -keysize 2048 -validity 10000 -alias upload
```

Guarde o `.jks` e as senhas em um cofre (1Password, Vault, secrets do CI). Perder a upload key exige um processo de reset junto ao suporte do Google (possível com Play App Signing). Nunca versione o `.jks` nem o `key.properties`.

```gitignore
android/key.properties
*.jks
*.keystore
```

### 4.2 Configuração do build.gradle.kts

`android/key.properties` (local, fora do git):

```properties
storePassword=****
keyPassword=****
keyAlias=upload
storeFile=/caminho/seguro/upload-keystore.jks
```

`android/app/build.gradle.kts`:

```kotlin
import java.util.Properties
import java.io.FileInputStream

val keystoreProperties = Properties().apply {
    val file = rootProject.file("key.properties")
    if (file.exists()) load(FileInputStream(file))
}

android {
    namespace = "com.exemplo.app"
    compileSdk = flutter.compileSdkVersion

    defaultConfig {
        applicationId = "com.exemplo.app"
        minSdk = flutter.minSdkVersion
        targetSdk = flutter.targetSdkVersion
        versionCode = flutter.versionCode
        versionName = flutter.versionName
    }

    signingConfigs {
        create("release") {
            keyAlias = keystoreProperties["keyAlias"] as String?
            keyPassword = keystoreProperties["keyPassword"] as String?
            storeFile = keystoreProperties["storeFile"]?.let { file(it as String) }
            storePassword = keystoreProperties["storePassword"] as String?
        }
    }

    buildTypes {
        release {
            signingConfig = signingConfigs.getByName("release")
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
}
```

Se `key.properties` não existir (CI sem secrets em PRs), o build de release falhará: condicione a `signingConfig` ou use o build debug nesses casos.

### Mini-projeto: Build assinado do AAB

Objetivo: um script que se recusa a gerar o AAB sem a upload key configurada e confere a assinatura do arquivo gerado.

`android/key.properties.example` (versionado; o real fica no `.gitignore`):

```properties
storePassword=troque-me
keyPassword=troque-me
keyAlias=upload
storeFile=/caminho/seguro/upload-keystore.jks
```

`tool/build_aab.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail

props=android/key.properties
[ -f "$props" ] || { echo "Falta $props (copie o .example)"; exit 1; }

prop() { grep "^$1=" "$props" | cut -d= -f2-; }
store=$(prop storeFile)
alias=$(prop keyAlias)
[ -f "$store" ] || { echo "Keystore não encontrado: $store"; exit 1; }

# Confere que o alias existe no keystore antes de compilar
keytool -list -keystore "$store" -alias "$alias" \
  -storepass "$(prop storePassword)" >/dev/null

flutter build appbundle --release \
  --obfuscate --split-debug-info=build/symbols/android

aab=build/app/outputs/bundle/release/app-release.aab
echo "Assinatura de $aab:"
jarsigner -verify -verbose:summary "$aab" | tail -n 3

echo "Impressão digital da upload key:"
keytool -list -v -keystore "$store" -alias "$alias" \
  -storepass "$(prop storePassword)" | grep -E 'SHA1|SHA256'
```

Como rodar:

```bash
chmod +x tool/build_aab.sh
./tool/build_aab.sh
```

O que observar: `jar verified.` na saída do `jarsigner` e o SHA-1/SHA-256, que deve bater com o cadastrado no Play Console (upload key). Renomeie `key.properties` e rode de novo: o script deve parar antes do `flutter build`. No Windows, rode pelo Git Bash.

### 4.3 Play App Signing

Com o Play App Signing, o Google guarda a chave de assinatura final (app signing key) e você assina o upload com a upload key. Benefícios: se a upload key vazar ou for perdida, ela pode ser redefinida; o Google gera APKs otimizados por dispositivo a partir do AAB.

| Chave | Quem guarda | Uso |
|---|---|---|
| App signing key | Google | Assina os APKs entregues aos usuários |
| Upload key | Você | Assina o AAB enviado ao Play Console |

Se o app usa APIs que dependem do SHA-1/SHA-256 (Firebase Auth com Google, Maps, App Links), registre também o fingerprint da app signing key, visível em Play Console > Integridade do app.

---

## 5. Android: AAB, R8 e shrinking

### 5.1 App Bundle versus APK

```bash
flutter build appbundle --release       # build/app/outputs/bundle/release/app-release.aab
flutter build apk --release --split-per-abi   # APKs por arquitetura (distribuição fora da Play)
```

| Formato | Uso | Tamanho |
|---|---|---|
| AAB | Envio obrigatório à Play Store | O usuário baixa só o necessário (ABI, densidade, idioma) |
| APK universal | Teste manual, sideload | Maior (todas as ABIs) |
| APK por ABI | Distribuição própria | Intermediário |

### 5.2 R8, Proguard e shrinking

O R8 faz, em release, três coisas sobre o código Java/Kotlin (não sobre o Dart):

| Passo | Efeito | Flag Gradle |
|---|---|---|
| Shrinking | Remove classes e métodos não usados | `isMinifyEnabled = true` |
| Obfuscation | Renomeia símbolos para nomes curtos | `isMinifyEnabled = true` |
| Otimização | Inline e remoção de código morto | `proguard-android-optimize.txt` |
| Resource shrinking | Remove recursos não referenciados | `isShrinkResources = true` |

O Dart é compilado em AOT e não passa pelo R8; apenas os plugins e o código Android nativo são afetados. Plugins que usam reflexão ou serialização precisam de regras `keep`. `android/app/proguard-rules.pro`:

```proguard
# Mantém modelos acessados por reflexão (Gson, Retrofit etc.)
-keep class com.exemplo.app.model.** { *; }

# Mantém anotações e assinaturas genéricas
-keepattributes Signature, *Annotation*, InnerClasses, EnclosingMethod

# Play Core (deferred components), se aplicável
-dontwarn com.google.android.play.core.**

# Exemplo: biblioteca que usa JNI chamando métodos Java por nome
-keepclasseswithmembernames class * {
    native <methods>;
}
```

Para diagnosticar "funciona no debug e quebra no release", gere o relatório de regras ausentes (`build/app/outputs/mapping/release/missing_rules.txt`) e teste sempre o release em dispositivo real antes de publicar.

### 5.3 Obfuscation e símbolos de debug

A ofuscação do Dart renomeia classes e funções no binário AOT, dificultando a engenharia reversa e reduzindo um pouco o tamanho. Exige guardar os símbolos para decodificar stack traces.

```bash
flutter build appbundle --release \
  --obfuscate \
  --split-debug-info=build/symbols/android

flutter build ipa --release \
  --obfuscate \
  --split-debug-info=build/symbols/ios
```

Os arquivos `app.android-arm64.symbols` etc. em `build/symbols` não devem ir no app: arquive-os por versão (artefato do CI, bucket privado, ou envie ao Crashlytics/Sentry).

Decodificando um stack trace ofuscado manualmente:

```bash
flutter symbolize -i stacktrace.txt -d build/symbols/android
```

Envio automático de símbolos:

| Ferramenta | Comando |
|---|---|
| Crashlytics (Dart) | `firebase crashlytics:symbols:upload --app=<APP_ID> build/symbols/android` |
| Crashlytics (iOS dSYM) | Script de build do pacote `firebase_crashlytics` ou `upload-symbols` |
| Sentry | `dart run sentry_dart_plugin` (configurado no `pubspec.yaml`) |

Configuração do plugin do Sentry:

```yaml
dev_dependencies:
  sentry_dart_plugin: ^2.0.0   # confira a versão atual

sentry:
  upload_debug_symbols: true
  upload_source_maps: false
  project: meu-app
  org: minha-org
  # auth_token via variável SENTRY_AUTH_TOKEN
```

Cuidados: `toString()` de tipos e `runtimeType.toString()` retornam nomes ofuscados; não use `runtimeType` como chave de lógica ou serialização. Se um pacote depende do nome da classe, trate isso explicitamente.

Mantenha também o `mapping.txt` do R8 (em `build/app/outputs/mapping/release/`): o Play Console aceita o upload junto com o AAB e desofusca crashes nativos.

### 5.4 Reduzindo o tamanho do app

| Técnica | Como |
|---|---|
| Análise de tamanho | `flutter build appbundle --analyze-size` e DevTools App Size |
| Remover assets não usados | Revisar `pubspec.yaml`, comprimir imagens (WebP/AVIF) |
| Fontes | Usar apenas pesos necessários; o tree shaking de ícones já é automático |
| Apenas ABIs necessárias | AAB já resolve; em APK use `--split-per-abi` |
| Deferred components | Carregar módulos sob demanda (Android) |
| Evitar dependências pesadas | Trocar pacotes grandes por alternativas leves |

---

## 6. Android: Play Console e tracks

Fluxo no Play Console: criar o app, preencher a ficha (descrição, imagens, classificação, política de privacidade, Data Safety), enviar o AAB para um track e promover entre tracks.

| Track | Público | Revisão | Uso |
|---|---|---|---|
| Internal testing | Até 100 testadores por e-mail | Quase imediata | Validação rápida de cada build |
| Closed testing | Listas ou grupos do Google | Sim | Beta com grupo conhecido |
| Open testing | Qualquer usuário pela Play Store | Sim | Beta público |
| Production | Todos | Sim | Lançamento, com rollout por percentual |

Pontos de atenção:

- Contas pessoais novas precisam cumprir o requisito de teste fechado (número mínimo de testadores por período) antes da produção; confira a política atual do Google.
- Declare o `targetSdk` exigido pela Play (sobe todo ano); `flutter.targetSdkVersion` acompanha o Flutter, mas atualize o Flutter regularmente.
- Preencha a declaração de Data Safety de acordo com os SDKs usados (Analytics, Crashlytics, Ads).
- Permissões sensíveis (localização em background, SMS, foreground service types) exigem formulário de justificativa.

---

## 7. iOS: Xcode, certificados e provisioning

### 7.1 Conceitos

| Item | Função |
|---|---|
| Apple Developer Program | Conta paga necessária para distribuir |
| Bundle Identifier | ID único do app (`com.exemplo.app`) |
| Certificado de distribuição | Prova que o desenvolvedor assina o app (par de chaves) |
| App ID e capabilities | Push, App Groups, Sign in with Apple, etc. |
| Provisioning profile | Liga App ID + certificado + (devices em dev/ad hoc) |
| Entitlements | Permissões do app (push, keychain groups, associated domains) |

Tipos de profile: Development (devices registrados), Ad Hoc (devices registrados, distribuição restrita), App Store (envio à App Store e TestFlight), Enterprise (programa separado).

### 7.2 Configuração no Xcode

Abra `ios/Runner.xcworkspace` (nunca o `.xcodeproj`).

1. Target Runner > Signing & Capabilities.
2. Marque "Automatically manage signing" e escolha o Team: o Xcode cria certificado e profile. Em CI, prefira signing manual com Fastlane Match.
3. Defina o Bundle Identifier e adicione as capabilities necessárias (Push Notifications, Background Modes).
4. Em General, ajuste Display Name, Deployment Target e ícones (`Assets.xcassets/AppIcon`).
5. Confira `Info.plist` para as descrições de uso de permissões; sem elas a Apple rejeita:

```xml
<key>NSCameraUsageDescription</key>
<string>Usamos a câmera para escanear documentos.</string>
<key>NSLocationWhenInUseUsageDescription</key>
<string>Usamos a localização para mostrar lojas próximas.</string>
<key>ITSAppUsesNonExemptEncryption</key>
<false/>
```

`ITSAppUsesNonExemptEncryption` evita a pergunta de conformidade de exportação a cada upload (use `false` apenas se o app só usa criptografia padrão do sistema).

### 7.3 Build e exportação

Alternativas: o app Transporter (GUI) ou `fastlane pilot upload`. A autenticação por API Key do App Store Connect (arquivo `.p8`) é preferível a senha de app, principalmente em CI.

---

## 8. iOS: TestFlight e App Store Connect

Depois do upload, o build passa por processamento (alguns minutos) e aparece no App Store Connect.

| Etapa | Detalhe |
|---|---|
| Processamento | Aguarde o status; erros de ícone, plist ou assinatura chegam por e-mail |
| Testadores internos | Até 100 membros da equipe, sem revisão da Apple |
| Testadores externos | Até 10.000, por convite ou link público; o primeiro build de cada versão passa por revisão beta |
| Validade | Builds do TestFlight expiram em 90 dias |
| Feedback | Testadores enviam capturas e crashes pelo app TestFlight |

Para publicar na App Store:

1. Preencha metadados: nome, subtítulo, descrição, palavras-chave, capturas por tamanho de tela, URL de suporte e política de privacidade.
2. Preencha App Privacy (nutrition labels) de acordo com os SDKs usados.
3. Selecione o build, informe notas de revisão e credenciais de teste se há login.
4. Escolha o modo de liberação: manual, automática após aprovação ou agendada.
5. Habilite "Phased Release for Automatic Updates": liberação gradual em 7 dias (1%, 2%, 5%, 10%, 20%, 50%, 100%), pausável.

Motivos frequentes de rejeição:

| Motivo | Prevenção |
|---|---|
| Login obrigatório sem conta de teste | Forneça usuário e senha nas notas |
| Falta de exclusão de conta (guideline 5.1.1) | Ofereça exclusão dentro do app |
| Sign in with Apple ausente | Obrigatório se há outros logins sociais de terceiros (com exceções) |
| Descrições de permissão vagas | Explique o motivo real em cada `NS...UsageDescription` |
| Conteúdo ou links quebrados | Teste o fluxo completo no build de release |
| Compras fora do IAP | Bens digitais devem usar In-App Purchase |
| Privacy manifest ausente | Inclua `PrivacyInfo.xcprivacy` para APIs de razão obrigatória e SDKs |

---

## 9. Fastlane e Codemagic em resumo

O pipeline completo está no capítulo de CI/CD. Aqui, apenas o que complementa.

### 9.1 Fastlane

Fastlane automatiza assinatura, build e upload; pode ser chamado de qualquer CI.

`android/fastlane/Fastfile`:

```ruby
default_platform(:android)

platform :android do
  desc "Envia o AAB para o track interno"
  lane :internal do
    upload_to_play_store(
      track: "internal",
      aab: "../build/app/outputs/bundle/release/app-release.aab",
      json_key: ENV["PLAY_JSON_KEY_PATH"],
      skip_upload_metadata: true,
      skip_upload_images: true,
      skip_upload_screenshots: true
    )
  end

  lane :promote do
    upload_to_play_store(
      track: "internal",
      track_promote_to: "production",
      rollout: "0.1",
      json_key: ENV["PLAY_JSON_KEY_PATH"],
      skip_upload_aab: true
    )
  end
end
```

`match` guarda certificados e profiles criptografados em um repositório git privado (ou bucket), mantendo a equipe e o CI sincronizados.

### Mini-projeto: Lane Fastlane de release

Objetivo: uma lane que valida a versão, compila o AAB ofuscado e envia ao track interno em um comando.

`android/Gemfile`:

```ruby
source "https://rubygems.org"
gem "fastlane"
```

`android/fastlane/Appfile`:

```ruby
json_key_file(ENV["PLAY_JSON_KEY_PATH"])
package_name("com.exemplo.app")
```

`android/fastlane/Fastfile` (a lane `release_internal` complementa as anteriores):

```ruby
default_platform(:android)

platform :android do
  desc "Compila o AAB ofuscado e envia ao track interno"
  lane :release_internal do |options|
    UI.user_error!("Defina PLAY_JSON_KEY_PATH") unless ENV["PLAY_JSON_KEY_PATH"]
    UI.user_error!("Falta android/key.properties") unless File.exist?("../key.properties")

    # sh roda em android/fastlane; o projeto Flutter fica dois níveis acima
    sh("cd ../.. && flutter build appbundle --release " \
       "--obfuscate --split-debug-info=build/symbols/android")

    upload_to_play_store(
      track: "internal",
      aab: "../../build/app/outputs/bundle/release/app-release.aab",
      release_status: options[:draft] ? "draft" : "completed",
      skip_upload_metadata: true,
      skip_upload_images: true,
      skip_upload_screenshots: true
    )
  end

  error do |lane, exception|
    UI.error("Lane #{lane} falhou: #{exception.message}")
  end
end
```

Como rodar:

```bash
cd android
bundle install
export PLAY_JSON_KEY_PATH=/caminho/seguro/play-service-account.json
bundle exec fastlane release_internal draft:true   # rascunho, sem publicar
bundle exec fastlane release_internal              # envia ao track interno
```

O que observar: sem as variáveis o `user_error!` interrompe antes do build; com `draft:true` o upload aparece como rascunho no Play Console para conferência. O `versionCode` precisa ter subido (veja o mini-projeto de bump), senão a Play rejeita o envio.

### 9.2 Codemagic

| Critério | GitHub Actions | Codemagic | Fastlane |
|---|---|---|---|
| Natureza | CI genérico | CI focado em Flutter | Ferramenta de automação (roda em qualquer CI) |
| Runner macOS | Sim (custo por minuto maior) | Sim, gerenciado | Depende do CI |
| Assinatura iOS | Manual ou Match | Integrada | Match |
| Melhor para | Monorepo com outros fluxos | Times pequenos, setup rápido | Controle fino e reuso entre CIs |

---

## 10. Monitoramento de erros

Sem monitoramento, você só descobre falhas pelas avaliações da loja. Capture três classes de erro: exceções do framework, erros assíncronos fora do framework e crashes nativos.

### 10.1 Firebase Crashlytics

A configuração base do Firebase está no capítulo de Firebase. Aqui, a captura completa:

```yaml
dependencies:
  firebase_core: ^3.0.0        # confira as versões atuais
  firebase_crashlytics: ^4.0.0
```

```dart
import 'dart:isolate';
import 'dart:ui';

import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_crashlytics/firebase_crashlytics.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp();

  // Desativa a coleta em debug
  await FirebaseCrashlytics.instance
      .setCrashlyticsCollectionEnabled(!kDebugMode);

  // 1. Erros do framework Flutter (build, layout, render)
  FlutterError.onError = FirebaseCrashlytics.instance.recordFlutterFatalError;

  // 2. Erros assíncronos e da plataforma fora do framework
  PlatformDispatcher.instance.onError = (error, stack) {
    FirebaseCrashlytics.instance.recordError(error, stack, fatal: true);
    return true;
  };

  // 3. Erros em isolates
  Isolate.current.addErrorListener(RawReceivePort((pair) async {
    final List<dynamic> errorAndStack = pair as List<dynamic>;
    await FirebaseCrashlytics.instance.recordError(
      errorAndStack.first,
      errorAndStack.last as StackTrace?,
      fatal: true,
    );
  }).sendPort);

  runApp(const MyApp());
}
```

Para iOS, garanta que o script de upload de dSYM está na fase de build do Runner (o FlutterFire CLI o configura) e envie os símbolos Dart se usa `--obfuscate`.

### 10.2 Sentry

O Sentry agrega captura automática, breadcrumbs, performance tracing e source context.

```yaml
dependencies:
  sentry_flutter: ^8.0.0   # confira a versão atual
```

```dart
import 'package:flutter/material.dart';
import 'package:sentry_flutter/sentry_flutter.dart';

Future<void> main() async {
  await SentryFlutter.init(
    (options) {
      options.dsn = const String.fromEnvironment('SENTRY_DSN');
      options.environment = const String.fromEnvironment('ENV', defaultValue: 'dev');
      options.release = 'meu_app@2.4.1+57';
      options.tracesSampleRate = 0.2;      // amostra de performance
      options.profilesSampleRate = 0.1;
      options.sendDefaultPii = false;      // não enviar dados pessoais
      options.attachScreenshot = true;
      options.beforeSend = (event, hint) {
        // Filtre ruído ou dados sensíveis antes do envio
        if (event.throwable is SocketExceptionLike) return null;
        return event;
      };
    },
    appRunner: () => runApp(SentryWidget(child: const MyApp())),
  );
}

class SocketExceptionLike implements Exception {}
```

### 10.3 Crashlytics ou Sentry

| Critério | Crashlytics | Sentry |
|---|---|---|
| Custo | Gratuito | Plano gratuito limitado; pago por volume |
| Integração Firebase | Nativa (Analytics, alertas, Remote Config) | Independente |
| Performance e tracing | Via Firebase Performance (separado) | Incluído |
| Breadcrumbs e contexto | Básico (logs, keys) | Rico (cliques, navegação, HTTP) |
| Multiplataforma (web, desktop) | Mobile e web limitado | Amplo |
| Self-hosting | Não | Sim |
| Desofuscação | Upload de símbolos | Upload via `sentry_dart_plugin` |

Os dois podem coexistir, mas dobra a coleta e o ruído; escolha um como fonte principal. Defina um alerta (e-mail, Slack) para novas issues e regressões, e acompanhe a métrica de crash-free users e crash-free sessions por versão.

### Mini-projeto: Captura global de erros

Objetivo: um ponto único de captura (framework, assíncrono e zona) por trás de uma interface, para trocar Crashlytics por Sentry sem mexer no app e testar sem backend.

`lib/error_reporting.dart`:

```dart
import 'dart:async';
import 'dart:ui';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

abstract interface class ErrorReporter {
  Future<void> record(Object error, StackTrace stack, {bool fatal = false});
}

/// Troque por um adaptador de Crashlytics ou Sentry em produção.
class ConsoleReporter implements ErrorReporter {
  @override
  Future<void> record(Object error, StackTrace stack,
      {bool fatal = false}) async {
    debugPrint('[REPORT fatal=$fatal] $error\n$stack');
  }
}

void bootstrap(ErrorReporter reporter, Widget Function() app) {
  runZonedGuarded(() {
    // ensureInitialized e runApp precisam estar na MESMA zona
    WidgetsFlutterBinding.ensureInitialized();

    FlutterError.onError = (details) {
      FlutterError.presentError(details); // mantém o log no console
      reporter.record(details.exception,
          details.stack ?? StackTrace.current, fatal: true);
    };

    PlatformDispatcher.instance.onError = (error, stack) {
      reporter.record(error, stack, fatal: true);
      return true; // marcado como tratado
    };

    runApp(app());
  }, (error, stack) => reporter.record(error, stack, fatal: true));
}
```

Adaptadores de uma linha (em `main.dart`, depois de inicializar o SDK):

```dart
class CrashlyticsReporter implements ErrorReporter {
  @override
  Future<void> record(Object e, StackTrace s, {bool fatal = false}) =>
      FirebaseCrashlytics.instance.recordError(e, s, fatal: fatal);
}

class SentryReporter implements ErrorReporter {
  @override
  Future<void> record(Object e, StackTrace s, {bool fatal = false}) =>
      Sentry.captureException(e, stackTrace: s);
}
```

`lib/main.dart` (tela de teste):

```dart
import 'package:flutter/material.dart';

import 'error_reporting.dart';

void main() => bootstrap(ConsoleReporter(), () => const MaterialApp(home: Lab()));

class Lab extends StatelessWidget {
  const Lab({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              ElevatedButton(
                onPressed: () => throw StateError('erro no callback'),
                child: const Text('Erro síncrono (framework)'),
              ),
              ElevatedButton(
                onPressed: () => Future.delayed(
                  const Duration(milliseconds: 200),
                  () => throw Exception('erro assíncrono solto'),
                ),
                child: const Text('Erro assíncrono'),
              ),
            ],
          ),
        ),
      );
}
```

Como rodar: `flutter run` e toque nos dois botões. O que observar: ambos aparecem no console como `[REPORT fatal=true]` com stack trace. O primeiro passa por `FlutterError.onError`; o segundo, por `PlatformDispatcher.onError` (a zona fica como rede de segurança). Em produção, use `--obfuscate` e envie os símbolos, ou os traces chegarão ilegíveis.

---

## 11. Analytics e métricas

Analytics responde "o que os usuários fazem"; crash reporting responde "o que quebra". Use Firebase Analytics (GA4) para eventos de produto.

Boas práticas:

- Defina um plano de eventos (nome, parâmetros, objetivo) antes de instrumentar; nomes em `snake_case`, até 40 caracteres.
- Use eventos recomendados (`login`, `sign_up`, `purchase`) para aproveitar relatórios prontos.
- Abstraia o provedor (interface `AnalyticsService`) para trocar de ferramenta e para mockar nos testes.
- Respeite consentimento: LGPD/GDPR e o App Tracking Transparency do iOS; desative a coleta até o usuário aceitar com `setAnalyticsCollectionEnabled(false)`.
- Nunca envie dados pessoais identificáveis em parâmetros.
- Métricas-chave de saúde: crash-free users (alvo acima de 99,5%), ANR rate (Play Vitals), tempo de inicialização, retenção D1/D7, conversão dos funis.

Android Vitals (Play Console) e o painel de métricas do Xcode Organizer fornecem dados de ANR, travamentos e consumo de bateria sem SDK adicional.

---

## 12. Remote Config e feature flags

Feature flags separam deploy de release: o código entra em produção desligado e é ativado remotamente, para um percentual ou segmento, sem passar pela loja.

```yaml
dependencies:
  firebase_remote_config: ^5.0.0   # confira a versão atual
```

```dart
import 'package:firebase_remote_config/firebase_remote_config.dart';
import 'package:flutter/foundation.dart';

class FeatureFlags {
  FeatureFlags(this._rc);
  final FirebaseRemoteConfig _rc;

  static Future<FeatureFlags> init() async {
    final rc = FirebaseRemoteConfig.instance;
    await rc.setConfigSettings(RemoteConfigSettings(
      fetchTimeout: const Duration(seconds: 10),
      minimumFetchInterval:
          kDebugMode ? Duration.zero : const Duration(hours: 1),
    ));
    await rc.setDefaults(const {
      'new_checkout_enabled': false,
      'min_supported_version': '1.0.0',
      'promo_banner_text': '',
    });
    try {
      await rc.fetchAndActivate();
    } catch (_) {
      // Falha de rede: segue com defaults ou valores em cache
    }
    return FeatureFlags(rc);
  }

  bool get newCheckout => _rc.getBool('new_checkout_enabled');
  String get minVersion => _rc.getString('min_supported_version');
}
```

| Uso | Exemplo |
|---|---|
| Release dark | Código entregue desligado, ligado depois |
| Rollout percentual | 5% dos usuários veem a nova tela |
| Kill switch | Desligar funcionalidade com bug sem hotfix |
| Experimentos A/B | Firebase A/B Testing sobre Remote Config |
| Atualização forçada | Versão mínima suportada |
| Configuração operacional | URLs, limites, textos promocionais |

Cuidados: flags têm custo de manutenção; remova-as após a estabilização (data limite no ticket). Valores do Remote Config são públicos para quem inspeciona o app; nunca coloque segredos. Sempre defina um valor padrão seguro no app para o caso de falha de rede. Alternativas: LaunchDarkly, Unleash, Statsig, ou um endpoint próprio.

### Mini-projeto: Feature flag com fallback local

Objetivo: flags com defaults seguros embutidos, fonte remota substituível e comportamento garantido quando a rede falha ou demora.

`lib/flags.dart`:

```dart
import 'dart:async';

abstract interface class FlagSource {
  Future<Map<String, Object>> fetch();
}

class FeatureFlags {
  FeatureFlags(this._source);

  /// Valores seguros: o que o app faz se nada chegar da rede.
  static const defaults = <String, Object>{
    'new_checkout_enabled': false,
    'promo_banner_text': '',
  };

  final FlagSource _source;
  Map<String, Object> _values = defaults;

  Future<void> load({Duration timeout = const Duration(seconds: 3)}) async {
    try {
      final remote = await _source.fetch().timeout(timeout);
      _values = {...defaults, ...remote};
    } catch (_) {
      _values = defaults; // rede, timeout ou parse: segue com o padrão
    }
  }

  bool flag(String key) => (_values[key] ?? defaults[key]) == true;
  String text(String key) => (_values[key] ?? defaults[key] ?? '').toString();
}
```

Adaptador de Remote Config (usa o `firebase_remote_config` da seção anterior):

```dart
class RemoteConfigSource implements FlagSource {
  @override
  Future<Map<String, Object>> fetch() async {
    final rc = FirebaseRemoteConfig.instance;
    await rc.fetchAndActivate();
    return {
      'new_checkout_enabled': rc.getBool('new_checkout_enabled'),
      'promo_banner_text': rc.getString('promo_banner_text'),
    };
  }
}
```

`test/flags_test.dart`:

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:meu_app/flags.dart';

class _Fake implements FlagSource {
  _Fake(this.run);
  final Future<Map<String, Object>> Function() run;
  @override
  Future<Map<String, Object>> fetch() => run();
}

void main() {
  test('usa o valor remoto quando disponível', () async {
    final f = FeatureFlags(_Fake(() async => {'new_checkout_enabled': true}));
    await f.load();
    expect(f.flag('new_checkout_enabled'), isTrue);
  });

  test('cai no default quando a rede falha', () async {
    final f = FeatureFlags(_Fake(() async => throw Exception('offline')));
    await f.load();
    expect(f.flag('new_checkout_enabled'), isFalse);
  });

  test('cai no default no timeout', () async {
    final f = FeatureFlags(_Fake(
      () => Completer<Map<String, Object>>().future, // nunca completa
    ));
    await f.load(timeout: const Duration(milliseconds: 50));
    expect(f.flag('new_checkout_enabled'), isFalse);
  });
}
```

Adicione `import 'dart:async';` ao teste (usa `Completer`) e troque `meu_app` pelo nome do seu pacote. Como verificar: `flutter test test/flags_test.dart`. O que observar: o kill switch só funciona se o default for o estado seguro (desligado); o timeout curto impede que a flag atrase a abertura do app.

---

## 13. Rollout gradual e hotfix

### 13.1 Rollout gradual

| Plataforma | Mecanismo | Passos típicos |
|---|---|---|
| Android | Staged rollout por percentual no Production | 1% > 5% > 20% > 50% > 100% |
| iOS | Phased release (7 dias) | Automático, pausável |
| Ambos | Feature flag | Percentual por usuário, independente da loja |

Processo recomendado:

1. Publique em Internal e Closed testing; valide no release real (ofuscado, minificado).
2. Inicie a produção com 1% a 5%.
3. Observe 24 a 48 h: crash-free users, ANR, erros novos no Crashlytics/Sentry, avaliações, métricas de funil.
4. Avance por etapas se os indicadores se mantiverem; pause ou interrompa o rollout se houver regressão.

No Play Console é possível interromper (halt) um rollout, mas não é possível reverter para a versão anterior: a correção é publicar um novo build com versionCode maior. No iOS, é possível pausar o phased release (usuários que já atualizaram permanecem), e remover da venda a versão se necessário.

Gatilhos de parada sugeridos:

| Indicador | Limite de exemplo |
|---|---|
| Crash-free users | Abaixo de 99% |
| ANR rate | Acima de 0,47% (limite ruim do Play Vitals) |
| Novo erro fatal | Afeta mais de 0,5% dos usuários |
| Avaliação média da versão | Queda abrupta ou muitos relatos do mesmo problema |

### 13.2 Hotfix

Fluxo para correção urgente:

```bash
git checkout -b hotfix/2.4.2 v2.4.1
# corrija, teste e aumente a versão
# pubspec.yaml: version: 2.4.2+58
git commit -am "fix: corrige crash no checkout"
git tag v2.4.2
flutter build appbundle --release --obfuscate --split-debug-info=build/symbols/2.4.2
```

Depois, faça merge do hotfix de volta para a branch principal.

Opções de resposta, da mais rápida para a mais lenta:

| Opção | Tempo | Quando |
|---|---|---|
| Kill switch por Remote Config | Minutos | O problema está atrás de uma flag |
| Pausar/interromper rollout | Minutos | Impedir que mais usuários recebam o build ruim |
| Novo build com aprovação acelerada (Apple: "Expedited review") | Horas | Bug crítico no iOS |
| Atualização forçada (versão mínima) | Horas | Versões antigas inseguras ou incompatíveis com o backend |
| Build novo pela esteira normal | 1 a 3 dias | Correções comuns |

Código que atualiza sem a loja (Shorebird code push para Dart) existe como solução de terceiros; avalie contra as políticas da Apple e do Google e use para correções, não para mudar o propósito do app.

### Mini-projeto: Gate de release

Objetivo: um script que bloqueia o início do rollout se algum pré-requisito do checklist não estiver cumprido.

`tool/release_gate.sh`:

```bash
#!/usr/bin/env bash
set -uo pipefail

fail=0
check() { # descrição, comando...
  local desc=$1; shift
  if "$@" >/dev/null 2>&1; then echo "[ok]    $desc"
  else echo "[FALHA] $desc"; fail=1; fi
}

full=$(grep -m1 '^version:' pubspec.yaml | awk '{print $2}')
name=${full%%+*}
build=${full##*+}
prev_tag=$(git describe --tags --abbrev=0 "v$name^" 2>/dev/null || true)

check "árvore git limpa"                 test -z "$(git status --porcelain)"
check "tag v$name existe"                git rev-parse "v$name"
check "tag aponta para o commit atual"   test "$(git rev-parse "v$name^{commit}")" = "$(git rev-parse HEAD)"
check "CHANGELOG cita $name"             grep -q "$name" CHANGELOG.md
check "símbolos arquivados"              test -d "build/symbols"
check "AAB gerado"                       test -f build/app/outputs/bundle/release/app-release.aab
check "sem key.properties versionado"    test -z "$(git ls-files | grep -E 'key\.properties$|\.jks$')"

if [ -n "$prev_tag" ]; then
  prev_build=$(git show "$prev_tag:pubspec.yaml" | grep -m1 '^version:' | sed 's/.*+//')
  check "build $build > build anterior $prev_build" test "$build" -gt "$prev_build"
fi

if [ $fail -ne 0 ]; then echo "Gate reprovado: não inicie o rollout."; exit 1; fi
echo "Gate aprovado: inicie com 1% a 5% e observe 24 a 48 h."
```

Como rodar: `chmod +x tool/release_gate.sh && ./tool/release_gate.sh`. O que observar: rode logo após o bump e o build (deve reprovar até existir tag, commit e CHANGELOG) e de novo depois de cumprir tudo (aprovado). Use no CI como último passo antes da promoção; o código de saída 1 interrompe o pipeline.

---

## 14. Projeto: Pipeline de release de ponta a ponta

Objetivo: juntar versionamento automático, flavor de produção, build assinado e ofuscado, monitoramento de erros e kill switch em um app de exemplo (`release_lab`), com um único comando de release. Reaproveita o `tool/bump_version.dart` do mini-projeto da seção 2 e os `productFlavors` (`dev`/`prod`) da seção 3.

```text
release_lab/
  pubspec.yaml
  tool/bump_version.dart      (seção 2)
  tool/release.dart           (orquestrador)
  lib/config.dart
  lib/flags.dart
  lib/bootstrap.dart
  lib/main.dart
```

`pubspec.yaml` (trechos):

```yaml
name: release_lab
version: 1.0.0+1

dependencies:
  flutter:
    sdk: flutter
  sentry_flutter: ^8.0.0   # confira a versão atual

dev_dependencies:
  sentry_dart_plugin: ^2.0.0

sentry:
  upload_debug_symbols: true
  symbols_path: build/symbols
  project: release-lab
  org: minha-org
```

`lib/config.dart` (tudo vem do build, nada é editado à mão):

```dart
class AppConfig {
  static const env = String.fromEnvironment('ENV', defaultValue: 'dev');
  static const version =
      String.fromEnvironment('APP_VERSION', defaultValue: '0.0.0+0');
  static const sentryDsn = String.fromEnvironment('SENTRY_DSN');
  static const flagsUrl = String.fromEnvironment('FLAGS_URL');

  static String get name => version.split('+').first;
  static String get build => version.contains('+') ? version.split('+').last : '0';
  static String get release => 'release_lab@$version';
  static bool get isProd => env == 'prod';
}
```

`lib/flags.dart` (endpoint JSON simples; troque por Remote Config se já usa Firebase):

```dart
import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'config.dart';

class Flags {
  Flags._(this._v);
  static const _defaults = <String, bool>{'new_home': false};
  final Map<String, bool> _v;

  static Future<Flags> load() async {
    if (AppConfig.flagsUrl.isEmpty) return Flags._(_defaults);
    final client = HttpClient()..connectionTimeout = const Duration(seconds: 3);
    try {
      final req = await client.getUrl(Uri.parse(AppConfig.flagsUrl));
      final res = await req.close().timeout(const Duration(seconds: 3));
      final json = jsonDecode(await res.transform(utf8.decoder).join())
          as Map<String, dynamic>;
      return Flags._({
        ..._defaults,
        for (final e in json.entries)
          if (e.value is bool) e.key: e.value as bool,
      });
    } catch (_) {
      return Flags._(_defaults); // falha de rede: default seguro
    } finally {
      client.close();
    }
  }

  bool operator [](String key) => _v[key] ?? _defaults[key] ?? false;
}
```

`lib/bootstrap.dart`:

```dart
import 'package:flutter/widgets.dart';
import 'package:sentry_flutter/sentry_flutter.dart';

import 'config.dart';

Future<void> bootstrap(Widget Function() app) async {
  if (AppConfig.sentryDsn.isEmpty) {
    WidgetsFlutterBinding.ensureInitialized();
    runApp(app()); // dev local: sem envio
    return;
  }
  await SentryFlutter.init(
    (o) {
      o.dsn = AppConfig.sentryDsn;
      o.environment = AppConfig.env;
      o.release = AppConfig.release;
      o.dist = AppConfig.build;      // casa o evento com o build exato
      o.tracesSampleRate = AppConfig.isProd ? 0.1 : 1.0;
      o.sendDefaultPii = false;
    },
    appRunner: () => runApp(SentryWidget(child: app())),
  );
}
```

`lib/main.dart`:

```dart
import 'package:flutter/material.dart';

import 'bootstrap.dart';
import 'config.dart';
import 'flags.dart';

Future<void> main() async {
  final flags = await Flags.load();
  await bootstrap(() => MaterialApp(
        debugShowCheckedModeBanner: !AppConfig.isProd,
        home: Home(flags: flags),
      ));
}

class Home extends StatelessWidget {
  const Home({super.key, required this.flags});
  final Flags flags;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: Text('release_lab ${AppConfig.name}')),
        body: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text('Ambiente: ${AppConfig.env}  build ${AppConfig.build}'),
              Text(flags['new_home'] ? 'Home nova' : 'Home atual'),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: () => throw StateError('crash de teste do release'),
                child: const Text('Gerar erro de teste'),
              ),
            ],
          ),
        ),
      );
}
```

`tool/release.dart` (orquestrador):

```dart
import 'dart:convert';
import 'dart:io';

Future<void> run(String exe, List<String> args) async {
  stdout.writeln('\$ $exe ${args.join(' ')}');
  final p = await Process.start(exe, args,
      mode: ProcessStartMode.inheritStdio, runInShell: Platform.isWindows);
  final code = await p.exitCode;
  if (code != 0) {
    stderr.writeln('Falhou ($code): $exe');
    exit(code);
  }
}

String readVersion() => RegExp(r'^version:\s*(\S+)', multiLine: true)
    .firstMatch(File('pubspec.yaml').readAsStringSync())!
    .group(1)!;

/// Uso: dart run tool/release.dart [major|minor|patch]
Future<void> main(List<String> args) async {
  final part = args.isNotEmpty ? args.first : 'patch';
  final env = Platform.environment;

  if (!File('android/key.properties').existsSync()) {
    stderr.writeln('Falta android/key.properties');
    exit(1);
  }
  final dirty = (await Process.run('git', ['status', '--porcelain']))
      .stdout
      .toString()
      .trim();
  if (dirty.isNotEmpty) {
    stderr.writeln('Árvore git suja; faça commit antes.');
    exit(1);
  }

  await run('dart', ['run', 'tool/bump_version.dart', part]);
  final version = readVersion(); // ex.: 1.0.1+2
  final name = version.split('+').first;

  await run('flutter', [
    'build', 'appbundle', '--release', '--flavor', 'prod',
    '--obfuscate', '--split-debug-info=build/symbols',
    '--dart-define=ENV=prod',
    '--dart-define=APP_VERSION=$version',
    '--dart-define=SENTRY_DSN=${env['SENTRY_DSN'] ?? ''}',
    '--dart-define=FLAGS_URL=${env['FLAGS_URL'] ?? ''}',
  ]);

  if (env['SENTRY_AUTH_TOKEN'] != null) {
    await run('dart', ['run', 'sentry_dart_plugin']);
  } else {
    stdout.writeln('SENTRY_AUTH_TOKEN ausente: símbolos NÃO enviados.');
  }

  // Arquiva os símbolos e registra o que foi gerado
  final out = Directory('build/release/$name')..createSync(recursive: true);
  // Cópia em Dart puro: `cp -r` não existe no PowerShell/cmd
  for (final f in Directory('build/symbols').listSync(recursive: true)) {
    if (f is! File) continue;
    final dest = File('${out.path}/symbols/${f.path.substring('build/symbols/'.length)}');
    dest.parent.createSync(recursive: true);
    f.copySync(dest.path);
  }
  File('${out.path}/manifest.json').writeAsStringSync(
    const JsonEncoder.withIndent('  ').convert({
      'version': version,
      'aab': 'build/app/outputs/bundle/prodRelease/app-prod-release.aab',
      'builtAt': DateTime.now().toUtc().toIso8601String(),
    }),
  );

  await run('git', ['commit', '-am', 'release: v$name']);
  await run('git', ['tag', 'v$name']);
  stdout.writeln('Release v$name pronto. Próximo: Fastlane e rollout gradual.');
}
```

Como rodar e verificar:

```bash
export SENTRY_DSN=https://...@o0.ingest.sentry.io/0
export SENTRY_AUTH_TOKEN=...            # opcional: envia os símbolos
export FLAGS_URL=https://exemplo.com/flags.json   # ex.: {"new_home": false}

dart run tool/release.dart patch
./tool/release_gate.sh                  # gate da seção 13
cd android && bundle exec fastlane release_internal draft:true
```

O que observar:

1. `pubspec.yaml` sobe de `1.0.0+1` para `1.0.1+2` e a tag `v1.0.1` aponta para o commit de release.
2. O AAB sai de `prodRelease`, assinado, e `build/release/1.0.1/` guarda símbolos e manifesto.
3. Instale o app e toque em "Gerar erro de teste": o evento chega ao Sentry com `release=release_lab@1.0.1+2`, `dist=2`, `environment=prod` e stack trace legível.
4. Publique `{"new_home": true}` em `FLAGS_URL`, reabra o app e veja "Home nova"; derrube o endpoint e veja o app voltar a "Home atual" sem travar.
5. Pare o rollout simulado: com `new_home` como kill switch, desligue a flag e confirme o efeito sem nova publicação.

Extensões: rodar `release.dart` no CI a partir da tag, enviar o `manifest.json` como artefato e trocar `Flags` pelo adaptador de Remote Config da seção 12.

---

## 15. Erros comuns

| Erro | Causa | Solução |
|---|---|---|
| `Version code X has already been used` | `versionCode` repetido | Incrementar o build number |
| Release crasha, debug funciona | R8 removeu classes usadas por reflexão | Regras `keep` no `proguard-rules.pro`; testar release |
| Stack traces ilegíveis | Ofuscação sem símbolos | Guardar e enviar `--split-debug-info` por versão |
| Upload rejeitado: assinado com chave errada | Keystore diferente do cadastrado | Usar a upload key correta ou solicitar reset |
| Login Google falha só em produção | SHA-1 da app signing key não cadastrada no Firebase | Adicionar os fingerprints do Play App Signing |
| `No signing certificate "iOS Distribution" found` | Certificado ausente na máquina/CI | Match ou importar o `.p12` |
| Provisioning profile não inclui a capability | Capability adicionada sem regenerar o profile | Atualizar o App ID e o profile |
| Build iOS sem dSYM no Crashlytics | Fase de upload não configurada | Rodar o script de upload ou `upload-symbols` |
| Rejeição por permissão sem justificativa | `Info.plist` sem `NS...UsageDescription` | Adicionar textos claros |
| Crashlytics sem dados | Coleta desligada, app sem reabrir, init antes do `Firebase.initializeApp` | Reabrir o app após o crash; validar a ordem de inicialização |
| Remote Config não atualiza | `minimumFetchInterval` alto | Reduzir em debug; usar `onConfigUpdated` |
| `runtimeType` quebra a lógica no release | Nomes ofuscados | Não usar nomes de tipo como chave |
| Keystore commitado no git | Falta de `.gitignore` | Rotacionar a chave, remover do histórico, usar secrets |
| AAB acima do limite de tamanho | Assets e bibliotecas pesados | `--analyze-size`, comprimir assets, deferred components |

---

## 16. Checklist de release

Código e versão

- [ ] `version` atualizado no `pubspec.yaml` (nome e build number crescente).
- [ ] CHANGELOG e tag git criados; branch de release congelada.
- [ ] Dependências e SDKs conferidos (`flutter pub outdated`); `targetSdk` e Xcode atendem às exigências das lojas.
- [ ] Testes unitários, de widget e de integração passando no CI.
- [ ] Nenhum segredo, keystore ou `.env` no repositório.

Build

- [ ] Flavor de produção com `applicationId` e bundle id corretos e endpoints de produção.
- [ ] Android: AAB assinado com a upload key, `minify` e `shrinkResources` ativos, regras `keep` validadas.
- [ ] iOS: `.ipa` com signing de distribuição, capabilities e `Info.plist` com descrições de permissão.
- [ ] `--obfuscate --split-debug-info` usados e símbolos arquivados por versão.
- [ ] Release testado em dispositivos reais (Android e iOS), não só em debug.

Monitoramento

- [ ] Crashlytics ou Sentry capturando `FlutterError.onError`, `PlatformDispatcher.onError` e isolates.
- [ ] Símbolos Dart, dSYM e `mapping.txt` enviados.
- [ ] Alertas configurados (novas issues, regressões, crash-free abaixo do limite).
- [ ] Eventos de analytics dos fluxos críticos validados no DebugView.
- [ ] Remote Config com valores padrão seguros e kill switch para recursos novos.

Lojas

- [ ] Ficha atualizada: descrição, capturas, notas da versão, política de privacidade.
- [ ] Data Safety (Play) e App Privacy (Apple) coerentes com os SDKs usados.
- [ ] Conta de teste e notas para revisão (iOS), exclusão de conta disponível.
- [ ] Distribuição interna aprovada (Internal testing e TestFlight).

Lançamento

- [ ] Rollout gradual iniciado (1% a 5% no Android, phased release no iOS).
- [ ] Janela de observação definida com responsáveis e gatilhos de parada.
- [ ] Plano de hotfix pronto: kill switch, pausa de rollout, build de correção e atualização forçada.
- [ ] Pós-release: promover para 100%, remover flags obsoletas, registrar lições aprendidas.
