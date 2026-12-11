// Estado do timer Pomodoro sem DOM. O tempo vem sempre da hora de término (`fimEm`, em ms de Date.now),
// nunca de uma contagem de ticks: aba em segundo plano atrasa o setInterval, mas o relógio não.
// Tudo é função pura: recebe o estado e `agora`, devolve um estado novo.
const Relogio = {
  PADRAO: { foco: 25, curta: 5, longa: 15, ciclos: 4 }, // minutos; `ciclos` = focos até a pausa longa
  LIMITES: { foco: [1, 180], curta: [1, 60], longa: [1, 120], ciclos: [2, 12] },
  NOMES: { foco: "Foco", curta: "Pausa curta", longa: "Pausa longa" },

  // Valida e completa a configuração; valor ruim volta ao padrão.
  config(c = {}) {
    const r = {};
    for (const k in this.PADRAO) {
      const v = Number(c[k]), [min, max] = this.LIMITES[k];
      r[k] = Number.isInteger(v) && v >= min && v <= max ? v : this.PADRAO[k];
    }
    return r;
  },

  duracao: (cfg, fase) => cfg[fase] * 60000,

  // fase: "foco" | "curta" | "longa"; focos = focos concluídos no bloco atual (0..ciclos-1)
  criar(cfg) {
    return { fase: "foco", focos: 0, rodando: false, fimEm: 0, restanteMs: this.duracao(cfg, "foco") };
  },

  restante: (e, agora) => e.rodando ? Math.max(0, e.fimEm - agora) : e.restanteMs,
  terminou(e, agora) { return e.rodando && this.restante(e, agora) === 0; },
  progresso(e, cfg, agora) { const d = this.duracao(cfg, e.fase); return (d - this.restante(e, agora)) / d; },

  iniciar: (e, agora) => e.rodando || e.restanteMs <= 0 ? e : { ...e, rodando: true, fimEm: agora + e.restanteMs },
  pausar: (e, agora) => e.rodando ? { ...e, rodando: false, restanteMs: Math.max(0, e.fimEm - agora) } : e,
  alternar(e, agora) { return e.rodando ? this.pausar(e, agora) : this.iniciar(e, agora); },
  reiniciar(e, cfg) { return { ...e, rodando: false, fimEm: 0, restanteMs: this.duracao(cfg, e.fase) }; },

  // Vai para a próxima fase, parada. `concluiu` = o foco terminou de verdade (conta ciclo); pular não conta.
  // Depois de `cfg.ciclos` focos concluídos vem a pausa longa e o bloco recomeça.
  proxima(e, cfg, concluiu) {
    let fase, focos = e.focos;
    if (e.fase === "foco") {
      if (concluiu) focos++;
      fase = concluiu && focos >= cfg.ciclos ? "longa" : "curta";
    } else {
      fase = "foco";
      if (e.fase === "longa") focos = 0;
    }
    return { fase, focos, rodando: false, fimEm: 0, restanteMs: this.duracao(cfg, fase) };
  },

  // Fim natural da fase: devolve o novo estado e se um ciclo de foco foi contado.
  concluir(e, cfg) {
    return { estado: this.proxima(e, cfg, true), contou: e.fase === "foco" };
  },

  // Mudou a configuração: a fase atual só é atualizada se estiver parada no início (não perde tempo já corrido).
  aplicarConfig(e, antiga, nova) {
    const intacta = !e.rodando && e.restanteMs === this.duracao(antiga, e.fase);
    return intacta ? { ...e, restanteMs: this.duracao(nova, e.fase) } : e;
  },

  // "MM:SS", arredondando para cima (00:00 só quando acabou); passa de 99 minutos sem quebrar.
  formatar(ms) {
    const s = Math.ceil(Math.max(0, ms) / 1000), m = Math.floor(s / 60);
    return String(m).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  },

  // Ciclos do dia guardados como { dia: "AAAA-MM-DD", n }; mudou o dia, zera.
  ciclosDoDia: (salvo, hoje) => salvo && salvo.dia === hoje && Number.isInteger(salvo.n) && salvo.n > 0 ? salvo.n : 0,
  somarCiclo(salvo, hoje) { return { dia: hoje, n: this.ciclosDoDia(salvo, hoje) + 1 }; },
};
if (typeof module !== "undefined") module.exports = Relogio;
