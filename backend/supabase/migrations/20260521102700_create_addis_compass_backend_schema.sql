-- Addis Compass backend database schema
-- Apply with: supabase db push, or paste into Supabase SQL editor.

create extension if not exists pgcrypto;

do $$ begin
  create type public.user_role as enum ('customer', 'scout', 'business', 'admin');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.bounty_status as enum ('open', 'claimed', 'submitted', 'approved');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.submission_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.crowd_level as enum ('quiet', 'lively', 'packed');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.signal_status as enum ('on', 'off', 'unknown');
exception when duplicate_object then null;
end $$;

create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password_hash text not null,
  role public.user_role not null default 'customer',
  neighborhood text,
  telebirr_phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.places (
  id text primary key,
  name text not null,
  neighborhood text not null,
  category text not null,
  description text,
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.app_users(id) on delete cascade,
  title text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.trip_stops (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  place_id text not null references public.places(id) on delete restrict,
  stop_order integer not null default 0,
  planned_time text,
  unique (trip_id, place_id)
);

create table if not exists public.bounties (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  neighborhood text not null,
  place_id text references public.places(id) on delete set null,
  reward integer not null check (reward >= 0),
  status public.bounty_status not null default 'open',
  claimed_by uuid references public.app_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.scout_submissions (
  id uuid primary key default gen_random_uuid(),
  bounty_id uuid not null references public.bounties(id) on delete cascade,
  scout_id uuid not null references public.app_users(id) on delete cascade,
  note text not null,
  status public.submission_status not null default 'pending',
  reviewed_by uuid references public.app_users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.business_listings (
  place_id text primary key references public.places(id) on delete cascade,
  owner_id uuid not null references public.app_users(id) on delete cascade,
  is_open boolean not null default true,
  crowd public.crowd_level not null default 'quiet',
  power_status public.signal_status not null default 'unknown',
  wifi_status public.signal_status not null default 'unknown',
  views integer not null default 0,
  navigations integer not null default 0,
  check_ins integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  place_id text not null references public.places(id) on delete cascade,
  reporter_id uuid references public.app_users(id) on delete set null,
  type text not null,
  message text not null,
  bounty_created boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_app_users_role on public.app_users(role);
create index if not exists idx_places_neighborhood on public.places(neighborhood);
create index if not exists idx_trips_owner_id on public.trips(owner_id);
create index if not exists idx_bounties_status on public.bounties(status);
create index if not exists idx_bounties_claimed_by on public.bounties(claimed_by);
create index if not exists idx_scout_submissions_status on public.scout_submissions(status);
create index if not exists idx_business_listings_owner_id on public.business_listings(owner_id);
create index if not exists idx_reports_place_id on public.reports(place_id);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_app_users_updated_at on public.app_users;
create trigger trg_app_users_updated_at before update on public.app_users
for each row execute function public.set_updated_at();

drop trigger if exists trg_places_updated_at on public.places;
create trigger trg_places_updated_at before update on public.places
for each row execute function public.set_updated_at();

drop trigger if exists trg_trips_updated_at on public.trips;
create trigger trg_trips_updated_at before update on public.trips
for each row execute function public.set_updated_at();

drop trigger if exists trg_bounties_updated_at on public.bounties;
create trigger trg_bounties_updated_at before update on public.bounties
for each row execute function public.set_updated_at();

drop trigger if exists trg_business_listings_updated_at on public.business_listings;
create trigger trg_business_listings_updated_at before update on public.business_listings
for each row execute function public.set_updated_at();

alter table public.app_users enable row level security;
alter table public.places enable row level security;
alter table public.trips enable row level security;
alter table public.trip_stops enable row level security;
alter table public.bounties enable row level security;
alter table public.scout_submissions enable row level security;
alter table public.business_listings enable row level security;
alter table public.reports enable row level security;

-- The Express backend uses the Supabase service-role key, which bypasses RLS.
-- These read policies keep public discovery possible if anon access is later used.
drop policy if exists "Public can read places" on public.places;
create policy "Public can read places" on public.places for select using (true);

drop policy if exists "Public can read open bounties" on public.bounties;
create policy "Public can read open bounties" on public.bounties for select using (status = 'open');

-- Demo seed data. Password hashes below are placeholders; the Express demo store still owns demo auth
-- until auth is fully migrated to Supabase-backed password verification.
insert into public.app_users (id, name, email, password_hash, role, neighborhood, telebirr_phone)
values
  ('00000000-0000-0000-0000-000000000001', 'Admin User', 'admin@addiscompass.et', 'replace-with-bcrypt-hash', 'admin', 'Bole', '+251911234567'),
  ('00000000-0000-0000-0000-000000000002', 'Business Owner', 'business@addiscompass.et', 'replace-with-bcrypt-hash', 'business', 'Bole', '+251911234568'),
  ('00000000-0000-0000-0000-000000000003', 'Scout User', 'scout@addiscompass.et', 'replace-with-bcrypt-hash', 'scout', 'Piazza', '+251911234569')
on conflict (email) do nothing;

insert into public.places (id, name, neighborhood, category, description)
values
  ('yod-abyssinia', 'Yod Abyssinia', 'Bole', 'Restaurant', 'Traditional Ethiopian food and cultural music experience.'),
  ('tomoca', 'Tomoca', 'Piazza', 'Cafe', 'Historic Addis coffee stop.')
on conflict (id) do nothing;

insert into public.business_listings (place_id, owner_id, is_open, crowd, power_status, wifi_status, views, navigations, check_ins)
values
  ('yod-abyssinia', '00000000-0000-0000-0000-000000000002', true, 'lively', 'on', 'on', 1240, 89, 34)
on conflict (place_id) do nothing;

insert into public.bounties (id, title, neighborhood, place_id, reward, status)
values
  ('10000000-0000-0000-0000-000000000001', 'Verify route signage', 'Bole', 'yod-abyssinia', 80, 'open')
on conflict (id) do nothing;
