// Executa o schema.sql em um Postgres embutido, com uma imitação mínima do auth do Supabase.
import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { it, expect } from 'vitest'

it('cada pessoa só enxerga os espaços de que participa', async () => {
  const db = new PGlite()
  await db.exec(`
    create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth to authenticated; grant execute on function auth.uid() to authenticated;
  `)
  await db.exec(readFileSync('supabase/schema.sql', 'utf8'))
  const [ana, beto, eva] = [1, 2, 3].map(n => `00000000-0000-0000-0000-00000000000${n}`)
  await db.exec(`insert into auth.users values ('${ana}','ana@x.com',now()), ('${beto}','beto@x.com',now()), ('${eva}','eva@x.com',now())`)
  const as = async (uid: string) => db.exec(`reset role; set test.uid = '${uid}'; set role authenticated`)
  const count = async (table: string) => (await db.query(`select * from public.${table}`)).rows.length
  const make = async (name: string, kind: string) => (await db.query<{ id: string }>(`select public.create_space('${name}','${kind}') as id`)).rows[0].id
  const addTx = (space: string, card = 'null') => db.query(`insert into public.transactions values (gen_random_uuid(),'${space}','expense','pão','Mercado',500,'2026-12-01',${card})`)

  await as(ana)
  const mine = await make('Pessoal', 'pessoal')
  expect(await make('Pessoal', 'pessoal')).toBe(mine)
  const couple = await make('Casal', 'casal')
  await addTx(mine); await addTx(couple)
  await expect(db.query(`insert into public.space_invites values ('${mine}','beto@x.com')`)).rejects.toThrow()
  await db.query(`insert into public.space_invites values ('${couple}','beto@x.com')`)
  const cardId = '00000000-0000-0000-0000-0000000000cc'
  await db.query(`insert into public.cards values ('${cardId}','${mine}','Meu',3,10,1000)`)
  await expect(addTx(couple, `'${cardId}'`)).rejects.toThrow()

  await as(eva)
  await db.query('select public.accept_invites()')
  expect(await count('spaces')).toBe(0)
  expect(await count('transactions')).toBe(0)
  await expect(addTx(couple)).rejects.toThrow()
  await expect(db.query(`insert into public.space_members values ('${couple}','${eva}')`)).rejects.toThrow()

  await as(beto)
  expect(await count('transactions')).toBe(0)
  await db.query('select public.accept_invites()')
  expect(await count('spaces')).toBe(1)
  expect(await count('transactions')).toBe(1)
  await addTx(couple)
  expect(await count('transactions')).toBe(2)
}, 60000)
