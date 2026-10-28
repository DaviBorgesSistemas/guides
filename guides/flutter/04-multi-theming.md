# Múltiplos Temas + Flavors no Flutter

Guia para evoluir o sistema de tema único (`AppTheme.light()` / `AppTheme.dark()`, ver [03-theming.md](03-theming.md)) para suportar **múltiplos temas selecionáveis pelo usuário em runtime** — não apenas light/dark, mas famílias de design inteiras (ex: "Blue", "X-System", "Capri", "Material", "Neo-Brutalism") — e como isso se conecta com [02-flavors.md](02-flavors.md).

## Índice

- [1. O problema que isso resolve](#1-o-problema-que-isso-resolve)
- [2. Modelo mental: 3 eixos independentes](#2-modelo-mental-3-eixos-independentes)
- [3. Anatomia de um "design system"](#3-anatomia-de-um-design-system)
- [4. Implementação](#4-implementação)
- [5. Seletor de tema (UI)](#5-seletor-de-tema-ui)
- [6. Persistência da escolha](#6-persistência-da-escolha)
- [7. Como o Flavor entra nisso](#7-como-o-flavor-entra-nisso)
- [8. Projeto: App com 3 famílias de tema selecionáveis e persistidas](#8-projeto-app-com-3-famílias-de-tema-selecionáveis-e-persistidas)
- [9. Boas práticas](#9-boas-práticas)
- [10. Checklist](#10-checklist)

---

## 1. O problema que isso resolve

O sistema do [03-theming.md](03-theming.md) assume **um** tema com duas variantes (`light()`/`dark()`). Isso é suficiente quando só muda a cor.

Quando um app precisa oferecer múltiplas *identidades visuais completas* — não só paleta, mas radius, sombras, bordas, tipografia — escolhidas pelo usuário em runtime (ex: um app com temas "Material", "Neo-Brutalism", "Glassmorphism"), o par `light()`/`dark()` não é suficiente: cada tema precisa da sua própria dupla light/dark, e o app precisa saber navegar entre *N* temas, cada um com 2 variantes.

> **Exemplo real do tipo de seletor que isso viabiliza:** o usuário escolhe entre "Blue", "X-System", "Capri", "Material", "Neo-Brutalism" — cada opção muda cores, cantos (retos vs. arredondados), espessura de borda e sombra (sombra dura vs. elevação suave) — e cada uma delas ainda respeita o toggle dark/light independentemente.

---

## 2. Modelo mental: 3 eixos independentes

```
Flavor          → identidade de build (dev/hml/prod, cliente A/B)
                    define QUAIS temas existem / qual é o padrão

ThemeFamily      → qual "design system" está ativo (Blue, Capri, Neo-Brutalism...)
                    escolha do usuário, em runtime, persistida

Brightness       → light ou dark
                    escolha do usuário/sistema, ortogonal à ThemeFamily
```

Os três eixos **não se misturam num só enum**. Um `ThemeFamily` nunca decide `Brightness`, e um `Flavor` nunca decide `ThemeFamily` diretamente — ele no máximo restringe ou define o padrão.

```
Flavor
  └─ disponibiliza [ThemeFamily...]
        └─ cada ThemeFamily tem  { light: ThemeData, dark: ThemeData }
              └─ Brightness escolhe qual das duas usar
```

---

## 3. Anatomia de um "design system"

Cada `ThemeFamily` é mais do que cor — normalmente varia em 4 dimensões:

| Dimensão | Exemplos de variação |
|---|---|
| **Cores** | `AppColors` (ver [03-theming.md §2](03-theming.md#2-appcolors-como-themeextension)) |
| **Forma** | radius reto (Neo-Brutalism) vs. arredondado (Material) |
| **Elevação/sombra** | sombra dura offset (Neo-Brutalism) vs. elevação sutil (Material) vs. sem sombra (flat/X-System) |
| **Tipografia** | peso, tracking, família de fonte |

Modele isso como um `ThemeExtension` próprio de "tokens de forma", complementar ao `AppColors` já existente:

```dart
// lib/core/theme/app_shape_tokens.dart
import 'package:flutter/material.dart';

class AppShapeTokens extends ThemeExtension<AppShapeTokens> {
  const AppShapeTokens({
    required this.radius,
    required this.borderWidth,
    required this.shadow,
  });

  final BorderRadius radius;
  final double borderWidth;
  final List<BoxShadow> shadow;

  static const material = AppShapeTokens(
    radius: BorderRadius.all(Radius.circular(16)),
    borderWidth: 0,
    shadow: [BoxShadow(color: Color(0x1A000000), blurRadius: 8, offset: Offset(0, 2))],
  );

  static const neoBrutalism = AppShapeTokens(
    radius: BorderRadius.zero,
    borderWidth: 2,
    shadow: [BoxShadow(color: Colors.black, offset: Offset(4, 4))],
  );

  static const flat = AppShapeTokens(
    radius: BorderRadius.all(Radius.circular(8)),
    borderWidth: 1,
    shadow: [],
  );

  @override
  AppShapeTokens copyWith({BorderRadius? radius, double? borderWidth, List<BoxShadow>? shadow}) {
    return AppShapeTokens(
      radius: radius ?? this.radius,
      borderWidth: borderWidth ?? this.borderWidth,
      shadow: shadow ?? this.shadow,
    );
  }

  @override
  AppShapeTokens lerp(AppShapeTokens? other, double t) {
    if (other is! AppShapeTokens) return this;
    return t < 0.5 ? this : other; // forma não interpola bem: troca abrupta
  }
}
```

> Diferente de cor, forma geralmente **não** deve fazer `lerp` suave — trocar de Material para Neo-Brutalism com uma sombra "derretendo" fica estranho. Prefira troca abrupta (sem `AnimatedTheme` para esses tokens, ou `lerp` que retorna direto o destino).

---

## 4. Implementação

### 4.1 Enum das famílias de tema

```dart
// lib/core/theme/theme_family.dart
enum ThemeFamily { blue, xSystem, capri, material, neoBrutalism }
```

### 4.2 Registro: cada família aponta para seu par light/dark

```dart
// lib/core/theme/app_theme_registry.dart
import 'package:flutter/material.dart';
import 'theme_family.dart';
import 'app_colors.dart';
import 'app_shape_tokens.dart';

class ThemePair {
  final ThemeData light;
  final ThemeData dark;
  const ThemePair({required this.light, required this.dark});
}

class AppThemeRegistry {
  static ThemePair of(ThemeFamily family) => switch (family) {
        ThemeFamily.material => ThemePair(
            light: _build(AppColors.materialLight, AppShapeTokens.material, Brightness.light),
            dark: _build(AppColors.materialDark, AppShapeTokens.material, Brightness.dark),
          ),
        ThemeFamily.neoBrutalism => ThemePair(
            light: _build(AppColors.brutalismLight, AppShapeTokens.neoBrutalism, Brightness.light),
            dark: _build(AppColors.brutalismDark, AppShapeTokens.neoBrutalism, Brightness.dark),
          ),
        ThemeFamily.blue => ThemePair(
            light: _build(AppColors.blueLight, AppShapeTokens.flat, Brightness.light),
            dark: _build(AppColors.blueDark, AppShapeTokens.flat, Brightness.dark),
          ),
        ThemeFamily.xSystem => ThemePair(
            light: _build(AppColors.xSystemLight, AppShapeTokens.flat, Brightness.light),
            dark: _build(AppColors.xSystemDark, AppShapeTokens.flat, Brightness.dark),
          ),
        ThemeFamily.capri => ThemePair(
            light: _build(AppColors.capriLight, AppShapeTokens.flat, Brightness.light),
            dark: _build(AppColors.capriDark, AppShapeTokens.flat, Brightness.dark),
          ),
      };

  static ThemeData _build(AppColors colors, AppShapeTokens shape, Brightness brightness) {
    return ThemeData(
      useMaterial3: true,
      brightness: brightness,
      scaffoldBackgroundColor: colors.bg,
      colorScheme: (brightness == Brightness.light ? ColorScheme.light : ColorScheme.dark)(
        primary: colors.primary,
        onPrimary: colors.primaryContent,
        surface: colors.s1,
        onSurface: colors.onSurface,
        error: colors.error,
      ),
      extensions: [colors, shape],
      cardTheme: CardThemeData(
        color: colors.s1,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: shape.radius,
          side: BorderSide(color: colors.border, width: shape.borderWidth),
        ),
      ),
    );
  }
}
```

`AppColors` aqui ganha uma instância `const` por família (`blueLight`, `capriDark`, etc.) em vez de só `light`/`dark` — mesma classe do [03-theming.md §2](03-theming.md#2-appcolors-como-themeextension), só com mais instâncias estáticas.

### 4.3 Estado: família ativa + brightness ativo

Use o gerenciador de estado do projeto (Provider, Riverpod, Bloc...). Exemplo com `ChangeNotifier`:

```dart
// lib/core/theme/theme_controller.dart
import 'package:flutter/material.dart';
import 'theme_family.dart';
import 'app_theme_registry.dart';

class ThemeController extends ChangeNotifier {
  ThemeFamily _family;
  ThemeMode _mode;

  ThemeController({
    ThemeFamily initialFamily = ThemeFamily.material,
    ThemeMode initialMode = ThemeMode.system,
  })  : _family = initialFamily,
        _mode = initialMode;

  ThemeFamily get family => _family;
  ThemeMode get mode => _mode;

  ThemeData get lightTheme => AppThemeRegistry.of(_family).light;
  ThemeData get darkTheme => AppThemeRegistry.of(_family).dark;

  void setFamily(ThemeFamily family) {
    if (family == _family) return;
    _family = family;
    notifyListeners();
    // persistir — ver seção 6
  }

  void setMode(ThemeMode mode) {
    if (mode == _mode) return;
    _mode = mode;
    notifyListeners();
  }
}
```

### 4.4 Conectar no `MaterialApp`

```dart
class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: themeController,
      builder: (context, _) {
        return MaterialApp(
          theme: themeController.lightTheme,
          darkTheme: themeController.darkTheme,
          themeMode: themeController.mode,
          home: const HomePage(),
        );
      },
    );
  }
}
```

---

## 5. Seletor de tema (UI)

O padrão do print (chips com bolinha colorida + nome) é direto: um `Wrap` de `ChoiceChip` iterando o enum.

```dart
Wrap(
  spacing: 8,
  runSpacing: 8,
  children: ThemeFamily.values.map((f) {
    final selected = f == themeController.family;
    return ChoiceChip(
      selected: selected,
      onSelected: (_) => themeController.setFamily(f),
      avatar: CircleAvatar(backgroundColor: _previewColor(f)),
      label: Text(_labelFor(f)),
    );
  }).toList(),
);

Color _previewColor(ThemeFamily f) => AppThemeRegistry.of(f).light.colorScheme.primary;

String _labelFor(ThemeFamily f) => switch (f) {
      ThemeFamily.blue => 'Blue',
      ThemeFamily.xSystem => 'X-System',
      ThemeFamily.capri => 'Capri',
      ThemeFamily.material => 'Material',
      ThemeFamily.neoBrutalism => 'Neo-Brutalism',
    };
```

O toggle de dark/light (ícone de lua no print) é separado, e mexe só em `themeController.setMode(...)` — não interage com `setFamily`.

### Mini-projeto: Seletor de família de tema

**Objetivo:** trocar a família (cores e forma) e o brightness em runtime, em um único arquivo, com famílias definidas por seed e raio.

```dart
import 'package:flutter/material.dart';

enum Family {
  material('Material', Color(0xFF6750A4), 16),
  ocean('Ocean', Color(0xFF0061A4), 8),
  brutal('Brutal', Color(0xFFFFB300), 0);

  const Family(this.label, this.seed, this.radius);
  final String label;
  final Color seed;
  final double radius;
}

ThemeData build(Family f, Brightness b) {
  final shape = RoundedRectangleBorder(
    borderRadius: BorderRadius.circular(f.radius),
    side: f == Family.brutal ? const BorderSide(width: 2) : BorderSide.none,
  );
  return ThemeData(
    useMaterial3: true,
    colorScheme: ColorScheme.fromSeed(seedColor: f.seed, brightness: b),
    cardTheme: CardThemeData(shape: shape),
    filledButtonTheme: FilledButtonThemeData(style: FilledButton.styleFrom(shape: shape)),
  );
}

void main() => runApp(const App());

class App extends StatefulWidget {
  const App({super.key});
  @override
  State<App> createState() => _AppState();
}

class _AppState extends State<App> {
  Family family = Family.material;
  ThemeMode mode = ThemeMode.light;

  @override
  Widget build(BuildContext context) => MaterialApp(
        theme: build(family, Brightness.light),
        darkTheme: build(family, Brightness.dark),
        themeMode: mode,
        home: Scaffold(
          appBar: AppBar(
            title: const Text('Famílias de tema'),
            actions: [
              IconButton(
                icon: const Icon(Icons.brightness_6),
                onPressed: () => setState(() =>
                    mode = mode == ThemeMode.light ? ThemeMode.dark : ThemeMode.light),
              ),
            ],
          ),
          body: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Wrap(spacing: 8, children: [
                  for (final f in Family.values)
                    ChoiceChip(
                      label: Text(f.label),
                      avatar: CircleAvatar(backgroundColor: f.seed),
                      selected: f == family,
                      onSelected: (_) => setState(() => family = f),
                    ),
                ]),
                const SizedBox(height: 24),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(children: [
                      const Text('Card de exemplo'),
                      const SizedBox(height: 12),
                      FilledButton(onPressed: () {}, child: const Text('Ação')),
                    ]),
                  ),
                ),
              ],
            ),
          ),
        ),
      );
}
```

**Como rodar:** `flutter run`.

**O que observar:** família e brightness são eixos independentes (3 x 2 = 6 combinações); "Brutal" troca raio e borda, não só a cor. Ainda não há persistência: reiniciar volta ao padrão.

---

## 6. Persistência da escolha

A escolha do usuário deve sobreviver a restart. Use `shared_preferences` (ou o storage local já usado no projeto):

```dart
class ThemeController extends ChangeNotifier {
  static const _familyKey = 'theme_family';
  static const _modeKey = 'theme_mode';

  Future<void> load(SharedPreferences prefs) async {
    final familyName = prefs.getString(_familyKey);
    final modeName = prefs.getString(_modeKey);
    if (familyName != null) {
      _family = ThemeFamily.values.byName(familyName);
    }
    if (modeName != null) {
      _mode = ThemeMode.values.byName(modeName);
    }
    notifyListeners();
  }

  Future<void> setFamily(ThemeFamily family, SharedPreferences prefs) async {
    _family = family;
    notifyListeners();
    await prefs.setString(_familyKey, family.name);
  }
}
```

Carregue antes do `runApp` (ou mostre a tela inicial já com o padrão e aplique assim que o `Future` resolver) para evitar flash do tema errado.

### Mini-projeto: Persistência com shared_preferences

**Objetivo:** guardar família e modo escolhidos e restaurá-los no boot, sem flash do tema errado.

Dependência: `flutter pub add shared_preferences`.

```dart
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

class PrefsTheme extends ChangeNotifier {
  PrefsTheme(SharedPreferences prefs)
      : _prefs = prefs,
        seedIndex = prefs.getInt('seed') ?? 0,
        mode = ThemeMode.values.asNameMap()[prefs.getString('mode')] ?? ThemeMode.system;

  static const seeds = [Colors.indigo, Colors.teal, Colors.deepOrange];
  final SharedPreferences _prefs;
  int seedIndex;
  ThemeMode mode;

  Future<void> setSeed(int i) async {
    seedIndex = i;
    notifyListeners();
    await _prefs.setInt('seed', i);
  }

  Future<void> setMode(ThemeMode m) async {
    mode = m;
    notifyListeners();
    await _prefs.setString('mode', m.name);
  }
}

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final theme = PrefsTheme(await SharedPreferences.getInstance());
  runApp(ListenableBuilder(
    listenable: theme,
    builder: (_, __) {
      final seed = PrefsTheme.seeds[theme.seedIndex];
      return MaterialApp(
        theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: seed)),
        darkTheme: ThemeData(
          colorScheme: ColorScheme.fromSeed(seedColor: seed, brightness: Brightness.dark),
        ),
        themeMode: theme.mode,
        home: Scaffold(
          appBar: AppBar(title: const Text('Tema persistido')),
          body: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Wrap(spacing: 8, children: [
                for (var i = 0; i < PrefsTheme.seeds.length; i++)
                  ChoiceChip(
                    label: Text('Tema ${i + 1}'),
                    selected: i == theme.seedIndex,
                    onSelected: (_) => theme.setSeed(i),
                  ),
              ]),
              const SizedBox(height: 16),
              SegmentedButton<ThemeMode>(
                segments: const [
                  ButtonSegment(value: ThemeMode.system, label: Text('Sistema')),
                  ButtonSegment(value: ThemeMode.light, label: Text('Claro')),
                  ButtonSegment(value: ThemeMode.dark, label: Text('Escuro')),
                ],
                selected: {theme.mode},
                onSelectionChanged: (s) => theme.setMode(s.first),
              ),
            ]),
          ),
        ),
      );
    },
  ));
}
```

**Como rodar:** `flutter run`, escolha um tema e um modo, feche o app por completo e abra de novo.

**O que observar:** o app abre já com a escolha anterior, pois as preferências são lidas antes do `runApp`; salvar é assíncrono, mas a UI muda primeiro (`notifyListeners` antes do `await`).

---

## 7. Como o Flavor entra nisso

O flavor ([02-flavors.md](02-flavors.md)) não escolhe o `ThemeFamily` em runtime — ele decide **duas coisas em build-time**:

1. **Qual `ThemeFamily` é o padrão** quando não há preferência salva ainda.
2. **Quais famílias ficam disponíveis no seletor** (ex: build white-label para um cliente só oferece o tema da marca dele; build interno/dev oferece todas para teste).

```dart
// lib/core/theme/theme_availability.dart
import '../../app_env.dart';
import 'theme_family.dart';

List<ThemeFamily> availableThemesFor(AppEnv env) {
  switch (env) {
    case AppEnv.dev:
      return ThemeFamily.values; // todas, para QA visual
    case AppEnv.hml:
      return ThemeFamily.values;
    case AppEnv.prod:
      return [ThemeFamily.material, ThemeFamily.blue]; // só o que foi aprovado
  }
}

ThemeFamily defaultThemeFor(AppEnv env) => switch (env) {
      AppEnv.dev => ThemeFamily.neoBrutalism, // visualmente óbvio que é dev
      _ => ThemeFamily.material,
    };
```

E no `main.dart`:

```dart
void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final prefs = await SharedPreferences.getInstance();

  final controller = ThemeController(
    initialFamily: defaultThemeFor(Env.config.env),
  );
  await controller.load(prefs);

  runApp(MyApp(
    themeController: controller,
    availableThemes: availableThemesFor(Env.config.env),
  ));
}
```

Isso substitui a seção 12 (Theming por flavor) de [02-flavors.md](02-flavors.md) para o caso em que o app tem múltiplos temas selecionáveis — lá o flavor escolhia um único `AppBranding` fixo; aqui ele escolhe um **conjunto** de `ThemeFamily` disponíveis mais um padrão, e o usuário decide o resto em runtime.

> Em builds white-label simples (um tema fixo por cliente, sem seletor), a abordagem do [02-flavors.md §12](02-flavors.md#12-theming-por-flavor) continua sendo a mais simples — não migre para este modelo sem necessidade real de múltiplos temas em runtime.

### Mini-projeto: Tema por flavor via `--dart-define`

**Objetivo:** simular flavors sem configurar Gradle/Xcode: o valor de `FLAVOR` define a família padrão e quais famílias o seletor mostra.

```dart
import 'package:flutter/material.dart';

enum Family { material, ocean, brutal }

const flavor = String.fromEnvironment('FLAVOR', defaultValue: 'dev');

List<Family> availableFor(String f) =>
    f == 'prod' ? [Family.material, Family.ocean] : Family.values;

Family defaultFor(String f) => f == 'dev' ? Family.brutal : Family.material;

const seeds = {
  Family.material: Colors.deepPurple,
  Family.ocean: Colors.blue,
  Family.brutal: Colors.amber,
};

void main() => runApp(const App());

class App extends StatefulWidget {
  const App({super.key});
  @override
  State<App> createState() => _AppState();
}

class _AppState extends State<App> {
  Family family = defaultFor(flavor);

  @override
  Widget build(BuildContext context) => MaterialApp(
        theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: seeds[family]!)),
        home: Scaffold(
          appBar: AppBar(title: Text('Flavor: $flavor')),
          body: Padding(
            padding: const EdgeInsets.all(16),
            child: Wrap(spacing: 8, children: [
              for (final f in availableFor(flavor))
                ChoiceChip(
                  label: Text(f.name),
                  selected: f == family,
                  onSelected: (_) => setState(() => family = f),
                ),
            ]),
          ),
        ),
      );
}
```

**Como rodar:** `flutter run --dart-define=FLAVOR=dev`, depois `--dart-define=FLAVOR=prod`.

**O que observar:** em `dev` aparecem 3 famílias e o padrão é "brutal"; em `prod` só 2, com padrão "material". O flavor filtra e define o padrão, mas não fixa o tema ativo.

---

## 8. Projeto: App com 3 famílias de tema selecionáveis e persistidas

**Objetivo:** juntar tudo em um app multi-arquivo: famílias com cor e forma, `ThemeController` persistido, tela de configurações e tela de demonstração.

Estrutura de pastas:

```
lib/
├── main.dart
├── core/theme/
│   ├── theme_family.dart       # enum com seed, raio e borda
│   ├── app_theme_builder.dart  # ThemeData por família + brightness
│   └── theme_controller.dart   # estado + persistência
└── features/
    ├── home/home_page.dart     # demonstração
    └── settings/settings_page.dart
```

Dependência: `flutter pub add shared_preferences`.

```dart
// lib/core/theme/theme_family.dart
import 'package:flutter/material.dart';

enum ThemeFamily {
  material('Material', Color(0xFF6750A4), 16, 0),
  ocean('Ocean', Color(0xFF0061A4), 8, 1),
  brutal('Brutal', Color(0xFFFFB300), 0, 2);

  const ThemeFamily(this.label, this.seed, this.radius, this.border);
  final String label;
  final Color seed;
  final double radius;
  final double border;
}
```

```dart
// lib/core/theme/app_theme_builder.dart
import 'package:flutter/material.dart';
import 'theme_family.dart';

ThemeData buildTheme(ThemeFamily f, Brightness b) {
  final scheme = ColorScheme.fromSeed(seedColor: f.seed, brightness: b);
  final shape = RoundedRectangleBorder(
    borderRadius: BorderRadius.circular(f.radius),
    side: f.border == 0 ? BorderSide.none : BorderSide(color: scheme.outline, width: f.border),
  );
  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    cardTheme: CardThemeData(shape: shape, elevation: f.border > 1 ? 0 : 1),
    filledButtonTheme: FilledButtonThemeData(style: FilledButton.styleFrom(shape: shape)),
  );
}
```

```dart
// lib/core/theme/theme_controller.dart
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'theme_family.dart';

class ThemeController extends ChangeNotifier {
  ThemeController(SharedPreferences prefs)
      : _prefs = prefs,
        family = ThemeFamily.values.asNameMap()[prefs.getString('family')] ?? ThemeFamily.material,
        mode = ThemeMode.values.asNameMap()[prefs.getString('mode')] ?? ThemeMode.system;

  final SharedPreferences _prefs;
  ThemeFamily family;
  ThemeMode mode;

  Future<void> setFamily(ThemeFamily f) async {
    if (f == family) return;
    family = f;
    notifyListeners();
    await _prefs.setString('family', f.name);
  }

  Future<void> setMode(ThemeMode m) async {
    if (m == mode) return;
    mode = m;
    notifyListeners();
    await _prefs.setString('mode', m.name);
  }
}
```

```dart
// lib/features/settings/settings_page.dart
import 'package:flutter/material.dart';
import '../../core/theme/theme_controller.dart';
import '../../core/theme/theme_family.dart';

class SettingsPage extends StatelessWidget {
  const SettingsPage({super.key, required this.controller});
  final ThemeController controller;

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: controller,
        builder: (context, _) => Scaffold(
          appBar: AppBar(title: const Text('Aparência')),
          body: ListView(padding: const EdgeInsets.all(16), children: [
            Text('Família', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 8),
            Wrap(spacing: 8, children: [
              for (final f in ThemeFamily.values)
                ChoiceChip(
                  avatar: CircleAvatar(backgroundColor: f.seed),
                  label: Text(f.label),
                  selected: f == controller.family,
                  onSelected: (_) => controller.setFamily(f),
                ),
            ]),
            const SizedBox(height: 24),
            Text('Modo', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 8),
            SegmentedButton<ThemeMode>(
              segments: const [
                ButtonSegment(value: ThemeMode.system, label: Text('Sistema')),
                ButtonSegment(value: ThemeMode.light, label: Text('Claro')),
                ButtonSegment(value: ThemeMode.dark, label: Text('Escuro')),
              ],
              selected: {controller.mode},
              onSelectionChanged: (s) => controller.setMode(s.first),
            ),
          ]),
        ),
      );
}
```

```dart
// lib/features/home/home_page.dart
import 'package:flutter/material.dart';
import '../../core/theme/theme_controller.dart';
import '../settings/settings_page.dart';

class HomePage extends StatelessWidget {
  const HomePage({super.key, required this.controller});
  final ThemeController controller;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(
          title: const Text('Início'),
          actions: [
            IconButton(
              icon: const Icon(Icons.palette_outlined),
              onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(
                builder: (_) => SettingsPage(controller: controller),
              )),
            ),
          ],
        ),
        body: Padding(
          padding: const EdgeInsets.all(16),
          child: Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                const Text('Toque na paleta para trocar a aparência.'),
                const SizedBox(height: 12),
                FilledButton(onPressed: () {}, child: const Text('Botão')),
              ]),
            ),
          ),
        ),
      );
}
```

```dart
// lib/main.dart
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'core/theme/app_theme_builder.dart';
import 'core/theme/theme_controller.dart';
import 'features/home/home_page.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final controller = ThemeController(await SharedPreferences.getInstance());
  runApp(ListenableBuilder(
    listenable: controller,
    builder: (_, __) => MaterialApp(
      theme: buildTheme(controller.family, Brightness.light),
      darkTheme: buildTheme(controller.family, Brightness.dark),
      themeMode: controller.mode,
      home: HomePage(controller: controller),
    ),
  ));
}
```

**Como rodar:** copie os arquivos para um projeto novo, adicione a dependência e rode `flutter run`.

**O que observar:** a tela de configurações reage ao mesmo `ThemeController` do `MaterialApp`, então a troca é imediata; após reiniciar, família e modo voltam como estavam. Para incluir uma 4ª família, basta um novo valor no enum: o builder, o seletor e a persistência (`byName`) não mudam.

---

## 9. Boas práticas

- **Não interpole entre `ThemeFamily` diferentes.** `lerp` suave faz sentido entre light/dark da mesma família; entre famílias, troque de forma abrupta (efeito de "recriar" a tela é aceitável e mais previsível visualmente).
- **Sempre teste os 2×N combinações.** N famílias × 2 brightness = 2N combinações reais; um bug de contraste pode existir só em "Capri dark", por exemplo.
- **Limite as famílias disponíveis em produção.** Ofereça no `prod` só o que passou por revisão visual; use `dev`/`hml` para testar famílias novas antes de liberar.
- **Não acople `ThemeFamily` a `AppEnv`.** São enums separados — o flavor apenas filtra/define padrão, não determina o tema ativo.
- **Nomeie de forma que sobreviva a rebrand.** Evite nomes de cliente/campanha no enum (`ThemeFamily.clienteXPromo`); prefira nomes descritivos do design (`neoBrutalism`, `flat`) já que o enum é código, não configuração de marketing.

---

## 10. Checklist

- [ ] Existe um enum `ThemeFamily` com todas as famílias suportadas
- [ ] Cada família tem um par `light`/`dark` completo (`ThemePair`)
- [ ] `AppColors` e tokens de forma (`AppShapeTokens`) variam por família, registrados via `extensions: [...]`
- [ ] `ThemeController` (ou equivalente) mantém `family` e `mode` como estados independentes
- [ ] Escolha do usuário é persistida e recarregada no boot
- [ ] Flavor define a família padrão e o subconjunto de famílias disponível, sem forçar qual está ativa
- [ ] `prod` expõe só famílias aprovadas; `dev`/`hml` podem expor todas
- [ ] Transição entre famílias não tenta interpolar forma/sombra de maneira estranha
