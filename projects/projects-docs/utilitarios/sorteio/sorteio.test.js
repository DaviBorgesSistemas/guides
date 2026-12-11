// node sorteio/sorteio.test.js
const assert = require("node:assert");
const S = require("./sorteio.js");
const seq = (...v) => { let i = 0; return () => v[i++ % v.length]; };

// números: validação
const num = o => S.numeros({ min: 1, max: 10, qtd: 1, repetir: false, ...o });
assert.ok(num({ min: 5, max: 5 }).erro);
assert.ok(num({ min: 10, max: 1 }).erro);
assert.ok(num({ min: NaN }).erro);
assert.ok(num({ min: 1.5 }).erro);
assert.ok(num({ qtd: 0 }).erro);
assert.ok(num({ qtd: 1001, repetir: true }).erro);
assert.ok(num({ max: 2e9 }).erro);
assert.ok(num({ qtd: 11 }).erro);                       // sem repetição: 11 > 10
assert.ok(!num({ qtd: 10 }).erro);                      // exatamente o intervalo
assert.ok(!num({ qtd: 11, repetir: true }).erro);       // com repetição pode passar do intervalo
assert.ok(/até 2 números/.test(num({ min: 1, max: 2, qtd: 3 }).erro));

// números: resultado
for (let i = 0; i < 300; i++) {
  const r = S.numeros({ min: -5, max: 5, qtd: 11, repetir: false });
  assert.deepStrictEqual(r.numeros.slice().sort((a, b) => a - b), [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]);
}
const rep = S.numeros({ min: 1, max: 2, qtd: 200, repetir: true }).numeros;
assert.strictEqual(rep.length, 200);
assert.ok(rep.includes(1) && rep.includes(2) && rep.every(x => x === 1 || x === 2));
assert.strictEqual(S.numeros({ min: 1, max: 2, qtd: 1, repetir: true }, seq(0)).numeros[0], 1);
assert.strictEqual(S.numeros({ min: 1, max: 2, qtd: 1, repetir: true }, seq(1)).numeros[0], 2);

// lista e nomes
assert.deepStrictEqual(S.lista("  Ana \r\n\n Bia\n   \nCarlos  "), ["Ana", "Bia", "Carlos"]);
assert.ok(S.nomes({ texto: "", qtd: 1 }).erro);
assert.ok(S.nomes({ texto: "Ana\nBia", qtd: 3 }).erro);
assert.ok(S.nomes({ texto: "Ana\nBia", qtd: 0 }).erro);
assert.ok(S.nomes({ texto: "Ana\nBia", qtd: NaN }).erro);
let v = S.nomes({ texto: "Ana\nBia\nCarlos", qtd: 3 }).vencedores;
assert.deepStrictEqual(v.slice().sort(), ["Ana", "Bia", "Carlos"]);
v = S.nomes({ texto: "Ana\nBia\nCarlos", qtd: 2 }).vencedores;
assert.strictEqual(new Set(v).size, 2);
assert.deepStrictEqual(S.nomes({ texto: "Só", qtd: 1 }).vencedores, ["Só"]);
// todos têm chance igual de ser o único vencedor
const cont = { Ana: 0, Bia: 0, Carlos: 0 };
for (let i = 0; i < 6000; i++) cont[S.nomes({ texto: "Ana\nBia\nCarlos", qtd: 1 }).vencedores[0]]++;
Object.values(cont).forEach(c => assert.ok(Math.abs(c - 2000) < 250, JSON.stringify(cont)));

// amigo secreto: validação
assert.ok(S.amigoSecreto({ texto: "" }).erro);
assert.ok(S.amigoSecreto({ texto: "Ana" }).erro);
assert.ok(S.amigoSecreto({ texto: "Ana\n\n  \n" }).erro);
assert.ok(S.amigoSecreto({ texto: Array.from({ length: 201 }, (_, i) => "p" + i).join("\n") }).erro);
assert.throws(() => S.derangimento(1), RangeError);

// derangement com 2 pessoas: só existe uma troca
for (let i = 0; i < 50; i++) assert.deepStrictEqual(S.derangimento(2), [1, 0]);
const par = S.amigoSecreto({ texto: "Ana\nBia" }).pares;
assert.deepStrictEqual(par, [{ de: "Ana", para: "Bia" }, { de: "Bia", para: "Ana" }]);

// com 3 pessoas: só 2 derangements ([1,2,0] e [2,0,1]) e ambos saem
const tres = {};
for (let i = 0; i < 1000; i++) { const k = S.derangimento(3).join(); tres[k] = (tres[k] || 0) + 1; }
assert.deepStrictEqual(Object.keys(tres).sort(), ["1,2,0", "2,0,1"]);
Object.values(tres).forEach(c => assert.ok(c > 400 && c < 600));

// em geral: permutação, sem ponto fixo, cada pessoa dá e recebe exatamente uma vez
for (const n of [2, 3, 4, 5, 8, 20, 200]) for (let i = 0; i < 100; i++) {
  const p = S.derangimento(n);
  assert.deepStrictEqual(p.slice().sort((a, b) => a - b), Array.from({ length: n }, (_, k) => k));
  p.forEach((x, k) => assert.notStrictEqual(x, k));
}
const nomes = ["Ana", "Bia", "Carlos", "Duda"];
for (let i = 0; i < 100; i++) {
  const { pares } = S.amigoSecreto({ texto: nomes.join("\n") });
  pares.forEach(x => assert.notStrictEqual(x.de, x.para));
  assert.deepStrictEqual(pares.map(x => x.para).sort(), nomes);
  assert.deepStrictEqual(pares.map(x => x.de), nomes);
}
// nomes repetidos: separados por posição, ninguém tira a si mesmo por índice
const dup = S.amigoSecreto({ texto: "Ana\nAna" }).pares;
assert.strictEqual(dup.length, 2);
console.log("sorteio.test.js ok");
