// node shared/numero.test.js
const assert = require("node:assert");
const N = require("./numero.js");
const casos = [
  ["1,5", 1.5], ["1.5", 1.5], ["  12 ", 12], ["-40", -40], ["-0,5", -0.5], [",5", 0.5], ["5,", 5],
  ["1.234,56", 1234.56], ["1,234.56", 1234.56], ["1.234.567", 1234567], ["1.200", 1.2], ["0,001", 0.001],
];
for (const [t, v] of casos) assert.strictEqual(N.ler(t), v, t);
assert.strictEqual(N.ler("1.200", true), 1200);
assert.strictEqual(N.ler("0.500", true), 0.5);
assert.strictEqual(N.ler("12.50", true), 12.5);
for (const t of ["", " ", "abc", ",", ".", "-", "1,2,3", "1.2.3", "1.23.456", "12a", "1,234.5,6", "1.2,345"]) assert.ok(Number.isNaN(N.ler(t)), JSON.stringify(t));
console.log("ok");
