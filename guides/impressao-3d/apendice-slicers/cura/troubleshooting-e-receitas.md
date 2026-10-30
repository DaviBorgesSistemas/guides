# Cura — Troubleshooting, Fluxo de Trabalho e Receitas de Perfis

> Parte do guia [guia do Cura](README.md). Diagnóstico de defeitos, fluxo de trabalho recomendado e perfis prontos para Ender 3 V2 (bico 0.4 mm). Para detalhes de cada opção veja [Configurações por categoria](configuracoes-por-categoria.md); para calibrar veja [Técnicas avançadas e calibração](tecnicas-avancadas-e-calibracao.md).

> **Antes de culpar o slicer**: confira o tripé ([guia principal](../../05-fatiamento.md#o-tripé-da-impressão-3d)) — nivelamento, bico, correias, filamento úmido. Muitos defeitos listados abaixo têm causa mecânica ou de filamento, não de configuração.

## Índice

1. [Fluxo de trabalho recomendado](#1-fluxo-de-trabalho-recomendado)
2. [Tabela de troubleshooting](#2-tabela-de-troubleshooting)
3. [Receitas de perfis prontos](#3-receitas-de-perfis-prontos)
4. [Receitas por material](#4-receitas-por-material)
5. [Checklist final antes de imprimir](#5-checklist-final-antes-de-imprimir)

---

## 1. Fluxo de trabalho recomendado

1. **Escolha o material e seque-o** se necessário (PETG, TPU, Nylon sempre; PLA em clima úmido).
2. **Impressora cadastrada corretamente** no Cura (bico, G-code flavor, start/end) — [Instalação e configuração](instalacao-e-configuracao.md).
3. **Importe o modelo** e verifique o tamanho (mm), unidades e orientação.
4. **Oriente** para menos suporte, melhor resistência e melhor face na mesa.
5. **Escolha o perfil base** (material + qualidade) e um dos [perfis prontos](#3-receitas-de-perfis-prontos).
6. **Ajuste só o necessário** da peça: paredes, infill, suporte, adesão.
7. **Slice e Preview**: percorra as camadas; verifique paredes finas, topo fechado, suportes, costura, 1ª camada.
8. **Imprima a primeira camada e observe** (nivelamento, linha de purga, aderência) — a maior parte das falhas aparece aí.
9. **Anote** o que mudou e o resultado; salve um perfil quando acertar.
10. **Peças importantes**: faça primeiro uma **peça de teste pequena** (ex.: seção do encaixe) antes de gastar 10 horas.

> **Dica**: mantenha um **caderno/planilha** de "material × temperatura × retração × resultado". É a forma mais rápida de reutilizar calibrações.

---

## 2. Tabela de troubleshooting

| Defeito | Causa provável | O que ajustar |
| :--- | :--- | :--- |
| **1ª camada não gruda / solta da mesa** | Mesa desnivelada/suja; Z alto; mesa fria; velocidade alta | Nivelar, limpar com álcool isopropílico; baixar Z-offset; `Build Plate Temperature` (+5); `Initial Layer Speed` 15-20; `Initial Layer Height` 0.3; Brim |
| **1ª camada muito esmagada / elephant foot** | Z baixo; mesa muito quente; fluxo alto na 1ª camada | Subir Z-offset; baixar mesa; `Initial Layer Horizontal Expansion` −0.1 a −0.3; `Initial Layer Flow` 100% |
| **Warping (cantos levantando)** | Resfriamento desigual; mesa fria; ABS sem enclosure; peça grande | Brim (8-10 mm); `Build Plate Temperature` correta; ventoinha menor/0%; Draft Shield/enclosure; sem correntes de ar |
| **Stringing (fios entre partes)** | Temperatura alta; retração baixa; filamento úmido; viagem lenta | Temperatura −5 a −10 ºC; `Retraction Distance` +0.5; `Travel Speed` 150+; secar filamento; `Combing` |
| **Blobs / zits na costura** | Pressão do bico; retração insuficiente; costura mal posicionada | `Z Seam Alignment: Sharpest Corner`/User Specified; `Outer Wall Wipe Distance`; coasting ou Linear Advance; reduzir Flow 2-3% |
| **Sub-extrusão (linhas falhadas, buracos)** | Temperatura baixa; velocidade/fluxo alto; bico parcialmente entupido; tensão da mola do extrusor; e-steps | +5-10 ºC; reduzir velocidade; checar extrusor e e-steps; limpar bico; Flow +2-3% |
| **Super-extrusão (peça "gorda", brilho irregular)** | Flow alto; e-steps altos; diâmetro do filamento errado | Flow −2-5%; calibrar e-steps; medir filamento |
| **Furos do topo / topo com buracos / pillowing** | Poucas camadas de topo; infill muito baixo; pouca ventoinha | `Top Layers` +2 (6-7); infill 15-20% ou padrão Cubic/Gyroid; ventoinha 100% (PLA) |
| **Camadas separando (delaminação)** | Temperatura baixa; ventoinha excessiva; velocidade alta; corrente de ar | +5-10 ºC; reduzir ventoinha (PETG/ABS); reduzir velocidade; enclosure |
| **Linhas de camada visíveis em faixas (banding / z-wobble)** | Eixo Z torto/sujo; e-steps; temperatura oscilante; camada fora das "mágicas" | Lubrificar/alinhar fuso; usar camadas múltiplas de 0.04; PID autotune (`M303`); fixar extrusor |
| **Ghosting / ringing (ondas após cantos)** | Aceleração/jerk altos; correias frouxas; vibração | `Print/Outer Wall Acceleration` ↓; `Jerk` ↓; tensionar correias; velocidade externa menor; input shaping (Klipper, só após upgrade) |
| **Overhangs caídos / enrolados** | Resfriamento fraco; temperatura alta; velocidade alta | Ventoinha 100% (PLA); `Overhanging Wall Speed` ↓; −5 ºC; suporte; duto melhor |
| **Ponte caída / fios soltos** | Temperatura alta; ventoinha baixa; ponte longa | `Enable Bridge Settings`: velocidade 20-30, fluxo 70-90%, ventoinha 100%; suporte |
| **Suportes difíceis de remover** | `Support Z Distance` pequena; densidade alta; temperatura de topo | `Support Z Distance` 0.2-0.3; `Support Pattern` Zig Zag/Lines; roof/interface; `Support Density` ≤15% |
| **Marca grande onde o suporte encostou** | Contato muito agressivo; sem interface | `Enable Support Roof`; Tree Support; rotacionar a peça; `Support Z Distance` 0.2 |
| **Peça com dimensões erradas (menor/maior)** | Flow; e-steps; contração (ABS); compensação | Medir cubo de calibração; `Horizontal Expansion`; `Shrinkage Percentage`; recalibrar e-steps |
| **Furos menores que o projeto** | Normal em FDM | `Hole Horizontal Expansion` +0.1 a +0.2; ou projetar furo maior |
| **Cantos arredondados/inchados** | Pressão no bico (sem LA/PA) | Linear/Pressure Advance; velocidade/aceleração menores; coasting |
| **Gaps entre paredes e infill** | Sobreposição baixa | `Infill Overlap Percentage` 10-30%; `Skin Overlap` |
| **Bico entupido / extrusor estala (click)** | Temperatura baixa; velocidade alta; retração demais; bico sujo; PLA "cozido" | Cold pull; trocar bico; reduzir velocidade e retração; subir temperatura; checar fluxo volumétrico |
| **Filamento queimando/cheiro/escurecendo** | Temperatura muito alta para a camada fina/velocidade baixa | Temperatura −10 ºC; velocidade maior; não deixar o bico parado quente |
| **Estalos e bolhas ("sizzling"), superfície áspera** | Filamento úmido | Secar filamento (estufa/forno ventilado a temperatura correta para o material) |
| **Pausa/trava durante impressão** | Slicing complexo; SD ruim; Klipper/OctoPrint com taxa de comandos | `Maximum Resolution` maior; ArcWelder; cartão SD novo; G-code mais simples |
| **Peça sobe e bate no bico ("peça arrancada")** | Adesão baixa; warping | Brim; mesa limpa; 1ª camada |
| **"Spaghetti" no meio da impressão** | Peça soltou; suporte quebrado; entupimento | Rever adesão; orientação; PLA mais frio; detector de falhas (OctoPrint/Obico) |
| **Topos ásperos (tipo "pele de laranja")** | Fluxo alto no topo; temperatura alta; ventoinha baixa | Flow −2%; ventoinha ↑; `Monotonic Top/Bottom Order`; Ironing |
| **Cantos finos incompletos / paredes faltando** | Parede mais fina que a linha | `Print Thin Walls`; ajustar `Line Width`; modelar com ≥ 0.8 mm |
| **Mudança de cor/brilho em faixas** | Temperatura/velocidade instável; ventoinha ligando/desligando | PID; ventoinha constante; evitar variação de camada mínima |

> **Dica**: ao mudar uma opção para consertar um defeito, **volte** o valor se não surtir efeito — não deixe "ajustes experimentais" acumulados no perfil.

---

## 3. Receitas de perfis prontos

Pontos de partida para **Ender 3 V2, bico 0.4 mm, PLA**. Adapte temperatura e retração ao material (seção 4) e ao hotend (Bowden/DD). Crie cada um como perfil salvo no Cura ([Instalação e configuração](instalacao-e-configuracao.md#4-perfis-de-material-e-de-qualidade)).

### Rápido / Draft (protótipos, peças de teste)

| Opção | Valor |
| :--- | :--- |
| Layer Height | 0.28 mm |
| Initial Layer Height | 0.28 mm |
| Wall Line Count | 2 |
| Top/Bottom Layers | 4 / 3 (6 / 4 com 0.2 mm) |
| Infill Density / Pattern | 10% / Lines ou Grid |
| Infill Layer Thickness | 0.56 (2× a camada) |
| Print Speed / Wall Speed | 60 / 40 mm/s |
| Travel Speed | 150 mm/s |
| Printing Temperature | 210-215 ºC (precisa de mais calor que 0.2) |
| Cooling Fan | 100% |
| Adhesion | Skirt |
| Retraction | Bowden 5 mm @ 45 (V2 de fábrica) / DD 1 mm @ 35 (só após upgrade) |

### Padrão (uso geral)

| Opção | Valor |
| :--- | :--- |
| Layer Height | 0.2 mm |
| Initial Layer Height | 0.28 mm |
| Wall Line Count | 3 |
| Top Layers / Bottom Layers | 5-6 / 4 |
| Infill Density / Pattern | 15% / Cubic ou Gyroid |
| Print Speed | 50 mm/s |
| Outer Wall Speed | 30 mm/s |
| Infill Speed | 60 mm/s |
| Initial Layer Speed | 20 mm/s |
| Travel Speed | 150 mm/s |
| Printing Temperature | 205-210 ºC |
| Build Plate Temperature | 60 ºC |
| Cooling Fan | 100% após camada 2 |
| Minimum Layer Time | 8 s |
| Z Seam | Sharpest Corner |
| Adhesion | Skirt (1-3 linhas); Brim se estreita |
| Retraction | Bowden 5 mm @ 45 (V2 de fábrica) / DD 1 mm @ 35 (só após upgrade) |

### Qualidade / Detalhe (miniaturas, peças estéticas)

| Opção | Valor |
| :--- | :--- |
| Layer Height | 0.12 mm (0.1 para o extremo; ver [peças detalhadas](../../05-fatiamento.md#imprimindo-peças-detalhadas)) |
| Initial Layer Height | 0.2-0.24 mm |
| Wall Line Count | 3-4 |
| Top Layers / Bottom Layers | 7-8 / 5-6 |
| Infill | 15-20% / Gyroid ou Cubic |
| Print Speed / Outer Wall Speed | 35-40 / 20-25 mm/s |
| Top/Bottom Speed | 25 mm/s |
| Printing Temperature | 200-205 ºC (camada fina: mais frio para não degradar) |
| Cooling Fan | 100% |
| Minimum Layer Time | 10 s |
| Adaptive Layers | Opcional |
| Support | Tree, Roof ligado, `Support Z Distance` = layer height |
| Z Seam | User Specified (atrás) |
| Monotonic Top/Bottom Order | Ligado |

> **Cuidado**: camada de 0.1-0.12 mm + temperatura alta + velocidade baixa = risco de **queimar/entupir** (como alerta o [guia principal](../../05-fatiamento.md#trabalhando-com-a-espessura-de-camada-layer-height)).

### Funcional / Resistente (peças mecânicas, suportes, engrenagens)

| Opção | Valor |
| :--- | :--- |
| Layer Height | 0.2 mm (0.24-0.28 se priorizar resistência de camada) |
| Wall Line Count | 4-5 |
| Top/Bottom Layers | 6 / 5 |
| Infill Density / Pattern | 25-40% / Cubic, Gyroid, Triangles ou Octet |
| Print Speed | 40-50 mm/s |
| Printing Temperature | 215-220 ºC (PLA) / 235-240 ºC (PETG; teto do hotend com PTFE) — **quente** melhora fusão de camada |
| Cooling Fan | PLA 50-80% (menos ventoinha = mais resistência de camada); PETG 30-40% |
| Infill Overlap | 20-30% |
| Material | PETG, ABS, ASA, Nylon (ver [03-materiais-filamentos.md](../../03-materiais-filamentos.md)) |
| Orientação | Camadas **paralelas** à carga, nunca perpendiculares |
| Horizontal Expansion | −0.1 mm para encaixes |

> **Dica**: **PLA é frágil e deforma com calor** (~55-60 ºC). Para uso em carro/sol/ambiente quente, use PETG, ABS/ASA ou outro material de engenharia.

---

## 4. Receitas por material

Ender 3 V2 de fábrica (Bowden). Valores como ponto de partida — confirme com [Técnicas avançadas e calibração](tecnicas-avancadas-e-calibracao.md).

### PLA

* Temperatura 200-210 ºC; Mesa 55-60 ºC; ventoinha 100% após camada 2.
* Velocidade 50 mm/s, parede externa 30 mm/s. Retração 5 mm @ 45 mm/s (Bowden).
* Adesão: Skirt/Brim; mesa limpa. O vidro Carborundum da V2 segura bem o PLA a 55-60 ºC e solta a peça depois de esfriar; PEI texturizado é alternativa (upgrade).

### PETG

* Temperatura 230-240 ºC; Mesa 70-80 ºC; ventoinha 30-50% (0% nas primeiras 2-3 camadas).
* Velocidade 40-45 mm/s, parede externa 25-30. Retração 5-6 mm @ 35-40 (Bowden) / 1-2 mm (DD).
* **Z Hop** desligado ou baixo; **Combing**: `Off` ou `No Skin`. **Não cole demais na mesa** (no vidro da V2 o PETG pode arrancar lascas do revestimento; no PEI, arrancar a película: use **distância Z maior** na 1ª camada e adesivo/solução de cola em bastão como "separador").
* Stringing: temperatura −5 ºC, secar filamento, retração moderada.

### ABS

* Temperatura 235-240 ºC (limite do hotend de fábrica; 240-250 ºC só com all-metal); Mesa 90-100 ºC (máximo prático da mesa da V2); ventoinha 0-20%.
* Velocidade 40-50 mm/s. Retração 4-6 mm @ 40.
* **Brim** 8-15 mm; **Draft Shield** ou enclosure (a V2 não tem de fábrica); **sem corrente de ar**; ambiente ventilado (vapores).
* Cuidado com o **PTFE no hotend** acima de 240 ºC.

### TPU (95A)

* Temperatura 210-230 ºC; Mesa 40-60 ºC; ventoinha 50-100%.
* Velocidade **15-30 mm/s** (parede externa 15-20), **retração desligada ou 0.5-2 mm @ 15-25 mm/s** (muito importante em Bowden). Infill: Concentric, Cross ou Cross 3D para maleabilidade.
* Extrusor de fábrica (Bowden): aperte pouco a mola, use **tubo bem justo e curto**, feeder com guia de filamento; Direct Drive é a configuração ideal.
* **Flow** 95-105%.

> **Dica**: crie um perfil de material por **marca e cor** (as cores têm comportamento diferente: preto/transparente/branco). Cores escuras absorvem mais calor; filamentos "silk" e "glitter" precisam de mais temperatura e menos velocidade.

---

## 5. Checklist final antes de imprimir

* [ ] Filamento seco e do tipo correto no perfil de material.
* [ ] Bico (diâmetro) do Cura = bico real.
* [ ] Mesa limpa, nivelada, 1ª camada testada.
* [ ] Preview percorrido: paredes, suportes, topo, costura, brim.
* [ ] Start/End G-code corretos (e **Linear Advance/M900** se usado).
* [ ] Tempo estimado × tempo disponível (com margem de 20-40%).
* [ ] Primeiros 5-10 minutos observados; câmera/detector de falhas se longa impressão.
* [ ] Salvar projeto 3MF (modelos + configurações) para reprodução futura.
