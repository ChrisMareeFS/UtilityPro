# Active context

## Current focus
M2 is built: models, seed data and the tariff engine. The seed is loaded into `uap_dev`.

## Recent changes
- 8 Dec 2026: Flutter shell and Express API scaffolded. Atlas `uap_dev` connects when `DNS_SERVERS` is set. API tests and Flutter widget tests pass. `flutter analyze` is clean.
- Package and bundle id: `za.co.fantoflame.utilityauditpro`.
- Assistant name constant: `kAssistantName` in `app/lib/config/app_config.dart`, and `ASSISTANT_NAME` in the API config (default "Utility Audit AI").
- GitHub: `ChrisMareeFS/UtilityPro` on `main`. This repo pushes as ChrisMareeFS via the local credential helper. The global `gh` account stays ChrisAFN.

## Next steps
- Firebase CLI is logged in as africatesting123@gmail.com. Project `utility-pro-3ec7b` has Android, iOS and web apps registered. Config is in `app/lib/firebase_options.dart` (not committed yet). Service account stays in git-ignored `api/secrets/`.
- Console sign-in confirmed 8 Dec 2026: Email/Password with email link (passwordless), Anonymous, and Google. Product sign-in is the email link. Google is extra.
- 9 Dec 2026: extracted `utility-audit-pro-source.zip` to `legacy/` and `utility-audit-pro-ai-context-sources 2.zip` to `docs/reference/utility-audit-pro-ai-context/`. No secrets in either archive. Not committed yet.
- Old behaviour to not copy: signing in counted as subscribed (QA 6.10), and one owner account skipped trial limits (QA 5A.7).
- 9 Dec 2026: M2 seeded 8 tariffs, 58 bylaws, 23 contacts and 8 metro settings. Engine tests cover every metro. Tshwane and Johannesburg rates remain unchecked. Next is M3 only after go-ahead.
