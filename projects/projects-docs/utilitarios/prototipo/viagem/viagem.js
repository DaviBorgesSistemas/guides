// Custo de combustível da viagem, sem DOM. Valores em reais, km e litros; o arredondamento é só na exibição.
const Viagem = {
  // Devolve null se algum dado obrigatório for inválido (distância, consumo e preço > 0; pessoas inteiro >= 1; pedágio >= 0).
  calcular({ km, consumo, preco, idaVolta = false, pessoas = 1, pedagio = 0 }) {
    if (!(km > 0) || !(consumo > 0) || !(preco > 0) || !(pedagio >= 0)) return null;
    if (!Number.isInteger(pessoas) || pessoas < 1) return null;
    const kmTotal = idaVolta ? km * 2 : km;
    const litros = kmTotal / consumo;
    const combustivel = litros * preco;
    const total = combustivel + pedagio;
    return { kmTotal, litros, combustivel, pedagio, total, porPessoa: total / pessoas, porKm: total / kmTotal };
  },

  // Gasolina x etanol na mesma viagem. Cada opção: { consumo, preco }. Empate se a diferença é menor que 1 centavo.
  comparar({ km, idaVolta = false, gasolina, etanol, pessoas = 1, pedagio = 0 }) {
    const g = this.calcular({ km, idaVolta, pessoas, pedagio, ...gasolina });
    const e = this.calcular({ km, idaVolta, pessoas, pedagio, ...etanol });
    if (!g || !e) return null;
    const dif = Math.abs(g.combustivel - e.combustivel);
    const melhor = dif < 0.005 ? "empate" : g.combustivel < e.combustivel ? "gasolina" : "etanol";
    return { gasolina: g, etanol: e, melhor, economia: melhor === "empate" ? 0 : dif };
  },
};
if (typeof module !== "undefined") module.exports = Viagem;
