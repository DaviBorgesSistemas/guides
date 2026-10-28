# Guia completo de animações em Flutter

## Índice

- [1. Fundamentos de animação em Flutter](#1-fundamentos-de-animação-em-flutter)
  - [1.1 O que é uma animação](#11-o-que-é-uma-animação)
  - [1.2 Dois grandes grupos de animação](#12-dois-grandes-grupos-de-animação)
  - [1.3 Conceitos centrais](#13-conceitos-centrais)
- [2. Estrutura base de um projeto de estudo](#2-estrutura-base-de-um-projeto-de-estudo)
- [3. AnimatedContainer](#3-animatedcontainer)
- [4. AnimatedOpacity](#4-animatedopacity)
- [5. AnimatedPositioned](#5-animatedpositioned)
- [6. TweenAnimationBuilder](#6-tweenanimationbuilder)
- [7. Animações explícitas com AnimationController](#7-animações-explícitas-com-animationcontroller)
- [8. AnimatedBuilder](#8-animatedbuilder)
- [9. Hero](#9-hero)
- [10. AnimatedList](#10-animatedlist)
- [11. Transição customizada entre páginas com PageRouteBuilder](#11-transição-customizada-entre-páginas-com-pageroutebuilder)
- [12. Staggered animation](#12-staggered-animation)
- [13. Animação com física](#13-animação-com-física)
- [14. Contador animado](#14-contador-animado)
- [15. Widgets prontos de transição](#15-widgets-prontos-de-transição)
- [16. Como escolher o tipo certo de animação](#16-como-escolher-o-tipo-certo-de-animação)
- [17. Boas práticas](#17-boas-práticas)
- [18. Projeto: Onboarding animado com Hero, staggered e física](#18-projeto-onboarding-animado-com-hero-staggered-e-física)
- [19. Erros comuns](#19-erros-comuns)
- [20. Ordem recomendada para aprender](#20-ordem-recomendada-para-aprender)
- [21. Exemplo de uso em app real](#21-exemplo-de-uso-em-app-real)
- [22. Resumo final](#22-resumo-final)
- [23. Checklist de revisão para estudo](#23-checklist-de-revisão-para-estudo)
- [24. Próximos passos sugeridos](#24-próximos-passos-sugeridos)

---

## Objetivo

Este material reúne, de forma progressiva e detalhada, os principais tipos de animação em Flutter, explicando:

- conceitos fundamentais
- quando usar cada abordagem
- implementação passo a passo
- exemplos completos
- erros comuns
- boas práticas

---

## 1. Fundamentos de animação em Flutter

### 1.1 O que é uma animação

No Flutter, uma animação é, em essência, um **valor que muda ao longo do tempo**.

Esse valor pode controlar:

- opacidade
- posição
- tamanho
- cor
- rotação
- escala
- borda
- alinhamento

Ou seja: a interface não "se move sozinha". O que acontece é que uma propriedade visual vai sendo atualizada quadro a quadro.

---

### 1.2 Dois grandes grupos de animação

#### Animações implícitas

São mais simples. Você apenas muda uma propriedade do widget, e o próprio Flutter cuida da transição.

Exemplos:

- `AnimatedContainer`
- `AnimatedOpacity`
- `AnimatedPositioned`
- `AnimatedAlign`
- `AnimatedScale`
- `AnimatedRotation`

#### Animações explícitas

São usadas quando você quer controle fino sobre a animação.

Exemplos de uso:

- iniciar em momento exato
- pausar
- inverter
- repetir
- encadear várias animações
- sincronizar animações

Recursos usados:

- `AnimationController`
- `Tween`
- `CurvedAnimation`
- `AnimatedBuilder`
- `FadeTransition`
- `ScaleTransition`
- `SlideTransition`
- `RotationTransition`

---

### 1.3 Conceitos centrais

#### `Animation`

Representa um valor animado ao longo do tempo.

#### `AnimationController`

Controla o tempo da animação.

#### `Tween`

Define o intervalo entre valor inicial e valor final.

Exemplos:

- `0 -> 1`
- `100 -> 250`
- `Colors.red -> Colors.blue`

#### `CurvedAnimation`

Aplica "ritmo" à animação.

Exemplos:

- `Curves.linear`
- `Curves.easeIn`
- `Curves.easeOut`
- `Curves.easeInOut`
- `Curves.elasticOut`

---

## 2. Estrutura base de um projeto de estudo

```dart
import 'package:flutter/material.dart';

void main() {
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Animações Flutter',
      theme: ThemeData(useMaterial3: true),
      home: const MenuAnimacoesPage(),
    );
  }
}

class MenuAnimacoesPage extends StatelessWidget {
  const MenuAnimacoesPage({super.key});

  @override
  Widget build(BuildContext context) {
    final items = [
      ('AnimatedContainer', const AnimatedContainerPage()),
      ('AnimatedOpacity', const AnimatedOpacityPage()),
      ('TweenAnimationBuilder', const TweenAnimationBuilderPage()),
      ('Explícita: Fade + Scale + Slide', const ExplicitAnimationsPage()),
      ('Hero', const HeroListPage()),
      ('AnimatedList', const AnimatedListPage()),
      ('Staggered', const StaggeredAnimationPage()),
    ];

    return Scaffold(
      appBar: AppBar(title: const Text('Menu de Animações')),
      body: ListView.separated(
        itemCount: items.length,
        separatorBuilder: (_, __) => const Divider(height: 1),
        itemBuilder: (context, index) {
          final (title, page) = items[index];
          return ListTile(
            title: Text(title),
            trailing: const Icon(Icons.chevron_right),
            onTap: () {
              Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => page),
              );
            },
          );
        },
      ),
    );
  }
}
```

---

## 3. AnimatedContainer

### 3.1 Quando usar

Use `AnimatedContainer` quando quiser animar transições simples de:

- largura
- altura
- cor
- borda
- alinhamento
- padding
- margin

Sem precisar criar controller manualmente.

### 3.2 Exemplo completo

```dart
class AnimatedContainerPage extends StatefulWidget {
  const AnimatedContainerPage({super.key});

  @override
  State<AnimatedContainerPage> createState() => _AnimatedContainerPageState();
}

class _AnimatedContainerPageState extends State<AnimatedContainerPage> {
  bool expanded = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('AnimatedContainer')),
      body: Center(
        child: GestureDetector(
          onTap: () {
            setState(() {
              expanded = !expanded;
            });
          },
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 600),
            curve: Curves.easeInOut,
            width: expanded ? 220 : 120,
            height: expanded ? 220 : 120,
            decoration: BoxDecoration(
              color: expanded ? Colors.deepPurple : Colors.orange,
              borderRadius: BorderRadius.circular(expanded ? 24 : 8),
            ),
            alignment: expanded ? Alignment.center : Alignment.topLeft,
            child: const FlutterLogo(size: 70),
          ),
        ),
      ),
    );
  }
}
```

### 3.3 Como funciona

1. A variável `expanded` começa como `false`
2. Ao tocar no widget, o `setState` troca o valor
3. O widget reconstrói
4. O Flutter percebe que propriedades mudaram
5. O `AnimatedContainer` anima automaticamente do valor antigo para o novo

### 3.4 Vantagens

- simples
- ótimo para iniciantes
- pouca quantidade de código
- excelente para interfaces comuns

### 3.5 Limitações

Não é ideal quando você precisa:

- pausar
- inverter com regras complexas
- sincronizar várias animações
- controlar múltiplas etapas

---

## 4. AnimatedOpacity

### 4.1 Quando usar

Ideal para:

- fade in
- fade out
- introdução suave de elementos
- mensagens temporárias
- banners
- cards que aparecem ou somem

### 4.2 Exemplo completo

```dart
class AnimatedOpacityPage extends StatefulWidget {
  const AnimatedOpacityPage({super.key});

  @override
  State<AnimatedOpacityPage> createState() => _AnimatedOpacityPageState();
}

class _AnimatedOpacityPageState extends State<AnimatedOpacityPage> {
  bool visible = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('AnimatedOpacity')),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            AnimatedOpacity(
              opacity: visible ? 1.0 : 0.0,
              duration: const Duration(milliseconds: 700),
              curve: Curves.easeInOut,
              child: Container(
                width: 180,
                height: 180,
                decoration: BoxDecoration(
                  color: Colors.blue,
                  borderRadius: BorderRadius.circular(16),
                ),
                child: const Icon(Icons.favorite, size: 90, color: Colors.white),
              ),
            ),
            const SizedBox(height: 24),
            FilledButton(
              onPressed: () {
                setState(() {
                  visible = !visible;
                });
              },
              child: Text(visible ? 'Sumir' : 'Aparecer'),
            ),
          ],
        ),
      ),
    );
  }
}
```

### 4.3 Atenção importante

Quando a opacidade vai para `0`, o widget pode ainda:

- ocupar espaço
- continuar no layout
- continuar recebendo interação, dependendo da estrutura

Para evitar clique em elemento invisível, combine com `IgnorePointer`:

```dart
IgnorePointer(
  ignoring: !visible,
  child: AnimatedOpacity(
    opacity: visible ? 1 : 0,
    duration: const Duration(milliseconds: 300),
    child: const Text('Texto clicável'),
  ),
)
```

---

## 5. AnimatedPositioned

### 5.1 Quando usar

Use para mover elementos dentro de um `Stack`.

Exemplos:

- mover cards
- posicionar painéis
- criar microinterações de layout
- animar blocos em diferentes áreas da tela

### 5.2 Exemplo completo

```dart
class AnimatedPositionedDemo extends StatefulWidget {
  const AnimatedPositionedDemo({super.key});

  @override
  State<AnimatedPositionedDemo> createState() => _AnimatedPositionedDemoState();
}

class _AnimatedPositionedDemoState extends State<AnimatedPositionedDemo> {
  bool moved = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('AnimatedPositioned')),
      body: Column(
        children: [
          Expanded(
            child: Stack(
              children: [
                AnimatedPositioned(
                  duration: const Duration(milliseconds: 600),
                  curve: Curves.fastOutSlowIn,
                  left: moved ? 220 : 20,
                  top: moved ? 420 : 80,
                  child: Container(
                    width: 100,
                    height: 100,
                    decoration: BoxDecoration(
                      color: Colors.green,
                      borderRadius: BorderRadius.circular(20),
                    ),
                  ),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: FilledButton(
              onPressed: () {
                setState(() {
                  moved = !moved;
                });
              },
              child: const Text('Mover'),
            ),
          )
        ],
      ),
    );
  }
}
```

### 5.3 Regra importante

`AnimatedPositioned` deve ser usado dentro de `Stack`.

---

## 6. TweenAnimationBuilder

### 6.1 Quando usar

É uma excelente opção intermediária. Use quando:

- quer mais flexibilidade que uma animação implícita tradicional
- mas não quer criar `AnimationController`

Muito útil para:

- escala
- números animados
- rotação
- progresso visual
- efeitos rápidos

### 6.2 Exemplo de escala

```dart
class TweenAnimationBuilderPage extends StatefulWidget {
  const TweenAnimationBuilderPage({super.key});

  @override
  State<TweenAnimationBuilderPage> createState() =>
      _TweenAnimationBuilderPageState();
}

class _TweenAnimationBuilderPageState extends State<TweenAnimationBuilderPage> {
  double target = 1.0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('TweenAnimationBuilder')),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            TweenAnimationBuilder<double>(
              tween: Tween(begin: 1.0, end: target),
              duration: const Duration(milliseconds: 500),
              curve: Curves.easeInOut,
              builder: (context, value, child) {
                return Transform.scale(
                  scale: value,
                  child: child,
                );
              },
              child: Container(
                width: 140,
                height: 140,
                decoration: BoxDecoration(
                  color: Colors.teal,
                  borderRadius: BorderRadius.circular(20),
                ),
              ),
            ),
            const SizedBox(height: 24),
            FilledButton(
              onPressed: () {
                setState(() {
                  target = target == 1.0 ? 1.6 : 1.0;
                });
              },
              child: const Text('Animar escala'),
            ),
          ],
        ),
      ),
    );
  }
}
```

### 6.3 Papel do Tween

O `Tween` define o intervalo animado.

Exemplos:

```dart
Tween<double>(begin: 0, end: 1)
Tween<double>(begin: 100, end: 300)
ColorTween(begin: Colors.red, end: Colors.blue)
```

---

## 7. Animações explícitas com AnimationController

### 7.1 Quando usar

Use animação explícita quando precisar:

- iniciar manualmente
- reverter
- pausar
- repetir
- controlar várias animações juntas
- criar sequência
- usar física
- responder a eventos mais sofisticados

### 7.2 Estrutura obrigatória

Normalmente você precisa de:

- `StatefulWidget`
- `SingleTickerProviderStateMixin`
- criar controller no `initState`
- descartar no `dispose`

### 7.3 Exemplo completo: fade + scale + slide

```dart
class ExplicitAnimationsPage extends StatefulWidget {
  const ExplicitAnimationsPage({super.key});

  @override
  State<ExplicitAnimationsPage> createState() => _ExplicitAnimationsPageState();
}

class _ExplicitAnimationsPageState extends State<ExplicitAnimationsPage>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  late final Animation<double> _fadeAnimation;
  late final Animation<double> _scaleAnimation;
  late final Animation<Offset> _slideAnimation;

  @override
  void initState() {
    super.initState();

    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 900),
    );

    _fadeAnimation = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(
        parent: _controller,
        curve: Curves.easeIn,
      ),
    );

    _scaleAnimation = Tween<double>(begin: 0.7, end: 1.0).animate(
      CurvedAnimation(
        parent: _controller,
        curve: Curves.elasticOut,
      ),
    );

    _slideAnimation = Tween<Offset>(
      begin: const Offset(0, 0.4),
      end: Offset.zero,
    ).animate(
      CurvedAnimation(
        parent: _controller,
        curve: Curves.easeOutCubic,
      ),
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _playForward() {
    _controller.forward(from: 0);
  }

  void _reverse() {
    _controller.reverse();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Animações Explícitas')),
      body: Center(
        child: SlideTransition(
          position: _slideAnimation,
          child: FadeTransition(
            opacity: _fadeAnimation,
            child: ScaleTransition(
              scale: _scaleAnimation,
              child: Container(
                width: 180,
                height: 180,
                decoration: BoxDecoration(
                  color: Colors.pink,
                  borderRadius: BorderRadius.circular(24),
                ),
                child: const Icon(Icons.star, size: 90, color: Colors.white),
              ),
            ),
          ),
        ),
      ),
      bottomNavigationBar: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            Expanded(
              child: FilledButton(
                onPressed: _playForward,
                child: const Text('Executar'),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: OutlinedButton(
                onPressed: _reverse,
                child: const Text('Voltar'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
```

### 7.4 O que aprender aqui

- um único controller pode alimentar várias animações
- cada animação pode ter seu próprio `Tween`
- cada animação pode ter sua própria curva
- você controla execução com `forward`, `reverse`, `repeat`, `stop`

### Mini-projeto: Comparador de curvas

**Objetivo:** ver na prática como a mesma `Tween` (posição e cor) muda de caráter apenas trocando a `Curve`.

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: CurvasPage()));

class CurvasPage extends StatefulWidget {
  const CurvasPage({super.key});

  @override
  State<CurvasPage> createState() => _CurvasPageState();
}

class _CurvasPageState extends State<CurvasPage>
    with SingleTickerProviderStateMixin {
  static const _curvas = <String, Curve>{
    'linear': Curves.linear,
    'easeInOut': Curves.easeInOut,
    'fastOutSlowIn': Curves.fastOutSlowIn,
    'bounceOut': Curves.bounceOut,
    'elasticOut': Curves.elasticOut,
  };

  late final _controller = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1400),
  );
  String _nome = 'linear';

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Comparador de curvas')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            Wrap(
              spacing: 8,
              children: [
                for (final nome in _curvas.keys)
                  ChoiceChip(
                    label: Text(nome),
                    selected: nome == _nome,
                    onSelected: (_) {
                      setState(() => _nome = nome);
                      _controller.forward(from: 0);
                    },
                  ),
              ],
            ),
            const SizedBox(height: 48),
            LayoutBuilder(
              builder: (context, box) {
                final posicao = Tween<double>(begin: 0, end: box.maxWidth - 56);
                final cor = ColorTween(begin: Colors.indigo, end: Colors.orange);
                final curva = CurveTween(curve: _curvas[_nome]!);

                return AnimatedBuilder(
                  animation: _controller,
                  builder: (context, _) {
                    final t = curva.transform(_controller.value);
                    return SizedBox(
                      height: 56,
                      child: Stack(
                        children: [
                          Positioned(
                            left: posicao.transform(t),
                            child: Container(
                              width: 56,
                              height: 56,
                              decoration: BoxDecoration(
                                color: cor.transform(t.clamp(0.0, 1.0)),
                                shape: BoxShape.circle,
                              ),
                            ),
                          ),
                        ],
                      ),
                    );
                  },
                );
              },
            ),
          ],
        ),
      ),
    );
  }
}
```

**Como rodar:** `flutter create curvas`, substitua `lib/main.dart` e execute `flutter run`.

**O que observar:** toque em cada chip. `bounceOut` e `elasticOut` ultrapassam o limite (`t > 1`), por isso a cor usa `clamp`; a `Tween` é a mesma, só o "ritmo" muda.

---

## 8. AnimatedBuilder

### 8.1 Quando usar

Use `AnimatedBuilder` quando:

- quiser total liberdade de transformação
- não existir widget pronto para aquele efeito
- quiser otimizar rebuilds

### 8.2 Exemplo com rotação

```dart
class RotationWithAnimatedBuilderPage extends StatefulWidget {
  const RotationWithAnimatedBuilderPage({super.key});

  @override
  State<RotationWithAnimatedBuilderPage> createState() =>
      _RotationWithAnimatedBuilderPageState();
}

class _RotationWithAnimatedBuilderPageState
    extends State<RotationWithAnimatedBuilderPage>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  late final Animation<double> _turns;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 2),
    );
    _turns = Tween<double>(begin: 0.0, end: 1.0).animate(_controller);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _start() {
    _controller.repeat();
  }

  void _stop() {
    _controller.stop();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('AnimatedBuilder')),
      body: Center(
        child: AnimatedBuilder(
          animation: _turns,
          child: Container(
            width: 140,
            height: 140,
            decoration: BoxDecoration(
              color: Colors.indigo,
              borderRadius: BorderRadius.circular(24),
            ),
            child: const Icon(Icons.refresh, color: Colors.white, size: 70),
          ),
          builder: (context, child) {
            return Transform.rotate(
              angle: _turns.value * 6.28318530718, // 2 * pi
              child: child,
            );
          },
        ),
      ),
      bottomNavigationBar: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            Expanded(
              child: FilledButton(
                onPressed: _start,
                child: const Text('Girar'),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: OutlinedButton(
                onPressed: _stop,
                child: const Text('Parar'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
```

### 8.3 Detalhe importante

O parâmetro `child` ajuda a evitar reconstrução desnecessária da parte estática do widget.

---

## 9. Hero

### 9.1 Quando usar

Use `Hero` para transição entre duas telas com o "mesmo elemento visual".

Exemplos:

- miniatura para detalhe
- card resumido para página completa
- imagem da lista para tela de visualização

### 9.2 Exemplo da tela de origem

```dart
class HeroListPage extends StatelessWidget {
  const HeroListPage({super.key});

  @override
  Widget build(BuildContext context) {
    const imageUrl = 'https://picsum.photos/400/300';

    return Scaffold(
      appBar: AppBar(title: const Text('Hero - Lista')),
      body: Center(
        child: GestureDetector(
          onTap: () {
            Navigator.push(
              context,
              MaterialPageRoute(
                builder: (_) => const HeroDetailPage(imageUrl: imageUrl),
              ),
            );
          },
          child: Hero(
            tag: 'foto-destaque',
            child: ClipRRect(
              borderRadius: BorderRadius.circular(16),
              child: Image.network(
                imageUrl,
                width: 220,
                height: 150,
                fit: BoxFit.cover,
              ),
            ),
          ),
        ),
      ),
    );
  }
}
```

### 9.3 Exemplo da tela de destino

```dart
class HeroDetailPage extends StatelessWidget {
  final String imageUrl;

  const HeroDetailPage({super.key, required this.imageUrl});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Hero - Detalhe')),
      body: Center(
        child: Hero(
          tag: 'foto-destaque',
          child: ClipRRect(
            borderRadius: BorderRadius.circular(24),
            child: Image.network(
              imageUrl,
              width: 360,
              height: 260,
              fit: BoxFit.cover,
            ),
          ),
        ),
      ),
    );
  }
}
```

### 9.4 Regra principal

A `tag` precisa ser a mesma nas duas telas.

---

## 10. AnimatedList

### 10.1 Quando usar

Use para listas dinâmicas em que inserir ou remover item deve ser animado.

Exemplos:

- tarefas
- mensagens
- histórico
- carrinho
- favoritos

### 10.2 Exemplo completo

```dart
class AnimatedListPage extends StatefulWidget {
  const AnimatedListPage({super.key});

  @override
  State<AnimatedListPage> createState() => _AnimatedListPageState();
}

class _AnimatedListPageState extends State<AnimatedListPage> {
  final GlobalKey<AnimatedListState> _listKey = GlobalKey<AnimatedListState>();
  final List<String> _items = ['Item 1', 'Item 2', 'Item 3'];
  int _counter = 4;

  void _addItem() {
    final index = _items.length;
    _items.add('Item $_counter');
    _listKey.currentState?.insertItem(
      index,
      duration: const Duration(milliseconds: 400),
    );
    _counter++;
  }

  void _removeItem(int index) {
    final removedItem = _items[index];
    _items.removeAt(index);

    _listKey.currentState?.removeItem(
      index,
      (context, animation) {
        return SizeTransition(
          sizeFactor: animation,
          child: Card(
            color: Colors.red.shade100,
            child: ListTile(title: Text(removedItem)),
          ),
        );
      },
      duration: const Duration(milliseconds: 400),
    );
  }

  Widget _buildItem(String item, Animation<double> animation, int index) {
    return SizeTransition(
      sizeFactor: animation,
      child: Card(
        child: ListTile(
          title: Text(item),
          trailing: IconButton(
            icon: const Icon(Icons.delete),
            onPressed: () => _removeItem(index),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('AnimatedList'),
        actions: [
          IconButton(
            onPressed: _addItem,
            icon: const Icon(Icons.add),
          ),
        ],
      ),
      body: AnimatedList(
        key: _listKey,
        initialItemCount: _items.length,
        itemBuilder: (context, index, animation) {
          return _buildItem(_items[index], animation, index);
        },
      ),
    );
  }
}
```

### 10.3 Ponto-chave

Não basta alterar a lista. Você também precisa informar o widget com:

- `insertItem(index)`
- `removeItem(index, builder)`

---

## 11. Transição customizada entre páginas com PageRouteBuilder

### 11.1 Quando usar

Use quando quiser controlar como uma tela entra ou sai.

Exemplos:

- slide lateral
- fade
- scale
- combinação de efeitos

### 11.2 Exemplo completo

```dart
class PrimeiraTela extends StatelessWidget {
  const PrimeiraTela({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Tela 1')),
      body: Center(
        child: FilledButton(
          onPressed: () {
            Navigator.of(context).push(
              PageRouteBuilder(
                transitionDuration: const Duration(milliseconds: 700),
                pageBuilder: (_, animation, secondaryAnimation) {
                  return const SegundaTela();
                },
                transitionsBuilder: (_, animation, secondaryAnimation, child) {
                  final offsetAnimation = Tween<Offset>(
                    begin: const Offset(1, 0),
                    end: Offset.zero,
                  ).animate(
                    CurvedAnimation(
                      parent: animation,
                      curve: Curves.easeOutCubic,
                    ),
                  );

                  final fadeAnimation = Tween<double>(
                    begin: 0,
                    end: 1,
                  ).animate(animation);

                  return SlideTransition(
                    position: offsetAnimation,
                    child: FadeTransition(
                      opacity: fadeAnimation,
                      child: child,
                    ),
                  );
                },
              ),
            );
          },
          child: const Text('Abrir tela 2'),
        ),
      ),
    );
  }
}

class SegundaTela extends StatelessWidget {
  const SegundaTela({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Tela 2')),
      body: const Center(child: Text('Conteúdo')),
    );
  }
}
```

---

## 12. Staggered animation

### 12.1 O que é

É uma animação em várias etapas, geralmente usando um único `AnimationController`, mas dividindo a timeline em intervalos.

Exemplo de sequência:

1. fade
2. slide
3. scale
4. mudança de cor

### 12.2 Quando usar

- onboarding
- entrada sofisticada de card
- apresentações
- motion mais refinado

### 12.3 Exemplo completo

```dart
class StaggeredAnimationPage extends StatefulWidget {
  const StaggeredAnimationPage({super.key});

  @override
  State<StaggeredAnimationPage> createState() => _StaggeredAnimationPageState();
}

class _StaggeredAnimationPageState extends State<StaggeredAnimationPage>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  late final Animation<double> _opacity;
  late final Animation<Offset> _slide;
  late final Animation<double> _scale;
  late final Animation<Color?> _color;

  @override
  void initState() {
    super.initState();

    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1400),
    );

    _opacity = Tween<double>(begin: 0, end: 1).animate(
      CurvedAnimation(
        parent: _controller,
        curve: const Interval(0.0, 0.25, curve: Curves.easeIn),
      ),
    );

    _slide = Tween<Offset>(
      begin: const Offset(0, 0.4),
      end: Offset.zero,
    ).animate(
      CurvedAnimation(
        parent: _controller,
        curve: const Interval(0.15, 0.55, curve: Curves.easeOut),
      ),
    );

    _scale = Tween<double>(begin: 0.7, end: 1.0).animate(
      CurvedAnimation(
        parent: _controller,
        curve: const Interval(0.45, 0.80, curve: Curves.elasticOut),
      ),
    );

    _color = ColorTween(
      begin: Colors.blueGrey,
      end: Colors.deepOrange,
    ).animate(
      CurvedAnimation(
        parent: _controller,
        curve: const Interval(0.65, 1.0, curve: Curves.easeInOut),
      ),
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _run() {
    _controller.forward(from: 0);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Staggered Animation')),
      body: Center(
        child: AnimatedBuilder(
          animation: _controller,
          builder: (context, child) {
            return Opacity(
              opacity: _opacity.value,
              child: Transform.translate(
                offset: Offset(0, _slide.value.dy * 200),
                child: Transform.scale(
                  scale: _scale.value,
                  child: Container(
                    width: 220,
                    height: 220,
                    decoration: BoxDecoration(
                      color: _color.value,
                      borderRadius: BorderRadius.circular(28),
                    ),
                    child: const Icon(
                      Icons.bolt,
                      size: 100,
                      color: Colors.white,
                    ),
                  ),
                ),
              ),
            );
          },
        ),
      ),
      bottomNavigationBar: Padding(
        padding: const EdgeInsets.all(16),
        child: FilledButton(
          onPressed: _run,
          child: const Text('Executar sequência'),
        ),
      ),
    );
  }
}
```

### 12.4 Conceito central

O `Interval` divide a timeline total do controller em pedaços.

| Animação  | Intervalo      |
|-----------|----------------|
| opacidade | `0.00 -> 0.25` |
| slide     | `0.15 -> 0.55` |
| escala    | `0.45 -> 0.80` |
| cor       | `0.65 -> 1.00` |

---

## 13. Animação com física

### 13.1 Quando usar

Use física quando quiser um movimento mais natural, como:

- mola
- quique
- desaceleração orgânica
- retorno após arrastar

### 13.2 Exemplo com mola

```dart
import 'package:flutter/physics.dart';

class SpringAnimationPage extends StatefulWidget {
  const SpringAnimationPage({super.key});

  @override
  State<SpringAnimationPage> createState() => _SpringAnimationPageState();
}

class _SpringAnimationPageState extends State<SpringAnimationPage>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  late final Animation<double> _animation;

  @override
  void initState() {
    super.initState();

    _controller = AnimationController.unbounded(vsync: this);
    _animation = _controller.drive(Tween<double>(begin: 0, end: 300));
  }

  void _startSpring() {
    final spring = SpringDescription(
      mass: 1,
      stiffness: 100,
      damping: 10,
    );

    final simulation = SpringSimulation(
      spring,
      _controller.value,
      1.0,
      0.0,
    );

    _controller.animateWith(simulation);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Spring Animation')),
      body: AnimatedBuilder(
        animation: _controller,
        builder: (context, child) {
          return Stack(
            children: [
              Positioned(
                left: _animation.value,
                top: 250,
                child: child!,
              ),
            ],
          );
        },
        child: Container(
          width: 80,
          height: 80,
          decoration: BoxDecoration(
            color: Colors.purple,
            borderRadius: BorderRadius.circular(16),
          ),
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: _startSpring,
        child: const Icon(Icons.play_arrow),
      ),
    );
  }
}
```

### Mini-projeto: Card arrastável com retorno por mola

**Objetivo:** arrastar um card e, ao soltar, devolvê-lo ao centro com `SpringSimulation`.

```dart
import 'package:flutter/material.dart';
import 'package:flutter/physics.dart';

void main() => runApp(const MaterialApp(home: MolaArrastePage()));

class MolaArrastePage extends StatefulWidget {
  const MolaArrastePage({super.key});

  @override
  State<MolaArrastePage> createState() => _MolaArrastePageState();
}

class _MolaArrastePageState extends State<MolaArrastePage>
    with SingleTickerProviderStateMixin {
  // 0 = ponto da soltura, 1 = centro. Unbounded permite overshoot da mola.
  late final _controller = AnimationController.unbounded(vsync: this);
  Offset _offset = Offset.zero;
  Offset _inicio = Offset.zero;

  @override
  void initState() {
    super.initState();
    _controller.addListener(() {
      setState(() => _offset = _inicio * (1 - _controller.value));
    });
  }

  void _soltar(DragEndDetails details) {
    _inicio = _offset;
    _controller.value = 0;
    _controller.animateWith(
      SpringSimulation(
        const SpringDescription(mass: 1, stiffness: 180, damping: 12),
        0,
        1,
        0,
      ),
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Arrastar e voltar')),
      body: Center(
        child: GestureDetector(
          onPanStart: (_) => _controller.stop(),
          onPanUpdate: (d) => setState(() => _offset += d.delta),
          onPanEnd: _soltar,
          child: Transform.translate(
            offset: _offset,
            child: const Card(
              color: Colors.deepPurple,
              child: SizedBox(
                width: 160,
                height: 100,
                child: Center(
                  child: Text(
                    'Arraste-me',
                    style: TextStyle(color: Colors.white),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
```

**Como rodar:** `flutter create mola_arraste`, substitua `lib/main.dart` e rode em emulador ou dispositivo.

**O que observar:** o card volta oscilando antes de assentar. Aumente `damping` para menos oscilação ou reduza `stiffness` para uma mola mais "mole". Se você tocar durante o retorno, `onPanStart` chama `stop()` e o arraste continua do ponto atual.

---

## 14. Contador animado

### 14.1 Quando usar

Muito útil para:

- dashboards
- resumo financeiro
- metas
- painéis administrativos
- estatísticas

### 14.2 Exemplo

```dart
class AnimatedCounterPage extends StatefulWidget {
  const AnimatedCounterPage({super.key});

  @override
  State<AnimatedCounterPage> createState() => _AnimatedCounterPageState();
}

class _AnimatedCounterPageState extends State<AnimatedCounterPage> {
  double value = 1250;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Contador Animado')),
      body: Center(
        child: TweenAnimationBuilder<double>(
          tween: Tween(begin: 0, end: value),
          duration: const Duration(milliseconds: 800),
          builder: (context, animatedValue, child) {
            return Text(
              'R\$ ${animatedValue.toStringAsFixed(2)}',
              style: const TextStyle(
                fontSize: 32,
                fontWeight: FontWeight.bold,
              ),
            );
          },
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          setState(() {
            value += 375;
          });
        },
        child: const Icon(Icons.add),
      ),
    );
  }
}
```

---

## 15. Widgets prontos de transição

### 15.1 FadeTransition

```dart
FadeTransition(
  opacity: _fadeAnimation,
  child: const Text('Olá'),
)
```

### 15.2 ScaleTransition

```dart
ScaleTransition(
  scale: _scaleAnimation,
  child: const Icon(Icons.star, size: 80),
)
```

### 15.3 SlideTransition

```dart
SlideTransition(
  position: _slideAnimation,
  child: const Card(
    child: Padding(
      padding: EdgeInsets.all(16),
      child: Text('Entrando na tela'),
    ),
  ),
)
```

### 15.4 RotationTransition

```dart
RotationTransition(
  turns: _rotationAnimation,
  child: const Icon(Icons.settings, size: 80),
)
```

### Mini-projeto: Troca de conteúdo com AnimatedSwitcher

**Objetivo:** animar a troca de um widget por outro (contador de carrinho) sem controller, usando `AnimatedSwitcher` e `ValueKey`.

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: SwitcherPage()));

class SwitcherPage extends StatefulWidget {
  const SwitcherPage({super.key});

  @override
  State<SwitcherPage> createState() => _SwitcherPageState();
}

class _SwitcherPageState extends State<SwitcherPage> {
  int _itens = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('AnimatedSwitcher')),
      body: Center(
        child: AnimatedSwitcher(
          duration: const Duration(milliseconds: 300),
          transitionBuilder: (child, animation) => ScaleTransition(
            scale: animation,
            child: FadeTransition(opacity: animation, child: child),
          ),
          child: Text(
            '$_itens',
            // A key diferente é o que faz o switcher perceber a troca.
            key: ValueKey(_itens),
            style: const TextStyle(fontSize: 96, fontWeight: FontWeight.bold),
          ),
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => setState(() => _itens++),
        child: const Icon(Icons.add_shopping_cart),
      ),
    );
  }
}
```

**Como rodar:** `flutter create switcher`, substitua `lib/main.dart` e execute `flutter run`.

**O que observar:** o número antigo sai (fade + scale) enquanto o novo entra. Remova a `key` e a animação deixa de acontecer, pois o Flutter vê o "mesmo" `Text`.

### Mini-projeto: Anel de progresso com CustomPainter animado

**Objetivo:** desenhar um anel de progresso no `Canvas` e redesenhá-lo a cada frame sem reconstruir a árvore de widgets.

```dart
import 'dart:math' as math;

import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: AnelPage()));

class AnelPage extends StatefulWidget {
  const AnelPage({super.key});

  @override
  State<AnelPage> createState() => _AnelPageState();
}

class _AnelPageState extends State<AnelPage>
    with SingleTickerProviderStateMixin {
  late final _controller = AnimationController(
    vsync: this,
    duration: const Duration(seconds: 2),
  );
  late final _progresso = CurvedAnimation(
    parent: _controller,
    curve: Curves.easeInOutCubic,
  );

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('CustomPainter animado')),
      body: Center(
        child: GestureDetector(
          onTap: () => _controller.forward(from: 0),
          child: SizedBox(
            width: 200,
            height: 200,
            child: CustomPaint(
              painter: AnelPainter(_progresso),
              child: Center(
                child: AnimatedBuilder(
                  animation: _progresso,
                  builder: (_, __) => Text(
                    '${(_progresso.value * 100).round()}%',
                    style: Theme.of(context).textTheme.headlineMedium,
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class AnelPainter extends CustomPainter {
  AnelPainter(this.progresso) : super(repaint: progresso);

  final Animation<double> progresso;

  @override
  void paint(Canvas canvas, Size size) {
    final centro = size.center(Offset.zero);
    final raio = size.shortestSide / 2 - 8;
    final rect = Rect.fromCircle(center: centro, radius: raio);

    final trilho = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 12
      ..color = Colors.grey.shade300;
    final arco = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 12
      ..strokeCap = StrokeCap.round
      ..color = Colors.teal;

    canvas.drawCircle(centro, raio, trilho);
    canvas.drawArc(rect, -math.pi / 2, 2 * math.pi * progresso.value, false, arco);
  }

  @override
  bool shouldRepaint(AnelPainter old) => old.progresso != progresso;
}
```

**Como rodar:** `flutter create anel`, substitua `lib/main.dart`, execute e toque no anel.

**O que observar:** o `repaint: progresso` faz o `CustomPaint` repintar sem `setState`. Só o texto central usa `AnimatedBuilder`; o resto da tela não é reconstruído.

---

## 16. Como escolher o tipo certo de animação

| Caso | Use |
|------|-----|
| Troca visual simples | `AnimatedContainer`, `AnimatedOpacity`, `AnimatedPositioned`, `AnimatedAlign`, `AnimatedScale`, `AnimatedRotation` |
| Mais flexibilidade sem controller | `TweenAnimationBuilder` |
| Controle total | `AnimationController` + `Tween` + `CurvedAnimation` + `AnimatedBuilder` + transitions explícitas |
| Transição entre telas | `Hero`, `PageRouteBuilder` |
| Lista dinâmica | `AnimatedList` |
| Várias etapas encadeadas | `AnimationController` + `Interval` |

---

## 17. Boas práticas

### 17.1 Sempre descarte o controller

```dart
@override
void dispose() {
  _controller.dispose();
  super.dispose();
}
```

### 17.2 Use o mixin certo

| Situação | Mixin |
|----------|-------|
| Um controller | `SingleTickerProviderStateMixin` |
| Mais de um controller | `TickerProviderStateMixin` |

### 17.3 Prefira implícita quando possível

Se a animação for simples, não complique com `AnimationController`.

### 17.4 Use curvas com intenção

| Curva | Quando usar |
|-------|-------------|
| `easeInOut` | UI comum |
| `fastOutSlowIn` | Sensação mais natural |
| `elasticOut` | Efeito mais expressivo |
| `linear` | Progressos mecânicos |

### 17.5 Evite reconstruções desnecessárias

Use `AnimatedBuilder(child: ...)` para reaproveitar partes estáticas.

### 17.6 Não anime tudo

Animação em excesso polui a UX e pode afetar performance.

### Mini-projeto: Medindo rebuilds com `child` e RepaintBoundary

**Objetivo:** comparar um `AnimatedBuilder` que reconstrói uma subárvore pesada a cada frame com outro que a reaproveita via `child`.

```dart
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';

void main() {
  debugRepaintRainbowEnabled = true; // pisca as áreas repintadas
  runApp(const MaterialApp(home: PerfPage()));
}

class PerfPage extends StatefulWidget {
  const PerfPage({super.key});

  @override
  State<PerfPage> createState() => _PerfPageState();
}

class _PerfPageState extends State<PerfPage>
    with SingleTickerProviderStateMixin {
  late final _controller = AnimationController(
    vsync: this,
    duration: const Duration(seconds: 2),
  )..repeat();
  bool _otimizado = false;

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Rebuilds')),
      body: Column(
        children: [
          SwitchListTile(
            title: const Text('Usar child + RepaintBoundary'),
            value: _otimizado,
            onChanged: (v) => setState(() => _otimizado = v),
          ),
          Expanded(
            child: AnimatedBuilder(
              animation: _controller,
              // Com o switch ligado, a lista é criada uma vez e reaproveitada.
              child: _otimizado ? RepaintBoundary(child: ListaPesada()) : null,
              builder: (context, child) => Transform.translate(
                offset: Offset(math.sin(_controller.value * 2 * math.pi) * 12, 0),
                // Desligado: ListaPesada() é recriada a cada frame.
                child: child ?? ListaPesada(),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class ListaPesada extends StatelessWidget {
  ListaPesada({super.key});

  @override
  Widget build(BuildContext context) {
    debugPrint('ListaPesada build');
    return ListView.builder(
      itemCount: 200,
      itemBuilder: (_, i) => ListTile(title: Text('Item $i')),
    );
  }
}
```

**Como rodar:** `flutter create perf`, substitua `lib/main.dart`, execute com `flutter run` e, no DevTools, abra a aba Performance.

**O que observar:** com o switch desligado o console imprime `ListaPesada build` a cada frame; ligado, ela é construída uma vez e só o `Transform` muda. O `RepaintBoundary` isola a lista numa camada própria, e o rainbow mostra que ela não é repintada a cada frame (a camada apenas é deslocada).

---

## 18. Projeto: Onboarding animado com Hero, staggered e física

### 18.1 Objetivo

Juntar quatro conceitos do capítulo em um app pequeno: entrada **escalonada** (`Interval`) de cada slide, **Hero** do logo para a tela inicial, **física** (`SpringSimulation`) no controle "deslize para começar" e transição customizada com `PageRouteBuilder`.

### 18.2 Estrutura de pastas

```text
onboarding_animado/
└── lib/
    ├── main.dart
    ├── onboarding_page.dart
    ├── home_page.dart
    └── widgets/
        ├── entrada_escalonada.dart
        └── deslize_para_entrar.dart
```

### 18.3 Código

`lib/main.dart`

```dart
import 'package:flutter/material.dart';

import 'onboarding_page.dart';

void main() => runApp(const OnboardingApp());

class OnboardingApp extends StatelessWidget {
  const OnboardingApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      theme: ThemeData(useMaterial3: true, colorSchemeSeed: Colors.indigo),
      home: const OnboardingPage(),
    );
  }
}
```

`lib/widgets/entrada_escalonada.dart`

```dart
import 'package:flutter/material.dart';

/// Fade + slide de um item, ocupando uma janela (Interval) do controller.
class EntradaEscalonada extends StatelessWidget {
  const EntradaEscalonada({
    super.key,
    required this.controller,
    required this.indice,
    required this.child,
  });

  final Animation<double> controller;
  final int indice;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final inicio = indice * 0.2;
    final animacao = CurvedAnimation(
      parent: controller,
      curve: Interval(inicio, inicio + 0.6, curve: Curves.easeOutCubic),
    );

    return FadeTransition(
      opacity: animacao,
      child: SlideTransition(
        position: Tween(begin: const Offset(0, 0.3), end: Offset.zero)
            .animate(animacao),
        child: child,
      ),
    );
  }
}
```

`lib/widgets/deslize_para_entrar.dart`

```dart
import 'package:flutter/material.dart';
import 'package:flutter/physics.dart';

class DeslizeParaEntrar extends StatefulWidget {
  const DeslizeParaEntrar({super.key, required this.aoCompletar});

  final VoidCallback aoCompletar;

  @override
  State<DeslizeParaEntrar> createState() => _DeslizeParaEntrarState();
}

class _DeslizeParaEntrarState extends State<DeslizeParaEntrar>
    with SingleTickerProviderStateMixin {
  static const _alca = 56.0;
  // O valor do controller é a posição X da alça, em pixels.
  late final _controller = AnimationController.unbounded(vsync: this);
  double _max = 0;

  void _soltar(DragEndDetails d) {
    if (_controller.value > _max * 0.8) {
      widget.aoCompletar();
      return;
    }
    _controller.animateWith(
      SpringSimulation(
        const SpringDescription(mass: 1, stiffness: 300, damping: 20),
        _controller.value,
        0,
        d.velocity.pixelsPerSecond.dx,
      ),
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final cores = Theme.of(context).colorScheme;

    return LayoutBuilder(
      builder: (context, box) {
        _max = box.maxWidth - _alca;
        return Container(
          height: _alca,
          decoration: BoxDecoration(
            color: cores.primaryContainer,
            borderRadius: BorderRadius.circular(_alca / 2),
          ),
          child: Stack(
            alignment: Alignment.center,
            children: [
              const Text('Deslize para começar'),
              AnimatedBuilder(
                animation: _controller,
                builder: (context, child) => Positioned(
                  left: _controller.value.clamp(0.0, _max).toDouble(),
                  child: child!,
                ),
                child: GestureDetector(
                  onHorizontalDragStart: (_) => _controller.stop(),
                  onHorizontalDragUpdate: (d) =>
                      _controller.value += d.delta.dx,
                  onHorizontalDragEnd: _soltar,
                  child: CircleAvatar(
                    radius: _alca / 2,
                    backgroundColor: cores.primary,
                    child: Icon(Icons.arrow_forward, color: cores.onPrimary),
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}
```

`lib/onboarding_page.dart`

```dart
import 'package:flutter/material.dart';

import 'home_page.dart';
import 'widgets/deslize_para_entrar.dart';
import 'widgets/entrada_escalonada.dart';

class Slide {
  const Slide(this.icone, this.titulo, this.descricao, this.cor);

  final IconData icone;
  final String titulo;
  final String descricao;
  final Color cor;
}

const _slides = [
  Slide(Icons.bolt, 'Rápido', 'Animações fluidas a 60 fps.', Colors.orange),
  Slide(Icons.palette, 'Expressivo', 'Curvas e movimento com intenção.', Colors.pink),
  Slide(Icons.touch_app, 'Natural', 'Gestos com física de mola.', Colors.teal),
];

class OnboardingPage extends StatefulWidget {
  const OnboardingPage({super.key});

  @override
  State<OnboardingPage> createState() => _OnboardingPageState();
}

class _OnboardingPageState extends State<OnboardingPage> {
  final _pageController = PageController();
  int _atual = 0;

  void _entrar() {
    Navigator.pushReplacement(
      context,
      PageRouteBuilder(
        transitionDuration: const Duration(milliseconds: 600),
        pageBuilder: (_, __, ___) => const HomePage(),
        transitionsBuilder: (_, animation, __, child) =>
            FadeTransition(opacity: animation, child: child),
      ),
    );
  }

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Column(
          children: [
            const SizedBox(height: 24),
            const Hero(tag: 'logo', child: Icon(Icons.rocket_launch, size: 48)),
            Expanded(
              child: PageView.builder(
                controller: _pageController,
                itemCount: _slides.length,
                onPageChanged: (i) => setState(() => _atual = i),
                itemBuilder: (_, i) => SlideView(slide: _slides[i]),
              ),
            ),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                for (var i = 0; i < _slides.length; i++)
                  AnimatedContainer(
                    duration: const Duration(milliseconds: 250),
                    margin: const EdgeInsets.all(4),
                    width: i == _atual ? 24 : 8,
                    height: 8,
                    decoration: BoxDecoration(
                      color: i == _atual ? Colors.indigo : Colors.grey.shade400,
                      borderRadius: BorderRadius.circular(4),
                    ),
                  ),
              ],
            ),
            Padding(
              padding: const EdgeInsets.all(24),
              child: DeslizeParaEntrar(aoCompletar: _entrar),
            ),
          ],
        ),
      ),
    );
  }
}

class SlideView extends StatefulWidget {
  const SlideView({super.key, required this.slide});

  final Slide slide;

  @override
  State<SlideView> createState() => _SlideViewState();
}

class _SlideViewState extends State<SlideView>
    with SingleTickerProviderStateMixin {
  // Toca ao ser construído: cada slide entra animado quando aparece.
  late final _controller = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 900),
  )..forward();

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = widget.slide;
    return Padding(
      padding: const EdgeInsets.all(32),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          EntradaEscalonada(
            controller: _controller,
            indice: 0,
            child: Icon(s.icone, size: 120, color: s.cor),
          ),
          const SizedBox(height: 24),
          EntradaEscalonada(
            controller: _controller,
            indice: 1,
            child: Text(s.titulo, style: Theme.of(context).textTheme.headlineMedium),
          ),
          const SizedBox(height: 8),
          EntradaEscalonada(
            controller: _controller,
            indice: 2,
            child: Text(s.descricao, textAlign: TextAlign.center),
          ),
        ],
      ),
    );
  }
}
```

`lib/home_page.dart`

```dart
import 'package:flutter/material.dart';

class HomePage extends StatelessWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Início')),
      body: const Center(
        child: Hero(tag: 'logo', child: Icon(Icons.rocket_launch, size: 120)),
      ),
    );
  }
}
```

### 18.4 Como rodar

```bash
flutter create onboarding_animado
cd onboarding_animado
# substitua lib/main.dart e crie os demais arquivos conforme a estrutura acima
flutter run
```

### 18.5 O que observar

- Em cada slide, ícone, título e descrição entram em sequência: é a mesma `Interval` do capítulo 12, agora isolada em um widget reutilizável.
- Arraste a alça até o fim para navegar. Solte antes de 80% e ela volta oscilando: a velocidade do gesto entra na `SpringSimulation`.
- O foguete encolhe/cresce até a `HomePage` via `Hero` mesmo com `pushReplacement` e `PageRouteBuilder`.
- Tente trocar `stiffness`/`damping` da mola e os offsets do `Interval` para sentir o efeito de cada parâmetro.

---

## 19. Erros comuns

### 19.1 Esquecer dispose

Pode gerar vazamento e warnings de ticker.

### 19.2 Tentar usar controller em StatelessWidget

Na prática, controller pede ciclo de vida de `StatefulWidget`.

### 19.3 Usar AnimatedPositioned fora de Stack

Vai causar problema de layout e uso incorreto.

### 19.4 Achar que opacity: 0 remove tudo

Nem sempre remove espaço ou clique.

### 19.5 Criar controller para coisas muito simples

Gera complexidade sem necessidade.

### 19.6 Misturar regra de negócio no builder

Mantenha o builder focado no visual.

---

## 20. Ordem recomendada para aprender

1. `AnimatedContainer`
2. `AnimatedOpacity`
3. `AnimatedPositioned`
4. `TweenAnimationBuilder`
5. `AnimationController`
6. `AnimatedBuilder`
7. `FadeTransition`
8. `ScaleTransition`
9. `SlideTransition`
10. `Hero`
11. `AnimatedList`
12. `StaggeredAnimation`
13. Animação com física

---

## 21. Exemplo de uso em app real

Você pode combinar assim:

| Widget | Caso de uso |
|--------|-------------|
| `AnimatedOpacity` | Feedback de carregamento |
| `AnimatedContainer` | Expandir ou contrair cards |
| `SlideTransition` | Banners de aviso |
| `Hero` | Navegação lista → detalhe |
| `AnimatedList` | Histórico |
| `Staggered` | Onboarding |
| Mola (spring) | Arraste e retorno |

---

## 22. Resumo final

| Complexidade | Use |
|---|---|
| Casos simples | `AnimatedContainer`, `AnimatedOpacity`, `AnimatedPositioned` |
| Casos intermediários | `TweenAnimationBuilder` |
| Controle total | `AnimationController` + `Tween` + `CurvedAnimation` + `AnimatedBuilder` |
| Navegação | `Hero`, `PageRouteBuilder` |
| Listas | `AnimatedList` |
| Sequências refinadas | `Interval` com `AnimationController` |

---

## 23. Checklist de revisão para estudo

### Conceitos

- [ ] Sei a diferença entre implícita e explícita
- [ ] Entendo o papel de `AnimationController`
- [ ] Entendo o papel de `Tween`
- [ ] Entendo o papel de `CurvedAnimation`

### Implementação

- [ ] Consigo usar `AnimatedContainer`
- [ ] Consigo usar `AnimatedOpacity`
- [ ] Consigo usar `TweenAnimationBuilder`
- [ ] Consigo criar um `AnimationController`
- [ ] Sei usar `dispose`
- [ ] Sei usar `AnimatedBuilder`

### Casos reais

- [ ] Consigo fazer uma transição entre telas com `Hero`
- [ ] Consigo animar inserção/remoção com `AnimatedList`
- [ ] Consigo montar uma staggered animation
- [ ] Consigo aplicar uma curva adequada ao movimento

---

## 24. Próximos passos sugeridos

Depois de dominar este material, vale estudar:

- Animações com gestos (`GestureDetector`)
- `AnimatedSwitcher`
- `AnimatedCrossFade`
- Animações em slivers
- `CustomPainter` com animação
- Efeitos com `Transform`
- Motion design em componentes complexos
- Animações com Rive ou Lottie
