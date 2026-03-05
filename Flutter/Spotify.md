# Flutter + Spotify Premium – Guia de Referência

**Stack:** `spotify_sdk` (controle de reprodução + token), `mobile_scanner` (QR), `http` (Web API do Spotify), `url_launcher` (fallback para instalação do app).

## Índice

- [1. Pré-requisitos](#1-pré-requisitos)
- [2. Configuração no Spotify for Developers](#2-configuração-no-spotify-for-developers)
- [3. Configuração nativa (Android e iOS)](#3-configuração-nativa-android-e-ios)
- [4. Serviço de conexão e token](#4-serviço-de-conexão-e-token)
- [5. Leitura de QR e busca na playlist](#5-leitura-de-qr-e-busca-na-playlist)
- [6. Reprodução de áudio](#6-reprodução-de-áudio)
- [7. Orquestração do fluxo completo](#7-orquestração-do-fluxo-completo)
- [8. Tratamento de erros](#8-tratamento-de-erros)
- [9. Próximos passos](#9-próximos-passos)
- [10. Checklist](#10-checklist)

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

---

## 9. Próximos passos

- **Backend com Authorization Code + refresh token:** substitui o token temporário por um fluxo permanente, sem expiração de ~1h.
- **Loop de scanner:** após a reprodução, retornar automaticamente ao scanner para o próximo QR.
- **Dispositivo de reprodução:** o App Remote do `spotify_sdk` reproduz no dispositivo onde o app Flutter está aberto. Para controlar outros dispositivos (caixas de som, PCs), use a Web API com `/me/player/play`.

---

## 10. Checklist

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
