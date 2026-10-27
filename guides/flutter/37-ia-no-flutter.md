# IA no Flutter – Guia de Referência

Este capítulo trata de como integrar inteligência artificial em apps Flutter: consumir LLMs com segurança por meio de um backend proxy, fazer streaming de respostas, rodar modelos no próprio dispositivo (TensorFlow Lite, ONNX, ML Kit), usar voz (STT e TTS), visão computacional pela câmera e lidar com privacidade, custo e latência. O foco é o lado Flutter; a teoria de modelos, prompts e RAG está nos guias de IA do repositório.

> Confira a versão atual de cada pacote citado no pub.dev antes de usar. APIs de modelos e SDKs mudam rápido; valide nomes de modelos e endpoints na documentação oficial do provedor.

## Índice

- [1. Panorama: onde a IA entra no app](#1-panorama-onde-a-ia-entra-no-app)
  - [1.1 Nuvem, on-device ou híbrido](#11-nuvem-on-device-ou-híbrido)
  - [1.2 Regras de ouro](#12-regras-de-ouro)
- [2. LLMs via backend proxy](#2-llms-via-backend-proxy)
  - [2.1 Por que nunca expor a chave no app](#21-por-que-nunca-expor-a-chave-no-app)
  - [2.2 Proxy mínimo no backend](#22-proxy-mínimo-no-backend)
  - [2.3 Cliente Flutter com chamada simples](#23-cliente-flutter-com-chamada-simples)
  - [2.4 Streaming de resposta](#24-streaming-de-resposta)
  - [2.5 Interface de chat](#25-interface-de-chat)
  - [2.6 Alternativas de SDK](#26-alternativas-de-sdk)
- [3. TensorFlow Lite](#3-tensorflow-lite)
- [4. ONNX Runtime](#4-onnx-runtime)
- [5. ML Kit e OCR](#5-ml-kit-e-ocr)
- [6. Voz: STT e TTS](#6-voz-stt-e-tts)
  - [6.1 Reconhecimento de fala com speech_to_text](#61-reconhecimento-de-fala-com-speech_to_text)
  - [6.2 Whisper](#62-whisper)
  - [6.3 Síntese de voz com flutter_tts](#63-síntese-de-voz-com-flutter_tts)
- [7. Visão pela câmera](#7-visão-pela-câmera)
  - [7.1 Reconhecimento facial](#71-reconhecimento-facial)
  - [7.2 Detecção de objetos](#72-detecção-de-objetos)
  - [7.3 Pipeline de frames sem travar a UI](#73-pipeline-de-frames-sem-travar-a-ui)
- [8. IA offline e on-device](#8-ia-offline-e-on-device)
- [9. Privacidade e LGPD](#9-privacidade-e-lgpd)
- [10. Custo e latência](#10-custo-e-latência)
- [11. Projetos práticos](#11-projetos-práticos)
  - [11.1 Assistente virtual](#111-assistente-virtual)
  - [11.2 Tradutor realtime](#112-tradutor-realtime)
  - [11.3 OCR de documentos](#113-ocr-de-documentos)
  - [11.4 IA offline](#114-ia-offline)
- [12. Erros comuns](#12-erros-comuns)
- [13. Checklist](#13-checklist)

---

## 1. Panorama: onde a IA entra no app

A IA entra no app por três caminhos: LLMs na nuvem via backend (chat, resumo), modelos on-device para percepção (OCR, rosto, objetos, fala) e a combinação dos dois (híbrido).

### 1.1 Nuvem, on-device ou híbrido

| Critério | Nuvem | On-device |
|---|---|---|
| Qualidade do modelo | Máxima (modelos grandes) | Limitada pelo tamanho |
| Latência | 300 ms a vários segundos, depende de rede | Dezenas de ms |
| Funciona offline | Não | Sim |
| Privacidade | Dados saem do aparelho | Dados ficam no aparelho |
| Custo | Por token/requisição | Zero por uso; custo no tamanho do app |
| Tamanho do app | Sem impacto | Modelos de 5 a centenas de MB |
| Atualização | Imediata | Nova versão ou download do modelo |

Padrão híbrido recomendado: tarefas perceptivas (OCR, rosto, objetos, fala curta) no dispositivo; tarefas de raciocínio e linguagem aberta na nuvem; fallback local quando offline.

### 1.2 Regras de ouro

1. Chave de API de provedor nunca vai no app. Sempre um backend intermediário.
2. Toda chamada de IA é lenta e pode falhar: modele estados `carregando`, `parcial`, `erro` e `cancelado`.
3. Mostre respostas em streaming; o tempo percebido cai drasticamente.
4. Processamento pesado (inferência, pré-processamento de imagem) fora da thread da UI, em `Isolate`.
5. Trate a saída do modelo como entrada não confiável (validar JSON, sanitizar, não executar).
6. Peça consentimento antes de enviar dados pessoais a terceiros.

---

## 2. LLMs via backend proxy

### 2.1 Por que nunca expor a chave no app

Qualquer segredo embutido em um app (inclusive via `--dart-define` ou ofuscação) pode ser extraído do binário ou interceptado na rede. Uma chave de LLM vazada gera custo ilimitado em seu nome.

| Abordagem | Seguro? | Observação |
|---|---|---|
| Chave no código ou `.env` dentro do app | Não | Extraível do APK/IPA |
| `--dart-define` com a chave | Não | Fica no binário |
| Backend proxy com autenticação do usuário | Sim | Padrão correto |
| Firebase AI Logic com App Check | Parcial | Chave fica no servidor Google, protegido por App Check e cotas; confira a documentação atual |

O proxy também centraliza: autenticação, rate limit por usuário, cotas, log, filtro de conteúdo, escolha do modelo e troca de provedor sem atualizar o app.

```text
App Flutter  --(token do usuário)-->  Backend proxy  --(chave secreta)-->  Provedor LLM
     ^                                     |
     +--------- stream SSE ----------------+
```

### 2.2 Proxy mínimo no backend

Exemplo em Node.js (Express) com streaming por Server-Sent Events. O mesmo desenho vale para qualquer linguagem; o modelo e o formato do corpo variam por provedor, então consulte a documentação do provedor escolhido.

```javascript
// server.mjs
import express from "express";
import rateLimit from "express-rate-limit";

const app = express();
app.use(express.json({ limit: "64kb" }));

app.post("/v1/chat", autenticar, rateLimit({ windowMs: 60_000, max: 20 }), async (req, res) => {
  const { mensagens } = req.body;
  if (!Array.isArray(mensagens) || mensagens.length > 40) return res.status(400).end();

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");

  const upstream = await fetch(process.env.LLM_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.LLM_API_KEY}`, // segredo só no servidor
    },
    body: JSON.stringify({ model: process.env.LLM_MODEL, messages: mensagens, stream: true }),
  });
  if (!upstream.ok || !upstream.body) return res.status(502).end();

  req.on("close", () => upstream.body.cancel()); // cancela se o app desconectar
  for await (const chunk of upstream.body) res.write(chunk); // repassa os eventos
  res.end();
});

app.listen(8080);
```

Responsabilidades mínimas do proxy: autenticar, limitar taxa, limitar tamanho do prompt, registrar uso por usuário, impor um `system prompt` fixo no servidor e nunca repassar cabeçalhos sensíveis ao cliente.

### 2.3 Cliente Flutter com chamada simples

Dependências (confira no pub.dev):

```yaml
dependencies:
  http: ^1.2.0
  dio: ^5.4.0
```

Modelos de mensagem e cliente sem streaming, útil para tarefas curtas (classificar, extrair campos):

```dart
enum Papel { user, assistant, system }

class Mensagem {
  const Mensagem(this.papel, this.texto);
  final Papel papel;
  final String texto;
  Map<String, dynamic> toJson() => {'role': papel.name, 'content': texto};
}

class IaException implements Exception {
  IaException(this.mensagem, {this.status});
  final String mensagem;
  final int? status;
}

class IaClient {
  IaClient({required this.baseUrl, required this.tokenProvider});
  final String baseUrl;
  final Future<String> Function() tokenProvider;
  final _http = http.Client();

  Future<String> completar(List<Mensagem> historico) async {
    final resp = await _http
        .post(
          Uri.parse('$baseUrl/v1/completar'),
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ${await tokenProvider()}',
          },
          body: jsonEncode({'mensagens': historico.map((m) => m.toJson()).toList()}),
        )
        .timeout(const Duration(seconds: 30));
    if (resp.statusCode == 429) throw IaException('Limite de uso atingido', status: 429);
    if (resp.statusCode != 200) throw IaException('Falha ao consultar a IA', status: resp.statusCode);
    return (jsonDecode(utf8.decode(resp.bodyBytes)) as Map<String, dynamic>)['texto'] as String;
  }
}
```

### 2.4 Streaming de resposta

O proxy envia Server-Sent Events. Cada evento tem uma linha `data: {...}`. No Flutter, leia o corpo como `Stream<List<int>>`, decodifique em UTF-8, separe por linhas e emita fragmentos de texto.

```dart
extension IaStreaming on IaClient {
  /// Emite fragmentos de texto conforme chegam. Cancele a assinatura para abortar.
  Stream<String> conversar(List<Mensagem> historico) async* {
    final request = http.Request('POST', Uri.parse('$baseUrl/v1/chat'))
      ..headers.addAll({
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ${await tokenProvider()}',
      })
      ..body = jsonEncode({'mensagens': historico.map((m) => m.toJson()).toList()});

    final cliente = http.Client();
    try {
      final resp = await cliente.send(request).timeout(const Duration(seconds: 30));
      if (resp.statusCode != 200) throw IaException('Falha ao iniciar', status: resp.statusCode);

      final linhas = resp.stream.transform(utf8.decoder).transform(const LineSplitter());
      await for (final linha in linhas) {
        if (!linha.startsWith('data:')) continue;
        final dado = linha.substring(5).trim();
        if (dado == '[DONE]') break;
        final texto = (jsonDecode(dado) as Map<String, dynamic>)['texto'] as String?;
        if (texto != null && texto.isNotEmpty) yield texto;
      }
    } finally {
      cliente.close(); // fecha a conexão, inclusive se o consumidor cancelar
    }
  }
}
```

### 2.5 Interface de chat

Gerencie o estado do chat em um controlador (ChangeNotifier aqui; use o gerenciador de estado do seu projeto). A mensagem do assistente é atualizada a cada fragmento.

```dart
class ChatController extends ChangeNotifier {
  ChatController(this._ia);
  final IaClient _ia;
  final mensagens = <Mensagem>[];
  bool gerando = false;
  StreamSubscription<String>? _sub;

  Future<void> enviar(String texto) async {
    if (gerando || texto.trim().isEmpty) return;
    mensagens..add(Mensagem(Papel.user, texto.trim()))..add(const Mensagem(Papel.assistant, ''));
    gerando = true;
    notifyListeners();

    final fim = Completer<void>();
    _sub = _ia.conversar(mensagens.sublist(0, mensagens.length - 1)).listen(
      (f) {
        mensagens[mensagens.length - 1] = Mensagem(Papel.assistant, mensagens.last.texto + f);
        notifyListeners();
      },
      onError: (Object _) => fim.complete(),
      onDone: fim.complete,
    );
    await fim.future;
    gerando = false;
    notifyListeners();
  }

  void parar() => _sub?.cancel();
}
```

Na tela, use `ListenableBuilder` sobre o controller, uma `ListView.builder` com `ScrollController` que rola ao fim a cada fragmento (`addPostFrameCallback` + `jumpTo(maxScrollExtent)`), balões com `SelectableText` e um botão que alterna entre enviar e parar (`c.gerando ? c.parar : c.enviar`).

### 2.6 Alternativas de SDK

| Opção | Chave no app? | Quando usar | Observações |
|---|---|---|---|
| Backend próprio (proxy) | Não | Produção geral | Controle total, troca de provedor |
| Firebase AI Logic (Gemini) | Não (App Check) | Protótipo e apps no ecossistema Firebase | Pacote `firebase_ai`; ative App Check e cotas |
| Pacote `google_generative_ai` | Sim | Somente protótipos locais | Descontinuado em favor do Firebase AI; não publique com chave |
| Chamada direta à API com chave | Sim | Nunca em produção | Risco de vazamento |

Exemplo de uso com Firebase AI Logic (a chave não está no app; a proteção é por App Check). Confira a documentação atual, pois nomes de classes e modelos mudam:
```dart
final modelo = FirebaseAI.googleAI().generativeModel(model: 'gemini-2.0-flash'); // confira o modelo vigente
await for (final parte in modelo.generateContentStream([Content.text(pergunta)])) {
  if (parte.text != null) yield parte.text!;
}
```

---

## 3. TensorFlow Lite

TFLite executa modelos `.tflite` no dispositivo, com aceleração opcional por GPU (delegate) e NNAPI/Core ML. O pacote comunitário `tflite_flutter` usa FFI. Confira a versão atual e a compatibilidade com sua versão do Flutter no pub.dev.

```yaml
dependencies:
  tflite_flutter: ^0.11.0
  image: ^4.1.0
flutter:
  assets:
    - assets/models/mobilenet_v2.tflite
    - assets/models/labels.txt
```

Classificador de imagens, executado em `Isolate` para não travar a UI:

```dart
class ClassificadorImagem {
  ClassificadorImagem._(this._interpreter, this._rotulos);
  final Interpreter _interpreter;
  final List<String> _rotulos;

  static Future<ClassificadorImagem> carregar() async {
    final interpreter = await Interpreter.fromAsset(
      'assets/models/mobilenet_v2.tflite',
      options: InterpreterOptions()..threads = 4,
    );
    final rotulos = (await rootBundle.loadString('assets/models/labels.txt')).split('\n');
    return ClassificadorImagem._(interpreter, rotulos);
  }

  /// Redimensiona para 224x224 e normaliza para [-1, 1] (MobileNet V2).
  List<(String, double)> classificar(Uint8List bytes, {int top = 3}) {
    final redim = img.copyResize(img.decodeImage(bytes)!, width: 224, height: 224);
    final entrada = Float32List(224 * 224 * 3);
    var i = 0;
    for (final p in redim) {
      entrada[i++] = (p.r - 127.5) / 127.5;
      entrada[i++] = (p.g - 127.5) / 127.5;
      entrada[i++] = (p.b - 127.5) / 127.5;
    }
    final saida = List.filled(_rotulos.length, 0.0).reshape([1, _rotulos.length]);
    _interpreter.run(entrada.reshape([1, 224, 224, 3]), saida);

    final probs = (saida[0] as List).cast<double>();
    final idx = List.generate(probs.length, (i) => i)..sort((a, b) => probs[b].compareTo(probs[a]));
    return [for (final k in idx.take(top)) (_rotulos[k], probs[k])];
  }

  void fechar() => _interpreter.close();
}
```

Para não bloquear a UI, rode a inferência em um `Isolate` de longa duração: cada isolate cria o seu próprio `Interpreter` (por exemplo com `Interpreter.fromBuffer`) e recebe os dados por `SendPort`.

Boas práticas com TFLite:

- Use modelos quantizados (int8, float16): 2 a 4 vezes menores e mais rápidos.
- Confirme formato de entrada e saída do modelo (`interpreter.getInputTensors()`).
- Delegates: GPU (`GpuDelegateV2` no Android, `GpuDelegate` no iOS) aceleram, mas nem todo operador é suportado. Meça antes de ativar.
- Modelos grandes não devem ir nos assets; baixe no primeiro uso e guarde em disco (seção 8).

---

## 4. ONNX Runtime

ONNX é um formato aberto, bom para modelos treinados em PyTorch e convertidos. O pacote `onnxruntime` (confira alternativas e manutenção no pub.dev, pois o ecossistema muda) executa modelos `.onnx` via FFI.

ONNX Runtime é mais abrangente em operadores que o TFLite e é o caminho natural para modelos de PyTorch ou scikit-learn; em contrapartida o runtime é maior e os pacotes Flutter têm menos exemplos. Quantização é boa em ambos.

```dart
import 'package:onnxruntime/onnxruntime.dart';

Future<List<double>> prever(Uint8List modelo, List<double> entrada) async {
  OrtEnv.instance.init();
  final sessao = OrtSession.fromBuffer(modelo, OrtSessionOptions());
  final tensor = OrtValueTensor.createTensorWithDataList(
    Float32List.fromList(entrada), [1, entrada.length]);
  final opts = OrtRunOptions();
  final saidas = sessao.run(opts, {sessao.inputNames.first: tensor});
  final resultado = ((saidas.first?.value as List).first as List).cast<double>();

  // Memória nativa: libere sempre.
  tensor.release();
  opts.release();
  for (final s in saidas) { s?.release(); }
  sessao.release();
  return resultado;
}
```

Sempre libere (`release`) tensores e sessões: são memória nativa, fora do coletor de lixo do Dart.

---

## 5. ML Kit e OCR

O Google ML Kit oferece modelos prontos que rodam no dispositivo: OCR, códigos de barras, rostos, rótulos de imagem, detecção de objetos, tradução, identificação de idioma, resposta inteligente. Os pacotes `google_mlkit_*` (confira no pub.dev) funcionam em Android e iOS; não há suporte em web e desktop.

| Recurso | Pacote | Offline |
|---|---|---|
| OCR (texto em imagem) | `google_mlkit_text_recognition` | Sim |
| Rostos | `google_mlkit_face_detection` | Sim |
| Código de barras/QR | `google_mlkit_barcode_scanning` | Sim |
| Rótulos de imagem | `google_mlkit_image_labeling` | Sim |
| Objetos | `google_mlkit_object_detection` | Sim |
| Tradução | `google_mlkit_translation` | Sim, após baixar o modelo do idioma |
| Identificação de idioma | `google_mlkit_language_id` | Sim |

```yaml
dependencies:
  google_mlkit_text_recognition: ^0.13.0
  google_mlkit_translation: ^0.12.0
  google_mlkit_language_id: ^0.12.0
  image_picker: ^1.0.0
```

OCR a partir de um arquivo de imagem (foto da câmera ou galeria):

```dart
import 'package:google_mlkit_text_recognition/google_mlkit_text_recognition.dart';
import 'package:image_picker/image_picker.dart';

class OcrService {
  // O script define o alfabeto; latin cobre português.
  final _reconhecedor = TextRecognizer(script: TextRecognitionScript.latin);

  Future<String?> lerDeCamera() async {
    final foto = await ImagePicker().pickImage(source: ImageSource.camera);
    if (foto == null) return null;
    return lerArquivo(foto.path);
  }

  Future<String> lerArquivo(String caminho) async {
    final entrada = InputImage.fromFilePath(caminho);
    final resultado = await _reconhecedor.processImage(entrada);
    return resultado.text;
  }

  /// Retorna blocos com posição, útil para destacar o texto sobre a imagem.
  Future<List<({String texto, Rect caixa})>> blocos(String caminho) async {
    final r = await _reconhecedor.processImage(InputImage.fromFilePath(caminho));
    return [
      for (final b in r.blocks) (texto: b.text, caixa: b.boundingBox),
    ];
  }

  Future<void> fechar() => _reconhecedor.close();
}
```

(`Rect` vem de `dart:ui`; importe `dart:ui` ou `package:flutter/painting.dart`.)

Permissões: Android pede `CAMERA` no manifesto; iOS exige `NSCameraUsageDescription` e `NSPhotoLibraryUsageDescription` no `Info.plist`. No Android, o ML Kit pode baixar o modelo via Google Play Services na primeira execução, a menos que você use a variante empacotada.

---

## 6. Voz: STT e TTS

### 6.1 Reconhecimento de fala com speech_to_text

O pacote `speech_to_text` usa o reconhecedor nativo do sistema (Android e iOS; suporte parcial em web e desktop). É simples e gratuito, mas a qualidade e a disponibilidade offline dependem do aparelho. Confira a versão atual no pub.dev.

```dart
import 'package:speech_to_text/speech_to_text.dart';

class FalaService {
  final _stt = SpeechToText();
  bool _pronto = false;

  Future<bool> iniciar() async {
    _pronto = await _stt.initialize(
      onError: (e) => print('STT erro: ${e.errorMsg}'),
      onStatus: (s) => print('STT status: $s'),
    );
    return _pronto;
  }

  Future<void> ouvir({
    required void Function(String texto, bool final_) aoReconhecer,
    String localeId = 'pt_BR',
  }) async {
    if (!_pronto && !await iniciar()) return;
    await _stt.listen(
      localeId: localeId,
      listenOptions: SpeechListenOptions(
        partialResults: true,
        cancelOnError: true,
        listenMode: ListenMode.dictation,
      ),
      onResult: (r) => aoReconhecer(r.recognizedWords, r.finalResult),
    );
  }

  Future<void> parar() => _stt.stop();
  bool get ouvindo => _stt.isListening;
}
```

### 6.2 Whisper

Whisper é um modelo de STT multilíngue de alta qualidade. Duas formas de usar no Flutter:

| Abordagem | Como | Prós | Contras |
|---|---|---|---|
| API via backend | Grava o áudio, envia ao proxy, que chama a API de transcrição | Qualidade, sem peso no app | Custo, latência, privacidade |
| On-device | `whisper.cpp` via FFI (pacotes como `whisper_flutter_new`; confira manutenção) | Offline, privado | Modelo de 40 a 500+ MB, consome bateria e CPU |

Use 16 kHz mono: é a taxa que o Whisper espera, e reduz o tamanho do upload.

### 6.3 Síntese de voz com flutter_tts

```dart
import 'package:flutter_tts/flutter_tts.dart';

class VozService {
  final _tts = FlutterTts();

  Future<void> configurar() async {
    await _tts.setLanguage('pt-BR');
    await _tts.setSpeechRate(0.5);
    await _tts.setPitch(1.0);
    await _tts.awaitSpeakCompletion(true); // permite await em speak
  }

  Future<void> falar(String texto) => _tts.speak(texto);
  Future<void> parar() => _tts.stop();
}
```

| Necessidade | Escolha |
|---|---|
| Ditado simples, gratuito | `speech_to_text` |
| Privacidade total, offline | Whisper local (modelos tiny/base) |

---

## 7. Visão pela câmera

Use o pacote `camera` (confira no pub.dev) para obter um stream de frames e aplicar um modelo. A regra central: processe um frame por vez e descarte os que chegarem enquanto ocupado.

### 7.1 Reconhecimento facial

ML Kit Face Detection devolve posição, ângulos da cabeça, probabilidade de sorriso e olhos abertos. Ele detecta rostos; não identifica pessoas. Para identificação (reconhecimento facial de fato) é necessário um modelo de embeddings (ex.: MobileFaceNet em TFLite) e comparação por distância, o que implica dados biométricos sensíveis (seção 9).

```dart
final detector = FaceDetector(
  options: FaceDetectorOptions(enableClassification: true, performanceMode: FaceDetectorMode.fast),
);

final rostos = await detector.processImage(inputImage);
final sorrindo = rostos.any((f) => (f.smilingProbability ?? 0) > 0.7);
await detector.close(); // libere ao sair da tela
```

### 7.2 Detecção de objetos

Para classes personalizadas (ex.: EPIs em obra, peças de produção) treine um modelo próprio (YOLO, EfficientDet-Lite), exporte para TFLite e use `tflite_flutter` ou o `google_mlkit_object_detection` com modelo customizado.

### 7.3 Pipeline de frames sem travar a UI

```dart
Future<void> _aoReceberFrame(CameraImage frame) async {
  if (_ocupado) return; // descarta frames enquanto processa
  _ocupado = true;
  try {
    final plano = frame.planes.first;
    final entrada = InputImage.fromBytes(
      bytes: plano.bytes,
      metadata: InputImageMetadata(
        size: Size(frame.width.toDouble(), frame.height.toDouble()),
        rotation: InputImageRotationValue.fromRawValue(_camera.description.sensorOrientation)!,
        format: InputImageFormatValue.fromRawValue(frame.format.raw as int)!,
        bytesPerRow: plano.bytesPerRow,
      ),
    );
    final rostos = await _detector.detectar(entrada);
    if (mounted) setState(() => _rostos = rostos.length);
  } finally {
    _ocupado = false;
  }
}

// Ao iniciar: _camera.startImageStream(_aoReceberFrame); no dispose: stopImageStream().
```

---

## 8. IA offline e on-device

Rodar offline exige empacotar ou baixar o modelo e gerenciar seu ciclo de vida.

| Estratégia | Quando | Observação |
|---|---|---|
| Modelo nos assets | Modelos pequenos (< 20 MB) | Aumenta o tamanho de instalação |
| Download no primeiro uso | Modelos médios/grandes | Mostrar progresso, validar hash, retomar download |
| Play Asset Delivery / On-Demand Resources | Modelos grandes | Entrega gerenciada pela loja |
| Firebase ML Custom Models | Atualizar modelo sem nova versão | Requer Firebase |

Gerenciador de modelo com download, verificação de integridade e cache em disco:

```dart
Future<File> garantirModelo(Dio dio, String url, String sha256Esperado, String nome) async {
  final dir = await getApplicationSupportDirectory();
  final destino = File(p.join(dir.path, 'modelos', nome));
  await destino.parent.create(recursive: true);
  Future<String> hash(File f) async => (await sha256.bind(f.openRead()).first).toString();

  if (await destino.exists() && await hash(destino) == sha256Esperado) return destino;

  final temp = File('${destino.path}.parcial');
  await dio.download(url, temp.path, onReceiveProgress: (r, t) => debugPrint('${r / t}'));
  if (await hash(temp) != sha256Esperado) {
    await temp.delete();
    throw const FileSystemException('Modelo corrompido: hash não confere');
  }
  return temp.rename(destino.path);
}
```

LLMs on-device (SLMs, como Gemma e Phi quantizados) já são viáveis em aparelhos topo de linha, com pacotes como `flutter_gemma` ou integração com MediaPipe LLM Inference (confira disponibilidade e suporte no pub.dev). Realidade atual: modelos de 1 a 3 bilhões de parâmetros quantizados em 4 bits ocupam cerca de 1 a 2 GB, respondem na casa de poucos a dezenas de tokens por segundo e esquentam o aparelho. Sirvam bem para resumo curto, reescrita e classificação; não para raciocínio complexo.

Estratégia de fallback entre nuvem e local:

```dart
Stream<String> responder(String pergunta) async* {
  if (await temRede()) {
    try {
      yield* nuvem.responder(pergunta).timeout(const Duration(seconds: 8));
      return;
    } catch (_) {
      // timeout, rede ou servidor: cai para o modelo local
    }
  }
  yield* local.responder(pergunta);
}
```

Observação: o `timeout` acima vale para o intervalo entre eventos do stream; se a nuvem já tiver emitido texto parcial antes do erro, a resposta local será anexada. Em produção, descarte o parcial ou sinalize ao usuário.

---

## 9. Privacidade e LGPD

Dados enviados a um provedor de IA são, em geral, dados pessoais tratados por um operador. Pontos práticos (não substituem orientação jurídica):

| Tema | Prática recomendada |
|---|---|
| Base legal | Definir finalidade e base legal (consentimento, execução de contrato) antes de enviar dados |
| Consentimento | Pedir de forma clara e específica antes de enviar texto, voz ou imagem a terceiros; permitir revogar |
| Minimização | Enviar só o necessário; remover nomes, CPF, e-mail antes de enviar (anonimização) |
| Dados sensíveis | Biometria (rosto, voz), saúde e similares exigem base mais restrita; prefira processar no dispositivo |
| Retenção | Não guardar áudio e imagem após o processamento; configurar zero retention no provedor quando disponível |
| Treinamento | Verificar se o provedor usa dados para treinar modelos; optar por não usar |
| Transferência internacional | Servidores no exterior implicam cláusulas contratuais e transparência |
| Direitos do titular | Permitir apagar histórico de conversas e exportar dados |
| Transparência | Informar que o conteúdo é gerado por IA e que pode conter erros |
| Registro | Logs sem conteúdo pessoal; guardar apenas metadados de uso (tokens, latência) |

Segurança adicional:

- Autentique toda chamada ao proxy e aplique cotas por usuário.
- Proteja contra prompt injection: conteúdo vindo de documentos, páginas ou e-mails pode conter instruções maliciosas; não dê ao modelo ações destrutivas sem confirmação do usuário.
- Nunca execute código ou comandos devolvidos pelo modelo sem validação.
- Declare o uso de dados nas lojas (Data Safety no Google Play, Privacy Nutrition Labels na App Store).

---

## 10. Custo e latência

LLMs em nuvem cobram por tokens de entrada e saída. Uma conversa longa reenvia o histórico a cada turno, então o custo cresce de forma quadrática se nada for feito.

| Alavanca | Efeito | Como |
|---|---|---|
| Escolher modelo menor | Reduz custo e latência | Modelos "flash/mini/haiku" para tarefas simples |
| Limitar histórico | Reduz tokens de entrada | Janela deslizante ou resumo das mensagens antigas |
| Limitar saída | Reduz custo e tempo | `max_tokens` no proxy |
| Cache de prompt | Reduz custo do prefixo fixo | Recurso de cache de prompt do provedor |
| Cache de respostas | Evita chamadas repetidas | Chave por hash do prompt normalizado (perguntas frequentes) |
| Streaming | Latência percebida menor | SSE, mostrar tokens ao chegar |
| Processar local o que for possível | Custo zero por uso | OCR, classificação, fala |
| Cotas por usuário | Controle de gasto | Rate limit e orçamento no proxy |
| Batch para tarefas offline | Custo menor | APIs em lote para processamento não interativo |

Latência na interface:

- Mostre algo em menos de 100 ms (balão, esqueleto ou indicador).
- Faça debounce em busca semântica e sugestões (300 a 500 ms).

---

## 11. Projetos práticos

### 11.1 Assistente virtual

Objetivo: assistente por voz e texto, com streaming, histórico e ferramentas simples (consultar agenda, criar lembrete).

Arquitetura:

```text
Microfone -> STT (local/Whisper) -> ChatController -> Proxy LLM (SSE)
                                         |                  |
                                         |            "tool call" (JSON)
                                         v                  v
                                   Interface         Executor de ferramentas
                                         |
                                       TTS (por sentença)
```

Contrato de ferramentas: o backend instrui o modelo a responder com um JSON de chamada de ferramenta; o app valida contra uma lista permitida e confirma ações sensíveis com o usuário.

### 11.2 Tradutor realtime

Objetivo: o usuário fala em um idioma, o app mostra e fala a tradução em outro, com baixa latência.

Fluxo: STT com resultados parciais, tradução incremental por sentença (ML Kit offline ou LLM), TTS da tradução.

Pontos de atenção:

- Cuidado com o "eco": o TTS toca pelo alto-falante e o microfone capta de volta. Pare de ouvir enquanto fala (ou use fones) e retome ao terminar.
- ML Kit é rápido e offline, mas menos fluente que um LLM; ofereça "melhorar tradução" via nuvem sob demanda.
- Modo conversa: dois botões (um por idioma) evitam detectar automaticamente quem está falando.
- Idiomas: STT usa locale (`pt_BR`, `en_US`), ML Kit usa códigos BCP-47 simples (`pt`, `en`); faça um mapa entre eles.

### 11.3 OCR de documentos

Objetivo: fotografar um documento (nota fiscal, comprovante), extrair campos e preencher um formulário.

Etapas: captura com guia de enquadramento, pré-processamento, OCR, extração de campos por regex e validação, confirmação do usuário.

```dart
class ExtratorNota {
  static final _cnpj = RegExp(r'\b\d{2}\.?\d{3}\.?\d{3}/?\d{4}-?\d{2}\b');
  static final _total = RegExp(
    r'(?:total|valor\s*a\s*pagar)\D{0,15}(\d{1,3}(?:\.\d{3})*,\d{2})',
    caseSensitive: false,
  );

  ({String? cnpj, double? total}) extrair(String textoOcr) {
    final cnpj = _cnpj.firstMatch(textoOcr)?.group(0);
    final t = _total.firstMatch(textoOcr)?.group(1);
    return (
      cnpj: cnpj != null && validarCnpj(cnpj) ? cnpj : null,
      total: t == null ? null : double.tryParse(t.replaceAll('.', '').replaceAll(',', '.')),
    );
  }
}

/// Valida o CNPJ pelos dígitos verificadores, reduzindo erros do OCR.
  final n = entrada.replaceAll(RegExp(r'\D'), '');
  if (n.length != 14 || RegExp(r'^(\d)\1+$').hasMatch(n)) return false;
  if (n.length != 14 || RegExp(r'^(d)\1+$').hasMatch(n)) return false;
  int dv(List<int> pesos) {
    final s = [for (var i = 0; i < pesos.length; i++) int.parse(n[i]) * pesos[i]].reduce((a, b) => a + b);
    return s % 11 < 2 ? 0 : 11 - s % 11;
  }
  return dv([5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) == int.parse(n[12]) &&
      dv([6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) == int.parse(n[13]);
}
```

Tela de revisão: mostre a imagem com os campos extraídos editáveis. O usuário sempre confirma; OCR erra.

Alternativa para documentos complexos: enviar a imagem (com consentimento) a um modelo multimodal via proxy pedindo JSON estruturado, e usar o OCR local como pré-validação ou fallback. Para escanear com recorte automático de bordas, use `cunning_document_scanner` ou `google_mlkit_document_scanner` (confira no pub.dev).

### 11.4 IA offline

Objetivo: app de campo (sem sinal) que classifica fotos de pragas/peças e responde perguntas frequentes sem internet.

Componentes:

1. Modelo TFLite de classificação, baixado no primeiro uso (seção 8), com hash validado.
2. Base de conhecimento local (SQLite com FTS5 ou embeddings pequenos) para perguntas frequentes.
3. Fila de resultados para sincronizar quando houver rede (padrão offline-first).
4. Atualização do modelo em segundo plano por Wi-Fi.

O vetor da consulta vem de um modelo de embeddings pequeno (TFLite/ONNX, por exemplo variantes do MiniLM) executado no dispositivo.

Critérios de qualidade: exiba a confiança e um limiar mínimo ("não tenho certeza"), colete correções do usuário para retreinar, e teste o modelo com fotos reais de campo (iluminação ruim, desfoque), não só com o conjunto de validação.

---

## 12. Erros comuns

| Erro | Consequência | Correção |
|---|---|---|
| Chave do LLM no app | Vazamento e custo ilimitado | Backend proxy com autenticação e cotas |
| Inferência na thread da UI | Jank, ANR | `Isolate`, `compute`, reduzir resolução |
| Processar todos os frames da câmera | Fila crescente, travamento | Flag `_ocupado`, descartar frames |
| Não liberar interpreter/sessão | Vazamento de memória nativa | `close()`/`release()` no `dispose` |
| Confiar cegamente na saída do LLM | Dados inválidos, injeção | Validar esquema, sanitizar, confirmar ações |
| Sem timeout nem cancelamento | Spinner infinito | `timeout`, botão parar, cancelar subscription |
| Reenviar histórico inteiro | Custo e latência crescentes | Janela de contexto, resumo |
| OCR sem validação | Dados errados no cadastro | Regex, dígito verificador, tela de revisão |
| Enviar áudio/imagem sem consentimento | Violação da LGPD | Consentimento explícito e política clara |

---

## 13. Checklist

Arquitetura e segurança:

- [ ] Nenhuma chave de provedor de IA no app; todas as chamadas passam por proxy autenticado.
- [ ] Rate limit, cotas por usuário e limite de tamanho de prompt no backend.
- [ ] Saída do modelo validada (JSON/esquema) e ações sensíveis confirmadas pelo usuário.
- [ ] Proxy normaliza o formato de streaming para um contrato único.

Experiência e on-device:

- [ ] Modelos quantizados; download sob demanda com hash validado.
- [ ] Inferência em `Isolate`; recursos nativos liberados no `dispose`.
- [ ] Frames da câmera descartados enquanto ocupado; testado em aparelho real, build `profile`.
- [ ] Permissões (câmera, microfone) e textos de uso configurados no Android e iOS.

Privacidade e custo:

- [ ] Consentimento, minimização e anonimização antes de enviar dados a terceiros.
- [ ] Áudio e imagens apagados após o processamento; retenção zero no provedor quando possível.
- [ ] Biometria tratada como dado sensível, preferencialmente processada no dispositivo.
- [ ] Janela de contexto, cache de respostas e métricas de TTFT, tokens e custo por usuário.
- [ ] Declarações de dados nas lojas atualizadas.
