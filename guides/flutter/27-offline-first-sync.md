# Offline-First e Sincronização – Guia de Referência

## Índice

- [1. Por que offline-first](#1-por-que-offline-first)
- [2. Arquitetura: fonte única da verdade local](#2-arquitetura-fonte-única-da-verdade-local)
- [3. Modelagem local para sincronização](#3-modelagem-local-para-sincronização)
- [4. Outbox: fila de operações pendentes](#4-outbox-fila-de-operações-pendentes)
- [5. Detecção de conectividade](#5-detecção-de-conectividade)
- [6. Retries com backoff exponencial](#6-retries-com-backoff-exponencial)
- [7. Sync incremental: pull com cursor](#7-sync-incremental-pull-com-cursor)
- [8. Resolução de conflitos](#8-resolução-de-conflitos)
- [9. CRDT: introdução prática](#9-crdt-introdução-prática)
- [10. CQRS e event sourcing em app móvel](#10-cqrs-e-event-sourcing-em-app-móvel)
- [11. Orquestração e background sync](#11-orquestração-e-background-sync)
- [12. Testes](#12-testes)
- [13. Projeto TaskFlow – Etapa 07: offline-first com outbox e sync](#13-projeto-taskflow--etapa-07-offline-first-com-outbox-e-sync)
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

---

## 13. Projeto TaskFlow – Etapa 07: offline-first com outbox e sync

### Objetivo e resultado

Até a Etapa 06 o TaskFlow lia do Drift, mas escrevia na API "no melhor esforço": se a rede falhasse, a mudança ficava só no aparelho e nunca chegava ao servidor. Nesta etapa aplicamos as ideias deste capítulo ao app. Ao final:

- toda escrita grava a tarefa e uma entrada na outbox na mesma transação, sem depender da rede;
- um `SyncService` envia a outbox (push) e depois busca novidades (pull incremental);
- conflitos são resolvidos por last-write-wins;
- o app sincroniza sozinho quando a rede volta.

### Passo 1: dependência de conectividade

No `pubspec.yaml`, adicione o plugin que informa o estado da rede:

```yaml
dependencies:
  connectivity_plus: ^7.3.2
```

### Passo 2: abstrair a conectividade

O resto do app não deve conhecer o plugin. Crie uma interface pequena, o que também permite trocá-la por um fake nos testes.

Legenda: `lib/core/connectivity/connectivity_service.dart`

```dart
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

### Passo 3: tabelas da outbox e do estado de sync

A outbox guarda apenas "qual tarefa" e "qual operação"; os dados completos continuam na tabela de tarefas. A segunda tabela guarda pares chave/valor, usados para lembrar o cursor do pull.

Legenda: `lib/features/tasks/data/local/outbox_rows.dart`

```dart
enum OutboxOp { upsert, delete }

@DataClassName('OutboxEntry')
class OutboxRows extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get taskId => text()();
  IntColumn get op => intEnum<OutboxOp>()();
}

@DataClassName('SyncStateEntry')
class SyncStateRows extends Table {
  TextColumn get key => text()();
  TextColumn get value => text()();

  @override
  Set<Column> get primaryKey => {key};
}
```

### Passo 4: migração do schema para a versão 2

Quem já instalou o app está na versão 1 do banco. Registre as tabelas novas e suba o `schemaVersion`, criando-as no `onUpgrade` para não perder dados.

Legenda: `lib/features/tasks/data/local/app_database.dart` (trecho alterado)

```dart
@DriftDatabase(
  tables: [TaskRows, OutboxRows, SyncStateRows],
  daos: [TasksDao],
)
class AppDatabase extends _$AppDatabase {
  AppDatabase(super.executor);

  @override
  int get schemaVersion => 2;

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
```

Em seguida rode `dart run build_runner build` para regenerar o `app_database.g.dart`.

### Passo 5: escritas transacionais no DAO

O ponto central do offline-first: tarefa e outbox são gravadas juntas, ou nenhuma das duas. A função `_enqueue` mantém só a última operação por tarefa (coalescência), pois enviar duas edições seguidas da mesma tarefa seria trabalho inútil.

Legenda: `lib/features/tasks/data/local/tasks_dao.dart` (trecho alterado)

```dart
Future<void> saveLocal(TaskRow row) => transaction(() async {
      await upsert(row);
      await _enqueue(row.id, OutboxOp.upsert);
    });

Future<void> deleteLocal(String id) => transaction(() async {
      await (delete(taskRows)..where((t) => t.id.equals(id))).go();
      await _enqueue(id, OutboxOp.delete);
    });

Future<void> _enqueue(String taskId, OutboxOp op) async {
  await (delete(outboxRows)..where((o) => o.taskId.equals(taskId))).go();
  await into(outboxRows)
      .insert(OutboxRowsCompanion.insert(taskId: taskId, op: op));
}

Future<List<OutboxEntry>> pendingOps() =>
    (select(outboxRows)..orderBy([(o) => OrderingTerm.asc(o.id)])).get();

Future<void> removeOp(int id) =>
    (delete(outboxRows)..where((o) => o.id.equals(id))).go();
```

O mesmo arquivo ganha também `findById`, `lastSync()` e `setLastSync()`, que guarda o cursor como `lastSync` em `SyncStateRows`. O método `upsert` continua existindo e passa a ser usado apenas para gravar o que veio do servidor, sem entrar na outbox.

### Passo 6: resolução de conflitos

A regra é uma função pura no domínio, fácil de testar: vence quem foi alterado por último. Em empate, a versão local é mantida.

Legenda: `lib/features/tasks/domain/conflict.dart`

```dart
Task resolveConflict(Task local, Task remote) =>
    remote.updatedAt.isAfter(local.updatedAt) ? remote : local;
```

### Passo 7: a API passa a falar "upsert" e "since"

Criar e atualizar viram um único `PUT` idempotente, que devolve a versão guardada pelo servidor. O `GET` aceita `since` para o pull incremental.

Legenda: `lib/features/tasks/data/task_api.dart` (trecho alterado)

```dart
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

Future<TaskDto> upsert(TaskDto dto) async {
  final res = await _dio.put<Map<String, dynamic>>(
    '/tasks/${dto.id}',
    data: dto.toJson(),
  );
  return TaskDto.fromJson(res.data!);
}
```

O `FakeBackendAdapter` acompanha: o `GET` filtra por `since`, o `PUT` ignora uma versão mais antiga que a guardada, e três recursos de teste foram adicionados: `down` (servidor fora do ar), `stored` e `putRemote` (simula outro dispositivo). As conversões entre `TaskRow`, `Task` e DTO foram movidas para `lib/features/tasks/data/task_mappers.dart`.

### Passo 8: o SyncService

Este é o coração da etapa. Note a ordem: push antes do pull, para que exclusões locais não "ressuscitem", e a operação só sai da fila depois de dar certo.

Legenda: `lib/features/tasks/data/sync_service.dart` (trecho essencial)

```dart
Future<Result<void>> sync() async {
  if (_running) return const Success(null);
  if (!await _connectivity.isOnline()) return const Failure('Sem conexão');
  _running = true;
  try {
    await _push();
    await _pull();
    return const Success(null);
  } on DioException catch (e) {
    final status = e.response?.statusCode;
    return Failure(status == null ? 'Sem conexão' : 'Erro $status na API');
  } finally {
    _running = false;
  }
}

Future<void> _push() async {
  for (final op in await _dao.pendingOps()) {
    switch (op.op) {
      case OutboxOp.delete:
        await _ignoreNotFound(() => _api.delete(op.taskId));
      case OutboxOp.upsert:
        final row = await _dao.findById(op.taskId);
        if (row != null) {
          final saved = await _api.upsert(TaskDto.fromDomain(row.toDomain()));
          await _applyRemote(saved.toDomain());
        }
    }
    await _dao.removeOp(op.id);
  }
}

Future<void> _applyRemote(Task remote) async {
  final local = (await _dao.findById(remote.id))?.toDomain();
  final winner = local == null ? remote : resolveConflict(local, remote);
  if (winner != local) await _dao.upsert(winner.toRow());
}
```

O método `_pull` chama `fetchAll(since: await _dao.lastSync())`, aplica cada item com `_applyRemote` e avança o cursor para o maior `updatedAt` recebido. A classe também tem `start()`, que escuta `onChanges` e dispara `sync()` quando a rede volta, e `dispose()`. O arquivo completo está no Apêndice A, em `lib/features/tasks/data/sync_service.dart`.

### Passo 9: ligar tudo no repositório e nos providers

O repositório fica enxuto: escreve local e pede um `sync()`. A leitura continua sendo o stream do banco.

Legenda: `lib/features/tasks/data/local_first_task_repository.dart` (trecho alterado)

```dart
@override
Future<Result<void>> refresh() => _sync.sync();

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
```

Legenda: `lib/features/tasks/data/repository_providers.dart` (trecho alterado)

```dart
final connectivityProvider =
    Provider<ConnectivityService>((ref) => ConnectivityPlusService());

final syncServiceProvider = Provider<SyncService>((ref) {
  final sync = SyncService(
    ref.watch(databaseProvider).tasksDao,
    TaskApi(ref.watch(dioProvider)),
    ref.watch(connectivityProvider),
  )..start();
  ref.onDispose(sync.dispose);
  return sync;
});
```

O `taskRepositoryProvider` passa a receber `ref.watch(syncServiceProvider)` no lugar da `TaskApi`.

### Como testar

Os testes usam um banco em memória, o `FakeBackendAdapter` e um `FakeConnectivity` (em `test/support/fake_connectivity.dart`) que o teste controla com `setOnline`. Exemplo do cenário principal:

Legenda: `test/features/tasks/sync_service_test.dart` (trecho)

```dart
test('offline: escrita fica na outbox e sobe quando a rede volta', () async {
  network.online = false;
  await db.tasksDao.saveLocal(task('a').toRow());

  expect(await sync.sync(), isA<Failure<void>>());
  expect(await db.tasksDao.pendingOps(), hasLength(1));
  expect(server.stored, isEmpty);

  network.online = true;
  expect(await sync.sync(), isA<Success<void>>());
  expect(await db.tasksDao.pendingOps(), isEmpty);
  expect(server.stored.single.id, 'a');
});
```

Rode a suíte:

```bash
flutter test
```

O arquivo cobre também servidor fora do ar, pull incremental, os dois sentidos do conflito, exclusão offline e a sincronização automática ao voltar a rede. Para ver na prática, desligue a rede do emulador, crie tarefas, religue e observe a outbox esvaziando.

### O que aprendemos

- A UI lê e escreve só no banco local; a rede passou a ser um detalhe do `SyncService`.
- Gravar a tarefa e a outbox na mesma transação evita perder ou duplicar operações.
- Fazer push antes do pull impede que exclusões locais reapareçam, e remover da fila só após o sucesso garante nova tentativa.
- O cursor `lastSync` torna o pull incremental, trazendo só o que mudou.
- Last-write-wins é simples e testável como função pura, ao custo de descartar a edição mais antiga.

### Próxima etapa

Na Etapa 08 o foco é Performance: medir o app e otimizar listas, rebuilds e acesso ao banco.

---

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
