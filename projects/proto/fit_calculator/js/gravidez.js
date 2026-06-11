function calcGravidez() {
  const dumStr = document.getElementById('g-dum').value;
  const ciclo  = parseFloat(document.getElementById('g-ciclo').value) || 28;

  if (!dumStr) return showErro('r-gravidez', 'Informe a data da última menstruação.');

  const dum  = new Date(dumStr);
  const hoje = new Date();
  hoje.setHours(0,0,0,0);

  if (dum > hoje) return showErro('r-gravidez', 'A DUM deve ser anterior ou igual a hoje.');

  // Ajuste por ciclo (Naegele corrigido)
  const ajuste = ciclo - 28;
  // DPP = DUM + 280 dias + ajuste
  const dpp = new Date(dum);
  dpp.setDate(dpp.getDate() + 280 + ajuste);

  // Idade gestacional
  const diasGest = Math.floor((hoje - dum) / 86400000);
  const semanasGest = Math.floor(diasGest / 7);
  const diasRest    = diasGest % 7;

  // Trimestre
  let trim, trimNum;
  if (semanasGest < 14)       { trim = '1º Trimestre'; trimNum = 1; }
  else if (semanasGest < 28)  { trim = '2º Trimestre'; trimNum = 2; }
  else                        { trim = '3º Trimestre'; trimNum = 3; }

  // Progresso (0-40 semanas)
  const prog = Math.min((semanasGest / 40) * 100, 100);

  // Dias para o parto
  const diasParaParto = Math.ceil((dpp - hoje) / 86400000);
  const jaPassou = diasParaParto < 0;

  // Data de concepção estimada (DUM + 14 + ajuste)
  const concep = new Date(dum);
  concep.setDate(concep.getDate() + 14 + ajuste);

  const fmtData = d => d.toLocaleDateString('pt-BR', { day:'2-digit', month:'long', year:'numeric' });

  showResultado('r-gravidez', `
    <div class="r-grid">
      <div class="r-item">
        <span class="r-label">Idade Gestacional</span>
        <span class="r-valor big">${semanasGest}</span>
        <span class="r-unit">sem + ${diasRest} dia${diasRest !== 1 ? 's' : ''}</span>
      </div>
      <div class="r-item">
        <span class="r-label">Trimestre</span>
        <span class="r-valor" style="font-size:1.4rem">${trimNum}º</span>
        <span class="r-unit">${trim}</span>
      </div>
      <div class="r-item">
        <span class="r-label">${jaPassou ? 'DPP (passou há)' : 'Dias para o Parto'}</span>
        <span class="r-valor">${Math.abs(diasParaParto)}</span>
        <span class="r-unit">dias</span>
      </div>
      <div class="r-item wide">
        <span class="r-label">Data Provável do Parto (DPP)</span>
        <span class="r-valor" style="font-size:1.3rem">${fmtData(dpp)}</span>
        <span class="r-unit">Regra de Naegele (ciclo ${ciclo} dias)</span>
      </div>
      <div class="r-item">
        <span class="r-label">Concepção estimada</span>
        <span class="r-valor" style="font-size:1.1rem">${fmtData(concep)}</span>
        <span class="r-unit"></span>
      </div>
    </div>
    <div style="margin-top:1rem">
      <div style="display:flex;justify-content:space-between;font-size:.78rem;color:var(--text-muted);margin-bottom:.35rem">
        <span>0 semanas</span><span>${semanasGest} sem</span><span>40 semanas</span>
      </div>
      <div class="prog-bar-wrap">
        <div class="prog-bar" style="width:${prog}%"></div>
      </div>
    </div>
    <div class="trimestre-badges" style="margin-top:.85rem">
      <span class="trim-badge trim-1 ${trimNum===1?'ativo':''}">1º Tri (0–13 sem)</span>
      <span class="trim-badge trim-2 ${trimNum===2?'ativo':''}">2º Tri (14–27 sem)</span>
      <span class="trim-badge trim-3 ${trimNum===3?'ativo':''}">3º Tri (28–40 sem)</span>
    </div>`);
}

document.addEventListener('keydown', e => {
  if (e.key === 'Enter') calcGravidez();
});
