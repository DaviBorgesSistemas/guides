# Backend para Flutter – Guia de Referência

## Índice

- [1. Visão geral e escolha de arquitetura](#1-visão-geral-e-escolha-de-arquitetura)
- [2. REST bem projetado](#2-rest-bem-projetado)
  - [2.1 Contratos e recursos](#21-contratos-e-recursos)
  - [2.2 Versionamento](#22-versionamento)
  - [2.3 Paginação](#23-paginação)
  - [2.4 Erros padronizados](#24-erros-padronizados)
  - [2.5 OpenAPI como fonte da verdade](#25-openapi-como-fonte-da-verdade)
  - [Mini-projeto: Erros padronizados ponta a ponta](#mini-projeto-erros-padronizados-ponta-a-ponta)
- [3. WebSocket](#3-websocket)
  - [Mini-projeto: Eventos de tarefas em tempo real](#mini-projeto-eventos-de-tarefas-em-tempo-real)
- [4. GraphQL](#4-graphql)
  - [Mini-projeto: GraphQL com DataLoader e limite de profundidade](#mini-projeto-graphql-com-dataloader-e-limite-de-profundidade)
- [5. Node.js com NestJS](#5-nodejs-com-nestjs)
  - [5.1 Módulos, controllers e DTOs](#51-módulos-controllers-e-dtos)
  - [5.2 Autenticação JWT com refresh token](#52-autenticação-jwt-com-refresh-token)
  - [Mini-projeto: Rota protegida com JWT no NestJS](#mini-projeto-rota-protegida-com-jwt-no-nestjs)
- [6. Firebase vs Supabase](#6-firebase-vs-supabase)
  - [Mini-projeto: Supabase com RLS e stream](#mini-projeto-supabase-com-rls-e-stream)
- [7. Go e Rust no backend](#7-go-e-rust-no-backend)
- [8. Dart no servidor](#8-dart-no-servidor)
  - [Mini-projeto: API de tarefas com shelf](#mini-projeto-api-de-tarefas-com-shelf)
- [9. BFF – Backend for Frontend](#9-bff--backend-for-frontend)
  - [Mini-projeto: BFF home com resposta parcial](#mini-projeto-bff-home-com-resposta-parcial)
- [10. Push notifications com FCM](#10-push-notifications-com-fcm)
  - [Mini-projeto: Registro de dispositivos e envio de push](#mini-projeto-registro-de-dispositivos-e-envio-de-push)
- [11. Docker Compose para desenvolvimento](#11-docker-compose-para-desenvolvimento)
  - [Mini-projeto: Stack local com migração automática](#mini-projeto-stack-local-com-migração-automática)
- [12. Projeto: API de tarefas consumida pelo app](#12-projeto-api-de-tarefas-consumida-pelo-app)
- [13. Erros comuns](#13-erros-comuns)
- [14. Checklist](#14-checklist)

---

## 1. Visão geral e escolha de arquitetura

O app Flutter é um cliente: toda regra que precisa ser confiável (autorização, preço, validação final) vive no servidor. O backend entrega dados, autentica, notifica e sincroniza.

| Opção | Quando usar | Custo operacional |
|---|---|---|
| BaaS (Firebase, Supabase) | MVP, equipe pequena, tempo real pronto | Baixo; risco de lock-in |
| API própria (NestJS, Go, Dart) | Regras de negócio complexas, integração com legados | Médio a alto |
| BaaS + funções serverless | Regras pontuais sobre um BaaS | Baixo a médio |
| BFF sobre microsserviços | Várias APIs e vários clientes (mobile, web) | Alto |

Regra prática: comece pelo mais simples que atenda ao requisito de segurança. Migre quando a dor for concreta (custo, regra complexa, limite de consulta).

Fluxo típico:

```text
App Flutter  ->  HTTPS (REST/GraphQL/WS)  ->  API  ->  Banco / Cache / Fila
     ^                                          |
     +------------- FCM (push) <----------------+
```

Os pacotes de cliente (Dio, retrofit, graphql_flutter) são tratados no capítulo de consumo de API; aqui o foco é o lado do servidor e o contrato entre os dois.

---

## 2. REST bem projetado

### 2.1 Contratos e recursos

Substantivos no plural, verbos HTTP com semântica correta, status coerentes.

| Operação | Método | Rota | Sucesso |
|---|---|---|---|
| Listar | GET | `/v1/tasks` | 200 |
| Obter | GET | `/v1/tasks/{id}` | 200 / 404 |
| Criar | POST | `/v1/tasks` | 201 + `Location` |
| Substituir | PUT | `/v1/tasks/{id}` | 200 |
| Atualizar parcial | PATCH | `/v1/tasks/{id}` | 200 |
| Remover | DELETE | `/v1/tasks/{id}` | 204 |
| Ação de domínio | POST | `/v1/tasks/{id}/complete` | 200 |

Boas práticas de contrato:

- Datas em ISO 8601 UTC (`2026-10-27T12:00:00Z`); o app converte para o fuso local.
- IDs como string (UUID), nunca inteiro sequencial exposto.
- Nomes em `camelCase` no JSON (ou `snake_case`, mas um só padrão).
- Campos novos são opcionais; nunca mude o tipo de um campo existente.
- Idempotência em POST sensível com cabeçalho `Idempotency-Key` (evita cobrança dupla em retry de rede móvel).

```http
POST /v1/tasks HTTP/1.1
Authorization: Bearer eyJ...
Idempotency-Key: 6f1c9d5e-2b4a-4a39-9d3a-0c1f6d8f7a11
Content-Type: application/json

{ "title": "Comprar café", "dueAt": "2026-11-01T09:00:00Z" }
```

### 2.2 Versionamento

| Estratégia | Exemplo | Comentário |
|---|---|---|
| Prefixo na URL | `/v1/tasks` | Simples, cache-friendly; recomendado para mobile |
| Cabeçalho | `Accept: application/vnd.app.v2+json` | Limpo, mais difícil de depurar |
| Query | `?version=2` | Evite |

Em mobile, versões antigas do app ficam em uso por meses. Mantenha `v1` vivo, publique `v2` só para quebras reais e use um cabeçalho `X-App-Version` mais um endpoint de "versão mínima suportada" para forçar atualização quando necessário.

```json
{ "minSupportedVersion": "2.3.0", "latestVersion": "2.5.1", "forceUpdate": false }
```

### 2.3 Paginação

| Tipo | Parâmetros | Prós | Contras |
|---|---|---|---|
| Offset | `?page=2&limit=20` | Simples, pula para página N | Lento em offsets grandes; duplica itens se houver inserção |
| Cursor | `?cursor=abc&limit=20` | Estável e rápido; ideal para scroll infinito | Sem salto para página arbitrária |

Resposta com cursor:

```json
{
  "data": [{ "id": "t1", "title": "Comprar café" }],
  "page": { "nextCursor": "eyJpZCI6InQxIn0", "hasMore": true }
}
```

No Flutter, consuma com um controller que guarda `nextCursor` e dispara a próxima página perto do fim da lista:

```dart
class TasksPage {
  final List<Task> items;
  final String? nextCursor;
  TasksPage(this.items, this.nextCursor);
}

class TasksPager {
  TasksPager(this._api);
  final TasksApi _api;
  final items = <Task>[];
  String? _cursor;
  bool _loading = false;
  bool hasMore = true;

  Future<void> loadMore() async {
    if (_loading || !hasMore) return;
    _loading = true;
    try {
      final page = await _api.list(cursor: _cursor, limit: 20);
      items.addAll(page.items);
      _cursor = page.nextCursor;
      hasMore = page.nextCursor != null;
    } finally {
      _loading = false;
    }
  }
}
```

### 2.4 Erros padronizados

Use RFC 9457 (Problem Details) ou um envelope próprio, mas sempre o mesmo. O app deve poder tratar `code` sem interpretar texto.

```json
{
  "type": "https://api.exemplo.com/errors/validation",
  "title": "Dados inválidos",
  "status": 422,
  "code": "VALIDATION_FAILED",
  "traceId": "9c2f...",
  "errors": [{ "field": "title", "message": "Obrigatório" }]
}
```

| Status | Uso |
|---|---|
| 400 | Requisição malformada |
| 401 | Não autenticado ou token expirado |
| 403 | Autenticado sem permissão |
| 404 | Recurso inexistente (ou oculto) |
| 409 | Conflito (versão desatualizada, duplicidade) |
| 422 | Validação de negócio |
| 429 | Rate limit; envie `Retry-After` |
| 5xx | Falha do servidor; o app pode tentar de novo com backoff |

Mapeamento no cliente com tipos selados do Dart 3:

```dart
sealed class ApiFailure implements Exception {
  const ApiFailure(this.message);
  final String message;
}

class Unauthorized extends ApiFailure {
  const Unauthorized() : super('Sessão expirada');
}

class ValidationFailure extends ApiFailure {
  const ValidationFailure(this.fields) : super('Dados inválidos');
  final Map<String, String> fields;
}

class ServerFailure extends ApiFailure {
  const ServerFailure(this.traceId) : super('Erro no servidor');
  final String? traceId;
}

ApiFailure mapProblem(int status, Map<String, dynamic> body) {
  return switch (status) {
    401 => const Unauthorized(),
    422 => ValidationFailure({
        for (final e in (body['errors'] as List? ?? []))
          e['field'] as String: e['message'] as String,
      }),
    _ => ServerFailure(body['traceId'] as String?),
  };
}
```

### 2.5 OpenAPI como fonte da verdade

Escreva (ou gere) o contrato OpenAPI e derive clientes e testes dele.
Geração de cliente Dart (confira a versão atual das ferramentas): `openapi-generator-cli generate -i openapi.yaml -g dart-dio -o packages/tasks_api`. Alternativas: `swagger_parser` (gera modelos e clientes retrofit) e `chopper`. Prefira gerar apenas os modelos se o cliente gerado ficar pesado.

### Mini-projeto: Erros padronizados ponta a ponta

Objetivo: um servidor Express que responde todo erro em Problem Details com `code` e `traceId`, e um cliente Flutter que converte a resposta em `ApiFailure` (seção 2.4) sem ler texto.

```javascript
// server.js  (npm i express; package.json com "type": "module")
import express from 'express';
import { randomUUID } from 'node:crypto';

class ApiError extends Error {
  constructor(status, code, title, errors) {
    super(title);
    Object.assign(this, { status, code, title, errors });
  }
}

const app = express();
const tasks = new Map();
app.use(express.json());
app.use((req, res, next) => {
  req.traceId = randomUUID();
  res.set('X-Trace-Id', req.traceId);
  next();
});

app.post('/v1/tasks', (req, res) => {
  const title = req.body?.title;
  if (typeof title !== 'string' || !title.trim() || title.length > 200) {
    throw new ApiError(422, 'VALIDATION_FAILED', 'Dados inválidos',
      [{ field: 'title', message: 'Obrigatório, até 200 caracteres' }]);
  }
  const task = { id: randomUUID(), title, done: false };
  tasks.set(task.id, task);
  res.status(201).location(`/v1/tasks/${task.id}`).json(task);
});

app.get('/v1/tasks/:id', (req, res) => {
  const task = tasks.get(req.params.id);
  if (!task) throw new ApiError(404, 'TASK_NOT_FOUND', 'Tarefa não encontrada');
  res.json(task);
});

app.use((req, res, next) => next(new ApiError(404, 'ROUTE_NOT_FOUND', 'Rota inexistente')));

app.use((err, req, res, _next) => {
  const status = err.status ?? 500;
  if (status >= 500) console.error(req.traceId, err);
  const code = err.code ?? (status === 400 ? 'BAD_REQUEST' : 'INTERNAL');
  res.status(status).type('application/problem+json').json({
    type: `https://api.exemplo.com/errors/${code.toLowerCase()}`,
    title: status < 500 ? (err.title ?? 'Requisição inválida') : 'Erro interno',
    status,
    code,
    traceId: req.traceId,
    errors: err.errors,
  });
});

app.listen(3000, () => console.log('http://localhost:3000'));
```

Cliente (reaproveita `ApiFailure` e `mapProblem` da seção 2.4):

```dart
final dio = Dio(BaseOptions(
  baseUrl: const String.fromEnvironment('API_URL', defaultValue: 'http://10.0.2.2:3000'),
));

Future<Map<String, dynamic>> createTask(String title) async {
  try {
    final r = await dio.post('/v1/tasks', data: {'title': title});
    return r.data as Map<String, dynamic>;
  } on DioException catch (e) {
    final res = e.response;
    if (res == null) throw const ServerFailure(null); // sem rede ou timeout
    throw mapProblem(res.statusCode ?? 500, Map<String, dynamic>.from(res.data as Map));
  }
}

// na UI
try {
  await createTask('');
} on ValidationFailure catch (f) {
  setState(() => _titleError = f.fields['title']);
} on ApiFailure catch (f) {
  ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(f.message)));
}
```

Como rodar: `node server.js` e, em outro terminal:

```bash
curl -i -X POST localhost:3000/v1/tasks -H 'Content-Type: application/json' -d '{"title":""}'
curl -i localhost:3000/v1/tasks/nao-existe
curl -i -X POST localhost:3000/v1/tasks -H 'Content-Type: application/json' -d '{oops'
```

O que observar: as três respostas têm o mesmo formato (422, 404 e 400), o cabeçalho `X-Trace-Id` repete o `traceId` do corpo (é o que o suporte pede ao usuário), e o app exibe o erro por campo sem parsear mensagem.

---

## 3. WebSocket

Use quando o servidor precisa empurrar dados (chat, presença, cotações). Para eventos simples e unidirecionais, SSE ou polling podem bastar; o capítulo de realtime e MQTT cobre dispositivos e brokers.

Cliente Flutter com `web_socket_channel` e reconexão com backoff:

```dart
import 'dart:async';
import 'dart:convert';
import 'package:web_socket_channel/web_socket_channel.dart';

class TaskSocket {
  TaskSocket(this.url, this.tokenProvider);
  final Uri url;
  final Future<String> Function() tokenProvider;
  final _controller = StreamController<Map<String, dynamic>>.broadcast();
  WebSocketChannel? _channel;
  int _attempt = 0;

  Stream<Map<String, dynamic>> get events => _controller.stream;

  Future<void> connect() async {
    final token = await tokenProvider();
    _channel = WebSocketChannel.connect(url.replace(queryParameters: {'token': token}));
    _channel!.stream.listen(
      (raw) {
        _attempt = 0;
        _controller.add(jsonDecode(raw as String) as Map<String, dynamic>);
      },
      onDone: _reconnect,
      onError: (_) => _reconnect(),
    );
  }

  void _reconnect() {
    final delay = Duration(seconds: (1 << _attempt.clamp(0, 5)));
    _attempt++;
    Timer(delay, connect);
  }

  void send(String event, Map<String, dynamic> data) =>
      _channel?.sink.add(jsonEncode({'event': event, 'data': data}));

  void dispose() {
    _channel?.sink.close();
    _controller.close();
  }
}
```

Pontos de atenção: autentique na conexão (token por query é visível em logs; prefira mensagem inicial `auth`); envie ping/pong; feche a conexão ao ir para segundo plano; ao reconectar, busque o delta via REST para não perder eventos.

### Mini-projeto: Eventos de tarefas em tempo real

Objetivo: servidor `ws` que exige uma mensagem `auth` no prazo, mantém ping/pong e propaga `task.created` a todos os clientes autenticados; o app mostra a lista atualizando ao vivo.

```javascript
// ws-server.js  (npm i ws; package.json com "type": "module")
import { WebSocketServer } from 'ws';
import { randomUUID } from 'node:crypto';

const wss = new WebSocketServer({ port: 8080 });
const send = (ws, event, data) =>
  ws.readyState === 1 && ws.send(JSON.stringify({ event, data }));

wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.authed = false;
  const timer = setTimeout(() => !ws.authed && ws.close(4401, 'auth timeout'), 5000);
  ws.on('pong', () => (ws.isAlive = true));
  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return ws.close(4400, 'bad json'); }
    if (!ws.authed) {
      if (msg.event === 'auth' && msg.data?.token === 'dev-token') {
        ws.authed = true;
        clearTimeout(timer);
        return send(ws, 'ready', {});
      }
      return ws.close(4401, 'unauthorized');
    }
    if (msg.event === 'task.create') {
      const task = {
        id: randomUUID(),
        title: String(msg.data?.title ?? '').slice(0, 200),
        at: new Date().toISOString(),
      };
      wss.clients.forEach((c) => c.authed && send(c, 'task.created', task));
    }
  });
});

setInterval(() => wss.clients.forEach((ws) => {
  if (!ws.isAlive) return ws.terminate();
  ws.isAlive = false;
  ws.ping();
}), 15000);
```

No `TaskSocket` acima, troque o token por query por uma mensagem inicial e consuma os eventos em um widget:

```dart
// em connect(): URL sem query e auth logo após abrir o canal
_channel = WebSocketChannel.connect(url);
send('auth', {'token': token});

class LiveTasks extends StatefulWidget {
  const LiveTasks({super.key, required this.socket});
  final TaskSocket socket;
  @override
  State<LiveTasks> createState() => _LiveTasksState();
}

class _LiveTasksState extends State<LiveTasks> {
  final _titles = <String>[];
  late final StreamSubscription _sub;

  @override
  void initState() {
    super.initState();
    _sub = widget.socket.events
        .where((e) => e['event'] == 'task.created')
        .listen((e) => setState(() => _titles.insert(0, e['data']['title'] as String)));
  }

  @override
  void dispose() {
    _sub.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Column(children: [
        TextButton(
          onPressed: () => widget.socket.send('task.create', {'title': 'Tarefa ${_titles.length + 1}'}),
          child: const Text('Criar'),
        ),
        Expanded(
          child: ListView(children: [for (final t in _titles) ListTile(title: Text(t))]),
        ),
      ]);
}
```

Como rodar: `node ws-server.js`, abra o app em dois emuladores (URL `ws://10.0.2.2:8080`, token `dev-token`) e toque em "Criar" em um deles. Também dá para testar com `npx wscat -c ws://localhost:8080`.

O que observar: a tarefa aparece nos dois aparelhos; sem enviar `auth` em 5 s a conexão cai com código 4401; ao derrubar o servidor o app reconecta com backoff (lembre de reenviar `auth` a cada `connect()` e de buscar o delta via REST).

---

## 4. GraphQL

| Aspecto | REST | GraphQL |
|---|---|---|
| Formato da resposta | Fixo por endpoint | O cliente escolhe os campos |
| Over/under-fetching | Comum | Evitado |
| Cache HTTP | Nativo | Exige cache normalizado |
| Tooling no Flutter | Dio, retrofit | graphql_flutter, ferry |
| Complexidade no servidor | Baixa | Maior (N+1, limites de profundidade) |

Quando usar: telas que agregam muitas entidades, vários clientes com necessidades distintas, schema fortemente tipado. Evite para APIs simples de CRUD.

O `ferry` gera código tipado a partir do schema (`build_runner`), reduz erros de digitação em queries e integra cache normalizado. Subscriptions usam WebSocket (`WebSocketLink`) para tempo real.

Riscos no servidor: consultas profundas (limite de profundidade e de custo), N+1 (DataLoader), introspecção exposta em produção e autorização por campo.

### Mini-projeto: GraphQL com DataLoader e limite de profundidade

Objetivo: servidor Apollo com tarefas e donos, resolvendo o N+1 com DataLoader e barrando consultas profundas; o app busca só os campos da tela.

```javascript
// gql-server.js  (npm i @apollo/server graphql dataloader graphql-depth-limit; "type": "module")
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import DataLoader from 'dataloader';
import depthLimit from 'graphql-depth-limit';

const users = { u1: { id: 'u1', name: 'Ana' }, u2: { id: 'u2', name: 'Bruno' } };
const tasks = [
  { id: 't1', title: 'Comprar café', done: false, ownerId: 'u1' },
  { id: 't2', title: 'Pagar conta', done: true, ownerId: 'u2' },
  { id: 't3', title: 'Estudar Dart', done: false, ownerId: 'u1' },
];

const typeDefs = `#graphql
  type User { id: ID!  name: String!  tasks: [Task!]! }
  type Task { id: ID!  title: String!  done: Boolean!  owner: User! }
  type Query { tasks(done: Boolean): [Task!]! }
`;

const resolvers = {
  Query: { tasks: (_, { done }) => tasks.filter((t) => done == null || t.done === done) },
  Task: { owner: (t, _, { loaders }) => loaders.user.load(t.ownerId) },
  User: { tasks: (u) => tasks.filter((t) => t.ownerId === u.id) },
};

const server = new ApolloServer({
  typeDefs,
  resolvers,
  validationRules: [depthLimit(4)],
  introspection: process.env.NODE_ENV !== 'production',
});

const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 },
  // um loader por requisição: agrupa as buscas de usuário em uma só
  context: async () => ({
    loaders: {
      user: new DataLoader(async (ids) => {
        console.log('batch de usuários:', ids);
        return ids.map((id) => users[id]);
      }),
    },
  }),
});
console.log(url);
```

Cliente com `graphql_flutter` (confira a versão atual):

```dart
final client = GraphQLClient(
  link: HttpLink('http://10.0.2.2:4000/'),
  cache: GraphQLCache(),
);

Future<List<Map<String, dynamic>>> openTasks() async {
  final r = await client.query(QueryOptions(
    document: gql(r'''
      query Open($done: Boolean) {
        tasks(done: $done) { id title owner { name } }
      }'''),
    variables: const {'done': false},
  ));
  if (r.hasException) throw r.exception!;
  return (r.data!['tasks'] as List).cast<Map<String, dynamic>>();
}
```

Como rodar: `node gql-server.js` e teste com curl:

```bash
curl -s localhost:4000 -H 'Content-Type: application/json' \
  -d '{"query":"{ tasks { title owner { name } } }"}'
curl -s localhost:4000 -H 'Content-Type: application/json' \
  -d '{"query":"{ tasks { owner { tasks { owner { tasks { owner { name } } } } } } }"}'
```

O que observar: o log "batch de usuários" aparece uma vez por consulta, com todos os IDs (sem DataLoader seriam N buscas); a segunda consulta é rejeitada por profundidade; a resposta traz apenas `id`, `title` e `owner.name`.

---

## 5. Node.js com NestJS

NestJS organiza o servidor em módulos, controllers e providers com injeção de dependência, parecido com a separação em camadas que o time Flutter já conhece.

### 5.1 Módulos, controllers e DTOs

```bash
npm i -g @nestjs/cli
nest new tasks-api
cd tasks-api
nest g resource tasks --no-spec
npm i class-validator class-transformer @nestjs/config @nestjs/jwt @nestjs/passport passport-jwt bcrypt
```

DTO com validação:

```typescript
// src/tasks/dto/create-task.dto.ts
import { IsISO8601, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateTaskDto {
  @IsString() @MinLength(1) @MaxLength(200)
  title: string;

  @IsOptional() @IsISO8601()
  dueAt?: string;
}
```

Controller e serviço:

```typescript
// src/tasks/tasks.controller.ts
import { Body, Controller, Get, Param, Post, Query, UseGuards, Req, HttpCode } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';

@Controller({ path: 'tasks', version: '1' })
@UseGuards(AuthGuard('jwt'))
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  @Get()
  list(@Req() req, @Query('cursor') cursor?: string, @Query('limit') limit = '20') {
    return this.tasks.list(req.user.sub, cursor, Math.min(Number(limit), 100));
  }

  @Post()
  create(@Req() req, @Body() dto: CreateTaskDto) {
    return this.tasks.create(req.user.sub, dto);
  }

  @Post(':id/complete')
  @HttpCode(200)
  complete(@Req() req, @Param('id') id: string) {
    return this.tasks.complete(req.user.sub, id);
  }
}
```

```typescript
// src/main.ts
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableVersioning({ type: VersioningType.URI, prefix: 'v' });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.enableCors({ origin: process.env.CORS_ORIGINS?.split(',') });
  await app.listen(3000);
}
bootstrap();
```

`whitelist` descarta campos desconhecidos, evitando mass assignment. Para erros no formato padronizado, registre um `ExceptionFilter` global que converta qualquer exceção em Problem Details com `traceId`. O pacote `@nestjs/swagger` gera o OpenAPI a partir dos decorators.

### 5.2 Autenticação JWT com refresh token

Modelo: access token curto (10 a 15 min) e refresh token longo (7 a 30 dias), rotacionado a cada uso e guardado no servidor apenas como hash.

| Token | Vida | Onde fica no app | No servidor |
|---|---|---|---|
| Access | 15 min | Memória | Stateless (assinatura) |
| Refresh | 30 dias | `flutter_secure_storage` | Hash em tabela, com revogação |

Interceptor Dio no app, com fila única para evitar múltiplos refresh simultâneos:

```dart
class AuthInterceptor extends QueuedInterceptor {
  AuthInterceptor(this._dio, this._tokens);
  final Dio _dio;
  final TokenStore _tokens;

  @override
  void onRequest(RequestOptions o, RequestInterceptorHandler h) {
    final t = _tokens.access;
    if (t != null) o.headers['Authorization'] = 'Bearer $t';
    h.next(o);
  }

  @override
  Future<void> onError(DioException e, ErrorInterceptorHandler h) async {
    if (e.response?.statusCode != 401 || e.requestOptions.extra['retried'] == true) {
      return h.next(e);
    }
    try {
      final res = await Dio().post('${_dio.options.baseUrl}/v1/auth/refresh',
          data: {'refreshToken': await _tokens.readRefresh()});
      await _tokens.save(res.data['accessToken'], res.data['refreshToken']);
      final retry = e.requestOptions..extra['retried'] = true;
      retry.headers['Authorization'] = 'Bearer ${_tokens.access}';
      h.resolve(await _dio.fetch(retry));
    } catch (_) {
      await _tokens.clear(); // força voltar ao login
      h.next(e);
    }
  }
}
```

Segurança: segredo JWT em variável de ambiente (ou par RS256), hash de senha com bcrypt/argon2, rate limit no login (`@nestjs/throttler`), HTTPS obrigatório e nunca registre tokens em log.

### Mini-projeto: Rota protegida com JWT no NestJS

Objetivo: login que emite um access token de 15 min e uma rota `GET /v1/auth/me` protegida por guard, chamada pelo app com Dio. O usuário fica em memória para focar no fluxo.

```bash
nest new auth-demo && cd auth-demo
npm i @nestjs/jwt @nestjs/passport passport passport-jwt bcrypt
npm i -D @types/passport-jwt @types/bcrypt
```

```typescript
// src/auth/jwt.strategy.ts
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET!,
    });
  }
  validate(payload: { sub: string; email: string }) {
    return payload; // vira req.user
  }
}
```

```typescript
// src/auth/auth.controller.ts
import { Body, Controller, Get, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard } from '@nestjs/passport';
import * as bcrypt from 'bcrypt';

const USER = { id: 'u1', email: 'ana@exemplo.com', hash: bcrypt.hashSync('123456', 10) };

@Controller('auth')
export class AuthController {
  constructor(private readonly jwt: JwtService) {}

  @Post('login')
  async login(@Body() b: { email: string; password: string }) {
    const ok = b.email === USER.email && (await bcrypt.compare(b.password ?? '', USER.hash));
    if (!ok) throw new UnauthorizedException('Credenciais inválidas');
    return { accessToken: await this.jwt.signAsync({ sub: USER.id, email: USER.email }) };
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  me(@Req() req) {
    return { id: req.user.sub, email: req.user.email };
  }
}
```

```typescript
// src/auth/auth.module.ts  (importe AuthModule no AppModule)
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({ secret: process.env.JWT_SECRET, signOptions: { expiresIn: '15m' } }),
  ],
  controllers: [AuthController],
  providers: [JwtStrategy],
})
export class AuthModule {}
```

App:

```dart
Future<String> login(Dio dio, String email, String senha) async {
  final r = await dio.post('/auth/login', data: {'email': email, 'password': senha});
  return r.data['accessToken'] as String;
}

Future<Map<String, dynamic>> me(Dio dio, String token) async {
  final r = await dio.get('/auth/me',
      options: Options(headers: {'Authorization': 'Bearer $token'}));
  return r.data as Map<String, dynamic>;
}
```

Como rodar: `JWT_SECRET=troque-isto npm run start:dev` (no PowerShell: `$env:JWT_SECRET='troque-isto'; npm run start:dev`) e:

```bash
TOKEN=$(curl -s -X POST localhost:3000/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"ana@exemplo.com","password":"123456"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).accessToken')
curl -i localhost:3000/auth/me -H "Authorization: Bearer $TOKEN"
curl -i localhost:3000/auth/me
```

O que observar: com o token o `/me` devolve 200; sem ele, 401. Troque `expiresIn` para `'5s'` e repita após esperar para ver o 401 que o `AuthInterceptor` desta seção transforma em refresh.

---

## 6. Firebase vs Supabase

| Critério | Firebase | Supabase |
|---|---|---|
| Banco | Firestore (documentos, NoSQL) e Realtime Database | PostgreSQL (relacional) |
| Consultas | Limitadas; sem joins; índices compostos manuais | SQL completo, joins, views, funções |
| Auth | Email, social, telefone, anônimo | Email, social, magic link, OTP, SSO |
| Realtime | Nativo nos snapshots | Realtime por replicação lógica (Postgres Changes) |
| Autorização | Security Rules | Row Level Security (SQL) |
| Storage | Cloud Storage | Storage com políticas RLS |
| Funções | Cloud Functions | Edge Functions (Deno) e funções SQL |
| Auto-hospedagem | Não | Sim (open source) |
| Custo | Por leitura/escrita; pode surpreender | Por recursos; mais previsível |
| Lock-in | Alto | Baixo (Postgres padrão) |
| Pacote Flutter | `firebase_core`, `cloud_firestore`, `firebase_auth` | `supabase_flutter` |

Quando escolher Firebase: push (FCM), Crashlytics, Analytics e Remote Config integrados, dados em documento, offline embutido no Firestore. Quando escolher Supabase: dados relacionais, relatórios, SQL, necessidade de sair para outro host.

Supabase no Flutter (confira a versão atual do pacote):

```dart
await Supabase.initialize(url: 'https://xyz.supabase.co', anonKey: const String.fromEnvironment('SUPABASE_ANON_KEY'));
final db = Supabase.instance.client;

await db.auth.signInWithPassword(email: email, password: senha);

final tarefas = await db
    .from('tasks')
    .select('id, title, done')
    .eq('done', false)
    .order('created_at')
    .limit(20);

final sub = db
    .from('tasks')
    .stream(primaryKey: ['id'])
    .eq('owner_id', db.auth.currentUser!.id)
    .listen((rows) => debugPrint('${rows.length} tarefas'));
```

A chave anon é pública por design; quem protege os dados é a RLS. Política equivalente:

```sql
alter table tasks enable row level security;

create policy "dono le e escreve"
  on tasks for all
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());
```

Firebase Security Rules equivalentes:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /tasks/{id} {
      allow read, write: if request.auth != null && resource.data.ownerId == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.ownerId == request.auth.uid;
    }
  }
}
```

Erro grave comum: deixar tabela sem RLS ou regras em modo de teste (`allow read, write: if true`) em produção.

### Mini-projeto: Supabase com RLS e stream

Objetivo: lista de tarefas por usuário, sem servidor próprio, em que a RLS garante o isolamento e o `stream` atualiza a tela em tempo real.

```sql
-- SQL Editor do Supabase
create table tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (length(title) between 1 and 200),
  done boolean not null default false,
  created_at timestamptz not null default now()
);

alter table tasks enable row level security;

create policy "dono le e escreve" on tasks for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

alter publication supabase_realtime add table tasks;
```

```dart
// supabase_flutter: confira a versão atual
class TasksScreen extends StatelessWidget {
  const TasksScreen({super.key});

  SupabaseClient get _db => Supabase.instance.client;

  @override
  Widget build(BuildContext context) {
    final stream = _db
        .from('tasks')
        .stream(primaryKey: ['id'])
        .order('created_at', ascending: false);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Tarefas'),
        actions: [IconButton(icon: const Icon(Icons.logout), onPressed: () => _db.auth.signOut())],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => _db.from('tasks').insert({'title': 'Nova ${DateTime.now().second}'}),
        child: const Icon(Icons.add),
      ),
      body: StreamBuilder<List<Map<String, dynamic>>>(
        stream: stream,
        builder: (context, snap) {
          if (snap.hasError) return Center(child: Text('Erro: ${snap.error}'));
          if (!snap.hasData) return const Center(child: CircularProgressIndicator());
          return ListView(children: [
            for (final t in snap.data!)
              CheckboxListTile(
                value: t['done'] as bool,
                title: Text(t['title'] as String),
                onChanged: (v) => _db.from('tasks').update({'done': v}).eq('id', t['id']),
              ),
          ]);
        },
      ),
    );
  }
}
```

Como rodar: crie o projeto no Supabase, rode o SQL, crie dois usuários em Authentication, chame `Supabase.initialize` com a URL e a chave anon (via `--dart-define`) e faça login com `signInWithPassword`.

O que observar: o usuário A não vê nem altera as tarefas do B, mesmo usando a mesma chave anon; o `insert` não envia `owner_id` (vem de `auth.uid()`); remova a policy no SQL e veja a lista esvaziar (RLS ligada sem policy nega tudo), depois desligue a RLS para ver o vazamento que o capítulo alerta.

---

## 7. Go e Rust no backend

| Linguagem | Pontos fortes | Quando vale | Quando evitar |
|---|---|---|---|
| Go | Binário único, concorrência simples, baixo consumo, curva suave | APIs de alto volume, gateways, serviços de streaming, equipes enxutas | Domínio muito rico em regras e abstrações |
| Rust | Segurança de memória, desempenho máximo, sem GC | Processamento pesado, latência crítica, componentes compartilhados via FFI | Prazos curtos, equipe sem experiência |
| Node (NestJS) | Ecossistema, mesmo TypeScript do front web | CRUD e integrações rápidas | CPU intensiva |
| Dart | Mesma linguagem do app, modelos compartilhados | Times Flutter pequenos, BFF simples | Ecossistema menor |

Para o app Flutter o contrato é o mesmo (HTTP/JSON ou gRPC). Trocar de linguagem no servidor não muda o cliente se o OpenAPI for respeitado. Rust também aparece dentro do app via `flutter_rust_bridge` para lógica pesada, assunto de outro capítulo.

---

## 8. Dart no servidor

Vantagens: um único idioma, pacote de modelos compartilhado entre app e servidor, `json_serializable` nos dois lados. Limitações: ecossistema menor de drivers e menos mão de obra.

| Framework | Perfil |
|---|---|
| Shelf | Base minimalista (middlewares e handlers), da equipe Dart |
| Dart Frog | Rotas por sistema de arquivos, middlewares, hot reload; mantido por Very Good Ventures |
| Serverpod | Framework completo com ORM e geração de cliente Dart |

Dart Frog (confira a versão atual):

```bash
dart pub global activate dart_frog_cli
dart_frog create tasks_server
cd tasks_server && dart_frog dev
```

```dart
// routes/v1/tasks/index.dart
import 'dart:io';
import 'package:dart_frog/dart_frog.dart';

Future<Response> onRequest(RequestContext context) async {
  return switch (context.request.method) {
    HttpMethod.get => _list(context),
    HttpMethod.post => _create(context),
    _ => Response(statusCode: HttpStatus.methodNotAllowed),
  };
}

Response _list(RequestContext context) {
  final repo = context.read<TaskRepository>();
  return Response.json(body: {'data': repo.all().map((t) => t.toJson()).toList()});
}

Future<Response> _create(RequestContext context) async {
  final body = await context.request.json() as Map<String, dynamic>;
  final title = body['title'];
  if (title is! String || title.isEmpty) {
    return Response.json(statusCode: 422, body: {'code': 'VALIDATION_FAILED'});
  }
  final task = context.read<TaskRepository>().add(title);
  return Response.json(statusCode: 201, body: task.toJson());
}
```

Deploy: `dart_frog build` gera um Dockerfile pronto. Dart compila para executável nativo (`dart compile exe`), com inicialização rápida.

### Mini-projeto: API de tarefas com shelf

Objetivo: API mínima em Dart puro com `shelf` e `shelf_router`, com middleware que converte falhas em JSON padronizado; roda sem Flutter e pode importar o mesmo pacote de modelos do app.

```yaml
# pubspec.yaml
name: tasks_shelf
environment: { sdk: ^3.5.0 }
dependencies:
  shelf: ^1.4.0
  shelf_router: ^1.1.0
```

```dart
// bin/server.dart
import 'dart:convert';
import 'dart:io';
import 'package:shelf/shelf.dart';
import 'package:shelf/shelf_io.dart' as io;
import 'package:shelf_router/shelf_router.dart';

final _tasks = <String, Map<String, dynamic>>{};
var _seq = 0; // demo: em produção use UUID

Response _json(Object body, {int status = 200}) => Response(
      status,
      body: jsonEncode(body),
      headers: {'content-type': 'application/json'},
    );

Response _problem(int status, String code) => _json({'status': status, 'code': code}, status: status);

Middleware problems() => (inner) => (req) async {
      try {
        return await inner(req);
      } on FormatException {
        return _problem(400, 'BAD_REQUEST');
      } catch (e, s) {
        stderr.writeln('$e\n$s');
        return _problem(500, 'INTERNAL');
      }
    };

Future<void> main() async {
  final router = Router()
    ..get('/v1/tasks', (Request req) => _json({'data': _tasks.values.toList()}))
    ..post('/v1/tasks', (Request req) async {
      final body = jsonDecode(await req.readAsString());
      final title = body is Map ? body['title'] : null;
      if (title is! String || title.isEmpty) return _problem(422, 'VALIDATION_FAILED');
      final id = '${++_seq}';
      return _json(_tasks[id] = {'id': id, 'title': title, 'done': false}, status: 201);
    })
    ..post('/v1/tasks/<id>/complete', (Request req, String id) {
      final task = _tasks[id];
      if (task == null) return _problem(404, 'TASK_NOT_FOUND');
      task['done'] = true;
      return _json(task);
    });

  final handler = const Pipeline()
      .addMiddleware(logRequests())
      .addMiddleware(problems())
      .addHandler(router.call);

  final server = await io.serve(handler, InternetAddress.anyIPv4, 8081);
  print('http://localhost:${server.port}');
}
```

Como rodar: `dart pub get && dart run bin/server.dart` e:

```bash
curl -i -X POST localhost:8081/v1/tasks -H 'Content-Type: application/json' -d '{"title":"Comprar café"}'
curl -i -X POST localhost:8081/v1/tasks/1/complete
curl -i -X POST localhost:8081/v1/tasks -d '{oops'
curl localhost:8081/v1/tasks
```

O que observar: o JSON inválido cai no middleware e vira 400 padronizado em vez de derrubar a requisição; o `logRequests` imprime cada chamada; `dart compile exe bin/server.dart -o server` gera um binário único para o Dockerfile. O app consome com o mesmo `TasksApi` das seções anteriores, apontando `API_URL` para a porta 8081.

---

## 9. BFF – Backend for Frontend

Um BFF é uma camada de API feita sob medida para um cliente, que agrega serviços internos e devolve exatamente o que a tela precisa.

| Problema sem BFF | Solução com BFF |
|---|---|
| App faz 5 chamadas para montar a home | Uma chamada `/home` agregada |
| Serviços internos expõem campos demais | BFF filtra e renomeia |
| Credenciais de terceiros no app | BFF guarda as chaves |
| Versões de app diferentes | BFF adapta respostas por versão |

```typescript
// BFF: agrega perfil, tarefas e notificações em paralelo
@Get('home')
async home(@Req() req) {
  const [user, tasks, unread] = await Promise.all([
    this.users.get(req.user.sub),
    this.tasks.listOpen(req.user.sub, 5),
    this.notifications.countUnread(req.user.sub),
  ]);
  return { user: { name: user.name, avatar: user.avatarUrl }, tasks, unread };
}
```

Use quando há vários serviços ou clientes distintos (mobile e web). Evite em sistemas pequenos: é mais um componente para manter. Proteja a latência com timeouts por serviço e resposta parcial (a home carrega mesmo se "notificações" falhar).

### Mini-projeto: BFF home com resposta parcial

Objetivo: endpoint `GET /v1/home` em NestJS que agrega três serviços internos em paralelo, com timeout individual; só o serviço de usuário é essencial, os demais degradam para um valor padrão e a resposta indica que veio parcial.

```typescript
// src/home/clients.ts  (Node 18+, fetch nativo)
async function getJson<T>(url: string, ms: number): Promise<T> {
  const res = await fetch(url, { signal: AbortSignal.timeout(ms) });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.json() as Promise<T>;
}

const USERS = process.env.USERS_URL ?? 'http://localhost:4001';
const TASKS = process.env.TASKS_URL ?? 'http://localhost:4002';
const NOTIFS = process.env.NOTIFS_URL ?? 'http://localhost:4003';

export const services = {
  user: (id: string) => getJson<{ name: string; avatarUrl: string }>(`${USERS}/users/${id}`, 1500),
  openTasks: (id: string) => getJson<{ id: string; title: string }[]>(`${TASKS}/users/${id}/tasks?open=1&limit=5`, 800),
  unread: (id: string) => getJson<{ count: number }>(`${NOTIFS}/users/${id}/unread`, 800),
};
```

```typescript
// src/home/home.controller.ts
import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { services } from './clients';

@Controller({ path: 'home', version: '1' })
@UseGuards(AuthGuard('jwt'))
export class HomeController {
  @Get()
  async home(@Req() req) {
    const uid: string = req.user.sub;
    const [user, tasks, unread] = await Promise.allSettled([
      services.user(uid),
      services.openTasks(uid),
      services.unread(uid),
    ]);
    if (user.status === 'rejected') throw user.reason; // essencial: vira 5xx padronizado
    return {
      user: { name: user.value.name, avatar: user.value.avatarUrl },
      tasks: tasks.status === 'fulfilled' ? tasks.value : [],
      unread: unread.status === 'fulfilled' ? unread.value.count : null,
      partial: tasks.status === 'rejected' || unread.status === 'rejected',
    };
  }
}
```

```dart
class HomeData {
  HomeData.fromJson(Map<String, dynamic> j)
      : name = j['user']['name'] as String,
        tasks = [for (final t in j['tasks'] as List) t['title'] as String],
        unread = j['unread'] as int?,
        partial = j['partial'] as bool;
  final String name;
  final List<String> tasks;
  final int? unread; // null = indisponível, não "zero"
  final bool partial;
}

// na AppBar
Badge(
  isLabelVisible: (home.unread ?? 0) > 0,
  label: Text('${home.unread}'),
  child: const Icon(Icons.notifications),
)
// aviso discreto quando home.partial == true: "Alguns dados não carregaram"
```

Como rodar: suba três servidores simples nas portas 4001, 4002 e 4003 (podem ser `npx json-server` ou o servidor Express da seção 2 adaptado), inicie o BFF com o guard JWT do mini-projeto da seção 5 e chame `curl localhost:3000/v1/home -H "Authorization: Bearer $TOKEN"`.

O que observar: com tudo no ar, `partial` é `false`; derrube o serviço de notificações e a home ainda responde 200 com `unread: null` e `partial: true`; derrube o de usuários e a resposta passa a ser erro. O app faz uma chamada em vez de três.

---

## 10. Push notifications com FCM

Fluxo: o app obtém o token FCM, envia ao backend, que dispara mensagens pela API HTTP v1 do FCM usando o Firebase Admin SDK.

App (pacotes `firebase_messaging` e `flutter_local_notifications`; confira as versões atuais):

```dart
final messaging = FirebaseMessaging.instance;

Future<void> setupPush(TasksApi api) async {
  final settings = await messaging.requestPermission(); // iOS e Android 13+
  if (settings.authorizationStatus == AuthorizationStatus.denied) return;

  final token = await messaging.getToken();
  if (token != null) await api.registerDevice(token);
  messaging.onTokenRefresh.listen(api.registerDevice);

  FirebaseMessaging.onMessage.listen((m) {
    // app em primeiro plano: mostre notificação local ou atualize o estado
  });
  FirebaseMessaging.onMessageOpenedApp.listen((m) {
    // usuário tocou na notificação: navegue para m.data['route']
  });
}

@pragma('vm:entry-point')
Future<void> firebaseBackgroundHandler(RemoteMessage m) async {
  await Firebase.initializeApp();
}
// em main(): FirebaseMessaging.onBackgroundMessage(firebaseBackgroundHandler);
```

| Tipo | Quando | Observação |
|---|---|---|
| `notification` | Texto visível; o sistema exibe sozinho em segundo plano | Menos controle |
| `data` | Lógica no app (sincronizar, abrir tela) | Entrega não garantida no iOS em segundo plano |
| Tópicos | Difusão por assunto | Inscrição via `subscribeToTopic` |

Boas práticas: guarde vários tokens por usuário (um por dispositivo); apague tokens inválidos; no iOS configure a chave APNs no console Firebase; peça permissão no momento certo, não na abertura do app; não envie dados sensíveis no payload.

### Mini-projeto: Registro de dispositivos e envio de push

Objetivo: o app registra o token FCM de cada aparelho; o servidor envia uma notificação a todos os dispositivos do usuário e remove tokens inválidos; tocar na notificação abre a rota indicada.

```javascript
// push-server.js  (npm i express firebase-admin; "type": "module")
// GOOGLE_APPLICATION_CREDENTIALS apontando para a chave de serviço do Firebase
import express from 'express';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

initializeApp({ credential: applicationDefault() });
const devices = new Map(); // userId -> Set<token>; em produção, tabela com índice único no token

const app = express();
app.use(express.json());
// demo: o usuário vem do cabeçalho; em produção, do JWT
app.use((req, _res, next) => { req.userId = req.get('x-user-id') ?? 'u1'; next(); });

app.post('/v1/devices', (req, res) => {
  const { token } = req.body ?? {};
  if (typeof token !== 'string' || !token) return res.status(422).json({ code: 'VALIDATION_FAILED' });
  if (!devices.has(req.userId)) devices.set(req.userId, new Set());
  devices.get(req.userId).add(token);
  res.sendStatus(204);
});

const DEAD = ['messaging/registration-token-not-registered', 'messaging/invalid-registration-token'];

async function notifyUser(userId, title, body, route) {
  const tokens = [...(devices.get(userId) ?? [])];
  if (!tokens.length) return { sent: 0 };
  const r = await getMessaging().sendEachForMulticast({
    tokens,
    notification: { title, body },
    data: { route },
  });
  r.responses.forEach((x, i) => {
    if (!x.success && DEAD.includes(x.error?.code)) devices.get(userId).delete(tokens[i]);
  });
  return { sent: r.successCount, failed: r.failureCount };
}

app.post('/v1/tasks/:id/remind', async (req, res) => {
  res.json(await notifyUser(req.userId, 'Tarefa vencendo', 'Toque para abrir', `/tasks/${req.params.id}`));
});

app.listen(3000);
```

App (complementa o `setupPush` da seção; o roteador é um `GoRouter` global):

```dart
Future<void> registerDevice(Dio dio, String token) =>
    dio.post('/v1/devices', data: {'token': token});

Future<void> wirePushNavigation(GoRouter router) async {
  // app fechado: a notificação que o abriu
  final initial = await FirebaseMessaging.instance.getInitialMessage();
  if (initial?.data['route'] != null) router.go(initial!.data['route'] as String);

  // app em segundo plano: usuário tocou
  FirebaseMessaging.onMessageOpenedApp.listen((m) {
    final route = m.data['route'] as String?;
    if (route != null) router.go(route);
  });
}
```

Como rodar: configure o Firebase no app (`flutterfire configure`), rode o app em um aparelho real ou emulador com Google Play, chame `registerDevice` com o token e dispare:

```bash
curl -X POST localhost:3000/v1/tasks/42/remind -H 'x-user-id: u1'
```

O que observar: com o app em segundo plano a notificação aparece e o toque abre `/tasks/42`; registrar dois aparelhos no mesmo usuário entrega nos dois (`sent: 2`); desinstale o app em um deles e, após o próximo envio, o token morto sai do conjunto.

---

## 11. Docker Compose para desenvolvimento

Suba a API, o banco e o cache com um comando. O emulador Android acessa o host em `10.0.2.2`; o simulador iOS usa `localhost`.

```yaml
# docker-compose.yml
services:
  api:
    build: .
    ports: ["3000:3000"]
    environment:
      DATABASE_URL: postgres://app:app@db:5432/tasks
      REDIS_URL: redis://cache:6379
      JWT_SECRET: dev-only-secret
    depends_on:
      db: { condition: service_healthy }
    volumes: [".:/app", "/app/node_modules"]
    command: npm run start:dev
  db:
    image: postgres:16
    environment: { POSTGRES_USER: app, POSTGRES_PASSWORD: app, POSTGRES_DB: tasks }
    ports: ["5432:5432"]
    volumes: ["pgdata:/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d tasks"]
      interval: 5s
      retries: 10
  cache:
    image: redis:7-alpine
    ports: ["6379:6379"]
volumes:
  pgdata:
```

Configurando a URL base no Flutter por ambiente:

```dart
const baseUrl = String.fromEnvironment('API_URL', defaultValue: 'http://10.0.2.2:3000');
// flutter run --dart-define=API_URL=http://192.168.0.10:3000
```

Android bloqueia HTTP sem TLS por padrão em releases; para desenvolvimento use `android:usesCleartextTraffic="true"` apenas no manifesto de debug. No iOS, exceções de ATS também só em debug.

### Mini-projeto: Stack local com migração automática

Objetivo: um `docker compose up` que entrega Postgres já com o esquema e dados de exemplo, mais uma interface web (Adminer) para inspecionar, e o app apontando para a máquina host.

```text
backend/
├── docker-compose.yml
├── .env
└── db/init/
    ├── 01-schema.sql
    └── 02-seed.sql
```

```yaml
# docker-compose.yml
services:
  db:
    image: postgres:16
    env_file: .env
    ports: ["5432:5432"]
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./db/init:/docker-entrypoint-initdb.d:ro   # roda só na primeira criação do volume
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]
      interval: 5s
      retries: 10
  adminer:
    image: adminer
    ports: ["8080:8080"]
    depends_on:
      db: { condition: service_healthy }
volumes:
  pgdata:
```

```text
# .env
POSTGRES_USER=app
POSTGRES_PASSWORD=app
POSTGRES_DB=tasks
```

```sql
-- db/init/01-schema.sql
create table tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 200),
  done boolean not null default false,
  created_at timestamptz not null default now()
);

-- db/init/02-seed.sql
insert into tasks (title, done) values
  ('Comprar café', false), ('Pagar conta', true), ('Estudar Dart', false);
```

```dart
// o app escolhe o host conforme a plataforma, sem editar código
const _env = String.fromEnvironment('API_URL');
String get baseUrl {
  if (_env.isNotEmpty) return _env;
  return Platform.isAndroid ? 'http://10.0.2.2:3000' : 'http://localhost:3000';
}
```

Como rodar:

```bash
docker compose up -d
docker compose exec db psql -U app -d tasks -c 'select title, done from tasks;'
# Adminer em http://localhost:8080 (sistema PostgreSQL, servidor "db")
docker compose down -v   # apaga o volume e refaz o esquema na próxima subida
```

O que observar: as três tarefas já existem na primeira subida; alterar os `.sql` não tem efeito enquanto o volume `pgdata` existir (por isso o `down -v`); a API em Node ou Dart roda no host na porta 3000 e conecta em `localhost:5432`, e o emulador Android a alcança por `10.0.2.2`.

---

## 12. Projeto: API de tarefas consumida pelo app

Objetivo: API NestJS com login, CRUD de tarefas e paginação por cursor, consumida por um app Flutter com Dio.

### 12.1 Tabela e serviço

```sql
create table users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password_hash text not null
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references users(id) on delete cascade,
  title text not null check (length(title) between 1 and 200),
  done boolean not null default false,
  due_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tasks_owner_created_idx on tasks (owner_id, created_at desc, id desc);
```

```typescript
// tasks.service.ts (com pg)
async list(userId: string, cursor: string | undefined, limit: number) {
  const after = cursor ? JSON.parse(Buffer.from(cursor, 'base64url').toString()) : null;
  const { rows } = await this.db.query(
    `select id, title, done, due_at as "dueAt", created_at as "createdAt"
       from tasks
      where owner_id = $1
        and ($2::timestamptz is null or (created_at, id) < ($2, $3))
      order by created_at desc, id desc
      limit $4`,
    [userId, after?.c ?? null, after?.i ?? null, limit + 1],
  );
  const hasMore = rows.length > limit;
  const data = hasMore ? rows.slice(0, limit) : rows;
  const last = data[data.length - 1];
  const nextCursor = hasMore
    ? Buffer.from(JSON.stringify({ c: last.createdAt, i: last.id })).toString('base64url')
    : null;
  return { data, page: { nextCursor, hasMore } };
}

async complete(userId: string, id: string) {
  const { rows } = await this.db.query(
    `update tasks set done = true, updated_at = now()
      where id = $1 and owner_id = $2 returning id, title, done`, [id, userId]);
  if (!rows[0]) throw new NotFoundException();
  return rows[0];
}
```

O filtro por `owner_id` em toda consulta evita acesso a dados de outros usuários (IDOR).

### 12.2 Repositório no app

O repositório do app usa Dio com `Task.fromJson`, `TasksApi.list(cursor:)` (alimentando o `TasksPager` da seção 2.3), `create` com `Idempotency-Key` e `registerDevice(token)` para o FCM.

### 12.3 Roteiro de execução

1. `docker compose up -d db cache` e rode as migrações SQL.
2. `npm run start:dev` e teste com `curl` ou a coleção gerada do OpenAPI.
3. No app, defina `API_URL` e faça login para obter o par de tokens.
4. Liste, crie e conclua tarefas; derrube o servidor para validar o tratamento de erro e o retry.
5. Adicione o gateway WebSocket para refletir mudanças em outro dispositivo.
6. Ligue o FCM para avisar tarefas vencendo.

Extensões: persistir localmente para uso offline (capítulo sobre offline-first), testes de contrato contra o OpenAPI e CI que sobe o compose e roda os testes de integração.

---

## 13. Erros comuns

| Erro | Consequência | Correção |
|---|---|---|
| Confiar na validação do app | Dados inválidos e brechas | Valide sempre no servidor (DTOs) |
| Mudar o contrato sem versão | Apps antigos quebram | Versione e só adicione campos opcionais |
| Access token de vida longa | Roubo vira acesso prolongado | 15 min mais refresh rotativo |
| Refresh simultâneo múltiplo | Tokens invalidados mutuamente | `QueuedInterceptor` e fila única |
| Offset em listas grandes | Lentidão e itens repetidos | Paginação por cursor |
| Tabela sem RLS no Supabase | Vazamento total pela chave anon | RLS habilitada e testada |
| Segredos no app | Extraídos do APK | Segredos só no servidor ou BFF |
| Sem índice na consulta paginada | Varredura completa | Índice composto na ordem da consulta |
| Retry em POST sem idempotência | Duplicidade | `Idempotency-Key` |
| HTTP em produção | Interceptação | TLS sempre, com pinning se necessário |
| Token FCM único por usuário | Só um dispositivo recebe | Um registro por dispositivo |

---

## 14. Checklist

- [ ] Contrato definido em OpenAPI e versionado (`/v1`), com política de "versão mínima" do app.
- [ ] Erros padronizados com `code` estável e `traceId`.
- [ ] Paginação por cursor nas listas que crescem.
- [ ] Validação no servidor com whitelist de campos.
- [ ] JWT de curta duração, refresh rotativo guardado como hash, rate limit no login.
- [ ] Tokens no app em armazenamento seguro; refresh sem corrida.
- [ ] Autorização por recurso (dono) em toda consulta, ou RLS habilitada e testada.
- [ ] WebSocket com autenticação, ping/pong e reconexão com backoff e resincronização.
- [ ] FCM com token por dispositivo, limpeza de tokens inválidos e permissão pedida no momento certo.
- [ ] Docker Compose reproduzindo API, banco e cache localmente.
- [ ] Escolha entre BaaS, API própria e BFF justificada pelo requisito, não por moda.
- [ ] Versões dos pacotes e imagens conferidas antes de adotar.
