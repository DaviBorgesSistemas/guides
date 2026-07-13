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
- [10. Exemplo real: scripts Dart/PowerShell para projetos multi-flavor](#10-exemplo-real-scripts-dartpowershell-para-projetos-multi-flavor)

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

## 10. Exemplo real: scripts Dart/PowerShell para projetos multi-flavor

Quando o projeto tem **múltiplos apps (flavors) de white-label**, os aliases do `rps` não são suficientes: é preciso gerar arquivos (Kotlin, xcconfig, ícones) a partir de configuração por flavor. Nesses casos, o `pubspec.yaml` chama scripts `.dart` que fazem o trabalho pesado. Exemplo de estrutura (pasta `scripts/`):

```
scripts/
├── android_setup.dart          # gera MainActivity.kt, build.gradle e copia google-services.json do flavor
├── ios_setup.dart               # gera xcconfig, project.yml, copia plist e roda xcodegen
├── create-app.dart              # cria um novo flavor a partir de um flavor base (copia apps_configs/*)
├── generate_icons_android.dart  # gera ícones de launcher e notificação (múltiplas densidades)
├── generate_icons_ios.dart      # gera ícones de launcher iOS
├── pre_build.ps1                # injeta build_version no pubspec.yaml antes do build
├── post_build.ps1               # restaura o pubspec.yaml original após o build
├── templates/
│   └── MainActivity.kt.template # templates com placeholder __NAMESPACE__
├── MainApplication.kt.template
├── NotificationActivity.kt.template
└── SecureCallActivity.kt.template
```

### Ideia central

Cada flavor tem uma pasta em `apps_configs/<flavor>/` com um `app_config.yaml` (nome do app, `application_id`, keystore, etc.) e assets (ícones, `google-services.json`, `GoogleService-Info.plist`). Os scripts leem esse YAML e:

1. Substituem placeholders (`__NAMESPACE__`, `{{buildConfig}}`) em arquivos `.template`
2. Geram os arquivos nativos finais (`MainActivity.kt`, `build.gradle`, `.xcconfig`, `project.yml`)
3. Copiam assets específicos do flavor para dentro de `android/` e `ios/`

Ligando isso ao `pubspec.yaml`:

```yaml
scripts:
  setup:android: dart run scripts/android_setup.dart
  setup:ios: dart run scripts/ios_setup.dart
  new:flavor: dart run scripts/create-app.dart
```

Uso:

```bash
rps setup:android brbcard
rps setup:ios brbcard
rps new:flavor novoapp
```

### Build com versionamento dinâmico (PowerShell)

`pre_build.ps1` lê `build_version` de `build_settings.yaml`, substitui o placeholder `${BUILDNAMEVERSION}` no `pubspec.yaml`, faz backup do original (`pubspec_original.yaml`) e escreve a versão final. `post_build.ps1` restaura o `pubspec.yaml` original ao final, para não deixar o arquivo versionado com valores gerados. Esse par pre/post é o padrão para builds em CI que precisam injetar valores dinâmicos sem sujar o histórico do git.

### Quando adotar essa abordagem

Vale a pena montar scripts assim quando o projeto for **white-label** (múltiplos apps com o mesmo código-base, mudando apenas branding/configuração) — um único `rps setup:android <flavor>` substitui dezenas de passos manuais (editar `build.gradle`, regenerar ícones, copiar arquivos do Firebase) que seriam repetidos a cada novo app ou a cada configuração de ambiente.
