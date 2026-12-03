import { describe, it, expect } from 'vitest'
import { parseMoney, addMonths, shiftDate, split, invoiceMonth, dueDate, invoices, balance, monthSummary, type Data, type Card, type Tx } from './lib'

const card: Card = { id: 'c', space_id: 's', name: 'X', closing_day: 3, due_day: 10, limit_cents: 100000 }
const tx = (p: Partial<Tx>): Tx => ({ id: Math.random().toString(), space_id: 's', kind: 'expense', description: '', category: 'Mercado', amount_cents: 100, date: '2026-12-01', card_id: null, ...p })
const empty = (): Data => ({ transactions: [], budgets: [], cards: [card], invoice_payments: [], goals: [], debts: [] })

describe('dinheiro e datas', () => {
  it('lê valores no formato brasileiro', () => {
    expect(parseMoney('1.234,56')).toBe(123456)
    expect(parseMoney('R$ 10')).toBe(1000)
    expect(parseMoney('1.500')).toBe(150000)
    expect(parseMoney('10.50')).toBe(1050)
    for (const bad of ['', '0', '-5', 'abc', '1,234.5', '12,345']) expect(parseMoney(bad)).toBeNull()
  })
  it('soma meses e ajusta o fim do mês', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01')
    expect(addMonths('2026-01', -1)).toBe('2025-12')
    expect(shiftDate('2027-01-31', 1)).toBe('2027-02-28')
  })
  it('parcelas somam o total', () => expect(split(1000, 3)).toEqual([334, 333, 333]))
})
describe('cartões e saldo', () => {
  it('define a fatura pelo fechamento', () => {
    expect(invoiceMonth('2026-12-03', 3)).toBe('2026-12')
    expect(invoiceMonth('2026-12-04', 3)).toBe('2027-01')
    expect(dueDate('2026-12', card)).toBe('2026-12-10')
    expect(dueDate('2026-12', { closing_day: 25, due_day: 5 })).toBe('2027-01-05')
  })
  it('compra no cartão só afeta o saldo quando a fatura é paga', () => {
    const d = empty()
    d.transactions = [tx({ kind: 'income', category: 'Saldo inicial', amount_cents: 1000 }), tx({ amount_cents: 200 }), tx({ amount_cents: 300, card_id: 'c' }), tx({ amount_cents: 999, date: '2027-05-01' })]
    expect(balance(d, '2026-12-03')).toBe(800)
    d.invoice_payments = [{ id: 'p', space_id: 's', card_id: 'c', month: '2026-12', amount_cents: 300, date: '2026-12-03' }]
    expect(balance(d, '2026-12-03')).toBe(500)
    expect(invoices(card, d)[0]).toMatchObject({ total: 300, paid: 300 })
    expect(monthSummary(d, '2026-12')).toMatchObject({ income: 0, expense: 500 })
  })
})

import { pct, balanceSeries, cashflow, toCsv, openInvoices } from './lib'
describe('painel', () => {
  it('calcula variação sem dividir por zero', () => {
    expect(pct(110, 100)).toBeCloseTo(10)
    expect(pct(50, 100)).toBeCloseTo(-50)
    expect(pct(5, 0)).toBeNull()
  })
  it('série de saldo acumula dia a dia', () => {
    const d = empty()
    d.transactions.push(tx({ kind: 'income', amount_cents: 1000, date: '2020-03-02' }), tx({ amount_cents: 300, date: '2020-03-04' }))
    const s = balanceSeries(d, '2020-03')
    expect(s).toHaveLength(31)
    expect([s[0].value, s[1].value, s[3].value]).toEqual([0, 1000, 700])
  })
  it('fluxo de caixa ignora o saldo inicial e traz n meses', () => {
    const d = empty()
    d.transactions.push(tx({ kind: 'income', category: 'Saldo inicial', amount_cents: 9999, date: '2026-12-01' }), tx({ kind: 'income', category: 'Salário', amount_cents: 500, date: '2026-12-02' }))
    const f = cashflow(d, '2026-12', 3)
    expect(f.map(x => x.month)).toEqual(['2026-10', '2026-11', '2026-12'])
    expect(f[2].income).toBe(500)
  })
  it('soma faturas em aberto e escapa CSV', () => {
    const d = empty()
    d.transactions.push(tx({ card_id: 'c', amount_cents: 700, date: '2026-12-01', description: 'a "b"' }))
    d.invoice_payments.push({ id: 'p', space_id: 's', card_id: 'c', month: '2026-12', amount_cents: 200, date: '2026-12-10' })
    expect(openInvoices(d)).toBe(500)
    expect(toCsv(d.transactions)).toContain('"a ""b"""')
    expect(toCsv(d.transactions)).toContain(';7,00')
  })
})
