// ── nav ──────────────────────────────────────────────────
var curIdx = 0;
var navStack = ['home'];

function nav(id, idx) {
  var old = document.querySelector('.scr.on');
  var nw  = document.getElementById('s-' + id);
  if (!nw || old === nw) return;

  navStack.push(id);

  var navIds  = ['home','nfc','hist','ble','tools'];
  var isNavId = navIds.indexOf(id) !== -1;
  var fwd     = isNavId ? (idx >= curIdx) : true;

  animate(old, nw, fwd);

  if (isNavId) {
    document.querySelectorAll('.nb').forEach(function(b) { b.classList.remove('on'); });
    var nb = document.querySelector('[data-id="' + id + '"]');
    if (nb) nb.classList.add('on');
    curIdx = idx !== undefined ? idx : curIdx;
  }
}

function goBack() {
  navStack.pop();
  var target = navStack[navStack.length-1] || 'home';
  navStack.pop();

  var old = document.querySelector('.scr.on');
  var nw  = document.getElementById('s-' + target);
  if (!nw || old === nw) return;

  navStack.push(target);
  animate(old, nw, false);

  var navIds = ['home','nfc','hist','ble','tools'];
  if (navIds.indexOf(target) !== -1) {
    document.querySelectorAll('.nb').forEach(function(b) { b.classList.remove('on'); });
    var nb = document.querySelector('[data-id="' + target + '"]');
    if (nb) nb.classList.add('on');
  }
}

function animate(old, nw, fwd) {
  old.style.transition = 'opacity .22s ease, transform .22s ease';
  old.style.opacity    = '0';
  old.style.transform  = fwd ? 'translateX(-22px)' : 'translateX(22px)';

  setTimeout(function() {
    old.classList.remove('on');
    old.style.cssText = '';
    nw.style.cssText  = 'transition:none;opacity:0;transform:translateX(' + (fwd ? '22px' : '-22px') + ')';
    nw.classList.add('on');
    requestAnimationFrame(function() {
      nw.style.cssText = 'transition:opacity .25s ease,transform .25s ease;opacity:1;transform:translateX(0)';
      setTimeout(function() { nw.style.cssText = ''; }, 270);
    });
  }, 200);
}

function sub(id) { nav(id, curIdx); }

// ── clock ────────────────────────────────────────────────
function updClock() {
  var n = new Date();
  document.getElementById('clk').textContent =
    n.getHours().toString().padStart(2,'0') + ':' + n.getMinutes().toString().padStart(2,'0');
}
updClock(); setInterval(updClock, 30000);

// ── toast ────────────────────────────────────────────────
var tTimer = null;
function toast(msg) {
  var el = document.getElementById('tst');
  el.textContent = msg; el.classList.add('on');
  if (tTimer) clearTimeout(tTimer);
  tTimer = setTimeout(function() { el.classList.remove('on'); }, 2400);
}

// ── API STATUS CARD VARIANTS (Supabase / Wi-Fi HTTP) ──────
var apistData = {
  backend: {
    ok:      {ico:'cloud_done', t:'Supabase conectado',        s:'xyzabc.supabase.co/rest/v1',              l:'42ms'},
    warn:    {ico:'cloud_sync', t:'Supabase lento',             s:'xyzabc.supabase.co/rest/v1',              l:'890ms'},
    err:     {ico:'cloud_off',  t:'Supabase indisponível',      s:'Falha ao conectar — usando cache Hive',   l:'—'},
    loading: {ico:'sync',       t:'Conectando ao Supabase...',  s:'xyzabc.supabase.co/rest/v1',              l:'...'}
  },
  wifi: {
    ok:      {ico:'wifi',      t:'ESP32 conectado (Station)',      s:'http://192.168.0.42',                        l:'8ms'},
    warn:    {ico:'wifi',      t:'ESP32 conectado (sinal fraco)',  s:'http://192.168.0.42',                        l:'340ms'},
    err:     {ico:'wifi_off',  t:'ESP32 fora da rede',             s:'Verifique se está na mesma rede 2.4GHz',     l:'—'},
    loading: {ico:'sync',      t:'Procurando ESP32 na rede...',    s:'192.168.0.0/24',                             l:'...'}
  }
};
function setApistVariant(ctx, variant, btn) {
  var d = apistData[ctx][variant];
  if (!d) return;
  var card = document.getElementById('apist-' + ctx);
  card.className = 'apist' + (variant === 'ok' ? '' : ' ' + variant);
  document.getElementById('apist-' + ctx + '-ico').textContent = d.ico;
  document.getElementById('apist-' + ctx + '-t').textContent = d.t;
  document.getElementById('apist-' + ctx + '-s').textContent = d.s;
  document.getElementById('apist-' + ctx + '-l').textContent = d.l;
  if (btn) {
    var group = btn.parentElement;
    group.querySelectorAll('.apist-vbtn').forEach(function(b) { b.classList.remove('on'); });
    btn.classList.add('on');
  }
  if (ctx === 'backend') {
    backendConnState = variant;
    updateBackendButtons();
  }
}

// ── PRINTER CARD VARIANTS ──
var prstData = {
  ok:      {ico:'print',         t:'BLE_PRINTER_58',          s:'12:34:56:78:9A:BC — conectada',                       dot:'ok'},
  warn:    {ico:'battery_alert', t:'BLE_PRINTER_58',          s:'12:34:56:78:9A:BC — bateria baixa (12%)',             dot:'wn'},
  loading: {ico:'sync',          t:'Imprimindo...',           s:'BLE_PRINTER_58 — enviando dados via BLE',             dot:'ok'},
  err:     {ico:'link_off',      t:'Impressora desconectada', s:'Ligue a impressora para reconectar', dot:'fl'}
};
function setPrstVariant(variant, btn) {
  var d = prstData[variant];
  if (!d) return;
  var card = document.getElementById('prst-printer');
  card.className = 'prst' + (variant === 'ok' ? '' : ' ' + variant);
  document.getElementById('prst-printer-ico').textContent = d.ico;
  document.getElementById('prst-printer-t').textContent = d.t;
  document.getElementById('prst-printer-s').textContent = d.s;
  document.getElementById('prst-printer-dot').className = 'hdot ' + d.dot;
  if (btn) {
    var group = btn.parentElement;
    group.querySelectorAll('.apist-vbtn').forEach(function(b) { b.classList.remove('on'); });
    btn.classList.add('on');
  }
  var printBtn = document.getElementById('printer-print-btn');
  if (printBtn) printBtn.disabled = (variant === 'err' || variant === 'loading');
  var reconnectBtn = document.getElementById('printer-reconnect-btn');
  if (reconnectBtn) reconnectBtn.style.display = (variant === 'err') ? 'inline-flex' : 'none';
  var prDot = document.getElementById('prst-printer-dot');
  if (prDot) prDot.style.display = (variant === 'err') ? 'none' : '';
}

// Reconecta à impressora já pareada sem sair da tela
function simPrinterReconnect() {
  var btn = document.getElementById('printer-reconnect-btn');
  if (btn) btn.disabled = true;
  setPrstVariant('loading', null);
  var t = document.getElementById('prst-printer-t');
  var s = document.getElementById('prst-printer-s');
  if (t) t.textContent = 'Reconectando...';
  if (s) s.textContent = 'BLE_PRINTER_58 — procurando via BLE';
  setTimeout(function() {
    if (btn) btn.disabled = false;
    setPrstVariant('ok', null);
    document.querySelectorAll('#printer-state-normal .apist-vbtn').forEach(function(b, i) {
      b.classList.toggle('on', i === 0);
    });
    toast('✅ Impressora reconectada');
  }, 1400);
}

function simPrinterPrintFlow() {
  var card = document.getElementById('prst-printer');
  if (!card || card.classList.contains('err') || card.classList.contains('loading')) return;
  var wasWarn = card.classList.contains('warn');
  setPrstVariant('loading', null);
  toast('🖨 Enviando comprovante via BLE...');
  setTimeout(function() {
    setPrstVariant(wasWarn ? 'warn' : 'ok', null);
    toast('✅ Impressão concluída');
  }, 1400);
}

// ── PRINTER — estados de tela (hardware BLE + pareamento) ─────
function setPrinterScreenState(state) {
  ['unavailable', 'off', 'searching'].forEach(function(s) {
    var el = document.getElementById('printer-state-' + s);
    if (el) el.style.display = (s === state) ? '' : 'none';
  });
  var normal = document.getElementById('printer-state-normal');
  if (normal) normal.style.display = (state === 'paired') ? '' : 'none';
}
function simPrinterUnavailable() { setPrinterScreenState('unavailable'); }
function simPrinterBleOff()      { setPrinterScreenState('off'); }
function simPrinterBleOn()       { setPrinterScreenState('searching'); }
function setPrinterPairState(state) { setPrinterScreenState(state === 'paired' ? 'paired' : 'searching'); }

// ── estado de conexão do Backend gate os botões de simulação ──
var backendConnState = 'ok'; // ok | warn | err | loading
function updateBackendButtons() {
  var runBtn  = document.getElementById('backend-run-btn');
  var offBtn  = document.getElementById('backend-offline-btn');
  var noteEl  = document.getElementById('backend-conn-note');
  if (!runBtn) return;
  if (backendConnState === 'err') {
    runBtn.disabled = true;
    offBtn.disabled = false;
    noteEl.style.display = 'block';
    noteEl.innerHTML = '⚠️ Supabase indisponível agora — não dá pra simular uma leitura com sucesso. Só o fluxo <b>Offline</b> (cache Hive) está disponível, porque é o que realmente aconteceria no app.';
  } else if (backendConnState === 'loading') {
    runBtn.disabled = true;
    offBtn.disabled = true;
    noteEl.style.display = 'block';
    noteEl.innerHTML = '⏳ Ainda conectando ao Supabase — espera a conexão estabelecer (ou trocar pra "Erro"/"Conectado") antes de simular uma consulta.';
  } else {
    runBtn.disabled = false;
    offBtn.disabled = false;
    noteEl.style.display = 'none';
  }
}

// ── NFC STATE MACHINE ────────────────────────────────────
var nfcCurrentState = 'empty';
var nfcHasRead      = false;
var scanTmr         = null;

function setNfcState(state) {
  nfcCurrentState = state;
  ['off','unavailable','empty','scanning','done','error'].forEach(function(s) {
    var el = document.getElementById('state-' + s);
    if (el) el.style.display = s === state ? 'block' : 'none';
  });
  var badge = document.getElementById('nfc-badge');
  var map = { off:'DESATIVADO', unavailable:'INDISPONÍVEL', empty:'PRONTO', scanning:'LENDO', done:'LIDO', error:'ERRO' };
  var cls = { off:'re', unavailable:'', scanning:'', done:'gr', error:'re' };
  if (badge) { badge.textContent = map[state]; badge.className = 'badge ' + (cls[state]||'').trim(); }
}

function startScanState() {
  if (nfcCurrentState === 'off' || nfcCurrentState === 'unavailable') return;
  setNfcState('scanning');
  clearTimeout(scanTmr);
  scanTmr = setTimeout(doRead, 2800);
}

function cancelScan() {
  clearTimeout(scanTmr);
  setNfcState(nfcHasRead ? 'done' : 'empty');
  toast('⏹ Leitura cancelada');
}

function simNfcOff() {
  clearTimeout(scanTmr);
  setNfcState('off');
  toast('📵 NFC desativado no dispositivo');
}
function simNfcUnavailable() {
  clearTimeout(scanTmr);
  setNfcState('unavailable');
  pushHist({icon:'🚫', cat:'nfc', title:'NFC INDISPONÍVEL', meta:'NfcManager.isAvailable() → false', ok:false});
  toast('🚫 Este dispositivo não possui NFC');
}
function simNfcOn() {
  setNfcState(nfcHasRead ? 'done' : 'empty');
  toast('✅ NFC ativado');
}
function simNfcEmpty() {
  clearTimeout(scanTmr);
  nfcHasRead = false;
  setNfcState('empty');
  toast('🆕 Estado resetado');
}

// ── NFC ERRORS ───────────────────────────────────────────
var nfcErrors = {
  invalid_json: {
    title: 'Payload inválido', code: 'NfcInvalidPayloadException',
    detail: [
      {k:'tipo',     v:'JSON malformado',       c:'re'},
      {k:'recebido', v:'"type":"eqp","id":',    c:'am'},
      {k:'esperado', v:'JSON completo e válido', c:'mu'},
      {k:'campo',    v:'NfcPayload.fromJson()',  c:'mu'},
    ],
    tips: [
      'Verifique se o JSON na tag está completo — sem vírgulas extras ou chaves faltando.',
      'Use o app no modo Escrever para regravar a tag com o payload correto.',
      'Teste com { "type": "equipment", "id": "maquina_01" } como mínimo válido.',
    ],
  },
  tag_lost: {
    title: 'Tag perdida', code: 'NfcException: TAG_LOST',
    detail: [
      {k:'tipo',      v:'Conexão interrompida',          c:'re'},
      {k:'fase',      v:'Durante leitura NDEF',           c:'am'},
      {k:'duração',   v:'< 200ms de contato',             c:'mu'},
      {k:'código OS', v:'android.nfc.TagLostException',  c:'mu'},
    ],
    tips: [
      'Mantenha o celular parado e encostado na tag por pelo menos 1 segundo.',
      'Evite mover o celular assim que o scanning começar.',
      'Chips NTAG215 têm alcance de até 4 cm — fique mais próximo.',
    ],
  },
  not_ndef: {
    title: 'Tag não suportada', code: 'NfcException: TAG_NOT_NDEF',
    detail: [
      {k:'tipo',      v:'Formato não suportado', c:'re'},
      {k:'detectado', v:'ISO 15693 / FeliCa',    c:'am'},
      {k:'esperado',  v:'NDEF (ISO 14443-A/B)',   c:'mu'},
      {k:'tech',      v:'Ndef.from(tag) == null', c:'mu'},
    ],
    tips: [
      'Use tags do tipo NTAG213, NTAG215 ou NTAG216 — são as mais compatíveis com NDEF.',
      'Cartões MIFARE Classic precisam ser formatados para NDEF antes do uso.',
      'Confira a embalagem da tag: deve indicar "NDEF" ou "NFC Type 2".',
    ],
  },
  empty_tag: {
    title: 'Tag vazia', code: 'NfcException: EMPTY_TAG',
    detail: [
      {k:'tipo',       v:'Sem dados gravados',    c:'re'},
      {k:'records',    v:'0 registros NDEF',      c:'am'},
      {k:'capacidade', v:'504 bytes disponíveis', c:'mu'},
      {k:'ação',       v:'Gravar payload via app', c:'mu'},
    ],
    tips: [
      'Esta tag ainda não foi configurada. Use a aba Escrever para gravar o payload.',
      'Payload mínimo: { "type": "equipment", "id": "seu_id" }',
      'Após gravar, aproxime novamente para confirmar a leitura.',
    ],
  },
  timeout: {
    title: 'Timeout de leitura', code: 'NfcException: TIMEOUT',
    detail: [
      {k:'tipo',    v:'Tempo esgotado',      c:'re'},
      {k:'limite',  v:'10 segundos',          c:'am'},
      {k:'fase',    v:'Aguardando tag',       c:'mu'},
      {k:'sessão',  v:'NfcManager encerrada', c:'mu'},
    ],
    tips: [
      'O timeout ocorre quando nenhuma tag é detectada dentro do tempo limite.',
      'Verifique se a tag está dentro do alcance (até 4 cm do sensor NFC).',
      'O sensor NFC fica na parte traseira do celular — geralmente no centro ou topo.',
    ],
  },
};

function simError(type) {
  clearTimeout(scanTmr);
  var err = nfcErrors[type];
  if (!err) return;

  document.getElementById('err-title').textContent = err.title;
  document.getElementById('err-code').textContent  = err.code;

  document.getElementById('err-detail').innerHTML = err.detail.map(function(r) {
    return '<div class="err-row">'
      + '<span class="err-row-key">' + r.k + '</span>'
      + '<span class="err-row-val ' + r.c + '">' + r.v + '</span>'
      + '</div>';
  }).join('');

  document.getElementById('err-tips').innerHTML = err.tips.map(function(t, i) {
    return '<div class="err-tip">'
      + '<span class="err-tip-num">0' + (i + 1) + '</span>'
      + '<span class="err-tip-text">' + t + '</span>'
      + '</div>';
  }).join('');

  setNfcState('error');
  pushHist({icon:'📡', cat:'nfc', title: err.title.toUpperCase(), meta: err.code, ok: false});
  toast('❌ ' + err.title);
}

// ── MOCKS ────────────────────────────────────────────────
var mocks = [
  {version:1, type:'action',    action:'open_screen',  screen:'history',  _ndef:'json'},
  {_ndef:'text', _raw:'Olá! Esta tag NFC identifica o equipamento Leg Press.\nÁrea: Musculação · Piso 2 · Estação 04.'},
  {_ndef:'url_https', _raw:'https://www.nfc-lab.dev/tag/equip_001'},
  {version:1, type:'equipment', id:'leg_press_01',     label:'Leg Press', _ndef:'json'},
  {_ndef:'url_http',  _raw:'http://www.academia.local/equipamentos/bench_press_02'},
  {_ndef:'wifi', ssid:'Academia_NFC', password:'****', security:'WPA2', band:'2.4 GHz', hidden:false},
  {version:1, type:'user',      id:'usr_a1b2c3',       role:'admin',      _ndef:'json'},
  {_ndef:'text', _raw:'Supino Reto\nCarga atual: 60 kg · Série: 3x10\nUso: Peitoral, Tríceps, Ombro'},
  {_ndef:'url_https', _raw:'https://www.nfc-lab.dev/api/v1/checkin?tag=nfc_007&ts=1716124800'},
  {_ndef:'wifi', ssid:'NFC_IoT_5G', password:'****', security:'WPA3', band:'5 GHz', hidden:false},
];
var mIdx = 0;

function doRead() {
  var p = mocks[mIdx % mocks.length]; mIdx++;
  doReadWith(p);
}

function doReadWith(p) {
  var rjsonEl = document.getElementById('rjson');
  if (p._ndef === 'text') {
    rjsonEl.innerHTML = '<span style="font-family:var(--mono);font-size:11px;color:var(--primary);line-height:1.8;white-space:pre-wrap">' + escHtml(p._raw) + '</span>';
  } else if (p._ndef === 'url_https' || p._ndef === 'url_http') {
    var isHttps = p._ndef === 'url_https';
    var scheme  = isHttps ? '<span class="js">https://</span>' : '<span style="color:var(--warning)">http://</span>';
    var rest    = escHtml(p._raw.replace(/^https?:\/\//, ''));
    rjsonEl.innerHTML = '<span class="jk">uri</span>: ' + scheme + '<span style="color:var(--on-surface);font-size:10px">' + rest + '</span>';
  } else if (p._ndef === 'wifi') {
    var wfields = {ssid: p.ssid, security: p.security, password: p.password, band: p.band, hidden: p.hidden};
    rjsonEl.innerHTML = fmtJ(wfields);
  } else {
    var clean = {}; Object.keys(p).forEach(function(k){ if(k!=='_ndef') clean[k]=p[k]; });
    rjsonEl.innerHTML = fmtJ(clean);
  }

  var ch = document.getElementById('rchip');
  ch.textContent = 'SUCESSO'; ch.className = 'rchip ok';

  var ndType = p._ndef === 'url_https' || p._ndef === 'url_http' ? 'url' : p._ndef;
  var nm = wtypeMeta[p._ndef] || wtypeMeta[ndType];
  if (nm) {
    var rc = document.getElementById('rtype-card');
    rc.className = 'wtype-card ' + nm.cls;
    document.getElementById('rtype-ico').innerHTML    = nm.ico;
    document.getElementById('rtype-label').textContent = nm.label;
    document.getElementById('rtype-title').textContent = nm.title;
    document.getElementById('rtype-mime').textContent  = nm.mime;
    document.getElementById('rtype-badge').textContent = nm.badge;
  }

  var histMeta = p._raw ? p._raw.split('\n')[0].substring(0,40)
               : p.ssid ? 'ssid: '+p.ssid+' · '+p.security
               : (p.id ? 'id: '+p.id : p.screen ? 'screen: '+p.screen : 'payload lido');
  var histTitle = p._ndef === 'text' ? 'TEXT/PLAIN'
                : p._ndef === 'url_https' ? 'URI HTTPS'
                : p._ndef === 'url_http'  ? 'URI HTTP'
                : p._ndef === 'wifi'      ? 'WFA WSC'
                : (p.action||p.type||'NFC_READ').toUpperCase();

  nfcHasRead = true;
  setNfcState('done');
  pushHist({icon:'📡', cat:'nfc', title: histTitle, meta: histMeta, ok:true});
  toast('✅ Tag lida com sucesso');

  if (p.type === 'equipment' && p.id) {
    setTimeout(function() {
      toast('🔗 payload "equipment" detectado → abrindo Backend');
      nav('backend', 4);
      runBackendQuery(p.id, false);
    }, 1000);
  }
}

function simReadType(type) {
  if (nfcCurrentState === 'off' || nfcCurrentState === 'unavailable') {
    toast('⚠️ NFC indisponível — ative primeiro'); return;
  }
  var eq = apiMocks[eqTagIdx % apiMocks.length]; eqTagIdx++;
  var fixedMocks = {
    equipment: {version:1, type:'equipment', id:eq.id, _ndef:'json'},
    wifi:      {_ndef:'wifi', ssid:'Academia_NFC', password:'****', security:'WPA2', band:'2.4 GHz', hidden:false},
    json:      {version:1, type:'action', action:'open_screen', screen:'history', _ndef:'json'},
    text:      {_ndef:'text', _raw:'Olá! Esta tag NFC identifica o equipamento.\nÁrea: Musculação · Piso 2 · Estação 04.'},
    url_https: {_ndef:'url_https', _raw:'https://www.nfc-lab.dev/tag/equip_001'},
    url_http:  {_ndef:'url_http',  _raw:'http://www.academia.local/equipamentos/leg_press_01'},
  };
  var p = fixedMocks[type]; if (!p) return;
  clearTimeout(scanTmr);
  setNfcState('scanning');
  scanTmr = setTimeout(function() { doReadWith(p); }, 1400);
}
var eqTagIdx = 0;

function escHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

setNfcState('empty');

function fmtJ(o) {
  return Object.entries(o).map(function(e) {
    var v = e[1];
    var vs = typeof v==='string' ? '<span class="js">"'+v+'"</span>' : '<span class="jn">'+v+'</span>';
    return '<span class="jk">"'+e[0]+'"</span>: '+vs;
  }).join(',\n');
}

// ── NFC TABS / WRITE ─────────────────────────────────────
function ntab(t) {
  document.querySelectorAll('.ntab').forEach(function(b,i) {
    b.classList.toggle('on', (i===0)===(t==='read'));
  });
  document.getElementById('tab-r').style.display = t==='read'  ? 'block' : 'none';
  document.getElementById('tab-w').style.display = t==='write' ? 'block' : 'none';
  if (t === 'write') resetEraseUI();
}

// ── WRITE TYPE META ───────────────────────────────────────
var wtypeMeta = {
  text: {
    cls:'t-text', badge:'TEXT',
    label:'Well-Known Type',
    title:'UTF-8 : text/plain',
    mime:'NDEF · TNF 0x01 · Well-Known · RTD_TEXT',
    ico:'<span class="mi-icon" style="font-size:22px">description</span>',
    val:'Olá! Esta tag NFC identifica o equipamento Leg Press.\nÁrea: Musculação · Piso 2 · Estação 04.',
  },
  url: {
    cls:'t-url', badge:'URI',
    label:'Well-Known Type',
    title:'URI : https://www.',
    mime:'NDEF · TNF 0x01 · Well-Known · RTD_URI',
    ico:'<span class="mi-icon" style="font-size:22px">link</span>',
    val:'https://www.nfc-lab.dev/tag/equip_001',
  },
  url_https: {
    cls:'t-url', badge:'URI',
    label:'Well-Known Type',
    title:'URI : https://www.',
    mime:'NDEF · TNF 0x01 · Well-Known · RTD_URI · Prefixo 0x04',
    ico:'<span class="mi-icon" style="font-size:22px">link</span>',
    val:'https://www.nfc-lab.dev/tag/equip_001',
  },
  url_http: {
    cls:'t-url', badge:'URI',
    label:'Well-Known Type',
    title:'URI : http://www.',
    mime:'NDEF · TNF 0x01 · Well-Known · RTD_URI · Prefixo 0x03',
    ico:'<span class="mi-icon" style="font-size:22px">link</span>',
    val:'http://www.academia.local/equipamentos/leg_press_01',
  },
  json: {
    cls:'t-json', badge:'MEDIA',
    label:'Record Type',
    title:'Media : application/json',
    mime:'NDEF · TNF 0x02 · Media · application/json',
    ico:'<span class="mi-icon" style="font-size:22px">data_object</span>',
    val:'{\n  "version": 1,\n  "type": "action",\n  "action": "open_screen",\n  "screen": "history"\n}',
  },
  wifi: {
    cls:'t-wifi', badge:'MEDIA',
    label:'Record Type',
    title:'Media : application/vnd.wfa.wsc',
    mime:'NDEF · TNF 0x02 · Media · Wi-Fi Simple Config',
    ico:'<span class="mi-icon" style="font-size:22px">wifi</span>',
    val:'{\n  "ssid": "Academia_NFC",\n  "security": "WPA2",\n  "password": "****",\n  "band": "2.4 GHz"\n}',
  },
};

function setType(el, t) {
  document.querySelectorAll('.tch').forEach(function(c) { c.classList.remove('on'); });
  el.classList.add('on');
  var m = wtypeMeta[t]; if (!m) return;
  var card = document.getElementById('wtype-card');
  card.className = 'wtype-card ' + m.cls;
  document.getElementById('wtype-ico').innerHTML    = m.ico;
  document.getElementById('wtype-label').textContent = m.label;
  document.getElementById('wtype-title').textContent = m.title;
  document.getElementById('wtype-mime').textContent  = m.mime;
  document.getElementById('wtype-badge').textContent = m.badge;
  document.getElementById('wcont').value = m.val;
}

// ── WRITE SIM ────────────────────────────────────────────
var writeTmr = null;
function simWrite() {
  if (nfcCurrentState === 'off' || nfcCurrentState === 'unavailable') {
    toast('⚠️ NFC indisponível — ative primeiro'); return;
  }
  toast('📡 Aguardando tag para gravação...');
  clearTimeout(writeTmr);
  writeTmr = setTimeout(function() {
    toast('✅ Tag gravada com sucesso');
    pushHist({icon:'📡', cat:'nfc', title:'NFC WRITE', meta:'payload gravado · NDEF OK', ok:true});
  }, 1400);
}
function simWriteOk() {
  toast('✅ Tag gravada com sucesso');
  pushHist({icon:'📡', cat:'nfc', title:'NFC WRITE', meta:'payload gravado · NDEF OK', ok:true});
}
function simWriteErr() {
  toast('❌ Erro de gravação — TAG_NOT_WRITABLE');
  pushHist({icon:'📡', cat:'nfc', title:'NFC WRITE', meta:'TAG_NOT_WRITABLE', ok:false});
}

// ── ERASE FLOW ───────────────────────────────────────────
var eraseTmr = null;
var erasePhase = 'idle';

function resetEraseUI() {
  erasePhase = 'idle';
  clearTimeout(eraseTmr);
  document.getElementById('erase-modal-overlay').classList.remove('visible');
  setVisible('erase-scanning', false);
  var r = document.getElementById('erase-result');
  r.classList.remove('visible','ok','err');
}

function setVisible(id, show) {
  var el = document.getElementById(id);
  if (!el) return;
  if (show) el.classList.add('visible');
  else       el.classList.remove('visible');
}

function showEraseConfirm() {
  if (nfcCurrentState === 'off' || nfcCurrentState === 'unavailable') {
    toast('⚠️ NFC indisponível — ative primeiro'); return;
  }
  erasePhase = 'confirm';
  document.getElementById('erase-modal-overlay').classList.add('on');
}

function cancelEraseConfirm() {
  document.getElementById('erase-modal-overlay').classList.remove('on');
  erasePhase = 'idle';
}

function handleOverlayClick(e) {
  if (e.target === document.getElementById('erase-modal-overlay')) {
    cancelEraseConfirm();
  }
}

function startErase() {
  document.getElementById('erase-modal-overlay').classList.remove('on');
  erasePhase = 'scanning';
  setVisible('erase-scanning', true);
  document.getElementById('erase-scan-label').textContent = 'AGUARDANDO TAG';
  document.getElementById('erase-scan-hint').textContent  = 'Aproxime a tag NFC para apagar';

  eraseTmr = setTimeout(function() {
    document.getElementById('erase-scan-label').textContent = 'APAGANDO...';
    document.getElementById('erase-scan-hint').textContent  = 'Não remova a tag';
    eraseTmr = setTimeout(function() { finishErase(true); }, 900);
  }, 1400);
}

function cancelErase() {
  clearTimeout(eraseTmr);
  resetEraseUI();
  toast('⏹ Limpeza cancelada');
}

function finishErase(ok) {
  erasePhase = ok ? 'done' : 'error';
  clearTimeout(eraseTmr);
  setVisible('erase-scanning', false);

  var r = document.getElementById('erase-result');
  r.classList.add('visible');
  r.classList.add(ok ? 'ok' : 'err');

  var ring = document.getElementById('erase-result-ring');
  ring.innerHTML = ok
    ? '<span class="mi-icon" style="font-size:18px">check</span>'
    : '<span class="mi-icon" style="font-size:18px">close</span>';

  document.getElementById('erase-result-label').textContent = ok ? 'Tag limpa com sucesso' : 'Falha na limpeza';
  document.getElementById('erase-result-hint').textContent  = ok
    ? 'NDEF apagado · tag pronta para gravação'
    : 'TAG_LOCKED ou fora de alcance · tente novamente';

  if (ok) {
    toast('🗑️ Tag limpa com sucesso');
    pushHist({icon:'📡', cat:'nfc', title:'NFC ERASE', meta:'NDEF apagado · tag vazia', ok:true});
  } else {
    toast('❌ Falha na limpeza — TAG_LOCKED');
    pushHist({icon:'📡', cat:'nfc', title:'NFC ERASE', meta:'TAG_LOCKED · operação cancelada', ok:false});
  }

  eraseTmr = setTimeout(function() { resetEraseUI(); }, 4000);
}

function simEraseOk()  { resetEraseUI(); setTimeout(function(){ finishErase(true);  }, 100); }
function simEraseErr() { resetEraseUI(); setTimeout(function(){ finishErase(false); }, 100); }

// ── HISTORY ──────────────────────────────────────────────
var hdata = [
  {icon:'📶',cat:'wifi',  title:'HTTP /sensor',   meta:'ESP32 (rede local) → 200 OK',        time:'09:42',ok:true},
  {icon:'📡',cat:'nfc',   title:'WFA WSC',        meta:'ssid: Academia_NFC · WPA2',         time:'09:41',ok:true},
  {icon:'📡',cat:'nfc',   title:'URI HTTPS',       meta:'https://www.nfc-lab.dev/tag/001',   time:'09:39',ok:true},
  {icon:'📡',cat:'nfc',   title:'URI HTTP',        meta:'http://www.academia.local/equip/01',time:'09:38',ok:true},
  {icon:'📡',cat:'nfc',   title:'TEXT/PLAIN',      meta:'Olá! Esta tag NFC identifica o...', time:'09:37',ok:true},
  {icon:'📡',cat:'nfc',   title:'OPEN_SCREEN',     meta:'action → history',                  time:'09:36',ok:true},
  {icon:'📡',cat:'nfc',   title:'EQUIPMENT',       meta:'id: leg_press_01',                  time:'09:33',ok:true},
  {icon:'🔵',cat:'ble',   title:'ESP32-NFC-Lab',  meta:'connect → RSSI -42dBm',             time:'09:30',ok:true},
  {icon:'☁️',cat:'api',   title:'SUPABASE QUERY',  meta:'leg_press_01 → 200 OK',             time:'09:29',ok:true},
  {icon:'📡',cat:'nfc',   title:'REGISTER_EVENT',  meta:'action → checkin',                  time:'09:22',ok:true},
  {icon:'🖨', cat:'print', title:'IMPRESSÃO',       meta:'comprovante leg_press',              time:'09:20',ok:true},
  {icon:'📡',cat:'nfc',   title:'OPEN_SCREEN',     meta:'action → workout',                  time:'09:10',ok:true},
  {icon:'📡',cat:'nfc',   title:'LEITURA NFC',     meta:'payload inválido',                  time:'09:05',ok:false},
  {icon:'🔵',cat:'ble',   title:'SENSOR_TEMP_01',  meta:'read → 23.4°C',                     time:'08:55',ok:true},
  {icon:'☁️',cat:'api',   title:'API TIMEOUT',     meta:'bench_press → 504',                 time:'08:50',ok:false},
  {icon:'📡',cat:'nfc',   title:'EQUIPMENT',       meta:'id: bench_press_02',                time:'08:40',ok:true},
  {icon:'🖨', cat:'print', title:'IMPRESSÃO',       meta:'comprovante bench',                  time:'08:38',ok:true},
  {icon:'🔌',cat:'native',title:'BATTERY LEVEL',   meta:'channel → 87%',                     time:'08:20',ok:true},
  {icon:'🔵',cat:'ble',   title:'BLE_PRINTER',     meta:'connect → RSSI -71dBm',             time:'08:10',ok:true},
  {icon:'☁️',cat:'api',   title:'SUPABASE QUERY',  meta:'usr_a1b2c3 → 200 OK',               time:'08:05',ok:true},
  {icon:'🔌',cat:'native',title:'DEVICE INFO',     meta:'channel → SDK v34',                 time:'08:00',ok:true},
];

var catIcon = {
  nfc:    'nfc',
  ble:    'bluetooth',
  api:    'cloud',
  print:  'print',
  native: 'power',
  wifi:   'wifi',
  err:    'error_outline',
};

function renderH(data) {
  document.getElementById('hlist').innerHTML = data.map(function(h) {
    var ic  = h.ok ? h.cat : 'err';
    var dot = h.ok ? 'ok' : 'fl';
    var ico = catIcon[ic] || 'radio_button_unchecked';
    var tt  = h.title.replace(/'/g,'') + ' — ' + h.meta.replace(/'/g,'').replace(/→/g,'to');
    return '<div class="hi" onclick="toast(\''+tt+'\')">'
      +'<div class="hic '+ic+'"><span class="mi-icon" style="font-size:18px">'+ico+'</span></div>'
      +'<div class="hbd"><div class="htl">'+h.title+'</div><div class="hmt">'+h.meta+'</div></div>'
      +'<div class="hrg"><div class="htm">'+h.time+'</div><div class="hdot '+dot+'"></div></div>'
      +'</div>';
  }).join('');
}

function pushHist(e) {
  var n = new Date();
  e.time = n.getHours().toString().padStart(2,'0')+':'+n.getMinutes().toString().padStart(2,'0');
  hdata.unshift(e);
  document.getElementById('hbdg').textContent = hdata.length + ' eventos';
  if (curFilterCat === 'todos') {
    renderH(hdata);
    var cnt = document.getElementById('hist-print-count');
    if (cnt) cnt.textContent = hdata.length;
  }
}

var curFilterCat   = 'todos';
var curFilterLabel = 'Todos';
function filt(el, cat) {
  document.querySelectorAll('.fch').forEach(function(c) { c.classList.remove('on'); });
  el.classList.add('on');
  curFilterCat = cat;
  curFilterLabel = el.textContent;
  var d = cat==='todos' ? hdata
        : cat==='err'   ? hdata.filter(function(h){ return !h.ok; })
        : hdata.filter(function(h){ return h.cat===cat; });
  renderH(d);
  var cnt = document.getElementById('hist-print-count');
  if (cnt) cnt.textContent = d.length;
}

// ── BLE ──────────────────────────────────────────────────
var devicePool = [
  {micon:'developer_board', name:'ESP32-NFC-Lab',    addr:'AC:67:B2:3F:11:EA'},
  {micon:'sensors',         name:'SENSOR_TEMP_01',   addr:'F0:18:98:AB:7C:22'},
  {micon:'print',           name:'BLE_PRINTER',      addr:'12:34:56:78:9A:BC'},
  {micon:'device_unknown',  name:'UNKNOWN_DEV',      addr:'00:11:22:33:44:55'},
  {micon:'headphones',      name:'Galaxy Buds Pro',  addr:'3C:5A:B4:9E:22:10'},
  {micon:'smartphone',      name:'iPhone de Marcos', addr:'88:C6:26:1A:0B:44'},
  {micon:'watch',           name:'Mi Band 7',        addr:'D4:36:39:AF:66:02'},
  {micon:'speaker',         name:'JBL Flip 6',       addr:'5C:F3:70:12:9D:E8'},
];
var devs = [];                          // resultado da última busca (varia a cada scan)
var connectedDeviceName = 'ESP32-NFC-Lab'; // conexão persiste independente do que aparece na busca

function sigFromRssi(rssi) {
  if (rssi > -60) return 's4';
  if (rssi > -75) return 's3';
  if (rssi > -85) return 's2';
  return 's1';
}
function shuffle(arr) {
  for (var i = arr.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
  }
  return arr;
}

function generateScanResults(forceEsp32) {
  var esp32 = devicePool.filter(function(d) { return d.name === 'ESP32-NFC-Lab'; })[0];
  var others = shuffle(devicePool.filter(function(d) { return d.name !== 'ESP32-NFC-Lab'; }).slice());
  var count = 2 + Math.floor(Math.random() * 3); // 2 a 4 outros dispositivos por perto
  var chosen = others.slice(0, count);

  var includeEsp32 = forceEsp32 || Math.random() < 0.8 || connectedDeviceName === 'ESP32-NFC-Lab';
  if (includeEsp32) chosen.unshift(esp32);

  return shuffle(chosen).map(function(d) {
    var rssi = -35 - Math.floor(Math.random() * 55); // -35 a -90 dBm
    return {
      micon: d.micon, name: d.name, addr: d.addr,
      rssi: rssi, sig: sigFromRssi(rssi),
      on: d.name === connectedDeviceName,
    };
  }).sort(function(a, b) { return b.rssi - a.rssi; }); // mais forte primeiro
}

function renderD() {
  document.getElementById('dlist').innerHTML = devs.map(function(d,i) {
    var rc = d.rssi>-60?'s':d.rssi>-75?'m':'w';
    return '<div class="di '+(d.on?'cn':'')+'" onclick="connDev('+i+')">'
      +'<div class="dic"><span class="mi-icon" style="font-size:18px">'+d.micon+'</span></div>'
      +'<div class="dbd"><div class="dnm">'+d.name+'</div><div class="da">'+d.addr+'</div>'+(d.on?'<span class="dbdg">CONECTADO</span>':'')+'</div>'
      +'<div class="drg"><div class="drs '+rc+'">'+d.rssi+' dBm</div>'
      +'<div class="sigb '+d.sig+'"><span></span><span></span><span></span><span></span></div></div>'
      +(d.on?'<button class="di-print-btn" title="Imprimir dados do dispositivo" onclick="event.stopPropagation();printBleDevice('+i+')"><span class="mi-icon" style="font-size:15px">print</span></button>':'')
      +'</div>';
  }).join('');
}
function connDev(i) {
  var d = devs[i];
  if (connectedDeviceName === d.name) {
    connectedDeviceName = null;
    toast('🔌 '+d.name+' — desconectado');
    pushHist({icon:'🔵',cat:'ble',title:d.name,meta:'disconnect',ok:true});
  } else {
    connectedDeviceName = d.name;
    toast('✅ '+d.name+' — conectado');
    pushHist({icon:'🔵',cat:'ble',title:d.name,meta:'connect → RSSI '+d.rssi+'dBm',ok:true});
  }
  devs.forEach(function(x) { x.on = (x.name === connectedDeviceName); });
  renderD();
}
var bleCurrentState = 'normal';   // hardware: unavailable | off | normal
var bleScanState    = 'idle';     // busca: idle | scanning | found | empty
var blePrevScanState = 'idle';
var bleScanTimer = null;

function setBleState(state) {
  bleCurrentState = state;
  ['unavailable','off','normal'].forEach(function(s) {
    var el = document.getElementById('ble-state-' + s);
    if (el) el.style.display = s === state ? 'block' : 'none';
  });
  if (state === 'normal') {
    clearTimeout(bleScanTimer);
    setBleScanState('idle');
  }
  updateBleBadge();
}

function updateBleBadge() {
  var badge = document.getElementById('ble-badge');
  if (!badge) return;
  if (bleCurrentState === 'unavailable') { badge.textContent = 'INDISPONÍVEL'; badge.className = 'badge re'; return; }
  if (bleCurrentState === 'off') { badge.textContent = 'DESATIVADO'; badge.className = 'badge re'; return; }
  var map = { idle:'PRONTO', scanning:'ESCANEANDO', found:'ENCONTRADOS', empty:'0 ENCONTRADOS' };
  var cls = { idle:'', scanning:'bl', found:'gr', empty:'' };
  badge.textContent = map[bleScanState];
  badge.className = 'badge ' + (cls[bleScanState] || '').trim();
}

function setBleScanState(state) {
  bleScanState = state;
  ['idle','scanning','found','empty'].forEach(function(s) {
    var el = document.getElementById('ble-scan-' + s);
    if (el) el.style.display = s === state ? 'block' : 'none';
  });
  updateBleBadge();
}

function startBleScan(mode) {
  if (bleCurrentState !== 'normal') return;
  clearTimeout(bleScanTimer);
  blePrevScanState = bleScanState;
  setBleScanState('scanning');
  bleScanTimer = setTimeout(function() { finishBleScan(mode); }, 2200);
}

function stopBleScan() {
  clearTimeout(bleScanTimer);
  setBleScanState(blePrevScanState === 'scanning' ? 'idle' : blePrevScanState);
  toast('⏹ Busca cancelada');
}

function finishBleScan(mode) {
  if (mode === 'empty') {
    devs = [];
    setBleScanState('empty');
    toast('🔍 Nenhum dispositivo encontrado');
    return;
  }
  devs = generateScanResults(mode === 'guaranteed');
  renderD();
  var count = devs.length;
  var countEl = document.getElementById('ble-found-count');
  if (countEl) countEl.textContent = count + (count === 1 ? ' dispositivo encontrado' : ' dispositivos encontrados');
  setBleScanState('found');
  toast('✅ Busca concluída — ' + count + ' encontrados');
}

function simBleUnavailable() {
  setBleState('unavailable');
  pushHist({icon:'🚫', cat:'ble', title:'BLE INDISPONÍVEL', meta:'FlutterBluePlus.isSupported → false', ok:false});
  toast('🚫 Este dispositivo não possui Bluetooth');
}
function simBleOff() {
  clearTimeout(bleScanTimer);
  setBleState('off');
  toast('📴 Bluetooth desativado no dispositivo');
}
function simBleOn() {
  setBleState('normal');
  toast('✅ Bluetooth ativado');
}

// ── BACKEND ──────────────────────────────────────────────
var apiMocks = [
  {id:'leg_press_01',   name:'Leg Press',   muscle:'Quadríceps', last_weight:80, next_weight:85, reps:12},
  {id:'bench_press_02', name:'Supino Reto', muscle:'Peitoral',   last_weight:60, next_weight:65, reps:10},
  {id:'pull_down_03',   name:'Puxada Alta', muscle:'Dorsais',    last_weight:50, next_weight:55, reps:12},
];
var aIdx = 0, backendRunning = false;

function findEquipment(id) {
  if (id) {
    var found = apiMocks.filter(function(m) { return m.id === id; })[0];
    if (found) return found;
  }
  var r = apiMocks[aIdx % apiMocks.length]; aIdx++;
  return r;
}

function resetBackendSteps() {
  ['1','2','3','4','5'].forEach(function(n) {
    var c = document.getElementById('fc'+n);
    if (c) { c.textContent = 'AGUARDANDO'; c.className = 'fc wait'; }
    var s = document.getElementById('fs'+n);
    if (s) s.classList.remove('ok');
  });
}

function markStep(n, text, cls) {
  var c = document.getElementById('fc'+n), s = document.getElementById('fs'+n);
  if (c) { c.textContent = text; c.className = 'fc ' + cls; }
  if (s) s.classList.toggle('ok', cls === 'ok');
}

function runBackendQuery(id, offline) {
  if (backendRunning) return;
  if (backendConnState === 'loading') return;
  if (backendConnState === 'err' && !offline) return;
  backendRunning = true;
  resetBackendSteps();

  var slow = backendConnState === 'warn' && !offline;
  var d1 = slow ? 3200 : 1400;
  var d2 = slow ? 1800 : 900;

  markStep(1, 'OK', 'ok');
  markStep(2, 'OK', 'ok');
  markStep(3, 'CONSULTANDO', 'run');
  toast(slow ? '📡 Consultando Supabase (conexão lenta)...' : '📡 Consultando Supabase...');

  setTimeout(function() {
    if (offline) {
      markStep(3, 'ERRO DE REDE', 'err');
      toast('⚠️ Falha de conexão — buscando no cache Hive');
      pushHist({icon:'☁️',cat:'api',title:'SUPABASE QUERY',meta:(id||'equipamento')+' → erro de rede',ok:false});

      setTimeout(function() {
        markStep(4, 'CACHE HIVE', 'run');
        var r = findEquipment(id);
        document.getElementById('apires').innerHTML = fmtJ(r);
        var chip = document.getElementById('apichip');
        chip.textContent = 'CACHE OFFLINE'; chip.className = 'rchip warn';
        pushHist({icon:'💾',cat:'api',title:'EQUIPMENT_CACHE',meta:r.id+' ← equipment_cache (Hive)',ok:true});

        setTimeout(function() {
          markStep(4, 'OK (CACHE)', 'ok');
          markStep(5, 'OK', 'ok');
          toast('✅ Dados exibidos a partir do cache offline');
          finishBackendRun();
        }, 900);
      }, 1100);
    } else {
      markStep(3, 'OK', 'ok');
      markStep(4, 'EXIBINDO', 'run');
      var r = findEquipment(id);
      document.getElementById('apires').innerHTML = fmtJ(r);
      var chip = document.getElementById('apichip');
      chip.textContent = 'SUCESSO'; chip.className = 'rchip ok';
      pushHist({icon:'☁️',cat:'api',title:'SUPABASE QUERY',meta:r.id+' → 200 OK'+(slow?' (lento)':''),ok:true});

      setTimeout(function() {
        markStep(4, 'OK', 'ok');
        markStep(5, 'OK', 'ok');
        toast('✅ Dados exibidos e histórico salvo');
        finishBackendRun();
      }, d2);
    }
  }, d1);
}

function finishBackendRun() {
  setTimeout(function() {
    resetBackendSteps();
    document.getElementById('apichip').textContent = '—';
    document.getElementById('apichip').className = 'rchip idle';
    document.getElementById('apires').innerHTML = 'Nenhuma consulta ainda. Toque em "Simular Leitura NFC" ou leia uma tag de equipamento no Nível 1.';
    document.getElementById('apires').style.cssText = 'color:var(--on-surface-v);font-style:italic;font-family:var(--font);font-size:12px';
    backendRunning = false;
  }, 3200);
}

// ── NATIVE ───────────────────────────────────────────────
var batVals = [87,91,73,65,100,42,55], bIdx = 0;
function callNative() {
  var el = document.getElementById('batval');
  el.style.opacity = '.3';
  toast('🔌 Chamando hw_lab/device...');
  setTimeout(function() {
    var v = batVals[bIdx % batVals.length]; bIdx++;
    el.textContent = v + '%';
    el.style.opacity = '1';
    el.style.color = v>60 ? 'var(--success)' : v>30 ? 'var(--warning)' : 'var(--error)';
    pushHist({icon:'🔌',cat:'native',title:'BATTERY LEVEL',meta:'channel → '+v+'%',ok:true});
    toast('✅ Retorno nativo: '+v+'%');
  }, 900);
}

// ── ACTIONS ──────────────────────────────────────────────
function resetActionsScreen() {
  document.getElementById('actions-waiting').style.display = 'block';
  document.getElementById('actions-result').style.display = 'none';
  document.getElementById('action-confirm-overlay').classList.remove('on');
  pendingMock = null;
  resetExecRows();
  tagIdx = 0;
  renderActionsNfcGate();
}

function actionsSimUnavailable() {
  simNfcUnavailable();
  resetActionsScreen();
}
function actionsSimOff() {
  simNfcOff();
  resetActionsScreen();
}
function actionsSimOn() {
  simNfcOn();
  resetActionsScreen();
}

function renderActionsNfcGate() {
  var gate = document.getElementById('actions-nfc-gate');
  var startBtn = document.querySelector('#actions-waiting .nfc-empty-action');
  if (nfcCurrentState === 'unavailable') {
    gate.style.display = 'block';
    gate.innerHTML = '📵 Este dispositivo não possui hardware NFC — leitura indisponível.';
    startBtn.style.opacity = '.5';
  } else if (nfcCurrentState === 'off') {
    gate.style.display = 'block';
    gate.innerHTML = '⚠️ NFC está desativado. Ative-o nas configurações do dispositivo para continuar.'
      + '<div style="margin-top:10px"><button class="btn" style="width:100%;background:var(--error);color:var(--error-c);padding:9px 14px;font-size:12px" onclick="actionsSimOn()">'
      + '<span class="mi-icon" style="font-size:14px;vertical-align:middle;margin-right:5px">settings</span>Abrir Configurações</button></div>';
    startBtn.style.opacity = '.5';
  } else {
    gate.style.display = 'none';
    startBtn.style.opacity = '1';
  }
}

function startActionsRead() {
  if (nfcCurrentState === 'off' || nfcCurrentState === 'unavailable') {
    toast('⚠️ NFC indisponível — ative primeiro');
    return;
  }
  document.getElementById('actions-waiting').style.display = 'none';
  document.getElementById('actions-result').style.display = 'block';
  toast('🔎 Tag detectada, processando...');
  simNextTag();
}

var actNoteSuccess = 'As 5 ações continuam visíveis pra mostrar tudo que o executor sabe fazer, mas não são clicáveis: só a que veio no campo <span style="font-family:var(--mono)">action</span> do payload roda (chip <b>OK</b>). As demais ficam marcadas <b>—</b> (não disparadas) nessa leitura. Toque em "Simular próxima tag" pra ver outro exemplo — repare que <span style="font-family:var(--mono)">open_screen → history</span> navega de verdade pra aba Histórico.';
var actNoteError = 'O parser rejeitou a tag antes de chegar ao executor. Por isso <b>nenhuma</b> ação foi disparada — as 5 continuam listadas abaixo, todas marcadas <b>—</b>, só pra deixar claro o que o executor faria se a leitura tivesse sido válida.';

function resetExecRows() {
  document.querySelectorAll('#exec-list .action-row').forEach(function(r) {
    r.classList.remove('done', 'running');
    var chip = r.querySelector('.rchip');
    chip.className = 'rchip idle';
    chip.textContent = '—';
  });
  document.querySelectorAll('.exec-detail').forEach(function(d) {
    d.classList.remove('open');
    d.innerHTML = '';
  });
}

function highlightExecDone(mock) {
  resetExecRows();
  if (!mock) return;
  var row = document.getElementById('exec-' + mock.action);
  if (!row) return;
  row.classList.add('done');
  var chip = row.querySelector('.rchip');
  chip.className = 'rchip ok';
  chip.textContent = 'OK';
  showExecDetail(mock, 'done');
}

var lastMock = null;

function showActionState(name, btn) {
  document.getElementById('actions-success').style.display = name === 'success' ? 'block' : 'none';
  document.getElementById('actions-error').style.display = name === 'error' ? 'block' : 'none';
  document.querySelectorAll('#s-actions .sw-btn').forEach(function(b) { b.classList.remove('active'); });
  btn.classList.add('active');

  document.getElementById('actions-note').innerHTML = name === 'error' ? actNoteError : actNoteSuccess;
  if (name === 'error') {
    resetExecRows();
  } else {
    highlightExecDone(lastMock);
  }
}

var tagMocks = [
  {action:'open_screen',    type:'action',    detailKey:'screen', detailVal:'history'},
  {action:'register_event', type:'action',    detailKey:'event',  detailVal:'checkin'},
  {action:'api_call',       type:'equipment', detailKey:'id',     detailVal:'leg_press_01'},
  {action:'ble_command',    type:'action',    detailKey:'command', detailVal:'LED_ON'},
  {action:'print_receipt',  type:'equipment', detailKey:'id',     detailVal:'bench_press_02'},
];
var tagIdx = 0;
var pendingMock = null;

var actionConfirmMeta = {
  open_screen:    {icon:'explore',      text:function(v){ return 'Isso vai navegar para a tela "' + v + '".'; }},
  register_event: {icon:'edit_note',    text:function(v){ return 'Isso vai salvar o evento "' + v + '" no histórico local.'; }},
  api_call:       {icon:'cloud_upload', text:function(v){ return 'Isso vai consultar o backend com o ID "' + v + '".'; }},
  ble_command:    {icon:'bluetooth',    text:function(v){ return 'Isso vai enviar o comando "' + v + '" para o ESP32-NFC-Lab via BLE.'; }},
  print_receipt:  {icon:'print',        text:function(v){ return 'Isso vai gerar e enviar um comprovante para "' + v + '".'; }},
};

function simNextTag() {
  if (nfcCurrentState === 'off' || nfcCurrentState === 'unavailable') {
    toast('⚠️ NFC indisponível — ative primeiro');
    return;
  }
  var mock = tagMocks[tagIdx % tagMocks.length]; tagIdx++;

  document.getElementById('actions-success').style.display = 'block';
  document.getElementById('actions-error').style.display = 'none';
  document.querySelectorAll('#s-actions .sw-btn').forEach(function(b) { b.classList.remove('active'); });
  var successBtn = document.querySelector('#s-actions .sw-btn:first-child');
  if (successBtn) successBtn.classList.add('active');
  document.getElementById('actions-note').innerHTML = actNoteSuccess;

  document.getElementById('tag-json').innerHTML =
    '<span class="jk">"version"</span>: <span class="jn">1</span>,\n' +
    '<span class="jk">"type"</span>: <span class="js">"' + mock.type + '"</span>,\n' +
    '<span class="jk">"action"</span>: <span class="js">"' + mock.action + '"</span>,\n' +
    '<span class="jk">"' + mock.detailKey + '"</span>: <span class="js">"' + mock.detailVal + '"</span>';

  document.getElementById('parsed-fields').innerHTML = [
    {k:'version', v:'1',            color:'var(--tertiary)'},
    {k:'type',    v:mock.type,      color:'var(--primary)'},
    {k:'action',  v:mock.action,    color:'var(--primary)'},
    {k:mock.detailKey, v:mock.detailVal, color:'var(--primary)'},
  ].map(function(f, i, arr) {
    var border = i < arr.length - 1 ? 'border-bottom:1px solid var(--bd)' : '';
    return '<div style="display:flex;justify-content:space-between;padding:8px 0;' + border + '">'
      + '<span style="font-family:var(--mono);font-size:10px;color:var(--on-surface-v)">' + f.k + '</span>'
      + '<span style="font-family:var(--mono);font-size:12px;font-weight:600;color:' + f.color + '">' + f.v + '</span>'
      + '</div>';
  }).join('');

  resetExecRows();
  toast('🔎 Nova tag lida → ' + mock.action);
  openActionConfirm(mock);
}

function mockFor(action) {
  for (var i = 0; i < tagMocks.length; i++) {
    if (tagMocks[i].action === action) return tagMocks[i];
  }
  return null;
}

function triggerActionRow(action) {
  var mock = mockFor(action);
  if (!mock) return;
  openActionConfirm(mock);
}

function isEsp32Connected() {
  return connectedDeviceName === 'ESP32-NFC-Lab';
}

var actionConfirmMode = 'normal'; // 'normal' | 'blocked'

function openActionConfirm(mock) {
  if (mock.action === 'ble_command' && !isEsp32Connected()) {
    pendingMock = mock;
    actionConfirmMode = 'blocked';
    document.getElementById('action-confirm-ico').style.background = 'var(--error-container)';
    document.getElementById('action-confirm-ico').style.color = 'var(--error)';
    document.getElementById('action-confirm-icon-glyph').textContent = 'bluetooth_disabled';
    document.getElementById('action-confirm-title').textContent = 'ESP32 não conectado';
    document.getElementById('action-confirm-name').textContent = 'ble_command';
    document.getElementById('action-confirm-detail').innerHTML = 'Conecte o <strong>ESP32-NFC-Lab</strong> na tela Bluetooth antes de executar esse comando.';
    document.getElementById('action-confirm-confirm-btn').textContent = 'Ir para Bluetooth';
    document.getElementById('action-confirm-overlay').classList.add('on');
    return;
  }
  pendingMock = mock;
  actionConfirmMode = 'normal';
  var meta = actionConfirmMeta[mock.action];
  document.getElementById('action-confirm-ico').style.background = 'var(--primary-fixed)';
  document.getElementById('action-confirm-ico').style.color = 'var(--primary)';
  document.getElementById('action-confirm-title').textContent = 'Executar ação?';
  document.getElementById('action-confirm-name').textContent = mock.action;
  document.getElementById('action-confirm-detail').textContent = meta.text(mock.detailVal);
  document.getElementById('action-confirm-icon-glyph').textContent = meta.icon;
  document.getElementById('action-confirm-confirm-btn').textContent = 'Executar';
  document.getElementById('action-confirm-overlay').classList.add('on');
}

function cancelActionConfirm() {
  document.getElementById('action-confirm-overlay').classList.remove('on');
  if (actionConfirmMode === 'normal' && pendingMock) toast('❌ Ação "' + pendingMock.action + '" cancelada');
  pendingMock = null;
  actionConfirmMode = 'normal';
}

function handleActionOverlayClick(e) {
  if (e.target === document.getElementById('action-confirm-overlay')) cancelActionConfirm();
}

function confirmActionExecute() {
  document.getElementById('action-confirm-overlay').classList.remove('on');
  if (actionConfirmMode === 'blocked') {
    pendingMock = null;
    actionConfirmMode = 'normal';
    toast('🔵 Abrindo Bluetooth para conectar o ESP32...');
    nav('ble', 3);
    return;
  }
  if (!pendingMock) return;
  runExecutedAction(pendingMock);
  pendingMock = null;
}

function showExecDetail(mock, phase) {
  document.querySelectorAll('.exec-detail').forEach(function(d) {
    if (d.id !== 'exec-detail-' + mock.action) { d.classList.remove('open'); d.innerHTML = ''; }
  });
  var el = document.getElementById('exec-detail-' + mock.action);
  if (!el) return;
  el.innerHTML = buildDetailHTML(mock, phase);
  el.classList.add('open');
}

function buildDetailHTML(mock, phase) {
  var running = phase === 'running';
  var statusClass = running ? 'exec-detail-status' : 'exec-detail-status ok';
  var dot = '<span class="exec-dot"></span>';
  var now = new Date().toLocaleTimeString('pt-BR');

  if (mock.action === 'open_screen') {
    var status = running
      ? dot + ' Navegando para "' + mock.detailVal + '"...'
      : '✓ Tela "' + mock.detailVal + '" aberta com sucesso';
    return '<div class="exec-detail-inner"><div class="' + statusClass + '">' + status + '</div></div>';
  }

  if (mock.action === 'register_event') {
    var status = running
      ? dot + ' Gravando no banco local (sqflite)...'
      : '✓ Evento salvo no histórico local';
    return '<div class="exec-detail-inner">'
      + '<div class="exec-detail-row"><span>evento</span><span class="v">' + mock.detailVal + '</span></div>'
      + '<div class="exec-detail-row"><span>timestamp</span><span class="v">' + now + '</span></div>'
      + '<div class="' + statusClass + '">' + status + '</div>'
      + '</div>';
  }

  if (mock.action === 'api_call') {
    var req = '<div class="exec-req">GET /equipment/' + mock.detailVal + '</div>';
    if (running) {
      return '<div class="exec-detail-inner">' + req
        + '<div class="' + statusClass + '">' + dot + ' Aguardando resposta do servidor...</div></div>';
    }
    var res = '<div class="exec-res">{ "status": 200,\n  "id": "' + mock.detailVal + '",\n  "available": true }</div>';
    return '<div class="exec-detail-inner">' + req + res
      + '<div class="' + statusClass + '">✓ 200 OK — dados recebidos</div></div>';
  }

  if (mock.action === 'ble_command') {
    var req = '<div class="exec-req">ESP32-NFC-Lab ← ' + mock.detailVal + '</div>';
    if (running) {
      return '<div class="exec-detail-inner">' + req
        + '<div class="' + statusClass + '">' + dot + ' Enviando comando via BLE...</div></div>';
    }
    return '<div class="exec-detail-inner">' + req
      + '<div class="' + statusClass + '">✓ Comando executado no ESP32</div></div>';
  }

  if (mock.action === 'print_receipt') {
    var receipt = '<div class="mini-receipt">'
      + 'NFC LAB — COMPROVANTE<br>------------------------<br>'
      + 'ID: ' + mock.detailVal + '<br>' + now
      + '</div>';
    var status = running
      ? dot + ' Enviando para impressora térmica...'
      : '✓ Comprovante impresso';
    return '<div class="exec-detail-inner">' + receipt
      + '<div class="' + statusClass + '">' + status + '</div></div>';
  }

  return '';
}

function runExecutedAction(mock) {
  var row = document.getElementById('exec-' + mock.action);
  var chip = row.querySelector('.rchip');
  row.classList.add('running');
  chip.className = 'rchip run';
  chip.textContent = 'EXEC';
  showExecDetail(mock, 'running');

  setTimeout(function() {
    row.classList.remove('running');
    row.classList.add('done');
    chip.className = 'rchip ok';
    chip.textContent = 'OK';
    lastMock = mock;
    showExecDetail(mock, 'done');

    if (mock.action === 'open_screen') {
      toast('✅ Navegando para → ' + mock.detailVal);
      if (mock.detailVal === 'history') {
        setTimeout(function() { nav('hist', 2); }, 500);
      }
    } else if (mock.action === 'register_event') {
      toast('✅ Evento registrado → ' + mock.detailVal);
      pushHist({icon:'⚡', cat:'nfc', title:'REGISTER_EVENT', meta:mock.detailVal + ' salvo no histórico', ok:true});
    } else if (mock.action === 'api_call') {
      toast('✅ Consultando API → ' + mock.detailVal);
      pushHist({icon:'⚡', cat:'nfc', title:'CALL_API', meta:'backend → ' + mock.detailVal, ok:true});
    } else if (mock.action === 'ble_command') {
      toast('✅ Comando BLE enviado → ' + mock.detailVal);
      pushHist({icon:'⚡', cat:'ble', title:'BLE_COMMAND', meta:'ESP32-NFC-Lab ← ' + mock.detailVal, ok:true});
    } else if (mock.action === 'print_receipt') {
      toast('✅ Imprimindo comprovante → ' + mock.detailVal);
      pushHist({icon:'⚡', cat:'nfc', title:'PRINT_RECEIPT', meta:'comprovante ' + mock.detailVal, ok:true});
    }
  }, 900);
}

// ── FLUXOS COMPLETOS (GUIA) ────────────────────────────────────
var flowDefs = {
  ble_full: {
    icon: 'bluetooth_connected',
    iconBg: 'var(--info-container)',
    iconColor: 'var(--on-info-container)',
    title: 'NFC → BLE → ESP32',
    subtitle: '10 passos · Nível 2 + 5',
    steps: [
      'Usuário aproxima tag NFC do celular',
      'NfcService lê o payload JSON da tag',
      'NfcPayloadParser interpreta: action = "ble_command"',
      'NfcActionExecutor chama BleService.writeCommand()',
      'BleService encontra o ESP32 já conectado',
      'Envia a string "LED_ON" para a Characteristic do ESP32',
      'ESP32 recebe via onWrite() e acende o LED',
      'ESP32 envia confirmação via notify()',
      'Flutter recebe a confirmação via notificationsStream()',
      'HistoryService.saveEvent() registra a operação'
    ],
    doneText: 'ESP32 confirmou o comando e o evento foi salvo no histórico.',
    onDone: function() {
      pushHist({icon:'⚡', cat:'ble', title:'FLUXO BLE → ESP32', meta:'NFC → LED_ON → notify() → histórico', ok:true});
    }
  },
  backend_full: {
    icon: 'cloud_done',
    iconBg: 'var(--success-container)',
    iconColor: 'var(--on-success-container)',
    title: 'NFC → Backend (Supabase)',
    subtitle: '6 passos · Nível 3',
    steps: [
      'Usuário aproxima tag NFC do celular',
      'App extrai o payload { type: "equipment", id }',
      'EquipmentRepository.getById(id) consulta a tabela equipments no Supabase',
      'Resposta da API é salva no cache local (Hive: equipment_cache)',
      'BackendPage exibe os dados reais do equipamento na tela',
      'HistoryService.saveEvent() registra o sucesso da consulta'
    ],
    doneText: 'Dados do equipamento consultados no Supabase e cacheados no Hive.',
    onDone: function() {
      pushHist({icon:'⚡', cat:'api', title:'FLUXO NFC → BACKEND', meta:'Supabase → cache Hive → histórico', ok:true});
    }
  },
  backend_offline: {
    icon: 'cloud_off',
    iconBg: 'var(--secondary-fixed)',
    iconColor: 'var(--secondary)',
    title: 'NFC → Backend (offline / cache)',
    subtitle: '6 passos · Nível 3 + 6',
    steps: [
      'Usuário aproxima tag NFC do celular',
      'App extrai o payload { type: "equipment", id }',
      'EquipmentRepository.getById(id) tenta consultar o Supabase e falha (sem internet)',
      'Repository recupera os dados salvos anteriormente no cache Hive',
      'BackendPage exibe os dados do cache, com aviso de "offline"',
      'HistoryService.saveEvent() registra o evento com origem "cache"'
    ],
    doneText: 'Falha no Supabase tratada com fallback para o cache Hive.',
    onDone: function() {
      pushHist({icon:'⚡', cat:'api', title:'FLUXO OFFLINE-FIRST', meta:'Supabase falhou → fallback cache Hive', ok:false});
    }
  },
  print_full: {
    icon: 'print',
    iconBg: 'var(--warning-container)',
    iconColor: 'var(--on-warning-container)',
    title: 'NFC → Impressora térmica',
    subtitle: '6 passos · Nível 4',
    steps: [
      'Usuário aproxima tag NFC do celular',
      'NfcPayloadParser interpreta a ação: action = "print_receipt"',
      'App consulta o Supabase para buscar os dados do equipamento',
      'HistoryService.saveEvent() salva o evento no Hive',
      'EscPosBuilder monta o comprovante formatado (bytes ESC/POS)',
      'PrinterService envia os bytes via Bluetooth para a impressora térmica 58mm'
    ],
    doneText: 'Comprovante montado e enviado para a impressora térmica.',
    onDone: function() {
      pushHist({icon:'⚡', cat:'print', title:'FLUXO NFC → IMPRESSÃO', meta:'Supabase → Hive → EscPosBuilder → BT', ok:true});
    }
  },
  grand_full: {
    icon: 'auto_awesome',
    iconBg: 'var(--primary-fixed)',
    iconColor: 'var(--primary)',
    title: 'Fluxo completo: NFC → BLE → API → Impressão',
    subtitle: '7 passos · Fase 10 (avançado)',
    steps: [
      'Usuário aproxima uma tag NFC com automação multi-etapa',
      'NfcActionExecutor identifica a sequência encadeada de ações',
      'Envia comando BLE para o ESP32 e aguarda confirmação via notify()',
      'Consulta a API (Supabase) para buscar os dados do equipamento vinculado',
      'EscPosBuilder monta o comprovante com os dados retornados',
      'PrinterService envia o comprovante para a impressora térmica via Bluetooth',
      'HistoryService.saveEvent() registra o fluxo completo, de ponta a ponta'
    ],
    doneText: 'Automação completa: BLE + API + impressão registrados no histórico.',
    onDone: function() {
      pushHist({icon:'⚡', cat:'nfc', title:'FLUXO COMPLETO (AVANÇADO)', meta:'BLE → API → impressão → histórico', ok:true});
    }
  }
};

var currentFlowId = null;
var flowRunning = false;

function openFlowSim(id) {
  var def = flowDefs[id];
  if (!def) return;
  currentFlowId = id;
  flowRunning = false;

  document.getElementById('flow-sim-ico').style.background = def.iconBg;
  document.getElementById('flow-sim-ico').style.color = def.iconColor;
  document.getElementById('flow-sim-icon-glyph').textContent = def.icon;
  document.getElementById('flow-sim-title').textContent = def.title;
  document.getElementById('flow-sim-subtitle').textContent = def.subtitle;
  document.getElementById('flow-sim-done-text').textContent = def.doneText;
  document.getElementById('flow-sim-done-note').classList.remove('on');

  var stepsHtml = def.steps.map(function(s, i) {
    return '<div class="flow-step" id="flow-step-' + i + '">'
      + '<div style="position:relative">'
      + '<div class="flow-step-num" id="flow-step-num-' + i + '">' + (i + 1) + '</div>'
      + '<div class="flow-step-line"></div>'
      + '</div>'
      + '<div class="flow-step-text">' + s + '</div>'
      + '</div>';
  }).join('');
  document.getElementById('flow-sim-steps').innerHTML = stepsHtml;

  var btn = document.getElementById('flow-sim-run-btn');
  btn.disabled = false;
  btn.innerHTML = '<span class="mi-icon" style="font-size:16px;display:inline;vertical-align:middle;margin-right:5px">play_arrow</span>Simular fluxo';

  document.getElementById('flow-sim-overlay').classList.add('on');
}

function closeFlowSim() {
  document.getElementById('flow-sim-overlay').classList.remove('on');
  currentFlowId = null;
  flowRunning = false;
}

function handleFlowOverlayClick(e) {
  if (e.target === document.getElementById('flow-sim-overlay')) closeFlowSim();
}

function runFlowSim() {
  if (flowRunning || !currentFlowId) return;
  var def = flowDefs[currentFlowId];
  if (!def) return;
  flowRunning = true;

  document.querySelectorAll('.flow-step').forEach(function(el) { el.classList.remove('run', 'done'); });
  document.getElementById('flow-sim-done-note').classList.remove('on');

  var btn = document.getElementById('flow-sim-run-btn');
  btn.disabled = true;
  btn.innerHTML = '<span class="mi-icon" style="font-size:16px;display:inline;vertical-align:middle;margin-right:5px">hourglass_top</span>Simulando...';

  var delay = 480;
  def.steps.forEach(function(_, i) {
    setTimeout(function() {
      var el = document.getElementById('flow-step-' + i);
      var numEl = document.getElementById('flow-step-num-' + i);
      if (i > 0) {
        var prev = document.getElementById('flow-step-' + (i - 1));
        prev.classList.remove('run');
        prev.classList.add('done');
        document.getElementById('flow-step-num-' + (i - 1)).innerHTML = '<span class="mi-icon" style="font-size:15px">check</span>';
      }
      el.classList.add('run');
      var stepsEl = document.getElementById('flow-sim-steps');
      stepsEl.scrollTop = el.offsetTop - 40;
    }, delay * i);
  });

  var totalSteps = def.steps.length;
  setTimeout(function() {
    var last = document.getElementById('flow-step-' + (totalSteps - 1));
    last.classList.remove('run');
    last.classList.add('done');
    document.getElementById('flow-step-num-' + (totalSteps - 1)).innerHTML = '<span class="mi-icon" style="font-size:15px">check</span>';

    document.getElementById('flow-sim-done-note').classList.add('on');
    btn.disabled = false;
    btn.innerHTML = '<span class="mi-icon" style="font-size:16px;display:inline;vertical-align:middle;margin-right:5px">replay</span>Executar novamente';
    flowRunning = false;

    toast('✅ Fluxo "' + def.title + '" concluído');
    if (def.onDone) def.onDone();
  }, delay * totalSteps + 250);
}

// ── WI-FI HTTP (ESP32 como servidor REST) ─────────────────────
var wifiRunning = false;
var wifiMeta = {
  led_on:  {label:'GET /led/on',  json:'<span class="jk">"status"</span>: <span class="js">"led_on"</span>'},
  led_off: {label:'GET /led/off', json:'<span class="jk">"status"</span>: <span class="js">"led_off"</span>'},
  sensor:  {label:'GET /sensor',  json:function(){ return '<span class="jk">"sensor"</span>: <span class="jn">' + (200 + Math.floor(Math.random()*150)) + '</span>'; }},
};

function simWifi(endpoint) {
  if (wifiRunning) return;
  wifiRunning = true;

  document.querySelectorAll('#wifi-endpoints .action-row').forEach(function(r) {
    r.classList.remove('done','running');
    var chip = r.querySelector('.rchip');
    chip.className = 'rchip idle'; chip.textContent = '—';
  });

  var row  = document.getElementById('wifi-' + endpoint);
  var chip = row.querySelector('.rchip');
  row.classList.add('running');
  chip.className = 'rchip run';
  chip.textContent = 'GET';

  var meta = wifiMeta[endpoint];
  document.getElementById('wifichip').className = 'rchip run';
  document.getElementById('wifichip').textContent = '...';
  toast('📡 ' + meta.label + ' → aguardando ESP32...');

  setTimeout(function() {
    row.classList.remove('running');
    row.classList.add('done');
    chip.className = 'rchip ok';
    chip.textContent = '200';

    var json = typeof meta.json === 'function' ? meta.json() : meta.json;
    document.getElementById('wifires').innerHTML = json;
    document.getElementById('wifichip').className = 'rchip ok';
    document.getElementById('wifichip').textContent = '200 OK';
    document.getElementById('apist-wifi-l').textContent = (6 + Math.floor(Math.random()*10)) + 'ms';

    toast('✅ ' + meta.label + ' → 200 OK');
    pushHist({icon:'📶', cat:'wifi', title:'HTTP ' + meta.label.replace('GET ',''), meta:'ESP32 (rede local) → 200 OK', ok:true});
    wifiRunning = false;
  }, 700);
}

// ── SENSORES (Nível 8) ──────────────────────────────────────
var sensorMeta = {
  accel: {
    title:'Acelerômetro', pkg:'sensors_plus', type:'axis3', freq:'~60 Hz',
    filename:'accelerometer_service.dart',
    range:12,
    code:'<span class="ck">StreamSubscription</span>&lt;<span class="ct">AccelerometerEvent</span>&gt;? _sub;\n\n_sub = <span class="ck">accelerometerEventStream</span>().listen((event) {\n  setState(() {\n    _x = event.x; _y = event.y; _z = event.z;\n  });\n});',
  },
  gyro: {
    title:'Giroscópio', pkg:'sensors_plus', type:'axis3', freq:'~60 Hz',
    filename:'gyroscope_service.dart',
    range:3,
    code:'<span class="ck">StreamSubscription</span>&lt;<span class="ct">GyroscopeEvent</span>&gt;? _sub;\n\n_sub = <span class="ck">gyroscopeEventStream</span>().listen((event) {\n  setState(() {\n    _x = event.x; _y = event.y; _z = event.z; <span class="cs">// rad/s</span>\n  });\n});',
  },
  mag: {
    title:'Magnetômetro', pkg:'sensors_plus', type:'axis3', freq:'~10 Hz',
    filename:'magnetometer_service.dart',
    range:60,
    code:'<span class="ck">StreamSubscription</span>&lt;<span class="ct">MagnetometerEvent</span>&gt;? _sub;\n\n_sub = <span class="ck">magnetometerEventStream</span>().listen((event) {\n  setState(() {\n    _x = event.x; _y = event.y; _z = event.z; <span class="cs">// µT</span>\n  });\n});',
  },
  prox: {
    title:'Proximidade', pkg:'proximity_sensor', type:'binary', freq:'evento',
    filename:'proximity_service.dart',
    code:'<span class="ck">StreamSubscription</span>&lt;<span class="ct">int</span>&gt;? _sub;\n\n_sub = <span class="ct">ProximitySensor</span>.events.listen((event) {\n  setState(() {\n    _near = event > <span class="ct">0</span>; <span class="cs">// 0 = longe, &gt;0 = perto</span>\n  });\n});',
  },
  light: {
    title:'Luminosidade', pkg:'light_sensor', type:'lux', freq:'~5 Hz',
    filename:'light_service.dart',
    code:'<span class="ck">StreamSubscription</span>&lt;<span class="ct">int</span>&gt;? _sub;\n\n_sub = <span class="ct">LightSensor</span>.luxStream().listen((lux) {\n  setState(() => _lux = lux);\n});',
  },
  baro: {
    title:'Barômetro', pkg:'sensors_plus', type:'gauge', freq:'~5 Hz', min:950, max:1050,
    filename:'barometer_service.dart',
    code:'<span class="ck">StreamSubscription</span>&lt;<span class="ct">BarometerEvent</span>&gt;? _sub;\n\n_sub = <span class="ck">barometerEventStream</span>().listen((event) {\n  setState(() => _hpa = event.pressure); <span class="cs">// hPa</span>\n});',
  },
  ped: {
    title:'Pedômetro', pkg:'pedometer', type:'counter', freq:'evento',
    filename:'pedometer_service.dart',
    code:'<span class="ck">StreamSubscription</span>&lt;<span class="ct">StepCount</span>&gt;? _sub;\n\n_sub = <span class="ct">Pedometer</span>.stepCountStream.listen((event) {\n  setState(() => _steps = event.steps);\n});',
  },
};

var sensorState = {
  accel:{x:0,y:0,z:9.81}, gyro:{x:0,y:0,z:0}, mag:{x:12,y:-8,z:34},
  prox:{near:false}, light:{lux:320}, baro:{hpa:1013}, ped:{steps:0},
};
var sensorPaused   = false;
var sensorDetailKey = null;
var sensorHistory = { accel:[], gyro:[], mag:[], prox:[], light:[], baro:[], ped:[] };
var SENSOR_HIST_MAX = 24;

function pushSensorHistory(key, v) {
  var h = sensorHistory[key];
  h.push(v);
  if (h.length > SENSOR_HIST_MAX) h.shift();
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function stepSensors() {
  var a = sensorState.accel;
  a.x += (Math.random()-.5)*.5; a.x = clamp(a.x*.9, -2, 2);
  a.y += (Math.random()-.5)*.5; a.y = clamp(a.y*.9, -2, 2);
  a.z = 9.81 + (Math.random()-.5)*.3;
  pushSensorHistory('accel', Math.sqrt(a.x*a.x + a.y*a.y + a.z*a.z));

  var g = sensorState.gyro;
  g.x = (Math.random()-.5)*1.4; g.y = (Math.random()-.5)*1.4; g.z = (Math.random()-.5)*1.4;
  pushSensorHistory('gyro', Math.sqrt(g.x*g.x + g.y*g.y + g.z*g.z));

  var m = sensorState.mag;
  m.x = 12 + (Math.random()-.5)*8; m.y = -8 + (Math.random()-.5)*8; m.z = 34 + (Math.random()-.5)*8;
  pushSensorHistory('mag', Math.sqrt(m.x*m.x + m.y*m.y + m.z*m.z));

  if (Math.random() < .12) sensorState.prox.near = !sensorState.prox.near;
  pushSensorHistory('prox', sensorState.prox.near ? 1 : 0);

  var l = sensorState.light;
  l.lux = clamp(l.lux + (Math.random()-.5)*120, 4, 950);
  pushSensorHistory('light', l.lux);

  var b = sensorState.baro;
  b.hpa = clamp(b.hpa + (Math.random()-.5)*1.5, 995, 1030);
  pushSensorHistory('baro', b.hpa);

  if (Math.random() < .4) sensorState.ped.steps += Math.floor(Math.random()*3);
  pushSensorHistory('ped', sensorState.ped.steps);
}

function fmtAxisTile(k) {
  var s = sensorState[k], dec = k === 'mag' ? 0 : 2;
  var suf = k === 'mag' ? ' µT' : '';
  return 'X ' + s.x.toFixed(dec) + ' · Y ' + s.y.toFixed(dec) + ' · Z ' + s.z.toFixed(dec) + suf;
}

function refreshSensorTiles() {
  var accelEl = document.getElementById('sntile-accel'); if (accelEl) accelEl.textContent = fmtAxisTile('accel');
  var gyroEl  = document.getElementById('sntile-gyro');  if (gyroEl)  gyroEl.textContent  = fmtAxisTile('gyro');
  var magEl   = document.getElementById('sntile-mag');   if (magEl)   magEl.textContent   = fmtAxisTile('mag');
  var proxEl  = document.getElementById('sntile-prox');  if (proxEl)  proxEl.textContent  = sensorState.prox.near ? 'Perto' : 'Longe';
  var lightEl = document.getElementById('sntile-light'); if (lightEl) lightEl.textContent = Math.round(sensorState.light.lux) + ' lux';
  var baroEl  = document.getElementById('sntile-baro');  if (baroEl)  baroEl.textContent  = Math.round(sensorState.baro.hpa) + ' hPa';
  var pedEl   = document.getElementById('sntile-ped');   if (pedEl)   pedEl.textContent   = sensorState.ped.steps + ' passos desde a abertura';
}

function renderSensorHistory(key) {
  var wrap = document.getElementById('sd-spark');
  var rangeEl = document.getElementById('sd-hist-range');
  var countEl = document.getElementById('sd-hist-count');
  if (!wrap) return;
  var hist = sensorHistory[key] || [];
  if (!hist.length) { wrap.innerHTML = ''; rangeEl.textContent = 'min — · max —'; countEl.textContent = '0 amostras'; return; }
  var min = Math.min.apply(null, hist), max = Math.max.apply(null, hist);
  wrap.innerHTML = hist.map(function(v) {
    var pct = max > min ? (v - min) / (max - min) * 100 : 50;
    return '<div class="spark-bar" style="height:' + Math.max(pct, 4) + '%"></div>';
  }).join('');
  var dec = key === 'accel' || key === 'gyro' ? 2 : (key === 'prox' ? 0 : 1);
  rangeEl.textContent = 'min ' + min.toFixed(dec) + ' · max ' + max.toFixed(dec);
  countEl.textContent = hist.length + ' amostras';
}

function printSensorGraph(key) {
  key = key || sensorDetailKey; if (!key) return;
  var m = sensorMeta[key];
  var hist = sensorHistory[key] || [];
  if (hist.length < 2) { toast('⏳ Aguarde mais algumas leituras'); return; }
  var min = Math.min.apply(null, hist), max = Math.max.apply(null, hist);
  var levels = '▁▂▃▄▅▆▇█';
  var line = hist.map(function(v) {
    var idx = max > min ? Math.round((v - min) / (max - min) * (levels.length - 1)) : 0;
    return levels[idx];
  }).join('');
  var dec = key === 'accel' || key === 'gyro' ? 2 : (key === 'prox' ? 0 : 1);
  var body = receiptHeader('NFC LAB SYSTEM', m.title + ' — histórico')
    + '<div class="rc" style="font-size:22px;letter-spacing:1px;margin:8px 0;color:#214fc7">' + line + '</div>'
    + receiptRow('MÍNIMO', min.toFixed(dec))
    + receiptRow('MÁXIMO', max.toFixed(dec))
    + receiptRow('AMOSTRAS', hist.length + ' (~' + Math.round(hist.length*0.7) + 's)')
    + receiptFooter('Gráfico gerado pelo app');
  goPrint(body);
  toast('🖨 Preparando impressão do gráfico');
  pushHist({icon:'🖨', cat:'print', title:'IMPRESSÃO', meta:'gráfico ' + m.title, ok:true});
}

function openSensor(key) {
  sensorDetailKey = key;
  var m = sensorMeta[key];
  document.getElementById('sd-title').textContent = m.title;
  document.getElementById('sd-pkg').textContent    = m.pkg;
  document.getElementById('sd-freq').textContent   = m.freq;
  document.getElementById('sd-filename').textContent = m.filename;
  document.getElementById('sd-code').innerHTML     = m.code;
  document.getElementById('sd-badge').textContent  = 'AO VIVO';
  document.getElementById('sd-badge').className    = 'badge gr';

  var axisWrap = document.getElementById('sd-axis-wrap');
  var singleWrap = document.getElementById('sd-single-wrap');
  axisWrap.style.display   = m.type === 'axis3' ? 'block' : 'none';
  singleWrap.style.display = m.type === 'axis3' ? 'none'  : 'flex';

  sensorPaused = false;
  document.getElementById('sd-toggle').textContent = 'Pausar leitura';
  sub('sensor-detail');
  renderSensorDetail();
}

function renderSensorDetail() {
  var key = sensorDetailKey; if (!key) return;
  var m = sensorMeta[key], s = sensorState[key];
  renderSensorHistory(key);

  if (m.type === 'axis3') {
    ['x','y','z'].forEach(function(ax) {
      var v = s[ax];
      var pct = clamp(((v + m.range) / (m.range*2)) * 100, 0, 100);
      document.getElementById('sd-bar-'+ax).style.left  = Math.min(pct,50) + '%';
      document.getElementById('sd-bar-'+ax).style.width = Math.abs(pct-50) + '%';
      document.getElementById('sd-val-'+ax).textContent = v.toFixed(key === 'mag' ? 1 : 3);
    });
    return;
  }

  var icoEl = document.getElementById('sd-single-icoglyph');
  var valEl = document.getElementById('sd-single-val');
  var unitEl = document.getElementById('sd-single-unit');
  var barEl = document.getElementById('sd-single-bar');
  var hintEl = document.getElementById('sd-single-hint');
  var wrapIco = document.getElementById('sd-single-ico');

  if (m.type === 'binary') {
    var near = s.near;
    icoEl.textContent = near ? 'pan_tool' : 'social_distance';
    valEl.textContent = near ? 'PERTO' : 'LONGE';
    unitEl.textContent = '';
    barEl.style.left = '0%'; barEl.style.width = (near ? 90 : 10) + '%';
    wrapIco.style.background = near ? 'var(--warning-container)' : 'var(--primary-fixed)';
    wrapIco.style.color = near ? 'var(--on-warning-container)' : 'var(--primary)';
    hintEl.textContent = 'Threshold: distância < 5cm → PERTO';
  } else if (m.type === 'lux') {
    var lux = s.lux, dim = lux < 80;
    icoEl.textContent = dim ? 'brightness_2' : 'wb_sunny';
    valEl.textContent = Math.round(lux);
    unitEl.textContent = 'lux';
    barEl.style.left = '0%'; barEl.style.width = clamp(lux/1000*100, 2, 100) + '%';
    wrapIco.style.background = dim ? 'var(--secondary-fixed)' : 'var(--warning-container)';
    wrapIco.style.color = dim ? 'var(--secondary)' : 'var(--on-warning-container)';
    hintEl.textContent = dim ? 'Ambiente escuro' : 'Ambiente iluminado';
  } else if (m.type === 'gauge') {
    icoEl.textContent = 'compress';
    valEl.textContent = s.hpa.toFixed(1);
    unitEl.textContent = 'hPa';
    var pct = clamp((s.hpa - m.min) / (m.max - m.min) * 100, 0, 100);
    barEl.style.left = '0%'; barEl.style.width = pct + '%';
    wrapIco.style.background = 'rgba(0,97,128,.12)';
    wrapIco.style.color = 'var(--tertiary)';
    hintEl.textContent = 'Faixa típica: ' + m.min + '–' + m.max + ' hPa ao nível do mar';
  } else if (m.type === 'counter') {
    icoEl.textContent = 'directions_walk';
    valEl.textContent = s.steps;
    unitEl.textContent = 'passos';
    barEl.style.left = '0%'; barEl.style.width = clamp(s.steps/100*100, 2, 100) + '%';
    wrapIco.style.background = 'var(--primary-fixed)';
    wrapIco.style.color = 'var(--primary)';
    hintEl.textContent = '≈ ' + (s.steps*0.04).toFixed(1) + ' kcal estimadas nesta sessão';
  }
}

function toggleSensorSim() {
  sensorPaused = !sensorPaused;
  document.getElementById('sd-toggle').textContent = sensorPaused ? 'Retomar leitura' : 'Pausar leitura';
  var badge = document.getElementById('sd-badge');
  badge.textContent = sensorPaused ? 'PAUSADO' : 'AO VIVO';
  badge.className = sensorPaused ? 'badge am' : 'badge gr';
}

function simExtreme() {
  var key = sensorDetailKey; if (!key) return;
  var m = sensorMeta[key], s = sensorState[key];
  if (m.type === 'axis3') { s.x = m.range*.95; s.y = -m.range*.9; s.z = m.range*.6; }
  else if (m.type === 'binary') { s.near = true; }
  else if (m.type === 'lux') { s.lux = 950; }
  else if (m.type === 'gauge') { s.hpa = m.max; }
  else if (m.type === 'counter') { s.steps += 500; }
  renderSensorDetail();
  toast('⚡ Valor extremo simulado');
}

setInterval(function() {
  stepSensors();
  refreshSensorTiles();
  stepBattery();
  if (!sensorPaused && sensorDetailKey && document.getElementById('s-sensor-detail').classList.contains('on')) {
    renderSensorDetail();
  }
}, 700);

// ── INFO DO DISPOSITIVO (battery_plus / connectivity_plus) ──
var deviceState = { batt:82, charging:false, net:'wifi' };

function refreshBattery() {
  var bar  = document.getElementById('dib-bar');
  var pct  = document.getElementById('dib-pct');
  var st   = document.getElementById('dib-state');
  var ico  = document.getElementById('dib-ico');
  if (!bar) return;
  bar.style.width = deviceState.batt + '%';
  pct.textContent = Math.round(deviceState.batt) + '%';
  st.textContent  = deviceState.charging ? 'Carregando' : 'Descarregando';
  ico.textContent = deviceState.charging ? 'battery_charging_full' : (deviceState.batt < 20 ? 'battery_alert' : 'battery_full');
  ico.style.color = deviceState.charging ? 'var(--primary)' : (deviceState.batt < 20 ? 'var(--error)' : 'var(--success)');
  bar.className   = 'sd-bar-fill ' + (deviceState.batt < 20 && !deviceState.charging ? 'x' : 'y');
}

function toggleCharging() {
  deviceState.charging = !deviceState.charging;
  refreshBattery();
  toast(deviceState.charging ? '🔌 Carregador conectado' : '🔋 Carregador desconectado');
}

function stepBattery() {
  if (deviceState.charging) deviceState.batt = clamp(deviceState.batt + 0.15, 0, 100);
  else deviceState.batt = clamp(deviceState.batt - 0.03, 0, 100);
  refreshBattery();
}

var netMeta = {
  wifi:   { label:'Wi-Fi',        ico:'wifi',              ip:'192.168.0.24' },
  mobile: { label:'Dados móveis', ico:'signal_cellular_alt',ip:'10.42.18.6'   },
  off:    { label:'Offline',      ico:'wifi_off',           ip:'—'            },
};
function setNetwork(key) {
  deviceState.net = key;
  var m = netMeta[key];
  document.getElementById('din-type').textContent = m.label;
  document.getElementById('din-ip').textContent    = m.ip;
  document.getElementById('din-ico').textContent   = m.ico;
  document.getElementById('din-ico').style.color   = key === 'off' ? 'var(--error)' : 'var(--info)';
  ['wifi','mobile','off'].forEach(function(k) {
    document.getElementById('din-'+k).classList.toggle('active', k === key);
  });
}

// ── COMPROVANTE — conteúdo dinâmico (histórico / BLE / impressora / gráfico) ──
function receiptHeader(title, subtitle) {
  return '<div class="rc rb">' + title + '</div>'
    + (subtitle ? '<div class="rc" style="font-size:9px;color:#555">' + subtitle + '</div>' : '')
    + '<div class="rdv"></div>';
}
function receiptRow(k, v) { return '<div class="rrow"><span>' + k + '</span><span>' + v + '</span></div>'; }
function receiptFooter(text) { return '<div class="rdv"></div><div class="rc" style="font-size:9px;margin-top:4px">' + text + '</div>'; }

function goPrint(html) {
  document.getElementById('rcpt-body').innerHTML = html;
  setPrinterScreenState('paired');
  setPrstVariant('ok', null);
  sub('printer');
}

function printHistory() {
  var d = curFilterCat === 'todos' ? hdata
        : curFilterCat === 'err'   ? hdata.filter(function(h) { return !h.ok; })
        : hdata.filter(function(h) { return h.cat === curFilterCat; });
  var items = d.slice(0, 14);
  var body = receiptHeader('NFC LAB SYSTEM', 'Histórico de eventos')
    + receiptRow('FILTRO', curFilterLabel)
    + receiptRow('TOTAL', d.length + ' evento(s)')
    + '<div class="rdv"></div>'
    + items.map(function(h) {
        return '<div class="rc" style="font-size:9px;text-align:left;margin-bottom:5px;line-height:1.5">'
          + '<b>' + h.time + '</b> · ' + h.title + (h.ok ? '' : ' ⚠')
          + '<br><span style="color:#777">' + h.meta + '</span></div>';
      }).join('')
    + (d.length > items.length ? '<div class="rc" style="font-size:8px;color:#999;margin-top:2px">+ ' + (d.length - items.length) + ' evento(s) não exibido(s)</div>' : '')
    + receiptFooter('Relatório gerado pelo app');
  goPrint(body);
  toast('🖨 Preparando impressão do histórico');
  pushHist({icon:'🖨', cat:'print', title:'IMPRESSÃO', meta:'histórico · filtro ' + curFilterLabel, ok:true});
}

function printBleDevice(i) {
  var d = devs[i]; if (!d) return;
  var body = receiptHeader('NFC LAB SYSTEM', 'Dispositivo Bluetooth')
    + receiptRow('NOME', d.name)
    + receiptRow('ENDEREÇO', d.addr)
    + receiptRow('RSSI', d.rssi + ' dBm')
    + receiptRow('STATUS', d.on ? 'Conectado' : 'Detectado')
    + receiptFooter('Relatório gerado pelo app');
  goPrint(body);
  toast('🖨 Preparando impressão do dispositivo');
  pushHist({icon:'🖨', cat:'print', title:'IMPRESSÃO', meta:'dispositivo ' + d.name, ok:true});
}

function printConnectedDevice() {
  if (!connectedDeviceName) { toast('⚠️ Nenhum dispositivo Bluetooth conectado'); return; }
  var found = devs.filter(function(d) { return d.name === connectedDeviceName; })[0];
  var pool  = devicePool.filter(function(d) { return d.name === connectedDeviceName; })[0];
  var addr  = found ? found.addr : (pool ? pool.addr : '—');
  var rssi  = found ? found.rssi + ' dBm' : '—';
  var body = receiptHeader('NFC LAB SYSTEM', 'Dispositivo Bluetooth')
    + receiptRow('NOME', connectedDeviceName)
    + receiptRow('ENDEREÇO', addr)
    + receiptRow('RSSI', rssi)
    + receiptRow('STATUS', 'Conectado')
    + receiptFooter('Relatório gerado pelo app');
  goPrint(body);
  toast('🖨 Preparando impressão do dispositivo');
  pushHist({icon:'🖨', cat:'print', title:'IMPRESSÃO', meta:'dispositivo ' + connectedDeviceName, ok:true});
}

function openReports() {
  document.getElementById('rep-hist-filter').textContent = curFilterLabel;
  var d = curFilterCat === 'todos' ? hdata
        : curFilterCat === 'err'   ? hdata.filter(function(h) { return !h.ok; })
        : hdata.filter(function(h) { return h.cat === curFilterCat; });
  document.getElementById('rep-hist-count').textContent = d.length;

  var chip = document.getElementById('rep-ble-chip');
  var nameEl = document.getElementById('rep-ble-name');
  var btn = document.getElementById('rep-ble-btn');
  if (connectedDeviceName) {
    chip.textContent = 'CONECTADO'; chip.className = 'rchip ok';
    nameEl.textContent = connectedDeviceName;
    btn.disabled = false;
  } else {
    chip.textContent = 'NENHUM'; chip.className = 'rchip idle';
    nameEl.textContent = '—';
    btn.disabled = true;
  }
  sub('reports');
}

function printPrinterInfo() {
  var body = receiptHeader('NFC LAB SYSTEM', 'Informações da impressora')
    + receiptRow('MODELO', 'BLE_PRINTER_58')
    + receiptRow('ENDEREÇO', '12:34:56:78:9A:BC')
    + receiptRow('FIRMWARE', 'v2.1.3')
    + receiptRow('PROTOCOLO', 'ESC/POS')
    + receiptRow('LARGURA', '58 mm (384 px)')
    + receiptRow('BATERIA', '76%')
    + receiptFooter('Relatório gerado pelo app');
  goPrint(body);
  toast('🖨 Preparando relatório da impressora');
  pushHist({icon:'🖨', cat:'print', title:'IMPRESSÃO', meta:'info da impressora', ok:true});
}

// ── SPLASH ─────────────────────────────────────────────────
setTimeout(function() {
  var sp = document.getElementById('splash');
  if (sp) sp.classList.add('hide');
}, 1400);

// ── INIT ─────────────────────────────────────────────────
renderH(hdata);
renderD();
document.getElementById('hbdg').textContent = hdata.length + ' eventos';
