alter table public.gmc_audit_logs add column if not exists source_row_key text;
alter table public.gmc_members add column if not exists source_row_key text;
alter table public.gmc_mk_members add column if not exists source_row_key text;
alter table public.gmc_events add column if not exists source_row_key text;
alter table public.gmc_office_reservations add column if not exists source_row_key text;
alter table public.gmc_tasks add column if not exists source_row_key text;
alter table public.gmc_committee_members add column if not exists source_row_key text;
alter table public.gmc_meeting_participants add column if not exists source_row_key text;
alter table public.gmc_mission_coordinators add column if not exists source_row_key text;

create unique index if not exists gmc_audit_logs_source_row_key_idx on public.gmc_audit_logs(source_row_key);
create unique index if not exists gmc_members_source_row_key_idx on public.gmc_members(source_row_key);
create unique index if not exists gmc_mk_members_source_row_key_idx on public.gmc_mk_members(source_row_key);
create unique index if not exists gmc_events_source_row_key_idx on public.gmc_events(source_row_key);
create unique index if not exists gmc_office_reservations_source_row_key_idx on public.gmc_office_reservations(source_row_key);
create unique index if not exists gmc_tasks_source_row_key_idx on public.gmc_tasks(source_row_key);
create unique index if not exists gmc_committee_members_source_row_key_idx on public.gmc_committee_members(source_row_key);
create unique index if not exists gmc_meeting_participants_source_row_key_idx on public.gmc_meeting_participants(source_row_key);
create unique index if not exists gmc_mission_coordinators_source_row_key_idx on public.gmc_mission_coordinators(source_row_key);
