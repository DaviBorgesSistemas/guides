# NFC no Flutter – Guia de Referência

## Índice

- [1. Fundamentos de NFC](#1-fundamentos-de-nfc)
  - [1.1 Como o NFC funciona](#11-como-o-nfc-funciona)
  - [1.2 Modos de operação](#12-modos-de-operação)
  - [1.3 Tipos de tags e UID](#13-tipos-de-tags-e-uid)
- [2. NDEF na prática](#2-ndef-na-prática)
  - [2.1 Estrutura de mensagem e registro](#21-estrutura-de-mensagem-e-registro)
  - [2.2 Tipos de registro mais usados](#22-tipos-de-registro-mais-usados)
- [3. Configuração de plataforma](#3-configuração-de-plataforma)
  - [3.1 Android](#31-android)
  - [3.2 iOS](#32-ios)
  - [3.3 Diferenças entre Android e iOS](#33-diferenças-entre-android-e-ios)
- [4. Pacotes Flutter](#4-pacotes-flutter)
  - [4.1 nfc_manager](#41-nfc_manager)
  - [4.2 flutter_nfc_kit](#42-flutter_nfc_kit)
  - [4.3 Qual escolher](#43-qual-escolher)
- [5. Leitura e escrita](#5-leitura-e-escrita)
  - [5.1 Sessões: startSession e stopSession](#51-sessões-startsession-e-stopsession)
  - [5.2 Lendo texto e URL](#52-lendo-texto-e-url)
  - [5.3 Escrevendo texto, URL e MIME](#53-escrevendo-texto-url-e-mime)
  - [5.4 Lendo o UID](#54-lendo-o-uid)
  - [5.5 Camada de serviço testável](#55-camada-de-serviço-testável)
- [6. Host Card Emulation no Android](#6-host-card-emulation-no-android)
  - [6.1 Conceitos: APDU e AID](#61-conceitos-apdu-e-aid)
  - [6.2 Serviço HCE em Kotlin](#62-serviço-hce-em-kotlin)
  - [6.3 Ponte com Flutter via MethodChannel](#63-ponte-com-flutter-via-methodchannel)
- [7. Segurança](#7-segurança)
  - [7.1 Ameaças comuns](#71-ameaças-comuns)
  - [7.2 Challenge-response com nonce](#72-challenge-response-com-nonce)
  - [7.3 Criptografia do payload](#73-criptografia-do-payload)
- [8. NFC e banco local](#8-nfc-e-banco-local)
- [9. Projeto: NFC Toolkit](#9-projeto-nfc-toolkit)
- [10. Projeto: Sistema de acesso NFC](#10-projeto-sistema-de-acesso-nfc)
- [11. Erros comuns](#11-erros-comuns)
- [12. Projeto TaskFlow – Etapa 12: tarefas em tags NFC](#12-projeto-taskflow--etapa-12-tarefas-em-tags-nfc)
- [13. Checklist](#13-checklist)

---

> Os pacotes citados mudam com frequência. Confira a versão atual no pub.dev antes de fixar no `pubspec.yaml`. Este capítulo continua a trilha iniciada no capítulo 32 (BLE) e no capítulo 33 (BLE com ESP32) e prepara o capítulo 35 (BLE e NFC em IoT).

## 1. Fundamentos de NFC

### 1.1 Como o NFC funciona

NFC (Near Field Communication) é um padrão de comunicação sem fio de curtíssimo alcance (até cerca de 4 cm) que opera em 13,56 MHz, baseado em acoplamento indutivo. O leitor gera um campo eletromagnético; a tag, que não tem bateria, usa a energia desse campo para responder.

```text
   Leitor (celular)                        Tag passiva
 +-------------------+                 +------------------+
 |  Antena (bobina)  |  campo 13,56MHz |  Antena + chip   |
 |   gera campo  ====|~~~~~~~~~~~~~~~~>|==== energiza     |
 |                   |<~~~~~~~~~~~~~~~~|  modula resposta |
 +-------------------+   dados (ISO)   +------------------+
        ~ 0 a 4 cm
```

| Característica | Valor típico |
|---|---|
| Frequência | 13,56 MHz |
| Alcance | até 4 cm |
| Velocidade | 106 a 424 kbit/s |
| Energia da tag | extraída do campo (passiva) |
| Padrões | ISO 14443 (A/B), ISO 15693, FeliCa (JIS X 6319-4), ISO 18092 |
| Latência de "pareamento" | menos de 100 ms |

### 1.2 Modos de operação

| Modo | Descrição | Suporte no Flutter |
|---|---|---|
| Reader/Writer | O celular lê e grava tags | Android e iOS |
| Card Emulation (HCE) | O celular se comporta como um cartão | Somente Android (via código nativo) |
| Peer-to-peer (Android Beam) | Troca entre dois celulares | Descontinuado no Android 14 |

Comunicação passiva: o leitor é ativo (gera campo) e a tag é passiva. Comunicação ativa: os dois lados geram campo alternadamente (modo raro, usado no P2P antigo). Em apps modernos, trabalhe quase sempre com leitor ativo e tag passiva.

### 1.3 Tipos de tags e UID

A NFC Forum define quatro tipos de tag. Na prática você vai encontrar chips comerciais mapeados nesses tipos.

| Tipo | Base | Chips comuns | Memória | Observação |
|---|---|---|---|---|
| Tipo 1 | ISO 14443-A (Topaz) | Topaz 512 | 96 B a 2 KB | Antiga, pouco usada |
| Tipo 2 | ISO 14443-A | NTAG213/215/216, MIFARE Ultralight | 144 B a 888 B | A mais comum e barata |
| Tipo 3 | FeliCa | FeliCa Lite, Suica | 1 a 9 KB | Mercado japonês |
| Tipo 4 | ISO 14443-4 (ISO-DEP) | DESFire, JCOP, cartões bancários | 2 a 32 KB+ | Usa APDU; base do HCE |
| MIFARE Classic | ISO 14443-A proprietário | Classic 1K/4K | 1 KB/4 KB | Criptografia CRYPTO1 quebrada; iOS não lê |

Escolha de chip para projetos de hobby e prototipação:

| Chip | Memória útil | Uso recomendado |
|---|---|---|
| NTAG213 | 144 bytes | URL curta, ID |
| NTAG215 | 504 bytes | Crachás, amiibo, payload customizado |
| NTAG216 | 888 bytes | Payload maior, vCard |
| MIFARE DESFire EV2/EV3 | KBs | Controle de acesso real, com AES |

O **UID** é o identificador único gravado de fábrica (4, 7 ou 10 bytes). Ele é útil para identificar a tag, mas **não é segredo e pode ser clonado**: existem tags "magic" com UID regravável. Nunca use somente o UID como credencial de acesso; veja a seção de segurança.

---

## 2. NDEF na prática

### 2.1 Estrutura de mensagem e registro

NDEF (NFC Data Exchange Format) é o formato padronizado para dados em tags. Uma **mensagem** contém um ou mais **registros**.

```text
Mensagem NDEF
+-----------+-----------+-----------+
| Registro1 | Registro2 | RegistroN |
+-----------+-----------+-----------+
```

Cada registro contém flags (MB/ME/SR/IL), TNF, tamanhos de tipo e payload, ID opcional, tipo e payload. O campo **TNF** (Type Name Format) define como interpretar o tipo.

| TNF | Nome | Exemplo |
|---|---|---|
| 0x00 | Empty | Registro vazio |
| 0x01 | Well-known | `T` (texto), `U` (URI) |
| 0x02 | MIME media | `application/vnd.meuapp.badge` |
| 0x03 | Absolute URI | URI completa no tipo |
| 0x04 | External type | `meuapp.com:badge` |
| 0x05 | Unknown | Tipo desconhecido |

### 2.2 Tipos de registro mais usados

| Registro | Uso | Observação |
|---|---|---|
| Texto (`T`) | String com idioma | Primeiro byte: flags de encoding e tamanho do código de idioma |
| URI (`U`) | Links, `tel:`, `mailto:` | Primeiro byte é um prefixo abreviado (`0x04` = `https://`) |
| MIME | Payload binário/JSON do seu app | Ideal para dados customizados |
| External type | Dados do seu domínio | Recomendado pela NFC Forum para apps próprios |
| Android Application Record (AAR) | Abre ou instala seu app | Somente Android |

Dica: para dados da sua aplicação, prefira MIME ou external type. Isso permite que o Android roteie a tag direto para o seu app via intent filter.

---

## 3. Configuração de plataforma

### 3.1 Android

`android/app/src/main/AndroidManifest.xml`:

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.NFC" />
    <uses-feature android:name="android.hardware.nfc" android:required="true" />

    <application android:label="nfc_toolkit">
        <activity android:name=".MainActivity" android:exported="true"
                  android:launchMode="singleTop">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
            <!-- Abre o app ao aproximar uma tag com este MIME -->
            <intent-filter>
                <action android:name="android.nfc.action.NDEF_DISCOVERED" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="application/vnd.meuapp.badge" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

Pontos importantes:

- `launchMode="singleTop"` evita criar uma nova Activity a cada tag.
- Sem `uses-feature`, o app aparece para aparelhos sem NFC; trate a ausência com `NfcManager.instance.isAvailable()`.
- O usuário precisa ativar o NFC nas configurações do aparelho.

### 3.2 iOS

Requisitos: iPhone 7 ou superior, iOS 13+ para leitura e escrita de tags NDEF, conta de desenvolvedor paga (a capability exige provisioning profile apropriado).

1. No Xcode, abra o target Runner, aba Signing & Capabilities, adicione **Near Field Communication Tag Reading**.
2. Verifique o arquivo `ios/Runner/Runner.entitlements`.
3. Adicione a descrição de uso no `Info.plist`.

`ios/Runner/Runner.entitlements`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>com.apple.developer.nfc.readersession.formats</key>
    <array>
        <string>NDEF</string>
        <string>TAG</string>
    </array>
</dict>
</plist>
```

`ios/Runner/Info.plist` (trecho):

```xml
<key>NFCReaderUsageDescription</key>
<string>Usamos o NFC para ler e gravar tags do seu equipamento.</string>
<key>com.apple.developer.nfc.readersession.iso7816.select-identifiers</key>
<array><string>F0010203040506</string></array>
```

Sem o AID listado em `select-identifiers`, o CoreNFC recusa a conexão ISO 7816 com o cartão.

### 3.3 Diferenças entre Android e iOS

| Aspecto | Android | iOS (CoreNFC) |
|---|---|---|
| Início da leitura | Pode ser em foreground dispatch sem UI do sistema | Sempre mostra a folha de leitura do sistema |
| Leitura em background | Sim, via intent filter | Sim para NDEF em iPhone XS+, limitado a URLs/tipos específicos |
| Escrita NDEF | Sim | Sim (iOS 13+), com sessão ativa |
| Card Emulation | HCE livre | Restrito (NFC and SE Platform, por região e entitlement especial) |
| MIFARE Classic | Em chips NXP compatíveis | Não suportado |
| Timeout de sessão | Controlado pelo app | 60 s, encerra sozinho |
| Alcance de UID | Livre | Disponível em sessões TAG |
| Permissão | Manifest | Entitlement + Info.plist |

No Android o app escuta a tag de forma passiva e lê em silêncio; no iOS cada leitura começa com `beginSession`, a folha do sistema aparece, o usuário aproxima a tag e a sessão se encerra no callback.

Consequência de design: em iOS, cada leitura é uma ação explícita do usuário; planeje a UX com um botão "Escanear" e não um loop automático.

---

## 4. Pacotes Flutter

### 4.1 nfc_manager

Pacote mais usado para leitura e escrita de NDEF e acesso por tecnologia (NfcA, IsoDep, MifareClassic, FeliCa e outras). Cuidado: a API mudou entre versões maiores (tipos de tag e helpers NDEF). Os exemplos deste capítulo usam a API clássica (3.x); confira o changelog se estiver em uma versão mais nova.

```yaml
dependencies:
  nfc_manager: ^3.5.0   # confira a versão atual no pub.dev
```

Verifique a disponibilidade antes de tudo com `await NfcManager.instance.isAvailable()`.

### 4.2 flutter_nfc_kit

Foco em uma API mais alto nível: `poll()` retorna a tag, e há métodos diretos para `transceive`, leitura de NDEF e autenticação MIFARE. Funciona bem para scripts de APDU.

```yaml
dependencies:
  flutter_nfc_kit: ^3.5.0   # confira a versão atual no pub.dev
```

```dart
Future<void> lerComKit() async {
  if (await FlutterNfcKit.nfcAvailability != NFCAvailability.available) return;

  final tag = await FlutterNfcKit.poll(
    timeout: const Duration(seconds: 15),
    iosAlertMessage: 'Aproxime a tag do iPhone',
  );
  print('Tipo: ${tag.type} | UID: ${tag.id} | Standard: ${tag.standard}');

  if (tag.ndefAvailable ?? false) {
    for (final r in await FlutterNfcKit.readNDEFRecords(cached: false)) {
      print(r);
    }
  }
  await FlutterNfcKit.finish(iosAlertMessage: 'Leitura concluída');
}
```

Exemplo de APDU com `transceive`:

Depois do `poll`, valide `tag.type == NFCTagType.iso7816` e envie o APDU com `FlutterNfcKit.transceive('00A4040007F001020304050600')` (SELECT do AID `F0010203040506`); uma resposta terminada em `9000` indica sucesso. Chame `finish()` ao terminar.

### 4.3 Qual escolher

| Critério | nfc_manager | flutter_nfc_kit |
|---|---|---|
| API | Orientada a callback (`startSession`) | Orientada a `await` (`poll`) |
| NDEF | Helpers completos (`Ndef`, `NdefMessage`, `NdefRecord`) | Leitura e escrita básicas |
| Tecnologias | Muitas (NfcA, IsoDep, MifareClassic, FeliCa, Iso15693) | Principais, abstraídas |
| Sessão contínua (várias tags) | Boa | Uma tag por `poll` |
| Curva de aprendizado | Média | Baixa |

Regra prática: para NDEF e fluxo de várias leituras, use nfc_manager. Para scripts de APDU, autenticação e testes rápidos, flutter_nfc_kit.

---

## 5. Leitura e escrita

### 5.1 Sessões: startSession e stopSession

Todo acesso à tag acontece dentro de uma **sessão**. A sessão deve ser encerrada para liberar o hardware (e, no iOS, fechar a folha do sistema).

```dart
import 'package:nfc_manager/nfc_manager.dart';

Future<void> iniciarLeitura() async {
  NfcManager.instance.startSession(
    pollingOptions: {NfcPollingOption.iso14443, NfcPollingOption.iso15693},
    alertMessage: 'Aproxime a tag',          // usado no iOS
    onDiscovered: (NfcTag tag) async {
      // acesse a tag aqui
      await NfcManager.instance.stopSession(alertMessage: 'Tag lida');
    },
    onError: (error) async {
      // sessão invalidada (timeout, cancelamento do usuário, etc.)
    },
  );
}

Future<void> cancelar() async {
  await NfcManager.instance.stopSession(errorMessage: 'Cancelado');
}
```

Ciclo de vida da sessão:

A sessão vai de `startSession` até `onDiscovered`, onde você lê ou grava e chama `stopSession`; timeout ou cancelamento chamam `onError` e encerram a sessão.

Boas práticas:

- Chame `stopSession` em `dispose` do widget ou controlador.
- Nunca inicie duas sessões simultâneas.
- No iOS, passe mensagens claras para `alertMessage`, `errorMessage` e `alertMessage` de sucesso.
- Trate `onError` como fluxo normal, não como exceção fatal.

### 5.2 Lendo texto e URL

```dart
String decodificarTexto(Uint8List p) {
  final status = p.first;
  final tamIdioma = status & 0x3F;
  final bytes = p.sublist(1 + tamIdioma);
  return (status & 0x80) != 0 ? String.fromCharCodes(bytes) : utf8.decode(bytes);
}

String decodificarUri(Uint8List p) {
  const prefixos = ['', 'http://www.', 'https://www.', 'http://', 'https://', 'tel:', 'mailto:'];
  final i = p.first;
  return (i < prefixos.length ? prefixos[i] : '') + utf8.decode(p.sublist(1));
}

List<String> interpretarNdef(NdefMessage m) => [
      for (final r in m.records)
        if (r.typeNameFormat == NdefTypeNameFormat.nfcWellknown &&
            String.fromCharCodes(r.type) == 'T')
          'Texto: ${decodificarTexto(r.payload)}'
        else if (r.typeNameFormat == NdefTypeNameFormat.nfcWellknown)
          'URI: ${decodificarUri(r.payload)}'
        else if (r.typeNameFormat == NdefTypeNameFormat.media)
          'MIME ${String.fromCharCodes(r.type)}: ${utf8.decode(r.payload, allowMalformed: true)}'
        else
          'Outro: ${r.payload.length} bytes',
    ];
```

### 5.3 Escrevendo texto, URL e MIME

```dart
NdefRecord registroTexto(String texto, {String idioma = 'pt'}) {
  final lang = utf8.encode(idioma);
  return NdefRecord(
    typeNameFormat: NdefTypeNameFormat.nfcWellknown,
    type: Uint8List.fromList([0x54]), // 'T'
    identifier: Uint8List(0),
    payload: Uint8List.fromList([lang.length, ...lang, ...utf8.encode(texto)]),
  );
}

NdefRecord registroMime(String mime, Map<String, dynamic> json) => NdefRecord(
      typeNameFormat: NdefTypeNameFormat.media,
      type: Uint8List.fromList(utf8.encode(mime)),
      identifier: Uint8List(0),
      payload: Uint8List.fromList(utf8.encode(jsonEncode(json))),
    );

Future<void> gravar(List<NdefRecord> registros) async {
  await NfcManager.instance.startSession(
    pollingOptions: {NfcPollingOption.iso14443},
    alertMessage: 'Aproxime a tag para gravar',
    onDiscovered: (tag) async {
      final ndef = Ndef.from(tag);
      try {
        if (ndef == null || !ndef.isWritable) throw Exception('Tag protegida ou sem NDEF');
        final msg = NdefMessage(registros);
        if (msg.byteLength > ndef.maxSize) throw Exception('Excede ${ndef.maxSize} B');
        await ndef.write(msg);
        await NfcManager.instance.stopSession(alertMessage: 'Gravado');
      } catch (e) {
        await NfcManager.instance.stopSession(errorMessage: e.toString());
      }
    },
  );
}
```

Para URL, o payload é `[0x04, ...utf8.encode(urlSemHttps)]` em um registro well-known de tipo `U` (0x55).

Exemplo de uso para payload customizado:

Para payload customizado, grave `registroMime('application/vnd.meuapp.badge', {'v': 1, 'uid': 'user-42', 'role': 'operador'})`.

Dicas de capacidade: um registro de texto ou URI adiciona de 4 a 7 bytes de overhead; uma NTAG213 (144 B) comporta uma URL curta, mas não um JSON grande.

### 5.4 Lendo o UID

O UID vem das tecnologias de baixo nível. Em Android, o `NfcTag` expõe `tag.data` com mapas por tecnologia.

Em Android use `NfcTagAndroid.from(tag)?.id`; em iOS use `MiFareIos.from(tag)?.identifier` ou `Iso7816Ios.from(tag)?.identifier` (imports `nfc_manager_android.dart` e `nfc_manager_ios.dart` na API 4.x; na 3.x, leia `tag.data['nfca']['identifier']`). Formate os bytes em hexadecimal separados por dois-pontos. Em HCE, alguns aparelhos geram UID aleatório; em tags físicas o UID é estável.

Atenção: em Android 10 e superiores alguns aparelhos geram UID aleatório em modo HCE; em tags físicas o UID é estável.

### 5.5 Camada de serviço testável

Isole o plugin atrás de uma interface para poder testar e trocar implementações.

```dart
abstract interface class NfcService {
  Future<bool> disponivel();
  Future<TagInfo> lerUmaVez({Duration timeout});
  Future<void> escrever(List<NdefRecord> registros);
  Future<void> cancelar();
}

class TagInfo {
  final String uid;
  final List<String> registros;
  final DateTime lidaEm;
  TagInfo({required this.uid, required this.registros, DateTime? lidaEm})
      : lidaEm = lidaEm ?? DateTime.now();
}

// Implementação: abra a sessão, complete um Completer<TagInfo> em onDiscovered,
// chame stopSession em todos os caminhos e aplique .timeout(...) ao future.
```

O padrão `Completer` transforma o callback em `Future`, e o `timeout` garante que a sessão seja encerrada se nenhuma tag aparecer.

---

## 6. Host Card Emulation no Android

### 6.1 Conceitos: APDU e AID

HCE permite que o celular se comporte como um cartão ISO-DEP, sem Secure Element. O leitor externo envia comandos **APDU** (Application Protocol Data Unit) e o app responde.

| Termo | Significado |
|---|---|
| AID | Application Identifier (5 a 16 bytes) que seleciona o "aplicativo" do cartão |
| APDU de comando | CLA, INS, P1, P2, Lc, dados, Le |
| APDU de resposta | dados + SW1 SW2 (status) |
| `9000` | Sucesso |
| `6A82` | Arquivo ou aplicação não encontrada |
| `6985` | Condição de uso não satisfeita |
| `6D00` | INS não suportada |

```text
Leitor                                  Celular (HCE)
  |-- SELECT AID  00A40400 07 F001...  -->|  Android roteia pelo AID
  |<-- 9000 ----------------------------|
  |-- GET_CHALLENGE 80CA0000 -------->|
  |<-- nonce(16) + 9000 ---------------|
  |-- AUTH 80A00000 [resposta HMAC] ->|
  |<-- token + 9000 -------------------|
```

O sistema Android roteia o APDU `SELECT` para o seu serviço apenas se o AID declarado coincidir. Escolha AIDs proprietários iniciando com `F0` (faixa livre para uso privado).

### 6.2 Serviço HCE em Kotlin

`android/app/src/main/res/xml/apduservice.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<host-apdu-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:description="@string/hce_description"
    android:requireDeviceUnlock="true"
    android:requireDeviceScreenOn="true">
    <aid-group android:category="other"
               android:description="@string/hce_aid_group">
        <aid-filter android:name="F0010203040506" />
    </aid-group>
</host-apdu-service>
```

Declaração no Manifest:

```xml
<service
    android:name=".AccessHceService"
    android:exported="true"
    android:permission="android.permission.BIND_NFC_SERVICE">
    <intent-filter>
        <action android:name="android.nfc.cardemulation.action.HOST_APDU_SERVICE" />
    </intent-filter>
    <meta-data
        android:name="android.nfc.cardemulation.host_apdu_service"
        android:resource="@xml/apduservice" />
</service>
```

`AccessHceService.kt`:

```kotlin
class AccessHceService : HostApduService() {
    private val selectAid = byteArrayOf(0x00, 0xA4.toByte(), 0x04, 0x00, 0x07,
        0xF0.toByte(), 0x01, 0x02, 0x03, 0x04, 0x05, 0x06)
    private val ok = byteArrayOf(0x90.toByte(), 0x00)
    private var nonceAtual: ByteArray? = null

    override fun processCommandApdu(apdu: ByteArray, extras: Bundle?): ByteArray {
        if (apdu.size >= selectAid.size &&
            apdu.copyOfRange(0, selectAid.size).contentEquals(selectAid)) {
            nonceAtual = null
            return ok
        }
        return when (apdu.getOrNull(1)) {
            0xCA.toByte() -> {                       // GET_CHALLENGE
                val nonce = ByteArray(16).also { SecureRandom().nextBytes(it) }
                nonceAtual = nonce
                nonce + ok
            }
            0xA0.toByte() -> {                       // AUTH
                val nonce = nonceAtual ?: return byteArrayOf(0x69, 0x85.toByte())
                nonceAtual = null                    // uso único (anti-replay)
                val id = CredentialStore.id(this)
                val mac = Mac.getInstance("HmacSHA256").apply {
                    init(SecretKeySpec(CredentialStore.key(this@AccessHceService), "HmacSHA256"))
                }
                id + mac.doFinal(nonce + id) + ok
            }
            else -> byteArrayOf(0x6D, 0x00)         // INS não suportada
        }
    }

    override fun onDeactivated(reason: Int) { nonceAtual = null }
}
```

`CredentialStore` deve ler a chave do Android Keystore ou de `EncryptedSharedPreferences`, nunca de uma constante no código.

O `CredentialStore` guarda `id` e `key` em `EncryptedSharedPreferences` (AES256_GCM, MasterKey do Keystore) e expõe `save`, `id` e `key`. Nunca leia a chave de uma constante no código.

Dependência necessária em `android/app/build.gradle.kts`:

Dependência necessária: `androidx.security:security-crypto` no `build.gradle.kts` do módulo app.

### 6.3 Ponte com Flutter via MethodChannel

O Flutter provisiona a credencial no Keystore nativo; o serviço HCE responde ao leitor sem precisar que o app esteja em primeiro plano.

`MainActivity.kt`:

```kotlin
class MainActivity : FlutterActivity() {
    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, "app/hce")
            .setMethodCallHandler { call, result ->
                when (call.method) {
                    "provision" -> {
                        val id = call.argument<ByteArray>("id")
                        val key = call.argument<ByteArray>("key")
                        if (id == null || key == null) result.error("ARGS", "ausentes", null)
                        else { CredentialStore.save(this, id, key); result.success(true) }
                    }
                    "isSupported" -> result.success(
                        packageManager.hasSystemFeature("android.hardware.nfc.hce"))
                    else -> result.notImplemented()
                }
            }
    }
}
```

Lado Dart:

Do lado Dart, uma classe `HceBridge` usa `MethodChannel('app/hce')` e chama `invokeMethod('isSupported')` e `invokeMethod('provision', {'id': id, 'key': chave})`.

Observação: o iOS não oferece HCE aberto. Se a sua solução precisa de credencial no celular em ambas as plataformas, prefira BLE como canal alternativo (assunto do capítulo 35) e deixe HCE como otimização no Android.

---

## 7. Segurança

### 7.1 Ameaças comuns

| Ameaça | Descrição | Mitigação |
|---|---|---|
| Clonagem de UID | Tags "magic" copiam o UID | Não use UID como credencial; use autenticação criptográfica |
| Leitura não autorizada (skimming) | Leitor próximo captura dados | Dados sensíveis cifrados; alcance curto |
| Replay | Resposta capturada é reenviada | Nonce de uso único e expiração |
| Relay | Duas pontas retransmitem a conversa em tempo real | Limite de tempo na resposta, verificação de distância, segundo fator |
| Adulteração da tag | Reescrita do NDEF | Bloqueio de escrita (lock bits), assinatura do payload |
| Extração de chave | Chave fixa no APK | Keystore/Secure Enclave, chaves por dispositivo |

### 7.2 Challenge-response com nonce

Princípio: a tag/cartão prova que conhece um segredo sem revelá-lo. O servidor (ou o leitor) envia um desafio aleatório; o dispositivo devolve `HMAC(chave, nonce || id)`.

```text
Leitor/Servidor                        Credencial
     |--- nonce aleatório (16 B) ------->|
     |<-- id + HMAC(chave, nonce||id) ---|
     |  recalcula HMAC com chave do id   |
     |  compara em tempo constante       |
     |  descarta o nonce (uso único)     |
```

Implementação do verificador em Dart (lado do leitor ou do backend Dart):

```dart
import 'dart:math';
import 'dart:typed_data';
import 'package:crypto/crypto.dart';

class ChallengeResponseVerifier {
  final Map<String, Uint8List> _chaves; // id (hex) -> chave, de storage seguro
  final Map<String, DateTime> _emitidos = {};
  final _rng = Random.secure();
  ChallengeResponseVerifier(this._chaves);

  Uint8List novoNonce() {
    final n = Uint8List.fromList(List.generate(16, (_) => _rng.nextInt(256)));
    _emitidos[_hex(n)] = DateTime.now().add(const Duration(seconds: 5));
    return n;
  }

  bool verificar(Uint8List nonce, Uint8List id, Uint8List resposta) {
    final expira = _emitidos.remove(_hex(nonce)); // uso único
    if (expira == null || DateTime.now().isAfter(expira)) return false;
    final chave = _chaves[_hex(id)];
    if (chave == null) return false;
    final esperado = Hmac(sha256, chave).convert([...nonce, ...id]).bytes;
    var diff = esperado.length ^ resposta.length;
    for (var i = 0; i < esperado.length && i < resposta.length; i++) {
      diff |= esperado[i] ^ resposta[i]; // tempo constante
    }
    return diff == 0;
  }

  String _hex(List<int> b) =>
      b.map((e) => e.toRadixString(16).padLeft(2, '0')).join();
}
```

Anti-replay: além do nonce de uso único, inclua contador monotônico ou timestamp no payload e rejeite valores menores ou iguais ao último aceito.

### 7.3 Criptografia do payload

Quando for necessário guardar dados na tag (e não apenas um ID), cifre com AES-GCM, que garante confidencialidade e integridade.

Use `AesGcm.with256bits()` do pacote `cryptography`: `encrypt` gera o nonce de 12 bytes e o MAC de 16 bytes, e `concatenation()` devolve `nonce | ciphertext | mac`, formato que cabe na tag. Para decifrar, reconstrua com `SecretBox.fromConcatenation(dados, nonceLength: 12, macLength: 16)`.

Guarde a chave com `flutter_secure_storage` (Keychain no iOS, Keystore no Android) e derive uma chave por tag combinando um segredo mestre com o UID (HKDF). Assim o vazamento de uma tag não compromete as demais. Confira a versão atual de `cryptography`, `crypto` e `flutter_secure_storage` no pub.dev.

Para tags NTAG, proteja ainda a escrita com senha (comando PWD_AUTH) ou trave a tag permanentemente (lock bits) quando o conteúdo for definitivo.

---

## 8. NFC e banco local

Leituras NFC viram eventos de domínio que precisam ser persistidos: histórico, auditoria, cache de credenciais. O capítulo 26 trata de persistência em detalhe; aqui está o recorte para NFC usando Drift (SQL) e uma alternativa com Isar.

Tabelas com Drift:

```dart
class NfcLeituras extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get uid => text()();
  TextColumn get payloadJson => text().nullable()();
  BoolColumn get sincronizado => boolean().withDefault(const Constant(false))();
  DateTimeColumn get criadoEm => dateTime().withDefault(currentDateAndTime)();
}

@DriftDatabase(tables: [NfcLeituras])
class AppDb extends _$AppDb {
  AppDb(super.e);
  @override
  int get schemaVersion => 1;
  Future<int> registrar(NfcLeiturasCompanion l) => into(nfcLeituras).insert(l);
  Stream<List<NfcLeitura>> observar() => (select(nfcLeituras)
        ..orderBy([(t) => OrderingTerm.desc(t.criadoEm)])).watch();
}
```

A classe `NfcLeitura` e o mixin `_$AppDb` são gerados por `build_runner`. Com Isar, o equivalente é uma `@collection` com `Id id = Isar.autoIncrement` e índices em `uid` e `criadoEm`.


| Critério | Drift | Isar |
|---|---|---|
| Modelo | SQL relacional | Documentos NoSQL |
| Streams reativos | Sim | Sim |
| Manutenção do pacote | Ativa | Verifique o estado atual no pub.dev |

Recomendação: use Drift quando houver relações (usuários, permissões, logs) e Isar para caches simples. O fluxo geral:

```text
NfcService --> TagInfo --> Repository --> Drift (local)
                                 |
                                 +--> fila de sync --> API (quando online)
```

---

## 9. Projeto: NFC Toolkit

Objetivo: app utilitário que lê, grava, mantém histórico e exporta dados de tags NFC.

Funcionalidades:

| Função | Descrição |
|---|---|
| Ler | Mostra UID, tipo, tamanho, registros NDEF decodificados |
| Escrever | Texto, URL, MIME customizado, com verificação de capacidade |
| Histórico | Lista pesquisável (Drift), com filtro por UID |
| Exportar | CSV e JSON compartilháveis |
| Info da tag | Tecnologias, `isWritable`, `maxSize` |

Estrutura:

```text
lib/
  main.dart
  core/
    db/app_db.dart
    nfc/nfc_service.dart
  features/
    reader/
      reader_controller.dart
      reader_page.dart
    writer/
      writer_controller.dart
      writer_page.dart
    history/
      history_page.dart
      export_service.dart
```

Controlador de leitura (Riverpod, ver capítulo 23):

O `ReaderController` (um `Notifier` do Riverpod) expõe um `sealed class ReaderState` com os estados `ReaderIdle`, `ReaderScanning`, `ReaderDone(info)` e `ReaderFailed(mensagem)`. O método `escanear()` verifica `disponivel()`, chama `lerUmaVez()`, grava a leitura no Drift e atualiza o estado; `ref.onDispose` chama `cancelar()` para nunca deixar a sessão aberta.

Tela de leitura:

A tela observa o estado com um `switch` exaustivo sobre o `sealed class`: indicador de progresso em `ReaderScanning`, lista de UID e registros em `ReaderDone` e a mensagem em `ReaderFailed`. Um `FloatingActionButton.extended` com `Icons.nfc` chama `escanear()`.

Exportação do histórico:

A exportação gera CSV e JSON em `getTemporaryDirectory()` e compartilha o arquivo com `Share.shareXFiles` (pacote `share_plus`). No CSV, escape aspas duplicando-as.

---

## 10. Projeto: Sistema de acesso NFC

Objetivo: login e controle de acesso por crachá NFC, com permissões, logs de auditoria, biometria como segundo fator e funcionamento offline com sincronização posterior.

Arquitetura:

```text
+------------------+      +---------------------+      +---------------+
| Crachá NFC       | ---> | App (leitor)        | ---> | API de acesso |
| UID + credencial |      | Challenge/Response  |      | (opcional)    |
+------------------+      | Biometria           |      +---------------+
                          | Drift (cache+logs)  |             ^
                          +---------------------+             |
                                   | fila de sync (quando online)
                                   +-----------------------------+
```

Modelo de dados local:

Duas tabelas Drift sustentam o modo offline: `Usuarios` (id, nome, chave cifrada, permissões em JSON, ativo, validoAte) e `LogsAcesso` (usuário, recurso, resultado, motivo, sincronizado, quando).

Caso de uso de autorização:

A ordem de verificação do caso de uso `AutorizarAcessoUseCase` é: assinatura (challenge-response), usuário ativo, validade da credencial e permissão para o recurso. Cada decisão (`permitido`, `negado`, `expirado`) grava um log local com o motivo, inclusive nas negativas.

Biometria como segundo fator para recursos críticos, com `local_auth` (confira a versão no pub.dev):

Para recursos críticos, chame `LocalAuthentication().authenticate(...)` com `biometricOnly: true` e só libere a ação se retornar verdadeiro (pacote `local_auth`; confira a versão no pub.dev).

Fluxo de login com NFC:

```text
1. Usuário toca "Entrar" e aproxima o crachá
2. App lê UID/ID (nfc_manager) e dispara challenge
3. Crachá responde HMAC (HCE do celular ou cartão ISO-DEP)
4. AutorizarAcessoUseCase valida assinatura, estado, validade e permissão
5. Recurso crítico? exige biometria
6. Log gravado localmente (sincronizado = false)
7. Resultado exibido; sessão do app criada com token de curta duração
```

Offline e sincronização:

| Tema | Estratégia |
|---|---|
| Cache de usuários | Baixar lista de usuários ativos e permissões a cada sincronização; guardar chaves cifradas |
| Logs | Gravados localmente sempre; enviados em lote com `sincronizado = false` |
| Revogação | Lista de revogação com TTL; sem sync por N horas, o app entra em modo restrito |
| Relógio | Registre tempo do servidor no último sync para detectar manipulação de relógio |
| Conflitos | Logs são append-only; o servidor deduplica por (dispositivo, id local) |

Sincronização em lote:

O envio em lote (`POST /acessos/lote`) marca os logs como sincronizados somente após resposta 2xx; em caso de falha eles permanecem pendentes e são reenviados com backoff. O servidor deduplica por (dispositivo, id local).

Requisitos de segurança do projeto: chaves nunca em texto claro, nonce por tentativa, bloqueio após N falhas, logs imutáveis, tela de administração protegida por biometria e uso do Keystore/Keychain. O capítulo 27 aprofunda estratégias offline-first e o capítulo 25 o uso do Dio.

---

## 11. Erros comuns

| Erro | Causa | Solução |
|---|---|---|
| `isAvailable()` retorna falso | NFC desligado ou aparelho sem hardware | Orientar o usuário a ativar; esconder funções |
| Sessão iOS fecha sozinha | Timeout de 60 s ou usuário cancelou | Tratar `onError` e permitir reiniciar |
| iOS não lê a tag | Falta entitlement ou `NFCReaderUsageDescription` | Revisar capability, Info.plist e provisioning profile |
| Escrita falha por tamanho | Mensagem maior que `maxSize` | Medir `byteLength` antes e usar chip maior |
| Tag lida mas `Ndef.from` é nulo | Tag não formatada em NDEF ou tipo não suportado | Formatar a tag ou usar tecnologia de baixo nível |
| MIFARE Classic não funciona no iOS | CoreNFC não suporta | Migrar para NTAG ou DESFire |
| HCE não responde | AID não coincide, serviço não exportado ou tela bloqueada | Conferir `apduservice.xml` e `requireDeviceUnlock` |
| Várias leituras repetidas | Callback disparado enquanto a tag permanece no campo | Deduplicar por UID com janela de tempo |
| Sessão presa após erro | `stopSession` não foi chamado | Sempre fechar em `finally` |
| Usar UID como senha | Falsa sensação de segurança | Challenge-response com chave por credencial |
| Chave no código-fonte | Facilita engenharia reversa | Keystore, Keychain, chaves por dispositivo |
| Teste só em emulador | Emuladores não têm NFC real | Testar em aparelhos físicos de cada plataforma |

---

## 12. Projeto TaskFlow – Etapa 12: tarefas em tags NFC

Até a etapa 11 o TaskFlow lista tarefas, sincroniza, mostra sensores BLE e tem um roteador go_router. Nesta etapa vamos ligar o mundo físico ao app: gravar o link de uma tarefa numa tag NFC e, ao encostar o celular nela, abrir a tarefa.

**Objetivo e resultado.** Ao final, o detalhe da tarefa tem um botão "Gravar na tag NFC"; a lista tem um botão "Ler tag NFC"; e o link `taskflow://task/<id>` abre a tarefa também quando vem de fora do app (intent do sistema).

**Verificação honesta.** O código passa em `flutter analyze` e `flutter test`, com um `NfcService` falso nos testes. Ele não foi testado com tag NFC real nem em aparelho. A conversão do deep link com host em esquema próprio (`taskflow://task/<id>`) foi tratada de forma defensiva e também não foi testada em aparelho. No iOS, as entitlements foram ligadas pelo `CODE_SIGN_ENTITLEMENTS` no `project.pbxproj`; confirme com seu provisioning profile.

### Passo 1 – Dependências

No `pubspec.yaml` entram dois pacotes. A partir da série 4.x, o `nfc_manager` separou o acesso ao NDEF em um pacote próprio, o `nfc_manager_ndef`:

```yaml
# pubspec.yaml
  nfc_manager: ^4.1.1
  nfc_manager_ndef: ^1.1.0
```

### Passo 2 – Permissões e deep link no Android

No Manifest declaramos a permissão, o recurso (com `required="false"`, para o app continuar instalável em aparelhos sem NFC) e um `intent-filter` para o link `taskflow://task/...`:

```xml
<!-- android/app/src/main/AndroidManifest.xml -->
<uses-permission android:name="android.permission.NFC" />
<uses-feature android:name="android.hardware.nfc" android:required="false" />

<!-- dentro da <activity> principal -->
<intent-filter>
    <action android:name="android.intent.action.VIEW" />
    <action android:name="android.nfc.action.NDEF_DISCOVERED" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data android:scheme="taskflow" android:host="task" />
</intent-filter>
```

O mesmo filtro atende um link comum (`VIEW`) e uma tag lida pelo sistema com o app fechado (`NDEF_DISCOVERED`).

### Passo 3 – Configuração do iOS

No `Info.plist` entram a justificativa de uso do NFC e o URL scheme do app:

```xml
<!-- ios/Runner/Info.plist -->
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
```

Criamos o arquivo de entitlements e o ligamos ao projeto com `CODE_SIGN_ENTITLEMENTS = Runner/Runner.entitlements;` nas configurações de build do `project.pbxproj` (Debug, Release e Profile):

```xml
<!-- ios/Runner/Runner.entitlements -->
<dict>
	<key>com.apple.developer.nfc.readersession.formats</key>
	<array>
		<string>NDEF</string>
		<string>TAG</string>
	</array>
</dict>
```

### Passo 4 – O codec NDEF URI em Dart puro

Uma URI no NDEF é um record well-known do tipo `U` (0x55). O primeiro byte do payload é um código que abrevia prefixos comuns. Como o esquema `taskflow://` não tem abreviação, ele usa o código 0x00. Esta lógica não depende de plugin, então é fácil de testar:

```dart
// lib/features/nfc/domain/ndef_uri.dart
const _prefixes = {
  0x01: 'http://www.',
  0x02: 'https://www.',
  0x03: 'http://',
  0x04: 'https://',
};

Uint8List encodeUriPayload(String uri) {
  for (final MapEntry(:key, :value) in _prefixes.entries) {
    if (uri.startsWith(value)) {
      return Uint8List.fromList([key, ...utf8.encode(uri.substring(value.length))]);
    }
  }
  return Uint8List.fromList([0x00, ...utf8.encode(uri)]);
}
```

O arquivo também tem `decodeUriPayload` (o caminho inverso), `buildUriMessage` (monta o `NdefMessage` com um record `U`, `TypeNameFormat.wellKnown` e `type` 0x55) e `uriFromMessage` (devolve a primeira URI da mensagem ou `null`). O arquivo completo está no Apêndice A, em `lib/features/nfc/domain/ndef_uri.dart`.

### Passo 5 – O link da tarefa

Um arquivo pequeno concentra a criação e a leitura do link. `taskIdFromUri` aceita `taskflow://task/<id>` (com host) e `/task/<id>`, porque algumas plataformas entregam só o caminho:

```dart
// lib/features/nfc/domain/task_link.dart
String taskUri(String id) => 'taskflow://task/$id';

String? taskIdFromUri(Uri uri) {
  final segments = uri.pathSegments;
  if (uri.host == 'task' && segments.length == 1) return segments.first;
  if (uri.host.isEmpty && segments.length == 2 && segments.first == 'task') {
    return segments[1];
  }
  return null;
}
```

### Passo 6 – NfcService, a implementação real e o provider

O app conhece apenas o contrato; o plugin fica escondido na implementação:

```dart
// lib/features/nfc/data/nfc_service.dart
abstract interface class NfcService {
  Future<bool> isAvailable();
  Future<Result<String>> readUri();
  Future<Result<void>> writeUri(String uri);
}
```

A implementação `NfcManagerService` abre uma sessão, espera uma tag, roda a ação e sempre fecha a sessão em `finally`, com timeout de 30 segundos. Trecho essencial:

```dart
// lib/features/nfc/data/nfc_manager_service.dart
@override
Future<Result<String>> readUri() => _withNdef((ndef) async {
      final message = await ndef.read() ?? ndef.cachedMessage;
      final uri = message == null ? null : uriFromMessage(message);
      if (uri == null) throw const FormatException('A tag não tem uma URI');
      return uri;
    });

@override
Future<Result<void>> writeUri(String uri) => _withNdef((ndef) async {
      if (!ndef.isWritable) throw const FormatException('Tag somente leitura');
      await ndef.write(message: buildUriMessage(uri));
    });
```

O privado `_withNdef` chama `NfcManager.instance.startSession(...)`, converte a tag com `Ndef.from(tag)` e devolve `Failure` para NFC desligado, tag sem NDEF, erro de acesso ou tempo esgotado. O arquivo completo está no Apêndice A, em `lib/features/nfc/data/nfc_manager_service.dart`. O provider é uma linha:

```dart
// lib/features/nfc/presentation/nfc_providers.dart
final nfcServiceProvider = Provider<NfcService>((ref) => NfcManagerService());
```

### Passo 7 – Gravar e ler nas telas

No detalhe da tarefa, um botão grava o link da tarefa atual:

```dart
// lib/features/tasks/presentation/task_detail_page.dart
IconButton(
  icon: const Icon(Icons.nfc),
  tooltip: 'Gravar na tag NFC',
  onPressed: () async {
    final result = await ref.read(nfcServiceProvider).writeUri(taskUri(id));
    if (!context.mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(switch (result) {
          Success() => 'Tag gravada!',
          Failure(:final message) => message,
        }),
      ),
    );
  },
),
```

Na lista, o botão "Ler tag NFC" faz o caminho inverso (encostou, abre):

```dart
// lib/features/tasks/presentation/task_list_page.dart
final result = await ref.read(nfcServiceProvider).readUri();
final id = switch (result) {
  Success(:final value) => taskIdFromUri(Uri.parse(value)),
  Failure() => null,
};
if (id != null) context.push('/tasks/$id');
```

Sem id válido, o método `_scanTag` mostra a mensagem de erro numa SnackBar.

### Passo 8 – Deep link no redirect do go_router

Quando o sistema abre o app com `taskflow://task/<id>`, o go_router recebe essa URI. O `redirect` a converte na rota `/tasks/<id>`:

```dart
// lib/app/router.dart
redirect: (context, state) {
  if (state.uri.path == '/') return '/tasks'; // raiz cai na lista
  // Deep link (tag NFC ou intent): taskflow://task/<id> -> /tasks/<id>
  final id = taskIdFromUri(state.uri);
  return id == null ? null : '/tasks/$id';
},
```

Esse trecho cobre o host `task` em esquema próprio de forma defensiva, mas não foi validado em aparelho.

### Como testar

Os testes não precisam de hardware. O `FakeNfcService` guarda "a tag" numa variável e é injetado com `nfcServiceProvider.overrideWithValue(...)` em `testOverrides` (`test/support/fake_nfc_service.dart`).

Rode:

```bash
flutter analyze && flutter test
```

Os testes de `test/features/nfc/ndef_uri_test.dart` cobrem o prefixo 0x02 de `https://www.`, o esquema próprio com código 0x00, o record `U` com ida e volta e `taskIdFromUri`. Os de `test/nfc_flow_test.dart` cobrem o deep link abrindo o detalhe, a leitura da tag abrindo a tarefa e a gravação no detalhe. Os arquivos completos estão no Apêndice B. Para testar de verdade, use um aparelho com NFC e uma tag NTAG: grave pelo detalhe, feche o app e encoste a tag.

### O que aprendemos

- O `nfc_manager` 4.x separa o NDEF em `nfc_manager_ndef`; os dois pacotes entram no `pubspec.yaml`.
- A lógica de NDEF URI (prefixo + UTF-8) é Dart puro e se testa sem plugin nem hardware.
- Esconder o plugin atrás de `NfcService` permite testar o fluxo inteiro com um fake.
- Um mesmo link serve ao app (leitura em primeiro plano) e ao sistema (intent-filter no Android, URL scheme no iOS).
- No iOS, o NFC exige `NFCReaderUsageDescription` e a entitlement ligada ao projeto.

### Próxima etapa

Na próxima etapa, combinamos BLE e NFC: encostar a tag do sensor para parear o dispositivo.

---

## 13. Checklist

- [ ] `uses-feature` e permissão NFC no Manifest; entitlement e `NFCReaderUsageDescription` no iOS.
- [ ] Verificação de disponibilidade antes de qualquer sessão.
- [ ] Toda sessão encerrada com `stopSession`, inclusive em erro e `dispose`.
- [ ] Plugin isolado atrás de uma interface (`NfcService`) para testes.
- [ ] Capacidade da tag verificada antes de gravar.
- [ ] Dados da aplicação em MIME ou external type, não em texto livre.
- [ ] UID tratado como identificador, nunca como segredo.
- [ ] Challenge-response com nonce de uso único, expiração e comparação em tempo constante.
- [ ] Payload sensível cifrado (AES-GCM) e chaves em armazenamento seguro.
- [ ] Histórico e logs persistidos em Drift/Isar, com fila de sincronização.
- [ ] HCE somente no Android, com AID privado iniciado em `F0`; plano alternativo para iOS.
- [ ] Biometria exigida para recursos críticos.
- [ ] Testado em aparelhos físicos Android e iOS.
- [ ] Versões dos pacotes conferidas no pub.dev.
