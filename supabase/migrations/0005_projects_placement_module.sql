-- ============================================================================
-- LevelUp Phase 5: Projects, Side Hustles & Placement Preparation Schema
-- ============================================================================

-- 1. Extend public.projects safely
alter table public.projects
  add column if not exists category text not null default 'Side Hustle',
  add column if not exists start_date date,
  add column if not exists tech_stack text[] not null default '{}',
  add column if not exists github_url text,
  add column if not exists deployment_url text,
  add column if not exists notes text not null default '';

-- Normalize legacy statuses from initial schema
update public.projects set status = 'In Progress' where status = 'Active';
update public.projects set status = 'On Hold' where status = 'Paused';
update public.projects set status = 'Planned' where status = 'Planning';

alter table public.projects
  drop constraint if exists projects_status_check;

alter table public.projects
  add constraint projects_status_check check (
    status in ('Idea', 'Backlog', 'Planned', 'In Progress', 'Review', 'Completed', 'On Hold')
  );

alter table public.projects
  alter column status set default 'Planned';

-- 2. Project Milestones
create table if not exists public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  due_date date,
  completed boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.project_milestones enable row level security;
create index if not exists idx_project_milestones_project
  on public.project_milestones (project_id, sort_order);

drop trigger if exists trg_project_milestones_updated_at on public.project_milestones;
create trigger trg_project_milestones_updated_at
before update on public.project_milestones
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own project milestones" on public.project_milestones;
create policy "Users manage own project milestones"
  on public.project_milestones
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Extend public.project_tasks for Kanban + Milestones + Notes
alter table public.project_tasks
  add column if not exists milestone_id uuid references public.project_milestones(id) on delete set null,
  add column if not exists notes text not null default '',
  add column if not exists sort_order integer not null default 0;

alter table public.project_tasks
  drop constraint if exists project_tasks_status_check;

alter table public.project_tasks
  add constraint project_tasks_status_check check (
    status in ('Backlog', 'Todo', 'In Progress', 'Review', 'Done')
  );

-- 4. Project Subtasks
create table if not exists public.project_subtasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid not null references public.project_tasks(id) on delete cascade,
  title text not null,
  completed boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.project_subtasks enable row level security;
create index if not exists idx_project_subtasks_task
  on public.project_subtasks (task_id, sort_order);

drop policy if exists "Users manage own project subtasks" on public.project_subtasks;
create policy "Users manage own project subtasks"
  on public.project_subtasks
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. Job Applications (Company Tracker)
create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company_name text not null,
  job_role text not null,
  application_url text,
  applied_date date,
  assessment_date date,
  interview_date date,
  deadline date,
  status text not null default 'Interested' check (
    status in ('Interested', 'Applied', 'Assessment', 'Interview', 'Selected', 'Rejected', 'On Hold')
  ),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.job_applications enable row level security;
create index if not exists idx_job_applications_user_status
  on public.job_applications (user_id, status);

drop trigger if exists trg_job_applications_updated_at on public.job_applications;
create trigger trg_job_applications_updated_at
before update on public.job_applications
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own job applications" on public.job_applications;
create policy "Users manage own job applications"
  on public.job_applications
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 6. Placement Preparation Tasks (tracks & company-specific prep plans)
create table if not exists public.placement_prep_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid references public.job_applications(id) on delete set null,
  category text not null default 'Technical Interviews' check (
    category in (
      'Aptitude',
      'DSA',
      'Technical Interviews',
      'HR Preparation',
      'Mock Interviews',
      'Resume Preparation',
      'Communication',
      'Company Research',
      'Coding Assessments',
      'System Design'
    )
  ),
  title text not null,
  priority text not null default 'Medium' check (priority in ('High', 'Medium', 'Low')),
  due_date date,
  completed boolean not null default false,
  notes text not null default '',
  resource_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.placement_prep_tasks enable row level security;
create index if not exists idx_placement_prep_tasks_user_cat
  on public.placement_prep_tasks (user_id, category, completed);

drop trigger if exists trg_placement_prep_tasks_updated_at on public.placement_prep_tasks;
create trigger trg_placement_prep_tasks_updated_at
before update on public.placement_prep_tasks
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own placement prep tasks" on public.placement_prep_tasks;
create policy "Users manage own placement prep tasks"
  on public.placement_prep_tasks
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
