# Melos – Guia de Referência

## Índice

- [1. O que é o Melos?](#1-o-que-é-o-melos)
- [2. Quando usar](#2-quando-usar)
- [3. Instalação](#3-instalação)
- [4. Estrutura de um monorepo](#4-estrutura-de-um-monorepo)
- [5. Configuração da raiz (pubspec.yaml)](#5-configuração-da-raiz-pubspecyaml)
- [6. Configuração dos packages](#6-configuração-dos-packages)
- [7. Comandos principais](#7-comandos-principais)
- [8. Scripts personalizados](#8-scripts-personalizados)
- [9. Filtrando packages com exec](#9-filtrando-packages-com-exec)
- [10. Versionamento automático](#10-versionamento-automático)
- [11. Publicação no pub.dev](#11-publicação-no-pubdev)
- [12. Integração com CI/CD](#12-integração-com-cicd)
- [13. Projeto: Monorepo com app, design system e core, scripts de CI](#13-projeto-monorepo-com-app-design-system-e-core-scripts-de-ci)

---

## 1. O que é o Melos?

**Melos** é uma ferramenta de linha de comando (CLI) para projetos **Dart e Flutter** que adotam a abordagem de **monorepo** — múltiplos packages dentro de um único repositório git.

Foi inspirado no **Lerna** (ecossistema JavaScript) e é mantido pela equipe da **Invertase**. Funciona em cima do suporte nativo a **Pub Workspaces**, disponível a partir do Dart SDK 3.0.

**Principais objetivos:**
- Gerenciar múltiplos packages de forma centralizada
- Automatizar tarefas repetitivas (testes, análise, build, geração de código)
- Facilitar versionamento semântico e publicação
- Padronizar fluxos de desenvolvimento em times

> **Não confundir com `rps`:** o Melos também usa uma chave `scripts:` no `pubspec.yaml` (seção `melos.scripts`) e roda comandos por alias curto, o que parece idêntico ao [`rps`](01-scripts.md). A diferença é o escopo: `rps` roda o comando em **um único projeto**; os scripts do Melos rodam (via `melos exec`) em **todos os packages do monorepo** de uma vez, com filtros por nome/dependência/diretório. Se o seu repositório tem só um app, sem `packages/` separados, você quer `rps`, não Melos — ver a comparação completa em [01-scripts.md, seção 2](01-scripts.md#2-rps-vs-melos-não-são-a-mesma-coisa).

---

## 2. Quando usar

| Situação | Usar Melos? |
|---|---|
| Repositório com múltiplos apps ou packages | Sim |
| Código compartilhado entre projetos (design system, utils, api_client) | Sim |
| Testes e análise precisam rodar em vários packages | Sim |
| Versionamento e release automatizados | Sim |
| App único sem packages separados | Não é necessário |

---

## 3. Instalação

### Como dependência de desenvolvimento (recomendado)

Adicione ao `pubspec.yaml` da raiz:

```yaml
dev_dependencies:
  melos: ^7.0.0
```

### Globalmente

```bash
dart pub global activate melos
```

> Prefira a instalação como `dev_dependency` para que todos no time usem a mesma versão, controlada pelo `pubspec.yaml`.

---

## 4. Estrutura de um monorepo

```
my_project/
 ├─ pubspec.yaml          ← raiz do workspace
 ├─ apps/
 │   └─ app_flutter/
 │       └─ pubspec.yaml
 └─ packages/
     ├─ shared_ui/
     │   └─ pubspec.yaml
     ├─ utils/
     │   └─ pubspec.yaml
     └─ api_client/
         └─ pubspec.yaml
```

Cada diretório em `apps/` e `packages/` é um package Dart independente com seu próprio `pubspec.yaml`.

---

## 5. Configuração da raiz (pubspec.yaml)

O `pubspec.yaml` da raiz declara o workspace e os scripts do Melos:

```yaml
name: my_project
publish_to: none

environment:
  sdk: ">=3.0.0 <4.0.0"

workspace:
  - apps/app_flutter
  - packages/shared_ui
  - packages/utils
  - packages/api_client

dev_dependencies:
  melos: ^7.0.0

melos:
  scripts:
    bootstrap:
      run: melos bootstrap
      description: "Instala dependências e linka packages locais"

    get:
      run: melos exec -- flutter pub get
      description: "flutter pub get em todos os packages"

    analyze:
      run: melos exec -- dart analyze
      description: "Análise estática em todos os packages"

    test:
      run: melos exec -- flutter test
      description: "Testes em todos os packages"

    format:
      run: melos exec -- dart format .
      description: "Formata código em todos os packages"
```

---

## 6. Configuração dos packages

Em cada `pubspec.yaml` de package do workspace, declare a resolução compartilhada:

```yaml
name: shared_ui
publish_to: none
resolution: workspace

environment:
  sdk: ">=3.0.0 <4.0.0"
```

O campo `resolution: workspace` instrui o Dart a usar as versões resolvidas pelo workspace raiz, garantindo consistência entre todos os packages.

### Mini-projeto: workspace com 2 pacotes e 1 app

**Objetivo:** montar o menor monorepo possível (`core`, `ui_kit` e `cli_app`), ver o Pub Workspaces resolvendo tudo de uma vez e o `melos bootstrap` ligando os pacotes locais sem `path:`.

Crie os projetos **antes** do `pubspec.yaml` da raiz (funciona em PowerShell e Git Bash):

```bash
dart create -t package packages/core
dart create -t package packages/ui_kit
dart create -t console apps/cli_app
```

Árvore final:

```
mini_workspace/
 ├─ pubspec.yaml
 ├─ packages/core/      (pubspec.yaml, lib/core.dart)
 ├─ packages/ui_kit/    (pubspec.yaml, lib/ui_kit.dart)
 └─ apps/cli_app/       (pubspec.yaml, bin/cli_app.dart)
```

`pubspec.yaml` (raiz):

```yaml
name: mini_workspace
publish_to: none

environment:
  sdk: ^3.6.0

workspace:
  - packages/core
  - packages/ui_kit
  - apps/cli_app

dev_dependencies:
  melos: ^7.0.0
```

`packages/core/pubspec.yaml` (o de `ui_kit` é igual, mudando `name` e acrescentando `core:` em `dependencies`):

```yaml
name: core
description: Utilitários compartilhados.
version: 1.0.0
resolution: workspace

environment:
  sdk: ^3.6.0

dev_dependencies:
  test: ^1.25.0
```

`packages/core/lib/core.dart`:

```dart
String slugify(String text) =>
    text.trim().toLowerCase().replaceAll(RegExp(r'\s+'), '-');
```

`packages/ui_kit/lib/ui_kit.dart` e `apps/cli_app/bin/cli_app.dart`:

```dart
// ui_kit.dart
import 'package:core/core.dart';

String badge(String text) => '[${slugify(text)}]';

// cli_app.dart
import 'package:ui_kit/ui_kit.dart';

void main() => print(badge('Olá Melos'));
```

No `pubspec.yaml` do `ui_kit` declare `core: any` e no do `cli_app` declare `core: any` e `ui_kit: any` em `dependencies` (os dois com `resolution: workspace`). Não há `path:`: o workspace resolve os membros pelo nome.

Rodar:

```bash
dart pub get
dart run melos bootstrap
dart run melos list --graph
dart run apps/cli_app/bin/cli_app.dart
```

**O que observar:**
- Existe **um só** `pubspec.lock` e um só `.dart_tool/` na raiz, não um por pacote.
- `melos list --graph` mostra `cli_app` → `ui_kit` → `core`.
- Editar `slugify` reflete na hora no `cli_app`, sem republicar nada.

---

## 7. Comandos principais

### Bootstrap

Instala dependências e cria os links simbólicos entre packages locais:

```bash
melos bootstrap
```

Deve ser o primeiro comando ao clonar o repositório.

### Clean

Remove arquivos temporários e caches gerados pelo Melos:

```bash
melos clean
```

### Exec

Executa um comando em todos os packages do workspace:

```bash
melos exec -- flutter test
melos exec -- dart analyze
melos exec -- dart format .
```

### Run

Executa um script definido na seção `melos.scripts` do `pubspec.yaml`:

```bash
melos run analyze
melos run test
```

---

## 8. Scripts personalizados

Scripts são definidos na seção `melos` do `pubspec.yaml` da raiz e permitem encapsular comandos complexos com nomes simples.

```yaml
melos:
  scripts:
    # Roda testes apenas em packages que têm testes
    test:coverage:
      run: melos exec -- flutter test --coverage
      description: "Testes com cobertura"
      packageFilters:
        dirExists: test

    # Roda build_runner nos packages que o usam
    gen:
      run: melos exec -- dart run build_runner build --delete-conflicting-outputs
      description: "Geração de código com build_runner"
      packageFilters:
        dependsOn: build_runner
```

Executar:

```bash
melos run test:coverage
melos run gen
```

### Mini-projeto: `melos run test` em todos os pacotes

**Objetivo:** um único comando que roda `dart test` em cada pacote que tenha `test/`, pulando o app. Continua o workspace do mini-projeto anterior.

Acrescente ao `pubspec.yaml` da raiz:

```yaml
melos:
  scripts:
    test:
      description: Testes em todos os pacotes que têm test/
      run: dart test
      exec:
        concurrency: 1
        failFast: true
      packageFilters:
        dirExists: test
```

`packages/core/test/core_test.dart` (crie algo análogo em `ui_kit/test/`):

```dart
import 'package:core/core.dart';
import 'package:test/test.dart';

void main() {
  test('slugify troca espaços por hífen', () {
    expect(slugify('  Olá Melos '), 'olá-melos');
  });
}
```

Rodar:

```bash
dart run melos run test
dart run melos run test --no-select
```

**O que observar:**
- O Melos imprime um bloco por pacote; `cli_app` não aparece, pois não tem `test/`.
- Quebre um teste do `core`: com `failFast: true` a execução para no primeiro erro e o comando sai com código diferente de zero (é isso que o CI usa).

---

## 9. Filtrando packages com exec

O `melos exec` aceita filtros para restringir em quais packages o comando roda.

### Por nome (scope)

```bash
melos exec --scope="shared_ui" -- flutter test
```

### Por dependência

```bash
# Apenas packages que dependem de shared_ui
melos exec --depends-on="shared_ui" -- flutter test
```

### Por existência de diretório

```bash
# Apenas packages que têm a pasta test/
melos exec --dir-exists="test" -- flutter test
```

### Dentro de scripts

```yaml
melos:
  scripts:
    test:
      run: melos exec -- flutter test
      packageFilters:
        dirExists: test
        ignore:
          - app_flutter  # exclui o app principal dos testes de unidade
```

---

## 10. Versionamento automático

Melos suporta versionamento semântico automático baseado em **Conventional Commits**:

| Prefixo do commit | Efeito na versão |
|---|---|
| `feat:` | Minor bump (`1.0.0` → `1.1.0`) |
| `fix:` | Patch bump (`1.0.0` → `1.0.1`) |
| `feat!:` ou `BREAKING CHANGE` | Major bump (`1.0.0` → `2.0.0`) |
| `chore:`, `docs:`, `refactor:` | Sem bump de versão |

### Comando

```bash
melos version
```

O que ele faz:
1. Lê os commits desde a última tag de cada package
2. Calcula a nova versão de acordo com os commits
3. Atualiza o `version` no `pubspec.yaml` de cada package afetado
4. Gera ou atualiza o `CHANGELOG.md` de cada package
5. Cria commits e tags git automaticamente

### Mini-projeto: versionamento com Conventional Commits

**Objetivo:** ver o `melos version` calcular versões diferentes por pacote a partir do histórico. Use o workspace anterior com todos os pacotes em `version: 1.0.0` e **sem** `publish_to: none` (pacotes privados são ignorados pelo `version`).

Acrescente em `melos:` na raiz:

```yaml
melos:
  command:
    version:
      message: "chore(release): publish packages"
      linkToCommits: false
```

Preparar a linha de base:

```bash
git init
git add .
git commit -m "chore: initial workspace"
git tag core-v1.0.0
git tag ui_kit-v1.0.0
git tag cli_app-v1.0.0
```

Fazer mudanças e commits convencionais:

```bash
# edite packages/core/lib/core.dart: adicione uma função titleCase()
git commit -am "feat(core): add titleCase"
# edite packages/ui_kit/lib/ui_kit.dart: corrija um detalhe no badge
git commit -am "fix(ui_kit): trim badge text"
```

Calcular as versões sem criar tags (use um branch descartável):

```bash
git switch -c teste-release
dart run melos version --yes --no-git-tag-version
git diff --stat
```

**O que observar:**
- `core` sobe para `1.1.0` (`feat`) e ganha `CHANGELOG.md` com a entrada.
- `ui_kit` sobe por causa do `fix` e ainda recebe a restrição atualizada para o novo `core`.
- `cli_app` não teve commit próprio, mas depende dos dois: sofre bump de dependência (patch).
- Descarte o teste com `git switch master` e `git branch -D teste-release` (ou o nome do seu branch principal).

---

## 11. Publicação no pub.dev

Publica todos os packages do workspace que têm alterações de versão:

```bash
melos publish
```

Flags úteis:

```bash
# Publica sem confirmação interativa (ideal para CI/CD)
melos publish --no-dry-run --yes
```

> Por padrão, `melos publish` faz um _dry run_ (simulação). Use `--no-dry-run` para publicar de verdade.

---

## 12. Integração com CI/CD

Exemplo de pipeline GitHub Actions para um monorepo com Melos:

```yaml
name: CI

on: [push, pull_request]

jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: subosito/flutter-action@v2
        with:
          flutter-version: "3.22.3"
          cache: true

      - name: Instalar Melos
        run: dart pub global activate melos

      - name: Bootstrap
        run: melos bootstrap

      - name: Análise estática
        run: melos run analyze

      - name: Testes
        run: melos run test

  release:
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    needs: ci
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0  # necessário para o melos version ler o histórico git

      - uses: subosito/flutter-action@v2
        with:
          flutter-version: "3.22.3"

      - run: dart pub global activate melos
      - run: melos bootstrap
      - run: melos version --no-git-tag-version
      - run: melos publish --no-dry-run --yes
```

---

## 13. Projeto: Monorepo com app, design system e core, scripts de CI

**Objetivo:** um monorepo realista com três camadas (`core` em Dart puro, `design_system` em Flutter, `shop_app`), um script `check` que reúne formatação, análise e testes, e um workflow de CI que apenas chama esse script. Requer Flutter com Dart 3.6 ou superior.

Criar (antes do `pubspec.yaml` da raiz):

```bash
dart create -t package packages/core
flutter create --template=package packages/design_system
flutter create --empty --org com.acme apps/shop_app
```

Árvore resultante:

```
acme_monorepo/
 ├─ .github/workflows/ci.yaml
 ├─ pubspec.yaml
 ├─ packages/
 │   ├─ core/            lib/core.dart, lib/src/money.dart, test/money_test.dart
 │   └─ design_system/   lib/design_system.dart, lib/src/price_tag.dart, test/price_tag_test.dart
 └─ apps/shop_app/       lib/main.dart
```

`pubspec.yaml` (raiz):

```yaml
name: acme_monorepo
publish_to: none

environment:
  sdk: ^3.6.0

workspace:
  - packages/core
  - packages/design_system
  - apps/shop_app

dev_dependencies:
  melos: ^7.0.0

melos:
  scripts:
    format:check:
      description: Falha se algo não estiver formatado
      run: dart format --output=none --set-exit-if-changed .
      exec:
        concurrency: 4

    analyze:
      description: Análise estática, infos também falham
      run: dart analyze --fatal-infos
      exec:
        concurrency: 4

    test:dart:
      description: Testes dos pacotes Dart puros
      run: dart test
      exec:
        failFast: true
      packageFilters:
        flutter: false
        dirExists: test

    test:flutter:
      description: Testes dos pacotes Flutter
      run: flutter test
      exec:
        failFast: true
      packageFilters:
        flutter: true
        dirExists: test

    check:
      description: Tudo que o CI exige, na ordem
      steps:
        - format:check
        - analyze
        - test:dart
        - test:flutter
```

`packages/core/pubspec.yaml` (o `design_system` troca `name`, usa `flutter: sdk: flutter` em `dependencies`, `flutter_test` em `dev_dependencies` e acrescenta `core: any`):

```yaml
name: core
version: 0.1.0
publish_to: none
resolution: workspace

environment:
  sdk: ^3.6.0

dev_dependencies:
  test: ^1.25.0
```

`packages/core/lib/core.dart` e `lib/src/money.dart`:

```dart
// core.dart
export 'src/money.dart';

// src/money.dart
String formatBrl(int cents) {
  final reais = (cents ~/ 100).toString();
  final resto = (cents % 100).toString().padLeft(2, '0');
  return 'R\$ $reais,$resto';
}
```

`packages/core/test/money_test.dart`:

```dart
import 'package:core/core.dart';
import 'package:test/test.dart';

void main() {
  test('formata centavos em reais', () => expect(formatBrl(1990), r'R$ 19,90'));
}
```

`packages/design_system/lib/design_system.dart` e `lib/src/price_tag.dart`:

```dart
// design_system.dart
export 'src/price_tag.dart';

// src/price_tag.dart
import 'package:core/core.dart';
import 'package:flutter/material.dart';

class PriceTag extends StatelessWidget {
  const PriceTag({super.key, required this.cents});
  final int cents;

  @override
  Widget build(BuildContext context) => Text(
        formatBrl(cents),
        style: Theme.of(context).textTheme.titleLarge,
      );
}
```

`packages/design_system/test/price_tag_test.dart`:

```dart
import 'package:design_system/design_system.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('mostra o preço formatado', (tester) async {
    await tester.pumpWidget(
      const MaterialApp(home: Scaffold(body: PriceTag(cents: 500))),
    );
    expect(find.text(r'R$ 5,00'), findsOneWidget);
  });
}
```

`apps/shop_app/pubspec.yaml` (trecho; deixe o restante gerado pelo `flutter create`) e `lib/main.dart`:

```yaml
resolution: workspace
dependencies:
  flutter:
    sdk: flutter
  core: any
  design_system: any
```

```dart
import 'package:design_system/design_system.dart';
import 'package:flutter/material.dart';

void main() => runApp(
      const MaterialApp(home: Scaffold(body: Center(child: PriceTag(cents: 2990)))),
    );
```

`.github/workflows/ci.yaml`:

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: subosito/flutter-action@v2
        with:
          channel: stable
          cache: true
      - run: dart pub global activate melos
      - run: melos bootstrap
      - run: melos run check
```

Rodar localmente:

```bash
dart pub get
dart run melos bootstrap
dart run melos run check
dart run melos run test:dart
```

**O que observar:**
- A ordem do `check` é de falha rápida: formatação e análise (baratas) antes dos testes.
- `flutter: false/true` separa `dart test` de `flutter test` sem listar pacotes na mão; um novo pacote entra no fluxo só por ter `test/`.
- O CI não repete comandos: o que roda no terminal é exatamente o que roda no GitHub Actions.
- Mude `formatBrl` no `core`: o teste do `design_system` quebra, mostrando o efeito cascata entre camadas.
