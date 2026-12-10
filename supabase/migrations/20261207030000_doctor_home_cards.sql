alter table public.doctor_profiles
  add column if not exists home_summary text not null default '',
  add column if not exists home_image text not null default '';

update public.doctor_profiles
set home_summary = case id
  when 'dr-dan' then 'Specializes in facial injectables, skin boosters, biostimulators, and thread lifting.'
  when 'dr-raine' then 'Focuses on personalized treatments for skin concerns, injectables, dermal fillers, and skin rejuvenation.'
  when 'dr-ian' then 'Fellowship training in cosmetic surgery, with expertise in injectables, regenerative treatments, and aesthetic devices.'
  else home_summary
end
where id in ('dr-dan', 'dr-raine', 'dr-ian') and home_summary = '';

update public.doctor_profiles
set home_image = '/images/doctors/dr_ian.png'
where id = 'dr-ian' and home_image = '';
