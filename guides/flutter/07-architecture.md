# Flutter App Architecture – Guia de Referência

## Índice

- [1. Princípios oficiais do Google](#1-princípios-oficiais-do-google)
- [2. MVVM no Flutter (Google-style)](#2-mvvm-no-flutter-google-style)
- [3. Exemplo prático: Listagem de Usuários](#3-exemplo-prático-listagem-de-usuários)
- [4. Provider vs Riverpod](#4-provider-vs-riverpod)
- [5. MVVM vs Clean Architecture](#5-mvvm-vs-clean-architecture)
- [6. Modularização por feature](#6-modularização-por-feature)
- [7. Roteamento com go_router](#7-roteamento-com-go_router)
- [8. Regras práticas](#8-regras-práticas)
- [9. Projeto: App de contatos em Clean Architecture com testes por camada](#9-projeto-app-de-contatos-em-clean-architecture-com-testes-por-camada)
- [10. Caminho de estudo](#10-caminho-de-estudo)

---

## 1. Princípios oficiais do Google

O Google **não impõe um padrão fechado** (MVC, MVVM, Clean etc.). A [documentação oficial](https://docs.flutter.dev/app-architecture) descreve uma **arquitetura orientada a princípios**:

- **Fluxo de Dados Unidirecional (UDF):** dados fluem em uma única direção, de fonte para UI.
- **Separação de responsabilidades:** cada camada tem uma função bem definida.
- **Single Source of Truth:** o estado vive em um único lugar e é propagado para a UI.
- **UI declarativa e reativa:** a interface reconstrói automaticamente a partir do estado.

Na prática, o resultado se assemelha ao MVVM, mas sem rigidez acadêmica.

---

## 2. MVVM no Flutter (Google-style)

### Fluxo de dados

```
UI (Widgets)
    ↓
State Holder (ViewModel / Notifier / Bloc)
    ↓
Repository
    ↓
Data Source
```

### Responsabilidade de cada camada

| Camada | Responsabilidade |
|---|---|
| **UI Layer** | Widgets puros, sem lógica de negócio |
| **State Holder** | Mantém o estado e coordena ações |
| **Data Layer** | Acesso a dados: API, banco de dados, cache |
| **Domain** (opcional) | Regras de negócio complexas e reutilizáveis |

### Mini-projeto: camadas (domain, data, presentation) em um exemplo mínimo

**Objetivo:** enxergar as três camadas e o sentido das dependências em um único arquivo (na prática, cada bloco vira uma pasta). A primeira chamada do repositório falso falha para exibir o estado de erro.

```dart
import 'package:flutter/material.dart';

// ---------- domain: não importa nada de Flutter nem de data ----------
class Product {
  const Product(this.name, this.price);
  final String name;
  final double price;
}

abstract interface class ProductRepository {
  Future<List<Product>> list();
}

// ---------- data: implementa o contrato do domain ----------
class FakeProductRepository implements ProductRepository {
  var _calls = 0;
  @override
  Future<List<Product>> list() async {
    await Future.delayed(const Duration(seconds: 1));
    if (_calls++ == 0) throw Exception('Servidor indisponível');
    return const [Product('Teclado', 199.9), Product('Mouse', 89.5)];
  }
}

// ---------- presentation: ViewModel + Widget ----------
class ProductsViewModel extends ChangeNotifier {
  ProductsViewModel(this._repo);
  final ProductRepository _repo; // depende da abstração
  List<Product> products = const [];
  bool loading = false;
  String? error;

  Future<void> load() async {
    loading = true;
    error = null;
    notifyListeners();
    try {
      products = await _repo.list();
    } catch (e) {
      error = '$e';
    }
    loading = false;
    notifyListeners();
  }
}

void main() => runApp(const MaterialApp(home: ProductsPage()));

class ProductsPage extends StatefulWidget {
  const ProductsPage({super.key});
  @override
  State<ProductsPage> createState() => _ProductsPageState();
}

class _ProductsPageState extends State<ProductsPage> {
  final vm = ProductsViewModel(FakeProductRepository())..load();

  @override
  void dispose() {
    vm.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Produtos')),
        body: ListenableBuilder(
          listenable: vm,
          builder: (_, __) {
            if (vm.loading) return const Center(child: CircularProgressIndicator());
            if (vm.error != null) {
              return Center(
                child: Column(mainAxisSize: MainAxisSize.min, children: [
                  Text(vm.error!),
                  FilledButton(onPressed: vm.load, child: const Text('Tentar de novo')),
                ]),
              );
            }
            return ListView(children: [
              for (final p in vm.products) ListTile(title: Text(p.name), trailing: Text('R\$ ${p.price}')),
            ]);
          },
        ),
      );
}
```

**Como rodar:** `flutter create arch_demo`, substitua `lib/main.dart` e execute `flutter run`.

**O que observar:** a tela passa por carregando, erro e, após "Tentar de novo", lista. Note que `ProductsViewModel` só conhece `ProductRepository`; trocar `FakeProductRepository` por uma implementação HTTP não altera `domain` nem `presentation`.

---

## 3. Exemplo prático: Listagem de Usuários

### Estrutura de pastas

```
lib/
 └─ features/
     └─ users/
         ├─ domain/
         │   └─ user.dart
         ├─ data/
         │   ├─ users_repository.dart
         │   └─ fake_users_repository.dart
         ├─ state/
         │   └─ users_view_model.dart
         └─ ui/
             └─ users_page.dart
```

### Model (domain)

```dart
class User {
  final String id;
  final String name;
  final String email;

  const User({required this.id, required this.name, required this.email});
}
```

### Contrato do repositório

```dart
abstract class UsersRepository {
  Future<List<User>> fetchUsers();
}
```

### Implementação fake (para desenvolvimento e testes)

```dart
class FakeUsersRepository implements UsersRepository {
  @override
  Future<List<User>> fetchUsers() async {
    await Future.delayed(const Duration(seconds: 2));
    return [
      const User(id: '1', name: 'Alice', email: 'alice@example.com'),
      const User(id: '2', name: 'Bob', email: 'bob@example.com'),
    ];
  }
}
```

### Mini-projeto: repositório com interface e fake

**Objetivo:** provar que a UI depende só da interface, alternando em tempo de execução entre um fake em memória (rápido) e um fake instável (latência e falha a cada 3 chamadas).

```dart
import 'package:flutter/material.dart';

abstract interface class NotesRepository {
  Future<List<String>> all();
  Future<void> add(String text);
}

class InMemoryNotesRepository implements NotesRepository {
  final _notes = <String>['Nota inicial'];
  @override
  Future<List<String>> all() async => List.unmodifiable(_notes);
  @override
  Future<void> add(String text) async => _notes.add(text);
}

class FlakyNotesRepository implements NotesRepository {
  final _notes = <String>[];
  var _calls = 0;

  Future<void> _net() async {
    await Future.delayed(const Duration(milliseconds: 700));
    if (++_calls % 3 == 0) throw Exception('timeout simulado');
  }

  @override
  Future<List<String>> all() async {
    await _net();
    return List.unmodifiable(_notes);
  }

  @override
  Future<void> add(String text) async {
    await _net();
    _notes.add(text);
  }
}

void main() => runApp(const MaterialApp(home: App()));

class App extends StatefulWidget {
  const App({super.key});
  @override
  State<App> createState() => _AppState();
}

class _AppState extends State<App> {
  final fast = InMemoryNotesRepository();
  final flaky = FlakyNotesRepository();
  bool useFlaky = false;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Notas'), actions: [
          const Center(child: Text('Instável')),
          Switch(value: useFlaky, onChanged: (v) => setState(() => useFlaky = v)),
        ]),
        body: NotesPage(key: ValueKey(useFlaky), repo: useFlaky ? flaky : fast),
      );
}

class NotesPage extends StatefulWidget {
  const NotesPage({super.key, required this.repo}); // recebe a interface
  final NotesRepository repo;
  @override
  State<NotesPage> createState() => _NotesPageState();
}

class _NotesPageState extends State<NotesPage> {
  List<String> notes = [];
  String? error;
  int _n = 0;

  @override
  void initState() {
    super.initState();
    _run(() async => notes = [...await widget.repo.all()]);
  }

  Future<void> _run(Future<void> Function() action) async {
    try {
      await action();
      error = null;
    } catch (e) {
      error = '$e';
    }
    if (mounted) setState(() {});
  }

  @override
  Widget build(BuildContext context) => Column(children: [
        if (error != null) Text(error!, style: const TextStyle(color: Colors.red)),
        Expanded(child: ListView(children: [for (final n in notes) ListTile(title: Text(n))])),
        Padding(
          padding: const EdgeInsets.all(12),
          child: FilledButton(
            onPressed: () => _run(() async {
              await widget.repo.add('Nota ${++_n}');
              notes = [...await widget.repo.all()];
            }),
            child: const Text('Adicionar nota'),
          ),
        ),
      ]);
}
```

**Como rodar:** mesmo projeto, trocando o `main.dart`.

**O que observar:** `NotesPage` nunca menciona uma classe concreta. Com o fake em memória tudo é instantâneo; com o instável, o erro aparece a cada terceira chamada, útil para testar estados de erro sem backend.

---

## 4. Provider vs Riverpod

### Provider (ChangeNotifier)

- Estado mutável com `notifyListeners()` manual
- Depende de `BuildContext` para acesso
- Mais simples para projetos pequenos

```dart
class UsersViewModel extends ChangeNotifier {
  // estado e lógica aqui
}
```

### Riverpod (Notifier)

- Estado imutável com reatividade automática
- Independente de `BuildContext`
- Testável sem widget tree
- Preferido para projetos em escala

```dart
class UsersViewModel extends Notifier<UsersState> {
  // estado e lógica aqui
}
```

### Comparação

| Critério | Provider | Riverpod |
|---|---|---|
| Simplicidade | Alta | Média |
| Escalabilidade | Média | Alta |
| Testabilidade | Média | Excelente |
| Tipo de estado | Mutável | Imutável |

---

## 5. MVVM vs Clean Architecture

### MVVM Flutter

```
UI → ViewModel → Repository
```

- Menos boilerplate
- Ideal para a maioria dos aplicativos
- Rápido de implementar e evoluir

### Clean Architecture

```
UI → ViewModel → UseCase → Repository → DataSource
```

- Mais camadas de abstração
- Domínio completamente isolado da infraestrutura
- Indicado quando as regras de negócio são complexas ou compartilhadas

### Comparação

| Critério | MVVM | Clean Architecture |
|---|---|---|
| Complexidade | Baixa | Alta |
| Velocidade de desenvolvimento | Alta | Baixa |
| Escalabilidade | Média | Alta |
| Isolamento do domínio | Parcial | Total |

### Mini-projeto: use case testado

**Objetivo:** concentrar uma regra de negócio (10% de desconto acima de R$ 100; pedido vazio é inválido) em um use case e testá-la sem Flutter, com um repositório fake escrito à mão.

`lib/main.dart` (projeto `arch_demo`):

```dart
import 'package:flutter/material.dart';

class Item {
  const Item(this.name, this.price);
  final String name;
  final double price;
}

class Order {
  const Order(this.items, this.total);
  final List<Item> items;
  final double total;
}

class EmptyOrderException implements Exception {}

abstract interface class OrderRepository {
  Future<void> save(Order order);
}

class PlaceOrder {
  PlaceOrder(this._repo);
  final OrderRepository _repo;

  Future<Order> call(List<Item> items) async {
    if (items.isEmpty) throw EmptyOrderException();
    final subtotal = items.fold<double>(0, (sum, i) => sum + i.price);
    final total = subtotal > 100 ? subtotal * 0.9 : subtotal;
    final order = Order(List.unmodifiable(items), total);
    await _repo.save(order);
    return order;
  }
}

class _MemoryOrderRepository implements OrderRepository {
  @override
  Future<void> save(Order order) async {}
}

void main() => runApp(const MaterialApp(home: Demo()));

class Demo extends StatefulWidget {
  const Demo({super.key});
  @override
  State<Demo> createState() => _DemoState();
}

class _DemoState extends State<Demo> {
  final placeOrder = PlaceOrder(_MemoryOrderRepository());
  String result = '-';

  Future<void> run(List<Item> items) async {
    try {
      final o = await placeOrder(items);
      setState(() => result = 'Total: ${o.total.toStringAsFixed(2)}');
    } on EmptyOrderException {
      setState(() => result = 'Pedido vazio');
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Center(
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Text(result),
            FilledButton(onPressed: () => run(const [Item('Teclado', 150)]), child: const Text('Pedido de R\$ 150')),
            FilledButton(onPressed: () => run(const []), child: const Text('Pedido vazio')),
          ]),
        ),
      );
}
```

`test/place_order_test.dart`:

```dart
import 'package:arch_demo/main.dart';
import 'package:flutter_test/flutter_test.dart';

class FakeOrderRepository implements OrderRepository {
  final saved = <Order>[];
  @override
  Future<void> save(Order order) async => saved.add(order);
}

void main() {
  late FakeOrderRepository repo;
  late PlaceOrder placeOrder;

  setUp(() {
    repo = FakeOrderRepository();
    placeOrder = PlaceOrder(repo);
  });

  test('aplica 10% de desconto acima de 100 e persiste', () async {
    final order = await placeOrder([const Item('Teclado', 150)]);
    expect(order.total, closeTo(135, 0.001));
    expect(repo.saved, [order]);
  });

  test('não aplica desconto até 100', () async {
    final order = await placeOrder([const Item('Mouse', 80)]);
    expect(order.total, 80);
  });

  test('rejeita pedido vazio sem salvar', () async {
    await expectLater(placeOrder([]), throwsA(isA<EmptyOrderException>()));
    expect(repo.saved, isEmpty);
  });
}
```

**Como rodar:** `flutter run` para a demo e `flutter test` para os testes.

**O que observar:** os testes rodam em milissegundos, sem widget tree nem rede, porque o use case só depende da interface `OrderRepository`. A regra tem um único dono: a UI não recalcula o desconto.

---

## 6. Modularização por feature

Modularização manual, sem dependência de pacotes como `flutter_modular`. Cada feature encapsula suas próprias dependências.

### Estrutura

```
features/
 └─ users/
     ├─ users_module.dart   ← providers da feature
     ├─ domain/
     ├─ data/
     ├─ state/
     └─ ui/
```

### users_module.dart (com Riverpod)

```dart
final usersRepositoryProvider = Provider<UsersRepository>(
  (ref) => FakeUsersRepository(),
);

final usersViewModelProvider = NotifierProvider<UsersViewModel, UsersState>(
  UsersViewModel.new,
);
```

Cada feature se configura de forma autônoma. O app principal apenas consome as páginas expostas pelos módulos.

### Mini-projeto: injeção de dependência manual

**Objetivo:** montar o grafo de objetos em um único lugar (a "composition root") com construtores, sem pacote de DI, e substituir peças (relógio, repositório) para testes ou demos.

```dart
import 'package:flutter/material.dart';

class Logger {
  void log(String m) => debugPrint('[app] $m');
}

abstract interface class UserRepository {
  Future<String> currentName();
}

class UserRepositoryImpl implements UserRepository {
  UserRepositoryImpl(this._logger);
  final Logger _logger;

  @override
  Future<String> currentName() async {
    _logger.log('buscando nome');
    await Future.delayed(const Duration(milliseconds: 500));
    return 'Davi';
  }
}

class GetGreeting {
  GetGreeting(this._users, this._clock);
  final UserRepository _users;
  final DateTime Function() _clock; // o relógio também é dependência

  Future<String> call() async {
    final h = _clock().hour;
    final period = h < 12 ? 'Bom dia' : (h < 18 ? 'Boa tarde' : 'Boa noite');
    return '$period, ${await _users.currentName()}!';
  }
}

/// Composition root: o único lugar que conhece as classes concretas.
class AppContainer {
  AppContainer({DateTime Function()? clock, UserRepository? users})
      : logger = Logger(),
        _clock = clock ?? DateTime.now {
    this.users = users ?? UserRepositoryImpl(logger);
  }

  final Logger logger;
  final DateTime Function() _clock;
  late final UserRepository users;

  GetGreeting get getGreeting => GetGreeting(users, _clock);
}

void main() {
  final container = AppContainer(); // troque por AppContainer(clock: () => DateTime(2026, 1, 1, 20))
  runApp(MaterialApp(home: GreetingPage(getGreeting: container.getGreeting)));
}

class GreetingPage extends StatefulWidget {
  const GreetingPage({super.key, required this.getGreeting});
  final GetGreeting getGreeting;
  @override
  State<GreetingPage> createState() => _GreetingPageState();
}

class _GreetingPageState extends State<GreetingPage> {
  late final Future<String> greeting = widget.getGreeting();

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Center(
          child: FutureBuilder<String>(
            future: greeting,
            builder: (_, snap) => Text(snap.data ?? '...', style: const TextStyle(fontSize: 28)),
          ),
        ),
      );
}
```

**Como rodar:** mesmo projeto `arch_demo`, trocando o `main.dart`.

**O que observar:** nenhuma classe cria suas próprias dependências; tudo chega por construtor. Troque o `main` para `AppContainer(clock: () => DateTime(2026, 1, 1, 20))` e a saudação vira "Boa noite" sem mexer em lógica. Essa mesma ideia é o que `Provider` e Riverpod automatizam.

---

## 7. Roteamento com go_router

- Rotas declarativas e tipadas
- Cada módulo expõe sua própria página
- O app central apenas registra as rotas

```dart
final router = GoRouter(
  routes: [
    GoRoute(
      path: '/users',
      builder: (context, state) => const UsersPage(),
    ),
  ],
);
```

---

## 8. Regras práticas

> Arquitetura serve o produto, não o ego do desenvolvedor.

- **Comece simples** com MVVM; adicione camadas apenas quando houver necessidade real.
- **Extraia UseCases** quando a lógica de negócio ficar complexa ou precisar ser reutilizada.
- **Modularize por feature**, não por camada técnica.
- **Evite frameworks e abstrações desnecessárias**; dependências têm custo de manutenção.

### Mini-projeto: regra de dependência verificada por teste de imports

**Objetivo:** transformar a regra "domain não conhece Flutter, data nem presentation" em um teste que falha no CI quando alguém viola a arquitetura.

Pré-requisito: projeto com `lib/domain/`, `lib/data/` e `lib/presentation/` (por exemplo, o app de contatos adaptado do projeto abaixo). Crie `test/architecture_test.dart`:

```dart
import 'dart:io';
import 'package:flutter_test/flutter_test.dart';

final _import = RegExp(r'''^import\s+['"]([^'"]+)['"]''', multiLine: true);

/// pasta -> trechos proibidos em imports dessa pasta
const rules = {
  'lib/domain': ['package:flutter/', 'dart:io', '/data/', '/presentation/'],
  'lib/data': ['package:flutter/material', '/presentation/'],
};

void main() {
  rules.forEach((dir, forbidden) {
    test('$dir respeita a regra de dependência', () {
      final files = Directory(dir)
          .listSync(recursive: true)
          .whereType<File>()
          .where((f) => f.path.endsWith('.dart'));

      final violations = <String>[];
      for (final f in files) {
        for (final m in _import.allMatches(f.readAsStringSync())) {
          final uri = m.group(1)!;
          if (forbidden.any(uri.contains)) violations.add('${f.path} -> $uri');
        }
      }
      expect(violations, isEmpty, reason: violations.join('\n'));
    });
  });
}
```

**Como rodar:** `flutter test test/architecture_test.dart` na raiz do projeto (o caminho `lib/...` é relativo à raiz).

**O que observar:** com a arquitetura respeitada o teste passa. Adicione `import 'package:flutter/material.dart';` em um arquivo de `lib/domain/` e o teste falha listando `arquivo -> import`. Relativos (`../data/x.dart`) e absolutos (`package:app/data/x.dart`) são pegos pelo mesmo trecho `/data/`.

---

## 9. Projeto: App de contatos em Clean Architecture com testes por camada

Um app de contatos com listagem e cadastro, organizado em `domain`, `data` e `presentation`, com regras de validação em use cases e testes separados por camada. O "backend" é uma fonte remota falsa com latência e falha configuráveis. Projeto Flutter chamado `contatos` (o nome entra nos imports `package:contatos/...`).

### Estrutura de pastas

```
lib/
 ├─ main.dart                      ← composition root
 └─ features/contacts/
     ├─ domain/
     │   ├─ contact.dart
     │   ├─ contacts_repository.dart
     │   └─ usecases.dart
     ├─ data/
     │   ├─ contact_dto.dart
     │   ├─ contacts_remote_source.dart
     │   └─ contacts_repository_impl.dart
     └─ presentation/
         ├─ contacts_view_model.dart
         └─ contacts_page.dart
test/
 ├─ support/fakes.dart
 ├─ domain/add_contact_test.dart
 ├─ data/contacts_repository_impl_test.dart
 └─ presentation/contacts_view_model_test.dart
```

### domain

```dart
// domain/contact.dart
class Contact {
  const Contact({required this.id, required this.name, required this.phone});
  final String id, name, phone;
}

// domain/contacts_repository.dart
import 'contact.dart';

abstract interface class ContactsRepository {
  Future<List<Contact>> getAll();
  Future<void> add(Contact contact);
}

class ContactsFailure implements Exception {
  const ContactsFailure(this.message);
  final String message;
  @override
  String toString() => message;
}

// domain/usecases.dart
import 'contact.dart';
import 'contacts_repository.dart';

class ListContacts {
  ListContacts(this._repo);
  final ContactsRepository _repo;

  Future<List<Contact>> call() async {
    final all = await _repo.getAll();
    return [...all]..sort((a, b) => a.name.toLowerCase().compareTo(b.name.toLowerCase()));
  }
}

class AddContact {
  AddContact(this._repo);
  final ContactsRepository _repo;

  Future<void> call({required String name, required String phone}) async {
    final n = name.trim();
    final digits = phone.replaceAll(RegExp(r'\D'), '');
    if (n.isEmpty) throw const ContactsFailure('Nome obrigatório');
    if (digits.length < 10) throw const ContactsFailure('Telefone inválido');
    final all = await _repo.getAll();
    if (all.any((c) => c.phone == digits)) throw const ContactsFailure('Telefone já cadastrado');
    await _repo.add(Contact(id: DateTime.now().microsecondsSinceEpoch.toString(), name: n, phone: digits));
  }
}
```

### data

```dart
// data/contact_dto.dart
import '../domain/contact.dart';

class ContactDto {
  const ContactDto(this.id, this.name, this.phone);
  final String id, name, phone;

  factory ContactDto.fromJson(Map<String, dynamic> j) =>
      ContactDto(j['id'] as String, j['name'] as String, j['phone'] as String);
  factory ContactDto.fromEntity(Contact c) => ContactDto(c.id, c.name, c.phone);

  Map<String, dynamic> toJson() => {'id': id, 'name': name, 'phone': phone};
  Contact toEntity() => Contact(id: id, name: name, phone: phone);
}

// data/contacts_remote_source.dart
import 'dart:async';

class ContactsRemoteSource {
  ContactsRemoteSource({this.latency = const Duration(milliseconds: 600)});
  final Duration latency;
  bool fail = false;
  final _db = <Map<String, dynamic>>[
    {'id': '1', 'name': 'Ana Souza', 'phone': '11999990000'},
  ];

  Future<List<Map<String, dynamic>>> fetch() async {
    await Future.delayed(latency);
    if (fail) throw TimeoutException('sem rede');
    return List.of(_db);
  }

  Future<void> push(Map<String, dynamic> json) async {
    await Future.delayed(latency);
    if (fail) throw TimeoutException('sem rede');
    _db.add(json);
  }
}

// data/contacts_repository_impl.dart
import 'dart:async';
import '../domain/contact.dart';
import '../domain/contacts_repository.dart';
import 'contact_dto.dart';
import 'contacts_remote_source.dart';

class ContactsRepositoryImpl implements ContactsRepository {
  ContactsRepositoryImpl(this._source);
  final ContactsRemoteSource _source;

  @override
  Future<List<Contact>> getAll() async {
    try {
      final rows = await _source.fetch();
      return rows.map((j) => ContactDto.fromJson(j).toEntity()).toList();
    } on TimeoutException {
      throw const ContactsFailure('Sem conexão');
    }
  }

  @override
  Future<void> add(Contact contact) async {
    try {
      await _source.push(ContactDto.fromEntity(contact).toJson());
    } on TimeoutException {
      throw const ContactsFailure('Sem conexão');
    }
  }
}
```

### presentation

```dart
// presentation/contacts_view_model.dart
import 'package:flutter/foundation.dart';
import '../domain/contact.dart';
import '../domain/contacts_repository.dart';
import '../domain/usecases.dart';

class ContactsViewModel extends ChangeNotifier {
  ContactsViewModel({required this.listContacts, required this.addContact});
  final ListContacts listContacts;
  final AddContact addContact;

  List<Contact> contacts = const [];
  bool loading = false;
  String? error;

  Future<void> load() async {
    loading = true;
    error = null;
    notifyListeners();
    try {
      contacts = await listContacts();
    } on ContactsFailure catch (e) {
      error = e.message;
    }
    loading = false;
    notifyListeners();
  }

  Future<bool> add(String name, String phone) async {
    try {
      await addContact(name: name, phone: phone);
    } on ContactsFailure catch (e) {
      error = e.message;
      notifyListeners();
      return false;
    }
    await load();
    return true;
  }
}

// presentation/contacts_page.dart
import 'package:flutter/material.dart';
import 'contacts_view_model.dart';

class ContactsPage extends StatefulWidget {
  const ContactsPage({super.key, required this.vm});
  final ContactsViewModel vm;
  @override
  State<ContactsPage> createState() => _ContactsPageState();
}

class _ContactsPageState extends State<ContactsPage> {
  final name = TextEditingController();
  final phone = TextEditingController();

  @override
  void initState() {
    super.initState();
    widget.vm.load();
  }

  @override
  void dispose() {
    name.dispose();
    phone.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final vm = widget.vm;
    return Scaffold(
      appBar: AppBar(title: const Text('Contatos')),
      body: ListenableBuilder(
        listenable: vm,
        builder: (_, __) => Column(children: [
          Padding(
            padding: const EdgeInsets.all(12),
            child: Row(children: [
              Expanded(child: TextField(controller: name, decoration: const InputDecoration(labelText: 'Nome'))),
              const SizedBox(width: 8),
              Expanded(child: TextField(controller: phone, decoration: const InputDecoration(labelText: 'Telefone'))),
              IconButton(
                icon: const Icon(Icons.person_add),
                onPressed: () async {
                  if (await vm.add(name.text, phone.text)) {
                    name.clear();
                    phone.clear();
                  }
                },
              ),
            ]),
          ),
          if (vm.error != null) Text(vm.error!, style: const TextStyle(color: Colors.red)),
          if (vm.loading) const LinearProgressIndicator(),
          Expanded(
            child: ListView(children: [
              for (final c in vm.contacts) ListTile(title: Text(c.name), subtitle: Text(c.phone)),
            ]),
          ),
        ]),
      ),
    );
  }
}
```

### main.dart (composition root)

```dart
import 'package:flutter/material.dart';
import 'features/contacts/data/contacts_remote_source.dart';
import 'features/contacts/data/contacts_repository_impl.dart';
import 'features/contacts/domain/usecases.dart';
import 'features/contacts/presentation/contacts_page.dart';
import 'features/contacts/presentation/contacts_view_model.dart';

void main() {
  final repo = ContactsRepositoryImpl(ContactsRemoteSource());
  final vm = ContactsViewModel(listContacts: ListContacts(repo), addContact: AddContact(repo));
  runApp(MaterialApp(home: ContactsPage(vm: vm)));
}
```

### Testes por camada

```dart
// test/support/fakes.dart
import 'package:contatos/features/contacts/domain/contact.dart';
import 'package:contatos/features/contacts/domain/contacts_repository.dart';

class InMemoryContactsRepository implements ContactsRepository {
  final items = <Contact>[];
  @override
  Future<List<Contact>> getAll() async => List.of(items);
  @override
  Future<void> add(Contact contact) async => items.add(contact);
}

// test/domain/add_contact_test.dart  (use case: só domínio + fake)
import 'package:contatos/features/contacts/domain/contacts_repository.dart';
import 'package:contatos/features/contacts/domain/usecases.dart';
import 'package:flutter_test/flutter_test.dart';
import '../support/fakes.dart';

void main() {
  test('normaliza o telefone e salva', () async {
    final repo = InMemoryContactsRepository();
    await AddContact(repo)(name: ' Bia ', phone: '(11) 98888-7777');
    expect(repo.items.single.name, 'Bia');
    expect(repo.items.single.phone, '11988887777');
  });

  test('rejeita telefone duplicado', () async {
    final repo = InMemoryContactsRepository();
    final add = AddContact(repo);
    await add(name: 'Bia', phone: '11988887777');
    await expectLater(add(name: 'Outra', phone: '11988887777'), throwsA(isA<ContactsFailure>()));
  });
}

// test/data/contacts_repository_impl_test.dart  (mapeamento e tradução de erro)
import 'package:contatos/features/contacts/data/contacts_remote_source.dart';
import 'package:contatos/features/contacts/data/contacts_repository_impl.dart';
import 'package:contatos/features/contacts/domain/contacts_repository.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('converte DTOs em entidades', () async {
    final repo = ContactsRepositoryImpl(ContactsRemoteSource(latency: Duration.zero));
    final all = await repo.getAll();
    expect(all.first.name, 'Ana Souza');
  });

  test('traduz TimeoutException em ContactsFailure', () async {
    final source = ContactsRemoteSource(latency: Duration.zero)..fail = true;
    final repo = ContactsRepositoryImpl(source);
    await expectLater(repo.getAll(), throwsA(isA<ContactsFailure>()));
  });
}

// test/presentation/contacts_view_model_test.dart  (estados da tela)
import 'package:contatos/features/contacts/domain/usecases.dart';
import 'package:contatos/features/contacts/presentation/contacts_view_model.dart';
import 'package:flutter_test/flutter_test.dart';
import '../support/fakes.dart';

void main() {
  test('add inválido expõe erro e não altera a lista', () async {
    final repo = InMemoryContactsRepository();
    final vm = ContactsViewModel(listContacts: ListContacts(repo), addContact: AddContact(repo));
    final ok = await vm.add('', '123');
    expect(ok, isFalse);
    expect(vm.error, 'Nome obrigatório');
    expect(vm.contacts, isEmpty);
  });

  test('add válido recarrega a lista ordenada', () async {
    final repo = InMemoryContactsRepository();
    final vm = ContactsViewModel(listContacts: ListContacts(repo), addContact: AddContact(repo));
    await vm.add('Zé', '11911112222');
    await vm.add('Ana', '11933334444');
    expect(vm.contacts.map((c) => c.name), ['Ana', 'Zé']);
  });
}
```

**Como rodar:** `flutter create contatos`, crie os arquivos conforme a estrutura (cada bloco acima traz o caminho no comentário de cabeçalho; separe-os em arquivos), `flutter run` para o app e `flutter test` para os testes.

**O que observar:**

- Cada teste importa só a camada que valida: domínio usa o fake em memória, `data` usa a fonte remota com `latency: Duration.zero`, a ViewModel usa os use cases reais com o fake.
- Os erros atravessam as camadas traduzidos: `TimeoutException` (data) vira `ContactsFailure` (domain), que a ViewModel transforma em `error` para a UI.
- Para ver o erro de rede no app, defina `fail = true` na `ContactsRemoteSource` do `main.dart`.
- Reaproveite o teste de imports do mini-projeto da seção 8, trocando as pastas por `lib/features/contacts/domain` e `.../data`.

---

## 10. Caminho de estudo

1. MVVM Google-style com Provider
2. Migração para Riverpod
3. Modularização manual por feature
4. Testes de ViewModel e repositório
5. Introdução pontual de UseCases quando necessário
