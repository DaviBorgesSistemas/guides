# Flutter Web e Desktop – Guia de Referência

Este capítulo cobre o uso do Flutter fora do mobile: aplicações web (dashboards, ERPs, PWAs) e aplicações desktop para Windows, macOS e Linux. O foco é construir um único código-base que se adapta ao tamanho de tela, ao dispositivo de entrada (toque, mouse, teclado) e às capacidades de cada plataforma.

> Confira a versão atual de cada pacote citado no pub.dev antes de adicionar ao `pubspec.yaml`. As versões abaixo são ilustrativas.

## Índice

- [1. Panorama: web e desktop no Flutter](#1-panorama-web-e-desktop-no-flutter)
  - [1.1 Habilitando plataformas](#11-habilitando-plataformas)
  - [1.2 Quando usar e quando evitar](#12-quando-usar-e-quando-evitar)
- [2. Flutter Web](#2-flutter-web)
  - [2.1 Renderers: CanvasKit e skwasm](#21-renderers-canvaskit-e-skwasm)
    - [Mini-projeto: Diagnóstico de renderer](#mini-projeto-diagnóstico-de-renderer)
  - [2.2 WebAssembly](#22-webassembly)
  - [2.3 SEO e limites da web](#23-seo-e-limites-da-web)
  - [2.4 URL strategy](#24-url-strategy)
    - [Mini-projeto: Rotas com URL limpa](#mini-projeto-rotas-com-url-limpa)
  - [2.5 PWA](#25-pwa)
    - [Mini-projeto: Aviso online e offline](#mini-projeto-aviso-online-e-offline)
  - [2.6 Deploy](#26-deploy)
  - [2.7 Interop com JavaScript](#27-interop-com-javascript)
  - [2.8 Detectando a plataforma com segurança](#28-detectando-a-plataforma-com-segurança)
- [3. Responsividade e layout adaptativo](#3-responsividade-e-layout-adaptativo)
  - [3.1 Breakpoints e LayoutBuilder](#31-breakpoints-e-layoutbuilder)
  - [3.2 Navegação adaptativa](#32-navegação-adaptativa)
    - [Mini-projeto: Shell adaptativo](#mini-projeto-shell-adaptativo)
  - [3.3 Entrada: mouse, teclado e toque](#33-entrada-mouse-teclado-e-toque)
- [4. Flutter Desktop](#4-flutter-desktop)
  - [4.1 Janela com window_manager](#41-janela-com-window_manager)
    - [Mini-projeto: Janela customizada](#mini-projeto-janela-customizada)
  - [4.2 File system e file_picker](#42-file-system-e-file_picker)
    - [Mini-projeto: Soltar arquivos](#mini-projeto-soltar-arquivos)
  - [4.3 Atalhos de teclado](#43-atalhos-de-teclado)
    - [Mini-projeto: Atalhos com Intents](#mini-projeto-atalhos-com-intents)
  - [4.4 Menus nativos e de aplicação](#44-menus-nativos-e-de-aplicação)
    - [Mini-projeto: Barra de menus](#mini-projeto-barra-de-menus)
  - [4.5 System tray](#45-system-tray)
    - [Mini-projeto: Bandeja do sistema](#mini-projeto-bandeja-do-sistema)
  - [4.6 Multi-window](#46-multi-window)
  - [4.7 Integrações nativas](#47-integrações-nativas)
  - [4.8 Empacotamento e distribuição](#48-empacotamento-e-distribuição)
- [5. Arquitetura adaptativa: um código, várias plataformas](#5-arquitetura-adaptativa-um-código-várias-plataformas)
  - [Mini-projeto: Capacidades por plataforma](#mini-projeto-capacidades-por-plataforma)
- [6. Projetos práticos](#6-projetos-práticos)
  - [6.1 Dashboard SaaS](#61-dashboard-saas)
  - [6.2 ERP web](#62-erp-web)
  - [6.3 Editor de código](#63-editor-de-código)
- [7. App adaptativo completo: navegação, atalhos e drag-and-drop](#7-app-adaptativo-completo-navegação-atalhos-e-drag-and-drop)
- [8. Erros comuns](#8-erros-comuns)
- [9. Checklist](#9-checklist)

---

## 1. Panorama: web e desktop no Flutter

Web e desktop são alvos estáveis do Flutter 3.x. O mesmo `main.dart` roda nas seis plataformas; o que muda é o motor de renderização, as APIs disponíveis e o contexto de uso.

| Plataforma | Renderização | Distribuição | Particularidades |
|---|---|---|---|
| Web | CanvasKit (Skia em WASM) ou skwasm | Hospedagem estática | Sem `dart:io`, SEO limitado, tamanho inicial |
| Windows | Impeller/Skia via ANGLE/Direct3D | MSIX, instalador, portable | Win32, registro, tray |
| macOS | Metal | DMG, App Store | Sandbox, entitlements, notarização |
| Linux | OpenGL via GTK | AppImage, Snap, Flatpak, deb | Dependências GTK 3 |

### 1.1 Habilitando plataformas

```bash
flutter config --enable-web --enable-windows-desktop \
  --enable-macos-desktop --enable-linux-desktop

flutter doctor            # confere toolchains (Visual Studio, Xcode, GTK)
flutter create --platforms=web,windows,macos,linux .   # em projeto existente
flutter devices           # lista chrome, windows, macos, linux
```

Requisitos de toolchain:

- Windows: Visual Studio 2022 com a carga "Desenvolvimento para desktop com C++".
- macOS: Xcode e CocoaPods.
- Linux: `clang cmake ninja-build pkg-config libgtk-3-dev liblzma-dev`.

### 1.2 Quando usar e quando evitar

| Cenário | Flutter Web | Flutter Desktop |
|---|---|---|
| Dashboard interno, ERP, backoffice | Excelente | Bom se precisa de hardware/arquivos |
| Site de marketing, blog, e-commerce indexável | Evitar (use HTML/SSR) | Não se aplica |
| PWA de produtividade | Bom | - |
| Editor, ferramenta de desenho, visualizador | Bom | Excelente |
| App que precisa de USB, serial, drivers | Não possível | Bom (via FFI/plugins) |
| Reaproveitar app mobile existente | Bom | Bom |

Regra prática: se o usuário chega por busca no Google e o conteúdo precisa ser indexado, não use Flutter Web. Se o usuário já está autenticado e usa uma ferramenta, Flutter Web é uma ótima escolha.

---

## 2. Flutter Web

### 2.1 Renderers: CanvasKit e skwasm

O Flutter Web desenha tudo em um canvas, sem usar DOM para widgets. Os renderers disponíveis:

| Renderer | Como funciona | Tamanho inicial | Fidelidade | Uso |
|---|---|---|---|---|
| CanvasKit | Skia compilado para WebAssembly, renderiza em WebGL | ~1,5 a 2 MB extras | Idêntica ao mobile | Padrão em builds de release |
| skwasm | Skia em WASM com multithread e `OffscreenCanvas` | Menor, mais rápido | Idêntica | Exige build WebAssembly e headers de isolamento |

O renderer HTML foi removido nas versões recentes; não dependa dele. Escolha o renderer no build:

```bash
# Build padrão (CanvasKit)
flutter build web --release

# Build com WebAssembly (usa skwasm quando o navegador suporta, com fallback para CanvasKit)
flutter build web --wasm --release

# Reduzir tamanho de fontes de ícones
flutter build web --release --tree-shake-icons
```

### Mini-projeto: Diagnóstico de renderer

Objetivo: descobrir em tempo de execução como o app foi compilado (JavaScript/CanvasKit, WebAssembly/skwasm ou nativo) e em qual plataforma roda. Serve para validar o build antes de publicar.

```dart
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

const bool _ehWasm = bool.fromEnvironment('dart.tool.dart2wasm');

void main() => runApp(const MaterialApp(home: Diagnostico()));

class Diagnostico extends StatelessWidget {
  const Diagnostico({super.key});

  @override
  Widget build(BuildContext context) {
    final compilado = _ehWasm
        ? 'WebAssembly (skwasm)'
        : kIsWeb
            ? 'JavaScript (CanvasKit)'
            : 'Código nativo';
    final linhas = <(String, String)>[
      ('kIsWeb', '$kIsWeb'),
      ('Compilado para', compilado),
      ('Plataforma', defaultTargetPlatform.name),
      ('Modo', kReleaseMode ? 'release' : (kProfileMode ? 'profile' : 'debug')),
      ('Pixel ratio', MediaQuery.devicePixelRatioOf(context).toStringAsFixed(2)),
    ];
    return Scaffold(
      appBar: AppBar(title: const Text('Diagnóstico de renderer')),
      body: ListView(
        children: [
          for (final (rotulo, valor) in linhas)
            ListTile(title: Text(rotulo), trailing: Text(valor)),
        ],
      ),
    );
  }
}
```

Como rodar:

```bash
flutter run -d chrome            # JavaScript / CanvasKit
flutter run -d chrome --wasm     # WebAssembly
flutter run -d windows           # nativo
```

O que observar: a linha "Compilado para" muda entre os três comandos; em `--wasm` o app só roda em navegadores com WasmGC (caso contrário, o loader cai para JS). Em release (`flutter build web --wasm --release`) o "Modo" passa a `release`.

### 2.2 WebAssembly

Compilar para WebAssembly (`--wasm`) gera código Dart nativo em WASM (WasmGC), com ganhos de desempenho em operações pesadas. Requisitos:

- Navegador com WasmGC: Chrome 119+, Firefox 120+. Safari ainda com restrições; o loader faz fallback para JS automaticamente.
- Código e pacotes não podem importar `dart:html`, `dart:js`, `dart:js_util` ou `package:js`. Use `dart:js_interop` e `package:web`.
- Para skwasm multithread, o servidor deve enviar os headers de cross-origin isolation:

```text
Cross-Origin-Embedder-Policy: credentialless
Cross-Origin-Opener-Policy: same-origin
```

| Aspecto | JavaScript (CanvasKit) | WebAssembly (skwasm) |
|---|---|---|
| Compatibilidade de navegador | Total | Boa, com fallback |
| Desempenho de CPU | Bom | Melhor |
| Imports permitidos | `dart:html` etc. (legado) | Somente `dart:js_interop` e `package:web` |

### 2.3 SEO e limites da web

Como o conteúdo é desenhado em canvas, crawlers veem pouco. Limites práticos:

| Limite | Impacto | Mitigação |
|---|---|---|
| Conteúdo não indexável | Páginas públicas não aparecem na busca | Landing page em HTML estático; app Flutter em subdomínio `app.` |
| Tamanho inicial (2 a 5 MB) | Primeiro carregamento lento | Splash em HTML, cache agressivo, deferred components |
| Seleção de texto e busca (Ctrl+F) | Limitada | Envolva em `SelectionArea` |
| Acessibilidade | Árvore semântica só habilitada sob demanda | `SemanticsBinding.instance.ensureSemantics()` |
| Sem `dart:io` | Sem `File`, `Socket`, `Process` | Use `package:http`, `package:web` |
| CORS | Chamadas a APIs de outros domínios falham sem headers | Configure o backend |
| Armazenamento | Sem sistema de arquivos | `shared_preferences` (localStorage), IndexedDB (`idb_shim`, drift web) |

### 2.4 URL strategy

Por padrão a URL usa hash (`/#/clientes/10`). Para URLs limpas (`/clientes/10`) use a estratégia de path.

Com path strategy o servidor precisa devolver `index.html` para qualquer rota desconhecida (fallback SPA), senão o refresh em `/clientes/10` retorna 404. Se o app roda em subpasta, ajuste o base href:

```bash
flutter build web --release --base-href /painel/
```

| Estratégia | URL | Servidor exige fallback | Quando usar |
|---|---|---|---|
| Hash (padrão) | `/#/clientes/10` | Não | Hospedagem sem controle de rotas |
| Path | `/clientes/10` | Sim | Produção com URLs limpas e deep links |

### Mini-projeto: Rotas com URL limpa

Objetivo: trocar `/#/clientes/3` por `/clientes/3` com `usePathUrlStrategy()` e `go_router`, com deep link e botão voltar do navegador funcionando.

```yaml
dependencies:
  go_router: ^14.0.0
  flutter_web_plugins:
    sdk: flutter
```

```dart
import 'package:flutter/material.dart';
import 'package:flutter_web_plugins/url_strategy.dart';
import 'package:go_router/go_router.dart';

void main() {
  usePathUrlStrategy(); // antes do runApp
  runApp(MaterialApp.router(routerConfig: _router));
}

final _router = GoRouter(routes: [
  GoRoute(
    path: '/',
    builder: (_, __) => const Lista(),
    routes: [
      GoRoute(
        path: 'clientes/:id',
        builder: (_, state) => Detalhe(id: state.pathParameters['id']!),
      ),
    ],
  ),
]);

class Lista extends StatelessWidget {
  const Lista({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Clientes')),
        body: ListView(
          children: [
            for (var i = 1; i <= 5; i++)
              ListTile(
                title: Text('Cliente $i'),
                onTap: () => context.go('/clientes/$i'),
              ),
          ],
        ),
      );
}

class Detalhe extends StatelessWidget {
  const Detalhe({super.key, required this.id});
  final String id;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(
          title: Text('Cliente $id'),
          leading: BackButton(onPressed: () => context.go('/')),
        ),
        body: Center(child: Text('Detalhe do cliente $id')),
      );
}
```

Como rodar:

```bash
flutter run -d chrome --web-port 8080
# abra http://localhost:8080/clientes/3 direto e dê F5
```

O que observar: a barra de endereços mostra `/clientes/3` sem `#`; o refresh funciona porque o servidor de desenvolvimento já faz o fallback para `index.html`. Em produção você precisa configurar esse fallback (seção 2.6). Remova `usePathUrlStrategy()` para ver a URL voltar ao formato com hash.

### 2.5 PWA

O Flutter gera `manifest.json` e um service worker (`flutter_service_worker.js`) que faz cache dos assets. Personalize o manifesto (`web/manifest.json`):

```json
{
  "name": "Acme Painel",
  "short_name": "Acme",
  "start_url": ".",
  "display": "standalone",
  "background_color": "#0B1220",
  "theme_color": "#2563EB",
  "icons": [
    { "src": "icons/Icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "icons/Icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

Boas práticas de PWA:

- Sirva sempre por HTTPS (exigência para instalação e service worker).
- Aviso de nova versão: o service worker baixa a nova versão em segundo plano; o usuário só a vê ao recarregar. Exiba um banner "Nova versão disponível, recarregar".
- Para funcionar offline de verdade, o app precisa de cache local de dados (veja o capítulo de offline-first), não só de assets.
- Cabeçalho `Cache-Control: no-cache` em `index.html`, `flutter_bootstrap.js` e `flutter_service_worker.js`; assets com hash podem ter cache longo.

### Mini-projeto: Aviso online e offline

Objetivo: um PWA que reage à perda de conexão, usando `package:web` (compatível com WebAssembly). É a base para um banner "sem conexão" ou "nova versão disponível".

```yaml
dependencies:
  web: ^1.0.0
```

```dart
import 'dart:js_interop';

import 'package:flutter/material.dart';
import 'package:web/web.dart' as web;

void main() => runApp(const MaterialApp(home: Estado()));

class Estado extends StatefulWidget {
  const Estado({super.key});

  @override
  State<Estado> createState() => _EstadoState();
}

class _EstadoState extends State<Estado> {
  bool _online = web.window.navigator.onLine;
  late final JSFunction _aoLigar;
  late final JSFunction _aoDesligar;

  @override
  void initState() {
    super.initState();
    _aoLigar = ((web.Event _) => setState(() => _online = true)).toJS;
    _aoDesligar = ((web.Event _) => setState(() => _online = false)).toJS;
    web.window.addEventListener('online', _aoLigar);
    web.window.addEventListener('offline', _aoDesligar);
  }

  @override
  void dispose() {
    web.window.removeEventListener('online', _aoLigar);
    web.window.removeEventListener('offline', _aoDesligar);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('PWA')),
        body: Column(
          children: [
            if (!_online)
              const MaterialBanner(
                content: Text('Sem conexão: exibindo dados em cache.'),
                actions: [SizedBox.shrink()],
              ),
            Expanded(
              child: Center(child: Text(_online ? 'Online' : 'Offline')),
            ),
          ],
        ),
      );
}
```

Como rodar:

```bash
flutter run -d chrome
```

O que observar: abra as DevTools do Chrome, aba Network, e alterne "Offline"; o banner aparece e some sem recarregar. Para testar a instalação do PWA, gere `flutter build web --release`, sirva `build/web` por HTTPS (ou `localhost`) e use o ícone de instalar na barra de endereços.

### 2.6 Deploy

Gere o build e publique o diretório `build/web` em qualquer host estático.

```bash
flutter build web --release --wasm --base-href / --pwa-strategy=offline-first
```

| Host | Como | Observações |
|---|---|---|
| Firebase Hosting | `firebase deploy --only hosting` | Configure `rewrites` para SPA |
| Netlify / Vercel | Pasta `build/web` | Regra de redirect `/*` para `/index.html` |
| GitHub Pages | Branch `gh-pages` | Use `--base-href /repo/` e hash strategy |
| Nginx / S3 + CloudFront | Upload estático | Header de COOP/COEP para skwasm |
| Docker | Imagem `nginx:alpine` | Bom para ambientes corporativos |

No Firebase Hosting use `rewrites` com `{ "source": "**", "destination": "/index.html" }` no `firebase.json` (fallback SPA) e `Cache-Control: no-cache` para `index.html` e o service worker.

Variáveis de ambiente por build com `--dart-define`:

```bash
flutter build web --release --dart-define=API_URL=https://api.acme.com
```

```dart
const apiUrl = String.fromEnvironment('API_URL', defaultValue: 'http://localhost:8080');
```

### 2.7 Interop com JavaScript

Use `dart:js_interop` (e `package:web` para as APIs do navegador). É o único caminho compatível com WebAssembly. Substitui `dart:js`, `dart:js_util` e `package:js`.

Chamando uma função JavaScript global:

```dart
import 'dart:js_interop';

@JS('console.log')
external void consoleLog(JSAny? valor);

@JS('Intl.NumberFormat')
extension type NumberFormat._(JSObject _) implements JSObject {
  external factory NumberFormat(String locale, JSObject opcoes);
  external String format(num valor);
}

void exemplo() {
  consoleLog('Olá do Dart'.toJS);
}
```

### 2.8 Detectando a plataforma com segurança

`dart:io` não existe na web; importar `Platform` quebra o build. Use `kIsWeb` e `defaultTargetPlatform`, ou imports condicionais.

```dart
import 'package:flutter/foundation.dart';

enum Alvo { web, windows, macos, linux, android, ios }

Alvo get alvoAtual {
  if (kIsWeb) return Alvo.web;
  return switch (defaultTargetPlatform) {
    TargetPlatform.windows => Alvo.windows,
    TargetPlatform.macOS => Alvo.macos,
    TargetPlatform.linux => Alvo.linux,
    TargetPlatform.android => Alvo.android,
    TargetPlatform.iOS => Alvo.ios,
    _ => Alvo.web,
  };
}

bool get ehDesktop =>
    !kIsWeb &&
    const {TargetPlatform.windows, TargetPlatform.macOS, TargetPlatform.linux}
        .contains(defaultTargetPlatform);
```

---

## 3. Responsividade e layout adaptativo

Responsivo significa esticar e reorganizar; adaptativo significa trocar a interface conforme o contexto (celular com bottom bar, desktop com sidebar e atalhos).

### 3.1 Breakpoints e LayoutBuilder

Centralize os breakpoints em um único lugar. Prefira medir o espaço disponível (`LayoutBuilder`) em vez do tamanho da tela (`MediaQuery`) quando o widget pode ser embutido em painéis.

```dart
import 'package:flutter/material.dart';

enum TamanhoTela { compacto, medio, expandido, grande }

class Breakpoints {
  static const double medio = 600;
  static const double expandido = 840;
  static const double grande = 1200;

  static TamanhoTela de(double largura) {
    if (largura < medio) return TamanhoTela.compacto;
    if (largura < expandido) return TamanhoTela.medio;
    if (largura < grande) return TamanhoTela.expandido;
    return TamanhoTela.grande;
  }
}

class Responsivo extends StatelessWidget {
  const Responsivo({
    super.key,
    required this.compacto,
    this.medio,
    this.expandido,
  });

  final WidgetBuilder compacto;
  final WidgetBuilder? medio;
  final WidgetBuilder? expandido;

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final tamanho = Breakpoints.de(constraints.maxWidth);
        return switch (tamanho) {
          TamanhoTela.compacto => compacto(context),
          TamanhoTela.medio => (medio ?? compacto)(context),
          _ => (expandido ?? medio ?? compacto)(context),
        };
      },
    );
  }
}
```

| Ferramenta | Mede | Use quando |
|---|---|---|
| `MediaQuery.sizeOf(context)` | Janela inteira | Decisão global (tipo de navegação) |
| `LayoutBuilder` | Espaço do pai | Widget reutilizável em painéis |
| `SliverGridDelegateWithMaxCrossAxisExtent` | Largura do grid | Grades de cards |
| `Wrap` | Espaço da linha | Chips, filtros, botões |
| `Flexible` / `Expanded` | Espaço restante | Colunas proporcionais |

### 3.2 Navegação adaptativa

Bottom bar em telas compactas, rail em médias, drawer fixo em grandes.

```dart
Widget navegacao(BuildContext c, int i, ValueChanged<int> onSel) =>
    MediaQuery.sizeOf(c).width < Breakpoints.medio
        ? NavigationBar(selectedIndex: i, onDestinationSelected: onSel, destinations: destinos)
        : NavigationRail(selectedIndex: i, onDestinationSelected: onSel, destinations: destinosRail,
            extended: MediaQuery.sizeOf(c).width >= Breakpoints.grande);
```

O pacote `flutter_adaptive_scaffold` (confira no pub.dev se ainda é mantido) encapsula esse padrão, mas a implementação manual acima evita dependência e dá controle total.

### Mini-projeto: Shell adaptativo

Objetivo: alternar entre bottom bar (compacto), rail (médio) e rail estendido (largo) conforme a largura da janela, sem trocar de tela nem perder a seleção.

```dart
import 'package:flutter/material.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorSchemeSeed: Colors.teal, useMaterial3: true),
      home: const Shell(),
    ));

const _destinos = [
  (Icons.dashboard_outlined, 'Painel'),
  (Icons.people_outline, 'Clientes'),
  (Icons.settings_outlined, 'Ajustes'),
];

class Shell extends StatefulWidget {
  const Shell({super.key});

  @override
  State<Shell> createState() => _ShellState();
}

class _ShellState extends State<Shell> {
  int _i = 0;

  @override
  Widget build(BuildContext context) {
    final corpo = Center(
      child: Text(_destinos[_i].$2, style: Theme.of(context).textTheme.headlineMedium),
    );
    return LayoutBuilder(builder: (context, box) {
      final w = box.maxWidth;
      if (w < 600) {
        return Scaffold(
          body: corpo,
          bottomNavigationBar: NavigationBar(
            selectedIndex: _i,
            onDestinationSelected: (i) => setState(() => _i = i),
            destinations: [
              for (final d in _destinos)
                NavigationDestination(icon: Icon(d.$1), label: d.$2),
            ],
          ),
        );
      }
      final estendido = w >= 1200;
      return Scaffold(
        body: Row(children: [
          NavigationRail(
            selectedIndex: _i,
            onDestinationSelected: (i) => setState(() => _i = i),
            extended: estendido,
            labelType: estendido ? NavigationRailLabelType.none : NavigationRailLabelType.all,
            destinations: [
              for (final d in _destinos)
                NavigationRailDestination(icon: Icon(d.$1), label: Text(d.$2)),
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

Como rodar:

```bash
flutter run -d chrome
flutter run -d windows
```

O que observar: arraste a borda da janela (ou redimensione o navegador) atravessando 600 e 1200 px; a navegação muda de forma e o índice selecionado permanece, porque o estado fica fora da árvore que troca.

### 3.3 Entrada: mouse, teclado e toque

Em desktop e web trate hover (`MouseRegion` com `SystemMouseCursors.click`), foco (`FocusTraversalGroup`), `Scrollbar` visível, `Tooltip` em ícones e arraste de listas com mouse (sobrescreva `dragDevices` de um `MaterialScrollBehavior` incluindo `PointerDeviceKind.mouse`).

## 4. Flutter Desktop

### 4.1 Janela com window_manager

O pacote `window_manager` controla tamanho, posição, título, barra de título e eventos da janela. Confira a versão atual no pub.dev.

```yaml
dependencies:
  window_manager: ^0.4.0
```

```dart
import 'package:flutter/material.dart';
import 'package:window_manager/window_manager.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await windowManager.ensureInitialized();

  const opcoes = WindowOptions(
    size: Size(1280, 800),
    minimumSize: Size(900, 600),
    center: true,
    title: 'Acme Desktop',
    titleBarStyle: TitleBarStyle.hidden, // barra customizada
    backgroundColor: Colors.transparent,
  );

  await windowManager.waitUntilReadyToShow(opcoes, () async {
    await windowManager.show();
    await windowManager.focus();
  });

  runApp(const MeuApp());
}
```

### Mini-projeto: Janela customizada

Objetivo: janela desktop sem a barra do sistema, com área de arraste e botões de minimizar, maximizar e fechar próprios.

```yaml
dependencies:
  window_manager: ^0.4.0
```

```dart
import 'package:flutter/material.dart';
import 'package:window_manager/window_manager.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await windowManager.ensureInitialized();
  const opcoes = WindowOptions(
    size: Size(900, 600),
    minimumSize: Size(500, 400),
    center: true,
    titleBarStyle: TitleBarStyle.hidden,
  );
  await windowManager.waitUntilReadyToShow(opcoes, () async {
    await windowManager.show();
    await windowManager.focus();
  });
  runApp(const MaterialApp(home: Janela()));
}

class Janela extends StatelessWidget {
  const Janela({super.key});

  @override
  Widget build(BuildContext context) {
    final cor = Theme.of(context).colorScheme.surfaceContainerHighest;
    return Scaffold(
      body: Column(children: [
        Container(
          height: 40,
          color: cor,
          child: Row(children: [
            const Expanded(
              child: DragToMoveArea(
                child: Padding(
                  padding: EdgeInsets.only(left: 12),
                  child: Align(alignment: Alignment.centerLeft, child: Text('Minha janela')),
                ),
              ),
            ),
            IconButton(icon: const Icon(Icons.remove), onPressed: windowManager.minimize),
            IconButton(
              icon: const Icon(Icons.crop_square),
              onPressed: () async => await windowManager.isMaximized()
                  ? windowManager.unmaximize()
                  : windowManager.maximize(),
            ),
            IconButton(icon: const Icon(Icons.close), onPressed: windowManager.close),
          ]),
        ),
        const Expanded(child: Center(child: Text('Conteúdo'))),
      ]),
    );
  }
}
```

Como rodar:

```bash
flutter run -d windows
```

O que observar: arraste pela barra para mover a janela, use os três botões e tente reduzir abaixo de 500x400 para ver o `minimumSize`. Sem `titleBarStyle: hidden` você teria duas barras.

### 4.2 File system e file_picker

No desktop `dart:io` funciona completo. Use `path_provider` para diretórios padrão e `file_picker` para diálogos nativos.

```yaml
dependencies:
  file_picker: ^8.0.0
  path_provider: ^2.1.0
  path: ^1.9.0
```

```dart
final r = await FilePicker.platform.pickFiles(type: FileType.custom, allowedExtensions: ['txt', 'md']);
final destino = await FilePicker.platform.saveFile(fileName: 'novo.txt');
final dir = await getApplicationSupportDirectory(); // dados do app
```

No macOS, habilite as permissões no sandbox em `macos/Runner/DebugProfile.entitlements` e `Release.entitlements`:

```xml
<key>com.apple.security.app-sandbox</key>
<true/>
<key>com.apple.security.files.user-selected.read-write</key>
<true/>
<key>com.apple.security.network.client</key>
<true/>
```

### Mini-projeto: Soltar arquivos

Objetivo: receber arquivos arrastados do explorador do sistema (drag and drop) com feedback visual. Funciona em desktop e na web.

```yaml
dependencies:
  desktop_drop: ^0.4.4
```

```dart
import 'package:desktop_drop/desktop_drop.dart';
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Soltar()));

class Soltar extends StatefulWidget {
  const Soltar({super.key});

  @override
  State<Soltar> createState() => _SoltarState();
}

class _SoltarState extends State<Soltar> {
  final _arquivos = <(String, int)>[];
  bool _sobre = false;

  Future<void> _receber(DropDoneDetails d) async {
    final novos = <(String, int)>[];
    for (final f in d.files) {
      novos.add((f.name, await f.length()));
    }
    setState(() {
      _sobre = false;
      _arquivos.addAll(novos);
    });
  }

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    return Scaffold(
      appBar: AppBar(title: const Text('Soltar arquivos')),
      body: DropTarget(
        onDragEntered: (_) => setState(() => _sobre = true),
        onDragExited: (_) => setState(() => _sobre = false),
        onDragDone: _receber,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 150),
          margin: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: _sobre ? cs.primaryContainer : null,
            border: Border.all(color: _sobre ? cs.primary : cs.outlineVariant, width: 2),
            borderRadius: BorderRadius.circular(16),
          ),
          child: _arquivos.isEmpty
              ? const Center(child: Text('Arraste arquivos para cá'))
              : ListView(children: [
                  for (final (nome, bytes) in _arquivos)
                    ListTile(
                      leading: const Icon(Icons.insert_drive_file_outlined),
                      title: Text(nome),
                      subtitle: Text('${(bytes / 1024).toStringAsFixed(1)} KB'),
                    ),
                ]),
        ),
      ),
    );
  }
}
```

Como rodar:

```bash
flutter run -d windows
flutter run -d chrome
```

O que observar: ao entrar com um arquivo sobre a janela a borda e o fundo mudam (`onDragEntered`), ao sair voltam (`onDragExited`); ao soltar, a lista mostra nome e tamanho. Na web o navegador entrega os bytes, mas não o caminho completo (`f.path` não é um caminho de disco).

### 4.3 Atalhos de teclado

Use `Shortcuts` + `Actions` (desacopla tecla de comando) ou `CallbackShortcuts` para casos simples.

```dart
class SalvarIntent extends Intent { const SalvarIntent(); }

Shortcuts(
  shortcuts: {
    SingleActivator(LogicalKeyboardKey.keyS, control: !_ehMac, meta: _ehMac): const SalvarIntent(),
  },
  child: Actions(
    actions: {SalvarIntent: CallbackAction<SalvarIntent>(onInvoke: (_) => onSalvar())},
    child: Focus(autofocus: true, child: child),
  ),
)
```

Tecla global dentro da janela, sem Intent (rápido para protótipo):

```dart
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

Widget comEsc(Widget child, VoidCallback aoFechar) => CallbackShortcuts(
      bindings: {const SingleActivator(LogicalKeyboardKey.escape): aoFechar},
      child: Focus(autofocus: true, child: child),
    );
```

Para atalhos globais do sistema (mesmo com o app em segundo plano) use `hotkey_manager` (confira no pub.dev).

Importante: um `TextField` focado consome teclas de texto. Atalhos com Ctrl/Cmd continuam funcionando; atalhos de letra simples não.

### Mini-projeto: Atalhos com Intents

Objetivo: contador controlado só pelo teclado, com Ctrl (Windows/Linux) ou Cmd (macOS), separando a tecla (`Shortcuts`) do comando (`Actions`).

```dart
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

class Incrementar extends Intent {
  const Incrementar(this.passo);
  final int passo;
}

class Zerar extends Intent {
  const Zerar();
}

void main() => runApp(const MaterialApp(home: Contador()));

class Contador extends StatefulWidget {
  const Contador({super.key});

  @override
  State<Contador> createState() => _ContadorState();
}

class _ContadorState extends State<Contador> {
  int _valor = 0;
  final bool _mac = defaultTargetPlatform == TargetPlatform.macOS;

  SingleActivator _tecla(LogicalKeyboardKey k) =>
      SingleActivator(k, control: !_mac, meta: _mac);

  @override
  Widget build(BuildContext context) {
    return Shortcuts(
      shortcuts: {
        _tecla(LogicalKeyboardKey.arrowUp): const Incrementar(1),
        _tecla(LogicalKeyboardKey.arrowDown): const Incrementar(-1),
        _tecla(LogicalKeyboardKey.digit0): const Zerar(),
      },
      child: Actions(
        actions: {
          Incrementar: CallbackAction<Incrementar>(
            onInvoke: (i) => setState(() => _valor += i.passo),
          ),
          Zerar: CallbackAction<Zerar>(onInvoke: (_) => setState(() => _valor = 0)),
        },
        child: Focus(
          autofocus: true,
          child: Scaffold(
            appBar: AppBar(title: const Text('Atalhos')),
            body: Center(
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                Text('$_valor', style: Theme.of(context).textTheme.displayLarge),
                Text('${_mac ? 'Cmd' : 'Ctrl'} + Seta cima/baixo, ${_mac ? 'Cmd' : 'Ctrl'} + 0'),
              ]),
            ),
          ),
        ),
      ),
    );
  }
}
```

Como rodar:

```bash
flutter run -d chrome
flutter run -d windows
```

O que observar: clique na janela e use os atalhos. Note que o mesmo `Incrementar` poderia ser disparado por um botão ou item de menu (`Actions.invoke`), e que remover o `Focus(autofocus: true)` faz os atalhos pararem de responder (erro comum desta página). No navegador, Ctrl+0 pode ser capturado pelo zoom do Chrome.

### 4.4 Menus nativos e de aplicação

Para menus dentro da janela use `MenuBar` (Material 3), que funciona em todas as plataformas:

```dart
MenuBar(children: [
  SubmenuButton(menuChildren: [
    MenuItemButton(
      shortcut: const SingleActivator(LogicalKeyboardKey.keyO, control: true),
      onPressed: onAbrir,
      child: const Text('Abrir...'),
    ),
  ], child: const Text('Arquivo')),
])
```

### Mini-projeto: Barra de menus

Objetivo: `MenuBar` Material com atalhos exibidos nos itens, uma opção marcável (tema escuro) e registro da última ação.

```dart
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

void main() => runApp(const App());

class App extends StatefulWidget {
  const App({super.key});

  @override
  State<App> createState() => _AppState();
}

class _AppState extends State<App> {
  bool _escuro = false;
  String _ultima = 'Nenhuma ação';

  void _acao(String nome) => setState(() => _ultima = nome);

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      themeMode: _escuro ? ThemeMode.dark : ThemeMode.light,
      theme: ThemeData(colorSchemeSeed: Colors.indigo),
      darkTheme: ThemeData(colorSchemeSeed: Colors.indigo, brightness: Brightness.dark),
      home: Scaffold(
        body: Column(children: [
          MenuBar(children: [
            SubmenuButton(
              menuChildren: [
                MenuItemButton(
                  shortcut: const SingleActivator(LogicalKeyboardKey.keyN, control: true),
                  onPressed: () => _acao('Novo'),
                  child: const Text('Novo'),
                ),
                MenuItemButton(
                  shortcut: const SingleActivator(LogicalKeyboardKey.keyO, control: true),
                  onPressed: () => _acao('Abrir'),
                  child: const Text('Abrir...'),
                ),
              ],
              child: const Text('Arquivo'),
            ),
            SubmenuButton(
              menuChildren: [
                CheckboxMenuButton(
                  value: _escuro,
                  onChanged: (v) => setState(() => _escuro = v ?? false),
                  child: const Text('Tema escuro'),
                ),
              ],
              child: const Text('Exibir'),
            ),
          ]),
          Expanded(child: Center(child: Text('Última ação: $_ultima'))),
        ]),
      ),
    );
  }
}
```

Como rodar:

```bash
flutter run -d windows
flutter run -d chrome
```

O que observar: Ctrl+N e Ctrl+O disparam os itens mesmo com o menu fechado, e o rótulo do atalho aparece à direita no menu aberto. A mesma árvore roda na web e no desktop; para menu nativo do macOS use `PlatformMenuBar`.

### 4.5 System tray

`tray_manager` coloca um ícone na bandeja (Windows/Linux) ou barra de menus (macOS). Combine com `window_manager` para minimizar para a bandeja. Confira a versão atual no pub.dev.

```dart
class _TrayState extends State<TrayHost> with TrayListener, WindowListener {
  @override
  void initState() {
    super.initState();
    trayManager.addListener(this);
    windowManager.addListener(this);
    trayManager.setIcon(Platform.isWindows ? 'assets/tray.ico' : 'assets/tray.png');
    trayManager.setContextMenu(Menu(items: [
      MenuItem(key: 'mostrar', label: 'Abrir'),
      MenuItem(key: 'sair', label: 'Encerrar'),
    ]));
    windowManager.setPreventClose(true);
  }

  @override
  void onTrayIconRightMouseDown() => trayManager.popUpContextMenu();
  @override
  void onTrayMenuItemClick(MenuItem i) =>
      i.key == 'sair' ? windowManager.destroy() : windowManager.show();
  @override
  void onWindowClose() => windowManager.hide(); // fechar = esconder na bandeja
}
```

No Linux, o tray depende de `libayatana-appindicator3-dev`; em algumas distribuições o ícone não aparece sem extensão do GNOME.

### Mini-projeto: Bandeja do sistema

Objetivo: app que "fecha" para a bandeja em vez de encerrar, com menu de contexto para reabrir ou sair.

```yaml
dependencies:
  window_manager: ^0.4.0
  tray_manager: ^0.2.0

flutter:
  assets:
    - assets/tray.ico   # Windows; use um .png no Linux/macOS
```

```dart
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:tray_manager/tray_manager.dart';
import 'package:window_manager/window_manager.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await windowManager.ensureInitialized();
  await windowManager.setPreventClose(true);
  runApp(const MaterialApp(home: Bandeja()));
}

class Bandeja extends StatefulWidget {
  const Bandeja({super.key});

  @override
  State<Bandeja> createState() => _BandejaState();
}

class _BandejaState extends State<Bandeja> with TrayListener, WindowListener {
  @override
  void initState() {
    super.initState();
    trayManager.addListener(this);
    windowManager.addListener(this);
    _configurar();
  }

  Future<void> _configurar() async {
    await trayManager.setIcon(Platform.isWindows ? 'assets/tray.ico' : 'assets/tray.png');
    await trayManager.setToolTip('Meu app');
    await trayManager.setContextMenu(Menu(items: [
      MenuItem(key: 'mostrar', label: 'Abrir'),
      MenuItem.separator(),
      MenuItem(key: 'sair', label: 'Encerrar'),
    ]));
  }

  @override
  void dispose() {
    trayManager.removeListener(this);
    windowManager.removeListener(this);
    super.dispose();
  }

  @override
  void onTrayIconMouseDown() => windowManager.show();

  @override
  void onTrayIconRightMouseDown() => trayManager.popUpContextMenu();

  @override
  void onTrayMenuItemClick(MenuItem item) =>
      item.key == 'sair' ? windowManager.destroy() : windowManager.show();

  @override
  void onWindowClose() => windowManager.hide();

  @override
  Widget build(BuildContext context) => const Scaffold(
        body: Center(child: Text('Feche a janela: o app continua na bandeja')),
      );
}
```

Como rodar:

```bash
flutter run -d windows
```

O que observar: ao clicar no X a janela some, mas o processo continua e o ícone permanece na bandeja; clique no ícone para reabrir e use "Encerrar" para sair de fato. Se o ícone não carregar, confira o caminho do asset (um `.ico` válido no Windows).

### 4.6 Multi-window

O Flutter ainda não oferece multi-window estável no framework principal (há trabalho em andamento no engine; verifique as notas de versão). Hoje a abordagem prática é o pacote `desktop_multi_window` (confira no pub.dev e a compatibilidade com sua versão do Flutter): cada janela roda uma instância separada do engine, sem memória compartilhada.

```dart
Future<void> main(List<String> args) async {
  WidgetsFlutterBinding.ensureInitialized();
  if (args.firstOrNull == 'multi_window') {
    runApp(JanelaSecundaria(windowId: int.parse(args[1]))); // args[2] = JSON
  } else {
    runApp(const JanelaPrincipal());
  }
}

Future<void> abrirPreview() async {
  final janela = await DesktopMultiWindow.createWindow(jsonEncode({'documento': 'a.pdf'}));
  await janela
    ..setFrame(const Offset(100, 100) & const Size(800, 600))
    ..show();
}
```

Alternativa sem multi-window: abrir um segundo processo do mesmo executável com `Process.start(Platform.resolvedExecutable, [...])` e trocar dados por arquivo, socket local ou banco.

| Abordagem | Estado compartilhado | Complexidade | Quando usar |
|---|---|---|---|
| `desktop_multi_window` | Não (mensagens) | Média | Janelas de ferramentas, preview |
| Segundo processo | Não (IPC) | Alta | Isolamento forte |
| Painéis dentro da janela | Sim | Baixa | Sempre que possível |

### 4.7 Integrações nativas

| Necessidade | Opção |
|---|---|
| Notificações do sistema | `local_notifier` |
| Iniciar com o sistema | `launch_at_startup` |
| Instância única | `window_manager` + socket/mutex, ou `flutter_single_instance` |
| Deep link / protocolo customizado | `app_links` |
| Código nativo C/C++/Swift | FFI ou platform channels (capítulo 29) |
| Atualização automática | `auto_updater` (Sparkle no macOS, WinSparkle no Windows) |
| Armazenamento seguro | `flutter_secure_storage` |
| Impressão | `printing` |
| Informações do sistema | `device_info_plus`, `package_info_plus` |

### 4.8 Empacotamento e distribuição

```bash
flutter build windows --release   # build/windows/x64/runner/Release
flutter build macos --release     # build/macos/Build/Products/Release/app.app
flutter build linux --release     # build/linux/x64/release/bundle
```

| Plataforma | Formato | Ferramenta | Observações |
|---|---|---|---|
| Windows | MSIX | pacote `msix` | Microsoft Store ou sideload com certificado |
| Windows | Instalador `.exe` | Inno Setup, NSIS | Mais comum fora da Store |
| macOS | DMG | `create-dmg`, `hdiutil` | Exige assinatura e notarização |
| macOS | App Store | Xcode / `flutter build macos` | Sandbox obrigatório |
| Linux | AppImage | `appimagetool` | Portátil, roda em qualquer distro |
| Linux | Snap / Flatpak / deb | `snapcraft`, `flatpak-builder`, `dpkg-deb` | Lojas e repositórios |

MSIX com o pacote `msix` (confira a versão atual no pub.dev):

```yaml
dev_dependencies:
  msix: ^3.16.0

msix_config:
  display_name: Acme Desktop
  publisher_display_name: Acme Ltda
  identity_name: com.acme.desktop
  publisher: CN=Acme Ltda, O=Acme Ltda, C=BR
  msix_version: 1.0.0.0
  capabilities: internetClient
  certificate_path: certs/acme.pfx
```

```bash
dart run msix:create
```

No macOS, assine com `codesign --options runtime`, gere o DMG com `create-dmg` e notarize com `xcrun notarytool submit ... --wait` seguido de `xcrun stapler staple`. No Linux, monte um AppDir (binário, `.desktop`, ícone, `AppRun`) e gere com `appimagetool`.

Automatize os três em CI com runners nativos (`windows-latest`, `macos-latest`, `ubuntu-latest`): não há cross-compile entre sistemas.

---

## 5. Arquitetura adaptativa: um código, várias plataformas

Separe em camadas para que apenas a casca (shell) e os adaptadores conheçam a plataforma.

```text
lib/
  core/
    platform/
      capacidades.dart        # interface de capacidades
      capacidades_web.dart
      capacidades_desktop.dart
      capacidades_mobile.dart
    responsivo/breakpoints.dart
  features/
    clientes/
      domain/                 # entidades e casos de uso (puro Dart)
      data/                   # repositórios, APIs
      presentation/
        clientes_page.dart            # decide o layout
        clientes_lista_mobile.dart
        clientes_tabela_desktop.dart
  shell/
    casca_compacta.dart       # bottom nav
    casca_larga.dart          # rail/sidebar + menu + atalhos
```

Princípios:

1. Domínio e dados são 100% independentes de plataforma e de UI.
2. Capacidades (abrir arquivo, notificar, salvar) ficam atrás de interfaces; cada plataforma injeta sua implementação.
3. A UI decide a apresentação pelo espaço disponível e pelo dispositivo de entrada, não pelo sistema operacional.
4. Recursos exclusivos de desktop (menus, atalhos, multi-window) são camadas opcionais ativadas por capacidade.

### Mini-projeto: Capacidades por plataforma

Objetivo: mostrar o princípio 2 e 4: a UI depende de uma interface de capacidades e só exibe a barra de menus quando a plataforma a suporta; a escolha da implementação acontece em um único ponto.

```dart
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

abstract interface class Capacidades {
  String get nome;
  bool get temMenus;
  bool get temToque;
  String get salvarEm;
}

class CapacidadesWeb implements Capacidades {
  const CapacidadesWeb();
  @override
  String get nome => 'Web';
  @override
  bool get temMenus => true;
  @override
  bool get temToque => false;
  @override
  String get salvarEm => 'Download pelo navegador';
}

class CapacidadesDesktop implements Capacidades {
  const CapacidadesDesktop();
  @override
  String get nome => 'Desktop';
  @override
  bool get temMenus => true;
  @override
  bool get temToque => false;
  @override
  String get salvarEm => 'Arquivo local (file_picker)';
}

class CapacidadesMobile implements Capacidades {
  const CapacidadesMobile();
  @override
  String get nome => 'Mobile';
  @override
  bool get temMenus => false;
  @override
  bool get temToque => true;
  @override
  String get salvarEm => 'Diretório do app / compartilhar';
}

// Único ponto que conhece a plataforma.
Capacidades escolherCapacidades() {
  if (kIsWeb) return const CapacidadesWeb();
  return switch (defaultTargetPlatform) {
    TargetPlatform.windows ||
    TargetPlatform.macOS ||
    TargetPlatform.linux =>
      const CapacidadesDesktop(),
    _ => const CapacidadesMobile(),
  };
}

void main() => runApp(MaterialApp(home: Tela(cap: escolherCapacidades())));

class Tela extends StatelessWidget {
  const Tela({super.key, required this.cap});
  final Capacidades cap;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: cap.temMenus
            ? null
            : AppBar(title: const Text('Capacidades')),
        body: Column(children: [
          if (cap.temMenus)
            MenuBar(children: [
              SubmenuButton(
                menuChildren: [MenuItemButton(onPressed: () {}, child: const Text('Salvar'))],
                child: const Text('Arquivo'),
              ),
            ]),
          ListTile(title: const Text('Plataforma'), trailing: Text(cap.nome)),
          ListTile(title: const Text('Toque'), trailing: Text('${cap.temToque}')),
          ListTile(title: const Text('Salvar em'), trailing: Text(cap.salvarEm)),
        ]),
      );
}
```

Como rodar:

```bash
flutter run -d chrome
flutter run -d windows
flutter run -d <emulador-android>
```

O que observar: a tela não importa `dart:io` nem consulta o sistema; apenas lê `cap`. Nos testes basta passar uma implementação falsa de `Capacidades`. Em um app real, cada implementação vive em seu arquivo (`capacidades_web.dart` etc.) com import condicional.

---

## 6. Projetos práticos

### 6.1 Dashboard SaaS

Objetivo: painel com KPIs, gráfico e tabela, responsivo, com tema claro/escuro e URL por seção (deep link).

Estrutura:

- Rotas com `go_router` e `usePathUrlStrategy()`.
- `StatefulShellRoute` para manter o estado de cada aba.
- Casca adaptativa (seção 3.2).
- Gráficos com `fl_chart` (confira no pub.dev).

```dart
final router = GoRouter(initialLocation: '/visao-geral', routes: [
  StatefulShellRoute.indexedStack(
    builder: (c, s, shell) => CascaDashboard(shell: shell), // rail ou bottom bar
    branches: [
      StatefulShellBranch(routes: [GoRoute(path: '/visao-geral', builder: (_, __) => const VisaoGeral())]),
      StatefulShellBranch(routes: [GoRoute(path: '/clientes', builder: (_, __) => const ClientesPage())]),
    ],
  ),
]);
```

Pontos de atenção: paginação no servidor para tabelas grandes, cache de requisições, `RepaintBoundary` em gráficos, e `--wasm` para fluidez.

### 6.2 ERP web

Objetivo: telas densas de cadastro e listagem, formulários longos, teclado como cidadão de primeira classe, permissões por perfil.

Requisitos típicos e solução:

| Requisito | Solução |
|---|---|
| Tabelas grandes com ordenação/filtro | `PaginatedDataTable` ou `two_dimensional_scrollables` (`TableView`) com paginação no servidor |
| Navegação por teclado entre campos | `FocusTraversalGroup`, `textInputAction: next` |
| Atalhos (F2 editar, Ctrl+S salvar) | `Shortcuts`/`Actions` (seção 4.3) |
| Autorização por perfil | Guard de rota no `go_router` (`redirect`) |
| Exportar planilha/PDF | Download via Blob (web), `pdf`/`excel` |
| Sessão e token | Cookie `HttpOnly` pelo backend; evite guardar JWT em localStorage |
| Multi-aba do navegador | Cada aba é uma instância; sincronize por `BroadcastChannel` via interop |

Guarda de rota por permissão:

```dart
import 'package:go_router/go_router.dart';

class Sessao {
  Sessao({required this.logado, required this.permissoes});
  final bool logado;
  final Set<String> permissoes;
}

GoRouter criarRouter(Sessao Function() sessao) => GoRouter(
      redirect: (context, state) {
        final s = sessao();
        if (!s.logado && state.matchedLocation != '/login') return '/login';
        if (state.matchedLocation.startsWith('/financeiro') &&
            !s.permissoes.contains('financeiro:ler')) {
          return '/sem-acesso';
        }
        return null;
      },
      routes: [
        GoRoute(path: '/login', builder: (_, __) => const Text('Login')),
        GoRoute(path: '/sem-acesso', builder: (_, __) => const Text('Sem acesso')),
        GoRoute(path: '/financeiro', builder: (_, __) => const Text('Financeiro')),
      ],
    );
```

### 6.3 Editor de código

Objetivo: editor desktop com abrir/salvar, abas, destaque de sintaxe, atalhos e menu.

Dependências sugeridas (confira no pub.dev): `re_editor` ou `flutter_code_editor` + `highlight`, `file_picker`, `window_manager`.

Modelo de documento e controlador de abas, independente de UI:

```dart
import 'dart:io';

import 'package:flutter/foundation.dart';

class Documento extends ChangeNotifier {
  Documento({this.caminho, String texto = ''}) : _texto = texto, _salvo = texto;

  File? caminho;
  String _texto;
  String _salvo;

  String get texto => _texto;
  bool get modificado => _texto != _salvo;
  String get titulo =>
      caminho == null ? 'Sem título' : caminho!.uri.pathSegments.last;

  set texto(String v) {
    _texto = v;
    notifyListeners();
  }

  Future<void> salvar() async {
    await caminho!.writeAsString(_texto);
    _salvo = _texto;
    notifyListeners();
  }
}

class Abas extends ChangeNotifier {
  final List<Documento> documentos = [Documento()];
  int atual = 0;

  Documento get ativo => documentos[atual];

  void abrir(Documento d) {
    documentos.add(d);
    atual = documentos.length - 1;
    notifyListeners();
  }

  void fechar(int i) {
    documentos.removeAt(i);
    if (documentos.isEmpty) documentos.add(Documento());
    atual = atual.clamp(0, documentos.length - 1);
    notifyListeners();
  }

  void selecionar(int i) {
    atual = i;
    notifyListeners();
  }
}
```

Evoluções: destaque de sintaxe com `highlight`, numeração de linhas, busca/substituição, árvore de arquivos com `Directory.list`, LSP via `Process.start` e `stdin/stdout`, múltiplas janelas para painéis.

---

## 7. App adaptativo completo: navegação, atalhos e drag-and-drop

Objetivo: reunir os conceitos do capítulo em um app multi-arquivo que roda na web, no desktop e no celular: navegação bottom bar/rail/rail estendido, atalhos Ctrl/Cmd, grade de notas responsiva, soltar arquivos e arraste de listas com mouse.

Estrutura:

```text
adaptativo/
  pubspec.yaml
  lib/
    main.dart
    core/breakpoints.dart
    shell/casca.dart
    features/
      notas/notas_page.dart
      arquivos/arquivos_page.dart
```

`pubspec.yaml` (trecho):

```yaml
dependencies:
  flutter:
    sdk: flutter
  desktop_drop: ^0.4.4
```

`lib/core/breakpoints.dart`:

```dart
import 'package:flutter/foundation.dart';

enum Largura { compacta, media, ampla }

Largura larguraDe(double w) =>
    w < 600 ? Largura.compacta : (w < 1100 ? Largura.media : Largura.ampla);

bool get ehMac => defaultTargetPlatform == TargetPlatform.macOS;
```

`lib/shell/casca.dart`:

```dart
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../core/breakpoints.dart';

class Destino {
  const Destino(this.icone, this.rotulo, this.pagina);
  final IconData icone;
  final String rotulo;
  final Widget pagina;
}

class IrPara extends Intent {
  const IrPara(this.indice);
  final int indice;
}

class NovaNota extends Intent {
  const NovaNota();
}

class Casca extends StatefulWidget {
  const Casca({super.key, required this.destinos, required this.aoCriarNota});
  final List<Destino> destinos;
  final VoidCallback aoCriarNota;

  @override
  State<Casca> createState() => _CascaState();
}

class _CascaState extends State<Casca> {
  int _i = 0;

  void _ir(int i) => setState(() => _i = i);

  SingleActivator _tecla(LogicalKeyboardKey k) =>
      SingleActivator(k, control: !ehMac, meta: ehMac);

  @override
  Widget build(BuildContext context) {
    final d = widget.destinos;
    return Shortcuts(
      shortcuts: {
        _tecla(LogicalKeyboardKey.digit1): const IrPara(0),
        _tecla(LogicalKeyboardKey.digit2): const IrPara(1),
        _tecla(LogicalKeyboardKey.digit3): const IrPara(2),
        _tecla(LogicalKeyboardKey.keyN): const NovaNota(),
      },
      child: Actions(
        actions: {
          IrPara: CallbackAction<IrPara>(onInvoke: (a) {
            if (a.indice < d.length) _ir(a.indice);
            return null;
          }),
          NovaNota: CallbackAction<NovaNota>(onInvoke: (_) {
            widget.aoCriarNota();
            _ir(0);
            return null;
          }),
        },
        child: Focus(
          autofocus: true,
          child: LayoutBuilder(builder: (context, box) {
            final largura = larguraDe(box.maxWidth);
            final corpo = d[_i].pagina;
            if (largura == Largura.compacta) {
              return Scaffold(
                body: SafeArea(child: corpo),
                bottomNavigationBar: NavigationBar(
                  selectedIndex: _i,
                  onDestinationSelected: _ir,
                  destinations: [
                    for (final x in d)
                      NavigationDestination(icon: Icon(x.icone), label: x.rotulo),
                  ],
                ),
              );
            }
            final ampla = largura == Largura.ampla;
            return Scaffold(
              body: Row(children: [
                NavigationRail(
                  selectedIndex: _i,
                  onDestinationSelected: _ir,
                  extended: ampla,
                  labelType: ampla
                      ? NavigationRailLabelType.none
                      : NavigationRailLabelType.all,
                  destinations: [
                    for (final x in d)
                      NavigationRailDestination(icon: Icon(x.icone), label: Text(x.rotulo)),
                  ],
                ),
                const VerticalDivider(width: 1),
                Expanded(child: corpo),
              ]),
            );
          }),
        ),
      ),
    );
  }
}
```

`lib/features/notas/notas_page.dart`:

```dart
import 'package:flutter/material.dart';

class NotasStore extends ChangeNotifier {
  final itens = <String>['Primeira nota'];

  void adicionar() {
    itens.insert(0, 'Nota ${itens.length + 1}');
    notifyListeners();
  }
}

class NotasPage extends StatelessWidget {
  const NotasPage({super.key, required this.store});
  final NotasStore store;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: store,
      builder: (context, _) => LayoutBuilder(builder: (context, box) {
        final colunas = (box.maxWidth / 280).floor().clamp(1, 4).toInt();
        return Padding(
          padding: const EdgeInsets.all(16),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(children: [
              Text('Notas', style: Theme.of(context).textTheme.headlineSmall),
              const Spacer(),
              FilledButton.icon(
                onPressed: store.adicionar,
                icon: const Icon(Icons.add),
                label: const Text('Nova (Ctrl+N)'),
              ),
            ]),
            const SizedBox(height: 12),
            Expanded(
              child: GridView.builder(
                gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: colunas,
                  mainAxisExtent: 80,
                  crossAxisSpacing: 12,
                  mainAxisSpacing: 12,
                ),
                itemCount: store.itens.length,
                itemBuilder: (_, i) => Card(
                  child: ListTile(
                    leading: const Icon(Icons.sticky_note_2_outlined),
                    title: Text(store.itens[i]),
                  ),
                ),
              ),
            ),
          ]),
        );
      }),
    );
  }
}
```

`lib/features/arquivos/arquivos_page.dart`:

```dart
import 'package:desktop_drop/desktop_drop.dart';
import 'package:flutter/material.dart';

class ArquivosPage extends StatefulWidget {
  const ArquivosPage({super.key});

  @override
  State<ArquivosPage> createState() => _ArquivosPageState();
}

class _ArquivosPageState extends State<ArquivosPage> {
  final _nomes = <String>[];
  bool _sobre = false;

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    return DropTarget(
      onDragEntered: (_) => setState(() => _sobre = true),
      onDragExited: (_) => setState(() => _sobre = false),
      onDragDone: (d) => setState(() {
        _sobre = false;
        _nomes.addAll(d.files.map((f) => f.name));
      }),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 150),
        margin: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: _sobre ? cs.primaryContainer : null,
          border: Border.all(color: _sobre ? cs.primary : cs.outlineVariant, width: 2),
          borderRadius: BorderRadius.circular(16),
        ),
        child: _nomes.isEmpty
            ? const Center(child: Text('Solte arquivos aqui'))
            : ListView(children: [
                for (final n in _nomes)
                  ListTile(leading: const Icon(Icons.insert_drive_file_outlined), title: Text(n)),
              ]),
      ),
    );
  }
}
```

`lib/main.dart`:

```dart
import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart';

import 'core/breakpoints.dart';
import 'features/arquivos/arquivos_page.dart';
import 'features/notas/notas_page.dart';
import 'shell/casca.dart';

final _notas = NotasStore();

void main() => runApp(const App());

class App extends StatelessWidget {
  const App({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'App adaptativo',
      theme: ThemeData(colorSchemeSeed: Colors.indigo),
      scrollBehavior: const MaterialScrollBehavior().copyWith(
        dragDevices: {PointerDeviceKind.touch, PointerDeviceKind.mouse},
      ),
      home: Casca(
        aoCriarNota: _notas.adicionar,
        destinos: [
          Destino(Icons.note_outlined, 'Notas', NotasPage(store: _notas)),
          const Destino(Icons.upload_file_outlined, 'Arquivos', ArquivosPage()),
          const Destino(Icons.info_outline, 'Sobre', _Sobre()),
        ],
      ),
    );
  }
}

class _Sobre extends StatelessWidget {
  const _Sobre();

  @override
  Widget build(BuildContext context) => LayoutBuilder(
        builder: (context, box) => Center(
          child: Text(
            'Plataforma: ${defaultTargetPlatform.name}\n'
            'Largura do conteúdo: ${larguraDe(box.maxWidth).name} (${box.maxWidth.round()} px)\n'
            'Atalhos: ${ehMac ? 'Cmd' : 'Ctrl'}+1/2/3 navegam, +N cria nota',
            textAlign: TextAlign.center,
          ),
        ),
      );
}
```

Como rodar:

```bash
flutter pub get
flutter run -d chrome
flutter run -d windows
flutter run -d <emulador>      # mesma base de código no celular
```

O que observar:

- Redimensione a janela: bottom bar (< 600), rail (< 1100) e rail estendido (>= 1100); a grade de notas muda de 1 a 4 colunas sem tocar na casca.
- Ctrl+N cria uma nota e volta para a aba Notas; Ctrl+1/2/3 trocam de aba (no Chrome, algumas combinações são reservadas pelo navegador).
- Na aba Arquivos, arraste arquivos do explorador; no celular a aba existe, mas o arraste externo não se aplica.
- A aba Sobre lê a largura do conteúdo (já descontando o rail), por isso o `LayoutBuilder` e não o `MediaQuery`.

Evoluções: trocar a lista de destinos por `go_router` com `StatefulShellRoute` (seção 6.1), adicionar `MenuBar` quando `ehDesktop` e persistir as notas (capítulo de persistência local).

---

## 8. Erros comuns

| Erro | Causa | Correção |
|---|---|---|
| Build web falha em `dart:io` | `Platform`/`File` importados em código compartilhado | `kIsWeb`, `defaultTargetPlatform`, imports condicionais |
| Refresh em rota dá 404 | Path strategy sem fallback | Rewrite para `index.html` no servidor |
| Assets 404 em subpasta | `base href` errado | `--base-href /subpasta/` |
| `--wasm` falha | Uso de `dart:html`/`package:js` | Migrar para `dart:js_interop` e `package:web` |
| Usuário vê versão antiga | Cache do service worker | `no-cache` em `index.html` e no SW; banner de atualização |
| Requisição bloqueada | CORS | Habilitar origem e headers no backend |
| Fonte/emoji quebrado na web | Fonte não embutida | Incluir fonte nos assets (CanvasKit baixa fallback de CDN) |
| Scroll não arrasta com mouse | Comportamento padrão só toque | `ScrollBehavior` com `PointerDeviceKind.mouse` |
| Atalho não dispara | Foco fora do `Shortcuts` | `Focus(autofocus: true)` acima da árvore |
| macOS sem acesso a arquivos | Sandbox sem entitlement | `files.user-selected.read-write` |
| Janela fecha sem confirmar | Sem `setPreventClose(true)` | `WindowListener.onWindowClose` |
| Layout estoura em telas largas | Conteúdo sem limite | `ConstrainedBox(maxWidth)` |
| `MediaQuery` causa rebuilds demais | `MediaQuery.of` observa tudo | `MediaQuery.sizeOf(context)` |
| Linux sem ícone de tray | Falta appindicator | Instalar `libayatana-appindicator3` |
| MSIX recusa instalar | Certificado não confiável | Instalar o certificado ou assinar com CA válida |

---

## 9. Checklist

Web:

- [ ] Decidiu que SEO não é requisito do app (ou há landing page HTML separada).
- [ ] `usePathUrlStrategy()` com fallback SPA configurado no servidor.
- [ ] Build com `--wasm` testado e fallback validado; headers COOP/COEP se usar skwasm multithread.
- [ ] `index.html` e service worker com `no-cache`; assets com cache longo.
- [ ] Nenhum import de `dart:html`, `dart:js`, `package:js`; interop só com `dart:js_interop`.
- [ ] CORS e cookies (`HttpOnly`, `SameSite`) validados com o backend.
- [ ] Manifest, ícones maskable e HTTPS para PWA.

Desktop:

- [ ] `window_manager` configurado (tamanho mínimo, título, confirmação ao fechar).
- [ ] Menus, atalhos Ctrl/Cmd e foco por teclado funcionando.
- [ ] Entitlements do macOS e permissões de arquivo revisados.
- [ ] Empacotamento por plataforma automatizado em CI com runner nativo.
- [ ] Assinatura de código (Windows, macOS notarizado) e estratégia de atualização.

Arquitetura:

- [ ] Domínio e dados sem dependência de plataforma.
- [ ] Capacidades atrás de interfaces; seleção em um único ponto.
- [ ] Breakpoints centralizados; navegação adaptativa (bottom bar, rail, sidebar).
- [ ] Hover, cursor, scrollbar e densidade visual tratados para mouse.
