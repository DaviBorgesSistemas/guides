# Bluetooth Low Energy no Flutter – Guia de Referência

## Índice

- [1. Bluetooth clássico x BLE](#1-bluetooth-clássico-x-ble)
- [2. Conceitos fundamentais do BLE](#2-conceitos-fundamentais-do-ble)
- [3. Permissões e configuração de plataforma](#3-permissões-e-configuração-de-plataforma)
- [4. Pacotes Flutter para BLE](#4-pacotes-flutter-para-ble)
- [5. flutter_blue_plus na prática](#5-flutter_blue_plus-na-prática)
- [6. flutter_reactive_ble](#6-flutter_reactive_ble)
- [7. Projeto: Scanner BLE](#7-projeto-scanner-ble)
- [8. Erros comuns e diagnóstico](#8-erros-comuns-e-diagnóstico)
- [9. Projeto TaskFlow – Etapa 11 (parte 1): scan e permissões BLE](#9-projeto-taskflow--etapa-11-parte-1-scan-e-permissões-ble)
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

### 5.5 Read e write

```dart
final bytes = await characteristic.read();               // List<int>
await characteristic.write(utf8.encode('LED:1'));        // com resposta
await characteristic.write([0x01, 0x02], withoutResponse: true);
```

- Escritas maiores que `MTU - 3` precisam ser divididas (ou use `allowLongWrite: true` com resposta).
- Não dispare várias operações GATT em paralelo na mesma conexão: o Android processa uma por vez. Aguarde cada `await`.
- Escrever em characteristic sem a propriedade gera exceção. Verifique `properties` antes.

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

### 5.7 Reconexão automática

| Estratégia | Como | Vantagem | Desvantagem |
|---|---|---|---|
| `autoConnect: true` | O sistema reconecta quando o device reaparece | Eficiente, funciona em background | Primeira conexão lenta; sem MTU na conexão |
| Reconexão manual | App ouve `connectionState` e chama `connect` com backoff exponencial | Controle total | Mais código |

Após cada reconexão chame `discoverServices` de novo e reinscreva os notifies: a inscrição (CCCD) não sobrevive à desconexão sem bonding. O próximo capítulo traz a versão completa, com máquina de estados, backoff com jitter e watchdog de dados.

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


## 8. Erros comuns e diagnóstico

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

---

## 9. Projeto TaskFlow – Etapa 11 (parte 1): scan e permissões BLE

### Objetivo e resultado

Até a etapa 10 (platform channels) a aba "Sensores" do TaskFlow era só uma tela com o texto "Em breve: sensores BLE". Nesta etapa, dividida em dois capítulos, ela passa a falar com sensores de temperatura e umidade por Bluetooth Low Energy. Esta primeira parte entrega a base: o contrato `BleRepository`, a implementação com `flutter_blue_plus`, um `FakeBleRepository` para testes, as permissões nas duas plataformas, a tela de scan e os providers. O pacote binário que o sensor envia e o dashboard ficam para o capítulo seguinte.

Ao final, a rota `/sensors` mostra a lista de sensores por perto (nome, id e RSSI) e tocar em um deles navega para `/sensors/:id`.

Versões usadas: `flutter_blue_plus: ^1.34.5` (resolvida em 1.34.5 no `pubspec.lock`) e `permission_handler: ^13.0.2` (13.0.2).

### Passo 1: dependências

No `pubspec.yaml`, em `dependencies`, acrescente:

```yaml
# pubspec.yaml
  flutter_blue_plus: ^1.34.5
  permission_handler: ^13.0.2
```

Rode `flutter pub get`. Observação honesta: o `flutter_blue_plus` ficou na série 1.34.x; se você pegar uma versão de outra série, confira o changelog, pois a API pode mudar. No iOS, o `permission_handler` pode exigir ajuste no `Podfile` (macros de permissão em `GCC_PREPROCESSOR_DEFINITIONS`). Esse ajuste não foi verificado neste projeto, porque a validação não rodou em iOS.

### Passo 2: o contrato BleRepository

Seguindo o que fizemos com os outros repositórios do TaskFlow, a UI nunca importa o plugin: ela conversa com uma interface. Crie o arquivo:

```dart
// lib/features/sensors/data/ble_repository.dart
import '../domain/sensor_models.dart';

/// Contrato do BLE para o resto do app. A UI nunca importa o plugin.
abstract interface class BleRepository {
  /// Dispositivos encontrados (lista acumulada) durante o scan.
  Stream<List<BleDevice>> scan({Duration timeout});

  Future<void> connect(String deviceId);

  Future<void> disconnect(String deviceId);

  /// Leituras já decodificadas do sensor conectado.
  Stream<SensorReading> readings(String deviceId);
}
```

`BleDevice` e `SensorReading` vivem em `sensor_models.dart`, que fecharemos no capítulo seguinte (arquivo completo no Apêndice A, em `lib/features/sensors/domain/sensor_models.dart`). Para compilar agora, comece pela classe `BleDevice`:

```dart
// lib/features/sensors/domain/sensor_models.dart (trecho)
/// Aparelho encontrado no scan BLE.
class BleDevice {
  const BleDevice({required this.id, required this.name, required this.rssi});

  final String id; // MAC no Android, UUID no iOS
  final String name;
  final int rssi; // intensidade do sinal (dBm); mais perto de 0 = mais forte
  // ... operator == e hashCode (arquivo completo no Apêndice A)
}
```

### Passo 3: a implementação com flutter_blue_plus

Agora a classe concreta. Ela pede as permissões, escaneia filtrando pelo service UUID do sensor e converte cada resultado do scan em `BleDevice`:

```dart
// lib/features/sensors/data/flutter_blue_plus_ble_repository.dart (trecho)
/// UUIDs do firmware do sensor (exemplo; combine com o seu ESP32).
final sensorService = Guid('0000181a-0000-1000-8000-00805f9b34fb');
final sensorCharacteristic = Guid('00002a6e-0000-1000-8000-00805f9b34fb');

class FlutterBluePlusBleRepository implements BleRepository {
  @override
  Stream<List<BleDevice>> scan({Duration timeout = const Duration(seconds: 8)}) async* {
    await _ensurePermissions();
    await FlutterBluePlus.startScan(
      withServices: [sensorService],
      timeout: timeout,
    );
    yield* FlutterBluePlus.scanResults.map(
      (results) => [
        for (final r in results)
          BleDevice(
            id: r.device.remoteId.str,
            name: r.device.platformName.isEmpty
                ? 'Sensor sem nome'
                : r.device.platformName,
            rssi: r.rssi,
          ),
      ],
    );
  }

  @override
  Future<void> connect(String deviceId) async {
    await FlutterBluePlus.stopScan();
    await BluetoothDevice.fromId(deviceId).connect();
  }

  @override
  Future<void> disconnect(String deviceId) =>
      BluetoothDevice.fromId(deviceId).disconnect();

  Future<void> _ensurePermissions() async {
    final result = await [Permission.bluetoothScan, Permission.bluetoothConnect]
        .request();
    if (result.values.any((s) => s.isDenied || s.isPermanentlyDenied)) {
      throw StateError('Permissão de Bluetooth negada');
    }
  }
  // readings(): veremos no próximo capítulo
}
```

Pontos de atenção, todos vistos nas seções anteriores: o scan usa `withServices` para só listar sensores do TaskFlow; `connect` para o scan antes de conectar; e a negação da permissão vira um erro que a tela exibirá. O método `readings`, que descobre os services e assina o notify, é tema do capítulo seguinte; o arquivo completo está no Apêndice A, em `lib/features/sensors/data/flutter_blue_plus_ble_repository.dart`. Os dois UUIDs são exemplos (Environmental Sensing e Temperature, do Bluetooth SIG): o firmware precisa anunciar exatamente os mesmos.

### Passo 4: permissões no Android e no iOS

No Android, abra `android/app/src/main/AndroidManifest.xml` e declare, dentro de `<manifest>` e antes de `<application>`:

```xml
<!-- android/app/src/main/AndroidManifest.xml -->
<!-- BLE: Android 12+ pede SCAN/CONNECT; até o 11 vale o par antigo + localização -->
<uses-permission android:name="android.permission.BLUETOOTH" android:maxSdkVersion="30" />
<uses-permission android:name="android.permission.BLUETOOTH_ADMIN" android:maxSdkVersion="30" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" android:maxSdkVersion="30" />
<uses-permission android:name="android.permission.BLUETOOTH_SCAN" android:usesPermissionFlags="neverForLocation" />
<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
<uses-feature android:name="android.hardware.bluetooth_le" android:required="true" />
```

As três primeiras têm `maxSdkVersion="30"` porque só valem até o Android 11. No Android 12+ entram `BLUETOOTH_SCAN` (com `neverForLocation`, já que não deduzimos posição pelo scan) e `BLUETOOTH_CONNECT`.

No iOS, em `ios/Runner/Info.plist`, acrescente a justificativa que o sistema mostra ao usuário:

```xml
<!-- ios/Runner/Info.plist -->
<key>NSBluetoothAlwaysUsageDescription</key>
<string>O TaskFlow usa o Bluetooth para ler os sensores de temperatura e umidade.</string>
```

Sem essa chave, o app fecha ao tocar no Bluetooth (veja a seção de erros comuns).

### Passo 5: providers

Os providers ligam o repositório à UI. Observe o `autoDispose`: o scan começa ao abrir a tela e para ao sair.

```dart
// lib/features/sensors/presentation/sensors_providers.dart (trecho)
final bleRepositoryProvider =
    Provider<BleRepository>((ref) => FlutterBluePlusBleRepository());

/// Scan BLE: começa ao abrir a tela e para ao sair (autoDispose).
final scanProvider = StreamProvider.autoDispose<List<BleDevice>>(
  (ref) => ref.watch(bleRepositoryProvider).scan(),
);

// readingsProvider (conexão + leituras): próximo capítulo
```

### Passo 6: a tela de scan e a rota

```dart
// lib/features/sensors/presentation/sensor_scan_page.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import 'sensors_providers.dart';

class SensorScanPage extends ConsumerWidget {
  const SensorScanPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final devices = ref.watch(scanProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Sensores'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            tooltip: 'Buscar sensores',
            onPressed: () => ref.invalidate(scanProvider),
          ),
        ],
      ),
      body: devices.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Erro no scan: $e')),
        data: (list) => list.isEmpty
            ? const Center(child: Text('Nenhum sensor por perto'))
            : ListView(
                children: [
                  for (final d in list)
                    ListTile(
                      leading: const Icon(Icons.bluetooth),
                      title: Text(d.name),
                      subtitle: Text('${d.id}  |  ${d.rssi} dBm'),
                      onTap: () => context.push('/sensors/${d.id}'),
                    ),
                ],
              ),
      ),
    );
  }
}
```

Em `lib/app/router.dart`, a aba de sensores passa a usar `SensorScanPage` (no lugar do antigo `SensorsPage`, que foi removido) e ganha uma rota de detalhe fora do shell, para o dashboard ocupar a tela inteira:

```dart
// lib/app/router.dart (trecho)
            builder: (context, state) => const SensorScanPage(),
// ...
      GoRoute(
        path: '/sensors/:id',
        parentNavigatorKey: _rootKey,
        builder: (context, state) =>
            SensorDashboardPage(deviceId: state.pathParameters['id']!),
      ),
```

Importe `sensor_scan_page.dart` e `sensor_dashboard_page.dart` no topo do arquivo. A segunda página nasce no próximo capítulo; até lá, um `Scaffold` vazio com o mesmo construtor serve de provisório.

### Passo 7: o FakeBleRepository

Para testar sem hardware, implemente a mesma interface com dados previsíveis. Ele fica em `test/`, porque só os testes o usam:

```dart
// test/support/fake_ble_repository.dart (trecho)
/// BLE de mentira: sem hardware, sem permissões, totalmente previsível.
class FakeBleRepository implements BleRepository {
  FakeBleRepository({
    this.devices = const [
      BleDevice(id: 'AA:BB:CC:DD:EE:FF', name: 'Sensor Estufa', rssi: -60),
    ],
    this.readingsToEmit = const [
      SensorReading(sequence: 1, temperatureC: 23.5, humidityPct: 61.2),
    ],
    this.failOnConnect = false,
  });
  // ...
  @override
  Stream<List<BleDevice>> scan({Duration timeout = const Duration(seconds: 8)}) =>
      Stream.value(devices);
```

Ele também guarda um `log` de `connect`/`disconnect` e o conjunto `connected`, usados nos testes do próximo capítulo. Para que todos os testes do app (inclusive `widget_test.dart`) usem o fake, `test/support/fake_backend.dart` ganhou o override `bleRepositoryProvider.overrideWithValue(FakeBleRepository())` na lista de overrides.

### Como testar

1. `flutter analyze` deve terminar sem problemas.
2. `flutter test` deve passar. O teste de scan (em `test/features/sensors/sensors_flow_test.dart`, apresentado no próximo capítulo) usa o fake e confirma que `scanProvider` entrega o "Sensor Estufa".
3. Em aparelho real, abra a aba Sensores, aceite as permissões e confira a lista. No Android 12+ aparece o diálogo de "Dispositivos próximos".

Verificação honesta: `flutter analyze` e `flutter test` foram executados com o `FakeBleRepository`. A implementação com `flutter_blue_plus` e as permissões **não foram testadas com hardware BLE real** (ESP32), nem em iOS.

### O que aprendemos

- A UI depende de `BleRepository`, não do plugin: trocar `flutter_blue_plus` ou testar com fake não toca nas telas.
- As permissões de BLE mudam no Android 12: `BLUETOOTH_SCAN` e `BLUETOOTH_CONNECT` novas, e as antigas limitadas por `maxSdkVersion="30"`.
- No iOS basta a chave `NSBluetoothAlwaysUsageDescription` no `Info.plist` (mais um possível ajuste de Podfile para o `permission_handler`).
- `StreamProvider.autoDispose` amarra o ciclo de vida do scan ao da tela.
- Filtrar o scan por service UUID evita listar aparelhos que não são do TaskFlow.

### Próxima etapa

No próximo capítulo definimos o pacote binário do sensor, o parser com testes e o dashboard, completando a etapa 11.

---

## 10. Checklist

- [ ] Escolhi BLE (e não Bluetooth clássico) para sensores e IoT e sei descrever service, characteristic, descriptor e CCCD.
- [ ] Uso UUIDs de 128 bits para protocolos próprios, compartilhados com o firmware.
- [ ] Declarei `BLUETOOTH_SCAN` e `BLUETOOTH_CONNECT` (Android 12+), as legadas com `maxSdkVersion="30"` e `NSBluetoothAlwaysUsageDescription` no iOS.
- [ ] Peço permissões em runtime conforme a versão do Android e trato `permanentlyDenied`.
- [ ] Verifico `adapterState`, escaneio com `withServices` e paro o scan antes de conectar.
- [ ] Chamo `discoverServices` a cada conexão e reinscrevo notifies ao reconectar.
- [ ] Respeito o MTU (payload = MTU - 3) e não disparo operações GATT em paralelo.
- [ ] Isolei o pacote BLE atrás de um `BleRepository`; cancelo subscriptions e desconecto ao sair da tela.
- [ ] Testo em aparelho real e valido o firmware com o nRF Connect.
