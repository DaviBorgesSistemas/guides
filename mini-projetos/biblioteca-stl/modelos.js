// Um modelo agrupa um ou mais arquivos (ids de pecas/). O primeiro arquivo vira a capa.
var MODELOS = [
  {
    id: 'plotter-caneta', nome: 'Plotter de caneta para Ender 3 V2', categoria: 'Plotter',
    autor: 'Claude, a seu pedido', licenca: 'Projeto pessoal, sem licença definida',
    resumo: 'Versão 3, medidas estimadas. Suporte para caneta BIC Cristal: a impressora escreve no papel em vez de extrudar.',
    descricao: [
      'O tubo fica do lado esquerdo, à frente do CR Touch. Uma placa usa os mesmos 2 parafusos que prendem o suporte do sensor no cabeçote, então nada entra atrás do hotend e o Z-offset não muda. A caneta corre solta no tubo, o anel limita a descida e um elástico dá a pressão da escrita.',
      'Imprima o suporte e os anéis, e fique com o anel que apertar a caneta sem forçar. O G-code de desenho ainda precisa ser criado.'
    ],
    materiais: [
      'suporte-caneta.stl e o anel que servir (imprimir com suportes ligados no suporte)',
      '2 parafusos M3×12 (no lugar dos M3×8) e chave Allen',
      '1 caneta BIC Cristal',
      '1 elástico de dinheiro',
      'Papel e fita adesiva'
    ],
    dicas: [
      'Antes de imprimir: confira se os 2 parafusos do suporte do CR Touch estão lado a lado, na horizontal, com até 22 mm entre os centros.',
      'Desligue a impressora e tire da tomada. Deixe o bico esfriar.',
      'Tire os 2 parafusos M3×8 do suporte do CR Touch, segurando o sensor. Não desconecte o cabo.',
      'Encoste a placa por fora do suporte, com o tubo para a frente, e prenda com os M3×12 pelo rasgo. Não force: se travar antes de apertar a placa, use uma arruela.',
      'Leve o cabeçote com a mão até o fim do curso para os dois lados. Nada pode bater nem puxar o cabo.',
      'Ligue a impressora e faça o home (G28) e o nivelamento SEM a caneta.',
      'Suba o eixo Z uns 30 mm, prenda o papel na mesa e ponha a caneta no tubo.',
      'Coloque o anel na caneta, acima do tubo, com a ponta 5 a 10 mm abaixo do bico. Passe o elástico de um gancho ao outro, por cima do anel.',
      'Meça a distância em X e em Y entre o bico e a ponta da caneta e anote: o G-code de desenho vai precisar.'
    ],
    tags: ['plotter', 'caneta', 'ender 3 v2', 'suporte'],
    pecas: ['suporte-caneta', 'aneis-caneta']
  },
  {
    id: 'chaveiro-viva', nome: 'Chaveiro Viva Igreja Cristã', categoria: 'Chaveiros',
    autor: 'Arquivos enviados por você', licenca: 'Não informada',
    resumo: 'Chaveiro em duas versões: com e sem fundo.',
    descricao: ['Base de 3 mm com 1 mm de relevo. Para duas cores, troque o filamento em Z = 3 mm.'],
    dicas: [],
    tags: ['chaveiro', 'relevo', 'duas cores'],
    pecas: ['chaveiro-com-fundo', 'chaveiro-sem-fundo']
  },
  {
    id: 'gbc-tampa', nome: 'Tampa de pilhas do Game Boy Color', categoria: 'Reposição',
    autor: 'PrintDesign 2520', licenca: 'CC BY-SA 4.0', link: 'https://makerworld.com/models/156105',
    resumo: 'Peça de reposição para o compartimento de pilhas.',
    descricao: ['A malha tem 3 corpos e 10 arestas abertas: confira na prévia do fatiador se a trava sai unida à tampa.'],
    dicas: [],
    tags: ['game boy', 'reposição', 'tampa'],
    pecas: ['gbc-tampa']
  }
];
