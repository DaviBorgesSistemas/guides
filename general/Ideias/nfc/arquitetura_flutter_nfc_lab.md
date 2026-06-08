# Arquitetura Flutter — NFC Lab Design System

Este documento organiza a base de arquitetura Flutter para o projeto **NFC Lab**, considerando os arquivos HTML enviados do design system, storybook e protótipo visual.

A proposta é separar corretamente:

- Temas;
- Fontes;
- Cores;
- Tipografia;
- Espaçamentos;
- Border radius;
- Sombras;
- Gradientes;
- Componentes reutilizáveis;
- Telas por feature.

---

## 1. Fontes do projeto

As fontes identificadas no design são:

### DM Sans

Fonte principal da interface.

Usar em:

- Títulos;
- Textos comuns;
- Botões;
- Cards;
- Menus;
- Labels visuais;
- Navegação.

### JetBrains Mono

Fonte secundária monoespaçada.

Usar em:

- Badges;
- Chips de status;
- Código;
- JSON;
- Versões;
- IDs técnicos;
- Informações como RSSI, MAC Address, status técnico etc.

### Material Icons

Usada para ícones.

No Flutter, pode ser utilizada diretamente com:

```dart
Icon(Icons.nfc)
Icon(Icons.bluetooth)
Icon(Icons.check_circle)
```

---

## 2. Fontes locais via pubspec.yaml

As fontes são embutidas como assets locais (sem dependência de `google_fonts` e sem requisição de rede em runtime). Os arquivos `.ttf` ficam em `assets/fonts/` e são declarados em `pubspec.yaml`:

```yaml
flutter:
  fonts:
    - family: DM Sans
      fonts:
        - asset: assets/fonts/DM_Sans/DMSans-Regular.ttf
        - asset: assets/fonts/DM_Sans/DMSans-Medium.ttf
          weight: 500
        - asset: assets/fonts/DM_Sans/DMSans-SemiBold.ttf
          weight: 600
        - asset: assets/fonts/DM_Sans/DMSans-Bold.ttf
          weight: 700
        - asset: assets/fonts/DM_Sans/DMSans-ExtraBold.ttf
          weight: 800
        - asset: assets/fonts/DM_Sans/DMSans-Italic.ttf
          style: italic
    - family: JetBrains Mono
      fonts:
        - asset: assets/fonts/JetBrains_Mono/JetBrainsMono-Regular.ttf
        - asset: assets/fonts/JetBrains_Mono/JetBrainsMono-Medium.ttf
          weight: 500
        - asset: assets/fonts/JetBrains_Mono/JetBrainsMono-SemiBold.ttf
          weight: 600
        - asset: assets/fonts/JetBrains_Mono/JetBrainsMono-Bold.ttf
          weight: 700
        - asset: assets/fonts/JetBrains_Mono/JetBrainsMono-Italic.ttf
          style: italic
```

Depois, use diretamente pelo nome da família:

```dart
TextStyle(fontFamily: 'DM Sans')
TextStyle(fontFamily: 'JetBrains Mono')
```

> Mantenha em `assets/fonts/` apenas os pesos efetivamente usados pelo design system (Regular, Medium, SemiBold, Bold, ExtraBold/—, Italic) — variantes ópticas (`_18pt`/`_24pt`/`_36pt`) e pesos extras (Black, ExtraLight, Light, Thin) não são necessários e devem ser removidos para reduzir o tamanho do app.

---

## 3. Estrutura de pastas recomendada

```txt
lib/
  main.dart

  app/
    app.dart
    routes/
      app_router.dart

  core/
    design_system/
      theme/
        app_theme.dart
        app_colors.dart
        app_text_styles.dart
        app_spacing.dart
        app_radius.dart
        app_shadows.dart
        app_gradients.dart
      extensions/
        context_theme_extension.dart
      widgets/
        app_button.dart
        app_card.dart
        app_badge.dart
        app_status_chip.dart
        app_input.dart
        app_bottom_nav_item.dart

  features/
    home/
      presentation/
        pages/
          home_page.dart
        widgets/
          home_hero.dart
          module_card.dart

    nfc/
      presentation/
        pages/
          nfc_page.dart
        widgets/
          nfc_scan_box.dart
          nfc_state_card.dart
          nfc_result_card.dart

    history/
      presentation/
        pages/
          history_page.dart

    ble/
      presentation/
        pages/
          ble_page.dart

    tools/
      presentation/
        pages/
          tools_page.dart
```

---

## 4. Regra de organização

Use a seguinte lógica:

```txt
Theme/tokens     -> core/design_system/theme
Componentes base -> core/design_system/widgets
Tela             -> features/*/presentation/pages
Widget específico-> features/*/presentation/widgets
Regra/estado     -> features/*/domain ou application
Integração NFC   -> features/nfc/data
```

Exemplos:

```txt
NfcScanBox é visual?
=> features/nfc/presentation/widgets

AppButton é genérico?
=> core/design_system/widgets

Cor primary?
=> core/design_system/theme/app_colors.dart

Função de ler tag NFC?
=> features/nfc/data/services/nfc_service.dart
```

---

# 5. Arquivos base do Design System

---

## 5.1 app_colors.dart

```dart
// lib/core/design_system/theme/app_colors.dart

import 'package:flutter/material.dart';

@immutable
class AppColors extends ThemeExtension<AppColors> {
  final Color bg;
  final Color s1;
  final Color s2;
  final Color s3;
  final Color s4;
  final Color border;
  final Color outline;

  final Color primary;
  final Color primaryContent;
  final Color primaryContainer;
  final Color onPrimaryContainer;

  final Color secondary;
  final Color secondaryContent;
  final Color secondaryContainer;
  final Color onSecondaryContainer;

  final Color tertiary;
  final Color tertiaryContent;
  final Color tertiaryContainer;
  final Color onTertiaryContainer;

  final Color error;
  final Color errorContent;
  final Color errorContainer;
  final Color onErrorContainer;

  final Color success;
  final Color successContent;
  final Color successContainer;
  final Color onSuccessContainer;

  final Color warning;
  final Color warningContent;
  final Color warningContainer;
  final Color onWarningContainer;

  final Color info;
  final Color infoContent;
  final Color infoContainer;
  final Color onInfoContainer;

  final Color onSurface;
  final Color onSurfaceVariant;

  const AppColors({
    required this.bg,
    required this.s1,
    required this.s2,
    required this.s3,
    required this.s4,
    required this.border,
    required this.outline,
    required this.primary,
    required this.primaryContent,
    required this.primaryContainer,
    required this.onPrimaryContainer,
    required this.secondary,
    required this.secondaryContent,
    required this.secondaryContainer,
    required this.onSecondaryContainer,
    required this.tertiary,
    required this.tertiaryContent,
    required this.tertiaryContainer,
    required this.onTertiaryContainer,
    required this.error,
    required this.errorContent,
    required this.errorContainer,
    required this.onErrorContainer,
    required this.success,
    required this.successContent,
    required this.successContainer,
    required this.onSuccessContainer,
    required this.warning,
    required this.warningContent,
    required this.warningContainer,
    required this.onWarningContainer,
    required this.info,
    required this.infoContent,
    required this.infoContainer,
    required this.onInfoContainer,
    required this.onSurface,
    required this.onSurfaceVariant,
  });

  static const light = AppColors(
    bg: Color(0xFFF0F6FF),
    s1: Color(0xFFFFFFFF),
    s2: Color(0xFFE8F1FD),
    s3: Color(0xFFD6E8FF),
    s4: Color(0xFFC2DCFF),
    border: Color(0xFFC0D4EE),
    outline: Color(0xFF8AAFD4),

    primary: Color(0xFF1A6FD4),
    primaryContent: Color(0xFFFFFFFF),
    primaryContainer: Color(0xFFD6E8FF),
    onPrimaryContainer: Color(0xFF003A80),

    secondary: Color(0xFF0A52A8),
    secondaryContent: Color(0xFFFFFFFF),
    secondaryContainer: Color(0xFFC2DCFF),
    onSecondaryContainer: Color(0xFF002F6E),

    tertiary: Color(0xFF0284C7),
    tertiaryContent: Color(0xFFFFFFFF),
    tertiaryContainer: Color(0xFFBAE6FD),
    onTertiaryContainer: Color(0xFF004A7A),

    error: Color(0xFFD4290A),
    errorContent: Color(0xFFFFFFFF),
    errorContainer: Color(0xFFFFE4DE),
    onErrorContainer: Color(0xFF7A1400),

    success: Color(0xFF0A7A3A),
    successContent: Color(0xFFFFFFFF),
    successContainer: Color(0xFFCCFCE6),
    onSuccessContainer: Color(0xFF004020),

    warning: Color(0xFFB45309),
    warningContent: Color(0xFFFFFFFF),
    warningContainer: Color(0xFFFEF3C7),
    onWarningContainer: Color(0xFF6B3000),

    info: Color(0xFF0284C7),
    infoContent: Color(0xFFFFFFFF),
    infoContainer: Color(0xFFBAE6FD),
    onInfoContainer: Color(0xFF004A7A),

    onSurface: Color(0xFF0A1929),
    onSurfaceVariant: Color(0xFF3D5A7A),
  );

  static const dark = AppColors(
    bg: Color(0xFF050D1A),
    s1: Color(0xFF0D1F35),
    s2: Color(0xFF122843),
    s3: Color(0xFF1A3355),
    s4: Color(0xFF213F6A),
    border: Color(0xFF2A4F7A),
    outline: Color(0xFF4A7AAA),

    primary: Color(0xFF60AAFF),
    primaryContent: Color(0xFF001A40),
    primaryContainer: Color(0xFF1A3F7A),
    onPrimaryContainer: Color(0xFFAAD4FF),

    secondary: Color(0xFF4A90E8),
    secondaryContent: Color(0xFF001230),
    secondaryContainer: Color(0xFF12305A),
    onSecondaryContainer: Color(0xFF90C4FF),

    tertiary: Color(0xFF38BFFF),
    tertiaryContent: Color(0xFF001830),
    tertiaryContainer: Color(0xFF003A5A),
    onTertiaryContainer: Color(0xFF7AD4FF),

    error: Color(0xFFFF8070),
    errorContent: Color(0xFF3A0A00),
    errorContainer: Color(0xFF5A1A0A),
    onErrorContainer: Color(0xFFFFB0A8),

    success: Color(0xFF40E090),
    successContent: Color(0xFF002A14),
    successContainer: Color(0xFF0A3A20),
    onSuccessContainer: Color(0xFF80F0B8),

    warning: Color(0xFFFFBA40),
    warningContent: Color(0xFF2A1200),
    warningContainer: Color(0xFF3A2200),
    onWarningContainer: Color(0xFFFFD888),

    info: Color(0xFF38BFFF),
    infoContent: Color(0xFF001830),
    infoContainer: Color(0xFF003A5A),
    onInfoContainer: Color(0xFF7AD4FF),

    onSurface: Color(0xFFD0E8FF),
    onSurfaceVariant: Color(0xFF7AAAD0),
  );

  @override
  AppColors copyWith() => this;

  @override
  AppColors lerp(ThemeExtension<AppColors>? other, double t) {
    return t < 0.5 ? this : other as AppColors;
  }
}
```

---

## 5.2 app_spacing.dart

```dart
// lib/core/design_system/theme/app_spacing.dart

abstract final class AppSpacing {
  static const double xxs = 4;
  static const double xs = 8;
  static const double sm = 10;
  static const double md = 12;
  static const double lg = 14;
  static const double xl = 16;
  static const double xxl = 20;
  static const double xxxl = 24;
  static const double huge = 32;
}
```

---

## 5.3 app_radius.dart

```dart
// lib/core/design_system/theme/app_radius.dart

import 'package:flutter/material.dart';

abstract final class AppRadius {
  static const double xs = 10;
  static const double sm = 14;
  static const double md = 18;
  static const double lg = 24;
  static const double xl = 50;

  static BorderRadius get xsRadius => BorderRadius.circular(xs);
  static BorderRadius get smRadius => BorderRadius.circular(sm);
  static BorderRadius get mdRadius => BorderRadius.circular(md);
  static BorderRadius get lgRadius => BorderRadius.circular(lg);
  static BorderRadius get pill => BorderRadius.circular(xl);
}
```

---

## 5.4 app_shadows.dart

```dart
// lib/core/design_system/theme/app_shadows.dart

import 'package:flutter/material.dart';

abstract final class AppShadows {
  static List<BoxShadow> light1 = [
    BoxShadow(
      color: const Color(0xFF1A6FD4).withOpacity(0.10),
      blurRadius: 8,
      offset: const Offset(0, 2),
    ),
    BoxShadow(
      color: Colors.black.withOpacity(0.06),
      blurRadius: 3,
      offset: const Offset(0, 1),
    ),
  ];

  static List<BoxShadow> light2 = [
    BoxShadow(
      color: const Color(0xFF1A6FD4).withOpacity(0.14),
      blurRadius: 16,
      offset: const Offset(0, 4),
    ),
    BoxShadow(
      color: Colors.black.withOpacity(0.08),
      blurRadius: 6,
      offset: const Offset(0, 2),
    ),
  ];

  static List<BoxShadow> light3 = [
    BoxShadow(
      color: const Color(0xFF1A6FD4).withOpacity(0.18),
      blurRadius: 32,
      offset: const Offset(0, 8),
    ),
    BoxShadow(
      color: Colors.black.withOpacity(0.10),
      blurRadius: 12,
      offset: const Offset(0, 4),
    ),
  ];

  static List<BoxShadow> dark1 = [
    BoxShadow(
      color: Colors.black.withOpacity(0.30),
      blurRadius: 8,
      offset: const Offset(0, 2),
    ),
  ];

  static List<BoxShadow> dark2 = [
    BoxShadow(
      color: Colors.black.withOpacity(0.40),
      blurRadius: 16,
      offset: const Offset(0, 4),
    ),
  ];

  static List<BoxShadow> dark3 = [
    BoxShadow(
      color: Colors.black.withOpacity(0.50),
      blurRadius: 32,
      offset: const Offset(0, 8),
    ),
  ];
}
```

---

## 5.5 app_gradients.dart

```dart
// lib/core/design_system/theme/app_gradients.dart

import 'package:flutter/material.dart';

abstract final class AppGradients {
  static const blue = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [
      Color(0xFF1A6FD4),
      Color(0xFF0A52A8),
      Color(0xFF0284C7),
    ],
  );

  static const blueSoft = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [
      Color(0xFF2480E8),
      Color(0xFF1460C0),
    ],
  );

  static const blueLight = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [
      Color(0xFFE8F4FF),
      Color(0xFFD0E8FF),
    ],
  );
}
```

---

## 5.6 app_text_styles.dart

```dart
// lib/core/design_system/theme/app_text_styles.dart

import 'package:flutter/material.dart';

abstract final class AppTextStyles {
  static const String _uiFamily = 'DM Sans';
  static const String _monoFamily = 'JetBrains Mono';

  static TextStyle get display => const TextStyle(
        fontFamily: _uiFamily,
        fontSize: 28,
        fontWeight: FontWeight.w700,
        letterSpacing: -0.28,
        height: 1.1,
      );

  static TextStyle get header => const TextStyle(
        fontFamily: _uiFamily,
        fontSize: 26,
        fontWeight: FontWeight.w700,
        letterSpacing: -0.52,
        height: 1.1,
      );

  static TextStyle get headerSub => const TextStyle(
        fontFamily: _uiFamily,
        fontSize: 22,
        fontWeight: FontWeight.w700,
        letterSpacing: -0.22,
        height: 1.1,
      );

  static TextStyle get title => const TextStyle(
        fontFamily: _uiFamily,
        fontSize: 20,
        fontWeight: FontWeight.w600,
        letterSpacing: -0.2,
      );

  static TextStyle get cardTitle => const TextStyle(
        fontFamily: _uiFamily,
        fontSize: 14,
        fontWeight: FontWeight.w600,
        letterSpacing: 0.14,
      );

  static TextStyle get body => const TextStyle(
        fontFamily: _uiFamily,
        fontSize: 13,
        fontWeight: FontWeight.w400,
        height: 1.5,
      );

  static TextStyle get caption => const TextStyle(
        fontFamily: _uiFamily,
        fontSize: 11,
        fontWeight: FontWeight.w400,
      );

  static TextStyle get button => const TextStyle(
        fontFamily: _uiFamily,
        fontSize: 14,
        fontWeight: FontWeight.w600,
        letterSpacing: 0.14,
      );

  static TextStyle get monoLabel => const TextStyle(
        fontFamily: _monoFamily,
        fontSize: 10,
        fontWeight: FontWeight.w500,
        letterSpacing: 1,
      );

  static TextStyle get monoBadge => const TextStyle(
        fontFamily: _monoFamily,
        fontSize: 10,
        fontWeight: FontWeight.w500,
        letterSpacing: 0.6,
      );

  static TextStyle get monoCode => const TextStyle(
        fontFamily: _monoFamily,
        fontSize: 11,
        fontWeight: FontWeight.w400,
        height: 1.8,
      );
}
```

---

## 5.7 app_theme.dart

```dart
// lib/core/design_system/theme/app_theme.dart

import 'package:flutter/material.dart';

import 'app_colors.dart';
import 'app_radius.dart';
import 'app_text_styles.dart';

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
      extensions: const [
        AppColors.light,
      ],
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
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 14,
          vertical: 12,
        ),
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
      extensions: const [
        AppColors.dark,
      ],
      textTheme: TextTheme(
        displayLarge: AppTextStyles.display,
        headlineLarge: AppTextStyles.header,
        headlineMedium: AppTextStyles.headerSub,
        titleLarge: AppTextStyles.title,
        titleMedium: AppTextStyles.cardTitle,
        bodyMedium: AppTextStyles.body,
        labelSmall: AppTextStyles.monoLabel,
      ),
    );
  }
}
```

---

## 5.8 context_theme_extension.dart

```dart
// lib/core/design_system/extensions/context_theme_extension.dart

import 'package:flutter/material.dart';

import '../theme/app_colors.dart';

extension ContextThemeExtension on BuildContext {
  ThemeData get theme => Theme.of(this);

  AppColors get colors {
    final extension = Theme.of(this).extension<AppColors>();
    assert(extension != null, 'AppColors não foi registrado no ThemeData.');
    return extension!;
  }

  TextTheme get text => Theme.of(this).textTheme;
}
```

Uso:

```dart
final colors = context.colors;

Container(
  color: colors.bg,
);
```

---

# 6. Arquivos principais do app

## 6.1 main.dart

```dart
// lib/main.dart

import 'package:flutter/material.dart';

import 'app/app.dart';

void main() {
  runApp(const App());
}
```

---

## 6.2 app.dart

```dart
// lib/app/app.dart

import 'package:flutter/material.dart';

import '../core/design_system/theme/app_theme.dart';
import '../features/home/presentation/pages/home_page.dart';

class App extends StatelessWidget {
  const App({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'NFC Lab',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light(),
      darkTheme: AppTheme.dark(),
      themeMode: ThemeMode.system,
      home: const HomePage(),
    );
  }
}
```

---

# 7. Componentes reutilizáveis

---

## 7.1 app_button.dart

```dart
// lib/core/design_system/widgets/app_button.dart

import 'package:flutter/material.dart';

import '../extensions/context_theme_extension.dart';
import '../theme/app_gradients.dart';
import '../theme/app_radius.dart';
import '../theme/app_spacing.dart';
import '../theme/app_text_styles.dart';

enum AppButtonVariant {
  primary,
  outlined,
  tonal,
}

class AppButton extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;
  final AppButtonVariant variant;
  final bool expanded;

  const AppButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.icon,
    this.variant = AppButtonVariant.primary,
    this.expanded = false,
  });

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;

    final isPrimary = variant == AppButtonVariant.primary;
    final isOutlined = variant == AppButtonVariant.outlined;
    final isDisabled = onPressed == null;

    Widget child = Row(
      mainAxisSize: expanded ? MainAxisSize.max : MainAxisSize.min,
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        if (icon != null) ...[
          Icon(icon, size: 18),
          const SizedBox(width: AppSpacing.xs),
        ],
        Text(label),
      ],
    );

    child = AnimatedOpacity(
      duration: const Duration(milliseconds: 150),
      opacity: isDisabled ? 0.38 : 1,
      child: child,
    );

    return GestureDetector(
      onTap: onPressed,
      child: Container(
        width: expanded ? double.infinity : null,
        padding: const EdgeInsets.symmetric(
          horizontal: 24,
          vertical: 13,
        ),
        decoration: BoxDecoration(
          gradient: isPrimary ? AppGradients.blue : null,
          color: variant == AppButtonVariant.tonal
              ? colors.primaryContainer
              : isOutlined
                  ? colors.s1
                  : null,
          borderRadius: AppRadius.pill,
          border: isOutlined
              ? Border.all(color: colors.border, width: 1.5)
              : null,
          boxShadow: isPrimary
              ? [
                  BoxShadow(
                    color: colors.primary.withOpacity(0.35),
                    blurRadius: 16,
                    offset: const Offset(0, 4),
                  ),
                ]
              : null,
        ),
        child: DefaultTextStyle(
          style: AppTextStyles.button.copyWith(
            color: isPrimary
                ? Colors.white
                : variant == AppButtonVariant.tonal
                    ? colors.primary
                    : colors.primary,
          ),
          child: IconTheme(
            data: IconThemeData(
              color: isPrimary ? Colors.white : colors.primary,
            ),
            child: child,
          ),
        ),
      ),
    );
  }
}
```

---

## 7.2 app_card.dart

```dart
// lib/core/design_system/widgets/app_card.dart

import 'package:flutter/material.dart';

import '../extensions/context_theme_extension.dart';
import '../theme/app_radius.dart';
import '../theme/app_shadows.dart';
import '../theme/app_spacing.dart';

class AppCard extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry? padding;
  final EdgeInsetsGeometry? margin;
  final VoidCallback? onTap;

  const AppCard({
    super.key,
    required this.child,
    this.padding,
    this.margin,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return GestureDetector(
      onTap: onTap,
      child: Container(
        margin: margin,
        padding: padding ?? const EdgeInsets.all(AppSpacing.xl),
        decoration: BoxDecoration(
          color: colors.s1,
          borderRadius: AppRadius.lgRadius,
          border: Border.all(color: colors.border),
          boxShadow: isDark ? AppShadows.dark1 : AppShadows.light1,
        ),
        child: child,
      ),
    );
  }
}
```

---

## 7.3 app_badge.dart

```dart
// lib/core/design_system/widgets/app_badge.dart

import 'package:flutter/material.dart';

import '../extensions/context_theme_extension.dart';
import '../theme/app_radius.dart';
import '../theme/app_spacing.dart';
import '../theme/app_text_styles.dart';

enum AppBadgeVariant {
  primary,
  secondary,
  info,
  success,
  warning,
  error,
}

class AppBadge extends StatelessWidget {
  final String label;
  final AppBadgeVariant variant;

  const AppBadge({
    super.key,
    required this.label,
    this.variant = AppBadgeVariant.primary,
  });

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;

    final pair = switch (variant) {
      AppBadgeVariant.primary => (
          colors.primaryContainer,
          colors.onPrimaryContainer,
        ),
      AppBadgeVariant.secondary => (
          colors.secondaryContainer,
          colors.onSecondaryContainer,
        ),
      AppBadgeVariant.info => (
          colors.infoContainer,
          colors.onInfoContainer,
        ),
      AppBadgeVariant.success => (
          colors.successContainer,
          colors.onSuccessContainer,
        ),
      AppBadgeVariant.warning => (
          colors.warningContainer,
          colors.onWarningContainer,
        ),
      AppBadgeVariant.error => (
          colors.errorContainer,
          colors.onErrorContainer,
        ),
    };

    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.sm,
        vertical: AppSpacing.xxs,
      ),
      decoration: BoxDecoration(
        color: pair.$1,
        borderRadius: AppRadius.pill,
      ),
      child: Text(
        label.toUpperCase(),
        style: AppTextStyles.monoBadge.copyWith(
          color: pair.$2,
          fontSize: 9,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}
```

---

# 8. Exemplo de tela Home

```dart
// lib/features/home/presentation/pages/home_page.dart

import 'package:flutter/material.dart';

import '../../../../core/design_system/extensions/context_theme_extension.dart';
import '../../../../core/design_system/theme/app_gradients.dart';
import '../../../../core/design_system/theme/app_radius.dart';
import '../../../../core/design_system/theme/app_spacing.dart';
import '../../../../core/design_system/widgets/app_badge.dart';
import '../../../../core/design_system/widgets/app_button.dart';
import '../../../../core/design_system/widgets/app_card.dart';

class HomePage extends StatelessWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;

    return Scaffold(
      backgroundColor: colors.bg,
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(AppSpacing.xl),
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'NFC Lab',
                  style: context.text.headlineLarge?.copyWith(
                    color: colors.onSurface,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const AppBadge(label: 'v5.0'),
              ],
            ),
            const SizedBox(height: AppSpacing.xl),

            Container(
              padding: const EdgeInsets.all(AppSpacing.xxl),
              decoration: BoxDecoration(
                gradient: AppGradients.blue,
                borderRadius: AppRadius.lgRadius,
              ),
              child: const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Todos os níveis prontos',
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 22,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  SizedBox(height: 8),
                  Text(
                    'NFC · BLE · Backend · Impressora',
                    style: TextStyle(
                      color: Colors.white70,
                      fontSize: 13,
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: AppSpacing.xl),

            AppCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Leitura NFC',
                    style: context.text.titleMedium?.copyWith(
                      color: colors.onSurface,
                    ),
                  ),
                  const SizedBox(height: AppSpacing.xs),
                  Text(
                    'Toque no botão abaixo e aproxime uma tag NFC.',
                    style: context.text.bodyMedium?.copyWith(
                      color: colors.onSurfaceVariant,
                    ),
                  ),
                  const SizedBox(height: AppSpacing.xl),
                  AppButton(
                    label: 'Iniciar leitura',
                    icon: Icons.nfc,
                    expanded: true,
                    onPressed: () {},
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
```

---

# 9. Ordem recomendada de implementação

Para montar o projeto sem bagunçar, implemente nesta ordem:

1. Criar a estrutura de pastas.
2. Declarar as fontes locais (`DM Sans`, `JetBrains Mono`) em `pubspec.yaml`.
3. Criar `AppColors`.
4. Criar `AppSpacing`.
5. Criar `AppRadius`.
6. Criar `AppShadows`.
7. Criar `AppGradients`.
8. Criar `AppTextStyles`.
9. Criar `AppTheme`.
10. Criar `ContextThemeExtension`.
11. Criar `AppButton`.
12. Criar `AppCard`.
13. Criar `AppBadge`.
14. Criar `AppStatusChip`.
15. Criar `AppInput`.
16. Criar `HomePage`.
17. Criar widgets específicos da Home.
18. Criar widgets específicos do NFC.
19. Criar telas BLE, History e Tools.
20. Só depois integrar serviços reais como NFC, BLE, Backend e Impressora.

---

# 10. Convenção recomendada

Evite usar cores diretamente nas telas, por exemplo:

```dart
Colors.blue
Color(0xFF1A6FD4)
```

Prefira sempre:

```dart
context.colors.primary
context.colors.bg
context.colors.successContainer
```

Evite usar espaçamentos soltos:

```dart
SizedBox(height: 17)
Padding(padding: EdgeInsets.all(13))
```

Prefira:

```dart
SizedBox(height: AppSpacing.xl)
Padding(padding: EdgeInsets.all(AppSpacing.xl))
```

Evite criar botões direto com estilo em cada tela.

Prefira:

```dart
AppButton(
  label: 'Iniciar leitura',
  icon: Icons.nfc,
  onPressed: () {},
)
```

---

# 11. Resumo final

A arquitetura recomendada centraliza todo o visual dentro de:

```txt
core/design_system
```

E separa as funcionalidades dentro de:

```txt
features
```

Assim, o projeto fica preparado para crescer mantendo consistência visual, reaproveitamento de componentes e facilidade para alterar tema, fonte, cores e estilos no futuro.
