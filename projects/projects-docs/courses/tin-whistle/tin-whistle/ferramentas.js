(function(){
var $=function(i){return document.getElementById(i)};
var NAMES=['Dó','Dó♯/Ré♭','Ré','Ré♯/Mi♭','Mi','Fá','Fá♯/Sol♭','Sol','Sol♯/Lá♭','Lá','Lá♯/Si♭','Si'];
var KEYS=[['D','Ré (o mais comum)',2],['C','Dó',0],['B♭','Si♭',10],['E♭','Mi♭',3],['E','Mi',4],['F','Fá',5],['G','Sol',7],['A','Lá',9],['A♭','Lá♭',8],['F♯','Fá♯',6],['B','Si',11],['C♯','Dó♯',1]];
var tonic=2;
// notas: [deslocamento em semitons a partir da tônica, furos, cruzado?]
var LO=[[0,'xxxxxx'],[2,'xxxxxo'],[3,'xxxoxx',1],[4,'xxxxoo'],[5,'xxxooo'],[7,'xxoooo'],[9,'xooooo'],[10,'oxxooo',1],[11,'oooooo']];
var HI=[[12,'oxxxxx'],[14,'xxxxxo'],[15,'xxxoxx',1],[16,'xxxxoo'],[17,'xxxooo'],[19,'xxoooo'],[21,'xooooo']];
function nm(o){return NAMES[(tonic+o)%12]}
function note(r){
  var h='<div class="fn"><b>'+nm(r[0])+(r[2]?'*':'')+'</b><span class="holes">';
  for(var i=0;i<6;i++)h+='<i class="'+(r[1][i]==='x'?'c':'o')+'"></i>'+(i===2?'<em></em>':'');
  return h+'</span></div>'}
function rows(){
  $('fLo').innerHTML=LO.map(note).join('');$('fHi').innerHTML=HI.map(note).join('');
  var T=[['Maior','0','fácil'],['Dórico','2','fácil'],['Mixolídio','7','fácil'],['Menor natural','9','fácil'],['Maior','5','cruzado'],['Menor natural','2','cruzado']];
  $('fT').innerHTML=T.map(function(t){var o=+t[1];return'<div class="ft '+(t[2]==='fácil'?'ez':'hd')+'"><b>'+nm(o)+' '+t[0].toLowerCase()+'</b><span>'+(t[2]==='fácil'?'fácil':'dedilhado cruzado')+'</span></div>'}).join('');
  var k=KEYS.filter(function(x){return x[2]===tonic})[0];
  $('fKn').textContent=tonic===2?'O whistle em Ré é o padrão da música irlandesa e o usado nas melodias e no curso.':'Os dedilhados são os mesmos de qualquer whistle: só os nomes das notas mudam. As melodias da plataforma mostram o dedilhado para Ré.'}
$('fK').innerHTML=KEYS.map(function(k){return'<option value="'+k[2]+'">'+k[1]+'</option>'}).join('');
$('fK').onchange=function(){tonic=+this.value;rows()};rows();
/* metrônomo */
var ac=null,run=false,bpm=80,beat=0,nextT=0,tm=null,per=4,flash=null;
function dots(){$('bD').innerHTML='';for(var i=0;i<per;i++){var s=document.createElement('i');$('bD').append(s)}}
function setBpm(v){bpm=Math.max(40,Math.min(220,Math.round(v)));$('bV').textContent=bpm;$('bR').value=bpm}
function tick(t,acc){var o=ac.createOscillator(),g=ac.createGain();o.frequency.value=acc?1200:800;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.6,t+0.002);g.gain.exponentialRampToValueAtTime(0.0001,t+0.06);o.start(t);o.stop(t+0.08)}
function sched(){while(nextT<ac.currentTime+0.15){var b=beat%per;tick(nextT,b===0);(function(b,t){setTimeout(function(){var d=$('bD').children;for(var i=0;i<d.length;i++)d[i].classList.toggle('on',i===b)},Math.max(0,(t-ac.currentTime)*1000))})(b,nextT);nextT+=60/bpm;beat++}}
function start(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  if(ac.resume)ac.resume();run=true;beat=0;nextT=ac.currentTime+0.05;$('bG').textContent='■ Parar';tm=setInterval(sched,25);sched()}
function stop(){run=false;clearInterval(tm);$('bG').textContent='▶ Iniciar';[].forEach.call($('bD').children,function(d){d.classList.remove('on')})}
$('bG').onclick=function(){run?stop():start()};
$('bM').onclick=function(){setBpm(bpm-1)};$('bP').onclick=function(){setBpm(bpm+1)};
$('bR').oninput=function(){setBpm(+this.value)};
$('bN').onchange=function(){per=+this.value;dots();beat=0};
var taps=[];$('bT').onclick=function(){var n=Date.now();if(taps.length&&n-taps[taps.length-1]>2000)taps=[];taps.push(n);if(taps.length>1){var d=[];for(var i=1;i<taps.length;i++)d.push(taps[i]-taps[i-1]);setBpm(60000/(d.reduce(function(a,b){return a+b})/d.length))}};
dots();window.addEventListener('pagehide',stop);
})();
