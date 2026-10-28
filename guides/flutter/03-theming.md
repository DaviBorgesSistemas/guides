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

## 8. Dicas e armadilhas comuns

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

---

## 9. Projeto TaskFlow – Etapa 14: tema claro e escuro

### Objetivo e resultado

Até a etapa 13 o TaskFlow usava o tema padrão do Material e cores soltas nos widgets. Nesta etapa damos a ele um tema de verdade: Material 3 gerado de uma cor semente, com modo claro e escuro, mais uma `ThemeExtension` (`AppColors`) para as cores que o `ColorScheme` não cobre, como a cor de cada prioridade.

Ao final desta etapa o TaskFlow:

- tem um `ThemeData` claro e um escuro gerados com `ColorScheme.fromSeed`;
- segue o modo do sistema (`ThemeMode.system`);
- colore a prioridade das tarefas e o checkbox concluído via `AppColors`, com tons diferentes no claro e no escuro (contraste adequado nos dois);
- tem testes que provam que o tema registra a extensão e que o `TaskTile` troca de cor junto com o tema.

### Passo 1: AppColors como ThemeExtension

Arquivo `lib/app/theme.dart`. A classe é imutável, tem uma instância `light` e uma `dark` (constantes) e um método `forPriority` que traduz o domínio (`Priority`) em cor. `copyWith` e `lerp` são obrigatórios: o `lerp` é o que permite a animação suave ao trocar de tema.

```dart
@immutable
class AppColors extends ThemeExtension<AppColors> {
  const AppColors({
    required this.lowPriority,
    required this.mediumPriority,
    required this.highPriority,
    required this.success,
  });

  final Color lowPriority;
  final Color mediumPriority;
  final Color highPriority;
  final Color success;

  static const light = AppColors(
    lowPriority: Color(0xFF2E7D32),
    mediumPriority: Color(0xFFEF6C00),
    highPriority: Color(0xFFC62828),
    success: Color(0xFF2E7D32),
  );

  static const dark = AppColors(
    lowPriority: Color(0xFF81C784),
    mediumPriority: Color(0xFFFFB74D),
    highPriority: Color(0xFFEF9A9A),
    success: Color(0xFF81C784),
  );

  Color forPriority(Priority p) => switch (p) {
        Priority.low => lowPriority,
        Priority.medium => mediumPriority,
        Priority.high => highPriority,
      };

  // copyWith e lerp: veja o Apêndice A
}
```

Repare que no escuro os tons são mais claros (`0xFF81C784` em vez de `0xFF2E7D32`): um verde escuro sobre fundo escuro ficaria ilegível.

### Passo 2: buildTheme e um atalho no BuildContext

Um getter em `BuildContext` evita repetir `Theme.of(context).extension<AppColors>()!` em cada widget. A função `buildTheme` monta o `ThemeData` para um `Brightness` e registra a extensão certa.

```dart
extension AppThemeX on BuildContext {
  AppColors get appColors => Theme.of(this).extension<AppColors>()!;
}

ThemeData buildTheme(Brightness brightness) {
  return ThemeData(
    useMaterial3: true,
    colorScheme: ColorScheme.fromSeed(
      seedColor: Colors.indigo,
      brightness: brightness,
    ),
    extensions: [
      brightness == Brightness.light ? AppColors.light : AppColors.dark,
    ],
    inputDecorationTheme: const InputDecorationTheme(
      border: OutlineInputBorder(),
    ),
  );
}
```

### Passo 3: ligar no MaterialApp

Arquivo `lib/app/app.dart`: passamos os dois temas e deixamos o sistema escolher.

```dart
return MaterialApp.router(
  title: 'TaskFlow',
  theme: buildTheme(Brightness.light),
  darkTheme: buildTheme(Brightness.dark),
  themeMode: ThemeMode.system,
  routerConfig: ref.watch(routerProvider),
);
```

### Passo 4: consumir no TaskTile

No `TaskTile` trocamos qualquer cor fixa por `context.appColors`:

```dart
final colors = context.appColors;
// ...
leading: Checkbox(
  value: task.done,
  activeColor: colors.success,
  onChanged: (v) => onToggle(v ?? false),
),
// ...
subtitle: Text(
  'Prioridade ${task.priority.label}',
  style: TextStyle(color: colors.forPriority(task.priority)),
),
```

### Passo 5: testes

Arquivo `test/app/theme_test.dart`. O segundo teste monta o mesmo `TaskTile` nos dois temas e confere a cor do texto. O `pumpAndSettle` é necessário porque a troca de tema é animada (é o `lerp` em ação).

```dart
testWidgets('TaskTile colore a prioridade conforme o tema', (tester) async {
  await tester.pumpWidget(_tile(Brightness.light, Priority.high));
  var text = tester.widget<Text>(find.text('Prioridade Alta'));
  expect(text.style?.color, AppColors.light.highPriority);

  await tester.pumpWidget(_tile(Brightness.dark, Priority.high));
  await tester.pumpAndSettle(); // termina a animação do tema
  text = tester.widget<Text>(find.text('Prioridade Alta'));
  expect(text.style?.color, AppColors.dark.highPriority);
});
```

> **Verificação:** esta etapa passa em `flutter analyze` e `flutter test` (46 testes). Não foi inspecionada visualmente em aparelho: confira o contraste nos dois modos antes de publicar.

### O que aprendemos

- `ColorScheme.fromSeed` gera uma paleta Material 3 completa (claro e escuro) a partir de uma cor.
- `ThemeExtension` leva as cores do domínio para dentro do tema, com `copyWith` e `lerp`.
- Um getter em `BuildContext` torna o consumo curto e evita `!` espalhado.
- Nunca fixe cores nos widgets: as cores do tema trocam sozinhas com o modo.
- Para testar tema, monte o widget em um `MaterialApp` com o tema desejado e use `pumpAndSettle` após trocar.

Na etapa 15 (capítulo 4) o usuário passa a escolher o modo e a cor do app, e a escolha é salva.
