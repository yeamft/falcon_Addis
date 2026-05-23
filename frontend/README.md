# Addis Compass

Addis Compass is a **mobile-first discovery and navigation web app demo** focused on Addis Ababa.

It combines:
- local place discovery,
- landmark-style navigation,
- trip planning,
- a scout micro-task economy,
- business listing controls,
- and admin moderation workflows.

> Current state: **connected MVP** — Express API + optional Supabase, with rich mock catalog merged for place detail content. Client store persists preferences and syncs trips, saves, reviews, and check-ins when the API is online.

---

## 1) Product Vision & Business Logic

### Core problem being solved
Users in Addis need a better way to:
- discover trusted nearby places,
- navigate using local context,
- plan day trips,
- and keep place information fresh.

### Main business actors
- **Customer**: discovers places, saves, reviews, plans trips, navigates.
- **Scout**: completes verification/guide missions (bounties) for rewards.
- **Business Owner**: manages operational listing signals (open status, crowd, power, wifi).
- **Admin**: reviews scout submissions, moderates reports, approves payouts.

### Business logic loop (high level)
1. Users discover and navigate to places.
2. If navigation/content quality issues happen, reports and feedback are captured.
3. Issues can generate scout bounty tasks.
4. Scouts claim and submit work.
5. Admin approves submissions and closes quality gaps.
6. Business owners update real-time listing conditions.
7. Users receive better discovery + navigation outcomes.

This creates a **continuous data quality and trust loop**.

---

## 2) Functional Scope Implemented

## Platform Foundation
- Responsive app shell (mobile first with desktop side nav).
- PWA setup (manifest + service worker support tooling).
- Theme support (light / dark / system).
- Language/i18n support (English + Amharic).
- Demo role switching and in-app role-based experiences.

## Discovery Domain
- Discover feed with filters and neighborhood browsing.
- “For You” recommendation-oriented view.
- Search, save, and revisit behavior.

## Place Domain
- Detailed place pages with contextual content.
- Save/unsave places.
- Check-ins and reviews.
- Share actions and trip-add workflows.

## Navigation Domain
- Route/checkpoint style experience.
- Navigation feedback collection (`worked` / `lost`).
- Safety/report pathways that can trigger bounty creation.

## Trips Domain
- Trip templates and custom build flow.
- Multi-stop trip lifecycle (create/update/delete).
- Trip detail and reuse patterns.

## Scout Economy Domain
- Bounty marketplace (`open`, `claimed`, `submitted`, `approved`).
- Scout submission flow with evidence notes.
- Leaderboard and points-style progression.

## Business Domain
- Business dashboard (`/business`) for listing operations:
  - open/closed,
  - crowd state,
  - power status,
  - wifi status,
  - listing metrics snapshot.
- Login prompt flow for business role added on route access.

## Admin Domain
- Admin dashboard (`/admin`) for:
  - scout submission review,
  - report visibility,
  - bounty approval action.
- Login prompt flow for admin role added on route access.

## Profile & Settings Domain
- User profile summary and activity snapshots.
- Settings for language, theme, accent, preferences.
- Quick access shortcuts to business/admin dashboards.

---

## 3) Route Map (Major Screens)

- `/` Discover
- `/for-you`
- `/events`
- `/map`
- `/places/$id`
- `/navigate/$id`
- `/trips`
- `/trips/build`
- `/trips/$id`
- `/scout`
- `/profile`
- `/settings`
- `/business`
- `/admin`
- `/organizer`

---

## 4) Data & State Business Model

App state is managed in a centralized store provider and persisted to local storage.

Key entities include:
- `AppUser` (role + preferences)
- `DiscoverFilters`
- `Trip`, `TripStop`
- `PlaceReview`, `CheckIn`
- `BountyTask`, `ScoutSubmission`
- `BusinessListing`
- `ReportIssue`, `NotificationItem`

Important behavioral logic implemented:
- sign in/out and role changes
- save/visit/check-in/review
- trip creation + stop management
- bounty claim + submit + approve flow
- navigation issue reporting with auto-bounty generation
- business listing updates

---

## 5) Technologies Used

### Frontend & Runtime
- **React 19**
- **TypeScript**
- **Vite**
- **TanStack Start / TanStack Router**

### State, Data, and Utilities
- Context-based app store (`AppStoreProvider`)
- `localStorage` persistence
- `@tanstack/react-query` (infrastructure ready)

### UI/UX Stack
- **Tailwind CSS v4**
- **Radix UI** components
- **Lucide React** icons
- **Sonner** toasts

### Maps / Geospatial
- **Leaflet** + **React Leaflet**
- OpenStreetMap tiles

### PWA / Delivery
- `vite-plugin-pwa`
- Web manifest (`public/manifest.webmanifest`)

### Tooling & Quality
- ESLint
- Prettier

---

## 6) API integration

When `VITE_API_BASE_URL` points at a running backend and you sign in:

| Feature | API |
|---------|-----|
| Auth / roles | `POST /api/auth/login`, `/register`, `GET /api/auth/me` |
| Places catalog | `GET /api/places` (merged with mock in UI) |
| Trips | `GET/POST/PATCH/DELETE /api/trips` |
| Saves, reviews, check-ins | `GET /api/me/activity`, toggle saved, POST reviews & check-ins |
| Scout / business / admin | `/api/scout/*`, `/api/business/*`, `/api/admin/*` |

Without the API, the app still runs using `localStorage` and mock data.

---

## 7) Still out of scope (production)

- TeleBirr payouts, push notifications, live traffic/weather feeds
- Full rich place content from API (menus, galleries) — still mock-driven for demo IDs
- Automated tests, production deploy runbooks, observability stack

---

## 8) Local Development

```bash
npm install
npm run dev
```

Run the API from `../backend` (see root [README](../README.md)) or `npm run dev:api` from this folder.

Default API URL: `http://localhost:4000/api`.

Demo credentials: customer, admin, business, organizer, and scout — see root README.

Backend health check:

```bash
curl http://localhost:4000/api/health
```

Open the app and use:
- **Profile/Settings** for account/theme/language controls,
- **Business/Admin routes** to access dashboard login prompts.

Build for production preview:

```bash
npm run build
npm run preview
```

---

## 9) Constraints & Notes

- Mock/static data still enriches discovery cards and place detail (menus, vibe, photos).
- Supabase is optional; the in-memory API store is the default for local dev.

---

## 10) Success Criteria for “Production-Ready” Version

The app should be considered production-ready when:
- all critical business actions are server-backed,
- role permissions are enforced server-side,
- payment and notifications are real,
- key journeys are tested,
- monitoring and incident response are in place.
