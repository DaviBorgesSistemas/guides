# NFC Lab — Documentação do projeto

O projeto **NFC Lab** é um laboratório de estudo e prototipação que une um **ESP32** (firmware em Arduino IDE), um **app Flutter** com NFC, BLE e Wi-Fi, e um conjunto de **protótipos HTML** do app (design system, storybook e telas) em 10 temas visuais. Esta pasta contém três guias em Markdown (guia de hardware/firmware/app, arquitetura Flutter do design system, prompts para o Google Stitch) e os protótipos em `prototypes/`.

Este documento é um **guia navegável e consolidado**: não copia as fontes, aponta para elas. Tudo que não está literalmente nos arquivos é marcado como "(inferido)".

## Índice

1. [Visão geral e objetivo](#1-visão-geral-e-objetivo)
2. [Conteúdo da pasta](#2-conteúdo-da-pasta)
3. [Funcionalidades, telas e fluxos do app NFC Lab](#3-funcionalidades-telas-e-fluxos-do-app-nfc-lab)
4. [Hardware, firmware, app Flutter e arquitetura](#4-hardware-firmware-app-flutter-e-arquitetura)
5. [Design: Radiance, design system, temas, storybook e theme.js](#5-design-radiance-design-system-temas-storybook-e-themejs)
6. [Geração de temas (themify)](#6-geração-de-temas-themify)
7. [Como visualizar, executar e montar](#7-como-visualizar-executar-e-montar)
8. [Roadmap, pendências e próximos passos](#8-roadmap-pendências-e-próximos-passos)
9. [Lacunas e inconsistências encontradas](#9-lacunas-e-inconsistências-encontradas)
10. [Fontes](#10-fontes)

---

## 1. Visão geral e objetivo

### O que é

- Um **roteiro de aprendizado por níveis (N1 a N8)** que evolui de "ler uma tag NFC" até "app multi-etapa com sensores", usando um celular Android físico, tags NFC, uma placa ESP32 e (opcionalmente) uma impressora térmica Bluetooth.
- Um **protótipo visual interativo** (HTML puro) do app "NFC Lab", com simulação de estados de hardware (NFC desligado, BLE ligado/desligado, impressora pareada etc.), que serve de referência para a implementação Flutter.
- Um **design system** documentado em três formas: tokens (`design-system.html`), catálogo de componentes e telas (`storybook.html`) e arquitetura de código Flutter (`arquitetura_flutter_nfc_lab.md`).

### Objetivo declarado

O guia principal define o objetivo como "do zero ao produto IoT real — firmware, app e integração completa" e o do app como "sair do Flutter básico e evoluir para integração real com hardware e sistema operacional, com foco em NFC, Bluetooth BLE com ESP32, impressora térmica, Platform Channels e Isolates".

### Princípio central de NFC

> A tag NFC **não deve armazenar dados críticos**. Ela deve conter apenas um identificador; o app resolve o restante consultando backend ou regras internas.

### Projeto de produto citado

O guia usa o caso **GymTag / NFC OS** como projeto de destaque: encostar o celular num equipamento de academia, identificar o equipamento pelo `id` da tag, buscar a ficha no Supabase, exibir nome/músculos/vídeo, registrar check-in, imprimir comprovante e (opcional) enviar comando BLE ao ESP32 do aparelho. Existe uma pasta irmã `projects/gymtag` no repositório (citada no README do themify), mas ela não foi analisada aqui.

---

## 2. Conteúdo da pasta

Caminho: `projects/fila/nfc/`

| Arquivo / pasta | Tipo | Para que serve |
|---|---|---|
| `ESP32_Flutter_NFC_Guia_Completo.md` (~129 KB, 3376 linhas) | Guia Markdown | Guia unificado em 4 partes e 35 seções: setup do ESP32, BLE, Wi-Fi, app Flutter por níveis 1 a 8, estrutura de dados (Hive + Supabase), checklist em 12 fases, plano de estudo de 35 dias e referências. |
| `arquitetura_flutter_nfc_lab.md` (~37 KB, 1386 linhas) | Arquitetura Markdown | Organização de pastas Flutter, fontes locais, tokens (`AppColors`, `AppGlass`, `AppSpacing`...), tema, componentes base (`AppButton`, `AppCard`, `AppBadge`), exemplo da Home e ordem de implementação. |
| `STITCH-PROMPTS.md` (~27 KB, 308 linhas) | Prompts Markdown | 14 prompts em inglês, prontos para colar no Google Stitch, um por tela do protótipo. |
| `prototypes/` | Pasta de protótipos HTML | Protótipos do app em 10 temas mais a versão unificada `final/`. |
| `prototypes/final/design-system.html` (~208 KB) | HTML | Design system vivo (paleta, tipografia, elevação, catálogo, canvas), com todos os temas e seletor flutuante. |
| `prototypes/final/storybook.html` (~305 KB) | HTML | Storybook com 3 fundações, 20 componentes e 14 telas (com estados e controles). |
| `prototypes/final/nfc-lab.html` (~396 KB) | HTML | O app NFC Lab interativo, com 15 telas (inclui Configurações) e troca de tema. |
| `prototypes/final/theme.js` (~8 KB) | JavaScript | Unifica os 10 temas via `data-theme`, `localStorage` e `?theme=`; injeta fontes; desenha o seletor flutuante. |
| `prototypes/<tema>/` (10 pastas) | HTML por tema | Cada pasta tem `design-system-<tema>.html`, `storybook-<tema>.html` e `nfc-lab-<tema>.html` (versões estáticas de um tema só). |

Temas (pastas): `radiance`, `folio`, `mindora`, `monoblock`, `tala`, `zenith`, `verdant`, `tidal`, `dusk`, `nebula`.

Observação: as versões por tema (`prototypes/<tema>/`) têm 14 telas e **não** incluem a tela de Configurações; a versão `final/` tem 15 telas (veja a seção 9).

---

## 3. Funcionalidades, telas e fluxos do app NFC Lab

Fontes: `prototypes/final/nfc-lab.html` (telas reais do protótipo), `STITCH-PROMPTS.md` e guia (níveis).

### 3.1 Navegação

- **Splash** com marca "NFC Lab", subtítulo "NFC · BLE · Hardware Lab" e versão `v3.0.0`.
- **Barra inferior** com 5 abas: Home, NFC, Histórico, BLE e Ferramentas.
- Home tem **engrenagem** que abre Configurações.
- O protótipo simula a moldura de um celular (status bar com relógio), toasts e modais (apagar tag, confirmar ação, simulador de fluxo).

### 3.2 Mapa de níveis (Home, grade 2 colunas)

| Badge | Tela | Ícone / acento | Conteúdo |
|---|---|---|---|
| N1 | NFC | `nfc` / primário | Ler e escrever tags NDEF |
| N2 | BLE | `bluetooth` / info | Scanner BLE, dispositivos por perto |
| N3 | Backend | `cloud` / success | NFC + API (Supabase) |
| N4 | Impressora | `print` / warning | Térmica Bluetooth, comprovante |
| N5 | Actions | `bolt` / primário | Parser JSON e executor de ações |
| N6 | Histórico | `folder_open` / secundário | Hive local, filtros e impressão |
| N7 | Nativo | `power` / error | Platform Channel (Kotlin) |
| N8 | Sensores | `sensors` / terciário | "App dentro do app" |

Acima da grade ficam 3 **stat tiles** (Leituras 20, Tag Types 5, Devices 4). O guia e a arquitetura confirmam que a numeração N1 a N8 é a mesma no app e no guia; a "Base Flutter" (seção 22 do guia) fica fora da sequência numerada.

### 3.3 Telas (15 no `final/nfc-lab.html`)

| Id da tela | Nome | O que faz no protótipo |
|---|---|---|
| `s-home` | Home | Stat tiles e grade de 8 módulos. |
| `s-nfc` | NFC (Ler / Escrever) | Abas Ler e Escrever; estados indisponível, desativado, vazio, escaneando, sucesso, erro; cards de tipo de registro; apagar tag com modal de confirmação. |
| `s-actions` | Actions (N5) | Simula estado do NFC (inexistente / Off / OK); mostra NDEF lido, resultado do `NfcPayloadParser` e lista do `NfcActionExecutor`; modal de confirmação de ação; 5 "fluxos completos" com simulador passo a passo. |
| `s-hist` | Histórico (N6) | Chips de filtro (Todos, NFC, BLE, API, Impressão, Nativo, Wi-Fi, Erros), lista de eventos e botão "Imprimir histórico". |
| `s-ble` | Bluetooth (N2) | Scan simulado, lista de dispositivos com RSSI, conexão, simulação de hardware (inexistente / Off / ligado) e de resultado da busca. |
| `s-tools` | Ferramentas | Hub: Sensores (destaque), Relatórios, NFC + Backend, Impressora, Platform Channel, Wi-Fi HTTP. Badge "Nív 3, 4, 7, 8". |
| `s-reports` | Relatórios | Central de impressão (ESC/POS): histórico filtrado, dispositivo BLE, informações da impressora, gráfico de sensores. |
| `s-backend` | Backend (N3) | Banner de conexão com latência; estados Conectado / Lento / Erro / Conectando; fluxo técnico em 5 passos; resposta do backend; modo offline. |
| `s-printer` | Impressora (N4) | Estados (conectada, bateria baixa, imprimindo, desconectada, BLE desligado, procurando, pareada); prévia do comprovante em papel térmico; Imprimir e PDF. |
| `s-native` | Nativo / Channel (N7) | Diagrama Flutter -> MethodChannel -> Android Kotlin -> Sistema Android; bloco de código Dart; resultado de bateria. |
| `s-wifi` | Wi-Fi HTTP (Parte 2B) | Simula ESP32 como servidor REST: `GET /led/on`, `GET /led/off`, `GET /sensor`; resposta HTTP. |
| `s-sensors` | Sensores (N8) | Hub com Movimento (acelerômetro, giroscópio, magnetômetro), Ambiente (proximidade, luminosidade, barômetro), Atividade (pedômetro) e "Sobre o aparelho". |
| `s-sensor-detail` | Sensor, detalhe | Leitura ao vivo por eixo, sparkline das últimas amostras, trecho de código Dart, pausar, "valor extremo" e "Imprimir gráfico". |
| `s-device-info` | Dispositivo | Cards: dispositivo, aplicativo, bateria (com simulação de carregador), rede (Wi-Fi / dados / offline), tela, armazenamento, localidade. |
| `s-settings` | Configurações | Grupos Aparência, NFC, BLE e Wi-Fi, Sensores, Impressora e relatórios, Backend e dados, Geral e sobre. |

### 3.4 Detalhes por funcionalidade

**NFC (N1)**
- Tipos de escrita simulados (`wtypeMeta`): Text (Well-Known, RTD_TEXT), URI (prefixos `https://www.` e `http://www.`), JSON (`Media : application/json`) e Wi-Fi (`application/vnd.wfa.wsc`).
- Erros simulados com código, detalhes e dicas: `invalid_json` (`NfcInvalidPayloadException`), `tag_lost` (`TAG_LOST`), `not_ndef` (`TAG_NOT_NDEF`), `empty_tag` (`EMPTY_TAG`), `timeout` (`TIMEOUT`, limite de 10 s).
- Payload mínimo usado nas dicas: `{ "type": "equipment", "id": "maquina_01" }`.

**Actions (N5)** — cinco ações no executor: `open_screen`, `register_event`, `api_call`, `ble_command`, `print_receipt`. Fluxos de simulação (`openFlowSim`): `ble_full`, `backend_full`, `backend_offline`, `print_full`, `grand_full` (exemplos de títulos: "NFC -> BLE -> ESP32", "NFC -> Backend (Supabase)", "NFC -> Impressora térmica", "Fluxo completo: NFC -> BLE -> API -> Impressão").

**Backend (N3)** — 5 passos: Tag NFC lida, Extrair ID, Consultar API, Exibir dados, Salvar histórico. Dados mockados: `leg_press_01`, `bench_press_02`, `pull_down_03`.

**Sensores (N8)** — 7 sensores atualizados em paralelo; histórico de amostras por sensor; relatório impresso como gráfico ASCII de blocos (o guia cita `▁▂▃▄▅▆▇█`).

**Configurações** (persistidas em `localStorage`, chave `nfclab-settings`; tema em `nfclab-theme`)
- Aparência: tema, tamanho da fonte (P/M/G), densidade (confortável/compacta), reduzir transparência e blur, reduzir animações.
- NFC: vibração, som, leitura contínua, confirmar antes de gravar/apagar, formato do UID, tempo limite do scan (10/30/60 s).
- BLE e Wi-Fi: RSSI mínimo, ocultar sem nome, intervalo do scan, exibição do sinal (dBm ou barras).
- Sensores: intervalo de amostragem, unidades de temperatura e aceleração, pontos no histórico.
- Impressora e relatórios: impressora padrão, largura do papel (58/80 mm), imprimir após a ação, cabeçalho do relatório, formato de exportação (CSV/JSON/PDF).
- Backend e dados: URL, token, teste de conexão (simulado), sincronizar só no Wi-Fi, retenção do histórico (7/30/90 d), exportar/importar ajustes, limpar histórico.
- Geral: idioma (PT-BR/EN), versão, informações do dispositivo, restaurar padrões.

> Todos os dados, conexões e impressões do protótipo são **simulados** em JavaScript; nada fala com NFC, BLE ou rede reais.

---

## 4. Hardware, firmware, app Flutter e arquitetura

Fonte principal: `ESP32_Flutter_NFC_Guia_Completo.md`.

### 4.1 Visão de conjunto

```
┌──────────────┐   NFC (~4 cm)    ┌───────────────────┐
│  Tag NFC     │ ───────────────► │  Celular Android  │
│ NTAG213/215  │                  │  App Flutter      │
└──────────────┘                  │  NfcService       │
                                  └───┬─────┬─────┬───┘
                    BLE (GATT)        │     │     │  HTTP/REST
          ┌───────────────────────────┘     │     └──────────────────────┐
          ▼                                 │ Bluetooth (ESC/POS)        ▼
┌───────────────────┐                       ▼                ┌────────────────────┐
│ ESP32-WROOM-32    │            ┌────────────────────┐      │ ESP32 (Wi-Fi) ou   │
│ servidor BLE      │            │ Impressora térmica │      │ Supabase (backend) │
│ "ESP32-NFC-Lab"   │            │ 58 mm              │      └────────────────────┘
└───────────────────┘            └────────────────────┘
```

Ponto importante: **a leitura NFC é feita pelo celular**. O guia não prevê módulo leitor NFC ligado ao ESP32; o ESP32 é o dispositivo BLE/Wi-Fi que recebe comandos (por exemplo `LED_ON`).

### 4.2 Hardware

| Item | Detalhe (do guia) |
|---|---|
| Placa | ESP32-WROOM-32, clone, com ponte USB-serial **CP2102** (Silicon Labs) |
| Chip lido por diagnóstico | **ESP32-D0WD-V3**, revisão 301 (v3.0), 2 núcleos, 240 MHz, XTAL 40 MHz |
| Rádios | Wi-Fi 802.11 b/g/n (2,4 GHz), Bluetooth Classic e BLE |
| Memória | Flash externa de 4 MB, **sem PSRAM**; heap total ~361 KB, livre ~316 KB na leitura |
| Partições | `nvs` 20 KB, `otadata` 8 KB, `app0`/`app1` 1280 KB cada (suporte a OTA), `spiffs` 1408 KB, `coredump` 64 KB |
| Versões lidas | SDK v5.5.5, Arduino core 3.3.11 |
| Cabo | Micro-USB **de dados** (cabo só de carga é a causa mais comum de a placa não aparecer) |
| Tags NFC | NTAG213 (144 B), NTAG215 (504 B), NTAG216 (888 B), Mifare 1 a 4 KB; ferrite para uso sobre metal |
| Impressora | Térmica Bluetooth 58 mm **ESC/POS** (R$ 80 a 150); "cat printers" (Peripage, Phomemo etc.) usam protocolo proprietário e **não** funcionam com o `EscPosBuilder` |
| Celular | Android físico (emulador não suporta NFC/BLE); iOS tem mais restrições de NFC |
| Custos citados | Kit básico R$ 120 a 200; kit ideal R$ 250 a 450 |

### 4.3 Pinagem e recomendações de GPIO

| GPIO | Uso no guia |
|---|---|
| 2 | LED onboard (feedback; usado em Blink, BLE e HTTP) |
| 21 / 22 | SDA / SCL para sensores I2C |
| 4 | Sensor DHT22 ou touch |
| 32 a 35 | ADC1 (funciona com Wi-Fi ativo) |
| 34, 35, 36, 39 | Apenas entrada |
| 6 a 11 | **Não usar** (flash interna) |
| ADC2 (0, 2, 4, 12 a 15, 25 a 27) | Não funciona com Wi-Fi ativo |

O guia não define pinagem para módulo NFC, sensores específicos nem relés; só menciona sensores/atuadores de forma genérica (BME280 no plano de estudo, DHT22 na tabela de pinos).

### 4.4 Firmware (Arduino IDE)

Caminho principal: **Arduino IDE** com o pacote "esp32" da Espressif. Caminho avançado opcional: **VS Code + ESP-IDF** via EIM (Parte 1B).

| Firmware | Seção do guia | Resumo |
|---|---|---|
| Blink | 6 | GPIO 2, `Serial` a 115200 baud. `LED_BUILTIN` não existe na placa. |
| Servidor BLE (GATT) | 15 | Nome `ESP32-NFC-Lab`; 1 serviço e 1 característica (READ, WRITE, NOTIFY, descritor BLE2902); comandos `LED_ON` / `LED_OFF`; `notify()` a cada 1 s com `sensor:<200..350>` (valor simulado). |
| Servidor HTTP (Wi-Fi Station) | 16 | `WebServer` na porta 80; rotas `/led/on`, `/led/off`, `/sensor` (JSON); IP via DHCP. |
| Wi-Fi + BLE simultâneos | 16.1 | Junta os dois; `loop()` sem `delay` (usar `millis()` para o `notify`). |

UUIDs (devem ser idênticos no app):

```text
SERVICE_UUID        = 12345678-1234-1234-1234-123456789abc
CHARACTERISTIC_UUID = 87654321-4321-4321-4321-cba987654321
```

### 4.5 Comunicação: BLE x Wi-Fi

| Critério | BLE | Wi-Fi |
|---|---|---|
| Alcance | ~10 a 30 m | Alcance do roteador |
| Energia | Muito baixa | Mais alta |
| Throughput | Poucos KB/s | Mbps |
| Rede | Não precisa (direto) | Precisa (modo Station) ou ESP32 como AP |
| App Flutter | `flutter_blue_plus` (GATT) | `http` / `dio` / `web_socket_channel` |

Pontos de atenção: ESP32 só usa **2,4 GHz**; celular e ESP32 devem estar na **mesma rede** (sem isolamento de cliente); reservar IP no roteador (ou `WiFi.config`). Padrão sugerido: BLE para provisionar credenciais e Wi-Fi no dia a dia (fora do escopo do guia).

Comunicação com impressora: BLE com escrita em característica gravável, em chunks de no máximo 512 bytes; algumas impressoras exigem `writeWithoutResponse`.

### 4.6 App Flutter

**Stack recomendada**

| Função | Pacote | Versão |
|---|---|---|
| NFC | `nfc_manager` | ^3.5.0 |
| BLE | `flutter_blue_plus` | ^1.32.12 |
| Armazenamento local | `hive` + `hive_flutter` | ^2.2.3 / ^1.1.0 |
| Backend | Supabase (`supabase_flutter`) ou Firebase | sem versão no guia |
| Navegação | `go_router` | ^14.2.0 |
| Permissões | `permission_handler` | ^11.3.1 |
| Geração de código | `hive_generator`, `build_runner` | ^2.0.1 / ^2.4.9 |
| Wi-Fi/HTTP | `http` | ^1.2.2 |
| Sensores (N8) | `sensors_plus` ^6.0.0, `proximity_sensor` ^1.0.4, `pedometer` ^4.0.1, `device_info_plus` ^10.0.0, `package_info_plus` ^8.0.0, `battery_plus` ^6.0.0, `connectivity_plus` ^6.0.0 | luminosidade: "pacote específico da plataforma" (indefinido) |

**Permissões Android** (`AndroidManifest.xml`): `NFC`, `BLUETOOTH_SCAN` (com `neverForLocation`), `BLUETOOTH_CONNECT`, `ACCESS_FINE_LOCATION`, e `uses-feature android.hardware.nfc` com `required=false`.

**Níveis do guia**

| Nível | Seção | Conteúdo |
|---|---|---|
| Base | 22 | `flutter create flutter_hardware_lab`, estrutura, `PermissionService` |
| 1 | 23 | NFC Playground: `NfcService` (ler Text/URI/External, escrever texto e URI), estados `idle/scanning/done/error` |
| 2 | 24 | BLE: `BleService` (scan, connect com reconexão após 3 s, discover, read/write, notificações), `BleDeviceModel` com RSSI classificado (> -60 forte, > -75 médio, > -90 fraco) |
| 3 | 25 | Backend: `Equipment`, `EquipmentRepository` (Supabase com fallback para cache Hive); estratégia "mock primeiro, Supabase depois" |
| 4 | 26 | Impressora: `EscPosBuilder`, `PrinterService`, `ReceiptPreview`; alternativa para cat printer |
| 5 | 27 | JSON tipado: `NfcAction`, `NfcPayloadParser` (sealed `ParseResult`), `NfcActionExecutor` |
| 6 | 28 | Histórico: `HistoryItem` (Hive `typeId: 0`), `HistoryService`, filtros por origem |
| 7 | 29 | Platform Channel: `MethodChannel('hardware_lab/device')`, `EventChannel('hardware_lab/events')`, Kotlin em `MainActivity` (bateria e info do aparelho) |
| 8 | 29.1 | Sensores: `SensorsController` único, buffer circular de 24 amostras, tela "Informações do dispositivo", relatórios impressos |

**Fluxo de dados NFC (seção 19)**

```text
Tag aproximada -> NfcService.startSession()
  -> NfcPayloadParser.parse(rawBytes)
  -> NfcAction.fromJson(payload)
  -> NfcActionExecutor.execute(action)
       ├── navigate / open_screen -> go_router.push(screen)
       ├── api_call               -> Repository.getById(id)
       ├── ble_command            -> BleService.write(command) -> ESP32
       ├── print / print_receipt  -> PrinterService.print(receipt)
       └── register / register_event -> HistoryService.save(event)
```

### 4.7 Arquitetura de pastas

O guia (seção 19) propõe `lib/core` (errors, permissions, platform, routes, storage) e `lib/features/<feature>/{data,domain,presentation}` com features `nfc`, `bluetooth`, `printer`, `automation`, `history`.

A arquitetura do design system (`arquitetura_flutter_nfc_lab.md`) propõe uma estrutura **diferente e mais completa**:

```text
lib/
  app/                   (app.dart, routes/app_router.dart)
  core/design_system/
    theme/               (app_theme, app_colors, app_glass, app_text_styles,
                          app_spacing, app_radius, app_shadows, app_gradients)
    extensions/          (context_theme_extension.dart -> context.colors / context.text)
    widgets/             (app_button, app_card, app_badge, app_status_chip,
                          app_input, app_bottom_nav_item, app_background)
  features/
    home  nfc(N1)  ble(N2)  backend(N3)  printer(N4)  actions(N5)
    history(N6)  native(N7)  sensors(N8)  device_info  reports  wifi  tools
```

Regras: tema/tokens em `core/design_system/theme`; componentes genéricos em `core/design_system/widgets`; telas em `features/*/presentation/pages`; integração NFC em `features/nfc/data`. Convenção: nunca usar `Colors.blue` ou `Color(0xFF...)` nas telas (usar `context.colors.*`), nunca espaçamentos soltos (usar `AppSpacing.*`), nunca estilizar botões por tela (usar `AppButton`).

Padrão citado nos níveis existentes do código "DeviceHub" (seção 25.1 do guia): `Controller` com `ValueNotifier<Estado>` + `Page` com `ValueListenableBuilder`.

### 4.8 Modelo de dados

```text
Flutter App                          Supabase (Postgres)
├─ Hive: history          (log)  ─►  equipments (catálogo, leitura pública, RLS)
├─ Hive: equipment_cache  (upsert) ◄ equipment_progress (opcional, por usuário, RLS)
└─ Hive: settings         (opcional)  checkins (no projeto GymTag)
```

**Hive**

| Box | Natureza | Campos |
|---|---|---|
| `history` | Log append-only | `id` (uuid), `source` (`nfc`, `ble`, `api`, `print`, `native`, `wifi`), `action`, `rawPayload`, `createdAt`, `success`, `errorMessage?` |
| `equipment_cache` | Snapshot por `id` (upsert), fallback offline | `Equipment`: `id`, `name`, `type`, `description`, `videoUrl`, `muscleGroups` |
| `settings` | Preferências (opcional, `Box<dynamic>`) | `colorTheme`, `darkMode` |

**Supabase**

| Tabela | Campos principais | Observações |
|---|---|---|
| `equipments` | `id text pk`, `name`, `type`, `description`, `video_url`, `muscle_groups text[]`, `created_at` | `id` é o mesmo valor gravado na tag; RLS com `select` público; seed de 3 equipamentos (`leg_press_01`, `bench_press_02`, `pull_down_03`) |
| `equipment_progress` | `user_id`, `equipment_id`, `last_weight`, `next_weight`, `reps`, `updated_at`; `unique(user_id, equipment_id)` | Fase 2; RLS por `auth.uid()`; exige autenticação |
| `checkins` | `id uuid`, `equipment_id`, `user_id`, `created_at` | Schema do projeto GymTag (seção 31) |

**Payloads de tag** (todos com `version`)

```json
{ "version": 1, "type": "equipment", "id": "leg_press_01" }
```
```json
{ "version": 1, "type": "action", "action": "ble_command",
  "params": { "deviceId": "ESP32-NFC-Lab", "command": "LED_ON" } }
```

Ações suportadas: `open_screen` (`screen`, `params`), `register_event` (`label`, `category`), `api_call` (`endpoint`, `id`), `ble_command` (`deviceId`, `command`), `print_receipt` (`template`, `data`).

### 4.9 Cuidados e erros comuns (resumo)

- Nunca gravar dados sensíveis na tag; não validar identidade só pela tag.
- Sempre encerrar a sessão NFC (`stopSession`), inclusive em erro; checar `ndef.isWritable`; tags com *lock bit* falham ao regravar.
- BLE: Android 12+ exige `BLUETOOTH_SCAN` com `neverForLocation`; cancelar `StreamSubscription` no `dispose`; não escanear e conectar ao mesmo tempo.
- Platform Channels: não chamar nativo na thread de UI; serializar só primitivos e Maps.
- Testar sempre em dispositivo físico.

---

## 5. Design: Radiance, design system, temas, storybook e theme.js

### 5.1 Tema padrão: Precision Radiance

Em `prototypes/final/`, **Radiance é o padrão** (`theme.js` define `DEFAULT = 'radiance'`). Descrição do tema: "Vidro translúcido, azul royal e violeta".

| Aspecto | Valor (de `nfc-lab.html`, `:root`) |
|---|---|
| Fundo (`--bg`) | `#fbf8ff` |
| Superfícies | `--s1` `#ffffff`, `--s2` `#f3f2ff`, `--s3` `#ececff`, `--s4` `#e4e7ff`, `--s5` `#dee1fb` |
| Texto | `--on-surface` `#161b2d`, `--on-surface-v` `#434654` |
| Primária | `--primary` `#214fc7`; `--primary-container` `#4169e1` (azul royal) |
| Secundária | `--secondary` `#4d41df`; container `#675df9` |
| Terciária | `--tertiary` `#006180`; container `#007ba2` |
| Funcionais | success `#10b981`, warning `#f59e0b`, error `#ba1a1a`, info `#17b2e8`, violet `#8b5cf6`, teal `#14b8a6` |
| Vidro | `--glass` `rgba(255,255,255,.62)`, `--glass-hi` `rgba(255,255,255,.82)` |
| Fontes | **Plus Jakarta Sans** (UI) e **JetBrains Mono** (técnico) |
| Ícones | Material Symbols Outlined |

Características: glassmorphism (cards translúcidos com blur sobre fundo com manchas de cor), cantos bem arredondados, botões e chips em pílula, mono apenas para dados técnicos (badges, IDs, RSSI, JSON). Título interno do design system: "Technical Glassmorphism".

### 5.2 Design system (`final/design-system.html`)

Documentação viva em seções: **Paleta** (tokens de cor com par *role* + *on-role*, referenciando um `DESIGN.md`), **Tipografia**, **Elevação e profundidade** (3 níveis), **Catálogo** de componentes e **Base Canvas e Atmosfera**. O conteúdo de texto troca conforme o tema ativo.

### 5.3 Storybook (`final/storybook.html`)

Catálogo interativo com seletor de estados e controles. Grupos:

| Grupo | Itens |
|---|---|
| Foundations (3) | Cores, Tipografia, Elevação / Glass |
| Components (20) | Button, Status Badge / Protocol Chip, Card / Telemetry Panel, Input Field, List / Peripheral Feed Item, History List Item, Toggle / Switch, Segmented Tabs, Hex Payload Inspector (marcado "proposta"), RSSI Signal Gauge, Flow Card / Step Guide, Status Banner, Diagnostic Step List, Code / Console Block, Result Banner, Receipt / Ticket, Surface, Stat Tile, NFC State, Modal / Bottom Sheet |
| Screens (14) | Home, NFC Ler/Escrever, Bluetooth, Backend, Impressora, Actions, Histórico, Nativo / Platform Channel, Wi-Fi HTTP, Sensores Hub, Sensor Detalhe, Dispositivo, Ferramentas, Relatórios |

Comentários no HTML do app indicam componentes ainda sem story próprio (module card da Home, chip de filtro, item de menu de ferramenta, bottom nav).

### 5.4 Os 10 temas

Paleta (swatches: fundo, primária, secundária/acento, texto) e fontes vêm de `theme.js`. Identidade e caráter vêm das descrições do próprio `theme.js`.

| id | Nome | Paleta (fundo / primária / acento / texto) | Fontes (UI + mono) | Caráter |
|---|---|---|---|---|
| `radiance` | Precision Radiance | `#fbf8ff` / `#4169e1` / `#6c63ff` / `#161b2d` | Plus Jakarta Sans + JetBrains Mono | Vidro translúcido, azul royal e violeta. **Padrão**, claro. |
| `folio` | Folio | `#f1e9df` / `#e8604c` / `#474545` / `#3d3b3b` | Jost + DM Mono | Editorial de papel: creme, coral e carvão. Claro. |
| `mindora` | Mindora | `#f1f5f4` / `#5e8b7e` / `#c07482` / `#2f3e46` | Inter + DM Sans + DM Mono | Calmo e orgânico: verde sálvia com acento rosé. Claro. |
| `monoblock` | Monoblock | `#ffffff` / `#000000` / `#888888` / `#000000` | Inter + IBM Plex Mono | Preto e branco de alto contraste, contornos sólidos. |
| `tala` | Tala | `#f8f1e4` / `#2a8c8c` / `#fde3d8` / `#1d4e57` | Nunito + DM Mono | Areia quente com teal profundo e toques de pêssego. Claro. |
| `zenith` | Zenith | `#f5f4fb` / `#6c5ce7` / `#8e86e0` / `#2a2b40` | Oswald + Inter + DM Mono | Índigo vibrante sobre lavanda, títulos condensados. Claro. |
| `verdant` | Verdant | `#eaf6f0` / `#23a37a` / `#f2a07b` / `#12372e` | Poppins + DM Mono | Verde-menta fresco com pêssego, vidro suave, cantos bem arredondados. Claro. |
| `tidal` | Tidal | `#eaf2fc` / `#294cad` / `#3fcfda` / `#0f1a34` | IBM Plex Sans + IBM Plex Mono | Azul naval profundo com ciano elétrico, vidro frio. Claro. |
| `dusk` | Dusk | `#362d5c` / `#f2c17d` / `#b99af2` / `#f4ebdd` | Outfit + DM Mono | Roxo profundo com areia quente, **escuro**, relevo suave. |
| `nebula` | Nebula | `#1f1d3a` / `#ff5fa2` / `#a770ff` / `#f2edff` | Quicksand + DM Mono | Índigo noturno com rosa e magenta neon, **escuro**. |

Notas:
- "Claro/escuro" foi deduzido (inferido) dos swatches e do `background` de `dusk`/`nebula` no CSS; `theme.js` só declara escuro explicitamente nas descrições de Dusk e Nebula.
- A cor "primária" do swatch (`#4169e1` no Radiance) corresponde ao `--primary-container` do CSS, enquanto `--primary` do Radiance é `#214fc7`. Nos demais temas os valores de `--primary` no CSS são próximos dos swatches (por exemplo Folio `#c9483a`, Mindora `#4e7a6d`, Tala `#1f6f78`, Zenith `#5b4bd6`, Verdant `#199a67`).
- Nos temas Folio, Mindora, Monoblock, Tala, Zenith e Verdant o app tem regras de CSS extra por tema (ajustes de splash, sombras, bordas, chips).

### 5.5 `theme.js` (unificação dos temas)

Carregado no `<head>` das três páginas de `final/`. A página se declara por `<meta name="nfc-page" content="app|story|ds">`.

| Mecanismo | Comportamento |
|---|---|
| Atributo | Define `<html data-theme="<id>">` **antes da primeira pintura**; o CSS usa `html[data-theme="..."]`. |
| Persistência | `localStorage`, chave `nfclab-theme`. |
| Parâmetro de URL | `?theme=<id>` (validado contra a lista) tem prioridade e é salvo. |
| Fontes | Injeta o `<link>` do Google Fonts do tema ativo (`data-font`). |
| Título | Reescreve o nome do tema no `document.title` (`retitle`). |
| API | `window.NFCTheme` com `list`, `current`, `meta(id)`, `set(id)`, `reloadOnChange`; dispara o evento `themechange`. |
| Seletor flutuante | Botão "Tema: <nome>" com menu de swatches, apenas em `story` e `ds`; no `app` não aparece (troca em Configurações > Aparência). |
| Reload | No storybook (`story`) a troca recarrega a página (`reloadOnChange = true`). |
| Fallback | Todo acesso a `localStorage` está em `try/catch`; sem ele, usa Radiance. |

Uso: abrir `nfc-lab.html?theme=nebula`, `storybook.html?theme=zenith`, etc.

### 5.6 Arquitetura Flutter do design system (resumo)

Fonte: `arquitetura_flutter_nfc_lab.md`, que descreve a versão "Royal Blue Glass" do protótipo.

| Arquivo Dart | Papel |
|---|---|
| `app_colors.dart` | `ThemeExtension<AppColors>` com tokens (bg, s1 a s4, border, primary/secondary/tertiary/error/success/warning/info com `-content`, `-container`, `on-container`). Só existe `light`. |
| `app_glass.dart` | Tokens do vidro: fundo `0x85FFFFFF`, hover `0xB8FFFFFF`, borda `0xBFFFFFFF`, blur sigma 20, saturação 1,6 (sem equivalente direto no Flutter). |
| `app_spacing.dart` | 4, 8, 10, 12, 14, 16, 20, 24, 32. |
| `app_radius.dart` | 10, 14, 18, 24 e 50 (pílula). |
| `app_shadows.dart`, `app_gradients.dart` | Sombras `light1..3` (azul translúcido) e gradientes `blue`, `blueSoft`, `blueLight`. |
| `app_text_styles.dart` | display 28, header 26, headerSub 22, title 20, cardTitle 14, body 13, caption 11, button 14; mono 10/10/11. |
| `app_theme.dart` | `AppTheme.light()` (Material 3, sem `dark()`). |
| Widgets | `AppButton` (primary/outlined/tonal), `AppCard` (vidro com `BackdropFilter` dentro de `ClipRRect`), `AppBadge` (6 variantes), `AppBackground` (manchas de cor com `CustomPaint`). |

Fontes locais via `pubspec.yaml` (sem `google_fonts`): DM Sans (Regular, Medium, SemiBold, Bold, ExtraBold, Italic) e JetBrains Mono (Regular, Medium, SemiBold, Bold, Italic), em `assets/fonts/`.

Aviso de performance do documento: `BackdropFilter` cria uma camada por instância; usar `ListView.builder` e não aninhar `AppCard`.

### 5.7 Prompts do Google Stitch (`STITCH-PROMPTS.md`)

14 prompts em inglês (um por tela do produto; a tela interna "Design System" ficou de fora), todos com formato 375x812: Home, NFC, Actions, Histórico, Bluetooth, Ferramentas, Relatórios, Backend, Impressora, Nativo, Wi-Fi HTTP, Sensores Hub, Sensor Detalhe e Dispositivo. Combinam a paleta Royal Blue Glass do protótipo com referências de estilo em `.claude/estilo-referencia/` (imagens não presentes nesta pasta).

---

## 6. Geração de temas (themify)

Ferramenta em `scripts/themify/` (README em `scripts/themify/README.md`). Recebe **um arquivo de entrada** (`.md` ou `.html`) e o refaz em **todos os temas**, criando `<out>/<tema>/<nome>-<tema>.html`. Requer só Node.js, sem `npm install`, e não depende de `projects/fila/nfc/prototypes`.

### 6.1 Comandos (rodar de dentro de `scripts/themify`)

```bash
cd scripts/themify
node themify.mjs list                                   # temas (themes/) e layouts (base/, como @nome)
node themify.mjs build guia.md --out ../../projects/fila/nfc/prototypes   # markdown -> página de documento por tema
node themify.mjs build @design-system                   # layout pronto de base/ (@design-system, @storybook, @nfc-lab)
node themify.mjs build tela.html --name minha-tela --themes dusk,folio
node themify.mjs learn --from ../../projects/fila/nfc/prototypes          # raro: reconstrói themes/ (sobrescreve)
```

### 6.2 Opções do `build`

| Opção | Efeito | Padrão |
|---|---|---|
| `--out <dir>` | Pasta onde criar as pastas de tema | `./out` |
| `--name <slug>` | Nome base dos arquivos | nome do arquivo de entrada |
| `--themes a,b` | Gerar só esses temas | todos |
| `--no-extra` | Não injeta o CSS extra `themes/<id>.css` | injeta |
| `--adapter <nome>` | Força um adapter | automático se o nome bater |

### 6.3 Estrutura e funcionamento

| Caminho | Conteúdo |
|---|---|
| `themify.mjs` | O script |
| `base/` | Layouts whitelabel em Radiance: `design-system.html`, `storybook.html`, `nfc-lab.html` |
| `themes/_base.json` | Referência do Radiance (nome, fontes, tokens `:root`) |
| `themes/<id>.json` | Tema: `name`, `fonts`, `vars` (só o que difere do Radiance) e `colors` (mapa de cores fixas Radiance -> tema) |
| `themes/<id>.css` | CSS extra opcional (existe para folio, mindora, monoblock, tala, verdant e zenith) |
| `adapters/<nome>.json` | Receita para HTML com variáveis próprias (ver "Lacunas") |

Para um HTML em Radiance, o script troca o `:root`, remapeia cores fixas (`#hex` e `rgba(...)`), troca o link do Google Fonts e o nome do tema no texto. Para criar um tema novo basta um `themes/<id>.json` com `name`, `fonts` e as `vars` que mudam; rodar `list` confirma.

### 6.4 Relação com `prototypes/`

As pastas `prototypes/<tema>/` seguem exatamente o padrão de saída do themify (`<tema>/<nome>-<tema>.html`), e o README usa `--out ../../projects/fila/nfc/prototypes` como exemplo. O comando `learn` existe justamente para importar temas feitos à mão dessa pasta. Já `final/` usa outra estratégia: **um único HTML com todos os temas** resolvidos em runtime por `theme.js` (veja a seção 9 sobre a coexistência das duas abordagens).

Aviso do README: HTML escuro refeito em tema claro (e o contrário) é uma inversão por papel de cor; conferir contraste no navegador.

---

## 7. Como visualizar, executar e montar

### 7.1 Visualizar os protótipos

Não há build nem servidor obrigatório: são HTMLs estáticos. Fontes vêm do Google Fonts (**requer internet**; sem ela, cai nas fontes de fallback, inferido).

```bash
# opção 1: abrir direto no navegador
start projects/fila/nfc/prototypes/final/nfc-lab.html          # Windows
# opção 2: servidor estático (inferido, qualquer um serve)
cd projects/fila/nfc/prototypes/final && python -m http.server 8080
```

URLs úteis (relativas a `final/`):

| URL | Resultado |
|---|---|
| `nfc-lab.html` | App no tema salvo (padrão Radiance) |
| `nfc-lab.html?theme=nebula` | App no tema Nebula (e salva a escolha) |
| `storybook.html?theme=zenith` | Storybook em Zenith |
| `design-system.html` | Design system com seletor de tema flutuante |

Versões de tema único: `prototypes/<tema>/nfc-lab-<tema>.html` etc.

### 7.2 Gerar temas

```bash
cd scripts/themify
node themify.mjs list
node themify.mjs build @nfc-lab --out ../../projects/fila/nfc/prototypes
```

### 7.3 Montar o ESP32 (Arduino IDE)

1. Conectar a placa com cabo Micro-USB **de dados**; o LED vermelho de energia deve acender.
2. Instalar o driver **CP210x** (Silicon Labs; o link antigo dá 404, usar `silabs.com/software-and-tools/usb-to-uart-bridge-vcp-drivers`). Windows: executar `CP210xVCPInstaller_x64.exe` como administrador. Linux: `sudo usermod -aG dialout $USER`. macOS 13+ já inclui.
3. Arduino IDE: adicionar em Preferências a URL `https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json`.
4. Gerenciador de Placas: instalar **"esp32" da Espressif Systems** (não o "Arduino ESP32 Boards").
5. Selecionar placa `ESP32 Dev Module` e a porta "Silicon Labs CP210x".
6. Gravar o Blink (GPIO 2, `Serial.begin(115200)`) e abrir o Monitor Serial a **115200** baud.
7. Se o upload travar em "Connecting...": segurar **BOOT**, apertar e soltar **EN**, soltar **BOOT**.

Firmware BLE e Wi-Fi: usar os códigos das seções 15, 16 e 16.1 do guia. Para Wi-Fi, editar `ssid` e `senha`, anotar o IP do Monitor Serial e testar com `curl http://<ip>/sensor` (resposta de exemplo `{"sensor":287}`).

Alternativa ESP-IDF (opcional): VS Code + extensão ESP-IDF + EIM; comandos `idf.py set-target esp32`, `idf.py build`, `idf.py -p COM3 flash monitor`.

### 7.4 Montar o app Flutter

```bash
flutter create flutter_hardware_lab
cd flutter_hardware_lab
# pubspec.yaml: permission_handler, hive, hive_flutter, go_router, nfc_manager, flutter_blue_plus, http...
dart run build_runner build --delete-conflicting-outputs   # gera o TypeAdapter do Hive
flutter run                                                # em celular Android físico
```

O repositório **não contém** o projeto Flutter; só os trechos de código no guia e na arquitetura.

### 7.5 Testar sem o app

- BLE: app **nRF Connect** no celular (plano de estudo, dia 7).
- Wi-Fi: `curl` ou navegador do celular/PC na mesma rede.

---

## 8. Roadmap, pendências e próximos passos

### 8.1 Checklist por fase (guia, seção 33)

Todos os itens estão **desmarcados** no guia (`- [ ]`). As fases seguem ordem de dependência.

| Fase | Tema | Requer |
|---|---|---|
| 1 | ESP32: firmware base (driver, Arduino IDE, Blink) | nada |
| 2 | Flutter: base do app (widgets, async, permissões, features, go_router) | nada (paralela à 1) |
| 3 | NFC isolado | Fase 2 |
| 4 | ESP32 como servidor BLE | Fase 1 |
| 5 | BLE no Flutter | Fases 2 e 4 |
| 6 | Hive / histórico | Fase 2 |
| 7 | Backend (Supabase) | Fase 6 |
| 8 | Impressora térmica | Fase 5 |
| 9 | JSON tipado e executor de ações | Fase 3 (e 2, 5, 6, 7, 8 por ação) |
| 10 | Avançado (compute/Isolates, automação multi-etapa, offline-first) | todas as anteriores |
| 11 | Platform Channel (N7) | Fase 2 |
| 12 | Sensores (N8) | Fase 2 |

### 8.2 Plano de estudo (guia, seção 34)

Cinco semanas (35 dias): ESP32 + Blink; Flutter + NFC; BLE Flutter <-> ESP32; Backend, impressora e produto; Avançado (Platform Channels, `compute`, automação, README final).

### 8.3 Pendências e decisões em aberto

- **Formato da tag do Nível 3**: decidir entre o envelope leve (`type: "equipment"`) e o `NfcAction` completo (`type: "action"`, `action: "api_call"`). O guia marca como "ainda não decidido".
- **Integração N1 -> N3 não existe** no código descrito: `NfcController` e `BackendPage` são isolados; falta o helper `tryExtractEquipmentId`, a navegação condicional e a gravação em `history` / `equipment_cache` (guia, seção 25.3).
- **`supabase_flutter` não está no `pubspec`** e não há projeto Supabase real (URL, anon key, tabelas, RLS, seed). Recomendação do guia: mock primeiro (repositório com interface abstrata), Supabase depois.
- **`BackendPage` real está vazia** no estado descrito (seção 25.1).
- **Fase 2 de dados** (`equipment_progress` por usuário) depende de autenticação e tela de login, ainda inexistentes.
- **Pacote de luminosidade** do N8 não definido ("ou equivalente").
- **`printFromTemplate`** do `PrinterService` está só como comentário "Implementar templates customizados".
- **Hex Payload Inspector** no storybook está marcado como proposta.
- **Modo escuro no app Flutter**: a arquitetura diz que não existe e que deve nascer primeiro como protótipo HTML; hoje o protótipo já tem dois temas escuros (Dusk, Nebula).
- Próximo passo natural citado no guia: **BLE para provisionar Wi-Fi** e Wi-Fi no dia a dia (fora do escopo atual).

---

## 9. Lacunas e inconsistências encontradas

### 9.1 Entre documentos

| # | Inconsistência | Onde |
|---|---|---|
| 1 | **Paleta e temas**: a arquitetura e os prompts do Stitch descrevem uma paleta única "Royal Blue Glass" (primária `#4169E1`, fundo `#EEF1FC`, "modo escuro e as outras 5 paletas alternativas foram removidos"). Os protótipos atuais têm **10 temas** com Radiance como padrão (primária `#214fc7`, fundo `#fbf8ff`) e dois deles escuros. | `arquitetura_flutter_nfc_lab.md`, `STITCH-PROMPTS.md` vs `prototypes/` |
| 2 | **Fonte de UI**: arquitetura e Stitch usam **DM Sans**; o Radiance usa **Plus Jakarta Sans**. | idem |
| 3 | **Tema no Hive**: o guia (seção 30) prevê `settings` com `colorTheme` = `blue`, `xsystem`, `capri`, `material`, `neobrutalism` e `darkMode`; esses ids não correspondem aos 10 ids atuais. O protótipo guarda em `localStorage` (`nfclab-theme`, `nfclab-settings`). | guia vs `theme.js` |
| 4 | **Nome do protótipo de referência**: o guia cita `nfc-lab-blue.html` e `simApi()`; esse arquivo não existe na pasta (os atuais são `nfc-lab-<tema>.html` e `final/nfc-lab.html`). | guia, seções 25.2 e 30 |
| 5 | **Estrutura de pastas Flutter**: o guia (seção 19) propõe features `bluetooth`, `automation`, `history`; a arquitetura propõe `ble`, `actions`, `history`, `native`, `sensors`, `reports`, `wifi`, `tools`, `device_info`, mais `core/design_system`. Os dois nunca são reconciliados. | guia vs arquitetura |
| 6 | **Modelo do chip**: o cabeçalho e a seção 35 citam "D0WDQ6"; a leitura real mostra **D0WD-V3** (a seção 1.1 reconhece a diferença, mas a seção 35 ainda afirma que o chip é "idêntico ao original"). Na gravação ESP-IDF o exemplo de saída mostra "ESP32-D0WDQ6 (revision 1)". | guia |
| 7 | **Formatos de tag do N3** (ver 8.3): `equipment` (seções 18 e 25) vs `action/api_call` (seção 27). Os próprios exemplos do guia usam também `gym_machine` (seções 18 e 31) como valor de `type`. | guia |
| 8 | **Nome dos tipos de ação**: o fluxo da seção 19 usa `navigate`, `print`, `register`; o parser/executor da seção 27 usa `open_screen`, `print_receipt`, `register_event`. | guia |
| 9 | **Contagem de telas / escopo de Stitch**: os prompts cobrem 14 telas e omitem Configurações (existe só em `final/nfc-lab.html`). | `STITCH-PROMPTS.md` vs `final/` |
| 10 | **Versões do app**: splash e Home mostram `v3.0.0`; a tela de Configurações mostra "Versão 1.0.0 (1)". Dispositivo mostra versão `3.0.0` build 42 nos prompts. | `final/nfc-lab.html`, `STITCH-PROMPTS.md` |
| 11 | **Contagem de eventos**: card Histórico na Home diz "16 eventos"; o badge e o botão de impressão do Histórico dizem 20. | `final/nfc-lab.html` |
| 12 | **Referências de linha no texto do guia** ("linhas 645-648", "651-652" etc. na explicação do firmware BLE) não batem com a posição atual do código (linhas ~724-799). | guia, seção 15 |
| 13 | **Parâmetros de `NfcAction`**: o parser aceita `screen` em `params`, mas o JSON de exemplo do protótipo (`open_screen`) coloca `screen` fora de `params`. | guia (seção 27) vs `STITCH-PROMPTS.md` / protótipo |
| 14 | **Seção 25.1** descreve estado do código "DeviceHub" (arquivos como `nfc_controller.dart`, `device_hub_ble_states.dart`) que não está neste repositório. | guia |

### 9.2 Nos protótipos e na ferramenta

- **Duas estratégias de tema coexistem**: pastas `prototypes/<tema>/` (HTML estático por tema, 14 telas, sem Configurações, geradas no padrão do themify) e `prototypes/final/` (HTML único + `theme.js`, 15 telas). Os arquivos por tema parecem **defasados** em relação ao `final/` (datas de modificação: `final/nfc-lab.html` em 06/10, demais em 05/10 ou 06/10 14:12; inferido). Nada no repositório diz qual é a fonte da verdade.
- **README do themify cita `adapters/` e `adapters/gymtag.json`, mas a pasta `scripts/themify/adapters/` não existe** no estado atual. O exemplo `projects/fila/gymtag/gymtag.html` também não foi verificado.
- **`scripts/themify/README.md` e `themify.mjs` têm alterações não commitadas** (git status inicial), então a documentação da seção 6 reflete o README da cópia de trabalho, não o último commit.
- **Dependência de rede**: os HTMLs carregam Google Fonts e Material Symbols da internet; não há fontes locais nos protótipos.
- **Arquivos por tema com deleções pendentes no git** (`projects/fila/nfc/*.html`, fora do escopo desta documentação).
- **Tamanho**: `final/nfc-lab.html` tem ~396 KB (6388 linhas) com CSS de todos os temas embutido, o que torna a manutenção manual difícil (inferido).
- **Sem implementação real**: não há código Flutter, firmware (`.ino`) nem SQL em arquivos próprios; tudo está em blocos de código dentro dos `.md`.
- **Sem pinagem de NFC no ESP32** e sem esquemático/foto da montagem.
- **Placeholders**: `SEU_WIFI_AQUI`, `SUA_SENHA_AQUI` nos firmwares; credenciais Supabase inexistentes.
- **Idioma**: guias em português do Brasil; prompts do Stitch em inglês; protótipo com UI em PT-BR e opção de idioma EN em Configurações (sem evidência de tradução implementada, inferido).
- **Fatos não verificados por mim**: o conteúdo dos HTMLs foi inspecionado por trechos (tokens, telas, funções, listas de stories); comportamento fino de cada tela e as demais páginas dos temas individuais não foram lidos integralmente.

---

## 10. Fontes

Arquivos do repositório usados neste documento (caminhos relativos à raiz `guides/`):

| Fonte | Usada em |
|---|---|
| `projects/fila/nfc/ESP32_Flutter_NFC_Guia_Completo.md` | Seções 1, 3, 4, 7, 8, 9 |
| `projects/fila/nfc/arquitetura_flutter_nfc_lab.md` | Seções 4.7, 5.6, 9 |
| `projects/fila/nfc/STITCH-PROMPTS.md` | Seções 3, 5.7, 9 |
| `projects/fila/nfc/prototypes/final/nfc-lab.html` | Seções 3, 5.1, 9 (tokens `:root`, telas `s-*`, funções, `SET_SCHEMA`, `wtypeMeta`, `nfcErrors`) |
| `projects/fila/nfc/prototypes/final/storybook.html` | Seção 5.3 (`STORIES`) |
| `projects/fila/nfc/prototypes/final/design-system.html` | Seção 5.2 |
| `projects/fila/nfc/prototypes/final/theme.js` | Seções 5.4 e 5.5 |
| `projects/fila/nfc/prototypes/radiance/*` e demais pastas de tema | Seções 2 e 9 (contagem de telas, tamanhos, estrutura) |
| `scripts/themify/README.md`, `scripts/themify/themes/*.json`, `scripts/themify/base/` | Seção 6 |

Referências externas citadas no guia: documentação ESP-IDF e DevKitC (docs.espressif.com), `pub.dev/packages/flutter_blue_plus`, `pub.dev/packages/nfc_manager`, documentação Supabase Flutter, MakerHero, Eletrogate, Usinainfo, RoboCore, Random Nerd Tutorials, ESP32IO e fórum esp32.com.
