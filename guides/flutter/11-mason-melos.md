# Melos + Mason no Flutter – Guia de Referência

## Índice

- [1. Conceitos](#1-conceitos)
- [2. Pré-requisitos](#2-pré-requisitos)
- [3. Estrutura do monorepo](#3-estrutura-do-monorepo)
- [4. Pub Workspaces (raiz)](#4-pub-workspaces-raiz)
- [5. Configurando o Melos](#5-configurando-o-melos)
- [6. Inicializando o Mason no monorepo](#6-inicializando-o-mason-no-monorepo)
- [7. Registrando bricks](#7-registrando-bricks)
- [8. Integrando Melos + Mason](#8-integrando-melos--mason)
- [9. Organização de bricks para times](#9-organização-de-bricks-para-times)
- [10. Scripts úteis no dia a dia](#10-scripts-úteis-no-dia-a-dia)
- [11. Diagnóstico de problemas](#11-diagnóstico-de-problemas)
- [12. Projeto: Gerador de features: brick de feature, hook e registro no workspace](#12-projeto-gerador-de-features-brick-de-feature-hook-e-registro-no-workspace)
- [13. Resumo](#13-resumo)

---

## 1. Conceitos

### Melos

- Ferramenta para **gerenciar monorepos Dart/Flutter**.
- Orquestra comandos (`pub get`, `test`, `analyze` etc.) em múltiplos packages e apps.
- Funciona em cima de **Pub Workspaces** (nativo do Dart SDK 3.0+).

### Mason

- Ferramenta de **geração de código** baseada em _bricks_ (templates).
- Usada para gerar páginas, features, widgets, módulos etc.
- Padroniza a estrutura e acelera o desenvolvimento.

### Integração Melos + Mason

Não existe integração "mágica" entre as ferramentas. A integração acontece quando o **Melos executa comandos do Mason** via scripts:

```
Melos → orquestração do monorepo
Mason → geração de código dentro dos packages/apps
```

O `mason.yaml` fica centralizado na raiz do repositório. Os scripts do Melos determinam em qual package o Mason executa.

---

## 2. Pré-requisitos

Dart ou Flutter instalado. Instalar os dois CLIs:

```bash
dart pub global activate melos
dart pub global activate mason_cli
```

> Se os comandos não funcionarem após a instalação, verifique se o diretório de binários globais do pub está no `PATH`:
> - Linux/macOS: `~/.pub-cache/bin`
> - Windows: `%LOCALAPPDATA%\Pub\Cache\bin`

---

## 3. Estrutura do monorepo

Estrutura mínima recomendada:

```
my_repo/
 ├─ apps/
 │   └─ app_one/
 ├─ packages/
 │   ├─ core/
 │   └─ design_system/
 ├─ bricks/
 │   ├─ feature/
 │   └─ widget/
 ├─ mason.yaml
 └─ pubspec.yaml
```

Criando rapidamente:

```bash
mkdir -p my_repo/apps my_repo/packages my_repo/bricks
cd my_repo

flutter create apps/app_one
flutter create --template=package packages/core
flutter create --template=package packages/design_system
```

---

## 4. Pub Workspaces (raiz)

Crie o `pubspec.yaml` **na raiz do repositório** para declarar o workspace:

```yaml
name: my_repo_workspace
publish_to: "none"

environment:
  sdk: ">=3.0.0 <4.0.0"

workspace:
  - apps/*
  - packages/*
```

Isso habilita o suporte a monorepo para o Melos e para o próprio `dart pub`.

---

## 5. Configurando o Melos

No mesmo `pubspec.yaml` da raiz, adicione a seção `melos` com os scripts:

```yaml
melos:
  scripts:
    bootstrap:
      run: melos bootstrap
      description: "Resolve e linka dependências do workspace"

    get:
      run: melos exec -- flutter pub get
      description: "flutter pub get em todos os packages e apps"

    analyze:
      run: melos exec -- flutter analyze
      description: "flutter analyze em todos os packages e apps"

    test:
      run: melos exec -- flutter test
      description: "flutter test em todos os packages e apps"
```

Inicializar o workspace:

```bash
melos bootstrap
```

---

## 6. Inicializando o Mason no monorepo

Na raiz do repositório:

```bash
mason init
```

Isso cria o `mason.yaml`, que será o **catálogo central de bricks** do monorepo. Todos os packages e apps compartilham esse catálogo.

---

## 7. Registrando bricks

### Brick do BrickHub (remoto)

```yaml
bricks:
  hello: 0.1.0+2
```

### Brick local (recomendado para times)

```yaml
bricks:
  feature:
    path: bricks/feature
  widget:
    path: bricks/widget
```

Após editar o `mason.yaml`, instale os bricks:

```bash
mason get
```

### Mini-projeto: brick que gera um pacote já registrado no workspace

**Objetivo:** `mason make package` cria `packages/<nome>` e, como o `pubspec.yaml` da raiz usa o glob `packages/*`, o pacote já nasce membro do workspace.

Árvore:

```
bricks/package/
 ├─ brick.yaml
 └─ __brick__/{{name.snakeCase()}}/
     ├─ pubspec.yaml
     ├─ lib/{{name.snakeCase()}}.dart
     └─ test/{{name.snakeCase()}}_test.dart
```

`mason.yaml` (raiz):

```yaml
bricks:
  package:
    path: bricks/package
```

`bricks/package/brick.yaml`:

```yaml
name: package
description: Pacote Dart membro do workspace
version: 0.1.0

environment:
  mason: ">=0.1.0-dev.50 <0.1.0"

vars:
  name:
    type: string
    description: Nome do pacote (snake_case)
    default: meu_pacote
    prompt: Nome do pacote?
```

`__brick__/{{name.snakeCase()}}/pubspec.yaml`:

```yaml
name: {{name.snakeCase()}}
description: Pacote {{name.sentenceCase()}}.
version: 0.1.0
publish_to: none
resolution: workspace

environment:
  sdk: ^3.6.0

dev_dependencies:
  test: ^1.25.0
```

`lib/{{name.snakeCase()}}.dart` e `test/{{name.snakeCase()}}_test.dart`:

```dart
// lib/{{name.snakeCase()}}.dart
String {{name.camelCase()}}Hello() => 'Olá de {{name.snakeCase()}}';

// test/{{name.snakeCase()}}_test.dart
import 'package:{{name.snakeCase()}}/{{name.snakeCase()}}.dart';
import 'package:test/test.dart';

void main() {
  test('hello', () => expect({{name.camelCase()}}Hello(), contains('{{name.snakeCase()}}')));
}
```

Rodar:

```bash
mason get
mason make package --name pagamentos -o packages
melos bootstrap
melos list
```

**O que observar:**
- `pagamentos` aparece em `melos list` sem tocar no `pubspec.yaml` da raiz (o glob já o inclui).
- `melos exec --scope=pagamentos -- dart test` roda o teste gerado.
- Se a raiz listasse pacotes um a um, seria preciso editar a lista: motivo para preferir o glob.

---

## 8. Integrando Melos + Mason

A integração acontece via **scripts do Melos** que chamam o Mason no contexto correto de cada package ou app.

### Exemplo no pubspec.yaml da raiz

```yaml
melos:
  scripts:
    mason:get:
      run: mason get
      description: "Baixa os bricks do mason.yaml da raiz"

    gen:feature:app_one:
      run: melos exec --scope="app_one" -- mason make feature -o lib/src/features
      description: "Gera uma feature dentro do app_one"

    gen:widget:design_system:
      run: melos exec --scope="design_system" -- mason make widget -o lib/src/widgets
      description: "Gera um widget dentro do design_system"
```

### Executando

```bash
melos run mason:get
melos run gen:feature:app_one
```

### O que acontece por baixo

- `melos exec --scope="app_one"` muda o diretório de trabalho para `apps/app_one/`
- O Mason executa dentro desse diretório
- O `-o lib/src/features` define onde os arquivos serão gerados dentro do package

---

## 9. Organização de bricks para times

Mantenha os bricks no repositório, versionados com o código:

```
bricks/
 ├─ feature/       ← gera feature completa (UI + state + domain + data)
 ├─ page/          ← gera uma página simples
 └─ widget/        ← gera widget isolado

mason.yaml         ← referencia os bricks acima por path
```

**Benefícios desta organização:**
- Bricks evoluem junto com o projeto
- Todo o time usa exatamente os mesmos templates
- Revisão de bricks via pull request

### Mini-projeto: hooks pre-gen e post-gen

**Objetivo:** validar o nome **antes** de gerar e formatar o código **depois**. Estenda o brick `package` do mini-projeto anterior com a pasta `hooks/`:

```
bricks/package/hooks/
 ├─ pubspec.yaml
 ├─ pre_gen.dart
 └─ post_gen.dart
```

`hooks/pubspec.yaml`:

```yaml
name: package_hooks
environment:
  sdk: ">=3.0.0 <4.0.0"
dependencies:
  mason: ^0.1.0
```

`hooks/pre_gen.dart`:

```dart
import 'dart:io';
import 'package:mason/mason.dart';

void run(HookContext context) {
  final name = context.vars['name'] as String;
  if (!RegExp(r'^[a-z][a-z0-9_]*$').hasMatch(name)) {
    context.logger.err('Use snake_case minúsculo. Recebido: $name');
    exit(1);
  }
}
```

`hooks/post_gen.dart` (o diretório de trabalho do hook é o de saída, `packages/`):

```dart
import 'dart:io';
import 'package:mason/mason.dart';

Future<void> run(HookContext context) async {
  final name = context.vars['name'] as String;
  final progress = context.logger.progress('Formatando $name');
  await Process.run('dart', ['format', name], runInShell: true);
  progress.complete('$name formatado');
}
```

Rodar:

```bash
mason get
mason make package --name "Pagamentos Pix" -o packages
mason make package --name pix -o packages
```

**O que observar:**
- O primeiro comando falha no pre-gen e **nenhum arquivo** é criado; o segundo gera e formata.
- `runInShell: true` é o que faz `dart` ser encontrado igualmente no PowerShell e no Git Bash/Windows.
- Hooks são Dart puro: qualquer lógica (ler arquivos, chamar CLIs) cabe ali.

---

## 10. Scripts úteis no dia a dia

Kit completo de scripts para um monorepo Flutter:

```yaml
melos:
  scripts:
    # Setup
    bootstrap:
      run: melos bootstrap
      description: "Inicializa o workspace"

    mason:get:
      run: mason get
      description: "Instala os bricks do mason.yaml"

    # Qualidade
    get:
      run: melos exec -- flutter pub get
    analyze:
      run: melos exec -- flutter analyze
    test:
      run: melos exec -- flutter test
    format:
      run: melos exec -- dart format .

    # Geração de código
    gen:feature:
      run: melos exec --scope="app_one" -- mason make feature -o lib/src/features
      description: "Gera feature no app_one"

    gen:widget:
      run: melos exec --scope="design_system" -- mason make widget -o lib/src/widgets
      description: "Gera widget no design_system"
```

### Mini-projeto: script que roda `mason make` e `melos bootstrap`

**Objetivo:** um comando só para criar um pacote e deixá-lo pronto, reaproveitando o brick `package`. Crie `tool/new_package.dart`:

```dart
import 'dart:io';

Future<void> _run(String cmd, List<String> args) async {
  final p = await Process.start(cmd, args,
      runInShell: true, mode: ProcessStartMode.inheritStdio);
  final code = await p.exitCode;
  if (code != 0) exit(code);
}

Future<void> main(List<String> args) async {
  if (args.length != 1) {
    stderr.writeln('uso: dart run tool/new_package.dart <nome>');
    exit(64);
  }
  await _run('mason', ['make', 'package', '--name', args.first, '-o', 'packages']);
  await _run('melos', ['bootstrap']);
  await _run('melos', ['list']);
}
```

Rodar na raiz:

```bash
dart run tool/new_package.dart relatorios
```

**O que observar:**
- Cada etapa aborta o script se falhar (código de saída propagado), então o bootstrap nunca roda sobre uma geração quebrada.
- `runInShell: true` e `inheritStdio` fazem o mesmo script funcionar no PowerShell e no Git Bash, mostrando os prompts do Mason.
- Na seção 12 o mesmo padrão ganha um passo de teste.

---

## 11. Diagnóstico de problemas

| Problema | O que verificar |
|---|---|
| `melos` não encontrado | `~/.pub-cache/bin` no PATH |
| `mason` não encontrado | `~/.pub-cache/bin` no PATH |
| `melos bootstrap` falha | `pubspec.yaml` da raiz com `workspace:` correto |
| `mason get` falha | `mason.yaml` com paths de bricks corretos |
| Brick não gerado no lugar certo | Flag `-o` no comando `mason make` |
| `melos exec` não executa no package correto | `--scope` com o nome exato do package |

Verificação rápida do ambiente:

```bash
melos --version
mason --version
melos exec --scope="app_one" -- mason --version
```

---

## 12. Projeto: Gerador de features: brick de feature, hook e registro no workspace

**Objetivo:** `dart run tool/new_feature.dart pedidos` cria o pacote `packages/feature_pedidos` (controller, página e teste), o hook registra a dependência no app, o Melos faz o bootstrap e o teste gerado já roda. Parte do monorepo da seção 3, com `apps/app_one` e glob `packages/*`.

Árvore do que você vai criar:

```
bricks/feature/
 ├─ brick.yaml
 ├─ hooks/ (pubspec.yaml, pre_gen.dart, post_gen.dart)
 └─ __brick__/feature_{{name.snakeCase()}}/
     ├─ pubspec.yaml
     ├─ lib/feature_{{name.snakeCase()}}.dart
     ├─ lib/src/{{name.snakeCase()}}_controller.dart
     ├─ lib/src/{{name.snakeCase()}}_page.dart
     └─ test/{{name.snakeCase()}}_controller_test.dart
tool/new_feature.dart
```

`mason.yaml` e `bricks/feature/brick.yaml`:

```yaml
# mason.yaml
bricks:
  feature:
    path: bricks/feature

# brick.yaml
name: feature
description: Feature Flutter como pacote do workspace
version: 0.1.0
environment:
  mason: ">=0.1.0-dev.50 <0.1.0"
vars:
  name:
    type: string
    description: Nome da feature (snake_case)
    prompt: Nome da feature?
```

`__brick__/feature_{{name.snakeCase()}}/pubspec.yaml`:

```yaml
name: feature_{{name.snakeCase()}}
version: 0.1.0
publish_to: none
resolution: workspace

environment:
  sdk: ^3.6.0

dependencies:
  flutter:
    sdk: flutter

dev_dependencies:
  flutter_test:
    sdk: flutter
```

`lib/feature_{{name.snakeCase()}}.dart` e `lib/src/{{name.snakeCase()}}_controller.dart`:

```dart
// feature_{{name.snakeCase()}}.dart
export 'src/{{name.snakeCase()}}_controller.dart';
export 'src/{{name.snakeCase()}}_page.dart';

// {{name.snakeCase()}}_controller.dart
import 'package:flutter/foundation.dart';

class {{name.pascalCase()}}Controller extends ChangeNotifier {
  int _count = 0;
  int get count => _count;

  void increment() {
    _count++;
    notifyListeners();
  }
}
```

`lib/src/{{name.snakeCase()}}_page.dart`:

```dart
import 'package:flutter/material.dart';
import '{{name.snakeCase()}}_controller.dart';

class {{name.pascalCase()}}Page extends StatefulWidget {
  const {{name.pascalCase()}}Page({super.key});

  @override
  State<{{name.pascalCase()}}Page> createState() => _{{name.pascalCase()}}PageState();
}

class _{{name.pascalCase()}}PageState extends State<{{name.pascalCase()}}Page> {
  final _controller = {{name.pascalCase()}}Controller();

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('{{name.titleCase()}}')),
        body: Center(
          child: ListenableBuilder(
            listenable: _controller,
            builder: (_, __) => Text('${_controller.count}'),
          ),
        ),
        floatingActionButton: FloatingActionButton(
          onPressed: _controller.increment,
          child: const Icon(Icons.add),
        ),
      );
}
```

`test/{{name.snakeCase()}}_controller_test.dart`:

```dart
import 'package:feature_{{name.snakeCase()}}/feature_{{name.snakeCase()}}.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('increment soma 1', () {
    final c = {{name.pascalCase()}}Controller()..increment();
    expect(c.count, 1);
  });
}
```

`hooks/pubspec.yaml` e `hooks/pre_gen.dart`:

```yaml
name: feature_hooks
environment:
  sdk: ">=3.0.0 <4.0.0"
dependencies:
  mason: ^0.1.0
```

```dart
import 'dart:io';
import 'package:mason/mason.dart';

void run(HookContext context) {
  final name = context.vars['name'] as String;
  if (!RegExp(r'^[a-z][a-z0-9_]*$').hasMatch(name)) {
    context.logger.err('Use snake_case minúsculo. Recebido: $name');
    exit(1);
  }
  if (Directory('feature_$name').existsSync()) {
    context.logger.err('feature_$name já existe.');
    exit(1);
  }
}
```

`hooks/post_gen.dart` registra a dependência no `apps/app_one/pubspec.yaml` (idempotente) e formata:

```dart
import 'dart:io';
import 'package:mason/mason.dart';

Directory? _workspaceRoot() {
  var dir = Directory.current.parent;
  while (true) {
    final f = File('${dir.path}/pubspec.yaml');
    if (f.existsSync() && f.readAsStringSync().contains('workspace:')) return dir;
    if (dir.parent.path == dir.path) return null;
    dir = dir.parent;
  }
}

Future<void> run(HookContext context) async {
  final feature = 'feature_${context.vars['name']}';
  final root = _workspaceRoot();
  if (root == null) {
    context.logger.warn('Raiz do workspace não encontrada; registre à mão.');
    return;
  }
  final app = File('${root.path}/apps/app_one/pubspec.yaml');
  final text = app.readAsStringSync();
  if (!text.contains('  $feature:')) {
    app.writeAsStringSync(text.replaceFirstMapped(
      RegExp(r'^dependencies:[ \t]*\r?\n', multiLine: true),
      (m) => '${m[0]}  $feature: any\n',
    ));
    context.logger.info('$feature adicionado às dependências do app_one');
  }
  await Process.run('dart', ['format', feature], runInShell: true);
}
```

`tool/new_feature.dart`:

```dart
import 'dart:io';

Future<void> _run(String cmd, List<String> args) async {
  final p = await Process.start(cmd, args,
      runInShell: true, mode: ProcessStartMode.inheritStdio);
  final code = await p.exitCode;
  if (code != 0) exit(code);
}

Future<void> main(List<String> args) async {
  if (args.length != 1) {
    stderr.writeln('uso: dart run tool/new_feature.dart <nome_snake_case>');
    exit(64);
  }
  final name = args.first;
  await _run('mason', ['get']);
  await _run('mason', ['make', 'feature', '--name', name, '-o', 'packages']);
  await _run('melos', ['bootstrap']);
  await _run('melos', ['exec', '--scope=feature_$name', '--', 'flutter', 'test']);
}
```

Rodar (PowerShell ou Git Bash, na raiz):

```bash
dart run tool/new_feature.dart pedidos
dart run tool/new_feature.dart Pedidos
git status
```

**O que observar:**
- O primeiro comando cria o pacote, adiciona `feature_pedidos: any` ao `app_one`, faz o bootstrap e executa o teste gerado; tudo em um passo.
- O segundo falha no pre-gen (nome inválido) antes de escrever qualquer arquivo.
- `git status` mostra só o novo pacote e a linha em `apps/app_one/pubspec.yaml`: revisável em pull request.
- Para usar a feature, importe `package:feature_pedidos/feature_pedidos.dart` no app e aponte uma rota para `PedidosPage`.

---

## 13. Resumo

| Ferramenta | Responsabilidade |
|---|---|
| **Melos** | Organiza e orquestra o monorepo |
| **Mason** | Gera código a partir de templates (bricks) |
| **`mason.yaml`** | Catálogo central de bricks, na raiz do repositório |
| **Scripts Melos** | Ponto de entrada para geração de código em qualquer package |

O fluxo básico de setup é:

1. `melos bootstrap` — inicializa o workspace
2. `mason get` — instala os bricks
3. `melos run gen:<nome>` — gera código no package correto
