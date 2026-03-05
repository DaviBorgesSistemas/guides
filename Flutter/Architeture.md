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
- [9. Caminho de estudo](#9-caminho-de-estudo)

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

---

## 9. Caminho de estudo

1. MVVM Google-style com Provider
2. Migração para Riverpod
3. Modularização manual por feature
4. Testes de ViewModel e repositório
5. Introdução pontual de UseCases quando necessário
