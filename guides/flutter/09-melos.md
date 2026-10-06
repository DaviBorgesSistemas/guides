# Melos – Guia de Referência

## Índice

- [1. O que é o Melos?](#1-o-que-é-o-melos)
- [2. Quando usar](#2-quando-usar)
- [3. Instalação](#3-instalação)
- [4. Estrutura de um monorepo](#4-estrutura-de-um-monorepo)
- [5. Configuração da raiz (pubspec.yaml)](#5-configuração-da-raiz-pubspecyaml)
- [6. Configuração dos packages](#6-configuração-dos-packages)
- [7. Comandos principais](#7-comandos-principais)
- [8. Scripts personalizados](#8-scripts-personalizados)
- [9. Filtrando packages com exec](#9-filtrando-packages-com-exec)
- [10. Versionamento automático](#10-versionamento-automático)
- [11. Publicação no pub.dev](#11-publicação-no-pubdev)
- [12. Integração com CI/CD](#12-integração-com-cicd)

---

## 1. O que é o Melos?

**Melos** é uma ferramenta de linha de comando (CLI) para projetos **Dart e Flutter** que adotam a abordagem de **monorepo** — múltiplos packages dentro de um único repositório git.

Foi inspirado no **Lerna** (ecossistema JavaScript) e é mantido pela equipe da **Invertase**. Funciona em cima do suporte nativo a **Pub Workspaces**, disponível a partir do Dart SDK 3.0.

**Principais objetivos:**
- Gerenciar múltiplos packages de forma centralizada
- Automatizar tarefas repetitivas (testes, análise, build, geração de código)
- Facilitar versionamento semântico e publicação
- Padronizar fluxos de desenvolvimento em times

> **Não confundir com `rps`:** o Melos também usa uma chave `scripts:` no `pubspec.yaml` (seção `melos.scripts`) e roda comandos por alias curto, o que parece idêntico ao [`rps`](01-scripts.md). A diferença é o escopo: `rps` roda o comando em **um único projeto**; os scripts do Melos rodam (via `melos exec`) em **todos os packages do monorepo** de uma vez, com filtros por nome/dependência/diretório. Se o seu repositório tem só um app, sem `packages/` separados, você quer `rps`, não Melos — ver a comparação completa em [01-scripts.md, seção 2](01-scripts.md#2-rps-vs-melos-não-são-a-mesma-coisa).

---

## 2. Quando usar

| Situação | Usar Melos? |
|---|---|
| Repositório com múltiplos apps ou packages | Sim |
| Código compartilhado entre projetos (design system, utils, api_client) | Sim |
| Testes e análise precisam rodar em vários packages | Sim |
| Versionamento e release automatizados | Sim |
| App único sem packages separados | Não é necessário |

---

## 3. Instalação

### Como dependência de desenvolvimento (recomendado)

Adicione ao `pubspec.yaml` da raiz:

```yaml
dev_dependencies:
  melos: ^7.0.0
```

### Globalmente

```bash
dart pub global activate melos
```

> Prefira a instalação como `dev_dependency` para que todos no time usem a mesma versão, controlada pelo `pubspec.yaml`.

---

## 4. Estrutura de um monorepo

```
my_project/
 ├─ pubspec.yaml          ← raiz do workspace
 ├─ apps/
 │   └─ app_flutter/
 │       └─ pubspec.yaml
 └─ packages/
     ├─ shared_ui/
     │   └─ pubspec.yaml
     ├─ utils/
     │   └─ pubspec.yaml
     └─ api_client/
         └─ pubspec.yaml
```

Cada diretório em `apps/` e `packages/` é um package Dart independente com seu próprio `pubspec.yaml`.

---

## 5. Configuração da raiz (pubspec.yaml)

O `pubspec.yaml` da raiz declara o workspace e os scripts do Melos:

```yaml
name: my_project
publish_to: none

environment:
  sdk: ">=3.0.0 <4.0.0"

workspace:
  - apps/app_flutter
  - packages/shared_ui
  - packages/utils
  - packages/api_client

dev_dependencies:
  melos: ^7.0.0

melos:
  scripts:
    bootstrap:
      run: melos bootstrap
      description: "Instala dependências e linka packages locais"

    get:
      run: melos exec -- flutter pub get
      description: "flutter pub get em todos os packages"

    analyze:
      run: melos exec -- dart analyze
      description: "Análise estática em todos os packages"

    test:
      run: melos exec -- flutter test
      description: "Testes em todos os packages"

    format:
      run: melos exec -- dart format .
      description: "Formata código em todos os packages"
```

---

## 6. Configuração dos packages

Em cada `pubspec.yaml` de package do workspace, declare a resolução compartilhada:

```yaml
name: shared_ui
publish_to: none
resolution: workspace

environment:
  sdk: ">=3.0.0 <4.0.0"
```

O campo `resolution: workspace` instrui o Dart a usar as versões resolvidas pelo workspace raiz, garantindo consistência entre todos os packages.

---

## 7. Comandos principais

### Bootstrap

Instala dependências e cria os links simbólicos entre packages locais:

```bash
melos bootstrap
```

Deve ser o primeiro comando ao clonar o repositório.

### Clean

Remove arquivos temporários e caches gerados pelo Melos:

```bash
melos clean
```

### Exec

Executa um comando em todos os packages do workspace:

```bash
melos exec -- flutter test
melos exec -- dart analyze
melos exec -- dart format .
```

### Run

Executa um script definido na seção `melos.scripts` do `pubspec.yaml`:

```bash
melos run analyze
melos run test
```

---

## 8. Scripts personalizados

Scripts são definidos na seção `melos` do `pubspec.yaml` da raiz e permitem encapsular comandos complexos com nomes simples.

```yaml
melos:
  scripts:
    # Roda testes apenas em packages que têm testes
    test:coverage:
      run: melos exec -- flutter test --coverage
      description: "Testes com cobertura"
      packageFilters:
        dirExists: test

    # Roda build_runner nos packages que o usam
    gen:
      run: melos exec -- dart run build_runner build --delete-conflicting-outputs
      description: "Geração de código com build_runner"
      packageFilters:
        dependsOn: build_runner
```

Executar:

```bash
melos run test:coverage
melos run gen
```

---

## 9. Filtrando packages com exec

O `melos exec` aceita filtros para restringir em quais packages o comando roda.

### Por nome (scope)

```bash
melos exec --scope="shared_ui" -- flutter test
```

### Por dependência

```bash
# Apenas packages que dependem de shared_ui
melos exec --depends-on="shared_ui" -- flutter test
```

### Por existência de diretório

```bash
# Apenas packages que têm a pasta test/
melos exec --dir-exists="test" -- flutter test
```

### Dentro de scripts

```yaml
melos:
  scripts:
    test:
      run: melos exec -- flutter test
      packageFilters:
        dirExists: test
        ignore:
          - app_flutter  # exclui o app principal dos testes de unidade
```

---

## 10. Versionamento automático

Melos suporta versionamento semântico automático baseado em **Conventional Commits**:

| Prefixo do commit | Efeito na versão |
|---|---|
| `feat:` | Minor bump (`1.0.0` → `1.1.0`) |
| `fix:` | Patch bump (`1.0.0` → `1.0.1`) |
| `feat!:` ou `BREAKING CHANGE` | Major bump (`1.0.0` → `2.0.0`) |
| `chore:`, `docs:`, `refactor:` | Sem bump de versão |

### Comando

```bash
melos version
```

O que ele faz:
1. Lê os commits desde a última tag de cada package
2. Calcula a nova versão de acordo com os commits
3. Atualiza o `version` no `pubspec.yaml` de cada package afetado
4. Gera ou atualiza o `CHANGELOG.md` de cada package
5. Cria commits e tags git automaticamente

---

## 11. Publicação no pub.dev

Publica todos os packages do workspace que têm alterações de versão:

```bash
melos publish
```

Flags úteis:

```bash
# Publica sem confirmação interativa (ideal para CI/CD)
melos publish --no-dry-run --yes
```

> Por padrão, `melos publish` faz um _dry run_ (simulação). Use `--no-dry-run` para publicar de verdade.

---

## 12. Integração com CI/CD

Exemplo de pipeline GitHub Actions para um monorepo com Melos:

```yaml
name: CI

on: [push, pull_request]

jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: subosito/flutter-action@v2
        with:
          flutter-version: "3.22.3"
          cache: true

      - name: Instalar Melos
        run: dart pub global activate melos

      - name: Bootstrap
        run: melos bootstrap

      - name: Análise estática
        run: melos run analyze

      - name: Testes
        run: melos run test

  release:
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    needs: ci
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0  # necessário para o melos version ler o histórico git

      - uses: subosito/flutter-action@v2
        with:
          flutter-version: "3.22.3"

      - run: dart pub global activate melos
      - run: melos bootstrap
      - run: melos version --no-git-tag-version
      - run: melos publish --no-dry-run --yes
```
