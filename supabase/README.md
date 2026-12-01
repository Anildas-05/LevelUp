# LevelUp Bro — Supabase Backend Setup Guide

This guide covers setting up PostgreSQL, Authentication, Storage, Row-Level Security (RLS), the Motivational Quotes table, and the secure Owner/Admin role.

## 1. Create a Supabase Project & Configure Environment Variables

1. Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Copy `.env.example` to `.env` in the project root:
   ```bash
   cp .env.example .env
   ```
3. In **Project Settings → API**, copy your **Project URL** and **anon public key** into `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
   > **Security Notice:** Never place the `service_role` key in `.env` or any `VITE_*` variable.

## 2. Run Database Migrations

Run the SQL files in order inside the **Supabase SQL Editor** (or via `supabase db push` if using the Supabase CLI):

1. `supabase/migrations/0001_initial_schema.sql`
   - Creates `profiles`, `user_roles`, `user_settings`, `daily_logs`, `dsa_problems`, `workout_logs`, `projects`, `project_tasks`, `skills`, `learning_logs`, `reminders`, `achievements`, `calendar_events`, and `quotes`.
   - Enables Row-Level Security (`RLS`) on all tables.
   - Creates `on_auth_user_created` trigger to automatically provision `profiles`, `user_roles` (always `'user'`), and `user_settings` when a user signs up.
   - Creates the `avatars` storage bucket and folder-scoped RLS policies (`<user_id>/...`).
2. `supabase/migrations/0002_seed_quotes.sql`
   - Seeds the 105 curated motivational quotes across all 8 categories (`Discipline`, `Coding`, `Fitness`, `Career`, `Learning`, `Growth`, `Resilience`, `General`).
3. `supabase/migrations/0003_dsa_module.sql`
   - Adds `solved_date`, `solution_reference`, strict `platform` and `topic` check constraints, and date/topic indexes to `public.dsa_problems`.
4. `supabase/migrations/0004_fitness_module.sql`
   - Creates `workout_splits`, `workout_days`, `workout_exercises`, `workout_sessions`, `exercise_logs`, and `body_measurements` with strict user-owned RLS policies.
5. `supabase/migrations/0005_projects_placement_module.sql`
   - Extends `projects` & `project_tasks`, and creates `project_milestones`, `project_subtasks`, `job_applications`, and `placement_prep_tasks` with strict user-owned RLS policies.
6. `supabase/migrations/0006_skills_learning_module.sql`
   - Extends `skills` & `learning_logs`, and creates `skill_modules`, `skill_topics`, `skill_topic_subtasks`, `skill_resources`, and `learning_goals` with strict user-owned RLS policies.
7. `supabase/migrations/0007_calendar_reminders_sharing.sql`
   - Extends `reminders` & `calendar_events`, creates `notification_preferences`, `public_profiles` (sanitized sharing without email/notes/reminders), and `activity_summaries` with strict RLS.
8. `supabase/migrations/0008_admin_and_templates.sql`
   - Creates `feedback_submissions`, `admin_templates`, `achievement_definitions`, `app_settings`, and server-verified admin RPCs (`admin_get_overview_metrics`, `admin_list_users`, `admin_set_user_role`).
9. `supabase/migrations/0009_table_grants.sql`
   - Grants schema `public` and table/sequence permissions to `authenticated` (with RLS enforcement) and read-only `anon` access strictly for public/shared endpoints.
10. `supabase/migrations/0010_rebrand_levelup_bro.sql`
    - Updates quote attribution defaults to `'LevelUp Bro reminder'`.

## 3. Configure Authentication & Redirect URLs

In **Authentication → URL Configuration**:
- Set **Site URL** to your production URL (`https://levelupbro.vercel.app`) or local dev URL (`http://localhost:5173`).
- Add **Redirect URLs**:
  - `https://levelupbro.vercel.app/**`
  - `http://localhost:5173/**`

### Optional: Google OAuth
1. In **Authentication → Providers → Google**, enable Google Sign-In.
2. Add your Google Cloud OAuth Client ID and Client Secret, and set the Authorized Redirect URI in Google Cloud Console to your Supabase callback URL (`https://<project-ref>.supabase.co/auth/v1/callback`).

## 4. Assign the Initial Owner / Admin Role (Server-Side Only)

Ordinary users are always created with `role = 'user'` and have no `INSERT` or `UPDATE` RLS permission on `public.user_roles`.

To promote your initial owner account after signing up and verifying your email, run the following command in the **Supabase SQL Editor** (which executes as a privileged server role):

```sql
select public.promote_owner_by_email('your-owner-email@domain.com');
```

Once promoted, sign out and back in (or refresh the session) to access the protected `/admin` route.
