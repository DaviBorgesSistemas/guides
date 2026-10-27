# Navegação e GoRouter – Guia de Referência

## Índice

- [1. Evolução da navegação no Flutter](#1-evolução-da-navegação-no-flutter)
  - [1.1 Navigator 1.0 imperativo](#11-navigator-10-imperativo)
  - [1.2 Named routes](#12-named-routes)
  - [1.3 Navigator 2.0 e Router](#13-navigator-20-e-router)
  - [1.4 Comparativo](#14-comparativo)
- [2. GoRouter essencial](#2-gorouter-essencial)
  - [2.1 Instalação e configuração](#21-instalação-e-configuração)
  - [2.2 go, push, pop e replace](#22-go-push-pop-e-replace)
  - [2.3 Parâmetros de path, query e extra](#23-parâmetros-de-path-query-e-extra)
  - [2.4 Rotas tipadas](#24-rotas-tipadas)
- [3. ShellRoute e navegação aninhada](#3-shellroute-e-navegação-aninhada)
  - [3.1 ShellRoute](#31-shellroute)
  - [3.2 StatefulShellRoute com bottom navigation](#32-statefulshellroute-com-bottom-navigation)
- [4. Redirect e guards de autenticação](#4-redirect-e-guards-de-autenticação)
  - [4.1 Redirect global](#41-redirect-global)
  - [4.2 refreshListenable](#42-refreshlistenable)
  - [4.3 Redirect por rota e papéis](#43-redirect-por-rota-e-papéis)
- [5. Deep links](#5-deep-links)
  - [5.1 Android App Links](#51-android-app-links)
  - [5.2 iOS Universal Links](#52-ios-universal-links)
  - [5.3 Testando deep links](#53-testando-deep-links)
- [6. Transições de página](#6-transições-de-página)
- [7. Dialogs, bottom sheets e retorno de valor](#7-dialogs-bottom-sheets-e-retorno-de-valor)
- [8. Testes de navegação](#8-testes-de-navegação)
- [9. Erros comuns](#9-erros-comuns)
- [10. Projeto TaskFlow – Etapa 04: navegação com go_router](#10-projeto-taskflow--etapa-04-navegação-com-go_router)
- [11. Checklist](#11-checklist)

---

## 1. Evolução da navegação no Flutter

Navegar em Flutter significa gerenciar uma pilha de páginas (`Page`/`Route`) dentro de um `Navigator`. Existem três gerações de API: o `Navigator` imperativo (1.0), o modelo declarativo (2.0, com `Router`) e pacotes que escondem a complexidade do 2.0, sendo o **go_router** o mantido pela equipe do Flutter.

### 1.1 Navigator 1.0 imperativo

Você empilha e desempilha rotas manualmente. Simples e suficiente para apps pequenos.

```dart
import 'package:flutter/material.dart';

class HomePage extends StatelessWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Home')),
      body: Center(
        child: ElevatedButton(
          onPressed: () async {
            // push retorna um Future com o valor passado ao pop
            final result = await Navigator.of(context).push<String>(
              MaterialPageRoute(builder: (_) => const DetailPage(id: 42)),
            );
            debugPrint('Retornou: $result');
          },
          child: const Text('Abrir detalhe'),
        ),
      ),
    );
  }
}

class DetailPage extends StatelessWidget {
  const DetailPage({super.key, required this.id});
  final int id;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Detalhe $id')),
      body: Center(
        child: ElevatedButton(
          onPressed: () => Navigator.of(context).pop('ok'),
          child: const Text('Voltar com resultado'),
        ),
      ),
    );
  }
}
```

Operações comuns do Navigator 1.0:

| Método | Efeito |
|---|---|
| `push` | Adiciona rota no topo da pilha |
| `pop` | Remove a rota do topo, opcionalmente devolvendo valor |
| `pushReplacement` | Substitui a rota atual pela nova |
| `pushAndRemoveUntil` | Empilha e remove rotas até o predicado ser verdadeiro |
| `popUntil` | Desempilha até o predicado ser verdadeiro |
| `maybePop` | Respeita `PopScope`/`WillPopScope` antes de remover |

### 1.2 Named routes

Rotas por nome em `MaterialApp.routes` e `onGenerateRoute`. Funcionam, mas não suportam bem URL na web nem deep links com parâmetros: a documentação oficial desencoraja seu uso em apps novos.

```dart
MaterialApp(
  initialRoute: '/',
  routes: {
    '/': (_) => const HomePage(),
    '/settings': (_) => const SettingsPage(),
  },
  onGenerateRoute: (settings) {
    if (settings.name == '/detail') {
      final id = settings.arguments as int;
      return MaterialPageRoute(builder: (_) => DetailPage(id: id));
    }
    return null;
  },
);

// Uso
Navigator.of(context).pushNamed('/detail', arguments: 42);
```

Problemas: argumentos sem tipo (`Object?`), sem parse de URL, sem guards, sem pilha derivada da URL.

### 1.3 Navigator 2.0 e Router

O Navigator 2.0 introduz o `Router`, que transforma a informação de rota do sistema operacional (URL, deep link) em uma lista de `Page`. Escrever `RouterDelegate` e `RouteInformationParser` na mão é verboso, por isso usa-se um pacote.

```mermaid
flowchart LR
  OS[URL ou deep link] --> Parser[RouteInformationParser]
  Parser --> Delegate[RouterDelegate]
  Delegate --> Pages[Lista de Page]
  Pages --> Nav[Navigator]
```

### 1.4 Comparativo

| Critério | Navigator 1.0 | Named routes | GoRouter |
|---|---|---|---|
| Estilo | Imperativo | Imperativo por nome | Declarativo por URL |
| Deep link | Manual | Limitado | Nativo |
| Web (URL) | Fraco | Fraco | Excelente |
| Parâmetros tipados | Sim, via construtor | Não | Path/query/extra, ou rotas tipadas |
| Guards de auth | Manual | Manual | `redirect` |
| Navegação aninhada | Navigators manuais | Idem | ShellRoute |
| Curva de aprendizado | Baixa | Baixa | Média |

Quando usar Navigator 1.0 direto: protótipos, apps de poucas telas sem web nem deep link. Para todo o resto, use GoRouter (ou AutoRoute, alternativa popular com geração de código).

---

## 2. GoRouter essencial

### 2.1 Instalação e configuração

```yaml
dependencies:
  go_router: ^14.0.0 # confira a versão atual no pub.dev
```

Configuração mínima com `MaterialApp.router`:

```dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

final GoRouter router = GoRouter(
  initialLocation: '/',
  debugLogDiagnostics: true,
  routes: [
    GoRoute(
      path: '/',
      name: 'home',
      builder: (context, state) => const HomePage(),
      routes: [
        GoRoute(
          path: 'settings', // vira /settings (sem barra inicial em subrotas)
          name: 'settings',
          builder: (context, state) => const SettingsPage(),
        ),
      ],
    ),
  ],
);

class App extends StatelessWidget {
  const App({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      routerConfig: router,
      title: 'Meu App',
    );
  }
}
```

Boas práticas: crie o `GoRouter` uma única vez (campo `final`, provider ou `late final` num State). Recriá-lo a cada `build` reseta a pilha.

### 2.2 go, push, pop e replace

| Chamada | Comportamento |
|---|---|
| `context.go('/a/b')` | Substitui a pilha pela pilha derivada da URL |
| `context.push('/a')` | Empilha sobre a pilha atual (retorna Future) |
| `context.pop([result])` | Remove a página do topo |
| `context.replace('/a')` | Troca a página do topo |
| `context.pushReplacement('/a')` | Empilha e remove a anterior |
| `context.goNamed('x')` | Equivalente a `go` usando o nome |
| `context.canPop()` | Verifica se há o que desempilhar |

```dart
// go: ideal para navegação "de nível" (tabs, fluxos principais)
context.go('/products');

// push: ideal para telas modais/temporárias que devolvem resultado
final created = await context.push<bool>('/products/new');
if (created == true) refresh();

// voltar com resultado
context.pop(true);
```

Regra prática: `go` para trocar de seção, `push` para abrir algo sobre o contexto atual e que será descartado.

### 2.3 Parâmetros de path, query e extra

```dart
GoRoute(
  path: '/products/:id',
  name: 'product',
  builder: (context, state) {
    final id = int.parse(state.pathParameters['id']!);
    final tab = state.uri.queryParameters['tab'] ?? 'info';
    final preview = state.extra as Product?; // opcional, não sobrevive a deep link
    return ProductPage(id: id, tab: tab, preview: preview);
  },
),
```

```dart
// Chamadas
context.go('/products/42?tab=reviews');
context.goNamed(
  'product',
  pathParameters: {'id': '42'},
  queryParameters: {'tab': 'reviews'},
  extra: product,
);
```

| Mecanismo | Aparece na URL | Sobrevive a refresh/deep link | Uso ideal |
|---|---|---|---|
| Path parameter | Sim | Sim | Identificadores (`/products/42`) |
| Query parameter | Sim | Sim | Filtros, abas, paginação |
| `extra` | Não | Não (na web, só parcialmente) | Objeto já carregado para evitar refetch |

Nunca dependa só de `extra` para dados necessários: se a tela for aberta por deep link, `extra` será nulo. Faça a tela buscar pelo `id` e use `extra` apenas como otimização.

### 2.4 Rotas tipadas

Com `go_router_builder` você gera classes de rota com parâmetros tipados, eliminando strings soltas.

```yaml
dev_dependencies:
  go_router_builder: ^2.7.0 # confira a versão atual no pub.dev
  build_runner: ^2.4.0
```

```dart
import 'package:go_router/go_router.dart';
import 'package:flutter/widgets.dart';

part 'routes.g.dart';

@TypedGoRoute<HomeRoute>(
  path: '/',
  routes: [TypedGoRoute<ProductRoute>(path: 'products/:id')],
)
class HomeRoute extends GoRouteData {
  const HomeRoute();

  @override
  Widget build(BuildContext context, GoRouterState state) => const HomePage();
}

class ProductRoute extends GoRouteData {
  const ProductRoute({required this.id, this.tab = 'info'});
  final int id;
  final String tab; // query parameter automaticamente

  @override
  Widget build(BuildContext context, GoRouterState state) =>
      ProductPage(id: id, tab: tab);
}

// Uso, com checagem em tempo de compilação
void open(BuildContext context) {
  const ProductRoute(id: 42, tab: 'reviews').go(context);
}
```

```bash
dart run build_runner build --delete-conflicting-outputs
```

O router é montado com `routes: $appRoutes` (símbolo gerado em `routes.g.dart`).

## 3. ShellRoute e navegação aninhada

### 3.1 ShellRoute

`ShellRoute` envolve um grupo de rotas com um widget comum (barra inferior, drawer, rail) e cria um `Navigator` interno. A tela filha é injetada via parâmetro `child`.

```dart
ShellRoute(
  builder: (context, state, child) => ScaffoldWithNav(child: child),
  routes: [
    GoRoute(path: '/feed', builder: (_, __) => const FeedPage()),
    GoRoute(path: '/profile', builder: (_, __) => const ProfilePage()),
  ],
);
```

Limitação: trocar de aba descarta o estado da aba anterior (a página é recriada). Para preservar, use `StatefulShellRoute`.

### 3.2 StatefulShellRoute com bottom navigation

`StatefulShellRoute.indexedStack` mantém um `Navigator` por ramo (branch) dentro de um `IndexedStack`, preservando scroll e pilha de cada aba.

```dart
final _rootKey = GlobalKey<NavigatorState>(debugLabel: 'root');

final router = GoRouter(
  navigatorKey: _rootKey,
  initialLocation: '/feed',
  routes: [
    StatefulShellRoute.indexedStack(
      builder: (context, state, navigationShell) =>
          MainShell(navigationShell: navigationShell),
      branches: [
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/feed',
              builder: (_, __) => const FeedPage(),
              routes: [
                GoRoute(
                  path: 'post/:id',
                  builder: (_, s) => PostPage(id: s.pathParameters['id']!),
                ),
              ],
            ),
          ],
        ),
        StatefulShellBranch(
          routes: [
            GoRoute(path: '/search', builder: (_, __) => const SearchPage()),
          ],
        ),
        StatefulShellBranch(
          routes: [
            GoRoute(path: '/profile', builder: (_, __) => const ProfilePage()),
          ],
        ),
      ],
    ),
  ],
);

class MainShell extends StatelessWidget {
  const MainShell({super.key, required this.navigationShell});
  final StatefulNavigationShell navigationShell;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: navigationShell,
      bottomNavigationBar: NavigationBar(
        selectedIndex: navigationShell.currentIndex,
        onDestinationSelected: (index) => navigationShell.goBranch(
          index,
          // tocar na aba ativa volta ao início do ramo
          initialLocation: index == navigationShell.currentIndex,
        ),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home), label: 'Feed'),
          NavigationDestination(icon: Icon(Icons.search), label: 'Busca'),
          NavigationDestination(icon: Icon(Icons.person), label: 'Perfil'),
        ],
      ),
    );
  }
}
```

| Recurso | ShellRoute | StatefulShellRoute |
|---|---|---|
| Preserva estado por aba | Não | Sim |
| Navigator por aba | Um só compartilhado | Um por branch |
| Custo de memória | Menor | Maior (todas as abas vivas) |
| Uso típico | Layout comum simples | Bottom navigation, tabs |

Para carregar abas sob demanda, use `StatefulShellRoute` com `navigatorContainerBuilder` customizado (por exemplo, `PageView` ou construção lazy).

## 4. Redirect e guards de autenticação

### 4.1 Redirect global

O `redirect` roda antes de resolver a rota. Retorne `null` para seguir ou uma localização para desviar.

```dart
enum AuthStatus { unknown, signedOut, signedIn }

GoRouter buildRouter(AuthNotifier auth) {
  return GoRouter(
    initialLocation: '/splash',
    refreshListenable: auth,
    redirect: (context, state) {
      final status = auth.status;
      final loc = state.matchedLocation;

      // aguardando restauração de sessão
      if (status == AuthStatus.unknown) {
        return loc == '/splash' ? null : '/splash';
      }

      final goingToLogin = loc == '/login';

      if (status == AuthStatus.signedOut) {
        if (goingToLogin) return null;
        // preserva o destino original para voltar depois do login
        final from = Uri.encodeComponent(state.uri.toString());
        return '/login?from=$from';
      }

      // logado: não faz sentido ficar em /login ou /splash
      if (goingToLogin || loc == '/splash') {
        return state.uri.queryParameters['from'] ?? '/';
      }
      return null;
    },
    routes: [
      GoRoute(path: '/splash', builder: (_, __) => const SplashPage()),
      GoRoute(path: '/login', builder: (_, __) => const LoginPage()),
      GoRoute(path: '/', builder: (_, __) => const HomePage()),
    ],
  );
}
```

### 4.2 refreshListenable

`refreshListenable` reexecuta o redirect sempre que o `Listenable` notificar. Use um `ChangeNotifier` simples ou adapte um Stream.

```dart
import 'dart:async';
import 'package:flutter/foundation.dart';

class AuthNotifier extends ChangeNotifier {
  AuthNotifier(Stream<bool> authChanges) {
    _sub = authChanges.listen((signedIn) {
      status = signedIn ? AuthStatus.signedIn : AuthStatus.signedOut;
      notifyListeners();
    });
  }

  AuthStatus status = AuthStatus.unknown;
  late final StreamSubscription<bool> _sub;

  @override
  void dispose() {
    _sub.cancel();
    super.dispose();
  }
}
```

Com Riverpod ou Bloc, o padrão é o mesmo: o router escuta o estado de autenticação (via `ref.listen` + `ValueNotifier`, ou `GoRouterRefreshStream` em exemplos antigos) e o `redirect` lê o valor atual. Não crie um novo `GoRouter` quando o estado mudar.

### 4.3 Redirect por rota e papéis

Redirects por rota se aplicam a partir da rota casada e são combinados com o global.

```dart
GoRoute(
  path: '/admin',
  redirect: (context, state) {
    final user = context.read<AuthNotifier>().user;
    if (user == null) return '/login';
    if (!user.roles.contains('admin')) return '/forbidden';
    return null;
  },
  builder: (_, __) => const AdminPage(),
),
```

Mantenha a lógica de permissão em uma função pura (`String? guard(User? user, String location)`) para testá-la sem widgets.

## 5. Deep links

Deep link abre o app numa tela específica a partir de uma URL. Como o GoRouter já deriva a pilha da URL, basta registrar o esquema/domínio na plataforma: o Flutter entrega a URL ao router automaticamente (deep linking habilitado por padrão em apps atuais).

### 5.1 Android App Links

No `android/app/src/main/AndroidManifest.xml`, dentro da `<activity>` principal:

```xml
<intent-filter android:autoVerify="true">
  <action android:name="android.intent.action.VIEW" />
  <category android:name="android.intent.category.DEFAULT" />
  <category android:name="android.intent.category.BROWSABLE" />
  <data android:scheme="https" android:host="exemplo.com.br" />
</intent-filter>
```

No servidor, publique `https://exemplo.com.br/.well-known/assetlinks.json`:

```json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "br.com.exemplo.app",
      "sha256_cert_fingerprints": ["AA:BB:CC:..."]
    }
  }
]
```

Use a impressão digital do certificado de assinatura de release (e do Play App Signing, se aplicável). `autoVerify` faz o Android abrir o app direto, sem diálogo de escolha.

### 5.2 iOS Universal Links

1. No Xcode, em Signing & Capabilities, adicione **Associated Domains** com `applinks:exemplo.com.br`.
2. Publique `https://exemplo.com.br/.well-known/apple-app-site-association` (sem extensão, `Content-Type: application/json`, via HTTPS sem redirect):

```json
{
  "applinks": {
    "details": [
      {
        "appIDs": ["ABCDE12345.br.com.exemplo.app"],
        "components": [
          { "/": "/products/*" },
          { "/": "/invite/*" }
        ]
      }
    ]
  }
}
```

3. Em `ios/Runner/Info.plist`, habilite o deep linking do Flutter, se necessário:

```xml
<key>FlutterDeepLinkingEnabled</key>
<true/>
```

### 5.3 Testando deep links

```bash
# Android (dispositivo ou emulador)
adb shell am start -a android.intent.action.VIEW \
  -d "https://exemplo.com.br/products/42" br.com.exemplo.app

# Verificar status da verificação de domínio
adb shell pm get-app-links br.com.exemplo.app

# iOS Simulator
xcrun simctl openurl booted "https://exemplo.com.br/products/42"
```

Cuidados: Universal Links não funcionam ao digitar a URL na barra do Safari para o mesmo domínio; teste pelo app Notas ou Mensagens. Mudanças no arquivo AASA podem levar tempo para propagar no dispositivo.

---

## 6. Transições de página

Por padrão, `builder` usa a transição da plataforma. Para customizar, use `pageBuilder` com `CustomTransitionPage`.

```dart
GoRoute(
  path: '/details/:id',
  pageBuilder: (context, state) => CustomTransitionPage<void>(
    key: state.pageKey,
    child: DetailsPage(id: state.pathParameters['id']!),
    transitionDuration: const Duration(milliseconds: 300),
    transitionsBuilder: (context, animation, secondaryAnimation, child) {
      final curved = CurvedAnimation(parent: animation, curve: Curves.easeOutCubic);
      return FadeTransition(
        opacity: curved,
        child: SlideTransition(
          position: Tween<Offset>(
            begin: const Offset(0, 0.05),
            end: Offset.zero,
          ).animate(curved),
          child: child,
        ),
      );
    },
  ),
),
```

Sem transição (útil para abas):

```dart
pageBuilder: (context, state) => NoTransitionPage<void>(
  key: state.pageKey,
  child: const SearchPage(),
),
```

Para aplicar o mesmo estilo a todas as rotas, crie uma função helper `buildPage(state, child)` e reutilize. Para um tema global de transições por plataforma, configure `ThemeData.pageTransitionsTheme`.

---

## 7. Dialogs, bottom sheets e retorno de valor

Dialogs e sheets continuam usando o `Navigator` do contexto. Com GoRouter, eles abrem no navigator mais próximo; use `useRootNavigator: true` (padrão em `showDialog`) para cobrir o shell.

```dart
Future<void> confirmDelete(BuildContext context, int id) async {
  final ok = await showDialog<bool>(
    context: context,
    builder: (ctx) => AlertDialog(
      title: const Text('Excluir item?'),
      actions: [
        TextButton(onPressed: () => ctx.pop(false), child: const Text('Cancelar')),
        FilledButton(onPressed: () => ctx.pop(true), child: const Text('Excluir')),
      ],
    ),
  );
  if (ok == true && context.mounted) {
    context.go('/items');
  }
}
```

Para interceptar o botão voltar (formulário sujo), use `PopScope`:

```dart
PopScope(
  canPop: !isDirty,
  onPopInvokedWithResult: (didPop, result) async {
    if (didPop) return;
    final leave = await askDiscardChanges(context);
    if (leave && context.mounted) context.pop();
  },
  child: const FormBody(),
)
```

Se a rota for exibida como dialog via roteador (por exemplo, uma tela de confirmação com URL própria), use `pageBuilder` com `DialogPage` customizada ou `showModalBottomSheet` chamado dentro da tela.

---

## 8. Testes de navegação

Teste o router com `testWidgets` montando `MaterialApp.router` com um `GoRouter` de teste, trocando dependências por fakes.

```dart
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';

GoRouter makeRouter({required AuthStatus status, String initial = '/'}) {
  final auth = AuthNotifier(const Stream.empty())..status = status;
  return GoRouter(
    initialLocation: initial,
    refreshListenable: auth,
    redirect: (context, state) {
      if (auth.status == AuthStatus.signedOut && state.matchedLocation != '/login') {
        return '/login';
      }
      return null;
    },
    routes: [
      GoRoute(path: '/', builder: (_, __) => const Text('home')),
      GoRoute(path: '/login', builder: (_, __) => const Text('login')),
      GoRoute(
        path: '/products/:id',
        builder: (_, s) => Text('product ${s.pathParameters['id']}'),
      ),
    ],
  );
}

void main() {
  testWidgets('deslogado e redirecionado para login', (tester) async {
    final router = makeRouter(status: AuthStatus.signedOut, initial: '/products/1');
    await tester.pumpWidget(MaterialApp.router(routerConfig: router));
    await tester.pumpAndSettle();

    expect(find.text('login'), findsOneWidget);
  });

  testWidgets('deep link resolve parametro de path', (tester) async {
    final router = makeRouter(status: AuthStatus.signedIn, initial: '/products/7');
    await tester.pumpWidget(MaterialApp.router(routerConfig: router));
    await tester.pumpAndSettle();

    expect(find.text('product 7'), findsOneWidget);
  });

  testWidgets('go troca a localizacao', (tester) async {
    final router = makeRouter(status: AuthStatus.signedIn);
    await tester.pumpWidget(MaterialApp.router(routerConfig: router));

    router.go('/products/3');
    await tester.pumpAndSettle();

    expect(
      router.routerDelegate.currentConfiguration.uri.toString(),
      '/products/3',
    );
  });
}
```

Para testar widgets isoladamente que chamam `context.go`, use um `MockGoRouter` (mocktail) injetado via `InheritedGoRouter`:

```dart
import 'package:mocktail/mocktail.dart';

class MockGoRouter extends Mock implements GoRouter {}

Widget wrapWithRouter(Widget child, GoRouter router) {
  return MaterialApp(
    home: InheritedGoRouter(goRouter: router, child: child),
  );
}

testWidgets('botao navega para /settings', (tester) async {
  final router = MockGoRouter();
  when(() => router.go(any(), extra: any(named: 'extra'))).thenReturn(null);

  await tester.pumpWidget(wrapWithRouter(const HomeButtons(), router));
  await tester.tap(find.text('Configurações'));

  verify(() => router.go('/settings')).called(1);
});
```

Dica: extraia a lógica de redirect para uma função pura e cubra-a com testes unitários (matriz estado de auth x localização), deixando poucos testes de widget para integração.

---

## 9. Erros comuns

| Erro | Consequência | Correção |
|---|---|---|
| Criar `GoRouter` dentro de `build` | Pilha reiniciada a cada rebuild | Instancie uma vez |
| Usar `go` para abrir detalhe | Perde a pilha, botão voltar leva à raiz | Use `push` ou estruture subrotas |
| Depender de `extra` | Quebra em deep link e refresh na web | Busque por `id`, `extra` só como cache |
| Subrota com barra inicial (`/settings` dentro de `/`) | Assert em tempo de execução | Subrotas sem `/` inicial |
| `context.go` após `await` sem `mounted` | Uso de contexto inválido | Verifique `context.mounted` |
| Redirect lendo estado que não notifica | Guard não reavalia | `refreshListenable` |
| Esquecer `parentNavigatorKey` | Tela cheia aparece dentro do shell | Aponte para o navigator raiz |
| Parse sem tratamento (`int.parse`) | Exceção em URL inválida | Use `int.tryParse` e redirecione ao erro |
| Mesmo `GlobalKey` em dois navigators | Erro de chave duplicada | Uma key por navigator |

---

## 10. Projeto TaskFlow – Etapa 04: navegação com go_router

Na Etapa 03 o TaskFlow ganhou estado com Riverpod, mas a navegação ainda usava `Navigator.push` direto na lista. Agora vamos trocar isso por rotas declarativas com `go_router`, adicionar uma barra de navegação inferior e criar a tela de detalhe de uma tarefa.

**Resultado:** o app abre em `/tasks`, com três abas (Tarefas, Sensores, Ajustes) numa barra inferior que permanece fixa. Tocar numa tarefa abre `/tasks/:id`, e o botão de novo abre `/tasks/new`, ambos em tela cheia, acima da barra.

### Passo 1 – Adicionar o pacote

Na raiz do projeto, rode:

```bash
flutter pub add go_router
```

O comando acrescenta a linha abaixo ao `pubspec.yaml`, ao lado do Riverpod:

*Arquivo: pubspec.yaml*

```yaml
dependencies:
  flutter_riverpod: ^3.3.2
  go_router: ^17.2.3
```

### Passo 2 – Criar as páginas das abas

A aba Tarefas já existe (`TaskListPage`). Criamos duas páginas provisórias, que serão preenchidas em capítulos futuros.

*Arquivo: lib/features/sensors/presentation/sensors_page.dart*

```dart
import 'package:flutter/material.dart';

class SensorsPage extends StatelessWidget {
  const SensorsPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Sensores')),
      body: const Center(child: Text('Em breve: sensores BLE')),
    );
  }
}
```

A `SettingsPage`, em `lib/features/settings/presentation/settings_page.dart`, segue o mesmo molde, com o título `Ajustes` e o texto `Ajustes do TaskFlow`.

### Passo 3 – Criar o detalhe da tarefa

O detalhe recebe apenas o `id` e busca a tarefa no provider da Etapa 03. Se ela não existir (por exemplo, foi excluída), mostra uma mensagem em vez de quebrar.

*Arquivo: lib/features/tasks/presentation/task_detail_page.dart*

```dart
class TaskDetailPage extends ConsumerWidget {
  const TaskDetailPage({super.key, required this.id});

  final String id;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final task = ref
        .watch(tasksProvider)
        .value
        ?.where((t) => t.id == id)
        .firstOrNull;

    if (task == null) {
      return Scaffold(
        appBar: AppBar(),
        body: const Center(child: Text('Tarefa não encontrada')),
      );
    }
    return Scaffold(
      appBar: AppBar(
        title: Text(task.title),
        actions: [
          IconButton(
            icon: const Icon(Icons.delete_outline),
            tooltip: 'Excluir',
            onPressed: () {
              ref.read(tasksProvider.notifier).remove(id);
              context.pop();
            },
          ),
        ],
      ),
      body: ListTile(
        title: Text(task.description.isEmpty ? 'Sem descrição' : task.description),
        subtitle: Text('Prioridade ${task.priority.label}'),
      ),
    );
  }
}
```

Os `import` (`material`, `flutter_riverpod`, `go_router` e `tasks_providers.dart`) ficam no topo do arquivo; o arquivo completo está no Apêndice A, em `lib/features/tasks/presentation/task_detail_page.dart`.

### Passo 4 – Criar o shell com a barra inferior

O `AppShell` recebe o `child` (a página da aba atual) e desenha a `NavigationBar` em volta dele. A aba selecionada é deduzida da URL, e tocar numa aba chama `context.go`.

*Arquivo: lib/app/app_shell.dart*

```dart
class AppShell extends StatelessWidget {
  const AppShell({super.key, required this.child});

  final Widget child;

  static const _tabs = ['/tasks', '/sensors', '/settings'];

  @override
  Widget build(BuildContext context) {
    final location = GoRouterState.of(context).uri.path;
    final index = _tabs.indexWhere(location.startsWith);

    return Scaffold(
      body: child,
      bottomNavigationBar: NavigationBar(
        selectedIndex: index < 0 ? 0 : index,
        onDestinationSelected: (i) => context.go(_tabs[i]),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.checklist), label: 'Tarefas'),
          NavigationDestination(icon: Icon(Icons.sensors), label: 'Sensores'),
          NavigationDestination(icon: Icon(Icons.settings), label: 'Ajustes'),
        ],
      ),
    );
  }
}
```

### Passo 5 – Declarar as rotas

Este é o coração da etapa. O router vira um `Provider`, para que qualquer parte do app possa lê-lo com Riverpod no futuro.

*Arquivo: lib/app/router.dart*

```dart
final _rootKey = GlobalKey<NavigatorState>(debugLabel: 'root');

final routerProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    navigatorKey: _rootKey,
    initialLocation: '/tasks',
    // Redirect simples: a raiz "/" sempre cai na lista.
    redirect: (context, state) => state.uri.path == '/' ? '/tasks' : null,
    routes: [
      // ShellRoute: mantém a barra inferior fixa e troca só o miolo.
      ShellRoute(
        builder: (context, state, child) => AppShell(child: child),
        routes: [
          GoRoute(
            path: '/tasks',
            builder: (context, state) => const TaskListPage(),
          ),
          GoRoute(
            path: '/sensors',
            builder: (context, state) => const SensorsPage(),
          ),
          GoRoute(
            path: '/settings',
            builder: (context, state) => const SettingsPage(),
          ),
        ],
      ),
      // Telas cheias, acima do shell. "new" vem antes de ":id".
      GoRoute(
        path: '/tasks/new',
        parentNavigatorKey: _rootKey,
        builder: (context, state) => const TaskFormPage(),
      ),
      GoRoute(
        path: '/tasks/:id',
        parentNavigatorKey: _rootKey,
        builder: (context, state) =>
            TaskDetailPage(id: state.pathParameters['id']!),
      ),
    ],
  );
});
```

Três decisões merecem atenção:

- **ShellRoute:** as três abas ficam dentro dele, então a barra inferior não é recriada a cada troca.
- **`parentNavigatorKey: _rootKey`:** faz formulário e detalhe abrirem no navigator raiz, cobrindo a barra inferior (tela cheia).
- **Ordem das rotas:** `/tasks/new` precisa vir antes de `/tasks/:id`. Se `:id` viesse primeiro, a URL `/tasks/new` seria interpretada como uma tarefa de id `new`.

O `redirect` global é propositalmente simples: apenas leva `/` para `/tasks`. Ele ganhará lógica real quando houver autenticação.

O arquivo completo está no Apêndice A, em `lib/app/router.dart`.

### Passo 6 – Ligar o router ao app

Trocamos `MaterialApp` por `MaterialApp.router`. Como o `routerProvider` é lido com `ref.watch`, o widget passa a ser um `ConsumerWidget`.

*Arquivo: lib/app/app.dart*

```dart
class TaskFlowApp extends ConsumerWidget {
  const TaskFlowApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return MaterialApp.router(
      title: 'TaskFlow',
      theme: buildTheme(Brightness.light),
      darkTheme: buildTheme(Brightness.dark),
      routerConfig: ref.watch(routerProvider),
    );
  }
}
```

### Passo 7 – Trocar Navigator.push por context.push

Na lista, o formulário deixa de ser aberto com `MaterialPageRoute`. O `context.push<Task>` empilha a rota e devolve o valor passado em `context.pop(task)` pelo formulário, exatamente como antes.

*Arquivo: lib/features/tasks/presentation/task_list_page.dart (trechos alterados)*

```dart
Future<void> _openForm(BuildContext context, WidgetRef ref) async {
  final task = await context.push<Task>('/tasks/new');
  if (task != null) await ref.read(tasksProvider.notifier).add(task);
}

// ... dentro do itemBuilder:
return TaskTile(
  key: ValueKey(task.id),
  task: task,
  onTap: () => context.push('/tasks/${task.id}'),
  onToggle: (done) => notifier.toggle(task.id, done),
  onDelete: () => notifier.remove(task.id),
);
```

O import de `task_form_page.dart` deixa de ser necessário na lista e é substituído por `import 'package:go_router/go_router.dart';`. No `TaskTile` (`task_tile.dart`) adicionamos o parâmetro `required VoidCallback onTap` e o repassamos ao `ListTile(onTap: onTap, ...)`.

Note a diferença entre os dois métodos: `push` empilha uma tela por cima (o botão voltar retorna à lista), enquanto `go` troca a pilha inteira pelo destino, como fazem as abas.

### Como rodar e testar

```bash
flutter pub get
flutter analyze
flutter test
flutter run
```

Verifique no app:

1. Ao abrir, a aba Tarefas está selecionada e a barra inferior aparece.
2. Alternar entre Tarefas, Sensores e Ajustes mantém a barra visível.
3. Tocar numa tarefa abre o detalhe em tela cheia, sem a barra; o botão voltar retorna à lista.
4. O botão de nova tarefa abre o formulário (`/tasks/new`) e a tarefa salva aparece na lista.
5. Excluir pelo detalhe volta à lista.

O `test/widget_test.dart` foi ajustado para iniciar o app com o novo router e confirmar que a lista é exibida em `/tasks`.

### O que aprendemos

- `go_router` descreve a navegação como uma árvore de rotas e é ligado ao app com `MaterialApp.router(routerConfig: ...)`.
- `ShellRoute` mantém um layout fixo (a barra inferior) e troca apenas o conteúdo das abas.
- `parentNavigatorKey` leva uma rota para o navigator raiz, fazendo telas cheias cobrirem o shell.
- Rotas estáticas, como `/tasks/new`, devem ser declaradas antes das parametrizadas, como `/tasks/:id`.
- `context.go` troca o destino; `context.push` empilha e pode devolver um resultado; `context.pop` volta.

### Próxima etapa

Na Etapa 05, o TaskFlow deixa de usar apenas dados locais e passa a consumir uma API com Dio.

---

## 11. Checklist

- [ ] Router criado uma única vez e entregue via `MaterialApp.router`.
- [ ] Rotas com `name` ou rotas tipadas, sem strings espalhadas.
- [ ] Identificadores em path, filtros em query, `extra` apenas como otimização.
- [ ] Guards de auth centralizados em `redirect` com `refreshListenable` e estado `unknown` (splash).
- [ ] `from` preservado para retornar ao destino após o login.
- [ ] Abas com `StatefulShellRoute` e `goBranch(initialLocation: ...)`.
- [ ] Telas cheias com `parentNavigatorKey` do navigator raiz.
- [ ] App Links (`assetlinks.json`) e Universal Links (AASA) publicados e verificados.
- [ ] Deep links testados com `adb` e `xcrun simctl`.
- [ ] Tela de erro/not found tratada e `PopScope` em formulários sujos.
- [ ] Lógica de redirect extraída em função pura e testada; fluxos principais cobertos com `testWidgets`.
