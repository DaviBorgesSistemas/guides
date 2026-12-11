// Contas de data sem DOM. Cada data vira um número inteiro de dias desde 1970-01-01 (UTC),
// então fuso e horário de verão nunca entram na conta. Datas de texto: "AAAA-MM-DD".
const Dias = {
  // {a, m, d} -> dias desde 1970-01-01. m de 1 a 12. NaN se a data não existe (ex.: 30/02).
  dias(a, m, d) {
    const t = new Date(0);
    t.setUTCFullYear(a, m - 1, d);
    return t.getUTCFullYear() === a && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? Math.round(t.getTime() / 864e5) : NaN;
  },
  partes(n) {
    const t = new Date(n * 864e5);
    return { a: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
  },
  // "2026-12-25" -> dias; NaN se inválida
  ler(texto) {
    const x = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(texto).trim());
    return x ? this.dias(+x[1], +x[2], +x[3]) : NaN;
  },
  iso(n) {
    const { a, m, d } = this.partes(n);
    return `${String(a).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  },
  br(n) {
    const { a, m, d } = this.partes(n);
    return `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${String(a).padStart(4, "0")}`;
  },
  // 0 = domingo ... 6 = sábado (1970-01-01 foi quinta)
  diaDaSemana: n => (((n + 4) % 7) + 7) % 7,
  nomeDia: n => ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"][Dias.diaDaSemana(n)],

  // Soma `meses` a uma data; se o dia não existe no mês de destino, vai para o último dia (31/01 + 1 mês = 28/02).
  somarMeses(n, meses) {
    const { a, m, d } = this.partes(n);
    const total = a * 12 + (m - 1) + meses, ano = Math.floor(total / 12), mes = (total % 12 + 12) % 12 + 1;
    const fimDoMes = (mes === 12 ? this.dias(ano + 1, 1, 1) : this.dias(ano, mes + 1, 1)) - 1;
    return Math.min(this.dias(ano, mes, 1) + d - 1, fimDoMes);
  },

  // Dias úteis (segunda a sexta) em [de, ate): `ate` fica de fora. Sem feriados.
  uteis(de, ate) {
    let n = 0;
    const semanas = Math.floor((ate - de) / 7);
    n = semanas * 5;
    for (let x = de + semanas * 7; x < ate; x++) if (this.diaDaSemana(x) % 6 !== 0) n++;
    return n;
  },

  // Diferença entre duas datas. Com `incluirFim`, o dia final também conta (+1 dia).
  // Se `fim` < `inicio`, inverte e marca `invertido`. A conta é feita sobre o intervalo [de, ate).
  entre(inicio, fim, { incluirFim = false } = {}) {
    const invertido = fim < inicio;
    const de = invertido ? fim : inicio;
    const ate = (invertido ? inicio : fim) + (incluirFim ? 1 : 0);
    const total = ate - de;
    // meses inteiros: o maior m tal que de + m meses <= ate
    const A = this.partes(de), B = this.partes(ate);
    let m = (B.a - A.a) * 12 + (B.m - A.m);
    while (m > 0 && this.somarMeses(de, m) > ate) m--;
    const resto = ate - this.somarMeses(de, m);
    return {
      invertido, de, ate: ate - (incluirFim ? 1 : 0),
      dias: total, uteis: this.uteis(de, ate),
      semanas: Math.floor(total / 7), diasSemana: total % 7,
      meses: m, diasMes: resto,
      anos: Math.floor(m / 12), mesesAno: m % 12, diasAno: resto,
    };
  },

  // Soma (ou subtrai, com n negativo) n dias.
  somar: (data, n) => data + n,
};
if (typeof module !== "undefined") module.exports = Dias;
