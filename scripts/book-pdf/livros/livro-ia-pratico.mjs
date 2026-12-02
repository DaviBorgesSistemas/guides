// Livro "IA Prática, mãos à obra". Uso: node build.mjs livro-ia-pratico
import { label, cover, motif, gradient } from './_comum.mjs';

const nodes = [[30, 30], [30, 56], [30, 82], [80, 20], [80, 46], [80, 72], [80, 98], [130, 43], [130, 69]];
const links = [];
for (const a of nodes.slice(0, 3)) for (const b of nodes.slice(3, 7)) links.push(`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#5b4a9c" stroke-width="0.7"/>`);
for (const a of nodes.slice(3, 7)) for (const b of nodes.slice(7)) links.push(`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#5b4a9c" stroke-width="0.7"/>`);
const cols = ['#a78bfa', '#8b5cf6', '#c4b5fd'];

const L = (list) => list;
export default {
  root: 'guides/livro-ia-pratico/livro/capitulos',
  pdf: 'IA-Pratica-Maos-a-Obra.pdf',
  title: 'IA Prática',
  running: 'Mãos à obra',
  eyebrow: 'Livro prático · IA',
  subtitle: 'Do laboratório local ao agente: saída estruturada, tool calling, loop do agente, Obsidian, busca semântica, Skills, MCP, avaliação, segurança e n8n.',
  foot: 'Ollama · Agentes · MCP · Skills · n8n · Docker',
  colophon: `<p>Este livro ensina IA generativa fazendo: você monta um laboratório local, conversa com o modelo, extrai saída estruturada, implementa tool calling e o loop do agente à mão e constrói, capítulo a capítulo, um assistente que lê e escreve no seu Obsidian com segurança. Depois vêm busca semântica, Skills, MCP, avaliação, segurança, um projeto final, uma oficina de escrita com histórias longas, automação com n8n e Docker e os apêndices.</p>
    <p><b>Sobre o código.</b> Todo o código do livro vive em <code>lab/</code> e é coberto por testes que rodam sem precisar de modelo. Ferramentas, modelos e APIs de IA mudam em semanas: confira a documentação oficial e revise sempre o que um modelo gera antes de usar.</p>`,
  palette: {
    navy: '#1a1038', accent: '#7c4dee', accentSoft: '#efeafc', tip: '#2f8f9d', tipSoft: '#e6f4f6', noteSoft: '#f1eff7',
    coverGrad: gradient('#100826', '#1a1038', '#2b1b5c'),
    link: '#5a35b8', linkLine: '#c8b8f0', codeBg: '#efecf8', codeInk: '#3b2478',
  },
  cover: () => cover(`${links.join('')}${nodes.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6" fill="${cols[i % 3]}"/>`).join('')}${label(80, 8, 'modelo → ferramenta → agente', '#c4b5fd', 4.4)}`),
  motif: motif({
    base: '<rect x="14" y="26" width="26" height="14" rx="3" fill="#a78bfa"/><rect x="44" y="26" width="34" height="14" rx="3" fill="#8b5cf6"/><rect x="82" y="26" width="22" height="14" rx="3" fill="#c4b5fd"/><rect x="108" y="26" width="38" height="14" rx="3" fill="#a78bfa"/><path d="M14 52h132" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/>',
    agente: '<circle cx="80" cy="35" r="22" fill="none" stroke="#a78bfa" stroke-width="3"/><circle cx="80" cy="13" r="6" fill="#8b5cf6"/><circle cx="102" cy="35" r="6" fill="#c4b5fd"/><circle cx="80" cy="57" r="6" fill="#a78bfa"/><circle cx="58" cy="35" r="6" fill="#8b5cf6"/>',
    cofre: '<rect x="8" y="22" width="30" height="26" rx="3" fill="#c4b5fd"/><circle cx="80" cy="35" r="13" fill="#8b5cf6"/><rect x="122" y="22" width="30" height="26" rx="3" fill="#a78bfa"/><path d="M40 35h25M95 35h25" stroke="#fff" stroke-width="2.4"/><path d="M112 29l9 6-9 6" fill="none" stroke="#fff" stroke-width="2.4"/>',
    qualidade: '<path d="M80 6l30 10v20c0 16-12 26-30 32C62 62 50 52 50 36V16z" fill="#8b5cf6"/><path d="M66 35l10 10 18-20" fill="none" stroke="#fff" stroke-width="4"/>',
  }),
  parts: L([
    { key: 'base', num: 'Parte I', title: 'O laboratório e o modelo', desc: 'Como usar o livro, o laboratório local, a conversa com o modelo e a saída estruturada.',
      files: [['00-plano.md', 'Início'], ['01-laboratorio.md', 'Capítulo 1'], ['02-conversando-com-o-modelo.md', 'Capítulo 2'], ['03-saida-estruturada.md', 'Capítulo 3']] },
    { key: 'agente', num: 'Parte II', title: 'Ferramentas e agente', desc: 'Tool calling à mão e o loop do agente: o modelo decide, o código executa.',
      files: [['04-tool-calling-na-mao.md', 'Capítulo 4'], ['05-o-loop-do-agente.md', 'Capítulo 5']] },
    { key: 'cofre', num: 'Parte III', title: 'Obsidian, busca e extensões', desc: 'Ler e escrever no cofre com segurança, busca semântica, Skills e MCP.',
      files: [['06-obsidian-leitura.md', 'Capítulo 6'], ['07-escrita-segura.md', 'Capítulo 7'], ['08-busca-semantica.md', 'Capítulo 8'], ['09-skills.md', 'Capítulo 9'], ['10-mcp.md', 'Capítulo 10']] },
    { key: 'qualidade', num: 'Parte IV', title: 'Qualidade e segurança', desc: 'Avaliação, segurança e o projeto final que junta tudo.',
      files: [['11-avaliacao.md', 'Capítulo 11'], ['12-seguranca.md', 'Capítulo 12'], ['13-projeto-final.md', 'Capítulo 13']] },
    { key: 'agente', num: 'Parte V', title: 'Escrita, automação e próximos passos', desc: 'Oficina de escrita com Dolphin3, histórias longas, n8n e Docker, editor, continuidade e para onde ir.',
      files: [['14-oficina-de-escrita.md', 'Capítulo 14'], ['15-historias-longas.md', 'Capítulo 15'], ['16-n8n-e-docker.md', 'Capítulo 16'], ['17-editor-e-continuidade.md', 'Capítulo 17'], ['18-para-onde-ir.md', 'Capítulo 18']] },
    { key: 'base', num: 'Apêndices', title: 'Apêndices', desc: 'O laboratório em Docker e um app que consulta IA.',
      files: [['19-apendice-a-docker.md', 'Apêndice A'], ['20-apendice-b-app-com-ia.md', 'Apêndice B']] },
  ]),
};
