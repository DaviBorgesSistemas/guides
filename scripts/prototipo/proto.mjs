#!/usr/bin/env node
// proto — ferramentas de protótipo HTML num lugar só.
//   node proto.mjs temas <list|build|learn> ...   refaz um .md/.html em todos os temas (themify.mjs)
//   node proto.mjs storybook <app.html> ...        storybook de componentes (storybook.mjs)
//   node proto.mjs projeto <pasta|--todos dir>     design system + storybook de um projeto, a partir de design/design.json (projeto-design.mjs)
//   node proto.mjs design-system <app.html> ...    página de tokens (design-system.mjs)
//   node proto.mjs prints [app.html] [saida] ...   um print por tela (prints.mjs)
//   node proto.mjs tudo <app.html> [--themes a,b] [--stories f.json] [--out dir]
//       temas -> storybook + design system + prints de cada tema, em <out>/<tema>/
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const [cmd, ...rest] = process.argv.slice(2);
const FILES = { temas: 'themify.mjs', storybook: 'storybook.mjs', 'design-system': 'design-system.mjs', prints: 'prints.mjs', projeto: 'projeto-design.mjs' };
const run = (file, a) => {
  const r = spawnSync(process.execPath, [join(HERE, file), ...a], { stdio: 'inherit' });
  if (r.status) process.exit(r.status);
};

if (FILES[cmd]) run(FILES[cmd], rest);
else if (cmd === 'tudo') {
  const opt = (n) => { const i = rest.indexOf(n); return i >= 0 ? rest[i + 1] : null; };
  const input = rest.find((a, i) => !a.startsWith('--') && !['--themes', '--stories', '--out'].includes(rest[i - 1]));
  if (!input) { console.error('uso: node proto.mjs tudo <app.html> [--themes a,b] [--stories f.json] [--out dir]'); process.exit(1); }
  const out = resolve(opt('--out') ?? join(HERE, 'out'));
  const name = basename(input, '.html');
  const themes = opt('--themes');
  run('themify.mjs', ['build', input, '--out', out, ...(themes ? ['--themes', themes] : [])]);
  const ids = themes ? themes.split(',') : spawnSync(process.execPath, [join(HERE, 'themify.mjs'), 'list'], { encoding: 'utf8' }).stdout
    .split(/\r?\n/).map((l) => l.trim().split(/\s+/)[0]).filter((id) => existsSync(join(out, id, `${name}-${id}.html`)));
  for (const id of ids) {
    const app = join(out, id, `${name}-${id}.html`);
    console.log(`\n== ${id} ==`);
    run('storybook.mjs', [app, ...(opt('--stories') ? ['--stories', opt('--stories')] : [])]);
    run('design-system.mjs', [app]);
    run('prints.mjs', [app, join(out, id, 'prints')]);
  }
} else {
  console.log(`uso: node proto.mjs <temas|storybook|design-system|prints|projeto|tudo> ...\nVeja README.md desta pasta.`);
  process.exit(cmd ? 1 : 0);
}
