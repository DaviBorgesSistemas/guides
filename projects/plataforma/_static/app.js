
(function(){
var R=window.PD_ROOT||'',d=document,rt=d.documentElement;
d.getElementById('theme').onclick=function(){var t=rt.dataset.theme==='dark'?'light':'dark';rt.dataset.theme=t;localStorage.setItem('pd-theme',t);mermaidRender()};
/* busca global (índice carregado só no primeiro foco) */
var q=d.getElementById('q'),res=d.getElementById('res'),loaded=false;
function load(cb){if(window.PD_INDEX)return cb();var s=d.createElement('script');s.src=R+'_static/search-index.js';s.onload=cb;d.head.appendChild(s)}
function esc(s){return s.replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function run(){var t=q.value.trim().toLowerCase();if(t.length<2){res.hidden=true;return}
 var w=t.split(/\s+/),out=[];
 PD_INDEX.forEach(function(e){var hay=(e.t+' '+e.h+' '+e.x).toLowerCase(),ok=w.every(function(k){return hay.indexOf(k)>=0});if(!ok)return;
  var i=hay.indexOf(w[0]),sn=i>=0?e.x.slice(Math.max(0,i-50),i+110):'';var score=(e.t.toLowerCase().indexOf(w[0])>=0?2:0)+(e.p.toLowerCase().indexOf(w[0])>=0?1:0);out.push({e:e,sn:sn,s:score})});
 out.sort(function(a,b){return b.s-a.s});
 res.innerHTML=out.slice(0,12).map(function(o){return '<a href="'+R+o.e.u+'"><b>'+esc(o.e.t)+'</b> · '+esc(o.e.p)+'<small>'+esc(o.sn)+'</small></a>'}).join('')||'<a>Nada encontrado</a>';res.hidden=false}
q.addEventListener('input',function(){load(run)});q.addEventListener('focus',function(){load(function(){})});
d.addEventListener('click',function(e){if(!e.target.closest('.search'))res.hidden=true});
/* mermaid */
var mm=null;
window.mermaidRender=function(){var n=d.querySelectorAll('pre.mermaid');if(!n.length)return;
 import(window.PD_MERMAID||'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs').then(function(m){mm=m.default;
  var dk=rt.dataset.theme==='dark';mm.initialize({startOnLoad:false,theme:dk?'dark':'default',securityLevel:'loose',themeVariables:dk?{pieTitleTextColor:'#e7edf3',pieLegendTextColor:'#e7edf3',pieSectionTextColor:'#ffffff',pieStrokeColor:'#171e26',pieOuterStrokeColor:'#171e26',textColor:'#e7edf3'}:{}});
  n.forEach(function(p){p.removeAttribute('data-processed');p.textContent=p.dataset.src});mm.run({nodes:n})}).catch(function(){})};
mermaidRender();
/* toc ativo */
var tl=[].slice.call(d.querySelectorAll('.toc a'));if(tl.length&&'IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){tl.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-80px 0px -70% 0px'});
 tl.forEach(function(a){var h=d.getElementById(a.getAttribute('href').slice(1));if(h)io.observe(h)})}
/* home: filtros */
var grid=d.getElementById('grid');if(grid){var est='',txt='';var apply=function(){[].forEach.call(grid.children,function(c){c.hidden=!((!est||c.dataset.e===est)&&(!txt||c.dataset.q.indexOf(txt)>=0))})};
 [].forEach.call(d.querySelectorAll('.filters button'),function(b){b.onclick=function(){est=b.dataset.e;[].forEach.call(d.querySelectorAll('.filters button'),function(x){x.classList.toggle('on',x===b)});apply()}});
 d.getElementById('fq').oninput=function(e){txt=e.target.value.toLowerCase();apply()}}
/* protótipos */
var fr=d.getElementById('frame');if(fr){var links=[].slice.call(d.querySelectorAll('.vlist a'));
 var sel=function(i){var a=links[i]||links[0];links.forEach(function(x){x.classList.toggle('on',x===a)});fr.src=a.dataset.f;var r=a.dataset.r==='1';d.getElementById('sizes').hidden=!r;d.getElementById('fixed').hidden=r;fr.style.width='100%';[].forEach.call(d.querySelectorAll('#sizes button'),function(x){x.classList.toggle('on',x.dataset.w==='100%')});d.getElementById('open').href=a.dataset.f};
 links.forEach(function(a,i){a.onclick=function(e){e.preventDefault();history.replaceState(null,'','#'+i);sel(i)}});sel(parseInt(location.hash.slice(1))||0);
 [].forEach.call(d.querySelectorAll('#sizes button'),function(b){b.onclick=function(){[].forEach.call(d.querySelectorAll('#sizes button'),function(x){x.classList.toggle('on',x===b)});fr.style.width=b.dataset.w==='100%'?'100%':b.dataset.w+'px'}})}
/* design */
var df=d.getElementById('dframe');if(df){var op=d.getElementById('open');op.href=df.getAttribute('src');
 [].forEach.call(d.querySelectorAll('.vbar button'),function(b){b.onclick=function(){[].forEach.call(d.querySelectorAll('.vbar button'),function(x){x.classList.toggle('on',x===b)});df.src=b.dataset.d;op.href=b.dataset.d}})}
/* lightbox */
var lb=d.getElementById('lb');if(lb){d.querySelectorAll('.asset a').forEach(function(a){a.onclick=function(e){if(e.ctrlKey||e.metaKey)return;e.preventDefault();lb.querySelector('img').src=a.href;lb.hidden=false}});lb.onclick=function(){lb.hidden=true}}
})();
