# Instalação — Mecânica e Mesa (Ender 3 V2)

*Arquivo auxiliar do [Manual de Upgrade da Ender 3 V2](../manual-upgrade.md). Contém as seções 12 a 15: mola amarela e tensionadores (detalhado), rodas V e excêntricos, barra Z dupla e travessa, superfícies de mesa e adesivos.*

> Preços são **aproximados** (BR, faixa típica, variam bastante com loja, frete, câmbio e promoções). Tempos assumem quem está fazendo o upgrade pela primeira vez.

> ⚠️ **Segurança:** em qualquer guia deste arquivo, desligue a impressora no interruptor **e retire o plugue da tomada** antes de mexer em mesa, fios ou motores. A fonte tem chave 110V/220V (confira que está na posição certa da sua rede) e **nunca deve ser aberta** — mesmo desligada, os capacitores internos podem reter carga.

Navegação: [Voltar ao manual](../manual-upgrade.md) · [Hotend e extrusão](hotend-extrusao.md) · [Eletrônica](eletronica.md) · [Firmware e software](firmware-software.md) · [Extras](extras.md)

## Sumário deste arquivo

12. [Guia detalhado de mola amarela e tensionadores de correia](#12-guia-detalhado-de-mola-amarela-e-tensionadores-de-correia)
13. [Rodas V POM, excêntricos e folgas do eixo Z](#13-rodas-v-pom-excêntricos-e-folgas-do-eixo-z)
14. [Barra Z dupla (dual Z) e travessa de rigidez](#14-barra-z-dupla-dual-z-e-travessa-de-rigidez)
15. [Superfícies de mesa e adesivos](#15-superfícies-de-mesa-e-adesivos)

---

## 12. Guia detalhado de mola amarela e tensionadores de correia

**Objetivo:** mesa que mantém o nivelamento por muito mais tempo e correias com tensão correta e repetível.
**Custo:** R$ 45–90 | **Tempo:** 30–60 min | **Dificuldade:** Baixa

> Aprofunda a [seção 2](../manual-upgrade.md#2-prioridade-1--mola-amarela--tensionadores-de-correia). Nota importante: a **Ender 3 V2 de fábrica já vem com tensionadores integrados** (um knob/roda plástica na ponta esquerda do eixo X e um conjunto de parafusos na frente da base do eixo Y). O "upgrade" de tensionador substitui essas peças plásticas por versões de metal ou melhor acabamento, que sofrem menos com folga e quebra. Se o seu tensionador de fábrica funciona e a correia está firme, ele pode esperar.

### Peças
- 4 molas amarelas de nivelamento (carga média/alta, ~20 mm de comprimento; medida de diâmetro compatível com parafuso M4 — confirme no anúncio).
- Opcional: porcas/knobs de nivelamento com rosca de passo fino ou **colunas de silicone** (alternativa às molas, mais macias; a escolha é questão de preferência — molas amarelas são o padrão da comunidade).
- Tensionador de correia X e Y (kit metálico ou impresso em 3D).
- Opcional: 1 par de correias GT2 de 6 mm novas, se as atuais estiverem desgastadas.

### Ferramentas
Chaves Allen (2 / 2,5 / 3 mm), chave de boca 7 mm e 8 mm (varia pelo kit), alicate, abraçadeiras plásticas.

### Parte A — Molas amarelas

1. Desligue e retire da tomada.
2. Mova a mesa (eixo Y) manualmente para o meio e, se puder, retire a superfície de vidro/PEI para ter acesso.
3. Segure a mesa por baixo com uma mão e **gire o knob de nivelamento no sentido anti-horário** até soltá-lo da rosca do parafuso. Faça um canto por vez (a mesa só é segurada pelos 4 pontos; não deixe-a pender pelo cabo do aquecedor).
4. Retire a mola original (preta, mais fina) e instale a mola amarela no mesmo lugar, entre a parte de baixo da mesa de alumínio e o knob.
5. Recoloque o knob e rosqueie até comprimir a mola cerca de **metade do curso**. Repita nos outros 3 cantos, com compressão parecida.
6. Refaça o nivelamento manual (seção [24](firmware-software.md#24-nivelamento-tramming-mesh-bed-leveling-g29-e-ubl)).

**Verificação:** empurrando levemente um canto da mesa para baixo e soltando, ela volta sem balançar; após uma semana de uso o papel continua passando com a mesma resistência nos 4 cantos.

**Problemas comuns**
- Mola apertada demais, sem margem para ajuste: afrouxe todos os knobs de forma igual e recomece.
- Mesa com "balanço" após a troca: alguma mola ficou fora do assento na placa.
- Mesa continua desnivelando: verifique folga nas rodas V do eixo Y (seção 13).

**Reverter:** reinstale as molas pretas originais (guarde-as).

### Parte B — Tensionador do eixo X

1. Desligue e retire da tomada.
2. Na ponta esquerda do perfil X, localize o tensionador (knob ou roda com rosca) que puxa a correia.
3. **Afrouxe totalmente** o tensionador de fábrica e solte a correia de uma das pontas (a outra extremidade fica presa no carro do hotend).
4. Instale o tensionador novo conforme a montagem do kit. O princípio é sempre o mesmo: a correia passa pela polia/roldana "louca" na ponta e a rosca do tensionador a puxa para fora.
5. Passe a correia com os **dentes voltados para dentro** (contra a polia do motor e a roldana), sem torcer.
6. Aperte o tensionador até a correia ficar firme: ao tocá-la com o dedo deve soar um tom grave e definido; ao pressioná-la com o dedo, ela cede só poucos milímetros.
7. Mova o carro X de ponta a ponta com a mão: não deve haver trecho com tensão diferente.

### Parte C — Tensionador do eixo Y

1. Localize o conjunto na frente da base (onde a correia do Y volta ao redor da roldana). Na V2, são parafusos que prendem a polia louca em um suporte móvel.
2. Afrouxe os parafusos de trava, puxe a polia/suporte para fora até obter a tensão desejada e **aperte os parafusos de trava**.
3. Se estiver instalando tensionador de kit, siga a mesma lógica da parte B.
4. Confirme que a correia do Y **não encosta** nas laterais do perfil nem na base metálica do carro ao longo do percurso.

### Como saber se a tensão está certa (sem aparelho)
- Teste do dedo: som grave e curto, sem "vibrar" de forma solta.
- Teste do papel: imprima um quadrado de calibração; cantos com **ringing** suave e dimensões iguais em X e Y indicam boa tensão.
- Sinais de tensão excessiva: motor esquentando, barulho agudo, desgaste visível nas bordas da correia, eixo "áspero" ao mover à mão.
- Sinais de tensão fraca: camadas deslocadas, linhas fantasma e "folga" ao inverter direção.
- Com Klipper, é possível medir com o ADXL345 (seção [30](firmware-software.md#30-adxl345-input-shaping-pressure-advance-e-macros)): se as frequências de X e Y forem muito diferentes, as tensões provavelmente não são iguais.

**Problemas comuns**
- Correia salta dentes: tensão fraca ou polia do motor solta no eixo (aperte o parafuso de trava da polia, que tem uma parte plana no eixo do motor).
- Correia desfia nas laterais: desalinhamento da polia ou do tensionador (a correia deve correr reta).

**Reverter:** reinstale o tensionador de fábrica no mesmo ponto (o encaixe é padrão).

---

## 13. Rodas V POM, excêntricos e folgas do eixo Z

**Objetivo:** eliminar folga nos carros X, Y e Z, que causa ondulação, ringing, e primeira camada irregular.
**Custo:** R$ 25–60 (rodas) | **Tempo:** 30–90 min | **Dificuldade:** Baixa-Média

> A Ender 3 V2 **não usa rolamentos lineares (LM8UU) nos carros** — os eixos X, Y e Z deslizam em perfis de alumínio (V-slot) sobre **rodas V de POM** (cada uma com rolamento 625 dentro). O eixo Z se movimenta por **fuso T8** acionado por motor e acoplador. "Trocar rolamentos lineares" aplica-se a máquinas que usam hastes lisas; aqui o equivalente é trocar rodas V e, opcionalmente, o conjunto da porca do fuso. Trilhos lineares (MGN) para a V2 existem, mas exigem kits específicos e estão fora do escopo deste guia.

### Peças
Jogo de rodas V POM (confira o diâmetro/rolamento do seu jogo; a mesma roda serve para vários pontos), excêntricos/espaçadores (alguns vêm no kit), parafusos M5 de reposição (se o rosqueamento estiver espanado).

### Ferramentas
Chave de boca 10 mm (excêntrico), chaves Allen, paquímetro (opcional), marcador.

### Passo a passo

1. **Diagnóstico antes de comprar:** com a máquina desligada, balance cada carro com a mão.
   - Carro X (hotend): empurre/puxe verticalmente; deve ser firme.
   - Mesa (eixo Y): empurre para cima/baixo e para os lados.
   - Carro Z (que sustenta o perfil X): empurre o lado direito do perfil X.
2. **Identifique os pontos de ajuste:** rodas fixas (parafuso passa direto pelo espaçador redondo) e rodas **excêntricas** (espaçador em formato de "meia-lua" ou hexagonal). Só as excêntricas ajustam a folga.
3. **Ajuste do excêntrico:**
   - Afrouxe um pouco o parafuso da roda (sem soltar).
   - Gire o espaçador excêntrico com a chave de boca 10 mm: o sentido que aproxima a roda do perfil **aumenta a pressão**.
   - Regule até que a roda **gire quando você tenta parar o carro com um dedo na roda**, mas sem permitir folga lateral. O critério clássico: a roda deve rolar ao mover o carro, e ser possível pará-la com os dedos fazendo um pouco de força.
   - Aperte o parafuso mantendo o excêntrico na posição.
4. **Troca de rodas gastas:**
   - Rodas com marcas, achatamentos ou que "travam" no giro devem ser substituídas.
   - Para trocar, desmonte uma roda por vez (parafuso, espaçador, roda, arruela), instale a nova na mesma posição e repita o ajuste do excêntrico.
   - Não troque todas ao mesmo tempo sem marcar a posição do excêntrico (arruele a posição com marcador).
5. **Eixo Z:**
   - Com o eixo Z solto do acoplador (opcional, com a impressora desligada e sem hotend pesado pendurado), gire o fuso e veja se há trechos mais duros.
   - Se o fuso estiver torto ("Z wobble"), o padrão aparece como ondulações regulares nas paredes verticais — o acoplador flexível de alumínio e fuso retificado ajudam; o aperto exagerado dos parafusos do acoplador prende o fuso torto.
   - Lubrifique o fuso com graxa branca de lítio (veja a [seção 8.3](../manual-upgrade.md#8-manutenção-preventiva-e-peças-de-desgaste)).
6. **Porca anti-backlash (opcional):** substitui a porca de latão/POM do fuso por uma com mola; reduz folga vertical. Requer cuidado para não prender o eixo.

### Verificação
- Nenhum carro balança com a mão.
- Movimentando o carro X manualmente de ponta a ponta, a resistência é uniforme.
- Imprimir um cubo: sem ondulações regulares, e as dimensões batem (±0,1 mm).

### Problemas comuns
- Carro com atrito excessivo: excêntrico apertado demais (afrouxe 1/8 de volta).
- Barulho de "estalo" ao mover: parafuso solto ou roda sem rolamento girando.
- Ondulação a cada ~8 mm (passo do fuso): Z wobble, veja item 5.

**Reverter:** reinstale rodas originais (guarde as antigas até validar).

---

## 14. Barra Z dupla (dual Z) e travessa de rigidez

**Objetivo:** reduzir inclinação do eixo X (sag) causada por um só fuso do lado esquerdo e deixar o pórtico mais rígido.
**Custo:** R$ 120–250 (kit dual Z) + R$ 20–80 (travessa) | **Tempo:** 1h30–2h30 | **Dificuldade:** Média

> Faz sentido principalmente em quem usa o direct drive + hotend pesado, ou com BLTouch e mesa muito pesada (PEI + vidro). Em máquinas leves, é opcional.

### Peças
- Kit dual Z: segundo motor de passo (NEMA 17, 42-34), segundo fuso T8, acoplador, suporte do motor, e um **cabo "Y" (splitter)** ou cabo de extensão. Alguns kits usam **correia de sincronização** em vez de segundo motor — escolha o tipo que sua loja descreve.
- Travessa superior (barra de alumínio 2020 sobre os dois montantes) ou suporte/"top brace" de metal/impresso em 3D.

### Variações importantes
- **Placa 4.2.2/4.2.7 de fábrica só tem uma saída de driver para o Z**: o segundo motor precisa ser ligado em **paralelo (Y-splitter)** ou **em série** na mesma saída. O paralelo é o mais usado e simples, mas o driver passa a alimentar duas bobinas — aquecimento do driver aumenta; confira a ventilação e evite correntes altas.
- Se a sua placa for **SKR Mini E3 V3** (seção [26](eletronica.md#26-placa-skr-mini-e3-v3-passo-a-passo)), o procedimento é o mesmo, com mesma ressalva.
- O **sentido de giro dos dois motores deve ser o mesmo** (os dois fusos giram para o mesmo lado, pois ambos são de rosca direita e movem o carro para cima/baixo juntos). Se um dos motores girar ao contrário, inverta **um dos dois pares de bobina** daquele motor (pino 1-2 ou 3-4 do conector).

### Ferramentas
Chaves Allen, esquadro, régua/paquímetro, multímetro (identificar bobinas), abraçadeiras.

### Passo a passo

1. **Desligue e desconecte** da tomada. Mova o eixo X para o topo: esvazie o hotend de peso excessivo.
2. **Esquadrejar o eixo X** antes de começar: meça a distância do perfil X até a base nos dois lados (deve ser igual).
3. **Montagem do segundo motor:**
   - Fixe o suporte do motor na base do lado direito, onde ficam os parafusos do montante (alguns kits usam o mesmo furo da base; alguns exigem furar/rosquear — leia o manual do kit).
   - Instale o motor com o acoplador e o fuso T8 novo, **sem apertar** os parafusos do acoplador completamente ainda.
4. **Instale a porca do fuso no carro Z direito** (o kit fornece uma, normalmente com suporte que se fixa no carro).
5. **Alinhamento:**
   - Abaixe o eixo X até encostar na base em ambos os lados (ou à mesma altura medida).
   - Gire os fusos à mão para sincronizar; aperte os parafusos do acoplador com o fuso reto e livre.
   - Confirme que o fuso gira sem prender (se prender, o motor está desalinhado do fuso).
6. **Fiação:**
   - Conecte o cabo do segundo motor ao splitter junto com o cabo do motor Z existente, e este ao conector Z da placa.
   - Com o multímetro, confirme que os dois motores têm a mesma ordem de fios (bobina A em pinos 1-2, B em 3-4).
7. **Teste:** com a máquina ligada e **sem o hotend sobre a mesa**, mova o Z via menu (10 mm). Os dois fusos devem subir juntos. Se um lado subir e o outro descer, inverta as bobinas desse motor.
8. **Travessa:**
   - Solte levemente os parafusos dos dois montantes verticais.
   - Instale a travessa conectando as duas colunas no topo; confirme que as colunas ficam **paralelas** (medindo a distância entre elas embaixo e em cima).
   - Aperte os parafusos em cruz.
9. Refaça o nivelamento e confira o Z-offset.

### Verificação
- Os dois lados do eixo X sobem à mesma velocidade.
- O eixo X, medido nos dois lados, permanece nivelado em toda a altura.
- A parede vertical da peça impressa apresenta padrão regular, sem inclinação.

### Problemas comuns
- Eixo Z "emperra" subindo: fusos desalinhados ou apertados em um lado — afrouxe acopladores e reajuste.
- Motor esquenta muito: corrente do driver alta demais para dois motores (reduza se a placa permitir) ou ventilação ruim.
- Um lado desce e outro sobe: inverta bobina de um motor.

**Reverter:** retire o segundo motor e o splitter; reconecte o motor original direto à placa.

---

## 15. Superfícies de mesa e adesivos

**Objetivo:** escolher e instalar uma superfície que combine com seus materiais (PLA, PETG, ABS) e facilite a remoção das peças.
**Custo:** R$ 40–220 | **Tempo:** 15–30 min | **Dificuldade:** Baixa

### Comparativo

| Superfície | Prós | Contras | Preço aproximado (BR) |
|---|---|---|---|
| Vidro Carborundum (original) | Barato, plano, boa aderência para PLA | Aderência irregular com o tempo; vidro quebra | Incluído |
| Vidro liso (borosilicato ou comum) | Face inferior da peça bem lisa; plano | Precisa de adesivo; PETG gruda demais | R$ 40–90 |
| Aço de mola com PEI liso | Remove peças dobrando a chapa, bom para PLA e PETG | Exige base magnética e Z-offset ajustado; PETG gruda forte sem adesivo | R$ 90–180 |
| Aço de mola com PEI texturizado | Textura bonita, ótima aderência, quase não precisa de adesivo | Face inferior fica rugosa | R$ 100–220 |
| Vidro com PEI colado ou adesivo | Plano como o vidro e aderência do PEI | Cola ruim causa bolhas | R$ 70–140 |

> Antes de comprar, confira as medidas: a mesa da V2 tem **235 × 235 mm** (a área útil de impressão é 220 × 220 mm). Chapas com 235 × 235 mm são o tamanho padrão para a V2.

### Instalação da chapa PEI magnética

1. Desligue e retire da tomada. Remova a superfície atual.
2. Limpe a mesa de alumínio com álcool isopropílico.
3. Cole a **base magnética** na mesa (a face adesiva 3M deve ser pressionada de forma uniforme, sem bolhas). Alinhe pelas bordas para não ficar torta.
4. Coloque a chapa de aço com PEI sobre a base.
5. Refaça o Z-offset: a espessura da superfície mudou (a chapa + a base soma ~1–2 mm).
6. Ajuste a temperatura da mesa (PLA ~55–65 °C; PETG ~70–80 °C; ABS 95–110 °C, veja a seção [34](extras.md#34-enclosure-gabinete-e-impressão-com-abs)). Chapas magnéticas têm limite de temperatura — confira no anúncio (a maioria suporta até 100–110 °C).

### Cuidados com o PEI
- Limpe com **álcool isopropílico**; evite acetona (ataca o PEI).
- Não raspe com espátula metálica.
- Primeira camada: o PEI pede o bico **mais afastado** do que o vidro (menos "esmagamento"). Um Z-offset muito baixo cria uma aderência que arranca o PEI.
- PETG em PEI liso pode grudar demais: use uma camada fina de cola em bastão (stick de PVA) como separador.
- Vidro e PEI não gostam de choque térmico — deixe esfriar para a peça se soltar.

### Fitas e sprays (adesivos)
| Adesivo | Uso | Observação |
|---|---|---|
| Cola em bastão (PVA) | PLA/PETG/ABS em vidro | Barata; lave com água morna |
| Spray de laca/fixador (cabelo) ou adesivos próprios (Magigoo, 3DLac e similares) | Vários, em vidro | Aplicar com a mesa fria, em camada fina |
| Fita azul de pintor | PLA em qualquer mesa | Troque após cada impressão |
| Fita Kapton | ABS em vidro | Cuidado com bolhas |
| Suco de ABS (ABS dissolvido em acetona) | ABS | Faça em local ventilado; acetona é inflamável |

### Verificação
Imprima um quadrado de primeira camada (teste de uma única camada, 150 × 150 mm). As linhas devem estar coladas entre si sem sulcos nem vãos.

### Problemas comuns
- Primeira camada não gruda: limpe, ajuste Z-offset e a temperatura da mesa.
- Peças "arrancam" a camada de PEI: Z-offset baixo demais ou PETG sem separador.
- Chapa magnética descolando da base: aqueceu demais ou ficou mal presa; limpe o adesivo e recoloque ou troque.

**Reverter:** retire a base magnética com cuidado (aqueça levemente a mesa e use um fio de pesca para cortar o adesivo) ou volte o vidro original.
