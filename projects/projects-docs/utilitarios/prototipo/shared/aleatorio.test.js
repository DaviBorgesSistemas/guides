// node shared/aleatorio.test.js
const assert = require("node:assert");
const A = require("./aleatorio.js");

// fonte fixa: sequência de uint32
const seq = (...v) => { let i = 0; return () => v[i++ % v.length]; };

// viés de módulo: com n=3, 2^32-1 está na faixa rejeitada (2^32 % 3 = 1) e a fonte seguinte é usada
assert.strictEqual(A.abaixo(3, seq(2 ** 32 - 1, 5)), 2);
assert.strictEqual(A.abaixo(3, seq(2 ** 32 - 2)), (2 ** 32 - 2) % 3);
// potência de 2 não rejeita nada
assert.strictEqual(A.abaixo(4, seq(2 ** 32 - 1)), 3);
assert.strictEqual(A.abaixo(1, seq(123)), 0);
assert.strictEqual(A.abaixo(2 ** 32, seq(2 ** 32 - 1)), 2 ** 32 - 1);
assert.throws(() => A.abaixo(0), RangeError);
assert.throws(() => A.abaixo(1.5), RangeError);
assert.throws(() => A.abaixo(2 ** 32 + 1), RangeError);

// limites de inteiro()
assert.strictEqual(A.inteiro(5, 5, seq(99)), 5);
assert.strictEqual(A.inteiro(-3, 3, seq(0)), -3);
assert.strictEqual(A.inteiro(-3, 3, seq(6)), 3);

// distribuição com o gerador real: d6, 60000 jogadas, cada face perto de 10000 (tolerância ~6 sigma)
const cont = Array(6).fill(0);
for (let i = 0; i < 60000; i++) cont[A.inteiro(1, 6) - 1]++;
cont.forEach(c => assert.ok(Math.abs(c - 10000) < 600, "viés suspeito: " + cont));
for (let i = 0; i < 2000; i++) { const x = A.inteiro(-2, 2); assert.ok(x >= -2 && x <= 2); }

// embaralhar: permutação, não altera a original; todas as 6 ordens de 3 aparecem
const orig = [1, 2, 3];
const vistas = new Set();
for (let i = 0; i < 600; i++) {
  const e = A.embaralhar(orig);
  assert.deepStrictEqual(e.slice().sort(), [1, 2, 3]);
  vistas.add(e.join());
}
assert.deepStrictEqual(orig, [1, 2, 3]);
assert.strictEqual(vistas.size, 6);
assert.deepStrictEqual(A.embaralhar([]), []);

// distintos: sem repetição, dentro do intervalo, intervalo inteiro vira permutação
for (let i = 0; i < 300; i++) {
  const d = A.distintos(10, 20, 11);
  assert.deepStrictEqual(d.slice().sort((a, b) => a - b), [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
}
const grande = A.distintos(-1e9, 1e9, 50);
assert.strictEqual(new Set(grande).size, 50);
grande.forEach(x => assert.ok(x >= -1e9 && x <= 1e9));
assert.strictEqual(A.distintos(1, 1, 1)[0], 1);
assert.deepStrictEqual(A.distintos(1, 5, 0), []);
assert.throws(() => A.distintos(1, 3, 4), RangeError);

// rolar: soma e modificador com fonte controlada (valor = 1 + x % lados)
const r = A.rolar(3, 6, 2, seq(0, 1, 5));
assert.deepStrictEqual(r.dados, [1, 2, 6]);
assert.strictEqual(r.soma, 9);
assert.strictEqual(r.total, 11);
assert.strictEqual(A.rolar(2, 20, -30, seq(19, 19)).total, 40 - 30);
for (let i = 0; i < 500; i++) {
  const x = A.rolar(4, 100, 0);
  assert.strictEqual(x.dados.reduce((a, b) => a + b, 0), x.soma);
  x.dados.forEach(v => assert.ok(v >= 1 && v <= 100));
}
console.log("aleatorio.test.js ok");
