# Pendências — o que vale conferir e ajustar

O conteúdo novo foi escrito de memória, sem pesquisa na web e sem abrir os programas. Esta lista reúne o que tem maior chance de estar impreciso. Marque `[x]` conforme for conferindo.

## 1. Segurança elétrica (conferir antes de seguir qualquer passo)

**Contexto do dono:** placa provavelmente **4.2.2** (confirmar em casa pela serigrafia, ao abrir a caixa da placa) e **CR Touch** já comprado. Não usou o OrcaSlicer; já usou Cura e PrusaSlicer.

- [x] `printer.cfg` do Klipper (4.2.2): comparado com o arquivo oficial `printer-creality-ender3-v2-2020.cfg`. Pinos de X/Y/Z, hotend, mesa, ventilador e endstops conferem. **Corrigido:** extrusor `dir_pin` (sem `!`), `rotation_distance` 34.406 (era 33.5, valor da 4.2.7), `restart_method: command`. **Corrigido:** o texto dizia que os pinos da 4.2.2 e 4.2.7 eram iguais; não são (confirmado no arquivo oficial `generic-creality-v4.2.7.cfg`).
- [x] Pinos `PB0`/`PB1` do CR Touch: batem com `PROBE_IN`/`PROBE_OUT` do arquivo oficial da 4.2.7. Para a **4.2.2** isso ainda não foi confirmado por fonte oficial.
- [x] SKR Mini E3 V3: cabeçalho do arquivo oficial confere (STM32G0B1, 8KiB bootloader, USB; gravar como `firmware.bin`). Os pinos do guia não estavam escritos, apontam para o arquivo oficial. O guia agora diz como gravar. Ainda não conferi o "Clock Reference 8 MHz" e "USB (PA11/PA12)" do menuconfig.
- [ ] **Em casa:** abrir a caixa e anotar a revisão impressa na placa (esperado: 4.2.2) e se a tela é a DWIN original.
- [ ] `ender3v2/instalacao/eletronica.md`: pinagem do BLTouch/CR Touch, fusível original da placa, conector do sensor de filamento e pads SWD do ST-Link. Conferir com a serigrafia da revisão da sua placa.
- [x] Pinagem/cores do CR Touch: nenhuma fonte confirma a tabela de cores do Reddit (fontes divergem). A tabela foi **removida**; o guia agora manda usar o cabo do kit, conferir a serigrafia `G V IN G OUT` e medir antes de ligar. Novo documento: `ender3v2/instalacao/cr-touch-placa-4-2-2.md` (dois caminhos: sem Klipper e com Klipper).
- [x] Pinos `PB0` (controle) e `PB1` (sinal) na 4.2.2: confirmados no Marlin oficial (`pins_CREALITY_V4.h`, usado pela 4.2.2 e 4.2.7).
- [x] Fontes lidas depois do primeiro levantamento: texto do manual no agregador manuals.plus (comunidade, parece derivado da listagem da Amazon; **não é o PDF oficial**), tutorial da Makersupplies e wiki do mriscoc. Incorporado em `cr-touch-placa-4-2-2.md`: suporte da Ender-3 V2 rotulado na ilustração, cartão SD de 8 GB ou menos, fluxo bilinear x UBL no G-code inicial, passo a passo do display.
- [ ] **Decisão sua:** firmware Marlin com **UBL** (`BLTUBL`) ou **bilinear** (`BLT`)? O guia explica os dois, mas confirme na lista de arquivos da release do mriscoc qual variante existe antes de baixar.
- [ ] A ilustração do Reddit é a mesma arte de divulgação do produto: as cores dos fios nela são ilustrativas. O guia já não usa tabela de cores.
- [ ] **Quando o CR Touch chegar:** ler o manual impresso da caixa e comparar com `cr-touch-placa-4-2-2.md` (função de cada fio, LED). Se o plugue for diferente do conector da placa, não improvisar.
- [ ] CR Touch, sem fonte oficial: nome/pasta do firmware da Creality para V2 + 4.2.2; offsets do suporte da Creality (medir com paquímetro); códigos de piscada do LED; significado de "Alt04"; se precisa de `probe_with_touch_mode` no Klipper.
- [ ] Conferir o link e a versão do Professional Firmware (mriscoc) antes de baixar; o arquivo citado (`Ender3V2-422-BLTUBL-MPC-20260106.bin`) era o da release de 06/01/2026 na pesquisa.
- [ ] Offsets do BLTouch (`{ -44, -10, 0 }`) e posições dos parafusos de nivelamento no `printer.cfg`. São só exemplos.
- [ ] Passos do Sonic Pad: estão em visão geral. Seguir o manual da Creality.

## 2. Slicers (nomes de opções, menus e atalhos)

> Você já usou Cura e PrusaSlicer, então pode conferir esses dois de cabeça ou abrindo o programa. O OrcaSlicer é o menos testado: vale confrontar com a wiki oficial antes de confiar nos nomes.

- [ ] `apendice-slicers/prusaslicer/ferramentas-e-recursos.md`: confirmar se o PrusaSlicer 2.6–2.9 tem menu nativo de calibração (temperatura, flow, retração, max volumetric speed). O texto traz procedimentos manuais por não ter certeza.
- [ ] PrusaSlicer: fuzzy skin pintada (2.8/2.9), Shrinkage (XY) (2.7+), nomes dos parâmetros dos suportes orgânicos, teclas de zoom e câmera, e o perfil Creality Ender-3 V2 em Other Vendors.
- [ ] OrcaSlicer: nomes exatos de "Avoid crossing walls" e "Octo/Klipper" como host type, atalhos de teclado e faixas padrão dos testes de calibração. Confrontar com a wiki oficial.
- [ ] OrcaSlicer: a importação de perfis `.ini` do PrusaSlicer está descrita como parcial.
- [ ] Cura: Coasting, Draft Shield e nomes das opções de Tree Support variam por versão. A instalação e o Preview foram escritos com base no Cura 5.x.
- [ ] Cura: preencher **X/Y min** e **Gantry Height** da Ender 3 V2 em `instalacao-e-configuracao.md`. O guia manda conferir porque não havia valor confiável.
- [ ] `05-fatiamento.md`: a tabela "Onde ajustar cada coisa" usa nomes de campo de memória e pode divergir por versão.
- [ ] `07-calibracao-e-troubleshooting.md`: a tabela de "onde mudar" nos três slicers tem o mesmo risco.

## 3. Correções que fiz em conteúdo original (revisar se concorda)

Marcadas no texto como "Correção" em `03-materiais-filamentos.md`:

- [ ] Nylon: mesa de 45-50 ºC para 70-90 ºC, bico para 240-270 ºC, e cola de bastão é PVP, não PVA.
- [ ] PETG: ventoinha em 30-50% (antes "desligada nos primeiros 10 mm") e mesa de 70-85 ºC.
- [ ] PC: mesa de 80 ºC para 90-110 ºC e ventoinha de 100% para 0-30%.
- [ ] PET x PETG esclarecido; PLA só compostável em compostagem industrial; ABS é só moderadamente higroscópico; PVA degrada acima de ~220 ºC.
- [ ] `02-escolhendo-impressora.md`: BLTouch/CR Touch não é sensor indutivo (trocado no texto).

## 4. Preços, modelos e mercado

- [ ] `02-escolhendo-impressora.md`: modelos, specs e faixas de preço são um retrato de 2025/2026. Atualizar antes de usar para decidir compra.
- [ ] `01-lojas-e-mercado.md`: regras de importação (Remessa Conforme, impostos) e links de lojas. Conferir se continuam válidos.
- [ ] `ender3v2/manual-upgrade.md` e `instalacao/*`: preços em R$ são aproximados.
- [ ] `ender3v2/guia-venda.md`: faixa de preço de venda da Ender 3 V2 usada. Comparar com anúncios atuais.
- [ ] `03-materiais-filamentos.md`: a lista de fornecedores tem links antigos. Testar quais ainda funcionam.

## 5. Estrutura e qualidade geral

- [ ] Ler `05-fatiamento.md` com calma: foi montado a partir do texto do Cura e pode ter trechos que ainda soam como "guia do Cura".
- [ ] `ender3v2/manual-upgrade.md`: as seções 12 a 34 são resumos que apontam para `instalacao/`. Decidir se prefere o conteúdo inteiro no arquivo principal.
- [ ] Renderizar os `.md` (preview do VS Code ou GitHub) para ver tabelas, blocos de código e imagens. Eu verifiquei links e âncoras, mas não a renderização.
- [ ] Decidir se `PENDENCIAS.md` fica no repositório ou se vira issue/anotação pessoal.
