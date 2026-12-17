// node viagem/viagem.test.js
const assert = require("node:assert");
const V = require("./viagem.js");
const perto = (a, b, t = 1e-9) => assert.ok(Math.abs(a - b) < t, a + " != " + b);

const so = V.calcular({ km: 300, consumo: 12, preco: 6 });
perto(so.litros, 25);
perto(so.combustivel, 150);
perto(so.total, 150);
perto(so.porPessoa, 150);
perto(so.porKm, 0.5);
assert.strictEqual(so.kmTotal, 300);

// ida e volta dobra distância, litros e custo; custo por km não muda
const iv = V.calcular({ km: 300, consumo: 12, preco: 6, idaVolta: true });
assert.strictEqual(iv.kmTotal, 600);
perto(iv.litros, 50);
perto(iv.total, 300);
perto(iv.porKm, 0.5);

// pedágios e pessoas
const p = V.calcular({ km: 100, consumo: 10, preco: 5, idaVolta: true, pessoas: 4, pedagio: 30 });
perto(p.combustivel, 100);
perto(p.total, 130);
perto(p.porPessoa, 32.5);
perto(p.porKm, 0.65);
perto(V.calcular({ km: 100, consumo: 10, preco: 5, pedagio: 0 }).total, 50);

// entradas inválidas
const ok = { km: 100, consumo: 10, preco: 5 };
for (const mudar of [{ pessoas: 0 }, { pessoas: -1 }, { pessoas: 1.5 }, { pessoas: NaN }, { km: 0 }, { km: -5 }, { consumo: 0 }, { preco: 0 }, { pedagio: -1 }, { km: NaN }])
  assert.strictEqual(V.calcular({ ...ok, ...mudar }), null, JSON.stringify(mudar));

// 1 casa nos litros: 100 km a 12 km/l
assert.strictEqual(V.calcular({ km: 100, consumo: 12, preco: 5 }).litros.toFixed(1), "8.3");

// comparar
const c = V.comparar({ km: 600, gasolina: { consumo: 12, preco: 6 }, etanol: { consumo: 8.5, preco: 4.2 }, pessoas: 2, pedagio: 20 });
assert.strictEqual(c.melhor, "etanol");
perto(c.gasolina.combustivel, 300);
perto(c.etanol.combustivel, 600 / 8.5 * 4.2);
perto(c.economia, 300 - 600 / 8.5 * 4.2);
perto(c.etanol.porPessoa, (600 / 8.5 * 4.2 + 20) / 2);
const g = V.comparar({ km: 100, idaVolta: true, gasolina: { consumo: 12, preco: 5 }, etanol: { consumo: 8, preco: 5.5 } });
assert.strictEqual(g.melhor, "gasolina");
perto(g.gasolina.kmTotal, 200);
assert.strictEqual(V.comparar({ km: 100, gasolina: { consumo: 10, preco: 5 }, etanol: { consumo: 10, preco: 5 } }).melhor, "empate");
assert.strictEqual(V.comparar({ km: 100, gasolina: { consumo: 10, preco: 5 }, etanol: { consumo: 10, preco: 5 } }).economia, 0);
assert.strictEqual(V.comparar({ km: 100, gasolina: { consumo: 0, preco: 5 }, etanol: { consumo: 10, preco: 5 } }), null);
assert.strictEqual(V.comparar({ km: 100, pessoas: 0, gasolina: { consumo: 10, preco: 5 }, etanol: { consumo: 10, preco: 5 } }), null);
console.log("ok");
