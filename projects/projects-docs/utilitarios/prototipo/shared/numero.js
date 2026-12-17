// Leitura de números digitados em pt-BR, sem DOM. Aceita vírgula ou ponto como decimal.
// Devolve NaN quando o texto não é um número (o chamador decide a mensagem de erro).
const Numero = {
  // `milhar`: um único ponto seguido de exatamente 3 dígitos ("1.200") vale separador de milhar.
  // Sem isso, "1.200" é 1,2; em medidas e preços unitários o ponto costuma ser decimal.
  ler(texto, milhar = false) {
    let s = String(texto).replace(/\s/g, "");
    if (!/^[-+]?[\d.,]*\d[\d.,]*$/.test(s)) return NaN;
    const sinal = s[0] === "-" ? -1 : 1;
    s = s.replace(/^[-+]/, "");
    const temV = s.includes(","), temP = s.includes(".");
    let n;
    if (temV && temP) {
      const dec = s.lastIndexOf(",") > s.lastIndexOf(".") ? "," : ".", mil = dec === "," ? "." : ",";
      const partes = s.split(dec);
      if (partes.length !== 2 || !/^\d+$/.test(partes[1]) || !new RegExp("^\\d{1,3}(\\" + mil + "\\d{3})+$").test(partes[0])) return NaN;
      n = partes[0].split(mil).join("") + "." + partes[1];
    } else if (temV) {
      const partes = s.split(",");
      if (partes.length !== 2) return NaN;
      n = (partes[0] || "0") + "." + (partes[1] || "0");
    } else if (temP) {
      const partes = s.split(".");
      if (partes.length > 2) {
        if (!/^\d{1,3}(\.\d{3})+$/.test(s)) return NaN;
        n = partes.join("");
      } else if (milhar && /^[1-9]\d{0,2}\.\d{3}$/.test(s)) n = partes.join("");
      else n = (partes[0] || "0") + "." + (partes[1] || "0");
    } else n = s;
    return sinal * Number(n);
  },
};
if (typeof module !== "undefined") module.exports = Numero;
