-- Per-account quota for optional AI extraction. No document content is stored here.
begin;
create table alongkeep_private.scan_usage (
 user_id uuid not null references neon_auth."user"(id) on delete cascade,
 day_utc date not null,
 used integer not null check(used between 1 and 5),
 primary key(user_id,day_utc)
);
revoke all on alongkeep_private.scan_usage from public,authenticated;
alter table alongkeep_private.scan_usage enable row level security;
create function public.consume_scan_quota() returns boolean
 language plpgsql security definer set search_path='' as $$
 declare u uuid := (auth.user_id())::uuid; d date := (now() at time zone 'UTC')::date; n integer;
 begin
 if u is null then return false; end if;
 insert into alongkeep_private.scan_usage as scan_row(user_id,day_utc,used) values(u,d,1)
 on conflict(user_id,day_utc) do update set used=scan_row.used+1 where scan_row.used<5
 returning scan_row.used into n;
 return n is not null;
 end;
 $$;
revoke all on function public.consume_scan_quota() from public;
grant execute on function public.consume_scan_quota() to authenticated;
commit;
