create or replace function public.gmc_home_data(p_user_id text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_categories jsonb;
  v_materials jsonb;
begin
  select coalesce(jsonb_agg(name order by name), '[]'::jsonb)
  into v_categories
  from public.gmc_categories
  where enabled = true;

  select coalesce(jsonb_agg(item order by registered_at desc), '[]'::jsonb)
  into v_materials
  from (
    select
      to_jsonb(m)
        || jsonb_build_object(
          'favorite', exists (
            select 1 from public.gmc_favorites f
            where f.user_id = p_user_id and f.material_id = m.id
          ),
          'comment_count', (
            select count(*) from public.gmc_comments c
            where c.material_id = m.id
          )
        ) as item,
      m.registered_at
    from public.gmc_materials m
    where m.status = '공개'
  ) data;

  return jsonb_build_object('categories', v_categories, 'materials', v_materials);
end;
$$;

create or replace function public.gmc_saved_materials(p_user_id text, p_kind text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_result jsonb;
begin
  if p_kind = 'favorite' then
    select coalesce(jsonb_agg(item order by sort_id desc), '[]'::jsonb)
    into v_result
    from (
      select to_jsonb(m) || jsonb_build_object('favorite', true, 'favorited_at', f.created_at_text) as item,
             f.id as sort_id
      from public.gmc_favorites f
      join public.gmc_materials m on m.id = f.material_id and m.status = '공개'
      where f.user_id = p_user_id
    ) data;
  elsif p_kind = 'recent' then
    select coalesce(jsonb_agg(item order by sort_id desc), '[]'::jsonb)
    into v_result
    from (
      select to_jsonb(m) || jsonb_build_object('viewed_at', v.viewed_at_text) as item,
             v.id as sort_id
      from public.gmc_recent_views v
      join public.gmc_materials m on m.id = v.material_id and m.status = '공개'
      where v.user_id = p_user_id
      order by v.id desc
      limit 100
    ) data;
  else
    raise exception '지원하지 않는 보관함 조회입니다.';
  end if;

  return v_result;
end;
$$;

create or replace function public.gmc_open_material(
  p_user_id text,
  p_material_id text,
  p_view_id text,
  p_viewed_at text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  m public.gmc_materials%rowtype;
begin
  update public.gmc_materials
  set view_count = coalesce(view_count, 0) + 1
  where id = p_material_id and status = '공개'
  returning * into m;

  if m.id is null then
    raise exception '자료를 찾을 수 없습니다.';
  end if;

  insert into public.gmc_recent_views(
    source_id, source_row_key, user_id, material_id, viewed_at_text, source_data
  ) values (
    p_view_id, 'supabase:view:' || p_view_id, p_user_id, p_material_id, p_viewed_at, '{}'::jsonb
  );

  return to_jsonb(m);
end;
$$;

revoke all on function public.gmc_home_data(text) from public, anon, authenticated;
revoke all on function public.gmc_saved_materials(text, text) from public, anon, authenticated;
revoke all on function public.gmc_open_material(text, text, text, text) from public, anon, authenticated;
grant execute on function public.gmc_home_data(text) to service_role;
grant execute on function public.gmc_saved_materials(text, text) to service_role;
grant execute on function public.gmc_open_material(text, text, text, text) to service_role;
