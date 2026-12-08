# Active context

## Current focus
M1 scaffold is in the working tree. Firebase for this product is still missing, so sign-in is a placeholder.

## Recent changes
- 8 Dec 2026: Flutter shell and Express API scaffolded. Atlas `uap_dev` connects when `DNS_SERVERS` is set. API tests and Flutter widget tests pass. `flutter analyze` is clean.
- Package and bundle id: `za.co.fantoflame.utilityauditpro`.
- Assistant name constant: `kAssistantName` in `app/lib/config/app_config.dart`, and `ASSISTANT_NAME` in the API config (default "Utility Audit AI").
- GitHub: `ChrisMareeFS/UtilityPro` on `main`. This repo pushes as ChrisMareeFS via the local credential helper. The global `gh` account stays ChrisAFN.

## Next steps
- Firebase service account JSON, project ID, email-link and anonymous sign-in, then `flutterfire configure`.
- M2 after go-ahead: models, seed data (needs `/legacy`), tariff engine and tests.
