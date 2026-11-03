# Trilha Flutter Completa — do Zero ao Portfólio Profissional

> **Objetivo:** criar uma progressão clara de estudos em Flutter, saindo de apps simples de prática até apps de portfólio que impressionam recrutadores.
>
> **Observação:** nenhum app envolve finanças pessoais.
>
> **Próximo nível:** após concluir a Fase 2, estude os [Produtos SaaS Offline-First](../02-saas/produtos-offline-first.md) — sistemas reais com backend Golang, monetização e arquitetura de produto.

---

## Índice

- [Fase 1 — Apps Iniciais (Prática e Fundamentos)](#fase-1--apps-iniciais-prática-e-fundamentos)
  - [App 1 — To-Do App Simples](#app-1--to-do-app-simples)
  - [App 2 — App de Notas Básico](#app-2--app-de-notas-básico)
  - [App 3 — Contador de Hábitos Simples](#app-3--contador-de-hábitos-simples)
  - [App 4 — Lista de Compras](#app-4--lista-de-compras)
  - [App 5 — App de Clima](#app-5--app-de-clima)
  - [App 6 — App de Frases / Quotes](#app-6--app-de-frases--quotes)
  - [App 7 — Cronômetro / Timer](#app-7--cronômetro--timer)
  - [App 8 — Agenda Simples](#app-8--agenda-simples)
  - [App 9 — Checklist de Viagem](#app-9--checklist-de-viagem)
  - [App 10 — App de Lembretes](#app-10--app-de-lembretes)
- [Fase 2 — Apps Estratégicos (Portfólio Real)](#fase-2--apps-estratégicos-portfólio-real)
  - [App 11 — Notes Markdown App](#app-11--notes-markdown-app)
  - [App 12 — Habit Tracker Gamificado](#app-12--habit-tracker-gamificado)
  - [App 13 — App de Filmes & Séries](#app-13--app-de-filmes--séries)
  - [App 14 — Planner Diário Offline-First](#app-14--planner-diário-offline-first)
  - [App 15 — Pokédex / Enciclopédia Offline](#app-15--pokédex--enciclopédia-offline)
- [Backlog — Apps Extras e Projetos Web](#backlog--apps-extras-e-projetos-web)
- [Regra de Ouro do Portfólio](#regra-de-ouro-do-portfólio)
- [Como Estudar Este Material](#como-estudar-este-material)
- [Próximos Usos Deste Material](#próximos-usos-deste-material)

---

## Fase 1 — Apps Iniciais (Prática e Fundamentos)

**Objetivo:** ganhar fluidez, segurança e repertório técnico.

Esses apps são de prática. Não precisam estar todos públicos no GitHub.

### 📱 Lista de Apps

### App 1 — To-Do App Simples

**Objetivo**: aprender estrutura básica, listas e estado.

**Funcionalidades**

- Criar tarefa
- Marcar como concluída
- Remover tarefa
- Listar pendentes e concluídas

**Modelo**

```dart
class Task {
  final String id;
  final String title;
  final bool isDone;
}
```

**Tecnologias**

- Flutter
- setState ou Provider

---

### App 2 — App de Notas Básico

**Objetivo**: CRUD + persistência local.

**Funcionalidades**

- Criar / editar / excluir notas
- Listagem de notas
- Persistência local

**Modelo**

```dart
class Note {
  final String id;
  final String title;
  final String content;
  final DateTime createdAt;
  final DateTime updatedAt;
}
```

**Persistência**

- Hive (recomendado)
- SharedPreferences (aceitável)

---

### App 3 — Contador de Hábitos Simples

**Objetivo**: lógica de domínio básica.

**Funcionalidades**

- Criar hábito
- Marcar como concluído no dia
- Reset diário

**Modelo**

```dart
class Habit {
  final String id;
  final String title;
  final bool isCompletedToday;
  final DateTime lastCompletedDate;
}
```

---

### App 4 — Lista de Compras

**Objetivo**: listas com múltiplos estados.

**Funcionalidades**

- Criar item
- Editar item
- Marcar como comprado
- Remover item

**Modelo**

```dart
class ShoppingItem {
  final String id;
  final String name;
  final int quantity;
  final bool isBought;
}
```

---

### App 5 — App de Clima (Simples)

**Objetivo**: consumo de API e estados assíncronos.

**Funcionalidades**

- Buscar clima por cidade
- Exibir temperatura e condição
- Loading e erro

**Modelo**

```dart
class Weather {
  final String city;
  final double temperature;
  final String condition;
  final double feelsLike;
}
```

---

### App 6 — App de Frases / Quotes

**Objetivo**: fluidez em UI e estado leve.

**Funcionalidades**

- Exibir frase
- Atualizar frase
- Favoritar (opcional)

---

### App 7 — Cronômetro / Timer

**Objetivo**: controle de tempo e ciclo de vida.

**Funcionalidades**

- Iniciar / pausar / resetar
- Exibir tempo formatado

---

### App 8 — Agenda Simples

**Objetivo**: trabalhar com datas e horários.

**Funcionalidades**

- Criar evento
- Definir data e hora
- Listar eventos do dia

**Modelo**

```dart
class Event {
  final String id;
  final String title;
  final DateTime dateTime;
}
```

---

### App 9 — Checklist de Viagem

**Objetivo**: listas categorizadas e UX prática.

**Funcionalidades**

- Criar checklist
- Marcar itens
- Editar / remover

---

### App 10 — App de Lembretes

**Objetivo**: consolidar datas + notificações.

**Funcionalidades**

- Criar lembrete
- Definir data e hora
- Notificação local

**Modelo**

```dart
class Reminder {
  final String id;
  final String title;
  final DateTime dateTime;
}
```

---

## 🔹 FASE 2 — Apps Estratégicos (Portfólio Real)

Esses apps **devem estar públicos**, bem documentados e polidos.

---

### App 11 — Notes Markdown App

**Foco**: arquitetura + UX.

**Funcionalidades**

- Editor Markdown
- Preview em tempo real
- Busca
- Favoritos
- Dark Mode

**Arquitetura**

- Clean Architecture ou MVVM
- Feature-first

---

### App 12 — Habit Tracker Gamificado

**Foco**: lógica de domínio + produto.

**Funcionalidades**

- Streak
- Níveis
- Badges
- Histórico
- Gráficos

---

### App 13 — App de Filmes & Séries

**Foco**: APIs e performance.

**Funcionalidades**

- Listagem via API
- Busca
- Paginação
- Favoritos
- Cache local

---

### App 14 — Planner Diário Offline-First

**Foco**: engenharia e confiabilidade.

**Funcionalidades**

- Planejamento diário
- Tarefas recorrentes
- Notificações
- Histórico

**Persistência**

- SQLite (Drift/Floor)

---

### App 15 — Pokédex / Enciclopédia Offline

**Foco**: showcase técnico e visual.

**Funcionalidades**

- Catálogo grande
- Busca e filtros
- Offline total após sync
- Hero animations
- Design System próprio

---

## Backlog — Apps Extras e Projetos Web

Ideias que não entram na trilha principal, mas servem como próximos exercícios. A coluna **Encaixe** diz onde cada uma se conecta com a trilha.

### Apps mobile

| Ideia | Foco de aprendizado | Encaixe |
|---|---|---|
| Cotação de criptomoedas | API, atualização periódica, cache | Estende o App 13 |
| App estilo BuzzFeed (quizzes e listas) | Feed de conteúdo, compartilhamento | Fase 2 (UI) |
| App de chat | Tempo real; SDK sugerido: Sendbird | Fase 2 (arquitetura) |
| App de música | Player, playlists, cache offline | Fase 2 (offline) |
| Montar treino de academia | Domínio, progressão de carga | Estende o App 12 |
| Acompanhar peso (balança) | Gráficos de tendência | Estende o App 12 |
| Skoob / Oku (livros lidos / lendo / quero ler) — app e web | CRUD, busca em API de livros, metas, sync | Fase 2 (produto). Detalhes em [sistemas-para-recriar.md](../04-versoes/sistemas-para-recriar.md) |

> Aplicativo do tempo e gerenciador de tarefas já existem na trilha (App 5 e App 1). API de clima: <https://openweathermap.org/api>.

### Projetos web

| Ideia | Foco de aprendizado |
|---|---|
| Dashboard interativo com dados em tempo real | WebSocket/SSE, gráficos |
| Landing page otimizada / PWA | Performance, Lighthouse, offline |
| Gerenciador de tarefas com drag-and-drop | Estado complexo, DnD |
| Simulador de temas | Design tokens, CSS variables |
| SPA (Single Page Application) | Roteamento, estado, code splitting |
| Visualizador de código | Syntax highlight, editor |
| App de acessibilidade com leitura de tela | ARIA, a11y, WCAG |

---

## 🧠 Regra de Ouro do Portfólio

> **10 apps te ensinam Flutter.**
> **5 apps te dão emprego.**

---

## 📌 Como estudar este material

- Estude **fase 1** para ganhar fluidez
- Construa **fase 2** com calma e capricho
- Sempre finalize um app antes de iniciar outro
- Documente decisões técnicas

---

## 🚀 Próximos usos deste material

- Base de estudo diário
- Planejamento de cronograma (60–90 dias)
- Criação de READMEs profissionais
- Preparação para entrevistas Flutter

---

Fim da trilha.
