// Livro "Roadmaps de Carreira Dev". Uso: node build.mjs roadmaps
import { label, cover, motif, parts, gradient } from './_comum.mjs';

const stops = [[14, 88, 'Base'], [50, 66, 'Prática'], [86, 46, 'Projetos'], [122, 26, 'Sênior']];

export default {
  root: 'roadmaps',
  pdf: 'Roadmaps-de-Carreira-Dev.pdf',
  title: 'Roadmaps de Carreira Dev',
  running: 'Trilhas de estudo',
  eyebrow: 'Guia de estudos · Carreira',
  subtitle: 'Trilhas do zero ao avançado em Flutter, Go, Node.js e React.',
  foot: 'Flutter · BLE/NFC · Go · Node.js · React',
  colophon: `<p>Este livro reúne os roadmaps de estudo do projeto: Flutter (do zero ao avançado e a trilha de BLE/NFC para sistemas móveis e IoT), Go e Node.js para backend e React.js para front-end.</p>
    <p><b>Sobre a confiabilidade.</b> Ecossistemas mudam. Use as trilhas como mapa de tópicos e priorize sempre a documentação oficial e a prática em projetos reais.</p>`,
  palette: {
    navy: '#2a1c08', accent: '#d98a0b', accentSoft: '#fcf1de', tip: '#2f7d96', tipSoft: '#e8f2f6', noteSoft: '#f5f1e9',
    coverGrad: gradient('#1d1305', '#2a1c08', '#43300f'),
    link: '#8a5606', linkLine: '#ecc98a', codeBg: '#f6f0e3', codeInk: '#5a3a08',
  },
  cover: () => cover(`<path d="M14 88 C40 88 40 66 50 66 S76 66 86 46 S112 46 122 26" fill="none" stroke="#f2b84b" stroke-width="2.6" stroke-dasharray="5 4"/>
    ${stops.map(([x, y, t]) => `<circle cx="${x}" cy="${y}" r="6" fill="#f2b84b"/>${label(x, y + 15, t, '#f6dca8', 4.6)}`).join('')}
    <path d="M122 12v14M122 12l14 4-14 4" fill="#fff" stroke="#fff" stroke-width="1.6"/>`),
  motif: motif({
    flutter: '<path d="M30 40L80 6h30L52 40l58 24H80z" fill="#f2b84b"/><path d="M52 40l28-14h30L80 40z" fill="#fff" opacity="0.9"/>',
    backend: '<rect x="30" y="8" width="100" height="16" rx="3" fill="#f2b84b"/><rect x="30" y="28" width="100" height="16" rx="3" fill="#d98a0b"/><rect x="30" y="48" width="100" height="16" rx="3" fill="#f6dca8"/><circle cx="42" cy="16" r="2.5" fill="#2a1c08"/><circle cx="42" cy="36" r="2.5" fill="#2a1c08"/><circle cx="42" cy="56" r="2.5" fill="#2a1c08"/>',
    frontend: '<rect x="20" y="6" width="120" height="58" rx="5" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M20 20h120" stroke="#fff" stroke-width="2"/><circle cx="30" cy="13" r="2.5" fill="#f2b84b"/><circle cx="39" cy="13" r="2.5" fill="#f6dca8"/><rect x="30" y="28" width="40" height="28" rx="2" fill="#f2b84b"/><path d="M80 32h48M80 42h48M80 52h30" stroke="#f6dca8" stroke-width="2.4"/>',
  }),
  parts: parts([
    ['flutter', 'Parte I', 'Flutter', 'Do zero ao avançado e a trilha de BLE e NFC para engenharia de sistemas móveis e IoT.', ['flutter.md', 'flutter-ble-nfc.md']],
    ['backend', 'Parte II', 'Backend', 'Trilhas de Go e Node.js para desenvolvimento de servidor e APIs.', ['golang.md', 'nodejs.md']],
    ['frontend', 'Parte III', 'Front-end', 'Trilha de React.js.', ['reactjs.md']],
  ]),
};
