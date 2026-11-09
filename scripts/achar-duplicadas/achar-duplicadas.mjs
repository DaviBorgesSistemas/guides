#!/usr/bin/env node
/**
 * Encontra imagens repetidas em uma pasta.
 *
 * Uso:
 *   node achar-duplicadas.mjs PASTA                # só idênticas (hash SHA-256)
 *   node achar-duplicadas.mjs PASTA --parecidas    # também parecidas (precisa do pacote sharp)
 *   node achar-duplicadas.mjs PASTA --mover        # move duplicadas idênticas p/ PASTA/_duplicadas
 *   node achar-duplicadas.mjs PASTA --mover-parecidas  # idem para as parecidas (implica --parecidas)
 *
 * Para --parecidas: npm install sharp
 */
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, readdirSync, renameSync, copyFileSync, unlinkSync, statSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';

const EXTS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.tif', '.tiff', '.heic']);

function listarImagens(pasta) {
  const out = [];
  const andar = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.name === '_duplicadas') continue;
      const p = join(dir, e.name);
      if (e.isDirectory()) andar(p);
      else if (e.isFile() && EXTS.has(extname(e.name).toLowerCase())) out.push(p);
    }
  };
  andar(pasta);
  return out;
}

const sha256 = (path) =>
  new Promise((ok, erro) => {
    const h = createHash('sha256');
    createReadStream(path).on('data', (b) => h.update(b)).on('error', erro).on('end', () => ok(h.digest('hex')));
  });

const agrupar = (itens, chave) => {
  const m = new Map();
  for (const i of itens) {
    const k = chave(i);
    (m.get(k) ?? m.set(k, []).get(k)).push(i);
  }
  return m;
};

async function identicas(imagens) {
  // agrupa por tamanho primeiro (rápido), hash só onde há candidatos
  const porTamanho = agrupar(imagens, (p) => statSync(p).size);
  const grupos = [];
  for (const g of porTamanho.values()) {
    if (g.length < 2) continue;
    const hashes = await Promise.all(g.map(async (p) => [p, await sha256(p)]));
    for (const gh of agrupar(hashes, (x) => x[1]).values())
      if (gh.length > 1) grupos.push(gh.map((x) => x[0]));
  }
  return grupos;
}

// dHash 64 bits: miniatura 9x8 em cinza, compara pixels vizinhos
async function dhash(sharp, p) {
  const { data } = await sharp(p).grayscale().resize(9, 8, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
  let h = 0n;
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) h = (h << 1n) | (data[y * 9 + x] > data[y * 9 + x + 1] ? 1n : 0n);
  return h;
}

const distancia = (a, b) => {
  let x = a ^ b, n = 0;
  while (x) { n += Number(x & 1n); x >>= 1n; }
  return n;
};

async function parecidas(imagens, limite) {
  let sharp;
  try {
    // o sharp importa JSON e o Node 20 avisa (inofensivo); filtra só esse aviso
    const emit = process.emitWarning;
    process.emitWarning = (w, ...a) => (String(w?.message ?? w).includes('JSON modules') ? undefined : emit.call(process, w, ...a));
    sharp = (await import('sharp')).default;
    process.emitWarning = emit;
  } catch {
    console.error('Instale a dependência: npm install sharp');
    process.exit(1);
  }
  const hashes = [];
  for (const p of imagens) {
    try {
      hashes.push([p, await dhash(sharp, p)]);
    } catch (e) {
      console.log(`  (ignorado: ${basename(p)} - ${e.message})`);
    }
  }
  const usados = new Set(), grupos = [];
  hashes.forEach(([p1, h1], i) => {
    if (usados.has(p1)) return;
    const grupo = [p1];
    for (const [p2, h2] of hashes.slice(i + 1))
      if (!usados.has(p2) && distancia(h1, h2) <= limite) grupo.push(p2);
    if (grupo.length > 1) {
      grupo.forEach((p) => usados.add(p));
      grupos.push(grupo);
    }
  });
  return grupos;
}

function mostrar(titulo, grupos) {
  console.log(`\n=== ${titulo}: ${grupos.length} grupo(s) ===`);
  grupos.forEach((g, n) => {
    console.log(`\nGrupo ${n + 1}:`);
    for (const p of g) console.log(`  ${p}  (${Math.round(statSync(p).size / 1024)} KB)`);
  });
}

function mover(grupos, pasta) {
  const destino = join(pasta, '_duplicadas');
  mkdirSync(destino, { recursive: true });
  const movidos = new Set();
  for (const g of grupos) {
    for (const p of g.slice(1)) { // mantém o primeiro de cada grupo
      const ext = extname(p), nome = basename(p, ext);
      let alvo = join(destino, basename(p)), i = 1;
      while (existsSync(alvo)) alvo = join(destino, `${nome}_${i++}${ext}`);
      try {
        renameSync(p, alvo);
      } catch { // EXDEV: outro volume
        copyFileSync(p, alvo);
        unlinkSync(p);
      }
      movidos.add(p);
    }
  }
  console.log(`\n${movidos.size} arquivo(s) movido(s) para ${destino}`);
  return movidos;
}

async function main() {
  const args = process.argv.slice(2);
  const flag = (f) => args.includes(f);
  const li = args.indexOf('--limite');
  const limite = li >= 0 ? Number(args[li + 1]) : 5;
  const pastaArg = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--limite');

  if (!pastaArg || flag('--help') || Number.isNaN(limite)) {
    console.log('Uso: node achar-duplicadas.mjs PASTA [--parecidas] [--limite N] [--mover] [--mover-parecidas]');
    process.exit(pastaArg ? 0 : 1);
  }
  const pasta = resolve(pastaArg);
  if (!existsSync(pasta) || !statSync(pasta).isDirectory()) {
    console.error(`Pasta não encontrada: ${pasta}`);
    process.exit(1);
  }

  const imagens = listarImagens(pasta);
  console.log(`${imagens.length} imagem(ns) encontrada(s).`);

  const iguais = await identicas(imagens);
  mostrar('Idênticas', iguais);

  const movidos = flag('--mover') && iguais.length ? mover(iguais, pasta) : new Set();

  if (flag('--parecidas') || flag('--mover-parecidas')) {
    const restantes = imagens.filter((p) => !movidos.has(p));
    const grupos = await parecidas(restantes, limite);
    mostrar('Parecidas', grupos);
    if (flag('--mover-parecidas') && grupos.length) mover(grupos, pasta);
  }
}

main();
