// build-todos — gera prototypes/todos/nfc-lab.html: o nfc-lab com TODOS os temas embutidos e uma tela de
// Configurações (engrenagem na Home) onde o tema é trocado em tempo de execução. Radiance é o padrão.
// Específico do NFC Lab: não depende do themify (só lê os temas em scripts/prototipo/themes: .json e o .css extra) e não altera o nfc-lab.html.
// Uso: node build-todos.mjs [--themes a,b]
//   entrada: ../prototypes/nfc-lab.html   saída: ../prototypes/todos/nfc-lab.html
// Arquivos ao lado: settings.html/.css/.js (a tela) e nfc-lab.adapter.json (o que cada variável do app representa).
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const THEMES = join(HERE, '../../../../scripts/prototipo/themes');
const SRC = join(HERE, '../prototypes/nfc-lab.html');
const OUT = join(HERE, '../prototypes/todos/nfc-lab.html');
const BASE = 'radiance';
const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const only = process.argv.includes('--themes') ? process.argv[process.argv.indexOf('--themes') + 1].split(',') : null;

/* ───────── cores ───────── */
const COLOR_RE = /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(?:,\s*[\d.]+\s*)?\)/g;
const colorKey = (c) => c[0] === '#' ? '#' + (c.length === 4 ? [...c.slice(1).toLowerCase()].map((x) => x + x).join('') : c.slice(1).toLowerCase()) : 'rgb:' + c.match(/\d+/g).slice(0, 3).join(',');
const toRgb = (v) => {
  if (!v) return null;
  let m = /^#([0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-f])/i.exec(v.trim());
  if (m) { let h = m[1]; if (h.length === 3) h = [...h].map((x) => x + x).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); }
  m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(v.trim());
  return m ? [+m[1], +m[2], +m[3]] : null;
};
const toHex = (rgb) => '#' + rgb.map((x) => x.toString(16).padStart(2, '0')).join('');
function applyColor(c, to) {
  if (c[0] === '#') return to;
  const m = c.match(/^(rgba?)\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(?:,\s*([\d.]+)\s*)?\)$/);
  return `${m[1]}(${to.slice(4)}${m[2] !== undefined ? ',' + m[2] : ''})`;
}
const remap = (text, map) => text.replace(COLOR_RE, (c) => { const to = map[colorKey(c)]; return to ? applyColor(c, to) : c; });

/* ───────── :root ───────── */
const ROOT_RE = /:root\s*\{([^}]*)\}/;
const parseRoot = (css) => Object.fromEntries([...(ROOT_RE.exec(css)?.[1] ?? '').matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((x) => [x[1], x[2].trim()]));
const swapRoot = (css, vars) => css.replace(ROOT_RE, (_, body) => `:root{${body.replace(/(--[\w-]+)(\s*:\s*)([^;]+);/g, (m, n, sep) => (n in vars ? `${n}${sep}${vars[n]};` : m))}}`);

/* ───────── tema ───────── */
const baseJson = JSON.parse(read(join(THEMES, '_base.json')));
const themes = { [BASE]: { name: baseJson.name, fonts: baseJson.fonts, vars: {} } };
for (const f of readdirSync(THEMES).filter((f) => f.endsWith('.json') && !f.startsWith('_'))) themes[f.slice(0, -5)] = JSON.parse(read(join(THEMES, f)));
const adapter = JSON.parse(read(join(HERE, 'nfc-lab.adapter.json')));

// aplica um tema ao app: cada variável do app recebe o valor do "papel" que ela representa no tema
function themed(html, t) {
  const tokens = { ...baseJson.vars, ...(t.vars ?? {}) };
  const val = (role, d = 0) => { const v = tokens['--' + role]; const r = v && /^var\(--([\w-]+)\)$/.exec(v.trim()); return r && d < 5 ? val(r[1], d + 1) : v; };
  const dark = ((toRgb(tokens['--surface']) ?? [255, 255, 255]).reduce((x, c) => x + c, 0) / 3) < 110;
  // "papel|reserva": em tema escuro que não define o papel, usa a reserva em vez do valor claro do Radiance
  const pick = (spec) => { const [a, b] = spec.split('|'); return b && dark && !(('--' + a) in (t.vars ?? {})) ? b : a; };
  const alphaOf = (v) => /^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*([\d.]+)\s*\)$/.exec(v.trim())?.[1] ?? null;
  const src = parseRoot(html), colors = {}, vars = {};
  const link = (from, role) => {
    const to = val(role), a = toRgb(from), b = toRgb(to);
    if (!to) { console.warn(`  aviso: papel '${role}' inexistente`); return null; }
    const alpha = alphaOf(from); // vidro e containers translúcidos: troca a cor, mantém a transparência
    if (alpha !== null && b) return `rgba(${b.join(',')},${alpha})`;
    // branco literal (#fff) fica como está: é texto/papel branco por design, e vários papéis on-* partem do mesmo branco
    if (a && b && colorKey(toHex(a)) !== '#ffffff') { colors[colorKey(toHex(a))] = colorKey(toHex(b)); colors['rgb:' + a.join(',')] = 'rgb:' + b.join(','); }
    return to;
  };
  for (const [v, role] of Object.entries(adapter.vars)) if (v in src) { const to = link(src[v], pick(role)); if (to) vars[v] = to; }
  for (const [v, role] of Object.entries(adapter.fonts)) if (v in src && val(role)) vars[v] = val(role);
  for (const [lit, role] of Object.entries(adapter.literals)) link(lit, role);
  const m = ROOT_RE.exec(html);
  let out = remap(html.slice(0, m.index), colors) + swapRoot(remap(m[0], colors), vars) + remap(html.slice(m.index + m[0].length), colors);
  if (t.fonts) out = out.replace(/https:\/\/fonts\.googleapis\.com\/css2\?family=(?!Material)[^"']+/, t.fonts);
  return out;
}

/* ───────── monta a página ───────── */
const need = (ok, what) => { if (!ok) { console.error(`nfc-lab.html mudou: não achei ${what}`); process.exit(1); } };
let html = read(SRC);
const FONT = /<link href="(https:\/\/fonts\.googleapis\.com\/css2\?family=(?!Material)[^"]+)"/;
need(html.includes('<style>') && FONT.test(html), 'o <style> e o link de fontes');
html = html.replace('<style>', '<style id="app-theme">').replace(FONT, '<link id="app-fonts" href="$1"');
html = html.replace('</style>', read(join(HERE, 'settings.css')) + '</style>');

const HDR = /(<div class="scr on" id="s-home">\s*<div class="hdr">\s*<h1>[^<]*<\/h1>\s*)(<div class="badge">[^<]*<\/div>)/;
need(HDR.test(html), 'a Home com .hdr e badge');
html = html.replace(HDR, `$1<div style="display:flex;align-items:center;gap:10px">$2<button class="back-btn" aria-label="Configurações" onclick="sub('settings')"><span class="mi-icon" style="font-size:22px">settings</span></button></div>`);

const at = html.search(/(<!--[^>]*?-->\s*)?<div class="scr" id="s-device-info">/);
need(at >= 0, 'a tela s-device-info');
html = html.slice(0, at) + read(join(HERE, 'settings.html')) + html.slice(at);

// CSS extra do tema (themes/<id>.css): bordas, sombras e formas que cor sozinha não resolve; as classes são as mesmas do app
const extraCss = (id) => { const f = join(THEMES, `${id}.css`); return existsSync(f) ? (/<style[^>]*>([\s\S]*?)<\/style>/.exec(read(f))?.[1] ?? '') : ''; };

const ids = [BASE, ...(only ?? Object.keys(themes)).filter((id) => id !== BASE && themes[id])];
const data = {};
for (const id of ids) {
  const t = themes[id];
  const out = id === BASE ? html : themed(html, t);
  const vars = { ...baseJson.vars, ...(t.vars ?? {}) };
  data[id] = {
    name: t.name,
    css: /<style id="app-theme">([\s\S]*?)<\/style>/.exec(out)[1],
    fonts: /<link id="app-fonts" href="([^"]+)"/.exec(out)[1],
    extra: extraCss(id),
    sw: ['--surface', '--primary', '--secondary', '--tertiary'].map((k) => vars[k] || '#cccccc'),
  };
}
const js = read(join(HERE, 'settings.js')).replace('/*__THEMES__*/{}', () => JSON.stringify(data).replace(/</g, '\\u003c'));
const end = html.lastIndexOf('</script>');
need(end >= 0, 'o <script>');
html = html.slice(0, end) + js + html.slice(end);

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, html);
console.log(`${Object.keys(data).length} temas → ${OUT} (${Math.round(html.length / 1024)} KB)`);
