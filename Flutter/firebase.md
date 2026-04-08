# 🔥 Guia Completo: Conectar Flutter ao Firebase (Android + Web) — **Kotlin DSL (build.gradle.kts)**

## Índice

### Parte 1 — Configuração Firebase + Flutter
- [1. Criar projeto no Firebase](#-1-criar-projeto-no-firebase)
- [2. Registrar apps (Android + Web)](#-2-registrar-apps-android--web)
  - [Android](#-android)
  - [Web](#-web)
- [3. Instalar dependências Flutter](#️-3-instalar-dependências-flutter)
- [4. Configuração automática (RECOMENDADO)](#-4-configuração-automática-recomendado)
- [5. Inicializar Firebase](#-5-inicializar-firebase)
- [6. Configuração Android (Kotlin DSL)](#-6--configuração-android-kotlin-dsl)
  - [Opção Moderna (Gradle Plugins DSL)](#-opção-moderna-recomendado--gradle-plugins-dsl)
  - [Opção Antiga (não recomendada)](#️-opção-antiga-não-recomendada--mas-funciona)
- [7. Web](#-7-web)
- [8. Testar](#-8-testar)
- [Boas práticas](#-boas-práticas)
- [Erros comuns](#️-erros-comuns)
- [Dica avançada](#-dica-avançada)

### Parte 2 — Login com Firebase (E-mail/Senha)
- [1. Dependências](#1-dependências)
- [2. Inicializar Firebase](#2-inicializar-firebase)
- [3. Serviço de Autenticação](#3-serviço-de-autenticação)
- [4. Exemplo de Cadastro](#4-exemplo-de-cadastro)
- [5. Exemplo de Login](#5-exemplo-de-login)
- [6. Logout](#6-logout)
- [7. Tratar Erros Comuns](#7-tratar-erros-comuns)
- [8. Estrutura Recomendada](#8-estrutura-recomendada)
- [9. Próximos Passos Recomendados](#9-próximos-passos-recomendados)

---

## 📌 1. Criar projeto no Firebase

1. Acesse o Firebase Console
2. Clique em **“Adicionar projeto”**
3. Nomeie (ex: `meu_app_flutter`)
4. (Opcional) Desative Google Analytics
5. Clique em **Criar**

---

## 📱🌐 2. Registrar apps (Android + Web)

### ➤ Android

1. Clique no ícone Android 🤖
2. Informe:
   - **Package name** (ex: `com.seuapp.nome`)

3. Baixe o arquivo:

   ```
   google-services.json
   ```

4. Coloque em:

   ```
   android/app/google-services.json
   ```

---

### ➤ Web

1. Clique no ícone Web 🌐
2. Dê um nome
3. Copie as configurações do Firebase

---

## ⚙️ 3. Instalar dependências Flutter

```bash
flutter pub add firebase_core
```

Opcional:

```bash
flutter pub add cloud_firestore
flutter pub add firebase_auth
```

---

## 🧠 4. Configuração automática (RECOMENDADO)

```bash
dart pub global activate flutterfire_cli
flutterfire configure
```

Isso cria:

```
lib/firebase_options.dart
```

---

## 🚀 5. Inicializar Firebase

```dart
import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'firebase_options.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );

  runApp(MyApp());
}
```

---

# 📱 6. 🔥 Configuração Android (Kotlin DSL)

Agora a parte que muda 👇

---

## ✅ Opção Moderna (RECOMENDADO — Gradle Plugins DSL)

### 📂 `android/build.gradle.kts` (nível projeto)

```kotlin
plugins {
    id("com.android.application") version "8.2.0" apply false
    id("org.jetbrains.kotlin.android") version "1.9.22" apply false
    id("com.google.gms.google-services") version "4.4.1" apply false
}
```

---

### 📂 `android/app/build.gradle.kts` (nível app)

```kotlin
plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("com.google.gms.google-services") // 🔥 Firebase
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

---

## ⚠️ Opção Antiga (NÃO RECOMENDADA — mas funciona)

### `android/build.gradle.kts`

```kotlin
buildscript {
    dependencies {
        classpath("com.google.gms:google-services:4.4.1")
    }
}
```

### `android/app/build.gradle.kts`

```kotlin
apply(plugin = "com.google.gms.google-services")
```

---

## 🌐 7. Web

Se usou `flutterfire configure` → já está pronto ✅

---

## ✅ 8. Testar

```bash
flutter run -d chrome
flutter run
```

---

## 🧩 Boas práticas

- Use **um único projeto Firebase**
- Separe:
  - `dev`
  - `prod`

- Use:
  - Auth
  - Firestore
  - Storage

---

## ⚠️ Erros comuns

- ❌ Não aplicar o plugin `google-services`
- ❌ Colocar `google-services.json` no lugar errado
- ❌ Misturar Groovy (`.gradle`) com Kotlin (`.kts`)
- ❌ Versões incompatíveis de Gradle / Kotlin

---

## 🚀 Dica avançada

Se quiser deixar nível produção:

- Multi-flavors (`dev`, `prod`)
- CI/CD (GitHub Actions)
- Firebase App Check
- Crashlytics + Analytics

---

💡 **Resumo:**
Se estiver usando `.kts`, use sempre o bloco `plugins {}` — é o padrão moderno do Android.

---
---

# Implementando Login com Firebase (E-mail/Senha) no Flutter

## 1. Dependências

Adicione no `pubspec.yaml`:

```yaml
dependencies:
  firebase_core: ^latest
  firebase_auth: ^latest
```

---

## 2. Inicializar Firebase

No `main.dart`:

```dart
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp();
  runApp(const MyApp());
}
```

---

## 3. Serviço de Autenticação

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

---

## 4. Exemplo de Cadastro

```dart
await AuthService().register(
  email: emailController.text.trim(),
  password: passwordController.text.trim(),
);
```

---

## 5. Exemplo de Login

```dart
await AuthService().login(
  email: emailController.text.trim(),
  password: passwordController.text.trim(),
);
```

---

## 6. Logout

```dart
await AuthService().logout();
```

---

## 7. Tratar Erros Comuns

```dart
try {
  await AuthService().login(email: email, password: password);
} on FirebaseAuthException catch (e) {
  print(e.code);
}
```

Códigos comuns:

* `user-not-found`
* `wrong-password`
* `email-already-in-use`
* `weak-password`
* `invalid-email`

---

## 8. Estrutura Recomendada

```text
lib/
 ├── services/
 │    └── auth_service.dart
 ├── screens/
 │    ├── login_page.dart
 │    └── register_page.dart
 └── main.dart
```

---

## 9. Próximos Passos Recomendados

* Adicionar recuperação de senha (`sendPasswordResetEmail`)
* Implementar verificação de e-mail
* Criar AuthGuard / StreamBuilder para redirecionamento automático
* Integrar com Firestore para perfil do usuário
