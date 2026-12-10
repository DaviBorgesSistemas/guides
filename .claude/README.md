# Agentes, skills e scripts

Guia de uso do que existe para automatizar o trabalho neste repositório: **agentes** e **skills** (ficam em `.claude/` e são usados pelo Claude Code) e **scripts** (ficam em `scripts/` e rodam no terminal, com Node.js).

- [Qual usar? (resumo rápido)](#qual-usar-resumo-rápido)
- [Conceitos](#conceitos)
- [Agentes](#agentes)
- [Skills](#skills)
- [Scripts](#scripts)
- [Receitas: como combinar](#receitas-como-combinar)
- [Como criar ou alterar um agente ou skill](#como-criar-ou-alterar-um-agente-ou-skill)
- [Pendências conhecidas](#pendências-conhecidas)

---

## Qual usar? (resumo rápido)

| Eu quero... | Use | Tipo |
|---|---|---|
| Implementar ou revisar API, banco, servidor | `dev-senior-backend` | agente |
| Implementar ou revisar tela web, HTML, CSS, componente | `dev-senior-frontend` | agente |
| Implementar ou revisar app Flutter (NFC, BLE, offline) | `dev-senior-flutter` | agente |
| Escrever ou reescrever um capítulo de livro/guia | `escritor-capitulo` | agente |
| Revisar capítulos antes de gerar o PDF | `revisor-guias` | agente |
| Aplicar as correções objetivas de uma revisão | `/aplicar-revisao` | skill |
| Ver se os `.md` têm link quebrado, buraco de numeração etc. | `/conferir-repo` | skill |
| Mudar CSS/tema de um protótipo e propagar ao storybook/design-system | `/prototipo-mudanca` | skill |
| Documentar um app novo a partir do template | `/novo-projeto-doc` | skill |
| Criar um livro novo (PDF) | `/novo-livro` | skill |
| Gerar prompt do Google Stitch no estilo de referência | `/gerar-prompt-stitch` | skill |
| Entender a estrutura de um repositório | `/avaliar-projeto` | skill |
| Gerar o PDF, EPUB ou HTML de um livro | `node scripts/gtw livros <livro>` | script |

---

## Conceitos

| | O que é | Como o Claude usa | Quando escolher |
|---|---|---|---|
| **Agente** | Um "especialista" com instruções próprias e conjunto de ferramentas limitado. Roda em **contexto separado** e devolve só o resultado final. | Você pede, ou o Claude delega sozinho quando a descrição do agente combina com a tarefa. | Tarefa grande ou que gera muito texto intermediário (revisar 20 capítulos, implementar uma feature), ou quando você quer uma opinião independente. |
| **Skill** | Uma receita em passos que o Claude segue **na própria conversa**. | Você chama com `/nome` ou o Claude a carrega sozinho quando o pedido combina com a descrição. | Processo que se repete e tem passos fixos (conferir, gerar, registrar). |
| **Script** | Programa Node.js que faz o trabalho de verdade (gera PDF, valida arquivos, gera massa). | Você roda no terminal; os agentes e skills também chamam. | Quando o resultado é um arquivo ou uma checagem determinística, sem julgamento. |

Regra prática: **script faz, skill conduz, agente executa tarefas grandes**. Várias skills deste repo apenas chamam um script e interpretam a saída.

### Como chamar

**Skill**: digite `/` e o nome.

```
/conferir-repo
/conferir-repo guides/flutter
/novo-livro docker
```

O texto depois do nome é o argumento. Algumas skills **só rodam quando você chama** (o Claude não as dispara sozinho), porque mexem na sua fila de projetos ou no conteúdo dos capítulos: `/novo-livro`, `/novo-projeto-doc`, `/aplicar-revisao`.

**Agente**: peça pelo nome em linguagem natural, ou deixe o Claude escolher.

```
Use o agente revisor-guias nos capítulos 1 a 3 do livro-ia-pratico
Peça ao dev-senior-flutter para implementar a tela de login
```

Para ver a lista ou criar/editar agentes, use `/agents`.

> Agentes e skills novos só aparecem **depois de reiniciar a sessão** do Claude Code.

---

## Agentes

Ficam em `.claude/agents/<nome>.md`. Todos usam o mesmo modelo da sessão (`model: inherit`).

### Os dev-seniors (`dev-senior-backend`, `dev-senior-frontend`, `dev-senior-flutter`)

**Para que servem:** escrever ou revisar código com a filosofia do repo: *menor mudança correta*, sem boilerplate, sem abstração prematura, sem código morto, sem mexer fora do escopo.

| Agente | Use para | Cuidados específicos |
|---|---|---|
| `dev-senior-backend` | Endpoints, modelagem de dados, queries, filas, concorrência, autenticação | Autorização no servidor (IDOR), idempotência, N+1, segredos, injeção, migrações seguras |
| `dev-senior-frontend` | Telas web, HTML/CSS/JS de protótipo, componentes, estado, formulários | Estados de UI (carregando/vazio/erro), acessibilidade, tokens de design, XSS; avisa se a mesma regra de CSS existe em outros arquivos |
| `dev-senior-flutter` | TaskFlow, Tagfit, Evolift, Folio e demais apps Flutter | `const`, `mounted` após `await`, `dispose`, permissões de NFC/BLE, persistência offline, `flutter analyze/test` |

**Como usar:** descreva o resultado que você quer, não o código.

```
Use o dev-senior-backend: criar o endpoint POST /vistorias com validação e testes
Use o dev-senior-frontend: o botão de salvar do protótipo não tem estado de erro
```

**O que esperar de volta:** o que mudou (arquivos), **como foi verificado** (comando e resultado) e pendências fora do escopo que ele notou, sem ter mexido nelas. Se ele não conseguiu rodar testes ou abrir a tela, ele diz isso.

**Quando não usar:** para texto de livros e guias (use `escritor-capitulo`), e entre si: web → frontend, servidor → backend, app Flutter → flutter.

### `escritor-capitulo`

**Para que serve:** escrever ou reescrever capítulos no formato dos livros do repo, em português do Brasil, para quem já programa. Segue o ritmo fixo:

1. O que vamos fazer
2. Faça
3. Por que funciona
4. Quebre de propósito
5. Desafios
6. Checklist

**Como funciona:** antes de escrever ele lê o plano do livro e dois capítulos vizinhos, e consulta `scripts/book-pdf/livros/<livro>.mjs` para saber onde o capítulo se encaixa. O código do capítulo vive em `lab/` (quando existir) e **ele roda o que escreve**. O que não conseguiu testar vai marcado como "não testado".

```
Use o escritor-capitulo: capítulo 5 do livro-ia-pratico sobre o loop do agente
Use o escritor-capitulo: adapte guides/docker/networking.md para o formato de capítulo
```

**Depois dele:** chame o `revisor-guias`.

### `revisor-guias`

**Para que serve:** revisão técnica e editorial. **Só lê e relata, não edita nada** (as ferramentas dele não incluem edição).

**O que confere:**

1. Correção técnica (versões, flags, comandos)
2. Código e comandos executáveis, e diferenças Windows/Linux
3. Didática (conceito usado antes de ser explicado, exercício coerente com o texto)
4. Consistência de termos, estrutura e numeração
5. Mecânica do repo (roda o `check-guides`)
6. Identidade visual do livro (paleta, ícones, SVGs remetem ao assunto)

```
Use o revisor-guias em guides/flutter/capitulos
Use o revisor-guias nos capítulos 1 a 3 do livro-ia-pratico
```

**O que esperar de volta:** um relatório com achados `arquivo:linha`, separados em *Bloqueantes*, *Melhorias* e *Nits*, mais a saída resumida do `check-guides` e o que está bom. Fatos de que ele não tem certeza vêm marcados como "verificar" — confirme antes de corrigir.

**Dica:** quanto menor o escopo, melhor o relatório. Revise por capítulo ou por parte, não o livro inteiro de uma vez.

---

## Skills

Ficam em `.claude/skills/<nome>/SKILL.md`.

### `/conferir-repo`

**Para que serve:** validar os `.md` do repo (links, âncoras, imagens órfãs, numeração, cercas de código, árvore do README) e dizer **o que importa**. A ferramenta por baixo é o `check-guides` e, sozinha, ela só lista avisos; a skill separa erro real de artefato (ex.: pastas `fonte/` e `lab/` de um livro, que não são "guia") e agrupa por causa.

```
/conferir-repo
/conferir-repo guides/livro-ia-pratico
```

**Resultado:** total de problemas, quantos reais e quantos provavelmente artefato, e um plano por grupo. **Não corrige nada**; ela diagnostica. Rode antes de gerar um PDF.

### `/prototipo-mudanca`

**Para que serve:** mudar CSS, componente ou tema de um protótipo HTML (como o NFC Lab) sem esquecer os derivados. O **storybook** tem cópia própria do CSS e não recebe a mudança sozinho; o **design-system** só reflete tokens.

**O que ela faz:** edita só a fonte → procura a regra alterada no storybook e no design-system → regenera localmente → confere uma tela → relata o impacto nos dois.

```
/prototipo-mudanca trocar o raio dos cards do tema Radiance para 16px
```

**Limite fixo:** **nunca faz deploy**. O deploy no Firebase substitui o site inteiro e só acontece quando você pedir.

**Requisito:** Playwright para storybook, design-system e prints (`cd scripts && npm install && npx playwright install chromium`).

### `/novo-livro`

**Para que serve:** criar a definição de um livro novo em `scripts/book-pdf/livros/<nome>.mjs` e deixá-lo gerando PDF.

**O que ela faz:** pergunta tema e fonte → escolhe **paleta, capa e motivo de cada parte ligados ao assunto** (regra do repo: Docker → azul e contêineres; Flutter → azul/ciano e widgets) → cria o arquivo copiando o livro mais próximo → valida os `.md` → gera → confere qualidade (`qa/overflow`, `qa/render`) → registra no README.

```
/novo-livro um livro de Go a partir de roadmaps/golang.md
```

Só roda quando você chama. Não commita nem publica o PDF.

### `/aplicar-revisao`

**Para que serve:** pegar o relatório do `revisor-guias` e **aplicar só as correções objetivas** (comando que falha no PowerShell, contagem errada, `cd` faltando, nome de flag errado). O que é decisão editorial, ou fato que o revisor marcou "verificar", vai para uma lista de perguntas a você.

**Fluxo:** mostra a triagem (aplicar / perguntar / ignorar) → edita com mudanças mínimas, preservando a voz do autor → mantém o código do capítulo e o de `lab/` idênticos → roda o `check` e compara com o antes.

```
/aplicar-revisao        (logo depois de um relatório do revisor-guias)
```

Só roda quando você chama.

### `/novo-projeto-doc`

**Para que serve:** documentar um app novo a partir de `projects/TEMPLATE.md` (que tem dezenas de variáveis `{{...}}`).

**O que ela faz:** faz poucas perguntas por vez (stack, banco, autenticação, alternativas descartadas) → cria `projects/projects-docs/<nome>/` com o documento sem nenhum `{{...}}` → propõe a posição em `ORDEM-PROJETOS.md` e **pede confirmação antes de gravar**, porque isso reordena a sua fila.

```
/novo-projeto-doc app de controle de estoque de bar
```

O que você não decidir fica como "a definir"; ela não inventa decisão técnica. Só roda quando você chama.

### `/gerar-prompt-stitch`

**Para que serve:** gerar prompts em **inglês** para o Google Stitch (um *Design System* para colar primeiro e um prompt por tela), com o estilo visual vindo das imagens em `.claude/estilo-referencia/`.

**Regra central:** as imagens são referência de **estilo** (paleta, tipografia, ícones, densidade, cantos, tom), nunca de **conteúdo**. Nomes, textos e layouts delas não vazam para o prompt. Ela lê até 6 imagens variadas e segue o formato de `projects/projects-docs/tagfit/STITCH-PROMPTS.md`.

```
/gerar-prompt-stitch tela de login e home de um app de finanças pessoais
```

Entrega cada prompt em bloco de código. Só salva em arquivo se você pedir.

### `/avaliar-projeto`

**Para que serve:** diagnóstico de um repositório que você acabou de abrir: tipo (código ou conteúdo), stack, estrutura, convenções, documentação, agentes/skills existentes, estado do git, lacunas.

**Resultado:** grava `.claude/projetos/<nome-da-pasta>/CLAUDE.md` (sobrescreve a cada execução) e mostra um resumo. Faz leitura apenas e não roda instalação nem build.

---

## Scripts

Ficam em `scripts/`. Requisito geral: **Node.js 18+**. Cada pasta tem o seu README com todas as opções; aqui está o essencial.

### O gateway `gtw`: um comando para tudo

```bash
node scripts/gtw                      # lista as ferramentas (e pergunta qual rodar, em terminal)
node scripts/gtw <ferramenta> [args]  # roda uma ferramenta
node scripts/gtw <ferramenta> --help-gateway   # exemplos de uso da ferramenta
```

(Se você já está dentro de `scripts/`, use `node gtw ...`.)

| Comando | Para que serve | Exemplo |
|---|---|---|
| `check` | Valida os `.md`: links, âncoras, imagens órfãs, numeração, cercas, README raiz | `node scripts/gtw check guides/flutter` |
| `livros` | Gera PDF (e HTML/EPUB) dos livros | `node scripts/gtw livros flutter` |
| `proto` | Temas, storybook, design system e prints de protótipos HTML | `node scripts/gtw proto temas list` |
| `analise` | Análise arquitetural de um projeto com o Claude Code (**gasta créditos**) | `node scripts/gtw analise` |
| `imagens` | Baixa imagens do Pinterest e do DeviantArt | `node scripts/gtw imagens` |
| `duplicadas` | Acha e move imagens duplicadas ou parecidas para `_duplicadas` | `node scripts/gtw duplicadas` |
| `placeholder` | Baixa imagens aleatórias de placeholder | `node scripts/gtw placeholder` |
| `massa` | Gera massa de teste pt-BR: txt, csv, pdf, xlsx, docx, jpg, png | `node scripts/gtw massa` |
| `marca` / `limpar` | Marca d'água / remoção de marcas de IA em arquivos | `node scripts/gtw marca` |

`check`, `analise`, `imagens`, `duplicadas`, `placeholder`, `massa`, `marca` e `limpar` rodam **na pasta onde você chamou** (caminhos relativos funcionam). `livros` e `proto` rodam dentro da pasta da própria ferramenta.

### `check` — validar os guias

```bash
node scripts/gtw check                  # tudo que é erro de verdade
node scripts/gtw check guides/flutter   # só uma pasta
node scripts/gtw check --only=links     # só um tipo de checagem
node scripts/gtw check --pedantic       # inclui estilo (H1 único, bloco sem linguagem)
node scripts/gtw check --strict         # sai com erro se houver problema (para CI)
```

| Checagem | O que acusa |
|---|---|
| `links` | link relativo para arquivo ou âncora `#título` que não existe |
| `orphans` | imagem que nenhum `.md` referencia |
| `gaps` | buraco na numeração `NN-` dentro de uma pasta |
| `fences` | cerca de código nunca fechada |
| `readme` | arquivo que falta na árvore do `README.md` raiz, ou nome na árvore sem arquivo |
| `h1` | (só com `--pedantic`) arquivo sem exatamente um H1 |

> Pastas de insumo de livro (como `fonte/` e `lab/`) costumam aparecer em `readme`/`orphans`. É para isso que existe a skill `/conferir-repo`.

### `livros` — gerar PDF, HTML ou EPUB

```bash
cd scripts/book-pdf && npm install      # só na primeira vez
node scripts/gtw livros flutter          # PDF de um livro
node scripts/gtw livros all              # todos (resumo de páginas, tamanho, tempo)
node scripts/gtw livros flutter --html   # HTML único e autônomo (sem Chrome)
node scripts/gtw livros flutter --epub   # EPUB 3 (sem Chrome)
```

Livros: `flutter`, `docker`, `backend`, `livro-ia-pratico`, `roadmaps`, `impressao-3d` (há também `nodejs.mjs` em `livros/`). Saída em `scripts/book-pdf/out/pdf/`. PDF precisa de **Chrome** (`CHROME_PATH` para outro caminho) e, para numerar o sumário, de `pdftotext` (o Git for Windows já traz).

Conferência de qualidade depois de gerar (a partir de `scripts/book-pdf/`):

```bash
node qa/overflow.mjs flutter                      # tabelas/códigos/imagens mais largos que a página
node qa/render.mjs out/pdf/<livro>.pdf 1 12 40    # salva páginas como PNG em out/prev/
node qa/find.mjs out/pdf/<livro>.pdf "Docker Hub" # em que páginas um texto aparece
```

### `proto` — protótipos HTML

| Comando | Faz |
|---|---|
| `proto temas list` | Lista os temas disponíveis |
| `proto temas build <arq> [--themes a,b] [--out pasta]` | Refaz um `.html` ou `.md` em todos (ou alguns) os temas |
| `proto storybook <app.html>` | Storybook de componentes |
| `proto design-system <app.html>` | Página de tokens (cores, tipografia, raios...) |
| `proto prints [app.html] [saida]` | Um PNG por tela |
| `proto tudo <app.html>` | Tudo acima, para cada tema, em `out/<tema>/` |

`temas` não precisa de nada além do Node. Os outros precisam de Playwright (`cd scripts && npm install && npx playwright install chromium`). O HTML precisa usar os tokens do tema (`--primary`, `--surface`...) ou ter um *adapter* — veja `scripts/prototipo/README.md`.

### Demais ferramentas

- **`massa`**: dados falsos em pt-BR (útil para testar importação, relatórios, uploads).
- **`duplicadas`**: varre uma pasta de imagens e move idênticas/parecidas para `_duplicadas` (parecidas pedem `sharp`).
- **`analise`**: roda a análise arquitetural com o Claude Code usando `prompts/PROMPT_ANALISE_ARQUITETURAL.md`; **consome créditos**, confirme antes.

---

## Receitas: como combinar

**Escrever e publicar um capítulo**

1. `escritor-capitulo` escreve e testa o código.
2. `revisor-guias` revisa e devolve o relatório.
3. `/aplicar-revisao` aplica o que é objetivo; você decide o resto.
4. `/conferir-repo` garante que não quebrou link nem README.
5. `node scripts/gtw livros <livro>` gera o PDF.

**Criar um livro novo**

1. `/novo-livro` (define paleta e motivos pelo assunto).
2. `escritor-capitulo` para cada capítulo que faltar.
3. Mesmo ciclo de revisão acima, por parte do livro.

**Ajustar um protótipo**

1. `/prototipo-mudanca` edita a fonte, confere storybook e design-system e regenera.
2. Você olha o resultado.
3. **Só então** você pede o deploy; ele não é automático.

**Começar um app novo**

1. `/novo-projeto-doc` documenta e propõe a posição na fila.
2. `/gerar-prompt-stitch` gera o Design System e as telas para o Stitch.
3. `dev-senior-flutter` (ou frontend/backend) implementa.

---

## Como criar ou alterar um agente ou skill

**Agente**: arquivo `.claude/agents/<nome>.md`.

```markdown
---
name: meu-agente
description: Quando usar, em uma ou duas frases, com palavras que você usaria no pedido. Diga também quando NÃO usar.
tools: Read, Glob, Grep          # só o necessário; sem Edit/Write = somente leitura
model: inherit
---

Instruções: quem ele é, o que confere, como trabalha, formato da resposta.
```

**Skill**: arquivo `.claude/skills/<nome>/SKILL.md`.

```markdown
---
name: minha-skill
description: O que faz e quando usar (é o que faz o Claude escolhê-la sozinho).
disable-model-invocation: true   # opcional: só roda se VOCÊ digitar /minha-skill
allowed-tools: Read, Bash(git status:*)   # opcional
---

Passos numerados. Termine sempre com o que reportar e o que NÃO fazer.
```

Boas práticas usadas aqui:

- **A `description` decide tudo**: é ela que o Claude lê para escolher. Escreva com os termos do seu pedido e inclua "não use para...".
- **Dê só as ferramentas necessárias.** Revisor sem `Edit` não consegue estragar nada.
- **Skill que muda arquivos importantes ou sua fila** → `disable-model-invocation: true`.
- **Não escreva caminhos de memória**: se o repo foi reorganizado, mande a skill *procurar* (`Glob`/`Grep`) em vez de fixar o caminho.
- **Termine com limites explícitos**: "não faz deploy", "não commita", "não instala dependência".
- Reinicie a sessão para ver agentes e skills novos.

---

## Pendências conhecidas

- **Local do NFC Lab:** `scripts/gtw` cita `projects/nfc/prototypes/...` e o README de `scripts/prototipo` cita `../../../DeviceHub/docs/prototypes/nfc-lab.html`; nenhuma dessas pastas existe neste repo. A skill `/prototipo-mudanca` procura o arquivo em vez de assumir caminho, mas os exemplos dos READMEs precisam ser atualizados.
- **Pastas de insumo nos avisos do `check`:** `livro-ia-pratico/livro/fonte`, `livro/lab` e `LEIA-ME.md` aparecem como fora da árvore do README raiz (39 avisos). Falta decidir se entram na árvore ou se o `check-guides` passa a ignorá-las.
- **Não há `CLAUDE.md` na raiz**, e os agentes `dev-senior-*` o consultam. Convenções do repo ficam só na memória do Claude.
- **`.claude/settings.json`** tem permissões que parecem obsoletas (caminhos `/mnt/c/...` e `curl` pontuais).
