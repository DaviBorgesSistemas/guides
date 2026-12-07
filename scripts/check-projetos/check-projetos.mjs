// Confere as pastas de projeto contra projects/PADRAO.md.
// Uso: node check-projetos.mjs [pasta ...] [--strict]   (sem pasta: fila, _pausados e projects-docs)
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const ESTADOS = ['ideia', 'prototipo', 'especificado', 'desenvolvimento', 'lancado', 'pausado'];
// arquivo -> estados em que é obrigatório (DOCUMENTACAO.md é sempre)
const EXIGIDOS = {
  'ARQUITETURA.md': ['especificado', 'desenvolvimento', 'lancado'],
  'ROADMAP.md': ['lancado'],
  'DEBITOS-E-RISCOS.md': ['lancado'],
};

const subdirs = (d) => existsSync(d)
  ? readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => join(d, e.name))
  : [];
let dirs = args.filter((a) => !a.startsWith('--')).map((a) => resolve(a));
if (!dirs.length) dirs = ['fila', '_pausados', 'projects-docs'].flatMap((d) => subdirs(join(REPO, 'projects', d)));

const conferir = (dir) => {
  if (!existsSync(dir)) return ['pasta não existe'];
  const erros = [];
  const files = readdirSync(dir);
  const mds = files.filter((f) => f.endsWith('.md'));
  for (const f of mds) {
    if (/documentacao/i.test(f) && f !== 'DOCUMENTACAO.md') erros.push(`renomear ${f} para DOCUMENTACAO.md`);
    else if (/stitch/i.test(f) && f !== 'STITCH-PROMPTS.md') erros.push(`renomear ${f} para STITCH-PROMPTS.md`);
    else if (/roadmap/i.test(f) && f !== 'ROADMAP.md') erros.push(`renomear ${f} para ROADMAP.md`);
    else if (!/^[A-Z0-9-]+(\.en)?\.md$/.test(f)) erros.push(`nome fora do padrão: ${f}`);
    if (/\{\{[^}]+\}\}/.test(readFileSync(join(dir, f), 'utf8'))) erros.push(`${f} tem campo {{...}} sem preencher`);
  }
  if (!files.includes('DOCUMENTACAO.md')) return ['falta DOCUMENTACAO.md', ...erros];
  // a ficha fica antes da primeira seção: outras tabelas também têm linha "Estado"
  const linha = readFileSync(join(dir, 'DOCUMENTACAO.md'), 'utf8').split(/^## /m)[0].match(/^\|\s*Estado\s*\|\s*([^|]+?)\s*\|/m);
  if (!linha) return ['DOCUMENTACAO.md sem a ficha (linha "Estado")', ...erros];
  const estado = linha[1].replaceAll('`', '').toLowerCase();
  if (!ESTADOS.includes(estado)) return [`estado inválido "${linha[1]}" (use: ${ESTADOS.join(', ')})`, ...erros];
  for (const [arq, quando] of Object.entries(EXIGIDOS))
    if (quando.includes(estado) && !files.includes(arq)) erros.push(`falta ${arq} (estado ${estado})`);
  return erros;
};

let total = 0;
for (const dir of dirs) {
  const erros = conferir(dir);
  total += erros.length;
  const nome = relative(REPO, dir).replaceAll('\\', '/') || '.';
  console.log(erros.length ? `\n${nome}\n${erros.map((e) => '  - ' + e).join('\n')}` : `\n${nome}: ok`);
}
console.log(`\n${dirs.length} pasta(s), ${total} pendência(s).`);
if (args.includes('--strict') && total) process.exit(1);
