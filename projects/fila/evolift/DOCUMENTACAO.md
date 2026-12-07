# Evolift — Acompanhamento de treino sem academia específica

> App (Flutter, offline) para registrar séries na academia, em casa ou na rua e acompanhar a evolução. Estado: **protótipo HTML navegável** ([prototipo-treino-livre.html](prototipo-treino-livre.html)) e prompts do Stitch ([STITCH-PROMPTS.md](STITCH-PROMPTS.md)). Sem código real ainda.

---

## 1. Visão

**Nome:** Evolift (evolução + *lift*, levantar), antes chamado de "Treino Livre". Logo: três faixas inclinadas formando um E ([logo.svg](logo.svg)). Cores "Brasa": degradê `#E8430C` → `#FF8A1F`. Falta conferir se o nome está livre nas lojas, em domínios e no INPI.

Para quem treina numa academia sem aplicativo (ou com um ruim) e para quem treina fora da academia.

**Em uma frase:** abrir, iniciar o treino e marcar cada série com um toque, vendo o que fez da última vez.

**Princípios**

1. **Funciona sem rotina e sem conta.** Dá para começar um treino vazio e montar na hora.
2. **Um toque por série.** Carga e repetições já vêm preenchidas.
3. **Offline.** Tudo fica no aparelho.
4. **Usável no meio do treino.** Uma mão, alvos grandes, números legíveis.

### Relação com o GymTag

| | Evolift | [GymTag](../gymtag/gymtag.md) |
|---|---|---|
| Público | Qualquer pessoa que treina | Alunos de uma academia com tags NFC |
| Identificar o exercício | Escolhe na lista | Aproxima o celular da máquina |
| Hardware | Nenhum | NFC, monitor cardíaco BLE, impressora |
| Visual | Identidade própria "Brasa" (laranja) | Azul-índigo |

O GymTag reaproveita o **núcleo** daqui: registro de séries, recorde, sugestão de carga, histórico e evolução. Por isso o núcleo deve ficar em Dart puro, sem depender de telas.

## 2. Triagem do protótipo

Proposta para revisar antes de implementar.

| Funcionalidade | Decisão | Motivo |
|---|---|---|
| Rotinas: criar, renomear, excluir, reordenar | Essencial | Base do app |
| Assistente de rotina (objetivo, dias, local) | Essencial | Evita a tela vazia no primeiro uso |
| Treino livre (sem rotina) | Essencial | Permite começar sem montar nada |
| Treino em andamento: séries, descanso, retomar | Essencial | Uso principal |
| Recorde e sugestão de progressão | Essencial | Motivo para voltar; o GymTag herda |
| Resumo ao finalizar | Essencial | Fecha o ciclo |
| Biblioteca (43 exercícios) e exercício próprio | Essencial | |
| Histórico, detalhe do treino e evolução por exercício | Essencial | |
| Recordes pessoais | Essencial | Sai quase de graça do histórico |
| Exportar CSV | Essencial | Sem conta, é o único backup |
| Adaptar a rotina ao local (Academia, Casa, Sem equipamento) | Depois | Bom diferencial, mas tem regras próprias |
| Cobertura muscular e metas semanais | Depois | Exige o desenho do corpo |
| Medidas corporais | Depois | Módulo independente |
| Calculadora de anilhas | Depois | Utilitário |
| Foto do exercício | Depois | Câmera, permissões e armazenamento |
| Calendário de dois meses | Depois | A lista e o gráfico semanal bastam |
| Libras e polegadas | Depois | Guardar sempre em kg e cm desde o início |
| Copiar rotina como texto | Depois | |
| Login Google/Apple e sincronização | **Cortar** | Exige backend; no protótipo é simulado |
| Seletor Masc./Fem. na cobertura | **Cortar** | Não altera nada no protótipo |
| Aviso "Todos os recursos estão liberados" | **Cortar** | Sobra de um plano pago que não existe |

## 3. MVP em uma página

1. Primeiro acesso: nome (opcional) e geração da rotina.
2. **Meu treino:** abas de rotinas, sugestão de qual fazer hoje, semana atual, botão "Iniciar treino".
3. **Treino em andamento:** marcar série, ajustar carga e repetições, descanso com aviso, adicionar exercício, retomar se sair do app.
4. **Finalizar:** duração, volume, séries, recordes e opção de salvar as cargas na rotina.
5. **Exercícios:** busca, filtro por músculo e equipamento, criar exercício, histórico e evolução.
6. **Estatísticas:** treinos por semana, lista de sessões, recordes.
7. **Perfil e ajustes:** nome, tela ligada, vibração, som, tema, exportar CSV, apagar dados.

**Pronto quando:** um treino completo pode ser registrado em modo avião, o app pode ser fechado no meio sem perder nada, e o histórico aparece correto depois.

## 4. Telas e navegação

Barra inferior: **Meu treino · Exercícios · Estatísticas · Perfil**.

| Tela | Conteúdo |
|---|---|
| Splash | [Logo](logo.svg), nome e "Seu treino, em qualquer lugar"; some sozinho em cerca de 2 s |
| Boas-vindas | Nome, "Começar" ou "Explorar com dados de exemplo" |
| Meu treino | Rotinas, cartão do dia, treino em andamento, lista de exercícios, adicionar, iniciar |
| Treino em andamento | Cronômetro, passos por exercício, última vez e recorde, séries, descanso |
| Editor de exercício | Séries, descanso, anotações, atalho para o histórico |
| Finalizar (folha) | Resumo e "Salvar cargas na rotina" |
| Exercícios | Mais usados, busca, filtros, lista, novo exercício |
| Detalhe do exercício | Abas Histórico e Evolução |
| Estatísticas | Atalhos para Treinos, Exercícios e Recordes |
| Treinos | Últimos 7 dias, média por semana, duração média, 12 semanas, linha do tempo |
| Detalhe do treino | Resumo, séries por exercício, excluir |
| Recordes | Melhor série por exercício e 1RM estimado |
| Perfil e Ajustes | Ver seção 3, item 7 |

## 5. Regras de negócio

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

- Exercícios por tempo começam com 30 s. Carga inicial: máquina 30 kg, barra 20 kg, halteres 10 kg, peso corporal 0.
- **Sugestão do dia:** a rotina seguinte à do último treino.

### Treino em andamento

- Só existe um. Iniciar outro pede para descartar o atual.
- Marcar uma série inicia o descanso. Na última série do exercício, avança para o próximo pendente; sem pendentes, abre o resumo.
- Ajustar uma série vale também para as seguintes ainda pendentes.
- Todo exercício mantém ao menos uma série.
- Só séries concluídas vão para o histórico. Sem nenhuma, o app oferece descartar.
- **Salvar cargas na rotina** (ligado por padrão) atualiza só os exercícios com todas as séries concluídas.

### Cálculos

- **Volume:** soma de carga × repetições. Exercícios por tempo não contam.
- **Recorde:** carga maior que todas as anteriores do mesmo exercício. A primeira vez não é recorde.
- **Sugestão:** se a última sessão cumpriu repetições e carga previstas, +2,5 kg; sem carga, +1 repetição.
- **1RM estimado (Epley):** carga × (1 + repetições ÷ 30).
- **Sequência:** semanas seguidas (de segunda a domingo) com pelo menos um treino; a semana atual ainda vazia não quebra a sequência.
- **Duração estimada:** séries × (40 s + descanso).

## 6. Problemas do protótipo a não repetir

| Problema | No app |
|---|---|
| A sugestão olha só as séries concluídas: fazer 1 de 4 séries já libera aumento de carga | Exigir o número de séries previsto |
| Em libras, a sugestão soma 2,5 kg e mostra "+5,5 lbs" | Incremento próprio por unidade |
| A calculadora de anilhas ignora a unidade e assume barra de 20 kg | Respeitar unidade e permitir escolher a barra |
| Recordes calcula o 1RM pela série mais pesada; a Evolução usa o maior 1RM | Usar o maior 1RM nos dois |
| Histórico ligado ao exercício pelo nome | Usar identificador fixo |
| Fontes carregadas da internet | Incluir Poppins e DM Mono no app |

## 7. Arquitetura proposta

Flutter, Hive e `go_router`, no mesmo padrão previsto para o GymTag.

```
lib/
├── core/            tema (tokens), rotas, inicialização do Hive
├── domain/          modelos e regras da seção 5, em Dart puro (herdado pelo GymTag)
├── data/            repositórios: rotinas, treinos, exercícios, ajustes
└── features/        home, player, exercises, stats, profile
```

### Modelo de dados

```dart
class Exercise {          // catálogo + criados pelo usuário
  final String id, name, muscle, equipment;
  final bool timed;       // true: conta segundos em vez de repetições
}

class Routine {
  final String id, name;
  final List<PlannedExercise> exercises;   // a ordem da lista é a ordem do treino
}

class PlannedExercise {
  final String exerciseId, notes;
  final int restSeconds;
  final List<SetEntry> sets;
}

class SetEntry {
  final int amount;       // repetições ou segundos
  final double weightKg;  // sempre em kg; converter só na tela
  final bool done;
}

class Workout {           // em andamento (finishedAt nulo) ou no histórico
  final String id, name;
  final String? routineId;
  final DateTime startedAt;
  final DateTime? finishedAt, restEndsAt;
  final List<PlannedExercise> exercises;
}
```

Gravar o treino em andamento a cada mudança. Recordes e estatísticas são calculados a partir do histórico, sem tabela própria. No GymTag, `Exercise` ganha o identificador da tag.

## 8. Roteiro

| Sprint | Entrega |
|---|---|
| 1 | Domínio com testes, Hive, tema e navegação |
| 2 | Rotinas, assistente e biblioteca |
| 3 | Treino em andamento, descanso e resumo |
| 4 | Histórico, evolução, recordes, ajustes e CSV |

## 9. Decisões em aberto

- O visual padrão é claro. O tema escuro entra no MVP?
- O Progride (pausado) vira uma evolução deste app?
