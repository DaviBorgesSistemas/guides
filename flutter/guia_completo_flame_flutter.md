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
92. [Projetos recomendados para aprender](#92-projetos-recomendados-para-aprender)
93. [Mapa mental final](#93-mapa-mental-final)
94. [A principal mudança de mentalidade](#94-a-principal-mudança-de-mentalidade)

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

## 92. Projetos recomendados para aprender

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

## 93. Mapa mental final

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

## 94. A principal mudança de mentalidade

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

