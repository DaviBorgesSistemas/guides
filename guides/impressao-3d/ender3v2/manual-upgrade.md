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

## Inventário: marque o que você já fez

Marque com `[x]` (no Markdown) ou com a caneta (no PDF) o que já está instalado na sua impressora. Cada item leva ao guia dele. Para fazer os upgrades **um de cada vez e em ordem**, use o [roteiro passo a passo](#roteiro-de-upgrades-um-de-cada-vez-em-ordem) logo abaixo.

**Principais (em ordem de prioridade)**

- [ ] 🥇 Mola amarela + tensionadores de correia: [seção 2](#2-prioridade-1--mola-amarela--tensionadores-de-correia) · [guia detalhado](#12-guia-detalhado-de-mola-amarela-e-tensionadores-de-correia)
- [ ] 🥈 BLTouch / CR Touch: [seção 3](#3-prioridade-2--nivelamento-automático-bltouch--cr-touch) · [tutorial oficial do CR Touch](instalacao/cr-touch-tutorial-oficial.md)
- [ ] 🥉 Hotend all-metal: [seção 4](#4-prioridade-3--hotend-all-metal)
- [ ] Extrusora Direct Drive: [seção 5](#5-prioridade-4--extrusora-direct-drive)

**Expansão**

- [ ] Rodas V POM, excêntricos e folgas do Z: [seção 13](#13-rodas-v-pom-excêntricos-e-folgas-do-eixo-z)
- [ ] Barra Z dupla e travessa de rigidez: [seção 14](#14-barra-z-dupla-dual-z-e-travessa-de-rigidez)
- [ ] Superfície de mesa (PEI, vidro etc.): [seção 15](#15-superfícies-de-mesa-e-adesivos)
- [ ] Extrusora de metal de engrenagem dupla: [seção 18](#18-extrusora-de-metal-de-engrenagem-dupla)
- [ ] Cooler, duto de ar e ventoinhas silenciosas: [seção 20](#20-cooler-e-duto-de-ar-ventoinhas-silenciosas)
- [ ] Fiação, fusível e conectores XT60: [seção 21](#21-fiação-fusível-xt60-e-conectores-derretidos)
- [ ] Sensor de filamento: [seção 25](#25-sensor-de-filamento)
- [ ] Placa SKR Mini E3 V3: [seção 26](#26-placa-skr-mini-e3-v3-passo-a-passo)
- [ ] Marlin customizado: [seção 27](#27-marlin-customizado-com-vs-code-e-platformio)
- [ ] Klipper + input shaping: [seção 28](#28-klipper-passo-a-passo-completo)
- [ ] Mainsail / Fluidd: [seção 29](#29-mainsail-fluidd-e-moonraker)
- [ ] Creality Sonic Pad ou OctoPrint: [seção 31](#31-creality-sonic-pad) · [seção 32](#32-octoprint-com-marlin)
- [ ] Câmera, timelapse e iluminação LED: [seção 33](#33-câmera-timelapse-e-iluminação-led)
- [ ] Enclosure (gabinete): [seção 34](#34-enclosure-gabinete-e-impressão-com-abs)

Depois de instalar, faça a [calibração pós-upgrade](#7-calibração-pós-upgrade-obrigatória) e o [checklist final](#36-checklist-final).

---

## Roteiro de upgrades: um de cada vez, em ordem

Use este roteiro se você vai fazer os upgrades separadamente, ao longo de semanas. A ordem evita retrabalho: o que muda a **geometria do cabeçote** (hotend, extrusora) vem **antes** do CR Touch, e o que muda o **firmware** (placa nova, Klipper) vem por último. Cada etapa é independente: pare quando quiser e continue depois.

> 💡 **Regra de ouro:** faça **uma etapa por vez** e imprima um cubo de teste antes de passar para a próxima. Se algo piorar, você sabe qual upgrade causou.
>
> ⚠️ Em toda etapa: **desligue e tire a impressora da tomada** antes de abrir qualquer parte elétrica ou mecânica.

**Se você pular a ordem**, o que precisa ser refeito:

| Você instalou... | ...depois de ter o CR Touch | Refaça |
|---|---|---|
| Hotend all-metal | muda altura e posição do bico | offsets X/Y/Z do sensor, PID, Z-offset |
| Direct drive | muda o cabeçote inteiro | suporte do sensor, offsets X/Y/Z, e-steps, retração |
| Superfície de mesa (PEI, vidro) | muda a espessura da mesa | Z-offset e malha de nivelamento |
| Firmware novo ou Klipper | zera ou troca a configuração | firmware com CR Touch, Z-offset, malha |

### Etapa 0: preparação (uma vez só)

*Guias: [seção 1](#1-antes-de-começar-ferramentas-e-materiais) e [seção 11](#11-identifique-sua-placa-e-seu-kit-antes-de-comprar).*

- [ ] Conferir a **revisão da placa-mãe** (4.2.2 ou 4.2.7, escrita na placa) e anotar. Ela define qual firmware você pode gravar.
- [ ] Conferir ferramentas: chaves Allen, chave de boca, alicate de corte, multímetro (opcional), álcool isopropílico.
- [ ] **Fazer backup da configuração atual:** guardar o firmware que veio na impressora e anotar e-steps, PID e Z-offset atuais (`M503`).
- [ ] Imprimir um **cubo de calibração 20x20x20 mm** e guardar: é o seu "antes" para comparar.
- [ ] Apertar todos os parafusos do frame e conferir se a estrutura está esquadrejada.

### Etapa 1: mola amarela e tensionadores de correia

*Guias: [seção 2](#2-prioridade-1--mola-amarela--tensionadores-de-correia) e [seção 12](#12-guia-detalhado-de-mola-amarela-e-tensionadores-de-correia) · 30 a 45 min · R$ 45 a 90.*

- [ ] Comprar: molas amarelas (kit com 4) e tensionadores de correia X/Y.
- [ ] Trocar as 4 molas da mesa e refazer o nivelamento manual.
- [ ] Instalar os tensionadores e ajustar as correias (firmes, sem forçar os motores).
- [ ] Testar: imprimir o cubo de teste e conferir se o nivelamento se mantém depois de alguns dias.

### Etapa 2: segurança elétrica

*Guia: [seção 21](#21-fiação-fusível-xt60-e-conectores-derretidos).*

- [ ] Inspecionar os **conectores XT60** e os terminais da fonte e da placa: procurar marcas de calor ou plástico amolecido.
- [ ] Apertar os terminais de potência e conferir a chave 110/220 V.
- [ ] Trocar conectores com sinais de calor (ou considerar conectores melhores) antes de aumentar o consumo com upgrades.

### Etapa 3: rodas V, excêntricos e folgas

*Guia: [seção 13](#13-rodas-v-pom-excêntricos-e-folgas-do-eixo-z).*

- [ ] Conferir folgas dos carros X, Y e Z (balançar com a mão, sem forçar).
- [ ] Ajustar os excêntricos ou trocar as rodas V gastas.
- [ ] Lubrificar e limpar o fuso Z.
- [ ] Testar: os carros devem deslizar suaves e sem folga.

### Etapa 4: hotend all-metal (opcional)

*Guias: [seção 4](#4-prioridade-3--hotend-all-metal), [seção 16](#16-troca-de-bico-e-heatbreak) e [seção 17](#17-hotend-all-metal-micro-swiss-e-kits-creality) · 45 min a 1h30 · R$ 90 a 220.*

Só vale se você imprime PETG, ABS ou Nylon. Se imprime só PLA, pule. Se vai instalar o direct drive, veja se o kit já traz o hotend.

- [ ] Comprar o hotend (e um bico reserva).
- [ ] Remover o hotend antigo, montar o novo e **apertar o bico a quente**.
- [ ] Testar vazamento: aquecer e extrudar. Conferir ventoinha do dissipador e duto de ar.
- [ ] **Refazer o PID do bico** (`M303 E0 S210 C8 U1` e `M500`).

### Etapa 5: extrusora (engrenagem dupla ou direct drive)

*Guias: [seção 5](#5-prioridade-4--extrusora-direct-drive), [seção 18](#18-extrusora-de-metal-de-engrenagem-dupla), [seção 19](#19-direct-drive-guia-detalhado) e [seção 20](#20-cooler-e-duto-de-ar-ventoinhas-silenciosas) · 1 a 2 h · R$ 120 a 280.*

- [ ] Escolher: engrenagem dupla (mais simples) ou direct drive (melhor para flexíveis).
- [ ] Instalar a extrusora e, se for direct drive, o duto de ar e o cooler.
- [ ] **Calibrar os e-steps** (extrudar 100 mm e ajustar; `M500`).
- [ ] **Refazer o PID do bico** se mexeu no hotend.
- [ ] Direct drive: imprimir uma torre de retração e ajustar distância e velocidade.

### Etapa 6: superfície de mesa (opcional)

*Guia: [seção 15](#15-superfícies-de-mesa-e-adesivos).*

- [ ] Instalar a superfície (PEI, vidro etc.) e limpar com álcool isopropílico.
- [ ] Refazer o nivelamento da mesa. Se já tiver o CR Touch, **refazer o Z-offset** (a espessura mudou).

### Etapa 7: nivelamento automático (CR Touch / BLTouch)

*Guias: [seção 3](#3-prioridade-2--nivelamento-automático-bltouch--cr-touch), [tutorial oficial do CR Touch](instalacao/cr-touch-tutorial-oficial.md), [CR Touch na placa 4.2.2](instalacao/cr-touch-placa-4-2-2.md), [seção 22 (firmware)](#22-flash-de-firmware-sd-bootloader-e-st-link) e [seção 24 (nivelamento)](#24-nivelamento-tramming-mesh-bed-leveling-g29-e-ubl) · 1h30 a 2h30 · R$ 90 a 180.*

Vem **depois** de hotend, extrusora e mesa, porque a posição do sensor depende da geometria final do cabeçote.

- [ ] Comprar o sensor e **confirmar o suporte** da Ender 3 V2.
- [ ] Nivelar os cantos da mesa à mão antes de começar.
- [ ] Montar o suporte e o sensor no cabeçote e passar o cabo com folga.
- [ ] Desconectar o fim de curso do Z (como manda o manual oficial) e ligar o cabo de 5 pinos.
- [ ] Gravar o firmware **com CR Touch** certo para a sua placa (SD, `.bin` com nome novo).
- [ ] Testar: Auto Home deve descer e recolher a haste. Conferir o LED.
- [ ] Definir o **Z-offset** (papel, ~0,1 mm), salvar, rodar o nivelamento e imprimir um teste.
- [ ] Colocar `G29` (ou o comando do seu firmware) logo depois do `G28` no G-code inicial do fatiador.

### Etapa 8: calibração completa

*Guia: [seção 7](#7-calibração-pós-upgrade-obrigatória) · 1 a 2 h.*

- [ ] E-steps
- [ ] PID do bico e da mesa
- [ ] Nivelamento da mesa
- [ ] Z-offset
- [ ] Teste de retração (se direct drive)
- [ ] Cubo de calibração: comparar com o "antes" da etapa 0
- [ ] Salvar tudo (`M500`) e **fazer um novo backup** da configuração

### Etapa 9: extras (opcionais, sem ordem fixa)

Não dependem uns dos outros e podem ser feitos a qualquer momento depois da etapa 8.

- [ ] Sensor de filamento: [seção 25](#25-sensor-de-filamento)
- [ ] Câmera, timelapse e iluminação LED: [seção 33](#33-câmera-timelapse-e-iluminação-led)
- [ ] Enclosure (gabinete) para ABS: [seção 34](#34-enclosure-gabinete-e-impressão-com-abs)
- [ ] OctoPrint com Marlin: [seção 32](#32-octoprint-com-marlin)

### Etapa 10: mudança de firmware ou de placa (por último)

Estes upgrades **trocam a configuração inteira**. Faça só depois de tudo o que está acima estar funcionando e com backup.

- [ ] Placa SKR Mini E3 V3: [seção 26](#26-placa-skr-mini-e3-v3-passo-a-passo)
- [ ] Marlin customizado: [seção 27](#27-marlin-customizado-com-vs-code-e-platformio)
- [ ] Klipper: [seção 28](#28-klipper-passo-a-passo-completo), [Mainsail/Fluidd](#29-mainsail-fluidd-e-moonraker) e [input shaping](#30-adxl345-input-shaping-pressure-advance-e-macros)
- [ ] Creality Sonic Pad: [seção 31](#31-creality-sonic-pad)
- [ ] Depois de qualquer um deles: refazer firmware do CR Touch, Z-offset, malha, PID e e-steps (etapa 8)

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

**Guias de instalação detalhados** (seções 11 a 37; o conteúdo longo está em arquivos auxiliares, e cada seção traz resumo e link):

11. [Identifique sua placa e seu kit antes de comprar](#11-identifique-sua-placa-e-seu-kit-antes-de-comprar)
12. [Guia detalhado de mola amarela e tensionadores de correia](#12-guia-detalhado-de-mola-amarela-e-tensionadores-de-correia) — [mecânica e mesa](instalacao/mecanica.md)
13. [Rodas V POM, excêntricos e folgas do eixo Z](#13-rodas-v-pom-excêntricos-e-folgas-do-eixo-z) — [mecânica e mesa](instalacao/mecanica.md)
14. [Barra Z dupla (dual Z) e travessa de rigidez](#14-barra-z-dupla-dual-z-e-travessa-de-rigidez) — [mecânica e mesa](instalacao/mecanica.md)
15. [Superfícies de mesa e adesivos](#15-superfícies-de-mesa-e-adesivos) — [mecânica e mesa](instalacao/mecanica.md)
16. [Troca de bico e heatbreak](#16-troca-de-bico-e-heatbreak) — [hotend e extrusão](instalacao/hotend-extrusao.md)
17. [Hotend all-metal: Micro Swiss e kits Creality](#17-hotend-all-metal-micro-swiss-e-kits-creality) — [hotend e extrusão](instalacao/hotend-extrusao.md)
18. [Extrusora de metal de engrenagem dupla](#18-extrusora-de-metal-de-engrenagem-dupla) — [hotend e extrusão](instalacao/hotend-extrusao.md)
19. [Direct drive: guia detalhado](#19-direct-drive-guia-detalhado) — [hotend e extrusão](instalacao/hotend-extrusao.md)
20. [Cooler e duto de ar, ventoinhas silenciosas](#20-cooler-e-duto-de-ar-ventoinhas-silenciosas) — [hotend e extrusão](instalacao/hotend-extrusao.md)
21. [Fiação, fusível, XT60 e conectores derretidos](#21-fiação-fusível-xt60-e-conectores-derretidos) — [eletrônica](instalacao/eletronica.md)
22. [Flash de firmware: SD, bootloader e ST-Link](#22-flash-de-firmware-sd-bootloader-e-st-link) — [eletrônica](instalacao/eletronica.md)
23. [BLTouch e CR Touch: instalação, pinagem e testes](#23-bltouch-e-cr-touch-instalação-pinagem-e-testes) — [eletrônica](instalacao/eletronica.md)
24. [Nivelamento: tramming, mesh bed leveling, G29 e UBL](#24-nivelamento-tramming-mesh-bed-leveling-g29-e-ubl) — [firmware e software](instalacao/firmware-software.md)
25. [Sensor de filamento](#25-sensor-de-filamento) — [eletrônica](instalacao/eletronica.md)
26. [Placa SKR Mini E3 V3 passo a passo](#26-placa-skr-mini-e3-v3-passo-a-passo) — [eletrônica](instalacao/eletronica.md)
27. [Marlin customizado com VS Code e PlatformIO](#27-marlin-customizado-com-vs-code-e-platformio) — [firmware e software](instalacao/firmware-software.md)
28. [Klipper passo a passo completo](#28-klipper-passo-a-passo-completo) — [firmware e software](instalacao/firmware-software.md)
29. [Mainsail, Fluidd e Moonraker](#29-mainsail-fluidd-e-moonraker) — [firmware e software](instalacao/firmware-software.md)
30. [ADXL345, input shaping, pressure advance e macros](#30-adxl345-input-shaping-pressure-advance-e-macros) — [firmware e software](instalacao/firmware-software.md)
31. [Creality Sonic Pad](#31-creality-sonic-pad) — [firmware e software](instalacao/firmware-software.md)
32. [OctoPrint com Marlin](#32-octoprint-com-marlin) — [firmware e software](instalacao/firmware-software.md)
33. [Câmera, timelapse e iluminação LED](#33-câmera-timelapse-e-iluminação-led) — [extras](instalacao/extras.md)
34. [Enclosure (gabinete) e impressão com ABS](#34-enclosure-gabinete-e-impressão-com-abs) — [extras](instalacao/extras.md)
35. [Troubleshooting por upgrade](#35-troubleshooting-por-upgrade)
36. [Checklist final](#36-checklist-final)
37. [Tabela atualizada de custos e tempo](#37-tabela-atualizada-de-custos-e-tempo)

**Arquivos auxiliares:** [Tutorial do CR Touch (manual oficial)](instalacao/cr-touch-tutorial-oficial.md) · [CR Touch (placa 4.2.2): sem Klipper e com Klipper](instalacao/cr-touch-placa-4-2-2.md) · [Mecânica e mesa](instalacao/mecanica.md) · [Hotend e extrusão](instalacao/hotend-extrusao.md) · [Eletrônica](instalacao/eletronica.md) · [Firmware e software](instalacao/firmware-software.md) · [Extras](instalacao/extras.md)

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

> 📘 **Guia detalhado** com peças, verificação, problemas e reversão: [seção 12](#12-guia-detalhado-de-mola-amarela-e-tensionadores-de-correia). Nota: a V2 de fábrica já tem tensionadores integrados; o kit serve para trocar as peças plásticas.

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

> 📘 **Para a Ender 3 V2 com placa 4.2.2 e CR Touch**, veja o passo a passo em dois caminhos (sem Klipper e com Klipper): [CR Touch na Ender 3 V2 (placa 4.2.2)](instalacao/cr-touch-placa-4-2-2.md).
>
> 📘 **Guia detalhado** (pinagem, comandos de teste, Marlin/Klipper): [seção 23](#23-bltouch-e-cr-touch-instalação-pinagem-e-testes). Flash de firmware: [seção 22](#22-flash-de-firmware-sd-bootloader-e-st-link). Nivelamento: [seção 24](#24-nivelamento-tramming-mesh-bed-leveling-g29-e-ubl). O firmware deve corresponder à **revisão da placa (4.2.2 ou 4.2.7)**.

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

> 📘 **Guias detalhados:** [seção 16 (bico e heatbreak)](#16-troca-de-bico-e-heatbreak) e [seção 17 (all-metal, Micro Swiss e kits Creality)](#17-hotend-all-metal-micro-swiss-e-kits-creality). Lembre de refazer o PID.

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

> 📘 **Guias detalhados:** [seção 19 (direct drive)](#19-direct-drive-guia-detalhado), [seção 18 (extrusora de metal)](#18-extrusora-de-metal-de-engrenagem-dupla) e [seção 14 (dual Z, recomendado com direct drive)](#14-barra-z-dupla-dual-z-e-travessa-de-rigidez).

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
| **Mensal** | Limpar com pano seco os perfis onde correm as rodas V (X, Y e Z), **sem óleo**; verificar aperto dos parafusos excêntricos das rodas V |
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

1. **Perfis V-slot (X, Y, Z):** a Ender 3 V2 **não tem hastes lisas**. Os eixos correm em perfis de alumínio sobre rodas V, e o perfil **não leva óleo nem graxa**. Limpe a pista com pano seco (ou com um pouco de álcool isopropílico, se houver sujeira) e confira se as rodas giram sem folga.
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

> 📘 **Guias detalhados (KIAUH, `printer.cfg` comentado, flash, ADXL345, macros, Sonic Pad):** [seção 28](#28-klipper-passo-a-passo-completo), [29](#29-mainsail-fluidd-e-moonraker), [30](#30-adxl345-input-shaping-pressure-advance-e-macros) e [31](#31-creality-sonic-pad). Limitação: a tela de fábrica (DWIN) não funciona nativamente com Klipper.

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
- **Bico maior (0.6mm ou 0.8mm)**: aumenta a vazão de material por segundo, mantendo boa aderência de camada em velocidades altas (ajuste altura de camada e largura de linha proporcionalmente — veja a [tabela de dimensionamento no guia de fatiamento](../05-fatiamento.md)).
- **Correias e rodas em bom estado**: rodas V com folga ou correias frouxas introduzem vibração e "wobble" que pioram exatamente o que o input shaping tenta compensar — reforça a importância da [manutenção preventiva](#8-manutenção-preventiva-e-peças-de-desgaste) antes de subir a velocidade.
- **Extrusora Direct Drive** (seção 5): ajuda no controle de retração em alta velocidade, reduzindo stringing que tende a piorar quando tudo acelera.

### Problemas comuns
- **Ringing/ghosting não desaparece:** input shaper não calibrado corretamente (frequências erradas) — sem acelerômetro, use os valores de referência da comunidade específicos para Ender 3 V2 como ponto de partida.
- **Sub-extrusão em velocidade alta:** hotend PTFE de fábrica não consegue acompanhar — praticamente exige hotend all-metal (seção 4) para velocidades acima de 80-100mm/s.
- **Impressora "trava" ou reinicia via Sonic Pad:** geralmente problema de alimentação USB ou firmware incompatível com a revisão exata da placa-mãe — confirme a versão antes de flashar.

---

# Guias de Instalação Detalhados

Estas seções (11 a 37) aprofundam os upgrades acima e adicionam novos. Os guias completos ficam em arquivos auxiliares (links em cada seção) e trazem: objetivo, custo, tempo, dificuldade, peças, ferramentas, passo a passo numerado, verificação, problemas comuns e como reverter.

> Preços em R$ são **aproximados** e variam com loja, frete, câmbio e promoções. Tempos são para quem faz pela primeira vez.
>
> ⚠️ **Segurança elétrica (vale para tudo):** desligue no interruptor **e retire da tomada** antes de abrir a impressora. A fonte tem chave seletora **110V/220V** (confira a posição antes de ligar) e **não deve ser aberta nem alterada** (alta tensão, capacitores carregados). Mexa só no lado 24 V DC, mantenha a proteção térmica ativa e não deixe a impressora aquecendo sem supervisão após alterações.

## 11. Identifique sua placa e seu kit antes de comprar

Boa parte dos problemas de upgrade vem de peça ou firmware incompatível com a **revisão da placa**.

| Item | Como identificar | Por que importa |
|---|---|---|
| **Revisão da placa** | Impressa na placa (abra a tampa da caixa): **4.2.2** ou **4.2.7** | Firmware e Klipper têm opções distintas; flash errado deixa a tela em branco |
| **Chip** | STM32F103 ou GD32F103 (clone) | Mesmo firmware na maioria dos casos; relevante ao gravar bootloader |
| **Drivers** | "Silent" (silenciosos) ou não | Vêm soldados; para TMC2209 com UART, só trocando de placa (SKR Mini E3 V3) |
| **Tela** | DWIN de fábrica (V2) | Não é suportada nativamente por Klipper; em Marlin exige firmware com suporte |
| **Suporte do carro X** | Modelo/lote do carro do hotend | Define qual suporte de sensor/direct drive/duto cabe |
| **Lote do kit** | Informado pelo vendedor/manual | Conectores e pequenos detalhes variam entre lotes |

**Regras práticas**
- Antes de comprar qualquer kit, procure o **modelo exato** (Ender 3 V2, placa 4.2.2 ou 4.2.7) na descrição e nos comentários.
- Guarde **o firmware original** e anote `M503` (e-steps, PID, offsets) antes de qualquer alteração.
- Faça **um upgrade de cada vez** e teste: se algo falhar, você sabe qual foi.
- Ordem sugerida para o pacote completo (refina a seção 6): manutenção mecânica (12, 13) → hotend/extrusão (16–19) → eletrônica/fiação (21) → sensor e firmware (22–24, 27 ou 28) → calibração (seção 7) → extras (33–34).

> Conectores e numeração de pinos variam; os guias indicam quando conferir a serigrafia da sua placa.

## 12. Guia detalhado de mola amarela e tensionadores de correia

Molas amarelas canto a canto e tensionadores X/Y. A V2 já traz tensionadores integrados; o kit troca as peças plásticas por metal. Inclui critérios de tensão da correia sem aparelho.
**Custo:** R$ 45–90 | **Tempo:** 30–60 min | **Dificuldade:** Baixa

➡️ [Guia completo](instalacao/mecanica.md#12-guia-detalhado-de-mola-amarela-e-tensionadores-de-correia)

## 13. Rodas V POM, excêntricos e folgas do eixo Z

A V2 não usa rolamentos lineares, e sim rodas V de POM. Diagnóstico de folga, ajuste do excêntrico, troca de rodas, Z wobble e porca anti-backlash.
**Custo:** R$ 25–60 | **Tempo:** 30–90 min | **Dificuldade:** Baixa-Média

➡️ [Guia completo](instalacao/mecanica.md#13-rodas-v-pom-excêntricos-e-folgas-do-eixo-z)

## 14. Barra Z dupla (dual Z) e travessa de rigidez

Segundo fuso Z, ligação em paralelo (a placa 4.2.x tem um só driver de Z), sincronismo e travessa superior.
**Custo:** R$ 140–330 | **Tempo:** 1h30–2h30 | **Dificuldade:** Média

➡️ [Guia completo](instalacao/mecanica.md#14-barra-z-dupla-dual-z-e-travessa-de-rigidez)

## 15. Superfícies de mesa e adesivos

Vidro Carborundum, vidro liso, PEI liso/texturizado em chapa magnética, adesivos (PVA, laca, fita) e ajuste de Z-offset.
**Custo:** R$ 40–220 | **Tempo:** 15–30 min | **Dificuldade:** Baixa

➡️ [Guia completo](instalacao/mecanica.md#15-superfícies-de-mesa-e-adesivos)

## 16. Troca de bico e heatbreak

Hot tighten, bico M6 MK8 e troca de heatbreak (garganta) para bimetal.
**Custo:** R$ 10–120 | **Tempo:** 20–45 min | **Dificuldade:** Baixa-Média

➡️ [Guia completo](instalacao/hotend-extrusao.md#16-troca-de-bico-e-heatbreak)

## 17. Hotend all-metal: Micro Swiss e kits Creality

Montagem do conjunto all-metal, conferência de resistência do cartucho e do termistor, PID e ajustes de retração em Bowden.
**Custo:** R$ 90–220 | **Tempo:** 45–90 min | **Dificuldade:** Média

➡️ [Guia completo](instalacao/hotend-extrusao.md#17-hotend-all-metal-micro-swiss-e-kits-creality)

## 18. Extrusora de metal de engrenagem dupla

Troca por extrusora dual-gear (estilo BMG): alinhamento da engrenagem, direção do motor e recalibração de e-steps.
**Custo:** R$ 80–180 | **Tempo:** 30–60 min | **Dificuldade:** Baixa-Média

➡️ [Guia completo](instalacao/hotend-extrusao.md#18-extrusora-de-metal-de-engrenagem-dupla)

## 19. Direct drive: guia detalhado

Variações de kit, cabos, retração curta, Linear Advance/Pressure Advance e cuidados com o peso no eixo X.
**Custo:** R$ 120–280 | **Tempo:** 1–2 h | **Dificuldade:** Média-Alta

➡️ [Guia completo](instalacao/hotend-extrusao.md#19-direct-drive-guia-detalhado)

## 20. Cooler e duto de ar, ventoinhas silenciosas

Dutos 5015 (Petsfang, Hero Me), ventoinhas de 24 V, uso de 12 V com conversor e por que a ventoinha da fonte não deve ser trocada por conta própria.
**Custo:** R$ 25–150 | **Tempo:** 30–60 min | **Dificuldade:** Baixa-Média

➡️ [Guia completo](instalacao/hotend-extrusao.md#20-cooler-e-duto-de-ar-ventoinhas-silenciosas)

## 21. Fiação, fusível, XT60 e conectores derretidos

Inspeção de terminais, ponteiras, XT60 e verificação térmica da mesa (cerca de 9 A a 24 V). Prevenção de conectores derretidos.
**Custo:** R$ 30–120 | **Tempo:** 45–120 min | **Dificuldade:** Média

➡️ [Guia completo](instalacao/eletronica.md#21-fiação-fusível-xt60-e-conectores-derretidos)

## 22. Flash de firmware: SD, bootloader e ST-Link

Gravação por SD (nome único, FAT32), diferenças 4.2.2/4.2.7 e recuperação via ST-Link/SWD (bootloader em 0x08000000, aplicativo em 0x08007000). A V2 é 32-bit: ISP AVR não se aplica.
**Custo:** R$ 0–60 | **Tempo:** 10–60 min | **Dificuldade:** Baixa a Média-Alta

➡️ [Guia completo](instalacao/eletronica.md#22-flash-de-firmware-sd-bootloader-e-st-link)

## 23. BLTouch e CR Touch: instalação, pinagem e testes

Pinagem de 5 fios (PB0 controle, PB1 sonda nas placas 4.2.x), comandos `M280`, `M401`/`M402`, `M119`, offsets e problemas comuns.
**Custo:** R$ 90–180 | **Tempo:** 1h30–2h30 | **Dificuldade:** Média

➡️ [Guia completo](instalacao/eletronica.md#23-bltouch-e-cr-touch-instalação-pinagem-e-testes)

## 24. Nivelamento: tramming, mesh bed leveling, G29 e UBL

Tramming, malha bilinear (`G29`), UBL, Z-offset e malha no Klipper.
**Custo:** R$ 0 | **Tempo:** 15–40 min | **Dificuldade:** Baixa-Média

➡️ [Guia completo](instalacao/firmware-software.md#24-nivelamento-tramming-mesh-bed-leveling-g29-e-ubl)

## 25. Sensor de filamento

Tipos de sensor, ligação e configuração em Marlin (`FILAMENT_RUNOUT_SENSOR`) e Klipper (`filament_switch_sensor`).
**Custo:** R$ 20–60 | **Tempo:** 30–60 min | **Dificuldade:** Baixa-Média

➡️ [Guia completo](instalacao/eletronica.md#25-sensor-de-filamento)

## 26. Placa SKR Mini E3 V3 passo a passo

Troca de placa, drivers TMC2209, tabela de conexões, firmware Marlin/Klipper e limitações do display DWIN.
**Custo:** R$ 250–450 | **Tempo:** 2–3 h | **Dificuldade:** Média-Alta

➡️ [Guia completo](instalacao/eletronica.md#26-placa-skr-mini-e3-v3-passo-a-passo)

## 27. Marlin customizado com VS Code e PlatformIO

Compilação do Marlin 2.1.x com BLTouch, Linear Advance, S-Curve e Junction Deviation.
**Custo:** R$ 0 | **Tempo:** 1–3 h | **Dificuldade:** Média-Alta

➡️ [Guia completo](instalacao/firmware-software.md#27-marlin-customizado-com-vs-code-e-platformio)

## 28. Klipper passo a passo completo

Raspberry Pi, KIAUH, compilação (STM32F103, bootloader 28 KiB, USART1), flash por SD, `printer.cfg` comentado e testes.
**Custo:** R$ 0–600 | **Tempo:** 2–4 h | **Dificuldade:** Média-Alta

➡️ [Guia completo](instalacao/firmware-software.md#28-klipper-passo-a-passo-completo)

## 29. Mainsail, Fluidd e Moonraker

Interface web, `moonraker.conf`, atualizações e acesso remoto seguro.
**Custo:** R$ 0 | **Tempo:** 30–60 min | **Dificuldade:** Baixa-Média

➡️ [Guia completo](instalacao/firmware-software.md#29-mainsail-fluidd-e-moonraker)

## 30. ADXL345, input shaping, pressure advance e macros

Ligação do ADXL345 ao Pi, `SHAPER_CALIBRATE`, pressure advance e macros `START_PRINT`/`END_PRINT`.
**Custo:** R$ 40–70 | **Tempo:** 1–2 h | **Dificuldade:** Média-Alta

➡️ [Guia completo](instalacao/firmware-software.md#30-adxl345-input-shaping-pressure-advance-e-macros)

## 31. Creality Sonic Pad

Klipper pronto em tablet dedicado: visão geral e limitações.
**Custo:** R$ 400–750 | **Tempo:** 1–2 h | **Dificuldade:** Média

➡️ [Guia completo](instalacao/firmware-software.md#31-creality-sonic-pad)

## 32. OctoPrint com Marlin

OctoPi, conexão serial, plugins e problemas de USB.
**Custo:** R$ 0 (Pi existente) | **Tempo:** 30–60 min | **Dificuldade:** Baixa-Média

➡️ [Guia completo](instalacao/firmware-software.md#32-octoprint-com-marlin)

## 33. Câmera, timelapse e iluminação LED

Crowsnest, moonraker-timelapse/Octolapse e LED de 24 V ou USB.
**Custo:** R$ 60–250 | **Tempo:** 1–2 h | **Dificuldade:** Baixa-Média

➡️ [Guia completo](instalacao/extras.md#33-câmera-timelapse-e-iluminação-led)

## 34. Enclosure (gabinete) e impressão com ABS

Tenda/caixa, cuidados com PLA e eletrônica, checklist de ABS.
**Custo:** R$ 100–600 | **Tempo:** 1–3 h | **Dificuldade:** Baixa-Média

➡️ [Guia completo](instalacao/extras.md#34-enclosure-gabinete-e-impressão-com-abs)


## 35. Troubleshooting por upgrade

| Upgrade | Sintoma | Causa provável | O que fazer |
|---|---|---|---|
| Mola amarela | Mesa desnivela sozinha | Folga nas rodas do eixo Y; molas sem assento | Ajustar excêntricos (13); reassentar molas |
| Tensionadores | Camadas deslocadas | Polia do motor solta; tensão fraca | Apertar parafuso da polia; retensionar |
| Rodas V | Ondulação nas paredes | Folga ou Z wobble | Excêntricos; verificar fuso/acoplador |
| Dual Z | Eixo emperra subindo | Fusos desalinhados | Afrouxar acopladores e realinhar |
| Superfície PEI | Peça arranca o PEI | Z-offset baixo; PETG sem separador | Subir Z-offset; PVA fino |
| Bico/heatbreak | Vazamento na rosca | Sem hot tighten | Reapertar a quente |
| All-metal | Entupimento (clog) | Retração longa; dissipador quente | Reduzir retração; ventoinha; cold pull |
| Extrusora de metal | Patinação | Tensão baixa; filamento úmido | Ajustar mola; secar |
| Direct drive | Ringing maior | Peso no eixo X | Dual Z; reduzir aceleração; Klipper |
| Duto 5015 | Ventoinha não gira em baixa rotação | PWM mínimo | `M106 S255` na partida |
| Fiação | Cheiro/plástico derretido | Terminal frouxo/oxidado | Desligar; ponteiras; trocar conector |
| Flash por SD | Nada acontece | Nome repetido; SD exFAT/>32 GB | Nome único; FAT32 |
| Flash por SD | Tela em branco | Revisão errada (4.2.2 x 4.2.7) | Firmware correto |
| BLTouch/CR Touch | LED vermelho piscando | Cabo invertido/pino preso | `M280 P0 S160`; revisar cabo |
| BLTouch/CR Touch | Homing Z falha | Sonda não dispara; offset | `M119`; revisar offsets |
| Sensor de filamento | Pausa sempre | Lógica invertida | Trocar LOW/HIGH ou `!` |
| SKR Mini E3 V3 | Motor vibra sem girar | Ordem das bobinas | Reordenar fios do conector |
| Marlin customizado | Erro ao compilar | `Configuration.h` de outra versão | Usar arquivos da mesma versão |
| Klipper | "Unable to open serial port" | Caminho `by-id` errado | `ls /dev/serial/by-id/*` |
| Klipper | "Timer too close" | Firmware com config errada | Recompilar (28 KiB, 8 MHz) |
| Klipper | "Lost communication" | Cabo/fonte do Pi; retroalimentação 5 V | Cabo bom; isolar 5 V |
| ADXL345 | "Invalid adxl345 id" | SPI/fiação/alimentação | Revisar pinagem; SPI ativo |
| OctoPrint | Desconecta na impressão | Cabo USB/alimentação | Cabo curto com ferrite |
| ABS | Empenamento | Corrente de ar; mesa fria | Gabinete; brim; mesa ~100 °C |

Sintomas gerais de impressão: [seção 8.4](#8-manutenção-preventiva-e-peças-de-desgaste).

## 36. Checklist final

**Mecânica**
- [ ] Parafusos do frame apertados; estrutura esquadrejada.
- [ ] Rodas V sem folga; carros deslizam suaves.
- [ ] Correias X/Y firmes e com tensão parecida.
- [ ] Molas da mesa montadas; tramming feito.
- [ ] Fuso Z limpo e lubrificado.

**Hotend e extrusão**
- [ ] Bico apertado a quente, sem vazamento.
- [ ] Ventoinha do dissipador gira; duto de ar firme.
- [ ] Tensão da extrusora correta; e-steps calibrados.

**Eletrônica**
- [ ] Terminais de potência apertados, sem marcas de calor.
- [ ] Chave 110V/220V na posição certa da sua rede.
- [ ] Fusível original mantido; proteção térmica ativa.
- [ ] Cabos de X/Y/E com folga, sem dobras agudas.

**Firmware e software**
- [ ] Firmware para a revisão correta da placa.
- [ ] `M503` / `printer.cfg` com backup.
- [ ] PID de hotend e mesa feito.
- [ ] Z-offset e malha feitos com a mesa quente.
- [ ] Klipper: input shaper e pressure advance (se aplicável).

**Impressão**
- [ ] Primeira camada de teste ok.
- [ ] Cubo de calibração: dimensões e esquadro.
- [ ] Torre de retração e teste de temperatura.
- [ ] Primeira impressão longa supervisionada.

## 37. Tabela atualizada de custos e tempo

Valores em R$ **aproximados** (variam bastante com loja, frete e câmbio); tempo para quem faz pela primeira vez.

| Seção | Upgrade | Custo (R$) | Tempo | Dificuldade | Ganho principal |
|---|---|---|---|---|---|
| 12 | Mola amarela + tensionadores | 45–90 | 30–60min | Baixa | Estabilidade e nivelamento |
| 13 | Rodas V novas + excêntricos | 25–60 | 30–90min | Baixa-Média | Menos folga e ondulação |
| 14 | Dual Z + travessa | 140–330 | 1h30–2h30 | Média | Rigidez do eixo X |
| 15 | Superfície PEI / vidro | 40–220 | 15–30min | Baixa | Aderência e remoção fácil |
| 16 | Bico / heatbreak bimetal | 10–120 | 20–45min | Baixa-Média | Manutenção; abrasivos |
| 17 | Hotend all-metal | 90–220 | 45–90min | Média | PETG/ABS/Nylon |
| 18 | Extrusora dual-gear | 80–180 | 30–60min | Baixa-Média | Tração firme |
| 19 | Direct drive | 120–280 | 1–2h | Média-Alta | Flexíveis; retração curta |
| 20 | Duto 5015 + ventoinhas silenciosas | 25–150 | 30–60min | Baixa-Média | Resfriamento; menos ruído |
| 21 | Fiação reforçada / XT60 | 30–120 | 45–120min | Média | Segurança |
| 22 | ST-Link (se precisar) | 25–60 | 30–60min | Média-Alta | Recuperar placa |
| 23 | BLTouch / CR Touch | 90–180 | 1h30–2h30 | Média | Nivelamento automático |
| 25 | Sensor de filamento | 20–60 | 30–60min | Baixa-Média | Pausa ao acabar o filamento |
| 26 | SKR Mini E3 V3 | 250–450 | 2–3h | Média-Alta | Silêncio, Klipper |
| 27 | Marlin customizado | 0 | 1–3h | Média-Alta | Linear Advance, S-Curve |
| 28–30 | Klipper (Pi) + ADXL345 | 0–670 | 2–4h + calibração | Média-Alta | Velocidade (input shaping) |
| 31 | Sonic Pad | 400–750 | 1–2h | Média | Klipper pronto |
| 32 | OctoPrint (Pi) | 0–600 | 30–60min | Baixa-Média | Controle remoto |
| 33 | Câmera + LED | 60–250 | 1–2h | Baixa-Média | Monitoramento |
| 34 | Enclosure | 100–600 | 1–3h | Baixa-Média | ABS/ASA |

**Pacotes de referência (aproximados)**

| Pacote | Itens | Custo estimado |
|---|---|---|
| Básico | 12 + 13 + 15 | R$ 110–370 |
| Prático | Básico + 17 + 23 | R$ 290–770 |
| Completo (Marlin) | Prático + 19 + 20 + 27 | R$ 435–1.200 |
| Velocidade (Klipper) | Prático + 28–30 (Pi + ADXL) | R$ 330–1.400 |

> Os pacotes não somam todos os itens; escolha apenas o que combina com o seu uso.

---

*Guia preparado para orientar upgrades da Ender 3 V2 (configuração de fábrica, meados de 2022), em ordem de prioridade custo x benefício. Sempre consulte o manual específico de cada kit adquirido, pois pequenas variações de suporte/conector podem existir entre lotes de fabricação.*
