# Streams e Tempo Real em Node.js – Guia Exaustivo para Estudo

## Índice

1. [Streams: Fundamentos](#1-streams-fundamentos)
2. [Readable, Writable, Transform e Duplex](#2-readable-writable-transform-e-duplex)
3. [Pipeline e Backpressure](#3-pipeline-e-backpressure)
4. [Object Mode e Processamento de Arquivos Grandes](#4-object-mode-e-processamento-de-arquivos-grandes)
5. [WebSocket Puro com ws](#5-websocket-puro-com-ws)
6. [Socket.IO](#6-socketio)
7. [Server-Sent Events (SSE)](#7-server-sent-events-sse)
8. [Autenticação em Conexões Realtime](#8-autenticação-em-conexões-realtime)
9. [Reconexão e Heartbeat](#9-reconexão-e-heartbeat)
10. [Quando Escolher Cada Um](#10-quando-escolher-cada-um)

---

## 1. Streams: Fundamentos

### Por que streams?

* Processam dados em pedaços (chunks), sem carregar tudo em memória.
* Memória constante: um arquivo de 10 GB usa o mesmo RAM que um de 10 MB.
* Começam a entregar resultado antes de terminar a leitura (menor latência).
* São a base de `fs`, `http`, `net`, `zlib`, `crypto` e do `fetch` (Web Streams).

### Os quatro tipos

| Tipo        | Função                          | Exemplo                       |
| ----------- | ------------------------------- | ----------------------------- |
| `Readable`  | Fonte de dados                  | `fs.createReadStream`, `req`  |
| `Writable`  | Destino de dados                | `fs.createWriteStream`, `res` |
| `Duplex`    | Lê e escreve, canais separados  | `net.Socket`, WebSocket       |
| `Transform` | Duplex que transforma o dado    | `zlib.createGzip()`           |

---

## 2. Readable, Writable, Transform e Duplex

### Readable customizado

```typescript
import { Readable } from 'node:stream';

// Forma mais simples: a partir de um generator
const numeros = Readable.from(
  (async function* () {
    for (let i = 1; i <= 5; i++) yield `${i}\n`;
  })(),
);

// Forma de classe: quando precisa controlar _read
class Contador extends Readable {
  private atual = 0;
  constructor(private readonly max: number) {
    super();
  }
  _read() {
    this.atual++;
    this.push(this.atual > this.max ? null : Buffer.from(`${this.atual}\n`));
  }
}
```

* `push(null)` sinaliza fim do stream.
* `_read` é chamado quando o consumidor quer mais dados.
* `push()` retorna `false` quando o buffer interno encheu: pare de produzir.

### Writable customizado

```typescript
import { Writable } from 'node:stream';

class BancoWritable extends Writable {
  constructor(private readonly db: { insert(row: unknown): Promise<void> }) {
    super({ objectMode: true, highWaterMark: 100 });
  }
  _write(row: unknown, _enc: BufferEncoding, cb: (err?: Error | null) => void) {
    this.db.insert(row).then(() => cb(), cb);
  }
}
```

* O `callback` só deve ser chamado quando o chunk foi realmente processado.
* Chamar o callback com erro destrói o stream.
* `_final(cb)` roda antes do `finish`: use para flush de lote pendente.
* `_writev` permite receber vários chunks de uma vez (inserts em batch).

### Transform

```typescript
import { Transform } from 'node:stream';

const maiusculas = new Transform({
  transform(chunk: Buffer, _enc, cb) {
    cb(null, chunk.toString().toUpperCase());
  },
});
```

* `_flush(cb)` roda no fim: emita aqui o que ficou acumulado.
* Um chunk de bytes pode cortar linhas e caracteres UTF-8 ao meio; nunca assuma que chunk é uma linha (use `node:readline`).
* `Duplex` tem leitura e escrita independentes (ex.: `net.Socket`); `Transform` é o Duplex em que a saída deriva da entrada.

---

## 3. Pipeline e Backpressure

### O que é backpressure

* Produtor mais rápido que o consumidor faz o buffer crescer sem limite.
* Backpressure é o mecanismo para o consumidor dizer "devagar".
* `writable.write(chunk)` retorna `false` quando o buffer passou do `highWaterMark`.
* Ao receber `false`, o produtor deve esperar o evento `drain`.

### Respeitando backpressure manualmente

```typescript
import { once } from 'node:events';
import type { Writable } from 'node:stream';

async function escreverMuitos(out: Writable, linhas: Iterable<string>) {
  for (const linha of linhas) {
    if (!out.write(linha + '\n')) await once(out, 'drain');
  }
  out.end();
}
```

### pipeline

```typescript
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';
import { createReadStream, createWriteStream } from 'node:fs';

try {
  await pipeline(
    createReadStream('dados.json'),
    createGzip(),
    createWriteStream('dados.json.gz'),
  );
} catch (err) {
  // qualquer etapa que falhou: todas já foram destruídas
}
```

* Propaga erros e destrói todos os streams.
* Resolve quando o último Writable emite `finish`.
* Suporta `AbortSignal`:

```typescript
const ac = new AbortController();
setTimeout(() => ac.abort(), 5_000);

await pipeline(origem, transformacao, destino, { signal: ac.signal });
```

---

## 4. Object Mode e Processamento de Arquivos Grandes

### Object mode

```typescript
import { Transform } from 'node:stream';

const parseJson = new Transform({
  readableObjectMode: true, // saída em objetos
  transform(chunk, _enc, cb) {
    try {
      cb(null, JSON.parse(chunk.toString()));
    } catch (e) {
      cb(e as Error);
    }
  },
});
```

* `objectMode: true` permite passar qualquer valor JS (exceto `null`) como chunk.
* `readableObjectMode` e `writableObjectMode` configuram cada lado separadamente (bytes in, objetos out).
* `highWaterMark` conta objetos, não bytes.

### Importando um CSV de milhões de linhas

```typescript
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { Readable, Transform, Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

type Pedido = { id: string; valor: number };

const linhas = createInterface({
  input: createReadStream('pedidos.csv'),
  crlfDelay: Infinity,
});

const paraObjeto = new Transform({
  objectMode: true,
  transform(linha: string, _enc, cb) {
    const [id, valor] = linha.split(',');
    if (!id || Number.isNaN(Number(valor))) return cb(); // descarta inválidas
    cb(null, { id, valor: Number(valor) } satisfies Pedido);
  },
});

// Escreve em lotes de 1000: um INSERT por lote, não por linha
class LoteWritable extends Writable {
  private lote: Pedido[] = [];
  constructor(private readonly salvar: (l: Pedido[]) => Promise<void>) {
    super({ objectMode: true });
  }
  _write(p: Pedido, _e: BufferEncoding, cb: (e?: Error | null) => void) {
    this.lote.push(p);
    if (this.lote.length < 1000) return cb();
    const lote = this.lote;
    this.lote = [];
    this.salvar(lote).then(() => cb(), cb);
  }
  _final(cb: (e?: Error | null) => void) {
    if (!this.lote.length) return cb();
    this.salvar(this.lote).then(() => cb(), cb);
  }
}

await pipeline(
  Readable.from(linhas),
  paraObjeto,
  new LoteWritable((lote) => inserirPedidos(lote)),
);
```

* Memória limitada a um lote, mesmo com bilhões de linhas.
* Se o banco ficar lento, o `cb` demora, o buffer enche e a leitura do arquivo pausa.

### Processamento concorrente controlado

```typescript
import { Readable } from 'node:stream';

await Readable.from(ids)
  .map((id) => buscarNaApi(id), { concurrency: 8 })
  .filter((r) => r.ativo)
  .forEach((r) => salvar(r));
```

* Os operadores `map`, `filter`, `forEach`, `take`, `drop`, `toArray` e `flatMap` existem em `Readable`.
* `concurrency` limita quantas chamadas rodam em paralelo, respeitando backpressure.
* Evite `toArray()` em fontes grandes: carrega tudo na memória.

---

## 5. WebSocket Puro com ws

### Servidor básico

```typescript
import { WebSocketServer, WebSocket } from 'ws';

const wss = new WebSocketServer({ port: 8080, maxPayload: 64 * 1024 });

wss.on('connection', (ws, req) => {
  ws.on('message', (raw, isBinary) => {
    if (isBinary) return ws.close(1003, 'Somente texto');
    let msg: { tipo: string; dados?: unknown };
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return ws.close(1007, 'JSON inválido');
    }
    ws.send(JSON.stringify({ tipo: 'eco', dados: msg.dados }));
  });

  ws.on('error', (err) => console.error('ws error', err));
  ws.on('close', (code, reason) => console.log('fechou', code, reason.toString()));
});
```

* Defina `maxPayload`: o padrão é 100 MiB.
* Sempre registre `error` no socket, senão o erro derruba o processo.
* Valide cada mensagem (ex.: com Zod) como qualquer entrada externa.

### Backpressure em WebSocket

```typescript
if (ws.bufferedAmount > 1_000_000) {
  // cliente lento: descarte, agregue ou desconecte
  ws.terminate();
} else {
  ws.send(payload);
}
```

* `ws.send` não bloqueia: se o cliente é lento, o buffer cresce na memória do servidor.
* Monitore `bufferedAmount` em feeds de alta frequência (cotações, telemetria).

---

## 6. Socket.IO

### O que adiciona sobre WebSocket puro

* Rooms e namespaces nativos.
* Acknowledgements (callback de resposta por evento).
* Reconexão automática com backoff e buffer de mensagens do cliente.
* Fallback para HTTP long-polling.
* Adapters para escalar horizontalmente.
* Connection State Recovery (recupera eventos perdidos em quedas curtas).

> Não é WebSocket puro: clientes precisam usar a lib Socket.IO.

### Servidor básico tipado

```typescript
import { createServer } from 'node:http';
import { Server } from 'socket.io';

interface ClienteParaServidor {
  'chat:enviar': (texto: string, ack: (res: { ok: boolean; id?: string }) => void) => void;
  'sala:entrar': (sala: string) => void;
}
interface ServidorParaCliente {
  'chat:mensagem': (m: { id: string; de: string; texto: string }) => void;
}
interface DadosSocket {
  userId: string;
}

const httpServer = createServer();
const io = new Server<ClienteParaServidor, ServidorParaCliente, {}, DadosSocket>(httpServer, {
  cors: { origin: ['https://app.exemplo.com'], credentials: true },
  maxHttpBufferSize: 1e5,
  connectionStateRecovery: { maxDisconnectionDuration: 2 * 60 * 1000 },
});

io.on('connection', (socket) => {
  socket.on('sala:entrar', (sala) => socket.join(`sala:${sala}`));

  socket.on('chat:enviar', async (texto, ack) => {
    if (typeof texto !== 'string' || texto.length > 2000) return ack({ ok: false });
    const msg = await salvarMensagem(socket.data.userId, texto);
    io.to('sala:geral').emit('chat:mensagem', msg);
    ack({ ok: true, id: msg.id });
  });
});

httpServer.listen(3000);
```

* Os generics dão tipagem para `emit`/`on` nos dois sentidos.
* Defina `cors` explicitamente; nunca `origin: '*'` com credenciais.
* Valide o payload de cada evento: o tipo TypeScript não existe em runtime.

### Rooms

```typescript
socket.join('pedido:123');            // entra
socket.leave('pedido:123');           // sai
io.to('pedido:123').emit('status', 'enviado');            // todos na sala
socket.to('pedido:123').emit('status', 'visto');          // todos menos o próprio socket
io.to('a').to('b').emit('x', 1);                          // união de salas
io.in('pedido:123').fetchSockets();                       // lista sockets
io.in('usuario:42').disconnectSockets();                  // derruba conexões
```

* Room é um conceito só do servidor: o cliente não sabe em quais está.
* Cada socket já entra automaticamente numa room com o próprio `socket.id`.
* Padrão útil: uma room por usuário (`usuario:${id}`) para notificar em todos os dispositivos dele.
* Nunca deixe o cliente escolher qualquer room: autorize o `join` no servidor.

```typescript
socket.on('sala:entrar', async (sala) => {
  if (!(await podeAcessarSala(socket.data.userId, sala))) return;
  socket.join(`sala:${sala}`);
});
```

### Namespaces

```typescript
const admin = io.of('/admin');

admin.use((socket, next) => {
  if (socket.data.role !== 'admin') return next(new Error('forbidden'));
  next();
});

admin.on('connection', (socket) => {
  socket.emit('stats', coletarStats());
});
```

```typescript
// cliente
import { io } from 'socket.io-client';
const adminSocket = io('https://api.exemplo.com/admin', { auth: { token } });
```

* Namespaces separam responsabilidades (`/chat`, `/admin`, `/notificacoes`) numa mesma conexão física.
* Cada namespace tem seus próprios middlewares, eventos e rooms.
* Não use namespace por usuário ou por sala: para isso existe room.

### Acknowledgements

```typescript
// servidor chamando o cliente, com timeout
try {
  const resposta = await socket.timeout(5000).emitWithAck('confirmar', { id: 1 });
} catch {
  // cliente não respondeu a tempo
}
```

```typescript
// cliente com ack e timeout
const res = await socket.timeout(5000).emitWithAck('chat:enviar', 'olá');
```

* Ack transforma evento em request/response sobre o socket.
* Sempre use `timeout`; sem ele a Promise pode ficar pendente para sempre.
* Para entrega crítica, ack + persistência no servidor: ack é confirmação de recebimento, não de processamento por quem leu.

### Escala horizontal com adapter Redis

Problema: com 2 instâncias, `io.to('sala').emit()` só alcança os sockets da instância que chamou.

```typescript
import { createClient } from 'redis';
import { createAdapter } from '@socket.io/redis-adapter';

const pub = createClient({ url: process.env.REDIS_URL });
const sub = pub.duplicate();
await Promise.all([pub.connect(), sub.connect()]);

io.adapter(createAdapter(pub, sub));
```

* O adapter propaga emits, joins e `fetchSockets` entre instâncias via Redis Pub/Sub.
* Com Redis Cluster ou alto volume, use o adapter sharded (`@socket.io/redis-adapter` com `createShardedAdapter`).
* Emitir de fora do Socket.IO (workers, filas): `@socket.io/redis-emitter`.

```typescript
import { Emitter } from '@socket.io/redis-emitter';

const emitter = new Emitter(pub);
emitter.to('usuario:42').emit('notificacao', { texto: 'Pedido enviado' });
```

* Atrás de load balancer sem sticky sessions, force `transports: ['websocket']` no cliente. Com long-polling, o LB precisa de sticky session (hash por IP ou cookie), senão o handshake falha.

```typescript
const socket = io(url, { transports: ['websocket'] });
```

* Redis Pub/Sub é at-most-once: mensagem perdida durante queda não é reenviada. Para entrega garantida, persista e deixe o cliente ressincronizar ao reconectar.

---

## 7. Server-Sent Events (SSE)

### O que é

* Stream unidirecional servidor → cliente sobre HTTP comum (`text/event-stream`).
* O browser reconecta sozinho e reenvia `Last-Event-ID`.
* Passa por proxies e HTTP/2 sem configuração especial; sem upgrade de protocolo.
* Somente texto (UTF-8).

### Endpoint SSE em Express

```typescript
import express from 'express';

const app = express();
const clientes = new Set<express.Response>();

app.get('/eventos', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no', // desliga buffer do nginx
  });
  res.write('retry: 3000\n\n'); // intervalo de reconexão sugerido

  clientes.add(res);
  const hb = setInterval(() => res.write(': ping\n\n'), 25_000); // heartbeat

  req.on('close', () => {
    clearInterval(hb);
    clientes.delete(res);
  });
});

function emitir(evento: string, dado: unknown, id?: string) {
  const msg =
    (id ? `id: ${id}\n` : '') + `event: ${evento}\n` + `data: ${JSON.stringify(dado)}\n\n`;
  for (const res of clientes) res.write(msg);
}
```

* Formato: linhas `campo: valor`, mensagem termina com linha em branco.
* Linha começando com `:` é comentário, ótima para heartbeat.
* `data` com várias linhas: repita `data:` por linha.
* Não aplique `compression()` neste endpoint, ou faça flush a cada escrita.

### Cliente

```typescript
const es = new EventSource('/eventos', { withCredentials: true });
es.addEventListener('pedido', (e) => console.log(JSON.parse(e.data)));
```

* `EventSource` não aceita headers customizados: use cookie ou `fetch` com streaming.

---

## 8. Autenticação em Conexões Realtime

### Princípios

* Autentique no handshake, antes de aceitar a conexão ou entrar em qualquer room.
* Resolva identidade e permissões no servidor; nunca confie em `userId` enviado pelo cliente.
* Reautorize ações sensíveis por evento (entrar em sala, enviar mensagem).
* Valide `Origin` para evitar Cross-Site WebSocket Hijacking (CSWSH): o browser envia cookies no handshake, e WebSocket não tem CORS.

### ws: token no handshake

O browser não manda `Authorization` em `new WebSocket()`. Opções:

| Estratégia                          | Observação                                              |
| ----------------------------------- | ------------------------------------------------------- |
| Cookie `HttpOnly` de sessão         | Simples, exige checar `Origin` (CSWSH)                  |
| Ticket de uso único na query string | Recomendado com JWT: não vaza token longo em logs       |
| Token em `Sec-WebSocket-Protocol`   | Funciona, mas é um uso fora do propósito do header      |
| Primeira mensagem com o token       | Conexão fica aberta sem auth até chegar: limite o tempo |

Ticket de uso único:

```typescript
// 1. API HTTP autenticada emite o ticket (TTL curto, uso único)
app.post('/ws/ticket', requireAuth, async (req, res) => {
  const ticket = randomUUID();
  await redis.set(`ws:ticket:${ticket}`, req.user.id, 'EX', 30);
  res.json({ ticket });
});

// 2. Upgrade consome o ticket
server.on('upgrade', async (req, socket, head) => {
  try {
    const url = new URL(req.url!, 'http://x');
    const origin = req.headers.origin;
    if (!origin || !ORIGENS_PERMITIDAS.includes(origin)) throw new Error('origin');

    const userId = await redis.getdel(`ws:ticket:${url.searchParams.get('ticket')}`);
    if (!userId) throw new Error('ticket');

    wss.handleUpgrade(req, socket, head, (ws) => {
      (ws as any).userId = userId;
      wss.emit('connection', ws, req);
    });
  } catch {
    socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
    socket.destroy();
  }
});
```

* O ticket expira em 30 s e é apagado ao usar (`GETDEL`), então vazar na URL tem pouco impacto.

### Socket.IO: auth no handshake

```typescript
// cliente
const socket = io(url, { auth: (cb) => cb({ token: obterAccessToken() }) });
```

```typescript
// servidor
io.use(async (socket, next) => {
  try {
    const payload = await verificarJwt(socket.handshake.auth.token);
    socket.data.userId = payload.sub;
    socket.join(`usuario:${payload.sub}`);
    next();
  } catch {
    next(new Error('unauthorized'));
  }
});
```

* Passar `auth` como função faz o cliente buscar um token novo a cada reconexão.
* O `connect_error` no cliente recebe o erro do `next(err)`: renove o token e tente de novo.

---

## 9. Reconexão e Heartbeat

### ws: ping/pong no servidor

```typescript
const vivo = new WeakSet<WebSocket>();

wss.on('connection', (ws) => {
  vivo.add(ws);
  ws.on('pong', () => vivo.add(ws));
});

const intervalo = setInterval(() => {
  for (const ws of wss.clients) {
    if (!vivo.has(ws)) return ws.terminate(); // não respondeu ao ping anterior
    vivo.delete(ws);
    ws.ping();
  }
}, 30_000);

wss.on('close', () => clearInterval(intervalo));
```

* Pings do protocolo são respondidos automaticamente com pong pelo browser.
* `terminate()` fecha na hora; `close()` espera o handshake de fechamento.
* O browser não expõe ping/pong à aplicação: se o cliente precisa detectar queda do servidor, use ping de aplicação (`{ tipo: 'ping' }`).

### Socket.IO

```typescript
const io = new Server(httpServer, {
  pingInterval: 25_000,
  pingTimeout: 20_000,
});
```

* O heartbeat já é embutido: o servidor envia ping, o cliente responde pong.
* Se não houver resposta em `pingTimeout`, o servidor fecha com `ping timeout`.

### Reconexão no cliente com ws/WebSocket

```typescript
function conectar(url: string, onMensagem: (d: unknown) => void) {
  let tentativas = 0;
  let ws: WebSocket;
  let fechadoPeloUsuario = false;

  const abrir = () => {
    ws = new WebSocket(url);
    ws.onopen = () => {
      tentativas = 0;
      ressincronizar(); // busca o que foi perdido
    };
    ws.onmessage = (e) => onMensagem(JSON.parse(e.data));
    ws.onclose = () => {
      if (fechadoPeloUsuario) return;
      const base = Math.min(30_000, 1000 * 2 ** tentativas++);
      const jitter = Math.random() * base * 0.3;
      setTimeout(abrir, base + jitter);
    };
  };

  abrir();
  return { fechar: () => { fechadoPeloUsuario = true; ws.close(); } };
}
```

* Backoff exponencial com teto: 1 s, 2 s, 4 s ... 30 s.
* Jitter obrigatório: sem ele, uma queda do servidor causa uma "manada" de reconexões simultâneas (thundering herd).
* Se o servidor fechou com 4401, não reconecte às cegas: renove a credencial primeiro.
* Reconexão não reenvia o que foi perdido: o cliente precisa ressincronizar.

---

## 10. Quando Escolher Cada Um

### Comparativo

| Critério                  | SSE                    | ws (WebSocket puro)         | Socket.IO                          |
| ------------------------- | ---------------------- | --------------------------- | ---------------------------------- |
| Direção                   | Servidor → cliente     | Bidirecional                | Bidirecional                       |
| Protocolo                 | HTTP                   | WebSocket padrão            | Próprio (sobre WS ou polling)      |
| Reconexão automática      | Sim (nativa)           | Você implementa             | Sim                                |
| Rooms / namespaces        | Não                    | Você implementa             | Nativo                             |
| Ack por mensagem          | Não                    | Você implementa             | Nativo                             |
| Binário                   | Não                    | Sim                         | Sim                                |
| Escala horizontal         | Redis Pub/Sub manual   | Redis Pub/Sub manual        | Adapter pronto                     |
| Clientes não-JS           | Qualquer cliente HTTP  | Qualquer cliente WebSocket  | Precisa de lib Socket.IO           |
| Passa por proxy/firewall  | Muito fácil            | Precisa de upgrade          | Fallback para polling              |
| Overhead por mensagem     | Baixo                  | Mínimo                      | Maior (framing próprio)            |

### Regra prática

* **SSE**: notificações, progresso de job, dashboards, feed de eventos, streaming de resposta. O cliente só recebe.
* **ws**: protocolo próprio, binário, IoT, jogos, muitos clientes heterogêneos, necessidade de mínimo overhead e controle total.
* **Socket.IO**: chat, colaboração, apps com salas e presença, quando você quer produtividade e o cliente é seu (web/mobile com a lib).
* **Long-polling / polling comum**: quando a atualização é rara e simplicidade importa mais.

### Resumo

* Streams garantem memória constante: use `pipeline`, respeite backpressure, processe em lotes.
* Realtime é escolha de protocolo + autenticação + reconexão + escala; o protocolo é a parte mais fácil.
* Comece pelo mais simples que atenda: SSE antes de WebSocket, Socket.IO antes de reinventar rooms e acks.
