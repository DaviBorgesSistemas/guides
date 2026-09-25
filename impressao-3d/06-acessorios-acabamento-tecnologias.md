# Ferramentas, Acabamento e Tecnologias de Impressão 3D

## Ferramentas e Acessórios Essenciais

Um kit básico de ferramentas facilita tanto a manutenção da impressora quanto o pós-processamento (acabamento) das peças. Cada item abaixo tem um propósito específico no fluxo de trabalho:

1. **ScotchBlue / 3M — Fita Crepe Profissional (24mm x 50m)**: usada para nivelar visualmente a mesa, proteger superfícies, ou como camada de aderência alternativa em mesas frias.
2. **Cola Bastão (Pritt)**: aplicada na mesa como camada de aderência para materiais como Nylon (substituindo o PVA líquido).
3. **Spray Karina (fixação normal — sem perfume)**: spray de cabelo usado como adesivo de mesa para PLA, materiais especiais e fibra de carbono — a versão sem perfume evita aditivos que podem prejudicar a aderência.
4. **Alicate de bico**: para cortar suportes, rebarbas e excessos de material com precisão em áreas apertadas.
5. **Pinças**: para remover pequenos suportes, fiapos e stringing em detalhes delicados sem danificar a peça.
6. **Chave de fenda**: para ajustes gerais de parafusos na estrutura da impressora.
7. **Chave Allen (hexagonal)**: a maioria dos parafusos estruturais de impressoras 3D usa cabeça Allen — essencial para montagem e manutenção.
8. **Jogo de limas**: para lixar/suavizar bordas, remover marcas de suporte e ajustar encaixes entre peças impressas.
9. **Conjunto de formões**: para remover suportes mais robustos e rebarbas maiores, ou fazer ajustes de encaixe em peças funcionais.
10. **Escova de dentes usada**: ótima para limpar poeira e resíduos de filamento em áreas de difícil acesso da impressora (guias, ventoinhas, hotend).
11. **Seringa 0,3 mm**: usada para aplicar lubrificante ou adesivo em pontos específicos e de difícil acesso.
12. **Óleo de máquina**: lubrificação leve de roldanas e rolamentos lineares (ver [manutenção](04-manutencao-e-setup.md)).
13. **WD-40 Dry Lube**: lubrificante seco (não gorduroso), útil em peças onde lubrificante líquido atrairia poeira em excesso.
14. **Apontador de lápis de metal**: usado de forma improvisada para chanfrar/arredondar pontas de filamento antes de inserir no extrusor, facilitando o carregamento.
15. **Cartão de memória**: útil como "shim" (calço fino) improvisado para nivelamento manual da mesa, ou para raspar resíduos da superfície de impressão.
16. **Cola Bonder (cianoacrilato/super-cola)**: para colagens rápidas e fortes entre peças impressas, principalmente em materiais como PLA e ABS.
17. **Cola Epóxi**: para colagens estruturais mais fortes e duráveis que a cianoacrilato, especialmente útil em peças que vão sofrer estresse mecânico ou preenchimento de falhas.
18. **Estilete**: para remover rafts, brims e rebarbas finas com corte preciso.
19. **Trena**: para medir peças, volume de impressão e planejamento de projetos maiores.
20. **Paquímetro digital**: ferramenta de precisão para medir dimensões exatas de peças impressas — essencial para calibração dimensional da impressora (ex.: imprimir um cubo de 20mm e medir com o paquímetro para calcular o fator de correção dos passos/mm dos motores) e para peças que precisam de encaixe preciso (tolerâncias).

## Acabamento Básico de Peças Impressas em 3D

Peça de referência usada como exemplo de acabamento: **Aztec Chief** — https://www.thingiverse.com/thing:205869

Peças impressas em FDM saem da impressora com as linhas de camada visíveis (efeito "escada" em superfícies curvas/inclinadas) — o acabamento pós-impressão serve para suavizar essa textura e preparar a peça para pintura ou uso final.

### Processo típico de acabamento

1. **Remoção de suportes e rebarbas**: usando alicate, estilete e lixas, remover todo o material de suporte e as marcas deixadas por ele.
2. **Lixamento**: progressão de lixas de grão mais grosso para mais fino (ex.: 120 → 220 → 400 → 600) suaviza as linhas de camada e prepara a superfície.
3. **Aplicação de primer (fundo preparador)**:
   * **Primer Mr. Surfacer 500** — um primer em spray usado para preencher pequenas imperfeições e criar uma base uniforme antes da pintura. O número "500" indica a granulação/espessura da camada — bom para peças com textura de camada moderada.
4. **Pintura**:
   * **Acrilex Decor Paint** — tinta acrílica usada sobre o primer para dar cor final à peça. Tintas acrílicas aderem bem a superfícies preparadas com primer e são fáceis de trabalhar (diluição com água, secagem rápida, baixo odor comparado a tintas à base de solvente).

> **Dica geral**: sempre teste o primer e a tinta em uma área pequena ou em uma peça de teste do mesmo material antes de aplicar na peça final — alguns solventes de tinta podem atacar/derreter certos plásticos (principalmente ABS, que é sensível a acetona e solventes fortes).

## As Tecnologias de Impressão 3D

Embora este guia seja focado em FDM (a tecnologia mais acessível e popular para hobby/prosumer), vale conhecer o panorama das outras tecnologias de impressão 3D disponíveis no mercado, já que cada uma tem pontos fortes diferentes:

### FDM (Fused Deposition Modeling)

Constrói a peça derretendo um filamento termoplástico e depositando-o camada por camada através de um bico aquecido. É a tecnologia coberta em todo este guia.

* **Prós**: mais barata, filamentos variados e acessíveis, boa para peças funcionais e protótipos grandes.
* **Contras**: menor resolução/detalhamento comparado às tecnologias de resina, linhas de camada mais visíveis.

### SLA (Stereolithography)

Usa resina líquida fotossensível curada por um laser que desenha cada camada ponto a ponto sobre a superfície da resina.

* **Prós**: altíssimo detalhamento e acabamento superficial liso, ideal para miniaturas, joalheria e modelos com detalhes muito finos.
* **Contras**: resina é mais cara e tóxica antes de curada (exige cuidado no manuseio — luvas, ventilação, pós-processamento com álcool isopropílico e cura UV), peças geralmente mais frágeis/quebradiças que FDM, mais lenta para peças grandes.

### DLP (Digital Light Processing)

Similar ao SLA no princípio (resina líquida fotossensível), mas em vez de um laser desenhando ponto a ponto, usa uma tela (LCD ou projetor DLP) que cura uma camada inteira de uma vez, projetando a imagem da camada completa na resina.

* **Prós**: mais rápido que SLA para peças com muita área por camada (a camada inteira cura simultaneamente, independente do número de detalhes).
* **Contras**: mesmos cuidados de manuseio e pós-processamento do SLA (resina tóxica, exige limpeza e cura UV).

### SLS (Selective Laser Sintering)

Usa um laser para sinterizar (fundir parcialmente, sem derreter completamente) pó de material — geralmente Nylon — camada por camada, dentro de uma câmara cheia do pó em alta temperatura.

* **Prós**: não precisa de suportes (o próprio pó não sinterizado ao redor da peça serve de sustentação), permite geometrias complexas e peças funcionais com boa resistência mecânica (praticamente as propriedades do Nylon maciço).
* **Contras**: equipamento caro (tipicamente industrial/profissional, fora do alcance do hobby), processo mais complexo (controle de temperatura da câmara, manuseio de pó).

### Resumo comparativo

| Tecnologia | Material | Detalhamento | Custo típico | Uso típico |
| --- | --- | --- | --- | --- |
| FDM | Filamento termoplástico | Médio | Baixo | Hobby, protótipos, peças funcionais |
| SLA | Resina líquida (laser) | Muito alto | Médio | Miniaturas, joias, odontologia |
| DLP | Resina líquida (projetor/LCD) | Muito alto | Médio | Similar ao SLA, mais rápido em lote |
| SLS | Pó sinterizado (Nylon) | Alto | Alto (industrial) | Peças funcionais de engenharia, sem suporte |

Para quem está começando, **FDM continua sendo o ponto de entrada recomendado**: menor custo de equipamento e material, processo mais simples e seguro (sem resina tóxica líquida), e a ampla gama de materiais (vista em [materiais e filamentos](03-materiais-filamentos.md)) cobre desde peças decorativas até peças de engenharia funcionais.
