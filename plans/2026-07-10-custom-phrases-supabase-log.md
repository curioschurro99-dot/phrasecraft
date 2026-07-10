# Implementation Log: Custom Phrases Sync + Visual Redesign

## What was implemented

### New files
| File | Description |
|------|-------------|
| `src/lib/custom-phrases.ts` | `useCustomPhrases` hook + `getInitials` helper + `CustomPhrase` type |

### Modified files
| File | Changes |
|------|---------|
| `src/App.tsx` | Replaced `useLocalStorage` for custom phrases with Supabase-backed hook; added initials badge on custom phrases; changed primary buttons to dark grey; removed dotted underline on dictionary words; added welcome badge above category picker |
| `src/lib/store.ts` | Removed `CustomPhrase` interface (moved to `custom-phrases.ts`) |
| `src/data/phrases.json` | Replaced 287 corrupted U+FFFD chars with proper em dashes; fixed 3 `café` occurrences |
| `src/index.css` | Added Apple system font stack |
| `src/pages/LoginPage.tsx` | Changed button accent from blue to dark grey, widened layout to `max-w-md` |
| `src/pages/SignupPage.tsx` | Changed button accent from blue to dark grey, widened layout to `max-w-md` |
| `src/pages/AdminPage.tsx` | Changed button accent from blue to dark grey |
| `vite.config.ts` | Added `@tailwindcss/vite` plugin (fixes missing utility classes) |
| `supabase-setup.sql` | Added `custom_phrases` table with RLS policies |
| `package.json` | Added `@tailwindcss/vite` dev dependency |

### Commits (chronological)
1. `feat: sync custom phrases to Supabase with initials badge` — new hook, SQL, store cleanup
2. `style: change all primary buttons from blue to dark grey` — all solid buttons to `#3A3A3C`
3. `style: remove dotted underline from dictionary words` — cleaner look on mobile
4. `fix: replace corrupted unicode characters in phrase data` — 287 em dashes + `café`
5. `feat: add welcome badge with user initials in header` — first version
6. `feat: move welcome badge above Pick a category` — moved from header to content area

## Bugs encountered

1. **Tailwind v4 missing CSS** — `@import "tailwindcss"` alone does not generate utility classes. Fixed by installing `@tailwindcss/vite` and adding it to `vite.config.ts`.
2. **Unicode corruption in JSON** — 287 em dashes were stored as U+FFFD replacement characters. Fixed via byte-level replacement. `café` also corrupted to `caf-` / `caf�`.

## Deviations from plan

- Welcome badge placement: moved from header to content area after user feedback
- Visual redesign decisions (dark grey buttons, remove underlines) were added incrementally based on user feedback during the session

## Verification

- `npm run build` — **passes** (1631 modules, ~4s build time)
- `npm run lint` — clean (1 pre-existing non-blocking warning on auth-context.tsx)
- `npm run format` — all files formatted
- Deployed to `phrases.appletreegarden.com` — verified live
