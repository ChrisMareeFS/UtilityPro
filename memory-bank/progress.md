# Progress

## Status
M2 is done. Models, seed data and the tariff engine are in place, and `uap_dev` has been seeded. M3 has not started.

## Milestones
- [x] M1 Scaffold
- [x] M2 Data and tariff engine
- [ ] M3 Upload and extraction
- [ ] M4 Audit and chat
- [ ] M5 Outputs
- [ ] M6 Public side
- [ ] M7 Payments
- [ ] M8 Follow-through
- [ ] M9 Account and admin
- [ ] M10 Hardening

## What M1 includes
- Flutter shell: go_router, Provider, navy/green/gold theme, placeholder routes, widget tests.
- Express API: zod config, Mongo connection, Firebase token and admin-claim checks, Sentry init, `/health`, `/api/config`, `/api/me`, `/api/admin/ping`.
- API tests for the unconfigured process. Live `/health` confirmed `mongo: connected` against Atlas `uap_dev`.

## Known issues / blockers
- Firebase Admin is configured, the Flutter apps are registered, and email-link plus anonymous sign-in are enabled.
- Tshwane rates reduction is still unchecked: the old code says R150 000 (verified on a Feb 2025 statement) and the build brief says that is likely R250 000. Johannesburg residential exemption is R200 000 in the old code and should be confirmed as R300 000 against the 2026/27 policy. Neither is marked checked.
- This Windows DNS setup needs `DNS_SERVERS` in `api/.env` for Atlas SRV lookups.
