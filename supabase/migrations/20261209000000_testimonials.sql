create table if not exists public.testimonials (
  id text primary key,
  quote text not null,
  name text not null,
  detail text not null default '',
  rating integer check (rating between 1 and 5),
  status text not null default 'pending' check (status in ('pending', 'approved', 'hidden')),
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists testimonials_public_order_idx
  on public.testimonials (sort_order, id) where is_published and status = 'approved';

alter table public.testimonials enable row level security;
revoke all on public.testimonials from anon, authenticated;
