/* NFC Lab — troca de tema (Radiance é o padrão).
   Carregado no <head> de nfc-lab / storybook / design-system.
   - persiste a escolha em localStorage (chave nfclab-theme) e aceita ?theme=<id>
   - define <html data-theme="..."> antes da primeira pintura e injeta as fontes do tema
   - storybook e design-system ganham um seletor flutuante; no app a troca fica em Configurações */
(function () {
  var KEY = 'nfclab-theme';
  var FONTS = {
    "radiance": "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap",
    "folio": "https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap",
    "mindora": "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=DM+Sans:opsz,wght@9..40,400;500;600;700&family=DM+Mono:wght@400;500&display=swap",
    "monoblock": "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap",
    "tala": "https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&family=DM+Mono:wght@400;500&display=swap",
    "verdant": "https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap",
    "tidal": "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600;700&display=swap",
    "dusk": "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap",
    "nebula": "https://fonts.googleapis.com/css2?family=Quicksand:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap",
    "zenith": "https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600&family=Inter:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap"
  };
  var LIST = [
    { id: 'radiance',  name: 'Precision Radiance', desc: 'Vidro translúcido, azul royal e violeta. Tema padrão.', sw: ['#fbf8ff', '#4169e1', '#6c63ff', '#161b2d'] },
    { id: 'folio',     name: 'Folio',     desc: 'Editorial de papel: creme, coral e carvão, tipografia Jost.',  sw: ['#f1e9df', '#e8604c', '#474545', '#3d3b3b'] },
    { id: 'mindora',   name: 'Mindora',   desc: 'Calmo e orgânico: verde sálvia com acento rosé.',              sw: ['#f1f5f4', '#5e8b7e', '#c07482', '#2f3e46'] },
    { id: 'monoblock', name: 'Monoblock', desc: 'Preto e branco de alto contraste, contornos sólidos.',         sw: ['#ffffff', '#000000', '#888888', '#000000'] },
    { id: 'tala',      name: 'Tala',      desc: 'Areia quente com teal profundo e toques de pêssego.',          sw: ['#f8f1e4', '#2a8c8c', '#fde3d8', '#1d4e57'] },
    { id: 'zenith',    name: 'Zenith',    desc: 'Índigo vibrante sobre lavanda, com títulos condensados.',      sw: ['#f5f4fb', '#6c5ce7', '#8e86e0', '#2a2b40'] },
    { id: 'verdant',   name: 'Verdant',   desc: 'Verde-menta fresco com pêssego, vidro suave e cantos bem arredondados.', sw: ['#eaf6f0', '#23a37a', '#f2a07b', '#12372e'] },
    { id: 'tidal', name: 'Tidal', desc: 'Azul naval profundo com ciano elétrico, vidro frio e tipografia IBM Plex.', sw: ['#eaf2fc','#294cad','#3fcfda','#0f1a34'] },
    { id: 'dusk', name: 'Dusk', desc: 'Roxo profundo com areia quente, tema escuro de relevo suave.', sw: ['#362d5c','#f2c17d','#b99af2','#f4ebdd'] },
    { id: 'nebula', name: 'Nebula', desc: 'Índigo noturno com rosa e magenta neon, tema escuro.', sw: ['#1f1d3a','#ff5fa2','#a770ff','#f2edff'] }
  ];
  var DEFAULT = 'radiance';
  var doc = document.documentElement;

  function valid(id) { for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return true; return false; }
  function read() {
    var q = /[?&]theme=([\w-]+)/.exec(location.search);
    if (q && valid(q[1])) { try { localStorage.setItem(KEY, q[1]); } catch (e) {} return q[1]; }
    try { var s = localStorage.getItem(KEY); if (valid(s)) return s; } catch (e) {}
    return DEFAULT;
  }
  function meta(id) { for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i]; return LIST[0]; }
  function loadFont(id) {
    if (!FONTS[id] || document.querySelector('link[data-font="' + id + '"]')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = FONTS[id]; l.setAttribute('data-font', id);
    document.head.appendChild(l);
  }
  function retitle(id) {
    var t = document.title;
    for (var i = 0; i < LIST.length; i++) {
      var n = LIST[i].id === 'radiance' ? 'Precision Radiance' : LIST[i].name;
      if (t.indexOf(n) !== -1) { t = t.replace(n, meta(id).name); break; }
    }
    document.title = t;
  }

  var T = window.NFCTheme = {
    list: LIST,
    current: read(),
    meta: meta,
    reloadOnChange: false,
    set: function (id) {
      if (!valid(id) || id === T.current) return;
      T.current = id;
      try { localStorage.setItem(KEY, id); } catch (e) {}
      if (T.reloadOnChange) { location.reload(); return; }
      doc.setAttribute('data-theme', id);
      loadFont(id); retitle(id);
      document.dispatchEvent(new CustomEvent('themechange', { detail: id }));
    }
  };
  doc.setAttribute('data-theme', T.current);
  loadFont(T.current);

  // ── seletor flutuante (storybook / design-system) ──
  function fab() {
    var m = document.querySelector('meta[name="nfc-page"]');
    var page = m && m.content;
    retitle(T.current);
    if (page === 'app') return;
    if (page === 'story') T.reloadOnChange = true;
    var css = document.createElement('style');
    css.textContent =
      '.nt-fab{position:fixed;right:16px;bottom:16px;z-index:99999;font:600 13px/1.2 system-ui,sans-serif;color:#161b2d}' +
      '.nt-btn{display:flex;align-items:center;gap:8px;padding:9px 14px 9px 10px;border-radius:99px;border:1px solid rgba(0,0,0,.18);background:#fff;color:#161b2d;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.18);font:inherit}' +
      '.nt-dots{display:flex}.nt-dots i{width:14px;height:14px;border-radius:50%;border:1.5px solid #fff;margin-left:-5px;box-shadow:0 0 0 1px rgba(0,0,0,.15)}.nt-dots i:first-child{margin-left:0}' +
      '.nt-menu{position:absolute;right:0;bottom:calc(100% + 8px);width:268px;padding:6px;border-radius:14px;background:#fff;border:1px solid rgba(0,0,0,.15);box-shadow:0 16px 48px rgba(0,0,0,.28);display:none}' +
      '.nt-fab.open .nt-menu{display:block}' +
      '.nt-item{display:flex;align-items:center;gap:10px;width:100%;padding:8px 10px;border:0;border-radius:10px;background:transparent;cursor:pointer;text-align:left;color:#161b2d;font:inherit}' +
      '.nt-item:hover{background:rgba(0,0,0,.06)}.nt-item.on{background:rgba(0,0,0,.09)}' +
      '.nt-item small{display:block;font-weight:500;font-size:11px;opacity:.65;margin-top:2px}' +
      '.nt-chk{margin-left:auto;font-size:15px;opacity:0}.nt-item.on .nt-chk{opacity:1}';
    document.head.appendChild(css);
    var box = document.createElement('div');
    box.className = 'nt-fab';
    function dots(t) { return '<span class="nt-dots">' + t.sw.slice(0, 3).map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</span>'; }
    function render() {
      box.innerHTML =
        '<div class="nt-menu">' + LIST.map(function (t) {
          return '<button class="nt-item' + (t.id === T.current ? ' on' : '') + '" data-id="' + t.id + '">' + dots(t) +
            '<span>' + t.name + '<small>' + t.desc + '</small></span><span class="nt-chk">✓</span></button>';
        }).join('') + '</div>' +
        '<button class="nt-btn" aria-haspopup="true">' + dots(meta(T.current)) + 'Tema: ' + meta(T.current).name + '</button>';
    }
    render();
    box.addEventListener('click', function (e) {
      var it = e.target.closest('.nt-item');
      if (it) { T.set(it.getAttribute('data-id')); box.classList.remove('open'); render(); return; }
      if (e.target.closest('.nt-btn')) box.classList.toggle('open');
    });
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) box.classList.remove('open'); });
    document.body.appendChild(box);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fab); else fab();
})();
