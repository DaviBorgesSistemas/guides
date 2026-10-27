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
- [3. EventChannel](#3-eventchannel)
  - [3.1 Lado Dart](#31-lado-dart)
  - [3.2 Kotlin](#32-kotlin)
- [4. BasicMessageChannel](#4-basicmessagechannel)
- [5. Pigeon](#5-pigeon)
- [6. Threading nas plataformas](#6-threading-nas-plataformas)
- [7. FFI com dart:ffi e ffigen](#7-ffi-com-dartffi-e-ffigen)
  - [7.1 Fundamentos](#71-fundamentos)
  - [7.2 Memória e strings](#72-memória-e-strings)
  - [7.3 Geração de bindings com ffigen e empacotamento](#73-geração-de-bindings-com-ffigen-e-empacotamento)
- [8. Rust com flutter_rust_bridge](#8-rust-com-flutter_rust_bridge)
- [9. JNI e interoperabilidade com Kotlin e Swift](#9-jni-e-interoperabilidade-com-kotlin-e-swift)
- [10. Background e foreground service no Android](#10-background-e-foreground-service-no-android)
- [11. WorkManager e BGTaskScheduler](#11-workmanager-e-bgtaskscheduler)
- [12. Widgets de home Android e iOS](#12-widgets-de-home-android-e-ios)
- [13. Plugins federados](#13-plugins-federados)
- [14. Erros comuns](#14-erros-comuns)
- [15. Projeto TaskFlow – Etapa 10: Platform Channels no app](#15-projeto-taskflow--etapa-10-platform-channels-no-app)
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

## 14. Erros comuns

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

---

## 15. Projeto TaskFlow – Etapa 10: Platform Channels no app

Até a etapa 09 o TaskFlow já conversa em tempo real com o servidor. Agora ele vai conversar com o próprio aparelho: a tela de Ajustes mostrará o modelo do dispositivo e o nível de bateria, lidos por código nativo.

**Objetivo:** ler dados do aparelho que o Dart não alcança sozinho, usando um `MethodChannel` (pergunta e resposta) e um `EventChannel` (fluxo contínuo).
**Resultado:** a página de Ajustes exibe "Aparelho" (consulta única) e "Bateria" (atualizada a cada mudança), com Kotlin no Android e Swift no iOS.

### Passo 1 – A ponte no Dart

Os nomes dos canais e dos métodos precisam ser idênticos nos três lados (Dart, Kotlin e Swift). Por isso concentramos tudo em uma classe.

Arquivo `lib/core/platform/device_channel.dart`:

```dart
import 'package:flutter/services.dart';

import '../result.dart';

/// Ponte Dart <-> código nativo (Kotlin no Android, Swift no iOS).
/// Os nomes dos canais e dos métodos precisam ser idênticos nos 3 lados.
class DeviceChannel {
  const DeviceChannel();

  static const _methods = MethodChannel('taskflow/device');
  static const _battery = EventChannel('taskflow/device/battery');

  Future<Result<String>> deviceModel() => _call('getDeviceModel');

  Future<Result<int>> batteryLevel() => _call('getBatteryLevel');

  /// Stream de níveis (0-100), emitido pelo nativo a cada mudança.
  Stream<int> batteryLevels() => _battery.receiveBroadcastStream().cast<int>();

  Future<Result<T>> _call<T>(String method) async {
    try {
      final value = await _methods.invokeMethod<T>(method);
      return Success(value as T);
    } on PlatformException catch (e) {
      return Failure(e.message ?? e.code);
    } on MissingPluginException {
      return const Failure('Recurso nativo indisponível nesta plataforma');
    }
  }
}
```

Repare que o `Result` criado nas etapas anteriores reaparece: o erro nativo (`PlatformException`) e a ausência de implementação (`MissingPluginException`) viram `Failure`, e a interface nunca lida com exceções de canal.

### Passo 2 – Mostrar os dados em Ajustes

Arquivo `lib/features/settings/presentation/settings_page.dart` (imports e o `ListTile` do modelo, análogo ao da bateria, omitidos para abreviar):

```dart
final deviceChannelProvider = Provider((ref) => const DeviceChannel());

final _modelProvider = FutureProvider<Result<String>>(
  (ref) => ref.watch(deviceChannelProvider).deviceModel(),
);

final _batteryProvider = StreamProvider<int>(
  (ref) => ref.watch(deviceChannelProvider).batteryLevels(),
);

class SettingsPage extends ConsumerWidget {
  const SettingsPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final model = ref.watch(_modelProvider);
    final battery = ref.watch(_batteryProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Ajustes')),
      body: ListView(
        children: [
          ListTile(
            leading: const Icon(Icons.phone_android),
            title: const Text('Aparelho'),
            subtitle: Text(switch (model) {
              AsyncData(value: Success(:final value)) => value,
              AsyncData(value: Failure(:final message)) => message,
              _ => 'Consultando...',
            }),
          ),
          ListTile(
            leading: const Icon(Icons.battery_std),
            title: const Text('Bateria'),
            subtitle: Text(switch (battery) {
              AsyncData(:final value) => '$value%',
              AsyncError() => 'Indisponível',
              _ => 'Consultando...',
            }),
          ),
        ],
      ),
    );
  }
}
```

O modelo vem de um `FutureProvider` (uma pergunta, uma resposta) e a bateria de um `StreamProvider` (o nativo empurra cada mudança). Expor o `DeviceChannel` por um provider também permite trocá-lo por um falso em testes de widget.

### Passo 3 – O lado Android em Kotlin

Arquivo `android/app/src/main/kotlin/br/com/taskflow/taskflow/MainActivity.kt` (package `br.com.taskflow.taskflow`):

```kotlin
// imports omitidos: android.content.*, android.os.BatteryManager, android.os.Build,
// FlutterActivity, FlutterEngine, EventChannel e MethodChannel
class MainActivity : FlutterActivity() {
    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        val messenger = flutterEngine.dartExecutor.binaryMessenger

        // MethodChannel: pergunta e resposta (uma vez).
        MethodChannel(messenger, "taskflow/device").setMethodCallHandler { call, result ->
            when (call.method) {
                "getDeviceModel" -> result.success("${Build.MANUFACTURER} ${Build.MODEL}")
                "getBatteryLevel" -> {
                    val level = batteryLevel()
                    if (level >= 0) result.success(level)
                    else result.error("UNAVAILABLE", "Bateria indisponível", null)
                }
                else -> result.notImplemented()
            }
        }

        // EventChannel: fluxo contínuo (cada mudança de bateria vira um evento).
        EventChannel(messenger, "taskflow/device/battery").setStreamHandler(
            object : EventChannel.StreamHandler {
                private var receiver: BroadcastReceiver? = null

                override fun onListen(arguments: Any?, events: EventChannel.EventSink) {
                    receiver = object : BroadcastReceiver() {
                        override fun onReceive(context: Context, intent: Intent) {
                            events.success(levelFrom(intent))
                        }
                    }
                    registerReceiver(receiver, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
                }

                override fun onCancel(arguments: Any?) {
                    receiver?.let { unregisterReceiver(it) }
                    receiver = null
                }
            }
        )
    }

    private fun batteryLevel(): Int {
        val intent = registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
        return if (intent == null) -1 else levelFrom(intent)
    }

    private fun levelFrom(intent: Intent): Int {
        val level = intent.getIntExtra(BatteryManager.EXTRA_LEVEL, -1)
        val scale = intent.getIntExtra(BatteryManager.EXTRA_SCALE, -1)
        return if (level < 0 || scale <= 0) -1 else level * 100 / scale
    }
}
```

Todo ramo do `when` responde uma vez: sucesso, erro com código `UNAVAILABLE` ou `notImplemented()`. No `EventChannel`, o `BroadcastReceiver` é registrado em `onListen` e removido em `onCancel`, para não vazar quando a tela de Ajustes fechar.

### Passo 4 – O lado iOS em Swift

Arquivo `ios/Runner/AppDelegate.swift` (trecho dentro de `didFinishLaunchingWithOptions`):

```swift
    GeneratedPluginRegistrant.register(with: self)

    if let controller = window?.rootViewController as? FlutterViewController {
      let messenger = controller.binaryMessenger
      UIDevice.current.isBatteryMonitoringEnabled = true

      // MethodChannel: pergunta e resposta (uma vez).
      FlutterMethodChannel(name: "taskflow/device", binaryMessenger: messenger)
        .setMethodCallHandler { call, result in
          switch call.method {
          case "getDeviceModel":
            result("\(UIDevice.current.name) (\(UIDevice.current.model))")
          case "getBatteryLevel":
            let level = UIDevice.current.batteryLevel
            if level < 0 {
              result(FlutterError(code: "UNAVAILABLE", message: "Bateria indisponível", details: nil))
            } else {
              result(Int(level * 100))
            }
          default:
            result(FlutterMethodNotImplemented)
          }
        }

      // EventChannel: fluxo contínuo de níveis de bateria.
      FlutterEventChannel(name: "taskflow/device/battery", binaryMessenger: messenger)
        .setStreamHandler(BatteryStreamHandler())
    }
```

Arquivo `ios/Runner/AppDelegate.swift` (classe nova, ao final do arquivo):

```swift
final class BatteryStreamHandler: NSObject, FlutterStreamHandler {
  private var observer: NSObjectProtocol?

  func onListen(withArguments arguments: Any?, eventSink events: @escaping FlutterEventSink) -> FlutterError? {
    observer = NotificationCenter.default.addObserver(
      forName: UIDevice.batteryLevelDidChangeNotification, object: nil, queue: .main
    ) { _ in events(Int(UIDevice.current.batteryLevel * 100)) }
    return nil
  }

  func onCancel(withArguments arguments: Any?) -> FlutterError? {
    if let observer = observer { NotificationCenter.default.removeObserver(observer) }
    observer = nil
    return nil
  }
}
```

No iOS é preciso ligar `isBatteryMonitoringEnabled`; sem isso `batteryLevel` retorna `-1`, que o código trata como `UNAVAILABLE`.

### Passo 5 – Testar com mock de canal

Arquivo `test/device_channel_test.dart`:

```dart
// imports: services.dart, flutter_test.dart, device_channel.dart e result.dart
void main() {
  final binding = TestWidgetsFlutterBinding.ensureInitialized();
  final messenger = binding.defaultBinaryMessenger;
  const channel = DeviceChannel();
  const methods = MethodChannel('taskflow/device');

  tearDown(() => messenger.setMockMethodCallHandler(methods, null));

  test('MethodChannel: sucesso e erro nativos viram Result', () async {
    messenger.setMockMethodCallHandler(methods, (call) async {
      return switch (call.method) {
        'getDeviceModel' => 'Pixel Teste',
        'getBatteryLevel' => throw PlatformException(
            code: 'UNAVAILABLE',
            message: 'Bateria indisponível',
          ),
        _ => throw MissingPluginException(),
      };
    });

    expect(await channel.deviceModel(), isA<Success<String>>());
    final battery = await channel.batteryLevel();
    expect((battery as Failure).message, 'Bateria indisponível');
  });

  test('EventChannel: eventos nativos chegam como Stream', () async {
    messenger.setMockStreamHandler(
      const EventChannel('taskflow/device/battery'),
      MockStreamHandler.inline(onListen: (_, sink) {
        sink.success(80);
        sink.success(79);
        sink.endOfStream();
      }),
    );

    expect(await channel.batteryLevels().toList(), [80, 79]);
  });
}
```

### Como testar

Rode `flutter analyze` e `flutter test`. Os testes não dependem de Kotlin nem de Swift: o mock substitui o lado nativo e confirma o contrato do Dart (nomes de canal, conversão de erro em `Failure`, eventos como `Stream`).

Para ver o resultado real, execute `flutter run` em um aparelho ou emulador, abra Ajustes e confira modelo e bateria. Se aparecer `MissingPluginException`, faça rebuild completo e confira os nomes dos canais.

Nota de honestidade: esta etapa foi verificada com `flutter analyze` e `flutter test` (mock de canal). O código Kotlin e Swift não foi executado em aparelho nem emulador durante a escrita do livro; valide-o no seu ambiente.

### O que aprendemos

- `MethodChannel` serve para perguntas pontuais (modelo, bateria agora) e `EventChannel` para fluxos contínuos (cada mudança de bateria).
- Nomes de canal e de método precisam coincidir em Dart, Kotlin e Swift; um erro de digitação só aparece em execução.
- Erros nativos viram `PlatformException` e ausência de implementação vira `MissingPluginException`; ambos foram convertidos em `Result` para a interface.
- O `EventChannel` deve liberar recursos em `onCancel` (receiver no Android, observer no iOS).
- Canais são testáveis sem o nativo, com `setMockMethodCallHandler` e `setMockStreamHandler`.

### Próxima etapa

Na etapa 11 vamos usar Bluetooth Low Energy e um sensor para levar o TaskFlow além do aparelho.

---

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
