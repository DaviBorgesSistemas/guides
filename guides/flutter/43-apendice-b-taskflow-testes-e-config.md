# Apêndice B – TaskFlow: testes e configuração – Guia de Referência

## Índice

- [1. Configuração do projeto](#1-configuração-do-projeto)
- [2. Plataformas: Android e iOS](#2-plataformas-android-e-ios)
- [3. Testes](#3-testes)

---

Testes, `pubspec.yaml` e arquivos de plataforma do **TaskFlow** na etapa 15. Complementa o Apêndice A (código de `lib/`).

---

## 1. Configuração do projeto

### analysis_options.yaml

```yaml
# This file configures the analyzer, which statically analyzes Dart code to
# check for errors, warnings, and lints.
#
# The issues identified by the analyzer are surfaced in the UI of Dart-enabled
# IDEs (https://dart.dev/tools#ides-and-editors). The analyzer can also be
# invoked from the command line by running `flutter analyze`.

# The following line activates a set of recommended lints for Flutter apps,
# packages, and plugins designed to encourage good coding practices.
include: package:flutter_lints/flutter.yaml

linter:
  # The lint rules applied to this project can be customized in the
  # section below to disable rules from the `package:flutter_lints/flutter.yaml`
  # included above or to enable additional rules. A list of all available lints
  # and their documentation is published at https://dart.dev/lints.
  #
  # Instead of disabling a lint rule for the entire project in the
  # section below, it can also be suppressed for a single line of code
  # or a specific dart file by using the `// ignore: name_of_lint` and
  # `// ignore_for_file: name_of_lint` syntax on the line or in the file
  # producing the lint.
  rules:
    # avoid_print: false  # Uncomment to disable the `avoid_print` rule
    # prefer_single_quotes: true  # Uncomment to enable the `prefer_single_quotes` rule

# Additional information about this file can be found at
# https://dart.dev/guides/language/analysis-options
```

### pubspec.yaml

```yaml
name: taskflow
description: "TaskFlow - app de tarefas do livro de Flutter."
# The following line prevents the package from being accidentally published to
# pub.dev using `flutter pub publish`. This is preferred for private packages.
publish_to: 'none' # Remove this line if you wish to publish to pub.dev

# The following defines the version and build number for your application.
# A version number is three numbers separated by dots, like 1.2.43
# followed by an optional build number separated by a +.
# Both the version and the builder number may be overridden in flutter
# build by specifying --build-name and --build-number, respectively.
# In Android, build-name is used as versionName while build-number used as versionCode.
# Read more about Android versioning at https://developer.android.com/studio/publish/versioning
# In iOS, build-name is used as CFBundleShortVersionString while build-number is used as CFBundleVersion.
# Read more about iOS versioning at
# https://developer.apple.com/library/archive/documentation/General/Reference/InfoPlistKeyReference/Articles/CoreFoundationKeys.html
# In Windows, build-name is used as the major, minor, and patch parts
# of the product and file versions while build-number is used as the build suffix.
version: 1.0.0+1

environment:
  sdk: ^3.9.2

# Dependencies specify other packages that your package needs in order to work.
# To automatically upgrade your package dependencies to the latest versions
# consider running `flutter pub upgrade --major-versions`. Alternatively,
# dependencies can be manually updated by changing the version numbers below to
# the latest version available on pub.dev. To see which dependencies have newer
# versions available, run `flutter pub outdated`.
dependencies:
  flutter:
    sdk: flutter

  # The following adds the Cupertino Icons font to your application.
  # Use with the CupertinoIcons class for iOS style icons.
  cupertino_icons: ^1.0.8
  flutter_riverpod: 3.0.3
  go_router: ^17.2.3
  dio: ^5.11.1
  drift: 2.28.2
  path_provider: ^2.1.5
  sqlite3_flutter_libs: ^0.5.42
  path: ^1.9.1
  connectivity_plus: ^7.3.2
  web_socket_channel: ^3.0.3
  flutter_blue_plus: ^1.34.5
  permission_handler: ^13.0.2
  nfc_manager: ^4.1.1
  nfc_manager_ndef: ^1.1.0
  shared_preferences: ^2.5.5

dev_dependencies:
  flutter_test:
    sdk: flutter

  # The "flutter_lints" package below contains a set of recommended lints to
  # encourage good coding practices. The lint set provided by the package is
  # activated in the `analysis_options.yaml` file located at the root of your
  # package. See that file for information about deactivating specific lint
  # rules and activating additional ones.
  flutter_lints: ^5.0.0
  drift_dev: 2.28.2
  build_runner: ^2.7.1

# For information on the generic Dart part of this file, see the
# following page: https://dart.dev/tools/pub/pubspec

# The following section is specific to Flutter packages.
flutter:

  # The following line ensures that the Material Icons font is
  # included with your application, so that you can use the icons in
  # the material Icons class.
  uses-material-design: true

  # To add assets to your application, add an assets section, like this:
  # assets:
  #   - images/a_dot_burr.jpeg
  #   - images/a_dot_ham.jpeg

  # An image asset can refer to one or more resolution-specific "variants", see
  # https://flutter.dev/to/resolution-aware-images

  # For details regarding adding assets from package dependencies, see
  # https://flutter.dev/to/asset-from-package

  # To add custom fonts to your application, add a fonts section here,
  # in this "flutter" section. Each entry in this list should have a
  # "family" key with the font family name, and a "fonts" key with a
  # list giving the asset and other descriptors for the font. For
  # example:
  # fonts:
  #   - family: Schyler
  #     fonts:
  #       - asset: fonts/Schyler-Regular.ttf
  #       - asset: fonts/Schyler-Italic.ttf
  #         style: italic
  #   - family: Trajan Pro
  #     fonts:
  #       - asset: fonts/TrajanPro.ttf
  #       - asset: fonts/TrajanPro_Bold.ttf
  #         weight: 700
  #
  # For details regarding fonts from package dependencies,
  # see https://flutter.dev/to/font-from-package
```

---

## 2. Plataformas: Android e iOS

### android/app/src/main/AndroidManifest.xml

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <!-- BLE: Android 12+ pede SCAN/CONNECT; até o 11 vale o par antigo + localização -->
    <uses-permission android:name="android.permission.BLUETOOTH" android:maxSdkVersion="30" />
    <uses-permission android:name="android.permission.BLUETOOTH_ADMIN" android:maxSdkVersion="30" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" android:maxSdkVersion="30" />
    <uses-permission android:name="android.permission.BLUETOOTH_SCAN" android:usesPermissionFlags="neverForLocation" />
    <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
    <uses-feature android:name="android.hardware.bluetooth_le" android:required="true" />

    <!-- NFC (required=false: o app também funciona em aparelhos sem NFC) -->
    <uses-permission android:name="android.permission.NFC" />
    <uses-feature android:name="android.hardware.nfc" android:required="false" />

    <application
        android:label="taskflow"
        android:name="${applicationName}"
        android:icon="@mipmap/ic_launcher">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:taskAffinity=""
            android:theme="@style/LaunchTheme"
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|smallestScreenSize|locale|layoutDirection|fontScale|screenLayout|density|uiMode"
            android:hardwareAccelerated="true"
            android:windowSoftInputMode="adjustResize">
            <!-- Specifies an Android theme to apply to this Activity as soon as
                 the Android process has started. This theme is visible to the user
                 while the Flutter UI initializes. After that, this theme continues
                 to determine the Window background behind the Flutter UI. -->
            <meta-data
              android:name="io.flutter.embedding.android.NormalTheme"
              android:resource="@style/NormalTheme"
              />
            <!-- Deep link: taskflow://task/<id> (link comum ou tag NFC lida pelo sistema) -->
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <action android:name="android.nfc.action.NDEF_DISCOVERED" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="taskflow" android:host="task" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.MAIN"/>
                <category android:name="android.intent.category.LAUNCHER"/>
            </intent-filter>
        </activity>
        <!-- Don't delete the meta-data below.
             This is used by the Flutter tool to generate GeneratedPluginRegistrant.java -->
        <meta-data
            android:name="flutterEmbedding"
            android:value="2" />
    </application>
    <!-- Required to query activities that can process text, see:
         https://developer.android.com/training/package-visibility and
         https://developer.android.com/reference/android/content/Intent#ACTION_PROCESS_TEXT.

         In particular, this is used by the Flutter engine in io.flutter.plugin.text.ProcessTextPlugin. -->
    <queries>
        <intent>
            <action android:name="android.intent.action.PROCESS_TEXT"/>
            <data android:mimeType="text/plain"/>
        </intent>
    </queries>
</manifest>
```

### android/app/src/main/kotlin/br/com/taskflow/taskflow/MainActivity.kt

```kotlin
package br.com.taskflow.taskflow

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
import android.os.Build
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.EventChannel
import io.flutter.plugin.common.MethodChannel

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

### ios/Runner/AppDelegate.swift

```swift
import Flutter
import UIKit

@main
@objc class AppDelegate: FlutterAppDelegate {
  override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
  ) -> Bool {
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
    return super.application(application, didFinishLaunchingWithOptions: launchOptions)
  }
}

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

### ios/Runner/Info.plist

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>NFCReaderUsageDescription</key>
	<string>O TaskFlow lê e grava tags NFC para abrir tarefas e parear sensores.</string>
	<key>CFBundleURLTypes</key>
	<array>
		<dict>
			<key>CFBundleURLSchemes</key>
			<array>
				<string>taskflow</string>
			</array>
		</dict>
	</array>
	<key>NSBluetoothAlwaysUsageDescription</key>
	<string>O TaskFlow usa o Bluetooth para ler os sensores de temperatura e umidade.</string>
	<key>CFBundleDevelopmentRegion</key>
	<string>$(DEVELOPMENT_LANGUAGE)</string>
	<key>CFBundleDisplayName</key>
	<string>Taskflow</string>
	<key>CFBundleExecutable</key>
	<string>$(EXECUTABLE_NAME)</string>
	<key>CFBundleIdentifier</key>
	<string>$(PRODUCT_BUNDLE_IDENTIFIER)</string>
	<key>CFBundleInfoDictionaryVersion</key>
	<string>6.0</string>
	<key>CFBundleName</key>
	<string>taskflow</string>
	<key>CFBundlePackageType</key>
	<string>APPL</string>
	<key>CFBundleShortVersionString</key>
	<string>$(FLUTTER_BUILD_NAME)</string>
	<key>CFBundleSignature</key>
	<string>????</string>
	<key>CFBundleVersion</key>
	<string>$(FLUTTER_BUILD_NUMBER)</string>
	<key>LSRequiresIPhoneOS</key>
	<true/>
	<key>UILaunchStoryboardName</key>
	<string>LaunchScreen</string>
	<key>UIMainStoryboardFile</key>
	<string>Main</string>
	<key>UISupportedInterfaceOrientations</key>
	<array>
		<string>UIInterfaceOrientationPortrait</string>
		<string>UIInterfaceOrientationLandscapeLeft</string>
		<string>UIInterfaceOrientationLandscapeRight</string>
	</array>
	<key>UISupportedInterfaceOrientations~ipad</key>
	<array>
		<string>UIInterfaceOrientationPortrait</string>
		<string>UIInterfaceOrientationPortraitUpsideDown</string>
		<string>UIInterfaceOrientationLandscapeLeft</string>
		<string>UIInterfaceOrientationLandscapeRight</string>
	</array>
	<key>CADisableMinimumFrameDurationOnPhone</key>
	<true/>
	<key>UIApplicationSupportsIndirectInputEvents</key>
	<true/>
</dict>
</plist>
```

---

## 3. Testes

### test/app/theme_test.dart

```dart
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:taskflow/app/theme.dart';
import 'package:taskflow/features/tasks/domain/priority.dart';
import 'package:taskflow/features/tasks/domain/task.dart';
import 'package:taskflow/features/tasks/presentation/task_tile.dart';

Widget _tile(Brightness brightness, Priority priority) => MaterialApp(
  theme: buildTheme(brightness),
  home: Scaffold(
    body: TaskTile(
      task: Task(
        id: '1',
        title: 'Estudar',
        priority: priority,
        updatedAt: DateTime(2025),
      ),
      onTap: () {},
      onToggle: (_) {},
      onDelete: () {},
    ),
  ),
);

void main() {
  test('temas claro e escuro registram AppColors', () {
    expect(
      buildTheme(Brightness.light).extension<AppColors>(),
      AppColors.light,
    );
    expect(buildTheme(Brightness.dark).extension<AppColors>(), AppColors.dark);
  });

  testWidgets('TaskTile colore a prioridade conforme o tema', (tester) async {
    await tester.pumpWidget(_tile(Brightness.light, Priority.high));
    var text = tester.widget<Text>(find.text('Prioridade Alta'));
    expect(text.style?.color, AppColors.light.highPriority);

    await tester.pumpWidget(_tile(Brightness.dark, Priority.high));
    await tester.pumpAndSettle(); // termina a animação do tema
    text = tester.widget<Text>(find.text('Prioridade Alta'));
    expect(text.style?.color, AppColors.dark.highPriority);
  });
}
```

### test/device_channel_test.dart

```dart
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:taskflow/core/platform/device_channel.dart';
import 'package:taskflow/core/result.dart';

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
      MockStreamHandler.inline(
        onListen: (_, sink) {
          sink.success(80);
          sink.success(79);
          sink.endOfStream();
        },
      ),
    );

    expect(await channel.batteryLevels().toList(), [80, 79]);
  });
}
```

### test/features/appearance_test.dart

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:taskflow/app/theme.dart';
import 'package:taskflow/features/settings/data/appearance_store.dart';
import 'package:taskflow/features/settings/domain/appearance.dart';
import 'package:taskflow/features/settings/presentation/appearance_providers.dart';

import '../support/fake_backend.dart';

void main() {
  test('PrefsAppearanceStore grava e relê a escolha', () async {
    SharedPreferences.setMockInitialValues({});
    final store = PrefsAppearanceStore(await SharedPreferences.getInstance());
    expect(store.load(), const Appearance());

    await store.save(
      const Appearance(seed: ThemeSeed.teal, mode: ThemeMode.dark),
    );
    expect(
      store.load(),
      const Appearance(seed: ThemeSeed.teal, mode: ThemeMode.dark),
    );
  });

  test('valor desconhecido nas preferências cai no padrão', () async {
    SharedPreferences.setMockInitialValues({'theme_seed': 'rosa'});
    final store = PrefsAppearanceStore(await SharedPreferences.getInstance());
    expect(store.load().seed, ThemeSeed.indigo);
  });

  test('o notifier atualiza o estado e persiste', () {
    final store = MemoryAppearanceStore();
    final c = ProviderContainer(
      overrides: [appearanceStoreProvider.overrideWithValue(store)],
    );
    addTearDown(c.dispose);

    c.read(appearanceProvider.notifier)
      ..setSeed(ThemeSeed.orange)
      ..setMode(ThemeMode.light);

    expect(c.read(appearanceProvider).seed, ThemeSeed.orange);
    expect(store.value.mode, ThemeMode.light);
  });

  test('cada semente gera um esquema de cores diferente', () {
    final primaries = {
      for (final s in ThemeSeed.values)
        buildTheme(Brightness.light, seed: s).colorScheme.primary,
    };
    expect(primaries.length, ThemeSeed.values.length);
  });
}
```

### test/features/nfc/ndef_uri_test.dart

```dart
import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:nfc_manager/ndef_record.dart';
import 'package:taskflow/features/nfc/domain/ndef_uri.dart';
import 'package:taskflow/features/nfc/domain/task_link.dart';

void main() {
  test('payload usa código de prefixo quando existe', () {
    final payload = encodeUriPayload('https://www.taskflow.dev/a');
    expect(payload.first, 0x02); // "https://www."
    expect(decodeUriPayload(payload), 'https://www.taskflow.dev/a');
  });

  test('esquema próprio não tem abreviação (código 0x00)', () {
    final payload = encodeUriPayload('taskflow://task/42');
    expect(payload.first, 0x00);
    expect(decodeUriPayload(payload), 'taskflow://task/42');
  });

  test('mensagem NDEF: record well-known "U" e leitura de volta', () {
    final message = buildUriMessage(taskUri('abc'));
    final record = message.records.single;

    expect(record.typeNameFormat, TypeNameFormat.wellKnown);
    expect(record.type, Uint8List.fromList([0x55]));
    expect(uriFromMessage(message), 'taskflow://task/abc');
  });

  test('readUri ignora records que não são URI', () {
    final text = NdefRecord(
      typeNameFormat: TypeNameFormat.wellKnown,
      type: Uint8List.fromList([0x54]), // "T" = texto
      identifier: Uint8List(0),
      payload: Uint8List.fromList([2, 0x70, 0x74, 0x6f, 0x69]),
    );
    expect(uriFromMessage(NdefMessage(records: [text])), isNull);
  });

  test('taskIdFromUri aceita as duas formas e rejeita o resto', () {
    expect(taskIdFromUri(Uri.parse('taskflow://task/9')), '9');
    expect(taskIdFromUri(Uri.parse('/task/9')), '9');
    expect(taskIdFromUri(Uri.parse('/tasks/9')), isNull);
    expect(taskIdFromUri(Uri.parse('https://x.com/task/9')), isNull);
  });
}
```

### test/features/nfc/pairing_service_test.dart

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:taskflow/core/result.dart';
import 'package:taskflow/features/nfc/data/pairing_service.dart';
import 'package:taskflow/features/nfc/domain/task_link.dart';

import '../../support/fake_ble_repository.dart';
import '../../support/fake_nfc_service.dart';

void main() {
  const mac = 'AA:BB:CC:DD:EE:FF';

  test('taskUri carrega o sensor e parseTaskLink lê de volta', () {
    final uri = taskUri('t1', sensorId: mac);
    expect(uri, 'taskflow://task/t1?sensor=AA%3ABB%3ACC%3ADD%3AEE%3AFF');

    final link = parseTaskLink(Uri.parse(uri))!;
    expect(link.taskId, 't1');
    expect(link.sensorId, mac);
    expect(parseTaskLink(Uri.parse(taskUri('t1')))!.sensorId, isNull);
  });

  test('encostou a tag: lê o sensor e conecta via BLE', () async {
    final ble = FakeBleRepository();
    final nfc = FakeNfcService(tag: taskUri('t1', sensorId: mac));

    final result = await PairingService(nfc, ble).pairFromTag();

    expect((result as Success<TaskLink>).value.taskId, 't1');
    expect(ble.connected, {mac});
  });

  test('tag sem sensor não conecta nada', () async {
    final ble = FakeBleRepository();
    final nfc = FakeNfcService(tag: taskUri('t1'));

    final result = await PairingService(nfc, ble).pairFromTag();

    expect((result as Failure).message, contains('sensor'));
    expect(ble.log, isEmpty);
  });

  test('falha do NFC e falha do BLE viram Failure', () async {
    final noNfc = PairingService(
      FakeNfcService(available: false),
      FakeBleRepository(),
    );
    expect(await noNfc.pairFromTag(), isA<Failure<TaskLink>>());

    final badBle = PairingService(
      FakeNfcService(tag: taskUri('t1', sensorId: mac)),
      FakeBleRepository(failOnConnect: true),
    );
    final result = await badBle.pairFromTag();
    expect((result as Failure).message, contains('fora de alcance'));
  });

  test('writePairing grava tarefa + sensor na tag', () async {
    final nfc = FakeNfcService();
    final service = PairingService(nfc, FakeBleRepository());

    await service.writePairing(taskId: 't9', sensorId: mac);

    expect(parseTaskLink(Uri.parse(nfc.tag!))!.sensorId, mac);
  });
}
```

### test/features/sensors/sensor_packet_test.dart

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:taskflow/core/result.dart';
import 'package:taskflow/features/sensors/data/sensor_packet.dart';
import 'package:taskflow/features/sensors/domain/sensor_models.dart';

void main() {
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
    const reading = SensorReading(
      sequence: 1,
      temperatureC: -5.25,
      humidityPct: 80,
    );
    final parsed = parseSensorPacket(encodeSensorPacket(reading));
    expect((parsed as Success<SensorReading>).value, reading);
  });

  test('rejeita tamanho, cabeçalho e checksum inválidos', () {
    final good = encodeSensorPacket(
      const SensorReading(sequence: 1, temperatureC: 20, humidityPct: 50),
    );

    String? error(List<int> p) => switch (parseSensorPacket(p)) {
      Failure(:final message) => message,
      Success() => null,
    };

    expect(error(good.sublist(0, 5)), contains('Tamanho'));
    expect(error([0x00, ...good.sublist(1)]), 'Cabeçalho inválido');
    expect(
      error([...good.sublist(0, 6), good[6] ^ 0xFF]),
      'Checksum incorreto',
    );
  });
}
```

### test/features/sensors/sensors_flow_test.dart

```dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:taskflow/features/sensors/presentation/sensors_providers.dart';

import '../../support/fake_ble_repository.dart';

void main() {
  test('scan lista os dispositivos do repositório', () async {
    final container = ProviderContainer(
      overrides: [bleRepositoryProvider.overrideWithValue(FakeBleRepository())],
    );
    addTearDown(container.dispose);

    container.listen(scanProvider, (_, _) {}); // autoDispose: mantém vivo
    final devices = await container.read(scanProvider.future);
    expect(devices.single.name, 'Sensor Estufa');
  });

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
}
```

### test/features/tasks/domain_test.dart

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:taskflow/core/result.dart';
import 'package:taskflow/features/tasks/domain/priority.dart';
import 'package:taskflow/features/tasks/domain/task.dart';
import 'package:taskflow/features/tasks/domain/task_extensions.dart';
import 'package:taskflow/features/tasks/domain/task_validator.dart';

void main() {
  final t0 = DateTime(2025, 1, 1);
  Task make(String id, {bool done = false, Priority p = Priority.medium}) =>
      Task(id: id, title: 'T$id', done: done, priority: p, updatedAt: t0);

  test('copyWith preserva o resto e igualdade é por valor', () {
    final a = make('1');
    final b = a.copyWith(done: true);
    expect(b.done, isTrue);
    expect(b.id, a.id);
    expect(a == make('1'), isTrue);
    expect(a.hashCode, make('1').hashCode);
    expect(a == b, isFalse);
  });

  test('extensions: filtros, ordenação e record de estatísticas', () {
    final list = [
      make('1', p: Priority.low),
      make('2', done: true),
      make('3', p: Priority.high),
    ];
    expect(list.pending.length, 2);
    expect(list.sortedByPriority().first.id, '3');
    final (:total, :done, :pending) = list.stats;
    expect((total, done, pending), (3, 1, 2));
  });

  test('isOverdue', () {
    final t = make('1').copyWith(dueDate: DateTime(2024, 12, 31));
    expect(t.isOverdue(t0), isTrue);
    expect(t.copyWith(done: true).isOverdue(t0), isFalse);
  });

  test('validateTitle usa sealed class', () {
    final msg = switch (validateTitle('  ')) {
      Success(:final value) => value,
      Failure(:final message) => message,
    };
    expect(msg, 'Informe um título');
    expect(validateTitle(' Ok '), isA<Success<String>>());
  });
}
```

### test/features/tasks/realtime_test.dart

```dart
import 'dart:async';

import 'package:drift/native.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:taskflow/core/network/dio_client.dart';
import 'package:taskflow/features/tasks/data/fake_backend_adapter.dart';
import 'package:taskflow/features/tasks/data/local/app_database.dart';
import 'package:taskflow/features/tasks/data/realtime_listener.dart';
import 'package:taskflow/features/tasks/data/sync_service.dart';
import 'package:taskflow/features/tasks/data/task_api.dart';
import 'package:taskflow/features/tasks/data/task_event_codec.dart';
import 'package:taskflow/features/tasks/data/websocket_task_events_source.dart';
import 'package:taskflow/features/tasks/domain/task.dart';
import 'package:taskflow/features/tasks/domain/task_event.dart';

import '../../support/fake_connectivity.dart';
import '../../support/fake_events_source.dart';

const _upserted =
    '{"type":"task.upserted","task":{"id":"a","title":"Remota",'
    '"description":"","done":false,"priority":"high","dueDate":null,'
    '"updatedAt":"2025-01-01T10:00:00.000Z"}}';

void main() {
  test('parseTaskEvent entende eventos e ignora lixo', () {
    expect(parseTaskEvent(_upserted), isA<TaskUpserted>());
    expect(
      parseTaskEvent('{"type":"task.deleted","id":"a"}'),
      isA<TaskDeleted>(),
    );
    expect(parseTaskEvent('{"type":"outro"}'), isNull);
    expect(parseTaskEvent('isso não é json'), isNull);
  });

  test('Backoff dobra a espera até o teto e volta ao início no reset', () {
    final b = Backoff(max: const Duration(seconds: 5));
    expect([for (var i = 0; i < 5; i++) b.next().inSeconds], [1, 2, 4, 5, 5]);
    b.reset();
    expect(b.next(), const Duration(seconds: 1));
  });

  test('WebSocketTaskEventsSource reconecta depois de uma queda', () async {
    var connections = 0;
    final source = WebSocketTaskEventsSource(
      Uri.parse('wss://x'),
      backoff: Backoff(base: const Duration(milliseconds: 1)),
      connector: (_) {
        connections++;
        // 1ª conexão cai com erro; a 2ª entrega uma mensagem.
        return connections == 1
            ? Stream<String>.error(Exception('queda'))
            : Stream.value(_upserted);
      },
    );

    final event = await source.events().first;

    expect(event, isA<TaskUpserted>());
    expect(connections, 2);
  });

  group('RealtimeListener', () {
    late AppDatabase db;
    late FakeTaskEventsSource source;

    setUp(() {
      db = AppDatabase(NativeDatabase.memory());
      source = FakeTaskEventsSource();
      final api = TaskApi(
        buildDio(adapter: FakeBackendAdapter(), readToken: () => 'demo-token'),
      );
      RealtimeListener(
        source,
        SyncService(db.tasksDao, api, FakeConnectivity()),
      ).start();
    });
    tearDown(() => db.close());

    Task remote(String title, int minute) => Task(
      id: 'a',
      title: title,
      updatedAt: DateTime.utc(2025, 1, 1, 10, minute),
    );

    test(
      'evento remoto atualiza o banco, respeitando last-write-wins',
      () async {
        source.emit(TaskUpserted(remote('v2', 5)));
        await pumpEventQueue();
        expect((await db.tasksDao.findById('a'))!.title, 'v2');

        source.emit(TaskUpserted(remote('velha', 1))); // mais antiga: ignorada
        await pumpEventQueue();
        expect((await db.tasksDao.findById('a'))!.title, 'v2');

        source.emit(const TaskDeleted('a'));
        await pumpEventQueue();
        expect(await db.tasksDao.findById('a'), isNull);
      },
    );
  });
}
```

### test/features/tasks/select_test.dart

```dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:taskflow/features/tasks/domain/task.dart';
import 'package:taskflow/features/tasks/presentation/tasks_providers.dart';

import '../../support/fake_backend.dart';

void main() {
  test('select só notifica quando o valor selecionado muda', () async {
    final container = containerWithBackend();
    addTearDown(container.dispose);
    container.listen(tasksProvider, (_, _) {});
    await container.read(tasksProvider.future);

    var pendingNotifications = 0;
    container.listen(
      tasksProvider.select((a) => a.value?.where((t) => !t.done).length ?? 0),
      (_, _) => pendingNotifications++,
    );

    final notifier = container.read(tasksProvider.notifier);
    Task make(String id) =>
        Task(id: id, title: id, updatedAt: DateTime.utc(2025));

    await notifier.add(make('1'));
    await pumpEventQueue();
    expect(pendingNotifications, 1); // 0 -> 1 pendente

    // Muda o título (a lista muda), mas o nº de pendentes continua 1.
    await notifier.add(make('1').copyWith(title: 'novo'));
    await pumpEventQueue();
    expect(pendingNotifications, 1);
  });
}
```

### test/features/tasks/sync_service_test.dart

```dart
import 'package:drift/native.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:taskflow/core/network/dio_client.dart';
import 'package:taskflow/core/result.dart';
import 'package:taskflow/features/tasks/data/fake_backend_adapter.dart';
import 'package:taskflow/features/tasks/data/local/app_database.dart';
import 'package:taskflow/features/tasks/data/sync_service.dart';
import 'package:taskflow/features/tasks/data/task_api.dart';
import 'package:taskflow/features/tasks/data/task_mappers.dart';
import 'package:taskflow/features/tasks/domain/conflict.dart';
import 'package:taskflow/features/tasks/domain/task.dart';

import '../../support/fake_connectivity.dart';

void main() {
  late AppDatabase db;
  late FakeBackendAdapter server;
  late FakeConnectivity network;
  late SyncService sync;

  Task task(String id, {String title = 'T', int minute = 0}) => Task(
    id: id,
    title: title,
    updatedAt: DateTime.utc(2025, 1, 1, 10, minute),
  );

  setUp(() {
    db = AppDatabase(NativeDatabase.memory());
    server = FakeBackendAdapter();
    network = FakeConnectivity();
    sync = SyncService(
      db.tasksDao,
      TaskApi(buildDio(adapter: server, readToken: () => 'demo-token')),
      network,
    );
  });
  tearDown(() => db.close());

  test('resolveConflict: vence o updatedAt mais recente', () {
    final older = task('a', title: 'velha');
    final newer = task('a', title: 'nova', minute: 5);
    expect(resolveConflict(older, newer).title, 'nova');
    expect(resolveConflict(newer, older).title, 'nova');
  });

  test('offline: escrita fica na outbox e sobe quando a rede volta', () async {
    network.online = false;
    await db.tasksDao.saveLocal(task('a').toRow());

    expect(await sync.sync(), isA<Failure<void>>());
    expect(await db.tasksDao.pendingOps(), hasLength(1));
    expect(server.stored, isEmpty);

    network.online = true;
    expect(await sync.sync(), isA<Success<void>>());
    expect(await db.tasksDao.pendingOps(), isEmpty);
    expect(server.stored.single.id, 'a');
  });

  test('servidor fora do ar: a operação continua na outbox', () async {
    await db.tasksDao.saveLocal(task('a').toRow());
    server.down = true;
    expect(await sync.sync(), isA<Failure<void>>());
    expect(await db.tasksDao.pendingOps(), hasLength(1));
  });

  test('pull incremental traz só o que mudou depois do último sync', () async {
    server.putRemote(task('r1', minute: 1));
    await sync.sync();
    expect(await db.tasksDao.findById('r1'), isNotNull);

    // Apaga r1 só no banco local: o pull seguinte não deve trazê-lo de volta.
    await db.delete(db.taskRows).go();
    server.putRemote(task('r2', minute: 2));
    await sync.sync();

    expect(await db.tasksDao.findById('r1'), isNull);
    expect(await db.tasksDao.findById('r2'), isNotNull);
  });

  test('conflito: o servidor mais novo vence o local', () async {
    server.putRemote(task('a', title: 'servidor', minute: 9));
    await db.tasksDao.saveLocal(task('a', title: 'local', minute: 1).toRow());

    await sync.sync();

    expect((await db.tasksDao.findById('a'))!.title, 'servidor');
    expect(server.stored.single.title, 'servidor');
  });

  test('conflito: o local mais novo vence e atualiza o servidor', () async {
    server.putRemote(task('a', title: 'servidor', minute: 1));
    await db.tasksDao.saveLocal(task('a', title: 'local', minute: 9).toRow());

    await sync.sync();

    expect((await db.tasksDao.findById('a'))!.title, 'local');
    expect(server.stored.single.title, 'local');
  });

  test('exclusão offline vai para o servidor', () async {
    server.putRemote(task('a'));
    await sync.sync();
    await db.tasksDao.deleteLocal('a');
    await sync.sync();
    expect(server.stored, isEmpty);
    expect(await db.tasksDao.findById('a'), isNull);
  });

  test('ao voltar a rede, sincroniza sozinho', () async {
    network.online = false;
    await db.tasksDao.saveLocal(task('a').toRow());
    sync.start();

    network.setOnline(true);
    await pumpEventQueue();

    expect(server.stored.single.id, 'a');
    sync.dispose();
  });
}
```

### test/features/tasks/task_repository_test.dart

```dart
import 'package:drift/native.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:taskflow/core/network/dio_client.dart';
import 'package:taskflow/features/tasks/data/fake_backend_adapter.dart';
import 'package:taskflow/features/tasks/data/local/app_database.dart';
import 'package:taskflow/features/tasks/data/local_first_task_repository.dart';
import 'package:taskflow/features/tasks/data/sync_service.dart';
import 'package:taskflow/features/tasks/data/task_api.dart';
import 'package:taskflow/features/tasks/data/task_dto.dart';
import 'package:taskflow/features/tasks/domain/priority.dart';
import 'package:taskflow/features/tasks/domain/task.dart';

import '../../support/fake_connectivity.dart';

void main() {
  final task = Task(
    id: 'a',
    title: 'Teste',
    priority: Priority.high,
    updatedAt: DateTime.utc(2025, 5, 1),
  );

  late AppDatabase db;
  late FakeBackendAdapter server;
  late LocalFirstTaskRepository repo;

  setUp(() {
    db = AppDatabase(NativeDatabase.memory());
    server = FakeBackendAdapter();
    final api = TaskApi(
      buildDio(adapter: server, readToken: () => 'demo-token'),
    );
    repo = LocalFirstTaskRepository(
      db.tasksDao,
      SyncService(db.tasksDao, api, FakeConnectivity()),
    );
  });
  tearDown(() => db.close());

  test('DTO faz ida e volta do JSON', () {
    final json = TaskDto.fromDomain(task).toJson();
    expect(TaskDto.fromJson(json).toDomain(), task);
  });

  test('escreve no banco local e o Stream reflete', () async {
    final seen = <List<Task>>[];
    final sub = repo.watchAll().listen(seen.add);
    await pumpEventQueue();

    await repo.add(task);
    await repo.update(task.copyWith(done: true));
    await repo.remove('a');
    await pumpEventQueue();
    await sub.cancel();

    expect(seen.first, isEmpty);
    expect(seen.any((l) => l.length == 1 && l.first.done), isTrue);
    expect(seen.last, isEmpty);
  });

  test('escrita é enviada ao servidor pelo SyncService', () async {
    await repo.add(task);
    expect(server.stored.single.id, 'a');
  });

  test('refresh traz o servidor para o banco', () async {
    server.putRemote(task);
    await repo.refresh();
    expect(await repo.watchAll().first, [task]);
  });
}
```

### test/features/tasks/tasks_notifier_test.dart

```dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:taskflow/features/tasks/domain/task.dart';
import 'package:taskflow/features/tasks/presentation/tasks_providers.dart';

import '../../support/fake_backend.dart';

void main() {
  late ProviderContainer container;
  Task make(String id) =>
      Task(id: id, title: 'T$id', updatedAt: DateTime(2025));

  setUp(() async {
    container = containerWithBackend();
    addTearDown(container.dispose);
    // Mantém o provider vivo e espera o primeiro valor do Stream.
    container.listen(tasksProvider, (_, _) {});
    await container.read(tasksProvider.future);
  });

  List<Task> current() => container.read(tasksProvider).value!;

  test('add, toggle e remove chegam pelo Stream do banco', () async {
    final notifier = container.read(tasksProvider.notifier);
    await notifier.add(make('1'));
    await notifier.add(make('2'));
    await notifier.toggle('1', true);
    await pumpEventQueue();
    expect(current().firstWhere((t) => t.id == '1').done, isTrue);

    await notifier.remove('2');
    await pumpEventQueue();
    expect(current().map((t) => t.id), ['1']);
  });

  test('filtros derivam da lista', () async {
    final notifier = container.read(tasksProvider.notifier);
    await notifier.add(make('1'));
    await notifier.add(make('2'));
    await notifier.toggle('1', true);
    await pumpEventQueue();

    List<Task> visible() => container.read(filteredTasksProvider).value!;
    expect(visible().length, 2);

    container.read(taskFilterProvider.notifier).select(TaskFilter.pending);
    expect(visible().map((t) => t.id), ['2']);

    container.read(taskFilterProvider.notifier).select(TaskFilter.completed);
    expect(visible().map((t) => t.id), ['1']);
  });
}
```

### test/nfc_flow_test.dart

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:taskflow/app/app.dart';
import 'package:taskflow/app/router.dart';
import 'package:taskflow/features/tasks/data/fake_backend_adapter.dart';

import 'support/fake_backend.dart';
import 'support/fake_nfc_service.dart';

void main() {
  Future<ProviderContainer> pumpApp(
    WidgetTester tester,
    FakeNfcService nfc,
  ) async {
    final seed = demoSeed();
    final overrides = testOverrides(seed: seed, nfc: nfc);
    await tester.pumpWidget(
      ProviderScope(overrides: overrides, child: const TaskFlowApp()),
    );
    await tester.pumpAndSettle();
    return ProviderScope.containerOf(
      tester.element(find.byType(Scaffold).first),
    );
  }

  testWidgets('deep link taskflow://task/<id> abre o detalhe da tarefa', (
    tester,
  ) async {
    final container = await pumpApp(tester, FakeNfcService());

    container.read(routerProvider).go('taskflow://task/seed-1');
    await tester.pumpAndSettle();

    expect(find.text('Estudar Dart'), findsWidgets);
    expect(find.text('Sem descrição'), findsOneWidget);

    await tester.pumpWidget(const SizedBox());
    await tester.pump(Duration.zero);
  });

  testWidgets('encostar a tag na lista abre a tarefa', (tester) async {
    await pumpApp(tester, FakeNfcService(tag: 'taskflow://task/seed-2'));

    await tester.tap(find.byTooltip('Ler tag NFC'));
    await tester.pumpAndSettle();

    expect(find.text('Sem descrição'), findsOneWidget);
    expect(find.text('Montar o TaskFlow'), findsWidgets);

    await tester.pumpWidget(const SizedBox());
    await tester.pump(Duration.zero);
  });

  testWidgets('gravar tag no detalhe usa o NfcService', (tester) async {
    final nfc = FakeNfcService();
    final container = await pumpApp(tester, nfc);
    container.read(routerProvider).go('/tasks/seed-1');
    await tester.pumpAndSettle();

    await tester.tap(find.byTooltip('Gravar na tag NFC'));
    await tester.pumpAndSettle();

    expect(nfc.tag, 'taskflow://task/seed-1');
    expect(find.text('Tag gravada!'), findsOneWidget);

    await tester.pumpWidget(const SizedBox());
    await tester.pump(Duration.zero);
  });
}
```

### test/support/fake_backend.dart

```dart
import 'package:taskflow/features/settings/data/appearance_store.dart';
import 'package:taskflow/features/settings/domain/appearance.dart';
import 'package:taskflow/features/settings/presentation/appearance_providers.dart';
import 'package:drift/native.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_riverpod/misc.dart' show Override;
import 'package:taskflow/core/network/dio_client.dart';
import 'package:taskflow/features/tasks/data/fake_backend_adapter.dart';
import 'package:taskflow/features/tasks/data/local/app_database.dart';
import 'package:taskflow/features/tasks/data/repository_providers.dart';
import 'package:taskflow/features/nfc/presentation/nfc_providers.dart';
import 'package:taskflow/features/sensors/presentation/sensors_providers.dart';
import 'package:taskflow/features/tasks/domain/task.dart';

import 'fake_ble_repository.dart';
import 'fake_connectivity.dart';
import 'fake_events_source.dart';
import 'fake_nfc_service.dart';

/// Overrides de teste: backend fake sem latência, SQLite em memória e rede ok.
List<Override> testOverrides({
  List<Task> seed = const [],
  FakeNfcService? nfc,
  AppearanceStore? appearance,
}) => [
  appearanceStoreProvider.overrideWithValue(
    appearance ?? MemoryAppearanceStore(),
  ),
  dioProvider.overrideWithValue(
    buildDio(
      adapter: FakeBackendAdapter(seed: seed),
      readToken: () => 'demo-token',
    ),
  ),
  databaseProvider.overrideWith((ref) {
    final db = AppDatabase(NativeDatabase.memory());
    ref.onDispose(db.close);
    return db;
  }),
  connectivityProvider.overrideWithValue(FakeConnectivity()),
  bleRepositoryProvider.overrideWithValue(FakeBleRepository()),
  nfcServiceProvider.overrideWithValue(nfc ?? FakeNfcService()),
  taskEventsSourceProvider.overrideWithValue(FakeTaskEventsSource()),
];

ProviderContainer containerWithBackend({List<Task> seed = const []}) =>
    ProviderContainer(overrides: testOverrides(seed: seed));

/// Store em memória: os testes não tocam o disco.
class MemoryAppearanceStore implements AppearanceStore {
  MemoryAppearanceStore([this.value = const Appearance()]);

  Appearance value;

  @override
  Appearance load() => value;

  @override
  Future<void> save(Appearance a) async => value = a;
}
```

### test/support/fake_ble_repository.dart

```dart
import 'dart:async';

import 'package:taskflow/features/sensors/data/ble_repository.dart';
import 'package:taskflow/features/sensors/domain/sensor_models.dart';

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

  final List<BleDevice> devices;
  final List<SensorReading> readingsToEmit;
  final bool failOnConnect;
  final connected = <String>{};
  final log = <String>[];

  @override
  Stream<List<BleDevice>> scan({
    Duration timeout = const Duration(seconds: 8),
  }) => Stream.value(devices);

  @override
  Future<void> connect(String deviceId) async {
    if (failOnConnect) throw StateError('sensor fora de alcance');
    connected.add(deviceId);
    log.add('connect $deviceId');
  }

  @override
  Future<void> disconnect(String deviceId) async {
    connected.remove(deviceId);
    log.add('disconnect $deviceId');
  }

  @override
  Stream<SensorReading> readings(String deviceId) =>
      Stream.fromIterable(readingsToEmit);
}
```

### test/support/fake_connectivity.dart

```dart
import 'dart:async';

import 'package:taskflow/core/connectivity/connectivity_service.dart';

/// Conectividade controlada pelo teste.
class FakeConnectivity implements ConnectivityService {
  FakeConnectivity({this.online = true});

  bool online;
  final _controller = StreamController<bool>.broadcast();

  void setOnline(bool value) {
    online = value;
    _controller.add(value);
  }

  @override
  Future<bool> isOnline() async => online;

  @override
  Stream<bool> get onChanges => _controller.stream;
}
```

### test/support/fake_events_source.dart

```dart
import 'dart:async';

import 'package:taskflow/features/tasks/data/task_events_source.dart';
import 'package:taskflow/features/tasks/domain/task_event.dart';

/// Fonte de eventos controlada pelo teste.
class FakeTaskEventsSource implements TaskEventsSource {
  final _controller = StreamController<TaskEvent>.broadcast();

  void emit(TaskEvent event) => _controller.add(event);

  @override
  Stream<TaskEvent> events() => _controller.stream;
}
```

### test/support/fake_nfc_service.dart

```dart
import 'package:taskflow/core/result.dart';
import 'package:taskflow/features/nfc/data/nfc_service.dart';

/// NFC de mentira: "a tag" é só uma variável.
class FakeNfcService implements NfcService {
  FakeNfcService({this.tag, this.available = true});

  String? tag;
  bool available;

  @override
  Future<bool> isAvailable() async => available;

  @override
  Future<Result<String>> readUri() async {
    if (!available) return const Failure('NFC indisponível ou desligado');
    final uri = tag;
    return uri == null ? const Failure('A tag não tem uma URI') : Success(uri);
  }

  @override
  Future<Result<void>> writeUri(String uri) async {
    if (!available) return const Failure('NFC indisponível ou desligado');
    tag = uri;
    return const Success(null);
  }
}
```

### test/widget_test.dart

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:taskflow/app/app.dart';

import 'support/fake_backend.dart';

void main() {
  testWidgets('cria tarefa, abre o detalhe e navega pelas abas', (
    tester,
  ) async {
    await tester.pumpWidget(
      ProviderScope(overrides: testOverrides(), child: const TaskFlowApp()),
    );
    await tester.pumpAndSettle(); // resolve o build assíncrono
    expect(find.text('Nenhuma tarefa'), findsOneWidget);

    await tester.tap(find.byType(FloatingActionButton));
    await tester.pumpAndSettle();

    // Validação: salvar vazio mostra erro.
    await tester.tap(find.text('Salvar'));
    await tester.pump();
    expect(find.text('Informe um título'), findsOneWidget);

    await tester.enterText(find.byType(TextFormField).first, 'Estudar Flutter');
    await tester.tap(find.text('Salvar'));
    await tester.pumpAndSettle();
    expect(find.text('Estudar Flutter'), findsOneWidget);

    // /tasks/:id
    await tester.tap(find.text('Estudar Flutter'));
    await tester.pumpAndSettle();
    expect(find.text('Sem descrição'), findsOneWidget);
    await tester.pageBack();
    await tester.pumpAndSettle();

    // ShellRoute: troca de aba
    await tester.tap(find.text('Sensores'));
    await tester.pumpAndSettle();
    expect(find.text('Sensor Estufa'), findsOneWidget);

    // Desmonta a árvore para o Drift encerrar seus timers antes do fim.
    await tester.pumpWidget(const SizedBox());
    await tester.pump(Duration.zero);
  });
}
```

