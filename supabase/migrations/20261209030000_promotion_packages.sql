create table if not exists public.promotion_packages (
  id text primary key check (id = 'main'),
  menu jsonb not null check (jsonb_typeof(menu) = 'array'),
  updated_at timestamptz not null default now()
);

alter table public.promotion_packages enable row level security;
revoke all on public.promotion_packages from anon, authenticated;
