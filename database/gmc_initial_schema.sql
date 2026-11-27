-- GMC Mission Archive: Google Sheets -> Supabase PostgreSQL
-- This file is intentionally not registered as a Supabase migration yet.
-- Register it with `supabase migration new` after the GMC target project is selected.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.gmc_source_rows (
  id bigint generated always as identity primary key,
  workbook_key text not null check (workbook_key in ('archive', 'operations')),
  spreadsheet_id text not null,
  sheet_name text not null,
  source_row_number integer not null check (source_row_number >= 2),
  source_data jsonb not null,
  source_hash text not null,
  imported_at timestamptz not null default now(),
  unique (spreadsheet_id, sheet_name, source_row_number)
);

create index if not exists gmc_source_rows_sheet_idx
  on public.gmc_source_rows (workbook_key, sheet_name);

create table if not exists public.gmc_app_users (
  id text primary key,
  name text not null,
  username text not null unique,
  email text,
  phone text,
  branch text,
  role text not null,
  password_hash text not null,
  password_salt text not null,
  first_login boolean not null default true,
  status text not null default '활성',
  registered_at text,
  last_login_at text,
  source_data jsonb not null default '{}'::jsonb
);

create table if not exists public.gmc_categories (
  id text primary key,
  name text not null unique,
  description text,
  enabled boolean not null default true,
  source_data jsonb not null default '{}'::jsonb
);

create table if not exists public.gmc_materials (
  id text primary key,
  title text not null,
  description text,
  category text,
  language text,
  author text,
  publication_year text,
  drive_file_id text,
  file_name text,
  material_type text,
  registered_at text,
  registered_by text references public.gmc_app_users(id) on delete set null,
  status text not null default '공개',
  updated_at_text text,
  view_count bigint not null default 0,
  source_data jsonb not null default '{}'::jsonb
);

create index if not exists gmc_materials_status_idx on public.gmc_materials (status);
create index if not exists gmc_materials_category_idx on public.gmc_materials (category);

create table if not exists public.gmc_comments (
  id text primary key,
  material_id text not null references public.gmc_materials(id) on delete cascade,
  author_id text references public.gmc_app_users(id) on delete set null,
  author_name text,
  body text not null,
  created_at_text text,
  updated_at_text text,
  source_data jsonb not null default '{}'::jsonb
);

create table if not exists public.gmc_favorites (
  id text primary key,
  material_id text not null references public.gmc_materials(id) on delete cascade,
  user_id text not null references public.gmc_app_users(id) on delete cascade,
  created_at_text text,
  source_data jsonb not null default '{}'::jsonb,
  unique (material_id, user_id)
);

create table if not exists public.gmc_recent_views (
  id bigint generated always as identity primary key,
  source_id text,
  source_row_key text not null unique,
  user_id text references public.gmc_app_users(id) on delete cascade,
  material_id text references public.gmc_materials(id) on delete cascade,
  viewed_at_text text,
  source_data jsonb not null default '{}'::jsonb
);

create table if not exists public.gmc_login_history (
  id bigint generated always as identity primary key,
  source_id text,
  source_row_key text not null unique,
  user_id text references public.gmc_app_users(id) on delete set null,
  name text,
  username text,
  role text,
  branch text,
  logged_in_at_text text,
  source_data jsonb not null default '{}'::jsonb
);

create table if not exists public.gmc_audit_logs (
  id bigint generated always as identity primary key,
  source_row_key text not null unique,
  occurred_at_text text,
  user_id text,
  action text,
  target_id text,
  detail text,
  source_data jsonb not null default '{}'::jsonb
);

create table if not exists public.gmc_members (
  id bigint generated always as identity primary key,
  source_row_key text not null unique,
  source_number text,
  branch text,
  unit_name text,
  name text not null,
  birth_year text,
  ministry_start_date text,
  gmc_position text,
  ministry_area text,
  education text,
  primary_ministry text,
  specialties text,
  interests text,
  phone text,
  sabbatical text,
  notes text,
  source_data jsonb not null default '{}'::jsonb,
  unique (branch, unit_name, name)
);

create table if not exists public.gmc_mk_members (
  id bigint generated always as identity primary key,
  source_row_key text not null unique,
  source_number text,
  branch text,
  unit_name text,
  missionary_parents text,
  name text not null,
  birth_year text,
  resides_in_myanmar text,
  notes text,
  source_data jsonb not null default '{}'::jsonb
);

create table if not exists public.gmc_branch_status (
  branch text primary key,
  member_count integer,
  unit_count integer,
  branch_leader text,
  secretary text,
  treasurer text,
  source_data jsonb not null default '{}'::jsonb
);

create table if not exists public.gmc_events (
  id bigint generated always as identity primary key,
  source_row_key text not null unique,
  event_date text,
  title text not null,
  location text,
  owner text,
  status text,
  result_notes text,
  source_data jsonb not null default '{}'::jsonb
);

create table if not exists public.gmc_office_reservations (
  id bigint generated always as identity primary key,
  source_row_key text not null unique,
  reservation_date text,
  reservation_time text,
  meeting_title text not null,
  requester text,
  expected_attendees integer,
  source_data jsonb not null default '{}'::jsonb
);

create table if not exists public.gmc_tasks (
  id bigint generated always as identity primary key,
  source_row_key text not null unique,
  registered_at_text text,
  title text not null,
  assignee text,
  due_date_text text,
  status text,
  priority text,
  notes text,
  minutes_link text,
  source_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists gmc_tasks_status_due_idx
  on public.gmc_tasks (status, due_date_text);

create index if not exists gmc_materials_registered_by_idx on public.gmc_materials (registered_by);
create index if not exists gmc_comments_material_id_idx on public.gmc_comments (material_id);
create index if not exists gmc_comments_author_id_idx on public.gmc_comments (author_id);
create index if not exists gmc_favorites_user_id_idx on public.gmc_favorites (user_id);
create index if not exists gmc_login_history_user_id_idx on public.gmc_login_history (user_id);
create index if not exists gmc_recent_views_user_id_idx on public.gmc_recent_views (user_id);
create index if not exists gmc_recent_views_material_id_idx on public.gmc_recent_views (material_id);

create table if not exists public.gmc_committee_members (
  id bigint generated always as identity primary key,
  source_row_key text not null unique,
  position text,
  name text not null,
  sub_coordinator_or_member text,
  responsibilities text,
  source_data jsonb not null default '{}'::jsonb
);

create table if not exists public.gmc_meeting_participants (
  id bigint generated always as identity primary key,
  source_row_key text not null unique,
  branch text,
  unit_name text,
  name text not null,
  attendance text,
  attendance_detail text,
  source_data jsonb not null default '{}'::jsonb
);

create table if not exists public.gmc_inventory_items (
  management_number text primary key,
  category text,
  item_name text not null,
  specification text,
  quantity numeric,
  purchase_date_text text,
  purchase_amount_text text,
  current_status text,
  storage_location text,
  supplier_or_donor text,
  warranty_period text,
  notes text,
  source_data jsonb not null default '{}'::jsonb
);

create table if not exists public.gmc_families (
  id bigint generated always as identity primary key,
  family_id text not null,
  member_name text not null,
  relationship text,
  is_head boolean not null default false,
  source_data jsonb not null default '{}'::jsonb,
  unique (family_id, member_name)
);

create table if not exists public.gmc_mission_coordinators (
  id bigint generated always as identity primary key,
  source_row_key text not null unique,
  department text,
  coordinator_name text,
  branch text,
  phone text,
  email text,
  notes text,
  position text,
  source_data jsonb not null default '{}'::jsonb
);

create table if not exists public.gmc_unit_movements (
  id text primary key,
  family_id text not null,
  movement_type text,
  start_date_text text,
  end_date_text text,
  departure_date_text text,
  return_date_text text,
  purpose text,
  notes text,
  updated_at_text text,
  source_data jsonb not null default '{}'::jsonb
);

create table if not exists public.gmc_payment_requests (
  id text primary key,
  request_date_text text,
  requester text,
  department text,
  totals_text text,
  status text,
  request_data jsonb not null default '{}'::jsonb,
  saved_at_text text,
  source_data jsonb not null default '{}'::jsonb
);

-- Browser clients must not reach migrated personal data directly. The Cloudflare
-- Worker will use a server-only Supabase secret and enforce the existing roles.
alter table public.gmc_source_rows enable row level security;
alter table public.gmc_app_users enable row level security;
alter table public.gmc_categories enable row level security;
alter table public.gmc_materials enable row level security;
alter table public.gmc_comments enable row level security;
alter table public.gmc_favorites enable row level security;
alter table public.gmc_recent_views enable row level security;
alter table public.gmc_login_history enable row level security;
alter table public.gmc_audit_logs enable row level security;
alter table public.gmc_members enable row level security;
alter table public.gmc_mk_members enable row level security;
alter table public.gmc_branch_status enable row level security;
alter table public.gmc_events enable row level security;
alter table public.gmc_office_reservations enable row level security;
alter table public.gmc_tasks enable row level security;
alter table public.gmc_committee_members enable row level security;
alter table public.gmc_meeting_participants enable row level security;
alter table public.gmc_inventory_items enable row level security;
alter table public.gmc_families enable row level security;
alter table public.gmc_mission_coordinators enable row level security;
alter table public.gmc_unit_movements enable row level security;
alter table public.gmc_payment_requests enable row level security;

do $$
declare
  object_name text;
begin
  for object_name in
    select format('%I.%I', schemaname, tablename)
    from pg_tables
    where schemaname = 'public' and tablename like 'gmc\_%' escape '\'
  loop
    execute format('revoke all on table %s from anon, authenticated', object_name);
  end loop;

  for object_name in
    select format('%I.%I', sequence_schema, sequence_name)
    from information_schema.sequences
    where sequence_schema = 'public' and sequence_name like 'gmc\_%' escape '\'
  loop
    execute format('revoke all on sequence %s from anon, authenticated', object_name);
  end loop;
end
$$;

