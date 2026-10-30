# PrusaSlicer — Ferramentas, modificadores, calibração e recursos

Parte 4 do guia de PrusaSlicer. Voltar ao [índice do PrusaSlicer](README.md) · anterior: [Filament, Printer e Ender 3 V2](filament-printer-ender3v2.md).

---

## 1. Manipulação básica do modelo (herança do Slic3r)

Com o objeto selecionado, a sidebar mostra campos numéricos de **Position**, **Rotation** e **Scale**; as ferramentas (*gizmos*) aparecem à esquerda da cena 3D e têm teclas de atalho.

| Ferramenta | Tecla | O que faz |
|---|---|---|
| **Move** | `M` | Move o objeto/peça pela cena. |
| **Rotate** | `R` | Rotaciona nos 3 eixos (arraste os anéis; `Shift` trava em passos). |
| **Scale** | `S` | Escala uniforme ou por eixo. Use **Uniform scale** para não deformar. |
| **Place on face** | `F` | Clique numa face para **deitá-la na mesa** — a forma mais rápida de orientar. |
| **Cut** | `C` | Corta por plano (ver seção 5). |
| **Arrange** | `A` | Reorganiza todos os objetos na mesa automaticamente. `Shift+A` arruma só a seleção. Clique direito no botão para **ajustar espaçamento** e rotação. |
| **Measure** | `U` | Mede distâncias, ângulos e raios entre faces/arestas/pontos (2.6+). |
| **Paint-on supports** | `L` | Pinta onde adicionar/remover suporte (seção 3). |
| **Seam painting** | `P` | Pinta onde deve ficar (ou ser evitada) a costura (seção 4). |
| **Multimaterial painting** | `N` | Pinta cores/extrusores (seção 9). |
| **Mesh boolean** | `B` | União/diferença/interseção de volumes (seção 6). |
| **Emboss** | `T` | Texto 3D em relevo ou gravado (2.6+). |
| **SVG** | (clique direito > Add part > SVG) | Relevo/gravação a partir de arquivo SVG (2.6/2.7+; confira na sua versão). |

> **Dica**: para garantir a melhor orientação, pense em (a) minimizar suportes, (b) alinhar camadas com a direção de carga (peças se partem **entre** camadas), (c) deixar a face estética para cima ou lateral.

Outras ações (clique direito no objeto ou botões da barra): **Add instance / Remove instance**, **Set number of instances**, **Split to objects / Split to parts**, **Mirror**, **Reload from disk**, **Export as STL/OBJ**, **Fix through the Netfabb / Windows repair service** (varia por versão e plataforma — quando a malha tem erros, o PrusaSlicer avisa com um ícone de aviso na lista de objetos).

Estimativas: ao fatiar, a sidebar mostra **Used filament (m/g)**, **Estimated printing time** e custo (se *Cost* preenchido).

---

## 2. Variable layer height (altura de camada variável)

Permite camadas **finas onde há detalhe/curvas** e **grossas onde a parede é vertical** — mantém qualidade e reduz tempo.

1. Selecione o objeto → botão **Variable layer height** (barra à esquerda).
2. Aparecem controles: **Adaptive** (slider de qualidade: mais para qualidade ou para velocidade), **Smooth** (suaviza transições), **Reset**; ou **pinte** com o mouse na régua à direita (clique esquerdo diminui, direito aumenta, conforme dica na tela).
3. A altura mínima/máxima vem de **Printer Settings > Extruder 1 > Layer height limits**.
4. A faixa de camadas **substitui** o `Layer height` do print para aquele objeto.

> **Dica**: bom para miniaturas, bustos, vasos curvos e peças altas. Em peças rápidas, deixe o **Adaptive** pendendo ao lado "velocidade".
> **Cuidado**: transições bruscas entre alturas podem ficar visíveis; use **Smooth**.

---

## 3. Paint-on supports (suportes pintados)

1. Selecione o objeto e pressione `L`.
2. Escolha **Enforce** (forçar suporte) ou **Block** (bloquear); ajuste **Cursor size**, **Tool type** (*Brush, Smart fill, Bucket fill, Height range*) e *Highlight overhang* (mostra overhangs críticos).
3. Pinte na peça. **Clear** apaga, **Remove all** limpa tudo.

> **Dica**: combine com **Auto generated supports** desmarcado (Print Settings) para controle total; o suporte aparece só onde você pintou.

---

## 4. Seam painting

Costura (*seam*) é o ponto de início/fim de cada perímetro (marca vertical).

1. Selecione o objeto → `P`.
2. **Enforce** (a costura vai para a região pintada) ou **Block** (evita região).
3. Combine com **Seam position** (Aligned, Rear...) em Layers and perimeters (Print Settings). Costura posicionada em cantos vivos ou na face traseira é quase invisível.

---

## 5. Cortar (Cut)

Tecla `C`. Corta um objeto por plano em duas partes:

| Opção | Efeito |
|---|---|
| **Upper part / Lower part** | Manter, descartar ou virar objeto; opções *Keep*, *Place on cut*, *Flip upside down*. |
| **Cut to** | **Objects** (vira dois objetos) ou **Parts** (vira partes do mesmo objeto). |
| **Connectors** (2.6+) | Cria **pinos/encaixes** automaticamente para colar as metades. Tipos: *Plug*, *Dowel*; estilos *Prism/Frustum*; ajuste **Depth ratio**, **Size**, **Tolerance**. |
| **Cut by planar/oriented plane** | Posição/inclinação do plano. |

> **Dica**: peças que não cabem na mesa: corte em duas metades + conectores; ou corte para **orientar melhor** (cada metade com a face cortada na mesa).

---

## 6. Mesclar (parts, Mesh boolean, negative volume)

| Recurso | Uso |
|---|---|
| **Add part** (botão direito no objeto) | Adiciona um volume (STL/forma) ao objeto; partes unem-se na impressão. |
| **Add negative volume** | Subtrai um volume (furos, rebaixos) — funciona como "cortar". |
| **Add modifier** (ver seção 7) | Volume que aplica configurações a uma região. |
| **Mesh Boolean (`B`)** | União, Diferença e Interseção reais entre **malhas** (2.6+); gera nova malha. Requer malhas fechadas (manifold). |
| **Merge objects** | Em Plater, selecione vários objetos → botão direito → **Merge** (juntar em 1 objeto de várias partes, para aplicar configurações em conjunto). |

> **Cuidado**: Mesh Boolean exige malhas **sem buracos**; se falhar, repare o STL em outro software ou use *negative volume* (mais simples e sem alterar a malha).

---

## 7. Modificadores e blocos de infill

**Botão direito no objeto > Add modifier** (ou ícone na lista): **Box, Cylinder, Sphere, Slab, Gallery** (formas da Shape Gallery) — em seguida, **Add settings** para escolher *categorias* de opções (Layers and perimeters, Infill, Support, Speed, etc.) que **valem só dentro do modificador**.

Usos comuns:

| Objetivo | Como |
|---|---|
| **Reforçar uma região** (parafuso, dobradiça) | Modifier (cilindro/caixa) + **Perimeters = 4+**, **Fill density = 60–100%**, **Fill pattern = Gyroid/Rectilinear**. |
| **Zonas sem infill** | Modifier + **Fill density = 0%**. |
| **Bloco de infill diferente** | Modifier + **Fill pattern** distinto (ex.: gyroid só no meio). |
| **Support blocker/enforcer** | Botão direito > **Add support blocker/enforcer** — volumes que bloqueiam/forçam suporte. |
| **Textura de fuzzy skin só em uma região** | Modifier + **Fuzzy Skin**. |

Outras facilidades:

| Recurso | Efeito |
|---|---|
| **Add settings** por objeto (sem modificador) | Configura só aquele objeto sem alterar o preset global. |
| **Height range modifier** (clique direito > **Height range modifier**) | Define **faixas de altura (Z)** com configurações diferentes (ex.: infill 10% até 20 mm e 50% acima; ou temperatura diferente). Os campos de faixa são editáveis na lista de objetos. |
| **Layer range** | Mesma ideia de faixas de camada: em cada faixa, altere **Layer height** e outras opções. |

> **Dica**: "Custom settings por objeto" ficam salvos no projeto 3MF.

---

## 8. Troca de cor / pausa por altura Z (single extruder)

Para impressoras de **um extrusor**, é possível trocar o filamento em alturas específicas (ex.: texto em outra cor).

1. Fatie e vá para **Preview**.
2. No **slider vertical de camadas**, mova até a camada desejada e clique no **+** (ou clique direito no slider) para **Add color change (M600)** ou escolher uma opção do menu:

| Opção | G-code gerado |
|---|---|
| **Add color change** | Usa **Printer Settings > Custom G-code > Color Change G-code** (padrão `M600`). |
| **Add pause print** | **Pause Print G-code** (padrão `M601` em Prusa; em Marlin genérico, use `M0` ou `M25`). **Se vazio, a opção não aparece.** |
| **Add custom template** | **Template Custom G-code**. |
| **Add custom G-code** | G-code livre escrito na hora (ex.: `M104 S190` para mudar temperatura nessa altura). |

3. Exporte o G-code. O LCD pausa e pede para trocar o filamento.

> **Cuidado — Ender 3 V2**: o firmware de fábrica pode **não** ter `M600` (*ADVANCED_PAUSE_FEATURE*) ou ter comportamento limitado. Se `M600` não funcionar, defina **Color Change G-code** como `M0` (pausa) ou instale um Marlin com *Filament Change* habilitado. Teste antes de uma impressão longa.

> **Dica**: coloque a troca **uma camada antes** da altura do detalhe (para que a nova cor comece limpa).

---

## 9. Multi-material (múltiplos extrusores / MMU)

> **Não se aplica à Ender 3 V2** (um extrusor): mantido como referência. Para duas cores na V2, use a troca manual da seção 8.

* **Printer Settings > General > Extruders** define o número de extrusores; para **MMU/Palette** marque **Single Extruder Multi Material**.
* No **Plater**, cada objeto/parte pode ter **Extruder** diferente (clique direito > **Change extruder**, ou campo na lista).
* **Multimaterial painting** (`N`): selecione o extrusor (cor) e pinte a superfície.
* **Wipe tower** (Print Settings > Multiple Extruders): purga entre trocas — gasta filamento; reduza trocas e tamanho.
* **Ooze prevention**: abaixa a temperatura de extrusores inativos.
* Para trocas manuais em impressora de 1 extrusor, use a seção 8.

> **Cuidado — Marlin sem MMU**: para multi-material de verdade você precisa de firmware compatível (MMU, Palette, IDEX, etc.). Ender 3 V2 normal só faz **troca manual**.

---

## 10. Pós-processamento

### Post-processing scripts

Em **Print Settings > Output options > Post-processing scripts** (um por linha). O PrusaSlicer chama cada script **depois de gerar o G-code**, passando o **caminho do arquivo** como argumento. Variáveis de ambiente `SLIC3R_*` (todas as configurações, ex.: `SLIC3R_LAYER_HEIGHT`) ficam disponíveis; `SLIC3R_PP_OUTPUT_NAME` indica o nome final.

```text
"C:\Python313\python.exe" "C:\scripts\meu_pp.py"
```

Exemplo mínimo de script Python (insere uma linha de comentário no início):

```python
import sys
path = sys.argv[1]
with open(path, "r", encoding="utf-8") as f:
    lines = f.read().splitlines()
lines.insert(0, "; processado por meu_pp.py")
with open(path, "w", encoding="utf-8") as f:
    f.write("\n".join(lines) + "\n")
```

> **Cuidado**: se o script falhar, o PrusaSlicer aborta o export. Teste com `--verbose`/saída no console (use `prusa-slicer-console.exe`).

### G-code Substitutions

Mais simples que script: **Output options > G-code Substitutions** aplica *Find → Replace with* (com **Regular expression**, **Case insensitive**, **Whole word**, **Match single line**) em todo o G-code. Exemplo: trocar `M600` por `M0`.

> **Dica**: scripts úteis comunitários (ex.: Pressure Advance por altura, otimizar arcos, "silent mode"). Use só os que você entende.

---

## 11. Visualizador de G-code e pré-visualização

Depois do fatiamento, `Tab` alterna para **Preview**. Ao lado direito há:

| Controle | O que faz |
|---|---|
| **View type** | **Feature type** (perímetro, infill, suporte, ponte), **Height**, **Width**, **Speed**, **Fan speed**, **Temperature**, **Volumetric flow rate**, **Layer time (linear/log)**, **Tool**, **Color Print**. Ótimo para achar lugares onde a velocidade ou fluxo estouram. |
| **Slider vertical** | Seleciona a camada. Setas ↑/↓ navegam; **+** adiciona troca de cor/pausa (seção 8). |
| **Slider horizontal** | Percorre os movimentos dentro da camada atual (simula a trilha do bico). |
| **Legend** (`L`) | Mostra/oculta a legenda e cores. |
| **Show/hide** | **Travel, Wipe, Retractions, Deretractions, Seams, Tool marker, Shells, Legend.** |
| **Estimated times** | Tempo por tipo de movimento, **Estimated printing time (normal / silent)** e filamento usado. |

O **PrusaSlicer G-code Viewer** (atalho separado) abre qualquer `.gcode` gerado por qualquer slicer (Prusa, Cura, etc.) só para inspeção. A partir da 2.8 o visualizador foi reescrito (motor novo), mais rápido com G-codes grandes.

> **Dica**: antes de imprimir peças longas, faça sempre um *scroll* de camadas: veja a 1ª camada (contato com a mesa), as pontes, as ilhas sem suporte e a ordem dos perímetros.

### Enviar para a impressora (Physical printer)

Em **Printer Settings** (ícone de engrenagem ao lado do combo de impressora) > **Add physical printer**: escolha **Host type** (**OctoPrint**, **PrusaLink**, **Moonraker** (Klipper) e outros — a lista varia por versão), informe **Hostname/IP** e **API key**, teste com **Test**. Depois o botão **Send G-code** (ou **Print**) envia direto, sem cartão SD. Em *Output*, a **Print Host Upload Queue** (`Window`) lista os envios.

---

## 12. Calibração

> **Aviso importante**: a existência de um menu **Calibration** nativo com assistentes de *Temperature / Flow / Retraction / Max volumetric speed* **varia por versão e não consegui confirmar para toda a faixa 2.6–2.9** com certeza. Se você tem um menu `Calibration` na sua barra (ou algo similar no menu *Window*/*Help*), use-o; senão, siga os procedimentos manuais abaixo, que funcionam em qualquer versão. Conhece bem esse tipo de assistente quem usa **SuperSlicer** (menu Calibration) ou **OrcaSlicer** (calibração integrada completa).

Regras gerais: calibre **em ordem** e **mude uma variável por vez**: (1) E-steps do extrusor, (2) nivelamento/Z-offset, (3) temperatura, (4) fluxo (Extrusion multiplier), (5) retração, (6) Pressure/Linear Advance, (7) velocidade máxima volumétrica.

### 12.1 Temperature (torre de temperatura)

1. Baixe uma *temperature tower* (ex.: no Printables/Thingiverse) ou modele uma torre com blocos.
2. No **Preview**, adicione **Add custom G-code** em cada altura de bloco com `M104 S<temp>` (de cima para baixo, **decrescente**: de 220 → 190 em passos de 5, para PLA).
3. Imprima; escolha o bloco com melhor ponte, menos stringing e boa aderência de camadas. Registre em **Filament Settings > Temperature**.

### 12.2 Flow / Extrusion multiplier

1. Imprima um **cubo de calibração** com **Perimeters = 2**, **Fill density = 0%**, **Solid layers Top = 0** (ou use o "calibration cube vazado").
2. Meça a espessura real da parede com paquímetro (média de 4 pontos). A parede esperada = **2 × External perimeter width** (ex.: 0,45 × 2 = 0,90).
3. Novo multiplicador = `multiplicador_atual × (parede_esperada / parede_medida)`.
4. Anote em **Filament Settings > Filament > Extrusion multiplier**.

> **Dica**: antes disso, calibre os **E-steps** do extrusor (marque 100 mm de filamento, `M83`/`G1 E100 F100`, meça, corrija `M92 E`) — se estiver errado, o multiplier vira "gambiarra".

### 12.3 Retraction

1. Imprima um modelo de **torre de retração** (duas ou mais colunas finas separadas por vazio, que provocam stringing).
2. Imprima várias vezes variando **Length** em Printer Settings > Extruder 1 > Retraction (Bowden da V2: 3, 4, 5, 6, 7 mm a 40–50 mm/s; direct drive, só após upgrade: 0,5, 1, 1,5, 2 mm) e escolha o **menor** valor sem stringing. (Se usar firmware retraction, pode variar por altura com `M207 S<len>` inserido via **Add custom G-code** no slider de camadas.) Ver [Filament, Printer e Ender 3 V2 C.3](filament-printer-ender3v2.md#c3-retração-bowden-x-direct-drive).

### 12.4 Max volumetric speed

1. Imprima uma peça simples (ex.: vaso) em **Spiral vase**, com velocidade de perímetro alta e **Max volumetric speed = 0** (sem limite).
2. Aumente a velocidade ao longo da altura: via **Add custom G-code** com `M220 S<%>` (override de velocidade do Marlin/Klipper) em alturas crescentes do slider de camadas.
3. Quando começar a falhar (sub-extrusão, estalos), calcule `fluxo = largura × altura × velocidade` e configure em **Filament Settings > Advanced > Max volumetric speed** (~80–90% do ponto de falha).

---

## 13. Pressure Advance / Linear Advance

Compensa o atraso da pressão no bico em mudanças de velocidade: cantos mais limpos e extrusão uniforme.

| Firmware | Comando | Observação |
|---|---|---|
| **Marlin** | `M900 K<valor>` (Linear Advance) | Precisa estar **habilitado na compilação** (`LIN_ADVANCE`); em geral **não** vem no Marlin de fábrica da Ender 3 V2 (exige firmware customizado). Valores típicos de K: direct drive **0,02–0,10**; Bowden (caso da V2) bem maiores (≈0,3–1,5; varia muito). |
| **Klipper** (só após upgrade) | `SET_PRESSURE_ADVANCE ADVANCE=<valor>` | Típico direct drive 0,03–0,10; Bowden 0,3–1,0 (ou mais). Pode também ser definido no `printer.cfg`. |

Onde colocar no PrusaSlicer: **Filament Settings > Custom G-code > Start G-code** (valor *por filamento*). Para calibrar: *calibration pattern* em linhas/torre (Marlin/Klipper documentam o *tuning pattern*), escolha o K com cantos mais limpos sem lacunas.

> **Cuidado**: Linear Advance com **retração alta** ou **Arc fitting** pode interagir mal; calibre primeiro com retração normal.

---

## 14. Shape Gallery

`Window > Shape Gallery` (ou ícone no botão direito do objeto > Add part/modifier > **Gallery**). Biblioteca de formas prontas (cubos, cilindros, esferas, texto, setas, formas de teste, ou **seus próprios STL** adicionados à galeria). Úteis como **modificadores**, partes ou objetos de teste (torres, anéis). Em `Window > Shape Gallery` você pode **Add custom shape(s)** para guardar seus modelos recorrentes.

---

Continue para: [Troubleshooting, receitas e referência](troubleshooting-receitas-referencia.md).
