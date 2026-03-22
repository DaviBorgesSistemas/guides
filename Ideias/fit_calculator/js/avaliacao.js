// Sexo selector
document.querySelectorAll('#ag-sexo-m, #ag-sexo-f').forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById('ag-sexo-m').classList.toggle('active', btn.id === 'ag-sexo-m');
    document.getElementById('ag-sexo-f').classList.toggle('active', btn.id === 'ag-sexo-f');
  });
});

function calcAvaliacaoGeral() {
  const sexo   = document.getElementById('ag-sexo-m').classList.contains('active') ? 'm' : 'f';
  const idade  = parseFloat(document.getElementById('ag-idade').value);
  const peso   = parseFloat(document.getElementById('ag-peso').value);
  const altCm  = parseFloat(document.getElementById('ag-altura').value);
  const cin    = parseFloat(document.getElementById('ag-cintura').value);
  const quad   = parseFloat(document.getElementById('ag-quadril').value);

  if (!peso || !altCm) return showErro('r-avgeral', 'Informe peso e altura.');

  const altM = altCm / 100;
  const imc  = peso / (altM * altM);
  const imcCls = classIMC(imc);

  // Peso ideal (Brocca modificado)
  const pesoBrocca = sexo === 'm'
    ? (altCm - 100) - ((altCm - 150) / 4)
    : (altCm - 100) - ((altCm - 150) / 2);

  // Faixa ideal (IMC 18.5 – 24.9)
  const pesoMin = 18.5 * altM * altM;
  const pesoMax = 24.9 * altM * altM;

  // RCQ
  const temRCQ = !isNaN(cin) && !isNaN(quad) && cin > 0 && quad > 0;
  const rcq    = temRCQ ? cin / quad : null;
  const rcqCls = temRCQ ? classRCQ(rcq, sexo) : null;

  // RCA (Relação Cintura-Altura)
  const temRCA = !isNaN(cin) && cin > 0;
  const rca    = temRCA ? cin / altCm : null;
  const rcaCls = temRCA ? classRCA(rca, idade) : null;

  showResultado('r-avgeral', `
    <div class="r-grid">
      <div class="r-item">
        <span class="r-label">IMC</span>
        <span class="r-valor big">${fmt(imc)}</span>
        <span class="r-unit">kg/m²</span>
      </div>
      <div class="r-item">
        <span class="r-label">Peso ideal</span>
        <span class="r-valor">${fmt(pesoBrocca, 1)}</span>
        <span class="r-unit">kg (Brocca)</span>
      </div>
      <div class="r-item">
        <span class="r-label">Faixa saudável</span>
        <span class="r-valor" style="font-size:1.2rem">${fmt(pesoMin,1)}–${fmt(pesoMax,1)}</span>
        <span class="r-unit">kg</span>
      </div>
      ${temRCQ ? `
      <div class="r-item">
        <span class="r-label">RCQ</span>
        <span class="r-valor">${fmt(rcq, 2)}</span>
        <span class="r-unit">cintura/quadril</span>
      </div>` : ''}
      ${temRCA ? `
      <div class="r-item">
        <span class="r-label">RCA</span>
        <span class="r-valor">${fmt(rca, 2)}</span>
        <span class="r-unit">cintura/altura</span>
      </div>` : ''}
    </div>
    <div class="classificacao" style="background:${imcCls.bg};color:${imcCls.fg}">
      IMC: ${imcCls.texto}
    </div>
    ${rcqCls ? `<div class="classificacao" style="background:${rcqCls.bg};color:${rcqCls.fg}">RCQ: ${rcqCls.texto}</div>` : ''}
    ${rcaCls ? `<div class="classificacao" style="background:${rcaCls.bg};color:${rcaCls.fg}">RCA: ${rcaCls.texto}</div>` : ''}`);
}

function classIMC(imc) {
  if (imc < 18.5) return { texto: 'Abaixo do peso',    bg: '#bee3f8', fg: '#2b6cb0' };
  if (imc < 25)   return { texto: 'Peso normal',       bg: '#c6f6d5', fg: '#276749' };
  if (imc < 30)   return { texto: 'Sobrepeso',         bg: '#fefcbf', fg: '#744210' };
  if (imc < 35)   return { texto: 'Obesidade Grau I',  bg: '#fed7aa', fg: '#7b341e' };
  if (imc < 40)   return { texto: 'Obesidade Grau II', bg: '#fed7d7', fg: '#822727' };
  return               { texto: 'Obesidade Grau III', bg: '#feb2b2', fg: '#63171b' };
}

function classRCQ(rcq, sexo) {
  const limLow  = sexo === 'm' ? 0.90 : 0.80;
  const limHigh = sexo === 'm' ? 0.95 : 0.85;
  if (rcq < limLow)  return { texto: 'Risco baixo',    bg: '#c6f6d5', fg: '#276749' };
  if (rcq < limHigh) return { texto: 'Risco moderado', bg: '#fefcbf', fg: '#744210' };
  return               { texto: 'Risco alto',         bg: '#fed7d7', fg: '#822727' };
}

function classRCA(rca, idade) {
  // Referência: RCA < 0.5 = saudável para adultos
  if (rca < 0.5)  return { texto: 'RCA adequado (< 0,50)', bg: '#c6f6d5', fg: '#276749' };
  if (rca < 0.6)  return { texto: 'RCA elevado (0,50–0,59)', bg: '#fefcbf', fg: '#744210' };
  return               { texto: 'RCA muito elevado (≥ 0,60)', bg: '#fed7d7', fg: '#822727' };
}

document.addEventListener('keydown', e => {
  if (e.key === 'Enter') calcAvaliacaoGeral();
});
