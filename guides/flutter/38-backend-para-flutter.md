# Backend para Flutter – Guia de Referência

## Índice

- [1. Visão geral e escolha de arquitetura](#1-visão-geral-e-escolha-de-arquitetura)
- [2. REST bem projetado](#2-rest-bem-projetado)
  - [2.1 Contratos e recursos](#21-contratos-e-recursos)
  - [2.2 Versionamento](#22-versionamento)
  - [2.3 Paginação](#23-paginação)
  - [2.4 Erros padronizados](#24-erros-padronizados)
  - [2.5 OpenAPI como fonte da verdade](#25-openapi-como-fonte-da-verdade)
- [3. WebSocket](#3-websocket)
- [4. GraphQL](#4-graphql)
- [5. Node.js com NestJS](#5-nodejs-com-nestjs)
  - [5.1 Módulos, controllers e DTOs](#51-módulos-controllers-e-dtos)
  - [5.2 Autenticação JWT com refresh token](#52-autenticação-jwt-com-refresh-token)
- [6. Firebase vs Supabase](#6-firebase-vs-supabase)
- [7. Go e Rust no backend](#7-go-e-rust-no-backend)
- [8. Dart no servidor](#8-dart-no-servidor)
- [9. BFF – Backend for Frontend](#9-bff--backend-for-frontend)
- [10. Push notifications com FCM](#10-push-notifications-com-fcm)
- [11. Docker Compose para desenvolvimento](#11-docker-compose-para-desenvolvimento)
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
