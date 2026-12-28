/* Início em formato de painel: perfil, formações e atividade recente (dados do navegador) */
(function(){
var main=document.querySelector('main.tw-page');if(!main)return;
function J(k,d){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}}
function S(k){try{return localStorage.getItem(k)||''}catch(e){return ''}}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function dk(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function arr(k){var v=J(k,[]);return Array.isArray(v)?v:[]}
var MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
var IC={
 cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
 flame:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.4 1 2 2 2-.5-3 0-5 1-8z"/>',
 book:'<path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2z"/><path d="M22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
 goal:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
 low:'<rect x="9" y="2" width="6" height="20" rx="2"/><circle cx="12" cy="8" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="16" r="1"/>',
 note:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
 spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>'};
function ic(n,c){return '<svg class="'+(c||'')+'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+IC[n]+'</svg>'}
function sec(cls,label,html){var s=document.createElement('section');s.className=cls;s.setAttribute('aria-label',label);s.innerHTML=html;return s}

var days=arr('tw-days').slice().sort(),act=J('tw-act',{})||{};
var som=arr('escola-som').length,low=arr('tw-low-done').length,ext=arr('tw-extra-done').length,fav=arr('tw-fav').length;
var T={som:81,low:20,ext:13};
function streak(){var n=0,c=new Date();if(days.indexOf(dk(c))<0)c.setDate(c.getDate()-1);while(days.indexOf(dk(c))>=0){n++;c.setDate(c.getDate()-1)}return n}
function weekN(){var n=0,c=new Date(),dow=(c.getDay()+6)%7;c.setDate(c.getDate()-dow);for(var i=0;i<7;i++){if(days.indexOf(dk(c))>=0)n++;c.setDate(c.getDate()+1)}return n}
var goal=Math.max(1,Math.min(7,+S('tw-goal')||3));
var name=S('escola-nome').trim();
function dstr(k){var p=k.split('-');return +p[2]+' '+MES[+p[1]-1]+' '+p[0]}

/* ---- perfil ---- */
var since=days.length?'Praticando desde '+dstr(days[0]):'Ainda sem dias de prática registrados';
var st=streak();
var prof=sec('tw-prof','Seu perfil',
 '<div class="pf-av" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-width="2"/><g transform="rotate(-35 60 60)"><path d="M14 50q-3 10 0 20l22 3V47z" fill="#efe4c4"/><rect x="34" y="46" width="62" height="28" rx="6" fill="#e8c36a"/><rect x="38" y="42" width="14" height="6" rx="3" fill="#17382a"/><g fill="#17382a"><circle cx="54" cy="60" r="3.6"/><circle cx="62" cy="60" r="3.6"/><circle cx="70" cy="60" r="3.6"/><circle cx="79" cy="60" r="3.6"/><circle cx="87" cy="60" r="3.6"/></g></g></svg></div>'
+'<div class="pf-b"><div class="pf-h"><h2 id="pfN">'+(name?'Olá, '+esc(name):'Olá, bem-vindo')+'</h2><button type="button" class="pf-ed" id="pfEd" aria-label="Editar nome" title="Editar nome">'+ic('edit')+'</button></div>'
+'<form class="pf-f" id="pfF" hidden><label class="sr" for="pfI">Seu nome</label><input id="pfI" type="text" maxlength="60" autocomplete="name" placeholder="Como quer ser chamado?"><button class="tw-btn" type="submit">Salvar</button></form>'
+'<ul class="pf-l">'
+'<li>'+ic('cal')+'<span>'+since+'</span></li>'
+'<li>'+ic('flame')+'<span>Sequência atual: <b>'+st+'</b> '+(st===1?'dia':'dias')+'</span></li>'
+'<li>'+ic('book')+'<span>Lições concluídas: <b>'+(som+low+ext)+'</b> de '+(T.som+T.low+T.ext)+'</span></li>'
+'<li>'+ic('star')+'<span>Melodias favoritas: <b>'+fav+'</b></span></li>'
+'<li>'+ic('goal')+'<span>Meta da semana: <b>'+weekN()+'</b> de '+goal+' dias</span></li></ul></div>');

/* ---- formações ---- */
function chip(n,t){return n>=t?['ok','Concluído']:n>0?['go','Em andamento']:['no','Não iniciado']}
function item(href,icn,title,sub,n,t){var c=chip(n,t),p=Math.round(Math.min(100,n/t*100));
 return '<li class="fm-i fm-'+c[0]+'"><span class="fm-dot" aria-hidden="true"></span><a class="fm-c" href="'+href+'"><span class="fm-ic">'+ic(icn)+'</span><span class="fm-t"><b>'+title+'</b><small>'+sub+'</small>'
 +'<span class="fm-bar" role="img" aria-label="'+p+'% concluído"><i style="width:'+p+'%"></i></span><em>'+n+' de '+t+' lições</em></span><span class="fm-chip">'+c[1]+'</span><span class="fm-go" aria-hidden="true">›</span></a></li>'}
var form=sec('tw-form','Minhas formações',
 '<h2>Minhas formações</h2><ol class="fm-l">'
 +item('curso.html','book','Curso de tin whistle','Leitura musical e tin whistle, do primeiro sopro aos ornamentos',som,T.som)
 +item('low.html','low','Curso de low whistle','Pegada, sopro, deslizes e slow airs no grave',low,T.low)
 +item('extra.html','spark','Curso extra','Whistle em Dó, modos, ornamentos e estilos regionais',ext,T.ext)
 +'</ol><a class="fm-all" href="curso.html">Ver todos os cursos</a>');

/* ---- atividade recente ---- */
function rel(k){var a=new Date(),b=new Date(k+'T12:00:00');a.setHours(12,0,0,0);var n=Math.round((a-b)/864e5);return n<=0?'Hoje':n===1?'Ontem':'há '+n+' dias'}
var last=days.slice(-4).reverse(),rows='';
last.forEach(function(k){var n=+act[k]||0;rows+='<li><span class="rc-ic">'+ic('note')+'</span><span class="rc-t"><b>Dia de prática</b><small>'+(n?n+(n===1?' sessão registrada':' sessões registradas'):'Prática registrada')+' · '+dstr(k)+'</small></span><span class="rc-r">'+rel(k)+'</span></li>'});
var recent=sec('tw-recent','Atividade recente','<h2>Atividade recente</h2>'+(rows?'<ul class="rc-l">'+rows+'</ul>':'<p class="rc-e">Nada por aqui ainda. Abra uma melodia e toque por alguns minutos para registrar o seu primeiro dia.</p><a class="tw-btn" href="melodias.html">Escolher uma melodia</a>'));

var hero=main.querySelector('.tw-hero');
main.insertBefore(prof,main.firstChild);
var wk=main.querySelector('.tw-week'),col=document.createElement('div');col.className='tw-colr';if(wk)col.appendChild(wk);col.appendChild(recent);
if(hero)hero.after(form,col);else main.append(form,col);

var ed=document.getElementById('pfEd'),fm=document.getElementById('pfF'),inp=document.getElementById('pfI');
ed.onclick=function(){fm.hidden=!fm.hidden;if(!fm.hidden){inp.value=name;inp.focus()}};
fm.onsubmit=function(e){e.preventDefault();name=inp.value.trim();try{localStorage.setItem('escola-nome',name)}catch(x){}
 document.getElementById('pfN').textContent=name?'Olá, '+name:'Olá, bem-vindo';fm.hidden=true;ed.focus()};
})();
