// Regras de negócio puras. Dinheiro sempre em centavos (inteiro).
export type Tx = { id: string; space_id: string; kind: 'income' | 'expense'; description: string; category: string; amount_cents: number; date: string; card_id: string | null }
export type Budget = { id: string; space_id: string; category: string; limit_cents: number }
export type Card = { id: string; space_id: string; name: string; closing_day: number; due_day: number; limit_cents: number }
export type Payment = { id: string; space_id: string; card_id: string; month: string; amount_cents: number; date: string }
export type Goal = { id: string; space_id: string; name: string; target_cents: number; saved_cents: number }
export type Debt = { id: string; space_id: string; name: string; total_cents: number; installments: number; paid_installments: number }
export type Data = { transactions: Tx[]; budgets: Budget[]; cards: Card[]; invoice_payments: Payment[]; goals: Goal[]; debts: Debt[] }

export const OPENING = 'Saldo inicial'
export const EXPENSE_CATEGORIES = ['Moradia', 'Mercado', 'Transporte', 'Saúde', 'Educação', 'Lazer', 'Dívidas', 'Outros']
export const INCOME_CATEGORIES = ['Salário', 'Renda extra', OPENING, 'Outros']

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const money = (cents: number) => brl.format(cents / 100)

/** Aceita "1.234,56", "1234,5", "R$ 10" e "10.50". Devolve null se não for um valor positivo. */
export function parseMoney(text: string): number | null {
  let s = text.replace(/R\$|\s/g, '')
  if (s.includes(',')) {
    if (!/^(\d+|\d{1,3}(\.\d{3})+),\d{0,2}$/.test(s)) return null
    s = s.replace(/\./g, '').replace(',', '.')
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '')
  else if (!/^\d+(\.\d{1,2})?$/.test(s)) return null
  const cents = Math.round(Number(s) * 100)
  return cents > 0 && cents <= 100_000_000_000 ? cents : null
}

const pad = (n: number) => String(n).padStart(2, '0')
export const today = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const monthOf = (date: string) => date.slice(0, 7)

export function addMonths(month: string, n: number) {
  const [y, m] = month.split('-').map(Number)
  const t = y * 12 + (m - 1) + n
  return `${Math.floor(t / 12)}-${pad((t % 12) + 1)}`
}
/** Mesma data n meses depois, limitada ao último dia do mês. */
export function shiftDate(date: string, n: number) {
  const month = addMonths(monthOf(date), n)
  const [y, m] = month.split('-').map(Number)
  return `${month}-${pad(Math.min(Number(date.slice(8)), new Date(y, m, 0).getDate()))}`
}
export const monthLabel = (month: string, style: 'long' | 'short' = 'long') => {
  const [y, m] = month.split('-').map(Number)
  const name = new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: style }).replace('.', '')
  const cap = name[0].toUpperCase() + name.slice(1)
  return style === 'long' ? `${cap} ${y}` : cap
}
export const dateLabel = (date: string) => `${date.slice(8)}/${date.slice(5, 7)}`

/** Divide um total em n parcelas; os centavos que sobram vão para as primeiras. */
export function split(total: number, n: number) {
  const base = Math.floor(total / n)
  return Array.from({ length: n }, (_, i) => base + (i < total - base * n ? 1 : 0))
}

/** Mês de fechamento da fatura: compra depois do dia de fechamento cai na seguinte. */
export const invoiceMonth = (date: string, closingDay: number) =>
  Number(date.slice(8)) > closingDay ? addMonths(monthOf(date), 1) : monthOf(date)
export const dueDate = (month: string, card: Pick<Card, 'closing_day' | 'due_day'>) =>
  `${card.due_day > card.closing_day ? month : addMonths(month, 1)}-${pad(card.due_day)}`

export function invoices(card: Card, data: Data) {
  const map = new Map<string, { month: string; total: number; paid: number; items: Tx[] }>()
  const get = (month: string) => map.get(month) ?? map.set(month, { month, total: 0, paid: 0, items: [] }).get(month)!
  for (const t of data.transactions) if (t.card_id === card.id) {
    const inv = get(invoiceMonth(t.date, card.closing_day)); inv.total += t.amount_cents; inv.items.push(t)
  }
  for (const p of data.invoice_payments) if (p.card_id === card.id) get(p.month).paid += p.amount_cents
  return [...map.values()].sort((a, b) => a.month.localeCompare(b.month))
}

const sum = (list: { amount_cents: number }[]) => list.reduce((s, t) => s + t.amount_cents, 0)

/** Dinheiro em conta: compras no cartão só saem quando a fatura é paga. */
export function balance(data: Data, on = today()) {
  const done = data.transactions.filter(t => t.date <= on)
  return sum(done.filter(t => t.kind === 'income'))
    - sum(done.filter(t => t.kind === 'expense' && !t.card_id))
    - sum(data.invoice_payments.filter(p => p.date <= on))
}

export function monthSummary(data: Data, month: string) {
  const list = data.transactions.filter(t => monthOf(t.date) === month)
  const income = sum(list.filter(t => t.kind === 'income' && t.category !== OPENING))
  const expenses = list.filter(t => t.kind === 'expense')
  const byCategory: Record<string, number> = {}
  for (const t of expenses) byCategory[t.category] = (byCategory[t.category] ?? 0) + t.amount_cents
  const expense = sum(expenses)
  return { income, expense, left: income - expense, byCategory, list }
}

/** Variação percentual; null quando não há base de comparação. */
export const pct = (cur: number, prev: number) => (prev > 0 ? ((cur - prev) / prev) * 100 : null)

/** Último dia considerado no saldo de um mês: hoje, se o mês já começou. */
export const monthEnd = (month: string) => (month >= monthOf(today()) ? today() : `${month}-31`)

/** Saldo no fim de cada dia do mês (até hoje, se for o mês atual). */
export function balanceSeries(data: Data, month: string) {
  const [y, m] = month.split('-').map(Number)
  const days = month === monthOf(today()) ? Number(today().slice(8)) : new Date(y, m, 0).getDate()
  return Array.from({ length: days }, (_, i) => {
    const date = `${month}-${pad(i + 1)}`
    return { date, value: balance(data, date) }
  })
}

/** Entradas e saídas dos últimos n meses, terminando em `month`. */
export const cashflow = (data: Data, month: string, n = 6) =>
  Array.from({ length: n }, (_, i) => {
    const m = addMonths(month, i - (n - 1)), s = monthSummary(data, m)
    return { month: m, income: s.income, expense: s.expense }
  })

/** Total de faturas ainda não pagas, de todos os cartões. */
export const openInvoices = (data: Data) =>
  data.cards.reduce((s, c) => s + invoices(c, data).reduce((t, i) => t + Math.max(0, i.total - i.paid), 0), 0)

/** CSV com ponto e vírgula e vírgula decimal, que o Excel em português abre direto. */
export function toCsv(list: Tx[]) {
  const q = (s: string) => `"${s.replace(/"/g, '""')}"`
  const rows = list.map(t => [t.date, t.kind === 'income' ? 'Receita' : 'Despesa', q(t.category), q(t.description), (t.amount_cents / 100).toFixed(2).replace('.', ',')].join(';'))
  return ['Data;Tipo;Categoria;Descrição;Valor', ...rows].join('\r\n')
}
