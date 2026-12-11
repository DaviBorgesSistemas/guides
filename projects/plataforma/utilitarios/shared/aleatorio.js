// Sorteio seguro (sem DOM), compartilhado por sorteio e dado.
// Usa crypto.getRandomValues e rejeita a faixa final que causaria viés de módulo (2^32 % n).
const Aleatorio = {
  uint32() {
    return globalThis.crypto.getRandomValues(new Uint32Array(1))[0];
  },

  // Inteiro uniforme em [0, n), 1 <= n <= 2^32. `fonte` devolve uint32 (injetável nos testes).
  abaixo(n, fonte = this.uint32) {
    if (!Number.isInteger(n) || n < 1 || n > 2 ** 32) throw new RangeError("n fora de 1..2^32");
    const limite = 2 ** 32 - (2 ** 32 % n);
    let x;
    do x = fonte(); while (x >= limite);
    return x % n;
  },

  // Inteiro uniforme em [min, max], ambos inclusos.
  inteiro(min, max, fonte) {
    return min + this.abaixo(max - min + 1, fonte);
  },

  // Fisher-Yates; devolve cópia.
  embaralhar(lista, fonte) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = this.abaixo(i + 1, fonte);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },

  // `qtd` inteiros distintos de [min, max] (Fisher-Yates esparso: não aloca o intervalo todo).
  distintos(min, max, qtd, fonte) {
    const n = max - min + 1;
    if (qtd > n) throw new RangeError("qtd maior que o intervalo");
    const troca = new Map(), saida = [];
    for (let i = 0; i < qtd; i++) {
      const j = i + this.abaixo(n - i, fonte);
      saida.push(min + (troca.has(j) ? troca.get(j) : j));
      troca.set(j, troca.has(i) ? troca.get(i) : i);
    }
    return saida;
  },

  // Rolagem de dados: `qtd` dados de `lados` faces e modificador `mod`.
  rolar(qtd, lados, mod = 0, fonte) {
    const dados = Array.from({ length: qtd }, () => this.inteiro(1, lados, fonte));
    const soma = dados.reduce((a, b) => a + b, 0);
    return { dados, soma, mod, total: soma + mod };
  },
};
if (typeof module !== "undefined") module.exports = Aleatorio;
