# Setup Essencial e Manutenção da Impressora

Uma impressora 3D é um equipamento mecânico com partes móveis, calor e material sendo empurrado sob pressão — ela sai de calibração com o uso normal, e pequenos hábitos de checagem antes de cada impressão evitam a maioria das falhas ("spaghetti", peça descolada, camadas desalinhadas).

## Setup essencial antes de cada impressão

### 1. Checar o nivelamento da mesa

O nivelamento (bed leveling) garante que a distância entre o bico e a mesa seja constante em toda a área de impressão. Se a mesa estiver desnivelada:
* Em pontos muito próximos do bico: o filamento não sai (bico raspa a mesa, pode até danificar o vidro/superfície).
* Em pontos muito distantes: a primeira camada não gruda (o material "flutua" sem pressão suficiente contra a mesa).

Em impressoras sem nivelamento automático, isso é feito manualmente: aquecendo levemente a mesa e o bico, posicionando o bico em cada um dos 4 (ou 5, incluindo o centro) cantos da mesa, e ajustando os parafusos/porcas de nivelamento até que uma folha de papel deslize com leve atrito entre o bico e a mesa em todos os pontos.

Em impressoras com nivelamento automático (BLTouch, CR Touch, strain gauge), o processo é assistido: o sensor mapeia vários pontos da mesa e o firmware compensa eletronicamente as variações — mas mesmo assim vale checar visualmente de tempos em tempos, pois sensores também podem descalibrar.

### 2. Checar o filamento

Antes de iniciar uma impressão nova (principalmente se trocou de material ou cor):

* **Aquecer a mesa** até a temperatura do material que será usado.
* **Aquecer o bico** até a temperatura de impressão do material.
* **Purgar o material**: extrudar manualmente uma pequena quantidade de filamento pelo bico (comando de "extrude" no menu da impressora, ou pelo slicer/host) até que o filamento saia limpo, na cor e consistência esperadas, sem restos do material anterior. Isso evita que a primeira camada da peça saia com uma mistura de cores ou material degradado que ficou parado no bico.

## Plano de manutenção eficiente

Manutenção preventiva regular é o que separa uma impressora que dura anos com qualidade consistente de uma que começa a apresentar defeitos crescentes (linhas ruins, ruído excessivo, imprecisão dimensional) depois de poucos meses de uso.

### Limpeza

* **Pincel**: usado para remover poeira, resíduos de filamento (principalmente pó de materiais abrasivos como compostos com metal/madeira ou fibra de carbono) e fiapos acumulados nas guias e ventoinhas.
* **Pano com álcool 70%**: para limpar a superfície da mesa de impressão, removendo gordura da pele (o toque das mãos deixa óleo que prejudica aderência) e resíduos de adesivos (spray de cabelo, cola).
* **Limpar as roldanas (rolamentos lineares)**: acumulam poeira e fiapos de filamento com o tempo, o que aumenta o atrito no movimento dos eixos e pode gerar imprecisão de posicionamento (linhas deslocadas, "ghosting"/ringing na peça).

### Lubrificação

* **Lubrificar roldanas (óleo de máquina)**: uma gota de óleo fino tipo "óleo de máquina de costura" nos rolamentos/roldanas dos eixos X e Y reduz atrito e ruído. Não usar óleo em excesso — atrai mais poeira do que resolve.
* **Fusos do eixo Z (graxa branca de lítio)**: o fuso (parafuso roscado) que move o eixo Z precisa de lubrificação com graxa (não óleo fino) porque sofre mais carga e o contato é por rosca, não rolamento. Graxa branca de lítio é o padrão recomendado por ser limpa (não escurece/mancha) e ter boa aderência.

### Regulagem das porcas excêntricas

As porcas excêntricas (eccentric nuts) ajustam a pressão dos rolamentos/roldanas de plástico (POM) contra os trilhos/perfis dos eixos. Com o tempo e o uso, essa pressão pode:
* **Afrouxar demais**: gera folga, que se manifesta como imprecisão dimensional e "linhas fantasmas" (ringing) na superfície da peça.
* **Apertar demais**: aumenta o atrito e o desgaste das roldanas, além de sobrecarregar os motores.

A regulagem correta é sentir, ao girar a porca excêntrica com uma chave apropriada, o ponto onde o eixo desliza suavemente mas sem folga perceptível ao balançar o carro/cabeçote manualmente.

### Troca do bico de impressão

O bico (nozzle) é um consumível — o atrito constante do filamento passando por ele (principalmente com materiais abrasivos como fibra de carbono, compostos com metal, ou filamentos com glitter) desgasta o orifício ao longo do tempo, alargando-o de forma irregular. Sinais de que é hora de trocar:
* Sub-extrusão mesmo com configurações corretas (o furo alargado deixa passar menos material de forma controlada, ou vaza mais que o esperado).
* Qualidade de linha inconsistente, mesmo após recalibração.
* Bico visivelmente entupido ou com resíduos carbonizados que não saem com limpeza normal (agulha de limpeza, "cold pull").

Bicos de latão são baratos e bons para materiais não-abrasivos (PLA, ABS, PETG puros). Para materiais abrasivos (compostos, fibra de carbono, alguns metálicos), prefira bicos de aço endurecido ou com ponta de rubi, que duram muito mais tempo sob esse tipo de desgaste.
