-- 禁煙パズル用 Supabase スキーマ

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'ユーザー',
  smoke_free_days integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.daily_checks (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  checked_at date not null,
  smoke_free boolean not null,
  created_at timestamptz not null default now(),
  unique(profile_id, checked_at)
);

create table if not exists public.puzzle_progress (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  stage integer not null default 1,
  cleared_cards integer not null default 0,
  word_stage integer not null default 0 check (word_stage between 0 and 499),
  word_unlocked_stage integer not null default 0 check (word_unlocked_stage between 0 and 499),
  crossword_stage integer not null default 0 check (crossword_stage between 0 and 499),
  crossword_unlocked_stage integer not null default 0 check (crossword_unlocked_stage between 0 and 499),
  memory_stage integer not null default 0 check (memory_stage between 0 and 499),
  memory_unlocked_stage integer not null default 0 check (memory_unlocked_stage between 0 and 499),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.daily_checks enable row level security;
alter table public.puzzle_progress enable row level security;

create policy "profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "users can insert their profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "users can update their profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "users can manage their daily checks"
  on public.daily_checks for all
  to authenticated
  using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);

create policy "users can view daily checks"
  on public.daily_checks for select
  to authenticated
  using (true);

create policy "users can view puzzle progress"
  on public.puzzle_progress for select
  to authenticated
  using (true);

create policy "users can manage their puzzle progress"
  on public.puzzle_progress for all
  to authenticated
  using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);

grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.daily_checks, public.puzzle_progress to anon, authenticated;
grant insert, update, delete on public.profiles, public.daily_checks, public.puzzle_progress to authenticated;
