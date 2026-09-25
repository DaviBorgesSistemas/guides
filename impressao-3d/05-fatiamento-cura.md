# Dominando a Impressão 3D com Cura

O **Cura Ultimaker** é o slicer (fatiador) gratuito mais usado do mundo para impressão 3D FDM. Um slicer é o software responsável por transformar um modelo 3D (arquivo .STL, .OBJ, .3MF) em um conjunto de instruções de movimento e extrusão (G-code) que a impressora consegue executar camada por camada.

**Download e instalação**: https://ultimaker.com/software/ultimaker-cura/#links

## O Tripé da Impressão 3D

Toda impressão bem-sucedida depende do equilíbrio entre três frentes independentes — quando uma impressão sai errada, o primeiro passo de diagnóstico é identificar em qual das três o problema está:

1. **Configurações da impressora** (printer settings): dados físicos da sua máquina no Cura — volume de build, diâmetro do bico, se usa Bowden ou direct drive, offset dos eixos. Errar aqui faz a peça sequer caber ou o G-code gerado ser incompatível com a máquina.
2. **Configurações de fatiamento** (slicing/print settings): temperatura, velocidade, altura de camada, preenchimento (infill), suportes, adesão à mesa. É a frente onde a maior parte da calibração e ajuste fino acontece.
3. **Operação da máquina**: nivelamento físico da mesa, estado do bico, calibração dos motores (passos/mm), tensão das correias. Mesmo com o slicer perfeitamente configurado, uma máquina fora de calibração vai produzir peças ruins.

### Teste de impressão com configurações default

Antes de mexer em qualquer configuração avançada, é recomendado rodar um teste com as configurações padrão do Cura para o seu material, usando um modelo de teste conhecido:
[Thingiverse #50280](https://www.thingiverse.com/thing:50280)

Isso estabelece uma linha de base: se o resultado padrão já sai ruim, o problema provavelmente está na operação da máquina (item 3 acima), não nas configurações de fatiamento.

![Teste de impressão com configurações default do Cura](cura-teste-configuracoes-default.png)

> **Observação importante**: quanto menor a espessura de camada, melhor é a resolução (detalhamento) da peça — mas isso tem um custo direto em tempo de impressão, já que mais camadas finas significam mais passadas do bico para a mesma altura de peça.

## Trabalhando com Custom Settings (Configurações Personalizadas)

Modelo de teste sugerido para esta etapa: [Thingiverse #144668](https://www.thingiverse.com/thing:144668)

![Custom Settings no Cura](cura-custom-settings.png)

O Cura tem um modo de configurações "recomendadas" (simples, poucos controles) e um modo "custom" (centenas de parâmetros organizados em categorias — Quality, Shell, Infill, Material, Speed, Travel, Cooling, Support, Build Plate Adhesion, etc). Uma boa forma de aprender é fazer testes progressivos, mudando poucos parâmetros por vez para entender o efeito de cada um isoladamente.

### Exemplo de progressão de testes

**1ª Impressão** (testando preenchimento e temperatura básica)
* Infill > Infill Pattern: Triangles
* Material > Printing Temperature: 210 ºC
* Material > Build Plate Temperature: 60 ºC

**2ª Impressão** (adicionando paredes mais robustas e adesão)
* Walls > Wall Thickness: 1.6 mm
* Walls > Wall Line Count: 4
* Infill > Infill Density: 0.0 (sem preenchimento)
* Material > Printing Temperature: 210 ºC
* Material > Build Plate Temperature: 60 ºC
* Build Plate Adhesion > Skirt Line Count: 5

> **Observação**: peças decorativas não têm necessidade de preenchimento (Infill) — se a peça não vai sofrer carga estrutural nem precisa de resistência, imprimir com 0% de infill (casca oca) economiza tempo e material sem prejudicar a aparência.

**Skirt**: uma linha (ou várias) de contorno impressa ao redor da peça, sem tocá-la, antes de começar a impressão real. Serve para **estabilizar a uniformidade do fluxo** de material — garante que o bico já esteja extrudando de forma consistente (sem bolhas de ar ou fluxo irregular) antes de começar a peça de verdade.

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

### Vasos e peças ocas (Spiralize)

Modelos de teste: **Twisted 6-sided Vase Basic** — [Thingiverse #18672](https://www.thingiverse.com/thing:18672) e [Thingiverse #763726](https://www.thingiverse.com/thing:763726)

Para transformar uma peça sólida em um vaso (parede única, oco, sem costura visível entre camadas), o Cura tem o modo **Spiralize**:

`Special Modes > Spiralize Outer Contour`

Nesse modo, o eixo Z sobe continuamente em espiral enquanto o bico desenha o contorno externo, ao invés de completar cada camada e "pular" para a próxima — o resultado é uma peça de parede única sem a linha de costura (Z-seam) visível, típica de "vaso mode".

## Suportes (Supports)

Modelo de teste: **Support Test** — [Thingiverse #3727309](https://www.thingiverse.com/thing:3727309)

Os suportes servem para sustentar a área de impressão que fica **em um vão** (overhang muito inclinado ou ponte muito longa) — sem eles, o material seria depositado no ar e cairia ou deformaria.

### Retração

A **retração** é o movimento do extrusor puxando o filamento de volta (para trás) durante deslocamentos onde o bico não deve depositar material (viagens entre partes da peça, ou entre peças diferentes). A máquina puxa e depois empurra o material de volta ao chegar no próximo ponto de impressão.

* **Sem retração adequada**: o material continua vazando levemente do bico durante o deslocamento (porque ainda está sob pressão), criando fios finos indesejados entre as partes da peça — conhecido como **stringing** ("teias de aranha" de plástico).
* **Quanto mais fluido o material** (maior temperatura, material com baixa viscosidade), **maior a chance de ter esses fios (streams/stringing)** — porque o material escapa do bico com mais facilidade mesmo sob retração.

Exemplo de configuração usada como referência: camada de 0.2mm, 203 ºC, 5mm de distância de retração, velocidade de retração conforme perfil da impressora.

## Adesão da Mesa (Build Plate Adhesion)

Três estratégias built-in do Cura para melhorar a fixação da primeira camada na mesa, cada uma com um propósito diferente:

* **Skirt**: não contribui diretamente para a adesão da peça em si, mas prepara o fluxo do bico (purga a extrusão) antes de começar a peça de verdade — como visto na seção de Custom Settings acima.

* **Brim**: uma área plana e fina impressa junto à base do objeto, conectada a ela (diferente do skirt, que não toca a peça). Aumenta a área de contato com a mesa, o que **diminui a probabilidade de empenamento (warping)** — muito útil em peças altas e estreitas, ou em materiais propensos a empenar como ABS.

* **Raft**: cria uma plataforma intermediária inteira entre a mesa e a peça, com uma grande área de contato. É a opção mais "forte" de adesão, útil para peças com base muito pequena ou irregular, mas gasta mais material e deixa uma textura na base da peça (que precisa depois ser removida/lixada).

## Imprimindo Peças Detalhadas

Peças de referência usadas como exemplo:
* **Zombie Hunter** — https://cults3d.com/en/3d-model/art/zombiehunter2016
* **Ulvheim Tavern** — https://www.printables.com/model/158295-ulvheim-tavern

Configurações de referência para peças com alto nível de detalhe (miniaturas, esculturas, dioramas):

* Layer Height: 0.1 mm (camada bem fina para máximo detalhamento)
* Wall Line Count: 3
* Infill: 20%
* Print Speed: 40 mm/s (mais lento que o padrão, para dar tempo do material resfriar e manter a forma dos detalhes)
* Retraction Speed: 25 mm/s
* Printing Temperature: 205 ºC
* Build Plate Temperature: 64 ºC

## Imprimindo Peças Pequenas

Modelo de teste: **3D Hubs Marvin** — https://www.thingiverse.com/thing:215703

Peças pequenas têm uma particularidade térmica: como cada camada é impressa muito rapidamente (pouca área para percorrer), a camada anterior não tem tempo suficiente de esfriar antes que a próxima seja depositada em cima — isso pode causar deformação por acúmulo de calor.

Duas estratégias para lidar com isso:
1. **Usar temperaturas menores** que o normal para o material, reduzindo o calor total acumulado na peça.
2. **Imprimir mais de uma peça ao mesmo tempo**, posicionadas lado a lado — isso dá tempo do filamento esfriar durante o deslocamento do bico entre uma peça e outra antes de voltar à mesma peça.

## Imprimindo Múltiplas Peças

`Special Modes > Print Sequence`

* **All at Once** (tudo de uma vez): todas as peças da mesa são impressas simultaneamente, camada por camada, alternando entre elas. Permite posicionar as peças mais próximas umas das outras. Desvantagens: usa mais retração (o bico viaja entre peças constantemente) e, se der um erro de impressão em qualquer ponto, **todas as peças da mesa são perdidas juntas**.

* **One at a Time** (uma de cada vez): cada peça é impressa por completo antes de começar a próxima. Vantagem: se uma peça falhar, as outras não são afetadas. Limitação: a altura máxima das peças fica restrita pela altura do cabeçote/estrutura da impressora (para não colidir com peças já impressas ao se mover para a próxima).

## Peças com Múltiplas Configurações (Per Model Settings)

No menu lateral esquerdo do Cura, o menu **Per Model Settings** permite aplicar configurações diferentes a partes específicas de uma mesma peça ou a peças individuais dentro da mesma mesa de impressão:

* **Mesh Type**: define o papel de um modelo/submodelo específico (normal, suporte, modificador de infill, etc.).
* **Print as Support**: converte um modelo específico em suporte manual (você desenha exatamente onde quer o suporte, ao invés de deixar o algoritmo automático decidir).
* **Modify Settings for Overlaps**: permite sobrepor um segundo modelo sobre parte de outro para alterar localmente configurações de impressão (ex.: infill mais denso só numa região específica).
* **Don't Support Overlaps**: evita que suportes automáticos sejam gerados nas áreas onde dois modelos se sobrepõem intencionalmente.

## Plugins Úteis

O Cura tem um marketplace de plugins que estendem suas funcionalidades:

* **Cylindric Custom Support**: gera suportes cilíndricos customizados, mais fáceis de remover que os suportes padrão em certas geometrias.
* **Calibration Shapes**: biblioteca de modelos prontos para testes de calibração (temperatura, retração, tolerância dimensional).
* **Settings Guide**: adiciona explicações contextuais para cada configuração diretamente na interface do Cura.
* **TabAntiWarping**: adiciona "abas" (tabs) ao redor do perímetro da peça para ajudar a combater empenamento, similar em propósito ao Brim mas com abordagem diferente.

## Adaptive Layers (Camadas Adaptativas)

Modelo de teste: **Chess Set — Print Friendly** — https://www.thingiverse.com/thing:378322

`Experimental > Use Adaptive Layers`

Em vez de usar uma única altura de camada fixa do início ao fim, o Cura ajusta automaticamente a espessura de camada conforme a geometria em cada altura Z — usando camadas mais finas em regiões com mais detalhe/curvatura e camadas mais grossas em regiões retas, otimizando o equilíbrio entre qualidade e tempo de impressão.

* **Adaptive Layer Maximum Variation**: define o quanto a altura de camada pode variar para cima e para baixo em relação ao valor base configurado.
* **Adaptive Layer Variation Step Size**: define o "degrau" (intervalo) de variação entre uma altura de camada e outra — passos menores dão transições mais suaves entre regiões de camada fina e grossa.

## Bridging (Pontes)

**Bridging** é a capacidade que a impressora tem de depositar material esticado entre dois pontos de apoio, sem suporte embaixo, atravessando um vão livre no ar.

Três variáveis controlam o sucesso de uma ponte:

1. **Temperatura do material** — relacionada à fluidez: material mais quente flui com menos resistência, mas também tem menos "força" para manter a forma esticada sem afundar no meio da ponte.
2. **Velocidade de deposição** — pontes geralmente são impressas mais rápido que o resto da peça, especificamente para que o material tenha menos tempo de amolecer/afundar antes de esfriar.
3. **Comprimento do vão livre** — quanto maior a distância a ser vencida sem apoio, mais difícil manter a ponte reta; vãos muito longos costumam precisar de suporte mesmo com configuração de bridging otimizada.

## Planejando e Otimizando a Impressão

Modelo de exemplo: **Mustang Shelby GT500 Miniature Car** — https://www.thingiverse.com/thing:4709589

Ao planejar uma impressão de peça complexa (com suportes, múltiplos ângulos e necessidade de otimizar tempo/material), vale considerar o conjunto completo de parâmetros de forma orquestrada, não isolada:

* Layer Height: 0.12 mm — utilizar a mesa da melhor maneira possível, equilibrando detalhamento com tempo total.
* Wall Line Count: 4
* Top Layers: 7
* Generate Support: True
* Support Overhang Angle: 61° (ângulo a partir do qual o slicer considera que uma superfície precisa de suporte)
* Support Infill Line Directions: [45] (ângulo das linhas internas do suporte)
* Support Wall Line Count: 0 (suporte sem parede sólida — mais fácil de remover)
* Gradual Support Infill Steps: 3
* Gradual Support Infill Step Height: 5 mm
* Gradual Infill Steps: 3
* Gradual Infill Step Height: 3 mm

O uso de **infill gradual** (tanto na peça quanto no suporte) é uma técnica de otimização: densidade de preenchimento maior perto do topo (onde há mais carga/necessidade de suporte para camadas superiores) e menor densidade nas camadas inferiores — economizando material e tempo sem sacrificar a integridade estrutural onde ela realmente importa.
