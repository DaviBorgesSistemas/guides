(function(){
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function yt(q){return'https://www.youtube.com/results?search_query='+encodeURIComponent(q)}

var TIMELINE=[
 {y:'Há 12 mil anos ou mais',t:'Os primeiros apitos',d:'Apitos simples de osso, concha e madeira existem há pelo menos 12 mil anos. A ideia do bisel (o canal que direciona o ar contra uma borda) é muito antiga e aparece em várias culturas. Há até um achado na Eslovênia, estimado por alguns cientistas em dezenas de milhares de anos, mas essa idade é discutida.'},
 {y:'Antiguidade',t:'Gregos e romanos',d:'Autores gregos e romanos descrevem flautas desse tipo, como o aulos e a tibia.'},
 {y:'Idade Média',t:'Na Irlanda e na Escócia',d:'A antiga lei irlandesa (Lei Brehon) descreve um instrumento parecido com uma flauta. Já foram achados apitos de osso do século XII na Irlanda e um apito de argila do século XIV na Escócia.'},
 {y:'Século XVII',t:'Os flageolets',d:'Instrumentos com esse tipo de bisel eram chamados de flageolets, parentes das flautas doces do Renascimento e do Barroco.'},
 {y:'1825',t:'Folha de flandres',d:'Aparecem na Grã-Bretanha os primeiros apitos feitos de folha de flandres, uma chapa fina de aço revestida de estanho. É daí que vem o "tin" do nome. A expressão "tin-whistle" já aparece escrita nesse ano, mas só fica comum no século XX.'},
 {y:'1843',t:'Robert Clarke e a produção em série',d:'Robert Clarke, trabalhador rural de Suffolk, pediu a um ferreiro que refizesse em metal o apito de madeira que ele tocava. Como faltava o bocal, ele mesmo fez um com um pedaço de espartilho de sua mulher. Gostou do resultado e foi vender os apitos, depois em Manchester, onde montou uma fábrica. Os "Megs", como eram chamados, tocavam em Lá e foram expostos na Grande Exposição de 1851. As fontes divergem nas datas exatas: uma diz 1843, outra fala em fábrica de 1840 a 1889.'},
 {y:'Século XIX',t:'A viagem para a Irlanda',d:'Operários irlandeses que construíam ferrovias e canais na Inglaterra compravam os apitos baratos e os levaram para casa. Assim o instrumento entrou de vez na música de dança irlandesa.'},
 {y:'Anos 1950 e 1960',t:'O revival folk',d:'O renascimento da música tradicional leva o whistle às sessões, aos palcos e aos discos. Em 1966, Alfred Brown, em Oswestry, lança o Generation, de bocal cilíndrico, que logo vira o preferido de muitos tocadores.'},
 {y:'Anos 1960 e 1971',t:'Nasce o low whistle moderno',d:'Bernard Overton recria o whistle grave, uma oitava abaixo, a pedido do músico Finbar Furey. Uma fonte data o primeiro modelo moderno de fins de 1971, e outras falam dos anos 1960. Nos anos 1990, o Riverdance e Davy Spillane levam o som ao grande público. Veja o Curso de low whistle.'},
 {y:'1972 a 1973',t:'"Tin Whistles", dos Chieftains',d:'Paddy Moloney e Seán Potts gravam um disco só de whistles, com bodhrán. O ano muda entre as fontes (1972 ou 1973), mas o disco é visto como um marco para o instrumento.'},
 {y:'1979',t:'"Feadóga Stáin", de Mary Bergin',d:'O primeiro disco de Mary Bergin é citado como o que colocou o whistle entre os instrumentos de primeira linha da música irlandesa. Ela lançaria um segundo volume em 1993.'},
 {y:'1986',t:'Whistle no pop',d:'Morris Goldberg faz o solo de penny whistle de "You Can Call Me Al", de Paul Simon, no álbum Graceland. O instrumento aparece também em trilhas de cinema e no rock, como na banda The Pogues.'},
 {y:'Hoje',t:'De brinquedo a instrumento de concerto',d:'O mesmo apito de poucos reais convive com instrumentos artesanais de alto nível, afinados um a um. Há whistles de plástico, latão, aço e madeira, e até projetos para imprimir em 3D, como o da aba Construir.'}
];

var PLAYERS=[
 {g:'Mestres irlandeses',n:'Mary Bergin',o:'Dublin, Irlanda · nascida em 1949',t:'Considerada por muitos a maior mestra do instrumento. Aprendeu criança, numa família de músicos, e toca com a mão direita em cima dos furos, o chamado "jeito canhoto". Seu primeiro disco (1979) mudou a forma como o whistle era visto. Toca também repertório barroco.',l:'Feadóga Stáin 1 e 2',q:'Mary Bergin Feadóga Stáin'},
 {g:'Mestres irlandeses',n:'Paddy Moloney',o:'Irlanda · 1938–2021',t:'Fundador dos Chieftains e conhecido pela gaita de foles uilleann, tocou também whistle por mais de cinquenta anos de carreira. Com Seán Potts gravou um disco só de whistles.',l:'Tin Whistles (com Seán Potts)',q:'Paddy Moloney Seán Potts Tin Whistles'},
 {g:'Mestres irlandeses',n:'Seán Potts',o:'Dublin, Irlanda · morreu em 2014',t:'Um dos fundadores dos Chieftains, em 1962. Era chamado de mestre do whistle e tocava em sessões de Dublin desde os anos 1950.',l:'Tin Whistles (com Paddy Moloney)',q:'Seán Potts tin whistle'},
 {g:'Mestres irlandeses',n:'Micho Russell',o:'Doolin, Co. Clare, Irlanda',t:'De uma família muito musical (os irmãos Packie e Gussie também tocavam), ficou conhecido no revival dos anos 1960 pelo whistle e pelo conhecimento do folclore. É chamado de "embaixador assobiador da Irlanda".',l:'Ireland\'s Whistling Ambassador',q:'Micho Russell tin whistle'},
 {g:'Mestres irlandeses',n:'Joanie Madden',o:'Bronx, Nova York · filha de irlandeses',t:'Toca whistle e flauta e lidera o grupo Cherish the Ladies. Diz que o disco de Mary Bergin a marcou muito. Foi reconhecida em 2012 como Fellow da United States Artists.',l:'Song of the Irish Whistle 1 e 2',q:'Joanie Madden Song of the Irish Whistle'},
 {g:'Mestres irlandeses',n:'Brian Finnegan',o:'Irlanda · Flook e Kan',t:'Virtuose do whistle e da flauta em bandas modernas. O disco "The Ravishing Genius of Bones" (2010) é muito citado como vitrine do instrumento.',l:'The Ravishing Genius of Bones',q:'Brian Finnegan The Ravishing Genius of Bones'},
 {g:'Mestres irlandeses',n:'Cathal McConnell',o:'Irlanda · The Boys of the Lough',t:'Flautista e tocador de whistle de longa trajetória na música tradicional do norte da Irlanda.',l:'',q:'Cathal McConnell tin whistle'},
 {g:'Mestres irlandeses',n:'Donncha Ó Briain',o:'Irlanda',t:'Tem um disco inteiro dedicado ao instrumento, muito indicado a quem quer ouvir o estilo tradicional.',l:'Ceol ar an bhFeadóg Stáin',q:'Donncha Ó Briain Ceol ar an bhFeadóg Stáin'},
 {g:'Mestres irlandeses',n:'Cormac Breatnach',o:'Irlanda',t:'Tocador citado entre os nomes importantes do whistle tradicional e também professor e compositor.',l:'',q:'Cormac Breatnach tin whistle'},
 {g:'Mestres irlandeses',n:'Seán Ryan',o:'Irlanda',t:'Aparece nas listas de grandes tocadores e é citado por outros músicos como referência.',l:'',q:'Seán Ryan tin whistle'},
 {g:'Mestres irlandeses',n:'Carmel Gunning',o:'Irlanda',t:'Tocadora de whistle presente nas listas de referência do instrumento.',l:'',q:'Carmel Gunning tin whistle'},
 {g:'Low whistle',n:'Davy Spillane',o:'Irlanda · gaita uilleann e low whistle',t:'O nome mais ligado ao low whistle. Tocou as notas de abertura do Riverdance, em um whistle em Mi grave, e depois foi solista convidado do espetáculo. Gravou com o compositor Bill Whelan o álbum Eastwind, um ano antes do Riverdance.',l:'Eastwind',q:'Davy Spillane Eastwind'},
 {g:'Low whistle',n:'Finbar Furey',o:'Irlanda · The Fureys',t:'Foi para ele que Bernard Overton fez o primeiro low whistle moderno. Sua peça "The Lonesome Boatman", tocada no whistle em Sol, é uma assinatura sua.',l:'The Lonesome Boatman',q:'Finbar Furey The Lonesome Boatman'},
 {g:'Low whistle',n:'Phil Hardy, Paddy Keenan, John McSherry e Kevin Crawford',o:'Inglaterra e Irlanda',t:'Nomes que aparecem com frequência entre os grandes tocadores de low whistle. Paddy Keenan e John McSherry são gaiteiros uilleann, e Kevin Crawford e Michael McGoldrick são ligados à flauta.',l:'',q:'Kevin Crawford low whistle'},
 {g:'Bandas e outras tradições',n:'Michael McGoldrick e Matt Molloy',o:'Irlanda · flauta e whistle',t:'Dois nomes famosos da flauta irlandesa que também aparecem entre os tocadores de whistle. Bons para ouvir o instrumento em conjuntos de música tradicional.',l:'',q:'Michael McGoldrick whistle'},
 {g:'Bandas e outras tradições',n:'Carlos Núñez',o:'Galícia, Espanha',t:'Mostra o whistle fora da Irlanda, na música galega, ao lado da gaita galega e da flauta.',l:'',q:'Carlos Núñez whistle'},
 {g:'Bandas e outras tradições',n:'Julie Fowlis',o:'Escócia',t:'Cantora e instrumentista de música gaélica escocesa, toca whistle em suas gravações.',l:'',q:'Julie Fowlis whistle'},
 {g:'Bandas e outras tradições',n:'Spider Stacy e Andrea Corr',o:'The Pogues e The Corrs',t:'O whistle no rock e no pop irlandês: Spider Stacy nos punks celtas dos Pogues, Andrea Corr nos Corrs.',l:'',q:'The Corrs Andrea Corr tin whistle'},
 {g:'Bandas e outras tradições',n:'Morris Goldberg',o:'África do Sul · Paul Simon',t:'Fez o célebre solo de penny whistle de "You Can Call Me Al", em Graceland (1986).',l:'You Can Call Me Al',q:'Morris Goldberg penny whistle You Can Call Me Al'},
 {g:'Kwela, na África do Sul',n:'Spokes Mashiyane',o:'África do Sul · anos 1950',t:'Um dos grandes nomes do kwela, gênero de rua criado em torno do penny whistle, com ritmo quase de skiffle e ecos de jazz.',l:'',q:'Spokes Mashiyane kwela'},
 {g:'Kwela, na África do Sul',n:'Aaron "Big Voice Jack" Lerole',o:'África do Sul · anos 1950',t:'Outro pioneiro do kwela. A música "Tom Hark" é uma das mais conhecidas do gênero.',l:'Tom Hark',q:'Lerole kwela penny whistle'}
];

var TYPES=[
 {t:'Whistle soprano (high)',d:'É o mais comum. Os tons mais usados são Ré, Dó, Fá, Sol, Si♭ e Mi♭, e o Ré é o preferido na música irlandesa e escocesa. A tessitura é de duas oitavas.'},
 {t:'Low whistle',d:'Soa uma oitava abaixo, com som mais suave. É o mesmo instrumento em tamanho maior: corpo mais longo e furos mais largos, que às vezes pedem chaves para alcançar. Pode ter cabeça de ajuste.'},
 {t:'Estilo Clarke',d:'Cônico, feito de folha de metal enrolada. O som é mais arejado e com mais caráter.'},
 {t:'Estilo Generation',d:'Corpo cilíndrico e bocal de plástico. O som é mais "limpo" e firme.'}
];
var MAKERS={massa:'Generation, Feadóg, Oak, Acorn, Waltons e Clarke, todos de produção em série e preço baixo, ótimos para começar.',artesanal:'Burke, Sindt, Chieftain, Dixon e Killarney, entre outros, cujos instrumentos são afinados um a um e custam bem mais.'};

var TECH=[
 {t:'Cut (corte)',d:'Levante um dedo por um instante acima da nota, sem parar o sopro. Serve para separar notas repetidas.'},
 {t:'Tap (toque)',d:'Baixe um dedo rapidamente num furo abaixo da nota principal e solte.'},
 {t:'Roll (rolinho)',d:'Combina um cut e um tap em torno da nota. O long roll usa três notas, o short roll usa duas.'},
 {t:'Cran',d:'Série de cuts. Entra onde não dá para fazer o roll, como na nota mais grave.'},
 {t:'Slide (deslize)',d:'Começa uma nota abaixo e desliza até a nota-alvo. É um enfeite mais longo, bem expressivo.'},
 {t:'Articulação',d:'A língua separa ou acentua as notas (tonguing). Ligar notas só mudando os dedos é o slurring. A dinâmica vem quase só do sopro.'}
];
var TIPS=[
 'Treine um pouco todos os dias. Dez minutos diários valem mais que uma hora por semana.',
 'Comece devagar e só aumente a velocidade quando estiver limpo. Use um metrônomo.',
 'Grave-se tocando. Ouvir a gravação mostra o que você não percebe enquanto toca.',
 'Toque em grupo ou em sessões assim que puder. É a melhor escola e motiva muito.',
 'Fique um bom tempo com o mesmo instrumento. Cada whistle responde de um jeito, e você aprende a dele.',
 'Cubra os furos com a ponta macia do dedo, sem apertar. Pressão demais cansa e deixa a mão tensa.',
 'Sopre de leve. A segunda oitava usa os mesmos dedos, mas pede um pouco mais de ar, não muito.',
 'Respire nas pausas da melodia, nos fins de frase, e não no meio dela.',
 'Aprenda de ouvido também. A música tradicional foi passada assim por gerações.',
 'Ouça muito a música que quer tocar. É o jeito de aprender o ritmo e o jeito de enfeitar.'
];
var LEARN=[
 {t:'Livros de método',d:'Muitos trazem áudio, e vale para estudar no seu ritmo.'},
 {t:'Vídeos gratuitos',d:'Há muitos tutoriais no YouTube, de iniciante até ornamentos.'},
 {t:'Oficinas e aulas coletivas',d:'Em escolas de música e centros culturais, ótimas para trocar com outras pessoas.'},
 {t:'Aulas particulares',d:'Dão retorno personalizado sobre postura, sopro e dedos.'}
];
var LEVELS=[
 {t:'Iniciante',d:'Postura, sopro e escalas simples.'},
 {t:'Intermediário',d:'Repertório maior e primeiros ornamentos.'},
 {t:'Avançado',d:'Técnica refinada e variação dentro da tradição.'}
];

var WORLD=[
 {t:'Música irlandesa e escocesa',d:'É a maior parte das partituras publicadas para whistle, em jigs, reels, polkas e slow airs. Também é comum na música inglesa e americana.'},
 {t:'Kwela, na África do Sul',d:'Nos anos 1950, jovens de rua das cidades sul-africanas fizeram do penny whistle a voz de um gênero novo, com ritmo de skiffle e influência do jazz e do marabi. O instrumento era barato, leve e fácil de achar. Há uma tradição parecida no Malawi.'},
 {t:'Cinema e televisão',d:'Aparece em trilhas como a de "O Senhor dos Anéis" (em "Concerning Hobbits"), "Titanic" ("My Heart Will Go On") e "Como Treinar o Seu Dragão".'},
 {t:'Rock e pop',d:'Tubular Bells (1973), Jethro Tull ("The Whistler", 1977), Rusted Root ("Send Me on My Way", 1994), Sigur Rós ("Hafsól") e The Pogues.'},
 {t:'Jazz',d:'Tem poucos nomes, mas existem: Steve Buckley, Les Lieber e Howard Levy já usaram o whistle no gênero.'}
];

var FAQ=[
 {q:'Por que se chama "penny whistle"?',a:'A explicação popular é que custava um penny. Mas o pesquisador Fintan Vallely lembra que, no começo do século XIX, o preço podia chegar a três pence, e nos anos 1960 custava dois shillings, então nem sempre era tão barato. O nome pode ser só um apelido carinhoso. Em outra versão, "Meg" era gíria vitoriana para meio-penny, o preço dos apitos de Clarke.'},
 {q:'O tin whistle é feito de estanho?',a:'Quase nunca hoje. O nome vem da folha de flandres (estanho sobre aço) dos primeiros. Agora há de plástico, latão, níquel, alumínio, aço inoxidável e madeira.'},
 {q:'Qual a diferença entre o low whistle e o tin whistle?',a:'Tecnicamente é o mesmo instrumento. O low D tem o corpo mais longo, furos mais largos e soa uma oitava abaixo do Ré soprano, com som mais suave.'},
 {q:'Qual a diferença para a flauta irlandesa?',a:'A flauta irlandesa é transversal, tocada de lado, em geral de madeira e sem chaves. O tin whistle é soprado de ponta, com bocal de bisel. A flauta é mais longa e soa uma oitava abaixo.'},
 {q:'Que tom devo comprar primeiro?',a:'O Ré (D) é o padrão da música irlandesa e serve para a maioria das melodias. Ele toca em Ré maior e Sol maior. Um whistle em Dó, por exemplo, toca em Dó e Fá.'},
 {q:'Como toco notas fora da escala?',a:'Usando meio-furo (cobrir só uma parte do furo) ou dedilhados cruzados. A aba Curso mostra o passo a passo.'},
 {q:'Por que alguns apitos antigos são perigosos?',a:'Alguns apitos antigos tinham bisel de chumbo, que é tóxico. Os de hoje não têm.'},
 {q:'Posso fazer o meu próprio?',a:'Pode. A aba Construir calcula o tamanho e os furos para qualquer tom e gera os arquivos STL para imprimir em 3D.'}
];

var SOURCES=[
 ['Wikipédia: Tin whistle','https://en.wikipedia.org/wiki/Tin_whistle','História, construção, afinações, ornamentos, tocadores.'],
 ['Killarney Whistle: história do tin whistle','https://killarneywhistle.com/history-of-the-tin-whistle/','Origens, Idade Média, marcas. Site de fabricante, com viés comercial.'],
 ['TradSchool: Tin whistle','https://www.tradschool.com/en/irish-music/tin-whistle/','Como aprender, dicas e ornamentos.'],
 ['Clarke Tinwhistle: nossa história','https://www.clarketinwhistle.com/our-history','A história de Robert Clarke. Também é site de fabricante.'],
 ['McNeela Music: 5 coisas que você não sabia','https://blog.mcneelamusic.com/5-things-you-didnt-know-about-the-tin-whistle/','Nome, materiais, low whistle, flauta irlandesa, kwela.'],
 ['TinWhistleTab: história','https://www.tinwhistletab.com/blog/the_history_of_the_tin_whistle','Resumo histórico. O próprio texto não cita fontes, então foi usado com cautela.'],
 ['Wikipédia: lista de tocadores','https://en.wikipedia.org/wiki/List_of_tin_whistle_players','Nomes de tocadores.'],
 ['Wikipédia: Mary Bergin','https://en.wikipedia.org/wiki/Mary_Bergin','Biografia.'],
 ['Wikipédia: Seán Potts','https://en.wikipedia.org/wiki/Se%C3%A1n_Potts','Biografia.'],
 ['McNeela Music: ouvir tin whistle','https://blog.mcneelamusic.com/recommended-listening-for-irish-tin-whistle/','Discos recomendados.'],
 ['IrishCentral: guia de Mary Bergin','https://www.irishcentral.com/news/musician-mary-bergin-pens-ultimate-guide-to-the-tin-whistle','Contexto sobre Mary Bergin e Moloney/Potts.'],
 ['Milwaukee Irish Fest: cinco tocadores','https://irishfest.com/Blog/5-Irish-Tin-Whistle-Players-You-Need-To-Hear.htm','Micho Russell e outros.']
];


var BUY=[
 {t:'Compre o Ré primeiro',d:'O whistle em Ré toca bem em Ré maior e Sol maior, dois dos tons mais comuns da música irlandesa, e é o que a maioria dos livros e vídeos supõe que você tenha. Outros tons vêm depois.'},
 {t:'Comece pelo agudo, não pelo low',d:'O low whistle é lindo, mas pede mais controle de sopro e mais abertura dos dedos. Quem toca recomenda dominar o Ré agudo antes.'},
 {t:'Pense no tom antes da marca',d:'Um whistle no tom errado para o seu grupo, ou com agudos que gritam, desanima mais do que qualquer marca ajuda. Escolha o tom, depois o modelo.'},
 {t:'Teste os agudos',d:'Nos primeiros minutos, toque as notas da segunda oitava. Se elas guincham demais mesmo com sopro suave, o instrumento pode não ser o melhor para você.'},
 {t:'Afinável ou não?',d:'O whistle afinável tem a cabeça deslizante para ajustar a afinação. Ajuda a tocar com outros instrumentos. Os fixos são mais simples e baratos.'},
 {t:'Modelos que aparecem nos guias',d:'Clarke (Original, Sweetone e Celtic), Feadóg, Generation e Dixon são citados com frequência para quem começa. Os guias de compra são em geral de lojas, com links de afiliado, então vale ouvir amostras e comparar.'},
 {t:'Cuidado com os baratos demais',d:'Alguns apitos baratíssimos vêm com notas desafinadas entre si. Se a escala não soa certa no dedilhado padrão, troque o instrumento em vez de se culpar.'}
];
var CARE=[
 {s:'Chiado ou som falhando',c:'Sujeira ou umidade no canal de ar, sopro forte demais ou dedos cobrindo mal os furos.',f:'Limpe o canal com papel ou pano fino. Sopre mais suave e cubra os furos com a polpa do dedo, não com a ponta.'},
 {s:'O som some de repente',c:'Entupimento do canal de ar por saliva ou resíduos.',f:'Tape a janela com o dedo e sopre forte, ou sugue e sopre. Se não resolver, lave com água fria.'},
 {s:'Notas desafinadas ou "sujas"',c:'Furos mal cobertos, sopro irregular ou bocal fora do lugar.',f:'Revise a postura dos dedos e o ar. Em modelos com bocal de madeira, a umidade pode mexer na peça.'},
 {s:'Furos grudando nos dedos',c:'Umidade e saliva acumulada dentro do tubo.',f:'Depois de tocar, sopre para tirar a água e passe um pano macio num bastão, como o de limpar flauta doce.'},
 {s:'Whistle novo chiando',c:'Muita gente diz que os instrumentos precisam de um tempo de uso.',f:'Dê alguns dias de prática curta e revise o sopro. Se persistir, pode ser defeito do instrumento.'},
 {s:'Manchas e oxidação',c:'Latão escurece com o tempo. Muitos tocadores gostam desse aspecto.',f:'Limpe com pano úmido e detergente neutro. Polir um whistle com banho de latão pode gastar o revestimento.'}
];
var CARETIPS='Água quente pode soltar a cola de alguns apitos. Use água fria. Nunca use produtos fortes no canal de ar.';

var RHY=[
 {n:'Reel',m:'4/4 (ou 2/2)',t:'reel',d:'Colcheias contínuas e retas, dois tempos largos por compasso. É o tipo mais tocado nas sessões.',c:'me-lan-ci-a me-lan-ci-a'},
 {n:'Jig (double jig)',m:'6/8',t:'jig',d:'Dois grupos de três colcheias por compasso, com balanço saltitante. É o tipo de jig mais comum.',c:'ba-na-na ba-na-na'},
 {n:'Slip jig',m:'9/8',t:'slip jig',d:'Um jig com um grupo a mais: três pulsos por compasso, o que dá sensação de deslizar.',c:'ba-na-na ba-na-na ba-na-na'},
 {n:'Hornpipe',m:'4/4',t:'hornpipe',d:'Mais lento que o reel e com balanço, parecido com o swing. Pode vir escrito com colcheias iguais ou com ritmo pontuado, e se toca igual.',c:''},
 {n:'Polca',m:'2/4',t:'polka',d:'Rápida, em dois tempos. Muito comum na região de Sliabh Luachra, mas é tocada em toda a Irlanda.',c:''},
 {n:'Slide',m:'12/8',t:'slide',d:'Parente do jig, com quatro pulsos por compasso. É típico de Munster, no sul da Irlanda.',c:''},
 {n:'Marcha',m:'2/4 ou 6/8',t:'march',d:'Ritmo de passo, firme e marcado.',c:''},
 {n:'Valsa',m:'3/4',t:'waltz',d:'Três pulsos por compasso, ritmo de valsa. Mazurcas também são em 3/4.',c:''},
 {n:'Slow air (ária lenta)',m:'livre',t:'',d:'Tocada devagar, com muita liberdade de tempo (rubato) e sem pulsação marcada. É a peça para mostrar sentimento e enfeite, em geral a solo. Muitas vêm de canções.',c:''},
 {n:'Set dance',m:'jig ou hornpipe',t:'',d:'Melodia ligada a uma dança solo específica, normalmente com o mesmo nome, e geralmente com duas partes.',c:''}
];
var REGIONS=[
 {n:'Sliabh Luachra (Cork e Kerry)',d:'Região de polcas e slides vivos. É das mais citadas quando se fala de estilo regional.'},
 {n:'Clare',d:'Conhecida pelo violino, pela concertina, pelos reels e pelas bandas de céilí como Tulla e Kilfenora. Micho Russell, do whistle, era de Doolin, em Clare.'},
 {n:'Sligo',d:'Associada ao violinista Michael Coleman, que tocava rápido e muito ornamentado, e que levou a música irlandesa aos EUA nos anos 1920.'},
 {n:'Donegal',d:'Violino com arcadas curtas e o highlands, versão irlandesa do strathspey escocês, com sentimento parecido com o do reel.'},
 {n:'Outras',d:'Norte de Connacht, leste de Galway, Oriel e Fermanagh também são citadas como regiões com jeito próprio.'}
];
var REGNOTE='Boa parte do que se escreve sobre estilos regionais fala de violino e de outros instrumentos. No whistle, o "estilo" aparece em como a pessoa enfeita, articula e fraseia. Pesquisadores avisam que ligar um tocador a uma região simplifica demais, e hoje os estilos andam menos presos à geografia.';

var BOOKS=[
 {t:'The Clarke Tin Whistle (Bill Ochs)',d:'Muito recomendado a iniciantes por quem toca. Vem com áudio e mais de 80 peças. Serve para qualquer whistle em Ré.'},
 {t:'The Bill Ochs Tin Whistle Handbook',d:'Livro com áudio online, com sons da Irlanda, Inglaterra, Escócia e dos EUA antigos.'},
 {t:'The Complete Irish Tinwhistle Tutor (L. E. McCullough)',d:'Clássico dos anos 1970, mais detalhado, que muitos tocadores acham bom e que ajuda a entender como músicos irlandeses aprendem.'},
 {t:'The Essential Guide to Irish Flute and Tin Whistle (Grey Larsen)',d:'Referência sobre técnica, para quem já passou do começo. Do mesmo autor vêm o Tin Whistle Toolbox e o Down the Back Lane, sobre variação.'},
 {t:'Irish Tin Whistle Tutorial (Mary Bergin)',d:'Método da própria Mary Bergin, com dois volumes publicados até 2023.'},
 {t:'Traditional Irish Tin Whistle Tutor (Geraldine Cotter)',d:'Método completo com cerca de cem peças, de polcas simples a melodias mais difíceis.'},
 {t:'Complete Irish Tin Whistle Book (McCaskill e Gillam)',d:'Citado por quem quer aprender a ornamentar.'}
];
var BOOKSNOTE='Quase todos os livros estão em inglês. As indicações vêm de lojas especializadas e de fóruns de tocadores. Veja se o livro é para whistle em Ré.';
var EVENTS=[
 {t:'Willie Clancy Summer School',w:'Miltown Malbay, Co. Clare, Irlanda · primeira semana de julho',d:'A maior escola de verão de música tradicional da Irlanda, desde 1973, em homenagem ao gaiteiro Willie Clancy. São seis dias de aulas de whistle, flauta, violino, uilleann pipes e outros instrumentos, com recitais, palestras e danças. Passam por lá cerca de 1.600 alunos. Edições anteriores não tinham turma de iniciantes na maioria dos instrumentos, então veja o nível exigido. A de 2027 está marcada para 3 a 11 de julho.',u:'https://www.scoilsamhraidhwillieclancy.com/'},
 {t:'Fleadh Cheoil na hÉireann',w:'Irlanda · agosto · itinerante',d:'O maior festival e concurso de música tradicional, organizado pela Comhaltas Ceoltóirí Éireann. Começou em 1951, em Mullingar, e tem mais de 180 categorias, incluindo whistle por faixas de idade e slow airs. A edição de 2026 foi em Belfast, de 2 a 9 de agosto.',u:'https://fleadhcheoil.ie/'},
 {t:'Comhaltas (CCÉ)',w:'Irlanda e no mundo',d:'A maior organização de cultura tradicional irlandesa, com filiais em vários países, aulas, sessões e concursos locais que levam ao Fleadh.',u:'https://comhaltas.ie/'},
 {t:'Sessões',w:'Perto de você',d:'A melhor escola. Procure um diretório de sessões e vá ouvir antes de tocar. A The Session, de onde vêm nossas melodias, tem um diretório de sessões de vários países.',u:'https://thesession.org/sessions'}
];
var LISTEN=[
 {t:'Feadóga Stáin 1 e 2',d:'Mary Bergin'},
 {t:'Tin Whistles',d:'Paddy Moloney e Seán Potts'},
 {t:'Song of the Irish Whistle 1 e 2',d:'Joanie Madden'},
 {t:'The Ravishing Genius of Bones',d:'Brian Finnegan'},
 {t:'Ireland\'s Whistling Ambassador',d:'Micho Russell'},
 {t:'Ceol ar an bhFeadóg Stáin',d:'Donncha Ó Briain'},
 {t:'When the Wind Blows Wild',d:'Brian Hughes'},
 {t:'Bandas com whistle em destaque',d:'The Chieftains, Lúnasa e Flook'}
];

var GLOSS=[
 ['Feadóg stáin','Nome do tin whistle em irlandês (feadóg = apito, stáin = estanho).'],
 ['Bisel (fipple)','Bloco do bocal que direciona o ar contra a borda afiada da janela.'],
 ['Canal de ar (windway)','Passagem estreita por onde o ar chega à borda. Sujeira ali muda o som.'],
 ['Chiff','O ruído de ar no ataque da nota. Cada whistle tem mais ou menos chiff.'],
 ['Furo (tone hole)','Cada um dos seis furos que se tampam com os dedos.'],
 ['Tônica','A nota mais grave com todos os furos fechados. Dá o nome do tom do whistle.'],
 ['Whistle afinável (tuneable)','Tem a cabeça deslizante, para ajustar a afinação.'],
 ['Low whistle','Whistle uma oitava mais grave, de corpo longo e furos largos.'],
 ['Dedilhado','O jeito de posicionar os dedos para cada nota.'],
 ['Meio-furo (half-holing)','Cobrir só uma parte do furo para obter uma nota cromática.'],
 ['Dedilhado cruzado (cross-fingering)','Fechar um furo, abrir o de baixo e fechar outros abaixo, para notas fora da escala.'],
 ['Cut (corte)','Enfeite de levantar um dedo por um instante acima da nota.'],
 ['Tap / strike','Enfeite de bater um dedo num furo abaixo da nota.'],
 ['Roll','Enfeite que combina cut e tap, para marcar uma nota longa.'],
 ['Cran','Sequência de cuts, usada principalmente na nota mais grave.'],
 ['Slide','Deslizar de uma nota abaixo até a nota-alvo.'],
 ['Tonguing','Articular as notas com a língua.'],
 ['Slurring','Ligar as notas, mudando só os dedos, sem usar a língua.'],
 ['Rubato','Liberdade de andamento, sem pulsação fixa. Típico dos slow airs.'],
 ['Slow air','Melodia lenta, em geral de origem cantada, tocada com rubato.'],
 ['Set dance','Melodia ligada a uma dança solo específica.'],
 ['Céilí','Encontro de dança social, com bandas de céilí.'],
 ['Sessão (session)','Encontro informal de músicos tocando melodias juntos, em geral num pub.'],
 ['Bodhrán','Tambor de moldura irlandês, tocado com uma baqueta.'],
 ['Uilleann pipes','Gaita de foles irlandesa, tocada com fole sob o braço.'],
 ['Modo','Escala formada a partir de outra nota da mesma escala. No whistle em Ré, dá para tocar Mi dórico e Lá mixolídio com os mesmos furos.'],
 ['Notação ABC','Jeito de escrever melodias em texto simples, usado pela The Session e pelo conversor desta plataforma.'],
 ['Trad','Abreviação de "música tradicional".'],
 ['Fleadh','Festival de música. A Fleadh Cheoil é o festival nacional irlandês.'],
 ['Comhaltas','Organização irlandesa de música e cultura tradicional.']
];

var MORE_FAQ=[
 {q:'Qual a diferença entre o tin whistle e a flauta doce?',a:'São da mesma família, a das flautas de bisel, e têm som parecido. O whistle tem seis furos na frente e é mais simples. A flauta doce tem furo para o polegar atrás e outros dedilhados, então não dá para trocar um dedilhado pelo outro.'},
 {q:'Meu whistle chia, é defeito?',a:'Nem sempre. Chiado costuma vir de sopro forte demais, dedos mal cobrindo os furos ou sujeira no canal de ar. Veja a seção de cuidados na aba Instrumento.'},
 {q:'Dá para tocar músicas em outros tons com um whistle em Ré?',a:'Dá, com meio-furo e dedilhados cruzados, mas fica mais difícil. Muita gente prefere comprar outro whistle no tom desejado. A aba Ferramentas mostra quais tons cada whistle toca com facilidade.'},
 {q:'Preciso saber ler partitura?',a:'Não. A música irlandesa é aprendida de ouvido há gerações, mas a notação ajuda. Esta plataforma mostra a partitura, o dedilhado e o áudio juntos.'},
 {q:'Existe um ranking dos melhores tocadores?',a:'Não. O que existe são nomes muito citados por outros músicos. Veja a aba Tocadores.'}
];

var SESSAO=[
 {t:'O que é uma sessão',d:'É um encontro informal de músicos que tocam melodias tradicionais juntos, em geral em um pub ou numa casa. Não é um show: todos tocam para todos e a música se faz na hora.'},
 {t:'Antes de ir',d:'Aprenda de ouvido algumas melodias bem comuns e treine o andamento de sessão, que costuma ser animado. Veja na aba Sets de Melodias quais melodias costumam andar juntas. Leve seu whistle em Ré e, se tiver, afine-o antes de chegar.'},
 {t:'Ao chegar',d:'Observe primeiro. Em sessões pequenas e conhecidas, pergunte com educação se pode se juntar. Sente-se na borda da roda, não no meio, e deixe os músicos mais antigos do grupo conduzirem.'},
 {t:'Sessões lentas e abertas',d:'Muitas cidades têm sessões lentas, feitas para quem está começando, onde o andamento é mais calmo e ninguém se importa com erros. São a melhor porta de entrada.'},
 {t:'Tocando junto',d:'Ouça antes de entrar. Se não conhece a melodia, toque baixinho ou fique em silêncio e aprenda. O whistle agudo é potente e pode cobrir os outros: ajuste o sopro e evite a segunda oitava o tempo todo.'},
 {t:'Os sets',d:'As melodias costumam ser tocadas em sequência, duas ou três de cada vez, sem parar. Quem começa a primeira normalmente decide o set. Acompanhe o grupo quando a melodia muda, sem dar mais tempo do que ele dá.'},
 {t:'Propor uma melodia',d:'Se a roda estiver aberta, espere um momento calmo e comece uma melodia que a maioria conhece. Em sessões mais fechadas, deixe quem lidera o grupo escolher. Na dúvida, pergunte.'},
 {t:'Ornamentos e estilo',d:'Enfeitar demais, principalmente quem ainda está aprendendo, atrapalha o conjunto. Prefira uma versão limpa e com bom ritmo; os ornamentos entram aos poucos.'},
 {t:'Respeito e convivência',d:'Cuide do ambiente: os frequentadores do pub também estão ali. Evite conversas paralelas durante as melodias, não corrija os outros músicos, celulares no silencioso e agradeça ao fim da noite.'},
 {t:'Os costumes variam',d:'Cada sessão tem seu jeito e suas regras não escritas. Esta lista é um ponto de partida, não um regulamento. O caminho mais seguro é observar, perguntar e voltar várias vezes.'}
];
var TABS=[['historia','História'],['tocadores','Tocadores'],['instrumento','Instrumento'],['musica','Música'],['aprender','Aprender'],['sessao','Sessão'],['mapa','Sessões pelo mundo'],['glossario','Glossário'],['perguntas','Perguntas'],['fontes','Fontes']];
function grid(a,fn){return'<div class="dgrid">'+a.map(fn).join('')+'</div>'}
function plainCard(x){return'<article class="dcard"><h3>'+esc(x.t)+'</h3><p>'+esc(x.d)+'</p></article>'}
FAQ=FAQ.concat(MORE_FAQ);
SOURCES=SOURCES.concat([
 ['McNeela Music: guia de compra de tin whistle','https://blog.mcneelamusic.com/an-irish-tin-whistle-buyers-guide/','Qual tom comprar e o que observar.'],
 ['McNeela Music: cuidar do seu whistle','https://blog.mcneelamusic.com/?p=8633','Limpeza e brilho.'],
 ['Chiff and Fipple (fórum)','https://www.chiffandfipple.com/','Experiência de quem toca: limpeza, chiados e livros. São opiniões, não fontes oficiais.'],
 ['McNeela Music: tipos de melodias','https://blog.mcneelamusic.com/understanding-the-five-main-types-of-irish-tunes/','Reels, jigs, slip jigs, hornpipes e polcas.'],
 ['Boston Public Library: música irlandesa','https://www.bpl.org/traditional-irish-music/','Ritmos e compassos.'],
 ['Folkworks: guia de tipos de melodia','https://folkworks.org/article/guide-to-irish-tune-types/','Jigs, slip jigs e hornpipes.'],
 ['Estilos regionais na música irlandesa (Kearney)','https://cora.ucc.ie/handle/10468/977','Tese sobre regiões e estilos.'],
 ['Willie Clancy Summer School','https://www.scoilsamhraidhwillieclancy.com/information','Datas, aulas de whistle e informações.'],
 ['RTÉ: Willie Clancy Summer School','https://rte.ie/culture/2024/0909/1469090-the-rolling-wave-the-willie-clancy-summer-school-in-pictures','Número de alunos e instrumentos.'],
 ['RTÉ Brainstorm: história do Fleadh Cheoil','https://rte.ie/brainstorm/2024/0801/1312586-ireland-fleadh-cheoil-history','Primeiro Fleadh, 1951.'],
 ['Fleadh Cheoil na hÉireann: competições','https://fleadhcheoil.ie/whats-on/competitions/','Mais de 180 categorias.'],
 ['Mel Bay: livros de tin whistle','https://www.melbay.com/Products/30674M/the-bill-ochs-tin-whistle-handbook.aspx','Bill Ochs e Grey Larsen.'],
 ['Biblioteca do Congresso: bibliografia de métodos','https://webarchive.library.unt.edu/eot2008/20090103172023/http:/www.loc.gov/folklife/guides/BibTinWhistle.html','Métodos antigos de tin whistle.']
]);

var VIEWS={
 historia:function(){
  return'<section class="card-s"><h2>Uma linha do tempo</h2><p class="mut">Do osso ao latão e ao STL. Quando as fontes discordam, o texto avisa.</p><ol class="dtl">'+
   TIMELINE.map(function(e){return'<li><span class="dy">'+esc(e.y)+'</span><div><h3>'+esc(e.t)+'</h3><p>'+esc(e.d)+'</p></div></li>'}).join('')+'</ol></section>'},
 tocadores:function(){
  var groups=[];PLAYERS.forEach(function(p){if(groups.indexOf(p.g)<0)groups.push(p.g)});
  return'<section class="card-s"><p class="mut">Não existe ranking oficial dos melhores. Estes são os nomes que mais aparecem nas fontes e nas indicações de quem toca. O botão abre uma busca no YouTube para você ouvir.</p></section>'+
   groups.map(function(g){return'<h2 class="dh">'+esc(g)+'</h2><div class="dgrid">'+PLAYERS.filter(function(p){return p.g===g}).map(function(p){
    return'<article class="dcard"><h3>'+esc(p.n)+'</h3><p class="dmeta">'+esc(p.o)+'</p><p>'+esc(p.t)+'</p>'+(p.l?'<p class="dlis"><b>Comece por:</b> '+esc(p.l)+'</p>':'')+'<a class="mlink" target="_blank" rel="noopener" href="'+yt(p.q)+'">Ouvir no YouTube</a></article>'}).join('')+'</div>'}).join('')},
 instrumento:function(){
  return'<section class="card-s"><h2>Tipos</h2>'+grid(TYPES,plainCard)+'</section>'+
   '<section class="card-s"><h2>Materiais</h2><p>Latão e latão niquelado são os mais comuns, em geral com bocal de plástico. Há também níquel, alumínio, aço inoxidável, plástico, PVC, madeira e até o bocal quadrado do modelo Flanna. Latão tende a soar mais quente; níquel e alumínio, mais brilhantes.</p></section>'+
   '<section class="card-s"><h2>Como escolher o seu primeiro whistle</h2>'+grid(BUY,plainCard)+'<p class="mut">'+esc(MAKERS.massa)+' Os artesanais são outra conversa: '+esc(MAKERS.artesanal)+' A lista vem de sites de fabricantes e lojas e não é recomendação de compra.</p></section>'+
   '<section class="card-s"><h2>Cuidados e problemas comuns</h2><div class="dgrid">'+CARE.map(function(x){return'<article class="dcard"><h3>'+esc(x.s)+'</h3><p><b>Causa provável:</b> '+esc(x.c)+'</p><p><b>O que fazer:</b> '+esc(x.f)+'</p></article>'}).join('')+'</div><p class="mut">'+esc(CARETIPS)+'</p></section>'+
   '<section class="card-s"><h2>Quer fazer o seu?</h2><p>A aba Construir calcula tamanho e furos para qualquer tom e gera os arquivos para impressão 3D.</p><a class="mlink" href="calculadora.html">Ir para Construir</a></section>'},
 musica:function(){
  return'<section class="card-s"><h2>Os tipos de melodia</h2><p class="mut">Cada tipo tem um compasso e um balanço. Ouça com a partitura na aba Melodias.</p><div class="dgrid">'+RHY.map(function(r){
    return'<article class="dcard"><h3>'+esc(r.n)+'</h3><p class="dmeta">Compasso '+esc(r.m)+'</p><p>'+esc(r.d)+'</p>'+(r.c?'<p class="dlis"><b>Para contar:</b> '+esc(r.c)+'</p>':'')+(r.t?'<a class="mlink" href="melodias.html#tipo/'+encodeURIComponent(r.t)+'">Ver melodias</a>':'')+'</article>'}).join('')+'</div></section>'+
   '<section class="card-s"><h2>Estilos regionais</h2>'+grid(REGIONS.map(function(r){return{t:r.n,d:r.d}}),plainCard)+'<p class="mut">'+esc(REGNOTE)+'</p></section>'+
   '<section class="card-s"><h2>O whistle fora da Irlanda</h2>'+grid(WORLD,plainCard)+'</section>'},
 aprender:function(){
  return'<section class="card-s dtip"><h2>Dica do dia</h2><p id="dTip" class="dtipt"></p><button class="mlink" id="dNext" type="button">Outra dica</button></section>'+
   '<section class="card-s"><h2>Os enfeites da música irlandesa</h2>'+grid(TECH,plainCard)+'<p><a class="mlink" href="curso.html">Curso de tin whistle</a> <a class="mlink" href="low.html">Curso de low whistle</a></p></section>'+
   '<section class="card-s"><h2>Como aprender</h2>'+grid(LEARN,plainCard)+'</section>'+
   '<section class="card-s"><h2>Três fases</h2>'+grid(LEVELS,plainCard)+'</section>'+
   '<section class="card-s"><h2>Livros e métodos</h2>'+grid(BOOKS,plainCard)+'<p class="mut">'+esc(BOOKSNOTE)+'</p></section>'+
   '<section class="card-s"><h2>Festivais, escolas e sessões</h2><p class="mut">Confira datas e regras nos sites oficiais, que mudam a cada ano.</p><div class="dgrid">'+EVENTS.map(function(e){return'<article class="dcard"><h3>'+esc(e.t)+'</h3><p class="dmeta">'+esc(e.w)+'</p><p>'+esc(e.d)+'</p><a class="mlink" target="_blank" rel="noopener" href="'+e.u+'">Site oficial</a></article>'}).join('')+'</div></section>'+
   '<section class="card-s"><h2>Discos para ouvir</h2>'+grid(LISTEN,plainCard)+'<p><a class="mlink" href="#tocadores">Ver os tocadores</a></p></section>'},
 sessao:function(){
  return'<section class="card-s"><h2>Minha primeira sessão</h2><p class="mut">Um guia curto para quem vai tocar numa roda pela primeira vez. Os costumes mudam de lugar para lugar.</p>'+grid(SESSAO,plainCard)+'<p><a class="mlink" href="melodias.html#sets">Ver os sets mais tocados</a> <a class="mlink" href="ferramentas.html#orn">Treinar ornamentos</a></p></section>'},
 mapa:function(){
  return'<section class="card-s"><h2>Sessões pelo mundo</h2><p class="mut">Procure uma sessão de música irlandesa perto de você ou do seu destino. A lista vem da The Session (licença ODbL). Dias e horários mudam: confira sempre na página de cada sessão.</p><div class="mrow"><select id="sCo" aria-label="País"></select><input id="sQ" type="search" class="gq" placeholder="Cidade ou nome do local" aria-label="Cidade ou nome" autocomplete="off"></div><p class="mut" id="sCnt"></p><ul class="dsl" id="sList"></ul></section>'},
 glossario:function(){
  return'<section class="card-s"><h2>Glossário</h2><input id="gQ" type="search" class="gq" placeholder="Buscar um termo" aria-label="Buscar um termo" autocomplete="off"><dl class="dgl" id="gList"></dl></section>'},
 perguntas:function(){
  return'<section class="card-s"><h2>Perguntas frequentes</h2>'+FAQ.map(function(x){return'<details class="dq"><summary>'+esc(x.q)+'</summary><p>'+esc(x.a)+'</p></details>'}).join('')+'</section>'},
 fontes:function(){
  return'<section class="card-s"><h2>Fontes</h2><p class="mut">Os textos desta seção são resumos próprios em português. Para ler mais, vá às páginas originais. Alguns são sites de lojas ou fabricantes e fóruns, citados como referência de uso, não como autoridade.</p><ul class="dsrc">'+SOURCES.map(function(s){return'<li><a href="'+s[1]+'" target="_blank" rel="noopener">'+esc(s[0])+'</a><span>'+esc(s[2])+'</span></li>'}).join('')+'</ul></section>'}
};
function plainS(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function gloss(q){q=plainS(q||'');$('gList').innerHTML=GLOSS.filter(function(g){return!q||plainS(g[0]+' '+g[1]).indexOf(q)>=0}).map(function(g){return'<dt>'+esc(g[0])+'</dt><dd>'+esc(g[1])+'</dd>'}).join('')||'<p class="mut">Nada encontrado.</p>'}

var tipI=Math.floor(Math.random()*TIPS.length);
function show(id){
  if(id==='tecnica')id='aprender';if(id==='mundo')id='musica';
  if(!VIEWS[id])id='historia';
  $('dTabs').querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.t===id)});
  $('dBody').innerHTML=VIEWS[id]();
  if(id==='aprender'){var set=function(){$('dTip').textContent=TIPS[tipI]};set();$('dNext').onclick=function(){tipI=(tipI+1)%TIPS.length;set()}}
  if(id==='mapa'){var S=window.SESSOES||[],cs={};S.forEach(function(x){cs[x[4]]=(cs[x[4]]||0)+1});var names=Object.keys(cs).sort(function(a,b){return cs[b]-cs[a]});
    $('sCo').innerHTML=names.map(function(n){return'<option value="'+esc(n)+'">'+esc(n)+' ('+cs[n]+')</option>'}).join('');
    var lim=60,draw=function(){var q=plainS($('sQ').value),c=$('sCo').value,R=S.filter(function(x){return x[4]===c&&(!q||plainS(x[1]+' '+x[2]+' '+x[3]).indexOf(q)>=0)});
      $('sCnt').textContent=R.length+' sessões'+(R.length>lim?' (mostrando as '+lim+' primeiras; use a busca para refinar)':'');
      $('sList').innerHTML=R.slice(0,lim).map(function(x){return'<li><a href="https://thesession.org/sessions/'+x[0]+'" target="_blank" rel="noopener"><b>'+esc(x[1])+'</b></a> <span class="mut">'+esc([x[2],x[3]].filter(Boolean).join(', '))+'</span></li>'}).join('')};
    $('sCo').onchange=draw;$('sQ').oninput=draw;draw()}
  if(id==='glossario'){gloss('');$('gQ').oninput=function(){gloss(this.value)}}
  document.title=(TABS.filter(function(t){return t[0]===id})[0]||[0,'Descobrir'])[1]+' · Descobrir o tin whistle';
}
$('dTabs').innerHTML=TABS.map(function(t){return'<button type="button" data-t="'+t[0]+'">'+t[1]+'</button>'}).join('');
$('dTabs').onclick=function(e){var b=e.target.closest('button');if(!b)return;location.hash=b.dataset.t;scrollTo(0,0)};
window.addEventListener('hashchange',function(){show(location.hash.slice(1))});
show(location.hash.slice(1));
})();
