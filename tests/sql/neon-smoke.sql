-- Run only after fixture and all migrations on a disposable database.
\set ON_ERROR_STOP on
begin;
insert into neon_auth."user"(id,email,"emailVerified") values
 ('10000000-0000-4000-8000-000000000001','owner@example.test',true),
 ('10000000-0000-4000-8000-000000000002','viewer@example.test',true),
 ('10000000-0000-4000-8000-000000000003','outsider@example.test',true);
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
insert into public.households(name) values('Test home');
select id as home from public.households where name='Test home' \gset
insert into public.assets(household_id,name,category,warranty_ends_on) values(:'home','Test fridge','Appliance',current_date+2);
insert into public.insurance_policies(household_id,name,insurer) values(:'home','Private policy','Test insurer');
insert into public.home_services(household_id,name,kind,interval_days) values(:'home','Test LPG','lpg',30);
select id as svc from public.home_services where name='Test LPG' \gset
select public.create_household_invite(:'home','viewer@example.test','viewer') as invite \gset
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true);
select public.accept_household_invite(:'invite');
do $$ begin
 if (select count(*) from public.assets)<>1 then raise exception 'Viewer cannot see asset'; end if;
 if (select count(*) from public.insurance_policies)<>0 then raise exception 'Viewer can see private insurance'; end if;
 begin
  insert into public.assets(household_id,name,category) select id,'Forbidden','Test' from public.households;
  raise exception 'Viewer insert unexpectedly succeeded';
 exception when insufficient_privilege then null;
 end;
end; $$;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
do $$ begin
 if (select count(*) from public.households)<>0 or (select count(*) from public.assets)<>0 then raise exception 'Cross-household leak'; end if;
end; $$;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select public.record_service_visit(:'home',:'svc',current_date-1,500,'test');
select public.record_service_visit(:'home',:'svc',current_date-2,400,'older');
do $$ begin
 if (select count(*) from public.service_visits)<>2 then raise exception 'Service history mismatch'; end if;
 if (select next_due_on from public.home_services where name='Test LPG')<>current_date+29 then raise exception 'Next due date mismatch'; end if;
 for i in 1..5 loop
  if not public.consume_scan_quota() then raise exception 'Quota denied too early'; end if;
 end loop;
 if public.consume_scan_quota() then raise exception 'Quota exceeded'; end if;
end; $$;
reset role;
do $$ begin
 if has_table_privilege('anonymous','public.households','SELECT') or has_table_privilege('anonymous','public.assets','SELECT') then raise exception 'Anonymous table grants'; end if;
 if has_function_privilege('anonymous','public.consume_scan_quota()','EXECUTE') or has_function_privilege('authenticated','public.claim_due_push_devices(integer)','EXECUTE') then raise exception 'Unsafe function grants'; end if;
end; $$;
rollback;
