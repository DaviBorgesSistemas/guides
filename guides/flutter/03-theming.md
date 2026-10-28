# Flutter Theming com Material 3

Guia prático para criar e organizar um sistema de tema próprio no Flutter, baseado em Material 3 com suporte a light/dark mode e extensões customizadas.

---

## Estrutura de arquivos recomendada

```
lib/
└── core/
    └── theme/
        ├── app_theme.dart          # ThemeData light() e dark()
        ├── app_colors.dart         # ThemeExtension com as cores
        ├── app_text_styles.dart    # TextStyles estáticos
        └── tokens/
            ├── app_radius.dart     # BorderRadius reutilizáveis
            ├── app_spacing.dart    # Espaçamentos (opcional)
            └── app_shadows.dart    # BoxShadow (opcional)
```

A ideia é separar **tokens** (valores primitivos como raios e espaçamentos) das **definições de tema** (que usam esses tokens).

---

## 1. Tokens: os valores primitivos

Tokens são constantes que não dependem de modo claro/escuro. Defina-os uma vez e reuse em todo o tema.

### AppRadius

```dart
abstract final class AppRadius {
  static const BorderRadius smRadius = BorderRadius.all(Radius.circular(8));
  static const BorderRadius mdRadius = BorderRadius.all(Radius.circular(12));
  static const BorderRadius lgRadius = BorderRadius.all(Radius.circular(16));
  static const BorderRadius xlRadius = BorderRadius.all(Radius.circular(24));
}
```

### AppSpacing (opcional, mas útil)

```dart
abstract final class AppSpacing {
  static const double xs = 4;
  static const double sm = 8;
  static const double md = 16;
  static const double lg = 24;
  static const double xl = 32;
}
```

### Mini-projeto: Tokens + ColorScheme alternando light/dark

**Objetivo:** ver tokens (`AppSpacing`, `AppRadius`) e um `ColorScheme` gerado por seed funcionando juntos, com um botão que alterna light/dark.

```dart
import 'package:flutter/material.dart';

abstract final class AppSpacing {
  static const double sm = 8, md = 16;
}

abstract final class AppRadius {
  static const BorderRadius md = BorderRadius.all(Radius.circular(12));
}

final ValueNotifier<ThemeMode> mode = ValueNotifier(ThemeMode.light);

ThemeData _theme(Brightness b) => ThemeData(
      useMaterial3: true,
      colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF6750A4), brightness: b),
    );

void main() => runApp(const DemoApp());

class DemoApp extends StatelessWidget {
  const DemoApp({super.key});

  @override
  Widget build(BuildContext context) => ValueListenableBuilder<ThemeMode>(
        valueListenable: mode,
        builder: (_, m, __) => MaterialApp(
          theme: _theme(Brightness.light),
          darkTheme: _theme(Brightness.dark),
          themeMode: m,
          home: const Home(),
        ),
      );
}

class Home extends StatelessWidget {
  const Home({super.key});

  @override
  Widget build(BuildContext context) {
    final s = Theme.of(context).colorScheme;
    final pares = [
      ('primary', s.primary, s.onPrimary),
      ('primaryContainer', s.primaryContainer, s.onPrimaryContainer),
      ('secondaryContainer', s.secondaryContainer, s.onSecondaryContainer),
      ('surface', s.surface, s.onSurface),
      ('error', s.error, s.onError),
    ];
    return Scaffold(
      appBar: AppBar(
        title: const Text('Tokens + ColorScheme'),
        actions: [
          IconButton(
            icon: const Icon(Icons.brightness_6),
            onPressed: () => mode.value =
                mode.value == ThemeMode.light ? ThemeMode.dark : ThemeMode.light,
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(AppSpacing.md),
        children: [
          for (final (nome, fundo, texto) in pares)
            Container(
              margin: const EdgeInsets.only(bottom: AppSpacing.sm),
              padding: const EdgeInsets.all(AppSpacing.md),
              decoration: BoxDecoration(color: fundo, borderRadius: AppRadius.md),
              child: Text(nome, style: TextStyle(color: texto)),
            ),
        ],
      ),
    );
  }
}
```

**Como rodar:** `flutter create demo`, substitua `lib/main.dart` e execute `flutter run`.

**O que observar:** nenhuma cor está hardcoded nos widgets; ao tocar no ícone, todos os blocos trocam de par `fundo/texto` mantendo contraste, e espaçamentos/raios vêm só dos tokens.

---

## 2. AppColors como ThemeExtension

A maior sacada do sistema é usar `ThemeExtension` para expor cores customizadas que o `ColorScheme` do Material não cobre — como `bg`, `border`, `s1`, `s2` etc.

```dart
class AppColors extends ThemeExtension<AppColors> {
  const AppColors({
    required this.bg,
    required this.border,
    required this.s1,
    required this.s2,
    required this.primary,
    required this.primaryContent,
    required this.primaryContainer,
    required this.onPrimaryContainer,
    required this.secondary,
    required this.secondaryContent,
    required this.secondaryContainer,
    required this.onSecondaryContainer,
    required this.tertiary,
    required this.error,
    required this.errorContent,
    required this.onSurface,
  });

  final Color bg;
  final Color border;
  final Color s1;       // surface level 1
  final Color s2;       // surface level 2
  final Color primary;
  final Color primaryContent;
  final Color primaryContainer;
  final Color onPrimaryContainer;
  final Color secondary;
  final Color secondaryContent;
  final Color secondaryContainer;
  final Color onSecondaryContainer;
  final Color tertiary;
  final Color error;
  final Color errorContent;
  final Color onSurface;

  // instâncias prontas para light e dark
  static const light = AppColors(
    bg: Color(0xFFF5F5F5),
    border: Color(0xFFE0E0E0),
    s1: Color(0xFFFFFFFF),
    s2: Color(0xFFF0F0F0),
    primary: Color(0xFF6750A4),
    primaryContent: Color(0xFFFFFFFF),
    primaryContainer: Color(0xFFEADDFF),
    onPrimaryContainer: Color(0xFF21005D),
    secondary: Color(0xFF625B71),
    secondaryContent: Color(0xFFFFFFFF),
    secondaryContainer: Color(0xFFE8DEF8),
    onSecondaryContainer: Color(0xFF1D192B),
    tertiary: Color(0xFF7D5260),
    error: Color(0xFFB3261E),
    errorContent: Color(0xFFFFFFFF),
    onSurface: Color(0xFF1C1B1F),
  );

  static const dark = AppColors(
    bg: Color(0xFF1C1B1F),
    border: Color(0xFF3A3840),
    s1: Color(0xFF2B2930),
    s2: Color(0xFF36343B),
    primary: Color(0xFFD0BCFF),
    primaryContent: Color(0xFF381E72),
    primaryContainer: Color(0xFF4F378B),
    onPrimaryContainer: Color(0xFFEADDFF),
    secondary: Color(0xFFCCC2DC),
    secondaryContent: Color(0xFF332D41),
    secondaryContainer: Color(0xFF4A4458),
    onSecondaryContainer: Color(0xFFE8DEF8),
    tertiary: Color(0xFFEFB8C8),
    error: Color(0xFFF2B8B5),
    errorContent: Color(0xFF601410),
    onSurface: Color(0xFFE6E1E5),
  );

  @override
  AppColors copyWith({Color? bg, Color? border /* ... */}) {
    return AppColors(
      bg: bg ?? this.bg,
      border: border ?? this.border,
      s1: s1,
      s2: s2,
      primary: primary,
      primaryContent: primaryContent,
      primaryContainer: primaryContainer,
      onPrimaryContainer: onPrimaryContainer,
      secondary: secondary,
      secondaryContent: secondaryContent,
      secondaryContainer: secondaryContainer,
      onSecondaryContainer: onSecondaryContainer,
      tertiary: tertiary,
      error: error,
      errorContent: errorContent,
      onSurface: onSurface,
    );
  }

  @override
  AppColors lerp(AppColors? other, double t) {
    if (other is! AppColors) return this;
    return AppColors(
      bg: Color.lerp(bg, other.bg, t)!,
      border: Color.lerp(border, other.border, t)!,
      s1: Color.lerp(s1, other.s1, t)!,
      s2: Color.lerp(s2, other.s2, t)!,
      primary: Color.lerp(primary, other.primary, t)!,
      primaryContent: Color.lerp(primaryContent, other.primaryContent, t)!,
      primaryContainer: Color.lerp(primaryContainer, other.primaryContainer, t)!,
      onPrimaryContainer: Color.lerp(onPrimaryContainer, other.onPrimaryContainer, t)!,
      secondary: Color.lerp(secondary, other.secondary, t)!,
      secondaryContent: Color.lerp(secondaryContent, other.secondaryContent, t)!,
      secondaryContainer: Color.lerp(secondaryContainer, other.secondaryContainer, t)!,
      onSecondaryContainer: Color.lerp(onSecondaryContainer, other.onSecondaryContainer, t)!,
      tertiary: Color.lerp(tertiary, other.tertiary, t)!,
      error: Color.lerp(error, other.error, t)!,
      errorContent: Color.lerp(errorContent, other.errorContent, t)!,
      onSurface: Color.lerp(onSurface, other.onSurface, t)!,
    );
  }
}
```

> `lerp` é o que permite animações suaves ao trocar de tema em runtime.

### Mini-projeto: ThemeExtension com cores de status

**Objetivo:** complementar o `ColorScheme` com cores que ele não tem (`success`, `warning`), via uma `ThemeExtension` enxuta com `copyWith` e `lerp`.

```dart
import 'package:flutter/material.dart';

class StatusColors extends ThemeExtension<StatusColors> {
  const StatusColors({required this.success, required this.warning});
  final Color success;
  final Color warning;

  static const light = StatusColors(success: Color(0xFF2E7D32), warning: Color(0xFFED6C02));
  static const dark = StatusColors(success: Color(0xFF81C784), warning: Color(0xFFFFB74D));

  @override
  StatusColors copyWith({Color? success, Color? warning}) =>
      StatusColors(success: success ?? this.success, warning: warning ?? this.warning);

  @override
  StatusColors lerp(StatusColors? other, double t) => other == null
      ? this
      : StatusColors(
          success: Color.lerp(success, other.success, t)!,
          warning: Color.lerp(warning, other.warning, t)!,
        );
}

void main() => runApp(const DemoApp());

class DemoApp extends StatelessWidget {
  const DemoApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
        theme: ThemeData(
          colorScheme: ColorScheme.fromSeed(seedColor: Colors.indigo),
          extensions: const [StatusColors.light],
        ),
        darkTheme: ThemeData(
          colorScheme: ColorScheme.fromSeed(seedColor: Colors.indigo, brightness: Brightness.dark),
          extensions: const [StatusColors.dark],
        ),
        themeMode: ThemeMode.system,
        home: const Home(),
      );
}

class Home extends StatelessWidget {
  const Home({super.key});

  @override
  Widget build(BuildContext context) {
    final status = Theme.of(context).extension<StatusColors>()!;
    return Scaffold(
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Chip(avatar: Icon(Icons.check_circle, color: status.success), label: const Text('Sincronizado')),
            Chip(avatar: Icon(Icons.warning, color: status.warning), label: const Text('Pendente')),
          ],
        ),
      ),
    );
  }
}
```

**Como rodar:** `flutter run` e alterne o tema do sistema (ou do emulador) entre claro e escuro.

**O que observar:** os ícones mudam de tom entre os modos sem nenhum `if (isDark)` no widget; `extension<StatusColors>()` devolve a instância registrada no tema ativo.

---

## 3. AppTextStyles

Estilos de texto são **estáticos** — não mudam com o modo claro/escuro. A cor é omitida aqui de propósito: o `TextTheme` herda `onSurface` do `ColorScheme`.

```dart
abstract final class AppTextStyles {
  static const TextStyle display = TextStyle(
    fontSize: 32,
    fontWeight: FontWeight.w700,
    height: 1.2,
    letterSpacing: -0.5,
  );

  static const TextStyle header = TextStyle(
    fontSize: 24,
    fontWeight: FontWeight.w700,
    height: 1.3,
  );

  static const TextStyle headerSub = TextStyle(
    fontSize: 20,
    fontWeight: FontWeight.w600,
    height: 1.3,
  );

  static const TextStyle title = TextStyle(
    fontSize: 18,
    fontWeight: FontWeight.w600,
    height: 1.4,
  );

  static const TextStyle cardTitle = TextStyle(
    fontSize: 16,
    fontWeight: FontWeight.w600,
    height: 1.4,
  );

  static const TextStyle body = TextStyle(
    fontSize: 14,
    fontWeight: FontWeight.w400,
    height: 1.5,
  );

  static const TextStyle monoLabel = TextStyle(
    fontSize: 12,
    fontWeight: FontWeight.w500,
    fontFamily: 'JetBrains Mono', // ou qualquer mono
    letterSpacing: 0.4,
  );
}
```

### Mini-projeto: Escala tipográfica navegável

**Objetivo:** visualizar cada slot do `TextTheme` ao lado do estilo que o alimenta, usando uma `AppTextStyles` mínima.

```dart
import 'package:flutter/material.dart';

abstract final class AppTextStyles {
  static const display = TextStyle(fontSize: 32, fontWeight: FontWeight.w700, height: 1.2);
  static const header = TextStyle(fontSize: 24, fontWeight: FontWeight.w700, height: 1.3);
  static const title = TextStyle(fontSize: 18, fontWeight: FontWeight.w600, height: 1.4);
  static const body = TextStyle(fontSize: 14, fontWeight: FontWeight.w400, height: 1.5);
  static const label = TextStyle(fontSize: 12, fontWeight: FontWeight.w500, letterSpacing: 0.4);
}

void main() => runApp(
      MaterialApp(
        theme: ThemeData(
          useMaterial3: true,
          colorScheme: ColorScheme.fromSeed(seedColor: Colors.teal),
          textTheme: const TextTheme(
            displayLarge: AppTextStyles.display,
            headlineLarge: AppTextStyles.header,
            titleLarge: AppTextStyles.title,
            bodyMedium: AppTextStyles.body,
            labelSmall: AppTextStyles.label,
          ),
        ),
        home: const TypeScale(),
      ),
    );

class TypeScale extends StatelessWidget {
  const TypeScale({super.key});

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    final slots = [
      ('displayLarge', t.displayLarge),
      ('headlineLarge', t.headlineLarge),
      ('titleLarge', t.titleLarge),
      ('bodyMedium', t.bodyMedium),
      ('labelSmall', t.labelSmall),
    ];
    return Scaffold(
      appBar: AppBar(title: const Text('Escala tipográfica')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          for (final (nome, estilo) in slots)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: Text('$nome · ${estilo?.fontSize?.toInt()}px', style: estilo),
            ),
        ],
      ),
    );
  }
}
```

**Como rodar:** `flutter run`.

**O que observar:** a cor dos textos vem do `ColorScheme` (não está nos estilos); troque o `fontSize` em `AppTextStyles.title` e veja o slot `titleLarge` mudar sem tocar na tela.

---

## 4. AppTheme: montando o ThemeData

Com os blocos acima prontos, o `AppTheme` apenas os orquestra. O padrão é ter dois métodos estáticos: `light()` e `dark()`.

```dart
abstract final class AppTheme {
  static ThemeData light() {
    const colors = AppColors.light;

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      scaffoldBackgroundColor: colors.bg,
      fontFamily: 'DM Sans',
      colorScheme: ColorScheme.light(
        primary: colors.primary,
        onPrimary: colors.primaryContent,
        primaryContainer: colors.primaryContainer,
        onPrimaryContainer: colors.onPrimaryContainer,
        secondary: colors.secondary,
        onSecondary: colors.secondaryContent,
        secondaryContainer: colors.secondaryContainer,
        onSecondaryContainer: colors.onSecondaryContainer,
        tertiary: colors.tertiary,
        error: colors.error,
        onError: colors.errorContent,
        surface: colors.s1,
        onSurface: colors.onSurface,
      ),
      extensions: const [AppColors.light], // registra a extensão
      textTheme: TextTheme(
        displayLarge: AppTextStyles.display,
        headlineLarge: AppTextStyles.header,
        headlineMedium: AppTextStyles.headerSub,
        titleLarge: AppTextStyles.title,
        titleMedium: AppTextStyles.cardTitle,
        bodyMedium: AppTextStyles.body,
        labelSmall: AppTextStyles.monoLabel,
      ),
      cardTheme: CardThemeData(
        color: colors.s1,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: AppRadius.lgRadius,
          side: BorderSide(color: colors.border),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: colors.s1,
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        border: OutlineInputBorder(
          borderRadius: AppRadius.smRadius,
          borderSide: BorderSide(color: colors.border, width: 1.5),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: AppRadius.smRadius,
          borderSide: BorderSide(color: colors.border, width: 1.5),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: AppRadius.smRadius,
          borderSide: BorderSide(color: colors.primary, width: 1.5),
        ),
      ),
    );
  }

  static ThemeData dark() {
    const colors = AppColors.dark;

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: colors.bg,
      fontFamily: 'DM Sans',
      colorScheme: ColorScheme.dark(
        primary: colors.primary,
        onPrimary: colors.primaryContent,
        primaryContainer: colors.primaryContainer,
        onPrimaryContainer: colors.onPrimaryContainer,
        secondary: colors.secondary,
        onSecondary: colors.secondaryContent,
        secondaryContainer: colors.secondaryContainer,
        onSecondaryContainer: colors.onSecondaryContainer,
        tertiary: colors.tertiary,
        error: colors.error,
        onError: colors.errorContent,
        surface: colors.s1,
        onSurface: colors.onSurface,
      ),
      extensions: const [AppColors.dark],
      textTheme: TextTheme(/* mesmo que light */),
    );
  }
}
```

### Mini-projeto: Botão e card tematizados

**Objetivo:** centralizar a aparência de `FilledButton` e `Card` no tema, de modo que os widgets de tela fiquem sem estilo local.

```dart
import 'package:flutter/material.dart';

void main() => runApp(const DemoApp());

class DemoApp extends StatelessWidget {
  const DemoApp({super.key});

  ThemeData _theme(Brightness b) {
    final scheme = ColorScheme.fromSeed(seedColor: const Color(0xFF6750A4), brightness: b);
    const radius = BorderRadius.all(Radius.circular(16));
    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      cardTheme: CardThemeData(
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(borderRadius: radius, side: BorderSide(color: scheme.outlineVariant)),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          minimumSize: const Size.fromHeight(48),
          shape: const RoundedRectangleBorder(borderRadius: radius),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) => MaterialApp(
        theme: _theme(Brightness.light),
        darkTheme: _theme(Brightness.dark),
        home: Scaffold(
          appBar: AppBar(title: const Text('Componentes')),
          body: const Padding(padding: EdgeInsets.all(16), child: PlanCard()),
        ),
      );
}

class PlanCard extends StatelessWidget {
  const PlanCard({super.key});

  @override
  Widget build(BuildContext context) => Card(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Plano Pro', style: Theme.of(context).textTheme.titleLarge),
              const SizedBox(height: 8),
              const Text('Projetos ilimitados e suporte prioritário.'),
              const SizedBox(height: 16),
              FilledButton(onPressed: () {}, child: const Text('Assinar')),
            ],
          ),
        ),
      );
}
```

**Como rodar:** `flutter run`.

**O que observar:** `PlanCard` não define cor, borda nem raio; mude o `radius` em `_theme` e todos os `Card`/`FilledButton` do app acompanham.

---

## 5. Registrando no MaterialApp

```dart
MaterialApp(
  theme: AppTheme.light(),
  darkTheme: AppTheme.dark(),
  themeMode: ThemeMode.system, // ou .light / .dark / controlado por state
  home: const HomePage(),
);
```

Para controlar o modo via estado (ex: botão de toggle), use um `ValueNotifier<ThemeMode>` ou qualquer gerenciador de estado e passe o valor para `themeMode`.

---

## 6. Consumindo o tema nos widgets

### ColorScheme (cores semânticas do Material)

```dart
final scheme = Theme.of(context).colorScheme;

Container(color: scheme.primaryContainer)
Text('Olá', style: TextStyle(color: scheme.onPrimary))
```

### AppColors (suas cores customizadas)

```dart
final colors = Theme.of(context).extension<AppColors>()!;

Container(
  color: colors.s2,
  decoration: BoxDecoration(border: Border.all(color: colors.border)),
)
```

### TextTheme

```dart
Text('Título', style: Theme.of(context).textTheme.titleLarge)
Text('Corpo', style: Theme.of(context).textTheme.bodyMedium)
```

---

## 7. Mapeamento TextTheme → slots do Material

| Slot | Uso semântico | No seu código |
|---|---|---|
| `displayLarge` | Números grandes, hero text | `AppTextStyles.display` |
| `headlineLarge` | Títulos de página | `AppTextStyles.header` |
| `headlineMedium` | Subtítulos de seção | `AppTextStyles.headerSub` |
| `titleLarge` | AppBar title, dialog title | `AppTextStyles.title` |
| `titleMedium` | List tile title, card title | `AppTextStyles.cardTitle` |
| `bodyMedium` | Texto padrão de conteúdo | `AppTextStyles.body` |
| `labelSmall` | Chips, badges, labels mono | `AppTextStyles.monoLabel` |

---

## 8. Projeto: Galeria de componentes com design system próprio

**Objetivo:** montar um mini design system (tokens, cores, tema, componente próprio) e uma tela de galeria que exibe tudo em light e dark, útil como "storybook" do app.

Estrutura de pastas:

```
lib/
├── main.dart
├── core/theme/
│   ├── tokens.dart          # AppSpacing, AppRadius
│   ├── app_colors.dart      # ThemeExtension (success)
│   └── app_theme.dart       # light() e dark()
├── widgets/
│   └── app_badge.dart       # componente do design system
└── gallery/
    └── gallery_page.dart    # tela de demonstração
```

```dart
// lib/core/theme/tokens.dart
import 'package:flutter/material.dart';

abstract final class AppSpacing {
  static const double sm = 8, md = 16, lg = 24;
}

abstract final class AppRadius {
  static const BorderRadius sm = BorderRadius.all(Radius.circular(8));
  static const BorderRadius lg = BorderRadius.all(Radius.circular(16));
  static const BorderRadius pill = BorderRadius.all(Radius.circular(999));
}
```

```dart
// lib/core/theme/app_colors.dart
import 'package:flutter/material.dart';

class AppColors extends ThemeExtension<AppColors> {
  const AppColors({required this.success, required this.onSuccess});
  final Color success;
  final Color onSuccess;

  static const light = AppColors(success: Color(0xFF2E7D32), onSuccess: Colors.white);
  static const dark = AppColors(success: Color(0xFF81C784), onSuccess: Color(0xFF0B2E0E));

  @override
  AppColors copyWith({Color? success, Color? onSuccess}) =>
      AppColors(success: success ?? this.success, onSuccess: onSuccess ?? this.onSuccess);

  @override
  AppColors lerp(AppColors? other, double t) => other == null
      ? this
      : AppColors(
          success: Color.lerp(success, other.success, t)!,
          onSuccess: Color.lerp(onSuccess, other.onSuccess, t)!,
        );
}
```

```dart
// lib/core/theme/app_theme.dart
import 'package:flutter/material.dart';
import 'app_colors.dart';
import 'tokens.dart';

abstract final class AppTheme {
  static ThemeData light() => _build(Brightness.light, AppColors.light);
  static ThemeData dark() => _build(Brightness.dark, AppColors.dark);

  static ThemeData _build(Brightness b, AppColors colors) {
    final scheme = ColorScheme.fromSeed(seedColor: const Color(0xFF3F51B5), brightness: b);
    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      extensions: [colors],
      cardTheme: CardThemeData(
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: AppRadius.lg,
          side: BorderSide(color: scheme.outlineVariant),
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          shape: const RoundedRectangleBorder(borderRadius: AppRadius.sm),
        ),
      ),
      inputDecorationTheme: const InputDecorationTheme(
        border: OutlineInputBorder(borderRadius: AppRadius.sm),
      ),
    );
  }
}
```

```dart
// lib/widgets/app_badge.dart
import 'package:flutter/material.dart';
import '../core/theme/app_colors.dart';
import '../core/theme/tokens.dart';

enum BadgeKind { neutral, success, error }

class AppBadge extends StatelessWidget {
  const AppBadge(this.label, {super.key, this.kind = BadgeKind.neutral});
  final String label;
  final BadgeKind kind;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    final colors = Theme.of(context).extension<AppColors>()!;
    final (bg, fg) = switch (kind) {
      BadgeKind.neutral => (scheme.secondaryContainer, scheme.onSecondaryContainer),
      BadgeKind.success => (colors.success, colors.onSuccess),
      BadgeKind.error => (scheme.error, scheme.onError),
    };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md, vertical: 4),
      decoration: BoxDecoration(color: bg, borderRadius: AppRadius.pill),
      child: Text(label, style: Theme.of(context).textTheme.labelMedium?.copyWith(color: fg)),
    );
  }
}
```

```dart
// lib/gallery/gallery_page.dart
import 'package:flutter/material.dart';
import '../core/theme/tokens.dart';
import '../widgets/app_badge.dart';

class GalleryPage extends StatelessWidget {
  const GalleryPage({super.key, required this.mode});
  final ValueNotifier<ThemeMode> mode;

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return Scaffold(
      appBar: AppBar(
        title: const Text('Galeria'),
        actions: [
          IconButton(
            icon: const Icon(Icons.brightness_6),
            onPressed: () => mode.value =
                mode.value == ThemeMode.dark ? ThemeMode.light : ThemeMode.dark,
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(AppSpacing.md),
        children: [
          Text('Badges', style: t.titleLarge),
          const SizedBox(height: AppSpacing.sm),
          const Wrap(spacing: AppSpacing.sm, children: [
            AppBadge('Neutro'),
            AppBadge('Ok', kind: BadgeKind.success),
            AppBadge('Erro', kind: BadgeKind.error),
          ]),
          const SizedBox(height: AppSpacing.lg),
          Text('Botões e campos', style: t.titleLarge),
          const SizedBox(height: AppSpacing.sm),
          const TextField(decoration: InputDecoration(labelText: 'E-mail')),
          const SizedBox(height: AppSpacing.sm),
          FilledButton(onPressed: () {}, child: const Text('Enviar')),
          const SizedBox(height: AppSpacing.lg),
          Text('Card', style: t.titleLarge),
          const SizedBox(height: AppSpacing.sm),
          const Card(
            child: Padding(
              padding: EdgeInsets.all(AppSpacing.md),
              child: Text('Card sem estilo local: tudo vem do tema.'),
            ),
          ),
        ],
      ),
    );
  }
}
```

```dart
// lib/main.dart
import 'package:flutter/material.dart';
import 'core/theme/app_theme.dart';
import 'gallery/gallery_page.dart';

final mode = ValueNotifier(ThemeMode.system);

void main() => runApp(
      ValueListenableBuilder<ThemeMode>(
        valueListenable: mode,
        builder: (_, m, __) => MaterialApp(
          debugShowCheckedModeBanner: false,
          theme: AppTheme.light(),
          darkTheme: AppTheme.dark(),
          themeMode: m,
          home: GalleryPage(mode: mode),
        ),
      ),
    );
```

**Como rodar:** crie as pastas acima em um projeto novo (`flutter create galeria`), copie os arquivos e rode `flutter run`.

**O que observar:** nenhum widget da galeria usa `Color(...)` literal; `AppBadge` combina `ColorScheme` e `AppColors`; ao alternar o modo, tudo muda de uma vez. Para adicionar um novo componente ao design system, crie-o em `widgets/` e mostre-o na galeria, assim regressões visuais aparecem em um só lugar.

---

## 9. Dicas e armadilhas comuns

**Nunca hardcode cores nos widgets.** Sempre consuma via `Theme.of(context)` ou `AppColors`. Hardcodar quebra o dark mode silenciosamente.

**`surface` substituiu `background` no Material 3.** Se você ver `background` em código antigo, migre para `surface`.

**`abstract final class` vs `class` normal.** Usar `abstract final` impede instanciação e herança acidental — ideal para classes utilitárias como `AppTheme` e `AppRadius`.

**`const` nas instâncias de extensão.** O `extensions: const [AppColors.light]` só funciona se `AppColors.light` for um `const`. Isso é uma vantagem de ter as instâncias como constantes estáticas na própria classe.

**Repita o `textTheme` no dark.** O `ThemeData.dark()` não herda o `textTheme` do `light()`. Se os estilos são os mesmos, extraia para uma função privada `_buildTextTheme()` e chame nos dois.

```dart
static TextTheme _textTheme() => const TextTheme(
  displayLarge: AppTextStyles.display,
  // ...
);

// nos dois métodos:
textTheme: _textTheme(),
```

**Componentes sem override ficam com o padrão do Material.** Só adicione `cardTheme`, `inputDecorationTheme`, `elevatedButtonTheme` etc. quando você realmente precisar divergir do padrão. Menos overrides = menos manutenção.
