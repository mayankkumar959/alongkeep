-- Household sharing: verified email + one-time expiring code; owner-only sensitive records.
begin;
create table alongkeep_private.household_invites (
 id uuid primary key default gen_random_uuid(),
 household_id uuid not null references public.households(id) on delete cascade,
 email text not null check(length(email) between 3 and 254),
 role text not null check(role in ('viewer','editor')),
 token_hash bytea not null unique,
 expires_at timestamptz not null default now()+interval '48 hours',
 created_at timestamptz not null default now()
);
alter table alongkeep_private.household_invites enable row level security;
revoke all on alongkeep_private.household_invites from public,anon,authenticated;
create index on alongkeep_private.household_invites(household_id);
create function public.create_household_invite(p_home uuid,p_email text,p_role text)
returns text language plpgsql security definer set search_path='' as $$
declare code text; address text := lower(trim(p_email));
begin
 if not alongkeep_private.is_owner(p_home) then raise exception 'Owner access required'; end if;
 if address is null or length(address)>254 or address !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' or p_role is null or p_role not in ('viewer','editor') then raise exception 'Invalid email or role'; end if;
 perform 1 from public.households where id=p_home for update;
 delete from alongkeep_private.household_invites where household_id=p_home and expires_at<=now();
 if exists(select 1 from alongkeep_private.household_invites where household_id=p_home and email=address) then raise exception 'Revoke the existing invitation first'; end if;
 if (select count(*) from alongkeep_private.household_invites where household_id=p_home)>=20 then raise exception 'Too many pending invitations'; end if;
 code:=replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-','');
 insert into alongkeep_private.household_invites(household_id,email,role,token_hash)
 values(p_home,address,p_role,sha256(convert_to(code,'UTF8')));
 return code;
end;
$$;
create function public.accept_household_invite(p_code text)
returns uuid language plpgsql security definer set search_path='' as $$
declare inv alongkeep_private.household_invites%rowtype; u uuid:=auth.uid(); address text;
begin
 if u is null or p_code is null or p_code !~ '^[a-f0-9]{64}$' then raise exception 'Invalid or expired invitation'; end if;
 select lower(email) into address from auth.users where id=u and email_confirmed_at is not null;
 if address is null then raise exception 'Verify your email first'; end if;
 select * into inv from alongkeep_private.household_invites where token_hash=sha256(convert_to(p_code,'UTF8')) and expires_at>now() and email=address for update;
 if not found then raise exception 'Invalid or expired invitation'; end if;
 if alongkeep_private.is_owner(inv.household_id) then raise exception 'You already own this home'; end if;
 insert into public.household_members(household_id,user_id,role) values(inv.household_id,u,inv.role)
 on conflict(household_id,user_id) do nothing;
 delete from alongkeep_private.household_invites where id=inv.id;
 return inv.household_id;
end;
$$;
create function public.list_household_invites(p_home uuid)
returns table(id uuid,email text,role text,expires_at timestamptz)
language sql stable security definer set search_path='' as $$
 select i.id,i.email,i.role,i.expires_at from alongkeep_private.household_invites i
 where i.household_id=p_home and alongkeep_private.is_owner(p_home) and i.expires_at>now()
 order by i.created_at desc
$$;
create function public.list_household_members(p_home uuid)
returns table(user_id uuid,email text,role text)
language sql stable security definer set search_path='' as $$
 select m.user_id,u.email::text,m.role from public.household_members m join auth.users u on u.id=m.user_id
 where m.household_id=p_home and alongkeep_private.is_owner(p_home)
 order by u.email
$$;
create function public.revoke_household_invite(p_home uuid,p_invite uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not alongkeep_private.is_owner(p_home) then raise exception 'Owner access required'; end if;
 delete from alongkeep_private.household_invites where household_id=p_home and id=p_invite;
 return found;
end;
$$;
create function public.change_household_member_role(p_home uuid,p_member uuid,p_role text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not alongkeep_private.is_owner(p_home) then raise exception 'Owner access required'; end if;
 if p_role is null or p_role not in ('viewer','editor') then raise exception 'Invalid role'; end if;
 update public.household_members set role=p_role where household_id=p_home and user_id=p_member;
 return found;
end;
$$;
revoke all on function public.create_household_invite(uuid,text,text),public.accept_household_invite(text),public.list_household_invites(uuid),public.list_household_members(uuid),public.revoke_household_invite(uuid,uuid),public.change_household_member_role(uuid,uuid,text) from public,anon;
grant execute on function public.create_household_invite(uuid,text,text),public.accept_household_invite(text),public.list_household_invites(uuid),public.list_household_members(uuid),public.revoke_household_invite(uuid,uuid),public.change_household_member_role(uuid,uuid,text) to authenticated;
-- Insurance and all uploaded papers stay private to the owner. Shared reminders
-- must not reference insurance; other reminder titles are shared explicitly.
drop policy household_read on public.insurance_policies;
drop policy household_insert on public.insurance_policies;
drop policy household_update on public.insurance_policies;
drop policy household_delete on public.insurance_policies;
create policy owner_read on public.insurance_policies for select to authenticated using(alongkeep_private.is_owner(household_id));
create policy owner_insert on public.insurance_policies for insert to authenticated with check(alongkeep_private.is_owner(household_id));
create policy owner_update on public.insurance_policies for update to authenticated using(alongkeep_private.is_owner(household_id)) with check(alongkeep_private.is_owner(household_id));
create policy owner_delete on public.insurance_policies for delete to authenticated using(alongkeep_private.is_owner(household_id));
drop policy household_read on public.reminders;
drop policy household_insert on public.reminders;
drop policy household_update on public.reminders;
drop policy household_delete on public.reminders;
create policy shared_read on public.reminders for select to authenticated using(alongkeep_private.is_owner(household_id) or (policy_id is null and alongkeep_private.can_read(household_id)));
create policy shared_insert on public.reminders for insert to authenticated with check(alongkeep_private.is_owner(household_id) or (policy_id is null and alongkeep_private.can_edit(household_id)));
create policy shared_update on public.reminders for update to authenticated using(alongkeep_private.is_owner(household_id) or (policy_id is null and alongkeep_private.can_edit(household_id))) with check(alongkeep_private.is_owner(household_id) or (policy_id is null and alongkeep_private.can_edit(household_id)));
create policy shared_delete on public.reminders for delete to authenticated using(alongkeep_private.is_owner(household_id) or (policy_id is null and alongkeep_private.can_edit(household_id)));
drop policy alongkeep_papers_read on storage.objects;
drop policy alongkeep_papers_upload on storage.objects;
drop policy alongkeep_papers_delete on storage.objects;
create policy alongkeep_papers_read on storage.objects for select to authenticated using(bucket_id='alongkeep-documents' and alongkeep_private.is_owner(alongkeep_private.document_household(name)));
create policy alongkeep_papers_upload on storage.objects for insert to authenticated with check(bucket_id='alongkeep-documents' and alongkeep_private.is_owner(alongkeep_private.document_household(name)));
create policy alongkeep_papers_delete on storage.objects for delete to authenticated using(bucket_id='alongkeep-documents' and alongkeep_private.is_owner(alongkeep_private.document_household(name)));
commit;
