-- Apply to a fresh development project first. Never use a service-role key in the browser.
begin;
create table public.households (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default (auth.user_id())::uuid references neon_auth."user"(id) on delete cascade,
 name text not null check(length(trim(name)) between 1 and 100),
 created_at timestamptz not null default now()
);
create table public.household_members (
 household_id uuid not null references public.households(id) on delete cascade,
 user_id uuid not null references neon_auth."user"(id) on delete cascade,
 role text not null check(role in ('viewer','editor')),
 primary key(household_id,user_id)
);
create table public.assets (
 id uuid primary key default gen_random_uuid(),
 household_id uuid not null references public.households(id) on delete cascade,
 name text not null check(length(trim(name)) between 1 and 200),
 category text not null check(length(trim(category)) between 1 and 120),
 brand text, model text, purchased_on date, warranty_ends_on date, notes text,
 created_at timestamptz not null default now(),
 unique(household_id,id),
 check(warranty_ends_on is null or purchased_on is null or warranty_ends_on>=purchased_on)
);
create table public.insurance_policies (
 id uuid primary key default gen_random_uuid(),
 household_id uuid not null references public.households(id) on delete cascade,
 name text not null check(length(trim(name)) between 1 and 200),
 insurer text not null check(length(trim(insurer)) between 1 and 120),
 policy_number text, coverage_amount numeric(14,2) check(coverage_amount>=0),
 currency char(3) not null default 'INR', starts_on date, expires_on date,
 created_at timestamptz not null default now(),
 unique(household_id,id),
 check(expires_on is null or starts_on is null or expires_on>=starts_on)
);
create table public.home_services (
 id uuid primary key default gen_random_uuid(),
 household_id uuid not null references public.households(id) on delete cascade,
 asset_id uuid, name text not null check(length(trim(name)) between 1 and 200),
 kind text not null check(kind in ('amc','lpg','maintenance','other')),
 provider text, next_due_on date, interval_days int check(interval_days>0),
 created_at timestamptz not null default now(),
 unique(household_id,id),
 foreign key(household_id,asset_id) references public.assets(household_id,id) on delete cascade
);
create table public.reminders (
 id uuid primary key default gen_random_uuid(),
 household_id uuid not null references public.households(id) on delete cascade,
 asset_id uuid, policy_id uuid, service_id uuid,
 title text not null check(length(trim(title)) between 1 and 200),
 due_at timestamptz not null, completed_at timestamptz,
 created_at timestamptz not null default now(),
 check(num_nonnulls(asset_id,policy_id,service_id)<=1),
 foreign key(household_id,asset_id) references public.assets(household_id,id) on delete cascade,
 foreign key(household_id,policy_id) references public.insurance_policies(household_id,id) on delete cascade,
 foreign key(household_id,service_id) references public.home_services(household_id,id) on delete cascade
);
create index on public.households(owner_id);
create index on public.household_members(user_id);
create index on public.assets(household_id);
create index on public.insurance_policies(household_id);
create index on public.home_services(household_id);
create index on public.reminders(household_id,due_at) where completed_at is null;
create schema alongkeep_private;
revoke all on schema alongkeep_private from public;
grant usage on schema alongkeep_private to authenticated;
create function alongkeep_private.is_owner(h uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.households where id=h and owner_id=(select (auth.user_id())::uuid))
$$;
create function alongkeep_private.can_read(h uuid) returns boolean language sql stable security definer set search_path='' as $$
 select alongkeep_private.is_owner(h) or exists(select 1 from public.household_members where household_id=h and user_id=(select (auth.user_id())::uuid))
$$;
create function alongkeep_private.can_edit(h uuid) returns boolean language sql stable security definer set search_path='' as $$
 select alongkeep_private.is_owner(h) or exists(select 1 from public.household_members where household_id=h and user_id=(select (auth.user_id())::uuid) and role='editor')
$$;
revoke all on function alongkeep_private.is_owner(uuid),alongkeep_private.can_read(uuid),alongkeep_private.can_edit(uuid) from public;
grant execute on function alongkeep_private.is_owner(uuid),alongkeep_private.can_read(uuid),alongkeep_private.can_edit(uuid) to authenticated;
alter table public.households enable row level security;
alter table public.household_members enable row level security;
create policy household_read on public.households for select to authenticated using(alongkeep_private.can_read(id));
create policy household_insert on public.households for insert to authenticated with check(owner_id=(select (auth.user_id())::uuid));
create policy household_update on public.households for update to authenticated using(alongkeep_private.is_owner(id)) with check(owner_id=(select (auth.user_id())::uuid));
create policy household_delete on public.households for delete to authenticated using(alongkeep_private.is_owner(id));
create policy member_read on public.household_members for select to authenticated using(alongkeep_private.is_owner(household_id) or user_id=(select (auth.user_id())::uuid));
create policy member_delete on public.household_members for delete to authenticated using(alongkeep_private.is_owner(household_id) or user_id=(select (auth.user_id())::uuid));
-- Membership creation is intentionally disabled until a secure invitation flow exists.
do $$
declare t text;
begin
 foreach t in array array['assets','insurance_policies','home_services','reminders'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('create policy household_read on public.%I for select to authenticated using(alongkeep_private.can_read(household_id))',t);
  execute format('create policy household_insert on public.%I for insert to authenticated with check(alongkeep_private.can_edit(household_id))',t);
  execute format('create policy household_update on public.%I for update to authenticated using(alongkeep_private.can_edit(household_id)) with check(alongkeep_private.can_edit(household_id))',t);
  execute format('create policy household_delete on public.%I for delete to authenticated using(alongkeep_private.can_edit(household_id))',t);
 end loop;
end;
$$;
revoke all on public.households,public.household_members,public.assets,public.insurance_policies,public.home_services,public.reminders from public,authenticated;
grant select,delete on public.households to authenticated;
grant insert(name),update(name) on public.households to authenticated;
grant select,delete on public.household_members to authenticated;
grant select,delete on public.assets,public.insurance_policies,public.home_services,public.reminders to authenticated;
grant insert(household_id,name,category,brand,model,purchased_on,warranty_ends_on,notes),update(name,category,brand,model,purchased_on,warranty_ends_on,notes) on public.assets to authenticated;
grant insert(household_id,name,insurer,policy_number,coverage_amount,currency,starts_on,expires_on),update(name,insurer,policy_number,coverage_amount,currency,starts_on,expires_on) on public.insurance_policies to authenticated;
grant insert(household_id,asset_id,name,kind,provider,next_due_on,interval_days),update(asset_id,name,kind,provider,next_due_on,interval_days) on public.home_services to authenticated;
grant insert(household_id,asset_id,policy_id,service_id,title,due_at,completed_at),update(asset_id,policy_id,service_id,title,due_at,completed_at) on public.reminders to authenticated;
commit;
