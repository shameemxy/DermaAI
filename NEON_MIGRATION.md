# DermaAI: Supabase to Neon migration plan

**Status: plan only. Nothing has been migrated.** No Neon project was created, no SQL was run, and the live Supabase database was not inspected. Everything about the current database comes from `supabase/schema.sql` and the code.

Neon details were checked against neon.com/docs on 2026-12-27. Recheck them before starting.

## 1. What the app uses today

| Capability | Calls | Files |
| --- | --- | --- |
| Sign up (email confirmation, `full_name` metadata, redirect to `/wizard`) | `auth.signUp` | `app/signup/page.tsx` |
| Sign in | `auth.signInWithPassword` | `app/login/page.tsx` |
| Sign out | `auth.signOut` | `components/HamburgerMenu.tsx` |
| Current user / session | `auth.getUser`, `auth.getSession` | home, history, profile, wizard, menu |
| Token check on the server | `auth.getUser(token)` | `app/api/analyze/route.ts` |
| `users_profiles` | select, upsert, delete | home, profile, wizard, menu |
| `scans` | select, delete | history, menu |

Storage, Realtime, RPC and Edge Functions are not used.

## 2. Fix or confirm these first

Migrating would carry these problems across.

1. **Schema drift.** The wizard upserts `skin_goals`, `barrier_health` and `climate`, but `schema.sql` has none of these columns. If the live table matches the file, every profile save fails and is only logged to the console. Compare the live schema (read-only) before writing the Neon schema.
2. **Scans are never saved to the database.** No code inserts into `scans`; history comes from `localStorage`.
3. **Profile deletion does nothing.** There is no DELETE policy on `users_profiles`, so "Delete Account" leaves the row. It also never deletes the auth user.
4. **Signed-in pages are not guarded.** `/home`, `/history` and `/profile` render without a session.

## 3. What replaces Supabase Auth and RLS

`supabase-js` cannot talk to Neon. Neon offers two ways to replace it.

**Authentication: Neon Auth (Managed Better Auth), generally available.**
Package `@neon/auth`; server variables `NEON_AUTH_BASE_URL` and `NEON_AUTH_COOKIE_SECRET`. Email verification is supported; verification *links* need your own email provider, while codes work with the shared one. You build the verification screen.
The docs do not state that `@neon/auth` supports Next.js 14. Prove it in a throwaway branch before committing to this plan.

**Data access, option A (recommended): Neon Data API plus RLS.**
The Data API is PostgREST-compatible. With `@neon/neon-js` and its Supabase auth adapter (`@neon/neon-js/supabase`), Neon's migration guide says existing `client.from()` queries work unchanged. Access is controlled only by table GRANTs and RLS, so both must be right. `auth.uid()` (uuid) and `auth.user_id()` (text) are available. The docs show no explicit GA or beta label for the Data API; confirm its status.

**Data access, option B: server-only queries.**
Use `@neondatabase/serverless` with `DATABASE_URL` in new route handlers, and take the user id from the verified session, never from the request body. No database access from the browser, but every query moves server-side and authorization now lives in application code. RLS does not apply automatically here: a connection as the table owner bypasses it.

Option A keeps the current security model and changes the least code.

## 4. Schema changes (option A)

- Replace `REFERENCES auth.users(id)` with a reference to Neon Auth's user table. Check its schema, name and id type on a real branch first; `uuid` columns and `auth.uid()` only work if the ids are UUIDs.
- Add `skin_goals TEXT[] DEFAULT '{}'`, `barrier_health TEXT`, `climate TEXT` to `users_profiles`.
- Recreate the existing policies `TO authenticated`, and add the missing DELETE policy on `users_profiles`.
- Add explicit grants; without them the API cannot read the tables:

```sql
GRANT SELECT, INSERT, UPDATE, DELETE ON public.users_profiles TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.scans TO authenticated;
```

- Save the result as `neon/schema.sql`. Leave `supabase/schema.sql` untouched for rollback.

## 5. Users and data

**Passwords cannot be moved.** Neon's guide states existing password users cannot migrate because the hashing algorithms differ. They must sign up again or use OAuth. No bulk user import is documented. New accounts get new ids, so old rows must be re-linked by email.

If there are no real users worth keeping, skip steps 1, 3 and 4 and start empty.

1. Export `id, email` from Supabase `auth.users` and the two public tables. Keep the files outside the repo; they are personal and skin-health data.
2. Create the Neon project and a development branch, enable Neon Auth and the Data API, then apply `neon/schema.sql`.
3. Load the old rows into staging tables. Use data-only export (`pg_dump -Fc --data-only --schema=public`, direct rather than pooled connection) and do not restore the old schema, whose `auth.users` references will not work.
4. When a returning user verifies the same email, copy their rows from staging under the new id. Delete unclaimed staging data after an agreed deadline.
5. Compare row counts, then tell users they need to sign up again.

## 6. Code changes by file (option A)

| File | Change |
| --- | --- |
| `package.json` | Add `@neon/neon-js` (and `@neon/auth` if using the server SDK); remove `@supabase/supabase-js` at the end |
| `utils/supabase/client.ts` | Replace with `utils/neon/client.ts` (Supabase adapter); keep an `isConfigured` helper |
| `utils/supabase/server.ts` | Replace with server-side token verification for Neon Auth |
| `app/api/analyze/route.ts` | Verify the Neon token instead of calling Supabase; keep returning 401 |
| `app/signup/page.tsx` | Neon sign-up and verification-code screen |
| `app/login/page.tsx` | Neon sign-in; new error messages |
| `app/(auth)/home`, `history`, `profile`, `app/wizard/page.tsx` | Change the import; check each result and error shape |
| `components/HamburgerMenu.tsx` | Neon sign-out; delete the auth user from a server route |
| `.env.example` | Swap the Supabase variables for the Neon auth and Data API URLs |
| `app/privacy/page.tsx`, `app/about/page.tsx`, profile page text | Stop naming Supabase |

`app/demo`, `lib/demoData.ts` and `components/ScanResultCard.tsx` need no change.

## 7. Testing (on a Neon branch, never production)

- Sign up, verify, sign in, sign out.
- Wizard save and reload keeps all profile fields.
- **Isolation:** with two accounts, confirm A cannot select, update, insert as, or delete B's rows. Repeat with no token.
- `/api/analyze` returns 401 without a token and with an expired one.
- History lists and clears correctly; account deletion removes rows and the auth user.
- `npm run build` passes and no server secret appears in `.next/static`.

## 8. Rollback

- Do the work on a feature branch, with separate Vercel preview variables.
- Keep the Supabase project intact and read-only for an agreed period (suggested: 30 days).
- To roll back, redeploy the previous build with the Supabase variables. Accounts and data created on Neon after cutover will not exist in Supabase.
- Neon's instant restore on the Free plan reaches back at most 6 hours (1 GB history cap), so take your own dump before cutover.

## 9. Open decisions

1. Why move at all: cost, limits, or learning? This affects whether it is worth forcing users to sign up again.
2. Are there real users and data to keep?
3. Option A or option B?
4. Email codes (shared provider) or links (own provider)?
5. Upgrade Next.js first? The current version also has open security advisories.

## Sources

- https://neon.com/docs/auth/about
- https://neon.com/docs/auth/roadmap
- https://neon.com/docs/auth/guides/email-verification
- https://neon.com/docs/auth/migrate/from-supabase
- https://neon.com/docs/data-api/overview
- https://neon.com/docs/guides/row-level-security
- https://neon.com/docs/extensions/pg_session_jwt
- https://neon.com/docs/import/migrate-from-supabase
- https://neon.com/docs/serverless/serverless-driver
- https://neon.com/docs/postgres/backup-restore/history-window
