create table if not exists public.doctor_profiles (
  id text primary key,
  slug text not null unique,
  name text not null,
  short_name text not null,
  title text not null,
  tagline text not null default '',
  image text not null,
  biography text[] not null default '{}',
  expertise text[] not null default '{}',
  credentials text[] not null default '{}',
  affiliations text[] not null default '{}',
  leave_start_date date,
  leave_end_date date,
  weekly_schedule jsonb not null default '[]'::jsonb,
  schedule_verified boolean not null default false,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint doctor_profiles_leave_range check (
    (leave_start_date is null and leave_end_date is null) or
    (leave_start_date is not null and leave_end_date is not null and leave_end_date >= leave_start_date)
  ),
  constraint doctor_profiles_weekly_schedule_array check (jsonb_typeof(weekly_schedule) = 'array')
);

create index if not exists doctor_profiles_public_order_idx
  on public.doctor_profiles (sort_order, id) where is_published;

alter table public.doctor_profiles enable row level security;
revoke all on public.doctor_profiles from anon, authenticated;
