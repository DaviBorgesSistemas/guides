-- Cole este arquivo inteiro no SQL Editor de um projeto Supabase novo.
-- Cada "espaço" (pessoal, casal, família) só é visível para quem é membro dele.

create table public.spaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 60),
  kind text not null check (kind in ('pessoal','casal','familia')),
  owner uuid not null references auth.users(id) on delete cascade
);
create unique index one_personal_space on public.spaces(owner) where kind = 'pessoal';

create table public.space_members (
  space_id uuid not null references public.spaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (space_id, user_id)
);

create table public.space_invites (
  space_id uuid not null references public.spaces(id) on delete cascade,
  email text not null check (email = lower(email)),
  primary key (space_id, email)
);

create function public.is_member(s uuid) returns boolean
language sql security definer stable set search_path = '' as $$
  select exists (select 1 from public.space_members m where m.space_id = s and m.user_id = auth.uid())
$$;

create function public.create_space(p_name text, p_kind text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare new_id uuid;
begin
  if auth.uid() is null then raise exception 'não autenticado'; end if;
  if p_kind = 'pessoal' then
    select id into new_id from public.spaces where owner = auth.uid() and kind = 'pessoal';
    if new_id is not null then return new_id; end if;
  end if;
  insert into public.spaces(name, kind, owner) values (p_name, p_kind, auth.uid()) returning id into new_id;
  insert into public.space_members values (new_id, auth.uid());
  return new_id;
end $$;

-- Quem foi convidado entra no espaço ao fazer login, desde que o e-mail esteja confirmado.
create function public.accept_invites() returns void
language plpgsql security definer set search_path = '' as $$
declare my_email text;
begin
  select lower(email) into my_email from auth.users where id = auth.uid() and email_confirmed_at is not null;
  if my_email is null then return; end if;
  insert into public.space_members
    select space_id, auth.uid() from public.space_invites where email = my_email
    on conflict do nothing;
  delete from public.space_invites where email = my_email;
end $$;

create table public.cards (
  id uuid primary key,
  space_id uuid not null references public.spaces(id) on delete cascade,
  name text not null,
  closing_day int not null check (closing_day between 1 and 28),
  due_day int not null check (due_day between 1 and 28),
  limit_cents bigint not null check (limit_cents > 0),
  unique (id, space_id)
);
create table public.transactions (
  id uuid primary key,
  space_id uuid not null references public.spaces(id) on delete cascade,
  kind text not null check (kind in ('income','expense')),
  description text not null,
  category text not null,
  amount_cents bigint not null check (amount_cents > 0),
  date date not null,
  card_id uuid,
  foreign key (card_id, space_id) references public.cards(id, space_id),
  check (card_id is null or kind = 'expense')
);
create table public.budgets (
  id uuid primary key,
  space_id uuid not null references public.spaces(id) on delete cascade,
  category text not null,
  limit_cents bigint not null check (limit_cents > 0),
  unique (space_id, category)
);
create table public.invoice_payments (
  id uuid primary key,
  space_id uuid not null references public.spaces(id) on delete cascade,
  card_id uuid not null,
  month text not null,
  amount_cents bigint not null check (amount_cents > 0),
  date date not null,
  foreign key (card_id, space_id) references public.cards(id, space_id)
);
create table public.goals (
  id uuid primary key,
  space_id uuid not null references public.spaces(id) on delete cascade,
  name text not null,
  target_cents bigint not null check (target_cents > 0),
  saved_cents bigint not null default 0 check (saved_cents >= 0)
);
create table public.debts (
  id uuid primary key,
  space_id uuid not null references public.spaces(id) on delete cascade,
  name text not null,
  total_cents bigint not null check (total_cents > 0),
  installments int not null check (installments > 0),
  paid_installments int not null default 0 check (paid_installments between 0 and installments)
);

alter table public.spaces enable row level security;
alter table public.space_members enable row level security;
alter table public.space_invites enable row level security;
create policy read_spaces on public.spaces for select using (public.is_member(id));
create policy read_members on public.space_members for select using (public.is_member(space_id));
-- Só o dono convida, e nunca para o espaço pessoal.
create policy owner_invites on public.space_invites for all
  using (exists (select 1 from public.spaces s where s.id = space_id and s.owner = auth.uid() and s.kind <> 'pessoal'))
  with check (exists (select 1 from public.spaces s where s.id = space_id and s.owner = auth.uid() and s.kind <> 'pessoal'));

do $$
declare t text;
begin
  foreach t in array array['cards','transactions','budgets','invoice_payments','goals','debts'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy members on public.%I for all using (public.is_member(space_id)) with check (public.is_member(space_id))', t);
    execute format('create index on public.%I (space_id)', t);
  end loop;
end $$;

grant usage on schema public to authenticated;
grant select on public.spaces, public.space_members to authenticated;
grant select, insert, update, delete on public.space_invites, public.cards, public.transactions, public.budgets, public.invoice_payments, public.goals, public.debts to authenticated;
revoke execute on function public.create_space(text, text), public.accept_invites() from public;
grant execute on function public.create_space(text, text), public.accept_invites() to authenticated;
