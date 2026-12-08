#!/usr/bin/env node
// Monta um protótipo navegável a partir de uma exportação do Stitch (uma pasta por tela, cada uma com code.html).
// Uso: node stitch-proto.mjs <pasta-stitch> <fluxo.json> <saida>
//   saida/index.html  moldura de celular + lista de telas + navegação
//   saida/telas/<id>.html  cópia de cada tela com o script de fluxo injetado
//
// fluxo.json:
//   { "ignorar": ["id", ...] (telas que não entram), "titulo": "...", "inicio": "splash", "grupos": [{ "nome": "Fluxo", "telas": ["splash", ...] }],
//     "telas": { "<id>": { "nome": "Home", "ir": [["jogar agora", "leitor_de_qr_code"], ["arrow_back", "back"]], "auto": [2500, "home"] } } }
// "ir": [texto do botão/link (sem acento ou caixa), destino]. Destino "back" volta uma tela.
// "auto": [ms, destino] avança sozinho.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const [, , srcArg, fluxoArg, outArg] = process.argv;
if (!srcArg || !fluxoArg || !outArg) {
  console.error('uso: node stitch-proto.mjs <pasta-stitch> <fluxo.json> <saida>');
  process.exit(1);
}
const SRC = resolve(srcArg), OUT = resolve(outArg);
const fluxo = JSON.parse(readFileSync(resolve(fluxoArg), 'utf8'));
const telasCfg = fluxo.telas ?? {};
const ignorar = new Set(fluxo.ignorar ?? []);
const ids = readdirSync(SRC, { withFileTypes: true }).filter((e) => e.isDirectory() && !ignorar.has(e.name) && existsSync(join(SRC, e.name, 'code.html'))).map((e) => e.name);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const nome = (id) => telasCfg[id]?.nome ?? id.replace(/_/g, ' ');

// script injetado em cada tela
const injetar = (id) => {
  const cfg = telasCfg[id] ?? {};
  const regras = JSON.stringify(cfg.ir ?? []);
  const auto = JSON.stringify(cfg.auto ?? null);
  return `<style>html,body{scrollbar-width:none;-ms-overflow-style:none}::-webkit-scrollbar{display:none;width:0;height:0}</style><script>(function(){
var R=${regras},A=${auto};
function n(s){return (s||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/\\s+/g,' ').trim().toLowerCase()}
function go(t){if(parent!==window)parent.postMessage({beatspan:'go',to:t},'*');else if(t!=='back')location.href=t+'.html';else history.back()}
document.addEventListener('click',function(e){var el=e.target.closest('button,a');if(!el)return;
 var t=n(el.textContent)+' '+n(el.getAttribute('href')||'');
 for(var i=0;i<R.length;i++){if(t.indexOf(n(R[i][0]))>=0){e.preventDefault();go(R[i][1]);return}}
 if(el.tagName==='A')e.preventDefault()});
if(A)setTimeout(function(){go(A[1])},A[0]);
})()</script>`;
};

mkdirSync(join(OUT, 'telas'), { recursive: true });
for (const id of ids) {
  let h = readFileSync(join(SRC, id, 'code.html'), 'utf8');
  h = /<\/body>/i.test(h) ? h.replace(/<\/body>/i, () => injetar(id) + '</body>') : h + injetar(id);
  writeFileSync(join(OUT, 'telas', id + '.html'), h);
}

const grupos = fluxo.grupos ?? [{ nome: 'Telas', telas: ids }];
const usados = new Set(grupos.flatMap((g) => g.telas));
const resto = ids.filter((i) => !usados.has(i));
if (resto.length) grupos.push({ nome: 'Outras', telas: resto });
const lista = grupos.map((g) => `<h3>${esc(g.nome)}</h3>` + g.telas.filter((t) => ids.includes(t)).map((t) => `<button data-id="${t}">${esc(nome(t))}</button>`).join('')).join('');

const index = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(fluxo.titulo ?? 'Protótipo')}</title><style>
:root{color-scheme:dark}*{box-sizing:border-box}
body{margin:0;background:#08050d;color:#f8f7fc;font:14px/1.4 system-ui,sans-serif;display:grid;grid-template-columns:260px 1fr;min-height:100vh}
aside{padding:18px 14px;border-right:1px solid #2a2234;overflow:auto;max-height:100vh;position:sticky;top:0}
aside h1{font-size:16px;margin:0 0 4px}aside p{margin:0 0 14px;color:#a9a2b5;font-size:12.5px}
aside h3{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#a9a2b5;margin:16px 0 6px}
aside button{display:block;width:100%;text-align:left;border:0;background:none;color:inherit;padding:6px 10px;border-radius:8px;cursor:pointer;font:inherit}
aside button:hover{background:#1f1928}aside button.on{background:#6c2bff;color:#fff}
main{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px}
.phone{width:410px;height:870px;max-height:92vh;border-radius:44px;background:#000;padding:10px;box-shadow:0 0 0 2px #342d3e,0 20px 60px rgba(108,43,255,.25)}
iframe{width:100%;height:100%;border:0;border-radius:34px;background:#08050d}
.bar{display:flex;gap:10px;align-items:center;color:#a9a2b5;font-size:13px}.bar button{border:1px solid #342d3e;background:#110b1a;color:#f8f7fc;border-radius:999px;padding:5px 14px;cursor:pointer;font:inherit}
@media(max-width:700px){body{grid-template-columns:1fr}aside{display:none}.phone{width:100%;height:100vh;max-height:none;border-radius:0;padding:0}iframe{border-radius:0}}
</style></head><body>
<aside><h1>${esc(fluxo.titulo ?? 'Protótipo')}</h1><p>Clique nos botões da tela ou escolha uma tela aqui.</p>${lista}</aside>
<main><div class="bar"><button id="back">← Voltar</button><button id="reset">↺ Recomeçar</button><span id="cur"></span></div>
<div class="phone"><iframe id="f" title="Tela"></iframe></div></main>
<script>
var NOMES=${JSON.stringify(Object.fromEntries(ids.map((i) => [i, nome(i)])))},INICIO=${JSON.stringify(fluxo.inicio ?? ids[0])};
var f=document.getElementById('f'),hist=[],cur=null,btns=[].slice.call(document.querySelectorAll('aside button'));
function show(id,push){if(!NOMES[id])return;if(push&&cur)hist.push(cur);cur=id;f.src='telas/'+id+'.html';
 document.getElementById('cur').textContent=NOMES[id];btns.forEach(function(b){b.classList.toggle('on',b.dataset.id===id)});location.hash=id}
window.addEventListener('message',function(e){var d=e.data;if(!d||d.beatspan!=='go')return;
 if(d.to==='back'){if(hist.length)show(hist.pop(),false)}else show(d.to,true)});
btns.forEach(function(b){b.onclick=function(){hist=[];show(b.dataset.id,false)}});
document.getElementById('back').onclick=function(){if(hist.length)show(hist.pop(),false)};
document.getElementById('reset').onclick=function(){hist=[];show(INICIO,false)};
show(location.hash.slice(1)||INICIO,false);
</script></body></html>`;
writeFileSync(join(OUT, 'index.html'), index);
console.log(`ok: ${ids.length} telas → ${OUT}`);
