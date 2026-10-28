# Guia definitivo — Login em Flutter como módulo reutilizável

## 1. Objetivo

Este material reúne o melhor dos dois formatos anteriores:

- **explicação didática para estudo**
- **estrutura prática pronta para copiar e colar**
- **código completo**
- **boas práticas para manter o desacoplamento**
- **sugestões de evolução**

A proposta é montar um **login em Flutter desacoplado**, simples e reutilizável, para que você consiga levar essa feature para outros projetos com o menor esforço possível.

---

## 2. Ideia central

A regra principal é:

> o módulo de login não deve conhecer detalhes do projeto onde ele será usado.

Isso significa que o módulo **não sabe**:

- qual API será usada
- qual cliente HTTP será usado
- se haverá Firebase
- como será a navegação
- onde o token será salvo
- qual gerenciador de dependências o projeto utiliza

Ele sabe apenas:

- quais dados precisa receber
- qual contrato deve ser atendido
- como orquestrar o fluxo de login
- como exibir a tela

---

## 3. O que esse modelo busca resolver

### Evitar

- telas com regra de negócio misturada
- dependência direta de `Dio`, `FirebaseAuth` ou `Navigator` dentro da lógica
- excesso de boilerplate
- módulo preso a um único app
- dependência de arquitetura pesada logo no começo

### Alcançar

- baixo acoplamento
- reaproveitamento real
- fácil manutenção
- fácil estudo
- fácil evolução

---

## 4. Estrutura de pastas

```text
lib/
  modules/
    login/
      login_module.dart
      domain/
        entities/
          auth_session.dart
        contracts/
          auth_repository.dart
        usecases/
          sign_in.dart
      presentation/
        controllers/
          login_controller.dart
        pages/
          login_page.dart
        states/
          login_state.dart
  infra/
    auth/
      api_auth_repository.dart
  main.dart
```

---

## 5. Como entender cada camada

## 5.1 Domain

A camada `domain` representa a regra principal da funcionalidade.

Ela deve conter:

- entidades
- contratos
- casos de uso

Essa camada não deve depender de UI nem de implementações concretas.

### Por que isso importa?

Porque o domínio precisa continuar válido mesmo se você trocar:

- o backend
- a biblioteca HTTP
- o armazenamento
- o projeto que consome o módulo

---

## 5.2 Presentation

A camada `presentation` representa a interface e a reação da UI.

Ela contém:

- estados
- controller
- página

Essa camada pode depender do Flutter, porque ela é a parte visual do módulo.

---

## 5.3 Infra

A camada `infra` fica fora do módulo porque ela representa a implementação concreta do projeto.

Exemplos:

- API REST
- Firebase Auth
- GraphQL
- SharedPreferences
- Secure Storage

---

## 5.4 Module

O arquivo `login_module.dart` funciona como ponto de entrada.

Ele facilita a composição e entrega a feature pronta para uso.

---

# 6. Arquivos completos

## 6.1 `lib/modules/login/domain/entities/auth_session.dart`

```dart
class AuthSession {
  final String accessToken;
  final String userId;
  final String? refreshToken;

  const AuthSession({
    required this.accessToken,
    required this.userId,
    this.refreshToken,
  });
}
```

### O que essa classe representa?

Essa entidade representa o resultado de um login com sucesso.

Ela guarda os dados principais da sessão autenticada.

### Por que usar uma entidade?

Porque você evita espalhar `Map<String, dynamic>` pelo projeto e centraliza a estrutura da sessão.

---

## 6.2 `lib/modules/login/domain/contracts/auth_repository.dart`

```dart
import '../entities/auth_session.dart';

abstract class AuthRepository {
  Future<AuthSession> signIn({
    required String email,
    required String password,
  });
}
```

### Papel desse contrato

Esse contrato define **o que o módulo precisa**, mas não define **como isso será feito**.

Ele diz apenas:

> para autenticar, preciso de algo que implemente `signIn`.

### O que isso desacopla?

Desacopla o módulo de:

- API REST
- Firebase
- mock para testes
- qualquer backend específico

---

## 6.3 `lib/modules/login/domain/usecases/sign_in.dart`

```dart
import '../contracts/auth_repository.dart';
import '../entities/auth_session.dart';

class SignIn {
  final AuthRepository repository;

  const SignIn(this.repository);

  Future<AuthSession> call({
    required String email,
    required String password,
  }) async {
    final normalizedEmail = email.trim().toLowerCase();

    if (normalizedEmail.isEmpty) {
      throw Exception('Informe o e-mail');
    }

    if (!_isValidEmail(normalizedEmail)) {
      throw Exception('Informe um e-mail válido');
    }

    if (password.isEmpty) {
      throw Exception('Informe a senha');
    }

    return repository.signIn(
      email: normalizedEmail,
      password: password,
    );
  }

  bool _isValidEmail(String email) {
    return RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$').hasMatch(email);
  }
}
```

### Papel do caso de uso

O caso de uso representa a ação principal do negócio:

> autenticar um usuário.

### Responsabilidades do `SignIn`

- normalizar o e-mail
- validar os dados básicos
- delegar a autenticação para o repositório

### O que ele não deve fazer

- navegar
- mostrar snackbar
- acessar widget tree
- conhecer `Dio`, `http` ou `FirebaseAuth`

---

## 6.4 `lib/modules/login/presentation/states/login_state.dart`

```dart
sealed class LoginState {
  const LoginState();
}

class LoginInitial extends LoginState {
  const LoginInitial();
}

class LoginLoading extends LoginState {
  const LoginLoading();
}

class LoginSuccess extends LoginState {
  const LoginSuccess();
}

class LoginError extends LoginState {
  final String message;

  const LoginError(this.message);
}
```

### Papel dos estados

Os estados representam o ciclo visual da tela:

- inicial
- carregando
- sucesso
- erro

### Por que isso ajuda?

Porque a tela deixa de depender de várias flags soltas e passa a reagir a um estado claro.

---

## 6.5 `lib/modules/login/presentation/controllers/login_controller.dart`

```dart
import 'package:flutter/foundation.dart';

import '../../domain/entities/auth_session.dart';
import '../../domain/usecases/sign_in.dart';
import '../states/login_state.dart';

class LoginController extends ValueNotifier<LoginState> {
  final SignIn signInUseCase;

  LoginController({
    required this.signInUseCase,
  }) : super(const LoginInitial());

  AuthSession? session;

  Future<void> submit({
    required String email,
    required String password,
  }) async {
    try {
      value = const LoginLoading();

      final result = await signInUseCase(
        email: email,
        password: password,
      );

      session = result;
      value = const LoginSuccess();
    } catch (e) {
      value = LoginError(_mapError(e));
    }
  }

  String _mapError(Object error) {
    final message = error.toString();

    if (message.startsWith('Exception: ')) {
      return message.replaceFirst('Exception: ', '');
    }

    return 'Não foi possível realizar o login';
  }

  void reset() {
    value = const LoginInitial();
  }
}
```

### Papel do controller

O controller faz a ponte entre UI e regra de negócio.

### Responsabilidades

- receber a ação da tela
- chamar o caso de uso
- atualizar o estado
- guardar a sessão em memória

### Por que usar `ValueNotifier`?

Porque ele é:

- nativo do Flutter
- leve
- simples
- suficiente para esse cenário

---

## 6.6 `lib/modules/login/presentation/pages/login_page.dart`

```dart
import 'package:flutter/material.dart';

import '../controllers/login_controller.dart';
import '../states/login_state.dart';

class LoginPage extends StatefulWidget {
  final LoginController controller;
  final VoidCallback? onSuccess;
  final String title;

  const LoginPage({
    super.key,
    required this.controller,
    this.onSuccess,
    this.title = 'Login',
  });

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  void _submit() {
    if (!_formKey.currentState!.validate()) return;

    widget.controller.submit(
      email: _emailController.text,
      password: _passwordController.text,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.title),
      ),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: ValueListenableBuilder<LoginState>(
            valueListenable: widget.controller,
            builder: (context, state, _) {
              final isLoading = state is LoginLoading;

              if (state is LoginSuccess) {
                WidgetsBinding.instance.addPostFrameCallback((_) {
                  widget.onSuccess?.call();
                });
              }

              if (state is LoginError) {
                WidgetsBinding.instance.addPostFrameCallback((_) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text(state.message)),
                  );
                  widget.controller.reset();
                });
              }

              return Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const SizedBox(height: 24),
                    TextFormField(
                      controller: _emailController,
                      keyboardType: TextInputType.emailAddress,
                      decoration: const InputDecoration(
                        labelText: 'E-mail',
                        border: OutlineInputBorder(),
                      ),
                      validator: (value) {
                        if (value == null || value.trim().isEmpty) {
                          return 'Informe o e-mail';
                        }

                        final email = value.trim();
                        final isValid = RegExp(
                          r'^[^@\s]+@[^@\s]+\.[^@\s]+$',
                        ).hasMatch(email);

                        if (!isValid) {
                          return 'Informe um e-mail válido';
                        }

                        return null;
                      },
                    ),
                    const SizedBox(height: 16),
                    TextFormField(
                      controller: _passwordController,
                      obscureText: true,
                      decoration: const InputDecoration(
                        labelText: 'Senha',
                        border: OutlineInputBorder(),
                      ),
                      validator: (value) {
                        if (value == null || value.isEmpty) {
                          return 'Informe a senha';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 24),
                    SizedBox(
                      height: 48,
                      child: ElevatedButton(
                        onPressed: isLoading ? null : _submit,
                        child: isLoading
                            ? const SizedBox(
                                height: 18,
                                width: 18,
                                child: CircularProgressIndicator(
                                  strokeWidth: 2,
                                ),
                              )
                            : const Text('Entrar'),
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
        ),
      ),
    );
  }
}
```

### Papel da página

A `LoginPage` é a interface do usuário.

Ela recebe:

- um `LoginController`
- um callback `onSuccess`
- um título opcional

### Responsabilidades da página

- renderizar os campos
- validar o formulário visualmente
- disparar o submit
- reagir aos estados

### Por que receber `onSuccess`?

Porque o módulo não deve decidir sozinho o próximo passo.

Quem usa o módulo decide se vai:

- navegar
- salvar sessão
- buscar perfil
- abrir home
- carregar permissões

---

### Mini-projeto: validação de formulário isolada

**Objetivo:** praticar `Form`, `GlobalKey<FormState>` e validadores puros, sem controller nem repositório.

```dart
import 'package:flutter/material.dart';

String? validateEmail(String? v) {
  final value = v?.trim() ?? '';
  if (value.isEmpty) return 'Informe o e-mail';
  if (!RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$').hasMatch(value)) {
    return 'E-mail inválido';
  }
  return null;
}

String? validatePassword(String? v) {
  if (v == null || v.isEmpty) return 'Informe a senha';
  if (v.length < 6) return 'Mínimo de 6 caracteres';
  return null;
}

void main() => runApp(const MaterialApp(home: FormDemo()));

class FormDemo extends StatefulWidget {
  const FormDemo({super.key});

  @override
  State<FormDemo> createState() => _FormDemoState();
}

class _FormDemoState extends State<FormDemo> {
  final _formKey = GlobalKey<FormState>();
  final _email = TextEditingController();
  final _password = TextEditingController();
  String _result = '';

  @override
  void dispose() {
    _email.dispose();
    _password.dispose();
    super.dispose();
  }

  void _submit() {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _result = 'Válido: ${_email.text.trim()}');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Validação')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Form(
          key: _formKey,
          autovalidateMode: AutovalidateMode.onUserInteraction,
          child: Column(children: [
            TextFormField(
              controller: _email,
              keyboardType: TextInputType.emailAddress,
              decoration: const InputDecoration(labelText: 'E-mail'),
              validator: validateEmail,
            ),
            TextFormField(
              controller: _password,
              obscureText: true,
              decoration: const InputDecoration(labelText: 'Senha'),
              validator: validatePassword,
            ),
            const SizedBox(height: 16),
            FilledButton(onPressed: _submit, child: const Text('Entrar')),
            Text(_result),
          ]),
        ),
      ),
    );
  }
}
```

**Como rodar:** crie um app com `flutter create demo`, substitua `lib/main.dart` por este código e execute `flutter run`.

**O que observar:**

- os validadores são funções puras e testáveis sem widget
- `validate()` bloqueia o envio e exibe todos os erros de uma vez
- com `onUserInteraction`, o erro some assim que o campo fica válido

---

## 6.7 `lib/modules/login/login_module.dart`

```dart
import 'domain/contracts/auth_repository.dart';
import 'domain/usecases/sign_in.dart';
import 'presentation/controllers/login_controller.dart';
import 'presentation/pages/login_page.dart';

class LoginModule {
  final AuthRepository repository;

  const LoginModule({
    required this.repository,
  });

  LoginController createController() {
    return LoginController(
      signInUseCase: SignIn(repository),
    );
  }

  LoginPage createPage({
    void Function()? onSuccess,
    String title = 'Login',
  }) {
    return LoginPage(
      controller: createController(),
      onSuccess: onSuccess,
      title: title,
    );
  }
}
```

### Papel do módulo

Esse arquivo simplifica a montagem da feature.

Ele:

- recebe a dependência concreta
- cria o caso de uso
- cria o controller
- entrega a página pronta

---

## 6.8 `lib/infra/auth/api_auth_repository.dart`

```dart
import '../../modules/login/domain/contracts/auth_repository.dart';
import '../../modules/login/domain/entities/auth_session.dart';

class ApiAuthRepository implements AuthRepository {
  @override
  Future<AuthSession> signIn({
    required String email,
    required String password,
  }) async {
    await Future.delayed(const Duration(seconds: 1));

    if (email == 'admin@teste.com' && password == '123456') {
      return const AuthSession(
        accessToken: 'token_abc_123',
        userId: '1',
        refreshToken: 'refresh_xyz_456',
      );
    }

    throw Exception('Usuário ou senha inválidos');
  }
}
```

### Papel dessa classe

Ela é a implementação real do contrato.

Em um projeto real, aqui entraria:

- chamada HTTP
- integração com Firebase
- parse da resposta da API
- montagem da sessão autenticada

---

## 6.9 `lib/main.dart`

```dart
import 'package:flutter/material.dart';

import 'infra/auth/api_auth_repository.dart';
import 'modules/login/login_module.dart';

void main() {
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    final loginModule = LoginModule(
      repository: ApiAuthRepository(),
    );

    return MaterialApp(
      debugShowCheckedModeBanner: false,
      home: loginModule.createPage(
        title: 'Entrar no sistema',
        onSuccess: () {
          debugPrint('Login realizado com sucesso');
        },
      ),
    );
  }
}
```

### O que esse exemplo mostra?

Mostra o uso completo do módulo em um app host.

### Mini-projeto: injeção de dependência trocando o repositório

**Objetivo:** ver o contrato `AuthRepository` sendo trocado (sucesso x falha) sem alterar a tela nem o caso de uso.

```dart
import 'package:flutter/material.dart';

abstract class AuthRepository {
  Future<String> signIn(String email, String password);
}

class FakeOkRepository implements AuthRepository {
  @override
  Future<String> signIn(String email, String password) async {
    await Future.delayed(const Duration(milliseconds: 600));
    return 'token-de-$email';
  }
}

class FakeFailRepository implements AuthRepository {
  @override
  Future<String> signIn(String email, String password) async {
    await Future.delayed(const Duration(milliseconds: 600));
    throw Exception('Servidor indisponível');
  }
}

class LoginDemoModule {
  final AuthRepository repository;
  const LoginDemoModule(this.repository);

  Widget createPage() => LoginDemoPage(repository: repository);
}

void main() {
  const useFailure = false; // troque para true e faça hot restart
  final AuthRepository repo =
      useFailure ? FakeFailRepository() : FakeOkRepository();
  runApp(MaterialApp(home: LoginDemoModule(repo).createPage()));
}

class LoginDemoPage extends StatefulWidget {
  final AuthRepository repository;
  const LoginDemoPage({super.key, required this.repository});

  @override
  State<LoginDemoPage> createState() => _LoginDemoPageState();
}

class _LoginDemoPageState extends State<LoginDemoPage> {
  String _status = 'Aguardando';

  Future<void> _login() async {
    setState(() => _status = 'Carregando...');
    try {
      final token = await widget.repository.signIn('a@b.com', '123456');
      if (mounted) setState(() => _status = 'Sucesso: $token');
    } catch (e) {
      if (mounted) setState(() => _status = 'Erro: $e');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Text(_status),
          const SizedBox(height: 12),
          FilledButton(onPressed: _login, child: const Text('Entrar')),
        ]),
      ),
    );
  }
}
```

**Como rodar:** `flutter run` com este `main.dart`; alterne `useFailure` e reinicie.

**O que observar:**

- a página só conhece a interface; quem escolhe a implementação é o `main`
- é o mesmo princípio que o `flutter_modular` aplica com binds, mas feito à mão

---

# 7. Fluxo completo do login

## Passo 1
O usuário preenche:

- e-mail
- senha

## Passo 2
A tela chama:

```dart
controller.submit(...)
```

## Passo 3
O controller altera o estado para:

```dart
LoginLoading
```

## Passo 4
O controller chama o caso de uso `SignIn`

## Passo 5
O caso de uso:

- normaliza o e-mail
- valida os dados
- chama o repositório

## Passo 6
O repositório executa a autenticação real

## Passo 7
Se der certo:

- retorna `AuthSession`
- controller guarda a sessão
- estado vira `LoginSuccess`

## Passo 8
A tela detecta `LoginSuccess` e chama `onSuccess`

## Passo 9
Se der erro:

- controller mapeia a falha
- estado vira `LoginError`
- tela mostra a mensagem
- controller volta para `LoginInitial`

---

# 8. Como usar em qualquer outro projeto

## Passo 1
Copie a pasta:

```text
lib/modules/login/
```

## Passo 2
No projeto novo, implemente o contrato:

```dart
class MeuAuthRepository implements AuthRepository {
  @override
  Future<AuthSession> signIn({
    required String email,
    required String password,
  }) async {
    // chamada real da sua API
    throw UnimplementedError();
  }
}
```

## Passo 3
Instancie o módulo:

```dart
final loginModule = LoginModule(
  repository: MeuAuthRepository(),
);
```

## Passo 4
Use a página:

```dart
home: loginModule.createPage(
  onSuccess: () {
    // navegar, salvar token, abrir home, etc.
  },
),
```

---

# 9. O que há de melhor nesse modelo

## 9.1 Baixo acoplamento

Cada parte conhece apenas o necessário.

## 9.2 Fácil de testar

Você consegue testar o caso de uso com mock do repositório.

## 9.3 Fácil de trocar implementação

A UI continua igual mesmo trocando REST por Firebase.

## 9.4 Fácil de reaproveitar

Você pode copiar esse módulo para outro app.

## 9.5 Fácil de estudar

As responsabilidades estão separadas.

---

# 10. Limitações desse modelo

Esse modelo é ótimo para começar, mas ele não resolve tudo.

### Limitações

- usa `Exception` como estratégia de erro
- não tem persistência de sessão embutida
- não possui logout
- não possui refresh token automático
- não tem tratamento de erro tipado
- não cobre cenários complexos de autenticação

### Isso é um problema?

Não necessariamente.  
Para um módulo simples, isso ajuda a manter clareza e baixo custo de manutenção.

---

# 11. Boas práticas para manter desacoplado

## 11.1 Não navegue dentro do controller

Evite:

```dart
Navigator.pushNamed(...)
```

O controller deve apenas refletir estado.

---

## 11.2 Não coloque cliente HTTP no domínio

Evite `Dio`, `http` ou `FirebaseAuth` dentro do caso de uso.

O domínio deve conhecer apenas contratos.

---

## 11.3 Não use dependência global dentro do módulo

Evite:

```dart
GetIt.I.get<AuthRepository>()
```

Prefira:

```dart
LoginModule(repository: MinhaImplementacao())
```

---

## 11.4 Não passe `BuildContext` para o domínio

Domínio não deve depender de UI.

---

## 11.5 Não salve token dentro da tela

Se quiser persistência, crie um contrato específico.

Exemplo:

```dart
abstract class SessionStorage {
  Future<void> save(AuthSession session);
}
```

---

# 12. Como evoluir esse módulo

Depois você pode adicionar:

- logout
- recuperação de senha
- persistência de sessão
- autenticação biométrica
- refresh token
- analytics
- loading mais elaborado
- tratamento de erro tipado

---

# 13. Melhorias recomendadas para uma versão profissional

## 13.1 Trocar `Exception` por Result Pattern

Exemplo:

```dart
sealed class Result<T> {}

class Success<T> extends Result<T> {
  final T data;
  Success(this.data);
}

class Failure<T> extends Result<T> {
  final String message;
  Failure(this.message);
}
```

### Benefícios

- erro mais previsível
- menos dependência de `try/catch`
- tipagem melhor

---

## 13.2 Criar contrato de persistência

```dart
abstract class SessionStorage {
  Future<void> save(AuthSession session);
  Future<AuthSession?> read();
  Future<void> clear();
}
```

Isso permite trocar armazenamento sem mexer no domínio principal.

---

### Mini-projeto: sessão persistida e guard de rotas

**Objetivo:** proteger a rota `/home`: sem sessão, o usuário é redirecionado para `/login`. O armazenamento fica atrás de um contrato (aqui em memória; em produção, `flutter_secure_storage`).

```dart
import 'package:flutter/material.dart';

abstract class SessionStore {
  Future<String?> read();
  Future<void> save(String token);
  Future<void> clear();
}

class MemorySessionStore implements SessionStore {
  String? _token;
  @override
  Future<String?> read() async => _token;
  @override
  Future<void> save(String token) async => _token = token;
  @override
  Future<void> clear() async => _token = null;
}

final store = MemorySessionStore();
final session = ValueNotifier<String?>(null);

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  session.value = await store.read(); // restaura sessão no boot
  runApp(const GuardApp());
}

class GuardApp extends StatelessWidget {
  const GuardApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      initialRoute: '/home',
      onGenerateRoute: (settings) {
        final logged = session.value != null;
        final name = (settings.name == '/home' && !logged)
            ? '/login' // guard
            : settings.name;
        return MaterialPageRoute(
          settings: RouteSettings(name: name),
          builder: (_) => name == '/home' ? const HomePage() : const LoginPage(),
        );
      },
    );
  }
}

class LoginPage extends StatelessWidget {
  const LoginPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: FilledButton(
          onPressed: () async {
            await store.save('token-123');
            session.value = 'token-123';
            if (context.mounted) {
              Navigator.pushReplacementNamed(context, '/home');
            }
          },
          child: const Text('Entrar'),
        ),
      ),
    );
  }
}

class HomePage extends StatelessWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Área protegida')),
      body: Center(
        child: FilledButton(
          onPressed: () async {
            await store.clear();
            session.value = null;
            if (context.mounted) {
              Navigator.pushReplacementNamed(context, '/login');
            }
          },
          child: const Text('Sair'),
        ),
      ),
    );
  }
}
```

**Como rodar:** `flutter run`. O app abre em `/home`, mas cai em `/login` por não haver sessão.

**O que observar:**

- a decisão de acesso fica em um único ponto (`onGenerateRoute`), não nas telas
- trocar `MemorySessionStore` por uma versão persistente não altera guard nem páginas
- no `flutter_modular`, esse papel é do `RouteGuard`/`redirect` da rota

---

## 13.3 Transformar em package local

Estrutura:

```text
packages/
  login_module/
    lib/
      login_module.dart
      domain/
      presentation/
```

No `pubspec.yaml` do projeto:

```yaml
dependencies:
  login_module:
    path: packages/login_module
```

### Benefícios

- reaproveitamento entre vários apps
- versionamento independente
- manutenção centralizada

---

## 13.4 Projeto de extensão: login com refresh de token e logout global

**Objetivo:** simular uma API cujo `accessToken` expira. Ao receber 401, o cliente tenta renovar com o `refreshToken` uma única vez; se falhar, dispara logout global que leva o app ao login de qualquer tela.

```dart
import 'package:flutter/material.dart';

class Unauthorized implements Exception {}

class FakeApi {
  String validAccess = 'access-1';
  final String validRefresh = 'refresh-1';

  Future<String> getData(String access) async {
    await Future.delayed(const Duration(milliseconds: 300));
    if (access != validAccess) throw Unauthorized();
    return 'dados secretos';
  }

  Future<String> refresh(String refresh) async {
    await Future.delayed(const Duration(milliseconds: 300));
    if (refresh != validRefresh) throw Unauthorized();
    return validAccess = 'access-${DateTime.now().millisecondsSinceEpoch}';
  }

  void expireAccess() => validAccess = 'expirado';
}

class AuthClient {
  final FakeApi api;
  final VoidCallback onLogout;
  String access = 'access-1';
  String refreshToken = 'refresh-1';
  AuthClient(this.api, this.onLogout);

  Future<String> fetch() async {
    try {
      return await api.getData(access);
    } on Unauthorized {
      try {
        access = await api.refresh(refreshToken);
        return await api.getData(access); // retenta uma única vez
      } on Unauthorized {
        onLogout(); // refresh inválido: logout global
        rethrow;
      }
    }
  }
}

final navKey = GlobalKey<NavigatorState>();
final api = FakeApi();
final client = AuthClient(api, () {
  navKey.currentState?.pushNamedAndRemoveUntil('/login', (_) => false);
});

void main() => runApp(MaterialApp(
      navigatorKey: navKey,
      initialRoute: '/login',
      routes: {
        '/login': (_) => Scaffold(
              body: Center(
                child: FilledButton(
                  onPressed: () => navKey.currentState!.pushNamed('/home'),
                  child: const Text('Entrar'),
                ),
              ),
            ),
        '/home': (_) => const HomePage(),
      },
    ));

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  String _out = '-';

  Future<void> _load() async {
    try {
      final r = await client.fetch();
      setState(() => _out = r);
    } on Unauthorized {
      // o logout global já navegou
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Home')),
      body: Center(
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Text(_out),
          FilledButton(onPressed: _load, child: const Text('Buscar')),
          TextButton(
            onPressed: api.expireAccess,
            child: const Text('Expirar access token'),
          ),
          TextButton(
            onPressed: () => client.refreshToken = 'invalido',
            child: const Text('Invalidar refresh token'),
          ),
        ]),
      ),
    );
  }
}
```

**Como rodar:** `flutter run`, entre e toque em "Buscar".

**O que observar:**

- "Expirar access token" e depois "Buscar": o refresh acontece em silêncio e os dados voltam
- "Invalidar refresh token", expirar e buscar: o app volta ao login via `navigatorKey`, sem depender da tela atual
- em produção, serialize refreshes concorrentes (um único `Future` compartilhado) e limpe o `SessionStore` no logout

---

# 14. Exercícios práticos para estudo

## Exercício 1
Troque a implementação mock por uma chamada HTTP real.

## Exercício 2
Adicione um campo “lembrar-me”.

## Exercício 3
Crie um contrato de persistência de sessão.

## Exercício 4
Implemente logout.

## Exercício 5
Transforme o módulo em package local.

## Exercício 6
Troque `Exception` por erro tipado.

---

# 15. Perguntas para fixação

1. Qual é o papel do `AuthRepository`?
2. Por que o `SignIn` não deve conhecer `Dio`?
3. Por que o `LoginController` não deve navegar?
4. Por que a tela recebe `onSuccess`?
5. Qual a vantagem de deixar a implementação real fora do módulo?
6. Quando usar `ValueNotifier` faz sentido?
7. Qual a diferença entre `domain`, `presentation`, `infra` e `module`?

---

# 16. Resumo mental para memorizar

### Regra principal

> o módulo conhece contratos, não implementações concretas.

### Fluxo mental

- a tela coleta dados
- o controller orquestra
- o use case aplica regra
- o repositório executa
- a tela reage ao estado

### Estrutura mental

- `Entity` = dado do domínio
- `Contract` = o que precisa ser feito
- `UseCase` = ação de negócio
- `Controller` = coordenação da UI
- `Page` = interface
- `Infra` = implementação real

---

# 17. Conclusão

Esse modelo é uma base muito boa para quem quer:

- aprender arquitetura sem exagero
- ter um login reutilizável
- evitar acoplamento desnecessário
- crescer a aplicação com segurança

A principal ideia que você deve guardar é:

> quanto menos o módulo souber sobre o projeto externo, mais reutilizável ele será.
