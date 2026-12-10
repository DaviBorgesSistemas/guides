// Movimento comum: cascata de entrada, revelação ao rolar, contagem de números e barras que crescem.
// Não calcula nada: só anima o que a página já escreveu no DOM.
(function () {
  var raiz = document.documentElement;
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var vistos = {};

  // Troca de tema com transição suave (a classe sai logo depois para não pesar no resto).
  new MutationObserver(function () {
    if (RM) return;
    raiz.classList.add("tt");
    clearTimeout(raiz._tt);
    raiz._tt = setTimeout(function () { raiz.classList.remove("tt"); }, 450);
  }).observe(raiz, { attributes: true, attributeFilter: ["data-theme"] });

  function analisar(t) {
    var m = t.match(/^(\D*?)(\d[\d.]*(?:,\d+)?)([\s\S]*)$/);
    if (!m) return null;
    var n = parseFloat(m[2].replace(/\./g, "").replace(",", "."));
    return isFinite(n) ? { pre: m[1], dec: (m[2].split(",")[1] || "").length, n: n, suf: m[3] } : null;
  }

  // Conta do valor anterior (ou de zero) até o novo, na mesma posição.
  function contar(el, chave) {
    var no = el.firstChild;
    if (!no || no.nodeType !== 3) return;
    var m = analisar(no.nodeValue);
    if (!m) return;
    var de = vistos[chave] === undefined ? 0 : vistos[chave];
    vistos[chave] = m.n;
    if (RM || de === m.n) return;
    var t0 = performance.now();
    (function passo(agora) {
      var p = Math.min(1, (agora - t0) / 650), v = de + (m.n - de) * (1 - Math.pow(1 - p, 3));
      no.nodeValue = m.pre + v.toLocaleString("pt-BR", { minimumFractionDigits: m.dec, maximumFractionDigits: m.dec }) + m.suf;
      if (p < 1) requestAnimationFrame(passo);
    })(t0);
  }

  // Barra (largura) ou coluna (altura) cresce do tamanho anterior ao novo; o alvo vem do style inline.
  function crescer(el, prop, chave) {
    var alvo = el.style[prop];
    var de = vistos[chave] === undefined ? "0%" : vistos[chave];
    vistos[chave] = alvo;
    if (RM || de === alvo) return;
    el.style[prop] = de;
    void el.offsetWidth;
    el.style.transition = prop + " .7s cubic-bezier(.22,1,.36,1)";
    el.style[prop] = alvo;
  }

  function varrer(raiz0, id, o) {
    [["num", contar], ["w", function (e, k) { crescer(e, "width", k); }], ["h", function (e, k) { crescer(e, "height", k); }]].forEach(function (par) {
      if (!o[par[0]]) return;
      raiz0.querySelectorAll(o[par[0]]).forEach(function (el, i) {
        if (el._mv) return;
        el._mv = 1;
        par[1](el, id + par[0] + i);
      });
    });
  }

  // Observa um contêiner: todo elemento novo que casar com os seletores anima ao entrar.
  // opts: { num: números, w: barras de largura, h: colunas de altura }
  function watch(sel, opts) {
    var el = document.querySelector(sel);
    if (!el) return;
    var go = function () { varrer(el, sel, opts); };
    new MutationObserver(go).observe(el, { childList: true, subtree: true });
    go();
  }

  // Entrada em cascata dos filhos diretos.
  function cascata(sel) {
    document.querySelectorAll(sel).forEach(function (pai) {
      Array.prototype.forEach.call(pai.children, function (f, i) { f.style.setProperty("--i", Math.min(i, 10)); });
      pai.classList.add("casc");
    });
  }

  // Revela ao entrar na tela; o que já está visível ao carregar aparece direto.
  function revelar(sel) {
    var itens = document.querySelectorAll(sel);
    if (RM || !("IntersectionObserver" in window)) return;
    raiz.classList.add("rv-on");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    itens.forEach(function (e) { e.classList.add("rv"); io.observe(e); });
  }

  window.Motion = { watch: watch, cascata: cascata, revelar: revelar };
})();
