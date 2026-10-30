# Cura — Configurações Custom, Categoria por Categoria

> Parte do guia [guia do Cura](README.md). Referência das categorias do modo **Custom** com o **nome da opção em inglês**, o que faz e **valores típicos** para **Ender 3 V2, bico 0.4 mm, camada 0.2 mm**.

> **Leia isto antes**: os valores abaixo são **pontos de partida**, não verdades absolutas. Variam conforme marca/cor do filamento, umidade, estado do bico, hotend (PTFE x all-metal), extrusor (Bowden x direct drive) e firmware. Sempre confirme com testes ([Técnicas avançadas e calibração](tecnicas-avancadas-e-calibracao.md)). Onde a faixa é larga, é porque ela realmente varia. Alguns nomes mudam levemente entre versões 4.x e 5.x — use a busca do Cura.

## Índice

1. [Tabela rápida de valores por material](#1-tabela-rápida-de-valores-por-material)
2. [Quality](#2-quality)
3. [Walls (Shell / Paredes)](#3-walls-shell--paredes)
4. [Top/Bottom](#4-topbottom)
5. [Infill e todos os padrões](#5-infill)
6. [Material](#6-material)
7. [Speed](#7-speed)
8. [Travel](#8-travel)
9. [Cooling](#9-cooling)
10. [Support](#10-support)
11. [Build Plate Adhesion](#11-build-plate-adhesion)
12. [Dual Extrusion](#12-dual-extrusion)
13. [Mesh Fixes](#13-mesh-fixes)
14. [Special Modes](#14-special-modes)
15. [Experimental](#15-experimental)

---

## 1. Tabela rápida de valores por material

Ender 3 V2 de fábrica (Bowden, hotend com tubo PTFE até o bico), bico 0.4 mm, camada 0.2 mm. **Faixas**, não valores fixos.

| Parâmetro | PLA | PETG | ABS | TPU (95A) |
| :--- | :--- | :--- | :--- | :--- |
| Printing Temperature | 195-215 ºC | 225-240 ºC | 230-240 ºC (acima só com all-metal) | 210-230 ºC |
| Build Plate Temperature | 55-65 ºC | 70-85 ºC | 90-100 ºC (máximo prático da mesa da V2) | 30-60 ºC |
| Print Speed | 40-60 mm/s | 35-50 mm/s | 40-55 mm/s | 15-30 mm/s |
| Outer Wall Speed | 25-40 mm/s | 25-35 mm/s | 25-40 mm/s | 15-25 mm/s |
| Travel Speed | 120-150 mm/s | 100-150 mm/s | 120-150 mm/s | 100-150 mm/s |
| Initial Layer Speed | 15-25 mm/s | 15-25 mm/s | 15-25 mm/s | 10-20 mm/s |
| Retraction Distance (Bowden) | 4-6 mm | 4-7 mm | 4-6 mm | 0-2 mm (desligar se possível) |
| Retraction Distance (Direct Drive, só após upgrade) | 0.5-2 mm | 0.8-3 mm | 0.5-2 mm | 0.5-2 mm |
| Retraction Speed | 40-50 mm/s | 35-45 mm/s | 40-50 mm/s | 10-25 mm/s |
| Fan Speed | 100% (off na 1ª camada) | 30-60% | 0-20% (ou off) | 50-100% |
| Flow | 95-100% | 93-100% | 95-100% | 95-105% |
| Adesão típica | Skirt/Brim | Skirt/Brim | **Brim** (+ enclosure, que a V2 não tem de fábrica) | Skirt |

> **Cuidado — PTFE no hotend**: o tubo PTFE interno do hotend original da Ender 3 V2 começa a degradar a partir de ~240 ºC e libera gases tóxicos em temperaturas altas. Para **ABS acima de ~240 ºC, PC, Nylon e TPU a quente**, troque por hotend **all-metal** ([manual de upgrade](../../ender3v2/manual-upgrade.md#4-prioridade-3--hotend-all-metal)). ABS exige também ambiente ventilado e, de preferência, **enclosure**.

> **TPU em Bowden**: é possível, mas difícil. Velocidades baixas, retração mínima e **Direct Drive** fazem toda a diferença ([manual de upgrade](../../ender3v2/manual-upgrade.md#5-prioridade-4--extrusora-direct-drive)). Detalhes de cada material em [03-materiais-filamentos.md](../../03-materiais-filamentos.md).

---

## 2. Quality

| Opção (inglês) | O que faz | Valores típicos |
| :--- | :--- | :--- |
| **Layer Height** | Espessura de cada camada. Define resolução vertical e tempo. | 0.12 (detalhe), **0.2 (padrão)**, 0.28 (rascunho). Máximo ≈ 75% do bico (0.3 mm em 0.4). |
| **Initial Layer Height** | Altura da 1ª camada. Mais grossa = mais tolerante a mesa imperfeita e mais aderência. | 0.2-0.3 mm (0.28 com camada 0.2). |
| **Line Width** | Largura base das linhas extrudadas. | Igual ao bico (0.4) até 1.2× (0.48). |
| **Wall Line Width / Outer Wall Line Width / Inner Wall(s) Line Width** | Largura das linhas das paredes. | Outer: 0.38-0.4 (melhor precisão); Inner: 0.4-0.48 (mais resistência/velocidade). |
| **Top/Bottom Line Width** | Largura das linhas de topo/base. | 0.4-0.45 mm. |
| **Infill Line Width** | Largura da linha de infill. Maior = infill mais rápido e forte. | 0.45-0.6 mm (até 1.5× do bico). |
| **Skirt/Brim Line Width** | Largura do skirt/brim. | 0.4 mm. |
| **Support Line Width / Support Interface Line Width** | Largura do suporte. | 0.35-0.45 mm. |
| **Initial Layer Line Width** | % da largura na 1ª camada. Maior = esmaga mais, melhor adesão. | 100-120%. |

* **Regra de largura**: largura de linha ≈ 1.0-1.2× o diâmetro do bico (tabela no [guia principal](../../05-fatiamento.md#dimensionamento-de-shell-casca-em-relação-ao-bico)). Linhas muito mais estreitas que o bico causam sub-extrusão aparente; muito largas, "gordura" e perda de detalhe.
* **Camadas "mágicas"**: o eixo Z da Ender 3 V2 usa fuso com passo de 8 mm e motor de 200 passos (1.8º); alturas múltiplas de 0.04 mm (0.08, 0.12, 0.16, 0.2, 0.24, 0.28) correspondem a passos completos do motor (0.04 mm = 1 passo completo com fuso T8 de 8 mm de avanço e motor de 200 passos/volta) e evitam pequenas irregularidades em Z. Confira o fuso da sua máquina.
* **Camada x bico**: quanto menor a camada, mais detalhe e **mais tempo**; mais grossa = mais forte entre camadas (maior área de fusão) e mais rápida, mas com degraus visíveis.

---

## 3. Walls (Shell / Paredes)

| Opção (inglês) | O que faz | Valores típicos |
| :--- | :--- | :--- |
| **Wall Thickness** | Espessura total das paredes (mm). Define `Wall Line Count` se este não for alterado. | 0.8-1.6 mm (2-4 linhas). |
| **Wall Line Count** | Número de linhas de parede. | **2** (decorativo), **3** (padrão resistente), 4+ (funcional; mais barato que infill alto). |
| **Outer Wall Wipe Distance** | Movimento de "limpeza" ao fim da parede externa, escondendo o fim da linha dentro da peça e reduzindo a marca da costura. | 0.0-0.2 mm (padrão do Cura costuma ser 0.0 em perfis de Ender). |
| **Top Surface Skin Layers** | Nº de camadas do topo tratadas como "superfície superior" com configurações próprias (ironing/linha, etc.). | 1-2. |
| **Print Thin Walls** | Imprime paredes mais finas que a largura de linha em vez de ignorá-las. | Ligar só para modelos com detalhes muito finos. |
| **Fill Gaps Between Walls** | Preenche vãos entre paredes (Everywhere / Nowhere). | Everywhere (padrão). |
| **Filter Out Tiny Gaps** | Remove vãos tão pequenos que o preenchimento é irrelevante. | Ligado. |
| **Horizontal Expansion** | **Compensação de tolerância** X/Y: expande (+) ou contrai (-) o contorno da peça. | 0 a -0.2 mm. Use negativo se encaixes saem apertados. Peças que "inflam" (excesso de fluxo) pedem calibração de Flow, não expansão. |
| **Initial Layer Horizontal Expansion** | Igual, só na 1ª camada. Combate **elephant foot**. | -0.1 a -0.3 mm. |
| **Hole Horizontal Expansion** | Compensa furos (furos tendem a sair menores que o projeto). | +0.1 a +0.2 mm (testar!). |
| **Z Seam Alignment** | Onde começa/termina cada camada (a costura). | Sharpest Corner / User Specified / Shortest / Random (ver [Técnicas avançadas e calibração](tecnicas-avancadas-e-calibracao.md#z-seam-costura)). |
| **Seam Corner Preference** | Se a costura prefere esconder ou expor cantos. | Smart Hiding (padrão); Hide Seam para esconder. |
| **Outer Before Inner Walls** | Imprime a parede externa antes da interna. | Desligado (padrão: interna primeiro, mais precisão externa e melhor adesão entre paredes). Ligar melhora overhangs em alguns casos. |
| **Alternate Extra Wall** | Alterna uma parede extra a cada camada para melhorar o preenchimento entre paredes e infill. | Desligado, ou ligado com infill baixo. |
| **Compensate Wall Overlaps** | Reduz o fluxo onde as paredes se sobrepõem (evita excesso). | Ligado (padrão). |
| **Optimize Wall Printing Order** | Reduz retrações/viagens e melhora ordem (útil com muitas ilhas). | Ligado em peças complexas; cuide com tempo de pré-processamento. |

### Arachne (Cura 5.x)

A partir do Cura 5.0 o mecanismo de paredes usa **variable line width** (Arachne): em vez de preencher espaços com gaps ou sobras, as linhas se ajustam em largura para fechar paredes finas/cônicas. Opções relacionadas:

* **Wall Transition Length**, **Wall Transitioning Threshold Angle**, **Wall Distribution Count**, **Minimum Odd Wall Line Width**, **Minimum Even Wall Line Width**.
* Para peças mecânicas com dimensões exatas, alguns usuários preferem manter largura de linha fixa; se notar variação de espessura indesejada em paredes, reduza o *Wall Transitioning Threshold Angle* ou aumente os mínimos de largura. Em caso de dúvida, mantenha os padrões.

> **Dica**: paredes, e não infill, são o maior contribuinte para resistência de peças funcionais. 4 paredes + infill 20% costuma ser mais forte e mais barato que 2 paredes + infill 50%.

---

## 4. Top/Bottom

| Opção (inglês) | O que faz | Valores típicos |
| :--- | :--- | :--- |
| **Top/Bottom Thickness** | Espessura total de topo + base. | 0.8-1.2 mm. |
| **Top Thickness / Top Layers** | Espessura/nº de camadas do topo. | 0.8-1.2 mm (**5-6 camadas de 0.2 mm; 7+ com infill baixo**). |
| **Bottom Thickness / Bottom Layers** | Espessura/nº de camadas da base. | 0.6-0.8 mm (3-4 camadas de 0.2). |
| **Initial Bottom Layers** | Camadas de base extras na primeira parte. | Padrão. |
| **Top/Bottom Pattern** | Padrão do topo/base: **Lines**, **Concentric**, **ZigZag**. | **Lines** (padrão, mais rápido); Concentric para superfícies redondas visíveis; ZigZag reduz viagens. |
| **Top/Bottom Line Directions** | Ângulos das linhas de topo/base (lista). | [45, 135] (padrão). |
| **Monotonic Top/Bottom Order** | Linhas do topo impressas sempre na mesma direção, para acabamento uniforme. | Ligar para topo bonito (custa tempo). |
| **Top Surface Skin Layers / Extra Skin Wall Count** | Camadas e linhas extras de skin. | Padrão. |
| **Skin Overlap Percentage** | Sobreposição do skin com as paredes. | 5-15% (padrão ~5-10%). |
| **Skin Removal Width / Skin Expand Distance** | Controle fino de skin em paredes finas. | Padrão. |
| **Enable Ironing** | Passa o bico com pouco fluxo sobre o topo para alisar. | Ver [Técnicas avançadas e calibração](tecnicas-avancadas-e-calibracao.md#ironing). |

* **Topo com buracos / "pillowing"** (almofadas): aumente `Top Layers`, aumente `Infill Density`, use ventilador 100% (PLA) ou use padrão de infill com menos vãos (Cubic/Gyroid em vez de Lines).
* Topos exigem camadas suficientes para **fechar a malha do infill**: com infill de 10-15%, use pelo menos 6-7 camadas de 0.2 mm para topo fechado.

---

## 5. Infill

| Opção (inglês) | O que faz | Valores típicos |
| :--- | :--- | :--- |
| **Infill Density** | Percentual de preenchimento. | 0% (decorativo), 10-15% (padrão), 20-30% (funcional), 50%+ (alta carga), 100% (pequenos, inserts). |
| **Infill Line Distance** | Distância entre linhas (calculada a partir da densidade). | Automático. |
| **Infill Pattern** | Padrão do preenchimento (ver tabela abaixo). | Grid, Triangles, Cubic, Gyroid, Lightning... |
| **Connect Infill Lines** | Conecta as pontas das linhas de infill (menos retrações). | Ligado para padrões em linha (Grid, Lines). |
| **Connect Infill Polygons** | Liga polígonos de infill (padrões como Concentric). | Ligado. |
| **Infill Line Directions** | Ângulos das linhas de infill. | Padrão. |
| **Infill X/Y Offset** | Desloca o padrão de infill. | 0. |
| **Infill Overlap Percentage** | Sobreposição infill-paredes. Aumenta a adesão infill-parede. | 10-30%. |
| **Infill Wipe Distance** | Limpeza ao fim de cada linha de infill (anti-zit nas paredes). | 0.1 mm. |
| **Infill Layer Thickness** | Camada de infill mais grossa que a camada da peça (múltiplo da altura base). | 2× a altura (0.4 com camada 0.2). Economiza tempo sem mudar a aparência. |
| **Gradual Infill Steps / Gradual Infill Step Height** | Aumenta a densidade perto do topo. | 2-3 passos de 2-5 mm. |
| **Infill Before Walls** | Imprime o infill antes das paredes. | Desligado (padrão). |
| **Minimum Infill Area** | Evita infill em áreas pequenas. | 0 mm². |
| **Infill Support** | Gera infill só onde há overhang a sustentar. | Útil em alguns casos (infill baixo + overhang). |

### Padrões de infill (Infill Pattern) e quando usar

| Padrão | Características | Quando usar |
| :--- | :--- | :--- |
| **Grid** | Linhas cruzadas em 2 direções; simples, rápido. | Uso geral, infill médio. Cruzamentos geram leve "ponto" de excesso. |
| **Lines** | Linhas paralelas alternando 90º por camada. | Peças rápidas e simples. Fraco no eixo perpendicular às linhas. |
| **Triangles** | Triângulos em 3 direções; resistente em todas as direções. | Peças que sofrem cargas laterais; mais lento que Lines/Grid. |
| **Tri-Hexagon** | Misto de triângulos e hexágonos. | Boa relação resistência/material em peças funcionais. |
| **Cubic** | Cubos que se cruzam em 3D; resistência em 3 eixos. | **Excelente uso geral** para peças funcionais; consome pouco material. |
| **Cubic Subdivision** | Cubic com densidade variável (mais denso nas bordas, menos no centro). | Economia de material em peças grandes. |
| **Octet** | Estrutura 3D de octaedros. | Peças funcionais pesadas; resistência homogênea. |
| **Quarter Cubic** | Variante do cubic em quartos de cubo. | Peças funcionais/engenharia. |
| **Concentric** | Contornos concêntricos que acompanham as paredes. | Peças **flexíveis (TPU)**; objetos redondos. Conecta com as paredes. |
| **Zig Zag** | Linhas contínuas em ziguezague. | Peças rápidas com menos retração. |
| **Cross** | Padrão cruzado de ondas 2D (fractal). | **Flexíveis (TPU)** — mais maleabilidade em vez de rigidez. |
| **Cross 3D** | Versão 3D do Cross. | Flexíveis com maior controle da maleabilidade. |
| **Gyroid** | Superfície matemática ondulada e contínua, isotrópica. | Ótima resistência/peso; bom para **peças de resina/ocas** (permite escoar líquido) e quando se quer infill mais silencioso; uso geral. Tempo de fatiamento maior. |
| **Lightning** | Estrutura em árvore que só suporta os topos; muito pouco material. | **Peças decorativas** que precisam de topo fechado; não use em peças funcionais. |

> **Infill como suporte interno** (já mencionado no guia principal): densidade/padrão determinam o quanto o topo é sustentado; padrões em que as linhas se afastam bastante (Lines, Lightning) pedem mais camadas de topo.

> **Resistência real**: a resistência da peça é dominada por **paredes + orientação**. Não é raro que infill acima de 40% dê ganho muito pequeno. Densidades acima de 50% só fazem sentido em peças pequenas ou com furos de fixação (para isso, melhor um modificador local — [Instalação e configuração](instalacao-e-configuracao.md#10-modificadores-e-configurações-por-modelo)).

---

## 6. Material

| Opção (inglês) | O que faz | Valores típicos |
| :--- | :--- | :--- |
| **Default Printing Temperature** | Temperatura "base" do perfil, usada como referência para outras. | Ver tabela do item 1. |
| **Printing Temperature** | Temperatura do bico. | Ver tabela do item 1. |
| **Printing Temperature Initial Layer** | Temperatura na 1ª camada. | +0 a +5 ºC sobre a normal (ajuda adesão). |
| **Initial Printing Temperature / Final Printing Temperature** | Temperatura nas pausas curtas/rampas (afeta o aquecimento antecipado). | Padrão. |
| **Build Plate Temperature** | Temperatura da mesa. | Ver tabela do item 1. |
| **Build Plate Temperature Initial Layer** | Mesa na 1ª camada. | +0 a +5 ºC (ABS/PETG frequentemente igual). |
| **Diameter** | Diâmetro do filamento. | 1.75 mm (meça com paquímetro em 3-4 pontos; médias de 1.72-1.76 são normais). |
| **Flow** | Multiplicador de extrusão (%). | 95-100% (PLA); ajuste fino por cubo de calibração. |
| **Initial Layer Flow** | Fluxo só na 1ª camada. | 100-105%. |
| **Standby Temperature** | Temperatura de espera do outro extrusor (dual). | Padrão. |
| **Adhesion Tendency / Surface Energy** | Controle usado em perfis automáticos. | Padrão. |
| **Shrinkage Percentage** | Compensa a contração do material (escala o modelo). | ABS 0.3-0.8%; PLA/PETG ~0 (padrão 100). Só mude se medir erro dimensional sistemático. |

### Temperatura x camada x velocidade (resumo)

Mais fluxo volumétrico = mais calor. O **fluxo volumétrico** = velocidade × largura de linha × altura de camada. Exemplo: 50 mm/s × 0.4 × 0.2 = 4 mm³/s. A maioria dos hotends de fábrica da Ender 3 V2 mantém qualidade até ~8-10 mm³/s em PLA; PETG e ABS têm limite menor. Ao ultrapassar o limite, aparecem sub-extrusão e estalos do extrusor.

> **Dica**: a **torre de temperatura** (veja [Técnicas avançadas e calibração](tecnicas-avancadas-e-calibracao.md#torre-de-temperatura)) é a forma de achar a melhor temperatura do **seu** rolo; a faixa impressa na caixa do filamento é só orientação.

---

## 7. Speed

| Opção (inglês) | O que faz | Valores típicos |
| :--- | :--- | :--- |
| **Print Speed** | Velocidade global de impressão. | 40-60 mm/s. |
| **Infill Speed** | Velocidade do infill. | = Print Speed ou até 1.2× (infill não aparece). |
| **Wall Speed / Outer Wall Speed / Inner Wall Speed** | Velocidade das paredes. | Outer: 20-40 (mais lento = melhor acabamento). Inner: 30-60. |
| **Top/Bottom Speed** | Velocidade das camadas de topo/base. | 20-40 mm/s (topo mais lento = superfície melhor). |
| **Support Speed / Support Infill Speed / Support Interface Speed** | Velocidade dos suportes. | Infill do suporte 40-60; interface 20-30 mm/s. |
| **Travel Speed** | Velocidade de viagem (sem extrudar). | 120-180 mm/s (limitada pelo firmware/mecânica). |
| **Initial Layer Speed** | Velocidade da 1ª camada. | 15-25 mm/s. |
| **Initial Layer Print Speed / Initial Layer Travel Speed** | Sub-opções da 1ª camada. | 20 / 60-100 mm/s. |
| **Skirt/Brim Speed** | Velocidade do skirt/brim. | = Initial Layer Speed. |
| **Maximum Z Speed** | Limita a velocidade do eixo Z. | 0 (sem limite) ou 5-10 mm/s se Z ruidoso. |
| **Number of Slower Layers** | Camadas iniciais com rampa de velocidade até a velocidade normal. | 2-3. |
| **Equalize Filament Flow** | Ajusta velocidade para igualar o fluxo entre larguras de linha diferentes. | Desligado (ou ligado para tentar uniformidade). |
| **Enable Acceleration Control / Print Acceleration / Travel Acceleration** | Aceleração por tipo de movimento. | Ender 3 V2 stock (Marlin): 500-1000 mm/s². Outer wall menor (300-500). |
| **Enable Jerk Control / Jerk (X/Y)** | Jerk (variação instantânea de velocidade). | 8-10 mm/s (Marlin clássico; evite acima de ~10-15). |

> **Cuidado**: o Cura só envia aceleração/jerk ao firmware se `Enable Acceleration Control` / `Enable Jerk Control` estiverem **ligados**. Na V2 com Marlin de fábrica, deixar ambos desligados usa os valores gravados na placa (veja com `M503`). Em Klipper (só após upgrade), aceleração é limitada em `printer.cfg` (e jerk não existe: usa `square_corner_velocity`). Veja [Técnicas avançadas e calibração](tecnicas-avancadas-e-calibracao.md#velocidade-aceleração-e-jerk).

> **Dica**: reduzir **só a velocidade da parede externa** (e topo) melhora muito o visual com pouca perda de tempo, porque o infill concentra o volume de impressão.

---

## 8. Travel

| Opção (inglês) | O que faz | Valores típicos |
| :--- | :--- | :--- |
| **Enable Retraction** | Liga a retração. | Ligado (TPU em Bowden: desligar/reduzir). |
| **Retract at Layer Change** | Retrai ao trocar de camada. | Ligado se a costura tem *blobs*. |
| **Retraction Distance** | Distância que o filamento recua. | Ender 3 V2 (Bowden): 4-6 mm (PETG até 7); Direct drive (só após upgrade): 0.5-2 mm. |
| **Retraction Speed / Retraction Retract Speed / Retraction Prime Speed** | Velocidade de recuo/avanço. | 40-50 mm/s (Bowden da V2); 25-40 (DD). TPU: 10-25. |
| **Retraction Extra Prime Amount** | Material extra ao voltar (compensa vazamento). | 0 mm³ (padrão); 0.05-0.2 se falhar o início da linha. |
| **Retraction Minimum Travel** | Viagem mínima para retrair. | 0.8-1.5 mm. |
| **Maximum Retraction Count** / **Minimum Extrusion Distance Window** | Limita nº de retrações numa janela (evita "moer" o filamento). | 10-20 retrações por janela de 4-10 mm. |
| **Limit Support Retractions** | Menos retração entre suportes. | Ligado. |
| **Combing Mode** | Viaja dentro da peça (evita cruzar paredes/superfície). | Off, **All**, No Skin, Within Infill. Veja detalhes em [Técnicas avançadas e calibração](tecnicas-avancadas-e-calibracao.md#combing). |
| **Max Comb Distance With No Retract** | Distância de combing sem retrair. | 0 (sempre retrai) a 30 mm. |
| **Retract Before Outer Wall** | Retrai antes da parede externa. | Padrão. |
| **Avoid Printed Parts When Traveling** | Contorna partes já impressas. | Ligado em peças separadas. |
| **Avoid Supports When Traveling** | Evita suportes. | Padrão. |
| **Travel Avoid Distance** | Distância mínima das partes. | 0.625-1 mm. |
| **Layer Start X / Y** | Posição de início de cada camada (para esconder inícios). | Padrão. |
| **Z Hop When Retracted** | Sobe o eixo Z ao viajar (evita arrastar o bico sobre a peça). | Ligado em PETG/TPU; **desligado** se não necessário (cria blobs/diminui velocidade). |
| **Z Hop Height** | Quanto sobe. | 0.2-0.6 mm. |
| **Z Hop Only Over Printed Parts** | Só levanta sobre peças. | Opcional. |
| **Z Hop Speed** | Velocidade do Z hop. | 5-10 mm/s. |

Tudo sobre retração (calibração, Bowden x DD) em [Técnicas avançadas e calibração](tecnicas-avancadas-e-calibracao.md#retração).

---

## 9. Cooling

| Opção (inglês) | O que faz | Valores típicos |
| :--- | :--- | :--- |
| **Enable Print Cooling** | Liga o controle de ventoinha de peça. | Ligado. |
| **Fan Speed / Regular Fan Speed** | Velocidade normal da ventoinha de peça. | PLA 100%, PETG 30-60%, ABS 0-20%, TPU 50-100%. |
| **Maximum Fan Speed** | Máximo para camadas curtas. | 100% (PLA). |
| **Regular/Maximum Fan Speed Threshold** | Tempo de camada de transição da regular→máxima. | 10 s (padrão aprox.). |
| **Initial Fan Speed** | Velocidade na 1ª camada. | 0% (melhor adesão). |
| **Regular Fan Speed at Height / at Layer** | A partir de onde a ventoinha aumenta. | Camada 2-3 (0.4-0.6 mm). |
| **Minimum Layer Time** | Tempo mínimo por camada; abaixo disso, o Cura reduz a velocidade. | 5-10 s (PLA 8-10). |
| **Minimum Speed** | Piso da velocidade mínima aplicada acima. | 10 mm/s. |
| **Lift Head** | Levanta o bico se mesmo na velocidade mínima não atingir o tempo mínimo. | Desligado, exceto para peças minúsculas. |

Detalhes e estratégia por camada em [Técnicas avançadas e calibração](tecnicas-avancadas-e-calibracao.md#cooling-por-camada).

---

## 10. Support

| Opção (inglês) | O que faz | Valores típicos |
| :--- | :--- | :--- |
| **Generate Support** | Liga suportes. | Ligado quando necessário. |
| **Support Structure** | **Normal** (colunas retas) ou **Tree** (árvores). | Tree para orgânicos/miniaturas; Normal para peças mecânicas planas. |
| **Support Placement** | **Touching Buildplate** ou **Everywhere**. | Touching Buildplate economiza e evita marcas na peça. |
| **Support Overhang Angle** | Ângulo a partir do qual gera suporte (0º = vertical). Menor ângulo = mais suportes. | 45-60º. |
| **Support Pattern** | Lines, Grid, Triangles, Concentric, ZigZag, Cross, Gyroid. | **Zig Zag / Lines** (fácil remover); Grid mais firme. |
| **Support Density** | Percentual do suporte. | 10-20%. |
| **Support Horizontal Expansion** | Expande a área do suporte. | 0-0.2 mm. |
| **Support Infill Layer Thickness** | Camada mais grossa para suporte. | 2× a altura (0.4). |
| **Gradual Support Infill Steps / Step Height** | Densidade variável com a altura. | 3 passos / 5 mm (como na Mustang). |
| **Enable Support Interface** | Camadas densas entre suporte e peça. | Ligado para superfície inferior limpa. |
| **Enable Support Roof / Enable Support Floor** | Interface no topo (sob a peça) / no piso (sobre a peça). | Roof ligado; Floor ligado só quando suporte pousa sobre a peça. |
| **Support Roof Thickness / Support Roof Density / Support Roof Pattern** | Espessura/densidade/padrão do roof. | 0.8-1.2 mm / 60-100% / Lines ou Grid. |
| **Support Z Distance (Top Distance / Bottom Distance)** | Folga vertical suporte↔peça. | **= Layer Height** (0.1-0.3 mm). Menor = superfície melhor mas suporte "gruda". |
| **Support X/Y Distance** | Folga horizontal. | 0.5-0.8 mm (padrão 0.7). |
| **Support Distance Priority** | Qual folga prevalece: **X/Y overrides Z** ou **Z overrides X/Y**. | Padrão do Cura. |
| **Support Stair Step Height / Maximum Width** | Escadinhas para suporte pousando em superfície inclinada. | Padrão. |
| **Support Join Distance** | Une blocos de suporte. | Padrão. |
| **Minimum Support Area / Minimum Support Roof Area** | Ignora áreas minúsculas. | 0-2 mm². |
| **Support Wall Line Count** | Paredes no suporte. | 0 (mais fácil de remover), 1 para suportes altos mais estáveis. |
| **Connect Support Lines / Connect Support ZigZags** | Reduz retrações. | Ligado. |
| **Break Up Support In Chunks** | Quebra suportes grandes em pedaços destacáveis. | Ligado em suportes largos. |

Árvores (Tree Support) — opções específicas (Cura 5.x):

* **Tree Support Branch Distance**, **Tree Support Branch Diameter**, **Tree Support Branch Diameter Angle**, **Tree Support Collision Resolution**, **Tree Support Wall Count**, **Tree Support Tip Diameter** (nome varia por versão).

Detalhes e dicas de remoção em [Técnicas avançadas e calibração](tecnicas-avancadas-e-calibracao.md#suportes).

---

## 11. Build Plate Adhesion

| Opção (inglês) | O que faz | Valores típicos |
| :--- | :--- | :--- |
| **Build Plate Adhesion Type** | **Skirt**, **Brim**, **Raft** ou **None**. | Skirt (padrão), Brim (ABS, peças estreitas), Raft (base pequena/irregular). |
| **Skirt Line Count** | Linhas de skirt. | 1-3 (5 em testes de purga). |
| **Skirt Distance** | Distância ao modelo. | 3-10 mm. |
| **Skirt/Brim Minimum Length** | Comprimento mínimo do skirt (garante purga). | 250 mm (padrão aproximado). |
| **Brim Width** | Largura do brim. | 5-10 mm (ABS grande até 15). |
| **Brim Line Count** | Nº de linhas (derivado da largura). | Automático. |
| **Brim Distance** | Folga entre brim e peça. | 0 mm (ou 0.1 para remover mais fácil). |
| **Brim Only on Outside** | Só externo (sem brim em furos). | Ligado se os furos importam. |
| **Brim Replaces Support** | Brim ocupa lugar de suporte em torno do contato. | Padrão. |
| **Raft Extra Margin** | Margem extra do raft. | 10-15 mm. |
| **Raft Smoothing** | Suaviza cantos do raft. | 5 mm. |
| **Raft Air Gap** | Folga raft-peça (destacar). | 0.2-0.3 mm. |
| **Initial Layer Z Overlap** | Desloca para baixo a 1ª camada da peça sobre o raft. | 0-0.15 mm. |
| **Raft Top Layers / Raft Top Layer Thickness** | Camadas finais do raft. | 2-3 camadas. |
| **Raft Middle/Base Layers & espessuras/velocidades** | Estrutura interna do raft. | Padrão (o Cura configura bem). |

* **Skirt x Brim x Raft**: ver [guia principal](../../05-fatiamento.md#adesão-da-mesa-build-plate-adhesion).
* **Mouse ears** (orelhas) com TabAntiWarping ou modelagem própria substituem o brim em cantos de peças grandes de ABS.
* Na prática: **mesa limpa (álcool isopropílico), nivelada e na temperatura certa** resolve 90% dos problemas de adesão antes de tocar nessas opções.

---

## 12. Dual Extrusion

Relevante só com 2 extrusores ou sistemas multi-material (MMU/Palette, etc.). **Não se aplica à Ender 3 V2** (um extrusor, um bico); fica aqui como referência. Em impressora de bico único com troca manual, use *Pause at height* ([Instalação e configuração](instalacao-e-configuracao.md#11-pausar-em-altura--troca-de-cor)).

| Opção (inglês) | O que faz |
| :--- | :--- |
| **Enable Prime Tower** | Imprime uma torre para escorvar o bico após troca de extrusor. |
| **Prime Tower Size / Minimum Volume / Position X/Y** | Tamanho, volume mínimo e posição da torre. |
| **Wipe Inactive Nozzle on Prime Tower** | Limpa o bico inativo na torre. |
| **Enable Ooze Shield / Ooze Shield Angle / Distance** | Parede ao redor da peça que captura vazamento do bico inativo. |
| **Nozzle Switch Retraction Distance / Speed** | Retração ao trocar de bico. |
| **Print Sequence / Support Extruder / Infill Extruder / Wall Extruder** | Qual extrusor imprime cada parte (ex.: PVA no suporte). |

> Em material solúvel (PVA/HIPS), configure `Support Extruder` com o extrusor do material solúvel, além da temperatura de cada um e *Prime Tower* ativa. Detalhes de materiais em [03-materiais-filamentos.md](../../03-materiais-filamentos.md).

---

## 13. Mesh Fixes

Correções automáticas da malha na hora de fatiar (úteis para STLs "sujos"):

| Opção (inglês) | O que faz | Quando usar |
| :--- | :--- | :--- |
| **Union Overlapping Volumes** | Une volumes que se sobrepõem em um só (evita paredes duplicadas). | Ligado (padrão). |
| **Remove All Holes** | Remove buracos internos no contorno (preenche cavidades vistas de cima). | Só se quer ignorar vazios internos. |
| **Extensive Stitching** | Tenta "costurar" aberturas/ furos na malha. | STLs com buracos pequenos; pode gerar artefatos. |
| **Keep Disconnected Faces** | Mantém faces soltas (não corrige a malha). | Só para depuração/ modelos especiais. |
| **Merged Meshes Overlap** | Sobreposição ao unir malhas. | Padrão. |
| **Maximum Resolution** | Menor segmento permitido; simplifica malhas muito densas. | 0.01-0.05 mm; aumenta para reduzir tamanho do G-code e travamentos. |
| **Maximum Travel Resolution** | Mesma ideia para viagens. | Padrão. |
| **Maximum Deviation** | Desvio máximo permitido na simplificação. | 0.025 mm. |
| **Maximum Model Angle** | Limite do ângulo ao simplificar. | Padrão. |

> **Dica**: se o Preview mostra faltando faces ou paredes "ausentes", antes de mexer no Cura **repare a malha** em um software dedicado (ex.: Meshmixer, Microsoft 3D Builder, Windows 3D Print Tools ou o reparo do próprio modelador).

---

## 14. Special Modes

| Opção (inglês) | O que faz | Observações |
| :--- | :--- | :--- |
| **Print Sequence** | **All at Once** ou **One at a Time**. | Veja [guia principal](README.md#imprimindo-múltiplas-peças). |
| **Mold / Mold Angle / Mold Roof Height / Minimum Mold Width** | Gera um negativo (molde) do modelo. | Para moldar silicone/resina; conforme versão, requer cuidado com tolerâncias. |
| **Spiralize Outer Contour** | Modo vaso. | Veja [guia principal](README.md#vasos-e-peças-ocas-spiralize). |
| **Smooth Spiralized Contours** | Suaviza a espiral para esconder a costura. | Ligado para vasos. |
| **Relative Extrusion** | Extrusão relativa em vez de absoluta (G-code `M83`). | Ligar se o firmware/start-gcode espera relativa; **precisa casar com o Start G-code** (M82 x M83). |
| **Surface Mode** | `Normal`, `Surface` (só superfície, sem preenchimento) ou `Both`. | Surface permite imprimir superfícies de espessura zero de forma controlada (ex.: formatos de parede única com `Wall Line Count = 1`). |
| **Slicing Tolerance** | `Middle`, `Exclusive` ou `Inclusive`: como o Cura decide a geometria de cada camada. | Padrão `Middle`. `Exclusive` dá peças um pouco menores/furos maiores; `Inclusive`, o oposto. |
| **Enable Draft Shield** | Parede externa isolando de correntes de ar (ABS sem enclosure). | Útil para ABS/ASA sem câmara. A localização da opção varia por versão. |

---

## 15. Experimental

| Opção (inglês) | O que faz | Valores típicos |
| :--- | :--- | :--- |
| **Use Adaptive Layers** | Altura de camada variável conforme geometria. | Ver [guia principal](README.md#adaptive-layers-camadas-adaptativas). |
| **Adaptive Layers Maximum Variation / Variation Step Size / Threshold** | Limites da variação. | Max variação 0.1-0.2; Step 0.04-0.05; Threshold 200-500. |
| **Fuzzy Skin** | Superfície rugosa (cobre falhas e melhora pegada). | [Técnicas avançadas e calibração](tecnicas-avancadas-e-calibracao.md#fuzzy-skin). |
| **Enable Ironing** (versões que a listam aqui) | Alisa o topo. | [Técnicas avançadas e calibração](tecnicas-avancadas-e-calibracao.md#ironing). |
| **Coasting (Enable Coasting / Coasting Volume / Minimum Volume Before Coasting / Coasting Speed)** | Para de extrudar um pouco antes do fim da linha. | [Técnicas avançadas e calibração](tecnicas-avancadas-e-calibracao.md#coasting-e-wipe). |
| **Enable Bridge Settings** + **Bridge Wall/Skin Speed, Flow, Fan Speed** | Parâmetros dedicados a pontes. | Speed 20-30 mm/s; Flow 70-90%; Fan 100%. Veja [guia principal](../../05-fatiamento.md#bridging-pontes). |
| **Overhanging Wall Angle / Overhanging Wall Speed** | Reduz velocidade em paredes em balanço. | Ângulo 90º (desligado) → 20-45º; velocidade 50-70% da parede. |
| **Make Overhang Printable** | Modifica a geometria de overhangs para torná-los imprimíveis (muda o modelo!). | Só em protótipos. |
| **Flow Rate Compensation (Max Extrusion Offset / Factor)** | Compensa o fluxo em mudanças de velocidade (pressão do bico), versão simples de pressure advance. | Testar com cuidado; alternativa: Linear Advance no firmware (em geral não ativo no Marlin de fábrica da V2; exige firmware compilado com `LIN_ADVANCE`). |
| **Wire Printing** | Imprime "no ar" (WP); disponível em versões antigas, **removido/obsoleto em versões recentes**. | Evite. |

> **Cuidado**: opções "Experimental" podem mudar de nome ou desaparecer entre versões. Se o parâmetro não aparece, pesquise por ele na barra de busca do Cura e, se não existir, use outro caminho (ex.: calibração do firmware).
