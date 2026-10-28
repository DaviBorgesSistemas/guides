# Impressão 3D Total — Do zero ao avançado

Guia completo de impressão 3D (FDM), do primeiro contato com a máquina até calibração avançada, materiais de engenharia, acabamento profissional e upgrades da Ender 3 V2 com guias de instalação. Os guias específicos de cada slicer (Ultimaker Cura, PrusaSlicer e OrcaSlicer) ficam no [Apêndice — Slicers](apendice-slicers/README.md).

> **Sobre a confiabilidade:** valores de temperatura, velocidade, preços e nomes de opções são pontos de partida (faixas típicas) e variam por máquina, filamento e versão do software. Os guias marcam onde há variação por versão. Confira preços, modelos e nomes de opções nas fontes oficiais antes de decidir uma compra ou um procedimento.

## Capítulos

1. [Lojas e Mercado](01-lojas-e-mercado.md) — onde comprar no Brasil, importação, usados, sites de modelos e custo real por peça.
2. [Escolhendo sua Impressora](02-escolhendo-impressora.md) — perfil maker x profissional, famílias de impressoras por marca, comparativo, checklist de compra e armadilhas.
3. [Materiais e Filamentos](03-materiais-filamentos.md) — PLA, PETG, ABS/ASA, TPU, Nylon, PC, compostos e mais; secagem, bicos, guia por aplicação e segurança.
4. [Manutenção e Setup](04-manutencao-e-setup.md) — primeira impressão, nivelamento, calibração, manutenção por horas, segurança e troubleshooting completo.
5. [Fatiamento — Conceitos](05-fatiamento.md) — tripé da impressão, camada x temperatura, retração, suportes, adesão, pontes, tabela "onde ajustar" e comparativo dos três slicers.
6. [Ferramentas, Acabamento e Tecnologias](06-acessorios-acabamento-tecnologias.md) — kit de ferramentas, pós-processamento, design para impressão 3D, FDM x resina x SLS.
7. [Calibração e Troubleshooting (guia mestre)](07-calibracao-e-troubleshooting.md) — checklist sequencial de calibração independente do slicer e árvore de decisão de diagnóstico.

8. [Vendendo: MEI, Impostos e Precificação](08-vendendo-mei-e-precificacao.md) — quando abrir CNPJ, classificação (CNAE), obrigações do MEI, DAS, MEI x Microempresa e tabelas de custo, preço e lucro. Acompanha a planilha [planilha-precificacao-3d.xlsx](assets/planilha-precificacao-3d.xlsx).

## Apêndice — Slicers

Índice: [apendice-slicers/README.md](apendice-slicers/README.md)

* **Ultimaker Cura** — [visão geral](apendice-slicers/cura/README.md) · [instalação e configuração](apendice-slicers/cura/instalacao-e-configuracao.md) · [configurações por categoria](apendice-slicers/cura/configuracoes-por-categoria.md) · [técnicas avançadas e calibração](apendice-slicers/cura/tecnicas-avancadas-e-calibracao.md) · [troubleshooting e receitas](apendice-slicers/cura/troubleshooting-e-receitas.md)
* **PrusaSlicer** — [visão geral](apendice-slicers/prusaslicer/README.md) · [Print Settings](apendice-slicers/prusaslicer/print-settings.md) · [Filament, Printer e Ender 3 V2](apendice-slicers/prusaslicer/filament-printer-ender3v2.md) · [ferramentas e recursos](apendice-slicers/prusaslicer/ferramentas-e-recursos.md) · [troubleshooting, receitas e referência](apendice-slicers/prusaslicer/troubleshooting-receitas-referencia.md)
* **OrcaSlicer** — [visão geral](apendice-slicers/orcaslicer/README.md) · [configurações](apendice-slicers/orcaslicer/configuracoes.md) · [calibração, ferramentas e receitas](apendice-slicers/orcaslicer/calibracao-ferramentas.md)

| Se você... | Considere |
| --- | --- |
| Está começando e quer interface simples e perfis prontos | Cura |
| Quer controle fino e documentação oficial detalhada | PrusaSlicer |
| Quer calibrações integradas, Klipper e recursos modernos | OrcaSlicer |

## Ender 3 V2

* [Guia de Venda](ender3v2/guia-venda.md) — firmware, preparo, anúncio, preço, golpes comuns e embalagem.
* [Manual de Upgrade](ender3v2/manual-upgrade.md) — upgrades por prioridade custo x benefício, calibração, manutenção, Klipper, identificação da placa, troubleshooting e custos, mais um checklist "Meus upgrades" para marcar o que você já instalou. Guias de instalação detalhados:
  * [Tutorial do CR Touch (manual oficial da Creality)](ender3v2/instalacao/cr-touch-tutorial-oficial.md) — passo a passo ilustrado: firmware, montagem, ligação, Z-offset, nivelamento e G-code do fatiador.
  * [CR Touch na placa 4.2.2 (sem Klipper e com Klipper)](ender3v2/instalacao/cr-touch-placa-4-2-2.md) — montagem, ligação segura, firmware Marlin ou Klipper, Z-offset e nivelamento.
  * [Mecânica](ender3v2/instalacao/mecanica.md) — molas, tensionadores, rodas V, dual Z, mesa PEI/vidro.
  * [Hotend e extrusão](ender3v2/instalacao/hotend-extrusao.md) — bico, all-metal, extrusora dual-gear, direct drive, duto 5015.
  * [Eletrônica](ender3v2/instalacao/eletronica.md) — fiação/XT60, flash de firmware, BLTouch/CR Touch, sensor de filamento, SKR Mini E3 V3.
  * [Firmware e software](ender3v2/instalacao/firmware-software.md) — nivelamento, Marlin, Klipper, Mainsail, input shaping, Sonic Pad, OctoPrint.
  * [Extras](ender3v2/instalacao/extras.md) — câmera, timelapse, LED, enclosure e ABS.

Seções do manual principal:

1. [Antes de começar: ferramentas e materiais](ender3v2/manual-upgrade.md#1-antes-de-começar-ferramentas-e-materiais)
2. [Prioridade 1 — Mola amarela + tensionadores de correia](ender3v2/manual-upgrade.md#2-prioridade-1--mola-amarela--tensionadores-de-correia)
3. [Prioridade 2 — Nivelamento automático (BLTouch / CR Touch)](ender3v2/manual-upgrade.md#3-prioridade-2--nivelamento-automático-bltouch--cr-touch)
4. [Prioridade 3 — Hotend All-Metal](ender3v2/manual-upgrade.md#4-prioridade-3--hotend-all-metal)
5. [Prioridade 4 — Extrusora Direct Drive](ender3v2/manual-upgrade.md#5-prioridade-4--extrusora-direct-drive)
6. [Ordem física recomendada (se for instalar tudo)](ender3v2/manual-upgrade.md#6-ordem-física-recomendada-se-for-instalar-tudo)
7. [Calibração pós-upgrade (obrigatória)](ender3v2/manual-upgrade.md#7-calibração-pós-upgrade-obrigatória)
8. [Manutenção preventiva e peças de desgaste](ender3v2/manual-upgrade.md#8-manutenção-preventiva-e-peças-de-desgaste)
9. [Tabela-resumo de custos e ganhos](ender3v2/manual-upgrade.md#9-tabela-resumo-de-custos-e-ganhos)

**Expansão de Upgrades** (seções 10 a 37 — sumário completo no topo do manual):

10. [Klipper + Input Shaping (Velocidade)](ender3v2/manual-upgrade.md#10-klipper--input-shaping-velocidade)
