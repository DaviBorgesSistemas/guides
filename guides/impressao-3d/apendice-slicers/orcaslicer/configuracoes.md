# OrcaSlicer — Configurações aba por aba

Parte 2 do guia de OrcaSlicer ([índice do OrcaSlicer](README.md)). Aqui cada aba de **Printer settings**, **Filament settings** e **Process settings** é explicada: nome da opção em inglês (como aparece na interface), o que faz e valores de partida para **Ender 3 V2, bico 0.4 mm**.

> **Leia antes**: (1) ative o modo **Expert** para ver tudo; (2) os nomes e a posição exata das opções variam entre versões 2.x — use a **busca** (lupa) se não achar; (3) valores são pontos de partida, não verdades absolutas; (4) mude **uma coisa por vez** e salve como perfil de usuário.

## Índice

1. [Printer settings](#1-printer-settings)
2. [Filament settings](#2-filament-settings)
3. [Process: Quality](#3-process-quality)
4. [Process: Strength](#4-process-strength)
5. [Process: Speed](#5-process-speed)
6. [Process: Support](#6-process-support)
7. [Process: Multimaterial](#7-process-multimaterial)
8. [Process: Others](#8-process-others)
9. [Overrides por objeto e por filamento](#9-overrides-por-objeto-e-por-filamento)

---

## 1. Printer settings

Acesse pelo ícone de edição ao lado do seletor **Printer**. As abas abaixo são as principais (os nomes podem variar levemente).

### 1.1 Basic information

| Opção | O que faz | Ender 3 V2 |
| :--- | :--- | :--- |
| **Printable area** | Formato/tamanho da mesa (pontos do polígono ou retângulo) | 220 x 220 |
| **Bed exclude area** | Regiões da mesa onde não imprimir (clipes, sonda) | Opcional |
| **Printable height** | Altura máxima de impressão | 250 mm |
| **Printer structure** | Cinemática (Cartesian, CoreXY, etc.), informativo/otimização | Cartesian (i3 / bed slinger) |
| **G-code flavor** | Dialeto de G-code | **Marlin 2** (fábrica); Klipper só após upgrade |
| **Z offset** | Ajuste global de Z no G-code | 0 (prefira ajustar no firmware/sonda) |
| **Use relative E distances** | Extrusão relativa (M83) em vez de absoluta (M82) | Ligado costuma ser mais seguro (Klipper exige coerência com a macro) |
| **Use firmware retraction** | Usa `G10/G11` do firmware em vez de retração do slicer | Desligado (padrão); no Klipper exige `[firmware_retraction]` |
| **Extruder clearance** | Folga do bico/hotend para impressão **por objeto** (print sequence By object) | Ajuste ao seu hotend se usar By object |

> **Cuidado**: **Use relative E distances** precisa estar coerente com o `M82/M83` do **Machine start G-code**. Se mudar uma, mude a outra — senão a extrusão fica errada (peça "vazia" ou entupimento por excesso).

### 1.2 Machine G-code

Blocos de G-code injetados em momentos específicos:

| Campo | Quando roda |
| :--- | :--- |
| **Machine start G-code** | Antes de tudo (home, aquecimento, purga) |
| **Machine end G-code** | Ao final da impressão |
| **Before layer change G-code** / **Layer change G-code** | Antes/depois de cada troca de camada (útil para timelapse) |
| **Time lapse G-code** | Chamado a cada camada quando timelapse está ligado |
| **Change filament G-code** | Troca de filamento (M600 etc., ver [Calibração e ferramentas](calibracao-ferramentas.md#4-g-code-preview-timelapse-e-troca-de-cor)) |
| **Pause G-code** | Chamado quando você insere uma **pausa** pelo slider do Preview |
| **Template Custom G-code** | Modelo para o G-code customizado inserido no slider |

> **Dica**: variáveis entre colchetes (`[nozzle_temperature_initial_layer]`, `[layer_num]`, `[layer_z]`, `[filament_type]` etc.) são substituídas pelo Orca. Condicionais e cálculos usam a sintaxe `{ ... }`. Teste sempre abrindo o `.gcode` gerado.

### 1.3 Machine limits (limites da máquina)

| Opção | O que faz |
| :--- | :--- |
| **Maximum speed** (X, Y, Z, E) | Teto de velocidade por eixo (mm/s) |
| **Maximum acceleration** (X, Y, Z, E) | Teto de aceleração |
| **Maximum acceleration for extruding / retracting / travel** | Teto por tipo de movimento |
| **Jerk limit** (X, Y, Z, E) | Teto de jerk (firmware com jerk clássico) |
| **Junction Deviation** | Alternativa moderna ao jerk; presente em versões recentes (2.3+) e só vale para firmware que a usa |
| **Emit limits to G-code** | Se ligado, o Orca escreve `M201/M203/M204/M205` no início do G-code, **sobrescrevendo** valores do firmware |
| **Time cost / Machine limits usage** | Define se os limites afetam só a **estimativa de tempo** ou também o G-code (nome varia por versão) |

> **Dica**: valores de referência para Ender 3 V2 com firmware original: velocidade máx ~500 mm/s (X/Y), aceleração de fábrica baixa (~500 mm/s²). Mesmo que o firmware aceite mais, a **estimativa de tempo** do Orca só fica realista se esses limites refletirem a máquina real.

### 1.4 Extruder

| Opção | O que faz | Ender 3 V2 |
| :--- | :--- | :--- |
| **Nozzle diameter** | Diâmetro do bico | 0.4 |
| **Extruder type** (ou Printer hardware: Direct drive / Bowden) | Informa a arquitetura. Em versões recentes influencia comportamento de PA/retração padrão | Bowden (original) |
| **Extruder offset** / **Nozzle volume** | Relevantes em multi-extrusor/trocas | Padrão |
| **Min layer height / Max layer height** | Limites que o slicer respeita ao calcular camadas (inclusive Variable layer height) | Min 0.08 / Max 0.28 (≤ 75% do bico) |

#### Retraction (aba Extruder > Retraction)

Retração puxa o filamento de volta antes de um movimento de viagem, reduzindo **stringing** (fiozinhos). Conceito detalhado no [guia de fatiamento](../../05-fatiamento.md); aqui as opções do Orca:

| Opção | O que faz | Bowden (original) | Direct Drive (só após upgrade) |
| :--- | :--- | :--- | :--- |
| **Length** (Retraction length) | Quanto filamento é puxado | 4–6 mm | 0.5–1.5 mm |
| **Retraction speed** | Velocidade ao puxar | 40–50 mm/s | 25–40 mm/s |
| **Deretraction speed** | Velocidade ao devolver (0 = igual à retração) | 0 (igual) | 0 (igual) |
| **Z-hop height** | Levanta o bico durante viagens | 0.2–0.4 mm (só se necessário) | 0.2 mm (só se necessário) |
| **Z-hop type** | Auto, Normal, Slope, Spiral | Spiral ou Slope suavizam | idem |
| **Only lift Z above / below** | Limita o Z-hop a faixas de altura | — | — |
| **Retract on layer change** | Retrai ao trocar de camada | Ligado | Ligado |
| **Wipe while retracting** | Move o bico sobre a linha enquanto retrai ("limpa" o bico) | Ligado ajuda | Ligado ajuda |
| **Wipe distance** | Distância do wipe | 1–2 mm | 1–2 mm |
| **Retract amount before wipe** | % da retração feita antes de iniciar o wipe | 70–100% | 70–100% |
| **Retraction minimum travel** | Viagens menores que isso **não** retraem | 1–2 mm | 1 mm |
| **Extra length on restart** | Extra ao devolver (compensa pequenas perdas) | 0 | 0 |
| **Long retraction when cut** / outros | Específicos de multicolor | — | — |

> **Dica**: **Z-hop** evita que o bico bata na peça durante a viagem, mas **aumenta stringing** (o bico sobe e desce puxando fios) e retarda a impressão. Use **somente** se tiver colisão/warping (peças de bordas elevadas) e prefira **Slope**/**Spiral** em vez de **Normal**.

> **Cuidado**: retração demais em **Bowden** causa **desgaste do filamento** (marcas da engrenagem) e entupimento (heat creep). Retração demais em **TPU** pode entortar o filamento no extrusor. Calibre com o [teste de retração](calibracao-ferramentas.md#14-retraction-test).

Há também **Use firmware retraction** (Basic information): se usar, os valores vêm do firmware e as colunas acima não se aplicam.

### 1.5 Pressure advance na impressora

Em 2.x o **Pressure advance** é definido no **Filament settings** (veja 2.1). Em Klipper/Marlin o Orca emite o comando adequado ao início do filamento (`SET_PRESSURE_ADVANCE` / `M900`). Se seu Marlin não tem Linear Advance, não adianta — e esse é o caso comum da Ender 3 V2 de fábrica: deixe desligado até gravar um Marlin com `LIN_ADVANCE` ou migrar para Klipper.

### 1.6 Multimaterial (Printer)

Só relevante para trocadores (AMS, MMU, toolchangers) ou impressoras com múltiplos extrusores. Em Ender 3 V2 padrão, **ignore**.

---

## 2. Filament settings

Acesse pelo ícone de edição ao lado do seletor **Filament**. O perfil de filamento é independente do de processo: você pode usar o mesmo "Generic PETG" com qualidades diferentes.

### 2.1 Aba Filament

| Opção | O que faz | Observação |
| :--- | :--- | :--- |
| **Type** | Tipo do material (PLA, PETG, ABS, TPU...) | Usado por algumas lógicas internas e checagens |
| **Soluble material** / **Support material** | Marca como solúvel (PVA/HIPS) ou material de suporte | Multimaterial |
| **Diameter** | Diâmetro do filamento | 1.75 mm |
| **Flow ratio** | Multiplicador global de fluxo (extrusão) | Calibrado pelo **Flow rate** test. PLA típico ~0.95–1.0; PETG ~0.92–0.98 |
| **Density** / **Cost** | Densidade (g/cm³) e preço (por kg) para estimar peso/custo | PLA ~1.24, PETG ~1.27, ABS ~1.04, TPU ~1.2 |
| **Nozzle temperature** (Initial layer / Other layers) | Temperatura do bico na 1ª camada e demais | Ver recipes em [Calibração e ferramentas](calibracao-ferramentas.md#9-receitas-de-perfis-ender-3-v2-04-mm) |
| **Nozzle temperature range** (Recommended) | Faixa que o slicer considera segura | Informativo |
| **Bed temperature** por tipo de mesa (**Cool Plate**, **Engineering Plate**, **Smooth PEI Plate / High Temp Plate**, **Textured PEI Plate**) — **Initial layer** e **Other layers** | Temperatura da mesa por tipo de superfície | A seleção da mesa é feita no seletor de tipo de plate na Prepare. Em Ender de vidro/PEI use o campo equivalente ao seu tipo (ex.: **Textured PEI Plate** para PEI texturizado). Na V2 com o vidro Carborundum de fábrica não há tipo exato: use o plate que o perfil Creality já seleciona (confira na sua versão do slicer) e garanta que **esse** campo tem a temperatura que você quer (máx. ~100 °C na mesa da V2) |
| **Max volumetric speed** | Limite de vazão: **mm³/s** que o hotend consegue derreter | **Calibrar** (ver calibração). Padrões: PLA 10–12, PETG 7–10, ABS 10–12, TPU 2–4 (Ender 3 V2 original, bico 0.4) |
| **Extrusion rate smoothing** (nome pode variar) | Suaviza picos de vazão em mm³/s² (ex.: após infill esparso rápido) | Opcional; 0 desliga |
| **Pressure advance** (**Enable pressure advance**, **Pressure advance** value) | Compensa a elasticidade/pressão no bico: cantos mais nítidos e sem excesso de material | Requer Linear Advance (Marlin) ou Klipper. Na V2 de fábrica, em geral **desligado** (firmware sem LA) |
| **Enable adaptive pressure advance (beta)** | PA muda conforme a **vazão** (largura/velocidade) e opcionalmente em **overhangs/bridges** | Exige **calibração com múltiplos pontos** (ver abaixo). Na V2, só após upgrade de firmware |
| **Adaptive pressure advance measurements** | Tabela `PA, vazão, aceleração` com pontos medidos | Preenchida com resultados de PA em várias velocidades/acelerações |
| **Shrinkage (XY)** | Compensação de encolhimento do material (ABS, nylon) | ABS ~0.5–1% (100.0 → 99.5%, **calcule** medindo); PLA 0 |

> **Pressure advance adaptativo (Adaptive PA)**: recurso **beta**, presente em versões 2.2+/2.3. A ideia: o valor ótimo de PA muda com a vazão (mm³/s) e aceleração. Você roda o teste de PA em duas ou três combinações de velocidade/aceleração, registra os pares e o Orca interpola. Só vale o esforço se você notar **cantos bons em linhas lentas e ruins em linhas rápidas** (ou vice-versa). Para a maioria dos usos, **um PA fixo bem calibrado** já resolve.

> **Cuidado**: **Max volumetric speed** é um dos parâmetros que mais afeta qualidade e sub-extrusão em impressão rápida. Se o slicer pede mais vazão do que o hotend derrete, o Orca **reduz a velocidade automaticamente** nos trechos que passam do limite — por isso configurar velocidades altas sem calibrar vazão não gera ganho real (ver também o [Preview em Volumetric flow rate](calibracao-ferramentas.md#4-g-code-preview-timelapse-e-troca-de-cor)).

### 2.2 Aba Cooling

Resfriamento é essencial para pontes, overhangs e detalhes. O Orca centraliza controles de **fan** e de **tempo mínimo de camada** aqui.

| Opção | O que faz | Valor de partida |
| :--- | :--- | :--- |
| **Keep fan always on** | Mantém o ventilador sempre ligado na velocidade mínima | Desligado (PLA ok com ligado) |
| **Slow printing down for better layer cooling** | Reduz a velocidade se a camada terminar rápido demais (para dar tempo de esfriar) — o conceito de **layer-time cooling** | Ligado |
| **Layer time** / **Fan cooling layer time** | Limiar de tempo de camada (s) abaixo do qual o ventilador sobe/reduz velocidade | ~100 s (fan máx.) e ~8 s (corte de velocidade) — depende do material |
| **Min print speed** (slow down min speed) | Piso de velocidade quando o Orca "freia" por tempo de camada | 10–20 mm/s |
| **Min fan speed threshold** / **Max fan speed threshold** | Velocidade do fan **mínima** (camadas lentas) e **máxima** (camadas rápidas) | PLA 100/100, PETG 30–50/50–70, ABS 0–10/10–30, TPU 50–100 |
| **Close fan the first** (layers) | Desliga o fan nas primeiras camadas (melhora adesão) | 1 (PLA) a 3 (PETG/ABS) |
| **Full fan speed at layer** | Em qual camada o fan chega ao máximo (rampa) | 2–4 |
| **Force cooling for overhangs and bridges** (**Cooling overhang threshold**, **Overhang fan speed**) | Força fan máximo em overhangs/bridges, mesmo que o resto da peça use pouco fan | **Ligado** em PETG/ABS: ajuda muito sem prejudicar o resto |
| **Pre start fan time** | Antecipa o ligamento do fan antes do trecho de overhang (Ender com fan lento) | 1–2 s |
| **Auxiliary part cooling fan** | Fan auxiliar (se houver) | Desligado (Ender padrão sem) |
| **Slow down for curled perimeters** (se existir na sua versão) | Reduz velocidade em perímetros que estão "enrolando" para cima | Opcional |

> **Dica**: **Small area cooling** (peças pequenas): é o efeito conjunto de **Slow printing down for better layer cooling** + **Layer time**. Em peças pequenas cada camada leva poucos segundos; sem essa lógica o plástico não esfria e a ponta da peça "derrete"/deforma. O Orca desacelera e aumenta o fan nessas camadas. Aceite a lentidão em peças pequenas, ou imprima várias peças juntas (cada camada leva mais tempo, esfria naturalmente).

### 2.3 Aba Setting Overrides

Permite **substituir configurações do processo/impressora por filamento** — assim cada material carrega consigo seus valores de retração e outros:

| Opção (típicas) | Uso |
| :--- | :--- |
| **Retraction length**, **Retraction speed**, **Deretraction speed**, **Z-hop height**, **Wipe**... | Diferentes por material (ex.: TPU com retração mínima, PETG com mais) |
| **Detect narrow internal solid infill** / outros | Específico |
| **Long retraction when cut** | Multimaterial |

Marque a caixa ao lado da opção para ativar o override e preencha o valor.

> **Dica**: **Compartilhe a retração por filamento aqui**, não no Printer settings. Assim "Generic PETG" tem seus 5 mm e "TPU" tem 0.8 mm, sem você editar o perfil da impressora ao trocar de material.

### 2.4 Aba Advanced

| Opção | O que faz |
| :--- | :--- |
| **Filament start G-code** / **Filament end G-code** | G-code injetado ao iniciar/terminar o uso desse filamento (ex.: `M900 K0.05` para forçar PA em Marlin) |
| **Filament notes** | Anotações livres |
| **Shrinkage** (conforme a versão) | Compensação de encolhimento do material |

Para multimaterial há ainda **Multimaterial** (tempos de ramming, loading, unloading, tool change) — relevante para AMS/MMU.

### 2.5 Aba Dependencies

| Opção | O que faz |
| :--- | :--- |
| **Compatible printers** | Lista de impressoras em que esse filamento aparece |
| **Compatible process profiles** | Restringe o uso a certos perfis de processo |

---

## 3. Process: Quality

Aba que define a **precisão e a aparência** externa. Está em **Process settings > Quality**.

### 3.1 Layer height

| Opção | O que faz | Valor para Ender 3 V2 |
| :--- | :--- | :--- |
| **Layer height** | Espessura de cada camada | 0.2 mm (padrão), 0.12–0.16 (qualidade), 0.24–0.28 (rápido) |
| **Initial layer height** | Altura da 1ª camada | 0.2–0.28 mm (mais grossa perdoa mesa irregular) |

Regras do guia de Cura continuam válidas: camada ≤ **75% do bico** (0.3 mm no bico 0.4). Camadas mais finas = mais detalhe e mais tempo.

### 3.2 Line width

Controla a largura das linhas depositadas. **Default** é a referência; as demais substituem por tipo de linha.

| Opção | O que faz | Valor típico (bico 0.4) |
| :--- | :--- | :--- |
| **Default** | Largura padrão (usada onde não há valor específico) | 0.42 |
| **Initial layer** | 1ª camada | 0.45–0.5 (mais larga = mais adesão) |
| **Outer wall** | Parede externa | 0.42 (mais estreita, ex. 0.40, = mais definição) |
| **Inner wall** | Paredes internas | 0.45 |
| **Top surface** | Superfície superior | 0.40–0.42 |
| **Sparse infill** | Preenchimento esparso | 0.45–0.5 |
| **Internal solid infill** | Preenchimento sólido interno | 0.42–0.45 |
| **Support** | Suporte | 0.42–0.45 |

> **Dica**: largura **maior** que o bico (até ~1.2–1.3x) cola melhor e extruda mais volume por mm; largura **menor** que o bico melhora detalhe. Mantenha entre ~100% e 150% do diâmetro do bico (a lógica de "largura = 1.2 × bico" do guia de Cura vale como referência). Vazão ∝ largura × altura × velocidade — ao mudar uma, observe o **max volumetric speed**.

### 3.3 Seam

A costura (seam) é onde cada camada começa e termina — sempre aparece como linha vertical. Escolha onde esconder.

| Opção | O que faz |
| :--- | :--- |
| **Seam position** | **Nearest** (mais perto da posição anterior), **Aligned** (alinha em linha vertical — costura previsível), **Aligned back** (alinha no fundo da peça), **Back** (sempre atrás), **Random** (distribui; reduz linha visível, mas deixa textura) |
| **Staggered inner seams** | Desloca a costura das paredes **internas** em relação à externa (melhora resistência, reduz bolsão) |
| **Seam gap** | Espaço entre início e fim da perímetro. Dá folga para a pressão se aliviar e evita "blob" na costura. Pequeno (≈ 10% da largura de linha; em %), ou 0 se usar scarf |
| **Scarf joint seam (beta)** | Costura em rampa (2.2+): o início e o fim se sobrepõem em um corte oblíquo, quase invisível |
| **Role-based wipe speed** / **Wipe speed** | Velocidade do wipe no fim do perímetro (acompanha a velocidade da parede) |
| **Wipe on loop (inward movement)** | Ao fechar o perímetro, o bico faz um pequeno movimento para dentro para esconder o final |

**Seam painting**: ferramenta de pintura (**Seam painting**, atalho P) para marcar, na superfície do modelo, onde o seam **deve** ou **não deve** ficar (**Enforce** / **Block**). Veja em [Calibração e ferramentas](calibracao-ferramentas.md#2-ferramentas-de-objeto).

#### Scarf seam (2.2+ — versão-dependente)

Opções (todas em **Quality > Seam**, visíveis em Expert):

| Opção | O que faz |
| :--- | :--- |
| **Scarf joint seam type** | **None**, **Contour**, **Contour and hole** — onde aplicar |
| **Conditional scarf joint** | Aplica scarf só em seam "limpas" (com menos curvatura/overhang) |
| **Scarf start height** | Altura inicial da rampa (fração da camada) |
| **Scarf slope gap** | Folga entre início e fim da rampa |
| **Scarf length** | Comprimento da rampa (ex.: 20 mm; peças pequenas, reduza) |
| **Scarf steps** | Divisões da rampa (maior = mais suave) |
| **Scarf joint speed** | Velocidade no trecho scarf (≈ metade da parede externa ajuda) |
| **Scarf joint flow ratio** | Fluxo no scarf |
| **Scarf on inner walls** | Aplica também em paredes internas |

> **Dica**: scarf seam funciona melhor em peças **cilíndricas/curvas e lisas** (copos, vasos, engrenagens) — nesses casos, a costura quase some. Em cantos agudos de peças geométricas o ganho é menor. É **recente**; verifique o comportamento do seu G-code no Preview antes de confiar. Nomes e padrões podem mudar entre 2.2 e 2.3.

### 3.4 Precision

| Opção | O que faz | Valor típico |
| :--- | :--- | :--- |
| **Slice gap closing radius** | Fecha "frestas" finas do modelo que o slicer interpretaria como vãos | 0.049 (padrão) |
| **Resolution** | Simplifica o contorno: remove pontos mais próximos que isso. Menor = mais detalhado, G-code maior | 0.012 (padrão); com firmware lento/Ender original, 0.02–0.05 |
| **Arc fitting** (**Enable arc fitting**) | Converte curvas em arcos G2/G3 (G-code menor, movimento mais suave) | Só se o firmware suportar (`ARC_SUPPORT`; no Marlin de fábrica da V2, teste antes) |
| **X-Y hole compensation** | Compensa dimensão de **furos** (negativo = diminui; positivo = aumenta o furo) | −0.05 a +0.2 mm — depende de calibração |
| **X-Y contour compensation** | Compensa dimensão do **contorno externo** (positivo aumenta a peça) | −0.1 a +0.1 mm |
| **Elephant foot compensation** | Recua o contorno das primeiras camadas para evitar o "pé de elefante" (a 1ª camada amassada alarga a base) | 0.1–0.2 mm (comece com 0.15) |
| **Elephant foot compensation layers** | Quantas camadas recebem a compensação | 1–2 |
| **Precise wall** | Reduz o erro de dimensão ajustando espaçamento entre parede externa e interna (a espessura externa fica exata); melhora precisão dimensional | Ligar para peças funcionais |
| **Precise Z height** | Ajusta camadas para a altura final exata | Opcional |
| **Convert holes to polyholes** | Aproxima furos por polígonos "poly-holes", mais precisos em impressão FDM | Para furos de parafuso |
| **Polyhole detection margin / twisted** | Ajustes finos do anterior | Padrão |

> **Dica**: **X-Y hole compensation** e **X-Y contour compensation** servem para ajustar encaixes. **Procedimento**: imprima um cubo/peça de teste com furos de diâmetro conhecido, meça com paquímetro, e aplique a diferença. Exemplo: furo de 5.00 mm saiu 4.80 mm → compense **+0.2** no hole compensation (versões do Orca podem aceitar valores negativos/positivos dependendo do sinal — teste com uma peça pequena antes de usar em grandes). **Elephant foot** é diferente: afeta só as primeiras camadas.

### 3.5 Ironing

**Ironing** ("passar a ferro") faz uma passada extra sobre a superfície superior com fluxo mínimo, alisando e preenchendo falhas. Excelente para topos lisos; custo: tempo e risco de marcas.

| Opção | O que faz | Valor típico |
| :--- | :--- | :--- |
| **Ironing type** | **No ironing**, **Top surfaces**, **Topmost surface**, **All solid layer** | **Topmost surface** (só o topo final) |
| **Ironing pattern** | **Concentric** / **Rectilinear** | Rectilinear |
| **Ironing flow** | Fluxo do ironing (% do normal) | 10–15% |
| **Ironing line spacing** | Espaço entre linhas | 0.1–0.15 mm |
| **Ironing inset** | Margem das bordas | ~0.2–0.4 mm |
| **Ironing speed** | Velocidade | 15–30 mm/s |
| **Ironing angle** | Ângulo da passada (versões recentes) | 0–45° |

> **Cuidado**: ironing com **fluxo alto** ou **nozzle sujo** deixa marcas/arranhões. Use só em topos planos e grandes; em topos pequenos o ganho é nulo.

### 3.6 Wall generator

| Opção | O que faz |
| :--- | :--- |
| **Wall generator** | **Classic** (largura de parede fixa; compatível com antigo, previsível) ou **Arachne** (largura **variável** para preencher espaços sem folgas) |
| **Wall transitioning threshold angle** | Ângulo a partir do qual Arachne troca o número de linhas (10° típico) |
| **Wall transitioning filter margin** | Margem para evitar oscilação |
| **Wall transitioning length** | Comprimento de transição |
| **Wall distribution count** | Quantas linhas distribuem a variação de largura |
| **Minimum feature size** | Menor detalhe que Arachne tenta reproduzir (% do bico) |
| **Minimum wall width** | Largura mínima de parede |

| Critério | Classic | Arachne |
| :--- | :--- | :--- |
| Paredes finas (texto fino, detalhes < 2 linhas) | Podem sumir ou ficar com gap | Adapta a largura e preenche melhor |
| Previsibilidade dimensional | Alta (largura sempre igual) | Média (largura varia) |
| Estética de paredes variáveis | Mais "mecânica" | Mais suave/orgânica |
| Tempo de fatiamento | Menor | Maior |
| Quando usar | Peças mecânicas com tolerância; compatibilidade com PA calibrado | Miniaturas, peças finas, uso geral |

> **Dica**: **Arachne** é o padrão em perfis recentes e bom para uso geral. Para peças com paredes de **espessura precisa** (encaixes), **Classic** + **Precise wall** costuma dar mais previsibilidade.

### 3.7 Bridging

Detalhes do conceito de ponte em [Fatiamento — Conceitos](../../05-fatiamento.md). No Orca:

| Opção | O que faz | Valor típico |
| :--- | :--- | :--- |
| **Bridge flow** | Multiplicador do fluxo nas pontes: **menor** = linha mais fina e esticada (pontes mais retas) | 0.85–0.95 (PLA com bom fan) |
| **Thick bridges** | Imprime pontes com linha **grossa** (diâmetro do bico) em vez de achatada, o que melhora a "esticada" e reduz sagging | **Ligado** (padrão em versões recentes) |
| **Bridge density** | Densidade das linhas da ponte (versões recentes) | 100% (100% = linhas coladas) |
| **Bridge speed** (aba Speed) | Velocidade na ponte | 25–40 mm/s |
| **Bridge angle** / **Bridge direction** | Força direção da ponte (aba Strength) | Auto (0) |
| **Internal bridge** (flow, speed, density, ângulo) | Ponte sobre infill esparso (primeiras camadas sólidas acima do infill) | Padrão; se o topo afundar, aumente infill ou ajuste **Internal bridge flow ratio** (se existir) |

### 3.8 Overhangs

| Opção | O que faz |
| :--- | :--- |
| **Detect overhang wall** | Detecta paredes em overhang e aplica velocidade/fluxo específicos (e ativa **Slow down for overhangs**) |
| **Make overhangs printable** (versões recentes) | Modifica geometria de overhangs muito inclinados para serem imprimíveis (modifica o modelo; experimental) |
| **Extra perimeters on overhangs** | Perímetros extras onde há overhang |
| **Reverse on even / odd** | Imprime perímetros em sentido invertido em camadas alternadas para reduzir "curl" (overhang enrolando) |
| **Reverse threshold** | Sensibilidade do anterior |

> **Dica**: **Reverse on even** é uma das técnicas mais eficazes para reduzir enrolamento de overhangs. Funciona melhor com **Detect overhang wall** ligado e **Slow down for overhangs** ligado.

### 3.9 Walls printing order

| Opção | O que faz |
| :--- | :--- |
| **Walls printing order** | **Inner/Outer** (interno primeiro, externo por último — padrão; melhor aparência), **Outer/Inner** (externo primeiro — melhor dimensional/overhang), **Inner/Outer/Inner** (sanduíche, equilibra) |
| **Print infill first** | Preenchimento antes das paredes |

> **Dica**: **Outer/Inner** costuma melhorar a precisão dimensional e overhangs, mas pode deixar marcas de parede interna aparecendo ("ghosting") na externa. **Inner/Outer/Inner** é bom compromisso para peças com tolerância.

---

## 4. Process: Strength

### 4.1 Walls

| Opção | O que faz | Valor típico |
| :--- | :--- | :--- |
| **Wall loops** | Número de perímetros (paredes) | 2 (estético), 3 (padrão resistente), 4+ (funcional) |
| **Alternate extra wall** | Adiciona uma parede extra a cada camada alternada para amarrar o infill | Ligado em peças que precisam de resistência |
| **Detect thin wall** | Detecta paredes finas que seriam ignoradas | Ligado em peças com paredes < 2 linhas |

> **Dica**: para resistência mecânica, **paredes valem mais que infill**. 3–4 perímetros + 15–25% de infill vence 2 perímetros + 50% de infill.

### 4.2 Top/bottom shells

| Opção | O que faz | Valor típico |
| :--- | :--- | :--- |
| **Top surface pattern** | Padrão do topo | **Monotonic** (liso e rápido), **Monotonic line**, Rectilinear, Concentric, Hilbert Curve, Archimedean Chords, Octagram Spiral |
| **Top shell layers** | Camadas sólidas do topo | 5 (com camada 0.2 mm, ≈ 1 mm de espessura) |
| **Top shell thickness** | Espessura mínima do topo (o slicer usa o maior entre camadas e espessura) | 0.8–1.2 mm |
| **Top surface density** | Densidade da camada final do topo | 100% |
| **Bottom surface pattern** | Padrão da base | Rectilinear |
| **Bottom shell layers** | Camadas sólidas da base | 3–4 |
| **Bottom shell thickness** | Espessura mínima da base | 0.6–0.8 mm |
| **Bottom surface density** | Densidade da base | 100% |
| **Internal solid infill pattern** | Padrão do sólido interno | Rectilinear |

> **Cuidado**: **top shell layers** muito baixo com infill esparso causa **pillowing** (topo "afundado" com furinhos). Com camada 0.2 mm, 4–5 camadas de topo costumam resolver; com 0.12–0.16, aumente proporcionalmente (a espessura mínima do topo garante isso).

### 4.3 Infill (sparse infill)

| Opção | O que faz | Valor típico |
| :--- | :--- | :--- |
| **Sparse infill density** | % de preenchimento | 10–15% (decorativo), 15–25% (padrão), 30–50% (funcional) |
| **Sparse infill pattern** | Padrão do preenchimento | Ver tabela abaixo |
| **Length of sparse infill anchor** / **Maximum length of sparse infill anchor** | Âncora do infill às paredes (evita desprender) | 400% / 20 mm padrão |
| **Infill/Wall overlap** | Sobreposição entre infill e parede (%) | 15–25% |
| **Infill direction** | Ângulo base do padrão | 45° (padrão) |
| **Apply gap fill** | **Nowhere**, **Everywhere**, **Top and bottom surfaces** — preenche vãos estreitos | Everywhere |
| **Filter out tiny gaps** | Ignora gaps pequenos | Padrão |
| **Minimum sparse infill threshold** | Áreas de infill menores que isso viram sólido | Padrão |
| **Infill combination** | Combina infill a cada N camadas (mais rápido, camada grossa de infill) | Opcional |
| **Ensure vertical shell thickness** | Garante parede sólida mínima em paredes verticais nas superfícies inclinadas | Ligado |

#### Padrões de infill (Sparse infill pattern)

| Padrão | Característica | Uso |
| :--- | :--- | :--- |
| **Rectilinear** / **Line** / **Zig Zag** | Linhas retas simples | Rápido, mas fraco em 2 eixos só |
| **Grid** | Duas direções cruzadas | Bom geral, rápido |
| **Triangles** | Resistência em 3 direções | Peças com carga |
| **Tri-hexagon** | Triângulos + hexágonos | Resistente |
| **Cubic** | Cubos inclinados (3D), isotrópico | Resistência em todas as direções |
| **Adaptive Cubic** | Cubic com densidade variável: **mais denso perto das paredes/cantos**, mais esparso no miolo. Economiza filamento sem perder tanto resistência | Peças grandes — bom compromisso |
| **Support Cubic** | Padrão otimizado para sustentar topos/overhangs com pouco material | Peças com topos grandes |
| **Lightning** | Preenchimento em "árvore" que só sustenta o topo. **Muito pouco material**, mas **fraco** | Peças decorativas, protótipos visuais |
| **Honeycomb** / **3D Honeycomb** | Hexágonos | Resistência/estética, mais lento |
| **Gyroid** | Superfície contínua e isotrópica (sem cruzamentos), boa resistência e **absorve impacto**; é **lento nas curvas** e pode causar vibração | Padrão popular para peças funcionais/mecânicas; excelente em TPU |
| **Concentric** | Contorna a peça | Flexíveis, vasos |
| **Hilbert Curve**, **Archimedean Chords**, **Octagram Spiral**, **Cross Hatch** | Padrões decorativos/específicos | Estética, flexibilidade |
| **Locked zag** / **Crosszag** (2.2+) | Variantes "travadas" que aumentam a ligação entre camadas | Casos específicos |

> **Dica**: para a Ender 3 V2, **Grid** ou **Cubic** são seguros em velocidade. **Gyroid** é ótimo, mas com aceleração/ressonâncias da máquina original pode causar vibração e ruído em velocidades altas — reduza a velocidade de infill ou use **Cubic**. **Lightning** para peças que só precisam de topo sustentado.

> **Cuidado**: infill de baixa densidade + **Lightning** não conecta bem as camadas; **não use em peças funcionais**. Ver também [a nota do guia de fatiamento](../../05-fatiamento.md): infill serve como suporte interno do topo.

---

## 5. Process: Speed

### 5.1 Initial layer speed

| Opção | O que faz | Valor típico |
| :--- | :--- | :--- |
| **Initial layer** | Velocidade da 1ª camada (perímetros) | 20–30 mm/s |
| **Initial layer infill** | Velocidade do infill da 1ª camada | 30–45 mm/s |

### 5.2 Other layers speed

| Opção | O que faz | Ender 3 V2 de fábrica |
| :--- | :--- | :--- |
| **Outer wall** | Parede externa (define a aparência) | 30–40 mm/s |
| **Inner wall** | Paredes internas | 45–60 mm/s |
| **Small perimeters** / **Small perimeters threshold** | Velocidade para perímetros pequenos (círculos, furos) e limiar de tamanho | 50% (de outer wall) / ~15 mm |
| **Sparse infill** | Infill esparso | 60–80 mm/s (80 é o teto prático do hotend com PTFE) |
| **Internal solid infill** | Sólido interno | 45–60 mm/s |
| **Top surface** | Superfície do topo (mais lenta = acabamento melhor) | 30–40 mm/s |
| **Gap infill** | Gaps | 30–40 mm/s |
| **Support** / **Support interface** | Suporte | 50 / 35 mm/s |

> **Nota**: os perfis de sistema do Orca para a Ender-3 V2 podem vir com velocidades mais altas que estas (confira na sua versão do slicer). Na V2 stock, 40–60 mm/s é a faixa confiável; acima disso o **Max volumetric speed** do filamento passa a limitar e o ringing aumenta. Velocidades maiores só depois de Klipper + input shaping e hotend de maior vazão.

### 5.3 Overhang speed

| Opção | O que faz |
| :--- | :--- |
| **Slow down for overhangs** (Enable) | Reduz velocidade em overhangs, **escalonada pelo grau de overhang** |
| **Overhang speed** — faixas **(10%, 25%)**, **(25%, 50%)**, **(50%, 75%)**, **(75%, 100%)** e **Fully overhang** | Velocidade para cada faixa de overhang (**% da largura da linha sem apoio** embaixo). 10–25% (quase apoiado) pouco reduz; 75–100% (quase no ar) reduz muito |
| **Bridge speed** | Velocidade em pontes (sem nada embaixo) |
| **Internal bridge speed** | Ponte sobre infill esparso |

Valores iniciais para PLA com fan: **(10–25%) 50 mm/s**, **(25–50%) 40**, **(50–75%) 30**, **(75–100%) 20**, **ponte 30**. PETG/ABS: ~20–30% menos.

> **Dica**: **Detect overhang wall** (Quality) precisa estar ligado para essa lógica funcionar. Combine com **Force cooling for overhangs and bridges** (Cooling) para pontes e overhangs limpos.

### 5.4 Travel speed

| Opção | O que faz | Valor típico (Ender) |
| :--- | :--- | :--- |
| **Travel** | Velocidade das viagens (sem extrudar) | 120–150 mm/s (a V2 original aguenta ~150; 200 só com Klipper/input shaping) |

### 5.5 Acceleration

| Opção | O que faz | Valor típico (Marlin original da V2) | Klipper com input shaping (só após upgrade) |
| :--- | :--- | :--- | :--- |
| **Normal printing** | Aceleração padrão | 500 | 2500–5000 |
| **Outer wall** | Menor = parede externa mais limpa | 300–500 | 1500–3000 |
| **Inner wall** | | 500 | 3000–5000 |
| **Sparse infill** | Pode ser alta | 500–1000 | 5000+ |
| **Top surface** | Menor = melhor topo | 300–500 | 2000 |
| **Initial layer** | Baixa | 300 | 1000 |
| **Travel** | Alta | 500–1000 | 5000+ |
| **Bridge** | Baixa | 300–500 | 2000 |

> **Cuidado**: aceleração alta sem **input shaping** causa **ghosting/ringing** (ondulações atrás de cantos) e perda de passo. O firmware original da Ender 3 V2 limita aceleração via `M204`/`M201`: confira em **Printer settings > Machine limits** e se **Emit limits to G-code** está ligado.

### 5.6 Jerk (XY) e Junction Deviation

| Opção | O que faz |
| :--- | :--- |
| **Default** | Jerk padrão (mm/s) — velocidade máxima de mudança brusca sem desacelerar |
| **Outer wall** / **Inner wall** / **Infill** / **Top surface** / **Initial layer** / **Travel** | Jerk por tipo de movimento |

* **Jerk** (Marlin clássico) define quanto o bico pode mudar de direção "de golpe". Valor alto = cantos mais rápidos, mais vibração (ringing).
* **Junction deviation** (Marlin 2 com `JUNCTION_DEVIATION`, ou Klipper com `square_corner_velocity`) calcula a velocidade nas junções a partir da **geometria**. Mais suave e previsível. Quando o firmware usa junction deviation, **os valores de jerk do slicer podem ser ignorados** — confira no seu Marlin/Klipper.
* Valores para Ender 3 V2 (Marlin original, jerk clássico): XY **6–8 mm/s** em padrão, **4–5** em paredes externas para qualidade.

### 5.7 Advanced (Speed)

| Opção | O que faz |
| :--- | :--- |
| **Max volumetric speed** (Filament) | Teto de vazão; ver 2.1 |
| **Extrusion rate smoothing** (Filament) | Suaviza acelerações da vazão |
| **Pressure advance** (Filament) | Ver 2.1 |
| **Enable adaptive pressure advance** | Beta |
| **Smooth speed / Spiral vase speed** | Específicos de vase mode |

> **Dica**: antes de aumentar velocidade, descubra o **limite de vazão** do seu hotend (teste **Max volumetric speed**) e a **aceleração útil** (VFA/ringing). Só depois suba velocidades do perfil; subir sem esses limites só faz o Orca aplicar desacelerações automáticas.

---

## 6. Process: Support

Suportes são necessários para overhangs acima de ~45–55° ou pontes longas. Conceito e a diferença de uso estão no [guia de fatiamento](../../05-fatiamento.md#suportes-supports).

### 6.1 Support (aba principal)

| Opção | O que faz | Valor típico |
| :--- | :--- | :--- |
| **Enable support** | Liga suportes | — |
| **Type** | **normal (auto)**, **tree (auto)**, **normal (manual)**, **tree (manual)** — *manual* usa só o que você pintou (paint-on) | tree (auto) para orgânico; normal para peças geométricas |
| **Style** | Para normal: **Default**, **Grid**, **Snug**. Para tree: **Default**, **Tree Slim**, **Tree Strong**, **Tree Hybrid**, **Organic** | Organic/Tree Slim para modelos orgânicos |
| **Threshold angle** | Ângulo de overhang a partir do qual cria suporte (menor = mais suporte) | 30–45° (padrão ~30) |
| **On build plate only** | Suporte só a partir da mesa (não se apoia na peça) | Ligar se o suporte na peça marcar muito |
| **Remove small overhangs** | Ignora overhangs pequenos | Ligado |
| **Support critical regions only** (versões recentes) | Só nos overhangs críticos | Opcional |

### 6.2 Raft

| Opção | O que faz |
| :--- | :--- |
| **Raft layers** | Número de camadas de raft (base sob a peça) |
| **Raft contact Z distance** | Distância de contato raft-peça |
| **Raft expansion** | Expansão lateral do raft |
| **Initial layer density** (raft) | Densidade da 1ª camada do raft |
| **Raft first layer expansion** | Expansão na 1ª camada |

Raft = base descartável; use para materiais com warping forte (ABS sem enclosure), mesa irregular, ou peças com base mínima.

### 6.3 Support filament e ironing

| Opção | O que faz |
| :--- | :--- |
| **Support/raft base** / **Support/raft interface** (filament) | Qual filamento usar (multimaterial; nomes variam por versão) |
| **Support ironing** | Ironing na interface (superfície de contato mais lisa; versões recentes) |

### 6.4 Advanced (Support)

| Opção | O que faz | Valor típico |
| :--- | :--- | :--- |
| **Top Z distance** | Distância vertical entre o suporte e a peça (acima). Maior = destaca fácil, acabamento pior | 0.2 mm (camada) ou 0.1 (fácil de soltar; ajuste) |
| **Bottom Z distance** | Distância abaixo | 0.2 |
| **Support/object xy distance** | Distância horizontal | 0.35–0.5 mm |
| **Base pattern** | **Default**, **Rectilinear**, **Rectilinear grid**, **Honeycomb**, **Lightning**, **Hollow** | Rectilinear |
| **Base pattern spacing** | Espaçamento das linhas | 2.5 mm |
| **Pattern angle** | Ângulo das linhas | 0° |
| **Top interface layers** / **Bottom interface layers** | Camadas de interface (superfície densa) | 2–3 / 0 |
| **Interface pattern** | **Default**, **Rectilinear**, **Concentric**, **Rectilinear interlaced**, **Grid** | Rectilinear interlaced |
| **Interface pattern spacing** | 0 = sólido (melhor acabamento) | 0–0.2 mm |
| **Normal support expansion** | Expande/contrai a área de suporte | 0 |
| **Don't support bridges** | Não cria suporte sob pontes (se a ponte for curta) | Ligado em peças com pontes curtas |
| **Independent support layer height** | Camada própria do suporte (mais grossa = mais rápido, pior contato) | Desligado |

### 6.5 Tree supports

| Opção | O que faz |
| :--- | :--- |
| **Tree support branch distance** | Distância entre ramos |
| **Tree support branch diameter** | Diâmetro dos ramos (tronco) |
| **Tip diameter** | Diâmetro da ponta que toca a peça |
| **Tree support branch angle** | Inclinação máxima dos ramos |
| **Branch diameter angle** | Quanto o tronco afina/engrossa |
| **Tree support wall loops** | Número de paredes dos ramos |
| **Tree support with infill** | Preenche o interior dos ramos |
| **Auto brim width** / **Tree support brim width** | Brim sob os ramos (aumenta aderência na mesa) |
| **Tree support style** | Slim/Strong/Hybrid/Organic |

**Quando usar cada um**:

| Tipo | Vantagens | Desvantagens | Ideal para |
| :--- | :--- | :--- | :--- |
| **Normal (Grid/Snug)** | Previsível, boa base para peças grandes planas | Mais material, difícil de remover em cantos | Peças mecânicas com overhangs planos |
| **Tree (Default/Slim/Strong/Hybrid)** | Economia de material e tempo, menos contato na peça | Instável em overhangs grandes | Modelos orgânicos, miniaturas |
| **Organic** | Ramos mais naturais, menos contato, remoção fácil | Fatiamento mais lento, às vezes menos estável | Miniaturas/figuras complexas |

> **Dica**: **Snug** (normal) ajusta o suporte ao contorno do overhang, economizando material com boa estabilidade. **Tree Slim** é mais econômico; **Tree Strong** e **Hybrid** sustentam melhor em áreas grandes. Para PETG, aumente **Top Z distance** (0.2–0.3) pois adere forte.

> **Cuidado**: suporte colado forte demais danifica a superfície. Se necessário, aumente **Top Z distance** e reduza **Interface pattern spacing** de forma controlada. Para **PETG**, é comum usar interface "desligada" (apenas distância Z maior).

---

## 7. Process: Multimaterial

Seção para **multi-cor/multimaterial** (trocadores automáticos: **não se aplica** à Ender 3 V2 sem upgrade). Em Ender 3 V2 padrão (1 extrusor) **só tem uso se você trocar manualmente de filamento por camada** (veja a troca de cor em [Calibração e ferramentas](calibracao-ferramentas.md#4-g-code-preview-timelapse-e-troca-de-cor)) — e mesmo assim poucas opções valem.

| Opção | O que faz |
| :--- | :--- |
| **Prime tower** (**Enable**, **Width**, **Brim width**) | Torre que purga o bico a cada troca de filamento (trocadores automáticos) |
| **Prime volume** | Volume purgado a cada troca |
| **Flush options** / **Flush volumes** | Matriz de purga por par de cores |
| **Wipe tower** (nome antigo) | Mesmo conceito |
| **Interface shells** | Gera casca entre materiais diferentes |
| **Ooze prevention** | Reduz vazamento do bico inativo (multi-extrusor) |
| **Filament for features** | Qual filamento em cada tipo de linha (Walls, Infill, Support) |

---

## 8. Process: Others

### 8.1 Skirt

| Opção | O que faz | Valor típico |
| :--- | :--- | :--- |
| **Skirt loops** | Voltas do skirt (contorno antes da peça; estabiliza o fluxo — veja o [guia de fatiamento](../../05-fatiamento.md)) | 1–3 |
| **Skirt distance** | Distância até a peça | 2–5 mm |
| **Skirt height** | Altura (camadas) | 1 |
| **Skirt type** | **Combined** (um skirt para todas as peças) ou **Per object** | Combined |
| **Minimum skirt length** | Comprimento mínimo; força extrusão mínima para "ferrar" o bico | 4–10 mm |
| **Draft shield** | **Disabled / Limited / Enabled** — parede ao redor para proteger de correntes de ar (ABS/ASA) | Enabled com ABS sem enclosure |

### 8.2 Brim

| Opção | O que faz | Valor típico |
| :--- | :--- | :--- |
| **Brim type** | **Auto** (calcula onde precisa), **Painted** (você pinta onde quer), **Outer brim only**, **Inner brim only**, **Outer and inner brim**, **No-brim** | **Auto** ou **Outer brim only** |
| **Brim width** | Largura do brim | 5–8 mm (ABS: 8–10) |
| **Brim-object gap** | Folga entre brim e peça (facilita remoção) | 0–0.1 mm |
| **Brim ear max angle** / **Brim ear detection radius** | Parâmetros dos **mouse ears** (orelhas de rato) | Padrão |

> **Mouse ears** (**Brim type: Painted** + ferramenta de pintura de brim, ou "brim ears"): em vez de brim em volta de toda a peça, cria **pequenos discos** apenas nos **cantos**, que é onde o warping começa. Imprime rápido, desperdiça pouco e é fácil de remover. Ótimo para PLA/PETG e peças retangulares.

### 8.3 Special mode

| Opção | O que faz |
| :--- | :--- |
| **Slicing mode** | **Regular**, **Even-odd** (corrige malhas com sobreposição), **Close holes** (fecha furos no modelo) |
| **Print sequence** | **By layer** (padrão) ou **By object** (completa um objeto antes do outro — exige **Extruder clearance** e cuidado com altura) |
| **Spiral vase** | Modo vaso (parede única contínua, sem seam) — equivalente ao **Spiralize** do Cura |
| **Timelapse** | **Traditional** ou **Smooth** (Smooth exige prime tower em alguns casos) — veja em [Calibração e ferramentas](calibracao-ferramentas.md#4-g-code-preview-timelapse-e-troca-de-cor) |
| **Fuzzy Skin** | **None**, **Contour**, **Contour and hole**, **All walls** |
| **Fuzzy skin thickness** / **Fuzzy skin point distance** | Amplitude e densidade da textura. 0.2–0.3 mm e 0.8 mm típicos |

> **Fuzzy skin**: aplica "tremor" aleatório na parede externa, criando textura áspera/antiderrapante e escondendo linhas de camada e imperfeições. Versões recentes (2.3+) acrescentam modos como **Displacement**, **Extrusion**, **Combined** e tipos de ruído (**Perlin**, **Billow**, **Ridged Multi**, **Voronoi**) — ver sua versão.

### 8.4 G-code output

| Opção | O que faz |
| :--- | :--- |
| **Reduce infill retraction** | Evita retrair quando o movimento fica dentro do infill (menos retrações, menos desgaste) |
| **Label objects** | Escreve rótulos por objeto (necessário para **Exclude objects** no Klipper) |
| **Exclude objects** | Permite cancelar objetos individuais |
| **Add line number** | Numera linhas do G-code (debug) |
| **Verbose G-code** | Comentários detalhados |
| **Filename format** | Template do nome do arquivo (ex.: `{input_filename_base}_{filament_type[0]}_{print_time}.gcode`) |
| **Post-processing scripts** | Executa scripts no G-code gerado |
| **G-code substitution** | Troca de textos no G-code (regex) |

### 8.5 Travel (Avoid crossing walls)

Em algumas versões estas opções ficam em **Others** ou na aba **Speed**; use a busca.

| Opção | O que faz | Valor típico |
| :--- | :--- | :--- |
| **Avoid crossing walls** | Faz o bico **contornar** por dentro em vez de cruzar a parede (equivalente ao **Combing** do Cura / **Avoid crossing perimeters** do PrusaSlicer). Reduz marcas ("zits") e stringing visível | Ligado em peças com superfície visível |
| **Avoid crossing walls — Max detour length** | Distância máxima de desvio aceitável antes de aceitar cruzar | 0–2 mm (0 = sem limite) ou em % |

> **Dica**: **Avoid crossing walls** pode aumentar o tempo de impressão; combine com **Retraction minimum travel** (para não retrair em viagens curtas). Se aparecem marcas de bico em paredes, ative.

### 8.6 Outras opções frequentes

| Opção | Aba | O que faz |
| :--- | :--- | :--- |
| **Draft shield** | Skirt | Proteção contra ar |
| **Enable arc fitting** | Quality | G2/G3 |
| **Detect narrow internal solid infill** | Others | Melhora cobertura em áreas finas |
| **Process notes** | Notes | Observações livres |

---

## 9. Overrides por objeto e por filamento

* **Per-object settings** (clique direito em um objeto > **Add settings**): sobrepõe qualquer opção do Process **apenas naquele objeto** — por exemplo, 5 wall loops e 40% infill numa peça funcional e 2/10% em outra, na mesma mesa.
* **Modifiers** (clique direito > **Add modifier**: **Cube**, **Cylinder**, **Sphere**, **Slab**, **Cone** e outros): região geométrica dentro de um objeto com configurações próprias (ex.: **infill 100%** só ao redor de um furo de parafuso, ou **extra wall loops** numa região).
* **Per-filament overrides**: veja 2.3.

Detalhes e exemplos em [Calibração e ferramentas](calibracao-ferramentas.md#2-ferramentas-de-objeto).

---

Voltar: [Introdução e interface](README.md). Continua em: [Calibração, ferramentas, troubleshooting e receitas](calibracao-ferramentas.md).
