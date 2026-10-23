// Gera o livro em PDF a partir de guides/impressao-3d/*.md
// Markdown (markdown-it) -> HTML editorial (style.css) -> Chrome headless (--print-to-pdf)
// Passada 1 mede em que página cai cada título; passada 2 imprime o sumário com os números.
import MarkdownIt from 'markdown-it';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../guides/impressao-3d');
const OUT = resolve(HERE, 'out');
const HTML = resolve(OUT, 'book.html');
const PDF = resolve(OUT, 'Impressao-3D-Total.pdf');
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
mkdirSync(OUT, { recursive: true });

// ---------------------------------------------------------------- estrutura
const PARTS = [
  { num: 'Parte I', title: 'Fundamentos', desc: 'Mercado, escolha da impressora, materiais e manutenção: a base para imprimir bem.',
    files: [
      ['01-lojas-e-mercado.md', 'Capítulo 1'],
      ['02-escolhendo-impressora.md', 'Capítulo 2'],
      ['03-materiais-filamentos.md', 'Capítulo 3'],
      ['04-manutencao-e-setup.md', 'Capítulo 4'],
    ] },
  { num: 'Parte II', title: 'Fatiamento, acabamento e calibração', desc: 'Conceitos de fatiamento, pós-processamento, tecnologias de impressão e o guia mestre de calibração.',
    files: [
      ['05-fatiamento.md', 'Capítulo 5'],
      ['06-acessorios-acabamento-tecnologias.md', 'Capítulo 6'],
      ['07-calibracao-e-troubleshooting.md', 'Capítulo 7'],
    ] },
  { num: 'Parte III', title: 'Ender 3 V2', desc: 'Manual de upgrade com guias de instalação passo a passo e o guia de venda.',
    files: [
      ['ender3v2/manual-upgrade.md', 'Manual de upgrade'],
      ['ender3v2/instalacao/cr-touch-placa-4-2-2.md', 'Instalação · CR Touch (placa 4.2.2)'],
      ['ender3v2/instalacao/mecanica.md', 'Instalação · Mecânica'],
      ['ender3v2/instalacao/hotend-extrusao.md', 'Instalação · Hotend e extrusão'],
      ['ender3v2/instalacao/eletronica.md', 'Instalação · Eletrônica'],
      ['ender3v2/instalacao/firmware-software.md', 'Instalação · Firmware e software'],
      ['ender3v2/instalacao/extras.md', 'Instalação · Extras'],
      ['ender3v2/guia-venda.md', 'Guia de venda'],
    ] },
  { num: 'Apêndice', title: 'Slicers', desc: 'Guias específicos de Ultimaker Cura, PrusaSlicer e OrcaSlicer.',
    files: [
      ['apendice-slicers/README.md', 'Apêndice · Visão geral'],
      ['apendice-slicers/cura/README.md', 'Apêndice A · Cura'],
      ['apendice-slicers/cura/instalacao-e-configuracao.md', 'Apêndice A · Cura'],
      ['apendice-slicers/cura/configuracoes-por-categoria.md', 'Apêndice A · Cura'],
      ['apendice-slicers/cura/tecnicas-avancadas-e-calibracao.md', 'Apêndice A · Cura'],
      ['apendice-slicers/cura/troubleshooting-e-receitas.md', 'Apêndice A · Cura'],
      ['apendice-slicers/prusaslicer/README.md', 'Apêndice B · PrusaSlicer'],
      ['apendice-slicers/prusaslicer/print-settings.md', 'Apêndice B · PrusaSlicer'],
      ['apendice-slicers/prusaslicer/filament-printer-ender3v2.md', 'Apêndice B · PrusaSlicer'],
      ['apendice-slicers/prusaslicer/ferramentas-e-recursos.md', 'Apêndice B · PrusaSlicer'],
      ['apendice-slicers/prusaslicer/troubleshooting-receitas-referencia.md', 'Apêndice B · PrusaSlicer'],
      ['apendice-slicers/orcaslicer/README.md', 'Apêndice C · OrcaSlicer'],
      ['apendice-slicers/orcaslicer/configuracoes.md', 'Apêndice C · OrcaSlicer'],
      ['apendice-slicers/orcaslicer/calibracao-ferramentas.md', 'Apêndice C · OrcaSlicer'],
    ] },
];

// ---------------------------------------------------------------- utilidades
const md = new MarkdownIt({ html: true, linkify: false, typographer: false });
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
const css = readFileSync(resolve(HERE, 'style.css'), 'utf8') + '\n.toc.nonum .dots, .toc.nonum .pg { display: none; }\n';
const dateStr = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

const layersSvg = (() => {
  const widths = [26, 44, 62, 80, 98, 114, 128, 140, 150, 158];
  const rects = widths.map((w, i) => {
    const y = 20 + i * 9;
    const t = i / (widths.length - 1);
    const col = `hsl(${22 + (1 - t) * 14} ${70 + t * 12}% ${58 - t * 14}%)`;
    return `<rect x="${(160 - w) / 2}" y="${y}" width="${w}" height="6" rx="3" fill="${col}"/>`;
  }).join('');
  return `<svg viewBox="0 0 160 112" width="150mm" xmlns="http://www.w3.org/2000/svg">
    <polygon points="73,0 87,0 80,15" fill="#e9eef8"/><rect x="77" y="14" width="6" height="4" fill="#aebbd6"/>${rects}</svg>`;
})();

const render = (pages) => {
  const body = [];
  body.push(`<div class="cover"><div class="bar"></div><div class="eyebrow">Guia prático · FDM</div>
    <h1>Impressão 3D Total</h1>
    <div class="subtitle">Do zero ao avançado: materiais, fatiamento, calibração e upgrades da Ender 3 V2.</div>
    <div class="layers">${layersSvg}</div>
    <div class="foot"><b>Cura · PrusaSlicer · OrcaSlicer</b><br>Edição de ${esc(dateStr)}</div></div>`);

  body.push(`<section class="front colophon"><h2 class="front-title">Sobre este livro</h2>
    <p>Este livro reúne, em um só volume, os guias de impressão 3D (FDM) do projeto: onde comprar, como escolher a impressora, materiais, manutenção, fatiamento, calibração, acabamento e os upgrades da Ender 3 V2, além de um apêndice com os três slicers mais usados: Ultimaker Cura, PrusaSlicer e OrcaSlicer.</p>
    <p><b>Sobre a confiabilidade.</b> Valores de temperatura, velocidade e preço, e nomes de opções, são pontos de partida (faixas típicas) e variam por máquina, filamento e versão do software. O texto marca onde há variação por versão. Confira preços, modelos e nomes de opções nas fontes oficiais antes de decidir uma compra ou um procedimento. Passos de eletrônica (pinagem, firmware, fiação) devem ser conferidos no manual do seu kit e na serigrafia da sua placa antes de ligar qualquer coisa.</p>
    <p class="small">Documento gerado automaticamente a partir dos arquivos Markdown em <code>guides/impressao-3d</code>. Links internos levam ao capítulo ou à seção de destino.</p></section>`);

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
      body.push(`<div class="part"><div class="stripe"></div><div class="num">${esc(doc.part.num)}</div><h1>${esc(doc.part.title)}</h1><div class="desc">${esc(doc.part.desc)}</div></div>`);
    }
    let html = md.renderer.render(doc.tokens, md.options, {});
    html = html.replace(/<p>(<img [^>]*?alt="([^"]*)"[^>]*>)<\/p>/g, (_, img, alt) => `<figure>${img}${alt ? `<figcaption>${alt}</figcaption>` : ''}</figure>`);
    body.push(`<section class="chapter">${html}</section>`);
  }
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Impressão 3D Total</title><style>${css}</style></head><body>${body.join('\n')}</body></html>`;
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
