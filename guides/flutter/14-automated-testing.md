# Testes Automatizados no Flutter – Guia de Referência

## Índice

- [1. Princípios gerais de testes automatizados](#1-princípios-gerais-de-testes-automatizados)
- [2. Tipos de teste no Flutter](#2-tipos-de-teste-no-flutter)
- [3. Boas práticas específicas do Flutter](#3-boas-práticas-específicas-do-flutter)
- [4. Exemplos práticos](#4-exemplos-práticos)
  - [4.1 Teste de unidade](#41-teste-de-unidade)
  - [4.2 Teste de widget](#42-teste-de-widget)
  - [4.3 Teste de integração](#43-teste-de-integração)
- [5. Golden Tests](#5-golden-tests)
- [6. Firebase Test Lab](#6-firebase-test-lab)
- [7. Integração contínua (CI/CD)](#7-integração-contínua-cicd)
- [8. Projeto: Suite de testes de um app de carrinho](#8-projeto-suite-de-testes-de-um-app-de-carrinho)

---

## 1. Princípios gerais de testes automatizados

| Princípio | Descrição |
|---|---|
| **Confiabilidade** | Produz o mesmo resultado sempre que executado nas mesmas condições. Evite dependência de dados externos, horários ou ambientes instáveis. |
| **Repetibilidade** | Pode ser executado quantas vezes for necessário sem intervenção manual, inclusive em pipelines de CI/CD. |
| **Rapidez** | Deve ser rápido o suficiente para incentivar execução frequente. Divida por nível: unitários (rápidos) → integração (lentos). |
| **Isolamento** | Cada teste roda de forma independente, sem interferir nem depender de outros testes. Use mocks e fakes para dependências externas. |
| **Determinismo** | Dado o mesmo código, entrada e ambiente, o resultado é sempre o mesmo. Evite dados aleatórios não controlados e chamadas externas imprevisíveis. |
| **Legibilidade** | Um bom teste é documentação viva do comportamento esperado. Nomeie bem e use o padrão **Given → When → Then**. |
| **Manutenibilidade** | Fácil de atualizar conforme o sistema evolui. Evite testes acoplados à implementação interna. |
| **Cobertura significativa** | Cubra os casos relevantes de negócio, incluindo caminhos de erro. Não persiga 100% de cobertura como fim em si mesmo. |
| **Feedback rápido** | Mensagens de falha claras e informativas que indicam onde e por quê o teste falhou. |

---

## 2. Tipos de teste no Flutter

Flutter oferece três níveis de teste, cada um com propósito e custo distintos.

### Testes de unidade (Unit Tests)

- Testam funções, classes e lógica de negócio de forma isolada, sem dependências de UI ou framework.
- Alta velocidade de execução.
- Ideais para lógica pura: validações, cálculos, manipuladores de estado.

### Testes de widget (Widget Tests)

- Verificam aparência e comportamento de widgets individuais em ambiente simulado.
- Usam `WidgetTester` para renderizar, interagir e inspecionar a árvore de widgets.
- Testam interação, layout e estado visual sem precisar de um dispositivo real.

### Testes de integração (Integration / E2E Tests)

- Simulam o uso do app completo como um usuário real interagindo com a UI.
- Usam o pacote `integration_test`.
- Podem envolver dependências externas (rede, banco de dados local).
- Mais lentos; ideais para jornadas completas e fluxos críticos.

---

## 3. Boas práticas específicas do Flutter

- **`setUp` e `tearDown`:** inicialize variáveis e limpe o estado entre testes para garantir isolamento.
- **Mocks e fakes:** use `mockito` ou `mocktail` para simular repositórios, APIs e serviços externos.
- **`pumpAndSettle`:** aguarda animações e rebuilds antes de fazer asserções, evitando _flaky tests_.
- **State management:** teste a emissão de estados e transições (ex.: `bloc_test` para sequências de estados do Bloc).
- **Modularize o código:** separe lógica da UI para facilitar testes de unidade e widget.
- **Golden tests:** compare visualmente widgets para detectar regressões de layout.
- **Chaves semânticas:** use `Key('id')` nos widgets para localizá-los de forma estável nos testes.

Utilitários comuns: `testWidgets`, `expect`, `find`, `tap`, `pump`, `pumpWidget`, `pumpAndSettle`.

### Mini-projeto: Mocks com `mocktail`

**Objetivo:** testar um serviço de checkout isolando a API de frete, controlando respostas e verificando chamadas.

```bash
flutter pub add dev:mocktail
```

```dart
// lib/checkout_service.dart
abstract class FreteApi {
  Future<double> calcular(String cep);
}

class CheckoutService {
  CheckoutService(this._frete);
  final FreteApi _frete;

  Future<double> total(double subtotal, String cep) async {
    try {
      return subtotal + await _frete.calcular(cep);
    } on Exception {
      return subtotal + 30; // frete padrão se a API falhar
    }
  }
}
```

```dart
// test/checkout_service_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:my_app/checkout_service.dart';

class MockFreteApi extends Mock implements FreteApi {}

void main() {
  late MockFreteApi api;
  late CheckoutService service;

  setUp(() {
    api = MockFreteApi();
    service = CheckoutService(api);
  });

  test('soma o frete retornado pela API', () async {
    when(() => api.calcular('01001-000')).thenAnswer((_) async => 12.5);

    expect(await service.total(100, '01001-000'), 112.5);
    verify(() => api.calcular('01001-000')).called(1);
  });

  test('usa frete padrão quando a API falha', () async {
    when(() => api.calcular(any())).thenThrow(Exception('timeout'));

    expect(await service.total(100, '00000-000'), 130);
  });

  test('não consulta a API duas vezes para a mesma chamada', () async {
    when(() => api.calcular(any())).thenAnswer((_) async => 10);
    await service.total(50, '01001-000');

    verifyNever(() => api.calcular('99999-999'));
    verifyNoMoreInteractions(api);
  });
}
```

**Como rodar:** `flutter test test/checkout_service_test.dart`.

**O que observar:**
- `mocktail` não usa geração de código: `Mock` + `implements` basta; `when(() => ...)` recebe uma closure.
- Para argumentos de tipos próprios com `any()`, registre um fallback: `registerFallbackValue(MeuTipo());` em `setUpAll`.
- `verifyNoMoreInteractions` falha se o código chamar algo que o teste não previu, bom para detectar chamadas redundantes.

### Mini-projeto: Teste com `override` (Riverpod)

**Objetivo:** trocar a dependência real por um fake em um `ProviderScope`, sem alterar o código de produção. O mesmo princípio vale para Bloc (`bloc_test` + repositório mockado).

```bash
flutter pub add flutter_riverpod
```

```dart
// lib/produtos.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

abstract class ProdutosRepo {
  Future<List<String>> listar();
}

class ProdutosRepoHttp implements ProdutosRepo {
  @override
  Future<List<String>> listar() async => throw UnimplementedError('rede real');
}

final produtosRepoProvider = Provider<ProdutosRepo>((_) => ProdutosRepoHttp());
final produtosProvider =
    FutureProvider<List<String>>((ref) => ref.watch(produtosRepoProvider).listar());

class ProdutosPage extends ConsumerWidget {
  const ProdutosPage({super.key});
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return ref.watch(produtosProvider).when(
          loading: () => const CircularProgressIndicator(),
          error: (e, _) => Text('erro: $e'),
          data: (l) => ListView(children: [for (final n in l) ListTile(title: Text(n))]),
        );
  }
}
```

```dart
// test/produtos_test.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:my_app/produtos.dart';

class FakeRepo implements ProdutosRepo {
  FakeRepo(this.result);
  final Future<List<String>> Function() result;
  @override
  Future<List<String>> listar() => result();
}

Widget app(ProdutosRepo repo) => ProviderScope(
      overrides: [produtosRepoProvider.overrideWithValue(repo)],
      child: const MaterialApp(home: Scaffold(body: ProdutosPage())),
    );

void main() {
  testWidgets('mostra a lista do repositório', (tester) async {
    await tester.pumpWidget(app(FakeRepo(() async => ['Teclado', 'Mouse'])));
    expect(find.byType(CircularProgressIndicator), findsOneWidget);

    await tester.pumpAndSettle();
    expect(find.text('Teclado'), findsOneWidget);
    expect(find.text('Mouse'), findsOneWidget);
  });

  testWidgets('mostra o erro quando o repositório falha', (tester) async {
    await tester.pumpWidget(app(FakeRepo(() async => throw Exception('offline'))));
    await tester.pumpAndSettle();
    expect(find.textContaining('offline'), findsOneWidget);
  });

  test('provider sem UI, com container', () async {
    final c = ProviderContainer(overrides: [
      produtosRepoProvider.overrideWithValue(FakeRepo(() async => ['A'])),
    ]);
    addTearDown(c.dispose);

    expect(await c.read(produtosProvider.future), ['A']);
  });
}
```

**Como rodar:** `flutter test test/produtos_test.dart`.

**O que observar:**
- Nenhum teste toca na rede: o `override` troca o provider na raiz da árvore.
- `ProviderContainer` permite testar a lógica sem renderizar widgets (mais rápido); lembre de `addTearDown(c.dispose)`.
- O primeiro `pumpWidget` mostra o loading; só depois do `pumpAndSettle` o `Future` resolve.

---

## 4. Exemplos práticos

O cenário dos exemplos é uma aplicação de tarefas com campo de texto e botão para adicionar itens à lista.

### 4.1 Teste de unidade

Testa a lógica de `TaskManager` sem nenhuma dependência de UI.

```dart
// lib/task_manager.dart
class TaskManager {
  final List<String> _tasks = [];

  List<String> get tasks => List.unmodifiable(_tasks);

  void addTask(String task) {
    if (task.trim().isEmpty) throw ArgumentError('Task cannot be empty');
    _tasks.add(task.trim());
  }

  void clear() => _tasks.clear();
}
```

```dart
// test/task_manager_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:my_app/task_manager.dart';

void main() {
  group('TaskManager', () {
    late TaskManager manager;

    setUp(() {
      manager = TaskManager();
    });

    test('adiciona uma tarefa corretamente', () {
      manager.addTask('Estudar Flutter');
      expect(manager.tasks, contains('Estudar Flutter'));
    });

    test('lança erro ao adicionar tarefa vazia', () {
      expect(() => manager.addTask(' '), throwsArgumentError);
    });

    test('limpa todas as tarefas', () {
      manager.addTask('Item 1');
      manager.clear();
      expect(manager.tasks, isEmpty);
    });
  });
}
```

### Mini-projeto: Teste de unidade de uma função pura

**Objetivo:** cobrir regras de preço (formatação e desconto progressivo) com testes rápidos e tabulados. Esse arquivo é reaproveitado no projeto da seção 8.

```dart
// lib/preco.dart
String formatBRL(double v) => 'R\$ ${v.toStringAsFixed(2).replaceAll('.', ',')}';

/// 10% a partir de R$ 200, 5% a partir de R$ 100.
double calcularDesconto(double subtotal) {
  if (subtotal < 0) throw ArgumentError.value(subtotal, 'subtotal', 'negativo');
  if (subtotal >= 200) return subtotal * 0.10;
  if (subtotal >= 100) return subtotal * 0.05;
  return 0;
}
```

```dart
// test/preco_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:my_app/preco.dart';

void main() {
  group('calcularDesconto', () {
    const casos = {
      0.0: 0.0,
      99.99: 0.0,
      100.0: 5.0,    // limite inferior da faixa
      199.99: 9.9995,
      200.0: 20.0,   // limite da faixa seguinte
      1000.0: 100.0,
    };

    casos.forEach((subtotal, esperado) {
      test('subtotal $subtotal -> desconto $esperado', () {
        expect(calcularDesconto(subtotal), closeTo(esperado, 0.001));
      });
    });

    test('rejeita valor negativo', () {
      expect(() => calcularDesconto(-1), throwsArgumentError);
    });
  });

  test('formatBRL usa vírgula e duas casas', () {
    expect(formatBRL(5), 'R\$ 5,00');
    expect(formatBRL(1234.5), 'R\$ 1234,50');
  });
}
```

**Como rodar:** `flutter test test/preco_test.dart`.

**O que observar:**
- Foque nas **fronteiras** (99.99, 100, 199.99, 200): é onde os bugs de `>` versus `>=` aparecem.
- Use `closeTo` para `double`; nunca compare ponto flutuante com `equals`.
- Rodar leva milissegundos: não há widget, plataforma nem `async`.

### 4.2 Teste de widget

Testa a renderização e comportamento de `AddTaskWidget`.

```dart
// lib/add_task_widget.dart
import 'package:flutter/material.dart';

class AddTaskWidget extends StatefulWidget {
  final void Function(String) onAdd;
  const AddTaskWidget({super.key, required this.onAdd});

  @override
  State<AddTaskWidget> createState() => _AddTaskWidgetState();
}

class _AddTaskWidgetState extends State<AddTaskWidget> {
  final _controller = TextEditingController();

  void _submit() {
    final text = _controller.text;
    if (text.isNotEmpty) {
      widget.onAdd(text);
      _controller.clear();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        TextField(key: const Key('taskField'), controller: _controller),
        ElevatedButton(
          key: const Key('addButton'),
          onPressed: _submit,
          child: const Text('Adicionar'),
        ),
      ],
    );
  }
}
```

```dart
// test/add_task_widget_test.dart
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:my_app/add_task_widget.dart';

void main() {
  testWidgets('adiciona tarefa ao pressionar botão', (WidgetTester tester) async {
    String? result;

    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: AddTaskWidget(onAdd: (value) => result = value),
        ),
      ),
    );

    await tester.enterText(find.byKey(const Key('taskField')), 'Nova Tarefa');
    await tester.tap(find.byKey(const Key('addButton')));
    await tester.pump();

    expect(result, equals('Nova Tarefa'));
  });
}
```

### Mini-projeto: Widget test de um seletor de quantidade

**Objetivo:** exercitar `pumpWidget`, `find`, `tap` e `pump` em um widget com estado e limites.

```dart
// lib/quantity_stepper.dart
import 'package:flutter/material.dart';

class QuantityStepper extends StatefulWidget {
  const QuantityStepper({super.key, this.max = 3, this.onChanged});
  final int max;
  final ValueChanged<int>? onChanged;

  @override
  State<QuantityStepper> createState() => _QuantityStepperState();
}

class _QuantityStepperState extends State<QuantityStepper> {
  int _qty = 1;

  void _set(int v) {
    setState(() => _qty = v);
    widget.onChanged?.call(v);
  }

  @override
  Widget build(BuildContext context) => Row(mainAxisSize: MainAxisSize.min, children: [
        IconButton(
          key: const Key('minus'),
          icon: const Icon(Icons.remove),
          onPressed: _qty > 1 ? () => _set(_qty - 1) : null,
        ),
        Text('$_qty', key: const Key('qty')),
        IconButton(
          key: const Key('plus'),
          icon: const Icon(Icons.add),
          onPressed: _qty < widget.max ? () => _set(_qty + 1) : null,
        ),
      ]);
}
```

```dart
// test/quantity_stepper_test.dart
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:my_app/quantity_stepper.dart';

Widget host({int max = 3, ValueChanged<int>? onChanged}) => MaterialApp(
      home: Scaffold(body: QuantityStepper(max: max, onChanged: onChanged)),
    );

IconButton button(WidgetTester t, String key) =>
    t.widget<IconButton>(find.byKey(Key(key)));

void main() {
  testWidgets('começa em 1 e desabilita o botão menos', (tester) async {
    await tester.pumpWidget(host());

    expect(find.text('1'), findsOneWidget);
    expect(button(tester, 'minus').onPressed, isNull);
  });

  testWidgets('incrementa, notifica e respeita o máximo', (tester) async {
    final valores = <int>[];
    await tester.pumpWidget(host(max: 2, onChanged: valores.add));

    await tester.tap(find.byKey(const Key('plus')));
    await tester.pump(); // reconstrói após o setState

    expect(find.text('2'), findsOneWidget);
    expect(valores, [2]);
    expect(button(tester, 'plus').onPressed, isNull);
  });

  testWidgets('decrementa de volta', (tester) async {
    await tester.pumpWidget(host());
    await tester.tap(find.byKey(const Key('plus')));
    await tester.pump();
    await tester.tap(find.byKey(const Key('minus')));
    await tester.pump();

    expect(find.byKey(const Key('qty')), findsOneWidget);
    expect(find.text('1'), findsOneWidget);
  });
}
```

**Como rodar:** `flutter test test/quantity_stepper_test.dart`.

**O que observar:**
- Sem `pump()` após o `tap`, a árvore não reconstrói e o `expect` falha.
- Botão desabilitado = `onPressed == null`; é mais confiável que tentar tocar e ver nada acontecer.
- `find.text('1')` falharia se houvesse outro "1" na tela: por isso as `Key`s para os elementos importantes.

### 4.3 Teste de integração

Simula o uso completo do app. Requer o pacote `integration_test` no `pubspec.yaml`:

```yaml
dev_dependencies:
  flutter_test:
    sdk: flutter
  integration_test:
    sdk: flutter
```

```dart
// integration_test/app_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:my_app/main.dart' as app;

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('usuário adiciona tarefa e vê na lista', (WidgetTester tester) async {
    app.main();
    await tester.pumpAndSettle();

    await tester.enterText(find.byKey(const Key('taskField')), 'Tarefa Integração');
    await tester.tap(find.byKey(const Key('addButton')));
    await tester.pumpAndSettle();

    expect(find.text('Tarefa Integração'), findsOneWidget);
  });
}
```

Para executar:

```bash
flutter test integration_test/app_test.dart
```

### Mini-projeto: Integration test de um fluxo

**Objetivo:** rodar um fluxo completo (digitar, tocar, navegar, validar) em dispositivo/emulador. O app do exemplo é mínimo e vive no próprio arquivo, mas o padrão é igual ao de usar `app.main()`.

```dart
// integration_test/fluxo_test.dart
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';

class _LoginApp extends StatelessWidget {
  const _LoginApp();
  @override
  Widget build(BuildContext context) => MaterialApp(
        routes: {'/': (_) => const _Login(), '/home': (_) => const _Home()},
      );
}

class _Login extends StatelessWidget {
  const _Login();
  @override
  Widget build(BuildContext context) {
    final nome = TextEditingController();
    return Scaffold(
      body: Column(children: [
        TextField(key: const Key('nome'), controller: nome),
        FilledButton(
          key: const Key('entrar'),
          onPressed: () => Navigator.pushNamed(context, '/home', arguments: nome.text),
          child: const Text('Entrar'),
        ),
      ]),
    );
  }
}

class _Home extends StatelessWidget {
  const _Home();
  @override
  Widget build(BuildContext context) =>
      Scaffold(body: Center(child: Text('Bem-vindo, ${ModalRoute.of(context)!.settings.arguments}')));
}

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  group('fluxo de entrada', () {
    testWidgets('digita o nome, entra e vê a boas-vindas', (tester) async {
      await tester.pumpWidget(const _LoginApp());

      await tester.enterText(find.byKey(const Key('nome')), 'Ana');
      await tester.tap(find.byKey(const Key('entrar')));
      await tester.pumpAndSettle(); // espera a animação de rota

      expect(find.text('Bem-vindo, Ana'), findsOneWidget);
      expect(find.byKey(const Key('entrar')), findsNothing);
    });
  });
}
```

**Como rodar:** com um emulador/dispositivo conectado, `flutter test integration_test/fluxo_test.dart -d <id>` (liste com `flutter devices`). No Chrome use `flutter drive --driver=test_driver/integration_test.dart --target=integration_test/fluxo_test.dart -d chrome`.

**O que observar:**
- O teste roda no app real, na plataforma real: aparece na tela do dispositivo.
- `pumpAndSettle` é necessário após navegação; sem ele, a rota antiga ainda está na árvore.
- Prefira poucos fluxos críticos: cada teste de integração custa segundos a minutos.

---

## 5. Golden Tests

Golden tests comparam visualmente se um widget renderiza exatamente como esperado, sendo úteis para detectar regressões visuais.

### Widget de exemplo

```dart
// lib/task_card.dart
import 'package:flutter/material.dart';

class TaskCard extends StatelessWidget {
  final String title;
  final bool completed;

  const TaskCard({super.key, required this.title, required this.completed});

  @override
  Widget build(BuildContext context) {
    return Card(
      color: completed ? Colors.green[100] : Colors.white,
      child: ListTile(
        leading: Icon(
          completed ? Icons.check_circle : Icons.radio_button_unchecked,
          color: completed ? Colors.green : Colors.grey,
        ),
        title: Text(title),
      ),
    );
  }
}
```

### Teste golden

```dart
// test/task_card_golden_test.dart
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:my_app/task_card.dart';

void main() {
  testWidgets('TaskCard - visual incompleto', (WidgetTester tester) async {
    await tester.binding.setSurfaceSize(const Size(300, 100));
    await tester.pumpWidget(
      const MaterialApp(
        home: Center(child: TaskCard(title: 'Estudar Flutter', completed: false)),
      ),
    );

    await expectLater(
      find.byType(TaskCard),
      matchesGoldenFile('goldens/task_card_incompleto.png'),
    );
  });

  testWidgets('TaskCard - visual concluído', (WidgetTester tester) async {
    await tester.binding.setSurfaceSize(const Size(300, 100));
    await tester.pumpWidget(
      const MaterialApp(
        home: Center(child: TaskCard(title: 'Estudar Flutter', completed: true)),
      ),
    );

    await expectLater(
      find.byType(TaskCard),
      matchesGoldenFile('goldens/task_card_completo.png'),
    );
  });
}
```

### Fluxo de trabalho

```bash
# Gera as imagens de referência na primeira execução
flutter test --update-goldens

# Valida contra as imagens existentes
flutter test
```

Se o widget mudar, o teste falha mostrando as diferenças visuais.

**Dicas:**
- Defina tamanho de tela fixo com `setSurfaceSize` para consistência entre ambientes.
- Evite conteúdo dinâmico (datas, textos aleatórios) nos widgets testados.
- Organize os arquivos golden por componente/página.
- Integre no CI/CD para evitar que regressões visuais passem despercebidas.

### Mini-projeto: Golden test de um selo de preço

**Objetivo:** travar a aparência de um widget em dois estados e gerar as imagens de referência.

```dart
// lib/price_tag.dart
import 'package:flutter/material.dart';
import 'preco.dart';

class PriceTag extends StatelessWidget {
  const PriceTag({super.key, required this.price, this.promo = false});
  final double price;
  final bool promo;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          color: promo ? Colors.red.shade50 : Colors.grey.shade100,
          borderRadius: BorderRadius.circular(8),
          border: Border.all(color: promo ? Colors.red : Colors.grey),
        ),
        child: Text(
          formatBRL(price),
          style: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.bold,
            color: promo ? Colors.red : Colors.black87,
          ),
        ),
      );
}
```

```dart
// test/price_tag_golden_test.dart
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:my_app/price_tag.dart';

Future<void> pumpTag(WidgetTester tester, {required bool promo}) async {
  tester.view.physicalSize = const Size(300, 120);
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.reset);

  await tester.pumpWidget(MaterialApp(
    debugShowCheckedModeBanner: false,
    home: Scaffold(body: Center(child: PriceTag(price: 149.9, promo: promo))),
  ));
}

void main() {
  testWidgets('PriceTag normal', (tester) async {
    await pumpTag(tester, promo: false);
    await expectLater(find.byType(PriceTag), matchesGoldenFile('goldens/price_tag.png'));
  });

  testWidgets('PriceTag promoção', (tester) async {
    await pumpTag(tester, promo: true);
    await expectLater(find.byType(PriceTag), matchesGoldenFile('goldens/price_tag_promo.png'));
  });
}
```

**Como rodar:** `flutter test --update-goldens test/price_tag_golden_test.dart` na primeira vez (versione os PNG em `test/goldens/`); depois `flutter test`.

**O que observar:**
- Mude `Colors.red` para `Colors.orange` e rode: o teste falha e gera `failures/` com as imagens *masterImage*, *testImage*, *isolatedDiff* e *maskedDiff*.
- Use `tester.view` (API atual) em vez de `binding.setSurfaceSize` quando precisar controlar tamanho e densidade; lembre de `addTearDown(tester.view.reset)`.
- Goldens variam entre sistemas operacionais (renderização de fontes): gere e valide sempre no mesmo ambiente, normalmente o do CI.

---

## 6. Firebase Test Lab

O Firebase Test Lab executa testes automatizados em dispositivos Android/iOS reais e virtuais hospedados pelo Google.

### Pré-requisitos

- Conta no Google Cloud com Firebase Test Lab ativado.
- APIs habilitadas: **Cloud Testing API** e **Cloud Tool Results API**.
- Google Cloud SDK instalado e autenticado:

```bash
curl https://sdk.cloud.google.com | bash
exec -l $SHELL
gcloud init
```

### Gerando os APKs

O Test Lab precisa de dois APKs: o app e o APK instrumentado de teste.

```bash
flutter build apk --debug
flutter build apk --debug --target integration_test/app_test.dart
```

Saída esperada:
```
build/app/outputs/flutter-apk/app-debug.apk
build/app/outputs/apk/debug/app-debug-androidTest.apk
```

### Executando no Test Lab

```bash
gcloud firebase test android run \
  --type instrumentation \
  --app build/app/outputs/flutter-apk/app-debug.apk \
  --test build/app/outputs/apk/debug/app-debug-androidTest.apk \
  --device model=Pixel2,version=30,locale=en,orientation=portrait
```

Opções úteis:
- `--device`: modelo, versão, idioma e orientação do dispositivo.
- `--timeout`: tempo máximo por execução (ex.: `--timeout 5m`).
- `--results-bucket`: bucket no Google Cloud Storage para salvar resultados.

### Resultados

O Test Lab gera automaticamente: vídeo da execução, capturas de tela, logs detalhados e relatório JUnit. Tudo fica disponível no console do Firebase e no Google Cloud Storage.

---

## 7. Integração contínua (CI/CD)

Configure testes para rodarem automaticamente a cada push ou pull request.

### GitHub Actions

```yaml
name: Flutter Tests

on: [push, pull_request]

jobs:
  unit-and-widget:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.24.0'
      - run: flutter pub get
      - run: flutter test

  integration-firebase:
    runs-on: ubuntu-latest
    needs: unit-and-widget
    steps:
      - uses: actions/checkout@v3
      - uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.24.0'
      - run: flutter pub get
      - run: flutter build apk --debug
      - run: flutter build apk --debug --target integration_test/app_test.dart
      - uses: google-github-actions/auth@v1
        with:
          credentials_json: ${{ secrets.GCP_CREDENTIALS }}
      - run: |
          gcloud firebase test android run \
            --type instrumentation \
            --app build/app/outputs/flutter-apk/app-debug.apk \
            --test build/app/outputs/apk/debug/app-debug-androidTest.apk \
            --device model=Pixel2,version=30,locale=en,orientation=portrait
```

**Estratégia recomendada:**
- Testes unitários e de widget: rodam em todo PR, feedback imediato.
- Testes de integração no Test Lab: rodam em ciclos mais longos ou apenas na branch principal.

---

## 8. Projeto: Suite de testes de um app de carrinho

**Objetivo:** um mini e-commerce (catálogo, carrinho, checkout) com **injeção de dependência** simples e a pirâmide completa de testes: unit, widget, golden e integration, mais relatório de cobertura. Reaproveita `lib/preco.dart` (mini-projeto de 4.1) e a ideia de repositório falso (mini-projeto de mocks).

### Estrutura

```
carrinho/
 ├── lib/
 │    ├── main.dart
 │    ├── preco.dart                  # formatBRL, calcularDesconto (seção 4.1)
 │    ├── models/product.dart
 │    ├── cart/cart.dart              # ChangeNotifier com a regra de negócio
 │    ├── data/product_repository.dart
 │    └── ui/
 │         ├── catalog_page.dart
 │         ├── cart_page.dart
 │         └── cart_summary.dart
 ├── test/
 │    ├── cart_test.dart              # unit
 │    ├── catalog_page_test.dart      # widget
 │    ├── cart_summary_golden_test.dart
 │    └── goldens/
 └── integration_test/
      └── purchase_flow_test.dart
```

### Código da aplicação

```dart
// lib/models/product.dart
class Product {
  const Product(this.id, this.name, this.price);
  final String id, name;
  final double price;
}
```

```dart
// lib/data/product_repository.dart
import '../models/product.dart';

abstract class ProductRepository {
  Future<List<Product>> fetchAll();
}

class InMemoryProductRepository implements ProductRepository {
  @override
  Future<List<Product>> fetchAll() async => const [
        Product('1', 'Teclado', 120),
        Product('2', 'Mouse', 80),
        Product('3', 'Monitor', 900),
      ];
}
```

```dart
// lib/cart/cart.dart
import 'package:flutter/foundation.dart';
import '../models/product.dart';
import '../preco.dart';

class Cart extends ChangeNotifier {
  final Map<Product, int> _lines = {};

  Map<Product, int> get lines => Map.unmodifiable(_lines);
  int get count => _lines.values.fold(0, (a, b) => a + b);
  double get subtotal =>
      _lines.entries.fold(0, (s, e) => s + e.key.price * e.value);
  double get discount => calcularDesconto(subtotal);
  double get total => subtotal - discount;

  void add(Product p) {
    _lines.update(p, (q) => q + 1, ifAbsent: () => 1);
    notifyListeners();
  }

  void remove(Product p) {
    final q = _lines[p];
    if (q == null) return;
    q <= 1 ? _lines.remove(p) : _lines[p] = q - 1;
    notifyListeners();
  }

  void clear() {
    _lines.clear();
    notifyListeners();
  }
}
```

```dart
// lib/ui/cart_summary.dart
import 'package:flutter/material.dart';
import '../preco.dart';

class CartSummary extends StatelessWidget {
  const CartSummary({super.key, required this.subtotal, required this.discount});
  final double subtotal, discount;

  Widget _row(String label, String value, {bool bold = false}) {
    final style = TextStyle(fontWeight: bold ? FontWeight.bold : FontWeight.normal);
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [Text(label, style: style), Text(value, style: style)],
    );
  }

  @override
  Widget build(BuildContext context) => Card(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            _row('Subtotal', formatBRL(subtotal)),
            _row('Desconto', '- ${formatBRL(discount)}'),
            const Divider(),
            _row('Total', formatBRL(subtotal - discount), bold: true),
          ]),
        ),
      );
}
```

```dart
// lib/ui/catalog_page.dart
import 'package:flutter/material.dart';
import '../cart/cart.dart';
import '../data/product_repository.dart';
import '../preco.dart';
import 'cart_page.dart';

class CatalogPage extends StatelessWidget {
  const CatalogPage({super.key, required this.repository, required this.cart});
  final ProductRepository repository;
  final Cart cart;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Catálogo'), actions: [
          ListenableBuilder(
            listenable: cart,
            builder: (_, __) => TextButton(
              key: const Key('open_cart'),
              onPressed: () => Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => CartPage(cart: cart)),
              ),
              child: Text('Carrinho (${cart.count})'),
            ),
          ),
        ]),
        body: FutureBuilder(
          future: repository.fetchAll(),
          builder: (context, snap) {
            if (snap.hasError) return const Center(child: Text('Falha ao carregar'));
            if (!snap.hasData) return const Center(child: CircularProgressIndicator());
            return ListView(children: [
              for (final p in snap.data!)
                ListTile(
                  title: Text(p.name),
                  subtitle: Text(formatBRL(p.price)),
                  trailing: IconButton(
                    key: Key('add_${p.id}'),
                    icon: const Icon(Icons.add_shopping_cart),
                    onPressed: () => cart.add(p),
                  ),
                ),
            ]);
          },
        ),
      );
}
```

```dart
// lib/ui/cart_page.dart
import 'package:flutter/material.dart';
import '../cart/cart.dart';
import 'cart_summary.dart';

class CartPage extends StatelessWidget {
  const CartPage({super.key, required this.cart});
  final Cart cart;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Carrinho')),
        body: ListenableBuilder(
          listenable: cart,
          builder: (context, _) => Column(children: [
            Expanded(
              child: ListView(children: [
                for (final e in cart.lines.entries)
                  ListTile(
                    title: Text(e.key.name),
                    trailing: Text('x${e.value}'),
                    onLongPress: () => cart.remove(e.key),
                  ),
              ]),
            ),
            CartSummary(subtotal: cart.subtotal, discount: cart.discount),
            FilledButton(
              key: const Key('checkout'),
              onPressed: cart.count == 0
                  ? null
                  : () {
                      cart.clear();
                      ScaffoldMessenger.of(context)
                          .showSnackBar(const SnackBar(content: Text('Compra concluída')));
                      Navigator.pop(context);
                    },
              child: const Text('Finalizar compra'),
            ),
          ]),
        ),
      );
}
```

```dart
// lib/main.dart
import 'package:flutter/material.dart';
import 'cart/cart.dart';
import 'data/product_repository.dart';
import 'ui/catalog_page.dart';

class CartApp extends StatelessWidget {
  const CartApp({super.key, required this.repository, required this.cart});
  final ProductRepository repository;
  final Cart cart;

  @override
  Widget build(BuildContext context) => MaterialApp(
        home: CatalogPage(repository: repository, cart: cart),
      );
}

void main() => runApp(CartApp(repository: InMemoryProductRepository(), cart: Cart()));
```

### Testes

```dart
// test/cart_test.dart  (unit)
import 'package:flutter_test/flutter_test.dart';
import 'package:my_app/cart/cart.dart';
import 'package:my_app/models/product.dart';

void main() {
  const teclado = Product('1', 'Teclado', 120);
  const monitor = Product('3', 'Monitor', 900);
  late Cart cart;
  setUp(() => cart = Cart());

  test('acumula quantidade e calcula subtotal', () {
    cart..add(teclado)..add(teclado);
    expect(cart.count, 2);
    expect(cart.subtotal, 240);
  });

  test('aplica 10% de desconto a partir de R\$ 200', () {
    cart.add(monitor);
    expect(cart.discount, 90);
    expect(cart.total, 810);
  });

  test('remove até zerar e ignora produto ausente', () {
    cart..add(teclado)..remove(teclado)..remove(monitor);
    expect(cart.lines, isEmpty);
  });

  test('notifica ouvintes a cada mudança', () {
    var chamadas = 0;
    cart.addListener(() => chamadas++);
    cart..add(teclado)..clear();
    expect(chamadas, 2);
  });
}
```

```dart
// test/catalog_page_test.dart  (widget)
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:my_app/cart/cart.dart';
import 'package:my_app/data/product_repository.dart';
import 'package:my_app/main.dart';
import 'package:my_app/models/product.dart';

class FakeRepo implements ProductRepository {
  @override
  Future<List<Product>> fetchAll() async => const [Product('1', 'Teclado', 120)];
}

class FailingRepo implements ProductRepository {
  @override
  Future<List<Product>> fetchAll() async => throw Exception('offline');
}

void main() {
  testWidgets('lista produtos e atualiza o contador do carrinho', (tester) async {
    final cart = Cart();
    await tester.pumpWidget(CartApp(repository: FakeRepo(), cart: cart));
    await tester.pumpAndSettle();

    expect(find.text('Teclado'), findsOneWidget);
    expect(find.text('R\$ 120,00'), findsOneWidget);

    await tester.tap(find.byKey(const Key('add_1')));
    await tester.pump();
    expect(find.text('Carrinho (1)'), findsOneWidget);
  });

  testWidgets('mostra mensagem quando o repositório falha', (tester) async {
    await tester.pumpWidget(CartApp(repository: FailingRepo(), cart: Cart()));
    await tester.pumpAndSettle();
    expect(find.text('Falha ao carregar'), findsOneWidget);
  });
}
```

```dart
// test/cart_summary_golden_test.dart  (golden)
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:my_app/ui/cart_summary.dart';

void main() {
  testWidgets('CartSummary com desconto', (tester) async {
    tester.view.physicalSize = const Size(360, 200);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(const MaterialApp(
      debugShowCheckedModeBanner: false,
      home: Scaffold(body: CartSummary(subtotal: 900, discount: 90)),
    ));

    await expectLater(
      find.byType(CartSummary),
      matchesGoldenFile('goldens/cart_summary.png'),
    );
  });
}
```

```dart
// integration_test/purchase_flow_test.dart
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:my_app/cart/cart.dart';
import 'package:my_app/data/product_repository.dart';
import 'package:my_app/main.dart';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('compra completa: adiciona, confere total e finaliza', (tester) async {
    final cart = Cart();
    await tester.pumpWidget(CartApp(repository: InMemoryProductRepository(), cart: cart));
    await tester.pumpAndSettle();

    await tester.tap(find.byKey(const Key('add_3'))); // Monitor R$ 900
    await tester.pump();
    await tester.tap(find.byKey(const Key('open_cart')));
    await tester.pumpAndSettle();

    expect(find.text('R\$ 810,00'), findsOneWidget); // 900 - 10%

    await tester.tap(find.byKey(const Key('checkout')));
    await tester.pumpAndSettle();

    expect(find.text('Compra concluída'), findsOneWidget);
    expect(find.text('Carrinho (0)'), findsOneWidget);
    expect(cart.count, 0);
  });
}
```

### Como rodar

```bash
flutter test                                   # unit + widget + golden
flutter test --update-goldens                  # (re)gera as imagens de referência
flutter test --coverage                        # gera coverage/lcov.info
genhtml coverage/lcov.info -o coverage/html    # relatório HTML (pacote lcov)
flutter test integration_test -d <id>          # integração em dispositivo/emulador
```

### O que observar

- A lógica de negócio (`Cart`) é testada sem Flutter de UI; as telas recebem `repository` e `cart` por construtor, o que permite trocar o repositório por fakes sem pacote de injeção.
- A pirâmide: 4 testes unitários e 2 de widget (milissegundos), 1 golden e 1 integração. Cubra regras no nível mais baixo possível.
- Abra `coverage/html/index.html`: `cart.dart` deve estar perto de 100%, enquanto `main.dart` aparece com baixa cobertura por design (use `lcov --remove coverage/lcov.info 'lib/main.dart' -o coverage/lcov.info` para excluí-lo).
- Quebre a regra de desconto (troque `0.10` por `0.20` em `preco.dart`): falham o teste unitário, o golden e a integração, em níveis diferentes.
- No CI (seção 7), `flutter test --coverage` roda em todo PR e o job de integração roda só na branch principal.
