create table if not exists public.promotion_campaign (
  id text primary key check (id = 'main'),
  settings jsonb not null check (jsonb_typeof(settings) = 'object'),
  updated_at timestamptz not null default now()
);

alter table public.promotion_campaign enable row level security;
revoke all on public.promotion_campaign from anon, authenticated;

insert into public.promotion_campaign (id, settings)
values ('main', '{"eyebrow":"The Holiday Treat","headlineLine1":"Celebrate the season","headlineLine2":"with a little glow.","description":"Indulge in the beauty of the season with exclusive offers on our signature aesthetic and wellness treatments.","heroImage":"/images/promotions/beready-holiday-deals.jpg","heroImageAlt":"Aesthera Mère holiday deals"}'::jsonb)
on conflict (id) do nothing;
