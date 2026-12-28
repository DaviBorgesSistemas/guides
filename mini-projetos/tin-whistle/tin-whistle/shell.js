(function(){
  var KEY='tw-theme';
  function saved(){try{return localStorage.getItem(KEY)}catch(e){return null}}
  function apply(t){document.documentElement.setAttribute('data-theme',t)}
  var mq=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)');
  apply(saved()||(mq&&mq.matches?'dark':'light'));
  if(mq&&mq.addEventListener)mq.addEventListener('change',function(e){if(!saved())apply(e.matches?'dark':'light')});
  var page=document.body.getAttribute('data-page')||'';
  var items=[['inicio','index.html','Início'],['construir','calculadora.html','Construir'],['curso','curso.html','Curso'],['musicas','musicas.html','Músicas'],['melodias','melodias.html','Melodias'],['descobrir','descobrir.html','Descobrir'],['ferramentas','ferramentas.html','Ferramentas']];
  var icons={"inicio": "<path d=\"M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z\"/>", "construir": "<rect x=\"9\" y=\"2\" width=\"6\" height=\"20\" rx=\"2\"/><circle cx=\"12\" cy=\"8\" r=\"1\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"12\" cy=\"16\" r=\"1\"/>", "curso": "<path d=\"M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2z\"/><path d=\"M22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z\"/>", "musicas": "<path d=\"M9 18V5l11-2v13\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><circle cx=\"17\" cy=\"16\" r=\"3\"/>", "melodias": "<circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"M20 20l-4-4\"/>", "ferramentas": "<path d=\"M12 3v18\"/><path d=\"M12 5l6 15H6z\"/><path d=\"M9 13l6-3\"/>", "descobrir": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M15.5 8.5l-2 5-5 2 2-5z\"/>"};
  var h='<div class="in"><a class="tw-brand" href="index.html"><svg viewBox="0 0 32 32" aria-hidden="true" style="overflow:visible"><g transform="rotate(-35 16 16)"><path d="M.5 11.6Q-.8 16 .5 20.4L8.5 21.6V10.4Z" fill="#efe4c4" stroke="#0b1810" stroke-width="1"/><rect x="8" y="11" width="22" height="10" rx="2" fill="#e3b45a" stroke="#0b1810" stroke-width="1.2"/><rect x="9.6" y="9.7" width="5.2" height="2" rx="1" fill="#0b1810"/><circle cx="14.5" cy="16" r="1.35" fill="#0b1810"/><circle cx="17.2" cy="16" r="1.35" fill="#0b1810"/><circle cx="19.9" cy="16" r="1.35" fill="#0b1810"/><circle cx="23.2" cy="16" r="1.35" fill="#0b1810"/><circle cx="25.9" cy="16" r="1.35" fill="#0b1810"/><circle cx="28.6" cy="16" r="1.35" fill="#0b1810"/></g></svg><span>Tin whistle<small>a flauta irlandesa</small></span></a></div>';
  var dock='<nav class="tw-dock" aria-label="Plataforma">'+items.map(function(i){return '<a href="'+i[1]+'"'+(i[0]===page?' aria-current="page"':'')+' aria-label="'+i[2]+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+icons[i[0]]+'</svg><span>'+i[2]+'</span></a>';}).join('')+'</nav>';
  var el=document.createElement('header'); el.className='tw-bar'; el.innerHTML=h;
  document.body.insertBefore(el,document.body.firstChild);
  var tb=document.createElement('button'); tb.className='tw-theme'; tb.type='button'; tb.setAttribute('aria-label','Alternar tema claro/escuro');
  tb.innerHTML='<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  tb.onclick=function(){var n=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';apply(n);try{localStorage.setItem(KEY,n)}catch(e){}};
  var tools=document.createElement('div');tools.className='tw-tools';tools.appendChild(tb);
  var FS=['','112','125'],fi=0,rm='0';try{fi=Math.max(0,FS.indexOf(localStorage.getItem('tw-fs')||''));rm=localStorage.getItem('tw-rm')||'0'}catch(e){}
  function applyA(){var h=document.documentElement;if(FS[fi])h.setAttribute('data-fs',FS[fi]);else h.removeAttribute('data-fs');if(rm==='1')h.setAttribute('data-rm','1');else h.removeAttribute('data-rm')}
  applyA();
  var ab=document.createElement('button');ab.className='tw-theme tw-aa';ab.type='button';ab.setAttribute('aria-label','Tamanho do texto');ab.innerHTML='<span aria-hidden="true">Aa</span>';
  ab.onclick=function(){fi=(fi+1)%FS.length;try{localStorage.setItem('tw-fs',FS[fi])}catch(e){}applyA();ab.title='Texto '+(FS[fi]||'100')+'%'};
  var mb=document.createElement('button');mb.className='tw-theme tw-mo';mb.type='button';mb.setAttribute('aria-label','Reduzir animações');mb.setAttribute('aria-pressed',rm==='1');mb.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 4v16" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>';
  mb.onclick=function(){rm=rm==='1'?'0':'1';try{localStorage.setItem('tw-rm',rm)}catch(e){}mb.setAttribute('aria-pressed',rm==='1');applyA()};
  var sk=document.createElement('a');sk.className='tw-skip';sk.href='#main';sk.textContent='Pular para o conteúdo';sk.onclick=function(e){var m=document.querySelector('main');if(m){e.preventDefault();m.tabIndex=-1;m.focus()}};document.body.insertBefore(sk,document.body.firstChild);
  tools.append(ab,mb);
  function fixSvg(){[].forEach.call(document.querySelectorAll('svg[role="img"]:not([aria-label]):not([aria-labelledby])'),function(v){if(!v.querySelector('title'))v.setAttribute('aria-label','Partitura')})}
  fixSvg();try{new MutationObserver(function(){fixSvg()}).observe(document.body,{childList:true,subtree:true})}catch(e){}

  /* layout em painel: menu lateral e barra de topo (telas largas) */
  function cnt(k){try{var v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v.length:0}catch(e){return 0}}
  var counts={curso:cnt('escola-som')+cnt('tw-low-done')+cnt('tw-extra-done'),melodias:cnt('tw-fav')};
  var brand=h.replace('<div class="in">','').replace(/<\/div>$/,'').replace('class="tw-brand"','class="tw-brand tw-sbrand"');
  var side=document.createElement('aside');side.className='tw-side';
  side.innerHTML=brand+'<nav class="tw-snav" aria-label="Menu principal">'+items.map(function(i){var c=counts[i[0]];return '<a href="'+i[1]+'"'+(i[0]===page?' aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true">'+icons[i[0]]+'</svg><span>'+i[2]+'</span>'+(c?'<em class="ct" aria-label="'+c+(i[0]==='curso'?' lições concluídas':' favoritas')+'">'+c+'</em>':'')+'</a>'}).join('')+'</nav>'
   +'<svg class="tw-sdeco" viewBox="0 0 268 220" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><g stroke-width="1" opacity=".5"><path d="M0 60h268M0 78h268M0 96h268M0 114h268M0 132h268"/></g><g stroke-width="2"><circle cx="58" cy="114" r="7" fill="currentColor"/><path d="M65 114V62"/><circle cx="112" cy="96" r="7" fill="currentColor"/><path d="M119 96V48"/><circle cx="166" cy="78" r="7" fill="currentColor"/><path d="M173 78V30"/><path d="M119 48l54-18"/><circle cx="220" cy="132" r="7" fill="currentColor"/><path d="M227 132V84"/></g><g transform="rotate(-24 134 180)" stroke-width="2"><rect x="34" y="168" width="200" height="24" rx="12"/><circle cx="108" cy="180" r="4" fill="currentColor"/><circle cx="128" cy="180" r="4" fill="currentColor"/><circle cx="148" cy="180" r="4" fill="currentColor"/><circle cx="178" cy="180" r="4" fill="currentColor"/><circle cx="198" cy="180" r="4" fill="currentColor"/><circle cx="218" cy="180" r="4" fill="currentColor"/></g></svg>';
  document.body.insertBefore(side,document.body.firstChild);
  var TT={inicio:'Início',construir:'Construir',curso:'Curso',musicas:'Músicas',melodias:'Melodias',descobrir:'Descobrir',ferramentas:'Ferramentas'};
  var top=document.createElement('div');top.className='tw-top';
  top.innerHTML='<p class="tw-top-t">'+(TT[page]||(document.title.split(/[:·|]/)[0]||'Tin whistle').trim())+'</p><form class="tw-srch" role="search" action="melodias.html" method="get"><label class="sr" for="twq">Buscar melodia</label><input id="twq" type="search" name="q" placeholder="Buscar melodia…" autocomplete="off"><button type="submit" aria-label="Buscar"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button></form>';
  top.appendChild(tools);
  /* seta de volta: só aparece quando o curso foi aberto pela Trilha (?from=trilha); acesso direto não muda nada */
  try{
    var VK='tw-voltar-trilha';
    if(/[?&]from=trilha(&|$)/.test(location.search))sessionStorage.setItem(VK,(document.referrer&&document.referrer.indexOf(location.origin)===0&&document.referrer.indexOf('/tin-whistle/')<0)?document.referrer:'../../Trilha-plataforma/index.html');
    var back=sessionStorage.getItem(VK);
    if(back){
      var st=document.createElement('style');st.textContent='.tw-back{flex:none;width:40px;height:40px;margin:-4px 0 -4px -10px;border-radius:50%;display:grid;place-items:center;color:var(--ink);background:var(--soft);border:1px solid var(--line);text-decoration:none}.tw-back:hover{background:var(--accbg,var(--soft))}.tw-back:focus-visible{outline:2px solid var(--acc,currentColor);outline-offset:2px}.tw-back svg{width:20px;height:20px}';
      document.head.appendChild(st);
      var a=document.createElement('a');a.className='tw-back';a.href=back;a.title='Voltar para a trilha';a.setAttribute('aria-label','Voltar para a trilha');
      a.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
      top.insertBefore(a,top.firstChild);
    }
  }catch(e){}
  document.body.insertBefore(top,el.nextSibling);
  document.body.classList.add('tw-lay');
  var d=document.createElement('div'); d.innerHTML=dock; document.body.appendChild(d.firstChild);
})();
