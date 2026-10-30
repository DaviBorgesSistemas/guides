const CHAVE = 'prumo_apontamentos_v1';

const vistorias = [
  { id: 'VST-021', cliente: 'Condomínio Aurora', endereco: 'Rua das Acácias, 120, bloco B', hora: '09:00' },
  { id: 'VST-022', cliente: 'Marina Alves', endereco: 'Av. Beira Mar, 540, ap. 302', hora: '11:30' },
  { id: 'VST-023', cliente: 'Oficina Rocha', endereco: 'Rua Industrial, 88', hora: '15:00' },
];
const patologias = ['Fissura', 'Trinca', 'Rachadura', 'Infiltração', 'Umidade ascendente', 'Eflorescência', 'Corrosão de armadura', 'Destacamento de revestimento', 'Mofo', 'Deformação de laje', 'Outra'];
const locais = ['Fachada', 'Sala', 'Quarto', 'Cozinha', 'Banheiro', 'Garagem', 'Laje ou cobertura', 'Pilar ou viga', 'Muro', 'Área externa'];

const tela = document.getElementById('tela');
const estado = document.getElementById('estado');
const envio = document.getElementById('envio');
const btnEnviar = document.getElementById('btn-enviar');
const chaveOffline = document.getElementById('chave-offline');

let dados = carregar();
let offline = false;

function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE));
    if (salvo) return salvo;
  } catch (e) { /* segue com os dados de exemplo */ }
  return [
    { id: 'a1', vistoria: 'VST-021', patologia: 'Infiltração', local: 'Garagem', severidade: 'moderada', medida: '', obs: 'Mancha úmida no teto, perto da junta de dilatação.', foto: '', gps: '', criado: '2026-10-30T09:12', sincronizado: true },
    { id: 'a2', vistoria: 'VST-021', patologia: 'Trinca', local: 'Fachada', severidade: 'grave', medida: '1.2', obs: 'Trinca inclinada a partir do canto da janela do 2º andar.', foto: '', gps: '', criado: '2026-10-30T09:31', sincronizado: true },
  ];
}
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(dados)); }
  catch (e) { aviso('Sem espaço para guardar as fotos neste navegador.'); }
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pendentes = () => dados.filter(d => !d.sincronizado);
const rotuloSev = { leve: 'Leve', moderada: 'Moderada', grave: 'Grave' };

/* ---------- estado e envio ---------- */
function atualizarEstado() {
  const n = pendentes().length;
  estado.className = 'estado';
  if (offline) {
    estado.classList.add('offline');
    estado.textContent = n ? `Sem internet. ${n} apontamento${n > 1 ? 's' : ''} guardado${n > 1 ? 's' : ''} no aparelho.` : 'Sem internet. Você pode continuar anotando.';
  } else if (n) {
    estado.classList.add('pendente');
    estado.textContent = `Online. ${n} apontamento${n > 1 ? 's' : ''} para enviar.`;
  } else {
    estado.textContent = 'Online. Tudo enviado.';
  }
  envio.hidden = n === 0;
  btnEnviar.disabled = offline;
  btnEnviar.textContent = offline ? 'Envio disponível quando a internet voltar' : `Enviar ${n} apontamento${n > 1 ? 's' : ''}`;
}

chaveOffline.addEventListener('change', () => {
  offline = chaveOffline.checked;
  atualizarEstado();
  if (!offline && pendentes().length) aviso('Internet de volta. Toque em enviar para sincronizar.');
});

btnEnviar.addEventListener('click', () => {
  if (offline) return;
  btnEnviar.disabled = true;
  btnEnviar.textContent = 'Enviando...';
  setTimeout(() => {
    const n = pendentes().length;
    dados.forEach(d => { d.sincronizado = true; });
    salvar();
    atualizarEstado();
    renderizar();
    aviso(`${n} apontamento${n > 1 ? 's enviados' : ' enviado'}. Já aparecem no painel.`);
  }, 900);
});

function aviso(msg) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div');
  t.className = 'toast';
  t.setAttribute('role', 'status');
  t.textContent = msg;
  document.querySelector('.aparelho').appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

/* ---------- telas ---------- */
let rota = { nome: 'lista' };
function ir(nome, extra = {}) { rota = { nome, ...extra }; renderizar(); tela.focus(); window.scrollTo(0, 0); }

function renderizar() {
  if (rota.nome === 'lista') return telaLista();
  if (rota.nome === 'detalhe') return telaDetalhe(rota.id);
  if (rota.nome === 'novo') return telaNovo(rota.id);
}

function telaLista() {
  tela.innerHTML = `
    <h1>Vistorias de hoje</h1>
    <p class="sub">Sexta, 30 de outubro</p>
    <ul class="lista">
      ${vistorias.map(v => {
        const n = dados.filter(d => d.vistoria === v.id).length;
        return `<li><button class="item-btn" data-id="${v.id}">
          <span class="hora">${v.hora}</span>
          <span><strong>${esc(v.cliente)}</strong><span class="end">${esc(v.endereco)}</span>
          <span class="cont">${n ? n + ' apontamento' + (n > 1 ? 's' : '') : 'Nenhum apontamento'}</span></span>
        </button></li>`;
      }).join('')}
    </ul>`;
  tela.querySelectorAll('.item-btn').forEach(b => b.addEventListener('click', () => ir('detalhe', { id: b.dataset.id })));
}

function telaDetalhe(id) {
  const v = vistorias.find(x => x.id === id);
  const itens = dados.filter(d => d.vistoria === id).sort((a, b) => b.criado.localeCompare(a.criado));
  tela.innerHTML = `
    <button class="voltar" id="voltar">Voltar para as vistorias</button>
    <h1>${esc(v.cliente)}</h1>
    <p class="sub">${esc(v.endereco)}</p>
    <button class="btn sinal" id="novo" style="width:100%;margin-bottom:1.2rem">Novo apontamento</button>
    ${itens.length ? itens.map(cartao).join('') : '<p class="vazio">Nenhum apontamento ainda. Toque em Novo apontamento para registrar o primeiro.</p>'}`;
  document.getElementById('voltar').addEventListener('click', () => ir('lista'));
  document.getElementById('novo').addEventListener('click', () => ir('novo', { id }));
}

function cartao(d) {
  const medida = d.medida ? `, ${String(d.medida).replace('.', ',')} mm` : '';
  return `<article class="apontamento">
    ${d.foto ? `<img class="miniatura" src="${d.foto}" alt="Foto: ${esc(d.patologia)} em ${esc(d.local)}">` : '<div class="miniatura">Sem foto</div>'}
    <div>
      <h3>${esc(d.patologia)}, ${esc(d.local.toLowerCase())}${medida}</h3>
      ${d.obs ? `<p>${esc(d.obs)}</p>` : ''}
      <div class="linha-meta">
        <span class="badge ${d.severidade}">${rotuloSev[d.severidade]}</span>
        ${d.sincronizado ? '<span class="ok">Enviado</span>' : '<span class="pend">Guardado no aparelho</span>'}
      </div>
    </div>
  </article>`;
}

function telaNovo(id) {
  const v = vistorias.find(x => x.id === id);
  tela.innerHTML = `
    <button class="voltar" id="voltar">Cancelar</button>
    <h1>Novo apontamento</h1>
    <p class="sub">${esc(v.cliente)}</p>
    <form class="form" id="form" novalidate>
      <div>
        <label for="patologia">Patologia</label>
        <select id="patologia" required><option value="">Escolha</option>${patologias.map(p => `<option>${p}</option>`).join('')}</select>
      </div>
      <div class="dupla">
        <div>
          <label for="local">Local</label>
          <select id="local" required><option value="">Escolha</option>${locais.map(p => `<option>${p}</option>`).join('')}</select>
        </div>
        <div>
          <label for="medida">Abertura (mm)</label>
          <input id="medida" type="number" step="0.1" min="0" inputmode="decimal" placeholder="Opcional">
        </div>
      </div>
      <fieldset>
        <legend>Gravidade</legend>
        <div class="sev">
          <label class="s-leve"><input type="radio" name="sev" value="leve"><span><b>Leve</b></span></label>
          <label class="s-moderada"><input type="radio" name="sev" value="moderada"><span><b>Moderada</b></span></label>
          <label class="s-grave"><input type="radio" name="sev" value="grave"><span><b>Grave</b></span></label>
        </div>
      </fieldset>
      <div>
        <label for="obs">Observações</label>
        <textarea id="obs" rows="3" placeholder="O que você viu? Onde começa? Há sinais de evolução?"></textarea>
      </div>
      <div>
        <label for="foto">Foto</label>
        <div class="foto-area">
          <div class="miniatura" id="previa">Sem foto</div>
          <input id="foto" type="file" accept="image/*" capture="environment">
        </div>
      </div>
      <div>
        <button class="btn sec pequeno" type="button" id="btn-gps">Usar minha localização</button>
        <p class="gps-info" id="gps-info"></p>
      </div>
      <p class="erro" id="erro" role="alert"></p>
      <div class="acoes">
        <button class="btn sec" type="button" id="cancelar">Cancelar</button>
        <button class="btn" type="submit">Salvar</button>
      </div>
    </form>`;

  let foto = '', gps = '';
  const get = i => document.getElementById(i);
  get('voltar').addEventListener('click', () => ir('detalhe', { id }));
  get('cancelar').addEventListener('click', () => ir('detalhe', { id }));

  get('foto').addEventListener('change', e => {
    const arq = e.target.files[0];
    if (!arq) return;
    reduzir(arq, 480).then(url => {
      foto = url;
      get('previa').outerHTML = `<img class="miniatura" id="previa" src="${url}" alt="Prévia da foto">`;
    });
  });

  get('btn-gps').addEventListener('click', () => {
    const info = get('gps-info');
    if (!navigator.geolocation) { info.textContent = 'Este aparelho não informa a localização.'; return; }
    info.textContent = 'Buscando localização...';
    navigator.geolocation.getCurrentPosition(
      p => { gps = `${p.coords.latitude.toFixed(5)}, ${p.coords.longitude.toFixed(5)}`; info.textContent = `Localização guardada: ${gps}`; },
      () => { info.textContent = 'Não foi possível obter a localização. Permita o acesso e tente de novo.'; }
    );
  });

  get('form').addEventListener('submit', e => {
    e.preventDefault();
    const pat = get('patologia').value, loc = get('local').value;
    const sev = document.querySelector('input[name=sev]:checked');
    if (!pat || !loc || !sev) { get('erro').textContent = 'Escolha a patologia, o local e a gravidade.'; return; }
    dados.push({
      id: 'a' + Date.now(), vistoria: id, patologia: pat, local: loc, severidade: sev.value,
      medida: get('medida').value, obs: get('obs').value.trim(), foto, gps,
      criado: new Date().toISOString().slice(0, 16), sincronizado: false,
    });
    salvar();
    atualizarEstado();
    ir('detalhe', { id });
    aviso(offline ? 'Apontamento guardado no aparelho.' : 'Apontamento salvo. Toque em enviar quando quiser.');
  });
}

function reduzir(arquivo, lado) {
  return new Promise(resolve => {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const esc = Math.min(1, lado / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * esc);
        c.height = Math.round(img.height * esc);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.6));
      };
      img.src = r.result;
    };
    r.readAsDataURL(arquivo);
  });
}

document.getElementById('btn-zerar').addEventListener('click', () => {
  try { localStorage.removeItem(CHAVE); } catch (e) { /* ignora */ }
  dados = carregar();
  atualizarEstado();
  ir('lista');
});

atualizarEstado();
renderizar();
