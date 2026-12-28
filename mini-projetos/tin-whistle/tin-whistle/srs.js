/* revisão espaçada simples (caixas de Leitner), guardada em localStorage */
(function(){
var KEY='tw-srs',GAP=[0,1,3,7,16,35];
function today(){var d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/864e5)}
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){return{}}}
function save(o){try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
var SRS={
  /* ok=false cria ou rebaixa o item; ok=true só promove um item que já existe */
  rec:function(key,name,link,ok){var o=load(),it=o[key];
    if(!it){if(ok)return;it=o[key]={n:name,l:link,b:0,d:today(),m:0}}
    it.n=name||it.n;it.l=link||it.l;
    if(ok){it.b=Math.min(GAP.length-1,it.b+1);it.d=today()+GAP[it.b];if(it.b>=GAP.length-1&&it.m===0)it.m=1}
    else{it.b=0;it.d=today();it.m=0}
    save(o)},
  grade:function(key,ok){var o=load();if(!o[key])return;if(ok){o[key].b=Math.min(GAP.length-1,o[key].b+1);o[key].d=today()+GAP[o[key].b]}else{o[key].b=0;o[key].d=today()+1}save(o)},
  remove:function(key){var o=load();delete o[key];save(o)},
  all:function(){var o=load();return Object.keys(o).map(function(k){var x=o[k];x.k=k;return x})},
  due:function(){var t=today();return SRS.all().filter(function(x){return x.d<=t}).sort(function(a,b){return a.b-b.b||a.d-b.d})},
  kind:function(k){return({n:'Nota',i:'Intervalo',r:'Ritmo',l:'Lição do low whistle',e:'Lição extra',t:'Melodia'})[k.charAt(0)]||'Item'}
};
window.SRS=SRS})();

;(function(){window.TWAct=function(){try{var n=new Date(),k=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0');
var d=JSON.parse(localStorage.getItem('tw-days')||'[]');if(d.indexOf(k)<0){d.push(k);d=d.slice(-400);localStorage.setItem('tw-days',JSON.stringify(d))}
var a=JSON.parse(localStorage.getItem('tw-act')||'{}');a[k]=(a[k]||0)+1;var ks=Object.keys(a).sort();if(ks.length>400)ks.slice(0,ks.length-400).forEach(function(x){delete a[x]});localStorage.setItem('tw-act',JSON.stringify(a))}catch(e){}}})();
