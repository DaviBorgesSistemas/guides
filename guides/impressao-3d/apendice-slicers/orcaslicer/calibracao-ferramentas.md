# OrcaSlicer — Calibração, Ferramentas, Troubleshooting e Receitas

Parte 3 do guia de OrcaSlicer ([índice do OrcaSlicer](README.md)). Configurações aba por aba estão em [Configurações](configuracoes.md).

> **Sobre versões**: o menu **Calibration** e os nomes dos testes variam entre 2.1, 2.2 e 2.3. Testes de **Input shaping** e **Cornering/Junction deviation** só existem em versões recentes (2.3+) e dependem do firmware. Faixas numéricas aqui são as **sugestões padrão** do próprio assistente — confira a janela de cada teste na sua versão antes de rodar.

## Índice

1. [Calibração integrada](#1-calibração-integrada)
2. [Ferramentas de objeto](#2-ferramentas-de-objeto)
3. [Multi-plate, auto-arrange e orient](#3-multi-plate-auto-arrange-e-orient)
4. [G-code preview, timelapse e troca de cor](#4-g-code-preview-timelapse-e-troca-de-cor)
5. [Perfis do usuário e importação](#5-perfis-do-usuário-e-importação)
6. [Atalhos de teclado](#6-atalhos-de-teclado)
7. [Troubleshooting (defeito → causa → opção)](#7-troubleshooting-defeito--causa--opção)
8. [Ordem recomendada de calibração](#8-ordem-recomendada-de-calibração)
9. [Receitas de perfis (Ender 3 V2, 0.4 mm)](#9-receitas-de-perfis-ender-3-v2-04-mm)
10. [Equivalência Cura x PrusaSlicer x OrcaSlicer](#10-equivalência-cura-x-prusaslicer-x-orcaslicer)
11. [Links oficiais](#11-links-oficiais)

---

## 1. Calibração integrada

O menu **Calibration** (aba/menu na barra superior) gera modelos de teste já fatiados com os parâmetros certos, usando seu **Printer**, **Filament** e **Process** atuais. Fluxo geral: selecione os perfis → abra o teste → ajuste start/end/step → **Calibrate** → fatie e imprima → leia o resultado → **grave o valor no perfil de filamento**.

> **Regras de ouro**:
> 1. Calibre **com o filamento seco** e o bico limpo (veja [manutenção](../../04-manutencao-e-setup.md)).
> 2. Calibre sempre com a **mesma altura de camada e perfil de velocidade** que você vai usar (o resultado vale para aquele regime).
> 3. Faça **um teste por vez** e na ordem da seção 8.
> 4. Tire foto do resultado — a leitura "a olho" melhora comparando.

### 1.1 Temperature tower (Temperature)

**Para quê**: achar a temperatura ótima do bico para um filamento (aderência de camadas, overhangs, stringing, brilho).

**Como**: **Calibration > Temperature** → escolha o tipo (PLA, ABS/ASA, PETG, TPU, PA-CF, PET-CF, Custom) — o Orca preenche faixas padrão. Exemplos de padrão do assistente (podem variar na sua versão): PLA 230→190, PETG 250→230, ABS/ASA 270→230, TPU 240→210, **step 5 °C**. Se quiser, ajuste **Start temp**, **End temp** e **Temp step**.

> **Ender 3 V2 de fábrica**: o hotend tem **tubo PTFE até o bico**, então **edite a faixa para não passar de ~240 °C** antes de gerar a torre (ex.: PLA 220→190, PETG 240→220, ABS/ASA 240→225, TPU 235→210). As predefinições **PA-CF / PET-CF** (fibra de carbono, abrasivos) **não se aplicam** sem bico endurecido e hotend all-metal.

A torre tem vários blocos, cada um impresso a uma temperatura diferente (a temperatura vai **diminuindo** conforme a altura, de **End** para **Start** conforme configurado; os números aparecem gravados na peça — confira o rótulo de cada bloco na sua versão).

**Como ler**:

| Observação em cada bloco | O que indica |
| :--- | :--- |
| Overhangs/pontes limpos, sem stringing | Temperatura boa |
| Fiozinhos (stringing), superfície brilhante, gotejos | **Quente demais** |
| Camadas fracas, quebram ao dobrar, buracos, sem brilho | **Fria demais** |
| Pontes caídas | Quente demais ou pouco resfriamento |

Escolha o bloco que equilibra **resistência entre camadas** (teste dobrando) e **visual** (overhang, stringing). Grave em **Filament settings > Nozzle temperature** (Other layers). Para a 1ª camada (**Initial layer**), use +5 °C de adesão se necessário.

> **Dica**: se o melhor resultado ficar na ponta da faixa, repita o teste deslocando a faixa.

### 1.2 Flow rate (Pass 1 e Pass 2)

**Para quê**: acertar o **Flow ratio** (multiplicador de extrusão) do filamento — o coração da qualidade de superfície (topos lisos, paredes na medida).

**Passo a passo**:

1. **Calibration > Flow Rate**: o menu oferece **Pass 1** (grosseiro), **Pass 2** (fino) e, em versões recentes, **YOLO (Recommended)** / **YOLO (Perfectionist)** (versão rápida de ajuste fino em torno do valor atual — nome e disponibilidade variam).
2. Selecione **Pass 1** → o Orca gera uma placa com **vários blocos** com modificadores de fluxo (aprox. de **−20% a +20%**, em passos de 5%). Fatie e imprima.
3. Olhe a **superfície superior** de cada bloco (de preferência com luz rasante). Escolha o bloco **mais liso e uniforme**: sem buracos/sulcos (sub-extrusão) e sem arestas/ondas (sobre-extrusão).
4. Calcule: **novo Flow ratio = Flow ratio atual × (100 + modificador) / 100**. Ex.: atual 0.98 e o bloco bom é **−5** → 0.98 × 0.95 = **0.931**.
5. **Grave** o novo valor em Filament settings > **Flow ratio**.
6. Rode **Pass 2** (usa o valor gravado): blocos de **−9 a 0** em passos de 1. Escolha o melhor e aplique a mesma fórmula.

**Como ler a superfície**:

| Aspecto do bloco | Diagnóstico |
| :--- | :--- |
| Linhas separadas, buracos, topo "riscado" | **Sub-extrusão** (flow baixo) |
| Linhas se sobrepõem, topo áspero/ondulado, cantos inchados | **Sobre-extrusão** (flow alto) |
| Liso, linhas se tocam sem sobrar | **Ideal** |

> **Cuidado**: se o Flow ratio calibrado ficar muito fora da faixa (< 0.9 ou > 1.05), investigue **e-steps/rotation distance** (calibração do extrusor — veja o [manual de upgrade](../../ender3v2/manual-upgrade.md#7-calibração-pós-upgrade-obrigatória)), diâmetro real do filamento e umidade. Flow é para ajuste fino, não para corrigir um extrusor mal calibrado.

### 1.3 Pressure advance (Line / Pattern / Tower)

**Para quê**: pressure advance (PA) / Linear Advance compensa a pressão no bico quando a velocidade muda: **cantos mais quadrados**, sem "inchaço" nos cantos nem falhas depois deles.

> **Pré-requisito**: **Klipper** (nativo) ou **Marlin com Linear Advance**. Firmware original da Ender 3 V2 geralmente **não** tem — nesse caso o teste não mostra diferença. **Na V2 de fábrica, pule esta seção** (deixe **Enable pressure advance** desligado) e volte a ela só depois de gravar um Marlin com `LIN_ADVANCE` ou migrar para Klipper. Para confirmar, envie `M900` pelo terminal: "Unknown command" = sem Linear Advance.

**Métodos** (em **Calibration > Pressure Advance** → campo **Method**):

| Método | Como funciona | Quando usar |
| :--- | :--- | :--- |
| **PA Line** | Imprime várias **linhas** (lenta–rápida–lenta) com PA crescente. A linha com a transição mais uniforme indica o PA | **Recomendado** (rápido, claro) |
| **PA Pattern** | Imprime padrões de cantos (ângulos) com PA crescente; você olha a qualidade dos cantos | Para ver o efeito nos cantos |
| **PA Tower** | Torre com PA crescente por altura; usa `TUNING_TOWER` (Klipper) ou `M900` (Marlin) | Alternativa quando linhas são difíceis de ler |

**Parâmetros do teste** (ajuste conforme o tipo de extrusor): **Start PA**, **End PA**, **PA step**. Faixas típicas sugeridas pelo assistente/wiki: **Direct Drive** ~0 → 0.1 (passo 0.002); **Bowden** ~0 → 1.0 (passo 0.02) no Klipper/Marlin. Para Marlin, os valores K de Linear Advance costumam ser **maiores** que os de PA do Klipper em Bowden. Confirme na janela do teste.

**Passo a passo (PA Line)**:

1. Abra **Calibration > Pressure Advance**, escolha **Method: PA Line**, defina Start/End/Step e **Calibrate**.
2. Fatie e imprima (a primeira camada precisa estar perfeita — mesa nivelada).
3. Observe as linhas: cada uma tem um trecho **lento**, um **rápido** e outro **lento**; PA errado deixa a **linha rápida mais grossa/fina** ou deixa "dentes" na transição.
4. Escolha a linha em que a **espessura é uniforme** nas transições (sem engrossar no começo nem afinar no fim).
5. **Calcule o PA**: `PA = Start + (número da linha escolhida − 1) × Step` (a primeira linha corresponde ao Start PA; use os rótulos impressos na peça como referência).
6. Grave em **Filament settings > Pressure advance** e ligue **Enable pressure advance**.

**Como ler o PA Pattern** (cantos): cantos **arredondados e "gordos"** = PA baixo; cantos **com falha/vazio** logo depois do canto = PA alto; escolha o conjunto de cantos mais nítido sem falhas.

> **Dica**: PA muda com **material** (PLA ≠ PETG ≠ TPU), **temperatura** e **hotend**. Salve por filamento. Para TPU, PA costuma ser pequeno.

**Adaptive PA (beta)**: se você roda o teste em mais de uma combinação de **velocidade/aceleração** e coloca os pares em **Adaptive pressure advance measurements**, o Orca interpola o PA conforme a vazão. Para a maioria dos casos na Ender 3 V2, **um PA fixo** é suficiente.

### 1.4 Retraction test

**Para quê**: achar a menor retração que elimina stringing.

**Como**: **Calibration > Retraction test** → ajuste **Start retraction length** (0 mm), **End retraction length** (ex.: 2 mm direct drive; **8–10** em Bowden), **Step** (0.1 mm DD; 0.5 Bowden). A torre sobe aumentando a retração a cada nível (você vê os valores impressos). Imprima. Na **Ender 3 V2 de fábrica (Bowden)**, uma faixa de **0 → 7 mm** com passo 0.5 e **Retraction speed** fixa em **40–50 mm/s** já cobre o esperado (resultado típico 4–6 mm).

**Como ler**:

| Observação | Conclusão |
| :--- | :--- |
| Fiozinhos entre as duas colunas nos primeiros níveis, somem acima | A altura onde os fios param é a **retração mínima eficaz** |
| Fios em todos os níveis | Temperatura alta, filamento úmido, ou velocidade de retração insuficiente |
| Furos/sub-extrusão logo depois das viagens nos níveis altos | Retração **excessiva** |

**Aplicar**: calcule `Retraction length = Start + (altura do nível escolhido ÷ altura de cada nível) × Step` (os níveis têm altura fixa; a janela do teste indica) e some uma **pequena margem** (+0.2 mm DD, +0.5 mm Bowden). Grave em Filament **Setting Overrides** (ou em Printer > Retraction).

> **Cuidado**: se a retração necessária for absurda (> 1.5 mm no direct drive, > 7 mm no Bowden), o problema provavelmente é **umidade** (secar filamento) ou **temperatura** alta, não a retração.

### 1.5 Max volumetric speed

**Para quê**: descobrir a **maior vazão (mm³/s)** que o seu hotend derrete sem sub-extrusão — define **Max volumetric speed** do filamento (e quão rápido vale a pena imprimir).

**Como**: **Calibration > Max Volumetric Speed** → valores padrão do assistente: **Start** 5 mm³/s, **End** 20 mm³/s, **Step** 0.5 mm³/s (confira na janela). O teste é uma torre em espiral (vase) que **aumenta a vazão com a altura**. Imprima.

**Como ler**: observe até que **altura** a parede continua uniforme. Quando começam **buracos, camadas finas, ranhuras ou "vibração" por falha de extrusão**, o limite foi ultrapassado. Meça com paquímetro a altura **da base até o último ponto bom**.

**Cálculo**: `Max volumetric speed = Start + (altura medida em mm × Step)` (a janela do teste e o rótulo da peça explicam a relação exata para a sua versão). Aplique **10–15% de margem de segurança** (se deu 14, use 12) e grave em **Filament settings > Max volumetric speed**.

> **Dica**: com Ender 3 V2 original e hotend padrão, resultados na faixa de **~8–12 mm³/s** para PLA são comuns. Upgrades de hotend/bico (volcano, high-flow) elevam isso.

### 1.6 VFA (Vertical Fine Artifacts)

**Para quê**: encontrar **velocidades que causam faixas verticais** (ressonâncias/vibração do eixo/correia) — as "VFA".

**Como**: **Calibration > VFA** → **Start speed** (padrão ~40 mm/s), **End speed** (~200), **Step** (~10). A torre varia a velocidade a cada nível. Na **V2 de fábrica**, reduza o **End speed** para ~120 mm/s: acima disso o hotend com PTFE sub-extruda e o teste mistura falha de vazão com VFA.

**Como ler**: olhe a lateral com luz rasante. **Níveis com ondulações finas e regulares** = velocidades ruins; níveis lisos = velocidades boas. Ajuste **Outer wall speed** para ficar numa faixa lisa. Se as faixas aparecem em quase todas as velocidades, o problema é **mecânico**: correia frouxa/dura, roldanas, rolamentos, motor, mesa sem tensão.

### 1.7 Input shaping e Cornering (quando disponível)

> **Ender 3 V2**: o **Input shaping** **não se aplica** ao Marlin de fábrica — só após upgrade (Klipper, ou Marlin 2.1.x compilado com `INPUT_SHAPING`). O teste de **Cornering** com jerk clássico pode ser usado no Marlin stock, se a sua versão do Orca o oferecer (confira na sua versão do slicer).

* **Input shaping** (versões **2.3+**; precisa de firmware que suporte): o Orca gera uma torre/placa de teste (**Input shaping frequency** e **damping/zeta**) e emite os comandos do firmware. Em **Klipper** o fluxo recomendado ainda é usar o acelerômetro e `SHAPER_CALIBRATE` ([manual de upgrade](../../ender3v2/manual-upgrade.md#10-klipper--input-shaping-velocidade)). Em **Marlin 2.1.x** com `INPUT_SHAPING` compilado, o teste ajuda a achar frequências em X e Y manualmente (observe a torre de ringing: o nível onde os ecos nas bordas **desaparecem** indica a frequência).
* **Cornering** / **Junction deviation** (2.3+): torre/teste que varia o parâmetro de cantos (**Jerk** para Marlin clássico; **Junction deviation** para Marlin 2; no Klipper o equivalente (`square_corner_velocity`) é ajustado no `printer.cfg`). **Leitura**: menor valor = cantos mais limpos e mais lento; maior = mais rápido com mais ringing/bulge. Escolha o nível com o melhor equilíbrio entre nitidez do canto e ruído.

> **Cuidado**: nomes e comandos emitidos mudam rapidamente nestes dois testes. Leia o texto do G-code gerado (comandos `M593`, `M205`, `SET_INPUT_SHAPER` etc.) antes de imprimir e confirme que o seu firmware os aceita.

### 1.8 Testes complementares

* **Orca Tolerance Test** (menu **Calibration**): placa com furos e pinos em tolerâncias crescentes para decidir **X-Y hole compensation** e folgas de encaixe.
* **Cubo de calibração XYZ** (modelos externos): confere dimensões e **Precise wall**.

---

## 2. Ferramentas de objeto

Disponíveis na barra superior da **Prepare** e no clique direito sobre o objeto.

### 2.1 Variable layer height

Botão **Variable layer height** (barra superior). Modos: **Adaptive** (calcula pela inclinação: camadas finas em curvas, grossas em paredes retas), **Smooth** (suaviza transições), **Reset** e **Quality/Speed** (controle deslizante de equilíbrio). Também dá para **pintar** com mouse a camada desejada em cada região. Ótimo para figuras com topo curvo e base reta. Limites vêm de **Min/Max layer height** da impressora.

### 2.2 Paint-on supports

Ferramenta **Support painting** (atalho **L**). Escolha **Enforce** (força suporte) ou **Block** (impede) e pinte na superfície com o cursor — opções de **Pen** (pincel), **Smart fill** (por ângulo), **Bucket fill**, **Height range**, **Gap fill**. Para suportes manuais, defina o **Type** em **normal (manual)**/**tree (manual)**.

### 2.3 Seam painting

**Seam painting** (atalho **P**): **Enforce** e **Block** para a posição da costura (ex.: forçar a costura numa quina ou numa face traseira). Combine com **Seam position: Aligned**.

### 2.4 Brim ears (mouse ears)

Com **Brim type: Painted**, a ferramenta de pintura de brim permite colocar **orelhas** só onde você quer.

### 2.5 Modificadores e per-object settings

* Clique direito no objeto → **Add settings** (opções por objeto) ou **Add modifier** (Cube, Cylinder, Sphere, Slab, Cone/tipos disponíveis) ou **Negative part** (subtração), **Support blocker**, **Support enforcer**.
* Exemplo: **furo com parafuso** → cilindro modificador ao redor, **Infill 100%** e **Wall loops +2**; **topo liso** → modificador na região com ironing; **região flexível** → infill diferente.
* Os overrides também funcionam na lista de objetos (o ícone de "pílula" mostra o que foi alterado) e podem ser **por camada**: **Height range modifier** (faixa de altura) para mudar configuração em alturas específicas.

### 2.6 Cut

Ferramenta **Cut** (atalho **C**): corta o objeto com um plano. Opções: manter **Upper part**, **Lower part**, **Place on cut** (apoia o lado cortado na mesa), **Flip**, **Connectors** (pinos/encaixes **Plug**, **Dowel**, **Snap**) para peças que serão coladas/montadas depois. Para peças maiores que a mesa.

### 2.7 Assembly (Assemble)

Ferramenta **Assemble** (visualiza as peças do objeto montadas) — útil com multi-parte/multi-cor para ver como as partes se encaixam após cortes/connectors.

### 2.8 Text e emboss

Ferramenta **Text** (atalho **T**): insere texto 3D (ou o objeto de relevo/gravação). Opções: **Font**, **Size/Height/Depth**, **Style (bold/italic)**, **Use surface** (cola o texto em superfície curva), **Operation** (**Part** adiciona relevo, **Negative part** grava (debossed), **Modifier**). Para relevo e gravação em plaquetas.

### 2.9 Outras úteis

* **Measure** (atalho **U**): mede distâncias, ângulos e posiciona faces (usa a medida para alinhar peças).
* **Mesh boolean**: união, diferença e interseção de malhas.
* **Simplify model**: reduz triângulos de modelos pesados.
* **Fix model/Repair**: tenta reparar malhas com problemas (Orca avisa quando detecta erros).
* **Split to objects / Split to parts**: separa partes de um STL único.
* **Lay on face** (atalho **F**): apoia uma face escolhida na mesa.
* **Add negative part**, **Support blocker/enforcer volumes**.

---

## 3. Multi-plate, auto-arrange e orient

* **Multi-plate**: o projeto pode ter **várias placas virtuais** (abas de **Plate 1, 2...** acima da vista 3D; botão **+** para adicionar). Cada placa gera seu G-code. **Slice plate** fatia a placa atual; **Slice all** fatia todas. Mova objetos entre placas arrastando.
* **Auto-arrange** (**Arrange**, atalho **A**): reorganiza os objetos para caberem na mesa. Opções (ícone de engrenagem ao lado): **Spacing**, **Rotation**, **Align Y axis** etc. **Arrange selection** (Shift+A em versões recentes) organiza só o selecionado.
* **Auto orient** (**Orient**): busca a orientação que minimiza suportes/overhangs. Sempre revise — o algoritmo não conhece suas necessidades (ex.: resistência das camadas).

> **Dica de orientação**: peça sob **tração** deve ter as camadas **perpendiculares** à força (camadas se separam com facilidade ao longo de Z). Peças com furos de parafuso podem ficar melhores deitadas.

---

## 4. G-code preview, timelapse e troca de cor

### 4.1 G-code preview

Depois de **Slice plate**, a aba **Preview** mostra:

| Modo de cor (legenda) | Para que serve |
| :--- | :--- |
| **Line Type** | Ver Outer wall, Inner wall, Overhang wall, Sparse infill, Internal solid infill, Top surface, Bridge, Gap infill, Support, Skirt/Brim etc. — confira seam, paredes e suportes |
| **Speed** | Mapa de calor das velocidades — vê overhang desacelerando |
| **Fan speed** | Onde o ventilador sobe |
| **Temperature** | Temperaturas por camada |
| **Layer time** | Camadas curtas que vão desacelerar (small area cooling) |
| **Volumetric flow rate** | **Vazão (mm³/s)**: se está no limite do **Max volumetric speed**, o Orca desacelera — se o infill aparece sempre no teto, a velocidade pedida é inútil |
| **Tool / Color** | Cores em multicolor |

Use os **sliders** para percorrer camadas e movimentos; **Show travel** para ver as viagens (muitas viagens cruzando a peça = ligar **Avoid crossing walls** ou rever **Seam**). Verifique **primeira camada** e **pontes** antes de imprimir.

### 4.2 Timelapse

Opção **Process > Others > Special mode > Timelapse**: **Traditional** (para o bico a cada camada e tira foto) ou **Smooth** (usa torre para estabilizar — pode exigir prime tower; versão-dependente). Requer **Time lapse G-code** em **Printer settings > Machine G-code**.

* **Klipper**: use um plugin como **moonraker-timelapse**; o G-code da camada chama `TIMELAPSE_TAKE_FRAME`.
* **OctoPrint**: plugin **OctoLapse** ou "Octoprint-Timelapse" por camada.
* **Marlin**: estacione o bico em posição fixa (ex.: `G1 X0 Y220`) e dispare a câmera.

> **Dica**: timelapse traditional **aumenta o tempo** e deixa marcas de parada. Use apenas se for gravar de fato.

### 4.3 Troca de cor e pausa por camada

No **Preview**, passe o mouse sobre o **slider vertical** na camada desejada: aparece um ícone de **+** (adicionar). Opções:

| Ação | G-code gerado | Uso |
| :--- | :--- | :--- |
| **Add color change** | `Change filament G-code` (em geral **M600**) | Trocar filamento por camada (impressão multicolor "manual") |
| **Add pause** | **Pause G-code** (campo em Printer settings; Marlin costuma usar `M601` ou `M0`; Klipper `PAUSE`) | Inserir imã, porca, peça de metal, mudar algo |
| **Add custom G-code** | O que você escrever | Mudar temperatura, velocidade, fan por camada |
| **Add custom template** | Modelo definido em **Template Custom G-code** | Reaproveitar |

> **Cuidado**: **M600** exige que o firmware tenha `ADVANCED_PAUSE_FEATURE` / `FILAMENT_CHANGE_FEATURE`. O firmware original da Ender 3 V2 **pode não suportar** — teste numa camada baixa antes de uma impressão longa. Alternativa: pausa com `M0`/`M25` + `M104 S0` (cuidado com esfriar o bico por muito tempo) e retomar manualmente. No Klipper, defina macros `PAUSE`/`RESUME` e `M600` (macro). Após a pausa, sempre faça **purga** do bico antes de continuar.

Dica de troca de cor **limpa**: coloque a troca numa camada onde a base da cor nova tenha **sólido** (topo/base), não no meio do infill.

---

## 5. Perfis do usuário e importação

### 5.1 Salvar e organizar

* Altere o preset → clique no ícone de **Save** (disquete) → dê um **nome** (ex.: `Ender3V2 - PLA - 0.20 Padrão`).
* O preset de **usuário** herda de um de **sistema** e guarda só o que você alterou. Se o preset de sistema for atualizado, seu perfil acompanha o restante.
* **Dica de nomenclatura**: `Impressora - Material - Altura - Objetivo`. Separe **filamentos** (temperatura, fluxo, PA, retração, vol. speed, fan) dos **processos** (qualidade/velocidade/infill).
* **Delete preset** para apagar, **Rename** para renomear. Use **Compare presets** para auditar diferenças.

### 5.2 Exportar/importar

* **File > Export > Export Configs** (ou **Export Preset Bundle**): gera `.json`/`.zip` com seus perfis.
* **File > Import > Import Configs**: importa `.json`/`.zip`/bundle. Também há **.orca_filament/.orca_printer** (bundles).
* Backup manual: copie `%APPDATA%\OrcaSlicer\user` (veja o capítulo de instalação).

### 5.3 Importar do Cura / PrusaSlicer / Bambu Studio

| Origem | O que dá para importar | Observação |
| :--- | :--- | :--- |
| **Bambu Studio** | `.3mf` e perfis (`.json`) | Compatível (fork) — o mais direto |
| **PrusaSlicer** | **Projetos `.3mf`** abrem como projeto (geometria, objetos); **perfis `.ini`** podem ser importados em **Import Configs** em muitas versões, com **mapeamento parcial** | Verifique cada opção importada; valores podem ficar com unidades diferentes. **Não confie cegamente** — revise com **Compare presets** e refaça PA/retração |
| **Cura** | `.3mf` do Cura abre a geometria; **perfis do Cura (.curaprofile/.cfg) não são importados** diretamente | Recrie manualmente usando a [tabela de equivalência](#10-equivalência-cura-x-prusaslicer-x-orcaslicer) |

> **Dica**: o jeito mais robusto de "migrar" um perfil do Cura é **recriar** pelo perfil Creality + ajustes da tabela de equivalência e **recalibrar** fluxo/PA/temperatura no Orca. G-code antigo do Cura **não** serve — sempre refatie.

> **Cuidado**: um `.3mf` de projeto do Orca/Bambu carrega **os perfis dentro do arquivo**. Ao abrir, o Orca pergunta se deve **usar as configurações do projeto** ou manter as suas — fique atento antes de sobrescrever seus perfis.

---

## 6. Atalhos de teclado

Lista completa no próprio programa (menu **Help > Keyboard Shortcuts** ou tecla `?`). Atalhos mais comuns (podem variar um pouco por versão/SO):

| Atalho | Ação |
| :--- | :--- |
| **Ctrl+I** | Importar modelo |
| **Ctrl+R** | Slice plate |
| **Ctrl+G** | Exportar G-code (plate atual) |
| **Ctrl+S** / **Ctrl+Shift+S** | Salvar projeto / Salvar como |
| **Ctrl+Z** / **Ctrl+Y** | Desfazer / Refazer |
| **Ctrl+A** | Selecionar tudo |
| **Ctrl+C** / **Ctrl+V** | Copiar / colar objeto |
| **Delete** / **Ctrl+Delete** | Excluir selecionado / excluir tudo |
| **A** | Auto-arrange |
| **O** | Auto orient (pode variar) |
| **M** / **R** / **S** | Gizmo Mover / Girar / Escalar |
| **F** | Lay on face |
| **C** | Cut |
| **L** | Support painting |
| **P** | Seam painting |
| **T** | Text |
| **U** | Measure |
| **0–6** | Vistas: 0 = isométrica, 1 = topo, 2 = base, 3 = frente, 4 = trás, 5 = esquerda, 6 = direita |
| **Tab** | Alternar Prepare/Preview |
| **Roda do mouse** / **botão direito** / **botão do meio** | Zoom / girar / mover a câmera |
| **Shift+arrastar** | Seleção por caixa |

> **Dica**: se um atalho não funcionar, confira a lista oficial da sua versão. Ao fatiar um projeto grande, **Ctrl+R** salva muito tempo.

---

## 7. Troubleshooting (defeito → causa → opção)

Antes de mexer no slicer, lembre do **tripé**: confira primeiro a máquina (nivelamento, bico, tensão de correia — [guia de manutenção](../../04-manutencao-e-setup.md)) e o filamento (úmido?). Ajuste **uma opção por vez**.

| Defeito | Causa provável | Onde ajustar no Orca (opção) |
| :--- | :--- | :--- |
| **1ª camada não gruda** | Mesa suja/desnivelada, Z alto, temperatura baixa | Limpar mesa; reduzir Z offset (firmware); **Initial layer** speed 20–25; **Initial layer height** 0.2–0.28; **Initial layer** line width 0.45–0.5; **Bed temperature (Initial layer)** +5; brim |
| **Elephant foot (pé de elefante)** | Primeiras camadas amassadas por bico baixo/mesa quente | **Elephant foot compensation** 0.1–0.2; Z offset; reduzir **Bed temperature (Initial layer)**; fan antes |
| **Warping (cantos levantam)** | Contração térmica | **Brim** (**Brim width** 8–10, mouse ears); **Draft shield**; fan baixo; enclosure; **Bed temperature** +; **Raft** |
| **Stringing (fiozinhos)** | Temperatura alta, retração insuficiente, filamento úmido | **Retraction length**; temperatura (-5/-10 °C); secar filamento; **Wipe distance**; **Avoid crossing walls**; **Retraction minimum travel**; **Travel speed** + |
| **Blobs/zits na parede** | Seam/retração, pressão | **Seam position**; **Seam gap**; **Scarf joint seam**; **Wipe on loop**; **Pressure advance**; **Avoid crossing walls**; **Wipe while retracting** |
| **Seam muito visível** | Posição/forma da costura | **Seam position: Aligned/Back**; **Seam painting**; **Scarf joint seam**; **Seam gap** |
| **Sub-extrusão (buracos, linhas fracas)** | Fluxo baixo, temperatura baixa, entupimento parcial, vazão acima do limite | **Flow ratio** (calibrar); temperatura +5; **Max volumetric speed** (calibrar); reduzir velocidade; checar extrusor/bico |
| **Sobre-extrusão (topo áspero, cantos inchados)** | Fluxo alto | **Flow ratio** (calibrar); **Pressure advance**; **Top surface flow ratio** (se existir na sua versão) |
| **Topo com furos (pillowing)** | Pouco topo sólido, pouco infill/fan | **Top shell layers/thickness** +; **Sparse infill density** +; **Top surface pattern: Monotonic**; fan + |
| **Gaps entre infill e parede** | Infill não amarra | **Infill/Wall overlap** +; **Length of sparse infill anchor** + |
| **Pontes caindo (sagging)** | Muito quente, pouca ventilação, pouca velocidade | **Bridge flow** −; **Thick bridges** ligado; **Bridge speed** ~30–40; **Force cooling for overhangs and bridges**; temperatura − |
| **Overhangs enrolando / ruins** | Superfície sem apoio, pouco fan | **Slow down for overhangs**; **Overhang speed**; **Reverse on even**; **Detect overhang wall**; fan; **Make overhangs printable**; suporte |
| **Ghosting / ringing (ecos atrás de cantos)** | Aceleração/jerk altos, ressonância | **Acceleration** (outer wall) −; **Jerk** −; **Outer wall speed**; correias; Input shaping (só após upgrade de firmware) |
| **Faixas verticais finas (VFA)** | Ressonância de velocidade | Teste **VFA**; ajuste **Outer wall speed** |
| **Cantos arredondados + vazio após cantos** | PA ausente/errado | **Pressure advance** (calibrar) |
| **Dimensões erradas (peça menor/maior)** | Flow, encolhimento, offset | **X-Y contour compensation**; **Precise wall**; **Shrinkage**; **e-steps** |
| **Furos menores que o desenho** | Escoamento e deformação | **X-Y hole compensation**; **Convert holes to polyholes** |
| **Paredes finas sumindo/gaps** | Largura menor que 2 linhas | **Wall generator: Arachne**; **Detect thin wall**; **Minimum wall width** |
| **Peça "fraca" entre camadas** | Temperatura baixa, fan alto, camada fina | Temperatura +5; fan −; **Wall loops** +; orientação da peça |
| **Suporte difícil de remover / marca a peça** | Z distance pequeno, interface densa | **Top Z distance** +; **Interface pattern spacing** +; **Tree/Organic**; **Snug** |
| **Suporte instável/cai** | Pouca adesão do suporte | **Brim** sob suporte; **Tree support brim width**; **On build plate only** |
| **Topos ásperos** | Padrão, velocidade, fluxo | **Top surface pattern: Monotonic**; **Top surface** speed −; **Ironing**; **Flow ratio** |
| **Marcas de bico em paredes** | Viagem sobre paredes | **Avoid crossing walls**; **Wipe**; **Z-hop** com cuidado |
| **Peça desprende no meio da impressão** | Pouca adesão, warping | **Brim**, limpeza da mesa, **Initial layer** + largura, temperatura da mesa |
| **Entupimento/falhas na retração (Bowden)** | Retração demais, heat creep | **Retraction length** −; **Retraction speed**; fan do heatbreak; secar filamento |
| **"Dentes" ou rastro de estabilização em curvas** | Resolução alta em firmware lento | **Resolution** +; **Arc fitting** (se firmware suportar) |
| **Ruído/vibração em infill gyroid** | Gyroid + aceleração | **Sparse infill pattern** (Cubic/Grid); **Sparse infill** speed −; aceleração |
| **Camadas defasadas (layer shift)** | Aceleração/velocidade altas, correia solta, travel rápido | **Acceleration/Travel speed** −; tensionar correias; verificar driver/motor |

> **Dica**: se o defeito aparece em uma região específica, use **modifier** ou **per-object settings** em vez de mudar o perfil global.

---

## 8. Ordem recomendada de calibração

1. **Máquina**: mesa nivelada, correias, bico limpo, e-steps/rotation distance conferidos ([manual de upgrade](../../ender3v2/manual-upgrade.md#7-calibração-pós-upgrade-obrigatória)).
2. **Filamento seco**.
3. **Temperature tower** → temperatura.
4. **Max volumetric speed** → vazão máxima.
5. **Flow rate** (Pass 1 → Pass 2).
6. **Pressure advance** (se o firmware suporta; na V2 de fábrica, pule).
7. **Retraction test**.
8. **VFA** (e Input shaping/Cornering, se disponível; input shaping só após upgrade de firmware).
9. Salve tudo como **perfil de filamento** (`Marca - Material - cor`).
10. **Tolerance test** para hole/contour compensation (opcional).

Repita 3 a 7 para cada **filamento novo** (inclusive cor diferente da mesma marca, se a diferença for grande).

---

## 9. Receitas de perfis (Ender 3 V2, 0.4 mm)

> **Aviso importante**: são **pontos de partida conservadores** para uma Ender 3 V2 **de fábrica** (Bowden, firmware Marlin, hotend original com tubo PTFE). Com direct drive, hotend all-metal ou Klipper+input shaping, você pode ir mais rápido. Valores de temperatura e fan variam com a marca do filamento — calibre com a seção 1. Detalhes sobre os materiais no [guia de materiais](../../03-materiais-filamentos.md).

### 9.1 PLA

| Opção | Rápido | Padrão | Qualidade | Funcional |
| :--- | :--- | :--- | :--- | :--- |
| **Layer height** | 0.28 | 0.20 | 0.12 | 0.20 |
| **Initial layer height** | 0.28 | 0.2 | 0.2 | 0.2 |
| **Wall loops** | 2 | 3 | 3 | 4 |
| **Top/Bottom shell layers** | 4/3 | 5/4 | 8/6 | 6/5 |
| **Sparse infill** | 10% Grid | 15% Cubic/Grid | 15% Gyroid | 30–40% Cubic/Gyroid |
| **Outer wall speed** | 45 | 35 | 25 | 30 |
| **Inner wall / Infill speed** | 60/80 | 50/60 | 40/50 | 45/60 |
| **Top surface speed** | 40 | 35 | 30 | 35 |
| **Bridge speed** | 30 | 30 | 25 | 30 |
| **Acceleration** (Marlin original) | 800 | 500 | 300 | 500 |
| **Nozzle temp** | 210–215 | 205–210 | 200–205 | 210 |
| **Bed temp** | 60 | 60 | 60 | 60 |
| **Fan (min/max)** | 100% | 100% | 100% | 80–100% |
| **Max volumetric speed** | 10–12 | 10 | 8–10 | 10 |
| **Retraction (Bowden / DD)** | 5/1.0 | 5/0.8 | 5/0.8 | 5/0.8 |
| **Ironing** | Não | Não | Topmost | Não |
| **Brim** | Auto/skirt | Skirt | Skirt | Skirt/Brim |

### 9.2 PETG

| Opção | Rápido | Padrão | Qualidade | Funcional |
| :--- | :--- | :--- | :--- | :--- |
| **Layer height** | 0.28 | 0.20 | 0.16 | 0.20 |
| **Wall loops** | 2 | 3 | 3 | 4 |
| **Top/Bottom shell layers** | 5/4 | 5/4 | 7/5 | 6/5 |
| **Sparse infill** | 15% Grid | 20% Cubic/Grid | 15% Gyroid | 30–40% Cubic/Gyroid |
| **Outer wall speed** | 35 | 30 | 25 | 30 |
| **Inner wall / Infill speed** | 50/60 | 45/55 | 40/50 | 45/55 |
| **Bridge speed** | 25 | 25 | 20 | 25 |
| **Nozzle temp** | 235–240 | 230–240 | 230–235 | 240 (teto do hotend com PTFE) |
| **Bed temp** | 75–80 | 70–80 | 70–75 | 75–80 |
| **Fan (min/max)** | 30/50% | 30/60% | 30/60% | 20/40% |
| **Force cooling for overhangs and bridges** | Sim | Sim | Sim | Sim |
| **Max volumetric speed** | 8–10 | 7–9 | 6–8 | 7–9 |
| **Retraction (Bowden / DD)** | 5/0.8 | 5/0.8 | 5/0.8 | 5/0.8 |
| **Top Z distance** (suporte) | 0.25 | 0.25 | 0.3 | 0.25 |

> **Cuidado**: PETG **gruda demais** em PEI liso e no vidro da V2 (pode arrancar lascas do revestimento) — use cola em bastão como barreira ou mesa texturizada. **Z offset** um pouco mais alto que no PLA (evita esmagar a 1ª camada). Stringing é mais frequente: **retração, Wipe, Avoid crossing walls**, secar filamento.

### 9.3 ABS / ASA

| Opção | Rápido | Padrão | Qualidade | Funcional |
| :--- | :--- | :--- | :--- | :--- |
| **Layer height** | 0.28 | 0.20 | 0.16 | 0.20 |
| **Wall loops** | 2 | 3 | 3 | 4 |
| **Sparse infill** | 10% Grid | 15–20% | 15% Gyroid | 30–40% Cubic |
| **Outer wall speed** | 40 | 35 | 30 | 35 |
| **Inner / Infill speed** | 55/65 | 50/60 | 45/55 | 50/60 |
| **Nozzle temp** | 235–240 | 235–240 | 235–240 | 240 (245–255 só com all-metal) |
| **Bed temp** | 95–100 | 95–100 | 95–100 | 100 |
| **Fan** | 0–10% | 0–15% | 10–20% | 0–10% |
| **Draft shield** | Sim (sem enclosure) | Sim | Sim | Sim |
| **Brim width** | 8–10 | 8–10 | 8–10 | 10 |
| **Shrinkage (XY)** | Calibrar (0.5–1%) | Calibrar | Calibrar | Calibrar |
| **Max volumetric speed** | 10–12 | 10 | 8–10 | 10 |
| **Retraction (Bowden / DD)** | 5/0.8 | 5/0.8 | 5/0.8 | 5/0.8 |

> **Cuidado**: ABS emite **vapores** (estireno). Imprima em local ventilado e, de preferência, em **enclosure** — também reduz warping e rachaduras entre camadas. A V2 não tem enclosure de fábrica: sem ele, só peças pequenas, com **Draft shield** ligado. Veja [materiais](../../03-materiais-filamentos.md).

### 9.4 TPU (flexível)

| Opção | Padrão (rápido não faz sentido) | Qualidade |
| :--- | :--- | :--- |
| **Layer height** | 0.20 | 0.16 |
| **Wall loops** | 3 | 3 |
| **Sparse infill** | 15–25% Gyroid/Concentric | idem |
| **Outer / Inner speed** | 20–25 | 15–20 |
| **Infill speed** | 25–30 | 20–25 |
| **Bridge speed** | 15–20 | 15 |
| **Acceleration** | 300–500 | 300 |
| **Nozzle temp** | 220–235 | 220–230 |
| **Bed temp** | 40–60 | 40–60 |
| **Fan** | 50–100% | 50–100% |
| **Max volumetric speed** | 2–4 | 2–3 |
| **Retraction** | **Direct Drive**: 0.5–1.0 mm, ou desligada. **Bowden**: 1–3 mm a ≤ 25 mm/s (difícil; direct drive é fortemente recomendado) | idem |
| **Z-hop** | Desligado | Desligado |

> **Cuidado**: TPU em **Bowden** original da Ender 3 V2 costuma enroscar no caminho do extrusor — o ideal é **direct drive** (veja o [manual de upgrade](../../ender3v2/manual-upgrade.md#5-prioridade-4--extrusora-direct-drive)). Mantenha o filamento seco, **Max volumetric speed** muito baixa e velocidades constantes. **Pressure advance** pequeno ou desligado. Desligue **Slow down for overhangs** agressivo (TPU sofre com mudanças bruscas de velocidade).

### 9.5 Como usar as receitas

1. Parta do perfil **Creality Ender-3 V2** do Orca, crie uma cópia e ajuste conforme a tabela.
2. Rode a calibração (seção 1) e ajuste **Flow ratio**, **PA** (só se o firmware tiver Linear Advance), **Max volumetric speed**, temperatura e retração.
3. Salve **processos** (Rápido/Padrão/Qualidade/Funcional) separadamente dos **filamentos**.
4. Teste com **3DBenchy** (ver [guia de fatiamento](../../05-fatiamento.md)).

---

## 10. Equivalência Cura x PrusaSlicer x OrcaSlicer

| Conceito | Cura | PrusaSlicer | OrcaSlicer |
| :--- | :--- | :--- | :--- |
| Altura de camada | Layer Height | Layer height | **Layer height** (Quality) |
| Altura da 1ª camada | Initial Layer Height | First layer height | **Initial layer height** |
| Largura de linha | Line Width (e por tipo) | Extrusion width | **Line width** (por tipo) |
| Nº de paredes | Wall Line Count | Perimeters | **Wall loops** (Strength) |
| Camadas do topo | Top Layers | Top solid layers | **Top shell layers** |
| Camadas da base | Bottom Layers | Bottom solid layers | **Bottom shell layers** |
| Densidade de infill | Infill Density | Fill density | **Sparse infill density** |
| Padrão de infill | Infill Pattern | Fill pattern | **Sparse infill pattern** |
| Temperatura do bico | Printing Temperature | Temperature | **Nozzle temperature** (Filament) |
| Temperatura da mesa | Build Plate Temperature | Bed temperature | **Bed temperature** (por tipo de plate) |
| Fluxo | Flow | Extrusion multiplier | **Flow ratio** (Filament) |
| Velocidade de impressão | Print Speed | Speed (perimeters/infill...) | **Speed** (por tipo de linha) |
| Velocidade da parede externa | Outer Wall Speed | External perimeters | **Outer wall** (Speed) |
| Velocidade de viagem | Travel Speed | Travel speed | **Travel** (Speed) |
| Aceleração | Acceleration Control | Acceleration (por tipo) | **Acceleration** (por tipo) |
| Jerk | Jerk Control | Jerk (ou junction dev.) | **Jerk** (ou Junction deviation) |
| Retração | Retraction Distance | Retraction length | **Retraction length** (Printer/Filament override) |
| Velocidade de retração | Retraction Speed | Retraction speed | **Retraction speed** |
| Z-hop | Z Hop When Retracted | Lift Z | **Z-hop height** |
| Combing | Combing Mode | Avoid crossing perimeters | **Avoid crossing walls** |
| Posição da costura | Z Seam Alignment | Seam position | **Seam position** |
| Costura suave | — | — | **Scarf joint seam** |
| Suportes | Generate Support | Generate support material | **Enable support** |
| Ângulo de suporte | Support Overhang Angle | Overhang threshold | **Threshold angle** |
| Tipo de suporte | Support structure: Normal/Tree | Supports: Normal/Organic | **Type/Style: normal/tree/organic** |
| Distância Z do suporte | Support Z Distance | Contact Z distance | **Top Z distance** |
| Skirt | Skirt | Skirt | **Skirt** |
| Brim | Brim | Brim | **Brim type/width** |
| Raft | Raft | Raft layers | **Raft layers** |
| Ironing | Enable Ironing | Ironing | **Ironing type** |
| Pele fuzzy | Fuzzy Skin | Fuzzy skin | **Fuzzy Skin** |
| Vaso | Spiralize Outer Contour | Spiral vase | **Spiral vase** |
| Camada variável | Adaptive Layers | Variable layer height | **Variable layer height** |
| Expansão horizontal | Horizontal Expansion | XY size compensation | **X-Y contour compensation** |
| Pé de elefante | Initial Layer Horizontal Expansion | Elephant foot compensation | **Elephant foot compensation** |
| Compensação de furos | Hole Horizontal Expansion | (via XY size) | **X-Y hole compensation** |
| Arachne | Wall generator experimental/Arachne | Wall generator | **Wall generator** |
| Resfriamento de camada | Minimum Layer Time | Slowdown if layer time below | **Slow printing down for better layer cooling** + **Layer time** |
| Ventilador | Fan Speed | Fan speed | **Fan speed (min/max threshold)** |
| Vazão máxima | Maximum Flow Rate (se existir/plugin) | Max volumetric speed | **Max volumetric speed** |
| Pressure advance | — (plugin) | Pressure advance (G-code) | **Pressure advance** |
| Skirt de torre | Prime Tower | Wipe tower | **Prime tower** |
| Orientação automática | — (plugins) | Orient | **Auto orient** |
| Cancelar objeto | — | — | **Exclude objects** |
| Modificador | Per Model Settings | Modifiers | **Modifier / Per-object settings** |

> **Observação**: algumas linhas dependem da versão do slicer ou de plugins; nomes em inglês são os mais comuns para busca.

---

## 11. Links oficiais

* **Site oficial**: https://orcaslicer.com
* **Repositório (código, releases, issues)**: https://github.com/SoftFever/OrcaSlicer
* **Releases (downloads)**: https://github.com/SoftFever/OrcaSlicer/releases
* **Wiki oficial (documentação das opções e calibração)**: https://github.com/SoftFever/OrcaSlicer/wiki
* **Perfis de impressoras e filamentos**: pasta `resources/profiles` do repositório (por exemplo, `Creality`)
* **Discussões**: https://github.com/SoftFever/OrcaSlicer/discussions

> **Observação**: os endereços acima são os canônicos do projeto; se algum mudar, parta do repositório do GitHub. Confira sempre a **wiki** e o **changelog** da sua versão antes de depender de um recurso beta.

Voltar: [Introdução e interface](README.md) | [Configurações](configuracoes.md)
