# Arquitetura Flutter — NFC Lab Design System

Este documento organiza a base de arquitetura Flutter para o projeto **NFC Lab**, considerando os arquivos HTML enviados do design system, storybook e protótipo visual.

> **Atualizado para acompanhar o redesign "Royal Blue Glass" do protótipo (`nfc-lab.html`):**
> paleta inteiramente nova (primária Royal Blue `#4169E1`), cartões viraram vidro fosco
> (glassmorphism, `AppGlass` + `AppCard` com `BackdropFilter`), modo escuro e as outras 5
> paletas alternativas foram removidas (só existe uma paleta agora), o card de progresso saiu
> da Home, e a numeração dos níveis mudou (Base saiu da sequência, Sensores entrou como N8) —
> ver mapa completo em [§9](#9-ordem-recomendada-de-implementação). Ícones continuam Material
> Icons, sem mudança.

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
        app_glass.dart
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
        app_background.dart

  features/
    home/
      presentation/
        pages/
          home_page.dart
        widgets/
          module_card.dart

    nfc/                    # Nível 1
      presentation/
        pages/
          nfc_page.dart
        widgets/
          nfc_scan_box.dart
          nfc_state_card.dart
          nfc_result_card.dart

    ble/                    # Nível 2
      presentation/
        pages/
          ble_page.dart

    backend/                # Nível 3
      presentation/
        pages/
          backend_page.dart

    printer/                # Nível 4
      presentation/
        pages/
          printer_page.dart

    actions/                # Nível 5
      presentation/
        pages/
          actions_page.dart

    history/                # Nível 6
      presentation/
        pages/
          history_page.dart

    native/                 # Nível 7 — Platform Channel
      presentation/
        pages/
          native_page.dart

    sensors/                # Nível 8 — "app dentro do app"
      presentation/
        pages/
          sensors_hub_page.dart
          sensor_detail_page.dart
        widgets/
          sensor_tile.dart
          sensor_sparkline.dart

    device_info/            # tela irmã de sensors, acessada pelo hub
      presentation/
        pages/
          device_info_page.dart

    reports/                # central de impressão (cruza history/ble/printer/sensors)
      presentation/
        pages/
          reports_page.dart

    wifi/                   # Parte 2B — alternativa ao BLE
      presentation/
        pages/
          wifi_page.dart

    tools/                  # menu que agrupa backend/printer/native/wifi/sensors/reports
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
    bg: Color(0xFFEEF1FC),
    s1: Color(0xFFFFFFFF),
    s2: Color(0xFFE7EBFA),
    s3: Color(0xFFD8DFF6),
    s4: Color(0xFFC4CEF1),
    border: Color(0xFFCBD4F2),
    outline: Color(0xFF8FA0DE),

    primary: Color(0xFF4169E1),
    primaryContent: Color(0xFFFFFFFF),
    primaryContainer: Color(0xFFE1E7FE),
    onPrimaryContainer: Color(0xFF1A2C78),

    secondary: Color(0xFF6C63FF),
    secondaryContent: Color(0xFFFFFFFF),
    secondaryContainer: Color(0xFFE7E4FF),
    onSecondaryContainer: Color(0xFF2B2382),

    tertiary: Color(0xFF17B2E8),
    tertiaryContent: Color(0xFFFFFFFF),
    tertiaryContainer: Color(0xFFDAF2FD),
    onTertiaryContainer: Color(0xFF0A4B66),

    error: Color(0xFFF04438),
    errorContent: Color(0xFFFFFFFF),
    errorContainer: Color(0xFFFEE4E2),
    onErrorContainer: Color(0xFF7A271A),

    success: Color(0xFF12B76A),
    successContent: Color(0xFFFFFFFF),
    successContainer: Color(0xFFD1FADF),
    onSuccessContainer: Color(0xFF054F31),

    warning: Color(0xFFF79009),
    warningContent: Color(0xFFFFFFFF),
    warningContainer: Color(0xFFFEF0C7),
    onWarningContainer: Color(0xFF7A4504),

    info: Color(0xFF17B2E8),
    infoContent: Color(0xFFFFFFFF),
    infoContainer: Color(0xFFDAF2FD),
    onInfoContainer: Color(0xFF0A4B66),

    onSurface: Color(0xFF131A3A),
    onSurfaceVariant: Color(0xFF565F8A),
  );

  @override
  AppColors copyWith() => this;

  @override
  AppColors lerp(ThemeExtension<AppColors>? other, double t) {
    return t < 0.5 ? this : other as AppColors;
  }
}
```

> ⚠️ **Sem variante `dark` de propósito.** O protótipo removeu toda a troca de tema (inclusive
> modo escuro) — existe só esta paleta única, "Royal Blue Glass". Se um modo escuro real for
> desejado no futuro, ele precisa ser desenhado como um novo protótipo HTML antes de virar
> `AppColors`, em vez de inventado direto no Dart.

---

## 5.1.1 app_glass.dart — tokens do efeito vidro

O redesign trocou bordas sólidas por **glassmorphism**: cartões com fundo translúcido,
blur do que está atrás (`BackdropFilter`) e uma borda clara fininha para "ler" a borda do
vidro. Esses tokens não fazem parte de `AppColors` porque não mudam entre variantes de tema —
são uma característica do estilo visual em si.

```dart
// lib/core/design_system/theme/app_glass.dart

import 'package:flutter/material.dart';

abstract final class AppGlass {
  static const Color background = Color(0x85FFFFFF); // rgba(255,255,255,.52)
  static const Color backgroundHover = Color(0xB8FFFFFF); // rgba(255,255,255,.72)
  static const Color border = Color(0xBFFFFFFF); // rgba(255,255,255,.75)
  static const double blurSigma = 20;
  static const double saturationBoost = 1.6; // equivalente ao saturate(160%) do CSS
}
```

> `ImageFilter.blur` não tem um parâmetro de saturação direto — pra reproduzir o
> `saturate(160%)` do CSS é preciso um `ColorFilter` (matriz de saturação) combinado com o
> blur, ou aceitar só o blur (efeito visual já fica bem próximo). Ver `AppCard` abaixo.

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
      color: const Color(0xFF4169E1).withOpacity(0.14),
      blurRadius: 18,
      offset: const Offset(0, 4),
    ),
    BoxShadow(
      color: const Color(0xFF141E46).withOpacity(0.05),
      blurRadius: 4,
      offset: const Offset(0, 1),
    ),
  ];

  static List<BoxShadow> light2 = [
    BoxShadow(
      color: const Color(0xFF4169E1).withOpacity(0.18),
      blurRadius: 30,
      offset: const Offset(0, 10),
    ),
    BoxShadow(
      color: const Color(0xFF141E46).withOpacity(0.08),
      blurRadius: 10,
      offset: const Offset(0, 3),
    ),
  ];

  static List<BoxShadow> light3 = [
    BoxShadow(
      color: const Color(0xFF4169E1).withOpacity(0.22),
      blurRadius: 50,
      offset: const Offset(0, 20),
    ),
    BoxShadow(
      color: const Color(0xFF141E46).withOpacity(0.10),
      blurRadius: 18,
      offset: const Offset(0, 6),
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
      Color(0xFF4169E1),
      Color(0xFF6C63FF),
      Color(0xFF17B2E8),
    ],
  );

  static const blueSoft = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [
      Color(0xFF5C82E8),
      Color(0xFF6C63FF),
    ],
  );

  static const blueLight = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [
      Color(0xFFEEF1FE),
      Color(0xFFE7E4FF),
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
}
```

> `AppTheme` só expõe `light()` de propósito — não existe `dark()`. Antes de reintroduzir modo
> escuro, desenhe-o primeiro no protótipo HTML (era assim que os outros temas nasciam aqui).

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

import 'dart:ui';

import 'package:flutter/material.dart';

import '../extensions/context_theme_extension.dart';
import '../theme/app_glass.dart';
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
    return GestureDetector(
      onTap: onTap,
      child: Container(
        margin: margin,
        decoration: BoxDecoration(
          borderRadius: AppRadius.lgRadius,
          boxShadow: AppShadows.light1,
        ),
        // ClipRRect é obrigatório: sem ele o BackdropFilter borra a tela
        // inteira, não só a área do card.
        child: ClipRRect(
          borderRadius: AppRadius.lgRadius,
          child: BackdropFilter(
            filter: ImageFilter.blur(
              sigmaX: AppGlass.blurSigma,
              sigmaY: AppGlass.blurSigma,
            ),
            child: Container(
              padding: padding ?? const EdgeInsets.all(AppSpacing.xl),
              decoration: BoxDecoration(
                color: AppGlass.background,
                borderRadius: AppRadius.lgRadius,
                border: Border.all(color: AppGlass.border),
              ),
              child: child,
            ),
          ),
        ),
      ),
    );
  }
}
```

> **Por que o fundo por trás do card importa.** O efeito vidro só "lê" direito quando existe
> algo colorido atrás pra borrar — no protótipo isso é o gradiente com blobs desenhado no fundo
> da tela (ver `home_page.dart` / `AppScaffoldBackground` sugerido abaixo). Um `AppCard` sobre
> um `Scaffold` de cor sólida ainda funciona, mas fica com bem menos personalidade.
>
> **Performance:** `BackdropFilter` não é de graça — cada instância cria uma camada de
> composição própria. Em listas longas (ex.: `ListView` com muitos `AppCard`), prefira
> `ListView.builder` (constrói só o visível) em vez de `ListView` com todos os filhos prontos,
> e evite aninhar um `AppCard` dentro de outro.

### Fundo com blobs (equivalente ao `--bg` com radial-gradient do CSS)

```dart
// lib/core/design_system/widgets/app_background.dart

import 'package:flutter/material.dart';

class AppBackground extends StatelessWidget {
  final Widget child;
  const AppBackground({super.key, required this.child});

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        Positioned.fill(
          child: DecoratedBox(
            decoration: const BoxDecoration(color: Color(0xFFEEF1FC)),
            child: CustomPaint(painter: _BlobsPainter()),
          ),
        ),
        child,
      ],
    );
  }
}

class _BlobsPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    void blob(Offset center, double radius, Color color) {
      final paint = Paint()
        ..shader = RadialGradient(
          colors: [color.withOpacity(0.30), color.withOpacity(0)],
        ).createShader(Rect.fromCircle(center: center, radius: radius));
      canvas.drawCircle(center, radius, paint);
    }

    blob(Offset(size.width * .14, size.height * .10), size.width * .55, const Color(0xFF4169E1));
    blob(Offset(size.width * .92, size.height * .16), size.width * .55, const Color(0xFF6C63FF));
    blob(Offset(size.width * .10, size.height * .76), size.width * .55, const Color(0xFF17B2E8));
    blob(Offset(size.width * .90, size.height * .88), size.width * .55, const Color(0xFF4169E1));
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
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

> A partir do redesign, a Home não tem mais o card "Em progresso: X de Y níveis" — ele foi
> removido porque, uma vez que o app estivesse completo, uma barra de progresso não fazia mais
> sentido. No lugar dele, os **stat tiles** (Leituras / Tag Types / Devices) subiram pro topo,
> logo abaixo do header, funcionando como um resumo. O botão "DS" (Design System) também saiu
> do header — a tela de design system interna ficou só como referência sem link direto.

```dart
// lib/features/home/presentation/pages/home_page.dart

import 'package:flutter/material.dart';

import '../../../../core/design_system/extensions/context_theme_extension.dart';
import '../../../../core/design_system/theme/app_spacing.dart';
import '../../../../core/design_system/widgets/app_background.dart';
import '../../../../core/design_system/widgets/app_badge.dart';
import '../../../../core/design_system/widgets/app_card.dart';
import 'widgets/module_card.dart';
import 'widgets/stat_tile.dart';

class HomePage extends StatelessWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;

    return Scaffold(
      backgroundColor: Colors.transparent,
      body: AppBackground(
        child: SafeArea(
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
                  const AppBadge(label: 'v3.0.0'),
                ],
              ),
              const SizedBox(height: AppSpacing.xl),

              // Resumo (stats) — primeiro elemento visual, funciona como
              // um "cabeçalho de dados" antes da grade de níveis.
              Row(
                children: const [
                  Expanded(child: StatTile(value: '20', label: 'LEITURAS')),
                  SizedBox(width: AppSpacing.sm),
                  Expanded(child: StatTile(value: '5', label: 'TAG TYPES')),
                  SizedBox(width: AppSpacing.sm),
                  Expanded(child: StatTile(value: '4', label: 'DEVICES')),
                ],
              ),
              const SizedBox(height: AppSpacing.xl),

              Text(
                'ORDEM DE IMPLEMENTAÇÃO',
                style: context.text.labelSmall?.copyWith(
                  color: colors.onSurfaceVariant,
                  letterSpacing: 1.2,
                ),
              ),
              const SizedBox(height: AppSpacing.sm),

              // Grade 2 colunas, 8 módulos — N1 a N8 (ver mapeamento no §9).
              GridView.count(
                crossAxisCount: 2,
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                mainAxisSpacing: AppSpacing.sm,
                crossAxisSpacing: AppSpacing.sm,
                childAspectRatio: 0.92,
                children: const [
                  ModuleCard(level: 'N1', icon: Icons.nfc, title: 'NFC', subtitle: 'Read / Write\nNDEF tags', accent: ModuleAccent.primary),
                  ModuleCard(level: 'N2', icon: Icons.bluetooth, title: 'BLE', subtitle: 'Scanner BLE\nDispositivos por perto', accent: ModuleAccent.info),
                  ModuleCard(level: 'N3', icon: Icons.cloud, title: 'Backend', subtitle: 'NFC + API\nSupabase', accent: ModuleAccent.success),
                  ModuleCard(level: 'N4', icon: Icons.print, title: 'Impressora', subtitle: 'Térmica BT\nComprovante', accent: ModuleAccent.warning),
                  ModuleCard(level: 'N5', icon: Icons.bolt, title: 'Actions', subtitle: 'JSON parser\nExecutor', accent: ModuleAccent.primary),
                  ModuleCard(level: 'N6', icon: Icons.folder_open, title: 'Histórico', subtitle: 'Hive local\n16 eventos', accent: ModuleAccent.secondary),
                  ModuleCard(level: 'N7', icon: Icons.power, title: 'Nativo', subtitle: 'Platform\nChannel', accent: ModuleAccent.error),
                  ModuleCard(level: 'N8', icon: Icons.sensors, title: 'Sensores', subtitle: 'Acelerômetro\ne mais sensores', accent: ModuleAccent.tertiary),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
```

`StatTile` é só um `AppCard` compacto com número grande + label mono; `ModuleCard` é um
`AppCard` clicável com o badge de nível (`Nx`) no canto e um ícone tintado — ambos ficam em
`features/home/presentation/widgets/`.

---

# 9. Ordem recomendada de implementação

Para montar o projeto sem bagunçar, implemente nesta ordem:

1. Criar a estrutura de pastas.
2. Declarar as fontes locais (`DM Sans`, `JetBrains Mono`) em `pubspec.yaml`.
3. Criar `AppColors`.
4. Criar `AppGlass`.
5. Criar `AppSpacing`.
6. Criar `AppRadius`.
7. Criar `AppShadows`.
8. Criar `AppGradients`.
9. Criar `AppTextStyles`.
10. Criar `AppTheme`.
11. Criar `ContextThemeExtension`.
12. Criar `AppButton`.
13. Criar `AppCard` (e `AppBackground`, pro efeito vidro ter o que borrar).
14. Criar `AppBadge`.
15. Criar `AppStatusChip`.
16. Criar `AppInput`.
17. Criar `HomePage`.
18. Criar widgets específicos da Home.
19. Criar widgets específicos do NFC.
20. Criar telas BLE, Backend, Impressora, Actions, Histórico, Nativo, Sensores, Informações do
    Dispositivo, Relatórios e Tools.
21. Só depois integrar serviços reais como NFC, BLE, Backend, Impressora e Sensores.

### Mapa de níveis (app ↔ guia)

A numeração `Nx` usada nos badges da Home e nas seções `Nível X` do
`ESP32_Flutter_NFC_Guia_Completo.md` é a mesma agora — não existe mais divergência entre o
protótipo e o guia:

| Badge na Home | Feature | Nível no guia |
|---|---|---|
| — (sem card) | Base Flutter (setup inicial) | Seção 22 (fora da sequência numerada) |
| N1 | NFC | Nível 1 |
| N2 | BLE | Nível 2 |
| N3 | Backend | Nível 3 |
| N4 | Impressora | Nível 4 |
| N5 | Actions | Nível 5 |
| N6 | Histórico | Nível 6 |
| N7 | Nativo (Platform Channel) | Nível 7 |
| N8 | Sensores | Nível 8 |

---

# 10. Convenção recomendada

Evite usar cores diretamente nas telas, por exemplo:

```dart
Colors.blue
Color(0xFF4169E1)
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
