# Security Policy — LevelUp Bro

## Architecture & Credential Isolation

This public repository contains **only** the client-side React/Vite application, public-safe SQL schema/migrations, and stateless Supabase Edge Function source code. **No secrets, private tokens, database credentials, or personal user data are stored in Git.**

### Where Sensitive Credentials Live
- **Client Runtime (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`):** Configured strictly inside Vercel / local `.env` (`.gitignore` excludes all `.env*` files except `.env.example`).
- **Elevated Server Credentials (`SUPABASE_SERVICE_ROLE_KEY`, `LEVELUP_OWNER_EMAIL`, `LEVELUP_BOOTSTRAP_SECRET`):** Stored exclusively in Supabase Edge Function / Vault server secrets. Never referenced in `src/` (enforced by automated checks in `tests/qa.test.ts`).

### Database & Authorization Guarantees
- **Row-Level Security (RLS)** is enabled on every user and system table in `public`.
- **Role Enforcement:** All user signups default strictly to `'user'` inside the `public.handle_new_user()` database trigger. Users cannot promote themselves via client payloads or signup metadata.
- **Server-Verified Admin RPCs:** Privileged operations (`admin_get_overview_metrics`, `admin_list_users`, `admin_set_user_role`) verify `public.is_admin(auth.uid())` directly inside PostgreSQL `SECURITY DEFINER` functions.
- **Owner Bootstrap:** `public.promote_owner_by_email(text)` has `EXECUTE` revoked from `public`, `anon`, and `authenticated`, making it callable only from the authenticated Supabase SQL Editor or `service_role`.

## Reporting a Security Issue

If you discover a security vulnerability, please **do not** open a public issue with exploit details. Contact the repository owner directly via GitHub.
