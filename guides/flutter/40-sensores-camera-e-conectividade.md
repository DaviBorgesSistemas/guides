# Sensores, Câmera e Conectividade no Flutter – Guia de Referência

> Hardware além de BLE e NFC: sensores de movimento, GPS, câmera avançada, realidade aumentada, USB Serial, Wi-Fi local e as APIs de sistema (overlay e acessibilidade). Os pacotes citados evoluem rápido: **confira a versão atual no pub.dev e o changelog** antes de copiar qualquer `pubspec.yaml`.

## Índice

- [1. Visão geral e mapa do hardware](#1-visão-geral-e-mapa-do-hardware)
- [2. Permissões e ciclo de vida](#2-permissões-e-ciclo-de-vida)
  - [2.1 Declarando permissões](#21-declarando-permissões)
  - [2.2 Pedindo permissão em runtime](#22-pedindo-permissão-em-runtime)
  - [Mini-projeto: Porteiro de permissões](#mini-projeto-porteiro-de-permissões)
- [3. Sensores de movimento](#3-sensores-de-movimento)
  - [3.1 sensors_plus](#31-sensors_plus)
  - [3.2 Filtros e fusão de sensores](#32-filtros-e-fusão-de-sensores)
  - [Mini-projeto: Nível digital (bolha)](#mini-projeto-nível-digital-bolha)
- [4. Localização e GPS](#4-localização-e-gps)
  - [4.1 geolocator](#41-geolocator)
  - [4.2 Precisão, bateria e segundo plano](#42-precisão-bateria-e-segundo-plano)
  - [Mini-projeto: Gravador de trilha](#mini-projeto-gravador-de-trilha)
- [5. Câmera avançada](#5-câmera-avançada)
  - [5.1 Inicialização e preview](#51-inicialização-e-preview)
  - [5.2 Foco, zoom, exposição e gravação](#52-foco-zoom-exposição-e-gravação)
  - [5.3 ImageStream e processamento de frames](#53-imagestream-e-processamento-de-frames)
  - [5.4 Processando frames em isolate](#54-processando-frames-em-isolate)
  - [Mini-projeto: Luxímetro com zoom por pinça](#mini-projeto-luxímetro-com-zoom-por-pinça)
- [6. Realidade aumentada](#6-realidade-aumentada)
  - [Mini-projeto: Provador de produto em AR (Scene Viewer / Quick Look)](#mini-projeto-provador-de-produto-em-ar-scene-viewer--quick-look)
- [7. USB Serial](#7-usb-serial)
  - [Mini-projeto: Monitor serial de sensor](#mini-projeto-monitor-serial-de-sensor)
- [8. Wi-Fi local e Wi-Fi Direct](#8-wi-fi-local-e-wi-fi-direct)
  - [8.1 Informações de rede](#81-informações-de-rede)
  - [8.2 Descoberta com mDNS](#82-descoberta-com-mdns)
  - [8.3 Sockets UDP e TCP](#83-sockets-udp-e-tcp)
  - [8.4 Wi-Fi Direct e conexão a Access Point](#84-wi-fi-direct-e-conexão-a-access-point)
  - [Mini-projeto: Ping UDP e informações da rede](#mini-projeto-ping-udp-e-informações-da-rede)
- [9. Overlay e Accessibility APIs](#9-overlay-e-accessibility-apis)
  - [Mini-projeto: Cronômetro flutuante](#mini-projeto-cronômetro-flutuante)
- [10. Economia de bateria](#10-economia-de-bateria)
  - [Mini-projeto: Telemetria adaptativa à bateria](#mini-projeto-telemetria-adaptativa-à-bateria)
- [11. Projeto: telemetria e controle de drone ou robô via UDP](#11-projeto-telemetria-e-controle-de-drone-ou-robô-via-udp)
  - [11.1 Arquitetura](#111-arquitetura)
  - [11.2 Protocolo](#112-protocolo)
  - [11.3 Cliente UDP](#113-cliente-udp)
  - [11.4 Controller e UI](#114-controller-e-ui)
- [12. Erros comuns](#12-erros-comuns)
- [13. Checklist](#13-checklist)

---

## 1. Visão geral e mapa do hardware

O Flutter não acessa hardware diretamente: toda capacidade vem de **plugins** que falam com a plataforma via platform channels (veja o capítulo de Platform Channels e FFI) ou de FFI. Para sensores e rede, a regra prática é: use o plugin mantido pela comunidade Flutter (`flutter.dev`/`fluttercommunity.dev`) e só desça para código nativo quando precisar de algo que o plugin não expõe.

| Capacidade | Pacote típico | Android | iOS | Observação |
|---|---|---|---|---|
| Acelerômetro, giroscópio, magnetômetro | `sensors_plus` | sim | sim | Streams a taxa configurável |
| Barômetro | `sensors_plus` | sim (se houver o sensor) | sim (CMAltimeter, via plugin) | Confira suporte na versão atual |
| GPS / localização | `geolocator` | sim | sim | Permissões em dois níveis |
| Câmera | `camera` | sim (CameraX) | sim (AVFoundation) | Stream de frames disponível |
| AR | plugins de ARCore/ARKit ou platform view | ARCore | ARKit | Cobertura irregular entre plugins |
| USB Serial | `usb_serial` | sim | não | iOS não expõe USB genérico |
| Rede local | `network_info_plus`, `multicast_dns`, `dart:io` | sim | sim | iOS exige permissão de rede local |
| Overlay | plugins de `SYSTEM_ALERT_WINDOW` | sim | não | Restrito por política |
| Accessibility API | código nativo (Kotlin) | sim | limitado | Alto risco de rejeição na loja |

```text
+------------------------- Dart (isolate principal) -------------------------+
|  Widgets / Controllers / Streams                                           |
+--------------------------------+-------------------------------------------+
                                 | MethodChannel / EventChannel / FFI
+--------------------------------v-------------------------------------------+
|  Plugin (Kotlin / Swift)                                                   |
+--------------------------------+-------------------------------------------+
                                 |
+--------------------------------v-------------------------------------------+
|  SensorManager | CameraX | LocationManager | UsbManager | WifiManager      |
|  CoreMotion    | AVFoundation | CoreLocation | NWBrowser | ARKit           |
+----------------------------------------------------------------------------+
```

Princípios que valem para todo o capítulo:

- **Hardware é assíncrono e pode faltar.** Todo sensor pode não existir (emulador, aparelho barato). Trate erro e ausência.
- **Streams precisam de `cancel()`.** Um sensor ligado e esquecido drena bateria.
- **Teste em dispositivo real.** Emuladores simulam sensores de forma limitada e não têm USB, mDNS confiável nem AR completo.
- **Isole o hardware atrás de uma interface** (repositório/serviço) para poder testar a lógica com fakes.

---

## 2. Permissões e ciclo de vida

### 2.1 Declarando permissões

Android, em `android/app/src/main/AndroidManifest.xml`:

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.CHANGE_WIFI_MULTICAST_STATE" />

</manifest>
```

`required="false"` mantém o app instalável em aparelhos sem o recurso; você decide em runtime. Marcar `true` filtra o app na Play Store.

iOS, em `ios/Runner/Info.plist` (as strings aparecem para o usuário; escreva o motivo real):

```xml
<key>NSCameraUsageDescription</key>
<string>A câmera é usada para escanear o ambiente e controlar o robô.</string>
<key>NSMicrophoneUsageDescription</key>
<string>O microfone é usado ao gravar vídeos.</string>
<key>NSLocationWhenInUseUsageDescription</key>
<string>Sua posição é usada para registrar a rota da telemetria.</string>
<key>NSMotionUsageDescription</key>
<string>Os sensores de movimento controlam a inclinação do drone.</string>
<key>NSLocalNetworkUsageDescription</key>
<string>O app precisa encontrar o robô na rede local.</string>
<key>NSBonjourServices</key>
<array>
    <string>_robot._udp</string>
</array>
```

Sem `NSLocalNetworkUsageDescription` e `NSBonjourServices`, a descoberta mDNS no iOS 14+ falha silenciosamente.

### 2.2 Pedindo permissão em runtime

Use `permission_handler` (confira a versão atual) ou o fluxo do próprio plugin (o `geolocator` tem `Geolocator.requestPermission()`).

Boas práticas: peça a permissão **no momento do uso**, com uma tela de contexto antes do diálogo do sistema; nunca peça tudo no `main()`.

### Mini-projeto: Porteiro de permissões

**Objetivo:** pedir a câmera no contexto de uso, tratar `denied`/`permanentlyDenied` e reagir ao retorno das Configurações do sistema via ciclo de vida.

```yaml
dependencies:
  permission_handler: ^11.3.0   # confira a versão atual
```

```dart
import 'package:flutter/material.dart';
import 'package:permission_handler/permission_handler.dart';

void main() => runApp(const MaterialApp(home: Gate()));

class Gate extends StatefulWidget {
  const Gate({super.key});
  @override
  State<Gate> createState() => _GateState();
}

class _GateState extends State<Gate> with WidgetsBindingObserver {
  PermissionStatus? _status;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _refresh();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  // Ao voltar das Configurações, reavalia sem pedir de novo.
  @override
  void didChangeAppLifecycleState(AppLifecycleState s) {
    if (s == AppLifecycleState.resumed) _refresh();
  }

  Future<void> _refresh() async {
    final st = await Permission.camera.status;
    if (mounted) setState(() => _status = st);
  }

  Future<void> _request() async {
    final st = await Permission.camera.request();
    if (mounted) setState(() => _status = st);
  }

  @override
  Widget build(BuildContext context) {
    final st = _status;
    final Widget body;
    if (st == null) {
      body = const CircularProgressIndicator();
    } else if (st.isGranted) {
      body = const Text('Câmera liberada: abra o preview aqui.');
    } else if (st.isPermanentlyDenied) {
      body = Column(mainAxisSize: MainAxisSize.min, children: [
        const Text('Permissão negada. Habilite nas Configurações.'),
        FilledButton(onPressed: openAppSettings, child: const Text('Abrir Configurações')),
      ]);
    } else {
      body = Column(mainAxisSize: MainAxisSize.min, children: [
        const Text('Usamos a câmera para escanear o ambiente.'),
        FilledButton(onPressed: _request, child: const Text('Permitir câmera')),
      ]);
    }
    return Scaffold(appBar: AppBar(title: const Text('Porteiro')), body: Center(child: body));
  }
}
```

**Como rodar:** declare `CAMERA` no manifest e `NSCameraUsageDescription` no `Info.plist` (seção 2.1) e rode em um aparelho real: `flutter run`. **O que observar:** negue duas vezes (Android) para chegar a `permanentlyDenied`; abra as Configurações, conceda e volte: a tela muda sozinha porque o `resumed` reavalia o status.

## 3. Sensores de movimento

### 3.1 sensors_plus

```yaml
dependencies:
  sensors_plus: ^6.0.0   # confira a versão atual
```

O pacote expõe streams por tipo de sensor. A partir das versões recentes há funções de topo como `accelerometerEventStream()` (as antigas `accelerometerEvents` foram descontinuadas; confira a documentação da versão instalada).

| Sensor | Unidade | O que mede | Uso típico |
|---|---|---|---|
| `AccelerometerEvent` | m/s² (inclui gravidade) | Aceleração nos eixos x, y, z | Inclinação, detecção de agito |
| `UserAccelerometerEvent` | m/s² (sem gravidade) | Aceleração linear do usuário | Contar passos, impacto |
| `GyroscopeEvent` | rad/s | Velocidade angular | Rotação, estabilização |
| `MagnetometerEvent` | microtesla | Campo magnético | Bússola |

Constantes úteis: `SensorInterval.normalInterval`, `uiInterval`, `gameInterval`, `fastestInterval` (confira os valores na sua versão).

### 3.2 Filtros e fusão de sensores

Sensores brutos são ruidosos. O acelerômetro dá a direção da gravidade (confiável em baixa frequência, instável em movimento); o giroscópio dá a rotação (preciso a curto prazo, mas deriva). Um **filtro complementar** combina os dois com um peso `alpha` (por exemplo 0,98 para o giroscópio): `ângulo = alpha * (ângulo + gyro * dt) + (1 - alpha) * ânguloDoAcelerômetro`, onde o ângulo do acelerômetro vem de `atan2` das componentes da gravidade. O magnetômetro (microtesla) dá o rumo via `atan2(y, x)`, mas sofre interferência e ignora a inclinação: para bússola use `flutter_compass` (confira). O barômetro (hPa) estima altitude **relativa**: a pressão ao nível do mar varia com o clima. Os eixos variam entre Android e iOS e com a orientação da tela: valide os sinais com o aparelho na mão e ajuste. Para suavizar só um sinal, um filtro passa-baixa exponencial basta:

```dart
double lowPass(double prev, double input, {double k = 0.15}) => prev + k * (input - prev);
```

Para orientação absoluta robusta (rotation vector), prefira a fusão do próprio SO via código nativo (`TYPE_ROTATION_VECTOR` no Android, `CMDeviceMotion` no iOS), quando precisar de qualidade de produção.

### Mini-projeto: Nível digital (bolha)

**Objetivo:** mostrar uma bolha que se move conforme a inclinação, combinando `accelerometerEventStream`, filtro passa-baixa e `cancel()` em segundo plano.

```dart
import 'dart:async';
import 'package:flutter/material.dart';
import 'package:sensors_plus/sensors_plus.dart';

void main() => runApp(const MaterialApp(home: Level()));

class Level extends StatefulWidget {
  const Level({super.key});
  @override
  State<Level> createState() => _LevelState();
}

class _LevelState extends State<Level> with WidgetsBindingObserver {
  StreamSubscription<AccelerometerEvent>? _sub;
  double _x = 0, _y = 0;
  String? _erro;

  double _low(double prev, double v) => prev + 0.15 * (v - prev);

  void _start() {
    _sub ??= accelerometerEventStream(samplingPeriod: SensorInterval.uiInterval).listen(
      (e) => setState(() {
        _x = _low(_x, e.x);
        _y = _low(_y, e.y);
      }),
      onError: (_) => setState(() => _erro = 'Sem acelerômetro neste aparelho'),
    );
  }

  void _stop() {
    _sub?.cancel();
    _sub = null;
  }

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _start();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState s) =>
      s == AppLifecycleState.resumed ? _start() : _stop();

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _stop();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (_erro != null) return Scaffold(body: Center(child: Text(_erro!)));
    // Gravidade ~9,8 m/s²: normaliza para -1..1 e inverte x (sinais variam por plataforma).
    final dx = (-_x / 9.8).clamp(-1.0, 1.0), dy = (_y / 9.8).clamp(-1.0, 1.0);
    final nivelado = dx.abs() < 0.03 && dy.abs() < 0.03;
    return Scaffold(
      appBar: AppBar(title: const Text('Nível')),
      body: Center(
        child: LayoutBuilder(builder: (_, c) {
          final r = c.biggest.shortestSide / 2 - 24;
          return Stack(alignment: Alignment.center, children: [
            Container(width: r * 2, height: r * 2,
                decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(width: 3))),
            Transform.translate(
              offset: Offset(dx * r, dy * r),
              child: CircleAvatar(radius: 18, backgroundColor: nivelado ? Colors.green : Colors.orange),
            ),
          ]);
        }),
      ),
    );
  }
}
```

**Como rodar:** `flutter run` em aparelho real (adicione `NSMotionUsageDescription` no iOS). **O que observar:** a bolha fica verde com o celular plano; sem o `lowPass` ela treme; ao minimizar o app a assinatura é cancelada (confirme colocando um `debugPrint` em `_stop`). Se a bolha andar ao contrário, troque o sinal do eixo.

---

## 4. Localização e GPS

### 4.1 geolocator

```yaml
dependencies:
  geolocator: ^13.0.0   # confira a versão atual
```

Fluxo: `Geolocator.isLocationServiceEnabled()`, depois `checkPermission()`/`requestPermission()` (trate `denied` e `deniedForever`), e então `getCurrentPosition(locationSettings: LocationSettings(accuracy: LocationAccuracy.high))` para leitura única ou `getPositionStream(locationSettings: LocationSettings(distanceFilter: 5))` para rastreamento (só emite a cada 5 m). `Geolocator.distanceBetween` calcula distâncias.

### 4.2 Precisão, bateria e segundo plano

| Nível (`LocationAccuracy`) | Uso | Custo de bateria |
|---|---|---|
| `lowest` / `low` | Cidade, região | Baixo |
| `medium` | Bairro | Médio |
| `best` / `bestForNavigation` | Rastreamento fino | Muito alto |

- Use `distanceFilter` para reduzir acordar a CPU sem necessidade.
- Android 10+ separa permissão "enquanto em uso" de "o tempo todo" (`ACCESS_BACKGROUND_LOCATION`); a Play Store exige justificativa e vídeo de demonstração.
- Rastreamento em segundo plano no Android exige **foreground service** com notificação; o `geolocator` oferece `AndroidSettings(foregroundNotificationConfig: ...)`. No iOS é preciso o capability "Location updates" em Background Modes e `allowBackgroundLocationUpdates` nas configurações Apple. Confira os nomes exatos na documentação do pacote.
- Considere precisão aproximada: Android 12+ e iOS 14+ permitem ao usuário conceder só localização aproximada; trate `Position.accuracy` alto.

### Mini-projeto: Gravador de trilha

**Objetivo:** gravar uma rota com `getPositionStream` (filtro de 5 m), somando a distância percorrida e tratando serviço desligado e permissão negada.

```dart
import 'dart:async';
import 'package:flutter/material.dart';
import 'package:geolocator/geolocator.dart';

void main() => runApp(const MaterialApp(home: Track()));

class Track extends StatefulWidget {
  const Track({super.key});
  @override
  State<Track> createState() => _TrackState();
}

class _TrackState extends State<Track> {
  final _points = <Position>[];
  StreamSubscription<Position>? _sub;
  double _meters = 0;
  String? _msg;

  Future<bool> _allowed() async {
    if (!await Geolocator.isLocationServiceEnabled()) {
      _msg = 'Ative o GPS do aparelho.';
      return false;
    }
    var p = await Geolocator.checkPermission();
    if (p == LocationPermission.denied) p = await Geolocator.requestPermission();
    if (p == LocationPermission.denied || p == LocationPermission.deniedForever) {
      _msg = 'Permissão de localização negada.';
      return false;
    }
    return true;
  }

  Future<void> _toggle() async {
    if (_sub != null) {
      await _sub!.cancel();
      setState(() => _sub = null);
      return;
    }
    if (!await _allowed()) {
      setState(() {});
      return;
    }
    _msg = null;
    _sub = Geolocator.getPositionStream(
      locationSettings: const LocationSettings(accuracy: LocationAccuracy.high, distanceFilter: 5),
    ).listen((pos) {
      if (_points.isNotEmpty) {
        final a = _points.last;
        _meters += Geolocator.distanceBetween(a.latitude, a.longitude, pos.latitude, pos.longitude);
      }
      setState(() => _points.add(pos));
    });
    setState(() {});
  }

  @override
  void dispose() {
    _sub?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final last = _points.isEmpty ? null : _points.last;
    return Scaffold(
      appBar: AppBar(title: const Text('Trilha')),
      body: ListView(padding: const EdgeInsets.all(16), children: [
        if (_msg != null) Text(_msg!, style: const TextStyle(color: Colors.red)),
        Text('Pontos: ${_points.length}'),
        Text('Distância: ${_meters.toStringAsFixed(0)} m'),
        if (last != null)
          Text('Última: ${last.latitude.toStringAsFixed(5)}, '
              '${last.longitude.toStringAsFixed(5)} (±${last.accuracy.toStringAsFixed(0)} m)'),
        const SizedBox(height: 16),
        FilledButton(onPressed: _toggle, child: Text(_sub == null ? 'Iniciar' : 'Parar')),
      ]),
    );
  }
}
```

**Como rodar:** declare `ACCESS_FINE_LOCATION` e `NSLocationWhenInUseUsageDescription` (seção 2.1) e caminhe ao ar livre com o app aberto. **O que observar:** pontos só surgem a cada ~5 m; dentro de casa a `accuracy` explode; troque para `LocationAccuracy.low` e compare precisão e consumo. Segundo plano exige foreground service (veja acima), fora do escopo deste exemplo.

---

## 5. Câmera avançada

```yaml
dependencies:
  camera: ^0.11.0   # confira a versão atual
```

O pacote `camera` cobre preview, foto, vídeo e stream de frames. Para leitura de QR/código de barras ou ML pronto, existem `mobile_scanner` e o ML Kit (veja o capítulo de IA); aqui o foco é controle fino.

### 5.1 Inicialização e preview

```dart
class _CameraPageState extends State<CameraPage> with WidgetsBindingObserver {
  CameraController? _controller;

  Future<void> _setup() async {
    final cameras = await availableCameras();
    final back = cameras.firstWhere(
      (c) => c.lensDirection == CameraLensDirection.back,
      orElse: () => cameras.first,
    );
    final c = CameraController(
      back, ResolutionPreset.high,
      enableAudio: false,
      imageFormatGroup: ImageFormatGroup.yuv420, // nv21/yuv420 no Android, bgra8888 no iOS
    );
    await c.initialize();
    if (mounted) setState(() => _controller = c);
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState s) {
    if (s == AppLifecycleState.inactive) { _controller?.dispose(); _controller = null; }
    if (s == AppLifecycleState.resumed) _setup();
  }

  @override
  Widget build(BuildContext context) =>
      _controller == null ? const Center(child: CircularProgressIndicator()) : CameraPreview(_controller!);
}
```

`CameraController` não é barato: crie um só, descarte no `dispose` e quando o app vai a segundo plano. Na troca de resolução, descarte e recrie o controller.

### 5.2 Foco, zoom, exposição e gravação

Os métodos do controller cobrem os controles: `getMinZoomLevel`/`getMaxZoomLevel` e `setZoomLevel` (pinch com `onScaleUpdate`, sempre com `clamp`), `setFocusPoint`/`setExposurePoint` com ponto normalizado 0..1, `setFlashMode(FlashMode.torch)` e `setExposureOffset`. Nem todo aparelho suporta ponto de foco: capture `CameraException`.

`setFocusMode(FocusMode.auto | locked)` e `setExposureMode(...)` existem; nem todo aparelho suporta ponto de foco (pode lançar `CameraException`). Capture a exceção.

### 5.3 ImageStream e processamento de frames

`startImageStream` entrega cada frame como `CameraImage` (planos de bytes), sem passar pelo encoder JPEG:

```dart
Future<void> startFrames(CameraController c, void Function(CameraImage) onFrame) async {
  await c.startImageStream(onFrame);
}

Future<void> stopFrames(CameraController c) async {
  if (c.value.isStreamingImages) await c.stopImageStream();
}
```

Formatos do `CameraImage`:

| Plataforma | `ImageFormatGroup` | Planos | Observação |
|---|---|---|---|
| Android | `yuv420` (padrão) | 3 (Y, U, V) | `bytesPerRow`, `bytesPerPixel` variam |
| Android | `nv21` | 1-2 | Aceito pelo ML Kit |
| iOS | `bgra8888` | 1 | Pixels intercalados BGRA |
| ambos | `jpeg` | 1 | Sem stream; só para fotos |

Um frame 1080p YUV tem cerca de 3 MB; a 30 fps são ~90 MB/s passando pelo canal. Regra de ouro: **não processe todo frame**. Aplique descarte (drop) enquanto o processamento anterior não terminou.

```dart
class FrameThrottle {
  bool _busy = false;
  int _count = 0;
  final int every; // processa 1 a cada N frames
  FrameThrottle({this.every = 3});

  Future<void> run(CameraImage img, Future<void> Function(CameraImage) work) async {
    if (_busy || (_count++ % every) != 0) return;
    _busy = true;
    try {
      await work(img);
    } finally {
      _busy = false;
    }
  }
}
```

Conversão YUV420 para luminância (escala de cinza) é barata: o plano Y já é a imagem em cinza.

### 5.4 Processando frames em isolate

Trabalho pesado no isolate principal derruba a UI. `Isolate.run` cria um isolate por chamada (caro por frame); para stream contínuo, mantenha um **isolate de longa duração** e envie os bytes com `TransferableTypedData` (sem cópia).

```dart
import 'dart:isolate';
import 'dart:typed_data';

class FrameJob {
  FrameJob(this.data, this.width, this.height, this.stride);
  final TransferableTypedData data;
  final int width, height, stride;
}

class FrameWorker {
  late final Isolate _isolate;
  late final SendPort _toWorker;
  final _results = ReceivePort();
  final _ready = ReceivePort();

  Stream<double> get results => _results.cast<double>();

  Future<void> start() async {
    _isolate = await Isolate.spawn(_entry, [_ready.sendPort, _results.sendPort]);
    _toWorker = await _ready.first as SendPort;
  }

  void submit(CameraImage img) {
    final plane = img.planes[0];
    // Copia o plano Y uma vez e transfere sem nova cópia.
    final data = TransferableTypedData.fromList([plane.bytes]);
    _toWorker.send(FrameJob(data, img.width, img.height, plane.bytesPerRow));
  }

  void stop() {
    _isolate.kill(priority: Isolate.immediate);
    _results.close();
    _ready.close();
  }

  static void _entry(List<SendPort> ports) {
    final inbox = ReceivePort();
    ports[0].send(inbox.sendPort);
    inbox.listen((msg) {
      final job = msg as FrameJob;
      final bytes = job.data.materialize().asUint8List();
      var sum = 0, n = 0;
      for (var y = 0; y < job.height; y += 4) {
        for (var x = 0; x < job.width; x += 4) {
          sum += bytes[y * job.stride + x];
          n++;
        }
      }
      ports[1].send(sum / n);
    });
  }
}
```

Combine `FrameThrottle` com o worker: se o worker ainda está ocupado, descarte o frame. Para visão computacional séria (detecção, OpenCV), considere FFI com código C/C++ rodando em thread nativa (veja o capítulo de Platform Channels e FFI) ou pacotes que já o fazem.

```text
Câmera (thread nativa) --CameraImage--> isolate principal --TransferableTypedData--> worker
                                         |  descarta se busy                         |
                                         v                                           v
                                      preview (GPU)                          resultado (SendPort)
```

### Mini-projeto: Luxímetro com zoom por pinça

**Objetivo:** exibir o preview, calcular o brilho médio do plano Y processando 1 a cada 5 frames e controlar o zoom com pinça, descartando o controller no ciclo de vida.

```dart
import 'package:camera/camera.dart';
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Lux()));

class Lux extends StatefulWidget {
  const Lux({super.key});
  @override
  State<Lux> createState() => _LuxState();
}

class _LuxState extends State<Lux> with WidgetsBindingObserver {
  CameraController? _c;
  double _min = 1, _max = 1, _zoom = 1, _base = 1, _brilho = 0;
  int _n = 0;

  Future<void> _setup() async {
    final cams = await availableCameras();
    final c = CameraController(cams.first, ResolutionPreset.medium,
        enableAudio: false, imageFormatGroup: ImageFormatGroup.yuv420);
    await c.initialize();
    _min = await c.getMinZoomLevel();
    _max = await c.getMaxZoomLevel();
    await c.startImageStream((img) {
      if (_n++ % 5 != 0) return; // processa 1 a cada 5 frames
      final y = img.planes[0];
      var soma = 0, k = 0;
      for (var row = 0; row < img.height; row += 8) {
        for (var col = 0; col < img.width; col += 8) {
          soma += y.bytes[row * y.bytesPerRow + col]; // stride, nunca width
          k++;
        }
      }
      if (mounted) setState(() => _brilho = soma / k);
    });
    if (mounted) setState(() => _c = c);
  }

  Future<void> _teardown() async {
    final c = _c;
    _c = null;
    if (c == null) return;
    if (c.value.isStreamingImages) await c.stopImageStream();
    await c.dispose();
  }

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _setup();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState s) {
    if (s == AppLifecycleState.inactive) {
      _teardown();
      setState(() {});
    } else if (s == AppLifecycleState.resumed && _c == null) {
      _setup();
    }
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _teardown();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = _c;
    if (c == null) return const Scaffold(body: Center(child: CircularProgressIndicator()));
    return Scaffold(
      body: GestureDetector(
        onScaleStart: (_) => _base = _zoom,
        onScaleUpdate: (d) {
          _zoom = (_base * d.scale).clamp(_min, _max);
          c.setZoomLevel(_zoom);
        },
        child: Stack(fit: StackFit.expand, children: [
          CameraPreview(c),
          Positioned(
            top: 48, left: 16,
            child: Text('Brilho: ${(_brilho / 255 * 100).toStringAsFixed(0)}%  zoom ${_zoom.toStringAsFixed(1)}x',
                style: const TextStyle(color: Colors.white, fontSize: 20, backgroundColor: Colors.black54)),
          ),
        ]),
      ),
    );
  }
}
```

**Como rodar:** permissão de câmera (seção 2.1) e `flutter run` em aparelho real. **O que observar:** cubra a lente e o brilho cai a ~0%; aponte para uma lâmpada e sobe. Remova o `% 5` e veja o custo no DevTools; mova o loop para o `FrameWorker` (5.4) para tirar o cálculo do isolate principal.

---

## 6. Realidade aumentada

AR em Flutter é a área com **menor maturidade** do ecossistema. Opções, da menos para a mais arriscada:

| Abordagem | Como funciona | Prós | Contras |
|---|---|---|---|
| Plugin `ar_flutter_plugin` (ARCore + ARKit) | Platform view nativa com cena AR | API única em Dart | Manutenção irregular; confira se está ativo |
| `arcore_flutter_plugin` | Somente Android (Sceneform/ARCore) | Simples | Sceneform está descontinuado; sem iOS |
| Platform view própria | Você embute `ARSceneView`/`ARSCNView` | Controle total | Escrever e manter Kotlin e Swift |
| Add-to-App com Unity | Unity renderiza AR, Flutter faz o resto | Ecossistema AR maduro | Peso, complexidade de build |
| Visualizador de modelos 3D (`model_viewer_plus`, Scene Viewer / Quick Look) | Abre o visualizador AR do sistema | Quase sem código | Pouca customização |

Para a maioria dos apps, **abrir o Scene Viewer (Android) ou AR Quick Look (iOS)** com um modelo `.glb`/`.usdz` resolve "ver o produto no ambiente" sem escrever AR.

Esboço de platform view Android (Hybrid Composition) hospedando uma view AR:

```dart
// Lado Dart (Android): AndroidView ou PlatformViewLink conforme o modo de composição
const AndroidView(viewType: 'ar_view', creationParams: {}, creationParamsCodec: StandardMessageCodec());
// iOS: UiKitView(viewType: 'ar_view', ...)
```

Pontos específicos:

- **ARCore** exige aparelho compatível e o app "Google Play Services for AR"; verifique `ArCoreApk.checkAvailability` no lado nativo.
- **ARKit** exige iPhone/iPad com chip A9+; `ARWorldTrackingConfiguration.isSupported`.
- **LiDAR (iOS)**: iPhones Pro e iPads Pro têm LiDAR. Habilita `sceneReconstruction` (malha do ambiente) e `ARDepthData` (mapa de profundidade) em ARKit. Isso só é acessível em Swift; exponha o resultado ao Dart por EventChannel (por exemplo, distância ao objeto no centro da tela) em vez de tentar renderizar tudo em Flutter.
- AR é **pesado em CPU/GPU e bateria**; combine com `ResolutionPreset` baixa e limite de tempo de sessão.
- Platform views têm custo de composição; evite sobrepor muitos widgets Flutter sobre a view AR.

### Mini-projeto: Provador de produto em AR (Scene Viewer / Quick Look)

**Objetivo:** "ver o objeto no ambiente" sem escrever AR, delegando ao visualizador do sistema via `model_viewer_plus`.

```yaml
dependencies:
  model_viewer_plus: ^1.9.0   # confira a versão atual
```

```dart
import 'package:flutter/material.dart';
import 'package:model_viewer_plus/model_viewer_plus.dart';

void main() => runApp(const MaterialApp(home: Provador()));

class Provador extends StatelessWidget {
  const Provador({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Modelo em AR')),
        body: const ModelViewer(
          src: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
          iosSrc: 'https://modelviewer.dev/shared-assets/models/Astronaut.usdz',
          alt: 'Modelo 3D de exemplo',
          ar: true,                                  // botão "ver no seu espaço"
          arModes: ['scene-viewer', 'quick-look'],   // Android / iOS
          autoRotate: true,
          cameraControls: true,
        ),
      );
}
```

Android: adicione `<uses-permission android:name="android.permission.INTERNET" />` e, para o Scene Viewer, um bloco `<queries>` com `<intent><action android:name="android.intent.action.VIEW"/><data android:scheme="https"/></intent>` no manifest.

**Como rodar:** `flutter run` em aparelho com ARCore (Android) ou iPhone/iPad com ARKit. **O que observar:** o modelo gira no app e o botão de AR abre o visualizador nativo, que cuida de rastreio e iluminação. Troque as URLs por `.glb`/`.usdz` do seu produto; o `.usdz` é obrigatório para o Quick Look.

---

## 7. USB Serial

Conecta o celular a Arduino, ESP32 (via chip USB-serial CP210x/CH340/FTDI), módulos de telemetria. **Só Android** (modo USB host). O iOS não expõe USB genérico a apps (apenas acessórios MFi). Para a lado do firmware, veja o capítulo ESP32.

```yaml
dependencies:
  usb_serial: ^0.5.0   # confira a versão atual
```

Android, filtro de dispositivo em `android/app/src/main/res/xml/device_filter.xml` e intent no manifest (permite abrir o app ao plugar):

```xml
<activity android:name=".MainActivity" ...>
    <intent-filter>
        <action android:name="android.hardware.usb.action.USB_DEVICE_ATTACHED" />
    </intent-filter>
    <meta-data
        android:name="android.hardware.usb.action.USB_DEVICE_ATTACHED"
        android:resource="@xml/device_filter" />
</activity>
```

Código Dart:

```dart
import 'dart:async';
import 'dart:convert';
import 'dart:typed_data';
import 'package:usb_serial/usb_serial.dart';
import 'package:usb_serial/transaction.dart';

class SerialLink {
  UsbPort? _port;
  StreamSubscription<String>? _sub;

  Future<List<UsbDevice>> list() => UsbSerial.listDevices();

  Future<void> open(UsbDevice device, void Function(String line) onLine) async {
    final port = await device.create(); // dispara o diálogo de permissão USB
    if (port == null || !await port.open()) {
      throw StateError('Não foi possível abrir a porta');
    }
    await port.setDTR(true);
    await port.setRTS(true);
    await port.setPortParameters(
      115200, UsbPort.DATABITS_8, UsbPort.STOPBITS_1, UsbPort.PARITY_NONE,
    );

    // Quebra o fluxo de bytes em linhas terminadas por \n.
    final lines = port.inputStream!
        .transform(Transaction.stringTerminated(Uint8List.fromList([10])));
    _sub = lines.listen(onLine);
    _port = port;
  }

  Future<void> send(String text) async =>
      _port?.write(Uint8List.fromList(utf8.encode('$text\n')));

  Future<void> close() async {
    await _sub?.cancel();
    await _port?.close();
    _port = null;
  }

  // Detecta plug/unplug.
  Stream<UsbEvent>? get events => UsbSerial.usbEventStream;
}
```

Do lado Arduino/ESP32, o firmware imprime linhas (`Serial.println`), por exemplo JSON compacto: `{"t":23.4,"h":51}`. Lembre que:

- O baud rate do app deve **igualar** o do firmware.
- Muitas placas **resetam** ao abrir a porta (DTR); aguarde ~1,5 s antes de enviar comandos.
- Fluxo serial é de bytes sem fronteiras: sempre enquadre mensagens (delimitador `\n` ou comprimento + CRC).
- Alimentar a placa pelo celular consome bateria; use um hub com alimentação (OTG Y).

### Mini-projeto: Monitor serial de sensor

**Objetivo:** abrir a porta a 115200 baud, exibir as linhas JSON enviadas pelo firmware e permitir enviar comandos (por exemplo `LED:1`).

```dart
import 'dart:async';
import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:usb_serial/transaction.dart';
import 'package:usb_serial/usb_serial.dart';

void main() => runApp(const MaterialApp(home: Monitor()));

class Monitor extends StatefulWidget {
  const Monitor({super.key});
  @override
  State<Monitor> createState() => _MonitorState();
}

class _MonitorState extends State<Monitor> {
  UsbPort? _port;
  StreamSubscription<String>? _sub;
  final _log = <String>[];
  final _cmd = TextEditingController();

  Future<void> _connect() async {
    final devs = await UsbSerial.listDevices();
    if (devs.isEmpty) return _add('Nenhum dispositivo USB.');
    final port = await devs.first.create(); // pede permissão USB
    if (port == null || !await port.open()) return _add('Falha ao abrir.');
    await port.setDTR(true);
    await port.setRTS(true);
    await port.setPortParameters(115200, UsbPort.DATABITS_8, UsbPort.STOPBITS_1, UsbPort.PARITY_NONE);
    _sub = port.inputStream!
        .transform(Transaction.stringTerminated(Uint8List.fromList([10])))
        .listen((l) => _add(l.trim()));
    setState(() => _port = port);
    _add('Conectado a ${devs.first.productName}');
  }

  void _add(String s) {
    if (!mounted) return;
    setState(() {
      _log.insert(0, s);
      if (_log.length > 200) _log.removeLast();
    });
  }

  Future<void> _disconnect() async {
    await _sub?.cancel();
    await _port?.close();
    setState(() => _port = null);
  }

  @override
  void dispose() {
    _sub?.cancel();
    _port?.close();
    _cmd.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Monitor serial'), actions: [
          IconButton(
            icon: Icon(_port == null ? Icons.usb : Icons.usb_off),
            onPressed: _port == null ? _connect : _disconnect,
          ),
        ]),
        body: Column(children: [
          Expanded(
            child: ListView(reverse: true, children: [for (final l in _log) ListTile(dense: true, title: Text(l))]),
          ),
          Padding(
            padding: const EdgeInsets.all(8),
            child: Row(children: [
              Expanded(child: TextField(controller: _cmd, decoration: const InputDecoration(hintText: 'Comando'))),
              IconButton(
                icon: const Icon(Icons.send),
                onPressed: _port == null
                    ? null
                    : () {
                        _port!.write(Uint8List.fromList(utf8.encode('${_cmd.text}\n')));
                        _cmd.clear();
                      },
              ),
            ]),
          ),
        ]),
      );
}
```

Firmware de teste (Arduino/ESP32), com `Serial.begin(115200)`: `void loop(){ Serial.println("{\"t\":23.4}"); delay(1000); }`, e `Serial.readStringUntil('\n')` para ler os comandos.

**Como rodar:** só Android, com cabo OTG, o `device_filter.xml` e o intent-filter acima; `flutter run`. **O que observar:** o diálogo de permissão USB, o reset da placa ao conectar (aguarde ~1,5 s antes de enviar) e linhas íntegras mesmo com bytes chegando fragmentados.

---

## 8. Wi-Fi local e Wi-Fi Direct

### 8.1 Informações de rede

```yaml
dependencies:
  network_info_plus: ^6.0.0   # confira a versão atual
  connectivity_plus: ^6.0.0
```

Nas duas plataformas, ler o SSID exige permissão de localização (Android 8.1+) e, no iOS, o entitlement "Access WiFi Information" mais localização. Sem isso, o retorno é `null` ou `<unknown ssid>`. `connectivity_plus` informa o **tipo** de conexão (wifi, mobile), não garante internet.

### 8.2 Descoberta com mDNS

mDNS/Bonjour permite achar `robo.local` ou serviços `_robot._udp` sem IP fixo. O pacote `multicast_dns` (puro Dart) faz consultas:

Alternativas e cuidados:

- Pacotes como `nsd` ou `bonsoir` usam a API nativa do SO (NsdManager/NWBrowser), mais confiáveis que o mDNS em Dart puro no iOS. Confira a manutenção atual.
- Android: alguns aparelhos filtram multicast para economizar energia; adquirir um `MulticastLock` (via código nativo ou plugin) pode ser necessário, daí a permissão `CHANGE_WIFI_MULTICAST_STATE`.
- Redes de convidados e roteadores com "AP isolation" bloqueiam mDNS e tráfego entre clientes. Ofereça entrada manual de IP como fallback.
- No firmware ESP32, a biblioteca `ESPmDNS` anuncia o serviço (veja o capítulo ESP32).

### 8.3 Sockets UDP e TCP

`dart:io` oferece `RawDatagramSocket` (UDP) e `Socket` (TCP). UDP é a escolha para controle em tempo real: sem handshake, sem retransmissão (um comando atrasado é pior que um perdido).

| Critério | UDP | TCP |
|---|---|---|
| Entrega | Melhor esforço, pode perder/duplicar/reordenar | Garantida e ordenada |
| Latência | Baixa e previsível | Pode sofrer head-of-line blocking |
| Uso ideal | Telemetria, joystick, vídeo | Configuração, upload, comandos críticos |
| Enquadramento | Um datagrama = uma mensagem | Fluxo de bytes; você delimita |
| Broadcast | Sim | Não |

UDP mínimo:

```dart
import 'dart:io';
import 'dart:typed_data';

Future<void> udpDemo() async {
  final socket = await RawDatagramSocket.bind(InternetAddress.anyIPv4, 0);
  final target = InternetAddress('192.168.4.1');

  socket.listen((event) {
    if (event == RawSocketEvent.read) {
      final dg = socket.receive(); // null se não houver datagrama
      if (dg != null) print('de ${dg.address}:${dg.port} -> ${dg.data.length} bytes');
    }
  });

  socket.send(Uint8List.fromList([1, 2, 3]), target, 8888);
}
```

Broadcast para descoberta (`socket.broadcastEnabled = true` e enviar para `255.255.255.255` ou o broadcast da sub-rede).

TCP cliente com enquadramento por tamanho (prefixo de 4 bytes):

`dart:io` não existe na web; sockets crus não funcionam no navegador (veja o capítulo de Web e Desktop).

### 8.4 Wi-Fi Direct e conexão a Access Point

Muitos robôs, drones e câmeras criam o próprio AP (por exemplo `192.168.4.1`). Duas situações distintas:

- **Conectar a um AP conhecido (SSID/senha)**: plugin `wifi_iot` (Android e iOS limitado) ou código nativo. No Android 10+, `WifiNetworkSpecifier` conecta **só o seu app** à rede (sem internet), e o tráfego precisa ser vinculado à rede via `bindProcessToNetwork`. No iOS 11+, `NEHotspotConfiguration` (entitlement "Hotspot Configuration"). Confira cada plugin: a API do sistema muda a cada versão.
- **Wi-Fi Direct (P2P)**: é um recurso **Android** (`WifiP2pManager`); o iOS usa Multipeer Connectivity, um protocolo diferente e incompatível. Não há paridade: para interoperar entre Android e iOS, prefira rede local comum (mesmo AP) ou BLE. Existem plugins (`flutter_p2p_connection` e similares, confira se mantidos); em produção, é comum escrever um `MethodChannel` próprio.

Armadilha clássica: ao conectar ao AP do robô (sem internet), o Android pode **migrar automaticamente** o tráfego para dados móveis. Vincular o processo à rede Wi-Fi (`ConnectivityManager.bindProcessToNetwork`) resolve; exponha isso por platform channel.

### Mini-projeto: Ping UDP e informações da rede

**Objetivo:** mostrar SSID/IP/gateway da rede e medir o RTT de um eco UDP contra o robô (ou um servidor eco no PC), com timeout e entrada manual de IP.

```dart
import 'dart:async';
import 'dart:io';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:network_info_plus/network_info_plus.dart';

void main() => runApp(const MaterialApp(home: Ping()));

class Ping extends StatefulWidget {
  const Ping({super.key});
  @override
  State<Ping> createState() => _PingState();
}

class _PingState extends State<Ping> {
  final _ip = TextEditingController(text: '192.168.4.1');
  static const _porta = 8888;
  String _info = '...', _rtt = '-';

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    final i = NetworkInfo();
    final txt = 'SSID: ${await i.getWifiName()}\nIP: ${await i.getWifiIP()}\n'
        'Gateway: ${await i.getWifiGatewayIP()}';
    if (mounted) setState(() => _info = txt);
  }

  Future<void> _ping() async {
    final sock = await RawDatagramSocket.bind(InternetAddress.anyIPv4, 0);
    final t0 = Stopwatch()..start();
    final done = Completer<String>();
    final sub = sock.listen((e) {
      if (e == RawSocketEvent.read && sock.receive() != null && !done.isCompleted) {
        done.complete('${t0.elapsedMilliseconds} ms');
      }
    });
    sock.send(Uint8List.fromList([0x50]), InternetAddress(_ip.text.trim()), _porta);
    final r = await done.future.timeout(const Duration(seconds: 2), onTimeout: () => 'sem resposta');
    await sub.cancel();
    sock.close();
    if (mounted) setState(() => _rtt = r);
  }

  @override
  void dispose() {
    _ip.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Rede local')),
        body: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(_info),
            TextField(controller: _ip, decoration: const InputDecoration(labelText: 'IP do alvo')),
            const SizedBox(height: 12),
            FilledButton(onPressed: _ping, child: const Text('Enviar ping UDP')),
            Text('RTT: $_rtt', style: Theme.of(context).textTheme.headlineSmall),
          ]),
        ),
      );
}
```

Servidor eco no PC (Python): `import socket; s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM); s.bind(("0.0.0.0",8888)); [s.sendto(d,a) for d,a in iter(lambda:s.recvfrom(64),None)]`.

**Como rodar:** `ACCESS_FINE_LOCATION` (para o SSID) e `NSLocalNetworkUsageDescription` no iOS; celular e PC na mesma rede, com o IP do PC no campo. **O que observar:** RTT típico de poucos ms em Wi-Fi; "sem resposta" com firewall do PC ativo, AP isolation ou IP errado; o SSID vem `null` sem a permissão de localização.

---

## 9. Overlay e Accessibility APIs

Recursos poderosos, **fortemente restritos pelas lojas**. Use somente quando o produto realmente exige.

| Recurso | Plataforma | Para que serve | Risco de loja |
|---|---|---|---|
| `SYSTEM_ALERT_WINDOW` (overlay) | Android | Bolha flutuante, cronômetro sobre outros apps | Médio; exige justificativa |
| `AccessibilityService` | Android | Ler/automatizar UI de outros apps | Alto; Play exige declaração e uso legítimo de acessibilidade |
| `Semantics` do Flutter | ambos | Acessibilidade do **seu** app | Nenhum |
| APIs de acessibilidade do iOS | iOS | Apenas para seu app; sem controle de outros apps | n/a |
| Picture-in-Picture | ambos | Vídeo em janela flutuante | Baixo |

**Overlay no Android.** O usuário concede manualmente em Configurações ("Exibir sobre outros apps"). Plugins como `flutter_overlay_window` (confira se mantido) renderizam um segundo entrypoint Dart numa janela flutuante:

```dart
@pragma('vm:entry-point')
void overlayMain() {
  runApp(const MaterialApp(home: Material(child: Text('Bolha flutuante'))));
}
```

Limites realistas:

- A Google Play só aceita o uso para **ajudar pessoas com deficiência** ou casos declarados e revisados; usar para automação, leitura de dados de outros apps ou monetização costuma levar à remoção. Leia a política "AccessibilityService API" vigente.
- Usuários precisam habilitar o serviço manualmente, com aviso de segurança do sistema.
- Android 13+ restringe a ativação para apps instalados fora da loja ("configurações restritas").
- Há **implicação de privacidade e LGPD**: você enxerga conteúdo sensível de outros apps (senhas mascaradas, mensagens). Minimize o que lê e nunca transmita sem consentimento explícito.
- iOS **não** tem equivalente: um app não observa nem controla outros apps.

Para acessibilidade do seu próprio app (leitores de tela, `Semantics`, contraste, escala de fonte), veja o capítulo de Widgets.

### Mini-projeto: Cronômetro flutuante

**Objetivo:** abrir uma bolha sobre outros apps com `flutter_overlay_window`, tratando o pedido manual da permissão "Exibir sobre outros apps". Somente Android.

```dart
import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_overlay_window/flutter_overlay_window.dart';

void main() => runApp(const MaterialApp(home: Home()));

// Segundo entrypoint: roda dentro da janela flutuante.
@pragma('vm:entry-point')
void overlayMain() => runApp(const MaterialApp(debugShowCheckedModeBanner: false, home: Bolha()));

class Home extends StatelessWidget {
  const Home({super.key});

  Future<void> _abrir() async {
    if (!await FlutterOverlayWindow.isPermissionGranted()) {
      await FlutterOverlayWindow.requestPermission(); // abre as Configurações
      return;
    }
    await FlutterOverlayWindow.showOverlay(height: 160, width: 160, enableDrag: true);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Overlay')),
        body: Center(
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            FilledButton(onPressed: _abrir, child: const Text('Mostrar bolha')),
            TextButton(onPressed: FlutterOverlayWindow.closeOverlay, child: const Text('Fechar bolha')),
          ]),
        ),
      );
}

class Bolha extends StatefulWidget {
  const Bolha({super.key});
  @override
  State<Bolha> createState() => _BolhaState();
}

class _BolhaState extends State<Bolha> {
  int _s = 0;
  Timer? _t;

  @override
  void initState() {
    super.initState();
    _t = Timer.periodic(const Duration(seconds: 1), (_) => setState(() => _s++));
  }

  @override
  void dispose() {
    _t?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Material(
        color: Colors.transparent,
        child: Center(
          child: CircleAvatar(radius: 60, child: Text('${_s ~/ 60}:${(_s % 60).toString().padLeft(2, '0')}')),
        ),
      );
}
```

No manifest, dentro de `<application>`: `<service android:name="flutter.overlay.window.flutter_overlay_window.OverlayService" android:exported="false" />`, além da permissão `SYSTEM_ALERT_WINDOW` (confira o README da versão do plugin).

**Como rodar:** `flutter run` em Android real, conceda a permissão, toque em "Mostrar bolha" e vá para a tela inicial. **O que observar:** a bolha continua contando sobre outros apps e pode ser arrastada. Note o fluxo manual de permissão e por que a Play exige justificativa para esse recurso.

---

## 10. Economia de bateria

Sensores, GPS, câmera e rádio Wi-Fi são os maiores consumidores. Estratégias:

| Estratégia | Como aplicar |
|---|---|
| Pare quando não precisa | `cancel()` das subscriptions em `paused`/`inactive`; descarte o `CameraController` |
| Reduza a taxa | `samplingPeriod` maior; `distanceFilter` no GPS; processe 1 a cada N frames |
| Reduza a precisão | `LocationAccuracy.low` quando basta a cidade; resolução baixa de câmera para análise |
| Agrupe trabalho | Enviar telemetria em lotes (a cada 1 s) em vez de por amostra |
| Evite polling | Prefira streams/eventos do sistema a `Timer.periodic` curtos |
| Use o hardware certo | Contador de passos nativo (`TYPE_STEP_COUNTER`) em vez de processar acelerômetro bruto |
| Segundo plano correto | Foreground service (Android) com notificação; `WorkManager`/BGTaskScheduler para tarefas diferidas |
| Respeite o modo economia | Detecte e reduza atividade quando a bateria está baixa (`battery_plus`) |

Meça, não adivinhe: use Android Studio Energy Profiler, `adb shell dumpsys batterystats` e o Instruments (Energy Log) no Xcode.

### Mini-projeto: Telemetria adaptativa à bateria

**Objetivo:** reduzir a taxa de amostragem do acelerômetro quando a bateria está baixa ou o modo economia está ativo, e pausar tudo em segundo plano.

```yaml
dependencies:
  battery_plus: ^6.0.0   # confira a versão atual
  sensors_plus: ^6.0.0
```

```dart
import 'dart:async';
import 'package:battery_plus/battery_plus.dart';
import 'package:flutter/material.dart';
import 'package:sensors_plus/sensors_plus.dart';

void main() => runApp(const MaterialApp(home: Adaptive()));

class Adaptive extends StatefulWidget {
  const Adaptive({super.key});
  @override
  State<Adaptive> createState() => _AdaptiveState();
}

class _AdaptiveState extends State<Adaptive> with WidgetsBindingObserver {
  final _bat = Battery();
  StreamSubscription<AccelerometerEvent>? _acc;
  StreamSubscription<BatteryState>? _batSub;
  Duration _intervalo = SensorInterval.gameInterval;
  int _eventos = 0, _nivel = 100;
  bool _economia = false;

  Future<void> _avaliar() async {
    _nivel = await _bat.batteryLevel;
    _economia = await _bat.isInBatterySaveMode;
    final baixo = _economia || _nivel < 20;
    _intervalo = baixo ? const Duration(seconds: 1) : SensorInterval.gameInterval;
    _ligar(); // recria a assinatura com o novo intervalo
  }

  void _ligar() {
    _acc?.cancel();
    _acc = accelerometerEventStream(samplingPeriod: _intervalo).listen((_) {
      _eventos++;
      if (_eventos % 20 == 0 && mounted) setState(() {});
    });
    if (mounted) setState(() {});
  }

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _batSub = _bat.onBatteryStateChanged.listen((_) => _avaliar());
    _avaliar();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState s) {
    if (s == AppLifecycleState.resumed) {
      _avaliar();
    } else {
      _acc?.cancel();
      _acc = null;
    }
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _acc?.cancel();
    _batSub?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Taxa adaptativa')),
        body: Center(
          child: Text(
            'Bateria $_nivel%${_economia ? ' (economia)' : ''}\n'
            'Intervalo: ${_intervalo.inMilliseconds} ms\nEventos: $_eventos',
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.titleLarge,
          ),
        ),
      );
}
```

**Como rodar:** `flutter run` em aparelho real. **O que observar:** com o modo economia ligado nas Configurações, o intervalo salta para 1000 ms e o contador de eventos desacelera; ao minimizar o app o contador congela (assinatura cancelada). Meça a diferença com `adb shell dumpsys batterystats`.

---

## 11. Projeto: telemetria e controle de drone ou robô via UDP

App que descobre um robô na rede local, recebe telemetria (bateria, atitude, GPS) e envia comandos de controle (joystick virtual e inclinação do celular). Pensado para um ESP32/Raspberry Pi expondo UDP.

### 11.1 Arquitetura

```text
 +-------------------+        UDP 9000 (comandos 20 Hz)       +--------------------+
 |  App Flutter      | -------------------------------------> |  Robô / drone      |
 |                   |                                        |  (ESP32, RPi...)   |
 |  Joystick UI      | <------------------------------------- |                    |
 |  sensors_plus     |        UDP 9001 (telemetria 10 Hz)     |  firmware          |
 |  RobotLink (UDP)  |                                        +--------------------+
 |  TelemetryCtrl    |        mDNS _robot._udp.local (descoberta)
 +-------------------+
```

Camadas: `RobotLink` (rede), `TelemetryController` (estado, `ChangeNotifier` ou o gerenciador de estado do seu projeto, veja o capítulo de Estado), UI.

### 11.2 Protocolo

Pacotes binários pequenos, com versão, tipo, sequência e CRC8. Little-endian.

```text
Comando (app -> robô), 14 bytes
 0      1      2      3-4     5-6     7-8     9-10    11-12   13
+------+------+------+-------+-------+-------+-------+-------+-----+
| 0xA5 | type | seq  | roll  | pitch | yaw   | thr   | flags | crc |
+------+------+------+-------+-------+-------+-------+-------+-----+
 roll/pitch/yaw/thr: int16 (-1000..1000) | flags: bit0 = armar, bit1 = parada de emergência

Telemetria (robô -> app), 16 bytes
+------+------+------+----------+----------+---------+---------+-----+
| 0xA5 | type | seq  | batt(u8) | rssi(i8) | lat(i32)| lon(i32)| crc |
+------+------+------+----------+----------+---------+---------+-----+
```

Regras de segurança do protocolo: o robô deve entrar em **failsafe** (parar/pousar) se não receber comandos por 500 ms. Isso é responsabilidade do firmware, nunca só do app.

```dart
import 'dart:typed_data';

const int kMagic = 0xA5;

int crc8(Uint8List data, [int length = -1]) {
  var crc = 0;
  final n = length < 0 ? data.length : length;
  for (var i = 0; i < n; i++) {
    crc ^= data[i];
    for (var b = 0; b < 8; b++) {
      crc = (crc & 0x80) != 0 ? ((crc << 1) ^ 0x07) & 0xFF : (crc << 1) & 0xFF;
    }
  }
  return crc;
}

class Command {
  Command({
    this.roll = 0, this.pitch = 0, this.yaw = 0, this.throttle = 0,
    this.armed = false, this.emergencyStop = false,
  });
  final int roll, pitch, yaw, throttle;
  final bool armed, emergencyStop;

  Uint8List encode(int seq) {
    final bd = ByteData(14);
    bd.setUint8(0, kMagic);
    bd.setUint8(1, 0x01);
    bd.setUint8(2, seq & 0xFF);
    bd.setInt16(3, roll, Endian.little);
    bd.setInt16(5, pitch, Endian.little);
    bd.setInt16(7, yaw, Endian.little);
    bd.setInt16(9, throttle, Endian.little);
    bd.setUint16(11, (armed ? 1 : 0) | (emergencyStop ? 2 : 0), Endian.little);
    final bytes = bd.buffer.asUint8List();
    bd.setUint8(13, crc8(bytes, 13));
    return bytes;
  }
}

class Telemetry {
  const Telemetry({required this.seq, required this.battery, required this.rssi,
      required this.lat, required this.lon});
  final int seq, battery, rssi;
  final double lat, lon;

  static Telemetry? decode(Uint8List b) {
    if (b.length != 16 || b[0] != kMagic || b[1] != 0x02) return null;
    if (crc8(b, 15) != b[15]) return null;
    final bd = ByteData.sublistView(b);
    return Telemetry(
      seq: bd.getUint8(2),
      battery: bd.getUint8(3),
      rssi: bd.getInt8(4),
      lat: bd.getInt32(5, Endian.little) / 1e7,
      lon: bd.getInt32(9, Endian.little) / 1e7,
    );
  }
}
```

### 11.3 Cliente UDP

```dart
import 'dart:async';
import 'dart:io';

class RobotLink {
  RobotLink({required this.robot, this.commandPort = 9000, this.telemetryPort = 9001});
  final InternetAddress robot;
  final int commandPort, telemetryPort;

  RawDatagramSocket? _socket;
  int _seq = 0;
  final _telemetry = StreamController<Telemetry>.broadcast();
  Stream<Telemetry> get telemetry => _telemetry.stream;
  DateTime _lastRx = DateTime.fromMillisecondsSinceEpoch(0);

  bool get linkAlive =>
      DateTime.now().difference(_lastRx) < const Duration(seconds: 1);

  Future<void> open() async {
    // Recebe telemetria na porta 9001; envia pelo mesmo socket.
    _socket = await RawDatagramSocket.bind(InternetAddress.anyIPv4, telemetryPort);
    _socket!.listen((e) {
      if (e != RawSocketEvent.read) return;
      Datagram? dg;
      while ((dg = _socket!.receive()) != null) {
        if (dg!.address != robot) continue; // ignora outros remetentes
        final t = Telemetry.decode(dg.data);
        if (t != null) {
          _lastRx = DateTime.now();
          _telemetry.add(t);
        }
      }
    });
  }

  void send(Command c) {
    _socket?.send(c.encode(_seq++), robot, commandPort);
  }

  Future<void> close() async {
    _socket?.close();
    await _telemetry.close();
  }
}
```

Observe: é importante drenar o socket com `while receive() != null`, pois um único evento `read` pode ter vários datagramas pendentes.

### 11.4 Controller e UI

O controller mistura joystick e inclinação do celular (acelerômetro com `lowPass`), mas envia comandos em **taxa fixa** (`Timer.periodic` de 50 ms = 20 Hz), independente da taxa dos sensores. Pontos essenciais:

- Um `ChangeNotifier` guarda `Telemetry? last`, `armed`, `useTilt` e os eixos; a UI usa `ListenableBuilder`.
- O joystick é um `GestureDetector` com `onPanUpdate` normalizando o deslocamento para -1..1 e `onPanEnd` zerando os eixos.
- A **parada de emergência** envia o comando com a flag `emergencyStop` várias vezes (redundância contra perda de datagramas) e desarma.
- `stop()` cancela timer e assinaturas, envia parada e fecha o socket.
- Teste o codec com testes unitários (CRC válido, rejeição de CRC inválido) e use um robô falso em Dart com `RawDatagramSocket` em loopback, que também implementa o failsafe de 500 ms, para rodar em CI sem hardware.

---

## 12. Erros comuns

| Erro | Consequência | Correção |
|---|---|---|
| Não cancelar `StreamSubscription` de sensores | Bateria drenada, vazamento | `cancel()` no `dispose` e em `paused` |
| Pedir todas as permissões no start | Taxa de negação alta | Peça no contexto de uso, com explicação |
| Esquecer `NSLocalNetworkUsageDescription` / `NSBonjourServices` no iOS | mDNS e UDP local falham silenciosamente | Declarar no `Info.plist` |
| Processar todo frame no isolate principal | UI travada | Throttle + isolate + `TransferableTypedData` |
| Ignorar `bytesPerRow` ao ler `CameraImage` | Imagem distorcida/deslocada | Usar o stride, nunca `width` |
| Criar vários `CameraController` | Crash ou câmera ocupada | Um controller; descartar no lifecycle |
| Enviar comandos a taxa variável (a cada evento do sensor) | Rede saturada e jitter | `Timer.periodic` de taxa fixa |
| Usar TCP para controle em tempo real | Latência crescente após perda | UDP com sequência e failsafe |
| Android migra tráfego para dados móveis no AP sem internet | Pacotes não chegam ao robô | `bindProcessToNetwork` |
| Confiar só em `connectivity_plus` para saber se há internet | Falso positivo | Testar a conexão real/socket |
| Sem failsafe no firmware | Robô foge se o Wi-Fi cair | Timeout de comandos no robô |
| Usar AccessibilityService para automação | Remoção da Play Store | Usar só para acessibilidade legítima |
| Testar só no emulador | Sensores/USB/AR não refletem a realidade | Dispositivo real em CI manual |
| Assumir que o sensor existe | Exceção em aparelho barato | `onError` e verificação de disponibilidade |

---

## 13. Checklist

- [ ] Permissões declaradas em `AndroidManifest.xml` e `Info.plist`, com textos de uso reais
- [ ] Permissões pedidas em contexto, com tratamento de "negada permanentemente"
- [ ] Toda `StreamSubscription` de sensor/rede é cancelada no `dispose` e em segundo plano
- [ ] Taxa de amostragem e precisão do GPS ajustadas ao caso (nada de `best` por padrão)
- [ ] Sensores com filtro (passa-baixa ou complementar) e eixos validados em aparelho real
- [ ] `CameraController` único, descartado no ciclo de vida
- [ ] Frames processados com throttle e fora do isolate principal
- [ ] Respeitado `bytesPerRow` ao ler planos de imagem
- [ ] AR avaliada: Scene Viewer/Quick Look resolve antes de platform view própria?
- [ ] USB Serial: baud igual ao firmware, mensagens enquadradas, tratamento de plug/unplug
- [ ] Descoberta de rede com fallback manual de IP; `NSLocalNetworkUsageDescription` no iOS
- [ ] Controle em tempo real via UDP com sequência, CRC e failsafe no firmware
- [ ] Overlay e AccessibilityService só com justificativa clara e conformidade com a política da loja
- [ ] Energia medida com profilers, não estimada
- [ ] Lógica de protocolo coberta por testes unitários e simulador
- [ ] Versões dos pacotes conferidas no pub.dev antes do uso
