# Flutter Modular Enterprise – Guia de Referência

## Índice

- [1. Conceitos fundamentais](#1-conceitos-fundamentais)
- [2. O que é um módulo em Flutter](#2-o-que-é-um-módulo-em-flutter)
- [3. Monorepo sem Melos](#3-monorepo-sem-melos)
- [4. Monorepo com Melos](#4-monorepo-com-melos)
- [5. Exemplo completo: Core + Auth](#5-exemplo-completo-core--auth)
- [6. Versionamento de packages (SemVer)](#6-versionamento-de-packages-semver)
- [7. Lazy loading manual de módulos](#7-lazy-loading-manual-de-módulos)
- [8. Estrutura enterprise](#8-estrutura-enterprise)
- [9. Projeto: App modular com auth, home e settings](#9-projeto-app-modular-com-auth-home-e-settings)
- [10. Regras de ouro](#10-regras-de-ouro)

---

## 1. Conceitos fundamentais

Flutter **não possui lazy loading real de código** no sentido de download sob demanda (como dynamic delivery). O que existe é **lazy loading arquitetural**:

- **Atraso de inicialização:** serviços e dependências só são criados quando a feature é acessada pela primeira vez.
- **Atraso de instanciação:** objetos não são alocados em memória até serem necessários.
- **Isolamento de dependências:** cada módulo gerencia seu próprio ciclo de vida.

> Código pode estar compilado no bundle, mas **estado, serviços e custo de memória só nascem quando necessários**.

Esta arquitetura é adequada para aplicações de longo prazo: fintechs, marketplaces, apps governamentais e produtos com múltiplos times.

---

## 2. O que é um módulo em Flutter

Um módulo é um **package Dart/Flutter independente**, não um framework ou biblioteca de DI. Cada módulo:

- Possui seu próprio `pubspec.yaml`
- Expõe API pública via `lib/<nome>.dart` (barrel file)
- Oculta implementação em `lib/src/`

### Regra crítica de importação

```
✔  import 'package:auth/auth.dart'       ← API pública
✘  import 'package:auth/src/service.dart' ← implementação interna
```

Importar de `src/` cria acoplamento frágil: qualquer refatoração interna quebra quem importa.

### Mini-projeto: Módulo compartilhado com exports controlados

**Objetivo:** ver o barrel file expor só o contrato e esconder a implementação.

```
demo/
 ├─ packages/greeting/
 │   ├─ pubspec.yaml
 │   └─ lib/
 │       ├─ greeting.dart
 │       └─ src/
 │           ├─ greeter.dart
 │           └─ greeter_impl.dart
 └─ app/
     ├─ pubspec.yaml
     └─ bin/main.dart
```

```yaml
# packages/greeting/pubspec.yaml
name: greeting
version: 1.0.0
publish_to: none
environment:
  sdk: ">=3.0.0 <4.0.0"
```

```dart
// packages/greeting/lib/src/greeter.dart
abstract interface class Greeter {
  String greet(String name);
}
```

```dart
// packages/greeting/lib/src/greeter_impl.dart
import 'greeter.dart';

class GreeterImpl implements Greeter {
  @override
  String greet(String name) => 'Olá, $name!';
}

Greeter createGreeter() => GreeterImpl();
```

```dart
// packages/greeting/lib/greeting.dart
export 'src/greeter.dart';
export 'src/greeter_impl.dart' show createGreeter; // expõe só a fábrica
```

```yaml
# app/pubspec.yaml
name: app
publish_to: none
environment:
  sdk: ">=3.0.0 <4.0.0"
dependencies:
  greeting:
    path: ../packages/greeting
```

```dart
// app/bin/main.dart
import 'package:greeting/greeting.dart';

void main() {
  final Greeter g = createGreeter();
  print(g.greet('Davi'));
  // GreeterImpl();  // erro: não exportada
}
```

```bash
cd app
dart pub get
dart run bin/main.dart
```

**O que observar:** imprime `Olá, Davi!`. Descomentar `GreeterImpl()` gera erro de compilação; `show createGreeter` mantém a classe concreta privada ao package.

---

## 3. Monorepo sem Melos

Adequado para projetos pequenos ou equipes que preferem menos ferramental.

### Estrutura

```
flutter_monorepo/
 ├─ apps/
 │   └─ mobile_app/
 │       └─ pubspec.yaml
 └─ packages/
     ├─ core/
     ├─ auth/
     └─ design_system/
```

### Referência por path local

No `pubspec.yaml` do app:

```yaml
dependencies:
  core:
    path: ../../packages/core
  auth:
    path: ../../packages/auth
```

### Limitações

- `flutter pub get` precisa ser rodado manualmente em cada package
- Versionamento e changelog manuais
- CI/CD mais verboso (precisa rodar comandos em cada diretório)

---

## 4. Monorepo com Melos

Recomendado para times. O Melos orquestra comandos em todos os packages de uma vez.

### pubspec.yaml da raiz

```yaml
name: flutter_monorepo
publish_to: none

environment:
  sdk: ">=3.0.0 <4.0.0"

workspace:
  - apps/**
  - packages/**

dev_dependencies:
  melos: ^7.0.0

melos:
  scripts:
    get:
      run: melos exec -- flutter pub get
      description: "pub get em todos os packages"
    test:
      run: melos exec -- flutter test
      description: "Testes em todos os packages"
    analyze:
      run: melos exec -- dart analyze
      description: "Análise estática em todos os packages"
```

### Inicializar

```bash
melos bootstrap
```

### Vantagens sobre path manual

- Links locais criados automaticamente
- Scripts globais executam em todos os packages com um comando
- Versionamento coordenado com Conventional Commits

### Mini-projeto: Workspace com Melos e scripts globais

**Objetivo:** rodar um comando e ver todos os packages respondendo. Reaproveite o `demo/` do mini-projeto da seção 2 e adicione, na raiz, o `pubspec.yaml` da seção acima (com `workspace: [app, packages/**]`). Em cada package/app, inclua `resolution: workspace` no `pubspec.yaml`.

```yaml
# demo/app/pubspec.yaml (acrescente)
resolution: workspace
```

```yaml
# demo/packages/greeting/pubspec.yaml (acrescente)
resolution: workspace
```

```bash
cd demo
dart pub get
dart pub global activate melos
melos bootstrap
melos run analyze
melos exec -- echo "pacote: \$MELOS_PACKAGE_NAME"
```

**O que observar:** o `analyze` roda uma vez por package, na ordem das dependências; o `melos exec` imprime `app` e `greeting`. Um único `pub get` resolve todo o workspace.

---

## 5. Exemplo completo: Core + Auth

### Estrutura de packages

```
packages/
 ├─ core/
 │   └─ lib/
 │       ├─ core.dart          ← barrel: exporta o que é público
 │       └─ src/
 │           ├─ http/
 │           │   └─ http_client.dart
 │           └─ errors/
 │               └─ app_exception.dart
 └─ auth/
     └─ lib/
         ├─ auth.dart           ← barrel: exporta o que é público
         └─ src/
             ├─ domain/
             │   ├─ user.dart
             │   └─ auth_service.dart      ← interface (contrato)
             ├─ data/
             │   └─ auth_service_impl.dart ← implementação
             └─ presentation/
                 └─ auth_controller.dart
```

### Core

Responsabilidade: infraestrutura compartilhada sem regras de negócio.

```dart
// packages/core/lib/core.dart
export 'src/http/http_client.dart';
export 'src/errors/app_exception.dart';
```

### Auth

Responsabilidade: autenticação completa, seguindo Clean Architecture internamente.

```dart
// packages/auth/lib/auth.dart
export 'src/domain/auth_service.dart';
export 'src/presentation/auth_controller.dart';
```

O `AuthServiceImpl` **não é exportado** — é um detalhe de implementação.

### App (composição manual)

O app cria as dependências sem usar biblioteca de DI:

```dart
// apps/mobile_app/lib/bootstrap/app_bootstrap.dart
import 'package:core/core.dart';
import 'package:auth/auth.dart';

class AppBootstrap {
  static Future<void> init() async {
    WidgetsFlutterBinding.ensureInitialized();
    await Environment.load();
  }
}
```

---

## 6. Versionamento de packages (SemVer)

Packages publicados ou compartilhados via git seguem **Semantic Versioning**:

| Tipo | Quando usar | Exemplo |
|---|---|---|
| **PATCH** | Bugfix sem quebrar API | `1.0.0` → `1.0.1` |
| **MINOR** | Nova feature compatível | `1.0.0` → `1.1.0` |
| **MAJOR** | Breaking change | `1.0.0` → `2.0.0` |

### pubspec.yaml do package

```yaml
name: auth
version: 1.1.0
```

### CHANGELOG.md (obrigatório para packages publicados)

```markdown
## 1.1.0

- Adicionado suporte a login com Google

## 1.0.1

- Corrigido crash no logout em iOS
```

### Consumo via git com restrição de versão

```yaml
dependencies:
  auth:
    git:
      url: https://github.com/org/auth.git
      ref: v1.1.0
```

---

## 7. Lazy loading manual de módulos

O princípio central: **nunca inicialize módulos no `main()`**. Crie dependências apenas quando a rota ou feature for acessada.

### Padrão ModuleLoader

```dart
class AuthModuleLoader {
  static AuthController? _controller;

  static AuthController load() {
    return _controller ??= _create();
  }

  static AuthController _create() {
    final client = HttpClient();
    final service = AuthServiceImpl(client);
    return AuthController(service);
  }

  static void dispose() {
    _controller = null;
  }
}
```

### Uso no roteamento

```dart
GoRoute(
  path: '/login',
  builder: (context, state) {
    final controller = AuthModuleLoader.load();
    return LoginPage(controller: controller);
  },
  onExit: (context, state) async {
    AuthModuleLoader.dispose();
    return true;
  },
),
```

### Por que esse padrão funciona

- `??=` garante que a criação ocorre apenas uma vez (singleton lazy)
- `dispose()` permite liberar memória quando o módulo não é mais necessário
- O app não precisa conhecer a implementação — apenas o `AuthController` público

### Mini-projeto: App com 2 módulos e rotas lazy

**Objetivo:** dois módulos (`Home` e `Perfil`) cujos loaders só rodam na primeira visita à rota.

```yaml
# pubspec.yaml (trecho)
dependencies:
  flutter:
    sdk: flutter
  go_router: ^14.0.0
```

```dart
// lib/main.dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class HomeLoader {
  static String? _data;
  static String load() => _data ??= () {
        debugPrint('>> HomeLoader criou dependências');
        return 'Dados da Home';
      }();
}

class PerfilLoader {
  static String? _data;
  static String load() => _data ??= () {
        debugPrint('>> PerfilLoader criou dependências');
        return 'Dados do Perfil';
      }();
  static void dispose() => _data = null;
}

final router = GoRouter(
  routes: [
    GoRoute(
      path: '/',
      builder: (_, __) => Tela(HomeLoader.load(), goTo: '/perfil'),
    ),
    GoRoute(
      path: '/perfil',
      builder: (_, __) => Tela(PerfilLoader.load(), goTo: '/'),
      onExit: (_, __) async {
        PerfilLoader.dispose();
        return true;
      },
    ),
  ],
);

class Tela extends StatelessWidget {
  const Tela(this.text, {required this.goTo, super.key});
  final String text, goTo;

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Center(
          child: FilledButton(onPressed: () => context.go(goTo), child: Text('$text -> $goTo')),
        ),
      );
}

void main() => runApp(MaterialApp.router(routerConfig: router));
```

```bash
flutter run -d windows
```

**O que observar:** no console, `HomeLoader` aparece na abertura; `PerfilLoader` só ao tocar o botão. Voltar e entrar de novo em `/perfil` recria o módulo (por causa do `dispose`), enquanto a Home nunca é recriada.

### Mini-projeto: Binds singleton, factory e lazy

**Objetivo:** comparar os três ciclos de vida de dependência em um registro mínimo.

```dart
// bin/binds.dart  (dart run bin/binds.dart)
class Binds {
  final _builders = <Type, Object Function()>{};
  final _cache = <Type, Object>{};
  final _shared = <Type>{};

  void factory<T extends Object>(T Function() b) => _builders[T] = b;

  void lazySingleton<T extends Object>(T Function() b) {
    _builders[T] = b;
    _shared.add(T);
  }

  void singleton<T extends Object>(T value) {
    _builders[T] = () => value;
    _shared.add(T);
    _cache[T] = value;
  }

  T get<T extends Object>() {
    final b = _builders[T] ?? (throw StateError('Sem bind para $T'));
    return _shared.contains(T) ? (_cache[T] ??= b()) as T : b() as T;
  }
}

class Logger { Logger() { print('Logger criado'); } }
class Cart    { Cart()   { print('Cart criado'); } }
class Request { Request(){ print('Request criado'); } }

void main() {
  final i = Binds()
    ..singleton<Logger>(Logger())      // criado já
    ..lazySingleton<Cart>(Cart.new)    // criado no 1º get, depois reaproveitado
    ..factory<Request>(Request.new);   // novo a cada get

  print('-- gets');
  i.get<Cart>();
  i.get<Cart>();
  i.get<Request>();
  i.get<Request>();
  print('mesmo Cart? ${identical(i.get<Cart>(), i.get<Cart>())}');
  print('mesmo Request? ${identical(i.get<Request>(), i.get<Request>())}');
}
```

**O que observar:** `Logger criado` antes de `-- gets`; `Cart criado` uma única vez; `Request criado` a cada chamada. Os dois `identical` retornam `true` e `false`, respectivamente.

### Mini-projeto: Guard de rota

**Objetivo:** bloquear `/admin` sem login usando `redirect` do `go_router`.

```dart
// lib/main.dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

final loggedIn = ValueNotifier<bool>(false);

final router = GoRouter(
  refreshListenable: loggedIn,
  redirect: (context, state) {
    final goingToAdmin = state.matchedLocation.startsWith('/admin');
    if (goingToAdmin && !loggedIn.value) return '/login';
    if (state.matchedLocation == '/login' && loggedIn.value) return '/admin';
    return null;
  },
  routes: [
    GoRoute(path: '/', builder: (_, __) => const Tela('Pública', '/admin')),
    GoRoute(path: '/login', builder: (_, __) => const Tela('Login', null, login: true)),
    GoRoute(path: '/admin', builder: (_, __) => const Tela('Admin', '/', logout: true)),
  ],
);

class Tela extends StatelessWidget {
  const Tela(this.title, this.goTo, {this.login = false, this.logout = false, super.key});
  final String title;
  final String? goTo;
  final bool login, logout;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: Text(title)),
        body: Center(
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            if (goTo != null) FilledButton(onPressed: () => context.go(goTo!), child: Text('Ir para $goTo')),
            if (login) FilledButton(onPressed: () => loggedIn.value = true, child: const Text('Entrar')),
            if (logout) FilledButton(onPressed: () => loggedIn.value = false, child: const Text('Sair')),
          ]),
        ),
      );
}

void main() => runApp(MaterialApp.router(routerConfig: router));
```

**O que observar:** em `/` o botão "Ir para /admin" cai em `/login`; ao clicar em "Entrar" o guard leva a `/admin`; "Sair" muda o `ValueNotifier`, o `refreshListenable` reavalia o `redirect` e expulsa para `/login`.

---

## 8. Estrutura enterprise

Para apps com múltiplos times e muitas features:

```
apps/super_app/
 └─ lib/
     ├─ bootstrap/
     │   └─ app_bootstrap.dart
     ├─ routing/
     │   └─ app_routes.dart
     ├─ modules/
     │   ├─ auth/
     │   │   └─ auth_module_loader.dart
     │   ├─ profile/
     │   │   └─ profile_module_loader.dart
     │   └─ orders/
     │       └─ orders_module_loader.dart
     └─ ui/
         └─ app_shell.dart

packages/
 ├─ core/
 ├─ auth/
 ├─ profile/
 └─ orders/
```

### App Shell

O app shell conhece apenas rotas e loaders — nunca implementações:

```dart
class AppShell extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      routerConfig: AppRoutes.router,
    );
  }
}
```

### Bootstrap

```dart
class AppBootstrap {
  static Future<void> init() async {
    WidgetsFlutterBinding.ensureInitialized();
    await Environment.load();
    // Inicialize apenas serviços globais aqui (ex: crash reporting)
    // Nunca inicialize features aqui
  }
}

void main() async {
  await AppBootstrap.init();
  runApp(const AppShell());
}
```

---

## 9. Projeto: App modular com auth, home e settings

**Objetivo:** app com três módulos (`auth`, `home`, `settings`) que se registram sozinhos, com binds singleton/lazy/factory, carga lazy por rota e guard de login. Para simplificar, os módulos ficam em `lib/modules/`; em produção cada pasta vira um package (seção 5) sem mudar o código.

```yaml
# pubspec.yaml (trecho)
dependencies:
  flutter:
    sdk: flutter
  go_router: ^14.0.0
```

```
lib/
 ├─ main.dart
 ├─ core/
 │   ├─ core.dart
 │   ├─ injector.dart
 │   ├─ app_module.dart
 │   └─ state.dart
 └─ modules/
     ├─ auth/auth_module.dart
     ├─ home/home_module.dart
     └─ settings/settings_module.dart
```

### core

```dart
// lib/core/core.dart
export 'app_module.dart';
export 'injector.dart';
export 'state.dart';
```

```dart
// lib/core/injector.dart
class Injector {
  Injector._();
  static final i = Injector._();

  final _builders = <Type, Object Function()>{};
  final _cache = <Type, Object>{};
  final _shared = <Type>{};

  void singleton<T extends Object>(T value) {
    _builders[T] = () => value;
    _shared.add(T);
    _cache[T] = value;
  }

  void lazy<T extends Object>(T Function() b) {
    _builders[T] = b;
    _shared.add(T);
    _cache.remove(T);
  }

  void factory<T extends Object>(T Function() b) {
    _builders[T] = b;
    _shared.remove(T);
    _cache.remove(T);
  }

  T get<T extends Object>() {
    final b = _builders[T] ?? (throw StateError('Sem bind para $T'));
    return _shared.contains(T) ? (_cache[T] ??= b()) as T : b() as T;
  }
}
```

```dart
// lib/core/app_module.dart
import 'package:flutter/foundation.dart';
import 'package:go_router/go_router.dart';

import 'injector.dart';

abstract class AppModule {
  bool _loaded = false;

  void binds(Injector i);
  List<RouteBase> get routes;

  /// Registra os binds só na primeira vez que uma rota do módulo é aberta.
  void ensureLoaded() {
    if (_loaded) return;
    _loaded = true;
    debugPrint('[module] carregando $runtimeType');
    binds(Injector.i);
  }
}
```

```dart
// lib/core/state.dart
import 'package:flutter/material.dart';

class Session extends ChangeNotifier {
  String? user;
  bool get loggedIn => user != null;

  Future<void> login(String name) async {
    await Future<void>.delayed(const Duration(milliseconds: 300));
    user = name;
    notifyListeners();
  }

  void logout() {
    user = null;
    notifyListeners();
  }
}

class AppSettings extends ChangeNotifier {
  ThemeMode mode = ThemeMode.light;

  void toggle() {
    mode = mode == ThemeMode.light ? ThemeMode.dark : ThemeMode.light;
    notifyListeners();
  }
}
```

### Módulos

```dart
// lib/modules/auth/auth_module.dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/core.dart';

class LoginController {
  LoginController(this._session);
  final Session _session;

  String? validate(String v) => v.trim().length < 2 ? 'Informe ao menos 2 letras' : null;
  Future<void> submit(String v) => _session.login(v.trim());
}

class AuthModule extends AppModule {
  @override
  void binds(Injector i) =>
      i.factory<LoginController>(() => LoginController(i.get<Session>()));

  @override
  List<RouteBase> get routes => [
        GoRoute(
          path: '/login',
          builder: (_, __) {
            ensureLoaded();
            return LoginPage(controller: Injector.i.get<LoginController>());
          },
        ),
      ];
}

class LoginPage extends StatefulWidget {
  const LoginPage({required this.controller, super.key});
  final LoginController controller;

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final _text = TextEditingController();
  String? _error;

  Future<void> _enter() async {
    final err = widget.controller.validate(_text.text);
    setState(() => _error = err);
    if (err == null) await widget.controller.submit(_text.text); // o guard redireciona
  }

  @override
  void dispose() {
    _text.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Login')),
        body: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(children: [
            TextField(controller: _text, decoration: InputDecoration(labelText: 'Nome', errorText: _error)),
            const SizedBox(height: 16),
            FilledButton(onPressed: _enter, child: const Text('Entrar')),
          ]),
        ),
      );
}
```

```dart
// lib/modules/home/home_module.dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/core.dart';

class HomeController {
  HomeController(this._session) {
    debugPrint('[bind] HomeController criado');
  }
  final Session _session;

  String get greeting => 'Olá, ${_session.user}!';
  final items = const ['Projeto A', 'Projeto B', 'Projeto C'];
}

class HomeModule extends AppModule {
  @override
  void binds(Injector i) => i.lazy<HomeController>(() => HomeController(i.get<Session>()));

  @override
  List<RouteBase> get routes => [
        GoRoute(
          path: '/home',
          builder: (_, __) {
            ensureLoaded();
            return HomePage(controller: Injector.i.get<HomeController>());
          },
        ),
      ];
}

class HomePage extends StatelessWidget {
  const HomePage({required this.controller, super.key});
  final HomeController controller;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(
          title: Text(controller.greeting),
          actions: [IconButton(icon: const Icon(Icons.settings), onPressed: () => context.go('/settings'))],
        ),
        body: ListView(children: [for (final i in controller.items) ListTile(title: Text(i))]),
      );
}
```

```dart
// lib/modules/settings/settings_module.dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/core.dart';

class SettingsController {
  SettingsController(this.settings, this.session);
  final AppSettings settings;
  final Session session;
}

class SettingsModule extends AppModule {
  @override
  void binds(Injector i) => i.factory<SettingsController>(
      () => SettingsController(i.get<AppSettings>(), i.get<Session>()));

  @override
  List<RouteBase> get routes => [
        GoRoute(
          path: '/settings',
          builder: (_, __) {
            ensureLoaded();
            final c = Injector.i.get<SettingsController>();
            return Scaffold(
              appBar: AppBar(title: const Text('Configurações')),
              body: ListenableBuilder(
                listenable: c.settings,
                builder: (context, _) => Column(children: [
                  SwitchListTile(
                    title: const Text('Tema escuro'),
                    value: c.settings.mode == ThemeMode.dark,
                    onChanged: (_) => c.settings.toggle(),
                  ),
                  ListTile(title: const Text('Voltar'), onTap: () => context.go('/home')),
                  ListTile(title: const Text('Sair'), onTap: c.session.logout),
                ]),
              ),
            );
          },
        ),
      ];
}
```

### main.dart (composição)

```dart
// lib/main.dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import 'core/core.dart';
import 'modules/auth/auth_module.dart';
import 'modules/home/home_module.dart';
import 'modules/settings/settings_module.dart';

void main() {
  // Somente serviços globais: nenhuma feature é inicializada aqui.
  final session = Session();
  final settings = AppSettings();
  Injector.i
    ..singleton<Session>(session)
    ..singleton<AppSettings>(settings);

  final modules = <AppModule>[AuthModule(), HomeModule(), SettingsModule()];

  final router = GoRouter(
    initialLocation: '/home',
    refreshListenable: session,
    redirect: (context, state) {
      final atLogin = state.matchedLocation == '/login';
      if (!session.loggedIn && !atLogin) return '/login';
      if (session.loggedIn && atLogin) return '/home';
      return null;
    },
    routes: [for (final m in modules) ...m.routes],
  );

  runApp(ListenableBuilder(
    listenable: settings,
    builder: (_, __) => MaterialApp.router(
      routerConfig: router,
      themeMode: settings.mode,
      theme: ThemeData(colorSchemeSeed: Colors.indigo),
      darkTheme: ThemeData(colorSchemeSeed: Colors.indigo, brightness: Brightness.dark),
    ),
  ));
}
```

### Rodando

```bash
flutter pub get
flutter run -d windows
```

**O que observar:**

- Ao abrir, o guard manda para `/login`; no console ainda não há `[module] carregando HomeModule`.
- Após entrar, aparecem `[module] carregando HomeModule` e `[bind] HomeController criado` uma única vez; voltar da tela de configurações não recria o `HomeController` (lazy singleton).
- Em Configurações, o `SettingsController` (factory) é criado a cada abertura, mas `AppSettings` (singleton) preserva o tema.
- "Sair" altera `Session`, o `refreshListenable` reavalia o `redirect` e o app volta ao login sem nenhum módulo conhecer o outro: eles só compartilham `core`.

---

## 10. Regras de ouro

### O que fazer

- **Feature não importa feature diretamente** — comunicação via contratos no `core`
- **O app não cria serviços de negócio** — delega para os loaders
- **O loader é o único ponto de criação** de dependências de um módulo
- **SDK/packages não conhecem UI** — UI fica no app ou na camada de apresentação do package
- **Breaking change = MAJOR** — respeite SemVer para não quebrar consumidores

### O que evitar

- Lógica de negócio no `main()`
- Imports de `src/` de outros packages
- Dependências circulares entre packages (A depende de B que depende de A)
- Inicialização antecipada de todas as features no bootstrap
