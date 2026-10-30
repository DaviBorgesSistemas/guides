# PrusaSlicer — Print Settings, página por página

Parte 2 do guia de PrusaSlicer. Voltar ao [índice do PrusaSlicer](README.md).

A aba **Print Settings** controla *como o objeto é fatiado*: camadas, paredes, preenchimento, suportes, velocidades. As páginas, na ordem da aba: **Layers and perimeters · Infill · Skirt and brim · Support material · Speed · Multiple Extruders · Advanced · Output options · Notes · Dependencies**.

> Muitas opções só aparecem em **Expert** (ver [PrusaSlicer — seção 3](README.md#3-modos-simple-advanced-e-expert)). Nomes e posições variam um pouco entre 2.6 e 2.9; os que são recentes estão indicados.

---

## 1. Layers and perimeters

### Layer height

| Opção | Explicação |
|---|---|
| **Layer height** | Altura de cada camada. Regra: entre **25% e 75% do diâmetro do bico** (bico 0,4: 0,10 a 0,30 mm; 0,20 é o padrão equilibrado). Menor = mais detalhe e mais tempo (ver [Fatiamento — Conceitos](../../05-fatiamento.md#bridging-pontes)). |
| **First layer height** | Altura da 1ª camada. Costuma ser igual ou um pouco maior (0,2–0,3 mm no bico 0,4) — camada mais grossa tolera mesa imperfeita e aumenta a aderência. |

> Em máquinas Ender, 1ª camada de 0,2–0,28 mm perdoa mesa não perfeitamente nivelada.
> **Dica**: se for usar 0,28 mm ou mais, confirme o **Layer height limits (Max)** no *Printer Settings > Extruder 1* (ver Filament, Printer e Ender 3 V2).

### Vertical shells

| Opção | Explicação |
|---|---|
| **Perimeters** | Número de paredes (contornos). 2 = padrão; 3–4 para peças mecânicas; 1 para peças decorativas/rápidas. Mais perímetros aumentam muito a resistência (mais que infill). |
| **Spiral vase** | Modo "vaso": uma única parede em espiral contínua, sem costura nem camadas sólidas de topo. Sem infill, 0 camadas superiores, só base. Útil para vasos e peças ocas finas. |

### Horizontal shells

| Opção | Explicação |
|---|---|
| **Solid layers — Top / Bottom** | Número de camadas sólidas no topo e na base. |
| **Minimum shell thickness — Top / Bottom** | Espessura mínima em mm; o slicer aumenta o número de camadas sólidas se a altura de camada for baixa. **Vale sempre o maior** entre camadas e espessura mínima. Ex.: com camada 0,10, `Solid layers Top = 5` dá só 0,5 mm; com `Minimum shell thickness Top = 0,7` sai mais. |

> Recomendação de partida: **Top ≥ 0,7 mm**, **Bottom ≥ 0,5 mm** (ou 4–5 camadas com 0,2 mm).

### Quality (slower slicing)

| Opção | Explicação |
|---|---|
| **Extra perimeters if needed** | Adiciona perímetros em paredes inclinadas para que o perímetro superior seja sustentado pelo de baixo. Melhora superfícies com inclinação suave, mas aumenta tempo. |
| **Extra perimeters on overhangs (Experimental)** | Cria perímetros "de ponte" em pontas de overhang; útil para overhangs sem suporte; pode deixar o tempo bem maior. |
| **Avoid crossing perimeters** | O bico evita cruzar paredes no deslocamento (reduz *stringing* e marcas internas). Torna o fatiamento mais lento e os deslocamentos mais longos. **Avoid crossing perimeters — Max detour length**: limita o desvio permitido; 0 = sem limite. Equivalente ao **Combing** do Cura. |
| **Detect thin walls** | Detecta paredes mais finas que dois perímetros e as imprime com um único cordão (modo *Classic* do gerador de perímetros). |
| **Thick bridges** | Em pontes (bridges), usa um cordão **mais grosso** (do diâmetro do bico) — mais resistente e com melhor adesão entre os pilares, mas pode ficar mais "caído" em vãos longos. Muitos perfis atuais desabilitam para melhorar a aparência da superfície. |
| **Detect bridging perimeters** | Detecta paredes em vão e usa parâmetros/ventoinha de ponte para elas. |

### Advanced (Expert)

| Opção | Explicação |
|---|---|
| **Seam position** | Onde cada camada começa/termina o perímetro externo: **Random**, **Nearest**, **Aligned**, **Rear** (traseira). Aligned reúne as costuras numa linha vertical (fácil de lixar/esconder). Combine com a pintura de costura (**seam painting**, tecla `P`) para controle total — ver Ferramentas e recursos. |
| **Staggered inner seams** | Em versões recentes, desencontra as costuras dos perímetros internos para melhorar o aspecto. |
| **External perimeters first** | Imprime o contorno externo antes dos internos. Melhora a precisão dimensional no contorno externo, mas pode piorar overhangs e dar marcas. Padrão: desligado. |
| **Perimeter generator** | **Classic** (algoritmo antigo do Slic3r) ou **Arachne** (algoritmo de largura variável, padrão desde a 2.5). Arachne ajusta a largura dos cordões em paredes finas e produz peças mais fortes e com menos lacunas; também permite *fuzzy skin* melhor. Opções de Arachne (Expert): **Perimeter transitioning threshold angle**, **Perimeter transitioning filter margin**, **Perimeter transition length**, **Perimeter distribution count**, **Minimum perimeter width**, **Minimum feature size**. Não mexa nelas sem necessidade. |

> **Cuidado — "Fill gaps"**: com Arachne, o antigo *gap fill* quase não é necessário; a opção **Gap fill speed** na página Speed ainda existe para o modo Classic.

### Ironing

| Opção | Explicação |
|---|---|
| **Enable ironing** | "Passar a ferro": após a última camada superior, o bico passa novamente com pouquíssimo fluxo para alisar as superfícies planas de topo. Aumenta o tempo, mas melhora o acabamento. |
| **Ironing type** | Onde passar: **Top surfaces**, **Topmost surface only**, **All solid surfaces**. |
| **Flow rate** | Fluxo da passada (% do fluxo normal, típico 10–15%). |
| **Spacing between ironing passes** | Distância entre as linhas da passada (típico 0,1 mm). |

### Fuzzy skin

| Opção | Explicação |
|---|---|
| **Fuzzy Skin** | **None / Outside walls / All walls**: faz o perímetro "tremer", criando textura rugosa (esconde linhas de camada, melhora pegada). |
| **Fuzzy skin thickness** | Amplitude da variação (típico 0,2–0,3 mm). |
| **Fuzzy skin point distance** | Distância entre pontos de variação (típico 0,2–0,8 mm; menor = mais fino). |

> Pode ser **pintada em regiões específicas** em versões recentes (2.8/2.9), por uma ferramenta de paint-on (ver Ferramentas e recursos). Se não existir na sua versão, use o preset em um *modifier*.

---

## 2. Infill

### Infill

| Opção | Explicação |
|---|---|
| **Fill density** | Percentual de preenchimento. 0% = oca. Valores típicos: decorativo 0–10%; uso geral 15–20%; funcional 30–50%; muito resistente 60%+ (compensa menos que aumentar perímetros). |
| **Fill pattern** | Padrão do interior (lista abaixo). |
| **Length of the infill anchor** / **Maximum length of the infill anchor** | Prolonga o infill por trás do perímetro para fixá-lo e reduzir retrações. |
| **Top fill pattern** / **Bottom fill pattern** | Padrão das camadas sólidas superiores/inferiores: **Monotonic**, **Monotonic lines** (2.6+), **Rectilinear**, **Aligned Rectilinear**, **Concentric**, **Hilbert Curve**, **Archimedean Chords**, **Octagram Spiral**. Monotonic dá acabamento superior mais uniforme. |

### Padrões de infill (Fill pattern)

| Padrão | Característica | Quando usar |
|---|---|---|
| **Rectilinear** | Linhas paralelas alternando 90° a cada camada. | Rápido e simples; padrão para uso geral. |
| **Aligned Rectilinear** | Linhas alinhadas, sem alternar. | Peças pressionadas na direção das linhas; tempo menor. |
| **Grid** | Dupla direção na mesma camada. | Geral; boa rigidez; cruzamentos podem engrossar. |
| **Triangles** | Rede triangular. | Boa resistência em várias direções. |
| **Stars** | Estrelas. | Decorativo/forte em várias direções. |
| **Cubic** | Cubos inclinados 3D, gira o padrão em 3 eixos. | Resistência quase isotrópica; mais rápido que gyroid. |
| **Line** | Linhas paralelas (sem rotação entre camadas). | Peças flexíveis (TPU), uso especial. |
| **Concentric** | Anéis concêntricos. | TPU/peças flexíveis; evitar em peças estruturais. |
| **Honeycomb** | Favo de mel 2D. | Resistente, mais lento. |
| **3D Honeycomb** | Favo 3D. | Isotrópico; lento. |
| **Gyroid** | Superfície ondulada contínua 3D. | **Muito popular**: isotrópico, resistente, sem cruzamentos pesados, bom para flexíveis. Mais lento de fatiar e imprimir que rectilinear. Ótimo para TPU. |
| **Hilbert Curve** / **Archimedean Chords** / **Octagram Spiral** | Padrões curvos/espirais. | Mais decorativos; raramente necessários. |
| **Adaptive Cubic** | Cubic com células maiores no interior e menores perto das paredes. | **Economiza material e tempo** em peças grandes, mantendo suporte nas paredes. |
| **Support Cubic** | Infill esparso, otimizado para suportar **overhangs** (cria células só onde ajuda a sustentar). Geometria "esparsa". | Peças grandes com topos horizontais amplos, mas pouca carga. Muito econômico. |
| **Lightning** (2.6+) | Infill em forma de "raios" que só sustenta o topo da peça; economia extrema de material/tempo, quase sem resistência. | Peças **decorativas** e protótipos. Precisa de bom *top solid layers*. **Cuidado**: peça frágil; não use para peças funcionais. |

> **Dica — como escolher**: decorativa → *Lightning* ou 0–10% *Cubic/Gyroid*; geral → *Gyroid* ou *Cubic* 15–20%; grande e leve → *Adaptive Cubic* ou *Support Cubic*; mecânica → *Gyroid/Cubic/Grid* 30–40% + 3–4 perímetros; TPU → *Gyroid* ou *Line*.

> **Nota**: a disponibilidade de alguns padrões varia (por exemplo, *Lightning* só em 2.6+; *Support Cubic* e *Adaptive Cubic* desde a 2.2/2.3). Para ver quais existem na sua versão, abra o combo.

### Reducing printing time

| Opção | Explicação |
|---|---|
| **Combine infill every n layers** | Imprime o infill a cada n camadas com cordão mais grosso (n × altura). Reduz tempo; infill mais "áspero". Típico com camadas finas (0,10–0,15): combine a cada 2. Cuidado com o limite de fluxo do hotend. |
| **Only infill where needed** | Infill apenas onde sustenta superfícies superiores/inferiores. Pode tornar a peça muito mais fraca no interior. |

### Advanced

| Opção | Explicação |
|---|---|
| **Solid infill every n layers** | Insere uma camada sólida a cada n. Fortalece interna; aumenta material. |
| **Fill angle** | Ângulo do infill (o padrão costuma ser 45°). Direcione linhas conforme a carga. |
| **Solid infill threshold area** | Áreas menores que o limite são preenchidas com sólido (evita ilhas pequenas esparsas). |
| **Bridging angle** | Ângulo das linhas de ponte. 0 = automático (recomendado). |
| **Only retract when crossing perimeters** | Retrai só ao cruzar perímetros (menos retrações). Útil em Bowden quando se quer reduzir retrações no infill. |
| **Infill before perimeters** | Faz o infill antes das paredes. Pode melhorar a aparência/acabamento de paredes finas, mas pode "estufar" na superfície. |

---

## 3. Skirt and brim

### Skirt

Veja a definição em [Fatiamento — Conceitos](../../05-fatiamento.md) (linha ao redor da peça para estabilizar o fluxo).

| Opção | Explicação |
|---|---|
| **Loops (minimum)** | Número de voltas do skirt (típico 1–3; 0 desliga). Aumente para "limpar" o bico com mais filamento. |
| **Distance from brim/object** | Distância da peça (típico 3–6 mm). |
| **Skirt height** | Número de camadas do skirt (1 é comum). |
| **Draft shield** | **Disabled / Limited / Enabled**: parede alta ao redor da peça para barrar correntes de ar (útil com ABS/ASA, principalmente na V2, que não tem enclausuramento). *Limited* só onde não prejudica. |
| **Minimal filament extrusion length** | Garante comprimento mínimo de filamento no skirt; o slicer acrescenta voltas se necessário. Útil para bicos com *ooze* acumulado. |

### Brim

| Opção | Explicação |
|---|---|
| **Brim type** | **No brim**, **Outer brim only**, **Inner brim only**, **Outer and inner brim**. Brim = aba colada à peça que aumenta área de contato e reduz *warping*. |
| **Brim width** | Largura da aba (típico 3–8 mm; para ABS pode precisar mais). |
| **Brim separation gap** | Folga entre o brim e a peça para facilitar a remoção (típico 0,1 mm; 0 = colado). |

> **Cuidado — Brim x Skirt**: o skirt não toca a peça; o brim, sim. Skirt serve para *priming*; brim para *aderência*. **Raft** (ver Support material) é uma base elevada.

---

## 4. Support material

### Support material

| Opção | Explicação |
|---|---|
| **Generate support material** | Liga a geração de suportes. |
| **Auto generated supports** | Geração automática por ângulo de overhang; desmarque para usar **só enforcers** pintados/modificadores. |
| **Overhang threshold** | Ângulo de overhang acima do qual cria suporte. O valor expressa o ângulo a partir da horizontal: *0 = automático*; valores maiores geram **mais** suporte (típico ~45–50). Ver observação abaixo. |
| **Enforce support for the first n layers** | Força suporte nas primeiras n camadas — útil para peças com pouco contato com a mesa. |
| **Detect bridging perimeters** | Faz o slicer tratar overhangs horizontais como pontes (e dispensar suporte onde ponte funciona). |

> **Cuidado — Overhang threshold**: o comportamento muda com o modo (*Snug/Grid* vs *Organic*) e a versão: em suportes clássicos o valor "0" = automático e valores crescentes aumentam a quantidade de suporte. Teste com um modelo de overhang (ex.: o do capítulo 05) antes de confiar.

| Opção | Explicação |
|---|---|
| **Support on build plate only** | Suporte só a partir da mesa (não gera apoios sobre a própria peça). |
| **Support critical regions only** (2.6+) | Suporte apenas em regiões críticas (vãos curtos de ponte saem sem suporte). |
| **Remove small overhangs** | Descarta overhangs minúsculos (ruído da malha). |
| **Don't support bridges** | Não cria suporte sob pontes — mais rápido, depende de bridging (ver [Fatiamento — Conceitos](../../05-fatiamento.md#bridging-pontes)). |

### Raft

| Opção | Explicação |
|---|---|
| **Raft layers** | Número de camadas de raft (base sacrificial elevada). 0 desliga. Útil em mesa irregular ou para ABS grande/materiais difíceis. Os parâmetros de contato (**Top contact Z distance**) valem para o raft. |

### Options for support material and raft

| Opção | Explicação |
|---|---|
| **Style** | **Grid**, **Snug** (contorno justo, menos material) e **Organic** (2.6+, ver abaixo). |
| **Top contact Z distance** | Folga vertical entre suporte e peça (**o que mais afeta remoção**). Típico: ≈ camada (0,2 mm = fácil de remover; 0 = *soluble* ou suporte com interface). Em PLA, 0,2 em camada 0,2. |
| **Bottom contact Z distance** | Folga entre peça e suporte *abaixo* (suportes que apoiam sobre a peça). |
| **Pattern** | **Rectilinear**, **Rectilinear grid**, **Honeycomb**. |
| **Pattern spacing** | Espaço entre linhas do suporte (típico 2–2,5 mm; maior = menos material, menos apoio). |
| **Pattern angle** | Ângulo do padrão. |
| **Interface layers** | Camadas "interface" densas entre suporte e peça (típico 2–3; 0 = sem interface). Melhoram a superfície do overhang. |
| **Interface pattern** | **Auto/Rectilinear/Concentric**: padrão da interface. |
| **Interface pattern spacing** | Espaçamento da interface (0 = interface sólida). |
| **Interface loops** | Faz a camada de interface ter um contorno fechado. |
| **XY separation between an object and its support** | Folga lateral entre peça e suporte. |
| **Synchronize with object layers** | Faz a camada do suporte seguir a da peça (precisão de contato); há *Support layer height* quando desmarcado. |
| **With sheath around the support** | Dá contorno ao suporte (mais estável). |

### Organic supports (suporte orgânico, tipo "árvore")

Disponíveis a partir da **2.6**. Ativados em **Style = Organic**. Geram galhos finos que descem da peça até a mesa (ou outra parte da peça), usando muito menos material e deixando menos marca que suportes em coluna. Parâmetros em *Expert* (nomes podem variar):

| Opção | Explicação |
|---|---|
| **Max branch angle** | Ângulo máximo de inclinação dos galhos. |
| **Preferred branch angle** | Ângulo preferido dos galhos (o slicer evita fugir muito dele). |
| **Branch distance** | Distância entre galhos / pontos de contato. |
| **Tip diameter** | Diâmetro da ponta do galho que encosta na peça (menor = remoção mais fácil, menos apoio). |
| **Branch diameter** | Diâmetro base dos galhos. |
| **Branch diameter angle** | Quão rápido o galho engrossa. |
| **Branch diameter with double walls** | A partir deste diâmetro, ganha parede dupla (mais firme). |

> **Dica**: **Organic** funciona muito bem em figuras, modelos orgânicos e peças com overhangs pontuais. Para overhangs largos e planos (tampas, prateleiras), o **Grid/Snug** com interface costuma sustentar melhor. Se o suporte orgânico for difícil de fatiar (lento), use o **paint-on supports** só onde precisa (ver Ferramentas e recursos).

### Dicas de suporte

* **Support blocker** e **Support enforcer** (modificadores) permitem bloquear/forçar suporte em volumes específicos.
* Orientar a peça para **reduzir overhangs** costuma ser melhor que qualquer suporte.
* Em overhangs de 45–60° o PLA geralmente funciona sem suporte; ver [Fatiamento — Conceitos](../../05-fatiamento.md) para limites de bridging.

---

## 5. Speed

Todas as velocidades em mm/s. Os valores abaixo são **pontos de partida para Ender 3 V2 (Bowden, PLA, bico 0,4, camada 0,2)**; suba só depois de testar.

### Speed for print moves

| Opção | Típico | Explicação |
|---|---|---|
| **Perimeters** | 40–50 | Perímetros internos. |
| **Small perimeters** | 25–40 | Perímetros pequenos (círculos < ~6,5 mm). Pode ser % do Perimeters. |
| **External perimeters** | 25–40 | Perímetro externo — **mais lento = melhor acabamento**. |
| **Infill** | 50–60 | Preenchimento. |
| **Solid infill** | 40–50 | Camadas sólidas internas. |
| **Top solid infill** | 25–35 | Topo — lento melhora superfície. |
| **Support material** | 40–50 | Suportes. |
| **Support material interface** | 25–40 | Interface de suporte (valor em %). |
| **Bridges** | 20–30 | Pontes — devagar e com ventoinha. |
| **Gap fill** | 25–40 | Modo Classic. |
| **Ironing** | 15–20 | Se usar ironing. |

### Speed for non-print moves

| Opção | Típico | Explicação |
|---|---|---|
| **Travel** | 120–150 | Deslocamento sem extrusão. Ender 3 V2 com Marlin padrão aceita 150; acima depende de aceleração/jerk. |

### Modifiers

| Opção | Explicação |
|---|---|
| **First layer speed** | Velocidade da 1ª camada (típico 15–25 mm/s). Mais devagar = melhor aderência. |
| **First layer speed over raft** | Idem sobre raft. |

### Acceleration control (advanced)

Valores em mm/s². **Limitados pelo firmware** (Marlin: `M204`; Klipper: `max_accel`) e pelos *Machine limits* do Printer Settings.

| Opção | Explicação |
|---|---|
| **Perimeters** / **External perimeters** | Aceleração nas paredes — mais baixa = menos "ringing". |
| **Top solid infill** / **Solid infill** / **Infill** | Idem. |
| **Bridge** | Aceleração de pontes. |
| **First layer** / **First layer over raft** | Aceleração da 1ª camada. |
| **Default** | Aceleração padrão do resto. |

> **Dica**: Ender 3 V2 de fábrica: 500 mm/s² é o padrão em muitos Marlin (confira o seu com `M503`); 1000–1500 só em Klipper com input shaping (upgrade opcional). *Ringing* aparece quando acelera demais. Com a V2 stock, velocidades confiáveis ficam em 40–60 mm/s (picos até ~80 mm/s em infill).

### Autospeed (advanced)

| Opção | Explicação |
|---|---|
| **Max print speed** | Limita a velocidade quando "autospeed" age (calculada pelo fluxo volumétrico). |
| **Max volumetric speed** | Limite de fluxo (mm³/s) global. 0 = desligado. Típico bico 0,4 hotend padrão com PLA: ~**8–12 mm³/s**; PETG ~7–10; ABS ~8–12; TPU ~2–4; depende do hotend. Pode ser sobrescrito por filamento. |
| **Max volumetric slope positive / negative** | Controlam o quanto o fluxo pode subir/descer entre segmentos (suaviza); 0 = desligado. |

> **Dica — como calcular fluxo**: `fluxo (mm³/s) = largura × altura da camada × velocidade`. Ex.: 0,45 × 0,2 × 60 = 5,4 mm³/s.

---

## 6. Multiple Extruders

Relevante para impressoras com **mais de um extrusor/hotend** ou **multi-material com um extrusor** (MMU). **Não se aplica à Ender 3 V2** (1 extrusor, 1 bico): deixe tudo no padrão, com **Ooze prevention** e **Wipe tower** desligados. Fica aqui como referência.

| Seção | Opção | Explicação |
|---|---|---|
| **Extruders** | **Perimeter extruder** / **Infill extruder** / **Solid infill extruder** / **Support material/raft/skirt extruder** / **Support material/raft interface extruder** / **Wipe tower extruder** | Qual extrusor imprime cada tipo de estrutura. |
| **Ooze prevention** | **Enable** | Baixa a temperatura dos extrusores inativos para reduzir vazamento. |
| | **Temperature variation** | Quanto reduz a temperatura do extrusor inativo. |
| **Wipe tower** | **Enable** | Torre onde o bico purga ao trocar de cor/material. |
| | **Position X / Y** | Posição da torre na mesa. |
| | **Width** | Largura. |
| | **Wipe tower rotation angle** | Rotação. |
| | **Wipe tower brim width** | Brim da torre (ajuda a prender). |
| | **Maximal bridging distance** | Distância de ponte na torre. |
| | **Wipe tower purge lines spacing** | Espaço entre linhas de purga. |
| | **No sparse layers (EXPERIMENTAL)** | Imprime torre em toda camada; mais filamento, menos falha. |
| | **Prime all printing extruders** | Faz purga de todos os extrusores no início. |
| **Advanced** | **Interface shells** | Cria paredes sólidas entre volumes de materiais diferentes. |
| | **Maximum width of a segmented region** | Limite para a pintura multicolor (2.6+). |
| | **Interlocking depth of a segmented region** | Entrelaça cores adjacentes (2.6+) para melhor união. |

> **Cuidado**: a torre de limpeza (wipe tower) consome muito filamento e tempo; em MMU/multi-cor, reduzir trocas (pintar menos áreas) economiza bastante.

---

## 7. Advanced

### Extrusion width

Largura do cordão. Valores em mm ou % (da altura de camada ou do bico). **0** = automático (calculado).

| Opção | Explicação |
|---|---|
| **Default extrusion width** | Largura padrão (0 = automático, em geral ~1,12 × bico). |
| **First layer** | Largura da 1ª camada (típico 120–150% do bico, ~0,5–0,6 → boa aderência). |
| **Perimeters** / **External perimeters** | Largura das paredes. A externa pode ser menor (mais nitidez) ou igual ao bico. |
| **Infill** / **Solid infill** / **Top solid infill** | Largura de infill (maior = mais rápido). |
| **Support material** | Largura do suporte. |

> **Dica**: largura entre **100% e 120% do bico** é saudável; abaixo de 100% deixa lacunas, acima de ~150% perde nitidez.

### Overlap

| Opção | Explicação |
|---|---|
| **Infill/perimeters overlap** | Quanto o infill entra nos perímetros para fixar (típico 25–35%). Muito = marcas na parede (*bulging*); pouco = infill soltando da parede. |

### Flow

| Opção | Explicação |
|---|---|
| **Bridge flow ratio** | Ajusta o fluxo das pontes (0,8–1,0 típico para "pontes mais finas e esticadas"). Reduz queda do cordão. Combine com ventoinha 100% e velocidade lenta. |

### Slicing

| Opção | Explicação |
|---|---|
| **Slice gap closing radius** | Fecha fendas finas na malha (2D) — compensa pequenas falhas do STL. |
| **Slicing Mode** | **Regular**, **Even-odd**, **Close holes**: como interpretar malhas com problemas (use Even-odd/Close holes para malhas defeituosas). |
| **Slice resolution** (**Resolution**) | Tolerância de simplificação do contorno (típico 0,0–0,01 mm; maior = mais simplificação). |
| **G-code resolution** | Tolerância do G-code final (típico 0,0125 mm; **aumentar** reduz tamanho de arquivo e **ajuda impressoras lentas**/com muito tráfego serial). |
| **XY Size Compensation** | Compensa dimensão externa. **Negativo** → peça menor. Útil para ajustar furos/encaixes. |
| **Elephant foot compensation** | Reduz o "pé de elefante" (base alargada na 1ª camada) puxando para dentro a periferia da 1ª camada (típico 0,1–0,25 mm; **aumente se a base ficar abaulada**). |

### Arc fitting (2.6+)

| Opção | Explicação |
|---|---|
| **Arc fitting** | **Disabled / Enabled: G2/G3** — converte sequências de segmentos em arcos G2/G3. Reduz muito o tamanho do arquivo e melhora fluxo. **Requer suporte do firmware** (`ARC_SUPPORT` no Marlin; `[gcode_arcs]` no Klipper). Ender 3 V2 stock pode não ter suporte — teste antes de usar. |
| **Resolution** (arcs) | Tolerância dos arcos (menor = mais fiel). |

---

## 8. Output options

### Sequential printing

| Opção | Explicação |
|---|---|
| **Complete individual objects** | Imprime um objeto de cada vez (completo) em vez de camada por camada para todos. Útil para muitos objetos pequenos com menos *stringing* entre eles, mas precisa de **folga** para o gantry. |
| **Extruder clearance — Radius** | Raio de folga ao redor do bico (mm) — Ender 3 V2 com cabeçote padrão: ~35–45 mm; **mais que o espaço entre peças**. |
| **Extruder clearance — Height** | Altura da folga (altura do gantry/rails). Ender 3 V2: ~**25–35** mm antes de bater o eixo X (varia; teste). O PrusaSlicer **não** imprime objetos mais altos que isso sem aviso. |

> **Cuidado**: no modo *Complete individual objects*, a **ordem** de impressão é determinada pela altura; o bico passa por cima de peças prontas. Se uma peça for mais alta que *Extruder clearance — Height*, o PrusaSlicer avisa (e a ordem pode colidir).

### Output file

| Opção | Explicação |
|---|---|
| **Verbose G-code** | Inclui comentários no G-code (mais fácil de ler/depurar; arquivo maior). |
| **G-code Substitutions** | **Regex/texto de busca e substituição aplicado no G-code final** (2.4+). Cada regra: *Find*, *Replace with*, opções (regex, case-sensitive, whole word, match single line). Útil para trocar comandos. |
| **Output filename format** | Padrão do nome do arquivo (ex.: `[input_filename_base]_[layer_height]mm_[filament_type]_[printer_model]_[print_time].gcode`). |
| **Label objects** | **Disabled / OctoPrint comments / Firmware-specific** — escreve marcação por objeto no G-code para o recurso *Cancel Object* do OctoPrint ou do firmware (Klipper `EXCLUDE_OBJECT`, Marlin com suporte a cancel object). |
| **Post-processing scripts** | Caminho de scripts executados no G-code final (ver Ferramentas e recursos). |

---

## 9. Notes e Dependencies

* **Notes**: texto livre para anotações do preset (propósito do perfil, filamentos testados, data).
* **Dependencies**: compatibilidade (ver [PrusaSlicer — seção 5.2](README.md#52-compatibilidade-aba-dependencies)) e o preset pai (*Current preset is inherited from*).

---

Continue para: [Filament Settings e Printer Settings (e Ender 3 V2)](filament-printer-ender3v2.md).
