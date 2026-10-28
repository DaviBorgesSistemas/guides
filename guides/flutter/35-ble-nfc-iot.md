# BLE e NFC em IoT Profissional – Guia de Referência

## Índice

- [1. Visão geral: por que combinar NFC e BLE](#1-visão-geral-por-que-combinar-nfc-e-ble)
  - [1.1 Papéis de cada tecnologia](#11-papéis-de-cada-tecnologia)
  - [1.2 O padrão bootstrap](#12-o-padrão-bootstrap)
- [2. NFC como bootstrap de BLE](#2-nfc-como-bootstrap-de-ble)
  - [2.1 Formato do payload](#21-formato-do-payload)
  - [2.2 Pairing instantâneo: NFC para BLE para conexão](#22-pairing-instantâneo-nfc-para-ble-para-conexão)
  - [2.3 Implementação do fluxo em Dart](#23-implementação-do-fluxo-em-dart)
  - [2.4 Conexão automática e reconexão](#24-conexão-automática-e-reconexão)
- [3. Arquitetura profissional](#3-arquitetura-profissional)
  - [3.1 Estrutura de pastas](#31-estrutura-de-pastas)
  - [3.2 Camadas e dependências](#32-camadas-e-dependências)
  - [3.3 Injeção de dependências com Riverpod](#33-injeção-de-dependências-com-riverpod)
  - [3.4 Repository e UseCases](#34-repository-e-usecases)
  - [3.5 Arquitetura orientada a eventos](#35-arquitetura-orientada-a-eventos)
- [4. Integração com MQTT](#4-integração-com-mqtt)
  - [4.1 Topologia e tópicos](#41-topologia-e-tópicos)
  - [4.2 Cliente MQTT em Dart](#42-cliente-mqtt-em-dart)
  - [4.3 Gateway BLE para MQTT](#43-gateway-ble-para-mqtt)
  - [4.4 Offline-first](#44-offline-first)
- [5. Segurança profissional](#5-segurança-profissional)
  - [5.1 Escolha de algoritmos](#51-escolha-de-algoritmos)
  - [5.2 ECDH e chave de sessão](#52-ecdh-e-chave-de-sessão)
  - [5.3 Bonding, MITM e secure pairing](#53-bonding-mitm-e-secure-pairing)
  - [5.4 Root detection e armazenamento seguro](#54-root-detection-e-armazenamento-seguro)
- [6. Projeto: Smart Home](#6-projeto-smart-home)
- [7. Projeto: Sistema antifurto inteligente](#7-projeto-sistema-antifurto-inteligente)
- [8. Roteiro nível hero](#8-roteiro-nível-hero)
  - [8.1 UWB](#81-uwb)
  - [8.2 Edge AI](#82-edge-ai)
  - [8.3 Mesh](#83-mesh)
  - [8.4 Protocolo próprio](#84-protocolo-próprio)
  - [8.5 Bike inteligente](#85-bike-inteligente)
  - [8.6 Firmware com FreeRTOS](#86-firmware-com-freertos)
- [9. Erros comuns](#9-erros-comuns)
- [10. Projeto TaskFlow – Etapa 13: pareamento por NFC](#10-projeto-taskflow--etapa-13-pareamento-por-nfc)
- [11. Resumo](#11-resumo)

---

> Este capítulo assume o que foi visto no capítulo 32 (BLE), no capítulo 33 (BLE com ESP32) e no capítulo 34 (NFC), além de MQTT (capítulo 30) e offline-first (capítulo 27). Pacotes citados mudam com frequência; confira a versão atual no pub.dev.

## 1. Visão geral: por que combinar NFC e BLE

### 1.1 Papéis de cada tecnologia

| Aspecto | NFC | BLE |
|---|---|---|
| Alcance | até 4 cm | 10 a 100 m |
| Intenção do usuário | Explícita (encostar) | Implícita (proximidade) |
| Setup | Instantâneo, sem descoberta | Escaneamento, filtragem, conexão |
| Taxa de dados | Baixa, pacotes pequenos | Média, fluxo contínuo |
| Energia no dispositivo | Pode ser zero (tag passiva) | Baixo consumo, mas precisa de bateria |
| Melhor uso | Identificar, autorizar, entregar credenciais | Telemetria, controle, streaming |

Cada uma é forte onde a outra é fraca: NFC resolve a identificação e a confiança (o usuário encostou fisicamente), BLE resolve o canal de dados contínuo.

### 1.2 O padrão bootstrap

```text
 Sem bootstrap                       Com bootstrap NFC
 -------------                       -----------------
 abrir app                           encostar no dispositivo
 escanear BLE (5-10 s)               ler payload (MAC/UUID/chave)
 escolher na lista                   conectar direto ao MAC
 digitar PIN                         validar com a chave recebida
 parear                              canal BLE seguro pronto (~1 s)
```

O NFC não transporta os dados da aplicação: ele entrega o "endereço" e o "segredo inicial" para que o BLE se conecte de forma direcionada e autenticada.

---

## 2. NFC como bootstrap de BLE

### 2.1 Formato do payload

O dispositivo (tag embutida, etiqueta NTAG fixada no produto ou NFC do próprio hardware) guarda um registro MIME ou external type com os dados de conexão.

| Campo | Tamanho | Descrição |
|---|---|---|
| `v` | 1 B | Versão do formato |
| `mac` | 6 B | Endereço BLE (em Android; no iOS use o UUID) |
| `svc` | 16 B | UUID do serviço GATT principal |
| `salt` | 8 B | Salt para derivar chave de pareamento |
| `oob` | 16 B | Segredo out-of-band (OOB) de uso único |
| `sig` | 16 B | Assinatura/MAC truncado do payload |

Em NTAG213 (144 bytes) esse conjunto cabe; para JSON legível prefira NTAG215 ou compacte em binário. Exemplo de modelo em Dart:

```dart
class BootstrapPayload {
  static const mime = 'application/vnd.meuapp.ble-bootstrap';

  final Uint8List bruto; // 63 bytes: v(1) | mac(6) | uuid(16) | salt(8) | oob(16) | sig(16)
  BootstrapPayload._(this.bruto);

  factory BootstrapPayload.fromBytes(Uint8List b) {
    if (b.length != 63) throw FormatException('Payload inválido: ${b.length} bytes');
    return BootstrapPayload._(b);
  }

  int get versao => bruto[0];
  String get mac => bruto
      .sublist(1, 7)
      .map((e) => e.toRadixString(16).padLeft(2, '0'))
      .join(':')
      .toUpperCase();
  String get serviceUuid {
    final h = bruto.sublist(7, 23).map((e) => e.toRadixString(16).padLeft(2, '0')).join();
    return '${h.substring(0, 8)}-${h.substring(8, 12)}-${h.substring(12, 16)}-'
        '${h.substring(16, 20)}-${h.substring(20)}';
  }
  Uint8List get salt => bruto.sublist(23, 31);
  Uint8List get oob => bruto.sublist(31, 47);
  Uint8List get assinatura => bruto.sublist(47, 63);
  Uint8List get corpoAssinado => bruto.sublist(0, 47);
}
```

Nota de plataforma: o iOS não expõe o endereço MAC do periférico (usa um UUID local por dispositivo). Para suportar ambas as plataformas, inclua no payload o UUID do serviço e um identificador no advertising (por exemplo, no manufacturer data) e filtre o scan por eles, em vez de depender do MAC.

### 2.2 Pairing instantâneo: NFC para BLE para conexão

```text
  Usuário          App Flutter                  Dispositivo BLE
     |                 |                               |
     |-- encosta ----->|                               |
     |            lê NDEF (MIME)                       |
     |            valida assinatura                    |
     |            escaneia filtrando UUID/ID ---------->| (advertising)
     |<-- encontra ----|                               |
     |            conecta ---------------------------->|
     |            desafio com segredo OOB              |
     |            <---- resposta HMAC -----------------|
     |            deriva chave de sessão (HKDF/ECDH)   |
     |            canal cifrado pronto                 |
     |<-- "Conectado" -|                               |
```

Por que o segredo OOB importa: o pareamento BLE "Just Works" é vulnerável a MITM, porque não autentica nenhum dos lados. Quando a chave vem por um canal diferente (NFC, de alcance quase físico), obtém-se o modo **Out of Band** do BLE e resistência real a interceptação remota.

### 2.3 Implementação do fluxo em Dart

Orquestrador que une o serviço NFC (capítulo 34) e a camada BLE (capítulo 32). A interface `BleGateway` abstrai `flutter_blue_plus` ou `flutter_reactive_ble`.

```dart
abstract interface class BleConnection {
  Future<Uint8List> trocar(Uint8List requisicao); // write + notify no canal de auth
  Future<void> desconectar();
  Stream<bool> get estado;
}

abstract interface class BleGateway {
  /// Escaneia filtrando por serviço e devolve o id do dispositivo (MAC ou UUID).
  Future<String> encontrar({
    required String serviceUuid,
    required String mac,
    Duration timeout,
  });
  Future<BleConnection> conectar(String deviceId);
}

sealed class PairingStatus { const PairingStatus(); }
class PairingProgresso extends PairingStatus { final String etapa; const PairingProgresso(this.etapa); }
class PairingErro extends PairingStatus { final String motivo; const PairingErro(this.motivo); }
class PairingConcluido extends PairingStatus {
  final BleConnection conexao;
  final Uint8List chaveSessao;
  const PairingConcluido(this.conexao, this.chaveSessao);
}

class NfcBlePairing {
  final NfcService nfc;
  final BleGateway ble;
  final CryptoService crypto;
  final DeviceRepository repo;
  NfcBlePairing(this.nfc, this.ble, this.crypto, this.repo);

  Stream<PairingStatus> executar() async* {
    yield const PairingProgresso('Aproxime a tag');
    final BootstrapPayload payload;
    try {
      payload = BootstrapPayload.fromBytes(await nfc.lerPayloadMime(BootstrapPayload.mime));
    } catch (e) {
      yield PairingErro('Tag inválida: $e');
      return;
    }
    if (!await crypto.validarAssinatura(payload)) {
      yield const PairingErro('Assinatura do payload inválida');
      return;
    }

    yield const PairingProgresso('Procurando dispositivo');
    final String deviceId;
    try {
      deviceId = await ble.encontrar(
        serviceUuid: payload.serviceUuid,
        mac: payload.mac,
        timeout: const Duration(seconds: 8),
      );
    } on TimeoutException {
      yield const PairingErro('Dispositivo não encontrado');
      return;
    }

    yield const PairingProgresso('Autenticando');
    final conexao = await ble.conectar(deviceId);
    try {
      final nonceApp = crypto.nonce(16);
      final resposta = await conexao.trocar(nonceApp);
      final chave = await crypto.derivarSessao(
        oob: payload.oob,
        salt: payload.salt,
        nonceApp: nonceApp,
        respostaDispositivo: resposta,
      );
      await repo.salvarDispositivo(deviceId, payload, chave);
      yield PairingConcluido(conexao, chave);
    } catch (e) {
      await conexao.desconectar();
      yield PairingErro('Falha na autenticação: $e');
    }
  }
}
```

### 2.4 Conexão automática e reconexão

Depois do primeiro pareamento, o app guarda o identificador do dispositivo (MAC ou UUID) e a chave. Nas aberturas seguintes, conecta sem NFC; o NFC volta apenas para novos dispositivos ou para renovar credenciais.

A reconexão automática é um laço: busca o dispositivo salvo (`repo.buscar`), conecta e emite a conexão em um `Stream<BleConnection>`, aguarda a queda com `conexao.estado.firstWhere((c) => !c)` e, em caso de falha, espera `1 << tentativa` segundos (limitado a 32 s) antes de tentar de novo, ou seja, backoff exponencial.

| Cenário | Estratégia |
|---|---|
| Primeiro uso | NFC bootstrap, salvar dispositivo e chave |
| App reaberto | Conexão automática por dispositivo salvo |
| Dispositivo desligado | Backoff exponencial, UI mostra "offline" |
| Troca de chave | Novo toque NFC, rotação de credencial |
| Perda de bonding | Reexecutar bootstrap |

---

## 3. Arquitetura profissional

### 3.1 Estrutura de pastas

```text
lib/
  main.dart
  core/
    di/              providers globais (Riverpod)
    error/           Failure, Result
    events/          EventBus, eventos de domínio
    logging/
    utils/
  infra/
    ble/             implementação BleGateway (flutter_blue_plus)
    nfc/             implementação NfcService (nfc_manager)
    mqtt/            cliente MQTT (mqtt_client)
    db/              Drift (tabelas, DAOs)
    security/        CryptoService, SecureStore, RootCheck
    gps/             Geolocator wrapper
  features/
    ble/             descoberta, conexão, GATT
    nfc/             leitura/escrita, bootstrap
    auth/            login, biometria, sessão
    sensors/         telemetria, parsing, histórico
    dashboard/       resumo, gráficos, cenas
  shared/
    widgets/
    theme/
    l10n/
```

Dentro de cada feature, a divisão em três camadas:

Dentro de cada feature, use três pastas: `domain` (entidades, interfaces de repositório e usecases), `data` (datasources, models e implementações de repositório) e `presentation` (providers, páginas e widgets). Exemplo para `features/sensors`: `domain/usecases/observar_leituras.dart`, `data/repositories/sensor_repository_impl.dart` e `presentation/pages/sensor_page.dart`.

### 3.2 Camadas e dependências

As setas de dependência apontam para dentro: presentation depende de domain, data depende de domain e infra, e o domínio não conhece Flutter, plugins nem formatos de transporte.

| Camada | Responsabilidade | Pode importar |
|---|---|---|
| domain | Regras de negócio, contratos | Somente Dart puro |
| data | Implementa contratos, mapeia modelos | domain, infra |
| infra | Plugins e I/O concreto | pacotes externos |
| presentation | Estado e UI | domain, shared |

### 3.3 Injeção de dependências com Riverpod

Providers fazem o papel de container de DI; trocar a implementação em testes é só sobrescrever o provider (veja capítulo 23).

```dart
final bleGatewayProvider = Provider<BleGateway>((ref) => FlutterBlueGateway());
final nfcServiceProvider = Provider<NfcService>((ref) => NfcManagerService());
final cryptoProvider = Provider<CryptoService>((ref) => DefaultCryptoService());
final secureStoreProvider = Provider<SecureStore>((ref) => FlutterSecureStore());

final dbProvider = Provider<AppDb>((ref) {
  final db = AppDb(openConnection());
  ref.onDispose(db.close);
  return db;
});

final deviceRepositoryProvider = Provider<DeviceRepository>((ref) =>
    DeviceRepositoryImpl(db: ref.watch(dbProvider), store: ref.watch(secureStoreProvider)));

final nfcBlePairingProvider = Provider<NfcBlePairing>((ref) => NfcBlePairing(
      ref.watch(nfcServiceProvider),
      ref.watch(bleGatewayProvider),
      ref.watch(cryptoProvider),
      ref.watch(deviceRepositoryProvider),
    ));
```

Em testes:

Em testes, sobrescreva os providers: `ProviderContainer(overrides: [bleGatewayProvider.overrideWithValue(FakeBleGateway()), nfcServiceProvider.overrideWithValue(FakeNfcService())])`.

### 3.4 Repository e UseCases

```dart
class Leitura {
  final String sensorId;
  final double valor;
  final String unidade;
  final DateTime quando;
  const Leitura(this.sensorId, this.valor, this.unidade, this.quando);
}

abstract interface class SensorRepository {
  Stream<Leitura> aoVivo(String deviceId);
  Future<List<Leitura>> historico(String sensorId, {DateTime? desde});
}

class ObservarLeiturasUseCase {
  final SensorRepository repo;
  ObservarLeiturasUseCase(this.repo);

  Stream<Leitura> call(String deviceId) =>
      repo.aoVivo(deviceId).where((l) => l.valor.isFinite); // descarta lixo do sensor
}
```

A implementação `SensorRepositoryImpl` recebe um `BleSensorSource` e o `AppDb`; em `aoVivo` ela persiste cada leitura antes de emiti-la, de modo que o histórico existe mesmo sem internet, e `historico` consulta somente o banco local.

### 3.5 Arquitetura orientada a eventos

Em sistemas com NFC, BLE, MQTT e GPS ao mesmo tempo, um barramento de eventos desacopla produtores e consumidores.

```dart
sealed class AppEvent {
  final DateTime quando = DateTime.now();
}
class TagLida extends AppEvent {
  final String uid;
  TagLida(this.uid);
}
class DispositivoDesconectado extends AppEvent {
  final String deviceId;
  DispositivoDesconectado(this.deviceId);
}
class AlertaDisparado extends AppEvent {
  final String tipo;
  final String detalhe;
  AlertaDisparado(this.tipo, this.detalhe);
}

class EventBus {
  final _ctrl = StreamController<AppEvent>.broadcast();
  void emitir(AppEvent e) => _ctrl.add(e);
  Stream<T> on<T extends AppEvent>() => _ctrl.stream.where((e) => e is T).cast<T>();
  Future<void> dispose() => _ctrl.close();
}

final eventBusProvider = Provider<EventBus>((ref) {
  final bus = EventBus();
  ref.onDispose(bus.dispose);
  return bus;
});
```

Exemplo: a regra "ao desconectar do dispositivo, publicar alerta no MQTT" fica em um reator independente. Ele assina `bus.on<DispositivoDesconectado>()`, publica em `seguranca/{id}/alerta` e emite `AlertaDisparado`; assim a regra não depende de BLE nem de MQTT diretamente.

---

## 4. Integração com MQTT

### 4.1 Topologia e tópicos

```text
 +-----------+  BLE   +------------------+  MQTT   +---------+  MQTT  +--------+
 | Sensores  |------->| App / Gateway    |-------->| Broker  |<------>| Nuvem  |
 | atuadores |<-------| (celular, ESP32) |<--------| (Mosq.) |        | Painel |
 +-----------+        +------------------+         +---------+        +--------+
       ^                                                ^
       |  NFC (cena / pareamento)                       |  Outros apps
       +------------- usuário ---------------------------+
```

Convenção de tópicos (hierárquica, previsível, com permissões por prefixo):

| Tópico | Direção | Payload |
|---|---|---|
| `casa/{casaId}/dispositivo/{id}/telemetria` | dispositivo para nuvem | JSON de leituras |
| `casa/{casaId}/dispositivo/{id}/estado` | dispositivo para nuvem (retain) | online/offline, versão |
| `casa/{casaId}/dispositivo/{id}/cmd` | nuvem para dispositivo | comandos |
| `casa/{casaId}/cena/{nome}/executar` | app para nuvem | acionamento de cena |
| `casa/{casaId}/alerta` | qualquer para nuvem | eventos de segurança |

Use QoS 1 para comandos e alertas, QoS 0 para telemetria frequente, `retain` para estado e Last Will para sinalizar queda do cliente.

### 4.2 Cliente MQTT em Dart

Pacote `mqtt_client` (confira a versão atual no pub.dev). O capítulo 30 detalha o tema; abaixo, a versão pronta para IoT com Last Will e reconexão automática.

```dart
class MqttService {
  final String host, clientId, casaId;
  late MqttServerClient _client;
  final _msgs = StreamController<({String topico, String payload})>.broadcast();
  Stream<({String topico, String payload})> get mensagens => _msgs.stream;

  MqttService({required this.host, required this.clientId, required this.casaId});

  Future<void> conectar(String usuario, String senha) async {
    _client = MqttServerClient.withPort(host, clientId, 8883)
      ..secure = true // TLS obrigatório fora da rede local
      ..keepAlivePeriod = 30
      ..autoReconnect = true
      ..resubscribeOnAutoReconnect = true;

    _client.connectionMessage = MqttConnectMessage()
        .withClientIdentifier(clientId)
        .startClean()
        .withWillTopic('casa/$casaId/app/$clientId/estado')
        .withWillMessage('offline')
        .withWillQos(MqttQos.atLeastOnce)
        .withWillRetain();

    await _client.connect(usuario, senha);
    _client.updates?.listen((eventos) {
      for (final e in eventos) {
        final m = e.payload as MqttPublishMessage;
        _msgs.add((
          topico: e.topic,
          payload: MqttPublishPayload.bytesToStringAsString(m.payload.message),
        ));
      }
    });
  }

  void assinar(String topico) => _client.subscribe(topico, MqttQos.atLeastOnce);

  void publicar(String topico, String payload,
      {MqttQos qos = MqttQos.atLeastOnce, bool retain = false}) {
    final b = MqttClientPayloadBuilder()..addString(payload);
    _client.publishMessage(topico, qos, b.payload!, retain: retain);
  }
}
```

### 4.3 Gateway BLE para MQTT

O celular (ou um ESP32, como no capítulo 33) recebe leituras por BLE e as republica no broker. O comando faz o caminho inverso.

A ponte `BleMqttBridge` recebe a `BleConnection` e o `MqttService`. No sentido BLE para nuvem, cada `Leitura` vira JSON (`sensor`, `valor`, `un`, `ts` em UTC) publicado em `casa/{casaId}/dispositivo/{id}/telemetria` com QoS 0. No sentido inverso, ela assina `.../cmd`, decodifica o JSON e envia ao periférico um comando binário simples `[idCmd, valor]` por `conexao.trocar(...)`. Cancele a assinatura em `parar()`.

### 4.4 Offline-first

Sem internet o sistema precisa continuar funcionando localmente (BLE direto) e reconciliar depois. Padrão: outbox persistente.

Fluxo: o evento local é gravado no outbox (Drift), a publicação é tentada no MQTT e, sem rede, o worker de sincronização reenvia quando a conexão voltar.

O `Outbox` tem três métodos: `enfileirar(topico, payload)` grava no Drift; `drenar()` lê os próximos 100 itens em ordem, publica cada um e o remove somente após o sucesso, interrompendo no primeiro erro para preservar a ordem; `ouvirRede()` chama `drenar()` sempre que o `connectivity_plus` informa que a rede deixou de ser `none`.

| Preocupação | Decisão |
|---|---|
| Ordenação | Outbox com id crescente, drenar em ordem |
| Idempotência | Cada mensagem leva um `msgId`; o consumidor ignora duplicatas |
| Cenas críticas | Executam por BLE local, sem depender do broker |
| Conflitos de estado | Último timestamp do dispositivo vence; estado oficial vem do `retain` |
| Crescimento do outbox | Limite e descarte de telemetria antiga; nunca descartar alertas |

---

## 5. Segurança profissional

### 5.1 Escolha de algoritmos

| Necessidade | Algoritmo recomendado | Observação |
|---|---|---|
| Cifra de dados | AES-256-GCM | Confidencialidade + integridade; nonce nunca repete |
| Autenticação de mensagem | HMAC-SHA256 | Para protocolos de comando |
| Acordo de chaves | ECDH (P-256 ou X25519) | Chave de sessão efêmera |
| Assinatura | ECDSA P-256 ou Ed25519 | Assinar payloads e firmware |
| Troca com servidor (legado) | RSA-2048 ou superior | Mais pesado, evite em microcontroladores |
| Derivação de chave | HKDF-SHA256 | Separar chaves por contexto |
| Senhas de usuário | Argon2id ou PBKDF2 alto | No backend |

ECC entrega a mesma segurança do RSA com chaves muito menores (256 bits contra 3072 bits), o que importa para NFC (payload pequeno) e para MCUs.

### 5.2 ECDH e chave de sessão

Cada conexão gera um par de chaves efêmero, o que dá sigilo futuro (forward secrecy): vazar a chave de longo prazo não revela sessões passadas.

```text
 App                                   Dispositivo
  | gera par efêmero (a, A)              | gera par efêmero (b, B)
  |--------------- A ------------------->|
  |<-------------- B --------------------|
  | segredo = ECDH(a, B)                 | segredo = ECDH(b, A)
  | chave = HKDF(segredo, salt, info)    | chave = HKDF(segredo, salt, info)
  |==== tráfego AES-GCM com chave =======|
```

```dart
class SessaoSegura {
  final _x25519 = X25519();
  final _hkdf = Hkdf(hmac: Hmac.sha256(), outputLength: 32);
  final _aes = AesGcm.with256bits();
  late final SimpleKeyPair _par;
  late final SecretKey _chave;

  Future<List<int>> gerarChavePublica() async {
    _par = await _x25519.newKeyPair();
    return (await _par.extractPublicKey()).bytes;
  }

  Future<void> concluir({
    required List<int> chavePublicaRemota,
    required List<int> salt,
    required List<int> oob, // segredo vindo do NFC amarra a sessão à tag
  }) async {
    final remota = SimplePublicKey(chavePublicaRemota, type: KeyPairType.x25519);
    final segredo = await _x25519.sharedSecretKey(keyPair: _par, remotePublicKey: remota);
    _chave = await _hkdf.deriveKey(
      secretKey: segredo,
      nonce: salt,
      info: [...'ble-session-v1'.codeUnits, ...oob],
    );
  }

  Future<Uint8List> cifrar(List<int> claro) async =>
      Uint8List.fromList((await _aes.encrypt(claro, secretKey: _chave)).concatenation());

  Future<List<int>> decifrar(Uint8List d) => _aes.decrypt(
      SecretBox.fromConcatenation(d, nonceLength: 12, macLength: 16),
      secretKey: _chave);
}
```

Misturar o segredo OOB (vindo por NFC) no `info` do HKDF faz com que um atacante que apenas interceptou o ECDH pelo ar não consiga derivar a chave: ele não viu o NFC.

### 5.3 Bonding, MITM e secure pairing

| Conceito | O que é | Recomendação |
|---|---|---|
| Pairing | Troca inicial de chaves | Preferir LE Secure Connections (ECDH) |
| Bonding | Guarda as chaves para reconectar sem refazer o pairing | Habilitar; permitir remoção pelo usuário |
| Just Works | Sem autenticação | Evite para fechaduras e dados sensíveis |
| Passkey / Numeric Comparison | Usuário confirma código | Bom com display |
| Out of Band (OOB) | Segredo por outro canal (NFC) | O melhor para dispositivos sem tela |
| MITM | Atacante no meio da conexão | Mitigado com OOB ou comparação numérica |

Camadas de defesa recomendadas, em ordem:

1. Pairing LE Secure Connections com OOB via NFC.
2. Criptografia da aplicação (AES-GCM) por cima do link, caso a camada BLE seja comprometida.
3. Autenticação de comandos (HMAC com contador para anti-replay).
4. Limitação de tentativas e bloqueio temporário no firmware.
5. Atualização de firmware assinada (ECDSA) e com rollback protegido.

Contador anti-replay para comandos: monte o comando como `contador (4 bytes) | corpo | HMAC-SHA256(chave, contador | corpo)`. O firmware aceita o comando somente se o MAC confere e o contador é maior que o último aceito, o que invalida qualquer cópia capturada no ar.

### 5.4 Root detection e armazenamento seguro

Um celular com root/jailbreak permite extrair chaves e instrumentar o app. Detecção não é garantia, mas eleva o custo do ataque.

Pacotes usados: `flutter_secure_storage`, `flutter_jailbreak_detection` e `local_auth` (confira as versões atuais no pub.dev).

A classe `SecurityGuard` combina `FlutterJailbreakDetection.jailbroken` e `developerMode` em `ambienteConfiavel()` e usa `FlutterSecureStorage` (com `encryptedSharedPreferences` no Android e `KeychainAccessibility.first_unlock_this_device` no iOS) para `guardarChave`, `lerChave` e `apagarTudo`.

Política sugerida: em ambiente comprometido, bloquear operações críticas (abrir fechadura, desativar alarme) e permitir apenas visualização. Combine com atestação de integridade (Play Integrity, App Attest) validada no backend. Complementos: ofuscação (`--obfuscate`), certificate pinning no Dio/MQTT, e nunca embutir segredos de longo prazo no binário.

---

## 6. Projeto: Smart Home

Objetivo: casa inteligente com dispositivos BLE, cenas disparadas por NFC, broker MQTT e operação offline.

Componentes:

| Componente | Função |
|---|---|
| Dispositivos BLE | Lâmpadas, tomadas, sensores de temperatura e porta (ESP32, capítulo 33) |
| Tags NFC | Adesivos na porta, cabeceira, escritório: cada um aciona uma cena |
| App Flutter | Controle direto por BLE, cenas, painel e histórico |
| Broker MQTT | Mosquitto local ou na nuvem; acesso remoto e integração |
| Drift | Dispositivos, cenas, leituras, outbox |

Exemplo: a tag "Boa noite" aciona por BLE as luzes e a trava e publica em `casa/1/cena/boa-noite/executar`; o sensor da porta notifica por BLE e o app republica em `casa/1/dispositivo/porta/telemetria`.

Uma `Cena` tem `id`, `nome` e uma lista de `AcaoCena` (`deviceId`, `comando` como `liga`, `desliga`, `brilho` ou `trancar`, e `valor` opcional), com `toJson` e `fromJson` para persistir no Drift e trafegar por MQTT.

A tag guarda apenas o identificador da cena (`application/vnd.meuapp.cena`, `{"cena":"boa-noite"}`). A definição fica no banco, então editar a cena não exige regravar a tag. Para evitar que qualquer um clone a tag e execute cenas sensíveis, inclua um HMAC do identificador e marque cenas críticas (destrancar porta) como "exigem biometria".

O `ExecutarCenaUseCase` carrega a cena, exige biometria quando ela é sensível e executa as ações em paralelo com `Future.wait`. Para cada ação, se existe conexão BLE ativa para o `deviceId`, envia o comando binário `[idComando, valor]` por BLE (caminho local, sem broker); caso contrário, enfileira o JSON no `Outbox` em `casa/{id}/dispositivo/{deviceId}/cmd` e chama `drenar()`.

O painel é um `ConsumerWidget` que observa `StreamProvider<List<Cena>>` do repositório e mostra uma `GridView` de cartões; o `onTap` de cada cartão chama `executarCenaProvider.call(c.id, sensivel: ...)`. Estados `loading` e `error` usam `when` do `AsyncValue`.

Fases sugeridas de implementação: (1) cadastro de dispositivo por NFC bootstrap; (2) controle direto por BLE; (3) cenas e tags; (4) MQTT e acesso remoto; (5) outbox e offline; (6) automações por horário e sensores.

---

## 7. Projeto: Sistema antifurto inteligente

Objetivo: proteger um bem (bicicleta, mala, equipamento) combinando NFC para armar/desarmar, BLE para proximidade, GPS para localização e biometria para operações sensíveis.

```text
 +---------------+  BLE (proximidade, RSSI)  +----------------+
 | Dispositivo   |<------------------------->| App do dono    |
 | no bem        |  NFC (armar/desarmar)     |                |
 | (ESP32+IMU)   |<------------------------->| GPS + biometria|
 +-------+-------+                            +--------+-------+
         | MQTT (4G/Wi-Fi, quando disponível)          |
         +---------------> Broker <--------------------+
                              |
                         push de alerta
```

Máquina de estados do sistema:

```text
 DESARMADO --(toque NFC + biometria)--> ARMADO
 ARMADO --(movimento ou perda de BLE)--> ALERTA_PREVENTIVO
 ALERTA_PREVENTIVO --(dono volta, RSSI forte)--> ARMADO
 ALERTA_PREVENTIVO --(15 s sem confirmação)--> ALARME
 ALARME --(toque NFC + biometria)--> DESARMADO
 ALARME: sirene, push, localização enviada a cada 10 s
```

Implementação da máquina de estados:

```dart
enum EstadoAntifurto { desarmado, armado, alertaPreventivo, alarme }

sealed class EventoAntifurto {}
class Armar extends EventoAntifurto {}
class Desarmar extends EventoAntifurto {}
class MovimentoDetectado extends EventoAntifurto {}
class ProximidadePerdida extends EventoAntifurto {}
class ProximidadeRecuperada extends EventoAntifurto {}
class TempoEsgotado extends EventoAntifurto {}

class AntifurtoMachine {
  EstadoAntifurto estado = EstadoAntifurto.desarmado;

  EstadoAntifurto transicao(EventoAntifurto e) {
    estado = switch ((estado, e)) {
      (EstadoAntifurto.desarmado, Armar()) => EstadoAntifurto.armado,
      (EstadoAntifurto.armado, MovimentoDetectado()) ||
      (EstadoAntifurto.armado, ProximidadePerdida()) =>
        EstadoAntifurto.alertaPreventivo,
      (EstadoAntifurto.alertaPreventivo, ProximidadeRecuperada()) =>
        EstadoAntifurto.armado,
      (EstadoAntifurto.alertaPreventivo, TempoEsgotado()) => EstadoAntifurto.alarme,
      (_, Desarmar()) => EstadoAntifurto.desarmado,
      _ => estado,
    };
    return estado;
  }
}
```

Proximidade por RSSI com suavização (o RSSI oscila muito; use média móvel e histerese):

```dart
class ProximidadeMonitor {
  final _janela = <int>[];
  bool _perto = true;

  /// Retorna true/false apenas quando o estado muda.
  bool? adicionar(int rssi) {
    _janela.add(rssi);
    if (_janela.length > 8) _janela.removeAt(0);
    if (_janela.length < 8) return null;
    final media = _janela.reduce((a, b) => a + b) / _janela.length;
    if (_perto && media < -85) { _perto = false; return false; }
    if (!_perto && media > -75) { _perto = true; return true; } // histerese
    return null;
  }
}
```

O caso de uso de armar e desarmar executa, em ordem: leitura NFC (prova de presença física) e verificação de que a tag é do tipo `antifurto`, confirmação biométrica, comando cifrado com `SessaoSegura.cifrar` enviado por `conexao.trocar` (corpo `[1|0, timestamp]`) e emissão de `AlertaDisparado` no barramento de eventos.

Em alarme, o `RastreadorGps` assina `Geolocator.getPositionStream` com `LocationAccuracy.high` e `distanceFilter: 5` (pacote `geolocator`; confira a versão atual no pub.dev) e publica cada posição em MQTT. Cancele a assinatura ao desarmar.

Requisitos de operação:

| Requisito | Implementação |
|---|---|
| Dispositivo sem rede | Sirene local e buffer de eventos; envia ao reconectar |
| Celular em segundo plano | Serviço em foreground (Android) e modos de background BLE (iOS) |
| Evitar falso positivo | Histerese de RSSI, janela de confirmação, sensibilidade configurável |
| Privacidade de localização | Enviar GPS somente em alarme; criptografar no trânsito |
| Roubo do celular do dono | Revogação remota da credencial, PIN de recuperação |
| Bateria do dispositivo | Advertising lento armado, sleep profundo, acelerômetro como wake-up |

---

## 8. Roteiro nível hero

Visão geral dos tópicos avançados, em ordem sugerida de estudo. Cada item tem escopo e primeiro passo prático.

| Tema | Por que importa | Primeiro experimento |
|---|---|---|
| UWB | Distância e direção com precisão de centímetros | Chaves digitais, localizar objetos |
| Edge AI | Inferência no dispositivo, sem nuvem | Classificar vibração com TFLite |
| Mesh | Cobertura ampla sem roteador | BLE Mesh ou Thread entre ESP32 |
| Protocolo próprio | Controle total sobre eficiência e segurança | Frame binário com CRC e versão |
| Bike inteligente | Integra tudo: GPS, BLE, NFC, sensores | Antifurto e telemetria de pedalada |
| Firmware FreeRTOS | Concorrência determinística no MCU | Tarefas para sensor, rádio e UI |

### 8.1 UWB

Ultra Wideband mede o tempo de voo do sinal e obtém distância e ângulo com precisão de 10 a 30 cm, resistente a ataques de relay (diferente do RSSI do BLE). Está nos iPhones recentes (Nearby Interaction), em aparelhos Android com UWB e em chips como o Qorvo DW3000. Em Flutter o acesso é via platform channels (capítulo 29): Nearby Interaction no iOS e a API `androidx.core.uwb` no Android. Aplicações: chave digital que só destrava quando o dono está a menos de 1 m, localizar objetos com seta de direção.

### 8.2 Edge AI

Rodar modelos no próprio dispositivo reduz latência, custo e exposição de dados. Exemplos: detectar tentativa de arrombamento pela vibração, reconhecer padrões de pedalada, detectar anomalias em consumo. Ferramentas: TensorFlow Lite Micro no ESP32, `tflite_flutter` no app, e Edge Impulse para coleta e treino. Fluxo: coletar dados por BLE, treinar offline, quantizar (int8) e embarcar. O capítulo 37 trata de IA no app.

### 8.3 Mesh

Em BLE Mesh, nós retransmitem mensagens (flooding gerenciado), cobrindo prédios inteiros. Thread/Matter oferecem IP sobre 802.15.4 com roteamento próprio. Para o app Flutter, o celular normalmente é um "provisioner" ou usa um nó proxy GATT, e a complexidade fica no firmware. Use mesh quando houver dezenas de nós e baixa taxa de dados.



### 8.4 Protocolo próprio

Um protocolo binário compacto reduz energia e é mais fácil de proteger. Estrutura recomendada de frame:

```text
 +------+-----+-----+--------+---------+-------+
 | SOF  | VER | CMD | LEN    | PAYLOAD | CRC16 |
 | 1 B  | 1 B | 1 B | 1-2 B  | N bytes | 2 B   |
 +------+-----+-----+--------+---------+-------+
```

Codificador e decodificador em Dart:

O frame `Frame(versao, cmd, payload)` serializa `SOF (0xA5) | VER | CMD | LEN | PAYLOAD | CRC16` e o decodificador rejeita qualquer pacote cujo tamanho ou CRC-16/CCITT-FALSE (polinômio 0x1021, valor inicial 0xFFFF) não confira.

Defina versionamento desde o início, reserve comandos para OTA e inclua autenticação (MAC e contador) em qualquer comando que altere estado.

### 8.5 Bike inteligente

Projeto integrador que reúne tudo o que foi visto:

| Módulo | Tecnologia |
|---|---|
| Identificação e destrava | NFC no quadro (bootstrap) + biometria |
| Telemetria | BLE: cadência, velocidade, bateria, temperatura |
| Antifurto | Acelerômetro, alarme local, GPS e 4G |
| Rota e histórico | GPS no app, Drift, sincronização MQTT |
| Segurança | ECDH, AES-GCM, OTA assinado |
| Painel | Dashboard com gráficos e alertas |



Ordem de construção: primeiro leitura de sensores e BLE; depois bootstrap NFC; depois antifurto; por fim OTA e nuvem.

### 8.6 Firmware com FreeRTOS

No ESP32 (ESP-IDF ou Arduino com FreeRTOS embutido), divida o firmware em tarefas com prioridades e comunique-se por filas, em vez de loops com `delay`.

```text
 Tarefa sensor (prio 3) --fila--> Tarefa processamento (prio 2) --fila--> Tarefa BLE (prio 2)
 Tarefa watchdog (prio 5)          Tarefa GPS (prio 1)
```

```c
typedef struct { float aceleracao; uint32_t ts; } amostra_t;
static QueueHandle_t fila;

static void tarefa_sensor(void *arg) {
    TickType_t ultimo = xTaskGetTickCount();
    for (;;) {
        amostra_t a = { .aceleracao = ler_imu(), .ts = esp_log_timestamp() };
        xQueueSend(fila, &a, 0);
        vTaskDelayUntil(&ultimo, pdMS_TO_TICKS(20)); // 50 Hz determinístico
    }
}

static void tarefa_ble(void *arg) {
    amostra_t a;
    for (;;) if (xQueueReceive(fila, &a, portMAX_DELAY)) ble_notificar(&a, sizeof(a));
}

void app_main(void) {
    fila = xQueueCreate(32, sizeof(amostra_t));
    xTaskCreate(tarefa_sensor, "sensor", 4096, NULL, 3, NULL);
    xTaskCreate(tarefa_ble, "ble", 4096, NULL, 2, NULL);
}
```

Conceitos-chave: prioridades e preempção, filas e semáforos, mutex contra condição de corrida, watchdog, deep sleep e atualizações OTA com partição dupla.

---

## 9. Erros comuns

| Erro | Consequência | Correção |
|---|---|---|
| Usar Just Works para travas e dados sensíveis | Vulnerável a MITM | OOB via NFC e criptografia de aplicação |
| Depender do MAC no iOS | Conexão não funciona | Usar UUID de serviço e dados no advertising |
| Chave fixa em todos os dispositivos | Um vazamento compromete todos | Chave por dispositivo, derivada com HKDF |
| Nonce repetido em AES-GCM | Quebra a segurança da cifra | Nonce aleatório de 12 bytes ou contador seguro |
| Sem anti-replay nos comandos | Atacante repete "abrir" | Contador monotônico mais HMAC |
| Usar RSSI cru como distância | Falsos alarmes | Média móvel e histerese |
| Misturar plugin e regra de negócio | Código intestável | Interfaces, repositórios e UseCases |
| Depender do broker para cenas locais | Casa parada sem internet | BLE local primeiro, MQTT como extra |
| Outbox sem limite | Banco enorme | Política de descarte por tipo |
| Ignorar background no iOS e Android | Antifurto para de funcionar | Foreground service e background modes |

---

## 10. Projeto TaskFlow – Etapa 13: pareamento por NFC

### Objetivo e resultado

Chegamos à última etapa de hardware do TaskFlow (as etapas 14 e 15, de tema, estão nos capítulos 3 e 4). Nas etapas 11 e 12 construímos duas peças separadas: o BLE, que lista e conecta em sensores, e o NFC, que lê e grava tags com o link de uma tarefa. Agora vamos juntá-las: o usuário encosta o celular na tag, o app descobre qual sensor ela representa e conecta nele, sem varredura manual.

Ao final desta etapa o TaskFlow:

- grava na tag o link da tarefa e o sensor, no formato `taskflow://task/<id>?sensor=<mac>`;
- tem o botão "Parear por NFC" na tela de sensores (lê a tag e conecta);
- abre direto a tela `/sensors/<mac>` quando a tag é aberta de fora do app (deep link);
- tem um `PairingService` que orquestra NFC e BLE e é testado com fakes.

> **Honestidade sobre a verificação:** esta etapa foi verificada com `flutter analyze` e `flutter test`, usando fakes de NFC e de BLE. Ela **não foi testada com tag NFC nem com sensor BLE reais**. Antes de publicar, repita o roteiro em aparelhos físicos.

### O fluxo

```text
  encostou o celular na tag
            |
            v
   NfcService.readUri()          le o texto da tag
            |
            v
   parseTaskLink(uri)            taskflow://task/t1?sensor=AA%3ABB...
            |                    -> (taskId: t1, sensorId: AA:BB:...)
            |-- sem sensor ----> Failure("Esta tag não tem um sensor associado")
            v
   BleRepository.connect(sensorId)
            |-- erro ----------> Failure("Não foi possível conectar ao sensor: ...")
            v
   Success(link)  ->  context.push('/sensors/<sensorId>')
```

### Passo 1: o link passa a carregar o sensor

Até a etapa 12, o link só tinha o id da tarefa. Agora ele aceita um parâmetro opcional `sensor`. Usamos `Uri(...)` para montar o texto, assim o MAC (com dois-pontos) é codificado corretamente.

Arquivo `lib/features/nfc/domain/task_link.dart`:

```dart
String taskUri(String id, {String? sensorId}) {
  return Uri(
    scheme: 'taskflow',
    host: 'task',
    pathSegments: [id],
    queryParameters: sensorId == null ? null : {'sensor': sensorId},
  ).toString();
}

typedef TaskLink = ({String taskId, String? sensorId});
```

O `typedef` é um record nomeado: leve, imutável e sem classe nova. O parser que antes devolvia só o id (`taskIdFromUri`) vira `parseTaskLink`, que devolve o record completo (`taskId` e `sensorId` opcional, lido de `uri.queryParameters['sensor']`). Mantivemos `taskIdFromUri` como atalho, para não quebrar quem já a usava.

### Passo 2: o PairingService

Este é o coração da etapa. Ele depende só de duas abstrações que já existiam (`NfcService` e `BleRepository`), então roda em teste sem hardware.

Arquivo `lib/features/nfc/data/pairing_service.dart`:

```dart
class PairingService {
  const PairingService(this._nfc, this._ble);

  final NfcService _nfc;
  final BleRepository _ble;

  /// "Encostou -> conecta": lê a tag, extrai o sensor e conecta.
  Future<Result<TaskLink>> pairFromTag() async {
    final read = await _nfc.readUri();
    if (read case Failure(:final message)) return Failure(message);

    final link = parseTaskLink(Uri.parse((read as Success<String>).value));
    final sensorId = link?.sensorId;
    if (link == null || sensorId == null) {
      return const Failure('Esta tag não tem um sensor associado');
    }

    try {
      await _ble.connect(sensorId);
    } on Object catch (e) {
      return Failure('Não foi possível conectar ao sensor: $e');
    }
    return Success(link);
  }

  /// Grava na tag a tarefa e o sensor que andam juntos.
  Future<Result<void>> writePairing({
    required String taskId,
    required String sensorId,
  }) =>
      _nfc.writeUri(taskUri(taskId, sensorId: sensorId));
}
```

Repare que toda falha vira `Failure` com mensagem pronta para o usuário: nada de exceção escapando para a interface.

### Passo 3: o provider

Arquivo `lib/features/nfc/presentation/nfc_providers.dart`:

```dart
final pairingServiceProvider = Provider<PairingService>(
  (ref) => PairingService(
    ref.watch(nfcServiceProvider),
    ref.watch(bleRepositoryProvider),
  ),
);
```

Nos testes de widget, basta sobrescrever `nfcServiceProvider` e `bleRepositoryProvider` com os fakes.

### Passo 4: o botão "Parear por NFC"

Na `SensorScanPage`, adicionamos um ícone de NFC na barra superior. O método `_pairByNfc` chama o serviço e decide o que mostrar com um `switch` sobre o `Result`.

Arquivo `lib/features/sensors/presentation/sensor_scan_page.dart`:

```dart
Future<void> _pairByNfc(BuildContext context, WidgetRef ref) async {
  final result = await ref.read(pairingServiceProvider).pairFromTag();
  if (!context.mounted) return;
  switch (result) {
    case Success(:final value):
      context.push('/sensors/${value.sensorId}');
    case Failure(:final message):
      _snack(context, message);
  }
}
```

O `context.mounted` evita usar o contexto depois que a tela foi fechada durante a espera pela tag.

### Passo 5: gravar a tag (tarefa + sensor)

Cada sensor listado ganhou um segundo ícone de NFC: "Gravar tag deste sensor". Ao tocar, o app pede para escolher uma tarefa pendente num `showModalBottomSheet` e grava o par na tag.

Arquivo `lib/features/sensors/presentation/sensor_scan_page.dart`:

O método `_writeTag` lê `tasksProvider`, mostra as tarefas pendentes e, com o id escolhido, chama `pairingServiceProvider.writePairing(taskId: taskId, sensorId: sensorId)`; o resultado vira a mensagem "Tag gravada!" ou o erro.

### Passo 6: o redirect do GoRouter

Quando a tag é lida fora do app (o sistema abre o link `taskflow://...`), quem decide a tela é o `redirect` do roteador. Se o link tem sensor, vamos para o sensor; senão, para a tarefa.

Arquivo `lib/app/router.dart`:

```dart
redirect: (context, state) {
  if (state.uri.path == '/') return '/tasks'; // raiz cai na lista
  // Deep link (tag NFC ou intent): taskflow://task/<id>[?sensor=<id>]
  final link = parseTaskLink(state.uri);
  if (link == null) return null;
  final sensor = link.sensorId;
  return sensor != null ? '/sensors/$sensor' : '/tasks/${link.taskId}';
},
```

### Passo 7: os testes

O `FakeBleRepository` ganhou a opção `failOnConnect`, que lança `StateError('sensor fora de alcance')` ao conectar. Com ela e o `FakeNfcService` da etapa 12, cobrimos o caminho feliz e as falhas.

Arquivo `test/features/nfc/pairing_service_test.dart`:

```dart
test('encostou a tag: lê o sensor e conecta via BLE', () async {
  final ble = FakeBleRepository();
  final nfc = FakeNfcService(tag: taskUri('t1', sensorId: mac));

  final result = await PairingService(nfc, ble).pairFromTag();

  expect((result as Success<TaskLink>).value.taskId, 't1');
  expect(ble.connected, {mac});
});
```

O arquivo também testa: ida e volta de `taskUri`/`parseTaskLink` (o MAC sai codificado como `AA%3ABB%3A...`), falha de NFC indisponível, falha de BLE ("fora de alcance") e `writePairing` gravando tarefa e sensor na tag.

### Como testar

1. Na raiz do projeto, rode `flutter analyze` e `flutter test`. Os testes de `pairing_service_test.dart` usam fakes e não precisam de aparelho.
2. Em um aparelho Android com NFC e um sensor BLE (por exemplo, o ESP32 do capítulo 33), abra a tela Sensores e toque no ícone de NFC ao lado do sensor.
3. Escolha uma tarefa e aproxime uma tag gravável: deve aparecer "Tag gravada!".
4. Toque em "Parear por NFC" e encoste a mesma tag: o app deve conectar e abrir a tela do sensor.
5. Com o app fechado, encoste a tag: o link deve abrir o TaskFlow direto em `/sensors/<mac>`.
6. Encoste uma tag só de tarefa (sem `?sensor=`): deve aparecer "Esta tag não tem um sensor associado".

Lembre: os passos 2 a 6 são o roteiro para aparelhos reais e ainda não foram executados nesta etapa.

### O que aprendemos

- Um link pode carregar mais de um dado: o parâmetro `?sensor=` transforma a tag em ponte entre tarefa e sensor.
- Orquestrar duas tecnologias em um serviço (`PairingService`) mantém a interface simples e o fluxo testável.
- Records nomeados (`TaskLink`) e `Result` com `switch` deixam o código curto e as falhas explícitas.
- O redirect do GoRouter centraliza o deep link: a mesma regra serve ao botão e à tag lida fora do app.
- Fakes provam a lógica, mas não substituem o teste com hardware real.

### Fim do projeto

O TaskFlow nasceu como uma lista de tarefas em Dart puro e terminou como um app offline-first com tempo real, código nativo, BLE, NFC e tema escolhido pelo usuário. Resumo das 15 etapas:

| Etapa | Tema | Capítulo do livro |
|---|---|---|
| 01 | Dart essencial | 21 |
| 02 | Widgets e layout | 22 |
| 03 | Estado | 23 |
| 04 | Navegação com GoRouter | 24 |
| 05 | API com Dio | 25 |
| 06 | Persistência local (Drift) | 26 |
| 07 | Offline-first e sincronização | 27 |
| 08 | Performance | 28 |
| 09 | Tempo real | 30 |
| 10 | Platform channels | 29 |
| 11 | BLE e sensor | 32 e 33 |
| 12 | NFC | 34 |
| 13 | BLE + NFC (pareamento) | 35 |
| 14 | Tema claro e escuro | 3 |
| 15 | Multi-tema | 4 |

O código final completo do TaskFlow está nos Apêndices A e B.

Ideias de próximos passos:

1. **Backend real:** trocar a API simulada por um servidor próprio com autenticação e sincronização de verdade (capítulo 38).
2. **MQTT:** publicar as leituras do sensor e receber comandos pelo broker, como visto na seção 4 deste capítulo.
3. **Firmware ESP32:** escrever o firmware do sensor com identificação por NFC e assinatura dos dados, fechando o ciclo de hardware e software.

---

## 11. Resumo

NFC entrega confiança e bootstrap, BLE entrega o canal de dados, MQTT conecta o sistema à nuvem e a arquitetura em camadas com segurança em profundidade sustenta tudo. Checklist final de produção:

- [ ] Pareamento por NFC com segredo OOB e assinatura do payload.
- [ ] Reconexão automática com backoff exponencial.
- [ ] Camadas separadas e providers substituíveis em testes.
- [ ] Chaves por dispositivo em secure storage; nada sensível no binário.
- [ ] Comandos autenticados com contador anti-replay.
- [ ] MQTT com TLS, Last Will, QoS definido e outbox persistente.
- [ ] Operação crítica local por BLE, independente de internet.
- [ ] Biometria e verificação de ambiente em operações sensíveis.
- [ ] Atualização de firmware (OTA) assinada.
- [ ] Testes em aparelhos reais Android e iOS, incluindo cenários de background.
