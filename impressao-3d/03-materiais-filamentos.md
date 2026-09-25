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

---

## PLA (Ácido Polilático)

O material mais recomendado para começar. É a base de qualquer curva de aprendizado em impressão 3D.

**Vantagens**
* Material mais comum do mercado — grande oferta, preços competitivos, muitas cores.
* Fácil de imprimir — tolera pequenas variações de temperatura e velocidade sem estragar a peça.
* Biodegradável (feito a partir de amido de milho ou cana-de-açúcar), diferente da maioria dos plásticos de engenharia.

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

---

## ABS (Acrilonitrila Butadieno Estireno)

O plástico de engenharia "clássico" — o mesmo usado em peças automotivas e brinquedos tipo Lego. Mais difícil de imprimir bem, recomendado depois que você já domina o básico com PLA.

**Vantagens**
* Mais barato que o PLA (cerca de 25% mais barato).
* Resistente a impacto — boa escolha para peças que vão sofrer choques mecânicos.
* Mais resistente a temperatura (90-100 ºC) — não amolece em ambientes quentes como o PLA.

**Desvantagens**
* Difícil de imprimir — recomendado para usuários mais avançados, pois empena (warp) facilmente se a temperatura e o ambiente não forem controlados.
* Retém muita umidade do ar, o que degrada a qualidade de impressão (gera bolhas, estalos, superfície porosa) se não for armazenado corretamente.
* Odor desagradável e tóxico ao derreter — **imprima sempre em ambiente ventilado**, nunca em quarto fechado sem circulação de ar.

**Características de impressão**
* Temperatura de impressão: 220-245 ºC
* Temperatura da mesa: 100-120 ºC (necessária para evitar warping — as bordas da peça descolam da mesa conforme esfriam de forma desigual)
* Fan: desligado — o resfriamento rápido no ABS causa rachaduras e delaminação entre camadas.
* Fixação na mesa: mesa aquecida (100-120 ºC) com spray de cabelo ou Kapton tape.
* Impressora fechada (gabinete) é praticamente obrigatória — sem controle da corrente de ar ao redor da peça, o warping é quase garantido em peças médias/grandes.

---

## PETG (Politereftalato de Etileno Glicol)

Um meio-termo popular entre a facilidade do PLA e a resistência do ABS — hoje é a escolha de muita gente para peças funcionais do dia a dia.

**Vantagens**
* Alta resistência mecânica, próxima à do ABS.
* Mais fácil de imprimir que o ABS — não precisa necessariamente de gabinete fechado.

**Desvantagens**
* Mais caro que PLA/ABS.
* Mais difícil de encontrar no Brasil (embora isso venha melhorando com o tempo).
* Variedade de cores menor que PLA.
* **Cuidado com umidade** — o PETG é higroscópico (absorve água do ar), e isso causa bolhas e fios (stringing) na impressão.

**Características de impressão**
* Temperatura de impressão: 220-240 ºC
* Temperatura da mesa: 70-90 ºC, com spray de cabelo para fixação.
* Resistência térmica da peça pronta: ~75 ºC.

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
* Temperatura de impressão: 220-260 ºC
* Temperatura da mesa: 45-50 ºC
* Fan: **sempre desligado** — Nylon precisa resfriar lentamente para não empenar e para manter a resistência entre camadas.
* Fixação na mesa: camada de PVA (cola de bastão escolar) sobre vidro — o PVA cria uma superfície levemente porosa que o Nylon (também um pouco higroscópico) agarra bem.
* Recomendação para iniciantes no material: começar com Nylon Bridge (Taulman), formulado para ser mais fácil de imprimir que Nylons puros.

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
* Temperatura de impressão: 220-240 ºC
* Temperatura da mesa: 70-80 ºC, com spray de cabelo.
* Fan: desligado nos primeiros 10 mm de impressão (para garantir boa adesão inicial na mesa), depois pode ser ligado.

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

**Fabricante**
* Colorfabb (XT) — http://colorfabb.com/co-polyesters/ngen

---

## PET

Diferente do PETG (que tem glicol adicionado para facilitar a impressão), o PET puro é mais raro em impressão 3D hobby, mas ainda aparece em algumas linhas de filamento.

**Vantagens**
* Alta resistência.
* Fácil de imprimir, comparável ao PLA.

**Desvantagens**
* Mais caro.
* Difícil de encontrar no Brasil.

**Características de impressão**
* Temperatura de impressão: 220-250 ºC
* Temperatura da mesa: 55-60 ºC, com spray de cabelo.
* Fan: desligado.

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
* Temperatura da mesa: 80 ºC
* Fan: ligado a 100%.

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
* Temperatura de impressão: 180-230 ºC (ajustada conforme o material principal usado junto)
* Temperatura da mesa e fan: seguem o material principal da impressão.

---

## Tabela-resumo de temperaturas

| Material | Bico (ºC) | Mesa (ºC) | Fan | Gabinete fechado |
| --- | --- | --- | --- | --- |
| PLA | 190-220 | 55-60 | Ligado (80-100%) | Não necessário |
| ABS | 220-245 | 100-120 | Desligado | Recomendado/obrigatório |
| PETG | 220-240 | 70-90 | Desligado nos 1º 10mm | Opcional |
| TPU/TPE | 220-235 | 55-60 | 50% | Não necessário |
| Nylon | 220-260 | 45-50 | Sempre desligado | Recomendado |
| Especiais/Compostos | 190-220 | 55-60 | Ligado (segue base) | Segue base |
| Fibra de Carbono (XT-CF20) | 220-240 | 70-80 | Desligado nos 1º 10mm | Opcional |
| nGen | 220-250 | 75-85 | 50% | Opcional |
| PET | 220-250 | 55-60 | Desligado | Opcional |
| PC | 270-310 | 80 | 100% | Obrigatório |
| PVA (suporte) | 180-230 | Segue material principal | Segue material principal | — |

---

## Recomendações de conservação

Filamentos plásticos absorvem umidade do ar ao longo do tempo (uns mais, outros menos), e isso é uma das causas mais comuns de defeitos de impressão que parecem "aleatórios" — estalos audíveis durante a extrusão, bolhas na superfície, fios em excesso (stringing), fragilidade da peça.

* **Manter filamentos em saco plástico fechado com saquinhos de sílica gel** — a sílica gel absorve a umidade dentro da embalagem, mantendo o filamento seco entre um uso e outro. Ideal armazenar em recipientes herméticos (baldes com tampa de rosca, sacos com zíper + válvula de vácuo) com um higrômetro para monitorar a umidade interna.
* **ABS e Nylon: substituir o sílica gel por anti-mofo** — esses dois materiais são mais suscetíveis à degradação por umidade e mofo (principalmente em climas úmidos), então produtos anti-mofo (como os vendidos em supermercados para armários) são mais eficazes que sílica gel pura.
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
