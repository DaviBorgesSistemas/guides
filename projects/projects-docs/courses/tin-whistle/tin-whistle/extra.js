(function(){
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function yt(q){return'https://www.youtube.com/results?search_query='+encodeURIComponent(q)}

var MODS=[
 {id:'m1',t:'Outros tons e modos',c:'peach',L:['e1','e2']},
 {id:'m2',t:'Ornamentos avançados',c:'lav',L:['e3','e4']},
 {id:'m3',t:'Estilos regionais',c:'mint',L:['e5','e6','e7']},
 {id:'m4',t:'Fazer a melodia sua',c:'pink',L:['e8']},
 {id:'m5',t:'Ornamentos na prática',c:'lav',L:['e9','e10','e11','e12','e13']}
];
var LES={
e1:{t:'O whistle em Dó e os outros tons',min:6,
 p:['O dedilhado é o mesmo em todos os whistles, mas o tom muda. No whistle em Ré, os seis furos fechados dão Ré. No whistle em Dó, os mesmos seis furos fechados dão Dó, um tom inteiro abaixo.','Por isso o whistle em Dó serve para melodias em Dó, Fá, Sol e Lá menor, entre outras. Para tocar com outros instrumentos, leve o whistle do tom do grupo ou transponha a melodia. Na página de cada melodia, o campo "Tom da melodia" transpõe a partitura e "Meu whistle" ajusta o dedilhado.'],
 tab:[['Mesma mão, outro nome','Se você sabe a escala de Ré, já sabe a de Dó: é o mesmo dedilhado, um tom abaixo.'],['Quando trocar de whistle','Quando a melodia pede uma nota que o seu whistle não alcança, ou o grupo toca em outro tom.'],['Transpor no app','Escolha o tom na página da melodia e ligue "Dedilhado sobre a partitura" para ver os furos.']],
 pr:'Abra uma melodia em Ré, transponha para Dó e toque no whistle em Dó com o mesmo dedilhado.',
 link:['Ver melodias','melodias.html'],
 q:{q:'O que muda ao trocar o whistle em Ré pelo whistle em Dó?',o:['O dedilhado inteiro','O tom, e não o dedilhado','O número de furos','Nada muda'],a:1,w:'O padrão dos dedos é o mesmo. O que muda é a altura das notas.'}},
e2:{t:'Modos: dórico, mixolídio e outros',min:8,
 p:['Boa parte da música irlandesa não está em tom maior nem menor comum. Ela usa modos, que são escalas com o mesmo conjunto de notas mas com outra nota de partida.','Num whistle em Ré, as notas da escala de Ré maior servem para vários modos: Mi dórico, Lá mixolídio, Si eólio (o menor natural), entre outros. O que muda é a nota onde a melodia descansa. Ouça o som de cada um nos exemplos abaixo.'],
 tab:[['Dórico','Soa como um menor com a sexta mais brilhante. Muito comum em reels, como em Mi dórico.'],['Mixolídio','Soa como um maior com a sétima mais baixa. Muito comum em jigs e polcas.'],['Eólio','O menor natural. Frequente em melodias lentas.'],['Dica','Descubra o modo pela nota onde a melodia termina e pelo ar da escala.']],
 abc:{t:'Ré dórico e Ré mixolídio, uma nota por vez',a:'X:1\nM:4/4\nL:1/4\nK:Ddor\nDEFG ABcd|dcBA GFED|\nK:Dmix\nDEFG ABcd|dcBA GFED|'},
 q:{q:'O que define um modo?',o:['O instrumento usado','A nota de partida e de descanso da escala','O andamento','O número de notas'],a:1,w:'Os modos usam as mesmas notas, mas partem de pontos diferentes.'}},
e3:{t:'Roll longo e crann',min:7,
 p:['Os rolls já aparecem no treinador de ornamentos. Aqui o foco é a limpeza: cada parte do roll deve ser ouvida, sem pressa.','O crann vem da gaita de foles irlandesa (uilleann pipes) e consiste na nota seguida de dois ou três cortes, usado onde o roll não cabe, como no Ré grave. Ele é exigente: comece lento e só acelere quando todos os toques soarem claros.'],
 tab:[['Roll limpo','Nota, corte, nota, toque, nota. Em tempo regular, sem atropelar.'],['Crann','A nota e dois ou três cortes seguidos. No Ré grave, corte com o segundo dedo da mão de baixo. Comece devagar, com metrônomo.'],['Sem tensão','Dedos relaxados. A tensão no pulso trava os ornamentos.']],
 pr:'Use o treinador de ornamentos a 50% e suba só quando estiver limpo.',
 link:['Abrir o treinador de ornamentos','ferramentas.html#orn'],
 q:{q:'De onde vem o crann?',o:['Do violino','Da gaita de foles irlandesa','Do acordeão','Do bodhrán'],a:1,w:'É um ornamento das uilleann pipes, adaptado ao whistle.'}},
e4:{t:'Vibrato, deslize e acento de sopro',min:7,
 p:['Os ornamentos de dedo marcam notas. Já o vibrato, o deslize e o acento de sopro dão cor a uma nota que dura. São mais usados em melodias lentas do que em danças rápidas.','O vibrato de sopro é uma pulsação leve do ar, feita com o abdômen. O deslize abre ou fecha um furo aos poucos. O acento de sopro é um pequeno empurrão de ar no começo da nota.'],
 tab:[['Vibrato','Pulsação suave do ar numa nota longa. Use pouco, e só em airs.'],['Deslize','Abra o furo devagar para subir, fecha devagar para descer.'],['Acento','Um sopro curto no início da nota, que substitui a língua em alguns trechos.']],
 pr:'Escolha uma nota longa e pratique uma pulsação lenta e regular, depois solte.',
 q:{q:'Onde o vibrato costuma combinar mais?',o:['Em reels muito rápidos','Em melodias lentas, com notas longas','Em toda nota','Em nenhum caso'],a:1,w:'Nas notas longas dos airs ele soa natural. Nas danças, quase some.'}},
e5:{t:'Estilo Donegal',min:6,
 p:['O estilo de Donegal, no noroeste da Irlanda, é marcado por um ritmo forte e direto, com muitas notas curtas e acentos. Ele vem sobretudo do violino, e tem muitos highlands e outras melodias de dança com sotaque escocês.','Um nome ligado a esse estilo é o violinista John Doherty. Para o whistle, o que se aproveita é o sentido de pulso: ataques claros, pouca ornamentação longa e muita energia.'],
 tab:[['Ritmo','Pulso firme e acentos marcados.'],['Ornamentos','Curtos e diretos, mais cortes que rolls longos.'],['Repertório','Highlands e melodias de dança com ar escocês.']],
 listen:[['John Doherty','Violinista de Donegal, referência do estilo.','John Doherty Donegal fiddle']],
 q:{q:'O que marca o estilo de Donegal?',o:['Ritmo forte e direto','Só melodias lentas','Notas muito longas','Sem acentos'],a:0,w:'O ritmo firme é a marca do estilo.'}},
e6:{t:'Estilo Clare',min:6,
 p:['O condado de Clare, no oeste, tem um estilo mais solto e fluente, com ritmo relaxado e frases ligadas. Ele é muito ligado à gaita de foles e à concertina, além do violino.','O gaiteiro Willie Clancy é um dos nomes mais lembrados: a escola de verão de Miltown Malbay leva o nome dele. No whistle, esse estilo pede legato e um andamento menos apressado.'],
 tab:[['Ritmo','Mais solto e relaxado.'],['Frases','Ligadas, com menos cortes entre as notas.'],['Instrumentos','Gaita de foles, concertina e violino.']],
 listen:[['Willie Clancy','Gaiteiro de Clare, nome ligado à escola de verão de Miltown Malbay.','Willie Clancy uilleann pipes']],
 q:{q:'Como é o estilo de Clare?',o:['Seco e muito acentuado','Solto, fluente e ligado','Só em ritmo de valsa','Sem melodia'],a:1,w:'O estilo de Clare tem frases ligadas e ritmo relaxado.'}},
e7:{t:'Estilo Sligo',min:6,
 p:['O estilo de Sligo é lembrado pelos violinistas que gravaram nos Estados Unidos nos anos 1920 e 1930, como Michael Coleman, James Morrison e Paddy Killoran. Essas gravações tiveram enorme influência.','É um estilo rápido, brilhante e muito ornamentado. Para o whistle, é um bom treino de clareza: ornamentos rápidos, mas sempre limpos.'],
 tab:[['Ritmo','Rápido e brilhante.'],['Ornamentos','Muitos e rápidos, mas limpos.'],['Gravações','Os discos antigos de Nova York moldaram o repertório de sessão.']],
 listen:[['Michael Coleman','Violinista de Sligo, uma das referências das gravações dos anos 1920.','Michael Coleman Sligo fiddle'],['James Morrison','Violinista de Sligo, gravou nos Estados Unidos.','James Morrison Irish fiddle']],
 q:{q:'O que marcou a fama do estilo Sligo?',o:['Gravações dos anos 1920 e 30','Ser exclusivo do whistle','Só melodias lentas','Não usar ornamentos'],a:0,w:'As gravações nos Estados Unidos espalharam o estilo.'}},
e8:{t:'Variação: fazer a melodia sua',min:6,
 p:['Na tradição, repetir uma melodia sem mudar nada soa estranho. Quem toca varia: muda os ornamentos, troca uma nota por outra próxima, respira em outro lugar.','Comece pequeno. Na segunda vez que tocar a parte, mude só um ornamento por frase. Grave-se com a ferramenta Gravar e comparar e ouça o resultado. Boas variações mantêm a melodia reconhecível.'],
 tab:[['Passo 1','Toque a melodia reta, sem enfeites.'],['Passo 2','Na repetição, troque um ornamento.'],['Passo 3','Mude a respiração e o fraseado.'],['Passo 4','Grave e compare com a versão reta.']],
 pr:'Escolha uma melodia da lista, toque a parte A reta e depois com duas variações.',
 link:['Abrir as melodias','melodias.html'],
 q:{q:'O que uma boa variação mantém?',o:['A melodia reconhecível','Nada da original','Só o ritmo','Só o tom'],a:0,w:'Variação é mudar o enfeite sem perder a melodia.'}},
e9:{t:'Cortes: separar e dar ataque',min:7,
 p:['O corte é uma nota brevíssima, acima da nota principal. Ele não vale ritmo: serve para separar duas notas iguais ou dar ataque a uma nota. No whistle, o corte sai de um toque rápido de um dedo levantado acima da nota.','No exemplo abaixo, cada nota recebe um corte. Ouça a pequena "gota" antes da nota e tente imitar com o dedo. As notinhas na partitura só marcam onde o corte cai: o corte real é um toque percussivo, sem altura definida, então o áudio é apenas uma aproximação.'],
 tab:[['Gesto','Levante rápido um dedo acima do furo mais baixo que está fechado e baixe de volta. É a regra mais comum, mas há outras escolas.'],['Quando usar','Entre notas repetidas, e no início de frases que pedem ataque.'],['Erro comum','Cortes lentos demais viram uma nota de verdade e atrapalham o ritmo.']],
 abc:{t:'Cortes em notas repetidas',a:'X:1\nM:4/4\nL:1/8\nK:D\n{e}A2 {e}A2 {e}B2 {e}B2|{e}d2 {e}d2 {g}A4|'},
 pr:'Toque o exemplo a metade da velocidade e só acelere se cada corte ainda soar como uma gota, sem virar nota.',
 q:{q:'Qual é a função principal do corte?',o:['Durar um tempo inteiro','Separar notas ou dar ataque','Trocar de oitava','Mudar o tom'],a:1,w:'O corte é curto e serve para articular a nota.'}},
e10:{t:'Toques: o ornamento para baixo',min:7,
 p:['O toque (tap) faz o contrário do corte: um dedo de baixo bate rápido e solta, produzindo uma nota breve abaixo da nota principal. É muito usado em notas longas.','Ele é mais difícil de ouvir que o corte, porque a nota de baixo é suave. Pratique com atenção ao som, não só ao movimento.'],
 tab:[['Gesto','Bata rápido um dedo num furo abaixo do último fechado e solte, sem sustentar.'],['Quando usar','Para dar vida a uma nota longa ou marcar a segunda nota de um par.'],['Erro comum','Segurar o dedo e criar uma nota nova.']],
 abc:{t:'Toques em notas longas',a:'X:1\nM:4/4\nL:1/8\nK:D\nA2 {G}A2 B2 {A}B2|d2 {B}d2 A4|'},
 pr:'Escolha uma nota longa e acrescente um toque no meio dela. Grave e ouça se o toque aparece.',
 q:{q:'Em que direção soa o toque?',o:['Acima da nota','Abaixo da nota','Na mesma altura','Uma oitava acima'],a:1,w:'O toque usa uma nota breve abaixo da principal.'}},
e11:{t:'Rolls: corte, nota, toque',min:8,
 p:['O roll junta os dois gestos num só tempo: a nota, um corte acima e um toque abaixo, e a nota de novo. Ele ocupa a duração de uma nota longa e dá ao ritmo a cara de música irlandesa.','O roll longo dura três colcheias, uma semínima pontuada. O roll curto dura duas colcheias e começa pelo corte. Comece muito devagar para sentir os movimentos.'],
 tab:[['Estrutura','Nota, corte, nota, toque, nota, tudo dentro do mesmo tempo.'],['Duração','O roll longo ocupa três colcheias, e o curto, duas.'],['Prática','Treine com o treinador de ornamentos a 50%.']],
 abc:{t:'Roll em uma nota longa, escrito em notas',a:'X:1\nM:6/8\nL:1/8\nK:D\nA{g}A{G}A B3|d{e}d{c}d A3|'},
 pr:'Use o treinador de ornamentos e depois toque o exemplo, uma nota por vez.',
 link:['Abrir o treinador de ornamentos','ferramentas.html#orn'],
 q:{q:'O que forma o roll?',o:['Apenas um corte','Nota, corte, nota, toque, nota','Dois toques seguidos','Um deslize'],a:1,w:'O roll junta corte e toque dentro de uma nota longa.'}},
e12:{t:'Deslizes e notas de passagem',min:6,
 p:['O deslize liga duas notas com um movimento contínuo, abrindo ou fechando um furo devagar. É típico das árias lentas.','Em danças rápidas, o mesmo efeito vem de uma nota de passagem bem curta. O exemplo mostra a ideia: uma nota muito curta antes da principal.'],
 tab:[['Para subir','Abra o furo devagar enquanto sopra constante.'],['Para descer','Feche o furo devagar, sem soltar o ar.'],['Dica','Use em notas longas e finais de frase.']],
 abc:{t:'Notas de passagem curtas',a:'X:1\nM:4/4\nL:1/8\nK:D\n{^F}G4 {A}B4|{c}d4 {B}A4|'},
 pr:'Escolha uma ária da lista de melodias e acrescente deslizes só nos finais de frase.',
 link:['Abrir as melodias','melodias.html'],
 q:{q:'Onde o deslize combina mais?',o:['Em danças muito rápidas','Em árias lentas','Em qualquer nota','Em nenhuma melodia'],a:1,w:'Nas árias lentas ele soa natural.'}},
e13:{t:'Juntando os ornamentos numa frase',min:8,
 p:['Agora combine tudo. Em uma frase curta, escolha onde pôr corte, toque e roll. Menos é mais: cada ornamento deve ter uma razão, como separar uma nota repetida ou dar peso a um tempo forte.','O exemplo abaixo usa cortes entre notas repetidas, um toque numa nota longa e um roll no final. Toque devagar, grave e compare.'],
 tab:[['Cortes','Entre notas repetidas.'],['Toques','Em notas mais longas.'],['Roll','Para fechar uma frase.']],
 abc:{t:'Uma frase com cortes, toque e roll',a:'X:1\nM:4/4\nL:1/8\nK:D\n{e}A2 {e}A B {d}d2 {B}d2|{e}f2 {g}e2 d2 A{g}A{G}A|'},
 pr:'Toque a frase a 60%, grave com a ferramenta Gravar e comparar e ouça de volta.',
 link:['Abrir as melodias','melodias.html'],
 q:{q:'Como escolher onde pôr um ornamento?',o:['Em todas as notas','Onde houver um motivo, como separar notas iguais','Sempre no começo','Nunca no final'],a:1,w:'Cada ornamento deve servir à frase.'}}
};var ORDER=[];MODS.forEach(function(m){m.L.forEach(function(i){ORDER.push(i)})});

/* progresso */
var done=[];try{done=JSON.parse(localStorage.getItem('tw-extra-done')||'[]')}catch(e){}
function save(){try{localStorage.setItem('tw-extra-done',JSON.stringify(done))}catch(e){}}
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
    var f=440*Math.pow(2,(e.pitch+12-69)/12),s=t0+e.start*spw,d=Math.max(.08,e.duration*spw*.96);end=Math.max(end,s+d);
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
  var h='<section class="tw-hero lhero"><div class="tw-hl"><p class="k">Curso extra</p><h1>Tons, modos, ornamentos e estilos</h1><p class="s">'+ORDER.length+' lições curtas para quem já toca o básico: outros tons e modos, ornamentos avançados, estilos regionais e variação. Cada lição tem exercício e uma pergunta.</p><a class="tw-btn" id="lgo" href="#l/'+(ORDER.filter(function(i){return done.indexOf(i)<0})[0]||ORDER[0])+'">'+(done.length?'Continuar o curso':'Começar o curso')+'</a></div><div class="tw-ring" style="--p:'+p+'" role="img" aria-label="Progresso"><b>'+p+'%</b></div></section>';
  h+=MODS.map(function(m){return'<section class="card-s lmod '+m.c+'"><h2>'+esc(m.t)+'</h2><ol class="llist">'+m.L.map(function(i){k++;var L=LES[i];return'<li><a href="#l/'+i+'"><span class="ln">'+(done.indexOf(i)>=0?'✓':k)+'</span><span class="lt">'+esc(L.t)+'</span><span class="lm">'+L.min+' min</span></a></li>'}).join('')+'</ol></section>'}).join('');
  root.innerHTML=h;document.title='Curso extra';scrollTo(0,0)}
function lesson(id){
  stopA();var L=LES[id];if(!L){location.hash='';return}
  var ix=ORDER.indexOf(id),h='<p><a href="#" class="mback" id="lBack">← Todas as lições</a></p><section class="card-s"><p class="mut">Lição '+(ix+1)+' de '+ORDER.length+' · '+L.min+' min</p><h1 class="tw-title lt1">'+esc(L.t)+'</h1>';
  h+=L.p.map(function(x){return'<p>'+esc(x)+'</p>'}).join('');
  if(L.tab)h+='<div class="dgrid">'+L.tab.map(function(r){return'<article class="dcard"><h3>'+esc(r[0])+'</h3><p>'+esc(r[1])+'</p></article>'}).join('')+'</div>';
  if(L.plan)h+='<div class="dgrid">'+L.plan.map(function(r){return'<article class="dcard"><h3>'+esc(r[0])+'</h3><p>'+esc(r[1])+'</p></article>'}).join('')+'</div>';
  if(L.pr)h+='<div class="lpr"><b>Pratique:</b> '+esc(L.pr)+'</div>';
  if(L.link)h+='<p><a class="mlink" href="'+L.link[1]+'">'+esc(L.link[0])+'</a></p>';
  h+='</section>';
  if(L.abc)h+='<section class="card-s"><h2>'+esc(L.abc.t)+'</h2><button type="button" class="mplay lplay" id="lPlay">▶ Ouvir</button><div id="lPaper"></div>'+chips(L.abc.a)+'<p class="mut">Soa como no whistle agudo em Ré. A partitura e o dedilhado são os mesmos.</p></section>';
  if(L.tunes)h+='<section class="card-s"><h2>Melodias para tocar</h2><p class="mut">Abrem no player.</p><div class="dgrid">'+L.tunes.map(function(t){return'<a class="dcard lt-a" href="melodias.html#t/'+t[0]+'"><h3>'+esc(t[1])+'</h3><span class="mlink">Abrir</span></a>'}).join('')+'</div></section>';
  if(L.listen)h+='<section class="card-s"><h2>Para ouvir</h2><div class="dgrid">'+L.listen.map(function(t){return'<article class="dcard"><h3>'+esc(t[0])+'</h3><p>'+esc(t[1])+'</p><a class="mlink" target="_blank" rel="noopener" href="'+yt(t[2])+'">Ouvir no YouTube</a></article>'}).join('')+'</div><h3 class="dh2">Livros</h3><ul>'+L.books.map(function(b){return'<li>'+esc(b)+'</li>'}).join('')+'</ul></section>';
  h+='<section class="card-s"><h2>Pergunta rápida</h2><p><b>'+esc(L.q.q)+'</b></p><div class="lq" id="lQ">'+L.q.o.map(function(o,i){return'<button type="button" data-i="'+i+'">'+esc(o)+'</button>'}).join('')+'</div><p id="lFb" class="mut" aria-live="polite"></p></section>';
  var nx=ORDER[ix+1],pv=ORDER[ix-1];
  h+='<div class="lnav">'+(pv?'<a class="mlink" href="#l/'+pv+'">← Anterior</a>':'<span></span>')+'<button type="button" class="mplay" id="lDone">'+(done.indexOf(id)>=0?'✓ Concluída':'Concluir lição')+'</button>'+(nx?'<a class="mlink" href="#l/'+nx+'">Próxima →</a>':'<a class="mlink" href="#">Fim do curso</a>')+'</div>';
  root.innerHTML=h;document.title=L.t+' · Curso extra';scrollTo(0,0);
  $('lBack').onclick=function(e){e.preventDefault();location.hash=''};
  if(L.abc){var w=Math.max(260,$('lPaper').clientWidth||root.clientWidth-48);ABCJS.renderAbc('lPaper',L.abc.a,{add_classes:true,paddingleft:0,paddingright:0,staffwidth:w-8,wrap:{minSpacing:1.7,maxSpacing:2.8,preferredMeasuresPerLine:w<520?2:4}});$('lPaper').querySelector('svg').style.color='var(--ink)';
    $('lPlay').onclick=function(){playABC(L.abc.a,this)}}
  $('lQ').onclick=function(e){var b=e.target.closest('button');if(!b)return;var ok=+b.dataset.i===L.q.a;if(window.SRS)SRS.rec('e:'+id,'Lição: '+L.t,'extra.html#l/'+id,ok);[].forEach.call($('lQ').children,function(x){x.disabled=true;if(+x.dataset.i===L.q.a)x.classList.add('good');});if(!ok)b.classList.add('bad');$('lFb').textContent=(ok?'Certo. ':'Quase. ')+L.q.w};
  $('lDone').onclick=function(){if(done.indexOf(id)<0)done.push(id);save();this.textContent='✓ Concluída'}
}
function route(){var m=/^#l\/(\w+)/.exec(location.hash);if(m)lesson(m[1]);else home()}
window.addEventListener('hashchange',route);route();
window.addEventListener('pagehide',stopA);
})();
