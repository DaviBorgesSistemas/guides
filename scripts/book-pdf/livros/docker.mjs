// Livro "Docker do Zero à Infra". Uso: node build.mjs docker
import { box, label, cover, motif, parts, gradient } from './_comum.mjs';

const blues = ['#2496ed', '#1d63ed', '#4fd0e8', '#7aa7ff'];
const containers = (x, y, n, off) => Array.from({ length: n }, (_, i) => box(x + i * 22, y, 20, 14, blues[(i + off) % 4], 1.5)).join('');

export default {
  root: 'guides/docker',
  pdf: 'Docker-do-Zero-a-Infra.pdf',
  title: 'Docker do Zero à Infra',
  running: 'Containers, redes e volumes',
  eyebrow: 'Guia prático · Docker',
  subtitle: 'Imagens, containers, redes, volumes e automação de infraestrutura.',
  foot: 'Docker Engine · Macvlan · Ansible · 12-Factor',
  colophon: `<p>Este livro reúne os guias de Docker do projeto: conceitos e arquitetura do Engine, imagens e camadas, ciclo de vida dos containers, redes (bridge, host, overlay, macvlan), volumes e bind mounts, automação de infraestrutura com Ansible e os 12 fatores para aplicações cloud-native.</p>
    <p><b>Sobre a confiabilidade.</b> Comandos, flags e comportamentos variam entre versões do Docker e do sistema operacional. Os exemplos de rede (macvlan, VLAN) dependem do seu hardware e topologia: teste em ambiente isolado antes de aplicar em produção.</p>`,
  palette: {
    navy: '#0a2540', accent: '#1d7fe0', accentSoft: '#e6f1fc', tip: '#12a5b8', tipSoft: '#e3f5f8', noteSoft: '#eef2f7',
    coverGrad: gradient('#06182b', '#0a2540', '#0e3a63'),
    link: '#0b5aa8', linkLine: '#a8cdee', codeBg: '#eaf1f8', codeInk: '#0b3a66',
  },
  cover: () => cover(`<path d="M0 78 Q20 70 40 78 T80 78 T120 78 T160 78 V112 H0Z" fill="#12385e"/>
    <path d="M0 90 Q20 82 40 90 T80 90 T120 90 T160 90 V112 H0Z" fill="#0e3a63"/>
    ${containers(20, 46, 6, 0)}${containers(31, 31, 5, 1)}${containers(42, 16, 4, 2)}
    ${box(14, 62, 132, 10, '#4a5d73', 2)}${label(80, 69, 'docker run -d --name app', '#cfe3f7', 4.2)}`),
  motif: motif({
    fundamentos: '<rect x="20" y="30" width="26" height="20" rx="2" fill="#2496ed"/><rect x="50" y="30" width="26" height="20" rx="2" fill="#4fd0e8"/><rect x="35" y="8" width="26" height="20" rx="2" fill="#1d63ed"/><path d="M6 56h148" stroke="#fff" stroke-width="2.4"/><path d="M100 20h40v30h-40z" fill="none" stroke="#fff" stroke-width="2"/><path d="M108 30h24M108 38h24" stroke="#4fd0e8" stroke-width="2"/>',
    redes: '<circle cx="80" cy="35" r="10" fill="#2496ed"/><circle cx="24" cy="14" r="7" fill="#4fd0e8"/><circle cx="24" cy="56" r="7" fill="#4fd0e8"/><circle cx="136" cy="14" r="7" fill="#7aa7ff"/><circle cx="136" cy="56" r="7" fill="#7aa7ff"/><path d="M30 17l41 14M30 53l41-14M130 17l-41 14M130 53l-41-14" stroke="#fff" stroke-width="2"/>',
    dados: '<ellipse cx="60" cy="14" rx="34" ry="8" fill="#4fd0e8"/><path d="M26 14v34c0 5 15 9 34 9s34-4 34-9V14" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M26 31c0 5 15 9 34 9s34-4 34-9" fill="none" stroke="#fff" stroke-width="2"/><rect x="108" y="24" width="38" height="26" rx="3" fill="#2496ed"/><path d="M96 37h12" stroke="#fff" stroke-width="2.4" stroke-dasharray="3 3"/>',
    automacao: '<circle cx="45" cy="35" r="16" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="45" cy="35" r="5" fill="#4fd0e8"/><path d="M45 15v6M45 49v6M25 35h6M59 35h6" stroke="#fff" stroke-width="3"/><rect x="90" y="12" width="52" height="12" rx="2" fill="#2496ed"/><rect x="90" y="30" width="52" height="12" rx="2" fill="#1d63ed"/><rect x="90" y="48" width="52" height="12" rx="2" fill="#4fd0e8"/>',
  }),
  parts: parts([
    ['fundamentos', 'Parte I', 'Fundamentos', 'Conceitos, imagens e containers: como o Docker funciona por baixo e como operar no dia a dia.', ['01_conceitos.md', '02_imagens.md', '03_containers.md']],
    ['redes', 'Parte II', 'Redes', 'Drivers de rede e macvlan com trunk 802.1Q: containers conversando com o mundo.', ['04_redes.md', '06_macvlan_trunk.md']],
    ['dados', 'Parte III', 'Dados e armazenamento', 'Volumes, bind mounts, armazenamento avançado e persistência com Nginx.', ['05_volumes.md', '08_armazenamento.md', '09_mount_e_entrypoint.md', '10_volume_local_nginx.md']],
    ['automacao', 'Parte IV', 'Automação e boas práticas', 'Infraestrutura como código com Ansible e os 12 fatores para apps cloud-native.', ['07_automacao_infra.md', '12factor.md']],
  ]),
};
