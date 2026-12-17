-- Private document vault. Apply after 202612170001_initial.sql.
begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values ('alongkeep-documents','alongkeep-documents',false,10485760,array['application/pdf','image/jpeg','image/png','image/webp']);
-- A document is a single object directly below its household UUID.
-- Malformed paths evaluate to NULL, not an unsafe UUID cast.
create function alongkeep_private.document_household(path text)
 returns uuid language sql immutable set search_path='' as $$
 select case when path ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/[0-9a-fA-F-]{36}_[a-zA-Z0-9_-]{1,80}\.(pdf|jpg|png|webp)$'
 then split_part(path,'/',1)::uuid else null end
$$;
revoke all on function alongkeep_private.document_household(text) from public;
grant execute on function alongkeep_private.document_household(text) to authenticated;
create policy alongkeep_papers_read on storage.objects for select to authenticated
 using(bucket_id='alongkeep-documents' and alongkeep_private.can_read(alongkeep_private.document_household(name)));
create policy alongkeep_papers_upload on storage.objects for insert to authenticated
 with check(bucket_id='alongkeep-documents' and alongkeep_private.can_edit(alongkeep_private.document_household(name)));
create policy alongkeep_papers_delete on storage.objects for delete to authenticated
 using(bucket_id='alongkeep-documents' and alongkeep_private.can_edit(alongkeep_private.document_household(name)));
-- No public reads, object replacement or update. No signed URL creation in client.
-- Prevent deleting a household while it still owns storage objects: this avoids
-- orphaned sensitive files after parent deletion. Clean up via Storage API first.
create function alongkeep_private.prevent_household_delete_with_papers()
 returns trigger language plpgsql security definer set search_path='' as $$
 begin
 if exists(select 1 from storage.objects where bucket_id='alongkeep-documents' and split_part(name,'/',1)=old.id::text) then
  raise exception 'Delete household documents before deleting this household.';
 end if;
 return old;
 end
$$;
revoke all on function alongkeep_private.prevent_household_delete_with_papers() from public;
create trigger alongkeep_guard_household_delete before delete on public.households
 for each row execute function alongkeep_private.prevent_household_delete_with_papers();
commit;
