// design-system — gera uma página de Design System (tokens) a partir de um app HTML.
// Uso: node proto.mjs design-system <app.html> [--out arquivo.html] [--title "Nome"]
// Lê as variáveis CSS (--token) do próprio app, resolve os valores finais no navegador e organiza em:
// cores (por papel), gradientes, tipografia, escala de tamanhos realmente usada, raios, espaçamento,
// sombras e demais tokens. Gerado a partir de uma versão tematizada, já sai no tema.
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname, basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const input = args.find((a, i) => !a.startsWith('--') && !['--out', '--title'].includes(args[i - 1]));
if (!input) { console.error('uso: node proto.mjs design-system <app.html> [--out f.html] [--title t]'); process.exit(1); }
const html = resolve(input);
const out = resolve(opt('--out') ?? join(dirname(html), `${basename(html, '.html')}-design-system.html`));
mkdirSync(dirname(out), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
await page.goto(pathToFileURL(html).href);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(500);

const data = await page.evaluate(() => {
  // 1. todos os custom properties declarados em :root / html
  const names = new Set();
  for (const sh of document.styleSheets) {
    let rules; try { rules = sh.cssRules; } catch { continue; }
    for (const r of rules) {
      if (!r.selectorText || !/^(:root|html)(\s*,\s*(:root|html))*$/.test(r.selectorText.trim())) continue;
      for (const p of r.style) if (p.startsWith('--')) names.add(p);
    }
  }
  const cs = getComputedStyle(document.documentElement);
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;visibility:hidden;width:10px;height:10px';
  document.body.appendChild(probe);
  const toHex = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return c;
    const [r, g, b, a = 1] = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);
    const h = '#' + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
    return a < 1 ? `${h} · ${Math.round(a * 100)}%` : h;
  };
  const lum = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return 1;
    const [r, g, b] = m[1].split(/[ ,\/]+/).map(Number).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; });
    return .2126 * r + .7152 * g + .0722 * b; };
  const tokens = [];
  for (const n of names) {
    const raw = cs.getPropertyValue(n).trim(); if (!raw) continue;
    const t = { name: n, raw };
    probe.style.cssText = 'position:absolute;visibility:hidden;width:10px;height:10px;background:var(' + n + ')';
    const pc = getComputedStyle(probe);
    if (/gradient\(/.test(pc.backgroundImage)) { t.kind = 'gradient'; t.value = pc.backgroundImage; }
    else if (pc.backgroundColor !== 'rgba(0, 0, 0, 0)' || /^(transparent|#|rgb|hsl)/i.test(raw)) {
      t.kind = 'color'; t.value = pc.backgroundColor; t.hex = toHex(pc.backgroundColor); t.dark = lum(pc.backgroundColor) < .4;
    } else t.kind = 'other';
    tokens.push(t);
  }
  probe.remove();

  // 2. escala tipográfica realmente usada
  const scale = new Map();
  for (const el of document.querySelectorAll('body *')) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const s = getComputedStyle(el); if (s.display === 'none' || /Material (Symbols|Icons)|icon/i.test(s.fontFamily)) continue;
    const key = [s.fontSize, s.fontWeight, s.fontFamily.split(',')[0].replace(/['"]/g, '').trim()].join('|');
    const e = scale.get(key) ?? { size: s.fontSize, weight: s.fontWeight, family: s.fontFamily, n: 0, sample: el.textContent.trim().slice(0, 40) };
    e.n++; scale.set(key, e);
  }
  const type = [...scale.values()].sort((a, b) => parseFloat(b.size) - parseFloat(a.size) || b.n - a.n).slice(0, 24);

  const links = [...document.head.querySelectorAll('link[rel=stylesheet], link[rel=preconnect]')].map((l) => l.outerHTML).join('\n');
  // comentário no fim da linha do token (`--s1:#fff; /* surface-container-lowest */`) = nome legível
  const comments = {};
  for (const st of document.querySelectorAll('style'))
    for (const m of st.textContent.matchAll(/(--[\w-]+)\s*:[^;]+;[ \t]*\/\*\s*([^*]*?)\s*\*\//g)) comments[m[1]] = m[2];
  return { tokens, comments, type, links, title: document.title.replace(/\s*[·|-].*$/, ''), bodyFont: getComputedStyle(document.body).fontFamily };
});
await browser.close();

// 3. classificação
const T = data.tokens;
// nome legível: comentário do token, senão expande abreviações (-c → on-, -v → -variant, bg → background)
const label = (n) => {
  const c = data.comments[n]; if (c && /^[a-z][a-z0-9-]*$/.test(c)) return c;
  const k = n.replace(/^--/, '');
  if (k === 'bg') return 'background';
  if (k === 'bd') return 'outline-variant';
  if (/-c$/.test(k)) return 'on-' + k.slice(0, -2);
  return k.replace(/-v$/, '-variant');
};
const colors = T.filter((t) => t.kind === 'color').map((t) => ({ ...t, label: label(t.name) }));
const groupOf = (n) => {
  const k = n;
  if (/^(glass|well)/.test(k)) return 'Vidro';
  if (/^(violet|teal|pink|orange|cyan|purple|green|red|blue|yellow)$/.test(k)) return 'Acentos';
  if (/^(on-)?(primary|surface-tint|inverse-primary|royal-blue)/.test(k) || /^primary/.test(k)) return 'Primária';
  if (/^(on-)?secondary|^indigo/.test(k)) return 'Secundária';
  if (/^(on-)?tertiary/.test(k)) return 'Terciária';
  if (/error/.test(k)) return 'Erro';
  if (/success|warning|info|scanning|telemetry/.test(k)) return 'Status';
  if (/surface|background|outline|inverse|^bg|^page|^on-bg|^text|^tx/.test(k)) return 'Superfícies e texto';
  return 'Outras cores';
};
const order = ['Superfícies e texto', 'Primária', 'Secundária', 'Terciária', 'Erro', 'Status', 'Acentos', 'Vidro', 'Outras cores'];
const byName = Object.fromEntries(colors.map((c) => [c.label, c]));
const colorGroups = order.map((g) => ({ name: g, items: colors.filter((c) => groupOf(c.label) === g).map((c) => {
  const base = byName[c.label.replace(/^on-/, '')]; // on-x sobre x
  return { ...c, on: c.label.startsWith('on-') && base ? base.value : null };
}) })).filter((g) => g.items.length);
const fonts = T.filter((t) => t.kind === 'other' && (/font|family/.test(t.name) || /(sans-)?serif|monospace|^['"]/.test(t.raw)) && /[a-z]/i.test(t.raw) && !/^\d/.test(t.raw));
const radii = T.filter((t) => t.kind === 'other' && /(^--r(adius)?[-_])|radius/.test(t.name) && /\d/.test(t.raw));
const spacing = T.filter((t) => t.kind === 'other' && /(space|gutter|margin|gap|pad)/.test(t.name) && /\d/.test(t.raw));
const shadows = T.filter((t) => /shadow|elev/.test(t.name) && /\d+px/.test(t.raw) && !/^--(lvl\d?-)?blur/.test(t.name));
const used = new Set([...fonts, ...radii, ...spacing, ...shadows].map((t) => t.name));
const others = T.filter((t) => t.kind === 'other' && !used.has(t.name));
const gradients = T.filter((t) => t.kind === 'gradient');

const model = { title: opt('--title') ?? data.title, links: data.links, bodyFont: data.bodyFont, colorGroups, gradients, fonts, type: data.type, radii, spacing, shadows, others,
  counts: { colors: colors.length, gradients: gradients.length, total: T.length } };

const page_ = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${model.title.replace(/</g, '')} · Design System</title>
${model.links}
<style>
:root{--ink:#14161f;--mute:#5f6475;--line:#e3e5ee;--bg:#fff;--card:#f7f8fb}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:${model.bodyFont.replace(/"/g, "'")};background:var(--bg);color:var(--ink);font-size:14px;display:flex}
nav{width:230px;flex-shrink:0;height:100vh;position:sticky;top:0;border-right:1px solid var(--line);padding:22px 14px;overflow:auto;background:var(--card)}
nav h1{font-size:15px;margin-bottom:2px}nav p{font-size:11px;color:var(--mute);margin-bottom:16px;text-transform:uppercase;letter-spacing:.08em}
nav a{display:flex;justify-content:space-between;padding:7px 10px;border-radius:8px;color:inherit;text-decoration:none}nav a:hover{background:#0001}
nav a small{color:var(--mute);font-size:11px}
main{flex:1;min-width:0;padding:36px 40px 80px;max-width:1100px}
section{margin-bottom:52px}h2{font-size:22px;letter-spacing:-.02em;margin-bottom:4px}.sub{color:var(--mute);margin-bottom:18px}
h3{font-size:12px;text-transform:uppercase;letter-spacing:.1em;color:var(--mute);margin:22px 0 10px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px}
.sw{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--card)}
.sw .c{height:74px;display:flex;align-items:flex-end;padding:8px 10px;font-weight:700;font-size:18px}
.sw .m{padding:8px 10px;font-size:11px;line-height:1.5}.sw .m b{display:block;font-size:12px;word-break:break-all}.sw .m span{color:var(--mute);font-family:ui-monospace,monospace}.sw .m .v{display:block;font-size:10px;opacity:.75}
.row{display:flex;align-items:center;gap:16px;padding:12px 0;border-bottom:1px solid var(--line)}
.row .k{width:210px;flex-shrink:0;font-family:ui-monospace,monospace;font-size:12px}.row .k small{display:block;color:var(--mute)}
.box{width:64px;height:64px;background:var(--card);border:1px solid var(--line)}
.bar{height:14px;background:#6a7bff;border-radius:3px}
table{width:100%;border-collapse:collapse;font-size:12px}td,th{text-align:left;padding:7px 10px;border-bottom:1px solid var(--line);font-family:ui-monospace,monospace}th{color:var(--mute);font-weight:600}
.sample{padding:14px 0;border-bottom:1px solid var(--line)}.sample small{display:block;color:var(--mute);font-family:ui-monospace,monospace;font-size:11px;margin-top:4px}
.gr{height:84px;border-radius:12px;border:1px solid var(--line)}
@media(max-width:800px){nav{display:none}main{padding:20px}}
</style></head><body>
<nav><h1>${model.title.replace(/</g, '')}</h1><p>Design System</p><div id="nav"></div></nav>
<main id="main"></main>
<script>
var M = ${JSON.stringify(model).replace(/</g, '\\u003c')};
var esc = function(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); };
var secs = [], out = '';
function sec(id, title, sub, body, n){ secs.push([id, title, n]); out += '<section id="' + id + '"><h2>' + title + '</h2><p class="sub">' + sub + '</p>' + body + '</section>'; }
function sw(t){
  var fg = t.on ? t.value : (t.dark ? '#fff' : '#111'), bg = t.on || t.value;
  return '<div class="sw"><div class="c" style="background:' + bg + ';color:' + fg + '">Aa</div><div class="m"><b>' + esc(t.label) + '</b><span>' + esc(t.hex) + '</span><span class="v">var(' + esc(t.name) + ')</span></div></div>';
}
var nColors = 0;
var cbody = M.colorGroups.map(function(g){ nColors += g.items.length; return '<h3>' + g.name + ' · ' + g.items.length + '</h3><div class="grid">' + g.items.map(sw).join('') + '</div>'; }).join('');
if (M.colorGroups.length) sec('cores', 'Cores', 'Valores finais resolvidos no navegador. Tokens "on-x" aparecem como texto sobre o "x" correspondente.', cbody, nColors);
if (M.gradients.length) sec('gradientes', 'Gradientes', 'Fundos com gradiente definidos como token.', '<div class="grid">' + M.gradients.map(function(t){ return '<div><div class="gr" style="background:' + t.value.replace(/"/g, "'") + '"></div><div class="m" style="font-size:12px;margin-top:6px"><b>' + esc(t.name.replace(/^--/, '')) + '</b></div></div>'; }).join('') + '</div>', M.gradients.length);
var tb = '';
if (M.fonts.length) tb += '<h3>Famílias</h3>' + M.fonts.map(function(t){ return '<div class="sample"><div style="font-family:' + t.raw.replace(/"/g, "'") + ';font-size:30px;line-height:1.2">Aa Bb Cc — 0123456789</div><div style="font-family:' + t.raw.replace(/"/g, "'") + ';font-size:15px;margin-top:6px">O rato roeu a roupa do rei de Roma</div><small>' + esc(t.name) + ' · ' + esc(t.raw) + '</small></div>'; }).join('');
if (M.type.length) tb += '<h3>Escala em uso no app</h3><table><tr><th>tamanho</th><th>peso</th><th>fonte</th><th>usos</th><th>amostra</th></tr>' + M.type.map(function(e){ return '<tr><td>' + e.size + '</td><td>' + e.weight + '</td><td>' + esc(e.family.split(',')[0].replace(/["\\']/g, '')) + '</td><td>' + e.n + '</td><td style="font-family:' + e.family.replace(/"/g, "'") + ';font-size:' + e.size + ';font-weight:' + e.weight + '">' + esc(e.sample) + '</td></tr>'; }).join('') + '</table>';
if (tb) sec('tipografia', 'Tipografia', 'Famílias declaradas e a escala de tamanhos que o app de fato usa.', tb, M.fonts.length + M.type.length);
if (M.radii.length) sec('raios', 'Raios', 'Arredondamento de cantos.', M.radii.map(function(t){ return '<div class="row"><div class="k">' + esc(t.name) + '<small>' + esc(t.raw) + '</small></div><div class="box" style="border-radius:var(' + t.name + ');border-radius:' + t.raw + '"></div></div>'; }).join(''), M.radii.length);
if (M.spacing.length) sec('espacamento', 'Espaçamento', 'Escala de espaços e margens.', M.spacing.map(function(t){ return '<div class="row"><div class="k">' + esc(t.name) + '<small>' + esc(t.raw) + '</small></div><div class="bar" style="width:' + t.raw + '"></div></div>'; }).join(''), M.spacing.length);
if (M.shadows.length) sec('sombras', 'Sombras e elevação', 'Níveis de elevação.', M.shadows.map(function(t){ return '<div class="row"><div class="k">' + esc(t.name) + '<small>' + esc(t.raw.slice(0, 90)) + '</small></div><div class="box" style="background:#fff;box-shadow:' + t.raw + '"></div></div>'; }).join(''), M.shadows.length);
if (M.others.length) sec('outros', 'Outros tokens', 'Demais variáveis CSS do :root.', '<table><tr><th>token</th><th>valor</th></tr>' + M.others.map(function(t){ return '<tr><td>' + esc(t.name) + '</td><td>' + esc(t.raw.slice(0, 120)) + '</td></tr>'; }).join('') + '</table>', M.others.length);
document.getElementById('main').innerHTML = out;
document.getElementById('nav').innerHTML = secs.map(function(s){ return '<a href="#' + s[0] + '"><span>' + s[1] + '</span><small>' + s[2] + '</small></a>'; }).join('');
</script></body></html>`;
writeFileSync(out, page_);
console.log(`design system → ${out}\n${model.counts.total} tokens: ${model.counts.colors} cores, ${model.counts.gradients} gradientes, ${fonts.length} fontes, ${radii.length} raios, ${spacing.length} espaçamentos, ${shadows.length} sombras, ${others.length} outros`);
