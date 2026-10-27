# Packages em Monorepo Flutter: Guia Completo

## 1. O que é um monorepo com packages

Um **monorepo** é um único repositório que abriga múltiplos projetos relacionados. No contexto Flutter, isso normalmente significa:

- Um ou mais **apps** (o que vira o `.apk`/`.ipa` final)
- Vários **packages internos** (módulos Dart/Flutter reutilizáveis, cada um com seu próprio `pubspec.yaml`)

Em vez de colocar todo o código do projeto dentro de um único `lib/`, você divide o código em pacotes independentes — como se cada pacote fosse uma mini biblioteca open source, só que privada e vivendo dentro do mesmo repositório Git.

Isso é diferente de:
- **Multi-repo**: cada package vive em um repositório Git separado, publicado no pub.dev (privado ou público) e versionado independentemente.
- **App único (monolito)**: tudo dentro de `lib/`, organizado só por pastas/convenção.

O monorepo com packages fica no meio-termo: você ganha a modularização de um multi-repo sem o overhead de gerenciar N repositórios Git, N pipelines de CI, N processos de release.

---

## 2. Por que usar packages em vez de tudo no app

### 2.1 Build incremental de verdade

O compilador Dart/Flutter analisa dependências no nível do package, não no nível do arquivo dentro de um app monolítico. Isso significa:

- Se você edita um arquivo dentro de `feature_auth`, o Dart sabe que `core`, `design_system` e `network` **não mudaram** e pode pular a reanálise deles.
- Em um único módulo `lib/` gigante, uma mudança em qualquer lugar frequentemente obriga o analisador e o compilador incremental a reprocessar uma fatia bem maior da árvore de dependências.
- Na prática, isso se traduz em hot reload mais rápido e em builds de CI que rodam em paralelo por package.

Em apps pequenos essa diferença é imperceptível. Em apps com dezenas de milhares de linhas e múltiplos desenvolvedores rodando build ao mesmo tempo, é a diferença entre um ciclo de "salvar e ver o resultado" de poucos segundos e um de dezenas de segundos.

### 2.2 Fronteiras arquiteturais impostas pelo compilador

Esta é, na prática, a vantagem mais valiosa — mais até que a de performance.

Em um app único, "arquitetura em camadas" (ex: `presentation → domain → data`) é apenas uma **convenção de pastas**. Nada tecnicamente impede um desenvolvedor apressado de fazer:

```dart
// dentro de lib/presentation/login_screen.dart
import '../../data/repositories/user_repository_impl.dart';
```

pulando a camada de domínio inteira. O code review pode pegar isso, ou não.

Com packages separados, essa mesma importação **não compila** se o package `presentation` não declarou `data` como dependência no seu `pubspec.yaml`. A arquitetura deixa de ser uma sugestão documentada em um `README.md` e passa a ser uma regra que o `pub get` e o analyzer aplicam automaticamente.

Isso também facilita revisão de PR: se um PR de uma feature de repente adiciona uma dependência nova no `pubspec.yaml` de um package que não deveria precisar dela, é um sinal de alerta imediato e visível no diff.

### 2.3 Testes mais rápidos e mais direcionados

Ferramentas como o Melos permitem rodar testes apenas nos packages afetados por uma mudança (`melos run test --diff` ou filtros equivalentes baseados em Git). Isso significa:

- Em uma PR que só toca `feature_checkout`, o CI roda apenas os testes de `feature_checkout` (e dos packages que dependem dele, se necessário) em vez da suíte de testes inteira do app.
- Pipelines de CI que rodam em 1 a 2 minutos em vez de 10+ minutos, conforme o projeto cresce.
- Também fica mais fácil garantir cobertura de teste isolada: cada package tem sua própria pasta `test/`, sem se misturar com testes de outras partes do sistema.

### 2.4 Reuso real entre múltiplos apps

Se o negócio eventualmente precisa de mais de um app Flutter — por exemplo:
- App do cliente final
- App do entregador/parceiro
- Painel administrativo interno
- Versão white-label para outro cliente

... pacotes como `design_system`, `core`, `network` e até features inteiras (`feature_auth`) já existem prontos para serem reaproveitados. Sem monorepo de packages, a alternativa costuma ser:
- Copiar e colar código entre projetos (gera divergência e bugs duplicados), ou
- Publicar pacotes internos em um repositório privado separado (funciona, mas exige gerenciar versionamento e releases cross-repo).

### 2.5 Colaboração entre times sem conflito constante

Quando times diferentes trabalham em packages diferentes:

- Time A mexe em `feature_checkout`, Time B mexe em `feature_profile` — os arquivos nem se sobrepõem, então os conflitos de merge no Git praticamente desaparecem para esse tipo de mudança.
- Fica mais difícil um bug em uma feature "vazar" para outra, porque a única forma de uma feature afetar outra é através de uma dependência explícita e declarada.
- Ownership de código fica mais claro: é comum times ou pessoas serem donos de packages específicos (`CODEOWNERS` do GitHub, por exemplo, funciona muito bem alinhado a essa estrutura de pastas).

### 2.6 Versionamento e publicação seletiva (avançado)

Se algum desses packages precisar, futuramente, ser publicado para fora do monorepo (outro time, outra empresa, open source), a estrutura já está pronta: basta ajustar o `pubspec.yaml` do package específico e publicá-lo no pub.dev, sem precisar extrair código de um monolito emaranhado.

---

## 3. Quando NÃO vale a pena

É importante ser honesto sobre o custo dessa abordagem. Ela **não é gratuita**:

| Custo | Descrição |
|---|---|
| Setup inicial | Configurar Melos (ou pub workspaces), múltiplos `pubspec.yaml`, scripts de bootstrap |
| Decisões constantes | "Essa nova classe vai em qual package?" toda vez que uma feature nasce |
| CI/CD mais complexo | Pipelines precisam entender a estrutura de múltiplos packages |
| Ferramentas extras | Melos, `pubspec_overrides.yaml`, possíveis conflitos de versão de dependência entre packages |
| Curva de aprendizado | Novos devs no time precisam entender a estrutura antes de serem produtivos |

**Não vale a pena se:**
- O app é pequeno ou médio (poucas dezenas de telas).
- Existe apenas um time pequeno trabalhando no projeto.
- Não há plano realista de ter um segundo app reaproveitando código.
- O projeto está em fase de validação/MVP, onde a velocidade de iteração importa mais que a rigidez arquitetural.

Nesses cenários, o overhead de gerenciar múltiplos packages **supera** o benefício, porque build incremental, isolamento de times e reuso entre apps só compensam em escala.

---

## 4. Regra prática de decisão

> Comece simples. Migre quando sentir a dor.

1. **Fase inicial**: um único app, organizado por camadas dentro de `lib/` (`lib/core/`, `lib/features/`, `lib/shared/`). Isso já dá boa parte da organização sem o overhead de múltiplos packages.
2. **Sinal de que é hora de migrar**:
   - O build/hot reload começa a ficar visivelmente lento.
   - Surge um segundo app real que precisa reaproveitar código (design system, autenticação, cliente HTTP).
   - O time cresce e os conflitos de merge / acoplamento acidental entre features começam a incomodar de verdade.
3. **Migração incremental**: não precisa migrar tudo de uma vez. Comece extraindo o que é mais óbvio e estável primeiro — geralmente `design_system` e `core` — e vá extraindo features conforme fizer sentido.

---

## 5. Exemplo prático de estrutura

### 5.1 Árvore de pastas

```
my_monorepo/
├── apps/
│   └── my_app/                 # o app Flutter principal
├── packages/
│   ├── core/                   # utils, extensions, exceptions
│   ├── design_system/          # widgets, temas, cores
│   ├── network/                # dio/http client, interceptors
│   └── feature_auth/           # feature isolada (login, cadastro)
├── melos.yaml
├── pubspec.yaml
└── analysis_options.yaml
```

### 5.2 Configuração do Melos (`melos.yaml`, na raiz)

```yaml
name: my_monorepo

packages:
  - apps/**
  - packages/**

command:
  bootstrap:
    usePubspecOverrides: true

scripts:
  analyze:
    run: melos exec -- flutter analyze
    description: Roda o analyzer em todos os packages

  test:
    run: melos exec -- flutter test
    description: Roda os testes em todos os packages

  format:
    run: melos exec -- dart format .
    description: Formata todos os packages

  clean:
    run: melos exec -- flutter clean
    description: Limpa build de todos os packages
```

### 5.3 Criando um package

```bash
cd packages
flutter create --template=package core
```

`packages/core/pubspec.yaml`:
```yaml
name: core
description: Utilitários compartilhados

environment:
  sdk: ^3.4.0
  flutter: ">=3.19.0"

dependencies:
  flutter:
    sdk: flutter
```

### 5.4 Um package dependendo de outro

`packages/design_system/pubspec.yaml`:
```yaml
dependencies:
  flutter:
    sdk: flutter
  core:
    path: ../core
```

### 5.5 O app consumindo os packages

`apps/my_app/pubspec.yaml`:
```yaml
dependencies:
  flutter:
    sdk: flutter
  core:
    path: ../../packages/core
  design_system:
    path: ../../packages/design_system
  network:
    path: ../../packages/network
  feature_auth:
    path: ../../packages/feature_auth
```

### 5.6 Comandos do dia a dia

```bash
# instalar melos globalmente (uma vez só)
dart pub global activate melos

# bootstrap: linka os packages locais entre si
melos bootstrap

# rodar os scripts customizados definidos no melos.yaml
melos run analyze
melos run test
melos run format
```

---

## 6. Boas práticas adicionais

- **`usePubspecOverrides: true`**: o Melos cria automaticamente um `pubspec_overrides.yaml` em cada package para apontar as dependências locais entre si, sem que você precise editar manualmente `path:` em cada `pubspec.yaml` — isso facilita trocar entre "modo local" (desenvolvimento) e "modo publicado" (versão do pub.dev), se algum dia for necessário.
- **Comece por camadas técnicas**: `core`, `network`, `design_system` são os primeiros candidatos naturais a virar packages, porque raramente mudam de forma incompatível e são reusados por praticamente tudo.
- **Depois particione por features**: `feature_auth`, `feature_profile`, `feature_checkout`, etc. Isso é mais valioso quando o time cresce e feature squads precisam de fronteiras claras.
- **Evite dependência circular**: a regra de ouro é que camadas "de baixo" nunca dependem de camadas "de cima". Por exemplo, `feature_auth` pode depender de `core`, mas `core` **nunca** deve depender de `feature_auth`. Isso costuma ser modelado como uma hierarquia:

```
core  →  network  →  design_system  →  feature_*  →  app
```

  (cada seta lendo como "é usado por")

- **`analysis_options.yaml` compartilhado**: mantenha um único arquivo de regras de lint na raiz e faça cada package herdar dele (`include: ../../analysis_options.yaml`), para garantir consistência de estilo entre todos os packages.
- **CI ciente da estrutura**: configure o pipeline para rodar `melos bootstrap` antes de qualquer step, e considere usar os filtros de "packages alterados" do Melos para acelerar o CI em PRs que tocam poucos packages.

---

## 7. Resumo

| Você ganha | Você paga |
|---|---|
| Build incremental mais rápido | Setup e manutenção do Melos/workspaces |
| Fronteiras arquiteturais impostas pelo compilador | Decisão constante de "onde isso deveria morar?" |
| Testes mais rápidos e direcionados | CI/CD um pouco mais complexo |
| Reuso de código entre múltiplos apps | Curva de aprendizado para novos devs |
| Times trabalhando em paralelo com menos conflito | Overhead desnecessário se o projeto for pequeno |

A decisão não é binária "sempre use" ou "nunca use" — é uma questão de **escala e maturidade do projeto**. Comece simples, dentro de um único app bem organizado por camadas, e migre para packages separados quando sentir a dor real de build lento, acoplamento indevido, ou necessidade de reusar código entre apps.
