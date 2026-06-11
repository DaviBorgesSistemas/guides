// =============================================
//  SIDEBAR — auto-active + hamburger
// =============================================
(function () {
  const sidebar   = document.getElementById('sidebar');
  const overlay   = document.getElementById('overlay');
  const hamburger = document.getElementById('hamburger');

  // Mark current page active
  const file = location.pathname.split('/').pop().replace('.html', '') || 'velocidade';
  document.querySelectorAll('.nav-item[data-page]').forEach(a => {
    if (a.dataset.page === file) a.classList.add('active');
  });

  function close() {
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
  }

  hamburger.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('show');
  });
  overlay.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();

// =============================================
//  TABS — generic handler for any page
// =============================================
document.querySelectorAll('.tabs').forEach(nav => {
  nav.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      nav.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
      const wrap = nav.closest('.page') || document;
      wrap.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      wrap.querySelector('#tab-' + btn.dataset.tab)?.classList.add('active');
    });
  });
});

// =============================================
//  RADIO BUTTONS — generic handler
// =============================================
document.querySelectorAll('.radio-group').forEach(group => {
  group.querySelectorAll('.radio-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      group.querySelectorAll('.radio-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
});

// =============================================
//  SHARED HELPERS (exportados globalmente)
// =============================================
function fmt(n, dec = 2) {
  if (isNaN(n) || !isFinite(n)) return '—';
  return Number(n.toFixed(dec)).toLocaleString('pt-BR');
}

function fmtSeg(totalSeg) {
  const h = Math.floor(totalSeg / 3600);
  const m = Math.floor((totalSeg % 3600) / 60);
  const s = Math.floor(totalSeg % 60);
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function paceStr(paceMin) {
  const min = Math.floor(paceMin);
  const seg = Math.round((paceMin - min) * 60);
  return `${min}'${String(seg).padStart(2,'0')}"`;
}

function toKm(v, unit) {
  if (unit === 'km') return v;
  if (unit === 'm')  return v / 1000;
  if (unit === 'mi') return v * 1.60934;
  return v;
}

function showErro(containerId, msg) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.hidden = false;
  el.className = 'erro-box';
  el.innerHTML = msg;
}

function showResultado(containerId, html) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.hidden = false;
  el.className = 'resultado';
  el.innerHTML = html;
}
