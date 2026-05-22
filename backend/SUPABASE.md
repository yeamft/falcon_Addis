# Supabase Database Setup

This backend includes a Supabase schema migration in:

```txt
backend/supabase/migrations/20260521102700_create_addis_compass_backend_schema.sql
```

## Tables created

- `app_users`
- `places`
- `trips`
- `trip_stops`
- `bounties`
- `scout_submissions`
- `business_listings`
- `reports`

## Apply with Supabase CLI

From the `backend/` folder:

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

Or paste the SQL migration into the Supabase SQL editor.

## Backend environment

Copy the example env file:

```bash
cp .env.example .env
```

Then set:

```env
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbG...   # service_role secret from Settings → API
JWT_SECRET=replace-with-a-long-random-secret
```

Use the **service_role** key (secret), not the `anon` public key. Placeholder values like `your-service-role-key-here` are ignored; the API runs on the in-memory demo store instead.

For local development without Supabase, leave `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` empty.
