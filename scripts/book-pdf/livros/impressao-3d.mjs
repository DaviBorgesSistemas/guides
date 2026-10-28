// Configuração do livro "Impressão 3D Total". Uso: node build.mjs impressao-3d
const parts = [
  { num: 'Parte I', title: 'Fundamentos', desc: 'Mercado, escolha da impressora, materiais e manutenção: a base para imprimir bem.',
    files: [
      ['01-lojas-e-mercado.md', 'Capítulo 1'],
      ['02-escolhendo-impressora.md', 'Capítulo 2'],
      ['03-materiais-filamentos.md', 'Capítulo 3'],
      ['04-manutencao-e-setup.md', 'Capítulo 4'],
    ] },
  { num: 'Parte II', title: 'Fatiamento, acabamento e calibração', desc: 'Conceitos de fatiamento, pós-processamento, tecnologias de impressão e o guia mestre de calibração.',
    files: [
      ['05-fatiamento.md', 'Capítulo 5'],
      ['06-acessorios-acabamento-tecnologias.md', 'Capítulo 6'],
      ['07-calibracao-e-troubleshooting.md', 'Capítulo 7'],
    ] },
  { num: 'Parte III', title: 'Ender 3 V2', desc: 'Manual de upgrade com guias de instalação passo a passo e o guia de venda.',
    files: [
      ['ender3v2/manual-upgrade.md', 'Manual de upgrade'],
      ['ender3v2/instalacao/cr-touch-tutorial-oficial.md', 'Instalação · CR Touch (manual oficial)'],
      ['ender3v2/instalacao/cr-touch-placa-4-2-2.md', 'Instalação · CR Touch (placa 4.2.2)'],
      ['ender3v2/instalacao/mecanica.md', 'Instalação · Mecânica'],
      ['ender3v2/instalacao/hotend-extrusao.md', 'Instalação · Hotend e extrusão'],
      ['ender3v2/instalacao/eletronica.md', 'Instalação · Eletrônica'],
      ['ender3v2/instalacao/firmware-software.md', 'Instalação · Firmware e software'],
      ['ender3v2/instalacao/extras.md', 'Instalação · Extras'],
      ['ender3v2/guia-venda.md', 'Guia de venda'],
    ] },
  { num: 'Parte IV', title: 'Vendendo suas peças', desc: 'MEI, classificação, impostos e as tabelas de custo, preço e lucro para transformar a impressora em negócio.',
    files: [
      ['08-vendendo-mei-e-precificacao.md', 'Capítulo 8'],
    ] },
  { num: 'Apêndice', title: 'Slicers', desc: 'Guias específicos de Ultimaker Cura, PrusaSlicer e OrcaSlicer.',
    files: [
      ['apendice-slicers/README.md', 'Apêndice · Visão geral'],
      ['apendice-slicers/cura/README.md', 'Apêndice A · Cura'],
      ['apendice-slicers/cura/instalacao-e-configuracao.md', 'Apêndice A · Cura'],
      ['apendice-slicers/cura/configuracoes-por-categoria.md', 'Apêndice A · Cura'],
      ['apendice-slicers/cura/tecnicas-avancadas-e-calibracao.md', 'Apêndice A · Cura'],
      ['apendice-slicers/cura/troubleshooting-e-receitas.md', 'Apêndice A · Cura'],
      ['apendice-slicers/prusaslicer/README.md', 'Apêndice B · PrusaSlicer'],
      ['apendice-slicers/prusaslicer/print-settings.md', 'Apêndice B · PrusaSlicer'],
      ['apendice-slicers/prusaslicer/filament-printer-ender3v2.md', 'Apêndice B · PrusaSlicer'],
      ['apendice-slicers/prusaslicer/ferramentas-e-recursos.md', 'Apêndice B · PrusaSlicer'],
      ['apendice-slicers/prusaslicer/troubleshooting-receitas-referencia.md', 'Apêndice B · PrusaSlicer'],
      ['apendice-slicers/orcaslicer/README.md', 'Apêndice C · OrcaSlicer'],
      ['apendice-slicers/orcaslicer/configuracoes.md', 'Apêndice C · OrcaSlicer'],
      ['apendice-slicers/orcaslicer/calibracao-ferramentas.md', 'Apêndice C · OrcaSlicer'],
    ] },
];

const layersSvg = (() => {
  const widths = [26, 44, 62, 80, 98, 114, 128, 140, 150, 158];
  const rects = widths.map((w, i) => {
    const y = 20 + i * 9;
    const t = i / (widths.length - 1);
    const col = `hsl(${22 + (1 - t) * 14} ${70 + t * 12}% ${58 - t * 14}%)`;
    return `<rect x="${(160 - w) / 2}" y="${y}" width="${w}" height="6" rx="3" fill="${col}"/>`;
  }).join('');
  return `<svg viewBox="0 0 160 112" width="150mm" xmlns="http://www.w3.org/2000/svg">
    <polygon points="73,0 87,0 80,15" fill="#e9eef8"/><rect x="77" y="14" width="6" height="4" fill="#aebbd6"/>${rects}</svg>`;
})();

export default {
  root: 'guides/impressao-3d',
  pdf: 'Impressao-3D-Total.pdf',
  title: 'Impressão 3D Total',
  running: 'Do zero ao avançado',
  eyebrow: 'Guia prático · FDM',
  subtitle: 'Do zero ao avançado: materiais, fatiamento, calibração e upgrades da Ender 3 V2.',
  foot: 'Cura · PrusaSlicer · OrcaSlicer',
  colophon: `<p>Este livro reúne, em um só volume, os guias de impressão 3D (FDM) do projeto: onde comprar, como escolher a impressora, materiais, manutenção, fatiamento, calibração, acabamento e os upgrades da Ender 3 V2, além de um apêndice com os três slicers mais usados: Ultimaker Cura, PrusaSlicer e OrcaSlicer.</p>
    <p><b>Sobre a confiabilidade.</b> Valores de temperatura, velocidade e preço, e nomes de opções, são pontos de partida (faixas típicas) e variam por máquina, filamento e versão do software. O texto marca onde há variação por versão. Confira preços, modelos e nomes de opções nas fontes oficiais antes de decidir uma compra ou um procedimento. Passos de eletrônica (pinagem, firmware, fiação) devem ser conferidos no manual do seu kit e na serigrafia da sua placa antes de ligar qualquer coisa.</p>`,
  palette: {
    navy: '#1b2a49', accent: '#d2561f', accentSoft: '#fbece4', tip: '#2f7d96', tipSoft: '#e8f2f6', noteSoft: '#f3f2ee',
    coverGrad: 'linear-gradient(160deg, #162039 0%, #1b2a49 55%, #24365f 100%)',
    link: '#8a3611', linkLine: '#e0b9a6', codeBg: '#f1efe8', codeInk: '#5a2a12',
  },
  cover: () => layersSvg,
  motif: () => '',
  parts,
};
