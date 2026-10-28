# Consumo de APIs com Dio e JSON – Guia de Referência

## Índice

- [1. Fundamentos de REST no mobile](#1-fundamentos-de-rest-no-mobile)
  - [1.1 Verbos, status e contratos](#11-verbos-status-e-contratos)
  - [1.2 Particularidades do mobile](#12-particularidades-do-mobile)
- [2. http versus Dio](#2-http-versus-dio)
  - [2.1 Pacote http](#21-pacote-http)
  - [2.2 Dio](#22-dio)
  - [2.3 Comparativo](#23-comparativo)
- [3. Configurando o Dio](#3-configurando-o-dio)
  - [Mini-projeto: Pokédex com GET tipado](#mini-projeto-pokédex-com-get-tipado)
- [4. Interceptors](#4-interceptors)
  - [4.1 Autenticação](#41-autenticação)
  - [4.2 Refresh token](#42-refresh-token)
  - [4.3 Retry com backoff](#43-retry-com-backoff)
  - [4.4 Log](#44-log)
  - [Mini-projeto: Interceptor de log com token e tempo](#mini-projeto-interceptor-de-log-com-token-e-tempo)
  - [Mini-projeto: Retry com backoff e adapter instável](#mini-projeto-retry-com-backoff-e-adapter-instável)
- [5. Tratamento de erros](#5-tratamento-de-erros)
  - [5.1 Hierarquia de falhas](#51-hierarquia-de-falhas)
  - [5.2 Result com sealed class](#52-result-com-sealed-class)
  - [Mini-projeto: Busca de CEP com estados loading, erro e sucesso](#mini-projeto-busca-de-cep-com-estados-loading-erro-e-sucesso)
- [6. Serialização JSON](#6-serialização-json)
  - [6.1 json_serializable](#61-json_serializable)
  - [6.2 freezed](#62-freezed)
  - [Mini-projeto: Modelo com json_serializable](#mini-projeto-modelo-com-json_serializable)
- [7. Repository e DataSource](#7-repository-e-datasource)
  - [Mini-projeto: Lista com paginação infinita](#mini-projeto-lista-com-paginação-infinita)
- [8. Cancelamento de requisições](#8-cancelamento-de-requisições)
  - [Mini-projeto: Busca com debounce e cancelamento](#mini-projeto-busca-com-debounce-e-cancelamento)
- [9. Upload e download](#9-upload-e-download)
  - [9.1 Upload multipart com progresso](#91-upload-multipart-com-progresso)
- [10. Cache HTTP](#10-cache-http)
  - [Mini-projeto: Cache em memória com TTL](#mini-projeto-cache-em-memória-com-ttl)
- [11. Mock e testes](#11-mock-e-testes)
  - [11.1 Unit test com mocktail](#111-unit-test-com-mocktail)
- [12. Projeto: Leitor de Posts](#12-projeto-leitor-de-posts)
- [13. Erros comuns](#13-erros-comuns)
- [14. Checklist](#14-checklist)

---

## 1. Fundamentos de REST no mobile

### 1.1 Verbos, status e contratos

| Verbo | Semântica | Idempotente | Status típicos |
|---|---|---|---|
| GET | Ler recurso | Sim | 200, 304, 404 |
| POST | Criar ou executar ação | Não | 201, 400, 422 |
| PUT | Substituir recurso | Sim | 200, 204 |
| PATCH | Alterar parcialmente | Não necessariamente | 200, 204 |
| DELETE | Remover | Sim | 204, 404 |

Grupos de status: 2xx sucesso, 3xx redirecionamento/cache, 4xx erro do cliente (401 não autenticado, 403 sem permissão, 409 conflito, 422 validação, 429 limite de taxa), 5xx erro do servidor. Retry automático só é seguro em verbos idempotentes (ou com chave de idempotência no POST).

### 1.2 Particularidades do mobile

- A rede é instável: timeouts, troca de Wi-Fi/4G, modo avião. Planeje falhas como fluxo normal.
- O app pode morrer a qualquer momento: não confie em requisições longas em memória.
- Tokens expiram com o app em segundo plano: o refresh precisa ser transparente.
- Payloads grandes custam bateria e dados: paginação, compressão e cache.
- Nunca confie no dado do servidor: valide e trate campos nulos/ausentes.

---

## 2. http versus Dio

### 2.1 Pacote http

Leve e oficial (dart.dev). Suficiente para chamadas simples.

```dart
import 'dart:convert';
import 'package:http/http.dart' as http;

Future<List<Map<String, dynamic>>> fetchPosts() async {
  final res = await http
      .get(
        Uri.https('api.exemplo.com', '/v1/posts', {'page': '1'}),
        headers: {'Accept': 'application/json'},
      )
      .timeout(const Duration(seconds: 15));

  if (res.statusCode != 200) {
    throw http.ClientException('Status ${res.statusCode}', res.request?.url);
  }
  return (jsonDecode(utf8.decode(res.bodyBytes)) as List)
      .cast<Map<String, dynamic>>();
}
```

Para interceptar, é preciso envolver `http.Client` (`BaseClient`) manualmente.

### 2.2 Dio

Cliente completo: `BaseOptions`, interceptors, `CancelToken`, progresso de upload/download, `FormData`, transformers, adaptadores e erros tipados (`DioException`).

```yaml
dependencies:
  dio: ^5.4.0 # confira a versão atual no pub.dev
```

### 2.3 Comparativo

| Recurso | http | Dio |
|---|---|---|
| Interceptors | Manual (wrapper) | Nativo |
| Cancelamento | Limitado | `CancelToken` |
| Progresso upload/download | Manual | `onSendProgress`/`onReceiveProgress` |
| Timeouts granulares | `Future.timeout` | connect, send, receive |
| Multipart | `MultipartRequest` | `FormData` |
| Erro tipado | Exceções genéricas | `DioException` com `type` |
| Tamanho | Menor | Maior |
| Decodificação JSON | Manual | Automática (`responseType`) |

Recomendação: `http` para scripts, SDKs pequenos e apps simples; Dio para apps com autenticação, refresh, upload e observabilidade. Retrofit (gerador sobre Dio) é opcional para declarar endpoints como interfaces.

---

## 3. Configurando o Dio

Centralize em uma fábrica com URL base, timeouts e headers. Não use `Dio()` espalhado pelo código.

```dart
import 'package:dio/dio.dart';

class ApiClient {
  ApiClient({required String baseUrl, List<Interceptor> interceptors = const []})
      : dio = Dio(
          BaseOptions(
            baseUrl: baseUrl,
            connectTimeout: const Duration(seconds: 10),
            sendTimeout: const Duration(seconds: 15),
            receiveTimeout: const Duration(seconds: 20),
            responseType: ResponseType.json,
            headers: {'Accept': 'application/json'},
            // por padrão, 4xx/5xx viram DioException
            validateStatus: (status) => status != null && status >= 200 && status < 300,
          ),
        ) {
    dio.interceptors.addAll(interceptors);
  }

  final Dio dio;
}
```

Ambientes: injete `baseUrl` por flavor ou `--dart-define=API_URL=...` e leia com `String.fromEnvironment('API_URL')`.

### Mini-projeto: Pokédex com GET tipado

Objetivo: configurar um `Dio` com `BaseOptions` e converter o JSON da PokéAPI em um modelo tipado, em vez de trabalhar com `Map` solto na UI. Dependência: `dio` (use o `pubspec.yaml` de um app novo).

```dart
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';

class Pokemon {
  const Pokemon({required this.id, required this.name, required this.types, this.sprite});

  factory Pokemon.fromJson(Map<String, dynamic> json) => Pokemon(
        id: json['id'] as int,
        name: json['name'] as String,
        types: [for (final t in json['types'] as List) t['type']['name'] as String],
        sprite: json['sprites']['front_default'] as String?,
      );

  final int id;
  final String name;
  final List<String> types;
  final String? sprite;
}

final dio = Dio(BaseOptions(
  baseUrl: 'https://pokeapi.co/api/v2/',
  connectTimeout: const Duration(seconds: 10),
  receiveTimeout: const Duration(seconds: 15),
));

Future<Pokemon> fetchPokemon(String name) async {
  final res = await dio.get<Map<String, dynamic>>('pokemon/${name.toLowerCase().trim()}');
  return Pokemon.fromJson(res.data!);
}

void main() => runApp(const MaterialApp(home: PokedexPage()));

class PokedexPage extends StatefulWidget {
  const PokedexPage({super.key});
  @override
  State<PokedexPage> createState() => _PokedexPageState();
}

class _PokedexPageState extends State<PokedexPage> {
  final _ctrl = TextEditingController(text: 'pikachu');
  Future<Pokemon>? _future;

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Pokédex')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(children: [
          TextField(
            controller: _ctrl,
            decoration: const InputDecoration(labelText: 'Nome ou número'),
            onSubmitted: (_) => setState(() => _future = fetchPokemon(_ctrl.text)),
          ),
          const SizedBox(height: 16),
          if (_future != null)
            FutureBuilder<Pokemon>(
              future: _future,
              builder: (context, snap) {
                if (snap.connectionState != ConnectionState.done) {
                  return const CircularProgressIndicator();
                }
                if (snap.hasError) return Text('Falhou: ${snap.error}');
                final p = snap.data!;
                return Column(children: [
                  if (p.sprite != null) Image.network(p.sprite!, scale: 0.5),
                  Text('#${p.id} ${p.name}', style: Theme.of(context).textTheme.headlineSmall),
                  Text(p.types.join(' / ')),
                ]);
              },
            ),
        ]),
      ),
    );
  }
}
```

Como rodar: `flutter create pokedex`, substitua `lib/main.dart`, rode `flutter pub add dio` e `flutter run`. Digite um nome e confirme no teclado.

O que observar: o `baseUrl` evita repetir o host; `res.data` já chega como `Map` por causa do tipo genérico e do `responseType` json; a UI só conhece `Pokemon`. Digite um nome inexistente (`xyz`) e veja a `DioException` com 404 chegando crua na tela: é o problema que a seção 5 resolve.

---

## 4. Interceptors

Um `Interceptor` observa `onRequest`, `onResponse` e `onError`. A ordem de registro importa: requisições passam na ordem, respostas na ordem inversa.

### 4.1 Autenticação

```dart
abstract interface class TokenStorage {
  Future<String?> readAccess();
  Future<String?> readRefresh();
  Future<void> save({required String access, required String refresh});
  Future<void> clear();
}

class AuthInterceptor extends Interceptor {
  AuthInterceptor(this._tokens);
  final TokenStorage _tokens;

  @override
  Future<void> onRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) async {
    // permite pular auth em rotas públicas: options.extra['auth'] = false
    if (options.extra['auth'] != false) {
      final token = await _tokens.readAccess();
      if (token != null) options.headers['Authorization'] = 'Bearer $token';
    }
    handler.next(options);
  }
}
```

### 4.2 Refresh token

O desafio é concorrência: várias requisições recebem 401 ao mesmo tempo, mas só um refresh deve ocorrer. Use um `Future` compartilhado e um Dio separado (sem o interceptor) para evitar recursão.

```dart
class RefreshInterceptor extends Interceptor {
  RefreshInterceptor({
    required this.dio,
    required this.tokens,
    required this.refreshDio,
    required this.onSessionExpired,
  });

  final Dio dio; // cliente principal, usado para repetir a chamada
  final Dio refreshDio; // cliente "limpo", sem interceptors de auth
  final TokenStorage tokens;
  final void Function() onSessionExpired;

  Future<String?>? _refreshing;

  @override
  Future<void> onError(DioException err, ErrorInterceptorHandler handler) async {
    final is401 = err.response?.statusCode == 401;
    final alreadyRetried = err.requestOptions.extra['retried'] == true;
    final isRefreshCall = err.requestOptions.path.contains('/auth/refresh');

    if (!is401 || alreadyRetried || isRefreshCall) {
      return handler.next(err);
    }

    // todas as requisições concorrentes aguardam o mesmo refresh
    _refreshing ??= _doRefresh().whenComplete(() => _refreshing = null);
    final newAccess = await _refreshing;

    if (newAccess == null) {
      await tokens.clear();
      onSessionExpired();
      return handler.next(err);
    }

    final opts = err.requestOptions
      ..headers['Authorization'] = 'Bearer $newAccess'
      ..extra['retried'] = true;

    try {
      final response = await dio.fetch<dynamic>(opts);
      handler.resolve(response);
    } on DioException catch (e) {
      handler.next(e);
    }
  }

  Future<String?> _doRefresh() async {
    final refresh = await tokens.readRefresh();
    if (refresh == null) return null;
    try {
      final res = await refreshDio.post<Map<String, dynamic>>(
        '/auth/refresh',
        data: {'refreshToken': refresh},
      );
      final access = res.data!['accessToken'] as String;
      final newRefresh = res.data!['refreshToken'] as String;
      await tokens.save(access: access, refresh: newRefresh);
      return access;
    } on DioException {
      return null;
    }
  }
}
```

Pontos de atenção: refresh tokens rotativos (cada uso gera um novo) exigem exatamente um refresh por vez, que é o que o `_refreshing` garante. Falha de rede durante o refresh não deve deslogar o usuário: só faça `clear()` quando o servidor responder 401/403 ao refresh.

### 4.3 Retry com backoff

Repita apenas falhas transitórias (timeout, conexão, 502/503/504) e requisições idempotentes.

```dart
import 'dart:math';

class RetryInterceptor extends Interceptor {
  RetryInterceptor(this.dio, {this.maxRetries = 3});

  final Dio dio;
  final int maxRetries;

  bool _isRetryable(DioException e) {
    final method = e.requestOptions.method.toUpperCase();
    final idempotent = const {'GET', 'HEAD', 'PUT', 'DELETE', 'OPTIONS'}.contains(method);
    if (!idempotent) return false;

    switch (e.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
      case DioExceptionType.connectionError:
        return true;
      case DioExceptionType.badResponse:
        final s = e.response?.statusCode ?? 0;
        return s == 502 || s == 503 || s == 504;
      default:
        return false; // cancelamentos e erros de parse não repetem
    }
  }

  @override
  Future<void> onError(DioException err, ErrorInterceptorHandler handler) async {
    final attempt = (err.requestOptions.extra['attempt'] as int?) ?? 0;
    if (attempt >= maxRetries || !_isRetryable(err)) {
      return handler.next(err);
    }

    // backoff exponencial com jitter: 500ms, 1s, 2s (+ aleatório)
    final delay = Duration(
      milliseconds: 500 * pow(2, attempt).toInt() + Random().nextInt(250),
    );
    await Future<void>.delayed(delay);

    err.requestOptions.extra['attempt'] = attempt + 1;
    try {
      handler.resolve(await dio.fetch<dynamic>(err.requestOptions));
    } on DioException catch (e) {
      handler.next(e);
    }
  }
}
```

Respeite o header `Retry-After` em respostas 429/503 quando existir.

### 4.4 Log

Use `LogInterceptor` apenas em debug e oculte dados sensíveis.

Montagem recomendada (ordem: auth, refresh, retry, log):

```dart
final refreshDio = Dio(BaseOptions(baseUrl: baseUrl));
final api = ApiClient(baseUrl: baseUrl);
api.dio.interceptors.addAll([
  AuthInterceptor(tokens),
  RefreshInterceptor(
    dio: api.dio,
    refreshDio: refreshDio,
    tokens: tokens,
    onSessionExpired: authController.signOut,
  ),
  RetryInterceptor(api.dio),
  if (kDebugMode) LogInterceptor(),
]);
```

### Mini-projeto: Interceptor de log com token e tempo

Objetivo: ver um interceptor em ação, injetando um header `Authorization` fictício e medindo a duração de cada chamada, com o log exibido na própria tela (JSONPlaceholder). Dependência: `dio`.

```dart
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';

final logs = ValueNotifier<List<String>>([]);

void _log(String line) => logs.value = [line, ...logs.value];

class TimingLogInterceptor extends Interceptor {
  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    options.headers['Authorization'] = 'Bearer token-de-demo';
    options.extra['sw'] = Stopwatch()..start();
    final auth = options.headers['Authorization'].toString().replaceAll(RegExp(r'\S+$'), '***');
    _log('-> ${options.method} ${options.uri.path} [Authorization: $auth]');
    handler.next(options);
  }

  String _ms(RequestOptions o) => '${(o.extra['sw'] as Stopwatch).elapsedMilliseconds}ms';

  @override
  void onResponse(Response<dynamic> res, ResponseInterceptorHandler handler) {
    _log('<- ${res.statusCode} ${res.requestOptions.uri.path} (${_ms(res.requestOptions)})');
    handler.next(res);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    final code = err.response?.statusCode ?? err.type.name;
    _log('!! $code ${err.requestOptions.uri.path} (${_ms(err.requestOptions)})');
    handler.next(err);
  }
}

final dio = Dio(BaseOptions(baseUrl: 'https://jsonplaceholder.typicode.com'))
  ..interceptors.add(TimingLogInterceptor());

void main() => runApp(const MaterialApp(home: LogPage()));

class LogPage extends StatelessWidget {
  const LogPage({super.key});

  Future<void> _call(String path) async {
    try {
      await dio.get<dynamic>(path);
    } on DioException {
      // já registrado pelo interceptor
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Interceptor de log')),
      body: Column(children: [
        Wrap(spacing: 8, children: [
          ElevatedButton(onPressed: () => _call('/posts/1'), child: const Text('200')),
          ElevatedButton(onPressed: () => _call('/posts/99999'), child: const Text('404')),
          ElevatedButton(onPressed: () => _call('/posts?_limit=100'), child: const Text('Lista')),
        ]),
        Expanded(
          child: ValueListenableBuilder<List<String>>(
            valueListenable: logs,
            builder: (_, lines, __) => ListView(
              children: [for (final l in lines) ListTile(dense: true, title: Text(l))],
            ),
          ),
        ),
      ]),
    );
  }
}
```

Como rodar: `flutter create log_demo`, substitua `lib/main.dart`, `flutter pub add dio`, `flutter run`. Toque nos três botões várias vezes.

O que observar: o token é adicionado em um único lugar e nunca aparece no log (redigido); o `Stopwatch` viaja em `options.extra` da requisição até a resposta ou erro; o 404 passa por `onError`, não por `onResponse`, porque o `validateStatus` padrão rejeita 4xx.

### Mini-projeto: Retry com backoff e adapter instável

Objetivo: testar o retry sem depender de um servidor que falhe de verdade, usando um `HttpClientAdapter` que devolve 503 nas primeiras chamadas. É um programa Dart puro. Dependência: `dio`.

```dart
import 'dart:typed_data';
import 'package:dio/dio.dart';

/// Devolve 503 nas primeiras [failures] chamadas e depois delega ao adapter real.
class FlakyAdapter implements HttpClientAdapter {
  FlakyAdapter(this._real, {this.failures = 2});
  final HttpClientAdapter _real;
  final int failures;
  int calls = 0;

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) async {
    calls++;
    if (calls <= failures) return ResponseBody.fromString('indisponível', 503);
    return _real.fetch(options, requestStream, cancelFuture);
  }

  @override
  void close({bool force = false}) => _real.close(force: force);
}

class RetryInterceptor extends Interceptor {
  RetryInterceptor(this.dio, {this.maxRetries = 3});
  final Dio dio;
  final int maxRetries;

  @override
  Future<void> onError(DioException err, ErrorInterceptorHandler handler) async {
    final attempt = (err.requestOptions.extra['attempt'] as int?) ?? 0;
    final status = err.response?.statusCode ?? 0;
    final transient = status == 502 || status == 503 || status == 504;
    if (!transient || err.requestOptions.method != 'GET' || attempt >= maxRetries) {
      return handler.next(err);
    }
    final delay = Duration(milliseconds: 200 * (1 << attempt)); // 200, 400, 800 ms
    print('tentativa ${attempt + 1} falhou ($status); nova em ${delay.inMilliseconds}ms');
    await Future<void>.delayed(delay);
    err.requestOptions.extra['attempt'] = attempt + 1;
    try {
      handler.resolve(await dio.fetch<dynamic>(err.requestOptions));
    } on DioException catch (e) {
      handler.next(e);
    }
  }
}

Future<void> main() async {
  final dio = Dio(BaseOptions(baseUrl: 'https://jsonplaceholder.typicode.com'));
  final flaky = FlakyAdapter(dio.httpClientAdapter);
  dio.httpClientAdapter = flaky;
  dio.interceptors.add(RetryInterceptor(dio));

  final res = await dio.get<dynamic>('/posts/1');
  print('OK ${res.statusCode} após ${flaky.calls} chamadas: ${res.data['title']}');
}
```

Como rodar: `dart create retry_demo`, `dart pub add dio`, substitua `bin/retry_demo.dart` e rode `dart run`. Mude `failures` para 5 e veja o erro final, depois de 3 retentativas.

O que observar: os atrasos dobram a cada tentativa; o contador `extra['attempt']` viaja com a requisição; e o adapter fake é o mesmo recurso usado em testes para simular falhas sem rede.

---

## 5. Tratamento de erros

### 5.1 Hierarquia de falhas

Não deixe `DioException` vazar para a UI. Converta para um tipo de domínio.

```dart
sealed class Failure implements Exception {
  const Failure(this.message);
  final String message;
}

final class NetworkFailure extends Failure {
  const NetworkFailure() : super('Sem conexão. Verifique sua internet.');
}

final class TimeoutFailure extends Failure {
  const TimeoutFailure() : super('A requisição demorou demais.');
}

final class UnauthorizedFailure extends Failure {
  const UnauthorizedFailure() : super('Sessão expirada.');
}

final class ValidationFailure extends Failure {
  const ValidationFailure(super.message, this.fields);
  final Map<String, List<String>> fields;
}

final class ServerFailure extends Failure {
  const ServerFailure(this.statusCode) : super('Erro no servidor.');
  final int statusCode;
}

final class UnknownFailure extends Failure {
  const UnknownFailure([super.message = 'Erro inesperado.']);
}

Failure mapDioError(DioException e) {
  switch (e.type) {
    case DioExceptionType.connectionTimeout:
    case DioExceptionType.sendTimeout:
    case DioExceptionType.receiveTimeout:
      return const TimeoutFailure();
    case DioExceptionType.connectionError:
      return const NetworkFailure();
    case DioExceptionType.badResponse:
      final status = e.response?.statusCode ?? 0;
      if (status == 401) return const UnauthorizedFailure();
      if (status == 422) {
        final data = e.response?.data;
        final errors = (data is Map ? data['errors'] : null) as Map?;
        return ValidationFailure(
          'Dados inválidos.',
          {
            for (final entry in (errors ?? {}).entries)
              entry.key.toString(): List<String>.from(entry.value as List),
          },
        );
      }
      return ServerFailure(status);
    default:
      return UnknownFailure(e.message ?? 'Erro inesperado.');
  }
}
```

### 5.2 Result com sealed class

Dart 3 com `sealed` e pattern matching dispensa pacote para o padrão Result.

```dart
sealed class Result<T> {
  const Result();
}

final class Ok<T> extends Result<T> {
  const Ok(this.value);
  final T value;
}

final class Err<T> extends Result<T> {
  const Err(this.failure);
  final Failure failure;
}

extension ResultX<T> on Result<T> {
  R fold<R>(R Function(T value) ok, R Function(Failure f) err) => switch (this) {
        Ok(:final value) => ok(value),
        Err(:final failure) => err(failure),
      };
}

// Uso na camada de apresentação
Widget build(BuildContext context, Result<List<Post>> result) {
  return switch (result) {
    Ok(:final value) => PostList(posts: value),
    Err(failure: UnauthorizedFailure()) => const LoginPrompt(),
    Err(:final failure) => ErrorView(message: failure.message),
  };
}
```

O compilador exige cobertura de todos os casos (exhaustiveness), o que evita estados esquecidos.

### Mini-projeto: Busca de CEP com estados loading, erro e sucesso

Objetivo: modelar o estado da tela como `sealed class` e converter `DioException` em mensagens amigáveis, com a API ViaCEP. Dependência: `dio`.

```dart
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';

sealed class CepState {
  const CepState();
}

final class Idle extends CepState {
  const Idle();
}

final class Loading extends CepState {
  const Loading();
}

final class Success extends CepState {
  const Success(this.address);
  final String address;
}

final class Failed extends CepState {
  const Failed(this.message);
  final String message;
}

final _dio = Dio(BaseOptions(
  baseUrl: 'https://viacep.com.br/ws/',
  connectTimeout: const Duration(seconds: 8),
  receiveTimeout: const Duration(seconds: 8),
));

Future<CepState> lookup(String cep) async {
  try {
    final res = await _dio.get<Map<String, dynamic>>('$cep/json/');
    final d = res.data!;
    // CEP bem formado mas inexistente volta 200 com {"erro": true}
    if (d['erro'] != null) return const Failed('CEP não encontrado.');
    return Success('${d['logradouro']}, ${d['bairro']}\n${d['localidade']} - ${d['uf']}');
  } on DioException catch (e) {
    return Failed(switch (e.type) {
      DioExceptionType.connectionTimeout || DioExceptionType.receiveTimeout => 'Tempo esgotado.',
      DioExceptionType.connectionError => 'Sem conexão.',
      DioExceptionType.badResponse => 'Formato de CEP inválido (use 8 dígitos).',
      _ => 'Erro inesperado.',
    });
  }
}

void main() => runApp(const MaterialApp(home: CepPage()));

class CepPage extends StatefulWidget {
  const CepPage({super.key});
  @override
  State<CepPage> createState() => _CepPageState();
}

class _CepPageState extends State<CepPage> {
  final _ctrl = TextEditingController(text: '01001000');
  CepState _state = const Idle();

  Future<void> _search() async {
    setState(() => _state = const Loading());
    final result = await lookup(_ctrl.text.trim());
    if (!mounted) return;
    setState(() => _state = result);
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final body = switch (_state) {
      Idle() => const Text('Informe um CEP.'),
      Loading() => const CircularProgressIndicator(),
      Success(:final address) => Text(address),
      Failed(:final message) => Text(message, style: const TextStyle(color: Colors.red)),
    };
    return Scaffold(
      appBar: AppBar(title: const Text('Busca de CEP')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(children: [
          TextField(controller: _ctrl, keyboardType: TextInputType.number),
          const SizedBox(height: 12),
          FilledButton(onPressed: _state is Loading ? null : _search, child: const Text('Buscar')),
          const SizedBox(height: 24),
          body,
        ]),
      ),
    );
  }
}
```

Como rodar: `flutter create cep_demo`, substitua `lib/main.dart`, `flutter pub add dio`, `flutter run`. Teste `01001000` (sucesso), `99999999` (200 com `erro`), `123` (400) e ative o modo avião (sem conexão).

O que observar: o `switch` sobre o `sealed` não compila se faltar um estado; o botão é desabilitado em `Loading`; e uma API pode sinalizar falha dentro de um 200, então só tratar `DioException` não basta.

## 6. Serialização JSON

### 6.1 json_serializable

Gera `fromJson`/`toJson` com base em anotações.

```yaml
dependencies:
  json_annotation: ^4.9.0
dev_dependencies:
  json_serializable: ^6.8.0
  build_runner: ^2.4.0
# confira as versões atuais no pub.dev
```

```dart
import 'package:json_annotation/json_annotation.dart';

part 'user.g.dart';

@JsonSerializable(fieldRename: FieldRename.snake, explicitToJson: true)
class User {
  const User({
    required this.id,
    required this.fullName,
    required this.createdAt,
    this.address,
    this.role = Role.member,
  });

  factory User.fromJson(Map<String, dynamic> json) => _$UserFromJson(json);

  final int id;
  final String fullName; // full_name no JSON
  final DateTime createdAt; // ISO 8601 convertido automaticamente
  final Address? address;

  @JsonKey(unknownEnumValue: Role.member)
  final Role role;

  Map<String, dynamic> toJson() => _$UserToJson(this);
}

enum Role {
  @JsonValue('admin')
  admin,
  @JsonValue('member')
  member,
}

@JsonSerializable()
class Address {
  const Address({required this.city, required this.zip});
  factory Address.fromJson(Map<String, dynamic> json) => _$AddressFromJson(json);
  final String city;
  final String zip;
  Map<String, dynamic> toJson() => _$AddressToJson(this);
}
```

```bash
dart run build_runner build --delete-conflicting-outputs
# ou, durante o desenvolvimento
dart run build_runner watch --delete-conflicting-outputs
```

Anotações úteis: `@JsonKey(name: 'x')`, `defaultValue`, `includeIfNull: false`, `readValue`, `@JsonConverter` para tipos customizados.

```dart
class EpochConverter implements JsonConverter<DateTime, int> {
  const EpochConverter();
  @override
  DateTime fromJson(int json) => DateTime.fromMillisecondsSinceEpoch(json * 1000);
  @override
  int toJson(DateTime object) => object.millisecondsSinceEpoch ~/ 1000;
}
```

### 6.2 freezed

Combina imutabilidade, `copyWith`, igualdade por valor, union types e JSON.

```dart
import 'package:freezed_annotation/freezed_annotation.dart';

part 'product.freezed.dart';
part 'product.g.dart';

@freezed
class Product with _$Product {
  const factory Product({
    required int id,
    required String name,
    @JsonKey(name: 'price_cents') required int priceCents,
    @Default(<String>[]) List<String> tags,
  }) = _Product;

  factory Product.fromJson(Map<String, dynamic> json) => _$ProductFromJson(json);
}

// copyWith e igualdade por valor
final a = const Product(id: 1, name: 'Café', priceCents: 1500);
final b = a.copyWith(name: 'Café especial');
assert(a != b);
```

Na versão 3 do freezed, classes com construtor `const factory` precisam ser declaradas `abstract` ou `sealed` conforme o caso; siga a documentação da versão instalada (confira no pub.dev).

| Critério | Manual | json_serializable | freezed |
|---|---|---|---|
| Código gerado | Não | Sim | Sim |
| Imutabilidade e `copyWith` | Escrever | Escrever | Automático |
| Union types | Sealed manual | Não | Sim |
| Build time | Zero | Baixo | Médio |
| Quando usar | Poucos modelos | DTOs de API | Modelos de domínio/estado |

Boa prática: use DTOs (`UserDto`, com `json_serializable`) na camada de dados e converta para entidades de domínio puras com um `toEntity()`, protegendo o domínio de mudanças na API.

### Mini-projeto: Modelo com json_serializable

Objetivo: gerar o `fromJson` com `json_serializable` e extrair um campo aninhado (`company.name`) com `readValue`, consumindo `/users` do JSONPlaceholder. Programa Dart puro com dois arquivos.

```bash
dart create users_demo && cd users_demo
dart pub add dio json_annotation
dart pub add --dev build_runner json_serializable
```

```dart
// bin/user.dart
import 'package:json_annotation/json_annotation.dart';

part 'user.g.dart';

@JsonSerializable(createToJson: false)
class User {
  const User({required this.id, required this.name, required this.email, this.company});

  factory User.fromJson(Map<String, dynamic> json) => _$UserFromJson(json);

  final int id;
  final String name;
  final String email;

  // "company": {"name": "..."} vira um String? simples
  @JsonKey(readValue: _companyName)
  final String? company;
}

Object? _companyName(Map<dynamic, dynamic> json, String key) =>
    (json['company'] as Map<dynamic, dynamic>?)?['name'];
```

```dart
// bin/users_demo.dart
import 'package:dio/dio.dart';
import 'user.dart';

Future<void> main() async {
  final dio = Dio(BaseOptions(baseUrl: 'https://jsonplaceholder.typicode.com'));
  final res = await dio.get<List<dynamic>>('/users');
  final users = res.data!.cast<Map<String, dynamic>>().map(User.fromJson).toList();
  for (final u in users) {
    print('${u.id} ${u.name} <${u.email}> ${u.company}');
  }
}
```

Como rodar: `dart run build_runner build --delete-conflicting-outputs` e depois `dart run`. Sem o `build`, o arquivo `user.g.dart` não existe e o projeto não compila.

O que observar: os campos que o modelo não declara (`address`, `phone`) são ignorados; uma mudança no JSON de `company` fica restrita ao `readValue`; e o código gerado fica em `bin/user.g.dart`, que normalmente entra no `.gitignore` ou no commit conforme a política do time.

## 7. Repository e DataSource

O DataSource conhece HTTP e DTOs; o Repository expõe entidades e `Result`, escondendo a origem dos dados.

```dart
// data/product_remote_datasource.dart
class ProductRemoteDataSource {
  ProductRemoteDataSource(this._dio);
  final Dio _dio;

  Future<List<ProductDto>> list({int page = 1, CancelToken? cancel}) async {
    final res = await _dio.get<List<dynamic>>(
      '/products',
      queryParameters: {'page': page, 'per_page': 20},
      cancelToken: cancel,
    );
    return res.data!
        .cast<Map<String, dynamic>>()
        .map(ProductDto.fromJson)
        .toList();
  }

  Future<ProductDto> create(CreateProductDto body) async {
    final res = await _dio.post<Map<String, dynamic>>(
      '/products',
      data: body.toJson(),
    );
    return ProductDto.fromJson(res.data!);
  }
}

// domain/product_repository.dart
abstract interface class ProductRepository {
  Future<Result<List<Product>>> list({int page});
  Future<Result<Product>> create(NewProduct input);
}

// data/product_repository_impl.dart
class ProductRepositoryImpl implements ProductRepository {
  ProductRepositoryImpl(this._remote);
  final ProductRemoteDataSource _remote;

  @override
  Future<Result<List<Product>>> list({int page = 1}) async {
    try {
      final dtos = await _remote.list(page: page);
      return Ok(dtos.map((d) => d.toEntity()).toList());
    } on DioException catch (e) {
      return Err(mapDioError(e));
    } on FormatException {
      return const Err(UnknownFailure('Resposta inválida do servidor.'));
    } on TypeError {
      return const Err(UnknownFailure('Formato inesperado de dados.'));
    }
  }

  @override
  Future<Result<Product>> create(NewProduct input) async {
    try {
      final dto = await _remote.create(CreateProductDto.fromEntity(input));
      return Ok(dto.toEntity());
    } on DioException catch (e) {
      return Err(mapDioError(e));
    }
  }
}
```

Paginação: guarde `page`/`cursor` no estado, não no repository. Prefira cursor a offset em listas que mudam. Para estratégias de cache local e sincronização, veja o capítulo de offline-first.

### Mini-projeto: Lista com paginação infinita

Objetivo: carregar uma lista em páginas conforme o usuário rola, guardando `page` e `hasMore` no estado da tela e protegendo contra chamadas duplicadas (JSONPlaceholder). Dependência: `dio`.

```dart
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';

const _pageSize = 15;
final _dio = Dio(BaseOptions(baseUrl: 'https://jsonplaceholder.typicode.com'));

Future<List<String>> fetchTitles(int page) async {
  final res = await _dio.get<List<dynamic>>(
    '/posts',
    queryParameters: {'_page': page, '_limit': _pageSize},
  );
  return [for (final p in res.data!) (p as Map<String, dynamic>)['title'] as String];
}

void main() => runApp(const MaterialApp(home: PostsPage()));

class PostsPage extends StatefulWidget {
  const PostsPage({super.key});
  @override
  State<PostsPage> createState() => _PostsPageState();
}

class _PostsPageState extends State<PostsPage> {
  final _scroll = ScrollController();
  final _items = <String>[];
  int _page = 1;
  bool _loading = false;
  bool _hasMore = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _scroll.addListener(() {
      if (_scroll.position.extentAfter < 300) _loadMore();
    });
    _loadMore();
  }

  Future<void> _loadMore() async {
    if (_loading || !_hasMore) return; // evita chamadas duplicadas
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final next = await fetchTitles(_page);
      if (!mounted) return;
      setState(() {
        _items.addAll(next);
        _page++;
        _hasMore = next.length == _pageSize; // página curta = fim
      });
    } on DioException catch (e) {
      if (mounted) setState(() => _error = e.message ?? 'Falha ao carregar.');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Posts (${_items.length})')),
      body: ListView.builder(
        controller: _scroll,
        itemCount: _items.length + 1,
        itemBuilder: (_, i) {
          if (i < _items.length) return ListTile(title: Text(_items[i]));
          if (_error != null) {
            return TextButton(onPressed: _loadMore, child: Text('$_error. Tentar de novo'));
          }
          if (_loading) {
            return const Padding(padding: EdgeInsets.all(16), child: Center(child: CircularProgressIndicator()));
          }
          return _hasMore ? const SizedBox.shrink() : const ListTile(title: Text('Fim da lista'));
        },
      ),
    );
  }
}
```

Como rodar: `flutter create posts_demo`, substitua `lib/main.dart`, `flutter pub add dio`, `flutter run`. Role até o fim; o JSONPlaceholder tem 100 posts, então a lista para na sétima página (a última vem curta, com 10 itens).

O que observar: o contador do `AppBar` cresce de 15 em 15; a guarda `_loading` impede requisições simultâneas durante a rolagem rápida; o erro vira um botão de nova tentativa no fim da lista, sem perder o que já foi carregado. Em dados que mudam, troque `page` por cursor, como indicado acima.

---

## 8. Cancelamento de requisições

`CancelToken` evita processar respostas obsoletas (busca digitada, tela fechada).

```dart
class SearchController {
  SearchController(this._remote);
  final ProductRemoteDataSource _remote;
  CancelToken? _token;

  Future<List<ProductDto>> search(String term) async {
    _token?.cancel('nova busca');
    final token = _token = CancelToken();
    try {
      return await _remote.list(cancel: token);
    } on DioException catch (e) {
      if (CancelToken.isCancel(e)) return const [];
      rethrow;
    }
  }

  void dispose() => _token?.cancel('dispose');
}
```

Combine com debounce (300 ms) no campo de busca. Cancelar a requisição não garante que o servidor não a processou: não é substituto de idempotência em escritas. Para operações que não podem ser interrompidas, deixe-as concluir e ignore o resultado.

### Mini-projeto: Busca com debounce e cancelamento

Objetivo: ver na prática o `CancelToken` descartando respostas obsoletas e o debounce evitando requisições desnecessárias (busca full-text `?q=` do JSONPlaceholder). Dependência: `dio`.

```dart
import 'dart:async';
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';

final dio = Dio(BaseOptions(baseUrl: 'https://jsonplaceholder.typicode.com'));

void main() => runApp(const MaterialApp(home: SearchPage()));

class SearchPage extends StatefulWidget {
  const SearchPage({super.key});
  @override
  State<SearchPage> createState() => _SearchPageState();
}

class _SearchPageState extends State<SearchPage> {
  Timer? _debounce;
  CancelToken? _token;
  bool _useDebounce = true;
  bool _loading = false;
  int _canceled = 0;
  List<String> _titles = const [];

  void _onChanged(String term) {
    _debounce?.cancel();
    _debounce = Timer(
      Duration(milliseconds: _useDebounce ? 300 : 0),
      () => _search(term.trim()),
    );
  }

  Future<void> _search(String term) async {
    _token?.cancel('nova busca');
    if (term.isEmpty) {
      setState(() {
        _titles = const [];
        _loading = false;
      });
      return;
    }
    final token = _token = CancelToken();
    setState(() => _loading = true);
    try {
      final res = await dio.get<List<dynamic>>(
        '/posts',
        queryParameters: {'q': term, '_limit': 20},
        cancelToken: token,
      );
      if (!mounted) return;
      setState(() {
        _titles = [for (final p in res.data!) (p as Map<String, dynamic>)['title'] as String];
        _loading = false;
      });
    } on DioException catch (e) {
      if (!mounted) return;
      if (CancelToken.isCancel(e)) {
        setState(() => _canceled++); // a nova busca assume o loading
      } else {
        setState(() => _loading = false);
      }
    }
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _token?.cancel('dispose');
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Busca (canceladas: $_canceled)')),
      body: Column(children: [
        SwitchListTile(
          title: const Text('Debounce de 300 ms'),
          value: _useDebounce,
          onChanged: (v) => setState(() => _useDebounce = v),
        ),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: TextField(onChanged: _onChanged, decoration: const InputDecoration(labelText: 'Termo')),
        ),
        if (_loading) const LinearProgressIndicator(),
        Expanded(child: ListView(children: [for (final t in _titles) ListTile(title: Text(t))])),
      ]),
    );
  }
}
```

Como rodar: `flutter create search_demo`, substitua `lib/main.dart`, `flutter pub add dio`, `flutter run`. Digite `quia` rapidamente com o debounce ligado e depois desligado.

O que observar: com debounce desligado o contador de canceladas sobe a cada letra (uma requisição por tecla, as anteriores abortadas); ligado, só a última busca sai. A resposta antiga nunca sobrescreve a nova.

---

## 9. Upload e download

### 9.1 Upload multipart com progresso

```dart
Future<void> uploadAvatar(Dio dio, String path, void Function(double) onProgress) async {
  final form = FormData.fromMap({
    'description': 'Foto de perfil',
    'file': await MultipartFile.fromFile(path, filename: 'avatar.jpg'),
  });

  await dio.post<void>(
    '/me/avatar',
    data: form,
    options: Options(sendTimeout: const Duration(minutes: 2)),
    onSendProgress: (sent, total) {
      if (total > 0) onProgress(sent / total);
    },
  );
}
```

Comprima imagens antes (por exemplo, com `image_picker` limitando `maxWidth` e `imageQuality`). Para arquivos muito grandes, prefira URLs pré-assinadas (S3, GCS) e envie direto ao storage com `PUT`, sem passar pelo backend.

## 10. Cache HTTP

Há dois níveis: cache HTTP padrão (headers `ETag`, `Cache-Control`) e cache de aplicação.

Para persistência em disco e políticas prontas, use `dio_cache_interceptor` com um store (memória, Hive, Drift):

```dart
final options = CacheOptions(
  store: MemCacheStore(),
  policy: CachePolicy.request, // respeita headers do servidor
  maxStale: const Duration(days: 7), // serve cache velho se offline
  hitCacheOnErrorExcept: [401, 403],
);
dio.interceptors.add(DioCacheInterceptor(options: options));
```

| Política | Comportamento |
|---|---|
| `request` | Segue os headers de cache do servidor |
| `refresh` | Sempre busca e atualiza o cache |
| `forceCache` | Usa cache se existir, ignora headers |
| `noCache` | Ignora o cache |

Nunca cacheie respostas autenticadas de usuários distintos na mesma chave: inclua o id do usuário na chave ou limpe o cache no logout.

### Mini-projeto: Cache em memória com TTL

Objetivo: implementar um interceptor de cache simples (GET, chave pela URL, validade em segundos) para entender o que pacotes como `dio_cache_interceptor` fazem por baixo. Programa Dart puro com a PokéAPI. Dependência: `dio`.

```dart
import 'package:dio/dio.dart';

class MemoryCacheInterceptor extends Interceptor {
  MemoryCacheInterceptor({this.ttl = const Duration(seconds: 30)});

  final Duration ttl;
  final _store = <String, (DateTime, Response<dynamic>)>{};

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    final hit = _store[options.uri.toString()];
    final fresh = hit != null && DateTime.now().difference(hit.$1) < ttl;
    if (options.method == 'GET' && options.extra['refresh'] != true && fresh) {
      // resolve sem tocar a rede
      handler.resolve(Response<dynamic>(
        requestOptions: options,
        data: hit.$2.data,
        statusCode: hit.$2.statusCode,
        extra: {'fromCache': true},
      ));
      return;
    }
    handler.next(options);
  }

  @override
  void onResponse(Response<dynamic> response, ResponseInterceptorHandler handler) {
    if (response.requestOptions.method == 'GET') {
      _store[response.requestOptions.uri.toString()] = (DateTime.now(), response);
    }
    handler.next(response);
  }

  void clear() => _store.clear(); // chame no logout
}

Future<void> main() async {
  final dio = Dio(BaseOptions(baseUrl: 'https://pokeapi.co/api/v2'))
    ..interceptors.add(MemoryCacheInterceptor());

  Future<void> call(String label, {bool refresh = false}) async {
    final sw = Stopwatch()..start();
    final res = await dio.get<dynamic>(
      '/pokemon/ditto',
      options: Options(extra: {'refresh': refresh}),
    );
    print('$label: cache=${res.extra['fromCache'] ?? false} ${sw.elapsedMilliseconds}ms');
  }

  await call('1a chamada');
  await call('2a chamada');
  await call('3a chamada');
  await call('refresh', refresh: true);
}
```

Como rodar: `dart create cache_demo`, `dart pub add dio`, substitua `bin/cache_demo.dart` e rode `dart run`.

O que observar: a primeira chamada vai à rede (centenas de ms), a segunda e a terceira voltam em ~0 ms com `cache=true`, e o `refresh` força nova ida ao servidor e atualiza a entrada. Note que a chave usa só a URL: com autenticação, inclua o id do usuário nela.

---

## 11. Mock e testes

### 11.1 Unit test com mocktail

```dart
import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';

class MockDio extends Mock implements Dio {}

void main() {
  late MockDio dio;
  late ProductRepositoryImpl repo;

  setUp(() {
    dio = MockDio();
    repo = ProductRepositoryImpl(ProductRemoteDataSource(dio));
  });

  test('lista produtos com sucesso', () async {
    when(() => dio.get<List<dynamic>>(
          any(),
          queryParameters: any(named: 'queryParameters'),
          cancelToken: any(named: 'cancelToken'),
        )).thenAnswer((_) async => Response(
          requestOptions: RequestOptions(path: '/products'),
          statusCode: 200,
          data: [
            {'id': 1, 'name': 'Café', 'price_cents': 1500},
          ],
        ));

    final result = await repo.list();

    expect(result, isA<Ok<List<Product>>>());
  });

  test('timeout vira TimeoutFailure', () async {
    when(() => dio.get<List<dynamic>>(
          any(),
          queryParameters: any(named: 'queryParameters'),
          cancelToken: any(named: 'cancelToken'),
        )).thenThrow(DioException(
      requestOptions: RequestOptions(path: '/products'),
      type: DioExceptionType.receiveTimeout,
    ));

    final result = await repo.list();

    expect(result, isA<Err<List<Product>>>());
    expect((result as Err).failure, isA<TimeoutFailure>());
  });
}
```

## 12. Projeto: Leitor de Posts

Objetivo: juntar os conceitos do capítulo em um app pequeno e funcional: cliente Dio configurado com interceptors (retry e log), tratamento de erros com `Failure` e `Result`, repositório, paginação e telas com estados loading/erro/sucesso. API: JSONPlaceholder, sem chave. Dependência: `dio`.

Estrutura:

```text
lib/
  main.dart
  core/failure.dart          # Failure, Result, mapDioError
  data/api_client.dart       # Dio + interceptors
  data/post.dart             # modelos Post e Comment
  data/post_repository.dart  # repositório que devolve Result
  ui/posts_controller.dart   # estado da lista (sealed) + paginação
  ui/posts_page.dart         # lista e tela de comentários
```

```dart
// lib/core/failure.dart
import 'package:dio/dio.dart';

sealed class Failure {
  const Failure(this.message);
  final String message;
}

final class NetworkFailure extends Failure {
  const NetworkFailure() : super('Sem conexão ou tempo esgotado.');
}

final class ServerFailure extends Failure {
  const ServerFailure(this.status) : super('Erro do servidor.');
  final int status;
}

final class UnknownFailure extends Failure {
  const UnknownFailure() : super('Erro inesperado.');
}

sealed class Result<T> {
  const Result();
}

final class Ok<T> extends Result<T> {
  const Ok(this.value);
  final T value;
}

final class Err<T> extends Result<T> {
  const Err(this.failure);
  final Failure failure;
}

Failure mapDioError(DioException e) => switch (e.type) {
      DioExceptionType.connectionTimeout ||
      DioExceptionType.sendTimeout ||
      DioExceptionType.receiveTimeout ||
      DioExceptionType.connectionError =>
        const NetworkFailure(),
      DioExceptionType.badResponse => ServerFailure(e.response?.statusCode ?? 0),
      _ => const UnknownFailure(),
    };
```

```dart
// lib/data/api_client.dart
import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';

Dio buildDio() {
  final dio = Dio(BaseOptions(
    baseUrl: 'https://jsonplaceholder.typicode.com',
    connectTimeout: const Duration(seconds: 10),
    receiveTimeout: const Duration(seconds: 15),
  ));
  dio.interceptors.add(_RetryInterceptor(dio));
  if (kDebugMode) dio.interceptors.add(LogInterceptor());
  return dio;
}

class _RetryInterceptor extends Interceptor {
  _RetryInterceptor(this.dio);
  final Dio dio;

  @override
  Future<void> onError(DioException err, ErrorInterceptorHandler handler) async {
    final attempt = (err.requestOptions.extra['attempt'] as int?) ?? 0;
    final transient = err.type == DioExceptionType.connectionTimeout ||
        err.type == DioExceptionType.connectionError ||
        (err.response?.statusCode ?? 0) >= 502;
    if (err.requestOptions.method != 'GET' || !transient || attempt >= 2) {
      return handler.next(err);
    }
    await Future<void>.delayed(Duration(milliseconds: 400 * (1 << attempt)));
    err.requestOptions.extra['attempt'] = attempt + 1;
    try {
      handler.resolve(await dio.fetch<dynamic>(err.requestOptions));
    } on DioException catch (e) {
      handler.next(e);
    }
  }
}
```

```dart
// lib/data/post.dart
class Post {
  const Post({required this.id, required this.title, required this.body});
  factory Post.fromJson(Map<String, dynamic> j) =>
      Post(id: j['id'] as int, title: j['title'] as String, body: j['body'] as String);
  final int id;
  final String title;
  final String body;
}

class Comment {
  const Comment({required this.name, required this.email, required this.body});
  factory Comment.fromJson(Map<String, dynamic> j) => Comment(
      name: j['name'] as String, email: j['email'] as String, body: j['body'] as String);
  final String name;
  final String email;
  final String body;
}
```

```dart
// lib/data/post_repository.dart
import 'package:dio/dio.dart';
import '../core/failure.dart';
import 'post.dart';

class PostRepository {
  PostRepository(this._dio);
  final Dio _dio;
  static const pageSize = 15;

  Future<Result<List<Post>>> posts(int page) => _guard(() async {
        final res = await _dio.get<List<dynamic>>(
          '/posts',
          queryParameters: {'_page': page, '_limit': pageSize},
        );
        return [for (final j in res.data!) Post.fromJson(j as Map<String, dynamic>)];
      });

  Future<Result<List<Comment>>> comments(int postId) => _guard(() async {
        final res = await _dio.get<List<dynamic>>('/posts/$postId/comments');
        return [for (final j in res.data!) Comment.fromJson(j as Map<String, dynamic>)];
      });

  Future<Result<T>> _guard<T>(Future<T> Function() run) async {
    try {
      return Ok(await run());
    } on DioException catch (e) {
      return Err(mapDioError(e));
    } on TypeError {
      return Err(const UnknownFailure());
    }
  }
}
```

```dart
// lib/ui/posts_controller.dart
import 'package:flutter/foundation.dart';
import '../core/failure.dart';
import '../data/post.dart';
import '../data/post_repository.dart';

sealed class PostsState {
  const PostsState();
}

final class PostsLoading extends PostsState {
  const PostsLoading();
}

final class PostsError extends PostsState {
  const PostsError(this.failure);
  final Failure failure;
}

final class PostsLoaded extends PostsState {
  const PostsLoaded(this.items, {this.hasMore = true, this.loadingMore = false});
  final List<Post> items;
  final bool hasMore;
  final bool loadingMore;
}

class PostsController extends ChangeNotifier {
  PostsController(this._repo);
  final PostRepository _repo;
  PostsState state = const PostsLoading();
  int _page = 1;

  Future<void> refresh() async {
    _page = 1;
    if (state is! PostsLoaded) {
      state = const PostsLoading();
      notifyListeners();
    }
    await _load();
  }

  Future<void> loadMore() async {
    final s = state;
    if (s is! PostsLoaded || s.loadingMore || !s.hasMore) return;
    state = PostsLoaded(s.items, loadingMore: true);
    notifyListeners();
    await _load(previous: s.items);
  }

  Future<void> _load({List<Post> previous = const []}) async {
    switch (await _repo.posts(_page)) {
      case Ok(:final value):
        _page++;
        state = PostsLoaded(
          [...previous, ...value],
          hasMore: value.length == PostRepository.pageSize,
        );
      case Err(:final failure):
        state = previous.isEmpty ? PostsError(failure) : PostsLoaded(previous);
    }
    notifyListeners();
  }
}
```

```dart
// lib/ui/posts_page.dart
import 'package:flutter/material.dart';
import '../core/failure.dart';
import '../data/post.dart';
import '../data/post_repository.dart';
import 'posts_controller.dart';

class PostsPage extends StatefulWidget {
  const PostsPage({super.key, required this.repo});
  final PostRepository repo;
  @override
  State<PostsPage> createState() => _PostsPageState();
}

class _PostsPageState extends State<PostsPage> {
  late final _ctrl = PostsController(widget.repo);
  final _scroll = ScrollController();

  @override
  void initState() {
    super.initState();
    _scroll.addListener(() {
      if (_scroll.position.extentAfter < 300) _ctrl.loadMore();
    });
    _ctrl.refresh();
  }

  @override
  void dispose() {
    _scroll.dispose();
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Leitor de Posts')),
      body: ListenableBuilder(
        listenable: _ctrl,
        builder: (context, _) => switch (_ctrl.state) {
          PostsLoading() => const Center(child: CircularProgressIndicator()),
          PostsError(:final failure) => Center(
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                Text(failure.message),
                TextButton(onPressed: _ctrl.refresh, child: const Text('Tentar de novo')),
              ]),
            ),
          PostsLoaded(:final items, :final hasMore) => RefreshIndicator(
              onRefresh: _ctrl.refresh,
              child: ListView.builder(
                controller: _scroll,
                itemCount: items.length + (hasMore ? 1 : 0),
                itemBuilder: (context, i) {
                  if (i == items.length) {
                    return const Padding(
                      padding: EdgeInsets.all(16),
                      child: Center(child: CircularProgressIndicator()),
                    );
                  }
                  final post = items[i];
                  return ListTile(
                    title: Text(post.title, maxLines: 1, overflow: TextOverflow.ellipsis),
                    onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(
                      builder: (_) => CommentsPage(post: post, repo: widget.repo),
                    )),
                  );
                },
              ),
            ),
        },
      ),
    );
  }
}

class CommentsPage extends StatefulWidget {
  const CommentsPage({super.key, required this.post, required this.repo});
  final Post post;
  final PostRepository repo;
  @override
  State<CommentsPage> createState() => _CommentsPageState();
}

class _CommentsPageState extends State<CommentsPage> {
  late final _future = widget.repo.comments(widget.post.id);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Post ${widget.post.id}')),
      body: FutureBuilder<Result<List<Comment>>>(
        future: _future,
        builder: (context, snap) {
          final result = snap.data;
          if (result == null) return const Center(child: CircularProgressIndicator());
          return switch (result) {
            Ok(:final value) => ListView(children: [
                Padding(padding: const EdgeInsets.all(16), child: Text(widget.post.body)),
                for (final c in value) ListTile(title: Text(c.name), subtitle: Text('${c.email}\n${c.body}')),
              ]),
            Err(:final failure) => Center(child: Text(failure.message)),
          };
        },
      ),
    );
  }
}
```

```dart
// lib/main.dart
import 'package:flutter/material.dart';
import 'data/api_client.dart';
import 'data/post_repository.dart';
import 'ui/posts_page.dart';

void main() {
  final repo = PostRepository(buildDio()); // um único Dio, injetado
  runApp(MaterialApp(home: PostsPage(repo: repo)));
}
```

Como rodar: `flutter create leitor_posts`, apague `lib/main.dart` gerado, crie os arquivos acima na estrutura indicada, `flutter pub add dio` e `flutter run`. Para ver o erro, desligue a rede e abra o app; para ver a retentativa, observe os logs do `LogInterceptor` no console em modo debug.

O que observar: a UI nunca vê `DioException`, só `Failure` dentro de `Result`; o `switch` sobre `PostsState` e `Result` é exaustivo; a paginação vive no controller, não no repositório; falha ao carregar mais páginas preserva a lista já carregada; e trocar a API exige mexer apenas em `data/`.

---

## 13. Erros comuns

| Erro | Consequência | Correção |
|---|---|---|
| Instanciar `Dio()` em cada chamada | Sem config comum, sem pool de conexões | Um cliente por API, injetado |
| Refresh sem controle de concorrência | Vários refresh, tokens rotativos invalidados | `Future` compartilhado |
| Interceptor de refresh usando o mesmo Dio | Recursão infinita | Dio separado para `/auth/refresh` |
| Retry em POST não idempotente | Cobranças/pedidos duplicados | Retry só idempotentes ou idempotency key |
| Logar `Authorization` e corpos | Vazamento de credenciais | Redação de headers, log só em debug |
| `jsonDecode` de payload grande na UI thread | Jank | `Isolate.run`/`compute` |
| Cast direto (`json['x'] as int`) sem null-safety | `TypeError` em runtime | Tipos anuláveis, `defaultValue`, DTOs tolerantes |
| Mostrar `e.toString()` ao usuário | Mensagens técnicas | Mapear para `Failure` com texto amigável |
| Ignorar `context.mounted` após `await` | Uso de contexto inválido | Checar `mounted` |
| Deixar certificados inválidos aceitos (`badCertificateCallback`) | Vulnerável a MITM | Nunca em produção; considere certificate pinning |
| Hardcode de URL e chaves | Difícil trocar ambiente, segredos expostos | `--dart-define`, flavors, nunca segredo no app |

## 14. Checklist

- [ ] Cliente Dio único, com `baseUrl`, timeouts (connect/send/receive) e injeção de dependência.
- [ ] Interceptors na ordem auth, refresh, retry, log; refresh com `Future` compartilhado e Dio separado.
- [ ] Retry apenas em falhas transitórias e métodos idempotentes, com backoff e jitter.
- [ ] `DioException` convertido em `Failure`; UI consome `Result`/`Either` com `switch` exaustivo.
- [ ] DTOs com `json_serializable` ou `freezed`; domínio separado via `toEntity()`.
- [ ] Respostas grandes decodificadas em isolate.
- [ ] Repository + DataSource, com paginação por cursor quando possível.
- [ ] `CancelToken` em buscas e telas descartáveis.
- [ ] Upload com progresso e compressão; downloads grandes em segundo plano com pacote adequado.
- [ ] Cache HTTP (ETag ou `dio_cache_interceptor`) com chave por usuário e limpeza no logout.
- [ ] Testes com `MockDio` e adapter fake cobrindo sucesso, timeout, 401 concorrente e 422.
- [ ] Logs sem dados sensíveis e sem certificados inválidos aceitos.
