# ESP32 + Flutter + NFC — Guia Completo

> **Hardware:** ESP32-WROOM-32 · Chip D0WDQ6 · CP2102  
> **Firmware:** Arduino IDE (framework Arduino para ESP32)  
> **App:** Flutter + NFC + BLE + Supabase  
> **Objetivo:** do zero ao produto IoT real — firmware, app e integração completa

> 💡 **Decisão de caminho:** este guia usa a **Arduino IDE** como ferramenta principal de firmware — mais simples de instalar e iterar. O caminho profissional com **VS Code + ESP-IDF** fica documentado como alternativa avançada na [Parte 1B](#parte-1b--avançado-opcional-vs-code--esp-idf), para quando fizer sentido migrar.

---

## Índice

**Parte 1 — ESP32: Hardware e Firmware (Arduino IDE)**
1. [O que você vai precisar](#1-o-que-você-vai-precisar)
2. [Conexão física da placa ao PC](#2-conexão-física-da-placa-ao-pc)
3. [Verificar reconhecimento da placa](#3-verificar-reconhecimento-da-placa)
4. [Instalar o Driver CP2102](#4-instalar-o-driver-cp2102)
5. [Instalar e configurar a Arduino IDE](#5-instalar-e-configurar-a-arduino-ide)
6. [Testar com o Blink](#6-testar-com-o-blink)
7. [Confirmar no Monitor Serial](#7-confirmar-no-monitor-serial)
8. [Resultado esperado](#8-resultado-esperado)
9. [Problemas comuns e soluções](#9-problemas-comuns-e-soluções)

**Parte 1B — Avançado (opcional): VS Code + ESP-IDF**
10. [Quando vale migrar para ESP-IDF](#10-quando-vale-migrar-para-esp-idf)
11. [Instalar o VS Code](#11-instalar-o-vs-code)
12. [Instalar a extensão ESP-IDF no VS Code](#12-instalar-a-extensão-esp-idf-no-vs-code)
13. [Configurar o ESP-IDF](#13-configurar-o-esp-idf-setup-completo)
14. [Criar e gravar o projeto Blink (ESP-IDF)](#14-criar-e-gravar-o-projeto-blink-esp-idf)

**Parte 2 — ESP32 como Dispositivo BLE**
15. [ESP32 como servidor BLE para Flutter](#15-esp32-como-servidor-ble-para-flutter)

**Parte 2B — ESP32 com Wi-Fi**
16. [ESP32 como servidor Wi-Fi (HTTP REST)](#16-esp32-como-servidor-wi-fi-http-rest)
16.1. [ESP32 com Wi-Fi + BLE simultâneos](#161-esp32-com-wi-fi--ble-simultâneos)

**Parte 3 — Flutter + NFC + BLE**
17. [Visão geral do app](#17-visão-geral-do-app)
18. [Conceitos e tecnologias](#18-conceitos-e-tecnologias)
19. [Arquitetura recomendada](#19-arquitetura-recomendada)
20. [Stack recomendada](#20-stack-recomendada)
21. [Hardware necessário](#21-hardware-necessário)
22. [Base Flutter para hardware (setup inicial)](#22-base-flutter-para-hardware-setup-inicial)
23. [Nível 1 — NFC Playground](#23-nível-1--nfc-playground)
24. [Nível 2 — Bluetooth BLE com ESP32](#24-nível-2--bluetooth-ble-com-esp32)
25. [Nível 3 — NFC + Backend](#25-nível-3--nfc--backend)
26. [Nível 4 — NFC + Impressora Térmica](#26-nível-4--nfc--impressora-térmica)
26.1. [Impressora térmica ESC/POS vs "cat printer" — qual comprar](#261-impressora-térmica-escpos-vs-cat-printer--qual-comprar)
26.2. [Alternativa: adaptando o Nível 4 para uma cat printer](#262-alternativa-adaptando-o-nível-4-para-uma-cat-printer)
26.3. [Estado no projeto atual (`DeviceHub`) — impressora MPT-II-GZP / `MY-7779`](#263-estado-no-projeto-atual-devicehub--impressora-mpt-ii-gzp--my-7779)
27. [Nível 5 — NFC com JSON tipado e ações](#27-nível-5--nfc-com-json-tipado-e-ações)
28. [Nível 6 — Histórico local com Hive](#28-nível-6--histórico-local-com-hive)
29. [Nível 7 — Platform Channel](#29-nível-7--platform-channel)
29.1. [Nível 8 — Sensores do Dispositivo](#291-nível-8--sensores-do-dispositivo)
30. [Estrutura de dados — Hive + Supabase](#30-estrutura-de-dados--hive--supabase)
31. [Projetos sugeridos](#31-projetos-sugeridos)
32. [Cuidados e erros comuns](#32-cuidados-e-erros-comuns)
33. [Checklist completo](#33-checklist-completo)

**Parte 4 — Estudo e Carreira**
34. [Plano de estudo diário](#34-plano-de-estudo-diário)
35. [Onde estudar sobre sua placa](#35-onde-estudar-sobre-sua-placa)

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

### 1.1 Especificações reais da sua placa (lidas via sketch de diagnóstico)

| Item | Valor |
|------|-------|
| Modelo do chip (Arduino API) | **ESP32-D0WD-V3** |
| Revisão do chip | 301 (v3.0) |
| Núcleos | 2 (dual-core) |
| Frequência CPU | 240 MHz |
| Frequência XTAL | 40 MHz |
| Wi-Fi | Sim |
| Bluetooth Classic | Sim |
| BLE | Sim |
| Flash embutida | Não — flash externa (SPI) |
| PSRAM | Não possui (0 bytes) |
| Chip ID (eFuse MAC) | `8CC1E2D8CBB0` |
| SDK version | v5.5.5 |
| Arduino core version | 3.3.11 |
| Temperatura interna (no momento da leitura) | 38.9 °C |

> 💡 **D0WD-V3 vs D0WDQ6:** o guia no topo cita "Chip D0WDQ6" como referência genérica de ESP32-WROOM-32, mas a leitura real via `ESP.getChipModel()` mostrou **ESP32-D0WD-V3** — é a revisão 3 do mesmo chip (mais recente, com correções de silício em relação à v0/v1). Sem PSRAM embutida, então não use bibliotecas que dependem de PSRAM.

**Armazenamento (Flash 4 MB) — tabela de partições:**

| Partição | Tipo/Sub | Offset | Tamanho |
|----------|----------|--------|---------|
| `nvs` | 1/2 | `0x009000` | 20 KB |
| `otadata` | 1/0 | `0x00E000` | 8 KB |
| `app0` | 0/16 | `0x010000` | 1280 KB |
| `app1` | 0/17 | `0x150000` | 1280 KB |
| `spiffs` | 1/130 | `0x290000` | 1408 KB |
| `coredump` | 1/3 | `0x3F0000` | 64 KB |

> 💡 Esquema com **duas partições de app** (`app0`/`app1`) — indica suporte a **OTA (Over-The-Air update)** de fábrica. Espaço livre para sketch/OTA: ~1280 KB por slot.

**RAM (heap):**

| Métrica | Valor |
|---------|-------|
| Heap total | 370.216 bytes (~361 KB) |
| Heap livre (no momento da leitura) | 323.440 bytes (~316 KB) |
| Menor heap livre já registrado | 291.712 bytes |
| Maior bloco alocável | 110.580 bytes |

> ⚠️ **Sem PSRAM:** buffers grandes (ex.: imagens, payloads NFC muito grandes, filas BLE extensas) precisam caber nesse heap de ~316 KB livres. Para os projetos deste guia (BLE simples + NFC + JSON pequeno) é mais do que suficiente — só vale monitorar se migrar para algo com processamento pesado.

**Sketch de diagnóstico usado (referência, caso queira rodar de novo ou em outra placa):**

```cpp
void setup() {
  Serial.begin(115200);
  delay(1000);

  Serial.println("\n===== INFORMAÇÕES DO CHIP =====");
  Serial.printf("Modelo (Arduino API): %s\n", ESP.getChipModel());
  Serial.printf("Revisão do chip: %d\n", ESP.getChipRevision());
  Serial.printf("Núcleos (cores): %d\n", ESP.getChipCores());
  Serial.printf("Frequência CPU: %d MHz\n", ESP.getCpuFreqMHz());
  Serial.printf("Chip ID (eFuse MAC): %012llX\n", ESP.getEfuseMac());
  Serial.printf("Tamanho da Flash: %d bytes\n", ESP.getFlashChipSize());
  Serial.printf("Heap livre: %d bytes\n", ESP.getFreeHeap());
  Serial.printf("SDK version: %s\n", ESP.getSdkVersion());
  Serial.printf("Temperatura interna: %.1f °C\n", temperatureRead());
}

void loop() {}
```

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

> ⚠️ **O link antigo `silabs.com/developers/...` mudou e hoje dá erro 404.** Use o link atual abaixo.

1. Acesse: https://www.silabs.com/software-and-tools/usb-to-uart-bridge-vcp-drivers
2. Na aba **"Downloads"**, baixe **"CP210x Windows Drivers"** (ou "CP210x Universal Windows Driver")
3. Extraia o `.zip` e execute `CP210xVCPInstaller_x64.exe` **como Administrador**
4. Siga o assistente até finalizar
5. Desconecte e reconecte o cabo USB

### ⚠️ Se o driver aparecer com um ícone de alerta amarelo (triângulo) no Gerenciador de Dispositivos

Isso significa que o Windows detectou o chip, mas o driver não está funcionando corretamente. Resolva assim:

1. Clique com botão direito no dispositivo com o alerta → **"Desinstalar dispositivo"**
2. Marque **"Excluir o software do driver para este dispositivo"** (se aparecer essa opção) e confirme
3. Desconecte o cabo USB
4. Reinstale o driver seguindo os passos acima (de preferência reiniciando o PC depois)
5. Reconecte o cabo e confira no Gerenciador de Dispositivos: deve aparecer **"Silicon Labs CP210x USB to UART Bridge (COM X)"** sem nenhum ícone de alerta

> 💡 **Portas extras "Serial Padrão por link Bluetooth" (ex: COM3, COM5):** são portas virtuais do Bluetooth do próprio Windows — não têm relação com o ESP32. Ignore-as; a porta que importa é a que mostra explicitamente **"Silicon Labs CP210x"**.

### Linux (Ubuntu/Debian)

Driver já incluído no kernel. Apenas adicione seu usuário ao grupo `dialout`:

```bash
sudo usermod -aG dialout $USER
# Faça logout e login novamente
```

### macOS

macOS Ventura (13+) já inclui o driver nativamente. Para versões anteriores, baixe em silabs.com e instale o `.dmg`. Após instalar, vá em **Preferências do Sistema → Segurança e Privacidade** e permita o driver.

---

## 5. Instalar e configurar a Arduino IDE

### 5.1 Instalar o Arduino IDE

1. Acesse https://www.arduino.cc/en/software
2. Baixe e instale a versão para o seu sistema operacional
3. Abra o Arduino IDE

### 5.2 Adicionar o Board Manager URL do ESP32

1. Vá em **Arquivo → Preferências** (`Ctrl+,`)
2. Na aba **Settings**, **role a janela para baixo** até o campo **"Additional boards manager URLs"** (às vezes fica cortado — role ou maximize a janela)
3. Cole a URL abaixo:

```
https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
```

4. Clique em **OK**

### 5.3 Instalar o pacote da placa ESP32

1. Abra o **Gerenciador de Placas** (ícone de placas na barra lateral esquerda, ou `Ferramentas → Placa → Gerenciador de Placas`)
2. Busque por `esp32`
3. Vão aparecer **dois pacotes parecidos** — instale o certo:

| Pacote | O que é | Instalar? |
|--------|---------|-----------|
| **esp32** por *Espressif Systems* | Pacote oficial do fabricante do chip; inclui ESP32 Dev Board, ESP32-C3, ESP32-C5 etc. | ✅ **Sim, é este** |
| Arduino ESP32 Boards por *Arduino* | Distribuição alternativa, focada só no Arduino Nano ESP32 | ❌ Não precisa |

4. Clique em **Instalar** no pacote **"esp32 por Espressif Systems"** e aguarde (pode levar alguns minutos, baixa bastante coisa)

### 5.4 Selecionar a placa e a porta

1. Clique no seletor de placa no topo (onde aparece "Select Board" ou "Unknown")
2. Clique em **"Select other board and port..."**
3. Em **BOARDS**, busque e selecione: **`ESP32 Dev Module`**
4. Em **PORTS**, selecione a porta com **"Silicon Labs CP210x"** / **"CP210x USB to UART Bridge"** (ex: COM6) — não confunda com as portas "Serial Padrão por link Bluetooth"
5. Clique **OK**

Na barra superior deve aparecer algo como **"ESP32 Dev Module" — COM6**, sem mais "Unknown".

---

## 6. Testar com o Blink

1. Vá em **Arquivo → Exemplos → 01.Basics → Blink**
2. **Importante:** o exemplo padrão usa `LED_BUILTIN`, que **não existe** nessa placa e vai gerar o erro `'LED_BUILTIN' was not declared in this scope`. Substitua todo o código por este, usando o **GPIO 2** (pino do LED onboard na maioria das ESP32-WROOM-32):

```cpp
void setup() {
  Serial.begin(115200);
  pinMode(2, OUTPUT);
}

void loop() {
  digitalWrite(2, HIGH);
  Serial.println("LED ON");
  delay(1000);
  digitalWrite(2, LOW);
  Serial.println("LED OFF");
  delay(1000);
}
```

3. Clique em **Upload** (seta →, no topo)
4. Acompanhe a saída — no final deve aparecer:

```
Wrote ... bytes ... 
Hash of data verified.
Hard resetting via RTS pin...
```

> ⚠️ **Se travar em "Connecting..." durante o upload:** segure o botão **BOOT** na placa, pressione e solte **EN**, depois solte **BOOT**.

> 💡 **Muitas placas ESP32 clone não têm um LED extra no GPIO 2** — só o LED vermelho de power. O **LED vermelho que pisca durante o upload/serial** é apenas o **LED de atividade TX/RX** (tráfego de dados), não é o LED do seu código. Isso é normal — não indica erro. Para confirmar que o firmware está mesmo rodando, use o Monitor Serial abaixo.

---

## 7. Confirmar no Monitor Serial

1. Abra o **Monitor Serial** (ícone de lupa no canto superior direito, ou `Ctrl+Shift+M`)
2. No canto inferior direito do monitor, **configure o baud rate para `115200`** — se ficar em `9600` (padrão) enquanto o código usa `Serial.begin(115200)`, o texto aparece corrompido (ex: `������`)
3. Deve aparecer, alternando a cada segundo:

```
LED ON
LED OFF
LED ON
LED OFF
```

Se isso aparecer certinho, o firmware está rodando perfeitamente — mesmo sem LED físico piscando na placa.

---

## 8. Resultado esperado

| O que observar | O que deve acontecer |
|----------------|----------------------|
| LED onboard (GPIO2) | Pisca em intervalos de 1 segundo |
| Monitor serial | Alterna entre "LED ON" e "LED OFF" |
| Placa | Não esquenta, não reinicia sozinha |

```
          1s           1s           1s
LED:  ▓▓▓▓▓░░░░░▓▓▓▓▓░░░░░▓▓▓▓▓░░░░░
       LIGADO  DESLIGADO  ...
```

---

## 9. Problemas comuns e soluções

### ❌ Placa não aparece no sistema

| Causa | Solução |
|-------|---------|
| Cabo sem dados | Trocar por cabo Micro-USB com dados |
| Driver não instalado | Instalar CP210x driver (passo 4) |
| Porta USB com problema | Tentar outra porta USB do PC |

### ❌ Upload trava em "Connecting..."

| Causa | Solução |
|-------|---------|
| Modo normal ativo | Segurar BOOT, pressionar EN, soltar BOOT |
| Porta COM errada | Verificar Gerenciador de Dispositivos |

### ❌ Arduino IDE mostra "Unknown" na porta / "NO BOARDS FOUND"

| Causa | Solução |
|-------|---------|
| Pacote da placa ESP32 não instalado | Ver seção [5.3](#53-instalar-o-pacote-da-placa-esp32) — instalar **"esp32 by Espressif Systems"** pelo Gerenciador de Placas |
| Board Manager URL não configurada | Ver seção [5.2](#52-adicionar-o-board-manager-url-do-esp32) — adicionar a URL nas Preferências |

### ❌ Erro `'LED_BUILTIN' was not declared in this scope`

O exemplo Blink padrão do Arduino usa uma constante que não existe nessa placa. Troque `LED_BUILTIN` por `2` (GPIO 2) no código — veja o exemplo completo na seção [6](#6-testar-com-o-blink).

### ❌ LED vermelho pisca durante o upload, mas nenhum LED pisca depois

O LED vermelho durante o upload é só o **LED de atividade TX/RX** (tráfego serial), não o LED do seu código. Muitas placas clone não têm LED extra no GPIO 2 — isso é normal. Confirme que o firmware está rodando pelo **Monitor Serial** (seção 7) em vez de depender de um LED físico.

### ❌ Monitor Serial mostra caracteres estranhos (ex: `������`)

| Causa | Solução |
|-------|---------|
| Baud rate do monitor diferente do `Serial.begin()` no código | Ajustar o seletor de baud rate no canto inferior direito do Monitor Serial para bater com o valor do código (ex: `115200`) |

### ❌ Link do driver CP2102 dá erro 404

A Silicon Labs mudou a URL. Use: https://www.silabs.com/software-and-tools/usb-to-uart-bridge-vcp-drivers (aba "Downloads")

---

# PARTE 1B — Avançado (opcional): VS Code + ESP-IDF

> 💡 Esta parte documenta o caminho profissional com **ESP-IDF nativo**, útil se no futuro você precisar de controle mais fino (FreeRTOS avançado, componentes ESP-IDF específicos, builds de produção). **Não é necessária** para seguir o restante deste guia — todo o resto assume Arduino IDE.

## 10. Quando vale migrar para ESP-IDF

| Situação | Vale migrar? |
|----------|---------------|
| Projeto pessoal, protótipo, MVP | Não — Arduino IDE resolve |
| Precisa de bibliotecas Arduino (BLE, sensores comuns) | Não — Arduino IDE já cobre |
| Precisa de controle fino de FreeRTOS, partições, componentes nativos | Sim |
| Vai construir produto comercial com firmware complexo | Considere migrar mais adiante |

## 11. Instalar o VS Code

1. Acesse https://code.visualstudio.com
2. Baixe a versão para seu sistema operacional
3. Instale e abra o VS Code

---

## 12. Instalar a extensão ESP-IDF no VS Code

1. Clique no ícone de **Extensões** (`Ctrl+Shift+X`)
2. Busque: `ESP-IDF`
3. Instale a extensão publicada por **Espressif Systems**
4. Aguarde 1–2 minutos

Após instalar, aparecerá um ícone da Espressif na barra lateral esquerda.

---

## 13. Configurar o ESP-IDF (setup completo)

> ⏱️ Esta etapa leva de 10 a 30 minutos dependendo da internet.

> ⚠️ **Atualização (versões mais recentes da extensão):** o fluxo antigo — abrir o comando `ESP-IDF: Configure ESP-IDF Extension` de dentro do VSCode — não é mais o caminho principal. Hoje a extensão delega essa configuração para um programa separado, o **EIM (ESP-IDF Installation Manager)**, que roda fora do VSCode.

### Caminho atual: EIM GUI (standalone)

Isso normalmente é disparado automaticamente pela extensão (ela abre o EIM sozinha na primeira configuração), mas também pode ser executado manualmente. No Windows, o executável fica em algo como:

```
C:\Users\<usuário>\.espressif\eim_gui\eim-gui-windows-x64.exe
```

> ⚠️ **Se essa pasta/arquivo não existir** (erro `CommandNotFoundException` no PowerShell), o EIM ainda não foi instalado nessa máquina — a extensão só cria essa pasta na primeira configuração bem-sucedida. Baixe o instalador manualmente:
>
> - **Página oficial de downloads:** https://dl.espressif.com/dl/eim/
> - Baixe o instalador **`.msi`** para Windows e execute-o. Ele instala o EIM (não o ESP-IDF em si — isso o EIM baixa depois, na primeira execução).
> - Instaladores offline (todas as versões/plataformas) ficam em: https://dl.espressif.com/dl/eim/?tab=offline

Rodando pelo terminal (foi o que aconteceu no nosso caso — o VSCode/extensão chamou isso por trás dos panos):

```
PS C:\Users\<usuário>\.espressif\eim_gui> & 'C:\Users\<usuário>\.espressif\eim_gui\eim-gui-windows-x64.exe' gui --idf-features ide
Running GUI...
```

Isso abre uma janela própria (fora do VSCode) que baixa e configura o ESP-IDF, toolchain, Python env e drivers necessários. Aguarde a instalação terminar.

> 💡 Se quiser reabrir esse instalador manualmente mais tarde (por exemplo, para trocar de versão do ESP-IDF ou reparar a instalação), use dentro do próprio painel da extensão: **Advanced → "Open ESP-IDF Installation Manager"**.

### Resultado esperado: painel ESP-IDF Explorer completo

Quando o EIM termina com sucesso, o ícone da extensão (chama 🔥) na barra lateral do VSCode passa a mostrar o painel **ESP-IDF: EXPLORER** com todos os comandos disponíveis e habilitados (checkbox verde), por exemplo:

```
ESP-IDF: EXPLORER
└── COMMANDS
    ├── Select Current Project workspace folder
    ├── Select current ESP-IDF version
    ├── Select Flash Method
    ├── Select Port to Use (COM, tty, usbserial)
    ├── Select Monitor Port to Use
    ├── Select Project Configuration
    ├── Set Espressif Device Target (IDF_TARGET)
    ├── SDK Configuration Editor (menuconfig)
    ├── Full Clean
    ├── Build Project
    ├── Flash Device
    ├── Monitor Device
    ├── Launch Debug
    ├── Build, Flash and Monitor
    ├── Open ESP-IDF Terminal
    ├── Execute Custom Task
    ├── Start/Stop QEMU Server
    ├── OpenOCD Server
    ├── OpenOCD Adaptor (serial & location)
    └── Advanced
        ├── Open ESP-IDF Installation Manager
        ├── New Project Wizard
        ├── ESP-IDF Size
        ├── Erase Flash
        ├── Doctor Command
        ├── Install ESP-ADF
        ├── Project Configuration editor
        ├── Add .vscode subdirectory files
        ├── Add .devcontainer subdirectory files
        ├── Create ESP-IDF Component
        ├── Flash with JTAG
        ├── Flash with UART
        ├── Flash with DFU
        ├── Launch Websocket server and IDF Monitor
        └── Classic Menuconfig
```

Esse painel completo, com todos os itens marcados, é o sinal de que a instalação foi reconhecida corretamente — **não é mais necessário rodar "Configure ESP-IDF Extension" manualmente** se esse painel já aparece assim.

### Se algo der errado

Use **Advanced → "Doctor Command"** primeiro — ele roda um diagnóstico e aponta o que está faltando ou quebrado (toolchain, Python, variáveis de ambiente, etc.) antes de tentar reinstalar tudo do zero.

### Verificar instalação

Na barra inferior do VS Code deve aparecer algo como:

```
ESP-IDF v6.0  |  esp32  |  COM3 (ou /dev/ttyUSB0)
```

---

## 14. Criar e gravar o projeto Blink (ESP-IDF)

### Criar o projeto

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

### Entender o código Blink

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

### Compilar o projeto

**Pelo VS Code**

1. Confirme que o target na barra inferior está como **`esp32`**
2. `Ctrl+Shift+P` → `ESP-IDF: Build your project` (ou clique no ícone 🔨)

**Pelo terminal**

```bash
idf.py set-target esp32
idf.py build
```

Saída esperada:

```
Project build complete. To flash, run:
  idf.py -p (PORT) flash
```

### Gravar na placa (Flash)

**Selecionar a porta serial**

Clique na porta serial na barra inferior do VS Code:
- Windows: `COM3`, `COM4`...
- Linux: `/dev/ttyUSB0`
- macOS: `/dev/cu.usbserial-0001`

**Gravar**

`Ctrl+Shift+P` → `ESP-IDF: Flash your project` (ou clique no ícone ⚡)

```bash
# Pelo terminal:
idf.py -p COM3 flash        # Windows
idf.py -p /dev/ttyUSB0 flash # Linux/macOS
```

Saída esperada:

```
Connecting........_____
Chip is ESP32-D0WDQ6 (revision 1)
...
Hash of data verified.
Hard resetting via RTS pin...
```

> ⚠️ Se travar em "Connecting...": segure **BOOT** na placa, pressione e solte **EN**, depois solte **BOOT**.

### Monitorar a saída serial

```bash
idf.py -p COM3 monitor

# Flash + monitor em um comando:
idf.py -p COM3 flash monitor
```

Saída esperada:

```
I (XXX) example: Configurando LED no GPIO2!
I (XXX) example: Acendendo o LED!
I (XXX) example: Apagando o LED!
I (XXX) example: Acendendo o LED!
```

> Para sair do monitor: `Ctrl+]`

### Problemas comuns (ESP-IDF)

| Causa | Solução |
|-------|---------|
| Flash trava em "Connecting..." | Segurar BOOT, pressionar EN, soltar BOOT |
| LED não pisca após flash | Verificar `CONFIG_BLINK_GPIO` no menuconfig |
| Build falha com erro de CMake | `Ctrl+Shift+P` → `ESP-IDF: Configure ESP-IDF Extension` → refazer o setup |
| Monitor mostra caracteres estranhos | `idf.py -p COM3 -b 115200 monitor` |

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

### Firmware: ESP32 como servidor BLE (Arduino IDE)

```cpp
#include <Arduino.h>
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
  void onWrite(BLECharacteristic *c) override {
    String value = c->getValue();

    Serial.print("Comando recebido do Flutter: ");
    Serial.println(value);

    if (value == "LED_ON") {
      digitalWrite(2, HIGH);
    } else if (value == "LED_OFF") {
      digitalWrite(2, LOW);
    }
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

> 💡 **Versão ESP-IDF (avançado):** se você migrar para o toolchain ESP-IDF nativo (Parte 1B), o equivalente usa `esp_gatts_api.h` / `esp_gap_ble_api.h` diretamente — veja o exemplo `esp-idf/examples/bluetooth/bluedroid/ble/gatt_server` na documentação oficial da Espressif.

### Explicação do programa, passo a passo

Esse firmware transforma o ESP32 em um **servidor BLE (GATT server)**: ele anuncia sua presença via Bluetooth, aceita conexão do app Flutter e troca dados com ele através de uma "característica" (characteristic).

**1. Bibliotecas BLE (linhas 645-648)**

`BLEDevice`, `BLEServer`, `BLEUtils` e `BLE2902` fazem parte da stack BLE do ESP32 (via ESP32 BLE Arduino). Elas expõem a API do protocolo GATT (Generic Attribute Profile), que é o padrão usado por dispositivos BLE para organizar dados em **serviços** e **características**.

**2. UUIDs (linhas 651-652)**

- `SERVICE_UUID` identifica o **serviço BLE** (um "pacote" de funcionalidades).
- `CHARACTERISTIC_UUID` identifica a **característica** dentro desse serviço — é o "canal" por onde os dados realmente trafegam (leitura, escrita, notificação).

Esses UUIDs precisam ser **idênticos** no código Flutter, pois é assim que o app localiza o serviço/característica corretos ao escanear dispositivos BLE próximos.

**3. Variáveis globais (linhas 654-655)**

- `pCharacteristic`: ponteiro para a característica, usado depois no `loop()` para enviar dados.
- `deviceConnected`: flag booleana que controla se há um cliente (o app Flutter) conectado no momento.

**4. `ServerCallbacks` (linhas 657-667)**

Classe que reage a eventos de conexão:
- `onConnect`: disparado quando o Flutter conecta → marca `deviceConnected = true`.
- `onDisconnect`: disparado quando o Flutter desconecta → marca `deviceConnected = false` e **reinicia o advertising** (sem isso, o ESP32 pararia de ser visível para novas conexões).

**5. `WriteCallbacks` (linhas 669-682)**

Classe que reage a **escritas** feitas pelo app na característica. Sempre que o Flutter envia um comando (ex.: `"LED_ON"` ou `"LED_OFF"`), o método `onWrite` é chamado automaticamente e o ESP32 liga/desliga o LED do GPIO2 de acordo com o valor recebido. É aqui que, na prática, você adicionaria outros comandos (abrir relé, mover motor, etc.).

**6. `setup()` (linhas 684-708)** — configuração inicial, executada uma vez:
1. Inicia a serial e define o pino do LED como saída.
2. `BLEDevice::init("ESP32-NFC-Lab")` — inicializa o rádio BLE com o nome que aparecerá para o celular ao escanear.
3. Cria o servidor BLE e associa os `ServerCallbacks`.
4. Cria o serviço (`SERVICE_UUID`) e, dentro dele, a característica (`CHARACTERISTIC_UUID`) com três propriedades:
   - `PROPERTY_READ` — o app pode ler o valor atual.
   - `PROPERTY_WRITE` — o app pode escrever comandos (aciona o `WriteCallbacks`).
   - `PROPERTY_NOTIFY` — o ESP32 pode empurrar atualizações para o app sem que ele precise ficar perguntando (polling).
5. `addDescriptor(new BLE2902())` — adiciona o descritor padrão exigido para que a notificação (`NOTIFY`) funcione corretamente no protocolo BLE.
6. Inicia o serviço e o advertising (o "sinal de rádio" que faz o ESP32 aparecer na lista de dispositivos BLE do celular).

**7. `loop()` (linhas 710-718)** — executado continuamente:
- Se houver um cliente conectado (`deviceConnected == true`), gera um valor simulado de sensor (`sensor:` + número aleatório entre 200 e 350), escreve esse valor na característica e chama `notify()` para **empurrar** o dado ao Flutter em tempo real.
- Aguarda 1 segundo (`delay(1000)`) antes de repetir — ou seja, envia uma "leitura" por segundo.

**Resumo do fluxo de comunicação:**

```
Flutter escaneia BLE → encontra "ESP32-NFC-Lab" → conecta
        ↓                                              ↓
  onConnect() no ESP32                    Flutter escreve "LED_ON"
        ↓                                              ↓
deviceConnected = true                       onWrite() aciona o LED
        ↓
loop() começa a enviar notify() com dados do sensor a cada 1s
        ↓
Flutter recebe as notificações e atualiza a UI em tempo real
```

Em produção, o valor simulado (`random(200, 350)`) seria substituído pela leitura real de um sensor (ex.: temperatura via I2C), e o comando recebido no `WriteCallbacks` poderia acionar relés, motores ou qualquer atuador conectado aos GPIOs do ESP32.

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

# PARTE 2B — ESP32 com Wi-Fi

---

## 16. ESP32 como servidor Wi-Fi (HTTP REST)

O ESP32-WROOM-32 tem rádio Wi-Fi 802.11 b/g/n embutido (confirmado nas specs da seção [1.1](#1-o-que-você-vai-precisar) — `CHIP_FEATURE_WIFI_BGN`), além do BLE. Os dois rádios compartilham a mesma antena mas podem ser usados de forma independente ou simultânea (Wi-Fi + BT coexistem via time-sharing gerenciado pelo SDK).

### Quando usar Wi-Fi em vez de (ou além de) BLE

| Critério | BLE | Wi-Fi |
|----------|-----|-------|
| Alcance | ~10–30 m | Alcance do roteador (casa/escritório inteiro) |
| Consumo de energia | Muito baixo | Mais alto |
| Throughput | Baixo (poucos KB/s) | Alto (Mbps) |
| Requer roteador/rede | Não — conexão direta celular↔ESP32 | Sim (modo Station) — ou o próprio ESP32 vira o roteador (modo AP) |
| Acesso de qualquer lugar (fora de casa) | Não | Sim, se a rede tiver acesso à internet e portas expostas/VPN |
| Protocolo típico no app Flutter | `flutter_blue_plus` (GATT) | `http`/`dio` (REST) ou `web_socket_channel` |
| Bom para | Setup inicial, proximidade, campo (sem rede) | Automação doméstica, várias telas acessando o mesmo device, integração com Supabase direto do ESP32 |

> 💡 **Não é "um ou outro":** um padrão comum é usar **BLE para provisionar** as credenciais Wi-Fi (o celular manda SSID/senha por BLE na primeira configuração) e depois o ESP32 conectar na rede e passar a responder por **Wi-Fi** no dia a dia. Fica fora do escopo deste guia introdutório, mas é o próximo passo natural depois de dominar os dois exemplos separados.

### Firmware: ESP32 como servidor HTTP (Arduino IDE)

Usa a biblioteca `WebServer` (nativa do core ESP32, sem instalar nada extra). O ESP32 conecta na sua rede Wi-Fi (modo **Station**) e expõe endpoints HTTP equivalentes aos comandos BLE do exemplo anterior.

```cpp
#include <WiFi.h>
#include <WebServer.h>

const char *ssid = "SEU_WIFI_AQUI";
const char *senha = "SUA_SENHA_AQUI";

WebServer server(80);

void handleLedOn() {
  digitalWrite(2, HIGH);
  server.send(200, "application/json", "{\"status\":\"led_on\"}");
}

void handleLedOff() {
  digitalWrite(2, LOW);
  server.send(200, "application/json", "{\"status\":\"led_off\"}");
}

void handleSensor() {
  String json = "{\"sensor\":" + String(random(200, 350)) + "}";
  server.send(200, "application/json", json);
}

void setup() {
  Serial.begin(115200);
  pinMode(2, OUTPUT);

  WiFi.begin(ssid, senha);
  Serial.print("Conectando ao Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConectado!");
  Serial.print("IP do ESP32: ");
  Serial.println(WiFi.localIP()); // ex: 192.168.0.42 — use este IP no Flutter

  server.on("/led/on", handleLedOn);
  server.on("/led/off", handleLedOff);
  server.on("/sensor", handleSensor);
  server.begin();
  Serial.println("Servidor HTTP ativo.");
}

void loop() {
  server.handleClient();
}
```

> ⚠️ **IP dinâmico:** por padrão o roteador atribui o IP via DHCP, e ele pode mudar após reiniciar o ESP32 ou o roteador. Para um IP estável, configure **IP reservado (DHCP reservation)** nas configurações do roteador para o MAC do ESP32 (o mesmo MAC mostrado por `WiFi.macAddress()` na seção [1.1](#1-o-que-você-vai-precisar)), ou use `WiFi.config(...)` no firmware para fixar um IP estático na rede local.

### Chamando os endpoints a partir do Flutter

```dart
import 'package:http/http.dart' as http;
import 'dart:convert';

class EspHttpService {
  final String baseUrl; // ex: 'http://192.168.0.42'

  EspHttpService(this.baseUrl);

  Future<void> ligarLed() => http.get(Uri.parse('$baseUrl/led/on'));
  Future<void> desligarLed() => http.get(Uri.parse('$baseUrl/led/off'));

  Future<int> lerSensor() async {
    final res = await http.get(Uri.parse('$baseUrl/sensor'));
    final data = jsonDecode(res.body) as Map<String, dynamic>;
    return data['sensor'] as int;
  }
}
```

```yaml
# pubspec.yaml
dependencies:
  http: ^1.2.2
```

> ⚠️ **Mesma rede obrigatória:** celular e ESP32 precisam estar na **mesma rede Wi-Fi** (mesmo SSID) para o app alcançar o IP local do ESP32 diretamente. Em redes com "isolamento de cliente" (AP isolation — comum em Wi-Fi de convidados) isso não funciona.

### Testando sem o app (pelo navegador ou terminal)

Com o ESP32 conectado e o IP anotado no Monitor Serial:

```bash
curl http://192.168.0.42/sensor
# {"sensor":287}
```

Ou abra `http://192.168.0.42/led/on` direto no navegador do celular/PC na mesma rede.

### Problemas comuns (Wi-Fi)

| Causa | Solução |
|-------|---------|
| `WiFi.status()` nunca fica `WL_CONNECTED` | Conferir SSID/senha; ESP32 só suporta **2.4 GHz** — redes só-5GHz não funcionam |
| App não alcança o ESP32 | Confirmar que celular e ESP32 estão na mesma rede; testar `curl`/navegador primeiro |
| IP muda depois de reiniciar | Configurar reserva de IP (DHCP) no roteador pelo MAC do ESP32 |
| Funciona no PC mas não no celular | Checar isolamento de cliente (AP isolation) no roteador/rede de convidados |

---

## 16.1 ESP32 com Wi-Fi + BLE simultâneos

O ESP32 consegue rodar os dois rádios **ao mesmo tempo** no mesmo firmware (coexistência
Wi-Fi + BT via time-sharing, gerenciada pelo SDK — mesma observação da seção 16). Isso é
útil, por exemplo, para o cenário citado na seção 16: **BLE para provisionar** (o celular
manda SSID/senha por BLE) e **Wi-Fi para o dia a dia** (REST com o backend), ou simplesmente
para expor os dois caminhos ao mesmo tempo, como no exemplo abaixo.

O firmware junta exatamente o servidor BLE da seção 15 com o servidor HTTP da seção 16,
sem alterar nenhum dos dois — só inicializa ambos no `setup()` e processa ambos no `loop()`.

```cpp
#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>

// ---------- Wi-Fi ----------
const char *ssid = "SEU_WIFI_AQUI";
const char *senha = "SUA_SENHA_AQUI";
WebServer server(80);

// ---------- BLE ----------
#define SERVICE_UUID        "12345678-1234-1234-1234-123456789abc"
#define CHARACTERISTIC_UUID "87654321-4321-4321-4321-cba987654321"

BLECharacteristic *pCharacteristic;
bool deviceConnected = false;

class ServerCallbacks : public BLEServerCallbacks {
  void onConnect(BLEServer *server) {
    deviceConnected = true;
    Serial.println("Flutter conectado via BLE!");
  }
  void onDisconnect(BLEServer *server) {
    deviceConnected = false;
    Serial.println("Flutter desconectado do BLE.");
    server->startAdvertising();
  }
};

class WriteCallbacks : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *c) override {
    String value = c->getValue();
    Serial.print("Comando recebido via BLE: ");
    Serial.println(value);

    if (value == "LED_ON") {
      digitalWrite(2, HIGH);
    } else if (value == "LED_OFF") {
      digitalWrite(2, LOW);
    }
  }
};

// ---------- Handlers HTTP ----------
void handleLedOn() {
  digitalWrite(2, HIGH);
  server.send(200, "application/json", "{\"status\":\"led_on\"}");
}

void handleLedOff() {
  digitalWrite(2, LOW);
  server.send(200, "application/json", "{\"status\":\"led_off\"}");
}

void handleSensor() {
  String json = "{\"sensor\":" + String(random(200, 350)) + "}";
  server.send(200, "application/json", json);
}

void setupWifi() {
  WiFi.begin(ssid, senha);
  Serial.print("Conectando ao Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConectado!");
  Serial.print("IP do ESP32: ");
  Serial.println(WiFi.localIP());

  server.on("/led/on", handleLedOn);
  server.on("/led/off", handleLedOff);
  server.on("/sensor", handleSensor);
  server.begin();
  Serial.println("Servidor HTTP ativo.");
}

void setupBle() {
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

void setup() {
  Serial.begin(115200);
  pinMode(2, OUTPUT);

  setupWifi();
  setupBle();
}

void loop() {
  server.handleClient(); // atende requisições HTTP

  if (deviceConnected) { // envia notificação BLE, se houver cliente conectado
    String sensorData = "sensor:" + String(random(200, 350));
    pCharacteristic->setValue(sensorData.c_str());
    pCharacteristic->notify();
  }
}
```

### O que muda em relação aos exemplos separados

| Ponto | Detalhe |
|-------|---------|
| Inicialização | `setupWifi()` e `setupBle()` são chamados um depois do outro no `setup()` — a ordem não importa |
| `loop()` | Precisa atender **os dois** a cada volta: `server.handleClient()` (Wi-Fi) e a checagem de `deviceConnected` (BLE) |
| `delay(1000)` | Removido do `loop()` — travar o loop com `delay` atrasa o atendimento das requisições HTTP. Se quiser notificar por BLE a cada 1s sem travar o Wi-Fi, use `millis()` para controlar o intervalo (padrão "non-blocking delay") em vez de `delay()` |
| Consumo de energia | Rodar Wi-Fi + BLE juntos consome mais energia que qualquer um sozinho — relevante só se o projeto for a bateria |
| UUIDs / rotas | Idênticos aos exemplos das seções 15 e 16 — o app Flutter consegue falar com o mesmo ESP32 pelos dois caminhos (BLE e HTTP) ao mesmo tempo |

> 💡 **Non-blocking delay para o `notify()` periódico**, caso quera manter o envio a cada 1s sem usar `delay()`:
>
> ```cpp
> unsigned long lastNotify = 0;
> const unsigned long NOTIFY_INTERVAL = 1000;
>
> void loop() {
>   server.handleClient();
>
>   if (deviceConnected && millis() - lastNotify >= NOTIFY_INTERVAL) {
>     lastNotify = millis();
>     String sensorData = "sensor:" + String(random(200, 350));
>     pCharacteristic->setValue(sensorData.c_str());
>     pCharacteristic->notify();
>   }
> }
> ```

---

# PARTE 3 — Flutter + NFC + BLE

---

## 17. Visão geral do app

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

## 18. Conceitos e tecnologias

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

## 19. Arquitetura recomendada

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

## 20. Stack recomendada

| Tecnologia | Pacote | Versão |
|------------|--------|--------|
| NFC | `nfc_manager` | ^3.5.0 |
| Bluetooth BLE | `flutter_blue_plus` | ^1.32.12 |
| Impressora térmica (bytes ESC/POS) | `esc_pos_utils_plus` | rodar `flutter pub add esc_pos_utils_plus` |
| Armazenamento local | `hive` + `hive_flutter` | ^2.2.3 |
| Backend | Supabase ou Firebase | — |
| Navegação | `go_router` | ^14.2.0 |
| Permissões | `permission_handler` | ^11.3.1 |
| Geração de código | `hive_generator` + `build_runner` | — |
| Processamento pesado | Isolates / `compute` | — |

---

## 21. Hardware necessário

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

### Recomendações de tag por caso de uso

| Caso de uso | Tag recomendada | Motivo |
|-------------|------------------|--------|
| Identificação de equipamento | NTAG213 | Barata, 144 bytes é suficiente |
| Payload JSON com campos extra | NTAG215 | 504 bytes, margem confortável |
| Controle de acesso | Mifare Classic | Suporte a autenticação nativa |
| Adesivo em superfície metálica | NFC com ferrite | Funciona sobre metal |

---

## 22. Base Flutter para hardware (setup inicial)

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

## 23. Nível 1 — NFC Playground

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

  Future<void> writeUri(Uri uri) async {
    await NfcManager.instance.startSession(
      alertMessageIos: 'Aproxime a tag para gravar.',
      onDiscovered: (tag) async {
        final ndef = Ndef.from(tag);
        if (ndef == null || !ndef.isWritable) throw Exception('Tag não suporta escrita NDEF.');
        await ndef.write(NdefMessage([NdefRecord.createUri(uri)]));
        await stopReading(alertMessageIos: 'URL gravada.');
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

> ⚠️ **Tags com lock bit ativado:** nem todas as tags NFC permitem regravação. Tags com o *lock bit* ativado (comum em tags pré-gravadas ou "read-only") vão falhar em `ndef.write()` mesmo que `ndef.isWritable` retorne `true` antes da trava ser aplicada em produção — teste a regravação antes de distribuir tags em produção.

**Tela NFC com estados distintos:**

```dart
class NfcPlaygroundPage extends StatefulWidget {
  const NfcPlaygroundPage({super.key});

  @override
  State<NfcPlaygroundPage> createState() => _NfcPlaygroundPageState();
}

class _NfcPlaygroundPageState extends State<NfcPlaygroundPage> {
  final _nfcService = NfcService();
  NfcState _state = NfcState.idle();

  Future<void> _startReading() async {
    final available = await _nfcService.isAvailable();
    if (!available) {
      setState(() => _state = NfcState.error('NFC não disponível.'));
      return;
    }
    setState(() => _state = NfcState.scanning());
    await _nfcService.startReading(
      onTagRead: (payload) => setState(() => _state = NfcState.done(payload)),
      onError: (err) => setState(() => _state = NfcState.error(err)),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('NFC Playground')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            _buildStateWidget(),
            const SizedBox(height: 24),
            if (_state.session != NfcSessionState.scanning)
              ElevatedButton(
                onPressed: _startReading,
                child: const Text('Ler tag NFC'),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildStateWidget() {
    return switch (_state.session) {
      NfcSessionState.idle => const Text('Aguardando leitura NFC...'),
      NfcSessionState.scanning => const Text('Aproxime a tag NFC...'),
      NfcSessionState.done => Text('Payload: ${_state.payload}'),
      NfcSessionState.error => Text(
          'Erro: ${_state.errorMessage}',
          style: const TextStyle(color: Colors.red),
        ),
    };
  }
}
```

---

## 24. Nível 2 — Bluetooth BLE com ESP32

**Modelo de dispositivo BLE (indicador de sinal):**

```dart
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

enum SignalStrength { strong, medium, weak, veryWeak }

class BleDeviceModel {
  final BluetoothDevice device;
  final int rssi;
  final bool isConnected;

  const BleDeviceModel({
    required this.device,
    required this.rssi,
    required this.isConnected,
  });

  String get displayName =>
      device.platformName.isNotEmpty ? device.platformName : 'Dispositivo sem nome';

  SignalStrength get signal {
    if (rssi > -60) return SignalStrength.strong;
    if (rssi > -75) return SignalStrength.medium;
    if (rssi > -90) return SignalStrength.weak;
    return SignalStrength.veryWeak;
  }
}
```

**Serviço BLE com reconexão e streams:**

```dart
import 'dart:async';
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

class BleService {
  final Map<String, StreamSubscription> _subscriptions = {};

  Stream<List<ScanResult>> get scanResults => FlutterBluePlus.scanResults;
  Stream<bool> get isScanning => FlutterBluePlus.isScanning;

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

  Future<List<BluetoothService>> discoverServices(BluetoothDevice device) =>
      device.discoverServices();

  Future<String> readCharacteristic(BluetoothCharacteristic c) async {
    final bytes = await c.read();
    return String.fromCharCodes(bytes);
  }

  Future<void> writeCharacteristic(BluetoothCharacteristic c, String data) async {
    await c.write(data.codeUnits);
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

**Tela de scan com indicador de sinal:**

```dart
class BleScanPage extends StatefulWidget {
  const BleScanPage({super.key});

  @override
  State<BleScanPage> createState() => _BleScanPageState();
}

class _BleScanPageState extends State<BleScanPage> {
  final _ble = BleService();

  @override
  void initState() {
    super.initState();
    _ble.startScan();
  }

  @override
  void dispose() {
    _ble.stopScan();
    _ble.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('BLE Scanner')),
      body: StreamBuilder<List<ScanResult>>(
        stream: _ble.scanResults,
        builder: (context, snapshot) {
          final results = snapshot.data ?? [];
          return ListView.builder(
            itemCount: results.length,
            itemBuilder: (context, index) {
              final r = results[index];
              final model = BleDeviceModel(
                device: r.device,
                rssi: r.rssi,
                isConnected: r.device.isConnected,
              );
              return ListTile(
                leading: Icon(
                  Icons.bluetooth,
                  color: model.isConnected ? Colors.green : Colors.blue,
                ),
                title: Text(model.displayName),
                subtitle: Text('RSSI: ${model.rssi} dBm · ${model.signal.name}'),
                trailing: model.isConnected
                    ? const Icon(Icons.check_circle, color: Colors.green)
                    : null,
                onTap: () => _ble.connect(r.device),
              );
            },
          );
        },
      ),
    );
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

## 25. Nível 3 — NFC + Backend

**Conceito:** a tag NFC guarda só um ID leve (`{ type, id }`). O app lê a tag, usa o ID para
consultar um backend (Supabase) e busca os dados reais do "equipamento". Se a consulta falhar
(sem internet, etc.), cai para um cache local (Hive) salvo da última consulta bem-sucedida.

**Peças que este nível propõe:**

1. **`Equipment`** — modelo do dado retornado (`id`, `name`, `type`, `description`, `videoUrl`, `muscleGroups`).
2. **`EquipmentRepository`** — busca no Supabase, grava resultado no Hive (`equipment_cache` box), e em caso de erro faz fallback pro cache.
3. **Tela (`BackendPage`)** — reproduz o fluxo visual em 5 passos (tag lida → extrair ID → consultar API → exibir dados → salvar histórico), mais um card de "status da conexão" (latência) e outro com o JSON de resposta.

**Modelo de equipamento (caso GymTag):**

```dart
class Equipment {
  final String id;
  final String name;
  final String type;
  final String description;
  final String? videoUrl;
  final List<String> muscleGroups;

  const Equipment({
    required this.id,
    required this.name,
    required this.type,
    required this.description,
    this.videoUrl,
    required this.muscleGroups,
  });

  factory Equipment.fromJson(Map<String, dynamic> json) => Equipment(
        id: json['id'] as String,
        name: json['name'] as String,
        type: json['type'] as String,
        description: json['description'] as String,
        videoUrl: json['video_url'] as String?,
        muscleGroups: List<String>.from(json['muscle_groups'] as List),
      );
}
```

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

**Tela (`BackendPage`)** — reproduz o fluxo visual em 5 passos:
1. Tag NFC lida (mock/real)
2. Extrair ID
3. Consultar API
4. Exibir dados
5. Salvar histórico

Mais um card com "status da conexão" (latência) e outro com o JSON de resposta.

### 25.1 Estado no projeto atual (`DeviceHub`)

> 💡 Esta subseção documenta o estado real do código no momento em que este nível foi planejado — útil como checklist de partida, mas confira o código antes de assumir que ainda está assim.

- `hive` + `hive_flutter` **já estão no `pubspec.yaml`** → cache local pronto para usar.
- **`supabase_flutter` NÃO está no `pubspec.yaml`** → precisa ser adicionado, e é preciso um
  projeto Supabase real (URL + anon key) para funcionar de verdade.
- `BackendPage` atual (`lib/features/backend/backend_page.dart`) está vazia (só um `Scaffold` com `Container()`).
- Padrão de arquitetura usado nos outros níveis (NFC, BLE): `Controller` com `ValueNotifier<Estado>`
  + `Page` (StatefulWidget) que escuta via `ValueListenableBuilder`, com widgets de estado no
  design system (`device_hub_ble_states.dart`, `device_hub_nfc_states.dart`).

### 25.2 Mock primeiro, Supabase depois

| | Simulação (mock) | Supabase real |
|---|---|---|
| Dependência nova | Nenhuma | `supabase_flutter` no pubspec |
| Credenciais externas | Não precisa | Precisa criar projeto Supabase + tabela `equipments` + URL/anon key |
| Fluxo visual (5 passos, JSON, latência) | Idêntico — dados mockados em memória, como no protótipo HTML (`simApi()`) | Idêntico — só que os dados vêm de verdade |
| Cache Hive | Opcional (não essencial se já é mock) | Faz sentido de verdade — fallback real para quando a API cair |
| Esforço | Baixo — só UI + Controller | Médio/alto — precisa configurar conta Supabase, tabela, políticas RLS, seed de dados |

Dá pra fazer **em duas etapas**, reaproveitando 100% do trabalho:

1. **Agora:** implementar o fluxo completo (`BackendController` + `BackendPage`) com dados
   mockados (iguais aos 3 exemplos do protótipo: `leg_press_01`, `bench_press_02`, `pull_down_03`),
   já estruturado atrás de um `EquipmentRepository` com uma interface abstrata.
2. **Depois:** quando tiver o projeto Supabase criado, trocar só a implementação do
   `EquipmentRepository` (de mock para `supabase_flutter` real) e ligar o cache Hive como fallback
   — sem tocar na `BackendPage` nem no `Controller`.

Isso segue o mesmo padrão dos outros níveis do guia (repository abstraído da UI) e evita bloquear
a implementação da tela por causa de uma conta Supabase que ainda não existe.

### 25.3 Ligando o Nível 1 (NFC) ao Nível 3 (Backend)

#### Estado atual do código

Hoje o `NfcController` (`lib/features/nfc/presentation/nfc_controller.dart`) e a `NfcPage`
são **isolados**: ao ler uma tag, o resultado (`currentRecords`) fica só na memória do
controller daquela tela. Não existe persistência nem navegação automática para outra tela
depois da leitura. A `BackendPage` também não lê nada do Nível 1 hoje — está vazia.

Ou seja: a integração ler no N1 → salvar → visualizar no N3 ainda não existe — é isso que
falta desenhar/implementar.

#### Como o guia resolve isso (seção 19 — Fluxo de dados NFC completo)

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
    ├── api_call    → Repository.getById(id)   ← é isto que liga N1 ao N3
    ├── ble_command → BleService.write(command) → ESP32
    ├── print       → PrinterService.print(receipt)
    └── register    → HistoryService.save(event)
```

A tag NFC carrega um payload tipado (JSON leve, ex: `{ "type": "equipment", "id": "leg_press_01" }`).
Depois de ler, um **executor de ação** decide o que fazer com esse payload — no caso do
Nível 3, a ação é `api_call`, que aciona o `EquipmentRepository.getById(id)`.

#### Fluxo de telas proposto

```
┌─────────────────────┐
│   Nível 1 — NFC      │
│   (NfcPage)          │
│                       │
│  1. Usuário aproxima  │
│     a tag             │
│  2. NfcController lê  │
│     o payload NDEF    │
│     { type, id }      │
└──────────┬───────────┘
           │ ao detectar payload do tipo "equipment"
           │ (ex: botão "Consultar Backend" ou navegação automática)
           ▼
┌─────────────────────┐
│  EquipmentRepository  │
│  .getById(id)         │
│                       │
│  ├─ tenta Supabase    │──► salva resultado no Hive (equipment_cache)
│  └─ falha → Hive      │
└──────────┬───────────┘
           │ resultado (Equipment) + registro de evento
           ▼
┌─────────────────────┐      ┌──────────────────────┐
│  HistoryService       │      │  Nível 3 — Backend    │
│  .saveEvent(...)      │      │  (BackendPage)         │
│  (Hive: box history)  │      │                        │
└───────────────────────┘      │  Exibe o fluxo técnico │
                                │  (5 passos) + JSON do  │
                                │  Equipment retornado    │
                                └───────────────────────┘
```

#### Navegação condicional — só tags de equipamento redirecionam

O app **não redireciona sempre**. Só tags com o payload no formato esperado disparam a
navegação para o Nível 3. Qualquer outra tag (texto livre, URL, Wi-Fi, JSON sem esse formato)
continua só sendo exibida na própria tela do Nível 1, como já funciona hoje.

**1. Qual o "padrão correto" que identifica uma tag de equipamento**

Hoje o `decodeNdefRecord` (`nfc_payload_parser.dart`) já devolve o payload decodificado como
`String?` — inclusive quando é um JSON (`Text Record` cujo texto começa com `{`, ou `MIME
Record application/json`). Falta uma camada que:

1. Tente `jsonDecode` nesse `String?`.
2. Valide um "envelope" mínimo — o mesmo formato que o guia usa nos exemplos (seção 18 e 25):

```json
{ "version": 1, "type": "equipment", "id": "leg_press_01" }
```

O **padrão de detecção** seria: `Map<String, dynamic>` válido, contendo as chaves
`"type": "equipment"` e `"id"` (String não vazia). Esse é o contrato mínimo — dá pra estender
depois com mais `type`s (ex.: `"action"`, do Nível 5) sem quebrar nada, porque cada `type`
decide para onde o app navega:

| `type` no JSON da tag | Reconhecido hoje? | Ação |
|---|---|---|
| `"equipment"` | Novo — a implementar | Navega para `BackendPage` com o `id` |
| ausente / JSON inválido / texto puro / URL | Já tratado (fica na própria tela) | Só exibe o payload decodificado no Nível 1, sem navegar |

Isso equivale a um recorte pequeno do `NfcAction`/`NfcActionExecutor` que o guia descreve
completo só no Nível 5 — aqui adianta-se apenas o caso `type: "equipment"`, sem montar o
executor genérico de ações ainda.

**2. O redirecionamento**

No `NfcController.startScanning()` (`nfc_controller.dart:113-126`), dentro do callback
`onTagRead`, depois de `currentRecords = records; _setState(NfcState.scanned)`, entra uma
checagem extra:

```
onTagRead: (records) {
  ...
  _setState(NfcState.scanned);

  final equipmentId = tryExtractEquipmentId(records); // novo helper
  if (equipmentId != null) {
    // navega para o Nível 3 passando o id (ex: context.push('/backend?id=$equipmentId'))
  }
}
```

Como o `NfcController` não tem `BuildContext`, a navegação em si dispara a partir da
`NfcPage` (que tem acesso ao `context` do `go_router`) — por exemplo expondo um
`ValueNotifier<String?> equipmentIdToOpen` no controller, que a `NfcPage` escuta e usa pra
navegar assim que muda.

**3. O que grava no Hive — e quando**

Toda tag lida deveria ser gravada? Sim, faz sentido gravar **todo evento de leitura**
(sucesso ou erro) no histórico — é exatamente o propósito do Nível 6 (`HistoryService` /
box `history`), e assim o Histórico (Nível 6, quando implementado) mostra tudo que passou
pelo NFC, não só as tags de equipamento.

| O que grava | Quando | Box Hive | Campos |
|---|---|---|---|
| Todo evento de leitura NFC | Sempre que uma tag é lida (com ou sem match de `equipment`) | `history` | `source: 'nfc'`, `action` (ex.: `'tag_read'`), `rawPayload` (string decodificada), `createdAt`, `success`, `errorMessage?` — schema já definido no guia, seção 28 |
| Resposta do backend para um `id` de equipamento | Toda vez que `EquipmentRepository.getById(id)` responde com sucesso | `equipment_cache` | `id` → `Equipment` (json), é um **cache por id** (sobrescreve a última versão conhecida), não uma lista de eventos |
| Evento de consulta ao backend (sucesso/falha da API) | Depois de tentar consultar Supabase, dentro do fluxo dos 5 passos do Nível 3 | `history` | `source: 'api'`, `action: 'equipment_query'`, `rawPayload` (o `id` ou o JSON retornado), `success` |

Ou seja, são **dois boxes com propósitos diferentes**:
- `history` → log de tudo que aconteceu (append-only, para a tela de Histórico).
- `equipment_cache` → estado atual por `id` (upsert, só para fallback offline do Backend).

A tag lida no Nível 1 sempre gera **uma entrada em `history`**; só quando o `type` é
`"equipment"` é que, além disso, dispara a navegação e (depois da consulta) mais uma
entrada em `history` para o resultado da API, e um upsert em `equipment_cache`.

### 25.4 Formato da tag: Nível 2 (BLE) vs Nível 3 (Backend) — inconsistência a resolver

**Nível 2 — comando BLE para o ESP32.** Formato completo `NfcAction` (seção 27 do guia),
com `type: "action"` e `action: "ble_command"`:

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

- `deviceId` precisa bater com o nome anunciado no firmware (`BLEDevice::init("ESP32-NFC-Lab")`, seção 15).
- `command` é a string que cai direto no `onWrite()` do ESP32 (ex.: `"LED_ON"` / `"LED_OFF"`).
- O `NfcActionExecutor.execute` (seção 27) casa `action == 'ble_command'` e chama
  `bleService.writeCommand(deviceId, command)`.

**Nível 3 — consulta ao backend.** O guia descreve **dois formatos diferentes em seções
diferentes**, e eles não batem:

Seções 18 e 25 usam um envelope leve, sem o wrapper `action`:

```json
{ "version": 1, "type": "equipment", "id": "leg_press_01" }
```

Seção 27 (formato `NfcAction` genérico, o mesmo usado no Nível 2) usaria `action: "api_call"`:

```json
{
  "version": 1,
  "type": "action",
  "action": "api_call",
  "params": {
    "endpoint": "equipments",
    "id": "leg_press_01"
  }
}
```

> ⚠️ **Ainda não decidido:** qual dos dois formatos vira o padrão real da tag no projeto —
> manter o envelope leve (`type: "equipment"`, mais simples de detectar no Nível 1 sem montar
> o executor genérico) ou já adotar o `NfcAction` completo (`type: "action"`,
> `action: "api_call"`, mais consistente com o Nível 2 e o Nível 5, mas exige o executor de
> ações pronto mais cedo).

---

## 26. Nível 4 — NFC + Impressora Térmica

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
  EscPosBuilder divider()      { _buffer.addAll('${'-' * 32}\n'.codeUnits); return this; } // '-' (ASCII); '─' não cabe em 1 byte
  EscPosBuilder cut()          { _buffer.addAll([0x1D, 0x56, 0x42, 0x00]); return this; }

  EscPosBuilder row(String label, String value) {
    final space = 32 - label.length - value.length;
    return text('$label${space > 0 ? ' ' * space : ' '}$value');
  }

  List<int> build() => List.unmodifiable(_buffer);
}
```

**Serviço de impressora:**

```dart
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

class PrinterService {
  BluetoothDevice? _device;

  Future<void> connect(BluetoothDevice device) async {
    await device.connect();
    _device = device;
  }

  Future<void> printNfcReceipt({
    required String type,
    required String id,
    required String name,
    required bool success,
  }) async {
    final now = DateTime.now();
    final bytes = EscPosBuilder()
        .init()
        .center()
        .bold(true)
        .doubleSize(true)
        .text('NFC LAB')
        .doubleSize(false)
        .bold(false)
        .divider()
        .left()
        .row('Tipo:', type)
        .row('ID:', id)
        .row('Nome:', name)
        .row('Status:', success ? 'OK' : 'FALHA')
        .divider()
        .row('Data:', '${now.day}/${now.month}/${now.year}')
        .row('Hora:', '${now.hour}:${now.minute.toString().padLeft(2, '0')}')
        .divider()
        .center()
        .text('Powered by GymTag')
        .text('')
        .cut()
        .build();

    await _sendBytes(bytes);
  }

  Future<void> printFromTemplate({
    required String template,
    required Map<String, dynamic> data,
  }) async {
    // Implementar templates customizados
  }

  Future<void> _sendBytes(List<int> bytes) async {
    if (_device == null) throw Exception('Impressora não conectada.');
    final services = await _device!.discoverServices();
    for (final service in services) {
      for (final char in service.characteristics) {
        if (char.properties.write || char.properties.writeWithoutResponse) {
          await char.write(bytes, withoutResponse: char.properties.writeWithoutResponse);
          return;
        }
      }
    }
    throw Exception('Nenhuma Characteristic de escrita encontrada.');
  }
}
```

**Preview de comprovante na tela:**

```dart
class ReceiptPreview extends StatelessWidget {
  final String type;
  final String id;
  final String name;
  final bool success;

  const ReceiptPreview({
    super.key,
    required this.type,
    required this.id,
    required this.name,
    required this.success,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      color: Colors.white,
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          const Text('NFC LAB',
              style: TextStyle(fontFamily: 'Courier', fontWeight: FontWeight.bold, fontSize: 18, color: Colors.black)),
          const Divider(color: Colors.black45),
          _row('Tipo:', type),
          _row('ID:', id),
          _row('Nome:', name),
          _row('Status:', success ? 'OK' : 'FALHA'),
          const Divider(color: Colors.black45),
          Text(
            DateTime.now().toString().substring(0, 16),
            style: const TextStyle(fontFamily: 'Courier', fontSize: 11, color: Colors.black54),
          ),
        ],
      ),
    );
  }

  Widget _row(String label, String value) => Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontFamily: 'Courier', color: Colors.black)),
          Text(value, style: const TextStyle(fontFamily: 'Courier', color: Colors.black)),
        ],
      );
}
```

**Fluxo completo:**

```
Ler NFC → Interpretar ação → Buscar dados (Supabase) →
Salvar histórico (Hive) → Montar comprovante (EscPosBuilder) →
Enviar para impressora Bluetooth
```

### 26.1 Impressora térmica ESC/POS vs "cat printer" — qual comprar

Nem toda "mini impressora térmica Bluetooth" barata (tipo as vendidas como "impressora fofa",
formato arredondado, para etiquetas/adesivos/fotos, marcas comuns: **Peripage, Phomemo, Munbyn
mini, Catprinter**) fala o mesmo protocolo do `EscPosBuilder` acima.

| | Impressora térmica **POS/recibo** (58mm) | "Cat printer" (Peripage/Phomemo/etc.) |
|---|---|---|
| Protocolo | **ESC/POS** padrão (o que este nível usa) | Proprietário do fabricante — **não** é ESC/POS |
| Formato | Caixinha retangular, cara de "maquininha" | Redonda/compacta, geralmente colorida |
| Papel | 58mm térmico comum (rolo de recibo) | Geralmente 57mm ou papel adesivo próprio |
| Funciona com `EscPosBuilder` + `flutter_blue_plus` direto | ✅ Sim | ❌ Não — os bytes ESC/POS são ignorados/incompreendidos |
| App oficial necessário para engenharia reversa | Não | Sim, geralmente (ex: PeriPage+, Phomemo) |

**Se seu anúncio menciona** "etiquetas fotográficas", "adesivos", "impressora fofa", papel de
57mm, ou pede um app específico do fabricante para funcionar → é uma cat printer, **não**
ESC/POS. Se menciona "ESC/POS", "recibo", "POS 58mm", "impressora térmica de cupom" → é
compatível com o código deste nível sem alterações.

### 26.2 Alternativa: adaptando o Nível 4 para uma cat printer

Se você já tem (ou prefere) uma cat printer, dá pra manter o mesmo fluxo do guia
(ler NFC → montar comprovante → imprimir), só trocando a camada de baixo nível — o
`EscPosBuilder`/`_sendBytes` são substituídos por um encoder compatível com o protocolo da
impressora. A arquitetura (repository/service isolado da UI) continua igual.

**O que muda:**

| Peça do Nível 4 | Com impressora ESC/POS | Com cat printer |
|---|---|---|
| Encoder de comando | `EscPosBuilder` (bytes ESC/POS) | Encoder específico — normalmente converte o conteúdo em **imagem bitmap** (1-bit) e envia linha a linha, já que cat printers costumam imprimir gráfico, não texto ESC/POS |
| Pacote Flutter | `flutter_blue_plus` puro (como já está) | Mesma base BLE, mas com protocolo próprio — pacotes da comunidade como [`flutter_thermal_printer`](https://pub.dev/packages/flutter_thermal_printer) ou [`cat_printer`/`catprinter`](https://pub.dev/packages?q=cat+printer) implementam esse protocolo por engenharia reversa (não oficiais do fabricante) |
| Conteúdo enviado | Texto formatado (`row`, `bold`, `center`) | Geralmente precisa **renderizar o comprovante como imagem** (ex: usando um `Widget` renderizado para `Image` via `RepaintBoundary`) e converter para 1-bit antes de enviar |
| `PrinterService._sendBytes` | Mantido como está | Troca o payload — em vez de bytes ESC/POS, envia os pacotes/linhas de imagem no formato que o pacote da cat printer exige |

**Resumindo o esforço:** dá para reaproveitar `PrinterService`, `ReceiptPreview` (a tela de
preview não muda) e o fluxo completo — só a implementação de "como transformar o comprovante
em bytes que a impressora entende" muda de `EscPosBuilder` (texto ESC/POS) para um encoder de
imagem bitmap específico do pacote de cat printer escolhido. Vale testar o pacote da comunidade
com a impressora em mãos antes de investir tempo, porque a compatibilidade varia por modelo/
firmware da impressora e nem todo pacote cobre todos os fabricantes.

> 💡 **Recomendação:** se o objetivo é simplicidade e fidelidade ao guia, compre uma impressora
> térmica ESC/POS 58mm de verdade (R$ 80–150, seção 21) — o caminho é direto e testado. Se você
> já tem uma cat printer em mãos e quer aproveitar, é viável, mas espere mais fricção
> (dependência de pacote não-oficial, possível incompatibilidade de firmware, comprovante
> como imagem em vez de texto).

### 26.3 Estado no projeto atual (`DeviceHub`) — impressora MPT-II-GZP / `MY-7779`

> 💡 Documenta o estado do código e da impressora de teste no momento da escrita — confira o
> código antes de assumir que ainda está assim.

**Impressora de teste (lida do self-test impresso):**

| Item | Valor | Implicação |
|---|---|---|
| Modelo | MPT-II-GZP, 58mm | ESC/POS, papel de 58mm (≈ 232px no preview do protótipo) |
| CMD Type | ESC | `esc_pos_utils_plus` serve |
| Idioma / página de código | PC860 [Portuguese] (CP860) | tem acentos (`ó`, `ç`, `ã`); selecionar CP860 ao gerar os bytes |
| Code type | UTF-8 | também aceita UTF-8 — testar qual imprime os acentos certos |
| Interface | USB & BT | no app aparece na busca **BLE** com o nome `MY-7779` |
| BT Info | Nome `MY-7779`, PIN `0000`, MAC `86-67-7A-A0-30-DE` | — |

> ⚠️ Impressoras "BT" podem ser Bluetooth **clássico** (SPP), que o `flutter_blue_plus` não
> enxerga. Esta aparece na busca BLE, então a stack do guia serve. Se a sua não aparecer,
> precisa de outro pacote (ex.: `print_bluetooth_thermal`).

**Qual lib usar:**

| Parte | Lib | Observação |
|---|---|---|
| Enviar bytes por BLE | `flutter_blue_plus` | já no `pubspec.yaml` |
| Montar o recibo ESC/POS | `esc_pos_utils_plus` | só gera bytes (texto, alinhamento, corte, imagem, página de código); não conecta |
| PDF (opcional) | `pdf` + `share_plus` | gera o documento e abre a folha de compartilhamento |

**Não usar:** `esc_pos_printer_plus` (só WiFi/Ethernet, TCP 9100, sem Bluetooth) nem
`esc_pos_bluetooth` / `print_bluetooth_thermal` (Bluetooth clássico).

**O que já existe** (`lib/feature/printer/presentation/printer_controller.dart`):

- Filtro de nome da impressora (`^my-`, `mpt`, `print`, `thermal`...) e de serviços BLE conhecidos
  (`18F0`, `FF00`, `FFE0`, ...).
- Conexão, descoberta de serviços, escolha da primeira característica gravável e teste com `ESC @`.
- Leitura de bateria (serviço `180F`, característica `2A19`) e `setPrinting(bool)` para o status.
- UI: preview do recibo (`PrintPaper`) e botões "Imprimir", "PDF" e "Imprimir informações da
  impressora" (`printer_actions.dart`), ainda com `onTap` vazio.

**O que falta:**

1. **Guardar a característica de escrita** — hoje ela é achada só para o teste e descartada.
2. **Enviar em pedaços (chunks)** — cada escrita BLE é limitada pelo MTU (20 bytes no padrão);
   quebrar os bytes e dar uma pequena pausa entre as escritas. O `_sendBytes` do exemplo acima
   escreve tudo de uma vez e redescobre os serviços a cada impressão — ajustar.
3. **Gerar o recibo com `esc_pos_utils_plus`** (`PaperSize.mm58` + CP860) no lugar do
   `EscPosBuilder` manual — `codeUnits` não codifica acentos para a impressora.
4. **Ligar os botões** ao `PrinterController`.

**Cuidados:**

- `PrinterController.simulatePrinter = true` (marcado `TEMP`) cria uma impressora falsa e nunca
  usa a real — precisa ser `false` para testar com a `MY-7779`.
- `_findWritable` pega a primeira característica gravável de qualquer serviço; preferir as dos
  UUIDs de impressora conhecidos.
- PDF: recomendado gerar o arquivo e abrir a folha de compartilhamento do sistema (salvar,
  abrir ou enviar), em vez de baixar direto (exige armazenamento com escopo no Android) ou de
  criar um visualizador próprio. Decidir se o PDF tem o formato do recibo (58mm) ou fica em A4.

---

## 27. Nível 5 — NFC com JSON tipado e ações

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

## 28. Nível 6 — Histórico local com Hive

**Modelo com TypeAdapter:**

```dart
import 'package:hive/hive.dart';

part 'history_item.g.dart';

@HiveType(typeId: 0)
class HistoryItem extends HiveObject {
  @HiveField(0) final String id;
  @HiveField(1) final String source;    // 'nfc' | 'ble' | 'api' | 'print' | 'native' | 'wifi'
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

**Tela de histórico com filtros:**

```dart
class HistoryPage extends StatefulWidget {
  const HistoryPage({super.key});

  @override
  State<HistoryPage> createState() => _HistoryPageState();
}

class _HistoryPageState extends State<HistoryPage> {
  final _service = HistoryService();
  final List<String> _filters = ['todos', 'nfc', 'ble', 'api', 'print', 'native', 'wifi'];
  String _activeFilter = 'todos';
  List<HistoryItem> _items = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final items = _activeFilter == 'todos'
        ? await _service.getAll()
        : await _service.getBySource(_activeFilter);
    setState(() => _items = items);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Histórico')),
      body: Column(
        children: [
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: _filters.map((f) {
                return Padding(
                  padding: const EdgeInsets.all(4),
                  child: FilterChip(
                    label: Text(f),
                    selected: _activeFilter == f,
                    onSelected: (_) {
                      setState(() => _activeFilter = f);
                      _load();
                    },
                  ),
                );
              }).toList(),
            ),
          ),
          Expanded(
            child: ListView.builder(
              itemCount: _items.length,
              itemBuilder: (context, i) {
                final item = _items[i];
                return ListTile(
                  leading: Icon(item.success ? Icons.check_circle : Icons.error,
                      color: item.success ? Colors.green : Colors.red),
                  title: Text(item.action),
                  subtitle: Text('${item.source} · ${item.createdAt}'),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
```

---

## 29. Nível 7 — Platform Channel

**Dart:**

```dart
import 'package:flutter/services.dart';

class NativeDeviceService {
  static const _channel = MethodChannel('com.nfclab/device');
  static const _events  = EventChannel('com.nfclab/events');

  /// Retorna {level: int, charging: bool, source: 'ac'|'usb'|'wireless'|'battery'}.
  /// Lança PlatformException se o nativo devolver result.error(...).
  Future<Map<String, dynamic>> getBattery() async {
    final result = await _channel.invokeMethod<Map>('getBattery');
    return Map<String, dynamic>.from(result ?? {});
  }

  Future<Map<String, dynamic>> getDeviceInfo() async {
    final result = await _channel.invokeMethod<Map>('getDeviceInfo');
    return Map<String, dynamic>.from(result ?? {});
  }

  /// Botão "Simular erro nativo": o Kotlin responde result.error('UNAVAILABLE', ...).
  Future<void> simulateError() => _channel.invokeMethod('simulateError');

  Stream<Map<String, dynamic>> batteryStream() =>
      _events.receiveBroadcastStream().map((e) => Map<String, dynamic>.from(e as Map));
}
```

> **Tela (protótipo `nfc_lab_platform_channel_n_vel_7`)**: diagrama Dart → Kotlin → Android,
> snippet Dart com botão copiar, card "Resultado Nativo" (bateria %, status de carga,
> `STATUS 200 OK · IPC x ms`), botão **Chamar Channel**, botão **Ver Kotlin** (painel expansível)
> e botão **Simular erro nativo (PlatformException)**. A latência do IPC mostrada no card é
> medida no Dart com `Stopwatch` em volta do `invokeMethod` (no HTML é só valor fixo/aleatório).
>
> **Nome do canal:** o HTML usa `com.nfclab/device`; o Dart, o Kotlin e o texto do diagrama/snippet
> da tela devem usar exatamente a mesma string, senão dá `MissingPluginException`.

**Android Kotlin (`MainActivity.kt`):**

```kotlin
// android/app/src/main/kotlin/br/com/dcbsys/devicehub/MainActivity.kt
package br.com.dcbsys.devicehub

import android.content.Context
import android.os.BatteryManager
import android.os.Build
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.EventChannel
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    private val METHOD_CHANNEL = "com.nfclab/device"
    private val EVENT_CHANNEL  = "com.nfclab/events"

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)

        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, METHOD_CHANNEL)
            .setMethodCallHandler { call, result ->
                when (call.method) {
                    "getBattery" -> {
                        val bm = getSystemService(Context.BATTERY_SERVICE) as BatteryManager
                        result.success(mapOf(
                            "level" to bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY),
                            "charging" to bm.isCharging,
                        ))
                    }
                    "simulateError" ->
                        result.error("UNAVAILABLE", "Battery info not ready", null)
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

## 29.1 Nível 8 — Sensores do Dispositivo

> Nível novo, adicionado depois do redesign do protótipo (`nfc-lab.html`) — não fazia parte do
> guia original. Vive dentro de **Ferramentas → Sensores**, funciona como "um app dentro do
> app": um hub com 7 sensores, cada um com tela de detalhe (leitura ao vivo + histórico das
> últimas amostras + snippet do código Dart) e uma tela irmã de **Informações do Dispositivo**.

### Pacotes

| Sensor | Pacote | O que expõe |
|---|---|---|
| Acelerômetro | `sensors_plus` | `accelerometerEventStream()` — `AccelerometerEvent(x, y, z)` em m/s² |
| Giroscópio | `sensors_plus` | `gyroscopeEventStream()` — `GyroscopeEvent(x, y, z)` em rad/s |
| Magnetômetro | `sensors_plus` | `magnetometerEventStream()` — `MagnetometerEvent(x, y, z)` em µT |
| Barômetro | `sensors_plus` | `barometerEventStream()` — `BarometerEvent(pressure)` em hPa |
| Proximidade | `proximity_sensor` | `ProximitySensor.events` — `int` (0 = longe, >0 = perto) |
| Luminosidade | `light_sensor` (ou equivalente) | `LightSensor.luxStream()` — `int` em lux |
| Pedômetro | `pedometer` | `Pedometer.stepCountStream` — `StepCount(steps)` |

```yaml
dependencies:
  sensors_plus: ^6.0.0
  proximity_sensor: ^1.0.4
  pedometer: ^4.0.1
  # luminosidade: pacote de sensor de luz específico da plataforma (varia por device)
  device_info_plus: ^10.0.0
  package_info_plus: ^8.0.0
  battery_plus: ^6.0.0
  connectivity_plus: ^6.0.0
```

### Arquitetura sugerida

Mesmo padrão dos outros níveis (`Controller` + `ValueNotifier` + `Page` com
`ValueListenableBuilder`), só que aqui faz sentido um **único `SensorsController`** cuidando
de todos os streams ao mesmo tempo (todos rodam em paralelo, igual ao protótipo, que já
atualiza os 7 sensores em segundo plano mesmo fora da tela de detalhe):

```dart
class SensorsController {
  StreamSubscription<AccelerometerEvent>? _accelSub;
  StreamSubscription<GyroscopeEvent>? _gyroSub;
  StreamSubscription<MagnetometerEvent>? _magSub;
  StreamSubscription<BarometerEvent>? _baroSub;
  StreamSubscription<int>? _proxSub;
  StreamSubscription<int>? _lightSub;
  StreamSubscription<StepCount>? _stepSub;

  final ValueNotifier<SensorsState> state = ValueNotifier(SensorsState.initial());

  void startAll() {
    _accelSub = accelerometerEventStream().listen((e) {
      state.value = state.value.copyWith(accel: (e.x, e.y, e.z));
      _pushHistory('accel', _magnitude(e.x, e.y, e.z));
    });
    // ...mesma ideia para os demais sensores
  }

  void dispose() {
    _accelSub?.cancel(); _gyroSub?.cancel(); _magSub?.cancel();
    _baroSub?.cancel(); _proxSub?.cancel(); _lightSub?.cancel(); _stepSub?.cancel();
  }
}
```

### Historicidade (sparkline)

O protótipo guarda as **últimas 24 amostras** de cada sensor (um valor escalar por leitura —
magnitude `sqrt(x²+y²+z²)` para os sensores de 3 eixos, valor bruto para os demais) num buffer
circular simples, usado tanto pro gráfico de barras (sparkline) quanto pro relatório impresso.
Em Flutter, isso é uma fila de tamanho fixo:

```dart
class SensorHistory {
  final int maxSamples;
  final _buffer = <double>[];
  SensorHistory({this.maxSamples = 24});

  void push(double v) {
    _buffer.add(v);
    if (_buffer.length > maxSamples) _buffer.removeAt(0);
  }

  List<double> get samples => List.unmodifiable(_buffer);
}
```

### Informações do Dispositivo (tela irmã, dentro do mesmo hub)

Acessada de **Sensores → Sobre o aparelho**. Não é um "sensor" no sentido de stream contínuo,
mas usa pacotes parecidos (leitura pontual, não stream):

| Card | Pacote | Dados |
|---|---|---|
| Dispositivo | `device_info_plus` | modelo, fabricante, versão do SO, SDK |
| Aplicativo | `package_info_plus` | nome do pacote, versão, build number |
| Bateria | `battery_plus` | nível, estado (carregando/descarregando), `Battery().onBatteryStateChanged` para stream |
| Rede | `connectivity_plus` | tipo de conexão (Wi-Fi/dados móveis/offline), `Connectivity().onConnectivityChanged` |
| Tela | `MediaQuery.of(context)` | resolução, densidade, orientação — não precisa de pacote externo |
| Armazenamento | `path_provider` + `disk_space` (ou nativo via Platform Channel) | espaço livre/usado |

### Impressão de relatórios (ligação com o Nível 4)

O protótipo também ganhou uma tela central de **Relatórios** (`Ferramentas → Relatórios`) que
reaproveita o `PrinterService` do Nível 4 para gerar comprovantes a partir de outros dados do
app — vale registrar aqui porque cruza vários níveis:

- **Histórico filtrado** → mesmo filtro da tela de Histórico (Nível 6), formatado como lista
  no comprovante.
- **Dispositivo BLE conectado** → nome, endereço MAC e RSSI do dispositivo atual (Nível 2).
- **Informações da própria impressora** → modelo, firmware, protocolo ESC/POS.
- **Gráfico de um sensor** → como impressora térmica não tem bitmap fácil em modo texto, o
  protótipo desenha o histórico como **gráfico ASCII de blocos** (`▁▂▃▄▅▆▇█`), mapeando cada
  amostra pro caractere de altura correspondente — dá pra gerar isso em Dart com uma tabela de
  8 caracteres Unicode e `(valor - min) / (max - min)` normalizado, igual ao protótipo.

---

## 30. Estrutura de dados — Hive + Supabase

Esta seção reúne, num só lugar, tudo que é gravado localmente (Hive) e no backend (Supabase) — servindo de referência rápida para quando for implementar o `EquipmentRepository`, o `HistoryService` e as tabelas remotas.

### Visão geral

```
┌─────────────────────────┐        ┌──────────────────────────┐
│  Flutter App              │        │  Supabase (Postgres)       │
│                            │        │                            │
│  Hive: history             │───┐    │  equipments (catálogo)      │
│  (log append-only)         │   │    │  equipment_progress (opc.)  │
│                            │   │    │                            │
│  Hive: equipment_cache     │◄──┼────┤  ← fallback offline         │
│  (snapshot por id)         │   │    │                            │
│                            │   │    └──────────────────────────┘
│  Hive: settings            │   │
│  (preferências locais)     │   │
└─────────────────────────┘   └── EquipmentRepository.getById(id)
```

### Hive — boxes locais

#### 1. `history` — log de tudo (append-only)

Toda vez que algo acontece no app (leu tag, conectou BLE, chamou API, imprimiu, leu bateria, chamou o ESP32 via Wi-Fi), grava uma entrada nova. Nunca sobrescreve, só acumula. Modelo já definido na seção 28 (`HistoryItem`):

| Campo | Tipo | Exemplo |
|---|---|---|
| `id` | `String` (uuid) | `a1b2c3...` |
| `source` | `String` | `'nfc' \| 'ble' \| 'api' \| 'print' \| 'native' \| 'wifi'` |
| `action` | `String` | `'tag_read'`, `'connect'`, `'equipment_query'`, `'battery_level'` |
| `rawPayload` | `String` | o JSON/texto decodificado, ou uma descrição curta |
| `createdAt` | `DateTime` | `2026-08-06T14:13:00` |
| `success` | `bool` | `true` / `false` |
| `errorMessage` | `String?` | `null` ou `'TAG_NOT_WRITABLE'`, `'erro de rede'` |

Exemplos reais por categoria:

```
{ source: 'nfc',    action: 'tag_read',        rawPayload: '{"type":"equipment","id":"leg_press_01"}', success: true }
{ source: 'ble',    action: 'connect',         rawPayload: 'ESP32-NFC-Lab · RSSI -42dBm',              success: true }
{ source: 'api',    action: 'equipment_query', rawPayload: 'leg_press_01 → 200 OK',                    success: true }
{ source: 'api',    action: 'equipment_cache', rawPayload: 'leg_press_01 ← equipment_cache (Hive)',    success: true }
{ source: 'print',  action: 'print_receipt',   rawPayload: 'comprovante leg_press_01',                 success: true }
{ source: 'native', action: 'battery_level',   rawPayload: 'channel → 87%',                            success: true }
{ source: 'wifi',   action: 'http_get',        rawPayload: 'GET /status → 200 OK',                     success: true }
```

#### 2. `equipment_cache` — snapshot por id (upsert)

Não é log — é **estado atual**. Cada vez que o Backend consulta o Supabase com sucesso, sobrescreve a entrada daquele `id`. Usada só como fallback quando a rede cai (seção 25).

| Campo | Tipo |
|---|---|
| chave do box | `id` do equipamento (`String`) |
| valor | `Equipment` (json): `id, name, type, description, videoUrl, muscleGroups` |

Diferença chave: `history` cresce pra sempre (é um diário); `equipment_cache` tem no máximo 1 entrada por equipamento (é uma foto do último estado conhecido).

#### 3. `settings` — preferências do app (opcional)

Não fazia parte de nenhum nível original, mas com o seletor de tema e o dark mode do app, faz sentido persistir a escolha entre sessões. Pode ser um `Box<dynamic>` genérico (`Hive.box('settings')`), sem precisar de `HiveType`/adapter, já que é só key-value solto:

| Campo | Tipo | Exemplo |
|---|---|---|
| `colorTheme` | `String` | `'blue'`, `'xsystem'`, `'capri'`, `'material'`, `'neobrutalism'` |
| `darkMode` | `bool` | `true` |

### Supabase — tabelas remotas

#### Tabela `equipments` (catálogo, leitura pública)

Guarda os dados fixos de cada equipamento — o `id` é o mesmo valor gravado na tag NFC (`{ "type": "equipment", "id": "leg_press_01" }`).

```sql
create table equipments (
  id text primary key,               -- ex: 'leg_press_01' (mesmo id da tag NFC)
  name text not null,
  type text not null,                -- categoria: 'musculação' | 'cardio' | 'livre' ...
  description text,
  video_url text,
  muscle_groups text[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table equipments enable row level security;

create policy "equipments são públicos para leitura"
  on equipments for select
  using (true);
```

> ⚠️ Repare que esse `type` (categoria do equipamento, ex. `'musculação'`) é diferente do `type` do payload da tag NFC (`"type": "equipment"`, o discriminador do envelope JSON — seção 27). São dois campos com o mesmo nome em contextos diferentes; vale não confundir os dois na hora de nomear variáveis no código.

Seed de exemplo (os mesmos 3 mocks usados no protótipo `nfc-lab-blue.html`):

```sql
insert into equipments (id, name, type, description, muscle_groups) values
  ('leg_press_01',   'Leg Press',   'musculação', 'Máquina de leg press 45°', array['Quadríceps','Glúteos']),
  ('bench_press_02', 'Supino Reto', 'musculação', 'Banco com barra livre',    array['Peitoral','Tríceps']),
  ('pull_down_03',   'Puxada Alta', 'musculação', 'Polia alta com pegador',   array['Dorsais','Bíceps']);
```

#### Tabela `equipment_progress` (opcional — Fase 2, por usuário)

O protótipo simula `last_weight`, `next_weight` e `reps` como se fossem parte do próprio equipamento — mas na prática esses valores são **progresso de treino de cada usuário**, não uma característica fixa do equipamento. Faz mais sentido numa tabela separada, vinculada ao usuário autenticado:

```sql
create table equipment_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  equipment_id text not null references equipments(id) on delete cascade,
  last_weight numeric,
  next_weight numeric,
  reps integer,
  updated_at timestamptz not null default now(),
  unique (user_id, equipment_id)
);

alter table equipment_progress enable row level security;

create policy "usuário só vê o próprio progresso"
  on equipment_progress for select
  using (auth.uid() = user_id);

create policy "usuário só cria o próprio progresso"
  on equipment_progress for insert
  with check (auth.uid() = user_id);

create policy "usuário só atualiza o próprio progresso"
  on equipment_progress for update
  using (auth.uid() = user_id);
```

### Duas formas de estruturar, e o que muda

| | Fase 1 — Simples | Fase 2 — Com progresso por usuário |
|---|---|---|
| Tabelas | Só `equipments` (com `last_weight`/`next_weight`/`reps` embutidos) | `equipments` (catálogo) + `equipment_progress` (por usuário) |
| Autenticação | Não precisa | Precisa (`auth.users`, RLS por `user_id`) |
| Fidelidade ao protótipo mock | Idêntica — é exatamente o que `nfc-lab-blue.html` simula | Requer adaptar a tela Backend para também ler o progresso do usuário logado |
| Esforço | Baixo | Médio — precisa de tela de login e políticas RLS por usuário |

Recomendação: seguir o mesmo princípio das outras seções — implementar a Fase 1 primeiro (bate 100% com o mock e destrava a tela Backend), migrar para a Fase 2 depois, quando o app tiver autenticação de usuário.

---

## 31. Projetos sugeridos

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

## 32. Cuidados e erros comuns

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

## 33. Checklist completo

> 💡 **Ordem de dependência:** as fases abaixo seguem a ordem em que cada prática **pode de fato ser testada**. Um item só aparece numa fase quando tudo que ele precisa (hardware, serviço, tela) já foi implementado nas fases anteriores. Itens marcados com **⏳ requer** indicam explicitamente a dependência cruzada — não adianta tentar testá-los antes.

### Fase 1 — ESP32: Firmware base (sem pré-requisitos)

- [ ] Driver CP2102 instalado e placa reconhecida
- [ ] Arduino IDE instalada, com Board Manager do ESP32 configurado
- [ ] Placa `ESP32 Dev Module` e porta selecionadas
- [ ] Projeto Blink compilado e gravado
- [ ] LED piscando e monitor serial funcionando

### Fase 2 — Flutter: Base do app (sem pré-requisitos, pode rodar em paralelo à Fase 1)

- [ ] StatefulWidget e StatelessWidget
- [ ] Async/Await e Streams
- [ ] Tratamento de erros tipado (sealed classes)
- [ ] Permissões Android (manifest + permission_handler)
- [ ] Organização por features
- [ ] Separação entre data, domain e presentation
- [ ] Navegação com go_router

### Fase 3 — NFC isolado ⏳ *requer: Fase 2*

Testável sozinho, sem ESP32 nem backend — só com tags físicas.

- [ ] Validar disponibilidade NFC
- [ ] Iniciar e encerrar sessão corretamente
- [ ] Ler tag — Text Record, URI Record, External Type
- [ ] Extrair payload NDEF com tratamento de encoding
- [ ] Escrever texto, URL e JSON na tag
- [ ] Verificar `isWritable` antes de gravar
- [ ] Tratar todos os estados: idle, scanning, done, error
- [ ] Versionar payload com campo `version`

### Fase 4 — ESP32 como servidor BLE ⏳ *requer: Fase 1*

- [ ] Firmware BLE como servidor implementado
- [ ] UUIDs de Service e Characteristic definidos
- [ ] Callback `onWrite()` tratando comandos do Flutter
- [ ] `notify()` enviando dados para o Flutter
- [ ] Reconexão automática ao reiniciar advertising

### Fase 5 — Bluetooth BLE no Flutter ⏳ *requer: Fase 2 (app) + Fase 4 (ESP32 ligado e advertising)*

Sem o firmware da Fase 4 gravado e o ESP32 ligado, dá pra codar a tela mas não pra testar conexão real — só simulação.

- [ ] Solicitar permissões (BLUETOOTH_SCAN, BLUETOOTH_CONNECT, LOCATION)
- [ ] Fazer scan e listar dispositivos com RSSI
- [ ] Conectar ao ESP32 pelo nome "ESP32-NFC-Lab"
- [ ] Descobrir Services e Characteristics pelos UUIDs
- [ ] Ler dados de Characteristic
- [ ] Escrever comandos em Characteristic
- [ ] Escutar notificações via stream
- [ ] Implementar reconexão automática
- [ ] Cancelar subscriptions no dispose

### Fase 6 — Hive / Histórico local ⏳ *requer: Fase 2*

Pode ser feita em paralelo às Fases 3-5, sem depender delas.

- [ ] Inicializar Hive no main.dart
- [ ] Criar TypeAdapter com `@HiveType` e `@HiveField`
- [ ] Gerar adapter com build_runner
- [ ] Registrar adapter antes de `runApp`
- [ ] Salvar, listar, filtrar e atualizar eventos

### Fase 7 — Backend (Supabase) ⏳ *requer: Fase 6 (Hive, para o cache/fallback)*

- [ ] Criar tabelas no Supabase
- [ ] Consultar dados por ID da tag
- [ ] Implementar cache local com Hive
- [ ] Tratar erro de rede com fallback para cache
- [ ] Sincronizar eventos offline quando voltar internet

### Fase 8 — Impressora Térmica ⏳ *requer: Fase 5 (usa o mesmo transporte Bluetooth)*

- [x] Parear via Bluetooth (busca BLE, conexão e teste `ESC @` no `PrinterController`)
- [ ] Implementar EscPosBuilder com formatação (usar `esc_pos_utils_plus`, ver 26.3)
- [ ] Gerar e enviar recibo após leitura NFC
- [x] Criar preview visual do recibo na tela (`PrintPaper` em `PrinterTest`)
- [ ] Tratar falha de conexão e envio por chunks (hoje só existe o teste de 2 bytes)
- [ ] Ligar os botões "Imprimir", "PDF" e "Imprimir informações da impressora" (UI pronta, `onTap` vazio)

### Fase 9 — NFC com JSON tipado e Executor de ações ⏳ *requer: Fase 3 (parser só faz sentido com NFC já lendo tag)*

- [ ] Interpretar payload com parser validado (`NfcPayloadParser`)
- [ ] Executar `open_screen` — ⏳ requer só a Fase 2 (go_router)
- [ ] Executar `register_event` — ⏳ requer a Fase 6 (Hive)
- [ ] Executar `api_call` — ⏳ requer a Fase 7 (Backend)
- [ ] Executar `ble_command` — ⏳ requer a Fase 5 **com o ESP32 já conectado** (não só a tela pronta)
- [ ] Executar `print_receipt` — ⏳ requer a Fase 8 (Impressora)

> ⚠️ Repare que os 5 tipos de ação do executor não ficam todos testáveis ao mesmo tempo: dá pra validar `open_screen` assim que a Base (setup inicial) estiver pronta, mas só faz sentido testar `ble_command` de ponta a ponta depois que a Fase 5 estiver com uma conexão BLE real e ativa — testar antes disso só simula, sem validar a integração de verdade.

### Fase 10 — Avançado ⏳ *requer: todas as fases anteriores*

- [ ] Usar `compute` para parsing pesado em background
- [ ] Criar Isolate manual com SendPort/ReceivePort
- [ ] Criar automação multi-etapa configurável
- [ ] Implementar fluxo completo: NFC → BLE (ESP32) → API → impressão — ⏳ requer Fases 3, 5, 7 e 8 simultaneamente
- [ ] Implementar fluxo offline-first completo — ⏳ requer Fase 7 (fallback de cache)

### Fase 11 — Platform Channel (Nível 7) ⏳ *requer: Fase 2 — independente das demais, pode ser feita a qualquer momento após a base*

- [ ] Kotlin: registrar `MethodChannel('com.nfclab/device')` no `MainActivity` (`getBattery`, `getDeviceInfo`, `simulateError`)
- [ ] Dart: criar `NativeDeviceService` (`lib/feature/native/data/`) com `Stopwatch` para medir a latência do IPC
- [ ] Criar `NativeController` (`ValueNotifier` de resultado/loading/erro) e registrar no `service_locator`
- [ ] Montar `NativePage` conforme o HTML (diagrama, snippet com copiar, card de resultado, 3 botões, painel Kotlin)
- [ ] Gravar no histórico (`source: native`, `action: battery_level`) em sucesso e em erro
- [ ] Criar EventChannel para stream nativo contínuo (opcional — não aparece na tela do protótipo)

### Fase 12 — Sensores do Dispositivo (Nível 8) ⏳ *requer: Fase 2 — independente das demais*

- [ ] Adicionar `sensors_plus`, `proximity_sensor`, `pedometer` ao pubspec
- [ ] Criar `SensorsController` com um stream por sensor (acelerômetro, giroscópio, magnetômetro, barômetro, proximidade, luminosidade, pedômetro)
- [ ] Implementar buffer circular de histórico (24 amostras) por sensor
- [ ] Tela de detalhe com leitura ao vivo + sparkline
- [ ] Tela "Informações do dispositivo" com `device_info_plus`, `package_info_plus`, `battery_plus`, `connectivity_plus`
- [ ] Ligar botão "Imprimir gráfico" ao `PrinterService` do Nível 4 (gráfico ASCII de blocos)

---

# PARTE 4 — Estudo e Carreira

---

## 34. Plano de estudo diário

### Semana 1 — ESP32 Base + Blink

| Dia | Tarefa |
|-----|--------|
| 1 | Instalar driver CP2102 e Arduino IDE, configurar Board Manager do ESP32 |
| 2 | Gravar projeto Blink, testar LED e Monitor Serial |
| 3 | Estudar tasks com FreeRTOS via Arduino (`xTaskCreate`) |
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

## 35. Onde estudar sobre sua placa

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

*Guia unificado — ESP32-WROOM-32 · Chip D0WDQ6 · CP2102 · Arduino IDE (ESP-IDF opcional/avançado) · Flutter + NFC + BLE*
