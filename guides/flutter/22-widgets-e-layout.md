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
- [15. Erros comuns de layout](#15-erros-comuns-de-layout)
- [16. Projeto TaskFlow – Etapa 02: lista, tile e formulário](#16-projeto-taskflow--etapa-02-lista-tile-e-formulário)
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

```dart
```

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

## 15. Erros comuns de layout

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

---

## 16. Projeto TaskFlow – Etapa 02: lista, tile e formulário

### Objetivo e resultado

Na etapa 01 (capítulo de Dart) criamos o domínio do TaskFlow em Dart puro: `Task`, `Priority`, `Result`, `validateTitle` e a extensão `stats`. Agora damos a ele uma interface. Ao final desta etapa o app terá:

- uma tela de lista com contador de pendentes na barra de título;
- um `TaskTile` com checkbox, título riscado quando concluída e botão de excluir;
- um formulário com validação para criar tarefas;
- tema Material 3 claro e escuro a partir de uma cor semente.

Os dados ficam apenas em memória, dentro do `State`, de propósito.

### Passo 1 – Crie o tema

Crie `lib/app/theme.dart`. Uma função gera o `ThemeData` para cada brilho, evitando duplicar configuração.

```dart
// lib/app/theme.dart
import 'package:flutter/material.dart';

/// Tema Material 3 gerado a partir de uma cor semente.
ThemeData buildTheme(Brightness brightness) {
  return ThemeData(
    useMaterial3: true,
    colorScheme: ColorScheme.fromSeed(
      seedColor: Colors.indigo,
      brightness: brightness,
    ),
    inputDecorationTheme: const InputDecorationTheme(
      border: OutlineInputBorder(),
    ),
  );
}
```

### Passo 2 – Crie o widget raiz do app

Crie `lib/app/app.dart`. O `MaterialApp` recebe os dois temas e o Flutter escolhe conforme a configuração do sistema.

```dart
// lib/app/app.dart
import 'package:flutter/material.dart';

import '../features/tasks/presentation/task_list_page.dart';
import 'theme.dart';

class TaskFlowApp extends StatelessWidget {
  const TaskFlowApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'TaskFlow',
      theme: buildTheme(Brightness.light),
      darkTheme: buildTheme(Brightness.dark),
      home: const TaskListPage(),
    );
  }
}
```

Em seguida, simplifique `lib/main.dart`: ele passa a importar `app/app.dart` e executar `void main() => runApp(const TaskFlowApp());`.

### Passo 3 – Crie o TaskTile

Crie `lib/features/tasks/presentation/task_tile.dart`. É um `StatelessWidget` puro: recebe a tarefa e dois callbacks, e não sabe nada sobre onde os dados vivem.

```dart
// lib/features/tasks/presentation/task_tile.dart
import 'package:flutter/material.dart';

import '../domain/task.dart';

class TaskTile extends StatelessWidget {
  const TaskTile({
    super.key,
    required this.task,
    required this.onToggle,
    required this.onDelete,
  });

  final Task task;
  final ValueChanged<bool> onToggle;
  final VoidCallback onDelete;

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    return ListTile(
      leading: Checkbox(
        value: task.done,
        onChanged: (v) => onToggle(v ?? false),
      ),
      title: Text(
        task.title,
        style: task.done
            ? textTheme.bodyLarge
                ?.copyWith(decoration: TextDecoration.lineThrough)
            : textTheme.bodyLarge,
      ),
      subtitle: Text('Prioridade ${task.priority.label}'),
      trailing: IconButton(
        icon: const Icon(Icons.delete_outline),
        tooltip: 'Excluir',
        onPressed: onDelete,
      ),
    );
  }
}
```

### Passo 4 – Crie a página de lista

Crie `lib/features/tasks/presentation/task_list_page.dart`. Os trechos essenciais estão abaixo; o arquivo completo está no Apêndice A, em `lib/features/tasks/presentation/task_list_page.dart`.

```dart
// lib/features/tasks/presentation/task_list_page.dart (trecho)
class _TaskListPageState extends State<TaskListPage> {
  // Dados em memória: nesta etapa o estado vive no próprio State.
  final List<Task> _tasks = [];

  Future<void> _openForm() async {
    final task = await Navigator.of(context).push<Task>(
      MaterialPageRoute(builder: (_) => const TaskFormPage()),
    );
    if (task != null) setState(() => _tasks.add(task));
  }

  void _toggle(Task task, bool done) {
    setState(() {
      final i = _tasks.indexOf(task);
      _tasks[i] = task.copyWith(done: done, updatedAt: DateTime.now());
    });
  }
  // ...
}
```

O `build` usa `_tasks.stats` (extensão criada na etapa 01) para o título e `ListView.builder` para a lista, com `ValueKey(task.id)` em cada tile:

```dart
// lib/features/tasks/presentation/task_list_page.dart (build)
final stats = _tasks.stats;
return Scaffold(
  appBar: AppBar(
    title: Text('Tarefas (${stats.pending} pendentes)'),
  ),
  body: _tasks.isEmpty
      ? const Center(child: Text('Nenhuma tarefa ainda'))
      : ListView.builder(
          itemCount: _tasks.length,
          itemBuilder: (context, index) {
            final task = _tasks[index];
            return TaskTile(
              key: ValueKey(task.id),
              task: task,
              onToggle: (done) => _toggle(task, done),
              onDelete: () => setState(() => _tasks.remove(task)),
            );
          },
        ),
  floatingActionButton: FloatingActionButton(
    onPressed: _openForm,
    tooltip: 'Nova tarefa',
    child: const Icon(Icons.add),
  ),
);
```

A tela do formulário devolve a `Task` criada via `Navigator.pop`, e a lista a recebe como resultado do `push<Task>`. Voltar sem salvar devolve `null`, por isso o teste `if (task != null)`.

### Passo 5 – Crie o formulário

Crie `lib/features/tasks/presentation/task_form_page.dart`. A validação reaproveita `validateTitle` do domínio, que devolve um `Result`; o `switch` converte `Success`/`Failure` na mensagem que o `TextFormField` espera.

O método `_save` valida o formulário e devolve a nova `Task` com `Navigator.of(context).pop(Task(...))`, usando `_title.text.trim()` e a prioridade escolhida.

```dart
// lib/features/tasks/presentation/task_form_page.dart (campos)
TextFormField(
  controller: _title,
  decoration: const InputDecoration(labelText: 'Título'),
  validator: (v) => switch (validateTitle(v)) {
    Success() => null,
    Failure(:final message) => message,
  },
),
```

A prioridade usa um `DropdownButtonFormField<Priority>` com `Priority.values`. A classe também declara o `GlobalKey<FormState>`, os dois `TextEditingController` e o `dispose` que os libera. O arquivo completo está no Apêndice A, em `lib/features/tasks/presentation/task_form_page.dart`.

### Passo 6 – Teste de widget

Crie `test/widget_test.dart`. Ele percorre o fluxo inteiro: lista vazia, abrir o formulário, validação com título vazio e criação de uma tarefa.

```dart
// test/widget_test.dart (trecho)
// Validação: salvar vazio mostra erro.
await tester.tap(find.text('Salvar'));
await tester.pump();
expect(find.text('Informe um título'), findsOneWidget);

await tester.enterText(find.byType(TextFormField).first, 'Estudar Flutter');
await tester.tap(find.text('Salvar'));
await tester.pumpAndSettle();
expect(find.text('Estudar Flutter'), findsOneWidget);
```

### Como rodar

Rode `flutter analyze`, `flutter test` e, por fim, `flutter run`.

Na tela deve aparecer a barra "Tarefas (0 pendentes)", a mensagem "Nenhuma tarefa ainda" e o botão flutuante "+". Toque nele, tente salvar com o título vazio (aparece "Informe um título"), preencha, escolha a prioridade e salve. A tarefa surge na lista e o contador sobe. Marque o checkbox para ver o título riscado e o contador cair; use a lixeira para excluir.

### O que aprendemos

- Telas viram `StatefulWidget` quando guardam dados que mudam; widgets de apresentação como `TaskTile` ficam `StatelessWidget`, recebendo dados e callbacks.
- `ListView.builder` com `ValueKey(task.id)` constrói só os itens visíveis e mantém a identidade ao remover ou reordenar.
- `Form`, `GlobalKey<FormState>` e `validator` centralizam a validação; reusar `validateTitle` do domínio evita regras duplicadas na UI.
- `Navigator.push<T>` e `pop(valor)` devolvem dados entre telas.
- Cores e estilos vêm do `Theme` (`ColorScheme.fromSeed`), o que dá tema escuro de graça.

### Próxima etapa

Hoje a lista vive no `State` e se perde ao fechar o app; na etapa 03 vamos mover esse estado para o Riverpod.

---

## 17. Checklist

- [ ] Entendo as árvores Widget, Element e RenderObject e o papel do `BuildContext`
- [ ] Controllers, focus nodes e subscriptions são liberados em `dispose`
- [ ] Verifico `context.mounted` / `mounted` após `await`
- [ ] Sei explicar "constraints go down, sizes go up" e diagnosticar overflow/unbounded
- [ ] Listas longas usam `ListView.builder`/slivers, com `Key` estável
- [ ] Widgets `const` e extraídos em classes, não em métodos
- [ ] Formulários usam `Form` + `validator` + `TextInputAction`
- [ ] `Future` de `FutureBuilder` criado fora do `build`; cores e fontes vêm do `Theme`
