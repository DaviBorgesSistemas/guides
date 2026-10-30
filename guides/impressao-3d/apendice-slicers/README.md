# Apêndice — Slicers

Guias específicos de cada programa de fatiamento: instalação, configuração aba por aba, ferramentas, receitas e troubleshooting. Os **conceitos gerais** (camada, temperatura, retração, suportes, adesão, pontes) estão no capítulo [Fatiamento — Conceitos](../05-fatiamento.md).

| Slicer | Comece por | Conteúdo |
| :--- | :--- | :--- |
| **Ultimaker Cura** | [cura/README.md](cura/README.md) | [Instalação e configuração](cura/instalacao-e-configuracao.md) · [Configurações por categoria](cura/configuracoes-por-categoria.md) · [Técnicas avançadas e calibração](cura/tecnicas-avancadas-e-calibracao.md) · [Troubleshooting e receitas](cura/troubleshooting-e-receitas.md) |
| **PrusaSlicer** | [prusaslicer/README.md](prusaslicer/README.md) | [Print Settings](prusaslicer/print-settings.md) · [Filament, Printer e Ender 3 V2](prusaslicer/filament-printer-ender3v2.md) · [Ferramentas e recursos](prusaslicer/ferramentas-e-recursos.md) · [Troubleshooting, receitas e referência](prusaslicer/troubleshooting-receitas-referencia.md) |
| **OrcaSlicer** | [orcaslicer/README.md](orcaslicer/README.md) | [Configurações](orcaslicer/configuracoes.md) · [Calibração, ferramentas e receitas](orcaslicer/calibracao-ferramentas.md) |

## Qual slicer usar?

| Se você... | Considere |
| --- | --- |
| Está começando e quer interface simples e perfis prontos | Cura |
| Quer controle fino e documentação oficial detalhada | PrusaSlicer |
| Quer calibrações integradas, Klipper e recursos modernos | OrcaSlicer |

Os três guias usam como máquina de referência a **Ender 3 V2 de fábrica**: perfil **Creality Ender-3 V2**, área 220 × 220 × 250 mm, Marlin, extrusora Bowden, hotend com tubo PTFE até o bico (no máximo ~240 °C), mesa de vidro (~100 °C), sem sensor de nivelamento e sem enclausuramento. Recursos que dependem de direct drive, Klipper, input shaping, Linear Advance, CR Touch ou multi-material aparecem marcados como **só após upgrade** ou **não se aplica** (veja o [manual de upgrade](../ender3v2/manual-upgrade.md)).

O comparativo completo está em [Fatiamento — Conceitos](../05-fatiamento.md#comparativo-cura-x-prusaslicer-x-orcaslicer).