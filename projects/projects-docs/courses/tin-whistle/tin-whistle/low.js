(function(){
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function yt(q){return'https://www.youtube.com/results?search_query='+encodeURIComponent(q)}

var MODS=[
 {id:'m1',t:'Conhecer o instrumento',c:'peach',L:['l1','l2','l3','l4']},
 {id:'m2',t:'Pegada e sopro',c:'lav',L:['l5','l6','l7','l8']},
 {id:'m3',t:'Expressão',c:'mint',L:['l9','l10','l11','l12']},
 {id:'m4',t:'Repertório e prática',c:'pink',L:['l13','l14','l15']},
 {id:'m5',t:'Aprofundando',c:'peach',L:['l16','l17','l18','l19','l20']}
];

var LES={
l1:{t:'O que é o low whistle',min:6,
 p:['O low whistle é um tin whistle grande. O princípio é o mesmo e o dedilhado também, mas o tubo é mais longo e os furos são mais largos, e ele soa uma oitava abaixo do whistle em Ré agudo. O som é mais suave, redondo e aveludado.',
 'A história é um pouco disputada, mas o nome mais citado é o de Bernard Overton, fabricante de flautas e músico de jazz inglês. Segundo uma das versões, ele fez o primeiro low whistle moderno no fim de 1971, para o músico Finbar Furey, depois que um apito de bambu indiano que Furey adorava quebrou numa turnê. Furey pediu em seguida um whistle em Sol para tocar "The Lonesome Boatman", sua peça de assinatura, e outro em Ré grave, que Overton chamou de "Tenor D Flageolet".',
 'O instrumento ficou famoso para o grande público nos anos 1990, com o Riverdance e com Davy Spillane. As notas de abertura desse espetáculo foram gravadas por ele em um whistle em Mi grave.'],
 q:{q:'A quem se atribui o low whistle moderno?',o:['Robert Clarke','Bernard Overton','Alfred Brown','Paddy Moloney'],a:1,w:'Overton fez o primeiro low whistle moderno para Finbar Furey. Clarke criou o tin whistle de série em 1843.'}},
l2:{t:'O que muda em relação ao whistle agudo',min:6,
 p:['Quem já toca o whistle em Ré encontra o mesmo dedilhado e as mesmas escalas. O que muda é o corpo do instrumento e o jeito de tocá-lo.'],
 tab:[['Ar','Pouca pressão, mais volume. O sopro é mais suave e o instrumento gasta mais ar.'],['Dedos','Furos largos e mais espaçados. Cobrir bem exige a pegada de gaiteiro ou mãos relaxadas.'],['Ornamentos','Os furos grandes pedem movimentos maiores, mas deixam deslizes e vibrato mais expressivos.'],['Repertório','Brilha em slow airs e melodias lentas. Reels soam melhor tocados devagar.'],['Papel na música','Menos usado em sessões rápidas. Mais comum a solo, em bandas e em arranjos.']],
 q:{q:'O que costuma pedir mais no low whistle?',o:['Pressão de ar forte','Volume de ar e sopro suave','Dedilhado diferente','Mais língua'],a:1,w:'O tubo é maior e os furos mais largos, então o sopro é suave e de maior volume, não de mais pressão.'}},
l3:{t:'Afinações e tamanhos',min:5,
 p:['O low whistle mais comum é o Ré grave (Low D), uma oitava abaixo do whistle agudo em Ré. Há também Mi♭, Mi, Fá, Sol, Lá, Si♭ e outros. Quanto mais grave o tom, maior o instrumento.',
 'O Mi♭ grave tem som suave, o Mi grave foi o de Davy Spillane na abertura do Riverdance, e o Sol grave é lembrado por "The Lonesome Boatman". Os tons mais agudos (Fá, Sol, Lá) têm furos mais juntos, o que ajuda quem tem mãos menores.',
 'Muitos têm cabeça de ajuste (afinável). Os corpos são de alumínio, latão, plástico ou materiais compostos.'],
 q:{q:'Qual a relação entre tom e tamanho?',o:['Tom mais grave, instrumento maior','Tom mais grave, instrumento menor','Não há relação','Só vale para whistles de plástico'],a:0,w:'O tubo precisa ser mais longo para soar mais grave.'}},
l4:{t:'Escolhendo o primeiro low whistle',min:6,
 p:['As opiniões se dividem. Uma parte dos tocadores recomenda dominar antes o whistle agudo em Ré. Outros dizem que, se o que atrai é o som do low, não há razão para esperar, e que a pegada de gaiteiro fica até mais natural nele.',
 'Dica de quem toca: comece num Fá ou Sol grave para aprender a pegada, com furos mais próximos, e depois passe ao Ré grave. Para o primeiro Ré grave, são citados modelos de plástico de furo cônico e de furos fáceis de alcançar.',
 'Pense no tamanho da mão e no peso. Se os furos do Ré grave ficam longe demais, há modelos com chaves (como o que a aba Construir calcula), que levam o dedo até o furo sem esticar a mão.'],
 link:['Ver o low whistle no Construir','calculadora.html'],
 q:{q:'Por que um Sol ou Fá grave ajuda no começo?',o:['Soa mais agudo e é mais fácil de afinar','Tem furos mais próximos, bom para aprender a pegada','Dispensa o sopro suave','Não tem oitava aguda'],a:1,w:'Com furos mais próximos, aprende-se a pegada com menos esforço.'}},
l5:{t:'A pegada de gaiteiro',min:8,
 p:['A pegada de gaiteiro (piper\'s grip) consiste em cobrir os furos com a almofada do meio do dedo, mais perto da segunda articulação, e não com a ponta. Os dedos ficam mais retos e relaxados, e o alcance aumenta.',
 'Não é uma técnica à parte. É um jeito de girar um pouco as mãos quando é preciso alcançar mais. Muita gente usa uma versão mista: pegada normal na mão de cima e pegada de gaiteiro na mão de baixo. Faça o que for mais confortável.',
 'Se um furo vaza, não aperte mais: reposicione o dedo e apoie de leve. A adaptação varia muito. Há relatos de poucas semanas até muitos meses, e é normal as mãos e os braços cansarem no começo. Pare se doer e nunca force o alongamento.',
 'Um bom jeito de treinar é começar num whistle de Lá ou Fá grave, ou no whistle agudo em Ré, antes de passar ao Ré grave.'],
 pr:'Segure o whistle com a pegada de gaiteiro, feche os seis furos e sopre uma nota longa. Os dedos vedam bem? Se não, mude só a posição, sem apertar.',
 q:{q:'Em que parte do dedo ficam os furos na pegada de gaiteiro?',o:['Na unha','Na ponta do dedo','Na almofada do meio do dedo','Na lateral da mão'],a:2,w:'Usa-se a almofada do meio, perto da segunda articulação.'}},
l6:{t:'O sopro no low whistle',min:8,
 p:['Os furos largos e o tubo longo pedem um sopro leve e constante. As notas graves, principalmente o Ré e o Mi, são delicadas e cada whistle tem uma faixa estreita de dinâmica.',
 'Exercício clássico: comece no Ré grave e suba a escala com o sopro mais suave que ainda mantenha a nota soando. Se a nota pula para a oitava de cima, o sopro está forte demais.',
 'Se o Ré e o Mi não soam, confira primeiro a vedação dos furos. Depois ajuste o sopro. O low whistle gasta mais ar, então planeje as respirações.'],
 abc:{t:'Notas longas e respirações',a:'X:1\nT:Notas longas\nM:4/4\nL:1/4\nK:D\nD4|z4|E4|z4|F4|z4|G4|z4|'},
 pr:'Toque cada nota longa o mais suave que conseguir. Respire nas pausas.',
 q:{q:'A nota grave "pula" para a oitava acima. Provável causa?',o:['Sopro forte demais','Sopro fraco demais','Furo grande demais','Dedo na ponta'],a:0,w:'Excesso de pressão leva o instrumento para a oitava de cima.'}},
l7:{t:'A escala de Ré na oitava grave',min:8,
 p:['O dedilhado é o mesmo do whistle agudo: Ré com todos os furos fechados, Mi com o último aberto, Fá♯ com os dois últimos abertos, e assim por diante até o Dó♯ com todos abertos. Veja a tabela completa na aba Ferramentas.',
 'Toque a primeira oitava com calma, subindo e descendo, mantendo o mesmo volume de ar. Na segunda oitava os dedilhados se repetem, com mais ar, e costuma ser mais difícil controlar a afinação do que no whistle agudo.',
 'Dó natural e Fá natural usam dedilhado cruzado e, nos furos grandes do low whistle, são mais difíceis de acertar. Vá com calma.'],
 abc:{t:'Escala de Ré, primeira oitava',a:'X:1\nT:Escala de Ré\nM:4/4\nL:1/4\nK:D\nD E F G|A B c2|c B A G|F E D2|'},
 link:['Tabela de dedilhados','ferramentas.html'],
 q:{q:'O dedilhado do Mi no low D é igual ao do whistle agudo em Ré?',o:['Sim, só o som muda de oitava','Não, usa-se meio-furo','Não, é invertido','Só com chaves'],a:0,w:'Os dedilhados são os mesmos. Muda só a oitava em que soa.'}},
l8:{t:'Postura, mão e descanso',min:5,
 p:['Segure o instrumento sem tensão: ombros baixos, cotovelos soltos, o whistle apoiado numa posição em que o peso não canse. Uma inclinação mais para baixo ajuda a alcançar os furos.',
 'Faça sessões curtas, de uns dez minutos, com pausas. Se a mão doer, pare. Alongue dedos e pulso antes e depois, com suavidade.',
 'Com o tempo a mão se adapta. O progresso vem mais da regularidade do que de longas sessões.'],
 pr:'Faça uma sessão de dez minutos. Escreva no caderno qual dedo cansou primeiro.',
 q:{q:'Qual a melhor rotina no começo?',o:['Uma hora seguida','Sessões curtas com pausas','Só nos fins de semana','Apertar mais os furos'],a:1,w:'Sessões curtas protegem as mãos e geram mais progresso.'}},
l9:{t:'Ornamentos no low whistle',min:8,
 p:['Cuts, taps e rolls funcionam como no whistle agudo, mas o movimento dos dedos é maior por causa dos furos largos. A pegada de gaiteiro reduz a distância, e muita gente acha que assim os enfeites saem mais rápidos e com menos esforço.',
 'Como o low whistle é mais lento para responder, as melodias mais calmas deixam espaço para os enfeites soarem. Um bom começo é enfeitar poucas notas, em vez de todas.',
 'Lembrando: o cut é um toque rápido acima da nota (levantando um dedo), e o tap é um toque rápido abaixo (batendo um dedo).'],
 abc:{t:'Cuts e taps',a:'X:1\nT:Cortes e toques\nM:3/4\nL:1/4\nK:D\n{B}A2 {G}A|{c}B2 {A}B|{d}c2 {B}c|d3|'},
 pr:'Toque a frase primeiro sem enfeites. Depois repita com cuts e taps, bem devagar.',
 q:{q:'Por que o low whistle favorece melodias lentas para ornamentar?',o:['Dá espaço para os enfeites soarem','Porque não tem oitava aguda','Porque dispensa os dedos','Porque os enfeites são proibidos'],a:0,w:'Com andamento mais calmo, cada enfeite tem tempo de soar.'}},
l10:{t:'Deslizes e vibrato',min:8,
 p:['Duas marcas do low whistle. O deslize (slide) começa numa nota abaixo e sobe até a nota-alvo, abrindo o furo aos poucos. Os furos largos facilitam esse movimento.',
 'O vibrato pode ser feito de duas formas: com o dedo, balançando levemente um dedo sobre um furo, ou com o ar, variando devagar o sopro. Use com moderação. Um toque no fim de uma nota longa é mais expressivo do que vibrato o tempo todo.',
 'Treine primeiro nas notas longas e lentas. Se desafinar, o deslize foi rápido ou o furo abriu demais.'],
 abc:{t:'Frase para deslizes',a:'X:1\nT:Frase com deslizes\nM:3/4\nL:1/2\nK:D\nD2 F|A3|G2 F|E3|'},
 pr:'Entre em cada nota da frase deslizando por uma nota abaixo. Faça só quando o som estiver estável.',
 q:{q:'Como começa um slide?',o:['Uma nota abaixo, subindo até a nota-alvo','Uma nota acima, descendo','Com um cut','Com um tap'],a:0,w:'Começa abaixo e sobe, abrindo o furo aos poucos.'}},
l11:{t:'Ataque e articulação',min:6,
 p:['No low whistle, o ataque é mais suave. Use sílabas leves, como "du" ou "lu", para começar as notas sem pancada. Isso combina com o caráter do instrumento.',
 'Para notas repetidas, a língua separa. Para ligar as notas, mude só os dedos (slurring). A mistura das duas dá fraseado.',
 'Evite o ataque duro de "tu". Num instrumento tão sensível, qualquer excesso de ar no começo aparece.'],
 abc:{t:'Notas repetidas',a:'X:1\nT:Notas repetidas\nM:4/4\nL:1/8\nK:D\nA2 A2 AAA2|B2 B2 BBB2|A2 A2 AAA2|D4 z4|'},
 pr:'Toque as notas repetidas com "du", depois com "tu". Ouça a diferença.',
 q:{q:'Qual sílaba costuma dar um ataque mais suave?',o:['tu','ka','du ou lu','pa'],a:2,w:'"Du" e "lu" dão ataque macio, bom para o low whistle.'}},
l12:{t:'Slow airs: respirar e frasear',min:8,
 p:['O slow air é uma melodia lenta, de origem cantada, tocada com liberdade de tempo (rubato). É o terreno natural do low whistle, por causa do som suave e das notas longas.',
 'Pense em frases como se fossem versos de uma canção. Respire nos finais de frase e não no meio. Toque a melodia uma vez simples e, na repetição, acrescente enfeites com parcimônia.',
 'A dinâmica vem do sopro: mais suave no começo da frase, mais cheio no meio, e de novo mais leve no fim.'],
 abc:{t:'Ária de exercício (original)',a:'X:1\nT:Aria de exercicio\nM:3/4\nL:1/4\nK:Em\nE2 G|B3|A2 F|E3|G2 A|B2 d|B2 A|G3|'},
 pr:'Toque a ária sem pressa. Marque no papel onde vai respirar.',
 q:{q:'Onde respirar num slow air?',o:['No meio da frase','No fim da frase','Em toda nota','Nunca'],a:1,w:'Respirar nos finais de frase mantém a linha da melodia.'}},
l13:{t:'Músicas que ficam melhores no low whistle',min:8,
 p:['Critérios que ajudam a escolher: melodias lentas, com notas longas, de preferência na região grave e em tons como Ré, Sol ou Mi menor. O som aveludado do low whistle brilha em slow airs e em valsas tranquilas.',
 'Reels e jigs funcionam, mas melhor devagar. Há quem toque até polcas no low whistle, que "cozinham" bem. As melodias da lista abaixo são tradicionais ou de Carolan, cabem no alcance do whistle em Ré e abrem no player com o áudio uma oitava abaixo.'],
 tunes:[[7264,'Aisling Gheal'],[957,'Fanny Power'],[2575,'Eleanor Plunkett'],[790,'Planxty Irwin'],[10039,'Planxty Burke'],[1055,'Carolan\'s Welcome'],[1314,'Down By The Sally Gardens'],[1815,'The Coolin'],[6275,'The Parting Glass'],[1612,'Mo Ghile Mear'],[2749,'Amazing Grace']],
 q:{q:'Qual tipo de melodia costuma soar melhor no low whistle?',o:['Reels muito rápidos','Slow airs e valsas calmas','Só marchas','Só músicas agudas'],a:1,w:'Melodias lentas deixam o timbre grave e os enfeites aparecerem.'}},
l14:{t:'Para ouvir: músicas famosas e compostas para low whistle',min:8,
 p:['Estas obras são conhecidas pelo low whistle, mas têm direitos autorais, então aqui não há partitura. Use os botões para ouvi-las e procure as partituras com os autores.'],
 listen:[['Riverdance (abertura)','Davy Spillane no low whistle, tocado em Mi grave, em composição de Bill Whelan.','Davy Spillane Riverdance low whistle'],['The Lonesome Boatman','Peça de assinatura de Finbar Furey, tocada por ele no whistle em Sol.','Finbar Furey The Lonesome Boatman'],['My Heart Will Go On (Titanic)','O tema do filme ajudou a divulgar o som do low whistle.','Titanic theme low whistle'],['Eastwind (Davy Spillane)','Álbum com Bill Whelan, antes do Riverdance.','Davy Spillane Eastwind'],['Low whistle de Michael McGoldrick e Kevin Crawford','Dois nomes muito citados entre os tocadores de low whistle.','Michael McGoldrick low whistle'],['Phil Hardy, Paddy Keenan e John McSherry','Também aparecem entre os nomes de referência.','Phil Hardy low whistle']],
 books:['The Low Whistle Book (Steáfán Hannigan e David Ledsam, 2006), com CD, focado no Ré grave.','Ireland\'s Best Slow Airs, com cerca de cem melodias e CD.','Traditional Slow Airs of Ireland (Tomás Ó Canainn), com 118 melodias e 2 CDs.'],
 q:{q:'Quem tocou as notas de abertura do Riverdance no low whistle?',o:['Finbar Furey','Davy Spillane','Mary Bergin','Bernard Overton'],a:1,w:'Foi Davy Spillane, num whistle em Mi grave.'}},
l15:{t:'Plano de quatro semanas',min:6,
 p:['Um roteiro simples, com 15 minutos por dia, cinco dias na semana. Ajuste ao seu ritmo.'],
 plan:[['Semana 1','Pegada de gaiteiro e notas longas. Aprender a vedar os furos e a soprar leve.'],['Semana 2','Escala de Ré na oitava grave e a ária de exercício. Controle do volume de ar.'],['Semana 3','Cuts e taps em frases lentas e o primeiro deslize. Escolha uma melodia da lista.'],['Semana 4','Ária completa com respirações marcadas. Grave-se e ouça. Escolha a próxima.']],
 q:{q:'Quanto tempo por dia sugere este plano?',o:['5 horas','15 minutos','Só 1 vez por semana','1 minuto'],a:1,w:'Quinze minutos por dia, de forma regular.'}},
l16:{t:'Whistles em outros tons',min:6,
 p:['Cada whistle usa o mesmo dedilhado, mas o tom muda. Num whistle em Dó, tudo sai um tom inteiro mais grave que no Ré, então as melodias em Ré soam em Dó. O dedilhado não muda; muda o nome das notas.','Para tocar com outras pessoas, escolha o whistle do tom da melodia: o Ré serve para Ré e Sol, o Dó serve para Dó e Fá, e assim por diante. Na página de cada melodia, use "Meu whistle" para ver o dedilhado do seu tom.'],
 tab:[['Ré grave','O mais comum. Boa partida para quem vem do whistle agudo.'],['Mi♭ e Mi','Um pouco menores, mais fáceis para mãos pequenas. Bons para acompanhar cantores.'],['Fá e Sol','Furos mais juntos e menos ar. Ótimos para quem tem mãos menores.'],['Dó e Si♭','Mais graves e mais difíceis de alcançar. Comuns em grupos de sopros e cantores graves.']],
 q:{q:'O dedilhado muda de um whistle para outro?',o:['Sim, é totalmente diferente','Não, o padrão é o mesmo e muda o tom','Só nas notas agudas','Só no low whistle'],a:1,w:'O padrão dos dedos é o mesmo. O que muda é o nome e a altura das notas.'}},
l17:{t:'Ornamentos no low whistle',min:7,
 p:['Os ornamentos funcionam como no whistle agudo, mas os furos largos e o tubo longo pedem gestos maiores e mais lentos. Cuts e taps ficam mais claros se os dedos sobem um pouco mais antes de bater.','O roll ocupa mais tempo que no agudo. Pratique devagar, em notas longas, e depois encaixe em frases lentas. O que importa é o tempo e a clareza de cada nota, não a velocidade.'],
 tab:[['Cut','Um toque rápido de um dedo acima da nota. Levante mais do que no agudo.'],['Tap','Bata o dedo de baixo sobre a nota, soltando e fechando de novo.'],['Roll','Cut, nota, tap. Faça devagar e deixe cada parte audível.'],['Deslize','Abra o furo aos poucos para subir, feche aos poucos para descer. É típico das árias.']],
 q:{q:'O que importa mais nos ornamentos do low whistle?',o:['Velocidade máxima','Tempo e clareza de cada nota','Soprar mais forte','Usar todos de uma vez'],a:1,w:'Gestos claros e no tempo certo valem mais que velocidade.'}},
l18:{t:'Respiração e frases longas',min:6,
 p:['O low whistle gasta muito ar, então a respiração faz parte da música. Respire fundo, com o abdômen, e marque os pontos de respiração antes de tocar, como no fim de uma frase.','Respirar no meio de uma frase corta a melodia. Prefira os silêncios naturais da partitura. Se faltar ar, solte menos pressão: o instrumento pede sopro suave e constante.'],
 tab:[['Antes','Respire pelo nariz ou pela boca, sem levantar os ombros.'],['Durante','Sopro leve e contínuo. Se o som quebrar para o agudo, você soprou forte demais.'],['Depois','Marque a respiração na partitura com um pequeno sinal e repita sempre no mesmo lugar.']],
 q:{q:'Onde é melhor respirar numa melodia lenta?',o:['No meio de uma nota longa','Nos silêncios e finais de frase','Nunca','Sempre a cada compasso'],a:1,w:'Os silêncios naturais não interrompem a melodia.'}},
l19:{t:'Interpretação de uma ária lenta',min:7,
 p:['Numa ária lenta, o andamento é livre. Quem toca decide onde demorar e onde seguir, e isso faz parte do estilo. Ouça diferentes intérpretes e perceba como cada um molda a mesma melodia.','Primeiro, toque a melodia reta, sem ornamentos. Depois acrescente deslizes e poucos cuts nos pontos de apoio. Menos é mais: um ornamento bem colocado soa melhor que dez apressados.'],
 tab:[['Passo 1','Toque as notas com valores simples e sopro suave.'],['Passo 2','Marque as notas de apoio, que recebem mais duração.'],['Passo 3','Acrescente um ou dois ornamentos por frase.'],['Passo 4','Grave-se e compare com um intérprete que você admire.']],
 q:{q:'O que é característico de uma ária lenta?',o:['Andamento rígido de metrônomo','Andamento livre e expressivo','Só notas rápidas','Sem ornamentos'],a:1,w:'O andamento é livre, e cada intérprete faz sua leitura.'}},
l20:{t:'Low whistle em sessão e em grupo',min:6,
 p:['Numa sessão, o low whistle costuma entrar em melodias lentas ou em arranjos de apoio. Combine antes: pergunte se há espaço para uma ária e em qual tom o grupo está.','Em grupo, escute os outros e toque mais baixo que o violino e a flauta. Como o low whistle é suave, ele funciona bem em uníssono ou uma oitava abaixo, dobrando a melodia sem cobrir os outros.'],
 tab:[['Antes','Confira o tom e afine com os outros, de preferência numa nota longa.'],['Durante','Toque mais baixo que os instrumentos agudos e deixe espaço para a melodia principal.'],['Depois','Agradeça e converse. A troca é metade do aprendizado.']],
 q:{q:'Como o low whistle se encaixa melhor num grupo?',o:['Cobrindo os demais','Tocando suave, dobrando a melodia','Sempre tocando sozinho','Mudando de tom a cada música'],a:1,w:'O som suave dobra bem a melodia sem cobrir os outros.'}}
};
var ORDER=[];MODS.forEach(function(m){m.L.forEach(function(i){ORDER.push(i)})});

/* progresso */
var done=[];try{done=JSON.parse(localStorage.getItem('tw-low-done')||'[]')}catch(e){}
function save(){try{localStorage.setItem('tw-low-done',JSON.stringify(done))}catch(e){}}
function pct(){return Math.round(100*done.filter(function(d){return LES[d]}).length/ORDER.length)}

/* áudio simples (low whistle soa como escrito) */
var AC=null,voices=[],tm=null;
function stopA(){voices.forEach(function(v){try{v.stop()}catch(e){}});voices=[];clearTimeout(tm);var b=document.querySelector('.lplay.on');if(b){b.classList.remove('on');b.textContent='▶ Ouvir'}}
function beatLen(m){var r=/^(\d+)\/(\d+)/.exec(m||'4/4');if(!r)return .25;var n=+r[1],d=+r[2];return(d===8&&n%3===0&&n>=6)?3/8:1/d}
function playABC(abc,btn){
  if(btn.classList.contains('on')){stopA();return}
  stopA();var v=ABCJS.parseOnly(abc)[0],q=v.setUpAudio({}),mt=/^M:\s*(\S+)/m.exec(abc);
  AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
  var spw=60/60/beatLen(mt?mt[1]:'4/4'),t0=AC.currentTime+.1,end=0,master=AC.createGain();master.gain.value=.22;master.connect(AC.destination);voices.push({stop:function(){master.disconnect()}});
  q.tracks.forEach(function(tr){tr.forEach(function(e){if(e.cmd!=='note')return;
    var f=440*Math.pow(2,(e.pitch-69)/12),s=t0+e.start*spw,d=Math.max(.08,e.duration*spw*.96);end=Math.max(end,s+d);
    var o=AC.createOscillator(),o2=AC.createOscillator(),g=AC.createGain(),g2=AC.createGain();
    o.type='sine';o.frequency.value=f;o2.type='triangle';o2.frequency.value=f*2;g2.gain.value=.1;o2.connect(g2);g2.connect(g);o.connect(g);g.connect(master);
    g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(1,s+.05);g.gain.setValueAtTime(1,s+d-.06);g.gain.linearRampToValueAtTime(0,s+d);
    o.start(s);o2.start(s);o.stop(s+d+.02);o2.stop(s+d+.02);voices.push(o,o2)})});
  btn.classList.add('on');btn.textContent='■ Parar';tm=setTimeout(stopA,(end-t0+.3)*1000)}
var NN=['Dó','Dó♯','Ré','Ré♯','Mi','Fá','Fá♯','Sol','Sol♯','Lá','Lá♯','Si'];
var FING={62:'xxxxxx',64:'xxxxxo',65:'xxxoxx',66:'xxxxoo',67:'xxxooo',69:'xxoooo',71:'xooooo',72:'oxxooo',73:'oooooo',74:'oxxxxx',76:'xxxxxo',77:'xxxoxx',78:'xxxxoo',79:'xxxooo',81:'xxoooo',83:'xooooo'};
function chips(abc){
  var q=ABCJS.parseOnly(abc)[0].setUpAudio({}),seen={},arr=[];
  q.tracks.forEach(function(tr){tr.forEach(function(e){if(e.cmd==='note'&&!seen[e.pitch]){seen[e.pitch]=1;arr.push(e.pitch)}})});
  arr.sort(function(a,b){return a-b});
  return'<div class="fbar">'+arr.map(function(m){var f=FING[m],h='<span class="fc"><b>'+NN[m%12]+'</b>';
    if(f){h+='<span class="holes">';for(var i=0;i<6;i++)h+='<i class="'+(f[i]==='x'?'c':'o')+'"></i>'+(i===2?'<em></em>':'');h+='</span>'}return h+'</span>'}).join('')+'</div>'}

/* telas */
var root=$('lowRoot');
function home(){
  stopA();var p=pct(),k=0;
  var h='<section class="tw-hero lhero"><div class="tw-hl"><p class="k">Curso de low whistle</p><h1>Do primeiro sopro grave às árias</h1><p class="s">'+ORDER.length+' lições curtas: pegada de gaiteiro, sopro, ornamentos, slow airs e repertório. Cada lição tem exercício, áudio e uma pergunta.</p><a class="tw-btn" id="lgo" href="#l/'+(ORDER.filter(function(i){return done.indexOf(i)<0})[0]||ORDER[0])+'">'+(done.length?'Continuar o curso':'Começar o curso')+'</a></div><div class="tw-ring" style="--p:'+p+'" role="img" aria-label="Progresso"><b>'+p+'%</b></div></section>';
  h+=MODS.map(function(m){return'<section class="card-s lmod '+m.c+'"><h2>'+esc(m.t)+'</h2><ol class="llist">'+m.L.map(function(i){k++;var L=LES[i];return'<li><a href="#l/'+i+'"><span class="ln">'+(done.indexOf(i)>=0?'✓':k)+'</span><span class="lt">'+esc(L.t)+'</span><span class="lm">'+L.min+' min</span></a></li>'}).join('')+'</ol></section>'}).join('');
  root.innerHTML=h;document.title='Curso de low whistle';scrollTo(0,0)}
function lesson(id){
  stopA();var L=LES[id];if(!L){location.hash='';return}
  var ix=ORDER.indexOf(id),h='<p><a href="#" class="mback" id="lBack">← Todas as lições</a></p><section class="card-s"><p class="mut">Lição '+(ix+1)+' de '+ORDER.length+' · '+L.min+' min</p><h1 class="tw-title lt1">'+esc(L.t)+'</h1>';
  h+=L.p.map(function(x){return'<p>'+esc(x)+'</p>'}).join('');
  if(L.tab)h+='<div class="dgrid">'+L.tab.map(function(r){return'<article class="dcard"><h3>'+esc(r[0])+'</h3><p>'+esc(r[1])+'</p></article>'}).join('')+'</div>';
  if(L.plan)h+='<div class="dgrid">'+L.plan.map(function(r){return'<article class="dcard"><h3>'+esc(r[0])+'</h3><p>'+esc(r[1])+'</p></article>'}).join('')+'</div>';
  if(L.pr)h+='<div class="lpr"><b>Pratique:</b> '+esc(L.pr)+'</div>';
  if(L.link)h+='<p><a class="mlink" href="'+L.link[1]+'">'+esc(L.link[0])+'</a></p>';
  h+='</section>';
  if(L.abc)h+='<section class="card-s"><h2>'+esc(L.abc.t)+'</h2><button type="button" class="mplay lplay" id="lPlay">▶ Ouvir</button><div id="lPaper"></div>'+chips(L.abc.a)+'<p class="mut">Soa uma oitava abaixo do whistle agudo. A partitura e o dedilhado são os mesmos.</p></section>';
  if(L.tunes)h+='<section class="card-s"><h2>Melodias para tocar</h2><p class="mut">Abrem no player já com o som do low whistle.</p><div class="dgrid">'+L.tunes.map(function(t){return'<a class="dcard lt-a" href="melodias.html#t/'+t[0]+'/0/low"><h3>'+esc(t[1])+'</h3><span class="mlink">Abrir</span></a>'}).join('')+'</div></section>';
  if(L.listen)h+='<section class="card-s"><h2>Para ouvir</h2><div class="dgrid">'+L.listen.map(function(t){return'<article class="dcard"><h3>'+esc(t[0])+'</h3><p>'+esc(t[1])+'</p><a class="mlink" target="_blank" rel="noopener" href="'+yt(t[2])+'">Ouvir no YouTube</a></article>'}).join('')+'</div><h3 class="dh2">Livros</h3><ul>'+L.books.map(function(b){return'<li>'+esc(b)+'</li>'}).join('')+'</ul></section>';
  h+='<section class="card-s"><h2>Pergunta rápida</h2><p><b>'+esc(L.q.q)+'</b></p><div class="lq" id="lQ">'+L.q.o.map(function(o,i){return'<button type="button" data-i="'+i+'">'+esc(o)+'</button>'}).join('')+'</div><p id="lFb" class="mut" aria-live="polite"></p></section>';
  var nx=ORDER[ix+1],pv=ORDER[ix-1];
  h+='<div class="lnav">'+(pv?'<a class="mlink" href="#l/'+pv+'">← Anterior</a>':'<span></span>')+'<button type="button" class="mplay" id="lDone">'+(done.indexOf(id)>=0?'✓ Concluída':'Concluir lição')+'</button>'+(nx?'<a class="mlink" href="#l/'+nx+'">Próxima →</a>':'<a class="mlink" href="#">Fim do curso</a>')+'</div>';
  root.innerHTML=h;document.title=L.t+' · Curso de low whistle';scrollTo(0,0);
  $('lBack').onclick=function(e){e.preventDefault();location.hash=''};
  if(L.abc){var w=Math.max(260,$('lPaper').clientWidth||root.clientWidth-48);ABCJS.renderAbc('lPaper',L.abc.a,{add_classes:true,paddingleft:0,paddingright:0,staffwidth:w-8,wrap:{minSpacing:1.7,maxSpacing:2.8,preferredMeasuresPerLine:w<520?2:4}});$('lPaper').querySelector('svg').style.color='var(--ink)';
    $('lPlay').onclick=function(){playABC(L.abc.a,this)}}
  $('lQ').onclick=function(e){var b=e.target.closest('button');if(!b)return;var ok=+b.dataset.i===L.q.a;if(window.SRS)SRS.rec('l:'+id,'Lição: '+L.t,'low.html#l/'+id,ok);[].forEach.call($('lQ').children,function(x){x.disabled=true;if(+x.dataset.i===L.q.a)x.classList.add('good');});if(!ok)b.classList.add('bad');$('lFb').textContent=(ok?'Certo. ':'Quase. ')+L.q.w};
  $('lDone').onclick=function(){if(done.indexOf(id)<0)done.push(id);save();this.textContent='✓ Concluída'}
}
function route(){var m=/^#l\/(\w+)/.exec(location.hash);if(m)lesson(m[1]);else home()}
window.addEventListener('hashchange',route);route();
window.addEventListener('pagehide',stopA);
})();
