import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const livro = process.argv[2];
if (!livro) { console.error('Uso: node qa/overflow.mjs <livro>  (rode depois de node build.mjs <livro>)'); process.exit(1); }
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const p = await b.newPage({ viewport: { width: 794, height: 1123 } });
await p.emulateMedia({ media: 'print' });
await p.goto(pathToFileURL(resolve('out', livro, 'book.html')).href); await p.addStyleTag({content:'section.chapter{width:169mm}'});
const res = await p.evaluate(() => {
  const out = [];
  const sec = document.querySelector('section.chapter');
  const maxRight = document.documentElement.scrollWidth;
  for (const el of document.querySelectorAll('section.chapter table, section.chapter pre, section.chapter img, section.chapter blockquote')) {
    const par = el.closest('section.chapter');
    const pr = par.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.width > pr.width + 1) out.push({ tag: el.tagName, w: Math.round(r.width), cont: Math.round(pr.width), text: el.textContent.trim().slice(0, 60), chapter: par.querySelector('h1')?.textContent.slice(0, 40) });
  }
  return { docScrollWidth: maxRight, out };
});
console.log(JSON.stringify(res, null, 1));
await b.close();
