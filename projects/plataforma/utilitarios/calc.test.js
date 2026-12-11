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
// AutoFin: taxa, Price, SAC, TR, seguros, renda mínima
const perto = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) < tol, a + " != " + b);
perto(C.taxaMensal(0.12), 0.00948879293, 1e-9);
perto(C.taxaAnual(C.taxaMensal(0.115)), 0.115, 1e-12);
perto(C.pmt(100000, 0.01, 12), 8884.8788, 1e-3);
assert.strictEqual(C.pmt(1200, 0, 12), 100);
const price = C.cronograma(100000, 0.01, 12, false);
perto(price[0].parc, C.pmt(100000, 0.01, 12), 1e-6);
perto(price[11].parc, price[0].parc, 1e-6);
perto(price[11].saldo, 0, 1e-6);
perto(price.reduce((s, r) => s + r.am, 0), 100000, 1e-6);
const sac = C.cronograma(120000, 0.01, 12, true);
perto(sac[0].am, 10000); perto(sac[0].j, 1200); perto(sac[11].parc, 10100);
perto(sac.reduce((s, r) => s + r.am, 0), 120000, 1e-6);
// TR: com 0 não muda nada; com TR a soma das amortizações é o financiado mais a correção
const comTr = C.cronograma(100000, 0.01, 24, true, 0.002);
perto(comTr.reduce((s, r) => s + r.am, 0), 100000 + comTr.reduce((s, r) => s + r.tr, 0), 1e-6);
assert.ok(comTr[23].saldo < 1e-6);
assert.ok(comTr.reduce((s, r) => s + r.parc, 0) > 100000);
const pTr = C.cronograma(100000, 0.01, 24, false, 0.002);
perto(pTr.reduce((s, r) => s + r.am, 0), 100000 + pTr.reduce((s, r) => s + r.tr, 0), 1e-6);
// MIP cresce com a idade e bate com os dois exemplos citados (R$ 65 e R$ 190 sobre R$ 360 mil)
perto(C.mipReferencia(30) * 360000, 65, 1e-9);
perto(C.mipReferencia(60) * 360000, 190, 1e-9);
assert.ok(C.mipReferencia(45) > C.mipReferencia(30));
assert.strictEqual(C.mipReferencia(10), C.mipReferencia(18));
perto(C.rendaMinima(3000), 10000);
perto(C.rendaMinima(3000, 0.35), 3000 / 0.35);
// financiar: imóvel em SAC com MIP, DFI e taxa de administração
const im = C.financiar({ valor: 500000, entrada: 100000, n: 360, i: C.taxaMensal(0.115), sac: true, mip: 0.0002, dfi: 0.0001, adm: 25 });
perto(im.P, 400000);
perto(im.rows.reduce((s, r) => s + r.am, 0), 400000, 1e-4);
perto(im.rows[0].seg, 0.0002 * 400000 + 0.0001 * 500000 + 25, 1e-9);
perto(im.p1, im.rows[0].parc + im.rows[0].seg, 1e-9);
assert.ok(im.p1 > im.pN);
perto(im.total, 100000 + im.totParc + im.seguros, 1e-4);
perto(im.custo, im.juros + im.seguros, 1e-4);
assert.ok(im.cet > C.taxaMensal(0.115));
// sem encargos o CET é a própria taxa
const simples = C.financiar({ valor: 20000, entrada: 0, n: 24, i: 0.02 });
perto(simples.cet, 0.02, 1e-9);
perto(simples.p1, C.pmt(20000, 0.02, 24), 1e-6);
// tarifas à vista aumentam o CET e o total
const tar = C.financiar({ valor: 20000, entrada: 0, n: 24, i: 0.02, tarifas: 500 });
assert.ok(tar.cet > 0.02);
perto(tar.total, simples.total + 500, 1e-6);
assert.strictEqual(C.financiar({ valor: 100, entrada: 100, n: 12, i: 0.01 }), null);
console.log("ok");
