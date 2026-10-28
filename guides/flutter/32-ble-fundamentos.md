# Bluetooth Low Energy no Flutter – Guia de Referência

## Índice

- [1. Bluetooth clássico x BLE](#1-bluetooth-clássico-x-ble)
- [2. Conceitos fundamentais do BLE](#2-conceitos-fundamentais-do-ble)
- [3. Permissões e configuração de plataforma](#3-permissões-e-configuração-de-plataforma)
- [4. Pacotes Flutter para BLE](#4-pacotes-flutter-para-ble)
- [5. flutter_blue_plus na prática](#5-flutter_blue_plus-na-prática)
- [6. flutter_reactive_ble](#6-flutter_reactive_ble)
- [7. Projeto: Scanner BLE](#7-projeto-scanner-ble)
- [8. Projeto: Monitor de dispositivo com reconexão automática](#8-projeto-monitor-de-dispositivo-com-reconexão-automática)
- [9. Erros comuns e diagnóstico](#9-erros-comuns-e-diagnóstico)
- [10. Checklist](#10-checklist)

---

## 1. Bluetooth clássico x BLE

Bluetooth é uma família de duas tecnologias incompatíveis entre si. Para sensores, wearables, beacons e IoT, o padrão é o **Bluetooth Low Energy (BLE)**, introduzido no Bluetooth 4.0.

| Aspecto | Bluetooth clássico (BR/EDR) | Bluetooth Low Energy |
|---|---|---|
| Consumo | Alto | Muito baixo (meses com uma CR2032) |
| Throughput real | 1 a 3 Mbit/s | 5 a 100+ kbit/s (2 Mbit/s no PHY 2M) |
| Modelo de dados | Fluxo serial (SPP, RFCOMM) | Atributos (GATT) |
| Conexão | Longa, estabelecimento lento | Curta e rápida |
| Casos de uso | Áudio (A2DP), headset | Sensores, wearables, beacons, provisionamento |
| Suporte iOS | Restrito (MFi) | Total (CoreBluetooth) |

---

## 2. Conceitos fundamentais do BLE

### 2.1 Papéis e advertising

| Papel | Função | Exemplo |
|---|---|---|
| **Central** | Escaneia, inicia a conexão, consome dados | Smartphone com Flutter |
| **Peripheral** | Anuncia, aceita conexão, expõe dados | ESP32, sensor |
| **Broadcaster / Observer** | Só anuncia / só escuta, sem conexão | Beacons |

Após conectar, o peripheral é o **GATT server** e o central é o **GATT client**. O peripheral transmite pacotes de **advertising** (100 ms a 1 s) de até 31 bytes (legacy), com Flags, nome, Service UUIDs, Manufacturer Specific Data e TX Power. O **scan response** é um segundo pacote, sob demanda.

- Nem todo dispositivo envia nome: trate `platformName` vazio.
- No iOS o MAC não é exposto: o `remoteId` é um UUID local do sistema, diferente em cada celular. No Android é o MAC.

### 2.2 GATT: services, characteristics e descriptors

```text
Device (GATT Server)
 +-- Service 0x180F  Battery Service
 |     +-- Characteristic 0x2A19  Battery Level  [read, notify]
 |           +-- Descriptor 0x2902  CCCD (habilita notify)
 +-- Service 4fafc201-1fb5-459e-8fcc-c5c9c331914b  (custom)
       +-- Characteristic beb5483e-...  Sensor   [read, notify]
       +-- Characteristic 1c95d5e3-...  Comando  [write]
```

| Elemento | Descrição |
|---|---|
| **Service** | Agrupamento lógico (bateria, sensor ambiental) |
| **Characteristic** | Valor em bytes com propriedades (read, write, notify, indicate) |
| **Descriptor** | Metadado da characteristic |
| **CCCD (0x2902)** | O central escreve 0x0001 (notify) ou 0x0002 (indicate) para se inscrever |

### 2.3 UUIDs

| Tipo | Formato | Observação |
|---|---|---|
| 16 bits (SIG) | `180F` | Atribuído pelo Bluetooth SIG |
| 128 bits (custom) | `4fafc201-1fb5-459e-8fcc-c5c9c331914b` | Gerado por você (UUID v4) |

Para protocolos próprios, use sempre UUID de 128 bits aleatório e mantenha-os em um único arquivo compartilhado com o firmware.

Exemplo de arquivo compartilhado: `abstract final class GattUuids { static final sensorService = Guid('4fafc201-...'); }`.

### 2.4 MTU e RSSI

**MTU** é o tamanho máximo de um pacote ATT. O padrão é **23 bytes**: 3 de cabeçalho e **20 de payload**. Negociando mais (até 517), cada notify ou write leva mais dados.

| Plataforma | Comportamento |
|---|---|
| Android | Padrão 23; você pede com `requestMtu(517)` ou `connect(mtu: 512)` |
| iOS | Negocia sozinho (185 a 251); não dá para pedir |

**RSSI** é a potência recebida em dBm: de -30 a -50 é excelente, de -70 a -85 é fraca, abaixo de -90 é praticamente sem sinal. Oscila muito; use média móvel antes de estimar distância.

### 2.5 Pairing e bonding

**Pairing** troca chaves para criptografar o enlace; **bonding** é o pairing mais o armazenamento das chaves para reconexões. Os modos vão de *Just Works* (sem interação, sem proteção contra MITM) a *Passkey* (código de 6 dígitos) e *LE Secure Connections* (ECDH, BLE 4.2+, recomendado).

Acessar uma characteristic protegida faz o sistema operacional disparar o pairing. No Android é possível chamar `device.createBond()`. Dados sensíveis (fechadura, saúde) devem exigir bonding.

### 2.6 Read, write, notify e indicate

| Operação | Direção | Quando usar |
|---|---|---|
| Read | Central pede, peripheral responde | Dados raros (versão de firmware) |
| Write (com resposta) | Central envia, peripheral confirma | Comandos com garantia |
| Write sem resposta | Central envia sem ACK | Streaming, OTA, terminal |
| Notify | Peripheral empurra o valor | Telemetria periódica |
| Indicate | Peripheral empurra e exige ACK | Eventos críticos |

Em vez de polling, o central se inscreve uma vez (CCCD) e recebe atualizações, economizando bateria dos dois lados.

---

## 3. Permissões e configuração de plataforma

### 3.1 Android

No Android 6 a 11 o scan exige localização; a partir do Android 12 (API 31) entram `BLUETOOTH_SCAN` e `BLUETOOTH_CONNECT`.

`android/app/src/main/AndroidManifest.xml`:

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <!-- Android 11 e anterior -->
    <uses-permission android:name="android.permission.BLUETOOTH"
        android:maxSdkVersion="30" />
    <uses-permission android:name="android.permission.BLUETOOTH_ADMIN"
        android:maxSdkVersion="30" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION"
        android:maxSdkVersion="30" />

    <!-- Android 12+; neverForLocation dispensa a permissão de localização -->
    <uses-permission android:name="android.permission.BLUETOOTH_SCAN"
        android:usesPermissionFlags="neverForLocation" />
    <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />

    <uses-feature android:name="android.hardware.bluetooth_le"
        android:required="true" />
</manifest>
```

- Com `neverForLocation`, beacons (iBeacon) podem ser filtrados. Se precisar deles, remova a flag e declare `ACCESS_FINE_LOCATION`.
- No Android 6 a 11, o GPS do sistema também precisa estar ligado para o scan retornar resultados.
- `minSdkVersion` 21 ou superior (confira a exigência atual do pacote no pub.dev).

### 3.2 iOS

`ios/Runner/Info.plist`:

```xml
<key>NSBluetoothAlwaysUsageDescription</key>
<string>Este app usa Bluetooth para se conectar aos seus sensores.</string>

<!-- Apenas se precisar de BLE em segundo plano -->
<key>UIBackgroundModes</key>
<array>
    <string>bluetooth-central</string>
</array>
```

Sem `NSBluetoothAlwaysUsageDescription` o app fecha ao acessar Bluetooth (iOS 13+). BLE não funciona no simulador iOS: teste em aparelho real. Não há permissão de localização para BLE no iOS.

### 3.3 Pedindo permissões em runtime

Use `permission_handler` (confira a versão atual no pub.dev) e escolha as permissões pela versão do Android.

```dart
// data/ble_permissions.dart
import 'dart:io';

import 'package:device_info_plus/device_info_plus.dart';
import 'package:permission_handler/permission_handler.dart';

enum BlePermissionStatus { granted, denied, permanentlyDenied }

class BlePermissions {
  Future<BlePermissionStatus> request() async {
    final List<Permission> needed;
    if (Platform.isIOS) {
      needed = [Permission.bluetooth];
    } else {
      final sdk = (await DeviceInfoPlugin().androidInfo).version.sdkInt;
      needed = sdk >= 31
          ? [Permission.bluetoothScan, Permission.bluetoothConnect]
          : [Permission.locationWhenInUse];
    }
    final results = await needed.request();
    if (results.values.every((s) => s.isGranted)) return BlePermissionStatus.granted;
    return results.values.any((s) => s.isPermanentlyDenied)
        ? BlePermissionStatus.permanentlyDenied
        : BlePermissionStatus.denied;
  }
}
```

Quando o status for `permanentlyDenied`, ofereça um botão que chame `openAppSettings()`.

### Mini-projeto: Diagnóstico de permissões e adaptador

Objetivo: tela de uma ação que pede as permissões corretas para a versão do sistema, informa o estado do adaptador e leva o usuário às configurações quando a permissão foi negada de vez. Também cria a base `MiniLogApp`, reutilizada pelos mini-projetos deste capítulo (cada um roda com `flutter run -t lib/mini/<arquivo>.dart`).

```dart
// lib/mini/mini_log.dart
import 'package:flutter/material.dart';

class MiniLogApp extends StatefulWidget {
  const MiniLogApp({super.key, required this.title, required this.run});
  final String title;
  final Future<void> Function(void Function(String line) log) run;

  @override
  State<MiniLogApp> createState() => _MiniLogAppState();
}

class _MiniLogAppState extends State<MiniLogApp> {
  final _lines = <String>[];
  bool _busy = false;

  void _log(String s) {
    if (mounted) setState(() => _lines.add(s));
  }

  Future<void> _run() async {
    setState(() => _busy = true);
    try {
      await widget.run(_log);
    } catch (e) {
      _log('ERRO: $e');
    }
    if (mounted) setState(() => _busy = false);
  }

  @override
  Widget build(BuildContext context) => MaterialApp(
        home: Scaffold(
          appBar: AppBar(title: Text(widget.title)),
          body: ListView(children: [
            for (final l in _lines) ListTile(dense: true, title: Text(l)),
          ]),
          floatingActionButton: FloatingActionButton.extended(
            onPressed: _busy ? null : _run,
            icon: const Icon(Icons.play_arrow),
            label: Text(_busy ? 'Rodando...' : 'Executar'),
          ),
        ),
      );
}
```

```dart
// lib/mini/permissions_check.dart  (copie ble_permissions.dart da seção 3.3 para lib/mini/)
import 'dart:io';

import 'package:device_info_plus/device_info_plus.dart';
import 'package:flutter/material.dart';
import 'package:flutter_blue_plus/flutter_blue_plus.dart';
import 'package:permission_handler/permission_handler.dart';

import 'ble_permissions.dart';
import 'mini_log.dart';

void main() => runApp(MiniLogApp(
      title: 'Diagnóstico BLE',
      run: (log) async {
        log('BLE suportado: ${await FlutterBluePlus.isSupported}');
        if (Platform.isAndroid) {
          log('Android SDK ${(await DeviceInfoPlugin().androidInfo).version.sdkInt}');
        }
        final status = await BlePermissions().request();
        log('Permissões: ${status.name}');
        if (status == BlePermissionStatus.permanentlyDenied) {
          log('Negado de vez: abrindo as configurações do app...');
          await openAppSettings();
          return;
        }
        final adapter = await FlutterBluePlus.adapterState.first;
        log('Adaptador: ${adapter.name}');
        if (adapter == BluetoothAdapterState.off) log('Ligue o Bluetooth e execute de novo.');
      },
    ));
```

Como testar: `flutter run -t lib/mini/permissions_check.dart` em aparelho real. Rode com as permissões concedidas, depois revogue em Configurações > Apps e rode de novo; negue duas vezes seguidas (Android) para chegar em `permanentlyDenied`. Desligue o Bluetooth para ver `off`. Não é preciso periférico.

O que observar: no Android 12+ a lista pedida é `bluetoothScan` e `bluetoothConnect`, e no 11 ou anterior apenas localização; no iOS o diálogo aparece só na primeira chamada e depois o status fica `permanentlyDenied` até o usuário mudar nas configurações.

---

## 4. Pacotes Flutter para BLE

Confira a versão atual de cada pacote no pub.dev antes de fixar dependências.

| Pacote | Foco | Pontos fortes | Pontos fracos |
|---|---|---|---|
| `flutter_blue_plus` | Central BLE completo | API simples com streams, muito usado, Android, iOS, macOS e web | Detalhes de plataforma exigem atenção |
| `flutter_reactive_ble` | Central BLE reativo | Fila interna de operações, estável | Sem objetos de device; sem web |
| `flutter_ble_peripheral` | Modo peripheral | Anuncia a partir do celular | Recursos limitados, principalmente no iOS |
| `flutter_bluetooth_serial` | Bluetooth clássico SPP | Fala com HC-05 | Só Android, pouco mantido |

Neste livro usamos o `flutter_blue_plus`. A arquitetura (repository mais Riverpod) permite trocar de pacote alterando só a camada de dados.

---

## 5. flutter_blue_plus na prática

```yaml
dependencies:
  flutter_blue_plus: ^1.35.0   # confira a versão atual no pub.dev
  permission_handler: ^11.3.0
  device_info_plus: ^10.1.0
  flutter_riverpod: ^2.5.1
```

### 5.1 Estado do adaptador

```dart
import 'dart:io';

import 'package:flutter_blue_plus/flutter_blue_plus.dart';

Future<void> ensureBluetoothOn() async {
  if (!await FlutterBluePlus.isSupported) throw UnsupportedError('Sem Bluetooth');
  if (Platform.isAndroid) await FlutterBluePlus.turnOn(); // iOS: o usuário liga
  await FlutterBluePlus.adapterState
      .firstWhere((s) => s == BluetoothAdapterState.on);
}
```

Valores de `BluetoothAdapterState`: `unknown`, `unavailable`, `unauthorized`, `turningOn`, `on`, `turningOff`, `off`. Mostre mensagens diferentes para `off` e `unauthorized`.

### 5.2 Scan e filtros

```dart
await FlutterBluePlus.startScan(
  withServices: [Guid('4fafc201-1fb5-459e-8fcc-c5c9c331914b')],
  timeout: const Duration(seconds: 10),
  androidScanMode: AndroidScanMode.lowLatency,
);

FlutterBluePlus.onScanResults.listen((results) {
  for (final r in results) {
    print('${r.device.platformName} | ${r.device.remoteId} | ${r.rssi} dBm');
  }
});
```

| Parâmetro | Efeito |
|---|---|
| `withServices` | Só anúncios com o service UUID (filtro do sistema, mais econômico) |
| `withNames` / `withKeywords` | Filtra por nome exato ou trecho |
| `withMsd` | Filtra por manufacturer data |
| `androidScanMode` | `lowPower`, `balanced`, `lowLatency` |
| `continuousUpdates` | Reemite resultados a cada anúncio (RSSI ao vivo) |

Cada `ScanResult` traz `device`, `rssi`, `advertisementData` (`advName`, `serviceUuids`, `manufacturerData`, `connectable`) e `timeStamp`.

- Use `withServices` sempre que possível. O Android limita a cinco inícios de scan em 30 segundos; exceder falha em silêncio.
- No iOS, scan em background exige filtro por service UUID.
- Pare o scan antes de conectar: scan simultâneo prejudica a conexão no Android.

### Mini-projeto: Scan com filtros e periférico LabBLE

Objetivo: escanear só o que interessa (filtro por service UUID no sistema, em vez de filtrar em Dart) e ter um periférico de laboratório previsível para todos os mini-projetos seguintes. O `lab.dart` concentra UUIDs e a função `findDevice`; o sketch ESP32 anuncia o service, expõe bateria (read), LED (write) e um contador (read e notify).

```dart
// lib/mini/lab.dart
import 'dart:async';

import 'package:flutter_blue_plus/flutter_blue_plus.dart';

import 'ble_permissions.dart';

final kLabService = Guid('4fafc201-1fb5-459e-8fcc-c5c9c331914b');
final kLabCounter = Guid('beb5483e-36e1-4688-b7f5-ea07361b26a8'); // read, notify
final kLabLed = Guid('1c95d5e3-d8f7-413a-bf3d-7a2e5d7be87e');     // write

/// Pede permissões, escaneia com UM filtro (service ou nome) e devolve o primeiro achado.
Future<BluetoothDevice> findDevice({
  Guid? service,
  String? name,
  Duration timeout = const Duration(seconds: 10),
  void Function(String)? log,
}) async {
  if (await BlePermissions().request() != BlePermissionStatus.granted) {
    throw 'Permissão de Bluetooth negada';
  }
  await FlutterBluePlus.adapterState.where((s) => s == BluetoothAdapterState.on).first;

  final found = Completer<BluetoothDevice>();
  final sub = FlutterBluePlus.onScanResults.listen((results) {
    if (results.isEmpty) return;
    final r = results.last; // o resultado mais novo
    final adv = r.advertisementData;
    log?.call('${adv.advName.isEmpty ? '(sem nome)' : adv.advName} | ${r.rssi} dBm | '
        'conectável=${adv.connectable} | services=${adv.serviceUuids.map((g) => g.str)}');
    if (!found.isCompleted) found.complete(r.device);
  });
  await FlutterBluePlus.startScan(
    withServices: [if (service != null) service],
    withNames: [if (name != null) name],
    timeout: timeout,
  );
  try {
    return await found.future.timeout(timeout);
  } finally {
    await FlutterBluePlus.stopScan();
    await sub.cancel();
  }
}
```

```dart
// lib/mini/scan_filtrado.dart
import 'package:flutter/material.dart';
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

import 'lab.dart';
import 'mini_log.dart';

void main() => runApp(MiniLogApp(
      title: 'Scan filtrado',
      run: (log) async {
        log('Com withServices=${kLabService.str}:');
        final d = await findDevice(service: kLabService, log: log);
        log('Achado: ${d.remoteId} (${d.platformName})');

        log('Sem filtro por 5 s...');
        await FlutterBluePlus.startScan(timeout: const Duration(seconds: 5));
        await FlutterBluePlus.isScanning.where((s) => !s).first;
        final all = FlutterBluePlus.lastScanResults;
        log('${all.length} aparelhos, ${all.where((r) => r.advertisementData.advName.isEmpty).length} sem nome');
      },
    ));
```

Sketch ESP32 (NimBLE-Arduino 2.x, mesma API da seção 5 do capítulo seguinte):

```cpp
#include <NimBLEDevice.h>

#define SERVICE_UUID "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define COUNTER_UUID "beb5483e-36e1-4688-b7f5-ea07361b26a8"  // read + notify, uint32 LE
#define LED_UUID     "1c95d5e3-d8f7-413a-bf3d-7a2e5d7be87e"  // write: 0 apaga, 1 acende
const int kLedPin = 2;  // LED da maioria das DevKits (ajuste em C3/S3)

NimBLECharacteristic* counterChar;
volatile bool connected = false;

class ServerCb : public NimBLEServerCallbacks {
  void onConnect(NimBLEServer*, NimBLEConnInfo&) override { connected = true; }
  void onDisconnect(NimBLEServer*, NimBLEConnInfo&, int) override {
    connected = false;
    NimBLEDevice::startAdvertising();  // senão o device some até o reset
  }
};

class LedCb : public NimBLECharacteristicCallbacks {
  void onWrite(NimBLECharacteristic* c, NimBLEConnInfo&) override {
    NimBLEAttValue v = c->getValue();
    if (v.size() >= 1) digitalWrite(kLedPin, v.data()[0] ? HIGH : LOW);
  }
};

void setup() {
  pinMode(kLedPin, OUTPUT);
  NimBLEDevice::init("LabBLE");
  NimBLEDevice::setMTU(247);
  NimBLEServer* server = NimBLEDevice::createServer();
  server->setCallbacks(new ServerCb());

  NimBLEService* batt = server->createService("180F");  // Battery Service
  NimBLECharacteristic* level = batt->createCharacteristic("2A19", NIMBLE_PROPERTY::READ);
  uint8_t pct = 87;
  level->setValue(pct);
  batt->start();

  NimBLEService* lab = server->createService(SERVICE_UUID);
  counterChar = lab->createCharacteristic(COUNTER_UUID,
      NIMBLE_PROPERTY::READ | NIMBLE_PROPERTY::NOTIFY);
  lab->createCharacteristic(LED_UUID,
      NIMBLE_PROPERTY::WRITE | NIMBLE_PROPERTY::WRITE_NR)->setCallbacks(new LedCb());
  lab->start();

  NimBLEAdvertising* adv = NimBLEDevice::getAdvertising();
  adv->addServiceUUID(SERVICE_UUID);  // é isso que o filtro withServices enxerga
  adv->start();
}

void loop() {
  static uint32_t n = 0, last = 0;
  if (connected && millis() - last >= 1000) {
    last = millis();
    counterChar->setValue(n++);
    counterChar->notify();  // só chega se o cliente escreveu o CCCD
  }
  delay(10);
}
```

Sem ESP32: no nRF Connect (Android), aba Advertiser, crie um pacote com *Complete Local Name* `LabBLE` e *Complete List of 128-bit UUIDs* `4fafc201-1fb5-459e-8fcc-c5c9c331914b`. Para os mini-projetos seguintes, use também Configure GATT server para criar o service com as characteristics (contador: read e notify; LED: write).

Como testar: grave o sketch (ou anuncie pelo nRF Connect), rode `flutter run -t lib/mini/scan_filtrado.dart` e toque em Executar.

O que observar: sem filtro aparecem vários aparelhos (muitos sem nome); com `withServices` só o LabBLE (o log mostra uma única linha). O filtro é aplicado pelo sistema, por isso economiza bateria e funciona em background no iOS. Use um filtro por vez: combinar `withServices` com `withNames` depende do comportamento de cada plataforma. Repita o scan seis vezes em 30 s no Android para ver o limite de inícios.

### 5.3 Conectar e desconectar

```dart
Future<void> connectTo(BluetoothDevice device) async {
  device.connectionState.listen((s) => print('Estado: $s'));
  await device.connect(
    timeout: const Duration(seconds: 15),
    mtu: 512, // Android: negocia MTU durante a conexão
  );
}
// Ao sair: await device.disconnect();
```

`device.disconnectReason` traz o código da queda (133 no Android, 19 quando o peripheral encerra). Sempre desconecte ao sair da tela: conexões vazadas impedem outros clientes de conectar. `autoConnect: true` não combina com `mtu` (ver 5.7).

### Mini-projeto: Conexão com diagnóstico de MTU e RSSI

Objetivo: conectar ao LabBLE, observar as transições de estado, comparar o MTU antes e depois da negociação, medir o RSSI médio e registrar o motivo da desconexão.

```dart
// lib/mini/conexao.dart
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

import 'lab.dart';
import 'mini_log.dart';

void main() => runApp(MiniLogApp(
      title: 'Conexão, MTU e RSSI',
      run: (log) async {
        final d = await findDevice(service: kLabService);
        final sub = d.connectionState.listen((s) => log('estado: ${s.name}'));
        try {
          await d.connect(timeout: const Duration(seconds: 15)); // sem mtu: começa em 23
          log('MTU logo após conectar: ${d.mtuNow}');
          if (Platform.isAndroid) {
            final mtu = await d.requestMtu(247);
            log('MTU negociado: $mtu');
          }
          log('Payload por pacote: ${d.mtuNow - 3} bytes');

          final rssi = <int>[];
          for (var i = 0; i < 10; i++) {
            rssi.add(await d.readRssi());
            await Future<void>.delayed(const Duration(milliseconds: 300));
          }
          final avg = rssi.reduce((a, b) => a + b) / rssi.length;
          log('RSSI: média ${avg.toStringAsFixed(1)} dBm (de ${rssi.reduce((a, b) => a < b ? a : b)} '
              'a ${rssi.reduce((a, b) => a > b ? a : b)})');
          log('Aguardando 5 s: desligue o periférico para ver o motivo da queda.');
          await Future<void>.delayed(const Duration(seconds: 5));
        } on FlutterBluePlusException catch (e) {
          log('falha ${e.code}: ${e.description}');
        } finally {
          await d.disconnect();
          final r = d.disconnectReason;
          log('desconexão: ${r?.code} ${r?.description}');
          await sub.cancel();
        }
      },
    ));
```

Como testar: use o LabBLE da seção 5.2 (ESP32 ou nRF Connect) e `flutter run -t lib/mini/conexao.dart`. Rode uma vez de perto e outra afastando o celular ou cobrindo o ESP32 com a mão para derrubar o RSSI.

O que observar: o MTU sobe de 23 para o valor negociado no Android, enquanto o iOS já chega com 185 a 251 e ignora `requestMtu`. O RSSI oscila vários dBm entre leituras, daí a média. Com o `disconnect()` feito pelo app o código indica término local; derrubando o periférico, aparecem 8 (timeout) ou 19.

### 5.4 Descoberta de services

```dart
Future<void> inspect(BluetoothDevice device) async {
  final services = await device.discoverServices();
  for (final s in services) {
    for (final c in s.characteristics) {
      final p = c.properties;
      print('${s.uuid} / ${c.uuid} read=${p.read} write=${p.write} notify=${p.notify}');
    }
  }
}
```

Chame `discoverServices` a cada nova conexão. No Android o sistema mantém cache de GATT: se o firmware mudou os services, o cache pode ficar velho; reconecte.

### Mini-projeto: Dump da árvore GATT

Objetivo: imprimir a árvore completa de services, characteristics, propriedades e descriptors de qualquer dispositivo, como o nRF Connect faz. Serve para descobrir o que um periférico desconhecido oferece.

```dart
// lib/mini/gatt_dump.dart
import 'package:flutter/material.dart';
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

import 'lab.dart';
import 'mini_log.dart';

String flags(CharacteristicProperties p) => [
      if (p.read) 'READ',
      if (p.write) 'WRITE',
      if (p.writeWithoutResponse) 'WRITE_NR',
      if (p.notify) 'NOTIFY',
      if (p.indicate) 'INDICATE',
    ].join(' ');

void main() => runApp(MiniLogApp(
      title: 'Dump GATT',
      run: (log) async {
        final d = await findDevice(service: kLabService);
        await d.connect(timeout: const Duration(seconds: 15));
        try {
          for (final s in await d.discoverServices()) {
            log('SERVICE ${s.uuid.str128}');
            for (final c in s.characteristics) {
              log('  CHAR ${c.uuid.str128}  [${flags(c.properties)}]');
              for (final desc in c.descriptors) {
                log('    DESC ${desc.uuid.str128}');
              }
            }
          }
        } finally {
          await d.disconnect();
        }
      },
    ));
```

Como testar: contra o LabBLE, `flutter run -t lib/mini/gatt_dump.dart`. Para inspecionar outro aparelho, troque o filtro de `findDevice` por `name:`.

O que observar: além do service do laboratório aparecem os obrigatórios `1800` (GAP) e `1801` (GATT), a bateria `180F` e o descriptor `2902` (CCCD) nas characteristics com notify, criado automaticamente pela biblioteca. Compare com o que o nRF Connect mostra para o mesmo device.

### 5.5 Read e write

```dart
final bytes = await characteristic.read();               // List<int>
await characteristic.write(utf8.encode('LED:1'));        // com resposta
await characteristic.write([0x01, 0x02], withoutResponse: true);
```

- Escritas maiores que `MTU - 3` precisam ser divididas (ou use `allowLongWrite: true` com resposta).
- Não dispare várias operações GATT em paralelo na mesma conexão: o Android processa uma por vez. Aguarde cada `await`.
- Escrever em characteristic sem a propriedade gera exceção. Verifique `properties` antes.

### Mini-projeto: Ler a bateria e piscar o LED

Objetivo: ler uma characteristic padrão (Battery Level), escrever na characteristic de LED, fragmentar uma escrita maior que `MTU - 3` e provocar de propósito o erro de escrever onde não se pode.

```dart
// lib/mini/leitura_escrita.dart
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

import 'lab.dart';
import 'mini_log.dart';

Future<void> writeChunked(BluetoothCharacteristic c, List<int> data, int mtu) async {
  final n = mtu - 3; // payload útil de cada pacote ATT
  for (var i = 0; i < data.length; i += n) {
    await c.write(data.sublist(i, min(i + n, data.length))); // um await por vez
  }
}

void main() => runApp(MiniLogApp(
      title: 'Read e write',
      run: (log) async {
        final d = await findDevice(service: kLabService);
        await d.connect(timeout: const Duration(seconds: 15), mtu: 247);
        try {
          final services = await d.discoverServices();
          BluetoothCharacteristic find(Guid s, Guid c) => services
              .firstWhere((x) => x.uuid == s)
              .characteristics
              .firstWhere((x) => x.uuid == c);

          final battery = find(Guid('180F'), Guid('2A19'));
          log('Bateria: ${(await battery.read()).first} %');

          final led = find(kLabService, kLabLed);
          for (final v in [1, 0, 1, 0]) {
            await led.write([v]); // com resposta: o await só termina após o ACK
            log('LED <- $v');
            await Future<void>.delayed(const Duration(milliseconds: 500));
          }

          await writeChunked(led, List.filled(100, 1), d.mtuNow);
          log('100 bytes enviados em blocos de ${d.mtuNow - 3}');

          try {
            await battery.write([1]); // a characteristic não tem WRITE
          } catch (e) {
            log('Esperado, characteristic somente leitura: $e');
          }
        } finally {
          await d.disconnect();
        }
      },
    ));
```

Como testar: LabBLE da seção 5.2 e `flutter run -t lib/mini/leitura_escrita.dart`. O LED da placa (pino 2) pisca duas vezes. Sem ESP32, crie no nRF Connect o service `180F` com `2A19` (read, valor `57` hex) e o service do laboratório com a characteristic de LED (write).

O que observar: `read()` devolve `List<int>`, e a bateria 0x57 vira 87 %; cada `write` espera a confirmação do periférico; a escrita de 100 bytes é cortada pelo MTU, e o último `write` na characteristic errada lança exceção em vez de falhar em silêncio. Troque por `withoutResponse: true` e note que o `await` volta mais rápido, sem garantia de entrega.

### 5.6 Notify e indicate

```dart
Future<void> listenSensor(BluetoothCharacteristic c) async {
  final sub = c.onValueReceived.listen((bytes) {
    final v = ByteData.sublistView(Uint8List.fromList(bytes))
        .getInt16(0, Endian.little); // centésimos de grau
    print('Temperatura: ${v / 100}');
  });
  c.device.cancelWhenDisconnected(sub);
  await c.setNotifyValue(true); // escolhe notify ou indicate automaticamente
}
```

`onValueReceived` emite só valores de notify/indicate; `lastValueStream` também emite resultados de `read` e `write`.

### Mini-projeto: Contador por notify com detecção de perda

Objetivo: inscrever-se no contador do LabBLE, decodificar o `uint32` little-endian e apontar saltos na sequência (notifies perdidos).

```dart
// lib/mini/notify_contador.dart
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

import 'lab.dart';
import 'mini_log.dart';

void main() => runApp(MiniLogApp(
      title: 'Notify',
      run: (log) async {
        final d = await findDevice(service: kLabService);
        await d.connect(timeout: const Duration(seconds: 15), mtu: 247);
        try {
          final counter = (await d.discoverServices())
              .firstWhere((s) => s.uuid == kLabService)
              .characteristics
              .firstWhere((c) => c.uuid == kLabCounter);

          int? last;
          final sub = counter.onValueReceived.listen((bytes) {
            final n = ByteData.sublistView(Uint8List.fromList(bytes))
                .getUint32(0, Endian.little);
            if (last != null && n != last! + 1) log('SALTO: $last -> $n');
            log('contador = $n');
            last = n;
          });
          d.cancelWhenDisconnected(sub);

          await counter.setNotifyValue(true); // escreve 0x0001 no CCCD
          await Future<void>.delayed(const Duration(seconds: 15));
          await counter.setNotifyValue(false);
          await sub.cancel();
        } finally {
          await d.disconnect();
        }
      },
    ));
```

Como testar: LabBLE da seção 5.2 e `flutter run -t lib/mini/notify_contador.dart`. No sketch, troque `1000` por `50` no `loop` para 20 notifies por segundo. Sem ESP32, no nRF Connect (Configure GATT server) adicione a characteristic do contador com read e notify, conecte pelo app e, na aba do servidor, envie valores `uint32` pelo botão de notificação.

O que observar: com um notify por segundo não há perdas; com taxa alta e o aparelho distante, os `SALTO` aparecem (notify não tem ACK, tema do capítulo seguinte). Se `setNotifyValue(true)` rodar antes de `discoverServices`, nada chega.

### 5.7 Reconexão automática

| Estratégia | Como | Vantagem | Desvantagem |
|---|---|---|---|
| `autoConnect: true` | O sistema reconecta quando o device reaparece | Eficiente, funciona em background | Primeira conexão lenta; sem MTU na conexão |
| Reconexão manual | App ouve `connectionState` e chama `connect` com backoff exponencial | Controle total | Mais código |

Após cada reconexão chame `discoverServices` de novo e reinscreva os notifies: a inscrição (CCCD) não sobrevive à desconexão sem bonding. O próximo capítulo traz a versão completa, com máquina de estados, backoff com jitter e watchdog de dados.

### Mini-projeto: Reconexão manual com backoff

Objetivo: manter o LabBLE conectado por 2 minutos, religando sozinho a cada queda com espera exponencial e jitter, e mostrar quanto cada tentativa esperou. A versão completa, com tela e watchdog, é o projeto da seção 8.

```dart
// lib/mini/reconexao.dart
import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

import 'lab.dart';
import 'mini_log.dart';

Future<void> keepConnected(
    BluetoothDevice d, Duration lifetime, void Function(String) log) async {
  final end = DateTime.now().add(lifetime);
  var attempt = 0;
  while (DateTime.now().isBefore(end)) {
    try {
      log('tentativa ${attempt + 1}');
      await d.connect(timeout: const Duration(seconds: 10), mtu: 247);
      attempt = 0; // conectou: zera o backoff
      log('conectado; aguardando queda...');
      await d.connectionState
          .firstWhere((s) => s == BluetoothConnectionState.disconnected)
          .timeout(end.difference(DateTime.now()));
      log('caiu (código ${d.disconnectReason?.code})');
    } on TimeoutException {
      break; // acabou o tempo de vida do teste
    } catch (e) {
      log('falha: $e');
    }
    final base = min(30000, 500 * (1 << min(attempt++, 6)));
    final wait = Duration(milliseconds: base + Random().nextInt(base ~/ 4 + 1));
    log('esperando ${wait.inMilliseconds} ms');
    await Future<void>.delayed(wait);
  }
  await d.disconnect();
}

void main() => runApp(MiniLogApp(
      title: 'Reconexão manual',
      run: (log) async {
        final d = await findDevice(service: kLabService);
        await keepConnected(d, const Duration(minutes: 2), log);
        log('fim');
      },
    ));
```

Como testar: `flutter run -t lib/mini/reconexao.dart` com o LabBLE ligado. Durante os 2 minutos, aperte EN no ESP32 (queda rápida, volta logo) e depois desligue-o por 30 s (várias falhas seguidas). Sem ESP32, desligue e religue o anúncio no nRF Connect.

O que observar: depois de uma queda curta a espera é de cerca de 500 ms; com o periférico fora, as esperas dobram (0,5, 1, 2, 4 s...) até 30 s, e o jitter evita que vários celulares tentem no mesmo instante. Lembre que, após reconectar, os notifies precisam ser reinscritos: este mini só cuida do enlace.

---

## 6. flutter_reactive_ble

O `flutter_reactive_ble` usa um único objeto `FlutterReactiveBle` e operações por `deviceId`, sem instâncias de device (confira a versão atual no pub.dev). Os métodos principais são `scanForDevices(withServices: [...])`, `connectToDevice(id: ...)` (a conexão vive enquanto o stream estiver assinado), `subscribeToCharacteristic(QualifiedCharacteristic(...))` e `writeCharacteristicWithResponse`.

| Comparação | flutter_blue_plus | flutter_reactive_ble |
|---|---|---|
| Modelo | Objetos `BluetoothDevice` | Funções por `deviceId` |
| Conexão | `await device.connect()` | Stream que mantém a conexão |
| Descoberta de services | Explícita | Interna |
| Web | Sim | Não |

Como o app depende só de `BleRepository`, migrar de um pacote para o outro exige reescrever apenas `BleRepositoryFbp`.

---

## 7. Projeto: Scanner BLE

Objetivo: app que escaneia dispositivos próximos, lista nome, RSSI e services, conecta a um deles e explora services e characteristics (leitura, escrita e notify). Arquitetura **feature-first** com **Riverpod**.

### 7.1 Estrutura de pastas

```text
lib/
  main.dart
  features/
    ble_scanner/
      domain/          scan_device.dart, gatt_node.dart, ble_failure.dart
      data/            ble_repository.dart (interface),
                       ble_repository_fbp.dart, ble_permissions.dart
      application/     providers.dart, scan_controller.dart, device_controller.dart
      presentation/    scan_page.dart, device_page.dart
```

Dependências entre camadas: `presentation -> application -> data -> domain`. A UI não importa `flutter_blue_plus`.

### 7.2 Modelos de domínio

```dart
// domain/scan_device.dart
class ScanDevice {
  const ScanDevice({required this.id, required this.name, required this.rssi,
      required this.serviceUuids, required this.connectable});
  final String id, name;
  final int rssi;
  final List<String> serviceUuids;
  final bool connectable;

  String get displayName => name.isEmpty ? '(sem nome)' : name;
}
```

```dart
// domain/gatt_node.dart
class GattCharacteristic {
  const GattCharacteristic(this.uuid,
      {this.canRead = false, this.canWrite = false, this.canNotify = false});
  final String uuid;
  final bool canRead, canWrite, canNotify;
}

class GattService {
  const GattService(this.uuid, this.characteristics);
  final String uuid;
  final List<GattCharacteristic> characteristics;
}

// domain/ble_failure.dart
class BleFailure implements Exception {
  const BleFailure(this.message);
  final String message;
}
```

### 7.3 Repository

A interface isola o pacote:

```dart
// data/ble_repository.dart
import '../domain/gatt_node.dart';
import '../domain/scan_device.dart';

abstract interface class BleRepository {
  Stream<List<ScanDevice>> get scanResults;
  Stream<bool> get isScanning;
  Future<void> startScan();
  Future<void> stopScan();

  Future<void> connect(String deviceId);
  Future<void> disconnect(String deviceId);
  Stream<bool> connectionState(String deviceId);
  Future<List<GattService>> discoverServices(String deviceId);
  Future<List<int>> read(String deviceId, String service, String char);
  Stream<List<int>> subscribe(String deviceId, String service, String char);
}
```

Implementação com `flutter_blue_plus`:

```dart
// data/ble_repository_fbp.dart
import 'dart:async';

import 'package:flutter_blue_plus/flutter_blue_plus.dart';

import '../domain/ble_failure.dart';
import '../domain/gatt_node.dart';
import '../domain/scan_device.dart';
import 'ble_permissions.dart';
import 'ble_repository.dart';

class BleRepositoryFbp implements BleRepository {
  BleRepositoryFbp(this._permissions);
  final BlePermissions _permissions;

  BluetoothDevice _device(String id) => BluetoothDevice.fromId(id);
  @override
  Stream<bool> get isScanning => FlutterBluePlus.isScanning;
  @override
  Stream<List<ScanDevice>> get scanResults => FlutterBluePlus.scanResults.map(
        (list) => [
          for (final r in list)
            ScanDevice(
              id: r.device.remoteId.str,
              name: r.advertisementData.advName,
              rssi: r.rssi,
              serviceUuids:
                  r.advertisementData.serviceUuids.map((g) => g.str).toList(),
              connectable: r.advertisementData.connectable,
            ),
        ]..sort((a, b) => b.rssi.compareTo(a.rssi)),
      );
  @override
  Future<void> startScan() async {
    if (await _permissions.request() != BlePermissionStatus.granted) {
      throw const BleFailure('Permissão de Bluetooth negada');
    }
    if (await FlutterBluePlus.adapterState.first != BluetoothAdapterState.on) {
      throw const BleFailure('Bluetooth desligado');
    }
    await FlutterBluePlus.startScan(
      timeout: const Duration(seconds: 10),
      continuousUpdates: true,
      removeIfGone: const Duration(seconds: 5),
    );
  }
  @override
  Future<void> stopScan() => FlutterBluePlus.stopScan();
  @override
  Future<void> connect(String deviceId) async {
    try {
      await FlutterBluePlus.stopScan();
      await _device(deviceId)
          .connect(timeout: const Duration(seconds: 15), mtu: 512);
    } on FlutterBluePlusException catch (e) {
      throw BleFailure('Falha ao conectar (${e.code}): ${e.description}');
    }
  }
  @override
  Future<void> disconnect(String deviceId) => _device(deviceId).disconnect();
  @override
  Stream<bool> connectionState(String deviceId) => _device(deviceId)
      .connectionState
      .map((s) => s == BluetoothConnectionState.connected);
  @override
  Future<List<GattService>> discoverServices(String deviceId) async {
    final services = await _device(deviceId).discoverServices();
    return [
      for (final s in services)
        GattService(s.uuid.str, [
          for (final c in s.characteristics)
            GattCharacteristic(
              c.uuid.str,
              canRead: c.properties.read,
              canWrite: c.properties.write || c.properties.writeWithoutResponse,
              canNotify: c.properties.notify || c.properties.indicate,
            ),
        ]),
    ];
  }

  Future<BluetoothCharacteristic> _char(String d, String s, String c) async {
    final dev = _device(d);
    final services = dev.servicesList.isNotEmpty
        ? dev.servicesList
        : await dev.discoverServices();
    return services
        .firstWhere((x) => x.uuid == Guid(s))
        .characteristics
        .firstWhere((x) => x.uuid == Guid(c));
  }
  @override
  Future<List<int>> read(String d, String s, String c) async =>
      (await _char(d, s, c)).read();
  @override
  Stream<List<int>> subscribe(String d, String s, String c) async* {
    final ch = await _char(d, s, c);
    await ch.setNotifyValue(true);
    yield* ch.onValueReceived;
  }
}
```

Os erros do pacote viram `BleFailure`, e `BluetoothDevice.fromId` mantém a interface independente do pacote. Em produção, chame `setNotifyValue(false)` num `finally` em `subscribe` e adicione `write` seguindo o padrão da seção 5.5.

### 7.4 Providers e controllers

Streams do repository viram providers simples; só a lógica de conexão precisa de um controller.

```dart
// application/providers.dart
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../data/ble_permissions.dart';
import '../data/ble_repository.dart';
import '../data/ble_repository_fbp.dart';
import '../domain/scan_device.dart';

final bleRepositoryProvider = Provider<BleRepository>(
  (ref) => BleRepositoryFbp(BlePermissions()),
);

final scanResultsProvider = StreamProvider.autoDispose<List<ScanDevice>>((ref) {
  final repo = ref.watch(bleRepositoryProvider);
  ref.onDispose(repo.stopScan); // sair da tela para o scan
  return repo.scanResults;
});

final isScanningProvider = StreamProvider.autoDispose<bool>(
  (ref) => ref.watch(bleRepositoryProvider).isScanning,
);
```

Controller da tela de device (conexão, services, valores e notify):

```dart
// application/device_controller.dart
import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../domain/ble_failure.dart';
import '../domain/gatt_node.dart';
import 'providers.dart';

enum LinkStatus { connecting, connected, disconnected, failed }

class DeviceState {
  const DeviceState({this.status = LinkStatus.connecting,
      this.services = const [], this.values = const {}, this.error});
  final LinkStatus status;
  final List<GattService> services;
  final Map<String, List<int>> values; // último valor por characteristic
  final String? error;

  DeviceState copyWith({LinkStatus? status, List<GattService>? services,
          Map<String, List<int>>? values, String? error}) =>
      DeviceState(
          status: status ?? this.status,
          services: services ?? this.services,
          values: values ?? this.values,
          error: error);
}

class DeviceController extends AutoDisposeFamilyNotifier<DeviceState, String> {
  final Map<String, StreamSubscription<List<int>>> _notify = {};
  @override
  DeviceState build(String deviceId) {
    final repo = ref.watch(bleRepositoryProvider);
    final conn = repo.connectionState(deviceId).listen((up) {
      if (!up && state.status == LinkStatus.connected) {
        state = state.copyWith(status: LinkStatus.disconnected);
      }
    });
    ref.onDispose(() {
      conn.cancel();
      for (final s in _notify.values) {
        s.cancel();
      }
      repo.disconnect(deviceId);
    });
    Future.microtask(connect);
    return const DeviceState();
  }

  Future<void> connect() async {
    final repo = ref.read(bleRepositoryProvider);
    state = state.copyWith(status: LinkStatus.connecting);
    try {
      await repo.connect(arg);
      final services = await repo.discoverServices(arg);
      state = state.copyWith(status: LinkStatus.connected, services: services);
    } on BleFailure catch (e) {
      state = state.copyWith(status: LinkStatus.failed, error: e.message);
    }
  }

  Future<void> read(String service, String char) async {
    final v = await ref.read(bleRepositoryProvider).read(arg, service, char);
    state = state.copyWith(values: {...state.values, char: v});
  }

  void toggleNotify(String service, String char) {
    final existing = _notify.remove(char);
    if (existing != null) {
      existing.cancel();
      return;
    }
    _notify[char] = ref
        .read(bleRepositoryProvider)
        .subscribe(arg, service, char)
        .listen((v) => state = state.copyWith(values: {...state.values, char: v}));
  }
}

final deviceControllerProvider = NotifierProvider.autoDispose
    .family<DeviceController, DeviceState, String>(DeviceController.new);
```

### 7.5 Tela de scan

```dart
// presentation/scan_page.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../application/providers.dart';
import '../domain/ble_failure.dart';
import 'device_page.dart';

class ScanPage extends ConsumerWidget {
  const ScanPage({super.key});

  Future<void> _scan(BuildContext context, WidgetRef ref) async {
    final repo = ref.read(bleRepositoryProvider);
    try {
      await repo.startScan();
    } on BleFailure catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
      }
    }
  }
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final devices = ref.watch(scanResultsProvider).valueOrNull ?? const [];
    final scanning = ref.watch(isScanningProvider).valueOrNull ?? false;
    final repo = ref.read(bleRepositoryProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Scanner BLE')),
      body: ListView.separated(
        itemCount: devices.length,
        separatorBuilder: (_, __) => const Divider(height: 1),
        itemBuilder: (context, i) {
          final d = devices[i];
          return ListTile(
            leading: const Icon(Icons.bluetooth),
            title: Text(d.displayName),
            subtitle: Text('${d.id} - ${d.serviceUuids.length} service(s)'),
            trailing: Text('${d.rssi} dBm'),
            enabled: d.connectable,
            onTap: () {
              repo.stopScan();
              Navigator.of(context).push(MaterialPageRoute<void>(
                builder: (_) => DevicePage(deviceId: d.id, title: d.displayName),
              ));
            },
          );
        },
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: scanning ? repo.stopScan : () => _scan(context, ref),
        icon: Icon(scanning ? Icons.stop : Icons.search),
        label: Text(scanning ? 'Parar' : 'Escanear'),
      ),
    );
  }
}
```

Como exercício, adicione filtros locais (RSSI mínimo, somente com nome) derivando um provider de `scanResultsProvider`.


### 7.6 Tela de device

```dart
// presentation/device_page.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../application/device_controller.dart';

String _hex(List<int> b) =>
    b.map((e) => e.toRadixString(16).padLeft(2, '0')).join(' ').toUpperCase();

class DevicePage extends ConsumerWidget {
  const DevicePage({super.key, required this.deviceId, required this.title});
  final String deviceId;
  final String title;
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(deviceControllerProvider(deviceId));
    final ctrl = ref.read(deviceControllerProvider(deviceId).notifier);

    if (state.status != LinkStatus.connected) {
      return Scaffold(
        appBar: AppBar(title: Text(title)),
        body: Center(
          child: state.status == LinkStatus.connecting
              ? const CircularProgressIndicator()
              : FilledButton(
                  onPressed: ctrl.connect,
                  child: Text('${state.error ?? 'Desconectado'} - reconectar'),
                ),
        ),
      );
    }
    return Scaffold(
      appBar: AppBar(title: Text(title)),
      body: ListView(children: [
        for (final s in state.services)
          ExpansionTile(
            title: Text('Service ${s.uuid}'),
            children: [
              for (final c in s.characteristics)
                ListTile(
                  title: Text(c.uuid, style: const TextStyle(fontSize: 13)),
                  subtitle: Text(
                      state.values[c.uuid] == null ? '-' : _hex(state.values[c.uuid]!)),
                  trailing: Wrap(children: [
                    if (c.canRead)
                      IconButton(
                        icon: const Icon(Icons.download),
                        onPressed: () => ctrl.read(s.uuid, c.uuid),
                      ),
                    if (c.canNotify)
                      IconButton(
                        icon: const Icon(Icons.notifications_none),
                        onPressed: () => ctrl.toggleNotify(s.uuid, c.uuid),
                      ),
                  ]),
                ),
            ],
          ),
      ]),
    );
  }
}
```

Evolua com um `TextField` de escrita (hex ou texto) e com decodificação binária via `ByteData` (tema do próximo capítulo).

### 7.7 Entrada do app

```dart
// lib/main.dart
import 'package:flutter/material.dart';
import 'package:flutter_blue_plus/flutter_blue_plus.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'features/ble_scanner/presentation/scan_page.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  FlutterBluePlus.setLogLevel(LogLevel.info);
  runApp(const ProviderScope(child: MaterialApp(home: ScanPage())));
}
```

Testabilidade: como `BleRepository` é uma interface, os controllers são testados com um fake que emite `ScanDevice` pré-definidos, sobrescrevendo `bleRepositoryProvider` em um `ProviderContainer`.

---


## 8. Projeto: Monitor de dispositivo com reconexão automática

Objetivo: tela que mantém a conexão com o periférico LabBLE (sketch da seção 5.2) por conta própria. Ela mostra o estado do enlace, o último valor do contador, há quanto tempo ele chegou, quantas reconexões ocorreram e um log de eventos. O repository implementa máquina de estados simples, backoff com jitter e watchdog de dados (sem notify por 5 s, derruba a conexão e recomeça). Reutiliza `BlePermissions` (seção 3.3) e `findDevice` (mini-projeto da seção 5.2).

```text
lib/
  main.dart
  mini/lab.dart                 (findDevice e UUIDs, seção 5.2)
  features/ble_monitor/
    domain/        monitor_state.dart
    data/          monitor_repository.dart
    application/   monitor_controller.dart
    presentation/  monitor_page.dart
```

```dart
// domain/monitor_state.dart
enum MonitorStatus { idle, connecting, subscribed, waiting }

typedef LinkInfo = ({MonitorStatus status, Duration wait, String note});

class MonitorEvent {
  const MonitorEvent(this.time, this.text);
  final DateTime time;
  final String text;
}

class MonitorState {
  const MonitorState({
    this.status = MonitorStatus.idle,
    this.wait = Duration.zero,
    this.counter,
    this.lastUpdate,
    this.reconnects = 0,
    this.events = const [],
  });
  final MonitorStatus status;
  final Duration wait; // tempo até a próxima tentativa (status waiting)
  final int? counter;
  final DateTime? lastUpdate;
  final int reconnects;
  final List<MonitorEvent> events; // mais recentes primeiro

  MonitorState copyWith({MonitorStatus? status, Duration? wait, int? counter,
          DateTime? lastUpdate, int? reconnects, List<MonitorEvent>? events}) =>
      MonitorState(
        status: status ?? this.status,
        wait: wait ?? this.wait,
        counter: counter ?? this.counter,
        lastUpdate: lastUpdate ?? this.lastUpdate,
        reconnects: reconnects ?? this.reconnects,
        events: events ?? this.events,
      );
}
```

```dart
// data/monitor_repository.dart
import 'dart:async';
import 'dart:math';
import 'dart:typed_data';

import 'package:flutter_blue_plus/flutter_blue_plus.dart';

import '../../../mini/lab.dart';
import '../domain/monitor_state.dart';

class MonitorRepository {
  MonitorRepository(String deviceId) : _device = BluetoothDevice.fromId(deviceId);
  final BluetoothDevice _device;
  static const watchdog = Duration(seconds: 5);

  final _link = StreamController<LinkInfo>.broadcast();
  final _counter = StreamController<int>.broadcast();
  Stream<LinkInfo> get link => _link.stream;
  Stream<int> get counter => _counter.stream;

  bool _running = false;
  DateTime _lastData = DateTime.now();

  void _emit(MonitorStatus s, String note, [Duration wait = Duration.zero]) {
    if (!_link.isClosed) _link.add((status: s, wait: wait, note: note));
  }

  Future<void> start() async {
    if (_running) return;
    _running = true;
    var attempt = 0;
    while (_running) {
      try {
        _emit(MonitorStatus.connecting, 'conectando (tentativa ${attempt + 1})');
        await _device.connect(timeout: const Duration(seconds: 12), mtu: 247);
        await _subscribe();
        attempt = 0;
        _emit(MonitorStatus.subscribed, 'inscrito no contador');
        await _untilDown();
        _emit(MonitorStatus.connecting,
            'enlace caiu (código ${_device.disconnectReason?.code})');
      } catch (e) {
        _emit(MonitorStatus.connecting, 'falha: $e');
      }
      if (!_running) break;
      final wait = _backoff(attempt++);
      _emit(MonitorStatus.waiting, 'nova tentativa em ${wait.inMilliseconds} ms', wait);
      await Future<void>.delayed(wait);
    }
  }

  Future<void> _subscribe() async {
    // Após cada reconexão: descobrir services de novo e reinscrever o notify.
    final services = await _device.discoverServices();
    final c = services
        .firstWhere((s) => s.uuid == kLabService)
        .characteristics
        .firstWhere((c) => c.uuid == kLabCounter);
    _lastData = DateTime.now();
    final sub = c.onValueReceived.listen((bytes) {
      _lastData = DateTime.now();
      if (bytes.length >= 4 && !_counter.isClosed) {
        _counter.add(ByteData.sublistView(Uint8List.fromList(bytes))
            .getUint32(0, Endian.little));
      }
    });
    _device.cancelWhenDisconnected(sub);
    await c.setNotifyValue(true);
  }

  Future<void> _untilDown() async {
    final down = _device.connectionState
        .firstWhere((s) => s == BluetoothConnectionState.disconnected);
    final dog = Timer.periodic(const Duration(seconds: 1), (_) {
      if (DateTime.now().difference(_lastData) > watchdog && _device.isConnected) {
        _emit(MonitorStatus.connecting, 'watchdog: sem dados há ${watchdog.inSeconds} s');
        _device.disconnect(); // força o ciclo de reconexão
      }
    });
    try {
      await down;
    } finally {
      dog.cancel();
    }
  }

  Duration _backoff(int attempt) {
    final base = min(30000, 500 * (1 << min(attempt, 6)));
    return Duration(milliseconds: base + Random().nextInt(base ~/ 4 + 1));
  }

  Future<void> dispose() async {
    _running = false;
    await _device.disconnect();
    await _link.close();
    await _counter.close();
  }
}
```

```dart
// application/monitor_controller.dart
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../data/monitor_repository.dart';
import '../domain/monitor_state.dart';

final monitorRepositoryProvider =
    Provider.autoDispose.family<MonitorRepository, String>((ref, id) {
  final repo = MonitorRepository(id);
  ref.onDispose(repo.dispose);
  return repo;
});

class MonitorController extends AutoDisposeFamilyNotifier<MonitorState, String> {
  int _subscribedCount = 0;

  @override
  MonitorState build(String deviceId) {
    final repo = ref.watch(monitorRepositoryProvider(deviceId));
    final subs = [repo.link.listen(_onLink), repo.counter.listen(_onCounter)];
    ref.onDispose(() {
      for (final s in subs) {
        s.cancel();
      }
    });
    repo.start();
    return const MonitorState();
  }

  void _onLink(LinkInfo i) {
    if (i.status == MonitorStatus.subscribed) _subscribedCount++;
    state = state.copyWith(
      status: i.status,
      wait: i.wait,
      reconnects: _subscribedCount > 0 ? _subscribedCount - 1 : 0,
      events: [MonitorEvent(DateTime.now(), i.note), ...state.events].take(30).toList(),
    );
  }

  void _onCounter(int n) =>
      state = state.copyWith(counter: n, lastUpdate: DateTime.now());
}

final monitorControllerProvider = NotifierProvider.autoDispose
    .family<MonitorController, MonitorState, String>(MonitorController.new);
```

```dart
// presentation/monitor_page.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../application/monitor_controller.dart';
import '../domain/monitor_state.dart';

class MonitorPage extends ConsumerWidget {
  const MonitorPage({super.key, required this.deviceId});
  final String deviceId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final s = ref.watch(monitorControllerProvider(deviceId));
    final color = switch (s.status) {
      MonitorStatus.subscribed => Colors.green,
      MonitorStatus.waiting => Colors.orange,
      _ => Colors.blueGrey,
    };
    return Scaffold(
      appBar: AppBar(
        title: const Text('Monitor BLE'),
        actions: [Chip(label: Text(s.status.name), backgroundColor: color.withValues(alpha: 0.2))],
      ),
      body: ListView(padding: const EdgeInsets.all(16), children: [
        Text('${s.counter ?? '--'}', style: Theme.of(context).textTheme.displayLarge),
        StreamBuilder<void>(
          stream: Stream<void>.periodic(const Duration(seconds: 1)),
          builder: (_, __) {
            final t = s.lastUpdate;
            final age = t == null ? '--' : '${DateTime.now().difference(t).inSeconds} s';
            return Text('Último dado há $age | reconexões: ${s.reconnects}');
          },
        ),
        const Divider(height: 32),
        for (final e in s.events)
          Text('${e.time.toIso8601String().substring(11, 19)}  ${e.text}'),
      ]),
    );
  }
}
```

```dart
// main.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'features/ble_monitor/presentation/monitor_page.dart';
import 'mini/lab.dart';

void main() => runApp(const ProviderScope(child: MaterialApp(home: StartPage())));

class StartPage extends StatelessWidget {
  const StartPage({super.key});

  Future<void> _start(BuildContext context) async {
    final nav = Navigator.of(context);
    final d = await findDevice(service: kLabService); // pede permissões e escaneia
    nav.push(MaterialPageRoute<void>(builder: (_) => MonitorPage(deviceId: d.remoteId.str)));
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Center(
          child: FilledButton(
            onPressed: () => _start(context),
            child: const Text('Procurar LabBLE e monitorar'),
          ),
        ),
      );
}
```

Como rodar:

1. Grave o sketch LabBLE (seção 5.2) no ESP32, ou publique o service `4fafc201-...` com a characteristic `beb5483e-...` (read, notify) no nRF Connect (aba Configure GATT server) e anuncie-o.
2. `flutter run` em aparelho real e toque no botão. O contador sobe a cada segundo.
3. Teste de queda: aperte EN (reset) no ESP32. O estado passa por `connecting` e `waiting` e volta a `subscribed`, com `reconexões: 1`.
4. Teste do watchdog: no nRF Connect, desmarque o notify do cliente (ou pare de notificar no servidor). Após 5 s aparece `watchdog: sem dados` e o ciclo recomeça.
5. Teste de backoff: desligue o ESP32 e observe as esperas crescendo (cerca de 0,5, 1, 2, 4 s) até religá-lo.

O que observar: a reinscrição do notify acontece dentro de `_subscribe`, chamada a cada conexão; o `disconnectReason` ajuda a distinguir queda por distância (8) de encerramento pelo periférico (19); sair da tela dispara `dispose`, que para o laço e desconecta. Para testar o controller sem rádio, extraia uma interface do repository (como `BleRepository` da seção 7.3) e injete um fake.

---

## 9. Erros comuns e diagnóstico

| Sintoma | Causa provável | Solução |
|---|---|---|
| Scan vazio no Android 12+ | Falta `BLUETOOTH_SCAN`/`BLUETOOTH_CONNECT` ou permissão negada | Declarar no manifest e pedir em runtime |
| Scan vazio no Android 6-11 | GPS desligado ou sem `ACCESS_FINE_LOCATION` | Ligar localização e pedir permissão |
| `GATT_ERROR 133` ao conectar | Erro genérico: cache GATT, scan ativo, vários connects, distância, peripheral ocupado | Parar scan, `disconnect()`, esperar 1 a 2 s e tentar de novo; reiniciar Bluetooth |
| `GATT_CONN_TIMEOUT` (8) | Fora de alcance ou sem resposta | Aproximar; aumentar timeout |
| `CONN_TERMINATE_PEER_USER` (19) | Peripheral encerrou a conexão | Verificar firmware |
| `INSUFFICIENT_AUTHENTICATION` (5) | Characteristic exige pairing | `createBond()` ou aceitar diálogo |
| Scan falha ao reiniciar | Limite de 5 inícios em 30 s no Android | Reutilizar scan e filtrar |
| Notify nunca chega | CCCD não escrito ou inscrição antes de `discoverServices` | `setNotifyValue(true)` após descobrir services |
| Notify para após reconexão | Inscrição perdida | Reinscrever a cada conexão |
| Escrita longa corrompida | Payload maior que MTU-3 | Fragmentar ou `allowLongWrite` |
| App fecha ao pedir BLE no iOS | `NSBluetoothAlwaysUsageDescription` ausente | Adicionar ao Info.plist |
| `discoverServices` vazio | Chamada cedo demais | Aguardar 300 a 500 ms e repetir |

Dicas de diagnóstico:

- Use o app **nRF Connect** como referência: se funciona nele e não no seu app, o problema é de código; se não, é firmware.
- `FlutterBluePlus.setLogLevel(LogLevel.verbose)` mostra as chamadas nativas; no Android use `adb logcat` e o HCI snoop log.
- Não teste BLE em emulador. Trate toda operação GATT com `try/catch` e timeout.

## 10. Checklist

- [ ] Escolhi BLE (e não Bluetooth clássico) para sensores e IoT e sei descrever service, characteristic, descriptor e CCCD.
- [ ] Uso UUIDs de 128 bits para protocolos próprios, compartilhados com o firmware.
- [ ] Declarei `BLUETOOTH_SCAN` e `BLUETOOTH_CONNECT` (Android 12+), as legadas com `maxSdkVersion="30"` e `NSBluetoothAlwaysUsageDescription` no iOS.
- [ ] Peço permissões em runtime conforme a versão do Android e trato `permanentlyDenied`.
- [ ] Verifico `adapterState`, escaneio com `withServices` e paro o scan antes de conectar.
- [ ] Chamo `discoverServices` a cada conexão e reinscrevo notifies ao reconectar.
- [ ] Respeito o MTU (payload = MTU - 3) e não disparo operações GATT em paralelo.
- [ ] Isolei o pacote BLE atrás de um `BleRepository`; cancelo subscriptions e desconecto ao sair da tela.
- [ ] A reconexão automática tem backoff com jitter e watchdog de dados, e o notify é reinscrito a cada conexão.
- [ ] Testo em aparelho real e valido o firmware com o nRF Connect.
