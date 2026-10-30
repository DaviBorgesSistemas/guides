# Cura — Técnicas Avançadas e Calibração

> Parte do guia [guia do Cura](README.md). Aprofundamento dos temas que mais mudam a qualidade: retração, temperatura, costura, ironing, suportes, resfriamento, fluxo, pressure advance, velocidades e mais. Referência dos nomes de opções em [Configurações por categoria](configuracoes-por-categoria.md).

> **Regra de ouro da calibração**: **uma variável por vez**, sempre com o **mesmo filamento seco**, e anote os resultados. Mudar três opções ao mesmo tempo torna impossível saber o que funcionou.

## Índice

1. [Ordem recomendada de calibração](#ordem-recomendada-de-calibração)
2. [Torre de temperatura](#torre-de-temperatura)
3. [Retração](#retração)
4. [Flow, line width e extrusão](#flow-line-width-e-extrusão)
5. [Horizontal expansion e elephant foot](#horizontal-expansion-e-elephant-foot)
6. [Z-seam (costura)](#z-seam-costura)
7. [Ironing](#ironing)
8. [Coasting e wipe](#coasting-e-wipe)
9. [Fuzzy skin](#fuzzy-skin)
10. [Cooling por camada](#cooling-por-camada)
11. [Suportes](#suportes)
12. [Overhangs e pontes](#overhangs-e-pontes)
13. [Combing](#combing)
14. [Velocidade, aceleração e jerk](#velocidade-aceleração-e-jerk)
15. [Pressure Advance / Linear Advance](#pressure-advance--linear-advance)
16. [Arc welder (G2/G3)](#arc-welder-g2g3)
17. [Variable layer height (Adaptive Layers)](#variable-layer-height-adaptive-layers)

---

## Ordem recomendada de calibração

1. **Mecânica e operação**: mesa nivelada, bico limpo, correias tensionadas, filamento seco ([04-manutencao-e-setup.md](../../04-manutencao-e-setup.md)).
2. **E-steps** do extrusor (marcar 100 mm de filamento, comandar 100 mm, medir quanto avançou; ajustar `M92 E<valor>` e salvar com `M500`).
3. **Diâmetro do filamento** (medir com paquímetro e ajustar `Diameter` no material).
4. **Temperatura** (torre de temperatura).
5. **Flow** (cubo de parede única / cubo calibrador).
6. **Retração** (torre de retração).
7. **Velocidade / aceleração** (teste de velocidade e de ringing).
8. **Pressure/Linear Advance** (se o firmware suportar).
9. **Tolerâncias** (Horizontal Expansion, Elephant Foot) com peças de encaixe.

---

## Torre de temperatura

Objetivo: achar a temperatura em que o seu rolo dá a melhor combinação de **adesão entre camadas, overhangs/pontes, stringing e acabamento**.

**Como fazer no Cura:**

1. Baixe uma torre de temperatura (qualquer modelo com blocos de mesmo tamanho em degraus; ou use o plugin *Calibration Shapes* se disponível para este modelo).
2. Fatie com os parâmetros que usará normalmente.
3. Adicione o script `Extensions > Post Processing > Modify G-Code > Change at Z` (ou o equivalente da sua versão): crie **um script por degrau**, definindo a altura Z de cada bloco e a **temperatura do hotend** (`Hotend Temperature`) — ex.: 215 → 210 → 205 → 200 → 195 ºC (PLA), descendo a cada bloco.
4. Imprima e avalie bloco a bloco.

**Avaliando:**

| Observação | Temperatura | Ação |
| :--- | :--- | :--- |
| Stringing, superfície brilhante/derretida, overhangs caídos | Alta demais | Diminua 5 ºC |
| Camadas descolam, fraqueza, superfície fosca/áspera, estalos do extrusor | Baixa demais | Aumente 5 ºC |
| Melhor overhang e ponte com resistência razoável | Ideal | Use o bloco vencedor |

> **Dica**: para peças **funcionais** escolha o bloco com **adesão de camadas** mais forte (tente quebrar a parede do degrau). Para peças **estéticas/detalhadas**, o bloco com melhor overhang e menos stringing. Ao aumentar velocidade ou camada, some +5 a +10 ºC ao resultado (relação do [guia principal](../../05-fatiamento.md#a-relação-entre-camada-velocidade-e-temperatura)).

---

## Retração

### Como funciona

A retração puxa o filamento de volta antes de uma viagem sem extrusão, aliviando a pressão no bico. As opções (**Retraction Distance**, **Retraction Speed**, **Retraction Minimum Travel**, **Maximum Retraction Count**, **Z Hop**) estão em `Travel`.

### Bowden x Direct Drive

| | **Bowden** (Ender 3 V2 de fábrica) | **Direct Drive** (só após upgrade) |
| :--- | :--- | :--- |
| Distância | **4-6 mm** (PETG até 7) — parte da distância "perde-se" na folga/elasticidade do tubo | **0.5-2 mm** (PETG até 3) |
| Velocidade | 40-50 mm/s | 25-40 mm/s |
| Risco de distâncias grandes | Entupimento por *heat creep* e "zona fria" derretida sendo puxada | Moer o filamento; furos no filamento |
| TPU | Retração mínima ou **desligada**; velocidade 10-25 mm/s | 0.5-2 mm, 15-25 mm/s |

> **Cuidado**: retração **demais** (distância muito grande) pode **entupir o hotend** (aquece e puxa material derretido para a zona fria), causar **raspagem/moagem** do filamento e falhas intermitentes de extrusão. Aumentar de pouco em pouco.

### Torre de retração

1. Use um modelo com duas colunas separadas (para forçar viagens) ou a torre de retração do Thingiverse/Printables.
2. Use *Change at Z* para variar **Retraction Distance** a cada X mm de altura (ex.: 1, 2, 3, 4, 5, 6 mm no Bowden; 0.5, 1, 1.5, 2 mm no DD). A velocidade pode ser variada de forma separada num segundo teste.
3. Observe o stringing: escolha o **menor valor** que elimina os fios.

**Ordem de teste**: primeiro **distância** (com velocidade padrão), depois **velocidade**, depois ajuste de **temperatura** e, por último, `Z Hop` e `Combing`.

### Outros ajustes que reduzem stringing

* **Temperatura**: reduzir 5-10 ºC (menor fluidez).
* **Velocidade de viagem** maior (menos tempo escorrendo): 150+ mm/s.
* **Combing** em `All` ou `No Skin` (menos viagens por cima de áreas vazias).
* **Filamento úmido**: estala, forma fios e bolhas. Seque antes de calibrar ([03-materiais-filamentos.md](../../03-materiais-filamentos.md)).
* **Coasting / wipe** (seção seguinte).
* **Maximum Retraction Count** e **Minimum Extrusion Distance Window** evitam retrações demais em sequência.

> **Dica**: **PETG** é naturalmente mais "grudento" e propenso a fios; mais temperatura de mesa, menos ventoinha e retração moderada (não exagere). **ABS** tem pouco stringing. **TPU** quase nunca tem stringing se calibrado com pouca/nenhuma retração e velocidade baixa.

---

## Flow, line width e extrusão

* **Flow**: multiplicador (%) de quanto material é extrudado. Sintomas e correções:
  * **Sub-extrusão**: linhas finas com falhas, topo com buracos, paredes frágeis → calibrar e-steps, aumentar Flow (poucos %), subir temperatura.
  * **Super-extrusão**: paredes "gordas", dimensões maiores que o projeto, "zits"/blobs, cantos arredondados, bordas de topo ásperas → reduzir Flow (2-5%), conferir e-steps e diâmetro do filamento.
* **Calibração do Flow**: imprimir um cubo de **parede única** (Spiralize ou `Wall Line Count = 1`, `Infill 0`, `Top/Bottom Layers 0`) e medir a espessura da parede com paquímetro em vários pontos. Se a largura esperada é 0.45 mm (Line Width) e você mediu 0.50, ajuste Flow para ≈ `45/50 = 90%`. Meça em 4-8 pontos e use a média.
* **Initial Layer Flow**: 100-105% (ajuda a 1ª camada a esmagar).
* **Line Width**: use 1.0-1.2× o bico; aumentar a largura da linha de infill (0.5-0.6) acelera sem prejudicar a aparência.

> **Cuidado**: Flow não conserta **e-steps errados**, bico parcialmente entupido ou temperatura baixa. Calibre mecânica/temperatura **antes** de ajustar o Flow.

---

## Horizontal expansion e elephant foot

**Elephant foot**: base da peça "abaulada" (mais larga que o resto), causada pelo peso das camadas e pela mesa quente amolecendo as primeiras camadas.

Correções (por ordem de eficácia):

1. **Initial Layer Horizontal Expansion**: −0.1 a −0.3 mm (compensa a base larga). Combine com `Initial Layer Flow` em 100%.
2. **Nivelamento**: bico muito próximo da mesa esmaga a 1ª camada — suba o Z-offset em frações (0.02-0.05 mm).
3. **Temperatura da mesa**: reduzir 3-5 ºC depois das primeiras camadas (PLA) via *Build Plate Temperature* (inicial) x *Build Plate Temperature Initial Layer*.
4. **Ventoinha** ligando antes (camada 2-3) para endurecer as camadas iniciais.
5. **Initial Layer Height** menor e `Initial Layer Line Width` ≈ 100%.

**Tolerância dimensional (encaixes)**:

* Use **Horizontal Expansion** (−0.05 a −0.2 mm) para compensar peças um pouco "gordas", **Hole Horizontal Expansion** (+0.1 a +0.2 mm) para furos que saem menores.
* Para encaixe com folga: projete a folga no CAD (0.2-0.3 mm típica em FDM). Para ajuste prensado, 0.0-0.1 mm. Teste com peças de calibração de tolerância ([Calibration Shapes](README.md#plugins-úteis)).

---

## Z-seam (costura)

A **costura** é a linha vertical onde cada camada começa e termina. Em FDM sempre existe, a menos que se use **Spiralize**. Configure em `Walls`:

| Opção | Efeito |
| :--- | :--- |
| **Z Seam Alignment: Sharpest Corner** | Costura no canto mais agudo (esconde-se na quina). Padrão do Cura; com `Seam Corner Preference` ajusta se esconde/expõe. |
| **Z Seam Alignment: User Specified** | Você define a posição (**Z Seam Position**: Back/Front/Left/Right + X/Y). Alinhada, forma uma linha única (facil de lixar/ocultar). |
| **Z Seam Alignment: Shortest** | Costura no ponto mais próximo do fim da camada anterior (rápido, espalha). |
| **Z Seam Alignment: Random** | Costura aleatória: espalha a marca (bom para cilindros e superfícies uniformes, mas fica "áspero"). |
| **Seam Corner Preference** | `None`, `Hide Seam`, `Expose Seam`, `Hide or Expose Seam`, `Smart Hiding`: preferência de cantos internos/externos. |

**Dicas**:

* Em cilindros/peças redondas: costura **User Specified** nas costas, ou **Random** se o acabamento será lixado/pintado.
* Em cubos/peças angulares: **Sharpest Corner** (esconde na quina).
* Costuras "tortas" ou com blobs: ajuste **Retract at Layer Change**, **Outer Wall Wipe Distance** (0.1-0.2), **Coasting**/pressure advance, e **Initial/Outer wall flow**.

---

## Ironing

**Enable Ironing** (em `Top/Bottom`): após o topo, o bico faz passes extras **sem retrair** com **pouquíssimo fluxo** para derreter as irregularidades e deixar a superfície plana e brilhante.

| Opção | O que faz | Valor típico |
| :--- | :--- | :--- |
| **Iron Only Highest Layer** | Só a camada mais alta (economiza tempo). | Ligado. |
| **Ironing Pattern** | Concentric ou Zig Zag. | Zig Zag. |
| **Ironing Flow** | Fluxo do ironing (% do normal). | 10-15%. |
| **Ironing Line Spacing** | Distância entre linhas do ironing. | 0.1-0.2 mm. |
| **Ironing Inset** | Distância da borda. | ≈ largura da linha. |
| **Ironing Speed** | Velocidade. | 15-20 mm/s. |

> **Dica**: bom para **etiquetas, tampas e encaixes que precisam de topo plano**. Aumenta bastante o tempo de impressão e pode causar marcas em PETG (arrasta fios). Teste no topo de um cubo antes. Exige `Top Layers` suficiente e **superfície inferior sem Z hop agressivo**.

---

## Coasting e wipe

* **Coasting** (`Experimental`, em muitas versões): o Cura **interrompe a extrusão antes do fim da linha** e o material restante no bico completa o trecho. Reduz blobs na costura e "zits". Opções: **Enable Coasting**, **Coasting Volume** (volume que deixa de extrudar; comece em 0.064-0.1 mm³ no bico 0.4), **Minimum Volume Before Coasting**, **Coasting Speed** (90-95%).
* **Wipe**: `Outer Wall Wipe Distance` e `Infill Wipe Distance` movem o bico, ainda extrudando pouco/nada, **sobre a linha já impressa** antes de viajar, "limpando" a ponta do bico.
* **Quando usar**: costuras com bolhas e stringing em PETG. **Não** use coasting e Linear Advance forte ao mesmo tempo (os dois compensam a pressão — comece por apenas um).

---

## Fuzzy skin

`Experimental > Fuzzy Skin`: o bico vibra lateralmente criando uma superfície **rugosa e texturizada** (tipo "casca de laranja"/granulada).

| Opção | Valor típico |
| :--- | :--- |
| **Fuzzy Skin Thickness** | 0.2-0.3 mm |
| **Fuzzy Skin Density / Point Distance** | ~0.8-1.2 mm (menor distância = mais fino/denso) |
| **Fuzzy Skin Outside Only** | Ligado para manter furos lisos |

Usos: **cabos de ferramentas/pegadas antiderrapantes**, esconder linhas de camada e pequenas imperfeições, visual de couro/pedra. Cuidado: peças mais lentas e dimensões externas aumentam ~metade da espessura.

---

## Cooling por camada

* **1ª camada**: ventoinha **0%** (adesão), 2ª/3ª camada: entra progressivamente.
* **PLA**: 100% após a camada 2-3. Ventoinha forte melhora overhangs e pontes. Resfriar bem é o que mais melhora PLA.
* **PETG**: 30-60% (muita ventoinha enfraquece a adesão entre camadas e dá aparência opaca). Aumente em pontes (Bridge Fan Speed 100%).
* **ABS/ASA**: 0-20% (ou desligada). Ventoinha forte gera empenamento e rachaduras entre camadas. Use enclosure (a Ender 3 V2 não tem de fábrica: uma caixa improvisada ou o *Draft Shield* ajudam).
* **TPU**: 50-100% costuma funcionar (depende do tipo).
* **Minimum Layer Time**: **8-10 s** em PLA para peças pequenas. Abaixo disso o Cura reduz a velocidade até `Minimum Speed`.
* **Peças pequenas**: o calor acumula — aumente `Minimum Layer Time`, reduza temperatura, imprima várias peças simultaneamente ([guia principal](../../05-fatiamento.md#imprimindo-peças-pequenas)).
* **Duto/ventilador**: o fluxo de ar do duto original da Ender 3 V2 é desigual (resfria mais um lado). Um duto melhorado (ex.: duto 5015 de dupla saída) traz ganho em overhangs e pontes ([manual de upgrade](../../ender3v2/manual-upgrade.md)).

---

## Suportes

### Normal x Tree

| | **Normal** | **Tree** |
| :--- | :--- | :--- |
| Estrutura | Colunas/blocos retos | Ramificações (galhos) que tocam só nos pontos necessários |
| Uso ideal | Peças mecânicas com superfícies planas sobressalentes | Miniaturas, personagens, orgânicos |
| Vantagens | Mais firme e previsível | Menos material/tempo, fácil remoção, menos marcas |
| Desvantagens | Mais difícil de remover, marca grande | Pode ser instável em grandes overhangs planos |

### Parâmetros importantes

* **Support Z Distance (Top/Bottom Distance)**: igual à **altura de camada** (0.2) é bom início; 0.3 facilita remoção; menor deixa a superfície melhor mas gruda.
* **Support X/Y Distance**: 0.5-0.8 mm para não colar nas paredes.
* **Support Overhang Angle**: 45-60º. 61º como no exemplo da Mustang libera mais ângulos sem suporte. PLA bem resfriado aceita overhangs até ~60º.
* **Support Interface / Roof**: ligue **Enable Support Roof** (0.8-1.2 mm de espessura, densidade alta) para obter a superfície inferior lisa. O **floor** só quando o suporte pousa em uma parte da peça.
* **Support Pattern**: Zig Zag ou Lines destacam mais fácil que Grid.
* **Support Wall Line Count = 0**: mais fácil de remover (mas menos estável).
* **Support Density**: 10-15% para suportes de 'sacrifício'.

> **Dica**: **rotacione a peça** para evitar o suporte antes de usá-lo. Peça com suporte sempre tem acabamento inferior pior que sem suporte.

> **Dica de remoção**: aqueça um pouco a peça (secador) para suavizar, use alicate de ponta fina e lixe/limpe com estilete. Para PVA/HIPS solúvel: ver [03-materiais-filamentos.md](../../03-materiais-filamentos.md).

---

## Overhangs e pontes

* Em geral até **45º** imprime sem suporte; até ~60º com boa ventoinha e `Overhanging Wall Speed` reduzido; acima de ~70º, só com suporte.
* **Bridge settings** (`Experimental > Enable Bridge Settings`): `Bridge Wall Speed` e `Bridge Skin Speed` 20-30 mm/s, `Bridge Skin Flow` 70-90%, `Bridge Fan Speed` 100%.
* Comprimento da ponte: PLA bem refrigerado aguenta 30-50 mm; acima disso, suporte ou arco/chanfro no projeto.
* No design, prefira **chanfros de 45º** em vez de overhangs retos e **teardrop** (gota) em furos horizontais.

---

## Combing

`Travel > Combing Mode`:

| Valor | Efeito |
| :--- | :--- |
| **Off** | Viaja em linha reta, retrai mais. Pode deixar fios e marcas, mas é mais rápido. |
| **All** | Viaja dentro da peça sempre que possível (menos retrações). Pode deixar marcas nas paredes por arrastar o bico. |
| **No Skin** | Evita viajar sobre as camadas de topo/base (não arrasta sobre as superfícies visíveis). Boa escolha geral. |
| **Within Infill** | Só viaja dentro do infill. Minimiza marcas nas superfícies visíveis. |

> Peças com muitos buracos e paredes separadas se beneficiam do **Within Infill/No Skin**; em PETG, **Off + retração bem ajustada** costuma dar menos manchas do que combing.

---

## Velocidade, aceleração e jerk

* **Velocidade** é limitada pelo **fluxo volumétrico máximo do hotend** (mm³/s) = velocidade × largura × altura. Em hotend padrão: ~8-10 mm³/s em PLA; com hotend de alto fluxo, 15-25 mm³/s. Acima do limite → sub-extrusão.
* **Aceleração**: a impressora não atinge a velocidade comandada em segmentos curtos — nesses casos só a aceleração importa. **Ringing/ghosting** (ondulações atrás de cantos) é causado por aceleração/jerk altos + vibração mecânica (correias frouxas, mesa solta).
* **Valores de partida na Ender 3 V2 (Marlin)**: Print/Wall acceleration 500-1000 mm/s²; Outer wall 300-500; Jerk 8-10 mm/s. Cura só os aplica com *Enable Acceleration Control* / *Enable Jerk Control*.
* **Klipper (só após upgrade)**: aceleração em `max_accel` e `max_accel_to_decel`; *square_corner_velocity* substitui o jerk; **Input Shaping** permite acelerações bem mais altas ([manual de upgrade, seção Klipper](../../ender3v2/manual-upgrade.md#10-klipper--input-shaping-velocidade)). Em Klipper, desligue aceleração por perfil no Cura se já controla no firmware.
* **Diretriz**: velocidades de parede externa baixas (20-40 mm/s) e infill alto; **aceleração menor na parede externa** melhora o acabamento sem desperdiçar tempo. Na V2 de fábrica, 40-60 mm/s é a faixa confiável de impressão (picos até ~80 mm/s em infill); acima disso o hotend com PTFE começa a sub-extrudar.

---

## Pressure Advance / Linear Advance

A pressão dentro do bico muda ao acelerar/desacelerar: cantos ficam inchados (excesso no fim de linha) ou linhas começam com falta de material. **Linear Advance** (Marlin) e **Pressure Advance** (Klipper) compensam isso no firmware.

* **Marlin**: precisa de `LIN_ADVANCE` compilado no firmware. Muitos firmwares de fábrica da Ender 3 V2 **não** o trazem — firmwares customizados sim. Ative com `M900 K<valor>` no **Start G-code**. Faixa típica **K = 0.0-0.2 em direct drive; 0.5-1.5 (ou maior) em Bowden**. Calibração: padrão de teste de K (linhas com K crescente) disponível no site oficial do Marlin; escolha o K de melhor aparência.
* **Klipper (só após upgrade)**: `pressure_advance` no `printer.cfg` (ou `SET_PRESSURE_ADVANCE ADVANCE=<valor>`). Valores típicos de **0.04-0.1 em direct drive; Bowden maior** (ex.: 0.5-1.0 não é incomum). Calibre com o procedimento da documentação oficial do Klipper (torre de pressure advance).
* **Cura**: não calcula K; só envie o comando no Start G-code (ou por perfil via script *Insert at layer change*).

> **Cuidado**: com Linear Advance ligado, **desative `Coasting`** e reavalie retração/wipe. E refaça a calibração de K quando trocar de material.

---

## Arc welder (G2/G3)

**ArcWelder** (de FormerLurker; existe como plugin do OctoPrint e como programa de linha de comando para pós-processamento) converte sequências de pequenos segmentos retos (`G1`) em **arcos** (`G2/G3`). Benefícios: G-code muito menor, movimento mais suave, menos "travadinhas" em curvas finas — útil em peças de curvas muito detalhadas e em Klipper/Marlin que sofrem com taxa de comandos.

* **Requisito**: o firmware precisa aceitar arcos — Marlin com `ARC_SUPPORT` habilitado; Klipper com `[gcode_arcs]` no `printer.cfg`. No Marlin de fábrica da V2, confirme antes (imprima uma peça pequena com arcos e veja se o firmware os executa); confira na versão do seu firmware.
* **Limitações**: não usar com extrusão relativa mal configurada; teste em peça pequena antes. Combinado com *Maximum Resolution* baixo no Cura, o ArcWelder tem mais pontos para ajustar.
* Outros slicers, como o [OrcaSlicer](../orcaslicer/README.md), trazem **arc fitting** embutido, sem pós-processamento externo.

---

## Variable layer height (Adaptive Layers)

* `Experimental > Use Adaptive Layers` varia a altura de camada **automaticamente** pela inclinação do modelo: camadas finas em curvas suaves, grossas em paredes verticais.
* Parâmetros: **Adaptive Layers Maximum Variation** (± em relação à camada base), **Variation Step Size** (granularidade), **Adaptive Layers Threshold** (sensibilidade; maior = mais detalhe em geral).
* **Bom para**: miniaturas orgânicas e vasos curvos que precisam de qualidade nas curvas sem tempo gigante.
* **Limitação**: Cura não tem pintura manual de zonas como o PrusaSlicer/OrcaSlicer ([comparativo](../../05-fatiamento.md#comparativo-cura-x-prusaslicer-x-orcaslicer)). Adaptive Layers pode causar variações de acabamento e nem sempre combina com *Z Seam* ou infill gradual — teste primeiro.
* Exemplo e tabela básica no [guia principal](README.md#adaptive-layers-camadas-adaptativas).
