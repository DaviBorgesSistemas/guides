# Dart Essencial – Guia de Referência

Dart 3 é a linguagem por trás do Flutter. Este capítulo cobre o que você precisa dominar para escrever código Flutter profissional: tipagem forte com null safety, classes modernas, records, pattern matching, sealed classes, programação assíncrona e isolates.

## Índice

- [1. Por que Dart e como rodar código](#1-por-que-dart-e-como-rodar-código)
- [2. Sintaxe básica e tipos](#2-sintaxe-básica-e-tipos)
  - [2.1 Variáveis, var, final e const](#21-variáveis-var-final-e-const)
  - [2.2 Tipos embutidos](#22-tipos-embutidos)
  - [2.3 Coleções](#23-coleções)
  - [2.4 Controle de fluxo](#24-controle-de-fluxo)
- [3. Null safety](#3-null-safety)
- [4. Funções](#4-funções)
- [5. Classes](#5-classes)
  - [5.1 Construtores](#51-construtores)
  - [5.2 Factory constructors](#52-factory-constructors)
  - [5.3 Herança, abstract e interfaces](#53-herança-abstract-e-interfaces)
  - [5.4 Modificadores de classe do Dart 3](#54-modificadores-de-classe-do-dart-3)
- [6. Mixins](#6-mixins)
- [7. Extensions](#7-extensions)
- [8. Generics](#8-generics)
- [9. Records](#9-records)
- [10. Pattern matching e sealed classes](#10-pattern-matching-e-sealed-classes)
- [11. Programação assíncrona](#11-programação-assíncrona)
  - [11.1 Event loop](#111-event-loop)
  - [11.2 Future e async/await](#112-future-e-asyncawait)
  - [11.3 Streams](#113-streams)
- [12. Isolates](#12-isolates)
- [13. Mini-projeto 1: CLI de tarefas](#13-mini-projeto-1-cli-de-tarefas)
- [14. Mini-projeto 2: parser JSON tipado](#14-mini-projeto-2-parser-json-tipado)
- [15. Erros comuns](#15-erros-comuns)
- [16. Projeto TaskFlow – Etapa 01: domínio em Dart puro](#16-projeto-taskflow--etapa-01-domínio-em-dart-puro)
- [17. Checklist](#17-checklist)

---

## 1. Por que Dart e como rodar código

Dart é compilado AOT (código nativo) em release e JIT em debug, o que permite o hot reload do Flutter. É fortemente tipado, com null safety sound, orientado a objetos e com recursos funcionais modernos.

```bash
dart --version
dart create -t console meu_cli      # projeto de console
cd meu_cli
dart run                            # executa bin/meu_cli.dart
dart test                           # roda testes em test/
dart analyze                        # análise estática
dart format .                       # formatação padrão
dart compile exe bin/meu_cli.dart   # binário nativo
```

Todo programa começa em `main`:

```dart
void main(List<String> args) {
  print('Olá, Dart! args=$args');
}
```

---

## 2. Sintaxe básica e tipos

### 2.1 Variáveis, var, final e const

```dart
var nome = 'Ana';            // tipo inferido: String
String sobrenome = 'Silva';  // tipo explícito
final idade = 30;            // atribuída uma vez, em runtime
const pi = 3.14159;          // constante de compilação
late String config;          // inicialização tardia (cuidado)

// const profundo: objetos imutáveis e canonicalizados
const lista = [1, 2, 3];
final agora = DateTime.now(); // não pode ser const
```

| Palavra | Quando é definida | Reatribuível | Uso típico |
|---|---|---|---|
| `var` | runtime | sim | variáveis locais com tipo óbvio |
| `final` | runtime (uma vez) | não | padrão para campos e locais |
| `const` | compilação | não | valores fixos, widgets constantes |
| `late` | primeiro acesso | depende | injeção tardia, lazy init |

Regra prática: prefira `final` por padrão; `const` sempre que possível (no Flutter reduz rebuilds).

### 2.2 Tipos embutidos

```dart
int inteiro = 42;
double decimal = 3.14;
num qualquerNumero = 10;      // int ou double
bool ativo = true;
String texto = 'Interpolação: ${inteiro + 1} e $nome';
String multi = '''
linha 1
linha 2''';
String raw = r'sem \n escape';

// Conversões
int n = int.parse('12');
int? seguro = int.tryParse('abc'); // null se falhar
String s = 42.toString();
String fixo = 3.14159.toStringAsFixed(2); // "3.14"

// dynamic desliga a checagem de tipos: evite
dynamic x = 'oi';
Object y = 'oi';              // preferível a dynamic quando precisa de "qualquer coisa"
```

### 2.3 Coleções

```dart
final numeros = <int>[1, 2, 3];
final unicos = <String>{'a', 'b', 'a'};   // Set: {a, b}
final mapa = <String, int>{'um': 1, 'dois': 2};

// Collection if / for / spread
final mostrarExtra = true;
final itens = [
  'base',
  if (mostrarExtra) 'extra',
  for (final n in numeros) 'n$n',
  ...unicos,
  ...?null,                     // spread null-aware
];

// Métodos funcionais
final dobro = numeros.map((e) => e * 2).toList();
final pares = numeros.where((e) => e.isEven).toList();
final soma = numeros.fold<int>(0, (acc, e) => acc + e);
final primeiro = numeros.firstWhere((e) => e > 1, orElse: () => -1);
final algum = numeros.any((e) => e > 2);

// Ordenação (cria cópia antes se não quiser mutar)
final ordenada = [...numeros]..sort((a, b) => b.compareTo(a));
```

`List` é mutável por padrão. Para imutável use `List.unmodifiable(...)` ou literais `const`.

### 2.4 Controle de fluxo

```dart
void fluxo(int n) {
  if (n > 0) {
    print('positivo');
  } else if (n == 0) {
    print('zero');
  } else {
    print('negativo');
  }
  // switch expression (Dart 3)
  final rotulo = switch (n) {
    0 => 'zero',
    < 0 => 'negativo',
    > 0 && < 10 => 'pequeno',
    _ => 'grande',
  };
  print(rotulo);
}
```

---

## 3. Null safety

Tipos são **não anuláveis** por padrão. `String?` aceita null; `String` nunca.

```dart
String? talvez;              // pode ser null
String certo = 'x';          // nunca null

// Operadores
final tamanho = talvez?.length;          // null-aware access -> int?
final valor = talvez ?? 'padrão';        // if-null
talvez ??= 'inicial';                    // atribui se null
final forte = talvez!;                   // assertion: lança se null (evite)

// Promoção de tipo via checagem
void imprime(String? s) {
  if (s == null) return;
  print(s.length); // s promovido para String
}

// Promoção só funciona em variáveis locais/final: campos mutáveis NÃO promovem
class Pessoa {
  String? apelido;
  void mostra() {
    final a = apelido;   // copie para local
    if (a != null) print(a.toUpperCase());
  }
}

```

| Situação | Prefira |
|---|---|
| Valor opcional de verdade | `T?` |
| Campo setado após construção | construtor com `required` ou `late final` |
| Converter `T?` em `T` | `??` com default, ou checagem explícita |
| `!` | só quando a invariante é garantida e documentada |

---

## 4. Funções

```dart
// Posicionais, nomeados, opcionais
int soma(int a, int b) => a + b;

String saudacao(String nome, {String prefixo = 'Olá', required int vezes}) =>
    List.filled(vezes, '$prefixo, $nome!').join(' ');

String opcional(String a, [String? b]) => b == null ? a : '$a$b';

void main() {
  print(saudacao('Ana', vezes: 2));
}

// Cascade
final buffer = StringBuffer()
  ..write('a')
  ..write('b');
```

Parâmetros nomeados são a convenção em Flutter (`Text('x', style: ...)`): fáceis de ler e extensíveis sem quebrar chamadas.

---

## 5. Classes

### 5.1 Construtores

```dart
class Usuario {
  final String nome;
  final int idade;
  final String? email;
  // Construtor genérico com parâmetros nomeados e inicializadores
  const Usuario({required this.nome, required this.idade, this.email});
  // Construtor nomeado
  const Usuario.anonimo() : nome = 'Anônimo', idade = 0, email = null;
  // Getter e método
  bool get maiorDeIdade => idade >= 18;
  Usuario copyWith({String? nome, int? idade, String? email}) => Usuario(
        nome: nome ?? this.nome,
        idade: idade ?? this.idade,
        email: email ?? this.email,
      );
  @override
  bool operator ==(Object other) =>
      other is Usuario &&
      other.nome == nome &&
      other.idade == idade &&
      other.email == email;
  @override
  int get hashCode => Object.hash(nome, idade, email);
  @override
  String toString() => 'Usuario($nome, $idade)';
}
```

Dart 3 também oferece **primary constructors** via parâmetros diretos (`this.nome`), como acima. Igualdade por valor não é automática: implemente `==`/`hashCode` ou use `equatable`/`freezed` (confira a versão atual no pub.dev).

### 5.2 Factory constructors

`factory` pode retornar instância existente, subtipo ou fazer validação antes de construir. Não tem acesso a `this`.

```dart
class Logger {
  static final Map<String, Logger> _cache = {};
  final String nome;
  Logger._(this.nome);
  // Singleton por nome
  factory Logger(String nome) =>
      _cache.putIfAbsent(nome, () => Logger._(nome));
  void log(String msg) => print('[$nome] $msg');
}

// Factory para desserialização
class Produto {
  final int id;
  final String titulo;
  final double preco;
  const Produto({required this.id, required this.titulo, required this.preco});
  factory Produto.fromJson(Map<String, dynamic> json) => Produto(
        id: json['id'] as int,
        titulo: json['title'] as String,
        preco: (json['price'] as num).toDouble(),
      );
  Map<String, dynamic> toJson() => {'id': id, 'title': titulo, 'price': preco};
}

```

### 5.3 Herança, abstract e interfaces

```dart
abstract class Animal {
  final String nome;
  Animal(this.nome);
  String fala();                 // abstrato
  void apresenta() => print('$nome diz ${fala()}');
}

class Cachorro extends Animal {
  Cachorro(super.nome);          // super parameters
  @override
  String fala() => 'Au';
}

```

Prefira composição a herança profunda. Em Flutter, quase tudo é composição de widgets.

### 5.4 Modificadores de classe do Dart 3

| Modificador | Efeito | Uso |
|---|---|---|
| `abstract` | não instanciável | contratos com implementação parcial |
| `interface` | só pode ser implementada fora da biblioteca | contratos puros |
| `base` | só pode ser estendida, nunca implementada | garantir invariantes da superclasse |
| `final` | não pode ser estendida/implementada fora da biblioteca | API fechada |
| `sealed` | subtipos conhecidos, switch exaustivo | modelagem de estados |

```dart
final class Config {
  const Config(this.url);
  final String url;
}
```

---

## 6. Mixins

Mixins reutilizam comportamento sem herança única. Em Flutter são comuns (`SingleTickerProviderStateMixin`, `AutomaticKeepAliveClientMixin`).

```dart
mixin Auditavel {
  final List<String> _eventos = [];
  void registra(String e) => _eventos.add('${DateTime.now()}: $e');
  List<String> get historico => List.unmodifiable(_eventos);
}

// Restringe onde o mixin pode ser aplicado
mixin Voador on Animal {
  void voa() => print('$nome voando');
}

class Passaro extends Animal with Voador, Auditavel {
  Passaro(super.nome);
  @override
  String fala() => 'Piu';
}

void main() {
  final p = Passaro('Bem-te-vi')..voa()..registra('voou');
  print(p.historico);
}
```

Em conflito, o último mixin da lista vence (linearização). Use mixins para capacidades transversais; não para estado de negócio.

---

## 7. Extensions

Adicionam métodos a tipos existentes sem herdar. Resolvidas estaticamente (não funcionam em `dynamic`).

```dart
extension StringX on String {
  String get capitalizada =>
      isEmpty ? this : '${this[0].toUpperCase()}${substring(1)}';
  bool get ehEmail => RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$').hasMatch(this);
}

extension DuracaoX on int {
  Duration get segundos => Duration(seconds: this);
  Duration get ms => Duration(milliseconds: this);
}

void main() {
  print('dart'.capitalizada);       // Dart
  print('a@b.com'.ehEmail);         // true
  print(2.segundos);                // 0:00:02.000000
}
```

No Flutter, extensions em `BuildContext` são muito usadas: `context.theme`, `context.mediaQuery`.

---

## 8. Generics

```dart
class Caixa<T> {
  final T valor;
  const Caixa(this.valor);
  Caixa<R> mapeia<R>(R Function(T) f) => Caixa(f(valor));
}

// Restrição de tipo
T maior<T extends Comparable<T>>(T a, T b) => a.compareTo(b) >= 0 ? a : b;

// Resultado genérico simples (sem dependência externa)
sealed class Resultado<T> {
  const Resultado();
}
final class Ok<T> extends Resultado<T> {
  const Ok(this.valor);
  final T valor;
}
final class Erro<T> extends Resultado<T> {
  const Erro(this.mensagem);
  final String mensagem;
}

void main() {
  print(maior(3, 9));              // 9
  print(maior('a', 'b'));          // b
  print(const Caixa(2).mapeia((v) => 'v=$v').valor);
}
```

Coleções são genéricas e **covariantes** em runtime: `List<int>` é `List<num>`, mas inserir `double` lança erro em runtime. Sempre declare o tipo (`<int>[]`).

---

## 9. Records

Tuplas anônimas, imutáveis, com igualdade por valor. Ótimas para retornar múltiplos valores sem criar classe.

```dart
(int, String) par() => (1, 'um');

({String nome, int idade}) pessoa() => (nome: 'Ana', idade: 30);

void main() {
  final (a, b) = par();                    // desestruturação
  final (:nome, :idade) = pessoa();
  print('$a $b $nome $idade');
  print(par().$1);                          // acesso posicional
  print((1, 2) == (1, 2));                  // true
}
```

| Use record quando | Use classe quando |
|---|---|
| retorno temporário de 2-3 valores | o dado tem identidade/comportamento |
| chave composta de mapa | precisa de métodos, copyWith, serialização |
| agrupar resultados de `Future.wait` | o conceito aparece na API pública |

---

## 10. Pattern matching e sealed classes

Patterns funcionam em `switch`, `if-case`, desestruturação e `for`.

```dart
Object valor = [1, 2, 3];

// if-case
if (valor case [int a, int b, ...]) {
  print('começa com $a e $b');
}

// Patterns em switch
String descreve(Object? o) => switch (o) {
      null => 'nulo',
      int n when n < 0 => 'negativo',
      int() => 'inteiro',
      String s => 'texto de ${s.length}',
      [] => 'lista vazia',
      [var x] => 'um item: $x',
      [var x, ...var resto] => '$x e mais ${resto.length}',
      {'id': int id} => 'mapa com id $id',
      (int x, int y) => 'ponto $x,$y',
      _ => 'outro',
    };

```

### Sealed classes e exaustividade

Uma classe `sealed` só pode ser estendida na mesma biblioteca; o compilador sabe todos os subtipos e **exige** que o `switch` cubra todos. É a base de modelagem de estado de UI.

```dart
sealed class TelaEstado {
  const TelaEstado();
}
class Carregando extends TelaEstado {
  const Carregando();
}
class Sucesso extends TelaEstado {
  const Sucesso(this.itens);
  final List<String> itens;
}
class Falha extends TelaEstado {
  const Falha(this.erro);
  final Object erro;
}

String render(TelaEstado s) => switch (s) {
      Carregando() => 'Carregando...',
      Sucesso(:final itens) when itens.isEmpty => 'Nada por aqui',
      Sucesso(:final itens) => 'Itens: ${itens.join(', ')}',
      Falha(:final erro) => 'Erro: $erro',
    };
```

Se adicionar um novo subtipo, todo `switch` sem `_` quebra na compilação: é o ponto. Evite `_` em switches de sealed para manter essa proteção.

---

## 11. Programação assíncrona

### 11.1 Event loop

Dart é single-thread por isolate. O event loop processa duas filas: **microtasks** (prioridade) e **eventos** (I/O, timers, toques).

```dart
import 'dart:async';

void main() {
  print('1 síncrono');
  Future(() => print('4 evento (fila de eventos)'));
  scheduleMicrotask(() => print('3 microtask'));
  Future.microtask(() => print('3b microtask'));
  print('2 síncrono');
}
// Saída: 1, 2, 3, 3b, 4
```

Trabalho síncrono pesado bloqueia o loop e trava a UI (frames perdidos). `await` não cria thread: apenas cede o controle até o resultado chegar.

### 11.2 Future e async/await

```dart
Future<String> buscaNome(int id) async {
  await Future.delayed(const Duration(milliseconds: 200));
  if (id <= 0) throw ArgumentError.value(id, 'id');
  return 'Usuário $id';
}

Future<void> demo() async {
  try {
    final nome = await buscaNome(1);
    print(nome);
  } on ArgumentError catch (e) {
    print('inválido: $e');
  } finally {
    print('fim');
  }
  // Paralelo: dispara todos e espera juntos
  final resultados = await Future.wait([buscaNome(1), buscaNome(2)]);
  print(resultados);
  // Timeout
  final r = await buscaNome(4).timeout(
    const Duration(seconds: 1),
    onTimeout: () => 'timeout',
  );
  print(r);
}
```

| Padrão | Efeito |
|---|---|
| `await a(); await b();` | sequencial (soma dos tempos) |
| `await Future.wait([a(), b()])` | paralelo (máximo dos tempos) |
| `unawaited(f())` | dispara sem esperar (de `dart:async`), explicita a intenção |
| `Future.any` | primeiro a completar |

### 11.3 Streams

Sequência assíncrona de valores. **Single-subscription** por padrão (um ouvinte); **broadcast** permite vários.

```dart
Stream<int> contagem(int ate) async* {
  for (var i = 1; i <= ate; i++) {
    await Future.delayed(const Duration(milliseconds: 100));
    yield i;
  }
}

Future<void> main() async {
  await for (final n in contagem(3)) {
    print(n);
  }
  // Transformações
  final soma = await contagem(5)
      .where((n) => n.isOdd)
      .map((n) => n * 10)
      .fold<int>(0, (a, b) => a + b);
  print(soma);
}
```

Sempre cancele `StreamSubscription` e feche `StreamController` (em Flutter, no `dispose`). Streams alimentam `StreamBuilder` e a camada de estado (Bloc, Riverpod).

---

## 12. Isolates

Isolates têm memória própria e se comunicam por mensagens. Use para trabalho CPU-bound (parse de JSON grande, imagem, criptografia). I/O assíncrono **não** precisa de isolate.

```dart
import 'dart:convert';
import 'dart:isolate';

// Isolate.run: executa uma função e devolve o resultado (Dart 2.19+)
Future<List<Map<String, dynamic>>> parseGrande(String texto) {
  return Isolate.run(() {
    final decoded = jsonDecode(texto) as List<dynamic>;
    return decoded.cast<Map<String, dynamic>>();
  });
}

Future<void> main() async {
  final r = await Isolate.run(() => List.generate(5000000, (i) => i).fold<int>(0, (a, b) => a + b));
  print(r);
}
```

No Flutter existe o atalho `compute(fn, arg)` (de `package:flutter/foundation.dart`), equivalente simples.

Restrições: o closure não pode capturar objetos não enviáveis (sockets, UI, plugins que dependem do isolate principal). Plugins de plataforma em isolates secundários exigem `BackgroundIsolateBinaryMessenger` (veja o capítulo de Platform Channels).

---

## 13. Mini-projeto 1: CLI de tarefas

Um gerenciador de tarefas em linha de comando, persistido em JSON.

```bash
dart create -t console todo_cli
cd todo_cli
```

`bin/todo_cli.dart` (versão em um arquivo; separe em `lib/` quando crescer):

```dart
import 'dart:convert';
import 'dart:io';

class Tarefa {
  Tarefa({required this.id, required this.titulo, this.feita = false});
  final int id;
  final String titulo;
  bool feita;
  factory Tarefa.fromJson(Map<String, dynamic> j) => Tarefa(
        id: j['id'] as int,
        titulo: j['titulo'] as String,
        feita: j['feita'] as bool? ?? false,
      );
  Map<String, dynamic> toJson() => {'id': id, 'titulo': titulo, 'feita': feita};
}

final _arquivo = File('tarefas.json');

Future<List<Tarefa>> carregar() async {
  if (!await _arquivo.exists()) return [];
  final lista = jsonDecode(await _arquivo.readAsString()) as List<dynamic>;
  return [for (final j in lista) Tarefa.fromJson(j as Map<String, dynamic>)];
}

Future<void> salvar(List<Tarefa> ts) => _arquivo.writeAsString(
    const JsonEncoder.withIndent('  ').convert([for (final t in ts) t.toJson()]));

Future<void> main(List<String> args) async {
  final tarefas = await carregar();
  switch (args) {
    case ['add', ...final resto] when resto.isNotEmpty:
      final id = tarefas.isEmpty ? 1 : tarefas.last.id + 1;
      tarefas.add(Tarefa(id: id, titulo: resto.join(' ')));
      await salvar(tarefas);
      print('Criada #$id');
    case ['done', final idTxt]:
      final t = tarefas.where((t) => t.id == int.tryParse(idTxt)).firstOrNull;
      if (t == null) {
        stderr.writeln('Tarefa não encontrada');
        exit(1);
      }
      t.feita = true;
      await salvar(tarefas);
    case ['list']:
      for (final t in tarefas) {
        print('[${t.feita ? 'x' : ' '}] ${t.id}. ${t.titulo}');
      }
    default:
      print('Uso: add <texto> | done <id> | list');
  }
}
```

Execute: `dart run bin/todo_cli.dart add Estudar Dart` e depois `dart run bin/todo_cli.dart list`. Desafios: comando `rm`, filtro de pendentes, pacote `args` para opções (confira a versão atual no pub.dev) e testes com `package:test`.

---

## 14. Mini-projeto 2: parser JSON tipado

Objetivo: converter respostas de API em modelos tipados com validação, sem `dynamic` vazando para o resto do app. Reusa o `Resultado<T>` sealed da seção de Generics.

```dart
import 'dart:convert';

class FormatoInvalido implements Exception {
  FormatoInvalido(this.campo, this.esperado);
  final String campo;
  final String esperado;
  @override
  String toString() => 'Campo "$campo" inválido: esperado $esperado';
}

extension JsonX on Map<String, dynamic> {
  T campo<T>(String chave) {
    final v = this[chave];
    if (v is T) return v;
    throw FormatoInvalido(chave, '$T');
  }
  T? opcional<T>(String chave) {
    final v = this[chave];
    if (v == null || v is T) return v as T?;
    throw FormatoInvalido(chave, '$T?');
  }
}

class Cliente {
  const Cliente({required this.id, required this.nome, required this.saldo, this.apelido});
  final int id;
  final String nome;
  final double saldo;
  final String? apelido;
  factory Cliente.fromJson(Map<String, dynamic> j) => Cliente(
        id: j.campo<int>('id'),
        nome: j.campo<String>('nome'),
        saldo: j.campo<num>('saldo').toDouble(),
        apelido: j.opcional<String>('apelido'),
      );
}

Resultado<List<Cliente>> parseClientes(String corpo) {
  try {
    final raiz = jsonDecode(corpo);
    if (raiz is! List) return const Erro('raiz deve ser lista');
    return Ok([for (final i in raiz) Cliente.fromJson(i as Map<String, dynamic>)]);
  } on FormatException catch (e) {
    return Erro('JSON malformado: ${e.message}');
  } on FormatoInvalido catch (e) {
    return Erro(e.toString());
  }
}

void main() {
  const json = '[{"id":1,"nome":"Ana","saldo":10},{"id":2,"nome":"Bia","saldo":2.5,"apelido":"B"}]';
  switch (parseClientes(json)) {
    case Ok(:final valor):
      for (final c in valor) {
        print('${c.nome}: ${c.saldo}');
      }
    case Erro(:final mensagem):
      print('Falhou: $mensagem');
  }
}
```

Pontos a observar: `fromJson` é um factory; `Resultado` é sealed, então o `switch` é exaustivo; JSON grande pode ir para `Isolate.run`. Em projetos reais considere `json_serializable` ou `freezed` (confira a versão atual no pub.dev) para gerar esse código.

---

## 15. Erros comuns

| Erro | Sintoma | Correção |
|---|---|---|
| Usar `!` em excesso | `Null check operator used on a null value` | tratar null com `??`, early return ou pattern |
| Esquecer `await` | Future ignorado, erro "engolido" | lint `unawaited_futures`; use `unawaited()` se intencional |
| `dynamic` em toda parte | bugs só em runtime | tipar, `as` com validação, modelos |
| Mutar lista recebida | efeitos colaterais | copiar com `[...lista]` ou `List.unmodifiable` |
| Comparar objetos sem `==` | `contains`/`Set` falham | implementar `==` e `hashCode` |
| Trabalho pesado na main | UI travada | `Isolate.run` / `compute` |
| Não cancelar Stream | vazamento de memória, callbacks após dispose | cancelar subscription, fechar controller |
| `late` sem inicializar | `LateInitializationError` | construtor `required` ou lazy com inicializador |
| `catch (e)` genérico demais | esconde bugs | capturar tipos específicos com `on` |
| `switch` com `_` em sealed | perde exaustividade | listar todos os subtipos |

---

## 16. Projeto TaskFlow – Etapa 01: domínio em Dart puro

Daqui em diante o livro tem um app único, o TaskFlow (lista de tarefas), que evolui capítulo a capítulo. Nesta etapa você cria o projeto e escreve a camada de domínio usando só Dart: nada de widgets, banco ou rede. Ao final você terá o modelo `Task` imutável, a enumeração `Priority`, um `Result` selado para validações, extensions com um record de estatísticas e testes automatizados passando.

### Passo 1 – crie o projeto

```bash
flutter create --org br.com.taskflow --project-name taskflow taskflow
cd taskflow
```

Depois, no `pubspec.yaml`, troque a `description` por `"TaskFlow - app de tarefas do livro de Flutter."`. As dependências do template (`flutter_test` e `flutter_lints`) já bastam nesta etapa. Crie as pastas `lib/core` e `lib/features/tasks/domain`: o domínio fica separado por funcionalidade (feature), e nada dentro de `domain` importa `package:flutter`.

### Passo 2 – crie lib/core/result.dart

Uma `sealed class` (seção 10) representa sucesso ou falha. O `switch` sobre ela é exaustivo, então o compilador avisa se você esquecer um caso.

```dart
// lib/core/result.dart
/// Resultado de uma operação: sucesso com valor ou falha com erro.
/// `sealed` obriga o `switch` a tratar todos os casos.
sealed class Result<T> {
  const Result();
}

final class Success<T> extends Result<T> {
  const Success(this.value);
  final T value;
}

final class Failure<T> extends Result<T> {
  const Failure(this.message);
  final String message;
}
```

### Passo 3 – crie lib/features/tasks/domain/priority.dart

Um enum avançado (com campos e construtor `const`) guarda o rótulo exibido e o peso usado na ordenação.

```dart
// lib/features/tasks/domain/priority.dart
enum Priority {
  low('Baixa', 1),
  medium('Média', 2),
  high('Alta', 3);

  const Priority(this.label, this.weight);

  final String label;
  final int weight;
}
```

### Passo 4 – crie lib/features/tasks/domain/task.dart

A tarefa é imutável: todos os campos são `final`, o construtor é `const` e a "alteração" acontece por `copyWith`. Igualdade e `hashCode` são por valor, o que será essencial quando a UI comparar estados.

```dart
// lib/features/tasks/domain/task.dart
import 'priority.dart';

/// Tarefa imutável: para "alterar", use [copyWith].
class Task {
  const Task({
    required this.id,
    required this.title,
    this.description = '',
    this.done = false,
    this.priority = Priority.medium,
    this.dueDate,
    required this.updatedAt,
  });

  final String id;
  final String title;
  final String description;
  final bool done;
  final Priority priority;
  final DateTime? dueDate;
  final DateTime updatedAt;

  Task copyWith({
    String? title,
    String? description,
    bool? done,
    Priority? priority,
    DateTime? dueDate,
    DateTime? updatedAt,
  }) {
    return Task(
      id: id,
      title: title ?? this.title,
      description: description ?? this.description,
      done: done ?? this.done,
      priority: priority ?? this.priority,
      dueDate: dueDate ?? this.dueDate,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  @override
  bool operator ==(Object other) =>
      other is Task &&
      other.id == id &&
      other.title == title &&
      other.description == description &&
      other.done == done &&
      other.priority == priority &&
      other.dueDate == dueDate &&
      other.updatedAt == updatedAt;

  @override
  int get hashCode =>
      Object.hash(id, title, description, done, priority, dueDate, updatedAt);

  @override
  String toString() => 'Task($id, $title, done: $done)';
}
```

### Passo 5 – crie lib/features/tasks/domain/task_extensions.dart

Extensions (seção 7) adicionam comportamento sem mexer na classe, e um record nomeado (seção 9) devolve as estatísticas sem criar uma classe só para isso.

```dart
// lib/features/tasks/domain/task_extensions.dart
import 'task.dart';

/// Record nomeado: um tipo leve para devolver vários valores.
typedef TaskStats = ({int total, int done, int pending});

extension TaskX on Task {
  bool isOverdue(DateTime now) =>
      !done && dueDate != null && dueDate!.isBefore(now);
}

extension TaskListX on List<Task> {
  List<Task> get pending => where((t) => !t.done).toList();
  List<Task> get completed => where((t) => t.done).toList();

  /// Mais prioritárias primeiro.
  List<Task> sortedByPriority() =>
      [...this]..sort((a, b) => b.priority.weight - a.priority.weight);

  TaskStats get stats {
    final done = completed.length;
    return (total: length, done: done, pending: length - done);
  }
}
```

### Passo 6 – crie lib/features/tasks/domain/task_validator.dart

A validação não lança exceção: devolve um `Result`, e quem chamar é obrigado a tratar os dois caminhos. O parâmetro aceita `String?` porque campos de formulário podem vir nulos.

```dart
// lib/features/tasks/domain/task_validator.dart
import '../../../core/result.dart';

/// Valida o título e devolve um [Result] em vez de lançar exceção.
Result<String> validateTitle(String? raw) {
  final title = raw?.trim() ?? '';
  if (title.isEmpty) return const Failure('Informe um título');
  if (title.length > 80) return const Failure('Máximo de 80 caracteres');
  return Success(title);
}
```

### Passo 7 – deixe o main.dart mínimo

Por enquanto o app só mostra o nome. A interface de verdade nasce na próxima etapa.

```dart
// lib/main.dart
import 'package:flutter/material.dart';

void main() => runApp(const TaskFlowApp());

class TaskFlowApp extends StatelessWidget {
  const TaskFlowApp({super.key});

  @override
  Widget build(BuildContext context) {
    return const MaterialApp(
      title: 'TaskFlow',
      home: Scaffold(body: Center(child: Text('TaskFlow'))),
    );
  }
}
```

### Passo 8 – escreva os testes

Como o domínio é Dart puro, os testes rodam em milissegundos, sem emulador. Este é o arquivo completo; o Apêndice A traz o projeto inteiro desta etapa.

```dart
// test/features/tasks/domain_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:taskflow/core/result.dart';
import 'package:taskflow/features/tasks/domain/priority.dart';
import 'package:taskflow/features/tasks/domain/task.dart';
import 'package:taskflow/features/tasks/domain/task_extensions.dart';
import 'package:taskflow/features/tasks/domain/task_validator.dart';

void main() {
  final t0 = DateTime(2025, 1, 1);
  Task make(String id, {bool done = false, Priority p = Priority.medium}) =>
      Task(id: id, title: 'T$id', done: done, priority: p, updatedAt: t0);

  test('copyWith preserva o resto e igualdade é por valor', () {
    final a = make('1');
    final b = a.copyWith(done: true);
    expect(b.done, isTrue);
    expect(b.id, a.id);
    expect(a == make('1'), isTrue);
    expect(a.hashCode, make('1').hashCode);
    expect(a == b, isFalse);
  });

  test('extensions: filtros, ordenação e record de estatísticas', () {
    final list = [
      make('1', p: Priority.low),
      make('2', done: true),
      make('3', p: Priority.high),
    ];
    expect(list.pending.length, 2);
    expect(list.sortedByPriority().first.id, '3');
    final (:total, :done, :pending) = list.stats;
    expect((total, done, pending), (3, 1, 2));
  });

  test('isOverdue', () {
    final t = make('1').copyWith(dueDate: DateTime(2024, 12, 31));
    expect(t.isOverdue(t0), isTrue);
    expect(t.copyWith(done: true).isOverdue(t0), isFalse);
  });

  test('validateTitle usa sealed class', () {
    final msg = switch (validateTitle('  ')) {
      Success(:final value) => value,
      Failure(:final message) => message,
    };
    expect(msg, 'Informe um título');
    expect(validateTitle(' Ok '), isA<Success<String>>());
  });
}
```

### Como rodar e testar

```bash
flutter analyze
flutter test
```

Resultado esperado: `flutter analyze` sem issues e `flutter test` com os 4 testes passando (`All tests passed!`). Se algum teste falhar, confira se o nome do pacote no `pubspec.yaml` é `taskflow`, pois os imports usam `package:taskflow/...`.

### O que aprendemos

- Classes imutáveis com `copyWith`, `==` e `hashCode` por valor são a base do modelo de dados (seção 5).
- Enums com campos e construtor `const` substituem constantes soltas, como rótulo e peso da prioridade.
- `sealed class` com `switch` exaustivo (seção 10) modela sucesso e falha sem exceções.
- Extensions (seção 7) e records nomeados (seção 9) mantêm o domínio enxuto, sem classes auxiliares.
- Domínio em Dart puro é testável sem emulador e não depende de Flutter.

### Próxima etapa

Na Etapa 02, a partir deste `Task`, construiremos a primeira tela do TaskFlow com Widgets e layout: a lista de tarefas com `ListView`, `Card` e `ListTile`.

---

## 17. Checklist

- [ ] Uso `final` por padrão e `const` onde possível
- [ ] Nenhum `dynamic` fora das fronteiras de serialização
- [ ] `!` evitado; null tratado com `??`, `?.` ou patterns
- [ ] Modelos têm `fromJson`/`toJson`, `copyWith`, `==` e `hashCode`
- [ ] Estados de UI e resultados modelados com `sealed` + `switch` exaustivo
- [ ] Records para retornos curtos; classes para conceitos de domínio
- [ ] `Future.wait` para chamadas independentes
- [ ] Streams canceladas e controllers fechados
- [ ] Trabalho CPU-bound fora da main via `Isolate.run`/`compute`
- [ ] `dart analyze` e `dart format` sem pendências