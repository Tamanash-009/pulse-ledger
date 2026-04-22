create extension if not exists pgcrypto;

create table if not exists public.transactions (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  amount numeric(12, 2) not null check (amount > 0),
  category text not null,
  date date not null,
  note text not null default '',
  type text not null check (type in ('income', 'expense')),
  recurring_rule_id text,
  occurrence_key date,
  is_generated boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists transactions_unique_occurrence
  on public.transactions (user_id, recurring_rule_id, occurrence_key)
  where recurring_rule_id is not null and occurrence_key is not null;

create table if not exists public.recurring_rules (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  amount numeric(12, 2) not null check (amount > 0),
  category text not null,
  note text not null default '',
  start_date date not null,
  frequency text not null check (frequency in ('weekly', 'monthly')),
  active boolean not null default true,
  excluded_occurrences text[] not null default '{}'::text[],
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  monthly_budget numeric(12, 2) not null default 0,
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.transactions enable row level security;
alter table public.recurring_rules enable row level security;
alter table public.user_settings enable row level security;

drop policy if exists "Users can read their transactions" on public.transactions;
create policy "Users can read their transactions"
  on public.transactions
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their transactions" on public.transactions;
create policy "Users can insert their transactions"
  on public.transactions
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their transactions" on public.transactions;
create policy "Users can update their transactions"
  on public.transactions
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their transactions" on public.transactions;
create policy "Users can delete their transactions"
  on public.transactions
  for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can read their recurring rules" on public.recurring_rules;
create policy "Users can read their recurring rules"
  on public.recurring_rules
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their recurring rules" on public.recurring_rules;
create policy "Users can insert their recurring rules"
  on public.recurring_rules
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their recurring rules" on public.recurring_rules;
create policy "Users can update their recurring rules"
  on public.recurring_rules
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their recurring rules" on public.recurring_rules;
create policy "Users can delete their recurring rules"
  on public.recurring_rules
  for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can read their settings" on public.user_settings;
create policy "Users can read their settings"
  on public.user_settings
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their settings" on public.user_settings;
create policy "Users can insert their settings"
  on public.user_settings
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their settings" on public.user_settings;
create policy "Users can update their settings"
  on public.user_settings
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'transactions'
  ) then
    alter publication supabase_realtime add table public.transactions;
  end if;

  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'recurring_rules'
  ) then
    alter publication supabase_realtime add table public.recurring_rules;
  end if;

  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'user_settings'
  ) then
    alter publication supabase_realtime add table public.user_settings;
  end if;
end
$$;
