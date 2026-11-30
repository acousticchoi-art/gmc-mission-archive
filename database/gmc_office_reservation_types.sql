-- Add nullable reservation metadata; existing records remain unclassified.
alter table public.gmc_office_reservations
  add column if not exists reservation_type text check (reservation_type in ('meeting','lodging')),
  add column if not exists usage_mode text check (usage_mode in ('single','range','multiple'));
