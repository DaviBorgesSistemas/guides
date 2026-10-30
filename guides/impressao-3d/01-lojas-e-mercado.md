# Lojas de Impressoras e Filamentos (Brasil)

Antes de comprar uma impressora ou filamento, vale conhecer o mercado nacional: comprar de lojas brasileiras evita impostos de importação, longos prazos de entrega e problemas de garantia com produtos vindos de fora. Abaixo estão lojas nacionais consolidadas no mercado de impressão 3D, que vendem tanto impressoras quanto filamentos e peças de reposição.

> **Nossa referência: Ender 3 V2.** A impressora usada como base deste livro é uma **Creality Ender 3 V2** (cartesiana, Bowden, Marlin, placa 4.2.2 ou 4.2.7, mesa de vidro). Por isso este capítulo traz uma seção própria sobre [onde comprar peças e upgrades para ela e o que conferir antes](#peças-e-upgrades-para-a-ender-3-v2), e o exemplo de [custo real de impressão](#custo-real-de-impressão) usa os números dela.

## Por que comprar no Brasil

* **Garantia efetiva**: lojas nacionais respondem por trocas e defeitos sem a burocracia de reclamações internacionais.
* **Frete e prazo previsíveis**: evita a incerteza de importação (Correios, alfândega, imposto de importação que pode dobrar o preço final).
* **Suporte técnico em português**: essencial para quem está começando e vai esbarrar em travamentos, erros de calibração e dúvidas sobre slicer.
* **Peças de reposição disponíveis**: bicos, hotends, correias e fusos se desgastam com o uso — ter um fornecedor local agiliza a manutenção.

## Lojas recomendadas

* **GTMAX 3D** — https://www.gtmax3d.com.br/
  Fabricante nacional de impressoras (inclusive modelos profissionais, como a GTMAX 3D H5 citada mais adiante). Vantagem de comprar de fabricante: suporte técnico direto e peças originais.
* **3D Fila** — https://3dfila.com.br/
  Focada em filamentos, com variedade de cores e materiais.
* **SETHI3D** — https://www.sethi3d.com.br/
  Uma das marcas mais tradicionais do mercado brasileiro, com linha própria de impressoras e filamentos.
* **PRINTALOT** — https://www.printalot.com.br/
  Loja com portfólio amplo de impressoras, filamentos e acessórios.
* **NATIONAL 3D** — https://www.lojanational3d.com.br/
  Outra opção nacional consolidada para equipamentos e insumos.
* **VOOLT3D** — https://www.voolt3d.com.br/
  Loja com foco em filamentos e acessórios para manutenção.

## Como escolher onde comprar

1. **Compare o pós-venda antes do preço.** Uma impressora 10% mais cara com suporte técnico rápido compensa — travamentos e peças quebradas são parte normal da curva de aprendizado.
2. **Verifique se a loja vende peças de reposição da marca que você está comprando.** Bicos entopem, hotends queimam, correias esgarçam — ter reposição fácil evita a máquina parada por semanas.
3. **Leia avaliações recentes**, não só a nota geral. Lojas de impressão 3D no Brasil têm oscilado bastante em qualidade de atendimento ao longo do tempo.
4. **Cheque frete grátis/parcelamento** em compras de impressora — o valor do frete de itens volumosos como impressoras 3D pode ser alto.

> **Aviso geral**: lojas, preços, prazos, regras tributárias e plataformas mudam com frequência. Este guia é um retrato de 2025/2026 — confira sempre as condições atuais antes de comprar. Valores em reais são **aproximados** e servem só como ordem de grandeza.

---

## Peças e upgrades para a Ender 3 V2

A Ender 3 V2 é uma das impressoras mais vendidas da sua geração, e isso se reflete no mercado: **peças de desgaste e upgrades para ela são baratos e fáceis de achar no Brasil**, tanto nas lojas especializadas quanto nos marketplaces. O risco não é faltar peça, é comprar a peça **errada** (de outra revisão ou de outro modelo da família Ender 3).

### Onde costuma ter cada tipo de item

| Tipo de item | Onde procurar | Observação |
| --- | --- | --- |
| **Consumíveis** (bicos, tubo PTFE, engates, termistor, molas, correias, rodas V) | Lojas especializadas da lista acima e marketplaces | Itens baratos; vale comprar em kit e manter estoque. Faixas de preço no [manual de upgrade, seção 8](ender3v2/manual-upgrade.md#8-manutenção-preventiva-e-peças-de-desgaste) |
| **Superfície de mesa** (vidro, PEI em chapa magnética) | Lojas especializadas, marketplaces, importação | Confira o tamanho (235×235 mm) e a temperatura máxima da base magnética |
| **Upgrades** (CR Touch, hotend all-metal, extrusora metálica, direct drive) | Marketplaces (prefira loja oficial ou vendedor com reputação), lojas especializadas, AliExpress | Os mais caros costumam compensar com garantia local; veja [importação](#importação-o-que-saber) |
| **Klipper** (Raspberry Pi, Sonic Pad, acelerômetro ADXL345) | Marketplaces, lojas de eletrônica, importação | Veja o [manual de upgrade, seção 10](ender3v2/manual-upgrade.md#10-klipper--input-shaping-velocidade) |
| **Placa-mãe, tela, fonte, motores** | Loja oficial da marca, revendedores Creality, peças usadas (máquinas desmontadas) | Peças caras: confirme revisão e conectores antes de pagar |

> Disponibilidade e preço mudam muito; os nomes de lojas acima são de referência, não garantia de estoque. Pergunte ao vendedor "serve na Ender 3 V2?" **por escrito** antes de comprar — isso ajuda numa eventual troca.

### Checklist de compatibilidade antes de comprar

* **Revisão da placa (4.2.2 ou 4.2.7)**: está impressa na própria placa (tampa embaixo da impressora). Firmware, arquivo de configuração do Klipper e firmware com CR Touch são **diferentes** para cada revisão; gravar o da outra revisão deixa a tela em branco. Anote antes de comprar qualquer upgrade que mexa em firmware. Detalhes no [manual de upgrade, seção 11](ender3v2/manual-upgrade.md#11-identifique-sua-placa-e-seu-kit-antes-de-comprar).
* **Bico**: rosca **M6**, padrão **MK8**, para filamento de **1,75 mm**. Bicos "Volcano" (mais compridos) e os de modelos mais novos da família (S1, V3, K1) **não são o mesmo padrão** — confira a descrição.
* **Tubo PTFE (Bowden)**: **4 mm de diâmetro externo** e 2 mm interno (o tubo Capricorn tem ~1,9 mm interno, mais justo). Corte reto e confira os engates pneumáticos (os de rosca do hotend e da extrusora têm tamanhos diferentes — confira no anúncio qual é qual).
* **Rodas V**: de **POM**, para perfil V-slot, no mesmo tamanho das originais. A V2 não usa hastes lisas nem rolamentos lineares.
* **Mesa**: a chapa aquecida e o vidro de fábrica têm **235×235 mm**, embora a área útil de impressão seja **220×220 mm**. Compre vidro ou PEI nesse tamanho. A mesa vai até ~100 °C; bases magnéticas de PEI podem ter limite menor — confira.
* **Correias**: GT2 de 6 mm de largura.
* **Ventoinhas, aquecedor e acessórios elétricos**: o sistema da V2 é **24 V**. Ventoinha ou LED de 12 V ligado direto queima; confira tensão e tamanho (ex.: 4010) da peça original.
* **Kits de CR Touch, direct drive e dutos**: o suporte precisa servir no **carro X da V2** (há variações entre lotes). Procure "Ender 3 V2" no título **e** nos comentários de quem já instalou.
* **Placa de reposição ou substituta** (Creality 4.2.x, SKR Mini E3 V3): confira conectores, suporte à tela DWIN da V2 e firmware disponível.

---

## Tipos de loja: fabricante, revendedor e marketplace

| Tipo | Exemplos | Vantagens | Cuidados |
| --- | --- | --- | --- |
| **Fabricante nacional** | GTMAX 3D, Sethi3D (linha própria) | Suporte direto, peças originais, conhece a máquina a fundo | Variedade menor de marcas; confira o tempo de resposta do suporte |
| **Revendedor/distribuidor** | Lojas especializadas que vendem Creality, Elegoo, Anycubic, Bambu Lab etc. | Garantia local, nota fiscal, preço competitivo, reposição | Pergunte quem dá a garantia (loja ou fabricante) |
| **Loja especializada em filamento** | 3D Fila, Voolt3D, fabricantes nacionais de filamento | Filamento fresco, bom estoque de cores, lotes consistentes | Impressoras costumam ter portfólio limitado |
| **Marketplace com loja oficial** | Mercado Livre, Amazon, Shopee (lojas oficiais das marcas) | Frete rápido, proteção ao comprador, parcelamento | Misturam lojas oficiais e vendedores terceiros — confira o "vendido por" |
| **Marketplace com vendedor terceiro** | Mercado Livre, Shopee, OLX | Preço baixo, variedade | Garantia depende do vendedor; risco de produto usado, reembalado ou falsificado |
| **Importação direta** | AliExpress, lojas oficiais das marcas no exterior | Preço, lançamentos antes do Brasil | Impostos, prazo, garantia complicada (veja a seção de importação) |

**Regra prática**: na primeira impressora, prefira loja nacional ou loja oficial em marketplace, com nota fiscal. Para filamentos comuns (PLA, PETG), compre nacional. Para materiais exóticos ou lançamentos, vale considerar importação.

---

## Como avaliar um vendedor

* **CNPJ ativo e razão social** — consulte o CNPJ no site da Receita Federal. Loja sem CNPJ visível é sinal de alerta.
* **Nota fiscal** — exija a emissão. Ela é a base da garantia e de eventual troca.
* **Reputação recente** — nos marketplaces, olhe reputação, tempo de loja e avaliações dos últimos meses. Leia as negativas e veja *como o vendedor respondeu*.
* **Reclame Aqui / Procon** — veja nota, taxa de resposta e % de problemas resolvidos; leia reclamações específicas em vez de olhar só a nota.
* **Política de troca e garantia clara** — prazo, quem paga o frete de retorno, quem faz a assistência. Pergunte antes se há assistência técnica no Brasil.
* **Canais de contato reais** — WhatsApp, telefone, e-mail. Faça uma pergunta técnica simples antes de comprar e meça o tempo e a qualidade da resposta.
* **Fotos reais e descrição consistente** — fotos genéricas do fabricante com título vago ("Impressora 3D profissional") são comuns em revendedores sem especialização.
* **Estoque de reposição** — veja se vendem bico, hotend, termistor, correia e mesa da marca.
* **Preço muito abaixo do mercado** — quase sempre é produto usado, de outra revisão, golpe, ou que chega depois de meses.
* **Pagamento seguro** — cartão de crédito (permite contestação) ou o checkout do marketplace. Desconfie de quem pede Pix para "fechar fora da plataforma".

> **Direito do consumidor**: em compras online, o Código de Defesa do Consumidor prevê arrependimento em até 7 dias após o recebimento. Para vícios do produto, a garantia legal é de 90 dias para bens duráveis, além da garantia contratual. Em importações diretas de loja estrangeira, essa proteção é muito mais limitada na prática.

---

## Importação: o que saber

### Remessa Conforme e tributação

* Desde meados de 2024, compras internacionais de até **US$ 50** em plataformas **aderentes ao programa Remessa Conforme** (Receita Federal) deixaram de ser isentas: pagam **imposto de importação** (20% nessa faixa) mais **ICMS** estadual.
* Acima de US$ 50 (até US$ 3.000), a alíquota federal é de **60%** (com abatimento fixo de US$ 20 no cálculo, nas regras vigentes) mais ICMS (em torno de 17%, varia conforme o estado e a regra do momento) — o custo final pode ficar **80-90% acima** do valor do produto + frete.
* Compras fora do Remessa Conforme ficam sujeitas a fiscalização mais rigorosa e podem ter taxa de despacho dos Correios.
* **Atenção**: alíquotas, limites e regras de ICMS já mudaram mais de uma vez e podem mudar de novo. Consulte a Receita Federal e o checkout da plataforma — muitas vezes o imposto já aparece calculado.

### Exemplo simplificado (valores ilustrativos)

| Item | Valor |
| --- | --- |
| Impressora no AliExpress (com frete) | US$ 250 |
| Câmbio (aprox.) R$ 5,50 | R$ 1.375 |
| Impostos (~60% federal + ICMS, estimativa) | +80% → ~R$ 2.400-2.500 |
| Mesma impressora no Brasil, com garantia | ~R$ 2.200-2.800 (varia muito) |

Em muitos casos **a diferença some após os impostos** — e você ainda perde a garantia local. Importar compensa em lançamentos, itens que não existem aqui ou promoções muito agressivas.

### Dicas de importação

* **Voltagem**: muitas impressoras têm chave 110/220 V na fonte — **confira a posição antes de ligar**. Fonte na tensão errada queima a placa.
* **Plugue**: verifique o padrão (tomada NBR 14136) ou use cabo/adaptador adequado.
* **Estoque no Brasil**: algumas marcas e lojas oficiais vendem em reais com impostos incluídos — geralmente a melhor relação entre preço e segurança.
* **Filamento**: pesado; frete + imposto raramente compensam para PLA/PETG comuns.
* **Garantia internacional**: normalmente envolve enviar fotos/vídeos e aguardar peças. Devolver a impressora inteira ao exterior quase nunca vale a pena.
* **Prazo**: conte com 15-60 dias conforme o método de envio e a alfândega.
* **Não subfature** o valor da compra: declarar valor menor para pagar menos imposto é irregular.

### AliExpress: boas práticas

* Prefira **lojas oficiais da marca** e itens enviados de armazém local, quando disponíveis.
* Verifique **versão e revisão** (V1/V2/V3, "Pro", "SE"): nomes parecidos escondem hardware diferente.
* **Abra disputa dentro do prazo** da proteção ao comprador se o produto chegar com defeito; guarde vídeo da abertura da caixa.
* Confira o total na tela de pagamento (frete e impostos).

---

## Mercado de usados

Comprar usada pode ser ótimo negócio — modelos como a Ender 3 V2 têm peças baratas e comunidade enorme. Mas exige checagem.

### Onde procurar

* Mercado Livre, OLX, Facebook Marketplace.
* Grupos de Facebook/Telegram/WhatsApp de impressão 3D e grupos regionais de makers.
* Grupos de marcas específicas (Creality BR, Bambu Lab BR etc.).

### O que checar (pessoalmente ou por vídeo)

* **Funcionamento ao vivo**: peça para ligar, aquecer bico e mesa (ex.: bico 200 ºC / mesa 60 ºC) e imprimir um teste (cubo de calibração ou benchy). Se o vendedor não deixa, desconfie.
* **Mesa**: empeno, riscos fundos, marcas de furo, PEI/adesivo gasto.
* **Bico e hotend**: entupimento, vazamento de filamento ao redor do bloco, bico com furo alargado, cabos do aquecedor/termistor desgastados ou emendados.
* **Eixos e correias**: mova os eixos à mão (desligada) — devem deslizar sem pontos duros; correias sem dentes gastos; rodinhas V-slot sem folga ou achatadas (cartesianas).
* **Fuso do eixo Z**: fuso torto causa "banding" — gire e observe.
* **Fonte e cabos**: sinais de queimado e **conectores derretidos** (o conector da mesa aquecida é ponto clássico de falha em Ender 3).
* **Tela e botões**: pixels mortos, encoder funcionando.
* **Sensor de nivelamento** (BLTouch/CR Touch): o pino sobe e desce?
* **Extrusora**: engrenagem de tração sem desgaste; braço plástico sem trincas.
* **Peças impressas por ela**: peça fotos de peças reais impressas, não do anúncio.
* **Nota fiscal e número de série**: para checar garantia restante e procedência.
* **Se for uma Ender 3 V2**: pergunte a revisão da placa (4.2.2/4.2.7), se o firmware é o original ou alterado e quais upgrades já foram feitos; confira o vidro (trincas nos cantos) e o conector da mesa. O [guia de venda](ender3v2/guia-venda.md) mostra o que um vendedor cuidadoso deveria entregar.

### Red flags

* Vendedor que não mostra a impressora funcionando.
* Preço muito abaixo do mercado sem explicação.
* "Só precisa trocar uma peça" sem diagnóstico claro.
* Muitas gambiarras (fios soltos, ventoinhas improvisadas).
* Restos de filamento queimado por todo lado (nunca limpada).
* Pressa ("tenho outro comprador!") ou pedido de Pix antecipado para entrega futura.
* Impressora usada em *farm* (produção contínua): correias, fusos, ventoinhas e mesa podem estar bem desgastados.

### Quanto vale

* Em bom estado, costuma valer algo em torno de **50-70%** de uma nova equivalente; menos se for modelo antigo ou sem peças originais.
* Se for vender a sua, veja o [guia de venda da Ender 3 V2](ender3v2/guia-venda.md) (faixas de preço de referência e cálculo por depreciação).

---

## Comunidades brasileiras e fontes de conhecimento

> Canais e grupos mudam com o tempo. Procure pelos nomes e verifique se continuam ativos.

* **YouTube**: canais brasileiros de impressão 3D e maker (ex.: **Tecnocubo 3D**, fonte deste guia). Pesquise por "impressão 3D" + o nome da sua impressora.
* **Facebook**: grupos de impressão 3D, de marcas (Ender, Creality, Bambu) e de venda/troca regionais.
* **Telegram/WhatsApp**: grupos de usados, troca de perfis e suporte (convites costumam aparecer em grupos de Facebook e descrições de canais).
* **Discord**: servidores de fabricantes (Bambu Lab, Prusa, Voron, Klipper, Creality) e comunidades em português.
* **Reddit**: r/3Dprinting, r/FixMyPrint, r/prusa3d, r/BambuLab, r/ender3, r/klippers (internacionais, muito úteis para diagnóstico).
* **Documentação técnica**: Klipper, Prusa Knowledge Base, Bambu Lab Wiki, Teaching Tech (calibração), guia de qualidade de impressão do Simplify3D (o guia de defeitos serve para qualquer slicer).
* **Como pedir ajuda**: informe modelo da impressora, firmware, slicer, material, temperaturas, foto do defeito de perto e o perfil/projeto. Sem isso ninguém consegue diagnosticar.

---

## Sites de modelos 3D (STL/3MF)

| Site | Foco | Observações |
| --- | --- | --- |
| **Printables** (Prusa) | Modelos de uso geral, funcionais, mods | Interface limpa, comunidade ativa, coleções e desafios; muitos modelos com licença Creative Commons |
| **Thingiverse** | Maior acervo histórico | Muito conteúdo antigo/duplicado; site já teve lentidão e instabilidade; muitos clássicos só existem lá |
| **MakerWorld** (Bambu Lab) | Perfis prontos para Bambu, modelos multicor | Perfis 3MF validados e recompensas para criadores; voltado ao ecossistema Bambu |
| **Cults3D** | Modelos artísticos, miniaturas, vendas | Mistura gratuito e pago |
| **Thangs** | Busca por geometria e organização | Conteúdo gratuito e pago |
| **MyMiniFactory** | Miniaturas/RPG | Muitos modelos pagos e de Patreon; modelos "tested" costumam ser verificados |
| **GrabCAD** | Engenharia/mecânica | Muitos modelos CAD (STEP) de peças reais |
| **Sketchfab / CGTrader** | Modelos 3D para renderização | Nem sempre prontos para impressão (podem precisar de reparo) |
| **Patreon / criadores independentes** | Miniaturas, cosplay, peças premium | Assinatura mensal; licença normalmente para uso pessoal |

### Licenças (resumo)

Antes de imprimir para **vender**, **leia a licença do modelo**:

| Licença | O que permite (resumo) |
| --- | --- |
| **CC0** | Domínio público; uso livre, inclusive comercial |
| **CC BY** | Uso, modificação e venda com **atribuição** ao autor |
| **CC BY-SA** | Como o BY, mas derivados devem manter a mesma licença |
| **CC BY-NC** | Uso **não comercial** (não pode vender as peças) |
| **CC BY-ND** | Pode usar, mas não distribuir modificações |
| **Licença própria / Patreon** | Em geral uso pessoal; venda de peças físicas pode exigir licença comercial |
| **Sem licença** | Em dúvida, considere "todos os direitos reservados" e peça autorização |

* Modelos de **personagens e marcas registradas** (Marvel, Disney, Nintendo, Pokémon etc.) não ficam liberados para venda só por estarem no site — há risco de notificação por violação de direitos autorais.
* Ao modificar um modelo, mantenha a atribuição exigida pela licença.
* Arquivos de origem desconhecida podem ter malha quebrada — repare no slicer antes de imprimir.

---

## Serviços de impressão sob demanda

Quando vale **não** comprar impressora: peça única, material especial (nylon CF, resina de alta resolução, metal), peça grande ou prazo curto.

* **Bureaus nacionais**: fazem FDM, resina, SLS e, em alguns casos, MJF e metal. Procure por "impressão 3D sob demanda" na sua cidade; muitos orçam por WhatsApp.
* **Plataformas internacionais** (JLC3DP, PCBWay, Craftcloud e similares): atenção a frete e impostos de importação.
* **Makers locais** que vendem serviço (grupos de Facebook, OLX): costumam ser mais baratos, com qualidade variável — peça fotos de peças anteriores.
* **O que informar no orçamento**: arquivo (STL/STEP/3MF), material, cor, acabamento, quantidade, prazo, uso da peça (carga, temperatura, ambiente externo) e tolerância.
* **Ordem de grandeza** (muito aproximada): FDM em PLA/PETG costuma sair por algo entre R$ 0,30 e R$ 1,50 por grama conforme complexidade; resina e SLS custam mais; há valor mínimo por pedido.

---

## Custo real de impressão

Imprimir em casa não custa só o filamento. Para precificar peças (ou decidir se vale comprar pronto), some tudo:

### Fórmula

```
Custo da peça = Filamento + Energia + Depreciação + Manutenção + Falhas + Mão de obra (+ Margem)

Filamento   = (peso da peça + suportes + purga) em g × (preço do rolo ÷ gramas do rolo)
Energia     = potência média (kW) × horas × tarifa (R$/kWh)
Depreciação = (preço da impressora ÷ vida útil em horas) × horas da peça
Manutenção  = (custo anual de bicos, correias, mesa etc. ÷ horas anuais) × horas da peça
Falhas      = (soma anterior) × taxa de falha (ex.: 5-15%)
Mão de obra = tempo de preparo e pós-processamento (h) × valor da hora
```

### Exemplo numérico (Ender 3 V2)

Peça: suporte de parede, 80 g (com suportes), PLA, impressa numa **Ender 3 V2** com velocidades típicas dela (40-60 mm/s, camada de 0,2 mm, bico 0,4 mm): **6 horas** de impressão. A peça cabe com folga no volume da V2 (220×220×250 mm).

Máquina considerada: Ender 3 V2 com os upgrades mais comuns (CR Touch, superfície PEI, hotend all-metal e Klipper), cerca de **R$ 2.500** investidos no total (impressora + upgrades; ajuste ao seu caso).

| Componente | Cálculo | Valor |
| --- | --- | --- |
| Filamento | 80 g × (R$ 100 ÷ 1000 g = R$ 0,10/g) | R$ 8,00 |
| Energia | ~120 W médios (0,12 kW) × 6 h × R$ 0,90/kWh | R$ 0,65 |
| Depreciação | R$ 2.500 (V2 + upgrades) ÷ 4.000 h = R$ 0,625/h × 6 h | R$ 3,75 |
| Manutenção | ~R$ 300/ano em peças de desgaste da V2 ÷ ~800 h/ano = R$ 0,375/h × 6 h | R$ 2,25 |
| Subtotal | | R$ 14,65 |
| Falhas (10%) | 10% × R$ 14,65 | R$ 1,47 |
| Mão de obra | 15 min × R$ 30/h | R$ 7,50 |
| **Custo total** | | **≈ R$ 23,60** |
| Preço de venda com 100% de margem | | **≈ R$ 47** |

Observações:

* A potência média é bem menor que a nominal da fonte: a Ender 3 V2 tem fonte de **24 V / 350 W**, mas o pico de consumo acontece no aquecimento inicial da mesa; durante a impressão de PLA, impressoras dessa classe costumam ficar na faixa de ~80-150 W em média. Mesa mais quente (PETG a 70-80 °C, ABS a 100 °C) e ambiente frio puxam o número para cima. Com um wattímetro de tomada você mede o seu caso.
* **Tarifa**: use o valor da sua conta (R$/kWh com impostos); varia por distribuidora e bandeira.
* **Vida útil** de 3.000-5.000 h é estimativa conservadora para máquinas de entrada. Na V2 a estrutura dura muito mais que isso, porque quase tudo que gasta é peça barata e trocável; o que a "vence" costuma ser a obsolescência (velocidade, recursos), não o desgaste.
* **Depreciação da sua V2**: se ela está de fábrica, use o que você pagou. Exemplos: comprada nova por ~R$ 1.600 → R$ 0,40/h (R$ 2,40 nesta peça); usada por ~R$ 1.000 → R$ 0,25/h (R$ 1,50). Upgrades entram somados ao preço da máquina.
* **Manutenção**: na V2 são bicos (latão), tubo PTFE, rodas V de POM, correias GT2, molas da mesa, ventoinhas, termistor e, de vez em quando, o vidro ou a chapa PEI. Com uso intenso, R$ 200-400 por ano é uma faixa razoável (veja vida útil e preços no [manual de upgrade, seção 8](ender3v2/manual-upgrade.md#8-manutenção-preventiva-e-peças-de-desgaste)).
* **Velocidade**: a V2 de fábrica (Marlin, hotend com PTFE até a garganta) imprime bem a 40-60 mm/s; com Klipper e hotend all-metal, 100-150 mm/s é comum. O tempo da mesma peça cai bastante, embora não na mesma proporção da velocidade (acelerações, primeira camada e resfriamento limitam o ganho) — e o custo por peça de energia, depreciação e manutenção cai junto. Recalcule as horas no fatiador com o **seu** perfil.
* **Taxa de falha** de iniciantes pode passar de 20%; com o processo calibrado cai para 2-5%.
* **Purga, torres de limpeza e suportes** aumentam o gasto — em impressoras multicor (AMS etc.) o desperdício pode ser alto.

### Quando compensa imprimir em casa?

* Peças personalizadas, reposição específica, protótipos e baixa tiragem: **quase sempre compensa**.
* Itens simples de grande volume (organizadores genéricos, brinquedos injetados): o industrializado costuma ser mais barato.
* Itens decorativos para venda: o gargalo é o tempo de máquina e acabamento — calcule seu **R$/hora de máquina** e feche preços sobre isso.
* Peças maiores que o volume da V2 (220×220×250 mm), em material que ela não imprime bem (ABS/ASA sem gabinete, TPU muito macio no Bowden, nylon/PC no hotend de fábrica) ou com prazo apertado: compare com um [serviço sob demanda](#serviços-de-impressão-sob-demanda) antes de dividir a peça ou investir em upgrade.

> Dica: mantenha uma planilha com peso, horas, filamento, energia, depreciação, falha e margem — e atualize o custo do filamento por lote.
