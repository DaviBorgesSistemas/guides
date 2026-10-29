// Livro "Node.js Profissional". Uso: node build.mjs nodejs
import { box, tag, cover, motif, parts, gradient } from './_comum.mjs';

const hex = (cx, cy, r, stroke, fill = 'none') => {
  const p = [0, 1, 2, 3, 4, 5].map((i) => { const a = Math.PI / 6 + i * Math.PI / 3; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
  return `<polygon points="${p}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
};

export default {
  root: 'guides/backend/nodejs',
  pdf: 'Nodejs-Profissional.pdf',
  title: 'Node.js Profissional',
  running: 'Do básico ao HERO',
  eyebrow: 'Guia prático · Backend',
  subtitle: 'Fundamentos, APIs, banco, segurança, testes, tempo real, filas, performance, microsserviços, cloud e IA com Node.js e TypeScript.',
  foot: 'Node.js · TypeScript · PostgreSQL · Redis · Docker · AWS',
  colophon: `<p>Este livro segue o roadmap de Node.js do projeto: dezesseis capítulos em cinco partes, dos fundamentos do runtime a sistemas distribuídos, cloud e IA.</p>
    <p><b>Sobre a confiabilidade.</b> Versões de bibliotecas, preços de cloud e recomendações de segurança evoluem rápido, e os exemplos de código não foram executados em cada versão citada. Valide nas fontes oficiais e adapte ao seu modelo de ameaças antes de ir para produção.</p>`,
  palette: {
    navy: '#12261a', accent: '#43a047', accentSoft: '#e6f4e7', tip: '#2f7d96', tipSoft: '#e8f2f6', noteSoft: '#eef3ef',
    coverGrad: gradient('#0b1a11', '#12261a', '#1d4128'),
    link: '#2e7d32', linkLine: '#b3dcb5', codeBg: '#e9f3ea', codeInk: '#1b4d20',
  },
  cover: () => cover(`${hex(80, 52, 40, '#7ed17f', '#1d4128')}${hex(80, 52, 26, '#43a047')}${tag(54, 48, 52, 'node', '#43a047', '#0b1a11')}
    ${box(24, 98, 112, 4, '#2f6b35')}${box(44, 106, 72, 3, '#2f6b35')}`),
  motif: motif({
    base: '<path d="M10 50l30-30 30 30" fill="none" stroke="#7ed17f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="104" cy="35" r="20" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M96 35h16M104 27v16" stroke="#7ed17f" stroke-width="2.4"/>',
    real: '<rect x="14" y="14" width="56" height="42" rx="4" fill="#43a047"/><rect x="90" y="14" width="56" height="42" rx="4" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M26 28h32M26 38h24M102 28h32M102 38h24" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
    qualidade: '<circle cx="80" cy="35" r="24" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M68 36l9 9 17-19" fill="none" stroke="#7ed17f" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>',
    escala: '<path d="M10 58h140" stroke="#fff" stroke-width="2"/><rect x="22" y="40" width="18" height="18" fill="#2f6b35"/><rect x="50" y="30" width="18" height="28" fill="#43a047"/><rect x="78" y="20" width="18" height="38" fill="#7ed17f"/><rect x="106" y="8" width="18" height="50" fill="#fff"/>',
    hero: '<path d="M80 6l12 22 24 4-17 17 4 24-23-12-23 12 4-24-17-17 24-4z" fill="none" stroke="#7ed17f" stroke-width="2.6" stroke-linejoin="round"/><circle cx="80" cy="36" r="6" fill="#43a047"/>',
  }),
  parts: parts([
    ['base', 'Parte I', 'Fundamentos', 'Como o Node funciona por dentro, módulos, npm e TypeScript para backend.', ['01-fundamentos-nodejs.md', '02-typescript-nodejs.md']],
    ['real', 'Parte II', 'Backend real', 'Arquitetura, banco de dados, autenticação, uploads e segurança.', ['03-arquitetura-backend.md', '04-banco-dados-nodejs.md', '05-autenticacao-uploads-nodejs.md', '06-seguranca-nodejs.md']],
    ['qualidade', 'Parte III', 'Qualidade e operação', 'Observabilidade, testes automatizados e entrega contínua.', ['07-observabilidade-nodejs.md', '08-testes-cicd-nodejs.md']],
    ['escala', 'Parte IV', 'Tempo real e escala', 'Streams, WebSockets, filas, cache, performance e frameworks avançados.', ['09-streams-tempo-real-nodejs.md', '10-filas-cache-nodejs.md', '11-performance-nodejs.md', '12-frameworks-nodejs.md']],
    ['hero', 'Parte V', 'Avançado e HERO', 'Microsserviços, GraphQL, segurança avançada, cloud, internals, sistemas distribuídos, arquitetura enterprise e IA.', ['13-microsservicos-graphql-nodejs.md', '14-seguranca-avancada-cloud-nodejs.md', '15-internals-distribuidos-nodejs.md', '16-arquitetura-enterprise-ia-nodejs.md']],
  ]),
};
