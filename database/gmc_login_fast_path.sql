create unique index if not exists gmc_app_users_username_lower_idx
  on public.gmc_app_users (lower(username));

create or replace function public.gmc_login(
  p_username text,
  p_password text,
  p_identifier_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  u public.gmc_app_users%rowtype;
  v_retry_after integer;
  v_login_at text;
  v_event_id text;
begin
  v_retry_after := coalesce(public.gmc_login_rate_status(p_identifier_hash), 0);
  if v_retry_after > 0 then
    return jsonb_build_object('ok', false, 'retryAfter', v_retry_after);
  end if;

  select * into u
  from public.gmc_app_users
  where lower(username) = lower(trim(coalesce(p_username, '')))
  limit 1;

  if u.id is null
     or u.status <> '활성'
     or encode(extensions.digest(convert_to(u.password_salt || coalesce(p_password, ''), 'UTF8'), 'sha256'), 'hex') <> u.password_hash then
    v_retry_after := public.gmc_login_rate_failure(p_identifier_hash);
    return jsonb_build_object('ok', false, 'retryAfter', v_retry_after);
  end if;

  v_login_at := to_char(timezone('Asia/Yangon', clock_timestamp()), 'YYYY-MM-DD HH24:MI:SS');
  v_event_id := 'L-' || floor(extract(epoch from clock_timestamp()) * 1000)::bigint || '-' || extensions.gen_random_uuid()::text;

  update public.gmc_app_users
  set last_login_at = v_login_at
  where id = u.id;
  u.last_login_at := v_login_at;

  insert into public.gmc_login_history(
    source_id, source_row_key, user_id, name, username, role, branch, logged_in_at_text, source_data
  ) values (
    v_event_id, 'supabase:login:' || v_event_id, u.id, u.name, u.username, u.role, u.branch, v_login_at, '{}'::jsonb
  );

  perform public.gmc_login_rate_clear(p_identifier_hash);
  return jsonb_build_object('ok', true, 'user', to_jsonb(u));
end;
$$;

revoke all on function public.gmc_login(text, text, text) from public, anon, authenticated;
grant execute on function public.gmc_login(text, text, text) to service_role;
