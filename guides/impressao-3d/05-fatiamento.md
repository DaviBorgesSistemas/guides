# Fatiamento (Slicing) — Conceitos e Escolha do Slicer

Um **slicer** (fatiador) é o software que transforma um modelo 3D (.STL, .OBJ, .3MF) em instruções de movimento e extrusão (**G-code**) que a impressora executa camada por camada. Este capítulo reúne os **conceitos que valem para qualquer slicer** — camada, temperatura, retração, suportes, adesão, pontes. Os passos específicos de cada programa (menus, nomes de opções, receitas) estão no [Apêndice — Slicers](apendice-slicers/README.md).

| Slicer | Guia | Resumo |
| :--- | :--- | :--- |
| **Ultimaker Cura** | [Guia do Cura](apendice-slicers/cura/README.md) | Mais usado, interface simples, muitos plugins e tutoriais. |
| **PrusaSlicer** | [Guia do PrusaSlicer](apendice-slicers/prusaslicer/README.md) | Controle fino, suporte orgânico, documentação oficial detalhada. |
| **OrcaSlicer** | [Guia do OrcaSlicer](apendice-slicers/orcaslicer/README.md) | Calibrações guiadas integradas, boa integração com Klipper. |

> Os nomes de opções usados nas seções abaixo seguem o Cura (em inglês) e aparecem nos exemplos numéricos. Os equivalentes no PrusaSlicer e no OrcaSlicer estão nas tabelas de equivalência dos respectivos guias.

## O Tripé da Impressão 3D

Toda impressão bem-sucedida depende do equilíbrio entre três frentes independentes — quando uma impressão sai errada, o primeiro passo de diagnóstico é identificar em qual das três o problema está:

1. **Configurações da impressora** (printer settings): dados físicos da sua máquina no slicer — volume de build, diâmetro do bico, se usa Bowden ou direct drive, offset dos eixos. Errar aqui faz a peça sequer caber ou o G-code gerado ser incompatível com a máquina.
2. **Configurações de fatiamento** (slicing/print settings): temperatura, velocidade, altura de camada, preenchimento (infill), suportes, adesão à mesa. É a frente onde a maior parte da calibração e ajuste fino acontece.
3. **Operação da máquina**: nivelamento físico da mesa, estado do bico, calibração dos motores (passos/mm), tensão das correias. Mesmo com o slicer perfeitamente configurado, uma máquina fora de calibração vai produzir peças ruins.

> **Na Ender 3 V2**: selecione o perfil **"Creality Ender-3 V2"** (existe nos três slicers; não confunda com Ender-3, Ender-3 Pro ou Ender-3 V2 Neo) e confira os dados: volume **220 × 220 × 250 mm**, bico **0,4 mm**, filamento **1,75 mm**, extrusão **Bowden**, mesa aquecida até ~100 ºC. Como a V2 de fábrica **não tem sensor de nivelamento**, o G-code inicial não deve conter `G29`; o nivelamento é manual (item 3). Se você instalou CR Touch/BLTouch, ajuste o G-code inicial conforme o [Manual de Upgrade](ender3v2/manual-upgrade.md#3-prioridade-2--nivelamento-automático-bltouch--cr-touch).

### Teste de impressão com configurações default

Antes de mexer em qualquer configuração avançada, rode um teste com as configurações padrão do seu slicer para o seu material, usando um modelo de teste conhecido: [Thingiverse #50280](https://www.thingiverse.com/thing:50280). Isso estabelece uma linha de base: se o resultado padrão já sai ruim, o problema provavelmente está na operação da máquina (item 3 acima), não nas configurações de fatiamento. (Captura de tela do Cura: [Guia do Cura](apendice-slicers/cura/README.md#teste-de-impressão-com-configurações-default).)

> **Observação importante**: quanto menor a espessura de camada, melhor é a resolução (detalhamento) da peça — mas isso tem um custo direto em tempo de impressão, já que mais camadas finas significam mais passadas do bico para a mesma altura de peça.

## Trabalhando com a Espessura de Camada (Layer Height)

Modelo de teste sugerido: [Thingiverse #24238](https://www.thingiverse.com/thing:24238)

A **espessura de camada** (layer height) é o parâmetro que mais afeta a resolução vertical (detalhamento) da peça:

* **Quanto menor a altura de camada, melhor a resolução (detalhamento)** — superfícies curvas e inclinadas ficam mais suaves, texto e detalhes pequenos ficam mais nítidos. O custo é tempo: menor altura de camada significa mais camadas para a mesma altura total de peça, logo mais tempo de impressão.
* **Quanto maior a espessura de camada, maior o fluxo de material necessário** por camada, o que exige ajustes correlacionados:
  * **+ Espessura → + Temperatura** (mais material por camada precisa fluir mais facilmente, o que exige mais calor).
  * **+ Velocidade → + Temperatura** (extrusão mais rápida também exige mais fluidez, logo mais calor).

> **Cuidado**: uma combinação de espessura de camada pequena com temperatura alta pode **queimar o filamento dentro do próprio bico** — o material fica tempo demais exposto ao calor porque está sendo extrudado em quantidades pequenas e lentamente, degradando quimicamente (o que se manifesta como cheiro de queimado, cor escurecida, e entupimentos).

### Modelos de teste para geometrias específicas

* **Smooth Sphere** (testa como a espessura de camada afeta superfícies curvas): [Thingiverse #115644](https://www.thingiverse.com/thing:115644)
* **Mountain** (testa detalhamento em geometria irregular/orgânica): [Thingiverse #991578](https://www.thingiverse.com/thing:991578)

## Trabalhando com a Temperatura Ideal

Modelo de teste padrão da indústria para calibração de temperatura: **3DBenchy** — [Thingiverse #763622](https://www.thingiverse.com/thing:763622)

O 3DBenchy é praticamente o "hello world" da impressão 3D: um barquinho pequeno desenhado especificamente para expor problemas de calibração (overhangs, pontes, texto pequeno, superfícies curvas, detalhes finos) em uma única peça rápida de imprimir.

### A relação entre camada, velocidade e temperatura

**Espessura de Camada Alta + Velocidade Alta + Baixa Temperatura = Sub-extrusão**

Essa combinação pede mais material por segundo do que a temperatura consegue derreter/liberar em tempo hábil, resultando em falhas de extrusão (linhas com falhas, buracos, camadas incompletas). Se você aumentar espessura de camada ou velocidade, normalmente precisa aumentar a temperatura proporcionalmente para compensar.

### Dimensionamento de shell (casca) em relação ao bico

A largura das linhas de impressão deve sempre ser um múltiplo do diâmetro do bico usado — isso garante que as linhas se sobreponham de forma previsível, sem gaps nem excesso de material.

* **Espessura máxima recomendada**: 0.75 × diâmetro do bico
* **Largura de linha recomendada**: 1.2 × diâmetro do bico

| Bico | Camada máxima | Largura de linha | Camada "standard" |
| :--- | :--- | :--- | :--- |
| 0.2 mm | 0.15 mm | 0.24 mm | 0.1 mm |
| 0.3 mm | 0.225 mm | 0.36 mm | 0.15 mm |
| 0.4 mm | 0.3 mm | 0.48 mm | 0.2 mm |
| 0.5 mm | 0.375 mm | 0.6 mm | 0.25 mm |
| 0.6 mm | 0.45 mm | 0.72 mm | 0.3 mm |
| 0.8 mm | 0.6 mm | 0.96 mm | 0.4 mm |
| 1.0 mm | 0.75 mm | 1.2 mm | 0.5 mm |

O bico 0.4mm é o padrão de mercado (vem de fábrica na maioria das impressoras) e o mais versátil — bicos maiores (0.6-1.0mm) imprimem mais rápido com menos detalhe (bom para peças grandes/funcionais), bicos menores (0.2-0.3mm) imprimem mais devagar com mais detalhe (bom para miniaturas).

Modelo de teste para engrenagens/geometria mecânica de precisão: **Spiral Bevel Gear Example** — [Thingiverse #941753](https://www.thingiverse.com/thing:941753)

> **Infill serve também como suporte interno** — além de dar resistência estrutural à peça, o preenchimento interno sustenta fisicamente as camadas superiores durante a impressão (especialmente em topos/pontes internas), então reduzir demais o infill pode causar afundamento em superfícies superiores.

## Suportes (Supports)

Modelo de teste: **Support Test** — [Thingiverse #3727309](https://www.thingiverse.com/thing:3727309)

Os suportes servem para sustentar a área de impressão que fica **em um vão** (overhang muito inclinado ou ponte muito longa) — sem eles, o material seria depositado no ar e cairia ou deformaria.

### Retração

A **retração** é o movimento do extrusor puxando o filamento de volta (para trás) durante deslocamentos onde o bico não deve depositar material (viagens entre partes da peça, ou entre peças diferentes). A máquina puxa e depois empurra o material de volta ao chegar no próximo ponto de impressão.

* **Sem retração adequada**: o material continua vazando levemente do bico durante o deslocamento (porque ainda está sob pressão), criando fios finos indesejados entre as partes da peça — conhecido como **stringing** ("teias de aranha" de plástico).
* **Quanto mais fluido o material** (maior temperatura, material com baixa viscosidade), **maior a chance de ter esses fios (streams/stringing)** — porque o material escapa do bico com mais facilidade mesmo sob retração.

Exemplo de configuração usada como referência: camada de 0.2mm, 203 ºC, 5mm de distância de retração, velocidade de retração conforme perfil da impressora.

* **Bowden x direct drive**: no Bowden o filamento percorre um tubo PTFE longo até o bico e tem folga dentro dele, então a retração precisa ser maior (tipicamente 4-7 mm); no direct drive o extrusor está em cima do hotend e 0,5-1,5 mm bastam.
* **Na Ender 3 V2 (Bowden de fábrica)**: comece com **5 mm a 45 mm/s** e ajuste com uma torre de retração entre **4 e 6 mm** e **40-50 mm/s**. Acima de ~7 mm o risco de puxar plástico mole para a zona fria e entupir aumenta. Ative também *Combing* (Cura) / *Avoid crossing perimeters* para reduzir as viagens sobre o vazio. Com [direct drive](ender3v2/instalacao/hotend-extrusao.md#19-direct-drive-guia-detalhado), refaça a torre partindo de ~1 mm.

## Adesão da Mesa (Build Plate Adhesion)

Três estratégias built-in dos slicers para melhorar a fixação da primeira camada na mesa, cada uma com um propósito diferente:

* **Skirt**: não contribui diretamente para a adesão da peça em si, mas prepara o fluxo do bico (purga a extrusão) antes de começar a peça de verdade — como no exemplo de testes progressivos do guia do Cura.

* **Brim**: uma área plana e fina impressa junto à base do objeto, conectada a ela (diferente do skirt, que não toca a peça). Aumenta a área de contato com a mesa, o que **diminui a probabilidade de empenamento (warping)** — muito útil em peças altas e estreitas, ou em materiais propensos a empenar como ABS.

* **Raft**: cria uma plataforma intermediária inteira entre a mesa e a peça, com uma grande área de contato. É a opção mais "forte" de adesão, útil para peças com base muito pequena ou irregular, mas gasta mais material e deixa uma textura na base da peça (que precisa depois ser removida/lixada).

### Na Ender 3 V2: mesa de vidro com Carborundum

A mesa de fábrica da V2 é um vidro com revestimento texturizado (Carborundum). Ela adere bem quando aquecida e **solta a peça sozinha ao esfriar**, sem espátula.

* **Limpeza**: álcool isopropílico antes de cada impressão; gordura dos dedos é a causa nº 1 de falha de adesão nesse vidro. De vez em quando, lave com água e detergente neutro.
* **Temperaturas**: PLA 60 ºC, PETG 70-80 ºC, TPU 50-60 ºC, ABS ~100 ºC (máximo da mesa). Espere alguns minutos depois de a mesa atingir a temperatura, para o vidro aquecer por inteiro.
* **Adesivos**: dispensáveis para PLA e PETG com a superfície limpa; cola de bastão para ABS (adesão) e para PETG/TPU (como isolante, se grudarem demais).
* **Skirt**: mantenha 1-2 voltas. Como a V2 de fábrica não tem sensor de nivelamento, o skirt é o momento de conferir a primeira camada e corrigir o nivelamento pelos botões da mesa antes de a peça começar.
* **Brim**: 5-10 mm para ABS/ASA e peças altas e estreitas; raramente necessário em PLA.
* **Primeira camada**: 0,2-0,28 mm de altura, ~20 mm/s, fan desligado.

Para trocar a superfície (PEI magnético etc.), veja [Superfícies de mesa e adesivos](ender3v2/instalacao/mecanica.md#15-superfícies-de-mesa-e-adesivos).

## Imprimindo Peças Detalhadas

Peças de referência usadas como exemplo:
* **Zombie Hunter** — https://cults3d.com/en/3d-model/art/zombiehunter2016
* **Ulvheim Tavern** — https://www.printables.com/model/158295-ulvheim-tavern

Configurações de referência para peças com alto nível de detalhe (miniaturas, esculturas, dioramas):

* Layer Height: 0.1 mm (camada bem fina para máximo detalhamento)
* Wall Line Count: 3
* Infill: 20%
* Print Speed: 40 mm/s (mais lento que o padrão, para dar tempo do material resfriar e manter a forma dos detalhes)
* Retraction Speed: 25 mm/s (valor de referência do exemplo; na Ender 3 V2 com Bowden de fábrica, use 40-45 mm/s e distância de ~5 mm)
* Printing Temperature: 205 ºC
* Build Plate Temperature: 64 ºC (na V2, 60 ºC funciona igual no vidro Carborundum)

## Imprimindo Peças Pequenas

Modelo de teste: **3D Hubs Marvin** — https://www.thingiverse.com/thing:215703

Peças pequenas têm uma particularidade térmica: como cada camada é impressa muito rapidamente (pouca área para percorrer), a camada anterior não tem tempo suficiente de esfriar antes que a próxima seja depositada em cima — isso pode causar deformação por acúmulo de calor.

Duas estratégias para lidar com isso:
1. **Usar temperaturas menores** que o normal para o material, reduzindo o calor total acumulado na peça.
2. **Imprimir mais de uma peça ao mesmo tempo**, posicionadas lado a lado — isso dá tempo do filamento esfriar durante o deslocamento do bico entre uma peça e outra antes de voltar à mesma peça.

Na Ender 3 V2 o problema é mais visível, porque o duto de fábrica da ventoinha de peça sopra pouco e de um lado só. Além das duas estratégias, use o **tempo mínimo de camada** do slicer (*Minimum Layer Time* no Cura; ~10-15 s para PLA). Se peças pequenas e pontes continuarem ruins, o upgrade é o [duto com ventoinha 5015](ender3v2/instalacao/hotend-extrusao.md#20-cooler-e-duto-de-ar-ventoinhas-silenciosas).

## Bridging (Pontes)

**Bridging** é a capacidade que a impressora tem de depositar material esticado entre dois pontos de apoio, sem suporte embaixo, atravessando um vão livre no ar.

Três variáveis controlam o sucesso de uma ponte:

1. **Temperatura do material** — relacionada à fluidez: material mais quente flui com menos resistência, mas também tem menos "força" para manter a forma esticada sem afundar no meio da ponte.
2. **Velocidade de deposição** — pontes geralmente são impressas mais rápido que o resto da peça, especificamente para que o material tenha menos tempo de amolecer/afundar antes de esfriar.
3. **Comprimento do vão livre** — quanto maior a distância a ser vencida sem apoio, mais difícil manter a ponte reta; vãos muito longos costumam precisar de suporte mesmo com configuração de bridging otimizada.

Uma quarta variável, na prática, é o **resfriamento**: com o duto de fábrica da Ender 3 V2, conte com pontes limpas de até ~20-30 mm em PLA (fan 100%) e use suporte acima disso; com um duto 5015 esse limite sobe bastante. Os números variam com filamento e ajuste — confira com um teste de pontes.

## Perfil de referência para a Ender 3 V2

Pontos de partida para o perfil "Creality Ender-3 V2" com a máquina de fábrica (hotend com PTFE, Bowden, bico de latão 0,4 mm, mesa de vidro). Refine com as calibrações do [guia mestre](07-calibracao-e-troubleshooting.md).

| Parâmetro | PLA | PETG | TPU 95A | ABS (com gabinete) |
| :--- | :--- | :--- | :--- | :--- |
| Bico | 195-210 ºC | 230-240 ºC | 220-230 ºC | 230-240 ºC |
| Mesa | 60 ºC | 70-80 ºC | 50-60 ºC | ~100 ºC |
| Altura de camada | 0,12-0,28 mm (0,2 padrão) | 0,2-0,28 mm | 0,2 mm | 0,2 mm |
| Velocidade de impressão | 50-60 mm/s | 40-50 mm/s | 15-25 mm/s | 40-50 mm/s |
| Primeira camada | 20 mm/s | 20 mm/s | 10-15 mm/s | 20 mm/s |
| Viagem (travel) | 150 mm/s | 150 mm/s | 100 mm/s | 150 mm/s |
| Retração | 5 mm a 45 mm/s | 4-6 mm a 40-45 mm/s | 0-2 mm a ~25 mm/s | 5 mm a 40-45 mm/s |
| Fan | 100% (após 1ª camada) | 30-50% | 50% | 0% |
| Adesão | Skirt | Skirt | Skirt | Brim 5-10 mm + cola |

* **Teto de temperatura**: não passe de ~240 ºC no bico de fábrica (o PTFE vai até o bico). Materiais acima disso estão em [Materiais e filamentos](03-materiais-filamentos.md) e exigem o [hotend all-metal](ender3v2/instalacao/hotend-extrusao.md#17-hotend-all-metal-micro-swiss-e-kits-creality).
* **Velocidade**: a V2 com Marlin de fábrica imprime com qualidade até ~60 mm/s; acima disso aparecem ghosting e sub-extrusão (o hotend de fábrica tem fluxo limitado). Velocidades maiores pedem Klipper + input shaping (veja o [Manual de Upgrade](ender3v2/manual-upgrade.md#10-klipper--input-shaping-velocidade)).
* **Eixo Z**: o fuso T8 da V2 fica mais regular com alturas de camada múltiplas de 0,04 mm (0,12 / 0,16 / 0,20 / 0,24 / 0,28) — confira o valor de passos/mm no seu firmware (normalmente 400 passos/mm).

## Onde ajustar cada coisa

| Quero mexer em... | Cura | PrusaSlicer | OrcaSlicer |
| :--- | :--- | :--- | :--- |
| Altura de camada | Quality > Layer Height | Print Settings > Layers and perimeters | Quality > Layer height |
| Nº de paredes | Walls > Wall Line Count | Perimeters | Strength > Walls |
| Preenchimento | Infill > Infill Density / Pattern | Infill > Fill density / pattern | Strength > Sparse infill |
| Temperatura do bico | Material > Printing Temperature | Filament Settings > Temperature | Filament > Nozzle temperature |
| Retração | Travel > Retraction | Printer Settings > Extruder (retraction) | Printer > Extruder/Retraction |
| Suportes | Support > Generate Support | Support material | Support |
| Adesão (skirt/brim/raft) | Build Plate Adhesion | Skirt and brim / Support material (raft) | Others > Skirt / Brim |

> Os caminhos acima são aproximados e mudam entre versões. As tabelas completas estão nos guias de cada slicer.

## Comparativo: Cura x PrusaSlicer x OrcaSlicer

Comparação geral (as três ferramentas evoluem rápido; confira as notas da versão que usar):

| Aspecto | Cura | PrusaSlicer | OrcaSlicer |
| :--- | :--- | :--- | :--- |
| Licença | Open source (LGPL) | Open source (AGPL) | Open source (AGPL), baseado em Bambu Studio/PrusaSlicer |
| Curva de aprendizado | Baixa no modo Recommended; Custom tem centenas de opções | Média; modos Simple/Advanced/Expert | Média; interface moderna com calibrações guiadas |
| Perfis de impressoras de terceiros | Muito amplos (Creality, Anycubic, etc.) | Amplos, foco em Prusa; importa perfis | Muito amplos (Creality, Bambu, Voron, Klipper, etc.) |
| Calibrações embutidas (temperatura, fluxo, PA, retração) | Não (usa plugins/scripts e modelos externos) | Poucas (modelos externos) | **Sim**, menu Calibration com torres e testes |
| Suportes | Normal e Tree (bom) | Normal e *Organic* (muito bom) | Normal e Tree (inclui "tree slim/strong/hybrid") |
| Pintura de suporte/costura | Support Blocker por modelo | Pintura de suporte e de seam | Pintura de suporte e de seam |
| Altura de camada variável manual | Não (apenas Adaptive Layers) | **Sim** (ferramenta de variable layer height) | Sim |
| Paredes (Arachne) | Sim (5.x) | Sim (2.6+) | Sim |
| Multi-material / troca de cor | Pause at height, dual extrusion | Multi-material (MMU) e pintura de cor | Multi-material, pintura de cor |
| Arc fitting / G2-G3 | Via ArcWelder externo | Sim (Arc Fitting) | Sim |
| Klipper (macros/pressure advance) | Via G-code manual | Boa integração | Boa integração (pressure advance e input shaping) |
| Envio para a impressora | OctoPrint/rede UltiMaker, SD | OctoPrint/Moonraker/Repetier | OctoPrint/Moonraker/Bambu |
| Pontos fortes | Facilidade, plugins, enorme base de tutoriais | Qualidade de parede/suporte orgânico, controle fino | Calibração guiada, velocidade, recursos modernos, perfis Klipper |
| Pontos fracos | Sem calibrações embutidas; menos controle de zonas | Interface menos amigável para iniciantes | Mudanças rápidas entre versões |

> **Recomendação**: comece no Cura (ou OrcaSlicer, se prefere calibração guiada) e **teste os três com o mesmo modelo e filamento**. Os perfis de uma ferramenta não migram automaticamente — os nomes das opções diferem, mas os conceitos deste guia (camada, parede, infill, retração, temperatura) se aplicam a todas.

## Próximos passos

* Escolha um slicer e siga o guia correspondente no [Apêndice — Slicers](apendice-slicers/README.md).
* Com a máquina rodando, calibre na ordem do [guia mestre de calibração](07-calibracao-e-troubleshooting.md).
