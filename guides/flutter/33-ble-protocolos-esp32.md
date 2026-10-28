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
- [10. Projeto: Pacote de sensores com parser binário testado](#10-projeto-pacote-de-sensores-com-parser-binário-testado)
- [11. Erros comuns](#11-erros-comuns)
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

### Mini-projeto: Medidor de taxa de notificações

Objetivo: consumir o notify como `Stream`, medir quantas notificações por segundo chegam e contar as perdidas pela sequência. Usa o LabBLE do capítulo anterior (seção 5.2 do capítulo 32, com `lab.dart` e `mini_log.dart` em `lib/mini/`).

```dart
// lib/mini/taxa_notify.dart
import 'dart:collection';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

import 'lab.dart';
import 'mini_log.dart';

Stream<Uint8List> notifications(BluetoothCharacteristic c) async* {
  await c.setNotifyValue(true);
  yield* c.onValueReceived.map(Uint8List.fromList);
}

void main() => runApp(MiniLogApp(
      title: 'Taxa de notify',
      run: (log) async {
        final d = await findDevice(service: kLabService);
        await d.connect(timeout: const Duration(seconds: 15), mtu: 247);
        try {
          final counter = (await d.discoverServices())
              .firstWhere((s) => s.uuid == kLabService)
              .characteristics
              .firstWhere((c) => c.uuid == kLabCounter);

          final window = Queue<DateTime>(); // chegadas dos últimos 5 s
          final clock = Stopwatch()..start();
          int? last;
          var lost = 0, total = 0, lastReport = 0;

          await for (final b in notifications(counter)
              .takeWhile((_) => clock.elapsed < const Duration(seconds: 30))) {
            final now = DateTime.now();
            window.addLast(now);
            while (now.difference(window.first) > const Duration(seconds: 5)) {
              window.removeFirst();
            }
            final n = ByteData.sublistView(b).getUint32(0, Endian.little);
            if (last != null && n > last + 1) lost += n - last - 1;
            last = n;
            total++;

            if (clock.elapsed.inSeconds >= lastReport + 5) {
              lastReport = clock.elapsed.inSeconds;
              log('${(window.length / 5).toStringAsFixed(1)} notif/s | '
                  'recebidas=$total perdidas=$lost');
            }
          }
          await counter.setNotifyValue(false);
        } finally {
          await d.disconnect();
        }
      },
    ));
```

Como testar: `flutter run -t lib/mini/taxa_notify.dart` com o LabBLE. No sketch, troque o intervalo de `1000` por `20` (50 notify/s) e regrave. Sem ESP32, o nRF Connect só notifica manualmente; use-o apenas para validar a decodificação e use o ESP32 para medir taxa.

O que observar: com 1 Hz a taxa fica em 1,0 e nada se perde; com 50 Hz a taxa efetiva depende do connection interval do sistema (muitos Android entregam em rajadas), e `perdidas` mostra o custo do notify sem ACK. Se a taxa real ficar abaixo da esperada, agrupe várias amostras por pacote.

---

## 2. Protocolos binários customizados

Texto (`"24.5;61"`) é simples, mas gasta bytes e exige parse de string. Com 20 bytes de payload padrão, protocolos binários compactos são a norma.

### 2.1 Uint8List, ByteData e endianness

`Uint8List` é a visão de bytes; `ByteData` lê e escreve inteiros e floats com endianness explícita.

Tipos: `getUint8`/`getInt8` (1 byte), `getUint16`/`getInt16` (2), `getUint32`/`getInt32` (4) e `getFloat32` (IEEE 754, 4).

Prefira **inteiros escalados** (centésimos de grau) a floats: são determinísticos e menores. A especificação do Bluetooth e as CPUs ESP32, ARM e nRF usam **little-endian** (0x1234 vai no fio como `34 12`); use `Endian.little` em todo o protocolo e registre isso na documentação. Em `ByteData`, índice fora do buffer lança `RangeError`: capture no parser.

### Mini-projeto: Payload com round trip e endianness

Objetivo: empacotar e desempacotar o payload de 8 bytes do frame (temperatura, umidade, bateria, uptime) e provar, com teste, os bytes exatos no fio, os negativos e o erro de ler com a endianness errada.

```dart
// lib/mini/payload.dart
import 'dart:typed_data';

typedef Payload = ({double tempC, double humidity, int batteryMv, int uptimeS});

Uint8List encodePayload(Payload p) => (ByteData(8)
      ..setInt16(0, (p.tempC * 100).round(), Endian.little)
      ..setUint16(2, (p.humidity * 100).round(), Endian.little)
      ..setUint16(4, p.batteryMv, Endian.little)
      ..setUint16(6, p.uptimeS, Endian.little))
    .buffer
    .asUint8List();

Payload decodePayload(Uint8List b) {
  final bd = ByteData.sublistView(b); // RangeError se faltar byte
  return (
    tempC: bd.getInt16(0, Endian.little) / 100,
    humidity: bd.getUint16(2, Endian.little) / 100,
    batteryMv: bd.getUint16(4, Endian.little),
    uptimeS: bd.getUint16(6, Endian.little),
  );
}
```

```dart
// test/payload_test.dart
import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:meu_app/mini/payload.dart'; // troque meu_app pelo name do pubspec

void main() {
  const p = (tempC: 24.5, humidity: 60.0, batteryMv: 3700, uptimeS: 100);

  test('bytes exatos no fio (little-endian)', () {
    expect(encodePayload(p), [0x92, 0x09, 0x70, 0x17, 0x74, 0x0E, 0x64, 0x00]);
  });

  test('round trip e temperatura negativa', () {
    expect(decodePayload(encodePayload(p)), p);
    final neg = (tempC: -5.25, humidity: 60.0, batteryMv: 3700, uptimeS: 100);
    expect(encodePayload(neg).sublist(0, 2), [0xF3, 0xFD]); // -525 = 0xFDF3
    expect(decodePayload(encodePayload(neg)).tempC, -5.25);
  });

  test('ler em big-endian dá outro valor', () {
    final wrong = ByteData.sublistView(encodePayload(p)).getInt16(0, Endian.big);
    expect(wrong, isNot(2450));
  });

  test('payload curto lança RangeError', () {
    expect(() => decodePayload(Uint8List(4)), throwsRangeError);
  });
}
```

Como testar: `flutter test test/payload_test.dart`, sem hardware. Para ver o mesmo valor no ar, publique `92 09 70 17 74 0E 64 00` numa characteristic do nRF Connect e leia no app.

O que observar: 24,50 °C vira `2450 = 0x0992` e vai como `92 09`; o `-5,25` vira `F3 FD` (complemento de dois); trocar a endianness muda o valor sem nenhum erro, o pior tipo de bug de protocolo.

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

### Mini-projeto: CRC conferido entre Dart e C++

Objetivo: garantir que o app e o firmware calculam o mesmo CRC, comparando o vetor padrão e um frame real. O sketch imprime os valores na Serial e o teste Dart verifica os mesmos números.

```cpp
// crc_check.ino
#include <Arduino.h>

uint16_t crc16_ccitt(const uint8_t* d, size_t len) {
  uint16_t crc = 0xFFFF;
  for (size_t i = 0; i < len; i++) {
    crc ^= (uint16_t)d[i] << 8;
    for (int b = 0; b < 8; b++)
      crc = (crc & 0x8000) ? (uint16_t)((crc << 1) ^ 0x1021) : (uint16_t)(crc << 1);
  }
  return crc;
}

void setup() {
  Serial.begin(115200);
  delay(500);
  const char* s = "123456789";
  Serial.printf("CRC(\"123456789\") = 0x%04X (esperado 0x29B1)\n",
                crc16_ccitt((const uint8_t*)s, 9));
  // VER TYPE SEQ LEN + payload de 8 bytes: bytes 1..12 do frame
  const uint8_t body[] = {0x01, 0x01, 0x01, 0x08, 0x92, 0x09, 0x70, 0x17,
                          0x74, 0x0E, 0x64, 0x00};
  uint16_t c = crc16_ccitt(body, sizeof(body));
  Serial.printf("CRC(frame) = 0x%04X (esperado 0x0F59) -> bytes %02X %02X\n",
                c, c & 0xFF, c >> 8);  // little-endian: 59 0F
}

void loop() {}
```

```dart
// test/crc_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:meu_app/features/sensor_dashboard/domain/protocol.dart';

void main() {
  const body = [0x01, 0x01, 0x01, 0x08, 0x92, 0x09, 0x70, 0x17, 0x74, 0x0E, 0x64, 0x00];

  test('vetor padrão', () => expect(crc16Ccitt('123456789'.codeUnits), 0x29B1));

  test('frame de referência (igual ao do firmware)', () {
    final c = crc16Ccitt(body);
    expect(c, 0x0F59);
    expect([c & 0xFF, c >> 8], [0x59, 0x0F]); // little-endian no fio
  });
}
```

Como testar: `flutter test test/crc_test.dart`; grave o sketch e abra o monitor serial a 115200. Sem ESP32, compile o mesmo `crc16_ccitt` com um compilador C++ qualquer e imprima com `printf`.

O que observar: os três valores (0x29B1, 0x0F59, `59 0F`) iguais nos dois lados. Se divergirem, confira polinômio (0x1021), valor inicial (0xFFFF), ausência de reflexão e o intervalo dos bytes (do VER até o fim do payload, sem o SOF).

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

### Mini-projeto: Inspetor de frames hexadecimais

Objetivo: tela onde você cola o hex de um frame (copiado do nRF Connect, de um log ou da Serial) e vê a mensagem decodificada ou o motivo da rejeição. Reaproveita o `SensorCodec` acima e é a ferramenta de depuração do protocolo.

```dart
// lib/mini/frame_inspector.dart
import 'dart:typed_data';

import 'package:flutter/material.dart';

import '../features/sensor_dashboard/domain/protocol.dart';

Uint8List parseHex(String s) {
  final h = s.replaceAll(RegExp(r'[^0-9a-fA-F]'), '');
  if (h.length.isOdd) throw const FormatException('quantidade ímpar de dígitos');
  return Uint8List.fromList([
    for (var i = 0; i < h.length; i += 2) int.parse(h.substring(i, i + 2), radix: 16),
  ]);
}

String describe(String hex) {
  try {
    return switch (const SensorCodec().decode(parseHex(hex))) {
      ReadingMessage r => 'LEITURA seq=${r.seq}  T=${r.temperatureC} C  '
          'U=${r.humidity} %  bateria=${r.batteryMv} mV  uptime=${r.uptimeS} s',
      AlarmMessage a => 'ALARME seq=${a.seq}  código=${a.code}',
    };
  } on ProtocolException catch (e) {
    return 'INVÁLIDO: ${e.message}';
  } on FormatException catch (e) {
    return 'HEX inválido: ${e.message}';
  }
}

void main() => runApp(const MaterialApp(home: FrameInspector()));

class FrameInspector extends StatefulWidget {
  const FrameInspector({super.key});
  @override
  State<FrameInspector> createState() => _FrameInspectorState();
}

class _FrameInspectorState extends State<FrameInspector> {
  final _ctrl = TextEditingController(text: 'A5 01 01 01 08 92 09 70 17 74 0E 64 00 59 0F');

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Inspetor de frames')),
        body: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(children: [
            TextField(
              controller: _ctrl,
              onChanged: (_) => setState(() {}),
              style: const TextStyle(fontFamily: 'monospace'),
              decoration: const InputDecoration(labelText: 'Frame em hexadecimal'),
            ),
            const SizedBox(height: 16),
            Text(describe(_ctrl.text)),
          ]),
        ),
      );
}
```

Como testar: `flutter run -t lib/mini/frame_inspector.dart` (no desktop ou no celular). O frame de exemplo é válido (24,5 C, 60 %, 3700 mV, 100 s). Altere um dígito, apague os dois últimos bytes ou mude o `01` do tipo para `7F`. Para o caminho completo, crie no nRF Connect (Configure GATT server) a characteristic do sensor com esse valor, conecte pelo Dashboard da seção 7 e envie o notify.

O que observar: alterar um byte do payload dá `CRC inválido`; cortar bytes dá `frame curto` ou `LEN inconsistente`; só com um frame válido o app mostra a leitura. Ou seja, nenhuma entrada corrompida chega ao estado da UI.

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

### Mini-projeto: Simulador de fragmentação

Objetivo: reproduzir, sem rádio, o que o MTU faz com os frames (pedaços de 20 bytes no MTU 23, até 1 byte) e provar que o `FrameAssembler` entrega os mesmos frames, mesmo com lixo e falso SOF no fluxo.

```dart
// test/fragmentacao_test.dart
import 'dart:math';
import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:meu_app/features/sensor_dashboard/domain/protocol.dart';

final frame = Uint8List.fromList(
    [0xA5, 0x01, 0x01, 0x01, 0x08, 0x92, 0x09, 0x70, 0x17, 0x74, 0x0E, 0x64, 0x00, 0x59, 0x0F]);

List<List<int>> chunkify(List<int> data, int size) => [
      for (var i = 0; i < data.length; i += size)
        data.sublist(i, min(i + size, data.length)),
    ];

List<Uint8List> run(List<List<int>> chunks) {
  final asm = FrameAssembler();
  return [for (final c in chunks) ...asm.add(c)];
}

void main() {
  final three = [...frame, ...frame, ...frame]; // 45 bytes: passa de um notify de 20

  test('MTU 23 (20 bytes por notify)', () {
    expect(run(chunkify(three, 20)), [frame, frame, frame]);
  });

  test('qualquer tamanho de pedaço de 1 a 45 bytes', () {
    for (var size = 1; size <= 45; size++) {
      expect(run(chunkify(three, size)), [frame, frame, frame], reason: 'size $size');
    }
  });

  test('lixo e falso SOF antes do frame', () {
    expect(run(chunkify([0x00, 0xA5, 0x00, ...frame], 7)), [frame]);
  });
}
```

Como testar: `flutter test test/fragmentacao_test.dart`. Para ver fragmentação real, publique o frame de 15 bytes pelo nRF Connect com MTU 23 e depois um valor de 60 bytes (quatro frames concatenados): o Android pode entregar em um ou vários `onValueReceived`, e o resultado do assembler é o mesmo.

O que observar: o frame de 15 bytes cabe em um notify de 20, mas três frames colados não; o assembler deve ser indiferente à fronteira dos pacotes. Se algum caso falhar depois de você alterar o formato, o framing quebrou.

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

### Mini-projeto: Backoff com jitter testável

Objetivo: extrair o cálculo de espera do `ResilientLink` para uma função pura, testá-la e imprimir a tabela de esperas por tentativa. Funções puras como esta se testam sem BLE.

```dart
// lib/features/sensor_dashboard/data/backoff.dart
import 'dart:math';

/// 1ª tentativa: 1 s; dobra até 30 s; soma até 25% de jitter.
Duration backoffDelay(int attempt, Random rnd) {
  final base = min(30000, 500 * (1 << min(attempt, 6)));
  return Duration(milliseconds: base + rnd.nextInt(base ~/ 4 + 1));
}
```

No `_loop` do `ResilientLink`, troque o cálculo inline por `await Future<void>.delayed(backoffDelay(++_attempt, Random()));`.

```dart
// test/backoff_test.dart
import 'dart:math';

import 'package:flutter_test/flutter_test.dart';
import 'package:meu_app/features/sensor_dashboard/data/backoff.dart';

void main() {
  test('base dobra até o teto de 30 s', () {
    final rnd = Random(1);
    final bases = [for (var a = 1; a <= 8; a++) backoffDelay(a, rnd).inMilliseconds];
    // Cada valor está entre a base e a base + 25%
    const expected = [1000, 2000, 4000, 8000, 16000, 30000, 30000, 30000];
    for (var i = 0; i < expected.length; i++) {
      expect(bases[i], inInclusiveRange(expected[i], expected[i] * 5 ~/ 4));
    }
    // ignore: avoid_print
    print(bases);
  });

  test('jitter varia e nunca ultrapassa 25%', () {
    final rnd = Random(7);
    final samples = {for (var i = 0; i < 200; i++) backoffDelay(3, rnd).inMilliseconds};
    expect(samples.length, greaterThan(10));
    expect(samples.every((ms) => ms >= 4000 && ms <= 5000), isTrue);
  });

  test('tentativas muito altas não estouram', () {
    expect(backoffDelay(1000, Random()).inMilliseconds, lessThanOrEqualTo(37500));
  });
}
```

Como testar: `flutter test test/backoff_test.dart --reporter expanded`. Para ver o efeito real, rode o Dashboard da seção 7 e desligue o ESP32 por um minuto.

O que observar: a tabela `[1000..1250, 2000..2500, ...]` mostra o crescimento e o teto; com `Random` semeado o teste é determinístico. O jitter impede que vários celulares reconectem no mesmo milissegundo após uma queda coletiva.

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

| Aspecto | Android | iOS |
|---|---|---|
| Conexão com tela desligada | Sim (foreground service) | Sim (`bluetooth-central`) |
| Dart rodando continuamente | Sim, no serviço | Não; só intervalos curtos por evento |
| Notificação persistente obrigatória | Sim | Não |

### Mini-projeto: Conexão persistente com autoConnect e restauração de estado

Objetivo: manter um notify ativo com `autoConnect: true`, reinscrevendo-o a cada reconexão, e registrar com horário cada mudança de estado para comprovar o comportamento com a tela apagada. No iOS ativa também a restauração de estado.

```dart
// lib/mini/auto_connect.dart
import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

import 'lab.dart';
import 'mini_log.dart';

String _t() => DateTime.now().toIso8601String().substring(11, 19);

Future<void> _subscribe(BluetoothDevice d, void Function(String) log) async {
  final counter = (await d.discoverServices())
      .firstWhere((s) => s.uuid == kLabService)
      .characteristics
      .firstWhere((c) => c.uuid == kLabCounter);
  final sub = counter.onValueReceived.listen((b) => log('${_t()} dado: $b'));
  d.cancelWhenDisconnected(sub);
  await counter.setNotifyValue(true); // a inscrição não sobrevive à queda
}

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await FlutterBluePlus.setOptions(restoreState: true); // iOS e macOS
  runApp(MiniLogApp(
    title: 'autoConnect',
    run: (log) async {
      final d = await findDevice(service: kLabService); // só na 1ª vez
      final sub = d.connectionState.listen((s) async {
        log('${_t()} estado: ${s.name}');
        if (s == BluetoothConnectionState.connected) await _subscribe(d, log);
      });
      await d.connect(autoConnect: true, mtu: null); // mtu deve ser null com autoConnect
      await Future<void>.delayed(const Duration(minutes: 5));
      await sub.cancel();
      await d.disconnect();
    },
  ));
}
```

Como testar: LabBLE ligado, `flutter run -t lib/mini/auto_connect.dart`, toque em Executar e aguarde os primeiros dados. Apague a tela por alguns minutos, depois reinicie o ESP32 (EN) e acenda a tela. No iOS, habilite `bluetooth-central` em Background Modes (seção 3.2 do capítulo anterior). No Android, sem foreground service o Dart pode ser suspenso com a tela apagada: o registro mostra a diferença entre os horários.

O que observar: o `connect` com `autoConnect` volta sem esperar a conexão; a reconexão após o reset do ESP32 é feita pelo sistema, e o `_subscribe` roda de novo a cada `connected`. No iOS os eventos continuam chegando em segundo plano por curtos intervalos; no Android, só com o serviço em primeiro plano (seção 4.1).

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

### Mini-projeto: Alarme por botão (TYPE 0x02)

Objetivo: o firmware envia um frame de alarme quando o botão BOOT (GPIO 0) é pressionado e o app o decodifica com `FrameAssembler` e `SensorCodec`, tratando alarme e leitura pelo mesmo `switch`. O sketch é completo e independente do da seção 5.1.

```cpp
// alarme_botao.ino
#include <NimBLEDevice.h>

#define SERVICE_UUID "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define SENSOR_UUID  "beb5483e-36e1-4688-b7f5-ea07361b26a8"
const int kButtonPin = 0;  // botão BOOT, ativo em LOW

NimBLECharacteristic* sensorChar;
volatile bool connected = false;
uint8_t seq = 0;

uint16_t crc16_ccitt(const uint8_t* d, size_t len) {
  uint16_t crc = 0xFFFF;
  for (size_t i = 0; i < len; i++) {
    crc ^= (uint16_t)d[i] << 8;
    for (int b = 0; b < 8; b++)
      crc = (crc & 0x8000) ? (uint16_t)((crc << 1) ^ 0x1021) : (uint16_t)(crc << 1);
  }
  return crc;
}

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
  void onDisconnect(NimBLEServer*, NimBLEConnInfo&, int) override {
    connected = false;
    NimBLEDevice::startAdvertising();
  }
};

void setup() {
  pinMode(kButtonPin, INPUT_PULLUP);
  NimBLEDevice::init("ESP32-Sensor");
  NimBLEDevice::setMTU(247);
  NimBLEServer* server = NimBLEDevice::createServer();
  server->setCallbacks(new ServerCb());
  NimBLEService* svc = server->createService(SERVICE_UUID);
  sensorChar = svc->createCharacteristic(SENSOR_UUID,
      NIMBLE_PROPERTY::READ | NIMBLE_PROPERTY::NOTIFY);  // use INDICATE para exigir ACK
  svc->start();
  NimBLEAdvertising* adv = NimBLEDevice::getAdvertising();
  adv->addServiceUUID(SERVICE_UUID);
  adv->start();
}

void loop() {
  static bool prev = HIGH;
  static uint32_t lastMs = 0;
  bool now = digitalRead(kButtonPin);
  if (connected && prev == HIGH && now == LOW && millis() - lastMs > 200) {  // borda + debounce
    lastMs = millis();
    uint8_t code = 1;  // 1 = botão pressionado
    uint8_t frame[16];
    size_t n = buildFrame(0x02, &code, 1, frame);
    sensorChar->setValue(frame, n);
    sensorChar->notify();
  }
  prev = now;
  delay(5);
}
```

```dart
// lib/mini/alarme_botao.dart  (usa lab.dart e mini_log.dart do capítulo 32)
import 'package:flutter/material.dart';
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

import '../features/sensor_dashboard/domain/protocol.dart';
import 'lab.dart';
import 'mini_log.dart';

final _sensor = Guid('beb5483e-36e1-4688-b7f5-ea07361b26a8');

void main() => runApp(MiniLogApp(
      title: 'Alarme por botão',
      run: (log) async {
        final d = await findDevice(service: kLabService);
        await d.connect(timeout: const Duration(seconds: 15), mtu: 247);
        try {
          final c = (await d.discoverServices())
              .firstWhere((s) => s.uuid == kLabService)
              .characteristics
              .firstWhere((c) => c.uuid == _sensor);
          final assembler = FrameAssembler();
          final sub = c.onValueReceived.listen((bytes) {
            for (final f in assembler.add(bytes)) {
              try {
                switch (const SensorCodec().decode(f)) {
                  case AlarmMessage(:final seq, :final code):
                    log('ALARME seq=$seq código=$code');
                  case ReadingMessage r:
                    log('leitura ${r.temperatureC} C');
                }
              } on ProtocolException catch (e) {
                log('frame inválido: ${e.message}');
              }
            }
          });
          d.cancelWhenDisconnected(sub);
          await c.setNotifyValue(true);
          log('Aperte o botão BOOT do ESP32 (60 s)...');
          await Future<void>.delayed(const Duration(seconds: 60));
        } finally {
          await d.disconnect();
        }
      },
    ));
```

Como testar: grave o sketch, `flutter run -t lib/mini/alarme_botao.dart` e aperte BOOT. Sem ESP32: no nRF Connect, publique a characteristic `beb5483e-...` com notify e envie o alarme `A5 01 02 05 01 01 D5 9E` (seq 5, código 1) ou o frame de leitura `A5 01 01 01 08 92 09 70 17 74 0E 64 00 59 0F`.

O que observar: cada aperto gera um `ALARME` com `seq` incrementado; se o aparelho estiver longe e um aperto sumir, o salto no `seq` revela a perda. Para alarmes que não podem se perder, troque `NOTIFY` por `INDICATE` e use `sensorChar->indicate()`.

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

### Mini-projeto: Characteristic protegida com bonding

Objetivo: expor um valor que só pode ser lido por um central pareado (criptografia com LE Secure Connections, modo Just Works) e ver o app disparar o pairing, o sistema guardar as chaves (bond) e a reconexão seguinte dispensar o diálogo.

```cpp
// seguro.ino
#include <NimBLEDevice.h>

#define SERVICE_UUID "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define SECRET_UUID  "5d2e0001-7a1b-4c3d-8e9f-0a1b2c3d4e5f"

class ServerCb : public NimBLEServerCallbacks {
  void onDisconnect(NimBLEServer*, NimBLEConnInfo&, int) override {
    NimBLEDevice::startAdvertising();
  }
};

void setup() {
  Serial.begin(115200);
  NimBLEDevice::init("ESP32-Seguro");
  // bonding, sem MITM (Just Works), Secure Connections
  NimBLEDevice::setSecurityAuth(true, false, true);
  NimBLEDevice::setSecurityIOCap(BLE_HS_IO_NO_INPUT_OUTPUT);
  // Com passkey: setSecurityAuth(true, true, true), IOCap DISPLAY_ONLY,
  // NimBLEDevice::setSecurityPasskey(123456) e a flag READ_AUTHEN abaixo.

  NimBLEServer* server = NimBLEDevice::createServer();
  server->setCallbacks(new ServerCb());
  NimBLEService* svc = server->createService(SERVICE_UUID);
  NimBLECharacteristic* secret = svc->createCharacteristic(
      SECRET_UUID, NIMBLE_PROPERTY::READ | NIMBLE_PROPERTY::READ_ENC);  // exige link criptografado
  secret->setValue("codigo-da-fechadura-1234");
  svc->start();

  NimBLEAdvertising* adv = NimBLEDevice::getAdvertising();
  adv->addServiceUUID(SERVICE_UUID);
  adv->start();
  // Para repetir o teste do zero: NimBLEDevice::deleteAllBonds(); no setup.
}

void loop() { delay(1000); }
```

```dart
// lib/mini/bonding.dart  (usa lab.dart e mini_log.dart do capítulo 32)
import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

import 'lab.dart';
import 'mini_log.dart';

final _secret = Guid('5d2e0001-7a1b-4c3d-8e9f-0a1b2c3d4e5f');

void main() => runApp(MiniLogApp(
      title: 'Bonding',
      run: (log) async {
        final d = await findDevice(service: kLabService);
        await d.connect(timeout: const Duration(seconds: 15));
        try {
          final c = (await d.discoverServices())
              .firstWhere((s) => s.uuid == kLabService)
              .characteristics
              .firstWhere((c) => c.uuid == _secret);

          if (Platform.isAndroid) {
            log('bond antes: ${(await d.bondState.first).name}');
            await d.createBond(); // abre o diálogo de pareamento
            log('bond depois: ${(await d.bondState.first).name}');
          }
          // No iOS o pairing é disparado pela própria leitura protegida.
          log('segredo: ${utf8.decode(await c.read())}');
        } on FlutterBluePlusException catch (e) {
          log('falha ${e.code}: ${e.description}'); // 5 = INSUFFICIENT_AUTHENTICATION
        } finally {
          await d.disconnect();
        }
      },
    ));
```

Como testar: grave o sketch e rode `flutter run -t lib/mini/bonding.dart`. Aceite o diálogo de pareamento e execute de novo: agora não há diálogo. Para repetir, remova o dispositivo nas configurações de Bluetooth do celular (ou `d.removeBond()` no Android) e chame `NimBLEDevice::deleteAllBonds()` no `setup`. No nRF Connect, conectar e ler a characteristic também dispara o pairing, o que serve como referência.

O que observar: sem bond, a leitura falha com `INSUFFICIENT_AUTHENTICATION` (código 5) ou aciona o pairing; depois do bond, a leitura funciona e persiste entre reinícios, pois o NimBLE guarda as chaves na NVS. Just Works protege contra escuta passiva, mas não contra MITM: para fechaduras e dados de saúde use passkey (`READ_AUTHEN`) ou comparação numérica.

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

### Mini-projeto: Transferência em janelas com ACK (receptor e emissor)

Objetivo: implementar o núcleo do fluxo de OTA: START com o tamanho, blocos sem resposta, ACK por janela, END e confirmação. O firmware grava na partição inativa com a biblioteca `Update` do Arduino-ESP32; o app envia um `.bin` de teste incluído como asset. É um ensaio de laboratório: sem autenticação, sem CRC32 e sem assinatura, não use em produto.

```cpp
// ota_ble.ino  (Arduino-ESP32 + NimBLE-Arduino 2.x; esquema de partições com OTA, o padrão)
#include <NimBLEDevice.h>
#include <Update.h>

#define SERVICE_UUID "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define CTRL_UUID    "8a1f0001-5c3e-4f6b-9a0e-3b6f2c9d7e11"  // write + notify
#define DATA_UUID    "8a1f0002-5c3e-4f6b-9a0e-3b6f2c9d7e11"  // write sem resposta
// CTRL (app): 01 START(size u32 LE) | 03 END.  CTRL (notify): 11 READY | 10 ACK(offset) | 20 OK | 21 ERRO
const uint32_t kWindow = 4096;

NimBLECharacteristic* ctrl;
uint32_t total = 0, received = 0, acked = 0;
bool active = false;
volatile bool rebootNow = false;

void sendCtrl(uint8_t op, uint32_t v) {
  uint8_t m[5] = {op, (uint8_t)v, (uint8_t)(v >> 8), (uint8_t)(v >> 16), (uint8_t)(v >> 24)};
  ctrl->setValue(m, 5);
  ctrl->notify();
}

class CtrlCb : public NimBLECharacteristicCallbacks {
  void onWrite(NimBLECharacteristic* c, NimBLEConnInfo&) override {
    NimBLEAttValue v = c->getValue();
    const uint8_t* d = v.data();
    if (v.size() == 5 && d[0] == 0x01) {
      total = d[1] | (d[2] << 8) | (d[3] << 16) | ((uint32_t)d[4] << 24);
      received = acked = 0;
      active = Update.begin(total);       // grava na partição OTA inativa
      sendCtrl(active ? 0x11 : 0x21, total);
    } else if (v.size() >= 1 && d[0] == 0x03 && active) {
      active = false;
      bool ok = Update.end(true);         // valida a imagem
      sendCtrl(ok ? 0x20 : 0x21, received);
      rebootNow = ok;
    }
  }
};

class DataCb : public NimBLECharacteristicCallbacks {
  void onWrite(NimBLECharacteristic* c, NimBLEConnInfo&) override {
    if (!active) return;
    NimBLEAttValue v = c->getValue();
    if (Update.write((uint8_t*)v.data(), v.size()) != v.size()) {
      active = false;
      Update.abort();
      sendCtrl(0x21, received);
      return;
    }
    received += v.size();
    if (received - acked >= kWindow || received == total) {
      acked = received;
      sendCtrl(0x10, received);
    }
  }
};

class ServerCb : public NimBLEServerCallbacks {
  void onDisconnect(NimBLEServer*, NimBLEConnInfo&, int) override {
    if (active) { Update.abort(); active = false; }
    NimBLEDevice::startAdvertising();
  }
};

void setup() {
  NimBLEDevice::init("ESP32-OTA");
  NimBLEDevice::setMTU(247);
  NimBLEServer* server = NimBLEDevice::createServer();
  server->setCallbacks(new ServerCb());
  NimBLEService* svc = server->createService(SERVICE_UUID);
  ctrl = svc->createCharacteristic(CTRL_UUID, NIMBLE_PROPERTY::WRITE | NIMBLE_PROPERTY::NOTIFY);
  ctrl->setCallbacks(new CtrlCb());
  svc->createCharacteristic(DATA_UUID, NIMBLE_PROPERTY::WRITE_NR)->setCallbacks(new DataCb());
  svc->start();
  NimBLEAdvertising* adv = NimBLEDevice::getAdvertising();
  adv->addServiceUUID(SERVICE_UUID);
  adv->start();
}

void loop() {
  if (rebootNow) { delay(500); ESP.restart(); }
  delay(10);
}
```

```dart
// lib/mini/ota_sender.dart  (pubspec: assets: [assets/firmware.bin])
import 'dart:async';
import 'dart:math';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

import 'lab.dart';
import 'mini_log.dart';

class OtaSender {
  OtaSender(this.ctrl, this.data);
  final BluetoothCharacteristic ctrl, data;
  static const window = 8192; // bytes em voo; o firmware confirma a cada 4096
  int _acked = 0;
  bool _ready = false, _done = false;
  String? _error;

  Future<void> send(Uint8List fw, {required int mtu, void Function(double)? onProgress}) async {
    final sub = ctrl.onValueReceived.listen((m) {
      final off = m.length >= 5
          ? ByteData.sublistView(Uint8List.fromList(m)).getUint32(1, Endian.little)
          : 0;
      switch (m[0]) {
        case 0x11: _ready = true;
        case 0x10: _acked = off;
        case 0x20: _done = true;
        case 0x21: _error = 'firmware recusou (offset $off)';
      }
    });
    ctrl.device.cancelWhenDisconnected(sub);
    await ctrl.setNotifyValue(true);

    final start = ByteData(5)
      ..setUint8(0, 0x01)
      ..setUint32(1, fw.length, Endian.little);
    await ctrl.write(start.buffer.asUint8List());
    await _until(() => _ready, 'READY');

    final chunk = mtu - 3;
    var sent = 0;
    while (sent < fw.length) {
      await _until(() => sent - _acked < window, 'ACK'); // controle de fluxo
      final end = min(sent + chunk, fw.length);
      await data.write(fw.sublist(sent, end), withoutResponse: true);
      sent = end;
      onProgress?.call(sent / fw.length);
    }
    await ctrl.write([0x03]);
    await _until(() => _done, 'OK');
    await sub.cancel();
  }

  Future<void> _until(bool Function() ok, String what) async {
    final limit = DateTime.now().add(const Duration(seconds: 10));
    while (!ok()) {
      if (_error != null) throw StateError(_error!);
      if (DateTime.now().isAfter(limit)) throw TimeoutException('sem $what do firmware');
      await Future<void>.delayed(const Duration(milliseconds: 5));
    }
  }
}

void main() => runApp(MiniLogApp(
      title: 'OTA via BLE',
      run: (log) async {
        final fw = (await rootBundle.load('assets/firmware.bin')).buffer.asUint8List();
        log('Firmware: ${fw.length} bytes');
        final d = await findDevice(service: kLabService);
        await d.connect(timeout: const Duration(seconds: 15), mtu: 247);
        try {
          final svc = (await d.discoverServices()).firstWhere((s) => s.uuid == kLabService);
          BluetoothCharacteristic ch(String u) =>
              svc.characteristics.firstWhere((c) => c.uuid == Guid(u));
          var lastPct = -1;
          await OtaSender(ch('8a1f0001-5c3e-4f6b-9a0e-3b6f2c9d7e11'),
                  ch('8a1f0002-5c3e-4f6b-9a0e-3b6f2c9d7e11'))
              .send(fw, mtu: d.mtuNow, onProgress: (p) {
            final pct = (p * 100).floor() ~/ 10 * 10;
            if (pct != lastPct) {
              lastPct = pct;
              log('$pct %');
            }
          });
          log('OTA concluída: o ESP32 vai reiniciar.');
        } finally {
          await d.disconnect();
        }
      },
    ));
```

Como testar: no Arduino IDE, gere o binário do próprio sketch (Sketch > Exportar binário compilado) e copie o arquivo `.ino.bin` (não o `bootloader` nem o `merged`) para `assets/firmware.bin`. Grave o sketch por USB uma vez, depois rode `flutter run -t lib/mini/ota_sender.dart`. O ESP32 reinicia com a imagem recebida; para ver a diferença, grave antes uma versão que imprima "v1" na Serial e envie por BLE a que imprime "v2". Não há alternativa com nRF Connect, pois o fluxo exige o par de characteristics e o `Update` do ESP32.

O que observar: o progresso anda por janelas (o emissor para quando há 8 KB sem ACK); desconectar no meio aborta o `Update` e o firmware antigo continua intacto; um `.bin` truncado faz o `Update.end` falhar e vem `0x21`. Em produto acrescente CRC32 ou SHA-256 no START e no END, rollback e autenticação, como na lista acima.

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

  // Envia "texto\n", fragmentado em blocos de device.mtuNow - 3 bytes
  Future<void> send(String text) async {
    final data = utf8.encode('$text\n'), n = device.mtuNow - 3;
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

## 10. Projeto: Pacote de sensores com parser binário testado

Objetivo: transformar o protocolo das seções 2.3 a 2.5 em um pacote Dart puro (`sensor_protocol`), sem dependência de Flutter nem de BLE, com `encode` e `decode`, remontagem de frames e uma suíte de testes que serve de contrato entre app e firmware. O Dashboard da seção 7 passa a depender do pacote, e o frame golden dos testes é o mesmo usado nos mini-projetos (inspetor, nRF Connect, firmware).

```text
sensor_protocol/
  pubspec.yaml
  lib/
    sensor_protocol.dart          (exporta a API pública)
    src/
      crc16.dart
      messages.dart
      codec.dart                  (encode + decode)
      frame_assembler.dart
  test/
    crc16_test.dart
    codec_test.dart
    frame_assembler_test.dart
```

```yaml
# sensor_protocol/pubspec.yaml
name: sensor_protocol
description: Codec binário do sensor BLE (frame com SOF, CRC-16 e payload tipado).
version: 1.0.0
publish_to: none

environment:
  sdk: ^3.4.0

dev_dependencies:
  test: ^1.25.0
```

```dart
// lib/sensor_protocol.dart
export 'src/codec.dart';
export 'src/crc16.dart';
export 'src/frame_assembler.dart';
export 'src/messages.dart';
```

```dart
// lib/src/crc16.dart
/// CRC-16/CCITT-FALSE: poly 0x1021, init 0xFFFF, sem reflexão, sem XOR final.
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
```

```dart
// lib/src/messages.dart
const kSof = 0xA5;
const kVersion = 1;
const typeReading = 0x01;
const typeAlarm = 0x02;

sealed class SensorMessage {
  const SensorMessage(this.seq);
  final int seq;
}

class ReadingMessage extends SensorMessage {
  const ReadingMessage(super.seq,
      {required this.temperatureC,
      required this.humidity,
      required this.batteryMv,
      required this.uptimeS});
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
  @override
  String toString() => 'ProtocolException: $message';
}
```

```dart
// lib/src/codec.dart
import 'dart:typed_data';

import 'crc16.dart';
import 'messages.dart';

class SensorCodec {
  const SensorCodec();
  static const headerLength = 5; // SOF VER TYPE SEQ LEN

  Uint8List encode(SensorMessage m) {
    final (type, payload) = switch (m) {
      ReadingMessage r => (typeReading, _readingPayload(r)),
      AlarmMessage a => (typeAlarm, Uint8List.fromList([a.code])),
    };
    final end = headerLength + payload.length;
    final bd = ByteData(end + 2)
      ..setUint8(0, kSof)
      ..setUint8(1, kVersion)
      ..setUint8(2, type)
      ..setUint8(3, m.seq & 0xFF)
      ..setUint8(4, payload.length);
    final bytes = bd.buffer.asUint8List()..setRange(headerLength, end, payload);
    bd.setUint16(end, crc16Ccitt(bytes, start: 1, end: end), Endian.little);
    return bytes;
  }

  Uint8List _readingPayload(ReadingMessage r) => (ByteData(8)
        ..setInt16(0, (r.temperatureC * 100).round(), Endian.little)
        ..setUint16(2, (r.humidity * 100).round(), Endian.little)
        ..setUint16(4, r.batteryMv, Endian.little)
        ..setUint16(6, r.uptimeS, Endian.little))
      .buffer
      .asUint8List();

  SensorMessage decode(Uint8List f) {
    if (f.length < headerLength + 2) throw const ProtocolException('frame curto');
    final bd = ByteData.sublistView(f);
    if (bd.getUint8(0) != kSof) throw const ProtocolException('SOF inválido');
    if (bd.getUint8(1) != kVersion) {
      throw const ProtocolException('versão não suportada');
    }
    final type = bd.getUint8(2), seq = bd.getUint8(3), len = bd.getUint8(4);
    if (f.length != headerLength + len + 2) {
      throw const ProtocolException('LEN inconsistente');
    }
    if (bd.getUint16(headerLength + len, Endian.little) !=
        crc16Ccitt(f, start: 1, end: headerLength + len)) {
      throw const ProtocolException('CRC inválido');
    }
    final p = ByteData.sublistView(f, headerLength, headerLength + len);
    switch (type) {
      case typeReading:
        if (len < 8) throw const ProtocolException('payload curto');
        return ReadingMessage(seq,
            temperatureC: p.getInt16(0, Endian.little) / 100,
            humidity: p.getUint16(2, Endian.little) / 100,
            batteryMv: p.getUint16(4, Endian.little),
            uptimeS: p.getUint16(6, Endian.little));
      case typeAlarm:
        if (len < 1) throw const ProtocolException('payload curto');
        return AlarmMessage(seq, p.getUint8(0));
      default:
        throw ProtocolException('tipo desconhecido: $type');
    }
  }
}
```

```dart
// lib/src/frame_assembler.dart
import 'dart:typed_data';

import 'codec.dart';
import 'crc16.dart';
import 'messages.dart';

/// Remonta frames a partir de fragmentos; descarta lixo e falsos SOF.
class FrameAssembler {
  FrameAssembler({this.maxBuffer = 1024});
  final int maxBuffer;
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
      _buf = _buf.sublist(start);
      if (_buf.length < SensorCodec.headerLength) break;
      final total = SensorCodec.headerLength + _buf[4] + 2;
      if (_buf.length < total) break;
      final f = Uint8List.fromList(_buf.sublist(0, total));
      if (crc16Ccitt(f, start: 1, end: total - 2) ==
          ByteData.sublistView(f).getUint16(total - 2, Endian.little)) {
        frames.add(f);
        _buf = _buf.sublist(total);
      } else {
        _buf = _buf.sublist(1);
      }
    }
    if (_buf.length > maxBuffer) _buf = []; // proteção contra fluxo corrompido
    return frames;
  }

  void reset() => _buf = [];
}
```

Testes (o contrato do protocolo):

```dart
// test/crc16_test.dart
import 'package:sensor_protocol/sensor_protocol.dart';
import 'package:test/test.dart';

void main() {
  test('vetor padrão CRC-16/CCITT-FALSE', () {
    expect(crc16Ccitt('123456789'.codeUnits), 0x29B1);
  });
  test('entrada vazia devolve o valor inicial', () {
    expect(crc16Ccitt(const []), 0xFFFF);
  });
}
```

```dart
// test/codec_test.dart
import 'dart:typed_data';

import 'package:sensor_protocol/sensor_protocol.dart';
import 'package:test/test.dart';

const codec = SensorCodec();
// Mesmo frame que o firmware e o nRF Connect usam nos testes manuais.
final golden = Uint8List.fromList([
  0xA5, 0x01, 0x01, 0x01, 0x08, 0x92, 0x09, 0x70, 0x17, 0x74, 0x0E, 0x64, 0x00, 0x59, 0x0F,
]);

Uint8List reading({double t = 24.5}) => codec.encode(ReadingMessage(1,
    temperatureC: t, humidity: 60, batteryMv: 3700, uptimeS: 100));

void main() {
  test('encode gera o frame de referência (golden)', () {
    expect(reading(), golden);
  });

  test('decode do golden', () {
    final m = codec.decode(golden) as ReadingMessage;
    expect([m.seq, m.temperatureC, m.humidity, m.batteryMv, m.uptimeS],
        [1, 24.5, 60.0, 3700, 100]);
  });

  test('temperatura negativa faz round trip', () {
    final m = codec.decode(reading(t: -5.25)) as ReadingMessage;
    expect(m.temperatureC, -5.25);
  });

  test('alarme faz round trip', () {
    final m = codec.decode(codec.encode(const AlarmMessage(7, 3))) as AlarmMessage;
    expect([m.seq, m.code], [7, 3]);
  });

  test('qualquer bit invertido é rejeitado', () {
    for (var i = 0; i < golden.length; i++) {
      for (var bit = 0; bit < 8; bit++) {
        final bad = Uint8List.fromList(golden)..[i] ^= 1 << bit;
        expect(() => codec.decode(bad), throwsA(isA<ProtocolException>()),
            reason: 'byte $i bit $bit');
      }
    }
  });

  test('frame truncado é rejeitado', () {
    expect(() => codec.decode(Uint8List.sublistView(golden, 0, 10)),
        throwsA(isA<ProtocolException>()));
  });

  test('tipo desconhecido com CRC válido', () {
    final f = codec.encode(const AlarmMessage(0, 1));
    f[2] = 0x7F;
    ByteData.sublistView(f).setUint16(
        f.length - 2, crc16Ccitt(f, start: 1, end: f.length - 2), Endian.little);
    expect(() => codec.decode(f), throwsA(predicate((e) =>
        e is ProtocolException && e.message.contains('tipo'))));
  });
}
```

```dart
// test/frame_assembler_test.dart
import 'dart:math';
import 'dart:typed_data';

import 'package:sensor_protocol/sensor_protocol.dart';
import 'package:test/test.dart';

final frame = const SensorCodec().encode(const ReadingMessage(1,
    temperatureC: 24.5, humidity: 60, batteryMv: 3700, uptimeS: 100));

List<Uint8List> feed(List<int> stream, Random rnd) {
  final asm = FrameAssembler();
  final out = <Uint8List>[];
  for (var i = 0; i < stream.length;) {
    final n = min(1 + rnd.nextInt(7), stream.length - i); // pedaços de 1 a 7 bytes
    out.addAll(asm.add(stream.sublist(i, i + n)));
    i += n;
  }
  return out;
}

void main() {
  test('três frames, lixo no meio e fragmentação aleatória', () {
    final stream = [0x00, 0xFF, ...frame, ...frame, 0x13, ...frame];
    for (var seed = 0; seed < 50; seed++) {
      expect(feed(stream, Random(seed)), [frame, frame, frame], reason: 'seed $seed');
    }
  });

  test('falso SOF antes do frame real', () {
    expect(feed([0xA5, 0x00, ...frame], Random(1)), [frame]);
  });

  test('dois frames no mesmo chunk', () {
    expect(FrameAssembler().add([...frame, ...frame]), [frame, frame]);
  });

  test('frame com CRC errado é descartado', () {
    final bad = Uint8List.fromList(frame)..[6] ^= 0xFF;
    expect(feed([...bad, ...frame], Random(2)), [frame]);
  });
}
```

Uso no app (Dashboard da seção 7): no `pubspec.yaml` do app, `sensor_protocol: {path: ../sensor_protocol}`; apague `domain/protocol.dart` e troque os imports por `package:sensor_protocol/sensor_protocol.dart`. O `SensorRepository` continua igual.

Como rodar: `cd sensor_protocol && dart pub get && dart test`. Os 13 testes rodam em milissegundos, sem aparelho. Para fechar o ciclo com o hardware, cole o frame golden no inspetor da seção 2.4 e envie-o pelo nRF Connect ou pelo firmware da seção 5.1.

O que observar: o teste de bit invertido varre os 120 bits do frame e garante que nenhuma corrupção vira leitura válida; o teste golden trava o formato de fio, então qualquer mudança de ordem de campo ou endianness quebra o CI antes de chegar ao firmware. Ao evoluir o protocolo (novo `TYPE`, campo no fim do payload), acrescente primeiro o caso de teste e o frame golden correspondente, e só depois o código nos dois lados.

---

## 11. Erros comuns

| Problema | Causa | Solução |
|---|---|---|
| Perda silenciosa de notifies | Taxa alta, buffer cheio, sem ACK | `SEQ` para detectar; agrupar amostras; indicate para dados críticos |
| Valores absurdos mas sem erro | Endianness trocada entre app e firmware | `Endian.little` em todo o protocolo; teste com frame golden |
| `CRC inválido` em todos os frames | CRC calculado sobre bytes errados (inclui SOF) ou polinômio diferente | Conferir intervalo (VER até o fim do payload) e o vetor `0x29B1` nos dois lados |
| Frames "colados" ou cortados | Parser assume um frame por notify | Usar `FrameAssembler`; MTU 23 fragmenta qualquer frame acima de 20 bytes |
| Leitura protegida falha com erro 5 | Sem pairing/bonding | `createBond()` (Android) ou aceitar o diálogo; criar a characteristic com `READ_ENC` |
| OTA trava no meio | Janela sem ACK ou desconexão | Reenviar a partir do offset confirmado; abortar e manter a partição ativa |

## 12. Checklist

- [ ] Documentei o protocolo: UUIDs, endianness (little), formato do frame, tipos, CRC e versão.
- [ ] O codec tem testes (incluindo `"123456789" -> 0x29B1`) e rejeita frames curtos, com CRC inválido ou versão desconhecida sem derrubar o app.
- [ ] Uso `SEQ` para medir perda de pacotes, `VER` para evolução compatível e `FrameAssembler` para fluxos fragmentados.
- [ ] A reconexão tem máquina de estados, backoff com jitter, watchdog de dados e reinscrição completa.
- [ ] Defini o dono da conexão em background (foreground service `connectedDevice` no Android; `bluetooth-central` e restauração de estado no iOS).
- [ ] O firmware reinicia o advertising ao desconectar, não bloqueia callbacks e expõe a versão; o OTA usa duas partições, CRC32 ou SHA-256, janela de ACK e rollback.
- [ ] O gráfico usa janela deslizante, número limitado de pontos e animação desativada; alertas disparam na transição.
- [ ] O protocolo vive em um pacote Dart puro com testes (frame golden, bit invertido, fragmentação) que também valem para o firmware.
- [ ] Dados sensíveis exigem bonding (`READ_ENC` ou passkey) e o OTA de produção autentica e valida a imagem.
- [ ] Sei quando considerar BLE Mesh, modo peripheral, multi-device ou um gateway com MQTT.
