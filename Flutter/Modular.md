# Flutter Modular Enterprise – Guia de Referência

## Índice

- [1. Conceitos fundamentais](#1-conceitos-fundamentais)
- [2. O que é um módulo em Flutter](#2-o-que-é-um-módulo-em-flutter)
- [3. Monorepo sem Melos](#3-monorepo-sem-melos)
- [4. Monorepo com Melos](#4-monorepo-com-melos)
- [5. Exemplo completo: Core + Auth](#5-exemplo-completo-core--auth)
- [6. Versionamento de packages (SemVer)](#6-versionamento-de-packages-semver)
- [7. Lazy loading manual de módulos](#7-lazy-loading-manual-de-módulos)
- [8. Estrutura enterprise](#8-estrutura-enterprise)
- [9. Regras de ouro](#9-regras-de-ouro)

---

## 1. Conceitos fundamentais

Flutter **não possui lazy loading real de código** no sentido de download sob demanda (como dynamic delivery). O que existe é **lazy loading arquitetural**:

- **Atraso de inicialização:** serviços e dependências só são criados quando a feature é acessada pela primeira vez.
- **Atraso de instanciação:** objetos não são alocados em memória até serem necessários.
- **Isolamento de dependências:** cada módulo gerencia seu próprio ciclo de vida.

> Código pode estar compilado no bundle, mas **estado, serviços e custo de memória só nascem quando necessários**.

Esta arquitetura é adequada para aplicações de longo prazo: fintechs, marketplaces, apps governamentais e produtos com múltiplos times.

---

## 2. O que é um módulo em Flutter

Um módulo é um **package Dart/Flutter independente**, não um framework ou biblioteca de DI. Cada módulo:

- Possui seu próprio `pubspec.yaml`
- Expõe API pública via `lib/<nome>.dart` (barrel file)
- Oculta implementação em `lib/src/`

### Regra crítica de importação

```
✔  import 'package:auth/auth.dart'       ← API pública
✘  import 'package:auth/src/service.dart' ← implementação interna
```

Importar de `src/` cria acoplamento frágil: qualquer refatoração interna quebra quem importa.

---

## 3. Monorepo sem Melos

Adequado para projetos pequenos ou equipes que preferem menos ferramental.

### Estrutura

```
flutter_monorepo/
 ├─ apps/
 │   └─ mobile_app/
 │       └─ pubspec.yaml
 └─ packages/
     ├─ core/
     ├─ auth/
     └─ design_system/
```

### Referência por path local

No `pubspec.yaml` do app:

```yaml
dependencies:
  core:
    path: ../../packages/core
  auth:
    path: ../../packages/auth
```

### Limitações

- `flutter pub get` precisa ser rodado manualmente em cada package
- Versionamento e changelog manuais
- CI/CD mais verboso (precisa rodar comandos em cada diretório)

---

## 4. Monorepo com Melos

Recomendado para times. O Melos orquestra comandos em todos os packages de uma vez.

### pubspec.yaml da raiz

```yaml
name: flutter_monorepo
publish_to: none

environment:
  sdk: ">=3.0.0 <4.0.0"

workspace:
  - apps/**
  - packages/**

dev_dependencies:
  melos: ^7.0.0

melos:
  scripts:
    get:
      run: melos exec -- flutter pub get
      description: "pub get em todos os packages"
    test:
      run: melos exec -- flutter test
      description: "Testes em todos os packages"
    analyze:
      run: melos exec -- dart analyze
      description: "Análise estática em todos os packages"
```

### Inicializar

```bash
melos bootstrap
```

### Vantagens sobre path manual

- Links locais criados automaticamente
- Scripts globais executam em todos os packages com um comando
- Versionamento coordenado com Conventional Commits

---

## 5. Exemplo completo: Core + Auth

### Estrutura de packages

```
packages/
 ├─ core/
 │   └─ lib/
 │       ├─ core.dart          ← barrel: exporta o que é público
 │       └─ src/
 │           ├─ http/
 │           │   └─ http_client.dart
 │           └─ errors/
 │               └─ app_exception.dart
 └─ auth/
     └─ lib/
         ├─ auth.dart           ← barrel: exporta o que é público
         └─ src/
             ├─ domain/
             │   ├─ user.dart
             │   └─ auth_service.dart      ← interface (contrato)
             ├─ data/
             │   └─ auth_service_impl.dart ← implementação
             └─ presentation/
                 └─ auth_controller.dart
```

### Core

Responsabilidade: infraestrutura compartilhada sem regras de negócio.

```dart
// packages/core/lib/core.dart
export 'src/http/http_client.dart';
export 'src/errors/app_exception.dart';
```

### Auth

Responsabilidade: autenticação completa, seguindo Clean Architecture internamente.

```dart
// packages/auth/lib/auth.dart
export 'src/domain/auth_service.dart';
export 'src/presentation/auth_controller.dart';
```

O `AuthServiceImpl` **não é exportado** — é um detalhe de implementação.

### App (composição manual)

O app cria as dependências sem usar biblioteca de DI:

```dart
// apps/mobile_app/lib/bootstrap/app_bootstrap.dart
import 'package:core/core.dart';
import 'package:auth/auth.dart';

class AppBootstrap {
  static Future<void> init() async {
    WidgetsFlutterBinding.ensureInitialized();
    await Environment.load();
  }
}
```

---

## 6. Versionamento de packages (SemVer)

Packages publicados ou compartilhados via git seguem **Semantic Versioning**:

| Tipo | Quando usar | Exemplo |
|---|---|---|
| **PATCH** | Bugfix sem quebrar API | `1.0.0` → `1.0.1` |
| **MINOR** | Nova feature compatível | `1.0.0` → `1.1.0` |
| **MAJOR** | Breaking change | `1.0.0` → `2.0.0` |

### pubspec.yaml do package

```yaml
name: auth
version: 1.1.0
```

### CHANGELOG.md (obrigatório para packages publicados)

```markdown
## 1.1.0

- Adicionado suporte a login com Google

## 1.0.1

- Corrigido crash no logout em iOS
```

### Consumo via git com restrição de versão

```yaml
dependencies:
  auth:
    git:
      url: https://github.com/org/auth.git
      ref: v1.1.0
```

---

## 7. Lazy loading manual de módulos

O princípio central: **nunca inicialize módulos no `main()`**. Crie dependências apenas quando a rota ou feature for acessada.

### Padrão ModuleLoader

```dart
class AuthModuleLoader {
  static AuthController? _controller;

  static AuthController load() {
    return _controller ??= _create();
  }

  static AuthController _create() {
    final client = HttpClient();
    final service = AuthServiceImpl(client);
    return AuthController(service);
  }

  static void dispose() {
    _controller = null;
  }
}
```

### Uso no roteamento

```dart
GoRoute(
  path: '/login',
  builder: (context, state) {
    final controller = AuthModuleLoader.load();
    return LoginPage(controller: controller);
  },
  onExit: (context, state) async {
    AuthModuleLoader.dispose();
    return true;
  },
),
```

### Por que esse padrão funciona

- `??=` garante que a criação ocorre apenas uma vez (singleton lazy)
- `dispose()` permite liberar memória quando o módulo não é mais necessário
- O app não precisa conhecer a implementação — apenas o `AuthController` público

---

## 8. Estrutura enterprise

Para apps com múltiplos times e muitas features:

```
apps/super_app/
 └─ lib/
     ├─ bootstrap/
     │   └─ app_bootstrap.dart
     ├─ routing/
     │   └─ app_routes.dart
     ├─ modules/
     │   ├─ auth/
     │   │   └─ auth_module_loader.dart
     │   ├─ profile/
     │   │   └─ profile_module_loader.dart
     │   └─ orders/
     │       └─ orders_module_loader.dart
     └─ ui/
         └─ app_shell.dart

packages/
 ├─ core/
 ├─ auth/
 ├─ profile/
 └─ orders/
```

### App Shell

O app shell conhece apenas rotas e loaders — nunca implementações:

```dart
class AppShell extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      routerConfig: AppRoutes.router,
    );
  }
}
```

### Bootstrap

```dart
class AppBootstrap {
  static Future<void> init() async {
    WidgetsFlutterBinding.ensureInitialized();
    await Environment.load();
    // Inicialize apenas serviços globais aqui (ex: crash reporting)
    // Nunca inicialize features aqui
  }
}

void main() async {
  await AppBootstrap.init();
  runApp(const AppShell());
}
```

---

## 9. Regras de ouro

### O que fazer

- **Feature não importa feature diretamente** — comunicação via contratos no `core`
- **O app não cria serviços de negócio** — delega para os loaders
- **O loader é o único ponto de criação** de dependências de um módulo
- **SDK/packages não conhecem UI** — UI fica no app ou na camada de apresentação do package
- **Breaking change = MAJOR** — respeite SemVer para não quebrar consumidores

### O que evitar

- Lógica de negócio no `main()`
- Imports de `src/` de outros packages
- Dependências circulares entre packages (A depende de B que depende de A)
- Inicialização antecipada de todas as features no bootstrap
