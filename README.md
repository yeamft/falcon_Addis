# TRIP (Addis Compass)

Discovery and landmark-based navigation for restaurants, cafés, and events in Addis Ababa.

## Structure

| Folder | Description |
|--------|-------------|
| [`frontend/`](frontend/) | React 19 + Vite + TanStack Router — mobile + desktop web UI |
| [`backend/`](backend/) | Express 5 + Drizzle ORM on Postgres — multi-tenant API (see [`backend/README.md`](backend/README.md)) |

## Quick start

**1. API** (terminal 1)

```bash
cd backend
cp .env.example .env   # optional; without DATABASE_URL an embedded Postgres (PGlite) with demo data is used
npm install
npm run dev
```

API: `http://localhost:4000/api` — health: `GET /api/health`

**2. Web app** (terminal 2)

```bash
cd frontend
cp .env.example .env     # VITE_API_BASE_URL=http://localhost:4000/api
npm install
npm run dev
```

Open the URL Vite prints (often `http://localhost:8081`).

## Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Customer | `customer@addiscompass.et` | `customer123` |
| Admin | `admin@addiscompass.et` | `admin123` |
| Business | `business@addiscompass.et` | `business123` |
| Organizer | `organizer@addiscompass.et` | `organizer123` |
| Scout | `scout@addiscompass.et` | `scout123` |

## What’s implemented

- **Web + mobile** layouts (`md+` desktop TRIP shell)
- **API-backed** auth, trips, bounties, business listings, place CRUD, reports
- **User activity API** (`/api/me/*`): saved places, reviews, check-ins (synced when logged in)
- **Rich mock catalog** merged with API places for discovery/detail content
- Portals: `/admin`, `/business`, `/organizer`, `/scout`

## Database

Local development needs nothing: the API runs an embedded Postgres (PGlite) in `backend/.pglite/`
and seeds the demo accounts. For a real database (Supabase or any Postgres), set `DATABASE_URL`
in `backend/.env` and run `npm run db:migrate`. Details in [`backend/README.md`](backend/README.md).

## Scripts (from repo root)

```bash
npm run dev:api    # backend only
npm run dev:web    # frontend only
npm run install:all
```

See [`frontend/README.md`](frontend/README.md) for route map and product scope.
