# watermark-tool — Documentação técnica

Conjunto de dois scripts Node.js sem dependências externas para desenvolvedores que querem registrar autoria em código-fonte: `watermark.js` aplica marcas d'água de copyright (cabeçalhos, token, módulos de assinatura, chunk oculto em PNG e arquivo `.copyright`) e `clean-ai-traces.js` faz o caminho oposto, removendo marcas do `watermark.js` e traços típicos de código gerado por IA. Estado: scripts funcionais e autocontidos, sem testes automatizados nem `package.json` na pasta; o `README.md` existente continua válido e esta documentação o consolida e detalha.

---

## 1. Visão geral e objetivo

O projeto resolve dois problemas complementares:

1. **Provar autoria** de um projeto multi-stack (Node.js, Flutter/Dart, Go, PHP, HTML/CSS/SCSS) inserindo, em camadas, identificadores derivados de um hash SHA-256 dos dados do autor (`author|email|projectName`).
2. **Higienizar** um projeto, retirando marcas do `watermark.js` e comentários/estilos/metadados que denunciam geração por IA.

O público é o próprio autor do repositório (uso individual, em linha de comando). Os dois scripts são independentes entre si: `clean-ai-traces.js` não lê o `CONFIG` do `watermark.js`; apenas reconhece o padrão `@wm:TOKEN` e os nomes dos módulos de assinatura que o primeiro gera.

## 2. Conteúdo da pasta

| Arquivo | Tipo | Para que serve |
|---|---|---|
| `watermark.js` | Script Node.js (CommonJS, ~590 linhas) | Aplica, verifica e remove marcas d'água de autoria. |
| `clean-ai-traces.js` | Script Node.js (CommonJS, ~390 linhas) | Remove traços de IA e marcas do `watermark.js` em arquivo ou diretório. |
| `README.md` | Documentação (Markdown, PT-BR) | Guia de uso original: instalação, configuração, o que é aplicado por linguagem, tabela de camadas, verificação de PNG e Git. Não alterado. |
| `DOCUMENTACAO.md` | Documentação | Este arquivo. |

## 3. watermark.js

### 3.1 Instalação e configuração

Copiar o arquivo para a **raiz do projeto alvo**. Editar o objeto `CONFIG` no topo:

| Campo | Significado | Observação |
|---|---|---|
| `author`, `email` | Dados de autoria | Entram no fingerprint, nos cabeçalhos e nos módulos. |
| `year` | Ano do copyright | Padrão `new Date().getFullYear()`. |
| `website` | Site do autor | Usado nos cabeçalhos; não entra no fingerprint. |
| `projectName` | Nome do projeto | Entra no fingerprint. |
| `backendPath` | Pasta Node.js (padrão `./backend`) | Varre `.js .ts .mjs .cjs`. |
| `frontendPath` | Pasta Flutter (padrão `./frontend`) | Varre apenas `lib/` por `.dart`. |
| `goPath` | Pasta Go (padrão `./go-service`) | Varre `.go`. |
| `phpPath` | Pasta PHP (padrão `./php-app`) | Varre `.php`. |
| `webPath` | Pasta web (padrão `./web`) | Varre `.html .htm .css .scss .sass`. |
| `skipDirs` | Diretórios ignorados | `node_modules, .git, .dart_tool, build, vendor, .pub-cache, coverage, dist, .next, out, cache`. |

Valores `""` ou `null` desativam a stack correspondente (as funções checam `if (!dir)`). Os caminhos são relativos ao diretório de onde o comando é executado.

**Atenção:** os valores padrão (`"Seu Nome"`, `email@exemplo.com`, `MeuProjeto`) são placeholders; rodar sem editá-los gera marcas com esses valores.

### 3.2 Uso (CLI)

```bash
node watermark.js            # aplica marcas
node watermark.js --verify   # confere quais arquivos têm a marca
node watermark.js --remove   # remove cabeçalhos (testes)
```

A lógica de entrada (fim do arquivo) é: `--verify` tem prioridade, depois `--remove`, senão aplica.

### 3.3 Fingerprint e token

```js
FINGERPRINT = sha256(`${author}|${email}|${projectName}`)   // 64 caracteres hex
TOKEN       = FINGERPRINT.substring(0, 16).toUpperCase()    // 16 caracteres
SIGNATURE_MARKER = `@wm:${TOKEN}`
```

O `SIGNATURE_MARKER` é o identificador usado para detectar arquivos já marcados (idempotência dos cabeçalhos) e para localizar blocos na remoção.

### 3.4 Funções

| Função | Parâmetros | O que faz |
|---|---|---|
| `jsHeader()`, `dartHeader()`, `goHeader()`, `phpHeader()`, `htmlHeader()`, `cssHeader()` | nenhum | Retornam o texto do cabeçalho de cada linguagem (comentário de bloco ou de linha), com copyright, autor/projeto/website, token e `@wm:`. |
| `jsSignatureModule()` | nenhum | Gera o conteúdo de `_copyright.js`: objeto congelado `_COPYRIGHT` com método `verify()` que recalcula o SHA-256 e compara com o fingerprint embutido. |
| `dartSignatureFile()` | nenhum | Gera `_copyright.dart`: classe `AppCopyright` com constantes e getter `isAuthentic` (checa que o fingerprint começa com o token em minúsculas e tem 64 caracteres). |
| `goSignatureFile(packageName)` | nome do pacote (padrão `main`) | Gera `copyright.go` com `var Copyright` (struct anônima) embutida no binário. |
| `phpSignatureFile()` | nenhum | Gera `_copyright.php`: classe `final AppCopyright` com `isAuthentic()` via `hash('sha256', ...)`. |
| `getAllFiles(dir, extensions)` | pasta, lista de extensões | Percorre recursivamente (ignorando `skipDirs`) e retorna os caminhos que terminam com uma das extensões; retorna `[]` se a pasta não existe. |
| `alreadyWatermarked(content)` | texto | `true` se contém o `SIGNATURE_MARKER`. |
| `addHeader(filePath, header)` | arquivo, texto | Insere o cabeçalho no topo, preservando shebang (`#!`); retorna `false` se já marcado. |
| `addPHPHeader(filePath)` | arquivo | Insere o bloco após `<?php`; se não houver a tag de abertura, prefixa `<?php`. |
| `addHTMLHeader(filePath)` | arquivo | Insere após `<!DOCTYPE ...>` se existir, senão no topo. |
| `removeHeader(filePath)` | arquivo | Remove, por regex, blocos `/** ... @wm: ... */`, `<!-- ... @wm: ... -->` e sequências de linhas `//` contendo `@wm:`. |
| `embedInPNG(filePath, message)` | PNG, texto | Valida a assinatura PNG, monta um chunk `tEXt` com keyword `Copyright`, calcula CRC32 próprio e insere o chunk logo após o IHDR (offset 33). |
| `readFromPNG(filePath)` | PNG | Lê todos os chunks `tEXt` e devolve `[{keyword, value}]`. Definida, porém não chamada pelo fluxo principal. |
| `processLang({label, dir, extensions, headerFn, addFn})` | objeto | Pipeline genérico por linguagem: lista arquivos, aplica `addFn` ou `addHeader(f, headerFn())`, loga e conta. |
| `generateSignatureFiles()` | nenhum | Cria os módulos de assinatura **apenas se ainda não existirem**; para Go detecta o pacote lendo `main.go`. |
| `generateCopyrightFile()` | nenhum | Grava `.copyright` (JSON) na raiz. |
| `applyWatermarks()` | nenhum | Orquestra tudo (ver 3.5). |
| `verifyWatermarks()` | nenhum | Lista arquivos com/sem marca e valida `.copyright`. |
| `removeWatermarks()` | nenhum | Aplica `removeHeader` em todos os arquivos de código das stacks configuradas. |
| `log(color, prefix, msg)` | cor, prefixo, mensagem | Log colorido via códigos ANSI. |

### 3.5 Fluxo de `applyWatermarks()`

1. Imprime autor, token e parte do fingerprint.
2. Processa, nesta ordem: Node.js, Flutter (`frontendPath/lib`), Go, PHP, HTML, CSS/SCSS/SASS.
3. Gera os módulos de assinatura (`generateSignatureFiles`).
4. Procura PNGs nos diretórios `frontend/assets`, `frontend/images`, `backend/public`, `web/images`, `web/assets`, `php/public` (conforme os caminhos configurados) e injeta o chunk `tEXt` com a mensagem `© ano autor | email | token:TOKEN`.
5. Gera `.copyright`.

### 3.6 O que é aplicado por linguagem

| Stack | Extensões | Posição do cabeçalho | Módulo gerado |
|---|---|---|---|
| Node.js | `.js .ts .mjs .cjs` | Topo (após shebang), bloco `/** */` | `backend/_copyright.js` |
| Flutter | `.dart` | Topo, linhas `//` | `frontend/lib/_copyright.dart` |
| Go | `.go` | Antes do `package`, linhas `//` | `go-service/copyright.go` |
| PHP | `.php` | Após `<?php` | `php-app/_copyright.php` |
| HTML | `.html .htm` | Após `<!DOCTYPE>` ou topo | nenhum |
| CSS/SCSS/SASS | `.css .scss .sass` | Topo, bloco `/** */` | nenhum |
| PNG | `.png` | Chunk `tEXt` (keyword `Copyright`) | nenhum |

Os exemplos literais de cabeçalho estão no `README.md` (seções por linguagem). Os cabeçalhos reais produzidos pelo código incluem também as linhas `@author`/`@project`/`@website` (JS/PHP) ou `Projeto`/`Website` (Dart/Go/HTML/CSS), que o README abrevia nos exemplos.

### 3.7 Arquivo `.copyright`

JSON na raiz com `author`, `email`, `project`, `year`, `website`, `token`, `fingerprint`, `createdAt` (ISO) e `proof = sha256(FINGERPRINT + TOKEN + email)`. É sobrescrito a cada execução (o `createdAt` muda).

### 3.7.1 Camadas de proteção (resumo do README)

| # | Técnica | Dificuldade de remover (segundo o README) |
|---|---|---|
| 1 | Cabeçalho em comentário | Fácil |
| 2 | Token único `@wm:` | Média |
| 3 | Módulo/classe de assinatura | Difícil |
| 4 | Fingerprint SHA-256 verificável | Difícil |
| 5 | Chunk `tEXt` oculto em PNG | Muito difícil |
| 6 | `.copyright` com proof hash | Verificável |

As classificações de dificuldade são do README; são avaliações do autor, não medidas pelo código.

### 3.8 Verificação

- `--verify` confere cada arquivo de código (JS, Dart, Go, PHP, Web) pela presença do `@wm:TOKEN` e valida o `.copyright` comparando `fingerprint` e `token` com os calculados a partir do `CONFIG` atual.
- PNGs **não** são verificados pelo `--verify`. O README traz um script avulso (`verify-png.js`) que percorre os chunks e imprime os `tEXt`; ele não existe como arquivo na pasta.

## 4. clean-ai-traces.js

### 4.1 Uso

```bash
node clean-ai-traces.js <arquivo-ou-diretorio> [opções]
```

| Opção | Efeito |
|---|---|
| `--dry-run` | Lista o que seria alterado sem escrever. |
| `--no-comments` | Mantém comentários de IA e "óbvios". |
| `--no-metadata` | Mantém menções em `package.json`/README/`.md`. |
| `--no-style` | Mantém emojis e separadores decorativos. |
| `--no-watermark` | Mantém marcas do `watermark.js` e os módulos de assinatura. |
| `--ext=.js,.ts` | Restringe as extensões (só se aplica quando o alvo é diretório). |

O alvo é o primeiro argumento que não começa com `--`. Sem alvo ou com caminho inexistente, imprime erro e sai com código 1.

### 4.2 Pipeline por arquivo (`processFile`)

Ordem de execução, cada etapa condicionada à sua flag:

1. **Módulos de assinatura:** se o arquivo se chama `_copyright.js`, `_copyright.dart`, `_copyright.php` ou `copyright.go`, é **apagado** (`fs.rmSync`) e o processamento termina.
2. **Marca d'água** (`stripWatermark`): remove blocos `/** ... @wm:... */`, `<!-- ... @wm:... -->`, blocos de linhas `//`/`#` contendo o token e qualquer linha restante com `@wm:`.
3. **Comentários** (`stripAIBlocks` e `stripAIComments`): remove blocos `/* */` e `<!-- -->` inteiros que contenham frases de IA; depois, linha a linha, remove comentários que casem com os padrões de IA ou com o padrão "óbvio".
4. **Estilo** (`stripStyleNoise`): remove emojis (faixas Unicode amplas), linhas só com separadores decorativos (8 ou mais repetições de `─ ═ = * ~ _ -` etc.) e colapsa 3+ quebras de linha em 2.
5. **Metadados** (`stripMetadata`): em `package.json`, apaga os campos `description`, `author`, `generator`, `aiGenerated`, `_generatedBy` quando o texto casa com padrões de IA e filtra `keywords`; em arquivos `.md`, remove linhas que casem com padrões de IA e imagens/badges cujo link cita claude/chatgpt/copilot/openai/anthropic.

### 4.3 Padrões usados

| Constante | Conteúdo resumido |
|---|---|
| `AI_PHRASE_PATTERNS` | "generated by/gerado por/com" + IA/Claude/ChatGPT/etc., "AI-generated", "This code was generated by", linhas iniciadas por `Note:`/`Important:`/`Nota:`/`Importante:`, "as an AI", "powered by", e as palavras isoladas claude, chatgpt, copilot, openai, anthropic, gpt-N, llm. |
| `OBVIOUS_COMMENT_PATTERNS` | Comentário que começa com verbo genérico (cria/create(s), inicializa/initialize(s), define(s), retorna/returns, chama/calls) seguido de artigo e palavra. |
| `DECORATIVE_SEPARATOR` | Linha com 8+ símbolos repetidos, opcionalmente precedida de `//`, `#`, `*` ou `<!--`. |
| `SUPPORTED_EXT` | `.js .ts .jsx .tsx .mjs .cjs .dart .go .php .html .htm .css .scss .sass .json .md`. |
| `METADATA_FILES` | Conjunto declarado (`package.json`, `composer.json`, `pubspec.yaml`, `go.mod`, `readme.md`), mas não consultado pelo código. |

### 4.4 Funções

| Função | O que faz |
|---|---|
| `collectFiles(target)` | Retorna o arquivo único ou percorre o diretório filtrando por extensão e `SKIP_DIRS`. |
| `stripWatermark(content)` | Retorna `{content, changed}` sem as marcas `@wm:`. |
| `isSignatureFile(filePath)` | Identifica os módulos `_copyright.*`/`copyright.go` pelo nome. |
| `stripAIComments(content, ext)` | Remove linhas de comentário que casam com os padrões (o parâmetro `ext` não é usado). |
| `isCommentLine(line)` / `commentText(line)` | Detectam linhas começando com `//`, `#`, `*`, `/*`, `<!--` e extraem o texto sem marcador. |
| `stripAIBlocks(content)` | Remove blocos `/* */` e `<!-- -->` que contenham frases de IA. |
| `stripStyleNoise(content)` | Emojis, separadores e linhas em branco excedentes. |
| `stripMetadata(filePath, content)` | Limpeza de `package.json` e `.md`. |
| `processFile(filePath)` | Executa o pipeline e grava (salvo `--dry-run`). |
| `main()` | Coleta arquivos, processa e imprime `N/M arquivo(s) alterado(s)`. |

## 5. Arquitetura e tecnologias

- **Stack:** Node.js puro (CommonJS), usando apenas `fs`, `path` e `crypto`. Sem `package.json`, sem dependências, sem build. Versão mínima de Node não declarada.
- **Estrutura:** cada script é um arquivo único, com seções separadas por banners de comentário (configuração, templates, utilitários, processadores, entry point).
- **Persistência:** os scripts **reescrevem arquivos no lugar** (`fs.writeFileSync`); não há backup. Recomenda-se rodar em repositório Git limpo (inferido).
- **Esteganografia PNG:** implementação própria de CRC32 e inserção de chunk `tEXt` sem decodificar a imagem.

## 6. Design / identidade visual

Não se aplica (ferramenta de linha de comando). A única "interface" é o log colorido ANSI (vermelho, verde, amarelo, ciano, esmaecido) com prefixos como `✓`, `✗`, `→`, `~`.

## 7. Como executar

```bash
# 1. Copiar watermark.js para a raiz do projeto alvo e editar CONFIG
# 2. Aplicar
node watermark.js
# 3. Conferir
node watermark.js --verify
# 4. (opcional) Limpar traços de IA, simulando antes
node clean-ai-traces.js ./meu-projeto --dry-run
node clean-ai-traces.js ./meu-projeto
```

Complemento recomendado pelo README: commits assinados com GPG (`git config --global commit.gpgsign true`, `git commit -S`) para formar uma linha do tempo verificável de autoria.

## 8. Roadmap, pendências e próximos passos

Nenhum roadmap está registrado nos arquivos. Sugestões derivadas das lacunas abaixo (inferido): corrigir a idempotência do PNG, incluir PNG no `--verify`, testes automatizados, `package.json` com versão mínima de Node e flags `--help`.

## 9. Lacunas e inconsistências

Observadas na leitura do código em relação ao README:

1. **PNG não é idempotente:** `embedInPNG` insere um novo chunk `tEXt` a cada execução, sem checar se já existe; rodar `node watermark.js` várias vezes duplica o chunk.
2. **Diretórios de PNG:** o README diz "`assets/`, `images/`, `public/` dentro de cada path configurado", mas o código só varre `frontend/assets`, `frontend/images`, `backend/public`, `web/images`, `web/assets` e `php/public`; `goPath` não entra, e `web/public`/`backend/assets` não são varridos.
3. **`--remove` não desfaz tudo:** só retira cabeçalhos de texto; não remove os módulos de assinatura gerados, o `.copyright` nem os chunks PNG.
4. **`--verify` ignora PNGs** e os módulos de assinatura não são verificados de forma separada (eles contêm o marcador na primeira linha, então entram na contagem do código).
5. **Módulos de assinatura não são sobrescritos** se já existem (`write` retorna cedo): mudar o `CONFIG` não atualiza `_copyright.*`, ficando inconsistente com o `.copyright`.
6. **README versus código:** os exemplos de cabeçalho do README omitem linhas (`@author`, `@project`, `@website`, `Projeto`, `Website`) que o código gera; a árvore de pastas do README mostra `web/` com `.html/.css/.scss`, mas `.sass` também é processado.
7. **`verify-png.js`** é citado no README como exemplo, mas não existe na pasta; `readFromPNG` existe em `watermark.js` sem uso.
8. **`--dry-run` do limpador não é totalmente seco para o log dos módulos de assinatura:** o arquivo não é apagado, porém a mensagem "módulo de assinatura removido" é impressa mesmo assim.
9. **Risco de remoção excessiva no limpador:** as palavras `claude`, `llm`, `copilot`, `note:` etc. removem **a linha inteira** de comentário (ou de qualquer linha em arquivos `.md`); em `.md`, linhas que começam com `#` (títulos) e `*` são tratadas por `isCommentLine`, e `stripAIComments` roda em todas as extensões, inclusive `.json` e `.md`. O padrão "óbvio" também pode apagar comentários legítimos que comecem com "Define ...", "Retorna ...". O README afirma que comentários com contexto real são preservados, o que é uma intenção heurística, não garantida.
10. **Falso positivo de metadados:** o limpador filtra linhas de `.md` com a palavra "claude"/"llm" em qualquer contexto, o que inclui este tipo de documentação técnica (inferido).
11. **`--ext=` em arquivo único:** a opção só vale para varredura de diretório; se o alvo for arquivo, é processado independentemente da extensão.
12. **Escopo declarado:** a descrição do README fala em "Flutter (contém lib/)", mas `frontendPath` por padrão já assume `lib/` dentro dele; apontar diretamente para `lib` quebraria o caminho (inferido).
13. Variável `CONFIG.website` não entra no fingerprint, então mudar o site não invalida a prova.

## 10. Fontes

- `C:\Projetos\mine\guides\projects\watermark-tool\README.md`
- `C:\Projetos\mine\guides\projects\watermark-tool\watermark.js`
- `C:\Projetos\mine\guides\projects\watermark-tool\clean-ai-traces.js`
