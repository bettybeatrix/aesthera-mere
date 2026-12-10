create table if not exists public.promotions (
  id text primary key,
  content jsonb not null,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint promotions_content_object check (jsonb_typeof(content) = 'object'),
  constraint promotions_content_id check (content->>'id' = id)
);

create index if not exists promotions_public_order_idx
  on public.promotions (sort_order, id) where is_published;

alter table public.promotions enable row level security;
revoke all on public.promotions from anon, authenticated;
