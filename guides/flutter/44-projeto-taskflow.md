# Projeto TaskFlow – Guia de Referência

## Índice

- [1. O que é o TaskFlow](#1-o-que-é-o-taskflow)
- [2. Como ler este livro com o projeto](#2-como-ler-este-livro-com-o-projeto)
- [3. As 15 etapas](#3-as-15-etapas)
- [4. Preparando o ambiente](#4-preparando-o-ambiente)
- [5. Estrutura final de pastas](#5-estrutura-final-de-pastas)
- [6. Pacotes e versões](#6-pacotes-e-versões)
- [7. O que foi verificado](#7-o-que-foi-verificado)

---

## 1. O que é o TaskFlow

O **TaskFlow** é um app de tarefas que atravessa o livro inteiro. Ele começa como um modelo de dados em Dart puro e termina com lista reativa, navegação, API, banco local, sincronização offline, tempo real, código nativo, sensor BLE e tags NFC. Cada capítulo da parte técnica acrescenta uma feature ao mesmo projeto, na seção final chamada **"Projeto TaskFlow – Etapa N"**.

A ideia é a das apostilas passo a passo: você aprende o conceito no capítulo e, em seguida, aplica no app. No fim, o código completo está nos **Apêndices A e B**.

## 2. Como ler este livro com o projeto

1. Crie o projeto na etapa 1 (capítulo de Dart) e mantenha-o em um repositório Git seu.
2. Leia o capítulo; ao chegar na seção "Projeto TaskFlow – Etapa N", siga os passos e rode os testes.
3. Faça um commit por etapa. Assim você pode voltar atrás se algo quebrar.
4. Se travar, compare seu arquivo com o Apêndice A (código de `lib/`) ou B (testes e configuração).

As etapas seguem a ordem das tabelas abaixo, que **não** é a ordem numérica dos capítulos: Platform Channels (capítulo 29) vem depois de tempo real (capítulo 30) no projeto, porque o app só precisa dele quando chega nos Ajustes. As etapas 14 e 15 (temas) voltam aos capítulos 3 e 4 e fecham o projeto.

## 3. As 15 etapas

| Etapa | Tema | Capítulo | O que o app ganha |
|---|---|---|---|
| 01 | Dart essencial | 21 | Modelo `Task`, `Priority`, `Result`, record de estatísticas e testes |
| 02 | Widgets e layout | 22 | Lista, item e formulário com validação, em memória |
| 03 | Estado | 23 | Riverpod: notifier de tarefas e filtros |
| 04 | Navegação | 24 | go_router, rotas, shell com abas e redirect |
| 05 | API com Dio | 25 | DTO, `TaskApi`, interceptors e repositório (com backend fake) |
| 06 | Persistência | 26 | Drift: tabela, DAO e leitura reativa |
| 07 | Offline-first | 27 | Outbox, sincronização e conflito last-write-wins |
| 08 | Performance | 28 | `select`, `itemExtent`, chaves e `RepaintBoundary` |
| 09 | Tempo real | 30 | WebSocket com reconexão e backoff |
| 10 | Código nativo | 29 | MethodChannel e EventChannel (Kotlin e Swift) |
| 11 | BLE | 32 e 33 | Scan, permissões, pacote binário de sensor e dashboard |
| 12 | NFC | 34 | Tarefa gravada em tag e deep link |
| 13 | BLE + NFC | 35 | Pareamento: encostar a tag e conectar ao sensor |
| 14 | Tema | 3 | Material 3 claro e escuro e `ThemeExtension` `AppColors` |
| 15 | Multi-tema | 4 | Escolha de modo e de cor em Ajustes, salva em `shared_preferences` |

Os capítulos que não aparecem na tabela (flavors, animação, monorepo, Firebase, testes, CI/CD, segurança, publicação, Web/Desktop, IA, backend, bancos, sensores, engine e outros) são guias de referência independentes. Você pode aplicá-los ao TaskFlow, mas o livro não depende disso.

## 4. Preparando o ambiente

Requisitos usados na construção do projeto:

| Item | Versão |
|---|---|
| Flutter | 3.35.x (estável) |
| Dart | 3.9.x |
| SDK no `pubspec.yaml` | `^3.9.2` |

```bash
flutter --version
flutter create --org br.com.taskflow --platforms=android,ios taskflow
cd taskflow
git init && git add -A && git commit -m "Projeto base"
```

Android Studio ou Xcode só são necessários para rodar em emulador ou aparelho. Os testes de cada etapa rodam apenas com `flutter test`.

## 5. Estrutura final de pastas

O projeto é organizado por feature (feature-first):

```text
lib/
├── main.dart
├── app/            # MaterialApp, tema, router, shell
├── core/           # result, rede (Dio), conectividade, canal nativo
└── features/
    ├── tasks/      # domain, data (+ local/ Drift), presentation
    ├── sensors/    # BLE: domain, data, presentation
    ├── nfc/        # NFC e pareamento: domain, data, presentation
    └── settings/   # tela de Ajustes
```

A árvore completa, arquivo por arquivo, está no início do Apêndice A.

## 6. Pacotes e versões

Cada pacote entra na etapa em que é necessário:

| Etapa | Pacotes adicionados |
|---|---|
| 03 | `flutter_riverpod` |
| 04 | `go_router` |
| 05 | `dio` |
| 06 | `drift`, `path_provider`, `path`, `sqlite3_flutter_libs`; dev: `drift_dev`, `build_runner` |
| 07 | `connectivity_plus` |
| 09 | `web_socket_channel` |
| 11 | `flutter_blue_plus`, `permission_handler` |
| 12 | `nfc_manager`, `nfc_manager_ndef` |
| 15 | `shared_preferences` |

Duas decisões de versão aparecem no projeto e estão explicadas nas etapas correspondentes:

- Na etapa 06, `flutter_riverpod` fica em `3.0.3` e `drift`/`drift_dev` em `2.28.2`, porque versões mais novas conflitavam entre si e com o SDK Dart 3.9 usado na construção. Em outro SDK, versões mais novas podem funcionar; confira sempre o `pub.dev`.
- O `drift_flutter` não é usado; o banco abre com `sqlite3_flutter_libs`, `path_provider` e `NativeDatabase.createInBackground`.

## 7. O que foi verificado

O código do TaskFlow foi construído etapa por etapa, com `flutter analyze` sem problemas e `flutter test` passando (50 testes na etapa 15).

Fica fora dessa verificação, e deve ser testado por você:

- Execução em emulador ou aparelho (nenhum build Android/iOS foi feito).
- Hardware real: sensor BLE (por exemplo, um ESP32) e tags NFC. As etapas 11 a 13 foram testadas com fakes.
- Os canais nativos em Kotlin e Swift (etapa 10) foram testados apenas com mock de canal no Dart.
- Os testes que usam Drift no Windows precisam da `sqlite3.dll` no `PATH`; em Linux e macOS isso não é necessário.
