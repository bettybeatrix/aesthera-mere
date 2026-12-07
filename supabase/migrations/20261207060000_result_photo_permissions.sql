alter table public.treatment_results
  add column if not exists permission_references jsonb not null default '[]'::jsonb;

alter table public.treatment_results
  add constraint treatment_results_permission_references_array
  check (jsonb_typeof(permission_references) = 'array');
