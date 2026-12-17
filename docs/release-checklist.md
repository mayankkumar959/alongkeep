# Release verification checklist

Use a disposable Supabase project and synthetic records only. Do not mark checks complete until executed.

- [ ] Install dependencies, commit lockfile, run npm test, npm run typecheck, npm run build.
- [ ] Run migrations 001–006 from scratch; test with separate verified test users.
- [ ] Verify viewer cannot insert/update/delete shared records, editor can edit shared records only, and neither can list/download owner papers or read insurance.
- [ ] Test invitation replay, expiry, revocation, wrong email, role change, concurrent acceptance and member removal.
- [ ] Verify account/home switching, failed network requests and sign-out never reveal previously loaded data; check browser back and refresh.
- [ ] Test direct API calls, scan quota, consent, redacted sample documents and global budget protections.
- [ ] Test mobile layout, keyboard navigation, calendar import and app installation on Android/iOS.
- [ ] Verify authenticated responses and sensitive documents are never cached by a service worker.
- [ ] Review upstream licensing/permission before public release.
- [ ] Configure monitoring, data deletion, backup/restore and privacy disclosures.

- [ ] Test push subscription, cron authorization, daily claim deduplication and device cleanup across accounts.
- [ ] Test mobile navigation, record draft preservation after scan, and owner-only papers navigation.

- [ ] Test password reset, recovery links, confirmation email, password change and invalid/expired links.

- [ ] Test service visit role permissions, concurrent visits, earlier dates, next due calculation and parent cascade.
