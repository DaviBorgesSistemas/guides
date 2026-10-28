# Widgets e Layout – Guia de Referência

Em Flutter, tudo é widget: a interface é uma árvore de descrições imutáveis que o framework transforma em elementos e objetos de renderização. Este capítulo cobre a mecânica da árvore, o modelo de layout por constraints e os widgets de uso diário.

## Índice

- [1. Modelo mental do Flutter](#1-modelo-mental-do-flutter)
  - [1.1 As três árvores](#11-as-três-árvores)
  - [1.2 BuildContext](#12-buildcontext)
- [2. StatelessWidget e StatefulWidget](#2-statelesswidget-e-statefulwidget)
  - [2.1 Ciclo de vida do State](#21-ciclo-de-vida-do-state)
  - [2.2 Keys](#22-keys)
- [3. Estrutura de um app](#3-estrutura-de-um-app)
- [4. Layout: constraints go down, sizes go up](#4-layout-constraints-go-down-sizes-go-up)
- [5. Row, Column, Expanded e Flexible](#5-row-column-expanded-e-flexible)
- [6. Stack, Align e Positioned](#6-stack-align-e-positioned)
- [7. Container, Padding, SizedBox e companhia](#7-container-padding-sizedbox-e-companhia)
- [8. Text, Image e Icon](#8-text-image-e-icon)
- [9. Botões e gestos](#9-botões-e-gestos)
- [10. Listas, grids e slivers](#10-listas-grids-e-slivers)
- [11. Layout responsivo](#11-layout-responsivo)
- [12. TextField, Form e validação](#12-textfield-form-e-validação)
- [13. Projeto sugerido 1: app de notas](#13-projeto-sugerido-1-app-de-notas)
- [14. Projeto sugerido 2: Pokédex](#14-projeto-sugerido-2-pokédex)
- [15. Projeto: catálogo responsivo](#15-projeto-catálogo-responsivo)
- [16. Erros comuns de layout](#16-erros-comuns-de-layout)
- [17. Checklist](#17-checklist)

---

## 1. Modelo mental do Flutter

A UI é função do estado: `UI = build(estado)`. Quando o estado muda, o Flutter chama `build` de novo e reconcilia a diferença. Widgets são baratos de criar; o custo está em layout e pintura.

### 1.1 As três árvores

| Árvore | Classe base | Vida | Papel |
|---|---|---|---|
| Widget | `Widget` | curta, imutável, recriada a cada build | configuração/descrição |
| Element | `Element` | longa, mutável | instância na árvore, guarda o `State`, liga widget a render |
| RenderObject | `RenderObject` | longa | faz layout, pintura e hit-test |

Quando `build` produz um novo widget, o Element compara `runtimeType` e `key` com o anterior: se iguais, apenas atualiza a configuração (reaproveita State e RenderObject); se diferentes, desmonta e cria de novo. Por isso o estado de um `StatefulWidget` sobrevive a rebuilds, mas é perdido se o tipo/key na posição muda.

### 1.2 BuildContext

`BuildContext` é, na prática, o `Element` do widget: a localização dele na árvore. Serve para consultar ancestrais.

```dart
Widget build(BuildContext context) {
  final tema = Theme.of(context);               // ancestral InheritedWidget
  final tamanho = MediaQuery.sizeOf(context);   // só reconstrói se o tamanho mudar
  final nav = Navigator.of(context);
  return Text('${tamanho.width}', style: tema.textTheme.bodyLarge);
}
```

Armadilhas:

- Um context só enxerga **ancestrais**. Para ler um Provider/Scaffold criado no mesmo `build`, use `Builder` ou extraia um widget filho.
- Não use `context` depois de um `await` sem checar `if (!context.mounted) return;`.
- `of(context)` registra dependência: o widget reconstrói quando o ancestral muda.

---

## 2. StatelessWidget e StatefulWidget

`StatelessWidget` depende só de seus parâmetros e do contexto. `StatefulWidget` mantém estado mutável em um objeto `State` separado.

```dart
import 'package:flutter/material.dart';

class Contador extends StatefulWidget {
  const Contador({super.key, this.inicial = 0});
  final int inicial;
  @override
  State<Contador> createState() => _ContadorState();
}

class _ContadorState extends State<Contador> {
  late int _valor = widget.inicial;
  void _incrementa() => setState(() => _valor++);
  @override
  Widget build(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Text('$_valor', style: Theme.of(context).textTheme.displayMedium),
        FilledButton(onPressed: _incrementa, child: const Text('+1')),
      ],
    );
  }
}
```

Quando usar cada um:

| Precisa de | Use |
|---|---|
| apenas exibir dados recebidos | `StatelessWidget` |
| estado efêmero local (aba, animação, controller, foco) | `StatefulWidget` |
| estado compartilhado entre telas | camada de estado (veja o capítulo de Estado) |

### 2.1 Ciclo de vida do State

```dart
class _ExemploState extends State<Exemplo> with WidgetsBindingObserver {
  late final TextEditingController _ctrl;
  @override
  void initState() {
    super.initState();               // sempre primeiro
    _ctrl = TextEditingController();
    WidgetsBinding.instance.addObserver(this);
    // não use context para InheritedWidget aqui (use didChangeDependencies)
  }
  @override
  void didChangeDependencies() {
    super.didChangeDependencies();   // após initState e quando um InheritedWidget usado muda
  }
  @override
  void didUpdateWidget(covariant Exemplo oldWidget) {
    super.didUpdateWidget(oldWidget); // o pai reconstruiu com novos parâmetros
    if (oldWidget.id != widget.id) {/* recarregar dados */}
  }

  @override
  Widget build(BuildContext context) => TextField(controller: _ctrl);

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _ctrl.dispose();                 // libere controllers, streams, timers
    super.dispose();                 // sempre por último
  }
}
```

| Método | Quando | Uso típico |
|---|---|---|
| `createState` | uma vez ao criar o widget | instanciar o State |
| `initState` | uma vez, ao inserir na árvore | criar controllers, assinar streams |
| `didChangeDependencies` | após initState e ao mudar InheritedWidget | ler `Theme`/`MediaQuery` para setup |
| `build` | muitas vezes | descrever a UI (sem efeitos colaterais) |
| `didUpdateWidget` | pai reconstruiu com config nova | reagir a parâmetros alterados |
| `dispose` | removido definitivamente | liberar recursos |

Regras: `build` deve ser puro e rápido; `setState` não vale após `dispose` (use `if (mounted)`); nunca faça I/O dentro de `build`.

### 2.2 Keys

Keys preservam identidade de Elements em listas reordenáveis ou com itens com estado (ex.: `CheckboxListTile(key: ValueKey(t.id), ...)`).

`ValueKey` para dados com id, `ObjectKey` para objetos, `UniqueKey` para forçar recriação, `GlobalKey` apenas quando precisa acessar State de fora (uso caro, com parcimônia).

### Mini-projeto: Stateless vs Stateful e o efeito das Keys

Objetivo: ver na prática que o `State` pertence ao Element (posição + tipo + key), não ao widget.

Como rodar: `flutter create lab`, substitua `lib/main.dart` pelo código abaixo e execute `flutter run`. Os demais mini-projetos usam o mesmo procedimento.

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: TelaContadores()));

// Stateless: só exibe o que recebe. O log mostra quando é reconstruído.
class Rotulo extends StatelessWidget {
  const Rotulo(this.texto, {super.key});
  final String texto;
  @override
  Widget build(BuildContext context) {
    debugPrint('build Rotulo $texto');
    return Text(texto, style: Theme.of(context).textTheme.titleMedium);
  }
}

// Stateful: guarda _valor no State, que sobrevive aos rebuilds.
class Contador extends StatefulWidget {
  const Contador({super.key, required this.nome});
  final String nome;
  @override
  State<Contador> createState() => _ContadorState();
}

class _ContadorState extends State<Contador> {
  int _valor = 0;
  @override
  Widget build(BuildContext context) {
    return ListTile(
      title: Rotulo('Contador ${widget.nome}'),
      subtitle: Text('valor: $_valor'),
      trailing: IconButton(
        icon: const Icon(Icons.add),
        onPressed: () => setState(() => _valor++),
      ),
    );
  }
}

class TelaContadores extends StatefulWidget {
  const TelaContadores({super.key});
  @override
  State<TelaContadores> createState() => _TelaContadoresState();
}

class _TelaContadoresState extends State<TelaContadores> {
  List<String> _nomes = ['A', 'B'];
  bool _usarKeys = false;
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Stateless vs Stateful')),
      body: Column(children: [
        SwitchListTile(
          title: const Text('Usar ValueKey'),
          value: _usarKeys,
          onChanged: (v) => setState(() => _usarKeys = v),
        ),
        for (final n in _nomes) Contador(key: _usarKeys ? ValueKey(n) : null, nome: n),
        FilledButton(
          onPressed: () => setState(() => _nomes = _nomes.reversed.toList()),
          child: const Text('Trocar ordem'),
        ),
      ]),
    );
  }
}
```

O que observar: incremente A algumas vezes e toque em "Trocar ordem". Sem keys, os nomes trocam mas os valores ficam na posição (o Element casa por tipo e posição, e reaproveita o State). Com `ValueKey`, o valor acompanha o contador. No log, `Rotulo` é reconstruído a cada `setState` do pai, o que é barato por ser Stateless.

---

## 3. Estrutura de um app

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MeuApp());

class MeuApp extends StatelessWidget {
  const MeuApp({super.key});
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Meu App',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.indigo),
      ),
      home: const HomePage(),
    );
  }
}

class HomePage extends StatelessWidget {
  const HomePage({super.key});
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Início')),
      body: const Center(child: Text('Conteúdo')),
      floatingActionButton: FloatingActionButton(
        onPressed: () {},
        child: const Icon(Icons.add),
      ),
    );
  }
}
```

`MaterialApp` provê tema, navegação, localização e `MediaQuery`. `Scaffold` provê a estrutura de página (app bar, body, FAB, drawer, bottom bar, snackbars). `SafeArea` evita áreas do sistema (notch, barra de status) quando você não usa Scaffold/AppBar.

Para temas avançados, veja o capítulo de Theming; para rotas, o de Navegação.

---

## 4. Layout: constraints go down, sizes go up

A regra central do layout em Flutter:

1. O **pai** passa **constraints** (largura/altura mínima e máxima) ao filho.
2. O **filho** escolhe um tamanho dentro dessas constraints e o devolve.
3. O **pai** posiciona o filho.

O filho nunca decide sua posição, e não pode ultrapassar as constraints. Conclusões úteis:

| Constraint recebida | Significado |
|---|---|
| **tight** (min == max) | tamanho forçado; filho não escolhe |
| **loose** (min = 0, max > 0) | filho escolhe entre 0 e max |
| **unbounded** (max = infinito) | filho pode ter qualquer tamanho; widgets que "expandem" quebram aqui |

```dart
// Container sem filho expande ao máximo; com filho, ajusta-se a ele.
// Dentro de Center (constraints loose), 100x100 é respeitado:
const Center(child: SizedBox(width: 100, height: 100, child: ColoredBox(color: Colors.red)));

// Na raiz (tight, tela inteira), o 100x100 é IGNORADO e preenche a tela:
// SizedBox(width: 100, height: 100) como home -> ocupa tudo, pois recebe constraints tight.

```

Para depurar: Flutter DevTools > Widget Inspector, "Layout Explorer" e `debugPaintSizeEnabled = true`.

Erro clássico, constraints ilimitadas:

```dart
// ERRADO: ListView dentro de Column (altura ilimitada)
Column(children: [
  ListView(children: const [Text('a')]),   // "Vertical viewport was given unbounded height"
]);

// CERTO 1: Expanded dá altura limitada
Column(children: [
  Expanded(child: ListView(children: const [Text('a')])),
]);

// CERTO 2: shrinkWrap (só para listas curtas; custa performance)
// ListView(shrinkWrap: true, physics: const NeverScrollableScrollPhysics())
```

### Mini-projeto: laboratório de constraints

Objetivo: enxergar as constraints que o pai entrega ao filho e por que um `SizedBox` às vezes é ignorado.

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: LabConstraints()));

class LabConstraints extends StatefulWidget {
  const LabConstraints({super.key});
  @override
  State<LabConstraints> createState() => _LabConstraintsState();
}

class _LabConstraintsState extends State<LabConstraints> {
  double _largura = 150;
  bool _centro = false;

  @override
  Widget build(BuildContext context) {
    // O filho pede _largura x 80 e mostra o que REALMENTE recebeu do pai.
    final filho = SizedBox(
      width: _largura,
      height: 80,
      child: LayoutBuilder(
        builder: (_, c) => ColoredBox(
          color: Colors.indigo,
          child: Center(
            child: Text(
              'w ${c.minWidth.round()}-${c.maxWidth.round()}\n'
              'h ${c.minHeight.round()}-${c.maxHeight.round()}',
              textAlign: TextAlign.center,
              style: const TextStyle(color: Colors.white),
            ),
          ),
        ),
      ),
    );
    return Scaffold(
      appBar: AppBar(title: const Text('Constraints')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(children: [
          Text('Pede ${_largura.round()} x 80'),
          Slider(min: 50, max: 400, value: _largura, onChanged: (v) => setState(() => _largura = v)),
          SwitchListTile(
            title: const Text('Envolver em Center (constraints loose)'),
            value: _centro,
            onChanged: (v) => setState(() => _centro = v),
          ),
          // O pai impõe 300x200 tight ao que estiver dentro da borda.
          SizedBox(
            width: 300,
            height: 200,
            child: DecoratedBox(
              decoration: BoxDecoration(border: Border.all()),
              child: _centro ? Center(child: filho) : filho,
            ),
          ),
        ]),
      ),
    );
  }
}
```

O que observar: sem `Center`, o filho recebe min = max = 300x200 (tight) e ignora o tamanho pedido. Com `Center`, recebe 0 a 300 x 0 a 200 (loose) e respeita 80 de altura e a largura do slider, limitado a 300. Arrastar o slider acima de 300 nunca passa disso: o filho não ultrapassa as constraints.

---

## 5. Row, Column, Expanded e Flexible

`Row` e `Column` são `Flex` horizontal e vertical. O eixo principal (`mainAxis`) é o da direção; o cruzado (`crossAxis`) é o perpendicular.

```dart
Column(
  mainAxisAlignment: MainAxisAlignment.spaceBetween, // distribui no eixo principal
  crossAxisAlignment: CrossAxisAlignment.start,      // alinha no eixo cruzado
  mainAxisSize: MainAxisSize.max,                    // ocupa todo o espaço (min = encolhe)
  children: const [
    Text('Título'),
    Text('Subtítulo'),
  ],
);
```

`Expanded` e `Flexible` dividem o espaço restante entre filhos por `flex`:

```dart
Row(
  children: [
    const Icon(Icons.person),
    const SizedBox(width: 8),
    Expanded(                       // ocupa todo o espaço sobrando (fit: tight)
      child: Text(
        'Um nome muito longo que precisa truncar sem estourar a linha',
        overflow: TextOverflow.ellipsis,
        maxLines: 1,
      ),
    ),
    const Text('R\$ 10'),
  ],
);

Row(
  children: [
    Expanded(flex: 2, child: Container(height: 40, color: Colors.blue)),   // 2/3
    Expanded(flex: 1, child: Container(height: 40, color: Colors.green)),  // 1/3
  ],
);
```

| Widget | Comportamento |
|---|---|
| `Expanded` / `Flexible` | preenche (tight) / pode ser menor que (loose) o espaço alocado |
| `Spacer` | `Expanded` vazio, empurra os vizinhos |

Overflow "A RenderFlex overflowed by N pixels": o conteúdo não cabe. Soluções: `Expanded`/`Flexible` no texto longo, `SingleChildScrollView`, `Wrap` para quebrar linha, ou reduzir conteúdo.

```dart
Wrap(
  spacing: 8,
  runSpacing: 4,
  children: [for (final t in ['flutter', 'dart']) Chip(label: Text(t))],
);
```

### Mini-projeto: cartão de perfil

Objetivo: combinar `Row`, `Column`, `Expanded` com `flex` e truncamento de texto sem overflow.

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(
      home: Scaffold(body: Center(child: CartaoPerfil())),
    ));

class CartaoPerfil extends StatelessWidget {
  const CartaoPerfil({super.key});
  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.all(16),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Row(children: [
            const CircleAvatar(radius: 28, child: Text('AL')),
            const SizedBox(width: 12),
            const Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(
                  'Ada Lovelace, matemática e pioneira da computação',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(fontWeight: FontWeight.bold),
                ),
                Text('Engenheira de software'),
              ]),
            ),
            const Chip(label: Text('Pro')),
          ]),
          const SizedBox(height: 16),
          const Row(children: [
            Expanded(flex: 2, child: Metrica('Projetos', '42')),
            Expanded(child: Metrica('Seguidores', '1,2k')),
            Expanded(child: Metrica('Seguindo', '87')),
          ]),
          const SizedBox(height: 16),
          Row(children: [
            Expanded(child: FilledButton(onPressed: () {}, child: const Text('Seguir'))),
            const SizedBox(width: 8),
            OutlinedButton(onPressed: () {}, child: const Text('Mensagem')),
          ]),
        ]),
      ),
    );
  }
}

class Metrica extends StatelessWidget {
  const Metrica(this.rotulo, this.valor, {super.key});
  final String rotulo, valor;
  @override
  Widget build(BuildContext context) => Column(children: [
        Text(valor, style: Theme.of(context).textTheme.titleLarge),
        Text(rotulo, style: Theme.of(context).textTheme.bodySmall),
      ]);
}
```

O que observar: o nome longo é cortado porque está em `Expanded`; sem ele, haveria `RenderFlex overflowed`. Em "Projetos", `flex: 2` dá o dobro de espaço às outras métricas. Remova o `Expanded` do primeiro botão e veja o botão encolher ao tamanho do conteúdo. Estreite a janela (desktop/web) para testar.

---

## 6. Stack, Align e Positioned

`Stack` sobrepõe filhos. Não posicionados seguem `alignment`; `Positioned` ancora em bordas.

```dart
Stack(
  alignment: Alignment.center,
  clipBehavior: Clip.none,
  children: [
    Container(width: 200, height: 200, color: Colors.indigo.shade100),
    const Icon(Icons.star, size: 64),
    const Positioned(top: 8, right: 8, child: Icon(Icons.close)),
  ],
);
```

`Align`/`Center` posicionam um filho dentro do pai. `FractionallySizedBox` define tamanho proporcional. Para badge sobre ícone existe `Badge` do Material 3.

### Mini-projeto: avatar com badge e legenda sobreposta

Objetivo: usar `Stack`, `Positioned` e `Align` para sobrepor badge de notificação, indicador de status e legenda.

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: TelaAvatar()));

class TelaAvatar extends StatefulWidget {
  const TelaAvatar({super.key});
  @override
  State<TelaAvatar> createState() => _TelaAvatarState();
}

class _TelaAvatarState extends State<TelaAvatar> {
  int _notificacoes = 3;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Stack')),
      body: Center(
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Stack(
            clipBehavior: Clip.none, // permite o badge vazar para fora do avatar
            children: [
              const CircleAvatar(radius: 44, child: Text('DB', style: TextStyle(fontSize: 28))),
              Positioned(
                top: -4,
                right: -8,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                  decoration: BoxDecoration(
                    color: Colors.red,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: Colors.white, width: 2),
                  ),
                  child: Text('$_notificacoes', style: const TextStyle(color: Colors.white, fontSize: 12)),
                ),
              ),
              Positioned(
                bottom: 2,
                right: 2,
                child: Container(
                  width: 18,
                  height: 18,
                  decoration: BoxDecoration(
                    color: Colors.green,
                    shape: BoxShape.circle,
                    border: Border.all(color: Colors.white, width: 2),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          FilledButton(
            onPressed: () => setState(() => _notificacoes++),
            child: const Text('Nova notificação'),
          ),
          const SizedBox(height: 32),
          // Stack com filho não posicionado dimensiona o conjunto; Align ancora a legenda.
          ClipRRect(
            borderRadius: BorderRadius.circular(12),
            child: Stack(children: [
              Container(
                width: 260,
                height: 120,
                decoration: const BoxDecoration(
                  gradient: LinearGradient(colors: [Colors.indigo, Colors.teal]),
                ),
              ),
              const Positioned.fill(
                child: Align(
                  alignment: Alignment.bottomLeft,
                  child: Padding(
                    padding: EdgeInsets.all(12),
                    child: Text('Legenda no canto', style: TextStyle(color: Colors.white)),
                  ),
                ),
              ),
            ]),
          ),
        ]),
      ),
    );
  }
}
```

O que observar: com `clipBehavior: Clip.none` o badge ultrapassa a borda do avatar; mude para `Clip.hardEdge` e ele é cortado. Os filhos do `Stack` são desenhados na ordem da lista (o último fica por cima). Troque `Positioned.fill` + `Align` por `Positioned(bottom: 0, left: 0, ...)` e compare as duas formas de ancorar.

---

## 7. Container, Padding, SizedBox e companhia

`Container` é conveniência que combina vários widgets. Prefira o widget específico quando só precisa de um efeito.

| Necessidade | Widget leve |
|---|---|
| espaço interno | `Padding` |
| tamanho fixo / espaçamento | `SizedBox` |
| só cor de fundo | `ColoredBox` |
| borda, sombra, raio, gradiente | `DecoratedBox` / `Container(decoration:)` |
| recortar com cantos | `ClipRRect` |

Atenção: `Container` com `color` e `decoration` ao mesmo tempo lança erro; ponha a cor dentro da `BoxDecoration`. Para cards use `Card` (Material).

---

## 8. Text, Image e Icon

```dart
Text(
  'Olá, Flutter',
  style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.bold),
  maxLines: 2,
  overflow: TextOverflow.ellipsis,
  textAlign: TextAlign.center,
);

// Imagens
Image.asset('assets/logo.png', width: 80);
Image.network(
  'https://picsum.photos/200',
  fit: BoxFit.cover,
  errorBuilder: (_, __, ___) => const Icon(Icons.broken_image),
);

const Icon(Icons.favorite, color: Colors.red);
```

Declare os assets no `pubspec.yaml` em `flutter: assets: [assets/logo.png, assets/images/]` e rode `flutter pub get`.

Para cache de imagens de rede use `cached_network_image` (confira a versão atual no pub.dev). Defina `fit` e dimensões para evitar saltos de layout.

---

## 9. Botões e gestos

| Widget | Uso |
|---|---|
| `FilledButton` | ação primária |
| `OutlinedButton` | ação secundária |
| `TextButton` | ação terciária, diálogos |
| `IconButton` | ação com ícone |
| `FloatingActionButton` | ação principal da tela |

```dart
Column(children: [
  FilledButton(onPressed: () {}, child: const Text('Salvar')),
  FilledButton.icon(
    onPressed: null,                       // null desabilita o botão
    icon: const Icon(Icons.save),
    label: const Text('Salvar'),
  ),
  OutlinedButton(onPressed: () {}, child: const Text('Cancelar')),
  TextButton(onPressed: () {}, child: const Text('Saiba mais')),
  IconButton(onPressed: () {}, icon: const Icon(Icons.delete), tooltip: 'Excluir'),
]);

```

`InkWell` mostra ripple e exige um ancestral `Material`; `GestureDetector` não tem feedback visual. Alvos de toque devem ter pelo menos 48x48 dp por acessibilidade; use `tooltip` e `Semantics`.

---

## 10. Listas, grids e slivers

`ListView.builder` constrói itens sob demanda (lazy): obrigatório para listas longas.

```dart
class ListaTarefas extends StatelessWidget {
  const ListaTarefas({super.key, required this.itens});
  final List<String> itens;
  @override
  Widget build(BuildContext context) {
    return ListView.separated(
      padding: const EdgeInsets.all(16),
      itemCount: itens.length,
      separatorBuilder: (_, __) => const Divider(height: 1),
      itemBuilder: (context, i) => ListTile(
        key: ValueKey(itens[i]),
        leading: CircleAvatar(child: Text('${i + 1}')),
        title: Text(itens[i]),
        trailing: const Icon(Icons.chevron_right),
        onTap: () {},
      ),
    );
  }
}

```

### Slivers básicos

Slivers são pedaços roláveis combináveis em um único `CustomScrollView`, com um único scroll.

```dart
CustomScrollView(
  slivers: [
    const SliverAppBar(
      pinned: true,
      expandedHeight: 160,
      flexibleSpace: FlexibleSpaceBar(title: Text('Catálogo')),
    ),
    SliverGrid.builder(
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(crossAxisCount: 2),
      itemCount: 6,
      itemBuilder: (_, i) => Card(child: Center(child: Text('G$i'))),
    ),
    SliverList.builder(
      itemCount: 30,
      itemBuilder: (_, i) => ListTile(title: Text('Linha $i')),
    ),
  ],
);
```

| Necessidade | Solução |
|---|---|
| lista longa | `ListView.builder` |
| lista curta dentro de scroll | `ListView(shrinkWrap: true)` ou slivers |
| grid + lista no mesmo scroll | `CustomScrollView` com slivers |
| cabeçalho que colapsa | `SliverAppBar` |
| widget normal dentro de sliver | `SliverToBoxAdapter` |

Para otimização de listas grandes, veja o capítulo de Performance.

### Mini-projeto: galeria com GridView

Objetivo: grid com número de colunas ajustável e seleção de item, sem depender de rede.

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Galeria()));

class Galeria extends StatefulWidget {
  const Galeria({super.key});
  @override
  State<Galeria> createState() => _GaleriaState();
}

class _GaleriaState extends State<Galeria> {
  int _colunas = 3;
  int? _selecionado;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Galeria')),
      body: Column(children: [
        Padding(
          padding: const EdgeInsets.all(12),
          child: SegmentedButton<int>(
            segments: const [
              ButtonSegment(value: 2, label: Text('2')),
              ButtonSegment(value: 3, label: Text('3')),
              ButtonSegment(value: 4, label: Text('4')),
            ],
            selected: {_colunas},
            onSelectionChanged: (s) => setState(() => _colunas = s.first),
          ),
        ),
        Expanded( // o grid precisa de altura limitada
          child: GridView.builder(
            padding: const EdgeInsets.all(12),
            gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: _colunas,
              mainAxisSpacing: 8,
              crossAxisSpacing: 8,
            ),
            itemCount: 30,
            itemBuilder: (_, i) {
              final cor = Colors.primaries[i % Colors.primaries.length];
              return GestureDetector(
                onTap: () => setState(() => _selecionado = i),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 150),
                  decoration: BoxDecoration(
                    color: cor.shade300,
                    borderRadius: BorderRadius.circular(12),
                    border: _selecionado == i ? Border.all(width: 4) : null,
                  ),
                  child: Center(child: Text('${i + 1}')),
                ),
              );
            },
          ),
        ),
      ]),
    );
  }
}
```

O que observar: trocar `crossAxisCount` reflui os itens sem reiniciar o app. Troque o delegate por `SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: 120, ...)` para que as colunas dependam da largura da tela. Retire o `Expanded` e veja o erro de altura ilimitada.

### Mini-projeto: SliverAppBar com lista

Objetivo: cabeçalho que colapsa e rolagem única combinando widget comum e lista lazy.

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: TelaSlivers()));

class TelaSlivers extends StatelessWidget {
  const TelaSlivers({super.key});
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: CustomScrollView(
        slivers: [
          SliverAppBar(
            pinned: true,
            expandedHeight: 180,
            flexibleSpace: FlexibleSpaceBar(
              title: const Text('Catálogo'),
              background: DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: [Colors.indigo.shade200, Colors.indigo.shade700],
                  ),
                ),
              ),
            ),
          ),
          const SliverToBoxAdapter(
            child: Padding(
              padding: EdgeInsets.all(16),
              child: Text('Itens recentes', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            ),
          ),
          SliverList.builder(
            itemCount: 40,
            itemBuilder: (_, i) => ListTile(
              leading: CircleAvatar(child: Text('${i + 1}')),
              title: Text('Item ${i + 1}'),
              subtitle: const Text('Descrição curta'),
            ),
          ),
        ],
      ),
    );
  }
}
```

O que observar: ao rolar, a barra encolhe até a altura de toolbar e fica fixa (`pinned`). Adicione `floating: true, snap: true` para a barra reaparecer ao rolar para cima. Há um único scroll; não há `ListView` aninhado.

---

## 11. Layout responsivo

```dart
class Responsivo extends StatelessWidget {
  const Responsivo({super.key});
  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(builder: (context, c) {
      // c são as constraints recebidas do pai
      if (c.maxWidth >= 840) return const Row(children: [SizedBox(width: 240, child: Placeholder()), Expanded(child: Placeholder())]);
      return const Center(child: Text('celular'));
    });
  }
}
```

`LayoutBuilder` reage ao espaço do pai (preferível para componentes); `MediaQuery.sizeOf(context)` reage à janela. `OrientationBuilder`, `Flexible`, `FittedBox` e `AspectRatio` complementam. Use `MediaQuery.paddingOf(context)` para insets seguros.

### Mini-projeto: shell responsivo com breakpoints

Objetivo: trocar a navegação conforme a largura: barra inferior (celular), rail (tablet) e rail estendido (desktop).

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: ShellResponsivo()));

class ShellResponsivo extends StatefulWidget {
  const ShellResponsivo({super.key});
  @override
  State<ShellResponsivo> createState() => _ShellResponsivoState();
}

class _ShellResponsivoState extends State<ShellResponsivo> {
  static const _destinos = [
    ('Início', Icons.home),
    ('Buscar', Icons.search),
    ('Perfil', Icons.person),
  ];
  int _i = 0;

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(builder: (context, c) {
      final w = c.maxWidth;
      void selecionar(int i) => setState(() => _i = i);
      final corpo = Center(
        child: Text(
          '${_destinos[_i].$1}\nlargura: ${w.round()} dp',
          textAlign: TextAlign.center,
          style: Theme.of(context).textTheme.headlineSmall,
        ),
      );
      if (w < 600) {
        return Scaffold(
          body: corpo,
          bottomNavigationBar: NavigationBar(
            selectedIndex: _i,
            onDestinationSelected: selecionar,
            destinations: [
              for (final d in _destinos) NavigationDestination(icon: Icon(d.$2), label: d.$1),
            ],
          ),
        );
      }
      final estendido = w >= 1000;
      return Scaffold(
        body: Row(children: [
          NavigationRail(
            extended: estendido,
            labelType: estendido ? NavigationRailLabelType.none : NavigationRailLabelType.all,
            selectedIndex: _i,
            onDestinationSelected: selecionar,
            destinations: [
              for (final d in _destinos)
                NavigationRailDestination(icon: Icon(d.$2), label: Text(d.$1)),
            ],
          ),
          const VerticalDivider(width: 1),
          Expanded(child: corpo),
        ]),
      );
    });
  }
}
```

O que observar: rode no Chrome (`flutter run -d chrome`) ou desktop e redimensione a janela: em 600 e 1000 dp a navegação muda de forma, mantendo o item selecionado, pois o `State` fica fora do `LayoutBuilder`. Use `MediaQuery.sizeOf(context)` no lugar do `LayoutBuilder` e note que ele reage à janela, não ao espaço do pai.

---

## 12. TextField, Form e validação

```dart
class FormularioCadastro extends StatefulWidget {
  const FormularioCadastro({super.key});
  @override
  State<FormularioCadastro> createState() => _FormularioCadastroState();
}

class _FormularioCadastroState extends State<FormularioCadastro> {
  final _formKey = GlobalKey<FormState>();
  final _email = TextEditingController();
  final _senhaFoco = FocusNode();
  bool _ocultar = true;
  @override
  void dispose() {
    _email.dispose();
    _senhaFoco.dispose();
    super.dispose();
  }
  String? _validaEmail(String? v) {
    if (v == null || v.trim().isEmpty) return 'Informe o e-mail';
    return RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$').hasMatch(v.trim()) ? null : 'E-mail inválido';
  }
  void _enviar() {
    if (!_formKey.currentState!.validate()) return;
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Bem-vindo, ${_email.text}')));
  }
  @override
  Widget build(BuildContext context) {
    return Form(
      key: _formKey,
      autovalidateMode: AutovalidateMode.onUserInteraction,
      child: Column(children: [
        TextFormField(
          controller: _email,
          keyboardType: TextInputType.emailAddress,
          textInputAction: TextInputAction.next,
          onFieldSubmitted: (_) => _senhaFoco.requestFocus(),
          decoration: const InputDecoration(labelText: 'E-mail', border: OutlineInputBorder()),
          validator: _validaEmail,
        ),
        const SizedBox(height: 12),
        TextFormField(
          focusNode: _senhaFoco,
          obscureText: _ocultar,
          decoration: InputDecoration(
            labelText: 'Senha',
            border: const OutlineInputBorder(),
            suffixIcon: IconButton(
              icon: Icon(_ocultar ? Icons.visibility : Icons.visibility_off),
              onPressed: () => setState(() => _ocultar = !_ocultar),
            ),
          ),
          validator: (v) => (v ?? '').length < 8 ? 'Mínimo 8 caracteres' : null,
          onFieldSubmitted: (_) => _enviar(),
        ),
        const SizedBox(height: 16),
        FilledButton(onPressed: _enviar, child: const Text('Cadastrar')),
      ]),
    );
  }
}
```

Pontos-chave:

- `TextEditingController` e `FocusNode` são criados no `initState`/campo e **descartados no `dispose`**.
- `keyboardType`, `textInputAction` e `inputFormatters` melhoram a UX (`FilteringTextInputFormatter.digitsOnly`).
- Formulário em tela rolável: envolva em `SingleChildScrollView` para o teclado não cobrir os campos.

### Mini-projeto: formulário de cadastro com validação

Objetivo: validar campos dependentes (confirmação de senha) e um aceite de termos dentro do mesmo `Form`.

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: CadastroPage()));

class CadastroPage extends StatefulWidget {
  const CadastroPage({super.key});
  @override
  State<CadastroPage> createState() => _CadastroPageState();
}

class _CadastroPageState extends State<CadastroPage> {
  final _form = GlobalKey<FormState>();
  final _nome = TextEditingController();
  final _email = TextEditingController();
  final _senha = TextEditingController();
  final _confirma = TextEditingController();

  @override
  void dispose() {
    for (final c in [_nome, _email, _senha, _confirma]) {
      c.dispose();
    }
    super.dispose();
  }

  String? _obrigatorio(String? v) => (v ?? '').trim().isEmpty ? 'Campo obrigatório' : null;

  void _enviar() {
    if (!_form.currentState!.validate()) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Conta criada para ${_nome.text.trim()}')),
    );
    _form.currentState!.reset();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Cadastro')),
      body: Form(
        key: _form,
        autovalidateMode: AutovalidateMode.onUserInteraction,
        child: ListView(padding: const EdgeInsets.all(16), children: [
          TextFormField(
            controller: _nome,
            textInputAction: TextInputAction.next,
            decoration: const InputDecoration(labelText: 'Nome', border: OutlineInputBorder()),
            validator: _obrigatorio,
          ),
          const SizedBox(height: 12),
          TextFormField(
            controller: _email,
            keyboardType: TextInputType.emailAddress,
            textInputAction: TextInputAction.next,
            decoration: const InputDecoration(labelText: 'E-mail', border: OutlineInputBorder()),
            validator: (v) => RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$').hasMatch((v ?? '').trim())
                ? null
                : 'E-mail inválido',
          ),
          const SizedBox(height: 12),
          TextFormField(
            controller: _senha,
            obscureText: true,
            decoration: const InputDecoration(labelText: 'Senha', border: OutlineInputBorder()),
            validator: (v) => (v ?? '').length < 8 ? 'Mínimo 8 caracteres' : null,
          ),
          const SizedBox(height: 12),
          TextFormField(
            controller: _confirma,
            obscureText: true,
            decoration: const InputDecoration(labelText: 'Confirmar senha', border: OutlineInputBorder()),
            validator: (v) => v != _senha.text ? 'As senhas não conferem' : null,
            onFieldSubmitted: (_) => _enviar(),
          ),
          FormField<bool>(
            initialValue: false,
            validator: (v) => v == true ? null : 'Aceite os termos para continuar',
            builder: (campo) => Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              CheckboxListTile(
                contentPadding: EdgeInsets.zero,
                controlAffinity: ListTileControlAffinity.leading,
                title: const Text('Li e aceito os termos'),
                value: campo.value,
                onChanged: campo.didChange,
              ),
              if (campo.hasError)
                Text(campo.errorText!, style: TextStyle(color: Theme.of(context).colorScheme.error)),
            ]),
          ),
          const SizedBox(height: 16),
          FilledButton(onPressed: _enviar, child: const Text('Criar conta')),
        ]),
      ),
    );
  }
}
```

O que observar: erros aparecem por campo conforme o usuário interage (`onUserInteraction`); ao tocar em "Criar conta" com tudo vazio, todos são validados de uma vez. A confirmação lê `_senha.text` no validator. `reset()` limpa os campos e os erros após o sucesso. O `ListView` mantém o formulário rolável com o teclado aberto.

---

## 13. Projeto sugerido 1: app de notas

Objetivo: praticar `StatefulWidget`, `ListView`, `Form`, `Dismissible` e navegação simples, ainda em memória (a persistência vem no capítulo de Persistência).

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: NotasPage()));

class Nota {
  Nota({required this.id, required this.titulo, this.texto = ''});
  final int id;
  String titulo;
  String texto;
}

class NotasPage extends StatefulWidget {
  const NotasPage({super.key});
  @override
  State<NotasPage> createState() => _NotasPageState();
}

class _NotasPageState extends State<NotasPage> {
  final List<Nota> _notas = [];
  int _proximoId = 1;
  Future<void> _editar([Nota? nota]) async {
    final resultado = await Navigator.of(context).push<Nota>(
      MaterialPageRoute(builder: (_) => EditorPage(nota: nota)),
    );
    if (resultado == null) return;
    setState(() {
      if (nota == null) {
        _notas.insert(0, Nota(id: _proximoId++, titulo: resultado.titulo, texto: resultado.texto));
      } else {
        nota
          ..titulo = resultado.titulo
          ..texto = resultado.texto;
      }
    });
  }
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notas')),
      floatingActionButton: FloatingActionButton(
        onPressed: _editar,
        child: const Icon(Icons.add),
      ),
      body: _notas.isEmpty
          ? const Center(child: Text('Nenhuma nota ainda'))
          : ListView.builder(
              itemCount: _notas.length,
              itemBuilder: (_, i) {
                final n = _notas[i];
                return Dismissible(
                  key: ValueKey(n.id),
                  background: const ColoredBox(color: Colors.red),
                  onDismissed: (_) => setState(() => _notas.removeAt(i)),
                  child: ListTile(
                    title: Text(n.titulo),
                    subtitle: Text(n.texto, maxLines: 1, overflow: TextOverflow.ellipsis),
                    onTap: () => _editar(n),
                  ),
                );
              },
            ),
    );
  }
}

class EditorPage extends StatefulWidget {
  const EditorPage({super.key, this.nota});
  final Nota? nota;
  @override
  State<EditorPage> createState() => _EditorPageState();
}

class _EditorPageState extends State<EditorPage> {
  final _form = GlobalKey<FormState>();
  late final _titulo = TextEditingController(text: widget.nota?.titulo);
  late final _texto = TextEditingController(text: widget.nota?.texto);
  @override
  void dispose() {
    _titulo.dispose();
    _texto.dispose();
    super.dispose();
  }
  void _salvar() {
    if (!_form.currentState!.validate()) return;
    Navigator.of(context).pop(Nota(id: 0, titulo: _titulo.text.trim(), texto: _texto.text));
  }
  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Nota'), actions: [
          IconButton(onPressed: _salvar, icon: const Icon(Icons.check)),
        ]),
        body: Form(
          key: _form,
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(children: [
              TextFormField(
                controller: _titulo,
                decoration: const InputDecoration(labelText: 'Título'),
                validator: (v) => (v ?? '').trim().isEmpty ? 'Obrigatório' : null,
              ),
              Expanded(
                child: TextFormField(
                  controller: _texto,
                  maxLines: null,
                  expands: true,
                  textAlignVertical: TextAlignVertical.top,
                  decoration: const InputDecoration(labelText: 'Texto'),
                ),
              ),
            ]),
          ),
        ),
      );
}
```

Evoluções sugeridas: busca com `SearchBar`, cores por nota, ordenação, persistir com SQLite/Hive, migrar o estado para Riverpod ou Bloc (capítulo de Estado) e navegação com GoRouter.

---

## 14. Projeto sugerido 2: Pokédex

Consome a PokéAPI (`https://pokeapi.co/api/v2/pokemon?limit=40`) e mostra um grid com imagem e nome. Pratica `FutureBuilder`, `GridView`, `Image.network` e tratamento de loading/erro. O cliente HTTP avançado (Dio, interceptors) vem no capítulo de API.

Adicione `http` ao `pubspec.yaml` (`flutter pub add http`; confira a versão atual no pub.dev).

```dart
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

class Pokemon {
  const Pokemon({required this.id, required this.nome});
  final int id;
  final String nome;
  String get imagem =>
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/$id.png';
  factory Pokemon.fromJson(Map<String, dynamic> j) {
    final url = j['url'] as String;
    final id = int.parse(url.split('/').where((s) => s.isNotEmpty).last);
    return Pokemon(id: id, nome: j['name'] as String);
  }
}

Future<List<Pokemon>> buscarPokemons() async {
  final r = await http.get(Uri.parse('https://pokeapi.co/api/v2/pokemon?limit=40'));
  if (r.statusCode != 200) throw Exception('HTTP ${r.statusCode}');
  final lista = (jsonDecode(r.body) as Map<String, dynamic>)['results'] as List<dynamic>;
  return [for (final j in lista) Pokemon.fromJson(j as Map<String, dynamic>)];
}

class PokedexPage extends StatefulWidget {
  const PokedexPage({super.key});
  @override
  State<PokedexPage> createState() => _PokedexPageState();
}

class _PokedexPageState extends State<PokedexPage> {
  late Future<List<Pokemon>> _futuro = buscarPokemons();   // criado UMA vez, não no build
  void _recarregar() => setState(() => _futuro = buscarPokemons());
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Pokédex')),
      body: FutureBuilder<List<Pokemon>>(
        future: _futuro,
        builder: (context, snap) {
          if (snap.connectionState != ConnectionState.done) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snap.hasError) {
            return Center(
              child: TextButton(onPressed: _recarregar, child: const Text('Falhou. Tentar de novo')),
            );
          }
          final itens = snap.data!;
          return GridView.builder(
            padding: const EdgeInsets.all(12),
            gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
              maxCrossAxisExtent: 180, mainAxisSpacing: 12, crossAxisSpacing: 12,
            ),
            itemCount: itens.length,
            itemBuilder: (_, i) => Card(
              clipBehavior: Clip.antiAlias,
              child: Column(children: [
                Expanded(child: Image.network(itens[i].imagem, fit: BoxFit.contain)),
                Padding(
                  padding: const EdgeInsets.all(8),
                  child: Text('#${itens[i].id} ${itens[i].nome}', overflow: TextOverflow.ellipsis),
                ),
              ]),
            ),
          );
        },
      ),
    );
  }
}
```

No Android, o acesso à internet em release exige `<uses-permission android:name="android.permission.INTERNET"/>` no manifesto principal. Erro comum: criar o `Future` dentro de `build` (refaz a requisição a cada rebuild). Evoluções: tela de detalhe com `Hero`, busca, paginação com scroll infinito, favoritos, cache offline (capítulo Offline-First) e Riverpod.

---

## 15. Projeto: catálogo responsivo

Junta o que o capítulo cobriu: lista e grade alternáveis, detalhe com layout adaptável, formulário com validação e retorno de dados via `Navigator`. Os dados ficam em memória; sem pacotes externos.

```text
lib/
├── main.dart
├── models/produto.dart
├── data/produtos_iniciais.dart
├── widgets/produto_item.dart
└── pages/
    ├── catalogo_page.dart
    ├── detalhe_page.dart
    └── formulario_page.dart
```

`lib/models/produto.dart`

```dart
class Produto {
  const Produto({
    required this.id,
    required this.nome,
    required this.preco,
    required this.categoria,
    this.descricao = '',
  });
  final int id;
  final String nome;
  final double preco;
  final String categoria;
  final String descricao;

  String get precoFmt => 'R\$ ${preco.toStringAsFixed(2).replaceAll('.', ',')}';
}
```

`lib/data/produtos_iniciais.dart`

```dart
import '../models/produto.dart';

const categorias = ['Periféricos', 'Áudio', 'Monitores'];

const produtosIniciais = [
  Produto(id: 1, nome: 'Teclado mecânico', preco: 349.9, categoria: 'Periféricos', descricao: 'Switches táteis, layout ABNT2 e iluminação por tecla.'),
  Produto(id: 2, nome: 'Mouse sem fio', preco: 129.0, categoria: 'Periféricos', descricao: 'Sensor de 4000 DPI e bateria de até 12 meses.'),
  Produto(id: 3, nome: 'Fone over-ear', preco: 459.5, categoria: 'Áudio', descricao: 'Cancelamento de ruído ativo e 30 horas de bateria.'),
  Produto(id: 4, nome: 'Caixa de som', preco: 219.9, categoria: 'Áudio', descricao: 'Bluetooth 5, resistente a respingos.'),
  Produto(id: 5, nome: 'Monitor 27" QHD', preco: 1599.0, categoria: 'Monitores', descricao: 'Painel IPS, 144 Hz e entrada USB-C.'),
];
```

`lib/widgets/produto_item.dart`

```dart
import 'package:flutter/material.dart';
import '../models/produto.dart';

IconData iconeDe(String categoria) => switch (categoria) {
      'Periféricos' => Icons.keyboard,
      'Áudio' => Icons.headphones,
      'Monitores' => Icons.monitor,
      _ => Icons.inventory_2,
    };

class ProdutoCard extends StatelessWidget {
  const ProdutoCard({super.key, required this.produto, required this.onTap});
  final Produto produto;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final cores = Theme.of(context).colorScheme;
    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Expanded(
            child: ColoredBox(
              color: cores.primaryContainer,
              child: Center(child: Icon(iconeDe(produto.categoria), size: 48, color: cores.onPrimaryContainer)),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(12),
            child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(produto.nome, maxLines: 1, overflow: TextOverflow.ellipsis, style: Theme.of(context).textTheme.titleSmall),
              Text(produto.precoFmt),
            ]),
          ),
        ]),
      ),
    );
  }
}

class ProdutoTile extends StatelessWidget {
  const ProdutoTile({super.key, required this.produto, required this.onTap});
  final Produto produto;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => ListTile(
        leading: CircleAvatar(child: Icon(iconeDe(produto.categoria))),
        title: Text(produto.nome),
        subtitle: Text(produto.categoria),
        trailing: Text(produto.precoFmt),
        onTap: onTap,
      );
}
```

`lib/pages/catalogo_page.dart`

```dart
import 'package:flutter/material.dart';
import '../data/produtos_iniciais.dart';
import '../models/produto.dart';
import '../widgets/produto_item.dart';
import 'detalhe_page.dart';
import 'formulario_page.dart';

class CatalogoPage extends StatefulWidget {
  const CatalogoPage({super.key});
  @override
  State<CatalogoPage> createState() => _CatalogoPageState();
}

class _CatalogoPageState extends State<CatalogoPage> {
  final List<Produto> _produtos = [...produtosIniciais];
  bool _grade = true;

  Future<void> _novo() async {
    final p = await Navigator.of(context).push<Produto>(
      MaterialPageRoute(builder: (_) => const FormularioPage()),
    );
    if (p != null) setState(() => _produtos.insert(0, p));
  }

  Future<void> _abrir(Produto p) async {
    final excluir = await Navigator.of(context).push<bool>(
      MaterialPageRoute(builder: (_) => DetalhePage(produto: p)),
    );
    if (excluir == true) setState(() => _produtos.remove(p));
  }

  @override
  Widget build(BuildContext context) {
    final Widget conteudo;
    if (_produtos.isEmpty) {
      conteudo = const Center(child: Text('Catálogo vazio'));
    } else if (_grade) {
      conteudo = GridView.builder(
        padding: const EdgeInsets.all(12),
        gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
          maxCrossAxisExtent: 220,
          mainAxisSpacing: 12,
          crossAxisSpacing: 12,
          childAspectRatio: 0.9,
        ),
        itemCount: _produtos.length,
        itemBuilder: (_, i) => ProdutoCard(produto: _produtos[i], onTap: () => _abrir(_produtos[i])),
      );
    } else {
      conteudo = ListView.separated(
        itemCount: _produtos.length,
        separatorBuilder: (_, __) => const Divider(height: 1),
        itemBuilder: (_, i) => ProdutoTile(produto: _produtos[i], onTap: () => _abrir(_produtos[i])),
      );
    }
    return Scaffold(
      appBar: AppBar(
        title: const Text('Catálogo'),
        actions: [
          IconButton(
            tooltip: _grade ? 'Ver como lista' : 'Ver como grade',
            icon: Icon(_grade ? Icons.view_list : Icons.grid_view),
            onPressed: () => setState(() => _grade = !_grade),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _novo,
        icon: const Icon(Icons.add),
        label: const Text('Novo'),
      ),
      // Em telas largas o conteúdo não se espalha além de 1000 dp.
      body: Align(
        alignment: Alignment.topCenter,
        child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 1000), child: conteudo),
      ),
    );
  }
}
```

`lib/pages/detalhe_page.dart`

```dart
import 'package:flutter/material.dart';
import '../models/produto.dart';
import '../widgets/produto_item.dart';

class DetalhePage extends StatelessWidget {
  const DetalhePage({super.key, required this.produto});
  final Produto produto;

  @override
  Widget build(BuildContext context) {
    final tema = Theme.of(context);
    final imagem = SizedBox(
      height: 220,
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: tema.colorScheme.primaryContainer,
          borderRadius: BorderRadius.circular(16),
        ),
        child: Icon(iconeDe(produto.categoria), size: 96, color: tema.colorScheme.onPrimaryContainer),
      ),
    );
    final texto = Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Chip(label: Text(produto.categoria)),
      const SizedBox(height: 8),
      Text(produto.nome, style: tema.textTheme.headlineSmall),
      Text(produto.precoFmt, style: tema.textTheme.titleLarge?.copyWith(color: tema.colorScheme.primary)),
      const SizedBox(height: 16),
      Text(produto.descricao.isEmpty ? 'Sem descrição.' : produto.descricao),
    ]);
    return Scaffold(
      appBar: AppBar(
        title: Text(produto.nome),
        actions: [
          IconButton(
            tooltip: 'Excluir',
            icon: const Icon(Icons.delete),
            onPressed: () => Navigator.of(context).pop(true),
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: LayoutBuilder(
          builder: (_, c) => c.maxWidth >= 700
              ? Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  SizedBox(width: 280, child: imagem),
                  const SizedBox(width: 24),
                  Expanded(child: texto),
                ])
              : ListView(children: [imagem, const SizedBox(height: 16), texto]),
        ),
      ),
    );
  }
}
```

`lib/pages/formulario_page.dart`

```dart
import 'package:flutter/material.dart';
import '../data/produtos_iniciais.dart';
import '../models/produto.dart';

class FormularioPage extends StatefulWidget {
  const FormularioPage({super.key});
  @override
  State<FormularioPage> createState() => _FormularioPageState();
}

class _FormularioPageState extends State<FormularioPage> {
  final _form = GlobalKey<FormState>();
  final _nome = TextEditingController();
  final _preco = TextEditingController();
  final _descricao = TextEditingController();
  String _categoria = categorias.first;

  @override
  void dispose() {
    _nome.dispose();
    _preco.dispose();
    _descricao.dispose();
    super.dispose();
  }

  void _salvar() {
    if (!_form.currentState!.validate()) return;
    Navigator.of(context).pop(Produto(
      id: DateTime.now().millisecondsSinceEpoch,
      nome: _nome.text.trim(),
      preco: double.parse(_preco.text.replaceAll(',', '.')),
      categoria: _categoria,
      descricao: _descricao.text.trim(),
    ));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Novo produto')),
      body: Form(
        key: _form,
        autovalidateMode: AutovalidateMode.onUserInteraction,
        child: Align(
          alignment: Alignment.topCenter,
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 520),
            child: ListView(padding: const EdgeInsets.all(16), children: [
              TextFormField(
                controller: _nome,
                textInputAction: TextInputAction.next,
                decoration: const InputDecoration(labelText: 'Nome', border: OutlineInputBorder()),
                validator: (v) => (v ?? '').trim().isEmpty ? 'Informe o nome' : null,
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _preco,
                keyboardType: const TextInputType.numberWithOptions(decimal: true),
                decoration: const InputDecoration(labelText: 'Preço', prefixText: 'R\$ ', border: OutlineInputBorder()),
                validator: (v) {
                  final n = double.tryParse((v ?? '').replaceAll(',', '.'));
                  return n == null || n <= 0 ? 'Preço inválido' : null;
                },
              ),
              const SizedBox(height: 12),
              DropdownButtonFormField<String>(
                initialValue: _categoria,
                decoration: const InputDecoration(labelText: 'Categoria', border: OutlineInputBorder()),
                items: [for (final c in categorias) DropdownMenuItem(value: c, child: Text(c))],
                onChanged: (v) => setState(() => _categoria = v ?? _categoria),
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _descricao,
                maxLines: 3,
                decoration: const InputDecoration(labelText: 'Descrição', border: OutlineInputBorder()),
              ),
              const SizedBox(height: 16),
              FilledButton(onPressed: _salvar, child: const Text('Salvar')),
            ]),
          ),
        ),
      ),
    );
  }
}
```

`lib/main.dart`

```dart
import 'package:flutter/material.dart';
import 'pages/catalogo_page.dart';

void main() => runApp(const CatalogoApp());

class CatalogoApp extends StatelessWidget {
  const CatalogoApp({super.key});
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Catálogo',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: Colors.indigo)),
      home: const CatalogoPage(),
    );
  }
}
```

Como rodar: `flutter create catalogo`, crie as pastas e arquivos acima em `lib/` e execute `flutter run` (use `-d chrome` para redimensionar a janela).

O que observar:

- A grade usa `maxCrossAxisExtent`: o número de colunas cresce com a largura, e o `ConstrainedBox` limita o conteúdo a 1000 dp.
- O detalhe muda de `Column` para `Row` em 700 dp via `LayoutBuilder`, reaproveitando os mesmos widgets `imagem` e `texto`.
- Dados trafegam por `Navigator.push<T>`/`pop(valor)`: o formulário devolve um `Produto` e o detalhe devolve `true` para excluir.
- Evoluções: busca e filtro por categoria, `Hero` entre card e detalhe, persistência local e estado com Riverpod.

---

## 16. Erros comuns de layout

| Mensagem/sintoma | Causa | Solução |
|---|---|---|
| `RenderFlex overflowed by N pixels` | filhos de Row/Column maiores que o espaço | `Expanded`, `Flexible`, `Wrap`, scroll |
| `Vertical viewport was given unbounded height` | `ListView` em `Column` | envolver em `Expanded` ou `shrinkWrap` |
| `Expanded` fora de Flex: "Incorrect use of ParentDataWidget" | Expanded só vale dentro de Row/Column/Flex | mover para filho direto de Flex |
| `Positioned` fora de Stack | idem | usar apenas dentro de `Stack` |
| Tamanho do SizedBox ignorado | constraints tight do pai | envolver em `Center`/`Align` |
| `setState() called after dispose()` | callback assíncrono tardio | checar `mounted`; cancelar timers/streams |
| Lista perde estado ao reordenar | ausência de `Key` | `ValueKey(id)` |
| `Future` refeito a cada frame | `FutureBuilder(future: chamada())` no build | guardar o Future no State |

## 17. Checklist

- [ ] Entendo as árvores Widget, Element e RenderObject e o papel do `BuildContext`
- [ ] Controllers, focus nodes e subscriptions são liberados em `dispose`
- [ ] Verifico `context.mounted` / `mounted` após `await`
- [ ] Sei explicar "constraints go down, sizes go up" e diagnosticar overflow/unbounded
- [ ] Listas longas usam `ListView.builder`/slivers, com `Key` estável
- [ ] Widgets `const` e extraídos em classes, não em métodos
- [ ] Formulários usam `Form` + `validator` + `TextInputAction`
- [ ] `Future` de `FutureBuilder` criado fora do `build`; cores e fontes vêm do `Theme`
