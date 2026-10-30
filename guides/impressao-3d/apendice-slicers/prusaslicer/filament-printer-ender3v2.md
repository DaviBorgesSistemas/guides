# PrusaSlicer — Filament Settings, Printer Settings e Ender 3 V2

Parte 3 do guia de PrusaSlicer. Voltar ao [índice do PrusaSlicer](README.md) · anterior: [Print Settings](print-settings.md).

---

# Parte A — Aba Filament Settings

Páginas: **Filament · Cooling · Advanced · Filament Overrides · Custom G-code · Notes · Dependencies**. (Em versões recentes a ordem é essa; algumas versões mostram a página de temperatura dentro de *Filament*.)

## A.1 Filament

| Opção | Explicação |
|---|---|
| **Color** | Cor usada na visualização (e na pintura multicolor). |
| **Diameter** | Diâmetro do filamento (1,75 mm). **Meça** com paquímetro em 3–5 pontos e use a média se a bobina for de qualidade duvidosa. |
| **Extrusion multiplier** | Multiplicador de fluxo (padrão 1,0). Corrija para 0,90–1,05 após calibrar (ver Ferramentas e recursos). Menor = menos filamento; maior = mais. |
| **Density** | Densidade em g/cm³ (só para estimar peso/custo). PLA ~1,24; PETG ~1,27; ABS ~1,04; TPU ~1,2. |
| **Cost** | Preço por kg (estimativa de custo). |
| **Spool weight** | Peso da bobina vazia (estatística). |

### Temperature

| Opção | Explicação |
|---|---|
| **Extruder — First layer** | Temperatura do bico na 1ª camada. Pode ser 5 °C maior que "Other layers" para melhor aderência. |
| **Extruder — Other layers** | Temperatura nas demais camadas. |
| **Bed — First layer** | Temperatura da mesa na 1ª camada. |
| **Bed — Other layers** | Temperatura da mesa nas demais. Pode ser menor que a 1ª camada. |

Faixas típicas (ver detalhes em [03 — Materiais](../../03-materiais-filamentos.md)): PLA 190–215 / mesa 55–65; PETG 225–250 / mesa 70–85; ABS/ASA 230–255 / mesa 90–110 (com enclausuramento); TPU 210–235 / mesa 30–60. **Siga o rótulo da bobina** e ajuste com torre de temperatura. **Na Ender 3 V2 de fábrica** o teto é **~240 °C no bico** (hotend com tubo PTFE até o bico) e **~100 °C na mesa**, sem enclausuramento: PETG e ABS ficam na parte baixa das faixas (até 240 °C); acima disso, só com [hotend all-metal](../../ender3v2/instalacao/hotend-extrusao.md).

## A.2 Cooling

| Opção | Explicação |
|---|---|
| **Keep fan always on** | Ventoinha do hotend/peça sempre ligada na velocidade mínima. |
| **Enable auto cooling** | Liga o controle automático de ventoinha conforme o tempo da camada. |
| **Fan speed — Min / Max** | Velocidade mínima e máxima (%) da ventoinha de camada. O PrusaSlicer interpola conforme o tempo da camada. PLA: min ~100 / max 100; PETG: 30–50 / 50–70; ABS: 0 / 0–20; TPU: 50–100. |
| **Bridges fan speed** | Ventoinha nas pontes (100% em geral). |
| **Disable fan for the first N layers** | Desliga a ventoinha nas primeiras camadas (típico 1–3; ABS: 5–10 ou sempre). |
| **Full fan speed at layer** | Chega à velocidade máxima gradualmente até esta camada (0 = desabilitado). |
| **Slow down if layer print time is below** | Se a camada imprime em menos que este tempo, reduz velocidade (peças pequenas). Típico 5–15 s para PLA. |
| **Min print speed** | Piso da redução de velocidade (típico 10–15 mm/s). |

> **Cuidado — ABS/ASA**: ventoinha forte causa *warping/delaminação*. Mantenha em 0–20% e use *draft shield*/enclosure.

> **Dica**: em peças muito pequenas, **Slow down if layer print time is below** evita que o plástico acumule calor (derretendo detalhes). Veja o equivalente "Minimum Layer Time" no Cura.

## A.3 Advanced (Filament properties)

| Opção | Explicação |
|---|---|
| **Filament type** | PLA, PET, ABS, ASA, FLEX, PA, PC, PVA, HIPS etc. Usado por perfis de compatibilidade e (em versões recentes) para avisos sobre temperatura/enclausuramento. |
| **Soluble material** | Marca materiais solúveis (PVA/BVOH) para suportes com 2 extrusores. |
| **Abrasive material** | Marca filamentos abrasivos (fibra de carbono etc.) em versões recentes; usado em avisos do bico. |
| **Shrinkage (XY)** | Compensa encolhimento do material (ABS/ASA/PC) — **2.7+** (aprox.). Valor em % (ex.: 100% = sem compensação; 99,5% = compensa encolhimento). |
| **Max volumetric speed** | Limite de fluxo **por filamento** (sobrescreve o global quando maior que 0). Ex.: PLA 10–12, PETG 8–10, TPU 2–4 mm³/s num hotend padrão. |
| **Loading/Unloading speed, Ramming** | Parâmetros de MMU/trocas de ferramenta (ver Ferramentas e recursos). |

## A.4 Filament Overrides (retração por filamento)

Você pode sobrescrever a retração do **Printer Settings** *por filamento* — ex.: TPU pede quase nenhuma retração; PETG pede menos velocidade. Cada campo tem checkbox: se desmarcado, vale o valor da impressora.

| Opção | Explicação |
|---|---|
| **Length** | Quanto o filamento é puxado de volta (mm). |
| **Lift Z** | Elevação do bico ao retrair (mm). |
| **Lift Z above / below** | Aplica a elevação só acima/abaixo de certa altura Z. |
| **Retraction Speed** | Velocidade da retração (mm/s). |
| **Deretraction Speed** | Velocidade do retorno (0 = igual à de retração). |
| **Extra length on restart** | Quantidade extra ao retomar (mm). |
| **Minimum travel after retraction** | Só retrai se o deslocamento for maior que isso (mm). |
| **Retract on layer change** | Retrai na troca de camada. |
| **Wipe while retracting** | Move o bico levemente enquanto retrai para "limpar" o fio. |

Para os valores de retração por material e tipo de extrusor, ver [Parte C](#c3-retração-bowden-x-direct-drive).

## A.5 Custom G-code (por filamento)

| Opção | Explicação |
|---|---|
| **Start G-code** | Rodado **no início do filamento**, após o *Start G-code* da impressora. É o local ideal para **Pressure Advance/Linear Advance** (`M900 K...` no Marlin; `SET_PRESSURE_ADVANCE ADVANCE=...` no Klipper) — o valor é específico de cada filamento. |
| **End G-code** | Rodado ao final (antes do End G-code da impressora). |

Exemplo (Marlin com Linear Advance habilitado no firmware):

```
; Start G-code do filamento PLA
M900 K0.06 ; ajuste conforme calibração (ver Ferramentas e recursos)
```

> **Cuidado**: se o firmware não tem *Linear Advance* ativado (muitos Marlin padrão de Ender não têm), `M900` não faz nada (ou dá erro "Unknown command") — veja Ferramentas e recursos.

## A.6 Notes e Dependencies

* **Notes**: anotações do filamento (marca, lote, temperatura testada).
* **Dependencies**: impressoras compatíveis (ver [PrusaSlicer — seção 5.2](README.md#52-compatibilidade-aba-dependencies)).

---

# Parte B — Aba Printer Settings

Páginas: **General · Custom G-code · Machine limits · Extruder 1 (Extruder 2…) · Notes · Dependencies**.

## B.1 General

### Size and coordinates

| Opção | Explicação |
|---|---|
| **Bed shape** | Botão **Set…** abre o diálogo: **Size** (X, Y), **Origin** (deslocamento da origem; Ender 3 V2: 0,0 no canto frontal esquerdo), **Rectangular / Circular / Custom** (para deltas: circular). |
| **Max print height** | Altura máxima (mm). Ender 3 V2: **250**. |
| **Z offset** | Desvio de Z aplicado a todos os movimentos (positivo afasta bico da mesa). **Prefira calibrar no firmware** (`M851`/`babystepping`) ou esse campo; **evite ficar mexendo nos dois**, para não somar. |

### Capabilities

| Opção | Explicação |
|---|---|
| **Extruders** | Número de extrusores/hotends. |
| **Single Extruder Multi Material** | Marca impressora multimaterial com um único bico (MMU, etc.). |

### Firmware

| Opção | Explicação |
|---|---|
| **G-code flavor** | Dialeto do G-code: Marlin (legacy), **Marlin 2**, **Klipper** (versões recentes), RepRap/Sprinter, RepRapFirmware, Repetier, Teacup, MakerWare, Sailfish, Mach3/LinuxCNC, Smoothie, no extrusion. Afeta *machine limits*, M-codes de temperatura e retração. |
| **Use relative E distances** | Usa `M83` (extrusão relativa). **Recomendado** (evita erros de acúmulo e simplifica troca de camadas). Requer que o firmware aceite `M83` (todo Marlin/Klipper aceita). Se ativar, **seu Start G-code deve conter `M83`** (ou o PrusaSlicer emite o comando conforme a versão — confira no G-code). |
| **Use firmware retraction** | Usa `G10`/`G11` em vez de G1 com E; o firmware controla o comprimento da retração (Marlin: `FWRETRACT` compilado + `M207/M208`; Klipper: `[firmware_retraction]` + `SET_RETRACTION`). **Desligue** se não souber o que faz. |
| **Use volumetric E** | Extrusão em mm³ (exige `M200` e suporte do firmware). Evite no Marlin comum. |
| **Supports remaining times / Supports stealth mode** | Opções específicas de firmware Prusa (barra de tempo restante M73). |

### Thumbnails

| Opção | Explicação |
|---|---|
| **G-code thumbnails** | Tamanho(s) de miniatura gravados no G-code (ex.: `100x100, 300x300`) para displays que mostram a peça (ex.: Klipper+KlipperScreen/Mainsail, ou firmware com suporte). Ender 3 V2 stock **não usa** — pode deixar vazio. |
| **Format of G-code thumbnails** | PNG, JPG, QOI (2.6+). |

## B.2 Custom G-code

| Opção | Explicação |
|---|---|
| **Start G-code** | Executado no início de **toda** impressão. Aqui vem *homing*, aquecimento, purga/linha de limpeza. Pode usar **placeholders** `{...}` e `[...]`. |
| **End G-code** | Final: retração, desligar aquecedores, mover o cabeçote, desligar motores. |
| **Before layer change G-code** / **After layer change G-code** | Roda antes/depois da troca de camada (ex.: `;LAYER:[layer_num]`). |
| **Tool change G-code** | Troca de extrusor. |
| **Between objects G-code (for sequential printing)** | G-code entre objetos na impressão sequencial. |
| **Color Change G-code** | G-code inserido pelos botões "Add color change" (padrão `M600`). Ver Ferramentas e recursos. |
| **Pause Print G-code** | G-code inserido por "Add pause print" (`M601` no Prusa; use `M0`/`M25`/`PAUSE`). **Se vazio, a opção Pause some do menu.** |
| **Template Custom G-code** | Inserido via menu da barra de altura (Z). |

### Placeholders úteis (verifique na sua versão em `Help > ...` ou ao passar o mouse)

| Placeholder | Significado |
|---|---|
| `[first_layer_temperature]` / `{first_layer_temperature[0]}` | Temp. do bico na 1ª camada. |
| `[temperature]` / `{temperature[0]}` | Temp. do bico nas demais. |
| `[first_layer_bed_temperature]` / `{first_layer_bed_temperature[0]}` | Temp. da mesa na 1ª camada. |
| `[bed_temperature]` | Temp. da mesa. |
| `[layer_num]` | Índice da camada. |
| `[layer_z]` | Z da camada atual. |
| `{max_layer_z}` | Maior Z da impressão. |
| `{max_print_height}` | Altura máxima. |
| `[filament_type]`, `[filament_colour]`, `[nozzle_diameter]` | Metadados. |
| `[initial_tool]`, `[next_extruder]` | Troca de ferramenta. |
| `{if ...}...{endif}` | **Macros condicionais** (linguagem PrusaSlicer: `{if layer_z>...}`, `{else}`, `{endif}`). |

> **Dica**: o PrusaSlicer insere automaticamente `M140/M190/M104/M109` de aquecimento antes do Start G-code, **a menos que seu Start G-code já contenha esses comandos** (nesse caso, ele respeita o seu). Se o G-code final aquecer duas vezes ou aquecer tarde demais, é por aqui. Confira lendo as primeiras 30 linhas do `.gcode`.

## B.3 Machine limits

Define limites de movimento para **estimativa de tempo**; opcionalmente **emite** esses limites no G-code (comandos `M201/M203/M204/M205`).

| Opção | Explicação |
|---|---|
| **Emit to G-code** | **Emit to G-code** (grava os limites no G-code) ou **Ignore** (só usa para estimar tempo). **Klipper**: use *Ignore*/desabilitado e controle aceleração em `printer.cfg`; Marlin: *Emit* só se quer sobrescrever os do firmware. |
| **Maximum feedrates** (X, Y, Z, E) | Velocidade máxima de cada eixo (mm/s). |
| **Maximum accelerations** (X, Y, Z, E) | Aceleração máxima por eixo. |
| **Maximum accelerations — Maximum acceleration when extruding / retracting / travel** | Equivalentes ao `M204 P/R/T` (P = print, R = retract, T = travel). |
| **Jerk limits** (X, Y, Z, E) | Marlin: `M205 X Y Z E`. Klipper usa *square_corner_velocity*. |
| **Minimum feedrates** (Print / Travel) | `M205 S/T`. |
| **Maximum junction deviation** | Em Marlin 2 com `JUNCTION_DEVIATION` (substitui o jerk). |

> **Cuidado**: se **Emit to G-code** estiver ligado com valores errados, você sobrescreve a calibração do seu firmware. Ender 3 V2 stock tem limites de fábrica diferentes entre versões — **consulte `M503` no terminal** e copie. Se tiver dúvida, deixe **Ignore**.

## B.4 Extruder 1

### Size

| Opção | Explicação |
|---|---|
| **Nozzle diameter** | Diâmetro do bico (0,4 mm). Muda a faixa permitida de **Layer height**. |

### Layer height limits

| Opção | Explicação |
|---|---|
| **Min** / **Max** | Altura mínima/máxima de camada **que o slicer permite** (ex.: 0,07–0,32 para bico 0,4). |

### Position (for multi-extruder printers)

| Opção | Explicação |
|---|---|
| **Extruder offset** | Deslocamento X/Y deste extrusor em relação ao 1º. |

### Retraction

(ver [Parte C.3](#c3-retração-bowden-x-direct-drive) para valores.)

| Opção | Explicação |
|---|---|
| **Length** | Comprimento da retração (mm). |
| **Lift Z** | Elevação do bico ao retrair. Reduz arranhões em prints com *stringing*, mas pode **aumentar stringing em Z-hop alto**. Comece com 0–0,4. |
| **Only lift Z above / Only lift Z below** | Elevar só acima/abaixo de certa altura. |
| **Retraction Speed** / **Deretraction Speed** | Velocidades (mm/s). |
| **Extra length on restart** | Extra ao retomar (compensa vazamento). |
| **Minimum travel after retraction** | Só retrai se o movimento for maior que isso (mm). Padrão 1–2 mm. |
| **Retract on layer change** | Retrair na troca de camada (evita rebarbas na costura). |
| **Wipe while retracting** | Limpa o bico ao retrair. |
| **Retract amount before wipe** | % da retração feita antes da limpeza. |

### Retraction when tool is disabled

Aplicável a multi-extrusor (mesmas opções, aplicadas na troca de ferramenta).

## B.5 Notes e Dependencies

**Notes** (anotações); **Dependencies** (preset pai/compatibilidade).

---

# Parte C — Configurando a Ender 3 V2 como impressora custom

Se `Other Vendors` tiver **Creality > Ender-3 V2** (depende da versão do PrusaSlicer), você pode escolher esse perfil no *Wizard* e depois apenas **revisar** os itens abaixo. Se não, use *Custom Printer*.

## C.1 Printer Settings (passo a passo)

| Página | Campo | Valor sugerido |
|---|---|---|
| **General** | Bed shape | Rectangular, **220 x 220**, origin **0,0** |
| | Max print height | **250** mm |
| | Z offset | **0** (calibre pelo firmware) |
| | G-code flavor | **Marlin 2** (firmware stock/Marlin) ou **Klipper** (só após o upgrade; flavor disponível em versões recentes) |
| | Use relative E distances | **Ligado** (e coloque `M83` no Start G-code) |
| | Use firmware retraction | **Desligado** (a menos que use Klipper com `[firmware_retraction]`) |
| | G-code thumbnails | vazio (Marlin stock) |
| **Machine limits** | Emit to G-code | **Ignore** na dúvida; senão copie de `M503` (ver B.3) |
| **Extruder 1** | Nozzle diameter | **0.4** |
| | Layer height limits | min **0.07**, max **0.32** |
| | Retraction | Ver C.3 |
| **Custom G-code** | Start G-code / End G-code | Ver C.2 |

Se sua máquina tiver **CR Touch/BLTouch** com Marlin: no Start G-code, chame `G29` (ou `G29 L1`/`M420 S1` para carregar a malha salva) após o `G28`. Veja [manual-upgrade-ender3v2.md](../../ender3v2/manual-upgrade.md#3-prioridade-2--nivelamento-automático-bltouch--cr-touch).

## C.2 Start G-code e End G-code (exemplos)

**Start G-code** (Marlin, com ou sem sensor de nivelamento; ajuste os comentários):

```gcode
; === Ender 3 V2 / Marlin ===
M140 S{first_layer_bed_temperature[0]} ; aquece mesa (sem esperar)
M104 S{first_layer_temperature[0]-30}   ; pré-aquece bico (evita ooze enquanto home)
G28                                      ; home em todos os eixos
; G29                                    ; (descomente se tem BLTouch/CR Touch)
G90                                      ; coordenadas absolutas
M83                                      ; extrusão relativa
G1 Z10 F3000                             ; sobe
M190 S{first_layer_bed_temperature[0]}   ; espera mesa
M109 S{first_layer_temperature[0]}       ; espera bico
; --- linha de purga na borda esquerda ---
G1 X5 Y20 Z0.3 F5000.0                   ; vai para o início (fora da peça)
G1 X5 Y200 Z0.3 F1500.0 E12              ; primeira linha (E relativo)
G1 X5.4 Y200 Z0.3 F5000.0                ; deslocamento lateral
G1 X5.4 Y20 Z0.3 F1500.0 E12             ; segunda linha de volta
G1 E-2 F2400                             ; retrai um pouco
G1 Z2 F3000                              ; sobe
```

**End G-code**:

```gcode
; === Ender 3 V2 / Marlin ===
G1 E-2 F2400                          ; retração final
{if max_layer_z < max_print_height}G1 Z{min(max_layer_z+5, max_print_height)} F600{endif} ; sobe sem bater
G90
G1 X0 Y220 F3000                      ; estaciona a mesa na frente (peça fácil de pegar)
M107                                  ; desliga ventoinha
M104 S0                               ; bico off
M140 S0                               ; mesa off
M84 X Y E                             ; libera motores (Z mantém posição)
```

> **Cuidado — Z-offset**: o *Z Offset* do **firmware** (`M851`, "Probe Z Offset" no menu) e o **Z offset do PrusaSlicer** somam. Use só um.

> **Dica — purga**: o 1º trecho (E12 em 180 mm de linha com 0,3 mm de altura) é uma linha de purga típica; ajuste E conforme sua máquina (veja se começa a linha boa logo). Uma linha lateral diferente da faixa da peça evita bloqueios.

### Exemplo Klipper (macro)

```gcode
START_PRINT BED_TEMP={first_layer_bed_temperature[0]} EXTRUDER_TEMP={first_layer_temperature[0]}
```
(e no `printer.cfg` o macro `START_PRINT` com `G28`, aquecimento, purga e `M83`/`G90` conforme sua config.) End: `END_PRINT`. Detalhes em [Troubleshooting, receitas e referência](troubleshooting-receitas-referencia.md#6-marlin-x-klipper).

## C.3 Retração: Bowden x Direct Drive

A retração depende **mais do caminho do filamento** que do material.

| Tipo | Length | Retraction Speed | Observação |
|---|---|---|---|
| **Bowden** (Ender 3 V2 stock, tubo PTFE ~40 cm) | **4–6 mm** (comece com 5) | 40–50 mm/s | Mais retração por folga/elasticidade do tubo. Aumentar demais causa entupimento e *grinding*. |
| **Direct drive** (só após upgrade: Sprite, Hemera, E3D Titan etc.) | **0,5–2 mm** (comece com 1) | 25–45 mm/s | Resposta imediata; retração longa causa *heat creep* e falhas. |
| **TPU (Bowden)** | 0–2 mm | 15–25 mm/s | Flexível se enrola — melhor **direct drive** com retração 0–1 mm. |
| **PETG** | Ligeiramente menos que PLA, velocidade moderada | — | Retrações agressivas dão *gap*/entupimento. |

> **Dica**: calibre a retração com a **torre de retração** (ver Ferramentas e recursos) — varie o comprimento de 0 a 7 mm em Bowden. Se o stringing persistir com retração alta, o problema é geralmente **temperatura alta** ou **filamento úmido**, não retração.

> **Cuidado — retração demais**: causa *grinding* do filamento na engrenagem, *heat creep* e entupimento. Não passe de ~7 mm em Bowden e ~2,5 mm em direct drive sem teste.

Onde configurar: valor padrão em **Printer Settings > Extruder 1 > Retraction**; por material em **Filament Settings > Filament Overrides** (ex.: TPU 0–1 mm).

## C.4 Criar os presets finais

1. Em **Printer Settings**, salve o preset como `Ender3V2 Bowden` (ou `Ender3V2 DD`).
2. Em **Print Settings**, crie `0.20mm QUALITY @Ender3V2` (e outros) — ver receitas em [Troubleshooting, receitas e referência](troubleshooting-receitas-referencia.md#3-receitas-de-perfil-ender-3-v2-04-mm).
3. Em **Filament Settings**, crie `PLA - [marca]`, `PETG - [marca]`, etc., com compatibilidade para `Ender3V2 *`.
4. Salve e **exporte um Config Bundle** (backup).

> **Dica**: nas Ender 3 V2 com extrusor Bowden original e mesa de vidro texturizado, imprimir PLA a 205–210 °C e mesa 60 °C costuma ser ponto de partida seguro; ajuste conforme o filamento. Para melhor qualidade, instale upgrades do [manual de upgrade](../../ender3v2/manual-upgrade.md) e ajuste a retração.
