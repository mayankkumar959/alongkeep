-- Disposable CI shim for Neon managed identity and the Data API's roles.
-- Do not apply on a real Neon database.
create role anonymous nologin;
create role authenticated nologin;
create schema auth;
create schema neon_auth;
create table neon_auth."user"(id uuid primary key,email text not null,"emailVerified" boolean not null default false);
create function auth.user_id() returns text language sql stable as $$
 select nullif(current_setting('request.jwt.claim.sub',true),'')
$$;
grant usage on schema auth to authenticated,anonymous;
