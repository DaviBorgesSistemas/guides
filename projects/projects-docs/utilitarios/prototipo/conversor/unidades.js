// Conversão de medidas, sem DOM. Cada unidade tem `fator` = quanto vale na unidade-base da categoria
// (comprimento: metro; massa: kg; volume: litro; área: m²; velocidade: m/s; tempo: segundo;
// energia: joule; pressão: pascal). Fatores definidos por lei/norma são exatos; os demais estão comentados.
// Temperatura não é linear: tem fórmulas próprias (via kelvin). Dados depende da base (1024 ou 1000).
const Unidades = {
  categorias: {
    comprimento: { nome: "Comprimento", base: "m", unidades: [
      { id: "mm", nome: "milímetro", simbolo: "mm", fator: 0.001 },
      { id: "cm", nome: "centímetro", simbolo: "cm", fator: 0.01 },
      { id: "m", nome: "metro", simbolo: "m", fator: 1 },
      { id: "km", nome: "quilômetro", simbolo: "km", fator: 1000 },
      { id: "pol", nome: "polegada", simbolo: "pol", fator: 0.0254 },      // exato (1959)
      { id: "pe", nome: "pé", simbolo: "pé", fator: 0.3048 },               // exato: 12 pol
      { id: "jd", nome: "jarda", simbolo: "jd", fator: 0.9144 },            // exato: 3 pés
      { id: "mi", nome: "milha", simbolo: "mi", fator: 1609.344 },          // exato: 5.280 pés
    ] },
    massa: { nome: "Massa", base: "kg", unidades: [
      { id: "mg", nome: "miligrama", simbolo: "mg", fator: 1e-6 },
      { id: "g", nome: "grama", simbolo: "g", fator: 0.001 },
      { id: "kg", nome: "quilograma", simbolo: "kg", fator: 1 },
      { id: "t", nome: "tonelada", simbolo: "t", fator: 1000 },
      { id: "oz", nome: "onça", simbolo: "oz", fator: 0.028349523125 },    // exato: 1/16 de libra
      { id: "lb", nome: "libra", simbolo: "lb", fator: 0.45359237 },        // exato (1959)
    ] },
    volume: { nome: "Volume", base: "L", unidades: [
      { id: "ml", nome: "mililitro", simbolo: "mL", fator: 0.001 },
      { id: "l", nome: "litro", simbolo: "L", fator: 1 },
      { id: "m3", nome: "metro cúbico", simbolo: "m³", fator: 1000 },
      { id: "galus", nome: "galão (EUA)", simbolo: "gal EUA", fator: 3.785411784 },   // exato: 231 pol³
      { id: "galuk", nome: "galão (imperial)", simbolo: "gal imp.", fator: 4.54609 }, // exato
    ] },
    area: { nome: "Área", base: "m²", unidades: [
      { id: "cm2", nome: "centímetro quadrado", simbolo: "cm²", fator: 0.0001 },
      { id: "m2", nome: "metro quadrado", simbolo: "m²", fator: 1 },
      { id: "ha", nome: "hectare", simbolo: "ha", fator: 10000 },
      { id: "km2", nome: "quilômetro quadrado", simbolo: "km²", fator: 1e6 },
      { id: "pe2", nome: "pé quadrado", simbolo: "pé²", fator: 0.09290304 },            // exato: 0,3048²
      { id: "acre", nome: "acre", simbolo: "acre", fator: 4046.8564224 },                // exato
      { id: "alqsp", nome: "alqueire paulista", simbolo: "alq. paulista", fator: 24200 }, // 2,42 ha
      { id: "alqmg", nome: "alqueire mineiro", simbolo: "alq. mineiro", fator: 48400 },   // 4,84 ha (também goiano)
    ] },
    velocidade: { nome: "Velocidade", base: "m/s", unidades: [
      { id: "ms", nome: "metro por segundo", simbolo: "m/s", fator: 1 },
      { id: "kmh", nome: "quilômetro por hora", simbolo: "km/h", fator: 1 / 3.6 },
      { id: "mph", nome: "milha por hora", simbolo: "mph", fator: 0.44704 },              // exato
      { id: "nos", nome: "nó", simbolo: "nó", fator: 1852 / 3600 },                         // milha náutica por hora
    ] },
    temperatura: { nome: "Temperatura", base: "K", unidades: [
      { id: "c", nome: "grau Celsius", simbolo: "°C" },
      { id: "f", nome: "grau Fahrenheit", simbolo: "°F" },
      { id: "k", nome: "kelvin", simbolo: "K" },
    ] },
    tempo: { nome: "Tempo", base: "s", unidades: [
      { id: "ms", nome: "milissegundo", simbolo: "ms", fator: 0.001 },
      { id: "s", nome: "segundo", simbolo: "s", fator: 1 },
      { id: "min", nome: "minuto", simbolo: "min", fator: 60 },
      { id: "h", nome: "hora", simbolo: "h", fator: 3600 },
      { id: "d", nome: "dia", simbolo: "dia", fator: 86400 },
      { id: "sem", nome: "semana", simbolo: "sem", fator: 604800 },
      { id: "mes", nome: "mês (médio, 30,4375 dias)", simbolo: "mês", fator: 2629800 },   // 365,25 d ÷ 12
      { id: "ano", nome: "ano (365,25 dias)", simbolo: "ano", fator: 31557600 },
    ] },
    dados: { nome: "Dados", base: "B", unidades: [
      { id: "bit", nome: "bit", simbolo: "bit", fator: 1 / 8 },
      { id: "B", nome: "byte", simbolo: "B", exp: 0 },
      { id: "KB", nome: "kilobyte", simbolo: "KB", exp: 1 },
      { id: "MB", nome: "megabyte", simbolo: "MB", exp: 2 },
      { id: "GB", nome: "gigabyte", simbolo: "GB", exp: 3 },
      { id: "TB", nome: "terabyte", simbolo: "TB", exp: 4 },
    ] },
    energia: { nome: "Energia", base: "J", unidades: [
      { id: "j", nome: "joule", simbolo: "J", fator: 1 },
      { id: "kj", nome: "quilojoule", simbolo: "kJ", fator: 1000 },
      { id: "cal", nome: "caloria", simbolo: "cal", fator: 4.184 },          // caloria termoquímica, exata
      { id: "kcal", nome: "quilocaloria", simbolo: "kcal", fator: 4184 },
      { id: "wh", nome: "watt-hora", simbolo: "Wh", fator: 3600 },
      { id: "kwh", nome: "quilowatt-hora", simbolo: "kWh", fator: 3.6e6 },
    ] },
    pressao: { nome: "Pressão", base: "Pa", unidades: [
      { id: "pa", nome: "pascal", simbolo: "Pa", fator: 1 },
      { id: "kpa", nome: "quilopascal", simbolo: "kPa", fator: 1000 },
      { id: "bar", nome: "bar", simbolo: "bar", fator: 100000 },
      { id: "atm", nome: "atmosfera", simbolo: "atm", fator: 101325 },        // exato
      { id: "psi", nome: "libra por polegada² (psi)", simbolo: "psi", fator: 0.45359237 * 9.80665 / 0.0254 ** 2 },
      { id: "mmhg", nome: "milímetro de mercúrio", simbolo: "mmHg", fator: 101325 / 760 }, // torr
    ] },
  },

  unidade(cat, id) {
    return this.categorias[cat].unidades.find(u => u.id === id);
  },

  // Fator da unidade na base da categoria. Dados: KB = base^1, MB = base^2... (base 1024 ou 1000).
  fator(cat, id, baseDados = 1024) {
    const u = this.unidade(cat, id);
    return u.exp === undefined ? u.fator : baseDados ** u.exp;
  },

  // Temperatura: tudo passa pelo kelvin.
  _aKelvin: { c: v => v + 273.15, f: v => (v - 32) * 5 / 9 + 273.15, k: v => v },
  _deKelvin: { c: k => k - 273.15, f: k => (k - 273.15) * 9 / 5 + 32, k: k => k },

  // Converte `valor` de `de` para `para`. Devolve null abaixo do zero absoluto (temperatura).
  converter(cat, de, para, valor, baseDados = 1024) {
    if (cat === "temperatura") {
      const k = this._aKelvin[de](valor);
      if (k < -1e-9) return null;
      return this._deKelvin[para](k);
    }
    return valor * this.fator(cat, de, baseDados) / this.fator(cat, para, baseDados);
  },

  // Até 10 algarismos significativos: some o ruído de ponto flutuante (0,30000000000000004 vira 0,3)
  // sem esconder resultados pequenos. Muito grande ou muito pequeno vai em notação científica.
  formatar(n) {
    if (n === null || !isFinite(n)) return "—";
    const a = Math.abs(n);
    if (Math.abs(a) < 1e-12) return "0";
    if (a >= 1e15 || a < 1e-9) return Number(n.toPrecision(7)).toExponential().replace(".", ",").replace("e", " × 10^").replace("^+", "^");
    return n.toLocaleString("pt-BR", { maximumSignificantDigits: 10, useGrouping: true });
  },
};
if (typeof module !== "undefined") module.exports = Unidades;
