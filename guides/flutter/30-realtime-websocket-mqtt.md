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
- [16. Testes e erros comuns](#16-testes-e-erros-comuns)
- [17. Projeto TaskFlow – Etapa 09: tempo real com WebSocket](#17-projeto-taskflow--etapa-09-tempo-real-com-websocket)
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

## 16. Testes e erros comuns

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

---

## 17. Projeto TaskFlow – Etapa 09: tempo real com WebSocket

### Objetivo e resultado

Até a etapa 08 o TaskFlow só via mudanças feitas por outras pessoas quando sincronizava (push da outbox e pull). Nesta etapa o app passa a ouvir o servidor: quando alguém cria, altera ou remove uma tarefa, o evento chega por WebSocket, é aplicado no banco local com last-write-wins (LWW) e a lista atualiza sozinha, porque a UI já observa o banco.

Não há servidor WebSocket neste projeto. O app é testado com um fake de `TaskEventsSource`, controlado pelo teste, e a implementação real (`WebSocketTaskEventsSource`) é verificada com um conector falso que simula quedas. Para apontar para um servidor real, basta trocar a URL no provider (Passo 6) e fazer o servidor enviar os dois formatos de mensagem do Passo 2.

### Passo 1 – Adicionar o pacote

```bash
flutter pub add web_socket_channel
```

O comando acrescenta a linha abaixo ao `pubspec.yaml`:

```yaml
# pubspec.yaml
dependencies:
  web_socket_channel: ^3.0.3
```

### Passo 2 – Modelar os eventos e o codec

Dois eventos bastam: tarefa criada ou alterada, e tarefa removida. Uma `sealed class` faz o compilador exigir que todo `switch` trate os dois casos.

```dart
// lib/features/tasks/domain/task_event.dart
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

O codec converte o texto JSON em `TaskEvent`. Mensagem inválida ou de tipo desconhecido vira `null`, para que um dado ruim não derrube a conexão. O servidor deve enviar `{"type":"task.upserted","task":{...}}` ou `{"type":"task.deleted","id":"..."}`.

```dart
// lib/features/tasks/data/task_event_codec.dart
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

### Passo 3 – Criar a abstração da origem dos eventos

O restante do app conhece apenas esta interface. O WebSocket é um detalhe de implementação, e é isso que permite testar sem servidor.

```dart
// lib/features/tasks/data/task_events_source.dart
import '../domain/task_event.dart';

abstract interface class TaskEventsSource {
  /// Stream "para sempre": reconecta sozinho até o listener cancelar.
  Stream<TaskEvent> events();
}
```

### Passo 4 – Implementar o WebSocket com backoff

O `Backoff` espera 1 s, 2 s, 4 s... até o teto de 30 s. O `Connector` é a costura de teste: por padrão abre um `WebSocketChannel`, mas o teste injeta um stream qualquer.

```dart
// lib/features/tasks/data/websocket_task_events_source.dart (trecho)
class Backoff {
  // base = 1 s e max = 30 s por padrão; _attempt começa em 0.
  Duration next() {
    final delay = base * (1 << _attempt);
    if (delay < max) _attempt++;
    return delay < max ? delay : max;
  }

  void reset() => _attempt = 0;
}

typedef Connector = Stream<String> Function(Uri url);

Stream<String> _connectWebSocket(Uri url) {
  final channel = WebSocketChannel.connect(url);
  // Falha de conexão também chega pelo stream; evita erro "não tratado".
  channel.ready.catchError((Object _) {});
  return channel.stream.map((m) => m.toString());
}
```

A fonte em si liga o stream da conexão ao de eventos. Erro ou fim da conexão agenda uma nova tentativa depois do backoff; qualquer mensagem recebida zera o backoff, pois indica conexão saudável. O `StreamController` chama `connect` em `onListen` e, em `onCancel`, cancela o timer e a assinatura e fecha o controller.

```dart
// lib/features/tasks/data/websocket_task_events_source.dart (trecho de events())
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
```

### Passo 5 – Aplicar os eventos com last-write-wins

O `SyncService` ganha o método `applyEvent`, que reaproveita o `_applyRemote` do pull (e portanto o `resolveConflict`). Uma exclusão remota usa o novo `deleteRemote` do DAO, que não entra na outbox, para não devolver ao servidor o que ele mesmo mandou.

```dart
// lib/features/tasks/data/sync_service.dart (trecho)
/// Aplica um evento de tempo real com a mesma regra de conflito do pull.
Future<void> applyEvent(TaskEvent event) => switch (event) {
      TaskUpserted(:final task) => _applyRemote(task),
      TaskDeleted(:final id) => _dao.deleteRemote(id),
    };
```

O `RealtimeListener` é a ponte: assina a origem e entrega cada evento ao `SyncService`.

```dart
// lib/features/tasks/data/realtime_listener.dart
class RealtimeListener {
  RealtimeListener(this._source, this._sync);

  void start() {
    _subscription ??= _source.events().listen(
          (event) => unawaited(_sync.applyEvent(event)),
        );
  }

  void dispose() => _subscription?.cancel();
}
```

### Passo 6 – Registrar os providers

Em `repository_providers.dart`, o provider da origem aponta para a URL do servidor. Esta é a única linha a mudar para usar um servidor real.

```dart
// lib/features/tasks/data/repository_providers.dart (trecho)
final taskEventsSourceProvider = Provider<TaskEventsSource>(
  (ref) => WebSocketTaskEventsSource(Uri.parse('wss://api.taskflow.example/ws')),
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

Para ativar a escuta, o `TasksNotifier` lê o provider em `build()`:

```dart
// lib/features/tasks/presentation/tasks_providers.dart (trecho)
// dentro de TasksNotifier.build():
ref.read(realtimeProvider); // começa a ouvir o servidor em tempo real
```

### Como testar

Nos testes, o `taskEventsSourceProvider` é sobrescrito em `testOverrides` por `FakeTaskEventsSource` (`test/support/fake_events_source.dart`), que expõe um `StreamController` broadcast e o método `emit(event)` para o teste injetar eventos. O arquivo `test/features/tasks/realtime_test.dart` cobre o codec, o backoff, a reconexão e o listener. O teste de reconexão faz a primeira conexão cair com erro e a segunda entregar uma mensagem:

```dart
// test/features/tasks/realtime_test.dart (trecho)
test('WebSocketTaskEventsSource reconecta depois de uma queda', () async {
  var connections = 0;
  final source = WebSocketTaskEventsSource(
    Uri.parse('wss://x'),
    backoff: Backoff(base: const Duration(milliseconds: 1)),
    connector: (_) {
      connections++;
      return connections == 1
          ? Stream<String>.error(Exception('queda'))
          : Stream.value(_upserted);
    },
  );

  expect(await source.events().first, isA<TaskUpserted>());
  expect(connections, 2);
});
```

O teste do listener emite uma versão nova, uma versão mais antiga (ignorada pelo LWW) e uma exclusão, conferindo o banco a cada passo. Rode tudo com `flutter test`.

### O que aprendemos

- Uma interface (`TaskEventsSource`) isola o transporte: trocar WebSocket por SSE ou MQTT não afeta o listener nem os testes.
- Backoff exponencial com `reset()` ao receber dados evita martelar o servidor e recupera rápido depois de uma queda.
- Eventos de tempo real passam pelo mesmo `resolveConflict` do pull, então o resultado é consistente, qualquer que seja o canal.
- O tempo real escreve no banco local e a UI só observa o banco; não existe um segundo caminho de atualização de tela.
- Um `Connector` injetável permite testar reconexão sem rede nem servidor.

### Próxima etapa

Na etapa 10, em Código nativo com Platform Channels, o TaskFlow passa a chamar código nativo de cada plataforma.

---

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
