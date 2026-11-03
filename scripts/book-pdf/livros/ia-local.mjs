// Livro "IA na Prática: do LLM ao agente". Uso: node build.mjs ia-local
import { label, cover, motif, parts, gradient } from './_comum.mjs';

const nodes = [[30, 30], [30, 56], [30, 82], [80, 20], [80, 46], [80, 72], [80, 98], [130, 43], [130, 69]];
const links = [];
for (const a of nodes.slice(0, 3)) for (const b of nodes.slice(3, 7)) links.push(`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#5b4a9c" stroke-width="0.7"/>`);
for (const a of nodes.slice(3, 7)) for (const b of nodes.slice(7)) links.push(`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#5b4a9c" stroke-width="0.7"/>`);
const cols = ['#a78bfa', '#8b5cf6', '#c4b5fd'];

export default {
  root: 'guides/ia',
  pdf: 'IA-na-Pratica.pdf',
  title: 'IA na Prática',
  running: 'Do LLM ao agente',
  eyebrow: 'Guia completo · IA',
  subtitle: 'LLMs, prompts, RAG, fine-tuning, agentes, harness, MCP e Skills, avaliação, segurança, IA local e sete projetos práticos.',
  foot: 'RAG · Fine-tuning · Agentes · Harness · MCP · Ollama',
  colophon: `<p>Este livro reúne, em um só volume, o que é preciso para trabalhar com IA generativa: como os LLMs funcionam, prompt e context engineering, embeddings e busca vetorial, RAG, fine-tuning, agentes e tool use, harness de agentes, MCP e Skills, avaliação, segurança e inferência local, com sete projetos práticos de ponta a ponta e, no fim, um glossário, uma árvore de decisão e uma trilha de estudos. O livro é progressivo: a Parte 0 prepara o ambiente (Docker, Ollama, n8n), e cada capítulo só depende dos anteriores e é seguido do projeto que o pratica.</p>
    <p><b>Sobre a confiabilidade.</b> Ferramentas, modelos, preços e APIs de IA mudam em semanas. O livro prioriza princípios duráveis e marca onde é preciso conferir a documentação oficial. Revise sempre o que um modelo gera antes de usar, e meça (evals) em vez de confiar na impressão.</p>`,
  palette: {
    navy: '#1a1038', accent: '#7c4dee', accentSoft: '#efeafc', tip: '#2f8f9d', tipSoft: '#e6f4f6', noteSoft: '#f1eff7',
    coverGrad: gradient('#100826', '#1a1038', '#2b1b5c'),
    link: '#5a35b8', linkLine: '#c8b8f0', codeBg: '#efecf8', codeInk: '#3b2478',
  },
  cover: () => cover(`${links.join('')}${nodes.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6" fill="${cols[i % 3]}"/>`).join('')}${label(80, 8, 'prompt → RAG → agente', '#c4b5fd', 4.4)}`),
  motif: motif({
    tokens: '<rect x="14" y="26" width="26" height="14" rx="3" fill="#a78bfa"/><rect x="44" y="26" width="34" height="14" rx="3" fill="#8b5cf6"/><rect x="82" y="26" width="22" height="14" rx="3" fill="#c4b5fd"/><rect x="108" y="26" width="38" height="14" rx="3" fill="#a78bfa"/><path d="M14 52h132" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/>',
    rag: '<rect x="8" y="22" width="30" height="26" rx="3" fill="#c4b5fd"/><circle cx="80" cy="35" r="13" fill="#8b5cf6"/><rect x="122" y="22" width="30" height="26" rx="3" fill="#a78bfa"/><path d="M40 35h25M95 35h25" stroke="#fff" stroke-width="2.4"/><path d="M112 29l9 6-9 6" fill="none" stroke="#fff" stroke-width="2.4"/>',
    agente: '<circle cx="80" cy="35" r="22" fill="none" stroke="#a78bfa" stroke-width="3"/><circle cx="80" cy="13" r="6" fill="#8b5cf6"/><circle cx="102" cy="35" r="6" fill="#c4b5fd"/><circle cx="80" cy="57" r="6" fill="#a78bfa"/><circle cx="58" cy="35" r="6" fill="#8b5cf6"/>',
    qualidade: '<path d="M80 6l30 10v20c0 16-12 26-30 32C62 62 50 52 50 36V16z" fill="#8b5cf6"/><path d="M66 35l10 10 18-20" fill="none" stroke="#fff" stroke-width="4"/>',
    stack: '<rect x="30" y="46" width="100" height="12" rx="2" fill="#a78bfa"/><rect x="40" y="30" width="80" height="12" rx="2" fill="#8b5cf6"/><rect x="50" y="14" width="60" height="12" rx="2" fill="#c4b5fd"/><path d="M80 6v6" stroke="#fff" stroke-width="2.4"/>',
    projeto: '<rect x="20" y="14" width="50" height="42" rx="4" fill="#8b5cf6"/><path d="M32 30l-8 6 8 6M58 30l8 6-8 6M48 26l-6 20" fill="none" stroke="#fff" stroke-width="2.6"/><rect x="84" y="22" width="56" height="8" rx="2" fill="#c4b5fd"/><rect x="84" y="36" width="40" height="8" rx="2" fill="#a78bfa"/>',
    mapa: '<path d="M20 52L55 22l30 20 30-28 20 18" fill="none" stroke="#c4b5fd" stroke-width="3"/><circle cx="55" cy="22" r="5" fill="#8b5cf6"/><circle cx="85" cy="42" r="5" fill="#a78bfa"/><circle cx="115" cy="14" r="5" fill="#8b5cf6"/>',
  }),
  parts: parts([
    ['stack', 'Parte 0', 'Ponto de partida', 'O roteiro de estudo e a base de machine learning: como uma máquina aprende, de pesos e gradiente até o LLM. Leia antes do capítulo 01.', ['00-guia-de-estudos.md', '00-fundamentos-ia-e-ml.md']],
    ['tokens', 'Parte I', 'Fundamentos', 'Como os LLMs funcionam, prompt e context engineering, embeddings e busca vetorial.', ['01-fundamentos-llm.md', '02-prompt-e-context-engineering.md', '03-embeddings-e-busca-vetorial.md']],
    ['rag', 'Parte II', 'RAG e avaliação', 'Dar conhecimento ao modelo e medir o resultado. Cada capítulo é seguido do projeto que o pratica.', ['04-rag.md', 'projetos/README.md', 'projetos/01-chat-com-seus-documentos-rag.md', '05-avaliacao-e-observabilidade.md', 'projetos/02-avaliando-seu-rag.md']],
    ['projeto', 'Parte III', 'Fine-tuning', 'Mudar o comportamento do modelo, só depois de prompt, RAG e avaliação.', ['06-fine-tuning.md', 'projetos/03-fine-tuning-qlora-do-zero.md']],
    ['agente', 'Parte IV', 'Agentes, harness e extensões', 'Agentes e tool use, o harness que envolve o modelo, MCP, Skills e demais extensões, cada um com seu projeto.', ['07-agentes-e-tool-use.md', '08-harness-de-agentes.md', 'projetos/04-agente-assistente-de-arquivos.md', '09-mcp-skills-e-extensoes.md', 'projetos/05-servidor-mcp-dos-guias.md', 'projetos/06-skill-e-hook-no-claude-code.md']],
    ['qualidade', 'Parte V', 'Segurança e produção', 'Segurança e guardrails, inferência local e produção, com o projeto de automação no n8n.', ['10-seguranca-e-guardrails.md', '11-inferencia-local-e-producao.md', '00-pratica-ollama-dolphin3-n8n.md', 'projetos/07-n8n-assistente-com-rag.md']],
    ['mapa', 'Apêndice', 'Glossário e roteiro', 'Glossário, árvore de decisão e trilha de estudos.', ['12-glossario-e-roteiro.md']],
  ]),
};
