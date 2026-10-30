# Dominando o PrusaSlicer — Do zero ao avançado

O **PrusaSlicer** é um slicer (fatiador) gratuito e de código aberto (licença AGPL) mantido pela Prusa Research. É um *fork* do **Slic3r** (de onde herda o motor de fatiamento e muitos nomes de opções), mas hoje evoluiu bastante: suportes orgânicos, gerador de perímetros Arachne, pintura de suportes/costura/cores, altura de camada variável, modificadores por região, cortes, booleanas de malha e muito mais. Funciona com **qualquer impressora FDM** (não só Prusa) e também faz SLA/resina.

Este guia complementa o [Fatiamento — Conceitos](../../05-fatiamento.md). Os conceitos físicos (tripé da impressão, camada x temperatura x velocidade, retração, skirt/brim/raft, bridging) **não mudam de slicer** — aqui o foco é *onde fica cada coisa no PrusaSlicer* e como ajustar.

> **Versões**: este guia considera o PrusaSlicer **2.6 a 2.9**. Onde o nome ou a existência de uma opção muda entre versões, está indicado. Se algo não aparecer na sua tela, confira se está no modo **Expert** (ver [seção 3](#3-modos-simple-advanced-e-expert)) e qual versão você tem (`Help > About PrusaSlicer`).

> **Nomes de opções**: mantive o nome **em inglês, exatamente como aparece na interface**, seguido da explicação em português. Os valores numéricos são **pontos de partida típicos**, não verdades absolutas — dependem da máquina, do filamento e da marca.

## Índice dos arquivos deste guia

| Arquivo | Conteúdo |
|---|---|
| **README.md** (este) | Instalação, Configuration Wizard, modos, interface, presets e perfis |
| [print-settings.md](print-settings.md) | Aba **Print Settings** página por página (camadas, infill, skirt/brim, suportes, velocidade, multi-extrusor, avançado, saída) |
| [filament-printer-ender3v2.md](filament-printer-ender3v2.md) | Abas **Filament Settings** e **Printer Settings** + configuração completa da **Ender 3 V2** (Bowden x direct drive, G-code de início/fim) |
| [ferramentas-e-recursos.md](ferramentas-e-recursos.md) | Ferramentas da barra lateral, modificadores, cortar/mesclar, troca de cor/pausa, multi-material, pós-processamento, visualizador de G-code, calibração, Pressure/Linear Advance, Shape Gallery |
| [troubleshooting-receitas-referencia.md](troubleshooting-receitas-referencia.md) | Troubleshooting (defeito → causa → opção), receitas PLA/PETG/ABS/TPU, atalhos, Marlin x Klipper, tabela Cura → PrusaSlicer e links oficiais |

## Sumário deste arquivo

1. [Download e instalação (Windows)](#1-download-e-instalação-windows)
2. [Configuration Wizard](#2-configuration-wizard)
3. [Modos Simple, Advanced e Expert](#3-modos-simple-advanced-e-expert)
4. [Anatomia da interface](#4-anatomia-da-interface)
5. [Presets e perfis: salvar, herdar, compatibilidade](#5-presets-e-perfis-salvar-herdar-compatibilidade)
6. [Fluxo de trabalho básico (do STL ao G-code)](#6-fluxo-de-trabalho-básico-do-stl-ao-g-code)
7. [Preferences (configurações do aplicativo)](#7-preferences-configurações-do-aplicativo)
8. [Linha de comando e pastas de configuração](#8-linha-de-comando-e-pastas-de-configuração)

---

## 1. Download e instalação (Windows)

* Página oficial: https://www.prusa3d.com/page/prusaslicer/ (leva ao download do instalador).
* Todas as versões (inclusive *alpha/beta/RC* e versões antigas): https://github.com/prusa3d/PrusaSlicer/releases
* Formatos típicos para Windows (varia conforme o release): **instalador** (`.exe`/`.msi`) ou **ZIP portátil** (basta extrair e rodar `prusa-slicer.exe`; útil para ter várias versões lado a lado).
* Requisito: Windows 64 bits (versões recentes exigem Windows 10 ou superior — confira na página do release).

Passos:

1. Baixe a versão **estável** mais recente (evite alpha/beta para produção).
2. Execute o instalador e siga o assistente. Ele cria atalhos: **PrusaSlicer** (o fatiador) e **PrusaSlicer G-code Viewer** (visualizador independente — ver [Ferramentas e recursos](ferramentas-e-recursos.md)).
3. Na primeira execução abre o **Configuration Wizard** (próxima seção).

> **Cuidado — gráfico**: o PrusaSlicer usa OpenGL. Em PCs com driver de vídeo antigo ou só vídeo integrado muito velho, a janela 3D pode ficar preta, travar ou fechar. **Primeiro atualize o driver** (NVIDIA/AMD/Intel). Em notebooks híbridos, force o uso da GPU dedicada nas configurações de gráficos do Windows para o `prusa-slicer.exe`. Se persistir, consulte a Base de Conhecimento da Prusa (help.prusa3d.com), que documenta soluções para problemas de OpenGL.

> **Dica — versões lado a lado**: dados de usuário (presets) ficam em `%APPDATA%\PrusaSlicer`. Versões diferentes compartilham essa pasta, e uma versão **mais nova** pode gravar configurações que uma **mais antiga** não entende. Antes de atualizar, faça backup (`File > Export > Export Config Bundle`) e/ou use `Configuration > Take Configuration Snapshot`.

## 2. Configuration Wizard

Abre no primeiro uso e pode ser reaberto em `Configuration > Configuration Wizard` (atalho de menu). Também serve para **adicionar outros perfis de impressora/filamento** depois. As páginas (a ordem exata varia um pouco por versão) são:

| Página | O que faz |
|---|---|
| **Welcome** | Apresentação; explica que o assistente pode ser reaberto depois. |
| **Prusa FFF / Prusa MSLA** | Lista os modelos oficiais da Prusa (MK3S/MK4/MINI/XL...). Marque o que tiver. Se você **não tem Prusa**, não marque nada. |
| **Other Vendors** | Perfis de **outros fabricantes** que a Prusa distribui (Creality, Anycubic, Artillery, Elegoo, Voron etc. — a lista muda conforme a versão). Para a Ender 3 V2: em **Creality**, marque **Creality Ender-3 V2** com bico 0,4 mm (confira na sua versão do slicer se o nome é exatamente esse). **Se não estiver, use Custom Printer.** |
| **Custom Printer** | Marque *Define a custom printer profile* e dê um **nome** (ex.: `Ender3V2`). Abre uma sequência de páginas para criar uma impressora do zero. |
| **Firmware Type** | Escolha o **G-code flavor**: Marlin (Legacy), **Marlin 2** (Ender 3 V2 de fábrica, e a maioria das Marlin atuais), Klipper (versões recentes), RepRap/Sprinter, RepRapFirmware, Repetier etc. Define dialetos de M-codes. |
| **Bed Shape and Size** | Dimensões da mesa (Ender 3 V2: 220 x 220) e origem (0, 0 no canto frontal esquerdo). |
| **Build Volume** | **Max print height** (altura máxima de impressão — Ender 3 V2: ~250 mm). Página presente em versões recentes. |
| **Filament and Nozzle Diameters** | **Nozzle Diameter** (0,4 mm) e **Filament Diameter** (1,75 mm). |
| **Nozzle and Bed Temperatures** | Temperaturas iniciais de bico e mesa (ex.: 200/60 para PLA) — viram os valores do preset de filamento criado. Na V2 de fábrica, nunca mais de ~240 ºC no bico (hotend com PTFE) e ~100 ºC na mesa. |
| **Filaments** | Escolha perfis de filamento (de Prusa e dos fabricantes selecionados) que aparecerão no combo de filamentos. |
| **Updates** | Liga/desliga *Check for application updates* e *Update built-in presets automatically*. Recomendo ligar a atualização de presets. |
| **Reload from disk** | Opções de recarga de arquivos externos. |
| **View mode** | Escolhe o modo de visualização: **Simple / Advanced / Expert**. |
| **Other Vendors / Configuration Sources** | Em algumas versões, gerenciamento de fontes de perfis. |
| **Finish** | Aplica e cria os presets. |

> **Dica**: se o Wizard for criar uma impressora custom, ele gera **três** presets com o nome que você deu — um de **Print**, um de **Filament** e um de **Printer**. Depois ajuste cada um (o [Filament, Printer e Ender 3 V2](filament-printer-ender3v2.md) tem a configuração completa da Ender 3 V2).

> **Importante**: o Wizard **não** escreve um *Start G-code* bom para a sua máquina — ele deixa o padrão genérico. Revise o **Start/End G-code** manualmente (ver Filament, Printer e Ender 3 V2).

## 3. Modos Simple, Advanced e Expert

Canto superior direito (ou `Configuration > Mode`) há o seletor de modo. O modo **só controla a visibilidade das opções** — não muda nenhum valor.

| Modo | Para quem | O que mostra |
|---|---|---|
| **Simple** | Iniciante | Só o essencial: altura de camada, perímetros, infill, suporte, skirt/brim, temperaturas, retração básica. |
| **Advanced** | Usuário intermediário | Adiciona velocidades, parte da calibração, múltiplos extrusores, mais opções de suporte, cooling, ferramentas de pintura. |
| **Expert** | Tudo | Todas as opções (extrusion width, aceleração, G-code substitutions, Arachne, overlap, slicing mode, machine limits etc.). |

> **Dica**: se um parâmetro citado em tutorial "não existe" na sua tela, **mude para Expert**. Quase sempre é isso. Dica prática: use Expert, mas mexa em poucas opções por vez.

Os ícones coloridos ao lado de cada opção ajudam a ler o estado (ver seção 5): cadeado fechado verde = igual ao preset de sistema; cadeado aberto = diferente do sistema; seta laranja = modificado e ainda não salvo.

## 4. Anatomia da interface

* **Barra superior de abas**: `Plater` (a mesa virtual) · `Print Settings` · `Filament Settings` · `Printer Settings` (a ordem exata varia entre versões) — o **tripé do 05**: *Printer Settings* = configurações da impressora; *Print Settings + Filament Settings* = fatiamento; operação da máquina continua sendo mecânica.
* **Plater** (a mesa):
  * **Painel direito (sidebar)**: combos de preset **Print settings**, **Filament**, **Printer**; lista de objetos (**Object list**); propriedades do objeto/peça selecionados (**Info**, posição, rotação, escala); botões **Slice now / Export G-code**.
  * **Barra de ferramentas vertical** à esquerda (ícones): Add, Delete, Delete all, Arrange, Copy/Paste, Add instance, Remove instance, Split to objects/parts, Layers editing (Variable layer height), Undo/Redo, Search, e (em versões recentes) botões de ferramentas.
  * **Visões**: 3D (`Tab` alterna entre **3D editor** e **Preview**).
* **Barra de menus**: `File`, `Edit`, `Window`, `View`, `Configuration`, `Help`. (Em algumas versões `Window` contém **Shape Gallery**, **Compare Presets**, **Print Host Upload Queue**.)
* **Object list**: clique com o botão direito num objeto para ver modificadores, suportes, altura por faixa (**Height range modifier**), configurações por objeto, etc.

Ver [Ferramentas e recursos](ferramentas-e-recursos.md) para o uso detalhado das ferramentas.

## 5. Presets e perfis: salvar, herdar, compatibilidade

O PrusaSlicer organiza as configurações em **três tipos de preset**, cada um com seu combo e sua aba:

| Tipo | Aba | Exemplos de conteúdo |
|---|---|---|
| **Print** | Print Settings | Altura de camada, perímetros, infill, velocidades, suportes. |
| **Filament** | Filament Settings | Temperaturas, fan, retração específica, custom G-code por filamento. |
| **Printer** | Printer Settings | Mesa, bico, G-code inicial/final, retração, limites de máquina. |

### 5.1 Preset de sistema x de usuário

* **System presets** (marcados com cadeado e fornecidos pela Prusa/fabricantes) **não podem ser sobrescritos**.
* Ao alterar qualquer valor, o nome do preset ganha `(modified)`. Clique no **ícone de disquete (Save)** → dê um nome → vira **user preset**, que **herda** do preset de sistema (aparece na aba como *"inherits..."*).
* **Seta/Reset**: o ícone de seta circular volta ao valor do preset **salvo**; o ícone de cadeado volta ao valor do **preset de sistema** pai.
* **Rename / Delete preset**: ícones ao lado do disquete.
* **Detach from system preset**: o preset deixa de herdar (vira independente, então não recebe mais atualizações do preset de sistema pai).
* Ao trocar de preset com alterações não salvas, o diálogo **Unsaved Changes** oferece: **Transfer** (leva as mudanças para o novo preset), **Discard** (descarta) ou **Save** (salva). Ele existe também ao fechar o programa.

### 5.2 Compatibilidade (aba *Dependencies*)

No final de cada aba há **Dependencies**:

* **Compatible printers** / **Compatible print profiles** / **Compatible prints**: define a quais impressoras e perfis de print aquele filamento/perfil se aplica. Se você desmarcar *All*, escolhe manualmente na lista.
* **Compatible printers condition** / **Compatible prints condition**: expressão lógica (ex.: `nozzle_diameter[0]==0.4`) que mostra o preset só quando verdadeira — é assim que perfis Prusa aparecem só para o bico certo.
* **Show incompatible print and filament presets** (botão na aba *Printer Settings*/nas abas, ou no combo): mostra os presets escondidos por incompatibilidade em vermelho. **Se um preset "sumiu", provavelmente ficou incompatível** com a impressora selecionada.

> **Dica**: para ter filamentos e perfis de qualidade aparecendo na sua impressora custom, deixe **Compatible printers = All** (ou escolha explicitamente seu printer preset).

### 5.3 Ferramentas de gerenciamento

* **Compare presets** (`Window > Compare Presets`): compara dois presets lado a lado e mostra só as diferenças — ótimo para ver o que seu perfil mudou em relação ao de sistema.
* **Take Configuration Snapshot / Configuration Snapshots** (`Configuration`): salva e restaura estados completos da configuração. Faça um antes de atualizar versões ou mexer muito.
* **Export / Import** (`File > Export > Export Config` ou `Export Config Bundle`; `File > Import > Import Config / Import Config Bundle`): `.ini` único (config atual) ou *bundle* (todos os presets de usuário). Útil para backup e migrar entre PCs.
* **Projetos 3MF** (`File > Save Project`): grava o modelo **e** as configurações usadas. Reabrir o `.3mf` restaura tudo (peças, modificadores, pintura de suporte, troca de cor, presets "modified"). **Sempre salve em 3MF**, não só STL.

### 5.4 Boas práticas de organização

* Crie **um preset de Print por objetivo**: `0.20 qualidade`, `0.28 rápido`, `0.12 detalhe`, `mecânico (4 perimeters, 40% gyroid)`.
* Crie **um preset de Filament por marca/material** (PLA da marca A tem temperatura diferente da B).
* Crie **um preset de Printer por configuração física**: `Ender3V2 Bowden` (a de fábrica); `Ender3V2 Direct Drive`, `Ender3V2 CR Touch` ou bico 0.6 só se fizer esses upgrades (retração, G-code inicial e limites mudam).
* Nomeie de forma consistente, p. ex.: `PLA - MarcaX - 205C`.

## 6. Fluxo de trabalho básico (do STL ao G-code)

1. **Selecione** os 3 presets (Print/Filament/Printer) na sidebar do Plater.
2. **Adicione o modelo**: `Ctrl+I` (*Import STL/3MF/STEP/OBJ/AMF*) ou arraste o arquivo para a janela. (STEP é aceito em versões mais recentes; confirme na sua.)
3. **Posicione**: botão `F` (*Place on face*) para deitar uma face na mesa; `R` rotação; `S` escala; `M` mover; `A` *Arrange*.
4. Ajuste **suportes, brim, altura de camada variável, modificadores** (ver Print Settings e Ferramentas e recursos).
5. Clique em **Slice now**. Confira na aba **Preview**: tempo estimado, uso de filamento, camadas, ponte, costura.
6. **Export G-code** (`Ctrl+G`). Copie para o cartão SD e imprima — ou envie direto por **OctoPrint/PrusaLink/Moonraker** (ver Ferramentas e recursos).

> **Dica — antes de imprimir**: arraste o *slider* vertical na Preview e percorra as primeiras 5 camadas para ver se o *first layer* tem contato com a mesa em toda a base, se existe *bridge* onde não deveria e se a costura (*seam*) está em local aceitável.

## 7. Preferences (configurações do aplicativo)

`Configuration > Preferences` (`Ctrl+P`). Opções úteis (nomes e localização variam um pouco por versão):

| Opção | Efeito |
|---|---|
| **Automatically check for new versions / Update built-in Presets automatically** | Mantém app e perfis em dia. |
| **Associate .3mf / .stl files to PrusaSlicer** | Duplo clique abre no PrusaSlicer. |
| **Default for new project / Remember output directory** | Comportamentos ao abrir/exportar. |
| **Show sidebar collapse button** | Recolhe a sidebar para ganhar espaço. |
| **Use perspective camera / Use free camera** | Câmera perspectiva (padrão) ou ortográfica; câmera livre (sem trava de "cima"). |
| **Zoom to mouse cursor** | Zoom na posição do mouse. |
| **Use custom size for toolbar icons** | Aumenta ícones em tela 4K. |
| **Units** | Metric/Inches. |
| **Suppress "Look for..."/dialogs** | Silencia avisos. |
| **Order object by** | Ordem na lista de objetos. |

> **Dica**: se você importa STL de CAD em polegadas, o `Import` pergunta se o modelo parece estar em polegadas e oferece escalar 25,4x.

## 8. Linha de comando e pastas de configuração

O PrusaSlicer instala também um executável de console (`prusa-slicer-console.exe`) usado para automação:

```
prusa-slicer-console.exe --export-gcode --load meu_config.ini --output saida.gcode modelo.stl
prusa-slicer-console.exe --help
```

(`--help` lista todas as flags da sua versão; use-o para confirmar a sintaxe exata.) Útil para fatiar em lote ou em scripts. Opções também podem ser sobrescritas na CLI (`--layer-height 0.2` etc.).

Pastas de dados do usuário no Windows (`%APPDATA%\PrusaSlicer`):

| Pasta | Conteúdo |
|---|---|
| `print\`, `filament\`, `printer\` | Seus presets de usuário (`.ini`). |
| `vendor\` | Perfis de sistema baixados. |
| `PrusaSlicer.ini` | Configurações do aplicativo. |
| `snapshots\` | Snapshots de configuração. |

`Help > Show Configuration Folder` abre essa pasta direto.

Continue para: [Print Settings](print-settings.md).
