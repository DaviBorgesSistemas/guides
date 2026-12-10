// Mesma chave do AutoFin, para o tema acompanhar o usuário entre as páginas.
(function () {
  var raiz = document.documentElement, t = null;
  try { t = localStorage.getItem("carro_theme"); } catch (e) {}
  if (t !== "light" && t !== "dark") t = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  raiz.setAttribute("data-theme", t);
  window.trocarTema = function () {
    t = t === "dark" ? "light" : "dark";
    raiz.setAttribute("data-theme", t);
    try { localStorage.setItem("carro_theme", t); } catch (e) {}
  };
})();
