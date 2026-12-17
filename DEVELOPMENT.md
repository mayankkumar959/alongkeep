# AlongKeep — Neon development migration

Current setup: see [Neon migration](docs/neon-migration.md). Configure Neon Auth and Data API using .env.example and run npm install and npm run check. The original Supabase instructions below are historical reference only, not current runtime configuration. The document vault and push scheduler are temporarily disabled while their Neon authorization is integrated. Verify actual auth and password recovery before using real records.

# AlongKeep development branch

The original clickable prototype remains unchanged in index.html. This branch adds a separate Next.js development MVP, not a replacement for the 39 original screens. Upstream: https://github.com/faizkhanindian676-ai/alongkeep-prototype (baseline ff8c4c8). Upstream has no visible license; obtain author permission for further distribution and retain attribution.

## Start
1. Use Node 22 or newer. Run npm install.
2. Create a fresh Supabase development project and apply all SQL files in supabase/migrations in filename order in its SQL editor. Review and test RLS in a disposable project first.
3. Copy .env.example to .env.local and set the public project URL and publishable key. Never add a secret/service-role key. Configure email auth and redirect URL http://localhost:3000 in Supabase.
4. Run npm run dev, then open http://localhost:3000.
5. Run npm test, npm run typecheck and npm run build.

## Included
Email/password signup and sign-in, sign-out, household creation, asset/warranty, insurance and service create/read/update/delete, and dashboard date-based due status. Data operations use Supabase with RLS; SQL defines owner/editor/viewer roles, with verified-email invitation RPCs in migration 004.

## Not done / testing
No database is connected or provisioned by this commit. No production deployment, SMS OTP, verified live OCR, push/WhatsApp notifications or full design migration. The old PWA service worker is not registered by the new Next app. The migration, full build and authenticated end-to-end flow must be tested before real data is entered. Use two unrelated test users to verify cross-household reads and writes are denied, and test owner/editor/viewer separately. Review health/insurance sharing privacy before enabling invitations. No dependency lockfile yet; generate and commit it during the first verified install.

## Document vault
Private Supabase Storage upload, listing, authenticated download and deletion for PDF/JPEG/PNG/WebP (10 MB limit). Client validates signatures and file type, but this is not malware scanning. Test with two unrelated accounts and confirm cross-household list, download, upload and delete are blocked. Migration 004 makes all papers and insurance records owner-only. Delete files through the Storage API before removing a household/account; the database trigger prevents household deletion while files remain. Full account deletion workflow is not yet implemented. No private files or credentials belong in Git.

## Reminder center
Manual reminders use the existing reminders table: add, edit, complete, reopen and delete, with local-time input converted to a UTC timestamp. Reminder lists are paginated. Manual reminders appear on the dashboard; optional daily push infrastructure is described below. No live scheduler is configured. Test with separate households and time zones before release.

## Record management UI
Home summary and record management live in separate components. Record lists support local search, expiry-status filtering and name/date sorting. They operate on loaded rows only; server-side record pagination and full dataset counts are pending.

## Optional AI extraction
Disabled by default. Configure ENABLE_AI_SCAN=true, a server-only GEMINI_API_KEY and a supported Gemini model in GEMINI_SCAN_MODEL after reviewing provider data terms, billing limits and privacy. The endpoint verifies Supabase user tokens, caps raw bodies at 3 MB, validates format, and consumes an atomic five-request-per-user UTC daily quota. Configure additional deployment-level rate and global spending limits before public access. Only redacted non-sensitive sample documents may be used; no real medical or personal records. Data is sent to Gemini only after explicit user consent, never automatically. Results are normalized and populate an editable draft, not automatically written to the database. Live provider calls, model compatibility, migration and end-to-end flows remain untested. API reference: https://ai.google.dev/api/generate-content .

## Calendar export
Open reminders can be exported as individual RFC-style .ics events with UTC timestamps and a suggested 15-minute alert. Calendar applications control import and alert behavior. Export does not automatically synchronize edits/deletions or deliver a notification itself; import intentionally requires user action. Calendar export is local and does not send the reminder to a third party. Test imports on Android, iOS and desktop before release.

## Family sharing
Owners explicitly consent to sharing general records and generate a one-time 48-hour code, bound to a verified email. Only hashes are stored; send codes privately, not through Git or logs. The recipient signs in and enters the code manually. Owners can revoke pending invites, change viewer/editor roles and remove members. Insurance and documents stay owner-only; policy-linked reminders are also restricted. General reminders are shared, so never put sensitive information there. Invitations are not automatically emailed. Test expired, revoked, replayed and wrong-email codes, role changes, concurrent acceptance and cross-household data access on a disposable database. Do not enable production sharing until these tests pass.

## Installable app foundation and session isolation
The new Next app exposes a manifest and copies the existing prototype icons into its public assets. Installation behavior must be tested on mobile. No offline cache is enabled; the optional push-only service worker does not intercept requests, deliberately avoiding caching private household records. The original static prototype service worker remains untouched. Loaded records and access state are keyed to the active account and household to reduce stale rendering; this requires browser integration tests. Follow docs/release-checklist.md before release.

## Daily push foundation
Migration 005 adds opt-in device subscriptions and a service-role-only atomic daily claim. The push-only service worker has no fetch handler or caching. Configure VAPID keys (npx web-push generate-vapid-keys), contact subject, service-role key and a random 32+ character CRON_SECRET as server secrets; only the public VAPID key belongs in NEXT_PUBLIC variables. ENABLE_PUSH remains false until tested. Configure a trusted scheduler to call GET /api/cron/push with Authorization: Bearer CRON_SECRET; repeat for batches of 20. No scheduler is provisioned. Owner-only dates within seven days and reminders near the current time qualify for one generic notification per UTC day per device. This is a daily summary, not exact-time delivery. Claims occur before sending; failures are not retried that day (avoid duplicate alerts), expired endpoints are removed. Verify provider endpoints, push permissions, sign-out cleanup, device registration across accounts and cron security with test accounts. Never commit keys. Exact-time reminders, retries and push delivery testing remain pending. Old prototype service worker remains untouched; deploy new app to a separate origin if the old worker is installed.

## App navigation
Home, Things, Reminders, Papers and Settings are separated into mobile-friendly views using the prototype color palette and existing icons. Papers remain owner-only; scan review opens an editable Things draft. This is an initial navigation/UI integration, not a pixel-perfect port of all 39 original screens. Browser testing remains required.

## Detail screens and dashboard
Home now uses real due-date cards and a later-date agenda rather than sample counts. Record details support purchase date, model and shared notes, owner-only policy number/coverage/start date, and service interval. Data is saved via existing RLS policies; service intervals are stored but do not auto-advance. Review the original visual prototype against the working UI on real devices. The original 39-screen flow is not yet fully ported.

## Account recovery
Password reset email request, recovery-link handling and authenticated password change are included. Allow the exact redirect URL /?recovery=1 for each approved environment in Supabase Auth and configure email delivery. Test expired/reused links, valid reset, signed-in password changes and invalid links. Auth email delivery and recovery flow have not been tested live. Run npm run check after installation for tests, typecheck and build.

## Build and session review
GitHub Actions checks unit tests, TypeScript and production build on development/main pushes and pull requests; check the Actions run result rather than assuming it passed. The direct connector review corrected a migration delimiter, normalized a PostgREST thenable for error handling, and added guards for stale record mutations and foreground refresh. Verify switching accounts or homes during requests and revoked member access in browser tests. Local dependency installation and live database validation are still required.

## Maintenance and LPG history
Migration 006 adds shared service/refill history with optional cost and notes. The authorized RPC atomically writes a visit and, if an interval exists, updates the next due date based on the latest logged date. Older entries do not move a newer schedule backward. Dates use India calendar time. History is append-only in this MVP; deleting its parent removes history. Live database and concurrency tests are pending.

## Disposable database smoke checks
CI applies migrations to PostgreSQL 16 with minimal auth/storage schema shims, then checks owner/viewer/outsider isolation, service history and scan quota. The shim is not a real Supabase instance and cannot verify Auth, Storage HTTP APIs, PostgREST, provider integrations or production security. Never apply tests/sql/fixture.sql to a real project. A full disposable Supabase environment remains necessary before release.

Neon private vault code now uses authenticated server routes; see docs/neon-migration.md. The old Supabase storage instructions are obsolete.
