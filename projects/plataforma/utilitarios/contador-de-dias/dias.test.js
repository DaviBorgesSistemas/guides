// node contador-de-dias/dias.test.js
const assert = require("node:assert");
const D = require("./dias.js");
const L = D.ler.bind(D);

// leitura e ida e volta
assert.strictEqual(L("1970-01-01"), 0);
assert.strictEqual(D.iso(L("2026-12-11")), "2026-12-11");
assert.strictEqual(D.br(L("2026-12-11")), "11/12/2026");
assert.ok(Number.isNaN(L("2026-02-30")));
assert.ok(Number.isNaN(L("2025-02-29")));
assert.ok(!Number.isNaN(L("2024-02-29")));
assert.ok(Number.isNaN(L("")) && Number.isNaN(L("11/12/2026")) && Number.isNaN(L("2026-13-01")));
assert.strictEqual(D.iso(L("0099-05-06")), "0099-05-06"); // ano < 100 não vira 19xx

// dia da semana
assert.strictEqual(D.nomeDia(L("1970-01-01")), "quinta-feira");
assert.strictEqual(D.nomeDia(L("2026-12-25")), "sexta-feira");
assert.strictEqual(D.nomeDia(L("1969-12-31")), "quarta-feira"); // negativo

// mesma data
let r = D.entre(L("2026-05-10"), L("2026-05-10"));
assert.deepStrictEqual([r.dias, r.uteis, r.meses, r.diasMes, r.invertido], [0, 0, 0, 0, false]);
r = D.entre(L("2026-05-10"), L("2026-05-10"), { incluirFim: true });
assert.strictEqual(r.dias, 1);

// ano bissexto: 2024 tem 366 dias, 2025 tem 365
assert.strictEqual(D.entre(L("2024-01-01"), L("2025-01-01")).dias, 366);
assert.strictEqual(D.entre(L("2025-01-01"), L("2026-01-01")).dias, 365);
assert.strictEqual(D.entre(L("2024-02-28"), L("2024-03-01")).dias, 2);
assert.strictEqual(D.entre(L("2025-02-28"), L("2025-03-01")).dias, 1);
// 1900 não é bissexto, 2000 é
assert.strictEqual(D.entre(L("1900-02-28"), L("1900-03-01")).dias, 1);
assert.strictEqual(D.entre(L("2000-02-28"), L("2000-03-01")).dias, 2);

// horário de verão não interfere (datas em UTC)
assert.strictEqual(D.entre(L("2018-11-03"), L("2018-11-05")).dias, 2);
assert.strictEqual(D.entre(L("2019-03-09"), L("2019-03-11")).dias, 2);

// invertidas
r = D.entre(L("2026-12-25"), L("2026-12-11"));
assert.strictEqual(r.dias, 14);
assert.strictEqual(r.invertido, true);
assert.deepStrictEqual([r.semanas, r.diasSemana], [2, 0]);

// semanas, meses, anos
r = D.entre(L("2026-01-01"), L("2026-12-11"));
assert.deepStrictEqual([r.dias, r.semanas, r.diasSemana], [344, 49, 1]);
assert.deepStrictEqual([r.meses, r.diasMes], [11, 10]);
assert.deepStrictEqual([r.anos, r.mesesAno, r.diasAno], [0, 11, 10]);
r = D.entre(L("2020-03-15"), L("2026-12-11"));
assert.deepStrictEqual([r.anos, r.mesesAno, r.diasAno], [6, 8, 26]);
assert.strictEqual(r.meses, 80);
// fim de mês: 31/01 -> 01/03 = 1 mês e 1 dia (31/01 + 1 mês = 28/02)
r = D.entre(L("2026-01-31"), L("2026-03-01"));
assert.deepStrictEqual([r.meses, r.diasMes], [1, 1]);
// aniversário em 29/02
r = D.entre(L("2024-02-29"), L("2025-02-28"));
assert.deepStrictEqual([r.anos, r.mesesAno, r.diasAno], [1, 0, 0]);
r = D.entre(L("2024-02-29"), L("2028-02-29"));
assert.deepStrictEqual([r.anos, r.mesesAno, r.diasAno], [4, 0, 0]);
// um mês exato
r = D.entre(L("2026-11-11"), L("2026-12-11"));
assert.deepStrictEqual([r.meses, r.diasMes, r.dias], [1, 0, 30]);
// virada de ano
r = D.entre(L("2025-12-31"), L("2026-01-01"));
assert.deepStrictEqual([r.dias, r.meses, r.diasMes], [1, 0, 1]);

// incluir dia final
r = D.entre(L("2026-12-01"), L("2026-12-10"), { incluirFim: true });
assert.strictEqual(r.dias, 10);
assert.strictEqual(D.iso(r.ate), "2026-12-10");
// incluir o fim vira o mês: 01/12 a 31/12 incluindo = 1 mês exato
r = D.entre(L("2026-12-01"), L("2026-12-31"), { incluirFim: true });
assert.deepStrictEqual([r.meses, r.diasMes], [1, 0]);

// dias úteis: 2026-12-07 é segunda
assert.strictEqual(D.nomeDia(L("2026-12-07")), "segunda-feira");
assert.strictEqual(D.entre(L("2026-12-07"), L("2026-12-14")).uteis, 5); // [seg, seg) = 5
assert.strictEqual(D.entre(L("2026-12-07"), L("2026-12-14"), { incluirFim: true }).uteis, 6);
assert.strictEqual(D.entre(L("2026-12-11"), L("2026-12-13")).uteis, 1); // sex, sáb
assert.strictEqual(D.entre(L("2026-12-12"), L("2026-12-14")).uteis, 0); // sáb, dom
assert.strictEqual(D.entre(L("2026-12-12"), L("2026-12-14"), { incluirFim: true }).uteis, 1); // + seg
assert.strictEqual(D.entre(L("2026-01-01"), L("2027-01-01")).uteis, 261);
// força bruta: uteis == contagem direta para muitas faixas
for (let de = 20000; de < 20015; de++) for (let ate = de; ate < de + 40; ate++) {
  let c = 0;
  for (let x = de; x < ate; x++) if (![0, 6].includes(D.diaDaSemana(x))) c++;
  assert.strictEqual(D.uteis(de, ate), c);
}

// somar / subtrair
assert.strictEqual(D.iso(D.somar(L("2026-12-11"), 30)), "2027-01-10");
assert.strictEqual(D.iso(D.somar(L("2026-03-01"), -1)), "2026-02-28");
assert.strictEqual(D.iso(D.somar(L("2024-03-01"), -1)), "2024-02-29");
assert.strictEqual(D.iso(D.somar(L("2026-12-11"), 0)), "2026-12-11");
assert.strictEqual(D.iso(D.somar(L("2026-12-11"), 365)), "2027-12-11");
console.log("dias.test.js ok");
