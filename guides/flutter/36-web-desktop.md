# Flutter Web e Desktop – Guia de Referência

Este capítulo cobre o uso do Flutter fora do mobile: aplicações web (dashboards, ERPs, PWAs) e aplicações desktop para Windows, macOS e Linux. O foco é construir um único código-base que se adapta ao tamanho de tela, ao dispositivo de entrada (toque, mouse, teclado) e às capacidades de cada plataforma.

> Confira a versão atual de cada pacote citado no pub.dev antes de adicionar ao `pubspec.yaml`. As versões abaixo são ilustrativas.

## Índice

- [1. Panorama: web e desktop no Flutter](#1-panorama-web-e-desktop-no-flutter)
  - [1.1 Habilitando plataformas](#11-habilitando-plataformas)
  - [1.2 Quando usar e quando evitar](#12-quando-usar-e-quando-evitar)
- [2. Flutter Web](#2-flutter-web)
  - [2.1 Renderers: CanvasKit e skwasm](#21-renderers-canvaskit-e-skwasm)
  - [2.2 WebAssembly](#22-webassembly)
  - [2.3 SEO e limites da web](#23-seo-e-limites-da-web)
  - [2.4 URL strategy](#24-url-strategy)
  - [2.5 PWA](#25-pwa)
  - [2.6 Deploy](#26-deploy)
  - [2.7 Interop com JavaScript](#27-interop-com-javascript)
  - [2.8 Detectando a plataforma com segurança](#28-detectando-a-plataforma-com-segurança)
- [3. Responsividade e layout adaptativo](#3-responsividade-e-layout-adaptativo)
  - [3.1 Breakpoints e LayoutBuilder](#31-breakpoints-e-layoutbuilder)
  - [3.2 Navegação adaptativa](#32-navegação-adaptativa)
  - [3.3 Entrada: mouse, teclado e toque](#33-entrada-mouse-teclado-e-toque)
- [4. Flutter Desktop](#4-flutter-desktop)
  - [4.1 Janela com window_manager](#41-janela-com-window_manager)
  - [4.2 File system e file_picker](#42-file-system-e-file_picker)
  - [4.3 Atalhos de teclado](#43-atalhos-de-teclado)
  - [4.4 Menus nativos e de aplicação](#44-menus-nativos-e-de-aplicação)
  - [4.5 System tray](#45-system-tray)
  - [4.6 Multi-window](#46-multi-window)
  - [4.7 Integrações nativas](#47-integrações-nativas)
  - [4.8 Empacotamento e distribuição](#48-empacotamento-e-distribuição)
- [5. Arquitetura adaptativa: um código, várias plataformas](#5-arquitetura-adaptativa-um-código-várias-plataformas)
- [6. Projetos práticos](#6-projetos-práticos)
  - [6.1 Dashboard SaaS](#61-dashboard-saas)
  - [6.2 ERP web](#62-erp-web)
  - [6.3 Editor de código](#63-editor-de-código)
- [7. Erros comuns](#7-erros-comuns)
- [8. Checklist](#8-checklist)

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

## 7. Erros comuns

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

## 8. Checklist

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
