# Escolhendo sua Impressora 3D

A escolha da impressora depende do seu objetivo: aprender e fazer peças para hobby (maker), ou produzir com consistência e qualidade profissional (uso comercial/engenharia). As exigências técnicas mudam bastante entre os dois perfis, e comprar a impressora errada para o seu objetivo é a forma mais comum de frustração de quem está começando.

> **Nossa referência: Ender 3 V2.** A máquina usada em todo o livro é uma **Creality Ender 3 V2**: cartesiana (bedslinger), extrusão **Bowden**, placa de 32 bits silenciosa (4.2.2 ou 4.2.7) com **Marlin**, mesa de vidro Carborundum aquecida até ~100 °C, volume de **220×220×250 mm** e **nivelamento manual** de fábrica. No comparativo deste capítulo ela cumpre com folga o **perfil maker/hobbista** (mesa aquecida, 32 bits, volume padrão, comunidade enorme, peças baratas) e fica fora do **perfil profissional** (sem gabinete, sem nivelamento automático de fábrica, hotend limitado a temperaturas de PLA/PETG). Este capítulo continua sendo um guia para **escolher** qualquer impressora; o que é específico da V2 está em [A Ender 3 V2 na prática](#a-ender-3-v2-na-prática).

## Perfil Makers/Hobbistas

Para quem está começando ou faz impressão 3D como hobby, o foco deve estar em **facilidade de uso, suporte e custo-benefício** — não em specs avançadas que você ainda não vai aproveitar.

### O que priorizar

* **Garantia no Brasil**
  Evita dor de cabeça com importação em caso de defeito. Prefira sempre marcas com representante ou distribuidor oficial no país.

* **Suporte técnico no Brasil**
  Quando (não "se") você travar num erro de firmware, calibração ou entupimento de bico, um suporte em português que entende a máquina específica resolve muito mais rápido que fóruns internacionais.

* **Peças de reposição**
  Bicos (nozzles), correias, fusos, termistores e hotends são consumíveis — vão precisar de troca com o uso. Verifique se há loja no Brasil vendendo peças da marca antes de comprar.

* **Uma comunidade de usuários grande**
  Marcas populares (como Creality) têm comunidades enormes no YouTube, Reddit, Facebook e fóruns brasileiros. Isso significa: tutorial pronto pra qualquer problema, mods testados por milhares de pessoas, e peças de reposição genéricas mais baratas por serem "padrão de mercado".

* **Mesa aquecida**
  Sem mesa aquecida você fica limitado essencialmente a PLA com boa aderência. Com mesa aquecida (heated bed) você já consegue trabalhar com PETG e, dependendo da impressora, ABS. É praticamente item obrigatório hoje em dia, mesmo em impressoras de entrada.

* **Placa de 32 bits silenciosa**
  Placas controladoras de 32 bits (contra as antigas de 8 bits) trazem microstepping mais suave nos motores — o que se traduz em **impressão mais silenciosa e com menos vibração**, refletindo em melhor acabamento superficial. Praticamente todo lançamento recente já vem com isso.

* **Tamanho da mesa de impressão**
  * Largura: 20 cm
  * Profundidade: 20 cm
  * Altura: entre 20 e 30 cm

  Esse volume (200x200x200/300mm) é o "padrão" de entrada — suficiente para a esmagadora maioria de peças de hobby, miniaturas, suportes, capinhas, organizadores etc. Só vale considerar volumes maiores se você já sabe que vai imprimir peças grandes (capacetes, cosplay, peças de móveis).

* **Fácil de montar**
  Impressoras de entrada hoje vêm quase todas semi-montadas (kit de montagem rápida, poucos parafusos, sem soldas necessárias). Isso reduz a chance de erro de montagem gerar problemas de nivelamento/alinhamento logo de cara.

* **Compatibilidade de materiais**
  A impressora deve conseguir imprimir pelo menos os três materiais mais usados por hobbistas:
  * **PLA** — o mais fácil, o ponto de partida de qualquer iniciante.
  * **ABS** — mais resistente, mas exige mesa quente e ambiente fechado.
  * **PETG** — meio-termo entre resistência e facilidade.

### Marcas recomendadas para iniciantes

* **Creality** — a marca mais popular do mundo para hobbistas, com a maior comunidade e disponibilidade de peças.
* **Anycubic** — outra marca consolidada, com boa relação custo-benefício.
* **Biqu** — conhecida principalmente por placas controladoras e upgrades, também vende impressoras completas.

### Exemplos de modelos

* **Creality Ender 3 V2** — a referência deste livro: entrada clássica, 220×220×250 mm, Bowden e nivelamento manual; hoje vale mais como usada (veja [A Ender 3 V2 na prática](#a-ender-3-v2-na-prática)).
* **Creality Ender 2 Pro** — entrada, volume de impressão menor, ótima para primeiro contato.
* **Creality Sermoon V1** — impressora semi-fechada, voltada para quem quer menos "trabalho manual" de montagem/calibração.
* **Creality Ender 3 S1** — evolução da família Ender 3 com nivelamento automático e extrusora direct drive de fábrica, reduzindo bastante a curva de aprendizado.

## Perfil Profissional

Para uso profissional (prototipagem de engenharia, produção em pequena escala, peças funcionais que exigem tolerância dimensional e resistência), os requisitos sobem consideravelmente:

### O que priorizar

* **Gabinete fechado**
  Fundamental para imprimir materiais técnicos como ABS, Nylon e Policarbonato, que empenam (warping) e podem até liberar vapores nocivos se resfriados ou ventilados de forma descontrolada. O gabinete mantém uma câmara térmica estável ao redor da peça.

* **Extrusora que atinja temperaturas mais altas**
  * Temperatura máxima de no mínimo: **280 ºC**

  Materiais de engenharia (Nylon, Policarbonato) exigem temperaturas de bico que vão até 260-310 ºC. Uma extrusora "de hobby" limitada a ~250 ºC simplesmente não processa esses materiais.

* **Mesa de impressão maior**
  * Largura: 330 mm (13 pol.)
  * Profundidade: 240 mm (9,4 pol.)
  * Altura: 300 mm (11,8 pol.)

  Volume maior permite peças de produto final maiores ou múltiplas peças por impressão, aumentando produtividade.

* **Nivelamento automático**
  Em uso profissional, o tempo é dinheiro: calibrar a mesa manualmente antes de cada impressão não escala. Sensores de nivelamento automático (indutivo, como BLTouch/CR Touch, ou por strain gauge) mapeiam a mesa e compensam variações de altura automaticamente.

* **Sensor de fim de filamento (runout sensor)**
  Pausa a impressão automaticamente quando o filamento acaba ou quebra, evitando perder uma impressão longa (que pode levar dezenas de horas) por falta de material.

* **Cinemática Core XY**
  Ao contrário do sistema cartesiano tradicional (onde o eixo Y move toda a mesa e/ou a estrutura), no Core XY os motores dos eixos X e Y ficam fixos e movem o cabeçote de impressão através de um sistema de correias cruzadas. Isso resulta em:
  * Menor massa em movimento → impressões mais rápidas e precisas.
  * Menos vibração → melhor acabamento superficial.
  * Maior durabilidade em uso intensivo/contínuo.

### Exemplos de modelos profissionais

* **Ultimaker S3** — referência no mercado profissional, com câmara semi-fechada, dual extrusion e alta precisão.
* **Ultimaker 2+ Connect** — versão conectada (rede/monitoramento remoto) da linha Ultimaker 2+.
* **GTMAX 3D H5** — opção nacional na faixa profissional, com suporte e peças disponíveis no Brasil.

## Resumo comparativo

| Critério | Maker/Hobbista | Profissional |
| --- | --- | --- |
| Gabinete | Aberto (geralmente) | Fechado |
| Temp. máxima do bico | ~250 ºC | ≥ 280 ºC |
| Volume de impressão | ~200×200×200 mm | ~330×240×300 mm |
| Nivelamento | Manual (ou assistido) | Automático |
| Cinemática | Cartesiana | Core XY |
| Materiais típicos | PLA, ABS, PETG | + Nylon, PC, compostos |
| Prioridade | Custo-benefício, comunidade | Precisão, repetibilidade, resistência térmica |

---

> **Aviso**: o mercado de impressoras muda muito rápido. Modelos, preços e especificações abaixo são um **retrato de 2025/2026** — lançamentos novos e descontinuações acontecem a cada poucos meses. Confira sempre o modelo atual, a disponibilidade no Brasil e as avaliações recentes. Faixas de preço são **aproximadas** (em R$, no varejo nacional ou importado com impostos) e oscilam com câmbio e promoções.

> **Nota de correção**: na seção "Perfil Profissional" acima, o BLTouch/CR Touch não é um sensor "indutivo" — são sondas mecânicas/eletromagnéticas (pino retrátil com sensor Hall). Sensores indutivos são outro tipo (detectam metal da mesa). Em ambos os casos o objetivo é o mesmo: mapear a mesa.

---

## Conceitos que definem uma impressora

### Cinemática: cartesiana, bedslinger, CoreXY, delta

| Tipo | Como funciona | Pontos fortes | Pontos fracos | Exemplos |
| --- | --- | --- | --- | --- |
| **Cartesiana / bedslinger** | A mesa se move em Y (vai e volta); cabeçote em X e Z | Barata, simples, enorme comunidade | Massa da mesa limita velocidade; peças altas e pesadas balançam | Ender 3, Bambu A1, Neptune 4, Kobra |
| **CoreXY** | Dois motores fixos movem o cabeçote por correias cruzadas; mesa só em Z | Alta velocidade e aceleração, boa qualidade, combina com gabinete fechado | Mais cara e complexa; correias exigem tensão correta | Bambu P1S/X1C, Prusa Core One, Voron, RatRig |
| **Delta** | Três braços sobre colunas movem o cabeçote | Muito rápida em peças altas, volume cilíndrico | Calibração complicada, comunidade menor, menos opções hoje | Flsun, Anycubic Predator |
| **Belt (esteira)** | Esteira como mesa, inclinada | Peças longas ou produção em série | Nicho | Creality CR-30, Blackbelt |

> Todo modelo moderno de qualidade tem aceleração alta; **o que limita a qualidade** costuma ser a rigidez do quadro, as correias e o input shaping, não o número de "mm/s" no anúncio.

### Extrusão: Bowden x Direct Drive

| | Bowden | Direct Drive |
| --- | --- | --- |
| Posição do motor | Fixo no quadro; tubo PTFE leva o filamento ao bico | Montado no cabeçote, junto ao hotend |
| Peso do cabeçote | Leve (aceleração alta, menos ringing) | Mais pesado (mitigado em motores compactos) |
| Flexíveis (TPU) | Difícil, exige baixa velocidade | Muito melhor |
| Retração | Maior distância (3-7 mm) | Curta (0,5-2 mm) |
| Entupimento/troca de filamento | Tubo pode causar atrito | Mais direto |
| Hoje | Típico de Ender 3 V2, Neptune 3 Pro | Padrão em S1, K1, Bambu, Prusa, Neptune 4, Kobra 2/3 |

Direct drive é o padrão atual. Se o orçamento permite, prefira **direct drive** — facilita TPU, retração e ajuste fino.

### Nivelamento de mesa

* **Manual (com folha de papel/feeler gauge)**: 4 botões nos cantos; exige repetição e é fonte de frustração para iniciantes.
* **Sensor de nivelamento (BLTouch, CR Touch, sensor indutivo/capacitivo)**: faz mapa da mesa (ABL/mesh) e compensa; ainda exige ajuste de Z-offset, mas elimina ajuste manual repetitivo.
* **Strain gauge / sensor de carga no bico ou mesa**: toca a mesa com o próprio bico (ex.: Prusa MK4/Core One com Nextruder load cell; Bambu usa sensor de força/mesa, Creality K1/Ender 3 V3 SE/V3 KE usam sensor de pressão/strain gauge). Mais preciso, pois mede o bico real e não depende de offset de sonda.
* **Autonivelamento completo + calibração automática**: Bambu e Prusa novas executam rotinas completas (nivelamento, fluxo, vibração) sozinhas.
* **Atenção**: "autonivelamento" não corrige mesa **empenada** nem estrutura torta; só compensa variação de altura, e só até certo limite.

### Firmware: Marlin x Klipper

| | Marlin | Klipper |
| --- | --- | --- |
| Onde roda | Na própria placa (8/32 bits) | Em um computador auxiliar (Raspberry Pi, Orange Pi ou a CPU embutida de modelos como K1/Neptune 4) + microcontrolador |
| Configuração | Recompilar para mudar parâmetros | Arquivo de texto, mudanças sem recompilar |
| Velocidade | Boa | Muito alta; recursos como **input shaping** e **pressure advance** nativos |
| Interface | Tela da impressora | Mainsail/Fluidd via navegador, monitoramento remoto |
| Curva de aprendizado | Menor | Maior, mas com muitos guias e comunidade |
| Compatibilidade | Qualquer impressora | Precisa de placa/perfil compatível |

* Modelos que já vêm com Klipper de fábrica (ex.: Elegoo Neptune 4, Creality K1/K1C/Ender 3 V3 KE, Sovol SV07/SV08, Qidi) entregam velocidade alta sem montagem extra.
* Veja o capítulo de Klipper no [manual de upgrade da Ender 3 V2](ender3v2/manual-upgrade.md#10-klipper--input-shaping-velocidade) para um exemplo de migração.
* Bambu Lab e Prusa usam firmwares próprios (Bambu tem firmware fechado e ecossistema próprio; Prusa usa derivado de Marlin, aberto).

### Ruído

* Drivers silenciosos (TMC2208/2209) existem na maioria das placas atuais.
* **Ventoinhas** costumam ser a maior fonte de ruído (fonte, hotend, placa). Troca por modelos silenciosos (Noctua) é um upgrade comum.
* Máquinas rápidas (CoreXY, Klipper) fazem mais barulho em alta velocidade, mesmo com drivers silenciosos.
* **Enclosure** reduz o ruído percebido; modelos como Bambu P1S e Prusa Core One são notavelmente mais silenciosos em modo normal.
* Dica: instale a impressora sobre base com pés de borracha/espuma para reduzir a vibração transmitida à mesa.

### Enclosure (gabinete)

* **Fechado**: obrigatório para ABS/ASA/Nylon/PC com boa qualidade; reduz correntes de ar, ruído e odor (com filtro).
* **Aberto**: ideal para PLA/PETG; melhor ventilação e acesso; menos risco de superaquecer o PLA (amolece e causa entupimento).
* **Atenção**: PLA em câmara fechada e quente pode entupir o hotend (heat creep); mantenha a porta/tampa aberta ao imprimir PLA em impressoras fechadas, exceto quando o modelo recomenda.
* **Enclosure DIY/comercial** (tendas Creality, caixas de IKEA Lack): bom custo-benefício para máquinas abertas, mas **atenção a risco de incêndio** — eletrônica (placa, fonte) deve ficar fora da câmara quente ou bem isolada, e use sensor/alarme de fumaça no ambiente.

### Multicor e AMS

* **Multi-material com troca de filamento** (Bambu AMS/AMS lite, Prusa MMU3, Creality CFS, Anycubic ACE Pro): imprime peças coloridas ou alterna rolos automaticamente.
* **Preço do multicor**: mais **desperdício** (purga/torre) e mais tempo de impressão; muitas peças multicor gastam mais filamento descartado do que a própria peça.
* **Ferramenta/Toolchanger** (Prusa XL, Bambu H2D e semelhantes): sem purga excessiva, mas caríssimas — nicho.
* **Dual extrusion** (dois bicos): menos comum hoje; usada para suporte solúvel (PVA/BVOH) e combinações de materiais.
* Para iniciantes: multicor **não é obrigatório**. É um acessório que complica a calibração e consome filamento.

---

## Famílias e modelos (retrato 2025/2026)

> Faixas de preço no Brasil, aproximadas. Preços de importação variam muito com o câmbio e os impostos; use como ordem de grandeza.

### Creality Ender 3 (V2 / S1 / V3 SE / V3 KE / V3)

* **Ender 3 V2** (cartesiana, Bowden, 32 bits silenciosa, tela colorida): saiu de linha em muitos lugares, mas segue sendo a "impressora-escola" — peças baratas e comunidade gigante; é o foco do [manual de upgrade](ender3v2/manual-upgrade.md) e a referência deste livro (detalhes em [A Ender 3 V2 na prática](#a-ender-3-v2-na-prática)). Usada compensa; nova, já há opções melhores.
* **Ender 3 S1 / S1 Pro / S1 Plus**: direct drive, CR Touch, eixo Z duplo (algumas versões), mesa de aço flexível; boa para quem quer menos montagem manual.
* **Ender 3 V3 SE**: bedslinger de entrada, direct drive, nivelamento automático por sensor de pressão, firmware baseado em Marlin. Ótimo custo-benefício de entrada.
* **Ender 3 V3 KE**: Klipper de fábrica, mais rápida, preço intermediário.
* **Ender 3 V3 / V3 Plus**: variantes mais caras e rápidas; confira especificações.
* Atenção: a família Ender 3 tem muitas variações com nomes parecidos — verifique "V3 SE" x "V3 KE" x "V3" e hotend/extrusora de cada uma.

### Creality K1 / K1C / K1 Max / K2 Plus

* CoreXY fechadas e rápidas, com Klipper. **K1C** vem com bico endurecido e câmera.
* Pontos de atenção históricos: qualidade de componentes variável em lotes iniciais e necessidade de manutenção/ajuste. A comunidade é grande e há firmware aberto alternativo.
* K2 Plus: câmara grande, multicor (CFS) — faixa de preço bem mais alta.

### Bambu Lab: A1 mini, A1, P1P/P1S, X1C, H2D

* **A1 mini**: bedslinger pequena (180×180×180), muito fácil, ótima para iniciantes e crianças/educação.
* **A1**: bedslinger de 256×256×256 mm, direct drive, silenciosa, autocalibrável, multicor com AMS lite; **aberta**.
* **P1P**: versão aberta de P1S; **P1S**: CoreXY fechada, 256³, ótima para PLA/PETG/ABS/ASA, e boa para materiais sem fibra abrasiva com bico padrão.
* **X1C (X1 Carbon)**: topo da linha anterior — câmera, sensores, bico endurecido, lidar, alta qualidade; mais cara.
* **H2D / H2S**: série maior com câmara grande e dual nozzle/toolhead.
* Pontos fortes: "funciona de fábrica", software (Bambu Studio / Handy), perfis prontos, comunidade e MakerWorld.
* Pontos de atenção: **ecossistema semi-fechado** (nuvem, firmware proprietário, política de autenticação), peças de reposição proprietárias (mais caras), **AMS** é um sistema que pede manutenção e tem desperdício de purga, e a disponibilidade/assistência no Brasil varia com a importação.
* Verifique se há **revendedor oficial** no Brasil e como é a garantia antes de comprar.

### Prusa: MK4S / MK4 / Core One / Mini+ / XL

* **MK4/MK4S**: cartesiana, direct drive (Nextruder), strain gauge, aberta; referência de confiabilidade e **kit montável ou montada** de fábrica. Open source.
* **Core One / Core One+**: CoreXY fechada, câmara aquecida passivamente; foco em materiais de engenharia e produção.
* **Mini+**: pequena, confiável; hoje com alternativas mais baratas.
* **XL**: grande, com opção de múltiplos toolheads.
* Pontos fortes: **qualidade de fabricação, documentação, suporte, firmware aberto, peças**; pontos fracos: **preço alto** e logística/impostos no Brasil (importação da Tchéquia).
* Muitas pessoas usam o **PrusaSlicer** (base do OrcaSlicer/Bambu Studio).

### Elegoo Neptune 4 / Neptune 4 Pro / Plus / Max e Centauri Carbon

* **Neptune 4 / 4 Pro**: bedslinger com Klipper de fábrica, direct drive, aceleração alta, custo-benefício forte; boa para quem quer velocidade sem pagar CoreXY.
* **Neptune 4 Plus/Max**: volumes maiores (320×320 e 420×420) — úteis para peças grandes, com ressalvas de rigidez.
* **Centauri Carbon**: CoreXY fechada de entrada (lançamento recente) — confira disponibilidade e avaliações.
* Elegoo também é forte em **resina** (Mars, Saturn) — veja a seção de resina.

### Anycubic Kobra (2 / 3 / S1 / Kobra 3 Combo)

* **Kobra 2 / Neo**: entrada; autonivelamento (LeviQ), direct drive no Kobra 2 Pro e Max; foco em preço.
* **Kobra 3 / Kobra 3 Combo**: multicor com ACE Pro, Klipper-based.
* **Kobra S1**: CoreXY fechada com multicor (S1 Combo) — concorrente de Bambu P1S.
* Pontos de atenção: qualidade de firmware e nivelamento variável nas gerações antigas; boa evolução recente.
* A Anycubic também vende **resina** (Photon Mono) e é uma das marcas mais conhecidas nessa área.

### Sovol (SV06, SV06 Plus, SV07, SV08, Zero)

* Máquinas inspiradas em Prusa/Voron. **SV06/SV06 Plus**: bedslinger de preço baixo, estrutura robusta (Marlin de fábrica; Klipper é upgrade popular). **SV07**: bedslinger rápida com Klipper. **SV08**: CoreXY inspirada na Voron 2.4 com Klipper, montagem parcial.
* Boas para quem quer algo com cara de "projeto aberto" por um preço menor que o de uma Voron DIY.
* Suporte e peças no Brasil: dependem de importação — confira.

### Voron, RatRig e DIY

* **Voron 2.4 / Trident / V0 / Switchwire**: projetos **open source** de CoreXY de altíssima qualidade; você compra o kit (LDO, Formbot etc.) ou peças separadas e **monta tudo**. Tempo de montagem de dezenas de horas.
* **RatRig V-Core**: kits CoreXY comerciais com enorme volume possível.
* **Prós**: desempenho top, entendimento completo da máquina, customização.
* **Contras**: caro (muitas vezes acima de máquinas prontas equivalentes), exige tempo, conhecimento de elétrica e Klipper, e impressão prévia de peças (muitas pessoas pedem as peças impressas a alguém que já tem Voron).
* Recomendado a **quem já domina uma impressora** e quer aprender a fundo.

### Outras marcas relevantes

* **Qidi** (Plus4, Q1 Pro): CoreXY fechadas com câmara aquecida a preço competitivo.
* **FlashForge** (Adventurer, Creator): fechadas, boa para educação e ambientes que valorizam segurança.
* **Artillery** (Sidewinder, Genius): cartesiana Marlin/Klipper, qualidade variável.
* **Ultimaker** (S3/S5/Factor): profissionais, mais caras, fortes em educação e engenharia.

---

## Tabela comparativa (faixas aproximadas)

| Impressora | Faixa de preço (R$)* | Cinemática | Extrusão | Nivelamento | Fechada | Firmware | Multicor |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Creality Ender 3 V2 (usada/linha antiga) | 1.000-1.800 | Bedslinger | Bowden | Manual (CR Touch opcional) | Não | Marlin | Não |
| Creality Ender 3 V3 SE | 1.500-2.200 | Bedslinger | Direct | Automático (sensor de pressão) | Não | Marlin (base) | Não |
| Creality Ender 3 V3 KE | 1.900-2.800 | Bedslinger | Direct | Automático | Não | Klipper | Não |
| Creality K1C | 3.500-5.500 | CoreXY | Direct | Automático | Sim | Klipper | Não |
| Bambu Lab A1 mini | 2.300-3.500 | Bedslinger | Direct | Automático | Não | Próprio | AMS lite |
| Bambu Lab A1 | 3.000-4.800 | Bedslinger | Direct | Automático | Não | Próprio | AMS lite |
| Bambu Lab P1S | 5.000-8.000 | CoreXY | Direct | Automático | Sim | Próprio | AMS |
| Bambu Lab X1C | 8.000-12.000 | CoreXY | Direct | Automático | Sim | Próprio | AMS |
| Prusa MK4S | 6.500-10.000 | Bedslinger | Direct | Strain gauge | Não | Marlin (aberto) | MMU3 |
| Prusa Core One | 9.000-15.000 | CoreXY | Direct | Strain gauge | Sim | Marlin (aberto) | MMU3 |
| Elegoo Neptune 4 / 4 Pro | 1.800-2.800 | Bedslinger | Direct | Automático | Não | Klipper | Não |
| Anycubic Kobra 3 Combo | 2.000-3.500 | Bedslinger | Direct | Automático (LeviQ) | Não | Klipper-based | ACE Pro |
| Sovol SV06 / SV06 Plus | 1.800-3.000 | Bedslinger | Direct | Automático | Não | Marlin (Klipper opcional) | Não |
| Voron 2.4 / RatRig (kit) | 8.000-20.000+ | CoreXY | Direct (Stealthburner etc.) | Probe/Klicky/Beacon | Sim | Klipper | Não (modificável) |

\* Faixas orientativas de **2025/2026** para varejo no Brasil (incluindo impostos quando importada). Variam muito por câmbio, marketplace, promoção e disponibilidade; não são cotações.

---

## A Ender 3 V2 na prática

Como a Ender 3 V2 é a máquina de referência do livro, vale olhar para ela com os critérios deste capítulo: o que entrega, onde esbarra e quando faz sentido trocar.

### Ficha resumida

| Item | Ender 3 V2 (de fábrica) |
| --- | --- |
| Volume de impressão | 220×220×250 mm (mesa física de 235×235 mm) |
| Cinemática | Cartesiana / bedslinger (a mesa se move em Y) |
| Extrusão | Bowden, extrusora plástica, bico M6 (padrão MK8) 0,4 mm |
| Hotend | Com tubo PTFE até a garganta: fique abaixo de ~240-250 °C |
| Mesa | Vidro Carborundum aquecido, até ~100 °C |
| Placa e firmware | 32 bits silenciosa (4.2.2 ou 4.2.7), Marlin, tela colorida com botão giratório |
| Nivelamento | Manual (4 botões); CR Touch é upgrade |
| Gabinete | Aberto |
| Energia | Fonte 24 V / 350 W; consumo médio na impressão bem menor (meça com wattímetro) |
| Velocidade útil | ~40-60 mm/s de fábrica; 100-150 mm/s com Klipper e hotend all-metal |

### Pontos fortes

* **Custo de entrada baixo**, principalmente usada (veja as faixas no [guia de venda](ender3v2/guia-venda.md#5-preço-sugerido)).
* **Peças de reposição baratas e fáceis de achar no Brasil**: bicos, tubo PTFE, rodas V, molas, correias, vidro. Onde comprar e o que conferir: [Lojas e Mercado — peças e upgrades para a Ender 3 V2](01-lojas-e-mercado.md#peças-e-upgrades-para-a-ender-3-v2).
* **Comunidade gigante**: perfis de slicer prontos, firmwares alternativos, arquivos de Klipper e tutoriais para quase todo problema.
* **Mecânica simples e aberta**: você entende cada peça — ótima "impressora-escola".
* **Placa silenciosa de 32 bits** e retomada da impressão após queda de energia.
* **Upgradável**: CR Touch, PEI, hotend all-metal, direct drive e Klipper estão bem documentados no [manual de upgrade](ender3v2/manual-upgrade.md).

### Limites (o que você vai sentir)

* **Sem nivelamento automático de fábrica**: nivelar com papel e botões é a maior fonte de frustração no começo. O CR Touch resolve a maior parte (o ajuste dos cantos continua manual).
* **Bowden**: TPU macio é difícil, a retração é longa (mais stringing para ajustar) e trocar de filamento é menos direto.
* **Hotend de fábrica**: o PTFE dentro da garganta limita a temperatura; nylon e PC, e ABS/ASA em uso contínuo, pedem hotend all-metal.
* **Sem enclausuramento**: ABS/ASA empenam e soltam vapores; exige gabinete (e cuidado com a eletrônica e o risco de incêndio).
* **Volume de 220×220×250 mm**: suficiente para a maioria das peças, mas capacetes, cosplay e peças de móveis precisam ser divididos.
* **Bedslinger lenta para os padrões atuais**: a mesa de vidro, pesada, vai e volta; peças altas e finas balançam. Sem Klipper/input shaping, subir a velocidade traz ringing.
* **Ruído**: os motores são silenciosos, mas as **ventoinhas** (hotend, fonte, placa) fazem barulho constante. Ventoinhas de 24 V mais silenciosas são upgrade comum.
* **Sem sensor de fim de filamento** de fábrica.

### Para quem serve

* Quem quer **aprender a fundo** como uma impressora funciona e não se importa em calibrar.
* Quem imprime principalmente **PLA e PETG** em peças de até ~20 cm.
* Quem tem **orçamento curto** e encontra uma usada em bom estado.
* Quem gosta de **mexer**: é uma das melhores bases para upgrades.

Não é a melhor escolha, **comprada hoje**, para quem quer "ligar e imprimir" sem calibrar, nem para quem precisa de materiais técnicos ou de produção rápida.

### Quando faz sentido migrar (e para quê)

| Se a sua necessidade passou a ser... | Caminho |
| --- | --- |
| Menos tempo nivelando e calibrando | Primeiro, CR Touch + PEI na própria V2; se ainda incomodar, uma máquina autocalibrável (Bambu A1, Ender 3 V3 SE) |
| Velocidade/produção (vender peças, várias por dia) | Klipper + hotend all-metal na V2; para produção séria, CoreXY moderna (Bambu P1S, Creality K1C) ou uma segunda máquina |
| ABS, ASA, nylon, PC com regularidade | CoreXY fechada (Bambu P1S, Creality K1C, Prusa Core One, Qidi) — gabinete DIY na V2 resolve só parte do problema |
| TPU e flexíveis | Direct drive na V2 ou máquina com direct drive de fábrica |
| Peças maiores que 220×220×250 mm | Máquina de volume maior (ex.: Neptune 4 Plus/Max) ou dividir a peça |
| Multicor | Máquina com sistema de troca (AMS, CFS, ACE Pro); não é um upgrade viável na V2 |

**Regra prática**: some o custo dos upgrades que você quer (no [manual de upgrade, seção 9](ender3v2/manual-upgrade.md#9-tabela-resumo-de-custos-e-ganhos), o pacote básico fica em ~R$ 345-770, mais o Klipper) e compare com o preço de uma máquina nova que já traga isso de fábrica **menos** o valor de venda da sua V2. Upgrades valem a pena quando você também quer o aprendizado; se o objetivo é só produzir mais, uma máquina nova costuma economizar tempo.

---

## Resina (SLA/MSLA) como alternativa

Impressoras de **resina** (MSLA/LCD/DLP) curam resina líquida com luz UV, camada por camada. Veja também o [comparativo FDM x SLA x DLP x SLS](06-acessorios-acabamento-tecnologias.md).

| | FDM | Resina (MSLA) |
| --- | --- | --- |
| Detalhe | Bom | **Excelente** (miniaturas, joias, odontologia) |
| Custo de entrada | Baixo | Baixo (Elegoo Mars, Anycubic Photon Mono, Creality Halot) |
| Acabamento | Linhas de camada visíveis | Muito liso |
| Resistência | Boa (depende do material) | Peças geralmente frágeis (há resinas "tough") |
| Tamanho | Grande | Geralmente menor |
| Pós-processamento | Simples | **Trabalhoso**: lavagem (IPA/água), cura UV, suportes finos |
| Segurança | Moderada | **Exige mais cuidados**: resina é irritante/sensibilizante, luvas de nitrilo, ventilação, descarte correto |
| Custo por peça | Baixo | Mais alto (resina, IPA, luvas, FEP) |

* **Para quem serve**: miniaturas (RPG, wargames), joalheria, protótipos de alta resolução, odontologia, modelismo.
* **Cuidado**: resina líquida não pode ir ao ralo; cure o resíduo ao sol/UV antes de descartar como lixo comum e **nunca** deixe em contato com a pele. Use máscara com filtro para vapores orgânicos em ambiente fechado, se necessário.
* Não substitui FDM para peças funcionais mecânicas (exceto resinas técnicas específicas).

---

## Perfis de comprador

| Perfil | Prioridades | Sugestões (retrato 2025/2026) |
| --- | --- | --- |
| **Iniciante absoluto** | Facilidade, pouca calibração, suporte, preço | Bambu Lab A1 mini/A1, Creality Ender 3 V3 SE, Elegoo Neptune 4 |
| **Iniciante com orçamento muito apertado** | Preço mínimo, aceita aprender | Ender 3 V2/S1 usada em bom estado, Ender 3 V3 SE, Kobra Neo |
| **Hobby avançado** | Qualidade, velocidade, materiais variados | Bambu P1S, Prusa MK4S, Creality K1C, Elegoo Neptune 4 Pro, Sovol |
| **Produção/microempresa** | Confiabilidade 24/7, repetibilidade, múltiplas máquinas ("farm") | Bambu Lab (P1S/X1C/H2D), Prusa Core One/MK4S, Qidi — mais peças reserva e filamento seco |
| **Engenharia/profissional** | Materiais técnicos (PA-CF, PC), câmara aquecida, suporte profissional | Prusa Core One, Qidi Plus4, Ultimaker, Bambu H2D, GTMAX 3D H5, Raise3D, Voron DIY |
| **Educação/escolas** | Segurança, robustez, fácil de usar, múltiplas máquinas | Bambu A1 mini, Prusa MK4S/Mini+, FlashForge fechadas, Ultimaker |
| **Maker/modificador** | Customização, firmware aberto, aprender | Ender 3 V2/S1 com upgrades, Sovol, Voron, RatRig |
| **Miniaturas/joalheria** | Detalhe | Resina MSLA (Elegoo Saturn, Anycubic Photon) |

---

## Custo total de propriedade (TCO)

O preço da impressora é só o começo. Some, para um horizonte de 1-2 anos:

| Item | Faixa aproximada |
| --- | --- |
| Impressora | conforme escolhida |
| Filamento inicial (4-6 rolos) | R$ 400-700 |
| Bicos extras (latão e aço endurecido) | R$ 30-200 |
| Mesa extra/PEI | R$ 100-300 |
| Ferramentas básicas (alicate, espátula, paquímetro, estiletes) | R$ 100-300 |
| Estufa/secador de filamento | R$ 250-800 |
| Caixas herméticas + sílica + higrômetro | R$ 100-250 |
| Enclosure (se sua máquina é aberta) | R$ 300-700 |
| Peças de desgaste por ano (bicos, tubo PTFE, correias, mesa, ventoinhas) | R$ 150-500 |
| Energia | R$ 10-40/mês com uso moderado |
| Upgrades opcionais (Klipper, CR Touch, direct drive) | R$ 200-1.000 |
| Seu tempo | Alto no início |

* Uma impressora R$ 1.800 + R$ 800 de extras = **R$ 2.600** no primeiro ano. Considere isso ao comparar máquinas prontas que já incluem funcionalidades.
* Máquinas "mais caras" frequentemente têm TCO menor, porque falham menos e ocupam menos tempo.
* Veja o cálculo por peça em [Lojas e Mercado — custo real de impressão](01-lojas-e-mercado.md#custo-real-de-impressão).

---

## Checklist de compra

Antes de pagar, confirme:

- [ ] Preço total com frete e impostos (se importada).
- [ ] Vendedor com nota fiscal e **garantia no Brasil**; prazo e quem faz a assistência.
- [ ] **Revisão/versão exata** do modelo (V1/V2/V3, SE/KE, Pro/Plus/Max).
- [ ] Tensão da fonte (110/220 V) e plugue.
- [ ] Volume de impressão suficiente para o que você vai imprimir.
- [ ] Temperatura máxima do bico/mesa e materiais que você precisa (PLA/PETG/ABS/ASA/TPU/PA).
- [ ] Mesa aquecida; tipo de mesa (PEI flexível é ótima para troca rápida).
- [ ] Direct drive ou Bowden, conforme o uso (TPU = direct drive).
- [ ] Nivelamento automático; tipo de sensor.
- [ ] Firmware (Marlin/Klipper/próprio) e se é aberto ou preso à nuvem.
- [ ] Sensor de fim de filamento e retomada após queda de energia.
- [ ] Peças de reposição **disponíveis** (bico, hotend, correia, mesa, termistor, ventoinhas).
- [ ] Comunidade, tutoriais e perfis de slicer prontos.
- [ ] Nível de ruído, local de instalação, tomada, ventilação.
- [ ] Orçamento para filamento, bicos e extras.
- [ ] Reviews **recentes** (últimos 6 meses) do lote que você vai receber.
- [ ] Política de devolução se chegar com defeito.

---

## O que NÃO comprar

* **Impressoras de procedência duvidosa** sem garantia, sem manual, sem placa de proteção térmica (thermal runaway), ou de marca desconhecida no marketplace — risco de incêndio e de nunca ter suporte.
* **Modelos muito antigos sem atualização**: Ender 3 original com placa de 8 bits barulhenta, Anet A8 e clones — exigem tantos upgrades que saem mais caros que máquinas novas.
* **Kits "Prusa i3 clone" sem marca** que dependem de montagem e calibração complexas.
* **Impressoras sem mesa aquecida** ou com limite de bico abaixo de 250 ºC se você pretende imprimir PETG/ABS.
* **Máquinas com muitas "funções" extras** (gravador a laser, CNC) de baixa qualidade — a impressora costuma ficar medíocre.
* **Impressoras baratas "multicor"** com sistemas de troca de qualidade incerta.
* **Impressoras de resina baratas sem tampa/ventilação** em apartamentos pequenos, sem espaço para lavar e curar.
* **Modelos recém-lançados** sem reviews: espere alguns meses por feedback real sobre confiabilidade.
* **Impressoras enormes como primeira máquina** — imprimir peças grandes é mais difícil (empenamento, tempo, falhas).
* **Fontes e placas "genéricas" substituídas por vendedor de usado** sem informação.

---

## Armadilhas de marketing

* **"Velocidade de 500-600 mm/s"**: valor de pico em condições ideais (aceleração alta, peça simples e filamento específico). A velocidade **útil** para boa qualidade é bem menor; o que importa é a aceleração, o fluxo volumétrico (mm³/s) do hotend e a rigidez.
* **"Fluxo máximo"**: um hotend comum atinge ~10-15 mm³/s; hotends de alto fluxo chegam a 25-30+ mm³/s, mas a peça precisa esfriar rápido.
* **"Silencioso"**: raramente é verdade em alta velocidade. Procure medições em dB(A) em reviews.
* **"Autonivelamento perfeito"**: se a mesa for empenada ou a estrutura mal alinhada, o resultado não é perfeito.
* **"Multicor/AMS" a preço baixo**: custo escondido em purga, manutenção e filamento.
* **"Câmara aquecida"**: muitas máquinas só têm aquecimento passivo (calor da mesa) — suficiente para ABS/ASA, insuficiente para PA-CF/PC em peças grandes. Câmaras realmente aquecidas ativamente são mais raras e caras.
* **"Compatível com tudo"**: sem bico endurecido, fibras abrasivas (CF/GF) destroem o bico de latão; sem câmara fechada, PC/PA exigem gambiarras.
* **"Bico de 300 ºC"**: limite do hotend, mas **tubo de PTFE** dentro do hotend começa a degradar acima de ~240-260 ºC e libera vapores tóxicos (perigoso para pássaros). Para PC/PA a altas temperaturas use hotend **all-metal**.
* **Comparação de preço sem frete/imposto/garantia**: confira o total.
* **"Cores/filamento grátis"**: geralmente rolos de baixa qualidade.
* **Reviews pagos**: desconfie de vídeos que só mostram os pontos positivos; procure feedback de usuários após meses de uso.

> Resumindo: escolha a máquina pelo que você vai imprimir e pelo suporte que vai ter, não pelo maior número do anúncio. Para materiais, veja o [guia de materiais](03-materiais-filamentos.md).
