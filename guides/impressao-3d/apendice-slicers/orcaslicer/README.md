# Dominando o OrcaSlicer

O **OrcaSlicer** é um slicer (fatiador) gratuito e de código aberto para impressão 3D FDM. É um fork do **Bambu Studio** (que por sua vez deriva do **PrusaSlicer**, que deriva do Slic3r), mantido pela comunidade a partir do projeto original de SoftFever. Ele herdou a interface moderna do Bambu Studio e o motor de fatiamento do PrusaSlicer, e acrescentou o que o torna popular entre quem tem impressoras "abertas" (Creality, Voron, Prusa, Anycubic, Elegoo etc.): **calibração integrada**, **pressure advance adaptativo**, **scarf seam**, **perfis prontos para centenas de impressoras** e muitos controles finos que o Cura esconde ou não tem.

Este guia assume que você já leu o [capítulo de fatiamento (conceitos)](../../05-fatiamento.md): conceitos como o **tripé da impressão** (configuração da impressora, configuração de fatiamento, operação da máquina), relação **camada x velocidade x temperatura**, **skirt/brim/raft**, **bridging** e **infill como suporte interno** não são repetidos aqui em profundidade. O foco é **onde cada coisa fica no OrcaSlicer, o que cada opção faz e como calibrar**.

> **Sobre versões**: o OrcaSlicer evolui rápido. Este guia foi escrito com base na linha **2.x** (2.2/2.3). Nomes de opções em inglês são os da interface; onde uma opção só existe em versões recentes, ou onde o comportamento depende da versão ou do firmware, isso está indicado. Se uma opção não aparecer no seu menu, use a **caixa de busca** (lupa) no topo das abas de configuração e confira se o modo está em **Advanced** ou **Expert**.

> **Sobre valores numéricos**: todos os números deste guia são **pontos de partida** para uma Ender 3 V2 com bico 0.4 mm. Cada máquina, bico, lote de filamento e firmware muda o resultado — por isso existe o capítulo de calibração.

## Estrutura deste guia

Para não virar um arquivo gigante, o guia foi dividido em três partes:

| Arquivo | Conteúdo |
| :--- | :--- |
| **README.md** (este) | Introdução, instalação, setup wizard, adicionar a Ender 3 V2, Marlin x Klipper, conexão com a impressora, interface e modos |
| [configuracoes.md](configuracoes.md) | Printer settings, Filament settings e Process settings aba por aba (Quality, Strength, Speed, Support, Multimaterial, Others) |
| [calibracao-ferramentas.md](calibracao-ferramentas.md) | Calibração integrada, ferramentas de objeto, troca de cor/pausa, G-code preview, timelapse, perfis, atalhos, troubleshooting, receitas, equivalência com Cura/PrusaSlicer e links |

## Índice deste arquivo

1. [Por que OrcaSlicer (e quando preferir Cura/Prusa)](#1-por-que-orcaslicer-e-quando-preferir-curaprusa)
2. [Download e instalação](#2-download-e-instalação)
3. [Setup wizard (primeira execução)](#3-setup-wizard-primeira-execução)
4. [Adicionando a Ender 3 V2](#4-adicionando-a-ender-3-v2)
5. [Marlin x Klipper](#5-marlin-x-klipper)
6. [Conectando à impressora (Moonraker / OctoPrint)](#6-conectando-à-impressora-moonraker--octoprint)
7. [A interface: Prepare, Preview, Device](#7-a-interface-prepare-preview-device)
8. [Modos Simple, Advanced e Expert](#8-modos-simple-advanced-e-expert)
9. [Preferências úteis](#9-preferências-úteis)
10. [Fluxo de trabalho recomendado](#10-fluxo-de-trabalho-recomendado)

---

## 1. Por que OrcaSlicer (e quando preferir Cura/Prusa)

| Ponto | OrcaSlicer | Cura | PrusaSlicer |
| :--- | :--- | :--- | :--- |
| Licença | Gratuito, código aberto (AGPL) | Gratuito, código aberto | Gratuito, código aberto (AGPL) |
| Calibração integrada | **Sim** (temperatura, fluxo, PA, retração, vol. speed, VFA...) | Não (só modelos externos/plugins) | Não |
| Pressure advance no perfil | **Sim**, inclusive adaptativo | Não nativo | Parcial (via G-code) |
| Scarf seam (costura suave) | **Sim** (2.2+) | Não | Não |
| Seam painting / support painting | Sim | Só suporte (blocker/enforcer) | Sim |
| Perfis prontos de impressoras | Muitos | Muitos | Muitos |
| Perfil de Ender 3 V2 | Sim (vendor Creality) | Sim | Sim |
| Aceleração por tipo de linha | **Sim** | Sim | Parcial |
| Conexão direta (Moonraker/OctoPrint) | Sim | Via plugin | Sim |
| Curva de aprendizado | Média | Baixa | Média |

> **Dica**: se você está começando e a impressora imprime bem com o Cura, não há pressa em migrar. Mas assim que quiser **calibrar de verdade** (fluxo, PA, temperatura por torre) sem sair do slicer, o OrcaSlicer entrega muito mais.

---

## 2. Download e instalação

Fonte oficial e confiável: **GitHub do projeto** — https://github.com/SoftFever/OrcaSlicer/releases

(O site https://orcaslicer.com leva ao mesmo projeto. Evite baixar de sites de terceiros.)

### Windows

1. Abra a página de **Releases** e escolha a versão estável mais recente (marcada como **Latest**). Evite **nightly**/**beta**/**rc** a menos que precise de um recurso específico.
2. Em **Assets**, baixe o instalador `.exe` (algo como `OrcaSlicer_Windows_Installer_V2.x.x.exe`). Há também uma versão **portátil** (`.zip`) que não instala nada no sistema — útil para testar versões lado a lado.
3. Execute o instalador. O OrcaSlicer usa o componente **Microsoft Edge WebView2 Runtime** para a tela inicial e algumas janelas; no Windows 10/11 atualizados ele normalmente já está presente. Se o instalador oferecer instalá-lo, aceite.
4. Abra o programa. Na primeira execução o **setup wizard** aparece (próxima seção).

> **Cuidado**: se a janela do OrcaSlicer abrir em branco/preta ou travar na inicialização (comum em PCs com GPU integrada antiga), o problema costuma ser driver de vídeo ou WebView2 ausente. Atualizar o driver e instalar o WebView2 resolve a maioria dos casos.

### Outros sistemas

* **Linux**: AppImage nas releases (`chmod +x`) ou Flatpak (Flathub).
* **macOS**: `.dmg` nas releases (versões para Apple Silicon e Intel).

### Onde ficam os dados do usuário (Windows)

Perfis, configurações e backups ficam em `%APPDATA%\OrcaSlicer` (cole esse caminho no Explorer). Subpastas relevantes (a estrutura pode variar um pouco entre versões):

| Pasta | Conteúdo |
| :--- | :--- |
| `user\default\machine` | Seus perfis de impressora (.json) |
| `user\default\filament` | Seus perfis de filamento |
| `user\default\process` | Seus perfis de processo (qualidade) |
| `system` | Perfis oficiais baixados (não edite — são sobrescritos em atualizações) |

> **Dica**: faça backup da pasta `user` de vez em quando. Ela guarda toda a sua calibração.

---

## 3. Setup wizard (primeira execução)

Na primeira abertura, o assistente de configuração (**Setup Wizard**) guia as etapas abaixo. Os nomes exatos das telas podem variar entre versões 2.x.

1. **Boas-vindas / licença** — aceite os termos.
2. **Região** (escolha de região/servidor de perfis) — escolha a mais próxima (ex.: *Others*/*Rest of World* ou *North America*). Afeta de onde perfis e atualizações são baixados, não o fatiamento.
3. **Seleção de impressora** (**Select Printers**) — lista de fabricantes. Procure **Creality** e marque **Creality Ender-3 V2** com bico **0.4 mm**. Pode marcar várias impressoras.
4. **Seleção de filamentos** (**Select Filaments**) — marque os que vai usar: ao menos **Generic PLA**, **Generic PETG**, **Generic ABS**, **Generic TPU**. Dá para adicionar depois.
5. **Concluir** (**Finish**).

> **Observação**: a etapa de **Network plug-in** (plugin de rede da Bambu) só interessa a quem tem impressora Bambu Lab. **Pode ignorar** — não é necessária para Ender 3 V2, Klipper ou OctoPrint.

Depois do wizard você cai na **Home**. Para abrir o editor, clique em **Prepare**. Para repetir o wizard mais tarde, procure **Configuration Wizard** no menu de configuração/ajuda (o local exato varia por versão).

---

## 4. Adicionando a Ender 3 V2

### Caminho A — Perfil pronto da Creality (recomendado)

Se você marcou a **Creality Ender-3 V2** no wizard, ela já aparece no seletor de impressora (seção **Printer**, na barra lateral esquerda da aba **Prepare**). O perfil traz:

* Volume de impressão **220 × 220 × 250 mm**.
* Bico 0.4 mm, filamento 1.75 mm.
* G-code de início/fim e limites de máquina adequados ao firmware Marlin padrão.
* Perfis de **processo** já ligados ao modelo (variações de 0.2 mm Standard, mais finos e mais grossos — os nomes exatos variam por versão).

> **Dica**: se o perfil não aparecer, clique no ícone de engrenagem ao lado do seletor de impressora (adicionar/remover impressoras) e marque a **Ender-3 V2**.

### Caminho B — Perfil Custom (impressora modificada ou não listada)

Útil se você trocou o firmware/placa, tem uma variante (Ender 3 V2 Neo, Ender 3 S1 etc.) ou quer tudo do zero:

1. No wizard (ou no menu de adicionar impressora), escolha a opção de **impressora customizada** (*Custom Printer*).
2. Dê um nome, escolha **bico 0.4 mm** e **filamento 1.75 mm**.
3. Preencha o formato da mesa (**Printable area**, 220 × 220, origem 0,0) e **Printable height** (250 mm).
4. Salve e complete os ajustes em **Printer settings** ([Configurações, seção 1](configuracoes.md#1-printer-settings)).

### Checklist mínimo de Printer settings para a Ender 3 V2

| Opção (Printer settings) | Valor sugerido | Observação |
| :--- | :--- | :--- |
| **Printable area** | 220 x 220 (origem 0x0) | Com BLTouch/CR Touch, considere margem nas bordas por causa do offset da sonda |
| **Printable height** | 250 mm | |
| **G-code flavor** | **Marlin 2** (fábrica) ou **Klipper** (só após upgrade) | Veja a seção 5 |
| **Nozzle diameter** | 0.4 mm | Deve coincidir com o bico físico |
| **Extruder type** | Bowden (original) ou Direct Drive (com upgrade) | Muda retração e PA |
| **Retraction length** | Bowden ~4–6 mm a 40–50 mm/s / Direct drive (upgrade) ~0.5–1.5 mm | Calibre no teste de retração |
| **Max nozzle / bed temperature** (limites dos perfis de filamento) | Bico ≤ ~240 °C / mesa ≤ ~100 °C | Hotend de fábrica com tubo PTFE até o bico; confira na sua versão do slicer onde ficam esses limites |
| **Machine start G-code** | Ver bloco abaixo | Usa variáveis do Orca |
| **Machine end G-code** | Ver bloco abaixo | |

Exemplo de **Machine start G-code** para Marlin (variáveis do OrcaSlicer):

```gcode
M220 S100 ; reset feedrate
M221 S100 ; reset flow
G90 ; coordenadas absolutas
M82 ; extrusão absoluta (ajuste se "Use relative E distances" estiver ligado)
M140 S[bed_temperature_initial_layer_single] ; esquenta mesa (sem esperar)
M104 S[nozzle_temperature_initial_layer] ; esquenta bico (sem esperar)
G28 ; home
; G29 ; só com CR Touch/BLTouch instalado (a V2 não tem sensor de fábrica)
M190 S[bed_temperature_initial_layer_single] ; espera mesa
M109 S[nozzle_temperature_initial_layer] ; espera bico
G92 E0
G1 Z2 F3000
G1 X10 Y20 Z0.3 F5000 ; linha de purga
G1 X10 Y150 Z0.3 F1500 E15
G1 X10.4 Y150 Z0.3 F5000
G1 X10.4 Y20 Z0.3 F1500 E30
G92 E0
G1 Z2 F3000
```

> **Cuidado**: as variáveis `[bed_temperature_initial_layer_single]` e `[nozzle_temperature_initial_layer]` são as do OrcaSlicer 2.x. Se você copiar G-code do Cura (`{material_bed_temperature_layer_0}`) ou do PrusaSlicer (`[first_layer_temperature]`), as variáveis podem **não** ser substituídas. Confira o G-code gerado na primeira vez. O perfil oficial da Creality já vem com um start G-code funcional — só edite se souber o que está fazendo. Com **CR Touch/BLTouch**, adicione `G29` (ou `M420 S1` para restaurar um mesh salvo) conforme o seu firmware.

Exemplo de **Machine end G-code**:

```gcode
G91 ; relativo
G1 E-3 F1800 ; retrai
G1 Z10 F600 ; sobe
G90 ; absoluto
G1 X0 Y220 F3000 ; estaciona
M104 S0 ; desliga bico
M140 S0 ; desliga mesa
M106 S0 ; desliga fan
M84 X Y E ; libera motores (mantém Z)
```

---

## 5. Marlin x Klipper

A escolha está em **Printer settings > Basic information > G-code flavor**. Valores relevantes: **Marlin 2**, **Marlin legacy** e **Klipper** (existem outros — RepRap, Repetier, Smoothieware etc. — que você não usa na Ender). A Ender 3 V2 sai de fábrica com **Marlin** (placa 4.2.2/4.2.7): use **Marlin 2**. A coluna Klipper da tabela só vale depois do upgrade opcional.

| Aspecto | Marlin | Klipper |
| :--- | :--- | :--- |
| G-code flavor | **Marlin 2** | **Klipper** |
| Onde o firmware roda | Na placa da impressora | Placa + computador auxiliar (Raspberry Pi etc.) |
| Pressure Advance | Só se o Marlin tiver **Linear Advance** compilado (`M900 K`). O firmware **original da Ender 3 V2 geralmente não tem** | **Nativo** (`SET_PRESSURE_ADVANCE`) |
| Limites de aceleração/velocidade | Orca pode emitir `M201/M203/M204/M205` (opção **Emit limits to G-code**) | Definidos no `printer.cfg`; o Orca pode emitir `SET_VELOCITY_LIMIT` |
| Jerk x Junction deviation | Jerk clássico ou Junction Deviation (conforme compilação) | Usa `square_corner_velocity` (equivalente conceitual); jerk do slicer é ignorado |
| Input shaping | Marlin 2.1.x recente, se compilado com `INPUT_SHAPING` | Nativo, com acelerômetro (ADXL345) e `SHAPER_CALIBRATE` |
| Macros de início/fim | Escritas no **Machine start/end G-code** | Normalmente macros `PRINT_START`/`PRINT_END` no `printer.cfg` |
| Cancelar objeto durante a impressão | Limitado | Suportado via `[exclude_object]` |

> **Dica**: ao migrar para Klipper (veja a [seção 10 do manual de upgrade](../../ender3v2/manual-upgrade.md#10-klipper--input-shaping-velocidade)), mude o **G-code flavor** para **Klipper** e reduza o **Machine start G-code** a uma chamada de macro, por exemplo:
>
> ```gcode
> PRINT_START BED=[bed_temperature_initial_layer_single] EXTRUDER=[nozzle_temperature_initial_layer]
> ```
>
> e o **Machine end G-code** a `PRINT_END`. Nomes e parâmetros das macros são os que **você** definiu no `printer.cfg` — não existe padrão universal.

### Klipper: lembretes

* Ative **Label objects** e **Exclude objects** (Process > Others > G-code output) para poder cancelar objetos individuais no Mainsail/Fluidd.
* O **pressure advance** do filamento (Filament settings) é emitido pelo Orca no início da impressão. Se você também fixa PA no `printer.cfg`, o valor do slicer prevalece durante a impressão. Escolha um lugar só para manter o valor.
* Nas calibrações com torre (PA tower), o Orca emite comandos de acordo com o flavor (`TUNING_TOWER` no Klipper, `M900` no Marlin).

### Marlin: lembretes

* Se o firmware **não** tem Linear Advance, deixe **Enable pressure advance** desligado e não confie no teste de PA (não haverá diferença visível).
* Só ative **Enable arc fitting** (Quality > Precision, converte segmentos em arcos G2/G3) se o firmware tiver suporte a arcos (`ARC_SUPPORT`).
* O firmware original da Ender 3 V2 tem fila de movimentos pequena: resoluções muito baixas e curvas muito densas podem causar micro-travadas. Aumentar **Resolution** (Quality > Precision) ajuda.

---

## 6. Conectando à impressora (Moonraker / OctoPrint)

O Orca pode **enviar o G-code direto** para a impressora e iniciar a impressão, sem cartão SD. Isso só faz sentido se a impressora estiver em rede com um servidor: **Klipper+Moonraker** (Mainsail/Fluidd) ou **OctoPrint** (com Marlin).

### Passo a passo

1. Na aba **Prepare**, ao lado do seletor de impressora, clique no ícone de **Physical printer** (adicionar impressora física; em algumas versões fica no menu de edição de impressora).
2. Na janela:
   * **Name**: um nome para a impressora.
   * **Host type**: **OctoPrint** para OctoPrint; para Klipper/Moonraker use **Octo/Klipper** (nome usado em várias versões; se na sua versão for diferente, escolha o tipo equivalente — Moonraker aceita a API compatível com OctoPrint para envio de arquivos).
   * **Hostname, IP or URL**: IP do Raspberry (ex.: `192.168.1.50`) ou hostname (`octopi.local`). Se for porta não padrão, inclua (`192.168.1.50:7125` para Moonraker direto).
   * **API Key / Password**: no OctoPrint, crie em *Settings > API*. No Moonraker normalmente **não é necessário** se sua rede estiver em `trusted_clients`.
3. Clique em **Test**. Sucesso confirma a comunicação.
4. Salve. A barra de ações passa a ter o botão **Upload** / **Print** ao lado de **Slice plate**.

### Ações após fatiar

| Ação | O que faz |
| :--- | :--- |
| **Upload** / **Send** | Envia o `.gcode` para a impressora, sem iniciar |
| **Upload and Print** | Envia e inicia a impressão |
| **Export G-code** | Salva o arquivo localmente (cartão SD) |

### Aba Device

Para conexões Moonraker/OctoPrint, a aba **Device** pode carregar a **interface web** do servidor (Mainsail, Fluidd, OctoPrint) dentro do Orca, permitindo controlar a impressora sem sair do programa. Em impressoras Bambu Lab ela mostra controles nativos.

> **Cuidado**: nunca exponha OctoPrint/Mainsail diretamente na internet sem autenticação. Use VPN (Tailscale/WireGuard) para acesso remoto.

> **Dica**: se o **Test** falhar, confira (a) IP/hostname e porta, (b) firewall do PC, (c) se o serviço está rodando (`systemctl status moonraker` / `octoprint`), (d) HTTPS com certificado autoassinado — há opção para ignorar a verificação do certificado (nome varia por versão).

### Sem rede: cartão SD

Em Marlin puro sem OctoPrint, use **Export G-code** (Ctrl+G) e copie para o cartão SD. Nomes de arquivo curtos e sem acentos evitam problemas no display da Ender.

---

## 7. A interface: Prepare, Preview, Device

A barra superior tem as abas **Home**, **Prepare**, **Preview**, **Device** e **Calibration** (as abas disponíveis variam um pouco por versão e por tipo de impressora).

### Prepare

Onde você monta a mesa e configura o fatiamento.

| Área | O que tem |
| :--- | :--- |
| **Barra lateral esquerda** | Seletores de **Printer**, **Filament**, **Process**; botões de edição de preset; alternância **Global / Objects** (configuração global ou por objeto); o seletor de **modo**; a **lista de objetos** |
| **Vista 3D central** | A mesa e os modelos; mover/girar/escalar com os gizmos |
| **Barra de ferramentas superior** | Add, Delete, Delete all, **Arrange**, **Orient**, Split, **Variable layer height**, **Assemble**, **Cut**, **Measure**, **Text**/Emboss, vistas (Iso, Top, Front...) |
| **Botões inferiores** | **Slice plate**, **Slice all** (todas as placas), **Export G-code**, **Print/Upload** |
| **Abas de placas** (plates) | Várias mesas virtuais no mesmo projeto (multi-plate) |

### Preview

Aparece depois de fatiar. Mostra o resultado camada a camada:

* **Slider vertical** (direita): percorre as camadas; é onde se adiciona **troca de cor** ou **pausa**.
* **Slider horizontal** (inferior): percorre os movimentos dentro da camada.
* **Legenda** com modos de cor (Line Type, Speed, Fan speed, Temperature, Layer time, **Volumetric flow rate** etc.): inspecione velocidade, vazão e tempo de camada.
* **Estatísticas**: tempo estimado, filamento usado, tempo por tipo de linha.

### Device

Monitoramento e controle da impressora (ver seção 6). Em Marlin sem rede, fica sem função.

### Fluxo mental

```
Prepare (monta + configura) → Slice plate → Preview (inspeciona) → Export/Print
```

---

## 8. Modos Simple, Advanced e Expert

Há um seletor de modo na barra de configurações que controla **quantas opções aparecem**:

| Modo | Mostra | Quando usar |
| :--- | :--- | :--- |
| **Simple** | Só o essencial (altura de camada, perímetros, infill, suporte, brim) | Começando; imprimir uma peça rápido |
| **Advanced** | Quase tudo que um usuário comum ajusta | Uso diário |
| **Expert** | **Tudo**, incluindo opções finas (aceleração por tipo de linha, wall transitions, parâmetros de scarf seam, G-code custom) | Calibração e perfis refinados |

> **Dica**: para acompanhar este guia, ative **Expert**. Muitas das opções citadas só aparecem em Advanced/Expert. Você pode voltar a Simple depois de montar seus perfis.

Ferramentas de organização:

* **Show modified values only** / indicadores de valor alterado: mostram só o que você mudou em relação ao perfil base. Útil para auditar um perfil.
* **Compare presets**: compara dois perfis lado a lado.
* **Search** (lupa): busca uma opção pelo nome em inglês.
* Ícones ao lado de cada opção indicam se o valor é o do perfil de sistema ou foi modificado (com seta para voltar ao valor original).

---

## 9. Preferências úteis

Em **Preferences** (menu de configurações do programa):

| Opção | Efeito |
| :--- | :--- |
| **Language** | Idioma da interface. Existe tradução pt-BR, mas **os nomes em inglês são os usados em tutoriais e na comunidade** — manter em inglês facilita seguir este guia |
| **Units** | Unidades (métrico) |
| **Auto backup** | Salva cópias automáticas do projeto aberto (recomendado) |
| **Default page** | Qual aba abre ao iniciar |
| **Associate files** | Abrir `.3mf`/`.stl` direto no Orca |
| **Update built-in presets automatically** | Atualiza perfis oficiais (seus perfis de usuário não são alterados) |
| **Network plug-in** | Só para Bambu Lab — ignorar na Ender |

(Os nomes exatos e a organização das preferências variam por versão.)

---

## 10. Fluxo de trabalho recomendado

1. Selecione **Printer** (Ender-3 V2 0.4), **Filament** (ex.: Generic PLA) e **Process** (ex.: 0.20 mm Standard).
2. **Importe** o modelo (Ctrl+I ou arraste). Posicione, use **Orient** se fizer sentido e **Arrange** com várias peças.
3. Ajuste: perímetros, infill, suportes, brim — mudando **só o necessário** e salvando como **perfil de usuário**.
4. **Slice plate** (Ctrl+R) e confira no **Preview**: costura, primeira camada, pontes, suportes, tempo, vazão volumétrica.
5. **Export G-code** ou **Upload and Print**.
6. Se algo falhar: use o [troubleshooting](calibracao-ferramentas.md#7-troubleshooting-defeito--causa--opção) antes de mudar vários parâmetros ao mesmo tempo.
7. Para um **filamento novo**: rode a sequência de calibração (temperatura → fluxo → PA → retração → vol. speed; na V2 de fábrica, pule o PA se o firmware não tiver Linear Advance) de [Calibração e ferramentas](calibracao-ferramentas.md#1-calibração-integrada) e salve como perfil de filamento.

Continua em: [Configurações aba por aba](configuracoes.md).
