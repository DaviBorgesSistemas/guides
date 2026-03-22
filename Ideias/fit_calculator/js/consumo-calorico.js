// Sexo selector
document.querySelectorAll('#cc-sexo-m, #cc-sexo-f').forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById('cc-sexo-m').classList.toggle('active', btn.id === 'cc-sexo-m');
    document.getElementById('cc-sexo-f').classList.toggle('active', btn.id === 'cc-sexo-f');
  });
});

function calcConsumo() {
  const sexo    = document.getElementById('cc-sexo-m').classList.contains('active') ? 'm' : 'f';
  const idade   = parseFloat(document.getElementById('cc-idade').value);
  const peso    = parseFloat(document.getElementById('cc-peso').value);
  const altura  = parseFloat(document.getElementById('cc-altura').value);
  const fator   = parseFloat(document.getElementById('cc-atividade').value);
  const delta   = parseFloat(document.getElementById('cc-objetivo').value);

  if (!peso || !altura || !idade) return showErro('r-consumo', 'Preencha todos os campos.');

  // Mifflin-St Jeor
  const tmb = sexo === 'm'
    ? 10 * peso + 6.25 * altura - 5 * idade + 5
    : 10 * peso + 6.25 * altura - 5 * idade - 161;

  const tdee  = tmb * fator;
  const alvo  = tdee + delta;

  // Macros sugeridos (alvo calórico)
  // Proteína: 30%, Carbs: 45%, Gordura: 25%
  const prot  = alvo * 0.30 / 4;  // 4 kcal/g
  const carbs = alvo * 0.45 / 4;
  const fat   = alvo * 0.25 / 9;  // 9 kcal/g

  const objLabel = delta < 0 ? 'Perda de peso' : delta > 0 ? 'Ganho de massa' : 'Manutenção';

  showResultado('r-consumo', `
    <div class="r-grid r-grid-2" style="margin-bottom:1rem">
      <div class="r-item">
        <span class="r-label">TMB (Metabolismo Basal)</span>
        <span class="r-valor">${fmt(tmb, 0)}</span>
        <span class="r-unit">kcal/dia</span>
      </div>
      <div class="r-item">
        <span class="r-label">TDEE (Gasto Total Diário)</span>
        <span class="r-valor">${fmt(tdee, 0)}</span>
        <span class="r-unit">kcal/dia</span>
      </div>
      <div class="r-item wide">
        <span class="r-label">Meta — ${objLabel}</span>
        <span class="r-valor big">${fmt(alvo, 0)}</span>
        <span class="r-unit">kcal/dia</span>
      </div>
    </div>
    <p style="font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--text-muted);margin-bottom:.5rem">Distribuição de macros sugerida</p>
    <div class="macro-grid">
      <div class="macro-item carbs">
        <div class="macro-label">Carboidratos</div>
        <div class="macro-g">${fmt(carbs, 0)}g</div>
        <div class="macro-kcal">${fmt(carbs * 4, 0)} kcal · 45%</div>
      </div>
      <div class="macro-item prot">
        <div class="macro-label">Proteínas</div>
        <div class="macro-g">${fmt(prot, 0)}g</div>
        <div class="macro-kcal">${fmt(prot * 4, 0)} kcal · 30%</div>
      </div>
      <div class="macro-item fat">
        <div class="macro-label">Gorduras</div>
        <div class="macro-g">${fmt(fat, 0)}g</div>
        <div class="macro-kcal">${fmt(fat * 9, 0)} kcal · 25%</div>
      </div>
    </div>`);
}

document.addEventListener('keydown', e => {
  if (e.key === 'Enter') calcConsumo();
});
