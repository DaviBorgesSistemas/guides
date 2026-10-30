# Materiais para Impressão 3D (Filamentos)

## Informações iniciais

* **FDM** (Fused Deposition Modeling): tecnologia que constrói a peça derretendo e depositando um filamento plástico camada por camada. É a tecnologia mais comum e acessível de impressão 3D doméstica/hobby — todo o conteúdo desta seção é sobre filamentos para FDM.
* **Empacotamento mais comum**: rolos (spools) de 1 kg. Também existem rolos menores (250g/500g) para testar materiais caros, e rolos maiores (2,5kg/5kg) para produção.
* **Diâmetro padrão**: 1,75 mm (mais comum hoje em dia) e 3 mm / 2,85 mm (usado em impressoras mais antigas ou específicas, como algumas Ultimaker). **Sempre confira qual diâmetro sua impressora usa antes de comprar** — filamento errado simplesmente não vai extrudar direito (sub ou sobre-extrusão constante).
* Cada material tem uma **temperatura de impressão** (temperatura do bico/hotend) e uma **temperatura da mesa** específicas — usar a temperatura errada é a causa mais comum de problemas de aderência, warping (empenamento) e qualidade ruim de camada.

## Como ler as fichas técnicas abaixo

Cada material está descrito com:
* **Vantagens/Desvantagens**: para te ajudar a decidir se vale a pena para o seu projeto.
* **Temperaturas**: bico e mesa, sempre em faixa (a temperatura ideal exata varia por marca/lote de filamento — comece no meio da faixa e ajuste).
* **Fan (cooling)**: se a ventoinha de resfriamento da peça deve ficar ligada, desligada, ou em qual intensidade. Isso afeta diretamente pontes (bridging), overhangs e resistência de camada.
* **Fixação na mesa**: como garantir que a primeira camada não solte durante a impressão.
* **Fabricantes/fornecedores**: onde comprar, priorizando opções disponíveis no Brasil.
* **Na Ender 3 V2**: se o material é viável na V2 de fábrica, com quais ajustes e qual upgrade o destrava.

### Os limites da Ender 3 V2 de fábrica

Este livro usa a **Ender 3 V2** como máquina de referência. O que define quais materiais ela imprime sem upgrade:

* **Hotend com tubo PTFE até o bico** (não é all-metal): trabalhe até **~240 ºC**. Acima disso o PTFE degrada, libera fumos tóxicos e começa a causar entupimentos. Materiais que pedem mais que isso exigem o [hotend all-metal](ender3v2/instalacao/hotend-extrusao.md#17-hotend-all-metal-micro-swiss-e-kits-creality).
* **Mesa de vidro com Carborundum, máximo ~100 ºC**: cobre PLA, PETG e TPU com folga; ABS/ASA ficam no limite.
* **Sem gabinete**: materiais que empenam (ABS, ASA, Nylon, PC) precisam de um [enclosure](ender3v2/instalacao/extras.md#34-enclosure-gabinete-e-impressão-com-abs).
* **Extrusora Bowden** (motor longe do bico): retração de **~4-6 mm a 40-50 mm/s**; flexíveis são difíceis (o [direct drive](ender3v2/instalacao/hotend-extrusao.md#19-direct-drive-guia-detalhado) resolve).
* **Bico de latão 0,4 mm (M6/MK8)** e filamento de **1,75 mm**: materiais abrasivos pedem [bico de aço endurecido](ender3v2/instalacao/hotend-extrusao.md#16-troca-de-bico-e-heatbreak).
* **Ventoinha de peça com duto de fábrica fraco**: pontes e overhangs em PLA melhoram muito com um [duto 5015](ender3v2/instalacao/hotend-extrusao.md#20-cooler-e-duto-de-ar-ventoinhas-silenciosas).

Resumo: **PLA e PETG** são os materiais naturais da V2 de fábrica; **TPU** é possível com paciência; **ABS/ASA** só com gabinete; o resto exige upgrades (veja o [Manual de Upgrade](ender3v2/manual-upgrade.md)).

---

## PLA (Ácido Polilático)

O material mais recomendado para começar. É a base de qualquer curva de aprendizado em impressão 3D.

**Vantagens**
* Material mais comum do mercado — grande oferta, preços competitivos, muitas cores.
* Fácil de imprimir — tolera pequenas variações de temperatura e velocidade sem estragar a peça.
* Origem renovável (feito a partir de amido de milho ou cana-de-açúcar). *Correção*: é compostável apenas em **compostagem industrial** (~58 ºC e umidade controlada); no lixo comum ou em compostagem doméstica ele demora muito para se degradar.

**Desvantagens**
* Resistência mecânica média — não é o material certo para peças que vão sofrer impacto ou carga estrutural.
* Baixa resistência térmica (amolece por volta de 60 ºC) — não deixe peças de PLA no porta-luvas do carro ou perto de fontes de calor.

**Características de impressão**
* Temperatura de impressão: ~190 ºC (faixa geral 190-220 ºC)
* Temperatura da mesa: 55-60 ºC
* Fan (ventoinha de resfriamento): ligado (80-100%) — o resfriamento rápido é o que dá ao PLA seu acabamento característico e permite pontes/overhangs sem suporte.
* Fixação na mesa:
  * Mesa fria (vidro) com fita azul 3M — opção mais barata, boa para quem não tem mesa aquecida.
  * Mesa aquecida (55-60 ºC) com spray de cabelo — aumenta a aderência sem precisar de fitas.
    * Spray Karina (sem perfume) — evitar perfumado porque aditivos podem interferir na aderência.
    * 3M Blue Tape 2090 — fita azul específica para impressão 3D.
* Pode ser impresso em impressora aberta (sem gabinete), já que não sofre com correntes de ar do mesmo jeito que ABS/Nylon.

**Na Ender 3 V2**
* Viável de fábrica — é o material para o qual a V2 foi pensada.
* Bico 195-210 ºC (comece em ~200 ºC), mesa 60 ºC no vidro Carborundum limpo com álcool isopropílico, sem adesivo; a peça solta sozinha quando a mesa esfria.
* Retração Bowden ~5 mm a 45 mm/s; velocidade 50-60 mm/s (primeira camada ~20 mm/s).
* Fan 100% a partir da 2ª camada. O duto de fábrica é fraco: se pontes e overhangs caírem, o [duto 5015](ender3v2/instalacao/hotend-extrusao.md#20-cooler-e-duto-de-ar-ventoinhas-silenciosas) é o upgrade que mais ajuda.

---

## ABS (Acrilonitrila Butadieno Estireno)

O plástico de engenharia "clássico" — o mesmo usado em peças automotivas e brinquedos tipo Lego. Mais difícil de imprimir bem, recomendado depois que você já domina o básico com PLA.

**Vantagens**
* Mais barato que o PLA (cerca de 25% mais barato).
* Resistente a impacto — boa escolha para peças que vão sofrer choques mecânicos.
* Mais resistente a temperatura (90-100 ºC) — não amolece em ambientes quentes como o PLA.

**Desvantagens**
* Difícil de imprimir — recomendado para usuários mais avançados, pois empena (warp) facilmente se a temperatura e o ambiente não forem controlados.
* Absorve umidade do ar em grau moderado (menos que Nylon/PETG/TPU), o que ainda pode gerar bolhas, estalos e superfície porosa se ficar muito tempo exposto — armazene bem.
* Odor desagradável e tóxico ao derreter — **imprima sempre em ambiente ventilado**, nunca em quarto fechado sem circulação de ar.

**Características de impressão**
* Temperatura de impressão: 220-245 ºC
* Temperatura da mesa: 100-120 ºC (necessária para evitar warping — as bordas da peça descolam da mesa conforme esfriam de forma desigual)
* Fan: desligado — o resfriamento rápido no ABS causa rachaduras e delaminação entre camadas.
* Fixação na mesa: mesa aquecida (100-120 ºC) com spray de cabelo ou Kapton tape.
* Impressora fechada (gabinete) é praticamente obrigatória — sem controle da corrente de ar ao redor da peça, o warping é quase garantido em peças médias/grandes.

**Na Ender 3 V2**
* Viável **só com gabinete** e cuidado — sem ele, peças médias empenam e racham. Veja [Enclosure e impressão com ABS](ender3v2/instalacao/extras.md#34-enclosure-gabinete-e-impressão-com-abs).
* Bico 230-240 ºC no hotend de fábrica (não passe de ~240 ºC por causa do PTFE); escolha um ABS que imprima nessa faixa. Para trabalhar a 240-255 ºC com folga, instale o [hotend all-metal](ender3v2/instalacao/hotend-extrusao.md#17-hotend-all-metal-micro-swiss-e-kits-creality).
* Mesa a ~100 ºC (o máximo da V2; os 110-120 ºC da faixa geral não estão disponíveis). No vidro, use cola de bastão ou laca e **brim** de 5-10 mm.
* Fan desligado; velocidade 40-50 mm/s; retração Bowden ~5 mm a 40-45 mm/s.
* Ventile o ambiente: o gabinete concentra os vapores (veja a seção de segurança abaixo).

---

## PETG (Politereftalato de Etileno Glicol)

Um meio-termo popular entre a facilidade do PLA e a resistência do ABS — hoje é a escolha de muita gente para peças funcionais do dia a dia.

**O material**: o PETG é o PET (o plástico das garrafas) modificado com glicol (o "G"), o que evita a cristalização e o torna imprimível em FDM. É um co-poliéster semiflexível, resistente a impacto e a produtos químicos, com boa aderência entre camadas e pouca contração — por isso empena bem menos que o ABS. Tem baixa absorção de água depois de impresso, mas o filamento em si é higroscópico.

**Vantagens**
* Alta resistência mecânica, próxima à do ABS.
* Mais fácil de imprimir que o ABS — não precisa necessariamente de gabinete fechado.

**Desvantagens**
* Mais caro que PLA/ABS.
* Mais difícil de encontrar no Brasil (embora isso venha melhorando com o tempo).
* Variedade de cores menor que PLA.
* **Cuidado com umidade** — o PETG é higroscópico (absorve água do ar), e isso causa bolhas e fios (stringing) na impressão.

**Características de impressão**
* Temperatura de impressão: 220-250 ºC (comece em ~235 ºC)
* Temperatura da mesa: 70-85 ºC. Fixação: PEI texturizado/liso ou vidro com cola de bastão/spray de cabelo. *Atenção*: em PEI liso o PETG pode aderir **demais** e arrancar lascas — use cola de bastão como isolante.
* Fan: ~30-50% (aumente em pontes/overhangs; ventilação total prejudica a adesão entre camadas). Desligado/baixo nas primeiras camadas. *Correção*: o guia original citava só "desligado nos 1º 10 mm".
* Resistência térmica da peça pronta: ~70-80 ºC.

**Na Ender 3 V2**
* Viável de fábrica, sem gabinete.
* Bico **230-240 ºC** no hotend de fábrica (a metade de cima da faixa geral, 240-250 ºC, só com [hotend all-metal](ender3v2/instalacao/hotend-extrusao.md#17-hotend-all-metal-micro-swiss-e-kits-creality)). A maioria dos PETGs imprime bem a 235 ºC.
* Mesa 70-80 ºC. No vidro Carborundum o PETG adere bem e solta ao esfriar; se grudar demais, passe uma camada fina de cola de bastão.
* Retração Bowden 4-6 mm a 40-45 mm/s; velocidade 40-50 mm/s. Se houver muito stringing, seque o filamento antes de aumentar a retração.
* Primeira camada um pouco mais alta (Z-offset ~0,05 mm acima do usado para PLA): PETG esmagado gruda no bico e faz bolotas.

**Fabricantes**
* Colorfabb (XT) — https://colorfabb.com/filaments/materials/co-polyester-filaments/colorfabb-xt
* Taulman (n-Vent) — https://taulman3d.com/petg-filaments.html
* Filamentos 3D Brasil — https://www.filamentos3dbrasil.com.br/filamentos/petg/

---

## Flexível (TPE / TPU)

Material elastomérico — a "borracha" da impressão 3D. Usado para peças que precisam dobrar, absorver impacto ou vedar.

**Vantagens**
* Similar a borracha — extremamente flexível, pode ser esticado e comprimido repetidamente sem quebrar.
* Fácil de imprimir, considerando a natureza do material (exige, no entanto, velocidade baixa — veja abaixo).

**Desvantagens**
* Mais caro que os materiais rígidos.
* Difícil de encontrar no Brasil.
* Extrusoras Bowden (com o motor de extrusão longe do bico) têm dificuldade em empurrar filamento flexível sem que ele se dobre no caminho — extrusoras **direct drive** funcionam muito melhor.

**Características de impressão**
* Temperatura de impressão: 220-235 ºC
* Temperatura da mesa: 55-60 ºC, com spray de cabelo.
* Fan: ligado a 50%.
* **Velocidade de impressão baixa** (10-20 mm/s) é essencial — em alta velocidade o filamento flexível se dobra dentro do extrusor antes de ser empurrado (buckling), causando falha de extrusão.

**Na Ender 3 V2**
* Possível com o Bowden de fábrica, mas lento e difícil: use TPU **95A ou mais duro** (85A e mais macios praticamente exigem direct drive).
* Bico 220-230 ºC, mesa 50-60 ºC; no vidro Carborundum o TPU pode aderir demais — use cola de bastão como isolante.
* Velocidade 15-25 mm/s, retração **desligada ou curta** (0-2 mm a ~25 mm/s), tensão da mola da extrusora mais leve que para PLA.
* Upgrades que destravam: [extrusora de engrenagem dupla](ender3v2/instalacao/hotend-extrusao.md#18-extrusora-de-metal-de-engrenagem-dupla) (ajuda) e [direct drive](ender3v2/instalacao/hotend-extrusao.md#19-direct-drive-guia-detalhado) (resolve).

**Fabricantes**
* Taulman — https://taulman3d.com/pp-filaments.html
* Recreus — http://recreus.com/
* Filamentos 3D Brasil — http://www.filamentos3dbrasil.com.br/flex3dbr-filamento-flexivel/

---

## Nylon (PA — Poliamida)

Material de engenharia de altíssima resistência, usado para peças que exigem durabilidade real (engrenagens, dobradiças, peças que sofrem atrito constante).

**Vantagens**
* Altíssima resistência mecânica — ideal para peças de engenharia funcionais, não apenas decorativas.

**Desvantagens**
* Mais caro.
* Difícil de encontrar no Brasil.
* Dificílimo de imprimir — é considerado um dos materiais mais exigentes do FDM hobby, recomendado só depois de dominar PLA, PETG e ABS.
* Pouquíssima variedade de cores (geralmente natural/branco leitoso).
* Absorve umidade rapidamente — precisa de secagem antes de imprimir (estufa de filamento ou forno em baixa temperatura) e armazenamento hermético.

**Características de impressão**
* Temperatura de impressão: 240-270 ºC para PA6/PA12 e blends comuns (Nylon Bridge: ~240-255 ºC; PA6/PA66 puro: pode passar de 260 ºC). *Correção*: o guia anterior indicava 220-260.
* Temperatura da mesa: **70-90 ºC** (tipicamente 70-80 ºC). *Correção*: o valor anterior de 45-50 ºC é baixo demais para a maioria dos nylons atuais, que empenam e soltam da mesa; nylon Bridge (Taulman) aceita ~65-70 ºC.
* Fan: desligado (ou muito baixo, até ~30% em overhangs) — Nylon precisa resfriar lentamente para não empenar e para manter a resistência entre camadas.
* Fixação na mesa: **cola de bastão** (a base é PVP, e não PVA) sobre vidro/PEI, ou adesivos específicos para nylon (ex.: Magigoo PA); Garolite (G10) e PEI texturizado também funcionam bem. Em ambos os casos o objetivo é uma superfície levemente porosa que o nylon agarra.
* Gabinete fechado é altamente recomendado.
* Recomendação para iniciantes no material: começar com Nylon Bridge (Taulman), formulado para ser mais fácil de imprimir que Nylons puros.

**Na Ender 3 V2**
* **Fora do alcance de fábrica**: pede 240-270 ºC (acima do limite do PTFE do hotend) e gabinete.
* Destrava com [hotend all-metal](ender3v2/instalacao/hotend-extrusao.md#17-hotend-all-metal-micro-swiss-e-kits-creality) + [enclosure](ender3v2/instalacao/extras.md#34-enclosure-gabinete-e-impressão-com-abs) + filamento seco (estufa). A mesa (70-90 ºC) a V2 já atende.
* Nylons de baixa temperatura que imprimem a ~240 ºC existem, mas ficam no limite do PTFE — não vale arriscar no hotend de fábrica.

**Fabricante**
* Taulman — https://taulman3d.com/nylon-filaments.html

---

## Materiais Especiais / Compostos

Filamentos "exóticos" — geralmente uma base de PLA ou PETG misturada com pó de outro material, resultando em peso, textura ou aparência diferenciada. Usados principalmente para fins decorativos, não estruturais.

**Vantagens**
* Geralmente têm base em PLA, herdando sua facilidade de impressão.

**Desvantagens**
* Mais caros que o material puro.
* Difícil de encontrar no Brasil.
* O pó misturado (metal, madeira) é abrasivo e **aumenta o desgaste do bico de impressão** — considere usar um bico endurecido (aço temperado ou com ponta de rubi) para esses materiais.

**Características de impressão**
* Temperatura de impressão: 190-220 ºC (segue a base, geralmente PLA)
* Fixação na mesa: mesa fria (vidro) com fita azul 3M, ou mesa aquecida (55-60 ºC) com spray de cabelo.
* Ao usar com base ABS ou PET, seguir sempre as configurações do material-base correspondente.
* **Dica**: aumentar o Flow (fluxo de extrusão) entre 5 e 10% ajuda a compensar a menor fluidez causada pelas partículas sólidas misturadas.

**Na Ender 3 V2**
* Base PLA: viável de fábrica nas temperaturas do PLA, mas o bico de latão de fábrica desgasta rápido com metal-fill. Troque por **bico de aço endurecido M6/MK8** ([troca de bico](ender3v2/instalacao/hotend-extrusao.md#16-troca-de-bico-e-heatbreak)) e suba 5-10 ºC.
* Madeira/cortiça: mantenha o bico 0,4 mm ou maior e não passe de ~220 ºC; retração moderada (~4-5 mm) para não puxar fibras para dentro do PTFE.

**Tipos disponíveis**
* Madeira
* Cortiça
* Bambu
* Bronze
* Cobre
* Latão
* Aço

**Fabricantes**
* Colorfabb — https://colorfabb.com/filaments/materials/pla-filaments/pla-special-fill
* Protopasta — https://www.proto-pasta.com/

---

## Fibra de Carbono (XT-CF20)

Filamento com base em PETG (Colorfabb XT) reforçado com fibra de carbono picada, para peças que precisam de rigidez extra sem ganho de peso proporcional.

**Vantagens**
* Alta resistência — cerca do dobro do PLA puro.
* Propriedades mecânicas similares às do PETG.
* Fácil de imprimir, considerando o reforço — bem mais tranquilo que Nylon puro, por exemplo.

**Desvantagens**
* Mais caro.
* Difícil de encontrar no Brasil.
* **Altamente abrasivo** — desgasta o bico rapidamente. Use bico de aço temperado, não latão comum.

**Características de impressão**
* Temperatura de impressão: 230-260 ºC (confira a ficha; CF-PETG costuma pedir ~10-20 ºC acima do PETG puro)
* Temperatura da mesa: 70-80 ºC, com spray de cabelo.
* Fan: desligado nos primeiros 10 mm de impressão (para garantir boa adesão inicial na mesa), depois pode ser ligado.

**Na Ender 3 V2**
* Exige **bico de aço endurecido** (o de latão de fábrica não serve). Como o aço conduz menos calor e o material já pede 230-260 ºC, o hotend de fábrica fica no limite: só se a ficha permitir imprimir a ~240 ºC. Na prática, o caminho seguro é [hotend all-metal](ender3v2/instalacao/hotend-extrusao.md#17-hotend-all-metal-micro-swiss-e-kits-creality) + bico de aço. Mesa 70-80 ºC: ok.

**Fabricante**
* Colorfabb (XT) — https://colorfabb.com/filaments/materials/co-polyester-filaments/colorfabb-xt

---

## nGen

Co-poliéster de alta performance, posicionado como alternativa mais fácil de imprimir que PETG e ABS, mantendo boa resistência.

**Vantagens**
* Alta resistência.
* Mais fácil de imprimir que o PETG.

**Desvantagens**
* Mais caro.
* Difícil de encontrar no Brasil.
* Variedade de cores menor.

**Características de impressão**
* Temperatura de impressão: 220-250 ºC
* Temperatura da mesa: 75-85 ºC, com spray de cabelo.
* Fan: ligado a 50%.

**Na Ender 3 V2**: viável de fábrica a 230-240 ºC (não use a parte alta da faixa sem all-metal); demais ajustes como no PETG.

**Fabricante**
* Colorfabb (XT) — http://colorfabb.com/co-polyesters/ngen

---

## PET

O **PET** (Politereftalato de Etileno) é o plástico de garrafas e embalagens. É um poliéster **semicristalino**: resistente, rígido e com boa barreira a umidade e químicos. Em filamento é raro — o PET puro cristaliza ao esfriar, o que gera contração, peças opacas/esbranquiçadas e menor aderência entre camadas. Por isso, o que se vende como "PET" costuma ser PETG (veja a seção acima), PCTG ou filamento reciclado (rPET). **Confira sempre a ficha do fabricante.**

*Correção*: o guia original dizia "fácil de imprimir, comparável ao PLA" — isso é otimista; PET puro exige filamento seco e a cristalização pode dar trabalho.

**Vantagens**
* Alta resistência e rigidez.
* Boa resistência química e baixa absorção de água depois de impresso.
* Opção reciclada (rPET) mais sustentável.

**Desvantagens**
* Mais caro e difícil de encontrar no Brasil.
* Cristaliza e contrai mais que o PETG; resultado menos previsível.
* Filamento precisa estar bem seco.

**Características de impressão**
* Temperatura de impressão: 220-250 ºC
* Temperatura da mesa: 55-60 ºC, com spray de cabelo.
* Fan: desligado.

**Na Ender 3 V2**: rPET/PET que imprima a até 240 ºC é viável de fábrica, com ajustes de PETG; acima disso, só com all-metal.

---

## PC (Policarbonato)

Um dos materiais mais resistentes disponíveis para FDM hobby/prosumer — usado em peças de engenharia que precisam suportar impacto forte e temperatura elevada.

**Vantagens**
* Altíssima resistência a impactos — muito usado em peças de engenharia e proteções.
* Alta resistência térmica — mantém propriedades mecânicas mesmo em ambientes quentes.

**Desvantagens**
* Mais caro.
* Difícil de encontrar no Brasil.
* Poucas cores disponíveis (geralmente preto, branco e transparente).
* Requer hotend de alta temperatura — nem toda impressora consegue atingir as temperaturas necessárias. Material recomendado apenas para usuários experientes.

**Características de impressão**
* Temperatura de impressão: 270-310 ºC
* Temperatura da mesa: 90-110 ºC (80 ºC costuma ser insuficiente — o PC empena e solta da mesa)
* Fan: desligado ou muito baixo (0-30%). *Correção*: o valor anterior (100%) causa delaminação e empenamento; PC pede câmara fechada quente e resfriamento mínimo.
* Gabinete fechado obrigatório; hotend all-metal.

**Na Ender 3 V2**
* **Fora do alcance de fábrica** e difícil mesmo com upgrades: 270-310 ºC pedem hotend all-metal, cartucho e termistor adequados e um limite de temperatura no firmware acima do de fábrica (o Marlin da Creality costuma limitar o bico perto de 260 ºC — confira na sua versão); a mesa de ~100 ºC fica no limite de baixo da faixa; e o PC precisa de câmara quente.
* Se precisar de PC de vez em quando, prefira blends mais fáceis (PC-ABS, "PC fácil" de baixa temperatura — confira a ficha) ou serviço de impressão.

---

## PVA (Álcool Polivinílico)

Não é um material estrutural — é um material de **suporte solúvel**, usado junto com um material principal em impressoras de extrusor duplo.

**Vantagens**
* Solúvel em água — permite remover suportes de geometrias internas complexas (canais, encaixes) sem deixar marcas nem precisar de ferramentas.

**Desvantagens**
* Mais caro.
* Difícil de encontrar no Brasil.
* Só funciona em impressoras com dois extrusores (um para o material principal, outro para o PVA de suporte).

**Características de impressão**
* Temperatura de impressão: 180-210 ºC (acima de ~220 ºC o PVA degrada/carboniza e entope o bico; combina com PLA, e mal com materiais de bico mais quente)
* Temperatura da mesa e fan: seguem o material principal da impressão.

**Na Ender 3 V2**: não se aplica — a V2 tem um único extrusor, então não imprime suporte solúvel junto com a peça.

---

## Tabela-resumo de temperaturas

| Material | Bico (ºC) | Mesa (ºC) | Fan | Gabinete fechado | Ender 3 V2 de fábrica |
| --- | --- | --- | --- | --- | --- |
| PLA | 190-220 | 55-60 | Ligado (80-100%) | Não necessário | Sim (195-210 ºC / 60 ºC) |
| ABS | 220-245 | 100-120 | Desligado | Recomendado/obrigatório | Só com gabinete (230-240 ºC / 100 ºC) |
| PETG | 220-250 | 70-85 | 30-50% (desligado nas 1as camadas) | Opcional | Sim (230-240 ºC / 70-80 ºC) |
| TPU/TPE | 220-235 | 55-60 | 50% | Não necessário | 95A+ devagar; macios pedem direct drive |
| Nylon | 240-270 | 70-90 | Desligado/baixo | Recomendado | Não (all-metal + gabinete) |
| Especiais/Compostos | 190-220 | 55-60 | Ligado (segue base) | Segue base | Base PLA sim; abrasivos pedem bico de aço |
| Fibra de Carbono (XT-CF20) | 230-260 | 70-80 | Desligado nos 1º 10mm | Opcional | Bico de aço; ideal all-metal |
| nGen | 220-250 | 75-85 | 50% | Opcional | Sim, até 240 ºC |
| PET | 220-250 | 55-60 | Desligado | Opcional | Sim, até 240 ºC |
| PC | 260-310 | 90-110 | 0-30% | Obrigatório | Não |
| PVA (suporte) | 180-230 | Segue material principal | Segue material principal | — | Não (extrusor único) |

> Na coluna da V2, o limite de ~240 ºC vem do PTFE do hotend de fábrica e o de ~100 ºC é o máximo da mesa.

---

## Recomendações de conservação

Filamentos plásticos absorvem umidade do ar ao longo do tempo (uns mais, outros menos), e isso é uma das causas mais comuns de defeitos de impressão que parecem "aleatórios" — estalos audíveis durante a extrusão, bolhas na superfície, fios em excesso (stringing), fragilidade da peça.

* **Manter filamentos em saco plástico fechado com saquinhos de sílica gel** — a sílica gel absorve a umidade dentro da embalagem, mantendo o filamento seco entre um uso e outro. Ideal armazenar em recipientes herméticos (baldes com tampa de rosca, sacos com zíper + válvula de vácuo) com um higrômetro para monitorar a umidade interna.
* **Dessecantes**: produtos "anti-mofo" de supermercado (à base de cloreto de cálcio) absorvem muita umidade, mas atenção ao vazamento do líquido — use sempre em compartimento separado do filamento. *Correção*: o texto original recomendava anti-mofo para ABS/Nylon; na prática o **Nylon** (muito higroscópico) é o que mais exige dessecante forte e secagem, e o ABS é só moderadamente sensível. Sílica gel regenerável com indicador de cor é a opção mais prática.
* Se um filamento já absorveu umidade (sintomas: estalos ao imprimir, "fiapos" saindo do bico, superfície com pequenas bolhas), pode-se secá-lo em uma estufa de filamento própria ou em forno doméstico em temperatura baixa (verifique a temperatura de transição vítrea do material para não derreter o rolo).

---

## Lista de fornecedores

### Brasil

| Fornecedor | Link |
| --- | --- |
| 3D Procer | http://www.3dprocer.com.br |
| 3D Fila | http://3dfila.com.br/ |
| 3D e Cia | http://www.3decia.com.br |
| 3D Machine | http://loja3dmachine.com.br/filamentos.html |
| 3D Lab | http://3dlab.ind.br/ |
| 3DX | http://3dxfilamentos.weebly.com/ |
| Movtech | http://movtech.webstorelw.com.br/ |
| Cliever | https://www.cliever.com.br/acessorios |
| Tato | http://www.tato.ind.br/categoria/Impressora-3D/ |
| Sethi 3D | http://www.sethi3d.com.br/filamentos_ |
| Filamentos 3D Br | http://www.filamentos3dbrasil.com.br |

### Exterior

| Fornecedor | Link |
| --- | --- |
| Colorfabb | http://colorfabb.com/ |
| Printed Solid | https://printedsolid.com/ |
| Faberdashery | http://www.faberdashery.co.uk/ |
| Ultimaker | https://ultimaker.com/en/products/materials |
| Makerbot | https://store.makerbot.com/filament/pla-large/ |
| iMakr | https://www.imakr.com/en/ |
| MatterHackers | http://www.matterhackers.com/ |
| 3D Universe | http://shop3duniverse.com/ |
| Rojo 3D (Argentina) | http://www.rojo3d.com/filamentos-3d.html |

> **Nota sobre importação**: comprar filamentos exóticos/especiais de fornecedores fora do Brasil envolve impostos de importação e prazos longos. Para materiais comuns (PLA, PETG, ABS), sempre prefira fornecedores nacionais listados acima ou nas [lojas de impressoras e filamentos](01-lojas-e-mercado.md).


---

# Expansão: mais materiais, comparativos e práticas

> **Aviso**: temperaturas e propriedades abaixo são **faixas típicas** (2025/2026). Cada fabricante formula de um jeito: **a ficha técnica e a etiqueta do rolo mandam**. Preços são aproximados, por rolo de 1 kg, no Brasil, e variam com marca, câmbio e promoção.
>
> **Correções feitas neste guia** (resumo): Nylon — mesa de 45-50 ºC para 70-90 ºC e adesivo é cola de bastão (PVP), não PVA; PETG — fan 30-50% (não "desligado"), mesa 70-85; PC — mesa de 80 para 90-110 ºC e fan baixo/desligado (não 100%); PET x PETG esclarecido; PLA é compostável só em compostagem industrial; ABS é só moderadamente higroscópico; PVA degrada acima de ~220 ºC.

---

## PLA e variantes

### PLA+ (PLA reforçado / "tough")

* Formulações com aditivos (elastômeros) que dão mais **resistência a impacto** e menos fragilidade que o PLA comum; a composição é proprietária e **varia muito por marca**.
* Imprime como PLA: bico ~200-220 ºC, mesa 55-65 ºC, fan 100%.
* Continua amolecendo perto de ~55-60 ºC — o "+" não melhora a temperatura.
* Preço ligeiramente acima do PLA comum. Bom para peças funcionais leves em ambientes internos.

### PLA Silk (seda)

* Aditivos dão brilho metálico/perolado. Visual excelente, mas **peça mais frágil** e com **menos resistência entre camadas**.
* Bico geralmente um pouco mais quente (210-230 ºC), velocidade moderada; empenamento/stringing podem aparecer.
* Use para decoração, vasos, miniaturas; não para peças mecânicas.

### PLA Matte (fosco)

* Acabamento fosco que esconde linhas de camada. Propriedades parecidas com PLA comum, às vezes um pouco mais quebradiço.
* Bico 200-220 ºC; boa opção para protótipos visuais.

### PLA Glow-in-the-dark (fosforescente)

* Contém pigmento fosforescente (aluminato de estrôncio) que é **abrasivo** — use **bico de aço endurecido**; o bico de latão desgasta rápido.
* Bico 200-220 ºC; peça fica mais frágil; carregue com luz antes de ver brilhar.

### PLA Marble / Pedra / Madeira (efeitos)

* **Marble/granito**: PLA com partículas minerais ou pigmentos que imitam pedra; abrasividade **leve a moderada** — prefira bico endurecido em uso frequente.
* **Madeira**: veja a seção de compostos abaixo; pode entupir em bicos de 0,2-0,3 mm.
* Efeitos "galaxy", "sparkle", "rainbow" (mudança de cor) geralmente são PLA com aditivos de mica/glitter — algumas são abrasivas.

### PLA de alta velocidade (HS/HF)

* Formulações de baixa viscosidade para fluxo alto (Klipper/Bambu). Útil para impressão rápida; consulte a ficha para o fluxo máximo suportado.

### PLA de engenharia (PLA-CF, PLA-GF)

* PLA com fibra de carbono/vidro: mais rígido, imprime com pouco empenamento e acabamento fosco. **Abrasivo** — use bico endurecido. Ainda limitado ao teto térmico do PLA (~55-60 ºC).

---

## ASA (Acrilonitrila Estireno Acrilato)

O "irmão" do ABS **resistente a UV** — o material de escolha para peças que ficam ao ar livre.

**Vantagens**
* Excelente resistência a UV e intempéries; não amarela/racha como o ABS no sol.
* Resistência térmica similar ao ABS (~95-100 ºC).
* Boa resistência a impacto, acabamento fosco agradável.
* Pode ser suavizado com acetona, como o ABS.

**Desvantagens**
* Mesmas dificuldades do ABS: empenamento, precisa de gabinete.
* Emite vapores — ventile (estireno).
* Mais caro que ABS.

**Características de impressão**
* Bico: 240-260 ºC
* Mesa: 90-110 ºC
* Fan: desligado (ou até ~20-30% em overhangs, se a câmara estiver quente)
* Gabinete fechado fortemente recomendado; ventilação/filtragem.

**Na Ender 3 V2**: mesmas condições do ABS (gabinete, mesa a ~100 ºC, brim), com um agravante: a faixa do ASA começa em 240 ºC, exatamente o limite do hotend de fábrica. Só imprima se a ficha do seu ASA aceitar ~240 ºC; para uso frequente, instale o [hotend all-metal](ender3v2/instalacao/hotend-extrusao.md#17-hotend-all-metal-micro-swiss-e-kits-creality).

---

## HIPS (Poliestireno de alto impacto)

* Usado principalmente como **suporte solúvel em limoneno** para ABS/ASA em máquinas com dois extrusores (o limoneno é solvente cítrico — manuseie com cuidado, ventilação).
* Bico 230-250 ºC, mesa 90-110 ºC, fan baixo/desligado — compatível com ABS.
* Não se mistura bem com PLA/PETG; se o pedido é suporte solúvel para PLA, use PVA/BVOH.
* Leve e fácil de lixar; também pode ser impresso sozinho para peças leves.
* **Na Ender 3 V2**: como suporte solúvel não se aplica (extrusor único); sozinho, segue as regras do ABS (gabinete, mesa ~100 ºC) e fica na borda do limite de ~240 ºC do hotend de fábrica.

---

## PP (Polipropileno)

* Excelente resistência química e à fadiga (dobradiças "vivas"/living hinges), leve, flexível e resistente à umidade.
* **Muito difícil de aderir**: exige base de PP (fita de PP/embalagem) ou folha adesiva específica; empenamento alto.
* Bico 220-250 ºC, mesa 80-100 ºC, fan baixo; gabinete ajuda.
* Peças de PP são difíceis de colar. Uso típico: tampas, dobradiças, recipientes de laboratório, peças químicas.
* Material de nicho, caro e difícil de achar no Brasil.
* **Na Ender 3 V2**: tecnicamente possível a 220-240 ºC com mesa até 100 ºC, mas a adesão exige trocar a superfície (o vidro não segura PP). Não recomendado sem experiência.

---

## PCTG

* Copoliéster parecido com PETG, mas **mais resistente a impacto e mais claro/transparente**, com melhor resistência química.
* Menos stringing que muitos PETGs; mesa 70-90 ºC; bico 240-270 ºC; fan baixo (20-50%).
* Higroscópico: seque antes.
* Boa opção para peças funcionais no lugar do PETG quando a resistência a impacto é crítica.
* **Na Ender 3 V2**: a faixa de 240-270 ºC passa do limite do hotend de fábrica; com ele, só PCTG cuja ficha aceite ~240 ºC. Com [hotend all-metal](ender3v2/instalacao/hotend-extrusao.md#17-hotend-all-metal-micro-swiss-e-kits-creality) fica tão viável quanto o PETG.

---

## PETG com carga (PETG-CF / PETG-GF) e outros compostos de engenharia

### PETG-CF (fibra de carbono)

* Rigidez bem maior que o PETG, menos empenamento, acabamento fosco, visual de carbono.
* **Altamente abrasivo** — bico de aço endurecido/rubi/cerâmica (veja a seção de bicos).
* Bico 240-270 ºC, mesa 70-85 ºC, fan 0-30%.
* A fibra reduz alongamento: peça mais rígida, mas **menos tenaz** em impacto.
* **Na Ender 3 V2**: precisa de bico de aço endurecido e, pela faixa de 240-270 ºC, de [hotend all-metal](ender3v2/instalacao/hotend-extrusao.md#17-hotend-all-metal-micro-swiss-e-kits-creality). PLA-CF é a alternativa com fibra que roda no hotend de fábrica (com bico de aço).

### PA-CF / PAHT-CF (nylon com fibra de carbono)

* Um dos materiais de engenharia mais usados: rigidez e resistência térmica altas (HDT ~150+ ºC para PAHT-CF), pouca deformação, bom para peças mecânicas e de motorsport.
* **Muito higroscópico**: secagem obrigatória (~80 ºC por 8-12 h) e impressão com filamento saindo da estufa.
* Bico 270-300 ºC (hotend all-metal), mesa 80-100 ºC (PEI com cola/Garolite), câmara fechada recomendada, fan 0-30%.
* Bico endurecido obrigatório.
* Preço alto; usar em peças que realmente exigem.
* **Na Ender 3 V2**: fora do alcance de fábrica; mesmo com all-metal, 270-300 ºC esbarram no limite de temperatura do firmware de fábrica (confira) e pedem gabinete.

### PA-GF (fibra de vidro) e PET-GF/PETG-GF

* Fibra de vidro (GF): **mais barata** que CF, rigidez e resistência térmica melhoradas, **mais abrasiva ainda** que CF para o bico; acabamento mais áspero. Mesmas precauções de secagem que o nylon.

### ASA-CF / ABS-CF

* ASA-CF: externo + rígido (suportes de câmera, peças de drone, automotivo). Mesmas regras do ASA (câmara fechada, ventilação).

---

## PEEK / PEI (ULTEM) / PPSU — resumo

Termoplásticos de **altíssimo desempenho** (aeroespacial, médico, industrial). Imprimíveis só em máquinas industriais:

| Material | Temp. bico | Temp. mesa | Câmara | Obs. |
| --- | --- | --- | --- | --- |
| **PEEK** | 380-450 ºC | 120-160 ºC | 90-150 ºC (aquecida) | Excelente resistência química/térmica e mecânica; peça cristaliza; exige máquina industrial |
| **PEI (ULTEM 1010/9085)** | 340-390 ºC | 140-180 ºC | 120-170 ºC | Retardante de chama, resistente a alta temperatura; usado em aeroespacial |
| **PPSU** | 350-400 ºC | ~150 ºC | aquecida | Esterilizável, usado em médico |

* **Não** são para impressoras comuns de hobby; custam entre centenas e milhares de reais por rolo.
* **Na Ender 3 V2**: impossíveis, mesmo com todos os upgrades do manual (bico acima de 340 ºC e câmara aquecida estão fora do projeto da máquina).
* Se precisa dessas peças, **contrate serviço de impressão industrial** (veja [serviços sob demanda](01-lojas-e-mercado.md#serviços-de-impressão-sob-demanda)).

---

## TPU por dureza Shore

A dureza **Shore** indica a flexibilidade; quanto menor o número, mais macio. O TPU é descrito em **Shore A** (Shore D só para versões duras).

| Dureza | Sensação | Aplicações típicas | Dificuldade |
| --- | --- | --- | --- |
| **Shore 60A-70A** | Muito macio (borracha de apagador/silicone) | Vedações, amortecedores muito macios | **Muito difícil**, direct drive e velocidade baixa |
| **Shore 85A** | Macio (sola de tênis) | Capinhas, protetores, vedações, rodas | Médio-difícil; direct drive recomendado |
| **Shore 90A-95A** | Semirrígido (solado, pneus de RC) | Pneus de RC, buchas, protetores, correias | **Mais fácil**; funciona até em alguns Bowden com velocidade baixa |
| **Shore 98A / 55D** | Duro, quase rígido | Engrenagens flexíveis, buchas | Fácil |

Dicas:
* Comece em 20-30 mm/s (menos em 60-70A), retração mínima (0-1 mm direct drive) ou desabilitada, fan 30-100% conforme o material, filamento **seco**.
* Mesa 40-60 ºC; bico 210-240 ºC. PEI liso/texturizado funciona; cuidado com aderência excessiva.
* **TPE** (elastômero termoplástico) é mais macio e difícil; **TPU** é mais comum e fácil. Em ambos, o caminho do filamento deve ser fechado (sem espaço para dobrar) — extrusoras com guia completa funcionam bem.
* TPU é higroscópico: seque antes (50-55 ºC por 4-6 h).
* **Na Ender 3 V2 (Bowden de fábrica)**: fique no 95A ou mais duro, a 15-25 mm/s, com retração desligada ou de 0-2 mm. Para 85A e abaixo, o [direct drive](ender3v2/instalacao/hotend-extrusao.md#19-direct-drive-guia-detalhado) é praticamente obrigatório.

---

## PVB, BVOH e outros especiais

### PVB (Polivinil butiral)

* Material **suavizável com álcool isopropílico (IPA)**: a peça pode ser alisada com vapor/banho de IPA, ficando translúcida e lisa. Imprime a ~190-210 ºC, mesa 60-75 ºC, fan baixo.
* Usado em peças decorativas ou protótipos com acabamento "polido" sem lixar. Sensível à umidade; peça pouco resistente mecanicamente.

### BVOH

* Suporte **solúvel em água**, mais fácil e rápido de dissolver que PVA, e melhor para impressão em temperaturas mais altas. Muito higroscópico (guarde em caixa seca).
* Bico 190-220 ºC (consulte a ficha); compatível com PLA, PETG e outros (conforme a marca).
* Caro; exige impressora com dois materiais (AMS/multicor ou dual extrusion) — portanto não se aplica à Ender 3 V2 (extrusor único).

### PVA (já descrito acima)

* Mais barato que BVOH, mas **entope** com facilidade e degrada com calor/umidade. Use dessecante sempre.

### Outros

* **Madeira e cortiça**: bico ≥ 0,4 mm; não esquente além de 220 ºC (queima). Veja "Materiais Especiais / Compostos".
* **Metal-fill (bronze, cobre, aço)**: peso e acabamento metálico, **muito abrasivo**, pós-processamento com lixa/polimento.
* **Fibra de vidro (GF)**: veja acima.
* **Flexíveis TPC/"EcoFlex"**: raros no Brasil.
* **Filamentos "mudam de cor" (termocrômicos)**: PLA com pigmento que muda com a temperatura; útil como brinde/decoração.
* **Condutivos (PLA condutivo)**: para sensores simples; resistência elétrica alta e peça frágil.

---

## Tabela comparativa de propriedades

Classificação **relativa** (1 = baixo, 5 = alto), valores típicos. Fabricantes variam; use para comparar, não para dimensionar peças críticas.

| Material | Resistência (tração) | Rigidez | Tenacidade/Impacto | Temp. de deflexão (HDT ~) | UV/ar livre | Resist. química | Dificuldade (1-5) | Preço (R$/kg, aprox.) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **PLA** | 4 | 4 | 1-2 | 50-60 ºC | Ruim | Baixa | 1 | 80-140 |
| **PLA+** | 4 | 3-4 | 2-3 | 55-60 ºC | Ruim | Baixa | 1 | 90-160 |
| **PLA Silk/Matte** | 3 | 3-4 | 1 | 50-60 ºC | Ruim | Baixa | 2 | 100-170 |
| **PETG** | 3 | 3 | 3 | 65-80 ºC | Média | Boa | 2 | 100-170 |
| **PCTG** | 3 | 3 | 4 | 70-80 ºC | Média | Boa | 2-3 | 130-220 |
| **ABS** | 3 | 3 | 3-4 | 90-100 ºC | Ruim | Média | 3-4 | 80-150 |
| **ASA** | 3 | 3 | 3-4 | 90-100 ºC | **Boa** | Média | 3-4 | 120-200 |
| **TPU (95A)** | 2 | 1 | 5 | ~60-80 ºC (amolece/deforma) | Média | Boa | 3-4 | 130-220 |
| **PP** | 2 | 2 | 4 | 90-110 ºC | Média | **Excelente** | 5 | 200-400 |
| **Nylon (PA6/PA12)** | 4 | 2-3 | **5** | 70-100 ºC (sem carga) | Média | Boa | 4-5 | 200-400 |
| **PA-CF / PAHT-CF** | **5** | **5** | 3 | **120-170 ºC** | Boa | Boa | 4-5 | 350-700 |
| **PETG-CF** | 4 | 4-5 | 2 | 75-85 ºC | Média | Boa | 3 | 200-350 |
| **PC** | 4-5 | 3-4 | **5** | 110-130 ºC | Média | Baixa-média | 4-5 | 200-400 |
| **PC-ABS / PC-CF** | 4-5 | 4 | 4 | 110-130 ºC | Média | Média | 4-5 | 250-500 |
| **HIPS** | 2 | 2-3 | 3 | 85-95 ºC | Ruim | Média | 3 | 100-170 |
| **PVA/BVOH** | 1 | 1-2 | 1 | — | — | Solúvel | 4 | 250-500 |
| **PEEK/PEI** | **5** | **5** | 4 | 150-240 ºC | Boa | **Excelente** | 5 (industrial) | milhares |

> **Temperatura de deflexão (HDT)** é a temperatura em que o material deforma sob carga — **não** é o ponto de fusão. Uma peça de PLA sob carga deforma bem abaixo de 60 ºC (um carro fechado ao sol chega a 70 ºC+ no painel).

---

## Higroscopia e secagem

Quase todo filamento absorve água; materiais como **Nylon, PVA/BVOH, TPU, PETG, PC** absorvem **muito mais** que PLA/ABS. Filamento úmido gera **estalos, bolhas, stringing, superfície áspera, peça frágil** e, em nylon/PC, perda forte de resistência.

### Quanto cada material "bebe" (relativo)

| Material | Higroscopia |
| --- | --- |
| PLA | Baixa-média |
| ABS/ASA | Baixa |
| PETG/PCTG | Média |
| TPU/TPE | Média-alta |
| PC | Média-alta |
| Nylon (PA) / PA-CF | **Muito alta** (em horas já altera) |
| PVA/BVOH | **Muito alta** (chega a degradar em poucas horas) |

### Temperatura e tempo de secagem (referência)

> Use **temperatura abaixo do ponto de amolecimento** do material, e tenha cuidado com o carretel (muitos carretéis de plástico deformam acima de ~55-60 ºC; carretéis de papelão/ABS/PETG toleram mais). Valores típicos — siga o fabricante.

| Material | Temperatura de secagem | Tempo |
| --- | --- | --- |
| PLA / PLA+ / Silk | 45-55 ºC | 4-6 h |
| PETG / PCTG | 60-65 ºC | 4-6 h |
| ABS / ASA | 70-80 ºC | 2-4 h |
| TPU / TPE | 45-55 ºC | 4-8 h |
| PA / Nylon | 70-80 ºC | 8-12 h (ou mais) |
| PA-CF / PAHT-CF | 80 ºC | 8-12 h |
| PC | 70-80 ºC (alguns até 100 ºC) | 6-8 h |
| PVA / BVOH | 45-55 ºC | 4-6 h |
| PETG-CF | 60-65 ºC | 4-6 h |
| PP | 50-60 ºC | 4-6 h |

### Estufas e métodos

* **Estufa de filamento dedicada** (tipo SUNLU, Creality Space Pi, Eibos, Polymaker PolyDryer etc.): mais prática e segura; algumas permitem imprimir direto da estufa. Preço: R$ 250-800.
* **Forno elétrico convencional**: pode funcionar, mas temperatura real é imprecisa e varia muito, **há risco de derreter o carretel/filamento** ou superaquecer. Use um termômetro dentro do forno e comece com valores baixos.
* **Desidratador de alimentos** (air fryer/desidratador com controle): alternativa eficaz — muita gente adapta com termostato.
* **Caixa seca com dessecante e higrômetro**: serve para **manter** seco, não para recuperar filamento muito úmido.
* **Secar durante a impressão**: para nylon, PA-CF, PVA, TPU em dias úmidos, imprimir direto da estufa com tubo de PTFE evita reabsorção.
* **Como saber se secou**: o estalo some, o filamento sai liso e brilhante, stringing diminui; em sistemas profissionais, há medição de umidade por sensor.
* **Nunca** use micro-ondas ou deixe carretel por horas em fonte de calor sem controle.

---

## Guia de escolha por aplicação

| Aplicação | Materiais indicados | Observações |
| --- | --- | --- |
| **Decorativo/protótipo visual** | PLA, PLA Silk/Matte, PETG | PLA é o mais fácil |
| **Uso interno geral (organizadores, suportes leves)** | PLA, PLA+ | Evite carro, janela, sol direto |
| **Externo (sol, chuva)** | **ASA**, PETG, ASA-CF | ASA é o melhor custo-benefício; PLA deforma e degrada |
| **Automotivo (interior, painel, perto de motor)** | **ASA, ABS, PA-CF/PAHT-CF, PC** | Painel de carro passa de 70-80 ºC ao sol — PLA e PETG deformam; cofre do motor exige PA-CF/PC |
| **Mecânico (engrenagens, buchas, suportes)** | Nylon, PA-CF, PETG-CF, PC, PETG | Nylon para atrito/impacto; PA-CF para rigidez; PETG para baixo custo |
| **Peças flexíveis (capas, vedações, amortecedores)** | TPU 85A-95A, TPE | Direct drive; filamento seco |
| **Contato com água/chuveiro, jardim** | PETG, ASA | PETG absorve pouco depois de impresso, mas junta de camada pode deixar passar água |
| **Peças estruturais leves (drones, suportes)** | PETG-CF, PA-CF, PLA-CF | CF é rígido, mas quebradiço sob impacto |
| **Resistência química (laboratório)** | PP, PETG, PA | Confirme compatibilidade com o químico |
| **Suportes solúveis** | PVA, BVOH, HIPS (para ABS) | Exige duas extrusões |
| **Alimentos** | Ver ressalvas abaixo | **Não recomendado** |

### Alimentos — ressalvas de segurança

* **Impressão FDM não é segura para contato com alimentos de forma garantida**, mesmo com filamento "food safe":
  * As camadas formam **frestas e microporos** que acumulam bactérias e resíduos e são difíceis de higienizar.
  * Filamentos "food safe" referem-se à **resina/pelota** do material, não à peça impressa; corantes, aditivos e o bico (pode conter chumbo em bicos de latão de baixa qualidade) contaminam.
  * PLA e PETG virgens são os menos problemáticos, mas **PLA amolece** em lavagem quente e os pores acumulam sujeira.
  * **Nunca** use peças em contato com alimentos quentes, ácidos ou lavagem em máquina.
* **Uso aceitável (com cautela)**: cortadores de biscoito/massa de **uso único e breve** (de preferência com selagem ou forrados), moldes para chocolate com selo, desde que o material seja declarado "food contact" pelo fabricante, o bico seja de aço inoxidável e a peça seja de uso curto.
* **Alternativa mais segura**: imprimir **moldes/matrizes** e fazer a peça final em silicone alimentício, ou revestir com **resina epóxi food-safe** (verifique a certificação).
* Em dúvida, **não use**.

---

## Bicos: tipos, materiais e diâmetros

### Material do bico

| Material | Condutividade térmica | Resistência ao desgaste | Uso |
| --- | --- | --- | --- |
| **Latão** | Alta | Baixa (desgasta com abrasivos) | PLA, PETG, ABS, ASA, TPU — uso geral, barato |
| **Latão cromado/niquelado** | Alta | Média | Melhor para multi-material |
| **Cobre revestido / alto fluxo** | Muito alta | Média | Bicos de alto fluxo; verifique o revestimento antes de usar com abrasivos |
| **Aço inoxidável** | Baixa | Média | Evita chumbo/contaminação de latão de baixa qualidade; precisa de temperatura ~10-15 ºC maior |
| **Aço endurecido (aço ferramenta/hardened steel)** | Média-baixa | **Alta** | Fibra de carbono/vidro, glow, metal-fill, madeira; precisa +5-15 ºC |
| **Aço revestido de tungstênio/carbeto (Tungsten Carbide)** | Boa | **Muito alta** | Uso intensivo com abrasivos |
| **Rubi (ponta de rubi, tipo Olsson Ruby)** | Boa | **Excelente** | Abrasivos intensivos; caro; cuidado com impacto |
| **Cerâmico / óxido de alumínio** | Baixa | Alta | Menos comum; quebradiço |

* **Regra prática**: use **latão** para PLA/PETG/ABS/ASA/TPU comuns e **aço endurecido** (ou rubi) para qualquer material com fibra, glow, metal ou mármore.
* **Na Ender 3 V2**: o bico de fábrica é de latão, 0,4 mm, rosca **M6 (padrão MK8)**. Tenha um de aço endurecido M6 de reserva para abrasivos; a troca está em [Troca de bico e heatbreak](ender3v2/instalacao/hotend-extrusao.md#16-troca-de-bico-e-heatbreak). Lembre que o aço pede +5-15 ºC, o que aproxima o limite de ~240 ºC do hotend de fábrica.
* Bicos de aço endurecido têm menor condutividade térmica: **aumente a temperatura em 5-15 ºC** e talvez reduza o fluxo máximo.

### Diâmetro do bico

| Diâmetro | Uso | Observação |
| --- | --- | --- |
| **0,2 mm** | Detalhe fino, miniaturas | Entope fácil; camadas 0,05-0,12 mm; muito lento; evite fibras |
| **0,4 mm** | **Padrão** | Melhor equilíbrio qualidade/velocidade |
| **0,6 mm** | Peças funcionais, mais rápido | Perde detalhe fino; bom para CF e peças grandes |
| **0,8 mm** | Impressões muito rápidas/grandes, flexível | Camadas 0,3-0,5 mm; sem detalhe |
| **1,0 mm+** | Vasos, cosplay, peças gigantes | Velocidade alta |

* Como regra, a altura de camada fica entre **25% e 75% do diâmetro** do bico.
* Para filamentos com fibra, **0,6 mm** entope menos que 0,4 mm.

---

## Diâmetro e tolerância do filamento

* **1,75 mm** (padrão) e **2,85 mm** (chamado "3 mm", em máquinas como Ultimaker e Lulzbot) — **não são intercambiáveis**. A Ender 3 V2 usa **1,75 mm**.
* **Tolerância típica**: ±0,02 a ±0,05 mm. Filamentos baratos podem variar até ±0,1 mm, causando sub/sobre-extrusão ao longo da peça.
* **Ovalização**: além da variação de diâmetro, filamento oval prejudica o fluxo.
* **Peso do rolo**: confira se é realmente 1 kg (alguns vendem 800 g ou 750 g).
* **Carretel**: diâmetro e furo variam; verifique compatibilidade com o suporte da impressora/estufa.

---

## Calibração de filamento

Cada marca/cor/lote tem pequenas diferenças. Calibre **antes** de produzir peças funcionais ou lotes grandes.

### 1) Meça o diâmetro real

* Com **paquímetro digital**, meça o filamento em **5-10 pontos** ao longo de ~1 metro, em dois sentidos (perpendiculares, para detectar ovalização).
* Use a **média** como diâmetro no slicer (campo "Diâmetro do material"); se for 1,72 mm, ponha 1,72 em vez de 1,75.
* Anote o desvio: se variar mais que ±0,05 mm, o filamento é de qualidade baixa.

### 2) Ajuste de fluxo (Flow / Extrusion Multiplier)

* Imprima um **cubo de calibração de parede simples** (1 perímetro, sem infill, sem topo), ex.: 20×20×20 mm com largura de linha 0,4 mm.
* Meça a espessura da parede com paquímetro em 4 pontos e tire a média.
* **Fluxo novo (%) = Fluxo atual × (espessura desejada ÷ espessura medida)**.
  * Exemplo: desejada 0,40 mm, medida 0,44 mm, fluxo atual 100% → 100 × (0,40 ÷ 0,44) = **90,9%**.
* Alternativas: **testes de fluxo** do OrcaSlicer (Calibration > Flow Rate) ou Klipper.
* Valores típicos: 92-100% para PLA/PETG; TPU às vezes menor; composto com fibra pode pedir mais (conforme o guia acima, +5-10%).

### 3) Temperatura

* **Torre de temperatura** para achar o melhor equilíbrio entre aderência de camada, stringing e pontes.

### 4) Retração e pressure advance

* **Teste de retração** (torre de stringing) e **pressure advance** (Klipper) / **linear advance** (Marlin/Bambu).
* Na Ender 3 V2 (Bowden), varra a distância de 3 a 7 mm a ~45 mm/s; o ponto ideal costuma ficar entre 4 e 6 mm. O Marlin de fábrica da V2 não vem com Linear Advance ativo (confira na sua versão de firmware).

### 5) Fluxo volumétrico máximo

* **Teste de fluxo volumétrico máximo** (mm³/s) para ajustar a velocidade máxima por material — veja [Fatiamento — Conceitos](05-fatiamento.md).

> Anote os valores em uma tabela por marca/cor. O ajuste que serviu para PLA branco pode não servir para PLA preto da mesma marca.

---

## Problemas de filamento (diagnóstico rápido)

| Sintoma | Causa provável | Solução |
| --- | --- | --- |
| **Estalos, bolhas, fumaça fina (vapor)** | Filamento úmido | Secar; armazenar com dessecante |
| **Stringing (fiapos)** | Umidade, temperatura alta, retração baixa | Secar; reduzir temp 5-10 ºC; ajustar retração |
| **Superfície áspera/opaca** | Umidade, temp. baixa, mistura de cor | Secar; testar temp |
| **Peça frágil/quebradiça** | Umidade (nylon/PETG/PLA), filamento velho, temperatura baixa | Secar; aumentar temp; trocar de rolo |
| **Sub-extrusão** | Bico entupido, tensão do extrusor, fluxo | Limpar; aumentar fluxo/temperatura |
| **Entupimento** | Resíduo de outro material, calor demais em PLA, fibra abrasiva | Cold pull; trocar bico; reduzir temp; limpar com filamento de limpeza |
| **Filamento quebra no tubo** | PLA velho/ressecado/quebradiço, curvas apertadas | Substituir; secar; reduzir curvas |
| **Emaranhado no carretel** | Enrolamento ruim, soltura | Rebobinar; usar porta-carretel livre |
| **Diâmetro irregular** | Fabricação | Medir; trocar fornecedor |
| **Cor diferente entre lotes** | Pigmento/lote | Comprar de um mesmo lote para peças que devem combinar |
| **Peça com cheiro forte** | Material (ABS/ASA/PA), aditivos | Ventilar; filtrar; trocar material |
| **Falha de adesão/empenamento** | Temperatura, mesa suja, falta de enclosure | Limpar com álcool isopropílico; ajustar mesa; usar cola/brim/enclosure |

---

## Segurança: fumaça, VOC e ventilação

> **Resumo**: a impressão FDM libera **partículas ultrafinas (UFP)** e **compostos orgânicos voláteis (VOC)**, com intensidade variando por material e temperatura. Os efeitos de longo prazo ainda estão sendo estudados — **a precaução é razoável**.

| Material | Emissão | Observações |
| --- | --- | --- |
| **PLA** | Baixa (lactídeo, cheiro leve) | Ainda emite partículas; ventile |
| **PETG** | Baixa-média | Pouco odor |
| **ABS / ASA** | **Alta** (estireno, acrilonitrila) | Odor forte; estireno é irritante e suspeito de carcinogênico; use em local ventilado, preferencialmente com enclosure + filtro |
| **Nylon / PA** | Média (caprolactama, odor adocicado) | Ventile |
| **PC** | Média-alta (bisfenol A em temperaturas altas) | Ventile |
| **TPU** | Média | Odor característico |
| **PVA / BVOH** | Baixa-média | — |
| **PA-CF/Fibra** | Média + poeira de fibra no pós-processamento | **Use máscara** ao lixar |

### Boas práticas

* **Ventilação**: imprima em local arejado (janela aberta, exaustor, porta aberta); **não imprima no quarto onde dorme**, nem em local sem circulação.
* **Enclosure com filtro** (a Ender 3 V2 é aberta; veja [Enclosure e impressão com ABS](ender3v2/instalacao/extras.md#34-enclosure-gabinete-e-impressão-com-abs)): filtro de **carvão ativado** (VOC) + **HEPA** (partículas). Há kits comerciais; filtros de ar internos de impressoras fechadas (ex.: Bambu P1S/X1C têm filtro de carvão) são limitados — troque conforme o fabricante.
* **Exaustão para fora**: mais eficaz que filtragem para ABS/ASA/PC.
* **Temperatura**: não exagere — acima da necessária, a emissão aumenta (especialmente PTFE do hotend acima de ~260 ºC; veja abaixo).
* **PTFE (tubo de teflon) no hotend**: acima de ~260 ºC pode liberar fumos tóxicos (**perigosos para aves/pets**). Use **hotend all-metal** para PC, PA, PEEK, etc.
  * **Na Ender 3 V2 de fábrica** o PTFE vai até o bico: trate **~240 ºC como teto** (com margem, já que o PTFE começa a degradar antes de soltar fumos em quantidade). Acima disso, só com [hotend all-metal](ender3v2/instalacao/hotend-extrusao.md#17-hotend-all-metal-micro-swiss-e-kits-creality).
* **Pós-processamento**: ao lixar peças de PLA/PA-CF/PETG-CF, use **máscara PFF2/N95** e lixe úmido; vapor de acetona (ABS) é inflamável e irritante.
* **Pets e crianças**: mantenha aves e animais pequenos longe (**pássaros são muito sensíveis a fumos de PTFE**).
* **Segurança contra incêndio**: nunca deixe a impressora funcionando sem supervisão se não tiver proteção contra *thermal runaway* (verifique no firmware); coloque **detector de fumaça** e extintor na sala, não deixe sobre superfície inflamável, evite tomada compartilhada.
* **Resinas** (se usar): luvas de nitrilo, ventilação, nunca descartar líquido no ralo; veja [Escolhendo impressora — resina](02-escolhendo-impressora.md#resina-slamsla-como-alternativa).

---

## Troca de filamento e armazenamento

### Troca de filamento (passo a passo)

1. **Aqueça** o bico à temperatura do **material mais quente** (ex.: de PLA para PETG, aqueça a ~230 ºC).
2. **Retire** o filamento atual (primeiro empurre um pouco para amolecer, depois puxe com firmeza).
3. **Carregue** o novo e extrude 50-100 mm até a cor/material estar puro e limpo.
4. **Mudança de PLA para ABS/PETG/PA**: faça sempre a limpeza a quente com o material de **mais alta temperatura** para evitar entupimento; use filamento de limpeza (cleaning filament) se necessário.
5. **Mudança de ABS/PETG para PLA**: reduza a temperatura **depois** da extrusão da purga; o PLA pode carbonizar se o bico estiver muito quente.
6. **Cold pull (puxada a frio)**: limpa resíduos: aqueça, extrude, resfrie o bico até ~90 ºC (PLA/nylon) e puxe o filamento com força — traz resíduos junto.
7. **Troca de bico** após abrasivos ou muito uso — veja [Manutenção e Setup](04-manutencao-e-setup.md).

### Armazenamento

* **Rolos em uso**: guarde em caixa hermética com sílica gel (higrômetro < 20-30% UR para PLA/PETG; < 10-15% para nylon/PVA).
* **Rolos lacrados**: mantenha na embalagem original, longe de sol, calor e umidade.
* **Sacos a vácuo** com sílica funcionam bem para estoque de longa duração.
* **Dry boxes** (caixas com estufa embutida) permitem imprimir direto do ambiente seco.
* **Evite sol**: UV degrada pigmentos e o PLA; temperaturas altas (porta-malas, carro fechado) podem **deformar o carretel**.
* **Etiquete** cada rolo com material, cor, data de abertura e temperatura que funcionou.

---

## Reciclagem e sustentabilidade

* **Reciclagem doméstica**: PLA e PETG podem ir à coleta seletiva de plástico em alguns locais, mas **filamento/pó impresso muitas vezes não é aceito** por contaminação de cor e mistura. Verifique com a cooperativa local.
* **Código de identificação**: PLA é "7 – Outros"; PETG é "1 – PET" ou "7"; ABS é "7"; muitos recicladores **não aceitam** esses plásticos de impressão.
* **Reuso**: falhas, suportes e purga podem ser **triturados e extrudados** de novo com **recicladora de filamento** (ex.: Filabot, 3devo, Felfil) — projeto comunitário/maker; exige tempo e equipamento.
* **Reduza o desperdício**: use suportes otimizados, **infill gyroid de baixa densidade**, imprima peças corretas na primeira (calibrar!), pequenas peças de teste.
* **Reaproveite** carretéis vazios (muitas lojas/fabricantes trocam ou recarregam rolos; há carretéis reutilizáveis).
* **Compostagem**: PLA só se decompõe em **compostagem industrial**; não conte com degradação em lixo comum ou compostagem doméstica.
* **Fabricantes sustentáveis**: filamentos reciclados (rPLA/rPETG) e rolos de papelão existem; teste a consistência antes de usar em peças críticas.
