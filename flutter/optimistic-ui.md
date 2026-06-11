# Desenvolvimento Otimista – Guia de Referência (Flutter + Node.js)

## Índice

- [1. O que é desenvolvimento otimista?](#1-o-que-é-desenvolvimento-otimista)
- [2. Onde o otimismo aparece na prática](#2-onde-o-otimismo-aparece-na-prática)
- [3. Flutter: Optimistic UI](#3-flutter-optimistic-ui)
- [4. Flutter: fila local com retry (nível avançado)](#4-flutter-fila-local-com-retry-nível-avançado)
- [5. Backend: Optimistic Locking](#5-backend-optimistic-locking)
- [6. Fluxo completo Flutter ↔ Backend](#6-fluxo-completo-flutter--backend)
- [7. Implementação com SQL (Postgres)](#7-implementação-com-sql-postgres)
- [8. Implementação com Prisma](#8-implementação-com-prisma)
- [9. Tratando 409 Conflict no Flutter](#9-tratando-409-conflict-no-flutter)
- [10. Quando aplicar cada técnica](#10-quando-aplicar-cada-técnica)
- [11. Benefícios e riscos](#11-benefícios-e-riscos)
- [12. Checklist de implementação](#12-checklist-de-implementação)

---

## 1. O que é desenvolvimento otimista?

Desenvolvimento otimista é uma abordagem em que o sistema:

- Assume que **conflitos e falhas são raros**
- Evita travar ou bloquear recursos por precaução
- Mantém o fluxo rápido e fluido
- **Detecta e resolve problemas depois**, quando realmente acontecem

É o oposto da abordagem **pessimista**, que assume conflito como regra e usa travas preventivas (ex.: `SELECT FOR UPDATE` em banco de dados), bloqueando outros usuários enquanto uma operação está em andamento.

---

## 2. Onde o otimismo aparece na prática

| Técnica | Onde vive | Objetivo |
|---|---|---|
| **Optimistic UI** | Frontend (Flutter) | Atualizar a interface imediatamente, antes da confirmação do servidor |
| **Optimistic Locking** | Backend / banco de dados | Garantir que ninguém sobrescreva dados de outra pessoa sem perceber |

As duas técnicas são complementares: Optimistic UI melhora a experiência do usuário; Optimistic Locking garante a consistência dos dados.

---

## 3. Flutter: Optimistic UI

### Fluxo

Quando o usuário executa uma ação (curtir, favoritar, confirmar presença):

1. Salva o estado atual (para rollback)
2. Atualiza a UI **imediatamente**
3. Dispara a requisição para o backend
4. Se falhar → desfaz a mudança e notifica o usuário

### Exemplo: curtir um evento

```dart
class Event {
  final String id;
  final String title;
  bool liked;
  int likesCount;

  Event({
    required this.id,
    required this.title,
    required this.liked,
    required this.likesCount,
  });
}
```

```dart
Future<void> toggleLike(Event event) async {
  // 1) Salva estado anterior para possível rollback
  final previousLiked = event.liked;
  final previousLikesCount = event.likesCount;

  // 2) Atualiza UI imediatamente
  event.liked = !event.liked;
  event.likesCount += event.liked ? 1 : -1;
  notifyListeners(); // ou setState / ref.notifyListeners() no Riverpod

  try {
    // 3) Confirma no backend
    await api.toggleLike(event.id);
  } catch (e) {
    // 4) Rollback em caso de falha
    event.liked = previousLiked;
    event.likesCount = previousLikesCount;
    notifyListeners();
    showToast('Falha ao curtir. Tente novamente.');
  }
}
```

### Onde esse padrão é usado

- Instagram / X (curtir, retweet)
- WhatsApp (mensagem aparece "enviando" antes da confirmação)
- iFood / Uber (status atualiza antes da confirmação do servidor)

---

## 4. Flutter: fila local com retry (nível avançado)

Para cenários de conectividade instável, o Optimistic UI pode ser combinado com uma **fila de operações persistida localmente**.

### Fluxo

1. Usuário executa a ação
2. App atualiza a UI imediatamente
3. App persiste a operação localmente (Hive, SQLite, `shared_preferences`)
4. App tenta sincronizar com o backend (imediatamente se tiver conexão, ou na próxima oportunidade)
5. Em caso de falha, a fila reencaminha automaticamente (retry com backoff)

### Benefícios

- O app funciona offline ou com conexão ruim
- O usuário não perde ações por falha de rede
- A sincronização é transparente

### Ações adequadas para fila

- Curtir, favoritar, confirmar presença
- Enviar feedback ou avaliação
- Pequenas alterações repetíveis e idempotentes

> **Importante:** a fila local funciona bem para ações idempotentes (executar duas vezes tem o mesmo efeito que uma). Evite para operações financeiras ou com efeitos colaterais não reversíveis.

---

## 5. Backend: Optimistic Locking

Optimistic UI é experiência do usuário. Quem garante a **consistência real dos dados** é o backend.

### Problema

Dois usuários editando o mesmo registro simultaneamente, sem controle:

- Usuário A lê o registro na versão 7
- Usuário B lê o mesmo registro na versão 7
- Usuário A salva → versão vira 8
- Usuário B salva com os dados que leu na versão 7 → sobrescreve as alterações de A

### Solução: campo `version`

Adicione um campo de versão ao registro:

```sql
ALTER TABLE events ADD COLUMN version INT NOT NULL DEFAULT 1;
```

A versão é incrementada a cada atualização. O cliente deve enviar a versão que leu; o backend só salva se a versão ainda for a mesma.

---

## 6. Fluxo completo Flutter ↔ Backend

### GET: backend retorna a versão atual

```json
{
  "id": "evt_123",
  "title": "Culto Jovem",
  "date": "2026-02-10",
  "version": 7
}
```

### PUT/PATCH: Flutter envia a versão que leu

```json
{
  "title": "Culto Jovem - Especial",
  "date": "2026-02-10",
  "version": 7
}
```

### Backend valida antes de salvar

- Se `version` no banco ainda for `7` → atualiza e incrementa para `8` ✔
- Se `version` já for `8` (outra pessoa salvou antes) → retorna `409 Conflict` ✘

---

## 7. Implementação com SQL (Postgres)

```js
async function updateEvent(req, res) {
  const { id } = req.params;
  const { title, date, version } = req.body;

  const result = await db.query(
    `UPDATE events
     SET title = $1,
         date = $2,
         version = version + 1,
         updated_at = NOW()
     WHERE id = $3 AND version = $4
     RETURNING *`,
    [title, date, id, version]
  );

  if (result.rowCount === 0) {
    return res.status(409).json({
      message: 'Conflito: esse registro foi alterado por outra pessoa. Recarregue e tente novamente.',
    });
  }

  return res.json(result.rows[0]);
}
```

**Por que 409?** O status HTTP `409 Conflict` é o código semântico correto para indicar que a requisição entrou em conflito com o estado atual do recurso no servidor.

---

## 8. Implementação com Prisma

### Schema

```prisma
model Event {
  id        String   @id @default(uuid())
  title     String
  date      DateTime
  version   Int      @default(1)
  updatedAt DateTime @updatedAt
}
```

### Update com verificação de versão

```js
async function updateEvent(req, res) {
  const { id, title, date, version } = req.body;

  const updated = await prisma.event.updateMany({
    where: { id, version },
    data: {
      title,
      date,
      version: { increment: 1 },
    },
  });

  if (updated.count === 0) {
    return res.status(409).json({
      message: 'Conflito: esse registro foi alterado por outra pessoa.',
    });
  }

  return res.json({ success: true });
}
```

> `updateMany` é usado em vez de `update` porque permite verificar quantas linhas foram afetadas (`updated.count`). O `update` comum lançaria uma exceção se o registro não fosse encontrado, sem distinguir "não existe" de "versão divergente".

---

## 9. Tratando 409 Conflict no Flutter

Ao receber um `409`, o Flutter tem três estratégias:

| Estratégia | Complexidade | Experiência |
|---|---|---|
| **Exibir mensagem** — "Este registro foi alterado. Recarregue e tente novamente." | Baixa | Aceitável |
| **Recarregar e comparar** — busca a versão atual, mostra o que mudou e oferece opção de reaplicar | Média | Boa |
| **Merge automático campo a campo** — resolve conflitos automaticamente por campo | Alta | Excelente (mas raro de precisar) |

A estratégia 1 é suficiente para a maioria dos casos. A estratégia 3 só faz sentido em editores colaborativos em tempo real.

---

## 10. Quando aplicar cada técnica

### Optimistic UI (Flutter) — use para ações rápidas e reversíveis

- Curtir, favoritar, seguir
- Confirmar presença em eventos
- Aprovar ou rejeitar itens em uma lista de curadoria
- Reportar problemas
- Marcar notificações como lidas

### Optimistic Locking (Backend) — use para edições concorrentes

- Edição manual de registros compartilhados (ex.: dados de um evento por múltiplos curadores)
- Mudanças de status que podem ser disputadas (aprovado/rejeitado)
- Atribuição de responsável por uma tarefa
- Qualquer operação de escrita onde dois usuários possam editar o mesmo registro simultaneamente

---

## 11. Benefícios e riscos

### Benefícios

- UI rápida e responsiva — o usuário vê o resultado imediato da ação
- Escalabilidade — sem locks no banco, mais operações concorrentes são suportadas
- Menor latência percebida — a interface não espera a confirmação do servidor para reagir

### Riscos e como mitigar

| Risco | Mitigação |
|---|---|
| Conflitos de versão (409) | UX clara para o usuário entender o que aconteceu |
| Rollback visível e abrupto | Animação suave ao desfazer; mensagem explicativa |
| Fila offline com dados obsoletos | Expirar operações antigas; validar no backend antes de aplicar |

---

## 12. Checklist de implementação

### Flutter (Optimistic UI)

- [ ] Salvar o estado anterior antes de qualquer mutação
- [ ] Atualizar a UI imediatamente após a ação do usuário
- [ ] Chamar o backend de forma assíncrona
- [ ] Em caso de erro: restaurar o estado anterior e exibir mensagem
- [ ] (Avançado) Implementar fila local com retry para operações offline

### Backend (Optimistic Locking)

- [ ] Adicionar coluna `version INT NOT NULL DEFAULT 1` ao schema
- [ ] Incluir `version` na resposta de todos os endpoints GET
- [ ] Exigir `version` no body de todos os endpoints PUT/PATCH
- [ ] Usar `WHERE id = ? AND version = ?` na query de atualização
- [ ] Incrementar `version` como parte da mesma query de UPDATE
- [ ] Retornar `409 Conflict` quando `rowCount === 0` (versão divergente)
