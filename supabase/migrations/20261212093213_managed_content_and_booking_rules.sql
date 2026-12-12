create table public.site_publications (
  id text primary key check (id in ('privacy-policy', 'terms', 'pre-treatment-care', 'post-treatment-care')),
  draft jsonb check (jsonb_typeof(draft) = 'object'),
  published jsonb check (jsonb_typeof(published) = 'object'),
  visibility text not null check (visibility in ('original', 'published', 'unpublished')),
  revision integer not null check (revision > 0),
  updated_at timestamptz not null default now(),
  check ((visibility = 'published') = (published is not null))
);

create table public.clinic_booking_rules (
  id text primary key check (id = 'booking'),
  settings jsonb not null check (jsonb_typeof(settings) = 'object'),
  revision integer not null check (revision > 0),
  updated_at timestamptz not null default now()
);

alter table public.site_publications enable row level security;
alter table public.clinic_booking_rules enable row level security;
revoke all on public.site_publications, public.clinic_booking_rules from public, anon, authenticated;
grant select, insert, update on public.site_publications, public.clinic_booking_rules to service_role;

alter table public.booking_requests
  add column booking_terms jsonb check (jsonb_typeof(booking_terms) = 'object');
