-- 禁煙パズル 最大構成マイグレーション

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'ユーザー',
  avatar text not null default 'ユ',
  smoke_free_days integer not null default 0,
  quit_date date,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  points integer not null default 0,
  privacy text not null default 'friends' check (privacy in ('private', 'friends', 'public')),
  share_code text unique not null default substr(replace(gen_random_uuid()::text, '-', ''), 1, 12),
  timezone text not null default 'Asia/Tokyo',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists avatar text not null default 'ユ';
alter table public.profiles add column if not exists quit_date date;
alter table public.profiles add column if not exists current_streak integer not null default 0;
alter table public.profiles add column if not exists longest_streak integer not null default 0;
alter table public.profiles add column if not exists points integer not null default 0;
alter table public.profiles add column if not exists privacy text not null default 'friends';
alter table public.profiles add column if not exists share_code text;
alter table public.profiles add column if not exists timezone text not null default 'Asia/Tokyo';
alter table public.profiles add column if not exists created_at timestamptz not null default now();

create table if not exists public.daily_checks (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  checked_at date not null,
  smoke_free boolean not null,
  urge_level smallint check (urge_level between 0 and 5),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(profile_id, checked_at)
);

alter table public.daily_checks add column if not exists urge_level smallint;
alter table public.daily_checks add column if not exists note text;
alter table public.daily_checks add column if not exists updated_at timestamptz not null default now();

create table if not exists public.puzzle_progress (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  stage integer not null default 1 check (stage between 1 and 99),
  cleared_cards integer not null default 0,
  total_clears integer not null default 0,
  best_moves integer,
  best_time_seconds integer,
  word_stage integer not null default 0 check (word_stage between 0 and 499),
  word_unlocked_stage integer not null default 0 check (word_unlocked_stage between 0 and 499),
  crossword_stage integer not null default 0 check (crossword_stage between 0 and 499),
  crossword_unlocked_stage integer not null default 0 check (crossword_unlocked_stage between 0 and 499),
  memory_stage integer not null default 0 check (memory_stage between 0 and 499),
  memory_unlocked_stage integer not null default 0 check (memory_unlocked_stage between 0 and 499),
  updated_at timestamptz not null default now()
);

alter table public.puzzle_progress add column if not exists total_clears integer not null default 0;
alter table public.puzzle_progress add column if not exists best_moves integer;
alter table public.puzzle_progress add column if not exists best_time_seconds integer;
alter table public.puzzle_progress add column if not exists word_stage integer not null default 0;
alter table public.puzzle_progress add column if not exists word_unlocked_stage integer not null default 0;
alter table public.puzzle_progress add column if not exists crossword_stage integer not null default 0;
alter table public.puzzle_progress add column if not exists crossword_unlocked_stage integer not null default 0;
alter table public.puzzle_progress add column if not exists memory_stage integer not null default 0;
alter table public.puzzle_progress add column if not exists memory_unlocked_stage integer not null default 0;
alter table public.puzzle_progress drop constraint if exists puzzle_progress_stage_check;
alter table public.puzzle_progress add constraint puzzle_progress_stage_check check (stage between 1 and 500);
alter table public.puzzle_progress drop constraint if exists puzzle_progress_word_stage_check;
alter table public.puzzle_progress add constraint puzzle_progress_word_stage_check check (word_stage between 0 and 499);
alter table public.puzzle_progress drop constraint if exists puzzle_progress_word_unlocked_stage_check;
alter table public.puzzle_progress add constraint puzzle_progress_word_unlocked_stage_check check (word_unlocked_stage between 0 and 499);
alter table public.puzzle_progress drop constraint if exists puzzle_progress_crossword_stage_check;
alter table public.puzzle_progress add constraint puzzle_progress_crossword_stage_check check (crossword_stage between 0 and 499);
alter table public.puzzle_progress drop constraint if exists puzzle_progress_crossword_unlocked_stage_check;
alter table public.puzzle_progress add constraint puzzle_progress_crossword_unlocked_stage_check check (crossword_unlocked_stage between 0 and 499);
alter table public.puzzle_progress drop constraint if exists puzzle_progress_memory_stage_check;
alter table public.puzzle_progress add constraint puzzle_progress_memory_stage_check check (memory_stage between 0 and 499);
alter table public.puzzle_progress drop constraint if exists puzzle_progress_memory_unlocked_stage_check;
alter table public.puzzle_progress add constraint puzzle_progress_memory_unlocked_stage_check check (memory_unlocked_stage between 0 and 499);

create table if not exists public.puzzle_sessions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  stage integer not null default 1,
  completed boolean not null default false,
  moves integer not null default 0,
  hints_used integer not null default 0,
  undo_used integer not null default 0,
  elapsed_seconds integer,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.puzzle_moves (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.puzzle_sessions(id) on delete cascade,
  card_id integer not null,
  selected_category text not null,
  correct boolean not null,
  move_number integer not null,
  created_at timestamptz not null default now()
);

create table if not exists public.badges (
  code text primary key,
  name text not null,
  description text not null,
  icon text not null,
  requirement_type text not null,
  requirement_value integer not null,
  points integer not null default 0
);

insert into public.badges(code,name,description,icon,requirement_type,requirement_value,points) values
('first_check','最初の一歩','初めて禁煙を記録','🌱','checkins',1,10),
('three_days','3日達成','禁煙を3日達成','🌿','streak',3,30),
('seven_days','1週間達成','禁煙を7日達成','🌳','streak',7,70),
('thirty_days','30日達成','禁煙を30日達成','🏆','streak',30,300),
('first_puzzle','パズル初クリア','パズルを初めてクリア','🧩','puzzle_clears',1,20)
ON CONFLICT (code) do update set name=excluded.name, description=excluded.description, icon=excluded.icon;

create table if not exists public.user_badges (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  badge_code text not null references public.badges(code) on delete cascade,
  earned_at timestamptz not null default now(),
  primary key(profile_id,badge_code)
);

create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','blocked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(requester_id,addressee_id),
  check(requester_id <> addressee_id)
);

create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  from_profile_id uuid not null references public.profiles(id) on delete cascade,
  to_profile_id uuid not null references public.profiles(id) on delete cascade,
  message text not null check (char_length(message) between 1 and 500),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.app_events (
  id bigint generated always as identity primary key,
  profile_id uuid references public.profiles(id) on delete set null,
  event_type text not null,
  event_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists daily_checks_profile_date_idx on public.daily_checks(profile_id, checked_at desc);
create index if not exists puzzle_sessions_profile_idx on public.puzzle_sessions(profile_id, started_at desc);
create index if not exists friendships_requester_idx on public.friendships(requester_id,status);
create index if not exists friendships_addressee_idx on public.friendships(addressee_id,status);
create index if not exists support_messages_to_idx on public.support_messages(to_profile_id,created_at desc);
create index if not exists app_events_profile_idx on public.app_events(profile_id,created_at desc);

alter table public.profiles enable row level security;
alter table public.daily_checks enable row level security;
alter table public.puzzle_progress enable row level security;
alter table public.puzzle_sessions enable row level security;
alter table public.puzzle_moves enable row level security;
alter table public.badges enable row level security;
alter table public.user_badges enable row level security;
alter table public.friendships enable row level security;
alter table public.support_messages enable row level security;
alter table public.app_events enable row level security;

-- profiles
DROP POLICY IF EXISTS "profiles are viewable by authenticated users" ON public.profiles;
DROP POLICY IF EXISTS "users can insert their profile" ON public.profiles;
DROP POLICY IF EXISTS "users can update their profile" ON public.profiles;
create policy "own or public profile" on public.profiles for select to authenticated
using (id = auth.uid() or privacy = 'public');
create policy "insert own profile" on public.profiles for insert to authenticated
with check (id = auth.uid());
create policy "update own profile" on public.profiles for update to authenticated
using (id = auth.uid()) with check (id = auth.uid());

-- daily checks
DROP POLICY IF EXISTS "users can manage their daily checks" ON public.daily_checks;
DROP POLICY IF EXISTS "users can view daily checks" ON public.daily_checks;
create policy "own daily checks" on public.daily_checks for all to authenticated
using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "friends may view daily checks" on public.daily_checks for select to authenticated
using (exists (
  select 1 from public.friendships f
  where f.status='accepted' and (
    (f.requester_id=auth.uid() and f.addressee_id=daily_checks.profile_id) or
    (f.addressee_id=auth.uid() and f.requester_id=daily_checks.profile_id)
  )
));

-- puzzle
DROP POLICY IF EXISTS "users can view puzzle progress" ON public.puzzle_progress;
DROP POLICY IF EXISTS "users can manage their puzzle progress" ON public.puzzle_progress;
DROP POLICY IF EXISTS "own puzzle progress" ON public.puzzle_progress;
create policy "own puzzle progress" on public.puzzle_progress for all to authenticated
using (profile_id=auth.uid()) with check (profile_id=auth.uid());
create policy "public puzzle progress" on public.puzzle_progress for select to authenticated
using (exists(select 1 from public.profiles p where p.id=puzzle_progress.profile_id and p.privacy='public'));
create policy "own puzzle sessions" on public.puzzle_sessions for all to authenticated
using (profile_id=auth.uid()) with check (profile_id=auth.uid());
create policy "own puzzle moves" on public.puzzle_moves for all to authenticated
using (exists(select 1 from public.puzzle_sessions s where s.id=puzzle_moves.session_id and s.profile_id=auth.uid()))
with check (exists(select 1 from public.puzzle_sessions s where s.id=puzzle_moves.session_id and s.profile_id=auth.uid()));

-- badges
create policy "badges are public" on public.badges for select to authenticated using (true);
create policy "own badges" on public.user_badges for select to authenticated
using (profile_id=auth.uid());

-- friendships
create policy "manage own friendships" on public.friendships for all to authenticated
using (requester_id=auth.uid() or addressee_id=auth.uid())
with check (requester_id=auth.uid() or addressee_id=auth.uid());

-- support
create policy "own support messages" on public.support_messages for all to authenticated
using (from_profile_id=auth.uid() or to_profile_id=auth.uid())
with check (from_profile_id=auth.uid());

-- events
create policy "own events" on public.app_events for insert to authenticated
with check (profile_id=auth.uid());
create policy "read own events" on public.app_events for select to authenticated
using (profile_id=auth.uid());

-- profile and badge trigger
create or replace function public.handle_profile_creation()
returns trigger language plpgsql security definer set search_path=public as $$
declare
  display_name text;
begin
  display_name := coalesce(new.raw_user_meta_data->>'display_name', 'あなた');
  insert into public.profiles(id, display_name)
  values(new.id, display_name)
  on conflict do nothing;
  insert into public.puzzle_progress(profile_id) values(new.id) on conflict do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_profile_creation();

-- Auto award badges and update streak from daily checks
create or replace function public.apply_daily_check()
returns trigger language plpgsql security definer set search_path=public as $$
declare
  streak integer := 0;
  cursor_date date;
begin
  if new.smoke_free then
    cursor_date := new.checked_at;
    while exists (
      select 1 from public.daily_checks
      where profile_id=new.profile_id and checked_at=cursor_date and smoke_free=true
    ) loop
      streak := streak + 1;
      cursor_date := cursor_date - 1;
    end loop;
  end if;

  update public.profiles set
    smoke_free_days=streak,
    current_streak=streak,
    longest_streak=greatest(longest_streak,streak),
    points=points + case when new.smoke_free then 10 else 0 end,
    quit_date=coalesce(quit_date, case when new.smoke_free then new.checked_at else null end),
    updated_at=now()
  where id=new.profile_id;

  update public.puzzle_progress set
    stage=case
      when streak >= 7 then 3
      when streak >= 3 then 2
      else 1
    end,
    updated_at=now()
  where profile_id=new.profile_id;

  insert into public.user_badges(profile_id,badge_code)
  select new.profile_id, code
  from public.badges
  where (requirement_type='checkins' and streak >= requirement_value)
     or (requirement_type='streak' and streak >= requirement_value)
  on conflict do nothing;

  return new;
end $$;

drop trigger if exists apply_daily_check_trigger on public.daily_checks;
create trigger apply_daily_check_trigger after insert or update on public.daily_checks
for each row execute function public.apply_daily_check();

-- Public leaderboard fields
create or replace view public.leaderboard as
select id, display_name, avatar, smoke_free_days, longest_streak, points, updated_at
from public.profiles
where privacy='public';

grant usage on schema public to anon, authenticated;
grant select on public.badges, public.leaderboard to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.daily_checks, public.puzzle_progress, public.puzzle_sessions, public.puzzle_moves, public.user_badges, public.friendships, public.support_messages, public.app_events to authenticated;
