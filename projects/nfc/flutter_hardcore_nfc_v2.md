# Flutter Hardcore + NFC — Guia v2

## Índice

- [Visão Geral](#visão-geral)
- [Conceitos e Tecnologias](#conceitos-e-tecnologias)
- [Arquitetura Recomendada](#arquitetura-recomendada)
- [Stack Recomendada](#stack-recomendada)
- [Hardware Necessário](#hardware-necessário)
- [Roadmap por Níveis](#roadmap-por-níveis)
- [Projetos Sugeridos](#projetos-sugeridos)
- [Cuidados e Erros Comuns](#cuidados-e-erros-comuns)
- [Checklist Completo](#checklist-completo)
- [Plano de Estudo Diário](#plano-de-estudo-diário)

---

## Visão Geral

**Objetivo:** sair do Flutter básico e evoluir para integração real com hardware e sistema operacional, com foco especial em **NFC**, mas também cobrindo **Bluetooth BLE**, **impressora térmica**, **Platform Channels** e **Isolates**.

**Progressão:**

1. Fundamentos de Flutter aplicados a hardware.
2. Leitura e escrita de NFC — estados, sessões, payloads.
3. Interpretação inteligente de tags usando JSON tipado e executores de ação.
4. Persistência local e histórico estruturado com Hive.
5. Comunicação BLE com ESP32.
6. Consulta ao backend a partir de IDs NFC.
7. Impressão térmica via Bluetooth após leitura NFC.
8. Platform Channels e código nativo Kotlin.
9. Isolates, automação multi-etapa e produto escalável.

> **NFC + Flutter ainda é pouco explorado. Isso pode gerar uma vantagem competitiva real.**

---

## Conceitos e Tecnologias

### NFC

Comunicação por aproximação (até ~4 cm). O celular atua como leitor de tags NFC físicas. A tag pode conter texto, URL ou payload NDEF binário.

**Regra de ouro:**

> A tag NFC **não deve armazenar dados críticos**. Ela deve conter apenas um identificador, tipo ou referência. O app resolve o restante consultando backend ou regras internas.

```json
// Correto — tag leve com referência
{ "version": 1, "type": "gym_machine", "id": "leg_press_01" }

// Errado — dados sensíveis na tag
{ "name": "João", "cpf": "123.456.789-00", "balance": 500.00 }
```

**Usos comuns:** controle de acesso, check-in, automação, navegação contextual, acionamento de fluxos.

**Estados possíveis de uma sessão NFC:**

| Estado        | Descrição                                                      |
| ------------- | -------------------------------------------------------------- |
| `off`         | NFC desativado nas configurações do dispositivo                |
| `unsupported` | Hardware não suporta NFC                                       |
| `idle`        | NFC disponível, sem sessão ativa                               |
| `scanning`    | Sessão ativa, aguardando aproximação de tag                    |
| `done`        | Tag lida com sucesso                                           |
| `error`       | Leitura falhou (timeout, tag incompatível, formato inválido)   |

Cada estado deve ser mapeado a uma UI clara (anel animado durante scan, barra de erro com shake animation, etc.).

**Tipos de tag NFC relevantes:**

| Tipo    | Memória típica | Regravável | Uso comum                    |
| ------- | -------------- | ---------- | ---------------------------- |
| NTAG213 | 144 bytes      | Sim        | Automação, check-in          |
| NTAG215 | 504 bytes      | Sim        | Payloads maiores, adesivos   |
| NTAG216 | 888 bytes      | Sim        | JSON complexo, protocolos    |
| Mifare  | 1KB–4KB        | Sim        | Controle de acesso, carteira |

**Formatos de payload NDEF:**

- **Text Record** — texto simples. Útil para testes iniciais.
- **URI Record** — URL. Abre browser ou deep link.
- **External Type Record** — payload binário com domínio customizado. Ideal para JSON.

**Quando usar cada formato:**

```
Texto simples → testes e rótulos
URL           → deep link para tela específica
External Type → payloads JSON estruturados (produção)
```

---

### Bluetooth BLE

Comunicação de baixo consumo com dispositivos próximos. Conceitos fundamentais:

| Conceito         | Descrição                                                           |
| ---------------- | ------------------------------------------------------------------- |
| Device           | Dispositivo BLE (ESP32, sensor, impressora)                         |
| Service          | Agrupamento lógico de funcionalidades (ex.: serviço de bateria)     |
| Characteristic   | Canal de leitura/escrita dentro de um Service                       |
| Descriptor       | Metadado de uma Characteristic (ex.: habilita notificações)         |
| Notification     | Dado enviado automaticamente pelo dispositivo quando muda           |
| RSSI             | Intensidade do sinal — quanto mais próximo de 0, mais forte        |

**Ciclo de vida de uma conexão BLE:**

```
scan → dispositivo encontrado → connect → discover services →
discover characteristics → read/write/notify → disconnect
```

**Reconexão automática:**

```dart
device.connectionState.listen((state) {
  if (state == BluetoothConnectionState.disconnected) {
    Future.delayed(const Duration(seconds: 3), () => device.connect());
  }
});
```

**O que praticar:** scan com filtro por nome/UUID, conexão e desconexão, descoberta de Services e Characteristics, leitura/escrita de dados, streams de notificação, reconexão automática, tratamento de timeout.

---

### ESP32

Microcontrolador configurável como periférico BLE. Ideal para criar seu próprio dispositivo de testes: simular sensores, receber comandos do app, prototipar automações.

**Configuração básica como servidor BLE (Arduino/C++):**

```cpp
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>

#define SERVICE_UUID        "12345678-1234-1234-1234-123456789abc"
#define CHARACTERISTIC_UUID "87654321-4321-4321-4321-cba987654321"

BLECharacteristic *pCharacteristic;

void setup() {
  Serial.begin(115200);
  BLEDevice::init("ESP32-NFC-Lab");
  BLEServer *pServer = BLEDevice::createServer();
  BLEService *pService = pServer->createService(SERVICE_UUID);
  pCharacteristic = pService->createCharacteristic(
    CHARACTERISTIC_UUID,
    BLECharacteristic::PROPERTY_READ |
    BLECharacteristic::PROPERTY_WRITE |
    BLECharacteristic::PROPERTY_NOTIFY
  );
  pCharacteristic->addDescriptor(new BLE2902());
  pService->start();
  BLEAdvertising *pAdvertising = BLEDevice::getAdvertising();
  pAdvertising->addServiceUUID(SERVICE_UUID);
  pAdvertising->start();
}

void loop() {
  pCharacteristic->setValue("sensor:" + String(random(200, 800)));
  pCharacteristic->notify();
  delay(1000);
}
```

---

### Impressora Térmica

Impressão sem tinta baseada em calor. Comunicação por Bluetooth, USB ou Wi-Fi. Protocolo mais comum: ESC/POS.

**Usos comuns:** cupons, pedidos, etiquetas, comprovantes.

**O que praticar:** pareamento Bluetooth, envio de comandos ESC/POS, formatação de texto (alinhamento, negrito, tamanho), impressão após ação NFC ou BLE.

**Comandos ESC/POS básicos:**

| Comando           | Bytes                    | Efeito                   |
| ----------------- | ------------------------ | ------------------------ |
| Init              | `0x1B 0x40`              | Reseta impressora        |
| Align Center      | `0x1B 0x61 0x01`         | Centraliza texto         |
| Align Left        | `0x1B 0x61 0x00`         | Alinha à esquerda        |
| Bold On           | `0x1B 0x45 0x01`         | Negrito                  |
| Bold Off          | `0x1B 0x45 0x00`         | Remove negrito           |
| Double Size On    | `0x1D 0x21 0x11`         | Texto 2x                 |
| Cut Paper         | `0x1D 0x56 0x42 0x00`    | Corta papel              |
| Line Feed         | `0x0A`                   | Pula linha               |

---

### Platform Channels

Ponte entre Flutter (Dart) e código nativo Android/iOS. Use quando plugins Flutter não cobrem a funcionalidade desejada ou ao integrar SDKs de fabricantes.

**Tipos de canal:**

| Tipo              | Uso                                                       |
| ----------------- | --------------------------------------------------------- |
| `MethodChannel`   | Chamada síncrona Dart → nativo → resposta                 |
| `EventChannel`    | Stream contínuo nativo → Dart (sensores, eventos)         |
| `BasicMessageChannel` | Mensagens bidirecionais com codec customizado         |

**Usos comuns:** bateria, sensores nativos, câmera personalizada, SDKs de hardware específicos.

---

### Isolates

Forma de processamento paralelo no Dart. Cada Isolate tem sua própria memória — não compartilham estado diretamente. Comunicação via `SendPort` / `ReceivePort`.

**Quando usar Isolates:**

| Situação                                         | Usar Isolate? |
| ------------------------------------------------ | ------------- |
| Parse de JSON pequeno                            | Não           |
| Parse de JSON com 10.000+ registros              | Sim           |
| Stream BLE com alta frequência de dados          | Sim           |
| Criptografia ou compressão de payloads           | Sim           |
| Operação de rede simples                         | Não           |

**Padrão básico com `compute`:**

```dart
Future<List<NfcAction>> parsePayloadList(String rawJson) async {
  return compute(_parseInBackground, rawJson);
}

List<NfcAction> _parseInBackground(String rawJson) {
  final list = jsonDecode(rawJson) as List;
  return list.map((e) => NfcAction.fromJson(e)).toList();
}
```

---

### Hive

Banco de dados local leve, baseado em pares chave-valor, com suporte a tipos customizados via `TypeAdapter`.

**Quando usar Hive vs SQLite:**

| Critério                        | Hive            | SQLite (drift/sqflite)      |
| ------------------------------- | --------------- | --------------------------- |
| Configuração                    | Simples         | Mais verbosa                |
| Queries complexas               | Limitado        | Poderoso                    |
| Performance em leituras simples | Excelente       | Boa                         |
| Tipagem customizada             | TypeAdapter     | Mapeamento manual           |
| Uso ideal                       | Cache, histórico| Dados relacionais complexos |

---

### Firebase / Supabase

Backend rápido para protótipos e produtos reais.

| Feature                   | Firebase             | Supabase                  |
| ------------------------- | -------------------- | ------------------------- |
| Banco de dados            | Firestore (NoSQL)    | PostgreSQL (relacional)   |
| Auth                      | Firebase Auth        | Supabase Auth (JWT)       |
| Tempo real                | Firestore listeners  | Realtime subscriptions    |
| Funções serverless        | Cloud Functions      | Edge Functions            |
| Open source               | Não                  | Sim                       |
| Preço free tier           | Generoso             | Generoso                  |

**Para o GymTag ou projetos NFC:** Supabase é recomendado por permitir queries SQL e joins entre tabelas (ex.: tags × usuários × eventos).

---

## Arquitetura Recomendada

### Estrutura de pastas

```text
lib/
├── core/
│   ├── errors/              ← classes de erro tipado
│   ├── permissions/         ← PermissionService centralizado
│   ├── platform/            ← Platform Channels
│   ├── routes/              ← go_router e rotas nomeadas
│   └── storage/             ← Hive init e box management
├── features/
│   ├── nfc/
│   │   ├── data/            ← NfcService, NfcPayloadParser
│   │   ├── domain/          ← NfcAction, NfcTagModel, NfcState
│   │   └── presentation/    ← NfcPage, widgets de estado
│   ├── bluetooth/
│   │   ├── data/            ← BleService
│   │   ├── domain/          ← BleDeviceModel, BleState
│   │   └── presentation/    ← BleScanPage, DeviceTile
│   ├── printer/
│   │   ├── data/            ← PrinterService, EscPosBuilder
│   │   ├── domain/          ← ReceiptModel
│   │   └── presentation/    ← PrinterPage, ReceiptPreview
│   ├── automation/
│   │   ├── data/            ← AutomationRepository
│   │   ├── domain/          ← AutomationRule, FlowExecutor
│   │   └── presentation/    ← AutomationPage, RuleCard
│   └── history/
│       ├── data/            ← HistoryService
│       ├── domain/          ← HistoryItem
│       └── presentation/    ← HistoryPage, HistoryFilter
└── main.dart
```

### Separação de responsabilidades

| Camada         | Responsabilidade                                            |
| -------------- | ----------------------------------------------------------- |
| `data`         | Acesso a APIs, NFC, BLE, banco local e integrações externas |
| `domain`       | Modelos, regras de negócio e casos de uso                   |
| `presentation` | Telas, estados reativos e interação com o usuário           |

### Responsabilidade por módulo

| Módulo       | Responsabilidade                                            |
| ------------ | ----------------------------------------------------------- |
| `nfc`        | Ler, escrever e interpretar tags NFC                        |
| `bluetooth`  | Buscar, conectar e trocar dados com dispositivos BLE        |
| `printer`    | Montar e enviar comandos para impressora térmica            |
| `automation` | Orquestrar ações disparadas por NFC, BLE ou regras internas |
| `history`    | Registrar eventos, leituras, execuções e falhas             |
| `platform`   | Centralizar chamadas nativas via Platform Channels          |
| `storage`    | Concentrar persistência local com Hive                      |

### Fluxo de dados NFC completo

```
Tag aproximada
    ↓
NfcService.startSession()
    ↓
NfcPayloadParser.parse(rawBytes)
    ↓
NfcAction.fromJson(payload)
    ↓
NfcActionExecutor.execute(action)
    ├── navigate → go_router.push(screen)
    ├── api_call → Repository.getById(id)
    ├── ble_command → BleService.write(command)
    ├── print → PrinterService.print(receipt)
    └── register_event → HistoryService.save(event)
```

---

## Stack Recomendada

| Tecnologia           | Pacote / Ferramenta                          | Versão estável |
| -------------------- | -------------------------------------------- | -------------- |
| NFC                  | `nfc_manager`                                | ^3.5.0         |
| Bluetooth BLE        | `flutter_blue_plus`                          | ^1.32.12       |
| Armazenamento local  | `hive` + `hive_flutter`                      | ^2.2.3         |
| Backend              | Supabase ou Firebase                         | —              |
| Navegação            | `go_router`                                  | ^14.2.0        |
| Permissões           | `permission_handler`                         | ^11.3.1        |
| Geração de código    | `hive_generator` + `build_runner`            | —              |
| Impressora térmica   | Pacote conforme modelo do hardware           | —              |
| Integrações nativas  | Platform Channels                            | —              |
| Processamento pesado | Isolates / `compute`                         | —              |

---

## Hardware Necessário

| Item                       | Por quê                                  | Custo estimado |
| -------------------------- | ---------------------------------------- | -------------- |
| Tags / cartões NFC         | Simular usuários, comandos e objetos     | R$ 20–50       |
| Tags NFC adesivas          | Fixar em equipamentos ou objetos reais   | R$ 15–40       |
| ESP32                      | Criar seu próprio dispositivo BLE        | R$ 30–50       |
| Impressora térmica BT 58mm | Imprimir comprovantes reais              | R$ 80–150      |
| Celular Android físico     | Testar NFC e BLE (emulador não funciona) | —              |

**Kit básico:** tags NFC + ESP32 + impressora simples → R$ 150–250
**Kit ideal:** tags em cartão e adesivo + ESP32 com sensores + impressora melhor → R$ 300–500

### Estratégia com 5 cartões NFC

| Cartão | Uso sugerido              | Formato do payload          |
| ------ | ------------------------- | --------------------------- |
| 1      | Teste básico — texto      | Text Record NDEF            |
| 2      | Deep link                 | URI Record NDEF             |
| 3      | Ação JSON — navegar       | External Type com JSON      |
| 4      | Ação JSON — registrar     | External Type com JSON      |
| 5      | Experimentos livres       | Qualquer                    |

**Conteúdo exato de cada cartão:**

**Cartão 1 — Teste básico (Text Record NDEF)**

Registro NDEF Well-Known tipo `T` (texto puro). Serve só para validar que a gravação/leitura funciona.

```
Hello NFC Lab
```

**Cartão 2 — Deep link (URI Record NDEF)**

Registro NDEF Well-Known tipo `U` (URI).

```
https://devicehub.app/nivel/2
```

**Cartão 3 — Ação JSON: navegar (External Type com JSON)**

Payload consumido pelo `NfcPayloadParser`, com `action: "open_screen"`. O campo `screen` aceita qualquer rota válida de `Nivel` (`base`, `nfc`, `actions`, `history`, `ble`, `backend`, `print`, `native`).

```json
{"version": 1,"type": "action","action": "open_screen","screen": "history","params": {}}
```

**Cartão 4 — Ação JSON: registrar (External Type com JSON)**

Mesmo formato, com `action: "register_event"`. Salva um evento no histórico local via `HistoryService.saveEvent`.

```json
{"version": 1,"type": "action","action": "register_event","params": {"label": "Check-in balcão","category": "checkin"}}
```

**Cartão 5 — Experimentos livres**

Qualquer conteúdo — texto, URI ou JSON propositalmente malformado, para testar os estados de erro do parser (`ParseFailure` quando falta `action` ou `version` é inválida).

### Recomendações de tag por caso de uso

| Caso de uso                  | Tag recomendada | Motivo                          |
| ---------------------------- | --------------- | ------------------------------- |
| Identificação de equipamento | NTAG213         | Barata, 144 bytes é suficiente  |
| Payload JSON com campos extra| NTAG215         | 504 bytes, margem confortável   |
| Controle de acesso           | Mifare Classic  | Suporte a autenticação nativa   |
| Adesivo em superfície metálica| NFC com ferrite | Funciona sobre metal            |

---

## Roadmap por Níveis

### Nível 1 — Base Flutter para Hardware

**Objetivo:** criar um app Flutter organizado por features, preparado para NFC, BLE e histórico local.

```bash
flutter create flutter_hardware_lab
cd flutter_hardware_lab
```

```yaml
# pubspec.yaml
dependencies:
  flutter:
    sdk: flutter
  permission_handler: ^11.3.1
  hive: ^2.2.3
  hive_flutter: ^1.1.0
  go_router: ^14.2.0

dev_dependencies:
  hive_generator: ^2.0.1
  build_runner: ^2.4.9
```

**Serviço de permissões centralizado:**

```dart
import 'package:permission_handler/permission_handler.dart';

class PermissionService {
  Future<bool> requestBluetoothPermissions() async {
    final statuses = await [
      Permission.bluetoothScan,
      Permission.bluetoothConnect,
      Permission.location,
    ].request();
    return statuses.values.every((s) => s.isGranted);
  }

  Future<bool> requestStoragePermission() async {
    return (await Permission.storage.request()).isGranted;
  }
}
```

**`AndroidManifest.xml` — permissões necessárias:**

```xml
<uses-permission android:name="android.permission.NFC" />
<uses-permission android:name="android.permission.BLUETOOTH_SCAN"
    android:usesPermissionFlags="neverForLocation" />
<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />

<uses-feature android:name="android.hardware.nfc" android:required="false" />
```

**Resultado esperado:** app rodando no celular físico, estrutura por features, tela Home com cards para NFC, Bluetooth, Histórico, Impressora e Platform Channel.

---

### Nível 2 — NFC Playground

**Objetivo:** dominar leitura e escrita de tags NFC no padrão NDEF, tratando todos os estados possíveis da sessão.

```yaml
dependencies:
  nfc_manager: ^3.5.0
```

**Estrutura:**

```text
lib/features/nfc/
├── data/nfc_service.dart
├── domain/nfc_tag_model.dart
├── domain/nfc_state.dart
└── presentation/nfc_playground_page.dart
```

**Estado da sessão NFC:**

```dart
enum NfcSessionState { idle, scanning, done, error }

class NfcState {
  final NfcSessionState session;
  final String? payload;
  final String? errorMessage;

  const NfcState({
    required this.session,
    this.payload,
    this.errorMessage,
  });

  factory NfcState.idle() => const NfcState(session: NfcSessionState.idle);
  factory NfcState.scanning() => const NfcState(session: NfcSessionState.scanning);
  factory NfcState.done(String payload) =>
      NfcState(session: NfcSessionState.done, payload: payload);
  factory NfcState.error(String message) =>
      NfcState(session: NfcSessionState.error, errorMessage: message);
}
```

**Serviço NFC com extração de payload NDEF:**

```dart
import 'dart:convert';
import 'package:nfc_manager/nfc_manager.dart';

class NfcService {
  Future<NfcAvailability> checkAvailability() =>
      NfcManager.instance.checkAvailability();

  Future<bool> isAvailable() async {
    return (await checkAvailability()) == NfcAvailability.enabled;
  }

  Future<void> startReading({
    required void Function(String payload) onTagRead,
    required void Function(String error) onError,
  }) async {
    final availability = await checkAvailability();
    if (availability != NfcAvailability.enabled) {
      onError(_availabilityMessage(availability));
      return;
    }

    await NfcManager.instance.startSession(
      alertMessageIos: 'Aproxime a tag NFC.',
      onSessionErrorIos: (e) => onError(e.toString()),
      onDiscovered: (tag) async {
        try {
          final payload = _extractNdefPayload(tag);
          onTagRead(payload);
          await stopReading(alertMessageIos: 'Leitura concluída.');
        } catch (e) {
          onError(e.toString());
          await stopReading(errorMessageIos: e.toString());
        }
      },
    );
  }

  String _extractNdefPayload(NfcTag tag) {
    final ndef = Ndef.from(tag);
    if (ndef == null) throw Exception('Tag não suporta NDEF.');

    final message = ndef.cachedMessage;
    if (message == null || message.records.isEmpty) {
      throw Exception('Tag NDEF vazia.');
    }

    final record = message.records.first;
    final bytes = record.payload;

    // Text Record: primeiro byte é o comprimento do código de idioma
    if (record.typeNameFormat == NdefTypeNameFormat.nfcWellknown &&
        String.fromCharCodes(record.type) == 'T') {
      final langLength = bytes[0] & 0x3F;
      return utf8.decode(bytes.sublist(1 + langLength));
    }

    // URI Record
    if (record.typeNameFormat == NdefTypeNameFormat.nfcWellknown &&
        String.fromCharCodes(record.type) == 'U') {
      const prefixes = ['', 'http://www.', 'https://www.', 'https://', 'http://'];
      final prefix = bytes[0] < prefixes.length ? prefixes[bytes[0]] : '';
      return prefix + utf8.decode(bytes.sublist(1));
    }

    // External / raw
    return utf8.decode(bytes);
  }

  Future<void> writeText(String text) async {
    await NfcManager.instance.startSession(
      alertMessageIos: 'Aproxime a tag para gravar.',
      onDiscovered: (tag) async {
        final ndef = Ndef.from(tag);
        if (ndef == null || !ndef.isWritable) {
          throw Exception('Tag não suporta escrita NDEF.');
        }
        final message = NdefMessage([NdefRecord.createText(text)]);
        await ndef.write(message);
        await stopReading(alertMessageIos: 'Gravação concluída.');
      },
    );
  }

  Future<void> writeUri(Uri uri) async {
    await NfcManager.instance.startSession(
      alertMessageIos: 'Aproxime a tag para gravar.',
      onDiscovered: (tag) async {
        final ndef = Ndef.from(tag);
        if (ndef == null || !ndef.isWritable) {
          throw Exception('Tag não suporta escrita NDEF.');
        }
        final message = NdefMessage([NdefRecord.createUri(uri)]);
        await ndef.write(message);
        await stopReading(alertMessageIos: 'URL gravada.');
      },
    );
  }

  Future<void> stopReading({
    String? alertMessageIos,
    String? errorMessageIos,
  }) async {
    try {
      await NfcManager.instance.stopSession(
        alertMessageIos: alertMessageIos,
        errorMessageIos: errorMessageIos,
      );
    } catch (_) {}
  }

  String _availabilityMessage(NfcAvailability a) => switch (a) {
        NfcAvailability.enabled => 'NFC disponível.',
        NfcAvailability.disabled => 'NFC desativado. Ative nas configurações.',
        NfcAvailability.unsupported => 'Este dispositivo não suporta NFC.',
      };
}
```

**Tela NFC com estados distintos:**

```dart
class NfcPlaygroundPage extends StatefulWidget {
  const NfcPlaygroundPage({super.key});

  @override
  State<NfcPlaygroundPage> createState() => _NfcPlaygroundPageState();
}

class _NfcPlaygroundPageState extends State<NfcPlaygroundPage> {
  final _nfcService = NfcService();
  NfcState _state = NfcState.idle();

  Future<void> _startReading() async {
    final available = await _nfcService.isAvailable();
    if (!available) {
      setState(() => _state = NfcState.error('NFC não disponível.'));
      return;
    }
    setState(() => _state = NfcState.scanning());
    await _nfcService.startReading(
      onTagRead: (payload) => setState(() => _state = NfcState.done(payload)),
      onError: (err) => setState(() => _state = NfcState.error(err)),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('NFC Playground')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            _buildStateWidget(),
            const SizedBox(height: 24),
            if (_state.session != NfcSessionState.scanning)
              ElevatedButton(
                onPressed: _startReading,
                child: const Text('Ler tag NFC'),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildStateWidget() {
    return switch (_state.session) {
      NfcSessionState.idle => const Text('Aguardando leitura NFC...'),
      NfcSessionState.scanning => const Text('Aproxime a tag NFC...'),
      NfcSessionState.done => Text('Payload: ${_state.payload}'),
      NfcSessionState.error => Text(
          'Erro: ${_state.errorMessage}',
          style: const TextStyle(color: Colors.red),
        ),
    };
  }
}
```

**Resultado esperado:** ler e escrever tags NFC (texto, URL, JSON), ver payload bruto, tratar todos os estados com UI específica por estado.

---

### Nível 3 — NFC com JSON Tipado e Ações

**Objetivo:** transformar a tag NFC em um comando tipado para o app, com suporte a múltiplos tipos de ação.

**Payload na tag:**

```json
{
  "version": 1,
  "type": "action",
  "action": "open_screen",
  "screen": "history",
  "params": {}
}
```

**Tipos de ação suportados:**

| Ação             | Descrição                               | Parâmetros            |
| ---------------- | --------------------------------------- | --------------------- |
| `open_screen`    | Navega para uma tela do app             | `screen`, `params`    |
| `register_event` | Salva evento no histórico local         | `label`, `category`   |
| `api_call`       | Consulta backend com o ID da tag        | `endpoint`, `id`      |
| `ble_command`    | Envia comando para dispositivo BLE      | `deviceId`, `command` |
| `print_receipt`  | Monta e imprime comprovante             | `template`, `data`    |

**Modelo de ação:**

```dart
class NfcAction {
  final int version;
  final String type;
  final String action;
  final Map<String, dynamic> params;

  const NfcAction({
    required this.version,
    required this.type,
    required this.action,
    this.params = const {},
  });

  factory NfcAction.fromJson(Map<String, dynamic> json) {
    return NfcAction(
      version: json['version'] as int? ?? 1,
      type: json['type'] as String,
      action: json['action'] as String,
      params: (json['params'] as Map<String, dynamic>?) ?? {},
    );
  }

  String? get screen => params['screen'] as String?;
  String? get deviceId => params['deviceId'] as String?;
  String? get command => params['command'] as String?;
  String? get id => params['id'] as String?;
}
```

**Parser com validação:**

```dart
import 'dart:convert';

sealed class ParseResult {}
class ParseSuccess extends ParseResult { final NfcAction action; ParseSuccess(this.action); }
class ParseFailure extends ParseResult { final String message; ParseFailure(this.message); }

class NfcPayloadParser {
  ParseResult parse(String raw) {
    try {
      final json = jsonDecode(raw) as Map<String, dynamic>;
      if (!json.containsKey('action')) return ParseFailure('Campo "action" ausente.');
      if ((json['version'] as int? ?? 0) < 1) return ParseFailure('Versão de payload inválida.');
      return ParseSuccess(NfcAction.fromJson(json));
    } on FormatException {
      return ParseFailure('Payload não é JSON válido.');
    } catch (e) {
      return ParseFailure('Erro ao interpretar payload: $e');
    }
  }
}
```

**Executor de ações com `BuildContext`:**

```dart
class NfcActionExecutor {
  final GoRouter router;
  final HistoryService historyService;
  final BleService bleService;
  final PrinterService printerService;

  const NfcActionExecutor({
    required this.router,
    required this.historyService,
    required this.bleService,
    required this.printerService,
  });

  Future<void> execute(NfcAction action) async {
    switch (action.action) {
      case 'open_screen':
        final screen = action.screen;
        if (screen != null) router.push('/$screen');

      case 'register_event':
        await historyService.saveEvent({
          'source': 'nfc',
          'action': action.action,
          'params': action.params,
          'timestamp': DateTime.now().toIso8601String(),
        });

      case 'ble_command':
        final deviceId = action.deviceId;
        final command = action.command;
        if (deviceId != null && command != null) {
          await bleService.writeCommand(deviceId: deviceId, command: command);
        }

      case 'print_receipt':
        await printerService.printFromTemplate(
          template: action.params['template'] as String? ?? 'default',
          data: action.params['data'] as Map<String, dynamic>? ?? {},
        );

      default:
        throw Exception('Ação NFC não suportada: ${action.action}');
    }
  }
}
```

**Resultado esperado:** ler tag → extrair JSON validado → converter para objeto Dart tipado → executar ação correta (navegar, registrar, chamar BLE, imprimir).

---

### Nível 4 — Histórico Local com Hive

**Objetivo:** salvar todas as leituras NFC localmente com TypeAdapter gerado, filtrar por categoria e exibir em lista.

**Modelo com TypeAdapter:**

```dart
import 'package:hive/hive.dart';

part 'history_item.g.dart'; // gerado pelo build_runner

@HiveType(typeId: 0)
class HistoryItem extends HiveObject {
  @HiveField(0) final String id;
  @HiveField(1) final String source;    // 'nfc' | 'ble' | 'api' | 'print'
  @HiveField(2) final String action;
  @HiveField(3) final String rawPayload;
  @HiveField(4) final DateTime createdAt;
  @HiveField(5) final bool success;
  @HiveField(6) final String? errorMessage;

  HistoryItem({
    required this.id,
    required this.source,
    required this.action,
    required this.rawPayload,
    required this.createdAt,
    required this.success,
    this.errorMessage,
  });
}
```

**Gerar o TypeAdapter:**

```bash
dart run build_runner build --delete-conflicting-outputs
```

**Serviço de histórico:**

```dart
import 'package:hive/hive.dart';
import 'package:uuid/uuid.dart';

class HistoryService {
  static const String _boxName = 'history';

  Future<Box<HistoryItem>> _box() => Hive.openBox<HistoryItem>(_boxName);

  Future<void> saveEvent({
    required String source,
    required String action,
    required String rawPayload,
    required bool success,
    String? errorMessage,
  }) async {
    final box = await _box();
    await box.add(HistoryItem(
      id: const Uuid().v4(),
      source: source,
      action: action,
      rawPayload: rawPayload,
      createdAt: DateTime.now(),
      success: success,
      errorMessage: errorMessage,
    ));
  }

  Future<List<HistoryItem>> getAll() async {
    final box = await _box();
    return box.values.toList().reversed.toList();
  }

  Future<List<HistoryItem>> getBySource(String source) async {
    final all = await getAll();
    return all.where((e) => e.source == source).toList();
  }

  Future<void> clear() async => (await _box()).clear();
}
```

**Inicializar Hive no `main.dart`:**

```dart
import 'package:flutter/material.dart';
import 'package:hive_flutter/hive_flutter.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Hive.initFlutter();
  Hive.registerAdapter(HistoryItemAdapter()); // gerado pelo build_runner
  runApp(const MyApp());
}
```

**Tela de histórico com filtros:**

```dart
class HistoryPage extends StatefulWidget {
  const HistoryPage({super.key});

  @override
  State<HistoryPage> createState() => _HistoryPageState();
}

class _HistoryPageState extends State<HistoryPage> {
  final _service = HistoryService();
  final List<String> _filters = ['todos', 'nfc', 'ble', 'api', 'print'];
  String _activeFilter = 'todos';
  List<HistoryItem> _items = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final items = _activeFilter == 'todos'
        ? await _service.getAll()
        : await _service.getBySource(_activeFilter);
    setState(() => _items = items);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Histórico')),
      body: Column(
        children: [
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: _filters.map((f) {
                return Padding(
                  padding: const EdgeInsets.all(4),
                  child: FilterChip(
                    label: Text(f),
                    selected: _activeFilter == f,
                    onSelected: (_) {
                      setState(() => _activeFilter = f);
                      _load();
                    },
                  ),
                );
              }).toList(),
            ),
          ),
          Expanded(
            child: ListView.builder(
              itemCount: _items.length,
              itemBuilder: (context, i) {
                final item = _items[i];
                return ListTile(
                  leading: Icon(item.success ? Icons.check_circle : Icons.error,
                      color: item.success ? Colors.green : Colors.red),
                  title: Text(item.action),
                  subtitle: Text('${item.source} · ${item.createdAt}'),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
```

**Resultado esperado:** histórico com TypeAdapter tipado, filtro por categoria, data/hora, payload e resultado da execução, com limpeza total disponível.

---

### Nível 5 — Bluetooth BLE com ESP32

**Objetivo:** criar comunicação bidirecional entre Flutter e um dispositivo BLE, com reconexão automática e streams de notificação.

```yaml
dependencies:
  flutter_blue_plus: ^1.32.12
```

**Estrutura:**

```text
lib/features/bluetooth/
├── data/ble_service.dart
├── domain/ble_device_model.dart
├── domain/ble_state.dart
└── presentation/ble_scan_page.dart
```

**Modelo de dispositivo BLE:**

```dart
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

enum SignalStrength { strong, medium, weak, veryWeak }

class BleDeviceModel {
  final BluetoothDevice device;
  final int rssi;
  final bool isConnected;

  const BleDeviceModel({
    required this.device,
    required this.rssi,
    required this.isConnected,
  });

  String get displayName =>
      device.platformName.isNotEmpty ? device.platformName : 'Dispositivo sem nome';

  SignalStrength get signal {
    if (rssi > -60) return SignalStrength.strong;
    if (rssi > -75) return SignalStrength.medium;
    if (rssi > -90) return SignalStrength.weak;
    return SignalStrength.veryWeak;
  }
}
```

**Serviço BLE com reconexão e streams:**

```dart
import 'dart:async';
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

class BleService {
  final Map<String, StreamSubscription> _subscriptions = {};

  Stream<List<ScanResult>> get scanResults => FlutterBluePlus.scanResults;
  Stream<bool> get isScanning => FlutterBluePlus.isScanning;

  Future<void> startScan({Duration timeout = const Duration(seconds: 5)}) async {
    await FlutterBluePlus.startScan(timeout: timeout);
  }

  Future<void> stopScan() => FlutterBluePlus.stopScan();

  Future<void> connect(BluetoothDevice device) async {
    await device.connect(autoConnect: false);
    _subscriptions[device.remoteId.str] = device.connectionState.listen((state) {
      if (state == BluetoothConnectionState.disconnected) {
        Future.delayed(const Duration(seconds: 3), () {
          if (device.isDisconnected) device.connect(autoConnect: false);
        });
      }
    });
  }

  Future<void> disconnect(BluetoothDevice device) async {
    _subscriptions[device.remoteId.str]?.cancel();
    _subscriptions.remove(device.remoteId.str);
    await device.disconnect();
  }

  Future<List<BluetoothService>> discoverServices(BluetoothDevice device) =>
      device.discoverServices();

  Future<String> readCharacteristic(BluetoothCharacteristic c) async {
    final bytes = await c.read();
    return String.fromCharCodes(bytes);
  }

  Future<void> writeCharacteristic(
    BluetoothCharacteristic c,
    String data,
  ) async {
    await c.write(data.codeUnits);
  }

  Future<void> writeCommand({
    required String deviceId,
    required String command,
  }) async {
    final device = FlutterBluePlus.connectedDevices
        .firstWhere((d) => d.remoteId.str == deviceId);
    final services = await device.discoverServices();
    for (final service in services) {
      for (final char in service.characteristics) {
        if (char.properties.write) {
          await char.write(command.codeUnits);
          return;
        }
      }
    }
    throw Exception('Nenhuma Characteristic gravável encontrada.');
  }

  Stream<String> notificationsStream(BluetoothCharacteristic c) async* {
    await c.setNotifyValue(true);
    await for (final bytes in c.onValueReceived) {
      yield String.fromCharCodes(bytes);
    }
  }

  void dispose() {
    for (final sub in _subscriptions.values) { sub.cancel(); }
    _subscriptions.clear();
  }
}
```

**Tela de scan com indicador de sinal:**

```dart
class BleScanPage extends StatefulWidget {
  const BleScanPage({super.key});

  @override
  State<BleScanPage> createState() => _BleScanPageState();
}

class _BleScanPageState extends State<BleScanPage> {
  final _ble = BleService();

  @override
  void initState() {
    super.initState();
    _ble.startScan();
  }

  @override
  void dispose() {
    _ble.stopScan();
    _ble.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('BLE Scanner')),
      body: StreamBuilder<List<ScanResult>>(
        stream: _ble.scanResults,
        builder: (context, snapshot) {
          final results = snapshot.data ?? [];
          return ListView.builder(
            itemCount: results.length,
            itemBuilder: (context, index) {
              final r = results[index];
              final model = BleDeviceModel(
                device: r.device,
                rssi: r.rssi,
                isConnected: r.device.isConnected,
              );
              return ListTile(
                leading: Icon(
                  Icons.bluetooth,
                  color: model.isConnected ? Colors.green : Colors.blue,
                ),
                title: Text(model.displayName),
                subtitle: Text('RSSI: ${model.rssi} dBm · ${model.signal.name}'),
                trailing: model.isConnected
                    ? const Icon(Icons.check_circle, color: Colors.green)
                    : null,
                onTap: () => _ble.connect(r.device),
              );
            },
          );
        },
      ),
    );
  }
}
```

**Resultado esperado:** escanear com indicador de sinal, conectar e desconectar, reconexão automática, leitura de Services e Characteristics, streams de notificação, integração com histórico Hive.

---

### Nível 6 — NFC + Backend

**Objetivo:** a tag armazena apenas um identificador — o app consulta o backend para obter dados reais, com fallback para cache local.

**Fluxo técnico:**

```text
Tag NFC lida
    ↓
App extrai { type, id }
    ↓
Repository.getById(type, id)
    ├── Tenta fetch no backend (Supabase/Firebase)
    │       ↓ success → salva no cache Hive
    │       ↓ failure → carrega do cache Hive
    ↓
App exibe dados reais
    ↓
HistoryService.saveEvent(success/failure)
```

**Repository com cache:**

```dart
import 'package:hive/hive.dart';

class EquipmentRepository {
  final SupabaseClient _supabase;
  static const _cacheBox = 'equipment_cache';

  EquipmentRepository(this._supabase);

  Future<Map<String, dynamic>> getById(String id) async {
    try {
      final response = await _supabase
          .from('equipments')
          .select()
          .eq('id', id)
          .single();
      await _saveToCache(id, response);
      return response;
    } catch (_) {
      final cached = await _loadFromCache(id);
      if (cached != null) return cached;
      rethrow;
    }
  }

  Future<void> _saveToCache(String id, Map<String, dynamic> data) async {
    final box = await Hive.openBox(_cacheBox);
    await box.put(id, data);
  }

  Future<Map<String, dynamic>?> _loadFromCache(String id) async {
    final box = await Hive.openBox(_cacheBox);
    return box.get(id) as Map<String, dynamic>?;
  }
}
```

**Modelo de equipamento (caso GymTag):**

```dart
class Equipment {
  final String id;
  final String name;
  final String type;
  final String description;
  final String? videoUrl;
  final List<String> muscleGroups;

  const Equipment({
    required this.id,
    required this.name,
    required this.type,
    required this.description,
    this.videoUrl,
    required this.muscleGroups,
  });

  factory Equipment.fromJson(Map<String, dynamic> json) => Equipment(
        id: json['id'] as String,
        name: json['name'] as String,
        type: json['type'] as String,
        description: json['description'] as String,
        videoUrl: json['video_url'] as String?,
        muscleGroups: List<String>.from(json['muscle_groups'] as List),
      );
}
```

**Resultado esperado:** tag guarda apenas ID → app consulta backend → exibe dados reais → fallback para cache offline → registra histórico com status da operação.

---

### Nível 7 — NFC + Impressora Térmica

**Objetivo:** ler tag NFC, registrar operação e imprimir comprovante via ESC/POS por Bluetooth.

**Fluxo:**

```text
Ler NFC → Interpretar ação → Buscar dados → Salvar histórico →
Montar comprovante → Enviar para impressora Bluetooth
```

**Builder de comprovante ESC/POS:**

```dart
class EscPosBuilder {
  final List<int> _buffer = [];

  EscPosBuilder init() {
    _buffer.addAll([0x1B, 0x40]); // ESC @
    return this;
  }

  EscPosBuilder center() {
    _buffer.addAll([0x1B, 0x61, 0x01]);
    return this;
  }

  EscPosBuilder left() {
    _buffer.addAll([0x1B, 0x61, 0x00]);
    return this;
  }

  EscPosBuilder bold(bool on) {
    _buffer.addAll([0x1B, 0x45, on ? 0x01 : 0x00]);
    return this;
  }

  EscPosBuilder doubleSize(bool on) {
    _buffer.addAll([0x1D, 0x21, on ? 0x11 : 0x00]);
    return this;
  }

  EscPosBuilder text(String line) {
    _buffer.addAll('$line\n'.codeUnits);
    return this;
  }

  EscPosBuilder divider() {
    _buffer.addAll('${'─' * 32}\n'.codeUnits);
    return this;
  }

  EscPosBuilder row(String label, String value) {
    final space = 32 - label.length - value.length;
    final padding = space > 0 ? ' ' * space : ' ';
    return text('$label$padding$value');
  }

  EscPosBuilder cut() {
    _buffer.addAll([0x1D, 0x56, 0x42, 0x00]);
    return this;
  }

  List<int> build() => List.unmodifiable(_buffer);
}
```

**Serviço de impressora:**

```dart
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

class PrinterService {
  BluetoothDevice? _device;

  Future<void> connect(BluetoothDevice device) async {
    await device.connect();
    _device = device;
  }

  Future<void> printNfcReceipt({
    required String type,
    required String id,
    required String name,
    required bool success,
  }) async {
    final now = DateTime.now();
    final bytes = EscPosBuilder()
        .init()
        .center()
        .bold(true)
        .doubleSize(true)
        .text('NFC LAB')
        .doubleSize(false)
        .bold(false)
        .divider()
        .left()
        .row('Tipo:', type)
        .row('ID:', id)
        .row('Nome:', name)
        .row('Status:', success ? 'OK' : 'FALHA')
        .divider()
        .row('Data:', '${now.day}/${now.month}/${now.year}')
        .row('Hora:', '${now.hour}:${now.minute.toString().padLeft(2, '0')}')
        .divider()
        .center()
        .text('Powered by GymTag')
        .text('')
        .cut()
        .build();

    await _sendBytes(bytes);
  }

  Future<void> printFromTemplate({
    required String template,
    required Map<String, dynamic> data,
  }) async {
    // Implementar templates customizados
  }

  Future<void> _sendBytes(List<int> bytes) async {
    if (_device == null) throw Exception('Impressora não conectada.');
    final services = await _device!.discoverServices();
    for (final service in services) {
      for (final char in service.characteristics) {
        if (char.properties.write || char.properties.writeWithoutResponse) {
          await char.write(bytes, withoutResponse: char.properties.writeWithoutResponse);
          return;
        }
      }
    }
    throw Exception('Nenhuma Characteristic de escrita encontrada.');
  }
}
```

**Preview de comprovante na tela:**

```dart
class ReceiptPreview extends StatelessWidget {
  final String type;
  final String id;
  final String name;
  final bool success;

  const ReceiptPreview({
    super.key,
    required this.type,
    required this.id,
    required this.name,
    required this.success,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      color: Colors.white,
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          const Text('NFC LAB',
              style: TextStyle(fontFamily: 'Courier', fontWeight: FontWeight.bold, fontSize: 18, color: Colors.black)),
          const Divider(color: Colors.black45),
          _row('Tipo:', type),
          _row('ID:', id),
          _row('Nome:', name),
          _row('Status:', success ? 'OK' : 'FALHA'),
          const Divider(color: Colors.black45),
          Text(
            DateTime.now().toString().substring(0, 16),
            style: const TextStyle(fontFamily: 'Courier', fontSize: 11, color: Colors.black54),
          ),
        ],
      ),
    );
  }

  Widget _row(String label, String value) => Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontFamily: 'Courier', color: Colors.black)),
          Text(value, style: const TextStyle(fontFamily: 'Courier', color: Colors.black)),
        ],
      );
}
```

**Resultado esperado:** montar comprovante com ESC/POS, exibir preview em tela antes de imprimir, enviar para impressora BT, tratar falha de conexão.

---

### Nível 8 — Platform Channel

**Objetivo:** chamar código nativo Android a partir do Flutter, e criar um EventChannel para stream contínuo.

**Dart — MethodChannel e EventChannel:**

```dart
import 'package:flutter/services.dart';

class NativeDeviceService {
  static const _channel = MethodChannel('hardware_lab/device');
  static const _events = EventChannel('hardware_lab/events');

  Future<int> getBatteryLevel() async {
    final result = await _channel.invokeMethod<int>('getBatteryLevel');
    return result ?? 0;
  }

  Future<Map<String, dynamic>> getDeviceInfo() async {
    final result = await _channel.invokeMethod<Map>('getDeviceInfo');
    return Map<String, dynamic>.from(result ?? {});
  }

  Stream<Map<String, dynamic>> nfcTagStream() {
    return _events.receiveBroadcastStream().map(
          (e) => Map<String, dynamic>.from(e as Map),
        );
  }
}
```

**Android Kotlin — `MainActivity.kt`:**

```kotlin
package com.example.flutter_hardware_lab

import android.content.Context
import android.os.BatteryManager
import android.os.Build
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.EventChannel
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    private val METHOD_CHANNEL = "hardware_lab/device"
    private val EVENT_CHANNEL  = "hardware_lab/events"

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)

        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, METHOD_CHANNEL)
            .setMethodCallHandler { call, result ->
                when (call.method) {
                    "getBatteryLevel" -> {
                        val bm = getSystemService(Context.BATTERY_SERVICE) as BatteryManager
                        result.success(bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY))
                    }
                    "getDeviceInfo" -> {
                        result.success(mapOf(
                            "model" to Build.MODEL,
                            "manufacturer" to Build.MANUFACTURER,
                            "sdk" to Build.VERSION.SDK_INT,
                            "release" to Build.VERSION.RELEASE,
                        ))
                    }
                    else -> result.notImplemented()
                }
            }

        EventChannel(flutterEngine.dartExecutor.binaryMessenger, EVENT_CHANNEL)
            .setStreamHandler(object : EventChannel.StreamHandler {
                private var sink: EventChannel.EventSink? = null

                override fun onListen(args: Any?, events: EventChannel.EventSink?) {
                    sink = events
                    // Aqui você integraria com NfcAdapter.ReaderCallback nativo
                }

                override fun onCancel(args: Any?) { sink = null }
            })
    }
}
```

**Resultado esperado:** MethodChannel para dados síncronos (bateria, info do dispositivo), EventChannel para stream nativo contínuo, base para integrar SDKs de hardware externos.

---

## Projetos Sugeridos

| Nível            | Projeto                    | Tecnologias principais                  |
| ---------------- | -------------------------- | --------------------------------------- |
| Iniciante        | NFC Playground             | NFC, leitura/escrita, estados de sessão |
| Iniciante        | BLE Scanner                | Bluetooth BLE, RSSI, reconexão          |
| Intermediário    | NFC Actions                | NFC, JSON tipado, parser, executor      |
| Intermediário    | Controle de Presença NFC   | NFC, backend, Hive, modo offline        |
| Intermediário    | App IoT com ESP32          | BLE, ESP32, streams, notificações       |
| Avançado         | NFC + Impressora Térmica   | NFC, BLE, ESC/POS, preview de recibo   |
| Avançado         | Controle de Acesso com API | NFC, backend, autenticação, cache       |
| Profissional     | GymTag — NFC OS            | NFC, BLE, backend, histórico, automação |

### Projeto destaque — GymTag / NFC OS

App onde o usuário aproxima uma tag NFC de um equipamento de academia e o app executa um fluxo completo:

```text
Encostar NFC no aparelho
    ↓
App identifica equipamento (type: gym_machine, id: leg_press_01)
    ↓
Busca ficha do equipamento no Supabase
    ↓
Exibe nome, músculos trabalhados e vídeo de execução
    ↓
Registra check-in no histórico local e no backend
    ↓
Imprime comprovante de treino (opcional)
    ↓
Envia comando BLE para painel do aparelho (opcional)
```

**Schema Supabase sugerido:**

```sql
create table equipments (
  id            text primary key,
  name          text not null,
  type          text not null,
  description   text,
  video_url     text,
  muscle_groups text[]
);

create table checkins (
  id           uuid default gen_random_uuid() primary key,
  equipment_id text references equipments(id),
  user_id      uuid references auth.users(id),
  created_at   timestamptz default now()
);
```

---

## Cuidados e Erros Comuns

### Cuidados gerais

1. Nunca grave informações sensíveis em tags NFC (CPF, senha, saldo).
2. Não use a tag para validar identidade ou permissão — use backend.
3. Sempre trate falhas de leitura NFC e perda de conexão BLE.
4. Teste com dispositivos físicos reais — emulador não suporta NFC/BLE.
5. Valide compatibilidade da impressora antes de estruturar o projeto.
6. Use backend para dados críticos; armazenamento local apenas como cache.
7. iOS possui mais restrições para NFC do que Android (apenas NFCNDEFReaderSession para leitura, sem escrita em todos os casos).
8. Nem todas as tags NFC permitem regravação (ex.: tags com lock bit ativado).

### Cuidados específicos por tecnologia

**NFC:**
- Sempre encerrar a sessão (`stopSession`) mesmo em caso de erro — sessão aberta bloqueia novas leituras.
- Verificar `ndef.isWritable` antes de tentar gravar.
- Versionar o payload JSON (`"version": 1`) para compatibilidade futura.
- Tratar o caso de tag com payload vazio ou sem suporte a NDEF.

**BLE:**
- Android 12+ requer `BLUETOOTH_SCAN` com flag `neverForLocation` se não usar localização.
- Sempre cancelar `StreamSubscription` no `dispose` da tela.
- BLE scan não funciona com a tela desligada sem permissão de background.
- Não fazer scan e conexão simultaneamente — pode causar instabilidade.

**Impressora:**
- Algumas impressoras esperam `writeWithoutResponse = true` para ESC/POS.
- Enviar bytes em chunks de no máximo 512 bytes para compatibilidade.
- Impressoras baratas podem não implementar o protocolo ESC/POS completo.

**Platform Channels:**
- Nunca chamar métodos nativos na thread principal de UI — use `CoroutineScope` ou `Handler` no Kotlin.
- Serializar apenas tipos primitivos e Maps entre Dart e nativo (sem objetos customizados diretamente).

### Erros comuns

- Armazenar dados críticos na tag em vez de usar ID + backend.
- Não versionar o payload JSON da tag.
- Ignorar permissões Android (NFC, Bluetooth, Location).
- Não tratar reconexão automática BLE.
- Misturar lógica de UI, leitura NFC e regra de negócio na mesma classe.
- Não encerrar sessão NFC após leitura — impede nova sessão.
- Usar impressora incompatível com o protocolo ESC/POS.
- Não testar em dispositivo físico real.

---

## Checklist Completo

### Flutter Base

- [ ] StatefulWidget e StatelessWidget
- [ ] Async/Await e Streams
- [ ] Tratamento de erros tipado (sealed classes)
- [ ] Permissões Android (manifest + permission_handler)
- [ ] Organização por features
- [ ] Separação entre data, domain e presentation
- [ ] Navegação com go_router

### NFC

- [ ] Validar disponibilidade NFC (enabled/disabled/unsupported)
- [ ] Iniciar e encerrar sessão NFC corretamente
- [ ] Ler tag — Text Record, URI Record, External Type
- [ ] Extrair payload NDEF com tratamento de encoding
- [ ] Escrever texto, URL e JSON na tag
- [ ] Verificar `isWritable` antes de gravar
- [ ] Interpretar payload estruturado com parser validado
- [ ] Executar ação a partir da tag
- [ ] Tratar todos os estados: idle, scanning, done, error
- [ ] Versionar payload com campo `version`

### Hive

- [ ] Inicializar Hive no main.dart
- [ ] Criar TypeAdapter com `@HiveType` e `@HiveField`
- [ ] Gerar adapter com build_runner
- [ ] Registrar adapter antes de `runApp`
- [ ] Criar e abrir box tipado
- [ ] Salvar, listar, filtrar e atualizar eventos
- [ ] Implementar limpeza de histórico

### Bluetooth BLE

- [ ] Solicitar permissões (BLUETOOTH_SCAN, BLUETOOTH_CONNECT, LOCATION)
- [ ] Fazer scan e listar dispositivos com RSSI
- [ ] Conectar e desconectar
- [ ] Descobrir Services e Characteristics
- [ ] Ler dados de Characteristic
- [ ] Escrever comandos em Characteristic
- [ ] Escutar notificações via stream
- [ ] Implementar reconexão automática
- [ ] Cancelar subscriptions no dispose
- [ ] Integrar dados BLE com histórico Hive

### Backend

- [ ] Criar tabelas no Supabase (ou coleções no Firebase)
- [ ] Consultar dados por ID da tag
- [ ] Implementar cache local com Hive
- [ ] Tratar erro de rede com fallback para cache
- [ ] Sincronizar eventos offline quando voltar internet

### Impressora Térmica

- [ ] Escolher modelo compatível com ESC/POS
- [ ] Parear via Bluetooth
- [ ] Implementar EscPosBuilder com comandos de formatação
- [ ] Gerar e enviar recibo após leitura NFC
- [ ] Criar preview visual do recibo na tela
- [ ] Tratar falha de conexão e envio por chunks

### Platform Channel

- [ ] Criar MethodChannel no Dart
- [ ] Implementar handler no Android (Kotlin)
- [ ] Criar EventChannel para stream nativo
- [ ] Retornar tipos serializáveis (Map, List, primitivos)
- [ ] Tratar erros nativos com `result.error`
- [ ] Evoluir para integração com SDK externo

### Avançado

- [ ] Usar `compute` para parsing pesado em background
- [ ] Criar Isolate manual com SendPort/ReceivePort
- [ ] Processar stream BLE em isolate
- [ ] Criar automação multi-etapa configurável (NFC → BLE → API → impressão)
- [ ] Implementar fluxo offline-first completo

---

## Plano de Estudo Diário

### Semana 1 — Base e NFC

| Dia | Tarefa                                                                            |
| --- | --------------------------------------------------------------------------------- |
| 1   | Criar projeto, rodar no celular físico, criar tela Home com cards de módulos      |
| 2   | Estrutura `core` e `features`, adicionar go_router, criar rotas nomeadas          |
| 3   | Instalar `nfc_manager`, criar `NfcService`, validar disponibilidade NFC           |
| 4   | Ler primeira tag NFC, extrair payload NDEF, exibir estados (idle/scanning/done)   |
| 5   | Gravar texto, URL e JSON em tags; testar 5 cartões                                |
| 6   | Criar `NfcAction`, `NfcPayloadParser` validado e executor de ações               |
| 7   | Instalar Hive, criar TypeAdapter, salvar histórico; criar tela com filtros        |

### Semana 2 — Bluetooth

| Dia | Tarefa                                                                 |
| --- | ---------------------------------------------------------------------- |
| 8   | Instalar `flutter_blue_plus`, solicitar permissões, fazer scan com RSSI |
| 9   | Conectar a dispositivo, listar Services e Characteristics              |
| 10  | Ler dados de Characteristic, escrever comandos                         |
| 11  | Implementar stream de notificações e processar dados                   |
| 12  | Reconexão automática e cancelamento de subscriptions no dispose        |
| 13  | Integrar dados BLE com histórico Hive                                  |
| 14  | Projeto BLE: painel de monitoramento com ESP32 simulando sensor        |

### Semana 3 — Backend e Impressão

| Dia | Tarefa                                                                    |
| --- | ------------------------------------------------------------------------- |
| 15  | Criar projeto Supabase, tabelas `equipments` e `checkins`                 |
| 16  | Tag com ID → consulta no Supabase → exibir resultado na tela             |
| 17  | Cache offline com Hive, fallback e sincronização ao reconectar            |
| 18  | Criar `EscPosBuilder`, montar comprovante a partir de leitura NFC         |
| 19  | Parear impressora Bluetooth, enviar texto de teste por chunks             |
| 20  | Fluxo completo: NFC → backend → histórico → preview → impressão           |
| 21  | Refinar UX e tratar todos os erros do fluxo completo                      |

### Semana 4 — Avançado

| Dia | Tarefa                                                           |
| --- | ---------------------------------------------------------------- |
| 22  | Criar MethodChannel (bateria + info do dispositivo)              |
| 23  | Criar EventChannel para stream nativo contínuo                   |
| 24  | Usar `compute` para parsing de JSON pesado em background         |
| 25  | Criar automação configurável acionada por NFC                    |
| 26  | Fluxo multi-etapa: NFC → BLE → API → impressão                   |
| 27  | Revisão geral de arquitetura, separação de camadas e erros       |
| 28  | Documentar e versionar projeto final; escrever README do produto |

> **Regra prática:** a cada nova tecnologia, adicione uma feature isolada ao mesmo app em vez de criar projetos separados. Ao final das 4 semanas você terá um projeto real, coeso e portfólio-ready.
