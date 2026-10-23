# Calibração Mestre e Troubleshooting

Guia mestre para **calibrar uma impressora FDM do zero, em ordem lógica**, com os modelos de teste e como interpretá-los, independente do fatiador. No final há uma **árvore de decisão textual** para diagnosticar defeitos.

Documentos relacionados:

* [04 — Manutenção e Setup](04-manutencao-e-setup.md) — montagem, nivelamento, manutenção, segurança e tabela completa de defeitos.
* [Fatiamento — Conceitos](05-fatiamento.md), [PrusaSlicer](apendice-slicers/prusaslicer/README.md), [OrcaSlicer](apendice-slicers/orcaslicer/README.md) — onde ficam as configurações em cada fatiador.
* [03 — Materiais](03-materiais-filamentos.md) — faixas de temperatura por material.
* [Manual de upgrade Ender 3 V2](ender3v2/manual-upgrade.md) — calibração pós-upgrade, Klipper e input shaping.

## Índice

1. [Princípios](#1-princípios)
2. [Checklist mestre sequencial](#2-checklist-mestre-sequencial)
3. [Modelos de teste e como ler](#3-modelos-de-teste-e-como-ler)
4. [Onde mudar em cada slicer](#4-onde-mudar-em-cada-slicer)
5. [Etapas detalhadas](#5-etapas-detalhadas)
6. [Árvore de decisão de diagnóstico](#6-árvore-de-decisão-de-diagnóstico)
7. [Registro e perfis](#7-registro-e-perfis)

---

## 1. Princípios

1. **Ordem importa**: cada etapa depende da anterior. Calibrar flow com e-steps errado, ou retração com a temperatura errada, só gera valores que não se sustentam.
2. **Mude uma variável por vez** e reimprima o teste.
3. **Um perfil por filamento**: temperatura, flow, retração e PA/LA mudam por marca, cor e até lote. A mecânica e os e-steps são da **máquina**; o resto é do **material**.
4. **Filamento seco** antes de qualquer teste de temperatura, retração ou flow — filamento úmido falseia todos eles.
5. **Use PLA** de boa marca para calibrar a máquina; depois ajuste cada material.
6. **Meça** (paquímetro) e **anote**. Calibração "no olho" funciona para primeira camada e retração, não para dimensões.
7. **Toda a faixa de valores aqui é ponto de partida**: varia muito por máquina, hotend, extrusora e material.

---

## 2. Checklist mestre sequencial

Marque na ordem. A coluna "Teste" indica o modelo em [seção 3](#3-modelos-de-teste-e-como-ler).

| # | Etapa | O que fazer | Teste | Aceite |
| --- | --- | --- | --- | --- |
| 1 | **Mecânica** | Parafusos apertados; correias tensionadas; excêntricos sem folga; mesa firme; hotend sem folga; esquadro; cabos livres; ventoinhas funcionando | Inspeção manual, teste de folga, [seção 5.1](#51-mecânica) | Nenhuma folga ao balançar carros; movimento suave |
| 2 | **E-steps / rotation_distance** | Marcar 120 mm, extrudar 100 mm, calcular | Marca no filamento | ≤ ±1 mm em 100 mm |
| 3 | **Nivelamento + Z-offset** | Tramming (papel ou assistido) e Z-offset | First layer test | Primeira camada lisa, uniforme em toda a mesa |
| 4 | **Temperatura** | Torre de temperatura por material/marca | Torre de temperatura | Melhor equilíbrio de pontes, overhang, brilho, adesão |
| 5 | **Flow** | Cubo de parede única ou teste do slicer | Cubo de parede, Orca flow test | Parede medida = largura de linha esperada |
| 6 | **Retração** | Torres de retração/stringing | Torre de retração | Sem fios visíveis, sem falhas de extrusão |
| 7 | **PA / LA** | Pressure/Linear Advance | Padrão de PA / torre de PA | Cantos nítidos sem falhas/gaps |
| 8 | **Velocidades e aceleração** | Subir gradualmente, input shaping se Klipper | Torre de aceleração, cubo com texto/ringing | Sem ringing ou falhas na velocidade escolhida |
| 9 | **Tolerâncias** | Medir cubo, furos e encaixes; compensar | Cubo de calibração, XYZ, gabarito de tolerância | Desvio ≤ ±0,1–0,2 mm em 20 mm |
| 10 | **Validação final** | Imprimir peça complexa | Benchy, Voron cube | Sem defeitos notáveis |

> **Atalho de validação**: após as etapas 1–3 e uma primeira peça de teste razoável, muitas pessoas já imprimem normalmente. Etapas 5–9 elevam a qualidade e a precisão; faça quando precisar.

---

## 3. Modelos de teste e como ler

### 3.1 Benchy (3DBenchy)

Barco clássico de teste (modelo de uso livre, amplamente disponível em Printables/Thingiverse). Reúne vários desafios em uma peça só.

| Região | O que avalia |
| --- | --- |
| Casco, curvas, texto na popa | Detalhes finos, qualidade dimensional |
| Chaminé (furo vertical) | Precisão de furo, circularidade |
| Janelas e portas | Pontes e overhang |
| Casco inferior (proa) | Overhang em curva, resfriamento |
| Convés e plano superior | Pillowing, preenchimento topo |
| Linha d'água / base | Elephant foot, primeira camada |
| Âncora/corrimão | Retração, stringing, resolução |

**Como ler:** compare com fotos de Benchys de referência; examine stringing entre elementos, pontes caídas, textura do casco, ringing nas paredes e cantos arredondados. **É um teste qualitativo**: não é preciso para dimensões.

### 3.2 Torre de temperatura

Blocos empilhados, cada um impresso em temperatura diferente (ex.: 230 → 190 °C em passos de 5 °C).

**Como ler (do mais frio ao mais quente):**

* **Frio demais**: camadas fracas e quebradiças (delaminam ao dobrar), superfície fosca, extrusor estala.
* **Ideal**: pontes e overhang limpos, pouca stringing, superfície uniforme, **camadas coladas** (teste de quebrar/dobrar o bloco).
* **Quente demais**: stringing, blobs, overhang enrolando/caindo, detalhes arredondados, superfície brilhante demais.

Escolha geralmente o **bloco mais frio que ainda tem boa adesão entre camadas**.

### 3.3 Torre/teste de retração (stringing test)

Duas ou mais "agulhas" (pilares) separadas. Varie **distância** e **velocidade** da retração a cada nível de altura (ou rodada). Escolha o menor valor que **elimina os fios** sem causar falhas na retomada.

### 3.4 Cubo de calibração (calibration cube, 20 mm)

Cubo com letras X, Y e Z em relevo em faces diferentes (identifica a orientação nos eixos).

* Meça largura (X), profundidade (Y) e altura (Z) com paquímetro.
* **Todas as dimensões acima do nominal** → flow/temperatura altos.
* **Uma dimensão diferente** → steps/mm daquele eixo.
* **Bordas "estufadas" nos cantos** → Pressure/Linear Advance.
* **Ecos ao redor das letras** → ringing (ver [5.7](#58-velocidades-aceleração-e-input-shaping)).
* Meça a **base**: se maior que o resto, elephant foot.

Sempre meça com a peça **fria** e **em pontos afastados dos cantos**.

### 3.5 Modelos XYZ (calibration XYZ / cubo com pilares)

Variações do cubo, incluindo o **XYZ 20 mm** de Thingiverse e cubos com **pino/furo** para folga. Servem para checar dimensões e **esquadro**. Para esquadro, imprima um **quadrado/retângulo grande** (ex.: 150 × 150 mm de uma camada ou duas) e meça **as duas diagonais**: devem ser iguais (± 0,3 mm).

### 3.6 Voron Cube (Voron Design Cube)

Cubo de teste do projeto Voron, criado como teste **abrangente** de qualidade (pode ser baixado no repositório do Voron Design). Inclui paredes, textos, ângulos, pontes, overhangs e furos, e é útil como **validação final**: se o Voron Cube sai bem, a máquina e o perfil estão em bom nível.

### 3.7 Outros testes úteis

| Teste | Para quê |
| --- | --- |
| **Torre de velocidade/aceleração** | Encontrar limites de velocidade e aceleração antes do ringing |
| **Padrão de Pressure/Linear Advance** (linhas ou torre) | Escolher o valor de PA/LA |
| **Teste de ponte/overhang** | Resfriamento, temperatura e velocidade de pontes |
| **Gabarito de tolerância (pinos e furos)** | Folgas de encaixe para a máquina/material |
| **Primeira camada (placa em toda a mesa)** | Z-offset e nivelamento |
| **Teste de fluxo (flow)** do slicer | Orca: Flow Rate; Prusa/SuperSlicer: blocos de flow |

> Muitos testes têm **modelos prontos** no **OrcaSlicer** (menu *Calibration*) — ver [OrcaSlicer](apendice-slicers/orcaslicer/README.md). Nos demais, baixe os modelos de Printables/Thingiverse.

---

## 4. Onde mudar em cada slicer

Nomes aproximados; podem variar por versão e idioma. Para detalhes e telas, consulte os guias de cada slicer.

| Parâmetro | Cura ([guia](apendice-slicers/cura/README.md)) | PrusaSlicer ([guia](apendice-slicers/prusaslicer/README.md)) | OrcaSlicer ([guia](apendice-slicers/orcaslicer/README.md)) |
| --- | --- | --- | --- |
| **Temperatura bico/mesa** | Material → *Printing Temperature*, *Build Plate Temperature* | *Filament Settings → Filament → Temperature* | *Filament → Temperature* (bico, mesa) |
| **Flow / fluxo** | Material → *Flow* (%) | *Filament Settings → Filament → Extrusion multiplier* | *Filament → Flow ratio* (e *Print Settings → Flow* em ajustes de fluxo) |
| **Diâmetro do filamento** | Material → *Diameter* | *Filament → Diameter* | *Filament → Diameter* |
| **Retração (distância/velocidade)** | Travel → *Retraction Distance*, *Retraction Speed* | *Printer Settings → Extruder → Retraction* | *Printer → Extruder (Retraction)*; por filamento em *Filament → Setting Overrides* |
| **Z-hop** | Travel → *Z Hop When Retracted* | *Retraction → Lift Z* | *Retraction → Z hop when retracting* |
| **Largura de linha** | Quality/Shell → *Line Width* | *Print Settings → Advanced → Extrusion width* | *Quality → Line width* |
| **Altura da 1ª camada** | Quality → *Initial Layer Height* | *Layers and perimeters → First layer height* | *Quality → Initial layer height* |
| **Velocidades** | Speed → *Print Speed*, *Travel Speed*, etc. | *Print Settings → Speed* | *Speed* |
| **Aceleração / jerk** | Speed → *Enable Acceleration/Jerk Control* | *Print Settings → Speed → Acceleration control* (e G-code M204) | *Speed → Acceleration* e *Jerk/Junction deviation* |
| **Pressure/Linear Advance** | Não há campo nativo; usar G-code inicial (`M900 K..` / `SET_PRESSURE_ADVANCE`) ou plugin | *Filament Settings → Custom G-code* (start); ou campo de Pressure Advance se disponível na versão | *Filament → Pressure advance* (e ferramentas de calibração) |
| **Compensação de pé de elefante** | Quality → *Initial Layer Horizontal Expansion* (negativo) | *Print Settings → Advanced → Elephant foot compensation* | *Quality → Elephant foot compensation* |
| **Compensação de furos / contorno XY** | *Horizontal Expansion*, *Hole Horizontal Expansion* | *XY Size Compensation* (com ajustes de furo conforme versão) | *X-Y hole compensation*, *X-Y contour compensation* |
| **Costura (seam)** | Shell → *Z Seam Alignment/Position* | *Layers and perimeters → Seam position* | *Quality → Seam position* (e *Scarf joint*, conforme versão) |
| **Resfriamento** | Cooling → *Fan Speed*, *Minimum Layer Time* | *Filament Settings → Cooling* | *Filament → Cooling* |
| **Pontes** | Experimental/Travel → *Enable Bridge Settings*, *Bridge Skin Speed/Flow* | *Print Settings → Speed → Bridges*; *Filament → Bridges fan speed*, *Bridge flow ratio* | *Speed → Bridges*; *Filament → Cooling*, *Bridge flow* |
| **Arachne (paredes)** | Shell → *Wall Generator: Arachne* | *Print Settings → Advanced → Perimeter generator: Arachne* | *Quality → Wall generator: Arachne* |
| **Testes de calibração integrados** | Não (usar modelos externos/plugins) | Básico (modelos externos) | Sim (menu *Calibration*) |

> Dica: para **cada filamento**, salve um **perfil de filamento** com temperatura, flow, retração, PA/LA e resfriamento calibrados.

---

## 5. Etapas detalhadas

### 5.1 Mecânica

1. **Parafusos**: reaperte os estruturais, motores, polias e hotend (a máquina fria).
2. **Correias**: tensione conforme [04 — tensão de correias](04-manutencao-e-setup.md#5-tensão-de-correias).
3. **Excêntricos/rodas**: [04 — excêntricos](04-manutencao-e-setup.md#regulagem-das-porcas-excêntricas).
4. **Esquadro**: use esquadro de marceneiro; meça diagonais de uma peça impressa.
5. **Fuso/eixo Z**: reto, lubrificado, sem prender.
6. **Hotend**: bico apertado, heatbreak sem folga, ventoinhas livres.
7. **Carretel**: gire livre, nada puxando o filamento.
8. **Mesa**: firme, sem folga ou balanço, parafusos de nivelamento com molas boas.

### 5.2 E-steps / rotation_distance

Procedimento completo na [seção 4.2 de 04](04-manutencao-e-setup.md#42-e-steps-marlin--rotation_distance-klipper). Repita até ≤ ±1 mm em 100 mm. **Faça com bico quente e filamento seco.**

### 5.3 Nivelamento e Z-offset

[04 — Nivelamento passo a passo](04-manutencao-e-setup.md#3-nivelamento-passo-a-passo). Valide com a **placa de primeira camada** em toda a mesa.

### 5.4 Temperatura

1. Escolha a **faixa** da marca/material (ver [03](03-materiais-filamentos.md)).
2. Imprima a **torre de temperatura** (fatiador/modelo externo; no Orca, *Calibration → Temperature*).
3. Escolha o melhor bloco (ver [3.2](#32-torre-de-temperatura)); teste de **quebra/dobra** do bloco.
4. Salve no perfil do filamento.
5. Se o resultado for ambíguo, **prefira a temperatura mais baixa** que ainda une as camadas bem (menos stringing, melhores detalhes).

### 5.5 Flow

1. Meça o **diâmetro do filamento** em vários pontos.
2. Faça o cubo de **parede única** ([04 — 4.4](04-manutencao-e-setup.md#44-fluxo-flow-rate--extrusion-multiplier)) ou o teste de fluxo do slicer.
3. Calcule e aplique no **perfil do filamento**.
4. Valide com o **cubo de calibração**: dimensões e topo sem buracos/excesso.

Sinais de flow:

* **Baixo**: gaps, topo ralo, paredes fracas, dimensões menores.
* **Alto**: cantos estufados, superfície rugosa, dimensões maiores, "casca de laranja" no topo.

### 5.6 Retração

1. Comece com **valores padrão da máquina** (ver [04 — 4.6](04-manutencao-e-setup.md#46-retração)).
2. Imprima a **torre de retração**, variando **uma** variável por vez (distância, depois velocidade).
3. Escolha o menor valor sem stringing. Se aparecer **entupimento/falha na retomada**, reduza.
4. Aumente também a **velocidade de deslocamento (travel)** e use **combing/evitar paredes** para reduzir fios.
5. Se não resolver: **seque o filamento**, **reduza a temperatura**.

### 5.7 Pressure Advance / Linear Advance

1. **Flow já calibrado**.
2. Imprima o **padrão de PA/LA** (linhas ou torre; Orca: *Calibration → Pressure advance*; Klipper: `TUNING_TOWER`; Marlin: gerador de padrão K).
3. Escolha o valor com **cantos mais nítidos** sem **falhas** ao início das linhas.
4. Registre no **perfil do filamento** (PA muda com material e temperatura).
5. **Valide** com cubo: cantos retos, sem bolhas no início/fim das linhas.

### 5.8 Velocidades, aceleração e input shaping

1. **Primeiro** acerte qualidade em velocidade moderada (ex.: paredes externas 40–50 mm/s, internas 60–100 mm/s, aceleração 500–1500 mm/s² conforme máquina).
2. **Fluxo volumétrico**: é o **limite real** do hotend (mm³/s). Hotends comuns de entrada derretem de forma confiável ~8–12 mm³/s com PLA e bico 0,4; hotends de alta vazão mais. Se começar a haver sub-extrusão ao acelerar, você bateu esse limite: **reduza a velocidade** ou **suba a temperatura** (dentro da faixa).
3. **Torre de aceleração/velocidade** (Orca: *Calibration → Max flow rate / Acceleration*; Klipper: `TUNING_TOWER`).
4. Suba **gradualmente**: aumente 20–30 % e compare ringing e falhas.
5. Reduza **paredes externas** em relação às internas (melhor qualidade).
6. **Input shaping** (Klipper e firmwares recentes) reduz ringing e permite acelerações mais altas; exige **medição** (acelerômetro) ou teste de ringing manual. Veja [manual de upgrade](ender3v2/manual-upgrade.md#10-klipper--input-shaping-velocidade).
7. **Camada de ventilador**: resfriamento mais alto permite velocidades maiores em PLA.

### 5.9 Tolerâncias dimensionais

1. **Cubo de calibração** e medições: ajuste **steps/mm** de um eixo se sistemático ([04 — 4.9](04-manutencao-e-setup.md#49-passos-por-mm-dos-eixos-xyz)).
2. **Esquadro**: [04 — 4.10](04-manutencao-e-setup.md#410-esquadro-squareness--xy-skew).
3. **Pé de elefante**: compensação do slicer, abaixar mesa 5 °C, subir Z-offset 0,02 mm.
4. **Furos e encaixes**: imprima o **gabarito de tolerância**; use as compensações de furo do slicer; registre a **folga** da máquina por material ([DfAM em 06](06-acessorios-acabamento-tecnologias.md#design-for-3d-printing-dfam)).
5. **Contração**: ABS/ASA/Nylon encolhem (~0,5–2 %, depende do material e do ambiente) — compense em escala no slicer se a peça exigir precisão.

---

## 6. Árvore de decisão de diagnóstico

Siga a árvore **de cima para baixo**. Em cada nó, responda **SIM/NÃO**. Detalhes de causas e soluções na [tabela do 04](04-manutencao-e-setup.md#14-tabela-de-troubleshooting).

```
A impressão FALHA OU TEM DEFEITO?
│
├─ NÃO COMEÇA / PARA NO MEIO
│   ├─ Erro de temperatura (MINTEMP/MAXTEMP/Thermal Runaway)?
│   │    SIM → DESLIGUE. Revisar termistor, cartucho e conectores (04, seção 10)
│   ├─ Máquina reinicia / tela trava?
│   │    SIM → Fonte, cabos soltos, firmware (04, 14.6)
│   ├─ Arquivo não lê / para em ponto fixo?
│   │    SIM → Cartão SD (FAT32, ≤ 32 GB), G-code corrompido
│   └─ Filamento acabou / nó no carretel? → Trocar/reorganizar
│
├─ NADA SAI DO BICO / SAI POUCO
│   ├─ Extrusora estala / pula passos?
│   │    SIM → Entupimento (cold pull), temp baixa, retração alta, mola da extrusora
│   ├─ Só a 1ª camada falha (bico raspando / material não sai)?
│   │    SIM → Z-offset baixo demais → subir 0,02–0,05 mm
│   └─ Falha no meio de uma peça → Heat creep / ventoinha do hotend / filamento úmido
│
├─ PRIMEIRA CAMADA RUIM
│   ├─ Não gruda / linhas soltas → Z-offset alto, mesa suja, mesa fria, velocidade alta
│   ├─ Esmagada / rebarba → Z-offset baixo, flow alto
│   └─ Boa em um lado e ruim em outro → Mesa desnivelada (tramming)
│
├─ PEÇA SOLTA DA MESA / WARPING
│   ├─ Cantos levantando → Material com contração (ABS/ASA/Nylon)? → Enclosure, brim
│   ├─ Mesa limpa e quente?   NÃO → Limpar, +5 °C
│   └─ Corrente de ar?        SIM → Fechar ambiente
│
├─ FIOS / BOLINHAS (stringing, blobs)
│   ├─ Filamento seco?        NÃO → Secar primeiro
│   ├─ Temperatura alta?      → Reduzir 5–10 °C (torre de temperatura)
│   ├─ Retração adequada?     → Torre de retração; aumentar travel speed
│   └─ Blobs na costura?      → Pressure/Linear Advance, posição da seam, flow
│
├─ SUPERFÍCIE RUIM
│   ├─ Buracos no topo (pillowing) → Mais camadas de topo, mais ventilação, mais infill
│   ├─ Lacunas / gaps finos         → Flow baixo, sobreposição infill/parede, largura de linha
│   ├─ Rugosa / "pele de laranja"   → Reduzir temp e flow
│   ├─ Bolhas/estalos + fumaça      → Filamento úmido
│   └─ Linhas "ondas" no Z periódicas → Z-wobble (fuso, acoplador, excêntrico Z)
│
├─ ECOS / ONDAS NAS BORDAS (ghosting / ringing)
│   → Reduzir aceleração/jerk/velocidade
│   → Tensionar correias, excêntricos, parafusos
│   → Base firme; carretel não pendurado na máquina
│   → Input shaping (Klipper)
│
├─ DESLOCAMENTO DE CAMADAS (layer shift)
│   ├─ Correia/polia solta?   → Apertar
│   ├─ Colisão com peça levantada/warping? → Resolver aderência, Z-hop
│   └─ Motor quente / velocidade alta? → Corrente do driver, resfriar, reduzir accel
│
├─ DIMENSÕES ERRADAS
│   ├─ Todas maiores/menores   → Flow, temperatura, contração
│   ├─ Só um eixo errado       → steps/mm; correia frouxa
│   ├─ Paralelogramo           → Esquadro
│   ├─ Base maior que o resto  → Elephant foot
│   └─ Furos pequenos          → Compensação de furo
│
└─ CAMADAS SEPARANDO (delaminação)
    → Temp baixa? Subir 5–15 °C
    → Ventilação alta (ABS/ASA/Nylon)? Reduzir
    → Filamento úmido? Secar
    → Camada muito grossa para o bico? ≤ 75 % do diâmetro do bico
```

### 6.1 Perguntas rápidas de triagem

1. **Quando o defeito aparece?** Primeira camada, meio da peça, só em cantos, só em uma direção?
2. **É sempre no mesmo lugar?** → problema de **modelo/G-code/mecânica**; se aleatório → **extrusão/filamento**.
3. **Mudou algo recentemente?** (novo filamento, bico, firmware, slicer, perfil, ambiente)
4. **Repete com outro filamento/perfil?** Se sim, é a **máquina**.
5. **Repete com outro G-code ou outro slicer?** Se não, é a **configuração**.

### 6.2 Quando parar e pedir ajuda

Se após 2–3 mudanças isoladas o problema não evoluiu: **registre fotos**, **perfil e versão do firmware**, e procure comunidades (fóruns do fabricante, Reddit r/ender3 e r/3Dprinting, grupos de maker em português), descrevendo o **modelo da máquina**, material, temperatura, velocidade e o **teste** que reproduz o problema.

---

## 7. Registro e perfis

* **Crie uma planilha/anotação** com: data, máquina, firmware, e-steps, PID, Z-offset, e por filamento: marca, cor, temperatura, flow, retração, PA/LA, velocidade máxima, resfriamento.
* **Salve os perfis** no slicer (um por material/marca) e **faça backup** da configuração (EEPROM em Marlin: `M503`; `printer.cfg` em Klipper).
* **Guarde as peças de teste** com etiqueta (data/ajuste) para comparações futuras.
* **Recalibre** após: troca de bico, hotend, extrusora, correias, firmware ou mudança significativa no ambiente.
