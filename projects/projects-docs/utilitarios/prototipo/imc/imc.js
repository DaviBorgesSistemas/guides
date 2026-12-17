// IMC, sem DOM. Faixas da OMS para adultos. Triagem, não diagnóstico.
const Imc = {
  // Limites inferiores de cada faixa (IMC já arredondado a 1 casa, como é exibido).
  faixas: [
    { id: "abaixo", nome: "Abaixo do peso", de: 0 },
    { id: "normal", nome: "Peso normal", de: 18.5 },
    { id: "sobrepeso", nome: "Sobrepeso", de: 25 },
    { id: "ob1", nome: "Obesidade grau I", de: 30 },
    { id: "ob2", nome: "Obesidade grau II", de: 35 },
    { id: "ob3", nome: "Obesidade grau III", de: 40 },
  ],
  minNormal: 18.5,
  maxNormal: 24.9,

  // Altura digitada em metros ou centímetros, sem o usuário escolher: de 3 para cima é cm.
  // Devolve metros, ou null se estiver fora do plausível (0,5 a 2,5 m).
  altura(valor) {
    if (!(valor > 0)) return null;
    const m = valor >= 3 ? valor / 100 : valor;
    return m >= 0.5 && m <= 2.5 ? m : null;
  },

  calcular(pesoKg, alturaM) {
    if (!(pesoKg > 0) || !(alturaM > 0)) return null;
    return pesoKg / (alturaM * alturaM);
  },

  arredondar: v => Math.round(v * 10 + 1e-9) / 10,

  faixa(imc) {
    const v = this.arredondar(imc);
    return [...this.faixas].reverse().find(f => v >= f.de);
  },

  // Peso (kg) que dá IMC 18,5 e 24,9 para a altura.
  faixaSaudavel(alturaM) {
    return { min: this.minNormal * alturaM ** 2, max: this.maxNormal * alturaM ** 2 };
  },

  // Quanto falta para entrar na faixa: negativo = perder, positivo = ganhar, 0 = já está. Arredonda
  // para cima (0,1 kg) para que o valor realmente leve para dentro da faixa.
  quantoFalta(pesoKg, alturaM) {
    const { min, max } = this.faixaSaudavel(alturaM);
    const acima = v => Math.ceil(v * 10 - 1e-9) / 10;
    if (this.arredondar(this.calcular(pesoKg, alturaM)) >= 25) return -acima(pesoKg - max);
    if (this.arredondar(this.calcular(pesoKg, alturaM)) < 18.5) return acima(min - pesoKg);
    return 0;
  },

  // Quem usa faixas de adulto: 20 anos ou mais (ou idade não informada). Menores de 20 usam percentis.
  // Idoso (65+): as faixas diferem; 22 a 27 é só referência informativa.
  perfil(idade) {
    if (idade === null || idade === undefined) return "adulto";
    return idade < 20 ? "jovem" : idade >= 65 ? "idoso" : "adulto";
  },
  refIdoso: { min: 22, max: 27 },

  // Posição (0 a 1) na escala de 15 a 45 do medidor.
  posicao(imc) {
    return Math.min(1, Math.max(0, (imc - 15) / 30));
  },
};
if (typeof module !== "undefined") module.exports = Imc;
