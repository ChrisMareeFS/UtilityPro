# System patterns

- Monorepo: `/app` (Flutter incl. admin), `/api` (Express, ESM JS), `/docs`, `/legacy` (read-only).
- Flutter web uses path URLs (`usePathUrlStrategy`), so routes are `/pricing` rather than `/#/pricing`.
- API verifies Firebase ID token on every request (firebase-admin); roles via custom claims (`admin`).
- Deterministic tariff engine in `api/src/tariffs`; AI only explains engine output.
- Tariffs/bylaws/contacts/metroSettings are versioned Mongo data with source + lastCheckedAt.
- Chat: messages are individual append-only docs; assistant reply streamed via SSE, saved once on completion.
- Files: private DO Spaces bucket, short-lived presigned URLs only.
- AI calls only server-side; providers/models from env; every call logged to `aiUsage`; per-user monthly cap.
- Missing data -> explicit "not available yet" state + admin flag; never filled by AI.
