// Regras do sorteio sem DOM. Depende de shared/aleatorio.js (global Aleatorio no navegador).
const A = typeof module !== "undefined" ? require("../shared/aleatorio.js") : Aleatorio;
const Sorteio = {
  LIMITE_NUM: 1e9, MAX_QTD: 1000, MAX_PESSOAS: 200,

  // Resultado: { numeros } ou { erro }. Entradas já convertidas em número (NaN = vazio/inválido).
  numeros({ min, max, qtd, repetir }, fonte) {
    if ([min, max, qtd].some(v => !Number.isInteger(v))) return { erro: "Use só números inteiros em mínimo, máximo e quantidade." };
    if (Math.abs(min) > this.LIMITE_NUM || Math.abs(max) > this.LIMITE_NUM) return { erro: "Use valores entre -1.000.000.000 e 1.000.000.000." };
    if (min >= max) return { erro: "O mínimo precisa ser menor que o máximo." };
    if (qtd < 1 || qtd > this.MAX_QTD) return { erro: `A quantidade vai de 1 a ${this.MAX_QTD}.` };
    const amplitude = max - min + 1;
    if (!repetir && qtd > amplitude) return { erro: `Sem repetição só dá para sortear até ${amplitude} números neste intervalo.` };
    const numeros = repetir ? Array.from({ length: qtd }, () => A.inteiro(min, max, fonte)) : A.distintos(min, max, qtd, fonte);
    return { numeros };
  },

  // Uma pessoa por linha; ignora linhas vazias e apara espaços. Nomes repetidos contam como pessoas diferentes.
  lista: texto => String(texto).split(/\r?\n/).map(s => s.trim()).filter(Boolean),

  nomes({ texto, qtd }, fonte) {
    const lista = this.lista(texto);
    if (!lista.length) return { erro: "Escreva os nomes, um por linha." };
    if (!Number.isInteger(qtd) || qtd < 1) return { erro: "Informe quantos vencedores." };
    if (qtd > lista.length) return { erro: `Você pediu ${qtd} vencedores, mas a lista tem só ${lista.length}.` };
    if (lista.length > 5000) return { erro: "A lista pode ter até 5.000 nomes." };
    return { vencedores: A.embaralhar(lista, fonte).slice(0, qtd) };
  },

  // Derangement: ninguém tira a si mesmo. Embaralha e refaz se alguém ficar no lugar
  // (em média 2,7 tentativas), o que mantém todos os arranjos válidos igualmente prováveis.
  derangimento(n, fonte) {
    if (n < 2) throw new RangeError("precisa de ao menos 2");
    const base = Array.from({ length: n }, (_, i) => i);
    for (;;) {
      const p = A.embaralhar(base, fonte);
      if (p.every((v, i) => v !== i)) return p;
    }
  },

  amigoSecreto({ texto }, fonte) {
    const lista = this.lista(texto);
    if (lista.length < 2) return { erro: "O amigo secreto precisa de pelo menos 2 pessoas." };
    if (lista.length > this.MAX_PESSOAS) return { erro: `O limite é ${this.MAX_PESSOAS} pessoas.` };
    const p = this.derangimento(lista.length, fonte);
    return { pares: lista.map((de, i) => ({ de, para: lista[p[i]] })) };
  },
};
if (typeof module !== "undefined") module.exports = Sorteio;
