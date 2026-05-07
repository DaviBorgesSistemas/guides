# 📱 Flutter Hardcore + NFC — Guia de Estudo e Implementação

## Índice

- [Visão Geral](#visao-geral)
- [Conceitos e Tecnologias](#conceitos-e-tecnologias)
- [Arquitetura Recomendada](#arquitetura-recomendada)
- [Stack Recomendada](#stack-recomendada)
- [Hardware Necessário](#hardware-necessario)
- [Roadmap por Níveis](#roadmap-por-niveis)
- [Projetos Sugeridos](#projetos-sugeridos)
- [Cuidados e Erros Comuns](#cuidados-e-erros-comuns)
- [Checklist Completo](#checklist-completo)
- [Plano de Estudo Diário](#plano-de-estudo-diario)

---

## Visão Geral

**Objetivo:** sair do Flutter básico e evoluir para integração real com hardware e sistema operacional, com foco especial em **NFC**, mas também cobrindo **Bluetooth BLE**, **impressora térmica**, **Platform Channels** e **Isolates**.

**Progressão:**

1. Fundamentos de Flutter aplicados a hardware.
2. Leitura e escrita de NFC.
3. Interpretação inteligente de tags usando JSON e ações.
4. Automação com fluxos dinâmicos.
5. Integração com sistemas reais e backend.
6. Evolução para produto escalável.

> **NFC + Flutter ainda é pouco explorado. Isso pode gerar uma vantagem competitiva real.**

---

## Conceitos e Tecnologias

### 📲 NFC

Comunicação por aproximação (geralmente até 4 cm). O celular funciona como leitor de tags NFC físicas.

**Princípio fundamental — regra de ouro:**

> A tag NFC **não deve armazenar dados críticos**. Ela deve conter apenas um identificador, tipo ou referência. O app resolve o restante consultando backend ou regras internas.

```json
// ✅ Correto — tag leve com referência
{ "type": "gym_machine", "id": "leg_press_01" }

// ❌ Errado — dados sensíveis na tag
{ "name": "João", "cpf": "123.456.789-00", "balance": 500.00 }
```

**Usos comuns:** controle de acesso, check-in, automação, navegação contextual, acionamento de fluxos.

---

### 🔵 Bluetooth BLE

Comunicação com dispositivos próximos de baixo consumo. Conceitos fundamentais: Device, Service, Characteristic, Stream de dados.

**Usos comuns:** IoT, sensores, ESP32, smartwatches, dispositivos externos.

**O que praticar:** scan, conexão/desconexão, descoberta de Services e Characteristics, leitura/escrita de dados, streams de notificação, reconexão automática.

---

### 🔌 ESP32

Microcontrolador configurável como periférico BLE. Ideal para criar seu próprio dispositivo de testes: simular sensores, receber comandos do app, prototipar automações.

---

### 🧾 Impressora Térmica

Impressão sem tinta baseada em calor, comunicação por Bluetooth, USB ou Wi-Fi.

**Usos comuns:** cupons, pedidos, etiquetas, comprovantes.

**O que praticar:** pareamento Bluetooth, envio de comandos, formatação de texto, impressão após ação NFC ou BLE.

---

### 🔌 Platform Channels

Ponte entre Flutter (Dart) e código nativo Android/iOS. Use quando plugins Flutter não cobrem a funcionalidade desejada ou ao integrar SDKs de fabricantes.

**Usos comuns:** bateria, sensores nativos, SDKs específicos, recursos do SO.

---

### 🧵 Isolates

Forma de processamento paralelo no Flutter. Use para evitar travamento da UI durante operações pesadas, streams contínuos ou processamento de payloads grandes.

---

### 💾 Hive

Banco de dados local leve, ideal para histórico de leituras NFC, cache de dados e configurações offline.

---

### ☁️ Firebase / Supabase

Backend rápido para protótipos: autenticação, consulta de dados vinculados a IDs NFC, registro de eventos, sincronização em nuvem.

---

## Arquitetura Recomendada

### Estrutura de pastas

```text
lib/
├── core/
│   ├── errors/
│   ├── permissions/
│   ├── platform/
│   ├── routes/
│   └── storage/
├── features/
│   ├── nfc/
│   │   ├── data/
│   │   ├── domain/
│   │   └── presentation/
│   ├── bluetooth/
│   │   ├── data/
│   │   ├── domain/
│   │   └── presentation/
│   ├── printer/
│   │   ├── data/
│   │   ├── domain/
│   │   └── presentation/
│   ├── automation/
│   │   ├── data/
│   │   ├── domain/
│   │   └── presentation/
│   └── history/
│       ├── data/
│       ├── domain/
│       └── presentation/
└── main.dart
```

### Separação de responsabilidades

| Camada         | Responsabilidade                                            |
| -------------- | ----------------------------------------------------------- |
| `data`         | Acesso a APIs, NFC, BLE, banco local e integrações externas |
| `domain`       | Regras de negócio e casos de uso                            |
| `presentation` | Telas, estados e interação com o usuário                    |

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

---

## Stack Recomendada

| Tecnologia           | Pacote / Ferramenta                          |
| -------------------- | -------------------------------------------- |
| NFC                  | `nfc_manager`                                |
| Bluetooth BLE        | `flutter_blue_plus`                          |
| Armazenamento local  | `hive` + `hive_flutter`                      |
| Backend              | Firebase ou Supabase                         |
| Navegação            | `go_router`                                  |
| Permissões           | `permission_handler`                         |
| Impressora térmica   | Pacote conforme modelo do hardware escolhido |
| Integrações nativas  | Platform Channels                            |
| Processamento pesado | Isolates                                     |

---

## Hardware Necessário

| Item                       | Por quê                                  | Custo estimado |
| -------------------------- | ---------------------------------------- | -------------- |
| Tags / cartões NFC         | Simular usuários, comandos e objetos     | R$ 20–50       |
| ESP32                      | Criar seu próprio dispositivo BLE        | R$ 30–50       |
| Impressora térmica BT 58mm | Imprimir comprovantes reais              | R$ 80–150      |
| Celular Android físico     | Testar NFC e BLE (emulador não funciona) | —              |

**Kit básico:** tags NFC + ESP32 + impressora simples → R$ 150–250
**Kit ideal:** tags em cartão e adesivo + ESP32 com sensores + impressora melhor → R$ 300–500

### Estratégia com 5 cartões NFC (fase inicial)

| Cartão | Uso sugerido        |
| ------ | ------------------- |
| 1      | Texto simples       |
| 2      | URL                 |
| 3      | JSON estruturado    |
| 4      | Identificação real  |
| 5      | Experimentos livres |

---

## Roadmap por Níveis

### 🟢 Nível 1 — Base Flutter para Hardware

**Objetivo:** criar um app Flutter organizado por features, preparado para NFC, BLE e histórico local.

```bash
flutter create flutter_hardware_lab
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
    final status = await Permission.storage.request();
    return status.isGranted;
  }
}
```

**Resultado esperado:** app rodando no celular físico, estrutura por features, tela Home com botões para NFC, Bluetooth, Histórico, Impressora e Platform Channel.

---

### 🟢 Nível 2 — NFC Playground

**Objetivo:** dominar leitura e escrita de tags NFC no padrão NDEF.

```yaml
dependencies:
  nfc_manager: ^3.5.0
```

**Estrutura:**

```text
lib/features/nfc/
├── data/nfc_service.dart
├── domain/nfc_tag_model.dart
└── presentation/nfc_playground_page.dart
```

**Serviço NFC:**

```dart
import 'package:nfc_manager/nfc_manager.dart';

class NfcService {
  Future<NfcAvailability> checkAvailability() async {
    return NfcManager.instance.checkAvailability();
  }

  Future<bool> isAvailable() async {
    final availability = await checkAvailability();
    return availability == NfcAvailability.enabled;
  }

  Future<void> startReading({
    required void Function(Map<String, dynamic>) onTagRead,
    required void Function(String) onError,
    Set<NfcPollingOption> pollingOptions = const {
      NfcPollingOption.iso14443,
    },
  }) async {
    try {
      final availability = await checkAvailability();

      if (availability != NfcAvailability.enabled) {
        onError(_getAvailabilityMessage(availability));
        return;
      }

      await NfcManager.instance.startSession(
        pollingOptions: pollingOptions,
        alertMessageIos: 'Aproxime a tag NFC do dispositivo.',
        onSessionErrorIos: (error) {
          onError(error.toString());
        },
        onDiscovered: (NfcTag tag) async {
          try {
            final data = tag.data;

            if (data is Map) {
              onTagRead(Map<String, dynamic>.from(data));
            } else {
              onError(
                'Formato de dados da tag NFC não suportado: ${data.runtimeType}',
              );
            }

            await stopReading(
              alertMessageIos: 'Tag NFC lida com sucesso.',
            );
          } catch (e) {
            onError(e.toString());

            await stopReading(
              errorMessageIos: e.toString(),
            );
          }
        },
      );
    } catch (e) {
      onError(e.toString());

      await stopReading(
        errorMessageIos: e.toString(),
      );
    }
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
    } catch (_) {
      // Evita quebrar o fluxo caso nenhuma sessão esteja ativa.
    }
  }

  String _getAvailabilityMessage(NfcAvailability availability) {
    switch (availability) {
      case NfcAvailability.enabled:
        return 'NFC disponível.';
      case NfcAvailability.disabled:
        return 'NFC suportado, mas desativado no dispositivo.';
      case NfcAvailability.unsupported:
        return 'NFC não suportado neste dispositivo.';
    }
  }
}
```

**Tela NFC:**

```dart
class NfcPlaygroundPage extends StatefulWidget {
  const NfcPlaygroundPage({super.key});

  @override
  State<NfcPlaygroundPage> createState() => _NfcPlaygroundPageState();
}

class _NfcPlaygroundPageState extends State<NfcPlaygroundPage> {
  final _nfcService = NfcService();
  String _status = 'Aguardando leitura NFC...';

  Future<void> _readTag() async {
    final available = await _nfcService.isAvailable();
    if (!available) {
      setState(() => _status = 'NFC não disponível neste dispositivo.');
      return;
    }
    setState(() => _status = 'Aproxime uma tag NFC.');
    await _nfcService.startReading(
      onTagRead: (data) => setState(() => _status = data.toString()),
      onError: (error) => setState(() => _status = 'Erro: $error'),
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
            Text(_status),
            const SizedBox(height: 24),
            ElevatedButton(onPressed: _readTag, child: const Text('Ler tag NFC')),
          ],
        ),
      ),
    );
  }
}
```

**Resultado esperado:** validar NFC no aparelho, aproximar tag, ver conteúdo bruto na tela. Neste nível ainda não é necessário interpretar JSON — o foco é fazer funcionar fisicamente.

---

### 🟡 Nível 3 — NFC com JSON e Ações

**Objetivo:** transformar a tag NFC em um comando para o app.

**Payload na tag:**

```json
{
  "version": 1,
  "type": "action",
  "action": "open_screen",
  "screen": "history"
}
```

**Modelo de ação:**

```dart
class NfcAction {
  final int version;
  final String type;
  final String action;
  final String? screen;

  NfcAction({
    required this.version,
    required this.type,
    required this.action,
    this.screen,
  });

  factory NfcAction.fromJson(Map<String, dynamic> json) {
    return NfcAction(
      version: json['version'],
      type: json['type'],
      action: json['action'],
      screen: json['screen'],
    );
  }
}
```

**Parser:**

```dart
import 'dart:convert';

class NfcPayloadParser {
  NfcAction parse(String payload) {
    final json = jsonDecode(payload);
    return NfcAction.fromJson(json);
  }
}
```

**Executor de ações:**

```dart
class NfcActionExecutor {
  void execute(NfcAction action) {
    switch (action.action) {
      case 'open_screen':
        // Navegar para a tela indicada.
        break;
      case 'register_event':
        // Salvar evento no histórico.
        break;
      case 'call_api':
        // Chamar backend.
        break;
      default:
        throw Exception('Ação NFC não suportada: ${action.action}');
    }
  }
}
```

**Resultado esperado:** ler tag → extrair JSON → converter para objeto Dart → identificar e executar ação (navegar, registrar, chamar API).

---

### 🟡 Nível 4 — Histórico Local com Hive

**Objetivo:** salvar todas as leituras NFC localmente.

**Modelo de histórico:**

```dart
class HistoryItem {
  final String id;
  final String source;
  final String action;
  final String rawPayload;
  final DateTime createdAt;
  final bool success;

  HistoryItem({
    required this.id,
    required this.source,
    required this.action,
    required this.rawPayload,
    required this.createdAt,
    required this.success,
  });
}
```

**Serviço de histórico:**

```dart
import 'package:hive/hive.dart';

class HistoryService {
  static const String boxName = 'history';

  Future<void> saveEvent(Map<String, dynamic> event) async {
    final box = await Hive.openBox(boxName);
    await box.add(event);
  }

  Future<List<Map>> getEvents() async {
    final box = await Hive.openBox(boxName);
    return box.values.cast<Map>().toList();
  }

  Future<void> clear() async {
    final box = await Hive.openBox(boxName);
    await box.clear();
  }
}
```

**Inicializar Hive no `main.dart`:**

```dart
import 'package:flutter/material.dart';
import 'package:hive_flutter/hive_flutter.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Hive.initFlutter();
  runApp(const MyApp());
}
```

**Resultado esperado:** histórico local com data/hora, payload lido e resultado da execução, com tela para listagem e limpeza.

---

### 🟠 Nível 5 — Bluetooth BLE com ESP32

**Objetivo:** criar comunicação entre Flutter e um dispositivo BLE.

```yaml
dependencies:
  flutter_blue_plus: ^1.32.12
```

**Estrutura:**

```text
lib/features/bluetooth/
├── data/ble_service.dart
├── domain/ble_device_model.dart
└── presentation/ble_scan_page.dart
```

**Serviço BLE:**

```dart
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

class BleService {
  Stream<List<ScanResult>> get scanResults => FlutterBluePlus.scanResults;

  Future<void> startScan() async {
    await FlutterBluePlus.startScan(timeout: const Duration(seconds: 5));
  }

  Future<void> stopScan() async => FlutterBluePlus.stopScan();

  Future<void> connect(BluetoothDevice device) async => device.connect();

  Future<void> disconnect(BluetoothDevice device) async => device.disconnect();
}
```

**Tela de scan:**

```dart
class BleScanPage extends StatefulWidget {
  const BleScanPage({super.key});

  @override
  State<BleScanPage> createState() => _BleScanPageState();
}

class _BleScanPageState extends State<BleScanPage> {
  final _bleService = BleService();

  @override
  void initState() {
    super.initState();
    _bleService.startScan();
  }

  @override
  void dispose() {
    _bleService.stopScan();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return StreamBuilder(
      stream: _bleService.scanResults,
      builder: (context, snapshot) {
        final results = snapshot.data ?? [];
        return Scaffold(
          appBar: AppBar(title: const Text('BLE Scanner')),
          body: ListView.builder(
            itemCount: results.length,
            itemBuilder: (context, index) {
              final result = results[index];
              return ListTile(
                title: Text(result.device.platformName.isEmpty
                    ? 'Dispositivo sem nome'
                    : result.device.platformName),
                subtitle: Text('RSSI: ${result.rssi}'),
                onTap: () => _bleService.connect(result.device),
              );
            },
          ),
        );
      },
    );
  }
}
```

**Resultado esperado:** escanear dispositivos BLE próximos, listar nome e sinal, conectar e desconectar, preparar caminho para leitura de Services e Characteristics.

---

### 🔴 Nível 6 — NFC + Backend

**Objetivo:** parar de colocar dados na tag — ela guarda apenas um identificador, o app consulta o backend.

**Fluxo técnico:**

```text
Tag NFC lida
↓
App extrai type e id
↓
App chama backend
↓
Backend retorna dados reais
↓
App exibe informação
↓
App registra histórico local
```

**Exemplo de repository:**

```dart
class EquipmentRepository {
  Future<Map<String, dynamic>> getEquipmentById(String id) async {
    // Firebase, Supabase ou API REST.
    return {
      'id': id,
      'name': 'Leg Press',
      'description': 'Equipamento para treino de pernas',
    };
  }
}
```

**Resultado esperado:** ler identificador via NFC → buscar dados no backend → exibir → salvar histórico → tratar erro de rede com cache local.

---

### 🔴 Nível 7 — NFC + Impressora Térmica

**Objetivo:** ler tag NFC, registrar operação e imprimir comprovante.

**Fluxo:**

```text
Ler NFC → Interpretar ação → Salvar histórico → Montar comprovante → Enviar para impressora Bluetooth
```

**Builder de comprovante:**

```dart
class ReceiptBuilder {
  String buildNfcReceipt({
    required String type,
    required String id,
    required DateTime date,
    required bool success,
  }) {
    return '''
COMPROVANTE DE LEITURA NFC

Data: $date
Tipo: $type
ID: $id
Resultado: ${success ? 'Sucesso' : 'Falha'}
''';
  }
}
```

**Resultado esperado:** gerar texto de comprovante, exibir na tela, integrar com impressora real, com a montagem do recibo separada da lógica NFC.

---

### 🟣 Nível 8 — Platform Channel

**Objetivo:** chamar código nativo Android a partir do Flutter.

**Dart:**

```dart
import 'package:flutter/services.dart';

class NativeDeviceService {
  static const _channel = MethodChannel('hardware_lab/device');

  Future<int> getBatteryLevel() async {
    final result = await _channel.invokeMethod<int>('getBatteryLevel');
    return result ?? 0;
  }
}
```

**Android Kotlin (`MainActivity.kt`):**

```kotlin
package com.example.flutter_hardware_lab

import android.os.BatteryManager
import android.content.Context
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity: FlutterActivity() {
    private val CHANNEL = "hardware_lab/device"

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        MethodChannel(
            flutterEngine.dartExecutor.binaryMessenger, CHANNEL
        ).setMethodCallHandler { call, result ->
            if (call.method == "getBatteryLevel") {
                val bm = getSystemService(Context.BATTERY_SERVICE) as BatteryManager
                result.success(bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY))
            } else {
                result.notImplemented()
            }
        }
    }
}
```

**Resultado esperado:** criar canal Flutter → Android, chamar método nativo, receber resposta no Dart, abrir caminho para integração com SDKs externos.

---

## Projetos Sugeridos

| Nível            | Projeto                    | Tecnologias principais                  |
| ---------------- | -------------------------- | --------------------------------------- |
| 🟢 Iniciante     | NFC Playground             | NFC, leitura/escrita                    |
| 🟢 Iniciante     | BLE Scanner                | Bluetooth BLE                           |
| 🟡 Intermediário | NFC Actions                | NFC, JSON, parser, Hive                 |
| 🟡 Intermediário | Controle de Presença NFC   | NFC, backend, Hive, modo offline        |
| 🟡 Intermediário | App IoT com ESP32          | BLE, ESP32, streams                     |
| 🔴 Avançado      | NFC + Impressora Térmica   | NFC, Bluetooth, impressão               |
| 🔴 Avançado      | Controle de Acesso com API | NFC, backend, autenticação              |
| 🟣 Profissional  | NFC OS — Automação com NFC | NFC, BLE, backend, histórico, automação |

### Projeto destaque — NFC OS

App onde o usuário cria automações acionadas por tags NFC:

```text
Encostar NFC →
  1. Abrir tela configurada
  2. Enviar evento ao backend
  3. Atualizar estado local
  4. Salvar histórico
  5. Imprimir comprovante (opcional)
```

---

## Cuidados e Erros Comuns

### ⚠️ Cuidados

1. Nunca grave informações sensíveis em tags NFC.
2. Não use a tag para validar identidade ou permissão — use backend.
3. Sempre trate falhas de leitura NFC e perda de conexão BLE.
4. Teste com dispositivos físicos reais (emulador não suporta NFC/BLE).
5. Valide compatibilidade da impressora antes de estruturar o projeto.
6. Use backend para dados críticos; armazenamento local apenas como cache.
7. iOS possui mais restrições para NFC do que Android.
8. Nem todas as tags permitem regravação.

### ❌ Erros comuns

- Usar apenas texto simples na tag em vez de JSON estruturado.
- Colocar lógica demais dentro da tag.
- Ignorar arquitetura do app e misturar interface, leitura e regra de negócio.
- Não versionar os dados da tag (`"version": 1`).
- Ignorar permissões Android.
- Trabalhar com BLE sem tratamento de reconexão e erro.
- Usar impressora incompatível com o protocolo esperado.

---

## Checklist Completo

### Flutter Base

- [ ] StatefulWidget e StatelessWidget
- [ ] Async/Await e Streams
- [ ] Tratamento de erros
- [ ] Permissões Android
- [ ] Organização por features
- [ ] Separação entre data, domain e presentation
- [ ] Navegação com go_router

### NFC

- [ ] Validar disponibilidade NFC
- [ ] Iniciar e encerrar sessão NFC
- [ ] Ler tag (payload bruto)
- [ ] Escrever texto, URL e JSON
- [ ] Interpretar payload estruturado
- [ ] Executar ação a partir da tag

### Hive

- [ ] Inicializar Hive no main.dart
- [ ] Criar e abrir box
- [ ] Salvar, listar e atualizar eventos
- [ ] Limpar histórico

### Bluetooth BLE

- [ ] Solicitar permissões
- [ ] Fazer scan e listar dispositivos
- [ ] Conectar e desconectar
- [ ] Descobrir Services e Characteristics
- [ ] Ler dados e escrever comandos
- [ ] Escutar notificações via stream
- [ ] Tratar desconexão e reconexão

### Backend

- [ ] Criar endpoint ou coleção
- [ ] Consultar dados por ID da tag
- [ ] Tratar erro de rede
- [ ] Usar Hive como cache offline
- [ ] Sincronizar histórico local

### Impressora Térmica

- [ ] Escolher modelo compatível
- [ ] Parear via Bluetooth
- [ ] Gerar e formatar texto de comprovante
- [ ] Enviar impressão
- [ ] Tratar falha de conexão

### Platform Channel

- [ ] Criar MethodChannel no Dart
- [ ] Criar handler no Android (Kotlin)
- [ ] Retornar valor nativo para o Dart
- [ ] Tratar erro nativo
- [ ] Evoluir para integração com SDK externo

### Avançado

- [ ] Criar isolate para processamento pesado
- [ ] Processar stream BLE em background
- [ ] Criar plugin Flutter nativo
- [ ] Integrar NFC + BLE + impressão + backend em um único produto

---

## Plano de Estudo Diário

### Semana 1 — Base e NFC

| Dia | Tarefa                                                                |
| --- | --------------------------------------------------------------------- |
| 1   | Criar projeto, rodar no celular físico, criar tela Home               |
| 2   | Estrutura `core` e `features`, adicionar go_router, criar rotas       |
| 3   | Instalar `nfc_manager`, criar `NfcService`, validar NFC               |
| 4   | Ler primeira tag NFC, mostrar payload bruto, testar 5 cartões         |
| 5   | Gravar JSON em tag, criar modelo `NfcAction` e parser                 |
| 6   | Criar executor de ação, implementar navegação via JSON                |
| 7   | Instalar Hive, salvar histórico das leituras, criar tela de histórico |

### Semana 2 — Bluetooth

| Dia | Tarefa                                                         |
| --- | -------------------------------------------------------------- |
| 8   | Instalar `flutter_blue_plus`, solicitar permissões, fazer scan |
| 9   | Conectar a dispositivo, listar Services e Characteristics      |
| 10  | Ler dados, escrever comandos                                   |
| 11  | Implementar stream de notificações                             |
| 12  | Tratar desconexão e reconexão automática                       |
| 13  | Integrar dados BLE com histórico Hive                          |
| 14  | Projeto BLE: painel de monitoramento com ESP32                 |

### Semana 3 — Backend e Impressão

| Dia | Tarefa                                                             |
| --- | ------------------------------------------------------------------ |
| 15  | Criar backend (Firebase ou Supabase), estrutura de dados           |
| 16  | Tag com ID, consulta no backend, exibir resultado                  |
| 17  | Cache offline com Hive, sincronização quando voltar internet       |
| 18  | Criar `ReceiptBuilder`, montar comprovante a partir de leitura NFC |
| 19  | Parear impressora Bluetooth, enviar texto de teste                 |
| 20  | Fluxo completo: NFC → backend → histórico → impressão              |
| 21  | Refinar UX e tratar erros do fluxo completo                        |

### Semana 4 — Avançado

| Dia | Tarefa                                                      |
| --- | ----------------------------------------------------------- |
| 22  | Criar MethodChannel no Dart e handler no Android            |
| 23  | Criar isolate para processamento pesado                     |
| 24  | Processar stream BLE em isolate                             |
| 25  | Criar automação configurável acionada por NFC               |
| 26  | Implementar fluxo multi-etapa (NFC → BLE → API → impressão) |
| 27  | Revisão geral de arquitetura e separação de camadas         |
| 28  | Documentar e versionar projeto final                        |

> **Regra prática:** a cada nova tecnologia, adicione uma feature isolada ao mesmo app em vez de criar projetos separados. Assim você acumula um projeto real e coeso ao final das 4 semanas.
