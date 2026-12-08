# Decisions log

Open items are not guessed in code. Each lives behind a config value, flag or TODO until signed off.

## Open (client sign-off needed)

| # | Decision | Current assumption / placeholder | Where it lives in code |
|---|---|---|---|
| D1 | Platforms | iOS, Android and web | n/a |
| D2 | In-app purchase on iOS/Android, or web-only purchase | Purchase buttons hidden on mobile builds | Flutter config flag `enableMobilePurchase` (M7) |
| D3 | Subscription price | R99 per year | API config `SUBSCRIPTION_PRICE_ZAR` (M7) |
| D4 | Assistant name | "Utility Audit AI" | One constant in API and app config (M1) |
| D5 | Logo and corporate identity | Navy, green and gold placeholder palette | `app/lib/theme/app_theme.dart` (M1) |
| D6 | Tshwane residential rates reduction | Old app R150 000, likely R250 000; unchecked until verified | Tariff seed data, `lastCheckedAt` null (M2) |
| D7 | Johannesburg residential exemption | Old app R200 000, should be R300 000; unchecked until verified | Tariff seed data, `lastCheckedAt` null (M2) |
| D8 | Days before escalation is offered | 30 | API config / admin setting (M8) |
| D9 | API and web domains | Proposed `api.utilityauditpro.org`, `utilityauditpro.org`, `staging.` variants | Env config, Nginx (M10) |

## Pending inputs

- MongoDB: received (Atlas), stored in git-ignored `api/.env`. Confirmed connecting to `uap_dev` on 8 Dec 2026.
- Firebase project and service account details: still to be supplied. The API starts without them and reports `firebase: not_configured`.
- Legacy Lovable source for `/legacy`: not yet in the workspace. Needed for M2 seed data.
- Sample municipal bills for the eval harness: Ben and Johan to supply. Needed for M3.

## Made

| Date | Decision | Reason |
|---|---|---|
| 8 Dec 2026 | Brief saved to `docs/BRIEF.md`; work proceeds milestone by milestone with go-ahead between each | Brief section 14 |
| 8 Dec 2026 | One Firebase project shared by staging and production | Client choice. Staging and prod data are separated by API environment and MongoDB database, not by Firebase project. Test users and admin claims will exist in the same user pool as real users. |
| 8 Dec 2026 | iOS bundle ID and Android package name: `za.co.fantoflame.utilityauditpro` | Client choice |
| 8 Dec 2026 | Repo stays in the OneDrive project folder, under git on `main` | Client choice. Risk: OneDrive may lock `node_modules`/build files; pause sync or exclude those folders if builds fail. |
| 8 Dec 2026 | Flutter stable installed at `C:\src\flutter`. `flutter doctor` reports 3.50.2 after the licence step | Needed for M1 |
| 8 Dec 2026 | `GET /health` and `GET /api/config` do not require a Firebase token. Every other `/api` route does | A process monitor cannot send a user token. `/api/config` only returns the assistant name, price and escalation wait |
| 8 Dec 2026 | Optional `DNS_SERVERS` for Atlas SRV lookups | Node on this Windows network returns `querySrv ECONNREFUSED` with the default DNS. Public DNS connects. Not required on networks where SRV lookups already work |
| 8 Dec 2026 | Database is MongoDB Atlas (cluster `utilitypro1`), not DigitalOcean managed MongoDB as in the brief | Client supplied Atlas credentials. Mongoose usage is identical. Separate databases per environment via `MONGODB_DB` (e.g. `uap_dev`, `uap_staging`, `uap_production`). Atlas network access list must allow the Droplet IP before deploy. |
| 8 Dec 2026 | GitHub repo: `ChrisMareeFS/UtilityPro` | Client supplied |
