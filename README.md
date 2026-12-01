<div align="center">

<img src="public/images/anime-emblem.jpg" alt="LevelUp Bro Emblem" width="88" height="88" style="border-radius: 18px;" />

# LevelUp Bro

### *Become better. Every single day.*

**A full-stack Personal Performance Operating System built for coding discipline, physical training, shipping projects, placement readiness, and continuous skill mastery.**

<br />

[![Live App](https://img.shields.io/badge/Live_App-levelupbro.vercel.app-34D399?style=for-the-badge&logo=vercel&logoColor=white)](https://levelupbro.vercel.app)
[![React 19](https://img.shields.io/badge/React-19-60A5FA?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres_%2B_RLS-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![PWA Ready](https://img.shields.io/badge/PWA-Installable-A78BFA?style=for-the-badge&logo=pwa&logoColor=white)](https://levelupbro.vercel.app)

<br />

<img src="public/images/hero-anime.jpg" alt="LevelUp Bro Anime Cyber-Scholar Banner" width="100%" />

</div>

---

## Live Deployment

- **Production Web & PWA App:** **[https://levelupbro.vercel.app](https://levelupbro.vercel.app)**
- **Install on Mobile:** Open **[levelupbro.vercel.app](https://levelupbro.vercel.app)** on Android Chrome (*Install App*) or iOS Safari (*Add to Home Screen*) for a standalone full-screen experience.

---

## Core Modules & Features

| Pillar | What It Powers |
| :--- | :--- |
| **Command Dashboard** | Hero Rank & XP progress crest (`E-Rank` to `S-Rank`), circular daily completion tracker, 4 live pillar cards, time-blocked *Today's Focus*, interactive 7-day stacked activity chart, upcoming timeline, and a 105+ curated motivational quote engine. |
| **DSA Progress** *(Blue Pillar)* | Full CRUD for coding problems across 22 topics and 6 platforms, timezone-accurate current/longest/weekly streaks, 365-day consistency heatmap, difficulty breakdown, and daily solve target ring. |
| **Fitness & Workouts** *(Coral Pillar)* | Editable 7-day workout splits (Push/Pull/Legs/Upper/Lower/Cardio/Rest), custom splits, full-screen **Workout Mode** with circular **Rest Timer**, PR analytics, body measurements, and rest-day-aware calendar. |
| **Projects & Placement Prep** *(Amber Pillar)* | Grid/Kanban/List views, project detail pages with milestones, 5-column task Kanban, subtasks, and notes — paired with a 10-track Placement Prep workspace and 7-stage Company Application Pipeline. |
| **Skills & Roadmaps** *(Violet Pillar)* | 22 skill categories, starter 10-node MERN Stack roadmap, connected visual roadmap nodes (*Completed*, *In Progress*, *Upcoming*), study timer, resources, and learning analytics. |
| **Global Calendar, Reminders & Sharing** | Month/Week/Day/Agenda views, unified `🔥/🟢/🟡/😔/⚪` streak calendar, snoozeable reminders, 6 synthesized Web Audio ringtones, Service Worker notifications with quiet hours, and sanitized `/u/:username` public progress cards. |
| **Owner / Admin Console** | Server-verified `/admin` workspace for platform metrics, role management, motivational quote library + preview, workout/roadmap templates, achievement rules, feedback triage, and global app settings. |

---

## Security & Public Repository Architecture

**LevelUp Bro** is structured so the source code can remain public while **all authentication secrets, runtime keys, database credentials, and owner rights stay strictly private**:

- **Zero Secrets in Git:** `.env`, `.env.*`, certificates, and CLI temp folders are excluded via [`.gitignore`](.gitignore). Only public-safe placeholder templates appear in [`.env.example`](.env.example).
- **No Service-Role Exposure:** `SUPABASE_SERVICE_ROLE_KEY` is never referenced in `src/` (guarded by [`tests/qa.test.ts`](tests/qa.test.ts)).
- **Row-Level Security (RLS):** Enabled on every PostgreSQL table so authenticated users can only access their own records.
- **Tamper-Proof Roles:** Public signup always enforces the `'user'` role inside `public.handle_new_user()`. Admin actions verify `public.is_admin(auth.uid())` server-side inside `SECURITY DEFINER` RPCs.
- **Protected Owner Promotion:** `public.promote_owner_by_email(text)` is revoked from `public`, `anon`, and `authenticated`, and `bootstrap-owner` requires server-configured secrets.

See [`SECURITY.md`](SECURITY.md) for the full security policy.

---

## Project Structure

```text
levelup-bro/
├── public/
│   ├── images/                # Anime hero, companion & rank crest artwork
│   ├── manifest.webmanifest   # PWA installation manifest
│   └── sw.js                  # Service Worker for background notifications
├── src/
│   ├── components/            # Brand, dashboard, pillar, layout & UI primitives
│   ├── config/                # Navigation routes & workspace config
│   ├── context/               # Auth, Theme, Toast & live pillar state providers
│   ├── data/                  # 105+ motivational quotes & sample preview fixtures
│   ├── lib/                   # Supabase browser client (anon key only)
│   ├── pages/                 # Route views (Dashboard, Pillars, Profile, Admin, Auth)
│   ├── services/              # Typed Supabase data & RPC service layer
│   ├── types/                 # TypeScript interfaces & domain types
│   └── utils/                 # Analytics, streak engines & Web Audio ringtones
├── supabase/
│   ├── functions/             # Edge Functions (bootstrap-owner)
│   ├── migrations/            # Ordered SQL migrations (0001 - 0010) with RLS & grants
│   └── README.md              # Backend setup reference
├── tests/                     # Automated unit & security verification suite
├── .env.example               # Safe environment variable template
├── SECURITY.md                # Public repository security policy
└── vercel.json                # Production SPA rewrites & HTTP security headers
```

---

## Tech Stack

- **Frontend:** React 19, TypeScript 5.7, Vite 6, Tailwind CSS v4, React Router v7, Lucide Icons, Web Audio API
- **Backend & Auth:** Supabase (PostgreSQL, Row-Level Security, Supabase Auth, Supabase Storage, Edge Functions)
- **Hosting & PWA:** Vercel (`https://levelupbro.vercel.app`), Service Worker (`/sw.js`), Web App Manifest (`/manifest.webmanifest`)

---

## Local Setup

```bash
git clone https://github.com/Anildas-05/LevelUp.git
cd LevelUp
npm install
cp .env.example .env
```

Fill in `.env` using your own Supabase project URL and public **anon** key (never add `service_role` here):

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Run locally or create a production build:

```bash
npm run dev      # Start local dev server
npm run build    # Type-check & build production bundle into dist/
```

---

## Database & Deployment Guide

1. **Run SQL Migrations in Order** inside the Supabase SQL Editor (`supabase/migrations/`):
   - `0001_initial_schema.sql` — Core tables, RLS policies, auth signup trigger, `avatars` bucket
   - `0002_seed_quotes.sql` — 105 curated motivational quotes
   - `0003_dsa_module.sql` — DSA tracking extensions & constraints
   - `0004_fitness_module.sql` — Splits, workouts, exercises, sessions & measurements
   - `0005_projects_placement_module.sql` — Projects, milestones, Kanban subtasks & placement pipeline
   - `0006_skills_learning_module.sql` — Skill modules, roadmap nodes, resources & goals
   - `0007_calendar_reminders_sharing.sql` — Notification preferences, sanitized `public_profiles` & activity rollups
   - `0008_admin_and_templates.sql` — Admin metrics/user RPCs, templates, achievements & feedback
   - `0009_table_grants.sql` — Schema & table `GRANT` permissions for `authenticated` and public read tables
   - `0010_rebrand_levelup_bro.sql` — `LevelUp Bro` quote attribution defaults
2. **Configure Auth Redirect URLs** in Supabase (`Authentication -> URL Configuration`):
   - **Site URL:** `https://levelupbro.vercel.app`
   - **Redirect URLs:** `https://levelupbro.vercel.app/**`
3. **Promote Owner Account** after registering your account on the live app:
   ```sql
   select public.promote_owner_by_email('your-owner-email@domain.com');
   ```
4. **Deploy to Vercel** with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set in Vercel **Settings -> Environment Variables** (`npm run build` / `dist`).

---

<div align="center">

Built by **[Anil Das](https://github.com/Anildas-05)** · Live at **[levelupbro.vercel.app](https://levelupbro.vercel.app)**

</div>
