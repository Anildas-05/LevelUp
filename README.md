# LevelUp Bro — Personal Performance Operating System

> **Become better. Every single day.**

LevelUp Bro is a personal performance operating system built with React, TypeScript, Tailwind CSS, and Supabase. It unifies **DSA practice**, **Fitness & Workouts**, **Projects & Side Hustles**, **Placement Preparation**, **Skills & Interactive Roadmaps**, **Global Calendar**, **Reminders & Notifications**, **Analytics**, **Public Progress Sharing**, and a **Server-Verified Admin Console** in a dark-first SaaS workspace.

---

## Features

- **Dashboard & Daily Signal**: Circular daily completion overview, 4 live pillar cards, time-blocked *Today's Focus*, interactive 7-day activity chart, upcoming timeline, and a 105+ curated motivational quote engine with session-aware randomization.
- **Authentication & Security**: Email/password signup and login, email verification, password recovery/reset, Google OAuth, persistent sessions, protected routes, and PostgreSQL Row-Level Security (RLS) on every user table.
- **DSA Tracking Module**: Full CRUD, 22 topics, 6 platforms, timezone-consistent current/longest/weekly streaks, 365-day GitHub-style contribution heatmap, daily/weekly/monthly/cumulative charts, and sortable/filterable problem table.
- **Fitness & Workout Module**: Editable 7-day weekly split (with default Push/Pull/Legs/Upper/Lower/Cardio/Rest), custom splits, exercise reordering, mobile-friendly full-screen **Workout Mode** with circular **Rest Timer** & previous performance history, PRs, body measurements, and rest-day-aware calendar.
- **Projects, Side Hustles & Placement Prep**: Project Kanban/Grid/List views, project detail pages with milestones, 5-column draggable task Kanban, subtasks, and notes; plus a 10-track Placement Prep workspace and 7-stage Company Application Pipeline.
- **Skills & Interactive Roadmaps**: 22 skill categories, starter 10-node MERN Stack roadmap, connected visual roadmap nodes (*Completed*, *In Progress*, *Upcoming*), subtasks, resources, live study timer, and learning analytics.
- **Global Calendar, Reminders, Notifications & Sharing**: Month/Week/Day/Agenda views, unified `🔥/🟢/🟡/😔/⚪` streak calendar, snoozeable repeating reminders, 6 synthesized Web Audio ringtones, Service Worker notifications with quiet hours, and privacy-first `/u/:username` public progress cards.
- **Owner / Admin Console**: Server-verified `/admin` workspace for platform metrics, user/role management, motivational quote CRUD + preview, template management, achievement definitions, user feedback triage, and global app settings.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router v7, Lucide Icons, Web Audio API
- **Backend & Auth**: Supabase (PostgreSQL, Row-Level Security, Auth, Storage, Edge Functions)
- **Deployment & PWA**: Vercel (`vercel.json` SPA rewrites + security headers), Service Worker (`/sw.js`), Web App Manifest (`/manifest.webmanifest`)

---

## Installation

```bash
git clone <your-repo-url>
cd levelup
npm install
cp .env.example .env
```

Fill in `.env` with your Supabase project values (public **anon** key only):

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Run locally:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

---

## Database & Authentication Setup (Supabase)

1. Run the SQL migrations in order in the **Supabase SQL Editor**:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_seed_quotes.sql`
   - `supabase/migrations/0003_dsa_module.sql`
   - `supabase/migrations/0004_fitness_module.sql`
   - `supabase/migrations/0005_projects_placement_module.sql`
   - `supabase/migrations/0006_skills_learning_module.sql`
   - `supabase/migrations/0007_calendar_reminders_sharing.sql`
   - `supabase/migrations/0008_admin_and_templates.sql`
2. In **Authentication → URL Configuration**, add redirect URLs:
   - `https://your-domain.vercel.app/`
   - `https://your-domain.vercel.app/login`
   - `https://your-domain.vercel.app/reset-password`
   - (plus `http://localhost:5173/...` for local development)
3. *(Optional)* Enable Google OAuth under **Authentication → Providers → Google**.
4. **Assign Initial Owner / Admin** (server-side only):
   - **Option A (SQL Editor)**:
     ```sql
     select public.promote_owner_by_email('your-owner-email@domain.com');
     ```
   - **Option B (Edge Function Bootstrap)**:
     Deploy `supabase/functions/bootstrap-owner` with `LEVELUP_OWNER_EMAIL` (and optional `LEVELUP_BOOTSTRAP_SECRET`) set via `supabase secrets set`, then sign in with that verified account and visit `/owner-setup`.

---

## Deployment Checklist (GitHub + Vercel + Supabase)

1. Push the repository to GitHub (`.env` is excluded by `.gitignore`).
2. Import the GitHub repository in **Vercel** (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Vercel → Project Settings → Environment Variables**.
4. Deploy to get your HTTPS production URL, then add that URL to **Supabase → Authentication → URL Configuration → Redirect URLs**.
5. Verify `/login`, `/register`, `/dsa`, `/fitness`, `/projects`, `/placement-prep`, `/skills`, `/calendar`, `/analytics`, `/profile`, `/settings`, `/u/:username`, and `/admin` (after promoting your owner account).
