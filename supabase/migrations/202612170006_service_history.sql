-- Transactional maintenance / LPG refill history and next due date.
begin;
create table public.service_visits (
 id uuid primary key default gen_random_uuid(),
 household_id uuid not null references public.households(id) on delete cascade,
 service_id uuid not null,
 performed_on date not null,
 cost numeric(12,2) check(cost>=0),
 notes text check(length(notes)<=500),
 created_at timestamptz not null default now(),
 foreign key(household_id,service_id) references public.home_services(household_id,id) on delete cascade
);
create index service_visits_lookup on public.service_visits(household_id,service_id,performed_on desc);
alter table public.service_visits enable row level security;
revoke all on public.service_visits from public,anon,authenticated;
grant select on public.service_visits to authenticated;
create policy visit_read on public.service_visits for select to authenticated using(alongkeep_private.can_read(household_id));
create function public.record_service_visit(p_home uuid,p_service uuid,p_date date,p_cost numeric default null,p_notes text default null)
returns public.home_services language plpgsql security definer set search_path='' as $$
declare item public.home_services%rowtype; latest date;
begin
 if not alongkeep_private.can_edit(p_home) then raise exception 'Editor or owner access required'; end if;
 if p_date is null or p_date < date '1900-01-01' or p_date > (now() at time zone 'Asia/Kolkata')::date then raise exception 'Invalid service date'; end if;
 if p_cost is not null and (p_cost<0 or p_cost>9999999999.99 or p_cost<>round(p_cost,2)) then raise exception 'Invalid cost'; end if;
 if length(p_notes)>500 then raise exception 'Notes are too long'; end if;
 select * into item from public.home_services where id=p_service and household_id=p_home for update;
 if not found then raise exception 'Service not found'; end if;
 if not alongkeep_private.can_edit(p_home) then raise exception 'Editor or owner access required'; end if;
 select max(performed_on) into latest from public.service_visits where service_id=p_service and household_id=p_home;
 insert into public.service_visits(household_id,service_id,performed_on,cost,notes) values(p_home,p_service,p_date,p_cost,nullif(trim(p_notes),''));
 if item.interval_days is not null and (latest is null or p_date>=latest) then
  if item.interval_days>36500 then raise exception 'Service interval exceeds supported limit'; end if;
  update public.home_services set next_due_on=p_date+item.interval_days where id=p_service and household_id=p_home returning * into item;
 end if;
 return item;
end;
$$;
revoke all on function public.record_service_visit(uuid,uuid,date,numeric,text) from public,anon;
grant execute on function public.record_service_visit(uuid,uuid,date,numeric,text) to authenticated;
commit;
