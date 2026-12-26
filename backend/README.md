# Backend

Express 5 API with Drizzle ORM on Postgres. Multi-tenant: businesses and event organizers are
**organizations** (tenants) that own their listings, prices and live status.

## Run it

```bash
npm install
npm run dev        # http://localhost:4000/api
npm test           # integration tests against a fresh in-memory Postgres
```

Without `DATABASE_URL`, the API uses **PGlite** (Postgres compiled to WebAssembly) stored in
`.pglite/`. It migrates and seeds the demo accounts on start. Delete `.pglite/` to start over,
or set `PGLITE_DIR=memory` for a throwaway database.

## Database

| Command | What it does |
|---|---|
| `npm run db:generate` | Write a new SQL migration in `drizzle/` from changes to `src/db/schema.ts` |
| `npm run db:migrate` | Apply pending migrations to `DATABASE_URL` (run in your deploy step) |
| `npm run db:seed` | Add demo data to an empty database (refused in production) |
| `npm run db:studio` | Browse the database in Drizzle Studio |

`src/db/schema.ts` is the single source of truth. Change it, run `db:generate`, commit the
generated SQL, and the next `db:migrate` applies it.

**Supabase:** use the connection string from Project Settings → Database. With several API
instances, use the transaction pooler (port 6543); prepared statements are switched off
automatically for it. The old `supabase/migrations` (from the Supabase-client version)
are replaced by `drizzle/`. A Supabase project that already has those old tables needs
them dropped (they only held demo data) before `db:migrate`.

## Tenancy model

- **Platform role** (`users.role`): customer, scout, business, organizer or admin. It decides
  what kind of thing someone may create.
- **Organization membership** (`organization_members.role`): owner > admin > editor > viewer.
  It decides *which* listings someone may change. Viewers read, editors edit listings and
  prices, admins manage the team, owners can do everything (there is always at least one).
- Every write to tenant data goes through `src/lib/access.ts`. Non-members get **404**, not
  403, so the API doesn't reveal which organizations exist.
- New listings go to the caller's organization. Someone in several organizations picks one
  with `organizationId` in the body or an `X-Organization-Id` header.
- Approving a business or organizer application creates the user, the organization and the
  owner membership in one transaction.
- Admins can **suspend** an organization: its listings disappear from discovery and its
  members can no longer edit.
- Tenant changes are written to `audit_log` (`GET /api/organizations/:id/audit`).

## Built for scale

- **Stateless API**: JWT auth, no sessions in memory. Run as many instances as you need
  behind a load balancer (set `TRUST_PROXY`).
- **Connection pooling** per instance (`DB_POOL_MAX`). Keep instances × pool under the
  database's connection limit, or use Supabase's pooler.
- **Keyset pagination** on lists (`?limit=&cursor=` → `nextCursor`), backed by composite
  indexes, so deep pages are as fast as the first.
- **No N+1 queries**: prices and trip stops load in one query per page.
- **Atomic writes**: analytics counters use `+ 1` in SQL. Claims use conditional updates, so
  only one scout wins a race. Multi-step operations run in transactions.
- **Denormalised ratings**: review totals live on the place, so lists never aggregate.
- **Rate limits** per IP: global, plus stricter ones for auth, writes and analytics. They are
  counted per instance; add a Redis store in `src/middleware/rate-limit.ts` for global limits.
- **Caching**: public place lists send `Cache-Control` for CDN caching. Auth state is
  cached in each instance for 30 seconds.
- **Ops**: structured JSON logs with request ids (`X-Request-Id`), `GET /api/health`
  (liveness) and `GET /api/ready` (database check), graceful shutdown on SIGTERM.
- **Safety**: config is validated at startup, and production refuses to start without a real
  `JWT_SECRET`, `DATABASE_URL` and `CORS_ORIGINS`. Internal error messages are hidden in
  production. `POST /api/auth/logout-all` revokes every token a user holds.

## API additions

Existing endpoints keep their response shapes. New ones:

- `GET /api/places?q=&category=&neighborhood=&kind=&organizationId=&limit=&cursor=`
- `GET /api/me/organizations`
- `GET|PATCH /api/organizations/:id`, `GET /api/organizations/:id/places|listings|members|audit`
- `POST /api/organizations/:id/members`, `PATCH|DELETE /api/organizations/:id/members/:userId`
- `POST /api/admin/organizations/:id/suspend|unsuspend`
- `POST /api/auth/logout-all`, `GET /api/ready`

## Event reminders

People who saved an event get one notification about 3 hours before it starts, or at 20:00 the
evening before if that would be in the night (`src/lib/event-reminders.ts`). It shows in the app,
and on their devices when push is on.

## Push notifications

Everything written to `notifications` is also sent to the user's subscribed browsers within a few
seconds (`src/lib/push.ts`). Set `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` to turn
it on; create the keys once with `npx web-push generate-vapid-keys`. Keep them: new keys end every
existing subscription. People turn it on per device under Settings or Account. iPhones and iPads
only allow it after the site is added to the Home Screen.
