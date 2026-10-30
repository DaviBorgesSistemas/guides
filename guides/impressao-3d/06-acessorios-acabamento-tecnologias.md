# Ferramentas, Acabamento e Tecnologias de Impressão 3D

## Índice

1. [Ferramentas e acessórios essenciais](#ferramentas-e-acessórios-essenciais)
2. [Kit de ferramentas por nível](#kit-de-ferramentas-por-nível)
3. [Acabamento básico de peças impressas](#acabamento-básico-de-peças-impressas-em-3d)
4. [Pós-processamento aprofundado](#pós-processamento-aprofundado)
5. [Plataformas de impressão (superfícies de mesa)](#plataformas-de-impressão-superfícies-de-mesa)
6. [As tecnologias de impressão 3D](#as-tecnologias-de-impressão-3d)
7. [Resinas: tipos, pós-processamento e segurança](#resinas-tipos-pós-processamento-e-segurança)
8. [Design for 3D Printing (DfAM)](#design-for-3d-printing-dfam)
9. [Modelagem 3D: softwares](#modelagem-3d-softwares)
10. [Reparo de malha](#reparo-de-malha)
11. [Otimização e escala de custo](#otimização-e-escala-de-custo)

---

## Ferramentas e Acessórios Essenciais

Um kit básico de ferramentas facilita tanto a manutenção da impressora quanto o pós-processamento (acabamento) das peças. Cada item abaixo tem um propósito específico no fluxo de trabalho.

> **Na sua Ender 3 V2**: o kit de fábrica já traz o essencial para a máquina (jogo de chaves Allen, chave de boca, alicate de corte, espátula e cartão microSD). As chaves Allen mais usadas no dia a dia são as de **2, 2,5 e 3 mm**; os **excêntricos das rodas V** são girados com **chave de boca de 10 mm** (ver [guia de mecânica](ender3v2/instalacao/mecanica.md)). Para o **bico** (rosca M6), use a chave do kit ou uma chave de boca/estrela do tamanho do sextavado do seu bico (confira a medida no seu kit) e segure o bloco aquecedor com outra chave. Os **parafusos de nivelamento** da mesa são girados à mão (rodas de nivelamento).

1. **ScotchBlue / 3M — Fita Crepe Profissional (24mm x 50m)**: usada para nivelar visualmente a mesa, proteger superfícies, ou como camada de aderência alternativa em mesas frias.
2. **Cola Bastão (Pritt)**: aplicada na mesa como camada de aderência para materiais como Nylon (substituindo o PVA líquido).
3. **Spray Karina (fixação normal — sem perfume)**: spray de cabelo usado como adesivo de mesa para PLA, materiais especiais e fibra de carbono — a versão sem perfume evita aditivos que podem prejudicar a aderência.
4. **Alicate de bico**: para cortar suportes, rebarbas e excessos de material com precisão em áreas apertadas.
5. **Pinças**: para remover pequenos suportes, fiapos e stringing em detalhes delicados sem danificar a peça.
6. **Chave de fenda**: para ajustes gerais de parafusos na estrutura da impressora.
7. **Chave Allen (hexagonal)**: a maioria dos parafusos estruturais de impressoras 3D usa cabeça Allen — essencial para montagem e manutenção. Na Ender 3 V2, as de 2, 2,5 e 3 mm resolvem quase tudo (polias, carros, suportes e perfis).
8. **Jogo de limas**: para lixar/suavizar bordas, remover marcas de suporte e ajustar encaixes entre peças impressas.
9. **Conjunto de formões**: para remover suportes mais robustos e rebarbas maiores, ou fazer ajustes de encaixe em peças funcionais.
10. **Escova de dentes usada**: ótima para limpar poeira e resíduos de filamento em áreas de difícil acesso da impressora (guias, ventoinhas, hotend).
11. **Seringa 0,3 mm**: usada para aplicar lubrificante ou adesivo em pontos específicos e de difícil acesso.
12. **Óleo de máquina / graxa branca de lítio**: na Ender 3 V2, a lubrificação vai no **fuso T8 do eixo Z** (graxa de lítio). Ela **não tem hastes lisas nem rolamentos lineares**: os perfis V-slot e as rodas V POM **não levam óleo** (só limpeza a seco). Óleo leve fica para máquinas com hastes lisas (ver [manutenção](04-manutencao-e-setup.md#7-lubrificação-por-componente)).
13. **WD-40 Dry Lube**: lubrificante seco (não gorduroso), útil em peças onde lubrificante líquido atrairia poeira em excesso. Não confunda com o **WD-40 tradicional**, que é solvente/desengraxante e não serve como lubrificante permanente.
14. **Apontador de lápis de metal**: usado de forma improvisada para chanfrar/arredondar pontas de filamento antes de inserir no extrusor, facilitando o carregamento.
15. **Cartão de memória**: útil como "shim" (calço fino) improvisado para nivelamento manual da mesa, ou para raspar resíduos da superfície de impressão.
16. **Cola Bonder (cianoacrilato/super-cola)**: para colagens rápidas e fortes entre peças impressas, principalmente em materiais como PLA e ABS.
17. **Cola Epóxi**: para colagens estruturais mais fortes e duráveis que a cianoacrilato, especialmente útil em peças que vão sofrer estresse mecânico ou preenchimento de falhas.
18. **Estilete**: para remover rafts, brims e rebarbas finas com corte preciso.
19. **Trena**: para medir peças, volume de impressão e planejamento de projetos maiores.
20. **Paquímetro digital**: ferramenta de precisão para medir dimensões exatas de peças impressas — essencial para calibração dimensional da impressora (ex.: imprimir um cubo de 20mm e medir com o paquímetro para calcular o fator de correção dos passos/mm dos motores) e para peças que precisam de encaixe preciso (tolerâncias).

---

## Kit de ferramentas por nível

### Iniciante (até ~R$ 150–300)

| Item | Para quê |
| --- | --- |
| Espátula (a que vem com a máquina) + cartão velho | Remover peças da mesa |
| Alicate de corte de bancada (tipo "side cutter" / alicate de eletrônica) | Cortar filamento e suportes |
| Alicate de bico fino + pinça | Suportes pequenos, fiapos |
| Estilete (lâminas novas) | Rebarbas, brim |
| Jogo de chaves Allen (o do kit da V2 serve) + chave de boca 10 mm | Manutenção da máquina, excêntricos das rodas V |
| Lixas d'água (grãos 120, 220, 400) | Acabamento básico |
| Álcool isopropílico (IPA) 99 % ou álcool 70 % | Limpeza da mesa |
| Pincel/escova pequena | Limpeza |
| Paquímetro digital simples | Calibração e tolerâncias |
| Óculos de proteção | Remover suportes (lascas voam) |
| Luvas térmicas/pano grosso | Mexer no bico quente |

### Intermediário (R$ 300–1.000)

Tudo do nível iniciante, mais:

* **Mini retífica (tipo Dremel/Tico-tico elétrica de bancada)** com fresas, lixas e discos — acelera lixamento, remoção de suporte e furação. Use sempre em velocidade baixa em PLA (o calor derrete o plástico).
* **Furadeira de bancada ou de mão com brocas** de 1 a 10 mm (para rebaixar furos).
* **Ferro de solda** (40–60 W, com ponta ajustável) — usado para **insertos roscados** e solda plástica.
* **Alicate de pressão e grampos (tipo "C" ou de mola)** para colagem.
* **Calibre de folga (feeler gauge)** e/ou **micrômetro** para nivelamento e tolerâncias (na V2 sem CR Touch, um calibre de 0,10 mm substitui o papel no nivelamento manual com mais repetibilidade).
* **Tubo PTFE de reposição + cortador de tubo** (corte reto é essencial no Bowden da V2) e **bicos M6 0,4 mm** sobressalentes.
* **Kit de insertos roscados de latão (M2–M5)**.
* **Estufa/secadora de filamento** (ver [03 — Materiais](03-materiais-filamentos.md)).
* **Lixa de grãos mais finos** (600, 800, 1000, 1500) + espuma/bloco de lixamento.
* **Massa/primer/tintas** (ver abaixo).
* **Máscara PFF2** + **ventilação** (ou coifa).
* **Gabarito de tolerância** impresso (peças de teste, ver [DfAM](#design-for-3d-printing-dfam)).

### Avançado/profissional

Tudo anterior, mais:

* **Aerógrafo** com compressor (compressor com reservatório e filtro de água), 0,3 mm.
* **Cabine de pintura com exaustão** e iluminação adequada.
* **Mini serra de fita/tico-tico**, **tupia** ou **CNC** para peças de apoio e moldes.
* **Forno/estufa com controle de temperatura** (para anealing; **não** use o forno de cozinha para alimentos depois, e prefira um dedicado).
* **Jateador de bancada** (microjateamento com esferas de vidro ou bicarbonato, ver abaixo).
* **Câmara de cura UV** e **estação de lavagem** (se usa resina).
* **Termômetro infravermelho / termopar** para checar mesa e câmara.
* **Software de reparo de malha** e **scanner 3D** ou paquímetros de maior precisão.
* **Ferramentas de medição**: micrômetro, relógio comparador (para calibração de eixos e planicidade da mesa), esquadro de precisão.

---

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

---

## Pós-processamento aprofundado

### Remoção de suportes

* Remova **antes** de lixar, com a peça em temperatura ambiente.
* Corte com alicate rente à peça; remova resíduo com estilete e lixa.
* Suportes **de árvore** (tree) saem mais fácil e deixam menos marcas; suportes com **interface** (Z-distance ≈ 0,2 mm, ou 1 camada de gap) deixam superfície melhor.
* **Suportes solúveis** (PVA em água; HIPS em D-limoneno) dão o melhor acabamento, mas exigem impressora dual extrusão (ver [materiais](03-materiais-filamentos.md)). A Ender 3 V2 tem **extrusão única**: use suporte do mesmo material, com interface bem ajustada.

### Lixamento por grão

Lixe **sempre em progressão** (não pule mais de ~1,5× o grão). Use lixa d'água e **lixe úmido** (reduz poeira, aquecimento e entupimento da lixa). Em PLA, o lixamento a seco gera calor e "borrachudo".

| Grão | Função | Observação |
| --- | --- | --- |
| **80–120** | Remover marcas de suporte, rebarbas, camadas muito aparentes | Só onde necessário; risco de marcar a peça |
| **180–240** | Nivelar linhas de camada | Etapa principal; rotação cruzada |
| **320–400** | Preparar para **primer** | Superfície uniforme, fosca |
| **600** | Lixar **entre** demãos de primer | Corrige textura residual |
| **800–1000** | Pré-pintura / acabamento | Superfície bem lisa |
| **1200–2000+** | Polimento (após verniz ou em transparentes/ABS vaporizado) | Combine com pasta de polir |

Dicas:

* Lixe **ao redor** de detalhes finos, nunca sobre eles; use **palitos com lixa colada** ou **limas de agulha**.
* Verifique o resultado com **luz rasante** (lanterna em ângulo baixo mostra linhas de camada e falhas).
* Pós-lixamento: limpe com pano úmido e deixe secar antes de aplicar primer.
* **Fibra de carbono/vidro**: use **máscara PFF2** e lixe úmido (poeira fina e irritante).

### Vapor de acetona para ABS/ASA (alisamento químico)

Funciona **apenas** em ABS e (menos) ASA — **não funciona com PLA e PETG**. A acetona amolece superficialmente o plástico e as linhas de camada se fundem, deixando a peça lisa e brilhante.

**Método clássico (câmara de vapor):**

1. Use um **recipiente de vidro ou metal** com tampa (ex.: pote de vidro grande), com **papel toalha** nas paredes umedecido com **pouca** acetona (sem poças).
2. Coloque a peça **suspensa** (sobre um suporte/fita, sem encostar no papel molhado).
3. Feche e deixe expor por **minutos** (varia de 5–30 min, dependendo da peça, da quantidade de acetona e da temperatura). Teste primeiro em uma peça sem importância.
4. Retire a peça e deixe **secar completamente em local ventilado** por pelo menos 24 h (a peça fica **mole** e marca fácil).
5. **Não** dê toque durante a secagem; sem impressão digital.

**Cuidados importantes:**

* **Risco de incêndio e explosão**: vapor de acetona é **altamente inflamável**. **Nunca** aqueça acetona em chama aberta/fogão, e **nunca** use perto de faíscas, aquecedores, cigarro ou luz piloto. Prefira método **a frio** (sem aquecer).
* **Toxicidade e irritação**: ventile bem, trabalhe ao ar livre ou com exaustão, use luvas nitrílicas e **respirador com filtro para vapores orgânicos** (cartucho A1/VO) — máscara PFF2 comum **não protege** contra vapor.
* Detalhes finos **somem** (arredondam); texto e cantos suavizam.
* Peças com **paredes finas** podem deformar/colapsar.
* Acetona ataca outros plásticos e pinturas; proteja o ambiente.
* **Método alternativo mais seguro: pincel** — aplique acetona com pincel (leve) e espalhe, ou use **acetona + ABS dissolvido (ABS slurry)** como "cola de ABS" para preencher falhas.
* Descarte a acetona usada de acordo com regras locais; **nunca despeje na pia** em grandes quantidades.

### Epóxi / resina de acabamento (ex.: XTC-3D)

* Resinas de **cobertura** (tipo XTC-3D, epóxi bicomponente de baixa viscosidade) são aplicadas com **pincel macio** em camada fina e preenchem as linhas de camada, deixando a superfície vitrificada e lixável.
* **Mistura 1:1 em volume** (verifique o produto), misture bem por 1–2 min sem fazer muita bolha; trabalhar dentro do **tempo de uso (pot life)** (~10–15 min em alguns produtos).
* Aplique em camada fina; **escorrimentos acumulam em cantos**; vire a peça se necessário.
* Cura em 2–4 h (toque) e 24 h (final). Lixe levemente e pinte/prepare.
* Use **luvas, máscara e ventilação**. Epóxi curado é seguro; não curado causa **sensibilização da pele** (alergia).
* Epóxi **não é indicado para peças com tolerância de encaixe**: a camada altera dimensões (0,1–0,3 mm).

### Massa (poliéster/automotiva/acrílica) e primer

* **Massa rápida automotiva** (poliéster, 2 componentes) ou **massa de carro fina** preenche falhas grandes/emendas; lixe após cura.
* **Massa acrílica** (tipo "massa corrida" para parede) em camada fina para preencher pequenas linhas; aplique com espátula de plástico, lixe após seca.
* **Massa de preenchimento em spray (surfacer/filler)** em várias demãos finas; lixe com 400–600 entre demãos. Corrige textura e deixa a superfície uniforme.
* **Primer (fundo)**: em spray, aplicar a **20–30 cm**, em demãos **finas** (3–4), com intervalos de 5–10 min, para evitar escorrimento que "afoga" detalhes. Cinza para superfícies gerais; branco para cores claras; preto para cores escuras/metálicos.
* Ex.: o **Mr. Surfacer 500** (já citado) é um filler/primer de granulação fina para peças de textura moderada; a linha Mr. Surfacer tem graduações diferentes (500, 1000, 1200); números maiores indicam grão mais fino. Consulte o catálogo.

### Pintura

* **Tintas acrílicas** (Acrilex, Vallejo, Citadel...) — água, secagem rápida, fáceis; **precisam de primer** para aderir bem e **verniz** para proteger.
* **Spray** (esmalte sintético, spray automotivo): cobre rápido e liso, **teste em amostra** (alguns solventes atacam ABS/PLA fino).
* **Tintas esmalte sintético/solvente**: mais resistentes, odor forte; ventilar.
* **Pinceladas**: pincéis macios, camadas **finas e múltiplas**, deixando secar entre camadas.

### Aerógrafo (noções)

* Diluição típica de tinta acrílica para aerógrafo: **cerca de 1:1 a 1:2** (tinta:diluente/água), até consistência de "leite desnatado". Ajuste conforme a marca.
* Pressão de trabalho típica: **15–30 PSI** (1–2 bar), mais baixa para detalhes, mais alta para coberturas.
* Trabalhe a **10–15 cm**, em movimentos contínuos, várias camadas **finas** (evita escorrimento e "casca de laranja").
* **Limpe o aerógrafo** imediatamente (água/diluente específico) para evitar entupimento.
* Use cabine com **exaustão**, e **respirador adequado** (com filtro para vapores orgânicos se tinta solvente; PFF2 para pó/acrílica base água).

### Dry brushing (pincel seco)

Técnica para realçar **relevos**: pegue um pincel (cerdas curtas), carregue pouca tinta e **retire quase tudo em um papel toalha** até o pincel sair "seco". Passe levemente sobre a peça: a tinta só toca as arestas salientes, destacando textura e detalhes (muito usado em miniaturas, escamas, texturas rochosas e metais).

### Verniz

* **Verniz acrílico** (fosco, acetinado, brilhante) em spray ou pincel protege a pintura e uniformiza o brilho. Aplique em camadas finas, **após a tinta seca totalmente**.
* **Verniz PU/poliuretano** para peças mais usadas (resistência a atrito e UV).
* Teste sempre em amostra: alguns vernizes **amarelam** (principalmente os de base poliuretano em cores claras) ou **reagem** com a tinta.

### Solda/alisamento por calor (ferro de solda e soprador)

* **Ferro de solda** (ponta limpa, 200–260 °C em PLA/PETG; mais alto em ABS/ASA, conforme material): serve para **fundir emendas**, "soldar" peças (plastic welding), preencher falhas e **suavizar** costuras. Passe com leveza e sem ficar parado, para não queimar nem derreter demais.
* **Soprador térmico / pistola de calor**: usado com cuidado para **alisar** superfícies (PLA e PETG ficam brilhantes quando aquecidos levemente) ou para **dobrar peças** moldadas. O risco é deformação: use distância e movimento constantes.
* **Solda com filamento**: derreta uma ponta de filamento do **mesmo material** com o ferro e preencha falhas/emendas; depois lixe.
* Use **ventilação** — plástico aquecido libera fumos.

### Colagem por material

| Material | Colas recomendadas | Observações |
| --- | --- | --- |
| **PLA** | Cianoacrilato (super-cola, com ou sem ativador), epóxi, cola quente, solda com ferro | CA em gel preenche melhor; **evite acetona** (não dissolve PLA) |
| **PETG** | Epóxi, cianoacrilato (menos eficaz), cola de poliuretano | PETG é "escorregadio"; lixe e limpe antes |
| **ABS/ASA** | **Acetona** (solda química: derrete o plástico e funde as peças), cola ABS (ABS dissolvido em acetona), cianoacrilato, epóxi | Melhor união entre todos, porque funde o material |
| **Nylon** | Epóxi (lixar antes), cola de poliuretano, cianoacrilato específico para PA | Colagem difícil; mecânica é melhor |
| **TPU/flexível** | Cola de cianoacrilato **flexível** (ou adesivos flexíveis, ex.: cola de sapateiro/poliuretano) | Superfície lixada; teste a flexibilidade |
| **PC** | Cola epóxi, cianoacrilato; diclorometano (perigoso, evitar) | Prefira colagem mecânica |
| **PP/PE** | Praticamente nenhuma cola comum funciona | Soldar com calor ou usar fixação mecânica |
| **Resina curada** | Cianoacrilato, epóxi, ou **resina líquida + cura UV** | Limpe com IPA antes |

Dicas gerais: **lixe** as superfícies de contato (aumenta aderência), **limpe com IPA**, ajuste a peça **a seco** primeiro, use **grampos** e respeite o tempo de cura. Em peças estruturais, adicione **pinos/guias** (ver DfAM).

### Insertos roscados de latão (instalação a quente)

Os **insertos roscados de latão** (heat-set inserts, M2–M8) criam roscas **resistentes e reutilizáveis** em plástico (muito melhores que rosquear parafuso direto em PLA).

1. **Modele o furo** com diâmetro um pouco **menor** que o diâmetro externo do inserto (consulte a ficha do fabricante; para um inserto M3 comum de 4,0–5,0 mm externo, furos de **~4,0 mm** são frequentes — confirme com a peça de teste) e **profundidade ≥ comprimento + 1–2 mm** (para o plástico excedente).
2. **Aqueça o ferro de solda** com ponta para insertos: PLA ~ **200–230 °C**, PETG ~ **220–250 °C**, ABS/ASA ~ **230–260 °C**, Nylon ~ **250–270 °C** (ajuste ao seu ferro e inserto).
3. Posicione o inserto sobre o furo, apoie a ponta do ferro e **empurre com pressão suave e constante**, alinhado e reto, até o inserto ficar **nivelado** com a superfície. O plástico derrete e preenche as ranhuras externas.
4. **Retire o ferro** e (se necessário) pressione com uma superfície plana (parafuso/madeira) para nivelar enquanto esfria. **Não mexa** até esfriar totalmente (~30–60 s).
5. Teste com o parafuso **sem forçar** e verifique o alinhamento.

Dicas: use pelo menos **3–4 perímetros** ao redor do furo (paredes grossas) e **preenchimento alto** na região. Em peças de **resina**, use insertos por colagem.

### Ajuste de tolerâncias de encaixe (pós-impressão)

* Meça com **paquímetro** o furo/pino e compare à medida de projeto.
* Para **encaixe forçado**, lixe levemente os pinos ou use **lima de agulha**; para encaixe solto, aplique uma **fina camada de verniz/epóxi** ou refaça com tolerância maior.
* Para **furos que ficaram menores**, alargue com **broca na mão** (girando sem motor) ou **alargador**, nunca com broca em alta rotação (derrete o plástico).
* Pintura e verniz aumentam a espessura (0,05–0,2 mm por demão). **Considere isso** nas peças de encaixe.
* Tabela orientativa de **folgas** em [DfAM](#design-for-3d-printing-dfam).

### Anealing / recozimento (tratamento térmico)

Aumenta **cristalinidade**, **resistência ao calor** e **rigidez** em PLA, PETG e Nylon, ao custo de **encolhimento** e possível **deformação**.

| Material | Temperatura típica | Tempo típico | Observações |
| --- | --- | --- | --- |
| **PLA** (padrão) | 80–110 °C (≈ 90–100 °C é comum) | 20–60 min | PLA padrão cristaliza mal; PLA "HT"/"annealable" apresenta melhores resultados. Encolhimento 1–3 % |
| **PETG** | 70–80 °C | 20–60 min | Ganho moderado; PETG é amorfo (pouca cristalização) — benefício limitado |
| **Nylon (PA6/PA12)** | 80–120 °C (varia) | 1–4 h | Também **seca** a peça; melhora tenacidade |
| **ABS/ASA** | Não é indicado (aliviar tensões a ~80–90 °C é possível) | — | Amorfo; benefício pequeno |

Procedimento: coloque a peça em **forno** (preaquecido, verifique com termômetro: fornos comuns erram ±10–20 °C) ou em **estufa de filamento**. Opcional: **enterrar a peça em sal grosso/areia fina** para suportar a forma (reduz deformação). **Deixe esfriar dentro do forno desligado** (resfriamento lento). Faça **teste antes** com uma peça sacrificial, **compensando o encolhimento** no modelo se for peça de precisão (ex.: aumentar 1–3 % em cada eixo). **Não use o mesmo forno para alimento**.

### Jateamento

* **Microjateamento** com **esferas de vidro** (glass bead) dá acabamento acetinado uniforme e **esconde linhas de camada**; **bicarbonato de sódio** é suave (usado em nylon/SLS); **óxido de alumínio** é mais agressivo e deve ser usado com cuidado.
* Use cabine de jateamento com **vedação** e **filtro**, **luvas** e **máscara PFF2/PFF3**; óculos.
* Para peças **SLS/MJF** (Nylon), o jateamento é parte padrão do processo (remoção do pó).
* Em FDM, funciona melhor em **ABS/Nylon/PC**; no PLA a peça pode marcar ou deformar se for fina.

---

## Plataformas de impressão (superfícies de mesa)

| Superfície | Prós | Contras | Materiais indicados | Observações |
| --- | --- | --- | --- | --- |
| **Vidro (liso/borossilicato)** | Muito plano, base de peça brilhante e lisa, barato | Pode precisar de adesivo; peças podem "pular" ao esfriar; pesado | PLA, PETG (com adesivo), ABS (com adesivo) | **Spray de cabelo/cola bastão** melhora aderência; resfriar libera a peça |
| **Vidro com revestimento (ex.: PEI adesivo, tipo "Ultrabase")** | Boa aderência a quente, solta a frio | Revestimento desgasta | PLA, PETG, ABS | Limpar com IPA |
| **PEI liso (placa flexível)** | Aderência muito boa a quente; peças soltam a frio flexionando a placa; base brilhante | PETG pode **colar demais** e arrancar PEI (use agente separador) | PLA, PETG, ABS, ASA, Nylon | Evite acetona, não usar lâmina |
| **PEI texturizado (pó)** | Textura bonita, excelente aderência, peças soltam sozinhas | Superfície rugosa na base | PLA, PETG, ABS, ASA, TPU, Nylon | Muito popular e de baixo cuidado |
| **PEX / PET texturizado** | Boa aderência para PETG/PLA | Menos durável | PLA, PETG | — |
| **Mesa magnética flexível (base magnética + folha)** | Remoção fácil flexionando; troca rápida | Custo; **ímã pode soltar** com o calor | Todos conforme a folha | Verificar limite térmico do ímã |
| **BuildTak / adesivos** | Boa aderência para vários materiais | Desgasta, precisa substituir | PLA, PETG, ABS | Pode descolar com limpeza agressiva |
| **Fita crepe / fita Kapton** | Barato, útil para teste | Aderência varia; bolhas | PLA, ABS | Fita **azul (ScotchBlue)** mais uniforme |
| **Alumínio liso** | Plano e leve | Aderência fraca sem adesivo | — | Uso com cola/adesivo |
| **Superfícies especiais para Nylon/PC** | **Garolite (G10)**, PA-specific | Preço | Nylon, PC, compósitos | Aderência excelente ao nylon |

> **Na sua Ender 3 V2**: a mesa de fábrica é de **vidro com revestimento Carborundum** (a face fosca/texturizada para cima), apoiada sobre a mesa aquecida de alumínio e presa por clipes. Ela adere bem com a mesa **quente e limpa** (IPA) e solta a peça quando **esfria** — espere esfriar em vez de forçar a espátula. A mesa chega a cerca de **100 °C** no máximo (e demora para chegar lá), o que limita ABS/ASA. Ao trocar por **placa magnética/PEI**, confira o limite térmico do ímã e refaça o nivelamento (a espessura muda). Ver [superfícies de mesa no manual de upgrade](ender3v2/manual-upgrade.md#15-superfícies-de-mesa-e-adesivos).

Dicas:

* **PLA**: PEI ou vidro com um pouco de cola bastão (no vidro Carborundum da V2, normalmente basta a mesa limpa a ~60 °C).
* **PETG**: PEI texturizado ou liso **com cola bastão** (separador) — não aqueça demais.
* **ABS/ASA**: PEI liso com cola/laquê + enclosure + brim.
* **Nylon**: Garolite/PA-specific, ou cola bastão sobre vidro/PEI.
* **TPU**: PEI texturizado, ou fita; **evite** aderência excessiva.

---

## As Tecnologias de Impressão 3D

Embora este guia seja focado em FDM (a tecnologia mais acessível e popular para hobby/prosumer), vale conhecer o panorama das outras tecnologias de impressão 3D disponíveis no mercado, já que cada uma tem pontos fortes diferentes:

### FDM (Fused Deposition Modeling)

Constrói a peça derretendo um filamento termoplástico e depositando-o camada por camada através de um bico aquecido. É a tecnologia coberta em todo este guia — e a da sua **Ender 3 V2** (FDM cartesiana, extrusora Bowden, volume 220 × 220 × 250 mm).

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

### MSLA / LCD (Masked SLA)

Variante de baixo custo do princípio DLP: uma **tela LCD monocromática** atua como máscara sobre uma matriz de **LEDs UV** (tipicamente 405 nm), curando cada camada inteira de uma vez. É a base das impressoras de resina populares (Elegoo Mars/Saturn, Anycubic Photon, Phrozen etc.).

* **Prós**: **preço baixo** (comparado ao SLA/DLP), alta resolução (pixel de ~18–50 µm), velocidade independente da área da camada, vasta oferta de resinas.
* **Contras**: a **tela LCD desgasta** (vida útil de centenas a poucos milhares de horas — consumível), cubas e FEP (filme) precisam de troca periódica, resina e pós-processamento (lavagem/cura), odor e toxicidade, volume de impressão limitado.

### SLS (Selective Laser Sintering)

Usa um laser para sinterizar (fundir parcialmente, sem derreter completamente) pó de material — geralmente Nylon — camada por camada, dentro de uma câmara cheia do pó em alta temperatura.

* **Prós**: não precisa de suportes (o próprio pó não sinterizado ao redor da peça serve de sustentação), permite geometrias complexas e peças funcionais com boa resistência mecânica (praticamente as propriedades do Nylon maciço).
* **Contras**: equipamento caro (tipicamente industrial/profissional, fora do alcance do hobby), processo mais complexo (controle de temperatura da câmara, manuseio de pó).

### MJF (Multi Jet Fusion — HP)

Tecnologia da HP: uma cabeça de jato de tinta deposita **agentes fundentes e de detalhamento** sobre uma cama de pó (normalmente PA12/PA11) e uma **fonte de calor** funde as áreas marcadas.

* **Prós**: peças **isotrópicas** e resistentes, bom acabamento superficial, **rápida** para lotes, sem suportes, bom custo por peça em produção.
* **Contras**: equipamento **industrial** de alto custo; cor cinza padrão (tingimento posterior); serviços sob demanda são a forma acessível de uso.

### DMLS / SLM (Direct Metal Laser Sintering / Selective Laser Melting)

Laser funde **pó metálico** (aço inox, alumínio, titânio, Inconel...) camada por camada em atmosfera inerte.

* **Prós**: peças metálicas funcionais, geometrias impossíveis por usinagem (canais internos, treliças), aplicações aeroespaciais e médicas.
* **Contras**: **custo muito alto** (equipamento e pó), exige suportes e **tratamento térmico/usinagem** posterior; uso quase sempre via **serviço de impressão** terceirizado.

### PolyJet / Material Jetting

Cabeças de impressão **jateiam gotas de fotopolímero** que são curadas instantaneamente por UV (similar a uma impressora jato de tinta em 3D). Permite **múltiplos materiais e cores** na mesma peça (rígido + flexível, translúcido).

* **Prós**: **altíssimo detalhe**, superfície lisa, multicolor/multimaterial, protótipos realistas.
* **Contras**: equipamento e material **caros**; peças menos resistentes a longo prazo (UV/umidade); uso industrial/serviços.

### Binder Jetting

Uma cabeça deposita **aglutinante líquido** sobre uma cama de pó (areia, gesso colorido, metal, cerâmica); a peça é depois curada/sinterizada (no metal, é sinterizada em forno e infiltrada).

* **Prós**: rápido, sem suportes, pode imprimir **em cores** (gesso) ou em grande volume (moldes de areia para fundição), custo menor por peça em metal comparado ao DMLS.
* **Contras**: peças verdes frágeis, **pós-processamento** (sinterização/infiltração), contração previsível, acabamento rugoso; uso industrial/serviço.

### Resumo comparativo

| Tecnologia | Material | Detalhamento | Custo típico | Uso típico |
| --- | --- | --- | --- | --- |
| FDM | Filamento termoplástico | Médio | Baixo | Hobby, protótipos, peças funcionais |
| SLA | Resina líquida (laser) | Muito alto | Médio | Miniaturas, joias, odontologia |
| DLP | Resina líquida (projetor) | Muito alto | Médio | Similar ao SLA, mais rápido em lote |
| MSLA (LCD) | Resina líquida (LCD + UV) | Muito alto | Baixo–Médio | Miniaturas, hobby/prosumer em resina |
| SLS | Pó sinterizado (Nylon) | Alto | Alto (industrial) | Peças funcionais de engenharia, sem suporte |
| MJF | Pó de Nylon + agentes (HP) | Alto | Alto (industrial) | Peças funcionais em lote |
| DMLS/SLM | Pó metálico | Alto | Muito alto | Aeroespacial, médico, peças metálicas complexas |
| PolyJet | Fotopolímero jateado | Muito alto | Alto | Protótipos realistas multicor |
| Binder Jetting | Pó + aglutinante (areia, gesso, metal) | Médio | Médio–Alto | Moldes, modelos coloridos, metal em volume |

Para quem está começando, **FDM continua sendo o ponto de entrada recomendado**: menor custo de equipamento e material, processo mais simples e seguro (sem resina tóxica líquida), e a ampla gama de materiais (vista em [materiais e filamentos](03-materiais-filamentos.md)) cobre desde peças decorativas até peças de engenharia funcionais.

**Na sua Ender 3 V2 (FDM)**: de fábrica, com hotend de tubo PTFE até o bico (máx. ~240 °C) e mesa até ~100 °C, ela cobre bem **PLA, PETG e TPU** (este com cuidado, por ser Bowden); ABS/ASA pedem gabinete e esbarram no limite da mesa, e Nylon/PC exigem hotend all-metal (ver [manual de upgrade](ender3v2/manual-upgrade.md)). Para miniaturas com detalhe muito fino, resina (MSLA) é a alternativa; para peças de engenharia em Nylon sem suporte, contrate SLS/MJF como serviço.

---

## Resinas: tipos, pós-processamento e segurança

### Tipos de resina

| Tipo | Característica | Uso |
| --- | --- | --- |
| **Standard** | Boa precisão, frágil, barata | Miniaturas, protótipos visuais |
| **ABS-like / Tough** | Mais resistente a impacto, menos frágil | Peças funcionais, encaixes |
| **Flexível / Elastomérica** | Parcialmente flexível (cura em borracha macia) | Vedações, protótipos flexíveis |
| **Water-washable** | Lavagem com **água** (sem IPA) | Conveniência; **não despejar resíduo na pia** |
| **Plant-based / Eco** | Menor odor, menos agressiva | Uso doméstico |
| **High-temp** | Suporta mais calor | Moldes, ferramentas |
| **Dental / Biocompatível** | Certificada para uso odontológico | **Apenas** com impressora e fluxo certificados |
| **Castable (fundição)** | Queima limpa (cera perdida) | Joalheria |
| **Alta resolução / Detalhe** | Cura fina, mínima contração | Miniaturas premium |

### Pós-processamento básico de resina

1. **Calçar luvas nitrílicas** (troque se rasgar) + óculos + avental; **nunca tocar resina líquida com a pele nua**.
2. **Drene** o excesso e retire a peça da plataforma com espátula de plástico/metal.
3. **Lavagem**: banho em **IPA (álcool isopropílico ≥ 90–99 %)** em dois recipientes sequenciais (lavagem suja + lavagem final) por **2–5 min cada**; use agitação/escova macia; peças com cavidades pedem tempo extra. Estações de lavagem automáticas existem. Resinas **laváveis em água** dispensam o IPA.
4. **Secar** completamente (ar comprimido ou ao ar livre por 10–30 min) antes da cura — peça úmida de IPA cura mal e fica pegajosa.
5. **Remover suportes** (alicate, estilete) — mais fácil **antes** da cura final (peça mais macia), mas a peça é frágil; cuidado.
6. **Cura UV** (câmara com LEDs 405 nm ou luz solar): **2–10 min** (varia por resina/equipamento); excesso de cura deixa peça **quebradiça e amarelada**. Se a resina for transparente, cure em **água** para evitar amarelamento.
7. **Lixar/pintar** como em FDM; peças de resina costumam aceitar **primer** e **tinta acrílica** muito bem.

### Segurança com resina

* Resina **líquida é irritante/sensibilizante**: pode causar **alergia permanente** por contato repetido. Uso de **luvas nitrílicas** (látex não protege adequadamente) e **óculos** é obrigatório.
* **Ventilação ou exaustão** — vapores incomodam e irritam; **não use em quarto** ou em local com crianças/animais.
* **Nunca despeje resina líquida (ou IPA sujo)** no ralo/meio ambiente. **Cure o resíduo ao sol/UV** até virar sólido (resina curada é geralmente descartável em lixo comum — confirme a ficha do fabricante); deixe o IPA sujo exposto à luz para que a resina residual cure e **decante**, depois filtre e descarte conforme a regulamentação local.
* **Superfícies**: forre a bancada com papel; limpe respingos com IPA.
* **Armazenamento**: resina longe da luz solar e do calor; agite antes de usar; frasco bem fechado.
* **IPA é inflamável**: nada de chama, faíscas, vapores concentrados.
* Consulte sempre a **FISPQ/SDS** do fabricante.

---

## Design for 3D Printing (DfAM)

Projetar **para a tecnologia** (e não só "modelar e imprimir") é o que separa peças que funcionam de peças que falham.

### Orientação da peça

* A peça é **mais forte ao longo das camadas** (X/Y) e **mais fraca entre elas** (eixo Z). **Oriente de modo que as cargas atuem no plano XY**, não puxando as camadas.
* Priorize a **face de maior área plana** como base (melhor aderência).
* Oriente para **reduzir overhangs** e suportes; face visível **para cima** costuma ficar melhor (a face apoiada em suporte fica pior).
* **Furos**: verticais saem mais redondos; horizontais saem "em gota/achatados" no topo (solução: forma de lágrima/diamante).
* **Rosca e engrenagens**: eixos alinhados ao plano XY.

### Overhang e o limite de 45°

* Superfícies com inclinação até **~45° em relação à vertical** costumam imprimir **sem suporte**; entre 45° e 60° vão ficando piores; acima de ~60–70° quase sempre exigem suporte.
* Use **chanfros de 45°** em vez de beirais horizontais; em cavidades, use **tetos em "casinha"** (ponta) ou chanfros.
* **Pontes** (vão horizontal entre dois apoios): até **~5–10 mm** são fáceis; 20–30 mm possíveis com bom resfriamento; maiores precisam de suporte. Ver ajustes no [fatiamento](05-fatiamento.md).

### Espessura de parede

* Para bico de 0,4 mm, use paredes que sejam **múltiplos da largura de linha** (ex.: 0,8 / 1,2 / 1,6 mm) para evitar lacunas.
* **Mínimas**: **0,8 mm** (2 perímetros) para peças não estruturais; **1,2–2,0 mm** para peças funcionais; maior para peças sob esforço.
* Detalhes finos em relevo: ≥ 0,4–0,6 mm de largura e ≥ 0,8 mm de altura para ficarem definidos.

### Tolerâncias e folgas

Valores **de partida** em FDM com bico de 0,4 mm (**sempre valide com uma peça de teste na sua máquina**, pois a variação é grande):

| Tipo de encaixe | Folga sugerida (por lado ou diametral) |
| --- | --- |
| **Encaixe forçado (press-fit)** | 0,0–0,1 mm |
| **Encaixe justo** (deslizante com atrito) | 0,15–0,2 mm |
| **Encaixe deslizante/giro (folga normal)** | 0,2–0,3 mm |
| **Encaixe solto/articulação sem atrito** | 0,3–0,5 mm |
| **Peças imprimidas montadas (print-in-place)** | 0,3–0,5 mm entre peças móveis |

Imprima um **gabarito de tolerância** (pinos e furos de diâmetros progressivos) para encontrar o valor da sua máquina e material.

> **Na sua Ender 3 V2** (de fábrica, Bowden, sem Linear Advance): comece por **0,2 mm** de folga para encaixe deslizante e **0,3–0,4 mm** para print-in-place; precisão dimensional de **±0,1–0,2 mm** em 20 mm é o esperado com a máquina calibrada (e-steps, flow, correias e excêntricos em dia — ver [07](07-calibracao-e-troubleshooting.md)). Cantos tendem a sair levemente abaulados por causa da pressão no Bowden; furos pequenos saem menores. Valide sempre com o gabarito.

### Furos

* Furos pequenos saem **menores** que o modelado: compense **+0,1 a +0,3 mm** no diâmetro (ou use *hole horizontal expansion* no slicer).
* Para parafusos **M3**, use furo de **~3,2–3,4 mm** (passagem) ou **~2,5–2,8 mm** para rosquear direto em plástico (prefira inserto roscado).
* Para **cabeça de parafuso** e **porca sextavada** embutidas, modele o alojamento com +0,2–0,3 mm de folga; a porca pode ser inserida "em pausa" na impressão.
* **Furos horizontais**: use **formato de lágrima/diamante** para evitar suporte.

### Pontes (bridges)

* Projete vãos curtos; use **ângulos** em vez de horizontais.
* Para furos horizontais com tampa plana, use **"sacrificial bridge"** (uma camada fina de ponte que é removida depois).
* Ajuste de ponte no slicer: **ventilação alta, velocidade menor, fluxo ~90–100 %**.

### Divisão de peça (splitting)

Quando a peça é grande ou complexa, divida em partes para:

* **Caber na mesa** de impressão. Na Ender 3 V2 o volume é **220 × 220 × 250 mm** (X × Y × Z); na prática, reserve alguns milímetros para skirt/brim e para a folga de posicionamento, e trate **~210 × 210 mm** como área útil confortável. Uma peça de 300 mm pode ser impressa na **diagonal** (até ~300 mm em teoria, menos com brim) ou dividida em duas.
* **Evitar suportes** (cortar em planos que deixem faces planas na mesa).
* **Melhorar orientação** (partes críticas na direção de força).
* **Facilitar acabamento**.

Cortes em planos **planos** e, de preferência, em **áreas pouco visíveis** (ou costuras que sigam linhas naturais do objeto).

### Juntas e pinos de alinhamento

* **Pinos e furos de alinhamento** (cilíndricos de 3–5 mm, com 0,2 mm de folga) guiam a colagem e aumentam a área de contato.
* **Encaixes tipo "rabo de andorinha"** (dovetail) ou **"macho-fêmea"** com folga de 0,2–0,3 mm.
* **Juntas sobrepostas (lap joints)** e **juntas com dentes (finger joints)** aumentam a superfície de colagem.
* Prefira **juntas em ângulo** (chanfro) para peças que sofrem tração; evite juntas de topo simples em peças estruturais.
* **Snap-fits** (encaixe por pressão): use **PETG/Nylon/ABS** (PLA é frágil e quebra); oriente a "lingueta" **ao longo das camadas** (X/Y), nunca no eixo Z.
* **Raios de concordância (fillets)** nos cantos internos reduzem concentração de tensão; **evite cantos vivos** em peças sob carga.

---

## Modelagem 3D: softwares

| Software | Perfil | Pontos fortes | Limitações |
| --- | --- | --- | --- |
| **Tinkercad** | Iniciante (navegador, gratuito, Autodesk) | Muito simples, formas primitivas, rápido para peças básicas | Pouca precisão paramétrica, poucos recursos |
| **Fusion 360** | Intermediário a avançado (CAD paramétrico, Autodesk) | Modelagem paramétrica, montagens, simulação, CAM; licença pessoal gratuita **com restrições** (verifique as condições atuais) | Depende de conta/nuvem; termos de licença podem mudar |
| **FreeCAD** | Intermediário (código aberto, gratuito) | CAD paramétrico completo, scripts Python, sem custo | Interface menos amigável, curva de aprendizado maior |
| **Onshape** | Intermediário (CAD paramétrico 100 % na nuvem) | Roda no navegador, colaboração em tempo real; plano gratuito (projetos **públicos**) | Documentos do plano gratuito são **públicos** |
| **Blender** | Intermediário a avançado (código aberto, modelagem **orgânica/escultura**) | Escultura, malhas, personagens, renderização | Não é CAD preciso; precisa de atenção à malha (manifold/espessura) para impressão |
| **OpenSCAD** | Avançado (CAD por código) | Modelos paramétricos programados | Sem interface gráfica de modelagem |
| **ZBrush / Nomad Sculpt** | Escultura digital | Miniaturas e personagens detalhados | Curva de aprendizado, custo (ZBrush) |

**Recomendação:** peças **mecânicas/funcionais** → Fusion 360, FreeCAD ou Onshape. **Personagens/organicos** → Blender (ou ZBrush/Nomad). **Primeiros passos** → Tinkercad.

Dicas gerais de modelagem para impressão: trabalhe em **milímetros**; modele com **espessura mínima** e **tolerâncias**; exporte em **STL** ou, de preferência, **3MF** (preserva unidades e configurações); verifique a escala no slicer.

---

## Reparo de malha

Arquivos STL baixados da internet (ou exportados de modelagem orgânica) podem ter **malha com defeitos**: furos, faces invertidas, arestas não-manifold, malhas sobrepostas, paredes de espessura zero. O slicer pode gerar camadas faltantes, cortes estranhos ou falhas.

| Ferramenta | Uso |
| --- | --- |
| **Windows 3D Builder** (nativo Windows 10/11, gratuito) | Reparo automático simples ("reparar"), pequenas edições; útil para casos simples |
| **Meshmixer** (Autodesk, gratuito, **descontinuado**, ainda funcional) | Análise ("Inspector"), correção, escultura, suportes customizados, divisão e união de peças |
| **Netfabb** (Autodesk; versões comerciais e **serviço Netfabb Online/ Windows Basic gratuito**) | Reparo avançado, análise de malha, varredura de espessura; verifique as opções gratuitas atuais |
| **Blender (3D Print Toolbox)** | Verificar e corrigir manifold, espessura, sobreposição, interseções |
| **PrusaSlicer / OrcaSlicer** | Reparo **automático** na importação (aviso de "auto-repaired errors") |
| **Meshlab** (gratuito, código aberto) | Filtros avançados (simplificação, remoção de duplicados, preencher buracos) |

**Fluxo recomendado:**

1. Importe o STL no **slicer** e observe avisos (PrusaSlicer/Orca indicam "erros reparados"). Verifique a pré-visualização camada a camada.
2. Se persistir: **3D Builder** (reparar) → exportar.
3. Para problemas persistentes: **Meshmixer (Inspector)** ou **Netfabb**.
4. Em modelos orgânicos: **Blender 3D Print Toolbox**, corrigindo interseções e espessura.
5. **Simplifique malhas muito pesadas** (> 500 MB) — decimar triângulos sem perder forma (Meshlab/Blender).
6. Para arquivos que continuam falhando, tente **exportar em 3MF** ou **remodelar** a região problemática.

---

## Otimização e escala de custo

### Reduzir custo por peça

* **Preenchimento (infill)** baixo (10–20 % para a maioria das peças) e **padrões** eficientes (gyroid, cubic/grid) — veja [fatiamento](05-fatiamento.md).
* **Menos paredes/topo/base** quando não for peça estrutural.
* **Altura de camada maior** (0,24–0,32 mm com bico 0,4 mm) reduz tempo.
* **Bico maior (0,6–0,8 mm)** imprime mais rápido e com menos camadas — bom para peças grandes e estruturais, menos detalhes. Na Ender 3 V2, use bico de rosca **M6** compatível com o hotend de fábrica e lembre do limite de vazão do hotend original (ver [07 — velocidades](07-calibracao-e-troubleshooting.md#58-velocidades-aceleração-e-input-shaping)).
* **Orientar** para **minimizar suporte**; usar **suporte de árvore** e de **densidade baixa**.
* **Aninhar (nesting)**/ imprimir **várias peças por mesa** quando o tempo de preparação é alto (mas atenção ao risco: se uma falhar, todas falham).
* **Reaproveitar** restos de filamento em peças pequenas/testes; **carretel grande** (1 kg vs 250 g) é mais barato por quilo; **comprar em promoção**/atacado.
* **Reduzir falhas**: manter a máquina calibrada, filamento seco, e usar [checklist pré-impressão](04-manutencao-e-setup.md#23-checklist-rápido-pré-impressão-1-minuto).

### Cálculo de custo por peça

Custo total ≈ **material + energia + desgaste/depreciação + tempo de trabalho + margem/falhas**

* **Material**: (peso da peça em g ÷ 1000) × preço do kg do filamento. Ex.: 85 g × R$ 100/kg = R$ 8,50.
* **Energia**: potência média (≈ 100–150 W em PLA numa Ender 3 V2; o pico no aquecimento da mesa é bem maior, e mesa a 100 °C eleva a média) × horas × tarifa (R$/kWh). Ex.: 0,12 kW × 6 h × R$ 1,00 = R$ 0,72. Estufa/enclosure aumentam.
* **Depreciação/desgaste**: preço da máquina ÷ vida útil estimada (em horas) + peças de reposição (bico, PTFE etc.). Ex.: R$ 1.500 ÷ 3.000 h = R$ 0,50/h.
* **Falhas**: acrescente de **5–20 %** conforme sua taxa de falhas.
* **Tempo de trabalho**: fatiar, preparar, pós-processar e embalar — cobre o seu tempo.
* **Margem**.

### Escala (produzindo em volume)

* **Fazenda de impressão (print farm)**: várias impressoras iguais (mesmas peças de reposição, mesmos perfis), controladas por um **host** (ex.: Klipper + Moonraker, OctoPrint, Repetier, ou ferramentas dedicadas).
* **Padronize**: um perfil por material/peça, **checklist** de início e fim, **etiqueta** de cada máquina e **registro** de horas e manutenção.
* **Automatize** onde há ganho: remoção de peças (mesa magnética/flexível), **câmeras e notificações**, **secagem de filamento** e **reabastecimento**.
* **Considere serviços de manufatura** (SLS/MJF) quando o volume e a exigência de resistência justificarem — o ponto de equilíbrio costuma ser **dezenas a centenas de peças idênticas** (varia com o tamanho e material).
* Para **centenas/milhares** de peças iguais, avalie **moldagem por injeção** ou **vazamento em silicone/poliuretano** com mestre impresso.
* **Segurança**: múltiplas impressoras aumentam o risco de incêndio — **sala dedicada, detector de fumaça, extintor, circuito elétrico dimensionado** e **monitoramento** ([segurança](04-manutencao-e-setup.md#13-segurança-elétrica-e-térmica)).
