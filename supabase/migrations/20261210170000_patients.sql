create table if not exists public.patients (
  id text primary key check (id ~ '^PAT-[A-Z0-9]{4,6}$'),
  name text not null check (char_length(name) between 1 and 160),
  phone text not null default '' check (char_length(phone) <= 32),
  email text not null default '' check (char_length(email) <= 254),
  birthday date,
  status text not null default 'New' check (status in ('Active', 'New', 'Inactive')),
  source text not null default '' check (char_length(source) <= 80),
  notes text not null default '' check (char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.patient_appointment_links (
  appointment_id text primary key check (appointment_id ~ '^APT-[A-Z0-9-]{3,40}$'),
  patient_id text not null references public.patients(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists patient_appointment_links_patient_idx
  on public.patient_appointment_links (patient_id);

alter table public.patients enable row level security;
alter table public.patient_appointment_links enable row level security;
revoke all on public.patients from anon, authenticated;
revoke all on public.patient_appointment_links from anon, authenticated;

insert into public.patients (id, name, phone, email, birthday, status, source, notes) values
  ('PAT-1001', 'Sofia Reyes', '+63 917 410 2381', 'sofia.reyes@example.com', '1994-06-14', 'Active', 'Instagram', 'Prefers afternoon appointments. Sensitive skin noted during consultation.'),
  ('PAT-1002', 'Bianca Lim', '+63 917 882 1045', 'bianca.lim@example.com', '1990-02-03', 'New', 'Website', 'First consultation. Interested in a long-term skin plan.'),
  ('PAT-1003', 'Mika Santos', '+63 917 330 4720', 'mika.santos@example.com', '1996-09-22', 'Active', 'Referral', 'Follow-up photos and consent are due at the next visit.'),
  ('PAT-1004', 'Claire Yu', '+63 917 225 6098', 'claire.yu@example.com', '1988-12-08', 'Active', 'Facebook', 'Completed initial consultation and treatment consent.'),
  ('PAT-1005', 'Andrea Cruz', '+63 917 551 9072', 'andrea.cruz@example.com', '1998-04-19', 'Active', 'Instagram', 'Requested reminder one day before appointments.'),
  ('PAT-1006', 'Lara Tan', '+63 917 143 8860', 'lara.tan@example.com', '1992-01-30', 'Inactive', 'Walk-in', 'No upcoming appointment. Last visit completed without concerns.')
on conflict (id) do nothing;

insert into public.patient_appointment_links (appointment_id, patient_id) values
  ('APT-1024', 'PAT-1001'),
  ('APT-1102', 'PAT-1001'),
  ('APT-1025', 'PAT-1002'),
  ('APT-1103', 'PAT-1002'),
  ('APT-1026', 'PAT-1003'),
  ('APT-1107', 'PAT-1003'),
  ('APT-1027', 'PAT-1004'),
  ('APT-1104', 'PAT-1004'),
  ('APT-1108', 'PAT-1004'),
  ('APT-1028', 'PAT-1005'),
  ('APT-1105', 'PAT-1005'),
  ('APT-1109', 'PAT-1005'),
  ('APT-1101', 'PAT-1006'),
  ('APT-1106', 'PAT-1006')
on conflict (appointment_id) do nothing;
