// Roda a análise arquitetural (prompts/PROMPT_ANALISE_ARQUITETURAL.md) de ponta a ponta, sem supervisão humana:
//   1. Arquiva qualquer análise anterior encontrada em docs/ (nunca sobrescreve).
//   2. Coleta evidências reais do stack detectado (audit, outdated, grafo de dependências, licenças)
//      via linha de comando - nunca ferramentas que alteram o projeto.
//   3. Monta o prompt final (prompt base + adendo de execução headless).
//   4. Chama `claude -p` restrito a Read/Glob/Grep/Write, sem Bash/Edit/sub-agentes.
//   5. Confere quais dos 6 arquivos finais foram de fato gerados em docs/.
//
// Uso:
//   node scripts/analise-arquitetural/analise-arquitetural.mjs                          # analisa o diretório atual
//   node scripts/analise-arquitetural/analise-arquitetural.mjs --project C:\caminho\app # analisa outro projeto
//   node scripts/analise-arquitetural/analise-arquitetural.mjs --skip-evidence          # pula a coleta de evidências
//   node scripts/analise-arquitetural/analise-arquitetural.mjs --dry-run                # só prepara tudo, não chama a IA
//   opções: --effort low|medium|high|max (padrão high)   --max-budget-usd N (padrão 3)
//
// Requisitos: Node 18+; Claude Code CLI instalado e autenticado (`claude --version`).
// Rode só contra projetos em que você confia: o modo -p pula o diálogo de confiança do workspace.
// Ferramentas de diagnóstico (npm, npx, dart/flutter, pip, go, cargo, composer) são opcionais:
// o que não estiver instalado é pulado e registrado no manifesto.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ANALYSIS_FILES = ['ARCHITECTURAL_REVIEW.md', 'SECURITY_REPORT.md', 'TECH_DEBT_REGISTER.md', 'ACTION_PLAN.md', 'IMPROVEMENT_ROADMAP.md', 'EXECUTIVE_SUMMARY.md'];
const PROMPT_FILE = resolve(dirname(fileURLToPath(import.meta.url)), '../../prompts/PROMPT_ANALISE_ARQUITETURAL.md');
const isWin = process.platform === 'win32';

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const effort = opt('--effort', 'high');
if (!['low', 'medium', 'high', 'max'].includes(effort)) { console.error('--effort deve ser low, medium, high ou max'); process.exit(1); }
const budget = Number(opt('--max-budget-usd', '3'));
const dryRun = flag('--dry-run'), skipEvidence = flag('--skip-evidence');

// executável no PATH? (npm/npx são .cmd no Windows, então `shell: true` ali)
const has = (cmd) => spawnSync(isWin ? 'where' : 'which', [cmd], { stdio: 'ignore' }).status === 0;
const die = (msg) => { console.error(msg); process.exit(1); };
const pad = (n) => String(n).padStart(2, '0');
const stamp = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

if (!dryRun && !has('claude')) die("Claude Code CLI ('claude') não encontrado no PATH. Instale/autentique antes de rodar este script.");
const project = resolve(opt('--project', '.'));
if (!existsSync(project) || !statSync(project).isDirectory()) die(`Caminho de projeto inválido: ${project}`);
if (!existsSync(PROMPT_FILE)) die(`Prompt base não encontrado: ${PROMPT_FILE}`);
console.log(`Projeto alvo: ${project}\nPrompt base: ${PROMPT_FILE}`);

const docsDir = join(project, 'docs');
const now = new Date();
const evidenceDir = join(docsDir, '_evidence', `${stamp(now)}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`);

// 1. arquivar análise anterior (regra 8 do prompt)
if (existsSync(docsDir)) {
  const existing = ANALYSIS_FILES.map((f) => join(docsDir, f)).filter(existsSync);
  if (existing.length) {
    const archive = join(docsDir, 'archive', stamp(statSync(existing[0]).mtime));
    mkdirSync(archive, { recursive: true });
    for (const f of existing) renameSync(f, join(archive, f.split(/[\\/]/).pop()));
    console.log(`Análise anterior arquivada em: ${archive}`);
  }
}
mkdirSync(evidenceDir, { recursive: true });

// 2. evidências reais (regra 9 do prompt)
const manifest = [];
const diag = (name, outFile, cmd) => {
  console.log(`  - ${name}...`);
  if (!has(cmd[0])) return manifest.push(`[FALHOU] ${name} -> '${cmd[0]}' não encontrado no PATH`);
  const r = spawnSync(cmd[0], cmd.slice(1), { cwd: project, encoding: 'utf8', shell: isWin, maxBuffer: 256 * 1024 * 1024 });
  if (r.error) return manifest.push(`[FALHOU] ${name} -> ${r.error.message}`);
  writeFileSync(join(evidenceDir, outFile), r.stdout || r.stderr || '', 'utf8');
  manifest.push(`[OK] ${name} -> ${outFile} (exit code ${r.status})`);
};
const there = (p) => existsSync(join(project, p));

if (skipEvidence) manifest.push('[PULADO] Coleta de evidências desabilitada via --skip-evidence');
else {
  console.log('Coletando evidências reais do stack detectado...');
  if (there('package.json')) {
    diag('npm outdated', 'npm-outdated.json', ['npm', 'outdated', '--json']);
    diag('npm audit', 'npm-audit.json', ['npm', 'audit', '--json']);
    diag('madge (grafo de dependências/circulares)', 'madge.txt', ['npx', '--yes', 'madge', '--circular', '--extensions', 'js,jsx,ts,tsx', '.']);
    diag('license-checker', 'licenses.json', ['npx', '--yes', 'license-checker', '--json']);
  }
  if (there('pubspec.yaml')) {
    const pub = there('android') ? 'flutter' : 'dart';
    diag(`${pub} pub outdated`, 'pub-outdated.json', [pub, 'pub', 'outdated', '--json']);
  }
  if (there('requirements.txt') || there('pyproject.toml')) {
    diag('pip list --outdated', 'pip-outdated.json', ['pip', 'list', '--outdated', '--format=json']);
    if (has('pip-audit')) diag('pip-audit', 'pip-audit.json', ['pip-audit', '-f', 'json']);
    else manifest.push('[PULADO] pip-audit -> ferramenta não instalada');
  }
  if (there('go.mod')) diag('go list -u -m all', 'go-outdated.txt', ['go', 'list', '-u', '-m', 'all']);
  if (there('Cargo.toml')) {
    if (has('cargo-outdated')) diag('cargo outdated', 'cargo-outdated.txt', ['cargo', 'outdated']);
    else manifest.push('[PULADO] cargo-outdated -> ferramenta não instalada');
  }
  if (there('composer.json')) diag('composer outdated', 'composer-outdated.json', ['composer', 'outdated', '--format=json']);

  const cov = ['coverage/coverage-summary.json', 'coverage/lcov.info', '.coverage', 'htmlcov/index.html', 'coverage.xml'].filter(there);
  manifest.push(cov.length
    ? `[OK] Relatório de cobertura pré-existente encontrado: ${cov.join(', ')}`
    : '[PULADO] Nenhum relatório de cobertura pré-existente encontrado (a suíte de testes não é executada automaticamente por este script)');
}
writeFileSync(join(evidenceDir, 'MANIFEST.txt'), manifest.join('\n'), 'utf8');
console.log(`Evidências salvas em: ${evidenceDir}`);

// 3. prompt final
const addendum = `
---

## ADENDO - EXECUCAO HEADLESS (gerado automaticamente pelo script analise-arquitetural.mjs)

Esta execucao roda sem supervisao humana. Os pontos abaixo sobrescrevem o que for
conflitante nas regras acima, apenas para esta sessao:

- Projeto alvo desta analise: \`${project}\`
- Ferramentas disponiveis nesta sessao: Read, Glob, Grep, Write. Bash, Edit e Agent
  (sub-agentes) NAO estao disponiveis - nao tente usa-los.
- Evidencias quantitativas ja foram coletadas por um script externo e estao em
  \`${evidenceDir}\`. Leia \`MANIFEST.txt\` primeiro para saber o que rodou, falhou ou foi
  pulado, e use esses arquivos como a evidencia exigida pela regra 9 em vez de tentar
  rodar ferramentas voce mesmo. Itens marcados [FALHOU] ou [PULADO] devem ser reportados
  como "pendente de verificacao manual", nunca estimados.
- TodoWrite nao esta disponivel; mantenha o progresso apenas no seu raciocinio interno.
- Escreva os 6 arquivos finais apenas dentro de \`${docsDir}\` (pode criar subpastas). Nao
  escreva em nenhum outro caminho do projeto.
- Esta e uma sessao nao interativa: nao faca perguntas, ninguem vai responder. Onde houver
  ambiguidade, decida com o critério mais conservador e registre a suposicao no relatorio.
`;
const prompt = readFileSync(PROMPT_FILE, 'utf8') + addendum;
const promptFile = join(evidenceDir, 'PROMPT_FINAL.md');
writeFileSync(promptFile, prompt, 'utf8');
if (dryRun) { console.log(`DryRun: prompt final gerado em ${promptFile}. Nenhuma chamada a IA foi feita.`); process.exit(0); }

// 4. claude headless (prompt via stdin; config MCP vazia via arquivo para evitar problemas de aspas)
console.log("Chamando 'claude -p' (pode levar vários minutos)...\n");
const mcpFile = join(evidenceDir, 'mcp-config-empty.json');
writeFileSync(mcpFile, '{"mcpServers":{}}', 'utf8');
const claudeArgs = ['-p', '--output-format', 'stream-json', '--verbose', '--tools', 'Read,Glob,Grep,Write',
  '--strict-mcp-config', '--mcp-config', mcpFile, '--permission-mode', 'acceptEdits', '--effort', effort, '--max-budget-usd', String(budget)];
const proc = spawn('claude', claudeArgs, { cwd: project, shell: isWin, stdio: ['pipe', 'pipe', 'inherit'] });
proc.stdin.end(prompt);

const start = Date.now();
let result = null;
for await (const line of createInterface({ input: proc.stdout })) {
  if (!line.trim()) continue;
  let evt; try { evt = JSON.parse(line); } catch { continue; }
  const t = String(Math.round((Date.now() - start) / 1000)).padStart(4);
  if (evt.type === 'system' && evt.subtype === 'init') console.log(`[sessão iniciada] ferramentas liberadas: ${(evt.tools || []).join(', ')}`);
  else if (evt.type === 'assistant') {
    for (const b of evt.message?.content || []) {
      if (b.type === 'tool_use') console.log(`  [${t}s] ${b.name}: ${b.input?.file_path || b.input?.pattern || ''}`);
      else if (b.type === 'text' && b.text) console.log(`  ${b.text}`);
    }
  } else if (evt.type === 'result') result = evt;
}
const code = await new Promise((r) => (proc.exitCode !== null ? r(proc.exitCode) : proc.on('close', r)));
if (code !== 0) die(`claude terminou com código ${code}.`);

console.log();
if (result) {
  console.log(`Concluído em ${(result.duration_ms / 1000).toFixed(1)}s (${result.num_turns} turnos). Custo estimado: $${result.total_cost_usd} USD`);
  if (result.is_error) console.warn(`AVISO: a sessão terminou com erro: ${result.result}`);
} else console.warn('AVISO: não foi recebido um evento de resultado final (verifique a saída acima).');

// 5. verificação final
console.log(`\nArquivos gerados em ${docsDir}:`);
const created = ANALYSIS_FILES.filter((f) => existsSync(join(docsDir, f)));
created.forEach((f) => console.log(`  - ${f}`));
const missing = ANALYSIS_FILES.filter((f) => !created.includes(f));
if (missing.length) console.warn(`AVISO: arquivos esperados que NÃO foram encontrados: ${missing.join(', ')}`);
