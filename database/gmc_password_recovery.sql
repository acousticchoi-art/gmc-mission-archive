create unique index if not exists gmc_app_users_email_lower_unique_idx
  on public.gmc_app_users (lower(trim(email)))
  where nullif(trim(email), '') is not null;

create table if not exists public.gmc_password_recovery_uses (
  token_hash text primary key,
  user_id text not null references public.gmc_app_users(id) on delete cascade,
  used_at timestamptz not null default now()
);

alter table public.gmc_password_recovery_uses enable row level security;
revoke all on table public.gmc_password_recovery_uses from anon, authenticated;

create or replace function public.gmc_complete_password_recovery(
  p_user_id text,
  p_token_hash text,
  p_password_salt text,
  p_password_hash text
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not exists (
    select 1 from public.gmc_app_users
    where id = p_user_id and status = '활성'
  ) then
    raise exception '계정을 확인할 수 없습니다.';
  end if;

  insert into public.gmc_password_recovery_uses(token_hash, user_id)
  values (p_token_hash, p_user_id);

  update public.gmc_app_users
  set password_salt = p_password_salt,
      password_hash = p_password_hash,
      first_login = false
  where id = p_user_id and status = '활성';

  return found;
exception
  when unique_violation then
    raise exception '이미 사용된 비밀번호 재설정 링크입니다.';
end;
$$;

revoke all on function public.gmc_complete_password_recovery(text, text, text, text) from public, anon, authenticated;
grant execute on function public.gmc_complete_password_recovery(text, text, text, text) to service_role;
