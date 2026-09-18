---
name: avaliar-projeto
description: Avalia a estrutura e o contexto do projeto atual (stack, pastas, convenções, documentação existente) e reporta um resumo, sem assumir nada fixo de um projeto específico. Use quando o usuário pedir para "avaliar o projeto", "entender a estrutura", "fazer um diagnóstico do repo" ou algo equivalente.
---

# Avaliar Projeto

Avalie o repositório atual (o diretório de trabalho corrente, não um projeto fixo) e reporte um diagnóstico direto na conversa. Não assuma stack, linguagem ou convenções de nenhum projeto específico — descubra tudo a partir do que existe no repo.

## Onde salvar o resultado

O resultado desta avaliação é sempre gravado em `.claude/projetos/{nome_projeto}/CLAUDE.md`, onde `{nome_projeto}` é o nome do diretório raiz do repositório atual. Esse arquivo é sobrescrito a cada execução da skill — ele reflete o estado mais recente, não um histórico.

## Passos

1. **Identificar stack e linguagem**
   - Procure arquivos de manifesto (`package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `composer.json`, `*.csproj`, etc.) para determinar linguagem, framework e dependências principais.
   - Note a versão/gerenciador de pacotes em uso.

2. **Mapear estrutura de pastas**
   - Liste os diretórios de primeiro e segundo nível relevantes (ignore `node_modules`, `.git`, build artifacts).
   - Identifique se a organização é por tipo (ex.: `components/`, `services/`) ou por feature/domínio.

3. **Levantar convenções observadas**
   - Convenção de nomes de arquivo (PascalCase, kebab-case, etc.).
   - Padrão de componentes/módulos (um por arquivo? classes ou funções? etc.), inferido a partir de exemplos reais no código, não suposição.
   - Presença de linter/formatter configurado (eslint, prettier, ruff, etc.) e se o código atual passa nele.

4. **Checar documentação e configuração existente**
   - Existe `CLAUDE.md` na raiz? Resuma o que ele já define.
   - Existe `.claude/agents/` ou `.claude/skills/` com conteúdo? Liste o que já está definido.
   - Existe documentação de arquitetura/produto (pasta `docs/`, `README.md` além do padrão)? Resuma o essencial.

5. **Salvar o resultado**
   - Monte o relatório em Markdown com as seções: Stack, Estrutura, Convenções observadas, Documentação existente, Lacunas/divergências.
   - Não sugira mudanças de arquitetura não pedidas — só reporte o estado atual e aponte inconsistências/lacunas objetivas.
   - Se o repo já tiver um `CLAUDE.md` na raiz, aponte explicitamente qualquer divergência entre o que ele descreve e o que você encontrou no código.
   - Grave (crie ou sobrescreva) o arquivo `.claude/projetos/{nome_projeto}/CLAUDE.md` com esse relatório, incluindo uma linha no topo indicando que foi gerado por `/avaliar-projeto` e a data.
   - Depois de salvar, mostre o mesmo resumo na conversa e informe o caminho do arquivo salvo.
