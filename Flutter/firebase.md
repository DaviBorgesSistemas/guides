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

- Recuperação de senha com `sendPasswordResetEmail`
- Verificação de e-mail após cadastro
- `StreamBuilder` com `authStateChanges()` para redirecionamento automático
- Integração com Firestore para perfil do usuário
- Multi-flavors (`dev` / `prod`) com projetos Firebase separados
- Firebase App Check, Crashlytics e Analytics para produção
- CI/CD com GitHub Actions
