# Scripts em Projetos Flutter – Guia de Referência

## Índice

- [1. O problema que os scripts resolvem](#1-o-problema-que-os-scripts-resolvem)
- [2. Por que usar o pubspec.yaml](#2-por-que-usar-o-pubspecyaml)
- [3. Ferramentas disponíveis](#3-ferramentas-disponíveis)
- [4. Instalando e configurando o rps](#4-instalando-e-configurando-o-rps)
- [5. Scripts comuns em projetos Flutter](#5-scripts-comuns-em-projetos-flutter)
- [6. Scripts hierárquicos](#6-scripts-hierárquicos)
- [7. Scripts para qualquer comando do sistema](#7-scripts-para-qualquer-comando-do-sistema)
- [8. Comparação de abordagens](#8-comparação-de-abordagens)
- [9. Quando não usar scripts](#9-quando-não-usar-scripts)
- [10. Quando o script vira um programa: geração de arquivos por flavor](#10-quando-o-script-vira-um-programa-geração-de-arquivos-por-flavor)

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

## 2. Por que usar o pubspec.yaml

O `pubspec.yaml` já é o centro do projeto Flutter: é versionado no git, compartilhado pelo time e conhecido por qualquer desenvolvedor Flutter. Centralizar scripts nele mantém tudo em um único lugar.

> **Importante:** Flutter **não interpreta** a chave `scripts` nativamente. É necessária uma ferramenta externa para isso.

---

## 3. Ferramentas disponíveis

| Ferramenta | Características |
|---|---|
| **`rps`** | Lê scripts do `pubspec.yaml`; simples, sem configuração extra |
| **`flutter_scripts`** | Similar ao `rps`, integrado ao ecossistema Dart |
| **Makefile** | Independente do Dart; padrão em projetos C/Unix; suporte a dependências entre tarefas |
| **Scripts shell** | Máxima flexibilidade; ideal para infra e CI/CD |

Este guia usa o **`rps`** por ser o mais simples de adotar em projetos Flutter existentes.

Na prática, projetos maduros combinam mais de uma abordagem: `rps` para DX local e Makefile ou shell scripts para CI/CD.

---

## 4. Instalando e configurando o rps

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

## 5. Scripts comuns em projetos Flutter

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

---

## 6. Scripts hierárquicos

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

---

## 7. Scripts para qualquer comando do sistema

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

---

## 8. Comparação de abordagens

| Solução | Melhor para | Limitações |
|---|---|---|
| **`rps`** | DX local, padronização de comandos Flutter | Requer instalação global; não suporta dependências entre tarefas |
| **Makefile** | Builds complexos, dependências entre tarefas, portabilidade | Sintaxe não familiar para devs Flutter; requer `make` instalado |
| **Shell scripts** | Infra pesada, lógica condicional, integração com SO | Manutenção mais custosa; portabilidade entre SO é desafio |
| **CI/CD** | Automação remota, pipelines de release | Não resolve o problema local de DX |

---

## 9. Quando não usar scripts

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