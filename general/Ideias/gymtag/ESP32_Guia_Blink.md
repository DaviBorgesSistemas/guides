# 🔌 ESP32 DevKit — Do Zero ao Blink LED

> **Placa:** ESP32-WROOM-32 · Chip ESP32-D0WDQ6 · USB-TTL CP2102  
> **IDE:** VS Code + Extensão ESP-IDF  
> **SO coberto:** Windows 10/11, Linux (Ubuntu/Debian), macOS

---

## Índice

1. [O que você vai precisar](#1-o-que-você-vai-precisar)
2. [Conexão física da placa ao PC](#2-conexão-física-da-placa-ao-pc)
3. [Verificar reconhecimento da placa](#3-verificar-reconhecimento-da-placa)
4. [Instalar o Driver CP2102](#4-instalar-o-driver-cp2102)
5. [Instalar o VS Code](#5-instalar-o-vs-code)
6. [Instalar a extensão ESP-IDF no VS Code](#6-instalar-a-extensão-esp-idf-no-vs-code)
7. [Configurar o ESP-IDF (setup completo)](#7-configurar-o-esp-idf-setup-completo)
8. [Criar o projeto Blink](#8-criar-o-projeto-blink)
9. [Entender o código Blink](#9-entender-o-código-blink)
10. [Compilar o projeto](#10-compilar-o-projeto)
11. [Gravar na placa (Flash)](#11-gravar-na-placa-flash)
12. [Monitorar a saída serial](#12-monitorar-a-saída-serial)
13. [Resultado esperado](#13-resultado-esperado)
14. [Problemas comuns e soluções](#14-problemas-comuns-e-soluções)
15. [Próximos passos](#15-próximos-passos)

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

4. O **LED vermelho de energia** (5V Power LED) deve acender imediatamente. Se não acender, o cabo é de carga apenas ou a porta USB está sem energia.

```
                    ┌─────────────────────┐
                    │   ESP32-WROOM-32    │
                    │  ┌──────────────┐   │
                    │  │  ESP-32      │   │
                    │  │  WiFi+BT     │   │
                    │  └──────────────┘   │
                    │                     │
                    │  [BOOT]      [EN]   │
                    │      [Micro-USB]    │
                    └──────────┬──────────┘
                               │ Cabo Micro-USB
                               │
                    ┌──────────┴──────────┐
                    │        PC           │
                    └─────────────────────┘
```

> 💡 **Alimentação:** A placa é alimentada pelo próprio USB. Não conecte nenhuma outra fonte de alimentação simultaneamente (5V nos pinos ou 3V3 nos pinos). Uma única fonte por vez.

---

## 3. Verificar reconhecimento da placa

Antes de instalar qualquer software, confirme se o sistema operacional reconheceu a placa.

### Windows

1. Clique com botão direito em **"Este Computador"** → **"Gerenciar"**
2. Vá em **"Gerenciador de Dispositivos"**
3. Procure em **"Portas (COM e LPT)"**
4. Deve aparecer: **Silicon Labs CP210x USB to UART Bridge (COM X)**

Se aparecer com símbolo de erro (⚠️) ou não aparecer, vá para o passo 4 (instalar driver).

### Linux

Abra o terminal e execute:

```bash
ls /dev/ttyUSB*
```

Deve aparecer `/dev/ttyUSB0`. Se não aparecer:

```bash
dmesg | grep tty
```

Procure por mensagens como `cp210x converter now attached to ttyUSB0`.

### macOS

Abra o terminal e execute:

```bash
ls /dev/cu.*
```

Deve aparecer `/dev/cu.usbserial-0001` ou similar.

---

## 4. Instalar o Driver CP2102

Sua placa usa o chip **CP2102** da Silicon Labs.

### Windows 10/11

O Windows 10/11 geralmente instala o driver automaticamente. Mas se não reconheceu:

1. Acesse: [https://www.silabs.com/developers/usb-to-uart-bridge-vcp-drivers](https://www.silabs.com/developers/usb-to-uart-bridge-vcp-drivers)
2. Clique em **"Downloads"**
3. Baixe **"CP210x Windows Drivers"**
4. Extraia o zip e execute `CP210xVCPInstaller_x64.exe` (64-bit)
5. Siga o assistente de instalação
6. Desconecte e reconecte o cabo USB
7. Verifique novamente no Gerenciador de Dispositivos

### Linux (Ubuntu/Debian)

O kernel Linux já inclui o driver cp210x nativamente. Apenas adicione seu usuário ao grupo `dialout` para ter permissão de acesso:

```bash
sudo usermod -aG dialout $USER
```

> ⚠️ Faça logout e login novamente após esse comando para o grupo ser aplicado.

### macOS

O macOS Ventura (13+) inclui o driver nativamente. Para versões anteriores:

1. Acesse: [https://www.silabs.com/developers/usb-to-uart-bridge-vcp-drivers](https://www.silabs.com/developers/usb-to-uart-bridge-vcp-drivers)
2. Baixe **"CP210x VCP Mac OSX Driver"**
3. Instale o `.dmg`
4. Vá em **Preferências do Sistema → Segurança e Privacidade** e permita o driver

---

## 5. Instalar o VS Code

1. Acesse [https://code.visualstudio.com](https://code.visualstudio.com)
2. Baixe a versão para seu sistema operacional
3. Instale normalmente (Next → Next → Install)
4. Abra o VS Code após a instalação

---

## 6. Instalar a extensão ESP-IDF no VS Code

1. No VS Code, clique no ícone de **Extensões** na barra lateral esquerda (ou `Ctrl+Shift+X`)
2. Na barra de busca, digite: `ESP-IDF`
3. Localize **"ESP-IDF"** publicada por **Espressif Systems**
4. Clique em **"Install"**
5. Aguarde a instalação (pode levar 1–2 minutos)

Após instalar, aparecerá um ícone da Espressif na barra lateral esquerda (ícone azul com "E").

---

## 7. Configurar o ESP-IDF (setup completo)

Esta é a etapa mais importante e demorada (~10–30 minutos dependendo da internet).

### Abrir o setup

1. Pressione `Ctrl+Shift+P` para abrir a paleta de comandos
2. Digite: `ESP-IDF: Configure ESP-IDF Extension`
3. Selecione a opção que aparecer

### Tela de configuração

Você verá uma tela com opções de instalação. Escolha:

**→ "EXPRESS" (recomendado para iniciantes)**

Isso configura tudo automaticamente.

### Configurações na tela Express

| Campo | Valor recomendado |
|-------|-------------------|
| Select ESP-IDF version | **v6.0 (release version)** |
| Enter ESP-IDF container directory | Deixe o padrão |
| Enter ESP-IDF Tools directory | Deixe o padrão |

Clique em **"Install"**.

### O que acontece durante a instalação

O VS Code irá baixar e instalar automaticamente:

- ESP-IDF v6.0 (framework completo)
- Toolchain Xtensa (compilador para ESP32)
- CMake e Ninja (ferramentas de build)
- Python e dependências
- OpenOCD (depuração)

> ⏱️ Aguarde até aparecer a mensagem **"ESP-IDF Tools have been set up successfully"** na barra inferior do VS Code (pode demorar de 5 a 20 minutos).

### Verificar instalação bem-sucedida

Na barra inferior do VS Code você deve ver:

```
ESP-IDF v6.0  |  esp32  |  COM3 (ou /dev/ttyUSB0)
```

---

## 8. Criar o projeto Blink

### Usar o exemplo oficial

1. Pressione `Ctrl+Shift+P`
2. Digite: `ESP-IDF: Show Examples Projects`
3. Selecione **"Use current ESP-IDF (/caminho/do/idf)"**
4. Na lista de exemplos, procure por **"blink"** (está em `get-started/blink`)
5. Clique em **"Create project using example blink"**
6. Escolha uma pasta para salvar o projeto (ex: `C:\projetos\blink` ou `~/projetos/blink`)
7. Clique em **"Select folder"**

O VS Code abrirá o projeto automaticamente com todos os arquivos.

### Estrutura do projeto criado

```
blink/
├── CMakeLists.txt          ← configuração do build
├── README.md               ← documentação do exemplo
├── sdkconfig               ← configurações (gerado após build)
└── main/
    ├── CMakeLists.txt
    └── blink_example_main.c  ← código principal
```

---

## 9. Entender o código Blink

Abra o arquivo `main/blink_example_main.c`. O código é este:

```c
#include <stdio.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/gpio.h"
#include "esp_log.h"
#include "sdkconfig.h"

static const char *TAG = "example";

/* Pino do LED — GPIO2 na maioria das placas ESP32-WROOM-32 */
#define BLINK_GPIO CONFIG_BLINK_GPIO

static uint8_t s_led_state = 0;

static void blink_led(void)
{
    /* Liga ou desliga o LED conforme estado atual */
    gpio_set_level(BLINK_GPIO, s_led_state);
}

static void configure_led(void)
{
    ESP_LOGI(TAG, "Configurando LED no GPIO%d!", BLINK_GPIO);

    /* Zera a configuração do GPIO */
    gpio_reset_pin(BLINK_GPIO);

    /* Define o GPIO como saída */
    gpio_set_direction(BLINK_GPIO, GPIO_MODE_OUTPUT);
}

void app_main(void)
{
    /* Configura o GPIO do LED */
    configure_led();

    while (1) {
        ESP_LOGI(TAG, "Acendendo o LED!");
        s_led_state = 1;
        blink_led();

        /* Aguarda 1 segundo (1000ms) */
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
| `gpio_set_level(pino, 1)` | Liga o LED (nível alto = 3,3V) |
| `gpio_set_level(pino, 0)` | Desliga o LED (nível baixo = 0V) |
| `vTaskDelay(...)` | Pausa sem travar outros processos |
| `portTICK_PERIOD_MS` | Converte milissegundos em ticks do RTOS |
| `ESP_LOGI(TAG, ...)` | Imprime log colorido no monitor serial |

### Verificar qual GPIO está configurado

Pressione `Ctrl+Shift+P` → `ESP-IDF: SDK Configuration Editor (Menuconfig)`

Procure por **"Blink LED GPIO number"**. O padrão é **GPIO 2**, que é o LED embutido da sua placa.

> 💡 O GPIO2 é o LED onboard azul da maioria dos ESP32-WROOM-32. Se o seu LED não piscar no GPIO2, tente GPIO4.

---

## 10. Compilar o projeto

### Pelo VS Code (recomendado)

1. Confirme na barra inferior que o target está como **`esp32`**
   - Se não estiver, clique onde mostra o target atual e selecione `esp32`
2. Pressione `Ctrl+Shift+P` → `ESP-IDF: Build your project`
   - Ou clique no ícone de **"chave"** (🔨) na barra inferior do VS Code

### Pelo terminal integrado

`Ctrl+`` ` para abrir o terminal e execute:

```bash
idf.py set-target esp32
idf.py build
```

### O que acontece durante o build

```
Running cmake in directory: .../blink/build
...
Compiling: main/blink_example_main.c
Linking: blink.elf
...
Project build complete. To flash, run:
  idf.py -p (PORT) flash
```

> ✅ O build foi bem-sucedido quando aparecer **"Project build complete"** e o tamanho do binário gerado.

### Exemplo de saída de build bem-sucedida

```
Binary size: 180320 bytes
Flash: 4MB, Partition: factory (1MB)

Build successful!
```

---

## 11. Gravar na placa (Flash)

### Selecionar a porta serial

1. Clique na porta serial exibida na **barra inferior do VS Code**
   - Windows: aparece como `COM3`, `COM4`, etc.
   - Linux: aparece como `/dev/ttyUSB0`
   - macOS: aparece como `/dev/cu.usbserial-0001`
2. Selecione a porta correta na lista

> Se não aparecer nenhuma porta, a placa não foi reconhecida. Volte ao passo 3 e 4.

### Gravar pelo VS Code

Pressione `Ctrl+Shift+P` → `ESP-IDF: Flash your project`

Ou clique no ícone de **"raio"** (⚡) na barra inferior.

### Gravar pelo terminal

```bash
idf.py -p COM3 flash        # Windows
idf.py -p /dev/ttyUSB0 flash # Linux/macOS
```

### O que acontece durante o flash

```
Connecting........_____
Chip is ESP32-D0WDQ6 (revision 1)
Features: WiFi, BT, Dual Core, 240MHz, VRef calibration in efuse, Coding Scheme None
Crystal is 40MHz
MAC: xx:xx:xx:xx:xx:xx
Uploading stub...
Running stub...
Stub running...
Changing baud rate to 460800
Changed.
Configuring flash size...
Auto-detected Flash size: 4MB
Compressed 4096 bytes to 3089...
Writing at 0x00001000... (100 %)
...
Hash of data verified.
Leaving...
Hard resetting via RTS pin...
```

> ✅ Flash bem-sucedido quando aparecer **"Hard resetting via RTS pin..."** — isso reinicia a placa automaticamente com o novo firmware.

### Se o flash travar em "Connecting..."

Sua placa tem download automático, mas se travar:

1. Mantenha pressionado o botão **BOOT** na placa
2. Pressione e solte o botão **EN** uma vez
3. Solte o botão **BOOT**
4. O flash continuará automaticamente

---

## 12. Monitorar a saída serial

Após o flash, abra o monitor serial para ver as mensagens do ESP32.

### Pelo VS Code

Pressione `Ctrl+Shift+P` → `ESP-IDF: Monitor your device`

Ou clique no ícone de **"monitor"** (🖥️) na barra inferior.

### Pelo terminal

```bash
idf.py -p COM3 monitor        # Windows
idf.py -p /dev/ttyUSB0 monitor # Linux/macOS
```

### Flash + Monitor em um comando só

```bash
idf.py -p COM3 flash monitor
```

### Saída esperada no monitor

```
I (0) boot: ESP-IDF v6.0 2nd stage bootloader
I (0) boot: compile time 10:23:45
I (0) boot: chip revision: v1.0
I (0) boot.esp32: SPI Speed      : 40MHz
I (0) boot.esp32: SPI Mode       : DIO
I (0) boot.esp32: SPI Flash Size : 4MB
I (298) boot: Loaded app from partition at offset 0x10000
I (299) heap_init: Initializing. RAM available for dynamic alloc:
I (306) heap_init: At 3FFAE6E0 len 00001920 (6 KiB): DRAM
I (312) heap_init: At 3FFB2918 len 0002D6E8 (181 KiB): DRAM
...
I (XXX) example: Configurando LED no GPIO2!
I (XXX) example: Acendendo o LED!
I (XXX) example: Apagando o LED!
I (XXX) example: Acendendo o LED!
I (XXX) example: Apagando o LED!
```

> Para sair do monitor: pressione `Ctrl+]`

---

## 13. Resultado esperado

Se tudo correu bem:

| O que observar | O que deve acontecer |
|----------------|----------------------|
| LED onboard (GPIO2) | Pisca em intervalos de 1 segundo |
| Monitor serial | Imprime "Acendendo o LED!" e "Apagando o LED!" alternadamente |
| Placa | Não esquenta, não reinicia sozinha |

```
          1s           1s           1s
LED:  ▓▓▓▓▓░░░░░▓▓▓▓▓░░░░░▓▓▓▓▓░░░░░
       LIGADO  DESLIGADO  ...
```

---

## 14. Problemas comuns e soluções

### ❌ Placa não aparece no Gerenciador de Dispositivos

| Causa provável | Solução |
|----------------|---------|
| Cabo sem dados | Trocar por cabo Micro-USB com dados |
| Driver não instalado | Instalar CP210x driver (passo 4) |
| Porta USB com problema | Tentar outra porta USB do PC |

### ❌ Flash trava em "Connecting..."

| Causa provável | Solução |
|----------------|---------|
| Modo normal ativo | Segurar BOOT, pressionar EN, soltar BOOT |
| Porta COM errada | Verificar Gerenciador de Dispositivos |
| Velocidade errada | Tentar `idf.py -p COM3 -b 115200 flash` |

### ❌ LED não pisca após flash bem-sucedido

| Causa provável | Solução |
|----------------|---------|
| GPIO errado | Verificar no Menuconfig: `BLINK_GPIO` |
| LED no GPIO4 | Mudar `CONFIG_BLINK_GPIO` para 4 no menuconfig |
| Placa não reiniciou | Pressionar botão EN uma vez |

### ❌ Build falha com erro de CMake

```
-- IDF_PATH: /home/user/esp/esp-idf (expected: /home/user/esp/v6.0/esp-idf)
```

Solução: `Ctrl+Shift+P` → `ESP-IDF: Configure ESP-IDF Extension` e refaça o setup apontando para o diretório correto.

### ❌ Python não encontrado durante setup

- Windows: instale Python 3.x em [python.org](https://python.org) e marque "Add to PATH"
- Linux: `sudo apt install python3 python3-pip python3-venv`
- macOS: `brew install python3`

### ❌ Monitor serial mostra caracteres estranhos

O baud rate padrão do ESP-IDF é **115200**. Verifique se o monitor está configurado para essa velocidade:

```bash
idf.py -p COM3 -b 115200 monitor
```

---

## 15. Próximos passos

Agora que o Blink funciona, você pode evoluir:

### Modificar o período do blink

No menuconfig (`Ctrl+Shift+P` → `ESP-IDF: SDK Configuration Editor`), procure **"Blink period in ms"** e altere o valor. Faça build e flash novamente.

### Modificar direto no código

```c
// Mudar de 1000ms para 200ms (piscar mais rápido)
vTaskDelay(200 / portTICK_PERIOD_MS);
```

### Adicionar log personalizado

```c
ESP_LOGW(TAG, "Este é um aviso!");   // amarelo
ESP_LOGE(TAG, "Este é um erro!");    // vermelho
ESP_LOGI(TAG, "Este é info!");       // verde
```

### Próximos projetos sugeridos

| Projeto | Conceito aprendido |
|---------|-------------------|
| Botão + LED | Leitura de GPIO input, debounce |
| Serial Echo | UART, comunicação bidirecional |
| Sensor DHT22 | I2C, bibliotecas externas |
| Servidor Web simples | Wi-Fi station, HTTP server |
| MQTT publisher | Protocolo IoT, broker, tópicos |

---

> **Documentação oficial de referência:**  
> 📖 ESP-IDF: https://docs.espressif.com/projects/esp-idf/en/stable/esp32/  
> 📖 DevKitC: https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html  
> 📖 GPIO API: https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/gpio.html

---

*Guia gerado para ESP32-WROOM-32 · Chip D0WDQ6 · CP2102 · ESP-IDF v6.0*
