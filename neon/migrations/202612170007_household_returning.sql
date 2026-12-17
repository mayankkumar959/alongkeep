-- INSERT ... RETURNING evaluates SELECT RLS against the new tuple.
-- The owner check must use that tuple directly, not a helper that re-queries it.
begin;
alter policy household_read on public.households
 using (owner_id = (select (auth.user_id())::uuid) or alongkeep_private.can_read(id));
commit;
