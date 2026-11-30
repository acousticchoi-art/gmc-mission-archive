-- Google Calendar metadata; no changes to existing event IDs or notes.
alter table public.gmc_events add column if not exists event_time text,
 add column if not exists google_event_id text,
 add column if not exists google_snapshot jsonb,
 add column if not exists google_managed boolean not null default false;
create unique index if not exists gmc_events_google_event_id_uidx on public.gmc_events(google_event_id);
create or replace function public.gmc_sync_calendar_snapshot(p_events jsonb)
returns jsonb language plpgsql security invoker set search_path = public, pg_temp as $$
declare
 x jsonb; old_row public.gmc_events%rowtype; m bigint; matches integer;
 gid text; dt text; ttl text; tm text; loc text; st text;
 added integer:=0; linked integer:=0; changed integer:=0; unchanged integer:=0; skipped integer:=0;
begin
 if jsonb_typeof(p_events) is distinct from 'array' or jsonb_array_length(p_events)>2000 then raise exception 'Invalid calendar snapshot'; end if;
 perform pg_advisory_xact_lock(hashtext('gmc_calendar_sync'));
 for x in select value from jsonb_array_elements(p_events) loop
  gid:=x->>'id'; dt:=x->>'event_date'; ttl:=btrim(coalesce(x->>'title','')); tm:=coalesce(x->>'event_time',''); loc:=coalesce(x->>'location',''); st:=coalesce(x->>'status','confirmed');
  if gid is null or length(gid)>1024 or gid='' or dt is null or dt !~ '^20[0-9]{2}-[0-9]{2}-[0-9]{2}( ~ 20[0-9]{2}-[0-9]{2}-[0-9]{2})?$' or ttl='' or st not in ('confirmed','tentative','cancelled') then skipped:=skipped+1; continue; end if;
  select * into old_row from public.gmc_events where google_event_id=gid;
  if found then
   if old_row.google_snapshot is not distinct from (x-'match_id') then unchanged:=unchanged+1; continue; end if;
   update public.gmc_events set
    event_date=case when old_row.google_snapshot->>'event_date' is distinct from dt then dt else event_date end,
    event_time=case when old_row.google_snapshot->>'event_time' is distinct from tm then tm else event_time end,
    title=case when old_row.google_snapshot->>'title' is distinct from ttl then ttl else title end,
    location=case when old_row.google_snapshot->>'location' is distinct from loc and (loc<>'' or coalesce(location,'')=coalesce(old_row.google_snapshot->>'location','')) then nullif(loc,'') else location end,
    status=case when st='cancelled' then '취소' when old_row.google_snapshot->>'status'='cancelled' and google_managed and status='취소' then '예정' else status end,
    google_snapshot=x-'match_id'
    where id=old_row.id;
   changed:=changed+1; continue;
  end if;
  if st='cancelled' then skipped:=skipped+1; continue; end if;
  m:=null;
  if coalesce(x->>'match_id','') ~ '^[0-9]+$' then
   select id into m from public.gmc_events where id=(x->>'match_id')::bigint and google_event_id is null;
  else
   select count(*),min(e.id) into matches,m from public.gmc_events e
   cross join lateral regexp_match(coalesce(e.event_date,''),'^\s*(20[0-9]{2})[.\-/년 ]+\s*([0-9]{1,2})[.\-/월 ]+\s*([0-9]{1,2})') a
   where e.google_event_id is null and
    (a[1]||'-'||lpad(a[2],2,'0')||'-'||lpad(a[3],2,'0'))=left(dt,10)
    and lower(regexp_replace(e.title,'\s+','','g'))=lower(regexp_replace(ttl,'\s+','','g'));
   if matches<>1 then m:=null; end if;
  end if;
  if m is not null then
   update public.gmc_events set google_event_id=gid, google_snapshot=x-'match_id',
     event_time=coalesce(nullif(event_time,''),nullif(tm,'')),
     location=coalesce(nullif(location,''),nullif(loc,''))
    where id=m;
   linked:=linked+1;
  else
   insert into public.gmc_events(event_date,event_time,title,location,status,result_notes,source_data,source_row_key,google_event_id,google_snapshot,google_managed)
   values(dt,nullif(tm,''),ttl,nullif(loc,''),'예정',nullif(x->>'description',''),'{}'::jsonb,'google-calendar:'||gid,gid,x-'match_id',true);
   added:=added+1;
  end if;
 end loop;
 return jsonb_build_object('added',added,'linked',linked,'updated',changed,'unchanged',unchanged,'skipped',skipped);
end $$;
revoke all on function public.gmc_sync_calendar_snapshot(jsonb) from public, anon, authenticated;
grant execute on function public.gmc_sync_calendar_snapshot(jsonb) to service_role;
