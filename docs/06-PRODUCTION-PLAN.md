# Production Launch Plan

Order is deliberate: each phase unblocks the next. Don't onboard real
users before Phase 3 is done.

## Phase 0 — Dev environment (½ day)
- [ ] Install Node 20+ and git on the dev machine; `npm install`, `npm run build`, `npm run lint` all pass
- [ ] Create **two** Supabase projects: `kuri-staging` and `kuri-prod`
- [ ] Adopt the Supabase CLI: `supabase link`, schema + RLS + migrations all live in `supabase/migrations/` (move the SQL from `docs/` there so a new project can be built with one `supabase db push`)
- [ ] Separate env vars per environment (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)

## Phase 1 — Finish & verify core features (2–3 days)
- [x] Organizer auto-included as member (trigger + backfill migrations)
- [x] Back-dated start month, past payments, past recipients
- [x] Members can see other members of their Kuri
- [ ] Apply migrations to staging; run the "full Kuri" check query before backfill
- [ ] Manual test script, both roles, on staging: register → create Kuri → invite → accept → pay → pick recipient → complete
- [ ] Empty/error/loading states on every screen (several mutations still ignore errors, e.g. payments toggle, add-member notification inserts)
- [ ] Remove remaining `window.alert` use for a proper toast/inline error
- [ ] Add React error boundary so a crash shows a recovery screen, not a blank page

## Phase 2 — Data integrity in the database (2 days)
The browser is untrusted; enforce rules in Postgres.
- [ ] Recipient permanence: block UPDATE/DELETE on `recipients` (trigger or no policy)
- [ ] `recipients` insert also sets `members.has_received` in one transaction (RPC/trigger) instead of two client calls
- [ ] Constraints: one recipient per member per Kuri, `num_months >= 3`, `due_day` 1–28, amount > 0
- [ ] Cap members per Kuri at `num_months`
- [ ] Notifications created by triggers, not client inserts
- [ ] Narrow member RLS so members cannot read other members' phone numbers (expose a view with name + status only)
- [ ] Review every RLS policy; write a small SQL test per table (organizer A cannot read organizer B's data; member cannot read non-member Kuris)

## Phase 3 — Authentication & security (3–5 days) — launch blocker
Current login (phone + 4-digit PIN as password, unverified phone) is not safe.
- [ ] Choose SMS provider (Twilio / MSG91 / Gupshup) and enable Supabase phone OTP
- [ ] Replace PIN login; verify phone ownership before any invite matching
- [ ] Migrate RLS from `user_metadata.phone` (user-editable!) to `auth.jwt() ->> 'phone'`
- [ ] Rate limiting and CAPTCHA on sign-in/OTP (Supabase Auth settings)
- [ ] Never ship the service-role key to the client; confirm only the anon key is in the bundle
- [ ] Security headers (done in `vercel.json`) + a Content-Security-Policy
- [ ] Dependency audit (`npm audit`), lockfile committed

## Phase 4 — Notifications (3–4 days)
- [ ] Supabase Edge Function triggered by DB events: invited, payment recorded, round opened, recipient picked
- [ ] WhatsApp/SMS via provider; insert into `notifications` in the same function so in-app and message stay in sync
- [ ] Payment reminders (scheduled function, `pg_cron`) before and after due date
- [ ] Opt-out handling and message templates approved by the provider

## Phase 5 — Quality, observability, compliance (2–3 days)
- [ ] Tests: unit tests for `lib/dates.js` and money math; Playwright smoke test of the main flows against staging
- [ ] CI (GitHub Actions): lint, build, tests on every PR; block merge on failure
- [ ] Error tracking (Sentry) + uptime check
- [ ] Supabase: enable daily backups / PITR (paid plan), test a restore once
- [ ] Privacy policy + terms; state what phone data is stored and why
- [ ] Review PWA: icons, offline fallback, service-worker update flow

## Phase 6 — Deploy (1 day)
- [ ] Vercel project connected to the repo; `main` → production, PRs → preview deployments
- [ ] Env vars set per environment; custom domain + HTTPS
- [ ] Supabase Auth: set Site URL and redirect URLs to the production domain
- [ ] Reset prod DB (`docs/reset-db.sql`) only once, before launch, then never again
- [ ] Release checklist: migrations applied → frontend deployed → smoke test → announce

## Phase 7 — Pilot & launch (2–4 weeks)
- [ ] Pilot with 1–2 real organizers and their members on real phones (Android + iOS)
- [ ] Run one full monthly cycle; collect feedback; fix top issues
- [ ] Support path: a WhatsApp number/email users can reach, and a runbook for "member can't log in", "wrong payment marked"
- [ ] Add audit log (who marked what paid, when) — organizers will ask for it
- [ ] Go/no-go review, then open registration

## Rollback & ops
- Frontend: Vercel instant rollback to previous deployment
- Database: forward-only migrations; each destructive change preceded by a backup; keep a down-script for risky ones
- Secrets: stored only in Vercel/Supabase dashboards, never in git

## Deliberately later
Online payments/UPI, auction variants, PDF/Excel export, multiple staff per organizer, billing plans.
