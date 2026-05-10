<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>GymTag</title>
<link href="https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Barlow+Condensed:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:#07080d;--s1:#0e1018;--s2:#141720;--s3:#1a1f2e;--bd:#1e2230;
  --cy:#00e5c8;--pu:#7b5cf0;--bl:#3b82f6;--am:#f59e0b;--re:#ef4444;--gr:#22c55e;
  --tx:#e2e4ed;--mu:#525870;
  --mono:'Space Mono',monospace;--sans:'Barlow Condensed',sans-serif;
}
body{
  background:#0a0b10;min-height:100vh;
  display:flex;align-items:center;justify-content:center;
  font-family:var(--sans);color:var(--tx);overflow:hidden;
  background-image:radial-gradient(ellipse at 20% 50%,rgba(0,229,200,.03) 0%,transparent 60%),
                   radial-gradient(ellipse at 80% 20%,rgba(123,92,240,.03) 0%,transparent 60%);
}
.phone{
  width:375px;height:812px;background:var(--s1);
  border-radius:44px;border:2px solid var(--bd);
  box-shadow:0 0 0 1px #000,0 0 80px rgba(0,229,200,.06),0 40px 80px rgba(0,0,0,.9);
  position:relative;overflow:hidden;display:flex;flex-direction:column;
}
.phone::before{
  content:'';position:absolute;top:0;left:50%;transform:translateX(-50%);
  width:120px;height:28px;background:#07080d;border-radius:0 0 20px 20px;z-index:100;
}
@media(max-width:600px){
  body{padding:0;align-items:flex-start;background:var(--s1);}
  .phone{width:100vw;height:100dvh;border-radius:0;border:none;box-shadow:none;}
  .phone::before{display:none;}
  .sb{padding-top:12px;height:52px;}
  .nav{padding-bottom:10px;height:66px;}
}
.sb{
  height:44px;display:flex;align-items:flex-end;justify-content:space-between;
  padding:0 28px 6px;flex-shrink:0;font-family:var(--mono);font-size:10px;color:var(--mu);
  background:var(--s1);
}
.sb .t{color:var(--tx);font-size:12px;font-weight:700;}
.screens{flex:1;position:relative;overflow:hidden;}
.scr{
  position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;
  opacity:0;pointer-events:none;scrollbar-width:none;
  transition:opacity .22s ease,transform .22s ease;
  transform:translateX(20px);
}
.scr::-webkit-scrollbar{display:none;}
.scr.on{opacity:1;transform:translateX(0);pointer-events:all;}
.nav{
  height:68px;background:var(--s1);border-top:1px solid var(--bd);
  display:flex;align-items:center;justify-content:space-around;
  padding:0 4px 6px;flex-shrink:0;
}
.nb{
  display:flex;flex-direction:column;align-items:center;gap:3px;
  background:none;border:none;cursor:pointer;padding:7px 12px;
  border-radius:12px;color:var(--mu);transition:color .2s;
  font-family:var(--sans);font-size:9px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;
}
.nb svg{width:22px;height:22px;}
.nb.on{color:var(--cy);}
.toast{
  position:absolute;bottom:76px;left:50%;
  transform:translateX(-50%) translateY(10px);
  background:rgba(14,16,24,.95);border:1px solid var(--cy);border-radius:10px;
  padding:9px 16px;font-family:var(--mono);font-size:11px;color:var(--cy);
  white-space:nowrap;z-index:999;opacity:0;pointer-events:none;
  transition:opacity .2s,transform .2s;
}
.toast.on{opacity:1;transform:translateX(-50%) translateY(0);}

/* ─── SHARED ─── */
.phdr{padding:18px 20px 10px;display:flex;align-items:center;justify-content:space-between;}
.phdr h1{font-size:26px;font-weight:800;text-transform:uppercase;line-height:1;}
.badge{font-family:var(--mono);font-size:9px;color:var(--cy);border:1px solid rgba(0,229,200,.25);padding:4px 8px;border-radius:4px;letter-spacing:.1em;background:rgba(0,229,200,.05);}
.badge.gr{color:var(--gr);border-color:rgba(34,197,94,.25);background:rgba(34,197,94,.05);}
.badge.re{color:var(--re);border-color:rgba(239,68,68,.25);background:rgba(239,68,68,.05);}
.badge.am{color:var(--am);border-color:rgba(245,158,11,.25);background:rgba(245,158,11,.05);}
.badge.pu{color:var(--pu);border-color:rgba(123,92,240,.25);background:rgba(123,92,240,.05);}
.badge.bl{color:var(--bl);border-color:rgba(59,130,246,.25);background:rgba(59,130,246,.05);}
.slabel{font-family:var(--mono);font-size:9px;color:var(--mu);letter-spacing:.14em;text-transform:uppercase;padding:0 20px;margin-bottom:8px;margin-top:16px;}
.card{background:var(--s2);border:1px solid var(--bd);border-radius:14px;padding:14px;margin:0 20px 10px;}
.btn{border:none;border-radius:11px;cursor:pointer;font-family:var(--sans);font-weight:800;letter-spacing:.06em;text-transform:uppercase;transition:opacity .15s,transform .1s;padding:13px 20px;font-size:14px;}
.btn:active{opacity:.75;transform:scale(.98);}
.bp{background:var(--cy);color:var(--bg);}
.bo{background:transparent;color:var(--tx);border:1px solid var(--bd);}
.br{display:flex;gap:8px;padding:0 20px;}
.br .bp{flex:1;}
.back{width:34px;height:34px;border-radius:10px;background:var(--s2);border:1px solid var(--bd);color:var(--tx);font-size:20px;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:background .15s;}
.back:active{background:var(--bd);}
.hdr-sub{padding:14px 20px 10px;display:flex;align-items:center;gap:10px;}
.hdr-sub h1{font-size:24px;font-weight:800;text-transform:uppercase;flex:1;}

/* ─── HOME ─── */
.greeting{padding:4px 20px 16px;}
.greeting .g-sub{font-family:var(--mono);font-size:9px;color:var(--mu);letter-spacing:.1em;margin-bottom:3px;}
.greeting h2{font-size:22px;font-weight:700;}
.greeting h2 span{color:var(--cy);}

.today-card{
  margin:0 20px 14px;
  background:linear-gradient(135deg,rgba(0,229,200,.08),rgba(123,92,240,.05));
  border:1px solid rgba(0,229,200,.2);border-radius:16px;padding:16px;
  position:relative;overflow:hidden;
}
.today-card::after{
  content:'TREINO';position:absolute;right:-8px;top:50%;transform:translateY(-50%) rotate(90deg);
  font-family:var(--mono);font-size:28px;font-weight:700;color:rgba(0,229,200,.04);letter-spacing:.1em;
}
.tc-row{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px;}
.tc-title{font-size:16px;font-weight:800;text-transform:uppercase;letter-spacing:.02em;}
.tc-date{font-family:var(--mono);font-size:9px;color:var(--mu);}
.tc-stats{display:flex;gap:0;}
.tc-stat{flex:1;text-align:center;border-right:1px solid rgba(0,229,200,.15);}
.tc-stat:last-child{border-right:none;}
.tc-stat .v{font-family:var(--mono);font-size:20px;font-weight:700;color:var(--cy);line-height:1;}
.tc-stat .l{font-size:10px;color:var(--mu);text-transform:uppercase;letter-spacing:.06em;margin-top:3px;}

.scan-btn{
  margin:0 20px 16px;background:var(--cy);color:var(--bg);
  border:none;border-radius:14px;padding:16px;
  display:flex;align-items:center;justify-content:center;gap:12px;
  cursor:pointer;font-family:var(--sans);font-weight:800;font-size:16px;
  letter-spacing:.06em;text-transform:uppercase;
  transition:opacity .15s,transform .1s;
  position:relative;overflow:hidden;
}
.scan-btn::before{
  content:'';position:absolute;inset:0;
  background:linear-gradient(135deg,rgba(255,255,255,.1),transparent);
}
.scan-btn:active{opacity:.85;transform:scale(.98);}
.scan-pulse{
  width:36px;height:36px;border-radius:50%;background:rgba(7,8,13,.2);
  display:flex;align-items:center;justify-content:center;
  font-size:18px;flex-shrink:0;position:relative;
}
.scan-pulse::after{
  content:'';position:absolute;inset:-4px;border-radius:50%;
  border:2px solid rgba(7,8,13,.3);animation:sp 2s ease-out infinite;
}
@keyframes sp{0%{opacity:.6;transform:scale(.9);}100%{opacity:0;transform:scale(1.4);}}

.recent-list{padding:0 20px;}
.ri{
  display:flex;align-items:center;gap:11px;padding:11px 0;
  border-bottom:1px solid var(--bd);cursor:pointer;
}
.ri:last-child{border-bottom:none;}
.ri:active{opacity:.7;}
.ri-ico{width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;}
.ri-body{flex:1;min-width:0;}
.ri-name{font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.02em;}
.ri-meta{font-family:var(--mono);font-size:9px;color:var(--mu);margin-top:2px;}
.ri-right{text-align:right;flex-shrink:0;}
.ri-val{font-family:var(--mono);font-size:13px;font-weight:700;color:var(--cy);}
.ri-unit{font-family:var(--mono);font-size:8px;color:var(--mu);margin-top:2px;}

.ble-pill{
  margin:0 20px 14px;background:var(--s2);border:1px solid var(--bd);
  border-radius:12px;padding:11px 14px;
  display:flex;align-items:center;gap:10px;cursor:pointer;
}
.ble-pill:active{opacity:.7;}
.ble-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0;}
.ble-dot.on{background:var(--gr);box-shadow:0 0 6px var(--gr);}
.ble-dot.off{background:var(--mu);}
.ble-pill .t{font-size:12px;font-weight:700;text-transform:uppercase;flex:1;}
.ble-pill .s{font-family:var(--mono);font-size:9px;color:var(--mu);}
.ble-hr{font-family:var(--mono);font-size:14px;font-weight:700;color:var(--re);}

/* ─── SCAN / MACHINE ─── */
.scan-zone{
  margin:0 20px 14px;background:var(--s2);border:2px dashed var(--bd);
  border-radius:18px;padding:30px 20px;
  display:flex;flex-direction:column;align-items:center;gap:14px;
  cursor:pointer;transition:border-color .3s,background .3s;
}
.scan-zone.active{border-color:rgba(0,229,200,.4);background:rgba(0,229,200,.03);}
.scan-zone.done{border-color:rgba(34,197,94,.4);background:rgba(34,197,94,.02);border-style:solid;}
.sz-ring{
  width:100px;height:100px;border-radius:50%;border:1.5px solid var(--bd);
  display:flex;align-items:center;justify-content:center;position:relative;
  transition:border-color .3s;
}
.scan-zone.active .sz-ring{border-color:rgba(0,229,200,.4);}
.scan-zone.done   .sz-ring{border-color:rgba(34,197,94,.4);}
.sz-ring::before,.sz-ring::after{content:'';position:absolute;border-radius:50%;}
.scan-zone.active .sz-ring::before{width:140%;height:140%;border:1px solid rgba(0,229,200,.2);animation:rip 2s ease-out infinite;}
.scan-zone.active .sz-ring::after {width:185%;height:185%;border:1px solid rgba(0,229,200,.1);animation:rip 2s ease-out .6s infinite;}
@keyframes rip{0%{opacity:.6;transform:scale(.85);}100%{opacity:0;transform:scale(1);}}
.sz-ico{font-size:36px;}
.sz-lbl{font-family:var(--mono);font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--mu);transition:color .3s;}
.scan-zone.active .sz-lbl{color:var(--cy);}
.scan-zone.done   .sz-lbl{color:var(--gr);}
.sz-hint{font-family:var(--mono);font-size:9px;color:var(--mu);}

.machine-card{
  margin:0 20px 12px;background:var(--s2);border:1px solid var(--bd);
  border-radius:16px;overflow:hidden;
}
.mc-top{
  padding:14px;display:flex;align-items:center;gap:12px;
  background:linear-gradient(135deg,rgba(0,229,200,.07),transparent);
  border-bottom:1px solid var(--bd);
}
.mc-ico{width:48px;height:48px;border-radius:14px;background:rgba(0,229,200,.1);display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;}
.mc-info .name{font-size:17px;font-weight:800;text-transform:uppercase;}
.mc-info .muscle{font-family:var(--mono);font-size:10px;color:var(--cy);margin-top:2px;}
.mc-info .id{font-family:var(--mono);font-size:8px;color:var(--mu);margin-top:1px;}
.mc-body{padding:14px;display:flex;gap:8px;}
.mc-stat{flex:1;background:var(--s3);border-radius:10px;padding:10px;text-align:center;}
.mc-stat .v{font-family:var(--mono);font-size:17px;font-weight:700;color:var(--tx);line-height:1;}
.mc-stat .l{font-size:9px;color:var(--mu);text-transform:uppercase;letter-spacing:.06em;margin-top:3px;}
.mc-stat .delta{font-family:var(--mono);font-size:9px;margin-top:2px;}
.mc-stat .delta.up{color:var(--gr);}
.mc-stat .delta.eq{color:var(--mu);}

.sets-section{margin:0 20px 12px;}
.set-row{
  display:flex;align-items:center;gap:10px;padding:10px 0;
  border-bottom:1px solid var(--bd);
}
.set-row:last-child{border-bottom:none;}
.set-num{font-family:var(--mono);font-size:11px;color:var(--mu);width:20px;flex-shrink:0;}
.set-inputs{display:flex;gap:6px;flex:1;}
.set-input{
  flex:1;background:var(--s3);border:1px solid var(--bd);
  border-radius:8px;color:var(--tx);font-family:var(--mono);font-size:13px;
  padding:8px 10px;outline:none;text-align:center;
  transition:border-color .2s;-webkit-appearance:none;
}
.set-input:focus{border-color:rgba(0,229,200,.4);}
.set-x{font-family:var(--mono);font-size:10px;color:var(--mu);}
.set-done{
  width:30px;height:30px;border-radius:8px;border:1px solid var(--bd);
  background:var(--s3);display:flex;align-items:center;justify-content:center;
  font-size:14px;cursor:pointer;transition:all .15s;flex-shrink:0;
}
.set-done.ok{background:rgba(34,197,94,.15);border-color:rgba(34,197,94,.3);}
.add-set{
  display:flex;align-items:center;justify-content:center;gap:6px;
  padding:10px;border:1px dashed var(--bd);border-radius:10px;
  cursor:pointer;font-family:var(--mono);font-size:10px;color:var(--mu);
  transition:border-color .2s,color .2s;
}
.add-set:hover{border-color:rgba(0,229,200,.3);color:var(--cy);}

/* ─── HISTORY ─── */
.filter-row{display:flex;gap:6px;padding:0 20px 12px;overflow-x:auto;scrollbar-width:none;}
.filter-row::-webkit-scrollbar{display:none;}
.fc{
  flex-shrink:0;background:var(--s2);border:1px solid var(--bd);
  border-radius:8px;padding:6px 12px;font-family:var(--sans);font-size:10px;
  font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--mu);cursor:pointer;
  transition:all .2s;white-space:nowrap;
}
.fc.on{background:rgba(0,229,200,.07);border-color:rgba(0,229,200,.3);color:var(--cy);}

.session-group{margin:0 20px 16px;}
.sg-date{font-family:var(--mono);font-size:9px;color:var(--mu);letter-spacing:.1em;margin-bottom:8px;text-transform:uppercase;}
.session-item{
  background:var(--s2);border:1px solid var(--bd);border-radius:14px;
  padding:13px 14px;margin-bottom:8px;cursor:pointer;
  transition:border-color .2s,transform .15s;
}
.session-item:active{transform:scale(.99);}
.session-item:hover{border-color:rgba(0,229,200,.2);}
.si-top{display:flex;align-items:center;gap:10px;margin-bottom:10px;}
.si-ico{width:38px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0;}
.si-name{flex:1;font-size:14px;font-weight:700;text-transform:uppercase;}
.si-time{font-family:var(--mono);font-size:9px;color:var(--mu);}
.si-sets{display:flex;gap:6px;flex-wrap:wrap;}
.si-set{background:var(--s3);border-radius:6px;padding:4px 8px;font-family:var(--mono);font-size:9px;color:var(--tx);}
.si-set.pr{background:rgba(0,229,200,.1);color:var(--cy);border:1px solid rgba(0,229,200,.2);}

/* ─── BLE / DEVICES ─── */
.hr-widget{
  margin:0 20px 14px;background:var(--s2);border:1px solid var(--bd);
  border-radius:16px;padding:16px;
}
.hr-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;}
.hr-device{font-size:13px;font-weight:700;text-transform:uppercase;}
.hr-device span{font-family:var(--mono);font-size:9px;color:var(--gr);display:block;margin-top:2px;}
.hr-bpm{font-family:var(--mono);font-size:44px;font-weight:700;line-height:1;color:var(--re);}
.hr-unit{font-family:var(--mono);font-size:11px;color:var(--mu);}
.hr-chart{display:flex;align-items:flex-end;gap:3px;height:40px;margin-top:12px;}
.hr-bar{flex:1;background:rgba(239,68,68,.15);border-radius:2px;transition:height .3s;}
.hr-zones{display:flex;justify-content:space-between;margin-top:8px;}
.hr-zone{font-family:var(--mono);font-size:8px;text-align:center;}
.hr-zone .z{font-weight:700;}

.dev-card{
  background:var(--s2);border:1px solid var(--bd);border-radius:14px;
  padding:13px 14px;margin:0 20px 9px;
  display:flex;align-items:center;gap:11px;cursor:pointer;
  transition:border-color .2s,transform .15s;
}
.dev-card:active{transform:scale(.99);}
.dev-card.cn{border-color:rgba(34,197,94,.3);}
.dev-ico{width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;}
.dev-card.cn .dev-ico{background:rgba(34,197,94,.1);}
.dev-body{flex:1;}
.dev-name{font-size:13px;font-weight:700;text-transform:uppercase;}
.dev-addr{font-family:var(--mono);font-size:9px;color:var(--mu);margin-top:1px;}
.dev-badge{font-family:var(--mono);font-size:8px;color:var(--gr);background:rgba(34,197,94,.1);border:1px solid rgba(34,197,94,.2);border-radius:4px;padding:2px 6px;margin-top:4px;display:inline-block;}
.dev-right{text-align:right;}
.dev-rssi{font-family:var(--mono);font-size:11px;font-weight:700;margin-bottom:4px;}
.dev-rssi.s{color:var(--gr);}.dev-rssi.m{color:var(--am);}.dev-rssi.w{color:var(--re);}
.sigb{display:flex;gap:2px;justify-content:flex-end;align-items:flex-end;height:12px;}
.sigb span{width:4px;border-radius:1px;background:var(--bd);}
.sigb span:nth-child(1){height:4px;}.sigb span:nth-child(2){height:7px;}.sigb span:nth-child(3){height:10px;}.sigb span:nth-child(4){height:12px;}
.sigb.s4 span{background:var(--gr);}
.sigb.s3 span:nth-child(-n+3){background:var(--am);}
.sigb.s2 span:nth-child(-n+2){background:var(--am);}
.sigb.s1 span:nth-child(1){background:var(--re);}

/* ─── RECEIPT ─── */
.rcpt{margin:0 20px 14px;background:#f5f0e8;border-radius:4px 4px 6px 6px;overflow:hidden;}
.rtear{height:12px;background:var(--s1);background-image:radial-gradient(circle at 8px 50%,var(--s1) 6px,#f5f0e8 6px);background-size:16px 100%;background-position:4px;}
.rbody{padding:14px 18px;font-family:'Space Mono',monospace;font-size:10px;color:#111;line-height:1.9;}
.rc{text-align:center;}.rb{font-weight:700;}
.rdv{border-top:1px dashed #bbb;margin:8px 0;}
.rrow{display:flex;justify-content:space-between;}
</style>
</head>
<body>
<div class="phone">

<div class="sb">
  <span class="t" id="clk">09:41</span>
  <span style="display:flex;gap:5px;align-items:center;font-size:11px">
    <span style="color:var(--re);font-size:13px">♥</span>
    <span id="sb-hr" style="color:var(--re);font-family:var(--mono);font-size:10px;font-weight:700">74</span>
    <span style="color:var(--mu)">▲▲▲ 🔋</span>
  </span>
</div>

<div class="screens">

<!-- ═══ HOME ══════════════════════════════════════════════ -->
<div class="scr on" id="s-home">
  <div class="phdr">
    <div>
      <div class="greeting">
        <div class="g-sub">// segunda-feira</div>
        <h2>Bom treino, <span>Rafael</span> 💪</h2>
      </div>
    </div>
    <div style="font-size:28px">🏋️</div>
  </div>

  <div class="today-card">
    <div class="tc-row">
      <div>
        <div class="tc-title">Treino de hoje</div>
        <div class="tc-date" style="font-family:var(--mono);font-size:9px;color:var(--mu);margin-top:2px">Seg · Peito + Tríceps</div>
      </div>
      <div class="badge">EM ANDAMENTO</div>
    </div>
    <div class="tc-stats">
      <div class="tc-stat"><div class="v" id="h-exercises">3</div><div class="l">Exercícios</div></div>
      <div class="tc-stat"><div class="v" id="h-sets">9</div><div class="l">Séries</div></div>
      <div class="tc-stat"><div class="v" id="h-vol">2.160</div><div class="l">Vol (kg)</div></div>
      <div class="tc-stat"><div class="v" id="h-time">38'</div><div class="l">Tempo</div></div>
    </div>
  </div>

  <div class="ble-pill" onclick="nav('ble')">
    <div class="ble-dot on"></div>
    <div>
      <div class="t">Polar H10 conectado</div>
      <div class="s">Monitor cardíaco · BLE</div>
    </div>
    <div class="ble-hr" id="home-hr">74 <span style="font-size:9px;color:var(--mu)">bpm</span></div>
  </div>

  <button class="scan-btn" onclick="nav('scan')">
    <div class="scan-pulse">📡</div>
    Escanear Máquina
  </button>

  <div class="slabel" style="margin-top:4px">// exercícios de hoje</div>
  <div class="recent-list" id="home-recent"></div>
</div>

<!-- ═══ SCAN ══════════════════════════════════════════════ -->
<div class="scr" id="s-scan">
  <div class="hdr-sub">
    <button class="back" onclick="goBack()">‹</button>
    <h1>Escanear</h1>
    <div class="badge" id="scan-badge">AGUARDANDO</div>
  </div>

  <div class="slabel" style="margin-top:0">// aproxime o celular da tag NFC</div>

  <div clas