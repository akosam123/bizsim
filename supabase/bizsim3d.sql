-- BizSim 3D: player accounts keep their runs.
--
-- Run this once in the Supabase SQL editor (SQL Editor > New query > paste > Run).
-- It is safe to run again after an edit.
--
--   saved_runs       one row per unfinished run, the whole game state as JSON
--   player_progress  one row per player: the career ledger and Today's City results
--
-- Row level security is on for both. The page talks to Supabase with the public
-- anon key, so these policies are the only thing that keeps one player's saves
-- away from everyone else: a signed-in player can read and write their own rows
-- and nothing else, and someone who is not signed in can do nothing at all.

-- -------------------------------------------------------------- saved_runs --
create table if not exists public.saved_runs (
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  run_id     text not null check (char_length(run_id) between 1 and 40),
  data       jsonb not null check (pg_column_size(data) < 300000),
  updated_at timestamptz not null default now(),
  primary key (user_id, run_id)
);

alter table public.saved_runs enable row level security;

drop policy if exists "a player keeps only their own runs" on public.saved_runs;
create policy "a player keeps only their own runs"
  on public.saved_runs for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- The game allows three runs; a few spare covers two devices merging. The cap
-- stops one account from filling the database. A BEFORE INSERT trigger also
-- fires on an upsert that turns into an update, so an existing run is let through.
create or replace function public.saved_runs_cap() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.saved_runs where user_id = new.user_id and run_id = new.run_id)
     and (select count(*) from public.saved_runs where user_id = new.user_id) >= 8 then
    raise exception 'too many saved runs';
  end if;
  return new;
end $$;

drop trigger if exists saved_runs_cap on public.saved_runs;
create trigger saved_runs_cap before insert on public.saved_runs
  for each row execute function public.saved_runs_cap();

-- --------------------------------------------------------- player_progress --
create table if not exists public.player_progress (
  user_id    uuid primary key default auth.uid() references auth.users on delete cascade,
  ledger     jsonb not null default '{}',
  daily      jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  check (pg_column_size(ledger) + pg_column_size(daily) < 100000)
);

alter table public.player_progress enable row level security;

drop policy if exists "a player keeps only their own progress" on public.player_progress;
create policy "a player keeps only their own progress"
  on public.player_progress for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ------------------------------------------------------------------ grants --
revoke all on public.saved_runs, public.player_progress from anon;
grant select, insert, update, delete on public.saved_runs, public.player_progress to authenticated;
