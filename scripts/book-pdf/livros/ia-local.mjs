// Livro "IA Local na Prática". Uso: node build.mjs ia-local
import { label, cover, motif, parts, gradient } from './_comum.mjs';

const nodes = [[30, 30], [30, 56], [30, 82], [80, 20], [80, 46], [80, 72], [80, 98], [130, 43], [130, 69]];
const links = [];
for (const a of nodes.slice(0, 3)) for (const b of nodes.slice(3, 7)) links.push(`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#5b4a9c" stroke-width="0.7"/>`);
for (const a of nodes.slice(3, 7)) for (const b of nodes.slice(7)) links.push(`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#5b4a9c" stroke-width="0.7"/>`);
const cols = ['#a78bfa', '#8b5cf6', '#c4b5fd'];

export default {
  root: 'guides/ia',
  pdf: 'IA-Local-na-Pratica.pdf',
  title: 'IA Local na Prática',
  running: 'Ollama, n8n, MCP e Skills',
  eyebrow: 'Guia prático · IA',
  subtitle: 'Do Docker ao stack completo: modelos locais, automações e extensões com MCP e Skills.',
  foot: 'Docker · Ollama · n8n · MCP · Skills',
  colophon: `<p>Este livro reúne os guias de IA do projeto: o roadmap Docker → Ollama → n8n → MCP e Skills e o passo a passo de um fluxo completo com Ollama, o modelo Dolphin3 e o n8n gerando histórias em Markdown.</p>
    <p><b>Sobre a confiabilidade.</b> Ferramentas e modelos de IA mudam em semanas. Confira versões, nomes de modelos e requisitos de hardware nas fontes oficiais, e revise o que um modelo local gera antes de usar.</p>`,
  palette: {
    navy: '#1a1038', accent: '#7c4dee', accentSoft: '#efeafc', tip: '#2f8f9d', tipSoft: '#e6f4f6', noteSoft: '#f1eff7',
    coverGrad: gradient('#100826', '#1a1038', '#2b1b5c'),
    link: '#5a35b8', linkLine: '#c8b8f0', codeBg: '#efecf8', codeInk: '#3b2478',
  },
  cover: () => cover(`${links.join('')}${nodes.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6" fill="${cols[i % 3]}"/>`).join('')}${label(80, 8, 'ollama run dolphin3', '#c4b5fd', 4.4)}`),
  motif: motif({
    stack: '<rect x="30" y="46" width="100" height="12" rx="2" fill="#a78bfa"/><rect x="40" y="30" width="80" height="12" rx="2" fill="#8b5cf6"/><rect x="50" y="14" width="60" height="12" rx="2" fill="#c4b5fd"/><path d="M80 6v6" stroke="#fff" stroke-width="2.4"/>',
    fluxo: '<circle cx="20" cy="35" r="11" fill="#a78bfa"/><circle cx="80" cy="35" r="11" fill="#8b5cf6"/><circle cx="140" cy="35" r="11" fill="#c4b5fd"/><path d="M31 35h38M91 35h38" stroke="#fff" stroke-width="2.4"/><path d="M120 28l9 7-9 7" fill="none" stroke="#fff" stroke-width="2.4"/>',
  }),
  parts: parts([
    ['stack', 'Parte I', 'O stack de IA moderno', 'Roadmap de estudos: Docker, Ollama, n8n, MCP e Skills, do zero ao stack completo.', ['guia-ia.md']],
    ['fluxo', 'Parte II', 'Fluxo completo com Ollama e n8n', 'Instalação do Ollama, modelo Dolphin3 e um workflow n8n que gera e salva histórias em Markdown.', ['guia-ollama-dolphin3-n8n.md']],
  ]),
};
