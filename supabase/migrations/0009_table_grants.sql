-- ============================================================================
-- LevelUp Table & Schema Grants for Supabase Roles
-- Fixes "permission denied for table ..." when default schema privileges do not
-- auto-grant newly created tables to `authenticated` / `anon`.
-- All tables remain protected by Row Level Security (RLS).
-- ============================================================================

grant usage on schema public to anon, authenticated;

-- Authenticated users rely on RLS policies on every table for row-level isolation
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Anon read-only access strictly for public/shared endpoints (filtered by RLS)
grant select on public.quotes to anon;
grant select on public.public_profiles to anon;
grant select on public.achievement_definitions to anon;
grant select on public.admin_templates to anon;
grant select on public.app_settings to anon;

-- Ensure future tables/sequences in public automatically receive authenticated grants
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;

alter default privileges in schema public
  grant usage, select on sequences to authenticated;

-- Re-assert sensitive owner bootstrap helper remains locked down
revoke all on function public.promote_owner_by_email(text) from public, anon, authenticated;
