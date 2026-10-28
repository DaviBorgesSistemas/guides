# Segurança em Apps Mobile – Guia de Referência

## Índice

- [1. Autenticação e Autorização](#1-autenticação-e-autorização)
  - [Mini-projeto: Armazenamento seguro de token](#mini-projeto-armazenamento-seguro-de-token)
- [2. Segurança do Código-Fonte](#2-segurança-do-código-fonte)
  - [Mini-projeto: Ofuscação e verificação](#mini-projeto-ofuscação-e-verificação)
- [3. Criptografia de Dados](#3-criptografia-de-dados)
  - [Mini-projeto: Criptografia local com AES-GCM](#mini-projeto-criptografia-local-com-aes-gcm)
- [4. Comunicação com Servidores](#4-comunicação-com-servidores)
  - [Mini-projeto: Certificate pinning com Dio](#mini-projeto-certificate-pinning-com-dio)
- [5. Validação de Entrada](#5-validação-de-entrada)
  - [Mini-projeto: Validação de entrada e proteção contra injeção](#mini-projeto-validação-de-entrada-e-proteção-contra-injeção)
- [6. Segurança na API Backend](#6-segurança-na-api-backend)
- [7. Proteção contra Engenharia Reversa](#7-proteção-contra-engenharia-reversa)
  - [Mini-projeto: Detecção de root e jailbreak](#mini-projeto-detecção-de-root-e-jailbreak)
- [8. Conformidade: LGPD e GDPR](#8-conformidade-lgpd-e-gdpr)
- [9. Testes e Monitoramento](#9-testes-e-monitoramento)
- [10. Projeto: App com login seguro: token no secure storage, pinning, biometria e ofuscação](#10-projeto-app-com-login-seguro-token-no-secure-storage-pinning-biometria-e-ofuscação)

---

## 1. Autenticação e Autorização

**Autenticação** verifica quem é o usuário. **Autorização** define o que ele pode fazer após autenticado.

### 1.1 Login e tokens de acesso

- Senhas nunca devem ser armazenadas em texto plano — use **bcrypt** com salt no servidor.
- Após autenticação, o servidor emite um **token de acesso** (JWT) que acompanha cada requisição.
- Tokens JWT devem ser assinados com HS256 ou RS256 e ter **expiração curta** (ex.: 15 minutos).
- O payload do JWT deve conter apenas o necessário: `sub` (ID do usuário), `exp`, `iat`, roles/scopes.

### 1.2 Refresh token

- Token de vida longa usado para obter novos tokens de acesso sem exigir novo login.
- Deve ser armazenado em **Android Keystore** ou **iOS Keychain** (nunca em SharedPreferences ou UserDefaults).
- Deve ser revogável no servidor (endpoint de logout).

### 1.3 OAuth 2.0 e OpenID Connect

- Permitem login via provedores externos (Google, Apple, Facebook).
- Implemente corretamente: valide redirecionamentos, use `state` e `nonce` para prevenir CSRF e ataques de replay.

### 1.4 Autenticação Multifator (MFA)

- SMS/e-mail com código temporário, apps autenticadores (TOTP), ou biometria nativa.
- Reduz drasticamente o risco de comprometimento por credenciais vazadas.

### 1.5 Biometria

- Face ID / Touch ID não substituem autenticação no backend — são usados para desbloquear o app ou acessar o token armazenado localmente.
- Armazene o token no Keychain/Keystore e exija verificação biométrica para recuperá-lo.

### 1.6 Armazenamento seguro de sessão

| Local | Seguro? |
|---|---|
| SharedPreferences (Android) | Não |
| UserDefaults (iOS) | Não |
| SQLite sem criptografia | Não |
| Android Keystore | Sim |
| iOS Keychain | Sim |
| `flutter_secure_storage` | Sim (usa Keystore/Keychain internamente) |

### 1.7 Controle de acesso no backend

- O backend **sempre** verifica o token, independentemente do que o cliente afirma.
- Use roles e scopes para controlar acesso por rota.
- Retorne `401 Unauthorized` para token inválido ou ausente, e `403 Forbidden` para token válido sem permissão.

### 1.8 Proteção contra ataques de autenticação

| Ataque | Proteção |
|---|---|
| Brute-force no login | Rate limiting + bloqueio após N tentativas |
| Phishing | HTTPS obrigatório + SSL Pinning |
| Roubo de token | Expiração curta + armazenamento seguro |
| Sessões paralelas suspeitas | Detecção de múltiplos dispositivos + invalidação |

### Mini-projeto: Armazenamento seguro de token

**Objetivo:** guardar access/refresh token no Keystore/Keychain e provar que não ficam legíveis no disco.

`pubspec.yaml`: `flutter_secure_storage` (use a versão mais recente do pub.dev).

Arquivo: `lib/auth/token_store.dart`

```dart
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class TokenStore {
  TokenStore([FlutterSecureStorage? storage])
      : _s = storage ??
            const FlutterSecureStorage(
              iOptions: IOSOptions(
                accessibility: KeychainAccessibility.first_unlock_this_device,
              ),
            );

  final FlutterSecureStorage _s;
  static const _access = 'access_token';
  static const _refresh = 'refresh_token';

  Future<void> save({required String access, required String refresh}) async {
    await _s.write(key: _access, value: access);
    await _s.write(key: _refresh, value: refresh);
  }

  Future<String?> get access => _s.read(key: _access);
  Future<String?> get refresh => _s.read(key: _refresh);
  Future<void> clear() => _s.deleteAll();
}
```

Arquivo: `lib/main.dart` (tela de teste)

```dart
import 'package:flutter/material.dart';
import 'auth/token_store.dart';

void main() => runApp(const MaterialApp(home: Demo()));

class Demo extends StatefulWidget {
  const Demo({super.key});
  @override
  State<Demo> createState() => _DemoState();
}

class _DemoState extends State<Demo> {
  final store = TokenStore();
  String out = '-';

  Future<void> _read() async {
    final t = await store.access;
    setState(() => out = t == null ? 'vazio' : '${t.substring(0, 4)}...');
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Center(
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Text('Token: $out'),
            FilledButton(
              onPressed: () => store.save(access: 'eyJ-token-de-teste', refresh: 'r-123'),
              child: const Text('Salvar'),
            ),
            FilledButton(onPressed: _read, child: const Text('Ler')),
            TextButton(onPressed: () async { await store.clear(); _read(); }, child: const Text('Limpar')),
          ]),
        ),
      );
}
```

**Como rodar/verificar:** `flutter run`, toque em *Salvar* e depois *Ler*; reinicie o app e leia de novo (persiste). Para comparar, em um build debug: `adb shell run-as <applicationId> cat shared_prefs/FlutterSecureStorage.xml`.

**O que observar:** o XML contém apenas blobs cifrados, sem `eyJ-token-de-teste`. Desative o auto backup (`android:allowBackup="false"` no `AndroidManifest.xml`) para o arquivo cifrado não ir para o backup do Google. No iOS, `first_unlock_this_device` impede migração do item para outro aparelho. Nunca logue o token (aqui só os 4 primeiros caracteres).

---

## 2. Segurança do Código-Fonte

Apps mobile são distribuídos como binários (APK/IPA) que podem ser descompilados. Proteger o código dificulta extração de chaves, lógica de negócio e vulnerabilidades.

### 2.1 Ofuscação de código

Torna o código descompilado difícil de entender sem alterar o funcionamento.

| Plataforma | Ferramenta |
|---|---|
| Android (Java/Kotlin) | ProGuard, R8 (embutido no Gradle) |
| Flutter | `flutter build apk --obfuscate --split-debug-info=/<caminho>` |
| iOS (Swift) | SwiftShield (limitado nativamente) |

Configuração mínima no `build.gradle` (Android):

```groovy
buildTypes {
    release {
        minifyEnabled true
        proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
    }
}
```

### 2.2 Remoção de informações sensíveis

- **Nunca** hardcode chaves de API, tokens, URLs de produção ou credenciais no código-fonte.
- Use variáveis de ambiente injetadas no build (`--dart-define`) ou serviços intermediários no backend.
- Inspecione o repositório regularmente com ferramentas como `git-secrets` ou `truffleHog`.

### 2.3 Controle de permissões

- Solicite apenas as permissões necessárias para o funcionamento do app.
- Explique o motivo antes de solicitar.
- Implemente fallback para quando a permissão for negada.
- Android: permissões perigosas (`ACCESS_FINE_LOCATION`, `READ_CONTACTS`) devem ser solicitadas em tempo de execução.
- iOS: justificativas obrigatórias no `Info.plist` para câmera, localização, microfone etc.

### 2.4 Logs em produção

- Remova ou desabilite `print()`, `debugPrint()`, `console.log()` e `NSLog()` em builds de produção.
- Nunca inclua tokens, senhas ou dados pessoais em logs.
- Configure o nível de log por ambiente (ex.: `kDebugMode` no Flutter).

### 2.5 Checklist de segurança do código

| Item | Descrição |
|---|---|
| Ofuscação ativa | Build de release com minificação e ofuscação |
| Sem credenciais no código | Sem chaves, tokens ou URLs sensíveis hardcoded |
| Permissões mínimas | Apenas as necessárias, com justificativas |
| Logs limpos | Nenhuma informação crítica em produção |

### Mini-projeto: Ofuscação e verificação

**Objetivo:** comprovar com um script que o nome de uma classe sensível aparece no binário sem ofuscação e some com `--obfuscate`.

Arquivo: `lib/main.dart`

```dart
import 'package:flutter/material.dart';

class SegredoDeNegocioService {
  int desconto(int valor) => valor - 7; // lógica "sensível"
}

void main() {
  final v = SegredoDeNegocioService().desconto(100);
  runApp(MaterialApp(home: Scaffold(body: Center(child: Text('Valor: $v')))));
}
```

Arquivo: `scripts/verify_obfuscation.sh`

```bash
#!/usr/bin/env bash
set -euo pipefail

MARK="SegredoDeNegocioService"
APK=build/app/outputs/flutter-apk/app-release.apk

count_marker() {   # $1 = flags extras do build
  flutter build apk --release --split-debug-info=build/symbols $1 >/dev/null
  rm -rf build/_so && mkdir -p build/_so
  unzip -oq "$APK" 'lib/arm64-v8a/libapp.so' -d build/_so
  grep -ac "$MARK" build/_so/lib/arm64-v8a/libapp.so || true
}

PLAIN=$(count_marker "")
OBF=$(count_marker "--obfuscate")
echo "sem ofuscação: $PLAIN ocorrência(s) | com ofuscação: $OBF"

[ "$PLAIN" -gt 0 ] || { echo "sanity falhou: marcador deveria existir sem ofuscar"; exit 1; }
[ "$OBF" -eq 0 ]   || { echo "FALHA: nome da classe vazou no binário ofuscado"; exit 1; }
echo "OK: ofuscação efetiva. Guarde build/symbols (necessário para symbolize)."
```

**Como rodar/verificar:** `bash scripts/verify_obfuscation.sh` na raiz do projeto. Para decodificar um stack trace de produção: `flutter symbolize -i crash.txt -d build/symbols`.

**O que observar:** o script falha se o marcador continuar no binário e também se aparecer ausente no build sem ofuscação (para garantir que o teste é válido). Cada build ofuscado gera `symbols` diferentes: arquive-os por versão (no CI, como artifact). Ofuscação não protege strings literais: não coloque segredos no código.

---

## 3. Criptografia de Dados

### 3.1 Dados em repouso

Dados armazenados no dispositivo devem ser criptografados, pois dispositivos podem ser perdidos, roubados ou rooteados.

| Dado | Onde armazenar |
|---|---|
| Token de sessão | Keychain / Keystore via `flutter_secure_storage` |
| Dados pessoais (nome, CPF) | Banco criptografado (SQLCipher, Hive com chave) |
| Preferências simples | SharedPreferences (sem dados sensíveis) |
| Logs | Sem dados sensíveis; descartados após uso |

**Bibliotecas Flutter:**
- `flutter_secure_storage` — armazenamento seguro baseado em Keystore/Keychain
- `encrypt` / `cryptography` — criptografia AES-256 para dados locais
- Hive com `HiveCipher` — banco local criptografado

```dart
final storage = FlutterSecureStorage();
await storage.write(key: 'access_token', value: token);
final token = await storage.read(key: 'access_token');
```

### 3.2 Dados em trânsito

- **Use HTTPS com TLS 1.2 ou superior** em todas as comunicações.
- Nunca use HTTP, nem em ambientes de desenvolvimento internos.
- Verifique se as bibliotecas de rede (Dio, http) estão configuradas para rejeitar certificados inválidos.

### 3.3 SSL Pinning

Fixa o certificado do servidor no app. Mesmo que o dispositivo tenha uma CA comprometida, o app rejeita a conexão.

- **Flutter**: `http_certificate_pinning`, configuração manual via `HttpClient`
- **Android**: `network_security_config.xml`
- **iOS**: `URLSessionDelegate`

### 3.4 Tipos de criptografia

| Tipo | Algoritmo | Uso típico |
|---|---|---|
| Simétrica | AES-256 | Criptografia de dados locais |
| Assimétrica | RSA, ECC | Troca de chaves, autenticação |
| Hash | SHA-256, bcrypt | Senhas, verificação de integridade |

> Nunca use MD5 ou SHA-1 para fins criptográficos — são considerados quebrados.

### 3.5 Gestão de chaves

- Gere e armazene chaves no **Keystore (Android)** ou **Keychain (iOS)**.
- Nunca escreva a chave no código-fonte ou em arquivos desprotegidos.
- Proteja o acesso à chave com biometria quando possível.
- Rotacione chaves periodicamente, especialmente após suspeita de vazamento.

### Mini-projeto: Criptografia local com AES-GCM

**Objetivo:** cifrar dados pessoais antes de gravá-los (SQLite, arquivo, Hive) usando AES-256-GCM, com a chave guardada no secure storage.

Dependências: `cryptography`, `flutter_secure_storage`.

Arquivo: `lib/security/local_cipher.dart`

```dart
import 'dart:convert';
import 'package:cryptography/cryptography.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class LocalCipher {
  LocalCipher(this._storage);
  final FlutterSecureStorage _storage;
  final _algo = AesGcm.with256bits();
  static const _keyName = 'aes_key';

  Future<SecretKey> _key() async {
    final b64 = await _storage.read(key: _keyName);
    if (b64 != null) return SecretKey(base64Decode(b64));
    final key = await _algo.newSecretKey();
    await _storage.write(key: _keyName, value: base64Encode(await key.extractBytes()));
    return key;
  }

  /// Retorna base64(nonce | ciphertext | mac). O nonce é novo a cada chamada.
  Future<String> encrypt(String plain) async {
    final box = await _algo.encrypt(utf8.encode(plain), secretKey: await _key());
    return base64Encode(box.concatenation());
  }

  Future<String> decrypt(String payload) async {
    final box = SecretBox.fromConcatenation(
      base64Decode(payload),
      nonceLength: _algo.nonceLength,
      macLength: _algo.macAlgorithm.macLength,
    );
    return utf8.decode(await _algo.decrypt(box, secretKey: await _key()));
  }
}
```

Arquivo: `test/local_cipher_test.dart`

```dart
import 'dart:convert';
import 'package:cryptography/cryptography.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:meu_app/security/local_cipher.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  FlutterSecureStorage.setMockInitialValues({});
  final cipher = LocalCipher(const FlutterSecureStorage());

  test('ida e volta', () async {
    expect(await cipher.decrypt(await cipher.encrypt('123.456.789-09')), '123.456.789-09');
  });

  test('nonce aleatório: mesmo texto gera payloads diferentes', () async {
    expect(await cipher.encrypt('x'), isNot(await cipher.encrypt('x')));
  });

  test('adulteração é detectada pelo MAC', () async {
    final bytes = base64Decode(await cipher.encrypt('segredo'));
    bytes[bytes.length - 1] ^= 1; // altera 1 bit da tag
    expect(() => cipher.decrypt(base64Encode(bytes)),
        throwsA(isA<SecretBoxAuthenticationError>()));
  });
}
```

**Como rodar/verificar:** `flutter test test/local_cipher_test.dart` (troque `meu_app` pelo nome do pacote).

**O que observar:** GCM é autenticado: qualquer bit alterado faz `decrypt` falhar em vez de devolver lixo. Nunca reutilize o mesmo nonce com a mesma chave (a lib gera um aleatório de 12 bytes). Perder a chave (reinstalar o app, limpar o Keystore) torna os dados irrecuperáveis: planeje o fallback (ressincronizar do servidor).

---

## 4. Comunicação com Servidores

### 4.1 HTTPS obrigatório

- Toda comunicação deve usar **HTTPS com TLS 1.2+**.
- HTTPS garante confidencialidade, autenticidade do servidor e integridade dos dados.
- Nunca aceite certificados inválidos ou autoassinados em produção.

### 4.2 SSL Pinning

Ver seção 3.3.

### 4.3 Prevenção de replay attacks

Para operações sensíveis, inclua na requisição:
- **Timestamp** da requisição
- **Nonce** (ID único por requisição)
- **Assinatura HMAC** do payload

O servidor valida a assinatura e rejeita requisições com timestamp fora de uma janela de tempo.

### 4.4 Gestão de sessão

- Tokens de acesso com vida curta (15–60 minutos).
- Refresh tokens com vida longa armazenados com segurança.
- Logout deve revogar o refresh token no servidor.

### 4.5 Headers de segurança (resposta do servidor)

| Header | Proteção |
|---|---|
| `Strict-Transport-Security` | Força uso de HTTPS |
| `Content-Security-Policy` | Define fontes confiáveis de conteúdo |
| `X-Content-Type-Options: nosniff` | Impede execução de scripts com tipo incorreto |
| `X-Frame-Options: DENY` | Impede clickjacking |

Remova headers que revelam detalhes do servidor: `X-Powered-By`, `Server`.

### 4.6 Resumo de proteções de comunicação

| Risco | Proteção |
|---|---|
| Interceptação de dados | HTTPS + TLS |
| Man-in-the-Middle | SSL Pinning |
| Requisições forjadas | Autenticação + assinatura de payload |
| Replay attack | Nonce + timestamp |
| Tokens roubados | Expiração curta + revogação + armazenamento seguro |

### Mini-projeto: Certificate pinning com Dio

**Objetivo:** aceitar apenas conexões cujo certificado do servidor tenha um SHA-256 conhecido, mesmo que a CA seja confiável para o sistema.

Dependências: `dio`, `crypto`.

Passo 1 - obter o hash do certificado do servidor:

```bash
openssl s_client -connect api.exemplo.com:443 -servername api.exemplo.com </dev/null 2>/dev/null \
  | openssl x509 -outform DER | openssl dgst -sha256
```

Arquivo: `lib/net/pinned_dio.dart`

```dart
import 'dart:io';
import 'package:crypto/crypto.dart';
import 'package:dio/dio.dart';
import 'package:dio/io.dart';

/// [pins]: SHA-256 (hex minúsculo) do certificado DER. Inclua um pin de backup.
Dio pinnedDio(String baseUrl, Set<String> pins) {
  final dio = Dio(BaseOptions(
    baseUrl: baseUrl,
    connectTimeout: const Duration(seconds: 10),
    receiveTimeout: const Duration(seconds: 20),
  ));

  dio.httpClientAdapter = IOHttpClientAdapter(
    createHttpClient: () => HttpClient(context: SecurityContext(withTrustedRoots: true)),
    validateCertificate: (cert, host, port) {
      if (cert == null) return false;
      return pins.contains(sha256.convert(cert.der).toString());
    },
  );
  return dio;
}
```

Arquivo: `lib/main.dart`

```dart
import 'package:dio/dio.dart';
import 'net/pinned_dio.dart';

const pin = String.fromEnvironment('PIN');

Future<void> main() async {
  final dio = pinnedDio('https://api.exemplo.com', {pin});
  try {
    final r = await dio.get('/health');
    print('OK ${r.statusCode}');
  } on DioException catch (e) {
    print('BLOQUEADO: ${e.type} ${e.error}');
  }
}
```

**Como rodar/verificar:** `dart run --define=PIN=<hash> lib/main.dart` (ou `flutter run --dart-define=PIN=<hash>` num app Flutter). Repita com um pin errado e, depois, com um proxy de inspeção (mitmproxy/Charles) com a CA instalada no aparelho.

**O que observar:** com o pin correto sai `OK 200`; com pin errado ou com proxy MITM sai `BLOQUEADO`, mesmo com a CA do proxy confiada no sistema. Certificados *leaf* são renovados (a cada ~90 dias com Let's Encrypt): fixe também o certificado da CA intermediária, ou o hash da chave pública (SPKI), e tenha um pin de backup e um plano de atualização do app, senão uma renovação derruba todos os usuários. Pinning não protege contra dispositivo comprometido (Frida pode desativá-lo).

---

## 5. Validação de Entrada

### 5.1 Princípio fundamental

**Nunca confie em dados do cliente.** Um atacante pode ignorar a interface e enviar requisições diretamente para a API usando ferramentas como Postman, Burp Suite ou cURL. A validação no app melhora a UX, mas **não substitui a validação no backend**.

### 5.2 Validação no app (Flutter)

- Verificar formato de e-mail, CPF, número de telefone com regex.
- Validar campos obrigatórios antes de enviar ao servidor.
- Exibir mensagens de erro claras e específicas.

### 5.3 Validação no backend

Valide **tipo**, **formato**, **tamanho** e **conteúdo permitido** (whitelist de campos esperados).

Bibliotecas recomendadas:

| Linguagem | Biblioteca |
|---|---|
| Node.js | Joi, Zod, express-validator |
| Python | pydantic, marshmallow |
| PHP | Laravel Validator, Respect\Validation |

```js
// Node.js com Joi
const schema = Joi.object({
  name: Joi.string().min(3).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
});

const { error } = schema.validate(req.body);
if (error) return res.status(400).json({ message: 'Dados inválidos.' });
```

### 5.4 Prevenção de injeções

| Ataque | Prevenção |
|---|---|
| SQL Injection | Prepared statements, ORMs (Prisma, Sequelize) |
| XSS em WebViews | Escape de HTML, sanitização de conteúdo |
| Command Injection | Nunca executar comandos com dados do usuário |
| JSON/XML Injection | Validar estrutura, rejeitar campos extras |

### 5.5 Feedback seguro para o usuário

- Evite mensagens que revelem detalhes de implementação.
  - ❌ `"O campo X falhou na consulta ao banco de dados"`
  - ✅ `"Dados inválidos. Verifique o campo X."`
- Use os status HTTP corretos: `400 Bad Request` para entrada inválida, `422 Unprocessable Entity` para erros de validação semântica.

### Mini-projeto: Validação de entrada e proteção contra injeção

**Objetivo:** validar campos no app (UX) e consultar SQLite apenas com parâmetros, provando que um payload de SQL injection vira dado inofensivo.

Arquivo: `lib/security/validators.dart`

```dart
final _email = RegExp(r'^[\w.+-]+@[\w-]+(\.[\w-]+)+$');

String? validateEmail(String? v) {
  final t = v?.trim() ?? '';
  if (t.isEmpty) return 'Informe o e-mail.';
  if (t.length > 254 || !_email.hasMatch(t)) return 'E-mail inválido.';
  return null;
}

String? validatePassword(String? v) =>
    (v == null || v.length < 8) ? 'Mínimo de 8 caracteres.' : null;

bool isValidCpf(String input) {
  final d = input.replaceAll(RegExp(r'\D'), '');
  if (d.length != 11 || RegExp(r'^(\d)\1{10}$').hasMatch(d)) return false;
  int dv(int len) {
    var sum = 0;
    for (var i = 0; i < len; i++) {
      sum += int.parse(d[i]) * (len + 1 - i);
    }
    final r = (sum * 10) % 11;
    return r == 10 ? 0 : r;
  }
  return dv(9) == int.parse(d[9]) && dv(10) == int.parse(d[10]);
}

/// Escapa curingas do LIKE para que o usuário não controle o padrão.
String escapeLike(String s) =>
    s.replaceAll(r'\', r'\\').replaceAll('%', r'\%').replaceAll('_', r'\_');
```

Arquivo: `lib/data/notes_dao.dart` (dependência `sqflite`)

```dart
import 'package:sqflite/sqflite.dart';
import '../security/validators.dart';

class NotesDao {
  NotesDao(this.db);
  final Database db;

  // VULNERÁVEL - nunca faça:
  // db.rawQuery("SELECT * FROM notes WHERE title LIKE '%$term%'");

  Future<List<Map<String, Object?>>> search(String term) => db.query(
        'notes',
        where: r"title LIKE ? ESCAPE '\'",
        whereArgs: ['%${escapeLike(term)}%'],
      );
}
```

Arquivo: `test/security_test.dart` (dependência de dev `sqflite_common_ffi`)

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:meu_app/data/notes_dao.dart';
import 'package:meu_app/security/validators.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';

void main() {
  sqfliteFfiInit();

  test('validadores', () {
    expect(isValidCpf('529.982.247-25'), isTrue);
    expect(isValidCpf('111.111.111-11'), isFalse);
    expect(validateEmail('a@b.com'), isNull);
    expect(validateEmail('a@@b'), isNotNull);
  });

  test('payload de injeção é tratado como texto', () async {
    final db = await databaseFactoryFfi.openDatabase(inMemoryDatabasePath);
    await db.execute('CREATE TABLE notes(id INTEGER PRIMARY KEY, title TEXT)');
    await db.insert('notes', {'title': 'compras'});

    final r = await NotesDao(db).search("'; DROP TABLE notes;--");

    expect(r, isEmpty);                                   // nada casou
    expect(await db.query('notes'), hasLength(1));        // tabela intacta
  });
}
```

**Como rodar/verificar:** `flutter test test/security_test.dart`. Para ver o contraste, troque temporariamente `search` pela versão com interpolação (comentada) e rode `term = "x' OR '1'='1"`: ela passa a retornar todas as linhas.

**O que observar:** o SQLite recebe o payload como valor de parâmetro, nunca como SQL. A validação no app é conveniência: o backend precisa repetir tudo (seção 5.3). Mensagens de erro genéricas, sem detalhes do banco (seção 5.5).

---

## 6. Segurança na API Backend

### 6.1 Autenticação de acesso

- JWT com `exp`, `iat`, `sub` e roles/scopes.
- Verifique a assinatura do token em cada requisição.
- Refresh tokens devem ser revogáveis e armazenados com segurança no servidor.

### 6.2 Autorização

- Use middleware para verificar roles e scopes antes de executar a lógica da rota.
- O backend nunca deve confiar em dados enviados pelo cliente para determinar permissões.

### 6.3 Rate Limiting

Protege contra brute-force, DoS e abuso de API.

```js
// Node.js com express-rate-limit
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100,                  // máximo 100 requisições por IP
});
app.use('/api/', limiter);
```

### 6.4 CORS

Configure para aceitar requisições apenas de origens confiáveis:

```
Access-Control-Allow-Origin: https://meuapp.com
```

### 6.5 CSRF

Apps mobile que usam tokens Bearer (JWT no header `Authorization`) não são vulneráveis a CSRF. Se usar cookies para autenticação, inclua tokens CSRF em cada requisição sensível.

### 6.6 Hardening

- Mantenha dependências atualizadas (`npm audit`, `snyk`, OWASP Dependency Check).
- Remova endpoints não utilizados e bloqueie acesso a rotas de debug e admin em produção.
- Segregue responsabilidades: servidor de API separado do servidor de arquivos estáticos.

### 6.7 Resumo de proteções no backend

| Item | Proteção |
|---|---|
| Autenticação | JWT com escopos e expiração curta |
| Autorização | Verificação de roles por rota via middleware |
| Requisições em massa | Rate limiting por IP e por usuário |
| Injeções | Prepared statements + ORMs + validação rigorosa |
| Headers | CSP, HSTS, X-Frame-Options, no-sniff |
| CORS | Origens confiáveis explicitamente configuradas |
| Dependências | Auditoria periódica + atualizações frequentes |

---

## 7. Proteção contra Engenharia Reversa

### 7.1 O risco

Apps distribuídos como binários podem ser descompilados. Um atacante pode:
- Extrair chaves de API, tokens e credenciais embutidas
- Descobrir endpoints e lógica de negócio
- Modificar o app para desbloquear funcionalidades pagas ou inserir malware

### 7.2 Ferramentas de engenharia reversa comuns

| Ferramenta | Uso |
|---|---|
| JADX / APKTool | Descompilar APKs para código Java/Kotlin |
| Ghidra / IDA Pro | Análise binária (Android nativo, iOS) |
| Frida / Objection | Manipulação do app em tempo de execução |
| Cycript / Hopper | Inspeção e modificação de apps iOS |

### 7.3 Estratégias de proteção

**Ofuscação:** ver seção 2.1.

**Detecção de root/jailbreak:**

| Plataforma | Como detectar | Biblioteca |
|---|---|---|
| Android | Verificar `/system/bin/su`, Magisk, Xposed | `RootBeer`, `flutter_root_jailbreak` |
| iOS | Verificar `/Applications/Cydia.app`, `/bin/bash` | `DTTJailbreakDetection`, `flutter_jailbreak_detection` |

**Detecção de debugger:**

```dart
// Flutter — detectar modo debug
bool isDebugMode = false;
assert(() {
  isDebugMode = true;
  return true;
}());

if (isDebugMode) {
  // encerrar app ou bloquear funcionalidade em produção
}
```

**Verificação de integridade:**
- Validar a assinatura digital do APK/IPA em runtime.
- Android: `PackageManager.getPackageInfo().signingInfo`
- iOS: verificar assinatura do bundle via `MachO`

**Detecção de ambiente virtual (emulador):**
- Verificar propriedades do dispositivo (`ro.product.model`, interfaces de rede).
- Usar **Firebase App Check** ou **SafetyNet** (Android) / **DeviceCheck** (iOS).

**Anti-Frida:**
- Detectar processos com nome `frida-server`.
- Verificar integridade de bibliotecas nativas em runtime.

### 7.4 Ferramentas externas de proteção

| Ferramenta | Plataforma | Uso |
|---|---|---|
| DexGuard | Android | Ofuscação + anti-debug (comercial) |
| Appdome | Android/iOS | Proteção no-code pós-build |
| Firebase App Check | Android/iOS | Verifica se o app é legítimo |
| ProGuard/R8 | Android | Ofuscação gratuita (nativo) |

> Nenhuma proteção é 100% infalível. O objetivo é aumentar o custo e esforço de um ataque. Combine múltiplas técnicas.

### Mini-projeto: Detecção de root e jailbreak

**Objetivo:** detectar dispositivo comprometido e bloquear a área sensível do app, tratando o resultado como sinal de risco.

Dependência: `flutter_jailbreak_detection` (alternativa mais completa: `freerasp`).

Arquivo: `lib/security/device_integrity.dart`

```dart
import 'package:flutter/foundation.dart';
import 'package:flutter_jailbreak_detection/flutter_jailbreak_detection.dart';

class DeviceIntegrity {
  /// true = root/jailbreak detectado. Em debug sempre false (emuladores).
  Future<bool> isCompromised() async {
    if (kDebugMode) return false;
    try {
      return await FlutterJailbreakDetection.jailbroken;
    } catch (_) {
      return false; // fail-open: erro de plugin não deve travar todos os usuários
    }
  }
}
```

Arquivo: `lib/main.dart`

```dart
import 'package:flutter/material.dart';
import 'security/device_integrity.dart';

void main() => runApp(const MaterialApp(home: Gate()));

class Gate extends StatelessWidget {
  const Gate({super.key});

  @override
  Widget build(BuildContext context) => FutureBuilder<bool>(
        future: DeviceIntegrity().isCompromised(),
        builder: (context, snap) {
          if (!snap.hasData) return const Scaffold(body: Center(child: CircularProgressIndicator()));
          return Scaffold(
            body: Center(
              child: Text(snap.data!
                  ? 'Dispositivo modificado detectado.\nFunções sensíveis desativadas.'
                  : 'Dispositivo íntegro. Conteúdo liberado.'),
            ),
          );
        },
      );
}
```

**Como rodar/verificar:** `flutter run --release` num aparelho comum (deve liberar) e em um emulador Android com imagem *Google APIs* (não *Google Play*) com `adb root`, ou aparelho com Magisk (deve bloquear). Em debug o gate sempre libera.

**O que observar:** o `DenyList` do Magisk ou o Frida contornam a detecção: use o resultado como um sinal e reforce no servidor (Play Integrity API / App Attest). Decida a política por risco: bloquear só operações sensíveis (pagamento) costuma ser melhor que bloquear o app inteiro. `fail-open` vs `fail-closed` é uma decisão de produto.

---

## 8. Conformidade: LGPD e GDPR

### 8.1 Conceitos fundamentais

| Conceito | Definição |
|---|---|
| **Dado pessoal** | Informação que identifica uma pessoa (nome, CPF, e-mail, localização) |
| **Dado sensível** | Saúde, biometria, religião, orientação sexual, ideologia |
| **Titular dos dados** | O usuário — dono dos dados |
| **Controlador** | Quem decide sobre o tratamento (empresa dona do app) |
| **Operador** | Quem processa os dados em nome do controlador (ex.: serviço de analytics) |

### 8.2 Princípios da LGPD/GDPR

1. **Finalidade:** deixar claro para quê os dados serão usados.
2. **Necessidade:** coletar apenas o mínimo necessário.
3. **Transparência:** informar com clareza o uso de dados.
4. **Segurança:** proteger dados contra acessos não autorizados.
5. **Consentimento:** necessário para quase todo tratamento, com exceções previstas em lei.

### 8.3 Direitos do usuário (titular dos dados)

| Direito | Como implementar no app |
|---|---|
| Acessar seus dados | Visualizar ou exportar dados do perfil |
| Corrigir dados | Editar informações no perfil |
| Revogar consentimento | Botão para desabilitar coleta ou excluir conta |
| Apagar dados | "Excluir minha conta" com remoção completa |
| Portabilidade | Exportar dados em JSON ou CSV |

### 8.4 Práticas obrigatórias

- **Tela de consentimento** com permissões granulares antes de coletar dados.
- **Política de privacidade** visível e acessível, explicando coleta, uso e compartilhamento.
- **Consentimento explícito** antes de inicializar SDKs de terceiros (Firebase Analytics, Facebook SDK etc.).
- **Logs de consentimento** armazenados como evidência.

### 8.5 Penalidades

| Lei | Penalidade máxima |
|---|---|
| LGPD | 2% do faturamento anual, até R$ 50 milhões por infração |
| GDPR | 20 milhões de euros ou 4% da receita global anual |

### 8.6 Checklist de conformidade

- [ ] Política de privacidade visível no app
- [ ] Tela de consentimento antes de coletar dados
- [ ] Permissões granulares (por tipo de dado)
- [ ] Canal para revogação e exclusão de conta
- [ ] Exportação de dados pessoais disponível
- [ ] Dados em repouso criptografados
- [ ] SDKs de terceiros com opt-out disponível
- [ ] Documentação de tratamento de dados mantida

---

## 9. Testes e Monitoramento

### 9.1 Tipos de testes de segurança

| Tipo | Descrição |
|---|---|
| **SAST** (Static Analysis Security Testing) | Análise do código-fonte sem executá-lo |
| **DAST** (Dynamic Analysis Security Testing) | Testes com o app em execução, simulando ataques |
| **PenTest** | Exploração manual e criativa de vulnerabilidades |
| **Fuzzing** | Envio de dados aleatórios para detectar falhas inesperadas |

### 9.2 Ferramentas recomendadas

**App mobile:**
- **MobSF (Mobile Security Framework):** SAST e DAST em APKs e IPAs.
- **QARK:** detecta vulnerabilidades em apps Android.
- **OWASP MASVS/MSTG:** padrões de referência para testes de segurança mobile.

**Backend/API:**
- **OWASP ZAP:** testes automatizados contra APIs e apps web.
- **Burp Suite:** interceptação e manipulação manual de tráfego.
- **Postman/Newman:** automação de testes com dados malformados.

### 9.3 Segurança no pipeline de CI/CD

- Execute `npm audit`, `snyk` ou OWASP Dependency Check em cada build.
- Integre análise estática (MobSF, SonarQube) no pipeline.
- Crie testes de segurança regressivos para vulnerabilidades conhecidas.

### 9.4 Monitoramento de anomalias

O que monitorar em produção:
- Tentativas de login excessivas ou falhas repetidas
- Respostas `401`/`403` em endpoints críticos
- Picos incomuns de tráfego (possível DDoS)
- Requisições com padrão de bot ou IPs suspeitos
- Detecção de SSL Pinning bypassado

**Ferramentas:**
- **Firebase Crashlytics:** crashes e erros em tempo real
- **Sentry:** exceções com contexto de stack trace
- **Datadog / ELK Stack:** centralização e análise de logs
- **Prometheus + Grafana:** métricas e alertas de saúde do backend

### 9.5 Logs de auditoria

O que registrar:
- Ações administrativas (login, alteração de permissões)
- Mudanças críticas (senha, e-mail, exclusão de conta)
- Tentativas de acesso negado
- Transações sensíveis (pagamentos, exportação de dados)

O que **não** registrar:
- Senhas, tokens ou dados pessoais identificáveis
- Detalhes internos de erros expostos ao usuário

### 9.6 Periodicidade de revisão

| Frequência | Atividade |
|---|---|
| Contínuo (CI/CD) | Scan automático de dependências e SAST |
| Mensal | Scan com MobSF e OWASP ZAP |
| Trimestral | PenTest interno ou externo |
| Anual | Revisão de políticas de segurança e LGPD/GDPR |

### 9.7 Checklist de testes e monitoramento

- [ ] Análise estática do código integrada ao CI/CD
- [ ] Testes dinâmicos e fuzzing periódicos
- [ ] Logs de auditoria sem dados sensíveis
- [ ] Alertas em tempo real para tentativas de autenticação suspeitas
- [ ] PenTest realizado ao menos trimestralmente
- [ ] Política de resposta a incidentes documentada

---

## 10. Projeto: App com login seguro: token no secure storage, pinning, biometria e ofuscação

**Objetivo:** montar um app que faz login numa API, guarda tokens no Keystore/Keychain, usa HTTPS com pinning, renova o token em 401, reexige biometria ao reabrir e é publicado ofuscado. Reutiliza os arquivos dos mini-projetos (não repetidos aqui): `lib/auth/token_store.dart` (seção 1), `lib/net/pinned_dio.dart` (seção 4), `lib/security/validators.dart` (seção 5) e `lib/security/device_integrity.dart` (seção 7).

Estrutura:

```
lib/
├── main.dart
├── auth/{token_store, biometric_gate, auth_repository}.dart   # token_store: seção 1
├── net/{pinned_dio, api_client}.dart                           # pinned_dio: seção 4
├── security/{validators, device_integrity}.dart                # seções 5 e 7
└── ui/pages.dart
scripts/build_release.sh
```

Dependências: `dio`, `crypto`, `flutter_secure_storage`, `local_auth`, `flutter_jailbreak_detection`.

### 10.1 Cliente HTTP com pinning e refresh

Arquivo: `lib/net/api_client.dart`

```dart
import 'package:dio/dio.dart';
import '../auth/token_store.dart';
import 'pinned_dio.dart';

const _baseUrl = String.fromEnvironment('API_URL', defaultValue: 'https://api.exemplo.com');
const _pinsRaw = String.fromEnvironment('API_PINS'); // "hash1,hash2"

class ApiClient {
  ApiClient(this.tokens) {
    dio.interceptors.add(_AuthInterceptor(this));
  }

  final TokenStore tokens;
  static final _pins = _pinsRaw.split(',').where((e) => e.isNotEmpty).toSet();
  final Dio dio = pinnedDio(_baseUrl, _pins);
  final Dio _plain = pinnedDio(_baseUrl, _pins); // sem interceptor, para o refresh

  Future<bool> _refresh() async {
    final rt = await tokens.refresh;
    if (rt == null) return false;
    try {
      final r = await _plain.post('/auth/refresh', data: {'refresh_token': rt});
      await tokens.save(access: r.data['access_token'], refresh: r.data['refresh_token']);
      return true;
    } on DioException {
      await tokens.clear(); // refresh inválido/revogado: sessão encerrada
      return false;
    }
  }
}

class _AuthInterceptor extends Interceptor {
  _AuthInterceptor(this._c);
  final ApiClient _c;
  Future<bool>? _refreshing; // uma renovação por vez (single-flight)

  @override
  Future<void> onRequest(RequestOptions o, RequestInterceptorHandler h) async {
    final t = await _c.tokens.access;
    if (t != null) o.headers['Authorization'] = 'Bearer $t';
    h.next(o);
  }

  @override
  Future<void> onError(DioException e, ErrorInterceptorHandler h) async {
    if (e.response?.statusCode != 401 || e.requestOptions.extra['retried'] == true) {
      return h.next(e);
    }
    final ok = await (_refreshing ??= _c._refresh().whenComplete(() => _refreshing = null));
    if (!ok) return h.next(e);
    try {
      h.resolve(await _c.dio.fetch(e.requestOptions..extra['retried'] = true));
    } on DioException catch (x) {
      h.next(x);
    }
  }
}
```

### 10.2 Repositório e biometria

Arquivo: `lib/auth/auth_repository.dart`

```dart
import '../net/api_client.dart';
import 'token_store.dart';

class AuthRepository {
  AuthRepository(this._api, this._tokens);
  final ApiClient _api;
  final TokenStore _tokens;

  Future<void> login(String email, String password) async {
    final r = await _api.dio.post('/auth/login', data: {'email': email, 'password': password});
    await _tokens.save(access: r.data['access_token'], refresh: r.data['refresh_token']);
  }

  Future<bool> get hasSession async => await _tokens.refresh != null;

  Future<Map<String, dynamic>> me() async => (await _api.dio.get('/me')).data;

  Future<void> logout() async {
    try {
      await _api.dio.post('/auth/logout', data: {'refresh_token': await _tokens.refresh});
    } catch (_) {} // mesmo offline, limpamos o local
    await _tokens.clear();
  }
}
```

Arquivo: `lib/auth/biometric_gate.dart` (`local_auth` 3.x; na 2.x use `options: AuthenticationOptions(...)`)

```dart
import 'package:local_auth/local_auth.dart';

class BiometricGate {
  final _auth = LocalAuthentication();

  /// false = sem suporte, cancelado ou falhou: o app volta ao login com senha.
  Future<bool> unlock() async {
    try {
      if (!await _auth.isDeviceSupported()) return false;
      return await _auth.authenticate(localizedReason: 'Confirme sua identidade para abrir o app');
    } catch (_) {
      return false;
    }
  }
}
```

Pré-requisitos nativos: Android `MainActivity` deve estender `FlutterFragmentActivity` e o manifesto precisa de `USE_BIOMETRIC`; iOS exige `NSFaceIDUsageDescription` no `Info.plist`.

### 10.3 Telas e inicialização

Arquivo: `lib/ui/pages.dart`

```dart
import 'package:flutter/material.dart';
import '../auth/auth_repository.dart';
import '../security/validators.dart';

class LoginPage extends StatefulWidget {
  const LoginPage({super.key, required this.repo, required this.onLogged});
  final AuthRepository repo;
  final VoidCallback onLogged;
  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final _form = GlobalKey<FormState>();
  final _email = TextEditingController();
  final _pass = TextEditingController();
  String? _error;

  Future<void> _submit() async {
    if (!_form.currentState!.validate()) return;
    try {
      await widget.repo.login(_email.text.trim(), _pass.text);
      widget.onLogged();
    } catch (_) {
      setState(() => _error = 'Credenciais inválidas.'); // mensagem genérica
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Form(
          key: _form,
          child: ListView(padding: const EdgeInsets.all(24), children: [
            TextFormField(controller: _email, validator: validateEmail,
                keyboardType: TextInputType.emailAddress, autofillHints: const [AutofillHints.email]),
            TextFormField(controller: _pass, validator: validatePassword, obscureText: true,
                autofillHints: const [AutofillHints.password]),
            if (_error != null) Text(_error!, style: const TextStyle(color: Colors.red)),
            FilledButton(onPressed: _submit, child: const Text('Entrar')),
          ]),
        ),
      );
}

class HomePage extends StatelessWidget {
  const HomePage({super.key, required this.repo, required this.onLogout});
  final AuthRepository repo;
  final VoidCallback onLogout;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Perfil'), actions: [
          IconButton(icon: const Icon(Icons.logout),
              onPressed: () async { await repo.logout(); onLogout(); }),
        ]),
        body: FutureBuilder(
          future: repo.me(),
          builder: (_, s) => Center(child: Text(s.hasData ? '${s.data!['name']}' : 'Carregando...')),
        ),
      );
}
```

Arquivo: `lib/main.dart`

```dart
import 'package:flutter/material.dart';
import 'auth/auth_repository.dart';
import 'auth/biometric_gate.dart';
import 'auth/token_store.dart';
import 'net/api_client.dart';
import 'security/device_integrity.dart';
import 'ui/pages.dart';

final _tokens = TokenStore();
final _repo = AuthRepository(ApiClient(_tokens), _tokens);

void main() => runApp(const MaterialApp(home: Boot()));

class Boot extends StatefulWidget {
  const Boot({super.key});
  @override
  State<Boot> createState() => _BootState();
}

class _BootState extends State<Boot> {
  late Future<Widget> _screen = _decide();

  void _reload() => setState(() => _screen = _decide());

  Future<Widget> _decide() async {
    if (await DeviceIntegrity().isCompromised()) {
      return const Scaffold(body: Center(child: Text('Dispositivo não suportado.')));
    }
    if (await _repo.hasSession && await BiometricGate().unlock()) {
      return HomePage(repo: _repo, onLogout: _reload);
    }
    return LoginPage(repo: _repo, onLogged: _reload);
  }

  @override
  Widget build(BuildContext context) => FutureBuilder<Widget>(
        future: _screen,
        builder: (_, s) => s.data ?? const Scaffold(body: Center(child: CircularProgressIndicator())),
      );
}
```

### 10.4 Build de release ofuscado

Arquivo: `scripts/build_release.sh`

```bash
#!/usr/bin/env bash
set -euo pipefail

: "${API_PINS:?defina API_PINS=hash1,hash2}"
VERSION=$(grep '^version:' pubspec.yaml | awk '{print $2}')
SYMBOLS="symbols/$VERSION"

flutter build appbundle --release \
  --obfuscate --split-debug-info="$SYMBOLS" \
  --dart-define=API_URL=https://api.exemplo.com \
  --dart-define=API_PINS="$API_PINS"

echo "AAB pronto. Arquive $SYMBOLS (não commite no repositório público)."
```

### 10.5 Como rodar e verificar

1. Suba uma API de teste (ou um mock HTTPS) com `POST /auth/login`, `/auth/refresh`, `/auth/logout` e `GET /me`; obtenha o hash do certificado (seção 4) e rode: `flutter run --dart-define=API_PINS=<hash>`.
2. Faça login, feche e reabra o app: a biometria é pedida antes do perfil. Cancele: volta ao login.
3. Faça o servidor responder `401` ao `access_token` (expire-o): a chamada a `/me` deve funcionar após um único `POST /auth/refresh`, mesmo com várias requisições simultâneas.
4. Rode com um pin errado ou atrás de um proxy MITM: o login falha com a mensagem genérica.
5. `API_PINS=<hash> bash scripts/build_release.sh` e rode `bash scripts/verify_obfuscation.sh` (seção 2) para comprovar a ofuscação.

**O que observar:**

- Os tokens só existem no Keystore/Keychain; nenhuma tela ou log os exibe.
- O refresh é *single-flight*: o `_refreshing` evita corrida entre requisições que recebem 401 ao mesmo tempo, e `extra['retried']` impede loop infinito.
- Refresh inválido limpa a sessão e leva ao login.
- Biometria só destrava o acesso local; a autorização continua no servidor.
- `symbols/<versão>` é necessário para `flutter symbolize` dos crashes de produção.
