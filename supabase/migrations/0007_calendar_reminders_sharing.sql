-- ============================================================================
-- LevelUp Phase 7: Global Calendar, Reminders, Notifications & Public Sharing
-- ============================================================================

-- 1. Extend public.reminders for full date/time/repeat/snooze/association
alter table public.reminders
  add column if not exists remind_date date,
  add column if not exists remind_time text default '09:00',
  add column if not exists repeat_rule text not null default 'None'
    check (repeat_rule in ('None', 'Daily', 'Weekdays', 'Weekly', 'Monthly')),
  add column if not exists snoozed_until timestamptz,
  add column if not exists linked_module text default 'General',
  add column if not exists notes text not null default '';

create index if not exists idx_reminders_user_date
  on public.reminders (user_id, remind_date, completed);

-- 2. Extend public.calendar_events for status & date filtering
alter table public.calendar_events
  add column if not exists event_date date,
  add column if not exists status text not null default 'Planned'
    check (status in ('Planned', 'Completed', 'Missed'));

update public.calendar_events
set event_date = (starts_at at time zone 'UTC')::date
where event_date is null;

-- 3. Notification Preferences & Consistency Rules
create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  push_enabled boolean not null default false,
  reminders_enabled boolean not null default true,
  ringtone text not null default 'Default'
    check (ringtone in ('Gentle', 'Chime', 'Digital', 'Bell', 'Motivational', 'Default')),
  notification_sound text not null default 'Chime'
    check (notification_sound in ('Gentle', 'Chime', 'Digital', 'Bell', 'Motivational', 'Default')),
  vibration_enabled boolean not null default true,
  frequency text not null default 'Immediate'
    check (frequency in ('Immediate', 'Hourly Digest', 'Daily Summary')),
  quiet_hours_enabled boolean not null default false,
  quiet_start text not null default '22:30',
  quiet_end text not null default '07:00',
  consistency_rule text not null default 'any_pillar'
    check (consistency_rule in ('any_pillar', 'two_pillars', 'all_planned')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.notification_preferences enable row level security;

drop trigger if exists trg_notification_preferences_updated_at on public.notification_preferences;
create trigger trg_notification_preferences_updated_at
before update on public.notification_preferences
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own notification preferences" on public.notification_preferences;
create policy "Users manage own notification preferences"
  on public.notification_preferences
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Lock down public.profiles so email is NEVER publicly exposed
drop policy if exists "Public profiles readable when enabled" on public.profiles;

-- 5. Dedicated Sanitized Public Profiles & Selective Sharing Permissions
--    Never stores email, private notes, reminders, or sensitive user info.
create table if not exists public.public_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text not null default '',
  bio text not null default '',
  avatar_url text,
  is_enabled boolean not null default false,
  share_dsa boolean not null default true,
  share_streaks boolean not null default true,
  share_fitness boolean not null default false,
  share_skills boolean not null default true,
  share_projects boolean not null default true,
  share_achievements boolean not null default true,
  snapshot_stats jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint public_username_format check (username ~ '^[a-zA-Z0-9_.-]{3,30}$')
);

alter table public.public_profiles enable row level security;
create index if not exists idx_public_profiles_username_enabled
  on public.public_profiles (username, is_enabled);

drop trigger if exists trg_public_profiles_updated_at on public.public_profiles;
create trigger trg_public_profiles_updated_at
before update on public.public_profiles
for each row execute function public.set_updated_at();

-- Owner can manage their own public profile settings
drop policy if exists "Owners manage own public profile" on public.public_profiles;
create policy "Owners manage own public profile"
  on public.public_profiles
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Anyone can view ONLY explicitly enabled public profiles (sanitized fields only)
drop policy if exists "Enabled public profiles are readable" on public.public_profiles;
create policy "Enabled public profiles are readable"
  on public.public_profiles
  for select
  to anon, authenticated
  using (is_enabled = true);

-- 6. Activity Summaries (cached daily rollups per user)
create table if not exists public.activity_summaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  summary_date date not null,
  dsa_count integer not null default 0,
  workouts_count integer not null default 0,
  project_tasks_count integer not null default 0,
  learning_minutes integer not null default 0,
  day_status text not null default 'inactive'
    check (day_status in ('completed', 'partial', 'missed', 'rest', 'inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, summary_date)
);

alter table public.activity_summaries enable row level security;
create index if not exists idx_activity_summaries_user_date
  on public.activity_summaries (user_id, summary_date desc);

drop trigger if exists trg_activity_summaries_updated_at on public.activity_summaries;
create trigger trg_activity_summaries_updated_at
before update on public.activity_summaries
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own activity summaries" on public.activity_summaries;
create policy "Users manage own activity summaries"
  on public.activity_summaries
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
