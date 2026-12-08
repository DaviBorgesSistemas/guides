#!/usr/bin/env node
// Monta um protótipo navegável a partir de uma exportação do Stitch (uma pasta por tela, cada uma com code.html).
// Uso: node stitch-proto.mjs <pasta-stitch> <fluxo.json> <saida>
//   saida/index.html  só a moldura de celular; navega pelos botões das telas (sem lista nem barra). Abrir "index.html#<id>" vai direto a uma tela
//   saida/telas/<id>.html  cópia de cada tela com o script de fluxo injetado
//
// fluxo.json:
//   { "ignorar": ["id", ...] (telas que não entram), "titulo": "...", "inicio": "splash",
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
if(A)addEventListener("load",function(){setTimeout(function(){go(A[1])},A[0])});
})()</script>`;
};

mkdirSync(join(OUT, 'telas'), { recursive: true });
for (const id of ids) {
  let h = readFileSync(join(SRC, id, 'code.html'), 'utf8');
  h = /<\/body>/i.test(h) ? h.replace(/<\/body>/i, () => injetar(id) + '</body>') : h + injetar(id);
  writeFileSync(join(OUT, 'telas', id + '.html'), h);
}

const index = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(fluxo.titulo ?? 'Protótipo')}</title><style>
:root{color-scheme:dark}*{box-sizing:border-box}
html,body{height:100%}body{margin:0;background:#08050d;color:#f8f7fc;display:flex;align-items:center;justify-content:center;overflow:hidden}
.phone{width:410px;height:870px;max-height:96vh;border-radius:44px;background:#000;padding:10px;box-shadow:0 0 0 2px #342d3e,0 20px 60px rgba(108,43,255,.25)}
iframe{width:100%;height:100%;border:0;border-radius:34px;background:#08050d}
@media(max-width:600px){.phone{width:100%;height:100vh;max-height:none;border-radius:0;padding:0;box-shadow:none}iframe{border-radius:0}}
</style></head><body>
<div class="phone"><iframe id="f" title="Tela"></iframe></div>
<script>
var NOMES=${JSON.stringify(Object.fromEntries(ids.map((i) => [i, nome(i)])))},INICIO=${JSON.stringify(fluxo.inicio ?? ids[0])};
var f=document.getElementById('f'),hist=[],cur=null;
function show(id,push){if(!NOMES[id])return;if(push&&cur)hist.push(cur);cur=id;f.src='telas/'+id+'.html';document.title=NOMES[id]+' — ${esc(fluxo.titulo ?? 'Protótipo')}';history.replaceState(null,'','#'+id)}
window.addEventListener('message',function(e){var d=e.data;if(!d||d.beatspan!=='go')return;
 if(d.to==='back'){if(hist.length)show(hist.pop(),false)}else show(d.to,true)});
show(location.hash.slice(1)||INICIO,false);
</script></body></html>`;
writeFileSync(join(OUT, 'index.html'), index);
console.log(`ok: ${ids.length} telas → ${OUT}`);
