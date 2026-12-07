// node calc.test.js
const assert = require("node:assert");
const C = require("./calc.js");
assert.strictEqual(C.numero("1.234,56"), 1234.56);
assert.strictEqual(C.numero("1.200"), 1200);
assert.strictEqual(C.numero("5.899", false), 5.899);
assert.strictEqual(C.combustivel(6, 4, 0, 0).melhor, "etanol");
assert.strictEqual(C.combustivel(6, 4, 12, 7).melhor, "gasolina");
assert.deepStrictEqual(C.repartir(100, [1, 1, 1]), [34, 33, 33]);
assert.deepStrictEqual(C.conta(3, [{ centavos: 1000, quem: [0, 1] }, { centavos: 500, quem: [2] }], 10), [550, 550, 550]);
assert.strictEqual(C.jurosEmbutidos(1000, 100, 10, false), 0);
const j = C.jurosEmbutidos(900, 100, 10, false);
assert.ok(Math.abs(C.valorPresente(100, 10, j, false) - 900) < 1e-6);
assert.strictEqual(C.jurosEmbutidos(100, 100, 2, true), null);
console.log("ok");
