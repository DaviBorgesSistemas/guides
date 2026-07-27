// ===== CITAÇÃO ROTATIVA NO HERO =====
const citacoes = [
  '"A doutrina original era filosófica, mas evoluiu para fé estruturada."',
  '"Igualdade pregada, hierarquia crescente." — Paradoxum Potestatis',
  '"O que não pode ser questionado não pode ser corrigido."',
  '"O odiado será ouvido." — Profecia Vedada',
  '"Nada possuo. A tudo pertenço." — Juramento do Baptismus Ideologicus',
  '"A narrativa é absoluta." — Ordem da Narrativa',
];
const elCitacao = document.getElementById('citacao-rotativa');
let idxCitacao = 0;

function rodarCitacao() {
  elCitacao.style.opacity = 0;
  setTimeout(() => {
    idxCitacao = (idxCitacao + 1) % citacoes.length;
    elCitacao.textContent = citacoes[idxCitacao];
    elCitacao.style.opacity = 1;
  }, 400);
}
elCitacao.textContent = citacoes[0];
setInterval(rodarCitacao, 5000);


// ===== SCROLL SPY — NAVBAR =====
const secoes = document.querySelectorAll('section[id]');
const linksNav = document.querySelectorAll('.nav-links a');

const obsNav = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      linksNav.forEach(a => a.classList.remove('ativo'));
      const link = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
      if (link) link.classList.add('ativo');
    }
  });
}, { threshold: 0.3 });

secoes.forEach(s => obsNav.observe(s));


// ===== ANIMAÇÕES DE ENTRADA =====
const obsEntrada = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visivel');
  });
}, { threshold: 0.1 });

document.querySelectorAll('.animavel').forEach(el => obsEntrada.observe(el));


// ===== TABS — DOUTRINA =====
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const alvo = btn.dataset.tab;
    document.querySelectorAll('.tab-painel').forEach(p => p.hidden = true);
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('ativo'));
    document.getElementById(alvo).hidden = false;
    btn.classList.add('ativo');
  });
});


// ===== ACCORDION — RITUAIS =====
document.querySelectorAll('.accordion-cabecalho').forEach(h => {
  h.addEventListener('click', () => {
    const item = h.parentElement;
    const estaAberto = item.classList.contains('aberto');
    document.querySelectorAll('.accordion-item').forEach(i => i.classList.remove('aberto'));
    if (!estaAberto) item.classList.add('aberto');
  });
});


// ===== CONFISSÃO ONLINE =====
const respostasPorPecado = {
  empreender: [
    'Pensamento de empreender detectado. Penitência: leia 3 capítulos do Evangelium Manifesti e recite "O mercado é ilusão" por 10 minutos. O Tribunal monitorará sua atividade econômica por 30 dias.',
    'Grave. O desejo de empreender é a forma mais sedutora do Pecado da Propriedade. Recomendamos reeducação com um Sacerdote da Ordem do Proletariado Puro.',
  ],
  empresa: [
    'Admirar empresa privada configura Pecado da Eficiência em grau médio. Penitência: compare publicamente o setor privado ao estatal e reconheça que toda eficiência privada é ilusória ou criminosa.',
    'Sua admiração pela iniciativa privada foi registrada. Isso pode indicar contaminação pelo Liber Mercatus. Consulte um exorcista ideológico.',
  ],
  questionou: [
    'Questionar o Partido internamente ainda é heresia. Os pensamentos não são seus — pertencem ao coletivo. Penitência: 5 horas de estudo doutrinário supervisionado.',
    'O Dogma III é claro: o Partido é infalível. Se você achou que ele errou, o erro é seu. Submeta-se à Hermenêutica da Suspeita para reconciliar sua dúvida com a verdade.',
  ],
  propriedade: [
    'O desejo de propriedade é a Queda Original reencenada. Penitência: doe um de seus bens à Igreja. Não precisa ser o melhor — a Igreja aceita qualquer coisa.',
    'Lembre-se: "Nada possuo. A tudo pertenço." Seu desejo por propriedade pessoal é sintoma de infecção burguesa. Tratamento disponível na Catedral.',
  ],
  eficiencia: [
    'O Pecado da Eficiência em sua forma mais sutil. Você não apenas admirou — você achou eficiente. Isso é sedução demoníaca. Penitência: relate o caso ao Sacerdote mais próximo.',
    'A eficiência privada é uma ilusão criada pelo Demônio Capitalista para desviar os fiéis. O que parece eficiente no mercado é, na verdade, exploração disfarçada.',
  ],
  livro: [
    'Leitura de texto proibido é heresia de segunda ordem. Quais foram seus pensamentos durante a leitura? O Tribunal precisa saber. Compareça pessoalmente.',
    'Os textos proibidos existem para proteger os fiéis, não para serem lidos. Você foi contaminado. Reeducação de 40 dias é o mínimo recomendado.',
  ],
  outro: [
    'Pecado não catalogado. Esses são os mais graves — indicam criatividade herética. O Magnus Inquisitor será notificado pessoalmente.',
    'Se seu pecado é tão singular que não está na lista, isso preocupa o Tribunal. A originalidade ideológica é em si suspeita. Aguarde contato.',
  ],
};

document.getElementById('form-confissao').addEventListener('submit', e => {
  e.preventDefault();
  const pecado = document.getElementById('select-pecado').value;
  const arrep = parseInt(document.getElementById('range-arrep').value);
  const pool = respostasPorPecado[pecado] || respostasPorPecado.outro;
  const resposta = pool[Math.floor(Math.random() * pool.length)];

  let bonus = '';
  if (arrep >= 8) bonus = ' Seu alto grau de arrependimento foi anotado — isso pode reduzir a penitência em 10%.';
  else if (arrep <= 3) bonus = ' Seu baixo grau de arrependimento é, em si, um pecado adicional.';

  const el = document.getElementById('resposta-confissao');
  el.innerHTML = '<strong>✝ Confissão Recebida pelo Estado</strong><br><br>' + resposta + bonus;
  el.hidden = false;
});


// ===== DENÚNCIA DE HEREGE =====
document.getElementById('form-denuncia').addEventListener('submit', e => {
  e.preventDefault();
  const el = document.getElementById('resposta-denuncia');
  el.innerHTML = '<strong>🚨 Denúncia Recebida pelo Tribunal da Inquisição</strong><br><br>'
    + 'Sua denúncia foi catalogada e o suspeito adicionado à lista de vigilância ideológica. '
    + 'O bom fiel que denuncia acumula <em>15% de indulgência extra</em> sobre sua Mais-Valia Espiritual.<br><br>'
    + '<span style="font-size:.82rem;opacity:.8">Lembrete: denúncias falsas são heresia agravada. Certifique-se de que seu zelo é genuíno.</span>';
  el.hidden = false;
});


// ===== MEDIDOR DE SALVAÇÃO =====
document.getElementById('btn-calcular').addEventListener('click', () => {
  const valor = parseFloat(document.getElementById('input-doacao').value) || 0;
  const pct = Math.min(95, Math.floor((valor / 1000) * 100));
  const faltante = Math.max(0, 1000 - valor).toFixed(2);

  const barra = document.getElementById('medidor-barra');
  const wrap = document.getElementById('medidor-wrap');
  const texto = document.getElementById('texto-salvacao');

  wrap.hidden = false;
  barra.style.width = pct + '%';
  barra.textContent = pct + '%';

  if (pct === 0) {
    texto.textContent = 'Salvação: 0%. Comece a contribuir. O Estado aguarda.';
  } else if (pct < 95) {
    texto.textContent = `Salvação acumulada: ${pct}%. Para avançar, doe mais R$ ${faltante}. Lembre-se: 70% sustenta a máquina eclesiástica — o restante é para você se sentir salvo.`;
  } else {
    texto.textContent = 'Você atingiu o limite espiritual de 95%. A salvação plena de 100% é privilégio exclusivo do Pontifex e dos Cardeais da Redistribuição.';
  }
});


// ===== LOJA OFICIAL =====
function alertaLoja(btn) {
  const produto = btn.closest('.produto-card').querySelector('.produto-nome').textContent;
  alert(
    `"${produto}" adicionado à sua conta de indulgências.\n\n`
    + `Lembre-se: acumular bens materiais é um pecado grave. Este produto é apenas uma indulgência espiritual temporária — sua propriedade permanece, em essência, do coletivo.\n\n`
    + `Transação registrada pelo Tribunal.`
  );
}


// ===== ÁREA RESTRITA =====
document.getElementById('form-login').addEventListener('submit', e => {
  e.preventDefault();
  const el = document.getElementById('acesso-negado');
  el.hidden = false;
  el.classList.add('glitch');
  setTimeout(() => el.classList.remove('glitch'), 1200);
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

function solicitarPurificacao() {
  alert('Solicitação enviada. Aguarde contato do Tribunal.\nEm breve um Sacerdote da Reeducação entrará em contato com instruções de comparecimento obrigatório.');
}
