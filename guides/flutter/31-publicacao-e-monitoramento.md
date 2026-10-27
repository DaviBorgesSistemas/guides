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
- [14. Erros comuns](#14-erros-comuns)
- [15. Checklist de release](#15-checklist-de-release)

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

---

## 14. Erros comuns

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

## 15. Checklist de release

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
