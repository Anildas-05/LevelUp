-- ============================================================================
-- LevelUp Phase 8: Admin Dashboard, Templates, Feedback, Achievements & RPCs
-- ============================================================================

-- 1. Feedback Submissions
create table if not exists public.feedback_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null default 'General' check (category in ('Bug', 'Feature', 'General')),
  subject text not null,
  message text not null,
  status text not null default 'Open' check (status in ('Open', 'Reviewed', 'Resolved')),
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.feedback_submissions enable row level security;

drop trigger if exists trg_feedback_submissions_updated_at on public.feedback_submissions;
create trigger trg_feedback_submissions_updated_at
before update on public.feedback_submissions
for each row execute function public.set_updated_at();

drop policy if exists "Users can submit and view own feedback" on public.feedback_submissions;
create policy "Users can submit and view own feedback"
  on public.feedback_submissions
  for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin(auth.uid()));

drop policy if exists "Users can insert own feedback" on public.feedback_submissions;
create policy "Users can insert own feedback"
  on public.feedback_submissions
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Admins can update feedback" on public.feedback_submissions;
create policy "Admins can update feedback"
  on public.feedback_submissions
  for update
  to authenticated
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

drop policy if exists "Admins can delete feedback" on public.feedback_submissions;
create policy "Admins can delete feedback"
  on public.feedback_submissions
  for delete
  to authenticated
  using (public.is_admin(auth.uid()));

-- 2. Admin-Managed Default, Workout & Skill Roadmap Templates
create table if not exists public.admin_templates (
  id uuid primary key default gen_random_uuid(),
  template_type text not null check (template_type in ('default', 'workout', 'skill_roadmap')),
  name text not null,
  description text not null default '',
  payload jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.admin_templates enable row level security;

drop trigger if exists trg_admin_templates_updated_at on public.admin_templates;
create trigger trg_admin_templates_updated_at
before update on public.admin_templates
for each row execute function public.set_updated_at();

drop policy if exists "Authenticated users read active templates" on public.admin_templates;
create policy "Authenticated users read active templates"
  on public.admin_templates
  for select
  to authenticated
  using (is_active = true or public.is_admin(auth.uid()));

drop policy if exists "Admins manage templates" on public.admin_templates;
create policy "Admins manage templates"
  on public.admin_templates
  for all
  to authenticated
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

-- 3. Achievement Definitions (Admin-managed)
create table if not exists public.achievement_definitions (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  title text not null,
  description text not null default '',
  category text not null default 'General' check (category in ('DSA', 'Fitness', 'Projects', 'Skills', 'Consistency', 'General')),
  metric_key text not null default 'dsa_total',
  threshold_value integer not null default 1 check (threshold_value >= 1),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.achievement_definitions enable row level security;

drop trigger if exists trg_achievement_definitions_updated_at on public.achievement_definitions;
create trigger trg_achievement_definitions_updated_at
before update on public.achievement_definitions
for each row execute function public.set_updated_at();

drop policy if exists "Authenticated users read active achievement definitions" on public.achievement_definitions;
create policy "Authenticated users read active achievement definitions"
  on public.achievement_definitions
  for select
  to authenticated
  using (is_active = true or public.is_admin(auth.uid()));

drop policy if exists "Admins manage achievement definitions" on public.achievement_definitions;
create policy "Admins manage achievement definitions"
  on public.achievement_definitions
  for all
  to authenticated
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

-- 4. Global Application Settings (Admin-managed)
create table if not exists public.app_settings (
  id text primary key default 'global',
  maintenance_mode boolean not null default false,
  allow_public_signups boolean not null default true,
  default_daily_dsa_target integer not null default 4 check (default_daily_dsa_target between 1 and 50),
  default_weekly_learning_hours numeric(5,2) not null default 12 check (default_weekly_learning_hours between 1 and 168),
  announcement_banner text not null default '',
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.app_settings enable row level security;

drop trigger if exists trg_app_settings_updated_at on public.app_settings;
create trigger trg_app_settings_updated_at
before update on public.app_settings
for each row execute function public.set_updated_at();

drop policy if exists "Authenticated users read app settings" on public.app_settings;
create policy "Authenticated users read app settings"
  on public.app_settings
  for select
  to authenticated
  using (true);

drop policy if exists "Admins update app settings" on public.app_settings;
create policy "Admins update app settings"
  on public.app_settings
  for all
  to authenticated
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

insert into public.app_settings (id)
values ('global')
on conflict (id) do nothing;

-- Seed starter templates & achievement definitions idempotently
insert into public.admin_templates (template_type, name, description, payload, is_active)
select 'workout', 'Default Performance Split', 'Push / Pull / Legs / Upper / Lower / Cardio & Core / Rest', '{"days": 7, "style": "hypertrophy_strength"}'::jsonb, true
where not exists (select 1 from public.admin_templates where name = 'Default Performance Split');

insert into public.admin_templates (template_type, name, description, payload, is_active)
select 'skill_roadmap', 'MERN Stack Roadmap', 'HTML, CSS, JS, Git, React, Node.js, Express, MongoDB, Auth, Deployment', '{"nodes": 10, "category": "MERN Stack"}'::jsonb, true
where not exists (select 1 from public.admin_templates where name = 'MERN Stack Roadmap');

insert into public.achievement_definitions (code, title, description, category, metric_key, threshold_value)
values
  ('dsa_streak_7', '7-Day DSA Streak', 'Solve at least one DSA problem for 7 consecutive days.', 'DSA', 'dsa_longest_streak', 7),
  ('dsa_solved_25', '25 Problems Solved', 'Log 25 solved DSA problems in your workspace.', 'DSA', 'dsa_total', 25),
  ('fitness_sessions_10', '10 Training Sessions', 'Complete 10 structured workout sessions.', 'Fitness', 'workouts_total', 10),
  ('project_ship_1', 'Builder Milestone', 'Complete and ship your first project.', 'Projects', 'projects_completed', 1),
  ('skills_hours_20', '20 Hours of Deep Study', 'Log 20 hours across your skill roadmaps.', 'Skills', 'learning_hours_total', 20),
  ('global_streak_14', '14-Day Consistency', 'Maintain your unified daily consistency streak for 14 days.', 'Consistency', 'global_longest_streak', 14)
on conflict (code) do nothing;

-- 5. Server-Side Admin RPCs (Strict is_admin() verification inside PostgreSQL)
create or replace function public.admin_get_overview_metrics()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  res jsonb;
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'Forbidden: admin access required';
  end if;

  select jsonb_build_object(
    'total_users', (select count(*) from public.profiles),
    'total_admins', (select count(*) from public.user_roles where role = 'admin'),
    'total_dsa_problems', (select count(*) from public.dsa_problems),
    'total_workouts', (select count(*) from public.workout_sessions where status = 'Completed'),
    'total_projects', (select count(*) from public.projects),
    'total_skills', (select count(*) from public.skills),
    'total_learning_minutes', (select coalesce(sum(duration_minutes), 0) from public.learning_logs),
    'active_quotes', (select count(*) from public.quotes where is_active = true),
    'total_quotes', (select count(*) from public.quotes),
    'open_feedback', (select count(*) from public.feedback_submissions where status = 'Open')
  ) into res;

  return res;
end;
$$;

revoke all on function public.admin_get_overview_metrics() from public;
grant execute on function public.admin_get_overview_metrics() to authenticated;

create or replace function public.admin_list_users()
returns table (
  user_id uuid,
  full_name text,
  username text,
  email text,
  role text,
  created_at timestamptz,
  dsa_count bigint,
  workouts_count bigint,
  projects_count bigint,
  skills_count bigint
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'Forbidden: admin access required';
  end if;

  return query
  select
    p.id as user_id,
    p.full_name,
    p.username,
    p.email,
    coalesce(r.role, 'user') as role,
    p.created_at,
    (select count(*) from public.dsa_problems d where d.user_id = p.id) as dsa_count,
    (select count(*) from public.workout_sessions w where w.user_id = p.id and w.status = 'Completed') as workouts_count,
    (select count(*) from public.projects pr where pr.user_id = p.id) as projects_count,
    (select count(*) from public.skills s where s.user_id = p.id) as skills_count
  from public.profiles p
  left join public.user_roles r on r.user_id = p.id
  order by p.created_at desc;
end;
$$;

revoke all on function public.admin_list_users() from public;
grant execute on function public.admin_list_users() to authenticated;

create or replace function public.admin_set_user_role(target_user_id uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  admin_count integer;
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'Forbidden: admin access required';
  end if;

  if new_role not in ('user', 'admin') then
    raise exception 'Invalid role: must be user or admin';
  end if;

  if target_user_id = auth.uid() and new_role = 'user' then
    select count(*) into admin_count from public.user_roles where role = 'admin';
    if admin_count <= 1 then
      raise exception 'Cannot demote the last remaining admin';
    end if;
  end if;

  insert into public.user_roles (user_id, role, assigned_by)
  values (target_user_id, new_role, auth.uid())
  on conflict (user_id) do update
  set role = excluded.role,
      assigned_by = excluded.assigned_by,
      updated_at = now();
end;
$$;

revoke all on function public.admin_set_user_role(uuid, text) from public;
grant execute on function public.admin_set_user_role(uuid, text) to authenticated;
