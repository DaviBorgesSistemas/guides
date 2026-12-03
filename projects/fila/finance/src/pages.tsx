import { useState } from 'react'
import * as L from './lib'
import { newId, store, type Table } from './store'
import { AreaChart, Card, CardVisual, CatIcon, Delete, Donut, Field, FlowBars, Form, Icon, Kpi, Progress } from './ui'

export type Props = { data: L.Data; month: string; spaceId: string; spaceName: string; run: (action: () => Promise<void>) => Promise<void> }

const amount = (text: string) => {
  const v = L.parseMoney(text)
  if (v === null) throw new Error('Informe um valor maior que zero, como 1.234,56.')
  return v
}
const MoneyInput = ({ name, label }: { name: string; label: string }) => <Field label={label}><input name={name} inputMode="decimal" placeholder="0,00" required /></Field>
const del = (run: Props['run'], table: Table, id: string) => () => void run(() => store.remove(table, id)).catch(() => {})
const Empty = ({ children }: { children: string }) => <p className="muted">{children}</p>

function BudgetList({ data, month }: Props) {
  const spent = L.monthSummary(data, month).byCategory
  return data.budgets.length
    ? <>{data.budgets.map(b => <Progress key={b.id} label={b.category} value={spent[b.category] ?? 0} max={b.limit_cents} />)}</>
    : <Empty>Nenhum limite definido ainda.</Empty>
}

function InvoiceList({ data, month }: Props) {
  if (!data.cards.length) return <Empty>Nenhum cartão cadastrado.</Empty>
  return <>{data.cards.map(c => {
    const inv = L.invoices(c, data).find(i => i.month === month)
    return <div className="row" key={c.id}><div><b>{c.name}</b><small>vence {L.dateLabel(L.dueDate(month, c))}</small></div><b>{L.money(inv ? inv.total - inv.paid : 0)}</b></div>
  })}</>
}

function GoalList({ data }: Props) {
  if (!data.goals.length && !data.debts.length) return <Empty>Nenhuma meta ou dívida.</Empty>
  return <>
    {data.goals.map(g => <Progress key={g.id} label={g.name} value={Math.min(g.saved_cents, g.target_cents)} max={g.target_cents} />)}
    {data.debts.map(d => <Progress key={d.id} label={d.name} value={d.paid_installments} max={d.installments} text={`${d.paid_installments} de ${d.installments} parcelas`} />)}
  </>
}

function Kpis({ data, month }: Props) {
  const cur = L.monthSummary(data, month), before = L.addMonths(month, -1), prev = L.monthSummary(data, before)
  const bal = L.balance(data, L.monthEnd(month))
  return <div className="kpis">
    <Kpi icon="wallet" tone="teal" label="Saldo em conta" value={L.money(bal)} delta={L.pct(bal, L.balance(data, `${before}-31`))} />
    <Kpi icon="down" tone="green" label="Receitas" value={L.money(cur.income)} delta={L.pct(cur.income, prev.income)} />
    <Kpi icon="up" tone="violet" label="Despesas" value={L.money(cur.expense)} delta={L.pct(cur.expense, prev.expense)} goodWhenDown />
    <Kpi icon="trend" tone="blue" label="Sobra do mês" value={L.money(cur.left)} delta={L.pct(cur.left, prev.left)} />
    <Kpi icon="card" tone="amber" label="Faturas em aberto" value={L.money(L.openInvoices(data))} hint="todos os cartões" />
  </div>
}

function Recent({ data, month }: Props) {
  const list = L.monthSummary(data, month).list.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
  return list.length ? <>{list.map(t => <div className="row" key={t.id}>
    <CatIcon category={t.category} kind={t.kind} />
    <div className="grow"><b>{t.description}</b><small>{L.dateLabel(t.date)} · {t.category}</small></div>
    <b className={t.kind}>{t.kind === 'income' ? '+' : '−'} {L.money(t.amount_cents)}</b>
  </div>)}</> : <Empty>Nada neste mês.</Empty>
}

export function Dashboard(p: Props) {
  const s = L.monthSummary(p.data, p.month), card = p.data.cards[0]
  const used = card ? L.invoices(card, p.data).reduce((t, i) => t + Math.max(0, i.total - i.paid), 0) : 0
  return <>
    <Kpis {...p} />
    <div className="grid12">
      <Card title="Saldo no mês" span={4}><AreaChart points={L.balanceSeries(p.data, p.month)} /></Card>
      <Card title="Despesas por categoria" span={4}><Donut byCategory={s.byCategory} /></Card>
      <Card title="Lançamentos recentes" span={4}><Recent {...p} /></Card>
      <Card title="Meus cartões" span={4}>{card && <CardVisual card={card} used={used} />}<InvoiceList {...p} /></Card>
      <Card title="Orçamento por categoria" span={4}><BudgetList {...p} /></Card>
      <Card title="Fluxo de caixa" span={4}><FlowBars rows={L.cashflow(p.data, p.month)} /></Card>
      <Card title="Metas e dívidas" span={12}><div className="goalgrid"><GoalList {...p} /></div></Card>
    </div>
  </>
}

const cents = (n: number) => (n / 100).toFixed(2).replace('.', ',')

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  a.click()
  URL.revokeObjectURL(url)
}

export function Transactions({ data, month, spaceId, run }: Props) {
  const [kind, setKind] = useState<L.Tx['kind']>('expense')
  const [cardId, setCardId] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [q, setQ] = useState(''), [cat, setCat] = useState('')
  const all = L.monthSummary(data, month).list.sort((a, b) => b.date.localeCompare(a.date))
  const list = all.filter(t => (!cat || t.category === cat) && t.description.toLowerCase().includes(q.trim().toLowerCase()))
  const editing = all.find(t => t.id === editId)
  const k = editing?.kind ?? kind
  const card = !editing && kind === 'expense' ? data.cards.find(c => c.id === cardId) : undefined
  const cats = [...new Set([...L.EXPENSE_CATEGORIES, ...L.INCOME_CATEGORIES])]
  return <div className="grid12">
    <Card title={editing ? 'Editar lançamento' : 'Novo lançamento'} span={4} action={editing && <button type="button" className="link" onClick={() => setEditId(null)}>Cancelar edição</button>}>
      {!editing && <div className="tabs">{(['expense', 'income'] as const).map(x => <button key={x} type="button" aria-pressed={kind === x} onClick={() => setKind(x)}>{x === 'expense' ? 'Despesa' : 'Receita'}</button>)}</div>}
      <Form key={editing?.id ?? 'novo'} submit={editing ? 'Salvar alterações' : 'Salvar lançamento'} onSubmit={async f => {
        const total = amount(f.amount)
        if (editing) {
          await run(() => store.update('transactions', editing.id, { description: f.description.trim(), amount_cents: total, date: f.date, category: f.category }))
          setEditId(null)
          return
        }
        const n = card ? Number(f.installments) : 1
        if (total < n) throw new Error('Valor pequeno demais para esse número de parcelas.')
        await run(() => store.insert('transactions', L.split(total, n).map((c, i) => ({
          id: newId(), space_id: spaceId, kind, category: f.category, card_id: card?.id ?? null, amount_cents: c,
          date: L.shiftDate(f.date, i), description: f.description.trim() + (n > 1 ? ` (${i + 1}/${n})` : ''),
        }))))
        setCardId('')
      }}>
        <Field label="Descrição"><input name="description" required maxLength={80} defaultValue={editing?.description} /></Field>
        <Field label={card ? 'Valor total' : 'Valor'}><input name="amount" inputMode="decimal" placeholder="0,00" required defaultValue={editing ? cents(editing.amount_cents) : undefined} /></Field>
        <Field label="Data"><input type="date" name="date" required defaultValue={editing?.date ?? L.today()} /></Field>
        <Field label="Categoria"><select name="category" key={k} defaultValue={editing?.category}>{(k === 'expense' ? L.EXPENSE_CATEGORIES : L.INCOME_CATEGORIES).map(c => <option key={c}>{c}</option>)}</select></Field>
        {!editing && kind === 'expense' && <Field label="Pagamento"><select value={cardId} onChange={e => setCardId(e.target.value)}><option value="">Conta ou dinheiro</option>{data.cards.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>}
        {card && <Field label="Parcelas"><select name="installments">{Array.from({ length: 24 }, (_, i) => <option key={i} value={i + 1}>{i + 1}x</option>)}</select></Field>}
        {editing?.card_id && <small>Compra no cartão: a fatura é recalculada com a nova data e valor.</small>}
      </Form>
    </Card>
    <Card title={`Lançamentos de ${L.monthLabel(month)}`} span={8} action={<button type="button" className="ghost" disabled={!list.length} onClick={() => download(`lancamentos-${month}.csv`, L.toCsv(list))}><Icon name="download" size={16} />Exportar CSV</button>}>
      <div className="filters">
        <label className="search"><Icon name="search" size={16} /><input type="search" placeholder="Buscar por descrição" aria-label="Buscar por descrição" value={q} onChange={e => setQ(e.target.value)} /></label>
        <select aria-label="Filtrar por categoria" value={cat} onChange={e => setCat(e.target.value)}><option value="">Todas as categorias</option>{cats.map(c => <option key={c}>{c}</option>)}</select>
      </div>
      {!list.length && <Empty>{all.length ? 'Nenhum lançamento com esse filtro.' : 'Nada neste mês.'}</Empty>}
      {list.map(t => <div className="row" key={t.id}>
        <CatIcon category={t.category} kind={t.kind} />
        <div className="grow"><b>{t.description}</b><small>{L.dateLabel(t.date)} · {t.category}{t.card_id && ' · cartão'}</small></div>
        <div className="end"><b className={t.kind}>{t.kind === 'income' ? '+' : '−'} {L.money(t.amount_cents)}</b>
          <span className="acts"><button type="button" className="link" aria-label={`Editar ${t.description}`} onClick={() => { setEditId(t.id); window.scrollTo(0, 0) }}>Editar</button><Delete label={t.description} onConfirm={del(run, 'transactions', t.id)} /></span></div>
      </div>)}
    </Card>
  </div>
}

export function Budgets(p: Props) {
  const { data, spaceId, run } = p
  return <div className="grid">
    <Card title="Limites do mês">
      <BudgetList {...p} />
      {data.budgets.map(b => <div className="row" key={b.id}><small>{b.category}: {L.money(b.limit_cents)}</small><Delete label={b.category} onConfirm={del(run, 'budgets', b.id)} /></div>)}
    </Card>
    <Card title="Definir limite">
      <Form submit="Salvar limite" onSubmit={async f => {
        const limit_cents = amount(f.limit), old = data.budgets.find(b => b.category === f.category)
        await run(() => old ? store.update('budgets', old.id, { limit_cents }) : store.insert('budgets', [{ id: newId(), space_id: spaceId, category: f.category, limit_cents }]))
      }}>
        <Field label="Categoria"><select name="category">{L.EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></Field>
        <MoneyInput name="limit" label="Limite mensal" />
      </Form>
    </Card>
  </div>
}

export function Cards({ data, spaceId, run }: Props) {
  return <div className="grid">
    {data.cards.map(c => {
      const list = L.invoices(c, data)
      const open = list.filter(i => i.total > i.paid)
      const used = open.reduce((s, i) => s + i.total - i.paid, 0)
      const inUse = list.length > 0
      return <Card key={c.id} title={c.name}>
        <CardVisual card={c} used={used} />
        <Progress label="Limite usado" value={used} max={c.limit_cents} />
        {!open.length && <Empty>Nenhuma fatura em aberto.</Empty>}
        {open.map(i => <div className="row" key={i.month}>
          <div><b>{L.monthLabel(i.month)}</b><small>vence {L.dateLabel(L.dueDate(i.month, c))}</small></div>
          <div className="end"><b>{L.money(i.total - i.paid)}</b>
            <button type="button" className="link" onClick={() => void run(() => store.insert('invoice_payments', [{ id: newId(), space_id: spaceId, card_id: c.id, month: i.month, amount_cents: i.total - i.paid, date: L.today() }])).catch(() => {})}>Marcar como paga</button></div>
        </div>)}
        <div className="row"><small>Fecha dia {c.closing_day} · vence dia {c.due_day}</small>{!inUse && <Delete label={c.name} onConfirm={del(run, 'cards', c.id)} />}</div>
      </Card>
    })}
    <Card title="Novo cartão">
      <Form submit="Adicionar cartão" onSubmit={async f => {
        await run(() => store.insert('cards', [{ id: newId(), space_id: spaceId, name: f.name.trim(), closing_day: Number(f.closing), due_day: Number(f.due), limit_cents: amount(f.limit) }]))
      }}>
        <Field label="Nome"><input name="name" required maxLength={40} /></Field>
        <MoneyInput name="limit" label="Limite" />
        <Field label="Dia do fechamento (1 a 28)"><input type="number" name="closing" min={1} max={28} required /></Field>
        <Field label="Dia do vencimento (1 a 28)"><input type="number" name="due" min={1} max={28} required /></Field>
      </Form>
    </Card>
  </div>
}

export function Goals({ data, spaceId, run }: Props) {
  return <div className="grid">
    <Card title="Metas">
      {!data.goals.length && <Empty>Nenhuma meta ainda.</Empty>}
      {data.goals.map(g => <div className="item" key={g.id}>
        <Progress label={g.name} value={Math.min(g.saved_cents, g.target_cents)} max={g.target_cents} />
        <Form submit="Guardar" onSubmit={async f => run(() => store.update('goals', g.id, { saved_cents: g.saved_cents + amount(f.add) }))}><MoneyInput name="add" label="Valor guardado agora" /></Form>
        <Delete label={g.name} onConfirm={del(run, 'goals', g.id)} />
      </div>)}
    </Card>
    <Card title="Dívidas">
      {!data.debts.length && <Empty>Nenhuma dívida cadastrada.</Empty>}
      {data.debts.map(d => {
        const next = L.split(d.total_cents, d.installments)[d.paid_installments]
        return <div className="item" key={d.id}>
          <Progress label={d.name} value={d.paid_installments} max={d.installments} text={`${d.paid_installments} de ${d.installments} parcelas`} />
          <div className="row">
            {next !== undefined
              ? <button type="button" className="link" onClick={() => void run(async () => {
                  await store.insert('transactions', [{ id: newId(), space_id: spaceId, kind: 'expense', category: 'Dívidas', card_id: null, amount_cents: next, date: L.today(), description: `${d.name} (${d.paid_installments + 1}/${d.installments})` }])
                  await store.update('debts', d.id, { paid_installments: d.paid_installments + 1 })
                }).catch(() => {})}>Pagar parcela de {L.money(next)}</button>
              : <b className="income">Quitada</b>}
            <Delete label={d.name} onConfirm={del(run, 'debts', d.id)} />
          </div>
        </div>
      })}
    </Card>
    <Card title="Nova meta">
      <Form submit="Criar meta" onSubmit={async f => run(() => store.insert('goals', [{ id: newId(), space_id: spaceId, name: f.name.trim(), target_cents: amount(f.target), saved_cents: 0 }]))}>
        <Field label="Nome"><input name="name" required maxLength={60} /></Field><MoneyInput name="target" label="Quanto quer juntar" />
      </Form>
    </Card>
    <Card title="Nova dívida">
      <Form submit="Cadastrar dívida" onSubmit={async f => run(() => store.insert('debts', [{ id: newId(), space_id: spaceId, name: f.name.trim(), total_cents: amount(f.total), installments: Number(f.n), paid_installments: 0 }]))}>
        <Field label="Nome"><input name="name" required maxLength={60} /></Field><MoneyInput name="total" label="Valor total" />
        <Field label="Número de parcelas"><input type="number" name="n" min={1} max={480} required /></Field>
      </Form>
    </Card>
  </div>
}

export function Reports(p: Props) {
  const s = L.monthSummary(p.data, p.month)
  const cats = Object.entries(s.byCategory).sort((a, b) => b[1] - a[1])
  return <div className="grid12">
    <Card title="Entradas e saídas nos últimos 6 meses" span={7}><FlowBars rows={L.cashflow(p.data, p.month)} /></Card>
    <Card title={`Para onde foi o dinheiro em ${L.monthLabel(p.month)}`} span={5}><Donut byCategory={s.byCategory} /></Card>
    <Card title="Detalhe por categoria" span={12}>
      {!cats.length && <Empty>Sem despesas neste mês.</Empty>}
      <div className="goalgrid">{cats.map(([c, v]) => <Progress key={c} label={c} value={v} max={s.expense} text={`${L.money(v)} · ${Math.round(v / s.expense * 100)}%`} />)}</div>
    </Card>
  </div>
}
