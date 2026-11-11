# Impressora MPT-II-GZP (MY-7779): guia completo

Impressora térmica **MPT-II-GZP** (nome Bluetooth **MY-7779**, papel de 58 mm), usada no app por BLE.
Tudo que está marcado como funcionando foi **impresso e conferido no papel** em 10/11/2026, em três rodadas de teste.

Índice:
1. [Resumo](#1-resumo)
2. [Configurações da impressora](#2-configurações-da-impressora)
3. [Configuração do projeto](#3-configuração-do-projeto)
4. [Fluxo e envio por BLE](#4-fluxo-e-envio-por-ble)
5. [Como usar cada recurso (✅)](#5-como-usar-cada-recurso-)
6. [Parcial (⚠️): texto maior que a linha](#6-parcial-️-texto-maior-que-a-linha)
7. [Não usar (❌)](#7-não-usar-)
8. [Exemplo completo: recibo](#8-exemplo-completo-recibo)
9. [Resultado dos testes no papel](#9-resultado-dos-testes-no-papel)
10. [Obter informações da impressora](#10-obter-informações-da-impressora)
11. [Como testar e diagnosticar](#11-como-testar-e-diagnosticar)
12. [Fontes](#12-fontes)

---

## 1. Resumo

| Recurso | Situação | API |
|---|---|---|
| Texto (32 colunas) | ✅ | `g.text` |
| Negrito | ✅ | `PosStyles(bold: true)` |
| Sublinhado | ✅ | `PosStyles(underline: true)` |
| Reverso (branco no preto) | ✅ | `PosStyles(reverse: true)` |
| Estilos combinados | ✅ | vários campos no mesmo `PosStyles` |
| Alinhamento esquerda/centro/direita | ✅ | `PosStyles(align: ...)` |
| Tamanhos 1x, 2x, 3x (largura e altura) | ✅ | `PosStyles(width/height: PosTextSize.sizeN)` |
| Acentos (UTF-8) | ✅ | `Generator(..., codec: utf8)` |
| Colunas | ✅ | `g.row([PosColumn...])` |
| Linhas separadoras | ✅ | `g.hr(ch: ...)` |
| Avanço de papel | ✅ | `g.feed(n)`, `g.emptyLines(n)` |
| EAN13, CODE39, CODE128 | ✅ | `g.barcode(...)` |
| QR Code | ✅ | `g.qrcode(...)` |
| Imagem (bytes crus e PNG) | ✅ | `GS v 0` / `g.imageRaster(...)` |
| Texto maior que a linha | ⚠️ parcial | quebra no meio da palavra |
| Fonte B | ❌ | a linha some |
| Acentos em latin1 / `codeTable` | ❌ | sai lixo |
| `FS .` (cancelar modo chinês) | ❌ | não muda nada |
| Imagem colorida sem tratamento | ❌ | sai como um bloco preto |
| Self-test por comando | ❌ | só por hardware |
| UPC-A, UPC-E, EAN8, CODABAR, ITF, CODE93 | ❔ não testado | listados no self-test |

---

## 2. Configurações da impressora

Fonte: página de self-test da impressora.

| Item | Valor |
|---|---|
| Modelo | MPT-II-GZP (térmica, 58 mm; carcaça Baihuo City) |
| Versão do firmware | 6009 |
| Número de série | 2508174485 |
| Interface | USB e Bluetooth |
| CMD Type | ESC (ESC/POS) |
| Code type | UTF-8 |
| Char type | U24 |
| Página de código | PC860 (Portuguese) |
| Page mode / Print mode / Speed | 0 / S / 1 |
| Temperatura | 25 °C |
| Print depth / Quality level | 38 (14) / 5 |
| Black label / Clear buf | disable / disable |
| Passive buzzer | enable |
| Sleep time | 0 s |
| Nome BLE | MY-7779 |
| MAC | 86:67:7A:A0:30:DE |
| PIN | 0000 |
| BT Broadcast | 32 |

**Códigos de barras suportados:** UPC-A, UPC-E, EAN13, EAN8, CODE39, CODEBAR, ITF, CODE93, CODE128 e QR.

**O que isso implica no código:**

- **Acentos:** `Code type: UTF-8`. Usar `Generator(PaperSize.mm58, profile, codec: utf8)`, sem `codeTable`. Em latin1 (CP860, CP850, CP437 ou CP1252) sai lixo, até com `FS .`.
- **Fonte B:** não suportada (a linha some). Usar só a fonte A.
- **Largura:** papel de 58 mm = 32 colunas na fonte A.
- **Velocidade:** `Speed: 1` é a mais lenta. Enviar rápido demais pelo BLE estoura o buffer e perde bytes. Preferir escrita com resposta e intervalos entre os pedaços.
- **Buffer:** `Clear buf: disable` significa que o buffer não é limpo sozinho entre trabalhos. Por isso cada impressão começa com `ESC @` (`0x1B 0x40`, reset).
- **Corte:** a impressora não tem guilhotina. Prefira `feed()` a `cut()`.

---

## 3. Configuração do projeto

### Pacotes

| Pacote | Papel | Serve para a MY-7779 (BLE)? |
|---|---|---|
| `flutter_blue_plus` | Scan, conexão e escrita de bytes por BLE | **Sim** (transporte) |
| `esc_pos_utils_plus` | **Gera os bytes** ESC/POS (`Generator`, `PosStyles`, `PosColumn`, `CapabilityProfile`) | **Sim** (conteúdo) |
| `esc_pos_printer_plus` | Imprime em impressoras de **rede** (TCP, porta 9100) | **Não**, é só rede |
| `ping_discover_network_plus` | Descobre IPs na rede local | **Não**, é só rede |

- O `esc_pos_printer_plus` consta no `pubspec.yaml` mas nenhum arquivo em `lib/` o importa. Pode remover.
- `ping_discover_network_plus` não está no projeto e só faria sentido com impressora Wi-Fi.
- A divisão é: `esc_pos_utils_plus` decide **o que** imprimir (bytes) e `flutter_blue_plus` decide **como** entregar (BLE).

### `pubspec.yaml`

```yaml
dependencies:
  flutter_blue_plus: ^2.3.15   # transporte BLE
  esc_pos_utils_plus: ^2.0.4   # gera os bytes ESC/POS
  image: ^4.10.1               # só para imprimir imagem

flutter:
  assets:
    - assets/branding/          # logos usados na impressão
```

### Imports

```dart
import 'dart:convert';                                      // utf8
import 'package:esc_pos_utils_plus/esc_pos_utils_plus.dart';
import 'package:flutter/services.dart' show rootBundle;     // imagem
import 'package:flutter_blue_plus/flutter_blue_plus.dart';
import 'package:image/image.dart' as img;                   // imagem (prefixo evita conflito com Image do Flutter)
```

---

## 4. Fluxo e envio por BLE

```
conectar (PrinterController) -> achar característica de escrita (_findWritable)
  -> gerar bytes (Generator) -> enviar em pedaços (_sendBytes)
```

Tudo isso está em [printer_service.dart](../lib/feature/printer/data/printer_service.dart). Conexão e descoberta ficam no `PrinterController` (`_runConnectSteps`, `_autoConnect`).

### 4.1 Gerador (obrigatório)

```dart
final profile = await CapabilityProfile.load();
final g = Generator(PaperSize.mm58, profile, codec: utf8);

List<int> bytes = [0x1B, 0x40]; // ESC @: reset, sempre no início
// ... conteúdo ...
bytes += g.feed(4);             // avança o papel para destacar
```

| Regra | Por quê |
|---|---|
| `codec: utf8` | A impressora está em `Code type: UTF-8`. Com o codec padrão (latin1), os acentos saem como lixo |
| Não usar `codeTable` / `setGlobalCodeTable` | Em UTF-8 eles não têm efeito, e em latin1 nenhuma tabela funcionou |
| `ESC @` no início | O buffer não é limpo sozinho entre trabalhos (`Clear buf: disable`) |
| `feed(4)` no fim | Sem isso, o final do recibo fica dentro da impressora |
| `PaperSize.mm58` | 32 colunas na fonte A |

`CapabilityProfile.load()` usa o perfil padrão. `CapabilityProfile.load('NOME')` carrega o de um modelo e `getAvailableProfiles()` lista os disponíveis. Não se sabe se existe perfil específico para a MPT-II.

### 4.2 Envio por BLE

Regras da documentação do `flutter_blue_plus` (`BluetoothCharacteristic.write`):

- `withoutResponse: true`: a escrita **não é garantida** e retorna na hora com sucesso. Sem confirmação.
- `withoutResponse: false`: retorna erro se falhar.
- `allowLongWrite` **só funciona com resposta** e exige que o periférico suporte "long write". Combinar com `withoutResponse` lança `ArgumentError`. A documentação sugere dividir em pedaços de `device.mtuNow - 3`.
- No Android o MTU pedido é 512 por padrão. No iOS/macOS é negociado automaticamente (tipicamente 135 a 255).

A impressora é mais lenta que o BLE. Se os bytes chegarem rápido demais, o buffer interno (poucos KB) estoura e eles são **descartados sem erro**: linhas somem e o texto desalinha. Alguns pacotes de impressora BLE tratam a escrita com resposta como padrão e mais confiável. Algumas impressoras têm controle de fluxo por créditos; isso não está confirmado na MPT-II-GZP.

Receita validada:

```dart
final withoutResponse = !characteristic.properties.write; // com resposta sempre que possível
final chunkSize = (device.mtuNow - 3).clamp(20, withoutResponse ? 100 : 180);
final delay = Duration(milliseconds: withoutResponse ? 60 : 20);

for (var i = 0; i < bytes.length; i += chunkSize) {
  final end = (i + chunkSize < bytes.length) ? i + chunkSize : bytes.length;
  await characteristic.write(
    bytes.sublist(i, end),
    withoutResponse: withoutResponse,
    allowLongWrite: false,
  );
  await Future.delayed(delay);
}
```

- A característica de escrita é escolhida pelo `_findWritable`. Ele dá preferência aos serviços de impressora conhecidos (`18F0`, `FF00`, `FFE0`…) e, se não achar nenhum, usa a primeira característica que aceita escrita.
- **Trabalhos longos:** divida em blocos (cada um começando com `ESC @`) e espere entre eles. Com 1,5 s de pausa, 20 blocos chegaram completos, inclusive uma imagem de cerca de 19 KB. No diagnóstico, seções com `ESC @` + pausa de 500 ms também chegaram sem perda.

---

## 5. Como usar cada recurso (✅)

Todos os exemplos acrescentam ao `bytes` da seção 4.1 (`bytes += ...`).

### Texto e estilos

```dart
g.text('Texto normal');
g.text('Negrito', styles: const PosStyles(bold: true));
g.text('Sublinhado', styles: const PosStyles(underline: true));
g.text('Reverso', styles: const PosStyles(reverse: true));
g.text('Título', styles: const PosStyles(bold: true, underline: true, align: PosAlign.center));
```

### Acentos

Basta o `Generator` estar com `codec: utf8`. Funciona com qualquer estilo e tamanho, e dentro de `row`.

```dart
g.text('ação função coração');
g.text('AÇÃO FUNÇÃO CORAÇÃO');
g.text('àáâãçéêíóôõú ÀÁÂÃÇÉÊÍÓÔÕÚ');
g.text('Ação', styles: const PosStyles(bold: true, width: PosTextSize.size2, height: PosTextSize.size2));
```

### Alinhamento

```dart
g.text('esquerda'); // padrão
g.text('centro', styles: const PosStyles(align: PosAlign.center));
g.text('direita', styles: const PosStyles(align: PosAlign.right));
```

### Tamanhos

```dart
const PosStyles(width: PosTextSize.size2);                            // largo
const PosStyles(height: PosTextSize.size2);                           // alto
const PosStyles(width: PosTextSize.size2, height: PosTextSize.size2); // 2x2
const PosStyles(width: PosTextSize.size3, height: PosTextSize.size3); // 3x3
```

| Largura do texto | Colunas por linha |
|---|---|
| normal (1x) | 32 |
| `size2` | 16 |
| `size3` | 10 |

### Fonte

Use só a **fonte A**, que é a padrão; não precisa definir.

### Colunas (`row`)

A soma dos `width` tem que dar **12**. Acentos não desalinham as colunas.

```dart
// chave / valor
g.row([
  PosColumn(text: 'PRÓXIMA', width: 6),
  PosColumn(text: '85 kg', width: 6, styles: const PosStyles(align: PosAlign.right)),
]);

// três colunas
g.row([
  PosColumn(text: 'A', width: 4),
  PosColumn(text: 'B', width: 4, styles: const PosStyles(align: PosAlign.center)),
  PosColumn(text: 'C', width: 4, styles: const PosStyles(align: PosAlign.right)),
]);
```

### Linhas separadoras

```dart
g.hr();          // ----------
g.hr(ch: '=');   // ==========
g.hr(ch: '_');
g.hr(ch: '*');
g.hr(ch: '.');
```

### Avanço de papel

```dart
g.feed(3);       // avança 3 linhas
g.emptyLines(2); // 2 linhas em branco
```

### Códigos de barras

Eles saem centralizados, com o texto legível embaixo.

```dart
g.barcode(Barcode.ean13('590123412345'.split('')));  // 12 dígitos; o verificador é calculado
g.barcode(Barcode.code39('ABC123'.split('')));
g.barcode(Barcode.code128('{B12345678'.split('')));  // '{B' (code set B) é obrigatório
```

### QR Code

```dart
g.qrcode('https://github.com/nfc-lab');
```

### Imagem a partir de PNG (logo)

O `imageRaster` usa o `GS v 0` por padrão e centraliza a imagem. **A imagem precisa ser preparada antes**: o pacote ignora a transparência e imprime em preto tudo que for mais escuro que o meio-termo. Imagem gera muito mais bytes que texto, então o envio com intervalo (seção 4.2) é ainda mais importante.

```dart
Future<img.Image> loadPng(String asset) async {
  final data = await rootBundle.load(asset);
  return img.decodePng(data.buffer.asUint8List())!;
}

/// Símbolo opaco -> preto, fundo transparente -> branco, sem a borda vazia.
img.Image toThermal(img.Image src, int width) {
  final trimmed = img.trim(src, mode: img.TrimMode.transparent);
  final resized = img.copyResize(trimmed, width: width);
  final out = img.Image(width: resized.width, height: resized.height);
  for (final p in resized) {
    final c = p.a > 127 ? 0 : 255;
    out.setPixelRgb(p.x, p.y, c, c, c);
  }
  return out;
}

final logo = toThermal(await loadPng('assets/branding/app_icon_foreground.png'), 192);
bytes += g.imageRaster(logo);
```

| Regra | Detalhe |
|---|---|
| Usar a arte **sem fundo** (PNG transparente) | O `app_icon_foreground.png` funciona. O `app_icon.png` (fundo azul) sai como um quadrado preto |
| Largura **múltipla de 8** | No `esc_pos_utils_plus` 2.0.4, uma largura que não é múltipla de 8 cai num bug de preenchimento e a imagem sai em branco |
| Largura máxima de **384 px** | É toda a largura imprimível de 58 mm. 192 px dá cerca de 24 mm, bom para cabeçalho |
| Preparar a imagem uma vez só | Decodificar e converter é caro. Guarde o `img.Image` pronto se for imprimir várias vezes |
| Áreas pretas grandes | Saem com leves faixas claras, limitação da cabeça térmica. Logo com mais traço e menos área preenchida fica melhor |
| Preto e branco | A impressora só imprime preto e branco. Imagem com muito cinza fica melhor convertida antes (`img.grayscale`) |

O `imageRaster` aceita `PosImageFn.bitImageRaster` (GS `v 0`, padrão, **validado**) e `PosImageFn.graphics` (GS `( L`, não testado nesta impressora). O `g.image(...)` (ESC `*`) também existe e não foi testado.

### Imagem em bytes crus (`GS v 0`)

Para bitmaps gerados no código, sem o pacote `image`. Cada byte representa 8 pixels na horizontal, e o bit 1 é preto. Largura máxima: 48 bytes por linha (384 px).

```dart
const widthBytes = 8, height = 32; // 64 x 32 px
bytes += [
  0x1D, 0x76, 0x30, 0x00,         // GS v 0, modo normal
  widthBytes, 0x00, height, 0x00, // xL xH yL yH
  ...pixels,                      // widthBytes * height bytes
  0x0A,
];
```

---

## 6. Parcial (⚠️): texto maior que a linha

A impressora quebra a linha sozinha na coluna 32, contando caracteres (os acentos não atrapalham), mas **corta a palavra no meio**:

```
Impressão de recibo com acentuaç
ão e quebra automática de linha
```

Para evitar isso, quebre por palavra no app, usando a largura do tamanho escolhido (32, 16 ou 10), ou limite cada campo a esse tamanho:

```dart
List<String> wrap(String text, int cols) {
  final lines = <String>[];
  var line = '';
  for (final word in text.split(' ')) {
    if (line.isEmpty) {
      line = word;
    } else if (line.length + 1 + word.length <= cols) {
      line += ' $word';
    } else {
      lines.add(line);
      line = word;
    }
  }
  if (line.isNotEmpty) lines.add(line);
  return lines;
}

for (final l in wrap(descricao, 32)) {
  bytes += g.text(l);
}
```

Uma palavra com mais de 32 caracteres continua sendo cortada pela impressora.

---

## 7. Não usar (❌)

| Recurso | O que acontece |
|---|---|
| Fonte B (`PosFontType.fontB`, `ESC M 1`) | A linha some. O firmware não aceita o comando e descarta o texto seguinte. A largura de 42 colunas não está disponível |
| Acentos com `codeTable` (CP860, CP850, CP437, CP1252) e o codec latin1 | Saem glifos ilegíveis |
| `FS .` (`0x1C 0x2E`) para sair do modo UTF-8/chinês | Continua lixo |
| PNG colorido ou com fundo direto no `imageRaster` | O fundo e os cantos transparentes saem pretos |
| Self-test por comando (`DC2 T`, `GS ( A` e variantes) | Nada sai; o firmware ignora. Só por hardware (seção 10.3) |

---

## 8. Exemplo completo: recibo

```dart
Future<List<int>> receipt(img.Image logo) async {
  final g = Generator(PaperSize.mm58, await CapabilityProfile.load(), codec: utf8);
  const right = PosStyles(align: PosAlign.right);
  List<int> row(String l, String r) => g.row([
        PosColumn(text: l, width: 6),
        PosColumn(text: r, width: 6, styles: right),
      ]);

  List<int> b = [0x1B, 0x40];
  b += g.imageRaster(logo); // logo já convertido com toThermal(..., 192)
  b += g.text('NFC LAB SYSTEM',
      styles: const PosStyles(align: PosAlign.center, bold: true));
  b += g.hr();
  b += row('DATA', '07/05/2026');
  b += row('EQUIPAMENTO', 'Leg Press');
  b += row('PRÓXIMA', '85 kg');
  b += g.hr();
  b += g.text('RESULTADO: SUCESSO',
      styles: const PosStyles(align: PosAlign.center, bold: true));
  b += g.qrcode('https://github.com/nfc-lab');
  b += g.feed(4);
  return b;
}
```

> O `receipt()` e o `testReceipt()` atuais do `PrinterService` ainda usam latin1 com `CP860`, então os acentos saem errados. É preciso trocar para `codec: utf8` e tirar o `setGlobalCodeTable`.

---

## 9. Resultado dos testes no papel

Validação do `PrinterService.printDiagnostic()`. Cada seção começa com `ESC @`, então uma falha não afeta as seguintes. Teste feito em 10/11/2026, papel de 58 mm, `esc_pos_utils_plus` 2.0.4.

### Teste 1: recursos gerais (`Generator` com codec latin1 padrão)

| # | Recurso | API (`esc_pos_utils_plus`) | Resultado |
|---|---|---|---|
| 1 | Régua de 32 colunas | `g.text(...)` | ✅ 32 caracteres cabem exatos na linha |
| 2 | Negrito | `PosStyles(bold: true)` | ✅ |
| 3 | Sublinhado | `PosStyles(underline: true)` | ✅ |
| 4 | Reverso | `PosStyles(reverse: true)` | ✅ |
| 5 | Alinhamento esq/centro/dir | `PosStyles(align: ...)` | ✅ |
| 6 | Tamanhos (largo, alto, 2x2, 3x3) | `PosStyles(width/height: PosTextSize.sizeN)` | ✅ todos |
| 7 | Fonte A | `PosFontType.fontA` | ✅ |
| 7 | Fonte B | `PosFontType.fontB` (`ESC M 1`) | ❌ a linha não saiu |
| 8 | Estilos combinados | `bold + underline + center` | ✅ |
| 9 | Acentos CP860 | `PosStyles(codeTable: 'CP860')` | ❌ lixo |
| 10 | Acentos CP850 | `codeTable: 'CP850'` | ❌ lixo |
| 11 | Acentos CP437 | `codeTable: 'CP437'` | ❌ lixo |
| 12 | Acentos CP1252 | `codeTable: 'CP1252'` | ❌ lixo |
| 13 | Colunas 6/6 | `g.row([...])` | ✅ |
| 14 | Colunas 4/4/4 | `g.row([...])` | ✅ |
| 15 | Linhas horizontais | `g.hr(ch: '-' / '_' / '*' / '.')` | ✅ todas |
| 16 | Texto maior que 32 colunas | `g.text(longo)` | ⚠️ quebra, mas no meio da palavra |
| 17 | Código de barras EAN13 | `Barcode.ean13` | ✅ dígito verificador calculado (…3457) |
| 18 | Código de barras CODE39 | `Barcode.code39` | ✅ |
| 19 | Código de barras CODE128 | `Barcode.code128('{B...')` | ✅ |
| 20 | QR Code | `g.qrcode(...)` | ✅ |
| 21 | Imagem raster | `GS v 0` em bytes crus | ✅ faixas impressas |
| 22 | Avanço / linhas vazias | `g.feed(n)`, `g.emptyLines(n)` | ✅ |
| — | Envio em seções com `ESC @` + pausa de 500 ms | `_sendBytes` | ✅ as 22 seções chegaram, sem perda de bytes |

**Acentos (❌ nas 4 tabelas):** as quatro tabelas deram o mesmo resultado, poucos glifos minúsculos e ilegíveis. Se fosse a tabela errada, cada uma trocaria os acentos por símbolos diferentes. Como todas falharam igual, a tabela não é a causa.

**Causa (confirmada no teste 2):** o self-test mostra `Code type: UTF-8`. O `Generator` codifica em **latin1** (1 byte por caractere: `à` vira `0xE0`). Em modo UTF-8, a impressora lê `0xE0` como início de uma sequência de 3 bytes, consome os bytes seguintes e imprime um glifo inválido. O `ESC t` (`codeTable`) não muda nada enquanto ela estiver em UTF-8. **Solução:** `Generator(..., codec: utf8)`.

### Teste 2: acentos em UTF-8

No papel, os títulos saem como `T2 #n`. As 6 seções e o "FIM" chegaram.

| # | Teste | Resultado |
|---|---|---|
| 1 | UTF-8, todos os acentos (`àáâãçéêíóôõú ÀÁÂÃÇÉÊÍÓÔÕÚ`) | ✅ todos legíveis, minúsculas e maiúsculas |
| 2 | UTF-8, cedilha e til (`ação`, `AÇÃO`…) | ✅ |
| 3 | UTF-8 com negrito e 2x2 | ✅ o acento acompanha o estilo |
| 4 | UTF-8 em `row` (`PROXIMA` x `PRÓXIMA`) | ✅ o "85 kg" ficou alinhado nas duas linhas |
| 5 | UTF-8, texto longo | ⚠️ quebra na coluna 32 contando caracteres, mas corta a palavra no meio ("acentuaç / ão") |
| 6 | `FS .` (cancela modo chinês) + latin1 + CP860 | ❌ continua lixo |

**Conclusão:** use `codec: utf8` em todo `Generator` e não use `codeTable`/`setGlobalCodeTable`.

### Teste 3: imagem PNG (logo do app)

No papel, os títulos saem como `T3 #n`. Usa `g.imageRaster` (`GS v 0`) com o símbolo tratado: borda transparente cortada, símbolo em preto e fundo em branco. As 3 seções e o "FIM" chegaram.

| # | Teste | Resultado |
|---|---|---|
| 1 | `app_icon_foreground.png` tratado, 192 x 202 px | ✅ nítido e centralizado, cerca de 24 mm |
| 2 | `app_icon_foreground.png` tratado, 384 x 404 px | ✅ largura total, imagem inteira (cerca de 19 KB sem perda de bytes); a área preta do hexágono tem leves faixas claras |
| 3 | `app_icon.png` direto, 192 px | ❌ como esperado: quadrado preto, porque o fundo azul e o brilho viram preto e branco |

**Conclusão:** imprimir imagem funciona. Use uma arte sem fundo, converta para preto e branco no app e use largura múltipla de 8, até 384 px.

---

## 10. Obter informações da impressora

Três fontes, da mais garantida à mais incerta.

### 10.1 Pelo Bluetooth (`flutter_blue_plus`)

- **Nome, MAC e RSSI:** `device.platformName`, `device.remoteId.str`, `await device.readRssi()`.
- **MTU:** `device.mtuNow`.
- **Bateria:** característica `2A19` do serviço `180F` (já lida em `_watchBattery`, no `PrinterController`).
- **Device Information (`180A`):** se a impressora expuser o serviço, dá para ler fabricante (`2A29`), modelo (`2A24`), serial (`2A25`) e firmware (`2A26`):

```dart
final s = services.where((s) => s.uuid == Guid('180A')).firstOrNull;
final model = s?.characteristics
    .where((c) => c.uuid == Guid('2A24')).firstOrNull;
final value = model == null ? null : String.fromCharCodes(await model.read());
```

Muitas impressoras baratas não têm o serviço `180A`. Confira se ele aparece na lista de serviços.

### 10.2 Perguntando para a impressora (ESC/POS)

A impressora responde por **notificação**, não pela escrita:

1. Descubra uma característica com `notify` (em impressoras 18F0 costuma ser a `2AF0`).
2. Ative `setNotifyValue(true)` e ouça `onValueReceived`.
3. Escreva o comando na característica de escrita.

| Comando | Bytes | Retorno |
|---|---|---|
| `GS I n` | `0x1D 0x49 n` | `n=66` fabricante, `n=67` modelo, `n=65` firmware (varia por modelo) |
| `DLE EOT 1` | `0x10 0x04 0x01` | 1 byte com o status da impressora (cada bit é um estado) |
| `DLE EOT 4` | `0x10 0x04 0x04` | 1 byte com o sensor de papel (sem papel, papel acabando) |

Nem toda impressora responde, principalmente as baratas, e a resposta pode vir truncada. É preciso testar com a impressora real (não testado nesta).

### 10.3 Imprimir a página de informações (self-test)

A página com modelo, versão, SN, página de código, bateria etc. é o self-test da impressora.

- **Por hardware:** ligar a impressora segurando o botão de avanço. **É o único jeito.**
- **Por comando:** testado em 10/11/2026, nenhum funciona. A impressora aceitou os rótulos de texto entre as tentativas, mas ignorou todos estes comandos:

| Comando | Bytes | Resultado |
|---|---|---|
| `DC2 T` (com e sem `ESC @` antes) | `12 54` | ❌ nada |
| `GS ( A` n=0 m=2 (self-test) | `1D 28 41 02 00 00 02` | ❌ nada |
| `GS ( A` n=48 m=50 (forma ASCII) | `1D 28 41 02 00 30 32` | ❌ nada |
| `GS ( A` n=1 m=2 | `1D 28 41 02 00 01 02` | ❌ nada |
| `GS ( A` n=2 m=2 | `1D 28 41 02 00 02 02` | ❌ nada |
| `GS ( A` n=0 m=3 (padrão de teste) | `1D 28 41 02 00 00 03` | ❌ nada |
| `GS ( A` n=0 m=1 (hexdump) | `1D 28 41 02 00 00 01` | ❌ nada |

Como nem o padrão de teste (m=3) saiu, o firmware não implementa `GS ( A`. Os dados da página de self-test (seção 2) não podem ser lidos por comando; só os itens de 10.1 e 10.2 podem ser obtidos por leitura.

---

## 11. Como testar e diagnosticar

### Passo a passo

1. **Conexão:** o status mostra "conectada" e `device.isConnected` é verdadeiro.
2. **Característica:** confirme qual característica de escrita foi escolhida (serviço 18F0 é o esperado em impressoras desse tipo, não confirmado nesta).
3. **Teste mínimo:** imprima só `g.text('OK')` + `feed(3)`. Se sair, o transporte funciona.
4. **Teste de estilos:** `testReceipt()` cobre negrito, reverso, sublinhado, alinhamento e tamanho.
5. **Teste de carga:** imprima o `receipt()` completo, que é o que mais exige do buffer.
6. **Acentos:** imprima `àÀ èÈ éÉ çÇ ôÔ` com `codec: utf8` e confira.
7. **Autoconexão:** feche o app, ligue a impressora, abra a tela e veja se ela reconecta sozinha.
8. **Falhas:** o toast "Falha ao imprimir" deve aparecer com a exceção.

Se algo sair errado, bisecte: tire um recurso por vez (fonte B, `codeTable`, `row`) e veja qual causa o problema.

`PrinterService.printDiagnostic()` (botão de diagnóstico na tela da impressora) imprime as seções validadas, cada uma com título numerado, e termina com "FIM". Serve de regressão: se alguma seção sair errada ou faltar, algo mudou (firmware, pacote ou envio).

### Diagnóstico rápido

| Sintoma | Causa provável | O que tentar |
|---|---|---|
| Nada imprime | Botão sem ação, desconectado, característica errada | Ver `onTap`, `isConnected`, listar características |
| Linhas somem / texto desalinhado | Perda de bytes por buffer cheio | Escrita com resposta, pedaços menores, mais intervalo |
| Para após a primeira linha | Comando não suportado ou bytes perdidos | Bisectar fonte B e `codeTable` |
| Acentos viram lixo | Impressora em UTF-8, `Generator` envia latin1 | `Generator(..., codec: utf8)` |
| Imagem sai em branco | Largura não é múltipla de 8 | Ajustar a largura (seção 5) |
| Imagem sai como bloco preto | Arte com fundo ou colorida | Usar PNG transparente e `toThermal` |
| Imprime só o começo | Falta de `feed` no fim | `feed(4)` |

---

## 12. Fontes

- [flutter_blue_plus: BluetoothCharacteristic.write](https://pub.dev/documentation/flutter_blue_plus/latest/flutter_blue_plus/BluetoothCharacteristic/write.html)
- [flutter_blue_plus (pub.dev)](https://pub.dev/documentation/flutter_blue_plus/latest/)
- [esc_pos_utils_plus (pub.dev)](https://pub.dev/packages/esc_pos_utils_plus)
- [esc_pos_utils_plus (API)](https://pub.dev/documentation/esc_pos_utils_plus/latest/)
- [esc_pos_printer_plus (pub.dev)](https://pub.dev/packages/esc_pos_printer_plus)
- [Relato de perda de dados em impressora BLE (lilting.ch)](https://lilting.ch/en/articles/sugar-printer-halftone-photo-density-command)
- [PrintMaster BLE (controle de fluxo)](https://pub.dev/documentation/print_master_ble/latest/)
- [Exemplo do esc_pos_printer_plus (impressão de imagem)](https://pub.dev/packages/esc_pos_printer_plus/example)
