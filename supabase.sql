-- Spielkiste: Tabelle für die gemeinsame Familien-Bestenliste
create table if not exists public.profiles (
  id text primary key check (char_length(id) between 1 and 40),
  name text not null check (char_length(name) between 1 and 16),
  color text not null default '' check (char_length(color) <= 9),
  scores jsonb not null default '{}'::jsonb check (pg_column_size(scores) < 4000),
  progress jsonb not null default '{}'::jsonb check (pg_column_size(progress) < 20000),
  t bigint not null default 0
);
alter table public.profiles enable row level security;
drop policy if exists "lesen" on public.profiles;
drop policy if exists "anlegen" on public.profiles;
drop policy if exists "aendern" on public.profiles;
create policy "lesen" on public.profiles for select to anon using (true);
create policy "anlegen" on public.profiles for insert to anon with check (true);
create policy "aendern" on public.profiles for update to anon using (true) with check (true);
grant select, insert, update on public.profiles to anon;
