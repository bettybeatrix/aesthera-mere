create table if not exists public.homepage_hero (
  id text primary key check (id = 'main'),
  settings jsonb not null check (
    jsonb_typeof(settings) = 'object'
    and jsonb_typeof(settings->'desktop') = 'array'
    and jsonb_typeof(settings->'mobile') = 'array'
  ),
  updated_at timestamptz not null default now()
);

alter table public.homepage_hero enable row level security;
revoke all on public.homepage_hero from anon, authenticated;

insert into public.homepage_hero (id, settings) values (
  'main',
  jsonb_build_object(
    'desktop', jsonb_build_array(
      jsonb_build_object('src', '/images/hero/hero1.png', 'position', 'center center'),
      jsonb_build_object('src', '/images/hero/hero2.png', 'position', 'center center'),
      jsonb_build_object('src', '/images/hero/hero3-neck-pose.png', 'position', 'center center'),
      jsonb_build_object('src', '/images/hero/hero3.png', 'position', 'center center'),
      jsonb_build_object('src', '/images/hero/hero4-two-men.png', 'position', 'center center'),
      jsonb_build_object('src', '/images/hero/hero6.png', 'position', 'center center'),
      jsonb_build_object('src', '/images/hero/hero7.png', 'position', 'center center')
    ),
    'mobile', jsonb_build_array(
      jsonb_build_object('src', '/images/hero/mobile-portrait.png', 'position', 'center 25%'),
      jsonb_build_object('src', '/images/hero/mobile-portrait1.png', 'position', 'center 30%'),
      jsonb_build_object('src', '/images/hero/mobile-group.png', 'position', '62% center')
    )
  )
)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('homepage-images', 'homepage-images', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];
