// storybook — gera um storybook de componentes a partir de um app HTML (protótipo mobile com .phone/.scr).
// Uso: node proto.mjs storybook <app.html> [--stories arquivo.json] [--out arquivo.html] [--title "Nome"] [--draft]
//   --draft   só escreve <nome>.draft.json (candidatos a componente + contagem + onde aparecem) para curadoria
//   --stories JSON curado (nome, grupo, descrição, seletor). Sem ele, usa os candidatos automáticos.
// O storybook embute o CSS do próprio app: gerado a partir de uma versão tematizada, já sai no tema.
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, dirname, basename, join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const input = args.find((a, i) => !a.startsWith('--') && !['--stories', '--out', '--title'].includes(args[i - 1]));
if (!input) { console.error('uso: node proto.mjs storybook <app.html> [--stories f.json] [--out f.html] [--title t] [--draft]'); process.exit(1); }
const html = resolve(input);
const slug = basename(html, '.html');
const outFile = resolve(opt('--out') ?? join(dirname(html), `${slug}-storybook.html`));
const draftFile = outFile.replace(/\.html$/, '.draft.json');
mkdirSync(dirname(outFile), { recursive: true });
// sem --stories, procura <slug>.stories.json ao lado do app ou nesta pasta (o modo automático só tem nomes crus de classe)
const storiesFile = opt('--stories') ? resolve(opt('--stories'))
  : [join(dirname(html), `${slug}.stories.json`), join(dirname(fileURLToPath(import.meta.url)), `${slug}.stories.json`)].find(existsSync) ?? null;
if (!opt('--stories') && storiesFile) console.log(`usando ${storiesFile}`);
else if (!storiesFile && !flag('--draft')) console.warn('aviso: sem --stories os componentes saem com o nome cru da classe (ex.: hbd, wtype-mime). Rode --draft e crie um <app>.stories.json com nome e grupo.');
const stories = storiesFile && existsSync(storiesFile) ? JSON.parse(readFileSync(storiesFile, 'utf8')) : null;

const IGNORE = new Set(['mi-icon', 'scr', 'screens', 'phone', 'splash']);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
await page.goto(pathToFileURL(html).href);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(800);

const data = await page.evaluate(({ IGNORE, selectors }) => {
  const ign = new Set(IGNORE);
  const strip = (el) => {
    const c = el.cloneNode(true);
    for (const n of [c, ...c.querySelectorAll('*')]) {
      n.removeAttribute('id');
      for (const a of [...n.attributes]) if (/^on/i.test(a.name)) n.removeAttribute(a.name);
    }
    return c.outerHTML;
  };
  const screenOf = (el) => el.closest('.scr')?.id.replace(/^s-/, '') ?? (el.closest('.nav') ? '(nav)' : el.closest('.sb') ? '(status)' : '(global)');
  const classed = [...document.querySelectorAll('.phone *')].filter((e) => !e.closest('.splash') && typeof e.className === 'string' && e.classList.length);
  const key = (e) => [...e.classList].find((c) => !ign.has(c));

  // candidatos automáticos
  const cand = {};
  for (const e of classed) {
    const k = key(e); if (!k) continue;
    const c = (cand[k] ??= { n: 0, tag: e.tagName.toLowerCase(), screens: new Set(), parents: {}, variants: new Set() });
    c.n++; c.screens.add(screenOf(e));
    for (const v of e.classList) if (v !== k && !ign.has(v)) c.variants.add(v);
    const p = e.parentElement?.closest('[class]'); const pk = p && key(p);
    if (pk) c.parents[pk] = (c.parents[pk] || 0) + 1;
  }
  const candidates = Object.entries(cand).map(([k, c]) => ({
    class: k, count: c.n, tag: c.tag, screens: [...c.screens], variants: [...c.variants],
    parent: Object.entries(c.parents).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null,
    parentShare: Math.max(0, ...Object.values(c.parents)) / c.n,
  })).sort((a, b) => b.count - a.count);
  // "parte": quase sempre aparece dentro de outro candidato (ex.: hbd dentro de hi). Aparece na amostra do pai, não vira componente.
  const real = new Set(candidates.filter((c) => c.count >= 2).map((c) => c.class));
  for (const c of candidates) c.part = (c.parentShare >= 0.9 && c.parent !== c.class && real.has(c.parent))
    || [...real].some((r) => r !== c.class && c.class.startsWith(r + '-')); // flow-card-ico é parte de flow-card
  if (!selectors) selectors = candidates.filter((c) => c.count >= 2 && !c.part).map((c) => '.' + c.class);

  // CSS de cada classe (regras cujo seletor cita .classe)
  const rules = [];
  for (const sh of document.styleSheets) { try { for (const r of sh.cssRules) rules.push(r); } catch {} }
  const cssFor = (cls) => rules.filter((r) => r.selectorText && new RegExp('\\.' + cls + '(?![\\w-])').test(r.selectorText)).map((r) => r.cssText).join('\n');

  // amostras por seletor
  const samples = {};
  for (const sel of selectors) {
    let els; try { els = [...document.querySelectorAll('.phone ' + sel)].filter((e) => !e.closest('.splash')); } catch { continue; }
    const seen = new Map();
    for (const e of els) {
      const sig = [...e.classList].filter((c) => !ign.has(c)).sort().join(' ');
      if (seen.has(sig)) { seen.get(sig).uses++; continue; }
      const h = strip(e);
      if (h.length > 6000) continue;
      const chain = []; // ancestrais classificados (sem estruturais) para manter seletores descendentes
      for (let p = e.parentElement; p && !p.classList.contains('screens') && !p.classList.contains('phone'); p = p.parentElement)
        if (p.classList.length && !p.classList.contains('scr')) chain.unshift(p.className);
      seen.set(sig, { sig, html: h, chain, screens: new Set(), uses: 1 });
    }
    for (const e of els) { const s = seen.get([...e.classList].filter((c) => !ign.has(c)).sort().join(' ')); s?.screens.add(screenOf(e)); }
    samples[sel] = [...seen.values()].slice(0, 12).map((s) => ({ ...s, screens: [...s.screens] }));
  }

  // telas completas
  const screens = [...document.querySelectorAll('.scr')].map((s) => ({ id: s.id.replace(/^s-/, ''), title: s.querySelector('h1')?.textContent.trim() ?? s.id }));
  const phone = document.querySelector('.phone');
  const shells = {};
  for (const s of screens) {
    const c = phone.cloneNode(true);
    c.querySelector('.splash')?.remove();
    c.querySelectorAll('.scr').forEach((x) => { x.classList.toggle('on', x.id === 's-' + s.id); if (x.id !== 's-' + s.id) x.remove(); });
    c.querySelectorAll('.nb').forEach((b) => b.classList.toggle('on', b.dataset.id === s.id));
    shells[s.id] = strip(c);
  }

  const head = [...document.head.querySelectorAll('style, link[rel=stylesheet], link[rel=preconnect]')].map((n) => n.outerHTML).join('\n');
  const root = getComputedStyle(document.documentElement);
  return { candidates, selectors, samples, screens, shells, head, cssByClass: Object.fromEntries(candidates.map((c) => [c.class, cssFor(c.class)])), title: document.title, bg: root.getPropertyValue('--surface').trim() };
}, { IGNORE: [...IGNORE], selectors: stories ? stories.components.map((c) => c.selector) : null });

if (flag('--draft')) {
  writeFileSync(draftFile, JSON.stringify(data.candidates, null, 1));
  console.log(`${data.candidates.length} candidatos → ${draftFile}`);
  await browser.close(); process.exit(0);
}

// lista final de componentes
let comps;
if (stories) comps = stories.components;
else {
  // sem curadoria: nome vem da classe, grupo do prefixo comum (ou do tipo de elemento), filhos ficam dentro do pai
  const cls = (sel) => sel.slice(1);
  const human = (c) => c.split(/[-_]/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ') + (c.length <= 4 ? ` (.${c})` : '');
  const byClass = Object.fromEntries(data.candidates.map((c) => [c.class, c]));
  const prefixes = {};
  for (const sel of data.selectors) { const p = cls(sel).split('-')[0]; if (cls(sel).includes('-')) prefixes[p] = (prefixes[p] || 0) + 1; }
  const groupOf = (c) => {
    const p = c.class.split('-')[0];
    if (c.class.includes('-') && p.length >= 4 && prefixes[p] >= 2) return human(p).replace(/ \(.*/, '');
    if (c.tag === 'button' || c.tag === 'a') return 'Ações';
    if (['input', 'select', 'textarea', 'label'].includes(c.tag)) return 'Formulários';
    return 'Components';
  };
  comps = data.selectors.map((sel) => {
    const c = byClass[cls(sel)];
    return { id: cls(sel), name: human(cls(sel)), group: groupOf(c), selector: sel,
      desc: `Aparece ${c.count}× em ${c.screens.slice(0, 4).join(', ')}${c.screens.length > 4 ? '…' : ''}.` };
  });
}
await browser.close();

const title = opt('--title') ?? stories?.title ?? data.title.replace(/\s*[·|-].*$/, '');
const model = {
  title,
  head: data.head,
  groups: [
    { name: 'Components', items: comps.filter((c) => (data.samples[c.selector] || []).length).map((c) => ({
      id: c.id, name: c.name, group: c.group || 'Components', desc: c.desc || '', selector: c.selector,
      css: data.cssByClass[c.selector.replace(/^\./, '').split(/[ .:>\[]/)[0]] || '',
      variants: data.samples[c.selector],
    })) },
    { name: 'Screens', items: data.screens.map((s) => ({ id: 'screen-' + s.id, name: s.title, group: 'Screens', desc: `Tela “${s.id}” completa, com status bar e navegação.`, shell: data.shells[s.id] })) },
  ],
};
// reagrupa componentes pelo campo group
const byGroup = new Map();
for (const it of model.groups[0].items) { if (!byGroup.has(it.group)) byGroup.set(it.group, []); byGroup.get(it.group).push(it); }
model.groups = [...[...byGroup].map(([name, items]) => ({ name, items })), model.groups[1]];

const esc = (s) => s.replace(/</g, '\\u003c');
const page_ = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'template.html'), 'utf8');
writeFileSync(outFile, page_
  .replaceAll('/*__TITLE__*/', title.replace(/</g, ''))
  .replace('""/*__HEAD__*/', () => esc(JSON.stringify(model.head)))
  .replace('[]/*__MODEL__*/', () => esc(JSON.stringify(model.groups)))
  .replace('/*__ROOT__*/', () => data.head.match(/:root\s*\{[\s\S]*?\n\s*\}/g)?.join('\n') ?? ''));
console.log(`${model.groups.flatMap((g) => g.items).length} stories → ${outFile}`);
