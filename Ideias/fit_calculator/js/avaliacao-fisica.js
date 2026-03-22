// Sexo selector
document.querySelectorAll('#sexo-m, #sexo-f').forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById('sexo-m').classList.toggle('active', btn.id === 'sexo-m');
    document.getElementById('sexo-f').classList.toggle('active', btn.id === 'sexo-f');
  });
});

function calcAvaliacaoFisica() {
  const sexo   = document.getElementById('sexo-m').classList.contains('active') ? 'm' : 'f';
  const idade  = parseFloat(document.getElementById('af-idade').value);
  const peso   = parseFloat(document.getElementById('af-peso').value);
  const altCm  = parseFloat(document.getElementById('af-altura').value);
  const cin    = parseFloat(document.getElementById('af-cintura').value);
  const fcRep  = parseFloat(document.getElementById('af-fc-rep').value);

  if (!idade || !peso || !altCm) return showErro('r-avfisica', 'Informe idade, peso e altura.');

  const altM  = altCm / 100;
  const imc   = peso / (altM * altM);
  const imcCls = classIMC(imc);

  // Gordura corporal — fórmula Deurenberg
  const gordura = 1.2 * imc + 0.23 * idade - 10.8 * (sexo === 'm' ? 1 : 0) - 5.4;
  const gordCls = classGordura(gordura, sexo);

  // VO2 max estimado — Uth-Sørensen (necessita FC repouso)
  const temFC = !isNaN(fcRep) && fcRep > 0;
  const fcMax = Math.round(208 - 0.7 * idade);
  const vo2   = temFC ? 15 * (fcMax / fcRep) : null;

  // Cintura
  const cinturaRisco = !isNaN(cin) ? classCintura(cin, sexo) : null;

  showResultado('r-avfisica', `
    <div class="r-grid">
      <div class="r-item">
        <span class="r-label">IMC</span>
        <span class="r-valor big">${fmt(imc)}</span>
        <span class="r-unit">kg/m²</span>
      </div>
      <div class="r-item">
        <span class="r-label">% Gordura</span>
        <span class="r-valor big">${fmt(gordura, 1)}</span>
        <span class="r-unit">% (Deurenberg)</span>
      </div>
      ${vo2 ? `
      <div class="r-item">
        <span class="r-label">VO₂ máx est.</span>
        <span class="r-valor big">${fmt(vo2, 1)}</span>
        <span class="r-unit">ml/kg/min</span>
      </div>` : '<div class="r-item"><span class="r-label">VO₂ máx</span><span class="r-valor" style="font-size:1rem;color:var(--text-muted)">Informe FC repouso</span></div>'}
    </div>
    <div class="classificacao" style="background:${imcCls.bg};color:${imcCls.fg};margin-top:.75rem">
      IMC: ${imcCls.texto}
    </div>
    <div class="classificacao" style="background:${gordCls.bg};color:${gordCls.fg}">
      Gordura: ${gordCls.texto}
    </div>
    ${cinturaRisco ? `<div class="classificacao" style="background:${cinturaRisco.bg};color:${cinturaRisco.fg}">Cintura: ${cinturaRisco.texto}</div>` : ''}`);
}

function classIMC(imc) {
  if (imc < 18.5) return { texto: 'Abaixo do peso',    bg: '#bee3f8', fg: '#2b6cb0' };
  if (imc < 25)   return { texto: 'Peso normal',       bg: '#c6f6d5', fg: '#276749' };
  if (imc < 30)   return { texto: 'Sobrepeso',         bg: '#fefcbf', fg: '#744210' };
  if (imc < 35)   return { texto: 'Obesidade Grau I',  bg: '#fed7aa', fg: '#7b341e' };
  if (imc < 40)   return { texto: 'Obesidade Grau II', bg: '#fed7d7', fg: '#822727' };
  return               { texto: 'Obesidade Grau III', bg: '#feb2b2', fg: '#63171b' };
}

function classGordura(g, sexo) {
  if (sexo === 'm') {
    if (g < 6)  return { texto: 'Essencial / Atleta',  bg: '#bee3f8', fg: '#2b6cb0' };
    if (g < 14) return { texto: 'Atleta / Forma',      bg: '#c6f6d5', fg: '#276749' };
    if (g < 18) return { texto: 'Boa forma',           bg: '#c6f6d5', fg: '#276749' };
    if (g < 25) return { texto: 'Aceitável',           bg: '#fefcbf', fg: '#744210' };
    return           { texto: 'Acima do ideal',       bg: '#fed7d7', fg: '#822727' };
  } else {
    if (g < 14) return { texto: 'Essencial / Atleta',  bg: '#bee3f8', fg: '#2b6cb0' };
    if (g < 21) return { texto: 'Atleta / Forma',      bg: '#c6f6d5', fg: '#276749' };
    if (g < 25) return { texto: 'Boa forma',           bg: '#c6f6d5', fg: '#276749' };
    if (g < 32) return { texto: 'Aceitável',           bg: '#fefcbf', fg: '#744210' };
    return           { texto: 'Acima do ideal',       bg: '#fed7d7', fg: '#822727' };
  }
}

function classCintura(c, sexo) {
  const limLow  = sexo === 'm' ? 94  : 80;
  const limHigh = sexo === 'm' ? 102 : 88;
  if (c < limLow)  return { texto: 'Risco baixo',   bg: '#c6f6d5', fg: '#276749' };
  if (c < limHigh) return { texto: 'Risco moderado',bg: '#fefcbf', fg: '#744210' };
  return               { texto: 'Risco elevado',  bg: '#fed7d7', fg: '#822727' };
}

document.addEventListener('keydown', e => {
  if (e.key === 'Enter') calcAvaliacaoFisica();
});
