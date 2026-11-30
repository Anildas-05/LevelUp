-- ============================================================================
-- LevelUp Phase 6: Skills, Interactive Roadmaps & Learning Logs Schema
-- ============================================================================

-- 1. Extend public.skills safely
alter table public.skills
  add column if not exists current_level text not null default 'Beginner'
    check (current_level in ('Beginner', 'Intermediate', 'Advanced', 'Expert')),
  add column if not exists target_level text not null default 'Advanced'
    check (target_level in ('Beginner', 'Intermediate', 'Advanced', 'Expert')),
  add column if not exists progress smallint not null default 0
    check (progress between 0 and 100),
  add column if not exists learning_hours numeric(7,2) not null default 0
    check (learning_hours >= 0),
  add column if not exists start_date date,
  add column if not exists target_date date,
  add column if not exists notes text not null default '';

alter table public.skills
  drop constraint if exists skills_status_check;

alter table public.skills
  add constraint skills_status_check check (
    status in ('Queued', 'Active', 'In Progress', 'On Track', 'Completed')
  );

-- 2. Skill Roadmap Modules
create table if not exists public.skill_modules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete cascade,
  title text not null,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.skill_modules enable row level security;
create index if not exists idx_skill_modules_skill
  on public.skill_modules (skill_id, sort_order);

drop trigger if exists trg_skill_modules_updated_at on public.skill_modules;
create trigger trg_skill_modules_updated_at
before update on public.skill_modules
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own skill modules" on public.skill_modules;
create policy "Users manage own skill modules"
  on public.skill_modules
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Skill Roadmap Topics
create table if not exists public.skill_topics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete cascade,
  module_id uuid not null references public.skill_modules(id) on delete cascade,
  title text not null,
  status text not null default 'Upcoming' check (status in ('Upcoming', 'In Progress', 'Completed')),
  completed boolean not null default false,
  deadline date,
  notes text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.skill_topics enable row level security;
create index if not exists idx_skill_topics_module_order
  on public.skill_topics (module_id, sort_order);

drop trigger if exists trg_skill_topics_updated_at on public.skill_topics;
create trigger trg_skill_topics_updated_at
before update on public.skill_topics
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own skill topics" on public.skill_topics;
create policy "Users manage own skill topics"
  on public.skill_topics
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Skill Topic Subtasks
create table if not exists public.skill_topic_subtasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id uuid not null references public.skill_topics(id) on delete cascade,
  title text not null,
  completed boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.skill_topic_subtasks enable row level security;
create index if not exists idx_skill_topic_subtasks_topic
  on public.skill_topic_subtasks (topic_id, sort_order);

drop policy if exists "Users manage own skill topic subtasks" on public.skill_topic_subtasks;
create policy "Users manage own skill topic subtasks"
  on public.skill_topic_subtasks
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. Skill Learning Resources
create table if not exists public.skill_resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete cascade,
  topic_id uuid references public.skill_topics(id) on delete cascade,
  title text not null,
  url text not null,
  resource_type text not null default 'Article'
    check (resource_type in ('Article', 'Video', 'Docs', 'Course', 'Repo', 'Other')),
  created_at timestamptz not null default now()
);

alter table public.skill_resources enable row level security;
create index if not exists idx_skill_resources_skill
  on public.skill_resources (skill_id, topic_id);

drop policy if exists "Users manage own skill resources" on public.skill_resources;
create policy "Users manage own skill resources"
  on public.skill_resources
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 6. Learning Goals
create table if not exists public.learning_goals (
  user_id uuid primary key references auth.users(id) on delete cascade,
  weekly_hours_target numeric(5,2) not null default 12 check (weekly_hours_target between 1 and 168),
  daily_minutes_target integer not null default 60 check (daily_minutes_target between 10 and 720),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.learning_goals enable row level security;

drop trigger if exists trg_learning_goals_updated_at on public.learning_goals;
create trigger trg_learning_goals_updated_at
before update on public.learning_goals
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own learning goals" on public.learning_goals;
create policy "Users manage own learning goals"
  on public.learning_goals
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 7. Extend public.learning_logs
alter table public.learning_logs
  add column if not exists topic_id uuid references public.skill_topics(id) on delete set null,
  add column if not exists resource_url text,
  add column if not exists logged_date date not null default current_date;

update public.learning_logs
set logged_date = (logged_at at time zone 'UTC')::date
where logged_date is null;

create index if not exists idx_learning_logs_user_date
  on public.learning_logs (user_id, logged_date desc);
