# Dominando a Impressão 3D com Cura

O **Cura Ultimaker** é o slicer (fatiador) gratuito mais usado do mundo para impressão 3D FDM. Um slicer é o software responsável por transformar um modelo 3D (arquivo .STL, .OBJ, .3MF) em um conjunto de instruções de movimento e extrusão (G-code) que a impressora consegue executar camada por camada.

**Download e instalação**: https://ultimaker.com/software/ultimaker-cura/#links

> **Conceitos gerais** (camada, temperatura, retração, suportes, adesão, pontes, peças pequenas e detalhadas) estão em [Fatiamento — Conceitos](../../05-fatiamento.md). Esta pasta trata do que é **específico do Cura**.

## Como este guia está organizado

| Parte | Conteúdo |
| :--- | :--- |
| [Instalação e configuração](instalacao-e-configuracao.md) | Instalar o Cura, cadastrar a Ender 3 V2, Start/End G-code, perfis de material, interface, Marketplace, scripts de pós-processamento, modificadores, pausa em altura/troca de cor. |
| [Configurações categoria por categoria](configuracoes-por-categoria.md) | Quality, Walls, Top/Bottom, Infill (todos os padrões), Material, Speed, Travel, Cooling, Support, Adhesion, Dual Extrusion, Mesh Fixes, Special Modes, Experimental, com valores para PLA/PETG/ABS/TPU. |
| [Técnicas avançadas e calibração](tecnicas-avancadas-e-calibracao.md) | Torre de temperatura, retração (Bowden x DD), flow, elephant foot, Z-seam, ironing, coasting, fuzzy skin, cooling, suportes, pressure/linear advance, aceleração, arc welder, camadas adaptativas. |
| [Troubleshooting e receitas](troubleshooting-e-receitas.md) | Fluxo de trabalho, tabela defeito → causa → ajuste, perfis prontos (rápido, padrão, qualidade, funcional) e receitas por material. |

> **Por onde começar**: iniciante, leia esta página e depois [Instalação e configuração](instalacao-e-configuracao.md). Com a impressora já rodando, vá direto a [Troubleshooting e receitas](troubleshooting-e-receitas.md) e a [Técnicas avançadas](tecnicas-avancadas-e-calibracao.md).

### Teste de impressão com configurações default

Antes de mexer em qualquer configuração avançada, é recomendado rodar um teste com as configurações padrão do Cura para o seu material (perfil de impressora **Creality Ender-3 V2** + Generic PLA), usando um modelo de teste conhecido:
[Thingiverse #50280](https://www.thingiverse.com/thing:50280)

Isso estabelece uma linha de base: se o resultado padrão já sai ruim, o problema provavelmente está na operação da máquina (item 3 acima), não nas configurações de fatiamento.

![Teste de impressão com configurações default do Cura](../img/cura-teste-configuracoes-default.png)

> **Observação importante**: quanto menor a espessura de camada, melhor é a resolução (detalhamento) da peça — mas isso tem um custo direto em tempo de impressão, já que mais camadas finas significam mais passadas do bico para a mesma altura de peça.

## Trabalhando com Custom Settings (Configurações Personalizadas)

Modelo de teste sugerido para esta etapa: [Thingiverse #144668](https://www.thingiverse.com/thing:144668)

![Custom Settings no Cura](../img/cura-custom-settings.png)

O Cura tem um modo de configurações "recomendadas" (simples, poucos controles) e um modo "custom" (centenas de parâmetros organizados em categorias — Quality, Shell, Infill, Material, Speed, Travel, Cooling, Support, Build Plate Adhesion, etc). Uma boa forma de aprender é fazer testes progressivos, mudando poucos parâmetros por vez para entender o efeito de cada um isoladamente.

### Exemplo de progressão de testes

**1ª Impressão** (testando preenchimento e temperatura básica)
* Infill > Infill Pattern: Triangles
* Material > Printing Temperature: 210 ºC (PLA; o hotend de fábrica da V2 tem tubo PTFE e não deve passar de ~240 ºC)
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

### Vasos e peças ocas (Spiralize)

Modelos de teste: **Twisted 6-sided Vase Basic** — [Thingiverse #18672](https://www.thingiverse.com/thing:18672) e [Thingiverse #763726](https://www.thingiverse.com/thing:763726)

Para transformar uma peça sólida em um vaso (parede única, oco, sem costura visível entre camadas), o Cura tem o modo **Spiralize**:

`Special Modes > Spiralize Outer Contour`

Nesse modo, o eixo Z sobe continuamente em espiral enquanto o bico desenha o contorno externo, ao invés de completar cada camada e "pular" para a próxima — o resultado é uma peça de parede única sem a linha de costura (Z-seam) visível, típica de "vaso mode".

## Imprimindo Múltiplas Peças

`Special Modes > Print Sequence`

* **All at Once** (tudo de uma vez): todas as peças da mesa são impressas simultaneamente, camada por camada, alternando entre elas. Permite posicionar as peças mais próximas umas das outras. Desvantagens: usa mais retração (o bico viaja entre peças constantemente) e, se der um erro de impressão em qualquer ponto, **todas as peças da mesa são perdidas juntas**.

* **One at a Time** (uma de cada vez): cada peça é impressa por completo antes de começar a próxima. Vantagem: se uma peça falhar, as outras não são afetadas. Limitação: a altura máxima das peças fica restrita pela altura do cabeçote/estrutura da impressora (para não colidir com peças já impressas ao se mover para a próxima). Na Ender 3 V2 o limite é o **Gantry Height** (altura do perfil do eixo X acima do bico), bem menor que os 250 mm de Z: na prática, só peças baixas ([Instalação e configuração](instalacao-e-configuracao.md#printhead-settings)).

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

## Outros slicers

* [PrusaSlicer](../prusaslicer/README.md)
* [OrcaSlicer](../orcaslicer/README.md)
* Comparativo entre os três: [Fatiamento — Conceitos](../../05-fatiamento.md#comparativo-cura-x-prusaslicer-x-orcaslicer)
