# ESP32 + Flutter + NFC — Guia Completo

> **Hardware:** ESP32-WROOM-32 · Chip D0WDQ6 · CP2102  
> **Firmware:** ESP-IDF v6.0  
> **App:** Flutter + NFC + BLE + Supabase  
> **Objetivo:** do zero ao produto IoT real — firmware, app e integração completa

---

## Índice

**Parte 1 — ESP32: Hardware e Firmware**
1. [O que você vai precisar](#1-o-que-você-vai-precisar)
2. [Conexão física da placa ao PC](#2-conexão-física-da-placa-ao-pc)
3. [Verificar reconhecimento da placa](#3-verificar-reconhecimento-da-placa)
4. [Instalar o Driver CP2102](#4-instalar-o-driver-cp2102)
5. [Instalar o VS Code](#5-instalar-o-vs-code)
6. [Instalar a extensão ESP-IDF no VS Code](#6-instalar-a-extensão-esp-idf-no-vs-code)
7. [Configurar o ESP-IDF](#7-configurar-o-esp-idf-setup-completo)
8. [Criar o projeto Blink](#8-criar-o-projeto-blink)
9. [Entender o código Blink](#9-entender-o-código-blink)
10. [Compilar o projeto](#10-compilar-o-projeto)
11. [Gravar na placa (Flash)](#11-gravar-na-placa-flash)
12. [Monitorar a saída serial](#12-monitorar-a-saída-serial)
13. [Resultado esperado](#13-resultado-esperado)
14. [Problemas comuns e soluções](#14-problemas-comuns-e-soluções)

**Parte 2 — ESP32 como Dispositivo BLE**
15. [ESP32 como servidor BLE para Flutter](#15-esp32-como-servidor-ble-para-flutter)

**Parte 3 — Flutter + NFC + BLE**
16. [Visão geral do app](#16-visão-geral-do-app)
17. [Conceitos e tecnologias](#17-conceitos-e-tecnologias)
18. [Arquitetura recomendada](#18-arquitetura-recomendada)
19. [Stack recomendada](#19-stack-recomendada)
20. [Hardware necessário](#20-hardware-necessário)
21. [Nível 1 — Base Flutter para hardware](#21-nível-1--base-flutter-para-hardware)
22. [Nível 2 — NFC Playground](#22-nível-2--nfc-playground)
23. [Nível 3 — NFC com JSON tipado e ações](#23-nível-3--nfc-com-json-tipado-e-ações)
24. [Nível 4 — Histórico local com Hive](#24-nível-4--histórico-local-com-hive)
25. [Nível 5 — Bluetooth BLE com ESP32](#25-nível-5--bluetooth-ble-com-esp32)
26. [Nível 6 — NFC + Backend](#26-nível-6--nfc--backend)
27. [Nível 7 — NFC + Impressora Térmica](#27-nível-7--nfc--impressora-térmica)
28. [Nível 8 — Platform Channel](#28-nível-8--platform-channel)
29. [Projetos sugeridos](#29-projetos-sugeridos)
30. [Cuidados e erros comuns](#30-cuidados-e-erros-comuns)
31. [Checklist completo](#31-checklist-completo)

**Parte 4 — Estudo e Carreira**
32. [Plano de estudo diário](#32-plano-de-estudo-diário)
33. [Onde estudar sobre sua placa](#33-onde-estudar-sobre-sua-placa)

---

# PARTE 1 — ESP32: Hardware e Firmware

---

## 1. O que você vai precisar

| Item | Detalhe |
|------|---------|
| Placa ESP32 | ESP32-WROOM-32 (a sua) |
| Cabo USB | **Micro-USB** — certifique-se que é cabo de dados, não só de carga |
| Computador | Windows 10/11, Linux ou macOS |
| Conexão à internet | Para baixar ESP-IDF e dependências (~1 GB) |

> ⚠️ **Atenção ao cabo:** Muitos cabos Micro-USB vendem como "cabo de carga" e não possuem os fios de dados (D+ e D−). Se a placa não aparecer no sistema após conectar, troque o cabo primeiro.

---

## 2. Conexão física da placa ao PC

### Passo a passo

1. **Inspecione a placa** antes de conectar — verifique se não há componentes soltos, trilhas queimadas ou curtos visíveis.
2. **Localize a porta Micro-USB** na parte inferior da placa (próxima aos botões BOOT e EN).
3. **Conecte o cabo Micro-USB** na placa primeiro, depois na porta USB do computador.
4. O **LED vermelho de energia** (5V Power LED) deve acender imediatamente.

```
                    ┌─────────────────────┐
                    │   ESP32-WROOM-32    │
                    │  ┌──────────────┐   │
                    │  │  ESP-32      │   │
                    │  │  WiFi+BT     │   │
                    │  └──────────────┘   │
                    │  [BOOT]      [EN]   │
                    │      [Micro-USB]    │
                    └──────────┬──────────┘
                               │ Cabo Micro-USB
                               │
                    ┌──────────┴──────────┐
                    │        PC           │
                    └─────────────────────┘
```

> 💡 **Alimentação:** Não conecte nenhuma outra fonte simultaneamente (5V nos pinos ou 3V3 nos pinos). Uma única fonte por vez.

---

## 3. Verificar reconhecimento da placa

### Windows

1. Clique com botão direito em **"Este Computador"** → **"Gerenciar"**
2. Vá em **"Gerenciador de Dispositivos"**
3. Procure em **"Portas (COM e LPT)"**
4. Deve aparecer: **Silicon Labs CP210x USB to UART Bridge (COM X)**

### Linux

```bash
ls /dev/ttyUSB*
# deve retornar: /dev/ttyUSB0
```

### macOS

```bash
ls /dev/cu.*
# deve retornar: /dev/cu.usbserial-0001
```

---

## 4. Instalar o Driver CP2102

Sua placa usa o chip **CP2102** da Silicon Labs.

### Windows 10/11

1. Acesse: https://www.silabs.com/developers/usb-to-uart-bridge-vcp-drivers
2. Baixe **"CP210x Windows Drivers"**
3. Execute `CP210xVCPInstaller_x64.exe` e siga o assistente
4. Desconecte e reconecte o cabo USB

### Linux (Ubuntu/Debian)

Driver já incluído no kernel. Apenas adicione seu usuário ao grupo `dialout`:

```bash
sudo usermod -aG dialout $USER
# Faça logout e login novamente
```

### macOS

macOS Ventura (13+) já inclui o driver nativamente. Para versões anteriores, baixe em silabs.com e instale o `.dmg`. Após instalar, vá em **Preferências do Sistema → Segurança e Privacidade** e permita o driver.

---

## 5. Instalar o VS Code

1. Acesse https://code.visualstudio.com
2. Baixe a versão para seu sistema operacional
3. Instale e abra o VS Code

---

## 6. Instalar a extensão ESP-IDF no VS Code

1. Clique no ícone de **Extensões** (`Ctrl+Shift+X`)
2. Busque: `ESP-IDF`
3. Instale a extensão publicada por **Espressif Systems**
4. Aguarde 1–2 minutos

Após instalar, aparecerá um ícone da Espressif na barra lateral esquerda.

---

## 7. Configurar o ESP-IDF (setup completo)

> ⏱️ Esta etapa leva de 10 a 30 minutos dependendo da internet.

### Abrir o setup

1. `Ctrl+Shift+P` → `ESP-IDF: Configure ESP-IDF Extension`

### Configurações (modo Express)

Escolha **"EXPRESS"** e configure:

| Campo | Valor |
|-------|-------|
| Select ESP-IDF version | **v6.0 (release version)** |
| ESP-IDF container directory | Deixe o padrão |
| ESP-IDF Tools directory | Deixe o padrão |

Clique em **"Install"** e aguarde a mensagem **"ESP-IDF Tools have been set up successfully"**.

### Verificar instalação

Na barra inferior do VS Code deve aparecer:

```
ESP-IDF v6.0  |  esp32  |  COM3 (ou /dev/ttyUSB0)
```

---

## 8. Criar o projeto Blink

1. `Ctrl+Shift+P` → `ESP-IDF: Show Examples Projects`
2. Selecione **"Use current ESP-IDF"**
3. Procure **"blink"** (em `get-started/blink`)
4. Clique em **"Create project using example blink"**
5. Escolha uma pasta (ex: `~/projetos/blink`)

### Estrutura do projeto

```
blink/
├── CMakeLists.txt
├── README.md
├── sdkconfig
└── main/
    ├── CMakeLists.txt
    └── blink_example_main.c
```

---

## 9. Entender o código Blink

```c
#include <stdio.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/gpio.h"
#include "esp_log.h"
#include "sdkconfig.h"

static const char *TAG = "example";

/* Pino do LED — GPIO2 na maioria dos ESP32-WROOM-32 */
#define BLINK_GPIO CONFIG_BLINK_GPIO

static uint8_t s_led_state = 0;

static void blink_led(void)
{
    gpio_set_level(BLINK_GPIO, s_led_state);
}

static void configure_led(void)
{
    ESP_LOGI(TAG, "Configurando LED no GPIO%d!", BLINK_GPIO);
    gpio_reset_pin(BLINK_GPIO);
    gpio_set_direction(BLINK_GPIO, GPIO_MODE_OUTPUT);
}

void app_main(void)
{
    configure_led();

    while (1) {
        ESP_LOGI(TAG, "Acendendo o LED!");
        s_led_state = 1;
        blink_led();
        vTaskDelay(CONFIG_BLINK_PERIOD / portTICK_PERIOD_MS);

        ESP_LOGI(TAG, "Apagando o LED!");
        s_led_state = 0;
        blink_led();
        vTaskDelay(CONFIG_BLINK_PERIOD / portTICK_PERIOD_MS);
    }
}
```

### O que cada parte faz

| Trecho | Função |
|--------|--------|
| `#include "freertos/FreeRTOS.h"` | Inclui o RTOS do ESP32 |
| `#include "driver/gpio.h"` | Driver nativo de GPIO do ESP-IDF |
| `CONFIG_BLINK_GPIO` | Pino definido no menuconfig (padrão: GPIO2) |
| `gpio_reset_pin()` | Limpa configuração anterior do pino |
| `gpio_set_direction(GPIO_MODE_OUTPUT)` | Define o pino como saída |
| `gpio_set_level(pino, 1)` | Liga o LED (3,3V) |
| `gpio_set_level(pino, 0)` | Desliga o LED (0V) |
| `vTaskDelay(...)` | Pausa sem travar outros processos |
| `ESP_LOGI(TAG, ...)` | Imprime log colorido no monitor serial |

> 💡 Verifique o GPIO configurado em: `Ctrl+Shift+P` → `ESP-IDF: SDK Configuration Editor` → "Blink LED GPIO number"

---

## 10. Compilar o projeto

### Pelo VS Code

1. Confirme que o target na barra inferior está como **`esp32`**
2. `Ctrl+Shift+P` → `ESP-IDF: Build your project` (ou clique no ícone 🔨)

### Pelo terminal

```bash
idf.py set-target esp32
idf.py build
```

### Saída esperada

```
Project build complete. To flash, run:
  idf.py -p (PORT) flash
```

---

## 11. Gravar na placa (Flash)

### Selecionar a porta serial

Clique na porta serial na barra inferior do VS Code:
- Windows: `COM3`, `COM4`...
- Linux: `/dev/ttyUSB0`
- macOS: `/dev/cu.usbserial-0001`

### Gravar

`Ctrl+Shift+P` → `ESP-IDF: Flash your project` (ou clique no ícone ⚡)

```bash
# Pelo terminal:
idf.py -p COM3 flash        # Windows
idf.py -p /dev/ttyUSB0 flash # Linux/macOS
```

### Saída esperada

```
Connecting........_____
Chip is ESP32-D0WDQ6 (revision 1)
...
Hash of data verified.
Hard resetting via RTS pin...
```

### Se travar em "Connecting..."

1. Segure **BOOT** na placa
2. Pressione e solte **EN**
3. Solte **BOOT**

---

## 12. Monitorar a saída serial

```bash
idf.py -p COM3 monitor

# Flash + monitor em um comando:
idf.py -p COM3 flash monitor
```

### Saída esperada

```
I (XXX) example: Configurando LED no GPIO2!
I (XXX) example: Acendendo o LED!
I (XXX) example: Apagando o LED!
I (XXX) example: Acendendo o LED!
```

> Para sair do monitor: `Ctrl+]`

---

## 13. Resultado esperado

| O que observar | O que deve acontecer |
|----------------|----------------------|
| LED onboard (GPIO2) | Pisca em intervalos de 1 segundo |
| Monitor serial | Alterna entre "Acendendo" e "Apagando" |
| Placa | Não esquenta, não reinicia sozinha |

```
          1s           1s           1s
LED:  ▓▓▓▓▓░░░░░▓▓▓▓▓░░░░░▓▓▓▓▓░░░░░
       LIGADO  DESLIGADO  ...
```

---

## 14. Problemas comuns e soluções

### ❌ Placa não aparece no sistema

| Causa | Solução |
|-------|---------|
| Cabo sem dados | Trocar por cabo Micro-USB com dados |
| Driver não instalado | Instalar CP210x driver (passo 4) |
| Porta USB com problema | Tentar outra porta USB do PC |

### ❌ Flash trava em "Connecting..."

| Causa | Solução |
|-------|---------|
| Modo normal ativo | Segurar BOOT, pressionar EN, soltar BOOT |
| Porta COM errada | Verificar Gerenciador de Dispositivos |
| Velocidade errada | Tentar `idf.py -p COM3 -b 115200 flash` |

### ❌ LED não pisca após flash

| Causa | Solução |
|-------|---------|
| GPIO errado | Verificar `CONFIG_BLINK_GPIO` no menuconfig |
| LED no GPIO4 | Mudar para 4 no menuconfig |
| Placa não reiniciou | Pressionar botão EN |

### ❌ Build falha com erro de CMake

`Ctrl+Shift+P` → `ESP-IDF: Configure ESP-IDF Extension` → refaça o setup.

### ❌ Monitor mostra caracteres estranhos

```bash
idf.py -p COM3 -b 115200 monitor
```

---

# PARTE 2 — ESP32 como Dispositivo BLE

---

## 15. ESP32 como servidor BLE para Flutter

Esta é a **ponte entre o firmware e o app Flutter**. O ESP32 fica no campo como dispositivo, e o Flutter (no celular) conecta a ele via Bluetooth Low Energy.

### Arquitetura de comunicação

```
┌─────────────────┐         BLE          ┌─────────────────┐
│   Celular       │ ←──────────────────→ │   ESP32         │
│   Flutter App   │   UUID de serviço    │   Servidor BLE  │
│   BleService    │   + características  │   FreeRTOS task │
└─────────────────┘                      └─────────────────┘
         │                                        │
         │ MQTT / HTTP                            │ GPIO / I2C / SPI
         ▼                                        ▼
┌─────────────────┐                      ┌─────────────────┐
│   Backend       │                      │   Sensores /    │
│   Supabase /    │                      │   Atuadores     │
│   Firebase      │                      │   Relés / LEDs  │
└─────────────────┘                      └─────────────────┘
```

### Firmware: ESP32 como servidor BLE (ESP-IDF)

```c
#include <stdio.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_log.h"
#include "nvs_flash.h"
#include "esp_bt.h"
#include "esp_gap_ble_api.h"
#include "esp_gatts_api.h"
#include "esp_bt_defs.h"
#include "esp_gatt_common_api.h"

// UUIDs devem coincidir com o app Flutter
#define SERVICE_UUID    0xABCD
#define CHAR_UUID_READ  0x0001
#define CHAR_UUID_WRITE 0x0002

static const char *TAG = "BLE_SERVER";

// Tarefa que envia dados simulados de sensor pelo BLE
void sensor_task(void *pvParameters) {
    while (1) {
        int sensor_value = 25 + (esp_random() % 10); // temperatura simulada
        ESP_LOGI(TAG, "Sensor: %d°C", sensor_value);
        // Aqui você atualizaria a Characteristic com o valor
        vTaskDelay(pdMS_TO_TICKS(1000));
    }
}

void app_main(void) {
    nvs_flash_init();
    // Inicialização BLE — veja exemplo completo em:
    // esp-idf/examples/bluetooth/bluedroid/ble/gatt_server
    xTaskCreate(sensor_task, "sensor", 2048, NULL, 5, NULL);
}
```

### Firmware: versão Arduino Framework (mais simples para começar)

```cpp
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>

// UUIDs — copie estes exatos no app Flutter
#define SERVICE_UUID        "12345678-1234-1234-1234-123456789abc"
#define CHARACTERISTIC_UUID "87654321-4321-4321-4321-cba987654321"

BLECharacteristic *pCharacteristic;
bool deviceConnected = false;

class ServerCallbacks : public BLEServerCallbacks {
  void onConnect(BLEServer *server) {
    deviceConnected = true;
    Serial.println("Flutter conectado!");
  }
  void onDisconnect(BLEServer *server) {
    deviceConnected = false;
    Serial.println("Flutter desconectado.");
    server->startAdvertising(); // reinicia advertising
  }
};

class WriteCallbacks : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *c) {
    String value = c->getValue().c_str();
    Serial.print("Comando recebido do Flutter: ");
    Serial.println(value);

    // Exemplos de comando
    if (value == "LED_ON")  digitalWrite(2, HIGH);
    if (value == "LED_OFF") digitalWrite(2, LOW);
  }
};

void setup() {
  Serial.begin(115200);
  pinMode(2, OUTPUT);

  BLEDevice::init("ESP32-NFC-Lab");
  BLEServer *pServer = BLEDevice::createServer();
  pServer->setCallbacks(new ServerCallbacks());

  BLEService *pService = pServer->createService(SERVICE_UUID);
  pCharacteristic = pService->createCharacteristic(
    CHARACTERISTIC_UUID,
    BLECharacteristic::PROPERTY_READ   |
    BLECharacteristic::PROPERTY_WRITE  |
    BLECharacteristic::PROPERTY_NOTIFY
  );
  pCharacteristic->addDescriptor(new BLE2902());
  pCharacteristic->setCallbacks(new WriteCallbacks());

  pService->start();
  BLEAdvertising *pAdvertising = BLEDevice::getAdvertising();
  pAdvertising->addServiceUUID(SERVICE_UUID);
  pAdvertising->start();

  Serial.println("BLE ativo — aguardando Flutter...");
}

void loop() {
  if (deviceConnected) {
    // Envia dado do sensor para o Flutter via notificação
    String sensorData = "sensor:" + String(random(200, 350));
    pCharacteristic->setValue(sensorData.c_str());
    pCharacteristic->notify();
  }
  delay(1000);
}
```

### Pinos importantes para projetos com BLE + sensores

| GPIO | Função recomendada |
|------|--------------------|
| GPIO2 | LED onboard (feedback visual) |
| GPIO21 / GPIO22 | SDA / SCL para sensores I2C |
| GPIO4 | Sensor DHT22 ou touch |
| GPIO32–35 | ADC1 (funciona com Wi-Fi ativo) |
| GPIO34, 35, 36, 39 | **Input only** — apenas leitura |
| GPIO6–11 | ⚠️ **NÃO USE** — flash interno |

---

# PARTE 3 — Flutter + NFC + BLE

---

## 16. Visão geral do app

**Objetivo:** sair do Flutter básico e evoluir para integração real com hardware e sistema operacional, com foco em **NFC**, **Bluetooth BLE com ESP32**, **impressora térmica**, **Platform Channels** e **Isolates**.

**Progressão:**

1. Fundamentos de Flutter aplicados a hardware
2. Leitura e escrita de NFC — estados, sessões, payloads
3. Interpretação inteligente de tags via JSON tipado e executores de ação
4. Persistência local com Hive
5. Comunicação BLE com ESP32
6. Consulta ao backend a partir de IDs NFC
7. Impressão térmica via Bluetooth após leitura NFC
8. Platform Channels e código nativo Kotlin
9. Isolates, automação multi-etapa e produto escalável

> **NFC + Flutter ainda é pouco explorado. Isso pode gerar uma vantagem competitiva real.**

---

## 17. Conceitos e tecnologias

### NFC

Comunicação por aproximação (até ~4 cm). O celular atua como leitor de tags NFC físicas.

**Regra de ouro:**

> A tag NFC **não deve armazenar dados críticos**. Ela deve conter apenas um identificador. O app resolve o restante consultando backend ou regras internas.

```json
// ✅ Correto — tag leve com referência
{ "version": 1, "type": "gym_machine", "id": "leg_press_01" }

// ❌ Errado — dados sensíveis na tag
{ "name": "João", "cpf": "123.456.789-00", "balance": 500.00 }
```

**Estados da sessão NFC:**

| Estado | Descrição |
|--------|-----------|
| `off` | NFC desativado nas configurações |
| `unsupported` | Hardware não suporta NFC |
| `idle` | NFC disponível, sem sessão ativa |
| `scanning` | Aguardando aproximação de tag |
| `done` | Tag lida com sucesso |
| `error` | Leitura falhou |

**Tipos de tag NFC:**

| Tipo | Memória | Regravável | Uso |
|------|---------|------------|-----|
| NTAG213 | 144 bytes | Sim | Automação, check-in |
| NTAG215 | 504 bytes | Sim | Payloads maiores |
| NTAG216 | 888 bytes | Sim | JSON complexo |
| Mifare | 1KB–4KB | Sim | Controle de acesso |

**Formatos NDEF:**
- **Text Record** — texto simples. Para testes iniciais.
- **URI Record** — URL. Abre browser ou deep link.
- **External Type Record** — payload binário customizado. Ideal para JSON em produção.

---

### Bluetooth BLE

| Conceito | Descrição |
|----------|-----------|
| Device | Dispositivo BLE (seu ESP32) |
| Service | Agrupamento de funcionalidades |
| Characteristic | Canal de leitura/escrita dentro de um Service |
| Descriptor | Metadado de uma Characteristic |
| Notification | Dado enviado automaticamente quando muda |
| RSSI | Intensidade do sinal (mais próximo de 0 = mais forte) |

**Ciclo de vida:**

```
scan → dispositivo encontrado → connect → discover services →
discover characteristics → read/write/notify → disconnect
```

---

### Impressora Térmica

Impressão sem tinta baseada em calor. Protocolo mais comum: **ESC/POS**.

**Comandos ESC/POS básicos:**

| Comando | Bytes | Efeito |
|---------|-------|--------|
| Init | `0x1B 0x40` | Reseta impressora |
| Align Center | `0x1B 0x61 0x01` | Centraliza texto |
| Align Left | `0x1B 0x61 0x00` | Alinha à esquerda |
| Bold On | `0x1B 0x45 0x01` | Negrito |
| Bold Off | `0x1B 0x45 0x00` | Remove negrito |
| Double Size On | `0x1D 0x21 0x11` | Texto 2x |
| Cut Paper | `0x1D 0x56 0x42 0x00` | Corta papel |

---

### Platform Channels

| Tipo | Uso |
|------|-----|
| `MethodChannel` | Chamada síncrona Dart → nativo → resposta |
| `EventChannel` | Stream contínuo nativo → Dart |
| `BasicMessageChannel` | Mensagens bidirecionais customizadas |

---

### Isolates

| Situação | Usar Isolate? |
|----------|---------------|
| Parse de JSON pequeno | Não |
| Parse de JSON com 10.000+ registros | Sim |
| Stream BLE com alta frequência | Sim |
| Criptografia de payloads | Sim |
| Operação de rede simples | Não |

```dart
Future<List<NfcAction>> parsePayloadList(String rawJson) async {
  return compute(_parseInBackground, rawJson);
}

List<NfcAction> _parseInBackground(String rawJson) {
  final list = jsonDecode(rawJson) as List;
  return list.map((e) => NfcAction.fromJson(e)).toList();
}
```

---

### Hive vs SQLite

| Critério | Hive | SQLite (drift/sqflite) |
|----------|------|------------------------|
| Configuração | Simples | Mais verbosa |
| Queries complexas | Limitado | Poderoso |
| Performance em leituras simples | Excelente | Boa |
| Uso ideal | Cache, histórico | Dados relacionais complexos |

---

### Firebase vs Supabase

| Feature | Firebase | Supabase |
|---------|----------|----------|
| Banco de dados | Firestore (NoSQL) | PostgreSQL (relacional) |
| Auth | Firebase Auth | Supabase Auth (JWT) |
| Tempo real | Firestore listeners | Realtime subscriptions |
| Open source | Não | Sim |

> **Para projetos NFC:** Supabase é recomendado por permitir queries SQL e joins entre tabelas.

---

## 18. Arquitetura recomendada

### Estrutura de pastas

```
lib/
├── core/
│   ├── errors/              ← classes de erro tipado
│   ├── permissions/         ← PermissionService centralizado
│   ├── platform/            ← Platform Channels
│   ├── routes/              ← go_router e rotas nomeadas
│   └── storage/             ← Hive init e box management
├── features/
│   ├── nfc/
│   │   ├── data/            ← NfcService, NfcPayloadParser
│   │   ├── domain/          ← NfcAction, NfcTagModel, NfcState
│   │   └── presentation/    ← NfcPage, widgets de estado
│   ├── bluetooth/
│   │   ├── data/            ← BleService
│   │   ├── domain/          ← BleDeviceModel, BleState
│   │   └── presentation/    ← BleScanPage, DeviceTile
│   ├── printer/
│   │   ├── data/            ← PrinterService, EscPosBuilder
│   │   ├── domain/          ← ReceiptModel
│   │   └── presentation/    ← PrinterPage, ReceiptPreview
│   ├── automation/
│   │   ├── data/            ← AutomationRepository
│   │   ├── domain/          ← AutomationRule, FlowExecutor
│   │   └── presentation/    ← AutomationPage, RuleCard
│   └── history/
│       ├── data/            ← HistoryService
│       ├── domain/          ← HistoryItem
│       └── presentation/    ← HistoryPage, HistoryFilter
└── main.dart
```

### Separação de responsabilidades

| Camada | Responsabilidade |
|--------|-----------------|
| `data` | Acesso a APIs, NFC, BLE, banco local e integrações externas |
| `domain` | Modelos, regras de negócio e casos de uso |
| `presentation` | Telas, estados reativos e interação com o usuário |

### Fluxo de dados NFC completo

```
Tag aproximada
    ↓
NfcService.startSession()
    ↓
NfcPayloadParser.parse(rawBytes)
    ↓
NfcAction.fromJson(payload)
    ↓
NfcActionExecutor.execute(action)
    ├── navigate    → go_router.push(screen)
    ├── api_call    → Repository.getById(id)
    ├── ble_command → BleService.write(command) → ESP32
    ├── print       → PrinterService.print(receipt)
    └── register    → HistoryService.save(event)
```

---

## 19. Stack recomendada

| Tecnologia | Pacote | Versão |
|------------|--------|--------|
| NFC | `nfc_manager` | ^3.5.0 |
| Bluetooth BLE | `flutter_blue_plus` | ^1.32.12 |
| Armazenamento local | `hive` + `hive_flutter` | ^2.2.3 |
| Backend | Supabase ou Firebase | — |
| Navegação | `go_router` | ^14.2.0 |
| Permissões | `permission_handler` | ^11.3.1 |
| Geração de código | `hive_generator` + `build_runner` | — |
| Processamento pesado | Isolates / `compute` | — |

---

## 20. Hardware necessário

| Item | Por quê | Custo estimado |
|------|---------|----------------|
| Tags / cartões NFC | Simular usuários, comandos e objetos | R$ 20–50 |
| Tags NFC adesivas | Fixar em equipamentos ou objetos reais | R$ 15–40 |
| **ESP32-WROOM-32** | **Criar seu próprio dispositivo BLE** | **R$ 30–50 (já tem!)** |
| Impressora térmica BT 58mm | Imprimir comprovantes reais | R$ 80–150 |
| Celular Android físico | Testar NFC e BLE (emulador não funciona) | — |

**Kit básico:** tags NFC + ESP32 (já tem!) + impressora simples → R$ 120–200  
**Kit ideal:** tags em cartão e adesivo + ESP32 com sensores + impressora melhor → R$ 250–450

### Estratégia com 5 cartões NFC

| Cartão | Uso sugerido | Formato |
|--------|-------------|---------|
| 1 | Teste básico — texto | Text Record NDEF |
| 2 | Deep link | URI Record NDEF |
| 3 | Ação JSON — navegar | External Type com JSON |
| 4 | Ação JSON — registrar | External Type com JSON |
| 5 | Experimentos livres | Qualquer |

---

## 21. Nível 1 — Base Flutter para hardware

```bash
flutter create flutter_hardware_lab
cd flutter_hardware_lab
```

```yaml
# pubspec.yaml
dependencies:
  flutter:
    sdk: flutter
  permission_handler: ^11.3.1
  hive: ^2.2.3
  hive_flutter: ^1.1.0
  go_router: ^14.2.0

dev_dependencies:
  hive_generator: ^2.0.1
  build_runner: ^2.4.9
```

**Permissões no `AndroidManifest.xml`:**

```xml
<uses-permission android:name="android.permission.NFC" />
<uses-permission android:name="android.permission.BLUETOOTH_SCAN"
    android:usesPermissionFlags="neverForLocation" />
<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-feature android:name="android.hardware.nfc" android:required="false" />
```

**Serviço de permissões centralizado:**

```dart
import 'package:permission_handler/permission_handler.dart';

class PermissionService {
  Future<bool> requestBluetoothPermissions() async {
    final statuses = await [
      Permission.bluetoothScan,
      Permission.bluetoothConnect,
      Permission.location,
    ].request();
    return statuses.values.every((s) => s.isGranted);
  }

  Future<bool> requestStoragePermission() async {
    return (await Permission.storage.request()).isGranted;
  }
}
```

**Resultado esperado:** app rodando no celular físico, estrutura por features, tela Home com cards para NFC, Bluetooth, Histórico, Impressora e Platform Channel.

---

## 22. Nível 2 — NFC Playground

```yaml
dependencies:
  nfc_manager: ^3.5.0
```

**Estado da sessão NFC:**

```dart
enum NfcSessionState { idle, scanning, done, error }

class NfcState {
  final NfcSessionState session;
  final String? payload;
  final String? errorMessage;

  const NfcState({required this.session, this.payload, this.errorMessage});

  factory NfcState.idle()              => const NfcState(session: NfcSessionState.idle);
  factory NfcState.scanning()          => const NfcState(session: NfcSessionState.scanning);
  factory NfcState.done(String p)      => NfcState(session: NfcSessionState.done, payload: p);
  factory NfcState.error(String msg)   => NfcState(session: NfcSessionState.error, errorMessage: msg);
}
```

**Serviço NFC com extração de payload NDEF:**

```dart
import 'dart:convert';
import 'package:nfc_manager/nfc_manager.dart';

class NfcService {
  Future<bool> isAvailable() async =>
      (await NfcManager.instance.checkAvailability()) == NfcAvailability.enabled;

  Future<void> startReading({
    required void Function(String payload) onTagRead,
    required void Function(String error) onError,
  }) async {
    if (!await isAvailable()) {
      onError('NFC não disponível. Ative nas configurações.');
      return;
    }

    await NfcManager.instance.startSession(
      alertMessageIos: 'Aproxime a tag NFC.',
      onDiscovered: (tag) async {
        try {
          final payload = _extractNdefPayload(tag);
          onTagRead(payload);
          await stopReading(alertMessageIos: 'Leitura concluída.');
        } catch (e) {
          onError(e.toString());
          await stopReading(errorMessageIos: e.toString());
        }
      },
    );
  }

  String _extractNdefPayload(NfcTag tag) {
    final ndef = Ndef.from(tag);
    if (ndef == null) throw Exception('Tag não suporta NDEF.');

    final message = ndef.cachedMessage;
    if (message == null || message.records.isEmpty) throw Exception('Tag NDEF vazia.');

    final record = message.records.first;
    final bytes = record.payload;

    // Text Record
    if (record.typeNameFormat == NdefTypeNameFormat.nfcWellknown &&
        String.fromCharCodes(record.type) == 'T') {
      final langLength = bytes[0] & 0x3F;
      return utf8.decode(bytes.sublist(1 + langLength));
    }

    // URI Record
    if (record.typeNameFormat == NdefTypeNameFormat.nfcWellknown &&
        String.fromCharCodes(record.type) == 'U') {
      const prefixes = ['', 'http://www.', 'https://www.', 'https://', 'http://'];
      final prefix = bytes[0] < prefixes.length ? prefixes[bytes[0]] : '';
      return prefix + utf8.decode(bytes.sublist(1));
    }

    return utf8.decode(bytes);
  }

  Future<void> writeText(String text) async {
    await NfcManager.instance.startSession(
      alertMessageIos: 'Aproxime a tag para gravar.',
      onDiscovered: (tag) async {
        final ndef = Ndef.from(tag);
        if (ndef == null || !ndef.isWritable) throw Exception('Tag não suporta escrita NDEF.');
        await ndef.write(NdefMessage([NdefRecord.createText(text)]));
        await stopReading(alertMessageIos: 'Gravação concluída.');
      },
    );
  }

  Future<void> stopReading({String? alertMessageIos, String? errorMessageIos}) async {
    try {
      await NfcManager.instance.stopSession(
        alertMessageIos: alertMessageIos,
        errorMessageIos: errorMessageIos,
      );
    } catch (_) {}
  }
}
```

---

## 23. Nível 3 — NFC com JSON tipado e ações

**Payload na tag:**

```json
{
  "version": 1,
  "type": "action",
  "action": "ble_command",
  "params": {
    "deviceId": "ESP32-NFC-Lab",
    "command": "LED_ON"
  }
}
```

**Tipos de ação:**

| Ação | Descrição | Parâmetros |
|------|-----------|------------|
| `open_screen` | Navega para uma tela | `screen`, `params` |
| `register_event` | Salva evento no histórico | `label`, `category` |
| `api_call` | Consulta backend com o ID | `endpoint`, `id` |
| `ble_command` | Envia comando para o **ESP32** | `deviceId`, `command` |
| `print_receipt` | Monta e imprime comprovante | `template`, `data` |

**Modelo e parser:**

```dart
class NfcAction {
  final int version;
  final String type;
  final String action;
  final Map<String, dynamic> params;

  const NfcAction({
    required this.version, required this.type,
    required this.action, this.params = const {},
  });

  factory NfcAction.fromJson(Map<String, dynamic> json) => NfcAction(
    version: json['version'] as int? ?? 1,
    type: json['type'] as String,
    action: json['action'] as String,
    params: (json['params'] as Map<String, dynamic>?) ?? {},
  );

  String? get screen   => params['screen'] as String?;
  String? get deviceId => params['deviceId'] as String?;
  String? get command  => params['command'] as String?;
  String? get id       => params['id'] as String?;
}

sealed class ParseResult {}
class ParseSuccess extends ParseResult { final NfcAction action; ParseSuccess(this.action); }
class ParseFailure extends ParseResult { final String message; ParseFailure(this.message); }

class NfcPayloadParser {
  ParseResult parse(String raw) {
    try {
      final json = jsonDecode(raw) as Map<String, dynamic>;
      if (!json.containsKey('action')) return ParseFailure('Campo "action" ausente.');
      if ((json['version'] as int? ?? 0) < 1) return ParseFailure('Versão inválida.');
      return ParseSuccess(NfcAction.fromJson(json));
    } on FormatException {
      return ParseFailure('Payload não é JSON válido.');
    } catch (e) {
      return ParseFailure('Erro ao interpretar payload: $e');
    }
  }
}
```

**Executor de ações (inclui BLE → ESP32):**

```dart
class NfcActionExecutor {
  final GoRouter router;
  final HistoryService historyService;
  final BleService bleService;          // ← se comunica com o ESP32
  final PrinterService printerService;

  const NfcActionExecutor({
    required this.router, required this.historyService,
    required this.bleService, required this.printerService,
  });

  Future<void> execute(NfcAction action) async {
    switch (action.action) {
      case 'open_screen':
        final screen = action.screen;
        if (screen != null) router.push('/$screen');

      case 'register_event':
        await historyService.saveEvent({
          'source': 'nfc', 'action': action.action,
          'params': action.params, 'timestamp': DateTime.now().toIso8601String(),
        });

      case 'ble_command':
        // Envia comando direto para o ESP32
        final deviceId = action.deviceId;
        final command = action.command;
        if (deviceId != null && command != null) {
          await bleService.writeCommand(deviceId: deviceId, command: command);
        }

      case 'print_receipt':
        await printerService.printFromTemplate(
          template: action.params['template'] as String? ?? 'default',
          data: action.params['data'] as Map<String, dynamic>? ?? {},
        );

      default:
        throw Exception('Ação NFC não suportada: ${action.action}');
    }
  }
}
```

---

## 24. Nível 4 — Histórico local com Hive

**Modelo com TypeAdapter:**

```dart
import 'package:hive/hive.dart';

part 'history_item.g.dart';

@HiveType(typeId: 0)
class HistoryItem extends HiveObject {
  @HiveField(0) final String id;
  @HiveField(1) final String source;    // 'nfc' | 'ble' | 'api' | 'print'
  @HiveField(2) final String action;
  @HiveField(3) final String rawPayload;
  @HiveField(4) final DateTime createdAt;
  @HiveField(5) final bool success;
  @HiveField(6) final String? errorMessage;

  HistoryItem({
    required this.id, required this.source, required this.action,
    required this.rawPayload, required this.createdAt,
    required this.success, this.errorMessage,
  });
}
```

**Gerar o TypeAdapter:**

```bash
dart run build_runner build --delete-conflicting-outputs
```

**Serviço de histórico:**

```dart
class HistoryService {
  static const String _boxName = 'history';

  Future<Box<HistoryItem>> _box() => Hive.openBox<HistoryItem>(_boxName);

  Future<void> saveEvent({
    required String source, required String action,
    required String rawPayload, required bool success, String? errorMessage,
  }) async {
    final box = await _box();
    await box.add(HistoryItem(
      id: const Uuid().v4(), source: source, action: action,
      rawPayload: rawPayload, createdAt: DateTime.now(),
      success: success, errorMessage: errorMessage,
    ));
  }

  Future<List<HistoryItem>> getAll() async =>
      (await _box()).values.toList().reversed.toList();

  Future<List<HistoryItem>> getBySource(String source) async =>
      (await getAll()).where((e) => e.source == source).toList();

  Future<void> clear() async => (await _box()).clear();
}
```

**Inicializar no `main.dart`:**

```dart
void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Hive.initFlutter();
  Hive.registerAdapter(HistoryItemAdapter());
  runApp(const MyApp());
}
```

---

## 25. Nível 5 — Bluetooth BLE com ESP32

**Serviço BLE com reconexão e streams:**

```dart
import 'dart:async';
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

class BleService {
  final Map<String, StreamSubscription> _subscriptions = {};

  Stream<List<ScanResult>> get scanResults => FlutterBluePlus.scanResults;

  Future<void> startScan({Duration timeout = const Duration(seconds: 5)}) =>
      FlutterBluePlus.startScan(timeout: timeout);

  Future<void> stopScan() => FlutterBluePlus.stopScan();

  Future<void> connect(BluetoothDevice device) async {
    await device.connect(autoConnect: false);
    _subscriptions[device.remoteId.str] = device.connectionState.listen((state) {
      if (state == BluetoothConnectionState.disconnected) {
        Future.delayed(const Duration(seconds: 3), () {
          if (device.isDisconnected) device.connect(autoConnect: false);
        });
      }
    });
  }

  Future<void> disconnect(BluetoothDevice device) async {
    _subscriptions[device.remoteId.str]?.cancel();
    _subscriptions.remove(device.remoteId.str);
    await device.disconnect();
  }

  Future<void> writeCommand({required String deviceId, required String command}) async {
    final device = FlutterBluePlus.connectedDevices
        .firstWhere((d) => d.remoteId.str == deviceId);
    final services = await device.discoverServices();
    for (final service in services) {
      for (final char in service.characteristics) {
        if (char.properties.write) {
          await char.write(command.codeUnits);
          return;
        }
      }
    }
    throw Exception('Nenhuma Characteristic gravável encontrada.');
  }

  Stream<String> notificationsStream(BluetoothCharacteristic c) async* {
    await c.setNotifyValue(true);
    await for (final bytes in c.onValueReceived) {
      yield String.fromCharCodes(bytes);
    }
  }

  void dispose() {
    for (final sub in _subscriptions.values) { sub.cancel(); }
    _subscriptions.clear();
  }
}
```

**Fluxo completo NFC → BLE → ESP32:**

```
1. Usuário aproxima tag NFC do celular
2. NfcService lê payload JSON da tag
3. NfcPayloadParser interpreta: action = "ble_command"
4. NfcActionExecutor chama BleService.writeCommand()
5. BleService encontra o ESP32 já conectado
6. Envia string "LED_ON" para a Characteristic do ESP32
7. ESP32 recebe via onWrite() e acende o LED
8. ESP32 envia confirmação via notify()
9. Flutter recebe via notificationsStream()
10. HistoryService.saveEvent() registra a operação
```

---

## 26. Nível 6 — NFC + Backend

**Repository com cache offline:**

```dart
class EquipmentRepository {
  final SupabaseClient _supabase;
  static const _cacheBox = 'equipment_cache';

  EquipmentRepository(this._supabase);

  Future<Map<String, dynamic>> getById(String id) async {
    try {
      final response = await _supabase
          .from('equipments').select().eq('id', id).single();
      await _saveToCache(id, response);
      return response;
    } catch (_) {
      final cached = await _loadFromCache(id);
      if (cached != null) return cached;
      rethrow;
    }
  }

  Future<void> _saveToCache(String id, Map<String, dynamic> data) async =>
      (await Hive.openBox(_cacheBox)).put(id, data);

  Future<Map<String, dynamic>?> _loadFromCache(String id) async =>
      (await Hive.openBox(_cacheBox)).get(id) as Map<String, dynamic>?;
}
```

**Fluxo técnico:**

```
Tag NFC lida → App extrai { type, id }
    ↓
Repository.getById(type, id)
    ├── Tenta fetch no Supabase → salva no cache Hive
    └── Falha → carrega do cache Hive
    ↓
App exibe dados reais
    ↓
HistoryService.saveEvent(success/failure)
```

---

## 27. Nível 7 — NFC + Impressora Térmica

**Builder de comprovante ESC/POS:**

```dart
class EscPosBuilder {
  final List<int> _buffer = [];

  EscPosBuilder init()         { _buffer.addAll([0x1B, 0x40]); return this; }
  EscPosBuilder center()       { _buffer.addAll([0x1B, 0x61, 0x01]); return this; }
  EscPosBuilder left()         { _buffer.addAll([0x1B, 0x61, 0x00]); return this; }
  EscPosBuilder bold(bool on)  { _buffer.addAll([0x1B, 0x45, on ? 0x01 : 0x00]); return this; }
  EscPosBuilder doubleSize(bool on) { _buffer.addAll([0x1D, 0x21, on ? 0x11 : 0x00]); return this; }
  EscPosBuilder text(String l) { _buffer.addAll('$l\n'.codeUnits); return this; }
  EscPosBuilder divider()      { _buffer.addAll('${'─' * 32}\n'.codeUnits); return this; }
  EscPosBuilder cut()          { _buffer.addAll([0x1D, 0x56, 0x42, 0x00]); return this; }

  EscPosBuilder row(String label, String value) {
    final space = 32 - label.length - value.length;
    return text('$label${space > 0 ? ' ' * space : ' '}$value');
  }

  List<int> build() => List.unmodifiable(_buffer);
}
```

**Fluxo completo:**

```
Ler NFC → Interpretar ação → Buscar dados (Supabase) →
Salvar histórico (Hive) → Montar comprovante (EscPosBuilder) →
Enviar para impressora Bluetooth
```

---

## 28. Nível 8 — Platform Channel

**Dart:**

```dart
import 'package:flutter/services.dart';

class NativeDeviceService {
  static const _channel = MethodChannel('hardware_lab/device');
  static const _events  = EventChannel('hardware_lab/events');

  Future<int> getBatteryLevel() async =>
      (await _channel.invokeMethod<int>('getBatteryLevel')) ?? 0;

  Future<Map<String, dynamic>> getDeviceInfo() async {
    final result = await _channel.invokeMethod<Map>('getDeviceInfo');
    return Map<String, dynamic>.from(result ?? {});
  }

  Stream<Map<String, dynamic>> nfcTagStream() =>
      _events.receiveBroadcastStream().map((e) => Map<String, dynamic>.from(e as Map));
}
```

**Android Kotlin (`MainActivity.kt`):**

```kotlin
package com.example.flutter_hardware_lab

import android.content.Context
import android.os.BatteryManager
import android.os.Build
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.EventChannel
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    private val METHOD_CHANNEL = "hardware_lab/device"
    private val EVENT_CHANNEL  = "hardware_lab/events"

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)

        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, METHOD_CHANNEL)
            .setMethodCallHandler { call, result ->
                when (call.method) {
                    "getBatteryLevel" -> {
                        val bm = getSystemService(Context.BATTERY_SERVICE) as BatteryManager
                        result.success(bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY))
                    }
                    "getDeviceInfo" -> result.success(mapOf(
                        "model" to Build.MODEL,
                        "manufacturer" to Build.MANUFACTURER,
                        "sdk" to Build.VERSION.SDK_INT,
                        "release" to Build.VERSION.RELEASE,
                    ))
                    else -> result.notImplemented()
                }
            }

        EventChannel(flutterEngine.dartExecutor.binaryMessenger, EVENT_CHANNEL)
            .setStreamHandler(object : EventChannel.StreamHandler {
                private var sink: EventChannel.EventSink? = null
                override fun onListen(args: Any?, events: EventChannel.EventSink?) { sink = events }
                override fun onCancel(args: Any?) { sink = null }
            })
    }
}
```

---

## 29. Projetos sugeridos

| Nível | Projeto | Tecnologias |
|-------|---------|-------------|
| Iniciante | NFC Playground | NFC, leitura/escrita, estados |
| Iniciante | BLE Scanner | Bluetooth BLE, RSSI, reconexão |
| Intermediário | NFC Actions | NFC, JSON tipado, parser, executor |
| Intermediário | Controle de Presença NFC | NFC, backend, Hive, offline |
| Intermediário | App IoT com ESP32 | BLE, ESP32, streams, notificações |
| Avançado | NFC + Impressora Térmica | NFC, BLE, ESC/POS, preview |
| Avançado | Controle de Acesso com API | NFC, backend, autenticação, cache |
| Profissional | GymTag — NFC OS | NFC, BLE, backend, histórico, automação |

### Projeto destaque — GymTag / NFC OS

```
Encostar NFC no aparelho
    ↓
App identifica equipamento (type: gym_machine, id: leg_press_01)
    ↓
Busca ficha no Supabase
    ↓
Exibe nome, músculos trabalhados e vídeo de execução
    ↓
Registra check-in no histórico local e no backend
    ↓
Imprime comprovante de treino (opcional)
    ↓
Envia comando BLE para o ESP32 do aparelho (opcional)
```

**Schema Supabase:**

```sql
create table equipments (
  id            text primary key,
  name          text not null,
  type          text not null,
  description   text,
  video_url     text,
  muscle_groups text[]
);

create table checkins (
  id           uuid default gen_random_uuid() primary key,
  equipment_id text references equipments(id),
  user_id      uuid references auth.users(id),
  created_at   timestamptz default now()
);
```

---

## 30. Cuidados e erros comuns

### Cuidados gerais

1. Nunca grave informações sensíveis em tags NFC (CPF, senha, saldo).
2. Não use a tag para validar identidade — use backend.
3. Sempre trate falhas de leitura NFC e perda de conexão BLE.
4. Teste com dispositivos físicos reais — emulador não suporta NFC/BLE.
5. Valide compatibilidade da impressora antes de estruturar o projeto.
6. iOS possui mais restrições para NFC do que Android.

### Cuidados por tecnologia

**NFC:**
- Sempre encerrar a sessão (`stopSession`) mesmo em caso de erro.
- Verificar `ndef.isWritable` antes de tentar gravar.
- Versionar o payload JSON (`"version": 1`) para compatibilidade futura.
- Tratar tag com payload vazio ou sem suporte a NDEF.

**BLE:**
- Android 12+ requer `BLUETOOTH_SCAN` com flag `neverForLocation`.
- Sempre cancelar `StreamSubscription` no `dispose` da tela.
- Não fazer scan e conexão simultaneamente — pode causar instabilidade.

**ESP32 (firmware):**
- GPIOs 6–11 são internos — nunca use em projetos.
- ADC2 (GPIO 0, 2, 4, 12–15, 25–27) não funciona com Wi-Fi ativo — use ADC1.
- Dimensione corretamente o stack das tasks FreeRTOS.

**Impressora:**
- Algumas impressoras esperam `writeWithoutResponse = true`.
- Enviar bytes em chunks de no máximo 512 bytes.

**Platform Channels:**
- Nunca chamar métodos nativos na thread principal de UI.
- Serializar apenas tipos primitivos e Maps entre Dart e nativo.

### Erros comuns

- Armazenar dados críticos na tag em vez de usar ID + backend.
- Não versionar o payload JSON da tag.
- Ignorar permissões Android (NFC, Bluetooth, Location).
- Não tratar reconexão automática BLE.
- Misturar lógica de UI, leitura NFC e regra de negócio na mesma classe.
- Não encerrar sessão NFC após leitura — impede nova sessão.
- Não testar em dispositivo físico real.

---

## 31. Checklist completo

### ESP32 — Firmware

- [ ] Driver CP2102 instalado e placa reconhecida
- [ ] VS Code + extensão ESP-IDF configurados
- [ ] `set-target esp32` executado
- [ ] Projeto Blink compilado e gravado
- [ ] LED piscando e monitor serial funcionando
- [ ] Firmware BLE como servidor implementado
- [ ] UUIDs de Service e Characteristic definidos
- [ ] Callback `onWrite()` tratando comandos do Flutter
- [ ] `notify()` enviando dados para o Flutter
- [ ] Reconexão automática ao reiniciar advertising

### Flutter Base

- [ ] StatefulWidget e StatelessWidget
- [ ] Async/Await e Streams
- [ ] Tratamento de erros tipado (sealed classes)
- [ ] Permissões Android (manifest + permission_handler)
- [ ] Organização por features
- [ ] Separação entre data, domain e presentation
- [ ] Navegação com go_router

### NFC

- [ ] Validar disponibilidade NFC
- [ ] Iniciar e encerrar sessão corretamente
- [ ] Ler tag — Text Record, URI Record, External Type
- [ ] Extrair payload NDEF com tratamento de encoding
- [ ] Escrever texto, URL e JSON na tag
- [ ] Verificar `isWritable` antes de gravar
- [ ] Interpretar payload com parser validado
- [ ] Executar ação a partir da tag
- [ ] Tratar todos os estados: idle, scanning, done, error
- [ ] Versionar payload com campo `version`

### Hive

- [ ] Inicializar Hive no main.dart
- [ ] Criar TypeAdapter com `@HiveType` e `@HiveField`
- [ ] Gerar adapter com build_runner
- [ ] Registrar adapter antes de `runApp`
- [ ] Salvar, listar, filtrar e atualizar eventos

### Bluetooth BLE

- [ ] Solicitar permissões (BLUETOOTH_SCAN, BLUETOOTH_CONNECT, LOCATION)
- [ ] Fazer scan e listar dispositivos com RSSI
- [ ] Conectar ao ESP32 pelo nome "ESP32-NFC-Lab"
- [ ] Descobrir Services e Characteristics pelos UUIDs
- [ ] Ler dados de Characteristic
- [ ] Escrever comandos em Characteristic
- [ ] Escutar notificações via stream
- [ ] Implementar reconexão automática
- [ ] Cancelar subscriptions no dispose

### Backend

- [ ] Criar tabelas no Supabase
- [ ] Consultar dados por ID da tag
- [ ] Implementar cache local com Hive
- [ ] Tratar erro de rede com fallback para cache
- [ ] Sincronizar eventos offline quando voltar internet

### Impressora Térmica

- [ ] Parear via Bluetooth
- [ ] Implementar EscPosBuilder com formatação
- [ ] Gerar e enviar recibo após leitura NFC
- [ ] Criar preview visual do recibo na tela
- [ ] Tratar falha de conexão e envio por chunks

### Avançado

- [ ] Usar `compute` para parsing pesado em background
- [ ] Criar Isolate manual com SendPort/ReceivePort
- [ ] Criar automação multi-etapa configurável
- [ ] Implementar fluxo completo: NFC → BLE (ESP32) → API → impressão
- [ ] Implementar fluxo offline-first completo

---

# PARTE 4 — Estudo e Carreira

---

## 32. Plano de estudo diário

### Semana 1 — ESP32 Base + Blink

| Dia | Tarefa |
|-----|--------|
| 1 | Instalar driver CP2102, VS Code e extensão ESP-IDF |
| 2 | Configurar ESP-IDF v6.0, criar projeto Blink, gravar e testar |
| 3 | Estudar FreeRTOS: criar duas tasks concorrentes |
| 4 | Estudar GPIO: botão + LED com interrupção |
| 5 | Estudar I2C: conectar sensor BME280, ler temperatura |
| 6 | Implementar firmware BLE como servidor |
| 7 | Testar comunicação BLE com app nRF Connect (celular) |

### Semana 2 — Flutter Base + NFC

| Dia | Tarefa |
|-----|--------|
| 8 | Criar projeto Flutter, estrutura por features, permissões |
| 9 | Instalar `nfc_manager`, criar `NfcService`, validar disponibilidade |
| 10 | Ler primeira tag NFC, extrair payload, exibir estados |
| 11 | Gravar texto, URL e JSON em tags; testar 5 cartões |
| 12 | Criar `NfcAction`, `NfcPayloadParser` validado e executor |
| 13 | Instalar Hive, criar TypeAdapter, salvar histórico |
| 14 | Criar tela de histórico com filtros |

### Semana 3 — BLE Flutter ↔ ESP32

| Dia | Tarefa |
|-----|--------|
| 15 | Instalar `flutter_blue_plus`, solicitar permissões, fazer scan |
| 16 | Conectar ao ESP32, listar Services e Characteristics |
| 17 | Ler dados de Characteristic, escrever comandos para ESP32 |
| 18 | Stream de notificações do ESP32 → Flutter |
| 19 | Reconexão automática e cancelamento de subscriptions |
| 20 | Integrar dados BLE com histórico Hive |
| 21 | Projeto: NFC dispara comando BLE → ESP32 acende LED |

### Semana 4 — Backend, Impressora e Produto

| Dia | Tarefa |
|-----|--------|
| 22 | Criar projeto Supabase, tabelas `equipments` e `checkins` |
| 23 | Tag com ID → consulta Supabase → exibir resultado |
| 24 | Cache offline com Hive, fallback e sincronização |
| 25 | Criar `EscPosBuilder`, montar comprovante a partir de NFC |
| 26 | Parear impressora Bluetooth, enviar texto de teste |
| 27 | Fluxo completo: NFC → backend → histórico → preview → impressão |
| 28 | Fluxo completo: NFC → BLE → ESP32 → API → impressão |

### Semana 5 — Avançado

| Dia | Tarefa |
|-----|--------|
| 29 | Criar MethodChannel (bateria + info do dispositivo) |
| 30 | Criar EventChannel para stream nativo contínuo |
| 31 | Usar `compute` para parsing de JSON pesado em background |
| 32 | Criar automação configurável acionada por NFC |
| 33 | Revisão geral de arquitetura e separação de camadas |
| 34 | Documentar e versionar projeto final |
| 35 | Escrever README do produto com prints, vídeo e arquitetura |

> **Regra prática:** a cada nova tecnologia, adicione uma feature isolada ao mesmo app em vez de criar projetos separados. Ao final você terá um projeto real, coeso e portfólio-ready.

---

## 33. Onde estudar sobre sua placa

> ⚠️ **Importante:** Sua placa é um clone compatível com o ESP32-WROOM-32, mas o chip interno **ESP32-D0WDQ6 é idêntico ao original**. Todo tutorial feito para ESP32-WROOM-32 funciona 100% na sua placa.

### 🇧🇷 Português — Comece por aqui

| Site | URL | O que tem |
|------|-----|-----------|
| **MakerHero** | https://makerhero.com/blog | Maior acervo BR, projetos práticos com esquemas |
| **Eletrogate Blog** | https://blog.eletrogate.com | Tutoriais passo a passo, conteúdo WROOM-32 |
| **Usinainfo Blog** | https://usinainfo.com.br/blog/esp32 | GPIO, PWM, sensores, Wi-Fi e LoRa |
| **RoboCore Tutoriais** | https://robocore.net/tutoriais | Projetos completos com código explicado |

### 🌍 Inglês — Quando quiser aprofundar

| Site | URL | O que tem |
|------|-----|-----------|
| **Random Nerd Tutorials** | https://randomnerdtutorials.com/projects-esp32 | Maior referência mundial — 250+ projetos |
| **ESP32IO** | https://esp32io.com | Iniciantes: sensores, conexão, código linha a linha |
| **Espressif Developer Portal** | https://developer.espressif.com | Artigos técnicos e workshops oficiais |
| **Fórum esp32.com** | https://esp32.com | Fórum oficial para dúvidas e bugs |

### 📖 Documentação oficial

| Documento | URL |
|-----------|-----|
| ESP-IDF Programming Guide | https://docs.espressif.com/projects/esp-idf/en/stable/esp32 |
| DevKitC V4 User Guide + Pinout | https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html |
| API de GPIO | https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/gpio.html |
| API de Wi-Fi | https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/network/esp_wifi.html |
| API de FreeRTOS | https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/system/freertos_idf.html |
| API de BLE | https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/bluetooth/esp_gatts.html |

### 🗺️ Ordem de estudo recomendada

```
1. MakerHero ou Eletrogate (PT)  →  projetos simples em português
2. Usinainfo Blog (PT)           →  GPIO, PWM, sensores
3. Random Nerd Tutorials (EN)    →  projetos variados com qualquer sensor
4. Documentação ESP-IDF (EN)     →  SDK profissional
5. Fórum esp32.com (EN)          →  dúvidas específicas de hardware
```

---

> **Documentação de referência:**  
> 📖 ESP-IDF: https://docs.espressif.com/projects/esp-idf/en/stable/esp32/  
> 📖 DevKitC: https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html  
> 📖 Flutter BLE: https://pub.dev/packages/flutter_blue_plus  
> 📖 Flutter NFC: https://pub.dev/packages/nfc_manager  
> 📖 Supabase Flutter: https://supabase.com/docs/reference/dart/introduction

---

*Guia unificado — ESP32-WROOM-32 · Chip D0WDQ6 · CP2102 · ESP-IDF v6.0 · Flutter + NFC + BLE*
