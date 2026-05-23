-- Organizer role, extended places, and per-user activity tables

alter type public.user_role add value if not exists 'organizer';

alter table public.places
  add column if not exists kind text not null default 'place',
  add column if not exists status text not null default 'active',
  add column if not exists owner_id uuid references public.app_users(id) on delete set null,
  add column if not exists event_date text,
  add column if not exists event_price text;

create table if not exists public.saved_places (
  user_id uuid not null references public.app_users(id) on delete cascade,
  place_id text not null references public.places(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, place_id)
);

create table if not exists public.place_reviews (
  id uuid primary key default gen_random_uuid(),
  place_id text not null references public.places(id) on delete cascade,
  user_id uuid not null references public.app_users(id) on delete cascade,
  author text not null,
  text text not null,
  rating integer not null check (rating between 1 and 5),
  created_at timestamptz not null default now()
);

create table if not exists public.user_check_ins (
  id uuid primary key default gen_random_uuid(),
  place_id text not null references public.places(id) on delete cascade,
  user_id uuid not null references public.app_users(id) on delete cascade,
  note text,
  created_at timestamptz not null default now()
);

create index if not exists idx_saved_places_user on public.saved_places(user_id);
create index if not exists idx_place_reviews_place on public.place_reviews(place_id);
create index if not exists idx_place_reviews_user on public.place_reviews(user_id);
create index if not exists idx_user_check_ins_user on public.user_check_ins(user_id);

alter table public.saved_places enable row level security;
alter table public.place_reviews enable row level security;
alter table public.user_check_ins enable row level security;

insert into public.app_users (id, name, email, password_hash, role, neighborhood)
values
  ('00000000-0000-0000-0000-000000000004', 'Abel Tadesse', 'customer@addiscompass.et', 'replace-with-bcrypt-hash', 'customer', 'Bole'),
  ('00000000-0000-0000-0000-000000000005', 'Event Organizer', 'organizer@addiscompass.et', 'replace-with-bcrypt-hash', 'organizer', 'Bole')
on conflict (email) do nothing;
