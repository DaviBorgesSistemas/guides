// Movimento do protótipo: revelar ao rolar e contadores dos indicadores. Sem dependências; respeita prefers-reduced-motion.
(() => {
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Revelar ao rolar: marca os blocos da landing e mostra quando entram na tela.
  const alvos = '.bloco-cabeca, .servico, .patologias li, .medidor, .passos li, .prova-texto, .folha-demo, .equipe li, .escritorio > *, .contato-dentro > *, .faixa-cta-dentro, .rodape-dentro > *, .credenciais li, .publico-dentro';
  const itens = [...document.querySelectorAll(alvos)];
  if (itens.length && !reduz && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('vis');
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -8% 0px' });
    itens.forEach(el => {
      const irmaos = [...el.parentElement.children].filter(f => f.matches(alvos));
      el.style.setProperty('--d', Math.min(irmaos.indexOf(el), 5));
      el.classList.add('rv');
      io.observe(el);
    });
  }

  // Contadores: o primeiro número do texto (ex.: "R$ 12.500") sobe de zero.
  function contar(el) {
    const m = el.textContent.match(/\d[\d.]*(?:,\d+)?/);
    if (!m || reduz) return;
    const alvo = parseFloat(m[0].replace(/\./g, '').replace(',', '.'));
    const casas = (m[0].split(',')[1] || '').length;
    const [antes, depois] = el.textContent.split(m[0]);
    const final = el.textContent;
    const t0 = performance.now(), dur = 900;
    const passo = t => {
      const k = Math.min((t - t0) / dur, 1), v = alvo * (1 - Math.pow(1 - k, 4));
      el.textContent = k === 1 ? final : antes + v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }) + depois;
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
  const rodarContadores = raiz => raiz.querySelectorAll('.numero b').forEach(contar);
  const vista = document.getElementById('principal');
  if (vista) {
    new MutationObserver(() => rodarContadores(vista)).observe(vista, { childList: true });
    rodarContadores(vista);
  }
})();
