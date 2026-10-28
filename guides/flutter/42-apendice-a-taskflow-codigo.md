# Apêndice A – TaskFlow: código da aplicação – Guia de Referência

## Índice

- [1. Entrada, app e core](#1-entrada-app-e-core)
- [2. Feature tarefas: domínio](#2-feature-tarefas-domínio)
- [3. Feature tarefas: dados](#3-feature-tarefas-dados)
- [4. Feature tarefas: apresentação](#4-feature-tarefas-apresentação)
- [5. Feature ajustes (aparência e aparelho)](#5-feature-ajustes-aparência-e-aparelho)
- [6. Feature sensores (BLE)](#6-feature-sensores-ble)
- [7. Feature NFC e pareamento](#7-feature-nfc-e-pareamento)

---

Código final do **TaskFlow** (etapa 15), o app que evolui ao longo do livro. Os arquivos `.g.dart` do Drift são gerados por `dart run build_runner build` e não estão listados. Para ver a evolução passo a passo, use as seções "Projeto TaskFlow – Etapa N" de cada capítulo.

Árvore dos arquivos de `lib/`:

```text
└── lib/
    ├── app/
    │   ├── app.dart
    │   ├── app_shell.dart
    │   ├── router.dart
    │   └── theme.dart
    ├── core/
    │   ├── connectivity/
    │   │   └── connectivity_service.dart
    │   ├── network/
    │   │   ├── dio_client.dart
    │   │   └── interceptors.dart
    │   ├── platform/
    │   │   └── device_channel.dart
    │   └── result.dart
    ├── features/
    │   ├── nfc/
    │   │   ├── data/
    │   │   │   ├── nfc_manager_service.dart
    │   │   │   ├── nfc_service.dart
    │   │   │   └── pairing_service.dart
    │   │   ├── domain/
    │   │   │   ├── ndef_uri.dart
    │   │   │   └── task_link.dart
    │   │   └── presentation/
    │   │       └── nfc_providers.dart
    │   ├── sensors/
    │   │   ├── data/
    │   │   │   ├── ble_repository.dart
    │   │   │   ├── flutter_blue_plus_ble_repository.dart
    │   │   │   └── sensor_packet.dart
    │   │   ├── domain/
    │   │   │   └── sensor_models.dart
    │   │   └── presentation/
    │   │       ├── sensor_dashboard_page.dart
    │   │       ├── sensor_scan_page.dart
    │   │       └── sensors_providers.dart
    │   ├── settings/
    │   │   ├── data/
    │   │   │   └── appearance_store.dart
    │   │   ├── domain/
    │   │   │   └── appearance.dart
    │   │   └── presentation/
    │   │       ├── appearance_providers.dart
    │   │       └── settings_page.dart
    │   └── tasks/
    │       ├── data/
    │       │   ├── local/
    │       │   │   ├── app_database.dart
    │       │   │   ├── outbox_rows.dart
    │       │   │   ├── task_rows.dart
    │       │   │   └── tasks_dao.dart
    │       │   ├── fake_backend_adapter.dart
    │       │   ├── local_first_task_repository.dart
    │       │   ├── realtime_listener.dart
    │       │   ├── repository_providers.dart
    │       │   ├── sync_service.dart
    │       │   ├── task_api.dart
    │       │   ├── task_dto.dart
    │       │   ├── task_event_codec.dart
    │       │   ├── task_events_source.dart
    │       │   ├── task_mappers.dart
    │       │   ├── task_repository.dart
    │       │   └── websocket_task_events_source.dart
    │       ├── domain/
    │       │   ├── conflict.dart
    │       │   ├── priority.dart
    │       │   ├── task.dart
    │       │   ├── task_event.dart
    │       │   ├── task_extensions.dart
    │       │   └── task_validator.dart
    │       └── presentation/
    │           ├── task_detail_page.dart
    │           ├── task_form_page.dart
    │           ├── task_list_page.dart
    │           ├── task_tile.dart
    │           └── tasks_providers.dart
    └── main.dart
```

---

## 1. Entrada, app e core

### lib/app/app.dart

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'router.dart';
import '../features/settings/presentation/appearance_providers.dart';
import 'theme.dart';

class TaskFlowApp extends ConsumerWidget {
  const TaskFlowApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final appearance = ref.watch(appearanceProvider);
    return MaterialApp.router(
      title: 'TaskFlow',
      theme: buildTheme(Brightness.light, seed: appearance.seed),
      darkTheme: buildTheme(Brightness.dark, seed: appearance.seed),
      themeMode: appearance.mode,
      routerConfig: ref.watch(routerProvider),
    );
  }
}
```

### lib/app/app_shell.dart

```dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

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

### lib/app/router.dart

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../features/nfc/domain/task_link.dart';
import '../features/sensors/presentation/sensor_dashboard_page.dart';
import '../features/sensors/presentation/sensor_scan_page.dart';
import '../features/settings/presentation/settings_page.dart';
import '../features/tasks/presentation/task_detail_page.dart';
import '../features/tasks/presentation/task_form_page.dart';
import '../features/tasks/presentation/task_list_page.dart';
import 'app_shell.dart';

final _rootKey = GlobalKey<NavigatorState>(debugLabel: 'root');

final routerProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    navigatorKey: _rootKey,
    initialLocation: '/tasks',
    redirect: (context, state) {
      if (state.uri.path == '/') return '/tasks'; // raiz cai na lista
      // Deep link (tag NFC ou intent): taskflow://task/<id>[?sensor=<id>]
      final link = parseTaskLink(state.uri);
      if (link == null) return null;
      final sensor = link.sensorId;
      return sensor != null ? '/sensors/$sensor' : '/tasks/${link.taskId}';
    },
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
            builder: (context, state) => const SensorScanPage(),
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
        path: '/sensors/:id',
        parentNavigatorKey: _rootKey,
        builder: (context, state) =>
            SensorDashboardPage(deviceId: state.pathParameters['id']!),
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

### lib/app/theme.dart

```dart
import 'package:flutter/material.dart';

import '../features/settings/domain/appearance.dart';
import '../features/tasks/domain/priority.dart';

/// Cores do app que o [ColorScheme] do Material não cobre.
@immutable
class AppColors extends ThemeExtension<AppColors> {
  const AppColors({
    required this.lowPriority,
    required this.mediumPriority,
    required this.highPriority,
    required this.success,
  });

  final Color lowPriority;
  final Color mediumPriority;
  final Color highPriority;
  final Color success;

  static const light = AppColors(
    lowPriority: Color(0xFF2E7D32),
    mediumPriority: Color(0xFFEF6C00),
    highPriority: Color(0xFFC62828),
    success: Color(0xFF2E7D32),
  );

  static const dark = AppColors(
    lowPriority: Color(0xFF81C784),
    mediumPriority: Color(0xFFFFB74D),
    highPriority: Color(0xFFEF9A9A),
    success: Color(0xFF81C784),
  );

  Color forPriority(Priority p) => switch (p) {
    Priority.low => lowPriority,
    Priority.medium => mediumPriority,
    Priority.high => highPriority,
  };

  @override
  AppColors copyWith({
    Color? lowPriority,
    Color? mediumPriority,
    Color? highPriority,
    Color? success,
  }) {
    return AppColors(
      lowPriority: lowPriority ?? this.lowPriority,
      mediumPriority: mediumPriority ?? this.mediumPriority,
      highPriority: highPriority ?? this.highPriority,
      success: success ?? this.success,
    );
  }

  @override
  AppColors lerp(AppColors? other, double t) {
    if (other == null) return this;
    return AppColors(
      lowPriority: Color.lerp(lowPriority, other.lowPriority, t)!,
      mediumPriority: Color.lerp(mediumPriority, other.mediumPriority, t)!,
      highPriority: Color.lerp(highPriority, other.highPriority, t)!,
      success: Color.lerp(success, other.success, t)!,
    );
  }
}

extension AppThemeX on BuildContext {
  AppColors get appColors => Theme.of(this).extension<AppColors>()!;
}

/// Tema Material 3 gerado a partir de uma cor semente.
ThemeData buildTheme(
  Brightness brightness, {
  ThemeSeed seed = ThemeSeed.indigo,
}) {
  return ThemeData(
    useMaterial3: true,
    colorScheme: ColorScheme.fromSeed(
      seedColor: seed.color,
      brightness: brightness,
    ),
    extensions: [
      brightness == Brightness.light ? AppColors.light : AppColors.dark,
    ],
    inputDecorationTheme: const InputDecorationTheme(
      border: OutlineInputBorder(),
    ),
  );
}
```

### lib/core/connectivity/connectivity_service.dart

```dart
import 'package:connectivity_plus/connectivity_plus.dart';

/// Abstração da conectividade: o resto do app não conhece o plugin.
abstract interface class ConnectivityService {
  Future<bool> isOnline();

  /// Emite `true` quando há rede e `false` quando cai.
  Stream<bool> get onChanges;
}

class ConnectivityPlusService implements ConnectivityService {
  final _connectivity = Connectivity();

  @override
  Future<bool> isOnline() async =>
      _hasNetwork(await _connectivity.checkConnectivity());

  @override
  Stream<bool> get onChanges =>
      _connectivity.onConnectivityChanged.map(_hasNetwork);

  bool _hasNetwork(List<ConnectivityResult> results) =>
      results.any((r) => r != ConnectivityResult.none);
}
```

### lib/core/network/dio_client.dart

```dart
import 'package:dio/dio.dart';

import 'interceptors.dart';

const baseUrl = 'https://api.taskflow.example';

/// Monta o [Dio] do app. Em testes (ou sem servidor) passamos um [adapter].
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

### lib/core/network/interceptors.dart

```dart
import 'dart:developer' as developer;

import 'package:dio/dio.dart';

/// Registra cada requisição e resposta (útil durante o desenvolvimento).
class HttpLogInterceptor extends Interceptor {
  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    developer.log('-> ${options.method} ${options.uri}', name: 'http');
    handler.next(options);
  }

  @override
  void onResponse(Response response, ResponseInterceptorHandler handler) {
    developer.log(
      '<- ${response.statusCode} ${response.requestOptions.uri}',
      name: 'http',
    );
    handler.next(response);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    developer.log(
      'xx ${err.response?.statusCode} ${err.message}',
      name: 'http',
    );
    handler.next(err);
  }
}

/// Injeta o token de autenticação em toda requisição.
class AuthInterceptor extends Interceptor {
  AuthInterceptor(this.readToken);

  final String? Function() readToken;

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    final token = readToken();
    if (token != null) options.headers['Authorization'] = 'Bearer $token';
    handler.next(options);
  }
}
```

### lib/core/platform/device_channel.dart

```dart
import 'package:flutter/services.dart';

import '../result.dart';

/// Ponte Dart <-> código nativo (Kotlin no Android, Swift no iOS).
/// Os nomes dos canais e dos métodos precisam ser idênticos nos 3 lados.
class DeviceChannel {
  const DeviceChannel();

  static const _methods = MethodChannel('taskflow/device');
  static const _battery = EventChannel('taskflow/device/battery');

  Future<Result<String>> deviceModel() => _call('getDeviceModel');

  Future<Result<int>> batteryLevel() => _call('getBatteryLevel');

  /// Stream de níveis (0-100), emitido pelo nativo a cada mudança.
  Stream<int> batteryLevels() => _battery.receiveBroadcastStream().cast<int>();

  Future<Result<T>> _call<T>(String method) async {
    try {
      final value = await _methods.invokeMethod<T>(method);
      return Success(value as T);
    } on PlatformException catch (e) {
      return Failure(e.message ?? e.code);
    } on MissingPluginException {
      return const Failure('Recurso nativo indisponível nesta plataforma');
    }
  }
}
```

### lib/core/result.dart

```dart
/// Resultado de uma operação: sucesso com valor ou falha com erro.
/// `sealed` obriga o `switch` a tratar todos os casos.
sealed class Result<T> {
  const Result();
}

final class Success<T> extends Result<T> {
  const Success(this.value);
  final T value;
}

final class Failure<T> extends Result<T> {
  const Failure(this.message);
  final String message;
}
```

### lib/main.dart

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'app/app.dart';
import 'features/settings/data/appearance_store.dart';
import 'features/settings/presentation/appearance_providers.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final prefs = await SharedPreferences.getInstance();
  runApp(
    ProviderScope(
      overrides: [
        appearanceStoreProvider.overrideWithValue(PrefsAppearanceStore(prefs)),
      ],
      child: const TaskFlowApp(),
    ),
  );
}
```

---

## 2. Feature tarefas: domínio

### lib/features/tasks/domain/conflict.dart

```dart
import 'task.dart';

/// Last-write-wins: vence a versão alterada por último (maior `updatedAt`).
/// Em empate, mantém a local.
Task resolveConflict(Task local, Task remote) =>
    remote.updatedAt.isAfter(local.updatedAt) ? remote : local;
```

### lib/features/tasks/domain/priority.dart

```dart
enum Priority {
  low('Baixa', 1),
  medium('Média', 2),
  high('Alta', 3);

  const Priority(this.label, this.weight);

  final String label;
  final int weight;
}
```

### lib/features/tasks/domain/task.dart

```dart
import 'priority.dart';

/// Tarefa imutável: para "alterar", use [copyWith].
class Task {
  const Task({
    required this.id,
    required this.title,
    this.description = '',
    this.done = false,
    this.priority = Priority.medium,
    this.dueDate,
    required this.updatedAt,
  });

  final String id;
  final String title;
  final String description;
  final bool done;
  final Priority priority;
  final DateTime? dueDate;
  final DateTime updatedAt;

  Task copyWith({
    String? title,
    String? description,
    bool? done,
    Priority? priority,
    DateTime? dueDate,
    DateTime? updatedAt,
  }) {
    return Task(
      id: id,
      title: title ?? this.title,
      description: description ?? this.description,
      done: done ?? this.done,
      priority: priority ?? this.priority,
      dueDate: dueDate ?? this.dueDate,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  @override
  bool operator ==(Object other) =>
      other is Task &&
      other.id == id &&
      other.title == title &&
      other.description == description &&
      other.done == done &&
      other.priority == priority &&
      other.dueDate == dueDate &&
      other.updatedAt == updatedAt;

  @override
  int get hashCode =>
      Object.hash(id, title, description, done, priority, dueDate, updatedAt);

  @override
  String toString() => 'Task($id, $title, done: $done)';
}
```

### lib/features/tasks/domain/task_event.dart

```dart
import 'task.dart';

/// Evento recebido do servidor em tempo real.
sealed class TaskEvent {
  const TaskEvent();
}

final class TaskUpserted extends TaskEvent {
  const TaskUpserted(this.task);
  final Task task;
}

final class TaskDeleted extends TaskEvent {
  const TaskDeleted(this.id);
  final String id;
}
```

### lib/features/tasks/domain/task_extensions.dart

```dart
import 'task.dart';

/// Record nomeado: um tipo leve para devolver vários valores.
typedef TaskStats = ({int total, int done, int pending});

extension TaskX on Task {
  bool isOverdue(DateTime now) =>
      !done && dueDate != null && dueDate!.isBefore(now);
}

extension TaskListX on List<Task> {
  List<Task> get pending => where((t) => !t.done).toList();
  List<Task> get completed => where((t) => t.done).toList();

  /// Mais prioritárias primeiro.
  List<Task> sortedByPriority() =>
      [...this]..sort((a, b) => b.priority.weight - a.priority.weight);

  TaskStats get stats {
    final done = completed.length;
    return (total: length, done: done, pending: length - done);
  }
}
```

### lib/features/tasks/domain/task_validator.dart

```dart
import '../../../core/result.dart';

/// Valida o título e devolve um [Result] em vez de lançar exceção.
Result<String> validateTitle(String? raw) {
  final title = raw?.trim() ?? '';
  if (title.isEmpty) return const Failure('Informe um título');
  if (title.length > 80) return const Failure('Máximo de 80 caracteres');
  return Success(title);
}
```

---

## 3. Feature tarefas: dados

### lib/features/tasks/data/fake_backend_adapter.dart

```dart
import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';

import '../domain/priority.dart';
import '../domain/task.dart';
import 'task_dto.dart';

/// "Servidor" em memória: um [HttpClientAdapter] que responde no lugar da
/// rede. Assim o app roda e os testes passam sem backend real.
class FakeBackendAdapter implements HttpClientAdapter {
  FakeBackendAdapter({
    List<Task>? seed,
    this.latency = Duration.zero,
    this.token = 'demo-token',
  }) {
    for (final t in seed ?? const <Task>[]) {
      _db[t.id] = TaskDto.fromDomain(t);
    }
  }

  final Duration latency;
  final String token;
  final _db = <String, TaskDto>{};

  /// Simula o servidor fora do ar (útil nos testes de sincronização).
  bool down = false;

  List<TaskDto> get stored => _db.values.toList();

  /// Simula uma alteração feita por outro dispositivo.
  void putRemote(Task t) => _db[t.id] = TaskDto.fromDomain(t);

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) async {
    if (latency > Duration.zero) await Future<void>.delayed(latency);

    if (down) {
      throw DioException.connectionError(
        requestOptions: options,
        reason: 'servidor fora do ar',
      );
    }

    if (options.headers['Authorization'] != 'Bearer $token') {
      return _json({'error': 'unauthorized'}, 401);
    }

    final path = options.uri.path;
    final id = path.startsWith('/tasks/') ? path.substring(7) : null;
    final body = options.data;

    switch ((options.method, id)) {
      case ('GET', null):
        final since = options.queryParameters['since'] as String?;
        return _json([
          for (final d in _db.values)
            // Pull incremental: só o que mudou depois de `since`.
            if (since == null || d.updatedAt.compareTo(since) > 0) d.toJson(),
        ]);
      case ('PUT', final id?):
        // Upsert com last-write-wins: ignora versão mais antiga que a guardada.
        final dto = TaskDto.fromJson(body as Map<String, dynamic>);
        final stored = _db[id];
        if (stored == null || dto.updatedAt.compareTo(stored.updatedAt) >= 0) {
          _db[id] = dto;
        }
        return _json(_db[id]!.toJson());
      case ('DELETE', final id?) when _db.containsKey(id):
        _db.remove(id);
        return _json(null, 204);
      default:
        return _json({'error': 'not found'}, 404);
    }
  }

  ResponseBody _json(Object? data, [int status = 200]) {
    return ResponseBody.fromString(
      data == null ? '' : jsonEncode(data),
      status,
      headers: {
        Headers.contentTypeHeader: [Headers.jsonContentType],
      },
    );
  }

  @override
  void close({bool force = false}) {}
}

/// Dados de demonstração do app.
List<Task> demoSeed() => [
  Task(
    id: 'seed-1',
    title: 'Estudar Dart',
    priority: Priority.high,
    updatedAt: DateTime.utc(2025, 1, 1),
  ),
  Task(
    id: 'seed-2',
    title: 'Montar o TaskFlow',
    updatedAt: DateTime.utc(2025, 1, 2),
  ),
];
```

### lib/features/tasks/data/local/app_database.dart

```dart
import 'dart:io';

import 'package:drift/drift.dart';
import 'package:drift/native.dart';
import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';

// ignore: unused_import -- o código gerado (.g.dart) usa Priority.
import '../../domain/priority.dart';
import 'outbox_rows.dart';
import 'task_rows.dart';
import 'tasks_dao.dart';

part 'app_database.g.dart';

@DriftDatabase(tables: [TaskRows, OutboxRows, SyncStateRows], daos: [TasksDao])
class AppDatabase extends _$AppDatabase {
  AppDatabase(super.executor);

  @override
  int get schemaVersion => 2;

  // Migração: quem já tinha a v1 ganha as tabelas novas sem perder dados.
  @override
  MigrationStrategy get migration => MigrationStrategy(
    onCreate: (m) => m.createAll(),
    onUpgrade: (m, from, to) async {
      if (from < 2) {
        await m.createTable(outboxRows);
        await m.createTable(syncStateRows);
      }
    },
  );
}

/// Abre (ou cria) o arquivo SQLite no diretório de documentos do app.
QueryExecutor openAppDatabase() {
  return LazyDatabase(() async {
    final dir = await getApplicationDocumentsDirectory();
    return NativeDatabase.createInBackground(
      File(p.join(dir.path, 'taskflow.sqlite')),
    );
  });
}
```

### lib/features/tasks/data/local/outbox_rows.dart

```dart
import 'package:drift/drift.dart';

enum OutboxOp { upsert, delete }

/// Fila de operações feitas offline, à espera de envio ao servidor.
@DataClassName('OutboxEntry')
class OutboxRows extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get taskId => text()();
  IntColumn get op => intEnum<OutboxOp>()();
}

/// Pares chave/valor simples (ex.: data da última sincronização).
@DataClassName('SyncStateEntry')
class SyncStateRows extends Table {
  TextColumn get key => text()();
  TextColumn get value => text()();

  @override
  Set<Column> get primaryKey => {key};
}
```

### lib/features/tasks/data/local/task_rows.dart

```dart
import 'package:drift/drift.dart';

import '../../domain/priority.dart';

/// Tabela `tasks`. O Drift gera a classe `TaskRow` (uma linha) a partir dela.
@DataClassName('TaskRow')
class TaskRows extends Table {
  @override
  String get tableName => 'tasks';

  TextColumn get id => text()();
  TextColumn get title => text()();
  TextColumn get description => text().withDefault(const Constant(''))();
  BoolColumn get done => boolean().withDefault(const Constant(false))();
  IntColumn get priority => intEnum<Priority>()();
  DateTimeColumn get dueDate => dateTime().nullable()();
  DateTimeColumn get updatedAt => dateTime()();

  @override
  Set<Column> get primaryKey => {id};
}
```

### lib/features/tasks/data/local/tasks_dao.dart

```dart
import 'package:drift/drift.dart';

import 'app_database.dart';
import 'outbox_rows.dart';
import 'task_rows.dart';

part 'tasks_dao.g.dart';

/// DAO: reúne as consultas das tabelas de tarefas, outbox e estado de sync.
@DriftAccessor(tables: [TaskRows, OutboxRows, SyncStateRows])
class TasksDao extends DatabaseAccessor<AppDatabase> with _$TasksDaoMixin {
  TasksDao(super.db);

  /// `watch()` devolve um Stream que reemite a cada mudança na tabela.
  Stream<List<TaskRow>> watchAll() {
    return (select(
      taskRows,
    )..orderBy([(t) => OrderingTerm.asc(t.updatedAt)])).watch();
  }

  Future<TaskRow?> findById(String id) =>
      (select(taskRows)..where((t) => t.id.equals(id))).getSingleOrNull();

  /// Grava a versão vinda do servidor (não entra na outbox).
  Future<void> upsert(TaskRow row) =>
      into(taskRows).insertOnConflictUpdate(row);

  /// Exclusão vinda do servidor (não entra na outbox).
  Future<void> deleteRemote(String id) =>
      (delete(taskRows)..where((t) => t.id.equals(id))).go();

  // --- Escritas do usuário: tarefa + outbox na MESMA transação ------------

  Future<void> saveLocal(TaskRow row) => transaction(() async {
    await upsert(row);
    await _enqueue(row.id, OutboxOp.upsert);
  });

  Future<void> deleteLocal(String id) => transaction(() async {
    await (delete(taskRows)..where((t) => t.id.equals(id))).go();
    await _enqueue(id, OutboxOp.delete);
  });

  /// Mantém só a última operação por tarefa (coalescência).
  Future<void> _enqueue(String taskId, OutboxOp op) async {
    await (delete(outboxRows)..where((o) => o.taskId.equals(taskId))).go();
    await into(
      outboxRows,
    ).insert(OutboxRowsCompanion.insert(taskId: taskId, op: op));
  }

  Future<List<OutboxEntry>> pendingOps() =>
      (select(outboxRows)..orderBy([(o) => OrderingTerm.asc(o.id)])).get();

  Future<void> removeOp(int id) =>
      (delete(outboxRows)..where((o) => o.id.equals(id))).go();

  // --- Estado de sincronização --------------------------------------------

  Future<DateTime?> lastSync() async {
    final row = await (select(
      syncStateRows,
    )..where((s) => s.key.equals('lastSync'))).getSingleOrNull();
    return row == null ? null : DateTime.parse(row.value);
  }

  Future<void> setLastSync(DateTime when) =>
      into(syncStateRows).insertOnConflictUpdate(
        SyncStateEntry(key: 'lastSync', value: when.toUtc().toIso8601String()),
      );
}
```

### lib/features/tasks/data/local_first_task_repository.dart

```dart
import '../../../core/result.dart';
import '../domain/task.dart';
import 'local/tasks_dao.dart';
import 'sync_service.dart';
import 'task_mappers.dart';
import 'task_repository.dart';

/// Lê e escreve sempre no banco local; o [SyncService] cuida do servidor.
class LocalFirstTaskRepository implements TaskRepository {
  const LocalFirstTaskRepository(this._dao, this._sync);

  final TasksDao _dao;
  final SyncService _sync;

  @override
  Stream<List<Task>> watchAll() =>
      _dao.watchAll().map((rows) => [for (final r in rows) r.toDomain()]);

  @override
  Future<Result<void>> refresh() => _sync.sync();

  // A escrita nunca depende da rede: grava local + outbox e tenta sincronizar.
  @override
  Future<void> add(Task task) => _save(task);

  @override
  Future<void> update(Task task) => _save(task);

  @override
  Future<void> remove(String id) async {
    await _dao.deleteLocal(id);
    await _sync.sync();
  }

  Future<void> _save(Task task) async {
    await _dao.saveLocal(task.toRow());
    await _sync.sync();
  }
}
```

### lib/features/tasks/data/realtime_listener.dart

```dart
import 'dart:async';

import 'sync_service.dart';
import 'task_events_source.dart';

/// Ponte entre o tempo real e o banco local: cada evento recebido é aplicado
/// com last-write-wins, e a UI atualiza porque observa o banco.
class RealtimeListener {
  RealtimeListener(this._source, this._sync);

  final TaskEventsSource _source;
  final SyncService _sync;
  StreamSubscription<void>? _subscription;

  void start() {
    _subscription ??= _source.events().listen(
      (event) => unawaited(_sync.applyEvent(event)),
    );
  }

  void dispose() => _subscription?.cancel();
}
```

### lib/features/tasks/data/repository_providers.dart

```dart
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/connectivity/connectivity_service.dart';
import '../../../core/network/dio_client.dart';
import 'fake_backend_adapter.dart';
import 'local/app_database.dart';
import 'local_first_task_repository.dart';
import 'realtime_listener.dart';
import 'sync_service.dart';
import 'task_api.dart';
import 'task_events_source.dart';
import 'task_repository.dart';
import 'websocket_task_events_source.dart';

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

final databaseProvider = Provider<AppDatabase>((ref) {
  final db = AppDatabase(openAppDatabase());
  ref.onDispose(db.close);
  return db;
});

final connectivityProvider = Provider<ConnectivityService>(
  (ref) => ConnectivityPlusService(),
);

final syncServiceProvider = Provider<SyncService>((ref) {
  final sync = SyncService(
    ref.watch(databaseProvider).tasksDao,
    TaskApi(ref.watch(dioProvider)),
    ref.watch(connectivityProvider),
  )..start();
  ref.onDispose(sync.dispose);
  return sync;
});

final taskRepositoryProvider = Provider<TaskRepository>(
  (ref) => LocalFirstTaskRepository(
    ref.watch(databaseProvider).tasksDao,
    ref.watch(syncServiceProvider),
  ),
);

final taskEventsSourceProvider = Provider<TaskEventsSource>(
  (ref) =>
      WebSocketTaskEventsSource(Uri.parse('wss://api.taskflow.example/ws')),
);

/// Liga o tempo real ao banco local. Quem lê o provider o mantém ativo.
final realtimeProvider = Provider<RealtimeListener>((ref) {
  final listener = RealtimeListener(
    ref.watch(taskEventsSourceProvider),
    ref.watch(syncServiceProvider),
  )..start();
  ref.onDispose(listener.dispose);
  return listener;
});
```

### lib/features/tasks/data/sync_service.dart

```dart
import 'dart:async';

import 'package:dio/dio.dart';

import '../../../core/connectivity/connectivity_service.dart';
import '../../../core/result.dart';
import '../domain/conflict.dart';
import '../domain/task.dart';
import '../domain/task_event.dart';
import 'local/outbox_rows.dart';
import 'local/tasks_dao.dart';
import 'task_api.dart';
import 'task_dto.dart';
import 'task_mappers.dart';

/// Offline-first: empurra a outbox (push) e depois busca novidades (pull).
class SyncService {
  SyncService(this._dao, this._api, this._connectivity);

  final TasksDao _dao;
  final TaskApi _api;
  final ConnectivityService _connectivity;

  StreamSubscription<bool>? _subscription;
  bool _running = false;

  /// Sincroniza sozinho sempre que a rede volta.
  void start() {
    _subscription ??= _connectivity.onChanges.listen((online) {
      if (online) unawaited(sync());
    });
  }

  void dispose() => _subscription?.cancel();

  Future<Result<void>> sync() async {
    if (_running) return const Success(null);
    if (!await _connectivity.isOnline()) return const Failure('Sem conexão');
    _running = true;
    try {
      await _push(); // push antes do pull: exclusões locais não "ressuscitam"
      await _pull();
      return const Success(null);
    } on DioException catch (e) {
      final status = e.response?.statusCode;
      return Failure(status == null ? 'Sem conexão' : 'Erro $status na API');
    } finally {
      _running = false;
    }
  }

  /// Aplica um evento de tempo real com a mesma regra de conflito do pull.
  Future<void> applyEvent(TaskEvent event) => switch (event) {
    TaskUpserted(:final task) => _applyRemote(task),
    TaskDeleted(:final id) => _dao.deleteRemote(id),
  };

  Future<void> _push() async {
    for (final op in await _dao.pendingOps()) {
      switch (op.op) {
        case OutboxOp.delete:
          await _ignoreNotFound(() => _api.delete(op.taskId));
        case OutboxOp.upsert:
          final row = await _dao.findById(op.taskId);
          if (row != null) {
            final saved = await _api.upsert(TaskDto.fromDomain(row.toDomain()));
            await _applyRemote(saved.toDomain()); // o servidor pode ter vencido
          }
      }
      // Só sai da fila depois de dar certo; se falhar, tenta de novo depois.
      await _dao.removeOp(op.id);
    }
  }

  Future<void> _pull() async {
    final remote = await _api.fetchAll(since: await _dao.lastSync());
    for (final dto in remote) {
      await _applyRemote(dto.toDomain());
    }
    if (remote.isNotEmpty) {
      final newest = remote.map((d) => DateTime.parse(d.updatedAt));
      await _dao.setLastSync(newest.reduce((a, b) => a.isAfter(b) ? a : b));
    }
  }

  Future<void> _applyRemote(Task remote) async {
    final local = (await _dao.findById(remote.id))?.toDomain();
    final winner = local == null ? remote : resolveConflict(local, remote);
    if (winner != local) await _dao.upsert(winner.toRow());
  }

  Future<void> _ignoreNotFound(Future<void> Function() call) async {
    try {
      await call();
    } on DioException catch (e) {
      if (e.response?.statusCode != 404) rethrow;
    }
  }
}
```

### lib/features/tasks/data/task_api.dart

```dart
import 'package:dio/dio.dart';

import 'task_dto.dart';

/// Cliente HTTP puro: só fala com a API e devolve DTOs.
class TaskApi {
  const TaskApi(this._dio);

  final Dio _dio;

  /// Com [since], o servidor devolve só o que mudou depois (pull incremental).
  Future<List<TaskDto>> fetchAll({DateTime? since}) async {
    final res = await _dio.get<List<dynamic>>(
      '/tasks',
      queryParameters: {
        if (since != null) 'since': since.toUtc().toIso8601String(),
      },
    );
    return [
      for (final item in res.data!)
        TaskDto.fromJson(item as Map<String, dynamic>),
    ];
  }

  /// PUT idempotente: cria ou atualiza. Devolve a versão que o servidor guardou.
  Future<TaskDto> upsert(TaskDto dto) async {
    final res = await _dio.put<Map<String, dynamic>>(
      '/tasks/${dto.id}',
      data: dto.toJson(),
    );
    return TaskDto.fromJson(res.data!);
  }

  Future<void> delete(String id) => _dio.delete<void>('/tasks/$id');
}
```

### lib/features/tasks/data/task_dto.dart

```dart
import '../domain/priority.dart';
import '../domain/task.dart';

/// Formato da tarefa no JSON da API (separado do modelo de domínio).
class TaskDto {
  const TaskDto({
    required this.id,
    required this.title,
    required this.description,
    required this.done,
    required this.priority,
    required this.dueDate,
    required this.updatedAt,
  });

  final String id;
  final String title;
  final String description;
  final bool done;
  final String priority;
  final String? dueDate;
  final String updatedAt;

  factory TaskDto.fromJson(Map<String, dynamic> json) => TaskDto(
    id: json['id'] as String,
    title: json['title'] as String,
    description: json['description'] as String? ?? '',
    done: json['done'] as bool? ?? false,
    priority: json['priority'] as String? ?? 'medium',
    dueDate: json['dueDate'] as String?,
    updatedAt: json['updatedAt'] as String,
  );

  factory TaskDto.fromDomain(Task t) => TaskDto(
    id: t.id,
    title: t.title,
    description: t.description,
    done: t.done,
    priority: t.priority.name,
    dueDate: t.dueDate?.toUtc().toIso8601String(),
    updatedAt: t.updatedAt.toUtc().toIso8601String(),
  );

  Map<String, dynamic> toJson() => {
    'id': id,
    'title': title,
    'description': description,
    'done': done,
    'priority': priority,
    'dueDate': dueDate,
    'updatedAt': updatedAt,
  };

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

### lib/features/tasks/data/task_event_codec.dart

```dart
import 'dart:convert';

import '../domain/task_event.dart';
import 'task_dto.dart';

/// Converte uma mensagem JSON do servidor em [TaskEvent].
/// Mensagens inválidas viram `null` (não derrubam a conexão).
///
/// Formatos: `{"type":"task.upserted","task":{...}}` e
/// `{"type":"task.deleted","id":"..."}`.
TaskEvent? parseTaskEvent(String raw) {
  try {
    final json = jsonDecode(raw) as Map<String, dynamic>;
    return switch (json['type']) {
      'task.upserted' => TaskUpserted(
        TaskDto.fromJson(json['task'] as Map<String, dynamic>).toDomain(),
      ),
      'task.deleted' => TaskDeleted(json['id'] as String),
      _ => null,
    };
  } on Object {
    return null;
  }
}
```

### lib/features/tasks/data/task_events_source.dart

```dart
import '../domain/task_event.dart';

/// Origem dos eventos em tempo real. A UI e os testes só conhecem esta
/// interface; o WebSocket é um detalhe de implementação.
abstract interface class TaskEventsSource {
  /// Stream "para sempre": reconecta sozinho até o listener cancelar.
  Stream<TaskEvent> events();
}
```

### lib/features/tasks/data/task_mappers.dart

```dart
import '../domain/task.dart';
import 'local/app_database.dart';

extension TaskRowMapper on TaskRow {
  Task toDomain() => Task(
    id: id,
    title: title,
    description: description,
    done: done,
    priority: priority,
    dueDate: dueDate?.toUtc(),
    updatedAt: updatedAt.toUtc(),
  );
}

extension TaskToRow on Task {
  TaskRow toRow() => TaskRow(
    id: id,
    title: title,
    description: description,
    done: done,
    priority: priority,
    dueDate: dueDate,
    updatedAt: updatedAt,
  );
}
```

### lib/features/tasks/data/task_repository.dart

```dart
import '../../../core/result.dart';
import '../domain/task.dart';

/// Contrato que a UI/estado enxergam. Quem implementa pode ser rede, banco...
abstract interface class TaskRepository {
  /// Fonte da verdade da UI: emite a lista a cada mudança.
  Stream<List<Task>> watchAll();

  /// Sincroniza a base local com o servidor.
  Future<Result<void>> refresh();

  Future<void> add(Task task);
  Future<void> update(Task task);
  Future<void> remove(String id);
}
```

### lib/features/tasks/data/websocket_task_events_source.dart

```dart
import 'dart:async';

import 'package:web_socket_channel/web_socket_channel.dart';

import '../domain/task_event.dart';
import 'task_event_codec.dart';
import 'task_events_source.dart';

/// Espera exponencial entre tentativas: 1s, 2s, 4s... até o teto.
class Backoff {
  Backoff({
    this.base = const Duration(seconds: 1),
    this.max = const Duration(seconds: 30),
  });

  final Duration base;
  final Duration max;
  int _attempt = 0;

  Duration next() {
    final delay = base * (1 << _attempt);
    if (delay < max) _attempt++;
    return delay < max ? delay : max;
  }

  void reset() => _attempt = 0;
}

/// Abre a conexão e devolve as mensagens de texto.
typedef Connector = Stream<String> Function(Uri url);

Stream<String> _connectWebSocket(Uri url) {
  final channel = WebSocketChannel.connect(url);
  // Falha de conexão também chega pelo stream; evita erro "não tratado".
  channel.ready.catchError((Object _) {});
  return channel.stream.map((m) => m.toString());
}

class WebSocketTaskEventsSource implements TaskEventsSource {
  WebSocketTaskEventsSource(
    this.url, {
    Connector connector = _connectWebSocket,
    Backoff? backoff,
  }) : _connector = connector,
       _backoff = backoff ?? Backoff();

  final Uri url;
  final Connector _connector;
  final Backoff _backoff;

  @override
  Stream<TaskEvent> events() {
    late final StreamController<TaskEvent> controller;
    StreamSubscription<String>? subscription;
    Timer? retryTimer;

    void connect() {
      // Conexão perdida: espera o backoff e tenta de novo.
      void retry() {
        if (!controller.isClosed) retryTimer = Timer(_backoff.next(), connect);
      }

      subscription = _connector(url).listen(
        (raw) {
          _backoff.reset(); // recebeu dado: a conexão está saudável
          final event = parseTaskEvent(raw);
          if (event != null) controller.add(event);
        },
        onError: (Object _) => retry(),
        onDone: retry,
        cancelOnError: true,
      );
    }

    controller = StreamController<TaskEvent>(
      onListen: connect,
      onCancel: () async {
        retryTimer?.cancel();
        await subscription?.cancel();
        await controller.close();
      },
    );
    return controller.stream;
  }
}
```

---

## 4. Feature tarefas: apresentação

### lib/features/tasks/presentation/task_detail_page.dart

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/result.dart';
import '../../nfc/domain/task_link.dart';
import '../../nfc/presentation/nfc_providers.dart';
import 'tasks_providers.dart';

class TaskDetailPage extends ConsumerWidget {
  const TaskDetailPage({super.key, required this.id});

  final String id;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    // select: reconstrói só quando ESTA tarefa muda (Task tem ==).
    final task = ref.watch(
      tasksProvider.select(
        (a) => a.value?.where((t) => t.id == id).firstOrNull,
      ),
    );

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
            icon: const Icon(Icons.nfc),
            tooltip: 'Gravar na tag NFC',
            onPressed: () async {
              final result = await ref
                  .read(nfcServiceProvider)
                  .writeUri(taskUri(id));
              if (!context.mounted) return;
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(
                  content: Text(switch (result) {
                    Success() => 'Tag gravada!',
                    Failure(:final message) => message,
                  }),
                ),
              );
            },
          ),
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
        title: Text(
          task.description.isEmpty ? 'Sem descrição' : task.description,
        ),
        subtitle: Text('Prioridade ${task.priority.label}'),
      ),
    );
  }
}
```

### lib/features/tasks/presentation/task_form_page.dart

```dart
import 'package:flutter/material.dart';

import '../../../core/result.dart';
import '../domain/priority.dart';
import '../domain/task.dart';
import '../domain/task_validator.dart';

class TaskFormPage extends StatefulWidget {
  const TaskFormPage({super.key});

  @override
  State<TaskFormPage> createState() => _TaskFormPageState();
}

class _TaskFormPageState extends State<TaskFormPage> {
  final _formKey = GlobalKey<FormState>();
  final _title = TextEditingController();
  final _description = TextEditingController();
  Priority _priority = Priority.medium;

  @override
  void dispose() {
    _title.dispose();
    _description.dispose();
    super.dispose();
  }

  void _save() {
    if (!_formKey.currentState!.validate()) return;
    final now = DateTime.now();
    Navigator.of(context).pop(
      Task(
        id: now.microsecondsSinceEpoch.toString(),
        title: _title.text.trim(),
        description: _description.text.trim(),
        priority: _priority,
        updatedAt: now,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Nova tarefa')),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            TextFormField(
              controller: _title,
              decoration: const InputDecoration(labelText: 'Título'),
              validator: (v) => switch (validateTitle(v)) {
                Success() => null,
                Failure(:final message) => message,
              },
            ),
            const SizedBox(height: 16),
            TextFormField(
              controller: _description,
              decoration: const InputDecoration(labelText: 'Descrição'),
              maxLines: 3,
            ),
            const SizedBox(height: 16),
            DropdownButtonFormField<Priority>(
              initialValue: _priority,
              decoration: const InputDecoration(labelText: 'Prioridade'),
              items: [
                for (final p in Priority.values)
                  DropdownMenuItem(value: p, child: Text(p.label)),
              ],
              onChanged: (p) => setState(() => _priority = p ?? _priority),
            ),
            const SizedBox(height: 24),
            FilledButton(onPressed: _save, child: const Text('Salvar')),
          ],
        ),
      ),
    );
  }
}
```

### lib/features/tasks/presentation/task_list_page.dart

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/result.dart';
import '../../nfc/domain/task_link.dart';
import '../../nfc/presentation/nfc_providers.dart';
import '../domain/task.dart';
import 'task_tile.dart';
import 'tasks_providers.dart';

class TaskListPage extends ConsumerWidget {
  const TaskListPage({super.key});

  Future<void> _openForm(BuildContext context, WidgetRef ref) async {
    final task = await context.push<Task>('/tasks/new');
    if (task != null) await ref.read(tasksProvider.notifier).add(task);
  }

  /// "Encostou -> abre": lê a tag e navega para a tarefa indicada nela.
  Future<void> _scanTag(BuildContext context, WidgetRef ref) async {
    final result = await ref.read(nfcServiceProvider).readUri();
    if (!context.mounted) return;
    final id = switch (result) {
      Success(:final value) => taskIdFromUri(Uri.parse(value)),
      Failure() => null,
    };
    if (id != null) {
      context.push('/tasks/$id');
    } else {
      final msg = result is Failure<String> ? result.message : 'Tag inválida';
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    // A página só observa a lista filtrada; filtro e contador ficam em
    // widgets próprios e se reconstroem sozinhos.
    final tasks = ref.watch(filteredTasksProvider);
    final notifier = ref.read(tasksProvider.notifier);

    return Scaffold(
      appBar: AppBar(
        title: const _PendingTitle(),
        actions: [
          IconButton(
            icon: const Icon(Icons.nfc),
            tooltip: 'Ler tag NFC',
            onPressed: () => _scanTag(context, ref),
          ),
        ],
      ),
      body: Column(
        children: [
          const _FilterBar(),
          Expanded(
            child: tasks.when(
              // Animação contínua: isolada em sua própria camada de pintura.
              loading: () => const RepaintBoundary(
                child: Center(child: CircularProgressIndicator()),
              ),
              error: (e, _) => Center(child: Text('Erro: $e')),
              data: (list) => list.isEmpty
                  ? const Center(child: Text('Nenhuma tarefa'))
                  : ListView.builder(
                      itemCount: list.length,
                      // Altura fixa: o Flutter não precisa medir cada item.
                      itemExtent: TaskTile.height,
                      // Mantém o estado do item quando a lista muda de ordem.
                      findChildIndexCallback: (key) {
                        final id = (key as ValueKey<String>).value;
                        final i = list.indexWhereId(id);
                        return i < 0 ? null : i;
                      },
                      itemBuilder: (context, index) {
                        final task = list[index];
                        return TaskTile(
                          key: ValueKey(task.id),
                          task: task,
                          onTap: () => context.push('/tasks/${task.id}'),
                          onToggle: (done) => notifier.toggle(task.id, done),
                          onDelete: () => notifier.remove(task.id),
                        );
                      },
                    ),
            ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => _openForm(context, ref),
        tooltip: 'Nova tarefa',
        child: const Icon(Icons.add),
      ),
    );
  }
}

extension on List<Task> {
  int indexWhereId(String id) => indexWhere((t) => t.id == id);
}

/// `select`: só reconstrói quando o NÚMERO de pendentes muda, não a cada
/// alteração na lista.
class _PendingTitle extends ConsumerWidget {
  const _PendingTitle();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final pending = ref.watch(
      tasksProvider.select((a) => a.value?.where((t) => !t.done).length ?? 0),
    );
    return Text('Tarefas ($pending pendentes)');
  }
}

class _FilterBar extends ConsumerWidget {
  const _FilterBar();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final filter = ref.watch(taskFilterProvider);
    return Padding(
      padding: const EdgeInsets.all(12),
      child: SegmentedButton<TaskFilter>(
        segments: [
          for (final f in TaskFilter.values)
            ButtonSegment(value: f, label: Text(f.label)),
        ],
        selected: {filter},
        onSelectionChanged: (s) =>
            ref.read(taskFilterProvider.notifier).select(s.first),
      ),
    );
  }
}
```

### lib/features/tasks/presentation/task_tile.dart

```dart
import 'package:flutter/material.dart';

import '../../../app/theme.dart';
import '../domain/task.dart';

class TaskTile extends StatelessWidget {
  const TaskTile({
    super.key,
    required this.task,
    required this.onTap,
    required this.onToggle,
    required this.onDelete,
  });

  /// Altura de um ListTile de duas linhas (usada no itemExtent da lista).
  static const double height = 72;

  final Task task;
  final VoidCallback onTap;
  final ValueChanged<bool> onToggle;
  final VoidCallback onDelete;

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    final colors = context.appColors;
    return ListTile(
      onTap: onTap,
      leading: Checkbox(
        value: task.done,
        activeColor: colors.success,
        onChanged: (v) => onToggle(v ?? false),
      ),
      title: Text(
        task.title,
        style: task.done
            ? textTheme.bodyLarge?.copyWith(
                decoration: TextDecoration.lineThrough,
              )
            : textTheme.bodyLarge,
      ),
      subtitle: Text(
        'Prioridade ${task.priority.label}',
        style: TextStyle(color: colors.forPriority(task.priority)),
      ),
      trailing: IconButton(
        icon: const Icon(Icons.delete_outline),
        tooltip: 'Excluir',
        onPressed: onDelete,
      ),
    );
  }
}
```

### lib/features/tasks/presentation/tasks_providers.dart

```dart
import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../data/repository_providers.dart';
import '../data/task_repository.dart';
import '../domain/task.dart';
import '../domain/task_extensions.dart';

enum TaskFilter {
  all('Todas'),
  pending('Pendentes'),
  completed('Concluídas');

  const TaskFilter(this.label);
  final String label;
}

/// Dono da lista de tarefas. Agora é um [StreamNotifier]: o estado acompanha
/// o Stream do banco local, então qualquer escrita atualiza a UI sozinha.
class TasksNotifier extends StreamNotifier<List<Task>> {
  TaskRepository get _repo => ref.read(taskRepositoryProvider);

  @override
  Stream<List<Task>> build() {
    // Em segundo plano, traz as novidades do servidor para o banco.
    unawaited(_repo.refresh());
    ref.read(realtimeProvider); // começa a ouvir o servidor em tempo real
    return _repo.watchAll();
  }

  Future<void> add(Task task) => _repo.add(task);

  Future<void> toggle(String id, bool done) async {
    final task = (await future).firstWhere((t) => t.id == id);
    await _repo.update(task.copyWith(done: done, updatedAt: DateTime.now()));
  }

  Future<void> remove(String id) => _repo.remove(id);
}

final tasksProvider = StreamNotifierProvider<TasksNotifier, List<Task>>(
  TasksNotifier.new,
);

class TaskFilterNotifier extends Notifier<TaskFilter> {
  @override
  TaskFilter build() => TaskFilter.all;

  void select(TaskFilter filter) => state = filter;
}

final taskFilterProvider = NotifierProvider<TaskFilterNotifier, TaskFilter>(
  TaskFilterNotifier.new,
);

/// Provider derivado: recalcula sozinho quando lista ou filtro mudam.
final filteredTasksProvider = Provider<AsyncValue<List<Task>>>((ref) {
  final filter = ref.watch(taskFilterProvider);
  return ref
      .watch(tasksProvider)
      .whenData(
        (tasks) => switch (filter) {
          TaskFilter.all => tasks,
          TaskFilter.pending => tasks.pending,
          TaskFilter.completed => tasks.completed,
        },
      );
});
```

---

## 5. Feature ajustes (aparência e aparelho)

### lib/features/settings/data/appearance_store.dart

```dart
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../domain/appearance.dart';

/// Guarda a escolha de aparência do usuário.
abstract interface class AppearanceStore {
  Appearance load();
  Future<void> save(Appearance a);
}

/// Implementação em SharedPreferences.
class PrefsAppearanceStore implements AppearanceStore {
  const PrefsAppearanceStore(this._prefs);

  static const _seedKey = 'theme_seed';
  static const _modeKey = 'theme_mode';

  final SharedPreferences _prefs;

  @override
  Appearance load() => Appearance(
    seed:
        ThemeSeed.values.asNameMap()[_prefs.getString(_seedKey)] ??
        ThemeSeed.indigo,
    mode:
        ThemeMode.values.asNameMap()[_prefs.getString(_modeKey)] ??
        ThemeMode.system,
  );

  @override
  Future<void> save(Appearance a) async {
    await _prefs.setString(_seedKey, a.seed.name);
    await _prefs.setString(_modeKey, a.mode.name);
  }
}
```

### lib/features/settings/domain/appearance.dart

```dart
import 'package:flutter/material.dart';

/// Famílias de tema: cada uma é uma cor semente do Material 3.
enum ThemeSeed {
  indigo('Índigo', Colors.indigo),
  teal('Verde-água', Colors.teal),
  orange('Laranja', Colors.deepOrange);

  const ThemeSeed(this.label, this.color);

  final String label;
  final Color color;
}

/// Escolha de aparência do usuário: família + modo claro/escuro/sistema.
@immutable
class Appearance {
  const Appearance({
    this.seed = ThemeSeed.indigo,
    this.mode = ThemeMode.system,
  });

  final ThemeSeed seed;
  final ThemeMode mode;

  Appearance copyWith({ThemeSeed? seed, ThemeMode? mode}) =>
      Appearance(seed: seed ?? this.seed, mode: mode ?? this.mode);

  @override
  bool operator ==(Object other) =>
      other is Appearance && other.seed == seed && other.mode == mode;

  @override
  int get hashCode => Object.hash(seed, mode);
}
```

### lib/features/settings/presentation/appearance_providers.dart

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../data/appearance_store.dart';
import '../domain/appearance.dart';

/// Sobrescrito no `main` com o store já criado (SharedPreferences é assíncrono).
final appearanceStoreProvider = Provider<AppearanceStore>(
  (ref) => throw UnimplementedError('Sobrescreva no ProviderScope'),
);

class AppearanceNotifier extends Notifier<Appearance> {
  @override
  Appearance build() => ref.watch(appearanceStoreProvider).load();

  void setSeed(ThemeSeed seed) => _update(state.copyWith(seed: seed));

  void setMode(ThemeMode mode) => _update(state.copyWith(mode: mode));

  void _update(Appearance next) {
    if (next == state) return;
    state = next;
    ref.read(appearanceStoreProvider).save(next);
  }
}

final appearanceProvider = NotifierProvider<AppearanceNotifier, Appearance>(
  AppearanceNotifier.new,
);
```

### lib/features/settings/presentation/settings_page.dart

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/platform/device_channel.dart';
import '../../../core/result.dart';
import '../domain/appearance.dart';
import 'appearance_providers.dart';

final deviceChannelProvider = Provider((ref) => const DeviceChannel());

final _modelProvider = FutureProvider<Result<String>>(
  (ref) => ref.watch(deviceChannelProvider).deviceModel(),
);

final _batteryProvider = StreamProvider<int>(
  (ref) => ref.watch(deviceChannelProvider).batteryLevels(),
);

class SettingsPage extends ConsumerWidget {
  const SettingsPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final model = ref.watch(_modelProvider);
    final battery = ref.watch(_batteryProvider);
    final appearance = ref.watch(appearanceProvider);
    final notifier = ref.read(appearanceProvider.notifier);

    return Scaffold(
      appBar: AppBar(title: const Text('Ajustes')),
      body: ListView(
        children: [
          const _SectionTitle('Aparência'),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: SegmentedButton<ThemeMode>(
              segments: const [
                ButtonSegment(value: ThemeMode.system, label: Text('Sistema')),
                ButtonSegment(value: ThemeMode.light, label: Text('Claro')),
                ButtonSegment(value: ThemeMode.dark, label: Text('Escuro')),
              ],
              selected: {appearance.mode},
              onSelectionChanged: (s) => notifier.setMode(s.first),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Wrap(
              spacing: 8,
              children: [
                for (final seed in ThemeSeed.values)
                  ChoiceChip(
                    selected: seed == appearance.seed,
                    onSelected: (_) => notifier.setSeed(seed),
                    avatar: CircleAvatar(backgroundColor: seed.color),
                    label: Text(seed.label),
                  ),
              ],
            ),
          ),
          const _SectionTitle('Aparelho'),
          ListTile(
            leading: const Icon(Icons.phone_android),
            title: const Text('Aparelho'),
            subtitle: Text(switch (model) {
              AsyncData(value: Success(:final value)) => value,
              AsyncData(value: Failure(:final message)) => message,
              _ => 'Consultando...',
            }),
          ),
          ListTile(
            leading: const Icon(Icons.battery_std),
            title: const Text('Bateria'),
            subtitle: Text(switch (battery) {
              AsyncData(:final value) => '$value%',
              AsyncError() => 'Indisponível',
              _ => 'Consultando...',
            }),
          ),
        ],
      ),
    );
  }
}

class _SectionTitle extends StatelessWidget {
  const _SectionTitle(this.text);

  final String text;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
    child: Text(text, style: Theme.of(context).textTheme.titleSmall),
  );
}
```

---

## 6. Feature sensores (BLE)

### lib/features/sensors/data/ble_repository.dart

```dart
import '../domain/sensor_models.dart';

/// Contrato do BLE para o resto do app. A UI nunca importa o plugin.
abstract interface class BleRepository {
  /// Dispositivos encontrados (lista acumulada) durante o scan.
  Stream<List<BleDevice>> scan({Duration timeout});

  Future<void> connect(String deviceId);

  Future<void> disconnect(String deviceId);

  /// Leituras já decodificadas do sensor conectado.
  Stream<SensorReading> readings(String deviceId);
}
```

### lib/features/sensors/data/flutter_blue_plus_ble_repository.dart

```dart
import 'dart:async';

import 'package:flutter_blue_plus/flutter_blue_plus.dart';
import 'package:permission_handler/permission_handler.dart';

import '../../../core/result.dart';
import '../domain/sensor_models.dart';
import 'ble_repository.dart';
import 'sensor_packet.dart';

/// UUIDs do firmware do sensor (exemplo; combine com o seu ESP32).
final sensorService = Guid('0000181a-0000-1000-8000-00805f9b34fb');
final sensorCharacteristic = Guid('00002a6e-0000-1000-8000-00805f9b34fb');

class FlutterBluePlusBleRepository implements BleRepository {
  @override
  Stream<List<BleDevice>> scan({
    Duration timeout = const Duration(seconds: 8),
  }) async* {
    await _ensurePermissions();
    await FlutterBluePlus.startScan(
      withServices: [sensorService],
      timeout: timeout,
    );
    yield* FlutterBluePlus.scanResults.map(
      (results) => [
        for (final r in results)
          BleDevice(
            id: r.device.remoteId.str,
            name: r.device.platformName.isEmpty
                ? 'Sensor sem nome'
                : r.device.platformName,
            rssi: r.rssi,
          ),
      ],
    );
  }

  @override
  Future<void> connect(String deviceId) async {
    await FlutterBluePlus.stopScan();
    await BluetoothDevice.fromId(deviceId).connect();
  }

  @override
  Future<void> disconnect(String deviceId) =>
      BluetoothDevice.fromId(deviceId).disconnect();

  @override
  Stream<SensorReading> readings(String deviceId) async* {
    final device = BluetoothDevice.fromId(deviceId);
    final services = await device.discoverServices();
    final characteristic = services
        .firstWhere((s) => s.uuid == sensorService)
        .characteristics
        .firstWhere((c) => c.uuid == sensorCharacteristic);

    // "Notify": o sensor avisa a cada nova leitura, sem polling.
    await characteristic.setNotifyValue(true);
    await for (final bytes in characteristic.onValueReceived) {
      // Pacote corrompido é descartado; o próximo chega em instantes.
      if (parseSensorPacket(bytes) case Success(:final value)) yield value;
    }
  }

  Future<void> _ensurePermissions() async {
    final result = await [
      Permission.bluetoothScan,
      Permission.bluetoothConnect,
    ].request();
    if (result.values.any((s) => s.isDenied || s.isPermanentlyDenied)) {
      throw StateError('Permissão de Bluetooth negada');
    }
  }
}
```

### lib/features/sensors/data/sensor_packet.dart

```dart
import 'dart:typed_data';

import '../../../core/result.dart';
import '../domain/sensor_models.dart';

/// Pacote de 7 bytes enviado pelo sensor (little-endian):
///
/// | byte | conteúdo                                   |
/// |------|--------------------------------------------|
/// | 0    | cabeçalho fixo 0xA5                        |
/// | 1    | número de sequência (uint8)                |
/// | 2-3  | temperatura em centésimos de °C (int16)    |
/// | 4-5  | umidade em centésimos de % (uint16)        |
/// | 6    | checksum = soma dos bytes 0..5 (módulo 256)|
const packetHeader = 0xA5;
const packetLength = 7;

int _checksum(List<int> bytes) =>
    bytes.take(packetLength - 1).fold(0, (sum, b) => sum + b) & 0xFF;

Result<SensorReading> parseSensorPacket(List<int> raw) {
  if (raw.length != packetLength) {
    return Failure('Tamanho inválido: ${raw.length} bytes');
  }
  if (raw[0] != packetHeader) return const Failure('Cabeçalho inválido');
  if (_checksum(raw) != raw[6]) return const Failure('Checksum incorreto');

  // ByteData lê inteiros multi-byte; Endian.little = byte menos significativo primeiro.
  final data = ByteData.sublistView(Uint8List.fromList(raw));
  return Success(
    SensorReading(
      sequence: data.getUint8(1),
      temperatureC: data.getInt16(2, Endian.little) / 100,
      humidityPct: data.getUint16(4, Endian.little) / 100,
    ),
  );
}

/// Faz o caminho inverso (usado pelos testes e pelo fake).
Uint8List encodeSensorPacket(SensorReading r) {
  final data = ByteData(packetLength)
    ..setUint8(0, packetHeader)
    ..setUint8(1, r.sequence)
    ..setInt16(2, (r.temperatureC * 100).round(), Endian.little)
    ..setUint16(4, (r.humidityPct * 100).round(), Endian.little);
  data.setUint8(6, _checksum(data.buffer.asUint8List()));
  return data.buffer.asUint8List();
}
```

### lib/features/sensors/domain/sensor_models.dart

```dart
/// Aparelho encontrado no scan BLE.
class BleDevice {
  const BleDevice({required this.id, required this.name, required this.rssi});

  final String id; // MAC no Android, UUID no iOS
  final String name;
  final int rssi; // intensidade do sinal (dBm); mais perto de 0 = mais forte

  @override
  bool operator ==(Object other) =>
      other is BleDevice &&
      other.id == id &&
      other.name == name &&
      other.rssi == rssi;

  @override
  int get hashCode => Object.hash(id, name, rssi);
}

/// Uma leitura do sensor de temperatura e umidade.
class SensorReading {
  const SensorReading({
    required this.sequence,
    required this.temperatureC,
    required this.humidityPct,
  });

  final int sequence;
  final double temperatureC;
  final double humidityPct;

  @override
  bool operator ==(Object other) =>
      other is SensorReading &&
      other.sequence == sequence &&
      other.temperatureC == temperatureC &&
      other.humidityPct == humidityPct;

  @override
  int get hashCode => Object.hash(sequence, temperatureC, humidityPct);

  @override
  String toString() =>
      'SensorReading(#$sequence, $temperatureC C, $humidityPct%)';
}
```

### lib/features/sensors/presentation/sensor_dashboard_page.dart

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'sensors_providers.dart';

class SensorDashboardPage extends ConsumerWidget {
  const SensorDashboardPage({super.key, required this.deviceId});

  final String deviceId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final reading = ref.watch(readingsProvider(deviceId));

    return Scaffold(
      appBar: AppBar(title: const Text('Sensor')),
      body: reading.when(
        loading: () => const Center(child: Text('Conectando...')),
        error: (e, _) => Center(child: Text('Falha na conexão: $e')),
        data: (r) => Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            children: [
              _MetricCard(
                icon: Icons.thermostat,
                label: 'Temperatura',
                value: '${r.temperatureC.toStringAsFixed(1)} °C',
              ),
              const SizedBox(width: 16),
              _MetricCard(
                icon: Icons.water_drop,
                label: 'Umidade',
                value: '${r.humidityPct.toStringAsFixed(1)} %',
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _MetricCard extends StatelessWidget {
  const _MetricCard({
    required this.icon,
    required this.label,
    required this.value,
  });

  final IconData icon;
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Card(
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 24),
          child: Column(
            children: [
              Icon(icon, size: 32),
              const SizedBox(height: 8),
              Text(value, style: Theme.of(context).textTheme.headlineSmall),
              Text(label),
            ],
          ),
        ),
      ),
    );
  }
}
```

### lib/features/sensors/presentation/sensor_scan_page.dart

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/result.dart';
import '../../nfc/presentation/nfc_providers.dart';
import '../../tasks/domain/task_extensions.dart';
import '../../tasks/presentation/tasks_providers.dart';
import 'sensors_providers.dart';

class SensorScanPage extends ConsumerWidget {
  const SensorScanPage({super.key});

  void _snack(BuildContext context, String text) =>
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(text)));

  /// Encostou -> conecta: a tag diz qual sensor, o PairingService conecta.
  Future<void> _pairByNfc(BuildContext context, WidgetRef ref) async {
    final result = await ref.read(pairingServiceProvider).pairFromTag();
    if (!context.mounted) return;
    switch (result) {
      case Success(:final value):
        context.push('/sensors/${value.sensorId}');
      case Failure(:final message):
        _snack(context, message);
    }
  }

  /// Escolhe uma tarefa e grava "tarefa + sensor" na tag.
  Future<void> _writeTag(
    BuildContext context,
    WidgetRef ref,
    String sensorId,
  ) async {
    final tasks = ref.read(tasksProvider).value?.pending ?? const [];
    final taskId = await showModalBottomSheet<String>(
      context: context,
      builder: (_) => ListView(
        children: [
          for (final t in tasks)
            ListTile(
              title: Text(t.title),
              onTap: () => Navigator.pop(context, t.id),
            ),
        ],
      ),
    );
    if (taskId == null || !context.mounted) return;
    final result = await ref
        .read(pairingServiceProvider)
        .writePairing(taskId: taskId, sensorId: sensorId);
    if (!context.mounted) return;
    _snack(context, switch (result) {
      Success() => 'Tag gravada!',
      Failure(:final message) => message,
    });
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final devices = ref.watch(scanProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Sensores'),
        actions: [
          IconButton(
            icon: const Icon(Icons.nfc),
            tooltip: 'Parear por NFC',
            onPressed: () => _pairByNfc(context, ref),
          ),
          IconButton(
            icon: const Icon(Icons.refresh),
            tooltip: 'Buscar sensores',
            onPressed: () => ref.invalidate(scanProvider),
          ),
        ],
      ),
      body: devices.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Erro no scan: $e')),
        data: (list) => list.isEmpty
            ? const Center(child: Text('Nenhum sensor por perto'))
            : ListView(
                children: [
                  for (final d in list)
                    ListTile(
                      leading: const Icon(Icons.bluetooth),
                      title: Text(d.name),
                      subtitle: Text('${d.id}  |  ${d.rssi} dBm'),
                      trailing: IconButton(
                        icon: const Icon(Icons.nfc),
                        tooltip: 'Gravar tag deste sensor',
                        onPressed: () => _writeTag(context, ref, d.id),
                      ),
                      onTap: () => context.push('/sensors/${d.id}'),
                    ),
                ],
              ),
      ),
    );
  }
}
```

### lib/features/sensors/presentation/sensors_providers.dart

```dart
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../data/ble_repository.dart';
import '../data/flutter_blue_plus_ble_repository.dart';
import '../domain/sensor_models.dart';

final bleRepositoryProvider = Provider<BleRepository>(
  (ref) => FlutterBluePlusBleRepository(),
);

/// Scan BLE: começa ao abrir a tela e para ao sair (autoDispose).
final scanProvider = StreamProvider.autoDispose<List<BleDevice>>(
  (ref) => ref.watch(bleRepositoryProvider).scan(),
);

/// Conecta, entrega as leituras e desconecta sozinho quando a tela fecha.
final readingsProvider = StreamProvider.autoDispose
    .family<SensorReading, String>((ref, id) async* {
      final ble = ref.watch(bleRepositoryProvider);
      await ble.connect(id);
      ref.onDispose(() => ble.disconnect(id));
      yield* ble.readings(id);
    });
```

---

## 7. Feature NFC e pareamento

### lib/features/nfc/data/nfc_manager_service.dart

```dart
import 'dart:async';

import 'package:nfc_manager/nfc_manager.dart';
import 'package:nfc_manager_ndef/nfc_manager_ndef.dart';

import '../../../core/result.dart';
import '../domain/ndef_uri.dart';
import 'nfc_service.dart';

class NfcManagerService implements NfcService {
  @override
  Future<bool> isAvailable() async =>
      await NfcManager.instance.checkAvailability() == NfcAvailability.enabled;

  @override
  Future<Result<String>> readUri() => _withNdef((ndef) async {
    final message = await ndef.read() ?? ndef.cachedMessage;
    final uri = message == null ? null : uriFromMessage(message);
    if (uri == null) throw const FormatException('A tag não tem uma URI');
    return uri;
  });

  @override
  Future<Result<void>> writeUri(String uri) => _withNdef((ndef) async {
    if (!ndef.isWritable) throw const FormatException('Tag somente leitura');
    await ndef.write(message: buildUriMessage(uri));
  });

  /// Abre uma sessão, espera UMA tag e roda [action] nela.
  Future<Result<T>> _withNdef<T>(Future<T> Function(Ndef ndef) action) async {
    if (!await isAvailable()) {
      return const Failure('NFC indisponível ou desligado');
    }
    final done = Completer<Result<T>>();

    await NfcManager.instance.startSession(
      pollingOptions: {NfcPollingOption.iso14443, NfcPollingOption.iso15693},
      alertMessageIos: 'Aproxime a tag NFC',
      onDiscovered: (tag) async {
        try {
          final ndef = Ndef.from(tag);
          done.complete(
            ndef == null
                ? const Failure('Tag sem suporte a NDEF')
                : Success(await action(ndef)),
          );
        } on Object catch (e) {
          done.complete(Failure('Falha ao acessar a tag: $e'));
        } finally {
          await NfcManager.instance.stopSession();
        }
      },
    );

    return done.future.timeout(
      const Duration(seconds: 30),
      onTimeout: () async {
        await NfcManager.instance.stopSession();
        return const Failure('Tempo esgotado');
      },
    );
  }
}
```

### lib/features/nfc/data/nfc_service.dart

```dart
import '../../../core/result.dart';

/// Contrato de NFC para o app. O plugin fica escondido na implementação.
abstract interface class NfcService {
  Future<bool> isAvailable();

  /// Espera o usuário aproximar uma tag e devolve a URI gravada nela.
  Future<Result<String>> readUri();

  /// Espera uma tag e grava [uri] nela.
  Future<Result<void>> writeUri(String uri);
}
```

### lib/features/nfc/data/pairing_service.dart

```dart
import '../../../core/result.dart';
import '../../sensors/data/ble_repository.dart';
import '../domain/task_link.dart';
import 'nfc_service.dart';

/// Orquestra NFC + BLE: a tag identifica o sensor, o BLE conecta nele.
class PairingService {
  const PairingService(this._nfc, this._ble);

  final NfcService _nfc;
  final BleRepository _ble;

  /// "Encostou -> conecta": lê a tag, extrai o sensor e conecta.
  Future<Result<TaskLink>> pairFromTag() async {
    final read = await _nfc.readUri();
    if (read case Failure(:final message)) return Failure(message);

    final link = parseTaskLink(Uri.parse((read as Success<String>).value));
    final sensorId = link?.sensorId;
    if (link == null || sensorId == null) {
      return const Failure('Esta tag não tem um sensor associado');
    }

    try {
      await _ble.connect(sensorId);
    } on Object catch (e) {
      return Failure('Não foi possível conectar ao sensor: $e');
    }
    return Success(link);
  }

  /// Grava na tag a tarefa e o sensor que andam juntos.
  Future<Result<void>> writePairing({
    required String taskId,
    required String sensorId,
  }) => _nfc.writeUri(taskUri(taskId, sensorId: sensorId));
}
```

### lib/features/nfc/domain/ndef_uri.dart

```dart
import 'dart:convert';
import 'dart:typed_data';

import 'package:nfc_manager/ndef_record.dart';

/// Tabela de abreviações do NDEF URI (NFC Forum): o 1º byte do payload
/// substitui prefixos comuns. Usamos só os mais comuns; 0x00 = sem abreviação.
const _prefixes = {
  0x01: 'http://www.',
  0x02: 'https://www.',
  0x03: 'http://',
  0x04: 'https://',
};

/// Payload de um record URI: [código do prefixo] + resto em UTF-8.
Uint8List encodeUriPayload(String uri) {
  for (final MapEntry(:key, :value) in _prefixes.entries) {
    if (uri.startsWith(value)) {
      return Uint8List.fromList([
        key,
        ...utf8.encode(uri.substring(value.length)),
      ]);
    }
  }
  return Uint8List.fromList([0x00, ...utf8.encode(uri)]);
}

String decodeUriPayload(Uint8List payload) {
  if (payload.isEmpty) return '';
  final prefix = _prefixes[payload[0]] ?? '';
  return prefix + utf8.decode(payload.sublist(1));
}

/// Mensagem NDEF com um único record URI (tipo well-known "U" = 0x55).
NdefMessage buildUriMessage(String uri) {
  return NdefMessage(
    records: [
      NdefRecord(
        typeNameFormat: TypeNameFormat.wellKnown,
        type: Uint8List.fromList([0x55]),
        identifier: Uint8List(0),
        payload: encodeUriPayload(uri),
      ),
    ],
  );
}

/// Primeira URI encontrada na mensagem, ou `null`.
String? uriFromMessage(NdefMessage message) {
  for (final r in message.records) {
    final isUri =
        r.typeNameFormat == TypeNameFormat.wellKnown &&
        r.type.length == 1 &&
        r.type[0] == 0x55;
    if (isUri) return decodeUriPayload(r.payload);
  }
  return null;
}
```

### lib/features/nfc/domain/task_link.dart

```dart
/// Link gravado na tag NFC: `taskflow://task/<id>` e, opcionalmente, o
/// sensor BLE associado: `taskflow://task/<id>?sensor=<id-ou-mac>`.
String taskUri(String id, {String? sensorId}) {
  return Uri(
    scheme: 'taskflow',
    host: 'task',
    pathSegments: [id],
    queryParameters: sensorId == null ? null : {'sensor': sensorId},
  ).toString();
}

typedef TaskLink = ({String taskId, String? sensorId});

/// Interpreta um link de tarefa. Aceita `taskflow://task/<id>` (com host)
/// e `/task/<id>` (algumas plataformas entregam só o caminho).
TaskLink? parseTaskLink(Uri uri) {
  final segments = uri.pathSegments;
  final String? id;
  if (uri.host == 'task' && segments.length == 1) {
    id = segments.first;
  } else if (uri.host.isEmpty &&
      segments.length == 2 &&
      segments.first == 'task') {
    id = segments[1];
  } else {
    id = null;
  }
  if (id == null) return null;
  return (taskId: id, sensorId: uri.queryParameters['sensor']);
}

String? taskIdFromUri(Uri uri) => parseTaskLink(uri)?.taskId;
```

### lib/features/nfc/presentation/nfc_providers.dart

```dart
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../sensors/presentation/sensors_providers.dart';
import '../data/nfc_manager_service.dart';
import '../data/nfc_service.dart';
import '../data/pairing_service.dart';

final nfcServiceProvider = Provider<NfcService>((ref) => NfcManagerService());

final pairingServiceProvider = Provider<PairingService>(
  (ref) => PairingService(
    ref.watch(nfcServiceProvider),
    ref.watch(bleRepositoryProvider),
  ),
);
```

