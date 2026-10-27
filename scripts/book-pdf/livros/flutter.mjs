// Configuração do livro "Flutter Profissional". Uso: node build.mjs flutter
const parts = [
  { key: 'fundamentos', num: 'Parte I', title: 'Fundamentos', desc: 'O projeto TaskFlow, Dart moderno, widgets e layout, estado e navegação: a base para tudo que vem depois.',
    files: [
      ['44-projeto-taskflow.md', 'Capítulo 1'],
      ['21-dart-essencial.md', 'Capítulo 2'],
      ['22-widgets-e-layout.md', 'Capítulo 3'],
      ['23-estado.md', 'Capítulo 4'],
      ['24-navegacao-gorouter.md', 'Capítulo 5'],
    ] },
  { key: 'projeto', num: 'Parte II', title: 'Projeto e identidade', desc: 'Scripts, flavors e temas: o esqueleto de um app Flutter que muda de ambiente e de cara sem dor.',
    files: [
      ['01-scripts.md', 'Capítulo 6'],
      ['02-flavors.md', 'Capítulo 7'],
      ['03-theming.md', 'Capítulo 8'],
      ['04-multi-theming.md', 'Capítulo 9'],
    ] },
  { key: 'interface', num: 'Parte III', title: 'Interface e experiência', desc: 'Animações, Optimistic UI e performance: movimento, resposta imediata e 60 fps sem engasgo.',
    files: [
      ['05-animacao.md', 'Capítulo 10'],
      ['06-optimistic-ui.md', 'Capítulo 11'],
      ['28-performance-e-internals.md', 'Capítulo 12'],
    ] },
  { key: 'dados', num: 'Parte IV', title: 'Dados, rede e tempo real', desc: 'REST com Dio, persistência local, offline-first, tempo real, backend e bancos remotos.',
    files: [
      ['25-api-dio-json.md', 'Capítulo 13'],
      ['26-persistencia-local.md', 'Capítulo 14'],
      ['27-offline-first-sync.md', 'Capítulo 15'],
      ['30-realtime-websocket-mqtt.md', 'Capítulo 16'],
      ['38-backend-para-flutter.md', 'Capítulo 17'],
      ['39-banco-de-dados-remoto.md', 'Capítulo 18'],
    ] },
  { key: 'arquitetura', num: 'Parte V', title: 'Arquitetura e modularização', desc: 'MVVM, Clean Architecture, login como módulo e Flutter Modular: camadas e módulos que escalam.',
    files: [
      ['07-architecture.md', 'Capítulo 19'],
      ['08-login-flutter-modular.md', 'Capítulo 20'],
      ['12-modular.md', 'Capítulo 21'],
    ] },
  { key: 'monorepo', num: 'Parte VI', title: 'Monorepo e automação', desc: 'Packages, Melos e Mason: vários pacotes, versionamento e geração de código padronizada.',
    files: [
      ['20-packages-monorepo-flutter.md', 'Capítulo 22'],
      ['09-melos.md', 'Capítulo 23'],
      ['10-mason.md', 'Capítulo 24'],
      ['11-mason-melos.md', 'Capítulo 25'],
    ] },
  { key: 'integracoes', num: 'Parte VII', title: 'Integrações', desc: 'Firebase e Spotify: autenticação, dados e serviços externos conectados ao app.',
    files: [
      ['13-firebase.md', 'Capítulo 26'],
      ['17-spotify.md', 'Capítulo 27'],
    ] },
  { key: 'hardware', num: 'Parte VIII', title: 'Código nativo e hardware', desc: 'Platform Channels, FFI, BLE, ESP32, NFC, sensores e câmera: o app conversando com o mundo físico.',
    files: [
      ['29-platform-channels-ffi.md', 'Capítulo 28'],
      ['32-ble-fundamentos.md', 'Capítulo 29'],
      ['33-ble-protocolos-esp32.md', 'Capítulo 30'],
      ['34-nfc.md', 'Capítulo 31'],
      ['35-ble-nfc-iot.md', 'Capítulo 32'],
      ['40-sensores-camera-e-conectividade.md', 'Capítulo 33'],
    ] },
  { key: 'qualidade', num: 'Parte IX', title: 'Qualidade, entrega e segurança', desc: 'Testes, CI/CD, segurança, publicação e monitoramento: do commit à loja com confiança.',
    files: [
      ['14-automated-testing.md', 'Capítulo 34'],
      ['15-ci-cd.md', 'Capítulo 35'],
      ['16-security.md', 'Capítulo 36'],
      ['31-publicacao-e-monitoramento.md', 'Capítulo 37'],
    ] },
  { key: 'avancado', num: 'Parte X', title: 'Tópicos avançados', desc: 'Jogos 2D com Flame, framework próprio com Kite, Web/Desktop, IA no app e os internals da engine.',
    files: [
      ['19-guia_completo_flame_flutter.md', 'Capítulo 38'],
      ['18-kite.md', 'Capítulo 39'],
      ['36-web-desktop.md', 'Capítulo 40'],
      ['37-ia-no-flutter.md', 'Capítulo 41'],
      ['41-engine-dart-vm-embarcado.md', 'Capítulo 42'],
    ] },
  { key: 'apendice', num: 'Apêndices', title: 'Código completo do TaskFlow', desc: 'O app que evolui ao longo do livro, na versão final: código de lib/, testes, pubspec e arquivos de plataforma.',
    files: [
      ['42-apendice-a-taskflow-codigo.md', 'Apêndice A'],
      ['43-apendice-b-taskflow-testes-e-config.md', 'Apêndice B'],
    ] },
];

const N = (x, y, w, t, fill, tc = '#fff') => `<rect x="${x}" y="${y}" width="${w}" height="9" rx="2.5" fill="${fill}"/><text x="${x + w / 2}" y="${y + 6.2}" font-family="Consolas,monospace" font-size="4.6" fill="${tc}" text-anchor="middle">${t}</text>`;
const L = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} V${(y1 + y2) / 2} H${x2} V${y2}" fill="none" stroke="#5a86b8" stroke-width="0.9"/>`;
const treeSvg = (w = 150, dark = true) => {
  const c = ['#13b9fd', '#0b7fd1', '#4fd6c8', '#7aa7ff'];
  return `<svg viewBox="0 0 160 112" width="${w}mm" xmlns="http://www.w3.org/2000/svg">
    ${L(80, 9, 40, 30)}${L(80, 9, 120, 30)}${L(40, 39, 20, 60)}${L(40, 39, 60, 60)}${L(120, 39, 100, 60)}${L(120, 39, 140, 60)}${L(60, 69, 48, 90)}${L(60, 69, 72, 90)}
    ${N(52, 0, 56, 'MaterialApp', c[0])}${N(14, 30, 52, 'Scaffold', c[1])}${N(94, 30, 52, 'Theme', c[1])}
    ${N(0, 60, 40, 'AppBar', c[2], '#0b2545')}${N(40, 60, 40, 'Column', c[3], '#0b2545')}${N(80, 60, 40, 'Button', c[2], '#0b2545')}${N(124, 60, 36, 'Text', c[3], '#0b2545')}
    ${N(30, 90, 36, 'Image', c[0])}${N(66, 90, 40, 'ListView', c[1])}</svg>`;
};
const partSvgs = {
  projeto: '<rect x="8" y="14" width="60" height="42" rx="4" fill="none" stroke="#fff" stroke-width="2"/><path d="M16 28l8 6-8 6M30 42h16" fill="none" stroke="#13b9fd" stroke-width="2.4" stroke-linecap="round"/><circle cx="92" cy="24" r="9" fill="#13b9fd"/><circle cx="112" cy="24" r="9" fill="#4fd6c8"/><circle cx="132" cy="24" r="9" fill="#7aa7ff"/><rect x="82" y="42" width="58" height="14" rx="3" fill="none" stroke="#fff" stroke-width="2"/>',
  interface: '<path d="M6 60 C 30 60, 30 8, 70 8 S 110 56, 150 20" fill="none" stroke="#13b9fd" stroke-width="3" stroke-linecap="round"/><circle cx="6" cy="60" r="4" fill="#fff"/><circle cx="70" cy="8" r="4" fill="#fff"/><circle cx="150" cy="20" r="4" fill="#4fd6c8"/>',
  arquitetura: '<rect x="30" y="4" width="100" height="14" rx="3" fill="#13b9fd"/><rect x="20" y="24" width="120" height="14" rx="3" fill="#0b7fd1"/><rect x="10" y="44" width="140" height="14" rx="3" fill="#4fd6c8"/><path d="M80 18v6M80 38v6" stroke="#fff" stroke-width="2"/>',
  monorepo: '<rect x="6" y="6" width="38" height="24" rx="3" fill="#13b9fd"/><rect x="60" y="6" width="38" height="24" rx="3" fill="#4fd6c8"/><rect x="114" y="6" width="38" height="24" rx="3" fill="#7aa7ff"/><rect x="33" y="40" width="38" height="24" rx="3" fill="#0b7fd1"/><rect x="87" y="40" width="38" height="24" rx="3" fill="#13b9fd"/><path d="M44 18h16M98 18h16M25 30l24 10M79 30l24 10M133 30l-24 10" stroke="#fff" stroke-width="1.6" fill="none"/>',
  integracoes: '<circle cx="30" cy="34" r="16" fill="#13b9fd"/><circle cx="126" cy="34" r="16" fill="#4fd6c8"/><path d="M46 34h64" stroke="#fff" stroke-width="2.4" stroke-dasharray="5 4"/><path d="M96 26l14 8-14 8" fill="none" stroke="#fff" stroke-width="2.4"/>',
  fundamentos: '<rect x="10" y="40" width="40" height="20" rx="3" fill="#13b9fd"/><rect x="60" y="28" width="40" height="32" rx="3" fill="#4fd6c8"/><rect x="110" y="12" width="40" height="48" rx="3" fill="#7aa7ff"/><path d="M10 66h140" stroke="#fff" stroke-width="2"/>',
  dados: '<ellipse cx="40" cy="16" rx="26" ry="8" fill="#13b9fd"/><path d="M14 16v34c0 4 12 8 26 8s26-4 26-8V16" fill="none" stroke="#fff" stroke-width="2"/><path d="M76 34h40" stroke="#4fd6c8" stroke-width="2.4" stroke-dasharray="5 4"/><rect x="120" y="18" width="32" height="32" rx="4" fill="#4fd6c8"/>',
  hardware: '<rect x="10" y="16" width="34" height="44" rx="5" fill="none" stroke="#fff" stroke-width="2"/><path d="M58 38c8-10 8-10 0-20M68 44c14-16 14-24 0-32M78 50c20-22 20-38 0-52" fill="none" stroke="#13b9fd" stroke-width="2.4" stroke-linecap="round" transform="translate(10 4)"/><rect x="118" y="22" width="34" height="30" rx="3" fill="#4fd6c8"/>',
  apendice: '<rect x="20" y="6" width="50" height="58" rx="4" fill="none" stroke="#fff" stroke-width="2"/><path d="M30 22l-8 8 8 8M60 22l8 8-8 8M42 40l6-20" transform="translate(0 0)" fill="none" stroke="#13b9fd" stroke-width="2.4" stroke-linecap="round"/><rect x="90" y="6" width="50" height="58" rx="4" fill="#0b7fd1"/><path d="M100 22h30M100 34h30M100 46h20" stroke="#fff" stroke-width="2.4"/>',
  qualidade: '<path d="M80 4l40 12v22c0 16-16 26-40 32C56 64 40 54 40 38V16z" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M62 36l12 12 24-26" fill="none" stroke="#4fd6c8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  avancado: '<rect x="10" y="34" width="26" height="26" rx="3" fill="#13b9fd"/><rect x="42" y="18" width="26" height="42" rx="3" fill="#4fd6c8"/><rect x="74" y="8" width="26" height="52" rx="3" fill="#7aa7ff"/><path d="M118 52l12-44 12 44zM124 36h12" fill="none" stroke="#fff" stroke-width="2.4"/>',
};
const partSvg = (key) => `<svg viewBox="0 0 160 70" width="110mm" xmlns="http://www.w3.org/2000/svg">${partSvgs[key] || ''}</svg>`;

export default {
  root: 'guides/flutter',
  pdf: 'Flutter-Profissional.pdf',
  title: 'Flutter Profissional',
  running: 'Do projeto à loja',
  eyebrow: 'Guia prático · Flutter',
  subtitle: 'Do projeto à loja: temas, arquitetura, monorepo, testes, CI/CD e segurança.',
  foot: 'Dart · Material 3 · Melos · Mason · Firebase',
  colophon: `<p>Este livro reúne, em um só volume, os guias Flutter do projeto: configuração de scripts, flavors e temas; animações e Optimistic UI; arquitetura e modularização; monorepo com Melos e Mason; integrações com Firebase e Spotify; testes, CI/CD e segurança; hardware (BLE, NFC, ESP32), backend e bancos de dados; e tópicos avançados com Flame, Kite, Web/Desktop, IA e internals da engine.</p>
    <p><b>O projeto do livro.</b> Os capítulos técnicos acompanham o <b>TaskFlow</b>, um app que evolui etapa a etapa; o código completo está nos Apêndices A e B. Foi verificado com <code>flutter analyze</code> e testes, mas não foi executado em aparelho nem com hardware BLE/NFC reais.</p>
    <p><b>Sobre a confiabilidade.</b> Versões de pacotes, comandos de CLI e nomes de APIs mudam entre releases do Flutter, do Dart e das ferramentas. Confira a versão indicada em cada capítulo e a documentação oficial antes de aplicar em produção. Trechos de segurança e de CI/CD devem ser adaptados ao seu ambiente e revisados antes de uso real.</p>`,
  palette: {
    navy: '#0b2545', accent: '#0a86d6', accentSoft: '#e6f3fc', tip: '#1a9c8f', tipSoft: '#e5f5f2', noteSoft: '#eef2f7',
    coverGrad: 'linear-gradient(160deg, #061a33 0%, #0b2545 55%, #0d3b6e 100%)',
    link: '#0a5a96', linkLine: '#a9cfea', codeBg: '#eaf1f8', codeInk: '#0b3a66',
  },
  cover: () => treeSvg(),
  motif: partSvg,
  parts,
};
