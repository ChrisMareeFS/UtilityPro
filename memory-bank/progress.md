# Progress

## Status
M1 scaffold is built and checked. Waiting on a Firebase project before sign-in can be wired.

## Milestones
- [x] M1 Scaffold
- [ ] M2 Data and tariff engine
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
- No Firebase project for this app yet. Do not reuse the Farmspace `google-services.json` files.
- No `/legacy` source yet (needed for M2 seed data).
- This Windows DNS setup needs `DNS_SERVERS` in `api/.env` for Atlas SRV lookups.
