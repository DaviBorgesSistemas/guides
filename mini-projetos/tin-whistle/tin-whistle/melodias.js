(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var D=window.MELODIAS||[],BYID={};D.forEach(function(t){BYID[t.id]=t});
var TYPE_PT={reel:'Reel',jig:'Jig','slip jig':'Slip jig',hornpipe:'Hornpipe',waltz:'Valsa',polka:'Polca',march:'Marcha',barndance:'Barndance',strathspey:'Strathspey',slide:'Slide',mazurka:'Mazurca','three-two':'Three-two'};
var TONIC_PT={C:'Dó',D:'Ré',E:'Mi',F:'Fá',G:'Sol',A:'Lá',B:'Si'};
var MODE_PT={major:'maior',minor:'menor',dorian:'dórico',mixolydian:'mixolídio',lydian:'lídio',phrygian:'frígio',locrian:'lócrio',ionian:'jônio',aeolian:'eólio'};
function keyLabel(m){var r=/^([A-G])([b#]?)(\w+)/.exec(m||'');if(!r)return m||'';return TONIC_PT[r[1]]+(r[2]==='#'?'♯':r[2]==='b'?'♭':'')+' '+(MODE_PT[r[3]]||r[3])}
function keyShort(m){var r=/^([A-G])([b#]?)(\w+)/.exec(m||'');return r?r[1]+(r[2]==='#'?'♯':r[2]==='b'?'♭':''):''}
function plain(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
/* favoritas */
var FAV=[];try{FAV=JSON.parse(localStorage.getItem('tw-fav')||'[]')}catch(e){}
function saveFav(){try{localStorage.setItem('tw-fav',JSON.stringify(FAV))}catch(e){}$('mFavN').textContent=FAV.length?'('+FAV.length+')':''}
function toggleFav(id){var i=FAV.indexOf(id);if(i<0)FAV.push(id);else FAV.splice(i,1);saveFav();return i<0}
/* lista */
var LOWIDS=[7264,957,2575,790,10039,1055,1314,1815,6275,1612,2749];
var st={tab:'pop',type:'',key:'',ok:true,q:'',shown:60};
function tuneKey(t){return t.s[0].m}
function buildFilters(){
  var types={},keys={};
  D.forEach(function(t){types[t.t]=(types[t.t]||0)+1;var k=tuneKey(t);keys[k]=(keys[k]||0)+1});
  var tw=$('mTypes');tw.innerHTML='';
  [['','Todos']].concat(Object.keys(types).sort(function(a,b){return types[b]-types[a]}).map(function(k){return[k,TYPE_PT[k]||k]})).forEach(function(x){
    var b=el('button',x[0]===st.type?'on':'',esc(x[1]));b.type='button';b.onclick=function(){st.type=x[0];st.shown=60;buildFilters();render()};tw.append(b)});
  var ks=$('mKey');ks.innerHTML='<option value="">Todas</option>'+Object.keys(keys).sort(function(a,b){return keys[b]-keys[a]}).map(function(k){return'<option value="'+k+'">'+esc(keyLabel(k))+' ('+keys[k]+')</option>'}).join('');ks.value=st.key;
}
function filtered(){
  var q=plain(st.q.trim()),r=D.filter(function(t){
    if(st.tab==='fav'&&FAV.indexOf(t.id)<0)return false;
    if(st.tab==='low'&&LOWIDS.indexOf(t.id)<0)return false;
    if(st.type&&t.t!==st.type)return false;
    if(st.key&&tuneKey(t)!==st.key)return false;
    if(st.ok&&!t.ok)return false;
    if(q&&plain(t.n).indexOf(q)<0)return false;return true});
  if(st.tab==='az')r.sort(function(a,b){return plain(a.n.replace(/^(The|A) /,'')).localeCompare(plain(b.n.replace(/^(The|A) /,'')))});
  else if(st.tab==='low')r.sort(function(a,b){return LOWIDS.indexOf(a.id)-LOWIDS.indexOf(b.id)});
  else if(st.tab==='pop')r.sort(function(a,b){return b.p-a.p});
  return r}
var SETS=window.MSETS||[];
function setName(ids){return ids.map(function(i){return BYID[i]?BYID[i].n:''}).join(' · ')}
function renderSets(){
  var g=$('mGrid');g.innerHTML='';var q=plain(st.q.trim());
  var r=SETS.filter(function(S){if(st.type&&BYID[S.t[0]].t!==st.type)return false;if(q&&plain(setName(S.t)).indexOf(q)<0)return false;return true});
  r.slice(0,st.shown).forEach(function(S){
    var c=el('div','mcard mset');
    c.innerHTML='<b>'+S.t.map(function(i){return'<a href="#t/'+i+'">'+esc(BYID[i].n)+'</a>'}).join('<span class="sep"> → </span>')+'</b><span class="mmeta">'+S.t.map(function(i){return'<i>'+esc(TYPE_PT[BYID[i].t]||BYID[i].t)+'</i>'}).join('')+'</span><small>tocado '+S.c.toLocaleString('pt-BR')+' vezes em sets da The Session</small>';
    g.append(c)});
  $('mCount').textContent=r.length+' sets (melodias que costumam ser tocadas em sequência numa sessão)';
  $('mMore').hidden=r.length<=st.shown;
  [].forEach.call($('mTabs').children,function(b){b.classList.toggle('on',b.dataset.t===st.tab)})}
function listUI(){var L=st.tab==='meus'||st.tab==='nb';var f=document.querySelector('.mfilters');if(f)f.hidden=L;$('mCount').hidden=L;$('mGrid').hidden=L;$('mMy').hidden=st.tab!=='meus';$('mNb').hidden=st.tab!=='nb';if(L)$('mMore').hidden=true;
  [].forEach.call($('mTabs').children,function(b){b.classList.toggle('on',b.dataset.t===st.tab)})}
function render(){
  listUI();
  if(st.tab==='meus'){renderMy();if(window.__pendName){$('msName').value=window.__pendName;window.__pendName=''}return}
  if(st.tab==='nb'){renderNb();return}
  if(st.tab==='sets'){renderSets();return}
  var r=filtered(),g=$('mGrid');g.innerHTML='';
  r.slice(0,st.shown).forEach(function(t){
    var s=t.s.filter(function(x){return x.ok})[0]||t.s[0];
    var a=el('a','mcard');a.href='#t/'+t.id;
    a.innerHTML='<b>'+esc(t.n)+'</b><span class="mmeta"><i>'+esc(TYPE_PT[t.t]||t.t)+'</i><i>'+esc(keyLabel(s.m))+'</i></span><small>'+t.p.toLocaleString('pt-BR')+' salvos'+(t.ok?'':' · passa do alcance')+'</small>';
    var f=el('button','mfav'+(FAV.indexOf(t.id)>=0?' on':''),'★');f.type='button';f.setAttribute('aria-label','Favoritar '+t.n);
    f.onclick=function(ev){ev.preventDefault();ev.stopPropagation();f.classList.toggle('on',toggleFav(t.id));if(st.tab==='fav')render()};
    a.append(f);g.append(a)});
  $('mCount').textContent=(r.length===1?'1 melodia':r.length+' melodias')+(st.tab==='low'?'. Lentas e de notas graves, que soam bem no low whistle (e também no whistle agudo).':'')+(st.tab==='fav'&&!r.length?'. Toque na estrela de uma melodia para guardá-la aqui.':'');
  $('mMore').hidden=r.length<=st.shown;
  [].forEach.call($('mTabs').children,function(b){b.classList.toggle('on',b.dataset.t===st.tab)});
}
/* dedilhado (nota escrita -> furos; x fechado, o aberto) */
var FING={62:'xxxxxx',64:'xxxxxo',65:'xxxoxx',66:'xxxxoo',67:'xxxooo',69:'xxoooo',71:'xooooo',72:'oxxooo',73:'oooooo',74:'oxxxxx',76:'xxxxxo',77:'xxxoxx',78:'xxxxoo',79:'xxxooo',81:'xxoooo',83:'xooooo'};
var NN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
function chip(m,d){d=d||0;
  var f=FING[m-d],hi=(m-d)>=74;
  var c=el('span','fc'+(f?'':' bad')+(hi?' hi':''));
  var h='<b>'+NN[m%12]+(hi?'<sup>↑</sup>':'')+'</b>';
  if(f){h+='<span class="holes">';for(var i=0;i<6;i++){h+='<i class="'+(f[i]==='x'?'c':'o')+'"></i>'+(i===2?'<em></em>':'')}h+='</span>'}else h+='<span class="holes q">?</span>';
  c.innerHTML=h;c.title=f?NN[m%12]+(hi?' (2ª oitava: sopre mais forte)':''):'nota fora do whistle em Ré';return c}
function fingering(tune,sh,d){sh=sh||0;d=d||0;
  var box=el('div','fing'),bar=el('div','fbar'),n=0;
  tune.lines.forEach(function(L){if(!L.staff)return;L.staff[0].voices[0].forEach(function(e){
    if(e.el_type==='note'&&e.midiPitches&&e.midiPitches.length&&!e.rest){bar.append(chip(e.midiPitches[0].pitch+sh,d));n++}
    else if(e.el_type==='bar'){if(bar.childNodes.length){box.append(bar);bar=el('div','fbar')}}})});
  if(bar.childNodes.length)box.append(bar);return box}
/* áudio: oscilador estilo flauta, sem depender de rede */
var AC=null,voices=[],playTimer=null,playing=false;
var OCT=12;try{OCT=localStorage.getItem('tw-low')==='1'?0:12}catch(e){}
function wireLow(){var c=$('mLow');if(!c)return;c.checked=OCT===0;c.onchange=function(){OCT=c.checked?0:12;try{localStorage.setItem('tw-low',c.checked?'1':'0')}catch(e){}stop()}}
var earOn=false,earTimer=null,earUI=null,ONEND=null;
function earOff(){earOn=false;clearTimeout(earTimer);if(earUI)earUI()}
var onCur=null;
function clearCur(){document.querySelectorAll('.mcur').forEach(function(e){e.classList.remove('mcur')})}
var setPlaying=false;
function stop(keep){playing=false;ONEND=keep?ONEND:null;if(!keep){earOff();setPlaying=false}clearCur();voices.forEach(function(v){try{v.stop()}catch(e){}});voices=[];clearInterval(playTimer);var b=$('mPlay');if(b){b.textContent='▶ Tocar';b.classList.remove('on')}var spb=$('stPlay');if(spb)spb.textContent='▶ Tocar';var p=$('mProg');if(p)p.style.width='0'}
function beatLen(meter){var r=/^(\d+)\/(\d+)/.exec(meter||'4/4');if(!r)return .25;var n=+r[1],d=+r[2];return(d===8&&n%3===0&&n>=6)?3/8:1/d}
var DRONE={'':0,D:146.83,A:110,G:98,E:164.81};
var curTune=null,LASTARGS=null;window.__ct=function(){return curTune};
function play(seq,meter,bpm,loop,sh,range,count){sh=sh||0;LASTARGS=[seq,meter,loop,sh,range,count];
  stop(true);AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
  var bl=beatLen(meter),spw=60/bpm/bl,m=/^(\d+)\/(\d+)/.exec(meter||'4/4')||[0,4,4],barLen=(+m[1])/(+m[2]),nbar=Math.max(2,Math.round(barLen/bl)),nb=count?nbar:0,lead=nb*bl*spw;
  var t0=AC.currentTime+.15,tn=t0+lead,tot=0;playing=true;
  seq.tracks.forEach(function(tr){tr.forEach(function(e){if(e.cmd==='note')tot=Math.max(tot,e.start+e.duration)})});
  var A=range&&range.a!=null?range.a:0,B=range&&range.b!=null?range.b:tot,end=tn+(B-A)*spw;
  var master=AC.createGain();master.gain.value=.22;master.connect(AC.destination);voices.push({stop:function(){master.disconnect()}});
  for(var k=0;k<nb;k++){var o=AC.createOscillator(),g=AC.createGain(),s0=t0+k*bl*spw;o.type='square';o.frequency.value=k===0?1568:1175;g.gain.setValueAtTime(0,s0);g.gain.linearRampToValueAtTime(.35,s0+.005);g.gain.exponentialRampToValueAtTime(.001,s0+.07);o.connect(g);g.connect(master);o.start(s0);o.stop(s0+.09);voices.push(o)}
  var drs=$('mDr'),df=drs?DRONE[drs.value]||0:0;
  if(df){[1,1.5].forEach(function(r,ri){var o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=df*r;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(ri?.22:.4,t0+.2);g.gain.setValueAtTime(ri?.22:.4,end);g.gain.linearRampToValueAtTime(0,end+.15);o.connect(g);g.connect(master);o.start(t0);o.stop(end+.2);voices.push(o)})}
  var pl=$('mPulse');
  if(pl&&pl.checked){var bs=bl*spw,nbeats=Math.floor((end-t0)/bs);for(var q=0;q<nbeats;q++){var ts=t0+q*bs,acc=q%nbar===0,o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(acc?120:90,ts);o.frequency.exponentialRampToValueAtTime(48,ts+.1);g.gain.setValueAtTime(acc?.9:.55,ts);g.gain.exponentialRampToValueAtTime(.001,ts+.14);o.connect(g);g.connect(master);o.start(ts);o.stop(ts+.16);voices.push(o)}}
  seq.tracks.forEach(function(tr){tr.forEach(function(e){if(e.cmd!=='note')return;
    if(e.start<A-1e-6||e.start>=B-1e-6)return;
    var f=440*Math.pow(2,(e.pitch+sh+OCT-69)/12),s=tn+(e.start-A)*spw,d=Math.max(.06,Math.min(e.duration,B-e.start)*spw*.96);
    var o=AC.createOscillator(),o2=AC.createOscillator(),g=AC.createGain();
    o.type='sine';o.frequency.value=f;o2.type='triangle';o2.frequency.value=f*2;
    var g2=AC.createGain();g2.gain.value=.12;o2.connect(g2);g2.connect(g);o.connect(g);g.connect(master);
    g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(1,s+.03);g.gain.setValueAtTime(1,s+d-.04);g.gain.linearRampToValueAtTime(0,s+d);
    o.start(s);o2.start(s);o.stop(s+d+.02);o2.stop(s+d+.02);voices.push(o,o2)})});
  var b=$('mPlay');if(b){b.textContent='■ Parar';b.classList.add('on')}var spb=$('stPlay');if(spb)spb.textContent='■ Parar';
  var lastI=-1;
  playTimer=setInterval(function(){var now=AC.currentTime,p=Math.max(0,Math.min(1,(now-tn)/(end-tn))),pg=$('mProg');if(pg)pg.style.width=(p*100)+'%';
    if(curTune&&curTune.noteTimings&&now>=tn&&$('mPaper')){var ms=((now-tn)/spw+A)/bl*1000,nt=curTune.noteTimings,ii=-1;
      for(var q=0;q<nt.length;q++){if(nt[q].milliseconds<=ms+1)ii=q;else break}
      if(ii!==lastI){lastI=ii;clearCur();if(ii>=0&&nt[ii].elements)nt[ii].elements.forEach(function(g){(g.length!==undefined?Array.prototype.slice.call(g):[g]).forEach(function(x){x.classList&&x.classList.add('mcur')})});if(onCur&&ii>=0&&nt[ii].elements&&nt[ii].elements[0]&&nt[ii].elements[0][0])onCur(nt[ii].elements[0][0])}}
    if(now>end+.1){clearInterval(playTimer);var f=ONEND;if(f){ONEND=null;stop(true);f();return}
      if(loop&&playing&&$('mLoop')&&$('mLoop').checked)play(seq,meter,+$('mBpm').value,true,sh,range,count);else stop()}},50)}
/* ===== helpers novos: tablatura sobre a partitura, pitch, transposição ===== */
var SVGNS='http://www.w3.org/2000/svg';
function pitchMap(tune){var m={};tune.lines.forEach(function(L){if(!L.staff)return;L.staff[0].voices[0].forEach(function(e){if(e.el_type==='note'&&e.midiPitches&&e.midiPitches.length&&!e.rest)m[e.startChar]=e.midiPitches[0].pitch})});return m}
function tabOver(paper,tune,d){var svg=paper&&paper.querySelector('svg');if(!svg||!tune||!tune.noteTimings)return;
  [].forEach.call(svg.querySelectorAll('.tabov'),function(e){e.remove()});
  try{tune.setUpAudio({})}catch(e){}
  var pm=pitchMap(tune),seen={},g=document.createElementNS(SVGNS,'g');g.setAttribute('class','tabov');
  tune.noteTimings.forEach(function(ev){var m=pm[ev.startChar];if(m==null||!ev.elements||!ev.elements[0]||!ev.elements[0][0])return;
    var n=ev.elements[0][0];if(seen[ev.startChar])return;seen[ev.startChar]=1;
    var cl=n.getAttribute('class')||'',L=/abcjs-l(\d+)/.exec(cl),st=L&&svg.querySelector('.abcjs-staff.abcjs-l'+L[1]);if(!st)return;
    var bb=n.getBBox(),sb=st.getBBox(),f=FING[m-d],cx=bb.x+bb.width/2,y0=sb.y+sb.height+30;
    for(var i=0;i<6;i++){var c=document.createElementNS(SVGNS,'circle');c.setAttribute('cx',cx);c.setAttribute('cy',y0+i*5.6);c.setAttribute('r',2.1);
      if(!f){c.setAttribute('fill','none');c.setAttribute('stroke','#c4573b');c.setAttribute('stroke-width','.7')}
      else if(f[i]==='x')c.setAttribute('fill','currentColor');else{c.setAttribute('fill','none');c.setAttribute('stroke','currentColor');c.setAttribute('stroke-width','.8')}
      g.appendChild(c)}});
  svg.appendChild(g)}
function yinF(buf,sr){var n=buf.length,rms=0,i;for(i=0;i<n;i++)rms+=buf[i]*buf[i];rms=Math.sqrt(rms/n);if(rms<0.012)return 0;
  var tmin=Math.max(2,Math.floor(sr/2400)),tmax=Math.min(Math.floor(sr/150),(n>>1)-1),half=n>>1,d=new Float32Array(tmax+2),run=0,tau,j;d[0]=1;
  for(tau=1;tau<=tmax;tau++){var s=0;for(j=0;j<half;j++){var x=buf[j]-buf[j+tau];s+=x*x}run+=s;d[tau]=run?s*tau/run:1}
  for(tau=tmin;tau<=tmax;tau++){if(d[tau]<0.15){while(tau+1<=tmax&&d[tau+1]<d[tau])tau++;var a=d[tau-1],b=d[tau],c=d[tau+1]!==undefined?d[tau+1]:b,den=a-2*b+c,sh=den?(a-c)/(2*den):0;return sr/(tau+sh)}}
  return 0}
var KP=['Dó','Dó♯','Ré','Mi♭','Mi','Fá','Fá♯','Sol','Lá♭','Lá','Si♭','Si'];
var PCL={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function trOptions(m){var r=/^([A-G])([b#]?)(\w*)/.exec(m||'');var pc=r?(PCL[r[1]]+(r[2]==='#'?1:r[2]==='b'?-1:0)+12)%12:0,md=r?(MODE_PT[r[3]]||r[3]):'';
  var o='';for(var s=-6;s<=6;s++){o+='<option value="'+s+'"'+(s===0?' selected':'')+'>'+KP[(pc+s+12)%12]+' '+md+(s===0?' (original)':' ('+(s>0?'+':'')+s+')')+'</option>'}return o}
/* tela da melodia */
var WKS=[['D','Ré',2],['C','Dó',0],['B♭','Si♭',10],['E♭','Mi♭',3],['E','Mi',4],['F','Fá',5],['G','Sol',7],['A','Lá',9]];
var WK_OPTS=WKS.map(function(k){return'<option value="'+k[2]+'">'+k[1]+'</option>'}).join('');
function WKV(){try{var raw=localStorage.getItem('tw-wk');if(raw===null||raw==='')return 2;var v=+raw;return WKS.some(function(k){return k[2]===v})?v:2}catch(e){return 2}}
function wkName(v){return WKS.filter(function(k){return k[2]===v})[0][1]}
function mySets(){try{return JSON.parse(localStorage.getItem('tw-mysets')||'[]')}catch(e){return[]}}
function saveMy(a){try{localStorage.setItem('tw-mysets',JSON.stringify(a))}catch(e){}}
var msBound=false;
function stopSet(){setPlaying=false;stop();var b=$('msPlay');if(b){b.textContent='▶ Tocar o set';b.classList.remove('on')}var s=$('msStat');if(s)s.textContent=''}
function playSet(ids){stopSet();if(!ids.length)return;setPlaying=true;var b=$('msPlay');if(b){b.textContent='■ Parar';b.classList.add('on')}
  var i=0;(function next(){if(!setPlaying)return;if(i>=ids.length){stopSet();return}
    var t=BYID[ids[i]],s=t.s.filter(function(x){return x.ok})[0]||t.s[0],abc='X:1\nM:'+(s.r||'4/4')+'\nL:1/8\nK:'+s.m+'\n'+s.a+'\n',v=ABCJS.parseOnly(abc)[0],q=v.setUpAudio({}),st2=$('msStat');
    if(st2)st2.textContent='Tocando '+(i+1)+' de '+ids.length+': '+t.n;
    play(q,s.r||'4/4',DEF_BPM[t.t]||90,false,0,null,i===0);ONEND=function(){i++;next()}})()}
function renderMy(){
  var L=$('msList');L.innerHTML='';
  DR.forEach(function(id,i){if(!BYID[id])return;var li=el('li','','<span class="msn">'+esc(BYID[id].n)+' <small>'+esc(TYPE_PT[BYID[id].t]||'')+'</small></span>');
    [['↑',-1],['↓',1]].forEach(function(x){var b=el('button','mlink',x[0]);b.type='button';b.setAttribute('aria-label',x[1]<0?'Subir':'Descer');b.onclick=function(){var j=i+x[1];if(j<0||j>=DR.length)return;var tmp=DR[i];DR[i]=DR[j];DR[j]=tmp;saveDraft();renderMy()};li.append(b)});
    var r=el('button','mlink','✕');r.type='button';r.setAttribute('aria-label','Remover');r.onclick=function(){DR.splice(i,1);saveDraft();renderMy()};li.append(r);L.append(li)});
  if(!DR.length)L.innerHTML='<li class="mut">Nenhuma melodia ainda. Busque abaixo ou use "+ Meu set" na página de uma melodia.</li>';
  var sv=$('msSaved'),A=mySets();sv.innerHTML=A.length?'':'<p class="mut">Você ainda não salvou nenhum set.</p>';
  A.forEach(function(S,i){var d=el('div','mwset');d.innerHTML='<b>'+esc(S.n)+'</b> <small>'+S.t.map(function(id){return BYID[id]?esc(BYID[id].n):''}).join(' → ')+'</small> ';
    var pl=el('button','mlink','▶ Tocar');pl.type='button';pl.onclick=function(){playSet(S.t)};
    var ld=el('button','mlink','Editar');ld.type='button';ld.onclick=function(){DR=S.t.slice();$('msName').value=S.n;saveDraft();renderMy()};
    var dl=el('button','mlink','Apagar');dl.type='button';dl.onclick=function(){A.splice(i,1);saveMy(A);renderMy()};var sh=el('button','mlink','Compartilhar');sh.type='button';sh.onclick=function(){shareSet(S.t,S.n)};d.append(pl,ld,sh,dl);sv.append(d)});
  if(!msBound){msBound=true;
    $('msQ').oninput=function(){var q=plain(this.value.trim()),R=$('msRes');R.innerHTML='';if(q.length<2)return;D.filter(function(t){return plain(t.n).indexOf(q)>=0}).sort(function(a,b){return b.p-a.p}).slice(0,6).forEach(function(t){var b=el('button','mlink',esc(t.n)+' · '+esc(TYPE_PT[t.t]||t.t));b.type='button';b.onclick=function(){DR.push(t.id);saveDraft();$('msQ').value='';R.innerHTML='';renderMy()};R.append(b)})};
    $('msClr').onclick=function(){DR=[];$('msName').value='';saveDraft();renderMy()};
    $('msSave').onclick=function(){if(!DR.length)return;var A2=mySets(),n=$('msName').value.trim()||('Set '+(A2.length+1));A2.push({n:n,t:DR.slice()});saveMy(A2);$('msName').value='';DR=[];saveDraft();renderMy()};
    $('msPlay').onclick=function(){if(setPlaying){stopSet();return}if(DR.length)playSet(DR)};
    $('msBook').onclick=openBook;
    $('msShare').onclick=function(){shareSet(DR,$('msName').value.trim())};
    $('msImp').onclick=function(){var r=parseCode($('msCode').value),m=$('msShareOut');if(!r){m.textContent='Esse código não é válido. Ele começa com TW1:';return}DR=r.ids;if(r.name)$('msName').value=r.name;saveDraft();$('msCode').value='';m.textContent='Set carregado. Toque, edite ou salve.';renderMy()}}}
function renderNb(){var bkb=$('nbBook');if(bkb)bkb.onclick=openBook;var box=$('nbList'),a=nbLoad();box.innerHTML=a.length?'':'<p class="mut">O caderno está vazio. Salve melodias pelo Conversor ABC ou pelo botão "Salvar no caderno" na página de uma melodia.</p>';
  a.forEach(function(x,i){var d=el('div','card-s nbi');d.innerHTML='<h3>'+esc(x.n)+'</h3>';
    var ta=el('textarea','nbnote');ta.placeholder='Suas anotações (andamento, ornamentos, de onde aprendeu)';ta.value=x.note||'';ta.oninput=function(){x.note=ta.value;nbSave(a)};
    var o=el('button','mlink','Abrir no conversor');o.type='button';o.onclick=function(){window.__convAbc=x.abc;location.hash='#conv'};
    var r=el('button','mlink','Apagar');r.type='button';r.onclick=function(){a.splice(i,1);nbSave(a);renderNb()};d.append(ta,o,r);box.append(d)})}
async function saveFile(name,data,msgEl){
  try{var dl=(typeof claude!=='undefined')?await claude.use('downloads'):null;if(dl){await dl.save({filename:name,data:data});msgEl.textContent='Arquivo enviado para download: '+name;return}}catch(e){if(e&&e.code==='declined'){msgEl.textContent='Download cancelado.';return}}
  try{var b=new Blob([data]),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();msgEl.textContent='Arquivo baixado: '+name}catch(e){msgEl.textContent='Não foi possível baixar neste modo de exibição.'}}
function tuneAbc(id){var t=BYID[id],s=t.s.filter(function(x){return x.ok})[0]||t.s[0];return{t:t,s:s,abc:'X:1\nM:'+(s.r||'4/4')+'\nL:1/8\nK:'+s.m+'\n'+s.a+'\n'}}
function setCode(ids,name){return'TW1:'+ids.join('.')+':'+encodeURIComponent(name||'')}
function parseCode(c){var m=/^\s*TW1:([\d.]+)(?::(.*))?\s*$/.exec(c||'');if(!m)return null;var ids=m[1].split('.').map(Number).filter(function(i){return BYID[i]});if(!ids.length)return null;var nm='';try{nm=decodeURIComponent(m[2]||'')}catch(e){}return{ids:ids,name:nm}}
function shareSet(ids,name){var out=$('msShareOut');if(!ids.length){out.textContent='Monte um set primeiro.';return}
  var code=setCode(ids,name),link=location.href.split('#')[0]+'#set/'+ids.join('.')+'/'+encodeURIComponent(name||'');
  out.innerHTML='<label>Código do set<br><input readonly id="msCodeOut" style="width:100%;max-width:520px" value="'+esc(code)+'"></label><br><label>Link<br><input readonly id="msLinkOut" style="width:100%;max-width:520px" value="'+esc(link)+'"></label><br><small class="mut">Envie o código: quem recebe cola em "Importar código". O link só funciona se a pessoa abrir esta mesma página.</small>';
  var i=$('msCodeOut');i.focus();i.select();try{navigator.clipboard&&navigator.clipboard.writeText(code).then(function(){out.insertAdjacentHTML('beforeend','<br><b>Código copiado.</b>')},function(){})}catch(e){}}
function openBook(){var o=el('div','book');o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Livro de melodias');
  o.innerHTML='<div class="bkbar no-print"><label>Título <input id="bkTitle" value="Meu livro de melodias" maxlength="60"></label><label class="chk"><input id="bkTab" type="checkbox"> <span>Dedilhado sobre a partitura</span></label><button class="mplay" id="bkPrn" type="button">Imprimir ou salvar em PDF</button><button class="mlink" id="bkAbc" type="button">Baixar .abc</button><button class="mlink" id="bkX" type="button">Fechar</button><span class="mut" id="bkMsg" aria-live="polite"></span></div><div class="bkpage" id="bkPage"></div>';
  document.body.appendChild(o);document.body.style.overflow='hidden';
  var items=[],A=mySets();if(DR.length)A=A.concat([{n:'Set em montagem',t:DR.slice()}]);
  A.forEach(function(S){items.push({h:S.n,sub:true});S.t.forEach(function(id){if(BYID[id])items.push({id:id})})});
  var nb=nbLoad();if(nb.length)items.push({h:'Caderno',sub:true});nb.forEach(function(x){items.push({n:x.n,abc:x.abc,note:x.note})});
  var page=$('bkPage'),abcAll=[],k=0;
  function draw(){page.innerHTML='<h1 class="bktitle">'+esc($('bkTitle').value)+'</h1>';var d=WKV()-2;
    items.forEach(function(it,ix){if(it.sub){page.insertAdjacentHTML('beforeend','<h2 class="bksub">'+esc(it.h)+'</h2>');return}
      var box=el('section','bkt'),abc,title,meta='';
      if(it.id){var q=tuneAbc(it.id);abc=q.abc;title=q.t.n;meta=(TYPE_PT[q.t.t]||q.t.t)+' · '+keyLabel(q.s.m)+' · compasso '+(q.s.r||'4/4')+' · versão de '+q.s.u+' na The Session'}
      else{abc=it.abc;title=it.n;meta='Do caderno'}
      box.innerHTML='<h3>'+esc(title)+'</h3><p class="bkm">'+esc(meta)+'</p><div class="bkp"></div>'+(it.note?'<p class="bkn">'+esc(it.note)+'</p>':'');page.append(box);
      try{var tn=ABCJS.renderAbc(box.querySelector('.bkp'),abc,{add_classes:true,paddingtop:4,paddingbottom:4,paddingleft:0,paddingright:0,staffwidth:640,scale:.95,wrap:{minSpacing:1.7,maxSpacing:2.8,preferredMeasuresPerLine:4}})[0];
        if($('bkTab').checked){tn.setTiming(60);tabOver(box.querySelector('.bkp'),tn,d)}}catch(e){}});
    page.insertAdjacentHTML('beforeend','<p class="bkcred">Melodias: The Session (thesession.org), licença ODbL. Feito na plataforma Tin whistle.</p>');
    if(!items.some(function(i){return!i.sub}))page.insertAdjacentHTML('beforeend','<p class="mut">Você ainda não tem sets salvos nem itens no caderno.</p>')}
  draw();$('bkTab').onchange=draw;$('bkTitle').oninput=function(){var h=page.querySelector('.bktitle');if(h)h.textContent=this.value};
  $('bkPrn').onclick=function(){document.body.classList.add('pbook');var done=function(){document.body.classList.remove('pbook')};window.addEventListener('afterprint',done,{once:true});try{window.print()}catch(e){$('bkMsg').textContent='Impressão indisponível aqui. Use "Baixar .abc" ou abra o app numa aba do navegador.';done()}setTimeout(function(){if(document.body.classList.contains('pbook'))done()},60000)};
  $('bkAbc').onclick=function(){var n=0,out='% '+$('bkTitle').value+' - melodias da The Session (ODbL), compiladas na plataforma Tin whistle\n\n';
    items.forEach(function(it){if(it.sub)return;n++;if(it.id){var q=tuneAbc(it.id);out+=q.abc.replace('X:1','X:'+n+'\nT:'+q.t.n)+'\n'}else out+=it.abc.replace(/^X:\s*\d+/m,'X:'+n)+'\n'});
    saveFile('livro-de-melodias.abc',new TextEncoder().encode(out),$('bkMsg'))};
  function close(){document.body.style.overflow='';o.remove();document.removeEventListener('keydown',kd)}
  function kd(e){if(e.key==='Escape')close()}document.addEventListener('keydown',kd);$('bkX').onclick=close;$('bkX').focus()}
var EAR0='De ouvido: o app toca uma frase de dois compassos e espera você repetir. É assim que a tradição se aprende.';
var DR=[];try{DR=JSON.parse(localStorage.getItem('tw-draft')||'[]')}catch(e){}
function saveDraft(){try{localStorage.setItem('tw-draft',JSON.stringify(DR))}catch(e){}}
function nbLoad(){try{return JSON.parse(localStorage.getItem('tw-nb')||'[]')}catch(e){return[]}}
function nbSave(a){try{localStorage.setItem('tw-nb',JSON.stringify(a.slice(-60)))}catch(e){}}
function nbAdd(n,abc){var a=nbLoad();a.push({id:Date.now(),n:n,abc:abc,note:''});nbSave(a)}
var DEF_BPM={reel:96,jig:90,'slip jig':90,hornpipe:80,waltz:90,polka:100,march:100,barndance:90,strathspey:90,slide:90,mazurka:90,'three-two':80};
function view(id,si){
  if(window.__rcKill)window.__rcKill();
  var t=BYID[id];if(!t){location.hash='';return}
  stop();$('mList').hidden=true;var V=$('mView');V.hidden=false;V.innerHTML='';
  var s=t.s[Math.min(si||0,t.s.length-1)],idx=t.s.indexOf(s);
  var abc='X:1\nM:'+(s.r||'4/4')+'\nL:1/8\nK:'+s.m+'\n'+s.a+'\n';
  V.innerHTML='<p><a href="#" class="mback" id="mBack">← Voltar às melodias</a></p>'+
   '<h1 class="tw-title">'+esc(t.n)+'</h1>'+
   '<p class="mmeta big"><i>'+esc(TYPE_PT[t.t]||t.t)+'</i><i>'+esc(keyLabel(s.m))+'</i><i>compasso '+esc(s.r||'4/4')+'</i><i>'+t.p.toLocaleString('pt-BR')+' salvos na The Session</i></p>'+
   '<div class="seg" id="mVers" aria-label="Versões"></div>'+
   '<div class="card-s mplayer"><button id="mPlay" class="mplay" type="button">▶ Tocar</button>'+
   '<label>Andamento <input id="mBpm" type="range" min="40" max="180" value="'+(DEF_BPM[t.t]||90)+'"> <output id="mBpmV"></output></label>'+
   '<span class="mspd" aria-label="Velocidade"><button type="button" data-f=".5">50%</button><button type="button" data-f=".75">75%</button><button type="button" data-f="1" class="on">100%</button></span>'+
   '<label class="chk"><input id="mLoop" type="checkbox"> <span>Repetir</span></label>'+
   '<label class="chk"><input id="mCnt" type="checkbox" checked> <span>Contagem</span></label>'+
   '<label class="chk"><input id="mLow" type="checkbox"> <span>Low whistle (uma oitava abaixo)</span></label>'+
   '<button id="mFavB" class="mfav big'+(FAV.indexOf(t.id)>=0?' on':'')+'" type="button">★ <span>Guardar</span></button>'+
   '<button id="mToConv" class="mlink" type="button">Abrir no conversor ABC</button>'+
   '<div class="mbarwrap"><div id="mProg"></div></div></div>'+
   '<div class="card-s mplayer mx"><label>Meu whistle <select id="mWk">'+WK_OPTS+'</select></label>'+
   '<label>Bordão <select id="mDr"><option value="">Sem bordão</option><option value="D">Ré</option><option value="A">Lá</option><option value="G">Sol</option><option value="E">Mi</option></select></label>'+
   '<label class="chk"><input id="mPulse" type="checkbox"> <span>Pulso</span></label>'+
   '<button id="mEar" class="mlink" type="button">Aprender de ouvido</button>'+
   '<label class="chk"><input id="mHide" type="checkbox"> <span>Esconder a partitura</span></label>'+
   '<button id="mAddSet" class="mlink" type="button">+ Meu set</button><button id="mAddNb" class="mlink" type="button">Salvar no caderno</button><button id="mAddRev" class="mlink" type="button">Revisar depois</button>'+
   '<p class="mut mxt" id="mEarT">'+EAR0+'</p></div>'+
   '<div class="card-s mplayer mx"><label>Tom da melodia <select id="mTr">'+trOptions(s.m)+'</select></label>'+
   '<label class="chk"><input id="mTab" type="checkbox"> <span>Dedilhado sobre a partitura</span></label>'+
   '<button id="mStage" class="mlink" type="button">Modo palco</button></div>'+
   '<p class="mrange" id="mRange"></p>'+
   '<p class="msel" id="mSel"><span id="mSelT">Treino por trecho: clique numa nota da partitura para marcar o começo e em outra para marcar o fim. Aí é só tocar e repetir.</span> <button type="button" id="mSelX" hidden>Limpar trecho</button></p>'+
   '<div class="card-s"><div id="mPaper"></div></div>'+
   '<div class="card-s"><h2>Dedilhado, nota por nota</h2><p class="mut">Cada caixa é uma nota; os seis círculos são os furos, de cima para baixo (escuros = fechados). <b>↑</b> marca a 2ª oitava (mesmos furos, sopro mais forte). Os compassos seguem a partitura, sem repetir as voltas.</p><div id="mFing"></div></div>'+
   '<div class="card-s" id="mRc"><h2>Gravar e comparar</h2><p class="mut">Toque com o seu whistle depois da contagem. O app escuta, mostra no gráfico onde você ficou alto, baixo ou fora do tempo, e deixa você ouvir o original e a sua gravação. O áudio fica só neste aparelho.</p>'+
   '<div class="mrow"><button id="mRecGo" class="mplay" type="button">● Gravar minha versão</button><button id="mRecOrig" class="mlink" type="button" hidden>Ouvir o original</button><button id="mRecMine" class="mlink" type="button" hidden>Ouvir minha gravação</button></div>'+
   '<p class="mut" id="mRecMsg" aria-live="polite"></p><div class="rcwrap"><canvas id="mRecCv" width="1000" height="240" hidden role="img" aria-label="Comparação entre a melodia e a sua gravação"></canvas></div></div>'+
   '<div class="card-s" id="mRec" hidden><h2>Gravações</h2><p class="mut">Discos em que esta melodia aparece, segundo a The Session.</p><div id="mRecL"></div></div>'+
   '<div class="card-s" id="mWith" hidden><h2>Costuma ser tocada com</h2><div id="mWithL"></div></div>'+
   '<p class="mcred">Versão transcrita por <b>'+esc(s.u)+'</b> na The Session · <a href="https://thesession.org/tunes/'+t.id+'#setting'+s.i+'" target="_blank" rel="noopener">ver esta melodia na The Session</a></p>';
  $('mBack').onclick=function(e){e.preventDefault();stop();if(history.length>1&&/#t\//.test(location.hash))history.back();else location.hash=''};
  var vs=$('mVers');t.s.forEach(function(x,i){var b=el('button',i===idx?'on':'','Versão '+(i+1)+(x.ok?'':' ·fora do alcance'));b.type='button';b.onclick=function(){location.hash='#t/'+t.id+(i?'/'+i:'')};vs.append(b)});
  var rg=$('mRange');rg.textContent=s.ok?'Esta versão cabe inteira no whistle em Ré.':'Esta versão tem notas fora do whistle em Ré (marcadas com ? no dedilhado): passa da 2ª oitava ou usa sustenidos/bemóis sem dedilhado simples. Tente outra versão ou um whistle em outra tonalidade.';
  rg.className='mrange '+(s.ok?'ok':'warn');var rgT=rg.textContent,rgC=rg.className;
  function paint(){var w=Math.max(260,$('mPaper').clientWidth||$('mView').clientWidth-48);
    return ABCJS.renderAbc('mPaper',abc,{add_classes:true,clickListener:onNote,paddingtop:6,paddingbottom:6,paddingleft:0,paddingright:0,staffwidth:w-8,scale:1,wrap:{minSpacing:1.7,maxSpacing:2.8,preferredMeasuresPerLine:w<520?2:4}})[0]}
  var sel={a:null,b:null};
  function bl0(){return beatLen(s.r)}
  function showSel(){document.querySelectorAll('#mPaper .msel-n').forEach(function(e){e.classList.remove('msel-n')});
    var nt=curTune&&curTune.noteTimings;if(!nt)return;var aMs=sel.a==null?null:sel.a/bl0()*1000,bMs=sel.b==null?null:sel.b/bl0()*1000;
    nt.forEach(function(ev){var on=aMs!=null&&ev.milliseconds>=aMs-1&&(bMs==null?ev.milliseconds<aMs+1:ev.milliseconds<bMs-1);
      if(on&&ev.elements)ev.elements.forEach(function(g){(g.length!==undefined?Array.prototype.slice.call(g):[g]).forEach(function(x){x.classList&&x.classList.add('msel-n')})})});
    var x=$('mSelX');if(x)x.hidden=sel.a==null;var tt=$('mSelT');
    if(tt)tt.textContent=sel.a==null?'Treino por trecho: clique numa nota da partitura para marcar o começo e em outra para marcar o fim. Aí é só tocar e repetir.':sel.b==null?'Começo marcado. Agora clique na nota onde o trecho termina.':'Trecho marcado: o botão Tocar e a opção Repetir passam a valer só para ele.'}
  function onNote(el){if(!el||el.el_type!=='note'||!curTune||!curTune.noteTimings)return;var nt=curTune.noteTimings,ix=-1;
    for(var q=0;q<nt.length;q++){if(nt[q].startChar===el.startChar){ix=q;break}}if(ix<0)return;
    var st=nt[ix].milliseconds*bl0()/1000,en=(ix+1<nt.length?nt[ix+1].milliseconds:(nt[ix].milliseconds+500))*bl0()/1000;
    if(sel.a==null||sel.b!=null||st<sel.a-1e-6){sel.a=st;sel.b=null}else{sel.b=Math.max(en,sel.a+0.05)}
    if(playing)stop();showSel()}
  var tune=paint(),lastW=$('mPaper').clientWidth;tune.setTiming(60);curTune=tune;var base=tune,abc0=abc,steps=0;
  $('mSelX').onclick=function(){sel.a=sel.b=null;stop();showSel()};
  window.__mRe=function(){if(!$('mPaper')||$('mView').hidden)return;var w=$('mPaper').clientWidth;if(Math.abs(w-lastW)>40){lastW=w;stop();tune=paint();tune.setTiming(60);curTune=tune;showSel();tabNow()}};
  var seq=tune.setUpAudio({});
  function tabNow(){var c=$('mTab');if(c&&c.checked)tabOver($('mPaper'),tune,(+$('mWk').value)-2)}
  function redraw(){stop();tune=paint();tune.setTiming(60);curTune=tune;seq=tune.setUpAudio({});sel.a=sel.b=null;showSel();renderFing();tabNow()}
  $('mTr').onchange=function(){steps=+this.value;try{abc=steps?ABCJS.strTranspose(abc0,[base],steps):abc0}catch(e){abc=abc0}redraw()};
  $('mTab').onchange=function(){if(this.checked)tabNow();else{var o=$('mPaper').querySelector('.tabov');if(o)o.remove()}};
  var dsel=$('mWk');dsel.value=String(WKV());
  function renderFing(){var d=(+dsel.value)-2;$('mFing').innerHTML='';$('mFing').append(fingering(tune,0,d));
    var P=[];seq.tracks.forEach(function(tr){tr.forEach(function(e){if(e.cmd==='note')P.push(e.pitch)})});var rgx=$('mRange');
    {var okk=fits(P,-d),nm=wkName(+dsel.value);rgx.textContent=okk?'Esta versão cabe inteira no seu whistle em '+nm+'. Os dedilhados abaixo valem para ele.':'Algumas notas ficam fora do seu whistle em '+nm+' (marcadas com ? no dedilhado).';rgx.className='mrange '+(okk?'ok':'warn')}}
  renderFing();dsel.onchange=function(){try{localStorage.setItem('tw-wk',dsel.value)}catch(e){}renderFing();tabNow()};
  var bpm=$('mBpm'),out=$('mBpmV');out.textContent=bpm.value;bpm.oninput=function(){out.textContent=bpm.value;if(playing){}};
  var BASE=+bpm.value;
  document.querySelectorAll('.mspd button').forEach(function(b){b.onclick=function(){document.querySelectorAll('.mspd button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');bpm.value=Math.round(BASE*parseFloat(b.dataset.f));out.textContent=bpm.value;if(playing){stop()}}});
  $('mPlay').onclick=function(){if(playing||earOn)stop();else{var r=sel.a!=null?{a:sel.a,b:sel.b}:null;play(seq,s.r,+bpm.value,true,0,r,$("mCnt").checked)}};
  wireLow();
  $('mFavB').onclick=function(){this.classList.toggle('on',toggleFav(t.id))};
  $('mToConv').onclick=function(){window.__convAbc=abc.replace(/^X:1\n/,'X:1\nT:'+t.n+'\n');location.hash='#conv'};
  (function(){var rel=SETS.filter(function(S){return S.t.indexOf(t.id)>=0}).slice(0,5);if(!rel.length)return;
    $('mWith').hidden=false;$('mWithL').innerHTML=rel.map(function(S){return'<p class="mwset">'+S.t.map(function(i){return i===t.id?'<b>'+esc(BYID[i].n)+'</b>':'<a href="#t/'+i+'">'+esc(BYID[i].n)+'</a>'}).join(' <span class="sep">→</span> ')+' <small>· '+S.c.toLocaleString('pt-BR')+' vezes</small></p>'}).join('')})();
  /* ===== modo palco ===== */
  $('mStage').onclick=function(){stop();
    var o=el('div','stage');o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Modo palco: '+t.n);o.tabIndex=-1;
    o.innerHTML='<div class="stbar"><button class="mplay" id="stPlay" type="button">▶ Tocar</button><label>Andamento <input id="stB" type="range" min="40" max="180"></label><label class="chk"><input id="stTab" type="checkbox"> <span>Dedilhado</span></label><button class="mlink" id="stMinus" type="button" aria-label="Diminuir a partitura">A−</button><button class="mlink" id="stPlus" type="button" aria-label="Aumentar a partitura">A+</button><button class="mlink" id="stX" type="button">Fechar</button></div><div class="stbody" id="stBody"><h2 class="sttitle">'+esc(t.n)+' <small>'+esc(TYPE_PT[t.t]||t.t)+' · '+esc(keyLabel(s.m))+'</small></h2><div id="stPaper"></div></div>';
    document.body.appendChild(o);document.body.style.overflow='hidden';
    var sc=1.7,stT=null,stB=$('stB');stB.value=bpm.value;stB.oninput=function(){bpm.value=this.value;out.textContent=this.value};
    function draw(){var w=Math.max(300,$('stBody').clientWidth-40);
      stT=ABCJS.renderAbc('stPaper',abc,{add_classes:true,paddingtop:10,paddingbottom:10,paddingleft:0,paddingright:0,staffwidth:w-6,scale:sc,wrap:{minSpacing:1.7,maxSpacing:2.8,preferredMeasuresPerLine:w<700?2:4}})[0];
      stT.setTiming(60);curTune=stT;if($('stTab').checked)tabOver($('stPaper'),stT,(+$('mWk').value)-2)}
    draw();
    $('stTab').onchange=function(){if(this.checked)tabOver($('stPaper'),stT,(+$('mWk').value)-2);else{var q=$('stPaper').querySelector('.tabov');if(q)q.remove()}};
    $('stPlus').onclick=function(){sc=Math.min(3,sc+.3);stop();draw()};$('stMinus').onclick=function(){sc=Math.max(1,sc-.3);stop();draw()};
    var body=$('stBody');
    onCur=function(n){var r=n.getBoundingClientRect(),b=body.getBoundingClientRect();if(r.top>b.top+b.height*.55||r.top<b.top+20)body.scrollTop+=r.top-b.top-b.height*.3};
    $('stPlay').onclick=function(){if(playing)stop();else{body.scrollTop=0;play(seq,s.r,+bpm.value,true,0,null,$('mCnt').checked)}};
    function close(){stop();onCur=null;curTune=tune;document.body.style.overflow='';o.remove();document.removeEventListener('keydown',kd);$('mStage')&&$('mStage').focus()}
    function kd(e){if(e.key==='Escape')close();else if(e.key===' '&&!/INPUT|BUTTON/.test((document.activeElement||{}).tagName||'')){e.preventDefault();$('stPlay').click()}}
    document.addEventListener('keydown',kd);$('stX').onclick=close;$('stX').focus()};
  /* ===== gravar e comparar ===== */
  var rcS=null;
  function rcStop(){if(!rcS)return;clearInterval(rcS.iv);try{rcS.stream.getTracks().forEach(function(x){x.stop()})}catch(e){}try{rcS.src.disconnect()}catch(e){}rcS=null}
  window.__rcKill=function(){rcStop();var g=$('mRecGo');if(g)g.textContent='● Gravar minha versão'};
  $('mRecGo').onclick=async function(){var msg=$('mRecMsg'),btn=this;
    if(rcS){var S=rcS;S.fin=true;if(S.mr&&S.mr.state!=='inactive')S.mr.stop();finish(S);return}
    stop();AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
    var stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){msg.textContent='Não consegui acessar o microfone neste modo de exibição. Abra o app numa aba do navegador, permita o microfone e tente de novo.';return}
    var an=AC.createAnalyser();an.fftSize=2048;var src=AC.createMediaStreamSource(stream);src.connect(an);var buf=new Float32Array(an.fftSize),chunks=[],mr=null;
    try{mr=new MediaRecorder(stream);mr.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};mr.start()}catch(e){mr=null}
    var bl=bl0(),spw=60/(+bpm.value)/bl,mm=/^(\d+)\/(\d+)/.exec(s.r||'4/4')||[0,4,4],nbar=Math.max(2,Math.round(((+mm[1])/(+mm[2]))/bl)),t0=AC.currentTime+.2,tn=t0+nbar*bl*spw,tot=0,notes=[];
    seq.tracks.forEach(function(tr){tr.forEach(function(e){if(e.cmd==='note'){tot=Math.max(tot,e.start+e.duration);notes.push({s:e.start*spw,e:(e.start+e.duration)*spw,m:e.pitch+OCT})}})});
    var mg=AC.createGain();mg.gain.value=.2;mg.connect(AC.destination);
    for(var k=0;k<nbar;k++){var o=AC.createOscillator(),g=AC.createGain(),s0=t0+k*bl*spw;o.type='square';o.frequency.value=k===0?1568:1175;g.gain.setValueAtTime(0,s0);g.gain.linearRampToValueAtTime(.35,s0+.005);g.gain.exponentialRampToValueAtTime(.001,s0+.07);o.connect(g);g.connect(mg);o.start(s0);o.stop(s0+.09)}
    var S={stream:stream,src:src,mr:mr,chunks:chunks,frames:[],notes:notes,tot:tot*spw,tn:tn,spw:spw,done:false};rcS=S;btn.textContent='■ Parar e comparar';msg.textContent='Contagem… depois toque a melodia do começo ao fim.';$('mRecCv').hidden=true;$('mRecOrig').hidden=true;$('mRecMine').hidden=true;
    var sr=AC.sampleRate;S.iv=setInterval(function(){an.getFloatTimeDomainData(buf);var tt=AC.currentTime-tn;if(tt>-0.1){var f=yinF(buf,sr);S.frames.push([tt,f])}
      if(tt>0)msg.textContent='Gravando… toque!';if(tt>S.tot+.8&&!S.fin){S.fin=true;if(mr&&mr.state!=='inactive')mr.stop();finish(S)}},25)};
  function finish(S){clearInterval(S.iv);var stream=S.stream;var url=null;
    function after(){try{stream.getTracks().forEach(function(x){x.stop()})}catch(e){}try{S.src.disconnect()}catch(e){}rcS=null;$('mRecGo').textContent='● Gravar de novo';analyse(S,url)}
    if(S.mr){var done=false;S.mr.onstop=function(){if(done)return;done=true;try{url=URL.createObjectURL(new Blob(S.chunks,{type:S.mr.mimeType||'audio/webm'}))}catch(e){}after()};if(S.mr.state!=='inactive')S.mr.stop();else S.mr.onstop();setTimeout(function(){if(!done){done=true;after()}},1500)}else after()}
  function noteAt(notes,tm){for(var i=0;i<notes.length;i++)if(tm>=notes[i].s&&tm<notes[i].e)return notes[i].m;return null}
  function analyse(S,url){var msg=$('mRecMsg'),fr=S.frames.filter(function(x){return x[1]>0}).map(function(x){return[x[0],69+12*Math.log2(x[1]/440)]});
    if(fr.length<8){msg.textContent='Não ouvi o whistle. Aproxime o microfone, toque um pouco mais forte e tente de novo.';return}
    var best=null,bo=0;for(var off=-.2;off<=.81;off+=.02){var ok=0;fr.forEach(function(x){var n=noteAt(S.notes,x[0]-off);if(n!=null&&Math.abs((x[1]-n)*100)<=50)ok++});if(!best||ok>best.ok){best={ok:ok};bo=off}}
    var tp=0,sum=0,okc=0,oct=0,expF=Math.max(1,Math.round(S.tot/.025));
    fr.forEach(function(x){var n=noteAt(S.notes,x[0]-bo);if(n==null)return;tp++;var e=(x[1]-n)*100;if(Math.abs(e)<=50)okc++;else if(Math.abs(Math.abs(e)-1200)<=70)oct++;if(Math.abs(e)<=150)sum+=e});
    var pc=tp?Math.round(100*okc/tp):0,cov=Math.min(100,Math.round(100*tp/expF)),avg=okc?Math.round(sum/Math.max(1,tp-oct)):0;
    var lo=1e9,hi=-1e9;S.notes.forEach(function(n){lo=Math.min(lo,n.m);hi=Math.max(hi,n.m)});lo-=3;hi+=3;
    var cv=$('mRecCv'),W=cv.width,H=cv.height,c=cv.getContext('2d'),cs=getComputedStyle(document.documentElement);cv.hidden=false;c.clearRect(0,0,W,H);
    var X=function(tm){return 30+(tm/S.tot)*(W-45)},Y=function(m){return H-18-(m-lo)/(hi-lo)*(H-34)};
    c.strokeStyle='rgba(120,110,80,.25)';c.lineWidth=1;for(var m=Math.ceil(lo);m<=hi;m++){if([0,2,4,5,7,9,11].indexOf(((m%12)+12)%12)>=0){c.beginPath();c.moveTo(30,Y(m));c.lineTo(W-10,Y(m));c.stroke()}}
    c.fillStyle='rgba(31,107,69,.28)';S.notes.forEach(function(n){c.fillRect(X(n.s),Y(n.m)-5,Math.max(2,X(n.e)-X(n.s)-1),10)});
    fr.forEach(function(x){var tm=x[0]-bo,n=noteAt(S.notes,tm),e=n==null?null:(x[1]-n)*100;c.fillStyle=e==null?'rgba(120,110,80,.5)':Math.abs(e)<=50?'#1f6b45':Math.abs(e)<=150?'#d29a1c':'#c4573b';
      if(tm>=0&&tm<=S.tot+.3){c.beginPath();c.arc(X(tm),Y(Math.max(lo,Math.min(hi,x[1]))),2.6,0,6.3);c.fill()}});
    c.fillStyle='#8a8466';c.font='13px sans-serif';c.fillText('tempo →',W-70,H-4);c.fillText('barras: a melodia · pontos: você (verde afinado, amarelo quase, vermelho fora)',34,14);
    msg.textContent='Afinação: '+pc+'% do tempo dentro de 50 cents (meio semitom) da nota certa. '+(Math.abs(avg)>=8?'Tendência: você toca em média '+Math.abs(avg)+' cents '+(avg>0?'acima':'abaixo')+'. ':'Sem tendência clara de ficar alto ou baixo. ')+(oct>tp*.15?'Muitas notas saíram numa oitava errada: ajuste a força do sopro. ':'')+'Presença: você soprou em '+cov+'% do tempo em que havia nota. Atraso detectado: '+Math.round(bo*1000)+' ms.';
    markDays();
    if(window.SRS)SRS.rec('t:'+t.id,'Melodia: '+t.n,'melodias.html#t/'+t.id,pc>=70);
    var og=$('mRecOrig');og.hidden=false;og.onclick=function(){if(S.au){try{S.au.pause()}catch(e){}}play(seq,s.r,+$('mBpm').value,false,0,null,false)};
    var mn=$('mRecMine');if(url){mn.hidden=false;mn.onclick=function(){stop();try{if(S.au)S.au.pause();S.au=new Audio(url);S.au.play()}catch(e){}}}else mn.hidden=true}
  function markDays(){if(window.TWAct){window.TWAct();return}try{var d=JSON.parse(localStorage.getItem('tw-days')||'[]'),n=new Date(),k=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0');if(d.indexOf(k)<0){d.push(k);localStorage.setItem('tw-days',JSON.stringify(d))}}catch(e){}}
  earUI=function(){var b=$('mEar');if(b)b.textContent='Aprender de ouvido';var tt=$('mEarT');if(tt&&/^(Frase|Sua vez)/.test(tt.textContent))tt.textContent=EAR0};
  function setT(x){var tt=$('mEarT');if(tt)tt.textContent=x}
  function segments(){var pk=0,bar=0,tot=0;try{pk=tune.getPickupLength()||0;bar=tune.getBarLength()}catch(e){}
    if(!bar){var mm=/^(\d+)\/(\d+)/.exec(s.r||'4/4');bar=mm?(+mm[1])/(+mm[2]):1}
    seq.tracks.forEach(function(tr){tr.forEach(function(e){if(e.cmd==='note')tot=Math.max(tot,e.start+e.duration)})});
    var segs=[],a=0,b=pk+2*bar;while(a<tot-1e-6){segs.push([a,Math.min(b,tot)]);a=b;b+=2*bar}return segs}
  $('mEar').onclick=function(){if(earOn){stop();return}
    var segs=segments();if(!segs.length)return;stop();earOn=true;$('mEar').textContent='Parar';var i=0;
    (function step(){if(!earOn)return;if(i>=segs.length){earOff();setT('Pronto! Você passou por todas as frases. Toque a melodia inteira agora.');return}
      var g=segs[i];setT('Frase '+(i+1)+' de '+segs.length+': ouça');
      play(seq,s.r,+bpm.value,false,0,{a:g[0],b:g[1]},i===0&&$('mCnt').checked);
      ONEND=function(){setT('Sua vez! Toque a frase '+(i+1)+' de memória');var dur=(g[1]-g[0])*60/(+bpm.value)/bl0();earTimer=setTimeout(function(){i++;step()},dur*1000+400)}})()};
  $('mHide').onchange=function(){$('mPaper').classList.toggle('mhide',this.checked);$('mFing').classList.toggle('mhide',this.checked)};
  $('mAddSet').onclick=function(){var b=this;if(DR.indexOf(t.id)<0)DR.push(t.id);saveDraft();b.textContent='Adicionada ao set';setTimeout(function(){b.textContent='+ Meu set'},1600)};
  $('mAddRev').onclick=function(){var b=this;if(window.SRS)SRS.rec('t:'+t.id,'Melodia: '+t.n,'melodias.html#t/'+t.id,false);b.textContent='Marcada para revisar';setTimeout(function(){b.textContent='Revisar depois'},1600)};
  $('mAddNb').onclick=function(){var b=this;nbAdd(t.n+' ('+(TYPE_PT[t.t]||t.t)+')',abc.replace(/^X:1\n/,'X:1\nT:'+t.n+'\n'));b.textContent='Salva no caderno';setTimeout(function(){b.textContent='Salvar no caderno'},1600)};
  (function(){var R=(window.MREC||{})[t.id];if(!R||!R.length)return;$('mRec').hidden=false;$('mRecL').innerHTML=R.map(function(r){return'<p class="mwset"><a href="https://thesession.org/recordings/'+r[0]+'" target="_blank" rel="noopener">'+esc(r[1])+'</a></p>'}).join('')+'<p><a class="mlink" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query='+encodeURIComponent(t.n.replace(/, (The|A)$/,'')+' irish tin whistle')+'">Procurar no YouTube</a></p>'})();
  scrollTo(0,0);document.title=t.n+' · Melodias de tin whistle';
}

/* ===== Conversor ABC: cole o ABC, veja a partitura e o dedilhado, ajuste o tom e baixe ===== */
var EXEMPLO='X:1\nT:Exemplo (Kesh Jig)\nM:6/8\nL:1/8\nK:Gmaj\n|:G3 GAB|A3 ABd|edd gdd|edB dBA|\nG3 GAB|A3 ABd|edd gdB|1 AGF G3:|2 AGF G2A||';
var OKSET=[62,64,65,66,67,69,71,72,73,74,76,77,78,79,81,83];
function pitchesOf(abc){var v=ABCJS.parseOnly(abc)[0];if(!v)return null;var q=v.setUpAudio({}),p=[];q.tracks.forEach(function(tr){tr.forEach(function(e){if(e.cmd==='note')p.push(e.pitch)})});return{v:v,q:q,p:p}}
function fits(p,s){for(var i=0;i<p.length;i++)if(OKSET.indexOf(p[i]+s)<0)return false;return p.length>0}
function normAbc(t){t=t.replace(/\r/g,'').trim();if(!t)return'';
  var parts=t.split(/\n\s*\n(?=X:)/);t=parts[0];if(!/^X:/m.test(t))t='X:1\n'+t;
  if(!/^K:/m.test(t))return t;return t+'\n'}
function conv(){
  stop();$('mList').hidden=true;var V=$('mView');V.hidden=false;
  V.innerHTML='<p><a href="#" class="mback" id="mBack">← Voltar às melodias</a></p>'+
   '<h1 class="tw-title">Conversor ABC</h1>'+
   '<p class="tw-lead">Cole uma melodia em notação ABC (de qualquer site, como a The Session ou o abcnotation.com) e veja a partitura, o dedilhado do whistle em Ré, o áudio e os arquivos para baixar.</p>'+
   '<div class="card-s"><label class="cl" for="cIn">Texto ABC</label><textarea id="cIn" rows="9" spellcheck="false" placeholder="X:1&#10;T:Nome da melodia&#10;M:4/4&#10;L:1/8&#10;K:D&#10;|:d2 fd Adfd|..."></textarea>'+
   '<div class="mrow"><button id="cEx" class="mlink" type="button">Colocar um exemplo</button><button id="cClr" class="mlink" type="button">Limpar</button>'+
   '<label>Tom <select id="cTr"><option value="auto">Ajustar ao whistle em Ré (automático)</option><option value="0">Sem transpor</option>'+
   [-12,-11,-10,-9,-8,-7,-6,-5,-4,-3,-2,-1,1,2,3,4,5,6,7,8,9,10,11,12].map(function(n){return'<option value="'+n+'">'+(n>0?'+':'')+n+' semitons</option>'}).join('')+'</select></label></div>'+
   '<p class="mut" id="cMsg" aria-live="polite"></p></div>'+
   '<div id="cOut" hidden>'+
   '<div class="card-s mplayer"><button id="mPlay" class="mplay" type="button">▶ Tocar</button>'+
   '<label>Andamento <input id="mBpm" type="range" min="40" max="180" value="90"> <output id="mBpmV">90</output></label>'+
   '<label class="chk"><input id="mLoop" type="checkbox"> <span>Repetir</span></label>'+
   '<label class="chk"><input id="mLow" type="checkbox"> <span>Low whistle (uma oitava abaixo)</span></label>'+
   '<div class="mbarwrap"><div id="mProg"></div></div></div>'+
   '<p class="mrange" id="mRange"></p>'+
   '<div class="card-s"><div id="mPaper"></div></div>'+
   '<div class="card-s"><h2>Dedilhado, nota por nota</h2><p class="mut">Seis círculos = furos, de cima para baixo (escuros = fechados). <b>↑</b> = 2ª oitava, sopro mais forte.</p><div id="mFing"></div></div>'+
   '<div class="card-s noprint"><h2>Baixar</h2><div class="mrow"><button class="mlink" id="dAbc" type="button">ABC (.abc)</button><button class="mlink" id="dSvg" type="button">Partitura (.svg)</button><button class="mlink" id="dMid" type="button">Áudio MIDI (.mid)</button><button class="mlink" id="dNb" type="button">Salvar no caderno</button><button class="mlink" id="dPrn" type="button">Imprimir ou salvar em PDF</button></div><p class="mut" id="dMsg"></p></div></div>';
  $('mBack').onclick=function(e){e.preventDefault();stop();location.hash=''};
  wireLow();
  var ta=$('cIn'),timer;
  var cur={abc:'',shift:0};
  function run(){
    var raw=normAbc(ta.value);var out=$('cOut'),msg=$('cMsg');
    if(!raw){out.hidden=true;msg.textContent='';return}
    if(!/^K:/m.test(raw)){out.hidden=true;msg.textContent='Falta a linha K: (tonalidade), por exemplo K:D. Sem ela não dá para desenhar a partitura.';return}
    var A;try{A=pitchesOf(raw)}catch(e){A=null}
    if(!A||!A.p.length){out.hidden=true;msg.textContent='Não encontrei notas nesse texto. Confira se é ABC válido.';return}
    var sel=$('cTr').value,sh=0,info='';
    if(sel==='auto'){
      var order=[0];for(var k=1;k<=12;k++){order.push(-k,k)}
      var f=order.filter(function(s){return fits(A.p,s)})[0];
      if(f===undefined){sh=0;info='Nenhum tom coloca todas as notas no whistle em Ré; mostrei sem transpor (as notas fora do alcance aparecem com ?).'}
      else{sh=f;info=f===0?'A melodia já cabe no whistle em Ré, sem transpor.':'Transposta '+(f>0?'+':'')+f+' semitons para caber no whistle em Ré.'}
    }else{sh=+sel;info=fits(A.p,sh)?'Cabe no whistle em Ré.':'Com esse tom, algumas notas ficam fora do whistle em Ré (marcadas com ?).'}
    msg.textContent=sh!==0&&sel==='auto'?'':'';
    out.hidden=false;cur.shift=sh;
    var rg=$('mRange');rg.textContent=info;rg.className='mrange '+(fits(A.p,sh)?'ok':'warn');
    var w=Math.max(260,$('mPaper').clientWidth||$('mView').clientWidth-48);
    var tune=ABCJS.renderAbc('mPaper',raw,{add_classes:true,visualTranspose:sh,paddingtop:6,paddingbottom:6,paddingleft:0,paddingright:0,staffwidth:w-8,scale:1,wrap:{minSpacing:1.7,maxSpacing:2.8,preferredMeasuresPerLine:w<520?2:4}})[0];
    var seq=tune.setUpAudio({}),base=ABCJS.parseOnly(raw)[0];base.setUpAudio({});
    $('mFing').innerHTML='';$('mFing').append(fingering(base,sh));
    cur.abc=raw;cur.seq=base.setUpAudio({});var mt=/^M:\s*(\S+)/m.exec(raw);cur.meter=mt?mt[1]:'4/4';
    $('mPlay').onclick=function(){if(playing)stop();else play(cur.seq,cur.meter,+$('mBpm').value,true,cur.shift)};
    window.__mRe=function(){if($('cIn')&&!$('mView').hidden)run()};
  }
  var bpm=$('mBpm');bpm.oninput=function(){$('mBpmV').textContent=bpm.value};
  ta.oninput=function(){clearTimeout(timer);timer=setTimeout(run,350)};
  $('cTr').onchange=run;
  $('cEx').onclick=function(){ta.value=EXEMPLO;run()};
  $('cClr').onclick=function(){ta.value='';run();ta.focus()};
  function nameOf(ext){var t=/^T:\s*(.+)$/m.exec(cur.abc);return(t?t[1]:'melodia').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-').toLowerCase()+ext}
  async function save(name,data){var m=$('dMsg');
    try{var dl=(typeof claude!=='undefined')?await claude.use('downloads'):null;
      if(dl){await dl.save({filename:name,data:data});m.textContent='Arquivo enviado para download: '+name;return}}catch(e){if(e&&e.code==='declined'){m.textContent='Download cancelado.';return}}
    try{var b=new Blob([data]),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();m.textContent='Arquivo baixado: '+name}catch(e){m.textContent='Não foi possível baixar neste modo de exibição. Abra o app em uma aba do navegador.'}}
  $('dAbc').onclick=function(){save(nameOf('.abc'),new TextEncoder().encode(cur.abc))};
  $('dSvg').onclick=function(){var s=$('mPaper').querySelector('svg');if(!s)return;var x=s.cloneNode(true);x.setAttribute('xmlns','http://www.w3.org/2000/svg');x.style.color='#000';x.setAttribute('style','color:#000');save(nameOf('.svg'),new TextEncoder().encode('<?xml version="1.0" encoding="UTF-8"?>\n'+x.outerHTML.replace(/currentColor/g,'#000')))};
  $('dMid').onclick=function(){try{var m=ABCJS.synth.getMidiFile(cur.abc,{midiOutputType:'binary',midiTranspose:cur.shift});save(nameOf('.mid'),m[0])}catch(e){$('dMsg').textContent='Não consegui gerar o MIDI deste ABC.'}};
  $('dPrn').onclick=function(){window.print()};
  $('dNb').onclick=function(){var tt=/^T:\s*(.+)$/m.exec(cur.abc);if(!cur.abc)return;nbAdd(tt?tt[1]:'Sem título',cur.abc);$('dMsg').textContent='Salvo no caderno (aba Melodias > Caderno).'};
  if(window.__convAbc){ta.value=window.__convAbc;window.__convAbc=null;run()}
  scrollTo(0,0);document.title='Conversor ABC · Melodias de tin whistle';
}
function route(){
  var m=/^#t\/(\d+)(?:\/(\d+))?(?:\/(low))?/.exec(location.hash),mt=/^#tipo\/(.+)$/.exec(location.hash);
  var ms=/^#set\/([\d.]+)(?:\/(.*))?$/.exec(location.hash);
  if(ms){var ids=ms[1].split('.').map(Number).filter(function(i){return BYID[i]});if(ids.length){DR=ids;saveDraft();st.tab='meus';st.type='';var nm='';try{nm=decodeURIComponent(ms[2]||'')}catch(e){}window.__pendName=nm}}
  if(location.hash==='#sets'){st.tab='sets';st.type='';st.shown=60}
  if(mt){st.type=decodeURIComponent(mt[1]);st.tab='pop';st.shown=60;buildFilters()}
  if(location.hash==='#conv')conv();else if(m){if(m[3]){OCT=0;try{localStorage.setItem('tw-low','1')}catch(e){}}view(+m[1],+m[2]||0)}else{stop();$('mView').hidden=true;$('mList').hidden=false;document.title='Melodias de tin whistle';render()}
}
$('mTabs').onclick=function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.t==='conv'){location.hash='#conv';return}st.tab=b.dataset.t;st.shown=60;render()};
$('mQ').oninput=function(){st.q=this.value;st.shown=60;render()};
$('mKey').onchange=function(){st.key=this.value;st.shown=60;render()};
$('mOk').onchange=function(){st.ok=this.checked;st.shown=60;render()};
$('mMore').onclick=function(){st.shown+=60;render()};
var qp='';try{qp=new URLSearchParams(location.search).get('q')||''}catch(e){}if(qp){st.q=qp;$('mQ').value=qp}
saveFav();buildFilters();window.addEventListener('hashchange',route);var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){window.__mRe&&window.__mRe()},250)});route();
})();
