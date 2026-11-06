# Instalação — Extras: Câmera, Iluminação, Enclosure e ABS (Ender 3 V2)

*Arquivo auxiliar do [Manual de Upgrade da Ender 3 V2](../manual-upgrade.md). Contém as seções 33 e 34: câmera/timelapse/iluminação LED e enclosure/impressão com ABS.*

> Preços **aproximados** e variáveis.

> ⚠️ **Segurança:** cargas extras (LED, ventiladores, Raspberry Pi) em 24 V devem ter **fusível próprio** e fio adequado; desligue e retire da tomada antes de ligar qualquer coisa nos terminais. Chave 110V/220V da fonte conferida; **não abra a fonte**. Em gabinete fechado há risco de incêndio se algo superaquecer: nunca deixe a impressora imprimindo sem supervisão e mantenha detector de fumaça próximo.

Navegação: [Voltar ao manual](../manual-upgrade.md) · [Mecânica e mesa](mecanica.md) · [Hotend e extrusão](hotend-extrusao.md) · [Eletrônica](eletronica.md) · [Firmware e software](firmware-software.md)

## Sumário deste arquivo

33. [Câmera, timelapse e iluminação LED](#33-câmera-timelapse-e-iluminação-led)
34. [Enclosure (gabinete) e impressão com ABS](#34-enclosure-gabinete-e-impressão-com-abs)

---

## 33. Câmera, timelapse e iluminação LED

**Objetivo:** acompanhar a impressão remotamente, gerar timelapse e iluminar a mesa.
**Custo:** R$ 60–250 | **Tempo:** 1–2 h | **Dificuldade:** Baixa-Média

### Parte A — Câmera

**Peças:** webcam USB compatível com UVC (ex.: modelos 720p/1080p comuns) **ou** câmera Raspberry Pi (CSI) com cabo; suporte impresso ou articulado (fixado no perfil, em local sem vibração).

#### Klipper / Mainsail (Crowsnest)
1. Instale **Crowsnest** pelo KIAUH (seção [28](firmware-software.md#28-klipper-passo-a-passo-completo)).
2. Conecte a câmera USB ao Pi e rode `v4l2-ctl --list-devices` para confirmar o dispositivo.
3. Edite `~/printer_data/config/crowsnest.conf`:
   ```ini
   [cam 1]
   mode: ustreamer
   enable_rtsp: false
   port: 8080
   device: /dev/video0
   resolution: 1280x720
   max_fps: 15
   ```
   (escolha `device` conforme o `v4l2-ctl`; câmeras CSI usam `mode: camera-streamer` e a configuração indicada na documentação do Crowsnest).
4. No Mainsail (**Settings > Webcams**): adicione a câmera apontando para o stream (`/webcam/?action=stream`).
5. Reinicie `crowsnest`.

#### OctoPrint
A OctoPi já traz o streamer de câmera; ative-o e confirme em *Settings > Webcam & Timelapse*.

#### Verificação
Imagem fluida na interface web sem travar o Pi (carga de CPU moderada).

#### Problemas comuns
- Sem imagem: dispositivo `/dev/video0` incorreto, ou câmera sem UVC.
- Imagem lenta: resolução/FPS altos para o Pi; reduza para 720p/10–15 fps.
- Câmera derruba o Pi (fonte): use fonte de 5 V/3 A e cabo bom.

### Parte B — Timelapse

#### Klipper (moonraker-timelapse)
1. Instale o componente (pelo KIAUH ou conforme a documentação do projeto *moonraker-timelapse*) e inclua `[timelapse]` no `moonraker.conf` e o macro no `printer.cfg`.
2. Fluxo típico: uma foto por camada (modo "layermacro") com a cabeça estacionada. Funciona automaticamente se `TIMELAPSE_TAKE_FRAME` estiver no G-code por camada.
3. Os vídeos são renderizados no Pi (use `ffmpeg`).

#### OctoPrint
Plugin **Octolapse**: tira foto por camada com a cabeça em posição fixa e gera o vídeo.

**Dica:** timelapse por tempo fixo (sem mover a cabeça) é a alternativa mais simples e sem risco de blobs.

### Parte C — Iluminação LED

**Peças:** fita LED **24 V** (não use fita de 12 V), ou barra LED USB (5 V) para o Pi; fusível de 1–2 A (inline); fio 20–22 AWG; interruptor (opcional); fita dupla face/suporte.

#### Opção 1 — LED 24 V no terminal da fonte (sempre ligado)
1. Desligue e **retire da tomada**.
2. Ligue o LED aos terminais **V+ / V−** da fonte (24 V DC), **com fusível inline** no fio positivo e terminais adequados (ponteiras); **não toque no lado AC da fonte**.
3. Fixe a fita no perfil superior (a luz deve iluminar a mesa sem ofuscar a câmera).

#### Opção 2 — Controlado por G-code (saída de ventilador livre)
Se tiver uma saída de ventilador de 24 V livre (por exemplo, na SKR Mini E3 V3), ligue a fita nela:
```ini
# Klipper
[output_pin led]
pin: PC7          # exemplo: use o pino da SUA saída livre
pwm: True
value: 0.5

[gcode_macro LUZ]
gcode:
    SET_PIN PIN=led VALUE={params.V|default(1)|float}
```
`LUZ V=0.3` ajusta o brilho. (Nas placas Creality 4.2.x as saídas de ventilador já estão em uso; prefira a Opção 1 ou a barra USB.)

#### Opção 3 — LED USB (5 V)
Ligue uma barra LED à porta USB do Pi (consumo baixo). É a opção mais segura para iniciantes.

#### Verificação
Luz uniforme, sem reflexo forte na câmera, sem aquecimento dos fios/fusível.

#### Problemas comuns
- LED não acende: polaridade (positivo no +), fusível aberto, fita 12 V em 24 V queima.
- Reflexo na câmera: reposicione o LED, ou use difusor.

#### Como reverter
Retire o LED e o fusível dos terminais.

---

## 34. Enclosure (gabinete) e impressão com ABS

**Objetivo:** manter temperatura ambiente estável e reduzir correntes de ar para imprimir ABS/ASA (e melhorar PETG/Nylon), com menos barulho e fumaça dispersa.
**Custo:** R$ 150–600 (kit comercial) ou R$ 100–250 (DIY) | **Tempo:** 1–3 h | **Dificuldade:** Baixa-Média

### Variações
- **Gabinete comercial (tenda):** tecido refletivo/retardante de chama com zíper; barato, rápido, ocupa espaço.
- **Caixa DIY (móvel, acrílico, compensado):** fica melhor, mas **cuidado com materiais inflamáveis** (evite espuma/papel).
- **Placa-mãe e fonte:** o ideal é mantê-las **fora** do gabinete (ou bem ventiladas), pois o calor encurta a vida dos drivers/capacitores.

### Peças
Tenda para impressora 3D (com tamanho acima de 60 × 60 × 70 cm para a V2) ou materiais para DIY, termômetro com sonda, filtro de carvão ativado (opcional), ventilador de exaustão (opcional), detector de fumaça.

### Passo a passo (tenda)
1. Escolha o local (ventilado, longe de materiais inflamáveis).
2. Monte a estrutura conforme o manual.
3. Posicione a impressora com folga em todos os lados e passe os cabos pelas aberturas (sem dobras fechadas).
4. Instale o sensor de temperatura interno (não perto do hotend).
5. Faça um teste de aquecimento: mesa a 100 °C com a tenda fechada por 30 min e veja a temperatura interna (ABS costuma exigir ~35–45 °C no ambiente; acima de ~45–50 °C começa a prejudicar componentes eletrônicos e PLA).
6. **Ventilação:** abra o gabinete ao final da impressão. ABS libera vapores (estireno): use em ambiente **bem ventilado** e, de preferência, em local separado do convívio.

### Cuidados com o hardware
- **Hotend de PTFE de fábrica não deve passar de ~240 °C**: ABS a 240–250 °C exige hotend all-metal (seção [17](hotend-extrusao.md#17-hotend-all-metal-micro-swiss-e-kits-creality)).
- **PLA no gabinete quente amolece** (a cabeça de impressão e o duto de PLA deformam): não use PLA com o gabinete acima de ~35 °C.
- **Extrusor/motor** também sofre com calor: monitore.
- **Câmera/Pi:** fora do gabinete ou isolados (eletrônicos não gostam de calor).

### Impressão com ABS (checklist)
1. **Mesa:** 95–110 °C, superfície limpa com PVA/suco de ABS ou PEI.
2. **Bico:** 235–255 °C (conforme filamento; veja o guia de [materiais](../../03-materiais-filamentos.md)).
3. **Ventilador da peça:** 0–20% (desligado nas primeiras camadas).
4. **Brim/raft:** use brim de 5–10 mm para evitar empenamento (warping).
5. **Velocidade:** moderada (40–60 mm/s) para boa adesão de camadas.
6. **Gabinete fechado e sem correntes de ar.**
7. **Deixe esfriar** dentro do gabinete após a impressão (evita rachaduras).
8. **Filamento seco:** ABS absorve umidade; seque se estralar ao imprimir.
9. **Retração/bico:** retração curta; evite aquecer demais.
10. **Verifique o Z-offset a quente**, pois a mesa dilata.

### Verificação
Cubo de calibração de ABS sem empenamento nos cantos e sem rachaduras entre camadas.

### Problemas comuns
- **Empenamento (warping):** mesa fria demais, correntes de ar, sem brim.
- **Camadas descolando (delaminação):** temperatura baixa, ventilador ligado, gabinete frio.
- **Cheiro forte:** ventile, use filtro de carvão e reduza a temperatura se possível.
- **Eletrônica esquentando:** retire a placa do gabinete ou aumente ventilação.

### Como reverter
Retire o gabinete; ajuste o perfil do fatiador de volta para PLA/PETG.
