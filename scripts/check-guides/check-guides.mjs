// Valida os .md do repo: links/âncoras, imagens órfãs, cercas de código, H1 e buracos de numeração.
// Uso: node check-guides.mjs [pasta ...] [--only=links,fences,h1,gaps,orphans] [--pedantic] [--strict]
// Sem --pedantic, ignora blocos sem linguagem (diagramas ASCII) e H1 múltiplo (roadmaps usam H1 como seção).
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { resolve, dirname, join, relative, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const strict = args.includes('--strict');
const pedantic = args.includes('--pedantic');
const only = (args.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const on = (k) => !only.length || only.includes(k);
const roots = args.filter((a) => !a.startsWith('--')).map((a) => resolve(a));
if (!roots.length) roots.push(...['guides', 'roadmaps', 'prompts'].map((d) => join(REPO, d)));

const SKIP = new Set(['node_modules', '.git', 'out']);
const walk = (d) => readdirSync(d).flatMap((n) => {
  if (SKIP.has(n)) return [];
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const all = roots.filter(existsSync).flatMap(walk);
const mds = all.filter((f) => f.endsWith('.md'));
const rel = (f) => relative(REPO, f).replaceAll('\\', '/');

const slug = (t) => t.toLowerCase().trim().replace(/[`*]/g, '').replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
const issues = { links: [], fences: [], h1: [], gaps: [], orphans: [], readme: [] };
const anchors = new Map();
const referenced = new Set();

for (const f of mds) {
  const lines = readFileSync(f, 'utf8').split(/\r?\n/);
  const set = new Set(); const seen = new Map();
  let fence = null; let h1 = 0;
  lines.forEach((l, i) => {
    const fm = l.match(/^\s{0,3}(`{3,}|~{3,})(.*)$/);
    if (fm) {
      if (!fence) {
        fence = { ch: fm[1][0], len: fm[1].length, line: i + 1 };
        if (pedantic && !fm[2].trim()) issues.fences.push(`${rel(f)}:${i + 1} bloco de código sem linguagem`);
      } else if (fm[1][0] === fence.ch && fm[1].length >= fence.len && !fm[2].trim()) fence = null;
      return;
    }
    if (fence) return;
    const m = l.match(/^(#{1,6})\s+(.*)$/);
    if (m) {
      if (m[1].length === 1) h1++;
      let s = slug(m[2]); const n = seen.get(s) || 0; seen.set(s, n + 1);
      if (n) s += '-' + n;
      set.add(s);
    }
  });
  if (fence) issues.fences.push(`${rel(f)}:${fence.line} cerca de código nunca fechada`);
  if (pedantic && h1 !== 1) issues.h1.push(`${rel(f)} tem ${h1} títulos H1 (esperado 1)`);
  anchors.set(f, set);
}

for (const f of mds) {
  let code = false;
  readFileSync(f, 'utf8').split(/\r?\n/).forEach((l, i) => {
    if (/^\s{0,3}(```|~~~)/.test(l)) { code = !code; return; }
    if (code) return;
    const clean = l.replace(/`[^`]*`/g, '');
    for (const m of clean.matchAll(/!?\[[^\]]*\]\(([^)#\s]*)(?:#([^)\s]+))?[^)]*\)/g)) {
      const p = m[1];
      if (/^[a-z][a-z0-9+.-]*:/i.test(p)) continue;
      let dec = p; try { dec = decodeURIComponent(p); } catch {}
      const target = p ? resolve(dirname(f), dec) : f;
      referenced.add(target);
      if (!existsSync(target)) { issues.links.push(`${rel(f)}:${i + 1} -> ${p} (arquivo não existe)`); continue; }
      if (m[2] && target.endsWith('.md')) {
        let a = m[2]; try { a = decodeURIComponent(a); } catch {}
        if (!anchors.get(target)?.has(a)) issues.links.push(`${rel(f)}:${i + 1} -> ${p}#${a} (âncora não existe)`);
      }
    }
    for (const m of l.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)) {
      if (!/^[a-z][a-z0-9+.-]*:/i.test(m[1])) referenced.add(resolve(dirname(f), m[1]));
    }
  });
}

// buracos de numeração: pastas com 2+ arquivos NN-/NN_
const byDir = new Map();
for (const f of mds) {
  const m = basename(f).match(/^(\d+)[-_]/);
  if (m) byDir.set(dirname(f), [...(byDir.get(dirname(f)) || []), +m[1]]);
}
for (const [d, nums] of byDir) {
  if (nums.length < 2) continue;
  const s = new Set(nums); const miss = [];
  for (let n = Math.min(...nums); n < Math.max(...nums); n++) if (!s.has(n)) miss.push(String(n).padStart(2, '0'));
  if (miss.length) issues.gaps.push(`${rel(d)}/ falta o número ${miss.join(', ')}`);
}

const IMG = new Set(['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp']);
for (const f of all) if (IMG.has(extname(f).toLowerCase()) && !referenced.has(f)) issues.orphans.push(`${rel(f)} não é referenciada por nenhum .md`);

// README raiz: arquivos de guides/ roadmaps/ prompts/ que não aparecem na árvore, e nomes da árvore sem arquivo
if (on('readme') && existsSync(join(REPO, 'README.md'))) {
  const tree = (readFileSync(join(REPO, 'README.md'), 'utf8').match(/```text\r?\n([\s\S]*?)```/) || [])[1] || '';
  const listed = new Set(tree.split(/\r?\n/).map((l) => l.split('#')[0].match(/([\w.-]+\.(?:md|html|json))\s*$/)?.[1]).filter(Boolean));
  const disk = new Map();
  for (const d of ['guides', 'roadmaps', 'prompts']) {
    if (existsSync(join(REPO, d))) for (const f of walk(join(REPO, d))) if (/\.(md|html|json)$/.test(f)) disk.set(basename(f), f);
  }
  // subpastas que o README resume numa linha só
  const resumida = (f) => /impressao-3d[\\/](apendice-slicers|ender3v2[\\/]instalacao)/.test(f);
  for (const [n, f] of disk) if (!listed.has(n) && !resumida(f)) issues.readme.push(`${rel(f)} não aparece na árvore do README`);
  for (const n of listed) if (!disk.has(n) && !['projects', 'projects/ideias'].some((d) => existsSync(join(REPO, d, n)))) issues.readme.push(`${n} está na árvore do README mas não existe em guides/, roadmaps/ ou prompts/`);
}

const labels = { links: 'Links quebrados', fences: 'Blocos de código', h1: 'Títulos H1', gaps: 'Numeração', orphans: 'Imagens órfãs', readme: 'README raiz' };
let total = 0;
console.log(`${mds.length} arquivos .md verificados\n`);
for (const k of Object.keys(issues)) {
  if (!on(k)) continue;
  console.log(`${labels[k]}: ${issues[k].length}`);
  issues[k].forEach((x) => console.log('  ' + x));
  total += issues[k].length;
}
console.log(`\nTotal de problemas: ${total}`);
if (strict && total) process.exit(1);
