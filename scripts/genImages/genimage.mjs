// Baixa N imagens aleatórias (500x500) de picsum.photos para a pasta deste script.
// Uso: node genimage.mjs <quantidade>
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const URL_BASE = 'https://picsum.photos/500';
const dir = dirname(fileURLToPath(import.meta.url));

const arg = process.argv[2];
if (process.argv.length !== 3) { console.log('Uso: node genimage.mjs <quantidade de imagens>'); process.exit(1); }
if (!/^-?\d+$/.test(arg)) { console.log('Erro: informe um numero inteiro para a quantidade.'); process.exit(1); }
const n = Number(arg);
if (n <= 0) { console.log('Erro: a quantidade deve ser maior que zero.'); process.exit(1); }

for (let i = 1; i <= n; i++) {
  const res = await fetch(URL_BASE);
  if (!res.ok) { console.error(`Erro ao baixar a imagem ${i}: HTTP ${res.status}`); process.exit(1); }
  const destino = join(dir, `imagem_${i}.jpg`);
  writeFileSync(destino, Buffer.from(await res.arrayBuffer()));
  console.log(`Salva: imagem_${i}.jpg`);
}
console.log(`Concluido: ${n} imagem(ns) salva(s) em ${dir}`);
