-- Opt-in daily generic push for owner records only. No sensitive text in payload.
begin;
create table alongkeep_private.push_devices (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 endpoint text not null unique check(length(endpoint)<=2048),
 p256dh text not null check(length(p256dh)<=150),
 auth_secret text not null check(length(auth_secret)<=100),
 created_at timestamptz not null default now(),
 last_claimed_on date
);
alter table alongkeep_private.push_devices enable row level security;
revoke all on alongkeep_private.push_devices from public,anon,authenticated;
create index on alongkeep_private.push_devices(user_id);
create function public.register_push_device(p_endpoint text,p_key text,p_auth text)
returns boolean language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null then raise exception 'Sign in first'; end if;
 if p_endpoint is null or length(p_endpoint)>2048 or p_endpoint !~ '^https://(fcm[.]googleapis[.]com|updates[.]push[.]services[.]mozilla[.]com|web[.]push[.]apple[.]com|[a-zA-Z0-9-]+[.]notify[.]windows[.]com)/[^[:space:]]+$'
 or p_key is null or p_key !~ '^[A-Za-z0-9_-]{87}$'
 or p_auth is null or p_auth !~ '^[A-Za-z0-9_-]{22}$' then raise exception 'Unsupported push subscription'; end if;
 perform 1 from auth.users where id=u for update;
 if (select count(*) from alongkeep_private.push_devices where user_id=u)>=10 and not exists(select 1 from alongkeep_private.push_devices where user_id=u and endpoint=p_endpoint) then raise exception 'Device limit reached'; end if;
 insert into alongkeep_private.push_devices(user_id,endpoint,p256dh,auth_secret)
 values(u,p_endpoint,p_key,p_auth)
 on conflict(endpoint) do update set p256dh=excluded.p256dh,auth_secret=excluded.auth_secret
 where push_devices.user_id=u;
 return found;
end;
$$;
create function public.unregister_push_device(p_endpoint text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 delete from alongkeep_private.push_devices where endpoint=p_endpoint and user_id=auth.uid();
 return found;
end;
$$;
create function public.claim_due_push_devices(p_limit integer default 100)
returns table(id uuid,endpoint text,p256dh text,auth_secret text)
language sql security definer set search_path='' as $$
 with eligible as (
 select d.id from alongkeep_private.push_devices d
 where d.last_claimed_on is distinct from (now() at time zone 'UTC')::date
 and exists(
 select 1 from public.households h where h.owner_id=d.user_id and (
 exists(select 1 from public.assets a where a.household_id=h.id and a.warranty_ends_on between (now() at time zone 'UTC')::date and (now() at time zone 'UTC')::date+7)
 or exists(select 1 from public.insurance_policies p where p.household_id=h.id and p.expires_on between (now() at time zone 'UTC')::date and (now() at time zone 'UTC')::date+7)
 or exists(select 1 from public.home_services s where s.household_id=h.id and s.next_due_on between (now() at time zone 'UTC')::date and (now() at time zone 'UTC')::date+7)
 or exists(select 1 from public.reminders r where r.household_id=h.id and r.completed_at is null and r.due_at between now()-interval '24 hours' and now()+interval '24 hours')
 ))
 order by d.id limit greatest(1,least(coalesce(p_limit,100),100))
 for update of d skip locked
 )
 update alongkeep_private.push_devices d set last_claimed_on=(now() at time zone 'UTC')::date from eligible e where d.id=e.id
 returning d.id,d.endpoint,d.p256dh,d.auth_secret
$$;
create function public.remove_expired_push_device(p_id uuid,p_endpoint text)
returns void language sql security definer set search_path='' as $$
 delete from alongkeep_private.push_devices where id=p_id and endpoint=p_endpoint
$$;
revoke all on function public.register_push_device(text,text,text),public.unregister_push_device(text) from public,anon;
grant execute on function public.register_push_device(text,text,text),public.unregister_push_device(text) to authenticated;
revoke all on function public.claim_due_push_devices(integer),public.remove_expired_push_device(uuid,text) from public,anon,authenticated;
grant execute on function public.claim_due_push_devices(integer),public.remove_expired_push_device(uuid,text) to service_role;
commit;
