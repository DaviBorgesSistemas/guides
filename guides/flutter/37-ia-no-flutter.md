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
  - [Mini-projeto: Chat com streaming](#mini-projeto-chat-com-streaming)
- [3. TensorFlow Lite](#3-tensorflow-lite)
  - [Mini-projeto: Classificador de fotos](#mini-projeto-classificador-de-fotos)
- [4. ONNX Runtime](#4-onnx-runtime)
  - [Mini-projeto: Classificador de espécies com ONNX](#mini-projeto-classificador-de-espécies-com-onnx)
- [5. ML Kit e OCR](#5-ml-kit-e-ocr)
  - [Mini-projeto: Leitor de texto com OCR e idioma](#mini-projeto-leitor-de-texto-com-ocr-e-idioma)
- [6. Voz: STT e TTS](#6-voz-stt-e-tts)
  - [6.1 Reconhecimento de fala com speech_to_text](#61-reconhecimento-de-fala-com-speech_to_text)
  - [6.2 Whisper](#62-whisper)
  - [6.3 Síntese de voz com flutter_tts](#63-síntese-de-voz-com-flutter_tts)
  - [Mini-projeto: Ditado e leitura em voz alta](#mini-projeto-ditado-e-leitura-em-voz-alta)
- [7. Visão pela câmera](#7-visão-pela-câmera)
  - [7.1 Reconhecimento facial](#71-reconhecimento-facial)
  - [7.2 Detecção de objetos](#72-detecção-de-objetos)
  - [7.3 Pipeline de frames sem travar a UI](#73-pipeline-de-frames-sem-travar-a-ui)
  - [Mini-projeto: Contador de rostos ao vivo](#mini-projeto-contador-de-rostos-ao-vivo)
- [8. IA offline e on-device](#8-ia-offline-e-on-device)
  - [Mini-projeto: Download seguro de modelo com progresso](#mini-projeto-download-seguro-de-modelo-com-progresso)
- [9. Privacidade e LGPD](#9-privacidade-e-lgpd)
- [10. Custo e latência](#10-custo-e-latência)
  - [Mini-projeto: Cache e orçamento no proxy](#mini-projeto-cache-e-orçamento-no-proxy)
- [11. Projetos práticos](#11-projetos-práticos)
  - [11.1 Assistente virtual](#111-assistente-virtual)
  - [11.2 Tradutor realtime](#112-tradutor-realtime)
  - [11.3 OCR de documentos](#113-ocr-de-documentos)
  - [11.4 IA offline](#114-ia-offline)
- [12. Assistente com proxy seguro, streaming, cache e limite de custo](#12-assistente-com-proxy-seguro-streaming-cache-e-limite-de-custo)
- [13. Erros comuns](#13-erros-comuns)
- [14. Checklist](#14-checklist)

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

### Mini-projeto: Chat com streaming

Objetivo: ver o ciclo completo app -> proxy -> fragmentos na tela, sem chave de provedor e sem conta em nenhum serviço. O proxy abaixo simula o modelo (palavra a palavra); trocar pelo provedor real é o que a seção 2.2 mostra.

Proxy (`mkdir proxy && cd proxy && npm init -y && npm i express`, salve como `server.mjs`):

```javascript
import express from "express";

const app = express();
app.use(express.json({ limit: "64kb" }));

app.post("/v1/chat", async (req, res) => {
  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
  const ultima = req.body.mensagens?.at(-1)?.content ?? "";
  const palavras = `Você disse: "${ultima}". Esta é uma resposta simulada, enviada palavra por palavra.`.split(" ");

  let aberto = true;
  res.on("close", () => (aberto = false)); // app cancelou ou desconectou
  for (const p of palavras) {
    if (!aberto) return;
    res.write(`data: ${JSON.stringify({ texto: p + " " })}\n\n`);
    await new Promise((r) => setTimeout(r, 120));
  }
  res.write("data: [DONE]\n\n");
  res.end();
});

app.listen(8080, () => console.log("proxy em :8080"));
```

App (`flutter create chat_stream`, `flutter pub add http`, substitua `lib/main.dart`):

```dart
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

// Emulador Android: 10.0.2.2. Aparelho físico: IP da máquina. URL não é segredo.
const apiUrl = String.fromEnvironment('API_URL', defaultValue: 'http://10.0.2.2:8080');

void main() => runApp(const MaterialApp(home: ChatMinimo()));

class ChatMinimo extends StatefulWidget {
  const ChatMinimo({super.key});
  @override
  State<ChatMinimo> createState() => _ChatMinimoState();
}

class _ChatMinimoState extends State<ChatMinimo> {
  final _campo = TextEditingController();
  String _resposta = '';
  bool _gerando = false;
  http.Client? _cliente;

  Future<void> _enviar() async {
    final pergunta = _campo.text.trim();
    if (pergunta.isEmpty || _gerando) return;
    setState(() { _resposta = ''; _gerando = true; });

    _cliente = http.Client();
    try {
      final req = http.Request('POST', Uri.parse('$apiUrl/v1/chat'))
        ..headers['Content-Type'] = 'application/json'
        ..body = jsonEncode({'mensagens': [{'role': 'user', 'content': pergunta}]});
      final resp = await _cliente!.send(req).timeout(const Duration(seconds: 15));
      final linhas = resp.stream.transform(utf8.decoder).transform(const LineSplitter());
      await for (final l in linhas) {
        if (!l.startsWith('data:')) continue;
        final d = l.substring(5).trim();
        if (d == '[DONE]') break;
        setState(() => _resposta += (jsonDecode(d) as Map)['texto'] as String);
      }
    } catch (e) {
      if (mounted) setState(() => _resposta += '\n[interrompido]');
    } finally {
      _cliente?.close();
      if (mounted) setState(() => _gerando = false);
    }
  }

  @override
  void dispose() { _cliente?.close(); _campo.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Chat com streaming')),
        body: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(children: [
            TextField(controller: _campo, decoration: const InputDecoration(labelText: 'Pergunta')),
            const SizedBox(height: 8),
            FilledButton(
              onPressed: _gerando ? () => _cliente?.close() : _enviar,
              child: Text(_gerando ? 'Parar' : 'Enviar'),
            ),
            const SizedBox(height: 16),
            Expanded(child: SingleChildScrollView(child: SelectableText(_resposta))),
          ]),
        ),
      );
}
```

Como rodar: `node server.mjs` em um terminal; `flutter run` em outro (aparelho físico: `--dart-define=API_URL=http://192.168.0.10:8080`). Android exige `android:usesCleartextTraffic="true"` no manifesto só em desenvolvimento, pois o proxy local é HTTP.

O que observar: o texto aparece palavra a palavra; "Parar" fecha a conexão e o proxy para de gerar (`close` no log se você adicionar um `console.log`); derrube o proxy no meio e veja `[interrompido]`. Esse é o contrato `data: {"texto": ...}` que o restante do capítulo reaproveita.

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

### Mini-projeto: Classificador de fotos

Objetivo: escolher uma foto da galeria e mostrar as 3 classes mais prováveis, com o tempo de inferência, usando MobileNet V2 quantizado no dispositivo.

Preparação: `flutter pub add tflite_flutter image image_picker`; baixe um MobileNet V2 `.tflite` com saída de 1001 classes (TensorFlow Hub / Kaggle Models) e o arquivo de rótulos correspondente; salve em `assets/models/mobilenet_v2.tflite` e `assets/models/labels.txt` e declare os assets no `pubspec.yaml` (seção 3). Substitua `lib/main.dart`:

```dart
import 'dart:io';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:image/image.dart' as img;
import 'package:image_picker/image_picker.dart';
import 'package:tflite_flutter/tflite_flutter.dart';

void main() => runApp(const MaterialApp(home: Classificador()));

class Classificador extends StatefulWidget {
  const Classificador({super.key});
  @override
  State<Classificador> createState() => _ClassificadorState();
}

class _ClassificadorState extends State<Classificador> {
  Interpreter? _modelo;
  List<String> _rotulos = [];
  File? _foto;
  List<(String, double)> _top = [];
  int _ms = 0;

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    final m = await Interpreter.fromAsset('assets/models/mobilenet_v2.tflite');
    final r = (await rootBundle.loadString('assets/models/labels.txt')).trim().split('\n');
    setState(() { _modelo = m; _rotulos = r; });
  }

  Future<void> _escolher() async {
    final x = await ImagePicker().pickImage(source: ImageSource.gallery);
    if (x == null || _modelo == null) return;
    final sw = Stopwatch()..start();
    final bytes = await File(x.path).readAsBytes();
    final redim = img.copyResize(img.decodeImage(bytes)!, width: 224, height: 224);
    final entrada = Float32List(224 * 224 * 3);
    var i = 0;
    for (final p in redim) {
      entrada[i++] = (p.r - 127.5) / 127.5;
      entrada[i++] = (p.g - 127.5) / 127.5;
      entrada[i++] = (p.b - 127.5) / 127.5;
    }
    final saida = List.filled(_rotulos.length, 0.0).reshape([1, _rotulos.length]);
    _modelo!.run(entrada.reshape([1, 224, 224, 3]), saida);
    final probs = (saida[0] as List).cast<double>();
    final idx = List.generate(probs.length, (k) => k)..sort((a, b) => probs[b].compareTo(probs[a]));
    setState(() {
      _foto = File(x.path);
      _top = [for (final k in idx.take(3)) (_rotulos[k], probs[k])];
      _ms = sw.elapsedMilliseconds;
    });
  }

  @override
  void dispose() { _modelo?.close(); super.dispose(); }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Classificador TFLite')),
        floatingActionButton: FloatingActionButton(
          onPressed: _modelo == null ? null : _escolher,
          child: const Icon(Icons.photo),
        ),
        body: ListView(padding: const EdgeInsets.all(16), children: [
          if (_foto != null) Image.file(_foto!, height: 240),
          for (final (nome, p) in _top)
            ListTile(title: Text(nome), trailing: Text('${(p * 100).toStringAsFixed(1)}%')),
          if (_ms > 0) Text('Inferência + pré-processamento: $_ms ms'),
        ]),
      );
}
```

Como rodar: `flutter run` em aparelho real (de preferência `--profile`). Escolha fotos de animais e objetos comuns.

O que observar: o tempo em ms (a primeira inferência é mais lenta); se o rótulo estiver deslocado em uma posição, o seu `labels.txt` tem 1000 linhas e o modelo 1001 (a classe 0 é "background"). Note também que a decodificação e o loop de pixels rodam na thread da UI: com fotos grandes a tela engasga. Mover para `Isolate` é o exercício natural.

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

### Mini-projeto: Classificador de espécies com ONNX

Objetivo: treinar um modelo clássico em Python, convertê-lo para ONNX e executá-lo no Flutter, para ver o caminho completo "treino -> `.onnx` -> app" sem depender de modelo de terceiros.

Passo 1, gerar o modelo (`pip install scikit-learn skl2onnx`):

```python
# gerar_modelo.py
from sklearn.datasets import load_iris
from sklearn.linear_model import LogisticRegression
from skl2onnx import to_onnx
import numpy as np

X, y = load_iris(return_X_y=True)
clf = LogisticRegression(max_iter=500).fit(X, y)
onx = to_onnx(clf, X[:1].astype(np.float32), options={id(clf): {"zipmap": False}})
open("iris.onnx", "wb").write(onx.SerializeToString())
```

Passo 2: `flutter pub add onnxruntime`, copie `iris.onnx` para `assets/iris.onnx`, declare em `assets:` e substitua `lib/main.dart`:

```dart
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:onnxruntime/onnxruntime.dart';

void main() => runApp(const MaterialApp(home: IrisPage()));

class IrisPage extends StatefulWidget {
  const IrisPage({super.key});
  @override
  State<IrisPage> createState() => _IrisPageState();
}

class _IrisPageState extends State<IrisPage> {
  static const especies = ['setosa', 'versicolor', 'virginica'];
  final _medidas = [5.1, 3.5, 1.4, 0.2]; // sépala c/l, pétala c/l (cm)
  String _resultado = '';

  Future<void> _prever() async {
    OrtEnv.instance.init();
    final bytes = (await rootBundle.load('assets/iris.onnx')).buffer.asUint8List();
    final sessao = OrtSession.fromBuffer(bytes, OrtSessionOptions());
    final tensor = OrtValueTensor.createTensorWithDataList(Float32List.fromList(_medidas), [1, 4]);
    final opts = OrtRunOptions();
    final saidas = sessao.run(opts, {sessao.inputNames.first: tensor});

    final rotulo = ((saidas[0]!.value as List).first as num).toInt();
    final probs = ((saidas[1]!.value as List).first as List).cast<double>();
    setState(() => _resultado =
        '${especies[rotulo]} (${(probs[rotulo] * 100).toStringAsFixed(1)}%)');

    tensor.release();
    opts.release();
    for (final s in saidas) { s?.release(); }
    sessao.release();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('ONNX: Iris')),
        body: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(children: [
            for (var i = 0; i < 4; i++)
              Slider(
                value: _medidas[i], min: 0, max: 8, divisions: 80,
                label: _medidas[i].toStringAsFixed(1),
                onChanged: (v) => setState(() => _medidas[i] = v),
              ),
            FilledButton(onPressed: _prever, child: const Text('Classificar')),
            const SizedBox(height: 16),
            Text(_resultado, style: Theme.of(context).textTheme.headlineSmall),
          ]),
        ),
      );
}
```

Como rodar: `python gerar_modelo.py`, copie o arquivo e `flutter run` (Android/iOS).

O que observar: com as medidas iniciais o resultado é `setosa`; aumente os comprimentos de pétala para ver a troca de classe. Imprima `sessao.inputNames` e `sessao.outputNames` para entender o contrato do modelo (aqui, a saída 0 é o rótulo e a 1 são as probabilidades). Recriar a sessão a cada toque é didático, mas desperdiça tempo: em app real, abra a sessão uma vez e libere no `dispose`.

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

### Mini-projeto: Leitor de texto com OCR e idioma

Objetivo: fotografar um texto impresso (placa, rótulo, página), extrair o texto com ML Kit e identificar o idioma, tudo offline.

Preparação: `flutter pub add google_mlkit_text_recognition google_mlkit_language_id image_picker`; permissões de câmera conforme descrito acima. Substitua `lib/main.dart`:

```dart
import 'package:flutter/material.dart';
import 'package:google_mlkit_language_id/google_mlkit_language_id.dart';
import 'package:google_mlkit_text_recognition/google_mlkit_text_recognition.dart';
import 'package:image_picker/image_picker.dart';

void main() => runApp(const MaterialApp(home: LeitorOcr()));

class LeitorOcr extends StatefulWidget {
  const LeitorOcr({super.key});
  @override
  State<LeitorOcr> createState() => _LeitorOcrState();
}

class _LeitorOcrState extends State<LeitorOcr> {
  final _ocr = TextRecognizer(script: TextRecognitionScript.latin);
  final _idioma = LanguageIdentifier(confidenceThreshold: 0.5);
  String _texto = 'Tire uma foto.';
  String _lingua = '';
  bool _lendo = false;

  Future<void> _ler(ImageSource fonte) async {
    final foto = await ImagePicker().pickImage(source: fonte, imageQuality: 85);
    if (foto == null) return;
    setState(() => _lendo = true);
    try {
      final r = await _ocr.processImage(InputImage.fromFilePath(foto.path));
      final lingua = r.text.trim().isEmpty ? 'und' : await _idioma.identifyLanguage(r.text);
      setState(() {
        _texto = r.text.trim().isEmpty ? '(nenhum texto encontrado)' : r.text;
        _lingua = lingua == 'und' ? 'indeterminado' : lingua;
      });
    } finally {
      setState(() => _lendo = false);
    }
  }

  @override
  void dispose() { _ocr.close(); _idioma.close(); super.dispose(); }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('OCR + idioma')),
        body: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(children: [
              FilledButton.icon(
                onPressed: _lendo ? null : () => _ler(ImageSource.camera),
                icon: const Icon(Icons.camera_alt), label: const Text('Câmera')),
              const SizedBox(width: 8),
              OutlinedButton(
                onPressed: _lendo ? null : () => _ler(ImageSource.gallery),
                child: const Text('Galeria')),
            ]),
            if (_lendo) const LinearProgressIndicator(),
            if (_lingua.isNotEmpty) Chip(label: Text('Idioma: $_lingua')),
            Expanded(child: SingleChildScrollView(child: SelectableText(_texto))),
          ]),
        ),
      );
}
```

Como rodar: `flutter run` em Android ou iOS (não funciona em web/desktop). Teste com texto em português, em inglês e com uma foto sem texto.

O que observar: o código do idioma (`pt`, `en`), o efeito de fotos tortas, borradas ou com pouca luz na qualidade do texto, e que tudo funciona em modo avião (exceto, no Android, a primeira execução se o modelo ainda precisar ser baixado). Este é o ponto de partida do projeto 11.3.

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

### Mini-projeto: Ditado e leitura em voz alta

Objetivo: segurar um botão para ditar em português, ver o texto parcial surgir e ouvir o app ler o resultado final.

Preparação: `flutter pub add speech_to_text flutter_tts`. Android: `RECORD_AUDIO` e, para Android 11+, `<queries>` com `android.speech.RecognitionService` no manifesto. iOS: `NSSpeechRecognitionUsageDescription` e `NSMicrophoneUsageDescription`. Substitua `lib/main.dart`:

```dart
import 'package:flutter/material.dart';
import 'package:flutter_tts/flutter_tts.dart';
import 'package:speech_to_text/speech_to_text.dart';

void main() => runApp(const MaterialApp(home: DitadoPage()));

class DitadoPage extends StatefulWidget {
  const DitadoPage({super.key});
  @override
  State<DitadoPage> createState() => _DitadoPageState();
}

class _DitadoPageState extends State<DitadoPage> {
  final _stt = SpeechToText();
  final _tts = FlutterTts();
  bool _disponivel = false;
  bool _ouvindo = false;
  String _texto = 'Segure o botão e fale.';

  @override
  void initState() {
    super.initState();
    _iniciar();
  }

  Future<void> _iniciar() async {
    _disponivel = await _stt.initialize(onStatus: (s) {
      if (s == 'done' || s == 'notListening') _fimDaEscuta();
    });
    await _tts.setLanguage('pt-BR');
    await _tts.awaitSpeakCompletion(true);
    setState(() {});
  }

  Future<void> _ouvir() async {
    await _tts.stop(); // evita eco: não ouvir enquanto fala
    setState(() { _ouvindo = true; _texto = ''; });
    await _stt.listen(
      localeId: 'pt_BR',
      listenOptions: SpeechListenOptions(partialResults: true),
      onResult: (r) => setState(() => _texto = r.recognizedWords),
    );
  }

  Future<void> _fimDaEscuta() async {
    if (!_ouvindo) return;
    setState(() => _ouvindo = false);
    if (_texto.trim().isNotEmpty) await _tts.speak('Você disse: $_texto');
  }

  @override
  void dispose() { _stt.cancel(); _tts.stop(); super.dispose(); }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('STT + TTS')),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(mainAxisSize: MainAxisSize.min, children: [
              Text(_texto, style: Theme.of(context).textTheme.headlineSmall, textAlign: TextAlign.center),
              const SizedBox(height: 32),
              GestureDetector(
                onLongPressStart: _disponivel ? (_) => _ouvir() : null,
                onLongPressEnd: (_) async { await _stt.stop(); },
                child: CircleAvatar(
                  radius: 40,
                  backgroundColor: _ouvindo ? Colors.red : Colors.indigo,
                  child: const Icon(Icons.mic, color: Colors.white, size: 36),
                ),
              ),
              if (!_disponivel) const Text('Reconhecimento de fala indisponível.'),
            ]),
          ),
        ),
      );
}
```

Como rodar: `flutter run` em aparelho real (emuladores costumam não ter reconhecedor de voz). Aceite a permissão do microfone.

O que observar: os resultados parciais mudando durante a fala; o `stop()` antes de ouvir, que evita o eco do TTS sendo captado pelo microfone; o comportamento sem internet (depende do reconhecedor do sistema). Experimente trocar `pt_BR` por `en_US` e ver a queda de acerto.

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

### Mini-projeto: Contador de rostos ao vivo

Objetivo: mostrar a câmera e contar rostos em tempo real, descartando frames enquanto o detector está ocupado (a regra central da seção).

Preparação: `flutter pub add camera google_mlkit_face_detection`; permissão de câmera nas duas plataformas; Android `minSdkVersion 21` ou superior. Substitua `lib/main.dart`:

```dart
import 'dart:io';
import 'package:camera/camera.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:google_mlkit_face_detection/google_mlkit_face_detection.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final cameras = await availableCameras();
  runApp(MaterialApp(home: ContadorRostos(cameras.firstWhere(
      (c) => c.lensDirection == CameraLensDirection.front, orElse: () => cameras.first))));
}

class ContadorRostos extends StatefulWidget {
  const ContadorRostos(this.descricao, {super.key});
  final CameraDescription descricao;
  @override
  State<ContadorRostos> createState() => _ContadorRostosState();
}

class _ContadorRostosState extends State<ContadorRostos> {
  late final CameraController _camera;
  final _detector = FaceDetector(options: FaceDetectorOptions(performanceMode: FaceDetectorMode.fast));
  bool _pronto = false;
  bool _ocupado = false;
  int _rostos = 0;
  int _ms = 0;

  @override
  void initState() {
    super.initState();
    _camera = CameraController(
      widget.descricao, ResolutionPreset.medium, enableAudio: false,
      imageFormatGroup: Platform.isAndroid ? ImageFormatGroup.nv21 : ImageFormatGroup.bgra8888,
    );
    _camera.initialize().then((_) {
      if (!mounted) return;
      _camera.startImageStream(_frame);
      setState(() => _pronto = true);
    });
  }

  Future<void> _frame(CameraImage f) async {
    if (_ocupado) return; // descarta frames enquanto processa
    _ocupado = true;
    final sw = Stopwatch()..start();
    try {
      final rotacao = InputImageRotationValue.fromRawValue(widget.descricao.sensorOrientation);
      final formato = InputImageFormatValue.fromRawValue(f.format.raw as int);
      if (rotacao == null || formato == null || f.planes.length != 1) return;
      final rostos = await _detector.processImage(InputImage.fromBytes(
        bytes: f.planes.first.bytes,
        metadata: InputImageMetadata(
          size: Size(f.width.toDouble(), f.height.toDouble()),
          rotation: rotacao, format: formato, bytesPerRow: f.planes.first.bytesPerRow),
      ));
      if (mounted) setState(() { _rostos = rostos.length; _ms = sw.elapsedMilliseconds; });
    } finally {
      _ocupado = false;
    }
  }

  @override
  void dispose() {
    if (_camera.value.isStreamingImages) _camera.stopImageStream();
    _camera.dispose();
    _detector.close();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: Text('Rostos: $_rostos ($_ms ms)')),
        body: _pronto ? CameraPreview(_camera) : const Center(child: CircularProgressIndicator()),
      );
}
```

Como rodar: aparelho real, `flutter run --profile`. O código usa o formato NV21 (Android) e BGRA8888 (iOS), os que o ML Kit aceita direto; o `f.planes.length != 1` descarta formatos multiplano inesperados.

O que observar: o contador acompanha até várias pessoas no enquadramento; o tempo por frame (dezenas de ms em aparelhos médios) e como ele sobe com `ResolutionPreset.high`. Remova o `if (_ocupado) return` e veja o atraso crescer e o app travar: é a demonstração prática da regra.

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

### Mini-projeto: Download seguro de modelo com progresso

Objetivo: baixar um modelo no primeiro uso, mostrar o progresso, validar o SHA-256 e reaproveitar o arquivo nas próximas execuções (o gerenciador da seção 8 numa tela completa).

Preparação: `flutter pub add dio crypto path path_provider`. Hospede qualquer arquivo de teste (um `.tflite` pequeno) e calcule o hash com `sha256sum modelo.tflite` (Linux/macOS) ou `Get-FileHash modelo.tflite` (PowerShell). Passe os dois valores na execução, sem editar o código. Substitua `lib/main.dart`:

```dart
import 'dart:io';
import 'package:crypto/crypto.dart';
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';

const modeloUrl = String.fromEnvironment('MODELO_URL');
const modeloSha = String.fromEnvironment('MODELO_SHA256');

void main() => runApp(const MaterialApp(home: ModeloPage()));

class ModeloPage extends StatefulWidget {
  const ModeloPage({super.key});
  @override
  State<ModeloPage> createState() => _ModeloPageState();
}

class _ModeloPageState extends State<ModeloPage> {
  final _dio = Dio();
  final _cancel = CancelToken();
  double? _progresso;
  String _status = 'Modelo não baixado.';

  Future<String> _hash(File f) async => (await sha256.bind(f.openRead()).first).toString();

  Future<void> _garantir() async {
    final dir = await getApplicationSupportDirectory();
    final destino = File(p.join(dir.path, 'modelos', 'modelo.tflite'));
    await destino.parent.create(recursive: true);
    try {
      if (await destino.exists() && await _hash(destino) == modeloSha) {
        setState(() => _status = 'Já disponível (cache): ${destino.path}');
        return;
      }
      final temp = File('${destino.path}.parcial');
      setState(() { _status = 'Baixando...'; _progresso = 0; });
      await _dio.download(modeloUrl, temp.path, cancelToken: _cancel,
          onReceiveProgress: (r, t) { if (t > 0) setState(() => _progresso = r / t); });
      if (await _hash(temp) != modeloSha) {
        await temp.delete();
        setState(() => _status = 'Hash não confere: arquivo descartado.');
        return;
      }
      await temp.rename(destino.path);
      setState(() => _status = 'Pronto: ${(await destino.length()) ~/ 1024} KB');
    } on DioException catch (e) {
      setState(() => _status = CancelToken.isCancel(e) ? 'Cancelado.' : 'Falha de rede.');
    } finally {
      setState(() => _progresso = null);
    }
  }

  @override
  void dispose() { _cancel.cancel(); super.dispose(); }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Download de modelo')),
        body: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(children: [
            FilledButton(onPressed: _progresso == null ? _garantir : null, child: const Text('Garantir modelo')),
            if (_progresso != null) LinearProgressIndicator(value: _progresso),
            const SizedBox(height: 16),
            Text(_status),
          ]),
        ),
      );
}
```

Como rodar: `flutter run --dart-define=MODELO_URL=https://exemplo.com/modelo.tflite --dart-define=MODELO_SHA256=<hash>`.

O que observar: na primeira execução a barra avança; na segunda, o app responde "Já disponível" sem rede. Passe um hash errado para ver o arquivo descartado, e corte o Wi-Fi no meio do download para ver o `.parcial` sem contaminar o cache. Não usa `--dart-define` para segredo: URL e hash são públicos.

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

### Mini-projeto: Cache e orçamento no proxy

Objetivo: reduzir custo no servidor com duas travas simples: cache de respostas repetidas e orçamento diário de tokens por usuário. Funciona como middleware do proxy da seção 2.2 e é testável só com `curl`.

```javascript
// custo.mjs  (npm i express)
import express from "express";
import { createHash } from "node:crypto";

const ORCAMENTO = 2000; // tokens por usuário por dia (estimativa)
const cache = new Map(); // hash -> { texto, expira }
const uso = new Map();   // "usuario:dia" -> tokens
const estimar = (s) => Math.ceil(s.length / 4); // ~4 caracteres por token

const app = express();
app.use(express.json({ limit: "16kb" }));

app.post("/v1/completar", async (req, res) => {
  const usuario = req.get("x-usuario") ?? "anon";
  const pergunta = String(req.body.pergunta ?? "").slice(0, 2000);
  const chave = `${usuario}:${new Date().toISOString().slice(0, 10)}`;
  const gasto = uso.get(chave) ?? 0;
  if (gasto >= ORCAMENTO) return res.status(429).json({ erro: "orçamento diário esgotado", gasto });

  const hash = createHash("sha256").update(pergunta.trim().toLowerCase()).digest("hex");
  const hit = cache.get(hash);
  if (hit && hit.expira > Date.now()) {
    return res.json({ texto: hit.texto, cache: true, gasto }); // custo zero
  }

  const inicio = Date.now();
  const texto = `Resposta simulada para: ${pergunta}`; // troque pela chamada ao provedor
  const custo = estimar(pergunta) + estimar(texto) + 400; // 400: simula saída longa
  uso.set(chave, gasto + custo);
  cache.set(hash, { texto, expira: Date.now() + 10 * 60_000 });
  res.json({ texto, cache: false, gasto: gasto + custo, ms: Date.now() - inicio });
});

app.listen(8081);
```

Como rodar: `node custo.mjs` e, em outro terminal:

```bash
for i in 1 2 3 4 5 6; do
  curl -s -X POST localhost:8081/v1/completar -H "x-usuario: ana" \
    -H "Content-Type: application/json" -d "{\"pergunta\":\"pergunta $i\"}"; echo
done
curl -s -X POST localhost:8081/v1/completar -H "x-usuario: ana" \
  -H "Content-Type: application/json" -d '{"pergunta":"Pergunta 1"}'
```

O que observar: o `gasto` crescendo a cada chamada nova até o `429`; a repetição de "Pergunta 1" (maiúscula normalizada) voltando com `cache: true` e sem consumir orçamento. Em produção, troque os `Map` por Redis (com TTL) e use a contagem real de tokens devolvida pelo provedor no lugar da estimativa. O projeto da seção 12 combina estas travas com streaming e autenticação.

---

## 11. Projetos práticos

> Os mini-projetos das seções 2 a 10 mostram cada conceito isolado; as seções 11.1 a 11.4 descrevem projetos maiores, que combinam esses blocos.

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
bool validarCnpj(String entrada) {
  final n = entrada.replaceAll(RegExp(r'\D'), '');
  if (n.length != 14 || RegExp(r'^(\d)\1+$').hasMatch(n)) return false;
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

## 12. Assistente com proxy seguro, streaming, cache e limite de custo

Objetivo: juntar o que as seções 2 e 10 mostraram em um projeto executável: app Flutter que conversa com um proxy autenticado, com streaming, cancelamento, cache de respostas repetidas e orçamento diário de tokens por usuário. Sem `LLM_URL` configurada, o proxy responde com texto simulado, então tudo roda sem conta em provedor.

Estrutura:

```text
assistente/
├── server/
│   ├── package.json        # {"type":"module","dependencies":{"express":"^4","express-rate-limit":"^7"}}
│   └── server.mjs
└── app/
    ├── pubspec.yaml        # dependência: http
    └── lib/
        ├── main.dart
        ├── ia_client.dart
        └── chat_controller.dart
```

`server/server.mjs`:

```javascript
import express from "express";
import rateLimit from "express-rate-limit";
import { createHash } from "node:crypto";

const { LLM_URL, LLM_API_KEY, LLM_MODEL = "modelo", ORCAMENTO_DIARIO = "4000",
        TOKENS_APP = "token-dev:ana,token-dev2:bia" } = process.env;
const usuarios = new Map(TOKENS_APP.split(",").map((p) => p.split(":"))); // token -> usuário
const cache = new Map(); // hash -> texto
const uso = new Map();   // "usuario:dia" -> tokens estimados
const estimar = (s) => Math.ceil(s.length / 4);
const SYSTEM = "Você é um assistente conciso em português do Brasil.";

const app = express();
app.use(express.json({ limit: "64kb" }));

function autenticar(req, res, next) {
  const u = usuarios.get((req.get("authorization") ?? "").replace("Bearer ", ""));
  if (!u) return res.status(401).json({ erro: "não autorizado" });
  req.usuario = u;
  next();
}

const sse = (res, obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`);

async function* gerar(mensagens, signal) {
  if (!LLM_URL) { // modo simulado
    for (const p of "Esta é uma resposta simulada do proxy, em streaming.".split(" ")) {
      await new Promise((r) => setTimeout(r, 100));
      yield p + " ";
    }
    return;
  }
  const up = await fetch(LLM_URL, {
    method: "POST", signal,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${LLM_API_KEY}` },
    body: JSON.stringify({ model: LLM_MODEL, messages: mensagens, stream: true, max_tokens: 500 }),
  });
  if (!up.ok || !up.body) throw new Error(`upstream ${up.status}`);
  const dec = new TextDecoder();
  let resto = "";
  for await (const chunk of up.body) {
    resto += dec.decode(chunk, { stream: true });
    const linhas = resto.split("\n");
    resto = linhas.pop(); // linha incompleta fica para o próximo pedaço
    for (const l of linhas) {
      if (!l.startsWith("data:")) continue;
      const d = l.slice(5).trim();
      if (d === "[DONE]") return;
      const t = JSON.parse(d).choices?.[0]?.delta?.content; // formato estilo OpenAI; ajuste ao provedor
      if (t) yield t;
    }
  }
}

app.post("/v1/chat", autenticar, rateLimit({ windowMs: 60_000, max: 20 }), async (req, res) => {
  const { mensagens } = req.body;
  const valido = Array.isArray(mensagens) && mensagens.length > 0 && mensagens.length <= 40 &&
    mensagens.every((m) => ["user", "assistant"].includes(m.role) &&
      typeof m.content === "string" && m.content.length <= 4000);
  if (!valido) return res.status(400).json({ erro: "mensagens inválidas" });

  const chave = `${req.usuario}:${new Date().toISOString().slice(0, 10)}`;
  if ((uso.get(chave) ?? 0) >= Number(ORCAMENTO_DIARIO))
    return res.status(429).json({ erro: "orçamento diário esgotado" });

  const completo = [{ role: "system", content: SYSTEM }, ...mensagens.slice(-10)]; // janela
  const hash = createHash("sha256").update(JSON.stringify(completo)).digest("hex");

  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
  const ac = new AbortController();
  res.on("close", () => ac.abort()); // app cancelou: interrompe o provedor

  let texto = cache.get(hash);
  const doCache = texto !== undefined;
  try {
    if (doCache) sse(res, { texto });
    else {
      texto = "";
      for await (const f of gerar(completo, ac.signal)) { texto += f; sse(res, { texto: f }); }
      if (texto && !ac.signal.aborted) cache.set(hash, texto);
    }
  } catch (e) {
    if (!ac.signal.aborted) sse(res, { erro: "falha ao consultar o modelo" });
  }
  if (!doCache) uso.set(chave, (uso.get(chave) ?? 0) + estimar(JSON.stringify(completo)) + estimar(texto ?? ""));
  console.log(JSON.stringify({ usuario: req.usuario, cache: doCache, gasto: uso.get(chave) })); // só metadados
  sse(res, { cache: doCache });
  res.write("data: [DONE]\n\n");
  res.end();
});

app.listen(8080, () => console.log("proxy em :8080"));
```

`app/lib/ia_client.dart`:

```dart
import 'dart:convert';
import 'package:http/http.dart' as http;

class IaException implements Exception {
  IaException(this.mensagem);
  final String mensagem;
  @override
  String toString() => mensagem;
}

class IaClient {
  IaClient({required this.baseUrl, required this.token});
  final String baseUrl;
  final String token; // em produção, vem do login do usuário

  /// Emite fragmentos de texto. Cancelar a assinatura fecha a conexão.
  Stream<String> conversar(List<Map<String, String>> historico) async* {
    final cliente = http.Client();
    try {
      final req = http.Request('POST', Uri.parse('$baseUrl/v1/chat'))
        ..headers.addAll({'Content-Type': 'application/json', 'Authorization': 'Bearer $token'})
        ..body = jsonEncode({'mensagens': historico});
      final resp = await cliente.send(req).timeout(const Duration(seconds: 20));
      if (resp.statusCode == 429) throw IaException('Limite diário de uso atingido.');
      if (resp.statusCode == 401) throw IaException('Sessão expirada.');
      if (resp.statusCode != 200) throw IaException('Falha ao consultar (${resp.statusCode}).');

      final linhas = resp.stream.transform(utf8.decoder).transform(const LineSplitter());
      await for (final l in linhas) {
        if (!l.startsWith('data:')) continue;
        final d = l.substring(5).trim();
        if (d == '[DONE]') return;
        final m = jsonDecode(d) as Map<String, dynamic>;
        if (m['erro'] != null) throw IaException(m['erro'] as String);
        final t = m['texto'] as String?;
        if (t != null && t.isNotEmpty) yield t;
      }
    } finally {
      cliente.close();
    }
  }
}
```

`app/lib/chat_controller.dart`:

```dart
import 'dart:async';
import 'package:flutter/foundation.dart';
import 'ia_client.dart';

class Balao {
  Balao(this.papel, this.texto, {this.erro = false});
  final String papel; // 'user' | 'assistant'
  String texto;
  bool erro;
}

class ChatController extends ChangeNotifier {
  ChatController(this._ia);
  final IaClient _ia;
  final baloes = <Balao>[];
  bool gerando = false;
  StreamSubscription<String>? _sub;

  Future<void> enviar(String texto) async {
    final t = texto.trim();
    if (gerando || t.isEmpty) return;
    baloes..add(Balao('user', t))..add(Balao('assistant', ''));
    gerando = true;
    notifyListeners();

    // Histórico sem o balão vazio nem balões com erro.
    final historico = [
      for (final b in baloes.take(baloes.length - 1).where((b) => !b.erro))
        {'role': b.papel, 'content': b.texto},
    ];
    final fim = Completer<void>();
    _sub = _ia.conversar(historico).listen(
      (f) { baloes.last.texto += f; notifyListeners(); },
      onError: (Object e) {
        baloes.last..erro = true..texto = baloes.last.texto.isEmpty ? '$e' : '${baloes.last.texto}\n[interrompido: $e]';
        fim.complete();
      },
      onDone: fim.complete,
      cancelOnError: true,
    );
    await fim.future;
    gerando = false;
    notifyListeners();
  }

  void parar() {
    _sub?.cancel();
    if (gerando) {
      gerando = false;
      notifyListeners();
    }
  }

  @override
  void dispose() { _sub?.cancel(); super.dispose(); }
}
```

`app/lib/main.dart`:

```dart
import 'package:flutter/material.dart';
import 'chat_controller.dart';
import 'ia_client.dart';

const apiUrl = String.fromEnvironment('API_URL', defaultValue: 'http://10.0.2.2:8080');
const tokenDev = String.fromEnvironment('APP_TOKEN', defaultValue: 'token-dev'); // só desenvolvimento

void main() => runApp(MaterialApp(
      theme: ThemeData(colorSchemeSeed: Colors.teal, useMaterial3: true),
      home: ChatPage(ChatController(IaClient(baseUrl: apiUrl, token: tokenDev))),
    ));

class ChatPage extends StatefulWidget {
  const ChatPage(this.c, {super.key});
  final ChatController c;
  @override
  State<ChatPage> createState() => _ChatPageState();
}

class _ChatPageState extends State<ChatPage> {
  final _campo = TextEditingController();
  final _rolagem = ScrollController();

  void _enviar() {
    widget.c.enviar(_campo.text);
    _campo.clear();
  }

  @override
  void dispose() { widget.c.dispose(); _campo.dispose(); _rolagem.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Assistente')),
        body: Column(children: [
          Expanded(
            child: ListenableBuilder(
              listenable: widget.c,
              builder: (_, __) {
                WidgetsBinding.instance.addPostFrameCallback((_) {
                  if (_rolagem.hasClients) _rolagem.jumpTo(_rolagem.position.maxScrollExtent);
                });
                return ListView.builder(
                  controller: _rolagem,
                  padding: const EdgeInsets.all(12),
                  itemCount: widget.c.baloes.length,
                  itemBuilder: (_, i) {
                    final b = widget.c.baloes[i];
                    final meu = b.papel == 'user';
                    return Align(
                      alignment: meu ? Alignment.centerRight : Alignment.centerLeft,
                      child: Card(
                        color: b.erro ? Theme.of(context).colorScheme.errorContainer : null,
                        child: Padding(
                          padding: const EdgeInsets.all(10),
                          child: SelectableText(b.texto.isEmpty ? '...' : b.texto),
                        ),
                      ),
                    );
                  },
                );
              },
            ),
          ),
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.all(8),
              child: ListenableBuilder(
                listenable: widget.c,
                builder: (_, __) => Row(children: [
                  Expanded(child: TextField(controller: _campo, onSubmitted: (_) => _enviar())),
                  IconButton(
                    onPressed: widget.c.gerando ? widget.c.parar : _enviar,
                    icon: Icon(widget.c.gerando ? Icons.stop : Icons.send),
                  ),
                ]),
              ),
            ),
          ),
        ]),
      );
}
```

Como rodar:

```bash
cd server && npm install && node server.mjs        # modo simulado
# provedor real (estilo OpenAI): LLM_URL=... LLM_API_KEY=... LLM_MODEL=... node server.mjs
cd app && flutter run                              # aparelho físico: --dart-define=API_URL=http://IP:8080
curl -N -X POST localhost:8080/v1/chat -H "Authorization: Bearer token-dev" \
  -H "Content-Type: application/json" -d '{"mensagens":[{"role":"user","content":"oi"}]}'
```

O que observar:

- Chave só no servidor: o app tem apenas a URL e um token de usuário (descartável e revogável).
- Streaming: o balão cresce a cada fragmento; o botão vira "parar" e, ao cancelar, o proxy aborta a chamada ao provedor (`res.on("close")`).
- Cache: envie a mesma pergunta duas vezes numa conversa nova; o log do proxy mostra `cache: true` e o `gasto` não sobe.
- Orçamento: rode com `ORCAMENTO_DIARIO=200`; depois de algumas perguntas o app exibe "Limite diário de uso atingido." em um balão de erro.
- Erros: pare o proxy durante a resposta para ver `[interrompido: ...]`; use um token inválido para ver "Sessão expirada.".
- Limitações assumidas: cache e uso em memória (perdem-se ao reiniciar; use Redis em produção), tokens estimados por caracteres, login fictício e cache por histórico completo (só ajuda em perguntas idênticas, como FAQs).

---

## 13. Erros comuns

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

## 14. Checklist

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
