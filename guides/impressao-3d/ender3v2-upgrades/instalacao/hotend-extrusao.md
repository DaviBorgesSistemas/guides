# Instalação — Hotend, Extrusão e Resfriamento (Ender 3 V2)

*Arquivo auxiliar do [Manual de Upgrade da Ender 3 V2](../manual-upgrade.md). Contém as seções 16 a 20: bico e heatbreak, hotend all-metal, extrusora de metal, direct drive, cooler/duto de ar e ventoinhas silenciosas.*

> Preços **aproximados** e variáveis. Tempos para quem faz pela primeira vez.

> ⚠️ **Segurança:** o hotend chega a 250 °C+ e o bloco queima a pele mesmo "só morno" (acima de 50 °C). Mexa no cartucho/termistor sempre com a impressora **desligada e fora da tomada**. Só ligue na tomada com o hotend montado, a fiação revisada e a mão longe do bloco. A fonte tem chave 110V/220V — confira a posição antes de ligar — e **não deve ser aberta**.

Navegação: [Voltar ao manual](../manual-upgrade.md) · [Mecânica e mesa](mecanica.md) · [Eletrônica](eletronica.md) · [Firmware e software](firmware-software.md) · [Extras](extras.md)

## Sumário deste arquivo

16. [Troca de bico e heatbreak](#16-troca-de-bico-e-heatbreak)
17. [Hotend all-metal: Micro Swiss e kits Creality](#17-hotend-all-metal-micro-swiss-e-kits-creality)
18. [Extrusora de metal de engrenagem dupla](#18-extrusora-de-metal-de-engrenagem-dupla)
19. [Direct drive: guia detalhado](#19-direct-drive-guia-detalhado)
20. [Cooler e duto de ar, ventoinhas silenciosas](#20-cooler-e-duto-de-ar-ventoinhas-silenciosas)

---

## 16. Troca de bico e heatbreak

**Objetivo:** trocar o bico (desgaste, diâmetro diferente, material abrasivo) e, quando necessário, o heatbreak (garganta) por um modelo bimetal/all-metal.
**Custo:** bico R$ 10–60 (latão/aço/rubi variam) · heatbreak bimetal R$ 40–120 | **Tempo:** 20–45 min | **Dificuldade:** Baixa-Média

### Peças
- Bico **M6, rosca MK8** (padrão da Ender 3 V2). Confira o comprimento: bicos "longos" mudam o Z-offset.
- Materiais: latão (PLA/PETG/ABS), aço endurecido (abrasivos; conduz menos calor que o latão, então pode pedir +5–10 °C).
- Heatbreak (garganta) compatível com o seu bloco (M6, comprimento padrão do hotend original). Para o heatbreak, veja a seção 17.

### Ferramentas
Chave de bico 7 mm (soquete) ou chave de boca 7 mm, chave/alicate para segurar o bloco (a chave de **bloco** de 14/16 mm funciona, dependendo do bloco), luvas térmicas ou pinça, "meia" de silicone (opcional), escova de latão, pano.

### Passo a passo — trocar o bico

1. Aquecer o hotend a **~230 °C**, aguardar 1–2 min para o plástico dentro do bico amolecer (isso permite a desmontagem).
2. **Desligue a impressora e retire da tomada**, mantendo o hotend quente.
3. Se tiver silicone/meia, retire; segure o **bloco aquecedor** com a chave/alicate para ele não girar (**nunca torça o bloco**: danifica o termistor e o cartucho).
4. Solte o bico com a chave 7 mm (anti-horário) e retire-o com pinça; cuide para não derramar plástico quente.
5. Limpe a rosca do bloco com a escova de latão enquanto estiver quente.
6. **Rosqueie o novo bico até encostar levemente no heatbreak, e volte ½ volta** — não aperte forte ainda (é a técnica "hot tighten").
7. Religue o aquecimento (a impressora de volta na tomada) e aqueça a ~240 °C.
8. Com o bloco travado, **aperte o bico até encostar e travar contra o heatbreak** (bico e heatbreak devem se encostar para não vazar). Faça com firmeza, não com torque excessivo (a rosca é de latão/alumínio).
9. Esfrie e faça nova checagem: bicos soltam com o ciclo térmico.
10. Ajuste Z-offset se o comprimento mudou.

### Passo a passo — trocar o heatbreak

1. Procedimento de bico + retirar o conjunto do **dissipador (heatsink)** do suporte do hotend (2 parafusos Allen).
2. Com o bloco **frio**, segure o bloco e desrosqueie o heatbreak por dentro do dissipador (a rosca fixa o heatbreak ao dissipador pelo topo, enquanto a ponta se rosca ao bloco).
3. Em hotends de fábrica da V2, o heatbreak é uma peça com **tubo PTFE interno** até o bico — esse PTFE é o limite térmico (~240 °C). O bimetal elimina esse limite.
4. Instale o heatbreak novo: **rosqueie no bloco e depois no dissipador**, mantendo o espaço para o bico encostar nele.
5. Refaça o hot tighten do bico.

### Verificação
- Sem vazamento de plástico na junção do bloco/bico em 1 impressão de teste.
- Extrusão contínua, sem estalos.

### Problemas comuns
- **Vazamento (leak) no bico:** bico não foi apertado a quente, ou não encostou no heatbreak.
- **Entupimento (clog) ao trocar para all-metal:** temperatura baixa, retração longa demais, ou ventoinha do dissipador fraca.
- **Termistor solto:** parafuso do termistor mal apertado ou vidro quebrado.

### Como reverter
Reinstale o heatbreak/bico originais (guarde).

---

## 17. Hotend all-metal: Micro Swiss e kits Creality

**Objetivo:** substituir o conjunto hotend por um modelo sem PTFE na zona quente, para temperaturas acima de ~240 °C (PETG, ABS, Nylon, PC).
**Custo:** R$ 90–220 | **Tempo:** 45–90 min | **Dificuldade:** Média

> Aprofunda a [seção 4](../manual-upgrade.md#4-prioridade-3--hotend-all-metal). **Atenção:** a V2 usa **Bowden**; em configuração Bowden, all-metal exige retração controlada e temperatura/ventilação adequadas para evitar entupimento ("heat creep") com PLA. Em geral, melhora PETG/ABS, e pode piorar PLA se mal configurado.

### Variações de kit
- **Micro Swiss** (all-metal para Ender 3/V2): conjunto com garganta de metal, bloco de latão/alumínio, e bico. É o modelo mais conhecido e usa o suporte original.
- **Kits "all-metal" Creality ou genéricos** (heatbreak de titânio/bimetal + dissipador): confira o desenho do bloco (alguns blocos têm entalhes diferentes) — é um dos principais pontos de incompatibilidade entre lotes.
- **Kits com aquecedor cerâmico 24 V:** aquecem mais rápido; o conector/fios do cartucho podem ser diferentes — prefira kits que informem compatibilidade com 4.2.2/4.2.7.

### Peças
Kit all-metal com bloco, heatbreak, bico (verifique se inclui cartucho 24 V e termistor), pasta térmica de alta temperatura (opcional), fita de Kapton para o termistor (opcional), silicone/meia (opcional), abraçadeiras.

### Ferramentas
Allen 2/2,5/3 mm, chave de bico 7 mm, chave de bloco, alicate de bico fino, multímetro.

### Passo a passo

1. **Retire a impressora da tomada.** Esvazie o filamento (descarregue o filamento antes de desmontar: aqueça, retraia e puxe).
2. **Remova o duto de ar e o ventilador do dissipador:** parafusos do duto (Allen 2,5) e conector do ventilador.
3. **Retire a ventoinha do dissipador** e **o dissipador** do suporte (2 parafusos).
4. **Desconecte o cartucho e o termistor**: afrouxe o parafuso Allen do cartucho e o parafuso do termistor. Tire o cartucho puxando de leve e **sem puxar o fio**. Para desconectar os fios da placa, siga os conectores (o termistor é um conector de 2 pinos; o aquecedor tem dois fios com terminais de parafuso na placa, ou conector).
5. **Desmonte o conjunto antigo:** com o bloco quente (~60 °C não deve doer; use luvas) ou frio com cuidado, retire o bico e o heatbreak. Compare o heatbreak antigo com o novo (comprimento e rosca).
6. **Monte o novo conjunto:**
   - Passe pasta térmica (fina) na rosca do heatbreak apenas **na rosca do dissipador** (não na zona quente). Opcional.
   - Rosqueie o **heatbreak no dissipador até o fim**, e então no **bloco**, deixando-o encostado.
   - Rosqueie o bico no bloco, voltando ½ volta (hot tighten depois).
7. **Cartucho e termistor:**
   - Insira o cartucho no bloco, aperte o parafuso lateral (sem esmagar).
   - Insira o termistor (vidro) no furo, com o fio enrolado na pinça; prenda o parafuso (cuidado: o bulbo de vidro quebra). Use fita Kapton para reforçar se a sua revisão pedir.
8. **Reinstale o dissipador no suporte**, ventoinha e duto (verifique se a ventoinha sopra no dissipador e não no bloco).
9. **Verifique a resistência (multímetro, impressora desligada):**
   - Cartucho 24 V/40 W: ~14 Ω (valor aproximado).
   - Termistor 100 kΩ a ~25 °C: algumas dezenas a poucos MΩ conforme a temperatura (valor nominal 100 kΩ a 25 °C).
10. **Ligue e teste:** aqueça a 200 °C e observe a curva de temperatura (a subida deve ser contínua; oscilar muito é normal antes do PID).
11. **Hot tighten:** a 240 °C, com o bloco travado, aperte o bico contra o heatbreak.
12. **PID:** `M303 E0 S215 C8 U1` e salve com `M500`. Em Klipper: `PID_CALIBRATE HEATER=extruder TARGET=215` seguido de `SAVE_CONFIG`.
13. **Ajuste o fatiador** (capítulo [Fatiamento — Conceitos](../../05-fatiamento.md) e o guia do seu slicer no [Apêndice](../../apendice-slicers/README.md)): retração Bowden com all-metal ~4–6 mm a 35–45 mm/s; PLA a 200–210 °C; PETG 235–245 °C; ABS 240–255 °C.

### Verificação
- Aquece sem oscilar fora do alvo ±2 °C depois do PID.
- Imprime um cubo de PETG a 240 °C sem entupir.
- Não vaza na junção bico/heatbreak.

### Problemas comuns
- **Entupimento no meio da impressão:** temperatura do dissipador alta (ventoinha ruim), retração longa, ou filamento úmido. Faça um "cold pull" para limpar.
- **MINTEMP/MAXTEMP:** termistor desencaixado ou fio rompido.
- **Thermal runaway no Marlin:** cartucho ou termistor soltos; **não desative** a proteção térmica.
- **Gotejamento:** hot tighten insuficiente.

### Como reverter
Volte o conjunto original (heatbreak com PTFE, bloco e bico). Refaça o PID.

---

## 18. Extrusora de metal de engrenagem dupla

**Objetivo:** tração mais firme no filamento (engrenagem dupla, estilo BMG), útil para PETG, TPU duro e retrações precisas.
**Custo:** R$ 80–180 | **Tempo:** 30–60 min | **Dificuldade:** Baixa-Média

> A V2 de fábrica já vem com extrusora de **engrenagem simples** e alavanca (em alumínio no modelo atual). A versão dual-gear dá mais tração e menos deslizamento, mas não faz milagre em filamento úmido.

### Peças
Kit extrusora dual-gear Bowden (BMG-clone ou kit da Creality), tubo PTFE de 4 mm de diâmetro externo (se for trocar), conectores pneumáticos (PC4-M6 se faltar).

### Passo a passo

1. Desligue e retire da tomada.
2. Descarregue o filamento (aqueça o bico, retraia manualmente).
3. Remova o tubo PTFE da extrusora (pressione o anel do conector e puxe).
4. Desparafuse a extrusora original do suporte (mantenha o motor).
5. Retire a engrenagem original do eixo do motor (parafuso de trava com Allen); anote a distância/altura da engrenagem.
6. Instale o novo conjunto: a engrenagem do kit fica no eixo do motor — **alinhe a engrenagem motriz com o canal do filamento** (alinhamento é crítico) e aperte seu parafuso sobre a parte plana do eixo.
7. Monte o corpo da extrusora no motor (parafusos M3 do kit).
8. Reconecte o tubo PTFE e o filamento. Ajuste a mola de tensão (nem muito apertada: esmaga o filamento; nem solta: patina).
9. **Direção do motor:** se o filamento for expulso ao carregar, inverta o sentido (Marlin: `INVERT_E0_DIR` em `Configuration.h`; ou inverta o conector do motor; Klipper: `dir_pin` com `!`).
10. **Recalibre os e-steps** (veja [seção 7 do manual](../manual-upgrade.md#7-calibração-pós-upgrade-obrigatória)). Extrusoras dual-gear tipo BMG têm relação de transmissão ~3:1 e e-steps ~415 (valor de referência, **sempre calibre**); a de fábrica usa ~93.

### Verificação
- Teste de extrusão de 100 mm: sai 100 mm ±1.
- Filamento não patina nem é esmagado (marcas rasas da engrenagem).

### Problemas comuns
- Filamento patina: tensão baixa, filamento úmido, bico entupido.
- Marcas profundas no filamento: tensão alta demais.
- Alinhamento errado: sai "fiozinho" raspando.

### Como reverter
Reinstale a extrusora original e e-steps anteriores (anote-os antes: `M503`).

---

## 19. Direct drive: guia detalhado

**Objetivo:** posicionar a extrusora junto ao hotend; retração curta e controle de flexíveis.
**Custo:** R$ 120–280 | **Tempo:** 1–2 h | **Dificuldade:** Média-Alta

> Aprofunda a [seção 5](../manual-upgrade.md#5-prioridade-4--extrusora-direct-drive).

### Variações
- **Kits com bracket (suporte) para o carro X da V2:** montagem mais simples. Alguns kits integram hotend all-metal e duto.
- **Direct drive impresso em 3D (ex.: projetos de comunidade):** exigem imprimir em material resistente ao calor (PETG/ABS/ASA) em outra máquina, ou comprar a peça.
- **Extrusora compacta (ex.: Creality Sprite, BMG-style, Orbiter):** menos peso = menos vibração; confira a compatibilidade (e a fixação do carro X).

> **Peso:** a V2 pode ter sag no eixo X com motor no carro — considere o [dual Z](mecanica.md#14-barra-z-dupla-dual-z-e-travessa-de-rigidez).

### Peças
Kit direct drive com suporte, motor NEMA 17 (reuse o atual, ou 1 motor "pancake" mais leve), cabo de extensão do motor, abraçadeiras e malha/espiral do chicote, tubo PTFE curto (se o kit tiver), duto de ar compatível.

### Passo a passo

1. Desligue e retire da tomada.
2. Remova a extrusora Bowden antiga e o tubo PTFE do hotend.
3. Retire o motor do extrusor do suporte do eixo X/da estrutura e **desligue-o do conector da placa** (puxando pelo conector, não pelo fio).
4. Remova o carro do hotend (placa do carro X) ou o suporte do hotend, conforme o kit.
5. **Monte o motor e a extrusora** ao suporte do kit (ordem do manual do kit). Alinhe a engrenagem motriz com o canal do filamento.
6. Instale o hotend no novo suporte (garanta que o ventilador do dissipador tenha ar livre).
7. Fixe o conjunto ao carro X e confirme a ausência de folga (excêntricos, seção 13).
8. **Cabos:**
   - Passe o cabo do motor junto ao chicote do hotend com espiral/abraçadeira; **deixe folga suficiente** para o eixo X e Y percorrerem todo o curso sem esticar.
   - Se o cabo original for curto, use uma **extensão de cabo de motor** (4 fios, conector XH 2.54 de 4 pinos). Mantenha a ordem dos fios.
9. **Filamento:** o PTFE entre o carretel e o direct drive deve ser curto e sem curvas fechadas; um guia (porta-carretel acima do eixo X) ajuda.
10. **Firmware/e-steps:** calibrar e-steps (se trocou por dual-gear).
11. **Fatiador:** retração de **0,5–1,5 mm** a 25–40 mm/s (valor inicial; refine com torre de retração). Em Marlin com Linear Advance, K inicial ~0.02–0.10 para direct drive (veja a seção [27](firmware-software.md#27-marlin-customizado-com-vs-code-e-platformio)); em Klipper, pressure advance inicial ~0.03–0.07.
12. Refaça o Z-offset (a posição do bico mudou) e o nivelamento.

### Verificação
- O carro X se move livremente em toda a largura sem esticar o chicote.
- Retração não gera fios; o filamento flexível passa sem enrolar.

### Problemas comuns
- Vibrações/ghosting maiores: peso extra; reduzir aceleração ou usar Klipper com input shaping.
- Filamento enroscando entre a engrenagem e o bico: tensão da extrusora alta, ou o curso do filamento mal alinhado.
- Superaquecimento da extrusora: motor próximo ao hotend; use duto/ventilação.

### Como reverter
Retorne ao Bowden original, reconecte o motor e o tubo; e-steps e retrações originais.

---

## 20. Cooler e duto de ar, ventoinhas silenciosas

**Objetivo:** melhorar o resfriamento da peça (pontes, overhangs) e reduzir ruído.
**Custo:** R$ 25–150 | **Tempo:** 30–60 min | **Dificuldade:** Baixa-Média

### Parte A — Duto de ar com ventoinha 5015

Exemplos populares: **Petsfang**, **Hero Me** (versões para Ender 3 / V2) e duto de ventilador 5015 de projetos de comunidade. Eles usam um **ventilador blower 5015** (50 × 15 mm) em vez do 4010 axial de fábrica.

> ⚠️ **Tensão:** compre o ventilador **5015 de 24 V** (a V2 usa 24 V). Ventilador de **12 V ligado no 24 V queima**. Se o seu for de 12 V, use conversor DC-DC (step-down) — não ligue direto.

#### Peças
Ventilador 5015 de 24 V, duto (impresso em PETG/ABS/ASA; **PLA deforma** perto do hotend), parafusos M3 (e porcas/insertos), abraçadeiras.

#### Passo a passo
1. Imprima o duto em PETG/ABS/ASA **antes** de desmontar o duto atual (para não ficar sem impressora).
2. Desligue e retire da tomada. Retire o duto/ventilador de fábrica.
3. Fixe o 5015 ao duto, depois o conjunto ao suporte do hotend conforme o design (**siga o manual do projeto escolhido**; cada um tem posição diferente do sensor e do bico).
4. Passe o cabo do ventilador ao longo do chicote, com folga.
5. **Conecte no conector de ventilador de peça** (FAN da placa). O conector tem polaridade: confira com a marcação (+/−).
6. **Teste:** `M106 S255` (liga o ventilador de peça a 100%), `M107` (desliga).
7. **Ajuste do BLTouch/CR Touch:** muitas combinações exigem novo offset (`NOZZLE_TO_PROBE_OFFSET`/`z_offset`) e checagem de que o sensor não bate no duto.
8. Ajuste o fatiador: ventilador a 100% em PLA após a primeira camada; PETG 30–60%; ABS 0–20%.

#### Verificação
- Ar sai de forma uniforme em torno do bico, sem recirculação no bloco.
- Imprima uma torre de overhang: melhora em ângulos acima de 50°.

#### Problemas comuns
- Ventilador não gira em baixas rotações: PWM com limite mínimo (use `M106 S255` de partida em Marlin; em Klipper, `kick_start_time`).
- Duto derrete: material ou fluxo de ar insuficiente; use ASA/ABS.
- Bico/duto raspam a peça: o duto está baixo; ajuste a altura.

#### Reverter
Reinstale duto e 4010 originais.

### Parte B — Ventoinhas silenciosas

A V2 tem: **ventoinha do dissipador do hotend** (4010, sempre ligada), **ventoinha de peça** (4010), **ventoinha da placa-mãe** (na caixa da placa) e **ventoinha da fonte** (dentro da fonte).

| Ventoinha | Troca | Observação |
|---|---|---|
| Dissipador do hotend | Fácil | Substitua por 4010 de 24 V mais silencioso (rolamentos hidráulicos/FDB). Não reduza demais a vazão. |
| Peça | Fácil | Idem; ou use o 5015 da parte A. |
| Placa-mãe | Fácil | Mantenha ventilação; drivers esquentam. |
| Fonte | **Não faça** | Exige abrir a fonte (alta tensão). Prefira uma fonte com ventoinha silenciosa de fábrica ou um técnico. |

#### Passo a passo (troca de ventoinha 24 V)
1. Desligue e retire da tomada.
2. Retire o ventilador e desconecte-o.
3. Instale o novo na **mesma direção de fluxo** (a seta na lateral indica o fluxo).
4. Conecte à mesma saída (cuidado com polaridade).
5. Ligue e confira.

#### Ventoinhas de 12 V (ex.: Noctua) em sistema de 24 V
- Use **conversor DC-DC step-down de 24 V → 12 V**, ajustado com multímetro **antes** de ligar os ventiladores.
- Alimente o conversor com uma saída de ventilador **sempre ligada de 24 V** (por exemplo, a do dissipador do hotend) e ligue o ventilador de 12 V na saída do conversor.
- Para o ventilador da peça (controlado por PWM da placa), **não use** conversor em linha: o PWM de 24 V comuta a alimentação e o conversor tem partida lenta — prefira ventilador de 24 V.

#### Problemas comuns
- Ventilador não gira: polaridade invertida ou tensão incorreta.
- Hotend esquenta demais com ventilador silencioso: vazão menor, cuidado com PLA (heat creep).

### Parte C — Drivers silenciosos (TMC2209)

Os drivers de motor da placa **Silent** 4.2.2/4.2.7 já são silenciosos em modo stand-alone (TMC2208/2225), então o ruído restante vem das ventoinhas e da mecânica. Os drivers vêm **soldados**; para TMC2209 (modo UART, stealthChop, StallGuard) é necessário trocar de placa (veja a seção [26](eletronica.md#26-placa-skr-mini-e3-v3-passo-a-passo)). Se a sua placa for uma 4.2.x **sem** o "Silent" (drivers A4988/similares, mais barulhentos), a atualização de placa Silent ou SKR resolve.
