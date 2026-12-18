/* Conta e sincronização do progresso, por pessoa.
   Três modos, escolhidos sozinhos:
   - servidor próprio (config.js com url): login com e-mail e senha, dados no PocketBase;
   - dentro do Claude: conta do Claude + banco do artefato;
   - sem nada disso: tudo salvo só no navegador, como sempre. */
(function(){
var KEYRE=/^(tw-|escola-)/,SKIP=/^tw-sync-/,MAX=200000;
var CFG=(window.TW_BACKEND&&String(window.TW_BACKEND.url||'').replace(/\/+$/,''))||'';
var hasClaude=(typeof claude!=='undefined'&&claude&&typeof claude.use==='function');
var MODE=CFG?'pb':(hasClaude?'claude':'none');
var st={state:'local',name:'',last:'',msg:''},store=null,busy=false,uid='';
var form={mode:'in',mail:'',err:'',wait:false,info:''};

function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lset(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function lrm(k){try{localStorage.removeItem(k)}catch(e){}}
function J(s,d){try{var v=JSON.parse(s);return v==null?d:v}catch(e){return d}}
function hash(s){var h=5381,i;for(i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return h+':'+s.length}
function keys(){var o=[],i,k;try{for(i=0;i<localStorage.length;i++){k=localStorage.key(i);if(KEYRE.test(k)&&!SKIP.test(k))o.push(k)}}catch(e){}return o}
function base(){return J(ls('tw-sync-base'),{})}
function setBase(b){lset('tw-sync-base',JSON.stringify(b))}
function validKey(k){return /^[A-Za-z0-9_\-.~:@+]{1,200}$/.test(k)}
function withTimeout(p,ms){return new Promise(function(res,rej){var t=setTimeout(function(){rej(new Error('timeout'))},ms);p.then(function(v){clearTimeout(t);res(v)},function(e){clearTimeout(t);rej(e)})})}

/* ---------- junta o valor da nuvem com o deste navegador ---------- */
function merge(k,l,c,b){
  var hl=hash(l),hc=hash(c),mono=(k==='tw-days'||k==='tw-act');
  if(!mono&&b===hl)return c;
  if(!mono&&b===hc)return l;
  var a=J(l,undefined),z=J(c,undefined);
  if(Array.isArray(a)&&Array.isArray(z)){
    var seen={},out=[];z.concat(a).forEach(function(x){var s=JSON.stringify(x);if(!seen[s]){seen[s]=1;out.push(x)}});
    if(k==='tw-days')out.sort();
    return JSON.stringify(out)}
  if(a&&z&&typeof a==='object'&&typeof z==='object'&&!Array.isArray(a)&&!Array.isArray(z)){
    var o={},ks=Object.keys(z).concat(Object.keys(a));
    ks.forEach(function(x){
      if(!(x in a)){o[x]=z[x];return}
      if(!(x in z)){o[x]=a[x];return}
      if(typeof a[x]==='number'&&typeof z[x]==='number'){o[x]=Math.max(a[x],z[x]);return}
      if(a[x]&&z[x]&&typeof a[x]==='object'&&typeof z[x]==='object'&&a[x].d!=null&&z[x].d!=null){o[x]=(z[x].d>a[x].d)?z[x]:a[x];return}
      o[x]=a[x]});
    return JSON.stringify(o)}
  return l}

/* ---------- armazenamentos ---------- */
/* interface: getAll() -> {chave:valor}; put({chave:valor}); wipe() */
function claudeStore(coll){return{
  getAll:async function(){var s=await withTimeout(coll.get(),12000),o={};s.docs.forEach(function(d){var x=d.data();if(x&&typeof x.v==='string')o[d.id]=x.v});return o},
  put:async function(map){for(var k in map){await withTimeout(coll.doc(k).set({v:map[k],t:Date.now()}),12000)}},
  wipe:async function(){var s=await coll.get();for(var i=0;i<s.docs.length;i++)await coll.doc(s.docs[i].id).delete()}}}

function pbErr(status,j){var e=new Error('http '+status);e.status=status;e.body=j;return e}
async function api(method,path,body,auth){
  var ctl=new AbortController(),t=setTimeout(function(){ctl.abort()},12000),h={};
  if(body)h['content-type']='application/json';
  var tok=ls('tw-sync-token');if(auth!==false&&tok)h.Authorization=tok;
  var r;try{r=await fetch(CFG+path,{method:method,headers:h,body:body?JSON.stringify(body):undefined,signal:ctl.signal,keepalive:method!=='GET'&&body&&JSON.stringify(body).length<60000})}
  catch(e){clearTimeout(t);var n=new Error('net');n.net=true;throw n}
  clearTimeout(t);
  var j=null;try{j=await r.json()}catch(e){}
  if(!r.ok)throw pbErr(r.status,j);
  return j}
function pbStore(){var rid=null;
  async function rec(){var j=await api('GET','/api/collections/tw_progress/records?perPage=1');var it=j.items&&j.items[0];rid=it?it.id:null;return it||null}
  return{
  getAll:async function(){var it=await rec(),o={};if(it&&it.data&&typeof it.data==='object')Object.keys(it.data).forEach(function(k){if(typeof it.data[k]==='string')o[k]=it.data[k]});return o},
  put:async function(map){var it=await rec(),d=(it&&it.data&&typeof it.data==='object')?it.data:{};d=Object.assign({},d,map);
    if(rid)await api('PATCH','/api/collections/tw_progress/records/'+rid,{data:d});
    else{var r=await api('POST','/api/collections/tw_progress/records',{owner:uid,data:d});rid=r.id}},
  wipe:async function(){var it=await rec();if(it)await api('DELETE','/api/collections/tw_progress/records/'+it.id);rid=null}}}

/* ---------- sincronização ---------- */
async function pull(){
  var cloud=await store.getAll(),changed=false,b=base(),push={},all={};
  Object.keys(cloud).forEach(function(k){all[k]=1});keys().forEach(function(k){all[k]=1});
  Object.keys(all).forEach(function(k){
    if(!validKey(k)||SKIP.test(k)||!KEYRE.test(k))return;
    var l=ls(k),c=cloud[k];
    if(l==null&&c!=null){lset(k,c);b[k]=hash(c);changed=true;return}
    if(c==null&&l!=null){if(l.length<=MAX)push[k]=l;return}
    if(l===c){b[k]=hash(c);return}
    var m=merge(k,l,c,b[k]);
    if(m!==l){lset(k,m);changed=true}
    if(m!==c&&m.length<=MAX)push[k]=m;else b[k]=hash(m)});
  setBase(b);
  await pushMap(push);
  return changed}
async function pushMap(map){
  var ks=Object.keys(map);if(!ks.length)return;
  await store.put(map);var b=base();ks.forEach(function(k){b[k]=hash(map[k])});setBase(b)}
async function sweep(){
  if(!store||busy||ls('tw-sync-off')==='1')return;
  var b=base(),dirty={},n=0;
  keys().forEach(function(k){var v=ls(k);if(v!=null&&validKey(k)&&v.length<=MAX&&b[k]!==hash(v)){dirty[k]=v;n++}});
  if(!n)return;
  busy=true;set('sync');
  try{await pushMap(dirty);stamp()}catch(e){fail(e)}
  busy=false}
function stamp(){var d=new Date();st.last=('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);set('ok')}
function fail(e){var c=e&&e.code,s=e&&e.status;
  if(s===401||s===403){lrm('tw-sync-token');store=null;form.err='Sua sessão expirou. Entre de novo.';set('out');return}
  if(e&&e.net){set('offline');return}
  if(c==='invalid_argument'||s===404)set('readonly');
  else if(c==='quota_exceeded')set('error','O espaço da nuvem acabou. Seu progresso segue salvo neste navegador.');
  else set('error','Não foi possível sincronizar agora. Seu progresso segue salvo neste navegador.')}
async function full(){
  if(busy||!store)return;busy=true;set('sync');
  try{var ch=await pull();stamp();
    if(ch){var done=null;try{done=sessionStorage.getItem('tw-sync-rl')}catch(e){}
      if(!done){try{sessionStorage.setItem('tw-sync-rl','1')}catch(e){}busy=false;location.reload();return}}}
  catch(e){fail(e)}
  busy=false}
function wipeLocal(){keys().forEach(lrm);['tw-sync-base','tw-sync-uid'].forEach(lrm)}

/* ---------- conta (servidor próprio) ---------- */
function authed(j){
  lset('tw-sync-token',j.token);lset('tw-sync-mail',j.record.email||form.mail||'');
  var prev=ls('tw-sync-uid');
  if(prev&&prev!==j.record.id){wipeLocal()}      /* outra pessoa neste navegador: não mistura os dados */
  lset('tw-sync-uid',j.record.id);uid=j.record.id;st.name=ls('tw-sync-mail')||'';
  store=pbStore();form.err='';form.wait=false;
  try{sessionStorage.removeItem('tw-sync-rl')}catch(e){}}
function msgFor(e,creating){var s=e&&e.status,d=e&&e.body&&e.body.data||{};
  if(e&&e.net)return 'Não foi possível falar com o servidor. Confira a internet e tente de novo.';
  if(s===429)return 'Muitas tentativas. Espere um minuto e tente de novo.';
  if(creating){
    if(d.email)return 'Este e-mail já tem conta ou não é válido.';
    if(d.password||d.passwordConfirm)return 'A senha precisa ter pelo menos 8 caracteres e as duas precisam ser iguais.';
    return 'Não foi possível criar a conta. Confira os dados.'}
  if(s===400||s===401)return 'E-mail ou senha incorretos.';
  return 'Algo deu errado no servidor. Tente de novo em instantes.'}
async function doLogin(mail,pw){
  var j=await api('POST','/api/collections/users/auth-with-password',{identity:mail,password:pw},false);authed(j)}
async function doCreate(mail,pw,pw2){
  await api('POST','/api/collections/users/records',{email:mail,password:pw,passwordConfirm:pw2},false);
  await doLogin(mail,pw)}
async function submit(){
  var mail=form.mail.trim(),pw=document.getElementById('tw-ac-pw').value,pw2=form.mode==='new'?document.getElementById('tw-ac-pw2').value:'';
  form.err='';form.info='';
  if(!mail||!pw){form.err='Preencha o e-mail e a senha.';render();return}
  if(form.mode==='new'&&pw!==pw2){form.err='As duas senhas precisam ser iguais.';render();return}
  form.wait=true;render();
  try{if(form.mode==='new')await doCreate(mail,pw,pw2);else await doLogin(mail,pw);
    set('sync');await full();if(st.state==='sync')stamp();startLoops()}
  catch(e){form.wait=false;form.err=msgFor(e,form.mode==='new');render()}}
async function forgot(){
  var mail=form.mail.trim();form.err='';form.info='';
  if(!mail){form.err='Digite o seu e-mail primeiro.';render();return}
  try{await api('POST','/api/collections/users/request-password-reset',{email:mail},false);form.info='Se este e-mail tem conta, enviamos um link para criar uma nova senha.'}
  catch(e){form.err=(e&&e.net)?msgFor(e):'Não foi possível enviar agora. Fale com quem administra o site.'}
  render()}
function logout(clear){
  lrm('tw-sync-token');lrm('tw-sync-mail');store=null;uid='';
  if(clear){wipeLocal();location.reload();return}
  set('out')}

/* ---------- interface ---------- */
var btn=null,panel=null;
var ICON='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a4 4 0 0 1-.6-7.95A6 6 0 0 1 18 9.5a4.2 4.2 0 0 1-.5 8.5z"/><path class="ck" d="M9.5 13.5l2 2 3.5-4"/></svg>';
function label(){var s=st.state;return s==='ok'?'Conta: progresso salvo às '+st.last:s==='sync'?'Conta: sincronizando':s==='local'?'Conta: salvo só neste navegador':s==='out'?'Conta: entrar':s==='off'?'Conta: sincronização pausada':s==='offline'?'Conta: sem conexão com o servidor':s==='readonly'?'Conta: acesso só de leitura':'Conta: erro ao sincronizar'}
function set(s,m){st.state=s;st.msg=m||'';if(btn){btn.setAttribute('aria-label',label());btn.title=label();btn.setAttribute('data-s',s)}render()}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function btnEl(txt,cls,fn){var b=el('button',cls,txt);b.type='button';if(fn)b.onclick=fn;return b}
function field(id,labelTxt,type,auto,val,onin){
  var w=el('div','tw-acctp-f'),l=el('label',null,labelTxt);l.setAttribute('for',id);
  var i=el('input');i.id=id;i.type=type;i.autocomplete=auto;i.required=true;if(val)i.value=val;if(onin)i.oninput=function(){onin(i.value)};
  if(type==='password')i.minLength=8;w.append(l,i);return w}
function renderForm(){
  var f=el('form','tw-acctp-form'),creating=form.mode==='new';
  f.noValidate=true;
  f.appendChild(el('p',null,creating?'Crie uma conta para guardar o seu progresso e continuar de onde parou em qualquer aparelho.':'Entre para guardar o seu progresso e continuar de onde parou em qualquer aparelho.'));
  f.appendChild(field('tw-ac-mail','E-mail','email','email',form.mail,function(v){form.mail=v}));
  f.appendChild(field('tw-ac-pw',creating?'Senha (mínimo 8 caracteres)':'Senha','password',creating?'new-password':'current-password'));
  if(creating)f.appendChild(field('tw-ac-pw2','Repita a senha','password','new-password'));
  var msg=el('p','tw-acctp-e',form.err||'');msg.setAttribute('role','alert');if(!form.err)msg.hidden=true;f.appendChild(msg);
  if(form.info){var inf=el('p','tw-acctp-i',form.info);inf.setAttribute('role','status');f.appendChild(inf)}
  var go=el('button','mplay',form.wait?'Aguarde…':(creating?'Criar conta':'Entrar'));go.type='submit';go.disabled=form.wait;f.appendChild(go);
  var r=el('div','tw-acctp-r');
  r.appendChild(btnEl(creating?'Já tenho conta':'Criar conta nova','mlink',function(){form.mode=creating?'in':'new';form.err='';form.info='';render();var i=document.getElementById('tw-ac-mail');if(i)i.focus()}));
  if(!creating)r.appendChild(btnEl('Esqueci a senha','mlink',forgot));
  f.appendChild(r);
  f.onsubmit=function(e){e.preventDefault();submit()};
  return f}
function render(){
  if(!panel||panel.hidden)return;
  var hadFocus=panel.contains(document.activeElement)&&document.activeElement.id;
  panel.textContent='';
  panel.appendChild(el('h2',null,'Conta e progresso'));
  var p=el('p','tw-acctp-s');
  if(MODE==='none'){
    p.textContent='Seu progresso fica salvo só neste navegador. Para ter login e guardar o progresso por pessoa, o servidor de contas precisa estar ligado neste site (veja o LEIA-ME).';panel.appendChild(p)}
  else if(st.state==='out'){panel.appendChild(renderForm())}
  else if(st.state==='local'){
    p.textContent='Nenhuma conta conectada. Seu progresso fica salvo só neste navegador. Para guardar na sua conta do Claude, abra o app pelo Claude.';panel.appendChild(p)}
  else{
    if(st.state==='readonly')p.textContent='Sua conta está conectada, mas o seu nível de acesso é só de leitura, então o progresso não pode ser salvo na nuvem. Por enquanto fica neste navegador.';
    else{var who=st.name?'Conectado como '+st.name+'. ':'Conta conectada. ';
      p.textContent=who+(st.state==='off'?'A sincronização está pausada.':st.state==='sync'?'Sincronizando…':st.state==='ok'?'Progresso salvo na nuvem às '+st.last+'.':st.state==='offline'?'Sem conexão com o servidor agora. O progresso segue salvo neste navegador e será enviado depois.':st.msg||'')}
    panel.appendChild(p);
    var r=el('div','tw-acctp-r'),off=ls('tw-sync-off')==='1';
    var b1=btnEl('Sincronizar agora','mplay',function(){full()});b1.disabled=off||st.state==='sync';r.appendChild(b1);
    r.appendChild(btnEl(off?'Retomar sincronização':'Pausar sincronização','mlink',function(){if(off){lrm('tw-sync-off');full()}else{lset('tw-sync-off','1');set('off')}}));
    panel.appendChild(r);
    var d=el('div','tw-acctp-d');
    d.appendChild(btnEl('Apagar meus dados da nuvem','mlink',function(){
      d.textContent='';d.appendChild(el('p',null,'Isso apaga o progresso guardado na nuvem. O que está neste navegador continua.'));
      var y=btnEl('Sim, apagar','mplay',wipeCloud);d.append(y,btnEl('Cancelar','mlink',render));y.focus()}));
    panel.appendChild(d);
    if(MODE==='pb'){
      var o=el('div','tw-acctp-d');
      o.appendChild(btnEl('Sair da conta','mlink',function(){
        o.textContent='';o.appendChild(el('p',null,'Quer manter o progresso neste navegador ou limpar tudo? Limpe se o aparelho é compartilhado.'));
        var a=btnEl('Sair e manter','mlink',function(){logout(false)});
        var c=btnEl('Sair e limpar este navegador','mplay',function(){logout(true)});
        o.append(c,a,btnEl('Cancelar','mlink',render));c.focus()}));
      panel.appendChild(o)}}
  panel.appendChild(el('p','tw-acctp-n',MODE==='none'?'Dica: use "Exportar backup" em Seu progresso para guardar uma cópia.':'O progresso é privado: só a sua conta lê o que fica guardado. Uma cópia também fica neste navegador, mesmo sem internet.'));
  panel.appendChild(btnEl('Fechar','tw-acctp-x',close));
  if(hadFocus){var t=document.getElementById(hadFocus);if(t)t.focus()}}
async function wipeCloud(){
  try{busy=true;await store.wipe();lrm('tw-sync-base');st.msg='Dados da nuvem apagados.';set('ok')}catch(e){fail(e)}
  busy=false;render()}
function open(){panel.hidden=false;btn.setAttribute('aria-expanded','true');render();var f=panel.querySelector('input,button');if(f)f.focus()}
function close(){panel.hidden=true;btn.setAttribute('aria-expanded','false');btn.focus()}
function build(){
  if(btn)return;
  btn=el('button','tw-theme tw-acct');btn.type='button';btn.innerHTML=ICON;btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-expanded','false');
  panel=el('div','tw-acctp');panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Conta e progresso');
  btn.onclick=function(){panel.hidden?open():close()};
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden)close()});
  var tl=document.querySelector('.tw-tools');if(tl)tl.appendChild(btn);else document.body.appendChild(btn);document.body.appendChild(panel);set(st.state)}

/* ---------- início ---------- */
var looped=false;
function startLoops(){
  if(looped)return;looped=true;
  setInterval(sweep,30000);
  document.addEventListener('visibilitychange',function(){if(document.hidden)sweep()});
  window.addEventListener('pagehide',sweep);
  window.addEventListener('online',function(){if(store&&st.state==='offline')full()})}
async function initPB(){
  uid=ls('tw-sync-uid')||'';
  if(!ls('tw-sync-token')){set('out');return}
  st.name=ls('tw-sync-mail')||'';
  try{var j=await api('POST','/api/collections/users/auth-refresh');lset('tw-sync-token',j.token);uid=j.record.id;lset('tw-sync-uid',uid);st.name=j.record.email||st.name;lset('tw-sync-mail',st.name)}
  catch(e){
    if(e.status===401||e.status===403||e.status===404){lrm('tw-sync-token');set('out');return}
    store=pbStore();set('offline');startLoops();return}
  store=pbStore();
  if(ls('tw-sync-off')==='1'){set('off');startLoops();return}
  await full();startLoops()}
async function initClaude(){
  var user=null,db=null;
  try{user=await withTimeout(claude.use('user'),8000);db=await withTimeout(claude.use('db'),8000)}catch(e){}
  if(!user||!db){set('local');return}
  var id=null;try{id=await user.id()}catch(e){}
  if(!id){set('local');return}
  try{var me=await user.me();if(me&&me.name)st.name=me.name}catch(e){}
  var coll;try{coll=db.doc('data/users/'+id+'/profile').collection('keys')}catch(e){set('local');return}
  store=claudeStore(coll);
  if(ls('tw-sync-off')==='1'){set('off');return}
  await full();startLoops()}
function init(){build();if(MODE==='pb')initPB();else if(MODE==='claude')initClaude();else set('local')}
if(document.body)init();else document.addEventListener('DOMContentLoaded',init);
window.TWSync={sweep:sweep,full:full};
})();
