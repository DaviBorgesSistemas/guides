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
