-- ============================================================================
-- LevelUp Initial PostgreSQL Schema, RLS Policies, Triggers & Storage
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Shared updated_at trigger helper
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. User Roles (Server-managed; users cannot self-assign admin)
-- ----------------------------------------------------------------------------
create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'admin')),
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;

drop trigger if exists trg_user_roles_updated_at on public.user_roles;
create trigger trg_user_roles_updated_at
before update on public.user_roles
for each row execute function public.set_updated_at();

-- Helper function to check admin role without recursive RLS evaluation
create or replace function public.is_admin(check_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = check_user_id
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin(uuid) from public;
grant execute on function public.is_admin(uuid) to authenticated;

-- Users can only read their own role; no client insert/update/delete allowed
drop policy if exists "Users can view own role" on public.user_roles;
create policy "Users can view own role"
  on public.user_roles
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Secure owner promotion helper (executable ONLY from SQL Editor / service_role)
create or replace function public.promote_owner_by_email(owner_email text)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  target_uid uuid;
begin
  select id into target_uid
  from auth.users
  where lower(email) = lower(owner_email)
  limit 1;

  if target_uid is null then
    raise exception 'No user found in auth.users with email %', owner_email;
  end if;

  insert into public.user_roles (user_id, role)
  values (target_uid, 'admin')
  on conflict (user_id) do update
  set role = 'admin', updated_at = now();
end;
$$;

revoke all on function public.promote_owner_by_email(text) from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. User Profiles
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  username text unique,
  email text not null,
  avatar_url text,
  bio text not null default '',
  timezone text not null default 'UTC',
  privacy_preferences jsonb not null default '{
    "public_profile": false,
    "show_streaks": true,
    "show_projects": true
  }'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint username_format check (
    username is null or username ~ '^[a-zA-Z0-9_.-]{3,30}$'
  )
);

alter table public.profiles enable row level security;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Public profiles readable when enabled" on public.profiles;
create policy "Public profiles readable when enabled"
  on public.profiles
  for select
  to authenticated
  using (coalesce((privacy_preferences->>'public_profile')::boolean, false) = true);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- 3. User Settings
-- ----------------------------------------------------------------------------
create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme text not null default 'dark' check (theme in ('dark', 'light')),
  daily_dsa_target integer not null default 4 check (daily_dsa_target between 1 and 50),
  weekly_learning_target_hours numeric(5,2) not null default 12 check (weekly_learning_target_hours between 1 and 168),
  email_notifications boolean not null default true,
  reminder_notifications boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_settings enable row level security;

drop trigger if exists trg_user_settings_updated_at on public.user_settings;
create trigger trg_user_settings_updated_at
before update on public.user_settings
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own settings" on public.user_settings;
create policy "Users manage own settings"
  on public.user_settings
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 4. Foundational Feature Tables (Scalable Schema with Strict RLS)
-- ----------------------------------------------------------------------------

-- Daily Logs
create table if not exists public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default current_date,
  tasks_completed integer not null default 0 check (tasks_completed >= 0),
  tasks_total integer not null default 0 check (tasks_total >= 0),
  energy_level smallint check (energy_level between 1 and 5),
  mood text,
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, log_date)
);

alter table public.daily_logs enable row level security;
create index if not exists idx_daily_logs_user_date on public.daily_logs (user_id, log_date desc);

drop trigger if exists trg_daily_logs_updated_at on public.daily_logs;
create trigger trg_daily_logs_updated_at
before update on public.daily_logs
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own daily logs" on public.daily_logs;
create policy "Users manage own daily logs"
  on public.daily_logs
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- DSA Problems
create table if not exists public.dsa_problems (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  platform text default 'LeetCode',
  problem_url text,
  topic text not null default 'General',
  difficulty text not null default 'Medium' check (difficulty in ('Easy', 'Medium', 'Hard')),
  status text not null default 'Queued' check (status in ('Queued', 'Attempted', 'Solved', 'Revisit')),
  time_spent_minutes integer check (time_spent_minutes >= 0),
  notes text default '',
  solved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.dsa_problems enable row level security;
create index if not exists idx_dsa_problems_user_status on public.dsa_problems (user_id, status);

drop trigger if exists trg_dsa_problems_updated_at on public.dsa_problems;
create trigger trg_dsa_problems_updated_at
before update on public.dsa_problems
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own dsa problems" on public.dsa_problems;
create policy "Users manage own dsa problems"
  on public.dsa_problems
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Workout Logs
create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_name text not null,
  workout_date date not null default current_date,
  duration_minutes integer not null default 0 check (duration_minutes >= 0),
  exercises_completed integer not null default 0 check (exercises_completed >= 0),
  exercises_total integer not null default 0 check (exercises_total >= 0),
  status text not null default 'Scheduled' check (status in ('Scheduled', 'In Progress', 'Completed')),
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.workout_logs enable row level security;
create index if not exists idx_workout_logs_user_date on public.workout_logs (user_id, workout_date desc);

drop trigger if exists trg_workout_logs_updated_at on public.workout_logs;
create trigger trg_workout_logs_updated_at
before update on public.workout_logs
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own workout logs" on public.workout_logs;
create policy "Users manage own workout logs"
  on public.workout_logs
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text default '',
  priority text not null default 'Medium' check (priority in ('High', 'Medium', 'Low')),
  status text not null default 'Active' check (status in ('Planning', 'Active', 'In Progress', 'Paused', 'Completed')),
  progress smallint not null default 0 check (progress between 0 and 100),
  target_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects enable row level security;
create index if not exists idx_projects_user_status on public.projects (user_id, status);

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own projects" on public.projects;
create policy "Users manage own projects"
  on public.projects
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Project Tasks
create table if not exists public.project_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  status text not null default 'Todo' check (status in ('Todo', 'In Progress', 'Done')),
  priority text not null default 'Medium' check (priority in ('High', 'Medium', 'Low')),
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.project_tasks enable row level security;
create index if not exists idx_project_tasks_project on public.project_tasks (project_id);

drop trigger if exists trg_project_tasks_updated_at on public.project_tasks;
create trigger trg_project_tasks_updated_at
before update on public.project_tasks
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own project tasks" on public.project_tasks;
create policy "Users manage own project tasks"
  on public.project_tasks
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Skills
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text default 'Technical',
  weekly_target_hours numeric(5,2) not null default 4 check (weekly_target_hours >= 0),
  status text not null default 'Active' check (status in ('Queued', 'Active', 'On Track', 'Completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.skills enable row level security;
create index if not exists idx_skills_user on public.skills (user_id);

drop trigger if exists trg_skills_updated_at on public.skills;
create trigger trg_skills_updated_at
before update on public.skills
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own skills" on public.skills;
create policy "Users manage own skills"
  on public.skills
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Learning Logs
create table if not exists public.learning_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  skill_id uuid references public.skills(id) on delete set null,
  topic text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  notes text default '',
  logged_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.learning_logs enable row level security;
create index if not exists idx_learning_logs_user_logged_at on public.learning_logs (user_id, logged_at desc);

drop policy if exists "Users manage own learning logs" on public.learning_logs;
create policy "Users manage own learning logs"
  on public.learning_logs
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Reminders
create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null default 'General' check (category in ('DSA', 'Fitness', 'Projects', 'Skills', 'Career', 'General')),
  priority text not null default 'Medium' check (priority in ('High', 'Medium', 'Low')),
  time_block text not null default 'Morning' check (time_block in ('Morning', 'Afternoon', 'Evening')),
  estimated_minutes integer not null default 30 check (estimated_minutes > 0),
  remind_at timestamptz,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.reminders enable row level security;
create index if not exists idx_reminders_user_remind_at on public.reminders (user_id, remind_at);

drop trigger if exists trg_reminders_updated_at on public.reminders;
create trigger trg_reminders_updated_at
before update on public.reminders
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own reminders" on public.reminders;
create policy "Users manage own reminders"
  on public.reminders
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Achievements
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  code text not null,
  title text not null,
  description text default '',
  category text not null default 'General',
  unlocked_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, code)
);

alter table public.achievements enable row level security;

drop policy if exists "Users view own achievements" on public.achievements;
create policy "Users view own achievements"
  on public.achievements
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users insert own achievements" on public.achievements;
create policy "Users insert own achievements"
  on public.achievements
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Calendar Events
create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null default 'General' check (category in ('DSA', 'Fitness', 'Projects', 'Skills', 'Career', 'General')),
  event_type text not null default 'Reminder' check (event_type in ('Reminder', 'Deadline', 'Workout', 'Learning')),
  starts_at timestamptz not null,
  ends_at timestamptz,
  all_day boolean not null default false,
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.calendar_events enable row level security;
create index if not exists idx_calendar_events_user_starts on public.calendar_events (user_id, starts_at);

drop trigger if exists trg_calendar_events_updated_at on public.calendar_events;
create trigger trg_calendar_events_updated_at
before update on public.calendar_events
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own calendar events" on public.calendar_events;
create policy "Users manage own calendar events"
  on public.calendar_events
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 5. Motivational Quotes Table (Admin-managed, Publicly Readable Active Quotes)
-- ----------------------------------------------------------------------------
create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  quote_text text not null,
  author text not null default 'LevelUp Bro reminder',
  category text not null default 'General' check (
    category in ('Discipline', 'Coding', 'Fitness', 'Career', 'Learning', 'Growth', 'Resilience', 'General')
  ),
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (quote_text)
);

alter table public.quotes enable row level security;
create index if not exists idx_quotes_active_category on public.quotes (is_active, category);

drop trigger if exists trg_quotes_updated_at on public.quotes;
create trigger trg_quotes_updated_at
before update on public.quotes
for each row execute function public.set_updated_at();

drop policy if exists "Active quotes are readable by everyone" on public.quotes;
create policy "Active quotes are readable by everyone"
  on public.quotes
  for select
  to anon, authenticated
  using (is_active = true or public.is_admin(auth.uid()));

drop policy if exists "Admins can insert quotes" on public.quotes;
create policy "Admins can insert quotes"
  on public.quotes
  for insert
  to authenticated
  with check (public.is_admin(auth.uid()));

drop policy if exists "Admins can update quotes" on public.quotes;
create policy "Admins can update quotes"
  on public.quotes
  for update
  to authenticated
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

drop policy if exists "Admins can delete quotes" on public.quotes;
create policy "Admins can delete quotes"
  on public.quotes
  for delete
  to authenticated
  using (public.is_admin(auth.uid()));

-- ----------------------------------------------------------------------------
-- 6. Auto-provision Profile, Role ('user'), and Settings on Signup
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_username text;
  safe_username text;
begin
  raw_username := nullif(trim(new.raw_user_meta_data->>'username'), '');
  if raw_username is not null and raw_username ~ '^[a-zA-Z0-9_.-]{3,30}$' then
    -- Ensure uniqueness by appending short suffix if taken
    if exists (select 1 from public.profiles where username = raw_username) then
      safe_username := left(raw_username, 23) || '_' || substr(replace(new.id::text, '-', ''), 1, 6);
    else
      safe_username := raw_username;
    end if;
  else
    safe_username := 'user_' || substr(replace(new.id::text, '-', ''), 1, 10);
  end if;

  insert into public.profiles (id, full_name, username, email, avatar_url)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), nullif(trim(new.raw_user_meta_data->>'name'), ''), split_part(new.email, '@', 1)),
    safe_username,
    coalesce(new.email, ''),
    nullif(trim(new.raw_user_meta_data->>'avatar_url'), '')
  )
  on conflict (id) do nothing;

  -- Always enforce 'user' role on signup; never trust client metadata for roles
  insert into public.user_roles (user_id, role)
  values (new.id, 'user')
  on conflict (user_id) do nothing;

  insert into public.user_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 7. Storage Bucket for User Avatars
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152, -- 2 MB
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do nothing;

drop policy if exists "Avatar images are publicly accessible" on storage.objects;
create policy "Avatar images are publicly accessible"
  on storage.objects
  for select
  to public
  using (bucket_id = 'avatars');

drop policy if exists "Users can upload own avatar" on storage.objects;
create policy "Users can upload own avatar"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update own avatar" on storage.objects;
create policy "Users can update own avatar"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete own avatar" on storage.objects;
create policy "Users can delete own avatar"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
