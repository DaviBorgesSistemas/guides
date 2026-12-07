# Evolift — Arquitetura

> Atualizado em 2026-12-07. Base: **proposta, ainda sem código.** Visão de produto na [DOCUMENTACAO.md](DOCUMENTACAO.md).

## 1. Visão em camadas

Flutter, Hive e `go_router`, no mesmo padrão previsto para o Tagfit. O domínio fica em Dart puro para o Tagfit poder herdá-lo.

```mermaid
flowchart LR
    F["features<br/>telas e estado"] --> D["domain<br/>modelos e regras<br/>(Dart puro)"]
    R["data<br/>repositórios"] -- implementa --> D
    R --> H[("Hive<br/>no aparelho")]
    G["Tagfit"] -. reaproveita .-> D
```

## 2. Decisões

| Tema | Escolha | Descartado | Por quê |
|---|---|---|---|
| Persistência | Hive, 100% local | Backend e conta | Princípio "offline e sem conta"; o CSV é o backup |
| Domínio | Dart puro, sem Flutter | Regras dentro das telas | O Tagfit herda o núcleo |
| Unidades | Sempre kg e cm guardados | Guardar na unidade exibida | Evita o erro do protótipo em libras |
| Identificação | `exerciseId` fixo | Nome do exercício | Renomear não pode quebrar o histórico |
| Recordes e estatísticas | Calculados do histórico | Tabela própria | Uma fonte só, sem divergir |

## 3. Estrutura de pastas

```
lib/
├── core/            tema (tokens), rotas, inicialização do Hive
├── domain/          modelos e regras da seção 4 da DOCUMENTACAO, em Dart puro
├── data/            repositórios: rotinas, treinos, exercícios, ajustes
└── features/        home, player, exercises, stats, profile
```

## 4. Modelo de dados

| Entidade | Campos principais | Relações |
|---|---|---|
| `Exercise` | `id`, `name`, `muscle`, `equipment`, `timed` | Catálogo mais os criados pelo usuário |
| `Routine` | `id`, `name`, `exercises` | A ordem da lista é a ordem do treino |
| `PlannedExercise` | `exerciseId`, `notes`, `restSeconds`, `sets` | Pertence a uma rotina ou a um treino |
| `SetEntry` | `amount`, `weightKg`, `done` | `amount` é repetições ou segundos |
| `Workout` | `id`, `name`, `routineId?`, `startedAt`, `finishedAt?`, `restEndsAt?`, `exercises` | Em andamento quando `finishedAt` é nulo |

## 5. Fluxos de ponta a ponta

**Treino em andamento:** o treino é gravado a cada mudança. Se o app for fechado ou morto no meio, ao abrir o `Workout` com `finishedAt` nulo é retomado, com o descanso restante calculado por `restEndsAt`. Ao finalizar, só as séries concluídas entram no histórico; sem nenhuma, o app oferece descartar.

## 6. Integrações externas

Nenhuma. O app não usa rede, e as fontes (Poppins e DM Mono) entram como asset, ao contrário do protótipo.

## 7. Segurança

Sem conta e sem dados sensíveis além do histórico de treino, que fica no aparelho. A exportação em CSV é a única saída de dados, e só por ação do usuário.

## 8. Testes e entrega

Sprint 1 cobre o domínio com testes de Dart puro (recorde, 1RM, sugestão, sequência e duração). Entrega, CI e publicação ainda não definidos.
