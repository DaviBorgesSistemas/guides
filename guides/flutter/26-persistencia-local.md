# Persistência Local – Guia de Referência

## Índice

- [1. Visão geral e critérios de escolha](#1-visão-geral-e-critérios-de-escolha)
  - [1.1 Tipos de dado](#11-tipos-de-dado)
  - [1.2 Comparativo das opções](#12-comparativo-das-opções)
- [2. SharedPreferences](#2-sharedpreferences)
- [3. flutter_secure_storage](#3-flutter_secure_storage)
- [4. Hive e Isar](#4-hive-e-isar)
  - [4.1 Hive](#41-hive)
  - [4.2 Isar](#42-isar)
- [5. SQLite com sqflite](#5-sqlite-com-sqflite)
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
- [11. Erros comuns](#11-erros-comuns)
- [12. Projeto TaskFlow – Etapa 06: persistência local com Drift](#12-projeto-taskflow--etapa-06-persistência-local-com-drift)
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

## 11. Erros comuns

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

---

## 12. Projeto TaskFlow – Etapa 06: persistência local com Drift

Até a etapa 05 o TaskFlow lia e escrevia tarefas direto na API (com o fake backend). Se o app abrisse sem rede, a lista ficava vazia. Nesta etapa o banco SQLite passa a ser a fonte da verdade da UI: a tela lê do Drift por `Stream` e a API apenas alimenta o banco.

**Resultado:** a lista de tarefas aparece instantaneamente a partir do banco local, e qualquer escrita (adicionar, concluir, remover) atualiza a tela sozinha, sem recarregar nada manualmente.

### Passo 1: dependências no pubspec.yaml

Acrescente os pacotes de banco e o gerador de código. As versões do Drift e do Riverpod são fixas de propósito (veja "Armadilhas da etapa", mais abaixo).

Legenda: trecho alterado de `pubspec.yaml`

```yaml
dependencies:
  flutter_riverpod: 3.0.3
  drift: 2.28.2
  path_provider: ^2.1.5
  sqlite3_flutter_libs: ^0.5.42
  path: ^1.9.1

dev_dependencies:
  drift_dev: 2.28.2
  build_runner: ^2.7.1
```

### Passo 2: a tabela

Cada coluna da classe vira uma coluna SQL. O Drift gera a classe `TaskRow` (uma linha da tabela) a partir do nome informado em `@DataClassName`.

Legenda: arquivo novo `lib/features/tasks/data/local/task_rows.dart`

```dart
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

Repare em `intEnum<Priority>()`: o enum do domínio é gravado como inteiro e volta como `Priority`, sem conversão manual. O `id` é texto porque o cliente gera o identificador, o que será importante na sincronização.

### Passo 3: o DAO

O DAO reúne as consultas da tabela. O método `watchAll` usa `watch()`, que devolve um `Stream` que reemite a lista a cada mudança na tabela.

Legenda: arquivo novo `lib/features/tasks/data/local/tasks_dao.dart`

```dart
@DriftAccessor(tables: [TaskRows])
class TasksDao extends DatabaseAccessor<AppDatabase> with _$TasksDaoMixin {
  TasksDao(super.db);

  Stream<List<TaskRow>> watchAll() {
    return (select(taskRows)
          ..orderBy([(t) => OrderingTerm.asc(t.updatedAt)]))
        .watch();
  }

  Future<void> upsert(TaskRow row) =>
      into(taskRows).insertOnConflictUpdate(row);

  Future<void> upsertAll(List<TaskRow> rows) => batch(
        (b) => b.insertAllOnConflictUpdate(taskRows, rows),
      );

  Future<void> deleteById(String id) =>
      (delete(taskRows)..where((t) => t.id.equals(id))).go();
}
```

O `upsert` (inserir ou atualizar) evita ter que saber se a tarefa já existe, e o `upsertAll` grava a lista vinda da API em uma única operação em lote.

### Passo 4: o banco e a abertura do arquivo

Legenda: arquivo novo `lib/features/tasks/data/local/app_database.dart`

```dart
part 'app_database.g.dart';

@DriftDatabase(tables: [TaskRows], daos: [TasksDao])
class AppDatabase extends _$AppDatabase {
  AppDatabase(super.executor);

  @override
  int get schemaVersion => 1;
}

QueryExecutor openAppDatabase() {
  return LazyDatabase(() async {
    final dir = await getApplicationDocumentsDirectory();
    return NativeDatabase.createInBackground(
      File(p.join(dir.path, 'taskflow.sqlite')),
    );
  });
}
```

O `AppDatabase` recebe o executor pelo construtor. No app usamos `openAppDatabase()` (arquivo no diretório de documentos, aberto em um isolate em segundo plano); nos testes, `NativeDatabase.memory()`. Os imports completos estão no Apêndice A, em `lib/features/tasks/data/local/app_database.dart`.

### Passo 5: rodar o gerador

As classes `_$AppDatabase`, `_$TasksDaoMixin` e `TaskRow` não existem até o gerador rodar. Na raiz do projeto:

```bash
flutter pub get
flutter pub run build_runner build
```

Se o seu Dart for compatível com as versões fixadas, `dart run build_runner build` faz o mesmo. Serão criados `app_database.g.dart` e `tasks_dao.g.dart`. Durante o desenvolvimento, `build_runner watch` regenera a cada salvamento.

### Passo 6: o repositório passa a ler do banco

O contrato do repositório muda: em vez de `Future<Result<List<Task>>> list()`, a UI recebe um `Stream`, e a sincronização com o servidor vira um método à parte.

Legenda: trecho alterado de `lib/features/tasks/data/task_repository.dart`

```dart
abstract interface class TaskRepository {
  Stream<List<Task>> watchAll();
  Future<Result<void>> refresh();

  Future<void> add(Task task);
  Future<void> update(Task task);
  Future<void> remove(String id);
}
```

A implementação `LocalFirstTaskRepository` substitui o antigo `RemoteTaskRepository`. Trecho essencial:

Legenda: trecho de `lib/features/tasks/data/local_first_task_repository.dart`

```dart
@override
Stream<List<Task>> watchAll() =>
    _dao.watchAll().map((rows) => [for (final r in rows) r.toDomain()]);

@override
Future<Result<void>> refresh() async {
  try {
    final dtos = await _api.fetchAll();
    await _dao.upsertAll([for (final d in dtos) d.toDomain().toRow()]);
    return const Success(null);
  } on DioException catch (e) {
    final status = e.response?.statusCode;
    return Failure(status == null ? 'Sem conexão' : 'Erro $status na API');
  }
}

// Escrita: banco primeiro (a UI atualiza na hora) e depois a API.
@override
Future<void> add(Task task) async {
  await _dao.upsert(task.toRow());
  await _tryRemote(() => _api.create(TaskDto.fromDomain(task)));
}
```

Escrevemos primeiro no banco, então a UI reage na hora; depois tentamos a API. Se a rede falhar, a mudança fica só local e o erro é ignorado por enquanto: resolver isso é o tema da próxima etapa. As extensões `toDomain()` e `toRow()` e os métodos `update`/`remove` (mesmo padrão) estão no Apêndice A, em `lib/features/tasks/data/local_first_task_repository.dart`.

Em `repository_providers.dart`, registre o banco e injete o DAO:

Legenda: trecho alterado de `lib/features/tasks/data/repository_providers.dart`

```dart
final databaseProvider = Provider<AppDatabase>((ref) {
  final db = AppDatabase(openAppDatabase());
  ref.onDispose(db.close);
  return db;
});

final taskRepositoryProvider = Provider<TaskRepository>(
  (ref) => LocalFirstTaskRepository(
    ref.watch(databaseProvider).tasksDao,
    TaskApi(ref.watch(dioProvider)),
  ),
);
```

### Passo 7: o notifier vira StreamNotifier

O `TasksNotifier` deixa de manter a lista na mão e de atualizar o estado após cada chamada. Ele apenas expõe o `Stream` do banco.

Legenda: trecho alterado de `lib/features/tasks/presentation/tasks_providers.dart`

```dart
class TasksNotifier extends StreamNotifier<List<Task>> {
  TaskRepository get _repo => ref.read(taskRepositoryProvider);

  @override
  Stream<List<Task>> build() {
    // Em segundo plano, traz as novidades do servidor para o banco.
    unawaited(_repo.refresh());
    return _repo.watchAll();
  }

  Future<void> add(Task task) => _repo.add(task);

  Future<void> toggle(String id, bool done) async {
    final task = (await future).firstWhere((t) => t.id == id);
    await _repo.update(task.copyWith(done: done, updatedAt: DateTime.now()));
  }

  Future<void> remove(String id) => _repo.remove(id);
}

final tasksProvider =
    StreamNotifierProvider<TasksNotifier, List<Task>>(TasksNotifier.new);
```

Compare com a etapa 05: sumiu o método `_apply` e sumiu o estado atualizado manualmente. Como o estado é o `Stream` do banco, `refresh()` grava no banco, o banco emite, e a tela se atualiza. As telas continuam consumindo `tasksProvider` como um `AsyncValue`.

### Passo 8: testar

Os testes ganham um SQLite em memória. O repositório é testado com `AppDatabase(NativeDatabase.memory())`, e os testes de notifier e de widget usam um `testOverrides()` que sobrescreve `dioProvider` e `databaseProvider` (código completo no Apêndice B, em `test/support/fake_backend.dart`).

Legenda: trecho de `test/features/tasks/task_repository_test.dart`

```dart
late AppDatabase db;
setUp(() => db = AppDatabase(NativeDatabase.memory()));
tearDown(() => db.close());

test('refresh traz o servidor para o banco', () async {
  final r = repo(seed: [task]);
  expect(await r.refresh(), isA<Success<void>>());
  expect(await r.watchAll().first, [task]);
});
```

Rode com `flutter test`.

### Armadilhas da etapa

- **Versões fixadas.** O `pubspec.yaml` fixa `flutter_riverpod` em 3.0.3 e `drift`/`drift_dev` em 2.28.2 (sem `^`). Versões mais novas conflitavam entre si e com o SDK Dart 3.9 usado no livro. Se você usa outro SDK, tente relaxar as versões e deixe o `pub get` decidir.
- **drift_flutter não foi usado.** Para manter a abertura do banco explícita, usamos `sqlite3_flutter_libs` + `path_provider` + `NativeDatabase.createInBackground`. Qualquer um dos caminhos é válido.
- **Comando do gerador.** Use `flutter pub run build_runner build`; `dart run build_runner build` só funciona se o Dart do PATH for compatível com as dependências.
- **sqlite3 nos testes.** No Windows, testes com Drift precisam da `sqlite3.dll` no PATH; no Linux e no macOS isso não é necessário.
- **Arquivos `.g.dart` vão para o git.** Versionar `app_database.g.dart` e `tasks_dao.g.dart` evita que quem clona o repositório (e a CI) precise rodar o gerador antes de compilar.

### O que aprendemos

- Tabela, DAO e banco do Drift são declarados em Dart, e o `build_runner` gera o código tipado.
- `watch()` transforma o banco em um `Stream`: a UI reage a qualquer escrita sem recarregar manualmente.
- No padrão local-first, o repositório lê só do banco; a API apenas o alimenta via `refresh()`.
- Trocar `AsyncNotifier` por `StreamNotifier` simplificou o estado: sai o código que sincronizava a lista na mão.
- Injetar o executor no `AppDatabase` permite usar SQLite em memória nos testes.

### Próxima etapa

Na etapa 07 resolvemos as escritas que falham sem rede, com Offline-first, outbox e sync.

---

## 13. Resumo

- Escolha pelo tipo de dado: preferências em SharedPreferences, segredos em flutter_secure_storage, arquivos no disco, objetos simples em Hive CE/Isar, dados relacionais e reativos em Drift.
- Drift é a escolha padrão para app com regras de negócio e offline-first: tabelas tipadas, DAOs, `watch` e migrações verificáveis.
- Migrações são imutáveis e versionadas; teste-as com os utilitários de schema do Drift.
- Índices e transações em lote resolvem a maioria dos problemas de desempenho; meça com `EXPLAIN QUERY PLAN` e em dispositivos reais.
- Backup via `VACUUM INTO` e restauração validada (`integrity_check`, `user_version`).
- Criptografia em camadas: Keystore/Keychain para chaves, SQLCipher para o banco, AES-GCM para campos; a chave jamais fica no código.
- Dados do usuário são limpos no logout, e backups automáticos do SO são decididos de forma consciente.
- Confira as versões atuais dos pacotes no pub.dev e a saúde de manutenção de cada um antes de adotar.
