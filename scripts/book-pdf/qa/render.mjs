import { mkdir, writeFile } from 'node:fs/promises';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
const [arquivo, ...nums] = process.argv.slice(2);
if (!arquivo) { console.error('Uso: node qa/render.mjs out/pdf/<livro>.pdf 1 12 40'); process.exit(1); }
const doc = await getDocument({ url: arquivo, verbosity: 0 }).promise;
const contar = (itens) => itens.reduce((n, it) => n + 1 + contar(it.items), 0);
console.log('páginas:', doc.numPages, '| outline:', contar((await doc.getOutline()) ?? []));
await mkdir('out/prev', { recursive: true });
for (const p of nums) {
  const n = Number(p), page = await doc.getPage(n);
  const viewport = page.getViewport({ scale: 70 / 72 }); // 70 dpi
  const { canvas, context } = doc.canvasFactory.create(viewport.width, viewport.height);
  await page.render({ canvasContext: context, canvas, viewport }).promise;
  await writeFile(`out/prev/p${String(n).padStart(3, '0')}.png`, canvas.toBuffer('image/png'));
}
