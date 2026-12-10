import { useCallback, useEffect, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { addMonths, monthLabel, monthOf, today, type Data } from './lib'
import { store, supabase, type Space } from './store'
import { Budgets, Cards, Dashboard, Goals, Reports, Transactions } from './pages'
import { Card, Field, Form, Icon } from './ui'

const PAGES = [
  ['Visão geral', 'Início', Dashboard, 'grid'], ['Lançamentos', 'Lançar', Transactions, 'swap'], ['Orçamento', 'Orçamento', Budgets, 'wallet'],
  ['Cartões', 'Cartões', Cards, 'card'], ['Metas e dívidas', 'Metas', Goals, 'target'], ['Relatórios', 'Relatórios', Reports, 'bars'],
] as const

function Brand() {
  return <div className="login-brand"><span className="logo"><Icon name="coin" size={22} /></span><strong>Finanças</strong></div>
}

function Login({ onDemo }: { onDemo?: () => void }) {
  const [signup, setSignup] = useState(false), [note, setNote] = useState(''), [show, setShow] = useState(false)
  const [email, setEmail] = useState('')
  async function reset() {
    if (!email) return setNote('Digite seu e-mail acima e toque em "Esqueci a senha" de novo.')
    const { error } = await supabase!.auth.resetPasswordForEmail(email)
    setNote(error ? error.message : 'Se o e-mail existir, enviamos o link para criar uma nova senha.')
  }
  return <main className="login">
    <section className="card login-card">
      <Brand />
      <div><h1>{onDemo ? 'Bem-vindo' : signup ? 'Criar conta' : 'Entrar'}</h1>
        <small>{onDemo ? 'Controle suas finanças pessoais, de casal e de família.' : 'Seus dados financeiros ficam protegidos por login.'}</small></div>
      {onDemo ? <>
        <button className="primary" onClick={onDemo}>Entrar na demonstração</button>
        <p className="login-note"><Icon name="coin" size={16} />Modo demonstração: sem senha, com dados de exemplo salvos só neste aparelho. O login real é ativado ao configurar o Supabase (veja o README).</p>
      </> : <>
        <Form key={String(signup)} submit={signup ? 'Criar conta' : 'Entrar'} onSubmit={async f => {
          const cred = { email: f.email.trim(), password: f.password }
          const { error } = signup ? await supabase!.auth.signUp(cred) : await supabase!.auth.signInWithPassword(cred)
          if (error) throw new Error(error.message)
          if (signup) setNote('Confira seu e-mail para confirmar a conta.')
        }}>
          <Field label="E-mail"><input type="email" name="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></Field>
          <Field label="Senha"><span className="pw"><input type={show ? 'text' : 'password'} name="password" minLength={8} autoComplete={signup ? 'new-password' : 'current-password'} required />
            <button type="button" className="link" aria-pressed={show} onClick={() => setShow(!show)}>{show ? 'Ocultar' : 'Mostrar'}</button></span></Field>
        </Form>
        {note && <p role="status" className="login-note">{note}</p>}
        <div className="row">
          <button className="link" onClick={() => { setSignup(!signup); setNote('') }}>{signup ? 'Já tenho conta' : 'Quero criar uma conta'}</button>
          {!signup && <button className="link" onClick={() => void reset()}>Esqueci a senha</button>}
        </div>
      </>}
    </section>
  </main>
}

function Workspace({ onSignOut }: { onSignOut: () => void }) {
  const [spaces, setSpaces] = useState<Space[]>([]), [spaceId, setSpaceId] = useState('')
  const [data, setData] = useState<Data | null>(null), [error, setError] = useState('')
  const [page, setPage] = useState(0), [month, setMonth] = useState(monthOf(today()))
  const current = useRef('')
  current.current = spaceId
  const busy = useRef(false)

  const loadSpaces = useCallback(async () => {
    try {
      const list = await store.spaces()
      setSpaces(list)
      setSpaceId(id => id || (list.find(s => s.kind === (supabase ? 'pessoal' : 'casal')) ?? list[0]).id)
    } catch (e) { setError((e as Error).message) }
  }, [])
  const reload = useCallback(async (id: string) => {
    const next = await store.load(id)
    if (current.current === id) setData(next) // ignora resposta atrasada de outro espaço
  }, [])
  useEffect(() => { void loadSpaces() }, [loadSpaces])
  useEffect(() => { if (spaceId) { setData(null); reload(spaceId).catch(e => setError(e.message)) } }, [spaceId, reload])

  const run = async (action: () => Promise<void>) => {
    if (busy.current) throw new Error('Aguarde a gravação anterior terminar.') // evita pagamento em dobro
    busy.current = true
    setError('')
    try { await action() } catch (e) { setError((e as Error).message); throw e }
    finally { try { await reload(spaceId) } finally { busy.current = false } }
  }
  const space = spaces.find(s => s.id === spaceId)
  const Page = PAGES[page][2]

  return <div className="app">
    <nav aria-label="Menu">
      <strong className="brand"><span className="logo"><Icon name="coin" size={20} /></span>Finanças</strong>
      {PAGES.map(([long, short, , icon], i) => <button key={long} aria-current={page === i ? 'page' : undefined} onClick={() => { setPage(i); window.scrollTo(0, 0) }}><Icon name={icon} size={20} /><span className="long">{long}</span><span className="short">{short}</span></button>)}
      <small className="foot">{supabase ? <button className="link" onClick={onSignOut}>Sair</button> : <><b>Modo demonstração</b>Dados de exemplo, salvos só neste aparelho.<button className="link" onClick={onSignOut}>Sair</button></>}</small>
    </nav>
    <main>
      <header>
        <div className="title"><h1>{PAGES[page][0]}</h1><small>{space ? `${space.name} · ` : ''}acompanhe o que entra e sai.</small></div>
        <div className="month">
          <button aria-label="Mês anterior" onClick={() => setMonth(addMonths(month, -1))}>‹</button>
          <b key={month}>{monthLabel(month)}</b>
          <button aria-label="Próximo mês" onClick={() => setMonth(addMonths(month, 1))}>›</button>
        </div>
        <div className="tabs">{spaces.map(s => <button key={s.id} aria-pressed={s.id === spaceId} onClick={() => setSpaceId(s.id)}>{s.name}</button>)}</div>
      </header>
      {!supabase && <small className="demo">Modo demonstração: dados de exemplo salvos só neste aparelho.</small>}
      {error && <p role="alert" className="error">{error}</p>}
      {data && space ? <Page key={spaceId} data={data} month={month} spaceId={spaceId} spaceName={space.name} run={run} /> : !error && <p className="muted">Carregando…</p>}
      {supabase && space && <details className="card"><summary>Compartilhar</summary>
        {space.kind !== 'pessoal' && <Form submit="Convidar" onSubmit={async f => { await store.invite(spaceId, f.email) }}>
          <Field label={`E-mail de quem vai entrar em ${space.name} (a pessoa entra no próximo login)`}><input type="email" name="email" required /></Field></Form>}
        <Form submit="Criar espaço" onSubmit={async f => { await store.createSpace(f.name.trim(), f.kind as Space['kind']); await loadSpaces() }}>
          <Field label="Nome do novo espaço"><input name="name" required maxLength={60} /></Field>
          <Field label="Tipo"><select name="kind"><option value="casal">Casal</option><option value="familia">Família</option></select></Field>
        </Form>
      </details>}
    </main>
  </div>
}

const DEMO_KEY = 'financas-demo-entrou'

export default function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [demo, setDemo] = useState(() => sessionStorage.getItem(DEMO_KEY) === '1')
  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  if (!supabase) {
    const set = (v: boolean) => { sessionStorage.setItem(DEMO_KEY, v ? '1' : '0'); setDemo(v) }
    return demo ? <Workspace onSignOut={() => set(false)} /> : <Login onDemo={() => set(true)} />
  }
  if (session === undefined) return <p className="muted">Carregando…</p>
  return session ? <Workspace key={session.user.id} onSignOut={() => void supabase!.auth.signOut()} /> : <Login />
}
