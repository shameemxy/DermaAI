# DermaAI setup guide

Next.js App Router, Tailwind CSS, Neon Postgres, Neon Managed Better Auth, and Gemini.

## 1. Run it locally

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run dev
```

Needs Node.js 20.9 or later. `.env.example` explains where each value comes from. Turnstile is skipped locally while both of its variables are empty.

`/demo` works with no environment variables at all.

If sign-in fails locally with `NETWORK_DNS` in the terminal, your network's DNS is refusing Neon's hostnames. Switch the computer to a public DNS server such as `1.1.1.1`.

## 2. Create the tables

Run `neon/schema.sql` in the Neon SQL editor, on the branch your `DATABASE_URL` points to. Enable Neon Auth on that branch first, because the tables reference its user table. The script is safe to run again.

| Table | Contents |
| --- | --- |
| `neon_auth.*` | Accounts and sessions, managed by Neon Auth |
| `users_profiles` | One skin profile per account |
| `scans` | Product name, extracted ingredients with categories, and the result |
| `scan_usage` | Scans per account per UTC day |

Label photos are never stored. Deleting an account removes its rows from every table.

## 3. Deploy to Vercel

1. Add every variable from `.env.example` to the project. Remove any that are no longer listed there.
2. Allow your site's address in Neon Auth. Without this, sign-up and sign-in fail with "Accounts are not set up for this web address yet":

   ```bash
   neon neon-auth domain add https://your-domain.example --branch production
   ```

   Preview deployments have their own addresses. Add the exact preview URL to test one. Do not add `https://*.vercel.app`: it would trust every site hosted on Vercel.
3. Set the function region to the one closest to the database.
4. Add a Firewall rate limit rule for paths starting with `/api/`.

Optional: require a confirmed email address at sign-up. The app already has the code screen. Neon's shared mail sender is rate limited, so set up your own SMTP sender first.

```bash
neon neon-auth config email-password update --require-email-verification --send-verification-email-on-sign-up --branch production
```

## 4. How requests are protected

- `proxy.ts` sends signed-out visitors from `/home`, `/history`, `/profile` and `/wizard` to `/login`.
- Every scan, profile and history route checks the session with Neon Auth and returns 401 without one.
- `/api/analyze` accepts JPEG, PNG or WebP in a request of up to 4 MB, checks the file's real signature, then takes one scan from the daily allowance (5 per UTC day) before calling Gemini. If Gemini fails or is rate limited, the scan is given back. Failed scans still count toward a cap of 15 attempts per UTC day.
- Neon Auth's own HTTP endpoints are not exposed. Sign-up only goes through `/api/account/sign-up`, which checks Turnstile. Keep it that way: mounting `auth.handler()` would open a way around the check.

## 5. Checks before pushing

```bash
npm run lint
npm run typecheck
npm run build
```
