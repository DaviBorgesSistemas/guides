/* Ferramentas: ornamentos animados, jogos de dedilhado, desafio da semana e sequência de prática */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

/* dedilhados (x fechado, o aberto) -> nota escrita (midi). O whistle soa uma oitava acima do escrito. */
var TAB={'xxxxxx':[62,'Ré'],'xxxxxo':[64,'Mi'],'xxxoxx':[65,'Fá'],'xxxxoo':[66,'Fá♯'],'xxxooo':[67,'Sol'],'xxoooo':[69,'Lá'],'xooooo':[71,'Si'],'oxxooo':[72,'Dó'],'oooooo':[73,'Dó♯'],'oxxxxx':[74,'Ré agudo']};
var FIRST={1:73,2:71,3:69,4:67,5:66,6:64};
function midiOf(p){if(TAB[p])return TAB[p][0];var i=p.indexOf('o');if(i<0)return 62;if(p.indexOf('h')>=0&&p.indexOf('h')<i)return null;return FIRST[i+1]||73}
function low(){try{return localStorage.getItem('tw-low')==='1'}catch(e){return false}}
var AC=null;
function ctx(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
/* voz de whistle: seno + 2º harmônico; glide opcional */
function voice(m0,t,d,m1){var a=ctx();if(!a)return;var sh=low()?0:12,f0=440*Math.pow(2,(m0+sh-69)/12),f1=m1==null?f0:440*Math.pow(2,(m1+sh-69)/12);
  var o=a.createOscillator(),o2=a.createOscillator(),g=a.createGain(),g2=a.createGain(),at=Math.min(.012,d/3),rl=Math.min(.02,d/3);
  o.type='sine';o2.type='triangle';o.frequency.setValueAtTime(f0,t);o2.frequency.setValueAtTime(f0*2,t);
  if(m1!=null){o.frequency.linearRampToValueAtTime(f1,t+d);o2.frequency.linearRampToValueAtTime(f1*2,t+d)}
  g2.gain.value=.12;o2.connect(g2);g2.connect(g);o.connect(g);g.connect(a.destination);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+at);g.gain.setValueAtTime(.22,t+d-rl);g.gain.linearRampToValueAtTime(0,t+d);
  o.start(t);o2.start(t);o.stop(t+d+.02);o2.stop(t+d+.02)}
function playNote(m){var a=ctx();if(!a)return;voice(m,a.currentTime+.02,.6)}

/* contagem de dias praticados */
function dkey(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function days(){try{return JSON.parse(localStorage.getItem('tw-days')||'[]')}catch(e){return[]}}
function markToday(){if(window.TWAct)window.TWAct();var d=days(),k=dkey();if(d.indexOf(k)<0){d.push(k);d=d.slice(-400);try{localStorage.setItem('tw-days',JSON.stringify(d))}catch(e){}}}
function streak(){var d=days(),n=0,c=new Date();if(d.indexOf(dkey(c))<0)c.setDate(c.getDate()-1);
  while(d.indexOf(dkey(c))>=0){n++;c.setDate(c.getDate()-1)}return n}
function weekKey(){var d=new Date(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())),n=d.getUTCDay()||7;d.setUTCDate(d.getUTCDate()+4-n);var y=new Date(Date.UTC(d.getUTCFullYear(),0,1));return{y:d.getUTCFullYear(),w:Math.ceil(((d-y)/864e5+1)/7)}}

/* ===== Ornamentos ===== */
var ORN=[
 {t:'Corte',d:'Um toque rapidíssimo numa nota mais aguda, feito levantando e baixando um dedo de um furo acima. Serve para separar notas repetidas e dar vida à melodia.',how:'Na nota Sol, o indicador levanta e volta num instante. Há mais de uma escola: outros professores usam o dedo logo acima do último furo fechado. Escolha o que soa mais limpo para você.',
  s:[['xxxooo',420,'Sol'],['oxxooo',60,'corte'],['xxxooo',420,'Sol']]},
 {t:'Toque (tap)',d:'O contrário do corte: um dedo bate depressa num furo mais abaixo, criando uma nota grave curtíssima. Também separa notas iguais.',how:'Na nota Lá, o dedo do terceiro furo bate e sobe.',
  s:[['xxoooo',420,'Lá'],['xxxooo',60,'toque'],['xxoooo',420,'Lá']]},
 {t:'Roll longo',d:'Junta o corte e o toque em uma nota só: a nota normal, o corte e o toque. É o balanço típico dos reels e dos jigs.',how:'Em Lá: nota, corte (índice), nota, toque (terceiro furo), nota.',
  s:[['xxoooo',230,'Lá'],['oxoooo',50,'corte'],['xxoooo',120,'Lá'],['xxxooo',50,'toque'],['xxoooo',230,'Lá']]},
 {t:'Roll curto',d:'Só o corte seguido do toque, para uma nota mais curta. Aparece muito em melodias rápidas.',how:'Em Lá: corte, nota, toque, nota.',
  s:[['oxoooo',50,'corte'],['xxoooo',110,'Lá'],['xxxooo',50,'toque'],['xxoooo',300,'Lá']]},
 {t:'Crann',d:'Usado onde o roll não cabe, como no Ré mais grave. Em vez de um corte e um toque, faz-se uma série de cortes rápidos, que soa como um pequeno ronco.',how:'No Ré grave, o segundo dedo da mão de baixo (quinto furo) levanta e desce depressa, duas ou três vezes.',
  s:[['xxxxxx',240,'Ré'],['xxxxox',45,'corte'],['xxxxxx',60,''],['xxxxox',45,'corte'],['xxxxxx',60,''],['xxxxox',45,'corte'],['xxxxxx',300,'Ré']]},
 {t:'Slide (deslize)',d:'Entrar na nota vindo de baixo, abrindo o furo aos poucos com o dedo deslizando para o lado. Dá um tom cantado, muito usado nas músicas lentas.',how:'De Sol para Lá: o furo do terceiro dedo abre de lado, devagar.',
  s:[['xxxooo',160,'Sol'],['xxhooo',200,'meio furo'],['xxoooo',480,'Lá']]}
];
var ocur=null,otimers=[];
function holes(p,cls){var h='<span class="oh '+(cls||'')+'">';for(var i=0;i<6;i++){h+='<i class="'+(p[i]==='x'?'c':p[i]==='h'?'h':'o')+'"></i>'+(i===2?'<em></em>':'')}return h+'</span>'}
function renderOrn(){
  var el=$('pOrn');
  el.innerHTML='<section class="card-s"><h2>Treinador de ornamentos</h2><p class="mut">Os enfeites são o que faz uma melodia soar irlandesa. Escolha um, veja os furos mudarem e ouça. Comece no modo lento.</p>'+
   '<div class="mrow"><label class="chk"><input type="checkbox" id="oLow"> <span>Soar como low whistle (uma oitava abaixo)</span></label></div></section>'+
   '<div class="ogrid">'+ORN.map(function(o,i){return'<article class="card-s orn" data-i="'+i+'"><h3>'+esc(o.t)+'</h3><p>'+esc(o.d)+'</p><p class="mut"><b>Como:</b> '+esc(o.how)+'</p>'+
     '<div class="ostage" aria-live="polite">'+holes('xxxxxx')+'<span class="olab">—</span></div>'+
     '<div class="oseq">'+o.s.map(function(s,k){return'<span class="oc" data-k="'+k+'"><b>'+esc(s[2]||'·')+'</b>'+holes(s[0],'mini')+'</span>'}).join('')+'</div>'+
     '<div class="obt"><button type="button" class="mplay" data-sp="3">▶ Devagar</button><button type="button" class="mlink" data-sp="1">Tocar no andamento</button></div></article>'}).join('')+'</div>';
  var lw=$('oLow');lw.checked=low();lw.onchange=function(){try{localStorage.setItem('tw-low',lw.checked?'1':'0')}catch(e){}};
  el.querySelectorAll('.orn').forEach(function(card){var o=ORN[+card.dataset.i];
    card.querySelectorAll('button').forEach(function(b){b.onclick=function(){playOrn(card,o,+b.dataset.sp)}})})}
function stopOrn(){otimers.forEach(clearTimeout);otimers=[];document.querySelectorAll('.oc.on').forEach(function(c){c.classList.remove('on')})}
function playOrn(card,o,sp){stopOrn();var a=ctx();if(!a)return;markToday();
  var t=a.currentTime+.05,stage=card.querySelector('.ostage'),acc=0,prev=null;
  o.s.forEach(function(s,k){var d=s[1]*sp/1000,m=midiOf(s[0]);
    if(m===null){var nx=o.s[k+1]?midiOf(o.s[k+1][0]):prev;voice(prev,t,d,nx)}else voice(m,t,d);
    if(m!==null)prev=m;
    (function(k,s,at){otimers.push(setTimeout(function(){card.querySelectorAll('.oc').forEach(function(c){c.classList.toggle('on',+c.dataset.k===k)});
      stage.querySelector('.oh').outerHTML=holes(s[0]);stage.querySelector('.olab').textContent=s[2]||''},at))})(k,s,acc*1000);
    t+=d;acc+=d});
  otimers.push(setTimeout(function(){stopOrn()},acc*1000+200))}

/* ===== Jogos ===== */
var QN=[['xxxxxx','Ré'],['xxxxxo','Mi'],['xxxxoo','Fá♯'],['xxxooo','Sol'],['xxoooo','Lá'],['xooooo','Si'],['oooooo','Dó♯'],['oxxooo','Dó'],['xxxoxx','Fá']];
var CH=[
 'Toque a escala de Ré subindo e descendo 5 vezes, devagar e com som limpo.',
 'Escolha uma melodia em Melodias e use o treino por trecho: toque o primeiro trecho a 75%, cinco vezes sem errar.',
 'Faça cada nota da escala de Ré durar 8 segundos, com sopro estável e sem tremer.',
 'Treine o corte em Sol e o toque em Lá, 20 vezes cada, no modo lento do treinador.',
 'Aprenda a primeira melodia de um set da aba Sets de Melodias.',
 'Toque a melodia da semana a 50% e depois a 75%.',
 'Grave você mesmo tocando uma melodia e ouça com atenção ao ritmo, sem pensar nas notas.',
 'Pratique 10 minutos com o metrônomo a 60 bpm, tocando notas repetidas.',
 'Treine o roll em Lá: devagar, três notas iguais; depois no andamento.',
 'Toque de memória uma melodia que você já sabe, sem olhar a partitura.'
];
var G={mode:null,n:0,ok:0,q:null,hard:false};
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function pool(){return G.hard?QN:QN.slice(0,7)}
function renderJogos(){
  var el=$('pJogos'),wk=weekKey(),ch=CH[(wk.y*53+wk.w)%CH.length],ck='tw-ch-'+wk.y+'-'+wk.w,done=false;
  try{done=localStorage.getItem(ck)==='1'}catch(e){}
  var d=days(),st=streak(),last=[];for(var i=13;i>=0;i--){var x=new Date();x.setDate(x.getDate()-i);last.push(d.indexOf(dkey(x))>=0)}
  el.innerHTML='<section class="card-s"><h2>Sua sequência</h2><div class="strk"><b>'+st+'</b><span>'+(st===1?'dia seguido':'dias seguidos')+' praticando</span></div>'+
   '<div class="sdots" role="img" aria-label="Últimos 14 dias de prática">'+last.map(function(v){return'<i class="'+(v?'on':'')+'"></i>'}).join('')+'</div>'+
   '<button type="button" class="mlink" id="jMark">Marcar a prática de hoje</button><p class="mut">Os jogos e o treinador de ornamentos marcam o dia automaticamente. Tudo fica salvo só neste navegador.</p></section>'+
   '<section class="card-s"><h2>Desafio da semana</h2><p class="chall">'+esc(ch)+'</p><label class="chk"><input type="checkbox" id="jCh"'+(done?' checked':'')+'> <span>Cumpri o desafio</span></label></section>'+
   '<section class="card-s"><h2>Jogos de dedilhado</h2><div class="mrow"><label class="chk"><input type="checkbox" id="jHard"> <span>Incluir Dó e Fá (dedilhado cruzado)</span></label></div>'+
   '<div class="obt"><button type="button" class="mplay" id="jQ">Qual nota é esta?</button><button type="button" class="mlink" id="jT">Toque a nota</button></div><div id="jArea"></div></section>';
  $('jMark').onclick=function(){markToday();renderJogos()};
  $('jCh').onchange=function(){try{localStorage.setItem(ck,this.checked?'1':'0')}catch(e){}if(this.checked)markToday()};
  $('jHard').checked=G.hard;$('jHard').onchange=function(){G.hard=this.checked};
  $('jQ').onclick=function(){start('q')};$('jT').onclick=function(){start('t')}}
function start(m){G.mode=m;G.n=0;G.ok=0;next()}
function next(){var area=$('jArea');
  if(G.n>=10){markToday();area.innerHTML='<div class="jend"><b>'+G.ok+' de 10</b><span>'+(G.ok>=9?'Excelente! Você já domina essas notas.':G.ok>=6?'Bom trabalho. Mais uma rodada e fica firme.':'Continue treinando: tente a rodada de novo.')+'</span><button type="button" class="mplay" id="jAgain">Jogar de novo</button></div>';$('jAgain').onclick=function(){start(G.mode)};renderStreakOnly();return}
  G.q=pick(pool());G.n++;
  if(G.mode==='q'){
    var opts=[G.q[1]],P=pool();while(opts.length<4){var c=pick(P)[1];if(opts.indexOf(c)<0)opts.push(c)}opts.sort(function(){return Math.random()-.5});
    area.innerHTML='<p class="jh">Pergunta '+G.n+' de 10 · acertos: '+G.ok+'</p><div class="jq">'+holes(G.q[0],'big')+'</div><div class="jopts">'+opts.map(function(o){return'<button type="button" class="mlink" data-o="'+esc(o)+'">'+esc(o)+'</button>'}).join('')+'</div><p class="jmsg" id="jMsg"></p>';
    area.querySelectorAll('.jopts button').forEach(function(b){b.onclick=function(){answer(b.dataset.o===G.q[1],b)}})
  }else{
    G.cur='oooooo'.split('');
    area.innerHTML='<p class="jh">Nota '+G.n+' de 10 · acertos: '+G.ok+'</p><p class="jnote">Faça a nota <b>'+esc(G.q[1])+'</b></p><div class="jq tap" id="jPad"></div><div class="obt"><button type="button" class="mlink" id="jChk">Conferir</button><button type="button" class="mlink" id="jHint">Dica</button><button type="button" class="mlink" id="jSkip">Pular</button></div><p class="jmsg" id="jMsg"></p>';
    drawPad();$('jChk').onclick=function(){var ok=G.cur.join('')===G.q[0];answer(ok)};
    $('jHint').onclick=function(){$('jMsg').innerHTML='Dica: '+holes(G.q[0],'mini');G.hinted=true};
    $('jSkip').onclick=function(){G.n===10?G.n++:0;next()}}}
function renderStreakOnly(){}
function drawPad(){var p=$('jPad');p.innerHTML='';for(var i=0;i<6;i++){(function(i){var b=document.createElement('button');b.type='button';b.className='hb '+(G.cur[i]==='x'?'c':'o');b.setAttribute('aria-label','Furo '+(i+1));
  b.onclick=function(){G.cur[i]=G.cur[i]==='x'?'o':'x';drawPad()};p.append(b);if(i===2){var e=document.createElement('em');p.append(e)}})(i)}}
function answer(ok,btn){
  var m=TAB[G.q[0]][0];playNote(m);
  if(ok){G.ok++}
  if(window.SRS&&G.q)SRS.rec('n:'+G.q[0],'Nota '+G.q[1],'ferramentas.html#jogos',ok);var msg=$('jMsg');msg.className='jmsg '+(ok?'ok':'bad');msg.textContent=ok?'Certo!':'Era '+G.q[1]+'.';
  if(G.mode==='q'){document.querySelectorAll('.jopts button').forEach(function(b){b.disabled=true;if(b.dataset.o===G.q[1])b.classList.add('right');else if(b===btn)b.classList.add('wrong')})}
  setTimeout(next,ok?900:1600)}


/* ===== Afinador e escute-e-avalie (microfone) ===== */
var PTN=['Dó','Dó♯','Ré','Ré♯','Mi','Fá','Fá♯','Sol','Sol♯','Lá','Lá♯','Si'];
var mic={on:false,stream:null,an:null,raf:0,hist:[],ac:null,buf:null};
function yin(buf,sr){var n=buf.length,rms=0,i;for(i=0;i<n;i++)rms+=buf[i]*buf[i];rms=Math.sqrt(rms/n);if(rms<0.012)return 0;
  var tmin=Math.max(2,Math.floor(sr/2400)),tmax=Math.min(Math.floor(sr/150),(n>>1)-1),half=n>>1,d=new Float32Array(tmax+1),run=0,tau,j;d[0]=1;
  for(tau=1;tau<=tmax;tau++){var s=0;for(j=0;j<half;j++){var x=buf[j]-buf[j+tau];s+=x*x}run+=s;d[tau]=run?s*tau/run:1}
  for(tau=tmin;tau<=tmax;tau++){if(d[tau]<0.15){while(tau+1<=tmax&&d[tau+1]<d[tau])tau++;
    var a=d[tau-1],b=d[tau],c=d[tau+1]!==undefined?d[tau+1]:b,den=a-2*b+c,sh=den?(a-c)/(2*den):0;return sr/(tau+sh)}}
  return 0}
function ref(){var r=$('aRef');return r&&+r.value>=400&&+r.value<=480?+r.value:440}
function freqInfo(f){var m=69+12*Math.log2(f/ref()),r=Math.round(m),c=Math.round((m-r)*100);return{midi:r,cents:c,name:PTN[((r%12)+12)%12],oct:Math.floor(r/12)-1}}
function micStop(){mic.on=false;cancelAnimationFrame(mic.raf);if(mic.stream)mic.stream.getTracks().forEach(function(t){t.stop()});mic.stream=null;try{mic.src&&mic.src.disconnect()}catch(e){}}
async function micStart(msgEl){
  try{var a=ctx();if(!a)throw new Error('audio');
    mic.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    mic.src=a.createMediaStreamSource(mic.stream);mic.an=a.createAnalyser();mic.an.fftSize=4096;mic.src.connect(mic.an);mic.buf=new Float32Array(mic.an.fftSize);mic.on=true;mic.hist=[];return true}
  catch(e){msgEl.textContent='Não consegui acessar o microfone neste modo de exibição. Abra o app numa aba do navegador, permita o acesso ao microfone e tente de novo. O resto da plataforma funciona normalmente.';msgEl.className='jmsg bad';return false}}
function micLoop(cb){var sr=ctx().sampleRate;(function tick(){if(!mic.on)return;mic.an.getFloatTimeDomainData(mic.buf);var f=yin(mic.buf,sr);
  if(f){mic.hist.push(f);if(mic.hist.length>6)mic.hist.shift()}else mic.hist.length=0;
  var med=0;if(mic.hist.length>=3){var s=mic.hist.slice().sort(function(a,b){return a-b});med=s[s.length>>1]}
  cb(med);mic.raf=requestAnimationFrame(tick)})()}
function renderAfin(){
  var el=$('pAfin');
  el.innerHTML='<section class="card-s"><h2>Afinador</h2><p class="mut">Sopre uma nota no whistle e veja qual é e se está afinada. O áudio é analisado só no seu aparelho e não é gravado nem enviado.</p>'+
   '<div class="mrow"><label>Lá de referência (Hz) <input id="aRef" type="number" min="400" max="480" value="440" style="width:84px"></label><button type="button" class="mplay" id="aGo">Ativar o microfone</button></div>'+
   '<p class="jmsg" id="aMsg"></p>'+
   '<div class="tuner"><div class="tn" id="aNote">—</div><div class="tf" id="aFreq">Toque uma nota</div>'+
   '<div class="tbar" aria-hidden="true"><i class="mid"></i><b id="aNeedle"></b></div><div class="tc" id="aCents"></div></div></section>'+
   '<section class="card-s"><h2>Escute e avalie</h2><p class="mut">O app pede uma nota e escuta se você a toca certa, na oitava certa. Use o mesmo microfone do afinador.</p>'+
   '<div class="mrow"><label class="chk"><input type="checkbox" id="aLow"> <span>Estou tocando um low whistle</span></label></div>'+
   '<div class="obt"><button type="button" class="mplay" id="aPlay">Começar</button><button type="button" class="mlink" id="aSkip" hidden>Pular</button></div><div id="aGame"></div></section>';
  $('aLow').checked=low();$('aLow').onchange=function(){try{localStorage.setItem('tw-low',this.checked?'1':'0')}catch(e){}};
  var go=$('aGo');
  go.onclick=async function(){if(mic.on){micStop();go.textContent='Ativar o microfone';$('aNote').textContent='—';return}
    var m=$('aMsg');m.textContent='';var ok=await micStart(m);if(!ok)return;go.textContent='Parar o microfone';markToday();
    micLoop(function(f){gameTick(f);if(!f){$('aFreq').textContent='Toque uma nota';return}var i=freqInfo(f);$('aNote').textContent=i.name+(i.oct||'');$('aFreq').textContent=f.toFixed(1)+' Hz';
      var c=Math.max(-50,Math.min(50,i.cents));$('aNeedle').style.left=(50+c)+'%';$('aCents').textContent=Math.abs(i.cents)<=5?'Afinada':(i.cents>0?'+'+i.cents+' cents (alta)':i.cents+' cents (baixa)');$('aCents').className='tc '+(Math.abs(i.cents)<=5?'ok':'')})};
  /* jogo */
  var AG={on:false,n:0,ok:0,q:null,since:0};
  $('aPlay').onclick=async function(){if(AG.on){AG.on=false;$('aPlay').textContent='Começar';$('aSkip').hidden=true;$('aGame').innerHTML='';return}
    if(!mic.on){var m=$('aMsg');var ok=await micStart(m);if(!ok)return;$('aGo').textContent='Parar o microfone';micLoop(function(f){gameTick(f);if(!f){$('aFreq').textContent='Toque uma nota';return}var i=freqInfo(f);$('aNote').textContent=i.name+(i.oct||'');$('aFreq').textContent=f.toFixed(1)+' Hz';var c=Math.max(-50,Math.min(50,i.cents));$('aNeedle').style.left=(50+c)+'%';$('aCents').textContent=Math.abs(i.cents)<=5?'Afinada':(i.cents>0?'+'+i.cents+' cents (alta)':i.cents+' cents (baixa)')})}
    AG.on=true;AG.n=0;AG.ok=0;$('aPlay').textContent='Parar o jogo';$('aSkip').hidden=false;markToday();nextQ()};
  $('aSkip').onclick=function(){if(window.SRS&&AG.q)SRS.rec('n:'+AG.q[0],'Nota '+AG.q[1],'ferramentas.html#jogos',false);nextQ()};
  function target(){var q=AG.q,sh=low()?0:12;return TAB[q[0]][0]+sh}
  function nextQ(){if(AG.n>=10){AG.on=false;$('aPlay').textContent='Começar';$('aSkip').hidden=true;$('aGame').innerHTML='<div class="jend"><b>'+AG.ok+' de 10</b><span>Quer tentar de novo? Aperte Começar.</span></div>';return}
    AG.q=pick(QN.slice(0,7));AG.n++;AG.since=0;AG.hold=0;AG.lock=false;
    $('aGame').innerHTML='<p class="jh">Nota '+AG.n+' de 10 · acertos: '+AG.ok+'</p><p class="jnote">Toque <b>'+esc(AG.q[1])+'</b></p><div class="jq">'+holes(AG.q[0],'big')+'</div><p class="jmsg" id="aHint">Escutando…</p>'}
  window.gameTick=function(f){if(!AG.on||AG.lock)return;var h=$('aHint');if(!h)return;
    if(!f){AG.hold=0;h.textContent='Escutando…';h.className='jmsg';return}
    var i=freqInfo(f),t=target(),d=(i.midi-t)*100+i.cents;
    if(Math.abs(d)<=35){AG.hold=(AG.hold||0)+1;h.textContent='Isso! Segure…';h.className='jmsg ok';
      if(AG.hold>=14){AG.lock=true;AG.ok++;if(window.SRS)SRS.rec('n:'+AG.q[0],'Nota '+AG.q[1],'ferramentas.html#jogos',true);h.textContent='Certo!';setTimeout(nextQ,900)}}
    else{AG.hold=0;var pc=((i.midi-t)%12+12)%12;
      if(pc===0){h.textContent=i.midi>t?'Nota certa, mas uma oitava acima: sopre mais suave.':'Nota certa, mas uma oitava abaixo: sopre mais forte.';}
      else h.textContent='Você tocou '+i.name+'. Procure '+PTN[((t%12)+12)%12]+'.';
      h.className='jmsg bad'}}
}


/* ===== Treino de ouvido ===== */
var OV={mode:'int',n:0,ok:0,q:null,tm:[]};
var INTS=[['2ª menor',1],['2ª maior',2],['3ª menor',3],['3ª maior',4],['4ª justa',5],['5ª justa',7],['6ª maior',9],['Oitava',12]];
var RHY=[
 ['Reel','Quatro tempos, em colcheias corridas, com acento no 1 e no 3.',[[1,2],[1,0],[1,1],[1,0],[1,2],[1,0],[1,1],[1,0]],.16],
 ['Jig','Seis colcheias por compasso, em dois grupos de três: ta-ra-ra ta-ra-ra.',[[1,2],[1,0],[1,0],[1,2],[1,0],[1,0]],.17],
 ['Slip jig','Nove colcheias, em três grupos de três.',[[1,2],[1,0],[1,0],[1,2],[1,0],[1,0],[1,2],[1,0],[1,0]],.17],
 ['Hornpipe','Quatro tempos, mais lento, com a colcheia longa e a curta alternadas.',[[1.5,2],[.5,0],[1.5,1],[.5,0],[1.5,2],[.5,0],[1.5,1],[.5,0]],.24],
 ['Polka','Dois tempos: duas colcheias e uma semínima, pum-pum-PÁ.',[[1,2],[1,0],[2,1]],.2],
 ['Valsa','Três tempos, um forte e dois fracos: UM-dois-três.',[[2,2],[2,0],[2,0]],.2]
];
function renderOuv(){
  var el=$('pOuv');el.innerHTML='<section class="card-s"><h2>Treino de ouvido</h2><p class="mut">Ouça e responda. Dez perguntas por rodada. Use fones se puder.</p>'+
   '<div class="seg" id="oSeg"><button type="button" data-m="int" class="'+(OV.mode==='int'?'on':'')+'">Intervalos</button><button type="button" data-m="rit" class="'+(OV.mode==='rit'?'on':'')+'">Ritmos</button></div>'+
   '<div class="obt"><button type="button" class="mplay" id="oStart">Começar</button><label class="chk" id="oHardL"><input type="checkbox" id="oHard"> <span>Mais difícil</span></label></div><div id="oArea"></div></section>';
  $('oSeg').onclick=function(e){var b=e.target.closest('button');if(!b)return;OV.mode=b.dataset.m;stopOv();renderOuv()};
  $('oStart').onclick=function(){OV.n=0;OV.ok=0;markToday();ovNext()}}
function stopOv(){OV.tm.forEach(clearTimeout);OV.tm=[]}
function ovPlayInt(q){var a=ctx();if(!a)return;var t=a.currentTime+.05;voice(q.root,t,.55);voice(q.root+q.dir*q.s,t+.7,.7)}
function ovPlayRit(q){var a=ctx();if(!a)return;var t=a.currentTime+.05,R=q.r,un=R[3],bars=4;
  for(var b=0;b<bars;b++)R[2].forEach(function(n){var hi=n[1]===2,d=n[0]*un;voice(hi?69:n[1]===1?66:62,t,Math.max(.05,d*.9));t+=d})}
function ovNext(){var area=$('oArea');if(!area)return;
  if(OV.n>=10){area.innerHTML='<div class="jend"><b>'+OV.ok+' de 10</b><span>'+(OV.ok>=9?'Excelente! Seu ouvido está afiado.':OV.ok>=6?'Bom trabalho. Mais uma rodada fixa o que ficou faltando.':'Ouça os exemplos de novo e tente outra rodada.')+'</span></div>';return}
  OV.n++;var hard=$('oHard')&&$('oHard').checked,opts,q;
  if(OV.mode==='int'){var pool=hard?INTS:[INTS[2],INTS[3],INTS[4],INTS[5],INTS[7]];var it=pick(pool),roots=[62,64,66,67,69];q={s:it[1],name:it[0],root:pick(roots),dir:hard&&Math.random()<.5?-1:1};opts=pool.map(function(x){return x[0]});
    if(q.dir<0)q.root+=12;q.ans=it[0]}
  else{var pl=hard?RHY:[RHY[0],RHY[1],RHY[5],RHY[4]];var r=pick(pl);q={r:r,ans:r[0]};opts=pl.map(function(x){return x[0]})}
  OV.q=q;
  area.innerHTML='<p class="jh">Pergunta '+OV.n+' de 10 · acertos: '+OV.ok+'</p><p class="jnote">'+(OV.mode==='int'?'Qual é o intervalo'+(q.dir<0?' (descendo)':' (subindo)')+'?':'Que ritmo é este?')+'</p><div class="obt"><button type="button" class="mplay" id="oHear">▶ Ouvir</button></div><div class="jopts">'+opts.map(function(o){return'<button type="button" class="mlink" data-o="'+esc(o)+'">'+esc(o)+'</button>'}).join('')+'</div><p class="jmsg" id="oMsg" aria-live="polite"></p>';
  var hear=function(){OV.mode==='int'?ovPlayInt(q):ovPlayRit(q)};$('oHear').onclick=hear;hear();
  area.querySelectorAll('.jopts button').forEach(function(b){b.onclick=function(){var ok=b.dataset.o===q.ans,m=$('oMsg');area.querySelectorAll('.jopts button').forEach(function(x){x.disabled=true;if(x.dataset.o===q.ans)x.classList.add('right')});
    if(ok)OV.ok++;else b.classList.add('wrong');if(window.SRS)SRS.rec((OV.mode==='int'?'i:':'r:')+q.ans,(OV.mode==='int'?'Intervalo: ':'Ritmo: ')+q.ans,'ferramentas.html#ouv',ok);
    m.className='jmsg '+(ok?'ok':'bad');m.textContent=ok?'Certo!':'Era '+q.ans+'.'+(OV.mode==='rit'?' '+q.r[1]:'');
    OV.tm.push(setTimeout(ovNext,ok?900:2600))}})}


/* ===== Revisão espaçada ===== */
function renderRev(){var el=$('pRev');if(!window.SRS){el.innerHTML='';return}
  var due=SRS.due(),all=SRS.all();
  el.innerHTML='<section class="card-s"><h2>Revisão de hoje</h2><p class="mut">O app guarda o que você erra nos jogos, nas lições e nas gravações, e traz de volta no dia certo: logo depois do erro, depois de 1, 3, 7 dias e assim por diante. Acertar afasta a próxima revisão. Errar traz de volta.</p>'+
   (due.length?'<ul class="revl">'+due.map(function(x){return'<li><span class="rk">'+esc(SRS.kind(x.k))+'</span><b>'+esc(x.n)+'</b><a class="mlink" href="'+esc(x.l)+'">Revisar</a><button type="button" class="mlink" data-k="'+esc(x.k)+'" data-g="1">Já sei</button><button type="button" class="mlink" data-k="'+esc(x.k)+'" data-g="0">Ainda erro</button></li>'}).join('')+'</ul>':'<p class="revok">Nada para revisar agora. Jogue, estude ou grave uma melodia e os erros entram aqui.</p>')+
   '<p class="mut">'+all.length+' item(ns) no total · '+(all.length-due.length)+' em dia.</p></section>';
  el.querySelectorAll('button[data-g]').forEach(function(b){b.onclick=function(){SRS.grade(b.dataset.k,b.dataset.g==='1');renderRev()}})}

/* ===== abas ===== */
var cur='base';window.gameTick=function(){};
function show(t){if(['base','orn','jogos','afin','ouv','rev'].indexOf(t)<0)t='base';cur=t;stopOrn();if(t!=='afin')micStop();
  $('pBase').hidden=t!=='base';$('pOrn').hidden=t!=='orn';$('pJogos').hidden=t!=='jogos';$('pAfin').hidden=t!=='afin';$('pOuv').hidden=t!=='ouv';$('pRev').hidden=t!=='rev';if(t!=='ouv')stopOv();
  document.querySelectorAll('#fTabs button').forEach(function(b){b.classList.toggle('on',b.dataset.t===t)});
  if(t==='orn')renderOrn();if(t==='jogos')renderJogos();if(t==='afin')renderAfin();if(t==='ouv')renderOuv();if(t==='rev')renderRev()}
$('fTabs').onclick=function(e){var b=e.target.closest('button');if(!b)return;location.hash=b.dataset.t==='base'?'':b.dataset.t;show(b.dataset.t)};
window.addEventListener('hashchange',function(){show(location.hash.slice(1))});
window.addEventListener('pagehide',function(){stopOrn();micStop()});
show(location.hash.slice(1));
})();
