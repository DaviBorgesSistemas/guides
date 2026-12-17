// node imc/imc.test.js
const assert = require("node:assert");
const I = require("./imc.js");
const perto = (a, b, t = 1e-9) => assert.ok(Math.abs(a - b) < t, a + " != " + b);

// cálculo
perto(I.calcular(70, 1.75), 22.857142857, 1e-8);
perto(I.calcular(100, 2), 25);
assert.strictEqual(I.calcular(0, 1.7), null);
assert.strictEqual(I.calcular(70, 0), null);
assert.strictEqual(I.calcular(-1, 1.7), null);

// altura em cm ou m
assert.strictEqual(I.altura(1.75), 1.75);
assert.strictEqual(I.altura(175), 1.75);
assert.strictEqual(I.altura(3), null);   // 3 cm: fora do plausível
assert.strictEqual(I.altura(150), 1.5);
assert.strictEqual(I.altura(250), 2.5);
assert.strictEqual(I.altura(251), null);
assert.strictEqual(I.altura(0.5), 0.5);
assert.strictEqual(I.altura(0.49), null);
assert.strictEqual(I.altura(2.9), null);   // 2,9 m não existe; não vira 2,9 cm
assert.strictEqual(I.altura(0), null);
assert.strictEqual(I.altura(-1.7), null);
assert.strictEqual(I.altura(NaN), null);
assert.strictEqual(I.altura(50), 0.5);   // 50 cm é o mínimo aceito

// faixas exatas
const f = v => I.faixa(v).id;
assert.strictEqual(f(10), "abaixo");
assert.strictEqual(f(18.4), "abaixo");
assert.strictEqual(f(18.5), "normal");
assert.strictEqual(f(24.9), "normal");
assert.strictEqual(f(24.94), "normal");   // exibe 24,9
assert.strictEqual(f(24.95), "sobrepeso"); // exibe 25,0
assert.strictEqual(f(25), "sobrepeso");
assert.strictEqual(f(29.9), "sobrepeso");
assert.strictEqual(f(30), "ob1");
assert.strictEqual(f(34.9), "ob1");
assert.strictEqual(f(35), "ob2");
assert.strictEqual(f(39.9), "ob2");
assert.strictEqual(f(40), "ob3");
assert.strictEqual(f(70), "ob3");

// faixa saudável e quanto falta
const s = I.faixaSaudavel(1.75);
perto(s.min, 56.65625);
perto(s.max, 76.2563, 1e-3);
assert.strictEqual(I.quantoFalta(70, 1.75), 0);
assert.strictEqual(I.quantoFalta(90, 1.75), -13.8);   // 90 - 76,256 = 13,74 -> 13,8
assert.strictEqual(I.quantoFalta(50, 1.75), 6.7);     // 56,656 - 50 = 6,656 -> 6,7
assert.strictEqual(I.quantoFalta(56.65625, 1.75), 0); // exatamente 18,5
// seguir o valor devolvido leva para a faixa
for (const [p, h] of [[90, 1.75], [50, 1.75], [120, 1.6], [40, 1.8], [76.3, 1.75]]) {
  const novo = p + I.quantoFalta(p, h);
  assert.strictEqual(I.faixa(I.calcular(novo, h)).id, "normal", p + " " + h);
}

// perfil por idade
assert.strictEqual(I.perfil(null), "adulto");
assert.strictEqual(I.perfil(undefined), "adulto");
assert.strictEqual(I.perfil(19), "jovem");
assert.strictEqual(I.perfil(0), "jovem");
assert.strictEqual(I.perfil(20), "adulto");
assert.strictEqual(I.perfil(64), "adulto");
assert.strictEqual(I.perfil(65), "idoso");

// posição no medidor
assert.strictEqual(I.posicao(10), 0);
assert.strictEqual(I.posicao(50), 1);
perto(I.posicao(30), 0.5);
console.log("ok");
