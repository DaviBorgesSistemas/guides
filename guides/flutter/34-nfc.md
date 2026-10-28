# NFC no Flutter – Guia de Referência

## Índice

- [1. Fundamentos de NFC](#1-fundamentos-de-nfc)
  - [1.1 Como o NFC funciona](#11-como-o-nfc-funciona)
  - [1.2 Modos de operação](#12-modos-de-operação)
  - [1.3 Tipos de tags e UID](#13-tipos-de-tags-e-uid)
    - [Mini-projeto: Detector de tipo de tag](#mini-projeto-detector-de-tipo-de-tag)
- [2. NDEF na prática](#2-ndef-na-prática)
  - [2.1 Estrutura de mensagem e registro](#21-estrutura-de-mensagem-e-registro)
  - [2.2 Tipos de registro mais usados](#22-tipos-de-registro-mais-usados)
    - [Mini-projeto: Inspetor de registros NDEF](#mini-projeto-inspetor-de-registros-ndef)
- [3. Configuração de plataforma](#3-configuração-de-plataforma)
  - [3.1 Android](#31-android)
  - [3.2 iOS](#32-ios)
    - [Mini-projeto: Leitor Core NFC com tratamento de sessão iOS](#mini-projeto-leitor-core-nfc-com-tratamento-de-sessão-ios)
  - [3.3 Diferenças entre Android e iOS](#33-diferenças-entre-android-e-ios)
- [4. Pacotes Flutter](#4-pacotes-flutter)
  - [4.1 nfc_manager](#41-nfc_manager)
  - [4.2 flutter_nfc_kit](#42-flutter_nfc_kit)
  - [4.3 Qual escolher](#43-qual-escolher)
- [5. Leitura e escrita](#5-leitura-e-escrita)
  - [5.1 Sessões: startSession e stopSession](#51-sessões-startsession-e-stopsession)
  - [5.2 Lendo texto e URL](#52-lendo-texto-e-url)
  - [5.3 Escrevendo texto, URL e MIME](#53-escrevendo-texto-url-e-mime)
    - [Mini-projeto: Gravador de texto, URI e MIME](#mini-projeto-gravador-de-texto-uri-e-mime)
  - [5.4 Lendo o UID](#54-lendo-o-uid)
  - [5.5 Camada de serviço testável](#55-camada-de-serviço-testável)
- [6. Host Card Emulation no Android](#6-host-card-emulation-no-android)
  - [6.1 Conceitos: APDU e AID](#61-conceitos-apdu-e-aid)
    - [Mini-projeto: Cliente APDU ISO-DEP](#mini-projeto-cliente-apdu-iso-dep)
  - [6.2 Serviço HCE em Kotlin](#62-serviço-hce-em-kotlin)
  - [6.3 Ponte com Flutter via MethodChannel](#63-ponte-com-flutter-via-methodchannel)
    - [Mini-projeto: Celular como cartão (HCE "Olá")](#mini-projeto-celular-como-cartão-hce-olá)
- [7. Segurança](#7-segurança)
  - [7.1 Ameaças comuns](#71-ameaças-comuns)
  - [7.2 Challenge-response com nonce](#72-challenge-response-com-nonce)
    - [Mini-projeto: Laboratório anticlonagem (UID, clone e replay)](#mini-projeto-laboratório-anticlonagem-uid-clone-e-replay)
  - [7.3 Criptografia do payload](#73-criptografia-do-payload)
- [8. NFC e banco local](#8-nfc-e-banco-local)
- [9. Projeto: NFC Toolkit](#9-projeto-nfc-toolkit)
- [10. Projeto: Sistema de acesso NFC](#10-projeto-sistema-de-acesso-nfc)
- [11. Projeto: Cartão de visita NFC: ler, gravar, proteger com senha e validar](#11-projeto-cartão-de-visita-nfc-ler-gravar-proteger-com-senha-e-validar)
- [12. Erros comuns](#12-erros-comuns)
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

### Mini-projeto: Detector de tipo de tag

Objetivo: aproximar qualquer tag e descobrir se é NTAG/Ultralight, MIFARE Classic ou ISO-DEP, mostrando UID, ATQA/SAK e, para NTAG21x, o modelo (213/215/216) via comando `GET_VERSION`.

`lib/main.dart` (dependência: `nfc_manager`):

```dart
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:nfc_manager/nfc_manager.dart';

void main() => runApp(const MaterialApp(home: Detector()));

class Detector extends StatefulWidget {
  const Detector({super.key});
  @override
  State<Detector> createState() => _DetectorState();
}

class _DetectorState extends State<Detector> {
  String saida = 'Toque em Detectar';

  String hex(List<int> b) =>
      b.map((e) => e.toRadixString(16).padLeft(2, '0')).join(':');

  Future<void> detectar() async {
    if (!await NfcManager.instance.isAvailable()) {
      setState(() => saida = 'NFC indisponível');
      return;
    }
    await NfcManager.instance.startSession(
      alertMessage: 'Aproxime a tag',
      onDiscovered: (tag) async {
        final nfca = NfcA.from(tag); // null no iOS
        final uid = nfca?.identifier ?? MiFare.from(tag)?.identifier;
        var tipo = 'Desconhecido';
        if (MifareUltralight.from(tag) != null) {
          tipo = 'NTAG / Ultralight (Tipo 2)';
          try {
            final v = await nfca!.transceive(data: Uint8List.fromList([0x60]));
            tipo += switch (v[6]) {
              0x0F => ' - NTAG213 (144 B)',
              0x11 => ' - NTAG215 (504 B)',
              0x13 => ' - NTAG216 (888 B)',
              _ => '',
            };
          } catch (_) {}
        } else if (MifareClassic.from(tag) != null) {
          tipo = 'MIFARE Classic (CRYPTO1, não use para segurança)';
        } else if (IsoDep.from(tag) != null) {
          tipo = 'ISO-DEP / Tipo 4 (DESFire, JCOP)';
        }
        final ndef = Ndef.from(tag);
        final texto = [
          'Tipo: $tipo',
          'UID: ${uid == null ? '?' : hex(uid)}',
          if (nfca != null) 'ATQA: ${hex(nfca.atqa)}  SAK: ${nfca.sak}',
          'NDEF: ${ndef == null ? 'não' : 'sim, ${ndef.maxSize} B, gravável=${ndef.isWritable}'}',
        ].join('\n');
        await NfcManager.instance.stopSession();
        if (mounted) setState(() => saida = texto);
      },
      onError: (e) async => setState(() => saida = 'Erro: ${e.message}'),
    );
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Detector de tag')),
        body: Padding(padding: const EdgeInsets.all(16), child: Text(saida)),
        floatingActionButton: FloatingActionButton.extended(
            onPressed: detectar, icon: const Icon(Icons.nfc), label: const Text('Detectar')),
      );
}
```

Como rodar e testar: `flutter run` em um aparelho físico com NFC, com as configurações da seção 3. Teste com NTAG213/215 e, se tiver, um cartão de transporte ou bancário (aparece como ISO-DEP).

O que observar:

- O ATQA/SAK identifica a família: SAK `0x00` costuma ser NTAG/Ultralight; `0x08` e `0x18`, MIFARE Classic 1K/4K; `0x20`, ISO-DEP.
- No iOS `NfcA`, `MifareClassic` e `MifareUltralight` são `null` (são classes de Android): o app mostra apenas UID e NDEF, e MIFARE Classic nunca é lido.
- Emuladores não têm NFC: `isAvailable()` retorna falso e a tela mostra "NFC indisponível".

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

### Mini-projeto: Inspetor de registros NDEF

Objetivo: ler uma tag e mostrar, para cada registro, o TNF, o tipo, o tamanho e o payload em hexadecimal, decodificando texto (`T`), URI (`U`) e MIME. Serve para enxergar a estrutura da seção 2.1 em uma tag real.

`lib/main.dart` (dependência: `nfc_manager`):

```dart
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:nfc_manager/nfc_manager.dart';

void main() => runApp(const MaterialApp(home: Inspetor()));

class Inspetor extends StatefulWidget {
  const Inspetor({super.key});
  @override
  State<Inspetor> createState() => _InspetorState();
}

class _InspetorState extends State<Inspetor> {
  List<String> linhas = ['Toque em Ler e aproxime uma tag'];

  String hex(List<int> b) =>
      b.map((e) => e.toRadixString(16).padLeft(2, '0')).join(' ');

  String decodificar(NdefRecord r) {
    final tipo = utf8.decode(r.type, allowMalformed: true);
    final p = r.payload;
    if (r.typeNameFormat == NdefTypeNameFormat.nfcWellknown && tipo == 'T') {
      return 'Texto (${utf8.decode(p.sublist(1, 1 + (p[0] & 0x3F)))}): '
          '${utf8.decode(p.sublist(1 + (p[0] & 0x3F)))}';
    }
    if (r.typeNameFormat == NdefTypeNameFormat.nfcWellknown && tipo == 'U') {
      const pref = ['', 'http://www.', 'https://www.', 'http://', 'https://', 'tel:', 'mailto:'];
      return 'URI: ${p[0] < pref.length ? pref[p[0]] : ''}${utf8.decode(p.sublist(1))}';
    }
    return utf8.decode(p, allowMalformed: true);
  }

  Future<void> ler() async {
    if (!await NfcManager.instance.isAvailable()) {
      setState(() => linhas = ['NFC indisponível']);
      return;
    }
    await NfcManager.instance.startSession(
      alertMessage: 'Aproxime a tag',
      onDiscovered: (tag) async {
        final msg = Ndef.from(tag)?.cachedMessage;
        final out = <String>[
          if (msg == null || msg.records.isEmpty) 'Tag sem mensagem NDEF',
          for (final r in msg?.records ?? <NdefRecord>[]) ...[
            'TNF: ${r.typeNameFormat.name}  tipo: ${utf8.decode(r.type, allowMalformed: true)}'
                '  (${r.payload.length} B)',
            'hex: ${hex(r.payload)}',
            decodificar(r),
            '',
          ],
        ];
        await NfcManager.instance.stopSession();
        if (mounted) setState(() => linhas = out);
      },
      onError: (e) async => setState(() => linhas = ['Erro: ${e.message}']),
    );
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Inspetor NDEF')),
        body: ListView(padding: const EdgeInsets.all(16), children: [for (final l in linhas) Text(l)]),
        floatingActionButton: FloatingActionButton.extended(
            onPressed: ler, icon: const Icon(Icons.nfc), label: const Text('Ler')),
      );
}
```

Como rodar e testar: aparelho físico com NFC; grave antes uma tag com um app como o NFC Tools ou com o mini-projeto da seção 5.3.

O que observar:

- O byte `0x04` no início de um registro `U` vira `https://`; o primeiro byte do registro `T` carrega o tamanho do código de idioma.
- Tag virgem ou não formatada mostra "Tag sem mensagem NDEF" (e `Ndef.from` pode ser nulo, ver Erros comuns).
- No iOS a folha do sistema aparece a cada leitura e some ao chamar `stopSession`; em emulador nada acontece, pois não há NFC.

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

### Mini-projeto: Leitor Core NFC com tratamento de sessão iOS

Objetivo: ler NDEF no iPhone (e no Android com o mesmo código), distinguindo cancelamento do usuário, timeout de 60 s e erro real, e bloqueando o botão enquanto a folha do sistema está aberta.

Configuração (já mostrada acima): capability **Near Field Communication Tag Reading**, `Runner.entitlements` com `NDEF` e `NFCReaderUsageDescription` no `Info.plist`.

`lib/main.dart` (dependência: `nfc_manager`):

```dart
import 'dart:convert';
import 'dart:io' show Platform;
import 'package:flutter/material.dart';
import 'package:nfc_manager/nfc_manager.dart';

void main() => runApp(const MaterialApp(home: LeitorIos()));

class LeitorIos extends StatefulWidget {
  const LeitorIos({super.key});
  @override
  State<LeitorIos> createState() => _LeitorIosState();
}

class _LeitorIosState extends State<LeitorIos> {
  String status = 'Pronto';
  bool lendo = false;

  Future<void> escanear() async {
    if (lendo) return; // nunca duas sessões
    if (!await NfcManager.instance.isAvailable()) {
      setState(() => status = 'NFC indisponível ou desligado');
      return;
    }
    setState(() { lendo = true; status = 'Aguardando tag...'; });
    await NfcManager.instance.startSession(
      alertMessage: 'Aproxime a tag do topo do iPhone', // folha do iOS
      onDiscovered: (tag) async {
        final msg = Ndef.from(tag)?.cachedMessage;
        final texto = msg == null
            ? 'Sem NDEF'
            : msg.records.map((r) => utf8.decode(r.payload, allowMalformed: true)).join(' | ');
        await NfcManager.instance.stopSession(alertMessage: 'Tag lida');
        if (mounted) setState(() { lendo = false; status = texto; });
      },
      onError: (e) async {
        final cancelou = e.type == NfcErrorType.userCanceled;
        final timeout = e.type == NfcErrorType.sessionTimeout;
        if (mounted) {
          setState(() {
            lendo = false;
            status = cancelou ? 'Cancelado' : timeout ? 'Tempo esgotado, tente de novo' : 'Erro: ${e.message}';
          });
        }
      },
    );
  }

  @override
  void dispose() {
    NfcManager.instance.stopSession();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: Text('Core NFC (${Platform.operatingSystem})')),
        body: Center(child: Text(status)),
        floatingActionButton: FloatingActionButton.extended(
            onPressed: lendo ? null : escanear, icon: const Icon(Icons.nfc), label: const Text('Escanear')),
      );
}
```

Como rodar e testar: iPhone 7 ou superior, iOS 13+, build assinado com conta de desenvolvedor paga (`flutter run --release` ou pelo Xcode). Aproxime uma NTAG gravada com NDEF.

O que observar:

- A leitura só começa com um toque do usuário; não existe loop automático, e a sessão encerra sozinha em 60 s (`sessionTimeout`).
- O toque em "Cancelar" na folha do sistema chega como `userCanceled` em `onError`: trate como fluxo normal.
- O simulador do iOS não tem NFC; o teste exige aparelho físico. O mesmo código roda no Android, onde a leitura é silenciosa e sem folha.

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

### Mini-projeto: Gravador de texto, URI e MIME

Objetivo: gravar na tag um registro de texto, de URL ou MIME (JSON), conferindo gravabilidade e capacidade antes de escrever e relendo a tag para confirmar.

`lib/main.dart` (dependência: `nfc_manager`):

```dart
import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:nfc_manager/nfc_manager.dart';

void main() => runApp(const MaterialApp(home: Gravador()));

enum Tipo { texto, url, mime }

class Gravador extends StatefulWidget {
  const Gravador({super.key});
  @override
  State<Gravador> createState() => _GravadorState();
}

class _GravadorState extends State<Gravador> {
  final campo = TextEditingController(text: 'Olá, NFC');
  Tipo tipo = Tipo.texto;
  String status = 'Escolha o tipo, digite e grave';

  NdefRecord montar() => switch (tipo) {
        Tipo.texto => NdefRecord.createText(campo.text, languageCode: 'pt'),
        Tipo.url => NdefRecord.createUri(Uri.parse(campo.text)),
        Tipo.mime => NdefRecord.createMime('application/vnd.meuapp.badge',
            Uint8List.fromList(utf8.encode(jsonEncode({'v': 1, 'nome': campo.text})))),
      };

  Future<void> gravar() async {
    final msg = NdefMessage([montar()]);
    await NfcManager.instance.startSession(
      alertMessage: 'Aproxime a tag para gravar',
      onDiscovered: (tag) async {
        final ndef = Ndef.from(tag);
        try {
          if (ndef == null || !ndef.isWritable) throw 'Tag protegida ou sem NDEF';
          if (msg.byteLength > ndef.maxSize) {
            throw 'Mensagem de ${msg.byteLength} B excede ${ndef.maxSize} B';
          }
          await ndef.write(msg);
          await NfcManager.instance.stopSession(alertMessage: 'Gravado');
          if (mounted) setState(() => status = 'Gravado: ${msg.byteLength} B');
        } catch (e) {
          await NfcManager.instance.stopSession(errorMessage: '$e');
          if (mounted) setState(() => status = 'Falha: $e');
        }
      },
      onError: (e) async => setState(() => status = 'Sessão encerrada: ${e.message}'),
    );
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Gravador NDEF')),
        body: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(children: [
            SegmentedButton<Tipo>(
              segments: [for (final t in Tipo.values) ButtonSegment(value: t, label: Text(t.name))],
              selected: {tipo},
              onSelectionChanged: (s) => setState(() => tipo = s.first),
            ),
            TextField(controller: campo, decoration: const InputDecoration(labelText: 'Conteúdo')),
            const SizedBox(height: 16),
            FilledButton.icon(onPressed: gravar, icon: const Icon(Icons.edit), label: const Text('Gravar')),
            const SizedBox(height: 16),
            Text(status),
          ]),
        ),
      );
}
```

Como rodar e testar: aparelho físico; use NTAG213/215 virgem. Depois de gravar, abra a tag no Inspetor da seção 2.2 ou num leitor do sistema.

O que observar:

- Em tipo `url`, informe a URL completa (`https://exemplo.com`); o helper `createUri` aplica o prefixo abreviado.
- Um JSON longo em NTAG213 (144 B) falha com a mensagem de capacidade, sem corromper a tag.
- No iOS a gravação também exige toque do usuário e sessão ativa (iOS 13+). Emuladores não gravam: exigem hardware.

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

### Mini-projeto: Cliente APDU ISO-DEP

Objetivo: enviar um `SELECT` de AID a um cartão ISO-DEP (ou a outro celular rodando HCE, ver mini-projeto da seção 6) e exibir a resposta e o status SW1 SW2.

`lib/main.dart` (dependência: `nfc_manager`; Android):

```dart
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:nfc_manager/nfc_manager.dart';

void main() => runApp(const MaterialApp(home: ClienteApdu()));

class ClienteApdu extends StatefulWidget {
  const ClienteApdu({super.key});
  @override
  State<ClienteApdu> createState() => _ClienteApduState();
}

class _ClienteApduState extends State<ClienteApdu> {
  String log = 'Aproxime um cartão ISO-DEP ou outro celular com HCE';

  // CLA INS P1 P2 Lc  AID (F0010203040506)        Le
  static final selectAid = Uint8List.fromList(
      [0x00, 0xA4, 0x04, 0x00, 0x07, 0xF0, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x00]);

  String hex(List<int> b) =>
      b.map((e) => e.toRadixString(16).padLeft(2, '0')).join(' ').toUpperCase();

  String status(Uint8List r) => switch (r.length < 2 ? '' : hex(r.sublist(r.length - 2))) {
        '90 00' => 'sucesso',
        '6A 82' => 'AID não encontrado',
        '69 85' => 'condição não satisfeita',
        '6D 00' => 'INS não suportada',
        _ => 'status desconhecido',
      };

  Future<void> enviar() async {
    await NfcManager.instance.startSession(
      alertMessage: 'Aproxime o cartão',
      onDiscovered: (tag) async {
        final iso = IsoDep.from(tag);
        String saida;
        if (iso == null) {
          saida = 'Tag sem ISO-DEP (não é Tipo 4)';
        } else {
          try {
            final r = await iso.transceive(data: selectAid);
            saida = '-> ${hex(selectAid)}\n<- ${hex(r)}\n${status(r)}';
          } catch (e) {
            saida = 'Falha na troca de APDU: $e';
          }
        }
        await NfcManager.instance.stopSession();
        if (mounted) setState(() => log = saida);
      },
      onError: (e) async => setState(() => log = 'Erro: ${e.message}'),
    );
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Cliente APDU')),
        body: Padding(padding: const EdgeInsets.all(16), child: Text(log)),
        floatingActionButton: FloatingActionButton.extended(
            onPressed: enviar, icon: const Icon(Icons.send), label: const Text('SELECT AID')),
      );
}
```

Como rodar e testar: aparelho Android físico. Contra um cartão bancário o AID `F0...` volta `6A 82`, o que já prova que o canal ISO-DEP funciona; contra o celular com o serviço HCE da seção 6 volta `90 00`.

O que observar:

- `6A 82` não é falha do app: o cartão respondeu dizendo que não tem aquele AID.
- No iOS a troca de APDU usa `Iso7816` (e não `IsoDep`) com o AID declarado em `select-identifiers`; o código acima é Android.
- Dois celulares: o leitor precisa estar em sessão de leitura e o outro com tela desbloqueada e ligada (`requireDeviceUnlock`). Emulador não troca APDU.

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

### Mini-projeto: Celular como cartão (HCE "Olá")

Objetivo: transformar um celular Android em um cartão que responde ao `SELECT` do AID `F0010203040506` com a string "Ola HCE" e status `9000`. Teste-o com o Cliente APDU da seção 6.1 em outro aparelho.

Reaproveite o `apduservice.xml` e a declaração no Manifest mostrados acima, trocando o nome do serviço para `.HelloHceService` e criando em `res/values/strings.xml` as strings `hce_description` e `hce_aid_group`.

`android/app/src/main/kotlin/.../HelloHceService.kt`:

```kotlin
package com.exemplo.nfc_hce

import android.nfc.cardemulation.HostApduService
import android.os.Bundle

class HelloHceService : HostApduService() {
    private val ok = byteArrayOf(0x90.toByte(), 0x00)

    override fun processCommandApdu(apdu: ByteArray, extras: Bundle?): ByteArray {
        val ehSelect = apdu.size >= 5 && apdu[0] == 0x00.toByte() && apdu[1] == 0xA4.toByte()
        return if (ehSelect) "Ola HCE".toByteArray() + ok
        else byteArrayOf(0x6D, 0x00) // INS não suportada
    }

    override fun onDeactivated(reason: Int) {}
}
```

`lib/main.dart` (usa o `MainActivity.kt` da seção 6.3, que responde a `isSupported`):

```dart
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

void main() => runApp(const MaterialApp(home: HcePage()));

class HcePage extends StatefulWidget {
  const HcePage({super.key});
  @override
  State<HcePage> createState() => _HcePageState();
}

class _HcePageState extends State<HcePage> {
  static const canal = MethodChannel('app/hce');
  String status = 'Verificando HCE...';

  @override
  void initState() {
    super.initState();
    canal.invokeMethod<bool>('isSupported').then((ok) => setState(() => status = ok == true
        ? 'HCE ativo. Deixe a tela ligada e desbloqueada e aproxime o leitor.'
        : 'Este aparelho não suporta HCE'))
        .catchError((_) => setState(() => status = 'HCE só existe no Android'));
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Celular como cartão')),
        body: Center(child: Padding(padding: const EdgeInsets.all(24), child: Text(status))),
      );
}
```

Como rodar e testar: dois aparelhos Android físicos. No aparelho A, `flutter run` deste projeto; no B, o Cliente APDU. Encoste os dois e toque em "SELECT AID" no B: deve aparecer `4F 6C 61 20 48 43 45 90 00` ("Ola HCE" + `9000`).

O que observar:

- O serviço responde mesmo com o app fechado, desde que a tela esteja ligada e desbloqueada (`requireDeviceScreenOn`/`requireDeviceUnlock`).
- Se outro app declarar o mesmo AID, o Android pode mostrar a escolha de app; use AID único.
- iPhone não faz HCE (restrito por entitlement e região) e emuladores não têm antena NFC.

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

### Mini-projeto: Laboratório anticlonagem (UID, clone e replay)

Objetivo: demonstrar, sem hardware, por que o UID sozinho não protege: um "clone" copia o UID e passa na checagem ingênua, mas falha no challenge-response; um replay de resposta antiga também é rejeitado.

`lib/main.dart` (dependência: `crypto`; roda em qualquer plataforma, inclusive emulador):

```dart
import 'dart:math';
import 'dart:typed_data';
import 'package:crypto/crypto.dart';
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Laboratorio()));

String hex(List<int> b) => b.map((e) => e.toRadixString(16).padLeft(2, '0')).join();

class Cartao {
  final Uint8List uid, chave;
  Cartao(this.uid, this.chave);
  List<int> responder(Uint8List nonce) => Hmac(sha256, chave).convert([...nonce, ...uid]).bytes;
}

class Laboratorio extends StatefulWidget {
  const Laboratorio({super.key});
  @override
  State<Laboratorio> createState() => _LaboratorioState();
}

class _LaboratorioState extends State<Laboratorio> {
  final rng = Random.secure();
  late final original = Cartao(Uint8List.fromList([4, 0xA1, 0xB2, 0xC3, 0xD4, 0xE5, 0x80]),
      Uint8List.fromList(List.generate(32, (_) => rng.nextInt(256))));
  late final clone = Cartao(original.uid, Uint8List(32)); // mesmo UID, sem a chave
  final emitidos = <String>{};
  List<int>? gravada; // resposta capturada por um atacante
  final log = <String>[];

  Uint8List novoNonce() {
    final n = Uint8List.fromList(List.generate(16, (_) => rng.nextInt(256)));
    emitidos.add(hex(n));
    return n;
  }

  bool uidIngenuo(Cartao c) => hex(c.uid) == hex(original.uid);

  bool desafio(List<int> resposta, Uint8List nonce) {
    if (!emitidos.remove(hex(nonce))) return false; // nonce usado ou desconhecido
    final esperado = Hmac(sha256, original.chave).convert([...nonce, ...original.uid]).bytes;
    var d = esperado.length ^ resposta.length;
    for (var i = 0; i < esperado.length && i < resposta.length; i++) {
      d |= esperado[i] ^ resposta[i];
    }
    return d == 0;
  }

  void testar(String nome, Cartao c) {
    final n = novoNonce();
    final r = c.responder(n);
    if (c == original) gravada = r;
    setState(() => log.insert(0, '$nome: UID-só=${uidIngenuo(c)}  challenge=${desafio(r, n)}'));
  }

  void replay() {
    // reenvia a resposta antiga para um nonce novo
    final n = novoNonce();
    setState(() => log.insert(0, 'Replay: challenge=${desafio(gravada ?? [], n)}'));
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Laboratório anticlonagem')),
        body: ListView(padding: const EdgeInsets.all(16), children: [
          Wrap(spacing: 8, children: [
            FilledButton(onPressed: () => testar('Original', original), child: const Text('Original')),
            FilledButton(onPressed: () => testar('Clone', clone), child: const Text('Clone (só UID)')),
            FilledButton(onPressed: replay, child: const Text('Replay')),
          ]),
          for (final l in log) Text(l),
        ]),
      );
}
```

Como rodar e testar: `flutter run` em qualquer dispositivo. Toque em Original (primeiro, para capturar uma resposta), depois em Clone e em Replay.

O que observar:

- Original: `UID-só=true` e `challenge=true`. Clone: `UID-só=true` (a checagem ingênua é enganada) e `challenge=false`.
- Replay: falha porque o nonce novo difere do usado na resposta capturada; um nonce reaproveitado também é recusado, pois é removido de `emitidos` na primeira verificação.
- Na prática a chave deve ficar em Keystore/Keychain e o cartão real é HCE ou DESFire; no iOS o papel de cartão não existe, então use este verificador apenas como leitor.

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

## 11. Projeto: Cartão de visita NFC: ler, gravar, proteger com senha e validar

Objetivo: gravar um cartão de visita (nome, cargo, telefone, e-mail) em uma NTAG215 como registro MIME assinado com HMAC, proteger a escrita com senha derivada do UID (PWD_AUTH) e, na leitura, validar a assinatura para detectar tags adulteradas ou de outro emissor. Junta NDEF, MIME, NTAG e segurança deste capítulo.

Estrutura:

```text
lib/
  main.dart
  models/cartao.dart
  nfc/ntag_lock.dart
  nfc/cartao_service.dart
  ui/cartao_page.dart
```

Dependências: `nfc_manager`, `crypto`. Configure o Android como na seção 3.1; a proteção por senha usa `NfcA` e só existe no Android (no iOS o app lê e valida, mas não grava com senha).

`lib/models/cartao.dart`:

```dart
import 'dart:convert';
import 'package:crypto/crypto.dart';

class Cartao {
  static const mime = 'application/vnd.meuapp.cartao';
  final String nome, cargo, fone, email;
  const Cartao(this.nome, this.cargo, this.fone, this.email);

  Map<String, dynamic> toJson() => {'n': nome, 'c': cargo, 't': fone, 'e': email};

  static String _assinar(Map<String, dynamic> d, List<int> chave) =>
      Hmac(sha256, chave).convert(utf8.encode(jsonEncode(d))).toString().substring(0, 32);

  /// Payload gravado na tag: dados + assinatura.
  String empacotar(List<int> chave) =>
      jsonEncode({'v': 1, 'd': toJson(), 's': _assinar(toJson(), chave)});

  /// Retorna null se o payload for inválido ou a assinatura não bater.
  static Cartao? validar(String payload, List<int> chave) {
    try {
      final m = jsonDecode(payload) as Map<String, dynamic>;
      final d = m['d'] as Map<String, dynamic>;
      final esperado = _assinar(d, chave), recebido = m['s'] as String;
      var diff = esperado.length ^ recebido.length;
      for (var i = 0; i < esperado.length && i < recebido.length; i++) {
        diff |= esperado.codeUnitAt(i) ^ recebido.codeUnitAt(i);
      }
      if (diff != 0) return null;
      return Cartao(d['n'], d['c'], d['t'], d['e']);
    } catch (_) {
      return null;
    }
  }
}
```

`lib/nfc/ntag_lock.dart` (NTAG213/215/216 via `NfcA`):

```dart
import 'dart:typed_data';
import 'package:nfc_manager/nfc_manager.dart';

class NtagLock {
  static final _pack = [0x12, 0x34]; // PACK: resposta esperada após PWD_AUTH

  static Uint8List _b(List<int> l) => Uint8List.fromList(l);

  /// Página de configuração conforme o modelo (byte 6 do GET_VERSION).
  static Future<int> _cfg(NfcA a) async {
    final v = await a.transceive(data: _b([0x60]));
    return switch (v[6]) {
      0x0F => 0x29, // NTAG213
      0x11 => 0x83, // NTAG215
      0x13 => 0xE3, // NTAG216
      _ => throw 'Chip não é NTAG21x',
    };
  }

  static Future<void> _escrever(NfcA a, int pagina, List<int> d) =>
      a.transceive(data: _b([0xA2, pagina, ...d]));

  /// Protege a escrita: página 4 em diante exige senha; leitura continua livre.
  static Future<void> proteger(NfcA a, Uint8List senha) async {
    final cfg = await _cfg(a);
    final c = await a.transceive(data: _b([0x30, cfg])); // lê 16 B (4 páginas)
    await _escrever(a, cfg + 2, senha);                  // PWD
    await _escrever(a, cfg + 3, [..._pack, 0, 0]);       // PACK
    await _escrever(a, cfg + 1,                          // ACCESS: PROT=0, AUTHLIM=3
        [(c[4] & 0x78) | 0x03, c[5], c[6], c[7]]);
    await _escrever(a, cfg, [c[0], c[1], c[2], 0x04]);   // AUTH0 por último
  }

  /// Autentica com PWD_AUTH; retorna true se o PACK confere.
  static Future<bool> autenticar(NfcA a, Uint8List senha) async {
    try {
      final r = await a.transceive(data: _b([0x1B, ...senha]));
      return r.length >= 2 && r[0] == _pack[0] && r[1] == _pack[1];
    } catch (_) {
      return false; // tag sem proteção ou senha errada
    }
  }
}
```

`lib/nfc/cartao_service.dart`:

```dart
import 'dart:async';
import 'dart:convert';
import 'dart:typed_data';
import 'package:crypto/crypto.dart';
import 'package:nfc_manager/nfc_manager.dart';
import '../models/cartao.dart';
import 'ntag_lock.dart';

class CartaoService {
  final List<int> chave; // em produção: Keystore/Keychain, nunca constante
  CartaoService(this.chave);

  /// Senha de 4 bytes diferente por tag: HMAC(chave, UID).
  Uint8List _senha(List<int> uid) =>
      Uint8List.fromList(Hmac(sha256, chave).convert(uid).bytes.sublist(0, 4));

  Future<T> _sessao<T>(String msg, Future<T> Function(NfcTag) acao) {
    final c = Completer<T>();
    NfcManager.instance.startSession(
      alertMessage: msg,
      onDiscovered: (tag) async {
        try {
          final r = await acao(tag);
          await NfcManager.instance.stopSession(alertMessage: 'Concluído');
          if (!c.isCompleted) c.complete(r);
        } catch (e) {
          await NfcManager.instance.stopSession(errorMessage: '$e');
          if (!c.isCompleted) c.completeError('$e');
        }
      },
      onError: (e) async {
        if (!c.isCompleted) c.completeError(e.message);
      },
    );
    return c.future.timeout(const Duration(seconds: 30), onTimeout: () {
      NfcManager.instance.stopSession();
      throw TimeoutException('Nenhuma tag encontrada');
    });
  }

  Future<Cartao> ler() => _sessao('Aproxime o cartão', (tag) async {
        final msg = Ndef.from(tag)?.cachedMessage;
        final regs = (msg?.records ?? <NdefRecord>[]).where((r) =>
            r.typeNameFormat == NdefTypeNameFormat.media &&
            utf8.decode(r.type) == Cartao.mime);
        if (regs.isEmpty) throw 'Tag sem cartão de visita';
        final c = Cartao.validar(utf8.decode(regs.first.payload), chave);
        if (c == null) throw 'Assinatura inválida: tag adulterada ou de outro emissor';
        return c;
      });

  Future<void> gravar(Cartao cartao, {required bool proteger}) =>
      _sessao('Aproxime a tag para gravar', (tag) async {
        final ndef = Ndef.from(tag);
        final nfca = NfcA.from(tag);
        if (ndef == null) throw 'Tag sem suporte a NDEF';
        if (proteger && nfca == null) throw 'Proteção por senha só no Android';
        final senha = nfca == null ? null : _senha(nfca.identifier);
        // se a tag já foi protegida por nós, autentica antes de regravar
        if (nfca != null) await NtagLock.autenticar(nfca, senha!);
        final msg = NdefMessage([
          NdefRecord.createMime(
              Cartao.mime, Uint8List.fromList(utf8.encode(cartao.empacotar(chave)))),
        ]);
        if (msg.byteLength > ndef.maxSize) {
          throw 'Payload de ${msg.byteLength} B excede ${ndef.maxSize} B (use NTAG215+)';
        }
        await ndef.write(msg);
        if (proteger) await NtagLock.proteger(nfca!, senha!); // por último
      });
}
```

`lib/ui/cartao_page.dart`:

```dart
import 'package:flutter/material.dart';
import '../models/cartao.dart';
import '../nfc/cartao_service.dart';

class CartaoPage extends StatefulWidget {
  final CartaoService service;
  const CartaoPage(this.service, {super.key});
  @override
  State<CartaoPage> createState() => _CartaoPageState();
}

class _CartaoPageState extends State<CartaoPage> {
  final nome = TextEditingController(text: 'Ana Souza');
  final cargo = TextEditingController(text: 'Engenheira');
  final fone = TextEditingController(text: '+55 11 90000-0000');
  final email = TextEditingController(text: 'ana@exemplo.com');
  bool proteger = true, ocupado = false;
  String status = 'Preencha e grave, ou toque em Ler';

  Future<void> _rodar(Future<String> Function() acao) async {
    if (ocupado) return;
    setState(() { ocupado = true; status = 'Aproxime a tag...'; });
    try {
      status = await acao();
    } catch (e) {
      status = 'Falha: $e';
    }
    if (mounted) setState(() => ocupado = false);
  }

  void gravar() => _rodar(() async {
        await widget.service.gravar(
            Cartao(nome.text, cargo.text, fone.text, email.text), proteger: proteger);
        return proteger ? 'Gravado e protegido com senha' : 'Gravado (sem senha)';
      });

  void ler() => _rodar(() async {
        final c = await widget.service.ler();
        return 'Válido\n${c.nome} - ${c.cargo}\n${c.fone}\n${c.email}';
      });

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Cartão de visita NFC')),
        body: ListView(padding: const EdgeInsets.all(16), children: [
          for (final (c, r) in [(nome, 'Nome'), (cargo, 'Cargo'), (fone, 'Telefone'), (email, 'E-mail')])
            TextField(controller: c, decoration: InputDecoration(labelText: r)),
          SwitchListTile(
              title: const Text('Proteger escrita com senha'),
              value: proteger,
              onChanged: (v) => setState(() => proteger = v)),
          Row(children: [
            FilledButton(onPressed: ocupado ? null : gravar, child: const Text('Gravar')),
            const SizedBox(width: 12),
            OutlinedButton(onPressed: ocupado ? null : ler, child: const Text('Ler e validar')),
          ]),
          const SizedBox(height: 16),
          Text(status),
        ]),
      );
}
```

`lib/main.dart`:

```dart
import 'dart:convert';
import 'package:flutter/material.dart';
import 'nfc/cartao_service.dart';
import 'ui/cartao_page.dart';

// DEMO: em produção, leia a chave do Keystore/Keychain (flutter_secure_storage).
final _chave = utf8.encode('troque-esta-chave-no-app-real');

void main() => runApp(MaterialApp(home: CartaoPage(CartaoService(_chave))));
```

Como rodar e testar:

1. `flutter run` em um Android físico com NFC e uma NTAG215 virgem.
2. Preencha os campos, deixe "Proteger" ligado e toque em Gravar; aproxime a tag.
3. Toque em "Ler e validar": os dados aparecem com "Válido".
4. Regrave a mesma tag: o serviço autentica com a senha derivada do UID e a gravação funciona. Tente com outro app de NFC (por exemplo NFC Tools): a leitura funciona, a escrita é recusada.
5. Para provar a assinatura, edite o JSON da tag com outro app (se a tag não estiver protegida) e leia de novo: aparece "Assinatura inválida".

O que observar:

- A proteção é só de escrita (`PROT=0`): qualquer leitor lê o cartão, o que é desejado em um cartão de visita; para sigilo, cifre o payload (seção 7.3).
- Com `AUTHLIM=3`, três senhas erradas seguidas bloqueiam a autenticação da tag; teste com tags de descarte.
- A assinatura HMAC garante autoria, não impede cópia: um atacante pode copiar a tag inteira para outra. Para anticlonagem real, use o challenge-response da seção 7.2 com DESFire ou HCE.
- No iOS leitura e validação funcionam (iOS 13+), mas `NfcA` não existe: a gravação com senha é recusada pelo serviço. Emuladores não têm NFC; teste sempre em aparelhos físicos.

---

## 12. Erros comuns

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
- [ ] Escrita de NTAG protegida com senha derivada do UID quando o conteúdo não puder ser alterado por terceiros.
- [ ] Testado em aparelhos físicos Android e iOS.
- [ ] Versões dos pacotes conferidas no pub.dev.
