// Gera massa de teste (dados falsos pt-BR) em txt, csv, pdf e xlsx. Sem dependências: só Node.js 18+.
// Uso: node massa.mjs <txt|csv|pdf|xlsx|all> [arquivos] [--linhas N] [--saida pasta] [--nome prefixo]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { deflateRawSync } from 'node:zlib';

const TIPOS = ['txt', 'csv', 'pdf', 'xlsx', 'docx', 'jpg', 'png'];
const USO = `Uso: node massa.mjs <${TIPOS.join('|')}|all> [arquivos] [opções]
  arquivos         quantos arquivos de cada tipo gerar (padrão 1)
  --linhas N       tamanho: linhas (csv/xlsx), parágrafos (txt/docx), linhas de texto (pdf) (padrão 100)
  --saida pasta    pasta base; cria uma subpasta por tipo (padrão ./massa)
  --nome prefixo   prefixo dos arquivos (padrão massa)
  --tamanho LxA    tamanho das imagens jpg/png (padrão 500x500)
  --fotos          jpg/png: fotos reais do picsum.photos em vez de formas geradas (precisa de internet)`;
const die = (m) => { console.error(`Erro: ${m}\n${USO}`); process.exit(1); };

// ---- argumentos ----
const args = process.argv.slice(2);
if (!args.length || args.includes('--help')) { console.log(USO); process.exit(args.length ? 0 : 1); }
const opt = { linhas: 100, saida: './massa', nome: 'massa', tamanho: '500x500' };
const pos = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a.startsWith('--')) {
    const k = a.slice(2);
    if (k === 'fotos') { opt.fotos = true; continue; }
    if (!(k in opt)) {
      const parecida = [...Object.keys(opt), 'fotos'].find((o) => o.startsWith(k) || k.startsWith(o));
      die(`opcao desconhecida: ${a}${parecida ? `. Voce quis dizer --${parecida}?` : ''}`);
    }
    if (args[i + 1] === undefined) die(`falta o valor de ${a}`);
    opt[k] = args[++i];
  } else pos.push(a);
}
const tipo = pos[0];
if (tipo !== 'all' && !TIPOS.includes(tipo)) die(`tipo invalido: ${tipo ?? '(vazio)'}`);
const inteiro = (v, nome) => { if (!/^\d+$/.test(String(v)) || Number(v) < 1) die(`${nome} deve ser inteiro maior que zero`); return Number(v); };
const arquivos = inteiro(pos[1] ?? 1, 'arquivos');
const linhas = inteiro(opt.linhas, '--linhas');
if (pos.length > 2) die('argumentos demais');
const saida = resolve(opt.saida);
const mt = /^(\d+)x(\d+)$/.exec(opt.tamanho);
if (!mt || !Number(mt[1]) || !Number(mt[2])) die('--tamanho deve ser LARGURAxALTURA, ex: 800x600');
const [larg, alt] = [Number(mt[1]), Number(mt[2])];

// ---- dados falsos ----
const rnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rnd(a.length)];
const NOMES = ['Ana', 'Bruno', 'Carla', 'Daniel', 'Eduarda', 'Felipe', 'Gabriela', 'Henrique', 'Isabela', 'João', 'Karina', 'Lucas', 'Mariana', 'Nicolas', 'Olívia', 'Paulo', 'Rafaela', 'Samuel', 'Tatiana', 'Vinícius'];
const SOBRENOMES = ['Silva', 'Souza', 'Oliveira', 'Santos', 'Pereira', 'Lima', 'Costa', 'Ribeiro', 'Almeida', 'Carvalho', 'Gomes', 'Martins', 'Araújo', 'Barbosa', 'Rocha'];
const CIDADES = [['São Paulo', 'SP'], ['Rio de Janeiro', 'RJ'], ['Belo Horizonte', 'MG'], ['Curitiba', 'PR'], ['Porto Alegre', 'RS'], ['Salvador', 'BA'], ['Recife', 'PE'], ['Fortaleza', 'CE'], ['Brasília', 'DF'], ['Goiânia', 'GO']];
const STATUS = ['ativo', 'inativo', 'pendente', 'cancelado'];
const PALAVRAS = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim minim veniam quis nostrud exercitation ullamco laboris nisi aliquip commodo consequat'.split(' ');
const semAcento = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const pad = (n) => String(n).padStart(2, '0');

const COLUNAS = ['id', 'nome', 'email', 'cidade', 'uf', 'data_nascimento', 'valor', 'status'];
function registro(id) {
  const nome = pick(NOMES), sob = pick(SOBRENOMES), [cidade, uf] = pick(CIDADES);
  return [
    id, `${nome} ${sob}`, `${semAcento(nome)}.${semAcento(sob)}${id}@exemplo.com`, cidade, uf,
    `${1960 + rnd(45)}-${pad(1 + rnd(12))}-${pad(1 + rnd(28))}`, Number((rnd(1000000) / 100).toFixed(2)), pick(STATUS),
  ];
}
const tabela = (n) => Array.from({ length: n }, (_, i) => registro(i + 1));
const frase = () => { const n = 6 + rnd(10); const p = Array.from({ length: n }, () => pick(PALAVRAS)); p[0] = p[0][0].toUpperCase() + p[0].slice(1); return p.join(' ') + '.'; };
const paragrafo = () => Array.from({ length: 3 + rnd(4) }, frase).join(' ');

// ---- csv / txt ----
const csvCel = (v) => { const s = String(v); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
// ; como separador e BOM: o Excel em pt-BR abre direto, com acentos corretos
const gerarCsv = (n) => '﻿' + [COLUNAS, ...tabela(n)].map((l) => l.map(csvCel).join(';')).join('\r\n') + '\r\n';
const gerarTxt = (n) => Array.from({ length: n }, paragrafo).join('\n\n') + '\n';

// ---- pdf (escrito à mão: Helvetica, texto simples, paginado) ----
function gerarPdf(n) {
  const POR_PAGINA = 46;
  const texto = Array.from({ length: n }, frase);
  const paginas = [];
  for (let i = 0; i < texto.length; i += POR_PAGINA) paginas.push(texto.slice(i, i + POR_PAGINA));
  const esc = (s) => s.replace(/[\\()]/g, '\\$&');
  const objs = [];
  const add = (s) => objs.push(s);
  const kids = paginas.map((_, i) => 4 + i * 2);
  add('<< /Type /Catalog /Pages 2 0 R >>');
  add(`<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${paginas.length} >>`);
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  paginas.forEach((ls, p) => {
    const conteudo = `BT /F1 10 Tf 14 TL 50 790 Td ${ls.map((l, i) => `(${esc(i ? l : `[p${p + 1}] ${l}`)}) Tj T*`).join(' ')} ET`;
    add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + p * 2} 0 R >>`);
    add(`<< /Length ${Buffer.byteLength(conteudo, 'latin1')} >>\nstream\n${conteudo}\nendstream`);
  });
  let out = '%PDF-1.4\n';
  const off = [];
  objs.forEach((o, i) => { off.push(Buffer.byteLength(out, 'latin1')); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = Buffer.byteLength(out, 'latin1');
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${off.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, 'latin1');
}

// ---- xlsx (zip de XMLs, escrito à mão) ----
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(files) {
  const partes = [], central = [];
  let pos = 0;
  for (const [nome, conteudo] of files) {
    const nm = Buffer.from(nome), raw = Buffer.from(conteudo), cmp = deflateRawSync(raw), crc = crc32(raw);
    const h = Buffer.alloc(30); // cabeçalho local
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(8, 8);
    h.writeUInt32LE(crc, 14); h.writeUInt32LE(cmp.length, 18); h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(nm.length, 26);
    const c = Buffer.alloc(46); // entrada do diretório central
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(8, 10);
    c.writeUInt32LE(crc, 16); c.writeUInt32LE(cmp.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(nm.length, 28); c.writeUInt32LE(pos, 42);
    partes.push(h, nm, cmp); central.push(c, nm);
    pos += 30 + nm.length + cmp.length;
  }
  const cd = Buffer.concat(central), fim = Buffer.alloc(22);
  fim.writeUInt32LE(0x06054b50, 0); fim.writeUInt16LE(files.length, 8); fim.writeUInt16LE(files.length, 10);
  fim.writeUInt32LE(cd.length, 12); fim.writeUInt32LE(pos, 16);
  return Buffer.concat([...partes, cd, fim]);
}
const xml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const letra = (i) => String.fromCharCode(65 + i);
function gerarXlsx(n) {
  const celula = (v, r, c) => typeof v === 'number'
    ? `<c r="${letra(c)}${r}"><v>${v}</v></c>`
    : `<c r="${letra(c)}${r}" t="inlineStr"><is><t>${xml(v)}</t></is></c>`;
  const rows = [COLUNAS, ...tabela(n)].map((l, i) => `<row r="${i + 1}">${l.map((v, c) => celula(v, i + 1, c)).join('')}</row>`).join('');
  const cab = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  return zip([
    ['[Content_Types].xml', `${cab}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`],
    ['_rels/.rels', `${cab}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${cab}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Dados" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${cab}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`],
    ['xl/worksheets/sheet1.xml', `${cab}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows}</sheetData></worksheet>`],
  ]);
}

function gerarDocx(n) {
  const cab = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const par = (t, estilo = '') => `<w:p>${estilo}<w:r><w:t xml:space="preserve">${xml(t)}</w:t></w:r></w:p>`;
  const corpo = par('Documento de teste', '<w:pPr><w:jc w:val="center"/></w:pPr>') + Array.from({ length: n }, () => par(paragrafo())).join('');
  return zip([
    ['[Content_Types].xml', `${cab}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`],
    ['_rels/.rels', `${cab}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
    ['word/document.xml', `${cab}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${corpo}</w:body></w:document>`],
  ]);
}

// ---- jpg / png (formas coloridas aleatórias em SVG, rasterizado com o sharp de scripts/node_modules) ----
let sharp;
async function gerarImagem(_n, formato) {
  // o sharp importa JSON e o Node 20 avisa "ExperimentalWarning"; é inofensivo, então só esse aviso é silenciado
  const emitir = process.emitWarning;
  process.emitWarning = (w, ...r) => (/JSON modules/.test(String(w)) ? undefined : emitir.call(process, w, ...r));
  sharp ??= (await import('sharp').catch(() => die('jpg/png precisam do sharp: rode "npm install" em scripts/'))).default;
  if (opt.fotos) {
    const res = await fetch(`https://picsum.photos/${larg}/${alt}`);
    if (!res.ok) { console.error(`Erro ao baixar foto: HTTP ${res.status}`); process.exit(1); }
    const foto = Buffer.from(await res.arrayBuffer());
    return formato === 'jpg' ? foto : sharp(foto).png().toBuffer();
  }
  const cor = () => `hsl(${rnd(360)} ${50 + rnd(40)}% ${35 + rnd(40)}%)`;
  const formas = Array.from({ length: 12 + rnd(10) }, () => {
    const o = (0.4 + Math.random() * 0.6).toFixed(2);
    return rnd(2)
      ? `<circle cx="${rnd(larg)}" cy="${rnd(alt)}" r="${10 + rnd(Math.min(larg, alt) / 3)}" fill="${cor()}" opacity="${o}"/>`
      : `<rect x="${rnd(larg)}" y="${rnd(alt)}" width="${10 + rnd(larg / 2)}" height="${10 + rnd(alt / 2)}" fill="${cor()}" opacity="${o}"/>`;
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${larg}" height="${alt}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${cor()}"/><stop offset="1" stop-color="${cor()}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/>${formas}</svg>`;
  const img = sharp(Buffer.from(svg));
  return formato === 'png' ? img.png().toBuffer() : img.jpeg({ quality: 85 }).toBuffer();
}

// ---- execução ----
const GERADORES = { txt: gerarTxt, csv: gerarCsv, pdf: gerarPdf, xlsx: gerarXlsx, docx: gerarDocx, jpg: (n) => gerarImagem(n, 'jpg'), png: (n) => gerarImagem(n, 'png') };
const largura = String(arquivos).length;
for (const t of tipo === 'all' ? TIPOS : [tipo]) {
  const dir = join(saida, t); // uma subpasta por tipo: massa/jpg, massa/docx...
  mkdirSync(dir, { recursive: true });
  for (let i = 1; i <= arquivos; i++) {
    const arq = `${opt.nome}_${t}_${String(i).padStart(largura, '0')}.${t}`;
    writeFileSync(join(dir, arq), await GERADORES[t](linhas));
    console.log(`Salvo: ${t}/${arq}`);
  }
}
console.log(`Concluido em ${saida}`);
