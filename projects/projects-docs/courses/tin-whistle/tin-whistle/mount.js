(function(){
  var cfg=window.TW_CFG||{};
  var base=(window.Trilha&&window.Trilha.list||[]).filter(function(c){return c.id==='musica';})[0];
  var host=document.getElementById('musicaRoot');
  if(!base||!host){return;}
  var st=document.createElement('style'); st.textContent=base.css; document.head.appendChild(st);
  host.innerHTML=base.html;
  if(cfg.repo){ var t=document.getElementById('mbType'); if(t) t.insertAdjacentHTML('beforebegin','<div class="row" id="mbScope" style="margin-bottom:8px"></div>'); }
  window.__escolaMode='whistle'; window.__escolaNav=cfg.nav; window.__escolaStart=cfg.start; window.__escolaRepo=cfg.repo||'';
  var sc=document.createElement('script'); sc.src='app/musica-app.js';
  sc.onerror=function(){host.insertAdjacentHTML('afterbegin','<p>Não consegui carregar o conteúdo. Recarregue a página.</p>');};
  document.body.appendChild(sc);
})();
