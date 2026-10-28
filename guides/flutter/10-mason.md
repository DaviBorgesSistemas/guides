# Mason no Flutter – Guia de Referência

## Índice

- [1. O que é Mason?](#1-o-que-é-mason)
- [2. Componentes do ecossistema](#2-componentes-do-ecossistema)
- [3. Instalação](#3-instalação)
- [4. Inicializando no projeto](#4-inicializando-no-projeto)
- [5. O conceito de Brick](#5-o-conceito-de-brick)
- [6. Estrutura do brick.yaml](#6-estrutura-do-brickyaml)
- [7. Templates com Mustache](#7-templates-com-mustache)
- [8. Condicionais nos templates](#8-condicionais-nos-templates)
- [9. Hooks](#9-hooks)
- [10. Registrando e usando bricks](#10-registrando-e-usando-bricks)
- [11. Bricks locais vs globais](#11-bricks-locais-vs-globais)
- [12. Bundle e Unbundle](#12-bundle-e-unbundle)
- [13. Publicando no BrickHub](#13-publicando-no-brickhub)
- [14. Organização em times](#14-organização-em-times)
- [15. Roteiro do zero](#15-roteiro-do-zero)
- [16. Projeto: Brick de feature completa com hooks](#16-projeto-brick-de-feature-completa-com-hooks)
- [17. Erros comuns](#17-erros-comuns)

---

## 1. O que é Mason?

O **Mason** é uma ferramenta de **geração de código baseada em templates**. Ele permite criar estruturas padronizadas de arquivos e pastas (features, widgets, camadas, testes etc.) a partir de **bricks** (templates reutilizáveis).

Problemas que resolve:

- Copiar e colar código repetitivo entre features
- Inconsistência de nomes e estrutura de pastas
- Esquecimento de arquivos obrigatórios (ex.: arquivo de teste, barrel)
- Dificuldade de padronização em times

Com Mason, você **define o padrão uma única vez** e passa a gerá-lo automaticamente.

---

## 2. Componentes do ecossistema

### Mason (`mason`)

Biblioteca base (engine) responsável por interpretar templates e variáveis e gerar os arquivos. Normalmente usada internamente pelo CLI.

### Mason CLI (`mason_cli`)

Ferramenta de linha de comando usada no dia a dia.

| Comando | Descrição |
|---|---|
| `mason init` | Inicializa o Mason no projeto |
| `mason new <brick>` | Cria um novo brick local |
| `mason add <brick>` | Adiciona um brick ao projeto |
| `mason get` | Instala os bricks registrados no `mason.yaml` |
| `mason make <brick>` | Gera código a partir de um brick |
| `mason bundle` | Empacota um brick para distribuição |
| `mason publish` | Publica um brick no BrickHub |

### BrickHub

Repositório público de bricks em [brickhub.dev](https://brickhub.dev). Permite publicar e consumir templates prontos da comunidade.

---

## 3. Instalação

**Pré-requisito:** Dart ou Flutter instalado.

```bash
dart pub global activate mason_cli
```

Ou via Homebrew (macOS):

```bash
brew tap felangel/mason
brew install mason
```

Verificar a instalação:

```bash
mason --version
```

---

## 4. Inicializando no projeto

No diretório raiz do projeto:

```bash
mason init
```

Isso cria o arquivo `mason.yaml`, que registra todos os bricks usados no projeto:

```yaml
bricks:
  widget_template:
    path: bricks/widget_template
```

---

## 5. O conceito de Brick

Um **brick** é um template reutilizável. Estrutura mínima:

```
my_brick/
 ├─ brick.yaml       ← definição e variáveis do brick
 └─ __brick__/       ← arquivos e pastas que serão gerados
```

Criar um brick novo:

```bash
mason new my_brick
```

Com suporte a hooks:

```bash
mason new my_brick --hooks
```

---

## 6. Estrutura do brick.yaml

```yaml
name: widget_template
description: Template de Widget Flutter
vars:
  widget_name:
    type: string
    description: Nome do widget
    default: MyWidget
    prompt: Qual o nome do widget?
  is_stateful:
    type: boolean
    description: Gerar StatefulWidget?
    default: false
    prompt: Gerar StatefulWidget?
```

Cada variável:
- Exibe um prompt interativo durante o `mason make`
- Pode ter valor padrão (`default`)
- Pode ser usada tanto no nome dos arquivos quanto no conteúdo dos templates

---

## 7. Templates com Mustache

O Mason usa a sintaxe **Mustache** para interpolação nos templates.

### Variáveis no conteúdo do arquivo

```dart
class {{widget_name.pascalCase()}} extends StatelessWidget {
  const {{widget_name.pascalCase()}}({super.key});

  @override
  Widget build(BuildContext context) {
    return const SizedBox();
  }
}
```

### Variáveis no nome do arquivo

O nome do arquivo também pode usar Mustache:

```
{{widget_name.snakeCase()}}.dart
```

### Casings disponíveis

| Função | Resultado |
|---|---|
| `snakeCase()` | `my_widget` |
| `pascalCase()` | `MyWidget` |
| `camelCase()` | `myWidget` |
| `paramCase()` | `my-widget` |
| `constantCase()` | `MY_WIDGET` |

### Mini-projeto: Brick de página com nomes em snake e Pascal case

**Objetivo:** gerar `<nome>_page.dart` com a classe `<Nome>Page`, vendo o casing no **nome do arquivo** e no **conteúdo**.

```
bricks/page/
 ├─ brick.yaml
 └─ __brick__/
     └─ {{name.snakeCase()}}_page.dart
```

```yaml
# bricks/page/brick.yaml
name: page
description: Página Flutter simples
version: 0.1.0
vars:
  name:
    type: string
    description: Nome da página
    default: perfil
    prompt: Qual o nome da página?
```

```dart
// bricks/page/__brick__/{{name.snakeCase()}}_page.dart
import 'package:flutter/material.dart';

class {{name.pascalCase()}}Page extends StatelessWidget {
  const {{name.pascalCase()}}Page({super.key});

  static const routeName = '/{{name.paramCase()}}';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('{{name.titleCase()}}')),
      body: const Center(child: Text('{{name.constantCase()}}')),
    );
  }
}
```

Comandos (na raiz de um projeto Flutter):

```bash
mason init
mason add page --path bricks/page
mason make page --name "meu perfil" -o lib/pages
```

**O que observar:** o arquivo sai como `lib/pages/meu_perfil_page.dart`, a classe como `MeuPerfilPage`, a rota como `/meu-perfil` e o texto como `MEU_PERFIL`. Uma única variável alimenta cinco formas diferentes.

---

## 8. Condicionais nos templates

Use condicionais para ligar ou desligar partes do código gerado com base em variáveis booleanas.

```mustache
{{#is_stateful}}
class {{widget_name.pascalCase()}} extends StatefulWidget {
  const {{widget_name.pascalCase()}}({super.key});

  @override
  State<{{widget_name.pascalCase()}}> createState() => _{{widget_name.pascalCase()}}State();
}

class _{{widget_name.pascalCase()}}State extends State<{{widget_name.pascalCase()}}> {
  @override
  Widget build(BuildContext context) {
    return const SizedBox();
  }
}
{{/is_stateful}}

{{^is_stateful}}
class {{widget_name.pascalCase()}} extends StatelessWidget {
  const {{widget_name.pascalCase()}}({super.key});

  @override
  Widget build(BuildContext context) {
    return const SizedBox();
  }
}
{{/is_stateful}}
```

- `{{#variavel}}...{{/variavel}}` → renderiza se `true`
- `{{^variavel}}...{{/variavel}}` → renderiza se `false`

### Mini-projeto: Brick `hello` com variável e condicional

**Objetivo:** o menor brick útil, com uma variável de texto e uma booleana controlando o tom da mensagem.

```
bricks/hello/
 ├─ brick.yaml
 └─ __brick__/
     └─ hello_{{name.snakeCase()}}.md
```

```yaml
# bricks/hello/brick.yaml
name: hello
description: Gera uma saudação em Markdown
version: 0.1.0
vars:
  name:
    type: string
    description: Nome da pessoa
    default: Maria Silva
    prompt: Quem vamos cumprimentar?
  formal:
    type: boolean
    description: Usar tom formal?
    default: false
    prompt: Tom formal?
```

```markdown
<!-- bricks/hello/__brick__/hello_{{name.snakeCase()}}.md -->
# Saudação

{{#formal}}Prezado(a) {{name.titleCase()}}, seja bem-vindo(a).{{/formal}}
{{^formal}}Fala, {{name.camelCase()}}! Bora codar?{{/formal}}
```

Comandos:

```bash
mason init
mason add hello --path bricks/hello
mason make hello --name "Davi Borges" --formal true -o out
mason make hello --name "Davi Borges" --formal false -o out --on-conflict overwrite
```

**O que observar:** o arquivo `out/hello_davi_borges.md` muda de texto conforme `formal`. Sem passar as flags, o Mason pergunta via `prompt` e usa o `default` ao dar Enter.

---

## 9. Hooks

Hooks são scripts Dart executados automaticamente antes ou depois da geração de código.

```
hooks/
 ├─ pre_gen.dart    ← executa antes de gerar os arquivos
 └─ post_gen.dart   ← executa depois de gerar os arquivos
```

### Casos de uso comuns

- Validar o input do usuário antes de gerar
- Criar pastas adicionais
- Rodar `dart format` nos arquivos gerados
- Rodar `dart fix --apply`
- Exibir instruções de uso após a geração

### Exemplo de post_gen.dart

```dart
import 'package:mason/mason.dart';

void run(HookContext context) {
  final logger = context.logger;
  logger.success('Widget gerado com sucesso!');
}
```

### Mini-projeto: Hook `pre_gen` validando entrada

**Objetivo:** impedir nomes inválidos (ex.: `Meu Widget!` ou `123abc`) antes de qualquer arquivo ser criado. Adicione ao brick `hello` com `mason new hello --hooks` (ou crie a pasta à mão).

```
bricks/hello/hooks/
 ├─ pubspec.yaml
 └─ pre_gen.dart
```

```yaml
# bricks/hello/hooks/pubspec.yaml
name: hello_hooks
environment:
  sdk: ">=3.0.0 <4.0.0"
dependencies:
  mason: ">=0.1.0-dev.57 <0.1.0"
```

```dart
// bricks/hello/hooks/pre_gen.dart
import 'dart:io';
import 'package:mason/mason.dart';

void run(HookContext context) {
  final name = (context.vars['name'] as String).trim();
  final valid = RegExp(r'^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ0-9 _-]{1,29}$');

  if (!valid.hasMatch(name)) {
    context.logger.err('Nome inválido: "$name". Use 2 a 30 caracteres, começando por letra.');
    exit(1); // aborta: nada é gerado
  }

  // normaliza a variável para os templates
  context.vars = {...context.vars, 'name': name};
  context.logger.info('Nome validado: $name');
}
```

```bash
mason make hello --name "123abc" -o out      # falha, nada gerado
mason make hello --name "Ana Souza" -o out   # ok
```

**O que observar:** o `exit(1)` encerra o `make` antes de renderizar os templates; reatribuir `context.vars` altera o que chega ao Mustache.

---

## 10. Registrando e usando bricks

### Registrar no mason.yaml

```yaml
bricks:
  widget_template:
    path: bricks/widget_template
```

### Instalar os bricks registrados

```bash
mason get
```

### Gerar código

```bash
mason make widget_template
```

Com diretório de saída específico:

```bash
mason make widget_template -o lib/features/home
```

---

## 11. Bricks locais vs globais

| Tipo | Descrição | Uso ideal |
|---|---|---|
| **Local** | Versionado dentro do repositório | Times; padronização por projeto |
| **Global** | Instalado na máquina do desenvolvedor | Templates pessoais; reutilização entre projetos |

Adicionar brick global:

```bash
mason add -g meu_brick --path ./meu_brick
```

---

## 12. Bundle e Unbundle

Bundle empacota um brick em um único arquivo para distribuição ou uso em CLIs customizados.

```bash
# Empacotar
mason bundle ./bricks/widget_template -o ./bundle

# Desempacotar
mason unbundle ./bundle/widget_template.bundle -o ./bricks/widget_template
```

---

## 13. Publicando no BrickHub

```bash
mason login
mason publish
```

> **Atenção:** não é possível remover ou sobrescrever uma versão já publicada no BrickHub. Publique apenas quando o brick estiver estável.

---

## 14. Organização em times

Estrutura recomendada para projetos com múltiplos bricks:

```
/bricks
 ├─ feature/          ← gera feature completa (UI + state + domain + data)
 ├─ widget/           ← gera widget isolado
 └─ repository/       ← gera repositório + fake

mason.yaml
```

**Benefícios:**
- Padronização automática da estrutura do projeto
- Versionamento dos templates junto com o código
- Onboarding de novos devs mais rápido

---

## 15. Roteiro do zero

1. Inicializar Mason no projeto: `mason init`
2. Criar o brick: `mason new widget_template --hooks`
3. Definir variáveis no `brick.yaml`
4. Criar os arquivos template em `__brick__/`
5. Implementar hooks em `hooks/` se necessário
6. Registrar no `mason.yaml`
7. Instalar: `mason get`
8. Gerar código: `mason make widget_template`

---

## 16. Projeto: Brick de feature completa com hooks

**Objetivo:** um brick `feature` que gera, em uma tacada, `page`, `cubit`, `state`, `repository` e `test`, valida o nome no `pre_gen`, remove o teste se o usuário não quiser e formata tudo no `post_gen`.

**Pré-requisito:** projeto Flutter com `flutter_bloc` e `flutter_test` nas dependências.

### Estrutura

```
bricks/feature/
 ├─ brick.yaml
 ├─ hooks/
 │   ├─ pubspec.yaml
 │   ├─ pre_gen.dart
 │   └─ post_gen.dart
 └─ __brick__/
     └─ {{name.snakeCase()}}/
         ├─ {{name.snakeCase()}}_page.dart
         ├─ {{name.snakeCase()}}_cubit.dart
         ├─ {{name.snakeCase()}}_state.dart
         ├─ {{name.snakeCase()}}_repository.dart
         └─ {{name.snakeCase()}}_cubit_test.dart
```

### brick.yaml

```yaml
name: feature
description: Feature com page, cubit, state, repository e teste
version: 0.1.0
vars:
  name:
    type: string
    description: Nome da feature (ex.: lista_tarefas)
    default: exemplo
    prompt: Qual o nome da feature?
  with_test:
    type: boolean
    description: Gerar teste do cubit?
    default: true
    prompt: Gerar teste do cubit?
```

### Hooks

```yaml
# hooks/pubspec.yaml
name: feature_hooks
environment:
  sdk: ">=3.0.0 <4.0.0"
dependencies:
  mason: ">=0.1.0-dev.57 <0.1.0"
```

```dart
// hooks/pre_gen.dart
import 'dart:io';
import 'package:mason/mason.dart';

void run(HookContext context) {
  final name = (context.vars['name'] as String).trim();

  if (!RegExp(r'^[a-zA-Z][a-zA-Z0-9 _]{1,29}$').hasMatch(name)) {
    context.logger.err('Nome inválido: "$name" (2 a 30 caracteres, começando por letra).');
    exit(1);
  }
  if (Directory('lib').existsSync() == false) {
    context.logger.err('Rode na raiz de um projeto Flutter (pasta lib/ não encontrada).');
    exit(1);
  }
  context.vars = {...context.vars, 'name': name};
}
```

```dart
// hooks/post_gen.dart
import 'dart:io';
import 'package:mason/mason.dart';

Future<void> run(HookContext context) async {
  final name = (context.vars['name'] as String).snakeCase;
  final withTest = context.vars['with_test'] as bool;

  if (!withTest) {
    final test = File('$name/${name}_cubit_test.dart');
    if (test.existsSync()) test.deleteSync();
  }

  final progress = context.logger.progress('Formatando código');
  await Process.run('dart', ['format', name], runInShell: true);
  progress.complete();

  context.logger.success('Feature ${(context.vars['name'] as String).pascalCase} gerada.');
  context.logger.info('Próximo passo: registre ${name}_repository.dart no seu DI e a rota da página.');
}
```

### Templates

```dart
// __brick__/{{name.snakeCase()}}/{{name.snakeCase()}}_state.dart
enum {{name.pascalCase()}}Status { initial, loading, success, failure }

class {{name.pascalCase()}}State {
  const {{name.pascalCase()}}State({
    this.status = {{name.pascalCase()}}Status.initial,
    this.items = const [],
  });

  final {{name.pascalCase()}}Status status;
  final List<String> items;

  {{name.pascalCase()}}State copyWith({
    {{name.pascalCase()}}Status? status,
    List<String>? items,
  }) {
    return {{name.pascalCase()}}State(
      status: status ?? this.status,
      items: items ?? this.items,
    );
  }
}
```

```dart
// __brick__/{{name.snakeCase()}}/{{name.snakeCase()}}_repository.dart
abstract class {{name.pascalCase()}}Repository {
  Future<List<String>> fetchAll();
}

class Fake{{name.pascalCase()}}Repository implements {{name.pascalCase()}}Repository {
  @override
  Future<List<String>> fetchAll() async {
    await Future<void>.delayed(const Duration(milliseconds: 300));
    return ['{{name.titleCase()}} 1', '{{name.titleCase()}} 2'];
  }
}
```

```dart
// __brick__/{{name.snakeCase()}}/{{name.snakeCase()}}_cubit.dart
import 'package:flutter_bloc/flutter_bloc.dart';

import '{{name.snakeCase()}}_repository.dart';
import '{{name.snakeCase()}}_state.dart';

class {{name.pascalCase()}}Cubit extends Cubit<{{name.pascalCase()}}State> {
  {{name.pascalCase()}}Cubit(this._repository) : super(const {{name.pascalCase()}}State());

  final {{name.pascalCase()}}Repository _repository;

  Future<void> load() async {
    emit(state.copyWith(status: {{name.pascalCase()}}Status.loading));
    try {
      final items = await _repository.fetchAll();
      emit(state.copyWith(status: {{name.pascalCase()}}Status.success, items: items));
    } catch (_) {
      emit(state.copyWith(status: {{name.pascalCase()}}Status.failure));
    }
  }
}
```

```dart
// __brick__/{{name.snakeCase()}}/{{name.snakeCase()}}_page.dart
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import '{{name.snakeCase()}}_cubit.dart';
import '{{name.snakeCase()}}_repository.dart';
import '{{name.snakeCase()}}_state.dart';

class {{name.pascalCase()}}Page extends StatelessWidget {
  const {{name.pascalCase()}}Page({super.key});

  @override
  Widget build(BuildContext context) {
    return BlocProvider(
      create: (_) => {{name.pascalCase()}}Cubit(Fake{{name.pascalCase()}}Repository())..load(),
      child: Scaffold(
        appBar: AppBar(title: const Text('{{name.titleCase()}}')),
        body: BlocBuilder<{{name.pascalCase()}}Cubit, {{name.pascalCase()}}State>(
          builder: (context, state) => switch (state.status) {
            {{name.pascalCase()}}Status.loading ||
            {{name.pascalCase()}}Status.initial => const Center(child: CircularProgressIndicator()),
            {{name.pascalCase()}}Status.failure => const Center(child: Text('Erro ao carregar')),
            {{name.pascalCase()}}Status.success => ListView(
                children: [for (final i in state.items) ListTile(title: Text(i))],
              ),
          },
        ),
      ),
    );
  }
}
```

```dart
// __brick__/{{name.snakeCase()}}/{{name.snakeCase()}}_cubit_test.dart
import 'package:flutter_test/flutter_test.dart';

import '{{name.snakeCase()}}_cubit.dart';
import '{{name.snakeCase()}}_repository.dart';
import '{{name.snakeCase()}}_state.dart';

class _Failing implements {{name.pascalCase()}}Repository {
  @override
  Future<List<String>> fetchAll() async => throw Exception('falha');
}

void main() {
  test('load emite loading e depois success', () async {
    final cubit = {{name.pascalCase()}}Cubit(Fake{{name.pascalCase()}}Repository());
    final statuses = <{{name.pascalCase()}}Status>[];
    cubit.stream.listen((s) => statuses.add(s.status));

    await cubit.load();
    await Future<void>.delayed(Duration.zero);

    expect(statuses, [{{name.pascalCase()}}Status.loading, {{name.pascalCase()}}Status.success]);
    expect(cubit.state.items, isNotEmpty);
  });

  test('load emite failure quando o repository falha', () async {
    final cubit = {{name.pascalCase()}}Cubit(_Failing());
    await cubit.load();
    expect(cubit.state.status, {{name.pascalCase()}}Status.failure);
  });
}
```

### Rodando

```bash
mason init
mason add feature --path bricks/feature
mason make feature --name "lista tarefas" --with_test true -o lib/features
flutter test lib/features/lista_tarefas
mason make feature --name "9x" -o lib/features        # pre_gen aborta
mason make feature --name perfil --with_test false -o lib/features
```

**O que observar:**

- Uma pasta `lista_tarefas/` com cinco arquivos, todos com imports relativos coerentes (`ListaTarefasCubit`, `ListaTarefasPage`...).
- No nome inválido, nada é criado: o `pre_gen` roda antes da renderização.
- Com `--with_test false`, o `post_gen` apaga o teste; os demais arquivos permanecem formatados.
- No `copyWith`, a chave `{` fica em linha separada de `{{name...}}`: três chaves seguidas (`{{{`) seriam lidas pelo Mustache como "sem escape" e quebrariam o template.

---

## 17. Erros comuns

| Erro | Causa | Solução |
|---|---|---|
| Brick não encontrado | `mason get` não foi executado após editar o `mason.yaml` | Rodar `mason get` |
| Arquivo gerado com nome errado | Casing incorreto na variável do nome do arquivo | Verificar o uso de `snakeCase()` no nome do arquivo template |
| Código gerado sem formatação | Hook `post_gen` ausente | Adicionar `dart format` no `post_gen.dart` |
| Variável não substituída | Sintaxe Mustache incorreta | Verificar `{{variavel}}` vs `{{ variavel }}` (sem espaços extras) |
