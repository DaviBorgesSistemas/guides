# Evolift — registro de treino sem academia específica

![Evolift: um toque por série, evolução à vista](assets/banner.svg)

| Ficha | |
|---|---|
| Estado | prototipo |
| Atualizado em | 2026-12-10 |
| Plataforma | Android (planejado), só pt-BR |
| Stack | Flutter, Hive e `go_router` (planejado); o protótipo é HTML |
| Código | ainda não há (só o [protótipo HTML](prototipo/evolift.html)) |

> **Fonte:** o documento anterior (`projects-docs/evolift/DOCUMENTACAO.md`, de antes de 2026-12-07) e os arquivos desta pasta. O protótipo não foi reaberto nesta revisão **(não verificado)**. Não existe código para conferir.

## 1. Visão

**Em uma frase:** abrir, iniciar o treino e marcar cada série com um toque, vendo o que foi feito da última vez.

**Nome:** Evolift (evolução + *lift*, levantar), antes "Treino Livre". Falta conferir se está livre nas lojas, em domínios e no INPI **(não verificado)**.

```mermaid
flowchart LR
    A["📱 Abrir"] --> B["▶️ Iniciar treino"]
    B --> C["✅ Marcar série<br/>(1 toque)"]
    C --> D["⏱️ Descanso"]
    D --> C
    C --> E["🏁 Finalizar"]
    E --> F["📈 Ver evolução"]
```

**Problema e público:** quem treina numa academia sem aplicativo (ou com um ruim) e quem treina em casa ou na rua.

**Princípios**

1. **Funciona sem rotina e sem conta.** Dá para começar um treino vazio e montar na hora.
2. **Um toque por série.** Carga e repetições já vêm preenchidas.
3. **Offline.** Tudo fica no aparelho.
4. **Usável no meio do treino.** Uma mão, alvos grandes, números legíveis.

### Relação com o Tagfit

| | Evolift | [Tagfit](../tagfit/DOCUMENTACAO.md) |
|---|---|---|
| Público | Qualquer pessoa que treina | Alunos de uma academia com tags NFC |
| Identificar o exercício | Escolhe na lista | Aproxima o celular da máquina |
| Hardware | Nenhum | NFC, monitor cardíaco BLE, impressora |
| Visual | Identidade própria "Brasa" (laranja) | Azul-índigo |

O Tagfit reaproveita o **núcleo** daqui: registro de séries, recorde, sugestão de carga, histórico e evolução. Por isso o núcleo deve ficar em Dart puro, sem depender de telas.

## 2. Escopo

Triagem **proposta**, a revisar antes de implementar.

| Funcionalidade | Triagem | Observação |
|---|---|---|
| Rotinas: criar, renomear, excluir, reordenar | essencial | Base do app |
| Assistente de rotina (objetivo, dias, local) | essencial | Evita a tela vazia no primeiro uso |
| Treino livre (sem rotina) | essencial | Permite começar sem montar nada |
| Treino em andamento: séries, descanso, retomar | essencial | Uso principal |
| Recorde e sugestão de progressão | essencial | Motivo para voltar; o Tagfit herda |
| Resumo ao finalizar | essencial | Fecha o ciclo |
| Biblioteca (43 exercícios) e exercício próprio | essencial | |
| Histórico, detalhe do treino e evolução por exercício | essencial | |
| Recordes pessoais | essencial | Sai quase de graça do histórico |
| Exportar CSV | essencial | Sem conta, é o único backup |
| Adaptar a rotina ao local (Academia, Casa, Sem equipamento) | depois | Bom diferencial, mas tem regras próprias |
| Cobertura muscular e metas semanais | depois | Exige o desenho do corpo |
| Medidas corporais | depois | Módulo independente |
| Calculadora de anilhas | depois | Utilitário |
| Foto do exercício | depois | Câmera, permissões e armazenamento |
| Calendário de dois meses | depois | A lista e o gráfico semanal bastam |
| Libras e polegadas | depois | Guardar sempre em kg e cm desde o início |
| Copiar rotina como texto | depois | |
| Login Google/Apple e sincronização | cortar | Exige backend; no protótipo é simulado |
| Seletor Masc./Fem. na cobertura | cortar | Não altera nada no protótipo |
| Aviso "Todos os recursos estão liberados" | cortar | Sobra de um plano pago que não existe |

**MVP:** registrar um treino completo, com rotinas, descanso, histórico, evolução, recordes e exportação CSV, tudo offline e sem conta. **Pronto quando** um treino completo puder ser registrado em modo avião, o app puder ser fechado no meio sem perder nada, e o histórico aparecer correto depois.

## 3. Telas e fluxos

Barra inferior: **Meu treino · Exercícios · Estatísticas · Perfil**.

| Tela | O que se faz nela |
|---|---|
| Splash | [Logo](assets/logo.svg), nome e "Seu treino, em qualquer lugar"; some sozinho em cerca de 2 s |
| Boas-vindas | Informar o nome, "Começar" ou "Explorar com dados de exemplo" |
| Meu treino | Trocar de rotina, ver o cartão do dia, retomar o treino em andamento, adicionar exercício, iniciar |
| Treino em andamento | Cronômetro, marcar séries, ajustar carga e repetições, descanso, ver última vez e recorde |
| Editor de exercício | Séries, descanso, anotações, atalho para o histórico |
| Finalizar (folha) | Resumo e "Salvar cargas na rotina" |
| Exercícios | Mais usados, busca, filtros por músculo e equipamento, novo exercício |
| Detalhe do exercício | Abas Histórico e Evolução |
| Estatísticas | Atalhos para Treinos, Exercícios e Recordes |
| Treinos | Últimos 7 dias, média por semana, duração média, 12 semanas, linha do tempo |
| Detalhe do treino | Resumo, séries por exercício, excluir |
| Recordes | Melhor série por exercício e 1RM estimado |
| Perfil e Ajustes | Nome, tela ligada, vibração, som, tema, exportar CSV, apagar dados |

**Fluxo principal**

```mermaid
flowchart TD
    S(["Splash"]) --> Q{"Primeiro acesso?"}
    Q -- sim --> W["Boas-vindas"] --> R["Gerar rotina"] --> H
    Q -- não --> H["Meu treino"]
    H -- "Iniciar" --> P["Treino em andamento"]
    P -- "marcar série" --> D["Descanso"] --> P
    P -- "última série" --> F["Finalizar"] --> H
    H --> EX["Exercícios"] --> DE["Detalhe do exercício"]
    H --> ST["Estatísticas"] --> TR["Treinos / Recordes"]
    H --> PF["Perfil"]
```

## 4. Regras de negócio

### Rotina

| Objetivo | Séries × repetições | Descanso |
|---|---|---|
| Hipertrofia | 4 × 10 | 75 s |
| Força | 5 × 5 | 120 s |
| Emagrecer | 3 × 15 | 30 s |

| Dias | Divisão |
|---|---|
| 2 | Superiores, Inferiores |
| 3 | Empurrar, Puxar, Pernas |
| 4, 5, 6 | Peito e tríceps, Costas e bíceps, Pernas, Ombros e core (com 5 ou 6 dias, o ciclo se repete) |

1. Exercícios por tempo começam com 30 s. Carga inicial: máquina 30 kg, barra 20 kg, halteres 10 kg, peso corporal 0.
2. **Sugestão do dia:** a rotina seguinte à do último treino.

### Treino em andamento

3. Só existe um. Iniciar outro pede para descartar o atual.
4. Marcar uma série inicia o descanso. Na última série do exercício, avança para o próximo pendente; sem pendentes, abre o resumo.
5. Ajustar uma série vale também para as seguintes ainda pendentes.
6. Todo exercício mantém ao menos uma série.
7. Só séries concluídas vão para o histórico. Sem nenhuma, o app oferece descartar.
8. **Salvar cargas na rotina** (ligado por padrão) atualiza só os exercícios com todas as séries concluídas.

### Cálculos

9. **Volume:** soma de carga × repetições. Exercícios por tempo não contam.
10. **Recorde:** carga maior que todas as anteriores do mesmo exercício. A primeira vez não é recorde.
11. **Sugestão de progressão:** se a última sessão cumpriu repetições e carga previstas, +2,5 kg; sem carga, +1 repetição.
12. **1RM estimado (Epley):** carga × (1 + repetições ÷ 30).
13. **Sequência:** semanas seguidas (segunda a domingo) com pelo menos um treino; a semana atual ainda vazia não quebra a sequência.
14. **Duração estimada:** séries × (40 s + descanso).

### Problemas do protótipo a não repetir

| Problema | No app |
|---|---|
| A sugestão olha só as séries concluídas: fazer 1 de 4 séries já libera aumento de carga | Exigir o número de séries previsto |
| Em libras, a sugestão soma 2,5 kg e mostra "+5,5 lbs" | Incremento próprio por unidade |
| A calculadora de anilhas ignora a unidade e assume barra de 20 kg | Respeitar a unidade e permitir escolher a barra |
| Recordes calcula o 1RM pela série mais pesada; a Evolução usa o maior 1RM | Usar o maior 1RM nos dois |
| Histórico ligado ao exercício pelo nome | Usar identificador fixo |
| Fontes carregadas da internet | Incluir Poppins e DM Mono no app |

## 5. Dados e arquitetura

Tudo fica no aparelho (Hive). As entidades são `Exercise`, `Routine`, `PlannedExercise`, `SetEntry` e `Workout`; recordes e estatísticas saem do histórico. O desenho está em [ARQUITETURA.md](ARQUITETURA.md).

## 6. Identidade visual

Tema **claro** padrão, sóbrio e acolhedor. O degradê "Brasa" (laranja) fica só em ação e progresso (botão primário, cartão do dia, anéis); controles ativos usam tinta escura. Cartões de 18px com fio de 1px, botões de 14px e chips em pílula. Fontes: **Poppins** e **DM Mono** (cronômetros e tags de músculo). Os tokens completos estão no design system de [STITCH-PROMPTS.md](STITCH-PROMPTS.md).

| Token | Hex | Uso |
|---|---|---|
| Superfície | `#FAF7F5` | fundo |
| Cartão | `#FFFFFF` | cartões |
| Acento | `#E8430C` → `#FF8A1F` | botões, cartão do dia, chips ativos |
| Tinta do acento | `#FDEADF` | ícones, tags, aba ativa |
| Texto / apagado | `#221712` / `#8F827B` | texto |
| Sucesso / perigo | `#1FB57A` / `#E5487D` | série feita, excluir |
| Recorde | `#A8780A` | selo de recorde |

**Marca:** três faixas inclinadas formando um **E**, em branco sobre o degradê ([logo.svg](assets/logo.svg)): movimento para a frente, que é a evolução da carga.

## 7. Como rodar ou visualizar

Abra [prototipo/evolift.html](prototipo/evolift.html) no navegador (arquivo único, sem build). Em tela larga aparece um painel com atalhos; o protótipo tem splash animado, transições entre telas, anel de descanso, contadores e gráficos animados (respeita `prefers-reduced-motion`). As fontes vêm da internet; sem rede, o protótipo usa fontes do sistema **(inferido)**. O estado fica em `localStorage` (chave `treinolivre.v2`).

**Cobertura das telas do Stitch** (as 26 de `prototipo/telas/`) e atalhos por hash `#tela[/variante]`. Telas simples usam os dados reais (ou os de exemplo, se ainda não houve primeiro acesso). Variantes e telas de detalhe usam dados de exemplo **só em memória** (não gravam no aparelho; recarregar sem hash volta aos dados reais).

| Arquivo do Stitch | Navegação normal | Rota direta |
|---|---|---|
| `splash` | Abrir o app | `#splash` (repete a animação) |
| `boas_vindas` | Primeiro acesso, ou Ajustes › Apagar todos os dados | `#welcome` |
| `meu_treino` | Aba Meu treino | `#home` |
| `meu_treino_vazio` | Excluir todas as rotinas | `#home/empty` |
| `meu_treino_em_andamento` | Iniciar treino e voltar (banner "Retomar") | `#home/active` |
| `nova_rotina` | Meu treino › Nova rotina | `#home/new-routine` |
| `treino_ativo` | Meu treino › Iniciar treino | `#player` |
| `editar_s_rie` | Treino ativo › toque na carga ou nas reps | `#player/edit-set` |
| `finalizar_treino` | Treino ativo › Finalizar treino | `#player/finish` |
| `editor_de_exerc_cio` | Meu treino › toque no exercício | `#editor` |
| `descanso_entre_s_ries` | Editor › Descanso | `#editor/rest` |
| `exerc_cios` | Aba Exercícios | `#exercises` |
| `novo_exerc_cio` | Exercícios › + | `#exercises/new` |
| `detalhe_hist_rico` | Exercícios › exercício | `#exercise` (ou `#exercise/history`) |
| `detalhe_evolu_o` | Detalhe do exercício › aba Evolução | `#exercise/evolution` |
| `detalhe_evolu_o_vazio` | Evolução com menos de 2 treinos | `#exercise/evolution-empty` |
| `estat_sticas` | Aba Estatísticas | `#stats` |
| `treinos` | Estatísticas › Treinos | `#workouts` |
| `pernas_sess_o` | Treinos › sessão | `#wdetail` |
| `recordes_pessoais` | Estatísticas › Recordes pessoais | `#records` |
| `recordes_pessoais_vazio` | Recordes sem nenhum treino | `#records/empty` |
| `cobertura_muscular` | Exercícios › cartão "Seu foco" | `#coverage` |
| `perfil` | Aba Perfil | `#profile` |
| `medidas` | Perfil › régua | `#measures` |
| `peso` | Medidas › Peso | `#mdetail` |
| `ajustes` | Perfil › engrenagem | `#config` |

Sem equivalente: nenhum. As cinco rotas de detalhe sem variante (`#player`, `#editor`, `#exercise`, `#wdetail`, `#mdetail`) abrem sobre uma sessão de exemplo (Supino, Crucifixo, treino de Pernas, Peso). O Stitch tem `nova_rotina` com o fundo de outra tela (cartão do dia "Treino A"); no protótipo a folha abre sobre o Meu treino real.

## 8. Roteiro

| Sprint | Entrega | Pronto quando |
|---|---|---|
| 1 | Domínio com testes, Hive, tema e navegação | As regras da seção 4 passam em testes de Dart puro |
| 2 | Rotinas, assistente e biblioteca | Uma rotina é criada e sobrevive ao fechar o app |
| 3 | Treino em andamento, descanso e resumo | Um treino completo é registrado em modo avião |
| 4 | Histórico, evolução, recordes, ajustes e CSV | O histórico e os recordes batem com os treinos feitos |

O `ROADMAP.md` só passa a ser obrigatório quando o app for lançado.

## 9. Pontos em aberto

- [ ] Revisar a triagem da seção 2 (hoje é só proposta).
- [ ] O tema escuro entra no MVP? O visual padrão é claro.
- [ ] O Progride (pausado) vira uma evolução deste app?
- [ ] Conferir o nome nas lojas, em domínios e no INPI.
- [ ] Gerar as telas no Stitch.

## 10. Arquivos e fontes

| Arquivo | Conteúdo |
|---|---|
| [ARQUITETURA.md](ARQUITETURA.md) | Proposta de camadas, pastas e modelo de dados |
| [STITCH-PROMPTS.md](STITCH-PROMPTS.md) | Design system e prompts de tela |
| [prototipo/evolift.html](prototipo/evolift.html) | Protótipo navegável |
| [assets/logo.svg](assets/logo.svg) | Logo |
| [assets/banner.svg](assets/banner.svg) | Banner |
| [design/design-system.html](design/design-system.html) e [design/storybook.html](design/storybook.html) | Design system (cores, fontes, formas) e catálogo de componentes, gerados de [design/design.json](design/design.json) com `node scripts/gtw proto projeto <pasta>` |
