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
- [10. Projeto: Lista de tarefas em tempo real](#10-projeto-lista-de-tarefas-em-tempo-real)
- [11. Erros comuns](#11-erros-comuns)
- [12. Próximos passos](#12-próximos-passos)
  - [12.1 Recuperação de senha](#121-recuperação-de-senha)
  - [12.2 Verificação de e-mail após cadastro](#122-verificação-de-e-mail-após-cadastro)
  - [12.3 StreamBuilder com authStateChanges](#123-streambuilder-com-authstatechanges)
  - [12.4 Integração com Firestore para perfil do usuário](#124-integração-com-firestore-para-perfil-do-usuário)
  - [12.5 Multi-flavors (dev / prod)](#125-multi-flavors-dev--prod)
  - [12.6 Firebase App Check, Crashlytics e Analytics](#126-firebase-app-check-crashlytics-e-analytics)
  - [12.7 CI/CD com GitHub Actions](#127-cicd-com-github-actions)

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

### Mini-projeto: Login por e-mail com `authStateChanges`

**Objetivo:** cadastrar/entrar com e-mail e senha e ver a tela trocar sozinha conforme o stream de autenticação (sem `Navigator` manual). Reaproveita o `AuthService` acima.

```dart
// lib/screens/auth_demo.dart
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import '../services/auth_service.dart';

class AuthDemo extends StatelessWidget {
  const AuthDemo({super.key});

  @override
  Widget build(BuildContext context) {
    return StreamBuilder<User?>(
      stream: FirebaseAuth.instance.authStateChanges(),
      builder: (context, snap) {
        if (snap.connectionState == ConnectionState.waiting) {
          return const Scaffold(body: Center(child: CircularProgressIndicator()));
        }
        final user = snap.data;
        if (user == null) return const _LoginForm();
        return Scaffold(
          appBar: AppBar(title: const Text('Logado')),
          body: Center(child: Text('Olá, ${user.email}\nuid: ${user.uid}')),
          floatingActionButton: FloatingActionButton(
            onPressed: AuthService().logout,
            child: const Icon(Icons.logout),
          ),
        );
      },
    );
  }
}

class _LoginForm extends StatefulWidget {
  const _LoginForm();
  @override
  State<_LoginForm> createState() => _LoginFormState();
}

class _LoginFormState extends State<_LoginForm> {
  final _email = TextEditingController();
  final _pass = TextEditingController();
  String? _error;

  Future<void> _submit({required bool create}) async {
    setState(() => _error = null);
    final auth = AuthService();
    try {
      final (e, p) = (_email.text.trim(), _pass.text);
      create
          ? await auth.register(email: e, password: p)
          : await auth.login(email: e, password: p);
    } on FirebaseAuthException catch (e) {
      setState(() => _error = e.code);
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
            TextField(controller: _email, decoration: const InputDecoration(labelText: 'E-mail')),
            TextField(controller: _pass, obscureText: true, decoration: const InputDecoration(labelText: 'Senha')),
            if (_error != null) Text(_error!, style: const TextStyle(color: Colors.red)),
            Row(children: [
              TextButton(onPressed: () => _submit(create: false), child: const Text('Entrar')),
              TextButton(onPressed: () => _submit(create: true), child: const Text('Cadastrar')),
            ]),
          ]),
        ),
      );
}
```

**Como rodar:** habilite **E-mail/senha** em Authentication > Sign-in method, use `home: const AuthDemo()` no `MaterialApp` e execute `flutter run -d chrome`.

**O que observar:**
- Cadastrar já loga o usuário: o stream emite e a tela troca sem nenhum `push`.
- Feche e reabra o app: a sessão persiste e o stream emite o usuário de novo.
- Senha errada mostra `invalid-credential` (SDKs recentes unificam `user-not-found` e `wrong-password` para não vazar quais e-mails existem).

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

## 10. Projeto: Lista de tarefas em tempo real

**Objetivo:** app multiusuário em que cada pessoa entra com e-mail/senha e vê apenas suas tarefas, sincronizadas em tempo real, protegidas por regras e executadas nos **emuladores** (Auth + Firestore), sem custo e sem tocar em produção. Reúne os mini-projetos de Auth, CRUD e regras.

### Estrutura

```
tarefas_rt/
 ├── firebase.json
 ├── firestore.rules
 ├── rules_test/
 │    └── tasks.test.mjs
 └── lib/
      ├── main.dart            # init + conexão com emuladores
      ├── auth_gate.dart       # authStateChanges -> Login ou Tarefas
      ├── login_page.dart
      ├── task.dart            # modelo tipado
      ├── tasks_repository.dart
      └── tasks_page.dart
```

### Emuladores e regras

```json
// firebase.json
{
  "firestore": { "rules": "firestore.rules" },
  "emulators": {
    "auth": { "port": 9099 },
    "firestore": { "port": 8080 },
    "ui": { "enabled": true, "port": 4000 }
  }
}
```

```
// firestore.rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /tasks/{id} {
      allow read: if request.auth != null && resource.data.ownerId == request.auth.uid;
      allow create: if request.auth != null
                    && request.resource.data.ownerId == request.auth.uid
                    && request.resource.data.title is string
                    && request.resource.data.title.size() > 0
                    && request.resource.data.title.size() <= 100;
      allow update: if request.auth != null
                    && resource.data.ownerId == request.auth.uid
                    && request.resource.data.ownerId == resource.data.ownerId;
      allow delete: if request.auth != null && resource.data.ownerId == request.auth.uid;
    }
  }
}
```

### main.dart

```dart
import 'dart:io' show Platform;
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'auth_gate.dart';
import 'firebase_options.dart';

const useEmulators = bool.fromEnvironment('EMULATORS', defaultValue: true);

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);

  if (useEmulators) {
    // Emulador Android enxerga o PC em 10.0.2.2
    final host = !kIsWeb && Platform.isAndroid ? '10.0.2.2' : 'localhost';
    await FirebaseAuth.instance.useAuthEmulator(host, 9099);
    FirebaseFirestore.instance.useFirestoreEmulator(host, 8080);
  }
  runApp(const MaterialApp(home: AuthGate()));
}
```

### Modelo e repositório

```dart
// lib/task.dart
import 'package:cloud_firestore/cloud_firestore.dart';

class Task {
  final String id, title, ownerId;
  final bool done;
  const Task({required this.id, required this.title, required this.ownerId, this.done = false});

  factory Task.fromDoc(DocumentSnapshot<Map<String, dynamic>> d) => Task(
        id: d.id,
        title: d['title'] as String,
        ownerId: d['ownerId'] as String,
        done: d['done'] as bool? ?? false,
      );
}
```

```dart
// lib/tasks_repository.dart
import 'package:cloud_firestore/cloud_firestore.dart';
import 'task.dart';

class TasksRepository {
  TasksRepository(this.uid, {FirebaseFirestore? db})
      : _col = (db ?? FirebaseFirestore.instance).collection('tasks');
  final String uid;
  final CollectionReference<Map<String, dynamic>> _col;

  // where(ownerId) é obrigatório: a regra rejeita consultas que poderiam ler docs alheios
  Stream<List<Task>> watch() => _col
      .where('ownerId', isEqualTo: uid)
      .orderBy('createdAt', descending: true)
      .snapshots()
      .map((s) => s.docs.map(Task.fromDoc).toList());

  Future<void> add(String title) => _col.add({
        'title': title.trim(),
        'ownerId': uid,
        'done': false,
        'createdAt': FieldValue.serverTimestamp(),
      });

  Future<void> toggle(Task t) => _col.doc(t.id).update({'done': !t.done});
  Future<void> remove(Task t) => _col.doc(t.id).delete();
}
```

### Telas

```dart
// lib/auth_gate.dart
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import 'login_page.dart';
import 'tasks_page.dart';

class AuthGate extends StatelessWidget {
  const AuthGate({super.key});

  @override
  Widget build(BuildContext context) => StreamBuilder<User?>(
        stream: FirebaseAuth.instance.authStateChanges(),
        builder: (context, snap) {
          if (snap.connectionState == ConnectionState.waiting) {
            return const Scaffold(body: Center(child: CircularProgressIndicator()));
          }
          final user = snap.data;
          return user == null ? const LoginPage() : TasksPage(user: user);
        },
      );
}
```

```dart
// lib/tasks_page.dart
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import 'task.dart';
import 'tasks_repository.dart';

class TasksPage extends StatefulWidget {
  const TasksPage({super.key, required this.user});
  final User user;
  @override
  State<TasksPage> createState() => _TasksPageState();
}

class _TasksPageState extends State<TasksPage> {
  late final _repo = TasksRepository(widget.user.uid);
  final _ctrl = TextEditingController();

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(
          title: Text(widget.user.email ?? 'Tarefas'),
          actions: [IconButton(icon: const Icon(Icons.logout), onPressed: FirebaseAuth.instance.signOut)],
        ),
        body: Column(children: [
          Padding(
            padding: const EdgeInsets.all(12),
            child: TextField(
              controller: _ctrl,
              decoration: const InputDecoration(hintText: 'Nova tarefa'),
              onSubmitted: (v) {
                if (v.trim().isEmpty) return;
                _repo.add(v);
                _ctrl.clear();
              },
            ),
          ),
          Expanded(
            child: StreamBuilder<List<Task>>(
              stream: _repo.watch(),
              builder: (context, snap) {
                if (snap.hasError) return Center(child: Text('${snap.error}'));
                final tasks = snap.data ?? const [];
                return ListView(children: [
                  for (final t in tasks)
                    Dismissible(
                      key: ValueKey(t.id),
                      onDismissed: (_) => _repo.remove(t),
                      child: CheckboxListTile(
                        value: t.done,
                        title: Text(t.title),
                        onChanged: (_) => _repo.toggle(t),
                      ),
                    ),
                ]);
              },
            ),
          ),
        ]),
      );
}
```

`login_page.dart` é o formulário `_LoginForm` do mini-projeto de Auth, renomeado para `LoginPage` e sem o `StreamBuilder` (quem troca de tela é o `AuthGate`).

### Teste das regras

```js
// rules_test/tasks.test.mjs
import { test, before, after } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { collection, addDoc, getDocs, query, where } from 'firebase/firestore';

let env;
before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-tarefas',
    firestore: { rules: readFileSync('../firestore.rules', 'utf8') },
  });
});
after(() => env.cleanup());

test('cria e lista só as próprias tarefas', async () => {
  const db = env.authenticatedContext('ana').firestore();
  await assertSucceeds(addDoc(collection(db, 'tasks'), { title: 'Estudar', ownerId: 'ana' }));
  await assertSucceeds(getDocs(query(collection(db, 'tasks'), where('ownerId', '==', 'ana'))));
  await assertFails(getDocs(collection(db, 'tasks'))); // consulta sem filtro
});

test('não cria tarefa em nome de outro nem com título vazio', async () => {
  const db = env.authenticatedContext('bia').firestore();
  await assertFails(addDoc(collection(db, 'tasks'), { title: 'X', ownerId: 'ana' }));
  await assertFails(addDoc(collection(db, 'tasks'), { title: '', ownerId: 'bia' }));
});
```

### Como rodar

```bash
firebase emulators:start --only auth,firestore       # terminal 1 (UI em localhost:4000)
flutter run -d chrome                                 # terminal 2, usa emuladores por padrão
firebase emulators:exec --only firestore "cd rules_test && node --test"   # regras
flutter run --dart-define=EMULATORS=false             # aponta para o Firebase real
```

### O que observar

- Cadastre dois usuários em abas diferentes: cada um vê só as suas tarefas, e uma tarefa criada aparece na hora na outra aba do mesmo usuário.
- Na UI do emulador (`localhost:4000`) veja os usuários em **Authentication** e os documentos em **Firestore**; "Clear all data" zera tudo.
- Remova o `where('ownerId')` do repositório: a consulta falha com `permission-denied`, pois as regras avaliam a consulta inteira, não cada documento.
- A flag `EMULATORS` deixa claro o ambiente: nunca deixe o padrão em `true` em build de produção.

---

## 11. Erros comuns

| Erro | Causa |
|---|---|
| Build falha no Android | Plugin `google-services` não aplicado |
| `google-services.json` não encontrado | Arquivo no lugar errado (deve estar em `android/app/`) |
| Erro de sintaxe no Gradle | Mistura de Groovy (`.gradle`) com Kotlin (`.kts`) |
| Crash na inicialização | Versões incompatíveis de Gradle / Kotlin / Firebase |

---

## 12. Próximos passos

### 12.1 Recuperação de senha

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

### 12.2 Verificação de e-mail após cadastro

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

### 12.3 StreamBuilder com authStateChanges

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

### 12.4 Integração com Firestore para perfil do usuário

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

### Mini-projeto: CRUD de notas com `StreamBuilder`

**Objetivo:** criar, listar em tempo real, editar e apagar documentos da coleção `notes`.

```dart
// lib/screens/notes_page.dart
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/material.dart';

class NotesPage extends StatefulWidget {
  const NotesPage({super.key});
  @override
  State<NotesPage> createState() => _NotesPageState();
}

class _NotesPageState extends State<NotesPage> {
  final _col = FirebaseFirestore.instance.collection('notes');
  final _ctrl = TextEditingController();

  Future<void> _add() async {
    final text = _ctrl.text.trim();
    if (text.isEmpty) return;
    _ctrl.clear();
    await _col.add({'text': text, 'createdAt': FieldValue.serverTimestamp()});
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notas')),
      body: Column(children: [
        Padding(
          padding: const EdgeInsets.all(12),
          child: TextField(
            controller: _ctrl,
            onSubmitted: (_) => _add(),
            decoration: InputDecoration(
              hintText: 'Nova nota',
              suffixIcon: IconButton(icon: const Icon(Icons.add), onPressed: _add),
            ),
          ),
        ),
        Expanded(
          child: StreamBuilder<QuerySnapshot<Map<String, dynamic>>>(
            stream: _col.orderBy('createdAt', descending: true).snapshots(),
            builder: (context, snap) {
              if (snap.hasError) return Center(child: Text('Erro: ${snap.error}'));
              if (!snap.hasData) return const Center(child: CircularProgressIndicator());
              final docs = snap.data!.docs;
              return ListView(
                children: [
                  for (final d in docs)
                    ListTile(
                      title: Text(d['text'] as String),
                      subtitle: d.metadata.hasPendingWrites ? const Text('enviando...') : null,
                      onTap: () => d.reference.update({'text': '${d['text']} (editada)'}),
                      trailing: IconButton(
                        icon: const Icon(Icons.delete),
                        onPressed: () => d.reference.delete(),
                      ),
                    ),
                ],
              );
            },
          ),
        ),
      ]),
    );
  }
}
```

**Como rodar:** crie o banco em Firestore Database (modo teste) e use `home: const NotesPage()`. Abra o app em dois dispositivos (ou duas abas do Chrome).

**O que observar:**
- Uma nota criada em uma aba aparece na outra sem refresh: `snapshots()` é um stream.
- Desligue a rede e adicione: a nota aparece com "enviando..." (`hasPendingWrites`) e sincroniza ao reconectar.
- `orderBy` combinado com `where` em outro campo exige índice composto; o erro no console traz o link de criação.

### Mini-projeto: Upload ao Storage com barra de progresso

**Objetivo:** enviar um arquivo ao Cloud Storage e acompanhar os bytes transferidos. Para não depender de seletor de arquivos, o exemplo gera 3 MB de dados.

```bash
flutter pub add firebase_storage
```

```dart
// lib/screens/upload_page.dart
import 'dart:typed_data';
import 'package:firebase_storage/firebase_storage.dart';
import 'package:flutter/material.dart';

class UploadPage extends StatefulWidget {
  const UploadPage({super.key});
  @override
  State<UploadPage> createState() => _UploadPageState();
}

class _UploadPageState extends State<UploadPage> {
  double _progress = 0;
  String? _url;

  Future<void> _upload() async {
    final data = Uint8List.fromList(List.generate(3 * 1024 * 1024, (i) => i % 256));
    final ref = FirebaseStorage.instance
        .ref('uploads/demo_${DateTime.now().millisecondsSinceEpoch}.bin');
    final task = ref.putData(data, SettableMetadata(contentType: 'application/octet-stream'));

    task.snapshotEvents.listen((s) {
      if (s.totalBytes > 0) setState(() => _progress = s.bytesTransferred / s.totalBytes);
    });

    try {
      await task;
      final url = await ref.getDownloadURL();
      setState(() => _url = url);
    } on FirebaseException catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.code)));
      }
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Upload')),
        body: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(children: [
            LinearProgressIndicator(value: _progress),
            Text('${(_progress * 100).toStringAsFixed(0)}%'),
            FilledButton(onPressed: _upload, child: const Text('Enviar 3 MB')),
            if (_url != null) SelectableText(_url!),
          ]),
        ),
      );
}
```

**Como rodar:** ative Storage no console; nas regras do Storage use `allow read, write: if request.auth != null;` e faça login antes (mini-projeto de Auth).

**O que observar:**
- `putData` devolve um `UploadTask` que é `Future` e fonte de `snapshotEvents` ao mesmo tempo.
- Sem login (ou com regras fechadas) o erro chega como `unauthorized` em `FirebaseException.code`.
- Use `task.pause()`, `resume()` e `cancel()` para controlar o envio; para imagens reais, troque `putData` por `putFile` com `image_picker`.

### Mini-projeto: Regras de segurança do Firestore testadas no emulador

**Objetivo:** provar com testes automatizados que cada usuário só acessa o próprio documento em `users/{uid}`, sem tocar em produção.

```bash
npm i -g firebase-tools
firebase init emulators     # marque Firestore
mkdir rules_test && cd rules_test && npm init -y && npm i -D @firebase/rules-unit-testing firebase
```

```
// firestore.rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow create, update: if request.auth != null && request.auth.uid == userId
                            && request.resource.data.keys().hasOnly(['name', 'email', 'createdAt']);
      allow delete: if false;
    }
  }
}
```

```js
// rules_test/users.test.mjs
import { test, before, after } from 'node:test';
import { readFileSync } from 'node:fs';
import {
  initializeTestEnvironment, assertSucceeds, assertFails,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';

let env;
before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-rules',
    firestore: { rules: readFileSync('../firestore.rules', 'utf8') },
  });
});
after(() => env.cleanup());

test('dono lê e grava o próprio perfil', async () => {
  const db = env.authenticatedContext('ana').firestore();
  await assertSucceeds(setDoc(doc(db, 'users/ana'), { name: 'Ana', email: 'a@a.com' }));
  await assertSucceeds(getDoc(doc(db, 'users/ana')));
});

test('outro usuário não lê nem grava', async () => {
  const db = env.authenticatedContext('bia').firestore();
  await assertFails(getDoc(doc(db, 'users/ana')));
  await assertFails(setDoc(doc(db, 'users/ana'), { name: 'X' }));
});

test('anônimo é bloqueado, campo extra e delete são rejeitados', async () => {
  await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'users/ana')));
  const db = env.authenticatedContext('ana').firestore();
  await assertFails(setDoc(doc(db, 'users/ana'), { name: 'Ana', admin: true }));
  await assertFails(deleteDoc(doc(db, 'users/ana')));
});
```

**Como rodar:** na raiz do projeto, `firebase emulators:exec --only firestore "cd rules_test && node --test"`.

**O que observar:**
- O prefixo `demo-` no `projectId` garante que nada sai para a nuvem.
- Teste os casos negativos (`assertFails`) com o mesmo cuidado dos positivos: regras abertas demais passam em todos os testes "felizes".
- Com o emulador no ar, o relatório de cobertura das regras fica em `http://localhost:8080/emulator/v1/projects/demo-rules:ruleCoverage.html`.

---

### 12.5 Multi-flavors (dev / prod)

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

### 12.6 Firebase App Check, Crashlytics e Analytics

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

### Mini-projeto: Feature flag com Remote Config e crash de teste no Crashlytics

**Objetivo:** ligar/desligar um banner sem publicar nova versão e verificar que erros chegam ao painel.

```bash
flutter pub add firebase_remote_config firebase_crashlytics
```

```dart
// lib/screens/flags_page.dart
import 'package:firebase_crashlytics/firebase_crashlytics.dart';
import 'package:firebase_remote_config/firebase_remote_config.dart';
import 'package:flutter/material.dart';

class FlagsPage extends StatefulWidget {
  const FlagsPage({super.key});
  @override
  State<FlagsPage> createState() => _FlagsPageState();
}

class _FlagsPageState extends State<FlagsPage> {
  final _rc = FirebaseRemoteConfig.instance;
  bool _ready = false;

  @override
  void initState() {
    super.initState();
    _init();
  }

  Future<void> _init() async {
    await _rc.setConfigSettings(RemoteConfigSettings(
      fetchTimeout: const Duration(seconds: 10),
      minimumFetchInterval: const Duration(minutes: 5), // Duration.zero só em dev
    ));
    await _rc.setDefaults(const {'show_banner': false, 'banner_text': 'Olá!'});
    await _rc.fetchAndActivate();
    _rc.onConfigUpdated.listen((_) async {
      await _rc.activate();
      if (mounted) setState(() {});
    });
    setState(() => _ready = true);
  }

  @override
  Widget build(BuildContext context) {
    if (!_ready) return const Scaffold(body: Center(child: CircularProgressIndicator()));
    return Scaffold(
      appBar: AppBar(title: const Text('Flags')),
      body: Column(children: [
        if (_rc.getBool('show_banner'))
          MaterialBanner(content: Text(_rc.getString('banner_text')), actions: const [SizedBox()]),
        FilledButton(
          onPressed: () => FirebaseCrashlytics.instance.crash(),
          child: const Text('Forçar crash'),
        ),
        OutlinedButton(
          onPressed: () => FirebaseCrashlytics.instance
              .recordError(Exception('erro não fatal'), StackTrace.current, reason: 'teste'),
          child: const Text('Registrar erro não fatal'),
        ),
      ]),
    );
  }
}
```

**Como rodar:** no console, Remote Config > crie `show_banner` (booleano) e `banner_text`; publique. Rode em Android/iOS com `flutter run --release` (Crashlytics não coleta bem com o debugger anexado) e configure `FlutterError.onError` como em 12.6.

**O que observar:**
- Altere `show_banner` para `true` e publique: com `onConfigUpdated` o banner aparece sem reabrir o app.
- `setDefaults` evita tela quebrada se o primeiro fetch falhar (offline).
- O crash só aparece no painel após reabrir o app (o relatório é enviado na próxima inicialização); erros não fatais saem em lote.

---

### 12.7 CI/CD com GitHub Actions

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
