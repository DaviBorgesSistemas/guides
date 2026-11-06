# CR Touch na Ender 3 V2 (placa 4.2.2): dois caminhos

*Arquivo auxiliar do [Manual de Upgrade da Ender 3 V2](../manual-upgrade.md). O passo a passo ilustrado do manual oficial está em [Tutorial do CR Touch](cr-touch-tutorial-oficial.md). Instalação do **CR Touch** numa Ender 3 V2 com placa **Creality 4.2.2**, em dois tópicos: [**1. sem Klipper**](#1-sem-klipper-firmware-marlin) (firmware Marlin, o caminho mais simples) e [**2. com Klipper**](#2-com-klipper). A parte física (montagem e ligação) é comum aos dois.*

> **Como ler os níveis de confiança.** Cada informação importante traz a origem: **(oficial)** vem da documentação do Marlin, do Klipper ou da Creality; **(comunidade)** vem de guias, fóruns e repositórios de usuários; **(não verificado)** é o que não achei confirmado. Quando a fonte é só comunidade, trate como ponto de partida e confira.

## Antes de começar (vale para os dois caminhos)

### O CR Touch funciona na Ender 3 V2?

Sim. O manual do CR Touch lista a aplicação como **"Ender-3 Series"** e mostra o desenho de uma placa de 32 bits com um conector de 5 pinos **(oficial, manual)**. A página do produto diz que ele serve para placas de 32 bits **4.2.2 e 4.2.7** **(oficial)**. O Marlin oficial tem os pinos da sonda definidos para a 4.2.2 **(oficial)**.

Uma versão em texto do manual, publicada num agregador de manuais (manuals.plus, **comunidade**: parece derivada da página de venda, não é o PDF oficial da Creality), cita a **Ender 3 V2 pelo nome** e avisa que o sensor **não serve para placas de 8 bits nem para a Ender 6**. A V2 de fábrica tem placa de 32 bits.

### O que vem na caixa
Segundo a página do produto **(oficial)**: o sensor, **3 suportes**, o cabo, 4 abraçadeiras, 4 parafusos e o manual. A ilustração do manual no agregador (**comunidade**) rotula **um dos três suportes como o da Ender-3 V2**; os outros dois são para a Ender-3/3S/3 Pro/5/CR-10 e para a Ender-3 Max. Confirme comparando o desenho com o manual impresso da caixa.

### Confirme a sua placa
1. Desligue da tomada, abra a tampa da caixa da placa (embaixo da impressora) e leia a **revisão impressa na placa** (esperado: **4.2.2**).
2. Anote também o chip principal (o quadrado grande): **STM32F103** ou **GD32F103**. Algumas placas 4.2.2 de 2022 trazem o GD32 **(comunidade)**. Isso importa só para o Klipper (tópico 2).
3. Veja se a tela é a **DWIN** original (a colorida com botão giratório).

> ⚠️ **Firmware de revisão errada (4.2.2 x 4.2.7) deixa a tela em branco ou travada no logo** e, no Klipper, move os eixos trocados. Nunca grave o firmware de outra revisão.

### Sobre o "Modelo Alt04"
Não achei nenhuma fonte que explique o que "Alt04" (ou o código "CX:...") significa. A página da Creality distingue o CR Touch só pela lista de impressoras compatíveis e pelas placas de 32 bits **(oficial)**, então o mais provável é que seja um código de lote ou do produto. Não há registro de diferença de fiação ou de firmware entre versões **(não verificado)**.

### Especificações (lojas, não fabricante)
Anúncios de lojas trazem **5 V**, consumo **abaixo de 1 W**, repetibilidade **abaixo de 0,04 mm** e temperatura de operação **até 65 ºC** **(comunidade)**. O resumo do manual no agregador cita ainda **haste com curso de 0 a 6 mm** e vida útil de **mais de 100.000 ciclos**. Um teste de usuário mediu uns 20 mA parado e cerca de 130 mA ao estender a haste.

### Ferramentas
Chaves Allen 2 mm e 3 mm, alicate de corte e abraçadeiras. Paquímetro para medir os offsets. Multímetro (recomendado). Papel sulfite para o teste de altura.

---

## Montagem e ligação (comum)

> ⚠️ **Desligue a impressora e tire da tomada** antes de abrir a caixa da placa ou plugar qualquer conector. Só ligue depois de conferir tudo.

### Montagem física
1. Escolha o suporte do kit que encaixa no **carro do hotend** da sua V2 (confira no manual). Um guia de usuário descreve: remover dois parafusos, puxar a tampa do extrusor para trás e prender o suporte com os parafusos do kit **(comunidade)**.
2. Prenda o CR Touch no suporte. O pino recolhido deve ficar **acima da ponta do bico**, e o pino estendido, **abaixo** dela **(comunidade)**. Nunca posicione o sensor de modo que o bico bata antes da sonda.
3. Passe o cabo acompanhando o chicote do hotend, com folga para o movimento do eixo X, e prenda com as abraçadeiras. Evite esticar o cabo ou deixá-lo perto de partes quentes.
4. **Meça os offsets** do sensor em relação ao bico (ponta do bico até o centro da sonda). Você vai precisar de X, Y e depois Z (o Z é calibrado por teste). **Os valores de fábrica do suporte da Creality não foram confirmados** em nenhuma fonte; não use números de outros suportes.

### Fim de curso do eixo Z
Com a sonda fazendo a referência do Z, o interruptor mecânico original deixa de ser usado. Um guia de comunidade diz que **não é necessário desconectá-lo** (mriscoc) e outro o **realocou para fora do caminho** (DigiKey). Não há regra oficial. Garanta só que ele não bata em nada.

### Ligação do cabo
O cabo do CR Touch é **um só, com plugue de 5 pinos**, e vai no **conector de 5 pinos da placa**. Na 4.2.2 a serigrafia desse conector é **`G V IN G OUT`**, da esquerda para a direita **(comunidade, duas fontes)**.

![Diagrama "Circuit Principle" do manual do CR Touch: CR Touch ligado por cabo de 5 fios ao conector de 5 pinos de uma placa de 32 bits](img/cr-touch-manual-circuito.png)

*Diagrama "Circuit Principle" do manual do CR Touch (Creality), girado para leitura. Mostra o sensor ligado a um conector de **5 pinos** de uma placa de **32 bits**, com os 5 fios; a aplicação indicada é "Ender-3 Series, Ender-5/5S/5Pro, CR-10". O desenho não identifica a função de cada fio.*

**Regra segura:**
1. Use **o cabo que veio no kit** e encaixe o plugue no conector da placa **do jeito em que ele entra sem forçar**. Nunca force.
2. **Não use as cores como referência.** Fontes diferentes descrevem cores diferentes para o mesmo cabo, e duas delas avisam: *"verifique a pinagem, não as cores"*, porque o chicote da Creality já mudou entre lotes **(comunidade)**. A imagem do manual oficial mostra fios **branco, preto, amarelo, vermelho e azul** ligados a um conector de 5 pinos **(oficial)**, sem dizer a função de cada um. A ilustração de divulgação do produto (a placa com os fios coloridos de vermelho a roxo) mostra cores que **não correspondem** às do desenho do manual; trate essas cores como **ilustração**, não como código de cores do cabo.
3. Se tiver multímetro, antes de ligar confirme com a impressora **desligada** que os dois pinos `G` do conector da placa têm continuidade com o terra da fonte.
4. Ao ligar pela primeira vez, **fique de olho no sensor**: ele faz um autoteste (o pino desce e sobe). Se algo **esquentar, cheirar a queimado** ou piscar em vermelho de forma contínua, **desligue na hora** e revise o cabo.

### Qual pino é qual (para quem for configurar firmware)
| Pino da placa | Função | Serigrafia (comunidade) |
|---|---|---|
| `PB0` | Controle do servo (comanda a haste) | `IN` |
| `PB1` | Sinal de toque (probe) | `OUT` |

`PB0` e `PB1` vêm dos arquivos oficiais do Marlin para a 4.2.2 **(oficial)**. A ligação com `IN` e `OUT` segue os apelidos `PROBE_IN=PB0` e `PROBE_OUT=PB1` do arquivo oficial do Klipper da 4.2.7 **(oficial)**. **Atenção:** nos comentários do Marlin os nomes aparecem ao contrário (`PB0 // BLTouch OUT`, `PB1 // BLTouch IN`), porque descrevem o ponto de vista do sensor. Não se confunda: o que vale é o número do pino.

---

## 1. Sem Klipper (firmware Marlin)

É o caminho mais simples: você mantém a placa, a tela e o jeito de usar atuais, e troca o firmware por um que **tenha o CR Touch ativado**. O firmware de fábrica da impressora, sem o sensor, não usa o CR Touch.

### 1.1 Escolha o firmware

| Opção | Quando escolher | Observação |
|---|---|---|
| **A. Firmware da Creality com CR Touch** | Quer manter o visual original da tela. | O arquivo exato para V2 + 4.2.2 **não foi confirmado**. Há um nome citado em fórum (`GD-Ender-3 V2-Marlin2.0.8.2-HW-V4.2.2-SW-V1.0.7_E_N_BLTouch.bin`, comunidade). A página do produto manda baixar o programa do CR Touch, hospedado em um link externo. Baixe pelo site oficial de downloads, na sua impressora, escolhendo a versão com **nivelamento automático** para **V4.2.2**. |
| **B. Professional Firmware (mriscoc)** | Quer um firmware mantido, com assistente de Z-offset na tela e mais recursos. | Os nomes seguem o padrão `Ender3V2-422-<VARIANTE>-AAAAMMDD.bin`. **`422`** é a placa 4.2.2 (quem tem 4.3.1 também usa `422`). **`BLT`** é o suporte a BLTouch/**CR Touch**/3D Touch, **`UBL`** é o nivelamento UBL, **`MM`** é malha manual **sem sonda**, e a data é a da compilação. Para o seu caso procure um arquivo com **`BLT`** (por exemplo `Ender3V2-422-BLTUBL-...bin`, que existia na release de 06/01/2026). Baixe da página de *releases* ligada no wiki (`github.com/mriscoc/Ender3V2S1`). Exige tela colorida com botão giratório (**comunidade**). |
| **C. Compilar o Marlin você mesmo** | Quer controle total e aceita editar configuração. | Veja a seção [27 do guia de firmware](firmware-software.md#27-marlin-customizado-com-vs-code-e-platformio). |

**Recomendação:** para quem está começando e quer o menor risco de erro de arquivo, a **opção B** tem arquivo, nome e instruções claros. **Atenção ao tipo de nivelamento:** a variante com `UBL` usa um fluxo diferente do nivelamento comum (veja a seção 1.4). Veja na lista de arquivos da release se existe uma variante `BLT` sem `UBL` (bilinear), que é mais simples. A **opção A** só vale se você conseguir baixar o firmware pelo site oficial e conferir que é o da 4.2.2. Em qualquer caso, **confirme a revisão da placa antes de baixar**.

> **Sobre a opção C:** os exemplos oficiais para a 4.2.2 ficam no repositório `MarlinFirmware/Configurations`, na pasta `config/examples/Creality/Ender-3 V2/CrealityV422` (e **não** no repositório principal do Marlin). Eles têm três variações de interface (`CrealityUI`, `MarlinUI` e `ProUI`) e **nenhuma vem com o CR Touch ativado**: `//#define BLTOUCH` está comentado e o offset do exemplo é `{ 10, 10, 0 }` **(oficial)**. Você teria de ativar `BLTOUCH`, escolher um método de nivelamento (por exemplo `AUTO_BED_LEVELING_BILINEAR`), desligar `PROBE_MANUALLY` e colocar os seus offsets. Isso é inferência minha a partir do arquivo, não um passo documentado.

### 1.2 Display (DWIN)
A tela da V2 tem firmware próprio, separado do da placa.

- **Quem vai de Creality (opção A):** um guia de usuário descreve **duas atualizações por cartão SD**: a do display (abrir a tela, colocar o cartão no slot das costas dela e ligar) e a da placa-mãe **(comunidade)**.
- **Quem vai de Marlin ou do Professional Firmware (opções B e C):** o procedimento oficial do Marlin é este **(oficial)**:
  1. Formate um microSD em **FAT32** com cluster de **4 KB** (o mriscoc pede cartão de **8 GB ou menos**, tabela **MBR**, com **só** a pasta do display na raiz).
  2. Copie a pasta **`DWIN_SET`** para o cartão (vem do arquivo `DWIN_SET.tar.gz`).
  3. Coloque o cartão no **slot nas costas da tela**.
  4. Ligue e espere a tela passar de **azul para laranja**.
  5. Desligue, retire o cartão e ligue de novo para conferir.
  - Para chegar ao slot, desligue da tomada e desmonte o conjunto da tela (o mriscoc descreve: desconectar e abrir a unidade, inserir o cartão, reconectar, ligar). Display **DACAI** usa a pasta `private` e **TJC** usa `TJC_SET`; só o **DWIN** usa `DWIN_SET`.
- O mriscoc diz que, no firmware dele, **atualizar o display não é obrigatório**, e só deve ser feito se aparecer a tela "Incompatible DWIN_SET" **(comunidade)**. Em princípio, com o conjunto de ícones original da tela você **não precisa atualizar** o display; só alguns modelos TJC precisam para ligar. Ele também avisa que o **firmware de display mais recente da Creality é incompatível** com o Marlin e com o Professional Firmware, e que os conjuntos de ícones de um e de outro não são intercambiáveis.
- **Se a tela e o firmware não combinarem:** o Marlin diz que haverá falhas na tela **(oficial)**; usuários relatam tela em branco, ícones errados ou travada na imagem de abertura. A impressora em si continua funcionando.

### 1.3 Gravar o firmware na placa
1. Use um microSD **pequeno**: o manual do CR Touch no agregador pede **8 GB ou menos** e o mriscoc aceita até **16 GB** se o de 8 GB não funcionar. Tabela **MBR**, **FAT32**, alocação de **4096 bytes**, com **formatação completa** (não rápida): a formatação rápida pode impedir a atualização **(comunidade)**. O cartão **não pode ter outros arquivos de firmware**.
2. Copie **um único `.bin`** para a raiz do cartão, com um **nome curto e novo a cada gravação** (por exemplo `fw0001.bin`). O bootloader ignora um arquivo com o mesmo nome do último gravado.
3. **Desligue** a impressora, **desconecte o cabo USB**, insira o cartão e **ligue**.
4. A tela fica em branco por uns 15 s e depois liga com o firmware novo.
5. Retire o cartão. Se vier de outro firmware, vá em **Control > Restore defaults** e depois **Store settings**, e refaça os ajustes da seção [7 do manual](../manual-upgrade.md#7-calibração-pós-upgrade-obrigatória) (e-steps e PID).
6. Confirme a versão na página **Info** da tela e confira a data de compilação com o nome do arquivo. O comando `M115` mostra as informações do firmware (padrão do Marlin; a leitura exata no seu menu não foi verificada).

### 1.4 Z-offset e nivelamento
**Ordem recomendada (síntese das fontes):**
1. Nivele os cantos da mesa **com papel e os botões**. O CR Touch compensa pouca inclinação, não mesa muito torta.
2. **Aqueça** mesa e bico para a temperatura do material.
3. Defina o **Z-offset** pelo teste do papel (abaixo).
4. Faça o nivelamento (o comando depende do firmware; veja a tabela abaixo).
5. Configure o G-code inicial do fatiador (veja a tabela abaixo). **Não** coloque `M501` no G-code inicial: ele apaga a malha UBL.
6. Ajuste fino da primeira camada com *babystep*.

| Seu firmware | Criar a malha | G-code inicial depois do `G28` |
|---|---|---|
| **Nivelamento bilinear** (Creality com CR Touch, compilação com `AUTO_BED_LEVELING_BILINEAR`, variante `BLT` sem UBL) | Menu *Level / Auto Level* ou `G29`, depois `M500` | Duas opções: **`G29`** (refaz a malha a cada impressão; é o que o manual do CR Touch sugere, comunidade) **ou** `M420 S1 Z2` (reaplica a malha salva e a desvanece até 2 mm; uso do mriscoc, comunidade) |
| **UBL** (variante `BLTUBL`) | No menu: *Prepare > Auto level with probe* (ou *Auto build Mesh*), e **salve a malha no slot**. Por comando, `G29 P1` cria a malha na memória e `G29 S0` salva no slot 0 | `G29 L0` (carrega o slot 0) e `G29 A` (ativa o UBL). Se vier de um G-code antigo com `G29`, troque por `G29 P1` onde precisar criar a malha |

No UBL, depois de salvar o slot, ainda é preciso **salvar as configurações** (`M500`), ou a impressora não recarrega a malha ao ligar. A malha na memória some quando a impressora é desligada **(comunidade, wiki do mriscoc)**.

**Teste do papel, passo a passo (oficial, Marlin):**
1. Aqueça o bico e a mesa e limpe o bico.
2. Envie `M420 S0`, `M851 Z0` e `G28`.
3. Leve o bico ao centro da mesa e envie `M211 S0` (desliga o limite de software; **cuidado para não bater no vidro**).
4. Desça o Z aos poucos (`G1 Z-0.1`, depois `G1 Z-0.02`) até o papel arrastar levemente.
5. Leia o Z com `M114`. Esse valor é o offset.
6. Grave: `M851 Z<valor>` (por exemplo `M851 Z-1.42`, valor da página de exemplo), depois `M211 S1` e `M500`.
7. Faça um `G28` de novo e imprima um teste de uma camada. Ajuste em passos de **0,02 a 0,05 mm**. Mais negativo aproxima o bico da mesa.

**Pelo menu (comunidade):** *Auto home*, depois *Prepare > Move > Z* (papel), depois *Control > Motion > Z Offset*, depois *Control > Store settings*. Um relato de fórum diz que o campo "Motion Z" não aceita valor abaixo de zero, e que o item **Z Offset** é o que aceita negativos. Valores típicos citados por usuários variam bastante (de cerca de -1,2 a -3,5 mm), por isso **o seu será diferente**. Um tutorial de loja cita "entre -2,50 e -3,50", e o manual (no agregador) manda ajustar o Z-offset e **salvar na memória** (*Store settings*).

**Babystep (oficial):** durante a primeira camada, no menu *Tune*, use *Probe Z Offset* (se a compilação ativou `BABYSTEP_ZPROBE_OFFSET`) ou, por comando, `M290 Z-0.02` aproxima o bico e `M290 Z0.02` afasta. Sem `BABYSTEP_ZPROBE_OFFSET`, some os ajustes e aplique com `M851`. O babystep sozinho se perde após um `G28`.

**No Professional Firmware (comunidade):** *Prepare > Z Probe Wizard*, "Move Z to Home" e "Probe Z Offset". A malha é feita em *Prepare > Auto level with probe*. O G-code inicial para cada tipo de nivelamento está na tabela acima. O wiki dele também descreve um modo de **malha adaptativa** (AML), que exige firmware com suporte e um script no fatiador; as instruções ficam fora do wiki público e não foram verificadas.

### 1.5 Problemas comuns (Marlin)
- **"Probing Failed!" no `G29`:** o `Z_PROBE_LOW_POINT` pode estar rígido demais numa mesa muito desnivelada, ou o `M851 Z` está errado e a sonda dispara cedo **(oficial)**.
- **Não sonda:** se `M119` sempre mostra "TRIGGERED", envie `M401` e `M119` de novo. Cheque a fiação e se o pino correto está configurado **(oficial)**.
- **Imprime alto demais:** reduza a aceleração e o jerk do Z, reduza `Z_PROBE_SPEED_FAST` e garanta que o pórtico se mova livre **(oficial)**.
- **Um lado alto e outro baixo:** a sonda precisa ficar perpendicular, e o pórtico não pode estar torcido **(oficial)**.
- **Modo `HS_MODE`:** a sonda pode entrar em alarme se o Z não subir rápido. Se falhar de vez em quando, desative **(oficial)**. O mriscoc diz que o CR Touch não é totalmente compatível com esse modo; se houver problema, suba o avanço do Z para 960 mm/min e/ou desative-o em *Probe Settings*.
- **Luz vermelha piscando:** causas citadas por usuários: pino torto, pino preso para cima, cabo mal encaixado **(comunidade)**. Ao ligar, se piscar por sinal enviado antes da sonda estar pronta, libere o alarme com `M280 P0 S60` ou `M280 P0 S160`. Esses comandos e a leitura do LED são do **BLTouch**; para o CR Touch são **inferência** e não encontrei uma tabela oficial de códigos de piscada **(não verificado)**.
- **Z não faz home:** confira a ligação do sensor, em especial o fio de sinal (o mriscoc cita o **fio branco** como causa comum) **(comunidade)**.
- **Sonda piscando em vermelho e sem se mover:** um tutorial de loja (BLTouch, 2021) manda desligar, **puxar a haste para baixo e empurrá-la de volta com a mão** e religar; se acontecer com frequência, trocar a sonda (o kit traz uma reserva) **(comunidade)**. Confirme no manual da sua caixa se isso vale para o CR Touch.
- **Primeiro teste de impressão do nivelamento:** o mesmo tutorial manda imprimir uma grade de teste, **manter a mão no interruptor** caso o bico desça demais, **refazer o nivelamento sempre que mover a impressora** e remover o `.bin` do cartão antes de imprimir (senão a impressora pode regravar).
- **Arquivo de firmware não aceito:** renomeie para um nome curto e novo, confirme o cartão (16 GB ou menos) e se o arquivo é o da sua placa.
- **Erro de temperatura (MINTEMP) após gravar:** relato de fórum sem solução confirmada (era placa 4.2.7). Confira a chave de tensão e refaça o PID **(comunidade)**.

---

## 2. Com Klipper

O Klipper roda num computador externo (por exemplo um **Raspberry Pi**) e a placa da impressora só executa comandos de baixo nível. Ele é mais trabalhoso de instalar, mas dá nivelamento flexível e *input shaping*. Este tópico mostra **só o que é específico do CR Touch**. A instalação do Klipper em si está na seção [28 do guia de firmware](firmware-software.md#28-klipper-passo-a-passo-completo) e o `printer.cfg` base (para a 4.2.2) na Parte 5 dela.

> **A tela original da V2 não funciona com o Klipper.** Não há suporte nativo ao display DWIN **(comunidade)**. Use **Mainsail** ou **Fluidd** no navegador, um display compatível ou o KlipperScreen.

### 2.1 Compilar e gravar o Klipper (4.2.2)
No `make menuconfig` **(oficial, cabeçalho do arquivo da Ender 3 V2)**:
- Arquitetura **STMicroelectronics STM32**, processador **STM32F103**, **28KiB bootloader** (offset `0x8007000`) e comunicação **Serial em USART1 PA10/PA9**.
- O clock padrão da família F103 é de 72 MHz **(oficial, Kconfig)**; deixe o padrão.
- **Se o seu chip for GD32F103**, use as mesmas opções **e** marque **"Disable SWD at startup"** **(comunidade; a opção existe no Kconfig oficial para clones GigaDevice)**.

Grave pelo cartão SD: copie `out/klipper.bin` para o cartão e ligue a impressora com ele. **O nome do arquivo precisa terminar em `.bin` e ser diferente do último gravado** **(oficial)**. Desconecte o USB da impressora do Pi durante a gravação. Depois, rode `ls /dev/serial/by-id/*` e atualize o `serial:` do `[mcu]`.

### 2.2 Alterações no `printer.cfg` para o CR Touch

**1) Fim de curso do Z.** No `[stepper_z]`, **substitua** o `endstop_pin: ^PA7` por `probe:z_virtual_endstop` e **remova** a linha `position_endstop` **(oficial, documentação do BLTouch)**:

```ini
[stepper_z]
# (mantenha step_pin, dir_pin, enable_pin, microsteps e rotation_distance)
endstop_pin: probe:z_virtual_endstop   # no lugar de ^PA7
# apague a linha position_endstop
position_max: 250
position_min: -5
```

**2) A sonda.** O CR Touch usa o bloco `[bltouch]`. Os pinos da 4.2.2 são `PB0` (controle) e `PB1` (sinal, com *pull-up* `^`):

```ini
[bltouch]
sensor_pin: ^PB1
control_pin: PB0
x_offset: -44      # EXEMPLO. Meça os SEUS offsets
y_offset: -10      # EXEMPLO
#z_offset: 0       # será definido por PROBE_CALIBRATE + SAVE_CONFIG
```

Um repositório de comunidade popular com configuração para a placa 4.2.2 usa os mesmos pinos `^PB1` e `PB0` **(comunidade)**. Os offsets variam com o suporte; os números acima são só exemplo.

**Opções do bloco `[bltouch]` (todas **oficiais**, mas a documentação do Klipper não cita o CR Touch):** comece com os padrões e só mexa se der erro.
- **"BLTouch failed to verify sensor state":** se `QUERY_PROBE` funcionar nos testes manuais, ponha `pin_up_touch_mode_reports_triggered: False`. A documentação indica isso para alguns clones.
- **Erros de sondagem em versões 3.x:** a documentação sugere `probe_with_touch_mode: True`. **Se o CR Touch precisa disso, não está confirmado.**
- **`set_output_mode: 5V`:** só se a sua placa tolerar 5 V na entrada. **Não é necessário nas fontes que encontrei para a 4.2.2** (não verificado nos dois sentidos).

**3) Home seguro do Z.** Como a sonda agora faz o home do Z, a posição do **bico** precisa deixar a **sonda sobre a mesa**:

```ini
[safe_z_home]
home_xy_position: 161, 127   # posição do BICO. Exemplo para sonda no centro (117, 117) com offsets -44/-10
speed: 100
z_hop: 10
z_hop_speed: 5
```
Cálculo: `posição do bico = ponto desejado da sonda − offset`. Com offsets de exemplo `-44` e `-10`, para a sonda ficar em `117, 117`, o bico vai a `117 + 44 = 161` e `117 + 10 = 127`. *(Confirme o significado de `home_xy_position` na Config_Reference do Klipper; a documentação o descreve como a posição para onde o bico vai.)*

**4) Malha de nivelamento.** Os limites `mesh_min` e `mesh_max` do `[bed_mesh]` são coordenadas da **sonda** e precisam ser alcançáveis por ela **(oficial)**. Com a sonda à esquerda e à frente do bico (offsets negativos), o limite que costuma estourar é o máximo: **`mesh_max ≤ position_max + offset`**. Mantenha uma margem das bordas da mesa de 220 mm:

```ini
[bed_mesh]
speed: 120
horizontal_move_z: 5
mesh_min: 15, 15
mesh_max: 190, 205     # exemplo para offsets -44/-10 (235 − 44 = 191; 235 − 10 = 225, limitado pela mesa)
probe_count: 5, 5
```
Se aparecer "Move out of range", reduza o `mesh_max`.

### 2.3 Calibração
1. Faça um **`G28`** e rode **`PROBE_CALIBRATE`** **(oficial)**. O Klipper sonda e depois pede o teste manual do papel. Ajuste com `TESTZ Z=-0.1` ou `TESTZ Z=+0.1` (a sintaxe de `TESTZ` é do comportamento padrão; não a li na documentação). Quando o papel arrastar levemente, digite `ACCEPT` e depois `SAVE_CONFIG`.
2. Teste a repetibilidade com **`PROBE_ACCURACY`**. Uma diferença de mais de 25 mícrons indica precisão insuficiente para nivelar **(oficial)**.
3. Rode **`BED_MESH_CALIBRATE`** e depois `SAVE_CONFIG`. Isso grava o perfil `default`.
4. **O Klipper não carrega a malha sozinho ao iniciar.** Ponha `BED_MESH_PROFILE LOAD=default` no início do G-code de impressão (macro `START_PRINT`) **(oficial)**.
5. Para o ajuste fino da primeira camada durante a impressão: `SET_GCODE_OFFSET Z_ADJUST=0.02 MOVE=1` (uso comum; veja a lista de G-codes do Klipper para confirmar a sintaxe).
6. Depois de calibrar, rode o `PID_CALIBRATE` do bico e da mesa (seção [30](firmware-software.md#30-adxl345-input-shaping-pressure-advance-e-macros)) e o *input shaping*.

### 2.4 Problemas comuns (Klipper)
- **Sonda não desce ou não responde:** confira o `control_pin: PB0` e a ligação do servo. A documentação tem testes iniciais com `BLTOUCH_DEBUG COMMAND=pin_down`, `pin_up` e `QUERY_PROBE`.
- **Falta do `^` no `sensor_pin`:** a maioria dos dispositivos precisa do *pull-up* **(oficial)**.
- **"Move out of range":** o `mesh_max` está fora da área que a sonda alcança. Veja o item 4 acima.
- **Linhas de PID e `z_offset` comentadas no `printer.cfg`:** é normal. Ficam no bloco `#*# <---- SAVE_CONFIG ---->` no fim do arquivo, que **não deve ser editado à mão**.
- **O Klipper não grava:** o nome do `.bin` precisa mudar a cada tentativa. Em chip GD32, ative "Disable SWD at startup".

---

## O que ainda não tem fonte oficial

- O **nome e a pasta exatos** do firmware oficial da Creality com CR Touch para V2 + 4.2.2.
- Do manual oficial, agora transcrito no [Tutorial do CR Touch](cr-touch-tutorial-oficial.md), ainda faltam: função de cada fio, indicações do LED e especificações (o PDF não traz).
- Os **offsets oficiais** do suporte de metal da Creality para a Ender 3 V2 (um valor perto de `-44 / -9` apareceu em uma fonte de comunidade e **não foi confirmado**).
- Os **códigos de piscada do LED do CR Touch**.
- Qual versão do CR Touch é o **"Alt04"**.
- Se o CR Touch precisa de `probe_with_touch_mode` no Klipper.

Quando você tiver o CR Touch em mãos, vale **ler o manual impresso da caixa** e comparar com este guia: se algo divergir, o manual da sua caixa é o que vale.
