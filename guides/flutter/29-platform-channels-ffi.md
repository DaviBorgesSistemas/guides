# Platform Channels, FFI e Integração Nativa – Guia de Referência

## Índice

- [1. Visão geral da integração nativa](#1-visão-geral-da-integração-nativa)
  - [1.1 Comparativo das abordagens](#11-comparativo-das-abordagens)
  - [1.2 Como o dado é serializado](#12-como-o-dado-é-serializado)
- [2. MethodChannel](#2-methodchannel)
  - [2.1 Lado Dart](#21-lado-dart)
  - [2.2 Lado Android em Kotlin](#22-lado-android-em-kotlin)
  - [2.3 Lado iOS em Swift](#23-lado-ios-em-swift)
  - [2.4 Retornando erros e métodos não implementados](#24-retornando-erros-e-métodos-não-implementados)
  - [Mini-projeto: Vibração tátil](#mini-projeto-vibração-tátil)
- [3. EventChannel](#3-eventchannel)
  - [3.1 Lado Dart](#31-lado-dart)
  - [3.2 Kotlin](#32-kotlin)
  - [Mini-projeto: Acelerômetro em tempo real](#mini-projeto-acelerômetro-em-tempo-real)
- [4. BasicMessageChannel](#4-basicmessagechannel)
  - [Mini-projeto: Eco de mensagens](#mini-projeto-eco-de-mensagens)
- [5. Pigeon](#5-pigeon)
  - [Mini-projeto: Contrato tipado de relógio](#mini-projeto-contrato-tipado-de-relógio)
- [6. Threading nas plataformas](#6-threading-nas-plataformas)
- [7. FFI com dart:ffi e ffigen](#7-ffi-com-dartffi-e-ffigen)
  - [7.1 Fundamentos](#71-fundamentos)
  - [7.2 Memória e strings](#72-memória-e-strings)
  - [7.3 Geração de bindings com ffigen e empacotamento](#73-geração-de-bindings-com-ffigen-e-empacotamento)
  - [Mini-projeto: Fibonacci em C](#mini-projeto-fibonacci-em-c)
- [8. Rust com flutter_rust_bridge](#8-rust-com-flutter_rust_bridge)
- [9. JNI e interoperabilidade com Kotlin e Swift](#9-jni-e-interoperabilidade-com-kotlin-e-swift)
- [10. Background e foreground service no Android](#10-background-e-foreground-service-no-android)
- [11. WorkManager e BGTaskScheduler](#11-workmanager-e-bgtaskscheduler)
  - [Mini-projeto: Coleta periódica](#mini-projeto-coleta-periódica)
- [12. Widgets de home Android e iOS](#12-widgets-de-home-android-e-ios)
  - [Mini-projeto: Widget de contador](#mini-projeto-widget-de-contador)
- [13. Plugins federados](#13-plugins-federados)
- [14. Projeto: Monitor de dispositivo](#14-projeto-monitor-de-dispositivo)
- [15. Erros comuns](#15-erros-comuns)
- [16. Checklist](#16-checklist)

---

## 1. Visão geral da integração nativa

O Flutter renderiza sua própria UI, mas muitos recursos (bateria, sensores, Keychain, serviços do sistema, bibliotecas C/Rust) só existem no código nativo. Há três caminhos principais.

### 1.1 Comparativo das abordagens

| Abordagem | Quando usar | Custo de chamada | Tipagem | Thread |
|---|---|---|---|---|
| MethodChannel | APIs de plataforma pontuais (request/response) | Médio (serialização + hop de thread) | Dinâmica | Main da plataforma |
| EventChannel | Fluxos contínuos (sensor, localização, estado) | Médio por evento | Dinâmica | Main da plataforma |
| BasicMessageChannel | Mensagens bidirecionais com codec próprio | Médio | Dinâmica | Main da plataforma |
| Pigeon | MethodChannel com contrato tipado e código gerado | Igual ao MethodChannel | Forte | Main (ou task queue) |
| dart:ffi | Bibliotecas C/C++/Rust, processamento pesado, baixa latência | Muito baixo (chamada direta) | Forte via bindings | Isolate que chamou |
| JNI (package jni/jnigen) | Chamar APIs Java/Kotlin direto do Dart | Baixo | Forte via bindings | Isolate que chamou |
| flutter_rust_bridge | Lógica em Rust com tipos ricos (structs, enums, streams) | Baixo | Forte, gerada | Pool de threads Rust |

Regra prática: use canais para falar com o SDK da plataforma (Android SDK, UIKit), e FFI para falar com bibliotecas compiladas (C, C++, Rust).

### 1.2 Como o dado é serializado

O `StandardMessageCodec` aceita um conjunto fixo de tipos e os mapeia entre as linguagens.

| Dart | Kotlin | Swift |
|---|---|---|
| `null` | `null` | `nil` |
| `bool` | `Boolean` | `NSNumber(value: Bool)` |
| `int` | `Int` ou `Long` | `NSNumber(value: Int)` |
| `double` | `Double` | `NSNumber(value: Double)` |
| `String` | `String` | `String` |
| `Uint8List` | `ByteArray` | `FlutterStandardTypedData(bytes:)` |
| `List` | `List` | `Array` |
| `Map` | `HashMap` | `Dictionary` |

Classes próprias não atravessam o canal: converta para `Map` (ou use Pigeon).

---

## 2. MethodChannel

Cada canal é identificado por uma string única. Convenção: `dominio.app/feature`.

### 2.1 Lado Dart

```dart
import 'package:flutter/services.dart';

class BatteryService {
  static const _channel = MethodChannel('com.exemplo.app/battery');

  Future<int> getBatteryLevel() async {
    try {
      final level = await _channel.invokeMethod<int>('getBatteryLevel');
      return level ?? -1;
    } on PlatformException catch (e) {
      throw BatteryException(e.code, e.message);
    } on MissingPluginException {
      // Plataforma sem implementação (ex.: web, testes)
      return -1;
    }
  }

  Future<void> setLowPowerHint({required bool enabled}) {
    return _channel.invokeMethod<void>('setLowPowerHint', {'enabled': enabled});
  }
}

class BatteryException implements Exception {
  BatteryException(this.code, this.message);
  final String code;
  final String? message;

  @override
  String toString() => 'BatteryException($code): $message';
}
```

Para listas e mapas, use `invokeListMethod<T>` e `invokeMapMethod<K, V>`: eles já fazem o cast tipado.

### 2.2 Lado Android em Kotlin

Registre o canal em `MainActivity.configureFlutterEngine`.

```kotlin
package com.exemplo.app

import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    private val channelName = "com.exemplo.app/battery"

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)

        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, channelName)
            .setMethodCallHandler { call, result ->
                when (call.method) {
                    "getBatteryLevel" -> {
                        val level = readBattery()
                        if (level >= 0) result.success(level)
                        else result.error("UNAVAILABLE", "Bateria indisponível", null)
                    }
                    "setLowPowerHint" -> {
                        val enabled = call.argument<Boolean>("enabled") ?: false
                        getSharedPreferences("prefs", Context.MODE_PRIVATE)
                            .edit().putBoolean("low_power", enabled).apply()
                        result.success(null)
                    }
                    else -> result.notImplemented()
                }
            }
    }

    private fun readBattery(): Int {
        val manager = getSystemService(Context.BATTERY_SERVICE) as BatteryManager
        return manager.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
    }
}
```

### 2.3 Lado iOS em Swift

Registre no `AppDelegate` (ou, com UIScene, no `SceneDelegate`/`FlutterImplicitEngineDelegate` conforme a versão do template).

```swift
import UIKit
import Flutter

@main
@objc class AppDelegate: FlutterAppDelegate {
  override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
  ) -> Bool {
    GeneratedPluginRegistrant.register(with: self)

    let controller = window?.rootViewController as! FlutterViewController
    let channel = FlutterMethodChannel(
      name: "com.exemplo.app/battery",
      binaryMessenger: controller.binaryMessenger
    )

    channel.setMethodCallHandler { [weak self] call, result in
      switch call.method {
      case "getBatteryLevel":
        self?.receiveBatteryLevel(result: result)
      case "setLowPowerHint":
        let args = call.arguments as? [String: Any]
        let enabled = args?["enabled"] as? Bool ?? false
        UserDefaults.standard.set(enabled, forKey: "low_power")
        result(nil)
      default:
        result(FlutterMethodNotImplemented)
      }
    }

    return super.application(application, didFinishLaunchingWithOptions: launchOptions)
  }

  private func receiveBatteryLevel(result: FlutterResult) {
    let device = UIDevice.current
    device.isBatteryMonitoringEnabled = true
    if device.batteryState == .unknown {
      result(FlutterError(code: "UNAVAILABLE", message: "Bateria indisponível", details: nil))
    } else {
      result(Int(device.batteryLevel * 100))
    }
  }
}
```

### 2.4 Retornando erros e métodos não implementados

| Situação | Android | iOS | Dart recebe |
|---|---|---|---|
| Sucesso | `result.success(v)` | `result(v)` | valor |
| Erro de negócio | `result.error(code, msg, details)` | `result(FlutterError(...))` | `PlatformException` |
| Método desconhecido | `result.notImplemented()` | `result(FlutterMethodNotImplemented)` | `MissingPluginException` |

Chame `result` exatamente uma vez. Chamar duas vezes lança exceção; nunca chamar deixa o `Future` pendente para sempre.

### Mini-projeto: Vibração tátil

Objetivo: um segundo MethodChannel, com argumento e sem retorno, para disparar feedback tátil nativo (complementa o exemplo de bateria).

`lib/haptic.dart`:

```dart
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

class Haptic {
  static const _channel = MethodChannel('com.exemplo.app/haptic');

  static Future<void> vibrate({int ms = 80}) async {
    try {
      await _channel.invokeMethod<void>('vibrate', {'ms': ms});
    } on MissingPluginException {
      // sem implementação nativa (web, testes)
    }
  }
}

class HapticPage extends StatelessWidget {
  const HapticPage({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Center(
          child: FilledButton(
            onPressed: () => Haptic.vibrate(ms: 120),
            child: const Text('Vibrar'),
          ),
        ),
      );
}
```

`android/app/src/main/kotlin/com/exemplo/app/HapticChannel.kt` (declare `<uses-permission android:name="android.permission.VIBRATE" />` no `AndroidManifest.xml`):

```kotlin
package com.exemplo.app

import android.content.Context
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import io.flutter.plugin.common.BinaryMessenger
import io.flutter.plugin.common.MethodChannel

object HapticChannel {
    fun register(messenger: BinaryMessenger, context: Context) {
        MethodChannel(messenger, "com.exemplo.app/haptic").setMethodCallHandler { call, result ->
            if (call.method != "vibrate") return@setMethodCallHandler result.notImplemented()
            val ms = (call.argument<Int>("ms") ?: 80).toLong()
            val vibrator = if (Build.VERSION.SDK_INT >= 31) {
                (context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager).defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                context.getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
            }
            if (Build.VERSION.SDK_INT >= 26) {
                vibrator.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE))
            } else {
                @Suppress("DEPRECATION")
                vibrator.vibrate(ms)
            }
            result.success(null)
        }
    }
}
```

Em `MainActivity.configureFlutterEngine`, adicione `HapticChannel.register(flutterEngine.dartExecutor.binaryMessenger, this)`. No iOS, dentro do `didFinishLaunchingWithOptions` do `AppDelegate`, junto do canal de bateria:

```swift
let haptic = FlutterMethodChannel(
  name: "com.exemplo.app/haptic",
  binaryMessenger: controller.binaryMessenger
)
haptic.setMethodCallHandler { call, result in
  guard call.method == "vibrate" else { return result(FlutterMethodNotImplemented) }
  UIImpactFeedbackGenerator(style: .medium).impactOccurred()
  result(nil)
}
```

Como rodar: `flutter run` em um aparelho físico (emuladores não vibram).

O que observar: o botão vibra; no iOS o argumento `ms` é ignorado (o sistema define a duração do impacto); no `flutter test` o `MissingPluginException` é absorvido.

## 3. EventChannel

Para fluxos contínuos (acelerômetro, estado de rede, progresso). O Dart assina um `Stream`; o nativo empurra eventos por um `EventSink`.

### 3.1 Lado Dart

```dart
import 'package:flutter/services.dart';

class ConnectivityStream {
  static const _events = EventChannel('com.exemplo.app/connectivity');

  Stream<String> get onChanged => _events
      .receiveBroadcastStream({'interval': 1000})
      .map((event) => event as String);
}
```

```dart
// Uso com StreamBuilder
StreamBuilder<String>(
  stream: ConnectivityStream().onChanged,
  builder: (context, snapshot) => Text(snapshot.data ?? 'desconhecido'),
)
```

### 3.2 Kotlin

```kotlin
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.ConnectivityManager
import io.flutter.plugin.common.EventChannel

class ConnectivityStreamHandler(private val context: Context) : EventChannel.StreamHandler {
    private var receiver: BroadcastReceiver? = null

    override fun onListen(arguments: Any?, events: EventChannel.EventSink) {
        receiver = object : BroadcastReceiver() {
            override fun onReceive(ctx: Context, intent: Intent) {
                val cm = ctx.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
                val connected = cm.activeNetwork != null
                events.success(if (connected) "online" else "offline")
            }
        }
        @Suppress("DEPRECATION")
        context.registerReceiver(receiver, IntentFilter(ConnectivityManager.CONNECTIVITY_ACTION))
    }

    override fun onCancel(arguments: Any?) {
        receiver?.let { context.unregisterReceiver(it) }
        receiver = null
    }
}

// Em configureFlutterEngine:
// EventChannel(flutterEngine.dartExecutor.binaryMessenger, "com.exemplo.app/connectivity")
//     .setStreamHandler(ConnectivityStreamHandler(applicationContext))
```

### Mini-projeto: Acelerômetro em tempo real

Objetivo: transmitir leituras do acelerômetro como `Stream` contínuo, liberando o sensor quando a tela deixa de ouvir.

`lib/accelerometer.dart`:

```dart
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

class Accelerometer {
  static const _events = EventChannel('com.exemplo.app/accelerometer');

  static Stream<List<double>> get stream => _events
      .receiveBroadcastStream()
      .map((e) => (e as List).cast<double>());
}

class AccelerometerPage extends StatelessWidget {
  const AccelerometerPage({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Center(
          child: StreamBuilder<List<double>>(
            stream: Accelerometer.stream,
            builder: (context, snap) {
              final v = snap.data;
              if (v == null) return const Text('Aguardando sensor...');
              return Text(
                'x ${v[0].toStringAsFixed(2)}\ny ${v[1].toStringAsFixed(2)}\nz ${v[2].toStringAsFixed(2)}',
                style: Theme.of(context).textTheme.headlineMedium,
              );
            },
          ),
        ),
      );
}
```

`android/app/src/main/kotlin/com/exemplo/app/AccelerometerHandler.kt`:

```kotlin
package com.exemplo.app

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import io.flutter.plugin.common.EventChannel

class AccelerometerHandler(context: Context) : EventChannel.StreamHandler, SensorEventListener {
    private val manager = context.getSystemService(Context.SENSOR_SERVICE) as SensorManager
    private var sink: EventChannel.EventSink? = null

    override fun onListen(arguments: Any?, events: EventChannel.EventSink) {
        sink = events
        val sensor = manager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)
        if (sensor == null) {
            events.error("UNAVAILABLE", "Sem acelerômetro", null)
            return
        }
        manager.registerListener(this, sensor, SensorManager.SENSOR_DELAY_UI)
    }

    override fun onCancel(arguments: Any?) {
        manager.unregisterListener(this)
        sink = null
    }

    override fun onSensorChanged(e: SensorEvent) {
        sink?.success(listOf(e.values[0].toDouble(), e.values[1].toDouble(), e.values[2].toDouble()))
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}
}
```

Registro em `configureFlutterEngine`: `EventChannel(flutterEngine.dartExecutor.binaryMessenger, "com.exemplo.app/accelerometer").setStreamHandler(AccelerometerHandler(applicationContext))`.

`ios/Runner/AccelerometerHandler.swift` (registre com `FlutterEventChannel(name:binaryMessenger:).setStreamHandler(AccelerometerHandler())`):

```swift
import Flutter
import CoreMotion

class AccelerometerHandler: NSObject, FlutterStreamHandler {
  private let motion = CMMotionManager()

  func onListen(withArguments arguments: Any?, eventSink events: @escaping FlutterEventSink) -> FlutterError? {
    guard motion.isAccelerometerAvailable else {
      return FlutterError(code: "UNAVAILABLE", message: "Sem acelerômetro", details: nil)
    }
    motion.accelerometerUpdateInterval = 0.1
    motion.startAccelerometerUpdates(to: .main) { data, _ in
      guard let a = data?.acceleration else { return }
      events([a.x, a.y, a.z])
    }
    return nil
  }

  func onCancel(withArguments arguments: Any?) -> FlutterError? {
    motion.stopAccelerometerUpdates()
    return nil
  }
}
```

Como rodar: `flutter run` em aparelho físico e incline o celular.

O que observar: os valores variam com a inclinação (cerca de 9,8 em um eixo com o aparelho parado no Android); ao sair da tela, `onCancel` é chamado e o sensor para (confira com um `Log.d` no Kotlin). O iOS reporta em unidades de g e o Android em m/s2, então normalize se exibir nas duas plataformas.

## 4. BasicMessageChannel

Troca de mensagens simples, sem noção de "método", com codec configurável: `StringCodec`, `JSONMessageCodec`, `BinaryCodec`, `StandardMessageCodec`.

```dart
const channel = BasicMessageChannel<String>('com.exemplo.app/ping', StringCodec());

Future<void> ping() async {
  final reply = await channel.send('ping');
  debugPrint('Resposta nativa: $reply');
}

void listenFromNative() {
  channel.setMessageHandler((message) async {
    debugPrint('Nativo disse: $message');
    return 'ack';
  });
}
```

Use `BinaryCodec` para blobs grandes (imagens, buffers) evitando a cópia extra do codec padrão.

### Mini-projeto: Eco de mensagens

Objetivo: troca bidirecional com `StringCodec`: o Dart envia texto e o nativo responde; o nativo também inicia mensagens para o Dart.

`lib/echo.dart`:

```dart
import 'package:flutter/services.dart';

class Echo {
  static const _channel = BasicMessageChannel<String>('com.exemplo.app/echo', StringCodec());

  static Future<String?> send(String texto) => _channel.send(texto);

  static void onNative(Future<String> Function(String?) handler) =>
      _channel.setMessageHandler(handler);
}
```

Android (`configureFlutterEngine`):

```kotlin
import io.flutter.plugin.common.BasicMessageChannel
import io.flutter.plugin.common.StringCodec

val echo = BasicMessageChannel(
    flutterEngine.dartExecutor.binaryMessenger, "com.exemplo.app/echo", StringCodec.INSTANCE
)
echo.setMessageHandler { message, reply -> reply.reply("eco: $message") }
// mensagem iniciada pelo nativo, respondida pelo handler Dart:
echo.send("olá do Kotlin") { resposta -> android.util.Log.d("echo", "Dart respondeu: $resposta") }
```

iOS (`AppDelegate`):

```swift
let echo = FlutterBasicMessageChannel(
  name: "com.exemplo.app/echo",
  binaryMessenger: controller.binaryMessenger,
  codec: FlutterStringCodec.sharedInstance()
)
echo.setMessageHandler { message, reply in reply("eco: \(message as? String ?? "")") }
```

Como rodar: chame `Echo.send('oi')` em um botão e registre `Echo.onNative((m) async => 'ack')` no `initState`.

O que observar: `Echo.send` devolve `eco: oi`; o Logcat mostra `Dart respondeu: ack`. Diferente do MethodChannel, não há nome de método nem `notImplemented`: o protocolo da mensagem é inteiramente seu.

---

## 5. Pigeon

O Pigeon gera, a partir de uma definição em Dart, o código dos três lados (Dart, Kotlin, Swift), eliminando strings mágicas e casts manuais.

Arquivo `pigeons/messages.dart`:

```dart
import 'package:pigeon/pigeon.dart';

@ConfigurePigeon(PigeonOptions(
  dartOut: 'lib/src/messages.g.dart',
  kotlinOut: 'android/app/src/main/kotlin/com/exemplo/app/Messages.g.kt',
  kotlinOptions: KotlinOptions(package: 'com.exemplo.app'),
  swiftOut: 'ios/Runner/Messages.g.swift',
))
enum DeviceType { phone, tablet, unknown }

class DeviceInfo {
  DeviceInfo({required this.model, required this.type, this.batteryLevel});
  String model;
  DeviceType type;
  int? batteryLevel;
}

@HostApi()
abstract class DeviceApi {
  DeviceInfo getInfo();

  @async
  String shareText(String text);
}

@FlutterApi()
abstract class DeviceEvents {
  void onBatteryChanged(int level);
}
```

Geração:

```bash
dart run pigeon --input pigeons/messages.dart
```

| Aspecto | MethodChannel manual | Pigeon |
|---|---|---|
| Strings de método | Manuais | Geradas |
| Tipos | `Map` dinâmico | Classes e enums |
| Mudança de contrato | Quebra em runtime | Quebra em compilação |
| Boilerplate | Alto | Zero (gerado) |
| Streams | EventChannel | `EventChannelApi` (versões recentes) |

Commite os arquivos `.g.*` ou gere no CI, mas seja consistente.

### Mini-projeto: Contrato tipado de relógio

Objetivo: o menor ciclo completo do Pigeon (contrato, geração, implementação nativa, chamada tipada), sem nenhuma string de método.

`pigeons/clock.dart`:

```dart
import 'package:pigeon/pigeon.dart';

@ConfigurePigeon(PigeonOptions(
  dartOut: 'lib/clock.g.dart',
  kotlinOut: 'android/app/src/main/kotlin/com/exemplo/app/Clock.g.kt',
  kotlinOptions: KotlinOptions(package: 'com.exemplo.app'),
  swiftOut: 'ios/Runner/Clock.g.swift',
))
class ClockInfo {
  ClockInfo({required this.timezone, required this.utcOffsetMinutes});
  String timezone;
  int utcOffsetMinutes;
}

@HostApi()
abstract class ClockApi {
  ClockInfo now();
}
```

Gere com `dart run pigeon --input pigeons/clock.dart`. Implementação Android (`ClockImpl.kt`) e registro em `configureFlutterEngine` com `ClockApi.setUp(flutterEngine.dartExecutor.binaryMessenger, ClockImpl())`:

```kotlin
package com.exemplo.app

import java.util.TimeZone

class ClockImpl : ClockApi {
    override fun now(): ClockInfo {
        val tz = TimeZone.getDefault()
        return ClockInfo(tz.id, tz.getOffset(System.currentTimeMillis()) / 60000L)
    }
}
```

Implementação iOS (`ClockImpl.swift`) e registro com `ClockApiSetup.setUp(binaryMessenger: controller.binaryMessenger, api: ClockImpl())`:

```swift
import Foundation

class ClockImpl: ClockApi {
  func now() throws -> ClockInfo {
    let tz = TimeZone.current
    return ClockInfo(timezone: tz.identifier, utcOffsetMinutes: Int64(tz.secondsFromGMT() / 60))
  }
}
```

Chamada no Dart:

```dart
import 'clock.g.dart';

Future<String> descreverFuso() async {
  final info = await ClockApi().now(); // todo método do Pigeon no Dart é Future
  final h = info.utcOffsetMinutes ~/ 60;
  return '${info.timezone} (UTC${h >= 0 ? '+' : ''}$h)';
}
```

Como rodar: gere o código, `flutter run` e exiba o resultado em um `Text`.

O que observar: renomeie `now` no contrato e regere; o Kotlin e o Swift deixam de compilar até você ajustar a implementação, ou seja, a quebra acontece em compilação e não em runtime.

---

## 6. Threading nas plataformas

| Plataforma | Thread dos handlers por padrão | Risco |
|---|---|---|
| Android | Main (UI) thread | Trabalho pesado congela a UI da plataforma e atrasa respostas |
| iOS | Main thread | Idem; UIKit exige main thread para UI |
| Dart | Isolate onde o canal foi criado | Canais só funcionam em isolates com binding configurado |

Regras:

- Handlers que fazem I/O, rede ou CPU pesada devem despachar para outra thread e responder depois com `result`.
- Chamadas do nativo para o Dart (`invokeMethod`, `events.success`) devem ocorrer na main thread da plataforma.
- Os pontos de `result` podem ser chamados de qualquer thread em iOS? Não: padronize em chamar sempre na main.

Isolates em background (Flutter 3.7+): com `BackgroundIsolateBinaryMessenger.ensureInitialized(token)` é possível usar plugins dentro de um isolate criado manualmente.

Task queues (Android/iOS) permitem executar handlers em uma fila em background sem escrever o despacho manual; o Pigeon expõe isso com `@TaskQueue(type: TaskQueueType.serialBackgroundThread)`.

---

## 7. FFI com dart:ffi e ffigen

### 7.1 Fundamentos

O `dart:ffi` chama funções C diretamente, sem serialização, sem hop de thread. Ideal para bibliotecas existentes (SQLite, OpenSSL, codecs) e computação intensiva.

Código C de exemplo (`native/mathlib.c`):

```c
#include <stdint.h>
#include <stdlib.h>
#include <string.h>

int32_t soma(int32_t a, int32_t b) { return a + b; }

char* saudacao(const char* nome) {
    size_t n = strlen(nome) + 8;
    char* out = (char*)malloc(n);
    snprintf(out, n, "Ola, %s!", nome);
    return out;
}

void liberar(char* p) { free(p); }
```

Binding manual:

```dart
import 'dart:ffi';
import 'dart:io';

import 'package:ffi/ffi.dart';

typedef _SomaC = Int32 Function(Int32, Int32);
typedef _SomaDart = int Function(int, int);

typedef _SaudacaoC = Pointer<Utf8> Function(Pointer<Utf8>);
typedef _SaudacaoDart = Pointer<Utf8> Function(Pointer<Utf8>);

typedef _LiberarC = Void Function(Pointer<Utf8>);
typedef _LiberarDart = void Function(Pointer<Utf8>);

DynamicLibrary _open() {
  if (Platform.isAndroid) return DynamicLibrary.open('libmathlib.so');
  if (Platform.isIOS || Platform.isMacOS) return DynamicLibrary.process();
  if (Platform.isWindows) return DynamicLibrary.open('mathlib.dll');
  return DynamicLibrary.open('libmathlib.so');
}

final _lib = _open();
final soma = _lib.lookupFunction<_SomaC, _SomaDart>('soma');
final _saudacao = _lib.lookupFunction<_SaudacaoC, _SaudacaoDart>('saudacao');
final _liberar = _lib.lookupFunction<_LiberarC, _LiberarDart>('liberar');

String saudacao(String nome) {
  final nomePtr = nome.toNativeUtf8();
  final resultado = _saudacao(nomePtr);
  try {
    return resultado.toDartString();
  } finally {
    calloc.free(nomePtr);
    _liberar(resultado); // quem alocou em C deve liberar em C
  }
}
```

Mapa de tipos:

| C | Dart FFI (assinatura nativa) | Dart |
|---|---|---|
| `int8_t` a `int64_t` | `Int8` a `Int64` | `int` |
| `uint8_t` a `uint64_t` | `Uint8` a `Uint64` | `int` |
| `float` | `Float` | `double` |
| `double` | `Double` | `double` |
| `bool` | `Bool` | `bool` |
| `void*` | `Pointer<Void>` | `Pointer` |
| `char*` | `Pointer<Utf8>` | via `toDartString()` |
| `struct` | `Struct` (subclasse) | classe com campos `@Int32()` etc. |

### 7.2 Memória e strings

Para memória que a C libera depois, use `NativeFinalizer` com o endereço da função `free`.

Callbacks do C para o Dart: `NativeCallable.listener` (assíncrono, qualquer thread) ou `NativeCallable.isolateLocal` (síncrono, mesma thread).

### 7.3 Geração de bindings com ffigen e empacotamento

Escrever bindings manualmente não escala. O `ffigen` lê o header `.h` e gera o Dart.

### Mini-projeto: Fibonacci em C

Objetivo: empacotar C no Android com CMake e comparar a execução nativa com Dart puro, rodando fora da UI com `Isolate.run`.

`native/fib.c`:

```c
#include <stdint.h>

__attribute__((visibility("default"))) __attribute__((used))
int64_t fib(int32_t n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }
```

`native/CMakeLists.txt`:

```cmake
cmake_minimum_required(VERSION 3.10)
project(fib)
add_library(fib SHARED fib.c)
```

Em `android/app/build.gradle.kts`, dentro de `android { }`:

```kotlin
externalNativeBuild {
    cmake { path = file("../../native/CMakeLists.txt") }
}
```

`lib/fib_ffi.dart`:

```dart
import 'dart:ffi';
import 'dart:isolate';

import 'package:flutter/foundation.dart';

typedef _FibC = Int64 Function(Int32);
typedef _FibDart = int Function(int);

int fibNativo(int n) {
  final f = DynamicLibrary.open('libfib.so').lookupFunction<_FibC, _FibDart>('fib');
  return f(n);
}

int fibDart(int n) => n < 2 ? n : fibDart(n - 1) + fibDart(n - 2);

Future<int> fibNativoIsolate(int n) => Isolate.run(() => fibNativo(n));

Future<void> comparar() async {
  final a = Stopwatch()..start();
  final r1 = fibDart(40);
  a.stop();
  final b = Stopwatch()..start();
  final r2 = await fibNativoIsolate(40);
  b.stop();
  debugPrint('Dart: $r1 em ${a.elapsedMilliseconds} ms | C: $r2 em ${b.elapsedMilliseconds} ms');
}
```

Como rodar: chame `comparar()` de um botão e rode com `flutter run --release` em um aparelho Android (o modo debug distorce o tempo do Dart).

O que observar: o C costuma ser de 2 a 10 vezes mais rápido; a UI continua fluida porque o cálculo está em outro isolate. A biblioteca é aberta dentro do isolate, pois cada isolate tem seu próprio estado.

## 8. Rust com flutter_rust_bridge

O `flutter_rust_bridge` (FRB) gera a cola entre Dart e Rust: structs, enums, `Result`, `Stream` e async sem escrever FFI manual. Bom para criptografia, parsing, processamento de imagem/áudio e regras de domínio compartilhadas entre apps.

Código Rust (`rust/src/api/simple.rs`):

```rust
use flutter_rust_bridge::frb;

pub struct Usuario {
    pub id: u32,
    pub nome: String,
}

#[frb(sync)]
pub fn versao() -> String {
    env!("CARGO_PKG_VERSION").to_string()
}

pub fn buscar_usuarios(prefixo: String) -> Result<Vec<Usuario>, String> {
    if prefixo.is_empty() {
        return Err("prefixo vazio".into());
    }
    Ok(vec![Usuario { id: 1, nome: format!("{prefixo}-ana") }])
}

pub async fn baixar(url: String) -> anyhow::Result<Vec<u8>> {
    // operação assíncrona em Rust (tokio gerenciado pelo FRB)
    Ok(url.into_bytes())
}

pub fn contagem(sink: crate::frb_generated::StreamSink<u32>) -> anyhow::Result<()> {
    for i in 0..5 {
        sink.add(i).map_err(|e| anyhow::anyhow!("{e:?}"))?;
    }
    Ok(())
}
```

| Critério | FFI manual com C | flutter_rust_bridge |
|---|---|---|
| Tipos ricos (String, Vec, struct, enum) | Manual, com ponteiros | Automático |
| Segurança de memória | Responsabilidade sua | Garantida pelo Rust |
| Async e Stream | Manual (NativeCallable) | Nativo |
| Curva de aprendizado | C e ponteiros | Rust |
| Tamanho do binário | Pequeno | Maior (runtime Rust) |

Compilação cruzada: instale os targets (`rustup target add aarch64-linux-android armv7-linux-androideabi x86_64-linux-android aarch64-apple-ios`). O `cargokit` (incluído no template) integra o Cargo ao Gradle e ao Xcode.

Erros comuns: esquecer `RustLib.init()`; mudar a API Rust sem rodar `generate`; usar `#[frb(sync)]` em função demorada (bloqueia a UI).

---

## 9. JNI e interoperabilidade com Kotlin e Swift

### 9.1 JNI com o pacote jnigen

O `jnigen` gera bindings Dart para classes Java/Kotlin, permitindo chamar a API do Android sem escrever canal algum. Só funciona no Android.

```yaml
dependencies:
  jni: ^0.10.0     # confira a versão atual
dev_dependencies:
  jnigen: ^0.10.0
```

```dart
import 'package:jni/jni.dart';
import 'android_bindings.dart';

String modeloAndroid() {
  return Build.MODEL!.toDartString();
}

void mostrarToast(String texto) {
  final ctx = Jni.androidApplicationContext;
  Toast.makeText(ctx, JString.fromString(texto), Toast.LENGTH_SHORT)!.show();
}
```

Referências JNI são nativas: libere objetos com `.release()` ou use `using((arena) { ... })` do `package:jni`.

### 9.2 Quando usar cada ponte para Kotlin e Swift

| Objetivo | Melhor opção |
|---|---|
| Chamar SDK Android pontual | MethodChannel ou Pigeon (portável com iOS) |
| Muitas APIs Android sem escrever Kotlin | jnigen |
| Chamar APIs Objective-C/Swift | `ffigen` com `objc` (bindings de Objective-C) ou MethodChannel |
| Swift moderno (async, structs) | Expor via `@objc` e usar Pigeon, ou `swift2objc` para gerar a camada Objective-C |
| Código compartilhado Android/iOS | Rust/C via FFI, ou Kotlin Multiplatform expondo canal |

Swift não é chamável direto do Dart: é preciso passar por Objective-C (`@objc`) ou por um canal. Kotlin só é chamável direto via JNI; caso contrário, use canal.

---

## 10. Background e foreground service no Android

O Dart precisa de um `FlutterEngine` para rodar. Em background, há duas estratégias: um isolate dentro do app (com `flutter_background_service`, `flutter_foreground_task`) ou um serviço nativo que ocasionalmente chama o Dart.

### 10.1 Foreground service nativo

Obrigatório para trabalho longo e visível (música, rastreamento, upload contínuo). Exige notificação persistente e, a partir do Android 14, um tipo de serviço declarado.

`TrackingService.kt`:

```kotlin
class TrackingService : Service() {
    override fun onCreate() {
        super.onCreate()
        val channel = NotificationChannel(
            "tracking", "Rastreamento", NotificationManager.IMPORTANCE_LOW
        )
        getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val notification = NotificationCompat.Builder(this, "tracking")
            .setContentTitle("Rastreando")
            .setContentText("Coletando localização")
            .setSmallIcon(R.mipmap.ic_launcher)
            .setOngoing(true)
            .build()

        ServiceCompat.startForeground(
            this, 1, notification,
            ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION
        )
        return START_STICKY
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
```

## 11. WorkManager e BGTaskScheduler

Para tarefas diferidas e garantidas (sincronizar, enviar logs, limpar cache), use as APIs de agendamento do sistema em vez de manter um serviço vivo.

### 11.1 workmanager no Flutter

O pacote `workmanager` envolve o WorkManager (Android) e o BGTaskScheduler (iOS).

```dart
const syncTask = 'sync_task';

@pragma('vm:entry-point')
void callbackDispatcher() {
  Workmanager().executeTask((task, inputData) async {
    switch (task) {
      case syncTask:
        await SyncRepository().syncPending();
        return true; // sucesso
      default:
        return false; // falha: o sistema pode reagendar
    }
  });
}

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Workmanager().initialize(callbackDispatcher);

  await Workmanager().registerPeriodicTask(
    'sync-periodic',
    syncTask,
    frequency: const Duration(hours: 1),
    constraints: Constraints(
      networkType: NetworkType.connected,
      requiresBatteryNotLow: true,
    ),
    existingWorkPolicy: ExistingWorkPolicy.keep,
    backoffPolicy: BackoffPolicy.exponential,
  );
  runApp(const MyApp());
}
```

O callback roda em um isolate novo: não compartilha memória com a UI. Inicialize Firebase, banco e injeção de dependência dentro dele.

### 11.2 Comparativo

| Aspecto | WorkManager (Android) | BGTaskScheduler (iOS) |
|---|---|---|
| Intervalo mínimo periódico | 15 minutos | Decidido pelo sistema (heurística de uso) |
| Garantia de execução | Alta (persiste após reboot) | Baixa (o iOS pode nunca executar) |
| Tempo máximo | ~10 minutos por execução | ~30 s (refresh) a minutos (processing, com carregador) |
| Restrições | Rede, bateria, carregando, ocioso | Rede e energia (processing) |
| Testar | `adb shell cmd jobscheduler run ...` | Xcode: `e -l objc -- (void)[[BGTaskScheduler sharedScheduler] _simulateLaunchForTaskWithIdentifier:@"id"]` |

Quando usar: sincronização oportunista e relatórios. Quando evitar: qualquer coisa que dependa de horário exato (use `AlarmManager` exato no Android e notificações locais agendadas) ou execução contínua (foreground service).

### Mini-projeto: Coleta periódica

Objetivo: uma tarefa em background que grava um carimbo de data/hora, e uma tela que mostra a última execução (prova de que o isolate roda sem a UI).

`pubspec.yaml`: adicione `workmanager` e `shared_preferences`.

`lib/main.dart`:

```dart
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:workmanager/workmanager.dart';

const coletaTask = 'coleta_task';
const _kUltima = 'ultima_coleta';

@pragma('vm:entry-point')
void callbackDispatcher() {
  Workmanager().executeTask((task, inputData) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kUltima, DateTime.now().toIso8601String());
    return true;
  });
}

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Workmanager().initialize(callbackDispatcher);
  await Workmanager().registerPeriodicTask(
    'coleta-periodic',
    coletaTask,
    frequency: const Duration(minutes: 15), // mínimo do Android
    existingWorkPolicy: ExistingWorkPolicy.keep,
  );
  runApp(const MaterialApp(home: ColetaPage()));
}

class ColetaPage extends StatefulWidget {
  const ColetaPage({super.key});
  @override
  State<ColetaPage> createState() => _ColetaPageState();
}

class _ColetaPageState extends State<ColetaPage> {
  String _ultima = 'nunca';

  Future<void> _ler() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.reload(); // o valor foi gravado por outro isolate
    setState(() => _ultima = prefs.getString(_kUltima) ?? 'nunca');
  }

  @override
  void initState() {
    super.initState();
    _ler();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Center(child: Text('Última coleta: $_ultima')),
        floatingActionButton: FloatingActionButton(
          onPressed: _ler,
          child: const Icon(Icons.refresh),
        ),
      );
}
```

Como rodar: `flutter run` no Android, feche o app e aguarde. Para forçar a execução: `adb shell cmd jobscheduler run -f <applicationId> <jobId>` (o `jobId` aparece em `adb shell dumpsys jobscheduler`). No iOS, registre o identificador em `Info.plist` (`BGTaskSchedulerPermittedIdentifiers`) conforme o README do pacote e teste pelo comando do Xcode da tabela acima.

O que observar: após reabrir o app e tocar no botão de refresh, o carimbo é mais recente que a abertura anterior; sem `reload()`, a UI mostraria o valor em cache.

---

## 12. Widgets de home Android e iOS

Widgets de home não são Flutter: são UI nativa (Android App Widget, iOS WidgetKit). O app Flutter apenas grava dados compartilhados e pede a atualização. O pacote `home_widget` faz essa ponte.

### 12.1 Lado Dart

```dart
import 'package:home_widget/home_widget.dart';

const appGroupId = 'group.com.exemplo.app'; // iOS App Group

Future<void> initWidgets() async {
  await HomeWidget.setAppGroupId(appGroupId);
}

Future<void> atualizarWidget(String titulo, int contador) async {
  await HomeWidget.saveWidgetData<String>('titulo', titulo);
  await HomeWidget.saveWidgetData<int>('contador', contador);
  await HomeWidget.updateWidget(
    androidName: 'MeuWidgetProvider',
    iOSName: 'MeuWidget',
  );
}
```

### 12.2 Android (Kotlin e XML)

`MeuWidgetProvider.kt`:

```kotlin
import android.appwidget.AppWidgetManager
import android.content.Context
import android.widget.RemoteViews
import es.antonborri.home_widget.HomeWidgetProvider
import android.content.SharedPreferences

class MeuWidgetProvider : HomeWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray,
        widgetData: SharedPreferences
    ) {
        appWidgetIds.forEach { id ->
            val views = RemoteViews(context.packageName, R.layout.meu_widget).apply {
                setTextViewText(R.id.titulo, widgetData.getString("titulo", "Sem dados"))
                setTextViewText(R.id.contador, widgetData.getInt("contador", 0).toString())
            }
            appWidgetManager.updateAppWidget(id, views)
        }
    }
}
```

### Mini-projeto: Widget de contador

Objetivo: widget de home Android que exibe um contador incrementado pelo app Flutter, completando o provider da seção 12.2 com layout, metadados e manifest.

`lib/main.dart`:

```dart
import 'package:flutter/material.dart';
import 'package:home_widget/home_widget.dart';

void main() => runApp(const MaterialApp(home: ContadorPage()));

class ContadorPage extends StatefulWidget {
  const ContadorPage({super.key});
  @override
  State<ContadorPage> createState() => _ContadorPageState();
}

class _ContadorPageState extends State<ContadorPage> {
  int _n = 0;

  Future<void> _incrementar() async {
    setState(() => _n++);
    await HomeWidget.saveWidgetData<String>('titulo', 'Cliques');
    await HomeWidget.saveWidgetData<int>('contador', _n);
    await HomeWidget.updateWidget(androidName: 'MeuWidgetProvider');
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Center(child: Text('$_n', style: Theme.of(context).textTheme.displayLarge)),
        floatingActionButton: FloatingActionButton(onPressed: _incrementar, child: const Icon(Icons.add)),
      );
}
```

`android/app/src/main/res/layout/meu_widget.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical"
    android:gravity="center"
    android:background="#FF1E1E2E">
    <TextView android:id="@+id/titulo" android:layout_width="wrap_content"
        android:layout_height="wrap_content" android:textColor="#FFFFFFFF" />
    <TextView android:id="@+id/contador" android:layout_width="wrap_content"
        android:layout_height="wrap_content" android:textSize="32sp" android:textColor="#FFFFFFFF" />
</LinearLayout>
```

`android/app/src/main/res/xml/meu_widget_info.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="110dp"
    android:minHeight="110dp"
    android:updatePeriodMillis="0"
    android:initialLayout="@layout/meu_widget" />
```

No `AndroidManifest.xml`, dentro de `<application>`:

```xml
<receiver android:name=".MeuWidgetProvider" android:exported="true">
    <intent-filter>
        <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
    </intent-filter>
    <meta-data android:name="android.appwidget.provider"
        android:resource="@xml/meu_widget_info" />
</receiver>
```

Como rodar: `flutter run`, pressione e segure a home do Android, escolha Widgets e arraste "meu_widget"; volte ao app e toque em `+`.

O que observar: o número no widget acompanha o app sem reabrir nada; o app grava em `SharedPreferences` e `updateWidget` apenas dispara o `onUpdate` do provider, que relê os dados. Se o widget mostrar "Sem dados", confira o nome da classe no manifest.

## 13. Plugins federados

Um plugin federado divide a implementação em pacotes independentes por plataforma, permitindo que terceiros adicionem suporte sem alterar o pacote principal.

| Pacote | Papel | Exemplo |
|---|---|---|
| App-facing | API pública que o app importa | `meu_plugin` |
| Platform interface | Classe abstrata + `MethodChannel` padrão | `meu_plugin_platform_interface` |
| Implementação | Uma por plataforma | `meu_plugin_android`, `meu_plugin_ios`, `meu_plugin_web` |

Criação:

```bash
flutter create --template=plugin --platforms=android,ios -a kotlin -i swift meu_plugin
```

Testes: mocke a `PlatformInterface` no pacote principal e use `TestDefaultBinaryMessengerBinding` para testar o canal da implementação.

Para código interno do app (não publicável), prefira plugin local via `path:` no `pubspec.yaml` ou apenas canais no próprio Runner; federar só compensa se houver mais de uma plataforma mantida por times diferentes.

---

## 14. Projeto: Monitor de dispositivo

App Android que combina os três estilos de canal: Pigeon para um retrato tipado do aparelho, EventChannel para o estado da bateria em tempo real e o MethodChannel de vibração do mini-projeto para alertar bateria baixa.

Estrutura:

```text
monitor/
├── pubspec.yaml                 # dev_dependencies: pigeon
├── pigeons/monitor.dart         # contrato Pigeon
├── lib/
│   ├── main.dart                # UI
│   ├── battery_stream.dart      # EventChannel
│   ├── haptic.dart              # classe Haptic do mini-projeto de vibração
│   └── monitor.g.dart           # gerado
└── android/app/src/main/kotlin/com/exemplo/app/
    ├── MainActivity.kt          # registra tudo
    ├── MonitorHost.kt           # implementa MonitorApi e BatteryHandler
    ├── HapticChannel.kt         # do mini-projeto de vibração
    └── Monitor.g.kt             # gerado
```

`pigeons/monitor.dart`:

```dart
import 'package:pigeon/pigeon.dart';

@ConfigurePigeon(PigeonOptions(
  dartOut: 'lib/monitor.g.dart',
  kotlinOut: 'android/app/src/main/kotlin/com/exemplo/app/Monitor.g.kt',
  kotlinOptions: KotlinOptions(package: 'com.exemplo.app'),
))
class DeviceSnapshot {
  DeviceSnapshot({required this.model, required this.osVersion, required this.cpuCores});
  String model;
  String osVersion;
  int cpuCores;
}

@HostApi()
abstract class MonitorApi {
  DeviceSnapshot snapshot();
}
```

Gere com `dart run pigeon --input pigeons/monitor.dart`.

`lib/battery_stream.dart`:

```dart
import 'package:flutter/services.dart';

class BatteryState {
  const BatteryState(this.level, this.charging);
  final int level;
  final bool charging;
}

class BatteryStream {
  static const _events = EventChannel('com.exemplo.app/battery_state');

  static Stream<BatteryState> get stream => _events.receiveBroadcastStream().map((e) {
        final m = Map<String, dynamic>.from(e as Map);
        return BatteryState(m['level'] as int, m['charging'] as bool);
      });
}
```

`lib/main.dart`:

```dart
import 'dart:async';

import 'package:flutter/material.dart';

import 'battery_stream.dart';
import 'haptic.dart';
import 'monitor.g.dart';

void main() => runApp(const MaterialApp(home: MonitorPage()));

class MonitorPage extends StatefulWidget {
  const MonitorPage({super.key});
  @override
  State<MonitorPage> createState() => _MonitorPageState();
}

class _MonitorPageState extends State<MonitorPage> {
  DeviceSnapshot? _info;
  BatteryState? _battery;
  StreamSubscription<BatteryState>? _sub;
  bool _alertado = false;

  @override
  void initState() {
    super.initState();
    MonitorApi().snapshot().then((s) => setState(() => _info = s));
    _sub = BatteryStream.stream.listen(_onBattery);
  }

  void _onBattery(BatteryState b) {
    final baixa = b.level <= 20 && !b.charging;
    if (baixa && !_alertado) Haptic.vibrate(ms: 300); // alerta uma vez por queda
    _alertado = baixa;
    setState(() => _battery = b);
  }

  @override
  void dispose() {
    _sub?.cancel(); // dispara onCancel no Kotlin
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final i = _info;
    final b = _battery;
    return Scaffold(
      appBar: AppBar(title: const Text('Monitor')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          ListTile(title: const Text('Modelo'), subtitle: Text(i?.model ?? '...')),
          ListTile(title: const Text('Android'), subtitle: Text(i?.osVersion ?? '...')),
          ListTile(title: const Text('Núcleos'), subtitle: Text('${i?.cpuCores ?? '...'}')),
          const Divider(),
          if (b != null) ...[
            LinearProgressIndicator(value: b.level / 100),
            const SizedBox(height: 8),
            Text('${b.level}% ${b.charging ? '(carregando)' : ''}'),
          ],
        ],
      ),
    );
  }
}
```

`MonitorHost.kt`:

```kotlin
package com.exemplo.app

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
import android.os.Build
import io.flutter.plugin.common.EventChannel

class MonitorHost : MonitorApi {
    override fun snapshot() = DeviceSnapshot(
        model = "${Build.MANUFACTURER} ${Build.MODEL}",
        osVersion = "${Build.VERSION.RELEASE} (API ${Build.VERSION.SDK_INT})",
        cpuCores = Runtime.getRuntime().availableProcessors().toLong()
    )
}

class BatteryHandler(private val context: Context) : EventChannel.StreamHandler {
    private var receiver: BroadcastReceiver? = null

    private fun toMap(i: Intent): Map<String, Any> {
        val level = i.getIntExtra(BatteryManager.EXTRA_LEVEL, -1)
        val scale = i.getIntExtra(BatteryManager.EXTRA_SCALE, 100)
        val status = i.getIntExtra(BatteryManager.EXTRA_STATUS, -1)
        val charging = status == BatteryManager.BATTERY_STATUS_CHARGING ||
            status == BatteryManager.BATTERY_STATUS_FULL
        return mapOf("level" to level * 100 / scale, "charging" to charging)
    }

    override fun onListen(arguments: Any?, events: EventChannel.EventSink) {
        receiver = object : BroadcastReceiver() {
            override fun onReceive(c: Context, intent: Intent) = events.success(toMap(intent))
        }
        // ACTION_BATTERY_CHANGED é "sticky": o retorno já traz o estado atual
        val sticky = context.registerReceiver(receiver, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
        sticky?.let { events.success(toMap(it)) }
    }

    override fun onCancel(arguments: Any?) {
        receiver?.let { context.unregisterReceiver(it) }
        receiver = null
    }
}
```

`MainActivity.kt`:

```kotlin
package com.exemplo.app

import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.EventChannel

class MainActivity : FlutterActivity() {
    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        val messenger = flutterEngine.dartExecutor.binaryMessenger

        MonitorApi.setUp(messenger, MonitorHost())
        EventChannel(messenger, "com.exemplo.app/battery_state")
            .setStreamHandler(BatteryHandler(applicationContext))
        HapticChannel.register(messenger, this)
    }
}
```

Como rodar: crie o projeto, copie `haptic.dart` e `HapticChannel.kt` do mini-projeto de vibração (com a permissão `VIBRATE`), gere o Pigeon e execute `flutter run` em um aparelho Android. Para simular a bateria: `adb shell dumpsys battery set level 15` e `adb shell dumpsys battery unplug`; volte ao normal com `adb shell dumpsys battery reset`.

O que observar: o retrato do aparelho chega tipado (sem `Map`); o indicador de bateria muda em tempo real e o aparelho vibra uma única vez ao cruzar 20%; ao sair da tela, o receiver é removido em `onCancel`. Para o iOS, o equivalente é implementar `MonitorApi` em Swift (`UIDevice`), um `FlutterStreamHandler` com `UIDevice.batteryLevelDidChangeNotification` e reutilizar o canal de vibração do mini-projeto.

---

## 15. Erros comuns

| Erro | Causa | Correção |
|---|---|---|
| `MissingPluginException` | Hot restart sem rebuild, nome de canal divergente ou plugin não registrado | Rebuild completo; conferir a string do canal nos três lados |
| `PlatformException(error, ...)` genérico | Exceção não tratada no handler nativo | Capturar e devolver `result.error` com código claro |
| Tela congelada ao chamar o nativo | Trabalho pesado na main thread | Despachar para IO/GCD e responder depois |
| `Future` nunca completa | `result` não foi chamado em algum ramo | Garantir uma chamada em todos os caminhos, inclusive no `catch` |
| Crash ao invocar Dart do nativo | Chamada fora da main thread | `runOnUiThread` / `DispatchQueue.main` |
| `ArgumentError` de tipo | `Int` vs `Long`, `Map<Object?, Object?>` | Converter com `Map<String, dynamic>.from(...)` |
| Callback FFI crasha | `NativeCallable.isolateLocal` chamado de outra thread | Usar `.listener` quando a thread de origem não é a do isolate |
| Vazamento de memória FFI | Faltou `free`/`calloc.free` | `Arena`/`using` ou `NativeFinalizer` |
| Biblioteca `.so` não encontrada | ABI ausente (`arm64-v8a`, etc.) | Verificar `abiFilters` e targets compilados |
| `dlsym` falha no iOS release | Símbolo removido pelo linker | `-force_load`, `__attribute__((used))` ou referenciar a função no código |
| Serviço morto em background | Otimização de bateria ou falta de foreground | Foreground service + orientação ao usuário |
| `ForegroundServiceStartNotAllowedException` | Início do serviço a partir do background (Android 12+) | Iniciar enquanto o app está visível ou usar WorkManager expedited |
| Callback do WorkManager sem plugins | `DartPluginRegistrant.ensureInitialized()` ausente ou entry point removido | Anotar com `@pragma('vm:entry-point')` e inicializar o registrante |
| Widget iOS sem dados | App Group diferente entre Runner e extensão | Mesmo `group.` nos dois targets e no `setAppGroupId` |
| Handler duplicado | Canal registrado duas vezes (ex.: dois engines) | Registrar uma única vez por `BinaryMessenger` |

Depuração: `flutter run -v`, Logcat (`adb logcat -s flutter`) e o console do Xcode; no Pigeon, regenere sempre que alterar o contrato.

## 16. Checklist

- [ ] Escolhi a ferramenta certa: canal (SDK da plataforma), FFI (C/Rust) ou JNI (Android).
- [ ] Nomes de canal seguem convenção e coincidem nos três lados, ou uso Pigeon.
- [ ] Todo ramo do handler chama `result` exatamente uma vez.
- [ ] Trabalho pesado sai da main thread; respostas voltam na main.
- [ ] `EventChannel` libera recursos em `onCancel`.
- [ ] Erros nativos viram `PlatformException` com código estável e tratados no Dart.
- [ ] Trato `MissingPluginException` em plataformas sem implementação (web, testes).
- [ ] FFI: toda alocação tem `free`; strings do C são liberadas pela função que alocou.
- [ ] Chamadas FFI longas rodam em `Isolate.run`.
- [ ] Bindings gerados por `ffigen` ou `flutter_rust_bridge`, não escritos à mão em escala.
- [ ] `@pragma('vm:entry-point')` em callbacks de background.
- [ ] Foreground service declara `foregroundServiceType` e permissões (Android 14+).
- [ ] Tarefas periódicas usam WorkManager/BGTaskScheduler e toleram não executar no iOS.
- [ ] Widgets de home compartilham dados via SharedPreferences (Android) e App Group (iOS).
- [ ] Plugin reutilizável possui interface de plataforma e testes com mock do canal.
- [ ] Testado em release (obfuscation, tree shaking e linker podem remover símbolos).
