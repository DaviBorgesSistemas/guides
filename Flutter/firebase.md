# 🔥 Guia Completo: Conectar Flutter ao Firebase (Android + Web) — **Kotlin DSL (build.gradle.kts)**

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
