#!/usr/bin/env node
// Baixa as N primeiras imagens de uma busca no Pinterest ou no DeviantArt.
//
// Setup (uma vez, na pasta scripts/):
//   npm install && npx playwright install chromium   # Pinterest e feed do DeviantArt usam navegador
//
// Uso:
//   node image_downloader.mjs pinterest "gato laranja" 30
//   node image_downloader.mjs pinterest "arquitetura brutalista" 50 -o minhas_fotos --ver
//   node image_downloader.mjs deviantart "pixel art city" 30
//   node image_downloader.mjs deviantart "ui design" 50 --popular
//   node image_downloader.mjs deviantart "ui design" 1000 --pagina 2   # imagens 1001–2000
//   node image_downloader.mjs deviantart --galeria nome_do_artista 20
//   node image_downloader.mjs deviantart --feed 40       # quem você segue (exige login antes)
//   node image_downloader.mjs deviantart --home 100      # recomendações da página inicial (exige login antes)
//   node image_downloader.mjs login pinterest            # uma vez: entra e salva a sessão
//   node image_downloader.mjs login deviantart
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createInterface } from 'node:readline/promises';

const HEADERS = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36' };
const AQUI = dirname(fileURLToPath(import.meta.url));
const PERFIS = join(AQUI, '.perfil'); // sessões salvas (cookies), uma pasta por site; fora do git
const DOWNLOADS = join(AQUI, 'download'); // pasta padrão das imagens, uma subpasta por busca; fora do git
const LOGIN_URL = { pinterest: 'https://www.pinterest.com/login/', deviantart: 'https://www.deviantart.com/users/login' };

const TAMANHOS_OK = /pinimg\.com\/(236x|474x|564x|736x)\/(.+)$/;
const RSS = 'https://backend.deviantart.com/rss.xml';
const RSS_PAGINA = 60; // tamanho de página do feed RSS
const URL_FEED_DA = 'https://www.deviantart.com/watch/deviations'; // só quem você segue
const URL_HOME_DA = 'https://www.deviantart.com/'; // recomendações personalizadas, rolagem infinita
const DOWNLOADS_SIMULTANEOS = 6;
const VIEWPORT = { viewport: { width: 1400, height: 1000 } };

const sair = (msg) => { console.error(msg); process.exit(1); };
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const nomePasta = (s, re) => s.replace(re, '_').replace(/^_+|_+$/g, '');

/** Barra de progresso numa linha só (fora de terminal, só imprime o resultado ao terminar). */
function barra(rotulo, total) {
  const tty = process.stdout.isTTY, inicio = Date.now();
  let atual = 0;
  const desenhar = () => {
    if (!tty) return;
    const largura = 30, cheio = Math.round((Math.min(atual, total) / total) * largura);
    const s = ((Date.now() - inicio) / 1000).toFixed(0);
    process.stdout.write(`\r\x1b[K${rotulo} [${'█'.repeat(cheio)}${'░'.repeat(largura - cheio)}] ${atual}/${total} · ${s}s`);
  };
  return {
    set(n) { atual = n; desenhar(); },
    avisar(msg) { if (tty) process.stdout.write('\r\x1b[K'); console.error(msg); desenhar(); }, // mensagem acima da barra
    fim() { desenhar(); if (tty) process.stdout.write('\n'); else console.log(`${rotulo.trim()}: ${atual}/${total}`); },
  };
}

// ---------------------------------------------------------------- navegador (compartilhado)
/** Abre o navegador com o perfil persistente do site.
 *  Usa o Chrome instalado (se houver) e tira a flag de automação: o Google recusa
 *  login no "Chrome for Testing" ("Esse navegador ou app pode não ser seguro"). */
async function contexto(site, headless, extra = {}) {
  const { chromium } = await import('playwright');
  const opcoes = {
    headless, locale: 'pt-BR', ignoreDefaultArgs: ['--enable-automation'],
    args: ['--disable-blink-features=AutomationControlled'], ...extra,
  };
  try {
    return await chromium.launchPersistentContext(join(PERFIS, site), { channel: 'chrome', ...opcoes });
  } catch {
    return chromium.launchPersistentContext(join(PERFIS, site), opcoes);
  }
}

/** Abre o navegador para você entrar no site; a sessão fica salva no perfil. */
async function login(site) {
  const ctx = await contexto(site, false, { viewport: null });
  const page = ctx.pages()[0] ?? await ctx.newPage();
  await page.goto(LOGIN_URL[site]);
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  await rl.question('Faça login na janela aberta e, quando estiver logado, volte aqui e aperte Enter... ');
  rl.close();
  await ctx.close();
  console.log('Sessão salva.');
}

/** Rola a página e junta imagens via `coletar(page)` até ter n, `acabou()` dizer que não há mais,
 *  ou passar `paciencia` rodadas sem nada novo. Travou? Sobe e desce para forçar a próxima página. */
async function rolarColetando(page, achados, n, coletar, { acabou = () => false, paciencia = 12 } = {}) {
  const progresso = barra('Coletando ', n);
  let semNovidade = 0;
  while (achados.size < n && semNovidade < paciencia && !acabou()) {
    const antes = achados.size;
    await coletar(page);
    progresso.set(achados.size);
    semNovidade = achados.size === antes ? semNovidade + 1 : 0;
    if (achados.size >= n || acabou()) break;
    if (semNovidade > 0 && semNovidade % 4 === 0) { // tranco: o carregamento só dispara ao entrar de novo no fim da página
      await page.mouse.wheel(0, -3000);
      await page.waitForTimeout(600);
      await page.keyboard.press('End');
    } else {
      await page.mouse.wheel(0, 800); // passo menor que a viewport: o conteúdo é virtualizado/carregado sob demanda
    }
    await page.waitForTimeout(1200);
  }
  progresso.set(Math.min(achados.size, n));
  progresso.fim();
}

// ---------------------------------------------------------------- Pinterest
/** Rola a página de busca e devolve até n caminhos únicos de imagem. */
async function coletarPinterest(query, n, headless) {
  const achados = new Set(); // Set preserva a ordem de aparição
  const ctx = await contexto('pinterest', headless, VIEWPORT);
  const page = ctx.pages()[0] ?? await ctx.newPage();
  let fim = false, bloqueado = false;

  page.on('response', async (resp) => {
    // a paginação vem em JSON (BaseSearchResource); pega tudo, mesmo o que não foi renderizado
    if (!resp.url().includes('resource/BaseSearchResource/')) return; // outros resources trazem recomendações/anúncios fora da busca
    if (resp.status() === 429) { bloqueado = true; return; } // limite de requisições
    let texto;
    try { texto = (await resp.text()).replaceAll('\\/', '/'); } catch { return; }
    if (texto.includes('"bookmark":"-end-"')) fim = true; // última página da busca
    for (const m of texto.matchAll(/pinimg\.com\/(?:236x|474x|564x|736x)\/([^"\\\s]+)/g)) achados.add(m[1]);
  });
  await page.goto(`https://www.pinterest.com/search/pins/?q=${encodeURIComponent(query)}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await page.mouse.move(700, 500);

  await rolarColetando(page, achados, n, async (p) => {
    const srcs = await p.$$eval("img[src*='pinimg.com']", (els) => els.map((e) => e.src));
    for (const src of srcs) {
      const m = TAMANHOS_OK.exec(src); // ignora avatares e ícones
      if (m) achados.add(m[2]);
    }
  }, { acabou: () => fim, paciencia: 30 }); // ~40s sem novidade antes de desistir
  const semLogin = await page.locator('[data-test-id="login-button"]').count() > 0; // botão "Entrar" só aparece deslogado
  await ctx.close();
  return { caminhos: [...achados].slice(0, n), semLogin, fim, bloqueado };
}

/** Tenta a versão original; se falhar, cai para 736x. */
const candidatosPinterest = (caminho) => ['originals', '736x'].map((tam) => `https://i.pinimg.com/${tam}/${caminho}`);

async function pinterest(a) {
  if (!a.busca || !a.quantidade) sair('Informe busca e quantidade: image_downloader.mjs pinterest "busca" 30');
  const pasta = a.saida ? resolve(a.saida) : join(DOWNLOADS, nomePasta(a.busca, /[^\p{L}\p{N}_]+/gu));
  console.log(`Buscando '${a.busca}'...`);
  const { caminhos, semLogin, fim, bloqueado } = await coletarPinterest(a.busca, a.quantidade, !a.ver);
  if (!caminhos.length) sair('Nada encontrado. Tente --ver (pode ser tela de login/captcha).');
  const ok = await baixarUrls(caminhos.map(candidatosPinterest), pasta);
  console.log(`Pronto: ${ok} imagens em ${pasta}`);
  if (ok < a.quantidade) {
    console.log(
      semLogin ? 'Veio menos que o pedido: sem sessão, o Pinterest bloqueia a rolagem com um pedido de login (só a primeira leva, ~25 imagens).\nRode uma vez: node image_downloader.mjs login pinterest   e tente de novo.'
      : bloqueado ? 'Veio menos que o pedido: o Pinterest limitou as requisições (HTTP 429). Espere alguns minutos e tente de novo.'
      : caminhos.length < a.quantidade && !fim ? 'Veio menos que o pedido: o Pinterest parou de mandar resultados (sem sinal de fim da busca). Tente de novo, ou use --ver para ver o que aconteceu.'
      : caminhos.length < a.quantidade ? 'Veio menos que o pedido: os resultados dessa busca acabaram.'
      : 'Veio menos que o pedido: algumas imagens falharam no download.');
  }
}

// ---------------------------------------------------------------- DeviantArt
/** Troca a miniatura pelo original; reservas: o maior tamanho que o token libera e a própria URL. */
function originalWixmp(src) {
  const i = src.indexOf('/v1/');
  const token = src.split('token=')[1];
  if (i < 0 || !token) return [src];
  const base = src.slice(0, i);
  const candidatos = [`${base}?token=${token}`];
  try { // o token (JWT) diz a largura/altura máxima permitida, ex.: {"width": "<=1168"}
    const limite = JSON.parse(Buffer.from(token.split('.')[1], 'base64url')).obj[0][0];
    const [w, h] = [limite.width, limite.height].map((v) => v.replace(/\D/g, ''));
    candidatos.push(`${base}/v1/fit/w_${w},h_${h},q_100/${base.split('/').pop()}?token=${token}`);
  } catch { /* token sem limites: fica só com o original e a URL de origem */ }
  return [...candidatos, src];
}

/** Pagina o feed RSS público e devolve até n imagens únicas (URLs candidatas de cada uma). */
async function coletarRss(q, n, pular = 0) {
  const achados = new Set();
  for (let offset = pular; achados.size < n; offset += RSS_PAGINA) {
    const params = new URLSearchParams({ q, type: 'deviation', offset });
    const r = await fetch(`${RSS}?${params}`, { headers: HEADERS });
    if (!r.ok) sair(`RSS do DeviantArt respondeu ${r.status}.`);
    const itens = (await r.text()).match(/<item>[\s\S]*?<\/item>/g) ?? [];
    if (!itens.length) break;
    for (const item of itens) {
      const media = item.match(/<media:content\b[^>]*>/)?.[0] ?? '';
      // medium="image" exclui vídeos, textos e outros tipos de deviation
      const url = media.match(/\burl="([^"]+)"/)?.[1];
      if (/\bmedium="image"/.test(media) && url) achados.add(url.replaceAll('&amp;', '&'));
    }
    await esperar(500);
  }
  return [...achados].slice(0, n).map(originalWixmp);
}

/** Rola uma página logada do DeviantArt (feed ou home) e devolve até n imagens únicas (URLs candidatas de cada uma). */
async function coletarPaginaDa(url, n, headless, pular = 0) {
  const achados = new Map(); // chave: caminho da imagem sem o token
  const ctx = await contexto('deviantart', headless, VIEWPORT);
  const page = ctx.pages()[0] ?? await ctx.newPage();
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(4000);
  if (/\/(users\/login|join)/.test(page.url())) {
    await ctx.close();
    sair('Sem sessão. Rode primeiro: node image_downloader.mjs login deviantart');
  }
  if (url === URL_FEED_DA && await page.getByText('Start watching some deviants').count()) {
    // sem ninguém seguido, a página só mostra artistas recomendados
    await ctx.close();
    sair('Seu feed está vazio: a conta não segue (watch) nenhum artista no DeviantArt. Para as recomendações da página inicial, use --home.');
  }
  await rolarColetando(page, achados, pular + n, async (p) => {
    // largura > 100 descarta ícones de grupos e miniaturas da barra lateral
    const srcs = await p.$$eval("img[src*='wixmp']", (els) => els.filter((e) => e.width > 100).map((e) => e.src));
    for (const src of srcs) {
      const chave = src.split('?')[0].split('/v1/')[0];
      if (!src.includes('/avatars/') && !achados.has(chave)) achados.set(chave, originalWixmp(src)); // ignora fotos de perfil
    }
  });
  await ctx.close();
  return [...achados.values()].slice(pular, pular + n);
}

// ---------------------------------------------------------------- download (compartilhado)
/** Nome original do arquivo: o último trecho do caminho da URL, sem caracteres proibidos no Windows. */
function nomeOriginal(url) {
  let nome = new URL(url).pathname.split('/').pop();
  try { nome = decodeURIComponent(nome); } catch { /* fica como veio */ }
  return nome.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').slice(-200) || 'imagem';
}

/** Baixa cada item (lista de URLs candidatas, tentadas em ordem), vários ao mesmo tempo.
 *  Cada arquivo leva o nome original da imagem (o da 1ª candidata, que é a versão original);
 *  rodar de novo a mesma busca sobrescreve a mesma imagem em vez de duplicar. */
async function baixarUrls(itens, pasta) {
  const usados = new Set();
  const nomes = itens.map((urls) => { // nomes repetidos na mesma leva ganham sufixo _2, _3...
    const original = nomeOriginal(urls[0]);
    const [, base, ext] = /^(.*?)(\.[^.]*)?$/.exec(original);
    let nome = original, k = 1;
    while (usados.has(nome.toLowerCase())) nome = `${base}_${++k}${ext ?? ''}`;
    usados.add(nome.toLowerCase());
    return nome;
  });
  await mkdir(pasta, { recursive: true });
  let ok = 0, proximo = 0, feitos = 0;
  const progresso = barra('Baixando  ', itens.length);
  progresso.set(0);
  const baixar = async (i) => {
    let erro;
    for (const url of itens[i]) {
      try {
        const r = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(30_000) });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        let nome = nomes[i];
        if (!/\.(jpe?g|png|gif|webp)$/i.test(nome)) { // sem extensão de imagem no nome: usa a da URL baixada
          nome += `.${(url.match(/\.(jpe?g|png|gif|webp)(?:\?|$)/i)?.[1] ?? 'jpg').toLowerCase()}`;
        }
        await writeFile(join(pasta, nome), Buffer.from(await r.arrayBuffer()));
        ok++;
        return;
      } catch (e) { erro = e; }
    }
    progresso.avisar(`${nomes[i]} falhou: ${erro?.message}`);
  };
  const trabalhador = async () => {
    while (proximo < itens.length) { await baixar(proximo++); progresso.set(++feitos); }
  };
  await Promise.all(Array.from({ length: Math.min(DOWNLOADS_SIMULTANEOS, itens.length) }, trabalhador));
  progresso.fim();
  return ok;
}

async function deviantart(a) {
  // `--galeria fulano 20`, `--feed 40`, `--home 40`: o número cai em "busca"
  if ((a.galeria || a.feed || a.home) && /^\d+$/.test(a.busca ?? '')) a.quantidade = Number(a.busca);
  const n = a.quantidade || 30;
  const pagina = a.pagina === undefined ? 1 : Number(a.pagina);
  if (!Number.isInteger(pagina) || pagina < 1) sair(`Página inválida: ${a.pagina}`);
  const pular = (pagina - 1) * n;
  let itens, nome;

  if (a.feed || a.home) {
    nome = a.home ? 'home' : 'feed';
    itens = await coletarPaginaDa(a.home ? URL_HOME_DA : URL_FEED_DA, n, !a.ver, pular);
    if (!itens.length) sair(`Nada encontrado em ${nome}. Rode com --ver para ver o que o DeviantArt está mostrando.`);
  } else {
    let q;
    if (a.galeria) [q, nome] = [`gallery:${a.galeria}`, a.galeria];
    else if (a.busca) [q, nome] = [a.busca, a.busca];
    else sair('Informe a busca, --galeria USUARIO ou --feed.');
    if (a.popular) q = `boost:popular ${q}`;
    itens = await coletarRss(q, n, pular);
    if (!itens.length) sair('Nada encontrado. Confira o termo (conteúdo adulto não aparece no feed).');
  }

  const pasta = a.saida ? resolve(a.saida) : join(DOWNLOADS, nomePasta(nome, /[^\p{L}\p{N}_-]+/gu).toLowerCase() || 'deviantart');
  const ok = await baixarUrls(itens, pasta);
  const faixa = pagina > 1 ? ` (página ${pagina}: ${pular + 1}–${pular + itens.length})` : '';
  console.log(`${ok}/${itens.length} imagens salvas em ${pasta}${faixa}`);
}

// ---------------------------------------------------------------- CLI
const AJUDA = `Baixa imagens do Pinterest e do DeviantArt.

  node image_downloader.mjs pinterest "BUSCA" QUANTIDADE [-o PASTA] [--ver]
  node image_downloader.mjs deviantart "BUSCA" [QUANTIDADE] [-o PASTA] [--popular] [--pagina P]
  node image_downloader.mjs deviantart --galeria USUARIO [QUANTIDADE] [--pagina P]
  node image_downloader.mjs deviantart --feed [QUANTIDADE] [--ver]
  node image_downloader.mjs deviantart --home [QUANTIDADE] [--ver]
  node image_downloader.mjs login pinterest|deviantart

  -o, --saida PASTA   pasta de destino (padrão: image-downloader/download/<nome da busca>)
  --ver               mostra o navegador (quando o modo usa navegador)
  --pagina P          pula as (P-1)×QUANTIDADE primeiras, para baixar em partes (deviantart)
  --popular           ordena a busca por popularidade (deviantart)
  --galeria USUARIO   baixa da galeria de um artista em vez de buscar (deviantart)
  --feed              baixa do feed de quem você segue (deviantart; exige login antes)
  --home              baixa das recomendações da página inicial (deviantart; exige login antes)`;

async function main() {
  let values, positionals;
  try {
    ({ values, positionals } = parseArgs({
      allowPositionals: true,
      options: {
        saida: { type: 'string', short: 'o' }, ver: { type: 'boolean' }, popular: { type: 'boolean' },
        galeria: { type: 'string' }, pagina: { type: 'string' }, feed: { type: 'boolean' }, home: { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
      },
    }));
  } catch (e) { sair(`${e.message}\n\n${AJUDA}`); }
  const [cmd, busca, qtd] = positionals;
  if (values.help || !cmd) { console.log(AJUDA); return; }

  if (cmd === 'login') {
    if (!LOGIN_URL[busca]) sair(`Site inválido: use ${Object.keys(LOGIN_URL).join(' ou ')}.`);
    return login(busca);
  }
  const a = { ...values, busca, quantidade: qtd === undefined ? undefined : Number.parseInt(qtd, 10) };
  if (qtd !== undefined && Number.isNaN(a.quantidade)) sair(`Quantidade inválida: ${qtd}`);
  if (cmd === 'pinterest') return pinterest(a);
  if (cmd === 'deviantart') return deviantart(a);
  sair(`Comando desconhecido: ${cmd}\n\n${AJUDA}`);
}

await main();
