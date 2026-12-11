// node pomodoro/relogio.test.js
const assert = require("node:assert");
const R = require("./relogio.js");
const cfg = R.config();
const MIN = 60000;

// configuração
assert.deepStrictEqual(cfg, { foco: 25, curta: 5, longa: 15, ciclos: 4 });
assert.deepStrictEqual(R.config({ foco: 50, curta: "10", longa: 0, ciclos: 1.5 }), { foco: 50, curta: 10, longa: 15, ciclos: 4 });
assert.strictEqual(R.config({ foco: 181 }).foco, 25);
assert.strictEqual(R.config(null ?? undefined).foco, 25);

// início parado
let e = R.criar(cfg);
assert.deepStrictEqual([e.fase, e.rodando, e.restanteMs], ["foco", false, 25 * MIN]);
assert.strictEqual(R.restante(e, 123), 25 * MIN);

// medir pela hora de término: o tempo passa mesmo sem nenhum tick
const t0 = 1_000_000;
e = R.iniciar(e, t0);
assert.strictEqual(e.fimEm, t0 + 25 * MIN);
assert.strictEqual(R.restante(e, t0 + 10 * MIN), 15 * MIN);
assert.strictEqual(R.terminou(e, t0 + 25 * MIN - 1), false);
assert.strictEqual(R.terminou(e, t0 + 25 * MIN), true);
assert.strictEqual(R.terminou(e, t0 + 90 * MIN), true);            // aba dormiu por muito tempo
assert.strictEqual(R.restante(e, t0 + 90 * MIN), 0);               // nunca negativo
assert.strictEqual(R.iniciar(e, t0 + 5), e);                       // iniciar rodando não muda nada

// pausar e retomar preserva o que faltava; o tempo parado não conta
let p = R.pausar(e, t0 + 5 * MIN);
assert.deepStrictEqual([p.rodando, p.restanteMs], [false, 20 * MIN]);
assert.strictEqual(R.restante(p, t0 + 500 * MIN), 20 * MIN);
assert.strictEqual(R.terminou(p, t0 + 500 * MIN), false);
const q = R.iniciar(p, t0 + 100 * MIN);
assert.strictEqual(q.fimEm, t0 + 120 * MIN);
assert.strictEqual(R.alternar(q, t0 + 101 * MIN).rodando, false);
assert.strictEqual(R.alternar(p, 0).rodando, true);
assert.strictEqual(R.pausar(p, 1), p);

// progresso
assert.strictEqual(R.progresso(e, cfg, t0), 0);
assert.strictEqual(R.progresso(e, cfg, t0 + 5 * MIN), 0.2);
assert.strictEqual(R.progresso(e, cfg, t0 + 25 * MIN), 1);

// reiniciar volta ao início da fase, parado
let r = R.reiniciar(e, cfg);
assert.deepStrictEqual([r.fase, r.rodando, r.restanteMs], ["foco", false, 25 * MIN]);

// fim de ciclo: foco -> curta, contando; curta -> foco
let c = R.concluir(R.criar(cfg), cfg);
assert.strictEqual(c.contou, true);
assert.deepStrictEqual([c.estado.fase, c.estado.focos, c.estado.rodando, c.estado.restanteMs], ["curta", 1, false, 5 * MIN]);
c = R.concluir(c.estado, cfg);
assert.strictEqual(c.contou, false);
assert.deepStrictEqual([c.estado.fase, c.estado.focos, c.estado.restanteMs], ["foco", 1, 25 * MIN]);

// sequência completa: 4 focos, a 4ª leva à pausa longa, depois o bloco recomeça
let s = R.criar(cfg);
const fases = [];
for (let i = 0; i < 9; i++) { s = R.concluir(s, cfg).estado; fases.push(s.fase); }
assert.deepStrictEqual(fases, ["curta", "foco", "curta", "foco", "curta", "foco", "longa", "foco", "curta"]);
s = R.criar(cfg);
for (let i = 0; i < 7; i++) s = R.concluir(s, cfg).estado;          // agora na longa
assert.deepStrictEqual([s.fase, s.restanteMs], ["longa", 15 * MIN]);
s = R.concluir(s, cfg).estado;
assert.deepStrictEqual([s.fase, s.focos], ["foco", 0]);

// ciclos configuráveis
const c2 = R.config({ ciclos: 2 });
s = R.concluir(R.concluir(R.concluir(R.criar(c2), c2).estado, c2).estado, c2).estado;
assert.strictEqual(s.fase, "longa");

// pular: foco -> curta sem contar ciclo; pausa -> foco
s = R.proxima(R.criar(cfg), cfg, false);
assert.deepStrictEqual([s.fase, s.focos], ["curta", 0]);
s = R.proxima(s, cfg, false);
assert.strictEqual(s.fase, "foco");
// pular o 4º foco não leva à pausa longa
let f4 = { ...R.criar(cfg), focos: 3 };
assert.strictEqual(R.proxima(f4, cfg, false).fase, "curta");
assert.strictEqual(R.proxima(f4, cfg, true).fase, "longa");
// pular a pausa longa zera o bloco
assert.strictEqual(R.proxima({ ...f4, fase: "longa" }, cfg, false).focos, 0);

// mudar configuração
const nova = R.config({ foco: 50 });
assert.strictEqual(R.aplicarConfig(R.criar(cfg), cfg, nova).restanteMs, 50 * MIN);
assert.strictEqual(R.aplicarConfig(e, cfg, nova), e);                       // rodando: mantém
assert.strictEqual(R.aplicarConfig(p, cfg, nova), p);                       // pausado no meio: mantém
assert.strictEqual(R.aplicarConfig(R.criar(cfg), cfg, R.config({ curta: 9 })).restanteMs, 25 * MIN);

// formatação
assert.strictEqual(R.formatar(25 * MIN), "25:00");
assert.strictEqual(R.formatar(0), "00:00");
assert.strictEqual(R.formatar(1), "00:01");                                 // arredonda para cima
assert.strictEqual(R.formatar(59_999), "01:00");
assert.strictEqual(R.formatar(61_000), "01:01");
assert.strictEqual(R.formatar(-5), "00:00");
assert.strictEqual(R.formatar(180 * MIN), "180:00");

// ciclos do dia
assert.strictEqual(R.ciclosDoDia(null, "2026-12-11"), 0);
assert.strictEqual(R.ciclosDoDia({ dia: "2026-12-10", n: 5 }, "2026-12-11"), 0);   // virou o dia
assert.strictEqual(R.ciclosDoDia({ dia: "2026-12-11", n: 3 }, "2026-12-11"), 3);
assert.strictEqual(R.ciclosDoDia({ dia: "2026-12-11", n: "x" }, "2026-12-11"), 0);
assert.deepStrictEqual(R.somarCiclo(null, "2026-12-11"), { dia: "2026-12-11", n: 1 });
assert.deepStrictEqual(R.somarCiclo({ dia: "2026-12-11", n: 3 }, "2026-12-11"), { dia: "2026-12-11", n: 4 });
assert.deepStrictEqual(R.somarCiclo({ dia: "2026-12-10", n: 9 }, "2026-12-11"), { dia: "2026-12-11", n: 1 });
console.log("relogio.test.js ok");
