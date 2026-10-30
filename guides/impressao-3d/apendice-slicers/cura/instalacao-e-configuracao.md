# Cura — Instalação, Configuração Inicial e Interface

> Parte do guia [guia do Cura](README.md). Esta página cobre tudo o que vem **antes** de mexer nos parâmetros de fatiamento: instalar, cadastrar a impressora, G-code inicial/final, perfis, Marketplace e fluxo básico de uso.

## Índice

1. [Instalação](#1-instalação)
2. [Adicionando a impressora (exemplo: Ender 3 V2)](#2-adicionando-a-impressora-exemplo-ender-3-v2)
3. [Start G-code e End G-code](#3-start-g-code-e-end-g-code)
4. [Perfis de material e de qualidade](#4-perfis-de-material-e-de-qualidade)
5. [Interface: Recommended x Custom e visibilidade das opções](#5-interface-recommended-x-custom-e-visibilidade-das-opções)
6. [Preparando o modelo na mesa](#6-preparando-o-modelo-na-mesa)
7. [Preview, estimativas e exportação](#7-preview-estimativas-e-exportação)
8. [Marketplace e plugins](#8-marketplace-e-plugins)
9. [Scripts de pós-processamento](#9-scripts-de-pós-processamento)
10. [Modificadores e configurações por modelo](#10-modificadores-e-configurações-por-modelo)
11. [Pausar em altura / troca de cor](#11-pausar-em-altura--troca-de-cor)

---

## 1. Instalação

* Baixe a versão estável no site oficial: https://ultimaker.com/software/ultimaker-cura/ (a UltiMaker mantém o Cura como software open source — o código está no GitHub `Ultimaker/Cura`).
* Windows e macOS têm instalador; no Linux o formato distribuído é **AppImage** (dê permissão de execução: `chmod +x UltiMaker-Cura-*.AppImage`).
* Na primeira execução o Cura abre um assistente: aceite a licença, faça (ou pule) o login na conta UltiMaker e **adicione a impressora**. O login só é necessário para sincronizar perfis/plugins na nuvem e para o Marketplace "assinado" — não é obrigatório para fatiar.
* Versões: este guia usa nomes de opções do **Cura 5.x**. Em versões 4.x alguns nomes e a localização de opções diferem; use a barra de busca de configurações para localizar.

> **Dica**: mantenha o Cura atualizado, mas **não atualize no meio de um projeto**. Atualizações maiores podem alterar valores padrão de perfis e resultados anteriores deixam de ser reproduzíveis. Exporte seus perfis antes (veja seção 4).

> **Idioma**: o Cura pode ser usado em português (`Preferências > Configurar o Cura > Geral > Idioma`), mas **este guia usa sempre os nomes em inglês** das opções, que são os usados em tutoriais, fóruns e na barra de busca de quem estiver na interface em inglês. Se usar em PT-BR, procure as opções pela tradução equivalente.

---

## 2. Adicionando a impressora (exemplo: Ender 3 V2)

`Settings > Printer > Add Printer...`

* **Add a non-networked printer** → procure na lista por **Creality > Creality Ender-3 V2** (as versões recentes do Cura trazem perfil para as séries Ender-3 / Ender-3 V2 / Ender-3 S1 etc.). Se não achar, use **Custom > Custom FFF printer** e preencha manualmente.
* Depois de adicionar, abra `Settings > Printer > Manage Printers... > Machine Settings` para conferir/ajustar os dados abaixo.

### Printer Settings (Machine Settings)

| Campo (inglês) | O que é | Valor para Ender 3 V2 |
| :--- | :--- | :--- |
| X (Width) | Largura útil da mesa | 220 mm |
| Y (Depth) | Profundidade útil | 220 mm |
| Z (Height) | Altura útil | 250 mm |
| Build plate shape | Formato da mesa | Rectangular |
| Origin at center | Origem (0,0) no centro da mesa | **Desligado** (a Ender usa origem no canto) |
| Heated bed | Possui mesa aquecida | Ligado |
| Heated build volume | Câmara aquecida | Desligado |
| G-code flavor | Dialeto do G-code | **Marlin** (firmware de fábrica da V2, placa 4.2.2/4.2.7). Se um dia migrar para Klipper (upgrade opcional), mantenha Marlin: o Klipper aceita G-code estilo Marlin |

### Printhead Settings

* **X min / Y min / X max / Y max**: distâncias do bico até as bordas do cabeçote (em relação ao bico). Servem para o Cura evitar colisões no modo *One at a Time* e para calcular margens. O perfil oficial já traz valores; só mexa se você **trocou o cabeçote/duto de ventilação** (ex.: ao instalar Direct Drive ou duto Hero Me/Petsfang, o cabeçote muda).
* **Gantry Height**: altura entre a mesa e a barra do eixo X. No modo *One at a Time*, peças mais altas que esse valor não são impressas sequencialmente. Meça o seu — varia conforme a configuração da máquina (na Ender 3 V2 é a distância da ponta do bico até a parte de baixo do perfil do eixo X; o valor do perfil pronto pode não bater com a sua máquina, confira na sua versão do Cura).
* **Number of Extruders**: 1.
* **Apply Extruder offsets to GCode**: deixe desligado numa máquina de um bico.

### Extruder 1

* **Nozzle size**: 0.4 mm (ajuste se trocar o bico — **o Cura não detecta o bico real**).
* **Compatible material diameter**: 1.75 mm.
* **Nozzle offset X/Y**: 0.
* **Cooling Fan Number**: 0.

> **Cuidado**: o campo "Nozzle size" influencia diretamente a **largura de linha** e os cálculos de paredes. Se você trocou o bico para 0.6 mm e esqueceu de alterar aqui, as peças saem com sub-extrusão e dimensões erradas.

> **Limites da Ender 3 V2 de fábrica** (o Cura não os conhece; é você quem respeita nos perfis de material): hotend com **tubo PTFE até o bico**, então **no máximo ~240 °C** no bico (acima disso o PTFE degrada e solta vapores); mesa de vidro Carborundum com **~100 °C** no máximo; extrusora **Bowden**; bico M6 de 0.4 mm. Materiais que pedem mais de 240 °C (Nylon, PC, alguns ABS/ASA) só depois do [hotend all-metal](../../ender3v2/instalacao/hotend-extrusao.md).

---

## 3. Start G-code e End G-code

Ficam na mesma tela (`Machine Settings`). O **Start G-code** roda antes da primeira camada; o **End G-code**, ao final da impressão. O Cura substitui as variáveis entre chaves `{...}` pelos valores do perfil atual.

### Start G-code (exemplo comentado para Ender 3 V2 / Marlin)

```gcode
; --- Start G-code ---
M220 S100                         ; reseta fator de velocidade
M221 S100                         ; reseta fator de fluxo
G90                               ; coordenadas absolutas
M82                               ; extrusor em modo absoluto
M140 S{material_bed_temperature_layer_0}      ; começa a aquecer a mesa (sem esperar)
M104 S{material_print_temperature_layer_0}    ; começa a aquecer o bico (sem esperar)
G28                               ; home de todos os eixos
; G29                             ; descomente se tiver BLTouch/CR Touch (mapa de mesa)
G1 Z10 F3000                      ; sobe o bico
M190 S{material_bed_temperature_layer_0}      ; espera a mesa
M109 S{material_print_temperature_layer_0}    ; espera o bico
G92 E0                            ; zera extrusor
G1 X0.4 Y20 Z0.3 F5000            ; vai para o início da linha de purga
G1 X0.4 Y200 Z0.3 F1500 E15       ; linha de purga (E15 é o necessário para encher o bico)
G1 X0.7 Y200 Z0.3 F5000
G1 X0.7 Y20 Z0.3 F1500 E30        ; segunda linha de purga
G92 E0
G1 Z2 F3000                       ; sobe para evitar arrastar a purga
```

### End G-code (exemplo)

```gcode
; --- End G-code ---
G91                    ; coordenadas relativas
G1 E-3 F1800           ; retrai um pouco para evitar fio
G1 Z+10 F3000          ; levanta o bico
G90                    ; volta para absoluto
G1 X0 Y220 F3000       ; estaciona o cabeçote e traz a mesa para frente
M106 S0                ; desliga ventoinha da peça
M104 S0                ; desliga bico
M140 S0                ; desliga mesa
M84                    ; solta os motores
```

### Variáveis úteis do Cura no G-code

| Variável | Significado |
| :--- | :--- |
| `{material_print_temperature}` | Temperatura de impressão |
| `{material_print_temperature_layer_0}` | Temperatura da 1ª camada |
| `{material_bed_temperature}` | Temperatura da mesa |
| `{material_bed_temperature_layer_0}` | Temperatura da mesa na 1ª camada |
| `{machine_width}`, `{machine_depth}`, `{machine_height}` | Dimensões da mesa |

> **Dica**: a Ender 3 V2 **não tem sensor de nivelamento de fábrica**: mantenha o `G29` comentado e nivele à mão. Só depois de instalar o **CR Touch/BLTouch** (com o firmware certo para a sua placa) inclua `G29` após o `G28` (ou `M420 S1` para reaplicar um mapa salvo). Com **Linear Advance** habilitado no firmware (em geral **não** vem ativo no Marlin de fábrica da V2; se `M900` responder "Unknown command", não tem), inclua `M900 K<valor>` no Start G-code (veja [Técnicas avançadas e calibração](tecnicas-avancadas-e-calibracao.md#pressure-advance--linear-advance)).

> **Cuidado**: uma linha de purga mal posicionada pode colidir com os clipes da mesa ou sair da área útil. Faça um teste com a mesa vazia e acompanhe a primeira linha. Com **mesa de vidro, PEI ou mesa flexível**, a altura Z da purga pode precisar de ajuste.

> **Klipper (só após upgrade)**: a V2 vem com Marlin; se você migrar para Klipper, o ideal é usar macros `START_PRINT` / `END_PRINT` no `printer.cfg` e chamar no Cura apenas `START_PRINT BED={material_bed_temperature_layer_0} EXTRUDER={material_print_temperature_layer_0}` (os nomes dos parâmetros são definidos por você na macro). Veja o [manual de upgrade](../../ender3v2/manual-upgrade.md#10-klipper--input-shaping-velocidade).

---

## 4. Perfis de material e de qualidade

O Cura organiza as configurações em dois níveis:

* **Material profile**: temperaturas, fluxo, ventoinha, retração típica de cada filamento (PLA, PETG, ABS, TPU...). Selecione em `Material` no topo da tela. Para impressoras de terceiros, o Cura traz o material **Generic** (Generic PLA, Generic PETG, Generic ABS, Generic TPU, Generic Nylon, Generic PVA, etc.) — são ponto de partida, não valores calibrados para o *seu* rolo.
* **Quality profile / Intent**: "Draft", "Standard", "Fine" etc., que principalmente alteram layer height e velocidades. Os nomes e valores variam por impressora.

Quando você muda qualquer parâmetro, o perfil fica marcado como **"Custom"** (modificado). Você pode:

* **Discard** — descarta as mudanças e volta ao perfil original.
* **Keep** — leva as mudanças para outro perfil/material.
* **Create profile from current settings/override** (`Preferences > Configure Cura > Profiles > Create`) — grava um perfil novo e persistente, ex.: `Ender3V2 - PETG - 0.2 - Padrao`.
* **Export / Import** — gera um arquivo `.curaprofile` para backup e compartilhamento.

> **Dica**: crie **um perfil por combinação material + objetivo** e dê nomes claros. Perfil "Meu perfil 3" não diz nada daqui a três meses.

### Materiais personalizados

`Preferences > Configure Cura > Materials`: dá para criar um material a partir de um existente (**Duplicate**), com nome de marca, cor, diâmetro, e então definir temperatura, mesa e demais campos. Isso é útil para ter, por exemplo, "PLA Marca X Preto" com a temperatura calibrada por torre de temperatura.

### Backup de configuração

* Perfis: `Export` na tela de perfis (`.curaprofile`).
* Pasta de configuração do Cura (contém impressoras, materiais, preferências): no Windows fica em `%APPDATA%\cura\<versão>`; no Linux `~/.local/share/cura/<versão>` e `~/.config/cura/<versão>`. Copie essa pasta para migrar de máquina.
* **Projeto 3MF** (`File > Save Project`): salva modelos, posições **e** todas as configurações usadas — a melhor forma de poder reimprimir exatamente a mesma peça.

---

## 5. Interface: Recommended x Custom e visibilidade das opções

No painel direito (Print Settings) existem dois modos:

* **Recommended**: poucos controles — Profile (qualidade), Infill (%), Support (liga/desliga + onde), Adhesion (liga/desliga). Bom para o dia a dia depois de ter perfis calibrados.
* **Custom**: lista completa, organizada em categorias (ver [Configurações por categoria](configuracoes-por-categoria.md)).

### Setting Visibility

`Preferences > Configure Cura > Settings > Setting Visibility` define quantas opções aparecem:

* **Basic**, **Advanced**, **Expert**, **All** — "All" mostra tudo (centenas de opções). **Custom** é o seu conjunto personalizado: marque só as que usa.

Dicas de interface (modo Custom):

* **Barra de busca**: digite parte do nome em inglês (ex.: `retraction`, `seam`, `ironing`) e todas as opções relacionadas aparecem, mesmo as ocultas pelo nível de visibilidade.
* **Ícone de estrela (pin)** à esquerda da opção: fixa a configuração na parte superior, sempre visível.
* **Ícone de engrenagem/resetar** ao lado do valor: volta ao valor padrão do perfil. Quando a opção tem uma **fórmula** (valor calculado), o botão de "recalcular" devolve o valor automático.
* **Passar o mouse** sobre o nome da opção mostra o tooltip com a descrição e o valor do perfil padrão.
* Opções alteradas em relação ao perfil recebem um indicador visual ao lado do valor, e o painel mostra um botão para descartar/manter as mudanças.

---

## 6. Preparando o modelo na mesa

Formatos de entrada: **STL**, **OBJ**, **3MF** (preferível — guarda unidade, posição e múltiplos objetos) e **AMF**; também abre imagens (gera relevo/lithophane) e arquivos X3D/glTF conforme versão.

### Ferramentas laterais (atalhos padrão)

| Ferramenta | Atalho | Para que serve |
| :--- | :--- | :--- |
| Move | `T` | Mover (X/Y/Z); botão **Lay flat** deita a peça na face atual |
| Scale | `S` | Escalar (uniforme ou por eixo); campo em mm e em % |
| Rotate | `R` | Girar nos 3 eixos; **Lay flat** e **Select face to align to the build plate** |
| Mirror | `M` | Espelhar em X/Y/Z |
| Per Model Settings | `P` | Configurações individuais por modelo (ver seção 10) |
| Support Blocker | `E` | Cria um bloco que **impede suportes** naquela região |

### Orientação da peça (decisão que vale mais que muita configuração)

* **Resistência**: a peça é mais fraca **entre camadas** (eixo Z). Oriente de modo que a carga principal seja suportada ao longo das linhas, e não tentando "descolar" camadas.
* **Superfície de apoio**: a face na mesa fica mais lisa e precisa; o topo e as inclinações marcam degraus. Coloque a face mais importante na mesa.
* **Menos suporte**: gire para reduzir overhangs maiores que ~45º. Suporte em face visível deixa marcas.
* **Furos**: furos verticais saem redondos; furos horizontais (deitados) ficam ligeiramente ovais e podem precisar de suporte/ajuste.
* **Cantos e planicidade**: peças longas e finas deformam mais; considere diagonal na mesa e/ou Brim.
* **Dimensões**: ajuste *Horizontal Expansion* em vez de escalar o modelo para corrigir tolerâncias (ver [Configurações por categoria](configuracoes-por-categoria.md#3-walls-shell--paredes)).

### Posicionamento

* A área cinza ao redor da peça indica margens (skirt/brim/suportes e limite do cabeçote).
* **Arrange All Models** (menu `Edit` ou clique direito) organiza várias peças; **Group Models** agrupa as selecionadas e **Merge Models** une em um único objeto para compartilhar as configurações.
* Peças em lados opostos da mesa podem ter ligeiras diferenças de qualidade se a mesa estiver desnivelada — para peças de precisão, imprima no centro.

---

## 7. Preview, estimativas e exportação

1. Clique **Slice** — o Cura gera o G-code e mostra **tempo estimado**, **comprimento/peso de filamento**.
2. Abra **Preview** e use a barra vertical para percorrer as camadas. Em **Color scheme** use **Line Type** para ver cada tipo de movimento:
   * Vermelho = parede externa; verde = parede interna; amarelo = infill; ciano = suporte; laranja/amarelo escuro = top/bottom (skin); azul = viagem (travel).
   * As cores exatas podem variar levemente conforme versão; use a legenda do próprio Cura.
3. Verifique: espessura de paredes, buracos no topo, regiões com "Gaps" faltando, suportes onde você realmente quer, localização da costura (seam).
4. Salve em **SD Card**/**Save to Disk**. Nomes de arquivo curtos e sem acentos evitam problemas em displays de impressoras mais simples.

> **Dica**: o Preview em modo **Line Type** com o **simulation view** (animação) é a melhor ferramenta para descobrir *antes* de gastar filamento que uma parede fina não foi impressa ou que um suporte ficou preso numa região inacessível.

> **Estimativas**: o tempo estimado costuma ser **menor** que o real, porque o Cura não simula perfeitamente aceleração e jerk do firmware. Em impressoras com aceleração baixa (Ender 3 V2 de fábrica) o desvio pode chegar a 20-40% — meça e calcule seu fator de correção.

---

## 8. Marketplace e plugins

`Marketplace` (canto superior direito) tem duas abas:

* **Plugins**: ferramentas extras (ver lista na [página principal](README.md#plugins-úteis)).
* **Materials**: perfis de fabricantes de filamento.

É necessário reiniciar o Cura após instalar plugins. Plugins ficam em `%APPDATA%\cura\<versão>\plugins` (Windows).

Plugins/extensões úteis (além dos já listados no guia principal):

* **Pause at Height / Filament Change** — não são plugins, mas scripts de pós-processamento (seção 9).
* **Cura OctoPrint Plugin**: envia o G-code direto a um servidor OctoPrint na rede.
* **Settings Guide**: explica cada opção no próprio Cura.

> **Cuidado**: instale plugins de fontes confiáveis (Marketplace oficial). Plugins executam código no seu computador.

---

## 9. Scripts de pós-processamento

`Extensions > Post Processing > Modify G-Code` → botão **Add a script**. Os scripts rodam, **em ordem**, sobre o G-code já gerado (a ordem pode importar). Os scripts são salvos junto com o G-code ao fatiar de novo — lembre-se de revisá-los ao trocar de perfil.

Scripts mais úteis (nomes como aparecem em inglês no Cura):

| Script | Para que serve |
| :--- | :--- |
| **Pause at height** | Pausa em uma altura (Z) ou número de camada: troca de cor, inserir porcas/ímãs. Ver seção 11. |
| **Filament Change** | Insere `M600` em uma camada (troca de filamento). Depende do firmware ter pausa avançada. |
| **Insert at layer change** | Insere G-code arbitrário em cada camada ou em camada específica. |
| **Change at Z** (a "Tweak at Z") | Muda parâmetros em uma altura Z: velocidade, fluxo, temperatura do bico/mesa, ventoinha, retração. Excelente para torres de teste. |
| **Search and Replace** | Substitui texto no G-code (ex.: trocar comandos). |
| **Display Progress on LCD** | Envia `M117` com progresso (%, camada) ao display. |
| **Time Lapse** | Estaciona o cabeçote a cada camada para foto (disponibilidade varia por versão). |

> **Dica**: para uma **torre de temperatura**, o script *Change at Z* (alterando "Hotend Temperature" em alturas definidas) é a forma de fazer sem precisar de modelos especiais — basta fatiar uma torre com blocos de mesma altura.

---

## 10. Modificadores e configurações por modelo

Ferramenta **Per Model Settings** (`P`): com um modelo selecionado, clique em **Select settings** e escolha quais opções serão individuais (ex.: `Infill Density`, `Wall Line Count`, `Support`...). Valores aplicados ali valem **só para aquele modelo**.

### Mesh Type (tipos de modelo)

Selecione o modelo e escolha o tipo na própria ferramenta (ou no clique direito):

| Tipo (inglês) | O que faz |
| :--- | :--- |
| **Normal model** | Modelo normal. |
| **Print as support** | O modelo vira suporte (você controla onde fica). |
| **Modify settings for overlaps** | Onde o modelo se sobrepõe a outro, as configurações escolhidas mudam (ex.: mais paredes/infill só em uma região de parafuso). |
| **Don't support overlaps** | Não gera suporte automático onde há sobreposição. |
| **Modify settings for infill of other models** (nome varia conforme versão) | Altera só o infill na região sobreposta. |

### Exemplos práticos

* **Região com infill 100% só ao redor de um furo de parafuso**: crie um cilindro maior que o furo, sobreponha ao modelo, tipo *Modify settings for overlaps*, e defina `Infill Density = 100` e `Wall Line Count` maior. Você ganha resistência sem imprimir tudo maciço.
* **Blocos de suporte manual**: use *Support Blocker* (`E`) para impedir suportes em um buraco interno ou onde atrapalharia.
* **Alturas de camada diferentes**: a `Layer Height` é global e não pode variar por modelo na mesma mesa. Para variar ao longo de Z use *Adaptive Layers*; para infill em camadas mais grossas use `Infill Layer Thickness`.
* **Texto em relevo com outra velocidade/fluxo**: modificador para a região, ajustando `Print Speed` ou `Flow`.

> **Cuidado**: nem toda opção pode ser sobrescrita por modelo (as que alteram a estrutura global, como temperatura base, adesão, `Layer Height` e G-code, não podem). O Cura só lista as opções permitidas.

---

## 11. Pausar em altura / troca de cor

`Extensions > Post Processing > Modify G-Code > Add a script > Pause at height`

Campos principais (nomes como no Cura):

| Campo | Função |
| :--- | :--- |
| **Pause at** | `Height` (altura Z) ou `Layer No.` |
| **Pause Height** / **Pause Layer** | Altura/camada onde pausa |
| **Pause method** | `Marlin (M0)`, `Griffin`, `RepRap (M226)` etc. Em Marlin/Ender use **Marlin (M0)**. |
| **Park Print Head X / Y** | Posição para onde o cabeçote vai durante a pausa (longe da peça) |
| **Retraction Amount** | Retração antes de estacionar (para não pingar) |
| **Extrude Amount / Speed (ao retomar)** | Quanto purgar ao retomar |
| **Hold on Bed Temperature / Standby Temperature** | Temperaturas durante a pausa |
| **Resume Temperature** | Temperatura ao voltar |

Procedimento para **troca de cor** em uma peça de 2 cores (ex.: nome em relevo):

1. Fatie e abra o Preview: anote a **altura Z** (ou camada) exata em que a cor deve mudar, usando a barra de camadas.
2. Adicione *Pause at height* nessa altura/camada. Para a pausa cair no início da nova camada, escolha a camada **seguinte** à última da cor antiga.
3. Na pausa, **troque o filamento manualmente** (fora da peça), purgue até sair a cor nova, e retome.
4. Alternativa: **Filament Change** (`M600`), que no Marlin com `ADVANCED_PAUSE_FEATURE` descarrega e carrega o filamento pelo menu. Nem todo firmware de fábrica tem isso ativo; verifique antes.

> **Dica**: pausar também serve para **inserir imãs, porcas, pesos, eletrônicos** dentro de uma cavidade projetada no modelo. Adicione uma folga de 0.1-0.2 mm na cavidade para que o item caiba.

> **Cuidado**: se a peça solta da mesa ou o bico bate na peça ao estacionar durante a pausa, a impressão está perdida. Estacione fora da peça e verifique se o bico não está pingando sobre a parte já impressa.
