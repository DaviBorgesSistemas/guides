function calcVelocidade() {
  const dist = parseFloat(document.getElementById('v-dist').value);
  const unit = document.getElementById('v-dist-unit').value;
  const h = parseFloat(document.getElementById('v-h').value) || 0;
  const m = parseFloat(document.getElementById('v-m').value) || 0;
  const s = parseFloat(document.getElementById('v-s').value) || 0;

  if (!dist || dist <= 0) return showErro('r-velocidade', 'Informe uma distância válida.');
  const totalH = h + m / 60 + s / 3600;
  if (totalH <= 0) return showErro('r-velocidade', 'Informe um tempo válido.');

  const km   = toKm(dist, unit);
  const kmh  = km / totalH;
  const ms   = kmh / 3.6;
  const pace = 60 / kmh;
  const cls  = classVel(kmh);

  showResultado('r-velocidade', `
    <div class="r-grid">
      <div class="r-item"><span class="r-label">Velocidade</span><span class="r-valor">${fmt(kmh)}</span><span class="r-unit">km/h</span></div>
      <div class="r-item"><span class="r-label">Velocidade</span><span class="r-valor">${fmt(ms)}</span><span class="r-unit">m/s</span></div>
      <div class="r-item"><span class="r-label">Pace</span><span class="r-valor">${paceStr(pace)}</span><span class="r-unit">min/km</span></div>
    </div>
    <div class="classificacao" style="background:${cls.bg};color:${cls.fg}">${cls.texto}</div>`);
}

function calcPace() {
  const kmh = parseFloat(document.getElementById('p-vel').value);
  if (!kmh || kmh <= 0) return showErro('r-pace', 'Informe uma velocidade válida.');

  const paceKm = 60 / kmh;
  const paceMi = paceKm * 1.60934;
  const cls    = classVel(kmh);

  showResultado('r-pace', `
    <div class="r-grid">
      <div class="r-item"><span class="r-label">Pace</span><span class="r-valor">${paceStr(paceKm)}</span><span class="r-unit">min/km</span></div>
      <div class="r-item"><span class="r-label">Pace</span><span class="r-valor">${paceStr(paceMi)}</span><span class="r-unit">min/milha</span></div>
      <div class="r-item"><span class="r-label">m/s</span><span class="r-valor">${fmt(kmh / 3.6)}</span><span class="r-unit">m/s</span></div>
    </div>
    <div class="classificacao" style="background:${cls.bg};color:${cls.fg}">${cls.texto}</div>`);
}

function calcTempo() {
  const dist = parseFloat(document.getElementById('t-dist').value);
  const unit = document.getElementById('t-dist-unit').value;
  const kmh  = parseFloat(document.getElementById('t-vel').value);

  if (!dist || dist <= 0) return showErro('r-tempo', 'Informe uma distância válida.');
  if (!kmh  || kmh  <= 0) return showErro('r-tempo', 'Informe uma velocidade válida.');

  const km    = toKm(dist, unit);
  const horas = km / kmh;
  const seg   = horas * 3600;

  showResultado('r-tempo', `
    <div class="r-grid">
      <div class="r-item wide"><span class="r-label">Tempo estimado</span><span class="r-valor">${fmtSeg(seg)}</span><span class="r-unit">h : min : seg</span></div>
      <div class="r-item"><span class="r-label">Minutos</span><span class="r-valor">${fmt(horas * 60, 1)}</span><span class="r-unit">min</span></div>
      <div class="r-item"><span class="r-label">Segundos</span><span class="r-valor">${fmt(seg, 0)}</span><span class="r-unit">seg</span></div>
    </div>`);
}

function calcDistancia() {
  const kmh = parseFloat(document.getElementById('d-vel').value);
  const h = parseFloat(document.getElementById('d-h').value) || 0;
  const m = parseFloat(document.getElementById('d-m').value) || 0;
  const s = parseFloat(document.getElementById('d-s').value) || 0;

  if (!kmh || kmh <= 0) return showErro('r-distancia', 'Informe uma velocidade válida.');
  const totalH = h + m / 60 + s / 3600;
  if (totalH <= 0) return showErro('r-distancia', 'Informe um tempo válido.');

  const km = kmh * totalH;

  showResultado('r-distancia', `
    <div class="r-grid">
      <div class="r-item"><span class="r-label">Distância</span><span class="r-valor">${fmt(km)}</span><span class="r-unit">km</span></div>
      <div class="r-item"><span class="r-label">Distância</span><span class="r-valor">${fmt(km * 1000, 0)}</span><span class="r-unit">m</span></div>
      <div class="r-item"><span class="r-label">Distância</span><span class="r-valor">${fmt(km / 1.60934)}</span><span class="r-unit">milhas</span></div>
    </div>`);
}

function classVel(kmh) {
  if (kmh < 6)  return { texto: 'Caminhada',                        bg: '#e2e8f0', fg: '#4a5568' };
  if (kmh < 9)  return { texto: 'Corrida Leve — Iniciante',         bg: '#bee3f8', fg: '#2b6cb0' };
  if (kmh < 11) return { texto: 'Corrida Moderada — Intermediário', bg: '#c6f6d5', fg: '#276749' };
  if (kmh < 14) return { texto: 'Corrida Intensa — Avançado',       bg: '#fefcbf', fg: '#744210' };
  return             { texto: 'Corrida de Elite',                   bg: '#fed7d7', fg: '#822727' };
}

document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  document.querySelector('.panel.active .btn-calcular')?.click();
});
