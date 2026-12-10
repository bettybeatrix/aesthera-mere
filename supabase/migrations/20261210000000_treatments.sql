create table if not exists public.treatments (
  id text primary key,
  content jsonb not null,
  is_available boolean not null default true,
  is_deleted boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint treatments_content_object check (jsonb_typeof(content) = 'object')
);

create index if not exists treatments_visible_order_idx
  on public.treatments (sort_order, id) where is_deleted = false;

alter table public.treatments enable row level security;
revoke all on public.treatments from anon, authenticated;
