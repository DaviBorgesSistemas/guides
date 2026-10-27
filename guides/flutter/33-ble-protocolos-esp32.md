# BLE Avançado e ESP32 – Guia de Referência

## Índice

- [1. Comunicação contínua com notify, indicate e streams](#1-comunicação-contínua-com-notify-indicate-e-streams)
- [2. Protocolos binários customizados](#2-protocolos-binários-customizados)
- [3. Reconexão resiliente](#3-reconexão-resiliente)
- [4. BLE em background](#4-ble-em-background)
- [5. Firmware ESP32](#5-firmware-esp32)
- [6. OTA via BLE](#6-ota-via-ble)
- [7. Projeto: Dashboard de sensor BLE](#7-projeto-dashboard-de-sensor-ble)
- [8. Projeto extra: BLE Terminal com Nordic UART Service](#8-projeto-extra-ble-terminal-com-nordic-uart-service)
- [9. Visão geral: BLE Mesh, peripheral mode e multi-device](#9-visão-geral-ble-mesh-peripheral-mode-e-multi-device)
- [10. Erros comuns](#10-erros-comuns)
- [11. Projeto TaskFlow – Etapa 11 (parte 2): pacote de sensor e dashboard](#11-projeto-taskflow--etapa-11-parte-2-pacote-de-sensor-e-dashboard)
- [12. Checklist](#12-checklist)

---

## 1. Comunicação contínua com notify, indicate e streams

Em sensores, o peripheral publica leituras periodicamente e o app se inscreve uma vez, tratando os valores como um `Stream` Dart.

| Mecanismo | Quando | Custo |
|---|---|---|
| Polling com `read` | Dado raro (versão, serial) | Uma ida e volta por leitura; gasta bateria |
| Notify | Telemetria contínua | Sem ACK; pode perder pacote |
| Indicate | Alarmes e confirmações que não podem se perder | ACK por pacote; throughput menor |

- Inscreva uma vez por characteristic e distribua para vários ouvintes (stream broadcast ou Riverpod).
- A taxa máxima depende do **connection interval** (7,5 ms a 4 s). Telemetria de 1 Hz é trivial; a 100 Hz, agrupe amostras no mesmo pacote.
- Ao desconectar, a inscrição morre: o stream deve completar ou emitir erro e o código reinscrever após reconectar.

Um helper mínimo: `Stream<Uint8List> notifications(BluetoothCharacteristic c) async* { await c.setNotifyValue(true); yield* c.onValueReceived.map(Uint8List.fromList); }`.

Para streams intensos, prefira PHY 2M e Data Length Extension no firmware, write sem resposta e MTU alto: com MTU 247 e intervalo de 15 ms é possível chegar a dezenas de kB/s.

---

## 2. Protocolos binários customizados

Texto (`"24.5;61"`) é simples, mas gasta bytes e exige parse de string. Com 20 bytes de payload padrão, protocolos binários compactos são a norma.

### 2.1 Uint8List, ByteData e endianness

`Uint8List` é a visão de bytes; `ByteData` lê e escreve inteiros e floats com endianness explícita.

Tipos: `getUint8`/`getInt8` (1 byte), `getUint16`/`getInt16` (2), `getUint32`/`getInt32` (4) e `getFloat32` (IEEE 754, 4).

Prefira **inteiros escalados** (centésimos de grau) a floats: são determinísticos e menores. A especificação do Bluetooth e as CPUs ESP32, ARM e nRF usam **little-endian** (0x1234 vai no fio como `34 12`); use `Endian.little` em todo o protocolo e registre isso na documentação. Em `ByteData`, índice fora do buffer lança `RangeError`: capture no parser.

### 2.2 Estrutura de um frame

```text
Offset  Tam   Campo    Descrição
0       1     SOF      0xA5 (marcador de início)
1       1     VER      Versão do protocolo
2       1     TYPE     0x01 = leitura, 0x02 = alarme
3       1     SEQ      Sequência 0-255 circular (detecta perda)
4       1     LEN      Tamanho do payload
5       LEN   PAYLOAD  Dados
5+LEN   2     CRC16    CRC-16/CCITT-FALSE sobre bytes 1..(4+LEN), little-endian

Payload 0x01 (8 bytes): int16 temp (centésimos), uint16 umidade (centésimos), uint16 bateria (mV), uint16 uptime (s)
```

### 2.3 Checksum e CRC

Opções: soma ou XOR (1 byte, protocolos triviais), CRC-16/CCITT-FALSE (2 bytes, bom equilíbrio) e CRC-32 (4 bytes, blocos grandes e OTA). O enlace BLE já tem CRC de 24 bits; o CRC da aplicação detecta bugs de framing, truncamento e erros de firmware. CRC-16/CCITT-FALSE: polinômio 0x1021, inicial 0xFFFF, sem reflexão e sem XOR final; para `"123456789"` o resultado é `0x29B1`. Em C++ (firmware):

```cpp
uint16_t crc16_ccitt(const uint8_t* d, size_t len) {
  uint16_t crc = 0xFFFF;
  for (size_t i = 0; i < len; i++) {
    crc ^= (uint16_t)d[i] << 8;
    for (int b = 0; b < 8; b++)
      crc = (crc & 0x8000) ? (uint16_t)((crc << 1) ^ 0x1021) : (uint16_t)(crc << 1);
  }
  return crc;
}
```

### 2.4 Codec em Dart

```dart
import 'dart:typed_data';

const kSof = 0xA5;
const kVersion = 1;

sealed class SensorMessage {
  const SensorMessage(this.seq);
  final int seq;
}

class ReadingMessage extends SensorMessage {
  const ReadingMessage(super.seq, {required this.temperatureC,
      required this.humidity, required this.batteryMv, required this.uptimeS});
  final double temperatureC, humidity;
  final int batteryMv, uptimeS;
}

class AlarmMessage extends SensorMessage {
  const AlarmMessage(super.seq, this.code);
  final int code;
}

class ProtocolException implements Exception {
  const ProtocolException(this.message);
  final String message;
}

int crc16Ccitt(List<int> data, {int start = 0, int? end}) {
  var crc = 0xFFFF;
  for (var k = start; k < (end ?? data.length); k++) {
    crc ^= (data[k] & 0xFF) << 8;
    for (var i = 0; i < 8; i++) {
      crc = ((crc & 0x8000) != 0 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xFFFF;
    }
  }
  return crc;
}

class SensorCodec {
  const SensorCodec();
  static const _head = 5; // SOF VER TYPE SEQ LEN

  SensorMessage decode(Uint8List f) {
    if (f.length < _head + 2) throw const ProtocolException('frame curto');
    final bd = ByteData.sublistView(f);
    if (bd.getUint8(0) != kSof) throw const ProtocolException('SOF inválido');
    if (bd.getUint8(1) != kVersion) throw const ProtocolException('versão não suportada');
    final type = bd.getUint8(2), seq = bd.getUint8(3), len = bd.getUint8(4);
    if (f.length != _head + len + 2) throw const ProtocolException('LEN inconsistente');
    if (bd.getUint16(_head + len, Endian.little) !=
        crc16Ccitt(f, start: 1, end: _head + len)) {
      throw const ProtocolException('CRC inválido');
    }
    final p = ByteData.sublistView(f, _head, _head + len);
    switch (type) {
      case 0x01:
        if (len < 8) throw const ProtocolException('payload curto');
        return ReadingMessage(seq,
            temperatureC: p.getInt16(0, Endian.little) / 100,
            humidity: p.getUint16(2, Endian.little) / 100,
            batteryMv: p.getUint16(4, Endian.little),
            uptimeS: p.getUint16(6, Endian.little));
      case 0x02:
        return AlarmMessage(seq, p.getUint8(0));
      default:
        throw ProtocolException('tipo desconhecido: $type');
    }
  }
}
```

Teste unitário, sem BLE: `expect(crc16Ccitt('123456789'.codeUnits), 0x29B1)`; monte um frame com `ByteData`, confira `decode` e verifique que alterar um byte do payload faz `decode` lançar `ProtocolException`.

### 2.5 Framing para mensagens grandes

Quando a mensagem passa de `MTU - 3` bytes, ela chega fragmentada em várias notificações.

Dois padrões: **delimitador** (SOF + LEN, acumulando bytes e extraindo frames completos; indicado para streams contínuos como UART) e **cabeçalho de fragmento** (`[idx, total]` ou flags first/last; indicado para mensagens esporádicas grandes).

Reassembler baseado em SOF e LEN, tolerante a lixo e a pacotes partidos:

```dart
class FrameAssembler {
  List<int> _buf = [];

  List<Uint8List> add(List<int> chunk) {
    _buf = [..._buf, ...chunk];
    final frames = <Uint8List>[];
    while (true) {
      final start = _buf.indexOf(kSof);
      if (start < 0) {
        _buf = [];
        break;
      }
      _buf = _buf.sublist(start); // descarta lixo antes do SOF
      if (_buf.length < 5) break;
      final total = 5 + _buf[4] + 2;
      if (_buf.length < total) break; // frame incompleto
      final f = Uint8List.fromList(_buf.sublist(0, total));
      if (crc16Ccitt(f, start: 1, end: total - 2) ==
          ByteData.sublistView(f).getUint16(total - 2, Endian.little)) {
        frames.add(f);
        _buf = _buf.sublist(total);
      } else {
        _buf = _buf.sublist(1); // falso SOF: avança 1 byte
      }
    }
    return frames;
  }
}
```

Para escrever blocos grandes (comandos, OTA), fragmente por `device.mtuNow - 3`. Em `withoutResponse` o Android pode descartar escritas se o buffer do controlador encher; para garantia, use write com resposta ou ACK por janela no protocolo.

### 2.6 Versionamento

- Byte `VER` em cada frame e, opcionalmente, uma characteristic de versão lida após conectar para escolher o codec.
- Campos novos só no fim do payload: o parser antigo ignora o resto (por isso `len < 8`, não `len != 8`); tipos novos viram "desconhecido" em vez de quebrar.
- Bitmask de capabilities para recursos opcionais do firmware.

Nunca reordene campos nem mude o tamanho de um existente; aumente `VER` ao quebrar compatibilidade; mantenha uma tabela firmware x app. Exponha também o Device Information Service (0x180A) com `Firmware Revision` (0x2A26).

---

## 3. Reconexão resiliente

Conexões caem por distância, interferência, reboot do firmware ou suspensão do app. Trate isso como operação normal.

Estados: `connecting`, `discovering`, `ready`, `reconnecting` (volta a `connecting` com backoff após falha ou queda) e `stopped`.

Elementos: máquina de estados explícita; backoff exponencial com jitter; reinscrição completa a cada conexão (`discoverServices`, MTU, `setNotifyValue`); **watchdog de dados** (sem notify em N segundos, a conexão é considerada morta mesmo que o SO diga "conectado"); cancelamento limpo ao sair da tela.

```dart
import 'dart:async';
import 'dart:math';

import 'package:flutter_blue_plus/flutter_blue_plus.dart';

enum LinkState { connecting, discovering, ready, reconnecting, stopped }

class ResilientLink {
  ResilientLink({required this.device, required this.onReady});

  final BluetoothDevice device;
  final Future<void> Function(List<BluetoothService>) onReady; // reinscreve notifies
  final _state = StreamController<LinkState>.broadcast();
  Stream<LinkState> get state => _state.stream;
  StreamSubscription<BluetoothConnectionState>? _sub;
  Timer? _watchdog;
  int _attempt = 0;
  bool _running = false, _looping = false;

  Future<void> start() async {
    _running = true;
    _sub = device.connectionState.listen((s) {
      if (s == BluetoothConnectionState.disconnected && _running) _loop();
    });
    await _loop();
  }

  /// Chame a cada dado válido para zerar o watchdog.
  void feed() {
    _watchdog?.cancel();
    _watchdog = Timer(const Duration(seconds: 10), () {
      if (_running && device.isConnected) device.disconnect(); // força o ciclo
    });
  }

  Future<void> _loop() async {
    if (_looping) return;
    _looping = true;
    try {
      while (_running) {
        _state.add(_attempt == 0 ? LinkState.connecting : LinkState.reconnecting);
        try {
          await device.connect(timeout: const Duration(seconds: 12), mtu: 247);
          _state.add(LinkState.discovering);
          await onReady(await device.discoverServices());
          _attempt = 0;
          _state.add(LinkState.ready);
          feed();
          return;
        } catch (_) {
          final base = min(30000, 500 * (1 << min(++_attempt, 6)));
          await Future<void>.delayed(
              Duration(milliseconds: base + Random().nextInt(base ~/ 4 + 1)));
        }
      }
    } finally {
      _looping = false;
    }
  }

  Future<void> stop() async {
    _running = false;
    _watchdog?.cancel();
    await _sub?.cancel();
    await device.disconnect();
    await _state.close();
  }
}
```

No iOS, prefira `autoConnect` (pedido pendente do CoreBluetooth, que funciona até com o app suspenso) a laços de retry em Dart quando o app vai para background.

---

## 4. BLE em background

### 4.1 Android: foreground service

Desde o Android 8 o sistema encerra processos em background agressivamente. Para manter a conexão com a tela desligada, use um **foreground service** com notificação persistente; no Android 14+ o tipo `connectedDevice` é obrigatório.

Declare no manifest `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_CONNECTED_DEVICE` e `POST_NOTIFICATIONS`, e o `<service>` do pacote com `android:foregroundServiceType="connectedDevice"`.

Pacotes (confira versões e a configuração do serviço no pub.dev): `flutter_foreground_task` (isolate Dart com troca de mensagens com a UI) e `flutter_background_service`. O padrão com o primeiro: um `TaskHandler` cujo `onStart` reconecta ao último device e inscreve os notifies, iniciado por `FlutterForegroundTask.startService(notificationTitle: ..., callback: startCallback)`.

- Fabricantes (Xiaomi, Huawei, Samsung) têm otimização de bateria própria: oriente o usuário a desativá-la para o app quando o monitoramento for crítico.
- Cada isolate tem sua instância do plugin. Defina **um único dono** da conexão (o serviço) e deixe a UI apenas consumir mensagens (isolates e canais nativos: capítulo de platform channels).

### 4.2 iOS: limites e state restoration

- **Capability** `bluetooth-central` em Background Modes: a conexão ativa é mantida e as notificações acordam o app por poucos segundos (sem processamento pesado).
- **Scan em background** só com filtro por service UUID, espaçado e sem `continuousUpdates`.
- **App suspenso** pode ser encerrado; com **state restoration** o iOS o relança em eventos BLE. Se o usuário encerrar o app (swipe), o sistema não o relança.

No `flutter_blue_plus`, a restauração é habilitada com `FlutterBluePlus.setOptions(restoreState: true)` (iOS e macOS; confira a documentação do pacote).

Estratégia prática: conecte com `autoConnect`, mantenha o notify ligado, trate cada notificação rapidamente (grave localmente) e dispare uma notificação local para alertas. No Android o Dart roda continuamente no foreground service (com notificação persistente obrigatória); no iOS só há intervalos curtos por evento.

---|---|---|
| Conexão com tela desligada | Sim (foreground service) | Sim (`bluetooth-central`) |
| Dart rodando continuamente | Sim, no serviço | Não; só intervalos curtos por evento |
| Notificação persistente obrigatória | Sim | Não |

---

## 5. Firmware ESP32

| Opção | Linguagem | Vantagens | Desvantagens |
|---|---|---|---|
| Arduino com NimBLE-Arduino | C++ | Simples, pouca RAM e flash | Menos controle do controlador |
| ESP-IDF com NimBLE | C | Controle total, FreeRTOS nativo, produção | Curva maior |

ESP32, S3, C3 e C6 suportam BLE; o ESP32-S2 não tem Bluetooth. Usamos `h2zero/NimBLE-Arduino` (confira a versão atual; os exemplos seguem a API 2.x, e na 1.4 as assinaturas de callback mudam: `onConnect(NimBLEServer*, ble_gap_conn_desc*)`, `onWrite(NimBLECharacteristic*)`).

### 5.1 Servidor GATT com NimBLE-Arduino

Publica temperatura e umidade no frame da seção 2.2 (characteristic com notify) e recebe comandos (characteristic de escrita) para mudar o intervalo de amostragem.

```cpp
#include <NimBLEDevice.h>

#define SERVICE_UUID "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define SENSOR_UUID  "beb5483e-36e1-4688-b7f5-ea07361b26a8"
#define COMMAND_UUID "1c95d5e3-d8f7-413a-bf3d-7a2e5d7be87e"

NimBLECharacteristic* sensorChar;
volatile bool connected = false;
volatile uint32_t intervalMs = 1000;
uint8_t seq = 0;

uint16_t crc16_ccitt(const uint8_t* d, size_t len) { /* ver seção 2.3 */ }

// Frame: SOF VER TYPE SEQ LEN PAYLOAD CRC16(LE)
size_t buildFrame(uint8_t type, const uint8_t* p, uint8_t len, uint8_t* out) {
  out[0] = 0xA5; out[1] = 1; out[2] = type; out[3] = seq++; out[4] = len;
  memcpy(&out[5], p, len);
  uint16_t crc = crc16_ccitt(&out[1], 4 + len);
  out[5 + len] = crc & 0xFF;
  out[6 + len] = crc >> 8;
  return 7 + len;
}

class ServerCb : public NimBLEServerCallbacks {
  void onConnect(NimBLEServer*, NimBLEConnInfo&) override { connected = true; }
  void onDisconnect(NimBLEServer*, NimBLEConnInfo&, int reason) override {
    connected = false;
    NimBLEDevice::startAdvertising(); // sem isso o device some até o reset
  }
};

class CommandCb : public NimBLECharacteristicCallbacks {
  void onWrite(NimBLECharacteristic* c, NimBLEConnInfo&) override {
    NimBLEAttValue v = c->getValue();
    if (v.size() >= 3 && v.data()[0] == 0x01) { // 0x01 = intervalo, uint16 LE em ms
      uint16_t ms = v.data()[1] | (v.data()[2] << 8);
      if (ms >= 100 && ms <= 60000) intervalMs = ms;
    }
  }
};

void setup() {
  NimBLEDevice::init("ESP32-Sensor");
  NimBLEDevice::setMTU(247);
  NimBLEServer* server = NimBLEDevice::createServer();
  server->setCallbacks(new ServerCb());
  NimBLEService* svc = server->createService(SERVICE_UUID);
  sensorChar = svc->createCharacteristic(SENSOR_UUID,
      NIMBLE_PROPERTY::READ | NIMBLE_PROPERTY::NOTIFY);
  svc->createCharacteristic(COMMAND_UUID,
      NIMBLE_PROPERTY::WRITE | NIMBLE_PROPERTY::WRITE_NR)->setCallbacks(new CommandCb());
  svc->start();

  NimBLEAdvertising* adv = NimBLEDevice::getAdvertising();
  adv->addServiceUUID(SERVICE_UUID); // permite filtro de scan e scan em background no iOS
  adv->start();
}

void loop() {
  static uint32_t last = 0;
  if (connected && millis() - last >= intervalMs) {
    last = millis();
    // Troque por DHT22, BME280, SHT31...
    float t = 24.0f + 3.0f * sin(millis() / 10000.0f), h = 60.0f;
    int16_t t100 = lroundf(t * 100);
    uint16_t h100 = lroundf(h * 100), batt = 3700, up = (millis() / 1000) & 0xFFFF;
    uint8_t p[8] = { (uint8_t)t100, (uint8_t)(t100 >> 8), (uint8_t)h100, (uint8_t)(h100 >> 8),
                     (uint8_t)batt, (uint8_t)(batt >> 8), (uint8_t)up, (uint8_t)(up >> 8) };
    uint8_t frame[32];
    size_t n = buildFrame(0x01, p, sizeof(p), frame);
    sensorChar->setValue(frame, n);
    sensorChar->notify(); // só chega se o cliente escreveu o CCCD
  }
  delay(10);
}
```

A biblioteca cria o descriptor 0x2902 automaticamente para characteristics com NOTIFY. Não bloqueie callbacks: elas rodam na task do host BLE. Para o alarme (`TYPE 0x02`), monte outro frame com `buildFrame` e notifique da mesma forma.

### 5.2 Alternativa com ESP-IDF e FreeRTOS

No ESP-IDF, uma task FreeRTOS lê o sensor e publica em uma fila, enquanto o host NimBLE (outra task) envia as notificações. Parta do exemplo oficial `bluetooth/nimble/bleprph` (advertising e eventos GAP) e acrescente o service. Trecho essencial (UUID de 128 bits em little-endian, ordem inversa da string):

```c
static const struct ble_gatt_svc_def gatt_svcs[] = {{
    .type = BLE_GATT_SVC_TYPE_PRIMARY,
    .uuid = &svc_uuid.u,
    .characteristics = (struct ble_gatt_chr_def[]){{
        .uuid = &chr_uuid.u, .access_cb = sensor_access, .val_handle = &sensor_val_handle,
        .flags = BLE_GATT_CHR_F_READ | BLE_GATT_CHR_F_NOTIFY,
    }, {0}},
}, {0}};

// Dentro da sensor_task, a cada leitura (conn_handle vem do gap_event_cb):
ble_gatts_notify_custom(conn_handle, sensor_val_handle, ble_hs_mbuf_from_flat(b, sizeof(b)));
```

Em `app_main`: `nvs_flash_init()`, `nimble_port_init()`, `ble_svc_gap_init()`, `ble_svc_gatt_init()`, `ble_gatts_count_cfg(gatt_svcs)`, `ble_gatts_add_svcs(gatt_svcs)`, `nimble_port_freertos_init(host_task)` e a criação da `sensor_task`.

### 5.3 Boas práticas de firmware

Reinicie o advertising ao desconectar (senão o device some até o reset), inclua service UUID e nome curto no advertising (31 bytes), use advertising de 100 a 500 ms, ajuste os connection params após conectar, use light/deep sleep entre amostras, mantenha o watchdog (TWDT) ativo, exponha o Device Information Service e nunca bloqueie callbacks BLE.

---

## 6. OTA via BLE

OTA (over-the-air) atualiza o firmware sem cabo. Via BLE é lento (kB/s): 1 MB a 10 kB/s leva cerca de 100 s, e na prática 2 a 5 minutos.

Opções: protocolo próprio sobre GATT (fluxo abaixo), Nordic DFU (`nordic_dfu`, só para chips nRF, não serve para ESP32) ou OTA via Wi-Fi disparada por BLE (o BLE só provisiona a rede e comanda; bem mais rápido).

```text
App                                         ESP32
 | 1. read versão atual (DIS 0x2A26)           |
 | 2. write CTRL: START(tamanho, CRC32, ver)   |-- esp_ota_begin (partição inativa)
 |<-- notify CTRL: READY(mtu, janela) ---------|
 | 3. write DATA (sem resposta): blocos 0..N   |-- esp_ota_write
 |<-- notify CTRL: ACK(offset) por janela -----|   (controle de fluxo)
 | 4. write CTRL: END                          |-- esp_ota_end (valida imagem e CRC32)
 |<-- notify CTRL: OK / ERRO(code) ------------|-- esp_ota_set_boot_partition, reinicia
 | 5. reconecta, lê a nova versão              |   valida e marca o app como válido
```

- **Duas partições OTA** (`ota_0` e `ota_1`) mais `otadata`: o firmware novo vai para a inativa; nunca grave sobre a partição em execução.
- **Integridade**: CRC32 ou SHA-256 verificado no firmware antes de ativar. Em produção, Secure Boot e assinatura de imagem.
- **Rollback**: `CONFIG_BOOTLOADER_APP_ROLLBACK_ENABLE` e `esp_ota_mark_app_valid_cancel_rollback()` só após o auto-teste do novo firmware.
- **Controle de fluxo**: o app escreve blocos de `mtuNow - 3` bytes com `withoutResponse: true`, mantém no máximo uma janela de blocos sem ACK e reenvia a partir do offset confirmado. Use MTU alto, `wakelock_plus` e exija bateria mínima antes de iniciar.

---

## 7. Projeto: Dashboard de sensor BLE

Objetivo: conectar ao ESP32 da seção 5, mostrar temperatura e umidade atuais, desenhar gráficos em tempo real, manter histórico em memória e disparar alertas por limiar. Continua a arquitetura feature-first com Riverpod do capítulo anterior; o `SensorCodec`, o `FrameAssembler` e o `ResilientLink` vêm das seções 2 e 3.

```text
lib/features/sensor_dashboard/
  domain/        protocol.dart (seção 2.4)
  data/          sensor_repository.dart, resilient_link.dart (seção 3)
  application/   dashboard_controller.dart
  presentation/  dashboard_page.dart, widgets/realtime_chart.dart
```

### 7.1 Repository do sensor

```dart
import 'dart:async';
import 'dart:typed_data';

import 'package:flutter_blue_plus/flutter_blue_plus.dart';

import '../domain/protocol.dart';
import 'resilient_link.dart';

final _service = Guid('4fafc201-1fb5-459e-8fcc-c5c9c331914b');
final _sensor = Guid('beb5483e-36e1-4688-b7f5-ea07361b26a8');
final _command = Guid('1c95d5e3-d8f7-413a-bf3d-7a2e5d7be87e');

class SensorRepository {
  SensorRepository(this.device) {
    _link = ResilientLink(device: device, onReady: _onReady);
  }
  final BluetoothDevice device;
  late final ResilientLink _link;
  final _assembler = FrameAssembler();
  final _messages = StreamController<SensorMessage>.broadcast();
  StreamSubscription<List<int>>? _notifySub;
  BluetoothCharacteristic? _cmd;

  Stream<SensorMessage> get messages => _messages.stream;
  Stream<LinkState> get linkState => _link.state;
  Future<void> start() => _link.start();

  Future<void> _onReady(List<BluetoothService> services) async {
    final svc = services.firstWhere((s) => s.uuid == _service);
    final sensor = svc.characteristics.firstWhere((c) => c.uuid == _sensor);
    _cmd = svc.characteristics.where((c) => c.uuid == _command).firstOrNull;

    await _notifySub?.cancel();
    _notifySub = sensor.onValueReceived.listen((bytes) {
      for (final frame in _assembler.add(bytes)) {
        try {
          _messages.add(const SensorCodec().decode(frame));
          _link.feed(); // alimenta o watchdog
        } on ProtocolException {
          // frame inválido: descarta e segue
        }
      }
    });
    device.cancelWhenDisconnected(_notifySub!);
    await sensor.setNotifyValue(true);
  }

  /// Comando 0x01: intervalo de amostragem do firmware (uint16 LE, ms).
  Future<void> setInterval(Duration d) => _cmd!.write(
      (ByteData(3)..setUint8(0, 0x01)..setUint16(1, d.inMilliseconds, Endian.little))
          .buffer
          .asUint8List());

  Future<void> dispose() async {
    await _notifySub?.cancel();
    await _link.stop();
    await _messages.close();
  }
}
```

### 7.2 Controller com histórico e alertas

Histórico em buffer limitado (300 amostras) e alertas disparados só na **transição** (ok para violado), evitando spam a cada amostra.

```dart
import 'dart:collection';

import 'package:flutter_blue_plus/flutter_blue_plus.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../data/resilient_link.dart';
import '../data/sensor_repository.dart';
import '../domain/protocol.dart';

typedef SensorSample = ({DateTime time, double temperatureC, double humidity, int batteryMv});

class DashboardState {
  const DashboardState({this.link = LinkState.connecting, this.history = const [],
      this.alerts = const [], this.active = const {}, this.lost = 0});
  final LinkState link;
  final List<SensorSample> history;
  final List<String> alerts; // mais recentes primeiro
  final Set<String> active;  // limiares atualmente violados
  final int lost;

  SensorSample? get last => history.isEmpty ? null : history.last;

  DashboardState copyWith({LinkState? link, List<SensorSample>? history,
          List<String>? alerts, Set<String>? active, int? lost}) =>
      DashboardState(link: link ?? this.link, history: history ?? this.history,
          alerts: alerts ?? this.alerts, active: active ?? this.active,
          lost: lost ?? this.lost);
}

class DashboardController
    extends AutoDisposeFamilyNotifier<DashboardState, BluetoothDevice> {
  static const maxTemp = 28.0, maxHumidity = 80.0, minBatteryMv = 3300;
  final _history = ListQueue<SensorSample>();
  late final SensorRepository _repo;
  int? _lastSeq;
  @override
  DashboardState build(BluetoothDevice device) {
    _repo = SensorRepository(device);
    final subs = [
      _repo.linkState.listen((s) => state = state.copyWith(link: s)),
      _repo.messages.listen(_onMessage),
    ];
    ref.onDispose(() async {
      for (final s in subs) {
        await s.cancel();
      }
      await _repo.dispose();
    });
    _repo.start();
    return const DashboardState();
  }

  void _onMessage(SensorMessage m) {
    // Perda de pacotes pela sequência (circular em 0-255)
    final lost = state.lost + (_lastSeq == null ? 0 : (m.seq - _lastSeq! - 1) & 0xFF);
    _lastSeq = m.seq;
    if (m is! ReadingMessage) return;

    final s = (time: DateTime.now(), temperatureC: m.temperatureC,
        humidity: m.humidity, batteryMv: m.batteryMv);
    _history.addLast(s);
    if (_history.length > 300) _history.removeFirst();
    final now = {
      if (s.temperatureC > maxTemp) 'Temperatura alta: ${s.temperatureC} C',
      if (s.humidity > maxHumidity) 'Umidade alta: ${s.humidity} %',
      if (s.batteryMv < minBatteryMv) 'Bateria baixa: ${s.batteryMv} mV',
    };
    state = state.copyWith(
      history: List.unmodifiable(_history),
      lost: lost,
      active: now,
      alerts: [...now.difference(state.active), ...state.alerts].take(50).toList(),
    );
  }

  Future<void> setSamplingInterval(Duration d) => _repo.setInterval(d);
}

final dashboardControllerProvider = NotifierProvider.autoDispose
    .family<DashboardController, DashboardState, BluetoothDevice>(
  DashboardController.new,
);
```

Observe `state.alerts` com `ref.listen` para exibir SnackBar ou disparar `flutter_local_notifications`; `AlarmMessage` do firmware pode ser tratada no mesmo método.


### 7.3 Gráfico realtime com fl_chart

Adicione `fl_chart` ao `pubspec.yaml` (confira a versão atual no pub.dev). Widget reutilizávelcom janela deslizante dos últimos N segundos:

```dart
import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';

import '../../application/dashboard_controller.dart';

class RealtimeChart extends StatelessWidget {
  const RealtimeChart({super.key, required this.samples, required this.valueOf,
      required this.color, this.limit});

  final List<SensorSample> samples;
  final double Function(SensorSample) valueOf;
  final Color color;
  final double? limit; // linha de limiar
  static const window = Duration(minutes: 2);
  @override
  Widget build(BuildContext context) {
    if (samples.isEmpty) return const Center(child: Text('Aguardando dados...'));
    final now = samples.last.time;
    // Eixo X em segundos relativos a "agora" (negativo = passado)
    final spots = [
      for (final s in samples.where((s) => s.time.isAfter(now.subtract(window))))
        FlSpot(s.time.difference(now).inMilliseconds / 1000, valueOf(s)),
    ];
    final ys = spots.map((e) => e.y);

    return LineChart(
      duration: Duration.zero, // sem animação: atualizações frequentes
      LineChartData(
        minX: -window.inSeconds.toDouble(),
        maxX: 0,
        minY: ys.reduce((a, b) => a < b ? a : b) - 1,
        maxY: ys.reduce((a, b) => a > b ? a : b) + 1,
        clipData: const FlClipData.all(),
        borderData: FlBorderData(show: false),
        extraLinesData: ExtraLinesData(horizontalLines: [
          if (limit != null) HorizontalLine(y: limit!, color: Colors.red, dashArray: [6, 4]),
        ]),
        lineBarsData: [
          LineChartBarData(
            spots: spots,
            isCurved: true,
            color: color,
            dotData: const FlDotData(show: false),
            belowBarData: BarAreaData(show: true, color: color.withValues(alpha: 0.12)),
          ),
        ],
      ),
    );
  }
}
```

Desempenho: limite os pontos (300 a 1000) ou decime/agregue por média em taxas altas; desative a animação; isole o gráfico com `ref.watch(...select(...))`; acima de 30 Hz, faça throttle (agrupe a cada 100 ms) antes de atualizar o estado.

### 7.4 Tela do dashboard

```dart
import 'package:flutter/material.dart';
import 'package:flutter_blue_plus/flutter_blue_plus.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../application/dashboard_controller.dart';
import 'widgets/realtime_chart.dart';

class DashboardPage extends ConsumerWidget {
  const DashboardPage({super.key, required this.device});
  final BluetoothDevice device;
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final provider = dashboardControllerProvider(device);
    final state = ref.watch(provider);
    final last = state.last;

    Widget metric(String label, String value) => Expanded(
        child: Card(child: ListTile(title: Text(label), subtitle: Text(value))));

    return Scaffold(
      appBar: AppBar(
        title: Text(device.platformName),
        actions: [Chip(label: Text(state.link.name)), const SizedBox(width: 16)],
      ),
      body: ListView(padding: const EdgeInsets.all(16), children: [
        Row(children: [
          metric('Temperatura', '${last?.temperatureC.toStringAsFixed(1) ?? '--'} C'),
          metric('Umidade', '${last?.humidity.toStringAsFixed(1) ?? '--'} %'),
          metric('Perdidos', '${state.lost}'),
        ]),
        SizedBox(
          height: 200,
          child: RealtimeChart(
            samples: state.history,
            valueOf: (s) => s.temperatureC,
            color: Colors.deepOrange,
            limit: DashboardController.maxTemp,
          ),
        ),
        SizedBox(
          height: 200,
          child: RealtimeChart(
            samples: state.history,
            valueOf: (s) => s.humidity,
            color: Colors.blue,
            limit: DashboardController.maxHumidity,
          ),
        ),
        TextButton(
          onPressed: () => ref
              .read(provider.notifier)
              .setSamplingInterval(const Duration(milliseconds: 250)),
          child: const Text('Amostrar a 250 ms'),
        ),
        for (final a in state.alerts.take(10)) ListTile(dense: true, title: Text(a)),
      ]),
    );
  }
}
```

Evoluções: persistir o histórico (capítulo de persistência), exportar CSV e limiares configuráveis.

---

## 8. Projeto extra: BLE Terminal com Nordic UART Service

O **Nordic UART Service (NUS)** emula uma porta serial sobre BLE e é suportado por muitos módulos e apps (nRF Toolbox).

| Elemento | UUID | Propriedade | Sentido |
|---|---|---|---|
| Service | `6E400001-B5A3-F393-E0A9-E50E24DCCA9E` | | |
| RX | `6E400002-B5A3-F393-E0A9-E50E24DCCA9E` | write, write sem resposta | App para dispositivo |
| TX | `6E400003-B5A3-F393-E0A9-E50E24DCCA9E` | notify | Dispositivo para app |

Os nomes RX e TX são do ponto de vista do dispositivo. No firmware (NimBLE-Arduino), crie as duas characteristics no service NUS como na seção 5.1: a RX com `WRITE | WRITE_NR` e callback `onWrite` (que pode ecoar o texto), e a TX com `NOTIFY`, usada também para encaminhar o que chega pela Serial USB.

Cliente Flutter: montar linhas a partir de fragmentos (um notify pode terminar no meio de uma linha) e enviar texto respeitando o MTU.

```dart
final _nus = Guid('6E400001-B5A3-F393-E0A9-E50E24DCCA9E');
final _rxUuid = Guid('6E400002-B5A3-F393-E0A9-E50E24DCCA9E');
final _txUuid = Guid('6E400003-B5A3-F393-E0A9-E50E24DCCA9E');

class Terminal {
  Terminal(this.device);
  final BluetoothDevice device;
  late final BluetoothCharacteristic _rx;
  final lines = StreamController<String>.broadcast();
  String _partial = '';

  Future<void> open() async {
    await device.connect(timeout: const Duration(seconds: 15), mtu: 247);
    final svc = (await device.discoverServices()).firstWhere((s) => s.uuid == _nus);
    _rx = svc.characteristics.firstWhere((c) => c.uuid == _rxUuid);
    final tx = svc.characteristics.firstWhere((c) => c.uuid == _txUuid);
    final sub = tx.onValueReceived.listen((bytes) {
      final parts = (_partial + utf8.decode(bytes, allowMalformed: true)).split('\n');
      _partial = parts.removeLast(); // resto sem '\n' espera o próximo fragmento
      parts.map((l) => l.trimRight()).forEach(lines.add);
    });
    device.cancelWhenDisconnected(sub);
    await tx.setNotifyValue(true);
  }

  // send(): utf8.encode('$text
'), fragmentado em blocos de device.mtuNow - 3 bytes
  Future<void> send(String text) async {
    final data = utf8.encode('$text
'), n = device.mtuNow - 3;
    for (var i = 0; i < data.length; i += n) {
      await _rx.write(data.sublist(i, (i + n).clamp(0, data.length)));
    }
  }
}
```

Envolva `Terminal` em um `AutoDisposeFamilyNotifier` (como o `DashboardController`) que acumule as linhas em um estado imutável, e use um `ListView` monoespaçado com um `TextField` que chama `send`.

---

## 9. Visão geral: BLE Mesh, peripheral mode e multi-device

Conceitos apenas; a implementação completa foge do escopo do livro.

- **BLE Mesh**: rede em malha sobre BLE (muitos para muitos) com provisionamento, modelos (on/off, nível) e criptografia por rede e aplicação; comum em iluminação e automação predial. Não há pacote Dart consolidado: o celular atua como proxy node via GATT e usa SDKs nativos (nRF Mesh, ESP BLE Mesh) por platform channel.
- **Peripheral mode**: o celular anuncia e expõe um GATT server (`flutter_ble_peripheral`, `bluetooth_low_energy`); no iOS há limites (anúncio de nome e service só em foreground). Útil para beacons e testes.
- **Multi-device**: suportado, com limite prático de 5 a 7 conexões simultâneas.

Para múltiplos dispositivos: um repository por device (`family` do Riverpod, como no `DashboardController`), conexões em sequência (o Android falha com GATT 133 ao iniciar várias juntas) e taxas de notify limitadas, pois a banda do rádio é compartilhada. Para dezenas de nós, prefira um **gateway** (ESP32 que fala BLE com os sensores e publica via MQTT; capítulo de realtime e MQTT). Use Mesh só com muitos nós, cobertura por saltos e sem gateway central.

---

## 10. Erros comuns

| Problema | Causa | Solução |
|---|---|---|
| Perda silenciosa de notifies | Taxa alta, buffer cheio, sem ACK | `SEQ` para detectar; agrupar amostras; indicate para dados críticos |

---

## 11. Projeto TaskFlow – Etapa 11 (parte 2): pacote de sensor e dashboard

### Objetivo e resultado

Na parte 1 (capítulo anterior) o TaskFlow ganhou o scan BLE. Agora ele precisa entender o que o sensor diz. Esta parte entrega o modelo `SensorReading`, o pacote binário de 7 bytes com `parseSensorPacket` e `encodeSensorPacket`, os testes de unidade do parser, a tela de dashboard com temperatura e umidade, e o fluxo de teste com o `FakeBleRepository`.

Ao final, tocar em um sensor da lista abre `/sensors/:id`, conecta, mostra "Conectando..." e depois dois cartões com temperatura e umidade atualizando a cada notify.

### Passo 1: os modelos

`BleDevice` já existe. Acrescente `SensorReading`, a leitura já decodificada, com igualdade por valor para facilitar os testes:

```dart
// lib/features/sensors/domain/sensor_models.dart (trecho)
/// Uma leitura do sensor de temperatura e umidade.
class SensorReading {
  const SensorReading({
    required this.sequence,
    required this.temperatureC,
    required this.humidityPct,
  });

  final int sequence;
  final double temperatureC;
  final double humidityPct;
  // ... operator ==, hashCode e toString (arquivo completo no Apêndice A,
  // em lib/features/sensors/domain/sensor_models.dart)
}
```

### Passo 2: o formato do pacote

Sensor e app precisam concordar, byte a byte, sobre o que trafega na characteristic. Definimos um pacote de 7 bytes, little-endian:

| Byte | Conteúdo | Tipo | Exemplo |
|---|---|---|---|
| 0 | Cabeçalho fixo `0xA5` | uint8 | `A5` |
| 1 | Número de sequência | uint8 | `07` |
| 2-3 | Temperatura em centésimos de °C | int16 (com sinal) | `C4 09` = 2500 = 25,00 °C |
| 4-5 | Umidade em centésimos de % | uint16 | `70 17` = 6000 = 60,00 % |
| 6 | Checksum: soma dos bytes 0 a 5, módulo 256 | uint8 | `A5+07+C4+09+70+17 & FF` |

Little-endian significa que o byte menos significativo vem primeiro: 2500 é `0x09C4`, então os bytes 2 e 3 são `C4 09`. O cabeçalho permite descartar lixo; a sequência permite perceber pacotes perdidos; o checksum detecta corrupção. A temperatura tem sinal porque a estufa pode ficar abaixo de zero.

### Passo 3: parser e encoder

O `parseSensorPacket` devolve um `Result` (o mesmo tipo do restante do TaskFlow): `Success` com a leitura, ou `Failure` com o motivo. Ele valida tamanho, cabeçalho e checksum antes de decodificar com `ByteData`:

```dart
// lib/features/sensors/data/sensor_packet.dart
const packetHeader = 0xA5;
const packetLength = 7;

int _checksum(List<int> bytes) =>
    bytes.take(packetLength - 1).fold(0, (sum, b) => sum + b) & 0xFF;

Result<SensorReading> parseSensorPacket(List<int> raw) {
  if (raw.length != packetLength) {
    return Failure('Tamanho inválido: ${raw.length} bytes');
  }
  if (raw[0] != packetHeader) return const Failure('Cabeçalho inválido');
  if (_checksum(raw) != raw[6]) return const Failure('Checksum incorreto');

  // ByteData lê inteiros multi-byte; Endian.little = byte menos significativo primeiro.
  final data = ByteData.sublistView(Uint8List.fromList(raw));
  return Success(
    SensorReading(
      sequence: data.getUint8(1),
      temperatureC: data.getInt16(2, Endian.little) / 100,
      humidityPct: data.getUint16(4, Endian.little) / 100,
    ),
  );
}

/// Faz o caminho inverso (usado pelos testes e pelo fake).
Uint8List encodeSensorPacket(SensorReading r) {
  final data = ByteData(packetLength)
    ..setUint8(0, packetHeader)
    ..setUint8(1, r.sequence)
    ..setInt16(2, (r.temperatureC * 100).round(), Endian.little)
    ..setUint16(4, (r.humidityPct * 100).round(), Endian.little);
  data.setUint8(6, _checksum(data.buffer.asUint8List()));
  return data.buffer.asUint8List();
}
```

O arquivo começa com `import 'dart:typed_data';` e os imports de `core/result.dart` e `sensor_models.dart`; o comentário de documentação com a tabela de bytes também está nele (arquivo completo no Apêndice A, em `lib/features/sensors/data/sensor_packet.dart`).

### Passo 4: ligando o parser ao BLE

Na implementação com `flutter_blue_plus` (criada na parte 1), falta o método `readings`: descobrir os services, localizar a characteristic, ligar o notify e decodificar cada pacote. O pacote corrompido é simplesmente descartado.

```dart
// lib/features/sensors/data/flutter_blue_plus_ble_repository.dart (trecho)
  @override
  Stream<SensorReading> readings(String deviceId) async* {
    final device = BluetoothDevice.fromId(deviceId);
    final services = await device.discoverServices();
    final characteristic = services
        .firstWhere((s) => s.uuid == sensorService)
        .characteristics
        .firstWhere((c) => c.uuid == sensorCharacteristic);

    // "Notify": o sensor avisa a cada nova leitura, sem polling.
    await characteristic.setNotifyValue(true);
    await for (final bytes in characteristic.onValueReceived) {
      // Pacote corrompido é descartado; o próximo chega em instantes.
      if (parseSensorPacket(bytes) case Success(:final value)) yield value;
    }
  }
```

E no arquivo de providers, o `readingsProvider` conecta, entrega as leituras e desconecta sozinho quando a tela fecha:

```dart
// lib/features/sensors/presentation/sensors_providers.dart (trecho)
final readingsProvider =
    StreamProvider.autoDispose.family<SensorReading, String>((ref, id) async* {
  final ble = ref.watch(bleRepositoryProvider);
  await ble.connect(id);
  ref.onDispose(() => ble.disconnect(id));
  yield* ble.readings(id);
});
```

### Passo 5: a tela de dashboard

```dart
// lib/features/sensors/presentation/sensor_dashboard_page.dart (trecho)
class SensorDashboardPage extends ConsumerWidget {
  const SensorDashboardPage({super.key, required this.deviceId});

  final String deviceId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final reading = ref.watch(readingsProvider(deviceId));

    return Scaffold(
      appBar: AppBar(title: const Text('Sensor')),
      body: reading.when(
        loading: () => const Center(child: Text('Conectando...')),
        error: (e, _) => Center(child: Text('Falha na conexão: $e')),
        data: (r) => Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            children: [
              _MetricCard(
                icon: Icons.thermostat,
                label: 'Temperatura',
                value: '${r.temperatureC.toStringAsFixed(1)} °C',
              ),
              const SizedBox(width: 16),
              _MetricCard(
                icon: Icons.water_drop,
                label: 'Umidade',
                value: '${r.humidityPct.toStringAsFixed(1)} %',
              ),
            ],
          ),
        ),
      ),
    );
  }
}
```

O `_MetricCard` é um `Card` com ícone, valor e rótulo dentro de um `Expanded`; o arquivo completo está no Apêndice A, em `lib/features/sensors/presentation/sensor_dashboard_page.dart`.

### Passo 6: testes de unidade do parser

Crie `test/features/sensors/sensor_packet_test.dart`. O primeiro teste monta o pacote à mão, para provar que o formato da tabela está certo; o segundo cobre a temperatura negativa; o terceiro, os três erros:

```dart
// test/features/sensors/sensor_packet_test.dart (trecho)
  test('decodifica um pacote válido (little-endian)', () {
    // 0xA5, seq 7, temp 0x09C4 = 2500 (25,00 C), umid 0x1770 = 6000 (60,00 %)
    final bytes = [0xA5, 0x07, 0xC4, 0x09, 0x70, 0x17];
    final packet = [...bytes, bytes.reduce((a, b) => a + b) & 0xFF];

    final result = parseSensorPacket(packet) as Success<SensorReading>;

    expect(result.value.sequence, 7);
    expect(result.value.temperatureC, 25.0);
    expect(result.value.humidityPct, 60.0);
  });

  test('temperatura negativa (int16 com sinal)', () {
    const reading = SensorReading(sequence: 1, temperatureC: -5.25, humidityPct: 80);
    final parsed = parseSensorPacket(encodeSensorPacket(reading));
    expect((parsed as Success<SensorReading>).value, reading);
  });
```

O terceiro teste (`rejeita tamanho, cabeçalho e checksum inválidos`) codifica um pacote bom e o estraga de três formas: corta para 5 bytes, troca o cabeçalho por `0x00` e inverte o checksum com `^ 0xFF`; espera as mensagens "Tamanho...", "Cabeçalho inválido" e "Checksum incorreto". O arquivo completo está no Apêndice B, em `test/features/sensors/sensor_packet_test.dart`.

### Passo 7: teste do fluxo com o fake

Como o `bleRepositoryProvider` é um provider, o teste o substitui pelo fake com `overrides`, sem Bluetooth, permissão ou aparelho:

```dart
// test/features/sensors/sensors_flow_test.dart (trecho)
  test('dashboard conecta, recebe leituras e desconecta ao fechar', () async {
    final ble = FakeBleRepository();
    final container = ProviderContainer(
      overrides: [bleRepositoryProvider.overrideWithValue(ble)],
    );

    final sub = container.listen(readingsProvider('X'), (_, _) {});
    final reading = await container.read(readingsProvider('X').future);

    expect(reading.temperatureC, 23.5);
    expect(ble.connected, {'X'});

    sub.close();
    await pumpEventQueue();
    expect(ble.log.last, 'disconnect X');
    container.dispose();
  });
```

O outro teste do mesmo arquivo cobre o scan: `container.read(scanProvider.future)` devolve o "Sensor Estufa". Note o `container.listen`: como o provider é `autoDispose`, sem um ouvinte ele seria descartado no meio do teste.

### Como o firmware ESP32 deve enviar o mesmo formato

O firmware do capítulo (seção de firmware ESP32) precisa montar exatamente esses 7 bytes e publicá-los com notify na characteristic `00002a6e-...` do service `0000181a-...`. O ESP32 é little-endian nativo, então basta escrever os inteiros na ordem natural. O esboço abaixo (Arduino/NimBLE) ilustra a montagem; é um exemplo de referência, **não foi compilado nem testado com um ESP32 real**:

```cpp
// firmware/sensor.ino (esboço ilustrativo, não testado)
uint8_t seq = 0;

void sendReading(float tempC, float humidityPct) {
  int16_t  t = (int16_t)lroundf(tempC * 100);       // centésimos de °C
  uint16_t h = (uint16_t)lroundf(humidityPct * 100); // centésimos de %

  uint8_t pkt[7];
  pkt[0] = 0xA5;
  pkt[1] = seq++;
  pkt[2] = t & 0xFF;  pkt[3] = (t >> 8) & 0xFF;      // little-endian
  pkt[4] = h & 0xFF;  pkt[5] = (h >> 8) & 0xFF;
  uint8_t sum = 0;
  for (int i = 0; i < 6; i++) sum += pkt[i];          // módulo 256 automático
  pkt[6] = sum;

  characteristic->setValue(pkt, 7);
  characteristic->notify();
}
```

Um truque de validação sem firmware: pegue os bytes que `encodeSensorPacket` produz no teste e grave-os com o nRF Connect na characteristic; se o app mostrar os valores certos, o formato está alinhado.

### Como testar

1. `flutter analyze`: sem problemas.
2. `flutter test`: passa, incluindo `sensor_packet_test.dart` (3 testes) e `sensors_flow_test.dart` (2 testes).
3. Com hardware: ligue o ESP32, abra o app, toque no sensor e confira o dashboard.

Verificação honesta: o parser, o fluxo de providers e as telas foram verificados com `flutter analyze` e `flutter test` usando o `FakeBleRepository`. A comunicação com um ESP32 real, o notify e o firmware acima **não foram testados com hardware BLE**.

### O que aprendemos

- Um protocolo binário se documenta em tabela de bytes: posição, tipo, endianness e exemplo.
- `ByteData` com `Endian.little` lê e escreve inteiros multi-byte; `int16` carrega o sinal da temperatura.
- Cabeçalho, número de sequência e checksum tornam o parser robusto: pacote ruim vira `Failure`, não exceção.
- Ter o `encodeSensorPacket` ao lado do parser deixa os testes (e o fake) gerarem pacotes válidos sem firmware.
- Um provider substituível por `overrides` permite testar o fluxo conectar, ler e desconectar sem hardware.

### Próxima etapa

Na etapa 12 o TaskFlow ganha NFC: encostar uma tag no celular vai identificar o sensor e parear com a tarefa.

---

## 12. Checklist

- [ ] Documentei o protocolo: UUIDs, endianness (little), formato do frame, tipos, CRC e versão.
- [ ] O codec tem testes (incluindo `"123456789" -> 0x29B1`) e rejeita frames curtos, com CRC inválido ou versão desconhecida sem derrubar o app.
- [ ] Uso `SEQ` para medir perda de pacotes, `VER` para evolução compatível e `FrameAssembler` para fluxos fragmentados.
- [ ] A reconexão tem máquina de estados, backoff com jitter, watchdog de dados e reinscrição completa.
- [ ] Defini o dono da conexão em background (foreground service `connectedDevice` no Android; `bluetooth-central` e restauração de estado no iOS).
- [ ] O firmware reinicia o advertising ao desconectar, não bloqueia callbacks e expõe a versão; o OTA usa duas partições, CRC32 ou SHA-256, janela de ACK e rollback.
- [ ] O gráfico usa janela deslizante, número limitado de pontos e animação desativada; alertas disparam na transição.
- [ ] Sei quando considerar BLE Mesh, modo peripheral, multi-device ou um gateway com MQTT.
