# Mason no Flutter – Guia de Referência

## Índice

- [1. O que é Mason?](#1-o-que-é-mason)
- [2. Componentes do ecossistema](#2-componentes-do-ecossistema)
- [3. Instalação](#3-instalação)
- [4. Inicializando no projeto](#4-inicializando-no-projeto)
- [5. O conceito de Brick](#5-o-conceito-de-brick)
- [6. Estrutura do brick.yaml](#6-estrutura-do-brickyaml)
- [7. Templates com Mustache](#7-templates-com-mustache)
- [8. Condicionais nos templates](#8-condicionais-nos-templates)
- [9. Hooks](#9-hooks)
- [10. Registrando e usando bricks](#10-registrando-e-usando-bricks)
- [11. Bricks locais vs globais](#11-bricks-locais-vs-globais)
- [12. Bundle e Unbundle](#12-bundle-e-unbundle)
- [13. Publicando no BrickHub](#13-publicando-no-brickhub)
- [14. Organização em times](#14-organização-em-times)
- [15. Roteiro do zero](#15-roteiro-do-zero)
- [16. Erros comuns](#16-erros-comuns)

---

## 1. O que é Mason?

O **Mason** é uma ferramenta de **geração de código baseada em templates**. Ele permite criar estruturas padronizadas de arquivos e pastas (features, widgets, camadas, testes etc.) a partir de **bricks** (templates reutilizáveis).

Problemas que resolve:

- Copiar e colar código repetitivo entre features
- Inconsistência de nomes e estrutura de pastas
- Esquecimento de arquivos obrigatórios (ex.: arquivo de teste, barrel)
- Dificuldade de padronização em times

Com Mason, você **define o padrão uma única vez** e passa a gerá-lo automaticamente.

---

## 2. Componentes do ecossistema

### Mason (`mason`)

Biblioteca base (engine) responsável por interpretar templates e variáveis e gerar os arquivos. Normalmente usada internamente pelo CLI.

### Mason CLI (`mason_cli`)

Ferramenta de linha de comando usada no dia a dia.

| Comando | Descrição |
|---|---|
| `mason init` | Inicializa o Mason no projeto |
| `mason new <brick>` | Cria um novo brick local |
| `mason add <brick>` | Adiciona um brick ao projeto |
| `mason get` | Instala os bricks registrados no `mason.yaml` |
| `mason make <brick>` | Gera código a partir de um brick |
| `mason bundle` | Empacota um brick para distribuição |
| `mason publish` | Publica um brick no BrickHub |

### BrickHub

Repositório público de bricks em [brickhub.dev](https://brickhub.dev). Permite publicar e consumir templates prontos da comunidade.

---

## 3. Instalação

**Pré-requisito:** Dart ou Flutter instalado.

```bash
dart pub global activate mason_cli
```

Ou via Homebrew (macOS):

```bash
brew tap felangel/mason
brew install mason
```

Verificar a instalação:

```bash
mason --version
```

---

## 4. Inicializando no projeto

No diretório raiz do projeto:

```bash
mason init
```

Isso cria o arquivo `mason.yaml`, que registra todos os bricks usados no projeto:

```yaml
bricks:
  widget_template:
    path: bricks/widget_template
```

---

## 5. O conceito de Brick

Um **brick** é um template reutilizável. Estrutura mínima:

```
my_brick/
 ├─ brick.yaml       ← definição e variáveis do brick
 └─ __brick__/       ← arquivos e pastas que serão gerados
```

Criar um brick novo:

```bash
mason new my_brick
```

Com suporte a hooks:

```bash
mason new my_brick --hooks
```

---

## 6. Estrutura do brick.yaml

```yaml
name: widget_template
description: Template de Widget Flutter
vars:
  widget_name:
    type: string
    description: Nome do widget
    default: MyWidget
    prompt: Qual o nome do widget?
  is_stateful:
    type: boolean
    description: Gerar StatefulWidget?
    default: false
    prompt: Gerar StatefulWidget?
```

Cada variável:
- Exibe um prompt interativo durante o `mason make`
- Pode ter valor padrão (`default`)
- Pode ser usada tanto no nome dos arquivos quanto no conteúdo dos templates

---

## 7. Templates com Mustache

O Mason usa a sintaxe **Mustache** para interpolação nos templates.

### Variáveis no conteúdo do arquivo

```dart
class {{widget_name.pascalCase()}} extends StatelessWidget {
  const {{widget_name.pascalCase()}}({super.key});

  @override
  Widget build(BuildContext context) {
    return const SizedBox();
  }
}
```

### Variáveis no nome do arquivo

O nome do arquivo também pode usar Mustache:

```
{{widget_name.snakeCase()}}.dart
```

### Casings disponíveis

| Função | Resultado |
|---|---|
| `snakeCase()` | `my_widget` |
| `pascalCase()` | `MyWidget` |
| `camelCase()` | `myWidget` |
| `paramCase()` | `my-widget` |
| `constantCase()` | `MY_WIDGET` |

---

## 8. Condicionais nos templates

Use condicionais para ligar ou desligar partes do código gerado com base em variáveis booleanas.

```mustache
{{#is_stateful}}
class {{widget_name.pascalCase()}} extends StatefulWidget {
  const {{widget_name.pascalCase()}}({super.key});

  @override
  State<{{widget_name.pascalCase()}}> createState() => _{{widget_name.pascalCase()}}State();
}

class _{{widget_name.pascalCase()}}State extends State<{{widget_name.pascalCase()}}> {
  @override
  Widget build(BuildContext context) {
    return const SizedBox();
  }
}
{{/is_stateful}}

{{^is_stateful}}
class {{widget_name.pascalCase()}} extends StatelessWidget {
  const {{widget_name.pascalCase()}}({super.key});

  @override
  Widget build(BuildContext context) {
    return const SizedBox();
  }
}
{{/is_stateful}}
```

- `{{#variavel}}...{{/variavel}}` → renderiza se `true`
- `{{^variavel}}...{{/variavel}}` → renderiza se `false`

---

## 9. Hooks

Hooks são scripts Dart executados automaticamente antes ou depois da geração de código.

```
hooks/
 ├─ pre_gen.dart    ← executa antes de gerar os arquivos
 └─ post_gen.dart   ← executa depois de gerar os arquivos
```

### Casos de uso comuns

- Validar o input do usuário antes de gerar
- Criar pastas adicionais
- Rodar `dart format` nos arquivos gerados
- Rodar `dart fix --apply`
- Exibir instruções de uso após a geração

### Exemplo de post_gen.dart

```dart
import 'package:mason/mason.dart';

void run(HookContext context) {
  final logger = context.logger;
  logger.success('Widget gerado com sucesso!');
}
```

---

## 10. Registrando e usando bricks

### Registrar no mason.yaml

```yaml
bricks:
  widget_template:
    path: bricks/widget_template
```

### Instalar os bricks registrados

```bash
mason get
```

### Gerar código

```bash
mason make widget_template
```

Com diretório de saída específico:

```bash
mason make widget_template -o lib/features/home
```

---

## 11. Bricks locais vs globais

| Tipo | Descrição | Uso ideal |
|---|---|---|
| **Local** | Versionado dentro do repositório | Times; padronização por projeto |
| **Global** | Instalado na máquina do desenvolvedor | Templates pessoais; reutilização entre projetos |

Adicionar brick global:

```bash
mason add -g meu_brick --path ./meu_brick
```

---

## 12. Bundle e Unbundle

Bundle empacota um brick em um único arquivo para distribuição ou uso em CLIs customizados.

```bash
# Empacotar
mason bundle ./bricks/widget_template -o ./bundle

# Desempacotar
mason unbundle ./bundle/widget_template.bundle -o ./bricks/widget_template
```

---

## 13. Publicando no BrickHub

```bash
mason login
mason publish
```

> **Atenção:** não é possível remover ou sobrescrever uma versão já publicada no BrickHub. Publique apenas quando o brick estiver estável.

---

## 14. Organização em times

Estrutura recomendada para projetos com múltiplos bricks:

```
/bricks
 ├─ feature/          ← gera feature completa (UI + state + domain + data)
 ├─ widget/           ← gera widget isolado
 └─ repository/       ← gera repositório + fake

mason.yaml
```

**Benefícios:**
- Padronização automática da estrutura do projeto
- Versionamento dos templates junto com o código
- Onboarding de novos devs mais rápido

---

## 15. Roteiro do zero

1. Inicializar Mason no projeto: `mason init`
2. Criar o brick: `mason new widget_template --hooks`
3. Definir variáveis no `brick.yaml`
4. Criar os arquivos template em `__brick__/`
5. Implementar hooks em `hooks/` se necessário
6. Registrar no `mason.yaml`
7. Instalar: `mason get`
8. Gerar código: `mason make widget_template`

---

## 16. Erros comuns

| Erro | Causa | Solução |
|---|---|---|
| Brick não encontrado | `mason get` não foi executado após editar o `mason.yaml` | Rodar `mason get` |
| Arquivo gerado com nome errado | Casing incorreto na variável do nome do arquivo | Verificar o uso de `snakeCase()` no nome do arquivo template |
| Código gerado sem formatação | Hook `post_gen` ausente | Adicionar `dart format` no `post_gen.dart` |
| Variável não substituída | Sintaxe Mustache incorreta | Verificar `{{variavel}}` vs `{{ variavel }}` (sem espaços extras) |
