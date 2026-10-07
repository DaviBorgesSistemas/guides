#!/usr/bin/env node
/* themify — gera uma pasta por tema a partir de um .md ou de um .html em Radiance.
 *
 *   node themify.mjs build <entrada.md|.html|@base> [--name slug] [--themes a,b] [--out dir] [--no-extra] [--brand texto] [--adapter nome]
 *       .md    → renderiza num layout de documento (Radiance) e aplica cada tema.
 *       .html  → assume que o arquivo está em Radiance e o refaz em cada tema.
 *       @nome  → usa um layout whitelabel de base/ (design-system, storybook, nfc-lab).
 *       Saída: <out>/<tema>/<name>-<tema>.html  (out padrão = ./out).
 *
 *   node themify.mjs list
 *   node themify.mjs learn --from <pasta-com-temas>
 *       Migração: reconstrói themes/ comparando <tema>/design-system-<tema>.html com o radiance.
 *
 *   Os temas vivem em themes/<id>.json (+ <id>.css opcional); themes/_base.json descreve o Radiance.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join, basename, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const TOOLS = dirname(fileURLToPath(import.meta.url));
const THEMES = join(TOOLS, 'themes');
const BASES = join(TOOLS, 'base');
const ADAPTERS = join(TOOLS, 'adapters');
let PROTO = ''; // só usado por `learn --from <dir>` (migração a partir de pastas de tema existentes)
const BASE = 'radiance';
const PAGES = ['design-system', 'storybook', 'nfc-lab'];

const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const protoThemeDirs = () =>
  readdirSync(PROTO, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_') && d.name !== 'final' && existsSync(join(PROTO, d.name, `design-system-${d.name}.html`)))
    .map((d) => d.name);

/* ───────── cores ───────── */
const COLOR_RE = /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(?:,\s*[\d.]+\s*)?\)/g;
function colorKey(c) {
  if (c[0] === '#') {
    const h = c.slice(1).toLowerCase();
    return '#' + (h.length === 3 ? [...h].map((x) => x + x).join('') : h);
  }
  return 'rgb:' + c.match(/\d+/g).slice(0, 3).join(',');
}
function applyColor(c, to) {
  if (c[0] === '#') return to;
  const m = c.match(/^(rgba?)\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(?:,\s*([\d.]+)\s*)?\)$/);
  return `${m[1]}(${to.slice(4)}${m[2] !== undefined ? ',' + m[2] : ''})`;
}
function remapColors(text, map) {
  return text.replace(COLOR_RE, (c) => {
    const to = map[colorKey(c)];
    return to ? applyColor(c, to) : c;
  });
}

/* ───────── :root ───────── */
const ROOT_RE = /:root\s*\{([^}]*)\}/;
function parseRoot(css) {
  const m = ROOT_RE.exec(css);
  const vars = {};
  if (m) for (const x of m[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) vars[x[1]] = x[2].trim();
  return vars;
}
function swapRootVars(css, vars) {
  return css.replace(ROOT_RE, (full, body) => {
    const out = body.replace(/(--[\w-]+)(\s*:\s*)([^;]+);/g, (m, n, sep, v) => (n in vars ? `${n}${sep}${vars[n]};` : m));
    return `:root{${out}}`;
  });
}
const splitRoot = (css) => {
  const m = ROOT_RE.exec(css);
  return m ? [css.slice(0, m.index), m[0], css.slice(m.index + m[0].length)] : [css, '', ''];
};

/* ───────── learn ───────── */
function gitHunks(a, b) {
  let out = '';
  try {
    out = execFileSync('git', ['diff', '--no-index', '--unified=0', '--no-color', a, b], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (e) {
    out = e.stdout || '';
  }
  return [...out.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)].map((m) => ({
    a: +m[1], an: m[2] === undefined ? 1 : +m[2], b: +m[3], bn: m[4] === undefined ? 1 : +m[4],
  }));
}

function learn(from) {
  if (!from) { console.error('uso: learn --from <pasta com radiance/, dusk/, …>'); process.exit(1); }
  PROTO = resolve(from);
  const base = {};
  for (const p of PAGES) base[p] = read(join(PROTO, BASE, `${p}-${BASE}.html`)).split('\n');
  const baseRoot = parseRoot(base['design-system'].join('\n'));
  const themes = {};
  for (const id of protoThemeDirs()) {
    const votes = {};
    const vote = (k, v) => ((votes[k] ??= {})[v] = (votes[k][v] || 0) + 1);
    for (const p of PAGES) {
      const f = join(PROTO, id, `${p}-${id}.html`);
      if (!existsSync(f)) continue;
      const t = read(f).split('\n');
      for (const h of gitHunks(join(PROTO, BASE, `${p}-${BASE}.html`), f)) {
        if (h.an !== h.bn || !h.an) continue;
        for (let i = 0; i < h.an; i++) {
          const ca = base[p][h.a - 1 + i].match(COLOR_RE) || [];
          const cb = t[h.b - 1 + i].match(COLOR_RE) || [];
          if (ca.length && ca.length === cb.length) ca.forEach((c, j) => vote(colorKey(c), colorKey(cb[j])));
        }
      }
    }
    const colors = {};
    for (const [k, v] of Object.entries(votes)) {
      const best = Object.entries(v).sort((x, y) => y[1] - x[1])[0][0];
      if (best !== k) colors[k] = best;
    }
    const ds = read(join(PROTO, id, `design-system-${id}.html`));
    const rootVars = parseRoot(ds);
    const vars = Object.fromEntries(Object.entries(rootVars).filter(([k, v]) => baseRoot[k] !== v));
    const fonts = [...ds.matchAll(/<link href="(https:\/\/fonts\.googleapis\.com\/css2\?family=(?!Material)[^"]+)"/g)].map((m) => m[1]);
    const extra = (ds.match(/<style id="[\w-]+-theme"[\s\S]*?<\/style>/) || [''])[0];
    const title = (ds.match(/<title>([^<]*?)\s+—/) || [])[1] || id;
    themes[id] = { name: title, fonts: fonts[0] || '', vars, colors, extra };
  }
  const baseDs = read(join(PROTO, BASE, `design-system-${BASE}.html`));
  const baseFonts = baseDs.match(/<link href="(https:\/\/fonts\.googleapis\.com\/css2\?family=(?!Material)[^"]+)"/)[1];
  mkdirSync(THEMES, { recursive: true });
  const w = (f, o) => writeFileSync(join(THEMES, f), JSON.stringify(o, null, 2) + '\n');
  w('_base.json', { name: themes[BASE].name, fonts: baseFonts, vars: baseRoot });
  for (const [id, { extra, ...t }] of Object.entries(themes)) {
    if (id === BASE) continue;
    w(`${id}.json`, t);
    if (extra) writeFileSync(join(THEMES, `${id}.css`), extra + '\n');
  }
  delete themes[BASE];
  console.log(`themes/: ${Object.keys(themes).length} temas (${Object.keys(themes).join(', ')})`);
  for (const [id, t] of Object.entries(themes)) console.log(`  ${id.padEnd(10)} ${String(Object.keys(t.vars).length).padStart(3)} vars, ${String(Object.keys(t.colors).length).padStart(4)} cores${t.extra ? ', +css extra' : ''}`);
}

/* ───────── markdown → html (compacto) ───────── */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '');
function inline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(`<code>${esc(c)}</code>`) - 1}\u0000`);
  s = esc(s)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1">')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>')
    .replace(/~~([^~]+)~~/g, '<del>$1</del>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => codes[i]);
}
function mdToHtml(md) {
  const L = md.replace(/^---\n[\s\S]*?\n---\n/, '').split('\n');
  const out = [], toc = [];
  let i = 0, title = '', lead = '';
  const isBlank = (l) => !l.trim();
  const listRe = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
  function list(indent) {
    const ordered = /\d/.test(listRe.exec(L[i])[2]);
    const tag = ordered ? 'ol' : 'ul';
    let h = `<${tag}>`;
    while (i < L.length) {
      const m = listRe.exec(L[i]);
      if (!m || m[1].length < indent) break;
      if (m[1].length > indent) { h = h.replace(/<\/li>$/, '') + list(m[1].length) + '</li>'; continue; }
      let txt = m[3], cls = '';
      const task = /^\[([ xX])\]\s+(.*)$/.exec(txt);
      if (task) { cls = ' class="task"'; txt = `<input type="checkbox" disabled${task[1] !== ' ' ? ' checked' : ''}> ` + inline(task[2]); } else txt = inline(txt);
      h += `<li${cls}>${txt}</li>`;
      i++;
    }
    return h + `</${tag}>`;
  }
  while (i < L.length) {
    const l = L[i];
    if (isBlank(l)) { i++; continue; }
    let m;
    if ((m = /^(```|~~~)\s*([\w+-]*)/.exec(l))) {
      const buf = []; i++;
      while (i < L.length && !L[i].startsWith(m[1])) buf.push(L[i++]);
      i++;
      out.push(`<pre data-lang="${m[2]}"><code>${esc(buf.join('\n'))}</code></pre>`);
    } else if ((m = /^(#{1,6})\s+(.*?)\s*#*$/.exec(l))) {
      const n = m[1].length, id = slug(m[2].replace(/[`*_]/g, ''));
      if (n === 1 && !title) title = m[2].replace(/[`*_]/g, '');
      else { out.push(`<h${n} id="${id}">${inline(m[2])}</h${n}>`); if (n === 2) toc.push([id, m[2].replace(/[`*_]/g, '')]); }
      i++;
    } else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { out.push('<hr>'); i++; }
    else if (l.startsWith('>')) {
      const buf = [];
      while (i < L.length && L[i].startsWith('>')) buf.push(L[i++].replace(/^>\s?/, ''));
      out.push(`<blockquote>${inline(buf.join(' '))}</blockquote>`);
    } else if (l.includes('|') && /^\s*\|?\s*:?-{2,}/.test(L[i + 1] || '')) {
      const cells = (r) => r.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
      const head = cells(l); i += 2;
      let h = '<div class="tbl"><table><thead><tr>' + head.map((c) => `<th>${inline(c)}</th>`).join('') + '</tr></thead><tbody>';
      while (i < L.length && L[i].includes('|') && !isBlank(L[i])) h += '<tr>' + cells(L[i++]).map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>';
      out.push(h + '</tbody></table></div>');
    } else if (listRe.test(l)) out.push(list(listRe.exec(l)[1].length));
    else {
      const buf = [];
      while (i < L.length && !isBlank(L[i]) && !/^(#{1,6}\s|```|~~~|>|\s*([-*+]|\d+[.)])\s)/.test(L[i])) buf.push(L[i++]);
      if (!buf.length) { buf.push(L[i++]); }
      const p = inline(buf.join(' '));
      if (!lead && !out.length) lead = p; else out.push(`<p>${p}</p>`);
    }
  }
  return { title: title || 'Documento', lead, body: out.join('\n'), toc };
}

/* ───────── template de documento (só var(--…), por isso troca de tema só mexe no :root) ───────── */
const DOC_CSS = `
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;scroll-padding-top:84px}
body{font-family:var(--font-ui);background:var(--surface);color:var(--on-surface);line-height:1.65;-webkit-font-smoothing:antialiased;
  background-image:radial-gradient(circle at 15% 10%,color-mix(in srgb,var(--primary-container) 12%,transparent) 0,transparent 45%),radial-gradient(circle at 85% 90%,color-mix(in srgb,var(--secondary-container) 10%,transparent) 0,transparent 50%);background-attachment:fixed}
.topbar{position:sticky;top:0;z-index:20;display:flex;justify-content:space-between;align-items:center;padding:12px 32px;background:color-mix(in srgb,var(--surface) 78%,transparent);backdrop-filter:blur(16px) saturate(180%);border-bottom:1px solid var(--outline-variant)}
.topbar-logo{display:flex;align-items:center;gap:10px;font-weight:700;font-size:.9375rem}
.mark{width:30px;height:30px;border-radius:var(--r-md);background:linear-gradient(135deg,var(--primary-container),var(--secondary-container));display:grid;place-items:center;color:var(--on-primary-container);font-size:15px}
.pill{font-family:var(--font-mono);font-size:.6875rem;padding:4px 12px;border-radius:var(--r-full);background:var(--primary-fixed);color:var(--on-primary-fixed)}
.layout{max-width:1180px;margin:0 auto;padding:40px 32px 80px;display:grid;grid-template-columns:230px minmax(0,1fr);gap:48px}
.toc{position:sticky;top:84px;align-self:start;max-height:calc(100vh - 110px);overflow:auto;font-size:.8125rem}
.toc b{display:block;font-family:var(--font-mono);font-size:.6875rem;letter-spacing:.08em;text-transform:uppercase;color:var(--on-surface-variant);margin-bottom:10px}
.toc a{display:block;padding:6px 12px;border-left:2px solid var(--outline-variant);color:var(--on-surface-variant);text-decoration:none}
.toc a:hover{color:var(--primary);border-color:var(--primary)}
.hero{padding:32px;border-radius:var(--r-xl);background:var(--lvl2-bg,var(--surface-container-lowest));backdrop-filter:var(--lvl2-blur,none);border:var(--lvl2-border,1px solid var(--outline-variant));box-shadow:var(--lvl2-shadow,none);margin-bottom:36px}
.hero h1{font-size:2rem;line-height:2.5rem;letter-spacing:-.02em;margin-bottom:10px}
.hero p{color:var(--on-surface-variant);max-width:70ch}
.doc>*+*{margin-top:1rem}
.doc h2{font-size:1.5rem;letter-spacing:-.01em;margin-top:2.5rem;padding-top:1.5rem;border-top:1px solid var(--outline-variant)}
.doc h3{font-size:1.15rem;margin-top:1.75rem}.doc h4,.doc h5,.doc h6{font-size:1rem;margin-top:1.25rem}
.doc a{color:var(--primary)}
.doc ul,.doc ol{padding-left:1.5rem}.doc li{margin:.25rem 0}.doc li.task{list-style:none;margin-left:-1.25rem}
.doc code{font-family:var(--font-mono);font-size:.85em;padding:2px 6px;border-radius:var(--r-sm);background:var(--surface-container);color:var(--primary)}
.doc pre{background:var(--inverse-surface);color:var(--inverse-on-surface);padding:16px 20px;border-radius:var(--r-lg);overflow:auto;font-size:.8125rem;line-height:1.3;position:relative}
.doc pre code{background:none;color:inherit;padding:0;font-size:inherit;font-family:'Cascadia Mono',Consolas,'DejaVu Sans Mono',Menlo,'Courier New',monospace;font-variant-ligatures:none}
.doc pre[data-lang]:not([data-lang=""])::before{content:attr(data-lang);position:absolute;top:8px;right:14px;font-family:var(--font-mono);font-size:.625rem;text-transform:uppercase;opacity:.55}
.doc blockquote{padding:12px 18px;border-left:3px solid var(--primary-container);background:var(--surface-container-low);border-radius:0 var(--r-md) var(--r-md) 0;color:var(--on-surface-variant)}
.doc hr{border:0;border-top:1px solid var(--outline-variant);margin:2rem 0}
.doc img{max-width:100%;border-radius:var(--r-lg)}
.tbl{overflow:auto;border:1px solid var(--outline-variant);border-radius:var(--r-lg);background:var(--surface-container-lowest)}
.tbl table{border-collapse:collapse;width:100%;font-size:.875rem}
.tbl th{text-align:left;background:var(--surface-container);font-family:var(--font-mono);font-size:.75rem;text-transform:uppercase;letter-spacing:.04em;color:var(--on-surface-variant)}
.tbl th,.tbl td{padding:10px 14px;border-bottom:1px solid var(--outline-variant);vertical-align:top}.tbl tr:last-child td{border-bottom:0}
footer{text-align:center;padding:32px 20px 60px;font-family:var(--font-mono);font-size:.6875rem;color:var(--on-surface-variant)}
@media(max-width:900px){.layout{grid-template-columns:1fr;padding:24px 16px 60px}.toc{display:none}.topbar{padding:12px 16px}}`;

function renderDoc(md, baseProfile, brand = 'Documentação') {
  const d = mdToHtml(md);
  const toc = d.toc.length ? `<nav class="toc"><b>Nesta página</b>${d.toc.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join('')}</nav>` : '<nav class="toc"></nav>';
  const rootCss = ':root{' + Object.entries(baseProfile.vars).map(([k, v]) => `${k}:${v};`).join('') + '}';
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(d.title)} · ${baseProfile.name}</title>
<link href="${baseProfile.fonts}" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet">
<style>
${rootCss}
.msi{font-family:'Material Symbols Outlined';font-weight:normal;font-style:normal;font-size:inherit;line-height:1;display:inline-block}${DOC_CSS}
</style>
</head>
<body>
<div class="topbar"><div class="topbar-logo"><div class="mark"><span class="msi">menu_book</span></div>${esc(brand)}</div><span class="pill">${baseProfile.name}</span></div>
<div class="layout">
${toc}
<main>
<div class="hero"><h1>${inline(d.title)}</h1>${d.lead ? `<p>${d.lead}</p>` : ''}</div>
<article class="doc">
${d.body}
</article>
</main>
</div>
<footer>${esc(d.title)} · ${baseProfile.name}</footer>
</body>
</html>
`;
}

/* ───────── themify ───────── */
function themify(html, base, t) {
  const [pre, root, post] = splitRoot(html);
  let body = pre + '\u0001ROOT\u0001' + post;
  body = remapColors(body, t.colors);
  const fontNames = (v) => (v || '').match(/'([^']+)'/g)?.map((s) => s.slice(1, -1)) || [];
  const [bu, bm] = [fontNames(base.vars['--font-ui'])[0], fontNames(base.vars['--font-mono'])[0]];
  const [tu, tm] = [fontNames(t.vars['--font-ui'] ?? base.vars['--font-ui'])[0], fontNames(t.vars['--font-mono'] ?? base.vars['--font-mono'])[0]];
  if (bu && tu && bu !== tu) body = body.split(bu).join(tu);
  if (bm && tm && bm !== tm) body = body.split(bm).join(tm);
  if (base.fonts && t.fonts) body = body.split(base.fonts).join(t.fonts);
  body = body.split(base.name).join(t.name);
  const newRoot = root ? swapRootVars(root, t.vars) : '';
  // o :root do tema já sai pronto; as cores literais só são remapeadas fora dele
  const [rpre, , rpost] = [body.split('\u0001ROOT\u0001')[0], 0, body.split('\u0001ROOT\u0001')[1]];
  let out = rpre + newRoot + rpost;
  if (t.extra && !t.skipExtra) out = out.replace(/<\/head>/, `${t.extra}\n</head>`);
  return out;
}

/* ───────── adapter: HTML com tokens próprios (ex.: --bg/--s1/--cy) → papéis do tema ───────── */
function toRgb(v) {
  if (!v) return null;
  let m = /^#([0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-f])/i.exec(v.trim());
  if (m) { let h = m[1]; if (h.length === 3) h = [...h].map((x) => x + x).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); }
  m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(v.trim());
  return m ? [+m[1], +m[2], +m[3]] : null;
}
const toHex = (rgb) => '#' + rgb.map((x) => x.toString(16).padStart(2, '0')).join('');

function adaptTheme(html, ad, base, t) {
  const tokens = { ...base.vars, ...t.vars };
  const val = (role, d = 0) => {
    const v = tokens['--' + role];
    const r = v && /^var\(--([\w-]+)\)$/.exec(v.trim());
    return r && d < 5 ? val(r[1], d + 1) : v;
  };
  const src = parseRoot(html);
  const colors = {}, newVars = {};
  const link = (from, role) => {
    const to = val(role);
    const a = toRgb(from), b = toRgb(to);
    if (!to) { console.warn(`  aviso: token '${role}' inexistente`); return null; }
    if (a && b) { colors[colorKey(toHex(a))] = colorKey(toHex(b)); colors['rgb:' + a.join(',')] = 'rgb:' + b.join(','); }
    return to;
  };
  for (const [v, role] of Object.entries(ad.vars)) if (v in src) { const to = link(src[v], role); if (to) newVars[v] = to; }
  for (const [v, role] of Object.entries(ad.fonts || {})) if (v in src && val(role)) newVars[v] = val(role);
  for (const [lit, role] of Object.entries(ad.literals || {})) link(lit, role);
  const [pre, root, post] = splitRoot(html);
  let out = remapColors(pre, colors) + swapRootVars(root, newVars) + remapColors(post, colors);
  if (t.fonts) out = out.replace(/https:\/\/fonts\.googleapis\.com\/css2\?family=(?!Material)[^"']+/, t.fonts);
  return out;
}

function build(args) {
  const opt = { themes: null, out: resolve('out'), name: null, extra: true, brand: 'Documentação' };
  const pos = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--name') opt.name = args[++i];
    else if (args[i] === '--themes') opt.themes = args[++i].split(',');
    else if (args[i] === '--out') opt.out = resolve(args[++i]);
    else if (args[i] === '--no-extra') opt.extra = false;
    else if (args[i] === '--adapter') opt.adapter = args[++i];
    else if (args[i] === '--brand') opt.brand = args[++i];
    else pos.push(args[i]);
  }
  const input = pos[0];
  if (!input) { console.error('uso: themify.mjs build <entrada.md|.html|@base> [--name slug] [--themes a,b] [--out dir] [--no-extra] [--brand texto] [--adapter nome]'); process.exit(1); }
  const prof = loadProfile();
  const isBase = input.startsWith('@');
  const file = isBase ? join(BASES, input.slice(1) + '.html') : resolve(input);
  if (!existsSync(file)) { console.error(`não encontrei ${file}`); process.exit(1); }
  const name = opt.name || slug(basename(file, extname(file)));
  const src = read(file);
  const ext = extname(file).toLowerCase();
  const baseHtml = ext === '.md' ? renderDoc(src, prof.base, opt.brand) : src;
  const ids = opt.themes || Object.keys(prof.themes);
  // adapter automático só para .html de entrada: um .md (ou @base) já sai em Radiance, e um adapter ali anularia o tema
  const adName = opt.adapter || (ext === '.html' && !isBase && existsSync(join(ADAPTERS, `${name}.json`)) ? name : '');
  const ad = adName ? JSON.parse(readFileSync(join(ADAPTERS, `${adName}.json`), 'utf8')) : null;
  if (ad) console.log(`  adapter: ${adName}`);
  for (const id of ids) {
    const t = prof.themes[id];
    if (!t) { console.error(`tema desconhecido: ${id}`); continue; }
    const html = ad ? adaptTheme(baseHtml, ad, prof.base, t) : id === BASE ? baseHtml : themify(baseHtml, prof.base, { ...t, skipExtra: !opt.extra });
    const dir = join(opt.out, id);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${name}-${id}.html`), html);
    console.log(`  ${id}/${name}-${id}.html`);
  }
}

function loadProfile() {
  if (!existsSync(join(THEMES, '_base.json'))) { console.error(`sem ${THEMES}/_base.json`); process.exit(1); }
  const base = JSON.parse(readFileSync(join(THEMES, '_base.json'), 'utf8'));
  const themes = { [BASE]: { name: base.name, fonts: base.fonts, vars: {}, colors: {}, extra: '' } };
  for (const f of readdirSync(THEMES).filter((f) => f.endsWith('.json') && !f.startsWith('_'))) {
    const id = f.slice(0, -5);
    const t = JSON.parse(readFileSync(join(THEMES, f), 'utf8'));
    t.vars ??= {}; t.colors ??= {};
    t.extra = existsSync(join(THEMES, `${id}.css`)) ? read(join(THEMES, `${id}.css`)).trim() : '';
    themes[id] = t;
  }
  return { base, themes };
}

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === 'learn') learn(rest[0] === '--from' ? rest[1] : '');
else if (cmd === 'list') { const p = loadProfile(); for (const [id, t] of Object.entries(p.themes)) console.log(`${id.padEnd(10)} ${t.name}`); console.log('bases: ' + readdirSync(BASES).map((f) => '@' + f.slice(0, -5)).join(' ')); }
else if (cmd === 'build') build(rest);
else console.log(read(fileURLToPath(import.meta.url)).split('*/')[0].replace(/^\/\*|^#!.*\n/gm, ''));
