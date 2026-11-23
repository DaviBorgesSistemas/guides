// Tira um print de cada tela (.scr) do protótipo, navegando via nav() da própria página.
// Uso: node proto.mjs prints [html] [saida] [--theme=nome]
//   html   padrão: ../DeviceHub/docs/prototypes/nfc-lab.html
//          protótipos com .scr + nav() (e .phone) => um print por tela; outros HTMLs => print da página inteira
//   saida  padrão: scripts/screenshots/out
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { resolve, join, dirname, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const theme = args.find(a => a.startsWith('--theme='))?.slice(8);
const [htmlArg, outArg] = args.filter(a => !a.startsWith('--'));
const html = resolve(htmlArg ?? join(root, '../DeviceHub/docs/prototypes/nfc-lab.html'));
const out = resolve(outArg ?? join(root, 'scripts/screenshots/out'));
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 800, height: 900 }, deviceScaleFactor: 2 });
// todos/nfc-lab.html guarda o tema escolhido em localStorage (tela de Configurações): semeia antes de carregar
if (theme) await page.addInitScript(t => { try { localStorage.setItem('nfclab-settings', JSON.stringify({ theme: t, themeMode: 'manual' })); } catch {} }, theme);
await page.goto(pathToFileURL(html).href);
await page.waitForFunction(() => !document.getElementById('splash') || getComputedStyle(document.getElementById('splash')).display === 'none' || getComputedStyle(document.getElementById('splash')).opacity === '0' || document.getElementById('splash').classList.contains('hide'), null, { timeout: 8000 }).catch(() => {});
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(500);
if (theme) await page.evaluate(t => window.NFCTheme?.set?.(t), theme);

const ids = await page.$$eval('.scr', els => els.map(e => e.id.replace(/^s-/, '')));
const hasNav = ids.length > 0 && await page.evaluate(() => typeof nav === 'function');
if (!hasNav) {
  // HTML genérico (sem .scr/nav): um único print da página inteira
  const file = join(out, `${basename(html, '.html')}.png`);
  await page.screenshot({ path: file, fullPage: true });
  console.log(file);
  await browser.close();
  process.exit(0);
}
const phone = page.locator('.phone');
let n = 0;
for (const id of ids) {
  await page.evaluate(i => nav(i, curIdx), id);
  await page.waitForTimeout(700); // animação de transição (~470ms)
  const file = join(out, `${String(++n).padStart(2, '0')}-${id}.png`);
  await phone.screenshot({ path: file });
  console.log(file);
}
await browser.close();
