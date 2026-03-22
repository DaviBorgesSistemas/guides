function calcIdade() {
  const nascStr = document.getElementById('i-nasc').value;
  const fcRaw   = parseFloat(document.getElementById('i-fc').value);

  if (!nascStr) return showErro('r-idade', 'Informe sua data de nascimento.');

  const nasc = new Date(nascStr);
  const hoje = new Date();
  if (nasc >= hoje) return showErro('r-idade', 'A data deve ser anterior a hoje.');

  let anos  = hoje.getFullYear() - nasc.getFullYear();
  let meses = hoje.getMonth()    - nasc.getMonth();
  let dias  = hoje.getDate()     - nasc.getDate();

  if (dias < 0) {
    meses--;
    dias += new Date(hoje.getFullYear(), hoje.getMonth(), 0).getDate();
  }
  if (meses < 0) { anos--; meses += 12; }

  const fcMax = Math.round(208 - 0.7 * anos);
  const temFC = !isNaN(fcRaw) && fcRaw >= 30 && fcRaw <= 120;

  showResultado('r-idade', `
    <div class="r-grid">
      <div class="r-item"><span class="r-label">Idade</span><span class="r-valor big">${anos}</span><span class="r-unit">anos</span></div>
      <div class="r-item"><span class="r-label">Meses</span><span class="r-valor">${meses}</span><span class="r-unit">meses correntes</span></div>
      <div class="r-item"><span class="r-label">Dias</span><span class="r-valor">${dias}</span><span class="r-unit">dias correntes</span></div>
      <div class="r-item"><span class="r-label">FC Máxima</span><span class="r-valor">${fcMax}</span><span class="r-unit">bpm (Tanaka)</span></div>
      ${temFC ? `
      <div class="r-item"><span class="r-label">FC Repouso</span><span class="r-valor">${Math.round(fcRaw)}</span><span class="r-unit">bpm</span></div>
      <div class="r-item"><span class="r-label">FC Reserva</span><span class="r-valor">${fcMax - Math.round(fcRaw)}</span><span class="r-unit">bpm</span></div>` : ''}
    </div>`);

  // Zonas
  const zonas = [
    { cls:'z1', nome:'Z1 — Recuperação',  pMin:.50, pMax:.60 },
    { cls:'z2', nome:'Z2 — Base Aeróbica',pMin:.60, pMax:.70 },
    { cls:'z3', nome:'Z3 — Aeróbico',     pMin:.70, pMax:.80 },
    { cls:'z4', nome:'Z4 — Limiar',       pMin:.80, pMax:.90 },
    { cls:'z5', nome:'Z5 — Máximo',       pMin:.90, pMax:1.0 },
  ];

  const items = zonas.map(z => {
    const fcMin = temFC
      ? Math.round(fcRaw + z.pMin * (fcMax - fcRaw))
      : Math.round(z.pMin * fcMax);
    const fcMax2 = temFC
      ? Math.round(fcRaw + z.pMax * (fcMax - fcRaw))
      : Math.round(z.pMax * fcMax);
    const barW = ((z.pMax - z.pMin) / 0.5) * 100;
    return `
      <div class="zona-item zona-${z.cls}">
        <span class="zona-nome">${z.nome}</span>
        <div class="zona-bar-wrap"><div class="zona-bar" style="width:${barW}%"></div></div>
        <span class="zona-fc">${fcMin}–${fcMax2} bpm</span>
      </div>`;
  }).join('');

  const metodo = temFC ? 'Karvonen (FC Reserva)' : '% FC Máxima';
  const elZ = document.getElementById('r-zonas');
  elZ.hidden = false;
  elZ.innerHTML = `
    <div class="card" style="margin-bottom:1.25rem">
      <p class="card-title">Zonas de Treinamento <small style="font-weight:400;font-size:.8rem;color:var(--text-muted)">— ${metodo}</small></p>
      <div class="zona-list" style="margin-top:.75rem">${items}</div>
    </div>`;
}

document.addEventListener('keydown', e => {
  if (e.key === 'Enter') calcIdade();
});
