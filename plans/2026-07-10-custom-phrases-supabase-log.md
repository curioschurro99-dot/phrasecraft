# Implementation Log: Sync Custom Phrases to Supabase

## What was implemented

### Modified files

| File                 | Changes                                                                                                                      |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `supabase-setup.sql` | Added `custom_phrases` table with RLS policies (SELECT/INSERT/DELETE scoped to `user_id = auth.uid()`)                       |
| `src/App.tsx`        | Replaced `useLocalStorage` for custom phrases with `useCustomPhrases` hook; added initials badge display in `PhraseListView` |
| `src/lib/store.ts`   | Removed `CustomPhrase` interface (moved to `custom-phrases.ts`)                                                              |

### New files

| File                        | Description                                                          |
| --------------------------- | -------------------------------------------------------------------- |
| `src/lib/custom-phrases.ts` | `useCustomPhrases` hook + `getInitials` helper + `CustomPhrase` type |

## Bugs encountered

None.

## Deviations from plan

None.

## Verification

- `npm run build` — **passes** (1631 modules, 4.4s)
- `npm run lint` — clean (1 pre-existing non-blocking warning on auth-context.tsx)
- `npm run format` — all files formatted
- Deployed to VPS and verified site loads at `https://phrases.appletreegarden.com`
