import { useEffect, useState, type FormEvent, type PointerEvent, type ReactNode } from 'react'
import * as L from './lib'
import { money, type Card as CardT } from './lib'

export const Card = ({ title, children, span, action }: { title: string; children: ReactNode; span?: number; action?: ReactNode }) =>
  <section className="card" style={span ? { gridColumn: `span ${span}` } : undefined}><div className="card-head"><h2>{title}</h2>{action}</div>{children}</section>

export function Progress({ label, value, max, text }: { label: string; value: number; max: number; text?: string }) {
  const over = value > max
  return <div className={over ? 'progress over' : 'progress'}>
    <div><span>{label}{over && ' · estourou'}</span><span>{text ?? `${money(value)} de ${money(max)}`}</span></div>
    <div className="track" role="progressbar" aria-label={label} aria-valuenow={Math.min(100, Math.round(value / max * 100))} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${Math.min(100, value / max * 100)}%` }} />
    </div>
  </div>
}

export const Field = ({ label, children }: { label: string; children: ReactNode }) => <label className="field"><span>{label}</span>{children}</label>

/** Formulário que lê os campos por nome, mostra o erro e limpa ao salvar. */
export function Form({ submit, onSubmit, children }: { submit: string; onSubmit: (f: Record<string, string>) => Promise<void>; children: ReactNode }) {
  const [error, setError] = useState(''), [busy, setBusy] = useState(false)
  async function handle(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setBusy(true); setError('')
    try { await onSubmit(Object.fromEntries(new FormData(form)) as Record<string, string>); form.reset() }
    catch (err) { setError((err as Error).message) }
    setBusy(false)
  }
  return <form className="form" onSubmit={handle}>{children}<button className="primary" disabled={busy}>{submit}</button>{error && <p role="alert" className="error">{error}</p>}</form>
}

/** Excluir pede um segundo toque. */
export function Delete({ label, onConfirm }: { label: string; onConfirm: () => void }) {
  const [armed, setArmed] = useState(false)
  return <button type="button" className={armed ? 'link danger' : 'link'} aria-label={`Excluir ${label}`} onBlur={() => setArmed(false)}
    onClick={e => { if (armed) onConfirm(); else { e.currentTarget.focus(); setArmed(true) } }}>{armed ? 'Confirmar' : 'Excluir'}</button>
}

const ICONS: Record<string, string> = {
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', swap: 'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7',
  wallet: 'M4 7h15a1 1 0 011 1v10a1 1 0 01-1 1H5a2 2 0 01-2-2V6a2 2 0 012-2h12M16 13h.01', card: 'M3 6h18v12H3zM3 10h18M6 15h4',
  target: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8z', bars: 'M5 20V10M12 20V4M19 20v-7',
  pie: 'M12 3v9h9a9 9 0 11-9-9zM15 3.5A9 9 0 0120.5 9H15V3.5z', trend: 'M3 17l6-6 4 4 8-8M15 7h6v6', down: 'M12 5v14M6 13l6 6 6-6',
  up: 'M12 19V5M6 11l6-6 6 6', home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', bag: 'M6 8h12l-1 12H7L6 8zM9 8a3 3 0 016 0',
  car: 'M5 16v-5l2-5h10l2 5v5M3 16h18M7.5 16v2M16.5 16v2', heart: 'M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z',
  book: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5zM8 7h7', star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z',
  dots: 'M5 12h.01M12 12h.01M19 12h.01', search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-5-5', download: 'M12 4v12M6 11l6 6 6-6M4 20h16',
  edit: 'M4 20h4L19 9l-4-4L4 16v4z', plus: 'M12 5v14M5 12h14', coin: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v10M9.5 9.5h4a1.5 1.5 0 010 3h-3a1.5 1.5 0 000 3h4',
}
export const Icon = ({ name, size = 18 }: { name: string; size?: number }) =>
  <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name] ?? ICONS.dots} /></svg>

const CAT_ICON: Record<string, string> = { Moradia: 'home', Mercado: 'bag', Transporte: 'car', 'Saúde': 'heart', 'Educação': 'book', Lazer: 'star', 'Dívidas': 'card', 'Salário': 'wallet', 'Renda extra': 'trend', 'Saldo inicial': 'coin' }
export const CatIcon = ({ category, kind }: { category: string; kind: 'income' | 'expense' }) =>
  <span className={`cat ${kind}`}><Icon name={CAT_ICON[category] ?? 'dots'} /></span>

export const PALETTE = ['#0F9D8F', '#5B8DEF', '#7FD1CB', '#F2A65A', '#A9B8F5', '#E36B6B', '#2F6F8F', '#9AA7B0']
export const catColor = (c: string) => PALETTE[Math.max(0, L.EXPENSE_CATEGORIES.indexOf(c)) % PALETTE.length]

/** Valor monetário que sobe de zero até o texto final; com movimento reduzido, aparece direto. */
export function Num({ text }: { text: string }) {
  const [shown, setShown] = useState(text)
  useEffect(() => {
    const m = text.match(/^(\D*)(\d[\d.,]*)(.*)$/)
    if (!m || matchMedia('(prefers-reduced-motion:reduce)').matches) return setShown(text)
    const n = parseFloat(m[2].replace(/\./g, '').replace(',', '.')), dec = (m[2].split(',')[1] ?? '').length
    if (!n) return setShown(text)
    let raf = 0
    const t0 = performance.now(), step = (now: number) => {
      const p = Math.min(1, (now - t0) / 900)
      setShown(m[1] + (n * (1 - (1 - p) ** 3)).toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[3])
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [text])
  return <>{shown}</>
}

/** Cartão de indicador: valor grande e variação contra o período anterior. */
export function Kpi({ icon, tone, label, value, delta, goodWhenDown, hint }: { icon: string; tone: string; label: string; value: string; delta?: number | null; goodWhenDown?: boolean; hint?: string }) {
  const good = delta == null ? true : goodWhenDown ? delta <= 0 : delta >= 0
  return <div className="card kpi">
    <span className={`kpi-icon ${tone}`}><Icon name={icon} size={20} /></span>
    <div><small>{label}</small><strong><Num text={value} /></strong>
      {delta != null ? <span className={good ? 'delta good' : 'delta bad'}>{delta >= 0 ? '▲' : '▼'} {Math.abs(delta).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% <i>vs mês anterior</i></span>
        : <span className="delta"><i>{hint ?? 'sem mês anterior para comparar'}</i></span>}
    </div>
  </div>
}

/** Saldo ao longo do mês, com valor ao passar o mouse ou o dedo. */
export function AreaChart({ points }: { points: { date: string; value: number }[] }) {
  const [hover, setHover] = useState<number | null>(null)
  if (points.length < 2) return <p className="muted">O gráfico aparece a partir do segundo dia do mês.</p>
  const W = 600, H = 190, vals = points.map(p => p.value), lo = Math.min(0, ...vals), hi = Math.max(1, ...vals), span = hi - lo || 1
  const x = (i: number) => (i / (points.length - 1)) * W, y = (v: number) => H - 8 - ((v - lo) / span) * (H - 24)
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join('')
  const at = hover ?? points.length - 1
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setHover(Math.max(0, Math.min(points.length - 1, Math.round((e.clientX - r.left) / r.width * (points.length - 1)))))
  }
  return <div className="area" onPointerMove={move} onPointerLeave={() => setHover(null)}>
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`Saldo de ${money(points[0].value)} a ${money(points[points.length - 1].value)}`}>
      <defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0F9D8F" stopOpacity=".28" /><stop offset="1" stopColor="#0F9D8F" stopOpacity="0" /></linearGradient></defs>
      {[0.25, 0.5, 0.75].map(f => <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} className="gridline" />)}
      <path d={`${line}L${W} ${H}L0 ${H}Z`} fill="url(#fill)" />
      <path d={line} className="stroke" />
    </svg>
    <span className="dot" style={{ left: `${at / (points.length - 1) * 100}%`, top: `${y(points[at].value) / H * 100}%` }} />
    <div className="tip" style={{ left: `clamp(60px, ${at / (points.length - 1) * 100}%, calc(100% - 60px))` }}><small>{L.dateLabel(points[at].date)}</small><b>{money(points[at].value)}</b></div>
    <div className="axis"><span>{L.dateLabel(points[0].date)}</span><span>{L.dateLabel(points[Math.floor(points.length / 2)].date)}</span><span>{L.dateLabel(points[points.length - 1].date)}</span></div>
  </div>
}

/** Rosca de despesas por categoria, com legenda e percentual. */
export function Donut({ byCategory }: { byCategory: Record<string, number> }) {
  const list = Object.entries(byCategory).sort((a, b) => b[1] - a[1]), total = list.reduce((s, [, v]) => s + v, 0)
  if (!total) return <p className="muted">Sem despesas neste mês.</p>
  let acc = 0
  return <div className="donut">
    <div className="ring">
      <svg viewBox="0 0 36 36" role="img" aria-label="Despesas por categoria">
        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#E6EEF0" strokeWidth="4.2" />
        {list.map(([c, v]) => {
          const len = v / total * 100, draw = Math.max(0, len - 0.6)
          const el = <circle key={c} cx="18" cy="18" r="15.915" fill="none" stroke={catColor(c)} strokeWidth="4.2" strokeDasharray={`${draw} ${100 - draw}`} strokeDashoffset={25 - acc} />
          acc += len
          return el
        })}
      </svg>
      <div><b><Num text={money(total)} /></b><small>Total</small></div>
    </div>
    <ul>{list.map(([c, v]) => <li key={c}><i style={{ background: catColor(c) }} /><span>{c}</span><b>{money(v)}</b><small>{Math.round(v / total * 100)}%</small></li>)}</ul>
  </div>
}

/** Entradas (verde) e saídas (vermelho) por mês. */
export function FlowBars({ rows }: { rows: { month: string; income: number; expense: number }[] }) {
  const max = Math.max(1, ...rows.flatMap(r => [r.income, r.expense]))
  return <>
    <div className="flow">{rows.map(r => <div key={r.month} title={`Entradas ${money(r.income)} · Saídas ${money(r.expense)}`}>
      <div className="pair"><i className="in" style={{ height: `${r.income / max * 100}%` }} /><i className="out" style={{ height: `${r.expense / max * 100}%` }} /></div>
      <small>{L.monthLabel(r.month, 'short')}</small>
    </div>)}</div>
    <div className="legend"><span><i className="in" />Entradas</span><span><i className="out" />Saídas</span></div>
  </>
}

/** Cartão de crédito ilustrado com o limite usado. */
export function CardVisual({ card, used }: { card: CardT; used: number }) {
  return <div className="ccard">
    <div className="row"><b>{card.name}</b><Icon name="card" size={22} /></div>
    <div><small>Limite usado</small><strong>{money(used)}</strong><small>de {money(card.limit_cents)}</small></div>
    <div className="row"><small>Fecha dia {card.closing_day}</small><small>Vence dia {card.due_day}</small></div>
  </div>
}
