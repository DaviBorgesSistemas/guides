// Activity selector
let metAtivo = 9.8;
let nomeAtivo = 'Corrida (10 km/h)';

document.getElementById('activity-grid').querySelectorAll('.act-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.act-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    metAtivo  = parseFloat(btn.dataset.met);
    nomeAtivo = btn.dataset.nome;
  });
});

function calcGasto() {
  const peso     = parseFloat(document.getElementById('gc-peso').value);
  const duracao  = parseFloat(document.getElementById('gc-duracao').value);

  if (!peso || peso <= 0)    return showErro('r-gasto', 'Informe seu peso corporal.');
  if (!duracao || duracao <= 0) return showErro('r-gasto', 'Informe a duração da atividade.');

  // kcal = MET × peso(kg) × tempo(h)
  const kcal   = metAtivo * peso * (duracao / 60);
  const kj     = kcal * 4.184;

  // Equivalentes
  const eqCaminhada = kcal / (3.5 * peso / 60); // minutos caminhando
  const eqPao       = kcal / 265;               // fatias de pão (~265 kcal)

  showResultado('r-gasto', `
    <div class="r-grid">
      <div class="r-item">
        <span class="r-label">Calorias gastas</span>
        <span class="r-valor big">${fmt(kcal, 0)}</span>
        <span class="r-unit">kcal</span>
      </div>
      <div class="r-item">
        <span class="r-label">Energia</span>
        <span class="r-valor">${fmt(kj, 0)}</span>
        <span class="r-unit">kJ</span>
      </div>
      <div class="r-item">
        <span class="r-label">MET utilizado</span>
        <span class="r-valor">${fmt(metAtivo, 1)}</span>
        <span class="r-unit">${nomeAtivo}</span>
      </div>
    </div>
    <div style="margin-top:1rem;padding:.85rem 1rem;background:rgba(0,0,0,.04);border-radius:var(--radius-sm);font-size:.875rem;color:var(--text-muted)">
      Equivale a ~${fmt(eqCaminhada, 0)} min de caminhada leve · ~${fmt(eqPao, 1)} fatias de pão de forma
    </div>`);
}
