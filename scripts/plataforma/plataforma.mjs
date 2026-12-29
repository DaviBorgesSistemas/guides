// plataforma — gera um site estático navegável de projects/projects-docs.
// Uso: node plataforma.mjs [--src projects/projects-docs] [--out projects/plataforma] [--servir [porta]]
// Cada projeto vira: documentação (markdown → html), outros documentos, protótipos (iframe), assets (galeria) e design.
// Só Node + marked. O site abre direto do disco (links relativos) ou com --servir.
import { marked } from 'marked';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, copyFileSync, rmSync, existsSync, createReadStream } from 'node:fs';
import { createServer } from 'node:http';
import { join, resolve, dirname, relative, extname, basename, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '..', '..');
const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 && !String(args[i + 1]).startsWith('--') ? args[i + 1] : null; };
const SRC = resolve(opt('--src') ?? join(REPO, 'projects', 'projects-docs'));
const OUT = resolve(opt('--out') ?? join(REPO, 'projects', 'plataforma'));

const IMG = new Set(['.svg', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico']);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const strip = (h) => String(h).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const toPosix = (p) => p.split('\\').join('/');
const walk = (dir, base = dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  if (e.name === 'node_modules' || e.name === '.git' || (e.name === 'referencia' && dir === base)) return [];
  const p = join(dir, e.name);
  return e.isDirectory() ? walk(p, base) : [toPosix(relative(base, p))];
});
const slugify = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s+/g, '-');
const upRoot = (rel) => '../'.repeat(Math.max(0, rel.split('/').length - 1));

// ---------- markdown ----------
const broken = [];
let ctx = null; // { dir (posix, relativo ao projeto), files:Set, toc:[], seen:Map }
const mdToHtml = (rel) => (rel === 'DOCUMENTACAO.md' ? 'index.html' : rel.replace(/\.md$/i, '.html'));
const fixHref = (href) => {
  if (!href || /^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href)) return { href, kind: href?.startsWith('#') ? 'hash' : 'ext' };
  const [pathPart, hash] = href.split('#');
  const target = posix.normalize(posix.join(ctx.dir, decodeURI(pathPart)));
  if (target.startsWith('..')) return { kind: 'out' };
  if (/\.md$/i.test(target) && ctx.files.has(target)) {
    return { kind: 'doc', href: posix.relative(ctx.dir || '.', mdToHtml(target)) + (hash ? '#' + hash : '') };
  }
  if (!pathPart) return { href, kind: 'hash' };
  const trimmed = target.replace(/\/$/, '');
  const exists = ctx.files.has(trimmed) || [...ctx.files].some((f) => f.startsWith(trimmed + '/'));
  return { href, kind: exists ? 'file' : 'broken', html: /\.html?$/i.test(trimmed) };
};
marked.use({
  gfm: true,
  renderer: {
    heading({ tokens, depth }) {
      const inner = this.parser.parseInline(tokens);
      let id = slugify(strip(inner));
      const n = ctx.seen.get(id) ?? 0; ctx.seen.set(id, n + 1); if (n) id += '-' + n;
      if (depth >= 2 && depth <= 3) ctx.toc.push({ depth, id, text: strip(inner) });
      return `<h${depth} id="${id}">${inner}<a class="anchor" href="#${id}" aria-label="link para esta seção">#</a></h${depth}>\n`;
    },
    code({ text, lang }) {
      if (lang === 'mermaid') return `<pre class="mermaid" data-src="${esc(text)}">${esc(text)}</pre>\n`;
      return `<pre><code${lang ? ` class="language-${esc(lang)}"` : ''}>${esc(text)}</code></pre>\n`;
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const r = fixHref(href);
      if (r.kind === 'out') return `<span class="ext" title="Este arquivo fica fora da plataforma">${text}</span>`;
      const t = title ? ` title="${esc(title)}"` : '';
      if (r.kind === 'ext') return `<a href="${esc(href)}"${t} target="_blank" rel="noopener">${text}</a>`;
      if (r.kind === 'broken') { broken.push(ctx.dir + ' → ' + href); }
      if (r.kind === 'broken') return `<a class="broken" href="${esc(href)}"${t}>${text}</a>`;
      if (r.html) return `<a href="${esc(r.href)}"${t} target="_blank" rel="noopener">${text}</a>`;
      return `<a href="${esc(r.href)}"${t}>${text}</a>`;
    },
    image({ href, title, text }) {
      return `<img src="${esc(href)}" alt="${esc(text)}"${title ? ` title="${esc(title)}"` : ''} loading="lazy">`;
    },
  },
});
const renderMd = (src, dir, files) => {
  ctx = { dir, files, toc: [], seen: new Map() };
  const html = marked.parse(src).replace(/<table>/g, '<div class="tw"><table>').replace(/<\/table>/g, '</table></div>');
  return { html, toc: ctx.toc };
};

// ---------- dados do projeto ----------
const parseFicha = (md) => {
  const out = {};
  for (const l of md.split('\n').slice(0, 30)) {
    const m = l.match(/^\|\s*([^|]+?)\s*\|\s*(.+?)\s*\|\s*$/);
    if (m && !/^-+$/.test(m[1]) && m[1] !== 'Ficha') out[m[1]] = m[2].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '');
  }
  return out;
};
const pick = (files, names) => names.map((n) => files.find((f) => f.toLowerCase() === n)).find(Boolean);
const loadProject = (dirName) => {
  const root = join(SRC, dirName);
  const files = walk(root);
  const fileSet = new Set(files);
  const docMd = files.includes('DOCUMENTACAO.md') ? readFileSync(join(root, 'DOCUMENTACAO.md'), 'utf8') : '';
  const h1 = docMd.match(/^#\s+(.+)$/m)?.[1] ?? dirName;
  const [name, ...rest] = h1.split(/\s+[—–-]\s+/);
  const ficha = parseFicha(docMd);
  let accent = null, accentDark = null, designName = null;
  if (fileSet.has('design/design.json')) {
    try {
      const d = JSON.parse(readFileSync(join(root, 'design/design.json'), 'utf8'));
      accent = (d.tokens.light ?? d.tokens).accent; accentDark = d.tokens.dark?.accent ?? null; designName = d.name;
    } catch { /* design.json inválido: segue sem cor */ }
  }
  const mds = files.filter((f) => /\.md$/i.test(f));
  const docs = mds.map((f) => {
    const src = readFileSync(join(root, f), 'utf8');
    return { rel: f, out: mdToHtml(f), title: src.match(/^#\s+(.+)$/m)?.[1]?.replace(/[`*]/g, '') ?? basename(f, '.md'), src };
  });
  const order = ['DOCUMENTACAO.md', 'ARQUITETURA.md', 'ROADMAP.md', 'DEBITOS-E-RISCOS.md', 'STITCH-PROMPTS.md'];
  docs.sort((a, b) => (order.indexOf(a.rel) + 1 || 99) - (order.indexOf(b.rel) + 1 || 99) || a.rel.localeCompare(b.rel));
  const htmls = files.filter((f) => /\.html?$/i.test(f) && !f.startsWith('design/') && !f.startsWith('assets/'));
  const titleOf = (f) => (readFileSync(join(root, f), 'utf8').match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() || basename(f)).replace(/&amp;/g, '&');
  // Responsivo = tem layout de tablet ou desktop (media query com min-width >= 600px ou max-width >= 700px),
  // no HTML ou nos .css locais que ele carrega. Queries pequenas (<= 600px) só tiram a moldura de celular.
  const isResponsive = (f) => {
    const html = readFileSync(join(root, f), 'utf8');
    const css = [...html.matchAll(/<link[^>]+href="([^"]+\.css)"/gi)].map((m) => m[1]).filter((h) => !/^(https?:)?\/\//.test(h))
      .map((h) => posix.join(posix.dirname(f), h)).filter((h) => fileSet.has(h)).map((h) => readFileSync(join(root, h), 'utf8'));
    return [html, ...css].some((t) => [...t.matchAll(/@media[^{]*?\(\s*(min|max)-width\s*:\s*(\d+)px/gi)].some(([, k, v]) => (k.toLowerCase() === 'min' ? +v >= 600 : +v >= 700)));
  };
  // Projeto com mais de um produto (web e app) traz uma prancha do Stitch por produto: o rótulo vem da pasta _web/_app.
  const pranchaTitle = (f, nome) => { const m = /prancha/i.test(f) && /_(web|app)\//.exec(f); return m ? `${nome} ${m[1] === 'web' ? 'Web' : 'App'} — Prancha Visual` : null; };
  const protos = htmls.filter((f) => !/(^|\/)telas\//.test(f) || !fileSet.has(f.replace(/telas\/[^/]+$/, 'index.html'))).map((f) => ({ file: f, title: pranchaTitle(f, name.trim()) ?? titleOf(f), responsive: isResponsive(f) }));
  const imgs = files.filter((f) => IMG.has(extname(f).toLowerCase()) && !f.startsWith('design/'));
  const assetHtml = files.filter((f) => f.startsWith('assets/') && /\.html?$/i.test(f));
  const logoFile = pick(files, ['assets/logo.svg', 'assets/icon.svg', 'assets/mark.svg', 'assets/icon.png', 'assets/logo-completo.png', 'assets/logo-simbolo.png']);
  const bannerFile = pick(files, ['assets/banner.svg']) ?? logoFile ?? imgs[0];
  return { dirName, slug: dirName.toLowerCase(), root, files, fileSet, name: name.trim(), tagline: rest.join(' — '), ficha,
    estado: ficha.Estado ?? '', accent, accentDark, docs, protos, imgs, assetHtml, logoFile, bannerFile, hasDesign: fileSet.has('design/design-system.html'),
    pranchas: protos.filter((x) => /prancha/i.test(x.file)) };
};

// ---------- páginas ----------
const CDN_MERMAID = 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';
const head = (title, root, accent, accentDark) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><link rel="stylesheet" href="${root}_static/app.css">
${accent ? `<style>:root{--accent:${accent}}html[data-theme=dark]{--accent:${accentDark ?? accent}}</style>` : ''}
<script>(function(){var t=localStorage.getItem('pd-theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');document.documentElement.dataset.theme=t})()</script></head>`;
const topbar = (root) => `<header class="top"><a class="brand" href="${root}index.html"><span class="dot"></span>Projetos</a>
<div class="search"><input id="q" type="search" placeholder="Buscar em todos os projetos…" autocomplete="off"><div id="res" hidden></div></div>
<button id="theme" type="button" title="Alternar claro/escuro">◐</button></header>`;
const tail = (root) => `<script>window.PD_ROOT=${JSON.stringify(root)}</script><script src="${root}_static/app.js"></script></body></html>`;

const chips = (p) => [p.estado && `<span class="chip estado e-${esc(p.estado)}">${esc(p.estado)}</span>`,
  p.ficha['Plataforma'] && `<span class="chip">${esc(p.ficha['Plataforma'].split(/[(,;]/)[0].trim())}</span>`].filter(Boolean).join('');

const projectHeader = (p, up, active) => {
  const tabs = [['index.html', 'Documentação', null, 'doc'], ['_prototipos.html', 'Protótipos', p.protos.length, 'proto'], ['_assets.html', 'Assets', p.imgs.length + p.assetHtml.length, 'assets'], p.hasDesign && ['_design.html', 'Design', null, 'design']].filter(Boolean);
  const logo = p.logoFile ? `<img class="plogo" src="${up}${p.logoFile}" alt="">` : '';
  return `<section class="phead">${logo}<div><h1>${esc(p.name)}</h1><p>${esc(p.tagline)}</p><div class="chips">${chips(p)}${repoLink(p)}</div></div></section>
<nav class="tabs">${tabs.map(([href, label, n, key]) => `<a href="${up}${href}" class="${active === key || (active === 'docs' && key === 'doc') ? 'on' : ''}">${label}${n ? ` <small>${n}</small>` : ''}</a>`).join('')}</nav>`;
};

const LABELS = { 'DOCUMENTACAO.md': 'Documentação', 'ARQUITETURA.md': 'Arquitetura', 'ROADMAP.md': 'Roadmap', 'DEBITOS-E-RISCOS.md': 'Débitos e riscos', 'STITCH-PROMPTS.md': 'Prompts do Stitch' };
const docLabel = (x) => LABELS[x.rel] ?? x.title.slice(0, 60);
const docPage = (p, d) => {
  const dir = posix.dirname(d.rel) === '.' ? '' : posix.dirname(d.rel);
  const root = upRoot(posix.join(p.slug, d.out));
  const up = '../'.repeat(dir ? dir.split('/').length : 0); // volta até a raiz do projeto
  const { html, toc } = renderMd(d.src, dir, p.fileSet);
  const side = p.docs.map((x) => `<a href="${up}${x.out}" class="${x.rel === d.rel ? 'on' : ''}">${esc(docLabel(x))}<small>${esc(x.rel)}</small></a>`).join('');
  const hdr = projectHeader(p, up, 'doc');
  return head(`${d.title} · ${p.name}`, root, p.accent, p.accentDark) + `<body class="proj">${topbar(root)}
<main class="wrap">${hdr}
<div class="cols"><aside class="docs"><b>Documentos</b>${side}</aside>
<article class="md">${html}<footer class="src">Origem: <code>projects-docs/${esc(p.dirName)}/${esc(d.rel)}</code></footer></article>
<aside class="toc">${toc.length ? '<b>Nesta página</b>' + toc.map((t) => `<a class="d${t.depth}" href="#${t.id}">${esc(t.text)}</a>`).join('') : ''}</aside></div></main>
<script type="module">window.PD_MERMAID=${JSON.stringify(CDN_MERMAID)}</script>${tail(root)}`;
};

const protoPage = (p) => {
  const root = '../';
  const body = p.protos.length ? `<div class="viewer"><aside class="vlist">${p.protos.map((x, i) => `<a href="#${i}" data-f="${esc(x.file)}" data-i="${i}" data-r="${x.responsive ? 1 : 0}"><b>${esc(x.title)}</b><small>${esc(x.file)}</small></a>`).join('')}</aside>
<div class="vmain"><div class="vbar"><span id="sizes"><button data-w="390">Celular</button><button data-w="820">Tablet</button><button data-w="100%" class="on">Largura total</button></span><span id="fixed" class="hint" hidden>Este protótipo é de um tamanho só (celular): não muda com a largura.</span><a id="open" target="_blank" rel="noopener">Abrir em nova aba ↗</a></div>
<div class="vstage"><iframe id="frame" title="Protótipo" loading="lazy"></iframe></div></div></div>` : '<p class="empty">Este projeto ainda não tem protótipo HTML.</p>';
  return head(`Protótipos · ${p.name}`, root, p.accent, p.accentDark) + `<body class="proj">${topbar(root)}<main class="wrap">${projectHeader(p, '', 'proto')}${body}</main>${tail(root)}`;
};

const assetsPage = (p) => {
  const root = '../';
  const byDir = {};
  for (const f of p.imgs) (byDir[posix.dirname(f)] ??= []).push(f);
  const card = (f) => `<figure class="asset"><a href="${esc(f)}" target="_blank" rel="noopener"><span class="chk"><img src="${esc(f)}" alt="${esc(basename(f))}" loading="lazy"></span></a><figcaption><b>${esc(basename(f))}</b><small>${esc(extname(f).slice(1).toUpperCase())}</small></figcaption></figure>`;
  const groups = Object.entries(byDir).sort(([a], [b]) => (a === 'assets' ? -1 : b === 'assets' ? 1 : a.localeCompare(b)))
    .map(([dir, fs]) => `<h2>${dir === 'assets' ? 'Logos, banners e imagens' : esc(dir)}</h2><div class="agrid">${fs.map(card).join('')}</div>`).join('');
  const htmlAssets = p.assetHtml.length ? `<h2>Páginas HTML</h2><div class="hgrid">${p.assetHtml.map((f) => `<figure class="hasset"><iframe src="${esc(f)}" loading="lazy" title="${esc(f)}"></iframe><figcaption><b>${esc(basename(f))}</b><a href="${esc(f)}" target="_blank" rel="noopener">Abrir ↗</a></figcaption></figure>`).join('')}</div>` : '';
  return head(`Assets · ${p.name}`, root, p.accent, p.accentDark) + `<body class="proj">${topbar(root)}<main class="wrap">${projectHeader(p, '', 'assets')}${groups}${htmlAssets}${groups || htmlAssets ? '' : '<p class="empty">Sem imagens neste projeto.</p>'}</main>
<div id="lb" hidden><img alt=""></div>${tail(root)}`;
};

const designPage = (p) => {
  const root = '../';
  return head(`Design · ${p.name}`, root, p.accent, p.accentDark) + `<body class="proj">${topbar(root)}<main class="wrap">${projectHeader(p, '', 'design')}
<div class="vbar"><button data-d="design/design-system.html" class="on">Design System</button><button data-d="design/storybook.html">Storybook</button>${p.pranchas.map((x) => `<button data-d="${esc(x.file)}">${esc(x.title)}</button>`).join('')}<a id="open" target="_blank" rel="noopener">Abrir em nova aba ↗</a></div>
<div class="vstage tall"><iframe id="dframe" src="design/design-system.html" title="Design"></iframe></div></main>${tail(root)}`;
};

const repoLink = (p) => { const m = /github\.com\/[\w.-]+\/[\w.-]+/.exec(p.ficha['Código'] ?? ''); return m ? `<a class="chip repo" href="https://${m[0]}" target="_blank" rel="noopener">GitHub ↗</a>` : ''; };

const homePage = (ps) => {
  const root = '';
  const card = (p) => `<a class="card" href="${p.slug}/index.html" data-q="${esc((p.name + ' ' + p.tagline + ' ' + p.estado + ' ' + (p.ficha.Stack ?? '')).toLowerCase())}" data-e="${esc(p.estado)}" style="${p.accent ? `--accent:${p.accent}` : ''}">
<div class="cban">${p.bannerFile ? `<img src="${p.slug}/${esc(p.bannerFile)}" alt="" loading="lazy">` : ''}</div>
<div class="cbody"><h3>${esc(p.name)}</h3><p>${esc(p.tagline)}</p><div class="chips">${chips(p)}</div>
<div class="meta">${p.docs.length} docs · ${p.protos.length} protótipos · ${p.imgs.length} imagens${p.hasDesign ? ' · design' : ''}${p.pranchas.length ? ' · prancha visual' : ''}</div></div></a>`;
  return head('Projetos', root, null) + `<body class="home">${topbar(root)}<main class="wrap">
<section class="hero"><h1>Projetos</h1><p>${ps.length} projetos documentados: leia a documentação, abra os protótipos, veja logos, banners e o design system de cada um.</p>
<div class="filters"><input id="fq" type="search" placeholder="Filtrar…"></div></section>
<div class="grid" id="grid">${ps.map(card).join('')}</div></main>${tail(root)}`;
};

// ---------- estáticos ----------
const CSS = `
:root{--bg:#f6f7f9;--surface:#fff;--text:#16202a;--muted:#5d6b7a;--line:#e1e6ec;--accent:#3b5bdb;--code:#f0f2f5;--shadow:0 1px 2px rgba(0,0,0,.05),0 6px 20px rgba(16,24,40,.06)}
html[data-theme=dark]{--bg:#0f141a;--surface:#171e26;--text:#e7edf3;--muted:#9aa8b6;--line:#26303b;--code:#1d2630;--shadow:0 1px 2px rgba(0,0,0,.4)}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:76px}
html{color-scheme:light}html[data-theme=dark]{color-scheme:dark}
*{scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--muted) 35%,transparent) transparent}
::-webkit-scrollbar{width:8px;height:8px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--muted) 35%,transparent);border-radius:999px}::-webkit-scrollbar-thumb:hover{background:color-mix(in srgb,var(--muted) 60%,transparent)}::-webkit-scrollbar-corner{background:transparent}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.65 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}
a{color:var(--accent)}img{max-width:100%}
.top{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:16px;padding:10px 24px;background:color-mix(in srgb,var(--surface) 90%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.brand{font-weight:800;font-size:18px;text-decoration:none;color:var(--text);display:flex;align-items:center;gap:8px}.dot{width:14px;height:14px;border-radius:5px;background:var(--accent)}
.search{position:relative;flex:1;max-width:520px;margin-left:auto}.search input{width:100%;padding:8px 14px;border-radius:999px;border:1px solid var(--line);background:var(--bg);color:var(--text);font:inherit;font-size:14px}
#res{position:absolute;top:44px;left:0;right:0;max-height:70vh;overflow:auto;background:var(--surface);border:1px solid var(--line);border-radius:14px;box-shadow:var(--shadow);padding:6px}
#res a{display:block;padding:8px 12px;border-radius:10px;text-decoration:none;color:var(--text);font-size:14px}#res a:hover{background:var(--bg)}#res small{display:block;color:var(--muted)}#res mark{background:color-mix(in srgb,var(--accent) 25%,transparent);color:inherit}
#theme{border:1px solid var(--line);background:var(--surface);color:var(--text);border-radius:999px;width:36px;height:36px;cursor:pointer;font-size:16px}
.wrap{max-width:1320px;margin:0 auto;padding:24px}
.hero h1{font-size:36px;margin:12px 0 4px;letter-spacing:-.02em}.hero p{color:var(--muted);margin:0 0 18px;max-width:680px}
.filters{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:22px}.filters button{border:1px solid var(--line);background:var(--surface);color:var(--text);padding:6px 14px;border-radius:999px;cursor:pointer;font:inherit;font-size:13.5px}
.filters button.on{background:var(--text);color:var(--bg);border-color:var(--text)}.filters input{padding:7px 14px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--text);font:inherit;font-size:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:20px}
.card{display:block;background:var(--surface);border:1px solid var(--line);border-radius:18px;overflow:hidden;text-decoration:none;color:var(--text);box-shadow:var(--shadow);transition:transform .15s,border-color .15s}
.card:hover{transform:translateY(-3px);border-color:var(--accent)}.cban{aspect-ratio:1000/280;background:color-mix(in srgb,var(--accent) 14%,var(--surface));display:grid;place-items:center;overflow:hidden}
.cban img{width:100%;height:100%;object-fit:cover}.cbody{padding:14px 16px 16px}.cbody h3{margin:0 0 2px;font-size:19px}.cbody p{margin:0 0 10px;color:var(--muted);font-size:14px;line-height:1.45;min-height:40px}
.meta{margin-top:10px;font-size:12.5px;color:var(--muted)}
.chips{display:flex;gap:6px;flex-wrap:wrap}.chip{font-size:12px;font-weight:600;padding:2px 10px;border-radius:999px;background:var(--code);color:var(--muted)}
.chip.repo{text-decoration:none;background:var(--text);color:var(--bg)}.chip.estado{background:color-mix(in srgb,var(--accent) 16%,transparent);color:var(--accent)}
.phead{display:flex;gap:18px;align-items:center;padding:8px 0 16px}.phead h1{margin:0;font-size:30px;letter-spacing:-.02em}.phead p{margin:2px 0 8px;color:var(--muted)}
.plogo{width:72px;height:72px;border-radius:18px;object-fit:cover;box-shadow:var(--shadow)}
.tabs{display:flex;gap:4px;border-bottom:1px solid var(--line);margin-bottom:24px;overflow:auto}.tabs a{padding:10px 16px;text-decoration:none;color:var(--muted);font-weight:600;border-bottom:3px solid transparent;white-space:nowrap}
.tabs a.on{color:var(--accent);border-color:var(--accent)}.tabs small{background:var(--code);padding:1px 7px;border-radius:999px;font-size:11.5px;margin-left:4px}
.cols{display:grid;grid-template-columns:220px minmax(0,1fr) 220px;gap:32px;align-items:start}
.docs,.toc{position:sticky;top:76px;font-size:13.5px;max-height:calc(100vh - 96px);overflow:auto;display:flex;flex-direction:column;gap:2px}
.docs b,.toc b{font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-bottom:6px}
.docs a{padding:7px 10px;border-radius:10px;text-decoration:none;color:var(--text)}.docs a small{display:block;color:var(--muted);font-size:11.5px}.docs a.on{background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent);font-weight:600}
.toc a{color:var(--muted);text-decoration:none;padding:3px 0 3px 10px;border-left:2px solid var(--line)}.toc a.d3{padding-left:22px;font-size:12.5px}.toc a:hover,.toc a.on{color:var(--accent);border-color:var(--accent)}
.md{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:32px 40px;min-width:0;box-shadow:var(--shadow)}
.md h1{font-size:32px;line-height:1.2;margin:0 0 16px;letter-spacing:-.02em}.md h2{margin:40px 0 12px;padding-bottom:8px;border-bottom:1px solid var(--line);font-size:24px}.md h3{margin:28px 0 8px;font-size:19px}
.md h1 .anchor,.md h2 .anchor,.md h3 .anchor,.md h4 .anchor{opacity:0;margin-left:8px;text-decoration:none;color:var(--muted);font-weight:400}.md :is(h1,h2,h3,h4):hover .anchor{opacity:1}
.md img{border-radius:12px}.md p>img:only-child{display:block;margin:12px auto}
.md blockquote{margin:16px 0;padding:10px 18px;border-left:4px solid var(--accent);background:color-mix(in srgb,var(--accent) 7%,transparent);border-radius:0 12px 12px 0}.md blockquote p{margin:6px 0}
.md code{background:var(--code);padding:2px 6px;border-radius:6px;font:13.5px ui-monospace,Consolas,monospace}.md pre{background:var(--code);padding:14px 18px;border-radius:12px;overflow:auto;border:1px solid var(--line)}.md pre code{background:none;padding:0}
.md pre.mermaid{background:transparent;border:1px dashed var(--line);text-align:center}
.tw{overflow-x:auto;margin:16px 0}.md table{border-collapse:collapse;width:100%;font-size:14.5px}.md th,.md td{border:1px solid var(--line);padding:8px 12px;text-align:left;vertical-align:top}.md th{background:var(--code)}
.md a.broken{color:var(--muted);text-decoration:line-through}.md .ext{border-bottom:1px dotted var(--muted);cursor:help}.md hr{border:0;border-top:1px solid var(--line);margin:28px 0}
.src{margin-top:40px;padding-top:12px;border-top:1px solid var(--line);color:var(--muted);font-size:13px}
.viewer{display:grid;grid-template-columns:260px minmax(0,1fr);gap:20px;align-items:start}.vlist{display:flex;flex-direction:column;gap:6px}
.vlist a{padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--surface);text-decoration:none;color:var(--text);font-size:14px}.vlist a small{display:block;color:var(--muted);word-break:break-all}.vlist a.on{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--surface))}
.vbar{display:flex;gap:8px;align-items:center;margin-bottom:12px;flex-wrap:wrap}.vbar button{border:1px solid var(--line);background:var(--surface);color:var(--text);padding:6px 14px;border-radius:999px;cursor:pointer;font:inherit;font-size:13.5px}
.vbar button.on{background:var(--accent);border-color:var(--accent);color:#fff}.hint{color:var(--muted);font-size:13.5px}.vbar a{margin-left:auto;font-size:13.5px}
.vstage{background:repeating-conic-gradient(var(--code) 0 25%,transparent 0 50%) 0 0/20px 20px;border:1px solid var(--line);border-radius:16px;padding:16px;display:flex;justify-content:center;overflow:auto}
.vstage iframe{width:100%;height:78vh;border:1px solid var(--line);border-radius:12px;background:#fff;transition:width .2s}.vstage.tall iframe{height:82vh}
h2{margin:28px 0 12px}.agrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px}
.asset{margin:0;background:var(--surface);border:1px solid var(--line);border-radius:16px;overflow:hidden}.asset a{display:block}.chk{display:block;height:170px;padding:12px;overflow:hidden;background:repeating-conic-gradient(var(--code) 0 25%,transparent 0 50%) 0 0/16px 16px}
.chk img{width:100%;height:100%;object-fit:contain;border-radius:0}.asset figcaption,.hasset figcaption{display:flex;justify-content:space-between;gap:8px;padding:10px 12px;font-size:13px}.asset small{color:var(--muted)}
.hgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:18px}.hasset{margin:0;background:var(--surface);border:1px solid var(--line);border-radius:16px;overflow:hidden}.hasset iframe{width:100%;height:340px;border:0;background:#fff}
.empty{color:var(--muted);padding:40px;text-align:center;border:1px dashed var(--line);border-radius:16px}
#lb{position:fixed;inset:0;background:rgba(0,0,0,.8);z-index:50;display:grid;place-items:center;cursor:zoom-out}#lb[hidden]{display:none}#lb img{max-width:92vw;max-height:92vh;background:#fff;border-radius:12px}
@media(max-width:1100px){.cols{grid-template-columns:200px minmax(0,1fr)}.toc{display:none}}
@media(max-width:760px){.cols,.viewer{grid-template-columns:1fr}.docs{position:static;flex-direction:row;flex-wrap:wrap}.md{padding:20px}.wrap{padding:14px}.hgrid{grid-template-columns:1fr}}
`;

const JS = `
(function(){
var R=window.PD_ROOT||'',d=document,rt=d.documentElement;
d.getElementById('theme').onclick=function(){var t=rt.dataset.theme==='dark'?'light':'dark';rt.dataset.theme=t;localStorage.setItem('pd-theme',t);mermaidRender()};
/* busca global (índice carregado só no primeiro foco) */
var q=d.getElementById('q'),res=d.getElementById('res'),loaded=false;
function load(cb){if(window.PD_INDEX)return cb();var s=d.createElement('script');s.src=R+'_static/search-index.js';s.onload=cb;d.head.appendChild(s)}
function esc(s){return s.replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function run(){var t=q.value.trim().toLowerCase();if(t.length<2){res.hidden=true;return}
 var w=t.split(/\\s+/),out=[];
 PD_INDEX.forEach(function(e){var hay=(e.t+' '+e.h+' '+e.x).toLowerCase(),ok=w.every(function(k){return hay.indexOf(k)>=0});if(!ok)return;
  var i=hay.indexOf(w[0]),sn=i>=0?e.x.slice(Math.max(0,i-50),i+110):'';var score=(e.t.toLowerCase().indexOf(w[0])>=0?2:0)+(e.p.toLowerCase().indexOf(w[0])>=0?1:0);out.push({e:e,sn:sn,s:score})});
 out.sort(function(a,b){return b.s-a.s});
 res.innerHTML=out.slice(0,12).map(function(o){return '<a href="'+R+o.e.u+'"><b>'+esc(o.e.t)+'</b> · '+esc(o.e.p)+'<small>'+esc(o.sn)+'</small></a>'}).join('')||'<a>Nada encontrado</a>';res.hidden=false}
q.addEventListener('input',function(){load(run)});q.addEventListener('focus',function(){load(function(){})});
d.addEventListener('click',function(e){if(!e.target.closest('.search'))res.hidden=true});
/* mermaid */
var mm=null;
window.mermaidRender=function(){var n=d.querySelectorAll('pre.mermaid');if(!n.length)return;
 import(window.PD_MERMAID||'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs').then(function(m){mm=m.default;
  var dk=rt.dataset.theme==='dark';mm.initialize({startOnLoad:false,theme:dk?'dark':'default',securityLevel:'loose',themeVariables:dk?{pieTitleTextColor:'#e7edf3',pieLegendTextColor:'#e7edf3',pieSectionTextColor:'#ffffff',pieStrokeColor:'#171e26',pieOuterStrokeColor:'#171e26',textColor:'#e7edf3'}:{}});
  n.forEach(function(p){p.removeAttribute('data-processed');p.textContent=p.dataset.src});mm.run({nodes:n})}).catch(function(){})};
mermaidRender();
/* toc ativo */
var tl=[].slice.call(d.querySelectorAll('.toc a'));if(tl.length&&'IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){tl.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-80px 0px -70% 0px'});
 tl.forEach(function(a){var h=d.getElementById(a.getAttribute('href').slice(1));if(h)io.observe(h)})}
/* home: filtros */
var grid=d.getElementById('grid');if(grid){var est='',txt='';var apply=function(){[].forEach.call(grid.children,function(c){c.hidden=!((!est||c.dataset.e===est)&&(!txt||c.dataset.q.indexOf(txt)>=0))})};
 [].forEach.call(d.querySelectorAll('.filters button'),function(b){b.onclick=function(){est=b.dataset.e;[].forEach.call(d.querySelectorAll('.filters button'),function(x){x.classList.toggle('on',x===b)});apply()}});
 d.getElementById('fq').oninput=function(e){txt=e.target.value.toLowerCase();apply()}}
/* protótipos */
var fr=d.getElementById('frame');if(fr){var links=[].slice.call(d.querySelectorAll('.vlist a'));
 var sel=function(i){var a=links[i]||links[0];links.forEach(function(x){x.classList.toggle('on',x===a)});fr.src=a.dataset.f;var r=a.dataset.r==='1';d.getElementById('sizes').hidden=!r;d.getElementById('fixed').hidden=r;fr.style.width='100%';[].forEach.call(d.querySelectorAll('#sizes button'),function(x){x.classList.toggle('on',x.dataset.w==='100%')});d.getElementById('open').href=a.dataset.f};
 links.forEach(function(a,i){a.onclick=function(e){e.preventDefault();history.replaceState(null,'','#'+i);sel(i)}});sel(parseInt(location.hash.slice(1))||0);
 [].forEach.call(d.querySelectorAll('#sizes button'),function(b){b.onclick=function(){[].forEach.call(d.querySelectorAll('#sizes button'),function(x){x.classList.toggle('on',x===b)});fr.style.width=b.dataset.w==='100%'?'100%':b.dataset.w+'px'}})}
/* design */
var df=d.getElementById('dframe');if(df){var op=d.getElementById('open');op.href=df.getAttribute('src');
 [].forEach.call(d.querySelectorAll('.vbar button'),function(b){b.onclick=function(){[].forEach.call(d.querySelectorAll('.vbar button'),function(x){x.classList.toggle('on',x===b)});df.src=b.dataset.d;op.href=b.dataset.d}})}
/* lightbox */
var lb=d.getElementById('lb');if(lb){d.querySelectorAll('.asset a').forEach(function(a){a.onclick=function(e){if(e.ctrlKey||e.metaKey)return;e.preventDefault();lb.querySelector('img').src=a.href;lb.hidden=false}});lb.onclick=function(){lb.hidden=true}}
})();
`;

// ---------- build ----------
const build = () => {
  if (!existsSync(SRC)) { console.error(`pasta não encontrada: ${SRC}`); process.exit(1); }
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(join(OUT, '_static'), { recursive: true });
  writeFileSync(join(OUT, '.nojekyll'), '');
  const projects = readdirSync(SRC, { withFileTypes: true }).filter((e) => e.isDirectory() && existsSync(join(SRC, e.name, 'DOCUMENTACAO.md')))
    .map((e) => loadProject(e.name)).sort((a, b) => a.name.localeCompare(b.name, 'pt'));
  const index = [];
  const write = (rel, content) => { const f = join(OUT, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, content); };
  for (const p of projects) {
    for (const f of p.files) if (!/\.md$/i.test(f)) { const dst = join(OUT, p.slug, f); mkdirSync(dirname(dst), { recursive: true }); copyFileSync(join(p.root, f), dst); }
    for (const d of p.docs) {
      write(posix.join(p.slug, d.out), docPage(p, d));
      const plain = d.src.replace(/```[\s\S]*?```/g, ' ').replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[#>*`|_-]+/g, ' ').replace(/\s+/g, ' ').trim();
      index.push({ p: p.name, t: d.title, u: posix.join(p.slug, d.out), h: [...d.src.matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => m[1]).join(' · '), x: plain.slice(0, 6000) });
    }
    write(`${p.slug}/_prototipos.html`, protoPage(p));
    write(`${p.slug}/_assets.html`, assetsPage(p));
    if (p.hasDesign) write(`${p.slug}/_design.html`, designPage(p));
  }
  write('index.html', homePage(projects));
  write('_static/app.css', CSS);
  write('_static/app.js', JS);
  write('_static/search-index.js', 'window.PD_INDEX=' + JSON.stringify(index) + ';');
  const n = (k) => projects.reduce((s, p) => s + p[k].length, 0);
  console.log(`ok: ${projects.length} projetos, ${n('docs')} documentos, ${n('protos')} protótipos, ${n('imgs')} imagens → ${OUT}`);
  if (broken.length) console.log([`${broken.length} link(s) para arquivo inexistente:`, ...[...new Set(broken)].slice(0, 15).map((b) => '  ' + b)].join('\n'));
};

build();

if (args.includes('--servir')) {
  const port = Number(opt('--servir')) || 4173;
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon', '.md': 'text/plain; charset=utf-8' };
  createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    let f = resolve(OUT, '.' + p);
    if (!f.startsWith(OUT)) { res.writeHead(403).end(); return; }
    if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
    if (!existsSync(f)) { res.writeHead(404).end('não encontrado'); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(f).toLowerCase()] ?? 'application/octet-stream' });
    createReadStream(f).pipe(res);
  }).listen(port, () => console.log(`http://localhost:${port}/  (Ctrl+C para parar)`));
}
