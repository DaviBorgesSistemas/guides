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
  - [Mini-projeto: push com retorno de valor](#mini-projeto-push-com-retorno-de-valor)
  - [2.3 Parâmetros de path, query e extra](#23-parâmetros-de-path-query-e-extra)
  - [Mini-projeto: catálogo com path, query e extra](#mini-projeto-catálogo-com-path-query-e-extra)
  - [2.4 Rotas tipadas](#24-rotas-tipadas)
- [3. ShellRoute e navegação aninhada](#3-shellroute-e-navegação-aninhada)
  - [3.1 ShellRoute](#31-shellroute)
  - [3.2 StatefulShellRoute com bottom navigation](#32-statefulshellroute-com-bottom-navigation)
  - [Mini-projeto: abas que preservam estado](#mini-projeto-abas-que-preservam-estado)
- [4. Redirect e guards de autenticação](#4-redirect-e-guards-de-autenticação)
  - [4.1 Redirect global](#41-redirect-global)
  - [4.2 refreshListenable](#42-refreshlistenable)
  - [4.3 Redirect por rota e papéis](#43-redirect-por-rota-e-papéis)
  - [Mini-projeto: login com redirect e from](#mini-projeto-login-com-redirect-e-from)
- [5. Deep links](#5-deep-links)
  - [5.1 Android App Links](#51-android-app-links)
  - [5.2 iOS Universal Links](#52-ios-universal-links)
  - [5.3 Testando deep links](#53-testando-deep-links)
  - [Mini-projeto: simulador de deep links](#mini-projeto-simulador-de-deep-links)
- [6. Transições de página](#6-transições-de-página)
  - [Mini-projeto: transições personalizadas](#mini-projeto-transições-personalizadas)
- [7. Dialogs, bottom sheets e retorno de valor](#7-dialogs-bottom-sheets-e-retorno-de-valor)
  - [Mini-projeto: formulário com PopScope](#mini-projeto-formulário-com-popscope)
- [8. Testes de navegação](#8-testes-de-navegação)
  - [Mini-projeto: testando o guard](#mini-projeto-testando-o-guard)
- [9. Projeto: loja com login, abas e deep link](#9-projeto-loja-com-login-abas-e-deep-link)
  - [9.1 Estrutura de pastas](#91-estrutura-de-pastas)
  - [9.2 Estado e dados](#92-estado-e-dados)
  - [9.3 Router e ponto de entrada](#93-router-e-ponto-de-entrada)
  - [9.4 Telas](#94-telas)
  - [9.5 Rodando e o que observar](#95-rodando-e-o-que-observar)
- [10. Erros comuns](#10-erros-comuns)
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

### Mini-projeto: push com retorno de valor

**Objetivo:** sentir a diferença entre `go` (pilha substituída) e `push` (pilha preservada) e receber um resultado com `pop`.

Dependência: `go_router`.

```dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

void main() => runApp(MaterialApp.router(routerConfig: router));

final router = GoRouter(routes: [
  GoRoute(
    path: '/',
    builder: (_, __) => const Home(),
    routes: [GoRoute(path: 'cor', builder: (_, __) => const EscolhaCor())],
  ),
  GoRoute(path: '/outra', builder: (_, __) => const Outra()),
]);

class Home extends StatefulWidget {
  const Home({super.key});
  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  Color _cor = Colors.grey;

  Future<void> _escolher() async {
    final c = await context.push<Color>('/cor');
    if (c != null && mounted) setState(() => _cor = c);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: _cor,
        appBar: AppBar(title: const Text('Home')),
        body: Center(
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            FilledButton(onPressed: _escolher, child: const Text('Escolher cor (push)')),
            TextButton(onPressed: () => context.push('/outra'), child: const Text('push /outra')),
            TextButton(onPressed: () => context.go('/outra'), child: const Text('go /outra')),
          ]),
        ),
      );
}

class EscolhaCor extends StatelessWidget {
  const EscolhaCor({super.key});
  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Cor')),
        body: Column(children: [
          for (final c in [Colors.red, Colors.green, Colors.blue])
            ListTile(
              tileColor: c,
              title: const Text('Escolher'),
              onTap: () => context.pop(c), // devolve o valor ao push
            ),
        ]),
      );
}

class Outra extends StatelessWidget {
  const Outra({super.key});
  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Outra')),
        body: Center(child: Text('canPop = ${context.canPop()}')),
      );
}
```

**Como rodar:** `flutter pub add go_router` e `flutter run`.

**O que observar:**
- A cor escolhida volta como resultado do `await context.push<Color>`, e o fundo da Home muda.
- Em "push /outra" há botão voltar e `canPop = true`; em "go /outra" a pilha foi substituída, então `canPop = false`.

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

### Mini-projeto: catálogo com path, query e extra

**Objetivo:** ver na prática o que cada mecanismo de parâmetro entrega à tela de destino, inclusive o que acontece quando `extra` não existe e quando o `id` é inválido.

Dependência: `go_router`.

```dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

void main() => runApp(MaterialApp.router(routerConfig: router));

final router = GoRouter(
  routes: [
    GoRoute(
      path: '/',
      builder: (context, state) => const ListPage(),
      routes: [
        GoRoute(
          path: 'item/:id',
          builder: (context, state) {
            final id = int.tryParse(state.pathParameters['id'] ?? '');
            if (id == null) {
              return Scaffold(
                appBar: AppBar(title: const Text('Erro')),
                body: const Center(child: Text('ID inválido')),
              );
            }
            return ItemPage(
              id: id,
              tab: state.uri.queryParameters['tab'] ?? 'info',
              nome: state.extra as String?,
            );
          },
        ),
      ],
    ),
  ],
);

class ListPage extends StatelessWidget {
  const ListPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Catálogo')),
      body: ListView(
        children: [
          for (var i = 1; i <= 5; i++)
            ListTile(
              title: Text('Item $i'),
              // extra: objeto já carregado, só como otimização
              onTap: () => context.push('/item/$i?tab=info', extra: 'Item $i'),
            ),
          ListTile(
            title: const Text('Abrir /item/42 sem extra'),
            onTap: () => context.push('/item/42'),
          ),
          ListTile(
            title: const Text('Abrir /item/abc (inválido)'),
            onTap: () => context.push('/item/abc'),
          ),
        ],
      ),
    );
  }
}

class ItemPage extends StatelessWidget {
  const ItemPage({super.key, required this.id, required this.tab, this.nome});
  final int id;
  final String tab;
  final String? nome;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(nome ?? 'Item $id (sem extra)')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('path id = $id'),
            Text('query tab = $tab'),
            Text('extra = ${nome ?? 'null'}'),
            const SizedBox(height: 16),
            SegmentedButton<String>(
              segments: const [
                ButtonSegment(value: 'info', label: Text('info')),
                ButtonSegment(value: 'reviews', label: Text('reviews')),
              ],
              selected: {tab},
              // replace troca a página do topo mantendo a pilha
              onSelectionChanged: (s) =>
                  context.replace('/item/$id?tab=${s.first}', extra: nome),
            ),
          ],
        ),
      ),
    );
  }
}
```

**Como rodar:** `flutter create nav_params`, substitua `lib/main.dart`, adicione `flutter pub add go_router` e execute `flutter run -d chrome` (na web a URL fica visível).

**O que observar:**
- Em "Item 3" a barra mostra o nome vindo de `extra`; em "/item/42 sem extra" o `extra` é `null` e a tela continua funcionando, pois depende só do `id`.
- Na web, alterne a aba e veja `?tab=` mudar na URL; recarregue a página (F5): path e query sobrevivem, `extra` não.
- `/item/abc` cai no tratamento de `int.tryParse`, em vez de lançar exceção.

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

### Mini-projeto: abas que preservam estado

**Objetivo:** comprovar que `StatefulShellRoute.indexedStack` mantém o estado e a pilha de cada aba ao alternar entre elas.

Dependência: `go_router`.

```dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

void main() => runApp(MaterialApp.router(routerConfig: router));

final router = GoRouter(
  initialLocation: '/a',
  routes: [
    StatefulShellRoute.indexedStack(
      builder: (context, state, shell) => Scaffold(
        body: shell,
        bottomNavigationBar: NavigationBar(
          selectedIndex: shell.currentIndex,
          onDestinationSelected: (i) =>
              shell.goBranch(i, initialLocation: i == shell.currentIndex),
          destinations: const [
            NavigationDestination(icon: Icon(Icons.looks_one), label: 'A'),
            NavigationDestination(icon: Icon(Icons.looks_two), label: 'B'),
          ],
        ),
      ),
      branches: [
        StatefulShellBranch(routes: [
          GoRoute(
            path: '/a',
            builder: (_, __) => const CounterPage(titulo: 'Aba A'),
            routes: [
              GoRoute(
                path: 'detalhe',
                builder: (_, __) =>
                    const Scaffold(body: Center(child: Text('Detalhe da aba A'))),
              ),
            ],
          ),
        ]),
        StatefulShellBranch(routes: [
          GoRoute(
            path: '/b',
            builder: (_, __) => const CounterPage(titulo: 'Aba B'),
          ),
        ]),
      ],
    ),
  ],
);

class CounterPage extends StatefulWidget {
  const CounterPage({super.key, required this.titulo});
  final String titulo;

  @override
  State<CounterPage> createState() => _CounterPageState();
}

class _CounterPageState extends State<CounterPage> {
  int _count = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(widget.titulo)),
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('Contador: $_count', style: const TextStyle(fontSize: 24)),
            FilledButton(
              onPressed: () => setState(() => _count++),
              child: const Text('Incrementar'),
            ),
            TextButton(
              onPressed: () => context.go('/a/detalhe'),
              child: const Text('Abrir detalhe (aba A)'),
            ),
          ],
        ),
      ),
    );
  }
}
```

**Como rodar:** crie um projeto, substitua `lib/main.dart`, rode `flutter pub add go_router` e `flutter run`.

**O que observar:**
- Incremente o contador na aba A, vá para B e volte: o valor continua, porque cada branch vive em seu próprio `Navigator` dentro de um `IndexedStack`.
- Na aba A, abra o detalhe, troque para B e volte: o detalhe ainda está na pilha da aba.
- Tocar na aba ativa (`initialLocation: true`) devolve o ramo à sua rota inicial.
- Para comparar, troque por um `ShellRoute` simples e veja o contador zerar a cada troca.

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

### Mini-projeto: login com redirect e from

**Objetivo:** proteger rotas com um `redirect` global reativo a um `ChangeNotifier`, voltando ao destino original após o login.

Dependência: `go_router`.

```dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class Auth extends ChangeNotifier {
  bool signedIn = false;

  void signIn() {
    signedIn = true;
    notifyListeners();
  }

  void signOut() {
    signedIn = false;
    notifyListeners();
  }
}

final auth = Auth();

final router = GoRouter(
  refreshListenable: auth,
  redirect: (context, state) {
    final loc = state.matchedLocation;
    final publica = loc == '/' || loc == '/login';
    if (!auth.signedIn) {
      if (publica) return null;
      return '/login?from=${Uri.encodeComponent(state.uri.toString())}';
    }
    // logado em /login: volta ao destino original
    if (loc == '/login') return state.uri.queryParameters['from'] ?? '/';
    return null;
  },
  routes: [
    GoRoute(path: '/', builder: (_, __) => const HomePage()),
    GoRoute(path: '/login', builder: (_, __) => const LoginPage()),
    GoRoute(path: '/segredo', builder: (_, __) => const SecretPage()),
  ],
);

void main() => runApp(MaterialApp.router(routerConfig: router));

class HomePage extends StatelessWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Home (pública)')),
        body: Center(
          child: FilledButton(
            onPressed: () => context.go('/segredo'),
            child: const Text('Ir para /segredo'),
          ),
        ),
      );
}

class LoginPage extends StatelessWidget {
  const LoginPage({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Login')),
        body: Center(
          // o redirect cuida da navegação após signIn()
          child: FilledButton(
            onPressed: auth.signIn,
            child: const Text('Entrar'),
          ),
        ),
      );
}

class SecretPage extends StatelessWidget {
  const SecretPage({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(
          title: const Text('Segredo'),
          actions: [
            IconButton(icon: const Icon(Icons.logout), onPressed: auth.signOut),
          ],
        ),
        body: const Center(child: Text('Conteúdo protegido')),
      );
}
```

**Como rodar:** `flutter pub add go_router` e `flutter run -d chrome`.

**O que observar:**
- Ao tocar em "Ir para /segredo" deslogado, você cai em `/login?from=%2Fsegredo`; ao entrar, o redirect leva a `/segredo`.
- Na página protegida, o botão de sair muda `auth` e o `refreshListenable` reexecuta o redirect, devolvendo ao login sem nenhum `context.go` manual.
- Na web, digitar `/segredo` direto na URL deslogado dá o mesmo resultado (guard vale para deep link).
- O `GoRouter` é criado uma única vez; apenas o estado de autenticação muda.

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

### Mini-projeto: simulador de deep links

**Objetivo:** exercitar a resolução de URLs do router, sem precisar de domínio nem arquivos de verificação. O campo de texto injeta a URL como se fosse um deep link, e o `errorBuilder` trata rotas desconhecidas.

Dependência: `go_router`.

```dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

final router = GoRouter(
  errorBuilder: (context, state) => Scaffold(
    appBar: AppBar(title: const Text('Não encontrado')),
    body: Center(child: Text('Sem rota para ${state.uri}')),
  ),
  routes: [
    GoRoute(
      path: '/',
      builder: (_, __) => const Launcher(),
      routes: [
        GoRoute(
          path: 'products/:id',
          builder: (_, s) => Detail('Produto ${s.pathParameters['id']}'),
        ),
        GoRoute(
          path: 'invite/:code',
          builder: (_, s) => Detail('Convite ${s.pathParameters['code']}'),
        ),
      ],
    ),
  ],
);

void main() => runApp(MaterialApp.router(routerConfig: router));

class Launcher extends StatefulWidget {
  const Launcher({super.key});

  @override
  State<Launcher> createState() => _LauncherState();
}

class _LauncherState extends State<Launcher> {
  final _ctrl = TextEditingController(text: 'https://exemplo.com.br/products/42');

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  void _open() {
    final uri = Uri.parse(_ctrl.text.trim());
    // o SO entrega a URL ao router; aqui usamos só path e query
    router.go(uri.hasQuery ? '${uri.path}?${uri.query}' : uri.path);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Simulador de deep link')),
        body: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            children: [
              TextField(controller: _ctrl, decoration: const InputDecoration(labelText: 'URL')),
              const SizedBox(height: 12),
              FilledButton(onPressed: _open, child: const Text('Abrir')),
            ],
          ),
        ),
      );
}

class Detail extends StatelessWidget {
  const Detail(this.titulo, {super.key});
  final String titulo;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: Text(titulo)),
        body: Center(
          child: Text(
            'Pode voltar? ${context.canPop()}',
          ),
        ),
      );
}
```

**Como rodar:** `flutter pub add go_router` e `flutter run -d chrome`. Para testar de verdade no Android, adicione ao `AndroidManifest.xml` um `intent-filter` com `<data android:scheme="meuapp" android:host="exemplo" />` e execute `adb shell am start -a android.intent.action.VIEW -d "meuapp://exemplo/products/42"`.

**O que observar:**
- `/products/42` e `/invite/abc` abrem a tela certa e, por vir de `go`, a pilha é derivada da URL: o pai `/` fica abaixo, então `canPop()` é verdadeiro.
- Uma URL desconhecida (`/xyz`) cai no `errorBuilder`.
- Na web, digitar a URL na barra do navegador produz o mesmo efeito do simulador.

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

### Mini-projeto: transições personalizadas

**Objetivo:** comparar a transição padrão, uma customizada e nenhuma, reutilizando um helper.

Dependência: `go_router`.

```dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

CustomTransitionPage<void> fadeSlide(GoRouterState s, Widget child) =>
    CustomTransitionPage<void>(
      key: s.pageKey,
      child: child,
      transitionsBuilder: (context, anim, secondary, child) {
        final curved = CurvedAnimation(parent: anim, curve: Curves.easeOutCubic);
        return FadeTransition(
          opacity: curved,
          child: SlideTransition(
            position: Tween(begin: const Offset(0, .08), end: Offset.zero).animate(curved),
            child: child,
          ),
        );
      },
    );

final router = GoRouter(routes: [
  GoRoute(path: '/', builder: (_, __) => const Menu()),
  GoRoute(path: '/padrao', builder: (_, __) => const Tela('Padrão')),
  GoRoute(path: '/fade', pageBuilder: (_, s) => fadeSlide(s, const Tela('Fade + slide'))),
  GoRoute(
    path: '/sem',
    pageBuilder: (_, s) => NoTransitionPage<void>(key: s.pageKey, child: const Tela('Sem transição')),
  ),
]);

void main() => runApp(MaterialApp.router(routerConfig: router));

class Menu extends StatelessWidget {
  const Menu({super.key});
  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Transições')),
        body: ListView(children: [
          for (final r in ['/padrao', '/fade', '/sem'])
            ListTile(title: Text(r), onTap: () => context.push(r)),
        ]),
      );
}

class Tela extends StatelessWidget {
  const Tela(this.nome, {super.key});
  final String nome;
  @override
  Widget build(BuildContext context) =>
      Scaffold(appBar: AppBar(title: Text(nome)), body: Center(child: Text(nome)));
}
```

**Como rodar:** `flutter pub add go_router` e `flutter run`.

**O que observar:** a rota `/padrao` usa a animação da plataforma, `/fade` aparece com fade e leve deslize, e `/sem` surge instantaneamente (ideal para abas). O helper `fadeSlide` evita repetir o `CustomTransitionPage`.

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

### Mini-projeto: formulário com PopScope

**Objetivo:** impedir que o usuário perca dados ao voltar de um formulário sujo, confirmando por dialog.

Dependência: `go_router`.

```dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

final router = GoRouter(routes: [
  GoRoute(
    path: '/',
    builder: (context, _) => Scaffold(
      appBar: AppBar(title: const Text('Home')),
      body: Center(
        child: FilledButton(
          onPressed: () => context.push('/form'),
          child: const Text('Abrir formulário'),
        ),
      ),
    ),
  ),
  GoRoute(path: '/form', builder: (_, __) => const FormPage()),
]);

void main() => runApp(MaterialApp.router(routerConfig: router));

class FormPage extends StatefulWidget {
  const FormPage({super.key});
  @override
  State<FormPage> createState() => _FormPageState();
}

class _FormPageState extends State<FormPage> {
  bool _dirty = false;

  Future<bool> _confirmar() async =>
      await showDialog<bool>(
        context: context,
        builder: (ctx) => AlertDialog(
          title: const Text('Descartar alterações?'),
          actions: [
            TextButton(onPressed: () => ctx.pop(false), child: const Text('Ficar')),
            FilledButton(onPressed: () => ctx.pop(true), child: const Text('Descartar')),
          ],
        ),
      ) ??
      false;

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: !_dirty,
      onPopInvokedWithResult: (didPop, result) async {
        if (didPop) return;
        final sair = await _confirmar();
        if (sair && context.mounted) context.pop();
      },
      child: Scaffold(
        appBar: AppBar(title: const Text('Formulário')),
        body: Padding(
          padding: const EdgeInsets.all(16),
          child: TextField(
            decoration: const InputDecoration(labelText: 'Nome'),
            onChanged: (v) => setState(() => _dirty = v.isNotEmpty),
          ),
        ),
      ),
    );
  }
}
```

**Como rodar:** `flutter pub add go_router` e `flutter run`.

**O que observar:** com o campo vazio, voltar funciona direto; após digitar, o botão voltar (ou gesto) abre o dialog. "Descartar" chama `context.pop()`, que remove a rota sem reconsultar o `PopScope`. Observe também o `ctx.pop(...)` fechando o dialog com valor.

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

### Mini-projeto: testando o guard

**Objetivo:** separar a regra de redirect em função pura (teste unitário) e validar a integração com um `testWidgets` curto.

Dependências: `go_router` e `flutter_test` (já incluído). Arquivos: `lib/guard.dart` e `test/guard_test.dart`.

```dart
// lib/guard.dart
String? guard({required bool signedIn, required String location}) {
  final onLogin = location == '/login';
  if (!signedIn) return onLogin ? null : '/login';
  return onLogin ? '/' : null;
}
```

```dart
// test/guard_test.dart
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:meu_app/guard.dart'; // troque meu_app pelo nome do seu pacote

GoRouter makeRouter({required bool signedIn, required String initial}) => GoRouter(
      initialLocation: initial,
      redirect: (_, s) => guard(signedIn: signedIn, location: s.matchedLocation),
      routes: [
        GoRoute(path: '/', builder: (_, __) => const Text('home')),
        GoRoute(path: '/login', builder: (_, __) => const Text('login')),
      ],
    );

void main() {
  group('guard (puro)', () {
    test('deslogado vai para login', () {
      expect(guard(signedIn: false, location: '/x'), '/login');
    });
    test('deslogado em login fica', () {
      expect(guard(signedIn: false, location: '/login'), isNull);
    });
    test('logado em login vai para home', () {
      expect(guard(signedIn: true, location: '/login'), '/');
    });
  });

  testWidgets('integração: deslogado vê login', (tester) async {
    final router = makeRouter(signedIn: false, initial: '/');
    await tester.pumpWidget(MaterialApp.router(routerConfig: router));
    await tester.pumpAndSettle();
    expect(find.text('login'), findsOneWidget);
  });
}
```

**Como rodar:** `flutter test`.

**O que observar:** a matriz estado x localização fica em testes baratos e sem widgets; o `testWidgets` só confirma que o router realmente aplica a função.

---

## 9. Projeto: loja com login, abas e deep link

Este projeto reúne os conceitos do capítulo em um app pequeno e funcional: login com `redirect` e `from`, `StatefulShellRoute` com três abas, rota aninhada com parâmetro de path, redirect por rota e tela de erro. Dependência única: `go_router`.

### 9.1 Estrutura de pastas

```text
lib/
  main.dart
  router.dart
  data.dart
  auth/auth_notifier.dart
  pages/
    login_page.dart
    shell_page.dart
    products_page.dart
    product_page.dart
    cart_page.dart
    profile_page.dart
```

Crie com `flutter create loja`, rode `flutter pub add go_router` e crie os arquivos abaixo. O nome do pacote nos imports é `loja`.

### 9.2 Estado e dados

```dart
// lib/auth/auth_notifier.dart
import 'package:flutter/foundation.dart';

class AuthNotifier extends ChangeNotifier {
  String? _user;
  String? get user => _user;
  bool get signedIn => _user != null;

  void signIn(String name) {
    _user = name;
    notifyListeners();
  }

  void signOut() {
    _user = null;
    notifyListeners();
  }
}
```

```dart
// lib/data.dart
import 'package:flutter/foundation.dart';

final produtos = List.generate(12, (i) => 'Produto ${i + 1}');

/// Ids dos produtos no carrinho.
final cart = ValueNotifier<List<int>>([]);
```

### 9.3 Router e ponto de entrada

```dart
// lib/main.dart
import 'package:flutter/material.dart';
import 'package:loja/auth/auth_notifier.dart';
import 'package:loja/router.dart';

final auth = AuthNotifier();
final router = buildRouter(auth);

void main() => runApp(MaterialApp.router(
      routerConfig: router,
      title: 'Loja',
      theme: ThemeData(useMaterial3: true, colorSchemeSeed: Colors.teal),
    ));
```

```dart
// lib/router.dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:loja/auth/auth_notifier.dart';
import 'package:loja/data.dart';
import 'package:loja/pages/cart_page.dart';
import 'package:loja/pages/login_page.dart';
import 'package:loja/pages/product_page.dart';
import 'package:loja/pages/products_page.dart';
import 'package:loja/pages/profile_page.dart';
import 'package:loja/pages/shell_page.dart';

GoRouter buildRouter(AuthNotifier auth) => GoRouter(
      initialLocation: '/products',
      refreshListenable: auth,
      errorBuilder: (context, state) => Scaffold(
        appBar: AppBar(title: const Text('Não encontrado')),
        body: Center(child: Text('Sem rota para ${state.uri}')),
      ),
      redirect: (context, state) {
        final onLogin = state.matchedLocation == '/login';
        if (!auth.signedIn) {
          if (onLogin) return null;
          return '/login?from=${Uri.encodeComponent(state.uri.toString())}';
        }
        if (onLogin) return state.uri.queryParameters['from'] ?? '/products';
        return null;
      },
      routes: [
        GoRoute(path: '/login', builder: (_, __) => LoginPage(auth: auth)),
        StatefulShellRoute.indexedStack(
          builder: (_, __, shell) => ShellPage(shell: shell),
          branches: [
            StatefulShellBranch(routes: [
              GoRoute(
                path: '/products',
                builder: (_, __) => const ProductsPage(),
                routes: [
                  GoRoute(
                    path: ':id',
                    // guard por rota: id inválido ou inexistente volta à lista
                    redirect: (_, s) {
                      final id = int.tryParse(s.pathParameters['id']!);
                      return id == null || id < 1 || id > produtos.length ? '/products' : null;
                    },
                    builder: (_, s) => ProductPage(id: int.parse(s.pathParameters['id']!)),
                  ),
                ],
              ),
            ]),
            StatefulShellBranch(routes: [
              GoRoute(path: '/cart', builder: (_, __) => const CartPage()),
            ]),
            StatefulShellBranch(routes: [
              GoRoute(path: '/profile', builder: (_, __) => ProfilePage(auth: auth)),
            ]),
          ],
        ),
      ],
    );
```

### 9.4 Telas

```dart
// lib/pages/login_page.dart
import 'package:flutter/material.dart';
import 'package:loja/auth/auth_notifier.dart';

class LoginPage extends StatefulWidget {
  const LoginPage({super.key, required this.auth});
  final AuthNotifier auth;
  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final _name = TextEditingController(text: 'Ana');

  @override
  void dispose() {
    _name.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Entrar')),
        body: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(children: [
            TextField(controller: _name, decoration: const InputDecoration(labelText: 'Nome')),
            const SizedBox(height: 12),
            // o redirect leva ao destino original (from) após o signIn
            FilledButton(
              onPressed: () => widget.auth.signIn(_name.text.trim()),
              child: const Text('Entrar'),
            ),
          ]),
        ),
      );
}
```

```dart
// lib/pages/shell_page.dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class ShellPage extends StatelessWidget {
  const ShellPage({super.key, required this.shell});
  final StatefulNavigationShell shell;

  @override
  Widget build(BuildContext context) => Scaffold(
        body: shell,
        bottomNavigationBar: NavigationBar(
          selectedIndex: shell.currentIndex,
          onDestinationSelected: (i) =>
              shell.goBranch(i, initialLocation: i == shell.currentIndex),
          destinations: const [
            NavigationDestination(icon: Icon(Icons.storefront), label: 'Produtos'),
            NavigationDestination(icon: Icon(Icons.shopping_cart), label: 'Carrinho'),
            NavigationDestination(icon: Icon(Icons.person), label: 'Perfil'),
          ],
        ),
      );
}
```

```dart
// lib/pages/products_page.dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:loja/data.dart';

class ProductsPage extends StatelessWidget {
  const ProductsPage({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Produtos')),
        body: ListView.builder(
          itemCount: produtos.length,
          itemBuilder: (_, i) => ListTile(
            title: Text(produtos[i]),
            // push mantém a lista (e o scroll) por baixo do detalhe
            onTap: () => context.push('/products/${i + 1}'),
          ),
        ),
      );
}
```

```dart
// lib/pages/product_page.dart
import 'package:flutter/material.dart';
import 'package:loja/data.dart';

class ProductPage extends StatelessWidget {
  const ProductPage({super.key, required this.id});
  final int id;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: Text(produtos[id - 1])),
        body: Center(
          child: FilledButton(
            onPressed: () {
              cart.value = [...cart.value, id];
              ScaffoldMessenger.of(context)
                  .showSnackBar(const SnackBar(content: Text('Adicionado')));
            },
            child: const Text('Adicionar ao carrinho'),
          ),
        ),
      );
}
```

```dart
// lib/pages/cart_page.dart
import 'package:flutter/material.dart';
import 'package:loja/data.dart';

class CartPage extends StatelessWidget {
  const CartPage({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Carrinho')),
        body: ValueListenableBuilder<List<int>>(
          valueListenable: cart,
          builder: (_, ids, __) => ids.isEmpty
              ? const Center(child: Text('Vazio'))
              : ListView(children: [for (final id in ids) ListTile(title: Text(produtos[id - 1]))]),
        ),
      );
}
```

```dart
// lib/pages/profile_page.dart
import 'package:flutter/material.dart';
import 'package:loja/auth/auth_notifier.dart';

class ProfilePage extends StatelessWidget {
  const ProfilePage({super.key, required this.auth});
  final AuthNotifier auth;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Perfil')),
        body: Center(
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Text('Olá, ${auth.user ?? ''}'),
            const SizedBox(height: 12),
            OutlinedButton(onPressed: auth.signOut, child: const Text('Sair')),
          ]),
        ),
      );
}
```

### 9.5 Rodando e o que observar

`flutter run -d chrome` (a URL fica visível). Cenários para exercitar:

| Cenário | Resultado esperado |
|---|---|
| Abrir o app deslogado | Redirecionado para `/login?from=%2Fproducts` |
| Digitar `/products/5` na URL deslogado | Login e, após entrar, abre direto `/products/5` (deep link + `from`) |
| Entrar e navegar entre abas | Scroll da lista e pilha de cada aba preservados (`StatefulShellRoute`) |
| Abrir `/products/abc` ou `/products/99` | Redirect por rota devolve a `/products` |
| Abrir `/qualquer` | `errorBuilder` mostra "Não encontrado" |
| Tocar em "Sair" no perfil | `refreshListenable` reexecuta o redirect e volta ao login, sem `context.go` manual |

Em Android, o mesmo roteamento vale para deep links reais: configure o `intent-filter` da seção 5 e teste com `adb shell am start -a android.intent.action.VIEW -d "https://exemplo.com.br/products/5"`. A tela de produto abre por cima da lista, e se a sessão não existir o guard leva ao login e retorna ao destino.

## 10. Erros comuns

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
