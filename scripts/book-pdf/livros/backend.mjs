// Livro "Backend e Segurança". Uso: node build.mjs backend
import { box, label, tag, cover, motif, parts, gradient } from './_comum.mjs';

const endpoint = (y, m, p, c) => tag(18, y, 22, m, c, '#06241f') + box(44, y, 98, 9, '#17463d') + label(93, y + 6.2, p, '#bdeedd');

export default {
  root: 'guides',
  pdf: 'Backend-e-Seguranca.pdf',
  title: 'Backend e Segurança',
  running: 'APIs, arquitetura e proteção',
  eyebrow: 'Guia prático · Backend',
  subtitle: 'Arquitetura e segurança de APIs em Go, Node.js e PHP, com integração corporativa via WSO2.',
  foot: 'Go · Node.js · PHP · OWASP · WSO2',
  colophon: `<p>Este livro reúne os guias de backend do projeto: Go, arquitetura modular em Node.js com TypeScript, arquitetura em PHP, segurança para cada stack (OWASP Top 10, dependências, sessões, JWT, headers) e API Gateway e integração corporativa com WSO2.</p>
    <p><b>Sobre a confiabilidade.</b> Versões de linguagens, bibliotecas e recomendações de segurança evoluem rápido. Valide configurações e dependências nas fontes oficiais e adapte ao seu modelo de ameaças antes de ir para produção.</p>`,
  palette: {
    navy: '#0d2b27', accent: '#10a37f', accentSoft: '#e3f6f0', tip: '#2f7d96', tipSoft: '#e8f2f6', noteSoft: '#eef3f1',
    coverGrad: gradient('#071c19', '#0d2b27', '#12423b'),
    link: '#0a6e56', linkLine: '#a3dccd', codeBg: '#e9f3f0', codeInk: '#0b4a3b',
  },
  cover: () => cover(`${endpoint(10, 'GET', '/api/v1/users', '#4fe3b5')}${endpoint(24, 'POST', '/api/v1/auth/login', '#7ab8ff')}${endpoint(38, 'PUT', '/api/v1/orders/:id', '#f2c14e')}${endpoint(52, 'DEL', '/api/v1/sessions', '#ff8a7a')}
    <path d="M80 66l30 9v14c0 10-12 16-30 21-18-5-30-11-30-21V75z" fill="#10a37f" opacity="0.9"/><path d="M68 90l9 9 17-19" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`),
  motif: motif({
    go: '<path d="M10 40h40M10 30h30M10 50h24" stroke="#4fe3b5" stroke-width="3" stroke-linecap="round"/><circle cx="96" cy="36" r="22" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="88" cy="30" r="3.5" fill="#fff"/><circle cx="104" cy="30" r="3.5" fill="#fff"/><path d="M86 44q10 7 20 0" fill="none" stroke="#4fe3b5" stroke-width="2.4"/>',
    node: '<path d="M80 6l28 16v32L80 64 52 54V22z" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M80 6v58M52 22l56 32M108 22L52 54" stroke="#4fe3b5" stroke-width="1.4"/><circle cx="80" cy="35" r="7" fill="#4fe3b5"/>',
    php: '<ellipse cx="80" cy="35" rx="62" ry="26" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M44 48V22h12a8 8 0 010 16H44M82 48V22M82 34h14a6 6 0 000-12H82M110 48V22h12a8 8 0 010 16h-12" fill="none" stroke="#7ab8ff" stroke-width="3" stroke-linecap="round"/>',
    integracao: '<rect x="8" y="22" width="36" height="26" rx="3" fill="#4fe3b5"/><rect x="62" y="12" width="36" height="46" rx="3" fill="#10a37f"/><rect x="116" y="22" width="36" height="26" rx="3" fill="#7ab8ff"/><path d="M44 35h18M98 35h18" stroke="#fff" stroke-width="2.4"/><path d="M71 28h18M71 36h18M71 44h18" stroke="#fff" stroke-width="1.8"/>',
  }),
  parts: parts([
    ['go', 'Parte I', 'Go', 'Guia de Go para backend e segurança com OWASP Top 10 e boas práticas do Go 1.22+.', ['backend/golang/go.md', 'backend/golang/security-golang.md']],
    ['node', 'Parte II', 'Node.js', 'Arquitetura modular com TypeScript, DDD e Clean Architecture, e segurança exaustiva.', ['backend/nodejs/arquitetura-backend.md', 'backend/nodejs/seguranca-nodejs.md']],
    ['php', 'Parte III', 'PHP', 'Arquitetura de aplicações PHP e segurança de APIs REST com PHP + MySQL.', ['backend/php/architecture-php.md', 'backend/php/security-php.md']],
    ['integracao', 'Parte IV', 'Integração corporativa', 'API Gateway, identidade e mediação com o WSO2.', ['barramento/wso2.md']],
  ]),
};
