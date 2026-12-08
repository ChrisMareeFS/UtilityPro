# Utility Audit Pro

Rebuild of [utilityauditpro.org](https://utilityauditpro.org) for Fan to Flame Web Solutions. The brief is `docs/BRIEF.md`. Open decisions are in `docs/DECISIONS.md`.

The app helps a ratepayer check a municipal statement against official tariffs and bylaws. Utility Audit AI works only for the ratepayer. It is not part of any municipality.

## Layout

- `app` is the Flutter app for iOS, Android, web, and the admin section.
- `api` is the Node.js REST API.
- `docs` holds the brief and the decisions log.

## Requirements

- Node.js 24 or newer
- Flutter stable (this machine uses the SDK at `C:\src\flutter`)
- A MongoDB database. Development uses the `uap_dev` database on the Atlas cluster.

## API

```powershell
cd api
copy .env.example .env
npm install
npm test
npm run dev
```

`npm run dev` loads `api/.env` and listens on port 3000.

Rebuild the tariff seed from the legacy files, then load it into MongoDB:

```powershell
npm run build:seed
npm run seed
```

On some Windows networks Node cannot resolve Atlas SRV records. If `/health` reports `mongo: error` with `querySrv ECONNREFUSED`, set `DNS_SERVERS=8.8.8.8,1.1.1.1` in `api/.env`.

- `GET /health` shows whether MongoDB, Firebase Admin and Sentry are configured. It does not require a sign-in token, so a process monitor can call it.
- `GET /api/config` returns the assistant name, the annual price and the escalation wait. These values are public.
- `GET /api/me` requires `Authorization: Bearer <Firebase ID token>`.
- `GET /api/admin/ping` also requires the Firebase custom claim `admin: true`.

Set that claim, once a service account is in place, with a Firebase uid (never an email address):

```powershell
node src/scripts/set-admin-claim.js <firebaseUid>
```

The user must sign in again before the claim is included in new tokens.

## Flutter

```powershell
cd app
flutter pub get
flutter test
flutter run -d chrome
```

The Android package and the iOS bundle id are `za.co.fantoflame.utilityauditpro`.

Sentry stays off unless you pass a DSN at build time. The DSN is a public client key, not a server secret:

```powershell
flutter run -d chrome --dart-define=SENTRY_DSN=https://example.ingest.sentry.io/0 --dart-define=SENTRY_RELEASE=dev
```

Purchase buttons are hidden on iOS and Android until decision D2 is signed off. On the web, the button is visible and disabled because PayFast is not built yet.

## Secrets

`api/.env` and the Firebase service account JSON stay out of git. AI, PayFast, Spaces and email keys belong only in the API environment.

There is no Firebase project for this app yet. The API starts without it and reports `firebase: not_configured`. Do not reuse a service account from another product.

## Deploy

Deploys are manual, to a DigitalOcean Droplet, with separate staging and production. The scripts for that are part of a later milestone. The intended shape:

1. Build the API on the Droplet with `npm ci` and run it under PM2: `npm start`.
2. Build Flutter web with `flutter build web` and let Nginx serve `app/build/web`.
3. Proxy `api.utilityauditpro.org` to the API port. Serve the site on `utilityauditpro.org`. Use Let's Encrypt for both. Staging uses a `staging.` host and the `uap_staging` database.
4. Set `SENTRY_RELEASE` on the API, and the same value as `--dart-define=SENTRY_RELEASE=...` for the Flutter build, to the git SHA you deployed.
5. Add the Droplet IP to the Atlas network access list before the API can reach the database.

Use the PayFast sandbox whenever `NODE_ENV` is `staging`.
