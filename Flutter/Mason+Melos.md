# Melos + Mason no Flutter – Guia de Referência

## Índice

- [1. Conceitos](#1-conceitos)
- [2. Pré-requisitos](#2-pré-requisitos)
- [3. Estrutura do monorepo](#3-estrutura-do-monorepo)
- [4. Pub Workspaces (raiz)](#4-pub-workspaces-raiz)
- [5. Configurando o Melos](#5-configurando-o-melos)
- [6. Inicializando o Mason no monorepo](#6-inicializando-o-mason-no-monorepo)
- [7. Registrando bricks](#7-registrando-bricks)
- [8. Integrando Melos + Mason](#8-integrando-melos--mason)
- [9. Organização de bricks para times](#9-organização-de-bricks-para-times)
- [10. Scripts úteis no dia a dia](#10-scripts-úteis-no-dia-a-dia)
- [11. Diagnóstico de problemas](#11-diagnóstico-de-problemas)
- [12. Resumo](#12-resumo)

---

## 1. Conceitos

### Melos

- Ferramenta para **gerenciar monorepos Dart/Flutter**.
- Orquestra comandos (`pub get`, `test`, `analyze` etc.) em múltiplos packages e apps.
- Funciona em cima de **Pub Workspaces** (nativo do Dart SDK 3.0+).

### Mason

- Ferramenta de **geração de código** baseada em _bricks_ (templates).
- Usada para gerar páginas, features, widgets, módulos etc.
- Padroniza a estrutura e acelera o desenvolvimento.

### Integração Melos + Mason

Não existe integração "mágica" entre as ferramentas. A integração acontece quando o **Melos executa comandos do Mason** via scripts:

```
Melos → orquestração do monorepo
Mason → geração de código dentro dos packages/apps
```

O `mason.yaml` fica centralizado na raiz do repositório. Os scripts do Melos determinam em qual package o Mason executa.

---

## 2. Pré-requisitos

Dart ou Flutter instalado. Instalar os dois CLIs:

```bash
dart pub global activate melos
dart pub global activate mason_cli
```

> Se os comandos não funcionarem após a instalação, verifique se o diretório de binários globais do pub está no `PATH`:
> - Linux/macOS: `~/.pub-cache/bin`
> - Windows: `%LOCALAPPDATA%\Pub\Cache\bin`

---

## 3. Estrutura do monorepo

Estrutura mínima recomendada:

```
my_repo/
 ├─ apps/
 │   └─ app_one/
 ├─ packages/
 │   ├─ core/
 │   └─ design_system/
 ├─ bricks/
 │   ├─ feature/
 │   └─ widget/
 ├─ mason.yaml
 └─ pubspec.yaml
```

Criando rapidamente:

```bash
mkdir -p my_repo/apps my_repo/packages my_repo/bricks
cd my_repo

flutter create apps/app_one
flutter create --template=package packages/core
flutter create --template=package packages/design_system
```

---

## 4. Pub Workspaces (raiz)

Crie o `pubspec.yaml` **na raiz do repositório** para declarar o workspace:

```yaml
name: my_repo_workspace
publish_to: "none"

environment:
  sdk: ">=3.0.0 <4.0.0"

workspace:
  - apps/*
  - packages/*
```

Isso habilita o suporte a monorepo para o Melos e para o próprio `dart pub`.

---

## 5. Configurando o Melos

No mesmo `pubspec.yaml` da raiz, adicione a seção `melos` com os scripts:

```yaml
melos:
  scripts:
    bootstrap:
      run: melos bootstrap
      description: "Resolve e linka dependências do workspace"

    get:
      run: melos exec -- flutter pub get
      description: "flutter pub get em todos os packages e apps"

    analyze:
      run: melos exec -- flutter analyze
      description: "flutter analyze em todos os packages e apps"

    test:
      run: melos exec -- flutter test
      description: "flutter test em todos os packages e apps"
```

Inicializar o workspace:

```bash
melos bootstrap
```

---

## 6. Inicializando o Mason no monorepo

Na raiz do repositório:

```bash
mason init
```

Isso cria o `mason.yaml`, que será o **catálogo central de bricks** do monorepo. Todos os packages e apps compartilham esse catálogo.

---

## 7. Registrando bricks

### Brick do BrickHub (remoto)

```yaml
bricks:
  hello: 0.1.0+2
```

### Brick local (recomendado para times)

```yaml
bricks:
  feature:
    path: bricks/feature
  widget:
    path: bricks/widget
```

Após editar o `mason.yaml`, instale os bricks:

```bash
mason get
```

---

## 8. Integrando Melos + Mason

A integração acontece via **scripts do Melos** que chamam o Mason no contexto correto de cada package ou app.

### Exemplo no pubspec.yaml da raiz

```yaml
melos:
  scripts:
    mason:get:
      run: mason get
      description: "Baixa os bricks do mason.yaml da raiz"

    gen:feature:app_one:
      run: melos exec --scope="app_one" -- mason make feature -o lib/src/features
      description: "Gera uma feature dentro do app_one"

    gen:widget:design_system:
      run: melos exec --scope="design_system" -- mason make widget -o lib/src/widgets
      description: "Gera um widget dentro do design_system"
```

### Executando

```bash
melos run mason:get
melos run gen:feature:app_one
```

### O que acontece por baixo

- `melos exec --scope="app_one"` muda o diretório de trabalho para `apps/app_one/`
- O Mason executa dentro desse diretório
- O `-o lib/src/features` define onde os arquivos serão gerados dentro do package

---

## 9. Organização de bricks para times

Mantenha os bricks no repositório, versionados com o código:

```
bricks/
 ├─ feature/       ← gera feature completa (UI + state + domain + data)
 ├─ page/          ← gera uma página simples
 └─ widget/        ← gera widget isolado

mason.yaml         ← referencia os bricks acima por path
```

**Benefícios desta organização:**
- Bricks evoluem junto com o projeto
- Todo o time usa exatamente os mesmos templates
- Revisão de bricks via pull request

---

## 10. Scripts úteis no dia a dia

Kit completo de scripts para um monorepo Flutter:

```yaml
melos:
  scripts:
    # Setup
    bootstrap:
      run: melos bootstrap
      description: "Inicializa o workspace"

    mason:get:
      run: mason get
      description: "Instala os bricks do mason.yaml"

    # Qualidade
    get:
      run: melos exec -- flutter pub get
    analyze:
      run: melos exec -- flutter analyze
    test:
      run: melos exec -- flutter test
    format:
      run: melos exec -- dart format .

    # Geração de código
    gen:feature:
      run: melos exec --scope="app_one" -- mason make feature -o lib/src/features
      description: "Gera feature no app_one"

    gen:widget:
      run: melos exec --scope="design_system" -- mason make widget -o lib/src/widgets
      description: "Gera widget no design_system"
```

---

## 11. Diagnóstico de problemas

| Problema | O que verificar |
|---|---|
| `melos` não encontrado | `~/.pub-cache/bin` no PATH |
| `mason` não encontrado | `~/.pub-cache/bin` no PATH |
| `melos bootstrap` falha | `pubspec.yaml` da raiz com `workspace:` correto |
| `mason get` falha | `mason.yaml` com paths de bricks corretos |
| Brick não gerado no lugar certo | Flag `-o` no comando `mason make` |
| `melos exec` não executa no package correto | `--scope` com o nome exato do package |

Verificação rápida do ambiente:

```bash
melos --version
mason --version
melos exec --scope="app_one" -- mason --version
```

---

## 12. Resumo

| Ferramenta | Responsabilidade |
|---|---|
| **Melos** | Organiza e orquestra o monorepo |
| **Mason** | Gera código a partir de templates (bricks) |
| **`mason.yaml`** | Catálogo central de bricks, na raiz do repositório |
| **Scripts Melos** | Ponto de entrada para geração de código em qualquer package |

O fluxo básico de setup é:

1. `melos bootstrap` — inicializa o workspace
2. `mason get` — instala os bricks
3. `melos run gen:<nome>` — gera código no package correto
