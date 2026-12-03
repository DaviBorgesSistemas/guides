import { createClient } from '@supabase/supabase-js'
import { OPENING, addMonths, monthOf, today, type Data } from './lib'

export type Space = { id: string; name: string; kind: 'pessoal' | 'casal' | 'familia' }
export type Table = keyof Data
export interface Store {
  spaces(): Promise<Space[]>
  createSpace(name: string, kind: Space['kind']): Promise<void>
  invite(spaceId: string, email: string): Promise<void>
  load(spaceId: string): Promise<Data>
  insert<T extends Table>(table: T, rows: Data[T]): Promise<void>
  update<T extends Table>(table: T, id: string, patch: Partial<Data[T][number]>): Promise<void>
  remove(table: Table, id: string): Promise<void>
}

export const newId = () => crypto.randomUUID()
const TABLES: Table[] = ['transactions', 'budgets', 'cards', 'invoice_payments', 'goals', 'debts']
const emptyData = (): Data => ({ transactions: [], budgets: [], cards: [], invoice_payments: [], goals: [], debts: [] })

// ---------- Modo demonstração: tudo fica neste navegador ----------
type Demo = { spaces: Space[]; data: Data }
const KEY = 'financas-demo-v1'

function seed(): Demo {
  const data = emptyData()
  const m = monthOf(today()), card = 'card-demo'
  data.cards.push({ id: card, space_id: 'casal', name: 'Cartão principal', closing_day: 3, due_day: 10, limit_cents: 800000 })
  const add = (month: string, kind: 'income' | 'expense', category: string, description: string, reais: number, day = 1, card_id: string | null = null) =>
    data.transactions.push({ id: newId(), space_id: 'casal', kind, category, description, amount_cents: reais * 100, date: `${month}-${String(day).padStart(2, '0')}`, card_id })
  add(addMonths(m, -5), 'income', OPENING, 'Saldo inicial', 3000)
  ;[5100, 5400, 4950, 6200, 5600].forEach((v, i) => {
    const month = addMonths(m, i - 5)
    add(month, 'income', 'Salário', 'Salários', 7000)
    add(month, 'expense', 'Outros', 'Despesas do mês', v, 15)
  })
  add(m, 'income', 'Salário', 'Salários', 9200)
  add(m, 'expense', 'Moradia', 'Aluguel', 2400)
  add(m, 'expense', 'Mercado', 'Supermercado', 920)
  add(m, 'expense', 'Transporte', 'Combustível', 340)
  add(m, 'expense', 'Lazer', 'Cinema e jantar', 320, 1, card)
  for (const [category, v] of [['Moradia', 2500], ['Mercado', 1600], ['Transporte', 800], ['Lazer', 500]] as const)
    data.budgets.push({ id: newId(), space_id: 'casal', category, limit_cents: v * 100 })
  data.goals.push({ id: newId(), space_id: 'casal', name: 'Viagem em família', target_cents: 1000000, saved_cents: 600000 })
  data.debts.push({ id: newId(), space_id: 'casal', name: 'Financiamento do carro', total_cents: 2880000, installments: 36, paid_installments: 18 })
  return { spaces: [{ id: 'pessoal', name: 'Pessoal', kind: 'pessoal' }, { id: 'casal', name: 'Casal', kind: 'casal' }, { id: 'familia', name: 'Família', kind: 'familia' }], data }
}

function demoStore(): Store {
  let db: Demo
  try { db = JSON.parse(localStorage.getItem(KEY) || 'null') || seed() } catch { db = seed() }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* sem armazenamento: vale só nesta sessão */ } }
  const rows = (t: Table) => db.data[t] as { id: string; space_id: string }[]
  return {
    async spaces() { return [...db.spaces] },
    async createSpace(name, kind) { db.spaces.push({ id: newId(), name, kind }); save() },
    async invite() { throw new Error('Convites só funcionam com o Supabase configurado.') },
    async load(id) {
      const out = emptyData()
      for (const t of TABLES) (out[t] as unknown[]) = rows(t).filter(r => r.space_id === id).map(r => ({ ...r }))
      return out
    },
    async insert(t, list) { rows(t).push(...list); save() },
    async update(t, id, patch) { Object.assign(rows(t).find(r => r.id === id)!, patch); save() },
    async remove(t, id) { (db.data[t] as unknown[]) = rows(t).filter(r => r.id !== id); save() },
  }
}

// ---------- Modo real: Supabase ----------
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
export const supabase = url && key ? createClient(url, key) : null

const check = <T,>({ data, error }: { data: T; error: { message: string } | null }) => {
  if (error) throw new Error(error.message)
  return data
}

function supabaseStore(sb: NonNullable<typeof supabase>): Store {
  return {
    async spaces() {
      check(await sb.rpc('accept_invites'))
      check(await sb.rpc('create_space', { p_name: 'Pessoal', p_kind: 'pessoal' })) // não duplica
      return check(await sb.from('spaces').select('id,name,kind').order('name')) as Space[]
    },
    async createSpace(name, kind) { check(await sb.rpc('create_space', { p_name: name, p_kind: kind })) },
    async invite(space_id, email) { check(await sb.from('space_invites').upsert({ space_id, email: email.trim().toLowerCase() })) },
    async load(spaceId) {
      const out = emptyData()
      await Promise.all(TABLES.map(async t => {
        const all: unknown[] = []
        for (let from = 0; ; from += 1000) {
          const page = check(await sb.from(t).select('*').eq('space_id', spaceId).order('id').range(from, from + 999)) ?? []
          all.push(...page)
          if (page.length < 1000) break
        }
        ;(out[t] as unknown[]) = all
      }))
      return out
    },
    async insert(t, list) { check(await sb.from(t).insert(list as never)) },
    async update(t, id, patch) { check(await sb.from(t).update(patch as never).eq('id', id)) },
    async remove(t, id) { check(await sb.from(t).delete().eq('id', id)) },
  }
}

export const store: Store = supabase ? supabaseStore(supabase) : demoStore()
