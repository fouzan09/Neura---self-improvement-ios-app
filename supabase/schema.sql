-- Neura cloud backup and Claude analysis: run this once in your Supabase project (SQL Editor -> New query -> paste -> Run).
-- It is safe to run again. Every row belongs to one signed-in user, and row level security
-- makes sure nobody can read or change anyone else's data.

create table if not exists public.profiles (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  state      jsonb       not null default '{}'::jsonb,   -- settings, streaks, goals, neuron growth
  u          bigint      not null default 0,             -- last-changed time from the device (ms)
  updated_at timestamptz not null default now()
);

create table if not exists public.entries (
  user_id    uuid        not null references auth.users (id) on delete cascade,
  id         text        not null,                       -- one talk
  data       jsonb       not null default '{}'::jsonb,
  u          bigint      not null default 0,
  deleted    boolean     not null default false,         -- kept briefly so other devices learn about deletes
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists entries_user_u on public.entries (user_id, u);

create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
drop trigger if exists entries_touch on public.entries;
create trigger entries_touch before update on public.entries for each row execute function public.touch_updated_at();

alter table public.profiles enable row level security;
alter table public.entries  enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own entries" on public.entries;
create policy "own entries" on public.entries
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select, insert, update, delete on public.profiles, public.entries to authenticated;
revoke all on public.profiles, public.entries from anon;

-- In-app account deletion (required by the App Store and Google Play).
-- Deletes the signed-in user's rows and their login. Nobody can delete anyone else.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from public.entries  where user_id = auth.uid();
  delete from public.profiles where user_id = auth.uid();
  delete from auth.users      where id      = auth.uid();
end $$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Claude analysis (supabase/functions/neura-mind): fair-use counters only.
-- Stores how many Claude calls each person made per day, never what they wrote.
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day     date not null default current_date,
  n       int  not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;   -- no policies: apps cannot read or write it, only the function can
revoke all on public.ai_usage from anon, authenticated;

-- Counts one call. Returns false when this person, or the whole app, has hit today's limit.
create or replace function public.ai_take(uid uuid, per_user int, per_day int) returns boolean
language plpgsql security definer set search_path = public as $$
declare total int; mine int;
begin
  select coalesce(sum(n), 0) into total from public.ai_usage where day = current_date;
  if total >= per_day then return false; end if;
  insert into public.ai_usage (user_id, day, n) values (uid, current_date, 1)
    on conflict (user_id, day) do update set n = public.ai_usage.n + 1
    returning n into mine;
  if mine > per_user then
    update public.ai_usage set n = n - 1 where user_id = uid and day = current_date;
    return false;
  end if;
  return true;
end $$;
revoke all on function public.ai_take(uuid, int, int) from public, anon, authenticated;
grant execute on function public.ai_take(uuid, int, int) to service_role;
