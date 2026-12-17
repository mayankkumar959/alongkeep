# Neon migration (development)

A new isolated Free-plan Neon project alongkeep-development was provisioned in Singapore, database alongkeep, branch development. Managed Better Auth and the Data API are enabled. The five SQL scripts under neon/migrations were applied together in one transaction (92 statements). The Data API exposes public only, with broad default grants disabled. Ten app tables have RLS enabled, and no public SELECT grants. A private alongkeep-documents bucket exists.

Original Supabase migrations are retained, not to be run on Neon. Managed identity references neon_auth."user"; auth.user_id() is cast to UUID. Private insurance is owner-only. The cron RPC is not granted to authenticated. Family invites require verified recipient email. The app runtime migration and actual authenticated cross-account tests must pass before release. Do not use real private records before that. No credentials belong in Git. Upstream permission is needed before public distribution.
