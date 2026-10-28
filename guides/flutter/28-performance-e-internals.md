# Performance e Internals do Flutter – Guia de Referência

## Índice

- [1. Como o Flutter renderiza](#1-como-o-flutter-renderiza)
- [2. As três árvores: Widget, Element e RenderObject](#2-as-três-árvores-widget-element-e-renderobject)
- [3. Pipeline de frame](#3-pipeline-de-frame)
- [4. Skia e Impeller](#4-skia-e-impeller)
- [5. Frame budget e jank](#5-frame-budget-e-jank)
- [6. Otimizando rebuilds](#6-otimizando-rebuilds)
  - [Mini-projeto: Rebuilds com e sem const](#mini-projeto-rebuilds-com-e-sem-const)
- [7. Keys](#7-keys)
  - [Mini-projeto: O estado que escorrega sem keys](#mini-projeto-o-estado-que-escorrega-sem-keys)
- [8. RepaintBoundary e camadas](#8-repaintboundary-e-camadas)
  - [Mini-projeto: Repaint isolado com RepaintBoundary](#mini-projeto-repaint-isolado-com-repaintboundary)
- [9. Listas grandes e lazy loading](#9-listas-grandes-e-lazy-loading)
  - [Mini-projeto: Lista lazy vs lista completa](#mini-projeto-lista-lazy-vs-lista-completa)
- [10. Imagens e cache](#10-imagens-e-cache)
- [11. Isolates e trabalho pesado](#11-isolates-e-trabalho-pesado)
  - [Mini-projeto: Tarefa pesada sem travar a UI](#mini-projeto-tarefa-pesada-sem-travar-a-ui)
- [12. DevTools: Performance, CPU e Memory](#12-devtools-performance-cpu-e-memory)
- [13. Memory leaks](#13-memory-leaks)
- [14. CustomPainter](#14-custompainter)
  - [Mini-projeto: Relógio analógico com repaint sem rebuild](#mini-projeto-relógio-analógico-com-repaint-sem-rebuild)
- [15. RenderObjects customizados](#15-renderobjects-customizados)
- [16. Projeto: Monitor de sensores em tempo real](#16-projeto-monitor-de-sensores-em-tempo-real)
- [17. Erros comuns](#17-erros-comuns)
- [18. Checklist de profiling](#18-checklist-de-profiling)

---

## 1. Como o Flutter renderiza

O Flutter não usa componentes nativos da plataforma: ele **desenha cada pixel** em um canvas próprio, controlado por seu motor (Engine, em C++). Isso dá consistência visual e controle de performance, mas também significa que você é responsável por não desperdiçar trabalho por frame.

Camadas da arquitetura:

| Camada | Conteúdo | Linguagem |
|---|---|---|
| Framework | Widgets, Material/Cupertino, rendering, animation, gestures | Dart |
| Engine | Skia/Impeller, Dart VM, text layout, plataforma | C++ |
| Embedder | Integração com Android, iOS, web, desktop | Nativa |

Princípio de performance: **fazer menos trabalho por frame**. Reconstruir menos widgets, relayoutar menos nós, repintar menos área, compor menos camadas e jamais bloquear a thread de UI.

---

## 2. As três árvores: Widget, Element e RenderObject

| Árvore | Papel | Vida útil | Custo de criar |
|---|---|---|---|
| **Widget** | Descrição imutável da configuração | Efêmera (recriada a cada build) | Muito baixo |
| **Element** | Instância viva na árvore; guarda `State`, liga Widget a RenderObject | Longa (reutilizada se `runtimeType` e `key` casam) | Médio |
| **RenderObject** | Faz layout, pintura e hit testing | Longa | Alto |

Widgets são baratos de propósito: `build()` pode ser chamado a cada frame. O Flutter compara o novo widget com o antigo no mesmo ponto da árvore:

- Se `Widget.canUpdate(old, new)` (mesmo `runtimeType` e mesma `key`), o **Element é reaproveitado** e apenas atualizado com a nova configuração.
- Caso contrário, o Element e a subárvore são descartados e recriados (perde estado e custa caro).

```dart
// Simplificação do que o framework faz
static bool canUpdate(Widget oldWidget, Widget newWidget) {
  return oldWidget.runtimeType == newWidget.runtimeType &&
      oldWidget.key == newWidget.key;
}
```

Tipos de Element e seus widgets:

| Widget | Element | Cria RenderObject? |
|---|---|---|
| `StatelessWidget` | `StatelessElement` | Não |
| `StatefulWidget` | `StatefulElement` | Não |
| `InheritedWidget` | `InheritedElement` | Não |
| `RenderObjectWidget` (Padding, Opacity, Text...) | `RenderObjectElement` | Sim |

Por isso `Container`, `Center` e seus similares são apenas composição: o trabalho real ocorre nos RenderObjects (`RenderPadding`, `RenderFlex`, `RenderParagraph`).

### 2.1 Constraints sobem, tamanhos descem

Regra de layout em uma frase: **o pai passa constraints ao filho, o filho escolhe um tamanho dentro delas, o pai o posiciona**. Layout é O(n) em geral porque cada nó é visitado uma vez; relayout de um nó propaga-se até o próximo *relayout boundary* (nó cujo tamanho não depende do filho, como widgets com tamanho fixo).

---

## 3. Pipeline de frame

A cada vsync, o Flutter executa fases em ordem:

| Fase | Thread | O que faz | Custo típico |
|---|---|---|---|
| Animation/Ticker | UI | Avança animações, callbacks de tick | Baixo |
| **Build** | UI | Executa `build()` de widgets "sujos" | Proporcional a widgets reconstruídos |
| **Layout** | UI | Calcula tamanho e posição dos RenderObjects | Proporcional a nós relayoutados |
| **Paint** | UI | Gera a display list/camadas (comandos de desenho) | Proporcional à área repintada |
| **Compositing** | UI | Monta a árvore de camadas e a envia | Baixo a médio |
| **Raster** | Raster (GPU) | Converte a árvore de camadas em pixels | Depende de efeitos e shaders |

Observações:

- Build, layout, paint e compositing acontecem na **UI thread** (isolate principal). Raster acontece na **raster thread**, separada.
- Um frame precisa que **ambas** terminem dentro do orçamento. UI thread lenta = jank por Dart; raster thread lenta = jank por GPU (muitas camadas, `saveLayer`, sombras caras).
- `setState` apenas marca o Element como sujo e agenda um frame; o `build` real ocorre na próxima fase de build.

Para agendar trabalho depois do frame atual use `WidgetsBinding.instance.addPostFrameCallback`.

Não chame `setState` dentro de `build`, nem force `markNeedsLayout` em cascata: isso gera frames extras.

---

## 4. Skia e Impeller

**Impeller** é o renderer moderno do Flutter, substituindo o Skia como padrão em iOS e Android (versões 3.x recentes). Ele pré-compila shaders no build do engine, eliminando o **jank de compilação de shader** na primeira vez que uma animação aparecia.

| Aspecto | Skia | Impeller |
|---|---|---|
| Shaders | Compilados em runtime (primeira execução trava) | Pré-compilados no build |
| Jank de primeira animação | Possível ("shader compilation jank") | Praticamente eliminado |
| APIs gráficas | OpenGL ES, Vulkan, Metal | Metal (iOS), Vulkan e GLES (Android) |
| Previsibilidade | Variável | Alta |
| Aquecimento (`SkSL warmup`) | Necessário em apps sensíveis | Desnecessário |

Pontos práticos:

- Em versões onde Impeller é padrão, nada precisa ser feito. Confira o estado atual na documentação da sua versão do Flutter.
- Para alternar durante testes: `flutter run --enable-impeller` ou `--no-enable-impeller` (no Android, a meta-data `io.flutter.embedding.android.EnableImpeller` no `AndroidManifest.xml`).
- Se um efeito se comporta diferente, compare os dois renderers e reporte o bug; não construa workaround permanente sem necessidade.
- Shaders customizados (`FragmentProgram`) precisam ser compatíveis com o formato aceito pelo Impeller. Declare-os em `pubspec.yaml`:

```yaml
flutter:
  shaders:
    - shaders/ripple.frag
```

- Web e desktop usam caminhos próprios (CanvasKit/Skwasm na web); meça separadamente.

---

## 5. Frame budget e jank

O orçamento por frame é `1000 ms / taxa de atualização`:

| Taxa | Orçamento total | Alvo prático por thread |
|---|---|---|
| 60 Hz | 16,6 ms | ~8 ms de UI e ~8 ms de raster |
| 90 Hz | 11,1 ms | ~5 ms cada |
| 120 Hz | 8,3 ms | ~4 ms cada |

Sobrar folga importa: um frame que usa 15 ms em 60 Hz passa no teste, mas qualquer variação causa jank em aparelhos modestos.

**Jank** é um frame que estoura o orçamento e é perdido (ou entregue atrasado). O usuário percebe como travadas em rolagem e animações. Classificação:

| Sintoma | Causa provável | Onde investigar |
|---|---|---|
| UI thread vermelha | `build` pesado, JSON parse, loops, layout complexo | Aba CPU Profiler, Performance |
| Raster thread vermelha | `saveLayer`, `Opacity`, clip anti-aliased, sombras, blur, imagens grandes | Performance overlay, "Raster cache" |
| Travada só na primeira vez | Compilação de shader (Skia), decodificação de imagem | Trocar para Impeller, pré-decodificar imagens |
| Travadas periódicas | Garbage collection, timers, polling | Memory, Timeline |
| Rolagem inconsistente | Itens de lista caros, imagens sem `cacheWidth` | Perfil durante scroll |

Meça sempre em **modo profile**, em **dispositivo real** e de preferência **modesto**. Debug mode é muito mais lento e distorce tudo; emulador não representa GPU real.

```bash
flutter run --profile
```

Ativar overlay de performance no código:

```dart
MaterialApp(
  showPerformanceOverlay: true, // gráficos de UI e raster no topo
  home: const HomePage(),
);
```

As barras mostram duas séries (UI em cima, raster embaixo); barras que cruzam a linha verde indicam frame perdido.

Para medir por código, use `SchedulerBinding.instance.addTimingsCallback` (recebe `FrameTiming` com `buildDuration` e `rasterDuration`) e, em produção, envie dados agregados (percentis, contagem de frames lentos) ao seu monitoramento.

---

## 6. Otimizando rebuilds

Regra de ouro: **reconstruir só o necessário e o mais baixo possível na árvore**.

### 6.1 const

Um widget `const` é criado uma única vez em tempo de compilação e, por ser **idêntico** ao anterior, o framework **pula** o rebuild daquela subárvore.

```dart
class Header extends StatelessWidget {
  const Header({super.key});

  @override
  Widget build(BuildContext context) {
    return const Padding(
      padding: EdgeInsets.all(16),
      child: Row(
        children: [
          Icon(Icons.shield),
          SizedBox(width: 8),
          Text('Painel'),
        ],
      ),
    );
  }
}
```

Habilite lints para não esquecer: `prefer_const_constructors`, `prefer_const_literals_to_create_immutables` e `prefer_const_declarations` em `analysis_options.yaml`.

### 6.2 Empurrar o estado para baixo

Errado: `setState` no topo reconstrói tudo, inclusive subárvores caras que não mudaram.

Correto: isole a parte que muda em um widget próprio.

```dart
class Good extends StatelessWidget {
  const Good({super.key});

  @override
  Widget build(BuildContext context) {
    return const Column(
      children: [
        ExpensiveHeader(),
        CounterSection(), // só ele tem estado
        ExpensiveList(),
      ],
    );
  }
}

class CounterSection extends StatefulWidget {
  const CounterSection({super.key});
  @override
  State<CounterSection> createState() => _CounterSectionState();
}

class _CounterSectionState extends State<CounterSection> {
  int counter = 0;

  @override
  Widget build(BuildContext context) {
    return Column(children: [
      Text('$counter'),
      ElevatedButton(
        onPressed: () => setState(() => counter++),
        child: const Text('+'),
      ),
    ]);
  }
}
```

### 6.3 Classes em vez de métodos auxiliares

Um método `Widget _buildX()` **não** cria fronteira de rebuild: ele roda sempre que o pai reconstrói. Uma classe `StatelessWidget` com `const` permite que o framework pule a subárvore.

| Técnica | Pula rebuild? | Observação |
|---|---|---|
| `Widget _buildFoo()` | Não | Apenas organiza código |
| `class Foo extends StatelessWidget` sem const | Parcial | Reexecuta `build` se o pai reconstruir |
| `const Foo()` | Sim | Melhor caso |
| `child` passado ao builder | Sim | Ver seção 6.4 |

### 6.4 Parâmetro child de builders

Widgets como `AnimatedBuilder`, `ValueListenableBuilder` e `Consumer` aceitam um `child` que **não é reconstruído** a cada mudança.

```dart
ValueListenableBuilder<int>(
  valueListenable: counter,
  child: const HeavySubtree(), // construído uma vez
  builder: (context, value, child) {
    return Row(children: [Text('$value'), child!]);
  },
);
```

### 6.5 Selecionar apenas o que importa

Com gerenciadores de estado, assine só o campo necessário para não reconstruir por mudanças irrelevantes.

```dart
// provider
final name = context.select<UserModel, String>((u) => u.name);

// Riverpod
final name = ref.watch(userProvider.select((u) => u.name));

// Bloc
BlocSelector<UserBloc, UserState, String>(
  selector: (s) => s.name,
  builder: (context, name) => Text(name),
);
```

### 6.6 Cuidados com InheritedWidget e MediaQuery

`MediaQuery.of(context)` assina **todas** as propriedades (teclado, orientação, escala de texto) e reconstrói o widget quando qualquer uma muda. Prefira os acessores específicos:

```dart
final width = MediaQuery.sizeOf(context).width;       // só tamanho
final bottom = MediaQuery.viewInsetsOf(context).bottom; // só teclado
final dark = Theme.of(context).brightness == Brightness.dark;
```

`MediaQuery.sizeOf`, `paddingOf` e similares existem nas versões recentes do Flutter 3; confira a sua.

### Mini-projeto: Rebuilds com e sem const

**Objetivo:** ver, com um contador na tela, que um widget `const` não é reconstruído quando o pai chama `setState`, enquanto o mesmo widget criado sem `const` é.

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: RebuildLab()));

/// Conta quantas vezes o build de cada instância (por rótulo) é executado.
class Probe extends StatelessWidget {
  const Probe(this.label, {super.key});

  final String label;
  static final Map<String, int> _builds = {};

  @override
  Widget build(BuildContext context) {
    final n = _builds.update(label, (v) => v + 1, ifAbsent: () => 1);
    return ListTile(dense: true, title: Text('$label: $n builds'));
  }
}

class RebuildLab extends StatefulWidget {
  const RebuildLab({super.key});

  @override
  State<RebuildLab> createState() => _RebuildLabState();
}

class _RebuildLabState extends State<RebuildLab> {
  int _taps = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('const vs sem const')),
      floatingActionButton: FloatingActionButton(
        onPressed: () => setState(() => _taps++),
        child: const Icon(Icons.refresh),
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(16),
            child: Text('setState chamado $_taps vezes'),
          ),
          const Probe('com const'),
          // ignore: prefer_const_constructors
          Probe('sem const'),
        ],
      ),
    );
  }
}
```

**Como rodar:** crie um projeto (`flutter create perf_lab`), substitua `lib/main.dart` pelo código acima e execute `flutter run`.

**O que observar:**

- A cada toque no botão, "sem const" sobe de contagem e "com const" permanece em 1.
- No DevTools > Inspector, ative "Track widget rebuilds" para ver o mesmo resultado em destaque visual.
- Remova o `// ignore` e aplique o lint `prefer_const_constructors`: o analisador aponta exatamente a linha que desperdiça rebuild.

## 7. Keys

Keys controlam **se o Element é reaproveitado** quando a posição ou a ordem mudam.

| Key | Quando usar | Exemplo |
|---|---|---|
| Nenhuma | Listas estáticas, sem reordenação | Layout fixo |
| `ValueKey(id)` | Itens de lista com identidade estável | Cards de produtos |
| `ObjectKey(obj)` | Identidade pelo objeto inteiro | Item sem id simples |
| `UniqueKey()` | Forçar recriação a cada build | Reiniciar um widget (use com cautela) |
| `GlobalKey` | Acessar `State`/`RenderBox` de outro ponto ou mover widget entre pais | Formulários, medição |
| `PageStorageKey` | Preservar posição de scroll entre rotas/abas | Abas com listas |

Problema clássico: lista reordenável de widgets **stateful** sem keys.

```dart
// Sem key: ao remover o primeiro item, o estado (ex.: checkbox) "escorrega" para o item errado
ListView(
  children: [for (final t in tasks) TaskTile(task: t)],
);

// Com key: o estado acompanha o item
ListView(
  children: [for (final t in tasks) TaskTile(key: ValueKey(t.id), task: t)],
);
```

Cuidados:

- Não use `UniqueKey()` ou `Key(DateTime.now().toString())` em `build`: destrói o Element a cada frame.
- `GlobalKey` é caro e mantém um registro global; evite em listas grandes.
- Em `ListView.builder`, use `findChildIndexCallback` junto com keys para o Flutter reencontrar itens quando a lista é reordenada.

### Mini-projeto: O estado que escorrega sem keys

**Objetivo:** reproduzir o bug clássico de itens stateful em lista sem `key` e vê-lo desaparecer com `ValueKey`.

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: KeysLab()));

class Tile extends StatefulWidget {
  const Tile(this.label, {super.key});

  final String label;

  @override
  State<Tile> createState() => _TileState();
}

class _TileState extends State<Tile> {
  bool _checked = false; // estado vive no State, não no item da lista

  @override
  Widget build(BuildContext context) => CheckboxListTile(
        title: Text(widget.label),
        value: _checked,
        onChanged: (v) => setState(() => _checked = v ?? false),
      );
}

class KeysLab extends StatefulWidget {
  const KeysLab({super.key});

  @override
  State<KeysLab> createState() => _KeysLabState();
}

class _KeysLabState extends State<KeysLab> {
  final _items = ['A', 'B', 'C', 'D'];
  bool _useKeys = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Keys')),
      body: Column(
        children: [
          SwitchListTile(
            title: const Text('Usar ValueKey'),
            value: _useKeys,
            onChanged: (v) => setState(() => _useKeys = v),
          ),
          for (final i in _items) Tile(i, key: _useKeys ? ValueKey(i) : null),
          const SizedBox(height: 16),
          FilledButton(
            onPressed: _items.isEmpty
                ? null
                : () => setState(() => _items.removeAt(0)),
            child: const Text('Remover o primeiro'),
          ),
        ],
      ),
    );
  }
}
```

**Como rodar:** substitua `lib/main.dart` e execute `flutter run`. Para repetir o teste, use hot restart.

**O que observar:**

- Sem keys: marque o item "A" e remova o primeiro. O item "B" aparece marcado, pois o Element (e o `State`) do primeiro slot foi reaproveitado.
- Com `ValueKey` ligado (marque "A" depois de ligar o switch): ao remover "A", "B", "C" e "D" mantêm seus próprios estados.
- No Inspector, note que o `State` acompanha o Element, e o Element é casado por `runtimeType` + `key` (seção 2).

## 8. RepaintBoundary e camadas

Quando um RenderObject precisa repintar, o Flutter repinta a camada onde ele vive. Se uma animação pequena (spinner) compartilha a camada com uma tela complexa, **a tela inteira repinta a cada frame**. `RepaintBoundary` cria uma camada separada e isola o repaint.

```dart
Stack(
  children: [
    const ComplexBackground(),         // pintura cara e estática
    RepaintBoundary(
      child: const CircularProgressIndicator(), // repinta sozinho
    ),
  ],
);
```

Como verificar: em DevTools > Inspector, ligue "Highlight repaints" (ou `debugRepaintRainbowEnabled = true`). Áreas que piscam sem necessidade indicam repaint excessivo.

| Situação | Usar RepaintBoundary? |
|---|---|
| Animação pequena sobre conteúdo caro | Sim |
| Itens de lista com animação própria | Sim (o `ListView` já adiciona por item por padrão) |
| Tudo envolvido "por precaução" | Não: cada camada consome memória e compositing |
| Conteúdo estático que nunca repinta | Normalmente não precisa |

### 8.1 Efeitos caros na raster thread

| Widget/efeito | Problema | Alternativa |
|---|---|---|
| `Opacity` com subárvore grande | `saveLayer` (buffer offscreen) | `AnimatedOpacity`/`FadeTransition`; aplicar opacidade na cor ou na imagem |
| `ClipRRect`, `ClipPath` com anti-alias | Clipping caro | `clipBehavior: Clip.hardEdge` quando possível; evitar clip em listas |
| `BackdropFilter` / blur | Custo alto por pixel | Limitar área, usar pouco |
| Sombras (`BoxShadow` grandes) | Raster pesado | Reduzir blur, usar `Material` com elevation, cachear |
| `ShaderMask`, `ColorFiltered` | `saveLayer` | Usar com parcimônia |

`FadeTransition` é mais barato que `Opacity` porque anima o valor de alpha sem reconstruir a subárvore e aproveita a camada.

### Mini-projeto: Repaint isolado com RepaintBoundary

**Objetivo:** comparar quantas vezes um fundo "caro" é repintado enquanto um spinner anima, com e sem `RepaintBoundary` em volta do spinner.

```dart
import 'dart:async';
import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';

void main() {
  debugRepaintRainbowEnabled = true; // só tem efeito em debug
  runApp(const MaterialApp(home: RepaintLab()));
}

class HeavyPainter extends CustomPainter {
  static int paints = 0;

  @override
  void paint(Canvas canvas, Size size) {
    paints++;
    final p = Paint()..color = Colors.indigo.withValues(alpha: 0.15);
    for (var i = 0; i < 1500; i++) {
      final x = size.width * (0.5 + 0.5 * math.sin(i * 0.7));
      final y = size.height * (0.5 + 0.5 * math.cos(i * 1.3));
      canvas.drawCircle(Offset(x, y), 20 + (i % 30), p);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter old) => false;
}

class RepaintLab extends StatefulWidget {
  const RepaintLab({super.key});

  @override
  State<RepaintLab> createState() => _RepaintLabState();
}

class _RepaintLabState extends State<RepaintLab>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl =
      AnimationController(vsync: this, duration: const Duration(seconds: 2))
        ..repeat();
  late final Timer _timer =
      Timer.periodic(const Duration(milliseconds: 500), (_) => setState(() {}));
  bool _isolated = true;

  @override
  void initState() {
    super.initState();
    _timer; // inicia o timer que atualiza o contador na tela
  }

  @override
  void dispose() {
    _timer.cancel();
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final spinner = RotationTransition(
      turns: _ctrl,
      child: const Icon(Icons.autorenew, size: 72),
    );
    return Scaffold(
      body: Stack(
        children: [
          Positioned.fill(child: CustomPaint(painter: HeavyPainter())),
          Center(child: _isolated ? RepaintBoundary(child: spinner) : spinner),
          Positioned(
            top: 48,
            left: 16,
            right: 16,
            child: RepaintBoundary(
              child: Card(
                child: SwitchListTile(
                  title: const Text('RepaintBoundary no spinner'),
                  subtitle: Text('Pinturas do fundo: ${HeavyPainter.paints}'),
                  value: _isolated,
                  onChanged: (v) => setState(() => _isolated = v),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
```

**Como rodar:** substitua `lib/main.dart` e execute `flutter run` (debug mostra o "arco-íris" de repaint; o contador funciona em qualquer modo, inclusive `--profile`).

**O que observar:**

- Com o switch ligado, "Pinturas do fundo" fica praticamente parado: só o spinner repinta.
- Desligue o switch: o contador dispara (cerca de 60 por segundo) porque o spinner compartilha a camada com o fundo.
- No arco-íris de repaint, o fundo troca de cor a cada frame apenas no caso sem `RepaintBoundary`. Na aba Performance do DevTools, compare o tempo de paint por frame nos dois cenários.

---

## 9. Listas grandes e lazy loading

**Nunca** use `ListView(children: [...])` ou `Column` dentro de `SingleChildScrollView` para centenas de itens: todos os widgets são construídos, layoutados e pintados de uma vez. Use construtores **lazy**, que só instanciam itens visíveis (mais um cache).

```dart
ListView.builder(
  itemCount: items.length,
  itemExtent: 72, // altura fixa acelera layout (evita medir cada item)
  cacheExtent: 500, // área extra pré-construída, em pixels
  itemBuilder: (context, index) {
    final item = items[index];
    return ListTile(
      key: ValueKey(item.id),
      title: Text(item.title),
    );
  },
);
```

| Widget | Quando usar |
|---|---|
| `ListView.builder` | Lista linear longa |
| `ListView.separated` | Com divisores |
| `GridView.builder` | Grade longa |
| `SliverList` / `SliverGrid` dentro de `CustomScrollView` | Combinar listas, cabeçalhos e grades na mesma rolagem |
| `SliverFixedExtentList` | Itens de altura fixa em sliver |
| `PageView.builder` | Paginação horizontal |

Dicas de otimização em listas:

- `itemExtent` ou `prototypeItem` quando todos os itens têm a mesma altura: o scroll deixa de medir cada filho.
- Itens leves: extraia para widgets `const`/stateless, evite `Opacity`, clip e sombras por item.
- `addAutomaticKeepAlives: false` e `addRepaintBoundaries: false` só se medir ganho; os padrões são bons.
- Evite `shrinkWrap: true` em listas grandes (força medir todos os itens).
- Evite aninhar `ListView` dentro de `ListView`/`Column` sem `Expanded`; use slivers.

### Mini-projeto: Lista lazy vs lista completa

**Objetivo:** comparar `ListView.builder`, `ListView(children:)` e `Column` em `SingleChildScrollView` com 10 mil itens, medindo quantos widgets de item são criados.

```dart
import 'dart:async';
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: ListLab()));

const total = 10000;
int created = 0;

Widget makeItem(int i) {
  created++;
  return ListTile(key: ValueKey(i), title: Text('Item $i'));
}

enum Mode { builder, children, column }

class ListLab extends StatefulWidget {
  const ListLab({super.key});

  @override
  State<ListLab> createState() => _ListLabState();
}

class _ListLabState extends State<ListLab> {
  Mode _mode = Mode.builder;
  late Widget _list;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _list = _buildList(_mode);
    _timer = Timer.periodic(
      const Duration(milliseconds: 500),
      (_) => setState(() {}), // só atualiza o contador
    );
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  Widget _buildList(Mode m) => switch (m) {
        Mode.builder => ListView.builder(
            itemCount: total,
            itemExtent: 56,
            itemBuilder: (_, i) => makeItem(i),
          ),
        Mode.children => ListView(
            itemExtent: 56,
            children: List.generate(total, makeItem),
          ),
        Mode.column => SingleChildScrollView(
            child: Column(children: List.generate(total, makeItem)),
          ),
      };

  void _select(Mode m) {
    created = 0;
    final list = _buildList(m);
    setState(() {
      _mode = m;
      _list = list;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Lazy vs completa')),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(12),
            child: SegmentedButton<Mode>(
              segments: const [
                ButtonSegment(value: Mode.builder, label: Text('builder')),
                ButtonSegment(value: Mode.children, label: Text('children')),
                ButtonSegment(value: Mode.column, label: Text('Column')),
              ],
              selected: {_mode},
              onSelectionChanged: (s) => _select(s.first),
            ),
          ),
          Text('Widgets de item criados: $created de $total'),
          Expanded(child: _list),
        ],
      ),
    );
  }
}
```

**Como rodar:** substitua `lib/main.dart` e execute `flutter run --profile` em um dispositivo real.

**O que observar:**

- `builder` cria apenas algumas dezenas de itens (os visíveis mais o `cacheExtent`) e o número cresce só ao rolar.
- `children` aloca os 10 mil widgets de uma vez (a troca de modo demora) e `Column` ainda constrói, layouta e pinta todos os itens, o que pesa na memória (aba Memory) e no tempo do primeiro frame (aba Performance).
- Aumente `total` para 100000: `builder` continua fluido; os outros modos travam ou estouram memória.

## 10. Imagens e cache

Imagens são a maior fonte de memória e de jank de raster. Uma foto de 4000x3000 decodificada ocupa ~48 MB (largura x altura x 4 bytes), mesmo exibida em 100x100.

### 10.1 Decodificar no tamanho exibido

```dart
Image.network(
  url,
  width: 120,
  height: 120,
  cacheWidth: (120 * MediaQuery.devicePixelRatioOf(context)).round(),
  fit: BoxFit.cover,
);
```

`cacheWidth`/`cacheHeight` fazem o decoder reduzir a imagem antes de colocá-la no cache. Informe apenas um dos dois para manter a proporção.

### 10.2 Cache em disco e memória

`Image.network` mantém apenas o `ImageCache` em memória (limitado, padrão de 100 MB e 1000 itens). Para cache em disco, use `cached_network_image` (confira a versão atual no pub.dev):

```dart
CachedNetworkImage(
  imageUrl: url,
  memCacheWidth: 360,
  fadeInDuration: const Duration(milliseconds: 150),
  placeholder: (_, __) => const ColoredBox(color: Color(0xFFE0E0E0)),
  errorWidget: (_, __, ___) => const Icon(Icons.broken_image),
);
```

Ajustar o cache em memória:

```dart
void tuneImageCache() {
  final cache = PaintingBinding.instance.imageCache;
  cache.maximumSize = 200;
  cache.maximumSizeBytes = 80 << 20; // 80 MB
}
```

## 11. Isolates e trabalho pesado

Dart é single-threaded por isolate: a UI thread executa seu código Dart. Qualquer cálculo longo (parse de JSON grande, criptografia, processamento de imagem, ordenação de milhares de itens) bloqueia frames. Regra prática: **mais de ~4 ms de trabalho CPU em um frame merece sair da UI thread**.

### 11.1 compute e Isolate.run

```dart
import 'dart:convert';
import 'package:flutter/foundation.dart';

List<Product> parseProducts(String body) {
  final list = jsonDecode(body) as List<dynamic>;
  return list.map((e) => Product.fromJson(e as Map<String, dynamic>)).toList();
}

Future<List<Product>> loadProducts(String body) {
  return compute(parseProducts, body); // função top-level ou estática
}
```

Com Dart 3, `Isolate.run` é mais simples e aceita closures:

```dart
import 'dart:isolate';

Future<int> heavySum(List<int> data) {
  return Isolate.run(() {
    var s = 0;
    for (final v in data) {
      s += v * v;
    }
    return s;
  });
}
```

Limitações:

| Limitação | Detalhe |
|---|---|
| Sem memória compartilhada | Dados são copiados entre isolates (exceto objetos transferíveis como `TransferableTypedData`) |
| Custo de spawn | Algumas dezenas de ms: não vale para tarefas curtas |
| Plugins | Acesso a plugins em isolates de background exige `BackgroundIsolateBinaryMessenger` |
| Closure captura | Capturar objetos grandes copia-os; passe apenas o necessário |
| Web | `Isolate` não está disponível; `compute` roda na mesma thread. Use Web Workers para casos reais |

Para trabalho contínuo (processar stream de sensores, indexação), mantenha um isolate vivo (`Isolate.spawn`) e converse por `ReceivePort`/`SendPort`, correlacionando requisições por id. Outras formas de aliviar a UI thread: fatiar o trabalho com `await Future.delayed(Duration.zero)` entre blocos ou mover a lógica para código nativo/FFI.

### Mini-projeto: Tarefa pesada sem travar a UI

**Objetivo:** executar o mesmo cálculo pesado na UI thread e em `Isolate.run`, com um spinner infinito como "detector de jank".

```dart
import 'dart:isolate';
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: IsolateLab()));

const _n = 40; // reduza (ex.: 36) se o aparelho for lento

int fib(int n) => n < 2 ? n : fib(n - 1) + fib(n - 2);

class IsolateLab extends StatefulWidget {
  const IsolateLab({super.key});

  @override
  State<IsolateLab> createState() => _IsolateLabState();
}

class _IsolateLabState extends State<IsolateLab> {
  String _status = 'pronto';
  bool _busy = false;

  Future<void> _run({required bool useIsolate}) async {
    setState(() {
      _busy = true;
      _status = 'calculando...';
    });
    // Dá tempo de o frame com "calculando..." ser pintado.
    await Future<void>.delayed(const Duration(milliseconds: 50));

    final sw = Stopwatch()..start();
    final int result = useIsolate ? await Isolate.run(() => fib(_n)) : fib(_n);
    if (!mounted) return;
    setState(() {
      _busy = false;
      _status = 'fib($_n) = $result em ${sw.elapsedMilliseconds} ms';
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('UI thread vs Isolate')),
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const CircularProgressIndicator(), // trava junto com a UI thread
            const SizedBox(height: 24),
            Text(_status),
            const SizedBox(height: 24),
            FilledButton(
              onPressed: _busy ? null : () => _run(useIsolate: false),
              child: const Text('Na UI thread'),
            ),
            const SizedBox(height: 12),
            FilledButton.tonal(
              onPressed: _busy ? null : () => _run(useIsolate: true),
              child: const Text('Com Isolate.run'),
            ),
          ],
        ),
      ),
    );
  }
}
```

**Como rodar:** substitua `lib/main.dart` e execute `flutter run --profile` (em debug o tempo absoluto é maior, mas a diferença de comportamento é a mesma). Não requer dependências externas.

**O que observar:**

- "Na UI thread": o spinner congela durante todo o cálculo e toques não respondem.
- "Com Isolate.run": o spinner continua girando e o resultado chega por `await`; o tempo total é parecido, mas a UI não perde frames.
- Na aba Performance do DevTools, o primeiro caso mostra um único frame vermelho gigante; o segundo, frames dentro do orçamento e um novo isolate na aba CPU/Isolates.

## 12. DevTools: Performance, CPU e Memory

Abra com `flutter run --profile` e pressione a URL do DevTools, ou pelo IDE.

| Aba | Para que serve | O que procurar |
|---|---|---|
| **Performance** | Linha do tempo de frames (UI e raster) | Frames vermelhos, tempo de build/layout/paint |
| **CPU Profiler** | Onde o tempo de CPU é gasto (flame chart, bottom up) | Funções Dart "quentes", parse, loops |
| **Memory** | Heap, alocações, snapshots, GC | Crescimento contínuo, objetos retidos |
| **Inspector** | Árvore de widgets, repaint highlight | Rebuilds, layout |
| **Network** | Requisições | Payload grande, chamadas duplicadas |
| **Timeline events** | Eventos do engine e do framework | Gargalos específicos |

### 12.1 Fluxo de análise de jank

1. Rode em profile em dispositivo real.
2. Aba Performance: reproduza a travada e identifique se os frames ruins são UI ou raster.
3. UI thread: abra o frame, veja a decomposição (build, layout, paint) e use o CPU Profiler no intervalo para achar a função responsável.
4. Raster thread: ative "Highlight repaints", verifique `saveLayer`, camadas excessivas e imagens grandes (use os "Performance overlays" e a opção de rastrear `saveLayer`).
5. Corrija **uma coisa por vez** e meça de novo com o mesmo cenário.

## 13. Memory leaks

Em Dart há coletor de lixo, mas vazamentos acontecem quando algo **mantém referência** a objetos que deveriam morrer.

| Causa | Exemplo | Correção |
|---|---|---|
| Controller sem `dispose` | `AnimationController`, `TextEditingController`, `ScrollController`, `FocusNode` | `dispose()` no `State.dispose` |
| Subscription não cancelada | `stream.listen` sem `cancel` | Guardar e cancelar em `dispose` |
| Listener esquecido | `addListener` sem `removeListener` | Remover em `dispose` |
| Timer ativo | `Timer.periodic` | `cancel()` em `dispose` |
| Closure capturando `BuildContext`/State | Callbacks guardados em singleton | Não guardar; usar `mounted` |
| Cache sem limite | `Map` estático que só cresce | LRU com tamanho máximo |
| `GlobalKey` retida | Registro global mantém State | Evitar ou liberar |
| Imagens grandes em cache | `ImageCache` sem limite adequado | Ajustar limites e `cacheWidth` |

Padrão correto:

```dart
class _ChatState extends State<Chat> with SingleTickerProviderStateMixin {
  late final AnimationController _anim =
      AnimationController(vsync: this, duration: const Duration(milliseconds: 300));
  final _scroll = ScrollController();
  final _text = TextEditingController();
  StreamSubscription<Message>? _sub;
  Timer? _typingTimer;

  @override
  void initState() {
    super.initState();
    _sub = widget.messages.listen(_onMessage);
    _scroll.addListener(_onScroll);
  }

  @override
  void dispose() {
    _typingTimer?.cancel();
    _sub?.cancel();
    _scroll
      ..removeListener(_onScroll)
      ..dispose();
    _text.dispose();
    _anim.dispose();
    super.dispose();
  }

  void _onMessage(Message m) {
    if (!mounted) return;
    setState(() {});
  }

  void _onScroll() {}

  @override
  Widget build(BuildContext context) => const SizedBox.shrink();
}
```

### 13.1 Detectando vazamentos

- DevTools > Memory: tire um snapshot, navegue entrando e saindo da tela várias vezes, force GC e tire outro snapshot; compare contagens de instâncias (`_ChatState` deve voltar a zero).
- Gráfico de heap com crescimento em "dente de serra ascendente" indica retenção.
- O pacote `leak_tracker` (integrado ao framework e ao `flutter_test`) detecta objetos com ciclo de vida (`Disposable`) não liberados:

```dart
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('não vaza controllers', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: Chat(messages: Stream.empty())));
    await tester.pumpWidget(const SizedBox());
  });
}
```

Habilite a verificação de vazamentos em testes com a configuração `LeakTesting` (confira a documentação da sua versão do Flutter).

- Nunca use `BuildContext` após um `await` sem checar `if (!context.mounted) return;`.

---

## 14. CustomPainter

Use `CustomPainter` para gráficos, indicadores e desenhos que widgets não expressam bem. Você desenha direto em um `Canvas`, sem criar árvore de widgets.

```dart
import 'package:flutter/material.dart';

class SparklinePainter extends CustomPainter {
  SparklinePainter(this.values, {required this.color});

  final List<double> values;
  final Color color;

  // Objetos reutilizados: não alocar Paint a cada frame quando possível
  late final Paint _line = Paint()
    ..color = color
    ..style = PaintingStyle.stroke
    ..strokeWidth = 2
    ..strokeCap = StrokeCap.round;

  @override
  void paint(Canvas canvas, Size size) {
    if (values.length < 2) return;
    final minV = values.reduce((a, b) => a < b ? a : b);
    final maxV = values.reduce((a, b) => a > b ? a : b);
    final range = (maxV - minV) == 0 ? 1 : (maxV - minV);

    final path = Path();
    for (var i = 0; i < values.length; i++) {
      final x = size.width * i / (values.length - 1);
      final y = size.height - (values[i] - minV) / range * size.height;
      i == 0 ? path.moveTo(x, y) : path.lineTo(x, y);
    }
    canvas.drawPath(path, _line);
  }

  @override
  bool shouldRepaint(covariant SparklinePainter old) =>
      old.values != values || old.color != color;
}

class Sparkline extends StatelessWidget {
  const Sparkline({super.key, required this.values});
  final List<double> values;

  @override
  Widget build(BuildContext context) {
    return RepaintBoundary(
      child: CustomPaint(
        size: const Size(double.infinity, 48),
        painter: SparklinePainter(values, color: Theme.of(context).colorScheme.primary),
      ),
    );
  }
}
```

Boas práticas:

| Prática | Motivo |
|---|---|
| `shouldRepaint` preciso | Evita repintar sem mudança |
| `repaint: listenable` no construtor | Repinta sem reconstruir widgets (animações) |
| Envolver em `RepaintBoundary` | Isola repaint do resto |
| Reutilizar `Paint`, `Path`, `TextPainter` | Menos alocação por frame |
| `canvas.saveLayer` só se necessário | Caro |
| `Picture`/`PictureRecorder` para conteúdo estático | Cacheia desenho complexo |
| `isComplex`/`willChange` em `CustomPaint` | Dicas para cache da raster |

### Mini-projeto: Relógio analógico com repaint sem rebuild

**Objetivo:** desenhar um relógio com `CustomPainter` que se repinta a cada segundo via `repaint:` sem reconstruir nenhum widget.

```dart
import 'dart:async';
import 'dart:math' as math;
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: ClockPage()));

class ClockPainter extends CustomPainter {
  ClockPainter(this.time, {required this.color}) : super(repaint: time);

  final ValueListenable<DateTime> time;
  final Color color;

  late final Paint _paint = Paint()
    ..color = color
    ..style = PaintingStyle.stroke
    ..strokeCap = StrokeCap.round;

  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero);
    final r = size.shortestSide / 2 - 4;
    canvas.drawCircle(c, r, _paint..strokeWidth = 4);

    for (var i = 0; i < 12; i++) {
      final a = i * math.pi / 6;
      final dir = Offset(math.sin(a), -math.cos(a));
      canvas.drawLine(c + dir * (r * 0.9), c + dir * r, _paint..strokeWidth = 3);
    }

    void hand(double angle, double length, double width) {
      final dir = Offset(math.sin(angle), -math.cos(angle));
      canvas.drawLine(c, c + dir * length, _paint..strokeWidth = width);
    }

    final t = time.value;
    hand((t.hour % 12 + t.minute / 60) * math.pi / 6, r * 0.5, 6);
    hand((t.minute + t.second / 60) * math.pi / 30, r * 0.75, 4);
    hand(t.second * math.pi / 30, r * 0.9, 2);
  }

  @override
  bool shouldRepaint(covariant ClockPainter old) =>
      old.time != time || old.color != color;
}

class ClockPage extends StatefulWidget {
  const ClockPage({super.key});

  @override
  State<ClockPage> createState() => _ClockPageState();
}

class _ClockPageState extends State<ClockPage> {
  final _now = ValueNotifier(DateTime.now());
  late final Timer _timer = Timer.periodic(
    const Duration(seconds: 1),
    (_) => _now.value = DateTime.now(),
  );
  int _builds = 0;

  @override
  void initState() {
    super.initState();
    _timer; // força a criação do timer
  }

  @override
  void dispose() {
    _timer.cancel();
    _now.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    _builds++;
    return Scaffold(
      appBar: AppBar(title: const Text('CustomPainter')),
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            RepaintBoundary(
              child: CustomPaint(
                size: const Size.square(240),
                painter: ClockPainter(
                  _now,
                  color: Theme.of(context).colorScheme.primary,
                ),
              ),
            ),
            const SizedBox(height: 16),
            Text('Builds da página: $_builds'),
          ],
        ),
      ),
    );
  }
}
```

**Como rodar:** substitua `lib/main.dart` e execute `flutter run`.

**O que observar:**

- Os ponteiros andam todo segundo, mas "Builds da página" permanece em 1: o `repaint:` dispara só a fase de paint.
- Com "Highlight repaints" ligado, apenas a área do relógio pisca.
- Experimente trocar `repaint: time` por um `setState` no timer: o contador de builds sobe a cada segundo, mostrando o custo desnecessário.

## 15. RenderObjects customizados

Crie um RenderObject quando precisar de **layout próprio** que `Stack`, `Flow`, `CustomMultiChildLayout` ou `CustomPainter` não atendem, ou quando quiser controle fino de performance. É mais trabalhoso: poucas telas precisam disso.

Exemplo: widget que dimensiona o filho a uma proporção da largura disponível.

```dart
import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

class RatioBox extends SingleChildRenderObjectWidget {
  const RatioBox({super.key, required this.ratio, super.child});

  final double ratio; // altura = largura * ratio

  @override
  RenderObject createRenderObject(BuildContext context) =>
      RenderRatioBox(ratio);

  @override
  void updateRenderObject(BuildContext context, RenderRatioBox renderObject) {
    renderObject.ratio = ratio;
  }
}

class RenderRatioBox extends RenderProxyBox {
  RenderRatioBox(this._ratio);

  double _ratio;
  double get ratio => _ratio;
  set ratio(double value) {
    if (_ratio == value) return;
    _ratio = value;
    markNeedsLayout(); // mudou algo que afeta tamanho
  }

  @override
  void performLayout() {
    final width = constraints.maxWidth.isFinite ? constraints.maxWidth : 200.0;
    final size = constraints.constrain(Size(width, width * _ratio));
    child?.layout(BoxConstraints.tight(size));
    this.size = size;
  }

  @override
  void paint(PaintingContext context, Offset offset) {
    if (child != null) context.paintChild(child!, offset);
  }
}
```

Regras do contrato:

| Regra | Detalhe |
|---|---|
| Setters | Chamar `markNeedsLayout()` se altera tamanho; `markNeedsPaint()` se altera só visual |
| `performLayout` | Sempre definir `size` e dar `layout` em cada filho |
| `sizedByParent` | `true` se o tamanho depende apenas das constraints (habilita relayout boundary) |
| Hit testing | Sobrescrever `hitTestSelf`/`hitTestChildren` quando necessário |
| `isRepaintBoundary` | Retornar `true` para criar camada própria |
| Intrínsecos | Implementar `computeMinIntrinsicWidth` etc. se usado dentro de `IntrinsicWidth` |

Ordem de escolha, do mais simples ao mais complexo:

1. Composição de widgets existentes.
2. `LayoutBuilder` / `CustomSingleChildLayout` / `CustomMultiChildLayout`.
3. `CustomPainter`.
4. `RenderObject` próprio.

Evite `IntrinsicHeight`/`IntrinsicWidth` em listas: exigem duas passadas de layout (custo O(n²) em aninhamento).

---

## 16. Projeto: Monitor de sensores em tempo real

App pequeno e multi-arquivo que combina vários conceitos do capítulo: estado empurrado para baixo (`ValueNotifier` + `ValueListenableBuilder` com `child`), `CustomPainter` com `repaint:` dentro de `RepaintBoundary`, lista lazy com `ValueKey`, `Isolate.run` para análise pesada e `dispose` completo. Os dados são simulados, então não há dependências externas.

Estrutura:

```
lib/
  main.dart
  home_page.dart
  data/
    analysis.dart
  state/
    monitor_controller.dart
  widgets/
    live_chart.dart
    reading_tile.dart
```

`lib/data/analysis.dart`

```dart
import 'dart:isolate';
import 'dart:math' as math;

class Reading {
  const Reading(this.id, this.value);
  final int id;
  final double value;
}

class Stats {
  const Stats(this.min, this.max, this.avg);
  final double min, max, avg;
}

/// Gera e ordena [n] amostras fora da UI thread.
Future<Stats> analyze(int n) => Isolate.run(() {
      final rnd = math.Random(42);
      final data = List<double>.generate(n, (_) => 20 + rnd.nextDouble() * 10)
        ..sort();
      final sum = data.fold<double>(0, (a, b) => a + b);
      return Stats(data.first, data.last, sum / n);
    });
```

`lib/state/monitor_controller.dart`

```dart
import 'dart:async';
import 'dart:math' as math;
import 'package:flutter/foundation.dart';
import '../data/analysis.dart';

class MonitorController {
  /// Janela do gráfico: mutável de propósito, o painter lê direto.
  final List<double> window = [];
  final ValueNotifier<int> tick = ValueNotifier(0); // repinta o gráfico
  final ValueNotifier<List<Reading>> history = ValueNotifier(const []);
  Timer? _timer;
  int _id = 0;

  void start() {
    _timer = Timer.periodic(const Duration(milliseconds: 50), (_) {
      final v = 25 + 5 * math.sin(_id / 10) + math.Random().nextDouble();
      window.add(v);
      if (window.length > 120) window.removeAt(0);
      tick.value++; // só paint
      if (_id % 20 == 0) {
        history.value = [Reading(_id, v), ...history.value.take(199)];
      }
      _id++;
    });
  }

  void dispose() {
    _timer?.cancel();
    tick.dispose();
    history.dispose();
  }
}
```

`lib/widgets/live_chart.dart`

```dart
import 'package:flutter/material.dart';

class _ChartPainter extends CustomPainter {
  _ChartPainter(this.window, Listenable repaint, this.color)
      : super(repaint: repaint);

  final List<double> window;
  final Color color;

  late final Paint _line = Paint()
    ..color = color
    ..style = PaintingStyle.stroke
    ..strokeWidth = 2;

  @override
  void paint(Canvas canvas, Size size) {
    if (window.length < 2) return;
    final path = Path();
    for (var i = 0; i < window.length; i++) {
      final x = size.width * i / 119;
      final y = size.height * (1 - (window[i] - 15) / 20);
      i == 0 ? path.moveTo(x, y) : path.lineTo(x, y);
    }
    canvas.drawPath(path, _line);
  }

  @override
  bool shouldRepaint(covariant _ChartPainter old) =>
      old.window != window || old.color != color;
}

class LiveChart extends StatelessWidget {
  const LiveChart({super.key, required this.window, required this.repaint});

  final List<double> window;
  final Listenable repaint;

  @override
  Widget build(BuildContext context) => RepaintBoundary(
        child: CustomPaint(
          size: const Size(double.infinity, 160),
          painter: _ChartPainter(
            window,
            repaint,
            Theme.of(context).colorScheme.primary,
          ),
        ),
      );
}
```

`lib/widgets/reading_tile.dart`

```dart
import 'package:flutter/material.dart';
import '../data/analysis.dart';

class ReadingTile extends StatelessWidget {
  const ReadingTile(this.reading, {super.key});

  final Reading reading;

  @override
  Widget build(BuildContext context) => ListTile(
        dense: true,
        leading: const Icon(Icons.thermostat),
        title: Text('${reading.value.toStringAsFixed(2)} °C'),
        trailing: Text('#${reading.id}'),
      );
}
```

`lib/home_page.dart`

```dart
import 'package:flutter/material.dart';
import 'data/analysis.dart';
import 'state/monitor_controller.dart';
import 'widgets/live_chart.dart';
import 'widgets/reading_tile.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  final _ctrl = MonitorController()..start();
  Stats? _stats;
  bool _loading = false;

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  Future<void> _analyze() async {
    setState(() => _loading = true);
    final s = await analyze(300000);
    if (!mounted) return;
    setState(() {
      _stats = s;
      _loading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final s = _stats;
    return Scaffold(
      appBar: AppBar(title: const Text('Monitor de sensores')),
      body: Column(
        children: [
          LiveChart(window: _ctrl.window, repaint: _ctrl.tick),
          ListTile(
            title: Text(s == null
                ? 'Sem análise'
                : 'min ${s.min.toStringAsFixed(2)} · '
                    'max ${s.max.toStringAsFixed(2)} · '
                    'média ${s.avg.toStringAsFixed(2)}'),
            trailing: _loading
                ? const SizedBox.square(
                    dimension: 24,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : FilledButton(
                    onPressed: _analyze,
                    child: const Text('Analisar 300 mil'),
                  ),
          ),
          const Divider(height: 1),
          Expanded(
            child: ValueListenableBuilder<List<Reading>>(
              valueListenable: _ctrl.history,
              builder: (context, list, _) => ListView.builder(
                itemCount: list.length,
                itemExtent: 48,
                itemBuilder: (_, i) =>
                    ReadingTile(list[i], key: ValueKey(list[i].id)),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
```

`lib/main.dart`

```dart
import 'package:flutter/material.dart';
import 'home_page.dart';

void main() => runApp(
      MaterialApp(
        theme: ThemeData(colorSchemeSeed: Colors.teal, useMaterial3: true),
        home: const HomePage(),
      ),
    );
```

**Como rodar:** `flutter create monitor_lab`, crie os arquivos acima em `lib/` e execute `flutter run --profile` em um dispositivo real.

**O que observar:**

- Aba Performance: o gráfico anima a 20 Hz sem frames vermelhos, pois `tick` só dispara paint (nenhum `build` de `HomePage`).
- Clique em "Analisar 300 mil": o gráfico e a lista continuam fluindo enquanto o `Isolate.run` ordena as amostras. Troque `analyze` por uma versão síncrona para ver o jank.
- Highlight repaints: só o gráfico e a lista pintam; a barra superior e o resumo permanecem estáveis.
- Inspector > Track widget rebuilds: apenas `ValueListenableBuilder` e os novos `ReadingTile` reconstroem a cada 1 s (20 ticks); itens antigos preservam suas keys.
- Memory: saia da tela e volte (adicione navegação) para confirmar que `dispose` cancela o timer e os notifiers.

---

## 17. Erros comuns

| Erro | Consequência | Correção |
|---|---|---|
| Medir performance em debug ou emulador | Conclusões erradas | `--profile` em dispositivo real |
| `setState` no widget raiz | Tela inteira reconstrói | Estado local, seletores, widgets menores |
| `Widget _buildX()` achando que isola rebuild | Nada é pulado | Classe `const` |
| `ListView(children: ...)` com milhares de itens | Memória e jank | `ListView.builder` |
| `shrinkWrap: true` em lista grande | Layout de todos os itens | Slivers ou `Expanded` |
| `Opacity` animada sobre subárvore grande | `saveLayer` por frame | `FadeTransition` |
| Imagem full-res em miniatura | Estouro de memória | `cacheWidth`/`cacheHeight`, CDN |
| `jsonDecode` grande na UI thread | Frames perdidos | `compute`/`Isolate.run` |
| Esquecer `dispose` | Vazamento e callbacks após unmount | Ciclo de vida completo |
| `UniqueKey` em `build` | Recria Element sempre | `ValueKey` estável |
| `MediaQuery.of` em tudo | Rebuilds por teclado/orientação | `sizeOf`, `paddingOf` |
| `RepaintBoundary` em todo lugar | Mais memória e compositing | Só onde o highlight de repaint justificar |
| Otimizar sem medir | Complexidade sem ganho | Perfil antes e depois |
| Logs excessivos (`print`) em loops | Custo de I/O | Remover ou condicionar a `kDebugMode` |

## 18. Checklist de profiling

Antes de otimizar:

- [ ] Reproduzi o problema em `flutter run --profile` em dispositivo real (idealmente modesto).
- [ ] Defini a métrica: frames acima do orçamento, tempo até primeira tela, memória de pico.
- [ ] Identifiquei se o gargalo é UI thread ou raster thread.

Durante a análise:

- [ ] Performance overlay ou aba Performance mostram quais frames estouram.
- [ ] CPU Profiler aponta a função quente (parse, build pesado, loops).
- [ ] "Highlight repaints" revela repaints desnecessários.
- [ ] Memory mostra se há crescimento contínuo ou retenção após sair de telas.

Correções mais comuns, em ordem de custo-benefício:

- [ ] `const` em widgets estáticos e lints de const ativos.
- [ ] Estado empurrado para as folhas; seletores em vez de assinar o objeto inteiro.
- [ ] Listas com `builder`, `itemExtent`/`prototypeItem` e keys estáveis.
- [ ] Imagens com `cacheWidth`, cache em disco e formatos leves.
- [ ] Trabalho pesado em `compute`/`Isolate.run`.
- [ ] `RepaintBoundary` somente onde medido; `FadeTransition` no lugar de `Opacity`.
- [ ] `dispose` completo de controllers, subscriptions, timers e listeners.
- [ ] `CustomPainter` com `shouldRepaint` correto e objetos reutilizados.

Depois:

- [ ] Medi de novo com o mesmo cenário e comparei os números.
- [ ] Adicionei monitoramento de frames lentos em produção.
- [ ] Documentei a decisão para não regredir (teste de integração com `traceAction` ou benchmark).
