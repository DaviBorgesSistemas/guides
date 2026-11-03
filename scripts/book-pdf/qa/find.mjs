import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
const [arquivo, ...termos] = process.argv.slice(2);
if (!arquivo || !termos.length) { console.error('Uso: node qa/find.mjs out/pdf/<livro>.pdf "texto" ["outro"...]'); process.exit(1); }
const doc = await getDocument({ url: arquivo, verbosity: 0 }).promise;
const paginas = [];
for (let i = 1; i <= doc.numPages; i++) {
  const { items } = await (await doc.getPage(i)).getTextContent();
  paginas.push(items.map((it) => it.str + (it.hasEOL ? '\n' : '')).join('').toLowerCase());
}
for (const q of termos) {
  const hits = paginas.flatMap((t, i) => (t.includes(q.toLowerCase()) ? [i + 1] : []));
  console.log(q, '->', hits.slice(0, 8));
}
