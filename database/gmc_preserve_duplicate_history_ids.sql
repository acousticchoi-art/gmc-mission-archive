truncate table public.gmc_login_history, public.gmc_recent_views;

alter table public.gmc_login_history rename column id to source_id;
alter table public.gmc_login_history drop constraint gmc_login_history_pkey;
alter table public.gmc_login_history add column id bigint generated always as identity primary key;
alter table public.gmc_login_history add column source_row_key text not null unique;

alter table public.gmc_recent_views rename column id to source_id;
alter table public.gmc_recent_views drop constraint gmc_recent_views_pkey;
alter table public.gmc_recent_views add column id bigint generated always as identity primary key;
alter table public.gmc_recent_views add column source_row_key text not null unique;

create index if not exists gmc_materials_registered_by_idx on public.gmc_materials (registered_by);
create index if not exists gmc_comments_material_id_idx on public.gmc_comments (material_id);
create index if not exists gmc_comments_author_id_idx on public.gmc_comments (author_id);
create index if not exists gmc_favorites_user_id_idx on public.gmc_favorites (user_id);
create index if not exists gmc_login_history_user_id_idx on public.gmc_login_history (user_id);
create index if not exists gmc_recent_views_user_id_idx on public.gmc_recent_views (user_id);
create index if not exists gmc_recent_views_material_id_idx on public.gmc_recent_views (material_id);
