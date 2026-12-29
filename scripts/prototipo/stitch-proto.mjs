#!/usr/bin/env node
// Monta um protótipo navegável a partir de uma exportação do Stitch (uma pasta por tela, cada uma com code.html).
// Uso: node stitch-proto.mjs <pasta-stitch> <fluxo.json> <saida>
//      node stitch-proto.mjs --so-moldura <fluxo.json> <saida>   refaz só o index.html, sem tocar em saida/telas/ (preserva telas retocadas à mão)
//   saida/index.html  moldura de celular + painel lateral (no padrão do protótipo do Folio, some abaixo de 980px). Abrir "index.html#<id>" vai direto a uma tela
//   saida/telas/<id>.html  cópia de cada tela com o script de fluxo injetado
//
// fluxo.json:
//   { "ignorar": ["id", ...] (telas que não entram), "titulo": "...", "inicio": "splash",
//     "telas": { "<id>": { "nome": "Home", "ir": [["jogar agora", "leitor_de_qr_code"], ["arrow_back", "back"]], "auto": [2500, "home"] } } }
// "ir": [texto do botão/link (sem acento ou caixa), destino]. Destino "back" volta uma tela.
// "auto": [ms, destino] avança sozinho.
// "global": [[texto ou trecho do href, destino], ...] regras que valem em todas as telas, depois das regras da tela
//   (útil quando o Stitch deixa hrefs como "../admin-perfil/AdminPerfil.html": a regra "adminperfil.html" casa com o href).
// "url" (por tela, opcional): o que a barra da moldura de navegador mostra depois de painel.endereco; padrão: o id.
// "moldura": "celular" (padrão) ou "navegador" (janela de desktop 1440×900, reduzida para caber; para telas web).
// "painel" (opcional): { "logo": "../assets/icon.png", "nome": "Beatspan", "titulo": "Texto com *destaque*.", "texto": "...",
//   "destaques": [["qr", "Lê o QR da carta"], ...] (ícones: qr, music, timeline, check, lock, wand), "atalhos": ["home", ...],
//   "cores": { "fundo": "#08050d", "texto": "#f8f7fc", "suave": "#b9b3c7", "destaque": "#ff469e", "brilho": "rgba(108,43,255,.25)",
//              "vidro": "rgba(255,255,255,.06)", "vidroBorda": "rgba(255,255,255,.13)" }, "fonte": "Montserrat", "endereco": "beatspan.app/" }
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const [, , srcArg, fluxoArg, outArg] = process.argv;
if (!srcArg || !fluxoArg || !outArg) {
  console.error('uso: node stitch-proto.mjs <pasta-stitch> <fluxo.json> <saida>');
  process.exit(1);
}
const soMoldura = srcArg === '--so-moldura';
const SRC = soMoldura ? null : resolve(srcArg), OUT = resolve(outArg);
const fluxo = JSON.parse(readFileSync(resolve(fluxoArg), 'utf8'));
const telasCfg = fluxo.telas ?? {};
const ignorar = new Set(fluxo.ignorar ?? []);
const ids = soMoldura
  ? readdirSync(join(OUT, 'telas')).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5)).filter((id) => !ignorar.has(id))
  : readdirSync(SRC, { withFileTypes: true }).filter((e) => e.isDirectory() && !ignorar.has(e.name) && existsSync(join(SRC, e.name, 'code.html'))).map((e) => e.name);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const nome = (id) => telasCfg[id]?.nome ?? id.replace(/_/g, ' ');

// script injetado em cada tela
const injetar = (id) => {
  const cfg = telasCfg[id] ?? {};
  const regras = JSON.stringify([...(cfg.ir ?? []), ...(fluxo.global ?? [])]);
  const auto = JSON.stringify(cfg.auto ?? null);
  return `<style>html,body{scrollbar-width:none;-ms-overflow-style:none}::-webkit-scrollbar{display:none;width:0;height:0}</style><script>(function(){
var R=${regras},A=${auto};
function n(s){return (s||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/\\s+/g,' ').trim().toLowerCase()}
function go(t){if(parent!==window)parent.postMessage({beatspan:'go',to:t},'*');else if(t!=='back')location.href=t+'.html';else history.back()}
document.addEventListener('click',function(e){var el=e.target.closest('button,a');if(!el)return;
 var t=n(el.textContent)+' '+n(el.getAttribute('aria-label'))+' '+n(el.getAttribute('href'));
 for(var i=0;i<R.length;i++){if(t.indexOf(n(R[i][0]))>=0){e.preventDefault();go(R[i][1]);return}}
 var hr=el.getAttribute('href')||'';if(el.tagName==='A'&&!(hr.length>1&&hr[0]==='#'))e.preventDefault()});
if(A)addEventListener("load",function(){setTimeout(function(){go(A[1])},A[0])});
})()</script>`;
};

mkdirSync(join(OUT, 'telas'), { recursive: true });
if (!soMoldura) for (const id of ids) {
  let h = readFileSync(join(SRC, id, 'code.html'), 'utf8');
  h = /<\/body>/i.test(h) ? h.replace(/<\/body>/i, () => injetar(id) + '</body>') : h + injetar(id);
  writeFileSync(join(OUT, 'telas', id + '.html'), h);
}

const titulo = fluxo.titulo ?? 'Protótipo';
const pn = fluxo.painel ?? null;
const cor = { fundo: '#08050d', texto: '#f8f7fc', suave: '#b9b3c7', destaque: '#ff469e', brilho: 'rgba(108,43,255,.25)', vidro: 'rgba(255,255,255,.06)', vidroBorda: 'rgba(255,255,255,.13)', ...(pn?.cores ?? {}) };
const web = fluxo.moldura === 'navegador';
const claro = /^#(?:[ef]|[cd][0-9a-f])/i.test(cor.fundo);
const ICONES = {
  qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  timeline: '<path d="M3 12h18"/><circle cx="6" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="12" r="2"/>',
  check: '<path d="M5 12l5 5L20 7"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  wand: '<path d="M15 4V2M15 10V8M11 6h2M17 6h2M4 20L14 10"/>',
};
const icone = (k) => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONES[k] ?? ICONES.check}</svg>`;
const realce = (t) => esc(t).replace(/\*(.+?)\*/g, '<em>$1</em>');
const atalhos = (pn?.atalhos ?? []).filter((id) => ids.includes(id));
const fonte = pn?.fonte ?? 'Montserrat';
const painel = pn ? `<aside class="brandp" aria-label="Sobre o ${esc(pn.nome ?? titulo)}">
  <div class="bp-logo">${pn.logo ? `<img src="${esc(pn.logo)}" alt="">` : ''}${esc(pn.nome ?? titulo)}</div>
  ${pn.titulo ? `<h2>${realce(pn.titulo)}</h2>` : ''}
  ${pn.texto ? `<p>${esc(pn.texto)}</p>` : ''}
  ${pn.destaques?.length ? `<ul>${pn.destaques.map(([k, t]) => `<li><i>${icone(k)}</i>${esc(t)}</li>`).join('')}</ul>` : ''}
  ${atalhos.length ? `<div class="bp-lbl">Ir direto para</div><nav>${atalhos.map((id) => `<button data-go="${esc(id)}">${esc(nome(id))}</button>`).join('')}</nav>` : ''}
  <details><summary>Todos os estados do Stitch (${ids.length})</summary><nav>${ids.map((id) => `<button data-go="${esc(id)}">${esc(nome(id))}</button>`).join('')}</nav></details>
</aside>` : '';

const index = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titulo)}</title>${pn ? `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${encodeURIComponent(fonte)}:wght@400;600;700;800&display=swap">` : ''}<style>
:root{color-scheme:${claro ? 'light' : 'dark'};--bg:${cor.fundo};--text:${cor.texto};--muted:${cor.suave};--accent:${cor.destaque};--glass:${cor.vidro};--glass-line:${cor.vidroBorda};--ease:cubic-bezier(.22,1,.36,1)}*{box-sizing:border-box}
html,body{height:100%}body{margin:0;background:radial-gradient(circle at 70% 40%,${cor.brilho},transparent 55%),var(--bg);color:var(--text);font-family:'${fonte}',system-ui,sans-serif;display:flex;align-items:center;justify-content:center;gap:${web ? '56px;padding:0 40px' : '120px'};overflow:hidden}
.phone{width:410px;height:870px;max-height:96vh;flex:none;border-radius:44px;background:#000;padding:10px;box-shadow:0 0 0 2px #342d3e,0 20px 60px ${cor.brilho}}
iframe{width:100%;height:100%;border:0;border-radius:34px;background:var(--bg)}
.browser{flex:1;min-width:0;max-width:min(1180px,calc((94vh - 42px) * 1.6));border-radius:14px;overflow:hidden;background:#fff;border:1px solid var(--glass-line);box-shadow:0 2px 6px rgba(15,23,42,.06),0 30px 70px -20px ${cor.brilho}}
.bbar{height:42px;display:flex;align-items:center;gap:8px;padding:0 14px;background:${claro ? '#f1f5f9' : '#1a1622'};border-bottom:1px solid var(--glass-line)}
.bbar i{width:11px;height:11px;border-radius:50%;background:#cbd5e1}.bbar i:nth-child(1){background:#f87171}.bbar i:nth-child(2){background:#fbbf24}.bbar i:nth-child(3){background:#34d399}
.bbar button{border:0;background:none;color:var(--muted);font-size:18px;cursor:pointer;padding:0 4px;margin-left:8px}
.burl{flex:1;max-width:560px;margin:0 auto;padding:5px 14px;border-radius:8px;background:${claro ? '#fff' : '#0e0b14'};border:1px solid var(--glass-line);font:12px ui-monospace,monospace;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bview{position:relative;width:100%;aspect-ratio:1440/900;overflow:hidden}
.bview iframe{position:absolute;inset:0 auto auto 0;width:1440px;height:900px;border-radius:0;background:#fff;transform-origin:0 0;transform:scale(var(--s,.5))}
.brandp{display:none;width:${web ? 360 : 400}px;flex:none;max-height:96vh;overflow-y:auto;scrollbar-width:none;padding:24px;margin:-24px;box-sizing:content-box}
.brandp>*{animation:rise .8s var(--ease) backwards}.brandp>:nth-child(2){animation-delay:.1s}.brandp>:nth-child(3){animation-delay:.18s}.brandp>:nth-child(4){animation-delay:.26s}.brandp>:nth-child(5){animation-delay:.34s}
@keyframes rise{from{opacity:0;transform:translateY(14px)}}
.bp-logo{display:flex;align-items:center;gap:14px;font-size:24px;font-weight:800;letter-spacing:-.03em}
.bp-logo img{width:48px;height:48px;border-radius:12px;filter:drop-shadow(0 8px 16px ${claro ? 'rgba(15,23,42,.18)' : 'rgba(0,0,0,.4)'})}
.brandp h2{margin:36px 0 14px;font-size:40px;line-height:1.08;font-weight:800;letter-spacing:-.04em;text-wrap:balance}
.brandp h2 em{font-style:normal;color:var(--accent)}
.brandp p{margin:0 0 26px;max-width:380px;font-size:15px;line-height:1.65;color:var(--muted)}
.brandp ul{list-style:none;margin:0 0 30px;padding:0;display:grid;gap:12px}
.brandp li{display:flex;align-items:center;gap:12px;font-size:14px;font-weight:600}
.brandp li i{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;flex:none;color:var(--accent);background:var(--glass);border:1px solid var(--glass-line)}
.bp-lbl,.brandp summary{margin-bottom:10px;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.brandp nav{display:flex;flex-wrap:wrap;gap:8px}
.brandp nav button{padding:8px 14px;border-radius:12px;background:var(--glass);border:1px solid var(--glass-line);font-family:inherit;font-size:12px;font-weight:600;line-height:1.2;color:var(--muted);cursor:pointer;transition:.2s var(--ease)}
.brandp nav button:hover,.brandp nav button.on{background:var(--text);color:var(--bg);border-color:var(--text);transform:translateY(-2px)}
.brandp details{margin-top:22px}.brandp summary{cursor:pointer}
.brandp details nav{max-height:240px;overflow-y:auto;scrollbar-width:thin}
.brandp details nav button{padding:6px 10px;font-size:11px}
.brandp button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
@media(min-width:980px){.brandp{display:block}}
@media(max-width:600px){.phone{width:100%;height:100vh;max-height:none;border-radius:0;padding:0;box-shadow:none}iframe{border-radius:0}}
</style></head><body>
${painel}${web
  ? `<div class="browser"><div class="bbar"><i></i><i></i><i></i><button id="voltar" title="Voltar" aria-label="Voltar">‹</button><div class="burl" id="url"></div></div><div class="bview" id="view"><iframe id="f" title="Tela"></iframe></div></div>`
  : '<div class="phone"><iframe id="f" title="Tela"></iframe></div>'}
<script>
var NOMES=${JSON.stringify(Object.fromEntries(ids.map((i) => [i, nome(i)])))},URLS=${JSON.stringify(Object.fromEntries(ids.filter((i) => telasCfg[i]?.url != null).map((i) => [i, telasCfg[i].url])))},INICIO=${JSON.stringify(fluxo.inicio ?? ids[0])};
var f=document.getElementById('f'),hist=[],cur=null;
function show(id,push){if(!NOMES[id])return;if(push&&cur)hist.push(cur);cur=id;f.src='telas/'+id+'.html';document.title=NOMES[id]+' — ${esc(titulo)}';history.replaceState(null,'','#'+id);
 document.querySelectorAll('[data-go]').forEach(function(b){b.classList.toggle('on',b.dataset.go===id)});
 var u=document.getElementById('url');if(u)u.textContent=${JSON.stringify(pn?.endereco ?? '')}+(id in URLS?URLS[id]:id.replace(/_/g,'-'))}
var view=document.getElementById('view');if(view){var fit=function(){view.style.setProperty('--s',view.clientWidth/1440)};addEventListener('resize',fit);fit();
 document.getElementById('voltar').onclick=function(){if(hist.length)show(hist.pop(),false)}}
window.addEventListener('message',function(e){var d=e.data;if(!d||d.beatspan!=='go')return;
 if(d.to==='back'){if(hist.length)show(hist.pop(),false)}else show(d.to,true)});
document.addEventListener('click',function(e){var b=e.target.closest('[data-go]');if(!b)return;hist=[];show(b.dataset.go,false)});
addEventListener('hashchange',function(){var id=location.hash.slice(1);if(id&&id!==cur){hist=[];show(id,false)}});
show(location.hash.slice(1)||INICIO,false);
</script></body></html>`;
writeFileSync(join(OUT, 'index.html'), index);
console.log(`ok: ${ids.length} telas → ${OUT}`);
