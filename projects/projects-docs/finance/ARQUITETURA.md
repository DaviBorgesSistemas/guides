# Finanças — Arquitetura

> Atualizado em 2026-12-08. Base: o código desta pasta (não há commit próprio; o projeto ainda não tem repositório separado).

## 1. Visão em camadas

```mermaid
flowchart LR
    A["React 19 + Vite: App.tsx, pages.tsx, ui.tsx"] --> B["store.ts: interface Store"]
    B --> C[("Demonstração: localStorage")]
    B --> D[("Supabase: Postgres + RLS")]
    A --> E["lib.ts: regras puras de dinheiro"]
```

- **Interface** ([src/App.tsx](../../fila/finance/src/App.tsx), [src/pages.tsx](../../fila/finance/src/pages.tsx), [src/ui.tsx](../../fila/finance/src/ui.tsx)): seis páginas, seletor de mês e de espaço, login. Toda gravação passa por `run`, que recusa uma segunda gravação enquanto a primeira não termina e recarrega os dados no fim.
- **Regras** ([src/lib.ts](../../fila/finance/src/lib.ts)): funções puras sobre os tipos `Tx`, `Card`, `Goal` e `Debt`. Não conhecem rede nem tela, por isso são testadas direto.
- **Acesso a dados** ([src/store.ts](../../fila/finance/src/store.ts)): uma interface `Store` (`spaces`, `createSpace`, `invite`, `load`, `insert`, `update`, `remove`) com duas implementações. Sem variáveis do Supabase, usa a demonstração, que guarda tudo no `localStorage`; com elas, usa o Supabase.
- **Banco** ([supabase/schema.sql](../../fila/finance/supabase/schema.sql)): tabelas, funções e políticas de RLS.
- **PWA** ([public/](../../fila/finance/public/)): manifesto e service worker.

## 2. Decisões

| Tema | Escolha | Descartado | Por quê |
|---|---|---|---|
| Cliente | React + Vite, PWA instalável | React Native com Expo | Uma base serve web e celular; Expo só se for preciso publicar nas lojas |
| Backend | Supabase (Postgres, auth e RLS) | API própria | Sem servidor para manter; o isolamento por espaço fica no banco |
| Dinheiro | Inteiro em centavos (`bigint`) | Decimal e float | Nunca arredonda errado |
| Compartilhamento | "Espaço" com membros e convites por e-mail | Contas ligadas entre si | Pessoal, casal e família usam o mesmo modelo |
| Modo sem banco | Demonstração em `localStorage`, mesma interface `Store` | Exigir Supabase | O app roda sem configurar e os dados de exemplo mostram o produto |
| Cache offline | Rede primeiro; cache só como reserva | Offline completo | Com o Supabase não há gravação sem internet; o cache só reabre o app |
| Estado | `useState` e recarga por espaço | Redux e React Query | O volume de dados é pequeno; uma resposta atrasada de outro espaço é ignorada |

## 3. Estrutura de pastas

```
finance/
  src/
    lib.ts          # regras de dinheiro, faturas, saldo, CSV
    store.ts        # interface Store: demonstração e Supabase
    App.tsx         # login, menu, seleção de espaço e mês
    pages.tsx       # Visão geral, Lançamentos, Orçamento, Cartões, Metas, Relatórios
    ui.tsx          # componentes de interface e gráficos
    styles.css      # tema "vidro e verde-água"
  supabase/schema.sql   # tabelas, funções e RLS
  tests/rls.test.ts     # permissões, num Postgres embutido (PGlite)
  public/               # manifesto PWA, service worker e ícones
  assets/               # logo e banner da documentação
```

## 4. Modelo de dados

| Entidade | Campos principais | Relações |
|---|---|---|
| `spaces` | name, kind (`pessoal`, `casal`, `familia`), owner | Um espaço pessoal por dono (índice único parcial) |
| `space_members` | space_id, user_id | Chave composta; define quem enxerga o espaço |
| `space_invites` | space_id, email em minúsculas | Convite pendente; some quando a pessoa entra |
| `cards` | name, closing_day e due_day (1 a 28), limit_cents | Pertence a um espaço |
| `transactions` | kind, description, category, amount_cents, date, card_id | `card_id` só em despesa; cartão e lançamento no mesmo espaço (FK composta) |
| `budgets` | category, limit_cents | Único por espaço e categoria |
| `invoice_payments` | card_id, month, amount_cents, date | Pagamento de uma fatura |
| `goals` | name, target_cents, saved_cents | |
| `debts` | name, total_cents, installments, paid_installments | `paid_installments` entre 0 e `installments` |

Todos os valores são `bigint` em centavos, com `check (> 0)`.

## 5. Fluxos de ponta a ponta

**Lançar uma compra no cartão.** O usuário lança a despesa com `card_id`; `invoiceMonth` decide a fatura pelo dia de fechamento. O orçamento do mês conta a compra na data da compra, mas o saldo só cai quando um `invoice_payments` é gravado. Se a gravação falhar, o erro aparece no topo e os dados são recarregados do servidor.

**Convidar outra pessoa.** O dono grava o e-mail em `space_invites`. No login da pessoa convidada, `accept_invites()` a inclui em `space_members` (só com e-mail confirmado) e apaga o convite. Por isso a confirmação de e-mail precisa ficar ligada no Supabase.

**Pagar parcela de dívida.** O app grava uma despesa e depois avança `paid_installments`, em duas chamadas separadas. Se a segunda falhar, a despesa fica e o contador não anda (ponto em aberto: tornar atômico no banco).

## 6. Integrações externas

| Serviço | Para quê | Configuração necessária |
|---|---|---|
| Supabase | Auth, Postgres e RLS | `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` em `.env` (ver [.env.example](../../fila/finance/.env.example)); URL do app em Authentication |
| Hospedagem estática | Publicar o `dist` | Comando `npm run build` e as duas variáveis; Vercel, Netlify ou Cloudflare Pages |

## 7. Segurança

- **Autorização no banco:** RLS ligado em todas as tabelas. `is_member(space_id)` é `security definer` com `search_path` vazio, e uma política única permite ler e escrever as tabelas de dados só a membros. Convites são restritos ao dono do espaço.
- **Chave pública:** o app usa só a chave `anon`; nunca a `service_role`.
- **Convites:** entram só com e-mail confirmado.
- **Validação:** limites no banco (`check`) e senha de no mínimo 8 caracteres no cadastro.
- **Dados:** não há dado sensível além de valores e e-mails; em modo demonstração tudo fica no navegador.

## 8. Testes e entrega

- `npm test` roda o Vitest: [src/lib.test.ts](../../fila/finance/src/lib.test.ts) cobre as regras de dinheiro e [tests/rls.test.ts](../../fila/finance/tests/rls.test.ts) executa o `schema.sql` num Postgres embutido (PGlite) com uma imitação mínima do auth, provando que cada pessoa só enxerga os espaços de que participa.
- `npm run build` roda `tsc --noEmit` e o build do Vite; a saída vai para `dist/`.
- O modo Supabase **não foi testado contra um projeto real**; as permissões foram testadas só no Postgres local. Não há CI nem deploy configurados.
