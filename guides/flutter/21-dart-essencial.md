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
  - [Mini-projeto: parser de config](#mini-projeto-parser-de-config)
- [4. Funções](#4-funções)
- [5. Classes](#5-classes)
  - [5.1 Construtores](#51-construtores)
  - [5.2 Factory constructors](#52-factory-constructors)
  - [5.3 Herança, abstract e interfaces](#53-herança-abstract-e-interfaces)
  - [5.4 Modificadores de classe do Dart 3](#54-modificadores-de-classe-do-dart-3)
  - [Mini-projeto: formas geométricas](#mini-projeto-formas-geométricas)
- [6. Mixins](#6-mixins)
  - [Mini-projeto: zoológico com mixins](#mini-projeto-zoológico-com-mixins)
- [7. Extensions](#7-extensions)
  - [Mini-projeto: utilitários com extensions](#mini-projeto-utilitários-com-extensions)
- [8. Generics](#8-generics)
  - [Mini-projeto: repositório genérico](#mini-projeto-repositório-genérico)
- [9. Records](#9-records)
  - [Mini-projeto: estatísticas com records](#mini-projeto-estatísticas-com-records)
- [10. Pattern matching e sealed classes](#10-pattern-matching-e-sealed-classes)
  - [Mini-projeto: ciclo de vida de pedidos](#mini-projeto-ciclo-de-vida-de-pedidos)
- [11. Programação assíncrona](#11-programação-assíncrona)
  - [11.1 Event loop](#111-event-loop)
  - [11.2 Future e async/await](#112-future-e-asyncawait)
  - [11.3 Streams](#113-streams)
  - [Mini-projeto: fila de downloads](#mini-projeto-fila-de-downloads)
- [12. Isolates](#12-isolates)
  - [Mini-projeto: primos em paralelo](#mini-projeto-primos-em-paralelo)
- [13. Mini-projeto 1: CLI de tarefas](#13-mini-projeto-1-cli-de-tarefas)
- [14. Mini-projeto 2: parser JSON tipado](#14-mini-projeto-2-parser-json-tipado)
- [15. Projeto: biblioteca de tarefas](#15-projeto-biblioteca-de-tarefas)
- [16. Erros comuns](#16-erros-comuns)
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

### Mini-projeto: parser de config

Objetivo: ler um arquivo `chave = valor` onde tudo pode faltar, usando `?.`, `??` e `tryParse` em vez de `!`.

```dart
// config_parser.dart
class Config {
  const Config({required this.host, required this.porta, this.debug = false, this.token});
  final String host;
  final int porta;
  final bool debug;
  final String? token;

  @override
  String toString() => 'Config($host:$porta, debug=$debug, token=${token ?? '-'})';
}

Config parse(String texto) {
  final mapa = <String, String>{};
  for (final linha in texto.split('\n')) {
    final l = linha.trim();
    if (l.isEmpty || l.startsWith('#')) continue;
    final i = l.indexOf('=');
    if (i < 0) continue;
    mapa[l.substring(0, i).trim()] = l.substring(i + 1).trim();
  }
  return Config(
    host: mapa['host'] ?? 'localhost',
    porta: int.tryParse(mapa['porta'] ?? '') ?? 8080,
    debug: mapa['debug']?.toLowerCase() == 'true',
    token: mapa['token'],
  );
}

void main() {
  print(parse('# exemplo\nhost = api.exemplo.com\nporta = 443\ndebug = TRUE'));
  print(parse('porta = abc\ntoken = xyz'));
}
```

Rode com `dart run config_parser.dart`. Saída esperada:

```text
Config(api.exemplo.com:443, debug=true, token=-)
Config(localhost:8080, debug=false, token=xyz)
```

Note que nenhum `!` foi necessário: cada ausência virou um valor padrão ou `null` explícito no tipo.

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

### Mini-projeto: formas geométricas

Objetivo: classe abstrata com contrato (`area`, `perimetro`), subclasses e `super` parameters, tratando as formas de modo polimórfico.

```dart
// formas.dart
import 'dart:math';

abstract class Forma {
  const Forma(this.nome);
  final String nome;
  double get area;
  double get perimetro;

  @override
  String toString() =>
      '$nome: área=${area.toStringAsFixed(2)}, perímetro=${perimetro.toStringAsFixed(2)}';
}

class Retangulo extends Forma {
  const Retangulo(this.largura, this.altura, [super.nome = 'Retângulo']);
  final double largura, altura;
  @override
  double get area => largura * altura;
  @override
  double get perimetro => 2 * (largura + altura);
}

class Quadrado extends Retangulo {
  const Quadrado(double lado) : super(lado, lado, 'Quadrado');
}

class Circulo extends Forma {
  const Circulo(this.raio) : super('Círculo');
  final double raio;
  @override
  double get area => pi * raio * raio;
  @override
  double get perimetro => 2 * pi * raio;
}

void main() {
  final formas = <Forma>[const Retangulo(3, 4), const Circulo(2), const Quadrado(2.5)]
    ..sort((a, b) => a.area.compareTo(b.area));
  formas.forEach(print);
  final total = formas.fold<double>(0, (acc, f) => acc + f.area);
  print('Área total: ${total.toStringAsFixed(2)}');
}
```

Rode com `dart run formas.dart`. Saída esperada:

```text
Quadrado: área=6.25, perímetro=10.00
Retângulo: área=12.00, perímetro=14.00
Círculo: área=12.57, perímetro=12.57
Área total: 30.82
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

### Mini-projeto: zoológico com mixins

Objetivo: compor capacidades (`Voa`, `Nada`) com `mixin ... on` e consultá-las em runtime com `is`.

```dart
// zoo.dart
abstract class Animal {
  Animal(this.nome);
  final String nome;
  String get som;
}

mixin Voa on Animal {
  void voa() => print('$nome voa');
}

mixin Nada on Animal {
  void nada() => print('$nome nada');
}

class Pato extends Animal with Voa, Nada {
  Pato(super.nome);
  @override
  String get som => 'Quá';
}

class Peixe extends Animal with Nada {
  Peixe(super.nome);
  @override
  String get som => 'Blub';
}

class Morcego extends Animal with Voa {
  Morcego(super.nome);
  @override
  String get som => 'Ski';
}

void main() {
  final zoo = <Animal>[Pato('Donald'), Peixe('Nemo'), Morcego('Bat')];
  for (final a in zoo) {
    print('${a.nome} faz ${a.som}');
    if (a is Voa) a.voa();
    if (a is Nada) a.nada();
  }
}
```

Rode com `dart run zoo.dart`. Saída esperada:

```text
Donald faz Quá
Donald voa
Donald nada
Nemo faz Blub
Nemo nada
Bat faz Ski
Bat voa
```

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

### Mini-projeto: utilitários com extensions

Objetivo: criar uma pequena caixa de ferramentas sobre `String`, `Iterable` (genérica) e `num`, sem herdar de nada.

```dart
// utils.dart
extension TextoX on String {
  String get slug => toLowerCase()
      .trim()
      .replaceAll(RegExp(r'[^a-z0-9]+'), '-')
      .replaceAll(RegExp(r'^-+|-+$'), '');

  String truncar(int max) => length <= max ? this : '${substring(0, max - 1)}…';
}

extension AgrupaX<T> on Iterable<T> {
  Map<K, List<T>> agrupaPor<K>(K Function(T) chave) {
    final mapa = <K, List<T>>{};
    for (final e in this) {
      (mapa[chave(e)] ??= []).add(e);
    }
    return mapa;
  }
}

extension MoedaX on num {
  String get brl => 'R\$ ${toStringAsFixed(2).replaceAll('.', ',')}';
}

void main() {
  print('  Aprendendo Dart 3 - Guia!  '.slug);
  print('Programação assíncrona'.truncar(12));
  print(['ana', 'bia', 'alice', 'bruno'].agrupaPor((n) => n[0]));
  print(1234.5.brl);
}
```

Rode com `dart run utils.dart`. Saída esperada:

```text
aprendendo-dart-3-guia
Programação…
{a: [ana, alice], b: [bia, bruno]}
R$ 1234,50
```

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

### Mini-projeto: repositório genérico

Objetivo: um `Repositorio<T>` em memória reutilizável para qualquer entidade, com restrição de tipo (`T extends Entidade`).

```dart
// repositorio.dart
abstract interface class Entidade {
  int get id;
}

class Repositorio<T extends Entidade> {
  final _itens = <int, T>{};

  void salvar(T e) => _itens[e.id] = e;
  T? buscar(int id) => _itens[id];
  bool remover(int id) => _itens.remove(id) != null;
  List<T> onde(bool Function(T) teste) => _itens.values.where(teste).toList();
  int get total => _itens.length;
}

class Produto implements Entidade {
  const Produto(this.id, this.nome, this.preco);
  @override
  final int id;
  final String nome;
  final double preco;
  @override
  String toString() => 'Produto#$id $nome ($preco)';
}

class Cliente implements Entidade {
  const Cliente(this.id, this.nome);
  @override
  final int id;
  final String nome;
  @override
  String toString() => 'Cliente#$id $nome';
}

void main() {
  final produtos = Repositorio<Produto>()
    ..salvar(const Produto(1, 'Teclado', 150))
    ..salvar(const Produto(2, 'Mouse', 80))
    ..salvar(const Produto(3, 'Monitor', 900));
  print(produtos.total);
  print(produtos.buscar(2));
  print(produtos.onde((p) => p.preco > 100));
  print(produtos.remover(1));
  print(produtos.buscar(1));

  final clientes = Repositorio<Cliente>()..salvar(const Cliente(1, 'Ana'));
  print(clientes.buscar(1));
  // produtos.salvar(const Cliente(9, 'X')); // erro de compilação: tipo errado
}
```

Rode com `dart run repositorio.dart`. Saída esperada:

```text
3
Produto#2 Mouse (80.0)
[Produto#1 Teclado (150.0), Produto#3 Monitor (900.0)]
true
null
Cliente#1 Ana
```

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

### Mini-projeto: estatísticas com records

Objetivo: devolver vários valores sem criar classes (record nomeado e posicional), classificar com record pattern e usar record como chave de mapa.

```dart
// estatisticas.dart
({double media, double mediana, int min, int max}) resumo(List<int> v) {
  final o = [...v]..sort();
  final meio = o.length ~/ 2;
  final mediana = o.length.isOdd ? o[meio].toDouble() : (o[meio - 1] + o[meio]) / 2;
  return (
    media: v.fold<int>(0, (a, b) => a + b) / v.length,
    mediana: mediana,
    min: o.first,
    max: o.last,
  );
}

(String, int) maisFrequente(List<String> palavras) {
  final contagem = <String, int>{};
  for (final p in palavras) {
    contagem[p] = (contagem[p] ?? 0) + 1;
  }
  final e = contagem.entries.reduce((a, b) => b.value > a.value ? b : a);
  return (e.key, e.value);
}

void main() {
  final r = resumo([7, 9, 5, 10, 8, 9]);
  print('média=${r.media.toStringAsFixed(2)} mediana=${r.mediana} min=${r.min} max=${r.max}');

  final classe = switch (r) {
    (media: >= 7.0, min: >= 5) => 'aprovada',
    (media: >= 7.0) => 'aprovada com ressalvas',
    _ => 'reprovada',
  };
  print('Turma $classe');

  final (palavra, vezes) = maisFrequente(['a', 'b', 'a', 'c', 'b', 'a']);
  print('"$palavra" aparece ${vezes}x');

  final mapa = {(0, 0): 'início', (2, 3): 'tesouro'};
  print(mapa[(2, 3)]);
}
```

Rode com `dart run estatisticas.dart`. Saída esperada:

```text
média=8.00 mediana=8.5 min=5 max=10
Turma aprovada
"a" aparece 3x
tesouro
```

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

### Mini-projeto: ciclo de vida de pedidos

Objetivo: modelar estados com `sealed class` e transições com `switch` exaustivo, sem `_`.

```dart
// pedidos.dart
sealed class Pedido {
  const Pedido(this.id);
  final int id;
}

final class Criado extends Pedido {
  const Criado(super.id, this.itens);
  final List<String> itens;
}

final class Pago extends Pedido {
  const Pago(super.id, this.total);
  final double total;
}

final class Enviado extends Pedido {
  const Enviado(super.id, this.codigo);
  final String codigo;
}

final class Cancelado extends Pedido {
  const Cancelado(super.id, this.motivo);
  final String motivo;
}

Pedido avanca(Pedido p) => switch (p) {
      Criado(:final id, :final itens) => Pago(id, itens.length * 25.0),
      Pago(:final id) => Enviado(id, 'BR-$id'),
      Enviado() || Cancelado() => p,
    };

String descreve(Pedido p) => switch (p) {
      Criado(:final id, :final itens) => '#$id criado com ${itens.length} itens',
      Pago(:final id, :final total) => '#$id pago: R\$ ${total.toStringAsFixed(2)}',
      Enviado(:final id, :final codigo) => '#$id enviado ($codigo)',
      Cancelado(:final id, :final motivo) => '#$id cancelado: $motivo',
    };

void main() {
  Pedido p = const Criado(1, ['livro', 'caneta']);
  for (var i = 0; i < 3; i++) {
    print(descreve(p));
    p = avanca(p);
  }
  print(descreve(const Cancelado(2, 'sem estoque')));
}
```

Rode com `dart run pedidos.dart`. Saída esperada:

```text
#1 criado com 2 itens
#1 pago: R$ 50.00
#1 enviado (BR-1)
#2 cancelado: sem estoque
```

Experimente adicionar `final class Devolvido extends Pedido`: os dois `switch` passam a falhar na compilação até você tratá-lo.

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

### Mini-projeto: fila de downloads

Objetivo: simular downloads com `Stream` de progresso e uma fila com no máximo N trabalhadores concorrentes (`Future.wait`).

```dart
// fila_downloads.dart
import 'dart:async';

class Download {
  const Download(this.nome, this.ms);
  final String nome;
  final int ms;
}

Stream<String> baixa(Download d) async* {
  yield '${d.nome}: iniciado';
  for (final p in [50, 100]) {
    await Future.delayed(Duration(milliseconds: d.ms ~/ 2));
    yield '${d.nome}: $p%';
  }
}

Future<void> fila(List<Download> itens, {int paralelos = 2}) async {
  final pendentes = [...itens];

  Future<void> trabalhador(int n) async {
    while (pendentes.isNotEmpty) {
      final d = pendentes.removeAt(0);
      await for (final msg in baixa(d)) {
        print('[w$n] $msg');
      }
    }
  }

  await Future.wait([for (var i = 1; i <= paralelos; i++) trabalhador(i)]);
}

Future<void> main() async {
  await fila(const [Download('a.zip', 200), Download('b.zip', 100), Download('c.zip', 100)]);
  print('Fila concluída');
}
```

Rode com `dart run fila_downloads.dart`. Saída esperada (linhas no mesmo instante podem trocar de ordem):

```text
[w1] a.zip: iniciado
[w2] b.zip: iniciado
[w2] b.zip: 50%
[w1] a.zip: 50%
[w2] b.zip: 100%
[w2] c.zip: iniciado
[w2] c.zip: 50%
[w1] a.zip: 100%
[w2] c.zip: 100%
Fila concluída
```

Como o Dart é single-thread por isolate, não há corrida em `pendentes`: `isNotEmpty` e `removeAt` rodam sem `await` entre eles.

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

### Mini-projeto: primos em paralelo

Objetivo: comparar um cálculo CPU-bound na main com a divisão em 4 faixas rodando em isolates (`Isolate.run` + `Future.wait`).

```dart
// primos.dart
import 'dart:isolate';

/// Conta primos em [ini, fim).
int contaPrimos(int ini, int fim) {
  var total = 0;
  for (var n = ini < 2 ? 2 : ini; n < fim; n++) {
    var primo = true;
    for (var d = 2; d * d <= n; d++) {
      if (n % d == 0) {
        primo = false;
        break;
      }
    }
    if (primo) total++;
  }
  return total;
}

Future<void> main() async {
  const limite = 200000;
  const faixas = 4;
  const passo = limite ~/ faixas;
  final sw = Stopwatch()..start();

  final seq = contaPrimos(0, limite);
  print('Sequencial: $seq primos em ${sw.elapsedMilliseconds}ms');

  sw.reset();
  final partes = await Future.wait([
    for (var i = 0; i < faixas; i++) Isolate.run(() => contaPrimos(i * passo, (i + 1) * passo)),
  ]);
  final par = partes.reduce((a, b) => a + b);
  print('Paralelo:   $par primos em ${sw.elapsedMilliseconds}ms');
}
```

Rode com `dart run primos.dart`. Saída esperada (os tempos variam conforme a máquina; o paralelo tende a ser menor, mas o custo de criar isolates pesa em cargas pequenas):

```text
Sequencial: 17984 primos em 120ms
Paralelo:   17984 primos em 60ms
```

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

## 15. Projeto: biblioteca de tarefas

Objetivo: juntar o capítulo em um pacote com `lib/` (API pública) e `bin/` (uso): repositório em memória, validação com `Resultado` selado, estatísticas com records e testes com `package:test`.

```bash
dart create -t console biblioteca_tarefas
cd biblioteca_tarefas
dart pub add dev:test        # confira a versão atual no pub.dev
```

```text
biblioteca_tarefas/
  bin/biblioteca_tarefas.dart
  lib/biblioteca_tarefas.dart      # barrel: reexporta src/
  lib/src/tarefa.dart
  lib/src/validacao.dart
  lib/src/repositorio.dart
  lib/src/estatisticas.dart
  test/biblioteca_test.dart
```

`lib/src/tarefa.dart`: modelo imutável com `copyWith`.

```dart
enum Prioridade { baixa, media, alta }

class Tarefa {
  const Tarefa({
    required this.id,
    required this.titulo,
    this.prioridade = Prioridade.media,
    this.feita = false,
  });

  final int id;
  final String titulo;
  final Prioridade prioridade;
  final bool feita;

  Tarefa copyWith({String? titulo, Prioridade? prioridade, bool? feita}) => Tarefa(
        id: id,
        titulo: titulo ?? this.titulo,
        prioridade: prioridade ?? this.prioridade,
        feita: feita ?? this.feita,
      );

  @override
  String toString() => '[${feita ? 'x' : ' '}] #$id $titulo (${prioridade.name})';
}
```

`lib/src/validacao.dart`: resultado selado (versão própria do projeto) e validação que acumula erros.

```dart
import 'tarefa.dart';

sealed class Resultado<T> {
  const Resultado();
}

final class Ok<T> extends Resultado<T> {
  const Ok(this.valor);
  final T valor;
}

final class Falha<T> extends Resultado<T> {
  const Falha(this.erros);
  final List<String> erros;
}

typedef Dados = ({String titulo, Prioridade prioridade});

Resultado<Dados> valida(String titulo, {Prioridade prioridade = Prioridade.media}) {
  final t = titulo.trim();
  final erros = [
    if (t.isEmpty) 'título vazio',
    if (t.isNotEmpty && t.length < 3) 'título muito curto (mín. 3)',
    if (t.length > 60) 'título excede 60 caracteres',
  ];
  return erros.isEmpty ? Ok((titulo: t, prioridade: prioridade)) : Falha(erros);
}
```

`lib/src/repositorio.dart`: toda operação que pode falhar devolve `Resultado`.

```dart
import 'tarefa.dart';
import 'validacao.dart';

class RepositorioTarefas {
  final _itens = <int, Tarefa>{};
  var _proximoId = 1;

  Resultado<Tarefa> adiciona(String titulo, {Prioridade prioridade = Prioridade.media}) =>
      switch (valida(titulo, prioridade: prioridade)) {
        Ok(:final valor) => _insere(valor),
        Falha(:final erros) => Falha(erros),
      };

  Resultado<Tarefa> _insere(Dados d) {
    final t = Tarefa(id: _proximoId++, titulo: d.titulo, prioridade: d.prioridade);
    _itens[t.id] = t;
    return Ok(t);
  }

  Tarefa? buscar(int id) => _itens[id];

  Resultado<Tarefa> conclui(int id) {
    final t = _itens[id];
    if (t == null) return Falha(['tarefa $id não encontrada']);
    if (t.feita) return Falha(['tarefa $id já concluída']);
    return Ok(_itens[id] = t.copyWith(feita: true));
  }

  bool remove(int id) => _itens.remove(id) != null;

  List<Tarefa> todas({bool Function(Tarefa)? filtro}) =>
      List.unmodifiable(filtro == null ? _itens.values : _itens.values.where(filtro));
}
```

`lib/src/estatisticas.dart`: um record nomeado como retorno.

```dart
import 'tarefa.dart';

typedef Estatisticas = ({
  int total,
  int feitas,
  double percentual,
  Map<Prioridade, int> pendentesPorPrioridade,
});

Estatisticas calcula(Iterable<Tarefa> tarefas) {
  final lista = tarefas.toList();
  final feitas = lista.where((t) => t.feita).length;
  final pendentes = {for (final p in Prioridade.values) p: 0};
  for (final t in lista.where((t) => !t.feita)) {
    pendentes.update(t.prioridade, (v) => v + 1);
  }
  return (
    total: lista.length,
    feitas: feitas,
    percentual: lista.isEmpty ? 0.0 : feitas * 100 / lista.length,
    pendentesPorPrioridade: pendentes,
  );
}
```

`lib/biblioteca_tarefas.dart`: API pública do pacote.

```dart
export 'src/estatisticas.dart';
export 'src/repositorio.dart';
export 'src/tarefa.dart';
export 'src/validacao.dart';
```

`bin/biblioteca_tarefas.dart`: consumidor da biblioteca.

```dart
import 'package:biblioteca_tarefas/biblioteca_tarefas.dart';

void main() {
  final repo = RepositorioTarefas();

  for (final (titulo, prio) in [
    ('Estudar records', Prioridade.alta),
    ('Ler sobre isolates', Prioridade.media),
    ('ab', Prioridade.baixa),
    ('Revisar generics', Prioridade.baixa),
  ]) {
    switch (repo.adiciona(titulo, prioridade: prio)) {
      case Ok(:final valor):
        print('Criada: $valor');
      case Falha(:final erros):
        print('Rejeitada "$titulo": ${erros.join('; ')}');
    }
  }

  for (final id in [1, 1, 99]) {
    final msg = switch (repo.conclui(id)) {
      Ok(:final valor) => 'Concluída: $valor',
      Falha(:final erros) => 'Erro: ${erros.first}',
    };
    print(msg);
  }

  final e = calcula(repo.todas());
  print('${e.feitas}/${e.total} (${e.percentual.toStringAsFixed(0)}%)');
  print(e.pendentesPorPrioridade);
}
```

`test/biblioteca_test.dart`:

```dart
import 'package:biblioteca_tarefas/biblioteca_tarefas.dart';
import 'package:test/test.dart';

void main() {
  late RepositorioTarefas repo;
  setUp(() => repo = RepositorioTarefas());

  group('validação', () {
    test('rejeita título vazio', () {
      final r = valida('   ');
      expect(r, isA<Falha>());
      expect((r as Falha).erros, contains('título vazio'));
    });

    test('apara espaços e aceita título válido', () {
      final r = valida('  Estudar  ') as Ok<Dados>;
      expect(r.valor.titulo, 'Estudar');
    });
  });

  group('repositório', () {
    test('gera ids sequenciais e ignora rejeitadas', () {
      repo.adiciona('x');
      final a = repo.adiciona('Primeira') as Ok<Tarefa>;
      expect(a.valor.id, 1);
    });

    test('concluir duas vezes falha', () {
      repo.adiciona('Tarefa A');
      expect(repo.conclui(1), isA<Ok>());
      expect(repo.conclui(1), isA<Falha>());
      expect(repo.buscar(1)!.feita, isTrue);
    });
  });

  test('estatísticas', () {
    repo
      ..adiciona('Tarefa A')
      ..adiciona('Tarefa B', prioridade: Prioridade.alta)
      ..conclui(1);
    final e = calcula(repo.todas());
    expect(e.total, 2);
    expect(e.feitas, 1);
    expect(e.percentual, 50);
    expect(e.pendentesPorPrioridade[Prioridade.alta], 1);
  });
}
```

Rode `dart run` e `dart test`. Saída esperada de `dart run`:

```text
Criada: [ ] #1 Estudar records (alta)
Criada: [ ] #2 Ler sobre isolates (media)
Rejeitada "ab": título muito curto (mín. 3)
Criada: [ ] #3 Revisar generics (baixa)
Concluída: [x] #1 Estudar records (alta)
Erro: tarefa 1 já concluída
Erro: tarefa 99 não encontrada
1/3 (33%)
{Prioridade.baixa: 1, Prioridade.media: 1, Prioridade.alta: 0}
```

Pontos a observar: `sealed` torna os `switch` exaustivos; o `Falha` acumula todos os erros de validação em vez de lançar exceção; o repositório expõe lista imutável; `lib/src` fica privado por convenção e só o barrel é público. Desafios: persistir em JSON (seção 13), filtrar por prioridade e adicionar `Prioridade` ao `copyWith` de edição.

---

## 16. Erros comuns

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