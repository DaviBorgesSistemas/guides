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
- [8. Boas práticas](#8-boas-práticas)
- [9. Checklist](#9-checklist)
- [10. Projeto TaskFlow – Etapa 15: o usuário escolhe o tema](#10-projeto-taskflow--etapa-15-o-usuário-escolhe-o-tema)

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

---

## 8. Boas práticas

- **Não interpole entre `ThemeFamily` diferentes.** `lerp` suave faz sentido entre light/dark da mesma família; entre famílias, troque de forma abrupta (efeito de "recriar" a tela é aceitável e mais previsível visualmente).
- **Sempre teste os 2×N combinações.** N famílias × 2 brightness = 2N combinações reais; um bug de contraste pode existir só em "Capri dark", por exemplo.
- **Limite as famílias disponíveis em produção.** Ofereça no `prod` só o que passou por revisão visual; use `dev`/`hml` para testar famílias novas antes de liberar.
- **Não acople `ThemeFamily` a `AppEnv`.** São enums separados — o flavor apenas filtra/define padrão, não determina o tema ativo.
- **Nomeie de forma que sobreviva a rebrand.** Evite nomes de cliente/campanha no enum (`ThemeFamily.clienteXPromo`); prefira nomes descritivos do design (`neoBrutalism`, `flat`) já que o enum é código, não configuração de marketing.

---

## 9. Checklist

- [ ] Existe um enum `ThemeFamily` com todas as famílias suportadas
- [ ] Cada família tem um par `light`/`dark` completo (`ThemePair`)
- [ ] `AppColors` e tokens de forma (`AppShapeTokens`) variam por família, registrados via `extensions: [...]`
- [ ] `ThemeController` (ou equivalente) mantém `family` e `mode` como estados independentes
- [ ] Escolha do usuário é persistida e recarregada no boot
- [ ] Flavor define a família padrão e o subconjunto de famílias disponível, sem forçar qual está ativa
- [ ] `prod` expõe só famílias aprovadas; `dev`/`hml` podem expor todas
- [ ] Transição entre famílias não tenta interpolar forma/sombra de maneira estranha

---

## 10. Projeto TaskFlow – Etapa 15: o usuário escolhe o tema

### Objetivo e resultado

Na etapa 14 o tema seguia só o sistema. Agora o usuário decide: escolhe entre claro, escuro ou sistema, e entre três famílias de cor, e a escolha sobrevive ao fechar o app. É uma versão enxuta da ideia deste capítulo (família + modo como eixos independentes); o eixo de flavor fica de fora.

Ao final desta etapa o TaskFlow:

- tem `Appearance`, um valor imutável com a família (`ThemeSeed`) e o modo (`ThemeMode`);
- guarda a escolha com `shared_preferences`, atrás de uma interface (`AppearanceStore`);
- expõe a escolha por um `Notifier` do Riverpod, e o `MaterialApp` reconstrói quando ela muda;
- tem, na tela Ajustes, um `SegmentedButton` de modo e `ChoiceChip`s de cor;
- é testado sem tocar o disco (store em memória).

### Passo 1: dependência

```bash
flutter pub add shared_preferences
```

### Passo 2: o modelo

Arquivo `lib/features/settings/domain/appearance.dart`. Cada `ThemeSeed` é uma família: um nome para exibir e uma cor semente. Os dois eixos (cor e modo) são independentes, como na seção 2.

```dart
enum ThemeSeed {
  indigo('Índigo', Colors.indigo),
  teal('Verde-água', Colors.teal),
  orange('Laranja', Colors.deepOrange);

  const ThemeSeed(this.label, this.color);

  final String label;
  final Color color;
}

@immutable
class Appearance {
  const Appearance({
    this.seed = ThemeSeed.indigo,
    this.mode = ThemeMode.system,
  });

  final ThemeSeed seed;
  final ThemeMode mode;

  Appearance copyWith({ThemeSeed? seed, ThemeMode? mode}) =>
      Appearance(seed: seed ?? this.seed, mode: mode ?? this.mode);

  @override
  bool operator ==(Object other) =>
      other is Appearance && other.seed == seed && other.mode == mode;

  @override
  int get hashCode => Object.hash(seed, mode);
}
```

O `==` importa: o `Notifier` só avisa a interface quando o valor realmente muda.

### Passo 3: persistência atrás de uma interface

Arquivo `lib/features/settings/data/appearance_store.dart`. Guardamos o `name` dos enums como texto; `asNameMap()[...]` devolve `null` para valor desconhecido (por exemplo, uma família removida numa versão futura), e o `??` cai no padrão em vez de quebrar.

```dart
abstract interface class AppearanceStore {
  Appearance load();
  Future<void> save(Appearance a);
}

class PrefsAppearanceStore implements AppearanceStore {
  const PrefsAppearanceStore(this._prefs);

  static const _seedKey = 'theme_seed';
  static const _modeKey = 'theme_mode';

  final SharedPreferences _prefs;

  @override
  Appearance load() => Appearance(
        seed: ThemeSeed.values.asNameMap()[_prefs.getString(_seedKey)] ??
            ThemeSeed.indigo,
        mode: ThemeMode.values.asNameMap()[_prefs.getString(_modeKey)] ??
            ThemeMode.system,
      );

  @override
  Future<void> save(Appearance a) async {
    await _prefs.setString(_seedKey, a.seed.name);
    await _prefs.setString(_modeKey, a.mode.name);
  }
}
```

### Passo 4: o Notifier

Arquivo `lib/features/settings/presentation/appearance_providers.dart`. `SharedPreferences.getInstance()` é assíncrono, mas `build()` do `Notifier` é síncrono. A solução é criar o store antes do `runApp` e injetá-lo por `override` (passo 5); o provider base lança erro de propósito para que esquecer o override falhe cedo.

```dart
final appearanceStoreProvider = Provider<AppearanceStore>(
  (ref) => throw UnimplementedError('Sobrescreva no ProviderScope'),
);

class AppearanceNotifier extends Notifier<Appearance> {
  @override
  Appearance build() => ref.watch(appearanceStoreProvider).load();

  void setSeed(ThemeSeed seed) => _update(state.copyWith(seed: seed));

  void setMode(ThemeMode mode) => _update(state.copyWith(mode: mode));

  void _update(Appearance next) {
    if (next == state) return;
    state = next;
    ref.read(appearanceStoreProvider).save(next);
  }
}

final appearanceProvider =
    NotifierProvider<AppearanceNotifier, Appearance>(AppearanceNotifier.new);
```

O estado muda na hora (interface instantânea) e a gravação acontece em seguida, sem bloquear.

### Passo 5: carregar antes do runApp

Arquivo `lib/main.dart`. Como o store já está pronto quando o app sobe, não há flash do tema errado (problema citado na seção 6).

```dart
Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final prefs = await SharedPreferences.getInstance();
  runApp(ProviderScope(
    overrides: [
      appearanceStoreProvider.overrideWithValue(PrefsAppearanceStore(prefs)),
    ],
    child: const TaskFlowApp(),
  ));
}
```

### Passo 6: buildTheme e MaterialApp usam a escolha

Em `lib/app/theme.dart`, `buildTheme` ganha o parâmetro `seed` (com padrão índigo, então a etapa 14 continua válida) e usa `seed.color` no `fromSeed`:

```dart
ThemeData buildTheme(
  Brightness brightness, {
  ThemeSeed seed = ThemeSeed.indigo,
}) {
  return ThemeData(
    useMaterial3: true,
    colorScheme: ColorScheme.fromSeed(
      seedColor: seed.color,
      brightness: brightness,
    ),
    // extensions e inputDecorationTheme como na etapa 14
  );
}
```

Em `lib/app/app.dart`, o `build` observa o provider; quando a escolha muda, o app inteiro reconstrói com o novo tema:

```dart
final appearance = ref.watch(appearanceProvider);
return MaterialApp.router(
  title: 'TaskFlow',
  theme: buildTheme(Brightness.light, seed: appearance.seed),
  darkTheme: buildTheme(Brightness.dark, seed: appearance.seed),
  themeMode: appearance.mode,
  routerConfig: ref.watch(routerProvider),
);
```

### Passo 7: o seletor em Ajustes

Em `lib/features/settings/presentation/settings_page.dart`, no topo da lista (o trecho completo está no Apêndice A):

```dart
SegmentedButton<ThemeMode>(
  segments: const [
    ButtonSegment(value: ThemeMode.system, label: Text('Sistema')),
    ButtonSegment(value: ThemeMode.light, label: Text('Claro')),
    ButtonSegment(value: ThemeMode.dark, label: Text('Escuro')),
  ],
  selected: {appearance.mode},
  onSelectionChanged: (s) => notifier.setMode(s.first),
),
Wrap(
  spacing: 8,
  children: [
    for (final seed in ThemeSeed.values)
      ChoiceChip(
        selected: seed == appearance.seed,
        onSelected: (_) => notifier.setSeed(seed),
        avatar: CircleAvatar(backgroundColor: seed.color),
        label: Text(seed.label),
      ),
  ],
),
```

### Passo 8: testes

Os testes de widget existentes passam a sobrescrever o store com `MemoryAppearanceStore` (em `test/support/fake_backend.dart`, já incluído em `testOverrides`), para não depender do disco. Em `test/features/appearance_test.dart`, testamos o store com `SharedPreferences.setMockInitialValues`, o valor inválido, o `Notifier` e o fato de cada semente gerar um esquema de cores diferente:

```dart
test('o notifier atualiza o estado e persiste', () {
  final store = MemoryAppearanceStore();
  final c = ProviderContainer(
    overrides: [appearanceStoreProvider.overrideWithValue(store)],
  );
  addTearDown(c.dispose);

  c.read(appearanceProvider.notifier)
    ..setSeed(ThemeSeed.orange)
    ..setMode(ThemeMode.light);

  expect(c.read(appearanceProvider).seed, ThemeSeed.orange);
  expect(store.value.mode, ThemeMode.light);
});
```

> **Honestidade sobre a verificação:** a etapa passa em `flutter analyze` e `flutter test` (50 testes), mas a tela de Ajustes não tem teste de widget e nada foi executado em aparelho. Confira visualmente a troca de modo e de cor, e que a escolha volta após fechar e reabrir o app.

### O que aprendemos

- Família de cor e modo claro/escuro são eixos independentes, e um valor imutável com `copyWith` e `==` os representa bem.
- Esconder o `SharedPreferences` atrás de uma interface permite testar sem disco.
- `SharedPreferences.getInstance()` assíncrono se resolve antes do `runApp`, injetando o resultado por `override`.
- Ler valores guardados com `asNameMap()` e `??` protege contra dados antigos ou inválidos.
- O `MaterialApp` reconstrói sozinho quando observa o provider.

### Fim do projeto

Com as etapas 14 e 15 o TaskFlow ganhou identidade visual própria, completando o roteiro de 15 etapas (veja a tabela no capítulo 35). O código final está nos Apêndices A e B.
