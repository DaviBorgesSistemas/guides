Quero que você realize uma **análise técnica completa do projeto atual** para avaliar a viabilidade, benefícios, riscos, esforço e estratégia de uma possível migração da estrutura atual para um **Monorepo utilizando Melos**.

## Objetivo

Avaliar se vale a pena transformar este projeto em um monorepo e, caso faça sentido, determinar:

* O que precisaria ser alterado;
* Qual seria o impacto na estrutura atual;
* Quais componentes deveriam virar packages;
* Como o Melos deveria ser introduzido;
* Qual o nível de esforço da migração;
* Quais riscos existem;
* Quais ganhos reais teríamos;
* Se a migração deve ser feita agora, posteriormente ou não deve ser feita;
* Qual seria a estratégia mais segura de implementação.

Neste momento, **não implemente a migração**. Sua responsabilidade nesta etapa é **investigar, analisar e documentar**.

---

## Regras de execução (leia antes de começar)

1. **Análise 100% read-only.** Você pode rodar comandos apenas para inspeção/diagnóstico (`ls`, `find`, `grep`/`rg`, `cat`, `git log`, `git status`, `git diff` sem apply, `flutter --version`, `dart --version`, `cat pubspec.yaml`, etc).
2. **Comandos proibidos** (mesmo que pareçam inofensivos): `flutter pub get`, `flutter pub upgrade`, `dart pub get`, `build_runner`, `melos bootstrap`, `git checkout`, `git stash`, qualquer comando que gere, apague ou reescreva arquivos (incluindo `.lock`, cache, ou artefatos de build). Se precisar confirmar algo que só um desses comandos revelaria, documente como suposição em vez de executar.
3. **Escale a profundidade da investigação ao tamanho do problema.** Não leia arquivo por arquivo linha a linha em pastas irrelevantes (ex: assets binários, gerados `.g.dart`, `.freezed.dart`). Priorize `pubspec.yaml`, estrutura de pastas, arquivos de configuração, e uma amostragem representativa do código de cada camada.
4. **Mantenha notas de progresso conforme avança** (pode ser um bloco de rascunho mental ou um arquivo temporário fora do repo, nunca dentro dele) para não perder o trabalho caso a investigação seja longa. Se em algum momento perceber que está gastando tempo desproporcional em uma área de baixo impacto para a decisão final, corte e siga em frente.
5. **Sempre que possível, cite arquivos e diretórios reais como evidência** (caminho + trecho relevante), nunca afirme algo genérico sem apontar onde encontrou.
6. **Diferencie claramente fatos encontrados de recomendações/opiniões.**

---

# Fase 0 — Reconhecimento rápido (obrigatório, faça isso primeiro)

Antes de seguir para a investigação profunda (Fase 1), faça um reconhecimento rápido e responda:

* Quantas aplicações (`apps`) reais existem no repositório?
* Já existe algum indício de estrutura de monorepo (`melos.yaml`, múltiplos `pubspec.yaml`, pasta `packages/`)?
* Qual o tamanho aproximado do projeto (nº de arquivos Dart, nº de módulos/pastas de topo)?
* Qual versão do Dart/Flutter SDK o projeto usa (verifique `pubspec.yaml` / `.fvmrc` / `pubspec.lock`)? Isso determina se o **workspace nativo** do Dart/Flutter (disponível a partir do Dart 3.6 / Flutter 3.27) é sequer uma opção viável para este projeto.

**Critério de saída antecipada:** se o reconhecimento rápido já indicar de forma clara que o projeto é um único app pequeno, sem candidatos plausíveis a código compartilhado e sem sinais dos problemas listados na Fase 2, você pode ir direto para uma recomendação **NÃO** ou **SIM, MAS NÃO AGORA**, com justificativa objetiva, sem precisar esgotar todas as fases 1–13 em profundidade. Registre isso explicitamente no relatório final. Caso contrário, prossiga com a investigação completa.

---

# Fase 1 — Mapeamento estrutural do projeto

Explore o repositório e mapeie (sem repetir isso na Fase 6 — aqui é só levantamento, lá é impacto):

* Estrutura de diretórios e arquitetura atual;
* Aplicações existentes (apps/targets/flavors);
* Packages/módulos internos já existentes;
* Dependências declaradas no `pubspec.yaml` (externas e locais via `path:`);
* Código potencialmente duplicado entre pastas/módulos;
* Camadas: Design System, Networking, Persistência, Autenticação, Analytics, Feature Flags, Configurações, i18n, Assets, Temas, Models, Repositories, Services, Use Cases, Domain, Data, Core, Utils, Extensions, Navegação, Injeção de Dependência;
* Geração de código: `build_runner`, Freezed, JSON Serializable, Retrofit, Drift ou similares;
* Flavors e configuração por ambiente (`.env`, Firebase, etc);
* Scripts, Makefiles, ferramentas internas de automação;
* CI/CD: pipelines existentes, Fastlane, configuração Android/iOS/Web;
* Testes: unitários, widget, integração, golden tests;
* Configuração de lint/analysis options.

Não presuma que o monorepo é necessário — primeiro entenda a arquitetura existente como ela é hoje.

---

# Fase 2 — Problemas que um monorepo resolveria

Com base no código real encontrado (não em teoria), identifique quais problemas existentes poderiam ser resolvidos ou reduzidos com um monorepo — por exemplo: compartilhamento de código, reuso entre aplicações, código duplicado, dependências circulares, dificuldade de versionamento/testes, complexidade de pipelines, divergência de versões de dependências, dificuldade de manter Design System, modularização, padronização de ferramentas, escalabilidade, organização por domínio, onboarding, manutenção.

Para cada problema encontrado, informe:

1. Problema atual;
2. Evidência encontrada no projeto (arquivo/pasta específico);
3. Impacto;
4. Como um monorepo poderia ajudar;
5. Se o Melos especificamente contribui para resolver esse problema (não apenas "monorepo" em geral).

Não apresente benefícios genéricos de monorepo sem relacioná-los ao projeto atual. Se não encontrar evidência real de um problema comum em monorepos (ex: "múltiplos apps"), diga isso explicitamente em vez de omitir.

---

# Fase 3 — Melos é adequado?

Analise especificamente a adoção do Melos para: bootstrap dos packages, gerenciamento do workspace, execução de comandos em múltiplos packages, testes, analyze, format, code generation/build_runner, scripts, dependências, CI/CD, versionamento, publicação (se aplicável), execução seletiva baseada em packages alterados, automação local.

Compare, com base na versão de SDK identificada na Fase 0:

* Estrutura atual (sem mudanças);
* Dart/Flutter Workspace nativo (se disponível na versão usada);
* Monorepo com Melos;
* Workspace nativo + Melos juntos.

Explique qual abordagem seria mais apropriada para este projeto especificamente, e diga explicitamente se Melos é dispensável (ex: "workspace nativo já resolve X, Y, Z, e Melos só agregaria valor em W").

---

# Fase 4 — Arquitetura de monorepo proposta (somente se a Fase 2/3 indicar que vale a pena)

Proponha uma estrutura futura baseada no que foi realmente encontrado (não copie um template genérico tipo `apps/`, `packages/core`, `packages/design_system` sem justificar cada um a partir do código real).

Para cada package sugerido, informe: nome, responsabilidade, o que entraria nele, de onde o código seria extraído (caminhos reais), dependências permitidas, dependências proibidas, quem poderia consumir esse package.

Apresente um mapa de dependências esperado (ex: `apps → features → domain/core → shared infrastructure`) e como evitar dependências circulares.

---

# Fase 5 — Granularidade

Evite packages desnecessários. Avalie o risco de "micro-package hell". Classifique cada package sugerido como: Essencial / Recomendado / Opcional / Não recomendado neste momento — com justificativa.

---

# Fase 6 — Impactos técnicos da migração

Agora sim, detalhe o **impacto de migrar** (não repita o levantamento da Fase 1, assuma que já foi feito):

**Flutter/Dart:** imports, `pubspec.yaml`, assets, fonts, localization, code generation/build_runner, DI, rotas, packages internos.

**Android:** Gradle, plugins, flavors, build types, Firebase, assinaturas, variáveis de ambiente.

**iOS:** Pods, targets, schemes, configurations, Firebase, xcconfig, Fastlane, assinaturas.

**CI/CD:** o que muda nos pipelines reais encontrados na Fase 1 — instalação do Melos, bootstrap, cache, analyze, test, build, code generation, builds por aplicação, detecção de packages alterados, tempo de pipeline, estratégia de cache, deploy.

---

# Fase 7 — Impacto nos testes

Avalie como ficariam os comandos de teste/análise (adapte aos scripts reais do projeto, os abaixo são só exemplos ilustrativos):

```bash
melos bootstrap
melos run analyze
melos run test
melos run generate
```

Identifique se faria sentido ter comandos separados como `test:unit`, `test:integration`, `build_runner`, `format`, `lint`.

---

# Fase 8 — Matriz de riscos

| Risco | Probabilidade | Impacto | Mitigação |
| ----- | ------------- | ------- | --------- |

Considere pelo menos: quebra de imports, build Android, build iOS, code generation, dependências circulares, assets, Firebase, flavors, CI/CD, testes, desenvolvimento simultâneo por outros devs, conflitos de branch durante a migração, aumento de complexidade, curva de aprendizado, performance de pipeline, acoplamento excessivo entre packages. Inclua outros riscos específicos encontrados na investigação.

---

# Fase 9 — Estimativa de esforço

Escala: XS (horas) / S (até 1 dia) / M (2–3 dias) / L (4–7 dias) / XL (1–2 semanas) / XXL (mais de 2 semanas).

| Etapa | Complexidade | Esforço estimado |
| ----- | ------------ | ----------------- |

Separe por etapa (preparação de workspace, extração de cada package, ajustes de CI/CD, etc). Considere desenvolvimento, refatoração, testes, correções, validação Android, validação iOS, pipeline, code review — **não estime apenas o happy path**, inclua tempo de estabilização.

Informe: **Esforço otimista / Esforço provável / Esforço pessimista** (em dias úteis).

---

# Fase 10 — Estratégia incremental (se recomendar migração)

Nada de big bang. Defina fases adaptadas ao projeto real (o exemplo abaixo é só ponto de partida):

* Fase 0 — Preparação (adicionar workspace/Melos sem mover código);
* Fase 1 — Infraestrutura (extrair componentes de baixo risco);
* Fase 2 — Shared/Core;
* Fase 3 — Features;
* Fase 4 — CI/CD;
* Fase 5 — Governança (regras arquiteturais, lint de dependências).

Para cada fase: objetivo, alterações, risco, dependências, critério de conclusão, estratégia de rollback. O projeto deve permanecer compilável e utilizável ao final de cada fase sempre que possível.

---

# Fase 11 — Critérios de GO / NO-GO

Defina critérios objetivos baseados no projeto analisado (não genéricos), cobrindo pelo menos: número de apps, volume de código compartilhado real, frequência de necessidade de novos packages, dificuldade atual de manter dependências, crescimento previsto da base.

---

# Fase 12 — Comparação de cenários

| Critério | A: Manter atual | B: Modularizar sem Melos | C: Workspace nativo | D: Workspace + Melos |
| -------- | ---------------- | ------------------------- | -------------------- | ---------------------- |
| Complexidade | | | | |
| Manutenção | | | | |
| Escalabilidade | | | | |
| CI/CD | | | | |
| Developer Experience | | | | |
| Esforço inicial | | | | |
| Benefício futuro | | | | |

Determine qual cenário você recomenda e por quê.

---

# Fase 13 — Recomendação técnica final

Responda objetivamente: **SIM / NÃO / SIM, MAS NÃO AGORA / PARCIALMENTE** — com justificativa.

Dê notas de 0 a 10 para: necessidade atual de monorepo, benefício esperado, custo da migração, risco da migração, ganho de manutenção, ganho de DX, ganho em CI/CD, escalabilidade futura.

Se concluir que Melos não é necessário, diga isso explicitamente. Se concluir que apenas o workspace nativo basta, diga isso explicitamente. Se recomendar Melos, liste exatamente quais funcionalidades dele justificam a adoção neste projeto específico (não uma lista genérica de recursos do Melos).

---

# Entregável final

Ao concluir toda a investigação, crie na raiz do projeto o arquivo `MONOREPO_MELOS_ASSESSMENT.md` com a estrutura abaixo. Comece com um **dashboard executivo** de 5–6 linhas para quem só quer a conclusão, seguido pelas seções completas:

```markdown
# Avaliação de Migração para Monorepo + Melos

## Dashboard Executivo
- Decisão: [SIM / NÃO / SIM, MAS NÃO AGORA / PARCIALMENTE]
- Esforço provável: [X dias úteis]
- Risco geral: [BAIXO / MÉDIO / ALTO]
- Melos é necessário?: [SIM / NÃO / SÓ WORKSPACE NATIVO BASTA]
- Principal benefício: [...]
- Principal risco: [...]

## 1. Sumário Executivo
## 2. Estado Atual do Projeto
## 3. Problemas Identificados
## 4. Motivadores para Monorepo
## 5. Quando o Monorepo Não Traria Benefício
## 6. Avaliação do Melos
## 7. Workspace Dart/Flutter vs Melos
## 8. Arquitetura Proposta
## 9. Packages Propostos (com classificação de granularidade)
## 10. Mapa de Dependências
## 11. Impactos no Código Atual (Flutter/Dart)
## 12. Impactos Android
## 13. Impactos iOS
## 14. Impactos no CI/CD
## 15. Impactos nos Testes
## 16. Riscos
## 17. Estimativa de Esforço
## 18. Estratégia de Migração Incremental
## 19. Critérios de GO / NO-GO
## 20. Comparação de Cenários
## 21. Recomendação Final
## 22. Próximos Passos
```

O documento deve ser suficientemente detalhado para servir como documento técnico de tomada de decisão e planejamento — mas sem inflar seções com conteúdo genérico não relacionado ao projeto real.

---

# Regras importantes (recapitulando)

1. Não recomende monorepo apenas porque é uma prática popular.
2. Baseie todas as conclusões no código e estrutura realmente encontrados, citando arquivos/pastas.
3. Diferencie fatos de recomendações.
4. Identifique dívidas técnicas que não estão diretamente relacionadas ao monorepo, mas não as use como desculpa para propor refatoração ampla do projeto.
5. Priorize estratégia de baixo risco, considerando que o projeto precisa continuar entregando funcionalidades durante a migração e que outros desenvolvedores trabalham nele simultaneamente.
6. Inclua tempo de estabilização nas estimativas, não apenas o happy path.
7. Não implemente nenhuma alteração — análise é 100% read-only, do início ao fim.

---

# Saída esperada no terminal (além do arquivo)

```text
DECISÃO:
[SIM / NÃO / SIM, MAS NÃO AGORA / PARCIALMENTE]

ABORDAGEM RECOMENDADA:
[descrição]

MELOS É NECESSÁRIO?:
[SIM / NÃO / SÓ WORKSPACE NATIVO BASTA]

ESFORÇO PROVÁVEL:
[X dias úteis]

RISCO:
[BAIXO / MÉDIO / ALTO]

PRINCIPAL BENEFÍCIO:
[...]

PRINCIPAL RISCO:
[...]

PRIMEIRO PASSO RECOMENDADO:
[...]

RELATÓRIO:
MONOREPO_MELOS_ASSESSMENT.md
```

Não implemente nenhuma alteração após a análise.
