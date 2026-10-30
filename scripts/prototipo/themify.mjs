#!/usr/bin/env node
/* themify — gera uma pasta por tema a partir de um .md ou de um .html em Radiance.
 *
 *   node themify.mjs build <entrada.md|.html|pasta|@base> [--name slug] [--themes a,b] [--out dir] [--no-extra] [--brand texto] [--adapter nome] [--book]
 *       .md    → renderiza num layout de documento (Radiance) e aplica cada tema.
 *                --book: modo livro/documentação — menu lateral de capítulos (cada ## é um capítulo,
 *                        cada # é uma parte), um capítulo por vez, com anterior/próximo e setas ←/→.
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
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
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
  if (m) for (const x of m[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+)(?:;|$)/g)) vars[x[1]] = x[2].trim();
  return vars;
}
function swapRootVars(css, vars) {
  return css.replace(ROOT_RE, (full, body) => {
    const out = body.replace(/(--[\w-]+)(\s*:\s*)([^;]+)(;|$)/g, (m, n, sep, v, end) => (n in vars ? `${n}${sep}${vars[n]}${end}` : m));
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
// âncora no estilo GitHub (mesmo id que os links do .md esperam): sem acento, sem pontuação, espaço → '-'
const anchor = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w\s-]/g, '').replace(/\s/g, '-');
let LINK = null; // modo pasta: { prefix, keys } — prefixa os ids do arquivo e resolve links entre arquivos
const hrefOf = (u) => {
  const i = u.indexOf('#'), file = i < 0 ? u : u.slice(0, i), hash = i < 0 ? null : u.slice(i + 1);
  const dec = (x) => { try { return anchor(decodeURIComponent(x)); } catch { return anchor(x); } };
  if (file === '' && hash !== null) return '#' + (LINK ? LINK.prefix + '--' : '') + dec(hash);
  const key = LINK && /\.md$/i.test(file) ? file.replace(/^\.\//, '').replace(/\.md$/i, '') : null;
  if (key && LINK.keys.has(key)) return hash ? `#${key}--${dec(hash)}` : `#${key}`;
  return u;
};
function inline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(`<code>${esc(c)}</code>`) - 1}\u0000`);
  s = esc(s)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1">')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${hrefOf(u)}">${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>')
    .replace(/~~([^~]+)~~/g, '<del>$1</del>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => codes[i]);
}
function mdToHtml(md) {
  const L = md.replace(/^﻿/, '').replace(/^---\n[\s\S]*?\n---\n/, '').split('\n');
  const out = [], toc = [], seen = new Set();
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
      const n = m[1].length, id0 = (LINK ? LINK.prefix + '--' : '') + anchor(m[2].replace(/[`*]/g, ''));
      let id = id0;
      for (let k = 1; seen.has(id); k++) id = id0 + '-' + k;
      seen.add(id);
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

function shell(title, base, css, inner) {
  const rootCss = ':root{' + Object.entries(base.vars).map(([k, v]) => `${k}:${v};`).join('') + '}';
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)} · ${base.name}</title>
<link href="${base.fonts}" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet">
<style>
${rootCss}
.msi{font-family:'Material Symbols Outlined';font-weight:normal;font-style:normal;font-size:inherit;line-height:1;display:inline-block}${DOC_CSS}${css}
</style>
</head>
<body>
${inner}
</body>
</html>
`;
}
const topbar = (brand, base) => `<div class="topbar"><div class="topbar-logo"><div class="mark"><span class="msi">menu_book</span></div>${esc(brand)}</div><span class="pill">${base.name}</span></div>`;

function renderDoc(md, base, brand = 'Documentação') {
  const d = mdToHtml(md);
  const toc = d.toc.length ? `<nav class="toc"><b>Nesta página</b>${d.toc.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join('')}</nav>` : '<nav class="toc"></nav>';
  return shell(d.title, base, '', `${topbar(brand, base)}
<div class="layout">
${toc}
<main>
<div class="hero"><h1>${inline(d.title)}</h1>${d.lead ? `<p>${d.lead}</p>` : ''}</div>
<article class="doc">
${d.body}
</article>
</main>
</div>
<footer>${esc(d.title)} · ${base.name}</footer>`);
}

/* ───────── modo livro: um capítulo por vez, menu lateral, anterior/próximo ───────── */
const BOOK_CSS = `
.bar{position:fixed;top:0;left:0;height:3px;width:0;background:var(--primary);z-index:30;transition:width .25s}
.layout{grid-template-columns:290px minmax(0,1fr)}
.toc .part{margin:16px 0 4px;padding:0 12px;font-family:var(--font-mono);font-size:.6875rem;letter-spacing:.06em;text-transform:uppercase;color:var(--on-surface-variant);opacity:.8}
.toc a.on{color:var(--primary);border-color:var(--primary);background:var(--surface-container-low);font-weight:600}
.toc a .n{font-family:var(--font-mono);font-size:.6875rem;opacity:.65;margin-right:8px}
.toc a.gap{margin-top:14px}
.toc .sub{display:none;margin:2px 0 6px}
.toc a.on+.sub{display:block}
.toc .sub a{padding:4px 12px 4px 26px;font-size:.78rem;border-left:2px solid var(--outline-variant)}
.toc .sub a.cur{color:var(--primary);border-color:var(--primary)}
.chapter[hidden]{display:none}
.eyebrow{font-family:var(--font-mono);font-size:.75rem;letter-spacing:.06em;text-transform:uppercase;color:var(--primary);margin-bottom:6px}
.chapter:not(.file) .doc>h1:first-of-type,.chapter:not(.file) .doc>h2:first-of-type{font-size:2rem;line-height:2.5rem;letter-spacing:-.02em;margin-top:0;padding-top:0;border-top:0}
.chapter:not(.file) .doc>.eyebrow+h2{margin-top:0}
.chapter .hero{margin-bottom:24px}
.doc h1{font-size:1.75rem;margin-top:2.5rem;letter-spacing:-.01em}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
.cards a{display:block;padding:16px 18px;border:1px solid var(--outline-variant);border-radius:var(--r-lg);background:var(--surface-container-lowest);color:var(--on-surface);text-decoration:none}
.cards a:hover{border-color:var(--primary)}
.cards b{display:block;margin:2px 0 4px}
.cards .n{font-family:var(--font-mono);font-size:.6875rem;color:var(--primary);text-transform:uppercase}
.cards small{display:block;color:var(--on-surface-variant);font-size:.8125rem;line-height:1.4}
.pager{display:flex;justify-content:space-between;gap:16px;margin-top:56px;padding-top:24px;border-top:1px solid var(--outline-variant)}
.pager a{display:block;max-width:48%;padding:14px 18px;border:1px solid var(--outline-variant);border-radius:var(--r-lg);text-decoration:none;color:var(--on-surface);background:var(--surface-container-lowest)}
.pager a:hover{border-color:var(--primary)}
.pager a small{display:block;font-family:var(--font-mono);font-size:.6875rem;text-transform:uppercase;color:var(--on-surface-variant);margin-bottom:2px}
.pager a:last-child{margin-left:auto;text-align:right}
@media(max-width:900px){.toc{display:block;position:static;max-height:200px;border-bottom:1px solid var(--outline-variant);padding-bottom:8px}.layout{gap:16px}.pager a{max-width:none;flex:1}}
@media print{.chapter[hidden]{display:block}.toc,.pager,.topbar,.bar{display:none}.layout{display:block}}`;

const BOOK_JS = `(function(){
var secs=[].slice.call(document.querySelectorAll('.chapter')),links=[].slice.call(document.querySelectorAll('.toc a[data-i]')),
bar=document.querySelector('.bar'),toc=document.querySelector('.toc'),pager=document.querySelector('.pager'),cur=-1,owner={},subs=[],tick=0;
secs.forEach(function(s,i){s.querySelectorAll('[id]').forEach(function(e){owner[e.id]=i});owner[s.dataset.id]=i});
function pg(k,dir){var s=secs[k];return s?'<a href="#'+s.dataset.id+'"><small>'+dir+'</small>'+s.dataset.title+'</a>':'<span></span>'}
function spy(){
  tick=0;var c=null;
  subs.forEach(function(a){var e=document.getElementById(a.getAttribute('href').slice(1));if(e&&e.getBoundingClientRect().top<=110)c=a});
  subs.forEach(function(a){a.classList.toggle('cur',a===c)});
}
function show(i,id){
  if(i!==cur){
    secs.forEach(function(s,k){s.hidden=k!==i});
    links.forEach(function(a,k){a.classList.toggle('on',k===i)});
    cur=i;bar.style.width=((i+1)/secs.length*100)+'%';
    pager.innerHTML=pg(i-1,'← Anterior')+pg(i+1,'Próximo →');
    var n=links[i]&&links[i].nextElementSibling;subs=n&&n.className==='sub'?[].slice.call(n.children):[];
    if(links[i]&&toc.scrollHeight>toc.clientHeight)toc.scrollTop=links[i].offsetTop-toc.clientHeight/2;
  }
  var t=id&&document.getElementById(id);
  if(t&&t!==secs[i].querySelector('h1,h2'))t.scrollIntoView();else window.scrollTo(0,0);
  spy();
}
function route(){var id=decodeURIComponent(location.hash.slice(1));show(id in owner?owner[id]:0,id)}
addEventListener('hashchange',route);
addEventListener('scroll',function(){if(!tick){tick=1;requestAnimationFrame(spy)}},{passive:true});
addEventListener('keydown',function(e){
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName))return;
  var k=e.key==='ArrowLeft'?cur-1:e.key==='ArrowRight'?cur+1:-1;
  if(secs[k])location.hash=secs[k].dataset.id;
});
route();
})();`;

// chapters: [{ id, title, head, html, file, num, subs: [[id, texto]], gap }]
function bookPage(title, base, brand, chapters) {
  let last = '';
  const menu = chapters.map((c, i) => {
    const label = c.head && c.head !== last ? `<div class="part">${esc(c.head)}</div>` : '';
    last = c.head || last;
    const sub = c.subs?.length ? `<div class="sub">${c.subs.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join('')}</div>` : '';
    return `${label}<a href="#${c.id}" data-i="${i}"${c.gap ? ' class="gap"' : ''}>${c.num ? `<span class="n">${c.num}</span>` : ''}${esc(c.title)}</a>${sub}`;
  }).join('');
  const sections = chapters.map((c) => `<section class="chapter${c.file ? ' file' : ''}" data-id="${c.id}" data-title="${esc(c.title)}" hidden>${c.file ? c.html : `<article class="doc">\n${c.html}\n</article>`}</section>`).join('\n');
  return shell(title, base, BOOK_CSS, `<div class="bar"></div>
${topbar(brand, base)}
<div class="layout">
<nav class="toc"><b>${esc(title)}</b>${menu}</nav>
<main>
${sections}
<nav class="pager"></nav>
</main>
</div>
<script>${BOOK_JS}</script>`);
}

/* um único .md: cada ## é um capítulo, cada # é uma parte */
function renderBook(md, base, brand = 'Documentação') {
  const d = mdToHtml(md);
  const plain = (h) => h.replace(/<[^>]+>/g, '');
  const chunks = d.body.split(/(?=<h[12] id=")/);
  const cover = chunks[0].startsWith('<h') ? '' : chunks.shift();
  const strip = (h) => h.replace(/(\s*<hr>)+\s*$/, '').trim();
  const chapters = [{ id: 'capa', title: 'Início', head: '', html: `<div class="hero"><h1>${inline(d.title)}</h1>${d.lead ? `<p>${d.lead}</p>` : ''}</div>\n<div class="doc">${strip(cover)}</div>` }];
  let part = '', partId = '';
  for (const c of chunks) {
    const m = /^<h([12]) id="([^"]+)">([\s\S]*?)<\/h\1>/.exec(c);
    if (m[1] === '1') {
      part = plain(m[3]); partId = m[2];
      if (!strip(c.slice(m[0].length))) continue; // parte sem texto próprio: vira só o rótulo do menu
      partId = '';
    }
    const eyebrow = m[1] === '2' && part ? `<div class="eyebrow"${partId ? ` id="${partId}"` : ''}>${esc(part)}</div>\n` : '';
    partId = '';
    chapters.push({ id: m[2], title: plain(m[3]), head: m[1] === '1' ? plain(m[3]) : part, html: eyebrow + strip(c) });
  }
  return bookPage(d.title, base, brand, chapters);
}

/* uma pasta de .md: cada arquivo é um capítulo (ordem pelo número do nome; sem número vão no fim) */
function renderBookDir(files, base, brand = 'Documentação', title = 'Documentação') {
  const keys = new Set(files.map((f) => basename(f, '.md')));
  const plain = (h) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const chapters = files.map((f, n) => {
    const key = basename(f, '.md');
    LINK = { prefix: key, keys };
    const d = mdToHtml(read(f));
    LINK = null;
    const num = /^(\d+)[-_]/.exec(key)?.[1];
    const ttl = d.title !== 'Documento' ? d.title : key.replace(/^\d+[-_]/, '').replace(/[-_]+/g, ' ');
    const body = d.body.replace(/(\s*<hr>)+\s*$/, '').trim();
    return {
      id: key, title: ttl, head: '', file: true, num: num && String(+num), lead: plain(d.lead),
      gap: !num && n > 0 && /^\d+[-_]/.test(basename(files[n - 1])),
      subs: d.toc.map(([id, t]) => [id, t.replace(/^\d+[.)]\s+/, '')]),
      html: `<div class="hero"><div class="eyebrow">${num ? `Capítulo ${+num}` : 'Guia'}</div><h1>${inline(ttl)}</h1>${d.lead ? `<p>${d.lead}</p>` : ''}</div>\n<div class="doc">\n${body}\n</div>`,
    };
  });
  const cards = chapters.map((c) => `<a href="#${c.id}"><span class="n">${c.num ? `Capítulo ${c.num}` : 'Guia'}</span><b>${esc(c.title)}</b>${c.lead ? `<small>${esc(c.lead.length > 140 ? c.lead.slice(0, 137).trimEnd() + '…' : c.lead)}</small>` : ''}</a>`).join('');
  const home = { id: 'capa', title: 'Início', head: '', html: `<div class="hero"><h1>${esc(title)}</h1><p>${chapters.length} capítulos — escolha no menu ou comece pelo primeiro.</p></div>\n<div class="doc"><div class="cards">${cards}</div></div>` };
  return bookPage(title, base, brand, [home, ...chapters]);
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
  // radianceBlock: CSS do app embutido num <script type="text/plain" id="..."> (já em Radiance) → tematizado como um .html Radiance
  let block = null;
  if (ad.radianceBlock) {
    const re = new RegExp('(<script type="text/plain" id="' + ad.radianceBlock + '">)([\\s\\S]*?)(</script>)');
    html = html.replace(re, (m, a, css, z) => {
      const extra = t.extra && !t.skipExtra ? '\n' + t.extra.replace(/<\/?style[^>]*>/g, '') : '';
      block = themify(css, base, { ...t, skipExtra: true }) + extra;
      return a + '@@BLOCK@@' + z;
    });
  }
  const [pre, root, post] = splitRoot(html);
  let out = remapColors(pre, colors) + swapRootVars(root, newVars) + remapColors(post, colors);
  if (block !== null) out = out.replace('@@BLOCK@@', () => block);
  // fontNames: família escrita direto no CSS (sem variável) → primeira família do token de fonte do tema
  for (const [name, role] of Object.entries(ad.fontNames || {})) {
    const to = val(role)?.match(/'([^']+)'/)?.[1];
    if (to && to !== name) out = out.replace(new RegExp(`(?<![\w-])${name}(?![\w-])`, 'g'), to);
  }
  if (t.fonts) out = out.replace(/https:\/\/fonts\.googleapis\.com\/css2\?family=(?!Material)[^"']+/, t.fonts);
  return out;
}

/* ───────── adapter automático: infere o papel de cada variável do :root pelo nome e pela cor ───────── */
function hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return { h: 0, s: 0, l };
  const sat = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: sat, l };
}
// nome da variável → papel do tema (primeira regra que casar)
const NAME_ROLES = [
  [/on-?primary|primary-?(text|fg|contrast)/, 'on-primary'],
  [/(primary|brand).*(hover|dark|strong|active|pressed)/, 'surface-tint'],
  [/(primary|brand).*(soft|light|tint|subtle|bg|container|weak)/, 'primary-fixed'],
  [/primary|brand/, 'primary'],
  [/mute|subtle|secondary-?(text|fg)|dim|text-?2|(^|-)(tx2|mu|fg2)$|caption|placeholder/, 'on-surface-variant'],
  [/(^|-)(text|fg|foreground|ink|tx|color)(-?1)?$|^on-?(bg|background|surface)$/, 'on-surface'],
  [/border|outline|divider|separator|stroke|(^|-)(bd|line|rule)$/, 'outline-variant'],
  [/(^|-)(bg|background|page|canvas|base|app-?bg)(-?1)?$/, 'surface'],
  [/(surface|card|panel|elevated|paper|(^|-)s)-?(1|$)/, 'surface-container-low'],
  [/(surface|card|panel|elevated|paper|(^|-)s)-?2/, 'surface-container'],
  [/(surface|card|panel|elevated|paper|(^|-)s)-?[3-9]/, 'surface-container-high'],
  [/surface|card|panel|elevated|paper/, 'surface-container-low'],
  [/succe|(^|-)ok$|positive|(^|-)(gr|green)$/, 'success'],
  [/warn|caution|amber|(^|-)(am|yellow)$/, 'warning'],
  [/err|danger|negative|destruct|(^|-)(re|red)$/, 'status-error'],
  [/info/, 'tertiary'],
];
// cor sem nome útil → papel pelo matiz (saturada) ou pela distância ao fundo (neutra)
function hueRole({ h, s }) {
  if (h >= 345 || h < 18) return 'status-error';
  if (h < 65) return 'warning';
  if (h < 165) return 'success';
  if (h < 200) return 'telemetry-teal';
  if (h < 240) return 'tertiary';
  return 'secondary';
}
function autoAdapter(html) {
  const src = parseRoot(html);
  const ad = { vars: {}, fonts: {}, literals: {}, fontNames: {} };
  const roleOf = (n) => { const k = n.replace(/^--/, '').toLowerCase(); return NAME_ROLES.find(([re]) => re.test(k))?.[1]; };
  const bgName = Object.keys(src).find((n) => roleOf(n) === 'surface' && toRgb(src[n]));
  const bgL = bgName ? hsl(toRgb(src[bgName])).l : null;
  for (const [n, v] of Object.entries(src)) {
    const key = n.replace(/^--/, '').toLowerCase();
    if (/font|family/.test(key) || /(sans-serif|monospace|serif)\s*$/.test(v)) { ad.fonts[n] = /mono|code/.test(key) || /monospace/.test(v) ? 'font-mono' : 'font-ui'; continue; }
    if (/shadow/.test(key)) { ad.vars[n] = 'lvl1-shadow'; continue; }
    const rgb = toRgb(v);
    if (!rgb) continue;
    let role = roleOf(n);
    const c = hsl(rgb);
    if (!role) {
      if (/accent|highlight|cta/.test(key)) role = c.s > 0.2 ? hueRole(c) : 'secondary';
      else if (c.s > 0.2) role = hueRole(c);
      else if (bgL === null) continue;
      else { const d = Math.abs(c.l - bgL); role = d < 0.12 ? 'surface-container' : d < 0.45 ? 'outline' : 'on-surface'; }
    }
    ad.vars[n] = role;
  }
  // sem nenhuma variável de marca pelo nome: a cor saturada mais usada no CSS vira o primary
  if (!Object.values(ad.vars).includes('primary')) {
    const uses = (n) => html.split(`var(${n})`).length - 1;
    const best = Object.keys(ad.vars).filter((n) => toRgb(src[n]) && hsl(toRgb(src[n])).s > 0.2 && !roleOf(n)).sort((a, b) => uses(b) - uses(a))[0];
    if (best) ad.vars[best] = 'primary';
  }
  // famílias escritas direto no CSS (fora de variáveis)
  const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-[\w-]+|-apple-system|blinkmacsystemfont|inherit|initial)$/i;
  for (const m of html.matchAll(/font-family\s*:\s*([^;}]+)/g)) {
    if (/var\(/.test(m[1])) continue;
    const fams = m[1].split(',').map((x) => x.trim().replace(/^['"]|['"]$/g, ''));
    const mono = fams.some((f) => /monospace/i.test(f));
    for (const f of fams) if (f && !GENERIC.test(f) && !/material|icon|symbol/i.test(f) && /^[\w -]+$/.test(f)) ad.fontNames[f] ??= mono ? 'font-mono' : 'font-ui';
  }
  ad.literals = { '#ffffff': 'on-primary' };
  return ad;
}
const isRadiance = (html) => { const r = parseRoot(html); return '--surface-container-low' in r || '--on-surface' in r; };

function build(args) {
  const opt = { themes: null, out: resolve('out'), name: null, extra: true, brand: 'Documentação' };
  const pos = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--name') opt.name = args[++i];
    else if (args[i] === '--themes') opt.themes = args[++i].split(',');
    else if (args[i] === '--out') opt.out = resolve(args[++i]);
    else if (args[i] === '--no-extra') opt.extra = false;
    else if (args[i] === '--book') opt.book = true;
    else if (args[i] === '--title') opt.title = args[++i];
    else if (args[i] === '--adapter') opt.adapter = args[++i];
    else if (args[i] === '--show-adapter') opt.showAdapter = true;
    else if (args[i] === '--todos') opt.todos = true;
    else if (args[i] === '--brand') opt.brand = args[++i];
    else pos.push(args[i]);
  }
  const input = pos[0];
  if (!input) { console.error('uso: themify.mjs build <entrada.md|.html|pasta|@base> [--name slug] [--themes a,b] [--out dir] [--no-extra] [--brand texto] [--adapter nome] [--book]'); process.exit(1); }
  const prof = loadProfile();
  const isBase = input.startsWith('@');
  const file = isBase ? join(BASES, input.slice(1) + '.html') : resolve(input);
  if (!existsSync(file)) { console.error(`não encontrei ${file}`); process.exit(1); }
  const isDir = !isBase && statSync(file).isDirectory();
  const name = opt.name || slug(basename(file, extname(file)));
  let src = '', baseHtml, ext = '';
  if (isDir) {
    if (!opt.book) { console.error('pasta como entrada exige --book (um capítulo por arquivo .md)'); process.exit(1); }
    const mds = readdirSync(file).filter((f) => /\.md$/i.test(f) && f.toLowerCase() !== 'readme.md');
    const num = (f) => (/^(\d+)[-_]/.exec(f) ? +/^(\d+)[-_]/.exec(f)[1] : Infinity);
    mds.sort((x, y) => num(x) - num(y) || x.localeCompare(y));
    if (!mds.length) { console.error(`nenhum .md em ${file}`); process.exit(1); }
    const title = opt.title || basename(file).replace(/[-_]+/g, ' ').replace(/^./, (c) => c.toUpperCase());
    console.log(`  ${mds.length} capítulos: ${mds.join(', ')}`);
    baseHtml = renderBookDir(mds.map((f) => join(file, f)), prof.base, opt.brand, title);
  } else {
    src = read(file);
    ext = extname(file).toLowerCase();
    baseHtml = ext === '.md' ? (opt.book ? renderBook : renderDoc)(src, prof.base, opt.brand) : src;
  }
  const ids = opt.themes || Object.keys(prof.themes);
  // adapter automático só para .html de entrada: um .md (ou @base) já sai em Radiance, e um adapter ali anularia o tema
  const adName = opt.adapter || (ext === '.html' && !isBase && existsSync(join(ADAPTERS, `${name}.json`)) ? name : '');
  let ad = adName ? JSON.parse(readFileSync(join(ADAPTERS, `${adName}.json`), 'utf8')) : null;
  if (ad) console.log(`  adapter: ${adName}`);
  else if (ext === '.html' && !isBase && !isRadiance(baseHtml)) {
    ad = autoAdapter(baseHtml);
    console.log(`  adapter: automático (${Object.keys(ad.vars).length} variáveis, ${Object.keys(ad.fontNames).length} fontes)`);
    if (opt.showAdapter) console.log(JSON.stringify(ad, null, 2));
  }
  for (const id of ids) {
    const t = prof.themes[id];
    if (!t) { console.error(`tema desconhecido: ${id}`); continue; }
    const html = ad ? adaptTheme(baseHtml, ad, prof.base, t) : id === BASE ? baseHtml : themify(baseHtml, prof.base, { ...t, skipExtra: !opt.extra });
    const dir = join(opt.out, id);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${name}-${id}.html`), html);
    console.log(`  ${id}/${name}-${id}.html`);
  }
  const done = ids.filter((id) => prof.themes[id]);
  if (done.length > 1 && (opt.todos || /storybook|design-system/.test(name))) {
    mkdirSync(join(opt.out, 'todos'), { recursive: true });
    writeFileSync(join(opt.out, 'todos', `${name}-todos.html`), renderSwitcher(name, done.map((id) => ({ id, label: prof.themes[id].name }))));
    console.log(`  todos/${name}-todos.html`);
  }
}

// página que navega entre os temas já gerados (iframes relativos: ../<tema>/<name>-<tema>.html)
function renderSwitcher(name, themes) {
  const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(name)} · todos os temas</title>
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%;background:#eceef4}
body{display:flex;flex-direction:column}
.bar{flex-shrink:0;display:flex;justify-content:center;padding:10px 12px;background:#eceef4;overflow-x:auto}
.pills{display:flex;gap:4px;padding:6px;background:#fff;border:1px solid #d5d8e3;border-radius:999px;box-shadow:0 1px 3px #0001}
.pills button{font:600 12px/1 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap;padding:11px 18px;border:0;border-radius:999px;background:transparent;color:#5b6070;cursor:pointer}
.pills button:hover{background:#eceef4}
.pills button[aria-selected=true]{background:#1e3a7a;color:#fff}
iframe{flex:1;width:100%;border:0;background:#fff}
</style></head><body>
<div class="bar"><div class="pills" role="tablist" id="pills"></div></div>
<iframe id="f" title="${esc(name)}"></iframe>
<script>
var T = ${JSON.stringify(themes).replace(/</g, '\u003c')}, NAME = ${JSON.stringify(name)};
var pills = document.getElementById('pills'), f = document.getElementById('f');
function pick(id, push) {
  if (!T.some(function(t){ return t.id === id; })) id = T[0].id;
  f.src = '../' + id + '/' + NAME + '-' + id + '.html';
  [].forEach.call(pills.children, function(b){ b.setAttribute('aria-selected', b.dataset.id === id); });
  if (push) history.replaceState(null, '', '#' + id);
  try { localStorage.setItem('themify-todos', id); } catch (e) {}
}
T.forEach(function(t){
  var b = document.createElement('button');
  b.textContent = t.label; b.dataset.id = t.id; b.setAttribute('role', 'tab');
  b.onclick = function(){ pick(t.id, true); };
  pills.appendChild(b);
});
document.addEventListener('keydown', function(e){
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  var i = T.findIndex(function(t){ return pills.querySelector('[aria-selected=true]').dataset.id === t.id; });
  pick(T[(i + (e.key === 'ArrowRight' ? 1 : T.length - 1)) % T.length].id, true);
});
var saved = ''; try { saved = localStorage.getItem('themify-todos') || ''; } catch (e) {}
pick(location.hash.slice(1) || saved, false);
</script></body></html>`;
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
