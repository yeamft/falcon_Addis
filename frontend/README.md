# Addis Compass

Addis Compass is a **mobile-first discovery and navigation web app demo** focused on Addis Ababa.

It combines:
- local place discovery,
- landmark-style navigation,
- trip planning,
- a scout micro-task economy,
- business listing controls,
- and admin moderation workflows.

> Current state: **feature-rich demo (client-side)** with local persistence (`localStorage`) and mock domain data.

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

## 6) What Is Left (Gap to Production)

The current app is intentionally a demo. Major gaps:

1. **Real backend/API layer**
   - replace mock/local-only state with persistent server data.

2. **Authentication & authorization**
   - proper login/register/session/JWT/cookies,
   - server-enforced RBAC for admin/business/scout actions.

3. **Database design and migrations**
   - production schema for users, places, trips, bounties, reports, analytics.

4. **Payments integration (TeleBirr real flow)**
   - payout lifecycle, transaction records, reconciliation.

5. **Push notifications infrastructure**
   - token registration, delivery service, templates, retries.

6. **Live data integrations**
   - traffic/weather/place freshness feeds.

7. **Operational hardening**
   - audit logs, moderation history, abuse controls, rate limits, validation.

8. **Testing & QA automation**
   - unit, integration, and e2e tests for critical journeys.

9. **Observability and DevOps**
   - error tracking, metrics, dashboards, backups, release strategy.

---

## 7) What Must Be Included Next (Recommended MVP+ Plan)

### Phase 1 — Connected MVP
- Backend API + DB for core domains.
- Real auth with role-based access control.
- Replace critical demo-only flows with API-backed operations.

### Phase 2 — Operational Workflows
- Full scout payout and admin moderation pipeline.
- Business analytics from real events.
- Notification delivery service.

### Phase 3 — Intelligence & Scale
- Live external signals (traffic/weather).
- Smarter recommendation and routing quality improvements.
- Monitoring, SLOs, reliability/performance tuning.

---

## 8) Local Development

```bash
npm install
npm run dev
```

Run the Express API in a second terminal:

```bash
cp .env.example .env
npm run dev:api
```

Default API URL: `http://localhost:4000/api`.

Demo backend credentials:
- Admin: `admin@addiscompass.et` / `admin123`
- Business: `business@addiscompass.et` / `business123`
- Scout: `scout@addiscompass.et` / `scout123`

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

- This repository currently behaves as a **demo-first product**.
- Business logic is implemented primarily in the client-side store.
- Mock/static data still powers much of discovery and place content.
- Supabase dependencies exist in the project, but full backend integration is not yet complete.

---

## 10) Success Criteria for “Production-Ready” Version

The app should be considered production-ready when:
- all critical business actions are server-backed,
- role permissions are enforced server-side,
- payment and notifications are real,
- key journeys are tested,
- monitoring and incident response are in place.
