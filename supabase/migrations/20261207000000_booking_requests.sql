create table if not exists public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  first_name text not null,
  last_name text not null,
  phone text not null,
  email text not null,
  preferred_date date not null,
  preferred_time text not null,
  appointment_type text not null check (appointment_type in ('consultation', 'treatment')),
  consultation_type text check (consultation_type in ('in-clinic', 'online')),
  treatment text,
  preferred_doctor text,
  notes text not null default '',
  privacy_accepted_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled'))
);

create index if not exists booking_requests_schedule_idx
  on public.booking_requests (preferred_date, preferred_time);

alter table public.booking_requests enable row level security;
revoke all on public.booking_requests from anon, authenticated;
