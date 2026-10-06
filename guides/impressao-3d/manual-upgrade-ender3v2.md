# Manual de Upgrade da Ender 3 V2 — Guia Completo (em ordem de prioridade)

*Impressora de fábrica (meados de 2022), sem modificações. Este manual cobre: upgrades passo a passo (em ordem de prioridade custo x benefício), calibração pós-upgrade e manutenção preventiva.*

## Como foi definida a prioridade

A ordem abaixo segue **custo x benefício x facilidade**, do upgrade mais recomendado (barato, rápido, ganho perceptível no dia a dia) até o mais avançado (mais caro/trabalhoso, ganho mais específico):

1. 🥇 **Mola amarela + tensionadores de correia** — mais barato, mais rápido, melhora tudo que vem depois
2. 🥈 **BLTouch / CR Touch** — maior ganho de praticidade no uso diário
3. 🥉 **Hotend all-metal** — desbloqueia novos materiais (PETG, ABS, Nylon)
4. **Extrusora Direct Drive** — mais caro e trabalhoso, ganho relevante só se você usa muito filamento flexível (TPU) ou sofre com stringing

> ⚠️ Esta é a ordem de **prioridade de decisão** (o que vale mais a pena fazer primeiro). A **ordem física de instalação**, se for fazer todos, é ligeiramente diferente — veja a seção 6.
>
> 💡 Upgrades adicionais (fora desta lista principal, incluindo foco em **velocidade**) estão reunidos à parte na seção [Expansão de Upgrades](#expansão-de-upgrades).

---

## Sumário

1. [Antes de começar: ferramentas e materiais](#1-antes-de-começar-ferramentas-e-materiais)
2. [Prioridade 1 — Mola amarela + tensionadores de correia](#2-prioridade-1--mola-amarela--tensionadores-de-correia)
3. [Prioridade 2 — Nivelamento automático (BLTouch / CR Touch)](#3-prioridade-2--nivelamento-automático-bltouch--cr-touch)
4. [Prioridade 3 — Hotend All-Metal](#4-prioridade-3--hotend-all-metal)
5. [Prioridade 4 — Extrusora Direct Drive](#5-prioridade-4--extrusora-direct-drive)
6. [Ordem física recomendada (se for instalar tudo)](#6-ordem-física-recomendada-se-for-instalar-tudo)
7. [Calibração pós-upgrade (obrigatória)](#7-calibração-pós-upgrade-obrigatória)
8. [Manutenção preventiva e peças de desgaste](#8-manutenção-preventiva-e-peças-de-desgaste)
9. [Tabela-resumo de custos e ganhos](#9-tabela-resumo-de-custos-e-ganhos)

**Expansão de Upgrades** (fora da lista de prioridade original):

10. [Klipper + Input Shaping (Velocidade)](#10-klipper--input-shaping-velocidade)

---

## 1. Antes de começar: ferramentas e materiais

### Ferramentas que você provavelmente já tem (kit de fábrica)
- Jogo de chaves Allen/hex (vem com a impressora)
- Chave de boca 8mm/10mm (para porcas M4/M5)
- Alicate de corte
- Chave Phillips (cruzada)

### Ferramentas adicionais recomendadas
- Multímetro (para checar continuidade de fios, opcional mas recomendado)
- Estilete/faca
- Fita isolante ou termo-retrátil
- Álcool isopropílico + pano sem fiapos (limpeza da mesa)
- Pinça (para manusear parafusos pequenos em espaços apertados)

### Peças (compra)
| Peça | Faixa de preço (BR) | Onde comprar |
|---|---|---|
| Mola amarela (cama) - kit 4un | R$ 20–40 | Mercado Livre |
| Tensionador de correia X/Y (kit) | R$ 25–50 | Mercado Livre |
| CR Touch ou BLTouch genérico | R$ 90–180 | Mercado Livre, AliExpress, lojas de impressão 3D |
| Hotend all-metal (ex: Micro Swiss, ou genérico) | R$ 90–220 | Mercado Livre, AliExpress |
| Extrusora Direct Drive (kit com suporte) | R$ 120–280 | Mercado Livre, AliExpress |

> As peças usadas na [Expansão de Upgrades](#expansão-de-upgrades) (Klipper, Sonic Pad, Raspberry Pi, bico maior) estão listadas na respectiva seção, já que fogem do escopo de prioridade 1-4 acima.

> ⚠️ **Atenção:** sempre desligue e desconecte a impressora da tomada antes de abrir qualquer parte elétrica ou mecânica.

---

## 2. Prioridade 1 — Mola amarela + tensionadores de correia

**Custo:** R$ 45–90 | **Tempo:** 30–45 min | **Dificuldade:** Baixa
**Por que é prioridade #1:** é o upgrade mais barato, mais rápido e mais seguro para quem nunca abriu a impressora. Melhora a base de tudo (estabilidade e nivelamento), então vale fazer antes dos outros.

### Mola amarela (cama)
1. Solte as 4 borboletas/parafusos de nivelamento abaixo da mesa.
2. Retire as molas pretas originais uma a uma.
3. Substitua pelas molas amarelas (mais rígidas), reinstalando o parafuso em cada canto.
4. Refaça o nivelamento manual da mesa (ou automático, se já tiver instalado o BLTouch).

### Tensionadores de correia (X e Y)
1. Localize as correias dos eixos X e Y (nas laterais do carro X e na base, eixo Y).
2. Remova a fixação simples original (geralmente um clipe ou nó).
3. Instale o tensionador do kit no lugar, prendendo a ponta da correia na trava do tensionador.
4. Gire o parafuso de ajuste até a correia ficar firme (deve vibrar como uma corda de violão grave ao ser tocada — nem frouxa, nem esticada ao ponto de forçar os motores).

---

## 3. Prioridade 2 — Nivelamento automático (BLTouch / CR Touch)

**Custo:** R$ 90–180 | **Tempo:** 1h30–2h30 | **Dificuldade:** Média
**Por que é prioridade #2:** é o upgrade que mais muda o dia a dia — elimina o nivelamento manual antes de cada impressão importante, e reduz falhas de primeira camada.

### Passo a passo

1. **Desligue a impressora e desconecte da tomada.**
2. **Remova o suporte do sensor de filamento (se tiver) do lado esquerdo do carro da extrusora**, para liberar espaço de montagem do sensor.
3. **Monte o suporte físico do BLTouch/CR Touch** no carro X, próximo ao bico. A maioria dos kits vem com um suporte impresso em 3D ou metálico específico para Ender 3 V2 — confirme a compatibilidade do suporte com o seu modelo de carro X antes de comprar.
4. **Fixe o sensor no suporte** com os parafusos M2/M3 inclusos no kit, deixando a ponta do sensor (pino) alinhada, cerca de 1-2mm acima da ponta do bico quando totalmente recolhido.
5. **Passe o cabo do sensor** ao longo do cabo existente do hotend, prendendo com abraçadeiras plásticas (fornecidas no kit ou fita), evitando que fique esticado nos movimentos do eixo X.
6. **Conecte o cabo à placa-mãe:**
   - Modelos com placa 4.2.2 (a maioria das V2 de 2022): há um conector dedicado "BLTouch" na placa-mãe. Localize-o (normalmente próximo ao conector do motor Z ou do display).
   - Se sua placa não tiver o conector dedicado, será necessário usar as portas do sensor de fim de curso Z (Z-STOP) — neste caso, siga o diagrama de pinagem específico do seu kit (geralmente incluso no manual do sensor).
7. **Atualize o firmware:**
   - Baixe o firmware compatível com BLTouch/CR Touch para Ender 3 V2 com placa 4.2.2 (procure em fóruns como "Ender 3 V2 4.2.2 BLTouch firmware" — a Creality e a comunidade Marlin disponibilizam versões prontas).
   - Copie o arquivo `.bin` para um cartão SD formatado em FAT32 (nome do arquivo até 8 caracteres, sem espaços).
   - Insira o cartão SD na impressora e ligue-a. O firmware atualiza automaticamente (a tela pode piscar ou reiniciar).
8. **Teste o sensor:** no menu da impressora, vá em **Preparar > Auto Home**. O pino do sensor deve descer, tocar a mesa em 3 pontos e recolher. Se não descer, revise a conexão do cabo.
9. **Configure o Z-offset:**
   - Vá em **Preparar > Ajustar Z Offset** (ou via G-code `M851`).
   - Use uma folha de papel entre o bico e a mesa: abaixe o Z até sentir leve atrito ao mover o papel.
   - Salve as configurações (**Controle > Salvar configurações** ou `M500`).

### Problemas comuns
- **Sensor não recolhe:** cabo invertido ou mal conectado — confira a pinagem.
- **"BLTouch Error" na tela:** geralmente firmware incompatível com a revisão da placa — confirme a versão exata da sua placa-mãe (está escrita na própria placa, ex: "4.2.2") antes de baixar o firmware.

---

## 4. Prioridade 3 — Hotend All-Metal

**Custo:** R$ 90–220 | **Tempo:** 45min–1h30 | **Dificuldade:** Média
**Por que é prioridade #3:** só vale a pena se você pretende imprimir PETG, ABS ou Nylon com frequência. Se você só imprime PLA, este upgrade pode esperar ou nem ser necessário.

> 💡 Se você já vai instalar o direct drive, muitos kits vendem o conjunto "direct drive + hotend all-metal" junto — verifique antes de comprar separado.

### Passo a passo

1. **Aqueça o hotend antigo a ~200°C** (via menu **Preparar > Pré-aquecer PLA**) e depois desligue — facilita a remoção sem danificar roscas.
2. **Remova o bloco aquecedor:** desconecte o cartucho aquecedor e o termistor (geralmente presos por um pequeno parafuso Phillips lateral).
3. **Desrosqueie o bico** do bloco aquecedor (com o hotend ainda morno, usando a chave apropriada — nunca force a frio).
4. **Desmonte o conjunto do dissipador/heatbreak** do suporte no carro X.
5. **Monte o novo hotend all-metal:**
   - Rosqueie o novo heatbreak/dissipador no suporte do carro X.
   - Rosqueie o bico no bloco aquecedor com o bloco levemente aquecido (~100°C) para garantir vedação.
   - Reconecte cartucho aquecedor e termistor nos mesmos encaixes elétricos de antes.
6. **Verifique o isolamento térmico:** hotends all-metal dissipam mais calor pelo corpo — confirme que o cooler da parte superior (fan de arrefecimento do dissipador) está funcionando normalmente.
7. **Reaperte tudo levemente aquecido**, depois deixe esfriar antes de imprimir.
8. **Ajuste temperaturas no fatiador:** all-metal permite temperaturas mais altas (até 260-300°C dependendo do modelo) — útil para PETG, ABS, Nylon.

### Problemas comuns
- **Vazamento de filamento pela rosca do bico ("leaking"):** bico não foi apertado a quente, ou rosqueado frio.
- **Erro de temperatura ("MINTEMP"/"MAXTEMP"):** termistor mal encaixado no orifício do bloco.

---

## 5. Prioridade 4 — Extrusora Direct Drive

**Custo:** R$ 120–280 | **Tempo:** 1h–2h | **Dificuldade:** Média-Alta
**Por que é prioridade #4 (última):** é o upgrade mais caro e trabalhoso da lista, e seu ganho principal (menos stringing, melhor controle de flexíveis como TPU) só importa para quem já imprime bastante e sente essa dor específica. Se você é usuário casual de PLA/PETG, pode nem precisar deste upgrade.

### Passo a passo

1. **Remova a extrusora Bowden original:**
   - Retire o tubo PTFE do hotend (aperte o encaixe azul/preto e puxe o tubo).
   - Desparafuse a extrusora Bowden do suporte no carro X (2 parafusos, geralmente).
   - Desconecte o motor de extrusão (cabo com conector branco/preto na placa-mãe ou no motor).
2. **Remova o motor de extrusão** do suporte traseiro (onde ficava na configuração Bowden).
3. **Monte o kit direct drive:**
   - Encaixe o motor de extrusão diretamente no suporte novo que acompanha o kit direct drive.
   - Fixe esse conjunto (motor + suporte) no carro X, no lugar onde ficava o hotend Bowden simples — a maioria dos kits inclui um suporte específico compatível com o carro X da V2.
4. **Reconecte o cabo do motor** ao mesmo conector da placa-mãe (o comprimento pode precisar de uma pequena extensão, alguns kits já incluem).
5. **Ajuste a tensão do rolamento de extrusão** (parafuso de tensão no braço do extrusor) — nem muito apertado (esmaga o filamento) nem muito solto (patina).
6. **Recalibre os e-steps do extrusor** (passo essencial, veja seção 7).
7. **Reduza a velocidade de retração e distância** no seu fatiador (Cura/PrusaSlicer): direct drive normalmente usa retração de 0.5–1.5mm, bem menor que os 5-7mm usados no Bowden.

### Problemas comuns
- **Filamento não puxa:** tensão do rolamento insuficiente, ou engrenagem do motor suja/desgastada.
- **Extrusão insuficiente após troca:** e-steps não recalibrados — praticamente sempre é isso.

---

## 6. Ordem física recomendada (se for instalar tudo)

Se você decidir fazer **todos os upgrades**, a ordem de prioridade acima não é a melhor ordem de *montagem* — fisicamente, é mais eficiente instalar assim, para evitar retrabalho:

1. Hotend all-metal (se for trocar)
2. Extrusora direct drive
3. BLTouch/CR Touch (por último, pois a posição do sensor depende da geometria final do hotend/extrusora)
4. Mola amarela + tensionadores (pode ser feito a qualquer momento, são independentes dos outros)
5. Calibração completa (seção 7)

---

## 7. Calibração pós-upgrade (obrigatória)

Depois de qualquer upgrade de extrusora, hotend ou firmware, faça **nessa ordem**:

1. **Calibração de e-steps (passos do extrusor):**
   - Marque 120mm de filamento a partir da entrada da extrusora.
   - Via menu ou G-code, mande extrudar 100mm (`G1 E100 F100`).
   - Meça quanto filamento realmente saiu/restou e ajuste o valor de e-steps proporcionalmente:
     `novos e-steps = e-steps atuais × (100 / distância real extrudada)`
   - Salve com `M500`.

2. **PID Tuning (bico e mesa):**
   - `M303 E0 S210 C8 U1` (hotend a 210°C, 8 ciclos)
   - `M303 E-1 S60 C8 U1` (mesa a 60°C, 8 ciclos)
   - Salve os valores retornados com `M500`.

3. **Nivelamento da mesa** (manual nos 5 pontos, ou automático via **Preparar > Auto Home** + `G29` se BLTouch instalado).

4. **Z-offset** (se instalou BLTouch): reajuste sempre que remontar o hotend.

5. **Teste de retração** (se instalou direct drive): imprima uma "torre de retração" (disponível gratuita no Thingiverse/Printables) para achar a distância e velocidade ideais.

6. **Primeira impressão de teste:** um cubo de calibração 20x20x20mm — confira esquadro, dimensões e ausência de fios (stringing).

---

## 8. Manutenção preventiva e peças de desgaste

Uma Ender 3 V2 bem mantida dura anos — a maioria dos problemas vem de falta de manutenção básica, não de defeito de fábrica. Esta seção vale tanto se você optar pelo upgrade quanto se resolver manter a máquina como está.

### 8.1 Rotina de manutenção (o que fazer e com que frequência)

| Frequência | Tarefa |
|---|---|
| **A cada impressão** | Limpar a mesa com álcool isopropílico antes de imprimir (remove gordura dos dedos, melhora aderência) |
| **Semanal** (uso frequente) | Verificar tensão das correias X/Y; checar se há filamento/poeira acumulado nas rodas (rolamentos POM) |
| **Mensal** | Lubrificar as hastes lisas (eixos X, Y, Z) com óleo de máquina leve ou graxa de lítio branca; verificar aperto dos parafusos excêntricos das rodas V |
| **A cada 3 meses** (uso frequente) | Lubrificar o fuso do eixo Z (lead screw) com graxa branca de lítio; verificar folga da correia e alinhamento do carro X |
| **A cada 6 meses** | Inspecionar o tubo PTFE (Bowden) por amassados ou desgaste interno; checar aperto de todos os parafusos estruturais do frame (podem afrouxar com vibração) |
| **Anual ou ao notar problema** | Trocar bico (nozzle) se desgastado; verificar cabos flexíveis (fio do hotend) por rachaduras na capa |

### 8.2 Peças de desgaste — quando e por que trocar

| Peça | Sinal de desgaste | Vida útil típica | Custo de reposição (BR) |
|---|---|---|---|
| **Bico (nozzle) latão** | Furo de saída oval em vez de redondo, extrusão inconsistente, mais comum com filamentos abrasivos (fibra de carbono, glitter) | 3–6 meses (uso intenso) / 1 ano+ (uso leve, só PLA) | R$ 10–30 (kit com vários) |
| **Tubo PTFE (Bowden)** | Marcas de amassado, atrito maior ao puxar filamento, retração ruim mesmo calibrada | 6–12 meses | R$ 15–40 |
| **Rodas V (rolamentos POM)** | Folga perceptível ao balançar o carro/mesa manualmente, ruído ao mover eixos, camadas com leve "ondulação" | 1–2 anos | R$ 25–50 (jogo completo) |
| **Correias (GT2)** | Esticada mesmo após reajuste do tensionador, dentes visivelmente gastos, "pulos" de camada (layer shifting) | 1–2 anos | R$ 20–40 (par X+Y) |
| **Mola da cama (nivelamento)** | Perde a tensão, mesa desnivela sozinha entre impressões | 1–2 anos | R$ 20–40 (kit 4un, aproveite pra já trocar pela amarela) |
| **Cama de vidro/superfície de impressão** | Trincada, riscada a ponto de grudar demais ou de menos | Sob demanda (acidentes) | R$ 40–90 |
| **Ventoinha do hotend (cooler da parte de cima)** | Ruído de rolamento, para de girar, superaquecimento do bloco | 1–2 anos | R$ 15–30 |
| **Ventoinha da fonte/placa-mãe** | Ruído, placa esquentando mais que o normal | 2–3 anos | R$ 15–25 |
| **Cabo flexível do hotend (chicote)** | Fio partido dentro da capa (causa erros intermitentes de temperatura/parada no meio da impressão) | 1–3 anos, mais cedo se o cabo é dobrado sempre no mesmo ponto | R$ 25–50 |
| **Termistor** | Leitura de temperatura instável, erros MINTEMP/MAXTEMP sem causa aparente | 1–2 anos | R$ 10–20 |

### 8.3 Como lubrificar corretamente

1. **Hastes lisas (X, Y, Z):** limpe a haste com pano seco antes, aplique uma fina camada de óleo de máquina (tipo óleo de máquina de costura) ou graxa branca de lítio, e movimente o eixo manualmente várias vezes para espalhar.
2. **Fuso do eixo Z (lead screw):** aplique graxa branca de lítio diretamente na rosca, gire a porca do fuso subindo e descendo o eixo Z algumas vezes para distribuir.
3. **Nunca use WD-40** como lubrificante permanente — ele é um solvente/desengraxante, evapora rápido e resseca as peças depois.
4. **Rolamentos POM (rodas V):** normalmente não precisam de lubrificação — se estiverem com folga, o ajuste é no parafuso excêntrico, não lubrificação.

### 8.4 Sinais de alerta — o que cada sintoma geralmente indica

| Sintoma na impressão | Causa provável | Onde investigar primeiro |
|---|---|---|
| Camadas deslocadas (layer shift) | Correia frouxa, rolo/roda solta, velocidade excessiva | Tensão de correias, parafusos excêntricos |
| Primeira camada não gruda | Mesa desnivelada, mesa suja, Z-offset incorreto | Nivelamento + limpeza + Z-offset |
| Fios entre partes (stringing) | Retração mal calibrada, temperatura alta demais | Configuração de retração no fatiador, temperatura do bico |
| Extrusão irregular/subextrusão | Bico entupido/gasto, e-steps desregulados, tensão do rolamento extrusor | Trocar bico, recalibrar e-steps |
| Ruído novo (rangido/estalo) | Falta de lubrificação, parafuso solto no frame | Lubrificar eixos, reapertar parafusos estruturais |
| Erros de temperatura aleatórios | Termistor com mau contato ou cabo do hotend rompido internamente | Testar continuidade do cabo com multímetro |

---

## 9. Tabela-resumo de custos e ganhos

| Prioridade | Upgrade | Custo (R$) | Tempo | Ganho principal |
|---|---|---|---|---|
| 1 | Mola amarela + tensionadores | 45–90 | 30–45min | Estabilidade e nivelamento mais duradouro |
| 2 | BLTouch/CR Touch | 90–180 | 1h30–2h30 | Nivelamento automático |
| 3 | Hotend all-metal | 90–220 | 45min–1h30 | Temperaturas mais altas (PETG/ABS/Nylon) |
| 4 | Direct Drive | 120–280 | 1h–2h | Melhor controle de filamentos flexíveis, menos stringing |
| — | **Total upgrades** | **~345–770** | **~4h–6h** | Máquina próxima de uma Ender 3 S1/V3 |

---

# Expansão de Upgrades

Upgrades adicionais, fora da lista de prioridade original (seções 1-9) — cada um resolve uma necessidade específica que não é o foco padrão de custo x benefício do manual principal.

## 10. Klipper + Input Shaping (Velocidade)

**Custo:** R$ 0 (Raspberry Pi que você já tenha) a R$ 750 | **Tempo:** 2h–4h (setup) + algumas impressões de calibração | **Dificuldade:** Média-Alta

### Peças (compra)
| Peça | Faixa de preço (BR) | Onde comprar |
|---|---|---|
| Creality Sonic Pad (Klipper pronto) | R$ 400–750 | Creality oficial, Mercado Livre, AliExpress |
| Raspberry Pi 4 (2GB+) para Klipper (DIY) | R$ 350–600 | Mercado Livre (importado/nacional, preço varia bastante) |
| Acelerômetro ADXL345 (opcional, calibração de input shaping) | R$ 40–70 | Mercado Livre, AliExpress |
| Bico maior (0.6mm ou 0.8mm) | R$ 15–40 | Mercado Livre, AliExpress |

**Por que considerar:** de todos os upgrades possíveis na Ender 3 V2, é o que dá o **maior ganho de velocidade por real investido**. O firmware de fábrica (Marlin) desacelera fisicamente a impressora nas curvas para evitar vibração (ringing/ghosting); o Klipper faz o cálculo do G-code em um computador externo (não na placa-mãe, que é fraca) e usa **input shaping** para cancelar a vibração matematicamente — permitindo imprimir bem mais rápido com a mesma qualidade, sem precisar enrijecer a estrutura mecanicamente.

> 💡 **Contexto**: a Ender 3 V2 de fábrica imprime bem entre 40-60mm/s. Com Klipper + input shaping bem calibrado, é comum chegar a 100-150mm/s mantendo qualidade — em impressoras já preparadas mecanicamente para velocidade (CoreXY leves, motores maiores), Klipper sustenta 200-300mm/s, mas isso está fora do alcance de uma V2 sem reforço estrutural adicional.

### Duas rotas possíveis

| | **Creality Sonic Pad** | **Raspberry Pi + Klipper (DIY)** |
|---|---|---|
| Custo | R$ 400–750 (comprado pronto) | R$ 350–600 (Raspberry Pi 4) ou R$ 0 se já tiver um |
| Instalação | Plug-and-play: já vem pré-configurado para Ender 3 V2/S1, conecta via USB | Exige instalar imagem (MainsailOS/KIAUH), configurar arquivo `printer.cfg` manualmente |
| Interface | Tela touch de 7" dedicada | Interface web (Mainsail/Fluidd), acessível de qualquer navegador na rede |
| Flexibilidade/atualizações | Fechado, atualizações dependem da Creality | Open-source, comunidade grande, atualiza quando quiser |
| Recomendado para | Quem quer o caminho mais rápido e não se importa em pagar por conveniência | Quem já manja de Linux/rede ou quer mexer mais a fundo depois |

Qualquer uma das duas rotas substitui o Marlin da placa-mãe original pelo firmware Klipper rodando externamente — a placa-mãe da V2 continua no lugar, apenas executando os comandos de baixo nível que o Klipper (rodando no Sonic Pad ou no Raspberry Pi) envia via USB.

### Passo a passo (visão geral — rota Raspberry Pi)

1. **Grave a imagem do Klipper** (via KIAUH ou uma imagem pronta como MainsailOS) em um cartão microSD usando o Raspberry Pi Imager.
2. **Conecte o Raspberry Pi à impressora via cabo USB** (o mesmo tipo de cabo usado para imprimir via octoprint/USB direto).
3. **Acesse a interface web** (Mainsail ou Fluidd) pelo IP do Raspberry Pi na rede local.
4. **Configure o `printer.cfg`**: existem arquivos de configuração prontos para Ender 3 V2 com placa 4.2.2/4.2.7 na comunidade Klipper — baixe um como ponto de partida e ajuste os pinos conforme sua placa.
5. **Flash o firmware Klipper na placa-mãe** (compilado especificamente para o microcontrolador da sua placa — o processo varia entre placas 8-bit e 32-bit).
6. **Rode o teste de resonância (input shaping)**: se tiver um acelerômetro (ADXL345, ~R$ 40-70, opcional mas recomendado), o Klipper mede a frequência de ressonância real da sua máquina nos eixos X e Y e calibra o input shaper automaticamente. Sem acelerômetro, é possível usar valores genéricos da comunidade como ponto de partida, mas o resultado é menos preciso.
7. **Ajuste Pressure Advance**: parâmetro equivalente ao "Linear Advance" do Marlin, mas mais fácil de calibrar no Klipper — reduz blobbing e melhora cantos em alta velocidade.
8. **Aumente a velocidade gradualmente**: comece testando a 80-100mm/s, suba aos poucos enquanto a qualidade se mantém, até encontrar o teto da sua máquina.

### O que reforça o ganho de velocidade (upgrades complementares)

Klipper por si só já ajuda bastante, mas para sustentar velocidades mais altas sem voltar a ter problemas de qualidade, vale combinar com:

- **Hotend all-metal** (seção 4): hotends PTFE de fábrica não conseguem derreter filamento rápido o suficiente acima de ~60-70mm/s — o all-metal sustenta fluxo maior sem sub-extrusão.
- **Bico maior (0.6mm ou 0.8mm)**: aumenta a vazão de material por segundo, mantendo boa aderência de camada em velocidades altas (ajuste altura de camada e largura de linha proporcionalmente — veja a [tabela de dimensionamento no guia de fatiamento](05-fatiamento-cura.md)).
- **Correias e rodas em bom estado**: rodas V com folga ou correias frouxas introduzem vibração e "wobble" que pioram exatamente o que o input shaping tenta compensar — reforça a importância da [manutenção preventiva](#8-manutenção-preventiva-e-peças-de-desgaste) antes de subir a velocidade.
- **Extrusora Direct Drive** (seção 5): ajuda no controle de retração em alta velocidade, reduzindo stringing que tende a piorar quando tudo acelera.

### Problemas comuns
- **Ringing/ghosting não desaparece:** input shaper não calibrado corretamente (frequências erradas) — sem acelerômetro, use os valores de referência da comunidade específicos para Ender 3 V2 como ponto de partida.
- **Sub-extrusão em velocidade alta:** hotend PTFE de fábrica não consegue acompanhar — praticamente exige hotend all-metal (seção 4) para velocidades acima de 80-100mm/s.
- **Impressora "trava" ou reinicia via Sonic Pad:** geralmente problema de alimentação USB ou firmware incompatível com a revisão exata da placa-mãe — confirme a versão antes de flashar.

---

*Guia preparado para orientar upgrades da Ender 3 V2 (configuração de fábrica, meados de 2022), em ordem de prioridade custo x benefício. Sempre consulte o manual específico de cada kit adquirido, pois pequenas variações de suporte/conector podem existir entre lotes de fabricação.*
