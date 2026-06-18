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
}

function simReadType(type) {
  if (nfcCurrentState === 'off' || nfcCurrentState === 'unavailable') {
    toast('⚠️ NFC indisponível — ative primeiro'); return;
  }
  var fixedMocks = {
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
    ico:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>',
    val:'Olá! Esta tag NFC identifica o equipamento Leg Press.\nÁrea: Musculação · Piso 2 · Estação 04.',
  },
  url: {
    cls:'t-url', badge:'URI',
    label:'Well-Known Type',
    title:'URI : https://www.',
    mime:'NDEF · TNF 0x01 · Well-Known · RTD_URI',
    ico:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>',
    val:'https://www.nfc-lab.dev/tag/equip_001',
  },
  url_https: {
    cls:'t-url', badge:'URI',
    label:'Well-Known Type',
    title:'URI : https://www.',
    mime:'NDEF · TNF 0x01 · Well-Known · RTD_URI · Prefixo 0x04',
    ico:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>',
    val:'https://www.nfc-lab.dev/tag/equip_001',
  },
  url_http: {
    cls:'t-url', badge:'URI',
    label:'Well-Known Type',
    title:'URI : http://www.',
    mime:'NDEF · TNF 0x01 · Well-Known · RTD_URI · Prefixo 0x03',
    ico:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>',
    val:'http://www.academia.local/equipamentos/leg_press_01',
  },
  json: {
    cls:'t-json', badge:'MEDIA',
    label:'Record Type',
    title:'Media : application/json',
    mime:'NDEF · TNF 0x02 · Media · application/json',
    ico:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.24 12.24a6 6 0 00-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/></svg>',
    val:'{\n  "version": 1,\n  "type": "action",\n  "action": "open_screen",\n  "screen": "history"\n}',
  },
  wifi: {
    cls:'t-wifi', badge:'MEDIA',
    label:'Record Type',
    title:'Media : application/vnd.wfa.wsc',
    mime:'NDEF · TNF 0x02 · Media · Wi-Fi Simple Config',
    ico:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12.55a11 11 0 0114.08 0"/><path d="M1.42 9a16 16 0 0121.16 0"/><path d="M8.53 16.11a6 6 0 016.95 0"/><line x1="12" y1="20" x2="12.01" y2="20" stroke-width="3" stroke-linecap="round"/></svg>',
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
    ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>'
    : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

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
  {icon:'📡',cat:'nfc',   title:'WFA WSC',        meta:'ssid: Academia_NFC · WPA2',         time:'09:41',ok:true},
  {icon:'📡',cat:'nfc',   title:'URI HTTPS',       meta:'https://www.nfc-lab.dev/tag/001',   time:'09:39',ok:true},
  {icon:'📡',cat:'nfc',   title:'URI HTTP',        meta:'http://www.academia.local/equip/01',time:'09:38',ok:true},
  {icon:'📡',cat:'nfc',   title:'TEXT/PLAIN',      meta:'Olá! Esta tag NFC identifica o...', time:'09:37',ok:true},
  {icon:'📡',cat:'nfc',   title:'OPEN_SCREEN',     meta:'action → history',                  time:'09:36',ok:true},
  {icon:'📡',cat:'nfc',   title:'EQUIPMENT',       meta:'id: leg_press_01',                  time:'09:33',ok:true},
  {icon:'🔵',cat:'ble',   title:'ESP32_LAB',       meta:'connect → RSSI -42dBm',             time:'09:30',ok:true},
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
  renderH(hdata);
}

function filt(el, cat) {
  document.querySelectorAll('.fch').forEach(function(c) { c.classList.remove('on'); });
  el.classList.add('on');
  var d = cat==='todos' ? hdata
        : cat==='err'   ? hdata.filter(function(h){ return !h.ok; })
        : hdata.filter(function(h){ return h.cat===cat; });
  renderH(d);
}

// ── BLE ──────────────────────────────────────────────────
var devs = [
  {micon:'developer_board',name:'ESP32_LAB',     addr:'AC:67:B2:3F:11:EA',rssi:-42,sig:'s4',on:true},
  {micon:'sensors',        name:'SENSOR_TEMP_01',addr:'F0:18:98:AB:7C:22',rssi:-58,sig:'s3',on:false},
  {micon:'print',          name:'BLE_PRINTER',   addr:'12:34:56:78:9A:BC',rssi:-71,sig:'s2',on:false},
  {micon:'device_unknown', name:'UNKNOWN_DEV',   addr:'00:11:22:33:44:55',rssi:-86,sig:'s1',on:false},
];
function renderD() {
  document.getElementById('dlist').innerHTML = devs.map(function(d,i) {
    var rc = d.rssi>-60?'s':d.rssi>-75?'m':'w';
    return '<div class="di '+(d.on?'cn':'')+'" onclick="connDev('+i+')">'
      +'<div class="dic"><span class="mi-icon" style="font-size:18px">'+d.micon+'</span></div>'
      +'<div class="dbd"><div class="dn">'+d.name+'</div><div class="da">'+d.addr+'</div>'+(d.on?'<span class="dbdg">CONECTADO</span>':'')+'</div>'
      +'<div class="drg"><div class="drs '+rc+'">'+d.rssi+' dBm</div>'
      +'<div class="sigb '+d.sig+'"><span></span><span></span><span></span><span></span></div></div>'
      +'</div>';
  }).join('');
}
function connDev(i) {
  var d = devs[i];
  if (d.on) {
    d.on = false;
    toast('🔌 '+d.name+' — desconectado');
    pushHist({icon:'🔵',cat:'ble',title:d.name,meta:'disconnect',ok:true});
  } else {
    devs.forEach(function(x){ x.on=false; });
    d.on = true;
    toast('✅ '+d.name+' — conectado');
    pushHist({icon:'🔵',cat:'ble',title:d.name,meta:'connect → RSSI '+d.rssi+'dBm',ok:true});
  }
  renderD();
}
var bleOn = true;
function toggleBle(btn) {
  bleOn = !bleOn;
  btn.textContent = bleOn ? 'Parar' : 'Iniciar';
  document.getElementById('ble-badge').textContent = bleOn ? 'SCANNING' : 'PARADO';
  toast(bleOn ? '🔍 Scan iniciado' : '⏹ Scan parado');
}

// ── BACKEND ──────────────────────────────────────────────
var apiMocks = [
  {id:'leg_press_01',   name:'Leg Press',   muscle:'Quadríceps', last_weight:80, next_weight:85, reps:12},
  {id:'bench_press_02', name:'Supino Reto', muscle:'Peitoral',   last_weight:60, next_weight:65, reps:10},
  {id:'pull_down_03',   name:'Puxada Alta', muscle:'Dorsais',    last_weight:50, next_weight:55, reps:12},
];
var aIdx = 0, apiRunning = false;
function simApi() {
  if (apiRunning) return;
  apiRunning = true;
  var c3=document.getElementById('fc3'),c4=document.getElementById('fc4'),c5=document.getElementById('fc5');
  var s3=document.getElementById('fs3'),s4=document.getElementById('fs4'),s5=document.getElementById('fs5');
  c3.textContent='CONSULTANDO'; c3.className='fc run'; s3.classList.add('dn');
  toast('📡 Tag lida — consultando API...');
  setTimeout(function() {
    c3.textContent='OK'; c3.className='fc ok';
    c4.textContent='EXIBINDO'; c4.className='fc run'; s4.classList.add('dn');
    var r = apiMocks[aIdx % apiMocks.length]; aIdx++;
    document.getElementById('apires').innerHTML = fmtJ(r);
    pushHist({icon:'☁️',cat:'api',title:'SUPABASE QUERY',meta:r.id+' → 200 OK',ok:true});
    setTimeout(function() {
      c4.textContent='OK'; c4.className='fc ok';
      c5.textContent='OK'; c5.className='fc ok'; s5.classList.add('dn');
      toast('✅ Dados exibidos e histórico salvo');
      setTimeout(function() {
        [c3,c4,c5].forEach(function(c){ c.textContent='AGUARDANDO'; c.className='fc wait'; });
        [s3,s4,s5].forEach(function(s){ s.classList.remove('dn'); });
        apiRunning = false;
      }, 3000);
    }, 900);
  }, 1400);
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
var actionMocks = [
  {action:'open_screen',    screen:'history',    type:'action'},
  {action:'register_event', event:'checkin',     type:'action'},
  {action:'call_api',       id:'leg_press_01',   type:'equipment'},
  {action:'print_receipt',  id:'bench_press_02', type:'equipment'},
];
var actIdx = 0;
var actionDesc = {
  open_screen:    'Navegando para → ',
  register_event: 'Evento registrado → ',
  call_api:       'Consultando API → ',
  print_receipt:  'Imprimindo comprovante → ',
};

function simAction(name) {
  document.querySelectorAll('.action-row').forEach(function(r) {
    r.classList.remove('on','running');
    r.querySelector('.rchip').textContent = 'IDLE';
    r.querySelector('.rchip').className = 'rchip idle';
  });
  var row = document.getElementById('act-' + name);
  if (!row) return;
  row.classList.add('running');
  row.querySelector('.rchip').textContent = 'EXEC';
  row.querySelector('.rchip').className = 'rchip run';

  setTimeout(function() {
    row.classList.remove('running');
    row.classList.add('on');
    row.querySelector('.rchip').textContent = 'OK';
    row.querySelector('.rchip').className = 'rchip ok';
    var detail = name==='open_screen' ? 'history' : name==='register_event' ? 'checkin' : name==='call_api' ? 'leg_press_01' : 'comprovante';
    toast('✅ ' + (actionDesc[name]||name) + detail);
    pushHist({icon:'⚡', cat:'nfc', title:name.toUpperCase(), meta:'action executor → ok', ok:true});
  }, 900);
}

function simNextAction() {
  var mock = actionMocks[actIdx % actionMocks.length]; actIdx++;
  var fields = [
    {k:'version', v:'1',                                     color:'var(--tertiary)'},
    {k:'type',    v:mock.type,                               color:'var(--primary)'},
    {k:'action',  v:mock.action,                             color:'var(--primary)'},
    {k:'detail',  v:mock.screen||mock.event||mock.id||'—',  color:'var(--primary)'},
  ];
  document.getElementById('parsed-fields').innerHTML = fields.map(function(f,i) {
    var border = i < fields.length-1 ? 'border-bottom:1px solid var(--bd)' : '';
    return '<div style="display:flex;justify-content:space-between;padding:8px 0;'+border+'">'
      + '<span style="font-family:var(--mono);font-size:10px;color:var(--on-surface-v)">'+f.k+'</span>'
      + '<span style="font-family:var(--mono);font-size:12px;font-weight:600;color:'+f.color+'">'+f.v+'</span>'
      + '</div>';
  }).join('');
  simAction(mock.action);
}

function resetActions() {
  document.querySelectorAll('.action-row').forEach(function(r) {
    r.classList.remove('on','running');
    r.querySelector('.rchip').textContent = 'IDLE';
    r.querySelector('.rchip').className = 'rchip idle';
  });
  var first = document.getElementById('act-open_screen');
  if (first) {
    first.classList.add('on');
    first.querySelector('.rchip').textContent = 'ATIVO';
    first.querySelector('.rchip').className = 'rchip ok';
  }
  toast('🔄 Actions resetadas');
}

// ── DARK MODE ────────────────────────────────────────────────
var darkMode = false;
function toggleTheme() {
  darkMode = !darkMode;
  var phone = document.querySelector('.phone');
  var btn   = document.getElementById('theme-btn');
  if (darkMode) {
    phone.setAttribute('data-theme','dark');
    btn.innerHTML = '<span class="mi-icon" style="font-size:20px">light_mode</span>';
    btn.title = 'Tema claro';
  } else {
    phone.removeAttribute('data-theme');
    btn.innerHTML = '<span class="mi-icon" style="font-size:20px">dark_mode</span>';
    btn.title = 'Tema escuro';
  }
}

// ── INIT ─────────────────────────────────────────────────
renderH(hdata);
renderD();
