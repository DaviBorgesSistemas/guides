// Medidor de fissura: a espessura do traço acompanha a abertura em milímetros.
const barra = document.getElementById('largura');
const fissura = document.getElementById('fissura');
const fitaTexto = document.getElementById('fita-texto');
const leitura = document.getElementById('medidor-leitura');
const regua = document.getElementById('regua');

// Régua lateral com marcas a cada 20 unidades do desenho.
for (let i = 0; i <= 20; i++) {
  const y = 30 + i * 20;
  const t = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  t.setAttribute('x1', 28);
  t.setAttribute('x2', i % 5 === 0 ? 50 : 40);
  t.setAttribute('y1', y);
  t.setAttribute('y2', y);
  regua.appendChild(t);
}

// Faixas usuais de classificação (ilustrativas).
const faixas = [
  { ate: 0.5, nome: 'Fissura', texto: 'Em geral pouco profunda. Vale acompanhar e tratar a causa.' },
  { ate: 1.5, nome: 'Trinca', texto: 'Já atravessa o elemento. Peça uma vistoria para achar a causa.' },
  { ate: 5, nome: 'Rachadura', texto: 'Abertura grande. Há risco, chame uma engenheira.' },
  { ate: Infinity, nome: 'Fenda ou brecha', texto: 'Abertura muito grande. Isole a área e chame uma engenheira.' },
];

function formatar(mm) {
  return mm.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

function atualizar() {
  const mm = Number(barra.value) / 10;            // 0,1 a 10,0 mm
  const traco = 1 + mm * 2.2;                      // espessura visível no desenho
  fissura.setAttribute('stroke-width', traco.toFixed(1));
  fitaTexto.textContent = formatar(mm) + ' mm';
  const faixa = faixas.find(f => mm <= f.ate);
  leitura.innerHTML = `<strong>${faixa.nome}, ${formatar(mm)} mm.</strong> ${faixa.texto}`;
  barra.setAttribute('aria-valuetext', `${faixa.nome}, ${formatar(mm)} milímetros`);
}
barra.addEventListener('input', atualizar);
atualizar();

// Formulário de contato: validação simples e mensagem de sucesso.
const form = document.getElementById('form-contato');
const sucesso = document.getElementById('sucesso');

function erro(campo, msg) {
  const el = form.querySelector(`[data-erro="${campo}"]`);
  const input = form.elements[campo];
  if (el) el.textContent = msg;
  if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
}

form.addEventListener('submit', e => {
  e.preventDefault();
  sucesso.hidden = true;
  let ok = true;
  const d = Object.fromEntries(new FormData(form));

  if (!d.nome.trim()) { erro('nome', 'Informe seu nome.'); ok = false; } else erro('nome', '');
  const c = d.contato.trim();
  const valido = /^\S+@\S+\.\S+$/.test(c) || c.replace(/\D/g, '').length >= 10;
  if (!valido) { erro('contato', 'Informe um e-mail válido ou telefone com DDD.'); ok = false; } else erro('contato', '');
  if (!d.tipo) { erro('tipo', 'Escolha o tipo de imóvel.'); ok = false; } else erro('tipo', '');
  if (d.mensagem.trim().length < 10) { erro('mensagem', 'Descreva o problema em pelo menos 10 caracteres.'); ok = false; } else erro('mensagem', '');

  if (!ok) { form.querySelector('[aria-invalid="true"]').focus(); return; }

  // No sistema real, este envio cria o cliente e a solicitação de proposta no painel admin.
  sucesso.textContent = `Pedido enviado, ${d.nome.split(' ')[0]}. Vamos responder com uma proposta em até 2 dias úteis.`;
  sucesso.hidden = false;
  form.reset();
});
