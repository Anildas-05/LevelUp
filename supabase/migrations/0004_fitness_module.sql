-- ============================================================================
-- LevelUp Phase 4: Complete Fitness & Workout Module Schema + RLS
-- ============================================================================

-- 1. Workout Splits (supports default & user-created custom splits)
create table if not exists public.workout_splits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.workout_splits enable row level security;
create index if not exists idx_workout_splits_user_active
  on public.workout_splits (user_id, is_active);

drop trigger if exists trg_workout_splits_updated_at on public.workout_splits;
create trigger trg_workout_splits_updated_at
before update on public.workout_splits
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own workout splits" on public.workout_splits;
create policy "Users manage own workout splits"
  on public.workout_splits
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 2. Workout Days (1 = Monday .. 7 = Sunday)
create table if not exists public.workout_days (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  split_id uuid not null references public.workout_splits(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 1 and 7),
  title text not null,
  focus_muscles text not null default '',
  is_rest_day boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (split_id, day_of_week)
);

alter table public.workout_days enable row level security;
create index if not exists idx_workout_days_split_day
  on public.workout_days (split_id, day_of_week);

drop trigger if exists trg_workout_days_updated_at on public.workout_days;
create trigger trg_workout_days_updated_at
before update on public.workout_days
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own workout days" on public.workout_days;
create policy "Users manage own workout days"
  on public.workout_days
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Exercises per Workout Day
create table if not exists public.workout_exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_day_id uuid not null references public.workout_days(id) on delete cascade,
  name text not null,
  muscle_group text not null default 'Full Body',
  sets integer not null default 3 check (sets between 1 and 30),
  reps text not null default '10',
  weight numeric(7,2) not null default 0 check (weight >= 0),
  weight_unit text not null default 'kg' check (weight_unit in ('kg', 'lbs')),
  rest_seconds integer not null default 90 check (rest_seconds between 0 and 600),
  duration_minutes integer check (duration_minutes is null or duration_minutes >= 0),
  notes text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.workout_exercises enable row level security;
create index if not exists idx_workout_exercises_day_order
  on public.workout_exercises (workout_day_id, sort_order);

drop trigger if exists trg_workout_exercises_updated_at on public.workout_exercises;
create trigger trg_workout_exercises_updated_at
before update on public.workout_exercises
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own workout exercises" on public.workout_exercises;
create policy "Users manage own workout exercises"
  on public.workout_exercises
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Workout Sessions (logged / completed / in-progress workouts)
create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_day_id uuid references public.workout_days(id) on delete set null,
  session_date date not null default current_date,
  workout_name text not null,
  duration_minutes integer not null default 0 check (duration_minutes >= 0),
  exercises_completed integer not null default 0 check (exercises_completed >= 0),
  exercises_total integer not null default 0 check (exercises_total >= 0),
  status text not null default 'Completed' check (status in ('In Progress', 'Completed')),
  notes text not null default '',
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.workout_sessions enable row level security;
create index if not exists idx_workout_sessions_user_date
  on public.workout_sessions (user_id, session_date desc);

drop trigger if exists trg_workout_sessions_updated_at on public.workout_sessions;
create trigger trg_workout_sessions_updated_at
before update on public.workout_sessions
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own workout sessions" on public.workout_sessions;
create policy "Users manage own workout sessions"
  on public.workout_sessions
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. Exercise Logs (per-exercise performance history inside sessions)
create table if not exists public.exercise_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid not null references public.workout_sessions(id) on delete cascade,
  exercise_id uuid references public.workout_exercises(id) on delete set null,
  exercise_name text not null,
  muscle_group text not null default 'Full Body',
  sets_completed integer not null default 0 check (sets_completed >= 0),
  reps text not null default '10',
  weight numeric(7,2) not null default 0 check (weight >= 0),
  weight_unit text not null default 'kg' check (weight_unit in ('kg', 'lbs')),
  duration_minutes integer check (duration_minutes is null or duration_minutes >= 0),
  completed boolean not null default true,
  notes text not null default '',
  logged_date date not null default current_date,
  created_at timestamptz not null default now()
);

alter table public.exercise_logs enable row level security;
create index if not exists idx_exercise_logs_user_name_date
  on public.exercise_logs (user_id, exercise_name, logged_date desc);

drop policy if exists "Users manage own exercise logs" on public.exercise_logs;
create policy "Users manage own exercise logs"
  on public.exercise_logs
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 6. Body Measurements (optional body tracking & progression)
create table if not exists public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  measured_date date not null default current_date,
  bodyweight numeric(6,2) check (bodyweight is null or bodyweight > 0),
  waist numeric(6,2) check (waist is null or waist > 0),
  chest numeric(6,2) check (chest is null or chest > 0),
  arms numeric(6,2) check (arms is null or arms > 0),
  custom_label text default '',
  custom_value numeric(7,2),
  unit_system text not null default 'metric' check (unit_system in ('metric', 'imperial')),
  notes text not null default '',
  created_at timestamptz not null default now()
);

alter table public.body_measurements enable row level security;
create index if not exists idx_body_measurements_user_date
  on public.body_measurements (user_id, measured_date desc);

drop policy if exists "Users manage own body measurements" on public.body_measurements;
create policy "Users manage own body measurements"
  on public.body_measurements
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
