// node conversor/unidades.test.js
const assert = require("node:assert");
const U = require("./unidades.js");
const perto = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), a + " != " + b);
const cv = (...a) => U.converter(...a);

// exemplos conhecidos
perto(cv("comprimento", "pol", "cm", 1), 2.54);
perto(cv("comprimento", "pe", "pol", 1), 12);
perto(cv("comprimento", "jd", "pe", 1), 3);
perto(cv("comprimento", "mi", "km", 1), 1.609344);
perto(cv("comprimento", "mi", "pe", 1), 5280);
perto(cv("massa", "lb", "oz", 1), 16);
perto(cv("massa", "lb", "kg", 1), 0.45359237);
perto(cv("massa", "t", "kg", 2.5), 2500);
perto(cv("volume", "galus", "l", 1), 3.785411784);
perto(cv("volume", "m3", "l", 1), 1000);
perto(cv("area", "ha", "m2", 1), 10000);
perto(cv("area", "alqmg", "alqsp", 1), 2);
perto(cv("area", "alqsp", "ha", 1), 2.42);
perto(cv("area", "acre", "m2", 1), 4046.8564224);
perto(cv("velocidade", "kmh", "ms", 36), 10);
perto(cv("velocidade", "mph", "kmh", 1), 1.609344);
perto(cv("tempo", "h", "min", 1.5), 90);
perto(cv("tempo", "ano", "d", 1), 365.25);
perto(cv("energia", "kwh", "kj", 1), 3600);
perto(cv("energia", "kcal", "cal", 1), 1000);
perto(cv("pressao", "atm", "kpa", 1), 101.325);
perto(cv("pressao", "bar", "pa", 1), 100000);
perto(cv("pressao", "atm", "psi", 1), 14.6959487755, 1e-9);
perto(cv("pressao", "atm", "mmhg", 1), 760);

// dados: base 1024 (padrão) e 1000
perto(cv("dados", "KB", "B", 1), 1024);
perto(cv("dados", "GB", "MB", 1), 1024);
perto(cv("dados", "TB", "B", 1), 1024 ** 4);
perto(cv("dados", "KB", "B", 1, 1000), 1000);
perto(cv("dados", "TB", "GB", 2, 1000), 2000);
perto(cv("dados", "B", "bit", 1), 8);
perto(cv("dados", "bit", "B", 8, 1000), 1);

// temperatura
perto(cv("temperatura", "c", "f", 0), 32);
perto(cv("temperatura", "c", "f", 100), 212);
perto(cv("temperatura", "f", "c", -40), -40);
perto(cv("temperatura", "c", "f", -40), -40);
perto(cv("temperatura", "c", "k", 0), 273.15);
perto(cv("temperatura", "k", "c", 0), -273.15);
perto(cv("temperatura", "k", "f", 0), -459.67);
perto(cv("temperatura", "f", "k", 32), 273.15);
assert.strictEqual(cv("temperatura", "c", "k", -273.15 - 1), null);
assert.strictEqual(cv("temperatura", "k", "c", -1), null);
assert.strictEqual(cv("temperatura", "f", "c", -459.67 - 1), null);
assert.notStrictEqual(cv("temperatura", "c", "k", -273.15), null);

// ida e volta: de A para B e de volta devolve o valor, em toda unidade de toda categoria
for (const [cat, c] of Object.entries(U.categorias)) {
  const ids = c.unidades.map(u => u.id);
  for (const base of [1024, 1000]) for (const a of ids) for (const b of ids) {
    for (const v of cat === "temperatura" ? (a === "k" ? [0, 36.6, 1000] : [-40, 0, 36.6, 1000])  : [0, 1, 123.456, 1e6]) {
      const ida = cv(cat, a, b, v, base);
      assert.ok(ida !== null, cat + a + b + v);
      perto(cv(cat, b, a, ida, base), v, 1e-9);
    }
  }
  // mesma unidade devolve o mesmo valor
  for (const a of ids) perto(cv(cat, a, a, 7.5), 7.5, 1e-12);
  // ids únicos e fatores positivos
  assert.strictEqual(new Set(ids).size, ids.length, cat);
  if (cat !== "temperatura") for (const a of ids) assert.ok(U.fator(cat, a) > 0, cat + a);
}

// precisão na exibição
assert.strictEqual(U.formatar(0.1 + 0.2), "0,3");
assert.strictEqual(U.formatar(cv("comprimento", "pol", "cm", 3)), "7,62");
assert.strictEqual(U.formatar(1234.5), "1.234,5");
assert.strictEqual(U.formatar(1 / 3), "0,3333333333");
assert.strictEqual(U.formatar(1e-7), "0,0000001");
assert.strictEqual(U.formatar(0), "0");
assert.strictEqual(U.formatar(-40), "-40");
assert.strictEqual(U.formatar(1e-12 * 1.5), "1,5 × 10^-12");
assert.strictEqual(U.formatar(1.5e20), "1,5 × 10^20");
assert.strictEqual(U.formatar(null), "—");
assert.strictEqual(U.formatar(Infinity), "—");
console.log("ok");
