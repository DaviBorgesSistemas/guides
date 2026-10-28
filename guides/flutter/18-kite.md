# 🪁 Kite Framework — Guia Aplicado

> Para quem nunca fez um framework.  
> Cada parte tem: **o que é**, **por que existe**, **o que acontece quando você escreve**.

---

## Antes de qualquer coisa: o que é um framework na prática?

Um framework é código que **outras pessoas usam como base** para escrever o código delas.

A diferença para um app normal:

| App normal                   | Framework                                                |
| ---------------------------- | -------------------------------------------------------- |
| Você escreve código que roda | Você escreve código que outros usam para escrever código |
| Você controla o `main()`     | Quem usa o framework controla o `main()`                 |
| Você decide tudo             | Você define as regras, o usuário preenche os detalhes    |

**Exemplo real:** O Flutter é um framework. Você não modifica o Flutter — você usa `StatelessWidget`, `Scaffold` e preenche com sua tela. O Kite vai funcionar igual: o dev usa `BaseNotifier` e `KiteApp`, e preenche com a lógica do projeto dele.

---

## Como pensar antes de escrever qualquer linha

A pergunta que guia cada parte do Kite:

> **"O que eu copio em todo projeto novo que poderia já vir pronto?"**

Provavelmente em todo app Flutter que você já fez ou viu, existia:

- Uma forma de mostrar "carregando..." enquanto busca dados
- Um cliente HTTP com token no header
- Uma forma de tratar erros da API
- Navegação entre telas
- Um tema visual

O Kite escreve isso **uma vez**. Todo projeto que usar o Kite começa com isso já funcionando.

---

## FASE 1 — Criando o pacote Dart

### O que é um pacote Dart?

É uma pasta com `pubspec.yaml` e `lib/`. Quando alguém adiciona seu pacote no projeto deles, consegue importar tudo que você exportou. Você já usa pacotes assim o tempo todo: `dio`, `riverpod`, `go_router` — são exatamente isso.

### Por que criar um pacote e não só uma pasta no projeto?

Se você criar uma pasta `framework/` dentro de um projeto, só aquele projeto usa. Um pacote Dart pode ser publicado no pub.dev e qualquer projeto no mundo pode instalar com uma linha no `pubspec.yaml`. É assim que o framework vai ser distribuído.

### Passo a passo

**1. Crie o pacote:**

```bash
mkdir kite && cd kite
flutter create --template=package packages/core
cd packages/core
```

O `--template=package` diz pro Flutter: "isso é uma biblioteca, não um app". A estrutura que você vai ter:

```
packages/core/
├── lib/
│   └── core.dart       ← vai renomear para kite_core.dart
├── test/
└── pubspec.yaml
```

**2. Renomeie `lib/core.dart` para `lib/kite_core.dart`**

Esse arquivo é o **barrel file** — o único arquivo que quem usa o Kite vai precisar importar:

```dart
// no projeto do dev, só isso:
import 'package:kite_core/kite_core.dart';
```

Por enquanto deixe-o vazio. Você vai adicionando exports conforme cria as partes.

**3. Atualize o `pubspec.yaml`:**

```yaml
name: kite_core
description: Flutter framework with whitelabel support
version: 0.1.0

environment:
  sdk: ">=3.0.0 <4.0.0"
  flutter: ">=3.10.0"

dependencies:
  flutter:
    sdk: flutter
  go_router: ^13.0.0
  dio: ^5.4.0
  flutter_riverpod: ^2.5.0
  riverpod: ^2.5.0
  shared_preferences: ^2.2.0

dev_dependencies:
  flutter_test:
    sdk: flutter
  very_good_analysis: ^5.1.0
```

Por que essas dependências e não outras:

- **`dio`** em vez do pacote `http` padrão: o Dio tem _interceptors_ — código que roda automaticamente em toda requisição. Você vai usar isso para injetar o token de auth em todo request sem o dev precisar fazer nada.
- **`flutter_riverpod`**: o gerenciador de estado mais moderno do Flutter. Você vai criar providers que os devs consomem nos projetos deles.
- **`very_good_analysis`**: regras de lint. Garante que o código do framework seja consistente e sem gambiarras.

**4. Crie a estrutura de pastas:**

```bash
cd lib
mkdir -p src/base src/network/interceptors src/error src/router src/brand src/utils
```

Cada pasta tem uma responsabilidade única:

| Pasta      | O que vai ter           | Por que existe separada                        |
| ---------- | ----------------------- | ---------------------------------------------- |
| `base/`    | Classes que o dev herda | É a API pública do framework                   |
| `network/` | Cliente HTTP            | Centraliza toda lógica de rede                 |
| `error/`   | Hierarquia de exceções  | Erros tipados são tratáveis de forma diferente |
| `router/`  | Navegação               | Desacopla rotas do resto                       |
| `brand/`   | Whitelabel              | Isola tudo que muda por marca                  |
| `utils/`   | Extensions e helpers    | Utilitários sem estado                         |

### Mini-projeto: pacote com API pública e `src/` privado

**Objetivo:** provar, antes de escrever o framework, que só o que o barrel exporta é visível para quem consome.

`kite_lab/pubspec.yaml`:

```yaml
name: kite_lab
environment:
  sdk: ^3.4.0
dev_dependencies:
  test: ^1.25.0
```

`kite_lab/lib/src/versao.dart`:

```dart
const kiteVersao = '0.1.0';
String _segredo() => 'interno'; // privado ao arquivo
String descricao() => 'Kite $kiteVersao (${_segredo()})';
```

`kite_lab/lib/kite_lab.dart`:

```dart
export 'src/versao.dart' show descricao; // kiteVersao fica escondido
```

`kite_lab/bin/main.dart`:

```dart
import 'package:kite_lab/kite_lab.dart';

void main() => print(descricao());
```

**Como rodar:**

```bash
dart pub get
dart run bin/main.dart   # Kite 0.1.0 (interno)
```

**O que observar:** troque a chamada por `print(kiteVersao)` e o analyzer acusa `undefined_identifier`, porque o `show` do barrel não o exporta. É assim que você controla o que vira contrato público.

---

## FASE 2 — Estado: o coração do framework

### O problema que você está resolvendo

Em todo app Flutter, toda tela que busca dados tem esse ciclo:

1. Usuário entra → mostra "carregando..."
2. Deu certo → mostra os dados
3. Deu errado → mostra a mensagem de erro

Sem framework, você escreve isso do zero em cada ViewModel de cada tela. Com o Kite, o dev herda `BaseNotifier` e o ciclo já está implementado.

### Por que Sealed Classes?

O jeito ingênuo de controlar estado é com booleanos:

```dart
// ❌ jeito frágil — comum em projetos sem framework
bool isLoading = false;
bool hasError = false;
String errorMessage = '';
List<Produto> produtos = [];
```

O problema: esses 4 campos são independentes, então nada impede um estado impossível como `isLoading = true` e `hasError = true` ao mesmo tempo. Com Sealed Classes, só um estado existe por vez e o compilador **garante** isso:

```dart
// ✅ jeito seguro — só um estado possível por vez
sealed class AppState<T> {}
class Loading<T> extends AppState<T> {}
class Success<T> extends AppState<T> { final T data; }
class Error<T> extends AppState<T> { final String message; }
```

E no widget, o compilador obriga você a tratar todos os casos:

```dart
switch (state) {
  case Loading() => CircularProgressIndicator(),
  case Success(:final data) => ListView(...),
  case Error(:final message) => Text(message),
  // se esquecer um caso, o compilador avisa
}
```

### Passo a passo

**Crie `lib/src/base/base_notifier.dart`:**

```dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../error/app_exception.dart';

// Os 4 estados possíveis de qualquer operação assíncrona
sealed class AppState<T> {
  const AppState();
}

// Estado inicial — antes de qualquer coisa acontecer
class AppStateInitial<T> extends AppState<T> {
  const AppStateInitial();
}

// Esperando resposta
class AppStateLoading<T> extends AppState<T> {
  const AppStateLoading();
}

// Deu certo — carrega o dado tipado
class AppStateSuccess<T> extends AppState<T> {
  final T data;
  const AppStateSuccess(this.data);
}

// Deu errado — carrega a mensagem e a exceção original
class AppStateError<T> extends AppState<T> {
  final String message;
  final Object? exception;
  const AppStateError(this.message, {this.exception});
}

// A classe base que todo ViewModel do framework vai herdar
abstract class BaseNotifier<T> extends StateNotifier<AppState<T>> {
  // Inicia no estado vazio
  BaseNotifier() : super(const AppStateInitial());

  // O método central: executa qualquer Future gerenciando estado automaticamente
  Future<void> run(Future<T> Function() action) async {
    state = const AppStateLoading();   // 1. muda para loading
    try {
      final result = await action();   // 2. executa a ação
      state = AppStateSuccess(result); // 3. deu certo
    } on AppException catch (e) {
      // AppException é a nossa exceção tipada (você vai criar na Fase 3)
      state = AppStateError(e.message, exception: e);
    } catch (e) {
      // Qualquer outra exceção inesperada
      state = AppStateError('Erro inesperado', exception: e);
    }
  }
}
```

**O que acontece quando o dev usa isso:**

```dart
// No projeto do dev — tela de produtos
class ProdutosNotifier extends BaseNotifier<List<Produto>> {
  final ProdutosRepository _repo;
  ProdutosNotifier(this._repo);

  Future<void> carregar() async {
    // O dev só chama run() — o loading/error/success é automático
    await run(() => _repo.getProdutos());
  }
}

// No widget
switch (ref.watch(produtosProvider)) {
  case AppStateLoading() => CircularProgressIndicator(),
  case AppStateSuccess(:final data) => ProdutosList(data),
  case AppStateError(:final message) => ErrorWidget(message),
  case AppStateInitial() => SizedBox.shrink(),
}
```

O dev não escreveu uma linha de lógica de estado — só chamou `run()`.

### Mini-projeto: `AppState` e `run()` sem Flutter

**Objetivo:** validar a máquina de estados isoladamente, sem Riverpod nem widgets.

`kite_lab/lib/state_lab.dart`:

```dart
sealed class AppState<T> {
  const AppState();
}

class Initial<T> extends AppState<T> {
  const Initial();
}

class Loading<T> extends AppState<T> {
  const Loading();
}

class Success<T> extends AppState<T> {
  final T data;
  const Success(this.data);
}

class Failure<T> extends AppState<T> {
  final String message;
  const Failure(this.message);
}

class MiniNotifier<T> {
  AppState<T> state = const Initial();
  final historico = <AppState<T>>[];

  void _set(AppState<T> s) {
    state = s;
    historico.add(s);
  }

  Future<void> run(Future<T> Function() action) async {
    _set(const Loading());
    try {
      _set(Success(await action()));
    } catch (e) {
      _set(Failure('$e'));
    }
  }
}
```

`kite_lab/test/state_lab_test.dart`:

```dart
import 'package:kite_lab/state_lab.dart';
import 'package:test/test.dart';

void main() {
  test('sucesso passa por Loading', () async {
    final n = MiniNotifier<int>();
    await n.run(() async => 42);
    expect(n.historico.map((s) => s.runtimeType.toString()),
        ['Loading<int>', 'Success<int>']);
    expect((n.state as Success<int>).data, 42);
  });

  test('erro vira Failure', () async {
    final n = MiniNotifier<int>();
    await n.run(() async => throw StateError('boom'));
    expect(n.state, isA<Failure<int>>());
  });

  test('switch é exaustivo', () {
    String f(AppState<int> s) => switch (s) {
          Initial() => 'i',
          Loading() => 'l',
          Success(:final data) => 'ok $data',
          Failure(:final message) => 'erro $message',
        };
    expect(f(const Success(1)), 'ok 1');
  });
}
```

**Como rodar:** `dart test`.

**O que observar:** apague o caso `Failure()` do `switch` e o compilador recusa, que é a garantia que o `sealed` dá ao dev que usa o framework.

---

## FASE 3 — Erros tipados

### Por que uma hierarquia de erros?

Quando uma requisição falha, o motivo importa:

- **401** → redireciona pro login
- **404** → mostra "não encontrado"
- **500** → mostra "erro no servidor, tente mais tarde"
- **sem conexão** → mostra "verifique sua internet"

Se tudo for um `Exception` genérico, você não consegue reagir diferente a cada caso. Com uma hierarquia de exceções, o `catch` pode ser específico:

```dart
catch (e) {
  if (e is AuthException) router.go('/login');
  if (e is NetworkException) showNoConnectionBanner();
}
```

### Passo a passo

**Crie `lib/src/error/app_exception.dart`:**

```dart
// Classe base — toda exceção do Kite herda daqui
class AppException implements Exception {
  final String message;
  final int? statusCode;  // código HTTP quando disponível
  final Object? cause;    // exceção original, para debug

  const AppException(this.message, {this.statusCode, this.cause});

  @override
  String toString() => 'AppException: $message (status: $statusCode)';
}

// Sem conexão ou timeout
class NetworkException extends AppException {
  const NetworkException(super.message, {super.statusCode});
}

// Token inválido ou expirado (HTTP 401)
class AuthException extends AppException {
  const AuthException(super.message) : super(statusCode: 401);
}

// Recurso não encontrado (HTTP 404)
class NotFoundException extends AppException {
  const NotFoundException(super.message) : super(statusCode: 404);
}

// Erro interno do servidor (HTTP 500+)
class ServerException extends AppException {
  const ServerException(super.message, {super.statusCode});
}
```

### Mini-projeto: mapear status HTTP em exceções

**Objetivo:** testar a tradução código HTTP para exceção tipada sem subir servidor.

`kite_lab/lib/error_lab.dart`:

```dart
class AppException implements Exception {
  final String message;
  final int? statusCode;
  const AppException(this.message, {this.statusCode});
}

class AuthException extends AppException {
  const AuthException() : super('Sessão expirada', statusCode: 401);
}

class NotFoundException extends AppException {
  const NotFoundException() : super('Não encontrado', statusCode: 404);
}

class ServerException extends AppException {
  const ServerException(int code) : super('Erro no servidor', statusCode: code);
}

AppException fromStatus(int code) => switch (code) {
      401 => const AuthException(),
      404 => const NotFoundException(),
      >= 500 => ServerException(code),
      _ => AppException('Erro $code', statusCode: code),
    };
```

`kite_lab/test/error_lab_test.dart`:

```dart
import 'package:kite_lab/error_lab.dart';
import 'package:test/test.dart';

void main() {
  test('mapeia códigos', () {
    expect(fromStatus(401), isA<AuthException>());
    expect(fromStatus(404), isA<NotFoundException>());
    expect(fromStatus(503), isA<ServerException>());
    expect(fromStatus(418).statusCode, 418);
  });
}
```

**Como rodar:** `dart test test/error_lab_test.dart`.

**O que observar:** o `catch` do dev passa a decidir por tipo (`e is AuthException`), nunca por número mágico.

---

## FASE 4 — Cliente HTTP

### Por que não usar o `http` padrão do Flutter?

O pacote `http` padrão é simples mas não tem **interceptors**. Interceptors são funções que rodam automaticamente em toda requisição — antes de enviar e depois de receber. Você vai usar dois:

- **AuthInterceptor**: injeta `Authorization: Bearer <token>` em todo request automaticamente
- **ErrorInterceptor**: converte erros HTTP em exceções tipadas automaticamente

Sem interceptors, o dev precisaria fazer isso manualmente em toda chamada.

### Passo a passo

**Crie `lib/src/network/interceptors/auth_interceptor.dart`:**

```dart
import 'package:dio/dio.dart';

class AuthInterceptor extends Interceptor {
  String? _token;

  AuthInterceptor({String? token}) : _token = token;

  // Esse método roda antes de TODA requisição sair
  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    if (_token != null) {
      // Injeta o token automaticamente — o dev nunca precisa fazer isso
      options.headers['Authorization'] = 'Bearer $_token';
    }
    handler.next(options); // deixa a requisição continuar
  }

  // Permite atualizar o token sem recriar o cliente
  void updateToken(String? token) => _token = token;
}
```

**Crie `lib/src/network/interceptors/error_interceptor.dart`:**

```dart
import 'package:dio/dio.dart';
import '../app_exception.dart';

class ErrorInterceptor extends Interceptor {
  // Esse método roda quando QUALQUER resposta chega com erro
  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    // Converte o erro HTTP em exceção tipada do Kite
    final exception = switch (err.response?.statusCode) {
      401 => AuthException('Sessão expirada. Faça login novamente.'),
      404 => NotFoundException('Recurso não encontrado.'),
      >= 500 => ServerException(
          'Erro no servidor.',
          statusCode: err.response?.statusCode,
        ),
      _ => NetworkException(
          err.message ?? 'Erro de conexão.',
          statusCode: err.response?.statusCode,
        ),
    };

    // Rejeita com a exceção tipada — o BaseNotifier vai capturar isso
    handler.reject(
      DioException(requestOptions: err.requestOptions, error: exception),
    );
  }
}
```

**Crie `lib/src/network/http_client.dart`:**

```dart
import 'package:dio/dio.dart';
import 'interceptors/auth_interceptor.dart';
import 'interceptors/error_interceptor.dart';

class KiteHttpClient {
  late final Dio _dio;
  late final AuthInterceptor _authInterceptor;

  KiteHttpClient({
    required String baseUrl,
    Duration timeout = const Duration(seconds: 30),
    String? token,
  }) {
    _authInterceptor = AuthInterceptor(token: token);

    _dio = Dio(
      BaseOptions(
        baseUrl: baseUrl,
        connectTimeout: timeout,
        receiveTimeout: timeout,
        headers: {'Content-Type': 'application/json'},
      ),
    );

    _dio.interceptors.addAll([
      _authInterceptor,   // 1º: injeta o token
      ErrorInterceptor(), // 2º: converte erros
      LogInterceptor(requestBody: true, responseBody: true), // 3º: loga
    ]);
  }

  Future<Response<T>> get<T>(String path, {Map<String, dynamic>? params}) =>
      _dio.get(path, queryParameters: params);

  Future<Response<T>> post<T>(String path, {dynamic data}) =>
      _dio.post(path, data: data);

  Future<Response<T>> put<T>(String path, {dynamic data}) =>
      _dio.put(path, data: data);

  Future<Response<T>> delete<T>(String path) =>
      _dio.delete(path);

  // Atualiza token em runtime (após login) sem recriar o cliente
  void updateToken(String? token) => _authInterceptor.updateToken(token);
}
```

**Crie `lib/src/network/api_response.dart`:**

```dart
// Wrapper que padroniza o que vem da API
class ApiResponse<T> {
  final T? data;
  final String? message;
  final int statusCode;
  final bool isSuccess;

  const ApiResponse({
    this.data,
    this.message,
    required this.statusCode,
    required this.isSuccess,
  });

  factory ApiResponse.success(T data, {int statusCode = 200}) => ApiResponse(
        data: data,
        statusCode: statusCode,
        isSuccess: true,
      );

  factory ApiResponse.error(String message, {int statusCode = 500}) =>
      ApiResponse(
        message: message,
        statusCode: statusCode,
        isSuccess: false,
      );
}
```

**Crie `lib/src/base/base_repository.dart`:**

```dart
import '../network/http_client.dart';
import '../network/api_response.dart';
import '../error/app_exception.dart';

// Todo repository do projeto do dev herda daqui
abstract class BaseRepository {
  final KiteHttpClient httpClient;
  const BaseRepository(this.httpClient);

  // Wrapper que converte ApiResponse em dado tipado ou lança exceção
  // O dev não precisa checar isSuccess manualmente em cada chamada
  Future<T> request<T>(Future<ApiResponse<T>> Function() call) async {
    final response = await call();
    if (response.isSuccess && response.data != null) {
      return response.data!;
    }
    throw AppException(response.message ?? 'Requisição falhou');
  }
}
```

**O que o dev escreve com isso:**

```dart
// O dev cria o repository do projeto herdando do Kite
class ProdutosRepository extends BaseRepository {
  ProdutosRepository(super.httpClient);

  Future<List<Produto>> getProdutos() async {
    // request() já trata o erro — o dev só mapeia o JSON
    return request(() async {
      final res = await httpClient.get('/produtos');
      final lista = res.data as List;
      return lista.map((e) => Produto.fromJson(e)).toList();
    });
  }
}
```

### Mini-projeto: pipeline de interceptors com transporte falso

**Objetivo:** entender interceptors (token no header, log) sem rede.

`kite_lab/bin/http_lab.dart`:

```dart
typedef Req = Map<String, String>;
typedef Transport = Future<int> Function(Req headers);
typedef Interceptor = Future<int> Function(Req headers, Transport next);

Interceptor authInterceptor(String Function() token) => (h, next) {
      h['Authorization'] = 'Bearer ${token()}';
      return next(h);
    };

Interceptor logInterceptor(List<String> log) => (h, next) async {
      log.add('-> ${h.keys.join(',')}');
      final status = await next(h);
      log.add('<- $status');
      return status;
    };

Transport compose(List<Interceptor> chain, Transport base) =>
    chain.reversed.fold(base, (next, i) => (h) => i(h, next));

Future<void> main() async {
  final log = <String>[];
  var token = 'abc';

  final send = compose(
    [logInterceptor(log), authInterceptor(() => token)],
    (h) async => h['Authorization'] == 'Bearer abc' ? 200 : 401,
  );

  print(await send({})); // 200
  token = 'velho';
  print(await send({})); // 401
  log.forEach(print);
}
```

**Como rodar:** `dart run bin/http_lab.dart`.

**O que observar:** o token é lido a cada requisição (função, não valor), então trocar de sessão não exige recriar o cliente. A ordem da lista define a ordem de execução.

---

## FASE 5 — Brand System (Whitelabel)

### O que é whitelabel e por que a arquitetura importa

Whitelabel = mesmo app, visuais diferentes por cliente. O erro mais comum é espalhar `if (marca == 'a')` pelo código. Isso vira um pesadelo para manter.

A abordagem certa é **injeção**: a marca é definida uma vez no `main.dart` e o resto do app acessa via provider, sem nenhum `if`.

```
main.dart (Marca A)          main.dart (Marca B)
      ↓                             ↓
   KiteApp(brand: marcaA)     KiteApp(brand: marcaB)
      ↓                             ↓
   brandProvider               brandProvider
      ↓                             ↓
qualquer widget lê a marca correta automaticamente
```

O código de negócio nunca sabe qual marca está rodando.

### Passo a passo

**Crie `lib/src/brand/kite_brand.dart`:**

```dart
import 'package:flutter/material.dart';

class KiteBrand {
  final String appName;
  final Color primaryColor;
  final Color secondaryColor;
  final Color backgroundColor;
  final Color errorColor;
  final String? fontFamily;
  final ImageProvider logo;
  final ImageProvider? splashBackground;

  // Configurações livres por marca (API url, e-mail de suporte, etc.)
  final Map<String, dynamic> config;

  const KiteBrand({
    required this.appName,
    required this.primaryColor,
    required this.logo,
    this.secondaryColor = const Color(0xFF03DAC6),
    this.backgroundColor = const Color(0xFFFFFFFF),
    this.errorColor = const Color(0xFFB00020),
    this.fontFamily,
    this.splashBackground,
    this.config = const {},
  });

  // Gera o ThemeData do Flutter automaticamente a partir da marca
  ThemeData toTheme() {
    return ThemeData(
      useMaterial3: true,
      colorScheme: ColorScheme.fromSeed(
        seedColor: primaryColor,
        secondary: secondaryColor,
        background: backgroundColor,
        error: errorColor,
      ),
      fontFamily: fontFamily,
    );
  }

  // Lê configurações custom com segurança de tipo
  T? getConfig<T>(String key) {
    final value = config[key];
    return value is T ? value : null;
  }
}
```

**Crie `lib/src/brand/brand_provider.dart`:**

```dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'kite_brand.dart';

// Provider global da marca — qualquer widget pode ler isso
// Lança erro se o dev não inicializar via KiteApp (intencionalmente)
final brandProvider = Provider<KiteBrand>((ref) {
  throw UnimplementedError(
    'brandProvider não inicializado. Use KiteApp() para iniciar o framework.',
  );
});
```

**Crie `lib/src/brand/kite_app.dart`:**

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../router/app_router.dart';
import 'kite_brand.dart';
import 'brand_provider.dart';

// O ponto de entrada do framework
// O dev usa isso em vez de MaterialApp diretamente
class KiteApp extends StatelessWidget {
  final KiteBrand brand;
  final KiteRouter router;

  const KiteApp({super.key, required this.brand, required this.router});

  @override
  Widget build(BuildContext context) {
    return ProviderScope(
      overrides: [
        // Aqui a mágica: sobrescreve o provider com a marca real
        brandProvider.overrideWithValue(brand),
      ],
      child: _AppContent(brand: brand, router: router),
    );
  }
}

class _AppContent extends ConsumerWidget {
  final KiteBrand brand;
  final KiteRouter router;

  const _AppContent({required this.brand, required this.router});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return MaterialApp.router(
      title: brand.appName,
      theme: brand.toTheme(), // tema gerado automaticamente da marca
      routerConfig: router.build(),
    );
  }
}
```

**Como um projeto com duas marcas fica:**

```
meu_app/
├── lib/
│   ├── features/           ← código compartilhado (nunca muda por marca)
│   └── core/router/
│       └── app_router.dart
├── brands/
│   ├── marca_a/
│   │   ├── main.dart       ← flutter run -t brands/marca_a/main.dart
│   │   ├── brand.dart
│   │   └── assets/logo.png
│   └── marca_b/
│       ├── main.dart
│       ├── brand.dart
│       └── assets/logo.png
└── pubspec.yaml
```

**`brands/marca_a/brand.dart`:**

```dart
import 'package:flutter/material.dart';
import 'package:kite_core/kite_core.dart';

final marcaABrand = KiteBrand(
  appName: 'Meu App - Marca A',
  primaryColor: Color(0xFF0057FF),
  logo: AssetImage('brands/marca_a/assets/logo.png'),
  config: {
    'apiUrl': 'https://api.marca-a.com',
  },
);
```

**`brands/marca_a/main.dart`:**

```dart
import 'package:flutter/material.dart';
import 'package:kite_core/kite_core.dart';
import '../../lib/core/router/app_router.dart';
import 'brand.dart';

void main() {
  runApp(KiteApp(
    brand: marcaABrand,
    router: AppRouter(),
  ));
}
```

**Rodando por marca:**

```bash
flutter run -t brands/marca_a/main.dart
flutter run -t brands/marca_b/main.dart
```

### Mini-projeto: whitelabel por injeção, sem `if` de marca

**Objetivo:** mostrar que o mesmo código de negócio produz resultados diferentes só trocando a marca injetada.

`kite_lab/bin/brand_lab.dart`:

```dart
class Brand {
  final String nome;
  final int corPrimaria; // 0xAARRGGBB
  final Map<String, Object> config;
  const Brand(this.nome, this.corPrimaria, {this.config = const {}});
}

const marcaA = Brand('Loja A', 0xFF1E88E5, config: {'suporte': 'a@x.com'});
const marcaB = Brand('Loja B', 0xFFE53935, config: {'suporte': 'b@x.com'});

// "Código de negócio": recebe a marca, nunca pergunta qual é.
String cabecalho(Brand b) =>
    '${b.nome} #${b.corPrimaria.toRadixString(16)} (${b.config['suporte']})';

void main(List<String> args) {
  final brand = args.contains('b') ? marcaB : marcaA; // único ponto de decisão
  print(cabecalho(brand));
}
```

**Como rodar:** `dart run bin/brand_lab.dart` e depois `dart run bin/brand_lab.dart b`.

**O que observar:** o único ramo está no `main`; `cabecalho` não tem `if`. No Kite real esse ponto é o `KiteApp(brand: ...)`.

---

## FASE 6 — O barrel file (exportando tudo)

Agora que você criou todas as partes, abra `lib/kite_core.dart` e exporte tudo:

```dart
library kite_core;

// Base
export 'src/base/base_notifier.dart';
export 'src/base/base_repository.dart';

// Network
export 'src/network/http_client.dart';
export 'src/network/api_response.dart';

// Error
export 'src/error/app_exception.dart';

// Router
export 'src/router/app_router.dart';

// Brand
export 'src/brand/kite_brand.dart';
export 'src/brand/kite_app.dart';
export 'src/brand/brand_provider.dart';
```

A partir daqui, quem instalar o Kite importa só:

```dart
import 'package:kite_core/kite_core.dart';
```

E tem acesso a tudo.

### Mini-projeto: teste de contrato do barrel

**Objetivo:** impedir que alguém esqueça (ou exponha sem querer) um export.

`kite_lab/test/api_publica_test.dart`:

```dart
import 'package:kite_lab/kite_lab.dart'; // só o barrel, nunca src/
import 'package:test/test.dart';

void main() {
  test('API pública acessível pelo barrel', () {
    expect(descricao(), contains('Kite'));
  });
}
```

Ative o lint que barra imports de `src/` em quem consome, em `analysis_options.yaml`:

```yaml
linter:
  rules:
    - implementation_imports
```

**Como rodar:** `dart test && dart analyze`.

**O que observar:** no pacote que consome, `import 'package:kite_lab/src/versao.dart'` gera o aviso `implementation_imports`. O teste não compila se um export sumir, funcionando como contrato.

---

## FASE 7 — CLI em Go

### Por que Go?

A CLI vai gerar arquivos e pastas. Go é perfeito para isso: compila num binário único sem dependências, roda em qualquer máquina, e você está aprendendo Go — então é prática real.

### O que a CLI vai fazer

```bash
kite create app meu_app       # cria projeto Flutter já com estrutura Kite
kite add feature produtos     # gera pasta lib/features/produtos/ com arquivos base
kite add brand marca_a        # gera pasta brands/marca_a/ com arquivos base
kite run --brand marca_a      # executa flutter run -t brands/marca_a/main.dart
```

### Passo a passo

**Setup:**

```bash
cd ../../cli  # volta pra raiz do kite, entra em cli/
go mod init github.com/seu_usuario/kite-cli
go get github.com/spf13/cobra@latest
```

**Estrutura:**

```
cli/
├── main.go
├── go.mod
└── cmd/
    ├── root.go
    ├── create.go
    ├── add.go
    └── run.go
```

**`main.go`** — só chama o comando raiz:

```go
package main

import "github.com/seu_usuario/kite-cli/cmd"

func main() {
    cmd.Execute()
}
```

**`cmd/root.go`** — define o comando `kite`:

```go
package cmd

import (
    "fmt"
    "os"
    "github.com/spf13/cobra"
)

var rootCmd = &cobra.Command{
    Use:   "kite",
    Short: "Kite Framework CLI",
}

func Execute() {
    if err := rootCmd.Execute(); err != nil {
        fmt.Fprintln(os.Stderr, err)
        os.Exit(1)
    }
}

func init() {
    rootCmd.AddCommand(createCmd)
    rootCmd.AddCommand(addCmd)
    rootCmd.AddCommand(runCmd)
}
```

**`cmd/run.go`** — o mais simples, ótimo para começar:

```go
package cmd

import (
    "fmt"
    "os"
    "os/exec"
    "github.com/spf13/cobra"
)

var runCmd = &cobra.Command{
    Use:   "run",
    Short: "Roda o app com uma marca",
    RunE: func(cmd *cobra.Command, args []string) error {
        brand, _ := cmd.Flags().GetString("brand")
        if brand == "" {
            return fmt.Errorf("use: kite run --brand <nome>")
        }

        entry := fmt.Sprintf("brands/%s/main.dart", brand)

        // Verifica se a marca existe
        if _, err := os.Stat(entry); os.IsNotExist(err) {
            return fmt.Errorf("marca '%s' não encontrada", brand)
        }

        fmt.Printf("🚀 Rodando brand '%s'...\n", brand)

        // Chama o Flutter real — a CLI é só um atalho
        c := exec.Command("flutter", "run", "-t", entry)
        c.Stdout = os.Stdout
        c.Stderr = os.Stderr
        return c.Run()
    },
}

func init() {
    runCmd.Flags().String("brand", "", "Nome da marca")
}
```

**`cmd/add.go`** — gera feature e brand:

```go
package cmd

import (
    "fmt"
    "os"
    "path/filepath"
    "strings"
    "github.com/spf13/cobra"
)

var addCmd = &cobra.Command{
    Use:   "add",
    Short: "Adiciona feature ou brand ao projeto",
}

var addFeatureCmd = &cobra.Command{
    Use:  "feature [nome]",
    Args: cobra.ExactArgs(1),
    RunE: func(cmd *cobra.Command, args []string) error {
        name := args[0]
        base := filepath.Join("lib", "features", name)

        // Cria as pastas da feature
        for _, dir := range []string{"models", "providers"} {
            if err := os.MkdirAll(filepath.Join(base, dir), 0755); err != nil {
                return err
            }
        }

        pascal := toPascal(name)

        // Gera o notifier
        notifier := fmt.Sprintf(`import 'package:kite_core/kite_core.dart';

class %sNotifier extends BaseNotifier<dynamic> {
  Future<void> load() async {
    await run(() async {
      // TODO: buscar dados aqui
    });
  }
}
`, pascal)

        writeFile(filepath.Join(base, name+"_notifier.dart"), notifier)
        fmt.Printf("✅ Feature '%s' criada em %s\n", name, base)
        return nil
    },
}

var addBrandCmd = &cobra.Command{
    Use:  "brand [nome]",
    Args: cobra.ExactArgs(1),
    RunE: func(cmd *cobra.Command, args []string) error {
        name := args[0]
        base := filepath.Join("brands", name)

        os.MkdirAll(filepath.Join(base, "assets"), 0755)

        brandFile := fmt.Sprintf(`import 'package:flutter/material.dart';
import 'package:kite_core/kite_core.dart';

final %sBrand = KiteBrand(
  appName: '%s App',
  primaryColor: Color(0xFF000000), // TODO: cor da marca
  logo: AssetImage('brands/%s/assets/logo.png'),
  config: {
    'apiUrl': 'https://api.%s.com',
  },
);
`, name, toPascal(name), name, name)

        mainFile := fmt.Sprintf(`import 'package:flutter/material.dart';
import 'package:kite_core/kite_core.dart';
import '../../lib/core/router/app_router.dart';
import 'brand.dart';

void main() {
  runApp(KiteApp(
    brand: %sBrand,
    router: AppRouter(),
  ));
}
`, name)

        writeFile(filepath.Join(base, "brand.dart"), brandFile)
        writeFile(filepath.Join(base, "main.dart"), mainFile)

        fmt.Printf("✅ Brand '%s' criada em %s\n", name, base)
        fmt.Printf("   Edite %s/brand.dart com as cores e logo.\n", base)
        return nil
    },
}

func toPascal(s string) string {
    parts := strings.Split(s, "_")
    for i, p := range parts {
        if len(p) > 0 {
            parts[i] = strings.ToUpper(p[:1]) + p[1:]
        }
    }
    return strings.Join(parts, "")
}

func writeFile(path, content string) error {
    return os.WriteFile(path, []byte(content), 0644)
}

func init() {
    addCmd.AddCommand(addFeatureCmd)
    addCmd.AddCommand(addBrandCmd)
}
```

**Compilando:**

```bash
# macOS
go build -o bin/kite ./

# testar
./bin/kite --help
./bin/kite add brand minha_marca
```

### Mini-projeto: gerador de arquivos a partir de template

**Objetivo:** o núcleo da CLI (template + nome vira arquivo) em um único `main.go`.

`kitelab/main.go`:

```go
package main

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"text/template"
)

const tpl = `class {{.Pascal}}Notifier extends BaseNotifier<List<{{.Pascal}}>> {}
`

func pascal(s string) string {
	var b strings.Builder
	for _, p := range strings.Split(s, "_") {
		if p != "" {
			b.WriteString(strings.ToUpper(p[:1]) + p[1:])
		}
	}
	return b.String()
}

func main() {
	if len(os.Args) < 3 || os.Args[1] != "add" {
		fmt.Println("uso: kitelab add <nome_snake>")
		os.Exit(1)
	}
	nome := os.Args[2]
	out := filepath.Join("out", nome+"_notifier.dart")
	if err := os.MkdirAll("out", 0o755); err != nil {
		panic(err)
	}
	f, err := os.Create(out)
	if err != nil {
		panic(err)
	}
	defer f.Close()
	t := template.Must(template.New("n").Parse(tpl))
	if err := t.Execute(f, map[string]string{"Pascal": pascal(nome)}); err != nil {
		panic(err)
	}
	fmt.Println("criado:", out)
}
```

**Como rodar:**

```bash
go mod init kitelab
go run . add minha_marca
cat out/minha_marca_notifier.dart
```

**O que observar:** a saída é `class MinhaMarcaNotifier extends ...`. Rodar de novo sobrescreve o arquivo; tratar "já existe" é o próximo passo natural da CLI real.

---

## Ordem de implementação (uma coisa de cada vez)

```
Dia 1-2:   Fase 1 — criar o pacote, estrutura de pastas
Dia 3-4:   Fase 2 — AppState (sealed) + BaseNotifier
Dia 5:     Escrever testes do BaseNotifier antes de continuar
Dia 6-7:   Fase 3 — hierarquia de exceções
Dia 8-9:   Fase 4 — interceptors + KiteHttpClient + BaseRepository
Dia 10-12: Fase 5 — KiteBrand + brandProvider + KiteApp
Dia 13:    Fase 6 — barrel file, testar importação no projeto real
Dia 14-18: Fase 7 — CLI em Go (comece pelo run, depois add)
```

---

## Checklist antes de avançar cada fase

**Fase 2 (estado):**

- [ ] `AppStateLoading`, `AppStateSuccess`, `AppStateError` existem
- [ ] `BaseNotifier.run()` muda o estado em cada caso
- [ ] Escreveu teste com `StateNotifier` para os 3 casos

**Fase 4 (HTTP):**

- [ ] `AuthInterceptor` injeta o token em todo request
- [ ] `ErrorInterceptor` converte status HTTP em exceção tipada
- [ ] `KiteHttpClient.updateToken()` atualiza sem recriar o cliente

**Fase 5 (brand):**

- [ ] `KiteBrand.toTheme()` gera `ThemeData` sem erros
- [ ] `KiteApp` injeta a marca no `brandProvider`
- [ ] Qualquer widget consegue ler `ref.watch(brandProvider)`
- [ ] Dois `main.dart` diferentes → dois temas diferentes

**Fase 7 (CLI):**

- [ ] `kite run --brand x` chama `flutter run -t brands/x/main.dart`
- [ ] `kite add brand x` gera `brands/x/brand.dart` e `brands/x/main.dart`
- [ ] `kite add feature x` gera `lib/features/x/x_notifier.dart`

---

## Referências

- [Criando packages Flutter](https://docs.flutter.dev/packages-and-plugins/developing-packages)
- [Sealed classes Dart](https://dart.dev/language/class-modifiers#sealed)
- [Dio interceptors](https://pub.dev/packages/dio#interceptors)
- [Riverpod — StateNotifier](https://riverpod.dev/docs/concepts/providers)
- [Cobra — CLI em Go](https://github.com/spf13/cobra)
- [GoRouter](https://pub.dev/packages/go_router)

---

_Versão aplicada — leia cada fase antes de implementar._
