# Persistência Local – Guia de Referência

## Índice

- [1. Visão geral e critérios de escolha](#1-visão-geral-e-critérios-de-escolha)
  - [1.1 Tipos de dado](#11-tipos-de-dado)
  - [1.2 Comparativo das opções](#12-comparativo-das-opções)
- [2. SharedPreferences](#2-sharedpreferences)
  - [Mini-projeto: Tema persistido e contador de aberturas](#mini-projeto-tema-persistido-e-contador-de-aberturas)
- [3. flutter_secure_storage](#3-flutter_secure_storage)
  - [Mini-projeto: Cofre de token](#mini-projeto-cofre-de-token)
- [4. Hive e Isar](#4-hive-e-isar)
  - [4.1 Hive](#41-hive)
    - [Mini-projeto: Lista de favoritos reativa](#mini-projeto-lista-de-favoritos-reativa)
  - [4.2 Isar](#42-isar)
- [5. SQLite com sqflite](#5-sqlite-com-sqflite)
  - [Mini-projeto: CRUD de notas com SQLite](#mini-projeto-crud-de-notas-com-sqlite)
- [6. Drift](#6-drift)
  - [6.1 Configuração](#61-configuração)
  - [6.2 Tabelas e banco](#62-tabelas-e-banco)
  - [6.3 DAOs](#63-daos)
  - [6.4 Streams reativos](#64-streams-reativos)
  - [6.5 Migrações](#65-migrações)
- [7. Indexação e performance](#7-indexação-e-performance)
- [8. Benchmarks conceituais](#8-benchmarks-conceituais)
- [9. Backup e restauração](#9-backup-e-restauração)
- [10. Criptografia local](#10-criptografia-local)
- [11. Projeto: Caderno de notas local](#11-projeto-caderno-de-notas-local)
- [12. Erros comuns](#12-erros-comuns)
- [13. Resumo](#13-resumo)

---

## 1. Visão geral e critérios de escolha

### 1.1 Tipos de dado

| Tipo de dado | Exemplo | Características |
|---|---|---|
| Preferências | Tema, idioma, onboarding visto | Pequeno, chave/valor, não sensível |
| Segredos | Tokens, chaves, PIN | Pequeno, sensível, exige proteção do SO |
| Cache de objetos | Última resposta da API, perfil | Médio, sem relações complexas |
| Dados relacionais | Pedidos, itens, clientes | Relações, consultas, integridade |
| Arquivos | Imagens, PDFs, áudios | Grande, binário, fora do banco |

### 1.2 Comparativo das opções

| Opção | Modelo | Reativo | Consultas | Tipagem | Criptografia | Indicada para |
|---|---|---|---|---|---|---|
| SharedPreferences | Chave/valor | Não | Não | Primitivos | Não | Preferências simples |
| flutter_secure_storage | Chave/valor | Não | Não | String | Keychain/Keystore | Tokens e segredos |
| Hive (CE) | Box de objetos | Sim (`watch`) | Filtro em memória | Adapters | AES opcional | Cache simples e rápido |
| Isar | Documentos | Sim | Índices, filtros | Gerado | Limitada | Coleções locais com consultas |
| sqflite | SQL cru | Não | SQL completo | Manual (`Map`) | SQLCipher opcional | SQL direto, projetos legados |
| Drift | SQL tipado | Sim (`watch`) | SQL + API tipada | Gerado | SQLCipher opcional | Dados relacionais, offline-first |

## 2. SharedPreferences

Armazena pares simples em `NSUserDefaults` (iOS) e `SharedPreferences` (Android). Tipos: `bool`, `int`, `double`, `String`, `List<String>`.

```yaml
dependencies:
  shared_preferences: ^2.2.0 # confira a versão atual no pub.dev
```

A API moderna recomendada é `SharedPreferencesAsync` (sem cache em memória, consistente entre isolates); a clássica `SharedPreferences.getInstance()` mantém cache síncrono.

```dart
import 'package:shared_preferences/shared_preferences.dart';

class SettingsStore {
  SettingsStore(this._prefs);
  final SharedPreferencesAsync _prefs;

  static const _kTheme = 'theme_mode';
  static const _kOnboarded = 'onboarded';

  Future<String> themeMode() async => await _prefs.getString(_kTheme) ?? 'system';
  Future<void> setThemeMode(String v) => _prefs.setString(_kTheme, v);

  Future<bool> onboarded() async => await _prefs.getBool(_kOnboarded) ?? false;
  Future<void> setOnboarded() => _prefs.setBool(_kOnboarded, true);
}

// API clássica, com cache em memória
Future<void> classic() async {
  final prefs = await SharedPreferences.getInstance();
  await prefs.setInt('launch_count', (prefs.getInt('launch_count') ?? 0) + 1);
}
```

Boas práticas:

- Centralize chaves em constantes e encapsule em uma classe (evita typos e facilita testes).
- Para objetos, serialize em JSON string, mas se passar de poucos KB migre para banco.
- Em testes: `SharedPreferences.setMockInitialValues({'onboarded': true});`.
- Não use para segredos: os dados ficam em texto plano.

### Mini-projeto: Tema persistido e contador de aberturas

**Objetivo:** guardar a escolha de tema e quantas vezes o app foi aberto, restaurando ambos no próximo launch. Mostra o padrão "ler antes do `runApp`, gravar a cada mudança".

Dependência: `shared_preferences`.

```dart
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

final _prefs = SharedPreferencesAsync();

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final mode = await _prefs.getString('theme_mode') ?? 'system';
  final launches = (await _prefs.getInt('launch_count') ?? 0) + 1;
  await _prefs.setInt('launch_count', launches);
  runApp(PrefsApp(initialMode: mode, launches: launches));
}

class PrefsApp extends StatefulWidget {
  const PrefsApp({super.key, required this.initialMode, required this.launches});
  final String initialMode;
  final int launches;

  @override
  State<PrefsApp> createState() => _PrefsAppState();
}

class _PrefsAppState extends State<PrefsApp> {
  late String _mode = widget.initialMode;

  Future<void> _setMode(String mode) async {
    setState(() => _mode = mode);
    await _prefs.setString('theme_mode', mode);
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      themeMode: ThemeMode.values.byName(_mode),
      theme: ThemeData(colorSchemeSeed: Colors.teal),
      darkTheme: ThemeData(colorSchemeSeed: Colors.teal, brightness: Brightness.dark),
      home: Scaffold(
        appBar: AppBar(title: const Text('Preferências')),
        body: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text('App aberto ${widget.launches} vez(es)'),
              const SizedBox(height: 16),
              SegmentedButton<String>(
                segments: const [
                  ButtonSegment(value: 'system', label: Text('Sistema')),
                  ButtonSegment(value: 'light', label: Text('Claro')),
                  ButtonSegment(value: 'dark', label: Text('Escuro')),
                ],
                selected: {_mode},
                onSelectionChanged: (s) => _setMode(s.first),
              ),
              TextButton(
                onPressed: () => _prefs.clear(),
                child: const Text('Apagar preferências (vale no próximo launch)'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
```

**Como rodar:** `flutter pub add shared_preferences` e `flutter run`.

**O que observar:** escolha "Escuro", feche o app por completo e abra de novo: o tema e o contador voltam como estavam. Os valores são lidos uma única vez antes de `runApp`, evitando o "flash" do tema padrão. Após "Apagar preferências", o próximo launch volta ao padrão com contador 1.

---

## 3. flutter_secure_storage

Usa Keychain no iOS e Keystore (com `EncryptedSharedPreferences`) no Android.

```yaml
dependencies:
  flutter_secure_storage: ^9.0.0 # confira a versão atual no pub.dev
```

```dart
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class SecureTokenStorage {
  SecureTokenStorage()
      : _s = const FlutterSecureStorage(
          aOptions: AndroidOptions(encryptedSharedPreferences: true),
          iOptions: IOSOptions(
            // acessível apenas com dispositivo desbloqueado, sem migrar para outro aparelho
            accessibility: KeychainAccessibility.first_unlock_this_device,
          ),
        );

  final FlutterSecureStorage _s;

  Future<void> save(String access, String refresh) async {
    await _s.write(key: 'access', value: access);
    await _s.write(key: 'refresh', value: refresh);
  }

  Future<String?> readAccess() => _s.read(key: 'access');

  Future<void> clear() => _s.deleteAll();
}
```

Pontos de atenção:

- No iOS, o Keychain sobrevive à desinstalação do app: no primeiro launch, limpe o storage se uma flag em `SharedPreferences` (que não sobrevive) indicar instalação nova.
- No Android, backup automático pode restaurar dados criptografados numa chave que não existe mais: configure `android:allowBackup="false"` ou regras de exclusão, e trate `PlatformException` na leitura (limpe e peça novo login).
- Leituras são assíncronas e relativamente lentas: leia o token uma vez e mantenha em memória no cliente HTTP.
- Não armazene grandes volumes; é para segredos pequenos.

### Mini-projeto: Cofre de token

**Objetivo:** salvar, ler e apagar um token com `flutter_secure_storage`, mantendo uma cópia em memória para evitar leituras nativas repetidas.

Dependência: `flutter_secure_storage` (no Android, `minSdkVersion` 23 ou superior).

```dart
import 'package:flutter/material.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

const _storage = FlutterSecureStorage(
  aOptions: AndroidOptions(encryptedSharedPreferences: true),
);

void main() => runApp(const MaterialApp(home: VaultPage()));

class VaultPage extends StatefulWidget {
  const VaultPage({super.key});

  @override
  State<VaultPage> createState() => _VaultPageState();
}

class _VaultPageState extends State<VaultPage> {
  final _controller = TextEditingController();
  String? _cached; // token em memória: lê do storage só uma vez
  String _status = 'Carregando...';

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      _cached = await _storage.read(key: 'access');
      setState(() => _status = _cached == null ? 'Nenhum token salvo' : 'Token salvo: $_cached');
    } catch (e) {
      // chave perdida (ex.: restore de backup): limpa e pede novo login
      await _storage.deleteAll();
      setState(() => _status = 'Storage corrompido e limpo: $e');
    }
  }

  Future<void> _save() async {
    await _storage.write(key: 'access', value: _controller.text);
    _cached = _controller.text;
    setState(() => _status = 'Gravado no Keychain/Keystore');
  }

  Future<void> _clear() async {
    await _storage.delete(key: 'access');
    _cached = null;
    setState(() => _status = 'Token removido');
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Cofre de token')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(children: [
          TextField(controller: _controller, decoration: const InputDecoration(labelText: 'Token')),
          const SizedBox(height: 12),
          Row(children: [
            FilledButton(onPressed: _save, child: const Text('Salvar')),
            const SizedBox(width: 8),
            OutlinedButton(onPressed: _clear, child: const Text('Apagar')),
          ]),
          const SizedBox(height: 24),
          Text(_status),
        ]),
      ),
    );
  }
}
```

**Como rodar:** `flutter pub add flutter_secure_storage` e `flutter run` em dispositivo ou emulador Android/iOS.

**O que observar:** digite um token, salve, reinicie o app e veja que ele persiste. Diferente do `SharedPreferences`, o valor não fica em texto plano no armazenamento do app. O tratamento do `catch` aplica a recomendação do `PlatformException` acima, e `_cached` mostra o padrão de ler uma vez e manter em memória.

---

## 4. Hive e Isar

### 4.1 Hive

Banco chave/valor em Dart puro, rápido para leituras simples. O projeto original ficou sem manutenção; a comunidade mantém o fork `hive_ce`, com geração de adapters atualizada.

```yaml
dependencies:
  hive_ce: ^2.6.0
  hive_ce_flutter: ^2.1.0
dev_dependencies:
  hive_ce_generator: ^1.6.0
  build_runner: ^2.4.0
# confira as versões atuais no pub.dev
```

```dart
import 'package:hive_ce_flutter/hive_flutter.dart';

part 'note.g.dart';

@HiveType(typeId: 1)
class Note extends HiveObject {
  Note({required this.title, required this.body, required this.updatedAt});

  @HiveField(0)
  String title;
  @HiveField(1)
  String body;
  @HiveField(2)
  DateTime updatedAt;
}

Future<void> initHive() async {
  await Hive.initFlutter();
  Hive.registerAdapter(NoteAdapter());
}

Future<void> demo() async {
  final box = await Hive.openBox<Note>('notes');
  await box.add(Note(title: 'Ideia', body: '...', updatedAt: DateTime.now()));

  // filtro em memória: toda a box é carregada
  final recentes = box.values.where(
    (n) => n.updatedAt.isAfter(DateTime.now().subtract(const Duration(days: 7))),
  );
  debugPrint('${recentes.length} notas');
}

// UI reativa
ValueListenableBuilder<Box<Note>>(
  valueListenable: Hive.box<Note>('notes').listenable(),
  builder: (context, box, _) => ListView(
    children: [for (final n in box.values) ListTile(title: Text(n.title))],
  ),
)
```

Criptografia: `Hive.openBox('x', encryptionCipher: HiveAesCipher(key))`, com a chave de 32 bytes guardada no `flutter_secure_storage`.

Limites: sem consultas indexadas, a box inteira vai para a memória (para dezenas de milhares de itens isso pesa), e `typeId`/índices de `HiveField` nunca devem ser reaproveitados (corrompe dados).

### Mini-projeto: Lista de favoritos reativa

**Objetivo:** usar uma box do Hive CE com tipo primitivo (`Box<String>`), que dispensa adapters e geração de código, e uma UI que se atualiza sozinha via `listenable()`.

Dependência: `hive_ce_flutter`.

```dart
import 'package:flutter/material.dart';
import 'package:hive_ce_flutter/hive_flutter.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Hive.initFlutter();
  await Hive.openBox<String>('favoritos');
  runApp(const MaterialApp(home: FavoritesPage()));
}

class FavoritesPage extends StatefulWidget {
  const FavoritesPage({super.key});

  @override
  State<FavoritesPage> createState() => _FavoritesPageState();
}

class _FavoritesPageState extends State<FavoritesPage> {
  final _controller = TextEditingController();
  final _box = Hive.box<String>('favoritos');

  void _add() {
    final text = _controller.text.trim();
    if (text.isEmpty) return;
    _box.add(text); // sem setState: a UI observa a box
    _controller.clear();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Favoritos (Hive)')),
      body: Column(children: [
        Padding(
          padding: const EdgeInsets.all(16),
          child: TextField(
            controller: _controller,
            decoration: InputDecoration(
              labelText: 'Novo favorito',
              suffixIcon: IconButton(icon: const Icon(Icons.add), onPressed: _add),
            ),
            onSubmitted: (_) => _add(),
          ),
        ),
        Expanded(
          child: ValueListenableBuilder<Box<String>>(
            valueListenable: _box.listenable(),
            builder: (context, box, _) => ListView.builder(
              itemCount: box.length,
              itemBuilder: (_, i) => ListTile(
                title: Text(box.getAt(i)!),
                trailing: IconButton(
                  icon: const Icon(Icons.delete_outline),
                  onPressed: () => box.deleteAt(i),
                ),
              ),
            ),
          ),
        ),
      ]),
    );
  }
}
```

**Como rodar:** `flutter pub add hive_ce_flutter` e `flutter run`.

**O que observar:** adicione e remova itens sem nenhum `setState`: a lista reage às mudanças da box. Feche e reabra o app e os favoritos continuam lá. Com tipos primitivos não há `typeId` nem `build_runner`; os adapters só entram quando a box guarda classes próprias, como `Note`.

### 4.2 Isar

Banco NoSQL embutido, com índices, consultas tipadas e `watch`, escrito em Rust com binding nativo.

```dart
import 'package:isar/isar.dart';
import 'package:path_provider/path_provider.dart';

part 'task.g.dart';

@collection
class Task {
  Id id = Isar.autoIncrement;

  @Index(type: IndexType.value)
  late String title;

  @Index()
  late bool done;

  late DateTime createdAt;
}

Future<Isar> openDb() async {
  final dir = await getApplicationDocumentsDirectory();
  return Isar.open([TaskSchema], directory: dir.path);
}

Future<void> demo(Isar isar) async {
  await isar.writeTxn(() async {
    await isar.tasks.put(Task()
      ..title = 'Comprar café'
      ..done = false
      ..createdAt = DateTime.now());
  });

  final pendentes = await isar.tasks
      .filter()
      .doneEqualTo(false)
      .sortByCreatedAtDesc()
      .findAll();

  // stream reativo
  isar.tasks.where().watch(fireImmediately: true).listen((all) {
    debugPrint('Total: ${all.length}');
  });
}
```

## 5. SQLite com sqflite

SQL cru com `Map<String, Object?>`. Dá controle total, mas sem tipagem nem streams.

```yaml
dependencies:
  sqflite: ^2.3.0
  path: ^1.9.0
# confira as versões atuais no pub.dev
```

```dart
import 'package:path/path.dart' as p;
import 'package:sqflite/sqflite.dart';

class LocalDb {
  static Database? _db;

  static Future<Database> get instance async {
    if (_db != null) return _db!;
    final path = p.join(await getDatabasesPath(), 'app.db');
    _db = await openDatabase(
      path,
      version: 2,
      onConfigure: (db) => db.execute('PRAGMA foreign_keys = ON'),
      onCreate: (db, version) async {
        await db.execute('''
          CREATE TABLE customers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE
          )''');
        await db.execute('''
          CREATE TABLE orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
            total_cents INTEGER NOT NULL,
            created_at INTEGER NOT NULL
          )''');
        await db.execute('CREATE INDEX idx_orders_customer ON orders(customer_id)');
      },
      onUpgrade: (db, oldV, newV) async {
        if (oldV < 2) {
          await db.execute('ALTER TABLE customers ADD COLUMN phone TEXT');
        }
      },
    );
    return _db!;
  }
}

Future<void> demo() async {
  final db = await LocalDb.instance;

  final id = await db.insert('customers', {'name': 'Ana', 'email': 'ana@x.com'});

  // transação: tudo ou nada
  await db.transaction((txn) async {
    await txn.insert('orders', {
      'customer_id': id,
      'total_cents': 4990,
      'created_at': DateTime.now().millisecondsSinceEpoch,
    });
  });

  final rows = await db.rawQuery('''
    SELECT c.name, COUNT(o.id) AS qtd, COALESCE(SUM(o.total_cents), 0) AS total
    FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
    GROUP BY c.id
  ''');
  debugPrint(rows.toString());
}
```

Sempre use parâmetros (`where: 'id = ?', whereArgs: [id]`), nunca concatenação de strings (SQL injection e erros de escape). O sqflite roda em Android, iOS e macOS; para desktop e web use `sqflite_common_ffi` / `sqflite_common_ffi_web`, ou Drift, que cobre todas as plataformas.

### Mini-projeto: CRUD de notas com SQLite

**Objetivo:** criar, listar, editar e apagar notas em uma tabela SQLite com `sqflite`, usando parâmetros (`?`) e recarregando a lista a partir do banco.

Dependências: `sqflite` e `path`.

```dart
import 'package:flutter/material.dart';
import 'package:path/path.dart' as p;
import 'package:sqflite/sqflite.dart';

late final Database _db;

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  _db = await openDatabase(
    p.join(await getDatabasesPath(), 'notes.db'),
    version: 1,
    onCreate: (db, version) => db.execute('''
      CREATE TABLE notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        text TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      )'''),
  );
  runApp(const MaterialApp(home: NotesPage()));
}

class NotesPage extends StatefulWidget {
  const NotesPage({super.key});

  @override
  State<NotesPage> createState() => _NotesPageState();
}

class _NotesPageState extends State<NotesPage> {
  List<Map<String, Object?>> _rows = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final rows = await _db.query('notes', orderBy: 'updated_at DESC');
    if (mounted) setState(() => _rows = rows);
  }

  Future<void> _edit([Map<String, Object?>? row]) async {
    final controller = TextEditingController(text: row?['text'] as String?);
    final text = await showDialog<String>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(row == null ? 'Nova nota' : 'Editar nota'),
        content: TextField(controller: controller, autofocus: true),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancelar')),
          FilledButton(
            onPressed: () => Navigator.pop(ctx, controller.text.trim()),
            child: const Text('Salvar'),
          ),
        ],
      ),
    );
    if (text == null || text.isEmpty) return;
    final values = {'text': text, 'updated_at': DateTime.now().millisecondsSinceEpoch};
    if (row == null) {
      await _db.insert('notes', values);
    } else {
      await _db.update('notes', values, where: 'id = ?', whereArgs: [row['id']]);
    }
    await _load();
  }

  Future<void> _delete(int id) async {
    setState(() => _rows = List.of(_rows)..removeWhere((r) => r['id'] == id));
    await _db.delete('notes', where: 'id = ?', whereArgs: [id]);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notas (sqflite)')),
      floatingActionButton: FloatingActionButton(
        onPressed: () => _edit(),
        child: const Icon(Icons.add),
      ),
      body: ListView.builder(
        itemCount: _rows.length,
        itemBuilder: (_, i) {
          final row = _rows[i];
          return Dismissible(
            key: ValueKey(row['id']),
            onDismissed: (_) => _delete(row['id'] as int),
            child: ListTile(title: Text(row['text'] as String), onTap: () => _edit(row)),
          );
        },
      ),
    );
  }
}
```

**Como rodar:** `flutter pub add sqflite path` e `flutter run` em Android, iOS ou macOS (para desktop/web, veja `sqflite_common_ffi` acima).

**O que observar:** o botão `+` cria (`insert`), o toque edita (`update ... where id = ?`) e deslizar apaga (`delete`). Os dados sobrevivem ao reinício do app. Note que, sem streams, é preciso chamar `_load()` após cada escrita; é exatamente essa fricção que o `watch()` do Drift elimina. Para evoluir o esquema, suba `version` e adicione um passo em `onUpgrade`, como no exemplo anterior.

---

## 6. Drift

Drift (antigo moor) é uma camada reativa e tipada sobre SQLite, com geração de código.

### 6.1 Configuração

```yaml
dependencies:
  drift: ^2.18.0
  drift_flutter: ^0.2.0
  path_provider: ^2.1.0
dev_dependencies:
  drift_dev: ^2.18.0
  build_runner: ^2.4.0
# confira as versões atuais no pub.dev
```

### 6.2 Tabelas e banco

```dart
import 'package:drift/drift.dart';
import 'package:drift_flutter/drift_flutter.dart';

part 'app_database.g.dart';

class Customers extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get name => text().withLength(min: 1, max: 120)();
  TextColumn get email => text().nullable().unique()();
  DateTimeColumn get createdAt => dateTime().withDefault(currentDateAndTime)();
}

class Orders extends Table {
  IntColumn get id => integer().autoIncrement()();
  IntColumn get customerId =>
      integer().references(Customers, #id, onDelete: KeyAction.cascade)();
  IntColumn get totalCents => integer()();
  BoolColumn get paid => boolean().withDefault(const Constant(false))();
  DateTimeColumn get createdAt => dateTime().withDefault(currentDateAndTime)();

  @override
  List<Set<Column>> get customConstraints => const [];
}

@DriftDatabase(
  tables: [Customers, Orders],
  daos: [OrdersDao],
)
class AppDatabase extends _$AppDatabase {
  AppDatabase([QueryExecutor? executor])
      : super(executor ?? driftDatabase(name: 'app_db'));

  @override
  int get schemaVersion => 2;

  @override
  MigrationStrategy get migration => MigrationStrategy(
        onCreate: (m) async {
          await m.createAll();
          await m.createIndex(Index(
            'idx_orders_customer',
            'CREATE INDEX idx_orders_customer ON orders(customer_id)',
          ));
        },
        onUpgrade: (m, from, to) async {
          if (from < 2) {
            await m.addColumn(customers, customers.createdAt);
          }
        },
        beforeOpen: (details) async {
          await customStatement('PRAGMA foreign_keys = ON');
        },
      );
}
```

```bash
dart run build_runner build --delete-conflicting-outputs
```

### 6.3 DAOs

DAOs agrupam consultas por área e mantêm o banco enxuto.

```dart
part 'orders_dao.g.dart';

class OrderWithCustomer {
  OrderWithCustomer(this.order, this.customer);
  final Order order;
  final Customer customer;
}

@DriftAccessor(tables: [Orders, Customers])
class OrdersDao extends DatabaseAccessor<AppDatabase> with _$OrdersDaoMixin {
  OrdersDao(super.db);

  Future<int> insertOrder(OrdersCompanion entry) => into(orders).insert(entry);

  Future<void> markPaid(int id) =>
      (update(orders)..where((o) => o.id.equals(id)))
          .write(const OrdersCompanion(paid: Value(true)));

  Future<int> deleteOlderThan(DateTime limit) =>
      (delete(orders)..where((o) => o.createdAt.isSmallerThanValue(limit))).go();

  // JOIN tipado
  Future<List<OrderWithCustomer>> pendingWithCustomer() {
    final query = select(orders).join([
      innerJoin(customers, customers.id.equalsExp(orders.customerId)),
    ])
      ..where(orders.paid.equals(false))
      ..orderBy([OrderingTerm.desc(orders.createdAt)]);

    return query.map((row) {
      return OrderWithCustomer(row.readTable(orders), row.readTable(customers));
    }).get();
  }

  // Agregação
  Future<int> totalByCustomer(int customerId) async {
    final sum = orders.totalCents.sum();
    final q = selectOnly(orders)
      ..addColumns([sum])
      ..where(orders.customerId.equals(customerId));
    return (await q.map((r) => r.read(sum)).getSingle()) ?? 0;
  }

  // Transação com várias operações
  Future<void> checkout(int customerId, List<int> itemsCents) {
    return transaction(() async {
      for (final cents in itemsCents) {
        await insertOrder(OrdersCompanion.insert(
          customerId: customerId,
          totalCents: cents,
        ));
      }
    });
  }
}
```

SQL customizado e tipado também é possível com arquivos `.drift` ou `@DriftDatabase(include: {'queries.drift'})`, útil para consultas complexas com validação em tempo de geração.

### 6.4 Streams reativos

Trocar `.get()` por `.watch()` transforma a consulta em `Stream` que reemite quando as tabelas envolvidas mudam.

```dart
extension OrdersStreams on OrdersDao {
  Stream<List<Order>> watchUnpaid() =>
      (select(orders)
            ..where((o) => o.paid.equals(false))
            ..orderBy([(o) => OrderingTerm.desc(o.createdAt)]))
          .watch();
}

// Na UI
class UnpaidOrdersView extends StatelessWidget {
  const UnpaidOrdersView({super.key, required this.dao});
  final OrdersDao dao;

  @override
  Widget build(BuildContext context) {
    return StreamBuilder<List<Order>>(
      stream: dao.watchUnpaid(),
      builder: (context, snap) {
        if (snap.hasError) return Text('Erro: ${snap.error}');
        if (!snap.hasData) return const CircularProgressIndicator();
        final list = snap.data!;
        return ListView.builder(
          itemCount: list.length,
          itemBuilder: (_, i) => ListTile(
            title: Text('Pedido ${list[i].id}'),
            trailing: Text('R\$ ${(list[i].totalCents / 100).toStringAsFixed(2)}'),
          ),
        );
      },
    );
  }
}
```

Esse comportamento permite um fluxo offline-first: a UI observa o banco, e a sincronização com a API escreve no banco; a tela atualiza sozinha. Em Riverpod/Bloc, exponha o `Stream` por `StreamProvider` ou `emit.forEach`.

### 6.5 Migrações

Cada alteração de esquema incrementa `schemaVersion` e ganha um passo em `onUpgrade`. Nunca edite migrações já publicadas.

```dart
@override
int get schemaVersion => 4;

@override
MigrationStrategy get migration => MigrationStrategy(
      onCreate: (m) => m.createAll(),
      onUpgrade: (m, from, to) async {
        // passos incrementais e encadeados
        if (from < 2) {
          await m.addColumn(customers, customers.createdAt);
        }
        if (from < 3) {
          await m.createTable(auditLog); // nova tabela
        }
        if (from < 4) {
          await m.createIndex(idxOrdersPaid);
          // renomear/transformar dados com SQL
          await customStatement(
            'UPDATE orders SET total_cents = total_cents * 100 WHERE total_cents < 1000',
          );
        }
      },
    );
```

Para alterações que SQLite não suporta (remover coluna, mudar tipo), use `TableMigration`:

```dart
if (from < 5) {
  await m.alterTable(TableMigration(
    orders,
    columnTransformer: {
      orders.totalCents: orders.totalCents.cast<int>(),
    },
  ));
}
```

Garanta a qualidade das migrações com os testes de schema do Drift (`dart run drift_dev schema dump` e `schema generate`), que verificam cada caminho de versão antiga para a atual.

```bash
dart run drift_dev schema dump lib/db/app_database.dart drift_schemas/
dart run drift_dev schema steps drift_schemas/ lib/db/schema_versions.dart
dart run drift_dev schema generate drift_schemas/ test/generated_migrations/
```

## 7. Indexação e performance

Índices aceleram `WHERE`, `JOIN` e `ORDER BY` ao custo de espaço e escritas mais lentas.

| Situação | Índice recomendado |
|---|---|
| Filtro frequente por chave estrangeira | `orders(customer_id)` |
| Filtro + ordenação | Composto: `orders(customer_id, created_at DESC)` |
| Busca por unicidade (e-mail) | `UNIQUE` |
| Coluna com poucos valores (booleano) | Em geral não vale; use índice parcial se necessário |
| Prefixo de texto | `COLLATE NOCASE` ou FTS5 para busca textual |

```sql
CREATE INDEX idx_orders_customer_date ON orders(customer_id, created_at DESC);
-- índice parcial: só pedidos em aberto
CREATE INDEX idx_orders_unpaid ON orders(created_at) WHERE paid = 0;
```

Em Drift:

```dart
@TableIndex(name: 'idx_orders_customer_date', columns: {#customerId, #createdAt})
class Orders extends Table {
  // ...
}
```

Para diagnosticar, rode `EXPLAIN QUERY PLAN` e procure `SCAN` onde esperava `SEARCH ... USING INDEX`:

```dart
final plan = await db.customSelect(
  'EXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer_id = ?',
  variables: [Variable.withInt(1)],
).get();
```

Dicas de desempenho:

- Agrupe escritas em uma única `transaction` ou `batch`: inserir 1.000 linhas em transações separadas pode ser dezenas de vezes mais lento do que em uma só.
- Use `batch` para inserções em massa:

```dart
await db.batch((b) {
  b.insertAll(db.orders, [
    for (var i = 0; i < 1000; i++)
      OrdersCompanion.insert(customerId: 1, totalCents: i),
  ]);
});
```

- Selecione apenas as colunas necessárias (`selectOnly`) e pagine com `limit`/`offset` ou, melhor, com cursor (`WHERE id < ?`).
- Rode o Drift em isolate em segundo plano (`NativeDatabase.createInBackground`) para evitar travar a UI com consultas pesadas.
- Evite `watch` em consultas gigantes: cada mudança nas tabelas reexecuta a consulta.
- Use `PRAGMA journal_mode = WAL` (padrão no Drift via `NativeDatabase`) para leituras concorrentes com escrita.

---

## 8. Benchmarks conceituais

Números absolutos variam por aparelho; use esta tabela como ordem de grandeza e meça no seu caso (perfil em modo `--profile` em dispositivo real).

| Operação | SharedPreferences | Secure Storage | Hive | Isar | SQLite (Drift/sqflite) |
|---|---|---|---|---|---|
| Ler 1 chave | Muito rápida (cache) | Lenta (ms, chamada nativa) | Muito rápida | Muito rápida | Rápida |
| Escrever 1 registro | Rápida | Lenta | Muito rápida | Muito rápida | Rápida (com transação) |
| Escrever 10 mil registros | Inadequado | Inadequado | Rápida | Muito rápida | Rápida em `batch`, lenta sem transação |
| Consulta com filtro em 100 mil registros | Não aplicável | Não aplicável | Lenta (varre memória) | Rápida (índice) | Rápida (índice) |
| JOIN/agregação | Não | Não | Manual | Limitado | Excelente |
| Uso de memória | Baixo | Baixo | Alto (box inteira) | Médio | Baixo (paginado) |
| Reatividade | Não | Não | Sim | Sim | Sim (Drift) |

Conclusões práticas:

1. O gargalo mais comum não é o banco escolhido, e sim escritas sem transação e leituras sem índice.
2. Chave/valor é o mais rápido para acesso por chave; SQL vence assim que há filtros, ordenação e relações.
3. Secure Storage é lento por natureza (criptografia + chamada nativa): leia uma vez e mantenha em memória.
4. O custo de I/O vai parar na UI thread só se você rodar o banco no isolate principal: use execução em background para volumes grandes.

---

## 9. Backup e restauração

O arquivo SQLite é um arquivo comum e pode ser exportado ou restaurado, desde que o banco esteja fechado ou use o método seguro de cópia.

```dart
import 'dart:io';
import 'package:drift/drift.dart';
import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';
import 'package:share_plus/share_plus.dart';

class BackupService {
  BackupService(this._db);
  final AppDatabase _db;

  /// Copia consistente via VACUUM INTO (SQLite 3.27+), sem fechar o banco.
  Future<File> exportBackup() async {
    final dir = await getTemporaryDirectory();
    final stamp = DateTime.now().toIso8601String().replaceAll(':', '-');
    final target = p.join(dir.path, 'backup_$stamp.sqlite');
    await _db.customStatement('VACUUM INTO ?', [target]);
    return File(target);
  }

  Future<void> shareBackup() async {
    final file = await exportBackup();
    await Share.shareXFiles([XFile(file.path)]);
  }
}

/// Restauração: feche o banco, substitua o arquivo e reabra.
Future<void> restore(AppDatabase db, File backup) async {
  await db.close();
  final dbFile = File(p.join((await getApplicationDocumentsDirectory()).path, 'app_db.sqlite'));
  await backup.copy(dbFile.path);
  // recrie a instância de AppDatabase (por exemplo, invalidando o provider)
}
```

Checklist de restauração segura:

- Valide o arquivo recebido: abra em modo leitura e confira `PRAGMA integrity_check` e `PRAGMA user_version` compatível (não restaure uma versão maior que a do app).
- Faça uma cópia de segurança do banco atual antes de substituir.
- Em backups para a nuvem do usuário, criptografe antes de enviar (veja a seção seguinte).
- Backup automático do Android (`allowBackup`) copia o banco para o Google Drive: decida conscientemente e exclua dados sensíveis em `dataExtractionRules`.
- Para sincronização entre dispositivos, backup de arquivo não substitui um backend; use sincronização por registro.

---

## 10. Criptografia local

Níveis de proteção, do mais simples ao mais forte:

| Camada | O que protege | Como |
|---|---|---|
| Criptografia de arquivo do SO | Dados com aparelho bloqueado | Padrão em iOS e Android modernos (file-based encryption) |
| Segredos no Keystore/Keychain | Tokens e chaves | `flutter_secure_storage` |
| Criptografia do banco inteiro | Arquivo roubado/copiado (backup, root) | SQLCipher |
| Criptografia por campo | Campos específicos (CPF, notas) | AES-GCM com chave no Keystore |

SQLCipher com Drift (pacote `sqlcipher_flutter_libs`, substituindo `sqlite3_flutter_libs`):

```dart
import 'dart:io';
import 'dart:math';
import 'package:drift/drift.dart';
import 'package:drift/native.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';
import 'package:sqlite3/open.dart';
import 'package:sqlcipher_flutter_libs/sqlcipher_flutter_libs.dart';

Future<String> _dbKey() async {
  const storage = FlutterSecureStorage();
  var key = await storage.read(key: 'db_key');
  if (key == null) {
    final rnd = Random.secure();
    key = List.generate(32, (_) => rnd.nextInt(256))
        .map((b) => b.toRadixString(16).padLeft(2, '0'))
        .join();
    await storage.write(key: 'db_key', value: key);
  }
  return key;
}

LazyDatabase openEncrypted() {
  return LazyDatabase(() async {
    final key = await _dbKey();
    final dir = await getApplicationDocumentsDirectory();
    final file = File(p.join(dir.path, 'secure.sqlite'));

    open.overrideFor(OperatingSystem.android, openCipherOnAndroid);

    return NativeDatabase.createInBackground(
      file,
      setup: (rawDb) {
        rawDb.execute("PRAGMA key = '$key';");
        // falha cedo se a chave estiver incorreta
        assert(rawDb.select('PRAGMA cipher_version;').isNotEmpty);
      },
    );
  });
}
```

Princípios:

- A chave nunca fica no código nem em `SharedPreferences`; gere aleatória e guarde no Keystore/Keychain.
- Perda da chave significa perda dos dados: planeje recuperação (login novo, ressincronização do servidor).
- Criptografar o banco impede busca textual por SQL nos campos cifrados por campo; escolha por necessidade.
- Criptografia local não protege contra um app comprometido em execução nem contra root com acesso à memória; trate como defesa em profundidade.
- Limpe dados no logout (`deleteAll`, apagar tabelas do usuário) e considere apagar o arquivo do banco.

---

## 11. Projeto: Caderno de notas local

Este projeto combina três camadas de persistência em um app pequeno e multi-arquivo, cada uma no papel que lhe cabe:

| Dado | Camada | Motivo |
|---|---|---|
| Notas (com fixar) | SQLite (`sqflite`), com migração v1 para v2 | Dados de domínio, ordenação e consultas |
| Ordem da lista | `SharedPreferences` | Preferência simples, não sensível |
| PIN de bloqueio | `flutter_secure_storage` | Segredo, exige Keychain/Keystore |

Dependências: `sqflite`, `path`, `shared_preferences`, `flutter_secure_storage` (Android `minSdkVersion` 23+).

Estrutura:

```text
lib/
├── main.dart              # composição e "porta" de desbloqueio
├── data/
│   ├── notes_repository.dart  # SQLite + ChangeNotifier + migração
│   ├── settings_store.dart    # SharedPreferences
│   └── pin_store.dart         # secure storage
└── ui/
    ├── lock_page.dart
    └── notes_page.dart
```

`lib/data/settings_store.dart`

```dart
import 'package:shared_preferences/shared_preferences.dart';

class SettingsStore {
  final _prefs = SharedPreferencesAsync();

  Future<bool> newestFirst() async => await _prefs.getBool('newest_first') ?? true;
  Future<void> setNewestFirst(bool v) => _prefs.setBool('newest_first', v);
}
```

`lib/data/pin_store.dart`

```dart
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class PinStore {
  static const _s = FlutterSecureStorage(
    aOptions: AndroidOptions(encryptedSharedPreferences: true),
  );

  Future<String?> read() => _s.read(key: 'pin');
  Future<void> save(String pin) => _s.write(key: 'pin', value: pin);
  Future<void> clear() => _s.delete(key: 'pin');
}
```

`lib/data/notes_repository.dart`

```dart
import 'package:flutter/foundation.dart';
import 'package:path/path.dart' as p;
import 'package:sqflite/sqflite.dart';

class Note {
  Note({this.id, required this.text, this.pinned = false, required this.updatedAt});
  final int? id;
  final String text;
  final bool pinned;
  final int updatedAt;

  factory Note.fromMap(Map<String, Object?> m) => Note(
        id: m['id'] as int,
        text: m['text'] as String,
        pinned: (m['pinned'] as int) == 1,
        updatedAt: m['updated_at'] as int,
      );

  Map<String, Object?> toMap() => {
        if (id != null) 'id': id,
        'text': text,
        'pinned': pinned ? 1 : 0,
        'updated_at': updatedAt,
      };
}

class NotesRepository extends ChangeNotifier {
  NotesRepository._(this._db);
  final Database _db;

  List<Note> notes = [];
  bool newestFirst = true;

  static Future<NotesRepository> open() async {
    final db = await openDatabase(
      p.join(await getDatabasesPath(), 'caderno.db'),
      version: 2,
      // instalações novas já nascem na versão 2
      onCreate: (db, v) => db.execute('''
        CREATE TABLE notes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          text TEXT NOT NULL,
          pinned INTEGER NOT NULL DEFAULT 0,
          updated_at INTEGER NOT NULL
        )'''),
      // quem tinha a versão 1 (sem "pinned") recebe a coluna, sem perder dados
      onUpgrade: (db, oldV, newV) async {
        if (oldV < 2) {
          await db.execute('ALTER TABLE notes ADD COLUMN pinned INTEGER NOT NULL DEFAULT 0');
        }
      },
    );
    return NotesRepository._(db);
  }

  Future<void> refresh() async {
    final dir = newestFirst ? 'DESC' : 'ASC';
    final rows = await _db.query('notes', orderBy: 'pinned DESC, updated_at $dir');
    notes = rows.map(Note.fromMap).toList();
    notifyListeners();
  }

  Future<void> setOrder(bool newest) {
    newestFirst = newest;
    return refresh();
  }

  Future<void> save(Note n) async {
    if (n.id == null) {
      await _db.insert('notes', n.toMap());
    } else {
      await _db.update('notes', n.toMap(), where: 'id = ?', whereArgs: [n.id]);
    }
    await refresh();
  }

  Future<void> delete(int id) async {
    notes = notes.where((n) => n.id != id).toList();
    notifyListeners();
    await _db.delete('notes', where: 'id = ?', whereArgs: [id]);
  }
}
```

`lib/ui/lock_page.dart`

```dart
import 'package:flutter/material.dart';

class LockPage extends StatefulWidget {
  const LockPage({super.key, required this.pin, required this.onUnlock});
  final String pin;
  final VoidCallback onUnlock;

  @override
  State<LockPage> createState() => _LockPageState();
}

class _LockPageState extends State<LockPage> {
  final _controller = TextEditingController();
  bool _error = false;

  void _submit() {
    if (_controller.text == widget.pin) {
      widget.onUnlock();
    } else {
      setState(() => _error = true);
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: SizedBox(
          width: 240,
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            TextField(
              controller: _controller,
              obscureText: true,
              onSubmitted: (_) => _submit(),
              decoration: InputDecoration(
                labelText: 'PIN',
                errorText: _error ? 'PIN incorreto' : null,
              ),
            ),
            const SizedBox(height: 12),
            FilledButton(onPressed: _submit, child: const Text('Desbloquear')),
          ]),
        ),
      ),
    );
  }
}
```

`lib/ui/notes_page.dart`

```dart
import 'package:flutter/material.dart';
import '../data/notes_repository.dart';
import '../data/pin_store.dart';
import '../data/settings_store.dart';

Future<String?> askText(BuildContext context, String title,
    {String? initial, bool obscure = false}) {
  final c = TextEditingController(text: initial);
  return showDialog<String>(
    context: context,
    builder: (ctx) => AlertDialog(
      title: Text(title),
      content: TextField(controller: c, autofocus: true, obscureText: obscure),
      actions: [
        TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancelar')),
        FilledButton(onPressed: () => Navigator.pop(ctx, c.text.trim()), child: const Text('OK')),
      ],
    ),
  );
}

class NotesPage extends StatelessWidget {
  const NotesPage({super.key, required this.repo, required this.settings, required this.pins});
  final NotesRepository repo;
  final SettingsStore settings;
  final PinStore pins;

  Future<void> _edit(BuildContext context, [Note? n]) async {
    final text = await askText(context, n == null ? 'Nova nota' : 'Editar nota', initial: n?.text);
    if (text == null || text.isEmpty) return;
    await repo.save(Note(
      id: n?.id,
      text: text,
      pinned: n?.pinned ?? false,
      updatedAt: DateTime.now().millisecondsSinceEpoch,
    ));
  }

  Future<void> _toggleOrder() async {
    final newest = !repo.newestFirst;
    await settings.setNewestFirst(newest);
    await repo.setOrder(newest);
  }

  Future<void> _toggleLock(BuildContext context) async {
    final messenger = ScaffoldMessenger.of(context);
    if (await pins.read() == null) {
      if (!context.mounted) return;
      final pin = await askText(context, 'Definir PIN', obscure: true);
      if (pin == null || pin.isEmpty) return;
      await pins.save(pin);
      messenger.showSnackBar(const SnackBar(content: Text('PIN definido: vale no próximo launch')));
    } else {
      await pins.clear();
      messenger.showSnackBar(const SnackBar(content: Text('PIN removido')));
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: repo,
      builder: (context, _) => Scaffold(
        appBar: AppBar(title: const Text('Caderno'), actions: [
          IconButton(
            tooltip: 'Inverter ordem',
            icon: Icon(repo.newestFirst ? Icons.arrow_downward : Icons.arrow_upward),
            onPressed: _toggleOrder,
          ),
          IconButton(
            tooltip: 'PIN',
            icon: const Icon(Icons.lock_outline),
            onPressed: () => _toggleLock(context),
          ),
        ]),
        floatingActionButton: FloatingActionButton(
          onPressed: () => _edit(context),
          child: const Icon(Icons.add),
        ),
        body: ListView.builder(
          itemCount: repo.notes.length,
          itemBuilder: (_, i) {
            final n = repo.notes[i];
            return Dismissible(
              key: ValueKey(n.id),
              onDismissed: (_) => repo.delete(n.id!),
              child: ListTile(
                title: Text(n.text),
                leading: IconButton(
                  icon: Icon(n.pinned ? Icons.push_pin : Icons.push_pin_outlined),
                  onPressed: () => repo.save(Note(
                    id: n.id,
                    text: n.text,
                    pinned: !n.pinned,
                    updatedAt: n.updatedAt,
                  )),
                ),
                onTap: () => _edit(context, n),
              ),
            );
          },
        ),
      ),
    );
  }
}
```

`lib/main.dart`

```dart
import 'package:flutter/material.dart';
import 'data/notes_repository.dart';
import 'data/pin_store.dart';
import 'data/settings_store.dart';
import 'ui/lock_page.dart';
import 'ui/notes_page.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final settings = SettingsStore();
  final pins = PinStore();
  final repo = await NotesRepository.open();
  repo.newestFirst = await settings.newestFirst();
  await repo.refresh();
  final pin = await pins.read();

  runApp(MaterialApp(
    theme: ThemeData(colorSchemeSeed: Colors.indigo),
    home: Gate(pin: pin, child: NotesPage(repo: repo, settings: settings, pins: pins)),
  ));
}

/// Mostra a tela de PIN enquanto houver PIN salvo e o app não foi desbloqueado.
class Gate extends StatefulWidget {
  const Gate({super.key, required this.pin, required this.child});
  final String? pin;
  final Widget child;

  @override
  State<Gate> createState() => _GateState();
}

class _GateState extends State<Gate> {
  late bool _unlocked = widget.pin == null;

  @override
  Widget build(BuildContext context) {
    if (_unlocked) return widget.child;
    return LockPage(pin: widget.pin!, onUnlock: () => setState(() => _unlocked = true));
  }
}
```

**Como rodar:** em um projeto novo, crie os arquivos acima, rode `flutter pub add sqflite path shared_preferences flutter_secure_storage` e `flutter run` em Android ou iOS.

**O que observar:**

- Crie notas, fixe algumas e inverta a ordem; feche o app e reabra: notas, fixação e ordem persistem, cada uma em sua camada.
- Defina um PIN pelo cadeado e reabra o app: a tela de bloqueio aparece antes do conteúdo. O PIN vive no Keychain/Keystore, nunca em `SharedPreferences`.
- Para ver a migração, rode antes uma versão com `version: 1` e sem a coluna `pinned`, crie notas e então atualize para este código: `onUpgrade` adiciona a coluna e as notas antigas continuam aparecendo.
- O `NotesRepository` é a única classe que conhece o SQL; trocar `sqflite` por Drift afetaria só esse arquivo.

---

## 12. Erros comuns

| Erro | Consequência | Correção |
|---|---|---|
| Token em SharedPreferences | Texto plano acessível em backup/root | `flutter_secure_storage` |
| Esquecer o `await` em `Hive.openBox`/`openDatabase` | Acesso a banco não inicializado | Inicializar antes de `runApp` |
| Reaproveitar `typeId`/`HiveField` | Corrupção de dados | Nunca reutilizar números |
| Migração editada após publicada | Usuários em versões antigas quebram | Apenas adicionar passos novos |
| Esquecer `schemaVersion++` | Esquema novo não aplicado | Incrementar e testar migração |
| `PRAGMA foreign_keys` desligado | `ON DELETE CASCADE` não funciona | Ligar em `beforeOpen`/`onConfigure` |
| Escrita linha a linha sem transação | Lentidão extrema | `batch`/`transaction` |
| Consulta sem índice em tabela grande | Varredura completa | `EXPLAIN QUERY PLAN` e índice |
| Guardar imagem no banco | Banco inchado, lento | Arquivo em disco + caminho no banco |
| Abrir várias instâncias do mesmo banco | Locks e streams inconsistentes | Singleton via injeção |
| `DateTime` como texto livre | Ordenação e fuso incorretos | Inteiro (epoch) ou `dateTime()` do Drift em UTC |
| Não limpar dados no logout | Vazamento entre contas | Rotina de limpeza no sign-out |

## 13. Resumo

- Escolha pelo tipo de dado: preferências em SharedPreferences, segredos em flutter_secure_storage, arquivos no disco, objetos simples em Hive CE/Isar, dados relacionais e reativos em Drift.
- Drift é a escolha padrão para app com regras de negócio e offline-first: tabelas tipadas, DAOs, `watch` e migrações verificáveis.
- Migrações são imutáveis e versionadas; teste-as com os utilitários de schema do Drift.
- Índices e transações em lote resolvem a maioria dos problemas de desempenho; meça com `EXPLAIN QUERY PLAN` e em dispositivos reais.
- Backup via `VACUUM INTO` e restauração validada (`integrity_check`, `user_version`).
- Criptografia em camadas: Keystore/Keychain para chaves, SQLCipher para o banco, AES-GCM para campos; a chave jamais fica no código.
- Dados do usuário são limpos no logout, e backups automáticos do SO são decididos de forma consciente.
- Confira as versões atuais dos pacotes no pub.dev e a saúde de manutenção de cada um antes de adotar.
