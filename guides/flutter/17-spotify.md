# Flutter + Spotify Premium – Guia de Referência

**Stack:** `spotify_sdk` (controle de reprodução + token), `mobile_scanner` (QR), `http` (Web API do Spotify), `url_launcher` (fallback para instalação do app). Nos mini-projetos: `dio`, `crypto`, `flutter_web_auth_2`, `flutter_secure_storage` e `app_links`.

## Índice

- [1. Pré-requisitos](#1-pré-requisitos)
- [2. Configuração no Spotify for Developers](#2-configuração-no-spotify-for-developers)
- [3. Configuração nativa (Android e iOS)](#3-configuração-nativa-android-e-ios)
- [4. Serviço de conexão e token](#4-serviço-de-conexão-e-token)
- [5. Leitura de QR e busca na playlist](#5-leitura-de-qr-e-busca-na-playlist)
- [6. Reprodução de áudio](#6-reprodução-de-áudio)
- [7. Orquestração do fluxo completo](#7-orquestração-do-fluxo-completo)
- [8. Tratamento de erros](#8-tratamento-de-erros)
- [9. Projeto: mini player com busca, fila e perfil](#9-projeto-mini-player-com-busca-fila-e-perfil)
- [10. Próximos passos](#10-próximos-passos)
- [11. Checklist](#11-checklist)

---

## 1. Pré-requisitos

- Conta **Spotify Premium** no dispositivo
- **App do Spotify** instalado e logado
- Flutter 3.x
- Android `minSdk 24+` e iOS 13+

Instale as dependências:

```bash
flutter pub add spotify_sdk mobile_scanner http url_launcher
```

---

## 2. Configuração no Spotify for Developers

1. Acesse [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) e crie um **App**.
2. Anote o **Client ID**. O **Client Secret** deve ser usado apenas no backend (nunca no app).
3. Em **Redirect URIs**, adicione o esquema do seu app:

```
gs3flutter://callback
```

4. Habilite os **escopos** necessários:

| Escopo | Finalidade |
|---|---|
| `app-remote-control` | Controlar reprodução via App Remote |
| `user-read-playback-state` | Ler estado atual do player |
| `user-modify-playback-state` | Pausar, retomar, trocar faixa |
| `playlist-read-private` | Acessar playlists privadas |
| `user-read-email` | Opcional |

5. Salve as alterações.

> **Sobre tokens:** o `spotify_sdk` obtém um access token temporário (válido ~1 hora), suficiente para validar o fluxo. Para produção, use Authorization Code com **refresh token** via backend para manter o token renovado sem intervenção do usuário.

### Mini-projeto: login OAuth com PKCE

**Objetivo:** fazer o Authorization Code com PKCE direto no app (sem Client Secret e sem backend) e ver o `access_token`, o `refresh_token` e a validade. PKCE troca o segredo por um par `code_verifier`/`code_challenge` gerado a cada login.

```bash
flutter pub add dio crypto flutter_web_auth_2
```

`lib/main.dart`:

```dart
import 'dart:convert';
import 'dart:math';
import 'package:crypto/crypto.dart';
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_web_auth_2/flutter_web_auth_2.dart';

const clientId = String.fromEnvironment('SPOTIFY_CLIENT_ID');
const redirect = 'gs3flutter://callback';

String _b64(List<int> b) => base64UrlEncode(b).replaceAll('=', '');
String _rand() {
  final r = Random.secure();
  return _b64(List.generate(64, (_) => r.nextInt(256)));
}

Future<Map<String, dynamic>> loginPkce() async {
  final verifier = _rand();
  final state = _rand();
  final challenge = _b64(sha256.convert(utf8.encode(verifier)).bytes);
  final url = Uri.https('accounts.spotify.com', '/authorize', {
    'response_type': 'code',
    'client_id': clientId,
    'redirect_uri': redirect,
    'scope': 'user-read-private user-read-playback-state',
    'code_challenge_method': 'S256',
    'code_challenge': challenge,
    'state': state,
  });
  final result = await FlutterWebAuth2.authenticate(
    url: url.toString(),
    callbackUrlScheme: 'gs3flutter',
  );
  final q = Uri.parse(result).queryParameters;
  if (q['state'] != state) throw Exception('state inválido (possível CSRF)');
  if (q['code'] == null) throw Exception('Negado: ${q['error']}');
  final res = await Dio().post<Map<String, dynamic>>(
    'https://accounts.spotify.com/api/token',
    data: {
      'grant_type': 'authorization_code',
      'code': q['code'],
      'redirect_uri': redirect,
      'client_id': clientId,
      'code_verifier': verifier,
    },
    options: Options(contentType: Headers.formUrlEncodedContentType),
  );
  return res.data!;
}

void main() => runApp(const MaterialApp(home: Home()));

class Home extends StatefulWidget {
  const Home({super.key});
  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  String out = 'Toque em Entrar';
  Future<void> _go() async {
    try {
      final t = await loginPkce();
      setState(() => out = 'expires_in: ${t['expires_in']}s\n'
          'scope: ${t['scope']}\n'
          'refresh: ${t['refresh_token'] != null}\n'
          'access: ${(t['access_token'] as String).substring(0, 12)}...');
    } catch (e) {
      setState(() => out = 'Erro: $e');
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('PKCE')),
        body: Center(child: Text(out)),
        floatingActionButton:
            FloatingActionButton.extended(onPressed: _go, label: const Text('Entrar')),
      );
}
```

**Como rodar:**

1. No Dashboard, adicione `gs3flutter://callback` em **Redirect URIs** (igualdade exata) e salve.
2. Android: o `flutter_web_auth_2` exige, dentro de `<application>`, a activity `com.linusu.flutter_web_auth_2.CallbackActivity` com `<data android:scheme="gs3flutter" />` (intent-filter VIEW/BROWSABLE). No iOS o esquema do `Info.plist` da seção 3 basta.
3. `flutter run --dart-define=SPOTIFY_CLIENT_ID=seu_client_id`

**O que observar:** não existe Client Secret em lugar nenhum; o `verifier` nunca sai do app (só o `challenge` vai na URL); alterar o `state` na volta faz o login falhar; o `refresh_token` só vem porque o fluxo é Authorization Code. Esse login independe de Premium, mas apps em *Development mode* só autorizam usuários cadastrados em **User Management** no Dashboard.

---

## 3. Configuração nativa (Android e iOS)

### Android

`android/app/build.gradle`:

```groovy
android {
    defaultConfig {
        minSdkVersion 24
    }
}
```

`android/app/src/main/AndroidManifest.xml` — registre o deep link do redirect URI:

```xml
<manifest>
    <application>
        <activity
            android:name="com.spotify.sdk.android.authentication.LoginActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="gs3flutter" android:host="callback" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

### iOS

`ios/Runner/Info.plist`:

```xml
<key>LSApplicationQueriesSchemes</key>
<array>
    <string>spotify</string>
    <string>spotify-action</string>
</array>
<key>CFBundleURLTypes</key>
<array>
    <dict>
        <key>CFBundleURLSchemes</key>
        <array>
            <string>gs3flutter</string>
        </array>
    </dict>
</array>
```

### Mini-projeto: capturar o deep link de retorno

**Objetivo:** enxergar exatamente o que o Spotify devolve no redirect (`?code=...&state=...` ou `?error=access_denied`) e validar o intent-filter sem depender de login. Útil quando o retorno "não volta" para o app.

```bash
flutter pub add app_links
```

No `AndroidManifest.xml`, dentro da `MainActivity`, adicione (além do filtro da `LoginActivity` acima):

```xml
<intent-filter>
    <action android:name="android.intent.action.VIEW" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data android:scheme="gs3flutter" android:host="callback" />
</intent-filter>
```

`lib/main.dart`:

```dart
import 'dart:async';
import 'package:app_links/app_links.dart';
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: LinkPage()));

class LinkPage extends StatefulWidget {
  const LinkPage({super.key});
  @override
  State<LinkPage> createState() => _LinkPageState();
}

class _LinkPageState extends State<LinkPage> {
  final _links = AppLinks();
  StreamSubscription<Uri>? _sub;
  final log = <String>[];

  @override
  void initState() {
    super.initState();
    // uriLinkStream cobre o app aberto; o link inicial (app frio) vem de getInitialLink.
    _sub = _links.uriLinkStream.listen(_onUri);
    _links.getInitialLink().then((u) => u == null ? null : _onUri(u));
  }

  void _onUri(Uri u) {
    final q = u.queryParameters;
    setState(() => log.insert(
        0,
        q.containsKey('error')
            ? 'NEGADO: ${q['error']}'
            : 'code=${q['code']?.substring(0, 6)}... state=${q['state']}'));
  }

  @override
  void dispose() {
    _sub?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Deep link')),
        body: ListView(children: [for (final l in log) ListTile(title: Text(l))]),
      );
}
```

**Como rodar:** `flutter run` e, em outro terminal, simule o retorno do Spotify:

```bash
adb shell am start -a android.intent.action.VIEW \
  -d "gs3flutter://callback?code=abcdef123456&state=xyz"
adb shell am start -a android.intent.action.VIEW \
  -d "gs3flutter://callback?error=access_denied&state=xyz"
```

No iOS: `xcrun simctl openurl booted "gs3flutter://callback?code=abcdef123456&state=xyz"`.

**O que observar:** o log recebe as duas variações (sucesso e erro); se nada chegar, esquema/host do manifest não batem com o Redirect URI. Não use este mini-projeto junto do `flutter_web_auth_2` no mesmo esquema: ele já captura o retorno sozinho e os dois disputariam o link.

---

## 4. Serviço de conexão e token

`lib/services/spotify_service.dart`:

```dart
import 'package:spotify_sdk/spotify_sdk.dart';

class SpotifyService {
  final String clientId;
  final String redirectUrl;
  final String scopes;

  SpotifyService({
    required this.clientId,
    required this.redirectUrl,
    this.scopes =
        'app-remote-control,user-read-playback-state,user-modify-playback-state,playlist-read-private',
  });

  /// Conecta ao App Remote do Spotify. Exige que o app do Spotify esteja instalado e logado.
  Future<bool> connect({String? accessToken}) async {
    return SpotifySdk.connectToSpotifyRemote(
      clientId: clientId,
      redirectUrl: redirectUrl,
      scope: scopes,
      accessToken: accessToken,
    );
  }

  /// Obtém token de acesso temporário (~1h) para uso na Web API.
  Future<String> getAccessToken() async {
    return SpotifySdk.getAccessToken(
      clientId: clientId,
      redirectUrl: redirectUrl,
      scope: scopes,
    );
  }

  /// Obtém token e conecta ao App Remote em sequência.
  Future<bool> authorizeAndConnect() async {
    final token = await getAccessToken();
    return connect(accessToken: token);
  }

  Future<bool> disconnect() => SpotifySdk.disconnect();
}
```

Uso:

```dart
final spotify = SpotifyService(
  clientId: 'SEU_CLIENT_ID',
  redirectUrl: 'gs3flutter://callback',
);

final connected = await spotify.connect();
final token = await spotify.getAccessToken();
```

### Mini-projeto: token com validade e refresh automático

**Objetivo:** guardar o token de forma segura e renová-lo sozinho 60 s antes de expirar, usando o `refresh_token` (obtido no mini-projeto de PKCE). Aqui o refresh é um `POST` sem Client Secret, possível porque o login foi PKCE.

```bash
flutter pub add dio flutter_secure_storage
```

`lib/main.dart`:

```dart
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

const clientId = String.fromEnvironment('SPOTIFY_CLIENT_ID');
const _store = FlutterSecureStorage();

class TokenManager {
  Future<void> save(Map<String, dynamic> t) async {
    final exp = DateTime.now().add(Duration(seconds: t['expires_in'] as int));
    await _store.write(key: 'access', value: t['access_token']);
    await _store.write(key: 'exp', value: exp.toIso8601String());
    // a resposta do refresh pode omitir o refresh_token: mantenha o anterior
    if (t['refresh_token'] != null) {
      await _store.write(key: 'refresh', value: t['refresh_token']);
    }
  }

  Future<String> validToken() async {
    final exp = DateTime.tryParse(await _store.read(key: 'exp') ?? '');
    final access = await _store.read(key: 'access');
    if (access != null && exp != null &&
        exp.isAfter(DateTime.now().add(const Duration(seconds: 60)))) {
      return access;
    }
    final res = await Dio().post<Map<String, dynamic>>(
      'https://accounts.spotify.com/api/token',
      data: {
        'grant_type': 'refresh_token',
        'refresh_token': await _store.read(key: 'refresh'),
        'client_id': clientId,
      },
      options: Options(contentType: Headers.formUrlEncodedContentType),
    );
    await save(res.data!);
    return res.data!['access_token'] as String;
  }
}

void main() => runApp(const MaterialApp(home: Page()));

class Page extends StatefulWidget {
  const Page({super.key});
  @override
  State<Page> createState() => _PageState();
}

class _PageState extends State<Page> {
  final tm = TokenManager();
  final field = TextEditingController();
  String out = 'Cole o refresh_token e toque em Semear';

  Future<void> _run(Future<String> Function() f) async {
    try {
      final t = await f();
      setState(() => out = 'token: ${t.substring(0, 12)}...');
    } catch (e) {
      setState(() => out = 'Erro: $e');
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Token manager')),
        body: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(children: [
            TextField(controller: field),
            Row(children: [
              TextButton(
                onPressed: () async {
                  await _store.write(key: 'refresh', value: field.text.trim());
                  await _store.write(key: 'exp', value: '2000-01-01'); // força expirado
                  setState(() => out = 'Semeado (expirado)');
                },
                child: const Text('Semear'),
              ),
              TextButton(onPressed: () => _run(tm.validToken), child: const Text('validToken()')),
            ]),
            Text(out),
          ]),
        ),
      );
}
```

**Como rodar:** `flutter run --dart-define=SPOTIFY_CLIENT_ID=seu_client_id`. Cole o `refresh_token` do login PKCE (imprima-o uma vez no console do mini-projeto anterior; é só para estudo).

**O que observar:** 1ª chamada após "Semear" renova (rede); a 2ª devolve o token do cache sem rede. Um `refresh_token` revogado retorna `400 invalid_grant` e exige novo login, esse é o caso em que o app deve voltar à tela de entrada.

---

## 5. Leitura de QR e busca na playlist

### 5.1 Scanner

`lib/features/qr/qr_scanner_page.dart`:

```dart
import 'package:flutter/material.dart';
import 'package:mobile_scanner/mobile_scanner.dart';

class QrScannerPage extends StatelessWidget {
  final void Function(String code) onCode;
  const QrScannerPage({super.key, required this.onCode});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: MobileScanner(
        onDetect: (capture) {
          final barcodes = capture.barcodes;
          if (barcodes.isNotEmpty) {
            final raw = barcodes.first.rawValue ?? '';
            if (raw.isNotEmpty) {
              Navigator.of(context).pop();
              onCode(raw);
            }
          }
        },
      ),
    );
  }
}
```

### 5.2 Normalização do QR

O QR pode conter formatos diferentes. `lib/features/qr/qr_utils.dart`:

```dart
/// Extrai o track ID de uma URI Spotify ou URL do Spotify.
/// Retorna null se o formato não for reconhecido (fallback para busca por texto).
String? parseTrackIdFrom(String qr) {
  final uriMatch = RegExp(r'spotify:track:([A-Za-z0-9]+)').firstMatch(qr);
  if (uriMatch != null) return uriMatch.group(1);

  final urlMatch = RegExp(
    r'open\.spotify\.com/track/([A-Za-z0-9]+)',
  ).firstMatch(qr);
  if (urlMatch != null) return urlMatch.group(1);

  return null; // texto livre → modo de busca
}
```

Formatos aceitos:
- `spotify:track:<ID>` — URI nativa do Spotify
- `https://open.spotify.com/track/<ID>` — link do Spotify
- Texto livre (nome/artista) → busca via Web API

### 5.3 Web API: playlist e busca

`lib/services/spotify_webapi.dart`:

```dart
import 'dart:convert';
import 'package:http/http.dart' as http;

class SpotifyWebApi {
  final String accessToken;

  SpotifyWebApi(this.accessToken);

  Map<String, String> get _headers => {
    'Authorization': 'Bearer $accessToken',
    'Content-Type': 'application/json',
  };

  /// Retorna todas as faixas de uma playlist, lidando com paginação.
  Future<List<Map<String, dynamic>>> getPlaylistTracks(String playlistId) async {
    final out = <Map<String, dynamic>>[];
    var url = Uri.parse(
      'https://api.spotify.com/v1/playlists/$playlistId/tracks'
      '?limit=100&fields=items(track(uri,id,name,artists(name))),next',
    );

    while (true) {
      final response = await http.get(url, headers: _headers);
      if (response.statusCode != 200) {
        throw Exception('Erro ao buscar playlist: ${response.statusCode}');
      }
      final body = json.decode(response.body) as Map<String, dynamic>;
      final items = (body['items'] as List)
          .map<Map<String, dynamic>>((e) => e['track'])
          .where((t) => t != null)
          .cast<Map<String, dynamic>>()
          .toList();
      out.addAll(items);
      final next = body['next'];
      if (next == null) break;
      url = Uri.parse(next as String);
    }
    return out;
  }

  /// Busca uma faixa pelo nome/artista. Retorna a primeira ocorrência ou null.
  Future<Map<String, dynamic>?> searchTrack(String query) async {
    final url = Uri.parse(
      'https://api.spotify.com/v1/search'
      '?type=track&limit=1&q=${Uri.encodeQueryComponent(query)}',
    );
    final response = await http.get(url, headers: _headers);
    if (response.statusCode != 200) return null;
    final body = json.decode(response.body);
    final items = body['tracks']?['items'] as List? ?? [];
    return items.isEmpty ? null : items.first as Map<String, dynamic>;
  }
}
```

### 5.4 Resolver QR para URI tocável

`lib/features/qr/resolve_qr.dart`:

```dart
import '../../services/spotify_webapi.dart';
import 'qr_utils.dart';

/// Resolve um QR lido para uma Spotify URI válida e presente na playlist.
/// Retorna null se a faixa não for encontrada.
Future<String?> findTrackUriFromQr({
  required String qr,
  required String accessToken,
  required String playlistId,
}) async {
  final api = SpotifyWebApi(accessToken);
  final id = parseTrackIdFrom(qr);

  if (id != null) {
    // QR contém ID direto — valida se está na playlist
    final tracks = await api.getPlaylistTracks(playlistId);
    final hit = tracks.firstWhere((t) => t['id'] == id, orElse: () => {});
    return hit.isNotEmpty ? hit['uri'] as String : null;
  }

  // QR é texto livre — busca por nome/artista e valida na playlist
  final result = await api.searchTrack(qr);
  if (result == null) return null;
  final tracks = await api.getPlaylistTracks(playlistId);
  final found = tracks.any((t) => t['id'] == result['id']);
  return found ? result['uri'] as String : null;
}
```

### Mini-projeto: Web API com Dio, interceptor e rate limit

**Objetivo:** trocar o `http` cru por um `Dio` configurado uma vez: `baseUrl`, header `Authorization` e tratamento de `429 Too Many Requests` respeitando o header `Retry-After`. A tela busca faixas e mostra o resultado.

```bash
flutter pub add dio
```

`lib/main.dart`:

```dart
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';

const token = String.fromEnvironment('SPOTIFY_TOKEN');

final dio = Dio(BaseOptions(baseUrl: 'https://api.spotify.com/v1'))
  ..interceptors.add(InterceptorsWrapper(
    onRequest: (o, h) {
      o.headers['Authorization'] = 'Bearer $token';
      h.next(o);
    },
    onError: (e, h) async {
      if (e.response?.statusCode == 429 && e.requestOptions.extra['retried'] != true) {
        final wait = int.tryParse(e.response!.headers.value('retry-after') ?? '') ?? 1;
        await Future.delayed(Duration(seconds: wait));
        e.requestOptions.extra['retried'] = true;
        try {
          return h.resolve(await dio.fetch(e.requestOptions));
        } on DioException catch (e2) {
          return h.next(e2);
        }
      }
      h.next(e);
    },
  ));

Future<List<String>> search(String q) async {
  final res = await dio.get<Map<String, dynamic>>('/search',
      queryParameters: {'q': q, 'type': 'track', 'limit': 10});
  return [
    for (final t in res.data!['tracks']['items'] as List)
      '${t['name']} - ${(t['artists'] as List).first['name']}'
  ];
}

void main() => runApp(const MaterialApp(home: SearchPage()));

class SearchPage extends StatefulWidget {
  const SearchPage({super.key});
  @override
  State<SearchPage> createState() => _SearchPageState();
}

class _SearchPageState extends State<SearchPage> {
  Future<List<String>>? future;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(
          title: TextField(
            decoration: const InputDecoration(hintText: 'Buscar faixa'),
            onSubmitted: (q) => setState(() => future = search(q)),
          ),
        ),
        body: FutureBuilder<List<String>>(
          future: future,
          builder: (_, s) {
            if (s.connectionState == ConnectionState.waiting) {
              return const Center(child: CircularProgressIndicator());
            }
            if (s.hasError) return Center(child: Text('${s.error}'));
            return ListView(children: [for (final t in s.data ?? []) ListTile(title: Text(t))]);
          },
        ),
      );
}
```

**Como rodar:** gere um token pelo mini-projeto de PKCE (vale ~1 h) e rode `flutter run --dart-define=SPOTIFY_TOKEN=<access_token>`. Esse token só existe para estudo; em app real ele vem do `TokenManager`, nunca de `--dart-define`.

**O que observar:** passe um token inválido e veja `401` no erro; dispare muitas buscas seguidas (ou simule com um loop de 50 chamadas) e veja o `429` ser repetido uma vez após o `Retry-After`. O `Retry-After` vem em **segundos**; ignorá-lo e insistir prolonga o bloqueio. A busca é leitura e funciona sem Premium, mas o Spotify vem restringindo endpoints e `limit` para apps em *Development mode*; se um endpoint responder `403` com token válido, consulte a documentação e o *Quota mode* do app.

---

## 6. Reprodução de áudio

### 6.1 Controller do player

`lib/features/player/player_controller.dart`:

```dart
import 'package:spotify_sdk/spotify_sdk.dart';
import 'package:spotify_sdk/models/player_state.dart';

class PlayerController {
  Future<void> playUri(String spotifyUri) => SpotifySdk.play(spotifyUri: spotifyUri);
  Future<void> pause() => SpotifySdk.pause();
  Future<void> resume() => SpotifySdk.resume();

  Stream<PlayerState> get playerStateStream => SpotifySdk.subscribePlayerState();
}
```

### 6.2 Tela de player

`lib/features/player/player_screen.dart`:

```dart
import 'package:flutter/material.dart';
import 'package:spotify_sdk/models/player_state.dart';
import 'player_controller.dart';

class PlayerScreen extends StatefulWidget {
  final String initialUri;
  const PlayerScreen({super.key, required this.initialUri});

  @override
  State<PlayerScreen> createState() => _PlayerScreenState();
}

class _PlayerScreenState extends State<PlayerScreen> {
  final ctrl = PlayerController();

  @override
  void initState() {
    super.initState();
    ctrl.playUri(widget.initialUri);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: StreamBuilder<PlayerState>(
          stream: ctrl.playerStateStream,
          builder: (context, snap) {
            final playing = snap.data?.isPaused == false;
            return GestureDetector(
              onTap: () => playing ? ctrl.pause() : ctrl.resume(),
              child: Container(
                width: 220,
                height: 220,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  gradient: const LinearGradient(
                    colors: [Color(0xFF7BE495), Color(0xFF5EC5FF)],
                    begin: Alignment.topRight,
                    end: Alignment.bottomLeft,
                  ),
                  boxShadow: const [
                    BoxShadow(blurRadius: 24, color: Colors.black26),
                  ],
                ),
                child: Icon(
                  playing ? Icons.pause : Icons.play_arrow,
                  size: 120,
                  color: Colors.white,
                ),
              ),
            );
          },
        ),
      ),
    );
  }
}
```

### Mini-projeto: controle remoto do player com o SDK

**Objetivo:** conectar ao App Remote, tocar uma URI e refletir o estado (faixa, pausado, posição) em tempo real via `subscribePlayerState()`.

> **Requer Premium:** `play`, `pause`, `resume` e `skipNext` do App Remote só funcionam com conta Premium; em conta gratuita o SDK conecta, mas os comandos falham. O app do Spotify também precisa estar instalado e logado (a SDK não toca áudio sozinha: ela controla o app).

`lib/main.dart`:

```dart
import 'package:flutter/material.dart';
import 'package:spotify_sdk/models/player_state.dart';
import 'package:spotify_sdk/spotify_sdk.dart';

const clientId = String.fromEnvironment('SPOTIFY_CLIENT_ID');
const redirect = 'gs3flutter://callback';

void main() => runApp(const MaterialApp(home: Remote()));

class Remote extends StatefulWidget {
  const Remote({super.key});
  @override
  State<Remote> createState() => _RemoteState();
}

class _RemoteState extends State<Remote> {
  bool connected = false;
  String? error;

  Future<void> _connect() async {
    try {
      final ok = await SpotifySdk.connectToSpotifyRemote(
        clientId: clientId,
        redirectUrl: redirect,
        scope: 'app-remote-control,user-read-playback-state',
      );
      setState(() {
        connected = ok;
        error = null;
      });
    } catch (e) {
      setState(() => error = '$e');
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('App Remote')),
        body: !connected
            ? Center(
                child: Column(mainAxisSize: MainAxisSize.min, children: [
                  ElevatedButton(onPressed: _connect, child: const Text('Conectar')),
                  if (error != null) Text(error!),
                ]),
              )
            : StreamBuilder<PlayerState>(
                stream: SpotifySdk.subscribePlayerState(),
                builder: (_, s) {
                  final st = s.data;
                  return Column(children: [
                    ListTile(
                      title: Text(st?.track?.name ?? '(nada tocando)'),
                      subtitle: Text(st?.track?.artist.name ?? ''),
                      trailing: Text('${(st?.playbackPosition ?? 0) ~/ 1000}s'),
                    ),
                    Wrap(children: [
                      TextButton(
                        onPressed: () => SpotifySdk.play(spotifyUri: 'spotify:track:4cOdK2wGLETKBW3PvgPWqT'),
                        child: const Text('Tocar'),
                      ),
                      TextButton(onPressed: SpotifySdk.pause, child: const Text('Pausar')),
                      TextButton(onPressed: SpotifySdk.resume, child: const Text('Retomar')),
                      TextButton(onPressed: SpotifySdk.skipNext, child: const Text('Próxima')),
                    ]),
                  ]);
                },
              ),
      );
}
```

**Como rodar:** com o Redirect URI cadastrado e o app do Spotify logado no aparelho, `flutter run --dart-define=SPOTIFY_CLIENT_ID=seu_client_id` (dispositivo físico, o emulador raramente tem o app do Spotify). Na 1ª conexão o Spotify pede autorização.

**O que observar:** ao pausar pelo próprio app do Spotify, o `StreamBuilder` atualiza sozinho (a fonte de verdade é o player, não o seu `setState`). Em conta gratuita o `connect` passa e o `play` retorna erro: trate-o como na seção 8.

---

## 7. Orquestração do fluxo completo

`lib/main_flow.dart`:

```dart
import 'package:flutter/material.dart';
import 'features/qr/qr_scanner_page.dart';
import 'features/qr/resolve_qr.dart';
import 'features/player/player_screen.dart';
import 'services/spotify_service.dart';

class MainFlow extends StatefulWidget {
  const MainFlow({super.key});

  @override
  State<MainFlow> createState() => _MainFlowState();
}

class _MainFlowState extends State<MainFlow> {
  late final SpotifyService spotify;

  @override
  void initState() {
    super.initState();
    spotify = SpotifyService(
      clientId: 'SEU_CLIENT_ID',
      redirectUrl: 'gs3flutter://callback',
    );
  }

  Future<void> _start() async {
    // 1) Conectar ao App Remote
    final connected = await spotify.connect();
    if (!connected) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Não foi possível conectar ao Spotify.')),
        );
      }
      return;
    }

    final token = await spotify.getAccessToken();

    // 2) Ler QR
    final qr = await Navigator.push<String?>(
      context,
      MaterialPageRoute(
        builder: (_) => QrScannerPage(
          onCode: (c) => Navigator.pop(context, c),
        ),
      ),
    );
    if (qr == null || qr.isEmpty) return;

    // 3) Resolver QR para URI da faixa
    const playlistId = 'SUA_PLAYLIST_ID';
    final trackUri = await findTrackUriFromQr(
      qr: qr,
      accessToken: token,
      playlistId: playlistId,
    );

    if (trackUri == null) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Música não encontrada na playlist.')),
        );
      }
      return;
    }

    // 4) Reproduzir
    if (context.mounted) {
      Navigator.push(
        context,
        MaterialPageRoute(builder: (_) => PlayerScreen(initialUri: trackUri)),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Spotify Premium + QR')),
      body: Center(
        child: ElevatedButton(
          onPressed: _start,
          child: const Text('Conectar e iniciar'),
        ),
      ),
    );
  }
}
```

---

## 8. Tratamento de erros

| Situação | Causa | Solução |
|---|---|---|
| `connectToSpotifyRemote` falha | App do Spotify não instalado ou não logado | Abrir a loja com `url_launcher` |
| `play()` retorna erro de autorização | Usuário sem Spotify Premium | Exibir mensagem clara sobre o requisito Premium |
| Token expirado | Access token tem validade de ~1 hora | Chamar `getAccessToken()` novamente antes de operações longas |
| QR retorna `null` | Faixa não encontrada na playlist | Exibir feedback ao usuário e retornar ao scanner |

### Abrir a loja quando o Spotify não está instalado

```dart
import 'package:url_launcher/url_launcher.dart';

Future<void> openSpotifyStore() async {
  final androidUrl = Uri.parse('market://details?id=com.spotify.music');
  final webUrl = Uri.parse(
    'https://play.google.com/store/apps/details?id=com.spotify.music',
  );

  if (await canLaunchUrl(androidUrl)) {
    await launchUrl(androidUrl);
  } else {
    await launchUrl(webUrl, mode: LaunchMode.externalApplication);
  }
}
```

### Mini-projeto: central de erros do Spotify

**Objetivo:** converter falhas técnicas (`DioException`, `PlatformException`) em mensagens úteis para o usuário em um único lugar, e provocar cada uma para ver o resultado.

`lib/main.dart`:

```dart
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

String friendly(Object e) {
  if (e is DioException) {
    return switch (e.response?.statusCode) {
      401 => 'Sessão expirada. Entre novamente.',
      403 => 'Sem permissão: falta escopo, usuário não cadastrado ou exige Premium.',
      404 => 'Item ou dispositivo ativo não encontrado.',
      429 => 'Muitas requisições. Tente em ${e.response!.headers.value('retry-after') ?? '?'}s.',
      _ => e.type == DioExceptionType.connectionError
          ? 'Sem conexão com a internet.'
          : 'Falha na API (${e.response?.statusCode}).',
    };
  }
  if (e is PlatformException) {
    return 'Não foi possível falar com o app do Spotify (${e.code}). '
        'Ele está instalado e logado? Premium é exigido para controlar a reprodução.';
  }
  return 'Erro inesperado: $e';
}

void main() => runApp(const MaterialApp(home: Demo()));

class Demo extends StatefulWidget {
  const Demo({super.key});
  @override
  State<Demo> createState() => _DemoState();
}

class _DemoState extends State<Demo> {
  String msg = 'Escolha um cenário';

  Future<void> _try(Future<void> Function() f) async {
    try {
      await f();
    } catch (e) {
      setState(() => msg = friendly(e));
    }
  }

  Future<void> _get(String path) => Dio(BaseOptions(
        baseUrl: 'https://api.spotify.com/v1',
        headers: {'Authorization': 'Bearer token-invalido'},
      )).get(path);

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Erros')),
        body: Column(children: [
          TextButton(onPressed: () => _try(() => _get('/me')), child: const Text('401: token inválido')),
          TextButton(
              onPressed: () => _try(() => throw PlatformException(code: 'CouldNotFindSpotifyApp')),
              child: const Text('Spotify ausente')),
          TextButton(
              onPressed: () => _try(() => Dio().get('http://127.0.0.1:1')),
              child: const Text('Sem conexão')),
          Padding(padding: const EdgeInsets.all(16), child: Text(msg)),
        ]),
      );
}
```

**Como rodar:** `flutter run` (não precisa de credenciais: o token falso é proposital, a API responde `401`).

**O que observar:** a UI nunca mostra `DioException [bad response]...`; cada ramo vira uma ação clara para o usuário. Distinga `403` (permissão/Premium, refazer login não resolve) de `401` (token, refazer login resolve).

---

## 9. Projeto: mini player com busca, fila e perfil

Junta os conceitos anteriores em um app pequeno: login PKCE, tokens renovados automaticamente, busca, fila e perfil, tudo pela Web API com Dio (sem `spotify_sdk`, então controla qualquer dispositivo Spotify ativo do usuário).

> **Premium:** perfil e busca funcionam em conta gratuita. Tocar e enfileirar (`/me/player/play` e `/me/player/queue`) exigem Premium e um **dispositivo ativo** (abra o app do Spotify e toque algo antes); sem isso a API responde `403` ou `404 NO_ACTIVE_DEVICE`.

```
lib/
├── main.dart
├── auth/auth_service.dart
├── data/spotify_api.dart
└── ui/home_page.dart
```

```bash
flutter pub add dio crypto flutter_web_auth_2 flutter_secure_storage
```

`lib/auth/auth_service.dart`:

```dart
import 'dart:convert';
import 'dart:math';
import 'package:crypto/crypto.dart';
import 'package:dio/dio.dart';
import 'package:flutter_web_auth_2/flutter_web_auth_2.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

const clientId = String.fromEnvironment('SPOTIFY_CLIENT_ID');
const redirect = 'gs3flutter://callback';
const scopes = 'user-read-private user-read-playback-state user-modify-playback-state';

class AuthService {
  final _store = const FlutterSecureStorage();
  final _dio = Dio(BaseOptions(
    baseUrl: 'https://accounts.spotify.com',
    contentType: Headers.formUrlEncodedContentType,
  ));

  String _b64(List<int> b) => base64UrlEncode(b).replaceAll('=', '');
  String _rand() {
    final r = Random.secure();
    return _b64(List.generate(64, (_) => r.nextInt(256)));
  }

  Future<bool> get hasSession async => await _store.read(key: 'refresh') != null;

  Future<void> login() async {
    final verifier = _rand(), state = _rand();
    final url = Uri.https('accounts.spotify.com', '/authorize', {
      'response_type': 'code',
      'client_id': clientId,
      'redirect_uri': redirect,
      'scope': scopes,
      'state': state,
      'code_challenge_method': 'S256',
      'code_challenge': _b64(sha256.convert(utf8.encode(verifier)).bytes),
    });
    final back = await FlutterWebAuth2.authenticate(
        url: url.toString(), callbackUrlScheme: 'gs3flutter');
    final q = Uri.parse(back).queryParameters;
    if (q['state'] != state || q['code'] == null) throw Exception('Login negado');
    await _save(await _post({
      'grant_type': 'authorization_code',
      'code': q['code'],
      'redirect_uri': redirect,
      'code_verifier': verifier,
    }));
  }

  /// Renova o token. Chame quando a API responder 401.
  Future<String> refresh() async {
    final t = await _post({
      'grant_type': 'refresh_token',
      'refresh_token': await _store.read(key: 'refresh'),
    });
    await _save(t);
    return t['access_token'];
  }

  Future<String?> get accessToken => _store.read(key: 'access');
  Future<void> logout() => _store.deleteAll();

  Future<Map<String, dynamic>> _post(Map<String, dynamic> body) async =>
      (await _dio.post<Map<String, dynamic>>('/api/token',
              data: {...body, 'client_id': clientId}))
          .data!;

  Future<void> _save(Map<String, dynamic> t) async {
    await _store.write(key: 'access', value: t['access_token']);
    if (t['refresh_token'] != null) {
      await _store.write(key: 'refresh', value: t['refresh_token']);
    }
  }
}
```

`lib/data/spotify_api.dart`:

```dart
import 'package:dio/dio.dart';
import '../auth/auth_service.dart';

class Track {
  final String uri, name, artist;
  Track(Map<String, dynamic> j)
      : uri = j['uri'],
        name = j['name'],
        artist = (j['artists'] as List).first['name'];
}

class SpotifyApi {
  final AuthService auth;
  late final Dio _dio = Dio(BaseOptions(baseUrl: 'https://api.spotify.com/v1'))
    ..interceptors.add(QueuedInterceptorsWrapper(
      onRequest: (o, h) async {
        o.headers['Authorization'] = 'Bearer ${await auth.accessToken}';
        h.next(o);
      },
      onError: (e, h) async {
        final r = e.requestOptions;
        if (e.response?.statusCode == 401 && r.extra['retried'] != true) {
          try {
            r.headers['Authorization'] = 'Bearer ${await auth.refresh()}';
            r.extra['retried'] = true;
            return h.resolve(await _dio.fetch(r));
          } on DioException catch (e2) {
            return h.next(e2);
          }
        }
        if (e.response?.statusCode == 429 && r.extra['retried'] != true) {
          final s = int.tryParse(e.response!.headers.value('retry-after') ?? '') ?? 1;
          await Future.delayed(Duration(seconds: s));
          r.extra['retried'] = true;
          return h.resolve(await _dio.fetch(r));
        }
        h.next(e);
      },
    ));

  SpotifyApi(this.auth);

  Future<String> displayName() async =>
      ((await _dio.get('/me')).data['display_name'] ?? 'usuário').toString();

  Future<List<Track>> search(String q) async {
    final r = await _dio.get('/search',
        queryParameters: {'q': q, 'type': 'track', 'limit': 10});
    return [for (final t in r.data['tracks']['items']) Track(t)];
  }

  // Premium + dispositivo ativo
  Future<void> play(Track t) =>
      _dio.put('/me/player/play', data: {'uris': [t.uri]});

  Future<void> enqueue(Track t) =>
      _dio.post('/me/player/queue', queryParameters: {'uri': t.uri});
}
```

`lib/ui/home_page.dart`:

```dart
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import '../data/spotify_api.dart';

class HomePage extends StatefulWidget {
  final SpotifyApi api;
  final VoidCallback onLogout;
  const HomePage({super.key, required this.api, required this.onLogout});
  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  String name = '...';
  List<Track> tracks = [];

  @override
  void initState() {
    super.initState();
    widget.api.displayName().then((n) => setState(() => name = n));
  }

  void _say(String m) =>
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(m)));

  Future<void> _act(Future<void> Function() f, String ok) async {
    try {
      await f();
      _say(ok);
    } on DioException catch (e) {
      _say(e.response?.statusCode == 403 || e.response?.statusCode == 404
          ? 'Exige Premium e um dispositivo Spotify ativo.'
          : 'Falha (${e.response?.statusCode}).');
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(
          title: TextField(
            decoration: InputDecoration(hintText: 'Olá, $name. Buscar...'),
            onSubmitted: (q) async {
              final r = await widget.api.search(q);
              setState(() => tracks = r);
            },
          ),
          actions: [IconButton(icon: const Icon(Icons.logout), onPressed: widget.onLogout)],
        ),
        body: ListView(children: [
          for (final t in tracks)
            ListTile(
              title: Text(t.name),
              subtitle: Text(t.artist),
              onTap: () => _act(() => widget.api.play(t), 'Tocando'),
              trailing: IconButton(
                icon: const Icon(Icons.queue_music),
                onPressed: () => _act(() => widget.api.enqueue(t), 'Na fila'),
              ),
            ),
        ]),
      );
}
```

`lib/main.dart`:

```dart
import 'package:flutter/material.dart';
import 'auth/auth_service.dart';
import 'data/spotify_api.dart';
import 'ui/home_page.dart';

void main() => runApp(const App());

class App extends StatefulWidget {
  const App({super.key});
  @override
  State<App> createState() => _AppState();
}

class _AppState extends State<App> {
  final auth = AuthService();
  late final api = SpotifyApi(auth);
  bool? logged;

  @override
  void initState() {
    super.initState();
    auth.hasSession.then((v) => setState(() => logged = v));
  }

  @override
  Widget build(BuildContext context) => MaterialApp(
        home: switch (logged) {
          null => const Scaffold(body: Center(child: CircularProgressIndicator())),
          true => HomePage(
              api: api,
              onLogout: () async {
                await auth.logout();
                setState(() => logged = false);
              }),
          false => Scaffold(
              body: Center(
                child: ElevatedButton(
                  onPressed: () async {
                    await auth.login();
                    setState(() => logged = true);
                  },
                  child: const Text('Entrar com Spotify'),
                ),
              ),
            ),
        },
      );
}
```

**Como rodar:** Redirect URI `gs3flutter://callback` cadastrado e, em *Development mode*, seu usuário adicionado em **User Management**; configure a `CallbackActivity` do `flutter_web_auth_2` no Android (mini-projeto da seção 2); depois `flutter run --dart-define=SPOTIFY_CLIENT_ID=seu_client_id`.

**O que observar:** fechar e reabrir o app pula o login (sessão no armazenamento seguro); após ~1 h o primeiro `401` dispara `refresh()` e a requisição original é refeita sem o usuário perceber; a `QueuedInterceptor` serializa chamadas simultâneas para não renovar o token várias vezes; em conta gratuita, busca e perfil funcionam e tocar/enfileirar exibem o aviso de Premium.

---

## 10. Próximos passos

- **Backend com Authorization Code + refresh token:** substitui o token temporário por um fluxo permanente, sem expiração de ~1h.
- **Loop de scanner:** após a reprodução, retornar automaticamente ao scanner para o próximo QR.
- **Dispositivo de reprodução:** o App Remote do `spotify_sdk` reproduz no dispositivo onde o app Flutter está aberto. Para controlar outros dispositivos (caixas de som, PCs), use a Web API com `/me/player/play`.

---

## 11. Checklist

- [ ] App criado no Dashboard com redirect URI `gs3flutter://callback`
- [ ] `clientId` e `redirectUrl` configurados no código
- [ ] `AndroidManifest.xml` com o deep link do esquema
- [ ] `Info.plist` com `LSApplicationQueriesSchemes` e `CFBundleURLTypes`
- [ ] `SpotifyService.connect()` retorna `true`
- [ ] Scanner lendo e normalizando QR corretamente
- [ ] `getPlaylistTracks` retornando faixas da playlist correta
- [ ] `SpotifySdk.play()` reproduzindo a faixa
- [ ] UI de play/pause reagindo ao `subscribePlayerState()`
- [ ] Erros tratados com feedback ao usuário
