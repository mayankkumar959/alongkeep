-- Provision this restricted role only in the intended isolated Neon database.
-- Administrator must set a generated password securely, not in this script or Git.
-- Run under the app schema owner. The runtime connection role must not be neon_superuser.
create role alongkeep_push_scheduler nologin noinherit nocreatedb nocreaterole nobypassrls;
grant connect on database alongkeep to alongkeep_push_scheduler;
grant usage on schema public to alongkeep_push_scheduler;
grant execute on function public.claim_due_push_devices(integer),public.remove_expired_push_device(uuid,text) to alongkeep_push_scheduler;
-- Verify no application table grants before enabling LOGIN and setting the password.
