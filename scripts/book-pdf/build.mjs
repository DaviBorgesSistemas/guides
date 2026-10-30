// Gera um livro em PDF (ou EPUB com --epub) a partir de guides/<livro>/*.md. Uso: node build.mjs <livro> (config em livros/<livro>.mjs)
// Markdown (markdown-it) -> HTML editorial (style.css) -> Chrome headless (--print-to-pdf)
// Passada 1 mede em que página cai cada título; passada 2 imprime o sumário com os números.
import MarkdownIt from 'markdown-it';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { resolve, dirname, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';
import { deflateRawSync } from 'node:zlib';
import { statSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const BOOK = process.argv[2];
const BOOKS_DIR = resolve(HERE, 'livros');
const listBooks = () => readdirSync(BOOKS_DIR).filter((f) => !f.startsWith('_')).map((f) => f.replace(/\.mjs$/, ''));

// `node build.mjs all [livro ...]`: gera todos (ou os indicados) e imprime um resumo; sai com 1 se algum falhar
if (BOOK === 'all') {
  const rest = process.argv.slice(3);
  const flags = rest.filter((a) => a.startsWith('--'));
  const wanted = rest.filter((a) => !a.startsWith('--'));
  const books = wanted.length ? wanted : listBooks();
  const rows = [];
  for (const b of books) {
    const t0 = Date.now();
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), b, ...flags], { encoding: 'utf8', maxBuffer: 1 << 28 });
    const pages = [...(r.stdout || '').matchAll(/(\d+) páginas/g)].pop()?.[1] ?? '-';
    const pdf = (r.stdout || '').match(/^(?:PDF|EPUB): (.+)$/m)?.[1];
    const mb = pdf && existsSync(pdf) ? (statSync(pdf).size / 1048576).toFixed(1) + ' MB' : '-';
    const warn = /AVISO/.test(r.stdout || '') ? ' (sem numeração no sumário)' : '';
    const err = r.status === 0 ? '' : (r.stderr || '').trim().split('\n').slice(-3).join(' | ');
    rows.push({ ok: r.status === 0 });
    console.log(`${r.status === 0 ? 'ok  ' : 'ERRO'} ${b.padEnd(14)} ${String(pages).padStart(4)} págs  ${mb.padStart(8)}  ${((Date.now() - t0) / 1000).toFixed(0)}s${warn}${err ? '\n     ' + err : ''}`);
  }
  const bad = rows.filter((x) => !x.ok).length;
  console.log(`\n${rows.length - bad}/${rows.length} livros gerados em ${resolve(HERE, 'out', flags.includes('--epub') ? 'epub' : 'pdf')}`);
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

// ---------------------------------------------------------------- 2b) EPUB (node build.mjs <livro> --epub; não passa pelo Chrome)
if (process.argv.includes('--epub')) {
  const EPUB = resolve(HERE, 'out', 'epub', cfg.pdf.replace(/\.pdf$/i, '.epub'));
  mkdirSync(dirname(EPUB), { recursive: true });
  md.set({ xhtmlOut: true });

  const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
  const files = []; // {name, data, store}
  const images = new Map(); // caminho absoluto -> {name, mime}
  const docOfId = new Map();
  for (const d of docs) for (const t of d.tokens) if (t.type === 'heading_open') docOfId.set(t.attrGet('id'), d);

  for (const doc of docs) {
    for (const t of doc.tokens) {
      if (t.type !== 'inline') continue;
      for (const c of t.children) {
        if (c.type === 'image') {
          const src = c.attrGet('src');
          if (!src.startsWith('file:')) continue;
          const abs = fileURLToPath(src);
          const ext = abs.slice(abs.lastIndexOf('.')).toLowerCase();
          if (!existsSync(abs) || !MIME[ext]) { console.warn('Imagem ignorada:', abs); continue; }
          if (!images.has(abs)) images.set(abs, { name: `img/i${images.size}${ext}`, mime: MIME[ext], abs });
          c.attrSet('src', '../' + images.get(abs).name);
        } else if (c.type === 'link_open') {
          const href = c.attrGet('href') || '';
          const target = href.startsWith('#') && docOfId.get(href.slice(1));
          if (target) c.attrSet('href', `${target.id}.xhtml${href}`);
        }
      }
    }
  }

  const pal = { navy: '#1f2a44', accent: '#c2410c', codeBg: '#f4f4f5', ...cfg.palette };
  const epubCss = `body{font-family:serif;line-height:1.5}
h1,h2,h3,h4{font-family:sans-serif;color:${pal.navy};line-height:1.25}
h1{border-bottom:2px solid ${pal.accent};padding-bottom:.2em;margin-top:1.2em}
h1[data-kicker]::before{content:attr(data-kicker);display:block;font-size:.55em;letter-spacing:.12em;text-transform:uppercase;color:${pal.accent}}
a{color:${pal.accent}}
code{font-family:monospace;font-size:.88em;background:${pal.codeBg};padding:0 .2em}
pre{background:${pal.codeBg};padding:.6em;white-space:pre-wrap;word-wrap:break-word;font-size:.8em;border-left:3px solid ${pal.accent}}
pre code{background:none;padding:0}
table{border-collapse:collapse;width:100%;font-size:.85em;margin:1em 0}
th,td{border:1px solid #bbb;padding:.3em .5em;text-align:left;vertical-align:top}
th{background:${pal.codeBg}}
blockquote{margin:1em 0;padding:.2em 1em;border-left:4px solid #999;background:#fafafa}
blockquote.warn{border-left-color:#b91c1c}
blockquote.tip{border-left-color:#15803d}
img{max-width:100%}
figure{margin:1em 0;text-align:center}
figcaption{font-size:.8em;color:#555}
.task-box{display:inline-block;width:.9em;height:.9em;border:1px solid #555;line-height:.9em;text-align:center;font-size:.8em}
.mk{display:none}
.cover{text-align:center;margin-top:20%}
.cover .eyebrow{letter-spacing:.2em;text-transform:uppercase;color:${pal.accent}}
.cover h1{border:none;font-size:2.2em}
.part-page{text-align:center;margin-top:25%}
.part-page .num{letter-spacing:.2em;text-transform:uppercase;color:${pal.accent}}`;
  const xhtml = (title, body) => `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="pt-BR" xml:lang="pt-BR"><head><meta charset="utf-8"/><title>${esc(title)}</title><link rel="stylesheet" type="text/css" href="../style.css"/></head><body>${body}</body></html>`;
  const add = (name, data, store = false) => files.push({ name, data: Buffer.from(data), store });

  const items = []; // {id, href, mime, props?}
  const spine = [];
  const page = (id, title, body) => { add(`OEBPS/text/${id}.xhtml`, xhtml(title, body)); items.push({ id, href: `text/${id}.xhtml`, mime: 'application/xhtml+xml' }); spine.push(id); };

  const dateStr = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  page('cover', cfg.title, `<div class="cover"><div class="eyebrow">${esc(cfg.eyebrow)}</div><h1>${esc(cfg.title)}</h1><p>${esc(cfg.subtitle)}</p><p><b>${esc(cfg.foot)}</b><br/>Edição de ${esc(dateStr)}</p></div>`);

  const nav = [];
  let lastPart = null;
  for (const doc of docs) {
    if (doc.part !== lastPart) {
      if (lastPart) nav.push('</ol></li>');
      lastPart = doc.part;
      const pid = 'part-' + ascii(doc.part.num);
      page(pid, doc.part.title, `<div class="part-page"><div class="num">${esc(doc.part.num)}</div><h1>${esc(doc.part.title)}</h1><p>${esc(doc.part.desc)}</p></div>`);
      nav.push(`<li><a href="text/${pid}.xhtml">${esc(doc.part.num)} — ${esc(doc.part.title)}</a><ol>`);
    }
    let html = md.renderer.render(doc.tokens, md.options, {}).replace(/<span class="mk">zzmk\d+zz<\/span>/g, '');
    html = html.replace(/<p>(<img [^>]*?alt="([^"]*)"[^>]*>)<\/p>/g, (_, img, alt) => `<figure>${img}${alt ? `<figcaption>${alt}</figcaption>` : ''}</figure>`);
    page(doc.id, entries.find((e) => e.doc === doc)?.title ?? doc.rel, html);
    let open = false;
    for (const e of entries.filter((x) => x.doc === doc)) {
      if (e.level === 2 && !open) { nav.push('<li><ol>'); open = true; }
      nav.push(`<li><a href="text/${doc.id}.xhtml#${e.id}">${esc(e.title)}</a></li>`);
    }
    if (open) nav.push('</ol></li>');
  }
  if (lastPart) nav.push('</ol></li>');
  add('OEBPS/nav.xhtml', `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="pt-BR"><head><meta charset="utf-8"/><title>Sumário</title></head><body><nav epub:type="toc" id="toc"><h1>Sumário</h1><ol>${nav.join('\n')}</ol></nav></body></html>`);

  add('OEBPS/style.css', epubCss);
  for (const im of images.values()) add('OEBPS/' + im.name, readFileSync(im.abs), true);

  const uid = 'urn:guides:' + BOOK;
  const manifest = [
    '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
    '<item id="css" href="style.css" media-type="text/css"/>',
    ...items.map((i) => `<item id="${i.id}" href="${i.href}" media-type="${i.mime}"/>`),
    ...[...images.values()].map((im, n) => `<item id="img${n}" href="${im.name}" media-type="${im.mime}"/>`),
  ];
  add('OEBPS/content.opf', `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="pt-BR"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">${uid}</dc:identifier><dc:title>${esc(cfg.title)}</dc:title><dc:language>pt-BR</dc:language><dc:creator>${esc(cfg.foot)}</dc:creator><meta property="dcterms:modified">${new Date().toISOString().replace(/\.\d+Z$/, 'Z')}</meta></metadata>
<manifest>${manifest.join('\n')}</manifest><spine>${spine.map((id) => `<itemref idref="${id}"/>`).join('')}</spine></package>`);
  add('META-INF/container.xml', '<?xml version="1.0" encoding="utf-8"?>\n<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>');

  // zip mínimo: "mimetype" primeiro e sem compressão, como exige o EPUB
  const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const entriesZip = [{ name: 'mimetype', data: Buffer.from('application/epub+zip'), store: true }, ...files];
  const chunks = [], central = [];
  let offset = 0;
  for (const f of entriesZip) {
    const name = Buffer.from(f.name);
    const comp = f.store ? f.data : deflateRawSync(f.data);
    const method = f.store ? 0 : 8;
    const crc = crc32(f.data);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6); lh.writeUInt16LE(method, 8);
    lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(comp.length, 18); lh.writeUInt32LE(f.data.length, 22); lh.writeUInt16LE(name.length, 26);
    chunks.push(lh, name, comp);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0x0800, 8); ch.writeUInt16LE(method, 10);
    ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(comp.length, 20); ch.writeUInt32LE(f.data.length, 24); ch.writeUInt16LE(name.length, 28); ch.writeUInt32LE(offset, 42);
    central.push(ch, name);
    offset += 30 + name.length + comp.length;
  }
  const cdSize = central.reduce((s, b) => s + b.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entriesZip.length, 8); end.writeUInt16LE(entriesZip.length, 10); end.writeUInt32LE(cdSize, 12); end.writeUInt32LE(offset, 16);
  writeFileSync(EPUB, Buffer.concat([...chunks, ...central, end]));
  console.log(`${docs.length} capítulos, ${images.size} imagens`);
  console.log('EPUB:', EPUB);
  process.exit(0);
}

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

// HTML autônomo (--html): imagens embutidas e estilo de tela, sem Chrome nem pdftotext
if (process.argv.includes('--html')) {
  const OUT_HTML = resolve(HERE, 'out', 'html', cfg.pdf.replace(/\.pdf$/i, '.html'));
  mkdirSync(dirname(OUT_HTML), { recursive: true });
  const mimes = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml' };
  let html = render(false).replace(/(<img [^>]*?src=")(file:\/\/[^"]+)"/g, (m, pre, url) => {
    try {
      const f = fileURLToPath(decodeURI(url));
      const mime = mimes[f.split('.').pop().toLowerCase()];
      return mime ? `${pre}data:${mime};base64,${readFileSync(f).toString('base64')}"` : m;
    } catch { return m; }
  });
  const screen = `@media screen{html{background:#eceff3}body{max-width:920px;margin:0 auto;padding:0 28px 80px;background:#fff;box-shadow:0 0 24px rgba(0,0,0,.12)}.front,.chapter{page:auto!important;break-after:auto!important;min-height:0!important;height:auto!important;margin-top:48px}.cover,.part{margin:48px auto 0}.cover{margin-top:28px}img{max-width:100%;height:auto}table{display:block;overflow-x:auto}pre{overflow-x:auto}}`;
  html = html.replace('</style>', screen + '</style>');
  writeFileSync(OUT_HTML, html);
  console.log(`${docs.length} arquivos, ${entries.length} entradas no sumário`);
  console.log('HTML:', OUT_HTML);
  process.exit(0);
}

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
