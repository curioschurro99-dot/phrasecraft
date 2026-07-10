# Implementation Log: Auth + Deploy PhraseCraft

## What was implemented

### New files

| File                       | Description                                                       |
| -------------------------- | ----------------------------------------------------------------- |
| `src/lib/supabase.ts`      | Supabase browser client using VITE_ env vars                      |
| `src/lib/auth-context.tsx` | Auth context provider with session, user, isAdmin, signOut        |
| `src/pages/LoginPage.tsx`  | Email/password sign-in form with show/hide password               |
| `src/pages/SignupPage.tsx` | Sign-up form that checks `allowed_emails` before creating account |
| `src/pages/AdminPage.tsx`  | Manage students page — add/remove emails from allow list          |
| `.env`                     | Environment variables for Supabase URL, anon key, and admin email |
| `supabase-setup.sql`       | SQL script to create `allowed_emails` table with RLS policies     |

### Modified files

| File           | Changes                                                                                                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/App.tsx`  | Wrapped app in `AuthProvider`; added auth gating (login/signup when not authenticated); added admin tab in nav; added sign-out button in header; added admin view routing |
| `package.json` | Added `@supabase/supabase-js` dependency                                                                                                                                  |
| `.gitignore`   | Added `.env` to prevent committing secrets                                                                                                                                |

## Bugs encountered

None during implementation. Prettier formatting was fixed by running `npm run format`.

## Deviations from plan

None.

## Verification

- `npm run build` — **passes** (1630 modules, 6.4s build time)
- `npm run lint` — clean (1 non-blocking warning: react-refresh on auth-context.tsx, same pattern as Phtracker)
- `npm run format` — all files formatted

## Notes for deployment

1. Run `supabase-setup.sql` in the Supabase SQL Editor before testing
2. Disable "Confirm email" in Supabase Auth → Settings
3. Add the admin email `deeppurpledye@gmail.com` to the `allowed_emails` table (already included in the SQL)
4. Build with `npm run build` and deploy the `dist/` folder to the VPS under `phrases.appletreegarden.com`
