-- Structured pricing for places: one place can have many price rows
-- (e.g. a museum's local and foreign entrance fees, plus an optional guide).

do $$
begin
  create type public.pricing_type as enum (
    'FREE',        -- costs nothing
    'FIXED',       -- one set amount per unit
    'RANGE',       -- min–max per unit
    'PER_PERSON',  -- multiplied by number of people
    'PER_GROUP',   -- one charge per group of up to group_size people
    'PER_HOUR',    -- multiplied by hours
    'PER_NIGHT',   -- multiplied by nights
    'MENU_BASED',  -- typical spend per person from the menu
    'VARIABLE'     -- rough estimate that changes, e.g. transport
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.place_prices (
  id uuid primary key default gen_random_uuid(),
  place_id text not null references public.places(id) on delete cascade,
  label text not null check (char_length(label) between 1 and 80),
  pricing_type public.pricing_type not null,
  currency char(3) not null default 'ETB',
  -- Weekday (or only) price.
  min_price numeric(12, 2),
  max_price numeric(12, 2),
  -- Weekend price, when it differs from the weekday price.
  weekend_min_price numeric(12, 2),
  weekend_max_price numeric(12, 2),
  unit text not null default 'person',
  audience text not null default 'all'
    check (audience in ('all', 'adult', 'child', 'local', 'foreign')),
  group_size integer check (group_size is null or group_size > 0),
  is_optional boolean not null default false,
  notes text,
  verification_status text not null default 'unverified'
    check (verification_status in ('verified', 'owner_reported', 'unverified')),
  source text not null default 'admin'
    check (source in ('business', 'scout', 'admin', 'user')),
  last_verified_at timestamptz,
  updated_by uuid references public.app_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint place_prices_amounts_non_negative check (
    coalesce(min_price, 0) >= 0 and coalesce(max_price, 0) >= 0
    and coalesce(weekend_min_price, 0) >= 0 and coalesce(weekend_max_price, 0) >= 0
  ),
  constraint place_prices_min_le_max check (
    max_price is null or min_price is null or max_price >= min_price
  ),
  constraint place_prices_weekend_min_le_max check (
    weekend_max_price is null or weekend_min_price is null or weekend_max_price >= weekend_min_price
  ),
  constraint place_prices_free_is_zero check (
    pricing_type <> 'FREE' or (coalesce(min_price, 0) = 0 and coalesce(max_price, 0) = 0)
  ),
  constraint place_prices_paid_has_min check (
    pricing_type = 'FREE' or min_price is not null
  ),
  constraint place_prices_group_has_size check (
    pricing_type <> 'PER_GROUP' or group_size is not null
  )
);

create index if not exists idx_place_prices_place on public.place_prices(place_id);
-- Lets a scheduled job or admin view find prices that need re-checking.
create index if not exists idx_place_prices_last_verified on public.place_prices(last_verified_at);

drop trigger if exists trg_place_prices_updated_at on public.place_prices;
create trigger trg_place_prices_updated_at before update on public.place_prices
for each row execute function public.set_updated_at();

alter table public.place_prices enable row level security;

drop policy if exists "Public can read place prices" on public.place_prices;
create policy "Public can read place prices" on public.place_prices for select using (true);

-- Sample prices for the seeded places. Illustrative only, so they start unverified.
insert into public.place_prices (id, place_id, label, pricing_type, min_price, max_price, unit, notes)
select v.id::uuid, v.place_id, v.label, v.pricing_type::public.pricing_type, v.min_price, v.max_price, v.unit,
       'Sample price, not yet verified.'
from (values
  ('20000000-0000-0000-0000-000000000001', 'yod-abyssinia', 'Dinner with cultural show', 'MENU_BASED', 450, 900, 'person'),
  ('20000000-0000-0000-0000-000000000002', 'tomoca', 'Coffee', 'MENU_BASED', 60, 200, 'person')
) as v(id, place_id, label, pricing_type, min_price, max_price, unit)
where exists (select 1 from public.places p where p.id = v.place_id)
on conflict (id) do nothing;
