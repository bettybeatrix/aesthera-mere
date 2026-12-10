create table if not exists public.treatment_results (
  id text primary key,
  title text not null,
  photos jsonb not null,
  source_pages integer[] not null default '{}',
  label_evidence text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint treatment_results_photos_array check (jsonb_typeof(photos) = 'array')
);

create index if not exists treatment_results_public_order_idx
  on public.treatment_results (sort_order, id) where is_published;

alter table public.treatment_results enable row level security;
revoke all on public.treatment_results from anon, authenticated;

insert into public.treatment_results (id, title, photos, source_pages, label_evidence, sort_order)
values
  ('ultraformer-01', 'Ultraformer MPT', '[{"before":"/images/results/photos/ultraformer-01-before.webp","after":"/images/results/photos/ultraformer-01-after.webp","view":"Front comparison"},{"before":"/images/results/photos/ultraformer-01-before.webp","after":"/images/results/photos/ultraformer-01-follow-up.webp","view":"Additional front comparison"}]'::jsonb, array[48,49,53,54,55], 'Pages 48–49 and 53/55 explicitly say ‘of Ultraformer MPT’.', 1),
  ('ultraformer-02', 'Ultraformer MPT', '[{"before":"/images/results/photos/ultraformer-02-before.webp","after":"/images/results/photos/ultraformer-02-after.webp","view":"Front view"},{"before":"/images/results/photos/ultraformer-right-before.webp","after":"/images/results/photos/ultraformer-right-after.webp","view":"Right angled view"},{"before":"/images/results/photos/ultraformer-left-before.webp","after":"/images/results/photos/ultraformer-left-after.webp","view":"Left angled view"}]'::jsonb, array[74,75,78,79], 'Pages 74 and 78 explicitly name Ultraformer MPT; 75/79 are the matching side views.', 2),
  ('botox-forehead', 'Botox', '[{"before":"/images/results/photos/botox-forehead-before.webp","after":"/images/results/photos/botox-forehead-after.webp","view":"Forehead","layout":"stacked"}]'::jsonb, array[92,97], 'The Botox source sequence 91–98 includes these forehead comparisons. Original montage has AFTER above BEFORE, so its halves are assigned accordingly.', 3),
  ('botox-frown', 'Botox', '[{"before":"/images/results/photos/botox-frown-before.webp","after":"/images/results/photos/botox-frown-after.webp","view":"Frown lines","layout":"stacked"}]'::jsonb, array[93,96], 'Pages 93 and 96 explicitly say ‘Botox can help with’ next to these photos.', 4),
  ('body-peel', 'Thera Korean Body Peel', '[{"before":"/images/results/photos/body-peel-before.webp","after":"/images/results/photos/body-peel-after.webp","view":"Back skin"}]'::jsonb, array[151,156], 'Exact treatment name printed on pages 151 and 156. Do not assume it is interchangeable with a differently named treatment-menu item.', 5),
  ('nose-thread', 'Nose Thread Lift', '[{"before":"/images/results/photos/nose-thread-before.webp","after":"/images/results/photos/nose-thread-after.webp","view":"Side profile"}]'::jsonb, array[232,246,251], 'Page 232 describes a ‘thread lift’ for the ‘nose bridge’ and ‘tip’; 246/251 reuse the same photo pair.', 6),
  ('juvelook', 'Juvelook', '[{"before":"/images/results/photos/juvelook-before.webp","after":"/images/results/photos/juvelook-after.webp","view":"Front view"}]'::jsonb, array[165], 'Page 165 explicitly says ‘Book your Juvelook consultation’ below this pair.', 7)
on conflict (id) do nothing;
