# Desenvolvimento Otimista – Guia de Referência (Flutter + Node.js)

## Índice

- [1. O que é desenvolvimento otimista?](#1-o-que-é-desenvolvimento-otimista)
- [2. Onde o otimismo aparece na prática](#2-onde-o-otimismo-aparece-na-prática)
- [3. Flutter: Optimistic UI](#3-flutter-optimistic-ui)
- [4. Flutter: fila local com retry (nível avançado)](#4-flutter-fila-local-com-retry-nível-avançado)
- [5. Backend: Optimistic Locking](#5-backend-optimistic-locking)
- [6. Fluxo completo Flutter ↔ Backend](#6-fluxo-completo-flutter--backend)
- [7. Implementação com SQL (Postgres)](#7-implementação-com-sql-postgres)
- [8. Implementação com Prisma](#8-implementação-com-prisma)
- [9. Tratando 409 Conflict no Flutter](#9-tratando-409-conflict-no-flutter)
- [10. Quando aplicar cada técnica](#10-quando-aplicar-cada-técnica)
- [11. Benefícios e riscos](#11-benefícios-e-riscos)
- [12. Projeto: Feed com curtidas, comentários e criação otimistas com rollback e retry](#12-projeto-feed-com-curtidas-comentários-e-criação-otimistas-com-rollback-e-retry)
- [13. Checklist de implementação](#13-checklist-de-implementação)

---

## 1. O que é desenvolvimento otimista?

Desenvolvimento otimista é uma abordagem em que o sistema:

- Assume que **conflitos e falhas são raros**
- Evita travar ou bloquear recursos por precaução
- Mantém o fluxo rápido e fluido
- **Detecta e resolve problemas depois**, quando realmente acontecem

É o oposto da abordagem **pessimista**, que assume conflito como regra e usa travas preventivas (ex.: `SELECT FOR UPDATE` em banco de dados), bloqueando outros usuários enquanto uma operação está em andamento.

---

## 2. Onde o otimismo aparece na prática

| Técnica | Onde vive | Objetivo |
|---|---|---|
| **Optimistic UI** | Frontend (Flutter) | Atualizar a interface imediatamente, antes da confirmação do servidor |
| **Optimistic Locking** | Backend / banco de dados | Garantir que ninguém sobrescreva dados de outra pessoa sem perceber |

As duas técnicas são complementares: Optimistic UI melhora a experiência do usuário; Optimistic Locking garante a consistência dos dados.

---

## 3. Flutter: Optimistic UI

### Fluxo

Quando o usuário executa uma ação (curtir, favoritar, confirmar presença):

1. Salva o estado atual (para rollback)
2. Atualiza a UI **imediatamente**
3. Dispara a requisição para o backend
4. Se falhar → desfaz a mudança e notifica o usuário

### Exemplo: curtir um evento

```dart
class Event {
  final String id;
  final String title;
  bool liked;
  int likesCount;

  Event({
    required this.id,
    required this.title,
    required this.liked,
    required this.likesCount,
  });
}
```

```dart
Future<void> toggleLike(Event event) async {
  // 1) Salva estado anterior para possível rollback
  final previousLiked = event.liked;
  final previousLikesCount = event.likesCount;

  // 2) Atualiza UI imediatamente
  event.liked = !event.liked;
  event.likesCount += event.liked ? 1 : -1;
  notifyListeners(); // ou setState / ref.notifyListeners() no Riverpod

  try {
    // 3) Confirma no backend
    await api.toggleLike(event.id);
  } catch (e) {
    // 4) Rollback em caso de falha
    event.liked = previousLiked;
    event.likesCount = previousLikesCount;
    notifyListeners();
    showToast('Falha ao curtir. Tente novamente.');
  }
}
```

### Onde esse padrão é usado

- Instagram / X (curtir, retweet)
- WhatsApp (mensagem aparece "enviando" antes da confirmação)
- iFood / Uber (status atualiza antes da confirmação do servidor)

### Mini-projeto: like otimista com rollback em falha

**Objetivo:** ver a UI mudar na hora e voltar ao estado anterior quando o servidor falso falha (40% das chamadas).

```dart
import 'dart:math';
import 'package:flutter/material.dart';

class FakeApi {
  final _rnd = Random();
  Future<void> toggleLike(String id) async {
    await Future.delayed(const Duration(milliseconds: 800));
    if (_rnd.nextDouble() < 0.4) throw Exception('Falha de rede');
  }
}

void main() => runApp(const MaterialApp(home: LikeDemo()));

class LikeDemo extends StatefulWidget {
  const LikeDemo({super.key});
  @override
  State<LikeDemo> createState() => _LikeDemoState();
}

class _LikeDemoState extends State<LikeDemo> {
  final api = FakeApi();
  bool liked = false;
  int count = 10;
  bool pending = false;

  Future<void> toggle() async {
    if (pending) return; // evita rollback cruzado entre toques rápidos
    final prevLiked = liked, prevCount = count;
    setState(() {
      liked = !liked;
      count += liked ? 1 : -1;
      pending = true;
    });
    try {
      await api.toggleLike('1');
    } catch (_) {
      if (!mounted) return;
      setState(() {
        liked = prevLiked;
        count = prevCount;
      });
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Falha ao curtir. Alteração desfeita.')),
      );
    } finally {
      if (mounted) setState(() => pending = false);
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Center(
          child: Row(mainAxisSize: MainAxisSize.min, children: [
            IconButton(
              iconSize: 40,
              color: Colors.red,
              icon: Icon(liked ? Icons.favorite : Icons.favorite_border),
              onPressed: toggle,
            ),
            Text('$count', style: const TextStyle(fontSize: 28)),
            if (pending)
              const Padding(
                padding: EdgeInsets.only(left: 12),
                child: SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2)),
              ),
          ]),
        ),
      );
}
```

**Como rodar:** `flutter create optimistic_demo`, substitua `lib/main.dart` e execute `flutter run`.

**O que observar:** o coração e o contador mudam antes de o spinner sumir; em cerca de 4 de cada 10 toques, o estado volta e aparece o SnackBar. Remova o `if (pending) return;` e toque rápido para ver por que o rollback por snapshot é frágil com ações concorrentes (o projeto do final do capítulo usa rollback por delta).

### Mini-projeto: lista com adicionar e remover otimistas

**Objetivo:** inserir um item marcado como "pendente" e remover outro de imediato, restaurando cada um na posição original se o servidor recusar.

```dart
import 'dart:math';
import 'package:flutter/material.dart';

class FakeApi {
  final _rnd = Random();
  Future<void> _net() async {
    await Future.delayed(const Duration(milliseconds: 900));
    if (_rnd.nextDouble() < 0.35) throw Exception('Falha de rede');
  }

  Future<String> add(String title) async {
    await _net();
    return DateTime.now().microsecondsSinceEpoch.toString();
  }

  Future<void> remove(String id) => _net();
}

class Item {
  Item(this.id, this.title, {this.pending = false});
  String id;
  final String title;
  bool pending;
}

void main() => runApp(const MaterialApp(home: ListDemo()));

class ListDemo extends StatefulWidget {
  const ListDemo({super.key});
  @override
  State<ListDemo> createState() => _ListDemoState();
}

class _ListDemoState extends State<ListDemo> {
  final api = FakeApi();
  final items = <Item>[Item('1', 'Comprar pão'), Item('2', 'Estudar Flutter')];
  int _n = 0;

  void _msg(String t) {
    if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(t)));
  }

  Future<void> add() async {
    final item = Item('tmp${_n++}', 'Item novo $_n', pending: true);
    setState(() => items.insert(0, item));
    try {
      final id = await api.add(item.title);
      if (!mounted) return;
      setState(() {
        item.id = id; // troca o id temporário pelo definitivo
        item.pending = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() => items.remove(item));
      _msg('Falha ao adicionar. Item removido.');
    }
  }

  Future<void> remove(Item item) async {
    final index = items.indexOf(item);
    setState(() => items.removeAt(index));
    try {
      await api.remove(item.id);
    } catch (_) {
      if (!mounted) return;
      setState(() => items.insert(min(index, items.length), item));
      _msg('Falha ao remover. Item restaurado.');
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Lista otimista')),
        floatingActionButton: FloatingActionButton(onPressed: add, child: const Icon(Icons.add)),
        body: ListView(children: [
          for (final item in items)
            Opacity(
              opacity: item.pending ? 0.5 : 1,
              child: ListTile(
                title: Text(item.title),
                subtitle: item.pending ? const Text('enviando...') : null,
                trailing: IconButton(
                  icon: const Icon(Icons.delete),
                  onPressed: item.pending ? null : () => remove(item),
                ),
              ),
            ),
        ]),
      );
}
```

**Como rodar:** mesmo projeto do mini-projeto anterior, trocando o `main.dart`.

**O que observar:** o item novo aparece esmaecido com "enviando..." e some se a chamada falhar; ao remover, a linha desaparece e, numa falha, volta no mesmo índice. Repare no id temporário (`tmp0`) trocado pelo id real quando o servidor confirma.

---

## 4. Flutter: fila local com retry (nível avançado)

Para cenários de conectividade instável, o Optimistic UI pode ser combinado com uma **fila de operações persistida localmente**.

### Fluxo

1. Usuário executa a ação
2. App atualiza a UI imediatamente
3. App persiste a operação localmente (Hive, SQLite, `shared_preferences`)
4. App tenta sincronizar com o backend (imediatamente se tiver conexão, ou na próxima oportunidade)
5. Em caso de falha, a fila reencaminha automaticamente (retry com backoff)

### Benefícios

- O app funciona offline ou com conexão ruim
- O usuário não perde ações por falha de rede
- A sincronização é transparente

### Ações adequadas para fila

- Curtir, favoritar, confirmar presença
- Enviar feedback ou avaliação
- Pequenas alterações repetíveis e idempotentes

> **Importante:** a fila local funciona bem para ações idempotentes (executar duas vezes tem o mesmo efeito que uma). Evite para operações financeiras ou com efeitos colaterais não reversíveis.

### Mini-projeto: fila de ações pendentes com retry e backoff

**Objetivo:** enfileirar ações enquanto o "servidor" está offline e vê-las drenadas em ordem, com espera exponencial, quando ele volta. A fila fica em memória; para persistir, serialize `pending` em `shared_preferences` ou SQLite.

```dart
import 'dart:math';
import 'package:flutter/material.dart';

class Op {
  Op(this.id, this.label);
  final int id;
  final String label;
  int attempts = 0;
}

class Server {
  bool online = false;
  final applied = <int>{}; // Set: aplicar o mesmo id duas vezes é inofensivo (idempotência)
  Future<void> send(Op op) async {
    await Future.delayed(const Duration(milliseconds: 400));
    if (!online) throw Exception('offline');
    applied.add(op.id);
  }
}

class OpQueue extends ChangeNotifier {
  OpQueue(this.server);
  final Server server;
  final pending = <Op>[];
  final log = <String>[];
  bool _running = false;
  int _next = 1;

  void add(String label) {
    pending.add(Op(_next++, label));
    notifyListeners();
    _drain();
  }

  Future<void> _drain() async {
    if (_running) return;
    _running = true;
    while (pending.isNotEmpty) {
      final op = pending.first;
      try {
        await server.send(op);
        pending.removeAt(0);
        log.insert(0, 'OK: ${op.label}');
      } catch (_) {
        op.attempts++;
        final wait = Duration(seconds: min(30, 1 << op.attempts)); // 2s, 4s, 8s...
        log.insert(0, 'Falhou: ${op.label} (tentativa ${op.attempts}); nova em ${wait.inSeconds}s');
        notifyListeners();
        await Future.delayed(wait);
      }
      notifyListeners();
    }
    _running = false;
  }
}

void main() => runApp(const MaterialApp(home: QueueDemo()));

class QueueDemo extends StatefulWidget {
  const QueueDemo({super.key});
  @override
  State<QueueDemo> createState() => _QueueDemoState();
}

class _QueueDemoState extends State<QueueDemo> {
  final server = Server();
  late final queue = OpQueue(server);
  int _n = 0;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Fila de ações')),
        body: ListenableBuilder(
          listenable: queue,
          builder: (_, __) => Column(children: [
            SwitchListTile(
              title: const Text('Servidor online'),
              value: server.online,
              onChanged: (v) => setState(() => server.online = v),
            ),
            ListTile(
              title: Text('Pendentes: ${queue.pending.length}'),
              trailing: FilledButton(
                onPressed: () => queue.add('curtir #${++_n}'),
                child: const Text('Curtir'),
              ),
            ),
            const Divider(),
            Expanded(
              child: ListView(children: [for (final l in queue.log) ListTile(dense: true, title: Text(l))]),
            ),
          ]),
        ),
      );
}
```

**Como rodar:** mesmo projeto, trocando o `main.dart`.

**O que observar:** com o servidor offline, toque em "Curtir" várias vezes; o contador de pendentes cresce e o log mostra tentativas com espera crescente. Ligue o switch: a próxima tentativa passa e a fila esvazia na ordem original.

---

## 5. Backend: Optimistic Locking

Optimistic UI é experiência do usuário. Quem garante a **consistência real dos dados** é o backend.

### Problema

Dois usuários editando o mesmo registro simultaneamente, sem controle:

- Usuário A lê o registro na versão 7
- Usuário B lê o mesmo registro na versão 7
- Usuário A salva → versão vira 8
- Usuário B salva com os dados que leu na versão 7 → sobrescreve as alterações de A

### Solução: campo `version`

Adicione um campo de versão ao registro:

```sql
ALTER TABLE events ADD COLUMN version INT NOT NULL DEFAULT 1;
```

A versão é incrementada a cada atualização. O cliente deve enviar a versão que leu; o backend só salva se a versão ainda for a mesma.

---

## 6. Fluxo completo Flutter ↔ Backend

### GET: backend retorna a versão atual

```json
{
  "id": "evt_123",
  "title": "Culto Jovem",
  "date": "2026-02-10",
  "version": 7
}
```

### PUT/PATCH: Flutter envia a versão que leu

```json
{
  "title": "Culto Jovem - Especial",
  "date": "2026-02-10",
  "version": 7
}
```

### Backend valida antes de salvar

- Se `version` no banco ainda for `7` → atualiza e incrementa para `8` ✔
- Se `version` já for `8` (outra pessoa salvou antes) → retorna `409 Conflict` ✘

---

## 7. Implementação com SQL (Postgres)

```js
async function updateEvent(req, res) {
  const { id } = req.params;
  const { title, date, version } = req.body;

  const result = await db.query(
    `UPDATE events
     SET title = $1,
         date = $2,
         version = version + 1,
         updated_at = NOW()
     WHERE id = $3 AND version = $4
     RETURNING *`,
    [title, date, id, version]
  );

  if (result.rowCount === 0) {
    return res.status(409).json({
      message: 'Conflito: esse registro foi alterado por outra pessoa. Recarregue e tente novamente.',
    });
  }

  return res.json(result.rows[0]);
}
```

**Por que 409?** O status HTTP `409 Conflict` é o código semântico correto para indicar que a requisição entrou em conflito com o estado atual do recurso no servidor.

---

## 8. Implementação com Prisma

### Schema

```prisma
model Event {
  id        String   @id @default(uuid())
  title     String
  date      DateTime
  version   Int      @default(1)
  updatedAt DateTime @updatedAt
}
```

### Update com verificação de versão

```js
async function updateEvent(req, res) {
  const { id, title, date, version } = req.body;

  const updated = await prisma.event.updateMany({
    where: { id, version },
    data: {
      title,
      date,
      version: { increment: 1 },
    },
  });

  if (updated.count === 0) {
    return res.status(409).json({
      message: 'Conflito: esse registro foi alterado por outra pessoa.',
    });
  }

  return res.json({ success: true });
}
```

> `updateMany` é usado em vez de `update` porque permite verificar quantas linhas foram afetadas (`updated.count`). O `update` comum lançaria uma exceção se o registro não fosse encontrado, sem distinguir "não existe" de "versão divergente".

---

## 9. Tratando 409 Conflict no Flutter

Ao receber um `409`, o Flutter tem três estratégias:

| Estratégia | Complexidade | Experiência |
|---|---|---|
| **Exibir mensagem** — "Este registro foi alterado. Recarregue e tente novamente." | Baixa | Aceitável |
| **Recarregar e comparar** — busca a versão atual, mostra o que mudou e oferece opção de reaplicar | Média | Boa |
| **Merge automático campo a campo** — resolve conflitos automaticamente por campo | Alta | Excelente (mas raro de precisar) |

A estratégia 1 é suficiente para a maioria dos casos. A estratégia 3 só faz sentido em editores colaborativos em tempo real.

### Mini-projeto: detectar conflito 409 com versão

**Objetivo:** simular o optimistic locking: o servidor falso só aceita o `PUT` se a versão enviada for a atual, senão responde conflito; o app aplica a estratégia "recarregar e comparar".

```dart
import 'package:flutter/material.dart';

class ConflictException implements Exception {}

class FakeServer {
  String title = 'Culto Jovem';
  int version = 1;

  Future<({String title, int version})> get() async {
    await Future.delayed(const Duration(milliseconds: 300));
    return (title: title, version: version);
  }

  Future<int> put(String newTitle, int sentVersion) async {
    await Future.delayed(const Duration(milliseconds: 300));
    if (sentVersion != version) throw ConflictException(); // 409
    title = newTitle;
    return ++version;
  }
}

void main() => runApp(const MaterialApp(home: LockDemo()));

class LockDemo extends StatefulWidget {
  const LockDemo({super.key});
  @override
  State<LockDemo> createState() => _LockDemoState();
}

class _LockDemoState extends State<LockDemo> {
  final server = FakeServer();
  final input = TextEditingController(text: 'Culto Jovem');
  int localVersion = 1; // versão que o cliente leu
  String status = 'Pronto';

  Future<void> save() async {
    try {
      localVersion = await server.put(input.text, localVersion);
      setState(() => status = 'Salvo. Versão $localVersion');
    } on ConflictException {
      final current = await server.get();
      setState(() => status = 'Conflito 409: o servidor está em "${current.title}" '
          '(v${current.version}). Você leu a v$localVersion.');
    }
  }

  Future<void> reload() async {
    final current = await server.get();
    setState(() {
      localVersion = current.version;
      input.text = current.title;
      status = 'Recarregado na versão $localVersion';
    });
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Optimistic locking')),
        body: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(children: [
            TextField(controller: input),
            const SizedBox(height: 12),
            Wrap(spacing: 8, children: [
              FilledButton(onPressed: save, child: const Text('Salvar')),
              OutlinedButton(
                onPressed: () {
                  server.title = 'Editado por outra pessoa';
                  server.version++;
                },
                child: const Text('Simular outro usuário'),
              ),
              TextButton(onPressed: reload, child: const Text('Recarregar')),
            ]),
            const SizedBox(height: 16),
            Text(status),
          ]),
        ),
      );
}
```

**Como rodar:** mesmo projeto, trocando o `main.dart`.

**O que observar:** salve normalmente (a versão sobe). Clique em "Simular outro usuário" e salve de novo: o servidor recusa por versão divergente. "Recarregar" traz a versão atual e libera um novo salvamento.

---

## 10. Quando aplicar cada técnica

### Optimistic UI (Flutter) — use para ações rápidas e reversíveis

- Curtir, favoritar, seguir
- Confirmar presença em eventos
- Aprovar ou rejeitar itens em uma lista de curadoria
- Reportar problemas
- Marcar notificações como lidas

### Optimistic Locking (Backend) — use para edições concorrentes

- Edição manual de registros compartilhados (ex.: dados de um evento por múltiplos curadores)
- Mudanças de status que podem ser disputadas (aprovado/rejeitado)
- Atribuição de responsável por uma tarefa
- Qualquer operação de escrita onde dois usuários possam editar o mesmo registro simultaneamente

---

## 11. Benefícios e riscos

### Benefícios

- UI rápida e responsiva — o usuário vê o resultado imediato da ação
- Escalabilidade — sem locks no banco, mais operações concorrentes são suportadas
- Menor latência percebida — a interface não espera a confirmação do servidor para reagir

### Riscos e como mitigar

| Risco | Mitigação |
|---|---|
| Conflitos de versão (409) | UX clara para o usuário entender o que aconteceu |
| Rollback visível e abrupto | Animação suave ao desfazer; mensagem explicativa |
| Fila offline com dados obsoletos | Expirar operações antigas; validar no backend antes de aplicar |

---

## 12. Projeto: Feed com curtidas, comentários e criação otimistas com rollback e retry

Um feed de posts em que **curtir**, **comentar** e **criar post** respondem na hora. Curtir faz rollback por delta se falhar; comentar e criar ficam marcados como "falhou" com botão de tentar de novo (ou descartar). O servidor é falso, com latência aleatória e taxa de falha configurável.

### Estrutura de pastas

```
lib/
 ├─ main.dart
 ├─ models/
 │   └─ post.dart
 ├─ data/
 │   └─ fake_feed_api.dart
 ├─ state/
 │   └─ feed_controller.dart
 └─ ui/
     ├─ feed_page.dart
     └─ post_card.dart
```

### models/post.dart

```dart
enum SyncState { synced, pending, failed }

class Comment {
  const Comment(this.id, this.text, {this.sync = SyncState.synced});
  final String id;
  final String text;
  final SyncState sync;

  Comment copyWith({String? id, SyncState? sync}) =>
      Comment(id ?? this.id, text, sync: sync ?? this.sync);
}

class Post {
  const Post({
    required this.id,
    required this.text,
    this.likes = 0,
    this.liked = false,
    this.comments = const [],
    this.sync = SyncState.synced,
  });
  final String id;
  final String text;
  final int likes;
  final bool liked;
  final List<Comment> comments;
  final SyncState sync;

  Post copyWith({String? id, int? likes, bool? liked, List<Comment>? comments, SyncState? sync}) => Post(
        id: id ?? this.id,
        text: text,
        likes: likes ?? this.likes,
        liked: liked ?? this.liked,
        comments: comments ?? this.comments,
        sync: sync ?? this.sync,
      );
}
```

### data/fake_feed_api.dart

```dart
import 'dart:math';

class FakeFeedApi {
  final _rnd = Random();
  double failRate = 0.3;
  int _seq = 100;

  Future<void> _call() async {
    await Future.delayed(Duration(milliseconds: 500 + _rnd.nextInt(700)));
    if (_rnd.nextDouble() < failRate) throw Exception('Erro de rede');
  }

  Future<void> like(String postId, bool liked) => _call();

  Future<String> addComment(String postId, String text) async {
    await _call();
    return 'c${_seq++}';
  }

  Future<String> createPost(String text) async {
    await _call();
    return 'p${_seq++}';
  }
}
```

### state/feed_controller.dart

```dart
import 'package:flutter/foundation.dart';
import '../data/fake_feed_api.dart';
import '../models/post.dart';

class FeedController extends ChangeNotifier {
  FeedController(this.api);
  final FakeFeedApi api;
  void Function(String message)? onMessage;
  int _tmp = 0;

  List<Post> posts = const [
    Post(id: 'p1', text: 'Primeiro post do feed', likes: 3),
    Post(id: 'p2', text: 'Optimistic UI na prática', likes: 8),
  ];

  void _update(String id, Post Function(Post) change) {
    final i = posts.indexWhere((p) => p.id == id);
    if (i < 0) return;
    posts = [...posts]..[i] = change(posts[i]);
    notifyListeners();
  }

  void _updateComment(String postId, String cid, Comment Function(Comment) change) => _update(
        postId,
        (p) => p.copyWith(comments: [for (final c in p.comments) c.id == cid ? change(c) : c]),
      );

  // Curtir: rollback por DELTA (desfaz só esta ação, sem sobrescrever outras mudanças)
  Future<void> toggleLike(String id) async {
    final target = !posts.firstWhere((p) => p.id == id).liked;
    final delta = target ? 1 : -1;
    _update(id, (p) => p.copyWith(liked: target, likes: p.likes + delta));
    try {
      await api.like(id, target);
    } catch (_) {
      _update(id, (p) => p.copyWith(liked: !target, likes: p.likes - delta));
      onMessage?.call('Não foi possível curtir. Desfeito.');
    }
  }

  // Comentar: entra como pending com id temporário; falha vira "failed" + retry
  Future<void> addComment(String postId, String text) {
    final temp = Comment('tmp${_tmp++}', text, sync: SyncState.pending);
    _update(postId, (p) => p.copyWith(comments: [...p.comments, temp]));
    return _sendComment(postId, temp);
  }

  Future<void> retryComment(String postId, Comment c) {
    _updateComment(postId, c.id, (x) => x.copyWith(sync: SyncState.pending));
    return _sendComment(postId, c);
  }

  Future<void> _sendComment(String postId, Comment c) async {
    try {
      final realId = await api.addComment(postId, c.text);
      _updateComment(postId, c.id, (x) => x.copyWith(id: realId, sync: SyncState.synced));
    } catch (_) {
      _updateComment(postId, c.id, (x) => x.copyWith(sync: SyncState.failed));
    }
  }

  // Criar post: aparece no topo; na falha o usuário decide entre retry e descartar
  Future<void> createPost(String text) {
    final temp = Post(id: 'tmp${_tmp++}', text: text, sync: SyncState.pending);
    posts = [temp, ...posts];
    notifyListeners();
    return _sendPost(temp);
  }

  Future<void> retryPost(Post post) {
    _update(post.id, (p) => p.copyWith(sync: SyncState.pending));
    return _sendPost(post);
  }

  void discardPost(String id) {
    posts = posts.where((p) => p.id != id).toList();
    notifyListeners();
  }

  Future<void> _sendPost(Post temp) async {
    try {
      final realId = await api.createPost(temp.text);
      _update(temp.id, (p) => p.copyWith(id: realId, sync: SyncState.synced));
    } catch (_) {
      _update(temp.id, (p) => p.copyWith(sync: SyncState.failed));
    }
  }
}
```

### ui/post_card.dart

```dart
import 'package:flutter/material.dart';
import '../models/post.dart';
import '../state/feed_controller.dart';

class PostCard extends StatefulWidget {
  const PostCard({super.key, required this.post, required this.ctrl});
  final Post post;
  final FeedController ctrl;
  @override
  State<PostCard> createState() => _PostCardState();
}

class _PostCardState extends State<PostCard> {
  final input = TextEditingController();

  @override
  void dispose() {
    input.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = widget.post, ctrl = widget.ctrl;
    final synced = p.sync == SyncState.synced;
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(p.text, style: Theme.of(context).textTheme.titleMedium),
          if (p.sync == SyncState.pending) const Text('enviando...'),
          if (p.sync == SyncState.failed)
            Row(children: [
              const Text('Falhou ao publicar', style: TextStyle(color: Colors.red)),
              TextButton(onPressed: () => ctrl.retryPost(p), child: const Text('Tentar de novo')),
              TextButton(onPressed: () => ctrl.discardPost(p.id), child: const Text('Descartar')),
            ]),
          Row(children: [
            IconButton(
              color: Colors.red,
              icon: Icon(p.liked ? Icons.favorite : Icons.favorite_border),
              onPressed: synced ? () => ctrl.toggleLike(p.id) : null,
            ),
            Text('${p.likes}'),
          ]),
          for (final c in p.comments)
            Opacity(
              opacity: c.sync == SyncState.pending ? 0.5 : 1,
              child: Row(children: [
                Expanded(child: Text('• ${c.text}')),
                if (c.sync == SyncState.failed)
                  TextButton(onPressed: () => ctrl.retryComment(p.id, c), child: const Text('Reenviar')),
              ]),
            ),
          if (synced)
            TextField(
              controller: input,
              decoration: const InputDecoration(hintText: 'Comentar...'),
              onSubmitted: (t) {
                if (t.trim().isEmpty) return;
                ctrl.addComment(p.id, t.trim());
                input.clear();
              },
            ),
        ]),
      ),
    );
  }
}
```

### ui/feed_page.dart

```dart
import 'package:flutter/material.dart';
import '../data/fake_feed_api.dart';
import '../state/feed_controller.dart';
import 'post_card.dart';

class FeedPage extends StatefulWidget {
  const FeedPage({super.key});
  @override
  State<FeedPage> createState() => _FeedPageState();
}

class _FeedPageState extends State<FeedPage> {
  final api = FakeFeedApi();
  late final ctrl = FeedController(api)
    ..onMessage = (m) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(m)));
    };
  final input = TextEditingController();

  @override
  void dispose() {
    ctrl.dispose();
    input.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Feed otimista'), actions: [
          const Center(child: Text('Rede ruim')),
          Switch(
            value: api.failRate > 0.5,
            onChanged: (v) => setState(() => api.failRate = v ? 0.8 : 0.3),
          ),
        ]),
        body: ListenableBuilder(
          listenable: ctrl,
          builder: (_, __) => Column(children: [
            Padding(
              padding: const EdgeInsets.all(12),
              child: TextField(
                controller: input,
                decoration: const InputDecoration(hintText: 'Novo post (Enter para publicar)'),
                onSubmitted: (t) {
                  if (t.trim().isEmpty) return;
                  ctrl.createPost(t.trim());
                  input.clear();
                },
              ),
            ),
            Expanded(
              child: ListView.builder(
                itemCount: ctrl.posts.length,
                itemBuilder: (_, i) => PostCard(key: ValueKey(ctrl.posts[i].id), post: ctrl.posts[i], ctrl: ctrl),
              ),
            ),
          ]),
        ),
      );
}
```

### main.dart

```dart
import 'package:flutter/material.dart';
import 'ui/feed_page.dart';

void main() => runApp(const MaterialApp(home: FeedPage()));
```

**Como rodar:** `flutter create feed_otimista`, crie os arquivos acima em `lib/` e execute `flutter run`.

**O que observar:**

- Curtir muda coração e contador instantaneamente; numa falha, só o delta é desfeito e um SnackBar avisa.
- Comentários e posts novos aparecem esmaecidos ("enviando...") com id temporário `tmpN`, trocado pelo id do servidor ao confirmar.
- Ligue "Rede ruim" (80% de falha) para ver "Reenviar", "Tentar de novo" e "Descartar".
- Curtir e comentar ficam desabilitados em posts ainda não confirmados, pois o id definitivo ainda não existe.

---

## 13. Checklist de implementação

### Flutter (Optimistic UI)

- [ ] Salvar o estado anterior antes de qualquer mutação
- [ ] Atualizar a UI imediatamente após a ação do usuário
- [ ] Chamar o backend de forma assíncrona
- [ ] Em caso de erro: restaurar o estado anterior e exibir mensagem
- [ ] (Avançado) Implementar fila local com retry para operações offline

### Backend (Optimistic Locking)

- [ ] Adicionar coluna `version INT NOT NULL DEFAULT 1` ao schema
- [ ] Incluir `version` na resposta de todos os endpoints GET
- [ ] Exigir `version` no body de todos os endpoints PUT/PATCH
- [ ] Usar `WHERE id = ? AND version = ?` na query de atualização
- [ ] Incrementar `version` como parte da mesma query de UPDATE
- [ ] Retornar `409 Conflict` quando `rowCount === 0` (versão divergente)
