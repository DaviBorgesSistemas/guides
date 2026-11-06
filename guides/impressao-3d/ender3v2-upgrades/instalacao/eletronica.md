# Instalação — Eletrônica, Fiação e Placa (Ender 3 V2)

*Arquivo auxiliar do [Manual de Upgrade da Ender 3 V2](../manual-upgrade.md). Contém as seções 21, 22, 23, 25 e 26: fiação/fusível/conectores, flash de firmware (SD e bootloader/ST-Link), BLTouch/CR Touch com pinagem, sensor de filamento e placa SKR Mini E3 V3. (As seções 24 e 27–32 estão em [Firmware e software](firmware-software.md).)*

> Preços **aproximados** e variáveis. Pinos e conectores variam com a **revisão da placa**: sempre confirme com a serigrafia da sua placa e com o manual do kit.

> ⚠️ **SEGURANÇA ELÉTRICA (leia antes de qualquer guia deste arquivo)**
> - Desligue no interruptor **e retire o plugue da tomada** antes de abrir a tampa da placa ou mexer em qualquer fio.
> - A fonte possui **chave seletora 110 V / 220 V**: confira que está na posição da sua rede **antes** de ligar (posição errada em 220 V → 110 V queima a fonte; o contrário, a impressora não liga direito).
> - **Não abra a fonte de alimentação** nem mexa nas ligações de entrada AC (L, N, terra): há alta tensão e capacitores que seguram carga. Todos os guias aqui mexem só no lado **24 V DC**.
> - Cabos de 24 V DC também podem causar curto, faíscas e incêndio (a mesa consome ~9 A). Nunca teste com fios soltos nem deixe uma ponta de cobre exposta.
> - Não aqueça nem deixe a impressora ligada sem supervisão depois de mexer na fiação; se algo esquentar, desligue e retire da tomada.
> - Mantenha a **proteção térmica** (Thermal Runaway) ativa no firmware.

Navegação: [Voltar ao manual](../manual-upgrade.md) · [Mecânica e mesa](mecanica.md) · [Hotend e extrusão](hotend-extrusao.md) · [Firmware e software](firmware-software.md) · [Extras](extras.md)

## Sumário deste arquivo

21. [Fiação, fusível, XT60 e conectores derretidos](#21-fiação-fusível-xt60-e-conectores-derretidos)
22. [Flash de firmware: SD, bootloader e ST-Link](#22-flash-de-firmware-sd-bootloader-e-st-link)
23. [BLTouch e CR Touch: instalação, pinagem e testes](#23-bltouch-e-cr-touch-instalação-pinagem-e-testes)
25. [Sensor de filamento](#25-sensor-de-filamento)
26. [Placa SKR Mini E3 V3 passo a passo](#26-placa-skr-mini-e3-v3-passo-a-passo)

---

## 21. Fiação, fusível, XT60 e conectores derretidos

**Objetivo:** revisar e reforçar a fiação de potência (24 V), prevenindo o problema mais perigoso da Ender 3: conectores que esquentam e derretem.
**Custo:** R$ 30–120 | **Tempo:** 45–120 min | **Dificuldade:** Média (exige solda e crimpagem para algumas partes)

### Por que isso acontece
- A mesa consome ~220 W a 24 V = **cerca de 9 A**. Um contato com resistência alta (parafuso frouxo, fio mal prensado, oxidação) esquenta, derrete o plástico e pode causar incêndio.
- O hotend (40 W, ~1,7 A) esquenta menos, mas fio rompido internamente gera erro de temperatura e aquecimento descontrolado.
- Pontos críticos: **terminais de parafuso da placa (saída da mesa e do hotend)**, **conector da mesa** e **terminais da fonte** (V+ / V−).

### Peças e ferramentas
- **Ponteiras (terminais tubulares/ferrules)** para fios de 1,5–2,5 mm² e alicate de crimpar; ou terminais de garfo.
- Fio de silicone **14–16 AWG** para a mesa; **18 AWG** é suficiente para o hotend.
- **Conectores XT60** (par macho/fêmea) se for trocar o conector da mesa (opcional).
- Termo-retrátil, ferro de solda 60 W+, estanho, multímetro, chave de fenda pequena, abraçadeiras, fita Kapton.
- Opcional: mecanismo de **fusível**. Pontos de referência abaixo.

### Passo a passo — inspeção e reaperto
1. Desligue e retire da tomada. Aguarde 5 minutos.
2. Abra a tampa da caixa da placa (parafusos Phillips).
3. **Fotografe a fiação** antes de mexer (ordem dos fios nos terminais).
4. Inspecione terminais: procure **plástico escurecido, derretido, cheiro de queimado, fio oxidado/escurecido, terminais frouxos**.
5. Reaperte (com a chave de fenda, firme, sem espanar) os parafusos dos terminais **V+/V−** (entrada de potência da placa), **HOT-BED** e **HEATER**.
6. Puxe suavemente cada fio: nenhum deve sair.
7. Troque fios cuja ponta esteja escurecida, usando ponteira nova.
8. No **conector da mesa**, verifique os pontos de contato (se houver plug). Se estiver escurecido, substitua o conector.

### Passo a passo — ponteiras (ferrules)
1. Corte e descasque ~8 mm do fio (fio sem estrelinhas/pontas soltas).
2. Insira a ponteira do tamanho certo e **crimpe** com alicate apropriado.
3. Instale no terminal e aperte; faça o teste de puxão.

### Passo a passo — XT60 na mesa (opcional)
1. Corte o plug original, mantendo os fios.
2. Solde os fios ao XT60 (**macho/fêmea** conforme a polaridade que escolher e mantenha padrão: **positivo no lado marcado "+"** do XT60). Use termo-retrátil em cada fio individual.
3. Estenda o fio com 14–16 AWG até o plug.
4. Teste de continuidade e curto (multímetro): continuidade em cada fio separadamente; **sem continuidade entre + e −**.
5. Anote a polaridade e mantenha igual nos dois lados.

> A polaridade da saída da mesa **não importa para o aquecedor** (resistivo), mas importa para o termistor e para outras cargas. Mesmo assim, padronize.

### Fusível e proteção
- A placa original tem **fusível** na entrada (de vidro ou lâmina). Confira o valor impresso na própria placa/fusível e **nunca substitua por um de amperagem maior**. Se o fusível queimar, procure a causa (curto no hotend, mesa, ventilador).
- Se for adicionar cargas extras (LEDs, Raspberry Pi via conversor), use **fusível individual** próprio (inline) e fio adequado.

### Diagrama de potência (esquemático simplificado)

```
        (AC 110/220V) ──> [FONTE 24V]  (não abrir)
                           V+   V−
                            │    │
                   (terminais/ferrules apertados)
                            │    │
                            ▼    ▼
                    ┌───────────────────┐
                    │  PLACA-MÃE 4.2.x   │
                    │   (entrada 24V)    │
                    └───┬───┬───┬───┬───┘
                        │   │   │   │
            HOT-BED ────┘   │   │   └──── motores, ventiladores
            (~9A)           │   │         (24V)
                       HEATER   └──── (ver cada seção)
                       (~1,7A)
```

### Verificação
- Com a impressora ligada e **a mesa em 60 °C por 10 minutos**, desligue e retire da tomada: toque (com cuidado) nos terminais e no conector; **não devem estar mais que mornos**.
- Use câmera térmica ou termômetro infravermelho, se tiver.

### Problemas comuns
- Cheiro de queimado/plástico amolecido: desligue imediatamente, retire da tomada e inspecione antes de reutilizar.
- Erros de temperatura intermitentes: fio do hotend/termistor partido internamente.
- Fusível queima ao ligar: curto no hotend ou mesa.

### Como reverter
Reinstale conectores e fiação originais ou reponha com a mesma bitola.

---

## 22. Flash de firmware: SD, bootloader e ST-Link

**Objetivo:** instalar firmware Marlin (pronto ou customizado) ou preparar a placa para Klipper; recuperar uma placa sem bootloader.
**Custo:** R$ 0 (SD) ou R$ 25–60 (ST-Link V2) | **Tempo:** 10–15 min (SD) / 30–60 min (ST-Link) | **Dificuldade:** Baixa (SD) / Média-Alta (ST-Link)

### Identifique sua placa e o chip

| Placa | Chip principal | Observação |
|---|---|---|
| **Creality 4.2.2** | STM32F103RET6 ou **GD32F103** (clone chinês) | Versão mais comum nas V2 |
| **Creality 4.2.7** | STM32F103RET6 ou **GD32F103** | Versão mais nova; mesma família de firmware, **placa diferente no Marlin** |
| **BTT SKR Mini E3 V3** | STM32G0B1RET6 | Ver seção 26 |

- A revisão está **impressa na placa** (ex.: "CR-4.2.2", "V4.2.7"). Abra a tampa da caixa para ler.
- **Firmware de 4.2.2 não funciona em 4.2.7 (e vice-versa)**: tela em branco, motores sem resposta ou **tela travada no logo**. Os pinos mudam.
- GD32F103 usa o mesmo arquivo do STM32F103RE; mas algumas versões antigas de firmware exigiam compilação "GD32".
- A **V2 de fábrica NÃO é 8-bit**: não usa AVR (Atmega1284). Gravadores AVR (USBasp, Arduino ISP) valem para placas 8-bit (Melzi/1.1.x de modelos antigos como a Ender 3 original) — **não** se aplicam à V2.

### Método 1 — Flash via cartão SD (o normal)

Placas Creality 4.2.x já trazem bootloader que lê o arquivo do SD na inicialização.

**Peças:** cartão microSD de **4–32 GB**, formatado em **FAT32**, **tamanho de alocação 4096 bytes**, e adaptador.

1. **Baixe o firmware** correto para sua **placa** (4.2.2 ou 4.2.7) e seu **kit** (BLTouch, CR Touch, direct drive...). Para Marlin customizado, veja a seção [27](firmware-software.md#27-marlin-customizado-com-vs-code-e-platformio).
2. **Nome do arquivo único a cada flash:** o bootloader **ignora um arquivo com o mesmo nome do último gravado**. Use nomes como `E3V2_BLT_001.bin`, `E3V2_BLT_002.bin` (sem espaços; use letras/números e extensão `.bin` minúscula). **Um só arquivo `.bin` no cartão.**
3. Cartão formatado, **somente o arquivo `.bin`** na raiz (sem pasta).
4. **Desligue** a impressora, insira o cartão e **ligue**.
5. Aguarde ~15–30 s: a tela fica preta/azul por um instante, e então liga com o firmware novo (a versão aparece no menu **Info**).
6. Retire o cartão. Se a impressora travar no logo, reinicie.
7. **Reinicialize as configurações:** `M502` + `M500` (ou **Controle > Restaurar Padrões** + **Salvar**) para garantir valores coerentes com o firmware novo.
8. Verifique `M115` (informações do firmware).

**Problemas comuns do flash por SD**
- *Nada acontece, o firmware antigo continua:* nome repetido, cartão fora do padrão (formato exFAT, >32 GB), ou arquivo não está na raiz. Formate de novo, renomeie.
- *Formatação rápida:* um guia de instalação do CR Touch na Ender 3 V2 (post no fórum da DigiKey) avisa para **não usar formatação rápida**: faça a formatação **completa**, senão a atualização pode não iniciar.

> **Firmware do display (Ender 3 V2):** a tela DWIN tem firmware **separado** do da placa-mãe. O mesmo guia da DigiKey descreve duas atualizações por SD: a do **display** (remover a tela, abri-la, inserir o cartão no slot dela e ligar) e a da **placa-mãe** (cartão no slot da placa). Os arquivos e vídeos vêm do site oficial de downloads da Creality. Use sempre a versão do display compatível com o firmware da placa que você vai gravar, e descubra a versão da placa antes (ela aparece escrita na placa-mãe). Esta informação veio de um único post; confirme o procedimento no manual do seu kit.
- *Tela preta:* firmware da **revisão errada** (4.2.2 vs 4.2.7) ou GD32 incompatível.
- *Tela em branco com motores ok:* tela/display incompatível com o firmware (V2 usa display DWIN: o firmware precisa dar suporte ao DWIN; firmware "padrão Marlin" sem DWIN/UI não mostra nada).

### Método 2 — Gravar bootloader / recuperar a placa via ST-Link (SWD)

Use se: a placa **não tem bootloader** (nova, sem programa, firmware apagado, ou "brickada"), o SD não funciona de jeito nenhum, ou você precisa instalar o bootloader do Klipper/Marlin.

**Peças:** ST-Link V2 (original ou clone), 4 fios Dupont fêmea-fêmea, software **STM32CubeProgrammer** (ST), arquivo do **bootloader** para sua placa e o **firmware** (`.bin`).

> ⚠️ **Antes de tudo:** desligue da tomada. Conecte os fios com a placa **desenergizada**. Alimente a placa pela fonte da impressora (24 V) **ou** pelo USB do ST-Link (3,3 V) — **não** os dois ao mesmo tempo (conecte apenas o fio de GND, SWDIO e SWCLK, **sem** o de 3,3 V, se a placa estiver ligada na tomada).

#### Pinagem SWD (ST-Link ⇄ placa)

```
ST-Link V2             Placa 4.2.x (pads/furos SWD próximos ao chip)
─────────              ─────────────────────────────────────────────
SWDIO   ───────────────>  SWDIO
SWCLK   ───────────────>  SWCLK
GND     ───────────────>  GND
3,3V    ─ ─ ─ ─ ─ ─ ─ ─>  3V3   (só se a placa estiver SEM 24V)
RST     ─ ─ ─ ─ ─ ─ ─ ─>  NRST  (opcional)
```

- Os furos/pads SWD ficam perto do microcontrolador; **nem todas as revisões têm serigrafia** nitidamente impressa. Procure uma foto da **sua** revisão de placa ou o esquemático do fabricante.
- O ST-Link pode precisar de **ferro de solda** (pinos soldados nos furos) ou clipes de teste.

#### Passo a passo no STM32CubeProgrammer
1. Instale o STM32CubeProgrammer e os drivers do ST-Link.
2. Conecte o ST-Link ao PC e à placa (fiação acima).
3. No programa, selecione **ST-LINK** e **SWD**, clique em **Connect**.
4. Se a placa estiver com **proteção de leitura (RDP)** ativada (comum em GD32 de fábrica), o programa mostra o aviso: remover a proteção **apaga o chip inteiro** (firmware e bootloader).
5. Em **Erasing & Programming**, abra o arquivo do **bootloader** e programe no endereço **`0x08000000`**.
6. Programe o **firmware** (Marlin/Klipper) no endereço do aplicativo: **`0x08007000`** (bootloader de 28 KiB, usado nas placas Creality 4.2.x). Se o seu arquivo já inclui bootloader + firmware (imagem completa), grave em `0x08000000`.
7. Clique em **Start Programming** e depois **Disconnect**.
8. Remova o ST-Link e ligue a impressora normalmente.

> O bootloader da Creality e o firmware devem ser de **fontes confiáveis** (repositório oficial do Klipper/Marlin, ou arquivos indicados pelo fabricante). Gravar bootloader errado pode deixar a placa sem boot (nesse caso, o ST-Link é o único caminho de volta).

**Problemas comuns do ST-Link**
- *"No target connected":* fiação, GND faltando, placa sem energia, SWD conectado a pad errado.
- *Falha ao gravar:* proteção de leitura ativa; remova no programa (apaga o chip).
- *Placa fica em branco após gravar:* endereço errado (o aplicativo deve ficar em `0x08007000` com o bootloader Creality de 28 KiB).

### Como reverter
Flash do firmware original (Creality, para sua revisão) pelo SD; ou restaure bootloader + firmware via ST-Link.

---

## 23. BLTouch e CR Touch: instalação, pinagem e testes

**Objetivo:** nivelamento automático (mapa da mesa) e homing em Z pelo sensor.
**Custo:** R$ 90–180 | **Tempo:** 1h30–2h30 | **Dificuldade:** Média

> Aprofunda a [seção 3](../manual-upgrade.md#3-prioridade-2--nivelamento-automático-bltouch--cr-touch). O **CR Touch** é eletricamente equivalente ao BLTouch (mesmo controle de pino/servo e saída de sinal); as diferenças são o formato, o conector e o suporte.

### Variações
- **BLTouch original (Antclabs) vs clones (3D Touch, BLT genéricos):** funcionam, mas clones têm tolerância e qualidade variáveis; alguns têm mais falhas.
- **CR Touch (Creality):** acompanha o cabo com plugue de 5 pinos para as placas 4.2.x (confira que o plugue do kit corresponde ao conector da sua revisão: algumas versões do CR Touch vêm com cabo de 5 pinos, outras com conectores separados de 3 e 2 pinos).
- **Placa 4.2.2 e 4.2.7:** ambas têm conector de 5 pinos para BLTouch/CR Touch no firmware, usando pinos **PB0 (controle do servo)** e **PB1 (sinal de toque/probe)**. Em placas sem esse conector, use o Z-stop (**não recomendado para iniciantes**).
- **Suporte:** o suporte do sensor varia com o duto de ar, hotend e extrusora. Confira a compatibilidade (muitos kits vendem suporte específico).

### Peças
BLTouch/CR Touch com cabo, suporte compatível, parafusos M3/M2.5 conforme o kit, abraçadeiras, malha para cabo.

### Pinagem do sensor

O BLTouch tem **5 fios**: três do servo/controle (o conector maior) e dois do sinal (conector menor):

| Fio | Cor (típica) | Função |
|---|---|---|
| 1 | Marrom | GND (terra do servo) |
| 2 | Vermelho | +5 V |
| 3 | Laranja | Controle (entrada, PWM: comanda o pino) |
| 4 | Preto | GND (terra do sinal) |
| 5 | Branco | Sinal Z-min (saída: sinaliza o toque) |

```
 BLTouch / CR Touch                        Placa 4.2.x (conector BLTouch, 5 pinos)
 ┌────────────────┐
 │ Marrom  (GND)  │ ───────────────────────  GND
 │ Vermelho (+5V) │ ───────────────────────  +5V
 │ Laranja (CTRL) │ ───────────────────────  PB0  (SERVO / controle)
 │ Preto   (GND)  │ ───────────────────────  GND
 │ Branco  (SIG)  │ ───────────────────────  PB1  (Z-probe / sinal)
 └────────────────┘
```

#### Pinagem do CR Touch (cabo de 5 fios) e serigrafia da placa

O CR Touch tem a **mesma lógica** do BLTouch (3 fios de controle e 2 de sinal), mas num **cabo único com plugue de 5 pinos**. **As cores dos fios não são uma referência confiável:** fontes diferentes descrevem cores diferentes para o mesmo cabo, e a imagem do manual oficial mostra fios branco, preto, amarelo, vermelho e azul **sem dizer a função de cada um**. Por isso este guia **não traz tabela de cores**.

O que se confirma, para a placa **4.2.2**:

- O conector de 5 pinos da placa tem a serigrafia **`G V IN G OUT`** da esquerda para a direita (comunidade, duas fontes).
- `IN` é o pino de **controle do servo** (`PB0`) e `OUT` é o **sinal de toque** (`PB1`). Os pinos vêm dos arquivos oficiais do Marlin; a ligação com as palavras `IN`/`OUT` segue o arquivo oficial do Klipper da 4.2.7.
- Use o **cabo do kit** e **nunca force** o plugue. Não achei confirmação oficial de que ele seja chaveado (de encaixe único); se não entrar com folga, pare e confira a orientação pela serigrafia.
- **Placas de outros fabricantes** (por exemplo, BigTreeTech SKR com conectores separados de 3 e 2 pinos): não ligue por cor. Confira a função de cada fio no sensor e a função de cada pino na documentação **da placa** antes de energizar.

O procedimento completo (checagens antes de ligar, o que observar no primeiro uso) e os dois caminhos de firmware estão em **[CR Touch na Ender 3 V2 (placa 4.2.2)](cr-touch-placa-4-2-2.md)**.

![Ilustração mostrando a serigrafia G V IN G OUT da placa Creality; as cores desenhadas dos fios NÃO devem ser usadas como referência](img/cr-touch-pinagem.jpg)

*Ilustração publicada por um usuário no Reddit (r/Creality). O desenho de base é o mesmo que aparece no material de divulgação do produto, então as cores dos fios são **ilustrativas**. Aproveite só a serigrafia da placa (G V IN G OUT); as cores **não valem como referência** e não coincidem com as do desenho do manual.*

> ⚠️ Inverter alimentação (+5 V e GND) pode **queimar o sensor ou a placa**. Se tiver multímetro, antes de ligar confirme, com a impressora desligada, que os dois pinos `G` do conector da placa têm continuidade com o terra da fonte.

> A **ordem física** dos pinos no conector da placa varia entre revisões; o plugue costuma ser projetado para um só sentido (não confirmado oficialmente). Use o cabo do kit e **olhe a serigrafia da placa** (marcações como `GND`, `5V`, `IN`/`OUT`). **Não force o plugue ao contrário.** Inverter alimentação (5 V/GND) pode **queimar o sensor**.

### Passo a passo

1. **Desligue da tomada.**
2. **Instale o suporte** no carro do hotend (ou no duto de ar), com os parafusos do kit.
3. **Fixe o sensor** no suporte. A ponta do pino **recolhido** deve ficar **~2–3 mm acima da ponta do bico** (o pino deployed passa abaixo do bico), para que o bico nunca bata na mesa antes do sensor.
4. **Conecte o cabo**: passe junto ao chicote do hotend com malha/espiral; deixe folga para todo o percurso de X e Y; nunca deixe esticar.
5. **Conecte ao conector BLTouch** da placa (ver pinagem); **não** use os conectores de Z-stop ao mesmo tempo, a menos que o firmware esteja configurado.
6. **Remova ou desabilite o Z-stop físico** *apenas se o firmware o dispensar* (o firmware com BLTouch usa a sonda para o homing de Z).
7. **Firmware:**
   - Firmware pronto: baixe a variante para **sua placa** (4.2.2 ou 4.2.7) com **BLTouch/CR Touch**, e faça o flash (seção 22).
   - Firmware customizado: configure como na seção [27](firmware-software.md#27-marlin-customizado-com-vs-code-e-platformio).
   - Klipper: seção [28](firmware-software.md#28-klipper-passo-a-passo-completo).
8. **Teste do sensor** (impressora ligada, com cuidado e a mesa sem objetos):
   - Ao ligar, o BLTouch faz um autoteste (pino desce e sobe) e o LED fica **azul/ligado** (estado normal).
   - **LED vermelho piscando** = alarme.

   Comandos de teste Marlin:

   ```gcode
   M280 P0 S10   ; pino para baixo (deploy)
   M280 P0 S90   ; pino para cima (stow)
   M280 P0 S120  ; autoteste
   M280 P0 S160  ; libera alarme (reset)
   M401          ; deploy da sonda (alternativa)
   M402          ; stow da sonda
   M119          ; status dos endstops/sonda (z_probe: TRIGGERED/open)
   ```

   Teste o toque: com o pino deployed (`M401`), empurre o pino com o dedo; `M119` deve indicar `z_probe: TRIGGERED`. Depois `M402`.
9. **Offsets X/Y/Z do sensor em relação ao bico:**
   - Meça com régua/paquímetro a distância horizontal (X e Y) do **bico** até a **ponta do pino**; os valores são **negativos** se o sensor estiver à esquerda/atrás do bico.
   - No Marlin: `NOZZLE_TO_PROBE_OFFSET { X, Y, Z }` em `Configuration.h` (ex. com valores de exemplo: `{ -44, -10, 0 }`; **os seus serão diferentes**).
   - O Z-offset real é ajustado depois, no primeiro `G28` + `G29`, com a folha de papel (veja seção 24).
10. **`G28`** (home): o eixo Z deve descer, tocar a mesa pela sonda e parar. Fique com a mão perto do interruptor de desligar nos primeiros testes.

### Verificação
- `G28` completa sem alarme.
- `G29` percorre a grade de pontos sem erro (seção 24).
- Primeira camada uniforme em toda a mesa.

### Problemas comuns
- **LED vermelho piscando / "BLTouch Error":** pino preso, cabo invertido, firmware sem suporte; use `M280 P0 S160` e reinicie.
- **Pino não desce na inicialização:** cabo de controle (laranja) desconectado, ou firmware para placa errada.
- **Homing Z sobe ao invés de descer / "Probing failed":** sonda não dispara; teste com `M119`.
- **Sensor dispara errado:** sensor sujo, cabo interferindo com o cabo do motor/aquecedor, ou 5 V instável.
- **Z-offset muda a cada impressão:** parafusos soltos no suporte, temperatura instável; tem relação com a mesa quente (deixe a mesa aquecida durante o `G29`).

### Como reverter
Volte o firmware sem sonda (e Z-stop), desconecte o sensor.

---

## 25. Sensor de filamento

**Objetivo:** pausar a impressão quando o filamento acaba ou quebra, para trocar e continuar.
**Custo:** R$ 20–60 | **Tempo:** 30–60 min | **Dificuldade:** Baixa-Média

### Variações
- **Sensor mecânico (microswitch):** 2 fios (sinal + GND), barato e comum. Funciona como um endstop.
- **Sensor óptico/Hall (3 fios):** sinal, GND, +5 V.
- **Sensor "smart" (encoder, detecta atolamento):** mais caro; precisa suporte de firmware específico.
- **Conector:** algumas revisões das placas Creality 4.2.x têm um conector dedicado ao sensor de filamento (no Marlin, o pino é **PA4**); em outras, é preciso soldar/usar um pino livre. **Verifique a serigrafia** da sua revisão antes de comprar o sensor.

### Passo a passo
1. **Desligue da tomada.**
2. **Posição:** instale o sensor **entre o carretel e a extrusora** (Bowden) ou **logo antes da extrusora** (direct drive), em suporte impresso ou do kit.
3. **Fiação:** passe o cabo de forma que não prenda.
4. **Ligue** ao conector (ou pino) de filamento da placa, conferindo **pino e polaridade** (sinal, GND e +5 V para sensores de 3 fios).
5. **Firmware Marlin** (`Configuration.h`):

   ```cpp
   #define FILAMENT_RUNOUT_SENSOR
   #if ENABLED(FILAMENT_RUNOUT_SENSOR)
     #define FIL_RUNOUT_ENABLED_DEFAULT true
     #define NUM_RUNOUT_SENSORS   1
     #define FIL_RUNOUT_STATE     LOW      // use HIGH se o seu sensor tiver lógica oposta
     #define FIL_RUNOUT_PULLUP            // ativa pull-up interno
     #define FILAMENT_RUNOUT_SCRIPT "M600"
   #endif
   ```

   E habilite `ADVANCED_PAUSE_FEATURE` para o `M600` funcionar.
   Em muitas placas Creality, o pino já está definido no arquivo da placa (`FIL_RUNOUT_PIN`).
6. **Klipper** (`printer.cfg`):

   ```ini
   [filament_switch_sensor runout]
   switch_pin: ^PA4        ; confirme o pino na sua placa
   pause_on_runout: True
   ```
7. **Teste:** `M119` (Marlin) mostra o estado `filament: TRIGGERED/open`; puxe o filamento e veja a mudança. Em Klipper: `QUERY_FILAMENT_SENSOR SENSOR=runout`.

### Verificação
Com filamento: `M119` indica "OPEN/not triggered"; sem filamento: "TRIGGERED". O estado deve inverter conforme o sensor. Se inverter, ajuste `FIL_RUNOUT_STATE` ou o prefixo `!` do pino.

### Problemas comuns
- Pausa o tempo todo: lógica invertida (troque `LOW/HIGH`), ou sensor em curto.
- Não pausa: pino errado, ou o recurso desativado (`M412 S1` ativa o sensor no Marlin).
- Atolamento não detectado: sensor simples só detecta ausência, não travamento.

### Como reverter
Desabilite no firmware (comente `FILAMENT_RUNOUT_SENSOR`) e retire o sensor.

---

## 26. Placa SKR Mini E3 V3 passo a passo

**Objetivo:** substituir a placa-mãe por uma 32-bit com **drivers TMC2209** (silenciosos, com UART), conector de BLTouch, USB-C e suporte robusto a Klipper/Marlin.
**Custo:** R$ 250–450 | **Tempo:** 2–3 h | **Dificuldade:** Média-Alta

### Quando vale a pena
- Você quer **silêncio** (TMC2209 + stealthChop) e/ou **Klipper** (UART para ajuste de corrente por software).
- Sua placa 4.2.x está com defeito ou foi danificada (por exemplo, por conector derretido).
- Em compensação, é mais caro que o resto dos upgrades de eletrônica e **exige adaptações** no display e conectores.

### Variações importantes
- **SKR Mini E3 V3** (STM32G0B1, USB-C, TMC2209 soldados). Há também versões **V2** (STM32F103, drivers TMC2209 soldados) e **V3 "Pro"** — este guia trata da **V3**; para V2 e outras, consulte a documentação oficial da BIGTREETECH.
- **Display da V2 (DWIN):** a tela original da Ender 3 V2 **não é um display "padrão" (LCD 12864)**. Com SKR Mini E3 V3 ela funciona por conexão serial (TFT/UART) e **requer cabo/adaptador e firmware com suporte ao DWIN**. Confira o suporte antes de comprar. Em Klipper, a tela de fábrica **não funciona nativamente** (use a interface web, KlipperScreen ou um display compatível).
- **Conectores:** os cabos de motor da V2 são conectores de 4 pinos de passo 2,54 mm e normalmente encaixam; se um motor vibrar sem girar, **a ordem dos fios das bobinas** pode precisar ser ajustada. Os conectores dos **endstops** da SKR podem ter número de pinos diferente dos da Creality — **use sempre sinal + GND** e adapte o conector.
- **Pinos:** se for usar o **BLTouch/CR Touch**, a SKR Mini E3 V3 tem conectores próprios para o BLTouch (controle + probe).

### Peças
SKR Mini E3 V3, cabos de reposição (motores, endstops), ponteiras, conectores JST-XH 2,54 e crimpador (se precisar refazer plugues), chaves, multímetro, cartão microSD, cabo USB-C.

### Passo a passo

1. **Desligue da tomada. Fotografe e anote** todas as conexões da placa antiga (o ideal é rotular cada cabo com fita).
2. **Remova** a tampa da placa e **desconecte** todos os cabos: motores (X, Y, Z, E), endstops (X, Y, Z), termistores (hotend, mesa), aquecedores (HOTEND, BED), ventiladores, display, alimentação (24 V).
3. **Retire** a placa antiga (parafusos).
4. **Monte** a SKR (mesmos furos da caixa em muitos casos; se não, use a suporte do kit ou espaçadores). Evite curto na parte de baixo (isolamento).
5. **Ligue na ordem:**

   | Item | Conector na SKR Mini E3 V3 | Observação |
   |---|---|---|
   | Alimentação 24 V (fonte) | **POWER IN (+ / −)** | **Polaridade correta!** Inverter queima a placa. Use ponteiras. |
   | Motor X | **X** | Conector 4 pinos |
   | Motor Y | **Y** | Idem |
   | Motor Z | **Z** | (Z dual: splitter) |
   | Motor Extrusor | **E** | Idem |
   | Endstop X / Y / Z | **X-STOP / Y-STOP / Z-STOP** | Sinal + GND |
   | Hotend (aquecedor) | **HE0** | Terminal de parafuso (sem polaridade) |
   | Mesa (aquecedor) | **HB** | Terminal de parafuso (~9 A: fio grosso/ponteira) |
   | Termistor hotend | **TH0** | 2 pinos |
   | Termistor mesa | **TB** | 2 pinos |
   | Ventilador da peça | **FAN0** | 24 V |
   | Ventilador do dissipador do hotend | **FAN1** | 24 V |
   | BLTouch / CR Touch | **BLTouch** | Controle + probe |
   | Display | Conector TFT/serial | **Adaptador DWIN** ou outro display compatível |

   > Confira os nomes **na serigrafia da sua revisão** da placa e no manual da BIGTREETECH. Esta tabela é um guia geral.

6. **Revise antes de ligar:** polaridade da alimentação, nenhum fio solto, nenhum fio na região dos drivers.
7. **Firmware Marlin:** `default_envs = STM32G0B1RE_btt` e `MOTHERBOARD BOARD_BTT_SKR_MINI_E3_V3_0` (Marlin 2.1.x tem exemplos para a SKR Mini E3 V3 e para a Ender 3 V2). Veja a seção 27.
8. **Flash via SD:** copie o `firmware.bin` para o microSD, insira e ligue; o arquivo é renomeado para `FIRMWARE.CUR` após a gravação.
9. **Klipper:** compile com `Micro-controller: STMicroelectronics STM32`, `Processor: STM32G0B1`, `Bootloader offset: 8KiB bootloader`, `Clock Reference: 8 MHz crystal`, `Communication interface: USB (on PA11/PA12)`. Use o arquivo `generic-bigtreetech-skr-mini-e3-v3.0.cfg` do repositório do Klipper como base (o cabeçalho dele pede STM32G0B1, "8KiB bootloader" e comunicação USB). Para gravar, copie o `out/klipper.bin` para o microSD com o nome **`firmware.bin`** e reinicie a placa com o cartão (o `make flash` não funciona nessa placa). Confira os demais itens do menuconfig (clock, pinos USB) na documentação do Klipper e da BIGTREETECH.
10. **Teste cada eixo** com movimentos curtos (`G91` / `G1 X5`), e confira a direção. Se a direção estiver invertida, inverta o sentido no firmware (`INVERT_X_DIR` etc.) ou no `dir_pin` (`!`).
11. **Teste térmicos:** aqueça o hotend e a mesa com a mão **perto do interruptor**, e observe se a temperatura sobe e se o termistor lê coerente (temperatura ambiente ≈ 20–30 °C).
12. **Endstops:** `M119` (Marlin) / `QUERY_ENDSTOPS` (Klipper) com e sem pressionar.
13. **PID** e **e-steps** novamente (seção 7).

### Verificação
- Todos os eixos se movem na direção certa e param nos endstops.
- Temperaturas estáveis; sem ruído estranho dos motores; `M119` coerente.

### Problemas comuns
- **Não liga:** polaridade da fonte, fusível, curto.
- **Motor sem girar/vibrando:** ordem das bobinas (A+/A−/B+/B−) incorreta no conector; ou driver sem comunicação UART no Klipper.
- **Erro de temperatura:** termistor do tipo errado (100K NTC vs PT1000) — ajuste `TEMP_SENSOR_*` ou `sensor_type`.
- **Display em branco:** adaptador/firmware sem DWIN.

### Como reverter
Reinstale a placa original, com a fiação fotografada, e flash do firmware original (seção 22).
