# Setup Essencial e Manutenção da Impressora

Uma impressora 3D é um equipamento mecânico com partes móveis, calor e material sendo empurrado sob pressão — ela sai de calibração com o uso normal, e pequenos hábitos de checagem antes de cada impressão evitam a maioria das falhas ("spaghetti", peça descolada, camadas desalinhadas).

> Este guia cobre **setup e manutenção**. Para a sequência completa de calibração com modelos de teste e árvore de diagnóstico, veja [Calibração e Troubleshooting](07-calibracao-e-troubleshooting.md). Para configurações de fatiamento, veja [Fatiamento — Conceitos](05-fatiamento.md), [PrusaSlicer](apendice-slicers/prusaslicer/README.md) e [OrcaSlicer](apendice-slicers/orcaslicer/README.md).

## Índice

1. [Primeira impressão: desembalagem e montagem](#1-primeira-impressão-desembalagem-e-montagem)
2. [Setup essencial antes de cada impressão](#2-setup-essencial-antes-de-cada-impressão)
3. [Nivelamento passo a passo](#3-nivelamento-passo-a-passo)
4. [Calibração completa](#4-calibração-completa)
5. [Tensão de correias](#5-tensão-de-correias)
6. [Plano de manutenção eficiente](#6-plano-de-manutenção-eficiente)
7. [Lubrificação por componente](#7-lubrificação-por-componente)
8. [Cronograma de manutenção por horas de uso](#8-cronograma-de-manutenção-por-horas-de-uso)
9. [Bico: limpeza, desentupimento e troca](#9-bico-limpeza-desentupimento-e-troca)
10. [Troca de termistor e cartucho de aquecimento](#10-troca-de-termistor-e-cartucho-de-aquecimento)
11. [Firmware: Marlin e Klipper (noções)](#11-firmware-marlin-e-klipper-noções)
12. [Ambiente de impressão](#12-ambiente-de-impressão)
13. [Segurança elétrica e térmica](#13-segurança-elétrica-e-térmica)
14. [Tabela de troubleshooting](#14-tabela-de-troubleshooting)

---

## 1. Primeira impressão: desembalagem e montagem

### 1.1 Desembalagem

1. Abra a caixa com cuidado e **guarde a embalagem original** (facilita garantia, transporte e revenda — ver [guia de venda](ender3v2/guia-venda.md)).
2. Confira a lista de itens contra o manual: parafusos (normalmente vêm sobressalentes), chaves Allen, espátula, cartão SD, cabo de força, bico reserva, filamento de amostra.
3. Procure **fitas e travas de transporte** (espuma sob o hotend, abraçadeiras no cabo da mesa, plástico protetor na mesa/display).
4. Verifique a **chave de tensão 110/220 V** da fonte. Ligar em 220 V com a chave em 110 V **queima a fonte**; o inverso faz a máquina não funcionar direito. No Brasil, confira a tensão da sua tomada (127 V ou 220 V conforme a região).

### 1.2 Montagem (modelo cartesiano tipo Ender 3 / Prusa i3 em kit)

Ordem típica; sempre prevalece o manual do fabricante:

1. **Base e eixo Y**: fixar o carro da mesa (Y) na base, verificando **esquadro** com um esquadro de marceneiro.
2. **Colunas do eixo Z e perfil superior** (se existir): apertar **sem forçar** e checar se as colunas ficam perpendiculares à base.
3. **Motor Z, fuso e eixo X**: o eixo X deve subir e descer **suavemente com as mãos** (com a máquina desligada) sem pontos duros. Se travar, afrouxe os parafusos de fixação e reaperte alternando, para eliminar tensão por desalinhamento.
4. **Extrusora, hotend e tubo PTFE**: o tubo deve encostar no bico (sem folga) para evitar vazamento e entupimento.
5. **Display, sensor de filamento (se houver) e porta-bobina**.
6. **Cabeamento**: conectar cada plugue em seu lugar (os conectores costumam ser diferentes entre si). Organizar com abraçadeiras **deixando folga para o movimento** dos eixos X, Y e Z.
7. **Revisão geral**: reaperte todos os parafusos estruturais depois de montado (a maioria dos problemas em máquinas recém-montadas vem de parafuso frouxo).

### 1.3 Antes de ligar

* Todos os cabos firmes e sem pontas expostas; nenhum cabo roçando nas correias ou ventoinhas.
* Chave 110/220 V correta.
* Máquina em superfície **plana e rígida**.
* **Aperte os conectores do hotend e da mesa** e confira se os terminais da fonte/placa não estão frouxos (conector frouxo aquece e já causou incêndios em máquinas baratas — ver [segurança](#13-segurança-elétrica-e-térmica)).

### 1.4 Primeira ligação

1. Ligue e use **"Auto Home"**. Observe se cada eixo vai para o lado correto e para no endstop. Se algum eixo bater no fim de curso sem parar, **desligue imediatamente** e confira o plugue do endstop.
2. Faça um **teste manual de movimento** pelo menu (mover eixos X, Y, Z em passos de 10 mm) e verifique que a direção corresponde ao comando.
3. Aqueça bico e mesa para a temperatura de PLA (aprox. 200 °C bico / 60 °C mesa) e confirme que a temperatura sobe de forma consistente e que a ventoinha do hotend gira desde o começo e a ventoinha do cooler da peça gira quando solicitada.
4. Faça o **nivelamento** ([seção 3](#3-nivelamento-passo-a-passo)).
5. Carregue o filamento, purgue e imprima um modelo de teste simples (o **cubo de 20 mm** ou um **Benchy**). O arquivo de amostra no cartão SD costuma funcionar, mas prefira fatiar você mesmo para aprender o fluxo.
6. Use **PLA** na primeira vez: é o material mais tolerante (ver [materiais](03-materiais-filamentos.md)).

---

## 2. Setup essencial antes de cada impressão

### 2.1 Checar o nivelamento da mesa

O nivelamento (bed leveling) garante que a distância entre o bico e a mesa seja constante em toda a área de impressão. Se a mesa estiver desnivelada:
* Em pontos muito próximos do bico: o filamento não sai (bico raspa a mesa, pode até danificar o vidro/superfície).
* Em pontos muito distantes: a primeira camada não gruda (o material "flutua" sem pressão suficiente contra a mesa).

Em impressoras sem nivelamento automático, isso é feito manualmente: aquecendo levemente a mesa e o bico, posicionando o bico em cada um dos 4 (ou 5, incluindo o centro) cantos da mesa, e ajustando os parafusos/porcas de nivelamento até que uma folha de papel deslize com leve atrito entre o bico e a mesa em todos os pontos.

Em impressoras com nivelamento automático (BLTouch, CR Touch, strain gauge), o processo é assistido: o sensor mapeia vários pontos da mesa e o firmware compensa eletronicamente as variações — mas mesmo assim vale checar visualmente de tempos em tempos, pois sensores também podem descalibrar.

### 2.2 Checar o filamento

Antes de iniciar uma impressão nova (principalmente se trocou de material ou cor):

* **Aquecer a mesa** até a temperatura do material que será usado.
* **Aquecer o bico** até a temperatura de impressão do material.
* **Purgar o material**: extrudar manualmente uma pequena quantidade de filamento pelo bico (comando de "extrude" no menu da impressora, ou pelo slicer/host) até que o filamento saia limpo, na cor e consistência esperadas, sem restos do material anterior. Isso evita que a primeira camada da peça saia com uma mistura de cores ou material degradado que ficou parado no bico.

### 2.3 Checklist rápido pré-impressão (1 minuto)

- [ ] Mesa limpa (álcool isopropílico 70–99 % ou detergente) e sem resto de peça anterior.
- [ ] Nada obstruindo os eixos (ferramentas, cabos, rebarbas na mesa).
- [ ] Filamento solto no carretel, sem nós ou cruzamentos; seco (sem estalos ao imprimir).
- [ ] Bico limpo — sem "bolota" de material grudada.
- [ ] Parafusos de nivelamento/molas sem alterar de posição desde a última impressão.
- [ ] Primeira camada observada nos primeiros 2–3 minutos (a maioria das falhas aparece aqui).

---

## 3. Nivelamento passo a passo

O nivelamento tem **duas etapas distintas**, que muita gente confunde:

1. **Tramming / planicidade**: deixar a mesa paralela ao plano de movimento do bico (parafusos ou compensação por malha).
2. **Z-offset**: a distância exata entre bico e mesa no ponto de referência (a "altura" da primeira camada).

### 3.1 Nivelamento manual com papel (4 cantos)

Material: folha de papel sulfite comum (aprox. 0,10 mm) ou, melhor, **calibrador de folga (feeler gauge)** de 0,10 mm.

1. **Aqueça** mesa e bico para as temperaturas do material (a mesa dilata com o calor; nivelar a frio dá resultado diferente). Para PLA: 60 °C / ~200 °C. Aguarde ~5 min para estabilizar.
2. **Auto Home** e desabilite os motores (menu "Disable steppers") para mover o carro com a mão — ou use o assistente de nivelamento do firmware.
3. **Leve o bico ao primeiro canto** (ex.: frente-esquerda). Coloque o papel entre o bico e a mesa.
4. Gire a **roda de nivelamento** sob o canto até sentir **leve resistência** ao puxar o papel: ele deve passar com atrito suave, sem rasgar e sem folga. Meta: o papel "arrasta" mas move.
5. Repita nos outros três cantos.
6. **Volte ao primeiro canto e repita todo o ciclo** — ajustar um canto altera os demais. Normalmente são necessárias 2 a 3 rodadas.
7. Verifique o **centro** da mesa. Se o centro estiver mais alto ou mais baixo que os cantos, a mesa é **côncava ou convexa** (vidro ou alumínio empenado): nesse caso, substitua a mesa (vidro/PEI com base plana) ou use nivelamento por malha.
8. Antes de imprimir, faça um **teste de primeira camada** ([3.4](#35-teste-de-primeira-camada-first-layer-test)).

> Dicas: molas de nivelamento mais duras (amarelas ou de silicone) seguram melhor o ajuste. Não aperte as rodas "na força" — pode empenar a mesa de alumínio.

### 3.2 Nivelamento assistido por pontos (Assisted Tramming / Bed Tramming)

Firmwares como **Klipper** (`SCREWS_TILT_CALCULATE`), **Marlin** (menu "Bed Leveling > Level Corners" / "Assisted Tramming" com sensor) e algumas Creality "UBL" oferecem um assistente que **mede o desnível em cada parafuso e indica quanto girar** (ex.: "gire 00:15 horário"). Se sua máquina tiver sensor (BLTouch / CR Touch), prefira esse método, que é mais preciso e rápido que o papel.

### 3.3 Mesh bed leveling / nivelamento automático

O sensor (BLTouch, CR Touch, sensor indutivo, strain gauge etc.) mede um **grid de pontos** (por exemplo 3×3, 5×5 ou 7×7) e o firmware cria uma malha de correção aplicada em tempo real durante a impressão.

Fluxo típico em Marlin com sensor:

1. **Tramming mecânico primeiro**: mesmo com mesh, a mesa deve estar o mais plana possível (compensação funciona bem para desvios até algumas décimas de milímetro; acima disso, a compensação é limitada e pode causar artefatos).
2. **Aqueça mesa e bico** na temperatura de impressão (o ideal é mapear com a mesa **quente** na temperatura que usará).
3. Execute o mapeamento (G29 ou menu "Auto Bed Leveling"). Salve na EEPROM (M500) se for usar sempre.
4. **Ajuste o Z-offset** (próximo item) depois do mapeamento.
5. No fatiador, inclua `G29` no G-code inicial (start G-code) se quiser mapear a cada impressão, ou use a malha salva (`M420 S1`) para ganhar tempo.

Observações:

* Sensores de proximidade (indutivos/capacitivos) são afetados por **temperatura** e pelo tipo de mesa (vidro, PEI, alumínio); BLTouch/CR Touch tocam fisicamente e são mais independentes.
* Mesas **muito empenadas** (> ~0,5 mm) são mais bem resolvidas trocando a mesa.
* Se a malha varia a cada leitura, suspeite de sensor frouxo, cabo mal conectado, ou mesa/carro com folga.

### 3.4 Z-offset

O **Z-offset** define a distância exata entre o bico e a mesa na posição Z "0" do firmware. É o ajuste mais importante para a primeira camada.

**Com BLTouch/CR Touch (Marlin):**

1. Aqueça mesa e bico.
2. `Auto Home`; mova o bico ao centro da mesa.
3. Com o papel entre o bico e a mesa, abaixe o eixo Z (pelo menu "Move Z" ou "Probe Z Offset") até sentir o atrito leve do papel.
4. Anote o valor — **o Z-offset será negativo** (a sonda fica mais alta que o bico, então o bico precisa ir "abaixo" do ponto em que a sonda acionou).
5. Salve (M851 Z-x.xx + M500, ou "Store Settings" no menu).

**Com Klipper:** use `PROBE_CALIBRATE` e `TESTZ Z=-0.1` / `ACCEPT`, depois `SAVE_CONFIG`.

**Ajuste fino durante a impressão:** o menu "Babystep" / "Live Z" / "Tune > Z-Offset" altera em tempo real em passos de 0,01 mm enquanto você observa a primeira camada. Quando a camada ficar perfeita, **salve o valor** para a próxima impressão.

### 3.5 Teste de primeira camada (first layer test)

Imprima um **quadrado/placa de ~100 × 100 mm com 1 camada** (ou um padrão de múltiplos quadrados nos 4 cantos e no centro, ou preenchendo a mesa em zigue-zague). Observe os primeiros minutos e depois examine:

| Observação | Diagnóstico | Ação |
| --- | --- | --- |
| Linhas separadas, redondas, soltas, fáceis de descolar | Bico **alto demais** | Diminuir Z-offset (aproximar o bico da mesa) em passos de 0,02 mm |
| Linhas "esmagadas", lisas, com borda "amassada" para fora (efeito de rebarba), bico raspando e arranhando | Bico **baixo demais** | Aumentar Z-offset (afastar o bico) em 0,02 mm |
| Linhas coladas entre si, superfície uniforme e lisa, sem vãos, levemente achatadas | **Correto** | Salve |
| Uma região boa e outra ruim | Mesa desnivelada | Refaça o tramming |
| Cantos soltando depois | Aderência (mesa suja / temperatura baixa) | Limpe, aumente 5 °C na mesa, use brim |

Aparência ideal: as linhas devem estar **achatadas, ligeiramente sobrepostas**, sem espaço entre elas, e a superfície ao toque deve ser quase lisa. A espessura medida da primeira camada em PLA costuma ficar em ~0,15–0,25 mm quando a camada configurada é 0,2 mm (verifique com paquímetro/micrômetro se desejar).

---

## 4. Calibração completa

Execute **nessa ordem** (o resultado de cada etapa depende da anterior). A ordem lógica completa com os modelos de teste e como interpretar cada um está em [Calibração e Troubleshooting](07-calibracao-e-troubleshooting.md); abaixo, os procedimentos principais.

### 4.1 Calibração mecânica prévia

Antes de qualquer número: tensão das correias, rodas/excêntricos sem folga, parafusos apertados, mesa firme, hotend sem folga, carretel girando livre. **Nenhuma calibração por software compensa uma máquina frouxa.**

### 4.2 E-steps (Marlin) / rotation_distance (Klipper)

Garante que, quando o firmware manda 100 mm de filamento, a extrusora **realmente empurre 100 mm**.

**Marlin — método do cálculo:**

1. Aqueça o hotend à temperatura de impressão normal (ex.: 200 °C para PLA).
2. Marque o filamento com caneta a **120 mm** da entrada da extrusora (use paquímetro/régua).
3. Remova o tubo PTFE do lado do hotend (ou calibre com o filamento fora do hotend) e envie **extrusão de 100 mm** a velocidade lenta (por exemplo `G1 E100 F100` com `M83`).
4. Meça a distância restante entre a extrusora e a marca. O ideal é 20 mm (120 − 100).
5. Calcule:

`novo E-steps = (E-steps atual × 100) / (120 − distância medida restante)`

Exemplo: E-steps atual 93; sobrou 25 mm → extrudou 95 mm → novo = 93 × 100 / 95 = 97,89.

6. Aplique: `M92 E97.89` e `M500` (salvar). **Repita o teste** para confirmar (tolerância ≤ ±1 mm).

> Valores típicos: extrusoras originais de Ender 3 em torno de 93; direct drive com redução (BMG) em torno de 400–430 passos/mm. Confira a sua com `M503`.

**Klipper:** ajuste `rotation_distance` em `[extruder]`:

`nova rotation_distance = rotation_distance atual × (distância real extrudada / distância pedida)`

(se extrudou **menos** que o pedido, a rotation_distance diminui; extrudou mais, aumenta). Use `EXTRUDE` via console e `SAVE_CONFIG`/edição do `printer.cfg`.

### 4.3 Temperatura

* **Torre de temperatura** (temperature tower): imprime blocos com temperatura decrescente (ex.: de 230 a 190 °C em PLA/PETG). Escolha o bloco com a melhor combinação de:
  * Overhangs sem rebarba e pontes limpas.
  * Superfície brilhante/limpa, sem stringing excessivo.
  * Boa aderência entre camadas (teste de dobra/quebra do bloco).
* Faixas típicas por material estão em [03 — Materiais](03-materiais-filamentos.md) (use sempre a faixa do fabricante impressa no carretel como ponto de partida).
* Recalibrar a cada **marca/cor nova** — a variação entre fabricantes é significativa.

### 4.4 Fluxo (flow rate / extrusion multiplier)

Ajusta a quantidade de material depositado (compensa variações de diâmetro do filamento).

**Método das paredes (cubo de parede única):**

1. Meça o diâmetro do filamento em 5–6 pontos com paquímetro; use a média na configuração do slicer.
2. Imprima um cubo/vaso de **parede única** (1 perímetro, sem topo, sem preenchimento, largura de linha 0,4–0,45 mm, bico 0,4).
3. Meça a espessura da parede em 4 lados com paquímetro, tire a média.
4. `Flow novo = Flow atual × (largura esperada / largura medida)`

Exemplo: esperado 0,45 mm, medido 0,48 → flow = 100 × 0,45/0,48 = 93,75 %.

**Alternativa:** os fluxos de calibração do **OrcaSlicer** (Flow Rate, pass 1/pass 2) e do **PrusaSlicer/SuperSlicer** guiam por blocos de teste com topo (ver [OrcaSlicer](apendice-slicers/orcaslicer/README.md) e [PrusaSlicer](apendice-slicers/prusaslicer/README.md)). Ajuste por **filamento**, não global.

### 4.5 PID de temperatura

O firmware controla a temperatura por PID. Valores ruins causam **oscilações** (±5 °C ou mais), que aparecem como variações na qualidade da superfície ("banding" de temperatura) e podem disparar proteção térmica.

**Marlin:**

* Hotend: `M303 E0 S200 C8` (autotune a 200 °C, 8 ciclos), depois `M301 Pxx Ixx Dxx` com os valores obtidos e `M500`.
* Mesa: `M303 E-1 S60 C8` → `M304 P I D` → `M500`.
* Faça com o ventilador da peça **ligado** na velocidade que você normalmente usa (`M106 S128` antes) para simular condições reais.

**Klipper:** `PID_CALIBRATE HEATER=extruder TARGET=200` e `PID_CALIBRATE HEATER=heater_bed TARGET=60`, depois `SAVE_CONFIG`.

Refaça **depois de trocar** cartucho, termistor, bico/silicone ou ventoinha.

### 4.6 Retração

Reduz stringing ("fiapos") puxando o filamento de volta durante movimentos sem extrusão.

* **Torre de retração / teste de stringing** (duas torres espaçadas) imprimida variando **distância** e **velocidade**.
* Pontos de partida típicos:
  * **Direct drive**: 0,5–2 mm, 20–45 mm/s.
  * **Bowden**: 3–7 mm (às vezes até 8), 30–60 mm/s.
* Aumente aos poucos (0,5 mm por vez no direct, 1 mm no Bowden). **Retração excessiva** causa entupimento (heat creep), desgaste do filamento na roda da extrusora e falhas na volta da extrusão.
* Combinada com **temperatura mais baixa** e **filamento seco**, costuma resolver a maioria dos casos.

### 4.7 Pressure Advance (Klipper) / Linear Advance (Marlin)

Compensa a **pressão no bico**: sem compensação, os cantos ficam abaulados (excesso de material em curvas fechadas) e as arestas após aceleração ficam com falta.

* **Klipper — Pressure Advance:** valores típicos 0,02–0,1 s para direct drive e 0,4–1,0 s para Bowden (varia por material). Teste com a torre oficial: `TUNING_TOWER COMMAND=SET_PRESSURE_ADVANCE PARAMETER=ADVANCE START=0 FACTOR=.005` (veja a documentação do Klipper para o fluxo completo).
* **Marlin — Linear Advance (K factor):** `M900 K0.0`–`K1.0`; valores comuns 0,0–0,1 para direct e 0,5–1,5 para Bowden dependendo do material. Requer firmware compilado com `LIN_ADVANCE`. **Se usar Linear Advance, deixe o flow/extrusion multiplier calibrado primeiro.**
* **OrcaSlicer** tem testes integrados (PA Line, PA Pattern, PA Tower) — ver [OrcaSlicer](apendice-slicers/orcaslicer/README.md). No **PrusaSlicer** há o campo de "Pressure Advance" no G-code inicial do filamento (`M900 K` / `SET_PRESSURE_ADVANCE`), conforme firmware.

### 4.8 Cubo de calibração e tolerâncias dimensionais

1. Imprima um **cubo de 20 mm** (ou 30 mm) com 2–3 perímetros, 15–20 % de preenchimento.
2. Deixe esfriar **totalmente** (o plástico encolhe ao esfriar).
3. Meça X, Y e Z com paquímetro digital (em 2–3 pontos) e compare com o valor nominal.
4. Interpretação:
   * Desvio **± 0,1–0,2 mm** em 20 mm: **normal** para FDM de entrada.
   * Desvio **sistemático** em um eixo (ex.: sempre 0,3 mm a menos no X): ajuste os passos/mm.
   * Cubos "sobrando" em todas as dimensões: flow alto ou temperatura alta.
   * Cubos "faltando" em todas as dimensões: flow baixo/sub-extrusão.
5. Para **furos** e **encaixes** a medida real costuma ser **menor** que a nominal (o plástico "fecha" o furo): compense no modelo ou use a opção do slicer "Horizontal expansion / XY hole compensation" (Cura: *Horizontal Expansion* e *Hole Horizontal Expansion*; PrusaSlicer: *XY Size Compensation* e *Elephant foot compensation*; OrcaSlicer: *X-Y hole compensation* e *X-Y contour compensation*).

### 4.9 Passos por mm dos eixos X/Y/Z

Se o cubo mostra erro consistente em um eixo:

`novo steps/mm = steps/mm atual × (dimensão nominal / dimensão medida)`

Exemplo: pediu 100 mm, mediu 99,5 mm → novo = atual × 100/99,5 = atual × 1,005.

* Em Marlin: `M92 X.. Y.. Z..` + `M500`.
* Em Klipper: ajuste `rotation_distance` do eixo correspondente.
* **Antes** de mexer nos passos, confirme que **correias estão tensionadas** e que o problema não é flow/contração.
* Valores padrão típicos de Ender 3: X/Y 80 passos/mm; Z 400 passos/mm (fuso T8 de 8 mm de passo com motor 1,8°/ micropasso 16).

### 4.10 Esquadro (squareness / XY skew)

Um cubo ou quadrado que sai como **paralelogramo** indica eixos não perpendiculares.

1. Imprima um quadrado grande (ex.: 100 mm) ou cubo de calibração.
2. Meça as **duas diagonais** com paquímetro/régua. Se forem iguais ± 0,3 mm: esquadro OK.
3. Se diferirem: confira esquadro mecânico da estrutura (esquadro de marceneiro nos cantos, perfil Y paralelo ao X), parafusos soltos, correias com tensões diferentes.
4. Como último recurso por software: Marlin tem `M852` (skew) e Klipper o módulo `[skew_correction]`. Corrija primeiro a mecânica.

### 4.11 Velocidade, aceleração e jerk

Depois de tudo calibrado, aumente a velocidade gradualmente (ver [Calibração e Troubleshooting](07-calibracao-e-troubleshooting.md#58-velocidades-aceleração-e-input-shaping)). Impressoras com correias frouxas ou estrutura leve apresentam ringing a partir de aceleração ~1500–3000 mm/s² em máquinas de entrada; Klipper com **input shaping** permite subir muito mais (ver [manual de upgrade](ender3v2/manual-upgrade.md#10-klipper--input-shaping-velocidade)).

---

## 5. Tensão de correias

As correias GT2 (X e Y) transferem o movimento dos motores. Pouco tensionadas: folga, **ghosting/ringing**, círculos achatados, camadas deslocadas. Muito tensionadas: desgaste dos rolamentos dos motores/roldanas, ruído, força excessiva.

### 5.1 Como verificar

1. **Teste do violão**: com a máquina desligada, dedilhe a correia no meio do trecho livre: deve soar como **nota grave "firme"**, vibrando sem "chacoalhar". Frouxa: som abafado e vibração lenta.
2. **Teste de pressão**: ao pressionar o meio da correia com o dedo, ela deve ceder poucos milímetros e voltar de imediato.
3. **Teste de folga**: segure o carro com a mão e tente movê-lo na direção do eixo, sem mover o motor — não deve haver "estalo" nem folga perceptível entre a correia e a polia.
4. Verifique os dentes: **sem desgaste, rachaduras, fiapos**. A correia deve estar **alinhada** nas polias (sem rastrear na lateral dos flanges).
5. Aprox. de mercado: apps de frequência (ex.: "Gates Carbon Drive" para medir a frequência em Hz) permitem tensionar de forma repetível; os valores de referência variam por comprimento de correia e fabricante, então use o mesmo valor entre as duas correias.

### 5.2 Como ajustar

* **Tensionadores** (Ender 3 V2 e similares): gire a roda/parafuso do tensionador até o ponto desejado. Em máquinas sem tensionador, solte o motor/polia ou o parafuso da roldana e reposicione.
* **Aperte as duas correias com tensão semelhante** quando houver duas (ex.: CoreXY).
* Confira se as **polias** estão firmes no eixo do motor (o parafuso allen de fixação deve estar apoiado no **lado plano** do eixo).
* Após ajustar, reimprima um teste de ringing (cubo com texto em relevo) para validar.

---

## 6. Plano de manutenção eficiente

Manutenção preventiva regular é o que separa uma impressora que dura anos com qualidade consistente de uma que começa a apresentar defeitos crescentes (linhas ruins, ruído excessivo, imprecisão dimensional) depois de poucos meses de uso.

### Limpeza

* **Pincel**: usado para remover poeira, resíduos de filamento (principalmente pó de materiais abrasivos como compostos com metal/madeira ou fibra de carbono) e fiapos acumulados nas guias e ventoinhas.
* **Pano com álcool 70%**: para limpar a superfície da mesa de impressão, removendo gordura da pele (o toque das mãos deixa óleo que prejudica aderência) e resíduos de adesivos (spray de cabelo, cola).
* **Limpar as roldanas (rolamentos lineares)**: acumulam poeira e fiapos de filamento com o tempo, o que aumenta o atrito no movimento dos eixos e pode gerar imprecisão de posicionamento (linhas deslocadas, "ghosting"/ringing na peça).
* **Ventoinhas**: com o equipamento **desligado e frio**, remova poeira com pincel/ar comprimido (segure a hélice para não girar excessivamente com o ar). Ventoinha do hotend com poeira = superaquecimento e entupimento (heat creep).
* **Mesa de vidro**: água morna e detergente neutro limpa melhor que só álcool (que não remove resíduo de cola/laquê); finalize com álcool isopropílico. **Mesa PEI/flexível**: álcool isopropílico e, de vez em quando, detergente; evite acetona (pode danificar certos revestimentos) e não use lâminas.
* **Mesa texturizada**: não use produtos abrasivos; lave com água morna e detergente.

### Regulagem das porcas excêntricas

As porcas excêntricas (eccentric nuts) ajustam a pressão dos rolamentos/roldanas de plástico (POM) contra os trilhos/perfis dos eixos. Com o tempo e o uso, essa pressão pode:
* **Afrouxar demais**: gera folga, que se manifesta como imprecisão dimensional e "linhas fantasmas" (ringing) na superfície da peça.
* **Apertar demais**: aumenta o atrito e o desgaste das roldanas, além de sobrecarregar os motores.

A regulagem correta é sentir, ao girar a porca excêntrica com uma chave apropriada, o ponto onde o eixo desliza suavemente mas sem folga perceptível ao balançar o carro/cabeçote manualmente.

**Procedimento detalhado:**

1. Desligue a máquina. Identifique as porcas excêntricas: ficam nas roldanas do **carro do eixo X (cabeçote)**, do **eixo Y (mesa)** e do **eixo Z (lado do motor/lado sem motor)**. A porca excêntrica tem um lado marcado ("ponto" ou o furo deslocado do centro).
2. **Teste de folga**: segure o carro e tente balançá-lo para cima/baixo e para os lados. Qualquer folga = apertar um pouco.
3. **Teste de rolagem**: com os dedos, gire cada roldana (rodinha) com o carro parado: ela deve girar **com pequena resistência**, mas **não deve girar livre** (se girar livre sem arrasto, a roldana não está pressionando o perfil) **e não deve travar**.
4. Com uma chave de boca (normalmente 10 mm) ou chave específica, gire a porca excêntrica **um pouco de cada vez** (≈ 1/8 de volta) enquanto segura o parafuso central para não girar.
5. Pare quando a folga sumir e o carro correr **sem solavancos**. Lembre: o ideal é "firme sem ficar duro".
6. Repita para todas as roldanas do eixo, **sempre alternando** os lados (para não causar tensão desigual).
7. **Eixo Z (lado sem motor)**: em muitas Ender 3 a roldana do lado esquerdo precisa de ajuste fino; uma pressão excessiva trava o eixo e causa "Z-banding".
8. Após o ajuste, mova o eixo da ponta a ponta com a máquina desligada: o movimento deve ser uniforme, sem pontos duros.

### Troca do bico de impressão

O bico (nozzle) é um consumível — o atrito constante do filamento passando por ele (principalmente com materiais abrasivos como fibra de carbono, compostos com metal, ou filamentos com glitter) desgasta o orifício ao longo do tempo, alargando-o de forma irregular. Sinais de que é hora de trocar:
* Sub-extrusão mesmo com configurações corretas (o furo alargado deixa passar menos material de forma controlada, ou vaza mais que o esperado).
* Qualidade de linha inconsistente, mesmo após recalibração.
* Bico visivelmente entupido ou com resíduos carbonizados que não saem com limpeza normal (agulha de limpeza, "cold pull").

Bicos de latão são baratos e bons para materiais não-abrasivos (PLA, ABS, PETG puros). Para materiais abrasivos (compostos, fibra de carbono, alguns metálicos), prefira bicos de aço endurecido ou com ponta de rubi, que duram muito mais tempo sob esse tipo de desgaste.

Detalhes do procedimento de troca estão na [seção 9](#9-bico-limpeza-desentupimento-e-troca).

---

## 7. Lubrificação por componente

Regra de ouro: **lubrifique o que desliza ou roda; nunca o que precisa de atrito** (correias, roldanas de borracha/contato de tração, pista de aderência). Excesso de lubrificante atrai poeira e vira pasta abrasiva.

| Componente | Lubrificante recomendado | Como aplicar | Frequência típica |
| --- | --- | --- | --- |
| **Fuso Z (T8 / trapezoidal)** | Graxa branca de lítio (ou graxa PTFE/grafite adequada para fusos) | Camada fina ao longo da rosca; subir/descer o eixo para espalhar | A cada 3–6 meses ou ~300–500 h |
| **Porca do fuso Z (POM)** | Mesma graxa | Pequena quantidade na rosca da porca | Junto com o fuso |
| **Hastes lisas / eixos lineares (varão polido)** | Óleo leve (óleo de máquina de costura, óleo mineral fino) ou graxa fina em guias de rolamento linear | Pano com 1–2 gotas, passar na haste, mover o carro | A cada 1–3 meses |
| **Rolamentos lineares (LM8UU) / buchas** | Óleo leve ou graxa leve | 1 gota na entrada | A cada 1–3 meses |
| **Roldanas V-slot (POM)** | Geralmente **sem lubrificante** nos trilhos; no máximo uma película **muito** fina de óleo leve ou lubrificante seco (PTFE) | Limpar perfil com álcool primeiro | Só se houver ruído/atrito; evite excesso |
| **Rolamentos das roldanas (internos)** | Óleo leve se rolamentos expostos | 1 gota no rolamento | Anual |
| **Guias lineares de esferas (MGN12, HIWIN)** | Óleo de máquina ISO 68 ou lubrificante recomendado pelo fabricante | Injetar no ponto de graxa ou aplicar 1–2 gotas nas esferas | A cada 6 meses–1 ano |
| **Correias GT2** | **Nunca lubrificar** | Apenas limpar com pano seco/pincel | — |
| **Polias** | Nenhum | — | — |
| **Engrenagens da extrusora** (BMG, Titan etc.) | Graxa PTFE/lítio **só** nas engrenagens plásticas/metálicas conforme manual | Mínima quantidade; evitar contato com a roda de tração | A cada 6–12 meses |
| **Eixo do motor** | Nenhum | — | — |
| **Ventoinhas** | Normalmente nenhum (óleo leve só em modelos com bucha, 1 gota) | — | Quando houver ruído |
| **Rosca do bico/heatbreak** | **Nenhum** (não lubrificar; usar pasta térmica **somente** conforme fabricante do hotend, e nunca no tubo de PTFE) | — | — |

Produtos citados no guia de ferramentas: óleo de máquina, WD-40 Dry Lube (lubrificante seco) — veja [06 — Ferramentas e Acessórios](06-acessorios-acabamento-tecnologias.md). **Evite WD-40 comum** (é desengripante/solvente, não lubrificante duradouro; pode ressecar plásticos e retirar graxa de rolamentos).

---

## 8. Cronograma de manutenção por horas de uso

Valores de referência para uso hobby em ambiente doméstico; ajuste para uso pesado, poeira ou materiais abrasivos.

| Intervalo | Tarefas |
| --- | --- |
| **Antes de cada impressão** | Mesa limpa; checar primeira camada; filamento sem nós; bico limpo |
| **A cada 10–20 h** | Limpar poeira dos eixos; pincel nas ventoinhas; olhar o trajeto dos cabos |
| **A cada 50 h** | Checar nivelamento; checar tensão das correias; verificar folga das roldanas; apertar parafusos principais; limpar roda de tração da extrusora (escova) |
| **A cada 100 h** | Lubrificar hastes lisas/rolamentos; limpar a mesa em profundidade (detergente); inspecionar tubo PTFE e conexões do Bowden; conferir terminais da fonte/placa/mesa |
| **A cada 200–300 h** | Cold pull/limpeza profunda do bico; verificar condição dos dentes das correias; checar fusos Z (graxa) |
| **A cada 500 h** | Trocar o bico de latão (se usa PLA com frequência; mais cedo com abrasivos); trocar tubo PTFE (Bowden) se amarelado/deformado; inspecionar cabos do cabeçote e da mesa (desgaste, isolamento); revisar roldanas (trocar as achatadas) |
| **A cada 1000 h** | Substituir termistor/cartucho preventivamente se houver sinais de oscilação; trocar roldanas e correias se desgastadas; revisar a fonte (ventilador, poeira); refazer PID e e-steps |
| **A cada 6 meses (independe de horas)** | Revisão geral, limpeza completa, atualização de firmware se houver correção importante |
| **Sempre que trocar de material** | Purgar; cold pull se passou de ABS/PETG para PLA; ajustar temperatura |

**Registre** as horas (muitas firmwares contam: `M31`, menu "Estatísticas") e anote na própria máquina a data da última manutenção.

---

## 9. Bico: limpeza, desentupimento e troca

### 9.1 Limpeza de rotina

* Com o bico **quente**, remova resíduo da parte externa com **escova de latão** (não de aço em bicos de latão) ou pano seco — **cuidado com queimadura**.
* Limpe a "bolota" de material no bico antes de nivelar com papel (material na ponta altera a medida).
* Passe um pouco de filamento de limpeza (cleaning filament, PLA de limpeza) ao trocar de material.

### 9.2 Cold pull (puxada a frio) / atomic method

Remove resíduos carbonizados e material misto do interior do bico sem desmontá-lo.

**Procedimento (PLA/PETG genérico):**

1. Aqueça o bico à temperatura de impressão e extrude um pouco de material; use **filamento de limpeza** ou o mesmo material (Nylon é muito usado; "cleaning nylon" funciona bem).
2. Mantenha a extrusão manual e **reduza a temperatura** gradualmente para **~90 °C** (PLA) / **~110–130 °C** (PETG) / **~140–160 °C** (ABS/Nylon, varia por marca). A ideia é chegar numa temperatura em que o material esteja pastoso porém já sólido o suficiente para sair intacto.
3. Aguarde alguns minutos para o material solidificar no bico.
4. **Puxe o filamento com firmeza e velocidade constante**. Ele deve sair com o formato interno do bico (uma "ponta" com pedaços escuros/resíduos).
5. Repita até que o filamento saia **limpo** (a ponta do filamento sem pontos pretos e com a ponta fina e uniforme).

Dicas:

* Se travar e não sair, aqueça um pouco e tente novamente com temperatura ligeiramente maior.
* Em máquinas Bowden, o filamento pode sair do hotend apenas se o tubo PTFE for desconectado — mantenha o puxão **reto e na linha do hotend**.
* Para ABS, o atomic é feito mais quente que no PLA; consulte instruções do fabricante do filamento.

### 9.3 Agulha de limpeza

* Agulhas de acupuntura ou de limpeza **0,3–0,4 mm** (para bico de 0,4 mm; não use agulha mais grossa que o furo).
* **Bico quente** (≈ 200–230 °C): insira a agulha pelo furo de baixo para cima (de fora para dentro) e gire levemente para soltar o resíduo. Não force.
* Se estiver preso, **não insista** — use cold pull.

### 9.4 Desentupimento (clog)

**Sintomas:** estalos da extrusora (pulando passos), fluxo fraco, filamento "fino", saída para o lado, pontos faltando, sub-extrusão súbita.

**Passo a passo:**

1. **Descarte causas simples**: filamento enrolado/preso no carretel, filamento úmido, rodinha da extrusora sem apertar, tensão da mola da extrusora errada.
2. Pause a impressão; aqueça o bico e tente **extrudar manualmente**. Se o filamento flui normalmente, o problema era temporário.
3. Se não flui: aumente 10–20 °C, e tente empurrar delicadamente com a mão.
4. Se continuar, faça **cold pull** ([9.2](#92-cold-pull-puxada-a-frio--atomic-method)).
5. Se ainda estiver entupido: **desmonte** o hotend (aquecido para soltar filamento do heatbreak; use a chave certa):
   * Retire o **tubo PTFE** do lado do hotend, o filamento preso e verifique se o tubo está **carbonizado/derretido na ponta** (troque).
   * Remova o bico **com o hotend quente** (aprox. 200 °C) segurando o heater block com alicate/chave para não girar e rodando o bico com chave 7 mm (o conjunto bico+heatbreak tem fios finos, fáceis de torcer). Use luvas térmicas.
   * Limpe interior do bico (agulha, queimar com maçarico pequeno e **bico fora da máquina** — apenas bico de latão/aço; **nunca** em hotend com componentes plásticos presentes) ou apenas troque (baratos).
   * Verifique o **heatbreak**: se estiver sujo, retire e limpe por dentro com broca de 2 mm à mão ou agulha, ou troque.
6. **Causas de entupimento recorrente**: temperatura baixa demais, retração excessiva, filamento úmido, ventoinha do dissipador parada, tubo PTFE desalinhado, "heat creep" (calor subindo pelo heatbreak), bico desgastado.

### 9.5 Trocar o bico

1. **Aqueça o hotend** à temperatura de impressão (~200–230 °C) — a rosca de latão libera melhor quente.
2. Com **chave 7 mm** (ou 6 mm conforme o bico) no bico e **chave de boca ou alicate** segurando o heater block, solte o bico (sentido anti-horário).
3. Remova e **troque rapidamente** (o bico novo deve ser rosqueado quente e **depois de apertado "no encosto" sem forçar**, folgue 1/4 de volta e reaperte com o hotend quente — essa é a regra geral para garantir vedação; confira o manual do hotend).
4. **Reaperte após esfriar** (inspecionar vazamento na primeira impressão).
5. Reconfigure no slicer o diâmetro do bico (0,4 → novo valor, se mudou) e refaça nivelamento/Z-offset (o novo bico muda a altura).
6. Comprimento e perfil do bico: bicos CHT, volcano, high flow têm características diferentes (volume de fusão); recalibre temperatura e retração.

---

## 10. Troca de termistor e cartucho de aquecimento

> **Sempre**: desligue e **desconecte da tomada**, aguarde o hotend esfriar totalmente. Sem energia = sem risco de choque ou curto.

### 10.1 Quando trocar

* Leitura de temperatura **errática** (saltando ±10 °C, ou 0 °C / máximo).
* Mensagem **"MINTEMP"** ou **"MAXTEMP"** (termistor aberto ou em curto).
* Erro de **"thermal runaway"** frequente.
* Cabo do termistor/cartucho quebrado ou isolamento danificado (os fios do hotend sofrem flexão contínua).

### 10.2 Termistor (NTC 100K, no caso mais comum)

1. Desconecte os cabos da placa (identifique o conector do termistor).
2. Solte o parafuso de fixação do termistor no heater block (às vezes um parafuso de pressão lateral).
3. Remova o termistor antigo.
4. Insira o novo **até o fundo**; fixe com o parafuso (aperto leve, o vidro quebra) ou **cola/cimento térmico** se for o tipo de ampola (bead) de vidro. Cuidado: o tipo **cartucho** é mais robusto.
5. **Verifique o tipo configurado no firmware** (Marlin: `TEMP_SENSOR_0`; Klipper: `sensor_type`). Um tipo errado leva a leituras erradas — pode superaquecer de verdade.
6. Reconecte, ligue e confirme que a temperatura **ambiente** exibida é razoável (~20–30 °C).
7. Aqueça a 50–60 °C e confirme que o aumento é suave e linear. Se tiver termômetro infravermelho ou termopar externo, compare.
8. Faça o **PID** ([4.5](#45-pid-de-temperatura)).

### 10.3 Cartucho de aquecimento (heater cartridge, 24 V / 12 V, tipicamente 40 W)

1. Desconecte os fios do cartucho na placa (identifique pelo conector).
2. Solte o parafuso lateral do heater block que prende o cartucho.
3. Retire o cartucho (deslize para fora). Se grudou, aqueça levemente ou use alicate fino.
4. Insira o novo cartucho até o fundo e aperte o parafuso com firmeza **sem esmagar** o cartucho (que é de cerâmica/metal).
5. Reconecte e **passe cabos de forma que não sejam puxados** com o movimento do cabeçote. Use terminais bem **crimpados** ou conectores adequados; **nunca** deixe conexões soltas ou emendas fracas — conexão ruim aquece e pode causar incêndio.
6. **Verifique a tensão** (12 V vs 24 V) e potência; instalar um cartucho 12 V em um sistema 24 V queima o cartucho.
7. Refaça o PID.

### 10.4 Isolamento do bloco

Após qualquer troca, reponha a **meia de silicone** ou manta de isolamento (ela estabiliza a temperatura e protege o vazamento de filamento). Trocar a meia quando estiver cristalizada ou queimada.

---

## 11. Firmware: Marlin e Klipper (noções)

### 11.1 Marlin

* Firmware **embarcado** na placa da impressora; configurado por arquivos de cabeçalho (`Configuration.h`, `Configuration_adv.h`) e compilado (PlatformIO/VS Code) ou usando um **binário pronto** do fabricante ou de comunidades (por exemplo builds da Creality, "Marlin Mriscoc" para Ender 3 V2).
* Ajustes via **menu** ou **G-codes** (M-codes) que ficam salvos na EEPROM (`M500` salva, `M501` carrega, `M502` reseta ao padrão de fábrica, `M503` exibe os valores atuais).
* **Atualizar**: copie o arquivo `.bin` (normalmente com um nome único, novo a cada atualização, senão a placa não atualiza) para o cartão SD, insira com a máquina ligada/desligada conforme o fabricante e aguarde o reinício. Confirme a versão no menu "Sobre". Veja o passo a passo de reversão para versão oficial no [guia de venda](ender3v2/guia-venda.md#1-firmware--reverter-para-o-oficial-antes-de-anunciar).
* **Cuidado**: o firmware precisa corresponder à **placa (ex.: 4.2.2 vs 4.2.7)** — firmware errado pode travar a placa (exigindo gravação por programador/bootloader).
* **Mantenha as proteções térmicas habilitadas**: `THERMAL_PROTECTION_HOTENDS`, `THERMAL_PROTECTION_BED`, `THERMAL_PROTECTION_PERIODS`. **Nunca desative.**

### 11.2 Klipper

* Arquitetura **host + MCU**: um computador (Raspberry Pi, mini PC) roda o Klipper, calcula os movimentos e comanda a placa da impressora, que roda apenas o firmware "MCU" do Klipper.
* Configuração em um único arquivo **`printer.cfg`** editável em texto, **sem recompilar** (apenas reinicie o Klipper — `FIRMWARE_RESTART`).
* Interfaces web: **Mainsail** e **Fluidd**, normalmente instaladas via **KIAUH** ou imagem pronta (MainsailOS/FluiddPi).
* Vantagens: **Input Shaping** (reduz ringing em velocidades altas), **Pressure Advance** muito afinada, **macros**, calibração assistida (`PROBE_CALIBRATE`, `SCREWS_TILT_CALCULATE`, `SHAPER_CALIBRATE` com acelerômetro), monitoramento remoto.
* Desvantagem: curva de aprendizado e hardware extra; Pi/host desligado = impressão para.
* Ver implementação prática para Ender 3 V2 em [manual de upgrade](ender3v2/manual-upgrade.md#10-klipper--input-shaping-velocidade).

### 11.3 Boas práticas comuns

* **Faça backup** do firmware/configuração antes de qualquer alteração (EEPROM com `M503` em Marlin; cópia do `printer.cfg` em Klipper).
* Altere **uma coisa por vez** e teste.
* Use firmware de fonte confiável; evite binários desconhecidos.
* Habilite e **teste** as proteções térmicas (thermal protection / `verify_heater` no Klipper).

---

## 12. Ambiente de impressão

### 12.1 Temperatura e correntes de ar

* **PLA/PETG**: toleram ambiente normal (18–30 °C), mas **evite correntes de ar direto** (ventilador, ar-condicionado, janela aberta) — o resfriamento irregular causa warping, delaminação e linhas inconsistentes.
* **ABS/ASA/Nylon/PC**: exigem **ambiente fechado e quente** (câmara aquecida ou *enclosure* simples). Correntes de ar e variação de temperatura causam warping e rachaduras entre camadas.
* **Enclosure** (câmara fechada): útil para ABS/ASA, melhora estabilidade térmica e reduz ruído. Em PLA, uma câmara **fechada** pode **amolecer** o dissipador e causar entupimento (heat creep) — abra a tampa ou use ventilação.
* Evitar impressoras em locais com **sol direto**, perto de ar-condicionado ou em quartos de poucos metros quadrados sem ventilação.

### 12.2 Umidade e armazenamento

* Filamentos higroscópicos (Nylon, PETG, TPU, PVA) absorvem umidade: estalos, bolhas, stringing, superfície áspera. Use **estufa/secadora de filamento** ou caixa estanque com sílica gel (ver [03 — Materiais](03-materiais-filamentos.md)).
* Local com **umidade relativa abaixo de 50 %** é desejável; no Brasil litorâneo/úmido, a secagem se torna quase obrigatória para Nylon/PETG.

### 12.3 Superfície e local

* Mesa/bancada **firme, plana e pesada**; vibração da bancada transmite ao ringing. Um **pé antivibração** (borracha, bloco de concreto/pedra sob a impressora) ajuda.
* Distância mínima de **materiais inflamáveis** (cortinas, papel, madeira solta) de pelo menos 30 cm; **não imprimir sobre carpete/tecido**.
* Ventilação: ABS/ASA/Nylon emitem compostos (estireno etc.) — imprima em local **ventilado**, **fora de quarto de dormir** e com filtro (carvão ativado/HEPA) se possível. PLA emite menos, mas partículas ultrafinas também são geradas.
* Local com acesso fácil à máquina e **tomada própria** (sem extensões improvisadas).

### 12.4 Energia elétrica e nobreak

* **Use tomada com aterramento** e, preferencialmente, **estabilizador/filtro de linha de qualidade**.
* **Nobreak** (UPS): protege contra picos e quedas rápidas; atende a máquina **inteira** (a mesa aquecida consome ~200–350 W; dimensionar nobreak com folga, 1000 VA senoidal é referência). Atenção: nobreaks de baixa qualidade com onda quadrada não são recomendáveis para fontes chaveadas.
* Em quedas de energia: Marlin/Klipper possuem **recuperação de impressão** (Power Loss Recovery), que **depende** de hardware/firmware habilitado. Não confie nela como segurança.
* **Não use** filtros de linha baratos nem extensões finas com a impressora (mesa de 24 V × 350 W consome ~3 A em 127 V e esquenta conectores ruins).

---

## 13. Segurança elétrica e térmica

Impressoras 3D de entrada, **principalmente baratas e antigas**, já causaram incêndios. A maioria dos casos envolveu **conector frouxo, fonte ruim, termistor solto ou proteção térmica desabilitada**. Leve isso a sério.

### 13.1 Thermal runaway protection

* O firmware monitora se o aquecedor **está realmente subindo a temperatura** quando energizado. Se o termistor se soltar do bloco, o aquecedor continuará ligado "achando" que está frio — e o hotend pode aquecer sem controle.
* **Marlin**: `THERMAL_PROTECTION_HOTENDS`, `THERMAL_PROTECTION_BED` (e `THERMAL_PROTECTION_CHAMBER`) habilitados. Impressoras **antigas ou com firmware muito antigo** podem **não ter** proteção — atualize ou compile um firmware com ela.
* **Klipper**: proteção por `verify_heater` (já vem ativa por padrão); `max_power`, `min_temp`, `max_temp` e `pid_tolerance` configurados.
* **Teste** (com cuidado): desconecte momentaneamente o termistor com a máquina **fria** e confirme que ela dá erro (MINTEMP). Nunca teste desligando o termistor com a máquina quente.

### 13.2 Boas práticas elétricas

* **Aperto de conectores**: os terminais de parafuso da fonte, placa e bornes do **aquecedor da mesa e do hotend** devem estar firmes. **Reaperte a cada 3–6 meses** (aperte sem esmagar).
* **Conectores originais da mesa/placa (ex.: tipos de plástico branco baratos)** podem **derreter** com a corrente; substitua por conectores de qualidade (XT60, Wago, bornes com ponteira) quando houver sinal de aquecimento ou escurecimento. Isso é muito comum no cabo da mesa de **24 V/ 12 V**.
* **Nunca** use fio mais fino que o original; fios soltos, **sem ponteira**, **trançados soltos** nos bornes são problemáticos. Use **ponteiras/terminais** crimpados.
* **Aterramento** correto: o fio terra da tomada deve estar ligado à **carcaça da fonte** e à estrutura metálica. Em instalações sem terra, existe risco de choque no chassi.
* **Não toque** nos terminais da fonte com ela ligada; mantenha **a tampa da fonte fechada**.
* **Cabos**: sem pontos de dobra apertada, sem raspar nas correias, com folga e abraçadeiras; cabos do cabeçote e da mesa são os mais propensos a quebrar por fadiga (use fita espiral/malha flexível).
* **Fonte**: se esquentar muito, fizer ruído ou cheiro de queimado, desligue e troque. Fontes genéricas fracas são causa comum de falhas.
* **Fusível/disjuntor** adequado e **protetor contra surtos (DPS)** na instalação são plus.

### 13.3 Segurança térmica e contra incêndio

* **Extintor**: tenha um extintor **ABC (pó químico)** ou **CO2** acessível, próximo à saída do ambiente (não ao lado da impressora). Para incêndios elétricos, **não use água**.
* **Detector de fumaça** no ambiente onde a impressora fica (idealmente um que alerte seu celular, ou ligado a sistema de alarme). Detectores domésticos baratos ajudam muito.
* **Tomada inteligente** com corte remoto e/ou medidor de consumo **só** se suportar a carga (mínimo 10 A real). Um corte de energia no meio da impressão não é um problema de segurança (a peça se perde), mas é melhor que um incêndio.
* **Módulos de segurança** que desligam por temperatura/sobrecorrente/fumaça, e **câmeras (OctoPrint, Moonraker, Obico)** com notificação reduzem o risco de uma falha passar despercebida.
* **Não deixe materiais inflamáveis** (papel, caixas, aerossóis, solventes, filamentos em excesso) **perto da impressora**.
* **Bico e mesa quentes**: o bico chega a 200–300 °C; a mesa, a 60–110 °C. **Nunca toque** com a máquina ligada; use luvas térmicas/pinça ao mexer no bico.
* **Superfície**: a impressora deve ficar sobre superfície **não inflamável** ou, no mínimo, sobre uma base de madeira/MDF sem tecidos. Nunca sobre cama/sofá.

### 13.4 Supervisão: quando NÃO imprimir sem presença

> **Nunca deixe uma impressora imprimindo sozinha (sem supervisão) se ela não tiver, no mínimo:**
> 1. proteção térmica (thermal runaway) **ativa e testada** no firmware;
> 2. conectores revisados e firmes, fonte de boa procedência;
> 3. detector de fumaça no ambiente e extintor acessível;
> 4. local sem materiais inflamáveis e fora de quartos de dormir;
> 5. de preferência, câmera/monitoramento remoto e tomada controlável à distância.
>
> Impressões de **muitas horas à noite** só devem ocorrer com **todas as proteções acima**, e idealmente com a máquina em ambiente separado. Impressoras **antigas, modificadas ou sem proteção térmica** não devem ficar sozinhas **em hipótese alguma**.

### 13.5 Segurança com fumos e materiais

* ABS/ASA/Nylon/PC liberam gases irritantes (estireno etc.) — **ventilação** e idealmente **exaustão** ou câmara com filtro.
* **Resina** (SLA/MSLA): tóxica antes da cura — luvas nitrílicas, óculos, ventilação (ver [06 — Tecnologias](06-acessorios-acabamento-tecnologias.md)).
* **Poeira de lixamento** (principalmente fibra de carbono/vidro): máscara **PFF2/N95** e lixar úmido.
* Mantenha **crianças e animais** longe da impressora ligada.

---

## 14. Tabela de troubleshooting

> Use a tabela para identificar **defeito → causa mais provável → solução**. Para a ordem lógica de investigação e uma árvore de decisão, veja [Calibração e Troubleshooting](07-calibracao-e-troubleshooting.md#6-árvore-de-decisão-de-diagnóstico). Sempre altere **uma variável por vez**.

### 14.1 Primeira camada e aderência

| Defeito | Causa provável | Solução |
| --- | --- | --- |
| **Primeira camada não gruda** | Bico alto (Z-offset), mesa suja/oleosa, mesa fria, velocidade da 1ª camada alta, resfriamento ligado na 1ª camada | Reduzir Z-offset (0,02 mm por vez), limpar mesa (álcool/detergente), subir mesa 5 °C, 1ª camada a 15–25 mm/s, ventilador off nas 1–2 primeiras camadas, usar brim |
| **Bico raspando / arranhando a mesa** | Z-offset baixo demais, bico preso no primeiro nível, mesa torta, bico sujo | Subir Z-offset, refazer nivelamento, limpar bico, checar altura do Z-home |
| **Primeira camada com linhas "espaçadas"** | Bico alto ou flow baixo | Aproximar bico, checar flow/extrusão |
| **Primeira camada com borda "amassada"** (rebarba ao redor) | Bico baixo ou flow alto | Subir Z-offset, reduzir flow da 1ª camada |
| **Peça solta no meio da impressão** | Adesão insuficiente, peça alta e estreita, correntes de ar, mesa baixa | Brim/raft, cola/laquê, mesa mais quente, limpar mesa, enclosure |
| **Peça colou demais / não sai da mesa** | Bico muito baixo, mesa muito quente, adesivo demais (PETG em PEI liso) | Deixar esfriar, flexionar a mesa, usar agente separador (cola bastão no PETG sobre PEI liso), subir Z-offset |

### 14.2 Extrusão e fluxo

| Defeito | Causa provável | Solução |
| --- | --- | --- |
| **Sub-extrusão** (camadas finas, buracos, falhas nas paredes, topo ralo) | Bico parcialmente entupido, temperatura baixa, e-steps baixos, flow baixo, velocidade alta demais, filamento de diâmetro menor, tensão da extrusora baixa | Calibrar e-steps e flow, subir 5–10 °C, reduzir velocidade/fluxo volumétrico, limpar bico (cold pull), checar tensão da mola da extrusora e roda de tração |
| **Super-extrusão** (excesso, linhas "gordas", superfície rugosa, cantos arredondados/estufados, peça maior) | E-steps altos, flow alto, temperatura alta, diâmetro do filamento configurado errado | Calibrar e-steps e flow, reduzir flow em 2–5 %, conferir diâmetro (1,75 mm), abaixar temp |
| **Extrusora estalando / pulando passos ("click")** | Bico entupido, temperatura baixa, retração excessiva, velocidade alta, filamento enrolado, mola da extrusora muito apertada, motor aquecendo | Desentupir, subir temp, reduzir retração/velocidade, checar rolo do filamento, ajustar tensão da mola |
| **Falha de extrusão no meio da peça (para de sair material)** | Filamento acabou, nó no carretel, entupimento por heat creep, ventoinha do hotend parada | Checar filamento e ventoinha do hotend, desentupir, reduzir retração |
| **Bolhas / estalos / superfície rugosa com fumaça fina** | Filamento úmido | Secar filamento (estufa) conforme material |
| **Linhas inconsistentes (grossas/finas alternadas)** | Filamento com diâmetro irregular, extrusora com folga, tensão errada, roda de tração suja, PID ruim | Medir filamento, limpar roda, ajustar mola, fazer PID, trocar filamento |

### 14.3 Stringing, blobs e acabamento

| Defeito | Causa provável | Solução |
| --- | --- | --- |
| **Stringing (fiapos / "teia de aranha")** | Retração insuficiente, temperatura alta, filamento úmido, velocidade de deslocamento baixa | Aumentar retração (distância e velocidade), baixar 5–10 °C, secar filamento, aumentar velocidade de travel (≥ 120 mm/s), ativar "combing" / evitar atravessar paredes, usar "wipe"/coasting |
| **Blobs / zits (bolinhas e pontos na superfície)** | Pressão no bico no início/fim de perímetro (seam), retração mal ajustada, flow alto, temperatura alta | Linear/Pressure Advance, retração adequada, reduzir flow, mudar posição da seam (alinhada/mais escondida), "wipe on retract", reduzir temp |
| **Costura (seam) muito visível** | Posição de início de camada fixa, pressão no bico | Pressure Advance, seam "aleatória" ou alinhada em canto, "scarf joint" (OrcaSlicer) |
| **Pillowing** (topo com buracos/ondulações) | Poucas camadas de topo, preenchimento esparso demais, pouco resfriamento | Aumentar camadas de topo (≥ 4–5 em 0,2 mm), aumentar infill, mais ventilador na peça, reduzir temp |
| **Gaps entre paredes e infill / lacunas finas** | Flow baixo, sobreposição infill/parede baixa, largura de linha incompatível | Aumentar flow, aumentar sobreposição de infill (10–25 %), largura de linha correta, usar "Arachne"/"gap fill" |
| **Gaps finos entre paredes (peça de parede fina)** | Espessura de parede não múltipla da largura de linha | Ajustar espessura de parede ao múltiplo da largura de linha (ex.: 0,4 × n) ou usar Arachne (Cura/Prusa/Orca) |
| **Superfície rugosa / "pele de laranja" no topo** | Temperatura alta, flow alto, ventilador insuficiente | Reduzir temp e flow, aumentar ventilação, ironing |
| **Bridging caído (pontes com fios caídos)** | Resfriamento fraco, temperatura alta, velocidade da ponte inadequada | Ventilador 100 % nas pontes, reduzir temp, velocidade da ponte entre 20–40 mm/s, fluxo de ponte 90–100 % |
| **Overhang com bordas enroladas (curling)** | Calor insuficiente ao dissipar, resfriamento insuficiente, velocidade alta | Resfriamento 100 %, baixar temp, reduzir velocidade nas partes de overhang, orientar a peça para reduzir overhangs |

### 14.4 Dimensional e mecânico

| Defeito | Causa provável | Solução |
| --- | --- | --- |
| **Warping (cantos levantando)** | Resfriamento desigual, mesa fria (ABS/ASA/Nylon), correntes de ar, base pequena | Enclosure, mesa mais quente, brim/raft, laquê/cola, reduzir ventilador, mudar material (PLA/PETG), desligar ventilador nas primeiras camadas |
| **Elephant foot (pé de elefante)** | Primeiras camadas muito comprimidas e/ou mesa muito quente, bico baixo | Subir Z-offset, reduzir temp da mesa 5–10 °C, compensação de pé de elefante no slicer (PrusaSlicer *Elephant foot compensation*, Orca *Elephant foot compensation*, Cura *Initial Layer Horizontal Expansion* negativo), ventilador na 2ª camada |
| **Z-wobble / Z-banding (ondas regulares no eixo Z, "banding" periódico)** | Fuso torto, acoplador Z mal alinhado, barra Z desalinhada, roldana Z apertada demais, guias Z soltas | Verificar fuso reto, soltar a barra Z fixa, usar acoplador flexível, lubrificar, refazer alinhamento (soltar parafusos e deixar a coluna "assentar" com o eixo X abaixado), afrouxar roldana Z sem folga, trocar fuso torto |
| **Ghosting / Ringing (ecos nas bordas depois de cantos/detalhes)** | Velocidade/aceleração/jerk altos, correias frouxas, roldanas soltas, estrutura/bancada vibrando, carretel pendurado no topo da máquina | Reduzir aceleração/jerk (ex.: 500–1500 mm/s²), tensionar correias, ajustar excêntricos, apertar parafusos, base firme, input shaping (Klipper), reduzir velocidade de paredes externas |
| **Layer shift (camadas deslocadas em X ou Y)** | Correia frouxa/solta, polia solta no eixo, motor sobreaquecendo/pulando, colisão com peça levantada, velocidade/aceleração altas, driver sem corrente | Apertar polias e correias, reduzir velocidade/aceleração, checar colisões (peça deformada), aumentar corrente do driver em limite seguro, refrigerar drivers/motores, checar cabos do motor |
| **Layer shift apenas em Z (camadas muito espaçadas)** | Fuso Z sujo, travando, acoplador solto | Lubrificar, soltar o eixo, apertar acoplador |
| **Delaminação / separação entre camadas** | Temperatura baixa, resfriamento excessivo, correntes de ar, filamento úmido, camadas muito grossas | Subir 5–15 °C, reduzir ventilador (ABS/ASA/Nylon: 0–20 %), usar enclosure, secar filamento, camadas mais finas, aumentar sobreposição |
| **Cantos arredondados/estufados em ângulos retos** | Falta de Pressure/Linear Advance, flow alto, aceleração alta | Calibrar PA/LA, reduzir flow, jerk/accel menores |
| **Peça com dimensões fora do esperado (todas)** | Flow ou temperatura inadequados, encolhimento do material | Calibrar flow, compensar contração no slicer (ABS ~0,5–1 %), medir com paquímetro |
| **Peça com dimensão errada só em um eixo** | Passos/mm incorretos, correia frouxa, polia solta | Calibrar steps/mm do eixo, tensionar, apertar |
| **Peça como paralelogramo** | Estrutura fora de esquadro | Esquadrejar mecânica ([4.10](#410-esquadro-squareness--xy-skew)) |
| **Furos menores que o esperado** | Contração/expansão dos perímetros | Compensação de furo no slicer, modelar com folga (+0,2–0,4 mm) |
| **Impressão "balançando" ou ruído (batidas)** | Folga em rolamentos, carretel pesado, base fraca | Apertar, lubrificar, apoiar a impressora em base firme |

### 14.5 Entupimento, calor e motores

| Defeito | Causa provável | Solução |
| --- | --- | --- |
| **Clog (entupimento no meio da impressão)** | Heat creep (calor sobe pelo heatbreak), temperatura baixa, retração excessiva, filamento sujo/úmido, ventoinha do hotend parada | Checar ventoinha, reduzir retração, subir temp, cold pull, limpar/trocar bico e heatbreak ([9.4](#94-desentupimento-clog)) |
| **Vazamento de filamento no heater block (blob grande no hotend)** | Bico frouxo, tubo PTFE afastado do bico, silicone vazando | Reapertar bico a quente, reposicionar o PTFE contra o bico, limpar bloco, reposicionar silicone |
| **Filamento "rasgado/raspado" pela roda da extrusora** | Tensão da mola muito alta, velocidade/retração altas, temperatura baixa, bico entupido | Reduzir tensão da mola, reduzir retração/velocidade, subir temp, desentupir |
| **Motor da extrusora muito quente** | Corrente do driver alta, fluxo excessivo | Reduzir Vref/corrente, ventilar o motor, reduzir flow/velocidade |
| **Temperatura oscila (±5 °C ou mais)** | PID desajustado, ventoinha direta no bloco, termistor mal fixado | Refazer PID, proteger bloco com silicone, fixar termistor |
| **Erro MINTEMP/MAXTEMP/Thermal Runaway** | Termistor/cartucho solto ou com defeito, fio quebrado, conector solto | Parar, desligar, revisar fios/termistor ([seção 10](#10-troca-de-termistor-e-cartucho-de-aquecimento)) |
| **Hotend não aquece** | Cartucho queimado, fusível/placa, conector solto, fonte | Medir continuidade, revisar conectores, trocar |
| **Mesa não aquece ou aquece lento** | Conector derretido, termistor, MOSFET da placa, fonte fraca | Revisar cabo e conectores, trocar peça com defeito |

### 14.6 Impressão interrompida

| Defeito | Causa provável | Solução |
| --- | --- | --- |
| **Spaghetti (massa de fios no ar)** | Peça soltou da mesa, suporte falhou, entupimento durante a impressão | Melhorar aderência, usar suporte/brim, monitorar as primeiras camadas |
| **Impressão pára no meio** | Falha no cartão SD/USB, G-code corrompido, queda de energia, superaquecimento da placa, filamento acabou | Trocar cartão (FAT32, ≤ 32 GB), recarregar G-code, nobreak, ventilar a placa |
| **Peça "sobe" e bico bate nela** | Warping/aderência fraca, excesso de material | Resolver aderência, reduzir flow, ativar "Z-hop" |
| **Tela travada / máquina reinicia sozinha** | Fonte fraca, cabo mal conectado, firmware com bug | Verificar fonte e cabos, atualizar firmware |

> Para cada problema, o caminho de investigação ordenado está na [árvore de decisão](07-calibracao-e-troubleshooting.md#6-árvore-de-decisão-de-diagnóstico).
