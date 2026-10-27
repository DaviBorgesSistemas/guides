// Gera um livro em PDF a partir de guides/<livro>/*.md. Uso: node build.mjs <livro> (config em livros/<livro>.mjs)
// Markdown (markdown-it) -> HTML editorial (style.css) -> Chrome headless (--print-to-pdf)
// Passada 1 mede em que página cai cada título; passada 2 imprime o sumário com os números.
import MarkdownIt from 'markdown-it';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { resolve, dirname, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';
import { statSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const BOOK = process.argv[2];
const BOOKS_DIR = resolve(HERE, 'livros');
const listBooks = () => readdirSync(BOOKS_DIR).filter((f) => !f.startsWith('_')).map((f) => f.replace(/\.mjs$/, ''));

// `node build.mjs all [livro ...]`: gera todos (ou os indicados) e imprime um resumo; sai com 1 se algum falhar
if (BOOK === 'all') {
  const wanted = process.argv.slice(3);
  const books = wanted.length ? wanted : listBooks();
  const rows = [];
  for (const b of books) {
    const t0 = Date.now();
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), b], { encoding: 'utf8', maxBuffer: 1 << 28 });
    const pages = [...(r.stdout || '').matchAll(/(\d+) páginas/g)].pop()?.[1] ?? '-';
    const pdf = (r.stdout || '').match(/^PDF: (.+)$/m)?.[1];
    const mb = pdf && existsSync(pdf) ? (statSync(pdf).size / 1048576).toFixed(1) + ' MB' : '-';
    const warn = /AVISO/.test(r.stdout || '') ? ' (sem numeração no sumário)' : '';
    const err = r.status === 0 ? '' : (r.stderr || '').trim().split('\n').slice(-3).join(' | ');
    rows.push({ ok: r.status === 0 });
    console.log(`${r.status === 0 ? 'ok  ' : 'ERRO'} ${b.padEnd(14)} ${String(pages).padStart(4)} págs  ${mb.padStart(8)}  ${((Date.now() - t0) / 1000).toFixed(0)}s${warn}${err ? '\n     ' + err : ''}`);
  }
  const bad = rows.filter((x) => !x.ok).length;
  console.log(`\n${rows.length - bad}/${rows.length} livros gerados em ${resolve(HERE, 'out', 'pdf')}`);
  process.exit(bad ? 1 : 0);
}
if (!BOOK || !existsSync(resolve(BOOKS_DIR, BOOK + '.mjs'))) {
  console.error('Uso: node build.mjs <livro|all>\nLivros: ' + listBooks().join(', '));
  process.exit(1);
}
const cfg = (await import(pathToFileURL(resolve(BOOKS_DIR, BOOK + '.mjs')).href)).default;
const ROOT = resolve(HERE, '../..', cfg.root);
const OUT = resolve(HERE, 'out', BOOK);
const HTML = resolve(OUT, 'book.html');
const PDF = resolve(HERE, 'out', 'pdf', cfg.pdf);
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
mkdirSync(OUT, { recursive: true });
mkdirSync(dirname(PDF), { recursive: true });

// ---------------------------------------------------------------- estrutura
const PARTS = cfg.parts;

// ---------------------------------------------------------------- utilidades
const md = new MarkdownIt({ html: true, linkify: false, typographer: false });
// Task lists: "[ ] item" / "[x] item" viram caixas para marcar
md.core.ruler.after('inline', 'task-list', (state) => {
  for (const t of state.tokens) {
    if (t.type !== 'inline' || !t.children?.length) continue;
    const c = t.children[0];
    const m = c.type === 'text' && /^\[([ xX])\] /.exec(c.content);
    if (!m) continue;
    c.content = c.content.slice(4);
    const box = new state.Token('html_inline', '', 0);
    box.content = `<span class="task-box">${m[1] === ' ' ? '' : '&#10003;'}</span> `;
    t.children.unshift(box);
  }
});
const Token = new md.core.State('', md, {}).Token;
const esc = md.utils.escapeHtml;

const ghSlug = (t) => t.toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
const ascii = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
const fileIdOf = (rel) => 'f-' + ascii(rel.replace(/\.md$/, '').replace(/[\\/]/g, '-'));
const inlineText = (tok) => (tok.children || []).filter((c) => ['text', 'code_inline'].includes(c.type) || c.type === 'softbreak').map((c) => (c.type === 'softbreak' ? ' ' : c.content)).join('');

// linhas de navegação entre arquivos, sem sentido no livro
const NAV = /^\s*(\*?Navegação:|Voltar:|Continue para:|Continua em:|\*Arquivo auxiliar do|Parte \d+ (\(final\) )?do guia de (PrusaSlicer|OrcaSlicer))/;
const cleanSource = (src) => src.split(/\r?\n/).filter((l) => !NAV.test(l)).join('\n');

// ---------------------------------------------------------------- 1) parse
const docs = []; // {rel, id, kicker, part, tokens, h1Asc}
const byRel = new Map();
const idSet = new Set();
const entries = []; // entradas do sumário
let mk = 0;

for (const part of PARTS) {
  for (const [rel, kicker] of part.files) {
    const abs = resolve(ROOT, rel);
    if (!existsSync(abs)) { console.warn('AUSENTE:', rel); continue; }
    const env = {};
    const tokens = md.parse(cleanSource(readFileSync(abs, 'utf8')), env);
    const doc = { rel, abs, id: fileIdOf(rel), kicker, part, tokens, h1Asc: null };
    const seen = new Map();
    let firstH1 = true;
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      if (t.type !== 'heading_open') continue;
      const inl = tokens[i + 1];
      const text = inlineText(inl);
      let slug = ghSlug(text);
      const n = seen.get(slug) || 0; seen.set(slug, n + 1);
      if (n) slug += '-' + n;
      const asc = ascii(slug);
      let id = `${doc.id}-${asc}`;
      if (t.tag === 'h1' && firstH1) { id = doc.id; doc.h1Asc = asc; t.attrSet('data-kicker', kicker); }
      t.attrSet('id', id);
      idSet.add(id);
      if (t.tag === 'h1' || t.tag === 'h2') {
        const e = { n: mk++, level: t.tag === 'h1' && firstH1 ? 1 : 2, id, title: text, doc };
        entries.push(e);
        const m = new Token('html_inline', '', 0);
        m.content = `<span class="mk">zzmk${e.n}zz</span>`;
        inl.children.push(m);
      }
      if (t.tag === 'h1') firstH1 = false;
    }
    docs.push(doc);
    byRel.set(rel.replace(/\\/g, '/'), doc);
  }
}

// ---------------------------------------------------------------- 2) links, imagens, caixas
const missing = new Set();
const resolveAnchor = (doc, anchor) => {
  const a = ascii(anchor.toLowerCase());
  const id = `${doc.id}-${a}`;
  if (idSet.has(id)) return id;
  if (doc.h1Asc === a) return doc.id;
  return null;
};
for (const doc of docs) {
  const dir = dirname(doc.abs);
  const toks = doc.tokens;
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.type === 'table_open') {
      let cols = 0;
      for (let j = i + 1; j < toks.length && toks[j].type !== 'thead_close'; j++) if (toks[j].type === 'th_open') cols++;
      if (cols >= 7) t.attrSet('class', 'wide');
    }
    if (t.type === 'blockquote_open') {
      const first = toks[i + 3] && toks[i + 3].type === 'inline' ? toks[i + 3].content : '';
      const head = first.slice(0, 60).toLowerCase();
      let cls = '';
      if (/^(\*\*)?\s*(⚠|cuidado|atenção|aviso|perigo|importante)/.test(head)) cls = 'warn';
      else if (/^(\*\*)?\s*(💡|dica|observação|nota|recomendação|contexto|por onde começar|boas práticas)/.test(head)) cls = 'tip';
      let depth = 0, len = 0;
      for (let j = i; j < toks.length; j++) {
        if (toks[j].type === 'blockquote_open') depth++;
        if (toks[j].type === 'blockquote_close' && --depth === 0) break;
        if (toks[j].type === 'inline') len += toks[j].content.length;
      }
      if (len > 1100) cls += ' long';
      if (cls) t.attrSet('class', cls.trim());
    }
    if (t.type !== 'inline') continue;
    for (const c of t.children) {
      if (c.type === 'image') {
        const src = decodeURI(c.attrGet('src'));
        if (!/^https?:/.test(src)) c.attrSet('src', pathToFileURL(resolve(dir, src)).href);
      } else if (c.type === 'link_open') {
        let href = c.attrGet('href') || '';
        if (/^(https?:|mailto:)/.test(href)) continue;
        let [path, anchor] = href.split('#');
        try { path = decodeURIComponent(path); anchor = anchor ? decodeURIComponent(anchor) : ''; } catch { /* mantém */ }
        let target = doc;
        if (path) {
          const rel = relative(ROOT, resolve(dir, path)).split(sep).join('/');
          target = byRel.get(rel);
          if (!target) { missing.add(`${doc.rel} -> ${path}`); c.attrSet('href', '#'); continue; }
        }
        const id = anchor ? resolveAnchor(target, anchor) : target.id;
        if (!id) { missing.add(`${doc.rel} -> ${path}#${anchor}`); c.attrSet('href', `#${target.id}`); continue; }
        c.attrSet('href', `#${id}`);
      }
    }
  }
}
if (missing.size) console.warn('Links sem destino no livro:\n  ' + [...missing].join('\n  '));

// blocos de código: diagramas ASCII encolhem para caber na largura
md.renderer.rules.fence = (tokens, idx) => {
  const code = tokens[idx].content.replace(/\n$/, '');
  const lines = code.split('\n');
  const max = Math.max(...lines.map((l) => [...l].length));
  const boxy = /[│┌└├┤─┐┘┬┴┼╔║═]/.test(code);
  const fit = 112; // colunas que cabem em 7,6pt Consolas
  if (boxy) {
    const size = max > fit ? Math.max(5.2, (7.6 * fit) / max) : 7.6;
    return `<pre class="diagram${lines.length > 28 ? ' tall' : ''}" style="font-size:${size.toFixed(2)}pt"><code>${esc(code)}</code></pre>\n`;
  }
  return `<pre><code>${esc(code)}</code></pre>\n`;
};

// ---------------------------------------------------------------- 3) HTML
const cssVar = (k) => '--' + k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
const palette = ':root{' + Object.entries(cfg.palette).map(([k, v]) => `${cssVar(k)}:${v}`).join(';') + '}';
const css = readFileSync(resolve(HERE, 'style.css'), 'utf8').replaceAll('__TITLE__', cfg.title).replaceAll('__RUNNING__', cfg.running) + '\n' + palette + '\n.toc.nonum .dots, .toc.nonum .pg { display: none; }\n';
const dateStr = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

const render = (pages) => {
  const body = [];
  body.push(`<div class="cover"><div class="bar"></div><div class="eyebrow">${esc(cfg.eyebrow)}</div>
    <h1>${esc(cfg.title)}</h1>
    <div class="subtitle">${esc(cfg.subtitle)}</div>
    <div class="layers">${cfg.cover()}</div>
    <div class="foot"><b>${esc(cfg.foot)}</b><br>Edição de ${esc(dateStr)}</div></div>`);

  body.push(`<section class="front colophon"><h2 class="front-title">Sobre este livro</h2>
    ${cfg.colophon}
    <p class="small">Documento gerado automaticamente a partir dos arquivos Markdown em <code>${esc(cfg.root)}</code>. Links internos levam ao capítulo ou à seção de destino.</p></section>`);

  // sumário
  const toc = [];
  for (const part of PARTS) {
    toc.push(`<div class="toc-part">${esc(part.num)} — ${esc(part.title)}</div>`);
    for (const e of entries.filter((x) => x.doc.part === part)) {
      const pg = pages === false ? '' : pages ? pages.get(e.n) ?? '' : '000';
      toc.push(`<div class="toc-entry"><a class="l${e.level}" href="#${e.id}"><span class="t">${esc(e.title)}</span><span class="dots"></span><span class="pg">${pg}</span></a></div>`);
    }
  }
  body.push(`<section class="front toc${pages === false ? ' nonum' : ''}"><h2 class="front-title">Sumário</h2>${toc.join('\n')}</section>`);

  let lastPart = null;
  for (const doc of docs) {
    if (doc.part !== lastPart) {
      lastPart = doc.part;
      body.push(`<div class="part"><div class="stripe"></div><div class="num">${esc(doc.part.num)}</div><div class="motif">${cfg.motif(doc.part.key)}</div><h1>${esc(doc.part.title)}</h1><div class="desc">${esc(doc.part.desc)}</div></div>`);
    }
    let html = md.renderer.render(doc.tokens, md.options, {});
    html = html.replace(/<p>(<img [^>]*?alt="([^"]*)"[^>]*>)<\/p>/g, (_, img, alt) => `<figure>${img}${alt ? `<figcaption>${alt}</figcaption>` : ''}</figure>`);
    body.push(`<section class="chapter">${html}</section>`);
  }
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(cfg.title)}</title><style>${css}</style></head><body>${body.join('\n')}</body></html>`;
};

// ---------------------------------------------------------------- 4) Chrome
const print = () => {
  const profile = resolve(OUT, '.chrome-profile');
  execFileSync(CHROME, [
    '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
    '--generate-pdf-document-outline', `--user-data-dir=${profile}`, `--print-to-pdf=${PDF}`, pathToFileURL(HTML).href,
  ], { timeout: 20 * 60 * 1000, stdio: 'ignore' });
};
const findPdftotext = () => {
  const cands = [process.env.PDFTOTEXT_PATH, 'pdftotext', 'C:\\Program Files\\Git\\mingw64\\bin\\pdftotext.exe', 'C:\\msys64\\mingw64\\bin\\pdftotext.exe', 'C:\\Program Files (x86)\\Git\\mingw64\\bin\\pdftotext.exe'].filter(Boolean);
  for (const c of cands) {
    try { execFileSync(c, ['-v'], { stdio: 'ignore' }); return c; } catch (e) { if (e.code !== 'ENOENT' && e.status !== null && e.status !== undefined) return c; }
  }
  return null;
};
const PDFTOTEXT = findPdftotext();
const measure = () => {
  const txt = execFileSync(PDFTOTEXT, ['-layout', PDF, '-'], { maxBuffer: 1 << 30, encoding: 'utf8' });
  const pages = new Map();
  txt.split('\f').forEach((p, i) => { for (const m of p.matchAll(/zzmk(\d+)zz/g)) if (!pages.has(+m[1])) pages.set(+m[1], i + 1); });
  return { pages, total: txt.split('\f').length - 1 };
};

console.log(`${docs.length} arquivos, ${entries.length} entradas no sumário`);
if (!PDFTOTEXT) {
  console.warn('AVISO: pdftotext não encontrado; o sumário sairá sem números de página.');
  console.warn('Para numerar, instale o poppler ou defina PDFTOTEXT_PATH (no Git for Windows: C:\\Program Files\\Git\\mingw64\\bin\\pdftotext.exe).');
  writeFileSync(HTML, render(false));
  print();
  console.log('PDF:', PDF);
  process.exit(0);
}
writeFileSync(HTML, render(null));
console.log('Passada 1: imprimindo...');
print();
const p1 = measure();
console.log(`  ${p1.total} páginas; ${p1.pages.size}/${entries.length} títulos localizados`);
writeFileSync(HTML, render(p1.pages));
console.log('Passada 2: imprimindo com o sumário numerado...');
print();
const p2 = measure();
let diff = 0;
for (const [k, v] of p1.pages) if (p2.pages.get(k) !== v) diff++;
console.log(`  ${p2.total} páginas; títulos com número diferente da passada 1: ${diff}`);
console.log('PDF:', PDF);
