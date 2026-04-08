# Flutter + Firebase — Guia de Configuração e Autenticação

## Índice

- [1. Criar projeto no Firebase](#1-criar-projeto-no-firebase)
- [2. Registrar apps (Android + Web)](#2-registrar-apps-android--web)
- [3. Dependências Flutter](#3-dependências-flutter)
- [4. Configuração automática (FlutterFire CLI)](#4-configuração-automática-flutterfire-cli)
- [5. Inicializar Firebase](#5-inicializar-firebase)
- [6. Configuração Android (Kotlin DSL)](#6-configuração-android-kotlin-dsl)
- [7. Web](#7-web)
- [8. Autenticação com e-mail e senha](#8-autenticação-com-e-mail-e-senha)
- [9. Estrutura de arquivos recomendada](#9-estrutura-de-arquivos-recomendada)
- [10. Erros comuns](#10-erros-comuns)
- [11. Próximos passos](#11-próximos-passos)
  - [11.1 Recuperação de senha](#111-recuperação-de-senha)
  - [11.2 Verificação de e-mail após cadastro](#112-verificação-de-e-mail-após-cadastro)
  - [11.3 StreamBuilder com authStateChanges](#113-streambuilder-com-authstatechanges)
  - [11.4 Integração com Firestore para perfil do usuário](#114-integração-com-firestore-para-perfil-do-usuário)
  - [11.5 Multi-flavors (dev / prod)](#115-multi-flavors-dev--prod)
  - [11.6 Firebase App Check, Crashlytics e Analytics](#116-firebase-app-check-crashlytics-e-analytics)
  - [11.7 CI/CD com GitHub Actions](#117-cicd-com-github-actions)

---

## 1. Criar projeto no Firebase

1. Acesse o Firebase Console
2. Clique em **"Adicionar projeto"**
3. Nomeie (ex: `meu_app_flutter`)
4. (Opcional) Desative o Google Analytics
5. Clique em **Criar**

---

## 2. Registrar apps (Android + Web)

### Android

1. Clique no ícone Android
2. Informe o **Package name** (ex: `com.seuapp.nome`)
3. Baixe o `google-services.json` e coloque em `android/app/google-services.json`

### Web

1. Clique no ícone Web
2. Dê um nome ao app
3. Copie as configurações geradas (serão usadas pelo FlutterFire CLI)

---

## 3. Dependências Flutter

```bash
flutter pub add firebase_core
flutter pub add firebase_auth        # para autenticação
flutter pub add cloud_firestore      # opcional
```

Ou no `pubspec.yaml`:

```yaml
dependencies:
  firebase_core: ^latest
  firebase_auth: ^latest
```

---

## 4. Configuração automática (FlutterFire CLI)

```bash
dart pub global activate flutterfire_cli
flutterfire configure
```

Gera automaticamente o arquivo `lib/firebase_options.dart` com as configurações de todas as plataformas.

---

## 5. Inicializar Firebase

No `main.dart`:

```dart
import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'firebase_options.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );

  runApp(const MyApp());
}
```

---

## 6. Configuração Android (Kotlin DSL)

### Opção moderna — Gradle Plugins DSL (recomendada)

**`android/build.gradle.kts`** (nível projeto):

```kotlin
plugins {
    id("com.android.application") version "8.2.0" apply false
    id("org.jetbrains.kotlin.android") version "1.9.22" apply false
    id("com.google.gms.google-services") version "4.4.1" apply false
}
```

**`android/app/build.gradle.kts`** (nível app):

```kotlin
plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("com.google.gms.google-services")
}

android {
    namespace = "com.seuapp.nome"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.seuapp.nome"
        minSdk = 21
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
    }
}
```

### Opção antiga (não recomendada)

**`android/build.gradle.kts`**:

```kotlin
buildscript {
    dependencies {
        classpath("com.google.gms:google-services:4.4.1")
    }
}
```

**`android/app/build.gradle.kts`**:

```kotlin
apply(plugin = "com.google.gms.google-services")
```

> Use sempre o bloco `plugins {}` com `.kts` — é o padrão moderno do Android e evita conflitos com Groovy.

---

## 7. Web

Se usou `flutterfire configure`, a configuração Web já está incluída no `firebase_options.dart`. Nenhum passo extra é necessário.

Para testar:

```bash
flutter run -d chrome
```

---

## 8. Autenticação com e-mail e senha

### Serviço de autenticação

```dart
import 'package:firebase_auth/firebase_auth.dart';

class AuthService {
  final FirebaseAuth _auth = FirebaseAuth.instance;

  Future<UserCredential> register({
    required String email,
    required String password,
  }) async {
    return await _auth.createUserWithEmailAndPassword(
      email: email,
      password: password,
    );
  }

  Future<UserCredential> login({
    required String email,
    required String password,
  }) async {
    return await _auth.signInWithEmailAndPassword(
      email: email,
      password: password,
    );
  }

  Future<void> logout() async {
    await _auth.signOut();
  }
}
```

### Uso

```dart
// Cadastro
await AuthService().register(
  email: emailController.text.trim(),
  password: passwordController.text.trim(),
);

// Login
await AuthService().login(
  email: emailController.text.trim(),
  password: passwordController.text.trim(),
);

// Logout
await AuthService().logout();
```

### Tratamento de erros

```dart
try {
  await AuthService().login(email: email, password: password);
} on FirebaseAuthException catch (e) {
  print(e.code);
}
```

Códigos comuns:

| Código | Situação |
|---|---|
| `user-not-found` | E-mail não cadastrado |
| `wrong-password` | Senha incorreta |
| `email-already-in-use` | E-mail já registrado |
| `weak-password` | Senha fraca |
| `invalid-email` | Formato de e-mail inválido |

---

## 9. Estrutura de arquivos recomendada

```
lib/
 ├── services/
 │    └── auth_service.dart
 ├── screens/
 │    ├── login_page.dart
 │    └── register_page.dart
 ├── firebase_options.dart
 └── main.dart
```

---

## 10. Erros comuns

| Erro | Causa |
|---|---|
| Build falha no Android | Plugin `google-services` não aplicado |
| `google-services.json` não encontrado | Arquivo no lugar errado (deve estar em `android/app/`) |
| Erro de sintaxe no Gradle | Mistura de Groovy (`.gradle`) com Kotlin (`.kts`) |
| Crash na inicialização | Versões incompatíveis de Gradle / Kotlin / Firebase |

---

## 11. Próximos passos

### 11.1 Recuperação de senha

```dart
Future<void> resetPassword(String email) async {
  await FirebaseAuth.instance.sendPasswordResetEmail(email: email);
}
```

```dart
// Uso
ElevatedButton(
  onPressed: () async {
    try {
      await resetPassword(emailController.text.trim());
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('E-mail de recuperação enviado!')),
      );
    } on FirebaseAuthException catch (e) {
      // e.code: 'user-not-found', 'invalid-email'
      print(e.code);
    }
  },
  child: const Text('Esqueci minha senha'),
)
```

---

### 11.2 Verificação de e-mail após cadastro

```dart
Future<void> register({required String email, required String password}) async {
  final credential = await FirebaseAuth.instance.createUserWithEmailAndPassword(
    email: email,
    password: password,
  );
  await credential.user?.sendEmailVerification();
}
```

Para checar se o usuário verificou o e-mail:

```dart
final user = FirebaseAuth.instance.currentUser;
await user?.reload(); // atualiza o estado local
if (user?.emailVerified == true) {
  // libera acesso
}
```

---

### 11.3 StreamBuilder com authStateChanges

Redireciona automaticamente entre telas conforme o estado de autenticação, sem verificar manualmente em cada tela.

**`main.dart`**:

```dart
void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      home: StreamBuilder<User?>(
        stream: FirebaseAuth.instance.authStateChanges(),
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const CircularProgressIndicator();
          }
          if (snapshot.hasData) {
            return const HomePage();   // usuário logado
          }
          return const LoginPage();    // não autenticado
        },
      ),
    );
  }
}
```

---

### 11.4 Integração com Firestore para perfil do usuário

Adicione a dependência:

```bash
flutter pub add cloud_firestore
```

Salve o perfil logo após o cadastro:

```dart
import 'package:cloud_firestore/cloud_firestore.dart';

Future<void> register({
  required String email,
  required String password,
  required String name,
}) async {
  final credential = await FirebaseAuth.instance.createUserWithEmailAndPassword(
    email: email,
    password: password,
  );

  await FirebaseFirestore.instance
      .collection('users')
      .doc(credential.user!.uid)
      .set({
    'name': name,
    'email': email,
    'createdAt': FieldValue.serverTimestamp(),
  });
}
```

Leitura do perfil:

```dart
final uid = FirebaseAuth.instance.currentUser!.uid;
final doc = await FirebaseFirestore.instance.collection('users').doc(uid).get();
final name = doc.data()?['name'];
```

Regras de segurança recomendadas no Firestore Console:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

### 11.5 Multi-flavors (dev / prod)

Crie dois projetos no Firebase Console (`meu_app_dev` e `meu_app_prod`) e rode o FlutterFire CLI para cada um:

```bash
flutterfire configure --project=meu_app_dev  --out=lib/firebase_options_dev.dart
flutterfire configure --project=meu_app_prod --out=lib/firebase_options_prod.dart
```

Inicialize conforme o flavor:

```dart
// main_dev.dart
void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(options: DefaultFirebaseOptionsDev.currentPlatform);
  runApp(const MyApp());
}

// main_prod.dart
void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(options: DefaultFirebaseOptionsProd.currentPlatform);
  runApp(const MyApp());
}
```

Execute escolhendo o entry point:

```bash
flutter run --target lib/main_dev.dart
flutter run --target lib/main_prod.dart
```

---

### 11.6 Firebase App Check, Crashlytics e Analytics

**App Check** — protege seus backends Firebase contra abuso:

```bash
flutter pub add firebase_app_check
```

```dart
await FirebaseAppCheck.instance.activate(
  androidProvider: AndroidProvider.debug,   // debug
  // androidProvider: AndroidProvider.playIntegrity,  // produção
);
```

**Crashlytics** — rastreia crashes em produção:

```bash
flutter pub add firebase_crashlytics
```

```dart
FlutterError.onError = FirebaseCrashlytics.instance.recordFlutterFatalError;
PlatformDispatcher.instance.onError = (error, stack) {
  FirebaseCrashlytics.instance.recordError(error, stack, fatal: true);
  return true;
};
```

**Analytics** — eventos de uso:

```bash
flutter pub add firebase_analytics
```

```dart
final analytics = FirebaseAnalytics.instance;
await analytics.logLogin(loginMethod: 'email');
await analytics.logEvent(name: 'perfil_atualizado');
```

---

### 11.7 CI/CD com GitHub Actions

Crie `.github/workflows/flutter.yml`:

```yaml
name: Flutter CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.22.0'
          channel: stable

      - name: Instalar dependências
        run: flutter pub get

      - name: Analisar código
        run: flutter analyze

      - name: Rodar testes
        run: flutter test

      - name: Build APK (release)
        env:
          GOOGLE_SERVICES_JSON: ${{ secrets.GOOGLE_SERVICES_JSON }}
        run: |
          echo "$GOOGLE_SERVICES_JSON" | base64 --decode > android/app/google-services.json
          flutter build apk --release
```

> Salve o conteúdo do `google-services.json` em Base64 como secret `GOOGLE_SERVICES_JSON` no repositório (Settings → Secrets and variables → Actions).
