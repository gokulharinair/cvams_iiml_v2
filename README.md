# CVAMS — Campus Visitor & Access Management System (IIM Lucknow)

MVP built for the IIM Lucknow Security Office: guest pre-registration with a
digital QR pass, a gate check-in/check-out console, role-based staff
accounts, a manual-override review dashboard, a watchlist, and an emergency
muster list.

Full product context is in the PRD this MVP was scoped from (offline hostel
sync, vehicle tracking, OCR, ERP integration, and event mode are explicitly
out of scope for this build — see the PRD's rollout phases).

## Tech stack

- **Next.js 16** (App Router, Route Handlers, Proxy) — see
  `node_modules/next/dist/docs` in this install for 16-specific conventions
  (Middleware is renamed **Proxy**; this repo's `proxy.ts` replaces the old
  `middleware.ts`).
- **PostgreSQL + Prisma** — schema in `prisma/schema.prisma`.
- **Custom session auth** — stateless JWT session (`jose`) in an `httpOnly`
  cookie, password hashing via `bcryptjs`, no third-party auth provider.
- **Tailwind v4** (already configured, CSS-first — see `src/app/globals.css`).

Roles: `GUARD`, `SUPERVISOR`, `ADMIN`. See `src/lib/dal.ts` for the
role-check helpers used by every page and API route.

## Local setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Create a Postgres database.** [Neon](https://neon.tech) (serverless
   Postgres, generous free tier) is what this project is set up for, but any
   Postgres 14+ instance works.

3. **Create a `.env` file** in the project root:

   ```bash
   DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"
   SESSION_SECRET="<32+ random bytes, e.g. `openssl rand -base64 32`>"
   ```

4. **Run migrations and seed the database:**

   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

   This creates one `ADMIN` login (`admin@iiml.ac.in` / `ChangeMe123!` —
   **change this password after first login**, e.g. by adding a
   change-password flow or updating it directly via the seed/DB) and two
   gates ("Main Gate", "Gate 2 (Academic Block)").

5. **Run the dev server:**

   ```bash
   npm run dev
   ```

   Visit `http://localhost:3000` — it redirects to `/login`.

## Golden path to try locally

1. Log in as the seeded admin.
2. **Dashboard → Passes → New pass** — register a guest. You're redirected
   to the public `/pass/[token]` page showing the QR code.
3. **Gate Console** — pick a gate, paste the pass token into the scan input
   (in production a USB/Bluetooth QR scanner types this automatically) and
   press Enter to check the guest in. Scan again to see the duplicate-entry
   flag.
4. **Watchlist** — add the guest's name, then check them out again from the
   Gate Console to see the watchlist alert banner.
5. **Gate Console → Manual override** — try "register a walk-in and check
   in now" for a guest with no pre-registered pass.
6. **Overrides** — see the per-guard override count/rate and the recent
   overrides log.
7. **Muster** — see who's currently on campus (last event = IN), filterable
   by gate.
8. **Users** (admin only) — create GUARD/SUPERVISOR accounts.

## Deployment

### Recommended: Vercel + Neon

1. Create a [Neon](https://neon.tech) project and copy its pooled
   connection string.
2. Generate a `SESSION_SECRET` (`openssl rand -base64 32`).
3. Push this repo to GitHub (see below), then
   [import it into Vercel](https://vercel.com/new).
4. In the Vercel project settings, set environment variables:
   - `DATABASE_URL` — the Neon pooled connection string
   - `SESSION_SECRET`
5. Override the **Build Command** in Vercel's project settings to:

   ```
   npm run vercel-build
   ```

   (This runs `prisma generate && prisma migrate deploy && next build` so
   the schema is applied before each deploy — see the `vercel-build` script
   in `package.json`. The plain `build` script is left as `next build` so
   local/CI builds don't require a reachable database.)
6. Deploy. After the first successful deploy, seed the production database
   once (locally, with the production `DATABASE_URL` in your shell env, or
   via `vercel env pull`):

   ```bash
   npx prisma db seed
   ```

### Pushing to GitHub

```bash
git remote add origin https://github.com/gokulharinair/cvams-iiml.git
git add -A
git commit -m "Build CVAMS MVP"
git branch -M main
git push -u origin main
```

### Self-hosted alternative: Docker Compose

Not included as ready-made files in this MVP, but the shape is:

- A `postgres:16` container for the database.
- An app container built with `output: 'standalone'` set in
  `next.config.ts`, running `prisma migrate deploy` on startup before
  `node server.js`.
- A `.env` file for `DATABASE_URL`/`SESSION_SECRET` (already covered by
  `.gitignore`'s `.env*` rule — never commit this file).

## Project structure

- `prisma/schema.prisma` — data model (`StaffUser`, `Gate`, `Guest`, `Pass`,
  `CheckEvent`, `WatchlistEntry`).
- `prisma/seed.ts` — idempotent seed (admin user + two gates).
- `proxy.ts` — optimistic auth redirect between `/login` and `/dashboard/**`.
- `src/lib/session.ts`, `src/lib/dal.ts` — session creation/verification and
  role-check helpers (`requireRolePage`, `requireRoleApi`).
- `src/lib/checkevents.ts`, `src/lib/oncampus.ts`, `src/lib/overrides.ts` —
  shared business logic reused by both API routes and Server Component
  pages.
- `src/app/api/**/route.ts` — REST API (auth, passes, checkin/checkout,
  gates, watchlist, overrides, oncampus, users).
- `src/app/dashboard/**` — the authenticated Security Office dashboard.
- `src/app/pass/[token]/page.tsx` — the public digital pass (no auth; the
  token itself is the bearer secret).
