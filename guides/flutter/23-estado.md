# Gerenciamento de Estado – Guia de Referência

Este capítulo percorre a escada de complexidade do estado no Flutter: `setState`, `ValueNotifier`, `ChangeNotifier`, Provider, Riverpod e Bloc/Cubit. O mesmo exemplo (uma lista de tarefas, com contador como aquecimento) é implementado em cada abordagem para que a comparação seja direta.

## Índice

- [1. Conceitos e critérios de escolha](#1-conceitos-e-critérios-de-escolha)
  - [1.1 Estado efêmero versus estado de app](#11-estado-efêmero-versus-estado-de-app)
  - [1.2 Tabela de decisão](#12-tabela-de-decisão)
- [2. O domínio de exemplo](#2-o-domínio-de-exemplo)
- [3. setState](#3-setstate)
  - [Mini-projeto: Contador com histórico](#mini-projeto-contador-com-histórico)
- [4. ValueNotifier e ValueListenableBuilder](#4-valuenotifier-e-valuelistenablebuilder)
  - [Mini-projeto: Formulário reativo com ValueNotifier](#mini-projeto-formulário-reativo-com-valuenotifier)
- [5. ChangeNotifier](#5-changenotifier)
  - [Mini-projeto: Cronômetro com ChangeNotifier](#mini-projeto-cronômetro-com-changenotifier)
- [6. Provider](#6-provider)
  - [Mini-projeto: Carrinho de compras](#mini-projeto-carrinho-de-compras)
- [7. Riverpod](#7-riverpod)
  - [7.1 Providers básicos](#71-providers-básicos)
  - [7.2 Notifier e a lista de tarefas](#72-notifier-e-a-lista-de-tarefas)
  - [7.3 Estado assíncrono com AsyncNotifier](#73-estado-assíncrono-com-asyncnotifier)
  - [Mini-projeto: Lista remota com AsyncNotifier](#mini-projeto-lista-remota-com-asyncnotifier)
  - [Mini-projeto: Busca e tema com Riverpod](#mini-projeto-busca-e-tema-com-riverpod)
- [8. Bloc e Cubit](#8-bloc-e-cubit)
  - [8.1 Cubit](#81-cubit)
  - [8.2 Bloc com eventos](#82-bloc-com-eventos)
  - [Mini-projeto: Login com Cubit](#mini-projeto-login-com-cubit)
  - [Mini-projeto: Busca com debounce no Bloc](#mini-projeto-busca-com-debounce-no-bloc)
- [9. Comparativo](#9-comparativo)
- [10. Testes](#10-testes)
- [11. Projeto: Lista de tarefas em camadas](#11-projeto-lista-de-tarefas-em-camadas)
  - [Evolução: a mesma app com Cubit](#evolução-a-mesma-app-com-cubit)
- [12. Armadilhas](#12-armadilhas)
- [13. Resumo](#13-resumo)

---

## 1. Conceitos e critérios de escolha

Estado é qualquer dado que, ao mudar, altera o que a UI mostra. Gerenciar estado é decidir **onde ele mora**, **quem pode alterá-lo** e **como a UI é notificada**.

### 1.1 Estado efêmero versus estado de app

| Tipo | Exemplos | Onde guardar |
|---|---|---|
| Efêmero (local) | aba selecionada, texto digitado, progresso de animação | `StatefulWidget`, `ValueNotifier` local |
| De app (compartilhado) | usuário logado, carrinho, tarefas, tema, filtros | camada de estado (ChangeNotifier, Riverpod, Bloc) |

Princípios que valem para qualquer solução:

- **Fonte única de verdade**: um dado, um dono.
- **Estado imutável** onde possível: troca de objeto é fácil de detectar e testar.
- **Fluxo unidirecional**: UI dispara ação, lógica altera estado, UI reconstrói.
- **Lógica fora do widget**: widgets descrevem, a camada de estado decide.

### 1.2 Tabela de decisão

| Situação | Escolha |
|---|---|
| Estado só de um widget | `setState` |
| Um valor simples observável, sem pacote | `ValueNotifier` |
| Vários campos relacionados, sem dependência externa | `ChangeNotifier` |
| App médio, DI simples, time já conhece | Provider |
| Dependências entre estados, assíncrono, testes sem widget | Riverpod |
| Fluxos complexos, auditoria de eventos, times grandes | Bloc/Cubit |

Não há solução universal: a regra é começar pela mais simples que resolve e subir de nível quando a dor aparecer (prop drilling, lógica espalhada, difícil de testar). Para a organização em camadas em volta do estado, veja o capítulo de Arquitetura.

---

## 2. O domínio de exemplo

Modelo imutável compartilhado por todas as implementações:

```dart
// lib/tarefa.dart
class Tarefa {
  const Tarefa({required this.id, required this.titulo, this.feita = false});
  final int id;
  final String titulo;
  final bool feita;
  Tarefa copyWith({String? titulo, bool? feita}) =>
      Tarefa(id: id, titulo: titulo ?? this.titulo, feita: feita ?? this.feita);
  @override
  bool operator ==(Object other) =>
      other is Tarefa && other.id == id && other.titulo == titulo && other.feita == feita;
  @override
  int get hashCode => Object.hash(id, titulo, feita);
}
```

Operações exigidas: adicionar, alternar conclusão, remover e filtrar (todas/pendentes). A regra de negócio fica numa lógica pura, trivial de testar:

```dart
// lib/tarefas_logica.dart
import 'tarefa.dart';

enum Filtro { todas, pendentes }

List<Tarefa> adicionar(List<Tarefa> l, String titulo) {
  final id = l.isEmpty ? 1 : l.map((t) => t.id).reduce((a, b) => a > b ? a : b) + 1;
  return [...l, Tarefa(id: id, titulo: titulo.trim())];
}

List<Tarefa> alternar(List<Tarefa> l, int id) =>
    [for (final t in l) t.id == id ? t.copyWith(feita: !t.feita) : t];

List<Tarefa> remover(List<Tarefa> l, int id) => l.where((t) => t.id != id).toList();

List<Tarefa> aplicarFiltro(List<Tarefa> l, Filtro f) =>
    f == Filtro.todas ? l : l.where((t) => !t.feita).toList();
```

---

## 3. setState

Ideal para estado local. O widget possui o dado e se reconstrói.

Lista de tarefas com `setState`:

```dart
class TarefasSetState extends StatefulWidget {
  const TarefasSetState({super.key});
  @override
  State<TarefasSetState> createState() => _TarefasSetStateState();
}

class _TarefasSetStateState extends State<TarefasSetState> {
  List<Tarefa> _tarefas = const [];
  Filtro _filtro = Filtro.todas;
  final _ctrl = TextEditingController();

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  void _add() {
    if (_ctrl.text.trim().isEmpty) return;
    setState(() => _tarefas = adicionar(_tarefas, _ctrl.text));
    _ctrl.clear();
  }

  @override
  Widget build(BuildContext context) {
    final visiveis = aplicarFiltro(_tarefas, _filtro);
    return Scaffold(
      appBar: AppBar(title: const Text('Tarefas (setState)'), actions: [
        IconButton(
          icon: const Icon(Icons.filter_list),
          onPressed: () => setState(() => _filtro =
              _filtro == Filtro.todas ? Filtro.pendentes : Filtro.todas),
        ),
      ]),
      body: Column(children: [
        TextField(
          controller: _ctrl,
          onSubmitted: (_) => _add(),
          decoration: const InputDecoration(hintText: 'Nova tarefa'),
        ),
        Expanded(
          child: ListView.builder(
            itemCount: visiveis.length,
            itemBuilder: (_, i) {
              final t = visiveis[i];
              return CheckboxListTile(
                key: ValueKey(t.id),
                value: t.feita,
                title: Text(t.titulo),
                onChanged: (_) => setState(() => _tarefas = alternar(_tarefas, t.id)),
              );
            },
          ),
        ),
      ]),
    );
  }
}
```

| Vantagens | Limites |
|---|---|
| zero dependência, simples | estado preso ao widget |
| ótimo para estado efêmero | compartilhar exige passar por parâmetros (prop drilling) |
| | lógica misturada à UI, difícil de testar isoladamente |

Quando o `setState` está em um widget alto da árvore, tudo abaixo reconstrói: dívida de performance. Mantenha-o o mais perto possível de quem usa.

### Mini-projeto: Contador com histórico

**Objetivo:** um contador com desfazer/refazer, mostrando que `setState` aguenta estado local com mais de um campo (lista de valores e posição atual). Funciona em um único `main.dart`, sem dependências.

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: ContadorHistorico()));

class ContadorHistorico extends StatefulWidget {
  const ContadorHistorico({super.key});
  @override
  State<ContadorHistorico> createState() => _ContadorHistoricoState();
}

class _ContadorHistoricoState extends State<ContadorHistorico> {
  final List<int> _historico = [0];
  int _pos = 0;

  int get _valor => _historico[_pos];
  bool get _podeDesfazer => _pos > 0;
  bool get _podeRefazer => _pos < _historico.length - 1;

  void _mudar(int delta) => setState(() {
        // nova ação descarta o "futuro" que foi desfeito
        _historico.removeRange(_pos + 1, _historico.length);
        _historico.add(_valor + delta);
        _pos++;
      });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Contador com histórico'),
        actions: [
          IconButton(
            icon: const Icon(Icons.undo),
            onPressed: _podeDesfazer ? () => setState(() => _pos--) : null,
          ),
          IconButton(
            icon: const Icon(Icons.redo),
            onPressed: _podeRefazer ? () => setState(() => _pos++) : null,
          ),
        ],
      ),
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('$_valor', style: Theme.of(context).textTheme.displayLarge),
            const SizedBox(height: 16),
            Row(mainAxisSize: MainAxisSize.min, children: [
              IconButton.filled(
                  onPressed: () => _mudar(-1), icon: const Icon(Icons.remove)),
              const SizedBox(width: 16),
              IconButton.filled(
                  onPressed: () => _mudar(1), icon: const Icon(Icons.add)),
            ]),
            const SizedBox(height: 24),
            Text('Histórico: ${_historico.take(_pos + 1).join(' → ')}'),
          ],
        ),
      ),
    );
  }
}
```

**Como rodar:** `flutter create estado_setstate`, substitua `lib/main.dart` pelo código acima e execute `flutter run`.

**O que observar:** incremente algumas vezes, desfaça duas e incremente de novo: o "futuro" desfeito some do histórico. Os botões de desfazer/refazer ficam desabilitados por getters derivados do estado, sem flags extras. Todo o estado é efêmero e mora no `State`; é o limite natural do `setState`, pois para outra tela enxergar o histórico seria preciso passá-lo por parâmetros.

---

## 4. ValueNotifier e ValueListenableBuilder

`ValueNotifier<T>` é um `Listenable` que guarda um valor e notifica quando ele é **substituído** (comparação com `==`). Vem no SDK.

```dart
final contador = ValueNotifier<int>(0);   // crie no State e chame contador.dispose() no dispose

// UI: só este Text reconstrói quando o valor muda
ValueListenableBuilder<int>(
  valueListenable: contador,
  builder: (_, valor, __) => Text('$valor'),
);

FloatingActionButton(
  onPressed: () => contador.value++,
  child: const Icon(Icons.add),
);
```

Para a lista, o valor é uma lista **imutável** (sempre nova instância):

```dart
class TarefasVN {
  final tarefas = ValueNotifier<List<Tarefa>>(const []);
  final filtro = ValueNotifier<Filtro>(Filtro.todas);

  void add(String titulo) => tarefas.value = adicionar(tarefas.value, titulo);
  void alternarTarefa(int id) => tarefas.value = alternar(tarefas.value, id);
  void remove(int id) => tarefas.value = remover(tarefas.value, id);

  void dispose() {
    tarefas.dispose();
    filtro.dispose();
  }
}
```

Armadilha clássica: `notifier.value.add(x)` **não notifica**, porque a referência é a mesma. Crie uma nova lista.

Use para: valores simples observáveis, estado de formulário reativo, comunicação entre poucos widgets. Passe o notifier via construtor ou via um `InheritedWidget`/Provider.

### Mini-projeto: Formulário reativo com ValueNotifier

**Objetivo:** habilitar o botão de um formulário conforme a validade dos campos, usando só `ValueNotifier` e `Listenable.merge` (sem pacotes, sem `setState`).

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: CadastroPage()));

class CadastroPage extends StatefulWidget {
  const CadastroPage({super.key});
  @override
  State<CadastroPage> createState() => _CadastroPageState();
}

class _CadastroPageState extends State<CadastroPage> {
  final _email = ValueNotifier<String>('');
  final _senha = ValueNotifier<String>('');

  bool get _valido => _email.value.contains('@') && _senha.value.length >= 6;

  @override
  void dispose() {
    _email.dispose();
    _senha.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Cadastro')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(children: [
          TextField(
            decoration: const InputDecoration(labelText: 'E-mail'),
            onChanged: (v) => _email.value = v,
          ),
          TextField(
            obscureText: true,
            decoration: const InputDecoration(labelText: 'Senha (mín. 6)'),
            onChanged: (v) => _senha.value = v,
          ),
          const SizedBox(height: 24),
          // só este botão reconstrói a cada tecla
          ListenableBuilder(
            listenable: Listenable.merge([_email, _senha]),
            builder: (_, __) => FilledButton(
              onPressed: _valido ? () => debugPrint('cadastrar ${_email.value}') : null,
              child: const Text('Cadastrar'),
            ),
          ),
        ]),
      ),
    );
  }
}
```

**Como rodar:** `flutter create estado_valuenotifier`, substitua `lib/main.dart` e execute `flutter run`.

**O que observar:** digitar nos campos não reconstrói a página, apenas o botão. `Listenable.merge` combina dois notifiers em um só ouvinte, e os dois são descartados no `dispose`. Os valores são imutáveis (`String`), então a troca é detectada por `==`.

---

## 5. ChangeNotifier

`ChangeNotifier` agrupa vários campos e métodos de mutação, chamando `notifyListeners()` quando algo muda. É a base de `Provider` clássico e também vem no SDK.

```dart
import 'package:flutter/foundation.dart';

class TarefasNotifier extends ChangeNotifier {
  List<Tarefa> _tarefas = const [];
  Filtro _filtro = Filtro.todas;

  // Exposição somente-leitura
  List<Tarefa> get visiveis => aplicarFiltro(_tarefas, _filtro);
  Filtro get filtro => _filtro;
  int get pendentes => _tarefas.where((t) => !t.feita).length;

  void add(String titulo) {
    if (titulo.trim().isEmpty) return;
    _tarefas = adicionar(_tarefas, titulo);
    notifyListeners();
  }

  void alternarTarefa(int id) {
    _tarefas = alternar(_tarefas, id);
    notifyListeners();
  }

  void remove(int id) {
    _tarefas = remover(_tarefas, id);
    notifyListeners();
  }

  void setFiltro(Filtro f) {
    if (f == _filtro) return;
    _filtro = f;
    notifyListeners();
  }
}

```

Regras: exponha estado por getters (não deixe a UI mutar campos), notifique **depois** de alterar, não notifique se nada mudou, e chame `dispose()` quando o ciclo de vida for seu. A desvantagem é que **qualquer** notificação reconstrói todos os ouvintes, mesmo que usem outro campo.

### Mini-projeto: Cronômetro com ChangeNotifier

**Objetivo:** um `ChangeNotifier` que possui um recurso com ciclo de vida (um `Timer`) e múltiplos campos derivados, observado com `ListenableBuilder`, sem Provider.

```dart
import 'dart:async';
import 'package:flutter/material.dart';

class Cronometro extends ChangeNotifier {
  static const _passo = Duration(milliseconds: 100);
  Duration _decorrido = Duration.zero;
  Timer? _timer;

  Duration get decorrido => _decorrido;
  bool get rodando => _timer != null;

  void alternar() {
    if (rodando) {
      _timer!.cancel();
      _timer = null;
    } else {
      _timer = Timer.periodic(_passo, (_) {
        _decorrido += _passo;
        notifyListeners();
      });
    }
    notifyListeners();
  }

  void zerar() {
    _timer?.cancel();
    _timer = null;
    _decorrido = Duration.zero;
    notifyListeners();
  }

  @override
  void dispose() {
    _timer?.cancel(); // evita callback depois do dispose
    super.dispose();
  }
}

void main() => runApp(const MaterialApp(home: CronometroPage()));

class CronometroPage extends StatefulWidget {
  const CronometroPage({super.key});
  @override
  State<CronometroPage> createState() => _CronometroPageState();
}

class _CronometroPageState extends State<CronometroPage> {
  final _c = Cronometro();

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Cronômetro')),
      body: Center(
        child: ListenableBuilder(
          listenable: _c,
          builder: (_, __) => Column(mainAxisSize: MainAxisSize.min, children: [
            Text('${(_c.decorrido.inMilliseconds / 1000).toStringAsFixed(1)} s',
                style: Theme.of(context).textTheme.displayMedium),
            const SizedBox(height: 16),
            Row(mainAxisSize: MainAxisSize.min, children: [
              FilledButton(onPressed: _c.alternar, child: Text(_c.rodando ? 'Pausar' : 'Iniciar')),
              const SizedBox(width: 12),
              OutlinedButton(onPressed: _c.zerar, child: const Text('Zerar')),
            ]),
          ]),
        ),
      ),
    );
  }
}
```

**Como rodar:** `flutter create estado_cronometro`, substitua `lib/main.dart` e execute `flutter run`.

**O que observar:** a lógica (iniciar, pausar, zerar) está fora do widget e testável com `addListener`. Dono do `Timer`, o notifier o cancela no `dispose`: sem isso o timer continuaria disparando `notifyListeners` num objeto descartado. É o cenário clássico em que `ChangeNotifier` serve melhor que `ValueNotifier`: vários campos e métodos que mudam juntos.

---

## 6. Provider

`provider` é um wrapper de `InheritedWidget` que resolve injeção de dependência e escuta. Confira a versão atual no pub.dev.

Adicione com `flutter pub add provider`.

```dart
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

void main() => runApp(
      ChangeNotifierProvider(
        create: (_) => TarefasNotifier(),   // dispose automático
        child: const MaterialApp(home: TarefasProviderPage()),
      ),
    );

class TarefasProviderPage extends StatelessWidget {
  const TarefasProviderPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        // select: reconstrói só quando 'pendentes' muda
        title: Builder(builder: (context) {
          final p = context.select<TarefasNotifier, int>((n) => n.pendentes);
          return Text('Pendentes: $p');
        }),
        actions: [
          Consumer<TarefasNotifier>(
            builder: (_, n, __) => IconButton(
              icon: const Icon(Icons.filter_list),
              onPressed: () => n.setFiltro(
                  n.filtro == Filtro.todas ? Filtro.pendentes : Filtro.todas),
            ),
          ),
        ],
      ),
      body: const _Lista(),
      floatingActionButton: FloatingActionButton(
        // read: não escuta, só pega a instância (use em callbacks)
        onPressed: () => context.read<TarefasNotifier>().add('Nova tarefa'),
        child: const Icon(Icons.add),
      ),
    );
  }
}

class _Lista extends StatelessWidget {
  const _Lista();

  @override
  Widget build(BuildContext context) {
    // watch: reconstrói a cada notificação
    final itens = context.watch<TarefasNotifier>().visiveis;
    return ListView.builder(
      itemCount: itens.length,
      itemBuilder: (context, i) {
        final t = itens[i];
        return CheckboxListTile(
          key: ValueKey(t.id),
          value: t.feita,
          title: Text(t.titulo),
          onChanged: (_) => context.read<TarefasNotifier>().alternarTarefa(t.id),
        );
      },
    );
  }
}
```

| Método | Escuta | Onde usar |
|---|---|---|
| `context.watch<T>()` | sim | dentro de `build` |
| `context.select<T, R>()` | só o trecho selecionado | `build`, para granularidade |
| `context.read<T>()` | não | callbacks (`onPressed`), `initState` |
| `Consumer<T>` / `Selector<T, R>` | sim | isolar rebuild em subárvore |

Variantes: `Provider` (valor imutável/serviço), `ProxyProvider` (dependente de outro), `MultiProvider` (vários no topo), `FutureProvider`/`StreamProvider`. Limitações: depende do `BuildContext` (não acessa fora da árvore), erros de "provider not found" só em runtime, e só um provider por tipo no mesmo escopo.

### Mini-projeto: Carrinho de compras

**Objetivo:** um carrinho compartilhado entre a lista de produtos, o contador do `AppBar` e o rodapé com o total, usando `ChangeNotifier` + Provider com granularidade de rebuild (`select`, `Consumer`).

Dependência: `flutter pub add provider`.

```dart
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

const catalogo = {'Café': 18, 'Pão': 6, 'Leite': 5, 'Queijo': 32}; // preço em R$

class Carrinho extends ChangeNotifier {
  final Map<String, int> _qtd = {};

  int quantidadeDe(String p) => _qtd[p] ?? 0;
  int get quantidade => _qtd.values.fold(0, (a, b) => a + b);
  int get total =>
      _qtd.entries.fold(0, (s, e) => s + catalogo[e.key]! * e.value);

  void adicionar(String p) {
    _qtd.update(p, (q) => q + 1, ifAbsent: () => 1);
    notifyListeners();
  }

  void remover(String p) {
    final q = _qtd[p];
    if (q == null) return;
    if (q <= 1) {
      _qtd.remove(p);
    } else {
      _qtd[p] = q - 1;
    }
    notifyListeners();
  }
}

void main() => runApp(ChangeNotifierProvider(
      create: (_) => Carrinho(),
      child: const MaterialApp(home: LojaPage()),
    ));

class LojaPage extends StatelessWidget {
  const LojaPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Loja'),
        actions: [
          Builder(builder: (context) {
            final n = context.select<Carrinho, int>((c) => c.quantidade);
            return Padding(
              padding: const EdgeInsets.only(right: 16),
              child: Center(child: Text('Itens: $n')),
            );
          }),
        ],
      ),
      body: ListView(children: [
        for (final p in catalogo.keys)
          Consumer<Carrinho>(
            builder: (_, c, __) => ListTile(
              title: Text(p),
              subtitle: Text('R\$ ${catalogo[p]}'),
              trailing: Row(mainAxisSize: MainAxisSize.min, children: [
                IconButton(
                    icon: const Icon(Icons.remove_circle_outline),
                    onPressed: () => c.remover(p)),
                Text('${c.quantidadeDe(p)}'),
                IconButton(
                    icon: const Icon(Icons.add_circle_outline),
                    onPressed: () => c.adicionar(p)),
              ]),
            ),
          ),
      ]),
      bottomNavigationBar: Padding(
        padding: const EdgeInsets.all(16),
        child: Text('Total: R\$ ${context.watch<Carrinho>().total}',
            style: Theme.of(context).textTheme.titleLarge),
      ),
    );
  }
}
```

**Como rodar:** `flutter create estado_carrinho`, adicione o `provider`, substitua `lib/main.dart` e execute `flutter run`.

**O que observar:** a regra (somar, remover ao chegar em zero) vive no `ChangeNotifier`, não nos widgets; a UI só chama `adicionar`/`remover` e reflete. O contador do `AppBar` usa `select` e só reconstrói quando `quantidade` muda; o total usa `watch` e a linha usa `Consumer`, isolando o rebuild. Como o estado é compartilhado, qualquer nova tela abaixo do `ChangeNotifierProvider` enxerga o mesmo carrinho sem prop drilling.

---

## 7. Riverpod

Riverpod (do mesmo autor do Provider) é independente do `BuildContext`, verificado em compilação, com cache e dispose automáticos e ótimo suporte a assíncrono. Confira a versão atual no pub.dev.

Adicione `flutter_riverpod` (`flutter pub add flutter_riverpod`).

O app precisa de um `ProviderScope` na raiz:

```dart
void main() => runApp(const ProviderScope(child: MaterialApp(home: TarefasRiverpodPage())));
```

### 7.1 Providers básicos

```dart
import 'package:flutter_riverpod/flutter_riverpod.dart';

// Valor constante / serviço
final apiProvider = Provider<ApiFake>((ref) => ApiFake());

// Estado simples (Notifier substitui o antigo StateProvider na maioria dos casos)
class ContadorNotifier extends Notifier<int> {
  @override
  int build() => 0;                       // estado inicial
  void incrementa() => state++;
}

final contadorProvider = NotifierProvider<ContadorNotifier, int>(ContadorNotifier.new);

class ApiFake {
  Future<List<Tarefa>> carregar() async {
    await Future.delayed(const Duration(milliseconds: 300));
    return const [Tarefa(id: 1, titulo: 'Aprender Riverpod')];
  }
}
```

| Operação | Uso |
|---|---|
| `ref.watch(p)` | no `build`: reconstrói quando muda |
| `ref.read(p)` | em callbacks: lê uma vez |
| `ref.listen(p, ...)` | efeitos colaterais (snackbar, navegação) |
| `ref.watch(p.select((s) => s.campo))` | granularidade |
| `ref.invalidate(p)` | descarta o estado e recria |

### 7.2 Notifier e a lista de tarefas

```dart
class TarefasController extends Notifier<List<Tarefa>> {
  @override
  List<Tarefa> build() => const [];

  void add(String titulo) {
    if (titulo.trim().isEmpty) return;
    state = adicionar(state, titulo);
  }

  void alternarTarefa(int id) => state = alternar(state, id);
  void remove(int id) => state = remover(state, id);
}

final tarefasProvider =
    NotifierProvider<TarefasController, List<Tarefa>>(TarefasController.new);

class FiltroController extends Notifier<Filtro> {
  @override
  Filtro build() => Filtro.todas;
  void alterna() => state = state == Filtro.todas ? Filtro.pendentes : Filtro.todas;
}

final filtroProvider = NotifierProvider<FiltroController, Filtro>(FiltroController.new);

// Estado derivado: recalcula quando as dependências mudam
final tarefasVisiveisProvider = Provider<List<Tarefa>>((ref) {
  final todas = ref.watch(tarefasProvider);
  final f = ref.watch(filtroProvider);
  return aplicarFiltro(todas, f);
});

final pendentesProvider = Provider<int>(
  (ref) => ref.watch(tarefasProvider).where((t) => !t.feita).length,
);

class TarefasRiverpodPage extends ConsumerWidget {
  const TarefasRiverpodPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final itens = ref.watch(tarefasVisiveisProvider);
    final pendentes = ref.watch(pendentesProvider);

    return Scaffold(
      appBar: AppBar(
        title: Text('Pendentes: $pendentes'),
        actions: [
          IconButton(
            icon: const Icon(Icons.filter_list),
            onPressed: () => ref.read(filtroProvider.notifier).alterna(),
          ),
        ],
      ),
      body: ListView.builder(
        itemCount: itens.length,
        itemBuilder: (_, i) {
          final t = itens[i];
          return CheckboxListTile(
            key: ValueKey(t.id),
            value: t.feita,
            title: Text(t.titulo),
            onChanged: (_) => ref.read(tarefasProvider.notifier).alternarTarefa(t.id),
          );
        },
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => ref.read(tarefasProvider.notifier).add('Nova tarefa'),
        child: const Icon(Icons.add),
      ),
    );
  }
}
```

Modificadores úteis: `.family` (parâmetro, ex.: detalhe por id), `.autoDispose` (descarta sem ouvintes; em Riverpod 2 com geração de código é o padrão). Existe também o gerador `riverpod_generator` com `@riverpod`, que reduz boilerplate (confira a versão atual no pub.dev).

### 7.3 Estado assíncrono com AsyncNotifier

`AsyncValue<T>` modela `loading`, `data` e `error` de forma exaustiva, eliminando flags manuais.

```dart
class TarefasRemotas extends AsyncNotifier<List<Tarefa>> {
  @override
  Future<List<Tarefa>> build() => ref.watch(apiProvider).carregar();

  Future<void> add(String titulo) async {
    final atual = state.requireValue;
    // otimista: atualiza já, reverte se falhar
    state = AsyncData(adicionar(atual, titulo));
    state = await AsyncValue.guard(() async {
      await Future.delayed(const Duration(milliseconds: 200)); // chamada à API
      return state.requireValue;
    });
  }
}

final tarefasRemotasProvider =
    AsyncNotifierProvider<TarefasRemotas, List<Tarefa>>(TarefasRemotas.new);

```

Para o detalhamento de UI otimista, veja o capítulo de Optimistic UI.

### Mini-projeto: Lista remota com AsyncNotifier

**Objetivo:** tratar `loading`, `data` e `error` com `AsyncValue`, incluindo tentar de novo após falha e adição local, sem flags manuais.

Dependência: `flutter pub add flutter_riverpod`.

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

// API simulada: falha na 1ª chamada, funciona na 2ª, falha na 3ª...
class Api {
  int _chamadas = 0;
  Future<List<String>> buscar() async {
    await Future.delayed(const Duration(milliseconds: 800));
    if (_chamadas++ % 2 == 0) throw Exception('Falha de rede');
    return ['Item A', 'Item B', 'Item C'];
  }
}

final apiProvider = Provider<Api>((ref) => Api());

class Itens extends AsyncNotifier<List<String>> {
  @override
  Future<List<String>> build() => ref.watch(apiProvider).buscar();

  void adicionar(String item) {
    final atual = state.value ?? const <String>[];
    state = AsyncData([...atual, item]);
  }
}

final itensProvider = AsyncNotifierProvider<Itens, List<String>>(Itens.new);

void main() => runApp(const ProviderScope(child: MaterialApp(home: ItensPage())));

class ItensPage extends ConsumerWidget {
  const ItensPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      appBar: AppBar(title: const Text('Itens remotos')),
      body: ref.watch(itensProvider).when(
            loading: () => const Center(child: CircularProgressIndicator()),
            error: (e, _) => Center(
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                Text('$e'),
                const SizedBox(height: 8),
                FilledButton(
                  onPressed: () => ref.invalidate(itensProvider),
                  child: const Text('Tentar de novo'),
                ),
              ]),
            ),
            data: (itens) => ListView(
              children: [for (final i in itens) ListTile(title: Text(i))],
            ),
          ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => ref
            .read(itensProvider.notifier)
            .adicionar('Item ${DateTime.now().second}'),
        child: const Icon(Icons.add),
      ),
    );
  }
}
```

**Como rodar:** `flutter create estado_async`, adicione o `flutter_riverpod`, substitua `lib/main.dart` e execute `flutter run`.

**O que observar:** o primeiro carregamento falha de propósito e mostra o botão de nova tentativa; `ref.invalidate` recria o `build()` e a UI volta a `loading`. O `when` obriga a tratar os três casos, sem `isLoading`/`erro` espalhados. Se o Riverpod da sua versão tentar novamente sozinho após uma falha, o erro pode demorar a aparecer: confira a política de retry na documentação da versão instalada.

### Mini-projeto: Busca e tema com Riverpod

**Objetivo:** combinar dois estados independentes (tema claro/escuro e texto de busca) com um estado derivado (lista filtrada) e um efeito colateral via `ref.listen`.

Dependência: `flutter pub add flutter_riverpod`.

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

class TemaNotifier extends Notifier<ThemeMode> {
  @override
  ThemeMode build() => ThemeMode.light;
  void alterna() =>
      state = state == ThemeMode.light ? ThemeMode.dark : ThemeMode.light;
}

class BuscaNotifier extends Notifier<String> {
  @override
  String build() => '';
  void define(String texto) => state = texto;
}

final temaProvider = NotifierProvider<TemaNotifier, ThemeMode>(TemaNotifier.new);
final buscaProvider = NotifierProvider<BuscaNotifier, String>(BuscaNotifier.new);

final topicosProvider = Provider<List<String>>((ref) => const [
      'setState', 'ValueNotifier', 'ChangeNotifier',
      'Provider', 'Riverpod', 'Bloc', 'Cubit',
    ]);

// Derivado: recalcula quando a busca ou a lista mudam
final resultadosProvider = Provider<List<String>>((ref) {
  final q = ref.watch(buscaProvider).toLowerCase();
  return ref
      .watch(topicosProvider)
      .where((t) => t.toLowerCase().contains(q))
      .toList();
});

void main() => runApp(const ProviderScope(child: App()));

class App extends ConsumerWidget {
  const App({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return MaterialApp(
      themeMode: ref.watch(temaProvider),
      theme: ThemeData(colorSchemeSeed: Colors.indigo),
      darkTheme: ThemeData(colorSchemeSeed: Colors.indigo, brightness: Brightness.dark),
      home: const BuscaPage(),
    );
  }
}

class BuscaPage extends ConsumerWidget {
  const BuscaPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    // efeito colateral: avisa quando a busca não encontra nada
    ref.listen<List<String>>(resultadosProvider, (_, r) {
      if (r.isEmpty) {
        ScaffoldMessenger.of(context)
            .showSnackBar(const SnackBar(content: Text('Nenhum resultado')));
      }
    });
    final itens = ref.watch(resultadosProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Tópicos'), actions: [
        IconButton(
          icon: const Icon(Icons.brightness_6),
          onPressed: () => ref.read(temaProvider.notifier).alterna(),
        ),
      ]),
      body: Column(children: [
        Padding(
          padding: const EdgeInsets.all(16),
          child: TextField(
            decoration: const InputDecoration(
                prefixIcon: Icon(Icons.search), hintText: 'Buscar'),
            onChanged: ref.read(buscaProvider.notifier).define,
          ),
        ),
        Expanded(
          child: ListView(children: [for (final t in itens) ListTile(title: Text(t))]),
        ),
      ]),
    );
  }
}
```

**Como rodar:** `flutter create estado_riverpod`, adicione o `flutter_riverpod`, substitua `lib/main.dart` e execute `flutter run`.

**O que observar:** `resultadosProvider` não é atualizado manualmente: ele depende de `buscaProvider` e `topicosProvider` e se recalcula sozinho. O `MaterialApp` observa só o tema, então digitar na busca não o reconstrói. O `ref.listen` dispara o snackbar sem entrar no `build` como lado-efeito (digite "xyz"). Como nenhum provider depende de `BuildContext`, a mesma lógica pode ser testada com `ProviderContainer`, como na seção de testes.

---

## 8. Bloc e Cubit

`flutter_bloc` impõe separação clara entre eventos, estados e UI, com fluxo unidirecional e excelente rastreabilidade. Confira a versão atual no pub.dev.

Adicione `flutter_bloc` e `equatable` (e `bloc_test` em `dev_dependencies`) com `flutter pub add`.

### 8.1 Cubit

Cubit expõe métodos que chamam `emit(novoEstado)`. É o ponto de partida recomendado.

```dart
import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

class ContadorCubit extends Cubit<int> {
  ContadorCubit() : super(0);
  void incrementa() => emit(state + 1);
}

// Estado composto, imutável, com igualdade por valor
class TarefasState extends Equatable {
  const TarefasState({this.tarefas = const [], this.filtro = Filtro.todas});
  final List<Tarefa> tarefas;
  final Filtro filtro;

  List<Tarefa> get visiveis => aplicarFiltro(tarefas, filtro);

  @override
  List<Object?> get props => [tarefas, filtro];

  TarefasState copyWith({List<Tarefa>? tarefas, Filtro? filtro}) =>
      TarefasState(tarefas: tarefas ?? this.tarefas, filtro: filtro ?? this.filtro);
}

class TarefasCubit extends Cubit<TarefasState> {
  TarefasCubit() : super(const TarefasState());

  void add(String titulo) {
    if (titulo.trim().isEmpty) return;
    emit(state.copyWith(tarefas: adicionar(state.tarefas, titulo)));
  }

  void alternarTarefa(int id) => emit(state.copyWith(tarefas: alternar(state.tarefas, id)));
  void remove(int id) => emit(state.copyWith(tarefas: remover(state.tarefas, id)));
  void alternaFiltro() => emit(state.copyWith(
      filtro: state.filtro == Filtro.todas ? Filtro.pendentes : Filtro.todas));
}

void main() => runApp(
      BlocProvider(
        create: (_) => TarefasCubit(),
        child: const MaterialApp(home: TarefasBlocPage()),
      ),
    );

class TarefasBlocPage extends StatelessWidget {
  const TarefasBlocPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Tarefas (Cubit)'), actions: [
        IconButton(
          icon: const Icon(Icons.filter_list),
          onPressed: () => context.read<TarefasCubit>().alternaFiltro(),
        ),
      ]),
      body: BlocBuilder<TarefasCubit, TarefasState>(
        // buildWhen: controla rebuild
        buildWhen: (a, b) => a != b,
        builder: (context, state) => ListView.builder(
          itemCount: state.visiveis.length,
          itemBuilder: (_, i) {
            final t = state.visiveis[i];
            return CheckboxListTile(
              key: ValueKey(t.id),
              value: t.feita,
              title: Text(t.titulo),
              onChanged: (_) => context.read<TarefasCubit>().alternarTarefa(t.id),
            );
          },
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => context.read<TarefasCubit>().add('Nova tarefa'),
        child: const Icon(Icons.add),
      ),
    );
  }
}
```

### 8.2 Bloc com eventos

Use Bloc quando precisar de eventos explícitos (auditoria, `debounce`/`transformer`, replays). O estado de carregamento é modelado com `sealed class`:

```dart
sealed class TarefasEvent {}
class TarefasCarregadas extends TarefasEvent {}
class TarefaAdicionada extends TarefasEvent {
  TarefaAdicionada(this.titulo);
  final String titulo;
}
sealed class TarefasBlocState {
  const TarefasBlocState();
}
class TarefasCarregando extends TarefasBlocState {
  const TarefasCarregando();
}
class TarefasPronto extends TarefasBlocState {
  const TarefasPronto(this.tarefas);
  final List<Tarefa> tarefas;
}
class TarefasErro extends TarefasBlocState {
  const TarefasErro(this.mensagem);
  final String mensagem;
}

class TarefasBloc extends Bloc<TarefasEvent, TarefasBlocState> {
  TarefasBloc(this._api) : super(const TarefasCarregando()) {
    on<TarefasCarregadas>(_carregar);
    on<TarefaAdicionada>((e, emit) {
      if (state case TarefasPronto(:final tarefas)) {
        emit(TarefasPronto(adicionar(tarefas, e.titulo)));
      }
    });
  }

  final ApiFake _api;

  Future<void> _carregar(TarefasCarregadas e, Emitter<TarefasBlocState> emit) async {
    emit(const TarefasCarregando());
    try {
      emit(TarefasPronto(await _api.carregar()));
    } catch (err) {
      emit(TarefasErro('$err'));
    }
  }
}

```

Disparo: `context.read<TarefasBloc>().add(TarefasCarregadas())`. Para eventos concorrentes configure `transformer: droppable()`/`restartable()` (pacote `bloc_concurrency`, confira a versão atual no pub.dev).

| Widget | Função |
|---|---|
| `BlocProvider` | cria e fornece o bloc/cubit (fecha automaticamente) |
| `BlocBuilder` | reconstrói a UI conforme o estado |
| `BlocListener` | efeitos colaterais (navegação, snackbar) |
| `BlocConsumer` | builder + listener |
| `BlocSelector` | reconstrói só para a fatia selecionada |
| `MultiBlocProvider` | vários providers |

### Mini-projeto: Login com Cubit

**Objetivo:** modelar um formulário de login com estados exclusivos (`sealed class`) e separar efeitos colaterais (snackbar) da reconstrução da UI com `BlocConsumer`.

Dependência: `flutter pub add flutter_bloc`.

```dart
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

sealed class LoginState {
  const LoginState();
}
class LoginInicial extends LoginState {
  const LoginInicial();
}
class LoginCarregando extends LoginState {
  const LoginCarregando();
}
class LoginSucesso extends LoginState {
  const LoginSucesso();
}
class LoginErro extends LoginState {
  const LoginErro(this.mensagem);
  final String mensagem;
}

class LoginCubit extends Cubit<LoginState> {
  LoginCubit() : super(const LoginInicial());

  Future<void> entrar(String email, String senha) async {
    if (!email.contains('@') || senha.length < 6) {
      emit(const LoginErro('E-mail inválido ou senha com menos de 6 caracteres'));
      return;
    }
    emit(const LoginCarregando());
    await Future.delayed(const Duration(seconds: 1)); // chamada à API
    emit(senha == '123456'
        ? const LoginSucesso()
        : const LoginErro('Credenciais incorretas'));
  }
}

void main() => runApp(MaterialApp(
      home: BlocProvider(create: (_) => LoginCubit(), child: const LoginPage()),
    ));

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});
  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final _email = TextEditingController();
  final _senha = TextEditingController();

  @override
  void dispose() {
    _email.dispose();
    _senha.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Login (Cubit)')),
      body: BlocConsumer<LoginCubit, LoginState>(
        listener: (context, state) {
          final msg = switch (state) {
            LoginErro(:final mensagem) => mensagem,
            LoginSucesso() => 'Bem-vindo!',
            _ => null,
          };
          if (msg != null) {
            ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
          }
        },
        builder: (context, state) {
          final carregando = state is LoginCarregando;
          return Padding(
            padding: const EdgeInsets.all(16),
            child: Column(children: [
              TextField(controller: _email, decoration: const InputDecoration(labelText: 'E-mail')),
              TextField(
                  controller: _senha,
                  obscureText: true,
                  decoration: const InputDecoration(labelText: 'Senha')),
              const SizedBox(height: 24),
              FilledButton(
                onPressed: carregando
                    ? null
                    : () => context.read<LoginCubit>().entrar(_email.text, _senha.text),
                child: carregando
                    ? const SizedBox(
                        height: 20, width: 20, child: CircularProgressIndicator(strokeWidth: 2))
                    : const Text('Entrar'),
              ),
            ]),
          );
        },
      ),
    );
  }
}
```

**Como rodar:** `flutter create estado_login`, adicione o `flutter_bloc`, substitua `lib/main.dart` e execute `flutter run`. Use qualquer e-mail com `@` e a senha `123456` para sucesso.

**O que observar:** a UI nunca decide se o login é válido, apenas reage ao estado emitido; o botão é desabilitado só por `state is LoginCarregando`, impedindo duplo envio. O `listener` cuida do snackbar (efeito colateral, executado uma vez por transição) enquanto o `builder` apenas desenha. Os controllers de texto continuam locais ao widget (estado efêmero), e a regra de validação, vivendo no Cubit, é testável com `blocTest` sem renderizar nada.

### Mini-projeto: Busca com debounce no Bloc

**Objetivo:** usar eventos explícitos e o `transformer: restartable()` para cancelar buscas obsoletas enquanto o usuário digita.

Dependências: `flutter pub add flutter_bloc bloc_concurrency`.

```dart
import 'package:bloc_concurrency/bloc_concurrency.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

sealed class BuscaEvent {}
class TextoAlterado extends BuscaEvent {
  TextoAlterado(this.texto);
  final String texto;
}

class BuscaState {
  const BuscaState({this.resultados = const [], this.buscando = false, this.execucoes = 0});
  final List<String> resultados;
  final bool buscando;
  final int execucoes; // quantas buscas realmente terminaram
}

class BuscaBloc extends Bloc<BuscaEvent, BuscaState> {
  BuscaBloc() : super(const BuscaState()) {
    // restartable: um novo evento cancela o handler anterior ainda em andamento
    on<TextoAlterado>(_buscar, transformer: restartable());
  }

  static const _base = ['Dart', 'Flutter', 'Firebase', 'Figma', 'Fastlane', 'Gradle'];
  int _execucoes = 0;

  Future<void> _buscar(TextoAlterado e, Emitter<BuscaState> emit) async {
    if (e.texto.isEmpty) {
      emit(BuscaState(execucoes: _execucoes));
      return;
    }
    emit(BuscaState(buscando: true, execucoes: _execucoes));
    await Future.delayed(const Duration(milliseconds: 400)); // debounce + "rede"
    final achados = _base.where((s) => s.toLowerCase().contains(e.texto.toLowerCase())).toList();
    emit(BuscaState(resultados: achados, execucoes: ++_execucoes));
  }
}

void main() => runApp(MaterialApp(
      home: BlocProvider(create: (_) => BuscaBloc(), child: const BuscaPage()),
    ));

class BuscaPage extends StatelessWidget {
  const BuscaPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Busca (Bloc)')),
      body: Column(children: [
        Padding(
          padding: const EdgeInsets.all(16),
          child: TextField(
            decoration: const InputDecoration(prefixIcon: Icon(Icons.search), hintText: 'Digite rápido'),
            onChanged: (t) => context.read<BuscaBloc>().add(TextoAlterado(t)),
          ),
        ),
        BlocBuilder<BuscaBloc, BuscaState>(
          builder: (context, s) => Column(children: [
            if (s.buscando) const LinearProgressIndicator(),
            Text('Buscas concluídas: ${s.execucoes}'),
            for (final r in s.resultados) ListTile(title: Text(r)),
          ]),
        ),
      ]),
    );
  }
}
```

**Como rodar:** `flutter create estado_bloc_busca`, adicione os pacotes, substitua `lib/main.dart` e execute `flutter run`.

**O que observar:** digite "flu" rapidamente: apenas uma busca conclui (o contador sobe 1), pois cada novo evento cancela o handler pendente. Com `on<>` padrão (concorrente) as três executariam. Essa é a vantagem do Bloc sobre o Cubit: política de concorrência declarada por evento, e os eventos formam um log fácil de auditar.

---

## 9. Comparativo

| Critério | setState | ValueNotifier | ChangeNotifier | Provider | Riverpod | Bloc/Cubit |
|---|---|---|---|---|---|---|
| Dependência externa | não | não | não | sim | sim | sim |
| Escopo típico | widget | widget/poucos | feature | app/feature | app/feature | app/feature |
| Granularidade de rebuild | baixa | alta | baixa | média (select) | alta | alta (buildWhen) |
| Injeção de dependência | não | não | manual | embutida | embutida | via BlocProvider/get_it |
| Independe de BuildContext | não | sim | sim | não | sim | parcial |
| Assíncrono | manual | manual | manual | FutureProvider | AsyncValue nativo | estados explícitos |
| Testabilidade sem widget | ruim | boa | boa | boa | excelente | excelente |

Diretriz de escolha:

- **Protótipo ou projeto pequeno**: `setState` + `ValueNotifier`/`ChangeNotifier`.
- **App médio**: Provider ou Riverpod (Riverpod para muito assíncrono e dependências entre estados).
- **Fluxos críticos, time grande, padronização**: Bloc/Cubit.
- Misturar é aceitável (efêmero local com `setState`), mas **padronize um único gerenciador de app**.

---

## 10. Testes

Separar a lógica da UI é o maior ganho: o estado pode ser testado sem renderizar widgets. Dependências de teste:

```yaml
dev_dependencies:
  flutter_test:
    sdk: flutter
  bloc_test: ^9.1.0   # confira a versão atual no pub.dev
```

Lógica pura e ChangeNotifier:

```dart
import 'package:flutter_test/flutter_test.dart';

void main() {
  group('TarefasNotifier', () {
    test('notifica ao adicionar', () {
      final n = TarefasNotifier();
      var chamadas = 0;
      n.addListener(() => chamadas++);

      n.add('Estudar');

      expect(n.visiveis.single.titulo, 'Estudar');
      expect(chamadas, 1);
    });
  });
}
```

Riverpod: use `ProviderContainer` e sobrescreva dependências.

```dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('filtra pendentes', () {
    final c = ProviderContainer();
    addTearDown(c.dispose);

    c.read(tarefasProvider.notifier)
      ..add('a')
      ..add('b')
      ..alternarTarefa(1);
    c.read(filtroProvider.notifier).alterna();

    expect(c.read(tarefasVisiveisProvider).map((t) => t.titulo), ['b']);
  });
}
```

Bloc/Cubit com `bloc_test`:

```dart
import 'package:bloc_test/bloc_test.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  blocTest<TarefasCubit, TarefasState>(
    'add emite estado com a tarefa',
    build: TarefasCubit.new,
    act: (c) => c.add('Estudar'),
    expect: () => [
      isA<TarefasState>().having((s) => s.tarefas.length, 'tamanho', 1),
    ],
  );

  blocTest<TarefasBloc, TarefasBlocState>(
    'carrega com sucesso',
    build: () => TarefasBloc(ApiFake()),
    act: (b) => b.add(TarefasCarregadas()),
    expect: () => [isA<TarefasCarregando>(), isA<TarefasPronto>()],
  );
}
```

Mais detalhes de mocks, goldens e CI no capítulo de Testes Automatizados.

---

## 11. Projeto: Lista de tarefas em camadas

Aqui os conceitos do capítulo se juntam num app pequeno, multi-arquivo: a lista de tarefas do domínio da seção 2, com filtro, estado assíncrono, persistência em memória e testes. Primeiro com Riverpod; depois a mesma app migrada para Cubit, trocando só a camada de estado.

Dependência: `flutter pub add flutter_riverpod`. Reaproveita `lib/tarefa.dart` e `lib/tarefas_logica.dart` da seção 2 (modelo e regras puras, sem alteração).

```text
lib/
  main.dart
  tarefa.dart                     # seção 2
  tarefas_logica.dart             # seção 2
  data/tarefas_repositorio.dart   # contrato + implementação em memória
  state/tarefas_providers.dart    # estado (Riverpod)
  ui/tarefas_page.dart            # tela
  ui/tarefa_tile.dart             # item da lista
```

```dart
// lib/data/tarefas_repositorio.dart
import '../tarefa.dart';

abstract interface class TarefasRepositorio {
  Future<List<Tarefa>> listar();
  Future<void> salvar(List<Tarefa> tarefas);
}

/// "Banco" em memória: troque por SQLite/API sem tocar no resto do app.
class TarefasMemoria implements TarefasRepositorio {
  List<Tarefa> _db = const [Tarefa(id: 1, titulo: 'Ler o capítulo de estado')];

  @override
  Future<List<Tarefa>> listar() async {
    await Future.delayed(const Duration(milliseconds: 400));
    return List.of(_db);
  }

  @override
  Future<void> salvar(List<Tarefa> tarefas) async => _db = List.of(tarefas);
}
```

```dart
// lib/state/tarefas_providers.dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../data/tarefas_repositorio.dart';
import '../tarefa.dart';
import '../tarefas_logica.dart';

final repositorioProvider = Provider<TarefasRepositorio>((ref) => TarefasMemoria());

class TarefasController extends AsyncNotifier<List<Tarefa>> {
  @override
  Future<List<Tarefa>> build() => ref.watch(repositorioProvider).listar();

  // atualiza a UI na hora e persiste em seguida
  Future<void> _aplicar(List<Tarefa> Function(List<Tarefa>) regra) async {
    final novo = regra(state.requireValue);
    state = AsyncData(novo);
    await ref.read(repositorioProvider).salvar(novo);
  }

  Future<void> add(String titulo) async {
    if (titulo.trim().isEmpty) return;
    await _aplicar((l) => adicionar(l, titulo));
  }

  Future<void> alternarTarefa(int id) => _aplicar((l) => alternar(l, id));
  Future<void> remove(int id) => _aplicar((l) => remover(l, id));
}

final tarefasListaProvider =
    AsyncNotifierProvider<TarefasController, List<Tarefa>>(TarefasController.new);

class FiltroController extends Notifier<Filtro> {
  @override
  Filtro build() => Filtro.todas;
  void alterna() => state = state == Filtro.todas ? Filtro.pendentes : Filtro.todas;
}

final filtroProvider = NotifierProvider<FiltroController, Filtro>(FiltroController.new);

final tarefasVisiveisProvider = Provider<AsyncValue<List<Tarefa>>>((ref) {
  final f = ref.watch(filtroProvider);
  return ref.watch(tarefasListaProvider).whenData((l) => aplicarFiltro(l, f));
});

final pendentesProvider = Provider<int>((ref) => ref.watch(tarefasListaProvider).maybeWhen(
      data: (l) => l.where((t) => !t.feita).length,
      orElse: () => 0,
    ));
```

```dart
// lib/ui/tarefa_tile.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../state/tarefas_providers.dart';
import '../tarefa.dart';

class TarefaTile extends ConsumerWidget {
  const TarefaTile(this.tarefa, {super.key});
  final Tarefa tarefa;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ctrl = ref.read(tarefasListaProvider.notifier);
    return CheckboxListTile(
      value: tarefa.feita,
      title: Text(tarefa.titulo,
          style: tarefa.feita ? const TextStyle(decoration: TextDecoration.lineThrough) : null),
      secondary: IconButton(
        icon: const Icon(Icons.delete_outline),
        onPressed: () => ctrl.remove(tarefa.id),
      ),
      onChanged: (_) => ctrl.alternarTarefa(tarefa.id),
    );
  }
}
```

```dart
// lib/ui/tarefas_page.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../state/tarefas_providers.dart';
import '../tarefas_logica.dart';
import 'tarefa_tile.dart';

class TarefasPage extends ConsumerStatefulWidget {
  const TarefasPage({super.key});
  @override
  ConsumerState<TarefasPage> createState() => _TarefasPageState();
}

class _TarefasPageState extends ConsumerState<TarefasPage> {
  final _ctrl = TextEditingController(); // estado efêmero fica local

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  void _add() {
    ref.read(tarefasListaProvider.notifier).add(_ctrl.text);
    _ctrl.clear();
  }

  @override
  Widget build(BuildContext context) {
    final tarefas = ref.watch(tarefasVisiveisProvider);
    final filtro = ref.watch(filtroProvider);
    return Scaffold(
      appBar: AppBar(
        title: Text('Pendentes: ${ref.watch(pendentesProvider)}'),
        actions: [
          IconButton(
            tooltip: filtro == Filtro.todas ? 'Mostrar pendentes' : 'Mostrar todas',
            icon: Icon(filtro == Filtro.todas ? Icons.filter_list : Icons.filter_list_off),
            onPressed: () => ref.read(filtroProvider.notifier).alterna(),
          ),
        ],
      ),
      body: Column(children: [
        Padding(
          padding: const EdgeInsets.all(16),
          child: TextField(
            controller: _ctrl,
            onSubmitted: (_) => _add(),
            decoration: InputDecoration(
              hintText: 'Nova tarefa',
              suffixIcon: IconButton(icon: const Icon(Icons.add), onPressed: _add),
            ),
          ),
        ),
        Expanded(
          child: tarefas.when(
            loading: () => const Center(child: CircularProgressIndicator()),
            error: (e, _) => Center(child: Text('Erro: $e')),
            data: (l) => l.isEmpty
                ? const Center(child: Text('Nada por aqui'))
                : ListView(children: [for (final t in l) TarefaTile(t, key: ValueKey(t.id))]),
          ),
        ),
      ]),
    );
  }
}
```

```dart
// lib/main.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'ui/tarefas_page.dart';

void main() => runApp(const ProviderScope(child: MaterialApp(home: TarefasPage())));
```

**Como rodar:** crie o projeto com `flutter create tarefas_estado`, adicione o `flutter_riverpod`, crie os arquivos acima (copiando `tarefa.dart` e `tarefas_logica.dart` da seção 2) e execute `flutter run`.

**O que observar:**

- Camadas com dependência em um só sentido: UI usa providers, providers usam o repositório (interface), a lógica pura não conhece Flutter.
- Persistência em memória sobrevive a `ref.invalidate(tarefasListaProvider)`: o `build()` relê do repositório. Trocar `TarefasMemoria` por uma implementação real só muda o `repositorioProvider`.
- `tarefasVisiveisProvider` e `pendentesProvider` são derivados: nunca guardam cópia dos dados.
- Estado de app (tarefas, filtro) em Riverpod; estado efêmero (texto digitado) no `State`.

Teste da camada de estado, sem widgets, substituindo o repositório:

```dart
// test/tarefas_test.dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:tarefas_estado/data/tarefas_repositorio.dart';
import 'package:tarefas_estado/state/tarefas_providers.dart';
import 'package:tarefas_estado/tarefa.dart';

class RepoFalso implements TarefasRepositorio {
  List<Tarefa> salvo = const [];
  @override
  Future<List<Tarefa>> listar() async => const [];
  @override
  Future<void> salvar(List<Tarefa> t) async => salvo = t;
}

void main() {
  test('add atualiza o estado e persiste', () async {
    final repo = RepoFalso();
    final c = ProviderContainer(overrides: [repositorioProvider.overrideWithValue(repo)]);
    addTearDown(c.dispose);

    await c.read(tarefasListaProvider.future); // espera o carregamento inicial
    await c.read(tarefasListaProvider.notifier).add('Estudar');

    expect(c.read(tarefasListaProvider).requireValue.single.titulo, 'Estudar');
    expect(repo.salvo.single.titulo, 'Estudar');
  });
}
```

### Evolução: a mesma app com Cubit

Para comparar abordagens, troque apenas `state/` por um Cubit (`flutter pub add flutter_bloc`). Repositório, lógica e `TarefaTile` continuam iguais, exceto o acesso ao estado (`context.read<TarefasCubit>()` no lugar de `ref.read(...)`).

```dart
// lib/state/tarefas_cubit.dart
import 'package:flutter_bloc/flutter_bloc.dart';
import '../data/tarefas_repositorio.dart';
import '../tarefa.dart';
import '../tarefas_logica.dart';

class TarefasCubit extends Cubit<List<Tarefa>?> {
  TarefasCubit(this._repo) : super(null); // null = carregando

  final TarefasRepositorio _repo;

  Future<void> carregar() async => emit(await _repo.listar());

  Future<void> _aplicar(List<Tarefa> Function(List<Tarefa>) regra) async {
    final novo = regra(state ?? const []);
    emit(novo);
    await _repo.salvar(novo);
  }

  Future<void> add(String t) async {
    if (t.trim().isNotEmpty) await _aplicar((l) => adicionar(l, t));
  }

  Future<void> alternarTarefa(int id) => _aplicar((l) => alternar(l, id));
  Future<void> remove(int id) => _aplicar((l) => remover(l, id));
}
```

No `main.dart`, forneça o cubit e dispare o carregamento; na página, `BlocBuilder<TarefasCubit, List<Tarefa>?>` substitui o `ref.watch`, e o filtro vira um campo local (`setState`) ou um segundo Cubit.

```dart
void main() => runApp(MaterialApp(
      home: BlocProvider(
        create: (_) => TarefasCubit(TarefasMemoria())..carregar(),
        child: const TarefasPage(),
      ),
    ));
```

Comparação prática: o Riverpod entrega `loading`/`error` e os derivados (`pendentes`, filtro) quase de graça; o Cubit exige modelar o estado de carregamento (aqui um `null`, ou uma `sealed class` como no mini-projeto de login) e calcular derivados no estado. Em troca, o Cubit é mais explícito e o fluxo `emit` é trivial de auditar com `BlocObserver`.

---

## 12. Armadilhas

| Armadilha | Detalhe | Como evitar |
|---|---|---|
| Mutar em vez de substituir | `lista.add(x)` não muda a referência: `ValueNotifier`, Riverpod e Bloc não detectam | sempre criar nova coleção (`[...l, x]`) |
| Estado mutável no Bloc | `emit` com mesma instância é ignorado | estados imutáveis com `==` |
| Esquecer `dispose` | vazamento em `ValueNotifier`/`ChangeNotifier`/`StreamController` próprios | dispose no `State` ou use o provider que descarta |
| `watch` em callback | `context.watch`/`ref.watch` fora do `build` | use `read` em callbacks |
| Provider criado no `build` | `ChangeNotifierProvider(create: ...)` dentro de widget reconstruído recria estado | criar na raiz ou usar `create` (não `.value` com instância nova) |
| Escopo errado | provider fora da rota/rota nova não enxerga | prover acima do `Navigator` ou repassar com `.value` |
| Rebuild excessivo | `watch` do objeto inteiro | `select`, `Selector`, `buildWhen`, `BlocSelector` |
| `emit` após `close` | `StateError: Cannot emit new states after calling close` | cancelar subscriptions no `close`, checar `isClosed` |
| Usar `context` após `await` | contexto desmontado | `if (!context.mounted) return;` |
| Ler `ref` após dispose (Riverpod) | `Bad state: Cannot use ref after dispose` | cancelar trabalho assíncrono ou usar `ref.mounted` quando disponível |

## 13. Resumo

Comece simples e suba de nível quando a dor aparecer. Em todas as abordagens: estado imutável, lógica fora dos widgets, rebuild mínimo, estados exclusivos com `sealed class` ou `AsyncValue` e testes da lógica sem widgets.

Checklist final:

- [ ] Estado efêmero separado do estado de app
- [ ] Estado imutável; coleções sempre substituídas
- [ ] Um gerenciador de estado padronizado para o app
- [ ] Lógica em notifiers/cubits/blocs, não em widgets
- [ ] `read` em callbacks, `watch`/`select` no build
- [ ] Recursos descartados (`dispose`/`close`)
- [ ] Efeitos colaterais via listeners (`ref.listen`, `BlocListener`)
