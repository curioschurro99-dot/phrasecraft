# Project: phrasecraft

## Stack

| Layer     | Technology                                                           |
| --------- | -------------------------------------------------------------------- |
| Framework | React 18                                                             |
| Build     | Vite 6 + `@vitejs/plugin-react`                                      |
| Styling   | Tailwind CSS 4 via `@import "tailwindcss"`                           |
| Icons     | Lucide React                                                         |
| State     | `localStorage`-backed (favorites) + Supabase-backed (custom phrases) |
| Language  | TypeScript (strict mode)                                             |

## Workflow

All features and fixes follow a three-step process.

### 1. Plan first

Before any implementation, write a dated plan file to `plans/`:

```
plans/YYYY-MM-DD-<short-description>.md
```

The plan must cover:

- Goal and scope
- Files to create / modify
- Implementation order
- Key architectural decisions and tradeoffs
- Future considerations (migration paths, open questions)

Write the plan, present it to the user, and get sign-off before writing any code.

### 2. Log after implementation

After the plan is fully implemented and committed, write a dated implementation log to `plans/`:

```
plans/YYYY-MM-DD-<short-description>-log.md
```

The log must record:

- What was implemented (list of changes per file)
- Any bugs encountered during development and how they were fixed
- Deviations from the original plan (if any) and why
- Verification steps taken (lint, format, build, manual test)

### 3. Capture lessons learned

After each implementation, update the **Lessons Learned** section at the bottom of this file. Record:

- Patterns that worked well (repeat for future tasks)
- Pitfalls to avoid
- Config or tooling quirks (e.g. Windows CRLF issues, ESLint rules, dependency gotchas)
- Any changes to team conventions

Lessons are cumulative — add new entries at the top so the most recent is easiest to find.

## Git setup

Git is installed via GitHub Desktop — not in the normal PATH.

**Git executable:**

```
C:\Users\ellis\AppData\Local\GitHubDesktop\app-3.6.2\resources\app\git\cmd\git.exe
```

**Remote:** `origin` → `https://github.com/curioschurro99-dot/phrasecraft.git` (`main` branch)

### Auto-commit script

After implementing any feature or fix, run the helper script from the project root:

```
scripts/auto-commit.ps1 "type: description of the change"
```

It stages all changes, commits with the given message, and pushes to `origin/main`.

### Commit message format

Use conventional commits:

| Prefix      | When                                         |
| ----------- | -------------------------------------------- |
| `feat:`     | New feature or enhancement                   |
| `fix:`      | Bug fix                                      |
| `refactor:` | Code restructuring (no behaviour change)     |
| `style:`    | Formatting, whitespace, styling-only changes |
| `chore:`    | Tooling, dependencies, config, maintenance   |
| `docs:`     | Documentation (AGENTS.md, README, etc.)      |

**Examples:**

```
scripts/auto-commit.ps1 "feat: add dark mode toggle"
scripts/auto-commit.ps1 "fix: correct category sorting order"
scripts/auto-commit.ps1 "chore: update dependencies"
```

### Important

- Never force-push, rebase, amend, or squash commits that have already been pushed.
- Keep `main` in a working state at all times.

## Dev commands

| Command           | What it does              |
| ----------------- | ------------------------- |
| `npm run dev`     | Start dev server with HMR |
| `npm run build`   | Production build          |
| `npm run preview` | Preview production build  |
| `npm run lint`    | ESLint across the project |
| `npm run format`  | Prettier formatting       |

## Code conventions

- **No comments** in source files — code should be self-documenting.
- **No emojis** unless the user explicitly requests them.
- **Components:** Look at existing components before creating new ones — follow same patterns for imports, typing, and structure.
- **State mutations:** Use `useLocalStorage` hook from `src/lib/store.ts` for device-local persistent state (favorites). Use `useCustomPhrases` hook from `src/lib/custom-phrases.ts` for cross-device state. Use React `useState` for ephemeral UI state.
- **Types:** Keep domain types as local types near where they're used, or extract to `src/data/` JSON files for static data.
- **File structure:**
  - `src/components/` — React components
  - `src/data/` — embedded JSON data files (categories, subcategories, phrases)
  - `src/lib/` — utilities, hooks, helpers
  - `src/App.tsx` — main app component

## Lessons Learned

### 2026-07-10 — Unicode corruption + visual polish

- **Unicode corruption in JSON data:** Em dashes (`—`) and accented chars (`é`) get corrupted to U+FFFD (`�`) when data passes through ASCII-only pipelines (e.g. copy-paste between tools). Fix via byte-level replacement: `0xEF 0xBF 0xBD` → `0xE2 0x80 0x94` for em dashes. Prefer keeping all source data files in UTF-8 from the start.
- **Dictionary word underlines:** The dotted underline on every word for the dictionary feature looks messy on mobile. Removing the visual indicator while keeping clickable behaviour is the right tradeoff for a classroom tool.
- **Primary button colour:** Teachers prefer neutral dark grey (`#3A3A3C`) over blue for primary action buttons — less distracting for students.
- **Welcome badge placement:** A user greeting with initials is best placed in the main content area (above the first section) rather than in the header — keeps the header minimal and avoids layout crowding.

### 2026-07-10 — Supabase-backed custom phrases + Tailwind v4 fix

- **Supabase-backed state pattern:** For state that needs to sync across devices (custom phrases), use a custom hook (`useCustomPhrases`) that reads/writes Supabase directly. Keep `useLocalStorage` for truly device-local state (favorites).
- **Tailwind v4 needs the Vite plugin:** `@import "tailwindcss"` in CSS is not enough — you must install `@tailwindcss/vite` and add it to `vite.config.ts` plugins array **before** `@vitejs/plugin-react`. Without it, no utility classes are generated in the build output.
- **Initials from email:** `getInitials()` derived from the local-part of the email (split by `.`, `_`, `-`) is good enough for a classroom tool. No separate profile table needed.
- **RLS for user-scoped data:** The pattern `user_id = auth.uid()` for SELECT/INSERT/DELETE is simple and secure. The app must also pass `user_id` at insert time — RLS enforces it as a backstop.

### 2026-07-10 — Adding Supabase Auth to a static Vite app

- **Auth pattern:** Using `AuthProvider` + `useAuth()` context wrapper (same as Phtracker) works cleanly for gating a static app. Wrap `AppContent` inside `AuthProvider` at the root export.
- **Email allow-list:** Checking `allowed_emails` table before `supabase.auth.signUp()` is simple but requires the table to be readable by anonymous users (RLS policy `FOR SELECT USING (true)`).
- **Admin identification:** `VITE_ADMIN_EMAIL` env var is simple but requires a rebuild to change. For a classroom tool this is sufficient.
- **Build size:** Adding `@supabase/supabase-js` increases the bundle from ~542 KB to ~771 KB. Acceptable for a student tool.
- **react-refresh warning:** Exporting both a provider component and a hook from `auth-context.tsx` triggers a harmless `react-refresh/only-export-components` warning. Same pattern as Phtracker — safe to ignore.
- **Prettier + new files:** Always run `npm run format` after creating new files to avoid lint errors on the next build.
