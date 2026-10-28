# Offline-First e Sincronização – Guia de Referência

## Índice

- [1. Por que offline-first](#1-por-que-offline-first)
- [2. Arquitetura: fonte única da verdade local](#2-arquitetura-fonte-única-da-verdade-local)
  - [Mini-projeto: Repositório que lê do cache e atualiza do remoto](#mini-projeto-repositório-que-lê-do-cache-e-atualiza-do-remoto)
- [3. Modelagem local para sincronização](#3-modelagem-local-para-sincronização)
- [4. Outbox: fila de operações pendentes](#4-outbox-fila-de-operações-pendentes)
  - [Mini-projeto: Outbox em memória com servidor instável](#mini-projeto-outbox-em-memória-com-servidor-instável)
- [5. Detecção de conectividade](#5-detecção-de-conectividade)
  - [Mini-projeto: Banner de conectividade com debounce](#mini-projeto-banner-de-conectividade-com-debounce)
- [6. Retries com backoff exponencial](#6-retries-com-backoff-exponencial)
- [7. Sync incremental: pull com cursor](#7-sync-incremental-pull-com-cursor)
  - [Mini-projeto: Pull com cursor paginado](#mini-projeto-pull-com-cursor-paginado)
- [8. Resolução de conflitos](#8-resolução-de-conflitos)
  - [Mini-projeto: Dois dispositivos e last-write-wins](#mini-projeto-dois-dispositivos-e-last-write-wins)
- [9. CRDT: introdução prática](#9-crdt-introdução-prática)
  - [Mini-projeto: G-Counter entre duas réplicas](#mini-projeto-g-counter-entre-duas-réplicas)
- [10. CQRS e event sourcing em app móvel](#10-cqrs-e-event-sourcing-em-app-móvel)
- [11. Orquestração e background sync](#11-orquestração-e-background-sync)
- [12. Testes](#12-testes)
- [13. Projeto: Notas offline-first multi-arquivo](#13-projeto-notas-offline-first-multi-arquivo)
- [14. Checklist](#14-checklist)

---

## 1. Por que offline-first

Offline-first significa que o app **funciona integralmente sem rede** e trata a conexão como um detalhe de otimização, não como pré-requisito. A rede é lenta, intermitente e cara em campo (elevador, metrô, área rural); um app que depende dela para renderizar parece quebrado com frequência.

O capítulo de Optimistic UI cobre a atualização imediata da interface e o optimistic locking no servidor. Aqui o foco é o que acontece **depois**: persistir a intenção do usuário, entregar com garantia, reconciliar divergências e baixar mudanças dos outros dispositivos.

| Abordagem | Leitura | Escrita | Sem rede |
|---|---|---|---|
| Online-only | Sempre da API | Direto na API | Tela de erro |
| Cache-aside | API, com cache de fallback | Direto na API | Lê cache, não escreve |
| **Offline-first** | **Sempre do banco local** | **Local + outbox** | **Tudo funciona** |

Quando usar: apps de campo, checklists, vendas, saúde, notas, qualquer app em que perder uma digitação é inaceitável. Quando evitar: dados que exigem consistência forte e instantânea (saldo bancário, estoque disputado, pagamentos) — nesses casos o servidor deve decidir e o app apenas exibe estado pendente.

---

## 2. Arquitetura: fonte única da verdade local

Regra central: **a UI lê somente do banco local**. A rede nunca alimenta a UI diretamente; ela alimenta o banco, e o banco notifica a UI via stream.

```text
 UI  <---- stream ---- Repository ---- lê/escreve ----> Banco local (SQLite/Drift)
                           |                                  ^
                           | enfileira                        | aplica
                           v                                  |
                        Outbox  ---- SyncEngine ---- push/pull ---- API
```

Consequências:

- Escrever = gravar no banco local + registrar na outbox, **na mesma transação**.
- Ler = `Stream` do banco; qualquer mudança (local ou vinda do sync) atualiza a UI.
- O `SyncEngine` é o único componente que fala com a rede para dados de domínio.

Interface do repositório (independente de pacote de banco):

```dart
abstract interface class TaskRepository {
  Stream<List<Task>> watchAll();
  Future<void> create(String title);
  Future<void> toggle(String id);
  Future<void> remove(String id);
}
```

Implementação conceitual, usando um DAO local e a outbox:

```dart
import 'package:uuid/uuid.dart';

class TaskRepositoryImpl implements TaskRepository {
  TaskRepositoryImpl(this._db, this._sync);

  final AppDatabase _db;
  final SyncEngine _sync;
  final _uuid = const Uuid();

  @override
  Stream<List<Task>> watchAll() => _db.taskDao.watchAllVisible();

  @override
  Future<void> create(String title) async {
    final id = _uuid.v4(); // ID gerado no cliente
    final now = DateTime.now().toUtc();
    await _db.transaction(() async {
      await _db.taskDao.upsert(Task(
        id: id,
        title: title,
        done: false,
        updatedAt: now,
        version: 0,
        dirty: true,
      ));
      await _db.outboxDao.enqueue(
        entity: 'task',
        entityId: id,
        op: OutboxOp.create,
        payload: {'id': id, 'title': title, 'done': false},
      );
    });
    _sync.requestSync(); // não bloqueia
  }

  // toggle e remove (omitidos) seguem o mesmo padrão: mutação local + outbox
  // na mesma transação; remove faz soft delete (tombstone).
}
```

Pontos importantes:

- **IDs gerados no cliente** (UUID v4 ou v7). Sem isso, não há como relacionar entidades criadas offline entre si.
- **Soft delete**: apagar de verdade impede propagar a exclusão aos outros dispositivos.
- `requestSync()` apenas agenda; o usuário nunca espera a rede.

### Mini-projeto: Repositório que lê do cache e atualiza do remoto

**Objetivo:** ver a regra "a UI lê do local; a rede só alimenta o local" funcionando. A lista aparece instantaneamente a partir do cache, o refresh remoto roda em seguida e, se falhar, a tela continua com o que já tinha.

**Dependências:** nenhuma além do Flutter (a API é um fake em memória).

```dart
import 'dart:async';
import 'package:flutter/material.dart';

class FakeApi {
  int _calls = 0;

  Future<List<String>> fetch() async {
    await Future.delayed(const Duration(seconds: 1)); // latência simulada
    if (++_calls % 3 == 0) throw Exception('falha simulada (chamada $_calls)');
    return [for (var i = 1; i <= _calls + 2; i++) 'Item remoto $i'];
  }
}

class Repo {
  Repo(this._api);
  final FakeApi _api;
  final _ctrl = StreamController<List<String>>.broadcast();
  List<String> current = ['Item em cache (offline)'];

  Stream<List<String>> watch() => _ctrl.stream;

  /// Remoto -> local -> stream. A UI nunca recebe o dado direto da rede.
  Future<void> refresh() async {
    final data = await _api.fetch();
    current = data;
    _ctrl.add(data);
  }
}

void main() => runApp(const MaterialApp(home: ListPage()));

class ListPage extends StatefulWidget {
  const ListPage({super.key});
  @override
  State<ListPage> createState() => _ListPageState();
}

class _ListPageState extends State<ListPage> {
  final repo = Repo(FakeApi());
  bool _loading = false;

  @override
  void initState() {
    super.initState();
    _refresh(); // stale-while-revalidate: mostra o cache e atualiza em seguida
  }

  Future<void> _refresh() async {
    setState(() => _loading = true);
    try {
      await repo.refresh();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('Mantendo cache: $e')));
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Repositório local-first')),
      body: Column(children: [
        if (_loading) const LinearProgressIndicator(),
        Expanded(
          child: StreamBuilder<List<String>>(
            stream: repo.watch(),
            initialData: repo.current,
            builder: (_, snap) => RefreshIndicator(
              onRefresh: _refresh,
              child: ListView(
                children: [for (final t in snap.data!) ListTile(title: Text(t))],
              ),
            ),
          ),
        ),
      ]),
    );
  }
}
```

**Como rodar:** crie um projeto (`flutter create mini_repo`), substitua `lib/main.dart` pelo código acima e execute `flutter run`.

**O que observar:**

- A tela abre já com "Item em cache (offline)"; um segundo depois a lista é trocada pela versão remota, sem spinner bloqueando a UI.
- Puxe para atualizar: a lista cresce a cada chamada. Na terceira chamada o fake falha, aparece o `SnackBar` e a lista **permanece intacta**.
- Em nenhum ponto o `StreamBuilder` lê da API; só o repositório fala com ela.

---

## 3. Modelagem local para sincronização

Toda tabela sincronizável precisa de metadados além dos campos de negócio.

| Coluna | Tipo | Função |
|---|---|---|
| `id` | TEXT (UUID) | Identidade estável, gerada no cliente |
| `updated_at` | INTEGER (epoch ms UTC) | Última modificação conhecida |
| `version` | INTEGER | Versão do servidor (optimistic locking) |
| `deleted_at` | INTEGER NULL | Tombstone de exclusão |
| `dirty` | BOOLEAN | Existe alteração local não confirmada |
| `server_id` | TEXT NULL | Só se o servidor impuser outro ID |

## 4. Outbox: fila de operações pendentes

A outbox é uma tabela que guarda **intenções** ("criar tarefa X", "marcar Y como concluída") na ordem em que ocorreram. Ela garante que nada se perde se o app for encerrado, o processo morto ou a rede cair no meio do envio.

Propriedades obrigatórias:

1. **Durável**: gravada na mesma transação da mudança local.
2. **Ordenada**: operações da mesma entidade são enviadas em ordem (`seq`).
3. **Idempotente**: cada entrada tem `idempotencyKey`; reenviar não duplica efeito.
4. **Observável**: dá para contar pendentes e exibir falhas.

DAO da outbox:

```dart
enum OutboxOp { create, update, delete }

class OutboxDao {
  OutboxDao(this._db);
  final AppDatabase _db;

  Future<void> enqueue({
    required String entity,
    required String entityId,
    required OutboxOp op,
    required Map<String, dynamic> payload,
  }) async {
    // Coalescing: update sobre create ainda não enviado vira um único create.
    final pending = await (_db.select(_db.outboxEntries)
          ..where((e) =>
              e.entityId.equals(entityId) & e.status.equals('pending'))
          ..orderBy([(e) => OrderingTerm.desc(e.seq)]))
        .get();

    if (pending.isNotEmpty && op == OutboxOp.update) {
      final last = pending.first;
      if (last.op != 'delete') {
        final merged = {
          ...jsonDecode(last.payload) as Map<String, dynamic>,
          ...payload,
        };
        await (_db.update(_db.outboxEntries)
              ..where((e) => e.seq.equals(last.seq)))
            .write(OutboxEntriesCompanion(payload: Value(jsonEncode(merged))));
        return;
      }
    }

    await _db.into(_db.outboxEntries).insert(OutboxEntriesCompanion.insert(
          entity: entity,
          entityId: entityId,
          op: op.name,
          payload: jsonEncode(payload),
          idempotencyKey: const Uuid().v4(),
        ));
  }

  Future<List<OutboxEntry>> nextBatch({int limit = 20}) {
    final now = DateTime.now().millisecondsSinceEpoch;
    return (_db.select(_db.outboxEntries)
          ..where((e) =>
              e.status.equals('pending') & e.nextAttemptAt.isSmallerOrEqualValue(now))
          ..orderBy([(e) => OrderingTerm.asc(e.seq)])
          ..limit(limit))
        .get();
  }

  Future<void> remove(int seq) =>
      (_db.delete(_db.outboxEntries)..where((e) => e.seq.equals(seq))).go();

  Stream<int> watchPendingCount() {
    final count = _db.outboxEntries.seq.count();
    final q = _db.selectOnly(_db.outboxEntries)
      ..addColumns([count])
      ..where(_db.outboxEntries.status.isIn(['pending', 'sending', 'failed']));
    return q.map((r) => r.read(count) ?? 0).watchSingle();
  }
}
```

Coalescing reduz tráfego (dez toggles viram um) mas **só é seguro** em entradas ainda não enviadas. Create seguido de delete antes de qualquer envio pode ser descartado inteiro.

### 4.1 Processando a outbox

```dart
class OutboxProcessor {
  OutboxProcessor(this._db, this._api);

  final AppDatabase _db;
  final SyncApi _api;

  /// Retorna true se esvaziou a fila; false se parou por erro transitório.
  Future<bool> drain() async {
    while (true) {
      final batch = await _db.outboxDao.nextBatch();
      if (batch.isEmpty) return true;

      for (final e in batch) {
        final outcome = await _send(e);
        switch (outcome) {
          case SendOutcome.ok:
            await _db.outboxDao.remove(e.seq);
          case SendOutcome.retry:
            await _scheduleRetry(e);
            return false; // preserva a ordem: não pula entradas
          case SendOutcome.conflict:
            // tratado em _send; entrada removida ou marcada
            break;
          case SendOutcome.fatal:
            await _markDead(e);
        }
      }
    }
  }

  Future<SendOutcome> _send(OutboxEntry e) async {
    try {
      final res = await _api.push(
        entity: e.entity,
        op: e.op,
        payload: jsonDecode(e.payload) as Map<String, dynamic>,
        idempotencyKey: e.idempotencyKey,
      );
      await _db.taskDao.applyServerAck(e.entityId, res); // version, dirty=false
      return SendOutcome.ok;
    } on ApiException catch (ex) {
      if (ex.status == 409) {
        await _handleConflict(e, ex);
        return SendOutcome.conflict;
      }
      if (ex.status >= 500 || ex.status == 429 || ex.isNetwork) {
        return SendOutcome.retry;
      }
      return SendOutcome.fatal; // 400, 403, 404, 422: reenviar não resolve
    }
  }

  Future<void> _scheduleRetry(OutboxEntry e) async {
    final attempts = e.attempts + 1;
    final delay = Backoff.delayFor(attempts);
    await (_db.update(_db.outboxEntries)..where((t) => t.seq.equals(e.seq)))
        .write(OutboxEntriesCompanion(
      attempts: Value(attempts),
      nextAttemptAt: Value(
          DateTime.now().add(delay).millisecondsSinceEpoch),
    ));
  }

  Future<void> _markDead(OutboxEntry e) =>
      (_db.update(_db.outboxEntries)..where((t) => t.seq.equals(e.seq)))
          .write(const OutboxEntriesCompanion(status: Value('dead')));

  Future<void> _handleConflict(OutboxEntry e, ApiException ex) async {
    // ver seção 8
  }
}

enum SendOutcome { ok, retry, conflict, fatal }
```

Classificação de erros (decide se reenviar adianta):

| Resposta | Ação | Motivo |
|---|---|---|
| 2xx | Remove da outbox, aplica ack | Sucesso |
| Timeout, sem rede, 502/503/504 | Retry com backoff | Transitório |
| 429 | Retry respeitando `Retry-After` | Limite de taxa |
| 409 / 412 | Resolver conflito | Versão divergente |
| 400 / 422 | Marcar como `dead`, avisar usuário | Payload inválido não melhora |
| 401 | Renovar token e tentar de novo | Sessão expirada |
| 403 / 404 | `dead` ou descartar com log | Permissão/entidade inexistente |

Entradas `dead` não devem sumir em silêncio: exponha uma tela "itens não sincronizados" com opção de reenviar ou descartar.

### Mini-projeto: Outbox em memória com servidor instável

**Objetivo:** sentir na prática a outbox, o backoff e a idempotência. Você adiciona itens com o "servidor" offline, vê a fila crescer e, ao religar, ela drena em ordem sem duplicar nada, mesmo quando o ack se perde.

**Dependências:** nenhuma além do Flutter. A fila vive em memória; trocar `List<Entry>` por uma tabela é o passo seguinte, como no DAO acima.

```dart
import 'dart:math';
import 'package:flutter/material.dart';

class FakeServer {
  bool online = true;
  final applied = <String, String>{}; // idempotencyKey -> título

  Future<void> push(String key, String title) async {
    await Future.delayed(const Duration(milliseconds: 400));
    if (!online) throw Exception('sem rede');
    applied.putIfAbsent(key, () => title); // idempotente: mesma chave não duplica
    if (Random().nextDouble() < 0.3) throw Exception('ack perdido');
  }
}

class Entry {
  Entry(this.key, this.title);
  final String key;
  final String title;
  int attempts = 0;
}

class Model extends ChangeNotifier {
  final server = FakeServer();
  final outbox = <Entry>[];
  int local = 0, _seq = 0;
  bool _draining = false;

  void setOnline(bool v) {
    server.online = v;
    notifyListeners();
  }

  void add() {
    local++;
    outbox.add(Entry('key-${_seq++}', 'Tarefa $_seq'));
    notifyListeners();
    drain();
  }

  Future<void> drain() async {
    if (_draining) return;
    _draining = true;
    while (outbox.isNotEmpty) {
      final e = outbox.first; // ordem preservada: não pula entradas
      try {
        await server.push(e.key, e.title);
        outbox.removeAt(0);
      } catch (_) {
        e.attempts++;
        final ceiling = 500 * (1 << min(e.attempts, 4)); // teto de 8 s
        await Future.delayed(Duration(milliseconds: Random().nextInt(ceiling) + 1));
      }
      notifyListeners();
    }
    _draining = false;
  }
}

void main() => runApp(const MaterialApp(home: Page()));

class Page extends StatefulWidget {
  const Page({super.key});
  @override
  State<Page> createState() => _PageState();
}

class _PageState extends State<Page> {
  final m = Model();

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: m,
        builder: (_, __) => Scaffold(
          appBar: AppBar(title: const Text('Outbox')),
          floatingActionButton:
              FloatingActionButton(onPressed: m.add, child: const Icon(Icons.add)),
          body: Column(children: [
            SwitchListTile(
              title: const Text('Servidor online'),
              value: m.server.online,
              onChanged: m.setOnline,
            ),
            ListTile(title: Text('Local: ${m.local}  |  Pendentes: ${m.outbox.length}  |  No servidor: ${m.server.applied.length}')),
            for (final e in m.outbox)
              ListTile(dense: true, title: Text(e.title), trailing: Text('tentativas: ${e.attempts}')),
          ]),
        ),
      );
}
```

**Como rodar:** `flutter create mini_outbox`, substitua `lib/main.dart` e rode `flutter run`.
**O que observar:**

- Desligue "Servidor online" e toque no `+` várias vezes: o contador local sobe, os pendentes acumulam e as tentativas aumentam com intervalos variáveis (backoff com jitter).
- Religue: a fila esvazia em ordem. Com 30% de "ack perdido", algumas entradas são reenviadas, mas **No servidor** sempre iguala **Local** — a chave de idempotência impede duplicatas.

---

## 5. Detecção de conectividade

`connectivity_plus` informa o **tipo de interface** (wifi, móvel, nenhuma), **não** se há internet de verdade — um Wi-Fi de hotel com portal cativo aparece como conectado. Use-o como gatilho barato e confirme com a própria requisição de sync.

```dart
import 'dart:async';
import 'package:connectivity_plus/connectivity_plus.dart';

class ConnectivityService {
  ConnectivityService(this._connectivity);
  final Connectivity _connectivity;

  /// Emite true quando há alguma interface de rede, false caso contrário.
  Stream<bool> get onlineChanges => _connectivity.onConnectivityChanged
      .map((results) => !results.contains(ConnectivityResult.none))
      .distinct();

  Future<bool> get isOnline async {
    final r = await _connectivity.checkConnectivity();
    return !r.contains(ConnectivityResult.none);
  }
}
```

A partir da versão 6, `connectivity_plus` retorna uma **lista** de resultados; confira a versão atual no pub.dev.

Para validar alcance real, faça um probe leve (`GET /health` com timeout curto) contra o seu próprio backend, não contra `google.com`.

Regras práticas:

- Dispare sync ao **voltar a ficar online**, ao **abrir o app** (resume) e **após cada escrita local**.
- Não bloqueie escritas por `isOnline == false`; a outbox existe para isso.
- Debounce de 1–2 s nas mudanças de conectividade: a rede oscila ao trocar de Wi-Fi para 4G.
- Respeite preferências: opção "sincronizar apenas no Wi-Fi" para grandes uploads.

### Mini-projeto: Banner de conectividade com debounce

**Objetivo:** exibir um banner "sem conexão" que aparece e some com animação, usando o stream do `connectivity_plus` com debounce e registrando o momento do "sync" ao voltar online.

**Dependências:** `connectivity_plus` (v6 ou superior, que emite `List<ConnectivityResult>`): `flutter pub add connectivity_plus`.

```dart
import 'dart:async';
import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Home()));

class Home extends StatefulWidget {
  const Home({super.key});
  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  final _connectivity = Connectivity();
  StreamSubscription<List<ConnectivityResult>>? _sub;
  Timer? _debounce;
  bool _online = true;
  String _lastSync = 'nunca';

  @override
  void initState() {
    super.initState();
    _connectivity.checkConnectivity().then(_onChange);
    _sub = _connectivity.onConnectivityChanged.listen(_onChange);
  }

  void _onChange(List<ConnectivityResult> results) {
    final online = !results.contains(ConnectivityResult.none);
    _debounce?.cancel(); // a rede oscila ao trocar de Wi-Fi para 4G
    _debounce = Timer(const Duration(seconds: 1), () {
      if (!mounted) return;
      setState(() {
        _online = online;
        if (online) _lastSync = TimeOfDay.now().format(context); // aqui entraria requestSync()
      });
    });
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _sub?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Conectividade')),
      body: Column(children: [
        AnimatedSize(
          duration: const Duration(milliseconds: 250),
          child: _online
              ? const SizedBox(width: double.infinity)
              : Container(
                  width: double.infinity,
                  color: Colors.orange.shade800,
                  padding: const EdgeInsets.all(10),
                  child: const Text(
                    'Sem conexão — alterações ficam na fila',
                    style: TextStyle(color: Colors.white),
                  ),
                ),
        ),
        Expanded(child: Center(child: Text('Último sync: $_lastSync'))),
      ]),
    );
  }
}
```

**Como rodar:** `flutter create mini_conn`, adicione a dependência, substitua `lib/main.dart` e rode em um emulador ou aparelho (`flutter run`).

**O que observar:**

- Ative o modo avião: após cerca de 1 s o banner desliza para baixo. Desative: o banner some e "Último sync" é atualizado.
- Alterne rapidamente Wi-Fi e dados móveis: o debounce evita que o banner pisque.
- Lembre que o banner indica apenas ausência de **interface**; um portal cativo ainda mostraria "online" — por isso o sync real deve confirmar com a própria requisição.

---

## 6. Retries com backoff exponencial

Reenviar imediatamente após falha amplifica o problema (retry storm) quando o servidor está degradado. Use backoff exponencial com **jitter** para dispersar clientes.

```dart
import 'dart:math';

abstract final class Backoff {
  static final _rng = Random();

  /// Full jitter: sorteia entre 0 e min(cap, base * 2^attempt).
  static Duration delayFor(
    int attempt, {
    Duration base = const Duration(seconds: 2),
    Duration cap = const Duration(minutes: 5),
  }) {
    final exp = base.inMilliseconds * pow(2, attempt.clamp(0, 10)).toInt();
    final ceiling = min(exp, cap.inMilliseconds);
    return Duration(milliseconds: _rng.nextInt(ceiling + 1));
  }
}
```

| Parâmetro | Valor típico | Observação |
|---|---|---|
| Base | 1–2 s | Primeira espera |
| Teto | 2–5 min | Evita esperas absurdas |
| Tentativas | 5–8 por ciclo | Depois, aguardar gatilho externo |
| Jitter | Full ou equal | Nunca omitir em apps com muitos usuários |

Respeite `Retry-After` do servidor quando existir: ele vence o cálculo local. Reinicie o contador de tentativas quando a conectividade voltar.

---

## 7. Sync incremental: pull com cursor

Baixar tudo a cada sync não escala. O padrão é pedir apenas o que mudou desde o último ponto conhecido.

| Estratégia | Como funciona | Prós | Contras |
|---|---|---|---|
| `updated_at > ?` | Cliente envia o maior timestamp visto | Simples | Relógios e transações concorrentes perdem linhas |
| **Cursor opaco** | Servidor devolve `nextCursor` | Robusto, paginável | Exige suporte no backend |
| Número de sequência (`change_seq`) | Contador monotônico por tabela/tenant | Sem ambiguidade | Coluna e índice extras |
| Full diff por hash/etag | Compara listas | Útil para dados pequenos | Caro |

Cursor baseado em `updated_at` tem uma falha clássica: duas linhas com o mesmo `updated_at` podem ficar divididas entre páginas, ou uma transação longa pode commitar com timestamp anterior ao cursor. Mitigue usando cursor composto `(updated_at, id)` ou, melhor, uma sequência gerada pelo banco.

```dart
class PullResult {
  PullResult({required this.changes, required this.nextCursor, required this.hasMore});

  final List<RemoteTask> changes; // inclui tombstones (deleted: true)
  final String nextCursor;
  final bool hasMore;
}

class PullService {
  PullService(this._db, this._api);
  final AppDatabase _db;
  final SyncApi _api;

  static const _cursorKey = 'tasks.cursor';

  Future<void> pull() async {
    var cursor = await _db.syncStateDao.get(_cursorKey);
    while (true) {
      final page = await _api.pullTasks(cursor: cursor, limit: 200);

      await _db.transaction(() async {
        for (final remote in page.changes) {
          await _apply(remote);
        }
        // Cursor só avança na MESMA transação que aplica as mudanças.
        await _db.syncStateDao.set(_cursorKey, page.nextCursor);
      });

      cursor = page.nextCursor;
      if (!page.hasMore) break;
    }
  }

  Future<void> _apply(RemoteTask remote) async {
    final local = await _db.taskDao.byId(remote.id);

    if (local == null) {
      if (!remote.deleted) await _db.taskDao.insertFromRemote(remote);
      return;
    }

    if (local.dirty) {
      // Há alteração local pendente: delega à política de conflito (seção 8).
      await _db.conflictResolver.resolve(local: local, remote: remote);
      return;
    }

    if (remote.version > local.version) {
      remote.deleted
          ? await _db.taskDao.markDeleted(remote.id, fromServer: true)
          : await _db.taskDao.overwriteFromRemote(remote);
    }
  }
}
```

Detalhes que evitam bugs sutis:

- Aplique cada página e o cursor **atomicamente**; se o app morrer no meio, o próximo pull reprocessa a página (aplicação precisa ser idempotente).
- Ignore mudanças com `version <= local.version` (eco das próprias escritas).
- Ordem de sync: **push antes de pull**. Assim o servidor já conhece suas alterações e o pull traz o estado reconciliado.
- Primeira sincronização (cursor nulo) pode ser um **snapshot** paginado; mostre progresso.
- Quando o servidor compacta tombstones antigos, ele deve responder `410 Gone` / `resetRequired` para cursores velhos, e o cliente refaz o snapshot completo.

### Mini-projeto: Pull com cursor paginado

**Objetivo:** reproduzir o pull incremental: o servidor expõe um log de mudanças, o cliente baixa em páginas e só avança o cursor depois de aplicar a página. Um botão simula a morte do app no meio, para provar que reprocessar a página é seguro.

**Dependências:** nenhuma além do Flutter.

```dart
import 'package:flutter/material.dart';

class Change {
  Change(this.seq, this.id, this.title);
  final int seq;
  final String id, title;
}

class Server {
  final log = <Change>[];
  int _seq = 0;

  void generate() {
    for (var i = 0; i < 5; i++) {
      log.add(Change(++_seq, 'nota-${_seq % 4}', 'versão $_seq'));
    }
  }

  (List<Change>, bool) page(int cursor, {int limit = 3}) {
    final all = log.where((c) => c.seq > cursor).toList();
    return (all.take(limit).toList(), all.length > limit);
  }
}

void main() => runApp(const MaterialApp(home: Home()));

class Home extends StatefulWidget {
  const Home({super.key});
  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  final server = Server();
  final local = <String, String>{};
  final lines = <String>[];
  int cursor = 0;

  void pull({bool crash = false}) {
    var pageNo = 0;
    while (true) {
      final (items, more) = server.page(cursor);
      pageNo++;
      for (final c in items) {
        local[c.id] = c.title; // aplicação idempotente (upsert)
      }
      lines.add('página $pageNo: seq ${items.map((c) => c.seq).toList()}');
      if (crash && pageNo == 2) {
        lines.add('CRASH antes de gravar o cursor (continua em $cursor)');
        return;
      }
      if (items.isNotEmpty) cursor = items.last.seq; // "mesma transação" da página
      if (!more) break;
    }
    lines.add('cursor = $cursor');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Pull com cursor')),
      body: ListView(padding: const EdgeInsets.all(16), children: [
        Wrap(spacing: 8, children: [
          FilledButton(onPressed: () => setState(server.generate), child: const Text('Gerar 5 mudanças')),
          FilledButton(onPressed: () => setState(pull), child: const Text('Pull')),
          FilledButton(onPressed: () => setState(() => pull(crash: true)), child: const Text('Pull com crash')),
        ]),
        const SizedBox(height: 12),
        Text('Local: $local'),
        const Divider(),
        for (final l in lines) Text(l),
      ]),
    );
  }
}
```

**Como rodar:** `flutter create mini_pull`, substitua `lib/main.dart` e rode `flutter run`.

**O que observar:**

- Gere mudanças e faça o pull: duas páginas (3 + 2 itens) e o cursor termina no último `seq`. Um segundo pull não traz nada.
- Gere de novo e use "Pull com crash": a página 2 é aplicada mas o cursor não avança. No pull seguinte ela vem de novo e o resultado local é idêntico, porque aplicar é um upsert idempotente.
- Os ids repetem (`nota-0..3`): o log contém várias versões da mesma nota e a mais recente vence.

---

## 8. Resolução de conflitos

Conflito = duas partes alteraram a mesma entidade a partir da mesma versão base, sem ver a alteração da outra. Escolha a política **por tipo de dado**, não uma global.

| Política | Como decide | Perde dados? | Quando usar |
|---|---|---|---|
| Server wins | Servidor sempre prevalece | Sim (cliente) | Dados de referência, configurações administrativas |
| Client wins | Última intenção do cliente vence | Sim (outros) | Preferências pessoais de um único dispositivo |
| **LWW** (last write wins) | Maior timestamp vence | Sim | Campos simples, baixa disputa |
| Versionamento (OCC) | Rejeita se `baseVersion` diverge; cliente resolve | Não | Documentos, cadastros |
| **Merge por campo** | Combina campos alterados de cada lado | Raramente | Entidades com muitos campos independentes |
| CRDT | Estruturas que convergem por construção | Não | Texto colaborativo, contadores, conjuntos |
| Manual | Usuário escolhe | Não | Conflitos de alto valor |

### 8.1 Last Write Wins

Compara `updated_at`. Simples e previsível, mas **depende de relógios**. Se o relógio do celular estiver adiantado, ele vence todos os conflitos para sempre. Mitigações: o servidor carimba o tempo (ignora o do cliente) ou usa relógio híbrido lógico (HLC).

```dart
Task lww(Task local, RemoteTask remote) {
  final remoteAt = remote.updatedAt;
  return local.updatedAt.isAfter(remoteAt) ? local : remote.toTask();
}
```

### 8.2 Versionamento com baseVersion

O cliente envia a versão em que baseou a edição. O servidor aplica só se ela for igual à atual; senão devolve 409 com o estado vigente.

```dart
Future<void> _handleConflict(OutboxEntry e, ApiException ex) async {
  final serverState = RemoteTask.fromJson(ex.body['current'] as Map<String, dynamic>);
  final local = await _db.taskDao.byId(e.entityId);
  if (local == null) {
    await _db.outboxDao.remove(e.seq);
    return;
  }

  final base = await _db.baseSnapshots.get(e.entityId, local.version);
  final merged = ThreeWayMerge.run(
    base: base,           // estado quando a edição começou
    mine: local,          // alteração local
    theirs: serverState,  // estado atual do servidor
  );

  if (merged.hasUnresolvable) {
    await _db.conflictDao.save(e.entityId, mine: local, theirs: serverState);
    await _db.outboxDao.remove(e.seq); // aguarda decisão do usuário
    return;
  }

  // Reenvia o resultado do merge com a nova versão base.
  await _db.transaction(() async {
    await _db.taskDao.upsert(merged.value.copyWith(version: serverState.version, dirty: true));
    await _db.outboxDao.remove(e.seq);
    await _db.outboxDao.enqueue(
      entity: 'task',
      entityId: e.entityId,
      op: OutboxOp.update,
      payload: {...merged.value.toJson(), 'baseVersion': serverState.version},
    );
  });
}
```

### 8.3 Merge de três vias por campo

Compare cada campo com o estado **base** (guardado quando a edição começou): se só um lado mudou, vence quem mudou; se ambos mudaram para valores diferentes, é conflito real e vai para decisão do usuário. Implemente como uma função pura `ThreeWayMerge.run(base, mine, theirs)` que devolve o valor mesclado e um indicador `hasUnresolvable`. Exclusão versus edição é o caso mais traiçoeiro: defina a regra explicitamente ("edição ressuscita" ou "exclusão vence") e documente.

### Mini-projeto: Dois dispositivos e last-write-wins

**Objetivo:** simular dois dispositivos editando o mesmo registro contra um servidor fake, para ver o LWW decidir o vencedor e entender como um relógio errado distorce o resultado.

**Dependências:** nenhuma além do Flutter.

```dart
import 'package:flutter/material.dart';

class Rec {
  Rec(this.title, this.at);
  final String title;
  final DateTime at;
}

class Server {
  Rec rec = Rec('Comprar leite', DateTime.utc(2000));
}

class Device {
  Device(this.name) : local = Rec('Comprar leite', DateTime.utc(2000));
  final String name;
  Rec local;
  bool dirty = false, online = true;
  Duration skew = Duration.zero; // relógio adiantado/atrasado

  void edit(String title) {
    local = Rec(title, DateTime.now().toUtc().add(skew));
    dirty = true;
  }

  void sync(Server s) {
    if (!online) return;
    if (dirty && local.at.isAfter(s.rec.at)) s.rec = local; // LWW
    dirty = false;
    local = s.rec; // quem perdeu adota o estado do servidor
  }
}

void main() => runApp(const MaterialApp(home: Home()));

class Home extends StatefulWidget {
  const Home({super.key});
  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  final server = Server();
  final devices = [Device('A'), Device('B')];
  int n = 0;

  void act(void Function() f) => setState(f);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('LWW com dois dispositivos')),
      body: ListView(padding: const EdgeInsets.all(16), children: [
        Text('Servidor: ${server.rec.title}', style: Theme.of(context).textTheme.titleMedium),
        for (final d in devices)
          Card(
            child: Column(children: [
              ListTile(title: Text('${d.name}: ${d.local.title}${d.dirty ? '  (pendente)' : ''}')),
              SwitchListTile(
                title: const Text('Online'),
                value: d.online,
                onChanged: (v) => act(() {
                  d.online = v;
                  d.sync(server);
                }),
              ),
              SwitchListTile(
                title: const Text('Relógio adiantado 10 min'),
                value: d.skew != Duration.zero,
                onChanged: (v) => act(() => d.skew = v ? const Duration(minutes: 10) : Duration.zero),
              ),
              TextButton(
                onPressed: () => act(() {
                  d.edit('${d.name} editou #${++n}');
                  d.sync(server);
                }),
                child: const Text('Editar'),
              ),
            ]),
          ),
        FilledButton.tonal(
          onPressed: () => act(() {
            for (final d in devices) {
              d.sync(server);
            }
          }),
          child: const Text('Sincronizar todos'),
        ),
      ]),
    );
  }
}
```

**Como rodar:** `flutter create mini_lww`, substitua `lib/main.dart` e rode `flutter run`.

**O que observar:**

- Coloque A e B offline, edite A e depois B, e religue ambos: B vence (escreveu depois). Repita editando B primeiro e depois A: agora A vence.
- Ative "Relógio adiantado" em B, edite B e **depois** A: B ainda vence, embora tenha escrito antes. É a fragilidade do LWW baseado no relógio do cliente; a correção é o servidor carimbar o tempo ou usar HLC.
- Quem perde descarta silenciosamente a própria edição, por isso LWW só serve para campos de baixa disputa.

## 9. CRDT: introdução prática

CRDT (Conflict-free Replicated Data Type) é uma estrutura cujas operações são projetadas para que **réplicas que receberam o mesmo conjunto de atualizações, em qualquer ordem, convirjam para o mesmo estado**, sem coordenação central. Exige que a função de mesclagem seja **comutativa, associativa e idempotente**.

| Tipo | Uso | Ideia |
|---|---|---|
| G-Counter | Contador só de incremento | Um slot por réplica; valor = soma; merge = máximo por slot |
| PN-Counter | Contador com decremento | Dois G-Counters (incrementos e decrementos) |
| LWW-Register | Campo simples | Valor com timestamp lógico; maior vence |
| OR-Set | Conjunto com add/remove | Cada add tem tag única; remove apaga tags observadas |
| Texto (RGA, Yjs, Automerge) | Edição colaborativa | Cada caractere tem ID ordenável |

### 9.1 Quando usar CRDT

- Use para texto colaborativo (pacotes como Yjs via FFI/bindings, Automerge), listas ordenadas, contadores, presença, tags.
- Evite para dados relacionais com invariantes (saldo não negativo, vagas limitadas): CRDT garante convergência, **não** garante regras de negócio.
- Custo: metadados crescem (tombstones, vetores); exige compactação e estratégia de garbage collection.
- Na prática, muitos apps móveis combinam: LWW por campo para a maioria, CRDT só onde há colaboração fina.

### Mini-projeto: G-Counter entre duas réplicas

**Objetivo:** ver a convergência de um CRDT sem coordenação: duas réplicas incrementam offline, trocam estado em qualquer ordem, quantas vezes quiserem, e chegam ao mesmo valor.

**Dependências:** nenhuma além do Flutter.

```dart
import 'dart:math';
import 'package:flutter/material.dart';

class GCounter {
  GCounter(this.id);
  final String id;
  final slots = <String, int>{}; // um slot por réplica

  int get value => slots.values.fold(0, (a, b) => a + b);

  void inc() => slots[id] = (slots[id] ?? 0) + 1;

  /// Máximo por slot: comutativo, associativo e idempotente.
  void merge(GCounter other) =>
      other.slots.forEach((k, v) => slots[k] = max(slots[k] ?? 0, v));
}

void main() => runApp(const MaterialApp(home: Home()));

class Home extends StatefulWidget {
  const Home({super.key});
  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  final a = GCounter('A'), b = GCounter('B');

  Widget replica(GCounter c, GCounter other) => Card(
        child: ListTile(
          title: Text('Réplica ${c.id}: ${c.value}'),
          subtitle: Text('slots: ${c.slots}'),
          trailing: Wrap(children: [
            IconButton(icon: const Icon(Icons.add), onPressed: () => setState(c.inc)),
            IconButton(
              icon: const Icon(Icons.sync),
              tooltip: 'Mesclar com ${other.id}',
              onPressed: () => setState(() => c.merge(other)),
            ),
          ]),
        ),
      );

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('G-Counter')),
        body: ListView(padding: const EdgeInsets.all(16), children: [
          replica(a, b),
          replica(b, a),
        ]),
      );
}
```

**Como rodar:** `flutter create mini_crdt`, substitua `lib/main.dart` e rode `flutter run`.

**O que observar:**

- Incremente A três vezes e B duas, sem mesclar: valores 3 e 2 (divergência temporária, sem conflito).
- Mescle em A, depois em B, em qualquer ordem: ambos chegam a 5. Mesclar de novo não altera nada (idempotência).
- Como cada réplica escreve só no próprio slot, não existe "perda" de incrementos, ao contrário do LWW sobre um número.

---

## 10. CQRS e event sourcing em app móvel

CQRS separa **comandos** (mudam estado) de **consultas** (leem). Em offline-first isso já ocorre: a UI consulta tabelas de leitura e emite comandos (`CreateTask`, `CompleteTask`) que um handler transforma em escrita local mais entrada na outbox, como no repositório da seção 2.

### 10.1 Event sourcing

Em vez de gravar o estado, grava-se a **sequência imutável de eventos**; o estado atual é uma projeção. Os eventos são a própria fila de sync: o servidor recebe eventos, não estados, e conflitos viram questão de ordenar e reaplicar eventos.

```dart
sealed class TaskEvent {
  TaskEvent(this.id, this.taskId, this.at, this.deviceId);
  final String id;        // UUID do evento (idempotência)
  final String taskId;
  final DateTime at;
  final String deviceId;
}

class TaskCreated extends TaskEvent {
  TaskCreated(super.id, super.taskId, super.at, super.deviceId, this.title);
  final String title;
}

class TaskRenamed extends TaskEvent {
  TaskRenamed(super.id, super.taskId, super.at, super.deviceId, this.title);
  final String title;
}

class TaskToggled extends TaskEvent {
  TaskToggled(super.id, super.taskId, super.at, super.deviceId, this.done);
  final bool done;
}

class TaskState {
  const TaskState({this.title = '', this.done = false, this.exists = false});
  final String title;
  final bool done;
  final bool exists;
}

TaskState project(Iterable<TaskEvent> events) {
  var s = const TaskState();
  for (final e in events) {
    s = switch (e) {
      TaskCreated(:final title) => TaskState(title: title, exists: true),
      TaskRenamed(:final title) => TaskState(title: title, done: s.done, exists: s.exists),
      TaskToggled(:final done) => TaskState(title: s.title, done: done, exists: s.exists),
    };
  }
  return s;
}
```

| Aspecto | Estado + outbox | Event sourcing |
|---|---|---|
| Complexidade | Baixa | Alta |
| Auditoria/histórico | Limitada | Completa, gratuita |
| Resolução de conflito | Por entidade | Por reordenação/replay de eventos |
| Tamanho do banco | Pequeno | Cresce; exige snapshots |
| Migração de schema | Migrar linhas | Versionar eventos (upcasting) |
| Indicado para | A maioria dos apps | Domínios com auditoria forte, desfazer/refazer, colaboração |

Boas práticas: snapshot periódico para não reprocessar milhares de eventos; eventos com `id` único para deduplicar; ordenar por relógio lógico (Lamport/HLC) e não por `DateTime.now()`; nunca editar um evento já emitido, emita um evento compensatório.

---

## 11. Orquestração e background sync

O `SyncEngine` coordena push, pull e gatilhos, garantindo **uma execução por vez**.

```dart
import 'dart:async';

enum SyncStatus { idle, syncing, offline, error }

class SyncEngine {
  SyncEngine(this._outbox, this._pull, this._connectivity) {
    _sub = _connectivity.onlineChanges.listen((online) {
      _status.add(online ? SyncStatus.idle : SyncStatus.offline);
      if (online) requestSync();
    });
  }

  final OutboxProcessor _outbox;
  final PullService _pull;
  final ConnectivityService _connectivity;
  final _status = StreamController<SyncStatus>.broadcast();
  late final StreamSubscription<bool> _sub;

  Timer? _debounce;
  bool _running = false;
  bool _again = false;

  Stream<SyncStatus> get status => _status.stream;

  void requestSync() {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 500), _run);
  }

  Future<void> _run() async {
    if (_running) {
      _again = true; // pedido chegou durante a execução: roda de novo ao fim
      return;
    }
    _running = true;
    _status.add(SyncStatus.syncing);
    try {
      do {
        _again = false;
        final drained = await _outbox.drain(); // 1) push
        if (drained) await _pull.pull();       // 2) pull
      } while (_again);
      _status.add(SyncStatus.idle);
    } catch (_) {
      _status.add(SyncStatus.error);
    } finally {
      _running = false;
    }
  }

  Future<void> dispose() async {
    _debounce?.cancel();
    await _sub.cancel();
    await _status.close();
  }
}
```

Gatilhos adicionais:

```dart
class SyncLifecycle with WidgetsBindingObserver {
  SyncLifecycle(this._engine) {
    WidgetsBinding.instance.addObserver(this);
  }
  final SyncEngine _engine;

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) _engine.requestSync();
  }
}
```

## 12. Testes

Offline-first tem muitos estados; teste a engine com fakes determinísticos, sem rede real.

Testes essenciais:

```dart
void main() {
  late AppDatabase db;
  late FakeSyncApi api;
  late OutboxProcessor processor;

  setUp(() {
    db = AppDatabase(NativeDatabase.memory());
    api = FakeSyncApi();
    processor = OutboxProcessor(db, api);
  });

  tearDown(() => db.close());

  test('escrita offline persiste na outbox na mesma transação', () async {
    final repo = TaskRepositoryImpl(db, FakeSyncEngine());
    await repo.create('Comprar leite');

    expect(await db.outboxDao.nextBatch(), hasLength(1));
    expect((await db.taskDao.watchAllVisible().first).single.dirty, isTrue);
  });

  test('erro 503 mantém a entrada e agenda retry', () async {
    api.responses.add(ApiException(status: 503));
    await TaskRepositoryImpl(db, FakeSyncEngine()).create('A');

    final drained = await processor.drain();

    expect(drained, isFalse);
    final all = await db.select(db.outboxEntries).get();
    expect(all.single.attempts, 1);
    expect(all.single.nextAttemptAt, greaterThan(0));
  });

  test('reenvio usa a mesma idempotency key', () async {
    api.responses.add(ApiException(status: 503));
    await TaskRepositoryImpl(db, FakeSyncEngine()).create('A');
    await processor.drain();
    // força elegibilidade imediata
    await db.customStatement('UPDATE outbox_entries SET next_attempt_at = 0');
    await processor.drain();

    expect(api.received.toSet(), hasLength(1));
  });

  test('422 marca como dead e não bloqueia a fila', () async {
    api.responses.add(ApiException(status: 422));
    final repo = TaskRepositoryImpl(db, FakeSyncEngine());
    await repo.create('inválida');
    await repo.create('válida');

    final drained = await processor.drain();

    expect(drained, isTrue);
    final dead = await (db.select(db.outboxEntries)
          ..where((e) => e.status.equals('dead')))
        .get();
    expect(dead, hasLength(1));
  });
}
```

Cenários que não podem faltar na matriz de testes:

| Cenário | O que validar |
|---|---|
| App morto durante envio | Entrada continua na outbox, sem duplicar no servidor |
| Duas edições offline da mesma entidade | Coalescing ou ordem preservada |
| Conflito 409 | Merge automático e caso irresolvível |
| Pull com página repetida | Aplicação idempotente |
| Cursor expirado | Snapshot completo refeito |
| Edição local vs. tombstone remoto | Regra definida aplicada |
| Troca de conta | Banco limpo, outbox isolada por usuário |
| Relógio do dispositivo errado | Decisão não depende dele |

Em testes de integração (`integration_test`), alterne conectividade com um `FakeConnectivity` injetado, não com modo avião real.

## 13. Projeto: Notas offline-first multi-arquivo

Aplicação completa que junta os conceitos do capítulo: UI lendo só do store local, escrita com outbox, push antes de pull com cursor, backoff com jitter, idempotência por chave e simulação de servidor offline e de outro dispositivo. O "banco" é um store em memória (no app real seria Drift/SQLite, como nas seções 2 a 4) e a API é um fake com latência e falhas.

**Dependências:** nenhuma além do Flutter. Crie com `flutter create notas_sync`, apague o conteúdo de `lib/` e crie a estrutura:

```text
lib/
  main.dart
  data/
    note.dart          # modelo com version/dirty/deleted
    fake_api.dart      # servidor fake: latência, offline, ack perdido
    local_store.dart   # fonte única da verdade + outbox
    sync_engine.dart   # push -> pull, backoff, uma execução por vez
  ui/
    notes_page.dart
```

`lib/data/note.dart`

```dart
class Note {
  const Note({
    required this.id,
    required this.title,
    required this.updatedAt,
    this.version = 0,
    this.dirty = false,
    this.deleted = false,
  });

  final String id, title;
  final DateTime updatedAt;
  final int version;
  final bool dirty, deleted;
}
```

`lib/data/fake_api.dart`

```dart
import 'dart:math';
import 'note.dart';

class NetworkError implements Exception {
  const NetworkError();
}

class FakeApi {
  bool online = true;
  final _db = <String, Note>{};
  final _seqOf = <String, int>{};
  final _done = <String, Note>{}; // idempotencyKey -> resultado
  int _seq = 0;

  Future<void> _net() async {
    await Future.delayed(const Duration(milliseconds: 300));
    if (!online) throw const NetworkError();
  }

  Note _put(String id, String title, bool deleted) {
    final n = Note(
      id: id,
      title: title,
      updatedAt: DateTime.now().toUtc(), // o servidor carimba o tempo
      version: (_db[id]?.version ?? 0) + 1,
      deleted: deleted,
    );
    _seqOf[id] = ++_seq;
    return _db[id] = n;
  }

  Future<Note> push(Note n, String key) async {
    await _net();
    final saved = _done[key] ?? (_done[key] = _put(n.id, n.title, n.deleted));
    if (Random().nextDouble() < 0.2) throw const NetworkError(); // ack perdido
    return saved;
  }

  Future<(List<Note>, int)> pull(int cursor) async {
    await _net();
    return ([for (final e in _db.entries) if (_seqOf[e.key]! > cursor) e.value], _seq);
  }

  /// Simula outro dispositivo criando uma nota direto no servidor.
  void remoteEdit() => _put('remoto-${_seq + 1}', 'Nota de outro dispositivo', false);
}
```

`lib/data/local_store.dart`

```dart
import 'package:flutter/foundation.dart';
import 'note.dart';

class OutboxItem {
  OutboxItem(this.key, this.note);
  final String key;
  final Note note;
}

class LocalStore extends ChangeNotifier {
  final notes = <String, Note>{};
  final outbox = <OutboxItem>[];
  int cursor = 0;

  List<Note> get visible =>
      notes.values.where((n) => !n.deleted).toList()
        ..sort((a, b) => b.updatedAt.compareTo(a.updatedAt));

  /// Escrita local + outbox "na mesma transação" (aqui, no mesmo método síncrono).
  void save(String id, String title, {bool deleted = false}) {
    final n = Note(
      id: id,
      title: title,
      updatedAt: DateTime.now().toUtc(),
      version: notes[id]?.version ?? 0,
      dirty: true,
      deleted: deleted,
    );
    notes[id] = n;
    outbox.add(OutboxItem('$id-${DateTime.now().microsecondsSinceEpoch}', n));
    notifyListeners();
  }

  void ack(OutboxItem o, Note saved) {
    outbox.remove(o);
    if (!outbox.any((x) => x.note.id == saved.id)) notes[saved.id] = saved;
    notifyListeners();
  }

  void applyPull(List<Note> remote, int newCursor) {
    for (final r in remote) {
      final local = notes[r.id];
      if (local != null && local.dirty) continue; // edição local pendente prevalece
      if (local == null || r.version > local.version) notes[r.id] = r;
    }
    cursor = newCursor; // páginas e cursor aplicados juntos
    notifyListeners();
  }
}
```

`lib/data/sync_engine.dart`

```dart
import 'dart:async';
import 'dart:math';
import 'package:flutter/foundation.dart';
import 'fake_api.dart';
import 'local_store.dart';

class SyncEngine extends ChangeNotifier {
  SyncEngine(this._store, this._api);
  final LocalStore _store;
  final FakeApi _api;

  String status = 'ocioso';
  bool _running = false, _again = false;
  int _attempts = 0;
  Timer? _retry;

  void requestSync() {
    if (_running) {
      _again = true;
      return;
    }
    _run();
  }

  Future<void> _run() async {
    _running = true;
    status = 'sincronizando...';
    notifyListeners();
    try {
      do {
        _again = false;
        while (_store.outbox.isNotEmpty) {
          final o = _store.outbox.first; // ordem preservada
          _store.ack(o, await _api.push(o.note, o.key));
        }
        final (changes, cursor) = await _api.pull(_store.cursor);
        _store.applyPull(changes, cursor);
      } while (_again);
      _attempts = 0;
      status = 'sincronizado';
    } on NetworkError {
      _attempts++;
      final ms = Random().nextInt(1000 * (1 << min(_attempts, 4))) + 1;
      status = 'sem rede, nova tentativa em $ms ms';
      _retry?.cancel();
      _retry = Timer(Duration(milliseconds: ms), requestSync);
    } finally {
      _running = false;
      notifyListeners();
    }
  }

  @override
  void dispose() {
    _retry?.cancel();
    super.dispose();
  }
}
```

`lib/ui/notes_page.dart`

```dart
import 'package:flutter/material.dart';
import '../data/fake_api.dart';
import '../data/local_store.dart';
import '../data/sync_engine.dart';

class NotesPage extends StatefulWidget {
  const NotesPage({super.key, required this.api, required this.store, required this.engine});
  final FakeApi api;
  final LocalStore store;
  final SyncEngine engine;

  @override
  State<NotesPage> createState() => _NotesPageState();
}

class _NotesPageState extends State<NotesPage> {
  Future<void> _add() async {
    final c = TextEditingController();
    final title = await showDialog<String>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Nova nota'),
        content: TextField(controller: c, autofocus: true),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, c.text), child: const Text('Salvar')),
        ],
      ),
    );
    if (title == null || title.trim().isEmpty) return;
    widget.store.save('n${DateTime.now().microsecondsSinceEpoch}', title.trim());
    widget.engine.requestSync(); // não bloqueia a UI
  }

  @override
  Widget build(BuildContext context) {
    final api = widget.api, store = widget.store, engine = widget.engine;
    return ListenableBuilder(
      listenable: Listenable.merge([store, engine]),
      builder: (_, __) => Scaffold(
        appBar: AppBar(title: const Text('Notas'), actions: [
          IconButton(
            icon: const Icon(Icons.devices_other),
            tooltip: 'Simular outro dispositivo',
            onPressed: () {
              api.remoteEdit();
              engine.requestSync();
            },
          ),
          Switch(
            value: api.online,
            onChanged: (v) {
              setState(() => api.online = v);
              if (v) engine.requestSync();
            },
          ),
        ]),
        floatingActionButton: FloatingActionButton(onPressed: _add, child: const Icon(Icons.add)),
        body: Column(children: [
          ListTile(
            dense: true,
            title: Text('Pendentes: ${store.outbox.length}  |  ${engine.status}'),
          ),
          Expanded(
            child: RefreshIndicator(
              onRefresh: () async => engine.requestSync(),
              child: ListView(children: [
                for (final n in store.visible)
                  ListTile(
                    title: Text(n.title),
                    subtitle: Text('v${n.version}'),
                    leading: Icon(n.dirty ? Icons.cloud_off : Icons.cloud_done),
                    trailing: IconButton(
                      icon: const Icon(Icons.delete_outline),
                      onPressed: () {
                        store.save(n.id, n.title, deleted: true); // soft delete
                        engine.requestSync();
                      },
                    ),
                  ),
              ]),
            ),
          ),
        ]),
      ),
    );
  }
}
```

`lib/main.dart`

```dart
import 'package:flutter/material.dart';
import 'data/fake_api.dart';
import 'data/local_store.dart';
import 'data/sync_engine.dart';
import 'ui/notes_page.dart';

void main() => runApp(const App());

class App extends StatefulWidget {
  const App({super.key});
  @override
  State<App> createState() => _AppState();
}

class _AppState extends State<App> {
  final api = FakeApi();
  final store = LocalStore();
  late final engine = SyncEngine(store, api);

  @override
  void initState() {
    super.initState();
    engine.requestSync(); // sync ao abrir o app
  }

  @override
  void dispose() {
    engine.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => MaterialApp(
        home: NotesPage(api: api, store: store, engine: engine),
      );
}
```

**Como rodar:** `flutter run` (qualquer plataforma). Para validar a lógica sem UI, o mesmo trio `LocalStore`, `FakeApi` e `SyncEngine` pode ser instanciado em um teste Dart puro, como na seção 12.

**O que observar:**

- Desligue o switch (servidor offline) e crie notas: aparecem na hora com ícone de nuvem cortada, "Pendentes" sobe e o status mostra o backoff com jitter.
- Religue: a outbox drena em ordem, os ícones viram nuvem completa e a versão (`v1`) vem do servidor. Mesmo com os 20% de "ack perdido", não surgem notas duplicadas no servidor (idempotência pela chave).
- Toque em "Simular outro dispositivo": o pull traz a nota remota usando o cursor, sem baixar tudo de novo.
- Exclua uma nota: é um soft delete que passa pela outbox e sai da lista imediatamente.

## 14. Checklist

- [ ] A UI lê exclusivamente do banco local via stream.
- [ ] Toda escrita grava dado e outbox na mesma transação.
- [ ] IDs são gerados no cliente (UUID).
- [ ] Tabelas têm `updated_at`, `version`, `deleted_at` e flag `dirty`.
- [ ] Cada entrada da outbox tem chave de idempotência persistida.
- [ ] Erros são classificados em transitório, conflito e fatal.
- [ ] Retry usa backoff exponencial com jitter e respeita `Retry-After`.
- [ ] Push ocorre antes do pull; apenas uma execução de sync por vez.
- [ ] Cursor do pull avança na mesma transação que aplica as mudanças.
- [ ] Tombstones propagam exclusões; existe estratégia para cursor expirado.
- [ ] Política de conflito definida por tipo de dado e documentada.
- [ ] Itens `dead` e conflitos manuais são visíveis ao usuário.
- [ ] Sync é disparado ao abrir, ao voltar online e após escritas locais.
- [ ] Logout trata outbox pendente e limpa dados locais.
- [ ] Testes cobrem retry, idempotência, conflito, página repetida e app morto durante envio.
