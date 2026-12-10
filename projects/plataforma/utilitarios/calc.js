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
};
if (typeof module !== "undefined") module.exports = Calc;
