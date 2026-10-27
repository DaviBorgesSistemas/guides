# Performance e Internals do Flutter – Guia de Referência

## Índice

- [1. Como o Flutter renderiza](#1-como-o-flutter-renderiza)
- [2. As três árvores: Widget, Element e RenderObject](#2-as-três-árvores-widget-element-e-renderobject)
- [3. Pipeline de frame](#3-pipeline-de-frame)
- [4. Skia e Impeller](#4-skia-e-impeller)
- [5. Frame budget e jank](#5-frame-budget-e-jank)
- [6. Otimizando rebuilds](#6-otimizando-rebuilds)
- [7. Keys](#7-keys)
- [8. RepaintBoundary e camadas](#8-repaintboundary-e-camadas)
- [9. Listas grandes e lazy loading](#9-listas-grandes-e-lazy-loading)
- [10. Imagens e cache](#10-imagens-e-cache)
- [11. Isolates e trabalho pesado](#11-isolates-e-trabalho-pesado)
- [12. DevTools: Performance, CPU e Memory](#12-devtools-performance-cpu-e-memory)
- [13. Memory leaks](#13-memory-leaks)
- [14. CustomPainter](#14-custompainter)
- [15. RenderObjects customizados](#15-renderobjects-customizados)
- [16. Erros comuns](#16-erros-comuns)
- [17. Projeto TaskFlow – Etapa 08: otimizando a lista](#17-projeto-taskflow--etapa-08-otimizando-a-lista)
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

## 16. Erros comuns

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

---

## 17. Projeto TaskFlow – Etapa 08: otimizando a lista

Até a etapa 07 o TaskFlow já funciona offline-first. Agora vamos deixá-lo barato de renderizar: a lista de tarefas cresce, e cada alteração não pode reconstruir a tela inteira.

**Objetivo:** reduzir rebuilds e custo de layout da lista de tarefas e do detalhe.
**Resultado:** a página de detalhe reage só à sua tarefa, o título mostra o contador de pendentes sem reconstruir a página, a lista não mede cada item e a animação de carregamento fica em camada própria.

### Passo 1 – Assinar só o que importa com `select`

Em `lib/features/tasks/presentation/task_detail_page.dart`, o detalhe assinava a lista inteira e filtrava dentro do `build`.

Antes:

```dart
final task = ref
    .watch(tasksProvider)
    .value
    ?.where((t) => t.id == id)
    .firstOrNull;
```

Depois:

```dart
// select: reconstrói só quando ESTA tarefa muda (Task tem ==).
final task = ref.watch(
  tasksProvider.select(
    (a) => a.value?.where((t) => t.id == id).firstOrNull,
  ),
);
```

Antes, qualquer mudança em qualquer tarefa reconstruía o detalhe. Agora o Riverpod compara o valor selecionado com `==` e só notifica quando ele muda. Isso depende de `Task` implementar `==`.

### Passo 2 – Isolar o contador e o filtro em widgets `const`

Em `lib/features/tasks/presentation/task_list_page.dart`, a página observava `filteredTasksProvider` e também `taskFilterProvider`, e montava o filtro inline. Trocar o filtro reconstruía a página toda.

Antes:

```dart
final tasks = ref.watch(filteredTasksProvider);
final filter = ref.watch(taskFilterProvider);
// ...
appBar: AppBar(title: const Text('Tarefas')),
body: Column(
  children: [
    Padding(
      padding: const EdgeInsets.all(12),
      child: SegmentedButton<TaskFilter>(/* ... selected: {filter} ... */),
    ),
```

Depois, a página deixa de assinar o filtro e delega a dois widgets próprios:

```dart
final tasks = ref.watch(filteredTasksProvider);
// ...
appBar: AppBar(title: const _PendingTitle()),
body: Column(
  children: [
    const _FilterBar(),
```

O contador usa `select` para devolver apenas um número:

```dart
class _PendingTitle extends ConsumerWidget {
  const _PendingTitle();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final pending = ref.watch(
      tasksProvider.select((a) => a.value?.where((t) => !t.done).length ?? 0),
    );
    return Text('Tarefas ($pending pendentes)');
  }
}
```

`_FilterBar` assina `taskFilterProvider` e contém o `SegmentedButton` que antes ficava na página. Como ambos têm construtor `const`, a página pode instanciá-los como constantes, e cada um se reconstrói sozinho. O título só reconstrói quando o número de pendentes muda, não a cada edição de título.

### Passo 3 – Altura fixa com `itemExtent`

Em `lib/features/tasks/presentation/task_tile.dart`, declaramos a altura de um `ListTile` de duas linhas:

```dart
/// Altura de um ListTile de duas linhas (usada no itemExtent da lista).
static const double height = 72;
```

E na lista:

```dart
ListView.builder(
  itemCount: list.length,
  // Altura fixa: o Flutter não precisa medir cada item.
  itemExtent: TaskTile.height,
```

Com `itemExtent`, o `ListView` calcula posição e tamanho do scroll sem fazer layout de cada filho para descobrir sua altura.

### Passo 4 – Preservar estado com `findChildIndexCallback`

Ainda no `ListView.builder`:

```dart
// Mantém o estado do item quando a lista muda de ordem.
findChildIndexCallback: (key) {
  final id = (key as ValueKey<String>).value;
  final i = list.indexWhereId(id);
  return i < 0 ? null : i;
},
```

com a extensão auxiliar no mesmo arquivo:

```dart
extension on List<Task> {
  int indexWhereId(String id) => indexWhere((t) => t.id == id);
}
```

Quando o filtro ou a ordenação mudam, o Flutter usa a key de cada item (um `ValueKey<String>` com o id da tarefa) para achar o novo índice e reaproveitar o Element existente, em vez de recriá-lo. O callback assume que o `TaskTile` usa `ValueKey(task.id)`, como visto na seção de Keys.

### Passo 5 – `RepaintBoundary` na animação contínua

O indicador de carregamento repinta a cada frame. Para que isso não force a repintura do resto da tela, isolamos a animação:

Antes:

```dart
loading: () => const Center(child: CircularProgressIndicator()),
```

Depois:

```dart
// Animação contínua: isolada em sua própria camada de pintura.
loading: () => const RepaintBoundary(
  child: Center(child: CircularProgressIndicator()),
),
```

Aplicamos o `RepaintBoundary` em um único ponto, onde há animação contínua. Como alertado nos erros comuns, espalhá-lo por toda parte custa memória.

### Como medir com o DevTools

Rode `flutter run --profile` em um dispositivo real e abra o DevTools.

1. Na aba Performance, ative o Performance overlay e role a lista; observe se as barras de UI e raster ficam abaixo do orçamento do frame.
2. Ainda na aba Performance (Flutter Inspector), ative "Track widget rebuilds" / Rebuild stats e marque uma tarefa como concluída no detalhe e na lista; compare quantas vezes `TaskDetailPage`, `_FilterBar` e `_PendingTitle` reconstroem.
3. Ative "Highlight repaints" e confira que o indicador de carregamento pisca em sua própria camada sem repintar a tela inteira.
4. Repita o mesmo cenário na etapa 07 (`git checkout etapa-07`) e na etapa 08 e compare. Registre os seus números; eles dependem do aparelho.

### Como testar

O arquivo `test/features/tasks/select_test.dart` garante que o `select` só notifica quando o valor selecionado muda:

```dart
container.listen(
  tasksProvider.select((a) => a.value?.where((t) => !t.done).length ?? 0),
  (_, _) => pendingNotifications++,
);

await notifier.add(make('1'));
await pumpEventQueue();
expect(pendingNotifications, 1); // 0 -> 1 pendente

// Muda o título (a lista muda), mas o nº de pendentes continua 1.
await notifier.add(make('1').copyWith(title: 'novo'));
await pumpEventQueue();
expect(pendingNotifications, 1);
```

Rode com `flutter test test/features/tasks/select_test.dart`. A segunda asserção prova a otimização: a lista mudou, mas o contador não foi notificado.

### O que aprendemos

- `select` faz o widget assinar apenas a fatia de estado de que precisa, e depende de `==` nos valores selecionados.
- Widgets pequenos com construtor `const` isolam rebuilds: filtro e contador reagem sozinhos.
- `itemExtent` evita medir cada item da lista quando a altura é conhecida.
- `findChildIndexCallback` com `ValueKey` preserva o estado dos itens ao reordenar.
- `RepaintBoundary` vale onde há animação contínua; meça antes e depois.

### Próxima etapa

Na etapa 09 vamos atualizar a lista em tempo real com WebSocket.

---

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
