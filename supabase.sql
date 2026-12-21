-- Run once in a dedicated Supabase project. Safe to rerun.
begin;
create table if not exists public.orbit_workspaces (
 owner uuid primary key references auth.users(id) on delete cascade,
 revision bigint not null check (revision>0),
 payload jsonb not null check (jsonb_typeof(payload)='object')
);
alter table public.orbit_workspaces enable row level security;
revoke all on public.orbit_workspaces from anon, authenticated, public;
grant select, insert, update on public.orbit_workspaces to authenticated;
drop policy if exists orbit_personal on public.orbit_workspaces;
create policy orbit_personal on public.orbit_workspaces for all to authenticated
 using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
insert into storage.buckets (id,name,public,file_size_limit)
 values ('orbit-private','orbit-private',false,800000)
 on conflict (id) do update set public=false,file_size_limit=800000;
drop policy if exists orbit_download on storage.objects;
drop policy if exists orbit_upload on storage.objects;
create policy orbit_download on storage.objects for select to authenticated
 using (bucket_id='orbit-private' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy orbit_upload on storage.objects for insert to authenticated
 with check (bucket_id='orbit-private' and (storage.foldername(name))[1]=(select auth.uid())::text);
do $$
begin
 if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='orbit_workspaces') then
 alter publication supabase_realtime add table public.orbit_workspaces;
 end if;
end $$;
commit;
