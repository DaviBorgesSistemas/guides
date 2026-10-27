# Gerenciamento de Estado – Guia de Referência

Este capítulo percorre a escada de complexidade do estado no Flutter: `setState`, `ValueNotifier`, `ChangeNotifier`, Provider, Riverpod e Bloc/Cubit. O mesmo exemplo (uma lista de tarefas, com contador como aquecimento) é implementado em cada abordagem para que a comparação seja direta.

## Índice

- [1. Conceitos e critérios de escolha](#1-conceitos-e-critérios-de-escolha)
  - [1.1 Estado efêmero versus estado de app](#11-estado-efêmero-versus-estado-de-app)
  - [1.2 Tabela de decisão](#12-tabela-de-decisão)
- [2. O domínio de exemplo](#2-o-domínio-de-exemplo)
- [3. setState](#3-setstate)
- [4. ValueNotifier e ValueListenableBuilder](#4-valuenotifier-e-valuelistenablebuilder)
- [5. ChangeNotifier](#5-changenotifier)
- [6. Provider](#6-provider)
- [7. Riverpod](#7-riverpod)
  - [7.1 Providers básicos](#71-providers-básicos)
  - [7.2 Notifier e a lista de tarefas](#72-notifier-e-a-lista-de-tarefas)
  - [7.3 Estado assíncrono com AsyncNotifier](#73-estado-assíncrono-com-asyncnotifier)
- [8. Bloc e Cubit](#8-bloc-e-cubit)
  - [8.1 Cubit](#81-cubit)
  - [8.2 Bloc com eventos](#82-bloc-com-eventos)
- [9. Comparativo](#9-comparativo)
- [10. Testes](#10-testes)
- [11. Armadilhas](#11-armadilhas)
- [12. Projeto TaskFlow – Etapa 03: estado com Riverpod](#12-projeto-taskflow--etapa-03-estado-com-riverpod)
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

```dart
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

## 11. Armadilhas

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

---

## 12. Projeto TaskFlow – Etapa 03: estado com Riverpod

Na etapa 02 o TaskFlow ganhou telas, mas a lista de tarefas vivia dentro do `State` da `TaskListPage`, e só essa tela enxergava os dados. Nesta etapa movemos o estado para o Riverpod, usando o que vimos na seção 7.

**Objetivo:** tirar a lista de tarefas do widget, centralizá-la em um `AsyncNotifier` e adicionar um filtro (Todas, Pendentes, Concluídas).

**Resultado:** o app continua criando, concluindo e removendo tarefas, agora com a lógica fora da tela, filtro por segmentos e testes que rodam sem widgets.

### Passo 1: adicionar o pacote

Na raiz do projeto, execute:

```bash
flutter pub add flutter_riverpod
```

O comando acrescenta a linha abaixo ao `pubspec.yaml` e baixa o pacote:

```yaml
# pubspec.yaml
dependencies:
  cupertino_icons: ^1.0.8
  flutter_riverpod: ^3.3.2
```

### Passo 2: criar o notifier e os providers

Crie o arquivo `lib/features/tasks/presentation/tasks_providers.dart`. Primeiro, o enum do filtro e o notifier que é dono da lista:

```dart
// lib/features/tasks/presentation/tasks_providers.dart
enum TaskFilter {
  all('Todas'),
  pending('Pendentes'),
  completed('Concluídas');

  const TaskFilter(this.label);
  final String label;
}

class TasksNotifier extends AsyncNotifier<List<Task>> {
  @override
  Future<List<Task>> build() async => const [];

  // Em AsyncNotifier, `future` espera o build terminar antes de alterar.
  Future<List<Task>> _current() => future;

  Future<void> add(Task task) async {
    final tasks = await _current();
    state = AsyncData([...tasks, task]);
  }

  Future<void> toggle(String id, bool done) async {
    final tasks = await _current();
    state = AsyncData([
      for (final t in tasks)
        if (t.id == id) t.copyWith(done: done, updatedAt: DateTime.now()) else t,
    ]);
  }

  Future<void> remove(String id) async {
    final tasks = await _current();
    state = AsyncData([
      for (final t in tasks)
        if (t.id != id) t,
    ]);
  }
}

final tasksProvider =
    AsyncNotifierProvider<TasksNotifier, List<Task>>(TasksNotifier.new);
```

O `build` devolve uma lista vazia de forma assíncrona de propósito: nos próximos capítulos ele passará a buscar dados em API e banco, e as telas não precisarão mudar. Note que o estado é sempre substituído por uma lista nova, nunca alterado no lugar.

Em seguida, no mesmo arquivo, o provider do filtro selecionado e o provider derivado que combina lista e filtro:

```dart
// lib/features/tasks/presentation/tasks_providers.dart
class TaskFilterNotifier extends Notifier<TaskFilter> {
  @override
  TaskFilter build() => TaskFilter.all;

  void select(TaskFilter filter) => state = filter;
}

final taskFilterProvider =
    NotifierProvider<TaskFilterNotifier, TaskFilter>(TaskFilterNotifier.new);

/// Provider derivado: recalcula sozinho quando lista ou filtro mudam.
final filteredTasksProvider = Provider<AsyncValue<List<Task>>>((ref) {
  final filter = ref.watch(taskFilterProvider);
  return ref.watch(tasksProvider).whenData(
        (tasks) => switch (filter) {
          TaskFilter.all => tasks,
          TaskFilter.pending => tasks.pending,
          TaskFilter.completed => tasks.completed,
        },
      );
});
```

As extensões `pending` e `completed` vêm do domínio da etapa 01 (`task_extensions.dart`), reaproveitadas sem alteração. O arquivo completo está no Apêndice A, em `lib/features/tasks/presentation/tasks_providers.dart`.

### Passo 3: envolver o app com ProviderScope

Os providers precisam de um escopo acima de toda a árvore de widgets. Edite o `main`:

```dart
// lib/main.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'app/app.dart';

void main() => runApp(const ProviderScope(child: TaskFlowApp()));
```

### Passo 4: trocar setState por ref.watch

Em `lib/features/tasks/presentation/task_list_page.dart`, a página deixa de ser `StatefulWidget` e passa a ser `ConsumerWidget`. A lista `_tasks` e todos os `setState` desaparecem:

```dart
// lib/features/tasks/presentation/task_list_page.dart
class TaskListPage extends ConsumerWidget {
  const TaskListPage({super.key});

  Future<void> _openForm(BuildContext context, WidgetRef ref) async {
    final task = await Navigator.of(context).push<Task>(
      MaterialPageRoute(builder: (_) => const TaskFormPage()),
    );
    if (task != null) await ref.read(tasksProvider.notifier).add(task);
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final tasks = ref.watch(filteredTasksProvider);
    final filter = ref.watch(taskFilterProvider);
    final notifier = ref.read(tasksProvider.notifier);
    // ...
```

Regra de ouro: `ref.watch` no `build`, `ref.read` em callbacks (como `_openForm`).

### Passo 5: o filtro e o AsyncValue na tela

Ainda no `build`, o corpo ganha o seletor de filtro e trata os três estados do `AsyncValue`:

```dart
// lib/features/tasks/presentation/task_list_page.dart (dentro do Scaffold)
body: Column(
  children: [
    Padding(
      padding: const EdgeInsets.all(12),
      child: SegmentedButton<TaskFilter>(
        segments: [
          for (final f in TaskFilter.values)
            ButtonSegment(value: f, label: Text(f.label)),
        ],
        selected: {filter},
        onSelectionChanged: (s) =>
            ref.read(taskFilterProvider.notifier).select(s.first),
      ),
    ),
    Expanded(
      // AsyncValue obriga a tratar carregando / erro / dados.
      child: tasks.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Erro: $e')),
        data: (list) => list.isEmpty
            ? const Center(child: Text('Nenhuma tarefa'))
            : ListView.builder(
                itemCount: list.length,
                itemBuilder: (context, index) {
                  final task = list[index];
                  return TaskTile(
                    key: ValueKey(task.id),
                    task: task,
                    onToggle: (done) => notifier.toggle(task.id, done),
                    onDelete: () => notifier.remove(task.id),
                  );
                },
              ),
      ),
    ),
  ],
),
```

O restante do arquivo (o `FloatingActionButton`, que agora chama `_openForm(context, ref)`) está completo no Apêndice A, em `lib/features/tasks/presentation/task_list_page.dart`. O título do `AppBar` volta a ser simplesmente `Tarefas`.

### Como testar

Crie `test/features/tasks/tasks_notifier_test.dart`, que testa o notifier com um `ProviderContainer`, sem montar nenhum widget:

```dart
// test/features/tasks/tasks_notifier_test.dart
test('filtros derivam da lista', () async {
  final notifier = container.read(tasksProvider.notifier);
  await notifier.add(make('1'));
  await notifier.add(make('2'));
  await notifier.toggle('1', true);

  List<Task> visible() => container.read(filteredTasksProvider).value!;
  expect(visible().length, 2);

  container.read(taskFilterProvider.notifier).select(TaskFilter.pending);
  expect(visible().map((t) => t.id), ['2']);

  container.read(taskFilterProvider.notifier).select(TaskFilter.completed);
  expect(visible().map((t) => t.id), ['1']);
});
```

O arquivo completo, com o teste de `add`, `toggle` e `remove`, está no Apêndice A. No teste de widget existente (`test/widget_test.dart`), há duas mudanças: envolver o app em `ProviderScope` e chamar `await tester.pumpAndSettle()` logo após `pumpWidget`, para resolver o `build` assíncrono. O texto do estado vazio passa a ser `Nenhuma tarefa`.

```bash
flutter analyze
flutter test
```

Resultado esperado: `flutter analyze` sem problemas e `flutter test` terminando com `All tests passed!`, incluindo os testes de domínio da etapa 01, os dois testes do notifier e o teste de widget.

### O que aprendemos

- Um `AsyncNotifier` concentra a lógica da lista e expõe o estado como `AsyncValue`, o que obriga a tela a tratar carregando, erro e dados.
- `ProviderScope` na raiz do app é o que habilita todos os providers.
- `ConsumerWidget` e `ref.watch` substituem `StatefulWidget` e `setState`; callbacks usam `ref.read`.
- Providers derivados, como `filteredTasksProvider`, recalculam sozinhos quando a lista ou o filtro mudam.
- Com a lógica fora da tela, os testes usam apenas um `ProviderContainer`, sem `pumpWidget`.

### Próxima etapa

Na etapa 04 vamos substituir o `Navigator` por rotas declarativas com Navegação com GoRouter.

---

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
