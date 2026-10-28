# Scripts em Projetos Flutter – Guia de Referência

## Índice

- [1. O problema que os scripts resolvem](#1-o-problema-que-os-scripts-resolvem)
- [2. rps vs. Melos: não são a mesma coisa](#2-rps-vs-melos-não-são-a-mesma-coisa)
- [3. Por que usar o pubspec.yaml](#3-por-que-usar-o-pubspecyaml)
- [4. Ferramentas disponíveis](#4-ferramentas-disponíveis)
- [5. Instalando e configurando o rps](#5-instalando-e-configurando-o-rps)
- [6. Scripts comuns em projetos Flutter](#6-scripts-comuns-em-projetos-flutter)
- [7. Scripts hierárquicos](#7-scripts-hierárquicos)
- [8. Scripts para qualquer comando do sistema](#8-scripts-para-qualquer-comando-do-sistema)
- [9. Comparação de abordagens](#9-comparação-de-abordagens)
- [10. Quando não usar scripts](#10-quando-não-usar-scripts)
- [11. Projeto: Kit de scripts do projeto](#11-projeto-kit-de-scripts-do-projeto)

---

## 1. O problema que os scripts resolvem

Flutter não possui um sistema nativo de scripts como o `npm run` do Node.js. Isso resulta em comandos longos, difíceis de lembrar e propensos a erros de digitação:

```bash
# Sem scripts
flutter pub run build_runner build --delete-conflicting-outputs
flutter build apk --flavor dev -t lib/main_dev.dart
```

Com scripts, esses comandos viram aliases curtos e autoexplicativos:

```bash
# Com scripts
rps gen
rps build dev
```

Scripts são **apelidos organizados para comandos de terminal**. Eles representam intenção, não só execução — `rps gen` comunica "atualize o código gerado", não apenas "execute esse comando específico".

---

## 2. rps vs. Melos: não são a mesma coisa

Os dois usam a mesma sintaxe superficial — uma chave `scripts:` no `pubspec.yaml` e um comando de terminal que roda um alias curto — e por isso é fácil achar que são intercambiáveis. Não são. Eles resolvem problemas diferentes e existem em escopos diferentes:

| | **rps** | **Melos** |
|---|---|---|
| **Problema que resolve** | "Comandos Flutter são longos e difíceis de lembrar" | "Tenho vários packages Dart/Flutter num monorepo e preciso gerenciá-los juntos" |
| **Escopo** | Um único projeto/app | Múltiplos packages (`apps/`, `packages/`) |
| **Onde declara scripts** | `scripts:` na raiz do `pubspec.yaml` | `melos.scripts:` na raiz do `pubspec.yaml` do workspace |
| **O que o comando faz** | Roda o comando associado, no projeto atual | Roda o comando em **cada package** do workspace (via `melos exec`), com filtros por nome/dependência/diretório |
| **Recursos extras** | Nenhum além do alias | Bootstrap de dependências entre packages, versionamento semântico automático (Conventional Commits), publicação em lote no pub.dev |
| **Precisa de monorepo?** | Não — é o caso comum, um app só | Sim — sem múltiplos packages, não há motivo para usar |

Resumindo a diferença com uma analogia: `rps` é um **atalho de teclado** para comandos que você digitaria de qualquer forma. `melos` é uma **ferramenta de orquestração de monorepo** que, como parte do seu trabalho, também oferece um sistema de scripts — só que esses scripts rodam *por cima de vários packages*, não em um projeto isolado.

Na prática:
- App único, sem packages separados → **rps** (ver [seção 5](#5-instalando-e-configurando-o-rps) em diante)
- Design system, `api_client`, `utils` como packages separados do app → **Melos** (ver [09-melos.md](09-melos.md)) — e dentro do Melos você pode inclusive ter scripts equivalentes aos do `rps` (`melos run gen`, `melos run test`), só que aplicados a todos os packages de uma vez
- Alguns times usam os dois: `rps` dentro de cada package individual para comandos locais, e `melos` na raiz para orquestrar todos os packages juntos — não são mutuamente exclusivos, mas resolvem camadas diferentes do problema

---

## 3. Por que usar o pubspec.yaml

O `pubspec.yaml` já é o centro do projeto Flutter: é versionado no git, compartilhado pelo time e conhecido por qualquer desenvolvedor Flutter. Centralizar scripts nele mantém tudo em um único lugar.

> **Importante:** Flutter **não interpreta** a chave `scripts` nativamente. É necessária uma ferramenta externa para isso.

---

## 4. Ferramentas disponíveis

| Ferramenta | Características |
|---|---|
| **`rps`** | Lê scripts do `pubspec.yaml`; simples, sem configuração extra |
| **`flutter_scripts`** | Similar ao `rps`, integrado ao ecossistema Dart |
| **Makefile** | Independente do Dart; padrão em projetos C/Unix; suporte a dependências entre tarefas |
| **Scripts shell** | Máxima flexibilidade; ideal para infra e CI/CD |

Este guia usa o **`rps`** por ser o mais simples de adotar em projetos Flutter existentes.

Na prática, projetos maduros combinam mais de uma abordagem: `rps` para DX local e Makefile ou shell scripts para CI/CD.

---

## 5. Instalando e configurando o rps

### Instalar

```bash
dart pub global activate rps
```

Verificar:

```bash
rps --help
```

### Windows: `rps` não é reconhecido

No Windows, o `dart pub global activate` instala o executável em `C:\pub-cache\bin`, mas esse diretório **não é adicionado automaticamente ao `PATH`**. O sintoma é o erro abaixo ao rodar `rps --help` logo após a instalação:

```
rps : O termo 'rps' não é reconhecido como nome de cmdlet, função, arquivo de script ou programa operável...
```

Para usar imediatamente no PowerShell atual:

```powershell
$env:Path += ";C:\pub-cache\bin"
rps --help
```

Para adicionar permanentemente ao `PATH` do usuário:

```powershell
$pathAtual = [Environment]::GetEnvironmentVariable("Path", "User")

if ($pathAtual -notlike "*C:\pub-cache\bin*") {
    [Environment]::SetEnvironmentVariable(
        "Path",
        "$pathAtual;C:\pub-cache\bin",
        "User"
    )
}
```

Depois, atualize também o terminal atual (ou abra um novo terminal):

```powershell
$env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" +
            [Environment]::GetEnvironmentVariable("Path", "User")
```

Teste:

```powershell
rps --help
```

### Estrutura básica no pubspec.yaml

```yaml
scripts:
  gen: dart run build_runner build --delete-conflicting-outputs
  clean: flutter clean && flutter pub get
  lint: flutter analyze
  test: flutter test
```

### Executar

```bash
rps gen
rps clean
rps lint
rps test
```

---

## 6. Scripts comuns em projetos Flutter

Exemplo de conjunto completo de scripts para um projeto Flutter:

```yaml
scripts:
  # Geração de código (build_runner)
  gen: dart run build_runner build --delete-conflicting-outputs
  gen:watch: dart run build_runner watch --delete-conflicting-outputs

  # Limpeza e setup
  clean: flutter clean && flutter pub get

  # Qualidade de código
  lint: flutter analyze
  format: dart format .
  fix: dart fix --apply

  # Testes
  test: flutter test
  test:coverage: flutter test --coverage

  # Assets e ícones
  icons: dart run flutter_launcher_icons
  splash: dart run flutter_native_splash:create
```

> **Nota:** `dart run` é o comando correto desde Flutter 3.x. O `flutter pub run` ainda funciona mas está obsoleto e pode ser removido em versões futuras.

### Mini-projeto: script de limpeza e rebuild

**Objetivo:** voltar o projeto a um estado limpo (cache, dependências, código gerado) com um único comando, parando no primeiro erro. Funciona no PowerShell e no Git Bash/Linux/macOS.

`scripts/rebuild.ps1`:

```powershell
$ErrorActionPreference = "Stop"

function Step($msg, [scriptblock]$cmd) {
    Write-Host "==> $msg" -ForegroundColor Cyan
    & $cmd
    if ($LASTEXITCODE -ne 0) { throw "Falhou: $msg" }
}

Step "flutter clean" { flutter clean }
Step "flutter pub get" { flutter pub get }

if (Select-String -Path pubspec.yaml -Pattern "build_runner" -Quiet) {
    Step "build_runner" { dart run build_runner build --delete-conflicting-outputs }
}

Write-Host "Rebuild concluído" -ForegroundColor Green
```

`scripts/rebuild.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail

step() { echo "==> $1"; shift; "$@"; }

step "flutter clean" flutter clean
step "flutter pub get" flutter pub get

if grep -q build_runner pubspec.yaml; then
  step "build_runner" dart run build_runner build --delete-conflicting-outputs
fi

echo "Rebuild concluído"
```

**Como rodar:**

```powershell
# PowerShell (se a política de execução bloquear: powershell -ExecutionPolicy Bypass -File ...)
.\scripts\rebuild.ps1
```

```bash
# Git Bash / Linux / macOS
bash scripts/rebuild.sh
```

**O que observar:** cada etapa aparece com `==>`; se `pub get` falhar, o `build_runner` nem começa (`$ErrorActionPreference`/`set -e`). O trecho de `build_runner` só roda quando o pacote está no `pubspec.yaml`, então o mesmo script serve a projetos com e sem geração de código.

---

## 7. Scripts hierárquicos

Scripts podem ser organizados em hierarquia para agrupar variações relacionadas, como builds por flavor ou ambiente:

```yaml
scripts:
  build:
    debug:
      dev: flutter build apk --debug --flavor dev -t lib/main_dev.dart
      prod: flutter build apk --debug --flavor prod -t lib/main_prod.dart
    release:
      dev: flutter build apk --release --flavor dev -t lib/main_dev.dart
      prod: flutter build appbundle --release --flavor prod -t lib/main_prod.dart

  run:
    dev: flutter run --flavor dev -t lib/main_dev.dart
    hml: flutter run --flavor hml -t lib/main_hml.dart
    prod: flutter run --flavor prod -t lib/main_prod.dart
```

Execução:

```bash
rps build release prod
rps run dev
```

A hierarquia também serve como documentação: qualquer desenvolvedor que abrir o `pubspec.yaml` entende imediatamente quais ambientes e flavors o projeto suporta.

### Mini-projeto: build de release com nome de saída

**Objetivo:** gerar o APK/AAB de um flavor e copiá-lo para `dist/` com nome que inclui flavor e versão (`meuapp-prod-1.2.3-4.apk`), em vez de caçar `app-prod-release.apk` dentro de `build/`.

`scripts/release.ps1`:

```powershell
param(
    [ValidateSet("dev", "hml", "prod")][string]$Flavor = "prod",
    [ValidateSet("apk", "appbundle")][string]$Tipo = "apk"
)
$ErrorActionPreference = "Stop"

$versao = (Select-String -Path pubspec.yaml -Pattern '^version:\s*(\S+)').Matches[0].Groups[1].Value
$versao = $versao -replace '\+', '-'

flutter build $Tipo --release --flavor $Flavor -t "lib/main_$Flavor.dart"
if ($LASTEXITCODE -ne 0) { throw "build falhou" }

if ($Tipo -eq "apk") {
    $origem = "build/app/outputs/flutter-apk/app-$Flavor-release.apk"; $ext = "apk"
} else {
    $origem = "build/app/outputs/bundle/${Flavor}Release/app-$Flavor-release.aab"; $ext = "aab"
}

New-Item -ItemType Directory -Force dist | Out-Null
$destino = "dist/meuapp-$Flavor-$versao.$ext"
Copy-Item $origem $destino -Force
Write-Host "Gerado: $destino" -ForegroundColor Green
```

`scripts/release.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail

flavor="${1:-prod}"; tipo="${2:-apk}"   # tipo: apk | appbundle
versao=$(grep -E '^version:' pubspec.yaml | awk '{print $2}' | tr '+' '-')

flutter build "$tipo" --release --flavor "$flavor" -t "lib/main_${flavor}.dart"

if [ "$tipo" = "apk" ]; then
  origem="build/app/outputs/flutter-apk/app-${flavor}-release.apk"; ext=apk
else
  origem="build/app/outputs/bundle/${flavor}Release/app-${flavor}-release.aab"; ext=aab
fi

mkdir -p dist
cp "$origem" "dist/meuapp-${flavor}-${versao}.${ext}"
echo "Gerado: dist/meuapp-${flavor}-${versao}.${ext}"
```

**Como rodar:**

```powershell
.\scripts\release.ps1 -Flavor hml -Tipo apk
```

```bash
bash scripts/release.sh prod appbundle
```

**O que observar:** o nome da saída vem do `version:` do `pubspec.yaml`, então cada artefato é rastreável. Adicione `dist/` ao `.gitignore`. Pressupõe os flavors e `main_<flavor>.dart` do [capítulo de flavors](02-flavors.md).

---

## 8. Scripts para qualquer comando do sistema

Scripts não se limitam a comandos Flutter ou Dart. Qualquer comando de terminal é válido:

```yaml
scripts:
  # Abrir documentação local
  docs: open docs/index.html

  # Verificar versões instaladas
  versions:
    flutter: flutter --version
    dart: dart --version

  # Integração com ferramentas externas
  firebase:deploy: firebase deploy --only hosting
```

Um uso comum desse tipo de script é injetar valores dinâmicos no `pubspec.yaml` antes do build e depois restaurá-lo, para não deixar o arquivo versionado sujo com valores gerados. Um par `pre_build`/`post_build` (em PowerShell ou shell) típico:

```yaml
scripts:
  build:prod: pwsh scripts/pre_build.ps1 && flutter build appbundle --release && pwsh scripts/post_build.ps1
```

Onde `pre_build.ps1` lê a versão de um `build_settings.yaml`, substitui um placeholder no `pubspec.yaml` e faz backup do conteúdo original; `post_build.ps1` restaura esse backup ao final. Esse padrão é comum em builds de CI que precisam de versionamento dinâmico sem alterar o arquivo que fica no git.

### Mini-projeto: bump de versão

**Objetivo:** incrementar `major`, `minor` ou `patch` no `version:` do `pubspec.yaml` (formato `1.2.3+4`) e sempre subir o build number, sem editar o arquivo à mão.

`scripts/bump_version.ps1`:

```powershell
param([ValidateSet("major", "minor", "patch")][string]$Parte = "patch")
$ErrorActionPreference = "Stop"

$arquivo = (Resolve-Path "pubspec.yaml").Path
$texto = Get-Content $arquivo -Raw
if ($texto -notmatch '(?m)^version:\s*(\d+)\.(\d+)\.(\d+)\+(\d+)') {
    throw "Linha 'version: X.Y.Z+N' não encontrada"
}
$maj = [int]$Matches[1]; $min = [int]$Matches[2]
$pat = [int]$Matches[3]; $build = [int]$Matches[4] + 1

switch ($Parte) {
    "major" { $maj++; $min = 0; $pat = 0 }
    "minor" { $min++; $pat = 0 }
    "patch" { $pat++ }
}

$nova = "$maj.$min.$pat+$build"
$texto = $texto -replace '(?m)^version:.*$', "version: $nova"
[IO.File]::WriteAllText($arquivo, $texto, (New-Object Text.UTF8Encoding $false))
Write-Host "Nova versão: $nova"
```

`scripts/bump_version.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail

parte="${1:-patch}"
atual=$(grep -E '^version:' pubspec.yaml | awk '{print $2}')
base="${atual%+*}"; build="${atual#*+}"
IFS=. read -r maj min pat <<< "$base"

case "$parte" in
  major) maj=$((maj+1)); min=0; pat=0 ;;
  minor) min=$((min+1)); pat=0 ;;
  patch) pat=$((pat+1)) ;;
  *) echo "uso: $0 [major|minor|patch]"; exit 1 ;;
esac

nova="$maj.$min.$pat+$((build+1))"
sed -i.bak "s/^version:.*/version: $nova/" pubspec.yaml && rm pubspec.yaml.bak
echo "Nova versão: $nova"
```

**Como rodar:**

```powershell
.\scripts\bump_version.ps1 minor     # 1.2.3+4 -> 1.3.0+5
```

```bash
bash scripts/bump_version.sh patch   # 1.3.0+5 -> 1.3.1+6
```

**O que observar:** `git diff pubspec.yaml` deve mostrar uma única linha alterada. Encadeie com o release: `bump` e, em seguida, `release`. O build number nunca volta, requisito da Play Store e da App Store.

---

## 9. Comparação de abordagens

| Solução | Melhor para | Limitações |
|---|---|---|
| **`rps`** | DX local, padronização de comandos Flutter | Requer instalação global; não suporta dependências entre tarefas |
| **Makefile** | Builds complexos, dependências entre tarefas, portabilidade | Sintaxe não familiar para devs Flutter; requer `make` instalado |
| **Shell scripts** | Infra pesada, lógica condicional, integração com SO | Manutenção mais custosa; portabilidade entre SO é desafio |
| **CI/CD** | Automação remota, pipelines de release | Não resolve o problema local de DX |

---

## 10. Quando não usar scripts

Scripts adicionam uma camada de convenção que exige padronização e manutenção. Evite em:

- **POCs e estudos:** o overhead não vale o tempo
- **Projetos solo sem CI/CD:** comandos diretos são mais simples
- **Projetos de curta duração:** o investimento de padronização não retorna

Use scripts quando o projeto tiver:
- Mais de um desenvolvedor
- Múltiplos ambientes ou flavors
- Comandos que são executados frequentemente e de forma repetitiva
- Necessidade de onboarding rápido de novos membros

---

## 11. Projeto: Kit de scripts do projeto

**Objetivo:** montar um kit único (`setup`, `clean`, `test`, `build`, `bump`) que um novo desenvolvedor usa no primeiro dia, igual no Windows (PowerShell), Git Bash e CI. Reaproveita `rebuild`, `release` e `bump_version` dos mini-projetos acima.

### Estrutura

```
meu_app/
├── Makefile                 # atalhos (Git Bash/Linux/macOS/CI)
├── pubspec.yaml             # atalhos rps (PowerShell)
├── dist/                    # saída dos builds (no .gitignore)
└── scripts/
    ├── README.md
    ├── setup.ps1 / setup.sh
    ├── test.ps1  / test.sh
    ├── rebuild.ps1 / rebuild.sh        # mini-projeto de limpeza
    ├── release.ps1 / release.sh        # mini-projeto de release
    └── bump_version.ps1 / .sh          # mini-projeto de bump
```

### `scripts/setup.ps1` e `scripts/setup.sh`

```powershell
$ErrorActionPreference = "Stop"

foreach ($cmd in "flutter", "dart", "git") {
    if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) {
        throw "'$cmd' não encontrado no PATH"
    }
}

flutter --version
flutter pub get

if (-not (Get-Command rps -ErrorAction SilentlyContinue)) {
    dart pub global activate rps
    Write-Host "Se 'rps' não for reconhecido, adicione C:\pub-cache\bin ao PATH (seção 5)"
}

if (Select-String -Path pubspec.yaml -Pattern "build_runner" -Quiet) {
    dart run build_runner build --delete-conflicting-outputs
}
Write-Host "Setup OK" -ForegroundColor Green
```

```bash
#!/usr/bin/env bash
set -euo pipefail

for cmd in flutter dart git; do
  command -v "$cmd" >/dev/null || { echo "'$cmd' não encontrado no PATH"; exit 1; }
done

flutter --version
flutter pub get
command -v rps >/dev/null || dart pub global activate rps

grep -q build_runner pubspec.yaml && dart run build_runner build --delete-conflicting-outputs
echo "Setup OK"
```

### `scripts/test.ps1` e `scripts/test.sh`

Portão de qualidade: formatação, análise estática e testes com cobertura, nessa ordem.

```powershell
$ErrorActionPreference = "Stop"

dart format --output=none --set-exit-if-changed .
if ($LASTEXITCODE -ne 0) { throw "Formatação pendente: rode 'dart format .'" }

flutter analyze
if ($LASTEXITCODE -ne 0) { throw "flutter analyze falhou" }

flutter test --coverage
if ($LASTEXITCODE -ne 0) { throw "Testes falharam" }
Write-Host "Qualidade OK (cobertura em coverage/lcov.info)" -ForegroundColor Green
```

```bash
#!/usr/bin/env bash
set -euo pipefail

dart format --output=none --set-exit-if-changed .
flutter analyze
flutter test --coverage
echo "Qualidade OK (cobertura em coverage/lcov.info)"
```

### `Makefile` (os recuos devem ser TAB)

```make
.PHONY: setup clean test build bump
FLAVOR ?= prod
PARTE  ?= patch

setup:
	bash scripts/setup.sh
clean:
	bash scripts/rebuild.sh
test:
	bash scripts/test.sh
build:
	bash scripts/release.sh $(FLAVOR)
bump:
	bash scripts/bump_version.sh $(PARTE)
```

### Atalhos `rps` no `pubspec.yaml` (PowerShell)

```yaml
scripts:
  kit:
    setup: powershell -NoProfile -ExecutionPolicy Bypass -File scripts/setup.ps1
    clean: powershell -NoProfile -ExecutionPolicy Bypass -File scripts/rebuild.ps1
    test: powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test.ps1
    build: powershell -NoProfile -ExecutionPolicy Bypass -File scripts/release.ps1
    bump: powershell -NoProfile -ExecutionPolicy Bypass -File scripts/bump_version.ps1
```

### `scripts/README.md`

````markdown
# Kit de scripts

| Tarefa | PowerShell | Git Bash / CI |
|---|---|---|
| Preparar o ambiente | `rps kit setup` | `make setup` |
| Limpar e regenerar | `rps kit clean` | `make clean` |
| Formato + analyze + testes | `rps kit test` | `make test` |
| Build de release | `.\scripts\release.ps1 -Flavor prod` | `make build FLAVOR=prod` |
| Subir versão | `.\scripts\bump_version.ps1 minor` | `make bump PARTE=minor` |

Fluxo de release: `test` -> `bump` -> `build`. Artefatos ficam em `dist/`.
````

### Como rodar

```powershell
rps kit setup
rps kit test
.\scripts\bump_version.ps1 patch
.\scripts\release.ps1 -Flavor prod -Tipo appbundle
```

```bash
make setup test
make bump PARTE=patch
make build FLAVOR=prod
```

### O que observar

- Um dev novo clona o repositório e roda só `setup`; sem ele, são 4 a 6 comandos do README que sempre ficam desatualizados.
- Cada tarefa existe em `.ps1` e `.sh` com o mesmo comportamento; o `Makefile` e o `rps` são apenas a porta de entrada de cada ambiente.
- O CI chama `make test` e `make build`: o mesmo portão de qualidade local e remoto.
- Se `test` falhar por formatação, rode `dart format .` e repita.

---