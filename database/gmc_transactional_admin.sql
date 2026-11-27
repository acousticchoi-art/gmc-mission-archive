create table if not exists public.gmc_login_attempts (
  identifier_hash text primary key,
  failed_count integer not null default 0,
  window_started_at timestamptz not null default now(),
  blocked_until timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.gmc_login_attempts enable row level security;
revoke all on table public.gmc_login_attempts from anon, authenticated;

create or replace function public.gmc_login_rate_status(p_identifier_hash text)
returns integer
language sql
security definer
set search_path = public, pg_temp
as $$
  select case
    when blocked_until > now() then greatest(1, ceil(extract(epoch from (blocked_until - now())))::integer)
    else 0
  end
  from public.gmc_login_attempts
  where identifier_hash = p_identifier_hash;
$$;

create or replace function public.gmc_login_rate_failure(p_identifier_hash text)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v public.gmc_login_attempts%rowtype;
begin
  insert into public.gmc_login_attempts(identifier_hash, failed_count, window_started_at, blocked_until, updated_at)
  values (p_identifier_hash, 1, now(), null, now())
  on conflict (identifier_hash) do update
  set failed_count = case
        when public.gmc_login_attempts.window_started_at < now() - interval '15 minutes' then 1
        else public.gmc_login_attempts.failed_count + 1
      end,
      window_started_at = case
        when public.gmc_login_attempts.window_started_at < now() - interval '15 minutes' then now()
        else public.gmc_login_attempts.window_started_at
      end,
      blocked_until = case
        when public.gmc_login_attempts.window_started_at >= now() - interval '15 minutes'
          and public.gmc_login_attempts.failed_count + 1 >= 5 then now() + interval '15 minutes'
        else null
      end,
      updated_at = now()
  returning * into v;

  return case
    when v.blocked_until > now() then greatest(1, ceil(extract(epoch from (v.blocked_until - now())))::integer)
    else 0
  end;
end;
$$;

create or replace function public.gmc_login_rate_clear(p_identifier_hash text)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  delete from public.gmc_login_attempts where identifier_hash = p_identifier_hash;
$$;

create or replace function public.gmc_replace_families(p_records jsonb)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_count integer;
begin
  if jsonb_typeof(p_records) <> 'array' or jsonb_array_length(p_records) > 500 then
    raise exception '가족 데이터 형식 또는 개수가 올바르지 않습니다.';
  end if;

  delete from public.gmc_families;
  insert into public.gmc_families(family_id, member_name, relationship, is_head, source_data)
  select family_id, member_name, relationship, is_head, coalesce(source_data, '{}'::jsonb)
  from jsonb_populate_recordset(null::public.gmc_families, p_records);

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

create or replace function public.gmc_restore_backup(p_backup jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  t jsonb := p_backup -> 'tables';
begin
  if p_backup ->> 'format' <> 'GMC-Mission-Archive-Supabase-Backup'
     or (p_backup ->> 'version')::integer <> 2
     or jsonb_typeof(t) <> 'object' then
    raise exception 'GMC Supabase 백업 파일 형식이 올바르지 않습니다.';
  end if;

  delete from public.gmc_comments;
  delete from public.gmc_favorites;
  delete from public.gmc_recent_views;
  delete from public.gmc_login_history;
  delete from public.gmc_materials;
  delete from public.gmc_app_users;
  delete from public.gmc_unit_movements;
  delete from public.gmc_families;
  delete from public.gmc_members;
  delete from public.gmc_mk_members;
  delete from public.gmc_branch_status;
  delete from public.gmc_mission_coordinators;
  delete from public.gmc_events;
  delete from public.gmc_office_reservations;
  delete from public.gmc_tasks;
  delete from public.gmc_committee_members;
  delete from public.gmc_inventory_items;
  delete from public.gmc_payment_requests;

  insert into public.gmc_app_users select * from jsonb_populate_recordset(null::public.gmc_app_users, t -> 'gmc_app_users');
  insert into public.gmc_materials select * from jsonb_populate_recordset(null::public.gmc_materials, t -> 'gmc_materials');
  insert into public.gmc_comments select * from jsonb_populate_recordset(null::public.gmc_comments, t -> 'gmc_comments');
  insert into public.gmc_favorites select * from jsonb_populate_recordset(null::public.gmc_favorites, t -> 'gmc_favorites');
  insert into public.gmc_recent_views overriding system value select * from jsonb_populate_recordset(null::public.gmc_recent_views, t -> 'gmc_recent_views');
  insert into public.gmc_login_history overriding system value select * from jsonb_populate_recordset(null::public.gmc_login_history, t -> 'gmc_login_history');
  insert into public.gmc_members overriding system value select * from jsonb_populate_recordset(null::public.gmc_members, t -> 'gmc_members');
  insert into public.gmc_mk_members overriding system value select * from jsonb_populate_recordset(null::public.gmc_mk_members, t -> 'gmc_mk_members');
  insert into public.gmc_branch_status select * from jsonb_populate_recordset(null::public.gmc_branch_status, t -> 'gmc_branch_status');
  insert into public.gmc_mission_coordinators overriding system value select * from jsonb_populate_recordset(null::public.gmc_mission_coordinators, t -> 'gmc_mission_coordinators');
  insert into public.gmc_events overriding system value select * from jsonb_populate_recordset(null::public.gmc_events, t -> 'gmc_events');
  insert into public.gmc_office_reservations overriding system value select * from jsonb_populate_recordset(null::public.gmc_office_reservations, t -> 'gmc_office_reservations');
  insert into public.gmc_tasks overriding system value select * from jsonb_populate_recordset(null::public.gmc_tasks, t -> 'gmc_tasks');
  insert into public.gmc_committee_members overriding system value select * from jsonb_populate_recordset(null::public.gmc_committee_members, t -> 'gmc_committee_members');
  insert into public.gmc_inventory_items select * from jsonb_populate_recordset(null::public.gmc_inventory_items, t -> 'gmc_inventory_items');
  insert into public.gmc_payment_requests select * from jsonb_populate_recordset(null::public.gmc_payment_requests, t -> 'gmc_payment_requests');
  insert into public.gmc_families overriding system value select * from jsonb_populate_recordset(null::public.gmc_families, t -> 'gmc_families');
  insert into public.gmc_unit_movements select * from jsonb_populate_recordset(null::public.gmc_unit_movements, t -> 'gmc_unit_movements');

  perform setval(pg_get_serial_sequence('public.gmc_recent_views','id'), coalesce(max(id),1), count(*) > 0) from public.gmc_recent_views;
  perform setval(pg_get_serial_sequence('public.gmc_login_history','id'), coalesce(max(id),1), count(*) > 0) from public.gmc_login_history;
  perform setval(pg_get_serial_sequence('public.gmc_members','id'), coalesce(max(id),1), count(*) > 0) from public.gmc_members;
  perform setval(pg_get_serial_sequence('public.gmc_mk_members','id'), coalesce(max(id),1), count(*) > 0) from public.gmc_mk_members;
  perform setval(pg_get_serial_sequence('public.gmc_mission_coordinators','id'), coalesce(max(id),1), count(*) > 0) from public.gmc_mission_coordinators;
  perform setval(pg_get_serial_sequence('public.gmc_events','id'), coalesce(max(id),1), count(*) > 0) from public.gmc_events;
  perform setval(pg_get_serial_sequence('public.gmc_office_reservations','id'), coalesce(max(id),1), count(*) > 0) from public.gmc_office_reservations;
  perform setval(pg_get_serial_sequence('public.gmc_tasks','id'), coalesce(max(id),1), count(*) > 0) from public.gmc_tasks;
  perform setval(pg_get_serial_sequence('public.gmc_committee_members','id'), coalesce(max(id),1), count(*) > 0) from public.gmc_committee_members;
  perform setval(pg_get_serial_sequence('public.gmc_families','id'), coalesce(max(id),1), count(*) > 0) from public.gmc_families;

  return jsonb_build_object('ok', true, 'restoredAt', now());
end;
$$;

revoke all on function public.gmc_login_rate_status(text) from public, anon, authenticated;
revoke all on function public.gmc_login_rate_failure(text) from public, anon, authenticated;
revoke all on function public.gmc_login_rate_clear(text) from public, anon, authenticated;
revoke all on function public.gmc_replace_families(jsonb) from public, anon, authenticated;
revoke all on function public.gmc_restore_backup(jsonb) from public, anon, authenticated;
grant execute on function public.gmc_login_rate_status(text) to service_role;
grant execute on function public.gmc_login_rate_failure(text) to service_role;
grant execute on function public.gmc_login_rate_clear(text) to service_role;
grant execute on function public.gmc_replace_families(jsonb) to service_role;
grant execute on function public.gmc_restore_backup(jsonb) to service_role;
