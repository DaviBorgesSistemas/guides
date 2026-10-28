# Flutter Engine, Dart VM e Flutter Embarcado – Guia de Referência

> Tópicos de baixo nível: como o Flutter Engine é montado, como a Dart VM executa seu código, como compilar uma engine própria e como levar o Flutter a Linux embarcado, carros e TVs. Este capítulo é deliberadamente **honesto sobre custo**: mexer na engine é raramente a resposta certa. Comandos, flags e layout de repositório mudam entre versões do Flutter; sempre **confira a documentação atual** (wiki do repositório `flutter/flutter`, pasta `engine/`) antes de executar qualquer passo.

## Índice

- [1. Visão geral da arquitetura](#1-visão-geral-da-arquitetura)
  - [1.1 As três camadas](#11-as-três-camadas)
  - [1.2 O que é o embedder](#12-o-que-é-o-embedder)
  - [1.3 Threads da engine](#13-threads-da-engine)
- [2. Do frame ao pixel no nível da engine](#2-do-frame-ao-pixel-no-nível-da-engine)
  - [2.1 SchedulerBinding e o vsync](#21-schedulerbinding-e-o-vsync)
  - [2.2 Layer tree e rasterização](#22-layer-tree-e-rasterização)
  - [2.3 Skia e Impeller](#23-skia-e-impeller)
  - [Mini-projeto: Timeline de frames](#mini-projeto-timeline-de-frames)
- [3. Dart VM por dentro](#3-dart-vm-por-dentro)
  - [3.1 Isolates, heap e GC](#31-isolates-heap-e-gc)
  - [3.2 Event loop e microtasks](#32-event-loop-e-microtasks)
  - [3.3 Tipos de compilação: JIT, AOT e kernel](#33-tipos-de-compilação-jit-aot-e-kernel)
  - [Mini-projeto: JIT vs AOT vs kernel na linha de comando](#mini-projeto-jit-vs-aot-vs-kernel-na-linha-de-comando)
- [4. Snapshots e tree shaking](#4-snapshots-e-tree-shaking)
  - [4.1 Tipos de snapshot](#41-tipos-de-snapshot)
  - [4.2 Tree shaking](#42-tree-shaking)
  - [4.3 Inspecionando o tamanho](#43-inspecionando-o-tamanho)
  - [Mini-projeto: Tree shaking de ícones e --analyze-size](#mini-projeto-tree-shaking-de-ícones-e---analyze-size)
- [5. Anatomia do repositório e versionamento](#5-anatomia-do-repositório-e-versionamento)
  - [5.1 engine.version e o flutter_tools](#51-engineversion-e-o-flutter_tools)
  - [5.2 Artefatos por plataforma](#52-artefatos-por-plataforma)
  - [Mini-projeto: Descobrindo a engine do seu SDK](#mini-projeto-descobrindo-a-engine-do-seu-sdk)
- [6. Compilando uma engine customizada](#6-compilando-uma-engine-customizada)
  - [6.1 Pré-requisitos](#61-pré-requisitos)
  - [6.2 Fluxo gclient, gn e ninja](#62-fluxo-gclient-gn-e-ninja)
  - [6.3 Usando a engine local](#63-usando-a-engine-local)
  - [6.4 Manutendo um fork](#64-manutendo-um-fork)
- [7. Flutter embarcado](#7-flutter-embarcado)
  - [7.1 Panorama de embedders](#71-panorama-de-embedders)
  - [7.2 Linux embarcado e Raspberry Pi](#72-linux-embarcado-e-raspberry-pi)
  - [7.3 flutter-elinux](#73-flutter-elinux)
  - [7.4 Automotivo](#74-automotivo)
  - [7.5 Smart TVs e set-top boxes](#75-smart-tvs-e-set-top-boxes)
- [8. Criando RenderObjects próprios](#8-criando-renderobjects-próprios)
  - [8.1 Quando descer da camada de widgets](#81-quando-descer-da-camada-de-widgets)
  - [8.2 RenderBox completo com layout e paint](#82-renderbox-completo-com-layout-e-paint)
  - [Mini-projeto: RenderBox de barra de progresso](#mini-projeto-renderbox-de-barra-de-progresso)
  - [8.3 Filhos, parentData e hit testing](#83-filhos-parentdata-e-hit-testing)
- [9. Custom embedder API](#9-custom-embedder-api)
  - [9.1 Conceito](#91-conceito)
  - [9.2 Esboço em C](#92-esboço-em-c)
  - [Mini-projeto: Embedder "hello" em C++](#mini-projeto-embedder-hello-em-c)
  - [9.3 Entrada, texto e plataforma](#93-entrada-texto-e-plataforma)
- [10. Quando vale mexer na engine](#10-quando-vale-mexer-na-engine)
  - [10.1 Matriz de decisão](#101-matriz-de-decisão)
  - [10.2 Custo real de manutenção](#102-custo-real-de-manutenção)
- [11. Projeto: Laboratório de performance](#11-projeto-laboratório-de-performance)
  - [11.1 Estrutura](#111-estrutura)
  - [11.2 Sondas](#112-sondas)
  - [11.3 UI e cargas de trabalho](#113-ui-e-cargas-de-trabalho)
  - [11.4 Script de tamanho](#114-script-de-tamanho)
  - [11.5 Rodando e lendo o resultado](#115-rodando-e-lendo-o-resultado)
- [12. Erros comuns](#12-erros-comuns)
- [13. Resumo](#13-resumo)

---

## 1. Visão geral da arquitetura

O capítulo de Performance explica o pipeline de render do ponto de vista do app (build, layout, paint, raster). Aqui o foco é **abaixo** do framework: engine, VM e embedder.

### 1.1 As três camadas

```text
+--------------------------------------------------------------------+
|  Framework (Dart)                                                  |
|  Material/Cupertino > widgets > rendering > painting > animation   |
|  > gestures > foundation          (pacote flutter, dart:ui acima)  |
+--------------------------------------------------------------------+
|  Engine (C++)                                                      |
|  dart:ui bindings | Dart VM | Skia ou Impeller | Text (libtxt/     |
|  HarfBuzz/ICU) | layer tree | PlatformDispatcher | Shell | Fuchsia/ |
|  accessibility bridge                                              |
+--------------------------------------------------------------------+
|  Embedder (por plataforma)                                         |
|  Android (Java/Kotlin + JNI) | iOS/macOS (ObjC/Swift) | Windows    |
|  (C++/Win32) | Linux (GTK/C) | Web (outra engine)  | custom (C API)|
+--------------------------------------------------------------------+
|  SO: janelas, GPU (Vulkan/Metal/GL/D3D), entrada, áudio, rede      |
+--------------------------------------------------------------------+
```

- **Framework**: tudo em Dart, open source, no pacote `flutter`. Fala com a engine por `dart:ui` (`PlatformDispatcher`, `Scene`, `SceneBuilder`, `Paragraph`, `Canvas`).
- **Engine**: C++ (mais um pouco de Java/ObjC para glue). Hospeda a Dart VM, roteia vsync, rasteriza e expõe a **Embedder API**.
- **Embedder**: a "casca" que cria janela, entrega eventos de entrada, fornece superfície GL/Vulkan/Metal e roda o loop de eventos da plataforma. Android e iOS têm embedders mantidos pela equipe; Linux, Windows e macOS também; outros são de terceiros.

A Web é um caso à parte: não usa a engine C++; compila Dart para JavaScript/WebAssembly e renderiza via CanvasKit (Skia em WASM) ou HTML/Skwasm, conforme o renderer (veja o capítulo de Web e Desktop).

### 1.2 O que é o embedder

O embedder é o único código que **conhece a plataforma**. A engine é agnóstica: pede ao embedder "me dê uma superfície OpenGL", "agende o próximo frame no vsync", "poste esta tarefa na thread de UI". A interface é a **Embedder API** (`embedder.h`), uma API C estável o bastante para que existam embedders de terceiros.

Responsabilidades principais:

| Responsabilidade | Exemplo |
|---|---|
| Criar a janela/superfície | NSWindow, GtkWindow, ANativeWindow |
| Fornecer contexto gráfico | callbacks GL/Metal/Vulkan ou framebuffer de software |
| Task runners | thread de plataforma, thread raster (e opcionalmente UI/IO) |
| Entrada | converter toque/mouse/teclado em eventos Flutter |
| Texto/IME | teclado virtual, composição de texto |
| Platform channels | roteamento de mensagens dos canais para código nativo |
| Ciclo de vida | pause/resume, mudança de tamanho/métricas |

### 1.3 Threads da engine

A engine usa, por padrão, quatro task runners (cada um sobre uma thread, mas a configuração pode fundi-los):

| Runner | Papel | O que roda |
|---|---|---|
| **Platform** | Thread principal do SO | Código do embedder, platform channels nativos, eventos de janela |
| **UI** | Isolate principal Dart | `build`, layout, paint (gera a layer tree), seu código de app |
| **Raster** (GPU) | Rasterização | Converte a layer tree em comandos Skia/Impeller e envia à GPU |
| **IO** | Operações pesadas de I/O | Decodificação de imagens, upload de texturas, carregamento de recursos |

Consequência prática: jank pode estar na UI thread (Dart pesado) **ou** na raster thread (cena cara: `saveLayer`, sombras, blur, shaders). O DevTools mostra os dois gráficos separados exatamente por isso.

---

## 2. Do frame ao pixel no nível da engine

### 2.1 SchedulerBinding e o vsync

O `SchedulerBinding` (framework, Dart) orquestra o frame, mas quem o dispara é a engine:

1. O framework chama `PlatformDispatcher.scheduleFrame()` (via `SchedulerBinding.scheduleFrame`).
2. A engine pede um sinal de vsync ao embedder.
3. No vsync, a engine invoca `PlatformDispatcher.onBeginFrame` e depois `onDrawFrame` na UI thread.
4. O `SchedulerBinding.handleBeginFrame` executa os **transient callbacks** (animações via `Ticker`).
5. Em seguida roda `handleDrawFrame`: **persistent callbacks** (o `RendererBinding.drawFrame`: build, layout, compositing bits, paint, semântica) e depois os **post-frame callbacks**.
6. O resultado, uma `Scene`, é enviado por `PlatformDispatcher.render(scene)` à engine.

`addTimingsCallback` é a forma barata de coletar métricas reais de frame em produção, sem DevTools. O `FrameTiming` também traz `vsyncOverhead` e `totalSpan`.

Se nada muda, **nenhum frame é agendado**: o app ocioso tem custo próximo de zero. `WidgetsBinding.instance.ensureVisualUpdate()` força agendamento.

### 2.2 Layer tree e rasterização

A fase de paint do framework não desenha pixels: ela **registra** operações em `PictureLayer`s (via `PictureRecorder`/`Canvas`) e compõe `ContainerLayer`s (transformações, clipes, opacidade, `BackdropFilter`). O produto é uma **layer tree** imutável.

```text
RenderView
 |- OffsetLayer (raiz)
     |- TransformLayer
     |   |- PictureLayer (display list: rects, texto, imagens)
     |   |- OpacityLayer (opacidade != 1)
     |        |- PictureLayer
     |- ClipRRectLayer
          |- PictureLayer
```

Pontos importantes:

- Cada **repaint boundary** (`RepaintBoundary`) cria uma subárvore de layers cacheável (`OffsetLayer` com raster cache). Se o conteúdo não muda, a engine reutiliza a textura em vez de redesenhar.
- A engine mantém um **raster cache** (heurística: uma picture que se repete por alguns frames passa a ser cacheada). Isso explica por que animações "esquentam" no 2º/3º frame.
- A layer tree é enviada à raster thread, que a "achata" em comandos de GPU. Camadas como `saveLayer` (opacidade em grupo, `ShaderMask`, `BackdropFilter`) exigem renderizar em textura offscreen: caras.
- Platform views (AndroidView/UiKitView) adicionam camadas externas que precisam ser sincronizadas com a composição da engine; daí o custo de threads em alguns modos.

Para inspecionar: `debugPaintLayerBordersEnabled = true`, `debugRepaintRainbowEnabled = true` e o DevTools "Highlight repaints".

### 2.3 Skia e Impeller

| Aspecto | Skia (legado no Flutter) | Impeller |
|---|---|---|
| Compilação de shaders | Em runtime (primeira vez que usa gera jank de "shader compilation") | Shaders **pré-compilados** no build |
| Backends | GL, Vulkan, Metal | Metal (iOS/macOS), Vulkan e GL no Android (conforme versão), outros em evolução |
| Previsibilidade | Picos na primeira execução de efeitos | Frame time mais estável |
| Maturidade | Anos de produção, muito amplo | Padrão no iOS e em evolução em outras plataformas; confira o status na versão atual |
| Controle | Flags de cache de shaders (SkSL warm-up, legado) | Menos knobs; arquitetura mais fechada |

Impeller nasceu para eliminar o jank de compilação de shader: em vez de gerar shaders sob demanda, ele tem um **conjunto fixo e precompilado** de pipelines. Para desabilitar/habilitar por plataforma, existem chaves de configuração de projeto (por exemplo, no `Info.plist` do iOS ou no manifest do Android); **os nomes exatos mudam, confira o guia "Impeller" da documentação**.

```text
Dart Canvas calls -> DisplayList -> [Skia: SkPicture -> GPU backend]
                                 -> [Impeller: Entity/Contents -> HAL (Metal/Vulkan/GL) -> GPU]
```

O ponto de extensão do usuário são **fragment shaders** (`FragmentProgram` com GLSL no `pubspec.yaml`, compilados com `impellerc`), úteis para efeitos sem tocar na engine:

```yaml
flutter:
  shaders:
    - shaders/ripple.frag
```

Para efeitos sem tocar na engine, carregue o programa com `ui.FragmentProgram.fromAsset('shaders/ripple.frag')`, obtenha `program.fragmentShader()`, defina uniforms com `shader.setFloat(i, valor)` e use-o em `Paint()..shader = shader` dentro de um `CustomPainter`.

### Mini-projeto: Timeline de frames

**Objetivo**: ver no DevTools a fatia de uma `build` lenta (UI thread) separada de uma cena cara (raster thread), e coletar `FrameTiming` sem DevTools.

```dart
import 'dart:developer' as dev;
import 'dart:ui' show FrameTiming;
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';

void main() {
  SchedulerBinding.instance.addTimingsCallback((List<FrameTiming> frames) {
    for (final f in frames) {
      // Aparece como evento instantâneo na aba Performance > Timeline Events.
      dev.Timeline.instantSync('frame-timing', arguments: {
        'build_ms': f.buildDuration.inMicroseconds / 1000,
        'raster_ms': f.rasterDuration.inMicroseconds / 1000,
        'total_ms': f.totalSpan.inMicroseconds / 1000,
      });
    }
  });
  runApp(const MaterialApp(home: JankPage()));
}

class JankPage extends StatefulWidget {
  const JankPage({super.key});
  @override
  State<JankPage> createState() => _JankPageState();
}

class _JankPageState extends State<JankPage> with SingleTickerProviderStateMixin {
  late final AnimationController _c =
      AnimationController(vsync: this, duration: const Duration(seconds: 2))..repeat();
  bool slowBuild = false, heavyLayers = false;

  @override
  void dispose() { _c.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Column(children: [
          SwitchListTile(title: const Text('build lento (UI)'), value: slowBuild,
              onChanged: (v) => setState(() => slowBuild = v)),
          SwitchListTile(title: const Text('muitas camadas (raster)'), value: heavyLayers,
              onChanged: (v) => setState(() => heavyLayers = v)),
          Expanded(
            child: AnimatedBuilder(
              animation: _c,
              builder: (_, __) {
                if (slowBuild) {
                  // Nomeia a fatia: aparece como bloco "slow-build" na timeline.
                  dev.Timeline.timeSync('slow-build', () {
                    final sw = Stopwatch()..start();
                    while (sw.elapsedMilliseconds < 20) {}
                  });
                }
                return Wrap(children: [
                  for (var i = 0; i < (heavyLayers ? 80 : 4); i++)
                    Opacity(
                      opacity: 0.5 + 0.5 * _c.value,
                      child: Container(
                        width: 80, height: 80, margin: const EdgeInsets.all(6),
                        decoration: BoxDecoration(color: Colors.indigo,
                            borderRadius: BorderRadius.circular(12),
                            boxShadow: const [BoxShadow(blurRadius: 24)]),
                      ),
                    ),
                ]);
              },
            ),
          ),
        ]),
      );
}
```

**Como rodar**: `flutter run --profile` em aparelho real (debug distorce tudo; veja a seção 4.1) e abra o DevTools na aba **Performance**.

**O que observar**: com "build lento", barras vermelhas no gráfico **UI** e blocos `slow-build` de ~20 ms; com "muitas camadas", barras no gráfico **Raster** e UI quase intacta. É a prova prática de que jank tem duas origens (seção 1.3).

---

## 3. Dart VM por dentro

### 3.1 Isolates, heap e GC

Um **isolate** é uma unidade de execução com **heap próprio e thread única de mutação**. Não há memória compartilhada entre isolates comuns: eles se comunicam por mensagens (`SendPort`/`ReceivePort`), copiando (ou transferindo, com `TransferableTypedData`) os dados. Isso elimina data races no código Dart e torna o GC mais simples.

```text
Dart VM (processo)
 |- Isolate group "main" (UI)       heap: new space + old space
 |     |- Isolate A (UI)
 |     |- Isolate B (Isolate.run/spawn no mesmo grupo: compartilha código e, com Dart recentes, pode compartilhar objetos imutáveis)
 |- Isolate group "bg"
```

Coleta de lixo geracional:

| Geração | Algoritmo | Característica |
|---|---|---|
| **New space** | Scavenger (cópia, semi-spaces) | Rápida, para objetos de vida curta; pausa curta |
| **Old space** | Mark-sweep e mark-compact concorrentes/incrementais | Para objetos sobreviventes; trabalha parcialmente em paralelo |

Isso explica por que criar muitos objetos pequenos e efêmeros (widgets `const` à parte) é barato em Dart, e por que **retenção acidental** (listeners não removidos, caches sem limite) é o problema real: objetos promovidos para o old space custam mais para coletar.

Detalhes úteis:

- Dart 3 introduziu **isolate groups**: isolates criados a partir de um grupo compartilham código compilado, tornando `Isolate.spawn` mais barato.
- `Isolate.run(() => ...)` cria um isolate, executa e devolve o resultado.
- Memória nativa (imagens decodificadas, texturas) **não** vive no heap Dart: o heap pode parecer saudável enquanto a memória do processo cresce. Use `ImageCache` limites e o painel de memória do DevTools.

```dart
import 'dart:isolate';

int heavy(int n) {
  var a = 0, b = 1;
  for (var i = 0; i < n; i++) { final t = a + b; a = b; b = t; }
  return a;
}

Future<void> main() async {
  // Roda fora do isolate principal; o retorno é copiado de volta.
  final r = await Isolate.run(() => heavy(1000000));
  print(r.bitLength);
}
```

### 3.2 Event loop e microtasks

Cada isolate tem um **event loop** com duas filas:

```text
 +----------------------------+
 |  Microtask queue           |   scheduleMicrotask, Future.then (futuros completados)
 +----------------------------+
            ^ sempre esvaziada ANTES de ler o próximo evento
 +----------------------------+
 |  Event queue               |   timers, I/O, mensagens de ports, eventos da engine (toque, frame)
 +----------------------------+

loop: 1) esvazia microtasks  2) pega 1 evento  3) volta ao 1
```

Implicações:

- Um loop de microtasks que se reagenda **indefinidamente** trava o isolate (não processa frame nem toque).
- `await` em um futuro já completo ainda cede ao loop de microtasks, não ao de eventos: não "libera a UI".
- `Future.delayed(Duration.zero)` agenda como **evento** (timer), permitindo que outros eventos (inclusive frame) entrem antes.
- Os callbacks do frame (`onBeginFrame`/`onDrawFrame`) chegam como eventos da engine. Entre eles, `midFrameMicrotasks` roda as microtasks pendentes.

```dart
import 'dart:async';

void main() {
  print('1 sync');
  scheduleMicrotask(() => print('3 microtask'));
  Timer.run(() => print('4 evento (timer)'));
  Future(() => print('5 evento (Future)'));
  Future.microtask(() => print('3b microtask'));
  print('2 sync');
}
// Ordem: 1, 2, 3, 3b, 4, 5 (4 e 5 são ordenados por agendamento)
```

Trabalho longo em Dart (parse de JSON de MBs, criptografia, processamento de imagem) deve ir para outro isolate; dividir em fatias com `await Future(() {})` só ameniza.

### 3.3 Tipos de compilação: JIT, AOT e kernel

Todo código Dart passa primeiro pelo front-end (`dart compile kernel`, interno ao `flutter_tools`), que produz **Kernel** (`.dill`, AST binária). A partir dele:

| Modo | Quando | Como executa | Características |
|---|---|---|---|
| **JIT** (debug) | `flutter run` debug | VM carrega Kernel, compila funções sob demanda, otimiza as quentes com feedback de tipos | Hot reload, startup lento, execução mais lenta, binário grande, permite `eval` e debugger |
| **AOT** (release/profile) | `flutter build` release | Compilador de pré-execução (`gen_snapshot`) gera código de máquina | Sem JIT em runtime, startup rápido, sem hot reload, sem `dart:mirrors` |
| **Kernel interpretado** | Raro (plataformas sem permissão de gerar código) | Interpreta bytecode | Mais lento; fora do caminho comum |

```text
fonte .dart --front-end--> Kernel (.dill)
                              |
              JIT (debug)     |      AOT (release)
        VM compila sob demanda|  gen_snapshot -> ELF/.so ou Mach-O (código de máquina)
        hot reload: recarrega |  + dados (heap snapshot)
        Kernel incremental    |
```

Por que iOS é só AOT: a Apple proíbe memória executável gerada em runtime em apps de loja (modo JIT só em debug). Por isso release iOS sempre usa AOT.

**Hot reload** funciona porque a VM em JIT aceita **reload de código**: o `flutter_tools` compila só as bibliotecas alteradas (compilação incremental com o front-end), manda o `.dill` diferencial à VM, que substitui as classes e preserva o estado dos objetos. Alterações de inicializadores estáticos ou mudança de forma de classe exigem **hot restart**.

### Mini-projeto: JIT vs AOT vs kernel na linha de comando

**Objetivo**: gerar os quatro formatos do mesmo programa e comparar tamanho e tempo de execução. Só precisa do Dart SDK (já vem com o Flutter), sem build de app.

```bash
mkdir -p lab_vm && cd lab_vm

cat > bench.dart <<'EOF'
int fib(int n) => n < 2 ? n : fib(n - 1) + fib(n - 2);

void main() {
  final sw = Stopwatch()..start();
  final r = fib(38);
  print('fib(38)=$r em ${sw.elapsedMilliseconds} ms');
}
EOF

# 1) Fonte direto: front-end + JIT a cada execução
dart run bench.dart

# 2) Kernel (.dill): pula o parse, ainda é JIT
dart compile kernel bench.dart -o bench.dill
dart run bench.dill

# 3) JIT snapshot: kernel + código já compilado por uma execução de treino
dart compile jit-snapshot bench.dart -o bench.jit
dart run bench.jit

# 4) AOT snapshot: código de máquina, roda no runtime sem JIT
dart compile aot-snapshot bench.dart -o bench.aot
dartaotruntime bench.aot

# 5) Executável autocontido (runtime AOT embutido)
dart compile exe bench.dart -o bench.exe
./bench.exe

# Tamanhos (no Windows use `dir`)
ls -l bench.dill bench.jit bench.aot bench.exe
```

**Como rodar**: cole no terminal (Git Bash no Windows; a extensão do executável pode variar). Cada `dart compile` leva segundos.

**O que observar**: o tempo de `fib` é parecido entre JIT e AOT nesse laço (a VM otimiza a função quente), mas o **tempo total até o primeiro resultado** (`time dart run bench.dart` vs `time ./bench.exe`) e o tamanho diferem: `.dill` e `.jit` são pequenos e precisam da VM; `.exe` é maior, mas autocontido. Os números variam por máquina e versão; o que vale é a **relação**. Em app Flutter, o equivalente é debug (Kernel + JIT) vs `--release` (AOT).

---

## 4. Snapshots e tree shaking

### 4.1 Tipos de snapshot

Um **snapshot** é uma serialização do estado do heap/código de um isolate para iniciar sem reparsear nem recompilar.

| Snapshot | Conteúdo | Onde aparece |
|---|---|---|
| **Kernel snapshot** (`kernel_blob.bin`/`app.dill`) | Programa em Kernel | Debug JIT |
| **Core snapshot (VM)** | Heap da VM isolada com `dart:core` etc. (`vm_snapshot_data`) | Embutido na engine/artefato |
| **AOT snapshot (ELF/assembly)** | Código nativo + heap de objetos pré-inicializados | Release (`libapp.so`, `App.framework`) |
| **Instruções vs dados** | Separados em `*_instr` e `*_data` | Mapeados na memória; instruções executáveis |

O app release no Android contém `libapp.so` (AOT) + `libflutter.so` (engine). No iOS, `App.framework` + `Flutter.framework`.

Debug: o app roda com Kernel + engine em modo JIT; por isso o APK debug é grande e o desempenho, enganoso. **Nunca meça performance em debug.**

### 4.2 Tree shaking

Duas camadas:

1. **Tree shaking de código Dart (TFA)**: o compilador AOT usa análise de tipos global (*Type Flow Analysis*) e remove classes, métodos e campos inalcançáveis a partir de `main`. Por isso, **reflexão em runtime não existe** (sem `dart:mirrors`); geração de código (`json_serializable`, `freezed`) substitui reflexão.
2. **Tree shaking de ícones**: o `flutter build` remove glifos de `MaterialIcons` não usados quando todos os `IconData` são constantes. O uso de `IconData` dinâmico (construído em runtime) quebra isso e o build avisa; a flag `--no-tree-shake-icons` desativa (confira na doc se precisa).

Anotações da VM úteis em código de pacote:

```dart
@pragma('vm:entry-point') // mantém e expõe para chamadas nativas/engine
void backgroundCallback() { /* ... */ }

@pragma('vm:prefer-inline')
int fastAdd(int a, int b) => a + b;
```

`@pragma('vm:entry-point')` é obrigatório para funções que o código nativo chama por handle (callbacks de background, entrypoints alternativos como o do overlay), caso contrário o tree shaking as remove.

### 4.3 Inspecionando o tamanho

Ferramentas oficiais (confira flags na documentação atual de "app size"):

- `flutter build apk --analyze-size` (e equivalente para outras plataformas): gera um JSON que o DevTools "App Size" visualiza.
- `--split-debug-info=<dir>` remove símbolos de debug do binário; combine com `--obfuscate` para ofuscar nomes (guarde os símbolos para decodificar stack traces).
- `--target-platform` e App Bundle reduzem tamanho por ABI.

```bash
# Exemplo típico (confira as flags na versão instalada)
flutter build apk --release --analyze-size --target-platform android-arm64
flutter build appbundle --release --obfuscate --split-debug-info=build/symbols
```

### Mini-projeto: Tree shaking de ícones e --analyze-size

**Objetivo**: provar que ícones constantes são encolhidos e que `IconData` dinâmico quebra o tree shaking, lendo o relatório do build.

```dart
// lib/main.dart de um app novo (flutter create icones_lab)
import 'package:flutter/material.dart';

// Troque entre as duas variantes e rode o build a cada vez.
const bool usarDinamico = false;

void main() => runApp(MaterialApp(
      home: Scaffold(
        body: Center(
          child: Row(mainAxisSize: MainAxisSize.min, children: [
            // Variante A: constantes. O build mantém só estes 2 glifos.
            if (!usarDinamico) ...const [Icon(Icons.home), Icon(Icons.star)],
            // Variante B: IconData montado em runtime. O build não consegue
            // saber quais glifos serão usados e falha, avisando do tree shaking.
            if (usarDinamico) Icon(IconData(_codigo(), fontFamily: 'MaterialIcons')),
          ]),
        ),
      ),
    ));

int _codigo() => DateTime.now().second.isEven ? 0xe318 : 0xe5f9;
```

```bash
# Variante A (usarDinamico = false)
flutter build apk --release --analyze-size --target-platform android-arm64
# Procure no log a linha: "Font asset "MaterialIcons-Regular.otf" was tree-shaken,
# reducing it from X to Y bytes". Anote X e Y.

# Variante B (usarDinamico = true): o build reclama de IconData não constante
flutter build apk --release --target-platform android-arm64
# Para forçar o build mesmo assim (fonte inteira volta ao APK):
flutter build apk --release --target-platform android-arm64 --no-tree-shake-icons
ls -l build/app/outputs/flutter-apk/app-release.apk
```

**Como rodar**: precisa do Android SDK configurado; o primeiro `build apk` demora alguns minutos (Gradle), os seguintes são rápidos. Sem Android, use `flutter build web --release --analyze-size` ou o alvo desktop do seu SO: a mensagem de tree shaking é a mesma.

**O que observar**: na A, a fonte cai de centenas de KB para poucos KB. Com `--analyze-size`, o build imprime onde salvar o JSON `*-code-size-analysis_*.json`; abra-o em DevTools > **App Size** e navegue por `libapp.so` (código Dart AOT), `libflutter.so` (engine) e `assets`. Na B, o erro/aviso confirma a regra da seção 4.2; confira o texto exato na sua versão.

---

## 5. Anatomia do repositório e versionamento

### 5.1 engine.version e o flutter_tools

O SDK do Flutter (`flutter/flutter`) é um repositório de **framework + tooling**. A engine é versionada junto: o arquivo `bin/internal/engine.version` guarda o **hash do commit da engine** que aquela versão do framework espera.

Fluxo quando você roda `flutter run`:

1. O script `bin/flutter` verifica o hash em `engine.version` e baixa os artefatos pré-compilados correspondentes para `bin/cache` (engine, `gen_snapshot`, `flutter_patched_sdk`, etc.), a partir do storage oficial.
2. O `flutter_tools` compila seu app (front-end -> Kernel).
3. Em release, chama `gen_snapshot` da engine para gerar o AOT.
4. Empacota o resultado (APK/IPA) com o binário da engine da plataforma alvo.

Isso explica por que `flutter upgrade` muda "o Flutter inteiro": framework, engine e Dart SDK andam juntos. **Framework e engine devem coincidir**: um framework com engine de outro commit pode quebrar silenciosamente (a interface `dart:ui` muda).

### 5.2 Artefatos por plataforma

| Plataforma | Artefato da engine | Observação |
|---|---|---|
| Android | `libflutter.so` por ABI (arm64-v8a, armeabi-v7a, x86_64) + JAR do embedder | Empacotado no APK |
| iOS | `Flutter.xcframework` | Dispositivo e simulador |
| macOS | `FlutterMacOS.framework` | |
| Windows | `flutter_windows.dll` + cache de ICU | |
| Linux | `libflutter_linux_gtk.so` + embedder GTK | |
| Embedder custom | `libflutter_engine.so` (e headers `embedder.h`) | Gerado pelo build da engine; confira o nome na versão |

### Mini-projeto: Descobrindo a engine do seu SDK

**Objetivo**: ler o hash da engine de três formas e conferir que coincidem; esse hash é a chave dos artefatos baixados (útil na seção 6 e no mini embedder da seção 9).

```dart
// tool/engine_info.dart  ->  dart run tool/engine_info.dart
import 'dart:convert';
import 'dart:io';

Future<void> main() async {
  // `--machine` imprime JSON estável para scripts.
  final res = await Process.run('flutter', ['--version', '--machine'], runInShell: true);
  if (res.exitCode != 0) {
    stderr.writeln('flutter não encontrado no PATH: ${res.stderr}');
    exit(1);
  }
  final info = jsonDecode(res.stdout as String) as Map<String, dynamic>;
  final engine = info['engineRevision'] as String?;
  final root = info['flutterRoot'] as String;

  print('Flutter  : ${info['frameworkVersion']} (${info['channel']})');
  print('Framework: ${info['frameworkRevision']}');
  print('Engine   : $engine');
  print('Dart SDK : ${info['dartSdkVersion']}');

  // Arquivo que o script bin/flutter usa para baixar artefatos.
  final f = File('$root/bin/internal/engine.version');
  if (f.existsSync()) {
    final fromFile = f.readAsStringSync().trim();
    print('engine.version: $fromFile  ${fromFile == engine ? "[coincide]" : "[DIFERE]"}');
  } else {
    print('engine.version ausente: layout novo do SDK, confira a documentação.');
  }

  // Onde os artefatos da engine ficam no cache local.
  final cache = Directory('$root/bin/cache/artifacts/engine');
  if (cache.existsSync()) {
    for (final d in cache.listSync().whereType<Directory>()) {
      print('artefato: ${d.uri.pathSegments.where((s) => s.isNotEmpty).last}');
    }
  }
}
```

```bash
# Equivalentes manuais
flutter --version          # linha "Engine • revision <hash>"
flutter doctor -v          # repete versão e caminho do SDK
cat "$(dirname "$(which flutter)")/internal/engine.version"
```

**Como rodar**: `dart run tool/engine_info.dart` dentro de qualquer projeto Dart/Flutter.

**O que observar**: os hashes iguais mostram que framework e engine andam juntos (seção 5.1). A listagem do cache mostra quais plataformas já foram baixadas (`android-arm64-release`, `linux-x64` etc.). Troque de canal (`flutter channel beta`) e rode de novo: o hash muda.

---

## 6. Compilando uma engine customizada

Atenção: **este é um processo longo, pesado e frágil**. Planeje dezenas de GB em disco, muitas horas de compilação inicial e tempo para ficar sincronizado com upstream. Os passos abaixo descrevem o fluxo conceitual; confira a página "Setting up the Engine development environment" e "Compiling the engine" do wiki atual, pois diretórios, nomes de alvos e flags mudaram ao longo do tempo (inclusive com a migração da engine para dentro do repositório principal).

### 6.1 Pré-requisitos

| Item | Observação |
|---|---|
| `depot_tools` | Fornece `gclient`, `gn`, `ninja` wrappers; precisa estar no `PATH` |
| Python | Usado pelos scripts de build; versão exigida pela documentação |
| Toolchain nativa | Linux: clang vem via `gclient`; macOS: Xcode; Windows: Visual Studio com componentes C++ |
| Android | NDK/SDK baixados pelo `gclient sync` (hooks) ou instalados conforme a doc |
| Disco e RAM | Dezenas de GB de disco e RAM generosa; SSD é praticamente obrigatório |
| Git | Clone profundo é grande; siga a doc para o checkout |

### 6.2 Fluxo gclient, gn e ninja

O build usa a infraestrutura do Chromium:

- **gclient** gerencia o checkout de dezenas de dependências (Skia, Dart SDK, ICU, HarfBuzz, Vulkan headers...) a partir de um arquivo de configuração (`.gclient` e `DEPS`).
- **gn** (*generate ninja*) lê arquivos `BUILD.gn` e gera os arquivos de build para uma configuração específica.
- **ninja** executa a compilação incremental.

Esboço do fluxo (sintaxe ilustrativa; confira o repositório atual):

Convenções do diretório de saída (`out/<config>`): o nome codifica plataforma, modo e opções (por exemplo `host_debug_unopt`, `android_release_arm64`). Confira com `ls out/` depois do `gn`.

Modos de runtime: `debug` (JIT, assertions), `profile` (AOT com instrumentação para profiling) e `release` (AOT otimizado). O modo escolhido na engine deve bater com o modo em que você roda o app.

### 6.3 Usando a engine local

O `flutter_tools` aceita apontar para uma engine compilada localmente. O recurso existe há anos, mas **as flags mudaram** (ex.: `--local-engine`, `--local-engine-src-path`, `--local-engine-host`, e mais recentemente alterações com a unificação do repositório). Conceito:

```bash
# Ilustrativo: confira as flags exatas em `flutter --help` e na documentação
flutter run --local-engine-src-path=/caminho/para/engine/src \
            --local-engine=android_debug_unopt_arm64 \
            --local-engine-host=host_debug_unopt
```

O `flutter_tools` precisa de **duas** engines: a do alvo (o dispositivo) e a do **host** (para tools como `gen_snapshot` e `flutter_tester`, que rodam na sua máquina). Esquecer a do host é erro frequente.

Para validar rapidamente: rode um app mínimo e confirme com `flutter doctor -v` / logs que a engine local foi usada (os logs informam o caminho/revisão da engine).

### 6.4 Manutendo um fork

| Estratégia | Descrição | Custo |
|---|---|---|
| **Patch em cima de uma tag estável** | Fork da revisão de engine de uma versão do Flutter; aplica poucos patches | Atualizar a cada release exige rebase e retestes |
| **Upstreaming** | Contribuir a mudança ao `flutter/flutter` | Alto esforço, mas elimina o fork |
| **Engine pré-compilada hospedada** | Build em CI, publicação em storage próprio, `FLUTTER_STORAGE_BASE_URL` e `engine.version` customizado | Infra de CI, cache e distribuição |

Boas práticas: patches **pequenos e isolados**; manter um `PATCHES.md` por que cada patch existe; CI que reconstrói a engine para cada release do Flutter que você adotar; testes automatizados do embedder; nunca misturar commits de engine e framework de releases diferentes.

Cada rebase sobre uma nova tag é trabalho recorrente. Leia a seção 10 antes de começar.

---

## 7. Flutter embarcado

### 7.1 Panorama de embedders

"Flutter embarcado" significa rodar a engine em dispositivos que não são celulares: painéis industriais, infotainment, eletrodomésticos, quiosques, TVs.

| Embedder | Alvo | Mantenedor | Gráficos | Observação |
|---|---|---|---|---|
| Linux GTK (oficial) | Desktop Linux | Equipe Flutter | GTK + OpenGL | Precisa de servidor gráfico (X11/Wayland) |
| flutter-elinux | Linux embarcado (Wayland, DRM-GBM, X11) | Sony | EGL/GLES, DRM | Suporta ARM; foco em embarcado |
| flutter-pi | Raspberry Pi sem desktop | Comunidade | DRM/KMS + GBM direto | Sem compositor; mínimo overhead |
| Toyota IVI / ivi-homescreen | Automotivo (AGL, Wayland) | Comunidade/Toyota | Wayland | Em uso em projetos de infotainment |
| Embedder próprio (C API) | Qualquer RTOS/SO | Você | O que você implementar | Esforço maior |
| Flutter para Fuchsia | Fuchsia | Google | Scenic/Flatland | Menor tração |

Confira o estado atual de cada projeto (atividade, versão de Flutter suportada) antes de apostar: o ecossistema embarcado depende de poucos mantenedores.

### 7.2 Linux embarcado e Raspberry Pi

Cenários e escolhas:

| Cenário | Caminho |
|---|---|
| Raspberry Pi com desktop (Raspberry Pi OS) | Embedder GTK oficial, mesmo build do Linux desktop (ARM64) |
| Raspberry Pi kiosk (sem desktop) | `flutter-pi` ou `flutter-elinux` com DRM/GBM |
| Yocto/Buildroot customizado | `flutter-elinux`/meta-flutter (camada Yocto da comunidade; confira) |
| Placas com GPU limitada | Possível modo de renderização por software; desempenho cai |

Fluxo típico com `flutter-pi` (conceitual; confira o README atual):

```text
Máquina de desenvolvimento (x64)                Raspberry Pi (ARM64)
  flutter build bundle (AOT/ release)  ---->    copia bundle (flutter_assets + app.so)
  gen_snapshot para ARM (via engine)            flutter-pi --release /caminho/bundle
```

Pontos de atenção:

- **Cross-compilação do AOT**: o `app.so` precisa ser gerado para a arquitetura do alvo (ARM/ARM64) com o `gen_snapshot` correspondente. Ferramentas como `flutterpi_tool` (confira) automatizam isso.
- **Modo debug no alvo** requer engine JIT para a placa; em release, só o AOT.
- GPU: GLES2/3 via Mesa; Vulkan costuma exigir mais suporte do driver.
- Sem compositor, não há múltiplas janelas: um app por tela (modo kiosk).
- Entrada: touch/mouse/teclado via libinput ou evdev, conforme o embedder.

### 7.3 flutter-elinux

Projeto da Sony (confira o repositório `sony/flutter-elinux`). Oferece uma CLI no estilo `flutter` (`flutter-elinux`) com comandos paralelos (`create`, `run`, `build elinux`), plugins elinux e backends de janela (Wayland, DRM-GBM, X11). A ideia: mesmo código Dart do mobile, com camada de embedder adaptada.

```bash
# Ilustrativo: confira o README atual para versões e flags
flutter-elinux create meu_painel
cd meu_painel
flutter-elinux build elinux --target-backend-type=wayland
```

Plugins de terceiros precisam de **implementação elinux** (platform channel nativo em C++). Plugins somente Dart funcionam normalmente; plugins que dependem de Android/iOS (câmera, BLE etc.) precisam de substituto. Planeje isso desde o início: o gargalo costuma ser a **cobertura de plugins**, não o Flutter em si.

O plugin elinux usa `flutter::MethodChannel<flutter::EncodableValue>` com `StandardMethodCodec` em C++, registrado por um `PluginRegistrar` (confira os headers do embedder usado).

Para hardware (GPIO, I2C, SPI) em placas Linux, os caminhos comuns são: pacotes Dart/FFI (`dart_periphery`, `flutter_gpiod`; confira) ou um serviço local em outro processo falando por socket/D-Bus/MQTT (veja os capítulos de FFI e IoT). Esse **desacoplamento** reduz o acoplamento UI x hardware.

### 7.4 Automotivo

Flutter em carros é real (infotainment e cluster em projetos de montadoras e fornecedores), mas exige cuidado extra:

| Tema | Pontos |
|---|---|
| **Plataformas** | Android Automotive OS (Flutter roda como app Android), AGL/Linux embarcado (embedder Wayland), QNX (embedder próprio/de terceiros) |
| **Android Automotive** | App de mídia/navegação segue a diretriz Car App Library; UI de terceiros em apps de carro tem **restrições de distração** |
| **Android Auto / CarPlay** | Projeção usa templates nativos; o Flutter **não** renderiza a UI na tela do carro, apenas o app no celular; a UI do carro é feita com Car App Library/CarPlay (nativo) |
| **Tempo de boot** | Cluster precisa de frame em poucos segundos: AOT, assets mínimos, sem `main()` pesado |
| **Segurança funcional** | Flutter **não** é certificado ISO 26262 / ASIL; use para UI não crítica, e mantenha alertas críticos (airbag, freio) em caminho certificado separado |
| **Atualização** | OTA do bundle AOT; versão da engine fixa por release de hardware |

Arquitetura comum: o Flutter é só a **camada de UI**; dados vêm de um serviço de middleware (CAN/SOME-IP/vsomeip, D-Bus) pela borda nativa.

```text
 CAN / Ethernet ---> serviço nativo (C++/Rust) ---> IPC (socket, D-Bus, gRPC)
                                                         |
                                       Flutter UI (embedder Wayland/DRM)
```

### 7.5 Smart TVs e set-top boxes

| Plataforma | Situação | Observações |
|---|---|---|
| **Android TV / Google TV** | Roda o app Android do Flutter | Exige navegação por D-pad (`Focus`, `FocusTraversalGroup`, `Shortcuts`), banner e Leanback no manifest; layout 10-foot |
| **Samsung Tizen** | Existe suporte da comunidade/Samsung (`flutter-tizen`); confira a maturidade | Embedder Tizen; plugins próprios |
| **LG webOS** | Via comunidade/experimental; confira | Menos cobertura |
| **Apple tvOS** | Sem suporte oficial do Flutter | Alternativas: Swift nativo |
| **Fire TV** | Android (Fire OS) | Mesmo princípio do Android TV |

Navegação por controle remoto é questão de **foco**, não de toque:

Navegação por controle remoto é questão de **foco**, não de toque: envolva cada item em `Focus`, mapeie `LogicalKeyboardKey.select` e `enter` para `ActivateIntent` com `Shortcuts` e `Actions`, e destaque o estado `Focus.of(context).hasFocus` (borda e escala) com `AnimatedContainer`. Use `FocusTraversalGroup` para controlar a ordem do D-pad.

Para TV: textos grandes, safe area de overscan, foco visível sempre, e testar com controle real.

---

## 8. Criando RenderObjects próprios

### 8.1 Quando descer da camada de widgets

Um widget é só uma **configuração imutável**; quem faz layout e paint é o **RenderObject**. Quase tudo se resolve com composição de widgets, `CustomPaint`, `CustomSingleChildLayout` ou `CustomMultiChildLayout`. Crie um `RenderObject` próprio quando:

- precisa de **controle total** de layout (algoritmo que nenhum widget existente expressa: flow, masonry, layouts radiais complexos);
- precisa de **performance** (evitar milhares de widgets intermediários numa lista/gráfico);
- precisa de **intrinsics, baseline e hit testing** específicos;
- escreve um **pacote de infraestrutura** reutilizável.

```text
Widget (config, imutável)  --createRenderObject/updateRenderObject-->  RenderObject (layout+paint, mutável, longa vida)
        ^                                                                        |
     Element (instância na árvore, gerencia o ciclo de vida) <-------------------+
```

Os três tipos de widget que criam render objects: `LeafRenderObjectWidget` (sem filhos), `SingleChildRenderObjectWidget` e `MultiChildRenderObjectWidget`.

### 8.2 RenderBox completo com layout e paint

Exemplo: um indicador de progresso circular desenhado diretamente, sem filhos.

```dart
class RingGauge extends LeafRenderObjectWidget {
  const RingGauge({super.key, required this.value, this.color = const Color(0xFF2196F3)});
  final double value; // 0..1
  final Color color;

  @override
  RenderObject createRenderObject(BuildContext context) => RenderRingGauge(value, color);

  @override
  void updateRenderObject(BuildContext context, RenderRingGauge r) =>
      r..value = value..color = color; // os setters decidem o que invalidar
}

class RenderRingGauge extends RenderBox {
  RenderRingGauge(this._value, this._color);
  double _value;
  Color _color;

  set value(double v) {
    if (v == _value) return;
    _value = v;
    markNeedsPaint(); // só repinta; não refaz layout
  }

  set color(Color c) {
    if (c == _color) return;
    _color = c;
    markNeedsPaint();
  }

  @override
  void performLayout() => size = constraints.constrain(const Size.square(48));

  @override
  bool get isRepaintBoundary => true; // layer própria: repaint isolado

  @override
  void paint(PaintingContext context, Offset offset) {
    final rect = (offset & size).deflate(5);
    final p = Paint()..style = PaintingStyle.stroke..strokeWidth = 10..strokeCap = StrokeCap.round;
    context.canvas
      ..drawArc(rect, 0, 2 * math.pi, false, p..color = _color.withValues(alpha: 0.2))
      ..drawArc(rect, -math.pi / 2, 2 * math.pi * _value.clamp(0, 1), false, p..color = _color);
  }

  @override
  void describeSemanticsConfiguration(SemanticsConfiguration config) {
    super.describeSemanticsConfiguration(config);
    config..isSemanticBoundary = true..value = '${(_value * 100).round()}%';
  }
}
```

Regras de ouro:

1. **Constraints sobem a árvore? Não: descem. Tamanhos sobem.** O pai passa `BoxConstraints`; o filho escolhe um `size` dentro delas e o pai posiciona.
2. Em `performLayout`, defina `size` **sempre**. Quem muda propriedades que afetam tamanho chama `markNeedsLayout`; as que afetam só pixels, `markNeedsPaint`.
3. Setter com `if (novo == antigo) return;` evita invalidar à toa.
4. `sizedByParent` = true e `performResize()` quando o tamanho depende só das constraints (otimização de layout).
5. Em debug, use `debugPaintSizeEnabled`/`debugDumpRenderTree()` para inspecionar.

### Mini-projeto: RenderBox de barra de progresso

**Objetivo**: um `RenderBox` que depende de constraints (largura flexível, altura fixa), invalida só o necessário e é animado por fora.

```dart
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';

class ProgressBar extends LeafRenderObjectWidget {
  const ProgressBar({super.key, required this.value, this.height = 12,
      this.color = const Color(0xFF4CAF50)});
  final double value;   // 0..1
  final double height;  // afeta layout
  final Color color;    // afeta só paint

  @override
  RenderObject createRenderObject(BuildContext c) => RenderProgressBar(value, height, color);

  @override
  void updateRenderObject(BuildContext c, RenderProgressBar r) =>
      r..value = value..barHeight = height..color = color;
}

class RenderProgressBar extends RenderBox {
  RenderProgressBar(this._value, this._height, this._color);
  double _value, _height;
  Color _color;

  set value(double v) {
    if (v == _value) return;
    _value = v;
    markNeedsPaint();
  }

  set barHeight(double h) {
    if (h == _height) return;
    _height = h;
    markNeedsLayout(); // tamanho mudou: precisa de novo layout (e paint em seguida)
  }

  set color(Color c) {
    if (c == _color) return;
    _color = c;
    markNeedsPaint();
  }

  @override
  void performLayout() {
    // Largura: ocupa o que o pai permitir (200 se ilimitado). Altura: a configurada.
    final w = constraints.hasBoundedWidth ? constraints.maxWidth : 200.0;
    size = constraints.constrain(Size(w, _height));
  }

  @override
  bool get isRepaintBoundary => true;

  @override
  void paint(PaintingContext context, Offset offset) {
    final r = Radius.circular(size.height / 2);
    final canvas = context.canvas;
    final trilho = RRect.fromRectAndRadius(offset & size, r);
    canvas.drawRRect(trilho, Paint()..color = _color.withValues(alpha: 0.2));
    final w = size.width * _value.clamp(0.0, 1.0);
    if (w > 0) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(offset & Size(w, size.height), r),
        Paint()..color = _color,
      );
    }
  }
}

void main() => runApp(MaterialApp(
      home: Scaffold(
        body: Padding(
          padding: const EdgeInsets.all(24),
          child: Center(
            child: TweenAnimationBuilder<double>(
              tween: Tween(begin: 0, end: 1),
              duration: const Duration(seconds: 4),
              builder: (_, v, __) => ProgressBar(value: v),
            ),
          ),
        ),
      ),
    ));
```

**Como rodar**: `flutter run` em qualquer alvo.

**O que observar**: ligue o "Highlight repaints" do DevTools e `debugPaintSizeEnabled = true`: só a barra repinta (por ser repaint boundary) e o `size` respeita a largura do pai. Troque `height` via `setState` e veja `markNeedsLayout` entrar em ação com `debugDumpRenderTree()`.

### 8.3 Filhos, parentData e hit testing

Com filhos, a receita é: um `ParentData` próprio (`class RadialParentData extends ContainerBoxParentData<RenderBox> {}`), o render object com os mixins `ContainerRenderObjectMixin<RenderBox, RadialParentData>` e `RenderBoxContainerDefaultsMixin<RenderBox, RadialParentData>`, `setupParentData` atribuindo o ParentData, `performLayout` percorrendo `firstChild` e `childParentData.nextSibling` com `child.layout(constraints, parentUsesSize: true)` e gravando `parentData.offset`, e por fim `defaultPaint(context, offset)` e `defaultHitTestChildren(result, position: position)`. O widget herda de `MultiChildRenderObjectWidget`.

Observações:

- `parentUsesSize: true` avisa que o pai depende do tamanho do filho (se o filho mudar de tamanho, o pai refaz layout). Sem isso, o filho vira **relayout boundary**, uma otimização importante.
- Hit testing: `hitTestSelf` decide se o próprio objeto aceita toque (`true` captura); `hitTestChildren` percorre filhos do último para o primeiro (o de cima recebe antes). Para eventos, implemente `handleEvent(PointerEvent, BoxHitTestEntry)`.

## 9. Custom embedder API

### 9.1 Conceito

A **Embedder API** (`embedder.h`, C) permite hospedar a engine em qualquer ambiente que forneça: uma superfície de renderização, uma thread/loop principal, entrada e um lugar onde viver os **assets** e o **AOT snapshot**. O embedder:

1. Inicializa a engine com `FlutterEngineRun`, passando `FlutterRendererConfig` (OpenGL, Software, Metal, Vulkan), `FlutterProjectArgs` (caminhos de assets e do `icudtl.dat`, `aot_data` ou `kernel`) e callbacks.
2. Informa o tamanho da janela com `FlutterEngineSendWindowMetricsEvent`.
3. Encaminha eventos de ponteiro, teclado e texto (`FlutterEngineSendPointerEvent`, etc.).
4. Responde às mensagens de platform channels via `FlutterEngineSendPlatformMessage` e o callback `platform_message_callback`.
5. Gerencia `FlutterTaskRunnerDescription` quando quer controlar em quais threads rodam os runners.

Pré-requisitos de runtime: o **bundle do app** (`flutter_assets`), o **`icudtl.dat`** (dados ICU), e em release o **AOT** (`app.so`).

### 9.2 Esboço em C

Esboço **ilustrativo** (o formato exato de structs e campos depende da versão do `embedder.h`; use o header que acompanha a engine que você compilou). O renderer de **software** é o caminho mais simples para um primeiro experimento, pois dispensa contexto GL.

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "embedder.h"   /* gerado pelo build da engine; confira o caminho */

/* Chamado pela engine com o frame pronto (renderer de software). */
static bool on_present(void* user_data, const void* allocation,
                       size_t row_bytes, size_t height) {
  /* Copie allocation (RGBA/BGRA, row_bytes * height) para seu framebuffer
     ou display. Retorne true se apresentou. */
  (void)user_data; (void)allocation; (void)row_bytes; (void)height;
  return true;
}

int main(int argc, char** argv) {
  FlutterRendererConfig renderer = {0};
  renderer.type = kSoftware;
  renderer.software.struct_size = sizeof(FlutterSoftwareRendererConfig);
  renderer.software.surface_present_callback = on_present;

  FlutterProjectArgs args = {0};
  args.struct_size = sizeof(FlutterProjectArgs);
  args.assets_path = "build/flutter_assets";
  args.icu_data_path = "icudtl.dat";
  /* Em release: configure o AOT (ver FlutterEngineCreateAOTData e args.aot_data) */

  FlutterEngine engine = NULL;
  FlutterEngineResult r = FlutterEngineRun(
      FLUTTER_ENGINE_VERSION, &renderer, &args, /*user_data=*/NULL, &engine);
  if (r != kSuccess || engine == NULL) {
    fprintf(stderr, "Falha ao iniciar a engine: %d\n", (int)r);
    return 1;
  }

  /* Informe o tamanho da "tela" para a engine começar a renderizar. */
  FlutterWindowMetricsEvent metrics = {0};
  metrics.struct_size = sizeof(FlutterWindowMetricsEvent);
  metrics.width = 800;
  metrics.height = 480;
  metrics.pixel_ratio = 1.0;
  FlutterEngineSendWindowMetricsEvent(engine, &metrics);

  /* Loop principal do seu SO/placa: processa entrada, repassa eventos,
     e mantém o processo vivo. */
  for (;;) {
    /* ex.: ler touch, montar FlutterPointerEvent e enviar: */
    /* FlutterEngineSendPointerEvent(engine, &ev, 1); */
    /* dormir/esperar eventos do SO */
  }

  FlutterEngineShutdown(engine);
  return 0;
}
```

Elementos que o esboço omite e que **um embedder real precisa**: task runners customizados e `post_task_callback`, tratamento de vsync (`vsync_callback`, para sincronizar frames com a tela), `platform_message_callback` e canais padrão (`flutter/platform`, `flutter/textinput`, `flutter/keyevent`/`keyboard`, `flutter/lifecycle`), clipboard, acessibilidade, resolução de locale e sistema de plugins.

Uma mensagem de platform channel vai do `MethodChannel` Dart ao `platform_message_callback` do embedder (thread de plataforma), que responde com `FlutterEngineSendPlatformMessageResponse`.

### Mini-projeto: Embedder "hello" em C++

**Objetivo**: um programa C++ que sobe a engine com renderer de software, conta quantos frames ela entrega em 3 segundos e encerra. **É um esqueleto**: compila contra o `embedder.h` e a biblioteca da engine, mas você precisa obter esses artefatos (build da engine, seção 6, ou o zip `linux-x64-embedder` do storage de artefatos para o hash da seção 5.1; confira o caminho atual) e um `flutter_assets` compatível.

```cpp
// hello_embedder.cc
#include <atomic>
#include <chrono>
#include <cstdio>
#include <thread>
#include "embedder.h"  // do mesmo build/artefato da libflutter_engine

static std::atomic<int> g_frames{0};

// Chamado a cada frame pronto (renderer de software).
static bool OnPresent(void*, const void* /*pixels*/, size_t row_bytes, size_t height) {
  int n = ++g_frames;
  if (n == 1) std::printf("primeiro frame: %zu bytes por linha, %zu linhas\n", row_bytes, height);
  return true;  // aqui você copiaria os pixels para um framebuffer
}

int main(int argc, char** argv) {
  if (argc < 3) {
    std::fprintf(stderr, "uso: %s <flutter_assets> <icudtl.dat>\n", argv[0]);
    return 2;
  }

  FlutterRendererConfig renderer = {};
  renderer.type = kSoftware;
  renderer.software.struct_size = sizeof(FlutterSoftwareRendererConfig);
  renderer.software.surface_present_callback = OnPresent;

  FlutterProjectArgs args = {};
  args.struct_size = sizeof(FlutterProjectArgs);
  args.assets_path = argv[1];     // gerado por `flutter build bundle`
  args.icu_data_path = argv[2];   // icudtl.dat do pacote da engine
  // Sem aot_data, a engine precisa ser de debug (JIT) e o bundle conter kernel_blob.bin.

  FlutterEngine engine = nullptr;
  if (FlutterEngineRun(FLUTTER_ENGINE_VERSION, &renderer, &args, nullptr, &engine) != kSuccess) {
    std::fprintf(stderr, "FlutterEngineRun falhou\n");
    return 1;
  }

  FlutterWindowMetricsEvent m = {};
  m.struct_size = sizeof(m);
  m.width = 800;
  m.height = 480;
  m.pixel_ratio = 1.0;
  FlutterEngineSendWindowMetricsEvent(engine, &m);

  // Sem vsync customizado, a engine usa um timer interno: suficiente para o teste.
  std::this_thread::sleep_for(std::chrono::seconds(3));
  std::printf("frames em 3 s: %d\n", g_frames.load());

  FlutterEngineShutdown(engine);
  return 0;
}
```

```bash
# ENGINE_DIR contém embedder.h e libflutter_engine.so
g++ -std=c++17 hello_embedder.cc -I"$ENGINE_DIR" -L"$ENGINE_DIR" -lflutter_engine \
    -Wl,-rpath,"$ENGINE_DIR" -pthread -o hello_embedder

# Em um app Flutter qualquer (a engine usada deve casar com o hash do SDK):
flutter build bundle
./hello_embedder build/flutter_assets "$ENGINE_DIR/icudtl.dat"
```

**O que observar**: um app com animação contínua entrega dezenas de frames; um app parado entrega 1 ou 2, confirmando que a engine só agenda frames quando algo muda (seção 2.1). Se `FlutterEngineRun` falhar, o motivo mais comum é incompatibilidade entre engine, `flutter_assets` e modo (JIT vs AOT). O que falta para algo real: janela, vsync, entrada e texto (seção 9.3).

### 9.3 Entrada, texto e plataforma

| Aspecto | O que implementar |
|---|---|
| Ponteiro | Converter touch/mouse em `FlutterPointerEvent` (fase add/down/move/up/remove; device, posição, `timestamp`) |
| Teclado | Eventos físicos e lógicos de tecla, com o handshake de resposta (consumido ou não) |
| Texto/IME | Protocolo `flutter/textinput` por canal (JSON); implementar teclado virtual ou IME da plataforma |
| Vsync | Sem vsync correto, o frame pacing fica ruim (frames fora de sincronia com o display) |
| Semântica | `update_semantics_callback`; se ignorada, acessibilidade não funciona |
| Locale/tema | `FlutterEngineUpdateLocales`; brilho e escala de texto via canal `flutter/settings` |
| Lifecycle | `flutter/lifecycle` ou APIs de update de estado do app |

---

## 10. Quando vale mexer na engine

### 10.1 Matriz de decisão

| Necessidade | Primeira opção (barata) | Mexer na engine? |
|---|---|---|
| Efeito visual customizado | `CustomPainter`, `FragmentShader`, `RenderObject` | Não |
| Acesso a hardware/SO | Platform channel, FFI, plugin | Não |
| Código nativo pesado | FFI com C/C++/Rust | Não |
| App em plataforma sem suporte oficial | Embedder de terceiros (elinux, flutter-pi, tizen) | Talvez, só o embedder |
| Rodar em RTOS/hardware próprio | **Embedder próprio** (C API) | Embedder, não a engine inteira |
| Reduzir tamanho do binário | Obfuscate, split-debug-info, App Bundle, remover plugins | Raramente |
| Corrigir bug da engine que bloqueia o produto | Workaround; reportar issue e esperar patch | Só se não houver saída e o impacto justificar |
| Alterar comportamento do Skia/Impeller/texto/rasterização | Em geral inviável sem fork | Sim, com fork e time dedicado |
| Habilitar uma flag de engine desativada | `flutter build` com flags documentadas; configuração de projeto | Às vezes, sem fork |

Regra: **se a solução cabe numa camada acima da engine, fique nela.** Descer um nível troca flexibilidade por custo de manutenção permanente.

### 10.2 Custo real de manutenção

Mexer na engine significa assumir:

- **Build próprio**: infra de CI com máquinas potentes, cache (o build inicial leva horas) e armazenamento de artefatos.
- **Rebase a cada release** do Flutter (várias por ano; o canal `stable` também recebe hotfixes): cada upgrade pode conflitar com seus patches.
- **Divergência de API interna**: a engine não promete estabilidade para código interno (só para a Embedder API e `dart:ui` expostos ao framework). Seu patch pode quebrar sem aviso.
- **Perda de suporte upstream**: bugs reportados com engine modificada são frequentemente ignorados.
- **Conhecimento de nicho**: C++, build do Chromium/GN, Skia/Impeller, Dart VM. Poucas pessoas dominam; risco de "fator ônibus".
- **Testes**: sua suíte precisa cobrir o que a engine garantia (rasterização, texto, threads).
- **Segurança**: você passa a ser responsável por incorporar correções de dependências (Skia, ICU, libpng etc.).

Um bom teste: você tem pelo menos **2 engenheiros** dispostos a manter isso por **anos**, e um caso de negócio que cobre o custo? Se a resposta for "só para um experimento", faça a prova de conceito em branch, documente e descarte.

Alternativas frequentemente esquecidas: **contribuir upstream** (o patch vira de todos), **abrir issue com reprodução mínima**, usar **canal beta/main** temporariamente para pegar a correção, e **fixar uma versão** do Flutter até a correção chegar.

---

## 11. Projeto: Laboratório de performance

App Flutter que **mede** o que este capítulo descreve: tempos de frame por thread (UI e raster), startup até o primeiro frame, modo de compilação e, por script, tamanho do AOT. Gera um relatório em texto/JSON. Tudo é medição curta e verificável; nenhuma engine é compilada. Reaproveita as ideias dos mini-projetos de frames (seção 2) e tamanho (seção 4).

### 11.1 Estrutura

```text
perf_lab/
  lib/
    main.dart               UI, cargas de trabalho e botões
    probes/frame_probe.dart coleta FrameTiming e calcula percentis
    probes/startup_probe.dart main() até o primeiro frame
    report.dart             modelo do relatório (JSON e texto)
  tool/measure_size.sh      build debug x release e tamanho dos binários
```

### 11.2 Sondas

```dart
// lib/probes/frame_probe.dart
import 'dart:ui' show FrameTiming;
import 'package:flutter/scheduler.dart';

class FrameStats {
  FrameStats(this.frames, this.buildP50, this.buildP95, this.rasterP50, this.rasterP95, this.jank);
  final int frames, jank;
  final double buildP50, buildP95, rasterP50, rasterP95; // ms
  Map<String, Object> toJson() => {
        'frames': frames, 'jank': jank,
        'build_ms': {'p50': buildP50, 'p95': buildP95},
        'raster_ms': {'p50': rasterP50, 'p95': rasterP95},
      };
}

class FrameProbe {
  final _build = <int>[], _raster = <int>[];
  int _jank = 0;
  final double budgetMs;
  FrameProbe({this.budgetMs = 16.7});

  void start() {
    _build.clear(); _raster.clear(); _jank = 0;
    SchedulerBinding.instance.addTimingsCallback(_onTimings);
  }

  void _onTimings(List<FrameTiming> ts) {
    for (final t in ts) {
      _build.add(t.buildDuration.inMicroseconds);
      _raster.add(t.rasterDuration.inMicroseconds);
      // Jank: a thread mais lenta estourou o orçamento do frame.
      final worst = t.buildDuration > t.rasterDuration ? t.buildDuration : t.rasterDuration;
      if (worst.inMicroseconds / 1000 > budgetMs) _jank++;
    }
  }

  FrameStats stop() {
    SchedulerBinding.instance.removeTimingsCallback(_onTimings);
    return FrameStats(_build.length, _pct(_build, .5), _pct(_build, .95),
        _pct(_raster, .5), _pct(_raster, .95), _jank);
  }

  static double _pct(List<int> v, double p) {
    if (v.isEmpty) return 0;
    final s = [...v]..sort();
    return s[((s.length - 1) * p).round()] / 1000;
  }
}
```

```dart
// lib/probes/startup_probe.dart
import 'package:flutter/widgets.dart';

/// Mede de main() até o fim do primeiro frame. Não inclui o boot da engine e da VM
/// (isso acontece antes de main); para isso use `flutter run --trace-startup`.
class StartupProbe {
  static final _t0 = Stopwatch();
  static double? firstFrameMs;

  static void begin() => _t0.start(); // primeira linha de main()

  static void watchFirstFrame() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      firstFrameMs ??= _t0.elapsedMicroseconds / 1000;
    });
  }
}
```

```dart
// lib/report.dart
import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'probes/frame_probe.dart';
import 'probes/startup_probe.dart';

String buildMode() => kReleaseMode ? 'release (AOT)' : kProfileMode ? 'profile (AOT)' : 'debug (JIT)';

Map<String, Object?> buildReport(String cenario, FrameStats s) => {
      'modo': buildMode(),
      'cenario': cenario,
      'startup_ate_primeiro_frame_ms': StartupProbe.firstFrameMs,
      'frames': s.toJson(),
      'aviso': kDebugMode ? 'debug: números não representam produção' : null,
    };

String reportAsText(Map<String, Object?> r) => const JsonEncoder.withIndent('  ').convert(r);
```

### 11.3 UI e cargas de trabalho

```dart
// lib/main.dart
import 'dart:async';
import 'dart:isolate';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'probes/frame_probe.dart';
import 'probes/startup_probe.dart';
import 'report.dart';

void main() {
  StartupProbe.begin();
  runApp(const LabApp());
  StartupProbe.watchFirstFrame();
}

class LabApp extends StatelessWidget {
  const LabApp({super.key});
  @override
  Widget build(BuildContext context) =>
      const MaterialApp(debugShowCheckedModeBanner: false, home: LabPage());
}

class LabPage extends StatefulWidget {
  const LabPage({super.key});
  @override
  State<LabPage> createState() => _LabPageState();
}

class _LabPageState extends State<LabPage> with SingleTickerProviderStateMixin {
  late final _anim = AnimationController(vsync: this, duration: const Duration(seconds: 2))..repeat();
  final _probe = FrameProbe();
  bool slowBuild = false, layers = false, isolate = false, medindo = false;
  String relatorio = 'Ative uma carga e toque em "Medir 5 s".';

  @override
  void dispose() { _anim.dispose(); super.dispose(); }

  // Cenário atual como texto, para rotular o relatório.
  String get cenario => [
        if (slowBuild) 'build-lento',
        if (layers) 'saveLayer',
        if (isolate) 'isolate',
        if (!slowBuild && !layers && !isolate) 'baseline',
      ].join('+');

  Future<void> medir() async {
    setState(() => medindo = true);
    _probe.start();
    final carga = isolate ? Isolate.run(() => _fib(36)) : Future<int>.value(0);
    await Future.wait([carga, Future<void>.delayed(const Duration(seconds: 5))]);
    final texto = reportAsText(buildReport(cenario, _probe.stop()));
    debugPrint('LAB_REPORT $texto'); // fácil de filtrar em `flutter logs`
    await Clipboard.setData(ClipboardData(text: texto));
    if (mounted) setState(() { relatorio = texto; medindo = false; });
  }

  static int _fib(int n) => n < 2 ? n : _fib(n - 1) + _fib(n - 2);

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: Text('Lab: ${buildMode()}')),
        body: ListView(padding: const EdgeInsets.all(12), children: [
          SwitchListTile(title: const Text('build lento (UI, 20 ms)'), value: slowBuild,
              onChanged: (v) => setState(() => slowBuild = v)),
          SwitchListTile(title: const Text('muitas camadas (raster)'), value: layers,
              onChanged: (v) => setState(() => layers = v)),
          SwitchListTile(title: const Text('fib(36) em Isolate.run'), value: isolate,
              onChanged: (v) => setState(() => isolate = v)),
          FilledButton(onPressed: medindo ? null : medir, child: Text(medindo ? 'Medindo...' : 'Medir 5 s')),
          SizedBox(
            height: 220,
            child: AnimatedBuilder(
              animation: _anim,
              builder: (_, __) {
                if (slowBuild) {
                  final sw = Stopwatch()..start();
                  while (sw.elapsedMilliseconds < 20) {}
                }
                return Wrap(children: [
                  for (var i = 0; i < (layers ? 60 : 3); i++)
                    Opacity(
                      opacity: 0.4 + 0.6 * _anim.value,
                      child: Container(
                        width: 60, height: 60, margin: const EdgeInsets.all(4),
                        decoration: BoxDecoration(color: Colors.teal,
                            borderRadius: BorderRadius.circular(10),
                            boxShadow: const [BoxShadow(blurRadius: 20)]),
                      ),
                    ),
                ]);
              },
            ),
          ),
          SelectableText(relatorio, style: const TextStyle(fontFamily: 'monospace')),
        ]),
      );
}
```

### 11.4 Script de tamanho

```bash
#!/usr/bin/env bash
# tool/measure_size.sh  (Git Bash/Linux/macOS; precisa de Android SDK e unzip)
set -euo pipefail

build() { # $1=modo $2=flag extra
  flutter build apk "--$1" --target-platform android-arm64 $2 >/dev/null
  local apk=build/app/outputs/flutter-apk/app-$1.apk
  echo "== $1: $(du -k "$apk" | cut -f1) KB (APK total)"
  # Biblioteca do app (AOT em release/profile) e da engine dentro do APK.
  unzip -l "$apk" | grep -E 'lib/arm64-v8a/lib(app|flutter)\.so|kernel_blob.bin|isolate_snapshot_data' \
    | awk '{printf "   %10d bytes  %s\n", $1, $4}' || true
}

build debug ""
build release ""
build release "--obfuscate --split-debug-info=build/symbols"
echo "Detalhe por pacote/biblioteca: adicione --analyze-size e abra o JSON no DevTools > App Size."
```

### 11.5 Rodando e lendo o resultado

1. Crie o app (`flutter create perf_lab`), copie os arquivos acima para `lib/` e `tool/` e rode `flutter pub get`.
2. Meça em **profile** em aparelho real: `flutter run --profile`. Para cada cenário, ative as chaves, toque em "Medir 5 s" e anote o JSON (também vai para a área de transferência e para o log com o prefixo `LAB_REPORT`).
3. Repita em debug (`flutter run`) para ver a distorção do JIT, e compare.
4. Rode `bash tool/measure_size.sh` e compare debug, release e release ofuscado.

Leitura esperada (os valores variam por aparelho; o padrão é o que importa):

| Cenário | Onde aparece | Conclusão |
|---|---|---|
| baseline | `build_ms` e `raster_ms` baixos, `jank` perto de 0 | App ocioso/animação leve cabe no orçamento |
| build-lento | `build_ms.p50` ~20 ms, `raster_ms` normal | Gargalo na UI thread (Dart) |
| saveLayer | `raster_ms` alto, `build_ms` normal | Gargalo na raster thread (cena cara) |
| isolate | `build_ms` e `jank` parecidos com o baseline | Trabalho pesado fora da UI thread não gera jank |
| debug vs profile | p95 muito maior em debug | Nunca meça performance em JIT |
| debug vs release (tamanho) | APK debug traz Kernel e a engine JIT; release traz `libapp.so` AOT | JIT x AOT na prática |

Limitações honestas: `StartupProbe` mede de `main()` ao primeiro frame, não o boot do processo; o jank é uma aproximação por thread (o critério oficial considera o `totalSpan`); poucos frames em 5 s dão percentis ruidosos. Para startup completo, use `flutter run --profile --trace-startup` e leia `build/start_up_info.json`.

---

## 12. Erros comuns

| Erro | Consequência | Correção |
|---|---|---|
| Medir performance em modo debug (JIT) | Conclusões erradas sobre jank | Medir em `profile` em aparelho real |
| Misturar framework de uma versão com engine de outra | Crashes e comportamento estranho | Respeitar `engine.version` |
| Compilar engine local sem a engine do host | `flutter run` falha ou usa artefato errado | Configurar alvo e host |
| Esquecer `@pragma('vm:entry-point')` em callbacks nativos | Função removida pelo tree shaking; callback falha só em release | Anotar entrypoints |
| Loop infinito de microtasks | UI congelada | Ceder ao event loop (`Future(() {})`/`Timer.run`) |
| Trabalho pesado no isolate da UI | Jank na UI thread | `Isolate.run` ou FFI |
| `saveLayer`/`BackdropFilter`/`Opacity` em excesso | Jank na raster thread | Reduzir camadas, `RepaintBoundary`, rever efeitos |
| `RenderObject` sem `markNeedsLayout`/`markNeedsPaint` nos setters | Widget não atualiza | Invalidar no setter correto |
| Esquecer `parentUsesSize` quando o pai depende do filho | Layout desatualizado | Passar `parentUsesSize: true` |
| Implementar `performLayout` sem definir `size` | Assert em debug | Sempre atribuir `size` |
| Assumir que todo plugin funciona em Linux embarcado | Falta de implementação em runtime | Mapear plugins antes de escolher o alvo |
| Usar Flutter para tela crítica de segurança veicular | Risco de segurança e conformidade | Manter funções críticas em caminho certificado |
| Embedder sem vsync | Frame pacing ruim, tearing | Implementar `vsync_callback` |
| Fork "temporário" da engine que vira permanente | Dívida técnica crescente | Plano de upstream ou descarte desde o início |

---

## 13. Resumo

- O Flutter é três camadas: **framework (Dart)**, **engine (C++)** e **embedder (por plataforma)**. A engine é agnóstica de plataforma; o embedder a liga ao SO.
- A engine usa task runners: **platform**, **UI**, **raster** e **IO**. Jank pode estar na UI thread (Dart) ou na raster thread (cena cara).
- O frame nasce no vsync: `PlatformDispatcher` -> `SchedulerBinding` (transient, persistent, post-frame callbacks) -> `Scene` -> **layer tree** -> raster (Skia ou Impeller).
- **Impeller** pré-compila shaders para evitar jank; use `FragmentProgram` para efeitos próprios sem tocar na engine.
- A **Dart VM** roda isolates com heap próprio, GC geracional e um event loop (microtasks antes de eventos). Trabalho pesado vai para outro isolate.
- **JIT** (debug) dá hot reload; **AOT** (release) dá desempenho e é obrigatório no iOS. **Snapshots** e **tree shaking** definem tamanho e o que existe em runtime (sem reflexão; use `@pragma('vm:entry-point')` quando necessário).
- `engine.version` fixa a engine esperada pelo framework; o `flutter_tools` baixa artefatos prontos e orquestra o build.
- Compilar engine própria envolve `gclient`, `gn` e `ninja`, exige alvo **e** host, e é longo e frágil: **confira a documentação atual**.
- Flutter embarcado: embedder GTK, **flutter-elinux**, **flutter-pi**, Android Automotive, TVs. O gargalo costuma ser **cobertura de plugins**, não a UI.
- `RenderObject` próprio é a ferramenta para layout/paint sob medida: setters invalidam o mínimo (`markNeedsPaint` x `markNeedsLayout`), definem `size` em `performLayout` e cuidam de intrinsics, hit testing e semântica.
- A **Embedder API** em C permite hospedar a engine em qualquer ambiente, mas exige vsync, entrada, texto, semântica e plugins.
- Regra de ouro: **só mexa na engine quando nenhuma camada acima resolver**, com equipe e orçamento para manter o fork por anos. Antes disso: plugin, FFI, shader, RenderObject, embedder de terceiros, contribuição upstream.

Checklist antes de decidir:

- [ ] O problema não se resolve com `CustomPainter`, `FragmentShader`, `RenderObject`, plugin ou FFI?
- [ ] Existe embedder de terceiros ativo para a plataforma-alvo?
- [ ] Os plugins necessários têm implementação para o alvo?
- [ ] Há pelo menos duas pessoas capazes de manter o fork da engine?
- [ ] Há CI para reconstruir a engine a cada release do Flutter adotada?
- [ ] O patch pode ser contribuído upstream?
- [ ] Framework e engine coincidem com `engine.version`?
- [ ] Performance foi medida em modo profile em hardware real?
- [ ] Funções críticas de segurança (automotivo, industrial) estão fora do Flutter?
