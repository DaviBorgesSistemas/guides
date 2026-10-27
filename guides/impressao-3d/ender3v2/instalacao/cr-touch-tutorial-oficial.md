# Tutorial do CR Touch (manual oficial da Creality)

*Arquivo auxiliar do [Manual de Upgrade da Ender 3 V2](../manual-upgrade.md). É o passo a passo do **manual oficial do CR Touch** (Creality), traduzido e na mesma ordem do original, com as figuras do próprio manual. Para os detalhes que o manual não cobre (escolha de firmware, Z-offset por papel, UBL, Klipper, solução de problemas), veja o guia complementar [CR Touch na placa 4.2.2](cr-touch-placa-4-2-2.md).*

> **Fonte e confiança.** Tudo aqui vem do PDF oficial do manual **(oficial)**. Observações marcadas como *Nota do guia* são nossas e não fazem parte do manual. Cada impressora tem a sua própria interface: confira os nomes dos menus na sua tela.

## Lista de itens

O CR Touch é um sensor de nivelamento automático da mesa, para placas-mãe de **32 bits**.

![CR Touch](img/cr-touch-manual/sensor.png)

> ⚠️ **Ao instalar o CR Touch, desconecte o cabo do fim de curso (endstop) do eixo Z. Se não, o nivelamento automático não funciona** **(oficial)**.
>
> *Nota do guia:* alguns guias de comunidade dizem que desconectar não é necessário (veja [Fim de curso do eixo Z](cr-touch-placa-4-2-2.md#fim-de-curso-do-eixo-z)). Como o manual oficial manda desconectar, siga o manual; se o nivelamento falhar com ele ligado, esse é o primeiro suspeito.

| Item | Quantidade |
|---|---|
| CR Touch | 1 |
| Cabo com conectores | 1 |
| Abraçadeiras | 3 |
| Suporte para Ender-3, Ender-3s, CR-10, Ender-3 Pro e Ender-5/5S/5 Pro | 1 |
| Suporte para Ender-3 MAX | 1 |
| Suporte para **Ender-3 V2** | 1 |
| Parafuso M3×8 (fixam o suporte na impressora) | 2 |
| Parafuso M3×6 (fixam o sensor no suporte) | 2 |

Os três suportes são diferentes. Para a Ender 3 V2, use **o suporte da V2** (o de aba dobrada com um furo e um pé curto):

| Ender-3 / 3s / 3 Pro / CR-10 / Ender-5 | Ender-3 MAX | **Ender-3 V2** |
|---|---|---|
| ![](img/cr-touch-manual/suporte-ender3.png) | ![](img/cr-touch-manual/suporte-ender3-max.png) | ![](img/cr-touch-manual/suporte-ender3-v2.png) |

## Princípio do circuito

O CR Touch é ligado à entrada **Z Stop** (5 pinos) da placa-mãe de 32 bits, pelo cabo fornecido. Aplicação: série Ender-3, Ender-5/5S/5 Pro e CR-10.

![Diagrama do circuito: CR Touch ligado por cabo de 5 fios ao conector Z Stop de 5 pinos da placa de 32 bits](img/cr-touch-manual-circuito.png)

## Passo 1: atualizar o firmware

O CR Touch só funciona com um firmware que o tenha ativado. O manual faz isso com o firmware da Creality gravado por cartão SD.

1. **Formate o cartão SD** (botão direito no cartão, *Formatar*). Para garantir que o firmware seja gravado com sucesso, formate antes de gravar.

   ![Formatando o cartão SD no Windows](img/cr-touch-manual/fw-formatar-sd.png)

2. **Baixe o firmware.** Antes de baixar, confirme o **modelo da impressora**, a **versão da placa-mãe** e a **configuração de hardware** (se ela tem sensor de filamento ou não). Site: `creality.com/download` (*Accessory Firmware* → *CR Touch Firmware for 32-bit Motherboard*). Consulte o arquivo "CR Touch Firmware Version for 32-bit Motherboard" para achar o firmware correspondente; se não encontrar, entre em contato com a Creality.

   > *Nota do guia:* o nome do arquivo costuma ter o formato `Ender-x xxxxxx-vxxx-CR TOUCH`. Se você preferir outro firmware (Professional Firmware ou Marlin compilado), veja as opções em [1.1 Escolha o firmware](cr-touch-placa-4-2-2.md#11-escolha-o-firmware).

3. **Copie o firmware para o cartão SD.** O cartão só pode conter **um** arquivo de firmware.

   ![Arquivo de firmware na raiz do cartão](img/cr-touch-manual/fw-copiar.png)

4. **Insira o cartão SD** na impressora desligada.

   ![Inserindo o cartão SD](img/cr-touch-manual/fw-inserir-sd.png)

5. **Conecte o cabo de energia e ligue o interruptor.**
6. **Aguarde a conclusão da atualização** (cerca de **10 segundos**).

   ![Tela de atualização do firmware](img/cr-touch-manual/fw-atualizando.png)

> *Nota do guia:* depois de atualizar, o manual manda **restaurar as configurações de fábrica** (*Control → Restore factory*) antes de seguir. Retire o cartão SD ao terminar e, se a impressora vier de outro firmware, refaça e-steps e PID (veja a [seção 7 do manual de upgrade](../manual-upgrade.md#7-calibração-pós-upgrade-obrigatória)).

## Passo 2: instalar o CR Touch

1. **Ligue os conectores ao sensor** (o cabo de 5 fios entra no conector do CR Touch).

   ![Cabo sendo encaixado no CR Touch](img/cr-touch-manual/montagem-cabo.png)

2. **Prenda o CR Touch no suporte** com **2 parafusos M3×6**.

   ![Sensor sobre o suporte da V2](img/cr-touch-manual/montagem-suporte.png)

3. **Afrouxe todos os parafusos da tampa do ventilador** e instale o suporte do CR Touch na posição correspondente com **2 parafusos M3×8**.

   ![Cabeçote com o CR Touch instalado](img/cr-touch-manual/montagem-cabecote.png)

4. **Prenda o cabo do CR Touch** junto com os outros cabos da impressora, como mostra a figura (com as abraçadeiras).

   ![Cabo preso junto ao chicote da impressora](img/cr-touch-manual/montagem-cabos-presos.png)

## Passo 3: ligação elétrica

Ligue o CR Touch à placa-mãe de 32 bits com o **cabo de 5 pinos**, no conector do fim de curso do Z. **Desconecte o cabo do fim de curso (limit switch) do eixo Z.**

![Ligação do CR Touch na placa-mãe de 32 bits](img/cr-touch-manual/ligacao-placa.png)

**Cuidados (oficial):**
- Recomenda-se que a **mesa aquecida esteja fria** durante o nivelamento.
- O **movimento do eixo Z** e os **ajustes de compensação** devem estar totalmente concluídos antes de passar para a próxima etapa.

> ⚠️ *Nota do guia:* desligue e tire da tomada antes de plugar. O manual não identifica a função de cada fio; **não se guie pelas cores**, encaixe o plugue sem forçar. Detalhes em [Ligação do cabo](cr-touch-placa-4-2-2.md#ligação-do-cabo).

## Passo 4: nivelamento automático

O manual traz dois roteiros, conforme a interface da impressora. Na **Ender 3 V2** (tela colorida), use o roteiro **A**. O roteiro **B** é para as máquinas de **menu azul**, como a Ender-3 Pro.

> **Depois de atualizar o firmware, é necessário restaurar as configurações de fábrica** **(oficial)**.

### Roteiro A: Ender 3 V2 (tela colorida)

#### A.1 Obter o valor do Z-offset

Caminho: **Prepare → Auto Home → Move Axis → Move Z**. Desça o eixo Z e **pare quando a distância entre o bico e a mesa for de cerca de 0,1 mm** (a espessura de uma folha de papel A4). O valor mostrado nesse ponto é o valor do Z-offset.

![Bico a 0,1 mm da mesa, a altura de uma folha A4](img/cr-touch-manual/zoffset-folha-a4.png)

| 1. Prepare → Move Axis | 2. Move Z mostrando o valor (no exemplo, −2.6) |
|---|---|
| ![Menu Move Axis](img/cr-touch-manual/v2-move-axis.png) | ![Move Z com valor negativo](img/cr-touch-manual/v2-move-z.png) |

#### A.2 Inserir o valor de compensação do eixo Z

Anote o valor e salve:

1. **Prepare → Auto home → Z-offset**, e digite o valor confirmado no passo anterior.
2. **Control → Storage configuration** (salvar a configuração).

| 3. Z-offset com o valor digitado | 4. Control | 5. Storage configuration |
|---|---|---|
| ![Z-offset -2.60](img/cr-touch-manual/v2-zoffset-valor.png) | ![Menu Control](img/cr-touch-manual/v2-control.png) | ![Storage configuration](img/cr-touch-manual/v2-storage.png) |

> *Nota do guia:* o valor do exemplo (−2,60) é só ilustração; o seu será diferente. Relatos de fórum dizem que o campo *Move Z* pode não aceitar valores negativos e que o item **Z-offset** é o que aceita (veja [1.4](cr-touch-placa-4-2-2.md#14-z-offset-e-nivelamento)).

#### A.3 Iniciar o nivelamento

Na tela inicial, selecione **Level**. A impressora inicia o nivelamento automático.

![Tela inicial com o botão Level](img/cr-touch-manual/v2-level.png)

#### A.4 Impressão de teste

Depois do nivelamento, imprima um modelo de teste para verificar. Caminho: **Print from SD Card → Model Test** (o modelo de teste deve ser preparado por você).

![Seleção do arquivo de teste no cartão](img/cr-touch-manual/v2-teste.png)

- **Teste aprovado:** o nivelamento foi concluído e você já pode imprimir.
- **Teste reprovado:** se a impressão do modelo falhar, ajuste novamente o **Probe Z Offset** e salve as configurações até o resultado ser bom.
- **Se o nivelamento falhar:** volte o valor do Z-offset para **0** e reinicie o nivelamento. **Caso contrário, o bico pode bater na mesa de impressão.**

### Roteiro B: impressoras de menu azul (como a Ender-3 Pro)

#### B.1 Obter o valor do Z-offset

Mesmo procedimento do roteiro A: **Prepare → Auto Home → Move Axis → Move Z**, parando a cerca de 0,1 mm do bico (folha A4).

| Prepare | Move Axis → Motion → Move Z | Valor do Move Z |
|---|---|---|
| ![Info Screen, Prepare](img/cr-touch-manual/pro-prepare.png) | ![Motion, Move Z](img/cr-touch-manual/pro-motion.png) | ![Move Z: -003.0](img/cr-touch-manual/pro-move-z.png) |

#### B.2 Inserir o valor de compensação do eixo Z

Anote o valor e siga: **Prepare → Auto home → Control → Bed Leveling → Probe Z offset →** digite o valor do Z-offset **→ Store Settings**.

| Control | Probe Z Offset (exemplo: −0.300) | Store Settings |
|---|---|---|
| ![Info Screen, Control](img/cr-touch-manual/pro-control.png) | ![Probe Z Offset -0.300](img/cr-touch-manual/pro-probe-z-offset.png) | ![BL Touch, Store Settings](img/cr-touch-manual/pro-store.png) |

Outro exemplo do manual, com o Probe Z Offset em **−3,100**:

![Probe Z Offset -3.100](img/cr-touch-manual/pro-exemplo-zoffset.png)

#### B.3 Nivelar a mesa

Selecione **Bed Leveling** e depois **Level Bed**. Caminho: **Control → Bed Leveling → Level Bed**. A quantidade de pontos de toque varia por modelo; no exemplo da Ender-3, são **9 pontos**.

| Bed Leveling | Level Bed | Ponto 1/9 | Ponto 9/9 | Concluído |
|---|---|---|---|---|
| ![](img/cr-touch-manual/pro-bed-leveling.png) | ![](img/cr-touch-manual/pro-level-bed.png) | ![](img/cr-touch-manual/pro-probing-1.png) | ![](img/cr-touch-manual/pro-probing-9.png) | ![](img/cr-touch-manual/pro-ready.png) |

#### B.4 Impressão de teste

Caminho: **Print from SD Card → Model Test** (o arquivo é preparado por você).

![Lista de modelos de teste no cartão](img/cr-touch-manual/pro-teste.png)

Os critérios são os mesmos do roteiro A: teste aprovado, teste reprovado (ajustar o Probe Z Offset e salvar) e, se o nivelamento falhar, **voltar o Z-offset para 0** e reiniciar, para o bico não bater na mesa.

## Passo 5: ajuste no fatiador (Creality Slicer)

Para que cada impressão nivele a mesa sozinha, o G-code inicial precisa chamar o nivelamento.

1. Abra o **Creality Slicer**.
2. Vá em **Settings → Printer → Manage Printers**.
3. Clique em **Machine Settings**.
4. No **Start G-code**, troque `G28` por **`G28` seguido de `G29`** (`G28` faz o home dos eixos e `G29` executa o nivelamento automático).

![Machine Settings com G28 e G29 no Start G-code](img/cr-touch-manual/slicer-start-gcode.png)

```gcode
G28 ; home dos eixos
G29 ; nivelamento automático
```

> *Nota do guia:* o mesmo vale para Cura, PrusaSlicer e OrcaSlicer: ponha `G29` (ou `M420 S1 Z2`, conforme o firmware) logo depois do `G28` no G-code inicial. As diferenças entre nivelamento bilinear e UBL estão na [tabela da seção 1.4](cr-touch-placa-4-2-2.md#14-z-offset-e-nivelamento).

## Resumo em uma página

| Etapa | O que fazer |
|---|---|
| 0 | Desconectar o fim de curso do Z; mesa fria. |
| 1 | Formatar o SD, copiar **um** firmware CR Touch para a placa certa, ligar e esperar ~10 s. |
| 2 | Sensor no suporte (2× M3×6), suporte no cabeçote (2× M3×8), cabo preso no chicote. |
| 3 | Plugue de 5 pinos no conector Z Stop. |
| 4 | Medir o Z-offset (~0,1 mm, folha A4), salvar, **Level**, imprimir um teste. Se falhar, Z-offset de volta a 0. |
| 5 | Start G-code: `G28` + `G29`. |
