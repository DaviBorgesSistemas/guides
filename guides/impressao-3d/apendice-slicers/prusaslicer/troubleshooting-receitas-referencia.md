# PrusaSlicer — Troubleshooting, receitas, atalhos e referência

Parte 5 (final) do guia de PrusaSlicer. Voltar ao [índice do PrusaSlicer](README.md) · anterior: [Ferramentas e recursos](ferramentas-e-recursos.md).

> Lembre do **tripé** do capítulo [Fatiamento — Conceitos](../../05-fatiamento.md): antes de mexer no slicer, descarte problema físico (mesa desnivelada, bico sujo, correia frouxa, filamento úmido). Muitos defeitos abaixo têm **causa mecânica** que nenhuma opção resolve.

---

## 1. Troubleshooting: defeito → causa → opção do PrusaSlicer

| Defeito | Causa provável | Onde mexer no PrusaSlicer |
|---|---|---|
| **1ª camada não gruda / solta** | Mesa fria/suja, bico alto, camada fina, velocidade alta | **First layer height** (aumente p/ 0,25–0,3); **First layer speed** (15–20); **Bed — First layer** (+5 °C); **Skirt and brim > Brim width**; calibre **Z offset** (firmware); **Extrusion width — First layer** (0,5–0,6). |
| **Warping (cantos levantando)** | Contração térmica (ABS/PETG/PLA grande), corrente de ar | **Brim type/Brim width**; **Draft shield**; **Bed temperature**; ventoinha off nas camadas iniciais (**Disable fan for the first N layers**); enclosure. |
| **Pé de elefante (base alargada)** | Mesa quente demais, 1ª camada esmagada | **Elephant foot compensation** (0,1–0,25); reduza **Bed temp**; suba o Z offset. |
| **Stringing / "teias"** | Temperatura alta, retração baixa, filamento úmido, travel longo | **Retraction Length** (+); **Retraction Speed**; **Temperature** (−5 °C); **Avoid crossing perimeters**; **Minimum travel after retraction**; seque o filamento. |
| **Blobs / zits na costura** | Retração/pressão, seam em canto | **Seam position** (Aligned/Rear); **seam painting**; **Retract on layer change**; **Wipe while retracting**; **Linear Advance**. |
| **Sub-extrusão** (falhas, linhas fracas, topo com buracos) | Temperatura baixa, fluxo acima do limite, bico parcial entupido | **Max volumetric speed** (limitar); reduza **Speeds**; **Temperature** (+5); **Extrusion multiplier** (+). |
| **Super-extrusão** (parede grossa, blobs, dimensões erradas) | Multiplicador alto, E-steps errados | **Extrusion multiplier** (−); **Flow** calibrado; **Infill/perimeters overlap** (−). |
| **Pontes caindo (bridge drooping)** | Ventoinha fraca, velocidade, temperatura | **Bridges fan speed** (100%); **Bridges** speed (20–30); **Bridge flow ratio** (0,8–0,95); **Thick bridges** (desligue); **Temperature** (−5). |
| **Overhang ruim / superfícies rugosas** | Overhang sem suporte, ventoinha baixa | **Support material**; **Overhang threshold**; **Detect bridging perimeters**; **Extra perimeters on overhangs**; ventoinha 100%. |
| **Z-wobble / linhas horizontais repetidas** | Mecânica (eixo Z torto, fuso sujo) | Não é slicer. Verifique varão/ fuso, lubrifique ([manual de upgrade](../../ender3v2/manual-upgrade.md)). |
| **Ringing / ghosting** (ondulação após cantos) | Aceleração/jerk altos, correia frouxa, massa alta | **Acceleration control** (Perimeters/External perimeters menores); **Speed** externa menor; **Machine limits** (jerk/acceleration); **Klipper Input Shaping** (só após upgrade). |
| **Peça rachada entre camadas (delaminação)** | Temperatura baixa, ventoinha alta | **Temperature** (+), **Fan speed Max** (−); **Perimeters/Infill** mais; ABS: draft shield + enclosure. |
| **Lacunas entre paredes e infill** | Overlap baixo, extrusion width baixa | **Infill/perimeters overlap** (+); **Infill extrusion width** (+); **Infill before perimeters** (teste). |
| **Furos pequenos/encaixes apertados** | Super-extrusão, dimensão externa maior | **XY Size Compensation** (negativo); **Elephant foot compensation**; **Slice gap closing radius**; **Perimeters** (testar). |
| **Topo (top layer) com buracos ou "pillowing"** | Poucas camadas sólidas, infill baixo, ventoinha fraca | **Solid layers Top** (+, ou **Minimum shell thickness Top**); **Fill density** (+); **Top fill pattern: Monotonic**; ventoinha. |
| **Superfície superior com cicatrizes (ironing falha)** | Fluxo ou espaçamento errados | **Flow rate** (ironing 10–15%); **Spacing between ironing passes**. |
| **Peças pequenas deformam (derretem)** | Camada impressa rápido demais, falta resfriamento | **Slow down if layer print time is below** (↑ tempo mínimo); **Min print speed**; ventoinha 100%; imprimir 2+ peças. |
| **Entupimento / clique do extrusor** | Retração excessiva, temperatura baixa, velocidade alta | **Retraction Length** (−); **Max volumetric speed**; temperatura (+). |
| **Paredes finas com espessura estranha/ruído em detalhes** | Largura variável do Arachne | **Perimeter generator = Classic**; ajuste **Minimum perimeter width** / **Minimum feature size**. |
| **Marlin/Klipper recusa o G-code** | Comando incompatível (arcs, M900, M600...) | Confirme **G-code flavor**, desligue **Arc fitting**, remova comandos inexistentes. |
| **Tempo estimado muito errado** | Machine limits desconhecidos | **Printer Settings > Machine limits** com os valores reais do firmware. |

> **Dica**: mude **uma** opção por vez e documente o resultado. Salve cada versão do preset com nome (ex.: `PLA_v3_ret5`).

---

## 2. Atalhos de teclado

> O PrusaSlicer tem diálogo próprio: pressione `?` na janela principal (**Help > Keyboard Shortcuts**) para ver a lista completa da sua versão.

### Plater / 3D

| Tecla | Ação |
|---|---|
| `Ctrl+I` | Importar modelo (STL/3MF/OBJ/STEP...) |
| `Ctrl+G` | Exportar G-code |
| `Ctrl+R` | Fatiar agora (*Slice now*) |
| `Delete` / `Ctrl+Delete` | Remover seleção / remover todos |
| `Ctrl+A` | Selecionar tudo |
| `Esc` | Desmarcar |
| `Ctrl+C` / `Ctrl+V` | Copiar / colar objeto |
| `+` / `-` | Adicionar/remover instância |
| `Ctrl+Z` / `Ctrl+Y` | Desfazer / refazer |
| `A` / `Shift+A` | Arrange tudo / arrange seleção |
| `M` · `R` · `S` · `F` | Move · Rotate · Scale · Place on face |
| `C` | Cut |
| `L` · `P` · `N` | Paint-on supports · Seam painting · MMU painting |
| `U` | Measure |
| `B` | Mesh boolean |
| `T` | Emboss text |
| `Tab` | Alterna 3D/Preview |
| `0` `1` `2` `3` `4` `5` `6` | Vista Iso, Top, Bottom, Front, Rear, Left, Right |
| `Z` | Zoom ao objeto / seleção |
| `K` | Alterna câmera perspectiva/ortográfica |
| `Ctrl+P` | Preferences |
| `Ctrl+Q` | Sair |

> **Cuidado**: a lista exata (especialmente teclas de zoom/eixos) muda entre versões; use `?` para confirmar. Se um atalho não funcionar, verifique se o foco está na cena 3D e não num campo de texto.

### Preview

| Tecla | Ação |
|---|---|
| `↑` / `↓` | Camada acima/abaixo |
| `←` / `→` | Move no slider horizontal |
| `L` | Mostrar/ocultar legenda |

---

## 3. Receitas de perfil: Ender 3 V2 (0.4 mm)

> **Pontos de partida** para uma Ender 3 V2 **stock** (Marlin de fábrica, hotend com tubo PTFE até o bico (máx. ~240 °C), extrusor Bowden, mesa de vidro Carborundum (máx. ~100 °C), sem enclausuramento). Valores por marca variam: **sempre** use a faixa do rótulo da bobina e ajuste com torres de temperatura. Ver materiais em [03](../../03-materiais-filamentos.md). Para direct drive/upgrades, ajuste a retração (Filament, Printer e Ender 3 V2 C.3).

### Base comum (Print Settings)

| Opção | Valor |
|---|---|
| Layer height / First layer height | 0.20 / 0.20–0.28 |
| Perimeters | 2–3 |
| Solid layers Top / Bottom | 5 / 4 (ou Min shell Top 0.7 / Bottom 0.5) |
| Fill density / Fill pattern | 15–20% / Gyroid ou Cubic |
| Seam position | Aligned |
| Speeds | Perimeters 40–50 · External 25–35 · Infill 50 · Top solid 25–35 · Travel 120 · First layer 20 |
| Accel | 500 (Marlin stock) |
| Skirt | 1–3 loops, 5 mm |
| Support | Style Snug/Grid, Top contact Z 0.2, Interface layers 2 |

### PLA

| Opção | Valor |
|---|---|
| Extruder temp (First / Other) | 210 / 205 °C (faixa 190–215) |
| Bed (First / Other) | 60 / 60 °C (faixa 55–65) |
| Fan | Min 100 / Max 100 · Bridges 100 · Disable first 1–3 layers |
| Retração (Bowden) | 5 mm @ 40 mm/s (4–6) |
| Max volumetric speed | ~10 mm³/s (hotend stock; PLA+ pode menos) |
| Outros | Bridges 25 mm/s, Bridge flow ratio ~0.9 |

### PETG

| Opção | Valor |
|---|---|
| Extruder temp (First / Other) | 240 / 235 °C (faixa 225–240 no hotend stock; até 250 só com all-metal) |
| Bed (First / Other) | 80 / 75 °C (faixa 70–85) |
| Fan | Min 30–40 / Max 50–70 · Bridges 80–100 · Disable first 3–5 layers |
| Retração (Bowden) | 3–5 mm @ 25–35 mm/s (menos que PLA) |
| Velocidade | Perimeters 35–40 · Infill 40–50 · First layer 15–20 |
| Max volumetric speed | ~7–9 mm³/s |
| Outros | Z offset um pouco **mais alto** (PETG gruda forte em PEI/vidro limpo — use cola em bastão/limpeza para soltar; **PETG pode danificar PEI** se colado direto). Top contact Z maior em suportes (0.25–0.3) |

> **Cuidado**: PETG em vidro limpo grudando muito — use adesivo (Pritt) como *barreira*. Ele forma blobs/fios com retração e velocidade altas demais.

### ABS / ASA

| Opção | Valor |
|---|---|
| Extruder temp (First / Other) | 240 / 240 °C no hotend stock (teto do PTFE); 250 / 245 °C (faixa 230–255) só com all-metal |
| Bed (First / Other) | 100 / 95–100 °C (máximo prático da mesa da V2) |
| Fan | 0 (ou Max 20) · Bridges 50 · Disable first 5–10 layers |
| Adesão | **Brim 6–10 mm**, **Draft shield: Enabled**, mesa limpa com ABS slurry (acetona + ABS) |
| Retração (Bowden) | 4–6 mm @ 40 |
| Velocidade | Perimeters 40 · Infill 50 · First layer 20 |
| Outros | **Enclosure obrigatório** (a V2 não tem de fábrica: improvise uma caixa ou use draft shield, sabendo que peças grandes vão empenar); ventile bem o ambiente (fumos). |

> **Cuidado**: ABS emite vapores; imprima em local ventilado e **não deixe a impressora sem supervisão**. Ender 3 V2 sem upgrade de hotend pode não chegar a 250 °C com segurança (PTFE até ~240 °C; veja [manual de upgrade](../../ender3v2/manual-upgrade.md)).

### TPU (flexível)

| Opção | Valor |
|---|---|
| Extruder temp (First / Other) | 225 / 220 °C (faixa 210–235) |
| Bed (First / Other) | 40–60 °C |
| Fan | Min 50 / Max 100 (peças pequenas) |
| Retração | **Desligue ou use 0–1 mm** @ 15–20 mm/s (Bowden stock: 0–1 mm; use direct drive se possível) |
| Velocidade | **Todas 15–25 mm/s**, Travel 100, First layer 15 |
| Infill | Gyroid / Line 15–25% |
| Max volumetric speed | **2–3 mm³/s** |
| Outros | Desabilite **Wipe while retracting**; Linear Advance: valor baixo. Aperte menos o extrusor e use guia de filamento. |

> **Dica**: TPU em **Bowden** de fábrica da Ender 3 V2 é difícil; o ideal é direct drive + hotend com guia curto. Se for usar Bowden, imprima **bem devagar** (15 mm/s), sem retração, e evite folga entre extrusor e entrada do tubo.

---

## 4. Tabela de equivalência: Cura → PrusaSlicer

Nomes em inglês como aparecem na interface de cada programa. (Os de Cura variam por versão; os de PrusaSlicer, por versão e modo.)

| Cura | PrusaSlicer | Onde fica |
|---|---|---|
| Layer Height | **Layer height** | Print Settings > Layers and perimeters |
| Initial Layer Height | **First layer height** | idem |
| Wall Line Count | **Perimeters** | idem |
| Wall Thickness | (calculado) **Perimeters** × **Extrusion width** | — |
| Top Layers / Top Thickness | **Solid layers — Top** / **Minimum shell thickness — Top** | idem |
| Bottom Layers / Bottom Thickness | **Solid layers — Bottom** / **Minimum shell thickness — Bottom** | idem |
| Z Seam Alignment | **Seam position** | idem |
| Outer Wall Wipe Distance | **Wipe while retracting** (retração) | Printer/Filament |
| Print Outer Wall Before Inner Wall | **External perimeters first** | Layers and perimeters > Advanced |
| Combing Mode | **Avoid crossing perimeters** | Layers and perimeters > Quality |
| Infill Density | **Fill density** | Print Settings > Infill |
| Infill Pattern | **Fill pattern** | idem |
| — Grid / Lines / Triangles / Cubic / Concentric / Gyroid | Grid / **Rectilinear** (ou Line) / Triangles / Cubic / Concentric / Gyroid | idem |
| — Cubic Subdivision | **Adaptive Cubic** | idem |
| — Lightning | **Lightning** (2.6+) | idem |
| — Tri-Hexagon / Octet / Quarter Cubic / Zig Zag | sem equivalente exato (use Cubic / Triangles / Rectilinear) | — |
| Infill Before Walls | **Infill before perimeters** | Infill > Advanced |
| Gradual Infill | **Height range modifier** com densidades diferentes | Object list |
| Infill Layer Thickness | **Combine infill every n layers** | Infill |
| Printing Temperature | **Extruder — Other layers** | Filament Settings > Filament |
| Printing Temperature Initial Layer | **Extruder — First layer** | idem |
| Build Plate Temperature | **Bed — Other layers** / **First layer** | idem |
| Flow | **Extrusion multiplier** | Filament Settings > Filament |
| Enable Retraction / Retraction Distance | **Length** (0 = off) | Printer Settings > Extruder 1 > Retraction |
| Retraction Speed | **Retraction Speed** / **Deretraction Speed** | idem |
| Z Hop When Retracted | **Lift Z** | idem |
| Retraction Minimum Travel | **Minimum travel after retraction** | idem |
| Print Speed | **Perimeters / Infill / Solid infill** (por tipo) | Print Settings > Speed |
| Wall Speed / Outer Wall Speed | **Perimeters / External perimeters** | idem |
| Top/Bottom Speed | **Top solid infill** / **Solid infill** | idem |
| Travel Speed | **Travel** | idem |
| Initial Layer Speed | **First layer speed** | idem |
| Support Speed | **Support material** / **Support material interface** | idem |
| Acceleration Control / Jerk Control | **Acceleration control** / **Machine limits** (jerk) | Speed / Printer Settings |
| Enable Print Cooling | **Enable auto cooling** | Filament Settings > Cooling |
| Fan Speed / Regular & Maximum Fan Speed | **Fan speed — Min / Max** | idem |
| Initial Fan Speed | **Disable fan for the first N layers** | idem |
| Minimum Layer Time | **Slow down if layer print time is below** | idem |
| Minimum Speed | **Min print speed** | idem |
| Generate Support | **Generate support material** | Support material |
| Support Placement: Touching Buildplate / Everywhere | **Support on build plate only** (ligado/desligado) | idem |
| Support Overhang Angle | **Overhang threshold** (invertido: Prusa mede a partir da horizontal) | idem |
| Support Pattern | **Pattern** | idem |
| Support Density | **Pattern spacing** (inverso) | idem |
| Support Z Distance | **Top contact Z distance** | idem |
| Support X/Y Distance | **XY separation between an object and its support** | idem |
| Enable Support Interface | **Interface layers** | idem |
| Tree Support | **Style: Organic** (2.6+) | idem |
| Build Plate Adhesion Type: Skirt | **Skirt — Loops (minimum)**, **Distance from brim/object** | Skirt and brim |
| Build Plate Adhesion Type: Brim | **Brim type / Brim width** | idem |
| Build Plate Adhesion Type: Raft | **Raft layers** | Support material |
| Skirt Line Count | **Loops (minimum)** | Skirt and brim |
| Print Sequence: One at a Time | **Complete individual objects** | Output options |
| Enable Prime Tower | **Wipe tower — Enable** | Multiple Extruders |
| Horizontal Expansion | **XY Size Compensation** | Advanced |
| Initial Layer Horizontal Expansion | **Elephant foot compensation** | Advanced |
| Maximum Resolution / Maximum Deviation | **Slice resolution / G-code resolution** | Advanced |
| Fuzzy Skin | **Fuzzy skin** (Fuzzy Skin, thickness, point distance) | Layers and perimeters |
| Ironing | **Ironing** | Layers and perimeters > Ironing |
| Adaptive Layers | **Variable layer height** | Barra lateral |
| Support Blocker (Per Model Settings) | **Support blocker** | Botão direito |
| Per-Model Settings | **Add settings** por objeto/modificador | Botão direito |
| Pause at Height (extensão Post Processing) | **Add pause print** (slider) | Preview |
| Filament Change (post-processing) | **Add color change** (slider) | Preview |
| Coasting | **sem equivalente** | — |
| Z Offset | **Z offset** | Printer Settings > General |
| Machine Start G-code / End G-code | **Start G-code / End G-code** | Printer Settings > Custom G-code |
| Material Diameter | **Diameter** | Filament Settings |
| Nozzle Size | **Nozzle diameter** | Printer Settings > Extruder 1 |
| Machine Width/Depth/Height | **Bed shape** / **Max print height** | Printer Settings > General |
| Machine Center is Zero | **Origin** (no Bed shape) | idem |
| Build Plate Shape | **Rectangular / Circular / Custom** (Bed shape) | idem |
| Gcode Flavor | **G-code flavor** | idem |

> **Dica**: o **Cura** tem **Print Speed** único e distribui; no **PrusaSlicer**, cada tipo tem velocidade própria — e **Max volumetric speed** é o seu "limitador de segurança".

> **Observação**: a escala de **Overhang threshold** do PrusaSlicer é medida **a partir da horizontal** (valores maiores → mais suporte); no Cura o **Support Overhang Angle** é medido **a partir da vertical** (valores menores → mais suporte) — são inversos.

---

## 5. Fluxo recomendado para quem vem do Cura

1. Instale, rode o Wizard e escolha o modo **Expert**.
2. Crie a impressora (Filament, Printer e Ender 3 V2) e os filamentos.
3. Imprima um cubo/benchy com os **valores padrão** do preset antes de mudar.
4. Aplique a base comum + receita do material (seção 3).
5. Calibre: temperatura → fluxo → retração → Linear Advance (Ferramentas e recursos).
6. Salve presets por material/objetivo e exporte um **Config Bundle** como backup.

---

## 6. Marlin x Klipper

O PrusaSlicer gera G-code compatível com os dois — a escolha vai em **Printer Settings > General > G-code flavor** (**Marlin 2** ou **Klipper**; a opção Klipper aparece em versões recentes — se não existir na sua, use **Marlin 2** e funcionará na maioria dos casos). A Ender 3 V2 vem com **Marlin**; a coluna Klipper só vale depois do upgrade opcional.

| Tópico | Marlin | Klipper |
|---|---|---|
| **Configuração** | Compilada no firmware (precisa recompilar para mudar recursos) | Arquivo `printer.cfg` editável sem recompilar |
| **Start G-code** | Comandos inline (`G28`, `M104/M109`, `M140/M190`, purga) | **Macro** `START_PRINT BED_TEMP=… EXTRUDER_TEMP=…` com a lógica no `printer.cfg` |
| **End G-code** | Inline | `END_PRINT` (macro) |
| **Extrusão relativa** | `M83` | `M83` (idem); pode vir no macro |
| **Linear/Pressure Advance** | `M900 K<valor>` (se `LIN_ADVANCE` habilitado) | `SET_PRESSURE_ADVANCE ADVANCE=<valor>` (sempre disponível) |
| **Aceleração/velocidade** | `M201/M203/M204/M205` | `SET_VELOCITY_LIMIT ACCEL=… VELOCITY=…` (e `printer.cfg`) |
| **Machine limits (PrusaSlicer)** | Pode emitir `M201…M205` | Em geral **Ignore**; configure em `printer.cfg` |
| **Retração por firmware** | `FWRETRACT` + `G10/G11`, `M207/M208` | `[firmware_retraction]` + `G10/G11`, `SET_RETRACTION` |
| **Arcos (G2/G3)** | Requer `ARC_SUPPORT` | Requer `[gcode_arcs]` no `printer.cfg` |
| **Cancel object** | `CANCEL_OBJECT` (se compilado) | `EXCLUDE_OBJECT` (`[exclude_object]`) — no PrusaSlicer: **Label objects = Firmware-specific** (ou OctoPrint comments) |
| **Pausa/troca de filamento** | `M600` (`ADVANCED_PAUSE_FEATURE`), `M0`, `M25` | `PAUSE`/`RESUME`, `M600` via macro |
| **Input Shaping** | Marlin 2.1+ (`INPUT_SHAPING`); não vem no firmware de fábrica da V2 (exige Marlin atualizado e compilado; confira) | Calibração com acelerômetro (`SHAPER_CALIBRATE`) |
| **Nivelamento** | `G29` + `M420 S1` | `BED_MESH_CALIBRATE` / `BED_MESH_PROFILE LOAD=` |
| **Miniaturas (thumbnails)** | Raras | Mainsail/Fluidd/KlipperScreen leem — preencha **G-code thumbnails** |
| **Envio** | OctoPrint / SD | **Moonraker** (Physical printer > Moonraker) |

### Placeholders úteis no Klipper

```gcode
START_PRINT BED_TEMP={first_layer_bed_temperature[0]} EXTRUDER_TEMP={first_layer_temperature[0]}
```

```gcode
; End G-code
END_PRINT
```

(Os macros `START_PRINT` e `END_PRINT` devem existir no `printer.cfg`; aprenda mais no [manual de upgrade, seção Klipper](../../ender3v2/manual-upgrade.md#10-klipper--input-shaping-velocidade).)

> **Cuidado**: ao migrar de Marlin para Klipper, **troque o G-code flavor**, remova `M900`, `M851`, e `Machine limits > Emit to G-code` (Klipper ignora/rejeita muitos). Se o macro `START_PRINT` não existir, o Klipper para com *Unknown command*.

> **Dica**: Klipper com **Pressure Advance** calibrado e **Input Shaping** permite acelerar muito; revise **Acceleration control** do PrusaSlicer para aproveitar sem perder qualidade.

---

## 7. Links oficiais

* PrusaSlicer (download e página oficial): https://www.prusa3d.com/page/prusaslicer/
* Releases no GitHub (todas as versões, notas de versão): https://github.com/prusa3d/PrusaSlicer/releases
* Base de Conhecimento da Prusa (guias, solução de problemas, referência de cada opção): https://help.prusa3d.com/ — procure por **PrusaSlicer** e pela seção **Slicer settings** / **Troubleshooting**
* Código-fonte e *issues*: https://github.com/prusa3d/PrusaSlicer
* Fórum da comunidade Prusa: https://forum.prusa3d.com/
* Modelos de teste e calibração: https://www.printables.com/

> Os endereços podem mudar; se algum link quebrar, busque "PrusaSlicer" em prusa3d.com ou help.prusa3d.com.

Voltar ao [índice do PrusaSlicer](README.md).
