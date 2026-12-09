create table if not exists public.site_content (
  id text primary key,
  category text not null check (category in ('About Us', 'FAQ', 'Contact Details', 'Clinic Hours')),
  title text not null,
  body text not null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  faq_category text check (faq_category in ('Appointments', 'Treatments', 'Pricing & Promotions', 'Safety & Aftercare', 'Clinic Information')),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint site_content_faq_category check ((category = 'FAQ') = (faq_category is not null))
);

create index if not exists site_content_public_order_idx
  on public.site_content (sort_order, id) where is_active and status = 'published';

alter table public.site_content enable row level security;
revoke all on public.site_content from anon, authenticated;
