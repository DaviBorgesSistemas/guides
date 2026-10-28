# Realtime com WebSocket, SSE e MQTT – Guia de Referência

## Índice

- [1. Panorama: qual protocolo escolher](#1-panorama-qual-protocolo-escolher)
- [2. WebSocket no Flutter](#2-websocket-no-flutter)
- [3. Reconexão, heartbeat e estado da conexão](#3-reconexão-heartbeat-e-estado-da-conexão)
- [4. Socket.IO](#4-socketio)
- [5. Server-Sent Events](#5-server-sent-events)
- [6. MQTT: conceitos](#6-mqtt-conceitos)
- [7. MQTT no Flutter com mqtt_client](#7-mqtt-no-flutter-com-mqtt_client)
- [8. Broker MQTT com Docker](#8-broker-mqtt-com-docker)
- [9. Noções de WebRTC](#9-noções-de-webrtc)
- [10. Backend mínimo: gateway WebSocket](#10-backend-mínimo-gateway-websocket)
- [11. Backpressure, debounce e batching](#11-backpressure-debounce-e-batching)
- [12. Segurança e ciclo de vida](#12-segurança-e-ciclo-de-vida)
- [13. Projeto: chat em tempo real](#13-projeto-chat-em-tempo-real)
- [14. Projeto: rastreamento GPS](#14-projeto-rastreamento-gps)
- [15. Projeto: home automation com MQTT](#15-projeto-home-automation-com-mqtt)
- [16. Projeto: cliente de chat resiliente](#16-projeto-cliente-de-chat-resiliente)
- [17. Testes e erros comuns](#17-testes-e-erros-comuns)
- [18. Checklist](#18-checklist)

---

## 1. Panorama: qual protocolo escolher

Polling (consultar a API a cada N segundos) é simples, mas gasta bateria e banda e traz latência alta. Para dados que mudam o tempo todo, o servidor precisa **empurrar** as mudanças.

| Tecnologia | Direção | Transporte | Ponto forte | Ponto fraco |
|---|---|---|---|---|
| Polling / long polling | Cliente puxa | HTTP | Trivial | Latência, desperdício |
| **WebSocket** | Bidirecional | TCP (upgrade HTTP) | Baixa latência, simples | Reconexão e fan-out por sua conta |
| **Socket.IO** | Bidirecional | WebSocket + fallback | Rooms, ack, reconexão prontas | Protocolo próprio |
| **SSE** | Servidor para cliente | HTTP | Simples, reconecta sozinho | Uma direção, só texto |
| **MQTT** | Pub/sub bidirecional | TCP/TLS (ou WebSocket) | Leve, QoS, retain, LWT | Precisa de broker |
| **WebRTC** | P2P | UDP (SRTP/SCTP) | Áudio, vídeo e dados diretos | Sinalização, STUN/TURN |
| Push (FCM/APNs) | Servidor para dispositivo | Plataforma | Acorda o app fechado | Não é canal de baixa latência |

Regra prática: chat e colaboração, WebSocket; telemetria e automação, MQTT; só leitura, SSE; vídeo, WebRTC com sinalização via WebSocket; app fechado, push (FCM/APNs).

Realtime complementa o offline-first (outro capítulo): o canal avisa que há mudança, e o sync incremental busca o que mudou.

---

## 2. WebSocket no Flutter

Pacote: `web_socket_channel` (mobile, web e desktop). Confira a versão atual no pub.dev.

```yaml
dependencies:
  web_socket_channel: ^3.0.0
```

```dart
import 'dart:convert';
import 'package:web_socket_channel/web_socket_channel.dart';

Future<void> demo() async {
  final channel = WebSocketChannel.connect(Uri.parse('wss://api.exemplo.com/ws'));
  await channel.ready; // lança se o handshake falhar

  channel.stream.listen(
    (data) => print('recebido: $data'),
    onError: (e) => print('erro: $e'),
    onDone: () => print('fechado: ${channel.closeCode} ${channel.closeReason}'),
  );

  channel.sink.add(jsonEncode({'type': 'ping'}));
  await channel.sink.close(1000, 'bye');
}
```

Pontos importantes:

- Use sempre `wss://` em produção.
- `channel.ready` evita enviar antes do handshake e permite capturar falha de conexão com `try/catch`.
- O `stream` é **single-subscription**: ouça uma vez e redistribua com `StreamController.broadcast()`.
- Mensagens são `String` (texto) ou `List<int>` (binário).

### 2.1 Mensagens tipadas

Defina um envelope com `type` e `data`, e converta uma vez, em um só lugar.

Converta o JSON em tipos Dart **uma vez**, em um só lugar: um `sealed class WsMessage` com subclasses (`ChatMessage`, `PresenceUpdate`) e uma factory `fromJson` com `switch` sobre `json['type']`.

Tipos desconhecidos viram `UnknownMessage` em vez de exceção: o servidor evolui sem quebrar versões antigas do app.

### Mini-projeto: eco WebSocket

Objetivo: ver o ciclo completo (handshake, envio, recebimento, fechamento) contra um servidor local, sem terceiros.

`server/echo.dart`:

```dart
import 'dart:io';

Future<void> main() async {
  final server = await HttpServer.bind(InternetAddress.anyIPv4, 8080);
  print('eco em ws://localhost:8080');
  await for (final req in server) {
    if (!WebSocketTransformer.isUpgradeRequest(req)) {
      req.response
        ..statusCode = HttpStatus.notFound
        ..close();
      continue;
    }
    final ws = await WebSocketTransformer.upgrade(req);
    ws.listen((m) => ws.add('eco: $m'));
  }
}
```

`lib/main.dart`:

```dart
import 'package:flutter/material.dart';
import 'package:web_socket_channel/web_socket_channel.dart';

void main() => runApp(const MaterialApp(home: EcoPage()));

class EcoPage extends StatefulWidget {
  const EcoPage({super.key});
  @override
  State<EcoPage> createState() => _EcoPageState();
}

class _EcoPageState extends State<EcoPage> {
  // Emulador Android: troque localhost por 10.0.2.2
  final _channel = WebSocketChannel.connect(Uri.parse('ws://localhost:8080'));
  final _ctrl = TextEditingController();
  final _log = <String>[];

  @override
  void initState() {
    super.initState();
    _channel.stream.listen(
      (m) => setState(() => _log.add('< $m')),
      onDone: () => setState(() => _log.add('fechado: ${_channel.closeCode}')),
    );
  }

  @override
  void dispose() {
    _channel.sink.close(1000);
    _ctrl.dispose();
    super.dispose();
  }

  void _send() {
    _channel.sink.add(_ctrl.text);
    setState(() => _log.add('> ${_ctrl.text}'));
    _ctrl.clear();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Eco WebSocket')),
        body: Column(children: [
          Expanded(
            child: ListView(children: [for (final l in _log) ListTile(title: Text(l))]),
          ),
          Padding(
            padding: const EdgeInsets.all(8),
            child: Row(children: [
              Expanded(child: TextField(controller: _ctrl, onSubmitted: (_) => _send())),
              IconButton(onPressed: _send, icon: const Icon(Icons.send)),
            ]),
          ),
        ]),
      );
}
```

Como rodar:

```bash
flutter create eco && cd eco && flutter pub add web_socket_channel
dart server/echo.dart          # terminal 1 (crie a pasta server/)
flutter run -d chrome          # terminal 2
```

O que observar: cada mensagem volta com o prefixo `eco:`; ao parar o servidor aparece `fechado:` com o close code. Sem reconexão, o app fica mudo: é o problema que a próxima seção resolve.

---

## 3. Reconexão, heartbeat e estado da conexão

Conexões móveis caem o tempo todo (troca Wi-Fi/4G, túnel, background). Um cliente robusto precisa de **reconexão com backoff**, **heartbeat** para detectar conexões zumbis e **estado observável**.

```dart
import 'dart:async';
import 'dart:convert';
import 'dart:math';
import 'package:web_socket_channel/web_socket_channel.dart';

enum WsState { disconnected, connecting, connected }

class RealtimeClient {
  RealtimeClient({
    required this.urlBuilder,
    this.pingInterval = const Duration(seconds: 20),
    this.pongTimeout = const Duration(seconds: 10),
  });

  /// Chamado a cada tentativa, para anexar um token atualizado.
  final Future<Uri> Function() urlBuilder;
  final Duration pingInterval;
  final Duration pongTimeout;

  final _messages = StreamController<Map<String, dynamic>>.broadcast();
  final _state = StreamController<WsState>.broadcast();
  WebSocketChannel? _channel;
  StreamSubscription<dynamic>? _sub;
  Timer? _pingTimer, _pongTimer, _reconnectTimer;
  int _attempt = 0;
  bool _manualClose = false;
  WsState _current = WsState.disconnected;

  Stream<Map<String, dynamic>> get messages => _messages.stream;
  Stream<WsState> get state => _state.stream;

  void _setState(WsState s) {
    _current = s;
    _state.add(s);
  }

  Future<void> connect() async {
    if (_current != WsState.disconnected) return;
    _manualClose = false;
    _setState(WsState.connecting);
    try {
      final ch = WebSocketChannel.connect(await urlBuilder());
      await ch.ready.timeout(const Duration(seconds: 10));
      _channel = ch;
      _attempt = 0;
      _setState(WsState.connected);
      _sub = ch.stream.listen(_onData,
          onError: (_) => _onClosed(), onDone: _onClosed, cancelOnError: true);
      _startHeartbeat();
    } catch (_) {
      _onClosed();
    }
  }

  void _onData(dynamic raw) {
    _pongTimer?.cancel(); // qualquer tráfego prova que a conexão está viva
    final json = jsonDecode(raw as String) as Map<String, dynamic>;
    if (json['type'] != 'pong') _messages.add(json);
  }

  void _startHeartbeat() {
    _pingTimer?.cancel();
    _pingTimer = Timer.periodic(pingInterval, (_) {
      send({'type': 'ping'});
      _pongTimer?.cancel();
      _pongTimer = Timer(pongTimeout, () => _channel?.sink.close(4000, 'pong timeout'));
    });
  }

  void send(Map<String, dynamic> message) {
    if (_current == WsState.connected) _channel?.sink.add(jsonEncode(message));
  }

  void _onClosed() {
    _pingTimer?.cancel();
    _pongTimer?.cancel();
    _sub?.cancel();
    _channel = null;
    _setState(WsState.disconnected);
    if (!_manualClose) _scheduleReconnect();
  }

  void _scheduleReconnect() {
    _reconnectTimer?.cancel();
    _attempt++;
    final capMs = min(30000, 500 * pow(2, min(_attempt, 6)).toInt());
    _reconnectTimer = Timer(Duration(milliseconds: Random().nextInt(capMs) + 250), connect);
  }

  /// Desconecta sem fechar os streams (pode reconectar depois).
  Future<void> disconnect() async {
    _manualClose = true;
    _reconnectTimer?.cancel();
    await _channel?.sink.close(1000);
    _onClosed();
  }
}
```

| Aspecto | Decisão |
|---|---|
| Backoff | Exponencial com jitter; teto de 30 s |
| Heartbeat | Ping a cada 15–30 s; derrubar se não houver tráfego em 10 s |
| Token | Recalcular a URL ou header a cada tentativa |
| Fechamento manual | `_manualClose` evita reconectar após `disconnect()` |
| Retomada | Após reconectar, reassinar salas e pedir o que foi perdido |
| Close codes | 1000 normal; códigos 4xxx custom para auth inválida: não reconectar sem renovar o login |

### 3.1 Não perder mensagens na reconexão

WebSocket não entrega nada durante a desconexão. Estratégia padrão:

1. Cada mensagem do servidor carrega um `seq` monotônico por sala.
2. O cliente persiste o último `seq` recebido.
3. Ao reconectar, envia `{"type":"resume","room":"geral","lastSeq":123}`; o servidor reenvia o que faltou (ou o cliente consulta o histórico via REST).

Mensagens enviadas pelo cliente durante a queda vão para uma **fila local** (a outbox do capítulo de offline-first), com `clientMsgId` para deduplicação no servidor.

### Mini-projeto: painel que sobrevive a quedas e conexões zumbis

Objetivo: provocar quedas e silêncio de rede e ver o `RealtimeClient` desta seção reconectar sozinho.

Estrutura: `lib/realtime_client.dart` (copie a classe `RealtimeClient` e o `enum WsState` acima), `lib/main.dart` e `server/flaky.dart`.

`server/flaky.dart` (derruba a conexão a cada 10 s; com `MUDO=1` fica calado e finge estar vivo):

```dart
import 'dart:async';
import 'dart:convert';
import 'dart:io';

Future<void> main() async {
  final mudo = Platform.environment['MUDO'] == '1';
  final server = await HttpServer.bind(InternetAddress.anyIPv4, 8081);
  print('ws://localhost:8081 (mudo=$mudo)');
  await for (final req in server) {
    final ws = await WebSocketTransformer.upgrade(req);
    var n = 0;
    final timers = <Timer>[
      if (!mudo) ...[
        Timer.periodic(const Duration(seconds: 1),
            (_) => ws.add(jsonEncode({'type': 'tick', 'n': ++n}))),
        Timer(const Duration(seconds: 10), () => ws.close(4000, 'reinício')),
      ],
    ];
    ws.listen((raw) {
      if (!mudo && jsonDecode(raw as String)['type'] == 'ping') {
        ws.add('{"type":"pong"}');
      }
    }, onDone: () {
      for (final t in timers) {
        t.cancel();
      }
    });
  }
}
```

`lib/main.dart`:

```dart
import 'package:flutter/material.dart';
import 'realtime_client.dart';

void main() => runApp(const MaterialApp(home: Painel()));

class Painel extends StatefulWidget {
  const Painel({super.key});
  @override
  State<Painel> createState() => _PainelState();
}

class _PainelState extends State<Painel> {
  final _log = <String>[];
  final _client = RealtimeClient(
    urlBuilder: () async => Uri.parse('ws://localhost:8081'),
    pingInterval: const Duration(seconds: 3),
    pongTimeout: const Duration(seconds: 2),
  );

  void _add(String s) {
    final t = DateTime.now().toIso8601String().substring(11, 19);
    if (mounted) setState(() => _log.insert(0, '$t  $s'));
  }

  @override
  void initState() {
    super.initState();
    _client.state.listen((s) => _add('estado: ${s.name}'));
    _client.messages.listen((m) => _add('msg: $m'));
    _client.connect();
  }

  @override
  void dispose() {
    _client.disconnect();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Reconexão')),
        body: ListView(children: [for (final l in _log) ListTile(dense: true, title: Text(l))]),
      );
}
```

Como rodar:

```bash
dart server/flaky.dart            # queda a cada 10 s
MUDO=1 dart server/flaky.dart     # conexão zumbi (PowerShell: $env:MUDO=1; dart server/flaky.dart)
flutter run -d chrome
```

O que observar: no modo normal, o log alterna `connecting`, `connected` e `disconnected` com os `tick`; os intervalos entre tentativas crescem após falhas seguidas (backoff com jitter) e voltam a zero ao conectar. No modo `MUDO`, a conexão abre mas não há tráfego: cerca de 5 s depois o heartbeat derruba e reconecta, algo que só `onDone` nunca detectaria.

---

## 4. Socket.IO

Socket.IO **não é WebSocket puro**: é um protocolo próprio sobre WebSocket (com fallback a polling) que adiciona namespaces, rooms, acknowledgements e reconexão. O servidor também precisa ser Socket.IO.

```yaml
dependencies:
  socket_io_client: ^3.0.0
```

```dart
import 'package:socket_io_client/socket_io_client.dart' as io;

final socket = io.io(
  'https://api.exemplo.com',
  io.OptionBuilder()
      .setTransports(['websocket']) // evita fallback para polling
      .setAuth({'token': token})
      .enableReconnection()
      .setReconnectionDelayMax(10000)
      .disableAutoConnect()
      .build(),
);

socket.onConnect((_) => socket.emit('room:join', {'roomId': 'geral'}));
socket.on('chat:message', (data) => print('msg: $data'));
socket.connect();

// envio com acknowledgement
socket.emitWithAck('chat:send', {'roomId': 'geral', 'text': 'oi'}, ack: (r) => print(r));
```

No servidor Node, `io.use((socket, next) => ...)` valida o token de `socket.handshake.auth`, `socket.join(roomId)` entra na sala, `io.to(roomId).emit(...)` faz broadcast e o último argumento do handler é a função de `ack`.

Use Socket.IO quando já tem backend Node e quer produtividade; prefira WebSocket puro (ou MQTT) para interoperabilidade, controle total ou clientes embarcados.

---

## 5. Server-Sent Events

SSE é uma conexão HTTP longa em que o servidor envia eventos de texto (`text/event-stream`), unidirecional; comandos do cliente vão por requisições normais. Cada evento tem linhas `id:`, `event:` e `data:`, separadas do próximo por uma linha em branco.

No Flutter, consuma com `Dio` em modo stream e retome com `Last-Event-ID` ao reconectar:

O parser lê o corpo como `utf8.decoder.bind(stream).transform(const LineSplitter())`: acumula `id:`, `event:` e `data:` (várias linhas de `data` se concatenam) e emite um `SseEvent` ao encontrar a linha em branco. Passe `ResponseType.stream` no `Dio` e envie o header `Last-Event-ID` ao reconectar.

No servidor, responda com `Content-Type: text/event-stream`, `Cache-Control: no-cache`, faça `flushHeaders()`, reenvie eventos a partir de `Last-Event-ID` e emita um comentário (`: keep-alive\n\n`) a cada ~25 s para proxies não encerrarem a conexão. Envolva `sse(...)` em um laço com backoff para reconectar, guardando o último `id`.

Use SSE para notificações, progresso de jobs e cotações. Evite quando precisa de baixa latência bidirecional ou binário.

### Mini-projeto: ticker de cotação com retomada por Last-Event-ID

Objetivo: consumir SSE sem pacotes extras (apenas `dart:io`), reconectar sozinho e retomar do último evento recebido. Funciona em mobile e desktop (não na web, que não tem `dart:io`).

`server/sse.dart`:

```dart
import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:math';

String frame(int id, String data) => 'id: $id\nevent: cotacao\ndata: $data\n\n';

Future<void> main() async {
  final eventos = <String>[]; // id = índice + 1
  final clientes = <HttpResponse>[];
  Timer.periodic(const Duration(seconds: 1), (_) {
    final data = jsonEncode({'preco': (100 + Random().nextDouble() * 5).toStringAsFixed(2)});
    eventos.add(data);
    for (final r in clientes) {
      r.write(frame(eventos.length, data));
    }
  });
  final server = await HttpServer.bind(InternetAddress.anyIPv4, 8082);
  print('http://localhost:8082');
  await for (final req in server) {
    final r = req.response
      ..bufferOutput = false
      ..headers.contentType = ContentType('text', 'event-stream')
      ..headers.set('Cache-Control', 'no-cache');
    final ultimo = int.tryParse(req.headers.value('last-event-id') ?? '') ?? eventos.length;
    for (var i = ultimo; i < eventos.length; i++) {
      r.write(frame(i + 1, eventos[i])); // replay do que o cliente perdeu
    }
    clientes.add(r);
    r.done.catchError((_) {}).whenComplete(() => clientes.remove(r));
  }
}
```

`lib/main.dart`:

```dart
import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';

Stream<Map<String, String>> sse(Uri url) async* {
  String? ultimo;
  while (true) {
    final http = HttpClient();
    try {
      final req = await http.getUrl(url);
      req.headers.set('Accept', 'text/event-stream');
      if (ultimo != null) req.headers.set('Last-Event-ID', ultimo);
      final res = await req.close();
      var ev = <String, String>{};
      await for (final linha in res.transform(utf8.decoder).transform(const LineSplitter())) {
        if (linha.isEmpty) {
          if (ev.containsKey('data')) yield ev;
          ev = {};
          continue;
        }
        final i = linha.indexOf(':');
        if (i <= 0) continue; // comentário (keep-alive) ou linha inválida
        final k = linha.substring(0, i), v = linha.substring(i + 1).trimLeft();
        ev[k] = k == 'data' && ev.containsKey(k) ? '${ev[k]}\n$v' : v;
        if (k == 'id') ultimo = v;
      }
    } catch (_) {
      // cai no atraso abaixo e tenta de novo
    } finally {
      http.close(force: true);
    }
    await Future.delayed(const Duration(seconds: 2));
  }
}

void main() => runApp(const MaterialApp(home: Ticker()));

class Ticker extends StatefulWidget {
  const Ticker({super.key});
  @override
  State<Ticker> createState() => _TickerState();
}

class _TickerState extends State<Ticker> {
  // Emulador Android: 10.0.2.2
  final _stream = sse(Uri.parse('http://localhost:8082'));

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Cotação (SSE)')),
        body: Center(
          child: StreamBuilder<Map<String, String>>(
            stream: _stream,
            builder: (_, s) => Text(
              s.hasData ? 'id ${s.data!['id']}: ${s.data!['data']}' : 'aguardando...',
              style: const TextStyle(fontSize: 22),
            ),
          ),
        ),
      );
}
```

Como rodar:

```bash
dart server/sse.dart
flutter run -d windows        # ou um emulador, com o host 10.0.2.2
curl -N http://localhost:8082 # opcional: ver os frames crus
```

O que observar: o `id` sobe de 1 em 1. Pare o servidor e suba de novo: o app reconecta em 2 s, enviando `Last-Event-ID` (o servidor novo recomeça a contagem; em produção o histórico é persistido). Para ver o replay sem reiniciar o servidor, desligue a rede do cliente por alguns segundos (modo avião): na volta, os `id` perdidos chegam em sequência.

---

## 6. MQTT: conceitos

MQTT é um protocolo **publish/subscribe** leve sobre TCP, feito para redes instáveis e dispositivos com poucos recursos. Clientes não falam entre si: todos conversam com um **broker**.

```text
 Sensor --publish--> [ Broker ] --deliver--> App Flutter (subscribe)
 App Flutter --publish (comando)--> [ Broker ] --deliver--> Atuador
```

### 6.1 Tópicos e wildcards

| Exemplo | Significado |
|---|---|
| `casa/sala/temperatura` | Valor de um sensor |
| `casa/+/temperatura` | `+` casa **um** nível: temperatura de qualquer cômodo |
| `casa/#` | `#` casa **todos** os níveis abaixo (só no final) |
| `$SYS/#` | Estatísticas do broker (reservado) |

Convenção: `app/<tenant>/<dispositivo>/<categoria>/<metrica>`, minúsculas, sem barra inicial; separe `.../state` (estado reportado) de `.../cmd` (comandos).

### 6.2 QoS

| QoS | Garantia | Mensagens | Uso |
|---|---|---|---|
| 0 | No máximo uma vez | 1 | Telemetria frequente, perda aceitável |
| 1 | **Pelo menos uma vez** (pode duplicar) | 2 | Comandos idempotentes, padrão geral |
| 2 | **Exatamente uma vez** | 4 | Operações não idempotentes (custo maior) |

O QoS efetivo é o **menor** entre o da publicação e o da assinatura.

### 6.3 Retain, LWT e sessão

| Recurso | O que faz | Exemplo |
|---|---|---|
| **Retain** | Broker guarda a última mensagem do tópico e entrega a quem assina depois | Estado atual de uma lâmpada ao abrir o app |
| **LWT** (Last Will and Testament) | Mensagem publicada pelo broker se o cliente cair sem desconectar | `dispositivo/x/status` = `offline` |
| **Clean session** | Se `false`, o broker mantém assinaturas e mensagens QoS 1/2 enquanto o cliente está off | Receber comandos perdidos |
| **Keep alive** | Intervalo de PINGREQ; o broker derruba cliente silencioso | 30–60 s |
| **Client ID** | Identidade única; duplicado derruba a conexão anterior | `app-<userId>-<deviceId>` |

Padrão de presença: o dispositivo conecta, publica `online` (retain) em `.../status` e configura LWT `offline` (retain) no mesmo tópico. O app só assina e sempre vê o estado correto.

### Mini-projeto: laboratório de tópicos, retain, QoS e LWT no terminal

Objetivo: observar wildcards, retain, QoS e LWT com um broker descartável e só a linha de comando, antes de escrever código Dart.

```bash
# broker local sem autenticação (somente laboratório)
docker run -d --rm --name mq -p 1883:1883 eclipse-mosquitto:2 mosquitto -c /mosquitto-no-auth.conf

# terminal A: assinatura com wildcards (-v mostra o tópico)
docker exec -it mq mosquitto_sub -t 'casa/+/temp/state' -t 'casa/+/luz/status' -v -q 1

# terminal B: publicações
docker exec mq mosquitto_pub -t casa/sala/temp/state -m '{"value":23.4}'
docker exec mq mosquitto_pub -t casa/quarto/temp/state -m '{"value":21.0}'
docker exec mq mosquitto_pub -t casa/sala/luz/status -r -m online      # retain

# terminal C: assinante tardio já recebe o retain
docker exec mq mosquitto_sub -t 'casa/+/luz/status' -v -C 1

# LWT: "dispositivo" com testamento; matá-lo sem DISCONNECT dispara o offline
docker exec -d mq mosquitto_sub -i luz1 -t casa/sala/luz/cmd \
  --will-topic casa/sala/luz/status --will-payload offline --will-retain
docker exec mq pkill -9 -f 'mosquitto_sub -i luz1'
```

O que observar: o `+` casa um nível (`sala` e `quarto`); o assinante tardio recebe `online` por causa do `-r`; ao matar `luz1` com `kill -9`, o broker publica `offline` (retain) no mesmo tópico, e o terminal A mostra a troca sem polling. Um Ctrl+C limpo envia DISCONNECT e **não** dispara o LWT. Para ver o QoS em ação, repita as publicações com `-q 0` e `-q 2` e compare com a assinatura em `-q 1`: vale o menor dos dois. Encerre com `docker stop mq`.

---


## 7. MQTT no Flutter com mqtt_client

```yaml
dependencies:
  mqtt_client: ^10.0.0
```

Confira a versão atual no pub.dev. Em mobile e desktop use `mqtt_server_client.dart`; na web, `mqtt_browser_client.dart` (apenas WebSocket).

```dart
import 'dart:async';
import 'dart:convert';
import 'package:mqtt_client/mqtt_client.dart';
import 'package:mqtt_client/mqtt_server_client.dart';

class MqttMessage {
  MqttMessage(this.topic, this.payload, {required this.retained});
  final String topic;
  final String payload;
  final bool retained;
}

class MqttService {
  MqttService({required this.host, required this.clientId, this.port = 8883});

  final String host;
  final int port;
  final String clientId;

  late final MqttServerClient _client;
  final _incoming = StreamController<MqttMessage>.broadcast();
  final _connection = StreamController<bool>.broadcast();

  Stream<MqttMessage> get incoming => _incoming.stream;
  Stream<bool> get connection => _connection.stream;

  Future<void> connect({required String username, required String password}) async {
    _client = MqttServerClient.withPort(host, clientId, port)
      ..secure = true // TLS
      ..keepAlivePeriod = 30
      ..autoReconnect = true
      ..resubscribeOnAutoReconnect = true
      ..logging(on: false)
      ..onConnected = () => _connection.add(true)
      ..onDisconnected = () => _connection.add(false)
      ..onAutoReconnected = () => _connection.add(true);

    _client.connectionMessage = MqttConnectMessage()
        .withClientIdentifier(clientId)
        .authenticateAs(username, password)
        .startClean() // para sessão persistente, remova e use clientId estável
        .withWillTopic('app/$clientId/status')
        .withWillMessage('offline')
        .withWillQos(MqttQos.atLeastOnce)
        .withWillRetain();

    final status = await _client.connect();
    if (status?.state != MqttConnectionState.connected) {
      _client.disconnect();
      throw StateError('MQTT falhou: ${status?.returnCode}');
    }

    _client.updates!.listen((events) {
      for (final e in events) {
        final msg = e.payload as MqttPublishMessage;
        _incoming.add(MqttMessage(
          e.topic,
          MqttPublishPayload.bytesToStringAsString(msg.payload.message),
          retained: msg.header!.retain,
        ));
      }
    });
    publish('app/$clientId/status', 'online', retain: true);
  }

  void subscribe(String topic, {MqttQos qos = MqttQos.atLeastOnce}) =>
      _client.subscribe(topic, qos);

  void publish(String topic, String payload,
      {MqttQos qos = MqttQos.atLeastOnce, bool retain = false}) {
    final b = MqttClientPayloadBuilder()..addString(payload);
    _client.publishMessage(topic, qos, b.payload!, retain: retain);
  }

  void publishJson(String topic, Map<String, dynamic> data,
          {MqttQos qos = MqttQos.atLeastOnce, bool retain = false}) =>
      publish(topic, jsonEncode(data), qos: qos, retain: retain);

  /// Mensagens cujo tópico casa com um filtro MQTT (+ e #).
  Stream<MqttMessage> on(String filter) =>
      incoming.where((m) => _matches(filter, m.topic));

  static bool _matches(String filter, String topic) {
    final f = filter.split('/'), t = topic.split('/');
    for (var i = 0; i < f.length; i++) {
      if (f[i] == '#') return true;
      if (i >= t.length || (f[i] != '+' && f[i] != t[i])) return false;
    }
    return f.length == t.length;
  }

  void disconnect() {
    publish('app/$clientId/status', 'offline', retain: true);
    _client.disconnect();
  }
}
```

Notas práticas:

- `clientId` precisa ser **único por conexão**; dois clientes com o mesmo ID se derrubam em loop.
- iOS e Android suspendem sockets em background: reconecte no `resumed`.
- Prefira JSON compacto ou binário (CBOR/Protobuf) para telemetria densa.
- Assine `+`/`#` com parcimônia: `#` traz tudo e sobrecarrega o app.

---

## 8. Broker MQTT com Docker

### 8.1 Mosquitto

`docker-compose.yml`:

```yaml
services:
  mosquitto:
    image: eclipse-mosquitto:2
    container_name: mosquitto
    restart: unless-stopped
    ports:
      - "1883:1883"   # MQTT puro (apenas desenvolvimento)
      - "8883:8883"   # MQTT sobre TLS
      - "9001:9001"   # MQTT sobre WebSocket
    volumes:
      - ./mosquitto/config:/mosquitto/config
      - ./mosquitto/data:/mosquitto/data
      - ./mosquitto/certs:/mosquitto/certs:ro
```

`mosquitto/config/mosquitto.conf`:

```conf
persistence true
persistence_location /mosquitto/data/
log_dest stdout

allow_anonymous false
password_file /mosquitto/config/passwd
acl_file /mosquitto/config/acl

listener 1883 127.0.0.1

listener 8883
cafile /mosquitto/certs/ca.crt
certfile /mosquitto/certs/server.crt
keyfile /mosquitto/certs/server.key
tls_version tlsv1.2

listener 9001
protocol websockets
```

Usuários, ACL e testes:

```bash
docker run --rm -it -v "$(pwd)/mosquitto/config:/mosquitto/config" eclipse-mosquitto:2 mosquitto_passwd -c /mosquitto/config/passwd app
mosquitto_sub -h localhost -p 1883 -u app -P senha -t casa/# -v   # teste em dev
```

O arquivo `mosquitto/config/acl` define `pattern readwrite app/%u/#` (cada usuário no próprio espaço) e regras `user`/`topic read|write` para os demais.

### 8.2 EMQX

EMQX traz dashboard, autenticação via banco/HTTP/JWT, regras e cluster. Suba com `docker run -d --name emqx -p 1883:1883 -p 8883:8883 -p 8083:8083 -p 18083:18083 emqx/emqx:5` (dashboard em `:18083`; **troque a senha padrão**).

| Critério | Mosquitto | EMQX |
|---|---|---|
| Peso | Muito leve | Mais pesado |
| Escala | Instância única (milhares de conexões) | Cluster (milhões) |
| Administração | Arquivos | Dashboard e API |
| Autenticação | Arquivo/plugin | Banco, HTTP, JWT, LDAP |
| Ideal para | Dev, edge, projetos pequenos | Produção grande, multi-tenant |

Em produção, termine TLS no broker com certificado válido (Let's Encrypt) ou atrás de um proxy TCP. Nunca exponha a porta 1883 sem TLS na internet.

### Mini-projeto: lâmpada MQTT com estado reportado e presença

Objetivo: app que comanda uma lâmpada simulada, mostra o estado reportado (retain), a presença (LWT) e marca falha se o comando não for confirmado. Broker local sem TLS, só para desenvolvimento.

`docker-compose.yml` (com `command` o Mosquitto 2 usa a config sem autenticação da imagem):

```yaml
services:
  mq:
    image: eclipse-mosquitto:2
    container_name: mq
    command: mosquitto -c /mosquitto-no-auth.conf
    ports: ["1883:1883"]
```

Dispositivo simulado (`lampada.sh`): anuncia `online`, obedece `cmd`, reporta `state` (retain) e deixa o LWT `offline`:

```bash
docker exec mq mosquitto_pub -t casa/sala/luz/status -r -m online
docker exec -i mq sh -c 'mosquitto_sub -i luz1 -q 1 -t casa/sala/luz/cmd \
  --will-topic casa/sala/luz/status --will-payload offline --will-retain \
  | while read c; do mosquitto_pub -t casa/sala/luz/state -r -m "$c"; done'
```

`lib/main.dart` (`flutter pub add mqtt_client`; mobile e desktop):

```dart
import 'dart:async';
import 'package:flutter/material.dart';
import 'package:mqtt_client/mqtt_client.dart';
import 'package:mqtt_client/mqtt_server_client.dart';

const host = String.fromEnvironment('HOST', defaultValue: 'localhost'); // emulador: 10.0.2.2

void main() => runApp(const MaterialApp(home: LuzPage()));

class LuzPage extends StatefulWidget {
  const LuzPage({super.key});
  @override
  State<LuzPage> createState() => _LuzPageState();
}

class _LuzPageState extends State<LuzPage> {
  final _client = MqttServerClient.withPort(
      host, 'app-${DateTime.now().millisecondsSinceEpoch}', 1883);
  Timer? _timeout;
  bool ligada = false, pendente = false;
  String status = 'conectando...';

  @override
  void initState() {
    super.initState();
    _init();
  }

  Future<void> _init() async {
    _client
      ..keepAlivePeriod = 20
      ..autoReconnect = true
      ..resubscribeOnAutoReconnect = true
      ..logging(on: false)
      ..connectionMessage =
          MqttConnectMessage().withClientIdentifier(_client.clientIdentifier).startClean();
    try {
      await _client.connect();
    } catch (_) {
      _client.disconnect();
      setState(() => status = 'sem broker');
      return;
    }
    _client.subscribe('casa/sala/luz/state', MqttQos.atLeastOnce);
    _client.subscribe('casa/sala/luz/status', MqttQos.atLeastOnce);
    _client.updates!.listen(_onMsg);
    setState(() => status = 'aguardando dispositivo');
  }

  void _onMsg(List<MqttReceivedMessage<MqttMessage?>> evs) {
    for (final e in evs) {
      final p = MqttPublishPayload.bytesToStringAsString(
          (e.payload as MqttPublishMessage).payload.message);
      setState(() {
        if (e.topic.endsWith('/state')) {
          ligada = p == 'ON';
          pendente = false;
          _timeout?.cancel();
        } else {
          status = p;
        }
      });
    }
  }

  void _set(bool on) {
    final b = MqttClientPayloadBuilder()..addString(on ? 'ON' : 'OFF');
    _client.publishMessage('casa/sala/luz/cmd', MqttQos.atLeastOnce, b.payload!);
    setState(() => pendente = true);
    _timeout?.cancel();
    _timeout = Timer(const Duration(seconds: 3), () {
      if (mounted) setState(() => pendente = false); // sem confirmação: volta ao estado reportado
    });
  }

  @override
  void dispose() {
    _timeout?.cancel();
    _client.disconnect();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: Text('Luz da sala: $status')),
        body: Center(
          child: pendente
              ? const CircularProgressIndicator()
              : Switch(value: ligada, onChanged: status == 'online' ? _set : null),
        ),
      );
}
```

Como rodar:

```bash
docker compose up -d
bash lampada.sh          # terminal 2 (deixe aberto)
flutter run -d windows
```

O que observar: com o dispositivo rodando, o título mostra `online` e o Switch funciona; ele só muda quando o tópico `state` chega (spinner no meio). Abra o app depois de acionar a luz: o retain entrega o estado atual de imediato. Mate o dispositivo (`docker exec mq pkill -9 -f 'mosquitto_sub -i luz1'`): o LWT publica `offline` e o Switch desabilita. Pare o dispositivo e comande a luz: o spinner some após 3 s sem alterar o estado.

---

## 9. Noções de WebRTC

WebRTC permite **áudio, vídeo e dados peer-to-peer** com latência muito baixa. A mídia trafega direto entre os pares; o servidor só ajuda a **encontrá-los** e a atravessar NAT.

| Componente | Função |
|---|---|
| **Sinalização** | Troca de SDP (offer/answer) e candidatos ICE; **não faz parte do WebRTC**, normalmente via WebSocket |
| **STUN** | Descobre o IP/porta públicos do cliente |
| **TURN** | Relay quando o P2P direto falha (NAT simétrico); consome banda do servidor |
| **ICE** | Escolhe o melhor caminho entre os candidatos |
| **SFU/MCU** | Servidor de mídia para chamadas em grupo (LiveKit, mediasoup, Janus) |

Fluxo: A cria `offer` e envia pela sinalização, B responde `answer`, ambos trocam candidatos ICE e a conexão P2P sobe. Pacote: `flutter_webrtc` (confira a versão atual no pub.dev).

O fluxo no cliente: `createPeerConnection` com `iceServers` (STUN e, em produção, TURN próprio), `getUserMedia` e `addTrack` para cada track local, `onIceCandidate` enviando candidatos pela sinalização, `createOffer`, `setLocalDescription` e envio da `offer`. Ao receber a `answer`, chame `setRemoteDescription`; para cada candidato remoto, `addCandidate`.

Exiba a mídia remota com `RTCVideoView` (via `RTCVideoRenderer` ligado em `pc.onTrack`). Câmera e microfone exigem permissões no `Info.plist` e no `AndroidManifest.xml`.

Quando usar: chamadas de voz e vídeo, compartilhamento de tela, canal de dados P2P de baixa latência. Evite para chat de texto (WebSocket resolve com muito menos complexidade) e planeje um servidor TURN próprio em produção.

---

## 10. Backend mínimo: gateway WebSocket

Gateway em Node.js com `ws`: autentica, gerencia salas, faz broadcast e derruba conexões zumbis.

```bash
npm i ws jsonwebtoken
```

```javascript
// server.mjs (esqueleto)
const wss = new WebSocketServer({ port: 8080, path: '/ws', maxPayload: 64 * 1024 });
const rooms = new Map(); // roomId -> Set<WebSocket>

wss.on('connection', (ws, req) => {
  try { ws.user = jwt.verify(tokenFrom(req), process.env.JWT_SECRET); }
  catch { return ws.close(4001, 'unauthorized'); }
  ws.isAlive = true;
  ws.on('pong', () => (ws.isAlive = true));
  ws.on('message', (raw) => {
    const msg = JSON.parse(raw.toString());
    if (msg.type === 'ping') return ws.send('{"type":"pong"}');
    if (msg.type === 'join') joinRoom(ws, msg.room);
    if (msg.type === 'chat.send') broadcast(msg.room, buildMessage(ws.user, msg)); // id, seq, texto limitado
  });
  ws.on('close', () => leaveAllRooms(ws));
});

setInterval(() => { // ping/pong do protocolo derruba conexões zumbis
  for (const ws of wss.clients) {
    if (!ws.isAlive) { ws.terminate(); continue; }
    ws.isAlive = false; ws.ping();
  }
}, 30000);
```

### 10.1 NestJS e escala horizontal

No NestJS, use `@WebSocketGateway({ path: '/ws' })` com `@nestjs/platform-ws`; `handleConnection` valida o token e `@SubscribeMessage` trata mensagens. O adapter usa o envelope `{"event": "...", "data": {...}}`: alinhe cliente e servidor.

Com mais de uma instância, o broadcast precisa chegar a clientes conectados em **outras**: use um backplane pub/sub (Redis, NATS ou o próprio MQTT). Cada instância assina um canal (`chat`) e entrega às suas salas locais; ao receber `chat.send`, publica no canal em vez de fazer broadcast direto. No load balancer, habilite WebSocket e use timeouts de idle maiores que o heartbeat (Nginx: `proxy_read_timeout 75s;`).

## 11. Backpressure, debounce e batching

Streams realtime podem emitir centenas de eventos por segundo. Se cada um dispara `setState`, a UI trava. Controle a **taxa de consumo**.

| Técnica | Quando | Efeito |
|---|---|---|
| **Debounce** | Entrada do usuário ("digitando...") | Emite só após silêncio |
| **Throttle/sample** | Telemetria contínua, posição | No máximo um evento por intervalo |
| **Batching** | Muitas mensagens pequenas | Agrupa em lote; atualiza a UI uma vez |
| **Drop** | Dados obsoletos (posição) | Descarta intermediários |
| **Buffer limitado** | Consumidor lento | Evita crescimento de memória |

O pacote `rxdart` oferece `debounceTime`, `throttleTime` e `bufferTime` (confira a versão no pub.dev). Em Dart puro, um `batch` simples:

```dart
import 'package:rxdart/rxdart.dart';

// Telemetria a 50 Hz: a UI atualiza ~10 vezes por segundo
final sub = mqtt
    .on('frota/+/pos')
    .map(VehiclePosition.fromMqtt)
    .bufferTime(const Duration(milliseconds: 100))
    .where((lote) => lote.isNotEmpty)
    .listen((lote) => store.applyPositions({for (final p in lote) p.vehicleId: p}));
```

No envio, aplique o mesmo raciocínio: acumule posições GPS e envie em lote a cada poucos segundos. Cancele assinaturas quando a tela não está visível e peça um **snapshot** ao voltar, em vez de processar o que passou.

### Mini-projeto: 500 eventos por segundo com e sem batching

Objetivo: medir o custo de reconstruir a UI a cada evento versus agrupar em lotes de 100 ms.

`flutter pub add rxdart`, depois `lib/main.dart`:

```dart
import 'dart:async';
import 'package:flutter/material.dart';
import 'package:rxdart/rxdart.dart';

void main() {
  // fonte simulada: um evento a cada 2 ms (~500/s), compartilhada pelos dois painéis
  final fonte = Stream<int>.periodic(const Duration(milliseconds: 2), (i) => i).asBroadcastStream();
  runApp(MaterialApp(
    home: Scaffold(
      appBar: AppBar(title: const Text('Batching')),
      body: Column(children: [
        Contador('Um setState por evento', fonte.map((_) => 1)),
        Contador('Lotes de 100 ms', fonte.bufferTime(const Duration(milliseconds: 100))
            .where((l) => l.isNotEmpty)
            .map((l) => l.length)),
      ]),
    ),
  ));
}

class Contador extends StatefulWidget {
  const Contador(this.titulo, this.lotes, {super.key});
  final String titulo;
  final Stream<int> lotes; // cada item = quantos eventos chegaram juntos
  @override
  State<Contador> createState() => _ContadorState();
}

class _ContadorState extends State<Contador> {
  int eventos = 0, rebuilds = 0;
  late final StreamSubscription<int> _sub;

  @override
  void initState() {
    super.initState();
    _sub = widget.lotes.listen((n) => setState(() {
          eventos += n;
          rebuilds++;
        }));
  }

  @override
  void dispose() {
    _sub.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => ListTile(
        title: Text(widget.titulo),
        subtitle: Text('eventos: $eventos | rebuilds: $rebuilds'),
      );
}
```

Como rodar: `flutter run --profile` (em debug o resultado engana) e abra o DevTools em Performance.

O que observar: os dois contadores de `eventos` crescem no mesmo ritmo, mas os `rebuilds` do primeiro chegam perto de 500 por segundo contra ~10 do segundo. Nenhum dado se perdeu: só a UI foi atualizada com menos frequência. Com `sampleTime` no lugar de `bufferTime`, os intermediários seriam descartados (drop), o que serve para posição, mas não para contagem.

---

## 12. Segurança e ciclo de vida

| Risco | Mitigação |
|---|---|
| Tráfego em claro | `wss://` e MQTT sobre TLS; nunca 1883 público |
| Autenticação | JWT curto no handshake; revalidar a cada reconexão |
| Token em URL vazando em logs | Header/subprotocol ou primeiro frame `auth`; se usar query, token de uso único e curta duração |
| Autorização | Validar no servidor se o usuário pode entrar na sala/tópico (ACL do broker) |
| Flood/abuso | Rate limit por conexão, `maxPayload`, limite de conexões por usuário |
| Payload malicioso | Validar schema (zod/class-validator); escapar conteúdo exibido |
| Origin | Verificar `Origin` em clientes web |
| Credenciais no app | Nada de senha de broker fixa no APK; credenciais por usuário/dispositivo com ACL mínima |

Com header de autorização (somente IO; na web não é possível definir headers customizados) e ping nativo do protocolo:

```dart
IOWebSocketChannel.connect(uri, headers: {'Authorization': 'Bearer $token'}, pingInterval: const Duration(seconds: 20));
```

Ciclo de vida: mantenha a conexão em um **serviço único** (singleton), fora dos widgets; a camada de estado (Cubit, Notifier) assina os streams do serviço e persiste o que chega no banco local, que alimenta a UI. Conecte ao abrir o app e feche ao ir para background:

```dart
class RealtimeLifecycle with WidgetsBindingObserver {
  RealtimeLifecycle(this.client) {
    WidgetsBinding.instance.addObserver(this);
  }
  final RealtimeClient client;

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) client.connect();
    if (state == AppLifecycleState.paused) client.disconnect();
  }
}
```

Para mensagens com o app fechado, use push (FCM/APNs) com "há mensagens novas" e deixe o realtime retomar ao abrir.

---

## 13. Projeto: chat em tempo real

Objetivo: mensagens instantâneas, offline-first, com confirmação de entrega.

```text
UI -> Repository -> Banco local (fonte da UI) <- Outbox + RealtimeClient <-> WebSocket -> Gateway -> Redis -> DB
```

| Estado da mensagem | Significado | Indicador |
|---|---|---|
| `sending` | Gravada local, ainda sem ack | Relógio |
| `sent` | Servidor devolveu o `clientMsgId` | Um check |
| `delivered` | Entregue ao destinatário | Dois checks |
| `read` | Lida | Checks coloridos |
| `failed` | Falha permanente | Alerta com "tentar de novo" |

No envio, o repositório grava a mensagem local com `status: sending` e um `clientMsgId` (UUID), depois chama `client.send({"type": "chat.send", ...})`. Ao receber `chat.message` do servidor, faz `upsert` pelo `clientMsgId`, promovendo `sending` para `sent` sem duplicar.

Boas práticas: deduplicar por `clientMsgId`; ordenar por `seq` do servidor, não pelo relógio do cliente; paginar o histórico via REST e usar WebSocket só para o "ao vivo"; indicador "digitando..." com debounce no envio e timeout no recebimento; `ListView.builder` com `reverse: true`.

---

## 14. Projeto: rastreamento GPS

Objetivo: motoristas publicam posição; um painel acompanha a frota. MQTT é ideal (baixo consumo, QoS 0/1, tópico por veículo, LWT para "offline").

| Tópico | Direção | Payload |
|---|---|---|
| `frota/{id}/pos` | Veículo para broker | `{"lat":..,"lng":..,"spd":..,"ts":..}` |
| `frota/{id}/status` | Veículo para broker (retain + LWT) | `online` / `offline` |
| `frota/{id}/cmd` | Painel para veículo | Comandos |

Lado do motorista, com `geolocator`, `distanceFilter` e `sample`:

```dart
final stream = Geolocator.getPositionStream(
  locationSettings: AndroidSettings(
    accuracy: LocationAccuracy.high,
    distanceFilter: 15, // só emite após 15 m: economiza bateria e rede
  ),
).sampleTime(const Duration(seconds: 3));

stream.listen((p) => mqtt.publishJson(
  'frota/$vehicleId/pos',
  {'lat': p.latitude, 'lng': p.longitude, 'ts': p.timestamp.toUtc().toIso8601String()},
  qos: MqttQos.atMostOnce, // a próxima posição substitui a perdida
));
```
O operador `sampleTime` do `rxdart` faz o papel de throttle; no Android, use um serviço em primeiro plano (`foregroundNotificationConfig`).

No painel, assine `frota/+/pos`, extraia o id do segundo nível do tópico, use `.bufferTime(...)` e mantenha um mapa `id -> última posição`.

| Tópico | Decisão |
|---|---|
| Bateria | `distanceFilter`, `sample`, QoS 0, precisão adequada |
| Background | Serviço em primeiro plano no Android; localização em background no iOS (justificar na loja) |
| Permissões | Fluxo gradual: "ao usar" e depois "sempre", com justificativa |
| Offline | Acumular pontos em fila local e enviar em lote ao reconectar, com o `ts` original |
| Privacidade | Consentimento, retenção mínima, ACL: cada motorista publica só no próprio tópico |
| Mapa | Atualizar marcadores sem recriar o mapa; clustering com muitos veículos |
| Histórico | Consumidor do broker grava em série temporal (TimescaleDB, InfluxDB) |

---

## 15. Projeto: home automation com MQTT

Objetivo: controlar luzes e tomadas e ler sensores (ESP32, Zigbee2MQTT, Home Assistant) em tempo real.

```text
casa/sala/luz/state     -> "ON" | "OFF"          (retain)
casa/sala/luz/cmd       -> "ON" | "OFF"
casa/sala/temp/state    -> {"value":23.4,"unit":"C"}
casa/sala/luz/status    -> "online" | "offline"  (retain + LWT)
```

```dart
void setLight(MqttService mqtt, String room, bool on) =>
    mqtt.publish('casa/$room/luz/cmd', on ? 'ON' : 'OFF');

// A UI exibe o estado REPORTADO pelo dispositivo, não o comando enviado
final lightState = mqtt
    .on('casa/sala/luz/state')
    .map((m) => m.payload == 'ON');
```

Mantenha um estado `pending` na UI entre o comando e a confirmação do tópico `state`, com timeout para marcar falha. No `LightRepository`, assine `.../state` e `.../status` no construtor e exponha um `Stream<LightState>`.

Princípios:

- **Comando e estado em tópicos separados**: o app não assume que o comando funcionou; exibe o estado reportado pelo dispositivo (com timeout para marcar falha).
- **Retain no estado** mostra o valor correto ao abrir o app; **LWT** marca o dispositivo offline sem polling.
- **Idempotência**: "ON" repetido é inofensivo; evite comandos "toggle", que dependem do estado atual.
- **Segurança**: ACL por usuário, TLS e rede IoT isolada (VLAN); nunca exponha o broker sem autenticação.
- **Discovery**: o Home Assistant publica configurações em `homeassistant/<tipo>/<id>/config` (retain); o app pode assinar para descobrir dispositivos.
- **Acesso fora de casa**: VPN (WireGuard) ou bridge para um broker na nuvem; evite abrir portas.

Os capítulos de BLE e IoT cobrem o lado do dispositivo (ESP32) que publica nesses tópicos.

---

## 16. Projeto: cliente de chat resiliente

Objetivo: juntar reconexão com backoff, heartbeat, fila offline (outbox), resume por `seq` e presença em um app pequeno que roda sem terceiros (servidor Dart local). Complementa os projetos anteriores, que mostram só trechos.

```text
resilient_chat/
  server/bin/server.dart          # servidor WebSocket: seq, histórico, dedupe, presença
  app/pubspec.yaml
  app/lib/main.dart               # UI
  app/lib/net/resilient_socket.dart   # conexão, backoff, heartbeat
  app/lib/data/chat_repository.dart   # outbox, resume, presença
```

`server/bin/server.dart`:

```dart
import 'dart:convert';
import 'dart:io';

final history = <Map<String, dynamic>>[];
final byClientId = <String, Map<String, dynamic>>{};
final clients = <WebSocket, String>{};

void broadcast(Object msg) {
  final s = jsonEncode(msg);
  for (final c in clients.keys) {
    c.add(s);
  }
}

void presence() =>
    broadcast({'type': 'presence', 'users': clients.values.toSet().toList()});

Future<void> main() async {
  final server = await HttpServer.bind(InternetAddress.anyIPv4, 8080);
  print('ws://localhost:8080/ws');
  await for (final req in server) {
    if (req.uri.path != '/ws' || !WebSocketTransformer.isUpgradeRequest(req)) {
      req.response
        ..statusCode = HttpStatus.notFound
        ..close();
      continue;
    }
    final ws = await WebSocketTransformer.upgrade(req);
    ws.listen((raw) {
      final m = jsonDecode(raw as String) as Map<String, dynamic>;
      switch (m['type']) {
        case 'ping':
          ws.add('{"type":"pong"}');
        case 'hello':
          clients[ws] = m['user'] as String;
          final last = (m['lastSeq'] as int?) ?? 0;
          for (final h in history.where((h) => (h['seq'] as int) > last)) {
            ws.add(jsonEncode(h)); // resume: só o que o cliente perdeu
          }
          presence();
        case 'chat.send':
          if (!clients.containsKey(ws)) return;
          final id = m['clientMsgId'] as String;
          final dup = byClientId[id];
          if (dup != null) {
            ws.add(jsonEncode(dup)); // reenvio: reconfirma sem duplicar
            return;
          }
          final msg = {
            'type': 'chat.message',
            'seq': history.length + 1,
            'clientMsgId': id,
            'user': clients[ws],
            'text': m['text'],
          };
          history.add(msg);
          byClientId[id] = msg;
          broadcast(msg);
      }
    }, onDone: () {
      clients.remove(ws);
      presence();
    });
  }
}
```

`app/pubspec.yaml` (trecho; crie com `flutter create app` e rode `flutter pub add web_socket_channel`):

```yaml
dependencies:
  flutter:
    sdk: flutter
  web_socket_channel: ^3.0.0
```

`app/lib/net/resilient_socket.dart`:

```dart
import 'dart:async';
import 'dart:convert';
import 'dart:math';
import 'package:flutter/foundation.dart';
import 'package:web_socket_channel/web_socket_channel.dart';

enum Link { offline, connecting, online }

class ResilientSocket {
  ResilientSocket(this.url);
  final Uri url;
  final link = ValueNotifier(Link.offline);
  void Function()? onOpen;

  final _in = StreamController<Map<String, dynamic>>.broadcast();
  Stream<Map<String, dynamic>> get messages => _in.stream;
  WebSocketChannel? _ch;
  Timer? _ping, _dead, _retry;
  int _attempt = 0;
  bool _stopped = true;

  void start() {
    _stopped = false;
    _connect();
  }

  void stop() {
    _stopped = true;
    _retry?.cancel();
    _drop();
  }

  Future<void> _connect() async {
    if (link.value != Link.offline) return;
    link.value = Link.connecting;
    try {
      final ch = WebSocketChannel.connect(url);
      await ch.ready.timeout(const Duration(seconds: 5));
      _ch = ch;
      _attempt = 0;
      link.value = Link.online;
      ch.stream.listen(_onData,
          onError: (_) => _lost(ch), onDone: () => _lost(ch), cancelOnError: true);
      _ping = Timer.periodic(const Duration(seconds: 5), (_) {
        send({'type': 'ping'});
        _dead ??= Timer(const Duration(seconds: 4), () => _lost(ch));
      });
      onOpen?.call();
    } catch (_) {
      _lost(null);
    }
  }

  void _onData(dynamic raw) {
    _dead?.cancel();
    _dead = null; // qualquer tráfego prova que a conexão está viva
    final m = jsonDecode(raw as String) as Map<String, dynamic>;
    if (m['type'] != 'pong') _in.add(m);
  }

  /// Retorna false se estiver offline: quem chama decide enfileirar.
  bool send(Map<String, dynamic> m) {
    if (link.value != Link.online) return false;
    _ch?.sink.add(jsonEncode(m));
    return true;
  }

  void _lost(WebSocketChannel? ch) {
    if (ch != null && ch != _ch) return; // evento de um canal antigo
    _drop();
    if (_stopped) return;
    _attempt++;
    final cap = min(10000, 500 * pow(2, min(_attempt, 5)).toInt());
    _retry = Timer(Duration(milliseconds: 250 + Random().nextInt(cap)), _connect);
  }

  void _drop() {
    _ping?.cancel();
    _dead?.cancel();
    _dead = null;
    _ch?.sink.close();
    _ch = null;
    link.value = Link.offline;
  }
}
```

`app/lib/data/chat_repository.dart`:

```dart
import 'dart:math';
import 'package:flutter/foundation.dart';
import '../net/resilient_socket.dart';

class Msg {
  Msg(this.id, this.user, this.text, {this.seq});
  final String id, user, text;
  final int? seq;
  bool get pending => seq == null; // sem ack do servidor: ainda na outbox
}

class ChatRepository {
  ChatRepository(this.user, this.socket) {
    socket.onOpen = _hello;
    socket.messages.listen(_onMessage);
  }
  final String user;
  final ResilientSocket socket;
  final messages = ValueNotifier<List<Msg>>([]);
  final online = ValueNotifier<List<String>>([]);
  int _lastSeq = 0;

  void _hello() {
    socket.send({'type': 'hello', 'user': user, 'lastSeq': _lastSeq});
    for (final m in messages.value.where((m) => m.pending)) {
      _push(m); // esvazia a outbox; o servidor deduplica por clientMsgId
    }
  }

  void _push(Msg m) =>
      socket.send({'type': 'chat.send', 'clientMsgId': m.id, 'text': m.text});

  void send(String text) {
    final m = Msg('${DateTime.now().microsecondsSinceEpoch}-$user', user, text);
    messages.value = [...messages.value, m];
    _push(m); // offline: send devolve false e a mensagem fica pending
  }

  void _onMessage(Map<String, dynamic> j) {
    switch (j['type']) {
      case 'presence':
        online.value = (j['users'] as List).cast<String>();
      case 'chat.message':
        final msg = Msg(j['clientMsgId'] as String, j['user'] as String,
            j['text'] as String, seq: j['seq'] as int);
        final list = [...messages.value];
        final i = list.indexWhere((m) => m.id == msg.id);
        i >= 0 ? list[i] = msg : list.add(msg); // upsert: pending vira confirmada
        _lastSeq = max(_lastSeq, msg.seq!);
        messages.value = list;
    }
  }
}
```

`app/lib/main.dart`:

```dart
import 'package:flutter/material.dart';
import 'data/chat_repository.dart';
import 'net/resilient_socket.dart';

const _host = String.fromEnvironment('HOST', defaultValue: 'localhost');
const _user = String.fromEnvironment('USER', defaultValue: 'ana');

void main() {
  final socket = ResilientSocket(Uri.parse('ws://$_host:8080/ws'))..start();
  runApp(MaterialApp(home: ChatPage(ChatRepository(_user, socket), socket)));
}

class ChatPage extends StatefulWidget {
  const ChatPage(this.repo, this.socket, {super.key});
  final ChatRepository repo;
  final ResilientSocket socket;
  @override
  State<ChatPage> createState() => _ChatPageState();
}

class _ChatPageState extends State<ChatPage> {
  final _ctrl = TextEditingController();

  void _send() {
    if (_ctrl.text.trim().isEmpty) return;
    widget.repo.send(_ctrl.text.trim());
    _ctrl.clear();
  }

  @override
  Widget build(BuildContext context) {
    final repo = widget.repo;
    return Scaffold(
      appBar: AppBar(
        title: ValueListenableBuilder(
          valueListenable: widget.socket.link,
          builder: (_, link, _) => Text('Chat (${link.name})'),
        ),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(24),
          child: ValueListenableBuilder(
            valueListenable: repo.online,
            builder: (_, users, _) => Text('Online: ${users.join(', ')}'),
          ),
        ),
      ),
      body: Column(children: [
        Expanded(
          child: ValueListenableBuilder(
            valueListenable: repo.messages,
            builder: (_, msgs, _) => ListView(children: [
              for (final m in msgs)
                ListTile(
                  title: Text(m.text),
                  subtitle: Text(m.user),
                  trailing: Icon(m.pending ? Icons.schedule : Icons.done, size: 16),
                ),
            ]),
          ),
        ),
        Padding(
          padding: const EdgeInsets.all(8),
          child: Row(children: [
            Expanded(child: TextField(controller: _ctrl, onSubmitted: (_) => _send())),
            IconButton(onPressed: _send, icon: const Icon(Icons.send)),
          ]),
        ),
      ]),
    );
  }
}
```

Como rodar:

```bash
dart server/bin/server.dart
cd app && flutter run -d chrome --dart-define=USER=ana
flutter run -d windows --dart-define=USER=bia   # segundo cliente (emulador Android: --dart-define=HOST=10.0.2.2)
```

O que observar:

- O título mostra `connecting`/`online`/`offline` e a lista "Online" muda quando o segundo cliente entra ou sai.
- Pare o servidor (Ctrl+C) e envie mensagens: ficam com o relógio (`pending`). Suba o servidor de novo: o cliente reconecta com backoff, esvazia a outbox e o relógio vira check, sem duplicar.
- O servidor guarda o histórico em memória; reiniciá-lo zera o `seq`. Em produção, persista o histórico (e a outbox do cliente em banco local, como no capítulo de offline-first).

---

## 17. Testes e erros comuns

Isole o transporte atrás de uma interface para testar sem rede e teste o protocolo real contra um servidor local.

Injete o transporte (`RealtimeTransport` com `incoming`, `send` e `close`) para trocar por um `FakeTransport` em testes: ele guarda o que foi enviado e expõe `serverPush(...)` para simular o servidor.

```dart
// Servidor de eco local com dart:io + WebSocketTransformer; o teste conecta com
// WebSocketChannel, envia "oi" e espera "eco:oi" em channel.stream.first.
```

| Cenário | Esperado |
|---|---|
| Servidor cai e volta | Reconecta com backoff e faz resume |
| Rede some sem `close` (túnel) | Heartbeat detecta e reconecta |
| Token expira | Renova antes de reconectar; sem loop |
| 1000 mensagens por segundo | UI estável (batching), memória estável |
| App vai para background e volta | Reconecta e busca snapshot |
| Mensagem duplicada ou payload inválido | Deduplicada por id / ignorada sem crash |

Ferramentas:

```bash
npx wscat -c "ws://localhost:8080/ws?token=..."
curl -N -H "Accept: text/event-stream" http://localhost:3000/events
mosquitto_sub -h localhost -t 'frota/+/pos' -v
```

MQTT Explorer ajuda a inspecionar tópicos; no Flutter web, a aba Network do Chrome mostra frames WebSocket.

Erros comuns:

| Erro | Consequência | Correção |
|---|---|---|
| Ouvir `channel.stream` mais de uma vez | `Stream has already been listened to` | Broadcast controller |
| Sem reconexão ou sem heartbeat | App "morre" após a primeira queda; conexão zumbi | Backoff com jitter e ping/pong com timeout |
| Reconectar sem fim com token inválido | Loop e bloqueio | Tratar close code de auth e renovar a sessão |
| `setState` a cada mensagem | Jank e bateria | Batching/sample; estado fora do widget |
| Conexão criada dentro de widget | Várias conexões, vazamento | Serviço singleton com ciclo de vida |
| `clientId` MQTT repetido | Dois clientes se derrubam | ID único por dispositivo/sessão |
| QoS 2 para tudo; assinar `#` no app | Latência e tráfego desnecessários | QoS 0/1 com idempotência; filtros específicos |
| Broker sem TLS nem autenticação | Qualquer um controla o dispositivo | TLS, usuários e ACL |
| Confiar na entrega durante quedas | Mensagens perdidas | `seq`/`lastSeq` e resume |
| Usar WebSocket para acordar app fechado | Não funciona | Push (FCM/APNs) |
| Esquecer timeouts do proxy/LB | Conexões cortadas a cada 60 s | Aumentar idle timeout e manter heartbeat |
| Cliente Socket.IO com servidor `ws` (ou o inverso) | Handshake falha | Mesmo protocolo nos dois lados |

## 18. Checklist

- [ ] Protocolo escolhido pela necessidade (WebSocket, SSE, MQTT, WebRTC) e documentado.
- [ ] Conexão em serviço único, fora de widgets, com estado observável.
- [ ] Reconexão automática com backoff exponencial e jitter; token renovado a cada tentativa.
- [ ] Heartbeat com timeout para detectar conexões mortas.
- [ ] Mensagens com envelope tipado, tolerantes a tipos desconhecidos.
- [ ] Resume após reconexão (`seq`/`lastSeq` ou snapshot via REST).
- [ ] Envio com `clientMsgId` e fila local para quando estiver offline.
- [ ] Streams de alta frequência com batching, sample ou debounce.
- [ ] Subscriptions, timers e controllers cancelados em `dispose`; conexão tratada no ciclo de vida do app.
- [ ] TLS em tudo (`wss://`, MQTT TLS); autenticação por usuário; ACL mínima por tópico.
- [ ] MQTT: QoS adequado, retain para estado, LWT para presença, `clientId` único.
- [ ] Broker em Docker com persistência, sem acesso anônimo e sem porta 1883 pública.
- [ ] Servidor com limite de payload, rate limit e validação de mensagens.
- [ ] Backplane (Redis/NATS) quando há mais de uma instância; timeouts de proxy compatíveis.
- [ ] Push (FCM/APNs) para o app fechado; realtime só com o app aberto.
- [ ] Transporte atrás de interface, com testes de queda e reconexão.
