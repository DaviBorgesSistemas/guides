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
- [4. Interceptors](#4-interceptors)
  - [4.1 Autenticação](#41-autenticação)
  - [4.2 Refresh token](#42-refresh-token)
  - [4.3 Retry com backoff](#43-retry-com-backoff)
  - [4.4 Log](#44-log)
- [5. Tratamento de erros](#5-tratamento-de-erros)
  - [5.1 Hierarquia de falhas](#51-hierarquia-de-falhas)
  - [5.2 Result com sealed class](#52-result-com-sealed-class)
- [6. Serialização JSON](#6-serialização-json)
  - [6.1 json_serializable](#61-json_serializable)
  - [6.2 freezed](#62-freezed)
- [7. Repository e DataSource](#7-repository-e-datasource)
- [8. Cancelamento de requisições](#8-cancelamento-de-requisições)
- [9. Upload e download](#9-upload-e-download)
  - [9.1 Upload multipart com progresso](#91-upload-multipart-com-progresso)
- [10. Cache HTTP](#10-cache-http)
- [11. Mock e testes](#11-mock-e-testes)
  - [11.1 Unit test com mocktail](#111-unit-test-com-mocktail)
- [12. Erros comuns](#12-erros-comuns)
- [13. Projeto TaskFlow – Etapa 05: API com Dio](#13-projeto-taskflow--etapa-05-api-com-dio)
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

## 12. Erros comuns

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

---

## 13. Projeto TaskFlow – Etapa 05: API com Dio

### Objetivo e resultado

Até a etapa 04 a lista de tarefas do TaskFlow vivia só na memória do `TasksNotifier`. Nesta etapa ela passa a vir de uma API REST, através de Dio, DTO e repositório. Ao final, o app abre mostrando as tarefas "Estudar Dart" e "Montar o TaskFlow", e criar, concluir e remover tarefas passa a ser feito por chamadas HTTP.

Não temos um servidor. Por isso criamos um `FakeBackendAdapter`: um `HttpClientAdapter` que responde no lugar da rede, guardando as tarefas num mapa em memória. O restante do código (Dio, interceptors, `TaskApi`) é exatamente o que usaríamos com um servidor real. Para migrar, basta ajustar `baseUrl` e remover o adapter fake.

### Passo 1 – Adicionar a dependência

Em `pubspec.yaml`, acrescente o Dio e rode `flutter pub get`:

```yaml
# pubspec.yaml
dependencies:
  flutter_riverpod: ^3.3.2
  go_router: ^17.2.3
  dio: ^5.11.1
```

### Passo 2 – Criar o DTO

O DTO é o formato da tarefa no JSON da API, separado do modelo de domínio `Task`. Datas viajam como texto ISO 8601 em UTC e a prioridade como o nome do enum.

```dart
// lib/features/tasks/data/task_dto.dart (trecho)
class TaskDto {
  const TaskDto({ /* id, title, description, done, priority, dueDate, updatedAt */ });

  factory TaskDto.fromJson(Map<String, dynamic> json) => TaskDto(
        id: json['id'] as String,
        title: json['title'] as String,
        description: json['description'] as String? ?? '',
        done: json['done'] as bool? ?? false,
        priority: json['priority'] as String? ?? 'medium',
        dueDate: json['dueDate'] as String?,
        updatedAt: json['updatedAt'] as String,
      );

  // fromDomain(Task t) faz o caminho inverso; toJson() serializa o DTO.

  Task toDomain() => Task(
        id: id,
        title: title,
        description: description,
        done: done,
        priority: Priority.values.byName(priority),
        dueDate: dueDate == null ? null : DateTime.parse(dueDate!),
        updatedAt: DateTime.parse(updatedAt),
      );
}
```

O arquivo completo, com o `toJson()`, está no Apêndice A, em `lib/features/tasks/data/task_dto.dart`.

### Passo 3 – Interceptors e cliente Dio

Dois interceptors: `AuthInterceptor` injeta o `Authorization: Bearer` em toda requisição e `HttpLogInterceptor` registra requisições, respostas e erros.

O `AuthInterceptor` lê o token com `readToken()` e, se existir, define `options.headers['Authorization'] = 'Bearer $token'` em `onRequest`. O código completo está no Apêndice A, em `lib/core/network/interceptors.dart`.

A função `buildDio` monta o cliente. O parâmetro `adapter` é o ponto de troca entre servidor fake e real:

```dart
// lib/core/network/dio_client.dart
const baseUrl = 'https://api.taskflow.example';

Dio buildDio({HttpClientAdapter? adapter, String? Function()? readToken}) {
  final dio = Dio(
    BaseOptions(
      baseUrl: baseUrl,
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 10),
    ),
  );
  if (adapter != null) dio.httpClientAdapter = adapter;
  dio.interceptors.addAll([
    AuthInterceptor(readToken ?? () => null),
    HttpLogInterceptor(),
  ]);
  return dio;
}
```

### Passo 4 – TaskApi

A `TaskApi` é um cliente HTTP puro: só conhece rotas e DTOs.

```dart
// lib/features/tasks/data/task_api.dart
class TaskApi {
  const TaskApi(this._dio);

  final Dio _dio;

  Future<List<TaskDto>> fetchAll() async {
    final res = await _dio.get<List<dynamic>>('/tasks');
    return [
      for (final item in res.data!)
        TaskDto.fromJson(item as Map<String, dynamic>),
    ];
  }

  Future<void> create(TaskDto dto) =>
      _dio.post<void>('/tasks', data: dto.toJson());

  // update (PUT /tasks/:id) e delete (DELETE /tasks/:id) seguem o mesmo molde.
}
```

### Passo 5 – Contrato e repositório

O contrato `TaskRepository` é o que o estado enxerga. Nas próximas etapas outra implementação, baseada em banco, usará o mesmo contrato.

```dart
// lib/features/tasks/data/task_repository.dart
abstract interface class TaskRepository {
  Future<Result<List<Task>>> list();
  Future<Result<void>> add(Task task);
  Future<Result<void>> update(Task task);
  Future<Result<void>> remove(String id);
}
```

A implementação `RemoteTaskRepository` converte DTO em domínio e transforma `DioException` em `Failure`, sem vazar o Dio para a UI:

```dart
// lib/features/tasks/data/remote_task_repository.dart (trecho)
@override
Future<Result<List<Task>>> list() =>
    _guard(() async => [for (final d in await _api.fetchAll()) d.toDomain()]);

Future<Result<T>> _guard<T>(Future<T> Function() call) async {
  try {
    return Success(await call());
  } on DioException catch (e) {
    final status = e.response?.statusCode;
    return Failure(status == null ? 'Sem conexão' : 'Erro $status na API');
  }
}
```

### Passo 6 – O servidor de mentira

O `FakeBackendAdapter` implementa `HttpClientAdapter.fetch`. Ele confere o token (sem `Bearer demo-token` responde 401) e despacha por método e id com um `switch` sobre um record:

```dart
// lib/features/tasks/data/fake_backend_adapter.dart (trecho)
if (options.headers['Authorization'] != 'Bearer $token') {
  return _json({'error': 'unauthorized'}, 401);
}

final path = options.uri.path;
final id = path.startsWith('/tasks/') ? path.substring(7) : null;
final body = options.data;

switch ((options.method, id)) {
  case ('GET', null):
    return _json([for (final d in _db.values) d.toJson()]);
  case ('POST', null):
    final dto = TaskDto.fromJson(body as Map<String, dynamic>);
    _db[dto.id] = dto;
    return _json(dto.toJson(), 201);
  // PUT e DELETE seguem o mesmo molde, com `when _db.containsKey(id)`.
  default:
    return _json({'error': 'not found'}, 404);
}
```

O construtor aceita `seed` (dados iniciais) e `latency` (atraso simulado). O arquivo completo, com `demoSeed()`, está no Apêndice A, em `lib/features/tasks/data/fake_backend_adapter.dart`.

### Passo 7 – Providers e estado

Os providers ligam tudo. É aqui que o adapter fake é escolhido:

```dart
// lib/features/tasks/data/repository_providers.dart
final dioProvider = Provider<Dio>((ref) {
  return buildDio(
    // Sem servidor real: o adaptador em memória responde no lugar da rede.
    adapter: FakeBackendAdapter(
      seed: demoSeed(),
      latency: const Duration(milliseconds: 300),
    ),
    readToken: () => 'demo-token',
  );
});

final taskRepositoryProvider = Provider<TaskRepository>(
  (ref) => RemoteTaskRepository(TaskApi(ref.watch(dioProvider))),
);
```

Com servidor real, você removeria o argumento `adapter` e leria o token de um armazenamento seguro. Em seguida o `TasksNotifier` passa a buscar a lista no repositório e a só alterar o estado local quando a chamada tem sucesso:

```dart
// lib/features/tasks/presentation/tasks_providers.dart (trecho)
class TasksNotifier extends AsyncNotifier<List<Task>> {
  @override
  Future<List<Task>> build() async {
    return switch (await ref.read(taskRepositoryProvider).list()) {
      Success(:final value) => value,
      Failure(:final message) => throw Exception(message),
    };
  }

  /// Chama o repositório e, se der certo, atualiza o estado local.
  Future<void> _apply(
    Future<Result<void>> Function(TaskRepository) call,
    List<Task> Function(List<Task>) change,
  ) async {
    final tasks = await future;
    switch (await call(ref.read(taskRepositoryProvider))) {
      case Success():
        state = AsyncData(change(tasks));
      case Failure(:final message):
        state = AsyncError(Exception(message), StackTrace.current);
    }
  }
}
```

Os métodos `toggle` e `remove` seguem o mesmo molde de `add`; veja o arquivo completo no Apêndice A, em `lib/features/tasks/presentation/tasks_providers.dart`.

### Como testar

Nos testes usamos o mesmo adapter, sem latência e sem dados iniciais, trocando o `dioProvider` por override:

Em `test/support/fake_backend.dart`, a função `containerWithBackend({seed})` cria um `ProviderContainer` que faz override de `dioProvider` com `buildDio(adapter: FakeBackendAdapter(seed: seed), readToken: () => 'demo-token')`, sem latência e sem dados iniciais (código completo no Apêndice B).

Os testes do repositório cobrem a ida e volta do DTO, o CRUD completo e o interceptor de autenticação (sem token, a API fake responde 401 e o repositório devolve `Failure`):

```dart
// test/features/tasks/task_repository_test.dart (trecho)
test('sem token a API responde 401 como Failure', () async {
  final result = await repo(token: null).list();
  expect((result as Failure).message, 'Erro 401 na API');
});
```

Atualize `tasks_notifier_test.dart` para usar `containerWithBackend()` e `widget_test.dart` para esperar `find.text('Estudar Dart')`, pois agora há tarefas de demonstração. Rode `flutter test` e `flutter run`; no console você verá os logs `-> GET ...` e `<- 200 ...`.

### O que aprendemos

- O DTO isola o formato do JSON do modelo de domínio; a conversão fica em `fromDomain` e `toDomain`.
- `TaskApi` só fala HTTP; `RemoteTaskRepository` traduz DTO e erros, e a UI nunca vê `DioException`.
- Interceptors centralizam preocupações transversais, como token e log.
- Um `HttpClientAdapter` fake permite desenvolver e testar sem servidor, e trocá-lo por rede real não altera o resto do código.
- O `TasksNotifier` depende do contrato `TaskRepository`, não de Dio.

### Próxima etapa

Na etapa 06, Persistência local com Drift, o TaskFlow passará a guardar as tarefas em um banco no dispositivo.

---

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
