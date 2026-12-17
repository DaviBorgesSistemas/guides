// Cálculos puros (sem DOM), usados pelas páginas e pelos testes.
const Calc = {
  // "1.234,56" -> 1234.56. Sem vírgula, o ponto é separador de milhar só se `milhar` for true.
  numero(texto, milhar = true) {
    let s = String(texto).replace(/[^\d.,]/g, "");
    if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
    else if (milhar && /^[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
    return Number(s) || 0;
  },
  reais: v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),

  combustivel(gasolina, etanol, kmG, kmE) {
    const limite = kmG > 0 && kmE > 0 ? kmE / kmG : 0.7;
    const razao = etanol / gasolina;
    return { razao, limite, melhor: razao < limite ? "etanol" : "gasolina" };
  },

  // Divide centavos em partes proporcionais aos pesos, sem perder nem criar centavo.
  repartir(centavos, pesos) {
    const soma = pesos.reduce((a, b) => a + b, 0);
    if (!soma) return pesos.map(() => 0);
    const exatas = pesos.map(p => centavos * p / soma);
    const partes = exatas.map(Math.floor);
    const sobra = centavos - partes.reduce((a, b) => a + b, 0);
    exatas.map((v, i) => [v - partes[i], i]).sort((a, b) => b[0] - a[0]).slice(0, sobra).forEach(([, i]) => partes[i]++);
    return partes;
  },

  // itens: [{ centavos, quem: [índices] }]
  conta(pessoas, itens, servicoPct) {
    const consumo = Array(pessoas).fill(0);
    for (const item of itens) {
      const pesos = consumo.map((_, i) => item.quem.includes(i) ? 1 : 0);
      this.repartir(item.centavos, pesos).forEach((v, i) => consumo[i] += v);
    }
    const subtotal = consumo.reduce((a, b) => a + b, 0);
    const servico = this.repartir(Math.round(subtotal * servicoPct / 100), consumo);
    return consumo.map((v, i) => v + servico[i]);
  },

  valorPresente(parcela, n, taxa, noAto) {
    let total = 0;
    for (let k = 0; k < n; k++) total += parcela / (1 + taxa) ** (noAto ? k : k + 1);
    return total;
  },

  // Juro mensal embutido no parcelamento; null quando não há como calcular.
  jurosEmbutidos(aVista, parcela, n, noAto) {
    if (parcela * n <= aVista) return 0;
    let min = 0, max = 10;
    if (this.valorPresente(parcela, n, max, noAto) > aVista) return null;
    for (let i = 0; i < 100; i++) {
      const meio = (min + max) / 2;
      if (this.valorPresente(parcela, n, meio, noAto) > aVista) min = meio; else max = meio;
    }
    return min;
  },
  // ── Financiamento (AutoFin): taxas e tabela de amortização ──

  // Taxa anual (fração) -> mensal equivalente: (1+a)^(1/12) - 1.
  taxaMensal: anual => (1 + anual) ** (1 / 12) - 1,
  taxaAnual: mensal => (1 + mensal) ** 12 - 1,

  // Parcela fixa (Price): PV·i·(1+i)^n / ((1+i)^n - 1).
  pmt(pv, i, n) {
    if (i === 0) return pv / n;
    const f = (1 + i) ** n;
    return pv * i * f / (f - 1);
  },

  // Tabela de amortização. `tr` (fração ao mês) corrige o saldo antes dos juros; com tr = 0 é a tabela comum.
  // Em cada linha: parc = juros + amortização (sem seguros); tr = correção do mês, já somada ao saldo.
  cronograma(P, i, n, sac, tr = 0) {
    const rows = [];
    let saldo = P;
    for (let k = 1; k <= n; k++) {
      const corr = saldo * tr, base = saldo + corr, j = base * i;
      const am = sac ? base / (n - k + 1) : this.pmt(base, i, n - k + 1) - j;
      saldo = Math.max(base - am, 0);
      rows.push({ k, parc: j + am, j, am, tr: corr, saldo });
    }
    return rows;
  },

  // Taxa r (por período) em que o valor presente das parcelas iguala `liquido` (CET quando as parcelas incluem encargos).
  taxaInterna(liquido, parcelas) {
    if (liquido <= 0) return null;
    let lo = 0, hi = 1;
    for (let t = 0; t < 100; t++) {
      const mid = (lo + hi) / 2;
      const v = parcelas.reduce((s, p, k) => s + p / (1 + mid) ** (k + 1), 0);
      if (v > liquido) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  },

  // Valores de referência do imóvel (não são regra: a tela deixa editar). Frações ao mês.
  // MIP: reta entre os dois exemplos citados (R$ 65/mês aos 30 anos e R$ 190/mês aos 60, para R$ 360 mil).
  mipReferencia(idade) {
    const a = Math.min(Math.max(idade, 18), 80);
    const m30 = 65 / 360000, m60 = 190 / 360000;
    return Math.max(m30 + (m60 - m30) * (a - 30) / 30, 0);
  },

  // Renda bruta mínima para a parcela caber no limite (padrão 30%).
  rendaMinima: (parcela, limite = 0.30) => parcela / limite,

  // Financiamento completo. i, tr, mip, dfi: frações ao mês. mip incide sobre o saldo devedor, dfi sobre o valor do bem,
  // adm é R$/mês. Tarifas são pagas na contratação (fora do financiamento). Devolve null se não há o que financiar.
  financiar({ valor, entrada, n, i, tr = 0, sac = false, mip = 0, dfi = 0, adm = 0, tarifas = 0 }) {
    const P = valor - entrada;
    if (!(P > 0) || !(n > 0)) return null;
    const rows = this.cronograma(P, i, n, sac, tr);
    let saldoAnt = P;
    for (const r of rows) {
      r.seg = mip * saldoAnt + dfi * valor + adm;
      r.mes = r.parc + r.seg;
      saldoAnt = r.saldo;
    }
    const soma = campo => rows.reduce((s, r) => s + r[campo], 0);
    const totParc = soma("parc"), totSeg = soma("seg");
    return {
      P, n, rows, p1: rows[0].mes, pN: rows[n - 1].mes,
      juros: soma("j"), correcao: soma("tr"), seguros: totSeg, totParc,
      total: entrada + soma("mes") + tarifas,
      custo: soma("mes") + tarifas - P,
      cet: this.taxaInterna(P - tarifas, rows.map(r => r.mes)),
    };
  },
};
if (typeof module !== "undefined") module.exports = Calc;
