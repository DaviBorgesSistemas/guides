# Guia Completo de Flame para Flutter

> Um guia passo a passo para entender o Flame Engine, desde os conceitos fundamentais até a arquitetura de um jogo 2D real.

---

## Sumário

1. [O que é Flame?](#1-o-que-é-flame)
2. [Flame não funciona como Flutter tradicional](#2-flame-não-funciona-como-flutter-tradicional)
3. [Flame não é uma Unity feita em Flutter](#3-flame-não-é-uma-unity-feita-em-flutter)
4. [Arquitetura fundamental](#4-arquitetura-fundamental)
5. [GameWidget](#5-gamewidget)
6. [Flame junto com Flutter](#6-flame-junto-com-flutter)
7. [Criando o projeto](#7-criando-o-projeto)
8. [Criando o primeiro FlameGame](#8-criando-o-primeiro-flamegame)
9. [O que FlameGame faz](#9-o-que-flamegame-faz)
10. [Game Loop](#10-game-loop)
11. [update e render](#11-update-e-render)
12. [Delta Time](#12-delta-time)
13. [Movimento dependente de FPS](#13-movimento-dependente-de-fps)
14. [Movimento correto com dt](#14-movimento-correto-com-dt)
15. [Primeiro componente](#15-primeiro-componente)
16. [Vector2](#16-vector2)
17. [Adicionando o Player ao jogo](#17-adicionando-o-player-ao-jogo)
18. [onLoad](#18-onload)
19. [Lifecycle dos componentes](#19-lifecycle-dos-componentes)
20. [Component vs PositionComponent](#20-component-vs-positioncomponent)
21. [Movimento do Player](#21-movimento-do-player)
22. [super.update(dt)](#22-superupdatedt)
23. [World](#23-world)
24. [Separação entre Game e World](#24-separação-entre-game-e-world)
25. [Camera](#25-camera)
26. [Câmera seguindo o jogador](#26-câmera-seguindo-o-jogador)
27. [Viewport e Viewfinder](#27-viewport-e-viewfinder)
28. [Resolução fixa](#28-resolução-fixa)
29. [Sprites](#29-sprites)
30. [Estrutura de assets](#30-estrutura-de-assets)
31. [Declarando assets](#31-declarando-assets)
32. [Sprite Sheet](#32-sprite-sheet)
33. [Animações](#33-animações)
34. [Estados de animação](#34-estados-de-animação)
35. [Input](#35-input)
36. [Tap](#36-tap)
37. [Drag](#37-drag)
38. [Keyboard](#38-keyboard)
39. [Movimento contínuo](#39-movimento-contínuo)
40. [Joystick](#40-joystick)
41. [Colisões](#41-colisões)
42. [Hitbox](#42-hitbox)
43. [Tipos de Hitbox](#43-tipos-de-hitbox)
44. [Habilitando colisões](#44-habilitando-colisões)
45. [Detectando colisões](#45-detectando-colisões)
46. [Colisão não é física](#46-colisão-não-é-física)
47. [Quando usar física](#47-quando-usar-física)
48. [Forge2D](#48-forge2d)
49. [Casos de uso de Forge2D](#49-casos-de-uso-de-forge2d)
50. [Collision Detection ou Forge2D?](#50-collision-detection-ou-forge2d)
51. [Effects](#51-effects)
52. [MoveEffect](#52-moveeffect)
53. [ScaleEffect](#53-scaleeffect)
54. [Priority e Z-index](#54-priority-e-z-index)
55. [Componentes filhos](#55-componentes-filhos)
56. [Composição de componentes](#56-composição-de-componentes)
57. [HUD](#57-hud)
58. [Flutter Overlays](#58-flutter-overlays)
59. [Flame + Flutter como arquitetura híbrida](#59-flame--flutter-como-arquitetura-híbrida)
60. [Estrutura de projeto](#60-estrutura-de-projeto)
61. [Spawn de inimigos](#61-spawn-de-inimigos)
62. [Áudio](#62-áudio)
63. [Tiled](#63-tiled)
64. [Tile Maps](#64-tile-maps)
65. [Router](#65-router)
66. [Arquitetura de um jogo real](#66-arquitetura-de-um-jogo-real)
67. [Mini game: Coin Collector](#67-mini-game-coin-collector)
68. [Criando o Game](#68-criando-o-game)
69. [Criando o Player](#69-criando-o-player)
70. [Criando a Coin](#70-criando-a-coin)
71. [Movimentação](#71-movimentação)
72. [Colisão Player x Coin](#72-colisão-player-x-coin)
73. [Score](#73-score)
74. [HUD com Flutter](#74-hud-com-flutter)
75. [Game State vs Render State](#75-game-state-vs-render-state)
76. [God Object](#76-god-object)
77. [Erro comum: usar setState no gameplay](#77-erro-comum-usar-setstate-no-gameplay)
78. [Quando usar Flutter e quando usar Flame](#78-quando-usar-flutter-e-quando-usar-flame)
79. [Sistema de coordenadas](#79-sistema-de-coordenadas)
80. [Anchor](#80-anchor)
81. [Position, Size, Scale e Angle](#81-position-size-scale-e-angle)
82. [Radianos](#82-radianos)
83. [Velocidade com Vector2](#83-velocidade-com-vector2)
84. [Normalização](#84-normalização)
85. [Matemática útil](#85-matemática-útil)
86. [Performance](#86-performance)
87. [O que evitar no update](#87-o-que-evitar-no-update)
88. [Queries de componentes](#88-queries-de-componentes)
89. [Onde Flame funciona muito bem](#89-onde-flame-funciona-muito-bem)
90. [Onde avaliar outras engines](#90-onde-avaliar-outras-engines)
91. [Ordem recomendada de estudo](#91-ordem-recomendada-de-estudo)
92. [Projeto: Jogo de nave (Space Shooter)](#92-projeto-jogo-de-nave-space-shooter)
93. [Projeto: Platformer simples com tilemap e física](#93-projeto-platformer-simples-com-tilemap-e-física)
94. [Projetos recomendados para aprender](#94-projetos-recomendados-para-aprender)
95. [Mapa mental final](#95-mapa-mental-final)
96. [A principal mudança de mentalidade](#96-a-principal-mudança-de-mentalidade)

---

## 1. O que é Flame?

O **Flame** é uma game engine 2D construída sobre Flutter.

Ele não substitui o Flutter.

A relação pode ser entendida assim:

```text
Dart
  ↓
Flutter
  ↓
Flame
  ↓
Seu jogo
```

Flutter continua fornecendo recursos como:

```text
Janela
Plataforma
Android / iOS / Web / Desktop
Input
Canvas
Rendering
Widgets
Assets
```

O Flame adiciona abstrações específicas para jogos:

```text
Game Loop
Componentes
Sprites
Sprite Sheets
Animações
Câmera
World
Colisões
Hitboxes
Joystick
Teclado
Mouse
Touch
Efeitos
Partículas
Mapas
HUD
Spawn
```

---

## 2. Flame não funciona como Flutter tradicional

No Flutter tradicional, pensamos principalmente em uma árvore de widgets:

```text
Widget
 ↓
Widget
 ↓
Widget
```

Exemplo:

```dart
Scaffold(
  body: Column(
    children: [
      Text('Score'),
      ElevatedButton(
        onPressed: () {},
        child: Text('Jogar'),
      ),
    ],
  ),
)
```

No Flame, pensamos em:

```text
Game
 ↓
World
 ↓
Components
```

Por exemplo:

```text
MyGame
│
├── World
│   ├── Player
│   ├── Enemy
│   ├── Enemy
│   ├── Coin
│   └── Map
│
└── Camera
```

Cada elemento do jogo normalmente vira um `Component`.

Esse modelo é chamado de **Flame Component System (FCS)**.

---

## 3. Flame não é uma Unity feita em Flutter

Se você vem de Unity, Godot ou Unreal, pode estar acostumado com:

```text
Editor visual
Scenes
Inspector
GameObjects
Prefabs
Editor de animação
Editor de física
```

O Flame é mais **code-first**.

Normalmente você cria classes Dart para representar:

```text
Player
Enemy
Bullet
Map
Camera
Game
```

Por exemplo:

```dart
class Player extends SpriteComponent {
}
```

Para mapas, você pode utilizar ferramentas externas, como o **Tiled Map Editor**.

---

## 4. Arquitetura fundamental

Guarde estes conceitos:

```text
GameWidget
     ↓
FlameGame
     ↓
World
     ↓
Components
```

Paralelamente:

```text
Camera
   ↓
observa
   ↓
World
```

Arquitetura:

```text
Flutter
│
└── GameWidget
      │
      └── FlameGame
           │
           ├── World
           │    ├── Player
           │    ├── Enemy
           │    ├── Coin
           │    └── Map
           │
           └── Camera
                 ↓
              observa
                 ↓
               World
```

---

## 5. GameWidget

Um jogo Flame não é diretamente um widget Flutter.

Para integrá-lo à árvore Flutter utilizamos:

```dart
GameWidget
```

Ele funciona como a ponte entre:

```text
Flutter
   ↕
Flame
```

Exemplo mínimo:

```dart
import 'package:flame/game.dart';
import 'package:flutter/material.dart';

void main() {
  runApp(
    GameWidget(
      game: FlameGame(),
    ),
  );
}
```

---

## 6. Flame junto com Flutter

Você pode inserir um jogo dentro de qualquer layout Flutter.

```dart
Scaffold(
  appBar: AppBar(
    title: const Text('Meu jogo'),
  ),
  body: GameWidget(
    game: MyGame(),
  ),
)
```

Arquitetura possível:

```text
Flutter
├── AppBar
├── Menu
├── GameWidget
└── BottomNavigationBar
```

Essa integração permite utilizar Flutter para:

```text
Menus
Login
Loja
Inventário
Configurações
Ranking
Pause
Game Over
Dialogs
HUD
```

---

## 7. Criando o projeto

Crie o projeto Flutter:

```bash
flutter create meu_jogo
```

Entre na pasta:

```bash
cd meu_jogo
```

Adicione Flame:

```bash
flutter pub add flame
```

O `pubspec.yaml` terá algo semelhante a:

```yaml
dependencies:
  flutter:
    sdk: flutter

  flame: ^1.x.x
```

---

## 8. Criando o primeiro FlameGame

Estrutura:

```text
lib/
  game/
    my_game.dart
```

Arquivo:

```dart
import 'package:flame/game.dart';

class MyGame extends FlameGame {
}
```

No `main.dart`:

```dart
import 'package:flame/game.dart';
import 'package:flutter/material.dart';

import 'game/my_game.dart';

void main() {
  runApp(
    GameWidget(
      game: MyGame(),
    ),
  );
}
```

Arquitetura:

```text
Flutter
   ↓
GameWidget
   ↓
MyGame
```

---

## 9. O que FlameGame faz

`FlameGame` é uma das classes centrais do Flame.

```dart
class MyGame extends FlameGame {
}
```

Ela participa do controle do **Game Loop** e da árvore de componentes.

---

## 10. Game Loop

Aplicações Flutter tradicionais são fortemente orientadas a eventos:

```text
Usuário toca botão
        ↓
onPressed()
        ↓
estado muda
        ↓
Flutter rebuild
```

Jogos precisam ser atualizados continuamente:

```text
Atualiza
Renderiza

Atualiza
Renderiza

Atualiza
Renderiza
...
```

Conceitualmente:

```text
while (jogo está rodando) {
    update();
    render();
}
```

---

## 11. update e render

No Flame:

```dart
@override
void update(double dt) {
}
```

O `update` modifica o estado do jogo.

Já:

```dart
@override
void render(Canvas canvas) {
}
```

é responsável pelo desenho do estado atual.

Mentalmente:

```text
update
  ↓
modifica estado
  ↓
render
  ↓
desenha estado
```

---

## 12. Delta Time

O parâmetro:

```dart
void update(double dt)
```

recebe o **delta time**.

Ele representa o tempo transcorrido entre uma atualização e outra.

Exemplo aproximado em 60 FPS:

```text
frame anterior
    ↓
0.016 segundos
    ↓
frame atual
```

Logo:

```text
dt ≈ 0.016
```

---

## 13. Movimento dependente de FPS

Evite:

```dart
position.x += 5;
```

Porque em 60 FPS:

```text
5 × 60 = 300 pixels por segundo
```

E em 120 FPS:

```text
5 × 120 = 600 pixels por segundo
```

Ou seja, o personagem mudaria de velocidade dependendo da taxa de quadros.

---

## 14. Movimento correto com dt

Use:

```dart
position.x += speed * dt;
```

Se:

```dart
speed = 200;
```

isso representa aproximadamente:

```text
200 pixels por segundo
```

Independentemente de o jogo rodar a:

```text
30 FPS
60 FPS
90 FPS
120 FPS
```


### Mini-projeto: Quadrados que quicam com dt

**Objetivo:** comprovar que `posição += velocidade * dt` mantém a velocidade em pixels por segundo, independentemente do FPS.

```dart
import 'package:flame/components.dart';
import 'package:flame/game.dart';
import 'package:flutter/material.dart';

void main() => runApp(GameWidget(game: BounceGame()));

class BounceGame extends FlameGame {
  @override
  Future<void> onLoad() async {
    add(Box(position: Vector2(20, 100), speed: 120, color: Colors.blue));
    add(Box(position: Vector2(20, 200), speed: 360, color: Colors.orange));
  }
}

class Box extends RectangleComponent {
  Box({required Vector2 position, required this.speed, required Color color})
      : super(
          position: position,
          size: Vector2.all(50),
          paint: Paint()..color = color,
        );

  final double speed; // pixels por segundo
  double _dir = 1;
  double _maxX = 300;

  @override
  void onGameResize(Vector2 size) {
    super.onGameResize(size);
    _maxX = size.x - width;
  }

  @override
  void update(double dt) {
    super.update(dt);
    x += speed * _dir * dt;
    if (x <= 0 || x >= _maxX) {
      x = x.clamp(0, _maxX).toDouble();
      _dir = -_dir;
    }
  }
}
```

**Como rodar:** Crie o projeto como no [item 7](#7-criando-o-projeto), cole o código em `lib/main.dart` e rode `flutter run -d chrome` (ou desktop/emulador).

**O que observar:** o laranja é 3x mais rápido que o azul. Troque `speed * _dir * dt` por `5 * _dir` e compare em monitores de 60 Hz e 120 Hz: sem `dt`, a velocidade muda com o FPS.

---

## 15. Primeiro componente

Podemos começar sem sprites.

```dart
import 'package:flame/components.dart';
import 'package:flutter/material.dart';

class Player extends RectangleComponent {
  Player()
      : super(
          size: Vector2(50, 50),
          paint: Paint()..color = Colors.blue,
        );
}
```

Temos agora um quadrado azul representando o jogador.

---

## 16. Vector2

Você utilizará bastante:

```dart
Vector2(x, y)
```

Exemplo:

```dart
Vector2(100, 200)
```

Significa:

```text
x = 100
y = 200
```

Um `Vector2` pode representar:

```text
posição
tamanho
velocidade
direção
escala
```

Exemplo:

```dart
position = Vector2(100, 200);
size = Vector2(64, 64);
```

---

## 17. Adicionando o Player ao jogo

```dart
class MyGame extends FlameGame {
  @override
  Future<void> onLoad() async {
    add(
      Player()
        ..position = Vector2(100, 100),
    );
  }
}
```

Árvore:

```text
MyGame
│
└── Player
```

---

## 18. onLoad

O método:

```dart
@override
Future<void> onLoad() async {
}
```

é utilizado para inicialização.

Exemplos:

```text
carregar sprite
carregar animação
criar hitbox
criar filhos
carregar mapa
```

---

## 19. Lifecycle dos componentes

Uma visão simplificada:

```text
onLoad()
   ↓
onGameResize()
   ↓
onMount()
   ↓
┌───────────────┐
│ update(dt)    │
│ render(canvas)│
└───────↺───────┘
   ↓
onRemove()
```

### onLoad

Inicialização.

### onMount

Componente inserido efetivamente na árvore.

### update

Atualização da lógica.

### render

Desenho.

### onRemove

Componente removido.

---

## 20. Component vs PositionComponent

A classe fundamental é:

```dart
Component
```

Para elementos visuais, geralmente utilizamos:

```dart
PositionComponent
```

Hierarquia mental:

```text
Component
   │
   └── PositionComponent
          │
          ├── SpriteComponent
          ├── RectangleComponent
          ├── CircleComponent
          ├── TextComponent
          ├── SpriteAnimationComponent
          └── ...
```

---

## 21. Movimento do Player

```dart
class Player extends RectangleComponent {
  final double speed = 200;

  Player()
      : super(
          size: Vector2(50, 50),
          paint: Paint()..color = Colors.blue,
        );

  @override
  void update(double dt) {
    super.update(dt);

    position.x += speed * dt;
  }
}
```

Fluxo:

```text
Player
  ↓
update()
  ↓
position.x aumenta
  ↓
render
  ↓
objeto aparece em nova posição
```

---

## 22. super.update(dt)

Normalmente utilize:

```dart
@override
void update(double dt) {
  super.update(dt);

  // lógica própria
}
```

Isso permite que o comportamento da classe base continue funcionando corretamente.

---

## 23. World

Uma arquitetura moderna do Flame costuma trabalhar com:

```text
FlameGame
 ├── World
 └── Camera
```

O `World` representa o universo do jogo.

```dart
class MyWorld extends World {
  @override
  Future<void> onLoad() async {
    add(Player());
  }
}
```

Depois:

```dart
class MyGame extends FlameGame {
  MyGame()
      : super(
          world: MyWorld(),
        );
}
```

Arquitetura:

```text
MyGame
│
├── World
│    └── Player
│
└── Camera
```

---

## 24. Separação entre Game e World

Responsabilidades típicas:

### Game

```text
game loop
overlays
estado global
configuração
```

### World

```text
player
inimigos
mapa
balas
moedas
obstáculos
```

### Camera

```text
o que está sendo visualizado
```

---

## 25. Camera

Imagine um mapa maior que a tela:

```text
█████████████████████████████████████████████████
█                                               █
█                                               █
█                PLAYER                         █
█                                               █
█                                               █
█████████████████████████████████████████████████
```

A tela mostra somente uma parte:

```text
┌──────────────────┐
│                  │
│      PLAYER      │
│                  │
└──────────────────┘
```

A câmera define qual parte do mundo é renderizada.

---

## 26. Câmera seguindo o jogador

Conceitualmente:

```dart
camera.follow(player);
```

Fluxo:

```text
Player anda →
        ↓
Camera acompanha →
        ↓
mapa parece andar ←
```

Esse comportamento é comum em:

```text
Mario
Zelda
Pokémon
Metroidvania
RPG
Top-down shooter
```


### Mini-projeto: Mundo grande com câmera seguindo

**Objetivo:** ver a câmera acompanhar um objeto em um mundo bem maior que a tela, usando `World` e `CameraComponent`.

```dart
import 'dart:math';

import 'package:flame/components.dart';
import 'package:flame/game.dart';
import 'package:flutter/material.dart';

void main() => runApp(GameWidget(game: CameraGame()));

class CameraGame extends FlameGame {
  late final RectangleComponent player;
  double _t = 0;

  @override
  Future<void> onLoad() async {
    camera.viewfinder.anchor = Anchor.center; // player no centro da tela
    world.add(Grid());
    world.add(RectangleComponent(
      size: Vector2.all(60),
      anchor: Anchor.center,
      paint: Paint()..color = Colors.red, // marco zero do mundo
    ));
    player = RectangleComponent(
      size: Vector2.all(40),
      anchor: Anchor.center,
      paint: Paint()..color = Colors.blue,
    );
    world.add(player);
    camera.follow(player);
  }

  @override
  void update(double dt) {
    super.update(dt);
    _t += dt;
    player.position.setValues(sin(_t * 0.6) * 800, cos(_t * 0.9) * 400);
  }
}

class Grid extends Component {
  final _paint = Paint()
    ..color = Colors.white24
    ..strokeWidth = 2;

  @override
  void render(Canvas canvas) {
    for (var i = -2000; i <= 2000; i += 100) {
      final v = i.toDouble();
      canvas.drawLine(Offset(v, -2000), Offset(v, 2000), _paint);
      canvas.drawLine(Offset(-2000, v), Offset(2000, v), _paint);
    }
  }
}
```

**Como rodar:** Crie o projeto como no [item 7](#7-criando-o-projeto), cole o código em `lib/main.dart` e rode `flutter run -d chrome` (ou desktop/emulador).

**O que observar:** o quadrado azul fica parado no centro da tela e a grade (o mundo) é que se move. Comente `camera.follow(player)` e o azul passa a sair da tela.

---

## 27. Viewport e Viewfinder

A câmera possui conceitos como:

```text
Camera
├── Viewport
└── Viewfinder
```

### Viewport

Define a região da tela onde o mundo será apresentado.

### Viewfinder

Define para qual posição do `World` a câmera está olhando.

---

## 28. Resolução fixa

Exemplo:

```dart
CameraComponent.withFixedResolution(
  width: 800,
  height: 600,
)
```

Isso permite projetar o jogo usando uma resolução virtual:

```text
800 × 600
```

mesmo que o dispositivo físico tenha outra resolução.

É especialmente útil em jogos pixel art.

---

## 29. Sprites

Um sprite é uma imagem usada para representar algo dentro do jogo.

Exemplo:

```text
player.png
```

Componente:

```dart
class Player extends SpriteComponent {
  @override
  Future<void> onLoad() async {
    sprite = await Sprite.load('player.png');

    size = Vector2(64, 64);
  }
}
```

---

## 30. Estrutura de assets

Uma organização comum:

```text
assets/
├── images/
│   ├── player.png
│   ├── enemy.png
│   └── coin.png
│
├── audio/
│   ├── music.mp3
│   └── explosion.wav
│
└── tiles/
    └── level01.tmx
```

---

## 31. Declarando assets

No `pubspec.yaml`:

```yaml
flutter:
  assets:
    - assets/images/
    - assets/audio/
    - assets/tiles/
```

---

## 32. Sprite Sheet

Em vez de vários arquivos:

```text
walk1.png
walk2.png
walk3.png
walk4.png
```

podemos ter:

```text
┌────┬────┬────┬────┐
│ 🏃 │ 🏃 │ 🏃 │ 🏃 │
└────┴────┴────┴────┘
```

Isso é uma **Sprite Sheet**.

---

## 33. Animações

Um personagem pode ter vários frames:

```text
[frame 0][frame 1][frame 2][frame 3]
```

Você pode trabalhar com:

```dart
SpriteAnimationComponent
```

ou criar animações a partir de frames.

---

## 34. Estados de animação

Um personagem real geralmente possui vários estados:

```text
idle
walk
run
jump
attack
dead
```

Podemos modelar isso:

```dart
enum PlayerState {
  idle,
  walking,
  attacking,
}
```

Fluxo:

```text
PlayerState
        ↓
qual animação usar?
        ↓
SpriteAnimation
```


### Mini-projeto: Pac-Man com estados e frames

**Objetivo:** modelar `PlayerState` e escolher o frame de animação pelo tempo, a mesma lógica de uma `SpriteAnimation`, só que desenhada em código (sem arquivos de imagem).

```dart
import 'dart:math';

import 'package:flame/components.dart';
import 'package:flame/events.dart';
import 'package:flame/game.dart';
import 'package:flutter/material.dart';

void main() => runApp(GameWidget(game: PacGame()));

class PacGame extends FlameGame {
  @override
  Future<void> onLoad() async {
    add(Pac()..position = size / 2);
  }
}

enum PacState { idle, walking }

class Pac extends PositionComponent with TapCallbacks {
  Pac() : super(size: Vector2.all(80), anchor: Anchor.center);

  static const _mouthFrames = [0.02, 0.22, 0.42, 0.22]; // abertura (x pi)
  static const _frameTime = 0.12; // segundos por frame

  final _paint = Paint()..color = Colors.yellow;
  PacState state = PacState.idle;
  double _t = 0;
  double _screenW = 400;

  @override
  void onGameResize(Vector2 size) {
    super.onGameResize(size);
    _screenW = size.x;
  }

  @override
  void update(double dt) {
    super.update(dt);
    _t += dt;
    if (state == PacState.walking) {
      x += 140 * dt;
      if (x > _screenW + 40) x = -40;
    }
  }

  @override
  void render(Canvas canvas) {
    final frame = state == PacState.idle
        ? 1
        : (_t / _frameTime).floor() % _mouthFrames.length;
    final mouth = _mouthFrames[frame] * pi;
    canvas.drawArc(
      Rect.fromLTWH(0, 0, width, height),
      mouth,
      2 * pi - 2 * mouth,
      true,
      _paint,
    );
  }

  @override
  void onTapDown(TapDownEvent event) {
    state = state == PacState.idle ? PacState.walking : PacState.idle;
  }
}
```

**Como rodar:** Crie o projeto como no [item 7](#7-criando-o-projeto), cole o código em `lib/main.dart` e rode `flutter run -d chrome` (ou desktop/emulador).

**O que observar:** toque no Pac-Man para alternar `idle` e `walking`. Altere `_frameTime` para acelerar a animação sem mexer na velocidade de movimento. Com sprites reais, `render` some e o estado escolhe uma `SpriteAnimation`.

---

## 35. Input

O Flame suporta:

```text
Touch
Mouse
Keyboard
Drag
Tap
Long press
Scale
Joystick
```

---

## 36. Tap

```dart
class Coin extends SpriteComponent with TapCallbacks {
  @override
  void onTapDown(TapDownEvent event) {
    removeFromParent();
  }
}
```

Fluxo:

```text
usuário toca moeda
       ↓
onTapDown
       ↓
removeFromParent()
       ↓
moeda desaparece
```

Eventos comuns:

```text
onTapDown()
onTapUp()
onTapCancel()
onLongTapDown()
```

---

## 37. Drag

```dart
class Player extends SpriteComponent with DragCallbacks {
  @override
  void onDragUpdate(DragUpdateEvent event) {
    position += event.localDelta;
  }
}
```

Visualmente:

```text
dedo →
player →
```

---

## 38. Keyboard

Exemplo:

```dart
class MyGame extends FlameGame with KeyboardEvents {
  @override
  KeyEventResult onKeyEvent(
    KeyEvent event,
    Set<LogicalKeyboardKey> keysPressed,
  ) {
    // tratar teclas
    return KeyEventResult.handled;
  }
}
```

Você pode verificar:

```dart
keysPressed.contains(
  LogicalKeyboardKey.keyW,
)
```

ou:

```dart
LogicalKeyboardKey.arrowLeft
```

---

## 39. Movimento contínuo

Evite pensar apenas em:

```text
tecla pressionou
  ↓
anda 5 pixels
```

O melhor é manter o estado da entrada:

```text
W pressionado = true
```

E mover dentro de:

```dart
update(dt)
```

Exemplo:

```dart
position.y -= speed * dt;
```


### Mini-projeto: Teclado, toque e arrastar

**Objetivo:** guardar o estado da entrada e aplicá-lo no `update(dt)`, combinando teclado (no `FlameGame`) com `TapCallbacks` e `DragCallbacks` (no componente).

```dart
import 'dart:math';

import 'package:flame/components.dart';
import 'package:flame/events.dart';
import 'package:flame/game.dart';
import 'package:flame/input.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

void main() => runApp(GameWidget(game: InputGame()));

class InputGame extends FlameGame with KeyboardEvents {
  final _dir = Vector2.zero();
  late final Hero hero;

  @override
  Future<void> onLoad() async {
    hero = Hero()..position = size / 2;
    add(hero);
  }

  double _axis(Set<LogicalKeyboardKey> keys, LogicalKeyboardKey neg,
          LogicalKeyboardKey pos) =>
      (keys.contains(pos) ? 1.0 : 0.0) - (keys.contains(neg) ? 1.0 : 0.0);

  @override
  KeyEventResult onKeyEvent(KeyEvent event, Set<LogicalKeyboardKey> keys) {
    _dir.setValues(
      _axis(keys, LogicalKeyboardKey.arrowLeft, LogicalKeyboardKey.arrowRight),
      _axis(keys, LogicalKeyboardKey.arrowUp, LogicalKeyboardKey.arrowDown),
    );
    return KeyEventResult.handled;
  }

  @override
  void update(double dt) {
    super.update(dt);
    if (!_dir.isZero()) {
      hero.position += _dir.normalized() * 220 * dt; // 220 px/s
    }
  }
}

class Hero extends RectangleComponent with TapCallbacks, DragCallbacks {
  Hero()
      : super(
          size: Vector2.all(60),
          anchor: Anchor.center,
          paint: Paint()..color = Colors.blue,
        );

  @override
  void onTapDown(TapDownEvent event) {
    paint.color = Colors.primaries[Random().nextInt(Colors.primaries.length)];
  }

  @override
  void onDragUpdate(DragUpdateEvent event) {
    position += event.localDelta;
  }
}
```

**Como rodar:** Crie o projeto como no [item 7](#7-criando-o-projeto), cole o código em `lib/main.dart` e rode `flutter run -d chrome` (ou desktop/emulador). Teclado exige web ou desktop; toque e arrastar funcionam também no celular.

**O que observar:** segurar duas setas move na diagonal com a mesma velocidade (graças ao `normalized()`); clicar troca a cor; arrastar o quadrado o reposiciona.

---

## 40. Joystick

Em mobile, podemos ter:

```text
         ↑
      ↖     ↗
    ←   ●   →
      ↙     ↘
         ↓
```

O Flame possui `JoystickComponent`.

Fluxo:

```text
Joystick
   ↓
direction
   ↓
Player.velocity
```

---

## 41. Colisões

Imagine:

```text
Player → Enemy
```

Precisamos identificar quando os dois se encostam.

Esse é o papel do sistema de colisão.

---

## 42. Hitbox

A imagem inteira nem sempre deve representar a área de colisão.

Sprite:

```text
┌──────────────┐
│              │
│      O       │
│     /|\      │
│     / \      │
│              │
└──────────────┘
```

Hitbox:

```text
      ┌───┐
      │ O │
      │/|\│
      │/ \│
      └───┘
```

---

## 43. Tipos de Hitbox

Tipos comuns:

```text
RectangleHitbox
CircleHitbox
PolygonHitbox
```

---

## 44. Habilitando colisões

No jogo:

```dart
class MyGame extends FlameGame
    with HasCollisionDetection {
}
```

No Player:

```dart
class Player extends SpriteComponent
    with CollisionCallbacks {

  @override
  Future<void> onLoad() async {
    add(
      RectangleHitbox(),
    );
  }
}
```

---

## 45. Detectando colisões

```dart
@override
void onCollisionStart(
  Set<Vector2> intersectionPoints,
  PositionComponent other,
) {
  super.onCollisionStart(
    intersectionPoints,
    other,
  );

  if (other is Enemy) {
    print('Player atingiu inimigo');
  }
}
```

Visualmente:

```text
Player
   ↘
   HIT
   ↗
Enemy
```


### Mini-projeto: Bolas com colisão e paredes

**Objetivo:** usar `HasCollisionDetection`, `CircleHitbox` e `ScreenHitbox` para rebater nas bordas e reagir ao encontro entre dois componentes.

```dart
import 'package:flame/collisions.dart';
import 'package:flame/components.dart';
import 'package:flame/game.dart';
import 'package:flutter/material.dart';

void main() => runApp(GameWidget(game: CollisionGame()));

class CollisionGame extends FlameGame with HasCollisionDetection {
  @override
  Future<void> onLoad() async {
    add(ScreenHitbox()); // bordas da tela como hitbox
    add(Ball(Vector2(60, 100), Vector2(180, 130)));
    add(Ball(Vector2(300, 220), Vector2(-150, 90)));
  }
}

class Ball extends CircleComponent with CollisionCallbacks {
  Ball(Vector2 position, this.velocity)
      : super(
          position: position,
          radius: 25,
          paint: Paint()..color = Colors.blue,
        );

  final Vector2 velocity;

  @override
  Future<void> onLoad() async {
    add(CircleHitbox());
  }

  @override
  void update(double dt) {
    super.update(dt);
    position += velocity * dt;
  }

  @override
  void onCollisionStart(Set<Vector2> points, PositionComponent other) {
    super.onCollisionStart(points, other);
    if (other is ScreenHitbox) {
      final p = points.first;
      if (p.x <= 1 || p.x >= other.size.x - 1) velocity.x = -velocity.x;
      if (p.y <= 1 || p.y >= other.size.y - 1) velocity.y = -velocity.y;
    } else if (other is Ball) {
      paint.color = Colors.red;
      velocity.negate();
    }
  }

  @override
  void onCollisionEnd(PositionComponent other) {
    super.onCollisionEnd(other);
    if (other is Ball) paint.color = Colors.blue;
  }
}
```

**Como rodar:** Crie o projeto como no [item 7](#7-criando-o-projeto), cole o código em `lib/main.dart` e rode `flutter run -d chrome` (ou desktop/emulador).

**O que observar:** o Flame só avisa que houve contato; quem decide o rebote é o seu código em `onCollisionStart` (lembre do [item 46](#46-colisão-não-é-física)). Troque `CircleHitbox` por `RectangleHitbox` e veja o contato mudar.

---

## 46. Colisão não é física

Detectar colisão não significa automaticamente:

```text
Player para
Wall empurra Player
Player cai
Player quica
gravidade é aplicada
```

O Flame pode informar:

```text
Player colidiu com Wall
```

Mas você precisa implementar a reação.

---

## 47. Quando usar física

Se você precisa de:

```text
gravidade
massa
força
impulso
fricção
densidade
joints
corpos rígidos
quicar
empurrar caixas
```

é hora de avaliar uma engine de física.

---

## 48. Forge2D

O ecossistema Flame possui integração com **Forge2D**, um port Dart do Box2D.

Pacote:

```text
flame_forge2d
```

Existe também uma estrutura como:

```dart
Forge2DGame
```

para jogos baseados em física.

---

## 49. Casos de uso de Forge2D

Exemplos:

```text
Angry Birds
Pool
Pinball
Jogo de plataforma físico
Carros
Bolas
Ragdolls
Caixas empilhadas
```

Um RPG top-down simples normalmente pode funcionar sem Forge2D.

---

## 50. Collision Detection ou Forge2D?

Regra prática:

```text
"Quero saber se encostou?"
        ↓
Collision Detection

"Quero simular física?"
        ↓
Forge2D
```


### Mini-projeto: Caixas caindo com Forge2D

**Objetivo:** ver física de verdade (gravidade, atrito, quique) com `Forge2DGame` e `BodyComponent`, onde a colisão deixa de ser só detecção.

```bash
flutter pub add flame_forge2d
```

```dart
import 'dart:math';

import 'package:flame/components.dart';
import 'package:flame/game.dart';
import 'package:flame_forge2d/flame_forge2d.dart';
import 'package:flutter/material.dart';

void main() => runApp(GameWidget(game: PhysicsGame()));

class PhysicsGame extends Forge2DGame {
  PhysicsGame() : super(gravity: Vector2(0, 20));

  final _rng = Random();

  @override
  Future<void> onLoad() async {
    await super.onLoad();
    camera.viewfinder.anchor = Anchor.center; // origem no centro da tela
    camera.viewfinder.zoom = 10; // 1 metro = 10 pixels
    world.add(Ground());
    add(TimerComponent(
      period: 0.6,
      repeat: true,
      onTick: () => world.add(Crate(Vector2(_rng.nextDouble() * 10 - 5, -15))),
    ));
  }
}

class Ground extends BodyComponent {
  @override
  Body createBody() {
    final shape = EdgeShape()..set(Vector2(-15, 15), Vector2(15, 15));
    return world.createBody(BodyDef(type: BodyType.static))
      ..createFixture(FixtureDef(shape, friction: 0.6));
  }
}

class Crate extends BodyComponent {
  Crate(this.start);

  final Vector2 start;

  @override
  Body createBody() {
    final shape = PolygonShape()..setAsBoxXY(1, 1);
    return world.createBody(BodyDef(type: BodyType.dynamic, position: start))
      ..createFixture(FixtureDef(shape, density: 1, restitution: 0.3, friction: 0.4));
  }
}
```

**Como rodar:** Crie o projeto como no [item 7](#7-criando-o-projeto), cole o código em `lib/main.dart` e rode `flutter run -d chrome` (ou desktop/emulador). A API do `flame_forge2d` muda entre versões (`world.createBody`, `zoom`, `setAsBoxXY`); este código segue a linha 0.18/0.19, então confira o changelog do pacote se algo não compilar.

**O que observar:** as caixas empilham, tombam e quicam sem nenhuma linha de física escrita por você. Compare com o [item 46](#46-colisão-não-é-física), em que nada reagia sozinho.

---

## 51. Effects

O Flame possui efeitos como:

```text
MoveEffect
ScaleEffect
RotateEffect
OpacityEffect
ColorEffect
SizeEffect
```

Eles alteram propriedades dos componentes ao longo do tempo.

---

## 52. MoveEffect

```dart
player.add(
  MoveEffect.to(
    Vector2(500, 300),
    EffectController(
      duration: 1,
    ),
  ),
);
```

Fluxo:

```text
posição atual
      ↓
interpolação
      ↓
500,300
```

---

## 53. ScaleEffect

```dart
player.add(
  ScaleEffect.to(
    Vector2.all(1.5),
    EffectController(
      duration: 0.3,
    ),
  ),
);
```

O componente cresce suavemente.


### Mini-projeto: Efeitos combinados

**Objetivo:** animar propriedades ao longo do tempo com `MoveEffect`, `ScaleEffect`, `RotateEffect`, `OpacityEffect` e `SequenceEffect`, sem escrever `update`.

```dart
import 'dart:math';

import 'package:flame/components.dart';
import 'package:flame/effects.dart';
import 'package:flame/game.dart';
import 'package:flutter/material.dart';

void main() => runApp(GameWidget(game: EffectsGame()));

class EffectsGame extends FlameGame {
  @override
  Future<void> onLoad() async {
    // Efeitos em paralelo: vai e volta, pulsa e gira.
    add(
      RectangleComponent(
        position: Vector2(80, 150),
        size: Vector2.all(60),
        anchor: Anchor.center,
        paint: Paint()..color = Colors.blue,
      )
        ..add(MoveEffect.by(
          Vector2(160, 0),
          EffectController(duration: 1.2, alternate: true, infinite: true),
        ))
        ..add(ScaleEffect.to(
          Vector2.all(1.5),
          EffectController(duration: 0.5, alternate: true, infinite: true),
        ))
        ..add(RotateEffect.by(pi * 2, EffectController(duration: 3, infinite: true))),
    );

    // Efeitos em sequência: desce e depois desaparece, e volta.
    add(
      RectangleComponent(
        position: Vector2(200, 260),
        size: Vector2.all(50),
        anchor: Anchor.center,
        paint: Paint()..color = Colors.orange,
      )..add(SequenceEffect(
          [
            MoveEffect.by(Vector2(0, 120), EffectController(duration: 0.8)),
            OpacityEffect.fadeOut(EffectController(duration: 0.6)),
          ],
          alternate: true,
          infinite: true,
        )),
    );
  }
}
```

**Como rodar:** Crie o projeto como no [item 7](#7-criando-o-projeto), cole o código em `lib/main.dart` e rode `flutter run -d chrome` (ou desktop/emulador).

**O que observar:** o quadrado azul combina três efeitos simultâneos; o laranja executa seus efeitos um após o outro. Remova `alternate: true` e veja o movimento reiniciar do começo em vez de voltar suavemente.

---

## 54. Priority e Z-index

Quando objetos se sobrepõem, o Flame pode utilizar:

```dart
priority
```

Exemplo:

```dart
player.priority = 10;
enemy.priority = 5;
```

Logo:

```text
Player
──────
Enemy
```

Valores maiores ficam acima de valores menores.

---

## 55. Componentes filhos

Assim como widgets podem conter widgets, componentes podem conter componentes.

Flutter:

```text
Container
 └── Row
      ├── Text
      └── Icon
```

Flame:

```text
Player
├── Body
├── Weapon
├── HealthBar
└── Name
```

Exemplo:

```dart
player.add(weapon);
player.add(healthBar);
```

---

## 56. Composição de componentes

Exemplo de tanque:

```text
Tank
├── Body
└── Turret
```

Se o tanque se move:

```text
Tank →
```

seus filhos acompanham.

A torre ainda pode rotacionar independentemente.

---

## 57. HUD

Um HUD pode mostrar:

```text
┌──────────────────────────────┐
│ ❤️ 100          SCORE: 1500 │
│                              │
│                              │
│             👾               │
│                              │
│             🧍               │
└──────────────────────────────┘
```

Existem duas abordagens.

### HUD com Flame

```text
TextComponent
HudButtonComponent
```

### HUD com Flutter

```text
GameWidget
+
Flutter Overlay
```

---

## 58. Flutter Overlays

No Flame:

```dart
overlays.add('PauseMenu');
```

No Flutter:

```dart
GameWidget(
  game: game,
  overlayBuilderMap: {
    'PauseMenu': (context, game) {
      return const Center(
        child: Text('PAUSADO'),
      );
    },
  },
)
```

Você pode ativar ou remover overlays durante o jogo.


### Mini-projeto: HUD reativo e menu de pausa

**Objetivo:** ligar o Flame ao Flutter com overlays: HUD que se atualiza via `ValueNotifier` e pausa com `pauseEngine()`/`resumeEngine()`.

```dart
import 'package:flame/components.dart';
import 'package:flame/effects.dart';
import 'package:flame/game.dart';
import 'package:flutter/material.dart';

class PauseGame extends FlameGame {
  final score = ValueNotifier<int>(0);

  @override
  Future<void> onLoad() async {
    add(
      RectangleComponent(
        position: Vector2(40, 200),
        size: Vector2.all(50),
        paint: Paint()..color = Colors.blue,
      )..add(MoveEffect.by(
          Vector2(200, 0),
          EffectController(duration: 1.5, alternate: true, infinite: true),
        )),
    );
    add(TimerComponent(period: 1, repeat: true, onTick: () => score.value++));
  }
}

void main() {
  final game = PauseGame();
  runApp(
    MaterialApp(
      home: Scaffold(
        body: GameWidget<PauseGame>(
          game: game,
          initialActiveOverlays: const ['hud'],
          overlayBuilderMap: {
            'hud': (context, g) => SafeArea(
                  child: Row(
                    children: [
                      const SizedBox(width: 12),
                      ValueListenableBuilder<int>(
                        valueListenable: g.score,
                        builder: (_, value, __) => Text('Score: $value'),
                      ),
                      const Spacer(),
                      IconButton(
                        icon: const Icon(Icons.pause),
                        onPressed: () {
                          g.pauseEngine();
                          g.overlays.add('pause');
                        },
                      ),
                    ],
                  ),
                ),
            'pause': (context, g) => Center(
                  child: ElevatedButton(
                    onPressed: () {
                      g.overlays.remove('pause');
                      g.resumeEngine();
                    },
                    child: const Text('Continuar'),
                  ),
                ),
          },
        ),
      ),
    ),
  );
}
```

**Como rodar:** Crie o projeto como no [item 7](#7-criando-o-projeto), cole o código em `lib/main.dart` e rode `flutter run -d chrome` (ou desktop/emulador).

**O que observar:** só o `Text` do HUD reconstrói quando o score muda (o jogo não usa `setState`). Ao pausar, o quadrado e o contador congelam; ao continuar, retomam de onde pararam.

---

## 59. Flame + Flutter como arquitetura híbrida

Uma separação interessante:

```text
GAMEPLAY → Flame
```

Enquanto:

```text
Tela de login
Loja
Configurações
Modal
Formulário
Inventário complexo
Perfil
Pagamento
→ Flutter
```

Essa integração é uma das maiores vantagens do Flame.

---

## 60. Estrutura de projeto

Uma organização possível:

```text
lib/
├── main.dart
│
├── game/
│   ├── my_game.dart
│   ├── world/
│   │   └── game_world.dart
│   │
│   ├── components/
│   │   ├── player.dart
│   │   ├── enemy.dart
│   │   ├── bullet.dart
│   │   ├── coin.dart
│   │   └── wall.dart
│   │
│   ├── systems/
│   │   ├── enemy_spawner.dart
│   │   └── score_manager.dart
│   │
│   └── maps/
│       └── level_loader.dart
│
├── ui/
│   ├── hud.dart
│   ├── pause_menu.dart
│   └── game_over.dart
│
└── models/
    └── game_state.dart
```

---

## 61. Spawn de inimigos

Imagine:

```text
a cada 2 segundos
    ↓
criar Enemy
```

Visualmente:

```text
0s → Enemy
2s → Enemy
4s → Enemy
6s → Enemy
```

O Flame possui recursos como `SpawnComponent` para esse tipo de necessidade.


### Mini-projeto: Chuva de inimigos com SpawnComponent

**Objetivo:** gerar componentes periodicamente, removê-los ao saírem da tela e contá-los com `children.query`.

```dart
import 'dart:math';

import 'package:flame/components.dart';
import 'package:flame/game.dart';
import 'package:flutter/material.dart';

void main() => runApp(GameWidget(game: SpawnGame()));

class SpawnGame extends FlameGame {
  final _label = TextComponent(
    position: Vector2(10, 10),
    textRenderer: TextPaint(style: const TextStyle(color: Colors.white)),
  );

  @override
  Future<void> onLoad() async {
    add(_label);
    add(SpawnComponent(
      factory: (i) => Drop(),
      period: 0.4,
      area: Rectangle.fromLTWH(20, -30, size.x - 40, 1),
    ));
  }

  @override
  void update(double dt) {
    super.update(dt);
    _label.text = 'Gotas na tela: ${children.query<Drop>().length}';
  }
}

class Drop extends CircleComponent {
  Drop()
      : _speed = 100 + Random().nextDouble() * 150,
        super(radius: 12, anchor: Anchor.center, paint: Paint()..color = Colors.lightBlue);

  final double _speed;

  @override
  void update(double dt) {
    super.update(dt);
    y += _speed * dt;
    if (y > (findGame() as FlameGame).size.y + 20) removeFromParent();
  }
}
```

**Como rodar:** Crie o projeto como no [item 7](#7-criando-o-projeto), cole o código em `lib/main.dart` e rode `flutter run -d chrome` (ou desktop/emulador).

**O que observar:** o contador estabiliza, porque cada gota é removida ao sair. Sem o `removeFromParent()` ele cresceria sem parar, o problema de performance do [item 86](#86-performance).

---

## 62. Áudio

Pacote:

```bash
flutter pub add flame_audio
```

Exemplo:

```dart
FlameAudio.play(
  'explosion.mp3',
);
```

Também é possível trabalhar com música em loop e pools de áudio para efeitos reproduzidos repetidamente.

---

## 63. Tiled

O **Tiled Map Editor** permite criar mapas visualmente.

Exemplo:

```text
████████████████
█        🌲    █
█   🏠         █
█       🧍     █
█ 🌲           █
████████████████
```

O Tiled pode gerar arquivos como:

```text
level01.tmx
```

Exemplo de carregamento:

```dart
final map = await TiledComponent.load(
  'level01.tmx',
  Vector2.all(32),
);
```

---

## 64. Tile Maps

Em vez de uma imagem gigantesca, reutilizamos pequenos blocos.

```text
grass
water
stone
wall
tree
```

Exemplo:

```text
🟩🟩🟩🟩🟩
🟩🌲🟩🌊🌊
🟩🟩🟩🌊🌊
🟩🏠🟩🟩🟩
```

Cada quadrado pode representar um tile de:

```text
16×16
32×32
64×64
```


### Mini-projeto: Tilemap em código com movimento em grade

**Objetivo:** entender como um tile map vira um grid de células, desenhando o mapa a partir de uma lista de strings (sem `.tmx` nem imagens) e andando só por tiles livres.

```dart
import 'package:flame/components.dart';
import 'package:flame/game.dart';
import 'package:flame/input.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

const tile = 48.0;
const level = [
  '##########',
  '#........#',
  '#..~~~...#',
  '#..~~~.T.#',
  '#........#',
  '#.T......#',
  '##########',
];

void main() => runApp(GameWidget(game: TileGame()));

class TileGame extends FlameGame with KeyboardEvents {
  late final TileMap map;
  late final RectangleComponent hero;
  int col = 1, row = 1;

  @override
  Future<void> onLoad() async {
    map = TileMap();
    hero = RectangleComponent(paint: Paint()..color = Colors.orange, size: Vector2.all(tile - 16));
    map.add(hero); // filho do mapa: usa coordenadas locais
    add(map);
    _place();
  }

  void _place() => hero.position.setValues(col * tile + 8, row * tile + 8);

  @override
  KeyEventResult onKeyEvent(KeyEvent event, Set<LogicalKeyboardKey> keys) {
    if (event is! KeyDownEvent) return KeyEventResult.ignored;
    var dc = 0, dr = 0;
    if (event.logicalKey == LogicalKeyboardKey.arrowLeft) dc = -1;
    if (event.logicalKey == LogicalKeyboardKey.arrowRight) dc = 1;
    if (event.logicalKey == LogicalKeyboardKey.arrowUp) dr = -1;
    if (event.logicalKey == LogicalKeyboardKey.arrowDown) dr = 1;
    if (map.walkable(col + dc, row + dr)) {
      col += dc;
      row += dr;
      _place();
    }
    return KeyEventResult.handled;
  }
}

class TileMap extends PositionComponent {
  TileMap()
      : super(
          position: Vector2(20, 20),
          size: Vector2(level[0].length * tile, level.length * tile),
        );

  static final _paints = {
    '#': Paint()..color = Colors.grey.shade700,
    '.': Paint()..color = Colors.green.shade400,
    '~': Paint()..color = Colors.blue,
    'T': Paint()..color = Colors.green.shade900,
  };

  bool walkable(int c, int r) =>
      r >= 0 && r < level.length && c >= 0 && c < level[r].length && level[r][c] == '.';

  @override
  void render(Canvas canvas) {
    for (var r = 0; r < level.length; r++) {
      for (var c = 0; c < level[r].length; c++) {
        canvas.drawRect(
          Rect.fromLTWH(c * tile, r * tile, tile - 1, tile - 1),
          _paints[level[r][c]]!,
        );
      }
    }
  }
}
```

**Como rodar:** Crie o projeto como no [item 7](#7-criando-o-projeto), cole o código em `lib/main.dart` e rode `flutter run -d chrome` (ou desktop/emulador). Use as setas (web ou desktop).

**O que observar:** o mapa é só dados (`level`); o jogo consulta `walkable(col, row)` para decidir se anda. É a mesma ideia de um `.tmx` do Tiled, em que as camadas de objetos/colisão viram essa consulta.

---

## 65. Router

Jogos também possuem estados ou telas:

```text
Menu
 ↓
Level
 ↓
Game Over
 ↓
Menu
```

O Flame possui recursos de roteamento, como `RouterComponent`.

Em projetos híbridos você também pode combinar a navegação Flutter com a navegação interna do jogo.

---

## 66. Arquitetura de um jogo real

Exemplo de shooter:

```text
FlameGame
│
├── World
│   │
│   ├── Map
│   │
│   ├── Player
│   │   ├── SpriteAnimation
│   │   ├── Hitbox
│   │   └── Weapon
│   │
│   ├── Enemy
│   │   └── Hitbox
│   │
│   ├── Enemy
│   ├── Bullet
│   └── Coin
│
├── Camera
│
└── Overlays
    ├── HUD
    ├── Pause
    └── GameOver
```

---

# Mini projeto prático

## 67. Mini game: Coin Collector

Vamos imaginar um jogo em que:

```text
🟦 = Player
🟨 = Coin
```

Tela:

```text
┌─────────────────────────┐
│ Score: 4                │
│                         │
│          🟡             │
│                         │
│     🟦             🟡   │
│                         │
│              🟡         │
└─────────────────────────┘
```

Teremos:

```text
Player
Coin
Collision
Score
HUD
```

---

## 68. Criando o Game

```dart
class CoinGame extends FlameGame
    with HasCollisionDetection {

  @override
  Future<void> onLoad() async {
    await super.onLoad();

    add(Player());
    add(Coin());
  }
}
```

---

## 69. Criando o Player

```dart
class Player extends RectangleComponent
    with CollisionCallbacks {

  Player()
      : super(
          position: Vector2(100, 100),
          size: Vector2(50, 50),
          paint: Paint()
            ..color = Colors.blue,
        );

  @override
  Future<void> onLoad() async {
    add(RectangleHitbox());
  }
}
```

Estrutura:

```text
Player
└── RectangleHitbox
```

---

## 70. Criando a Coin

```dart
class Coin extends CircleComponent
    with CollisionCallbacks {

  Coin()
      : super(
          position: Vector2(300, 200),
          radius: 20,
          paint: Paint()
            ..color = Colors.yellow,
        );

  @override
  Future<void> onLoad() async {
    add(CircleHitbox());
  }
}
```

Árvore:

```text
Game
├── Player
└── Coin
```

---

## 71. Movimentação

Defina uma velocidade:

```dart
Vector2 velocity = Vector2.zero();
```

No update:

```dart
@override
void update(double dt) {
  super.update(dt);

  position += velocity * dt;
}
```

Fórmula:

```text
velocity
   ×
delta time
   ↓
position
```

Essa é uma das fórmulas mais importantes em desenvolvimento de jogos.

---

## 72. Colisão Player x Coin

```dart
@override
void onCollisionStart(
  Set<Vector2> intersectionPoints,
  PositionComponent other,
) {
  super.onCollisionStart(
    intersectionPoints,
    other,
  );

  if (other is Coin) {
    other.removeFromParent();
  }
}
```

Fluxo:

```text
Player toca Coin
      ↓
CollisionDetection
      ↓
onCollisionStart
      ↓
Coin.removeFromParent
```

---

## 73. Score

No Game:

```dart
int score = 0;
```

Ao coletar moeda:

```dart
score++;
```

---

## 74. HUD com Flutter

Exemplo:

```dart
GameWidget<CoinGame>(
  game: game,
  overlayBuilderMap: {
    'hud': (context, game) {
      return Text(
        'Score: ${game.score}',
      );
    },
  },
)
```

Em uma aplicação real, o ideal é utilizar algum mecanismo reativo para que o Flutter saiba quando reconstruir a interface.

Exemplos:

```text
ValueNotifier
ChangeNotifier
Riverpod
Bloc
Signals
```

---

## 75. Game State vs Render State

Uma separação possível:

### Flame

```text
posição física do player
posição dos inimigos
balas
colisões
movimento
```

### Flutter/UI

```text
score
vida
moedas
nome
menu
inventário
```

Não é uma regra absoluta, mas pode ser uma arquitetura saudável.

---

## 76. God Object

Evite concentrar tudo em:

```dart
class MyGame extends FlameGame {
  Player?
  Enemy?
  Bullet?
  Map?
  Score?
  Inventory?
  Collision?
  Movement?
  Audio?
  Spawn?
}
```

Isso tende a virar um **God Object**.

Melhor distribuir responsabilidades:

```text
Game
│
├── World
├── Player
├── Enemy
├── Bullet
├── Spawner
├── Level
└── Managers
```

---

## 77. Erro comum: usar setState no gameplay

Evite:

```dart
setState(() {
  playerX += 10;
});
```

Para gameplay, prefira:

```dart
update(double dt)
```

modificando:

```dart
player.position
```

O Flutter não precisa reconstruir toda a interface 60 vezes por segundo apenas para movimentar sprites.

---

## 78. Quando usar Flutter e quando usar Flame

| Necessidade | Melhor opção |
|---|---|
| Movimento do Player | Flame |
| Inimigos | Flame |
| Balas | Flame |
| Colisão | Flame |
| Partículas | Flame |
| Mundo/mapa | Flame |
| Câmera | Flame |
| Login | Flutter |
| Formulário | Flutter |
| Configurações | Flutter |
| Modal | Flutter |
| Menu sofisticado | Flutter |
| Perfil | Flutter |
| Loja | Geralmente Flutter |
| Gameplay HUD | Flame ou Flutter |

---

## 79. Sistema de coordenadas

Em 2D normalmente temos:

```text
(0,0) ─────────────→ X
  │
  │
  │
  │
  ↓
  Y
```

Se:

```dart
position.x += 10;
```

vai para a direita.

Se:

```dart
position.y += 10;
```

vai para baixo.

---

## 80. Anchor

A propriedade `anchor` determina qual ponto do componente representa sua posição.

### Anchor.topLeft

```text
X─────────┐
│         │
│         │
└─────────┘
```

### Anchor.center

```text
┌─────────┐
│         │
│    X    │
│         │
└─────────┘
```

Para personagens, muitas vezes é conveniente:

```dart
anchor = Anchor.center;
```

---

## 81. Position, Size, Scale e Angle

Um `PositionComponent` trabalha com propriedades como:

```text
position
size
scale
angle
anchor
priority
```

Exemplos:

```dart
position = Vector2(200, 300);
```

```dart
size = Vector2(64, 64);
```

```dart
scale = Vector2.all(2);
```

```dart
angle = 1.5;
```

---

## 82. Radianos

Ângulos normalmente são trabalhados em radianos.

```text
0°   = 0
90°  = π / 2
180° = π
360° = 2π
```

Dart:

```dart
import 'dart:math';

angle = pi / 2;
```

---

## 83. Velocidade com Vector2

Em vez de:

```dart
double speedX;
double speedY;
```

podemos usar:

```dart
Vector2 velocity;
```

Exemplo:

```dart
velocity = Vector2(
  200,
  -100,
);
```

Movimentação:

```dart
position += velocity * dt;
```

---

## 84. Normalização

Imagine movimento diagonal:

```text
W + D
```

Direção:

```text
x = 1
y = -1
```

Esse vetor possui magnitude maior que 1.

Sem correção, o personagem pode correr mais rápido na diagonal.

Uma solução:

```dart
direction.normalize();
```

Depois:

```dart
velocity = direction * speed;
```

---

## 85. Matemática útil

Conceitos úteis para Flame:

```text
Vector2
distância
normalização
ângulos
trigonometria básica
interpolação
retângulos
círculos
produto escalar
```

Não é necessário dominar matemática avançada para começar.

---

## 86. Performance

O código do jogo pode executar dezenas de vezes por segundo.

Exemplo:

```text
60 frames por segundo
```

Se houver:

```text
1000 inimigos
```

várias partes da lógica poderão ser executadas muitas vezes por segundo.

Por isso, `update()` deve permanecer eficiente.

---

## 87. O que evitar no update

Evite operações como:

```dart
await carregarArquivo();
```

ou requests HTTP, leituras pesadas e alocações desnecessárias a cada frame.

Carregamentos geralmente devem ocorrer em momentos apropriados, como:

```dart
onLoad()
```

---

## 88. Queries de componentes

O Flame permite consultar componentes dentro da árvore.

Conceitualmente:

```dart
children.query<Enemy>();
```

Mas evite fazer buscas desnecessariamente pesadas a cada frame.

---

## 89. Onde Flame funciona muito bem

Flame é especialmente interessante para:

```text
2D platformer
RPG
Top-down
Shoot'em up
Tower defense
Puzzle
Card game
Casual mobile
Educational games
Pixel art
Arcade
Game-like interfaces
```

---

## 90. Onde avaliar outras engines

Para projetos como:

```text
AAA 3D
FPS 3D pesado
Open world 3D
Shaders 3D complexos
Projetos fortemente dependentes de editor visual
```

vale avaliar engines como:

```text
Unity
Godot
Unreal
```

Flame é principalmente uma solução 2D sobre Flutter.

---

## 91. Ordem recomendada de estudo

Uma boa sequência:

```text
1. FlameGame
        ↓
2. GameWidget
        ↓
3. Component
        ↓
4. PositionComponent
        ↓
5. Vector2
        ↓
6. update(dt)
        ↓
7. SpriteComponent
        ↓
8. SpriteAnimation
        ↓
9. Input
        ↓
10. Collision
        ↓
11. Camera + World
        ↓
12. Effects
        ↓
13. HUD/Overlay
        ↓
14. Audio
        ↓
15. Tiled
        ↓
16. Forge2D, se necessário
        ↓
17. Arquitetura
        ↓
18. Otimização
```

Não é recomendável começar diretamente por Forge2D ou por um RPG enorme.

---

## 92. Projeto: Jogo de nave (Space Shooter)

Um projeto multi-arquivo que junta movimento, tiros, inimigos, colisão, pontuação e game over, com HUD e menu em Flutter. Usa apenas formas desenhadas em código.

**Objetivo:** mover a nave (setas/WASD ou arrastando), atirar automaticamente, destruir inimigos que caem (10 pontos cada) e perder quando as 3 vidas acabarem.

Dependência e estrutura:

```bash
flutter pub add flame
```

```text
lib/
├── main.dart
├── game/
│   ├── space_game.dart
│   └── components/
│       ├── player.dart
│       ├── bullet.dart
│       └── enemy.dart
└── ui/
    └── overlays.dart
```

### lib/main.dart

```dart
import 'package:flame/game.dart';
import 'package:flutter/material.dart';

import 'game/space_game.dart';
import 'ui/overlays.dart';

void main() {
  final game = SpaceGame();
  runApp(
    MaterialApp(
      debugShowCheckedModeBanner: false,
      home: Scaffold(
        backgroundColor: Colors.black,
        body: GameWidget<SpaceGame>(
          game: game,
          initialActiveOverlays: const ['hud'],
          overlayBuilderMap: {
            'hud': (_, g) => HudOverlay(g),
            'gameOver': (_, g) => GameOverOverlay(g),
          },
        ),
      ),
    ),
  );
}
```

### lib/game/space_game.dart

```dart
import 'dart:math';

import 'package:flame/collisions.dart';
import 'package:flame/components.dart';
import 'package:flame/game.dart';
import 'package:flame/input.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'components/bullet.dart';
import 'components/enemy.dart';
import 'components/player.dart';

class SpaceGame extends FlameGame with HasCollisionDetection, KeyboardEvents {
  final score = ValueNotifier<int>(0);
  final lives = ValueNotifier<int>(3);
  final input = Vector2.zero(); // direção desejada (-1..1)
  final _rng = Random();
  late final Player player;

  @override
  Color backgroundColor() => const Color(0xFF05060F);

  @override
  Future<void> onLoad() async {
    player = Player();
    add(player);
    add(SpawnComponent(
      factory: (_) => Enemy(speed: 90 + _rng.nextDouble() * 120),
      period: 0.9,
      area: Rectangle.fromLTWH(30, -30, size.x - 60, 1),
    ));
  }

  double _axis(bool neg, bool pos) => (pos ? 1.0 : 0.0) - (neg ? 1.0 : 0.0);

  @override
  KeyEventResult onKeyEvent(KeyEvent event, Set<LogicalKeyboardKey> keys) {
    bool any(List<LogicalKeyboardKey> k) => k.any(keys.contains);
    input.setValues(
      _axis(any([LogicalKeyboardKey.arrowLeft, LogicalKeyboardKey.keyA]),
          any([LogicalKeyboardKey.arrowRight, LogicalKeyboardKey.keyD])),
      _axis(any([LogicalKeyboardKey.arrowUp, LogicalKeyboardKey.keyW]),
          any([LogicalKeyboardKey.arrowDown, LogicalKeyboardKey.keyS])),
    );
    return KeyEventResult.handled;
  }

  void gameOver() {
    pauseEngine();
    overlays.add('gameOver');
  }

  void restart() {
    children.whereType<Enemy>().toList().forEach((e) => e.removeFromParent());
    children.whereType<Bullet>().toList().forEach((b) => b.removeFromParent());
    score.value = 0;
    lives.value = 3;
    player.reset();
    overlays.remove('gameOver');
    resumeEngine();
  }
}
```

### lib/game/components/player.dart

```dart
import 'package:flame/collisions.dart';
import 'package:flame/components.dart';
import 'package:flame/events.dart';
import 'package:flutter/material.dart';

import '../space_game.dart';
import 'bullet.dart';
import 'enemy.dart';

class Player extends RectangleComponent
    with HasGameReference<SpaceGame>, CollisionCallbacks, DragCallbacks {
  Player()
      : super(
          size: Vector2(36, 44),
          anchor: Anchor.center,
          paint: Paint()..color = Colors.cyanAccent,
        );

  static const speed = 300.0;
  double _cooldown = 0;

  @override
  Future<void> onLoad() async {
    add(RectangleHitbox());
    reset();
  }

  void reset() => position = Vector2(game.size.x / 2, game.size.y - 80);

  @override
  void update(double dt) {
    super.update(dt);
    if (!game.input.isZero()) {
      position += game.input.normalized() * speed * dt;
    }
    position.clamp(Vector2(20, 20), game.size - Vector2(20, 20));

    _cooldown -= dt;
    if (_cooldown <= 0) {
      _cooldown = 0.25; // 4 tiros por segundo
      game.add(Bullet(position - Vector2(0, height / 2)));
    }
  }

  @override
  void onDragUpdate(DragUpdateEvent event) {
    position += event.localDelta; // controle por toque
  }

  @override
  void onCollisionStart(Set<Vector2> points, PositionComponent other) {
    super.onCollisionStart(points, other);
    if (other is Enemy) {
      other.removeFromParent();
      game.lives.value--;
      if (game.lives.value <= 0) game.gameOver();
    }
  }
}
```

### lib/game/components/bullet.dart

```dart
import 'package:flame/collisions.dart';
import 'package:flame/components.dart';
import 'package:flutter/material.dart';

import '../space_game.dart';
import 'enemy.dart';

class Bullet extends RectangleComponent
    with HasGameReference<SpaceGame>, CollisionCallbacks {
  Bullet(Vector2 start)
      : super(
          position: start,
          size: Vector2(6, 16),
          anchor: Anchor.center,
          paint: Paint()..color = Colors.yellow,
        );

  @override
  Future<void> onLoad() async {
    add(RectangleHitbox());
  }

  @override
  void update(double dt) {
    super.update(dt);
    y -= 520 * dt;
    if (y < -20) removeFromParent(); // saiu da tela
  }

  @override
  void onCollisionStart(Set<Vector2> points, PositionComponent other) {
    super.onCollisionStart(points, other);
    if (other is Enemy) {
      other.removeFromParent();
      removeFromParent();
      game.score.value += 10;
    }
  }
}
```

### lib/game/components/enemy.dart

```dart
import 'package:flame/collisions.dart';
import 'package:flame/components.dart';
import 'package:flutter/material.dart';

import '../space_game.dart';

class Enemy extends CircleComponent with HasGameReference<SpaceGame> {
  Enemy({required this.speed})
      : super(radius: 18, anchor: Anchor.center, paint: Paint()..color = Colors.redAccent);

  final double speed;

  @override
  Future<void> onLoad() async {
    // passivo: não procura colisões; quem colide com ele são Bullet e Player
    add(CircleHitbox()..collisionType = CollisionType.passive);
  }

  @override
  void update(double dt) {
    super.update(dt);
    y += speed * dt;
    if (y > game.size.y + 30) removeFromParent();
  }
}
```

### lib/ui/overlays.dart

```dart
import 'package:flutter/material.dart';

import '../game/space_game.dart';

const _style = TextStyle(color: Colors.white, fontSize: 18);

class HudOverlay extends StatelessWidget {
  const HudOverlay(this.game, {super.key});
  final SpaceGame game;

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            ValueListenableBuilder<int>(
              valueListenable: game.score,
              builder: (_, v, __) => Text('Score: $v', style: _style),
            ),
            ValueListenableBuilder<int>(
              valueListenable: game.lives,
              builder: (_, v, __) => Text('Vidas: $v', style: _style),
            ),
          ],
        ),
      ),
    );
  }
}

class GameOverOverlay extends StatelessWidget {
  const GameOverOverlay(this.game, {super.key});
  final SpaceGame game;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const Text('GAME OVER', style: TextStyle(color: Colors.white, fontSize: 36)),
          ValueListenableBuilder<int>(
            valueListenable: game.score,
            builder: (_, v, __) => Text('Pontuação final: $v', style: _style),
          ),
          const SizedBox(height: 16),
          ElevatedButton(onPressed: game.restart, child: const Text('Jogar de novo')),
        ],
      ),
    );
  }
}
```

**Como rodar:** `flutter run -d chrome` (ou desktop/emulador). Os exemplos usam `HasGameReference`, disponível nas versões recentes do Flame 1.x (nas mais antigas, `HasGameRef` e `gameRef`).

**O que observar:**

```text
Player ──atira──▶ Bullet ──colide──▶ Enemy  → score += 10
Enemy  ──colide──▶ Player            → vidas--, 0 = gameOver()
gameOver() → pauseEngine() + overlay Flutter → restart()
```

- `SpaceGame` guarda só o estado compartilhado (score, vidas, input); o comportamento fica nos componentes, evitando o [God Object](#76-god-object).
- O HUD é Flutter, ouvindo `ValueNotifier`; o gameplay não usa `setState`.
- Para evoluir: adicione `ScaleEffect` ao destruir inimigos, sons com `flame_audio` (item 62), ondas de dificuldade crescente e sprites no lugar dos retângulos.

---

## 93. Projeto: Platformer simples com tilemap e física

Um platformer com mapa em tiles (lista de strings), gravidade, pulo e colisão com o cenário resolvida eixo a eixo, câmera seguindo o herói e coleta de moedas. A "física" é a clássica de plataforma (velocidade, gravidade e AABB contra tiles), suficiente sem Forge2D (veja o [item 50](#50-collision-detection-ou-forge2d)).

**Objetivo:** andar (setas ou A/D), pular (espaço, seta para cima ou W), coletar todas as moedas e não cair no buraco.

```bash
flutter pub add flame
```

```text
lib/
├── main.dart
└── game/
    ├── platformer_game.dart
    ├── level.dart
    ├── hero.dart
    └── coin.dart
```

### lib/main.dart

```dart
import 'package:flame/game.dart';
import 'package:flutter/material.dart';

import 'game/platformer_game.dart';

void main() => runApp(GameWidget(game: PlatformerGame()));
```

### lib/game/level.dart

```dart
import 'package:flame/components.dart';
import 'package:flutter/material.dart';

const tileSize = 32.0;

// '#' = chão/bloco, 'C' = moeda, 'P' = início do herói, '.' = vazio
const levelMap = [
  '..............................',
  '..............................',
  '..............................',
  '..............CC....CC........',
  '.............####..#####......',
  '.........CC...................',
  '........####..................',
  '..P............CC.............',
  '########################...###',
  '########################...###',
];

class Level extends PositionComponent {
  Level()
      : super(
          size: Vector2(levelMap[0].length * tileSize, levelMap.length * tileSize),
        );

  final _block = Paint()..color = const Color(0xFF6D4C41);
  final _top = Paint()..color = const Color(0xFF66BB6A);

  /// Fora dos lados do mapa é parede; acima e abaixo é vazio.
  bool solid(int c, int r) {
    if (c < 0 || c >= levelMap[0].length) return true;
    if (r < 0 || r >= levelMap.length) return false;
    return levelMap[r][c] == '#';
  }

  Iterable<Vector2> get coins => _find('C');

  Vector2 get spawn => _find('P').first;

  Iterable<Vector2> _find(String char) sync* {
    for (var r = 0; r < levelMap.length; r++) {
      for (var c = 0; c < levelMap[r].length; c++) {
        if (levelMap[r][c] == char) yield Vector2(c * tileSize, r * tileSize);
      }
    }
  }

  @override
  void render(Canvas canvas) {
    for (var r = 0; r < levelMap.length; r++) {
      for (var c = 0; c < levelMap[r].length; c++) {
        if (levelMap[r][c] != '#') continue;
        final rect = Rect.fromLTWH(c * tileSize, r * tileSize, tileSize, tileSize);
        canvas.drawRect(rect, _block);
        if (!solid(c, r - 1)) {
          canvas.drawRect(Rect.fromLTWH(rect.left, rect.top, tileSize, 6), _top);
        }
      }
    }
  }
}
```

### lib/game/platformer_game.dart

```dart
import 'package:flame/collisions.dart';
import 'package:flame/components.dart';
import 'package:flame/game.dart';
import 'package:flame/input.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'coin.dart';
import 'hero.dart';
import 'level.dart';

class PlatformerGame extends FlameGame with HasCollisionDetection, KeyboardEvents {
  double moveX = 0;
  bool jump = false;
  int collected = 0;
  late final int totalCoins;
  late final Level level;
  late final Hero hero;
  final hud = TextComponent(
    position: Vector2(8, 8),
    textRenderer: TextPaint(
      style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
    ),
  );

  @override
  Color backgroundColor() => const Color(0xFF87CEEB);

  @override
  Future<void> onLoad() async {
    level = Level();
    world.add(level);
    final coins = level.coins.toList();
    totalCoins = coins.length;
    for (final p in coins) {
      world.add(Coin(p + Vector2.all(tileSize / 2)));
    }
    hero = Hero();
    world.add(hero);

    camera.viewfinder.visibleGameSize = Vector2(480, 270);
    camera.viewfinder.anchor = Anchor.center;
    camera.follow(hero);
    camera.setBounds(Rectangle.fromLTWH(
      240, 135, level.width - 480, level.height - 270,
    ));
    camera.viewport.add(hud); // HUD fixo na tela
    addCoin(0);
  }

  void addCoin(int n) {
    collected += n;
    hud.text = 'Moedas: $collected / $totalCoins';
  }

  @override
  KeyEventResult onKeyEvent(KeyEvent event, Set<LogicalKeyboardKey> keys) {
    final left = keys.contains(LogicalKeyboardKey.arrowLeft) || keys.contains(LogicalKeyboardKey.keyA);
    final right = keys.contains(LogicalKeyboardKey.arrowRight) || keys.contains(LogicalKeyboardKey.keyD);
    moveX = (right ? 1.0 : 0.0) - (left ? 1.0 : 0.0);
    jump = keys.contains(LogicalKeyboardKey.space) ||
        keys.contains(LogicalKeyboardKey.arrowUp) ||
        keys.contains(LogicalKeyboardKey.keyW);
    return KeyEventResult.handled;
  }
}
```

### lib/game/hero.dart

```dart
import 'package:flame/collisions.dart';
import 'package:flame/components.dart';
import 'package:flutter/material.dart';

import 'level.dart';
import 'platformer_game.dart';

class Hero extends RectangleComponent
    with HasGameReference<PlatformerGame>, CollisionCallbacks {
  Hero() : super(size: Vector2(24, 28), paint: Paint()..color = Colors.deepOrange);

  static const _speed = 160.0;
  static const _gravity = 1200.0;
  static const _jumpSpeed = 480.0;

  final velocity = Vector2.zero();
  bool _onGround = false;

  @override
  Future<void> onLoad() async {
    add(RectangleHitbox());
    _respawn();
  }

  void _respawn() {
    position = game.level.spawn + Vector2(4, tileSize - height);
    velocity.setZero();
  }

  @override
  void update(double dt) {
    super.update(dt);
    velocity.x = game.moveX * _speed;
    velocity.y += _gravity * dt; // gravidade: aceleração constante
    if (game.jump && _onGround) velocity.y = -_jumpSpeed;

    // Um eixo por vez: evita "agarrar" nas quinas dos tiles.
    x += velocity.x * dt;
    _resolve(horizontal: true);
    y += velocity.y * dt;
    _onGround = false;
    _resolve(horizontal: false);

    if (y > game.level.height + 64) _respawn(); // caiu no buraco
  }

  void _resolve({required bool horizontal}) {
    final left = (x / tileSize).floor();
    final right = ((x + width - 0.01) / tileSize).floor();
    final top = (y / tileSize).floor();
    final bottom = ((y + height - 0.01) / tileSize).floor();
    for (var r = top; r <= bottom; r++) {
      for (var c = left; c <= right; c++) {
        if (!game.level.solid(c, r)) continue;
        if (horizontal) {
          if (velocity.x > 0) x = c * tileSize - width;
          if (velocity.x < 0) x = (c + 1) * tileSize;
        } else if (velocity.y > 0) {
          y = r * tileSize - height; // pousou no chão
          _onGround = true;
          velocity.y = 0;
        } else if (velocity.y < 0) {
          y = (r + 1) * tileSize; // bateu a cabeça
          velocity.y = 0;
        }
      }
    }
  }
}
```

### lib/game/coin.dart

```dart
import 'package:flame/collisions.dart';
import 'package:flame/components.dart';
import 'package:flame/effects.dart';
import 'package:flutter/material.dart';

import 'hero.dart';
import 'platformer_game.dart';

class Coin extends CircleComponent
    with HasGameReference<PlatformerGame>, CollisionCallbacks {
  Coin(Vector2 center)
      : super(
          position: center,
          radius: 9,
          anchor: Anchor.center,
          paint: Paint()..color = Colors.amber,
        );

  @override
  Future<void> onLoad() async {
    add(CircleHitbox()..collisionType = CollisionType.passive);
    add(ScaleEffect.by(
      Vector2.all(1.25),
      EffectController(duration: 0.5, alternate: true, infinite: true),
    ));
  }

  @override
  void onCollisionStart(Set<Vector2> points, PositionComponent other) {
    super.onCollisionStart(points, other);
    if (other is Hero) {
      game.addCoin(1);
      removeFromParent();
    }
  }
}
```

**Como rodar:** `flutter run -d chrome` (ou desktop). Teclado exige web/desktop.

**O que observar:**

```text
update(dt):
  velocity.y += gravidade * dt
  x += vx * dt  → resolve tiles em X
  y += vy * dt  → resolve tiles em Y (chão => onGround, teto => vy = 0)
```

- O mapa é dado (`levelMap`); trocar por um `.tmx` do Tiled significa só trocar a fonte de `solid()` e das moedas (itens 63 e 64).
- A câmera usa resolução virtual (`visibleGameSize`) e `setBounds` para não mostrar fora do mapa; o HUD vai no `viewport`, por isso não se move com o mundo.
- Pule mais alto aumentando `_jumpSpeed`: com gravidade 1200, 480 dá ~96 px (3 tiles). Se precisar de rotação, empurrões e objetos soltos, aí sim migre para Forge2D.

---

## 94. Projetos recomendados para aprender

### Projeto 1 — Pegue as moedas

```text
┌─────────────────────────┐
│ Score: 4                │
│                         │
│          🟡             │
│                         │
│     🟦             🟡   │
│                         │
│              🟡         │
└─────────────────────────┘
```

Ensina:

```text
FlameGame
Component
PositionComponent
Vector2
update
input
collision
hitbox
spawn
score
HUD
```

### Projeto 2 — Space Shooter

```text
👾 👾 👾
   ↓
   ↓

   🚀
```

Ensina:

```text
Sprite
Animation
Bullets
Enemies
Spawning
Collision
Effects
Audio
Game Over
```

### Projeto 3 — Platformer

```text
        🪙
      ┌─────┐
   🧍 │     │
██████████████████
```

Ensina:

```text
Camera
World
Tiled
Gravity
Physics
Multiple levels
```

---

## 95. Mapa mental final

```text
                  FLUTTER
                     │
                     │
                GameWidget
                     │
                     ▼
                FlameGame
                /       \
               /         \
              ▼           ▼
           World        Camera
             │             │
             │             └── olha para World
             │
      ┌──────┼──────┐
      ▼      ▼      ▼
    Player Enemy   Map
      │
      ├── Sprite
      ├── Hitbox
      └── Weapon

Game Loop
    │
    ├── update(dt)
    │      └── altera estado
    │
    └── render()
           └── desenha estado

Flutter Overlays
    │
    ├── HUD
    ├── Menu
    ├── Pause
    └── Game Over
```

---

## 96. A principal mudança de mentalidade

No Flutter tradicional, frequentemente pensamos assim:

```text
evento
  ↓
setState
  ↓
rebuild
```

Em um jogo, a mentalidade muda para:

```text
INPUT
   ↓
UPDATE
   ↓
COLLISION / LOGIC
   ↓
RENDER
   ↓
INPUT
   ↓
UPDATE
   ↓
...
```

O Flame não é apenas uma biblioteca para colocar imagens na tela.

Ele fornece uma estrutura própria para organizar o **tempo**, o **estado**, os **objetos**, as **interações**, a **renderização** e o **mundo** de um jogo.

Quando esse modelo mental fica claro, recursos como sprites, animações, câmera, colisões, mapas e física passam a fazer muito mais sentido.

---

# Próximos passos

Uma sequência prática recomendada seria construir um projeto real seguindo estas etapas:

```text
Projeto Flutter
      ↓
Adicionar Flame
      ↓
Criar FlameGame
      ↓
Criar World
      ↓
Criar Player
      ↓
Adicionar movimento
      ↓
Adicionar input
      ↓
Adicionar sprites
      ↓
Adicionar animações
      ↓
Adicionar colisões
      ↓
Adicionar moedas/inimigos
      ↓
Adicionar score
      ↓
Adicionar HUD
      ↓
Adicionar câmera
      ↓
Adicionar mapa Tiled
      ↓
Adicionar áudio
      ↓
Organizar arquitetura
      ↓
Otimizar
```

A melhor forma de consolidar esses conceitos é implementar um pequeno jogo e evoluí-lo progressivamente.

---

## Referências úteis

- Flame Engine: https://flame-engine.org/
- Documentação: https://docs.flame-engine.org/
- Pacote Flame: https://pub.dev/packages/flame
- Tiled Map Editor: https://www.mapeditor.org/

