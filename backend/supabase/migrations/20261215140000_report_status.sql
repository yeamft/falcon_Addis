-- Reports can be resolved by an admin, so the moderation queue survives reloads.

alter table public.reports
  add column if not exists status text not null default 'open'
    check (status in ('open', 'resolved')),
  add column if not exists resolved_at timestamptz,
  add column if not exists resolved_by uuid references public.app_users(id) on delete set null;

create index if not exists idx_reports_status on public.reports(status, created_at desc);
