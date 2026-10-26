# analise-arquitetural

Roda a análise arquitetural de um projeto **do começo ao fim, sem ninguém acompanhando**. O script junta dados reais do projeto, entrega para o Claude Code junto com o prompt `prompts/PROMPT_ANALISE_ARQUITETURAL.md` e confere o que saiu.

No final, o projeto analisado ganha 6 relatórios em `docs/`:

```
ARCHITECTURAL_REVIEW.md    revisão de arquitetura
SECURITY_REPORT.md         segurança
TECH_DEBT_REGISTER.md      dívida técnica
ACTION_PLAN.md             plano de ação
IMPROVEMENT_ROADMAP.md     roadmap de melhorias
EXECUTIVE_SUMMARY.md       resumo executivo
```

## Antes de rodar

- **Node.js 18 ou mais novo.** Não tem `npm install`.
- **Claude Code instalado e logado.** Teste com `claude --version`.
- Rode **só em projetos em que você confia.** O modo `-p` do Claude Code pula o aviso de confiança da pasta.
- **Custa dinheiro.** Cada execução chama a IA. O teto padrão é US$ 3 (veja `--max-budget-usd`).

## Como usar

```bash
node scripts/analise-arquitetural/analise-arquitetural.mjs                          # analisa a pasta atual
node scripts/analise-arquitetural/analise-arquitetural.mjs --project C:\caminho\app # analisa outro projeto
```

Antes de gastar com a IA, vale ver o que seria enviado:

```bash
node scripts/analise-arquitetural/analise-arquitetural.mjs --project C:\caminho\app --dry-run
```

O `--dry-run` faz tudo, menos chamar o Claude. Ele gera o prompt final para você conferir.

### Opções

| Opção | Para quê | Padrão |
|---|---|---|
| `--project <pasta>` | Projeto a analisar | pasta atual |
| `--skip-evidence` | Pula a coleta de dados (mais rápido, relatório menos embasado) | coleta |
| `--dry-run` | Prepara tudo e para antes de chamar a IA | desligado |
| `--effort <nível>` | Esforço do Claude: `low`, `medium`, `high` ou `max` | `high` |
| `--max-budget-usd <n>` | Teto de gasto em dólares | `3` |

## O que acontece, passo a passo

1. **Arquiva a análise anterior.** Se já existem relatórios em `docs/`, eles vão para `docs/archive/<data>/`. Nada é sobrescrito.
2. **Coleta evidências reais.** Roda comandos de leitura conforme o que encontra no projeto (veja a tabela abaixo) e salva em `docs/_evidence/<data_hora>/`. Nenhum desses comandos altera o projeto.
3. **Monta o prompt final.** Junta o prompt base com um adendo que explica ao Claude que a sessão é sem supervisão e onde estão as evidências.
4. **Chama o Claude.** Com as ferramentas limitadas a `Read`, `Glob`, `Grep` e `Write`: ele não executa comandos. O prompt manda escrever só em `docs/`, mas o `Write` é liberado sem confirmação (`acceptEdits`), então a restrição a `docs/` vem do prompt, não de uma trava. Mostra o progresso na tela.
5. **Confere o resultado.** Lista quais dos 6 arquivos foram gerados e avisa se algum faltou.

### Que evidências ele coleta

| Se o projeto tem... | Roda |
|---|---|
| `package.json` | `npm outdated`, `npm audit`, `madge` (dependências circulares), `license-checker` |
| `pubspec.yaml` | `flutter pub outdated` (ou `dart`, se não houver pasta `android`) |
| `requirements.txt` ou `pyproject.toml` | `pip list --outdated` e `pip-audit` (se instalado) |
| `go.mod` | `go list -u -m all` |
| `Cargo.toml` | `cargo outdated` (se instalado) |
| `composer.json` | `composer outdated` |

Ferramenta que não está instalada é pulada. O que rodou, falhou ou foi pulado fica registrado em `MANIFEST.txt`, e o Claude é instruído a tratar os itens pulados como "pendente de verificação manual", sem estimar.

A suíte de testes **não** é executada. Se existir um relatório de cobertura pronto (`coverage/lcov.info`, `coverage.xml` e outros), ele é citado no manifesto.

## O que sai no projeto analisado

```
<projeto>/docs/
├─ ARCHITECTURAL_REVIEW.md ... EXECUTIVE_SUMMARY.md   os 6 relatórios
├─ archive/<data>/                                    análises anteriores
└─ _evidence/<data_hora>/
   ├─ MANIFEST.txt          o que rodou, falhou ou foi pulado
   ├─ PROMPT_FINAL.md       o prompt exato enviado ao Claude
   ├─ mcp-config-empty.json config vazia (a sessão não usa servidores MCP)
   └─ npm-audit.json, ...   a saída de cada comando
```

## Problemas comuns

| Sintoma | Causa e solução |
|---|---|
| `Claude Code CLI ('claude') não encontrado` | O `claude` não está no PATH. Instale e rode `claude --version`. |
| Trava na coleta, em `license-checker` ou `madge` | O `npx` está baixando o pacote ou esperando rede. Rode com `--skip-evidence`. |
| `AVISO: arquivos esperados que NÃO foram encontrados` | O Claude não escreveu algum relatório. Veja a saída acima do aviso: pode ser teto de gasto, erro de permissão ou sessão interrompida. |
| Pediu acesso a um caminho e parou | A sessão é não interativa e não pode pedir confirmação. Se o projeto está num caminho que o Claude não consegue abrir, tente com o caminho completo. |

## Arquivos

```
analise-arquitetural/
├─ analise-arquitetural.mjs   o script
└─ README.md
```

O prompt em si fica em `prompts/PROMPT_ANALISE_ARQUITETURAL.md`, na raiz do repositório. Para mudar o que a análise cobre, edite lá.
