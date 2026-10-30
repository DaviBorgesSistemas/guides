# Calibração Mestre e Troubleshooting

Guia mestre para **calibrar a sua Ender 3 V2 do zero, em ordem lógica**, com os modelos de teste e como interpretá-los, independente do fatiador. No final há uma **árvore de decisão textual** para diagnosticar defeitos, com as causas mais comuns na V2.

**Ponto de partida assumido (V2 de fábrica):** Marlin da Creality, placa 4.2.2/4.2.7 (24 V), extrusora **Bowden** com tubo PTFE até o bico (hotend não all-metal, **máx. ~240 °C**), bico M6 0,4 mm, mesa de **vidro Carborundum** (máx. ~100 °C), **nivelamento manual** (sem sensor), eixos em **V-slot com rodas V POM e excêntricos**, Z com fuso T8, correias GT2 com tensionadores X/Y e tela LCD com botão giratório. **CR Touch, Klipper, direct drive e hotend all-metal são upgrades**: quando uma etapa mudar com eles, isso aparece como nota, com remissão ao [manual de upgrade](ender3v2/manual-upgrade.md).

> **Menus do LCD:** os caminhos abaixo seguem o firmware Creality em inglês (*Prepare*, *Control*, *Tune*); em português aparecem como *Preparar*, *Controle* e *Ajustar*. Nomes e posição variam com a versão — **confira no seu firmware** (versão em *Control > Info*). Para enviar G-code, use o terminal do Pronterface/OctoPrint pela USB, ou grave os comandos num arquivo `.gcode` no microSD e "imprima" o arquivo.

Documentos relacionados:

* [04 — Manutenção e Setup](04-manutencao-e-setup.md) — montagem, nivelamento, manutenção, segurança e tabela completa de defeitos.
* [Fatiamento — Conceitos](05-fatiamento.md), [PrusaSlicer](apendice-slicers/prusaslicer/README.md), [OrcaSlicer](apendice-slicers/orcaslicer/README.md) — onde ficam as configurações em cada fatiador.
* [03 — Materiais](03-materiais-filamentos.md) — faixas de temperatura por material.
* [Manual de upgrade Ender 3 V2](ender3v2/manual-upgrade.md) — calibração pós-upgrade, Klipper e input shaping.
* [CR Touch na Ender 3 V2 (placa 4.2.2)](ender3v2/instalacao/cr-touch-placa-4-2-2.md) — instalação, firmware e Z-offset com sensor (sem e com Klipper).
* [Mecânica da Ender 3 V2](ender3v2/instalacao/mecanica.md) — mola da mesa, tensionadores, rodas V e excêntricos.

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
8. **Salve na EEPROM** depois de cada ajuste feito pelo menu ou por G-code (*Control > Store Settings* ou `M500`); sem isso, o valor se perde ao desligar. Antes de começar, anote a configuração atual com `M503`.
9. **Respeite os limites da V2 de fábrica**: bico até ~240 °C (o tubo PTFE dentro do hotend degrada acima disso) e mesa até ~100 °C.

---

## 2. Checklist mestre sequencial

Marque na ordem. A coluna "Teste" indica o modelo em [seção 3](#3-modelos-de-teste-e-como-ler).

| # | Etapa | O que fazer | Teste | Aceite |
| --- | --- | --- | --- | --- |
| 1 | **Mecânica** | Correias X/Y nos tensionadores; excêntricos das rodas V (carro X, mesa Y, gantry Z) sem folga; molas da mesa firmes; vidro preso nos clipes; tubo PTFE assentado no bico; gantry X nivelado; esquadro; cabos livres; ventoinhas funcionando | Inspeção manual, teste de folga, [seção 5.1](#51-mecânica) | Nenhuma folga ao balançar carro X e mesa; movimento suave |
| 2 | **E-steps** | Marcar 120 mm, extrudar 100 mm, calcular (`M92 E..` + `M500`); de fábrica ~93 | Marca no filamento | ≤ ±1 mm em 100 mm |
| 3 | **PID do hotend e da mesa** | `M303` com ventoinha de peça ligada, aplicar e salvar | Leitura da temperatura na tela | Oscilação ≤ ±1–2 °C na impressão |
| 4 | **Nivelamento (+ Z-offset só com CR Touch)** | Nivelamento manual com papel nos 4 cantos e centro, a quente; com CR Touch, Z-offset negativo | First layer test | Primeira camada lisa, uniforme em toda a mesa |
| 5 | **Temperatura** | Torre de temperatura por material/marca (teto ~240 °C) | Torre de temperatura | Melhor equilíbrio de pontes, overhang, brilho, adesão |
| 6 | **Flow** | Cubo de parede única ou teste do slicer | Cubo de parede, Orca flow test | Parede medida = largura de linha esperada |
| 7 | **Retração (Bowden)** | Torres de retração/stringing a partir de ~5 mm | Torre de retração | Sem fios visíveis, sem falhas de extrusão |
| 8 | **PA / LA** (opcional) | Linear Advance só se o firmware tiver (`M900`); padrão com Klipper | Padrão de PA / torre de PA | Cantos nítidos sem falhas/gaps |
| 9 | **Velocidades e aceleração** | Subir gradualmente; input shaping só com Klipper (upgrade) | Torre de aceleração, cubo com texto/ringing | Sem ringing ou falhas na velocidade escolhida |
| 10 | **Tolerâncias e esquadro** | Medir cubo, diagonais, furos e encaixes; compensar | Cubo de calibração, XYZ, quadrado grande, gabarito de tolerância | Desvio ≤ ±0,1–0,2 mm em 20 mm; diagonais iguais ± 0,3 mm |
| 11 | **Validação final** | Imprimir peça complexa | Benchy, Voron cube | Sem defeitos notáveis |

> **Atalho de validação**: após as etapas 1–4 e uma primeira peça de teste razoável, a V2 já imprime PLA normalmente. Etapas 6–10 elevam a qualidade e a precisão; faça quando precisar. **Tensão de correias e excêntricos** (etapa 1) vale rever a cada poucas semanas de uso.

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

Blocos empilhados, cada um impresso em temperatura diferente (ex.: 230 → 190 °C em passos de 5 °C). Na V2 de fábrica, **não monte torres acima de ~240 °C** (limite do PTFE dentro do hotend); para PETG, uma torre de 240 → 220 °C costuma bastar.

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
* **Ecos ao redor das letras** → ringing (ver [5.8](#58-velocidades-aceleração-e-input-shaping)).
* Meça a **base**: se maior que o resto, elephant foot.

Sempre meça com a peça **fria** e **em pontos afastados dos cantos**.

### 3.5 Modelos XYZ (calibration XYZ / cubo com pilares)

Variações do cubo, incluindo o **XYZ 20 mm** de Thingiverse e cubos com **pino/furo** para folga. Servem para checar dimensões e **esquadro**. Para esquadro, imprima um **quadrado/retângulo grande** (ex.: 150 × 150 mm de uma camada ou duas, que cabe com folga na mesa de 220 × 220 mm da V2) e meça **as duas diagonais**: devem ser iguais (± 0,3 mm).

### 3.6 Voron Cube (Voron Design Cube)

Cubo de teste do projeto Voron, criado como teste **abrangente** de qualidade (pode ser baixado no repositório do Voron Design). Inclui paredes, textos, ângulos, pontes, overhangs e furos, e é útil como **validação final**: se o Voron Cube sai bem, a máquina e o perfil estão em bom nível.

### 3.7 Outros testes úteis

| Teste | Para quê |
| --- | --- |
| **Torre de velocidade/aceleração** | Encontrar limites de velocidade e aceleração antes do ringing |
| **Padrão de Pressure/Linear Advance** (linhas ou torre) | Escolher o valor de PA/LA |
| **Teste de ponte/overhang** | Resfriamento, temperatura e velocidade de pontes |
| **Gabarito de tolerância (pinos e furos)** | Folgas de encaixe para a máquina/material |
| **Primeira camada (placa em toda a mesa)** | Nivelamento (e Z-offset, se tiver CR Touch); na V2, quadrados nos 4 cantos e no centro mostram qual roda ajustar |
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
| **Pressure/Linear Advance** (na V2 de fábrica, só se o firmware tiver LA) | Não há campo nativo; usar G-code inicial (`M900 K..` / `SET_PRESSURE_ADVANCE`) ou plugin | *Filament Settings → Custom G-code* (start); ou campo de Pressure Advance se disponível na versão | *Filament → Pressure advance* (e ferramentas de calibração) |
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

Faça com a máquina **fria e desligada da tomada** (exceto onde indicado).

1. **Parafusos**: reaperte os estruturais (perfis da base e colunas Z), motores, **parafusos sem cabeça (grub screws) das polias** X/Y e o suporte do hotend. Allen de 2, 2,5 e 3 mm resolvem quase tudo.
2. **Correias**: a V2 tem **tensionadores X e Y** (botões giratórios na ponta dos perfis). Tensione conforme [04 — tensão de correias](04-manutencao-e-setup.md#5-tensão-de-correias): firme, como uma corda grave de violão, sem forçar os motores.
3. **Excêntricos/rodas V**: são três conjuntos — **carro X** (cabeça), **carro da mesa (Y)** e **gantry X nas colunas Z** (um de cada lado). Gire a porca excêntrica (chave de 10 mm) até a roda não ter folga, mas ainda girar com o dedo sob leve resistência. Ver [04 — excêntricos](04-manutencao-e-setup.md#regulagem-das-porcas-excêntricas) e [mecânica da V2](ender3v2/instalacao/mecanica.md).
4. **Esquadro e gantry X**: use esquadro de marceneiro entre colunas Z e base; meça diagonais de uma peça impressa. Confira se o **gantry X está paralelo à mesa** (meça a altura nos dois lados): na V2 só o lado esquerdo tem fuso, e o lado direito pode cair se o excêntrico da coluna direita estiver frouxo (o upgrade de [Z duplo](ender3v2/manual-upgrade.md#14-barra-z-dupla-dual-z-e-travessa-de-rigidez) resolve de vez).
5. **Fuso/eixo Z**: fuso T8 reto, limpo e com graxa branca de lítio, acoplador do motor firme, sem prender ao girar com a mão. **Os perfis V-slot não levam óleo** (não há hastes lisas).
6. **Hotend**: bico apertado (a quente), **tubo PTFE encostado no bico** e preso no engate rápido (sem folga entre tubo e bico, causa clássica de entupimento na V2), ventoinha do dissipador e ventoinha de peça girando.
7. **Extrusora**: engrenagem limpa (sem pó de filamento nos dentes), parafuso sem cabeça da engrenagem apertado no eixo do motor, braço tensor sem trinca (o de plástico racha com o tempo) e mola com pressão adequada.
8. **Carretel**: gire livre, nada puxando o filamento.
9. **Mesa**: carro sem folga ou balanço (excêntricos do Y), **molas** firmes (as originais perdem força; a [mola amarela](ender3v2/manual-upgrade.md#2-prioridade-1--mola-amarela--tensionadores-de-correia) é o upgrade nº 1), **vidro bem preso** pelos clipes e limpo.

### 5.2 E-steps / rotation_distance

Procedimento completo na [seção 4.2 de 04](04-manutencao-e-setup.md#42-e-steps-marlin--rotation_distance-klipper). Repita até ≤ ±1 mm em 100 mm. **Faça com bico quente e filamento seco.**

Na V2 de fábrica (Marlin):

1. Veja o valor atual com `M503` (linha `M92 ... E...`) ou em *Control > Motion > Steps/mm* (nome varia por versão). De fábrica fica em torno de **93**.
2. Aqueça o bico (ex.: 200 °C para PLA), marque o filamento a **120 mm** da entrada da extrusora e envie `M83` e depois `G1 E100 F100`.
3. Calcule `novo = atual × 100 / (120 − sobra)`, aplique com `M92 E<novo>` (ou pelo mesmo menu) e grave com `M500` (*Control > Store Settings*).
4. Os passos de X/Y (80) e Z (400) normalmente **não** precisam mudar; só mexa neles depois de descartar correia frouxa e flow (ver [5.9](#59-tolerâncias-dimensionais)).

> Com **Klipper** (upgrade), o equivalente é `rotation_distance` em `[extruder]`, ver a mesma seção do 04. Com **extrusora de engrenagem dupla ou direct drive** (upgrades), o valor muda bastante: recalibre do zero.

**Logo depois: PID do hotend e da mesa.** Detalhes em [04 — 4.5](04-manutencao-e-setup.md#45-pid-de-temperatura). Na V2:

1. Ligue a ventoinha de peça na velocidade de uso (`M106 S255` ou o valor que usa) e rode o autotune do hotend: `M303 E0 S200 C8 U1` (o `U1` aplica o resultado ao terminar).
2. Mesa: `M303 E-1 S60 C8 U1`. Se o firmware responder que a mesa não usa PID (alguns firmwares de fábrica controlam a mesa por liga/desliga), pule este passo — **confira no seu firmware**.
3. Grave com `M500` e confira com `M503` (linhas `M301` e `M304`).
4. O firmware Creality de fábrica, em geral, **não tem PID no menu**; firmwares alternativos para a V2 costumam ter. Use o G-code se não achar a opção.
5. Refaça depois de trocar bico, cartucho, termistor, ventoinha ou firmware.

### 5.3 Nivelamento e Z-offset

Referência completa: [04 — Nivelamento passo a passo](04-manutencao-e-setup.md#3-nivelamento-passo-a-passo). Valide sempre com a **placa de primeira camada** em toda a mesa.

**V2 de fábrica (sem sensor) — nivelamento manual com papel:**

1. Aqueça mesa e bico à temperatura de uso (PLA: 60 °C / ~200 °C) e aguarde alguns minutos.
2. *Prepare > Auto Home* e depois *Prepare > Disable Stepper* para mover cabeça e mesa com a mão.
3. Leve o bico a cada canto (a cerca de 30 mm das bordas, para não cair sobre os clipes) e gire a **roda de nivelamento** daquele canto até o papel (ou calibre de 0,10 mm) passar com **leve arrasto**.
4. Faça 2–3 rodadas nos 4 cantos e confira o **centro**. Se o centro diferir dos cantos, a mesa de alumínio sob o vidro está empenada: o vidro ajuda, mas desvios grandes só se resolvem com nivelamento por malha (CR Touch) ou troca de mesa.
5. **Sem sensor não há Z-offset de sonda**: a altura da primeira camada é definida pelo nivelamento e pela chave de fim de curso Z. O ajuste fino é feito **durante a impressão** em *Tune > Z-Offset* (babystep), em passos de 0,01–0,02 mm. Se o seu firmware permitir gravar esse valor (*Control > Store Settings*), grave; se não, refine pelas rodas — **confira no seu firmware**.
6. Se as rodas "fogem" entre impressões, a causa é quase sempre **mola fraca**: troque pelas amarelas.

**Com CR Touch (upgrade) — Z-offset:**

Siga [04 — 3.4 Z-offset](04-manutencao-e-setup.md#34-z-offset) e o [guia do CR Touch na V2](ender3v2/instalacao/cr-touch-placa-4-2-2.md). Resumo: faça o nivelamento mecânico pelas rodas primeiro, depois a malha (`G29`), depois o Z-offset, que é **negativo** (tipicamente entre `-1.00` e `-4.00`). **Mais negativo = bico mais perto da mesa**; menos negativo = mais longe. Grave com `M851 Z<valor>` + `M500` ou *Control > Store Settings*, e refine com babystep na primeira camada.

### 5.4 Temperatura

1. Escolha a **faixa** da marca/material (ver [03](03-materiais-filamentos.md)). Na V2 de fábrica, limite o topo da faixa a **~240 °C** no bico e ~100 °C na mesa.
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

1. Comece com **valores padrão da máquina** (ver [04 — 4.6](04-manutencao-e-setup.md#46-retração)). Na V2 (Bowden), um ponto de partida comum é **5 mm a 40–45 mm/s**; a faixa útil costuma ficar em **3–7 mm** e 30–60 mm/s.
2. Imprima a **torre de retração**, variando **uma** variável por vez (distância, depois velocidade). No Bowden, varie a distância de 1 em 1 mm.
3. Escolha o menor valor sem stringing. Se aparecer **entupimento/falha na retomada**, reduza. No hotend de fábrica da V2, retração longa demais puxa filamento mole para dentro do PTFE e favorece **heat creep** e entupimento.
4. Aumente também a **velocidade de deslocamento (travel)** e use **combing/evitar paredes** para reduzir fios.
5. Se não resolver: **seque o filamento**, **reduza a temperatura**.
6. Confira o **tubo PTFE**: folga nos engates rápidos (o tubo "anda" a cada retração) ou tubo gasto por dentro aumentam a folga do Bowden e pioram a retração. Prenda os engates com clipes e troque o tubo se estiver marcado.
7. Valores de 0,5–2 mm só se aplicam a **direct drive** (upgrade); se fizer a troca, refaça este teste do zero.

### 5.7 Pressure Advance / Linear Advance

> **Na V2 de fábrica esta etapa é opcional.** O Marlin da Creality normalmente vem **sem Linear Advance** habilitado: envie `M900` e, se a resposta for "Unknown command" ou nada mudar, o recurso não existe no seu firmware (**confira no seu firmware**). Para usá-lo, é preciso um Marlin compilado com `LIN_ADVANCE` ([firmware e software](ender3v2/instalacao/firmware-software.md)) ou o **Klipper** (upgrade), onde o Pressure Advance é padrão. No Bowden, o valor fica bem mais alto que em direct drive.

1. **Flow já calibrado**.
2. Imprima o **padrão de PA/LA** (linhas ou torre; Orca: *Calibration → Pressure advance*; Klipper: `TUNING_TOWER`; Marlin: gerador de padrão K).
3. Escolha o valor com **cantos mais nítidos** sem **falhas** ao início das linhas.
4. Registre no **perfil do filamento** (PA muda com material e temperatura).
5. **Valide** com cubo: cantos retos, sem bolhas no início/fim das linhas.

### 5.8 Velocidades, aceleração e input shaping

1. **Primeiro** acerte qualidade em velocidade moderada. Na V2 de fábrica, um ponto de partida seguro é paredes externas **25–40 mm/s**, internas e preenchimento **50–60 mm/s** e aceleração na casa de **500 mm/s²** (veja os limites gravados com `M503`, linhas `M201`/`M204`, ou em *Control > Motion*).
2. **Fluxo volumétrico**: é o **limite real** do hotend (mm³/s). Hotends comuns de entrada, como o da V2, derretem de forma confiável ~8–12 mm³/s com PLA e bico 0,4 (exemplo: linha 0,45 × 0,2 mm a 100 mm/s = 9 mm³/s, já no limite); hotends de alta vazão mais. Se começar a haver sub-extrusão ao acelerar, você bateu esse limite: **reduza a velocidade** ou **suba a temperatura** (dentro da faixa e abaixo de ~240 °C).
3. **Torre de aceleração/velocidade** (Orca: *Calibration → Max flow rate / Acceleration*; Klipper: `TUNING_TOWER`).
4. Suba **gradualmente**: aumente 20–30 % e compare ringing e falhas. Na V2, a **mesa de vidro pesada** no eixo Y é o que mais limita a aceleração: o ringing costuma aparecer primeiro em Y.
5. Reduza **paredes externas** em relação às internas (melhor qualidade).
6. **Input shaping** reduz ringing e permite acelerações mais altas; exige **medição** (acelerômetro) ou teste de ringing manual. O Marlin de fábrica da V2 **não tem**; é recurso do **Klipper** (upgrade) e de versões recentes do Marlin compiladas para isso. Veja [manual de upgrade](ender3v2/manual-upgrade.md#10-klipper--input-shaping-velocidade).
7. **Camada de ventilador**: resfriamento mais alto permite velocidades maiores em PLA. O duto de fábrica da V2 sopra de um lado só; se overhangs saem piores de um lado, considere um [duto melhor](ender3v2/manual-upgrade.md#20-cooler-e-duto-de-ar-ventoinhas-silenciosas).

### 5.9 Tolerâncias dimensionais

1. **Cubo de calibração** e medições: ajuste **steps/mm** de um eixo se sistemático ([04 — 4.9](04-manutencao-e-setup.md#49-passos-por-mm-dos-eixos-xyz)). Na V2 os padrões são **X/Y 80** e **Z 400**: erro pequeno em X ou Y quase sempre é **correia frouxa** ou flow, não passos errados — confira antes de mudar `M92`.
2. **Esquadro**: [04 — 4.10](04-manutencao-e-setup.md#410-esquadro-squareness--xy-skew). Na V2, ajuste mecânico primeiro (colunas Z no esquadro com a base, gantry X paralelo à mesa, parafusos do carro da mesa); `M852` (skew) só se o seu firmware tiver — **confira no seu firmware**.
3. **Pé de elefante**: compensação do slicer, abaixar mesa 5 °C e afastar um pouco o bico (na V2 sem sensor: *Tune > Z-Offset* +0,02 mm ou um toque nas rodas; com CR Touch: Z-offset 0,02 mm **menos negativo**).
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
│   │    SIM → DESLIGUE. Revisar termistor, cartucho e conectores (04, seção 10);
│   │          na V2, cabo do hotend partido no ponto de dobra é causa comum
│   ├─ Máquina reinicia / tela trava?
│   │    SIM → Fonte (chave 110/220 V na posição certa), cabos soltos,
│   │          terminais da placa, firmware (04, 14.6)
│   ├─ Arquivo não lê / para em ponto fixo?
│   │    SIM → Cartão microSD (FAT32, ≤ 32 GB), G-code corrompido,
│   │          G-code gerado para outra máquina/volume (> 220 × 220 × 250 mm)
│   └─ Filamento acabou / nó no carretel? → Trocar/reorganizar
│        (a V2 não tem sensor de filamento de fábrica: confira antes de peças longas)
│
├─ NADA SAI DO BICO / SAI POUCO
│   ├─ Extrusora estala / pula passos?
│   │    SIM → Entupimento (cold pull), temp baixa, retração alta,
│   │          tubo PTFE afastado do bico (vão entre tubo e bico),
│   │          braço tensor da extrusora trincado, mola fraca/forte demais
│   ├─ Engrenagem da extrusora "comendo" o filamento (pó nos dentes)?
│   │    SIM → Limpar engrenagem, apertar grub screw, ajustar tensão, conferir e-steps
│   ├─ Só a 1ª camada falha (bico raspando / material não sai)?
│   │    SIM → Bico perto demais → afastar 0,02–0,05 mm
│   │          (sem sensor: rodas/babystep; com CR Touch: Z-offset menos negativo)
│   └─ Falha no meio de uma peça → Heat creep (ventoinha do dissipador parada,
│        retração longa), PTFE degradado na ponta (bico acima de ~240 °C), filamento úmido
│
├─ PRIMEIRA CAMADA RUIM
│   ├─ Não gruda / linhas soltas → Bico longe demais, vidro sujo (gordura de dedo:
│   │    lavar/IPA), mesa fria, velocidade alta
│   ├─ Esmagada / rebarba → Bico perto demais, flow alto
│   ├─ Boa em um lado e ruim em outro → Mesa desnivelada (refazer papel nos 4 cantos),
│   │    vidro mal assentado nos clipes, gantry X caído de um lado
│   └─ Nivelamento "foge" entre impressões → Molas originais fracas → mola amarela
│
├─ PEÇA SOLTA DA MESA / WARPING
│   ├─ Cantos levantando → Material com contração (ABS/ASA/Nylon)? → Enclosure, brim
│   │    (a mesa da V2 chega só a ~100 °C)
│   ├─ Mesa limpa e quente?   NÃO → Limpar o vidro, +5 °C
│   ├─ Peça solta ao esfriar? → Normal no vidro Carborundum (é assim que ela libera)
│   └─ Corrente de ar?        SIM → Fechar ambiente
│
├─ FIOS / BOLINHAS (stringing, blobs)
│   ├─ Filamento seco?        NÃO → Secar primeiro
│   ├─ Temperatura alta?      → Reduzir 5–10 °C (torre de temperatura)
│   ├─ Retração adequada?     → Torre de retração (Bowden: ~3–7 mm); aumentar travel speed;
│   │                           engates do PTFE com folga?
│   └─ Blobs na costura?      → Posição da seam, flow, Pressure/Linear Advance
│                               (LA só se o firmware tiver)
│
├─ SUPERFÍCIE RUIM
│   ├─ Buracos no topo (pillowing) → Mais camadas de topo, mais ventilação, mais infill
│   ├─ Overhang pior de um lado     → Duto de fábrica sopra de um lado só → duto melhor
│   ├─ Lacunas / gaps finos         → Flow baixo, sobreposição infill/parede, largura de linha
│   ├─ Rugosa / "pele de laranja"   → Reduzir temp e flow
│   ├─ Bolhas/estalos + fumaça      → Filamento úmido
│   └─ Linhas "ondas" no Z periódicas → Z-wobble: fuso T8 torto/seco, acoplador,
│        porca do fuso, excêntricos das colunas Z, gantry X desnivelado
│
├─ ECOS / ONDAS NAS BORDAS (ghosting / ringing)
│   → Reduzir aceleração/jerk/velocidade (em Y primeiro: mesa de vidro pesada)
│   → Tensionar correias nos tensionadores X/Y, excêntricos, parafusos
│   → Base firme; carretel não pendurado na máquina
│   → Input shaping (só com Klipper, upgrade)
│
├─ DESLOCAMENTO DE CAMADAS (layer shift)
│   ├─ Correia/polia solta?   → Apertar grub screws das polias, tensionar correia
│   ├─ Rodas V presas ou frouxas? → Regular excêntricos (carro X ou mesa Y)
│   ├─ Colisão com peça levantada/warping? → Resolver aderência, Z-hop
│   └─ Motor quente / velocidade alta? → Reduzir accel/velocidade, ventilação da placa
│        (a corrente dos drivers da placa 4.2.x é fixa no firmware: confira no seu firmware)
│
├─ DIMENSÕES ERRADAS
│   ├─ Todas maiores/menores   → Flow, temperatura, contração
│   ├─ Só um eixo errado       → Correia frouxa primeiro; depois steps/mm (X/Y 80, Z 400)
│   ├─ Paralelogramo           → Esquadro
│   ├─ Base maior que o resto  → Elephant foot
│   └─ Furos pequenos          → Compensação de furo
│
└─ CAMADAS SEPARANDO (delaminação)
    → Temp baixa? Subir 5–15 °C (sem passar de ~240 °C no hotend de fábrica)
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

Se após 2–3 mudanças isoladas o problema não evoluiu: **registre fotos**, **perfil e versão do firmware**, e procure comunidades (fóruns do fabricante, Reddit r/ender3 e r/3Dprinting, grupos de maker em português), descrevendo o **modelo da máquina** (Ender 3 V2, revisão da placa 4.2.2 ou 4.2.7 e quais upgrades já fez), material, temperatura, velocidade e o **teste** que reproduz o problema. Defeitos ligados a um upgrade específico estão em [troubleshooting por upgrade](ender3v2/manual-upgrade.md#35-troubleshooting-por-upgrade).

---

## 7. Registro e perfis

* **Crie uma planilha/anotação** com: data, máquina, firmware, e-steps, PID, Z-offset (se tiver CR Touch), e por filamento: marca, cor, temperatura, flow, retração, PA/LA, velocidade máxima, resfriamento.
* **Salve os perfis** no slicer (um por material/marca) e **faça backup** da configuração (no Marlin da V2: copie a saída de `M503`; `printer.cfg` em Klipper, se fez o upgrade). Gravar um firmware novo pode **zerar a EEPROM** (*Control > Restore Defaults*): com a anotação, você reaplica e-steps, PID e offsets em minutos.
* **Guarde as peças de teste** com etiqueta (data/ajuste) para comparações futuras.
* **Recalibre** após: troca de bico, hotend, extrusora, tubo PTFE, molas, correias, firmware ou mudança significativa no ambiente. Depois de qualquer upgrade da V2, siga também a [calibração pós-upgrade](ender3v2/manual-upgrade.md#7-calibração-pós-upgrade-obrigatória).
