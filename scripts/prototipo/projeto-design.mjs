// projeto-design — gera Design System e Storybook de um projeto a partir de um design.json.
// Uso: node proto.mjs projeto <pasta-do-projeto | design.json> [--out pasta]
//      node proto.mjs projeto --todos <projects-docs>      (todos os projetos que tenham design/design.json)
// Sem Playwright: só Node. Lê projects-docs/<nome>/design/design.json e escreve, na mesma pasta,
// design-system.html e storybook.html. Os componentes são montados a partir dos tokens (não vêm do código do app).
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const todos = opt('--todos');
const input = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--out' && args[i - 1] !== '--todos');

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hex = (c) => String(c).match(/#[0-9a-fA-F]{6}/)?.[0];
const lum = (c) => {
  const h = hex(c); if (!h) return 1;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4));
  return .2126 * r + .7152 * g + .0722 * b;
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const onColor = (bg) => (contrast(bg, '#ffffff') >= 3 ? '#ffffff' : '#111111');

// tokens obrigatórios de renderização, por modo: bg surface text muted line accent danger ok
const modes = (d) => {
  const t = d.tokens; const out = { light: t.light ?? t };
  if (t.dark) out.dark = t.dark;
  return out;
};
const cssVars = (m) => Object.entries(m).filter(([k]) => k !== 'gradient')
  .map(([k, v]) => `--${k}:${v}`).join(';') + ';--on-accent:' + onColor(m.accent) + ';--on-danger:' + onColor(m.danger ?? '#cc0000');

const fontLink = (d) => {
  const fams = [...new Set(Object.values(d.fonts ?? {}).filter((f) => f && !/^(system|sistema)/i.test(f)))];
  if (!fams.length) return '';
  const q = fams.map((f) => `family=${encodeURIComponent(f).replace(/%20/g, '+')}:wght@400;500;600;700;800`).join('&');
  return `<link href="https://fonts.googleapis.com/css2?${q}&display=swap" rel="stylesheet">`;
};
const stack = (f, fb) => (f && !/^(system|sistema)/i.test(f) ? `'${f}',${fb}` : fb);

const shell = (d, title, body, extraCss = '') => {
  const m = modes(d);
  const f = d.fonts ?? {};
  const radius = d.radii ?? {};
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(d.name)} · ${esc(title)}</title>${fontLink(d)}
<style>
:root{${cssVars(m.light)};--r-sm:${radius.sm ?? '8px'};--r-md:${radius.md ?? '14px'};--r-lg:${radius.lg ?? '20px'};--r-pill:${radius.pill ?? '999px'};
--f-head:${stack(f.heading ?? f.body, 'system-ui,sans-serif')};--f-body:${stack(f.body, 'system-ui,sans-serif')};--f-mono:${stack(f.mono, 'ui-monospace,Consolas,monospace')}}
${m.dark ? `html[data-mode=dark]{${cssVars(m.dark)}}` : ''}
${(d.variantes ?? []).map((v) => {
  const l = { ...m.light, ...v.light };
  return `html[data-variant=${v.id}]{${cssVars(l)}}` + (m.dark ? `html[data-variant=${v.id}][data-mode=dark]{${cssVars({ ...m.dark, ...v.dark })}}` : '');
}).join(' ')}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:15px/1.5 var(--f-body)}
a{color:var(--accent)}
.top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:14px;padding:12px 24px;background:var(--surface);border-bottom:1px solid var(--line)}
.top b{font:700 17px var(--f-head)}.top .sp{flex:1}.top a{font-size:13px;text-decoration:none;padding:6px 12px;border-radius:var(--r-pill)}
.top a.on{background:var(--accent);color:var(--on-accent)}
.top select{font:inherit;font-size:13px;border:1px solid var(--line);background:var(--bg);color:var(--text);padding:6px 10px;border-radius:var(--r-pill)}
.top button{font:inherit;font-size:13px;cursor:pointer;border:1px solid var(--line);background:var(--bg);color:var(--text);padding:6px 12px;border-radius:var(--r-pill)}
main{max-width:1080px;margin:0 auto;padding:28px 24px 80px}
h1{font:800 30px var(--f-head);margin:0 0 6px}h2{font:700 20px var(--f-head);margin:40px 0 12px;padding-top:8px}
.sub{color:var(--muted);margin:0 0 20px}.note{border:1px dashed var(--line);border-radius:var(--r-md);padding:10px 14px;color:var(--muted);font-size:13px;margin:16px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}
.sw{border:1px solid var(--line);border-radius:var(--r-md);overflow:hidden;background:var(--surface)}
.sw .c{height:74px;display:flex;align-items:flex-end;padding:8px 10px;font:600 12px var(--f-mono)}
.sw .i{padding:9px 10px;font-size:12.5px}.sw .i b{display:block;font-size:13px}.sw .i code{color:var(--muted);font:12px var(--f-mono)}
.sw .i span{color:var(--muted)}
table{border-collapse:collapse;width:100%;font-size:13.5px}td,th{border-bottom:1px solid var(--line);padding:8px 10px;text-align:left;vertical-align:top}
th{color:var(--muted);font-weight:600;font-size:12px;text-transform:uppercase;letter-spacing:.04em}
code{font:12.5px var(--f-mono)}
${extraCss}
</style></head><body>
<div class="top"><b>${esc(d.name)}</b><a href="design-system.html" class="${title === 'Design System' ? 'on' : ''}">Design System</a><a href="storybook.html" class="${title === 'Storybook' ? 'on' : ''}">Storybook</a><span class="sp"></span>
${d.variantes?.length ? `<select id="variant" title="${esc(d.variantesTitulo ?? 'Tema')}"><option value="">${esc(d.variantePadrao ?? 'Padrão')}</option>${d.variantes.map((v) => `<option value="${v.id}">${esc(v.label)}</option>`).join('')}</select>` : ''}
${m.dark ? '<button id="mode" type="button">Alternar claro/escuro</button>' : ''}</div>
<main>${body}</main>
<script>const r=document.documentElement,K='pd-${esc(d.slug)}-';
if(localStorage.getItem(K+'mode')==='dark')r.dataset.mode='dark';
const v=localStorage.getItem(K+'variant');if(v)r.dataset.variant=v;
const sel=document.getElementById('variant');if(sel){sel.value=v||'';sel.onchange=()=>{r.dataset.variant=sel.value;localStorage.setItem(K+'variant',sel.value)}}
const mb=document.getElementById('mode');if(mb)mb.onclick=()=>{const n=r.dataset.mode==='dark'?'light':'dark';r.dataset.mode=n==='dark'?'dark':'';localStorage.setItem(K+'mode',n)}</script>
</body></html>`;
};

const swatch = (c) => {
  const v = c.light ?? c.value;
  const bg = c.gradient ?? v;
  const label = c.gradient ? 'gradiente' : hex(v) ?? v;
  return `<div class="sw"><div class="c" style="background:${esc(bg)};color:${onColor(hex(v) ?? '#888888')}">${esc(label)}</div>
<div class="i"><b>${esc(c.name)}</b>${c.token ? `<code>${esc(c.token)}</code>` : ''}${c.dark ? `<br><span>escuro: ${esc(c.dark)}</span>` : ''}${c.use ? `<br><span>${esc(c.use)}</span>` : ''}</div></div>`;
};

const designSystem = (d) => {
  const groups = {};
  for (const c of d.palette ?? []) (groups[c.group ?? 'Cores'] ??= []).push(c);
  const f = d.fonts ?? {};
  const fontRows = [['Títulos', f.heading ?? f.body], ['Corpo', f.body], ['Mono', f.mono]].filter(([, v]) => v);
  const rad = d.radii ?? {};
  const sampleText = 'Aa Bb Cc 0123456789';
  return shell(d, 'Design System', `
<h1>${esc(d.name)} — Design System</h1>
<p class="sub">${esc(d.tagline ?? '')}</p>
<div class="note">Gerado de <code>design.json</code>, que resume a seção "Identidade visual" da <a href="../DOCUMENTACAO.md">DOCUMENTACAO.md</a>. ${esc(d.nota ?? '')} Fonte dos valores: ${esc(d.fonte ?? 'DOCUMENTACAO.md')}.</div>
${Object.entries(groups).map(([g, cs]) => `<h2>${esc(g)}</h2><div class="grid">${cs.map(swatch).join('')}</div>`).join('')}
<h2>Tipografia</h2>
<table><tr><th>Papel</th><th>Família</th><th>Amostra</th></tr>
${fontRows.map(([k, v], i) => `<tr><td>${k}</td><td><code>${esc(v)}</code></td><td style="font-family:${i === 0 ? 'var(--f-head)' : i === 1 ? 'var(--f-body)' : 'var(--f-mono)'};font-size:${i === 0 ? 26 : 18}px;font-weight:${i === 0 ? 700 : 400}">${sampleText}</td></tr>`).join('')}
${(d.typeScale ?? []).map((t) => `<tr><td>${esc(t.name)}</td><td><code>${esc(t.spec)}</code></td><td style="${esc(t.css)}">${esc(t.sample ?? sampleText)}</td></tr>`).join('')}
</table>
<h2>Formas</h2>
<div class="grid">${Object.entries({ Pequeno: rad.sm ?? '8px', Médio: rad.md ?? '14px', Grande: rad.lg ?? '20px', Pílula: rad.pill ?? '999px' })
    .map(([k, v]) => `<div class="sw"><div class="c" style="background:var(--surface);align-items:center;justify-content:center"><div style="width:90px;height:50px;background:var(--accent);border-radius:${v}"></div></div><div class="i"><b>${k}</b><code>${v}</code></div></div>`).join('')}</div>
${d.sombra ? `<h2>Sombra</h2><div class="sw" style="max-width:260px"><div class="c" style="height:90px;background:var(--bg);align-items:center;justify-content:center"><div style="width:120px;height:56px;background:var(--surface);border-radius:var(--r-md);box-shadow:${esc(d.sombra)}"></div></div><div class="i"><code>${esc(d.sombra)}</code></div></div>` : ''}
${(d.temas ?? []).map((t) => `<h2>${esc(t.titulo)}</h2>${t.nota ? `<p class="sub">${esc(t.nota)}</p>` : ''}<div class="grid">${t.itens.map((c) => swatch(c)).join('')}</div>`).join('')}
${(d.extras ?? []).map((e) => `<h2>${esc(e.titulo)}</h2><table>${e.linhas.map((l) => `<tr>${l.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table>`).join('')}
`);
};

// ---------- storybook ----------
// "estilo" opcional no design.json: contorno grosso + sombra dura (e, se quiser, cor de destaque e motivo de etiqueta).
// { "contorno": "2px solid var(--line)", "sombraDura": "3px 3px 0 var(--line)", "destaque": "#D6FF3A", "etiqueta": true }
const estiloExtra = (e, id) => {
  const bd = e.contorno ?? '2px solid var(--line)', sh = e.sombraDura ?? '3px 3px 0 var(--line)', hl = e.destaque;
  const on = hl ? `background:${hl};color:var(--text)` : 'background:var(--accent);color:var(--on-accent)';
  const etiqueta = e.etiqueta
    ? `\n.cd.hi{position:relative;padding-top:30px}.cd.hi::before{content:'';position:absolute;top:9px;left:50%;width:46px;height:11px;margin-left:-23px;border-radius:8px;background:var(--bg);border:${bd}}\n.cd.hi p{border-top:2px dashed currentColor;padding-top:8px}`
    : '';
  return ({
    button: `.b{border:${bd};border-radius:var(--r-md);box-shadow:${sh};transition:transform .08s,box-shadow .08s}.b:active{transform:translate(3px,3px);box-shadow:none}\n.b.s{border-color:var(--line)}.b.g{border-color:transparent;box-shadow:none}${hl ? `\n.b.s{background:${hl};color:var(--text)}` : ''}`,
    chip: `.chip{border:1.5px solid var(--line);border-radius:6px;font-family:var(--f-mono);font-size:11.5px}\n.chip.on{border-color:var(--line);${on}}`,
    input: `.f input{border:${bd};border-radius:var(--r-md);box-shadow:2px 2px 0 var(--line)}\n.f input.foc{border-color:var(--line);box-shadow:3px 3px 0 var(--accent)}`,
    card: `.cd{border:${bd};border-radius:var(--r-lg);box-shadow:${sh}}.cd.hi{border:${bd}}${etiqueta}`,
    list: `.li{border:${bd};box-shadow:${sh}}.li i{border:2px solid var(--line);border-radius:10px}`,
    nav: `.nv{border:${bd};box-shadow:${sh}}.nv a.on{${on};outline:2px solid var(--line)}`,
    alert: `.al{border:${bd};box-shadow:2px 2px 0 var(--line)}`,
    progress: `.pg{height:14px;border:${bd};background:var(--surface)}`,
  })[id] ?? '';
};

const COMPONENTS = (d) => {
  const label = d.rotulos ?? {};
  const g = d.tokens.light.gradient;
  const prim = g ? `background:${g};` : 'background:var(--accent);';
  const lista = [
    { id: 'button', name: 'Button', group: 'Ações', desc: 'Primário preenche com a cor de destaque; secundário usa contorno; perigo é só para excluir.',
      html: `<button class="b p">${esc(label.acao ?? 'Salvar')}</button> <button class="b s">${esc(label.sec ?? 'Cancelar')}</button> <button class="b g">Ghost</button> <button class="b d">${esc(label.perigo ?? 'Excluir')}</button>`,
      css: `.b{font:600 14px var(--f-body);padding:10px 20px;border-radius:var(--r-pill);border:1px solid transparent;cursor:pointer}\n.b.p{${prim}color:var(--on-accent)}\n.b.s{background:transparent;border-color:var(--accent);color:var(--accent)}\n.b.g{background:transparent;color:var(--accent)}\n.b.d{background:var(--danger);color:var(--on-danger)}` },
    { id: 'chip', name: 'Chip e Badge', group: 'Ações', desc: 'Filtros, tags e estados. O ativo usa o destaque.',
      html: `<span class="chip on">${esc(label.chipOn ?? 'Ativo')}</span> <span class="chip">${esc(label.chip ?? 'Inativo')}</span> <span class="chip ok">${esc(label.ok ?? 'Concluído')}</span> <span class="chip er">${esc(label.erro ?? 'Atenção')}</span>`,
      css: `.chip{display:inline-block;font:600 12.5px var(--f-body);padding:5px 12px;border-radius:var(--r-pill);background:var(--surface);border:1px solid var(--line);color:var(--muted)}\n.chip.on{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}\n.chip.ok{color:var(--ok);border-color:var(--ok)}\n.chip.er{color:var(--danger);border-color:var(--danger)}` },
    { id: 'input', name: 'Input', group: 'Formulários', desc: 'Campo de texto com rótulo; o foco usa o destaque.',
      html: `<label class="f"><span>${esc(label.campo ?? 'Nome')}</span><input placeholder="${esc(label.placeholder ?? 'Digite aqui')}"></label> <label class="f"><span>Busca</span><input class="foc" value="${esc(label.busca ?? 'exemplo')}"></label>`,
      css: `.f{display:inline-flex;flex-direction:column;gap:4px;margin-right:12px;font:600 12px var(--f-body);color:var(--muted)}\n.f input{font:15px var(--f-body);padding:10px 14px;border-radius:var(--r-md);border:1px solid var(--line);background:var(--surface);color:var(--text);min-width:200px}\n.f input.foc{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 22%,transparent)}` },
    { id: 'card', name: 'Card', group: 'Conteúdo', desc: 'Superfície elevada para um assunto. O destaque (cartão principal) preenche com a cor da marca.',
      html: `<div class="cd"><h4>${esc(label.cardTitulo ?? 'Título do cartão')}</h4><p>${esc(label.cardTexto ?? 'Texto de apoio em cor apagada, com no máximo duas linhas.')}</p></div> <div class="cd hi"><h4>${esc(label.cardDestaque ?? 'Cartão principal')}</h4><p>${esc(label.cardTexto2 ?? 'Um por tela, na cor de destaque.')}</p></div>`,
      css: `.cd{display:inline-block;vertical-align:top;width:250px;margin:0 12px 12px 0;padding:16px;background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg)}\n.cd h4{margin:0 0 4px;font:700 16px var(--f-head)}.cd p{margin:0;color:var(--muted);font-size:13.5px}\n.cd.hi{${prim}border-color:transparent;color:var(--on-accent)}.cd.hi p{color:inherit;opacity:.85}` },
    { id: 'list', name: 'List item', group: 'Conteúdo', desc: 'Linha de lista com ícone, título, apoio e valor à direita.',
      html: `<div class="li"><i>${esc((d.name || 'P')[0])}</i><div><b>${esc(label.itemTitulo ?? 'Item da lista')}</b><span>${esc(label.itemApoio ?? 'Detalhe do item')}</span></div><em>${esc(label.itemValor ?? '12')}</em></div><div class="li"><i>${esc((d.name || 'P')[0])}</i><div><b>${esc(label.itemTitulo2 ?? 'Outro item')}</b><span>${esc(label.itemApoio2 ?? 'Outro detalhe')}</span></div><em>${esc(label.itemValor2 ?? '8')}</em></div>`,
      css: `.li{display:flex;align-items:center;gap:12px;padding:12px 14px;background:var(--surface);border:1px solid var(--line);border-radius:var(--r-md);margin-bottom:8px;max-width:440px}\n.li i{width:38px;height:38px;border-radius:var(--r-md);display:grid;place-items:center;font:700 16px var(--f-head);font-style:normal;background:color-mix(in srgb,var(--accent) 16%,var(--surface));color:var(--accent)}\n.li div{flex:1;display:flex;flex-direction:column}.li span{color:var(--muted);font-size:12.5px}.li em{font:600 14px var(--f-mono);font-style:normal}` },
    { id: 'nav', name: 'Navegação', group: 'Estrutura', desc: 'Barra de abas; a aba ativa usa o destaque.',
      html: `<nav class="nv">${(label.abas ?? ['Início', 'Buscar', 'Atividade', 'Perfil']).map((a, i) => `<a class="${i === 0 ? 'on' : ''}"><u></u>${esc(a)}</a>`).join('')}</nav>`,
      css: `.nv{display:flex;max-width:440px;padding:8px;background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg)}\n.nv a{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px;border-radius:var(--r-md);font:600 11.5px var(--f-body);color:var(--muted)}\n.nv a u{width:18px;height:18px;border-radius:5px;background:currentColor;opacity:.35}\n.nv a.on{color:var(--accent);background:color-mix(in srgb,var(--accent) 14%,transparent)}.nv a.on u{opacity:1}` },
    { id: 'alert', name: 'Alerta e status', group: 'Feedback', desc: 'Sucesso e erro usam as cores semânticas, fora da marca.',
      html: `<div class="al ok">${esc(label.alertaOk ?? 'Tudo certo, alterações salvas.')}</div><div class="al er">${esc(label.alertaErro ?? 'Não foi possível concluir. Tente de novo.')}</div>`,
      css: `.al{max-width:440px;padding:11px 14px;border-radius:var(--r-md);margin-bottom:8px;font-size:14px;border:1px solid}\n.al.ok{color:var(--ok);border-color:var(--ok);background:color-mix(in srgb,var(--ok) 10%,var(--surface))}\n.al.er{color:var(--danger);border-color:var(--danger);background:color-mix(in srgb,var(--danger) 10%,var(--surface))}` },
    { id: 'progress', name: 'Progresso', group: 'Feedback', desc: 'Barra de progresso na cor de destaque.',
      html: `<div class="pg"><div style="width:35%"></div></div><div class="pg"><div style="width:72%"></div></div>`,
      css: `.pg{max-width:440px;height:10px;border-radius:var(--r-pill);background:var(--line);margin-bottom:10px;overflow:hidden}\n.pg div{height:100%;border-radius:inherit;${prim}}` },
  ];
  return d.estilo ? lista.map((c) => ({ ...c, css: c.css + '\n' + estiloExtra(d.estilo, c.id) })) : lista;
};

const storybook = (d) => {
  const comps = COMPONENTS(d);
  const groups = {};
  for (const c of comps) (groups[c.group] ??= []).push(c);
  const css = `.layout{display:grid;grid-template-columns:200px 1fr;gap:32px}.side{position:sticky;top:70px;align-self:start;font-size:13.5px}
.side b{display:block;margin:14px 0 4px;color:var(--muted);font-size:11.5px;text-transform:uppercase;letter-spacing:.05em}.side a{display:block;padding:4px 0;text-decoration:none;color:var(--text)}
.story{border:1px solid var(--line);border-radius:var(--r-lg);margin-bottom:28px;overflow:hidden;background:var(--surface)}
.story>header{padding:14px 18px;border-bottom:1px solid var(--line)}.story h3{margin:0;font:700 17px var(--f-head)}.story header p{margin:2px 0 0;color:var(--muted);font-size:13px}
.prev{padding:24px 18px;background:var(--bg)}pre{margin:0;padding:14px 18px;overflow:auto;font:12.5px/1.55 var(--f-mono);border-top:1px solid var(--line);background:var(--surface);color:var(--text);white-space:pre-wrap}
.tabs{display:flex;gap:6px;padding:8px 18px 0}.tabs button{font:600 12px var(--f-body);cursor:pointer;border:0;background:none;color:var(--muted);padding:6px 10px;border-bottom:2px solid transparent}
.tabs button.on{color:var(--accent);border-color:var(--accent)}.pane{display:none}.pane.on{display:block}
@media(max-width:760px){.layout{grid-template-columns:1fr}.side{display:none}}
${comps.map((c) => c.css).join('\n')}`;
  const body = `<h1>${esc(d.name)} — Storybook</h1>
<p class="sub">Catálogo de componentes na identidade do projeto. ${[d.variantes?.length ? 'Troque ' + (d.variantesTitulo ?? 'o tema').toLowerCase() + ' no seletor do topo.' : '', d.tokens.dark ? 'Troque claro/escuro no topo.' : '', !d.variantes?.length && !d.tokens.dark ? 'Este projeto tem um tema só.' : ''].filter(Boolean).join(' ')}</p>
<div class="note">Os componentes são <b>montados a partir dos tokens</b> do <a href="design-system.html">Design System</a> (cores, fontes e raios da DOCUMENTACAO.md). Não são o código do app: servem de referência para desenhar telas e para conferir contraste. (inferido)</div>
<div class="layout"><aside class="side">${Object.entries(groups).map(([g, cs]) => `<b>${esc(g)}</b>${cs.map((c) => `<a href="#${c.id}">${esc(c.name)}</a>`).join('')}`).join('')}</aside>
<div>${comps.map((c) => `<section class="story" id="${c.id}"><header><h3>${esc(c.name)}</h3><p>${esc(c.desc)}</p></header>
<div class="tabs"><button class="on" data-p="v">Preview</button><button data-p="h">HTML</button><button data-p="c">CSS</button></div>
<div class="pane v on"><div class="prev">${c.html}</div></div><div class="pane h"><pre>${esc(c.html.replace(/> </g, '>\n<'))}</pre></div><div class="pane c"><pre>${esc(c.css)}</pre></div></section>`).join('')}</div></div>
<script>document.querySelectorAll('.story').forEach(s=>s.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{
s.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));s.querySelectorAll('.pane').forEach(p=>p.classList.toggle('on',p.classList.contains(b.dataset.p)))}))</script>`;
  return shell(d, 'Storybook', body, css);
};

const build = (file, outDir) => {
  const d = JSON.parse(readFileSync(file, 'utf8'));
  if (!d.tokens?.light && !d.tokens?.bg) throw new Error(`${file}: faltam tokens (bg, surface, text, muted, line, accent, danger, ok)`);
  if (!d.tokens.light) d.tokens = { light: d.tokens };
  const dir = outDir ?? dirname(file);
  writeFileSync(join(dir, 'design-system.html'), designSystem(d));
  writeFileSync(join(dir, 'storybook.html'), storybook(d));
  console.log(`ok ${d.name}: ${join(dir, 'design-system.html')} e storybook.html`);
};

if (todos) {
  const root = resolve(todos);
  let n = 0;
  for (const p of readdirSync(root)) {
    const f = join(root, p, 'design', 'design.json');
    if (existsSync(f) && statSync(f).isFile()) { build(f); n++; }
  }
  console.log(`${n} projeto(s).`);
} else if (input) {
  const p = resolve(input);
  build(statSync(p).isDirectory() ? join(p, 'design', 'design.json') : p, opt('--out') ? resolve(opt('--out')) : undefined);
} else {
  console.error('uso: node proto.mjs projeto <pasta | design.json> [--out pasta]\n     node proto.mjs projeto --todos <projects-docs>');
  process.exit(1);
}
