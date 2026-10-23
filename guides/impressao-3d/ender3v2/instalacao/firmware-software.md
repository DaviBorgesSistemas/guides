# Instalação — Firmware e Software (Ender 3 V2)

*Arquivo auxiliar do [Manual de Upgrade da Ender 3 V2](../manual-upgrade.md). Contém as seções 24 e 27 a 32: nivelamento (tramming, malha, G29, UBL), Marlin customizado, Klipper completo, Mainsail/Fluidd + Moonraker, ADXL345/input shaping/pressure advance/macros, Sonic Pad e OctoPrint.*

> Preços **aproximados** e variáveis. Nomes de ambientes (`env`), pinos e versões mudam entre releases do Marlin e do Klipper: **confirme na documentação oficial da versão que você instalar** e use os arquivos de exemplo oficiais como base, não só os trechos deste guia.

> ⚠️ **Segurança:** nos primeiros testes com firmware novo (principalmente Klipper, Marlin customizado e placa nova), fique ao lado da impressora com a mão perto do interruptor, sem nada sobre a mesa, e **não deixe aquecendo sem supervisão**. Se o hotend/mesa não aquecer como esperado ou a temperatura "travar", desligue e retire da tomada. Chave 110V/220V da fonte conferida e **fonte nunca aberta**.

Navegação: [Voltar ao manual](../manual-upgrade.md) · [Mecânica e mesa](mecanica.md) · [Hotend e extrusão](hotend-extrusao.md) · [Eletrônica](eletronica.md) · [Extras](extras.md)

## Sumário deste arquivo

24. [Nivelamento: tramming, mesh bed leveling, G29 e UBL](#24-nivelamento-tramming-mesh-bed-leveling-g29-e-ubl)
27. [Marlin customizado com VS Code e PlatformIO](#27-marlin-customizado-com-vs-code-e-platformio)
28. [Klipper passo a passo completo](#28-klipper-passo-a-passo-completo)
29. [Mainsail, Fluidd e Moonraker](#29-mainsail-fluidd-e-moonraker)
30. [ADXL345, input shaping, pressure advance e macros](#30-adxl345-input-shaping-pressure-advance-e-macros)
31. [Creality Sonic Pad](#31-creality-sonic-pad)
32. [OctoPrint com Marlin](#32-octoprint-com-marlin)

---

## 24. Nivelamento: tramming, mesh bed leveling, G29 e UBL

**Objetivo:** primeira camada uniforme em toda a mesa.
**Custo:** R$ 0 | **Tempo:** 15–40 min | **Dificuldade:** Baixa-Média

### Conceitos
- **Tramming (nivelamento mecânico):** deixar a mesa o mais **paralela possível** aos eixos, usando os knobs. É obrigatório **mesmo com BLTouch**: a malha corrige pequenas ondulações, não uma mesa muito inclinada.
- **Mesh bed leveling (malha):** o sensor mede vários pontos e o firmware compensa por software (altura Z ajustada durante a impressão).
- **Z-offset:** distância entre o ponto onde o sensor dispara e o bico encostar na mesa (ajustado com papel).

### Passo a passo — Tramming manual (sem sensor ou com sensor)
1. Aqueça mesa (60 °C) e bico (~180 °C), **com a mesa sobre a temperatura de uso** (a mesa dilata).
2. `G28` (home).
3. Mova o bico para cada canto e ajuste o knob com o **papel A4** (leve atrito):
   - Marlin com o menu: **Preparar > Nivelar cantos** (se habilitado, `LEVEL_BED_CORNERS`).
   - Ou: `G0 X30 Y30 Z0 F3000` (cada canto) e `G0 X117 Y117 Z0` (centro).
4. Repita **duas ou três vezes** (um canto afeta os outros).
5. Em Klipper com sensor: `SCREWS_TILT_CALCULATE` informa quanto girar cada knob (requer configuração `[screws_tilt_adjust]`).

### Marlin — malha com G29 (Bilinear)
```gcode
G28            ; home
G29            ; faz a malha (grade de pontos)
M500           ; salva (a malha fica em EEPROM)
M420 S1 Z10    ; ativa a malha, desvanecendo a correção até 10 mm de altura
```
No `Configuration.h`:
```cpp
#define AUTO_BED_LEVELING_BILINEAR
#define GRID_MAX_POINTS_X 5      // 5x5 = 25 pontos (3x3 = 9 é mais rápido)
#define RESTORE_LEVELING_AFTER_G28
#define Z_SAFE_HOMING
```
Coloque `G29` no G-code inicial do fatiador, ou use `G28` e `M420 S1` com a malha salva.

### Marlin — UBL (Unified Bed Leveling)
UBL permite malha mais detalhada, edição manual e vários "slots" de malha. Ativar em `Configuration.h`:
```cpp
// #define AUTO_BED_LEVELING_BILINEAR
#define AUTO_BED_LEVELING_UBL
#define RESTORE_LEVELING_AFTER_G28
#define EEPROM_SETTINGS
#define GRID_MAX_POINTS_X 7      // UBL aceita malhas mais densas
```
Fluxo básico:
```gcode
G28            ; home
G29 P1         ; mede a malha automaticamente (com sonda)
G29 P3         ; preenche pontos que ficaram sem medida
G29 S1         ; salva a malha no slot 1
G29 F 10.0     ; (opcional) desvanecimento da correção
G29 A          ; ativa a malha
M500           ; salva configurações
```
Para carregar a malha em cada impressão: `G28` e `G29 L1` (carrega o slot 1) seguido de `G29 J` (inclinação) quando desejar.

### Z-offset
- Marlin: menu **Configuração > Offset Z** ou `M851 Z-1.20`; salve com `M500`. Ajuste durante a primeira camada ("babystepping"), com `M290 Z-0.05`.
- Klipper: `PROBE_CALIBRATE` seguido de `TESTZ Z=-0.1` / `ACCEPT` e `SAVE_CONFIG`. Durante a impressão, `SET_GCODE_OFFSET Z_ADJUST=0.02 MOVE=1`.

### Klipper — malha
```ini
[bed_mesh]
speed: 120
horizontal_move_z: 5
mesh_min: 20, 20            ; ajuste pelo offset do sensor
mesh_max: 190, 200
probe_count: 5, 5
algorithm: bicubic
fade_start: 1
fade_end: 10
```
Comandos: `G28` e `BED_MESH_CALIBRATE`, `SAVE_CONFIG` (e `BED_MESH_PROFILE LOAD=default` no `START_PRINT`).

### Verificação
Imprima o quadrado de primeira camada: sem sulcos, sem vãos entre as linhas.

### Problemas comuns
- **Primeira camada boa no centro, ruim nos cantos:** mesa empenada (vidro) ou tramming; use malha com mais pontos.
- **Malha bem feita, mas a primeira camada varia com a temperatura:** refaça a malha **com a mesa na temperatura de impressão**.
- **G29 falha com "Probing failed":** offset do sensor mal definido (a sonda sai da mesa), margens (`PROBING_MARGIN`) ou sensor sujo.

### Como reverter
Desative a malha (`M420 S0`) e volte para o nivelamento manual.

---

## 27. Marlin customizado com VS Code e PlatformIO

**Objetivo:** compilar um Marlin com as funções que você quer (BLTouch, Linear Advance, S-Curve, junction deviation, tela, etc.).
**Custo:** R$ 0 | **Tempo:** 1–3 h | **Dificuldade:** Média-Alta

### Pré-requisitos
- PC com **Visual Studio Code**, extensão **PlatformIO IDE** (instala toolchain na primeira abertura; pode demorar), e opcionalmente **Auto Build Marlin**.
- Código-fonte do **Marlin 2.1.x** (releases estáveis em `github.com/MarlinFirmware/Marlin`) e os **arquivos de exemplo** do repositório `MarlinFirmware/Configurations`.

### Passo a passo

1. **Baixe** o Marlin (ZIP da release 2.1.x estável) e extraia.
2. **Baixe** `Configurations` (da mesma versão) e localize o exemplo:
   - `config/examples/Creality/Ender-3 V2/CrealityV422/` (placa **4.2.2**)
   - `config/examples/Creality/Ender-3 V2/CrealityV427/` (placa **4.2.7**)
   - Há subpastas por tela/interface (ex.: `CrealityUI`), escolha a que corresponde à **tela DWIN de fábrica**.
3. **Copie** `Configuration.h` e `Configuration_adv.h` (e arquivos de tela/boot, se houver) para a pasta `Marlin/` do código-fonte (substitua os existentes).
4. **Abra** a pasta do Marlin no VS Code (File > Open Folder) e aguarde o PlatformIO indexar.
5. **Placa e ambiente:** em `Configuration.h`:
   ```cpp
   #define MOTHERBOARD BOARD_CREALITY_V422   // ou BOARD_CREALITY_V427
   ```
   Em `platformio.ini`:
   ```ini
   default_envs = STM32F103RE_creality
   ```
   (em versões 2.0.9.x, o nome é `STM32F103RET6_creality`; **confira a lista de ambientes na sua versão**). Para a SKR Mini E3 V3, use `STM32G0B1RE_btt` e `BOARD_BTT_SKR_MINI_E3_V3_0`.
6. **Edite as configurações principais**:
   ```cpp
   #define CUSTOM_MACHINE_NAME "Ender 3 V2"

   // Sensores de temperatura (100K NTC padrão Creality)
   #define TEMP_SENSOR_0     1
   #define TEMP_SENSOR_BED   1

   // Passos por mm (padrão de fábrica; recalibre o extrusor depois)
   #define DEFAULT_AXIS_STEPS_PER_UNIT   { 80, 80, 400, 93 }

   // Curso da mesa (valores do exemplo da V2; ajuste conforme seu hardware)
   #define X_BED_SIZE 220
   #define Y_BED_SIZE 220
   #define Z_MAX_POS  250
   ```
7. **BLTouch / CR Touch** (veja o guia de instalação na seção [23](eletronica.md#23-bltouch-e-cr-touch-instalação-pinagem-e-testes)):
   ```cpp
   #define BLTOUCH
   #define NOZZLE_TO_PROBE_OFFSET { -44, -10, 0 }  // SEUS valores
   #define PROBING_MARGIN 10
   #define MIN_PROBE_EDGE 10
   #define USE_PROBE_FOR_Z_HOMING
   #define Z_SAFE_HOMING
   #define AUTO_BED_LEVELING_BILINEAR   // ou UBL, ver seção 24
   #define GRID_MAX_POINTS_X 5
   #define RESTORE_LEVELING_AFTER_G28
   #define EEPROM_SETTINGS
   ```
   Desative o uso do Z-endstop físico como sonda (a placa define o pino da sonda **PB1**; o exemplo oficial do Marlin para a 4.2.x já está ajustado).
8. **Junction Deviation (em vez de jerk clássico)**, em `Configuration.h`:
   ```cpp
   #define JUNCTION_DEVIATION
   #define JUNCTION_DEVIATION_MM 0.013  // mm (ponto de partida)
   ```
   Em Marlin 2.1.x, junction deviation é o padrão. Com ele ativo, o "jerk" clássico (`CLASSIC_JERK`) fica desativado.
9. **S-Curve Acceleration** (`Configuration_adv.h`):
   ```cpp
   #define S_CURVE_ACCELERATION
   ```
   Suaviza as acelerações, reduzindo ruído e vibração. Exige um pouco mais de processamento; as placas 32-bit têm folga.
10. **Linear Advance** (`Configuration_adv.h`):
    ```cpp
    #define LIN_ADVANCE
    #if ENABLED(LIN_ADVANCE)
      #define ADV_K 0.22   // valor de partida; DEFINA o seu com o teste de K
    #endif
    ```
    Calibre o fator **K** com o teste de padrão K (imprima o "K-factor calibration pattern"); direct drive tende a K baixo (~0,02–0,10), Bowden K mais alto (~0,3–1,5, dependendo do tubo). Em Marlin, defina com `M900 K0.08` e salve com `M500`.
11. **Tela DWIN de fábrica** (Creality V2):
    ```cpp
    #define DWIN_CREALITY_LCD          // interface Creality
    // ou, em forks/versões que suportam: DWIN_LCD_PROUI (ProUI)
    ```
    Use o exemplo oficial para a sua revisão para obter o resto (porta serial do LCD etc.).
12. **PID, proteção térmica e limites:** **não desative** `THERMAL_PROTECTION_HOTENDS` e `THERMAL_PROTECTION_BED`. Limite do hotend (`HEATER_0_MAXTEMP`) deve respeitar seu hotend (PTFE de fábrica: ≤ 240 °C; all-metal: conforme o fabricante).
13. **Compilar:** na barra lateral do PlatformIO, **Project Tasks > (seu env) > General > Build** (ou ícone ✓ na barra inferior). Aguarde.
14. **Arquivo gerado:** `.pio/build/<env>/firmware-AAAAMMDD-HHMMSS.bin` (em alguns casos `firmware.bin`).
15. **Copie para o SD com nome único** (`E3V2_001.bin`) e grave (seção [22](eletronica.md#22-flash-de-firmware-sd-bootloader-e-st-link)).
16. **Após o flash:** `M502`, `M500` (reset de EEPROM), configure Z-offset (`M851`), e-steps, PID, e salve.

### Verificação
`M115` mostra o nome da máquina e versão; `M503` imprime as configurações; homing, malha e aquecimento funcionam.

### Problemas comuns
- **Erro de compilação:** versão de `Configuration.h` incompatível com a versão do Marlin (use arquivos da **mesma** versão); `#error` mostra a opção conflitante.
- **Firmware compila, mas a tela/placa não responde:** `MOTHERBOARD` incorreto, ambiente (`env`) errado.
- **Tela em branco:** falta `DWIN_CREALITY_LCD` ou a porta serial do LCD.
- **Heater error / thermal runaway:** `TEMP_SENSOR_0` incompatível com o termistor.

### Como reverter
Flash de volta do firmware anterior (guarde sempre o `.bin` que funcionava).

---

## 28. Klipper passo a passo completo

**Objetivo:** rodar o Klipper (firmware que calcula movimentos em um computador externo) na Ender 3 V2 com Raspberry Pi.
**Custo:** R$ 0 (Pi existente) a R$ 600 | **Tempo:** 2–4 h | **Dificuldade:** Média-Alta

> Aprofunda a [seção 10](../manual-upgrade.md#10-klipper--input-shaping-velocidade).

### Variações e limitações
- **Tela de fábrica (DWIN):** não é suportada nativamente pelo Klipper; a tela mostra pouco ou nada. Use **Mainsail/Fluidd** (navegador), um display compatível ou KlipperScreen.
- **Placa 4.2.2 vs 4.2.7:** o procedimento de compilar e gravar é o mesmo e o microcontrolador é da mesma família; confirme o chip (**STM32F103** ou **GD32F103**). **Mas os pinos dos motores NÃO são iguais:** nos arquivos oficiais do Klipper, a 4.2.7 (`generic-creality-v4.2.7.cfg`) troca os pinos de *step* e *dir* de X, Y, Z e do extrusor em relação à 4.2.2 (`printer-creality-ender3-v2-2020.cfg`). Por exemplo, o *step* do X é `PC2` na 4.2.2 e `PB9` na 4.2.7. Usar o arquivo da revisão errada faz os motores se moverem nos eixos trocados. **Identifique a revisão pela serigrafia da placa** e use o arquivo oficial correspondente como base.
- **Raspberry Pi:** Pi 3B+ ou Pi 4 (2 GB+) são bons; Pi Zero 2 W funciona para uso simples (sem câmera/ADXL pesados). Cartão microSD de qualidade (A1/A2, 16 GB+) e fonte de 5 V/3 A.

### Peças
Raspberry Pi + fonte oficial, microSD, cabo USB (A-Mini/micro conforme a placa; 4.2.x usa **Micro-USB ou Type-B**: confira), cartão SD para o flash da placa, cabo de rede (opcional).

### Passo a passo

#### Parte 1 — Raspberry Pi
1. Baixe o **Raspberry Pi Imager**.
2. **Sistema:** *Raspberry Pi OS Lite* (64-bit para Pi 4/3B+; verifique a versão suportada pelo Klipper na documentação, normalmente a atual estável).
3. Em **configurações avançadas** (ícone de engrenagem/Ctrl+Shift+X): defina **hostname** (ex.: `ender3`), **usuário/senha**, **Wi-Fi** (ou use cabo) e **ative SSH**.
4. Grave, insira no Pi e ligue.
5. Conecte via SSH: `ssh usuario@ender3.local` (ou pelo IP).
6. Atualize:
   ```bash
   sudo apt update && sudo apt full-upgrade -y
   sudo apt install git -y
   ```

#### Parte 2 — KIAUH (instalador)
```bash
cd ~
git clone https://github.com/dw-0/kiauh.git
./kiauh/kiauh.sh
```
No menu do KIAUH, escolha **Install** e instale, nesta ordem:
1. **Klipper**
2. **Moonraker**
3. **Mainsail** *ou* **Fluidd** (um só; aceite instalar o nginx)
4. (Opcional) **KlipperScreen**, **Crowsnest** (câmera, seção 33), **mobileraker** etc.

#### Parte 3 — Compilar o firmware do Klipper
```bash
cd ~/klipper
make menuconfig
```
No menu, para a Creality 4.2.2/4.2.7:
- **Enable extra low-level configuration options**
- **Micro-controller Architecture:** STMicroelectronics STM32
- **Processor model:** STM32F103
- **Bootloader offset:** **28KiB bootloader**
- **Clock Reference:** **8 MHz crystal**
- **Communication interface:** **Serial (on USART1 PA10/PA9)**

Salve (`Q`, `Y`) e compile:
```bash
make clean
make
```
O arquivo estará em `~/klipper/out/klipper.bin`.

#### Parte 4 — Gravar o firmware na placa
1. Copie `klipper.bin` do Pi para o PC (por exemplo `scp usuario@ender3.local:~/klipper/out/klipper.bin .`) ou use o gerenciador de arquivos (WinSCP).
2. Coloque **um único arquivo** no microSD (FAT32), com **nome novo** (ex.: `klipper_001.bin`).
3. **Desligue a impressora**, insira o SD, **ligue**; aguarde ~20 s.
4. Conecte a impressora ao Pi pelo USB, **retire o SD** e ligue a impressora.
5. Descubra o dispositivo serial:
   ```bash
   ls /dev/serial/by-id/*
   ```
   Algo como `/dev/serial/by-id/usb-1a86_USB_Serial-if00-port0` (conversor CH340 da placa).

> ⚠️ **Alimentação via USB:** em alguns casos, o USB da placa e o Pi se alimentam mutuamente (retroalimentação de 5 V). Uma solução comum é **isolar o pino de 5 V do cabo USB** (fita isolante no pino 1 do conector USB-A) ou usar um cabo/adaptador sem o fio de 5 V. Em placas com jumper de alimentação USB (como a SKR), siga o manual.

#### Parte 5 — printer.cfg (exemplo comentado para Ender 3 V2, placa **4.2.2**)

> ⚠️ **Os pinos abaixo são os da placa 4.2.2**, conferidos com o arquivo oficial `config/printer-creality-ender3-v2-2020.cfg` do repositório do Klipper. Se a sua placa for a **4.2.7**, os pinos de *step*/*dir* dos motores são outros: use como base o arquivo oficial `config/generic-creality-v4.2.7.cfg`. Veja a seção de variações acima.

Edite o `printer.cfg` pelo Mainsail/Fluidd (aba **Machine**). **Use este exemplo como roteiro e compare com o arquivo oficial da sua revisão**, e ajuste:

```ini
# ===== MCU e serial =====
[mcu]
serial: /dev/serial/by-id/usb-1a86_USB_Serial-if00-port0   # use o SEU, do 'ls /dev/serial/by-id/*'
restart_method: command      # como no arquivo oficial da Creality 4.2.x

[printer]
kinematics: cartesian
max_velocity: 200            # comece conservador; suba depois do input shaping
max_accel: 2000              # idem
max_z_velocity: 10
max_z_accel: 100

# ===== Eixos (Creality 4.2.x; confirme com o arquivo oficial) =====
[stepper_x]
step_pin: PC2
dir_pin: PB9                 # se o eixo andar ao contrario, adicione/remova o '!'
enable_pin: !PC3
microsteps: 16
rotation_distance: 40        # GT2 20 dentes
endstop_pin: ^PA5
position_endstop: 0
position_max: 235
homing_speed: 50

[stepper_y]
step_pin: PB8
dir_pin: PB7
enable_pin: !PC3
microsteps: 16
rotation_distance: 40
endstop_pin: ^PA6
position_endstop: 0
position_max: 235
homing_speed: 50

[stepper_z]
step_pin: PB6
dir_pin: !PB5
enable_pin: !PC3
microsteps: 16
rotation_distance: 8         # fuso T8 de 4 inícios (400 passos/mm)
endstop_pin: ^PA7            # com BLTouch use: probe:z_virtual_endstop
position_max: 250
position_min: -5

# ===== Extrusor =====
[extruder]
step_pin: PB4
dir_pin: PB3                 # sem '!' no arquivo oficial da 4.2.2
enable_pin: !PC3
microsteps: 16
rotation_distance: 34.406    # ~93 passos/mm (valor oficial da 4.2.2; a 4.2.7 usa 33.5); CALIBRE depois
nozzle_diameter: 0.400
filament_diameter: 1.750
heater_pin: PA1
sensor_type: EPCOS 100K B57560G104F
sensor_pin: PC5
control: pid                 # rode PID_CALIBRATE e SAVE_CONFIG (valores gerados automaticamente)
min_temp: 0
max_temp: 250                # respeite o limite do seu hotend (PTFE de fabrica ~240)
pressure_advance: 0.0        # calibre na seção 30

# ===== Mesa =====
[heater_bed]
heater_pin: PA2
sensor_type: EPCOS 100K B57560G104F
sensor_pin: PC4
control: pid
min_temp: 0
max_temp: 110

# ===== Ventiladores =====
[fan]                        # ventilador da peça
pin: PA0

# Obs.: nas placas Creality 4.2.x os ventiladores do dissipador do hotend e da caixa da placa
# ficam ligados direto (sempre ligados), entao nao precisam de bloco no printer.cfg.

# ===== BLTouch / CR Touch (opcional) =====
# Pinos do conector do sensor: o arquivo oficial da 4.2.7 define PROBE_IN=PB0 (controle) e
# PROBE_OUT=PB1 (sinal), o que bate com os pinos abaixo. Na 4.2.2 confirme na documentação da placa.
#[bltouch]
#sensor_pin: ^PB1
#control_pin: PB0
#x_offset: -44              # meça os SEUS offsets
#y_offset: -10
#z_offset: 0                # ajuste com PROBE_CALIBRATE
#
#[safe_z_home]
#home_xy_position: 117, 117  # posicao em que a sonda fica sobre a mesa
#speed: 100
#z_hop: 10
#z_hop_speed: 5
#
#[bed_mesh]
#speed: 120
#horizontal_move_z: 5
#mesh_min: 20, 20
#mesh_max: 190, 200
#probe_count: 5, 5

# ===== Nivelamento assistido =====
[screws_tilt_adjust]
screw1: 31, 31               # posicao dos parafusos relativa ao bico (ajuste)
screw1_name: frente esq.
screw2: 205, 31
screw2_name: frente dir.
screw3: 205, 205
screw3_name: tras dir.
screw4: 31, 205
screw4_name: tras esq.
horizontal_move_z: 10
speed: 100
screw_thread: CW-M4

# ===== Funcoes de sistema =====
[virtual_sdcard]
path: ~/printer_data/gcodes
[pause_resume]
[display_status]
[respond]
[exclude_object]
[idle_timeout]
timeout: 1800

[include mainsail.cfg]       # ou fluidd.cfg (instalado pelo KIAUH), defina apenas um
```

> Se você mudar os ventiladores para saídas controladas (por exemplo, na SKR Mini E3 V3), use `[heater_fan]`/`[controller_fan]` com os pinos do arquivo oficial da sua placa. Quando o Klipper salvar PID e offsets com `SAVE_CONFIG`, ele cria o bloco `#*# <---- SAVE_CONFIG ---->` no fim do arquivo: **não edite esse bloco**.

#### Parte 6 — Testes iniciais
1. **Reinicie:** botão **Firmware Restart** no Mainsail. Deve aparecer **"Ready"**.
2. **Endstops:** `QUERY_ENDSTOPS` (com e sem pressionar cada chave).
3. **Motores:** `STEPPER_BUZZ STEPPER=stepper_x` (move o motor um pouco para frente e para trás); repita para Y, Z.
4. **Temperaturas:** veja a leitura (ambiente ~20–30 °C).
5. **PID:**
   ```gcode
   PID_CALIBRATE HEATER=extruder TARGET=210
   PID_CALIBRATE HEATER=heater_bed TARGET=60
   SAVE_CONFIG
   ```
6. **Homing:** `G28`, mão no interruptor.
7. **Rotation distance do extrusor:** marque 120 mm no filamento, extruda 100 mm com o hotend quente (`G91`, `G1 E100 F100`) e calcule `nova = atual × 100 / extrudado`.

### Verificação
`G28` completo, aquecimento estável, extrusão calibrada, primeira camada ok.

### Problemas comuns
- **"Unable to open serial port":** caminho do `by-id` errado, cabo, ou outro programa usando a porta (OctoPrint).
- **"MCU 'mcu' shutdown" / "Timer too close":** firmware gravado com configuração errada (bootloader offset, clock); recompile e grave de novo.
- **"Unable to connect/Lost communication":** cabo USB ruim, fonte do Pi fraca, retroalimentação de 5 V.
- **"Heater extruder not heating at expected rate":** cartucho solto, termistor ruim, ou `max_power`/PID; verifique a fiação.
- **Eixo inverte direção:** `!` no `dir_pin`.

### Como reverter
Grave o firmware Marlin anterior pelo SD (seção 22) e desligue o Pi.

---

## 29. Mainsail, Fluidd e Moonraker

**Objetivo:** controlar a impressora pelo navegador (celular/PC), com histórico, fila e atualizações.
**Custo:** R$ 0 | **Tempo:** 30–60 min | **Dificuldade:** Baixa-Média

### O que cada um faz
- **Klipper:** firmware/"cérebro" que roda no Pi.
- **Moonraker:** servidor (API) que liga Klipper à interface web, câmera, notificações e atualizações.
- **Mainsail / Fluidd:** interfaces web (escolha uma; as duas funcionam com o mesmo Moonraker).

### Passo a passo
1. Se instalou via KIAUH (seção 28), abra `http://ender3.local` (ou o IP do Pi). A interface aparece.
2. **Machine:** edite `printer.cfg` e `moonraker.conf` (o Mainsail/Fluidd tem editor).
3. **Moonraker (`moonraker.conf`) exemplo:**
   ```ini
   [server]
   host: 0.0.0.0
   port: 7125

   [authorization]
   trusted_clients:
       192.168.0.0/24      # ajuste para sua rede (ex.: 192.168.1.0/24)
       127.0.0.0/8
       ::1/128
   cors_domains:
       http://*.local
       http://*.lan

   [file_manager]
   enable_object_processing: True   # permite cancelar objetos (exclude_object)

   [history]                        # histórico de impressões

   [octoprint_compat]               # compatibilidade (fatiadores que enviam como OctoPrint)

   [update_manager]                 # atualiza Klipper/Moonraker/Mainsail pela interface
   ```
4. **Upload de G-code** pelo navegador, ou direto do fatiador (Cura via plugin "OctoPrint Connection", PrusaSlicer/OrcaSlicer via host OctoPrint apontando para o IP).
5. **Atualizações:** na aba **Machine > Update Manager**, atualize regularmente; reinicie o serviço depois.

> ⚠️ **Não exponha o Moonraker/Mainsail diretamente na internet** (port-forwarding). Para acesso remoto, use VPN (por exemplo, WireGuard/Tailscale) ou um serviço remoto autenticado.

### Verificação
A interface mostra temperatura, posição, e responde ao jog manual.

### Problemas comuns
- **"Moonraker não conecta ao Klipper":** serviço `klipper` fora (`sudo systemctl status klipper`), ou erro no `printer.cfg`.
- **Interface não carrega:** `nginx` parado; reinicie o serviço.
- **Cors/trusted clients:** IP fora do `trusted_clients`.

### Como reverter
Desinstale pelo KIAUH (menu Remove).

---

## 30. ADXL345, input shaping, pressure advance e macros

**Objetivo:** medir a ressonância real da máquina, ajustar o input shaper, o pressure advance e padronizar o início/fim das impressões.
**Custo:** R$ 40–70 (ADXL345) | **Tempo:** 1–2 h | **Dificuldade:** Média-Alta

### Parte A — ADXL345 ligado ao Raspberry Pi

Use um ADXL345 em placa breakout (módulo comum). **Alimente com 3,3 V** (não use 5 V em módulos sem regulador).

```
 ADXL345 (módulo)         Raspberry Pi (cabeçalho de 40 pinos)
 ┌────────┐
 │ VCC    │ ─────────────  Pino 1  (3,3 V)
 │ GND    │ ─────────────  Pino 6  (GND)
 │ CS     │ ─────────────  Pino 24 (GPIO8 / SPI0 CE0)
 │ SDO    │ ─────────────  Pino 21 (GPIO9 / MISO)
 │ SDA    │ ─────────────  Pino 19 (GPIO10 / MOSI)
 │ SCL    │ ─────────────  Pino 23 (GPIO11 / SCLK)
 └────────┘
```
Cabo **curto (< 25 cm)**, de preferência trançado (fios SDA/SCL/CS separados).

**Montagem:** fixe o sensor **rígido** (parafuso/suporte impresso):
- Para medir X: no **carro do hotend**.
- Para medir Y: na **mesa**.

**Software no Pi:**
1. Habilite SPI: `sudo raspi-config` > Interface Options > SPI.
2. Instale dependências (conforme a doc oficial do Klipper para sua versão do SO):
   ```bash
   sudo apt update
   sudo apt install python3-numpy python3-matplotlib libatlas-base-dev libopenblas-dev
   ~/klippy-env/bin/pip install -v numpy
   ```
3. Instale o "MCU Linux" (para o Pi atuar como segundo microcontrolador):
   ```bash
   cd ~/klipper
   make menuconfig       # Micro-controller Architecture: Linux process
   sudo service klipper stop
   make flash
   sudo service klipper start
   sudo usermod -a -G tty $USER
   ```
   (e instale o serviço `klipper-mcu` conforme a documentação — `scripts/klipper-mcu.service`).
4. No `printer.cfg`:
   ```ini
   [mcu rpi]
   serial: /tmp/klipper_host_mcu

   [adxl345]
   cs_pin: rpi:None
   spi_bus: spidev0.0

   [resonance_tester]
   accel_chip: adxl345
   probe_points:
       117, 117, 20     # centro da mesa, 20 mm de altura
   ```
5. **Teste do sensor:** `ACCELEROMETER_QUERY` (deve retornar valores, com Z próximo de ±9800 mm/s²) e `MEASURE_AXES_NOISE`.

### Parte B — Input shaping
1. `G28`.
2. `SHAPER_CALIBRATE` (testa X e Y; leva alguns minutos; a máquina vibra bastante).
3. `SAVE_CONFIG` grava no `printer.cfg`:
   ```ini
   [input_shaper]
   shaper_freq_x: <frequência medida>
   shaper_type_x: <tipo sugerido, ex.: mzv ou ei>
   shaper_freq_y: <idem>
   shaper_type_y: <idem>
   ```
4. Respeite o tipo sugerido: shapers mais "fortes" (2hump_ei, 3hump_ei) reduzem a aceleração máxima possível. As frequências de X e Y costumam ser diferentes; se estiverem muito distantes entre si, reveja a tensão das correias (seção 12).
5. Defina aceleração coerente com o shaper (o Klipper informa a aceleração máxima sugerida): `SET_VELOCITY_LIMIT ACCEL=3000` para testar.
6. Gráficos: `TEST_RESONANCES AXIS=X` e o script `calibrate_shaper.py` geram CSV/PNG em `/tmp` (veja a doc "Measuring Resonances").

### Parte C — Pressure Advance (equivalente ao Linear Advance)
1. Fatie uma **torre de calibração** (retângulo quadrado, 1 perímetro, sem preenchimento, velocidade alta).
2. No início:
   ```gcode
   SET_VELOCITY_LIMIT SQUARE_CORNER_VELOCITY=1 ACCEL=500
   TUNING_TOWER COMMAND=SET_PRESSURE_ADVANCE PARAMETER=ADVANCE START=0 FACTOR=.005   ; direct drive
   ; para Bowden use FACTOR=.020
   ```
3. Imprima, meça a altura (mm) onde os cantos estão melhores, e calcule: `pressure_advance = START + FACTOR × altura`.
4. Grave em `[extruder]`: `pressure_advance: 0.05` (exemplo) e `RESTART`.
5. Valores típicos: direct drive ~0,03–0,08; Bowden ~0,4–1,0 (varia com tubo e temperatura).

### Parte D — Macros START_PRINT / END_PRINT
No `printer.cfg`:
```ini
[gcode_macro START_PRINT]
gcode:
    {% set BED_TEMP = params.BED_TEMP|default(60)|float %}
    {% set EXTRUDER_TEMP = params.EXTRUDER_TEMP|default(200)|float %}
    M140 S{BED_TEMP}                                     ; mesa (sem esperar)
    M104 S150                                            ; bico morno (evita vazar no homing)
    G28                                                  ; home
    # BED_MESH_CALIBRATE                                 ; descomente se tiver sonda
    M190 S{BED_TEMP}                                     ; espera mesa
    M109 S{EXTRUDER_TEMP}                                ; espera bico
    G92 E0
    G1 Z2.0 F3000
    G1 X10 Y20 Z0.3 F5000                                ; linha de purga
    G1 X10 Y200 Z0.3 F1500 E15
    G1 X10.4 Y200 Z0.3 F5000
    G1 X10.4 Y20 Z0.3 F1500 E30
    G92 E0
    G1 Z2 F3000

[gcode_macro END_PRINT]
gcode:
    M400
    G91
    G1 E-2 F2700                  ; retrai
    G1 Z10 F600                   ; sobe 10 mm
    G90
    G1 X0 Y220 F3000              ; estaciona (peça acessível)
    M104 S0
    M140 S0
    M106 S0
    M84
```
No **Cura** (G-code inicial):
```gcode
START_PRINT BED_TEMP={material_bed_temperature_layer_0} EXTRUDER_TEMP={material_print_temperature_layer_0}
```
E G-code final: `END_PRINT`.
No **PrusaSlicer/OrcaSlicer** (variáveis do fatiador): `START_PRINT BED_TEMP=[first_layer_bed_temperature] EXTRUDER_TEMP=[first_layer_temperature]`.

### Aumento gradual de velocidade
Comece com `max_velocity` 100, `max_accel` 2000–3000 e suba gradualmente; um limite realista para a V2 sem reforços é ~100–150 mm/s (veja a seção 10). Cheque sub-extrusão (hotend) e ringing.

### Verificação
`SHAPER_CALIBRATE` mostra frequências estáveis em repetição; cantos limpos nas peças de teste, sem sub-extrusão.

### Problemas comuns
- **ADXL345 não responde ("Invalid adxl345 id"):** fiação (SPI), SPI desabilitado, alimentação de 5 V indevida, cabo longo.
- **Resultados muito diferentes a cada rodada:** sensor solto ou carro com folga (excêntricos, seção 13).
- **Erro de memória/numpy:** instale as dependências na venv do Klipper.

### Como reverter
Remova `[input_shaper]` e `pressure_advance`; ou use `SET_INPUT_SHAPER SHAPER_FREQ_X=0 SHAPER_FREQ_Y=0` para testar.

---

## 31. Creality Sonic Pad

**Objetivo:** Klipper pronto, em um tablet dedicado, sem montar Raspberry Pi.
**Custo:** R$ 400–750 | **Tempo:** 1–2 h | **Dificuldade:** Média

### Variações e limitações
- O Sonic Pad usa o Klipper adaptado pela Creality, com **interface própria** (não é exatamente o Mainsail) e menos liberdade de personalização que o Pi. As atualizações dependem da Creality.
- O assistente de configuração do Sonic Pad suporta a Ender 3 V2 e **oferece o firmware que deve ser gravado na placa** — **siga o manual atualizado da Creality** para o modelo e a revisão da sua placa (o procedimento exato pode mudar entre versões).
- O **acelerômetro** acompanha o conjunto, para o input shaping.

### Passo a passo (visão geral)
1. Ligue o Sonic Pad na fonte USB e conecte ao Wi-Fi.
2. Atualize o firmware do Pad, se solicitado.
3. No assistente de **adição de impressora**, escolha **Ender 3 V2** e siga as instruções, **gravando na placa o firmware indicado** (pelo SD, conforme seção [22](eletronica.md#22-flash-de-firmware-sd-bootloader-e-st-link)).
4. Conecte o **cabo USB** entre o Pad e a impressora.
5. Realize o **auto-ajuste** (Z-offset, vibração) conforme o assistente.
6. Imprima via fatiador compatível (Creality Print / Cura com plugin).

### Problemas comuns
- Pad não encontra a impressora: cabo ruim, firmware errado, revisão da placa.
- Reinicializações: alimentação USB insuficiente.

### Como reverter
Grave o Marlin pelo SD e volte a usar a impressora como antes.

---

## 32. OctoPrint com Marlin

**Objetivo:** controlar a impressora pela rede (envio de G-code, monitoramento, timelapse) mantendo o Marlin.
**Custo:** R$ 0 (Pi existente) | **Tempo:** 30–60 min | **Dificuldade:** Baixa-Média

> OctoPrint **não é compatível com Klipper** (Klipper usa Mainsail/Fluidd; é possível ter OctoPrint+Klipper, mas não é o fluxo recomendado aqui). OctoPrint trabalha com **Marlin** via USB serial.

### Passo a passo
1. **Raspberry Pi Imager:** *Other specific-purpose OS > 3D printing > OctoPi* (versão estável). Em configurações avançadas, defina hostname (ex.: `octopi`), usuário/senha, Wi-Fi e SSH.
2. Grave, ligue o Pi e acesse `http://octopi.local`.
3. **Assistente de configuração:** crie o usuário de acesso, e escolha o perfil da impressora (área de impressão, bico e extrusor).
4. **Conecte:** em *Connection*, porta `/dev/ttyUSB0` (conversor CH340 da placa), **baud rate 115200** (valor comum de firmware Creality; o seu firmware customizado pode usar outro valor — confira `SERIAL`/`BAUDRATE`).
5. **Desabilite a alimentação via USB** se a impressora e o Pi se alimentarem mutuamente (fita no pino de 5 V do cabo USB).
6. **Plugins recomendados:** Bed Level Visualizer, Octolapse (timelapse), PSU Control (opcional), Print Time Genius, Obico (monitoramento IA).
7. **Câmera:** conecte a webcam USB (a OctoPi traz o streamer; câmera na seção [33](extras.md#33-câmera-timelapse-e-iluminação-led)).
8. **Fatiador:** configure Cura/PrusaSlicer para enviar para `octopi.local` (usando a chave de API, em *Settings > API*).

### Problemas comuns
- **Desconecta no meio da impressão:** cabo USB, alimentação do Pi, ou interferência; tente cabo curto com ferrite.
- **Impressora reinicia ao conectar:** reset por DTR; configure o OctoPrint para não resetar (opção avançada), ou use fita no pino de reset do cabo.
- **Não lista a porta:** cabo só de carga, ou driver CH340 ausente.

### Como reverter
Desconecte o Pi e imprima de cartão SD como antes.
