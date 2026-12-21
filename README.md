# ShiftManager Lite

Employee shift scheduling for a single store. The manager (admin) builds the weekly schedule; staff view it through a private link.

Built with **Expo (React Native) + Supabase**. Web first; iOS and Android builds come later from the same codebase.

- Full spec: [docs/structure.md](docs/structure.md)
- Database schema and access rules: [supabase/schema.sql](supabase/schema.sql)

## Features

| Area | What it does |
|---|---|
| **Dashboard** | This week's schedule, who is available today (admin only), shortcuts |
| **Weekly schedule** | Mon–Sun grid split into Morning and Night; tap a day for details; Copy a Week |
| **Daily schedule** | Add, edit and delete shifts in place; unavailable employees shown first in bold red; Copy a Week; edits are saved together with **Done** |
| **Monthly schedule** | Month calendar with shift chips; tap a date to edit that week below (Copy a Week, Done); tap a day header in that week to open the Daily page |
| **Employees** (admin only) | List, detail, add and edit: photo, weekly availability (a shift or All Day), unavailable dates |
| **Settings** (admin only) | Store name and viewer link, open hours, break time, shift hours, store closed dates, roles |
| **Appearance** | Light / dark toggle (☀︎ / ☾) in the top bar and on the login page, for admins and viewers. Light by default; the choice is saved on the device |

### Who can do what

| | Admin (manager) | Viewer (staff) |
|---|---|---|
| Access | Email + password (invite only) | Private share link, no login |
| View schedules | ✅ | ✅ (reload for the latest) |
| Employees pages | ✅ | ❌ |
| Add / edit / delete anything | ✅ | ❌ |
| Settings | ✅ | ❌ |

One admin account owns one store. Permissions are enforced in the database (Supabase Row Level Security), not only by hiding buttons. Regenerating the viewer link in Settings stops the old link from working.

### Scheduling rules

- **Available** = the store is open, the employee's weekly availability covers that period, and they have no unavailable date. Everyone else can still be assigned from the **Others** list.
- **Copy a Week** (Weekly, Monthly week editor, Daily) lists the last 4 weeks that have shifts, e.g. "2 weeks ago · Nov 24 – 30 (9 shifts)", and copies the one you pick. If the target already has shifts, it asks to **Replace** or **Merge**, and it reports what it skipped (regular closed weekday, employee unavailable).
- **Closed days:** regular closed weekdays (from Open hours) are skipped when copying. Special closed dates (e.g. a holiday) keep the copied shifts, hidden by the closure: they carry over to later copies and reappear if the closure is removed.
- The role is chosen for each assigned shift and shown as a letter in a circle.
- Shift cards are blue for Morning and purple for Night. Morning shifts that run to closing (for example 3pm - closing) are inverted: solid blue with light text.
- In Night, people who didn't work that Morning are listed first, inverted: solid purple with light text.

## Setup

### 1. Supabase (once per project)

1. Create a project at [supabase.com](https://supabase.com).
2. **SQL Editor → New query**: paste [supabase/schema.sql](supabase/schema.sql) and **Run**.
3. **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up".
4. **Authentication → Users → Add user**: create each manager's account with **Auto Confirm User** on.
   On first login the manager names their store.

### 2. Local environment

Requires Node.js 22.13+ or 24.3+ (Expo SDK 58).

```bash
npm install
cp .env.example .env.local
```

In `.env.local`, set the values from **Supabase → Project Settings → API**:

```
EXPO_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

The publishable key is designed to ship inside the app. Never put the secret or service-role key in this file.

## Run

```bash
npm run web      # browser, http://localhost:8081
npm start        # dev server; scan the QR code with Expo Go, or press i / a for the iOS / Android simulator
```

Log in as an admin. To see the viewer side, copy the link from **Settings → Store** and open it in a private window.

On phone browsers (under 700px wide) screens switch to a phone layout: bottom tabs, one day per row in schedules, stacked forms. **Add to Home Screen** installs it as "Shifts" (`public/manifest.json`).

> The native iOS / Android apps are not tested yet. On iOS, dropdowns currently appear as wheel pickers.

## Test

```bash
npm test           # unit tests for the scheduling rules (Vitest)
npm run typecheck  # TypeScript
npm run lint       # ESLint (Expo config)
```

## Deploy

The web app is hosted on EAS Hosting at **https://shiftmanager-lite.expo.app** (Expo account `hjlee82`). The Supabase values in `.env.local` are built into the bundle.

```bash
npx expo export -p web               # build to dist/
npx eas-cli@latest deploy --prod     # upload and make it the live version
```

A **demo site** with sample data runs at **https://shiftmanager-lite--sample.expo.app**, on its own Supabase project so the real store's data is never used for demos. Build it with the demo project's `EXPO_PUBLIC_SUPABASE_*` values set in the shell (never in `.env.local`), export outside the repo, then deploy with `--alias sample` (no `--prod`).

## Project structure

```
src/
  app/            Screens. Each file is a route (Expo Router)
    _layout.tsx   Providers, navigation, and which screens admins / viewers can open
    s/[token].tsx Viewer entry from a share link
  components/     Schedule and employee building blocks (WeekGrid, ShiftCard, InlineShiftForm, …)
    useCopyWeek.ts  Copy a Week: pick the source week, Replace / Merge, skip report
  lib/
    schedule.ts   Scheduling rules: Morning/Night, availability, Copy a Week (no UI, unit tested)
    dates.ts      Date helpers and formats ("Mon, 6/8", "10:30am - 3pm")
    api.ts        Supabase reads and writes
    session.tsx   Admin login / viewer link / signed out
    staged.ts     Holds schedule edits until Done
    unsaved.ts    Asks before leaving a page with unsaved edits
    queries.ts    Shared data loading (TanStack Query)
  ui/             Shared UI (Button, Card, Select, TimeSelect, dialogs), light / dark theme and its toggle
public/          Web page template, home-screen manifest and icons
supabase/
  schema.sql      Tables, Row Level Security, photo storage
docs/
  structure.md    Product spec
```

## Status

ShiftManager Lite is **complete** and in use. Native iOS / Android apps and new features continue in **Shiftly**, the Pro version, built in a separate repo (`../Shiftly`). See its `README.md` and `docs/plan.md`.
