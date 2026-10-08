
// ── settings (injetado pelo build-todos) ─────────────────
// Esquema de opções → tela. Cada opção é salva em localStorage; as que têm efeito no app são ligadas abaixo
// (em "ligações") envolvendo as funções globais do protótipo. Opções sem ligação levam stub:true ("protótipo").
(function () {
  var T = /*__THEMES__*/{};
  var KEY = 'nfclab-settings';
  var _st = window.setTimeout.bind(window), _rand = Math.random.bind(Math);

  var DEF = {
    theme: 'radiance', themeMode: 'manual', themeLight: 'radiance', themeDark: 'dusk', darkFrom: '19:00', darkTo: '06:00',
    textSize: '100', density: 'n', radius: 'n', fontMode: 'theme', iconFill: false, reduceMotion: false, statusBar: true, splash: true,
    readOnly: false, haptics: true, sound: false, autoSave: true, confirmErase: true, autoExec: false, contRead: false, onRead: 'show',
    writeType: 'json', payloadFormat: 'auto', readTimeout: '15',
    histLimit: '100', histFilter: 'todos', histRetention: 'forever',
    bleScan: '2.2', minRssi: '-100', knownOnly: false, favDevice: '', bleAuto: true,
    espHost: '192.168.0.42', espPort: '80', httpTimeout: '5', pingEvery: '15', keepAwake: false,
    sbUrl: 'xyzabc.supabase.co', sbKey: '', sbEnv: 'prod', wifiOnly: false, retryQueue: true, showSteps: true,
    paper: '58', rcptLogo: true, rcptDate: true, autoPrint: false, copies: '1',
    sensorEvery: '700', samples: '24', tempUnit: 'c', pressUnit: 'hpa', accelUnit: 'ms2', battAlert: true, battPct: '20',
    simSpeed: '1', errRate: '0', hideSim: false, fixedSeed: false,
    toastMs: '2400', devMode: false
  };
  var S = {};

  /* ───────── esquema ───────── */
  var THEME_OPTS = Object.keys(T).map(function (id) { return [id, T[id].name]; });
  var BLE_NAMES = (window.devicePool || []).map(function (d) { return [d.name, d.name]; });
  var HIST_FILTERS = [['todos', 'Todos'], ['nfc', 'NFC'], ['ble', 'BLE'], ['api', 'API'], ['print', 'Impressão'], ['native', 'Nativo'], ['wifi', 'Wi-Fi'], ['err', 'Erros']];
  var WRITE_TYPES = [['text', 'Texto'], ['url_https', 'URL HTTPS'], ['url_http', 'URL HTTP'], ['json', 'JSON'], ['wifi', 'Wi-Fi']];
  var notManual = function () { return S.themeMode !== 'manual'; };

  var SCHEMA = [
    { group: 'Aparência', items: [
      { t: 'themes', label: 'Tema', icon: 'palette', showIf: function () { return S.themeMode === 'manual'; } },
      { t: 'seg', k: 'themeMode', label: 'Modo do tema', desc: 'Manual, igual ao sistema ou por horário', opts: [['manual', 'Manual'], ['system', 'Sistema'], ['schedule', 'Horário']] },
      { t: 'select', k: 'themeLight', label: 'Tema claro', opts: THEME_OPTS, showIf: notManual },
      { t: 'select', k: 'themeDark', label: 'Tema escuro', opts: THEME_OPTS, showIf: notManual },
      { t: 'time', k: 'darkFrom', label: 'Escuro a partir de', showIf: function () { return S.themeMode === 'schedule'; } },
      { t: 'time', k: 'darkTo', label: 'Escuro até', showIf: function () { return S.themeMode === 'schedule'; } },
      { t: 'seg', k: 'textSize', label: 'Tamanho do texto', desc: 'Amplia ou reduz o conteúdo das telas', opts: [['90', 'P'], ['100', 'M'], ['112', 'G']] },
      { t: 'seg', k: 'density', label: 'Densidade', desc: 'Espaço interno de cartões e listas', opts: [['c', 'Compacta'], ['n', 'Normal'], ['s', 'Ampla']] },
      { t: 'seg', k: 'radius', label: 'Arredondamento', desc: 'Cantos de cartões e botões', opts: [['r', 'Reto'], ['n', 'Normal'], ['p', 'Pílula']] },
      { t: 'seg', k: 'fontMode', label: 'Fonte', desc: 'Usa a do tema, monoespaçada ou a do sistema', opts: [['theme', 'Tema'], ['mono', 'Mono'], ['system', 'Sistema']] },
      { t: 'switch', k: 'iconFill', label: 'Ícones preenchidos', desc: 'Troca os ícones de contorno por preenchidos' },
      { t: 'switch', k: 'reduceMotion', label: 'Reduzir animações', desc: 'Remove transições entre telas e componentes' },
      { t: 'switch', k: 'statusBar', label: 'Mostrar barra de status', desc: 'Relógio e sinal no topo do app' },
      { t: 'switch', k: 'splash', label: 'Tela de abertura', desc: 'Mostra a splash ao abrir o app' }
    ] },
    { group: 'NFC e Actions', items: [
      { t: 'switch', k: 'readOnly', label: 'Modo seguro (somente leitura)', desc: 'Bloqueia gravar e apagar tags' },
      { t: 'switch', k: 'haptics', label: 'Vibrar ao ler tag', desc: 'Feedback tátil em leitura e gravação (se o aparelho suportar)' },
      { t: 'switch', k: 'sound', label: 'Som de confirmação', desc: 'Bipe ao concluir leitura ou gravação' },
      { t: 'switch', k: 'autoSave', label: 'Salvar leituras no histórico', desc: 'Guarda cada tag lida automaticamente' },
      { t: 'switch', k: 'confirmErase', label: 'Confirmar antes de apagar', desc: 'Pede confirmação para apagar uma tag' },
      { t: 'switch', k: 'autoExec', label: 'Executar actions sem confirmar', desc: 'Pula o aviso antes de rodar uma action' },
      { t: 'switch', k: 'contRead', label: 'Leitura contínua', desc: 'Começa outra leitura logo após cada tag' },
      { t: 'select', k: 'onRead', label: 'Ao ler uma tag', opts: [['show', 'Só mostrar o resultado'], ['toast', 'Mostrar também um aviso'], ['hist', 'Abrir o Histórico']] },
      { t: 'select', k: 'writeType', label: 'Tipo de escrita padrão', opts: WRITE_TYPES },
      { t: 'select', k: 'payloadFormat', label: 'Formato do payload lido', opts: [['auto', 'Automático'], ['hex', 'Hexadecimal'], ['ascii', 'ASCII']] },
      { t: 'select', k: 'readTimeout', label: 'Tempo limite de leitura', stub: true, opts: [['10', '10 segundos'], ['15', '15 segundos'], ['30', '30 segundos'], ['60', '60 segundos']] }
    ] },
    { group: 'Histórico', items: [
      { t: 'select', k: 'histLimit', label: 'Limite de eventos', opts: [['10', '10'], ['25', '25'], ['50', '50'], ['100', '100'], ['9999', 'Sem limite']] },
      { t: 'select', k: 'histFilter', label: 'Filtro ao abrir', opts: HIST_FILTERS },
      { t: 'select', k: 'histRetention', label: 'Retenção', stub: true, opts: [['7', '7 dias'], ['30', '30 dias'], ['forever', 'Para sempre']] },
      { t: 'action', id: 'exp-csv', label: 'Exportar histórico (CSV)', icon: 'table_view' },
      { t: 'action', id: 'exp-json', label: 'Exportar histórico (JSON)', icon: 'data_object' },
      { t: 'action', id: 'clr-hist', label: 'Limpar histórico', icon: 'delete', danger: true, confirm: true }
    ] },
    { group: 'Bluetooth e Wi-Fi', items: [
      { t: 'select', k: 'bleScan', label: 'Duração da busca BLE', opts: [['1', '1 segundo'], ['2.2', '2,2 segundos'], ['5', '5 segundos'], ['10', '10 segundos']] },
      { t: 'select', k: 'minRssi', label: 'Sinal mínimo (RSSI)', desc: 'Esconde aparelhos mais fracos que isso', opts: [['-100', 'Todos'], ['-80', '-80 dBm'], ['-70', '-70 dBm'], ['-60', '-60 dBm']] },
      { t: 'switch', k: 'knownOnly', label: 'Só aparelhos conhecidos', desc: 'Esconde dispositivos sem nome (UNKNOWN_DEV)' },
      { t: 'select', k: 'favDevice', label: 'Aparelho favorito', opts: [['', 'Nenhum']].concat(BLE_NAMES) },
      { t: 'switch', k: 'bleAuto', label: 'Conectar ao favorito automaticamente', desc: 'Ao fim de cada busca, conecta se ele aparecer' },
      { t: 'text', k: 'espHost', label: 'ESP32 · endereço', ph: '192.168.0.42' },
      { t: 'text', k: 'espPort', label: 'ESP32 · porta', ph: '80' },
      { t: 'select', k: 'httpTimeout', label: 'Tempo limite HTTP', stub: true, opts: [['3', '3 segundos'], ['5', '5 segundos'], ['10', '10 segundos']] },
      { t: 'select', k: 'pingEvery', label: 'Checar conexão a cada', stub: true, opts: [['5', '5 segundos'], ['15', '15 segundos'], ['60', '60 segundos']] },
      { t: 'switch', k: 'keepAwake', label: 'Manter tela ligada', desc: 'Evita apagar a tela (usa a Wake Lock do navegador)' }
    ] },
    { group: 'Backend (Supabase)', items: [
      { t: 'text', k: 'sbUrl', label: 'URL do projeto', ph: 'xyzabc.supabase.co' },
      { t: 'text', k: 'sbKey', label: 'Chave anônima (anon key)', ph: 'eyJhbGciOi…', secret: true, stub: true },
      { t: 'seg', k: 'sbEnv', label: 'Ambiente', opts: [['dev', 'Dev'], ['stg', 'Stg'], ['prod', 'Prod']] },
      { t: 'switch', k: 'wifiOnly', label: 'Sincronizar só no Wi-Fi', desc: 'Bloqueia consultas em dados móveis' },
      { t: 'switch', k: 'retryQueue', label: 'Reenviar eventos que falharam', desc: 'Mantém uma fila e tenta de novo', stub: true },
      { t: 'switch', k: 'showSteps', label: 'Mostrar passo a passo', desc: 'Exibe as etapas do fluxo NFC → Backend' }
    ] },
    { group: 'Impressora térmica', items: [
      { t: 'seg', k: 'paper', label: 'Largura do papel', opts: [['58', '58 mm'], ['80', '80 mm']] },
      { t: 'switch', k: 'rcptLogo', label: 'Logo no cabeçalho', desc: 'Imprime a marca NFC Lab no topo' },
      { t: 'switch', k: 'rcptDate', label: 'Data e hora no cabeçalho' },
      { t: 'seg', k: 'copies', label: 'Vias', opts: [['1', '1'], ['2', '2'], ['3', '3']] },
      { t: 'switch', k: 'autoPrint', label: 'Imprimir automaticamente', desc: 'Envia o comprovante após ler ou gravar', stub: true }
    ] },
    { group: 'Sensores', items: [
      { t: 'select', k: 'sensorEvery', label: 'Intervalo de amostragem', opts: [['350', 'Rápido (350 ms)'], ['700', 'Normal (700 ms)'], ['1400', 'Lento (1,4 s)'], ['2800', 'Muito lento (2,8 s)']] },
      { t: 'select', k: 'samples', label: 'Amostras no gráfico', opts: [['12', '12'], ['24', '24'], ['48', '48'], ['96', '96']] },
      { t: 'seg', k: 'tempUnit', label: 'Temperatura', desc: 'Nas leituras de sensores BLE do histórico', opts: [['c', '°C'], ['f', '°F']] },
      { t: 'seg', k: 'pressUnit', label: 'Pressão', opts: [['hpa', 'hPa'], ['mmhg', 'mmHg'], ['inhg', 'inHg']] },
      { t: 'seg', k: 'accelUnit', label: 'Aceleração', opts: [['ms2', 'm/s²'], ['g', 'g']] },
      { t: 'switch', k: 'battAlert', label: 'Alerta de bateria baixa' },
      { t: 'select', k: 'battPct', label: 'Alertar abaixo de', opts: [['10', '10%'], ['20', '20%'], ['30', '30%'], ['50', '50%']], showIf: function () { return S.battAlert; } }
    ] },
    { group: 'Simulador', items: [
      { t: 'select', k: 'simSpeed', label: 'Velocidade das simulações', desc: 'Escala os atrasos de leitura, busca e consultas', opts: [['0.5', 'Rápida'], ['1', 'Normal'], ['2', 'Lenta'], ['4', 'Muito lenta']] },
      { t: 'select', k: 'errRate', label: 'Chance de erro aleatório', desc: 'Em leituras e gravações NFC', opts: [['0', 'Nunca'], ['10', '10%'], ['25', '25%'], ['50', '50%']] },
      { t: 'switch', k: 'hideSim', label: 'Esconder botões de simulação', desc: 'Deixa as telas com cara de produto' },
      { t: 'switch', k: 'fixedSeed', label: 'Resultados repetíveis', desc: 'Fixa a semente dos valores aleatórios' }
    ] },
    { group: 'Avisos e desenvolvedor', items: [
      { t: 'select', k: 'toastMs', label: 'Duração dos avisos', opts: [['1500', '1,5 s'], ['2400', '2,4 s'], ['4000', '4 s'], ['6000', '6 s']] },
      { t: 'switch', k: 'devMode', label: 'Modo desenvolvedor', desc: 'Mostra um log de avisos, telas e eventos sobre o app' }
    ] },
    { group: 'Dados', items: [
      { t: 'action', id: 'cfg-export', label: 'Exportar configurações', icon: 'content_copy' },
      { t: 'action', id: 'cfg-import', label: 'Importar configurações', icon: 'upload_file' },
      { t: 'action', id: 'cfg-reset', label: 'Restaurar padrões', icon: 'restart_alt', danger: true, confirm: true }
    ] }
  ];

  /* ───────── estado ───────── */
  function load() {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    S = {}; for (var k in DEF) S[k] = k in saved ? saved[k] : DEF[k];
    ['theme', 'themeLight', 'themeDark'].forEach(function (k) { if (!T[S[k]]) S[k] = DEF[k]; });
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ───────── tela ───────── */
  var $ = function (id) { return document.getElementById(id); };
  var body = $('set-body'), root = $('s-settings'), rows = [];
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  function build() {
    SCHEMA.forEach(function (g) {
      var lbl = el('div', 'slabel set-lbl', esc(g.group)), card = el('div', 'card set-card');
      body.appendChild(lbl); body.appendChild(card);
      var members = [];
      g.items.forEach(function (it) {
        var r = renderItem(it); if (!r) return;
        if (it.stub) r.setAttribute('data-stub', '');
        r._it = it; r._text = (g.group + ' ' + (it.label || '') + ' ' + (it.desc || '')).toLowerCase();
        card.appendChild(r); rows.push(r); members.push(r);
      });
      lbl._card = card; lbl._members = members; card._members = members;
      rows.push(lbl, card);
    });
  }

  function renderItem(it) {
    var r;
    if (it.t === 'themes') {
      r = el('div', 'set-field', '<span class="flabel">' + esc(it.label) + '</span>');
      var grid = el('div', 'set-themes');
      Object.keys(T).forEach(function (id) {
        var b = el('button', 'set-theme');
        b.dataset.id = id;
        b.innerHTML = '<span class="set-dots">' + T[id].sw.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</span><span></span><span class="mi-icon">check_circle</span>';
        b.children[1].textContent = T[id].name;
        b.onclick = function () { set('theme', id); };
        grid.appendChild(b);
      });
      r.appendChild(grid); return r;
    }
    if (it.t === 'switch') {
      r = el('div', 'set-row', '<div class="set-txt"><b>' + esc(it.label) + '</b>' + (it.desc ? '<small>' + esc(it.desc) + '</small>' : '') + '</div>');
      var sw = el('button', 'set-sw'); sw.setAttribute('role', 'switch'); sw.dataset.key = it.k;
      sw.onclick = function () { set(it.k, !S[it.k]); };
      r.appendChild(sw); return r;
    }
    if (it.t === 'seg') {
      r = el('div', 'set-row', '<div class="set-txt"><b>' + esc(it.label) + '</b>' + (it.desc ? '<small>' + esc(it.desc) + '</small>' : '') + '</div>');
      var seg = el('div', 'set-seg'); seg.dataset.key = it.k;
      it.opts.forEach(function (o) { var b = el('button', '', esc(o[1])); b.dataset.val = o[0]; b.onclick = function () { set(it.k, o[0]); }; seg.appendChild(b); });
      r.appendChild(seg); return r;
    }
    if (it.t === 'select') {
      r = el('div', 'set-field', '<span class="flabel">' + esc(it.label) + '</span>');
      var sel = el('select', 'fselect'); sel.dataset.key = it.k;
      sel.innerHTML = it.opts.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>'; }).join('');
      sel.onchange = function () { set(it.k, sel.value); };
      r.appendChild(sel); if (it.desc) r.appendChild(el('small', '', esc(it.desc))); return r;
    }
    if (it.t === 'text' || it.t === 'time') {
      r = el('div', 'set-field', '<span class="flabel">' + esc(it.label) + '</span>');
      var inp = el('input', 'finput'); inp.dataset.key = it.k;
      inp.type = it.t === 'time' ? 'time' : it.secret ? 'password' : 'text';
      inp.placeholder = it.ph || ''; inp.autocomplete = 'off'; inp.spellcheck = false;
      inp.onchange = inp.oninput = function () { set(it.k, inp.value.trim(), true); };
      r.appendChild(inp); return r;
    }
    if (it.t === 'action') {
      r = el('button', 'set-act' + (it.danger ? ' danger' : ''), '<span class="mi-icon">' + it.icon + '</span><span>' + esc(it.label) + '</span>');
      r.dataset.act = it.id;
      r.onclick = function () {
        if (it.confirm && !r._armed) { r._armed = true; var h = r.innerHTML; r.innerHTML = '<span class="mi-icon">warning</span><span>Toque de novo para confirmar</span>'; _st(function () { r._armed = false; r.innerHTML = h; }, 2600); return; }
        r._armed = false; ACTIONS[it.id](r);
      };
      return r;
    }
  }

  function paint() {
    var eff = effTheme(), q = ($('set-q').value || '').trim().toLowerCase();
    rows.forEach(function (r) {
      if (r._it) {
        var it = r._it, k = it.k;
        if (it.t === 'switch') r.querySelector('.set-sw').setAttribute('aria-checked', !!S[k]);
        else if (it.t === 'seg') r.querySelectorAll('.set-seg button').forEach(function (b) { b.classList.toggle('on', b.dataset.val === String(S[k])); });
        else if (it.t === 'select') r.querySelector('select').value = S[k];
        else if (it.t === 'text' || it.t === 'time') { var i = r.querySelector('input'); if (document.activeElement !== i) i.value = S[k]; }
        else if (it.t === 'themes') r.querySelectorAll('.set-theme').forEach(function (b) { b.classList.toggle('on', b.dataset.id === eff); });
        r.hidden = (it.showIf && !it.showIf()) || (q && r._text.indexOf(q) < 0);
      }
    });
    rows.forEach(function (r) {
      if (!r._members) return;
      var any = r._members.some(function (m) { return !m.hidden; });
      r.hidden = !any;
    });
    $('set-empty').hidden = rows.some(function (r) { return r._members && !r.hidden; });
    var nm = document.getElementById('set-theme-name'); if (nm) nm.textContent = T[eff].name;
  }

  /* ───────── tema ───────── */
  function mins(s) { var p = String(s).split(':'); return (+p[0] || 0) * 60 + (+p[1] || 0); }
  function effTheme() {
    if (S.themeMode === 'system') return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? S.themeDark : S.themeLight;
    if (S.themeMode === 'schedule') {
      var n = new Date(), m = n.getHours() * 60 + n.getMinutes(), f = mins(S.darkFrom), t = mins(S.darkTo);
      return (f <= t ? m >= f && m < t : m >= f || m < t) ? S.themeDark : S.themeLight;
    }
    return S.theme;
  }
  function applyTheme() {
    var id = effTheme(), st = $('app-theme'), fl = $('app-fonts'), t = T[id];
    if (document.documentElement.getAttribute('data-theme') === id) return;
    st.textContent = t.css;
    var ex = $('app-theme-extra');
    if (!ex) { ex = document.createElement('style'); ex.id = 'app-theme-extra'; document.head.appendChild(ex); }
    ex.textContent = t.extra || '';
    if (fl && t.fonts && fl.getAttribute('href') !== t.fonts) fl.setAttribute('href', t.fonts);
    document.documentElement.setAttribute('data-theme', id);
  }

  var RADII = { r: ['2px', '4px', '6px', '8px', '10px'], p: ['.9rem', '1.1rem', '1.5rem', '2rem', '9999px'] };
  var FONTS = { mono: 'var(--mono)', system: "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif" };
  var wake = null;
  function apply() {
    var h = document.documentElement, cl = h.classList;
    applyTheme();
    cl.toggle('set-rm', !!S.reduceMotion);
    cl.toggle('set-fill', !!S.iconFill);
    cl.toggle('set-nosim', !!S.hideSim);
    cl.toggle('set-nosteps', !S.showSteps);
    cl.toggle('set-dev', !!S.devMode);
    cl.toggle('dens-c', S.density === 'c'); cl.toggle('dens-s', S.density === 's');
    cl.toggle('paper58', S.paper === '58'); cl.toggle('paper80', S.paper === '80');
    ['xs', 'sm', 'md', 'lg', 'xl'].forEach(function (n, i) {
      if (RADII[S.radius]) h.style.setProperty('--r-' + n, RADII[S.radius][i]); else h.style.removeProperty('--r-' + n);
    });
    if (FONTS[S.fontMode]) h.style.setProperty('--font', FONTS[S.fontMode]); else h.style.removeProperty('--font');
    var sb = document.querySelector('.sb'); if (sb) sb.style.display = S.statusBar ? '' : 'none';
    var sc = document.querySelector('.screens'); if (sc) sc.style.zoom = S.textSize / 100;
    var sp = $('splash'); if (sp && !S.splash) sp.classList.add('hide');
    window.SENSOR_HIST_MAX = +S.samples;
    applyHost(); applyHistory(); applyWake(); fastSensors(); seedReset();
  }
  function applyWake() {
    try {
      if (S.keepAwake && navigator.wakeLock && !wake) navigator.wakeLock.request('screen').then(function (l) { wake = l; l.addEventListener('release', function () { wake = null; }); }, function () {});
      else if (!S.keepAwake && wake) { wake.release(); wake = null; }
    } catch (e) {}
  }

  function set(k, v, quiet) { S[k] = v; save(); apply(); if (!quiet) paint(); else paint(); }

  /* ───────── ligações com o app ───────── */
  function wrap(name, fn) { var o = window[name]; if (typeof o !== 'function') return; window[name] = function () { return fn.call(this, o, arguments); }; }
  var log = [];
  function devlog(t) {
    if (!S.devMode) return;
    var d = new Date(); log.push(d.toTimeString().slice(0, 8) + ' ' + t); if (log.length > 6) log.shift();
    $('set-devlog').innerHTML = log.map(esc).join('<br>');
  }
  var logEl = document.createElement('div'); logEl.id = 'set-devlog'; document.querySelector('.phone').appendChild(logEl);

  // avisos: duração + log
  wrap('toast', function (o, a) {
    o.apply(this, a);
    var e = $('tst'); if (window.tTimer) clearTimeout(window.tTimer);
    window.tTimer = _st(function () { e.classList.remove('on'); }, +S.toastMs);
    devlog('toast: ' + a[0]);
  });
  wrap('nav', function (o, a) { devlog('nav → ' + a[0]); return o.apply(this, a); });

  // simulações: velocidade (escala só atrasos ≥ 400 ms) e aleatoriedade repetível
  window.setTimeout = function (f, ms) {
    var a = [].slice.call(arguments);
    if (typeof ms === 'number' && ms >= 400) a[1] = ms * (+S.simSpeed || 1);
    return _st.apply(window, a);
  };
  var seed = 1;
  function seedReset() { seed = 20240601; }
  Math.random = function () {
    if (!S.fixedSeed) return _rand();
    seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };

  // feedback tátil e sonoro
  var actx = null;
  function beep() {
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); var o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = 880; g.gain.value = .06; o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + .09); } catch (e) {}
  }
  function feedback() { if (S.haptics && navigator.vibrate) navigator.vibrate(40); if (S.sound) beep(); }

  // histórico: salvar leituras, limite, feedback, log
  var isRead = function (e) { return e.cat === 'nfc' && e.ok && !/WRITE|ERASE|INDISPON/i.test(e.title); };
  wrap('pushHist', function (o, a) {
    var e = a[0];
    if (!S.autoSave && isRead(e)) return;
    if (e.cat === 'nfc' && e.ok) feedback();
    devlog('hist: ' + e.title);
    var r = o.apply(this, a); applyHistory(); return r;
  });
  function applyHistory() {
    if (!window.hdata) return;
    var lim = +S.histLimit;
    if (window.hdata.length > lim) { window.hdata.length = lim; var b = $('hbdg'); if (b) b.textContent = window.hdata.length + ' eventos'; window.renderH(window.hdata); }
  }
  // °C → °F nas linhas do histórico
  wrap('renderH', function (o, a) {
    var d = a[0];
    if (S.tempUnit === 'f') d = d.map(function (h) { var c = {}; for (var k in h) c[k] = h[k];
      c.meta = String(h.meta).replace(/(-?\d+(?:\.\d+)?)\s?°C/g, function (m, v) { return (v * 9 / 5 + 32).toFixed(1) + '°F'; }); return c; });
    return o.call(this, d);
  });
  function applyFilter() {
    var chips = [].slice.call(document.querySelectorAll('.fch'));
    var c = chips.filter(function (x) { return (x.getAttribute('onclick') || '').indexOf("'" + S.histFilter + "'") >= 0; })[0];
    if (c && !c.classList.contains('on')) window.filt(c, S.histFilter);
  }

  // NFC: modo seguro, confirmação, tipo padrão, erro aleatório, formato do payload, leitura contínua, ação ao ler
  var BLOCK = function (what) { return function (o, a) { if (S.readOnly) { window.toast('🔒 Modo seguro ativo — ' + what + ' bloqueado'); return; } return o.apply(this, a); }; };
  wrap('simWrite', BLOCK('gravar')); wrap('simWriteOk', BLOCK('gravar')); wrap('simEraseOk', BLOCK('apagar'));
  wrap('simWrite', function (o, a) {
    var off = S.readOnly || window.nfcCurrentState === 'off' || window.nfcCurrentState === 'unavailable';
    o.apply(this, a);
    if (!off && Math.random() * 100 < +S.errRate) { clearTimeout(window.writeTmr); window.writeTmr = _st(window.simWriteErr, 1400 * (+S.simSpeed || 1)); }
  });
  wrap('showEraseConfirm', function (o, a) {
    if (S.readOnly) { window.toast('🔒 Modo seguro ativo — apagar bloqueado'); return; }
    var off = window.nfcCurrentState === 'off' || window.nfcCurrentState === 'unavailable';
    if (!S.confirmErase && !off) { window.startErase(); return; }
    return o.apply(this, a);
  });
  wrap('openActionConfirm', function (o, a) {
    o.apply(this, a);
    if (S.autoExec && window.actionConfirmMode === 'normal') window.confirmActionExecute();
  });
  wrap('doRead', function (o, a) {
    var keys = Object.keys(window.nfcErrors || {});
    if (keys.length && Math.random() * 100 < +S.errRate) { window.simError(keys[Math.floor(Math.random() * keys.length)]); return; }
    return o.apply(this, a);
  });
  var contT = null;
  wrap('doReadWith', function (o, a) {
    var r = o.apply(this, a), j = $('rjson');
    if (j && (S.payloadFormat === 'hex' || S.payloadFormat === 'ascii')) {
      var txt = j.textContent, bytes = unescape(encodeURIComponent(txt)).split('');
      j.textContent = S.payloadFormat === 'hex'
        ? bytes.map(function (c) { return ('0' + c.charCodeAt(0).toString(16)).slice(-2); }).join(' ')
        : bytes.map(function (c) { var n = c.charCodeAt(0); return n >= 32 && n < 127 ? c : '.'; }).join('');
    }
    if (S.onRead === 'toast') window.toast('📡 Tag lida: ' + (window.hdata[0] ? window.hdata[0].title : ''));
    if (S.onRead === 'hist') _st(function () { window.nav('hist', 2); }, 900);
    clearTimeout(contT);
    if (S.contRead) contT = _st(function () {
      var on = $('s-nfc').classList.contains('on'), st = window.nfcCurrentState;
      if (S.contRead && on && st !== 'off' && st !== 'unavailable') window.startScanState();
    }, 1800);
    return r;
  });
  function applyWriteType() {
    var c = [].slice.call(document.querySelectorAll('.tch')).filter(function (x) { return (x.getAttribute('onclick') || '').indexOf("'" + S.writeType + "'") >= 0; })[0];
    if (c && !c.classList.contains('on')) window.setType(c, S.writeType);
  }

  // Bluetooth: duração, filtros, favorito
  wrap('startBleScan', function (o, a) {
    if (window.bleCurrentState !== 'normal') return;
    clearTimeout(window.bleScanTimer); window.blePrevScanState = window.bleScanState;
    window.setBleScanState('scanning');
    var mode = a[0]; window.bleScanTimer = _st(function () { window.finishBleScan(mode); }, +S.bleScan * 1000 * (+S.simSpeed || 1));
  });
  wrap('generateScanResults', function (o, a) {
    return o.apply(this, a).filter(function (d) { return d.rssi >= +S.minRssi && !(S.knownOnly && /^UNKNOWN/.test(d.name)); });
  });
  wrap('finishBleScan', function (o, a) {
    var r = o.apply(this, a);
    if (S.bleAuto && S.favDevice && window.devs) {
      var i = window.devs.map(function (d) { return d.name; }).indexOf(S.favDevice);
      if (i >= 0 && !window.devs[i].on) window.connDev(i);
    }
    return r;
  });

  // endereços exibidos (ESP32 e Supabase)
  var shownWifi = 'http://192.168.0.42', shownSb = 'xyzabc.supabase.co/rest/v1';
  function wifiText() { return 'http://' + (S.espHost || DEF.espHost) + (S.espPort && S.espPort !== '80' ? ':' + S.espPort : ''); }
  function sbText() {
    var h = String(S.sbUrl || DEF.sbUrl).replace(/^https?:\/\//, '').replace(/\/.*$/, ''), p = h.split('.');
    if (S.sbEnv !== 'prod') p[0] += S.sbEnv === 'dev' ? '-dev' : '-stg';
    return p.join('.') + '/rest/v1';
  }
  function swapText(from, to) {
    if (from === to) return;
    var w = document.createTreeWalker(document.querySelector('.phone'), NodeFilter.SHOW_TEXT), n, list = [];
    while ((n = w.nextNode())) if (n.nodeValue.indexOf(from) >= 0 && !root.contains(n)) list.push(n);
    list.forEach(function (x) { x.nodeValue = x.nodeValue.split(from).join(to); });
  }
  function applyHost() {
    var wt = wifiText(), st = sbText();
    swapText(shownWifi, wt); swapText(shownSb, st);
    var d = window.apistData;
    if (d) { ['ok', 'warn'].forEach(function (k) { if (d.wifi && d.wifi[k]) d.wifi[k].s = wt; }); Object.keys(d.backend || {}).forEach(function (k) { d.backend[k].s = st; }); }
    shownWifi = wt; shownSb = st;
  }
  wrap('runBackendQuery', function (o, a) {
    if (S.wifiOnly && window.deviceState && window.deviceState.net === 'mobile') { window.toast('📶 Sincronização só no Wi-Fi — você está em dados móveis'); return; }
    return o.apply(this, a);
  });

  // impressora: cabeçalho e vias
  wrap('receiptHeader', function (o, a) {
    var pre = '';
    if (S.rcptLogo) pre += '<div class="rc rb" style="font-size:15px;letter-spacing:.2em">◉ NFC LAB</div>';
    if (S.rcptDate) { var n = new Date(); pre += '<div class="rc" style="font-size:9px;color:#555">' + n.toLocaleDateString('pt-BR') + ' · ' + n.toTimeString().slice(0, 5) + '</div>'; }
    return pre + o.apply(this, a);
  });
  wrap('goPrint', function (o, a) {
    var n = +S.copies, h = a[0];
    if (n > 1) h = Array.apply(null, Array(n)).map(function (_, i) { return '<div class="rc" style="font-size:9px;color:#555">VIA ' + (i + 1) + '/' + n + '</div>' + h; }).join('<div class="rdv" style="margin:14px 0"></div>');
    return o.call(this, h);
  });

  // sensores: intervalo, unidades, alerta de bateria
  var tick = 0, fastT = null;
  wrap('stepSensors', function (o, a) {
    var k = Math.max(1, Math.round(+S.sensorEvery / 700));
    if (+S.sensorEvery >= 700 && (tick++ % k)) return;
    return o.apply(this, a);
  });
  var origStep = window.stepSensors, origRefresh = window.refreshSensorTiles;
  function fastSensors() {
    var want = +S.sensorEvery < 700;
    if (want && !fastT) fastT = _st(function loop() { if (+S.sensorEvery < 700) { origStep(); origRefresh(); fastT = _st(loop, 350); } else fastT = null; }, 350);
  }
  wrap('refreshSensorTiles', function (o, a) {
    var r = o.apply(this, a), b = $('sntile-baro'), s = window.sensorState;
    if (b && S.pressUnit === 'mmhg') b.textContent = Math.round(s.baro.hpa * 0.750062) + ' mmHg';
    if (b && S.pressUnit === 'inhg') b.textContent = (s.baro.hpa * 0.02953).toFixed(2) + ' inHg';
    var ac = $('sntile-accel');
    if (ac && S.accelUnit === 'g') ac.textContent = ['x', 'y', 'z'].map(function (k) { return k.toUpperCase() + ' ' + (s.accel[k] / 9.80665).toFixed(2); }).join(' · ') + ' g';
    return r;
  });
  var alerted = false;
  wrap('stepBattery', function (o, a) {
    var r = o.apply(this, a), b = window.deviceState && window.deviceState.batt;
    if (S.battAlert && b < +S.battPct && !alerted) { alerted = true; window.toast('🔋 Bateria baixa: ' + Math.round(b) + '%'); }
    if (b >= +S.battPct + 2) alerted = false;
    return r;
  });

  /* ───────── ações ───────── */
  function download(name, type, text) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); _st(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function flash(btn, txt) { var h = btn.innerHTML; btn.innerHTML = '<span class="mi-icon">check</span><span>' + esc(txt) + '</span>'; _st(function () { btn.innerHTML = h; }, 1600); }
  var csv = function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; };
  var ACTIONS = {
    'exp-csv': function (b) { var d = window.hdata || []; download('historico-nfclab.csv', 'text/csv', 'hora,categoria,titulo,detalhe,ok\n' + d.map(function (h) { return [h.time, h.cat, h.title, h.meta, h.ok].map(csv).join(','); }).join('\n')); flash(b, d.length + ' eventos exportados'); },
    'exp-json': function (b) { download('historico-nfclab.json', 'application/json', JSON.stringify(window.hdata || [], null, 2)); flash(b, 'Exportado'); },
    'clr-hist': function (b) { window.hdata.length = 0; $('hbdg').textContent = '0 eventos'; window.renderH(window.hdata); var c = $('hist-print-count'); if (c) c.textContent = 0; flash(b, 'Histórico limpo'); },
    'cfg-export': function (b) {
      var txt = JSON.stringify(S, null, 2);
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { flash(b, 'Copiado'); }, function () { download('configuracoes-nfclab.json', 'application/json', txt); flash(b, 'Baixado'); });
    },
    'cfg-import': function (b) {
      var f = document.createElement('input'); f.type = 'file'; f.accept = 'application/json,.json';
      f.onchange = function () { var r = new FileReader(); r.onload = function () {
        try { var o = JSON.parse(r.result); for (var k in DEF) if (k in o) S[k] = o[k]; load2(); flash(b, 'Importado'); } catch (e) { flash(b, 'Arquivo inválido'); } }; if (f.files[0]) r.readAsText(f.files[0]); };
      f.click();
    },
    'cfg-reset': function (b) { S = JSON.parse(JSON.stringify(DEF)); load2(); flash(b, 'Restaurado'); }
  };
  function load2() { ['theme', 'themeLight', 'themeDark'].forEach(function (k) { if (!T[S[k]]) S[k] = DEF[k]; }); save(); document.documentElement.removeAttribute('data-theme'); apply(); applyFilter(); applyWriteType(); paint(); }

  /* ───────── início ───────── */
  $('set-q').oninput = paint;
  build(); load(); apply(); applyFilter(); applyWriteType(); paint();
  if (window.matchMedia) { var mq = matchMedia('(prefers-color-scheme: dark)'); (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function () { apply(); paint(); }); }
  setInterval(function () { if (S.themeMode === 'schedule') { apply(); paint(); } }, 60000);
  $('s-settings').addEventListener('change', function (e) { var k = e.target && e.target.dataset && e.target.dataset.key; if (k === 'histFilter') applyFilter(); if (k === 'writeType') applyWriteType(); });
})();
