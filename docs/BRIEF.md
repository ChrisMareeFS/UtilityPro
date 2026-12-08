# Utility Audit Pro: build brief for Cursor

You are the lead engineer on a full rebuild of Utility Audit Pro for Fan to Flame Web Solutions (Pretoria). The client is Ben and Johan. Read this whole brief before writing any code, then follow section 14, "How to work".

## 1. What the app is

Utility Audit Pro (utilityauditpro.org) helps South African ratepayers stop paying for municipal billing errors. A user uploads a municipal statement (PDF or photo). The app reads it, checks every charge against the metro's current tariffs, rates policy and bylaws, explains what is wrong, and drafts the dispute.

The current version was built in Lovable (TanStack Start, React, Supabase). We are not continuing on it. This is a rebuild on Fan to Flame's own stack. Treat the old app as a reference for content and behaviour only, never for architecture.

**Independence rule (non-negotiable).** The AI is the app's own independent assistant and works only for the ratepayer. No municipal staff or municipal systems are part of this product, and nothing in the UI, copy or AI replies may suggest otherwise. There is no API access to any municipality. Say the assistant is "built on the latest official tariffs and bylaws", never "trained on" them. The assistant is called **Utility Audit AI** (it replaces the old "AI Municipal Official"). The name still needs client sign-off, so keep it in one config constant.

**Coverage:** the 8 metros only: City of Tshwane, City of Johannesburg, Ekurhuleni, City of Cape Town, eThekwini, Nelson Mandela Bay, Buffalo City, Mangaung. Services audited: electricity, water, sanitation, property rates. English only.

**Out of scope (do not build or scaffold):** business tier, other municipalities, Eskom-direct customers, other languages.

## 2. Stack (fixed)

| Layer | Choice |
|---|---|
| Client | Flutter, one codebase for iOS, Android and web. State management: Provider. Routing: go_router (real URLs on web). |
| API | Node.js (current LTS), JavaScript with ES modules (not TypeScript), Express, REST with JSON. Request validation with zod. |
| Database | MongoDB (DigitalOcean managed) via Mongoose. |
| Files | DigitalOcean Spaces (S3-compatible, use @aws-sdk/client-s3). Private bucket, presigned URLs only. |
| Auth | Firebase Auth. The API verifies the Firebase ID token on every request with firebase-admin. Roles via custom claims. |
| Push | Firebase Cloud Messaging. |
| Payments | PayFast recurring billing on web. App stores: see section 8. |
| Errors | Sentry in Flutter (sentry_flutter) and in the API (@sentry/node). |
| Email | Transactional email via Resend. |
| AI | Called only from the API, never from the client. Chat: OpenAI (GPT-6 Sol proposed). Bill and meter-photo reading: Google Gemini 3.8 Flash. Providers and model names come from env config, never hardcoded. |
| Hosting | DigitalOcean Droplet with Nginx reverse proxy, PM2 and Let's Encrypt. The Flutter web build is served by the same Nginx. Separate staging and production. Deploys are manual. |
| Source control | GitHub. |

No secrets in the Flutter app. AI, PayFast, Spaces and email keys live only in the API environment.

## 3. Repo layout

```
/app          Flutter app (mobile, web, and the admin section)
/api          Node REST API
  /src/routes
  /src/services
  /src/models
  /src/tariffs    deterministic tariff engine
  /src/ai         prompts, schemas, provider clients
  /src/jobs       scheduled jobs (reminders)
  /seed           tariff, bylaw and contact seed data (JSON)
  /eval           bill extraction evaluation harness
/legacy       Old Lovable source, if provided (read-only reference)
/docs         BRIEF.md (this file), DECISIONS.md
```

## 4. Architecture rules

1. **The AI never does the arithmetic.** A deterministic tariff engine in /api/src/tariffs computes expected charges: block (stepped) tariffs, fixed charges, pro-rating by days in the billing period, rates on valuation less the rebate or exemption, and VAT. The AI receives the engine's results and explains them. Every Rand figure the user sees comes from code.
2. **Tariffs are data, not code.** Stored in MongoDB per metro per financial year, versioned, each with source document, source URL, effective date and "last checked" date. Admin can edit them. The municipal financial year runs 1 July to 30 June, and a new version is loaded each 1 July.
3. **Chat is append-only.** Each message is its own document, written once. The assistant reply streams to the client (SSE) and is saved once on completion. Never delete and rewrite a conversation. This was a data-loss bug in the old app.
4. **Store everything the bill says.** Keep the original file, the full raw text and the complete structured extraction (section 6). Dispute tracking, meter comparison and meter-swap detection all depend on it.
5. **Entitlement comes from payment only.** Being signed in does not mean subscribed (the old app got this wrong). One server-side entitlement record per user, changed only by verified payment events or an admin action.
6. **No hardcoded people.** The old app skipped trial limits for one hardcoded email address. Use an `admin` custom claim instead.
7. **Never invent facts.** If a tariff, bylaw section, contact detail or objection deadline is missing, show a clear "not available yet" state and flag it in admin. The AI must never fill the gap.
8. **Cost control is built in.** Log every AI call with user, feature, model, input tokens, cached tokens, output tokens and cost. Enforce a per-subscriber monthly spend cap, configurable in admin. Put static context (tariffs, bylaws) at the start of prompts so provider prompt caching applies.

## 5. Data model (MongoDB collections)

- `users`: firebaseUid, email, name, role, createdAt, popiaConsent {version, acceptedAt}, notificationPrefs {uploadReminderDay, pushTokens}, deletedAt
- `entitlements`: userId, plan, status (trial, active, past_due, cancelled, expired), source (payfast, apple, google, manual), currentPeriodEnd, providerRefs
- `payments`: userId, provider, amount, fee, status, providerPaymentId, rawNotification, receivedAt
- `properties` (one per municipal account): userId, metro, accountNumber, label, address, erfNumber, valuation, ratingCategory, meters [{number, service}]
- `statements`: propertyId, userId, fileKey, mimeType, rawText, extraction (section 6), extractionModel, extractionVersion, validation {reconciles, issues}, status (uploaded, extracting, extracted, needs_review, failed), statementDate, periodStart, periodEnd
- `audits`: statementId or manual input, tariffVersionId, computedLines, differences, findings, createdAt
- `conversations`: userId, propertyId, statementIds, title, status (open, finalised), finalisedAt
- `messages` (append-only): conversationId, role, content, createdAt, model, tokens
- `reports` (read-only once created): conversationId or auditId, title, body, pdfKey, createdAt
- `disputes`: userId, propertyId, statementId, amount, description, sentAt, sentTo, reference, status (draft, sent, no_response, escalated, resolved, rejected), history
- `letters`: type (dispute, escalation_ombud, escalation_councillor, escalation_public_protector, valuation_objection), userId, related ids, body, pdfKey
- `meterReadings`: propertyId, meterNumber, service, value, readAt, photoKey, source (user_photo, user_typed), aiConfidence
- `valuationRequests`: user or guest contact, metro, property details, reason, status
- `tariffs`: metro, financialYear, version, services {electricity, water, sanitation, rates}, source {document, url}, effectiveFrom, lastCheckedAt, checkedBy
- `bylaws`: metro, title, section, text, sourceUrl, lastCheckedAt
- `contacts`: metro, type (billing, disputes, ombud, valuations, other), name, email, phone, postal, sourceUrl, lastCheckedAt
- `metroSettings`: metro, valuationObjectionWindow, notes
- `aiUsage`: userId or trialId, feature, model, inputTokens, cachedTokens, outputTokens, costUsd, createdAt
- `trials`: anonymousUid, deviceId, ip, billChecksUsed, questionsUsed
- `adminAudit`: adminId, action, target, before, after, createdAt

Add indexes for the queries you write.

## 6. Bill extraction

Pipeline: store the original in Spaces, get the text (PDF text layer if present, otherwise vision), send to the extraction model with a strict JSON schema (structured output), validate with zod, run reconciliation and checks, save.

Capture at least:

- **Header:** municipality as printed, detected metro, account number, account holder, property address, erf or stand number, statement date, due date, billing period start and end, days in period
- **Balances:** opening balance, payments received [{date, amount, reference}], credits and journal adjustments [{date, description, amount}], interest, arrears by age (current, 30, 60, 90, 120+ days), VAT total, total due, closing balance
- **Property:** municipal valuation, rating category, rebate or exemption applied, rates charged
- **Charge lines:** every line on the bill, including refuse and other services, so totals reconcile: service, description, tariff name or code, quantity, unit, rate, amount, VAT, estimated flag
- **Meters:** meter number, service, previous reading {value, date, actual or estimated}, current reading {value, date, actual or estimated}, consumption, multiplier
- Per-field confidence and a warnings list

**Reconciliation:** opening balance, less payments, plus or minus adjustments, plus new charges must equal the closing balance. A mismatch sets status `needs_review`, and it shows to the user and in admin.

**Checks after extraction (shown as findings):** bill metro differs from the property's metro; estimated readings; meter number changed since the previous statement (possible meter swap or replacement fault); consumption jump against the account's own history; charges that differ from the tariff engine's result; wrong rebate or exemption applied.

**Evaluation harness (/api/eval):** a folder of sample bills with hand-checked expected JSON, and a script that runs extraction and reports field-level accuracy. Ben and Johan will supply real sample bills.

## 7. Features (Phase 1)

### Public, no sign-in

- **Sample report:** a worked example audit of a Cape Town account (John Smith) with a sample dispute email. Static content.
- **Free trial:** 1 bill check and 3 questions. Use Firebase anonymous auth and enforce limits server-side per anonymous uid, device id and IP. On sign-up, link the anonymous account so the trial data carries over.
- **Efficiency tips:** savings tips plus guides to LED lighting, geyser management and window sealing. Static content.
- **Valuation request form** for owners unhappy with their municipal valuation, with the valuation objection letter helper next to it. Objection windows come from `metroSettings`; never hardcode them.
- Pricing and sign-up.

### Subscriber (R99 per year; price lives in config)

- **Sign-in:** Firebase passwordless email link (replaces the old emailed code). Sign-out.
- **POPIA consent** screen before the first upload. Store consent version and timestamp.
- **Bill upload:** PDF or photo (camera or file picker). Show extraction progress, then the audit.
- **Utility Audit AI chat** for the property's metro. It explains charges, uses the tariff engine for any numbers, quotes bylaws with their source, flags meter-replacement faults, warns when the bill is from a different metro, compares several statements, and drafts dispute letters and emails. Voice typing through device speech-to-text. Replies stream. Every answer that relies on tariffs shows the tariff version and "last checked" date.
- **Property dashboards:** one per municipal account, with key figures, a month-by-month history chart, and re-analysis when a new bill arrives. One user can hold properties in several metros.
- **Saved reports:** finalising a chat creates a read-only report. Copy, download as PDF, or send as an email to the municipality (opens Gmail, Outlook or the device mail app via url_launcher, pre-filled with the correct metro contact).
- **Manual audit:** the user types the figures instead of uploading, then gets a tariff breakdown, a PDF report and a dispute letter with the metro's contact details.
- **Disputes:** sending a dispute letter creates a `disputes` record (amount, date sent, recipient, reference). The user can mark it as having had no response.
- **Escalation letters:** when a dispute has had no response for a configurable number of days, offer escalation letters to the metro's ombud (only where one exists in `contacts`), the ward councillor (the user supplies name and email if not in the data) and the Public Protector. Letters are built from the dispute record and its history.
- **Own meter readings:** the user photographs each meter monthly. The AI reads the value and meter number, and the user confirms or corrects it. The app compares with billed readings and flags estimated or inflated readings and meter-number mismatches.
- **Monthly upload reminders:** push notification on the user's chosen day, which also prompts for meter photos.
- **Account:** export my data (all records plus original files as a zip download link), delete my account (section 9), notification settings, subscription status and cancel.
- **AI spend cap:** when a subscriber reaches the monthly cap, show a friendly limit message with the reset date. Admin can raise it per user.

### Admin back office (Flutter web, same app, gated by the `admin` claim)

- **Users:** search, profile, entitlement, manual grant or extension, usage.
- **Uploads:** statements by status, failed and needs-review extractions, original shown next to the extraction, re-run extraction.
- **Valuation requests:** list and status.
- **Disputes:** list and status overview.
- **AI spend:** totals by day and month, by feature and by user; global and per-user cap settings; trial abuse view.
- **Tariffs:** per metro and year; edit, attach source document, set "last checked". Warn on any metro not checked since the most recent 1 July.
- **Bylaws, contacts and metro settings** editors.
- **Admin audit log** of every admin change.

### Later phases (do not build now, but do not block them)

- **Phase 2:** a dispute tracker that reads the next uploaded bill for the same account, looks for a credit or adjustment matching the disputed amount or for the charge still in arrears, and suggests a status. Backup sources: one-tap status nudges and uploading the municipality's reply. Also consumption spike alerts.
- **Phase 3:** send a bill photo by WhatsApp.

## 8. Payments

- **Web:** PayFast subscription, billed annually, renewing automatically. Handle PayFast's ITN (Instant Transaction Notification) server-side with the full validation PayFast's documentation requires before touching `entitlements`. Handle renewal, failed payment (past_due with a grace period) and cancellation. Use the PayFast sandbox in staging.
- **iOS and Android:** Apple and Google generally require their own in-app billing for digital subscriptions bought inside an app. This is an open decision (section 12). Design `entitlements` so Apple and Google purchase events can be added later without schema changes. Until it is decided, hide purchase buttons in the mobile builds behind a config flag and leave a TODO.

## 9. POPIA and privacy

- Consent before any upload, versioned.
- Statements and photos in a private Spaces bucket, served only through presigned URLs that expire within minutes.
- **Export:** everything held about the user.
- **Delete:** removes the Firebase user, all user documents and all Spaces files, after a typed confirmation. Keep only the payment records needed for tax, detached from profile data.
- Privacy policy and terms pages with placeholder copy for now.
- Send AI providers only what the bill itself contains. Log AI usage without message content.

## 10. Tariff data

- The old app had 2026/27 tariffs for all 8 metros, bylaws, contact details and Constitution extracts hardcoded in `src/data`. If /legacy is present, convert these into seed JSON for the collections above, each item with its source and lastCheckedAt.
- Known errors to correct during seeding: the Tshwane residential rates reduction (old app uses R150 000, likely R250 000) and the Johannesburg residential exemption (old app uses R200 000, should be R300 000). Confirm both against the 2026/27 rates policy documents before marking them as checked.
- Every audit and report must state which tariff version and source it used.

## 11. Quality

- **API tests:** unit tests for the tariff engine per metro, using fixtures from real bills; integration tests for auth, entitlements, PayFast ITN handling, upload, export and delete.
- **Flutter tests:** widget tests for the key flows. Run on iOS, Android and Chrome.
- Rate limiting on all public endpoints, stricter on trial and AI endpoints. File type and size limits on uploads.
- `.env.example` in /api listing every variable. A README covering local setup and staging and production deploy steps.
- Sentry release tagging on both client and API.
- Accessibility: readable font sizes, enough contrast, screen-reader labels.

## 12. Open decisions

Do not guess these. Use config flags or TODOs and track them in /docs/DECISIONS.md.

- Platforms, assumed to be iOS, Android and web.
- In-app purchase on iOS and Android, or purchase on web only.
- Subscription price (currently R99 per year).
- Assistant name ("Utility Audit AI" proposed).
- Logo and corporate identity, not supplied yet. Use a navy, green and gold placeholder palette, with all colours and type in one theme file.
- The Tshwane rates figure (section 10).
- Days before escalation is offered (default 30).
- API and web domains under utilityauditpro.org.

## 13. Design direction

Mobile-first, calm and trustworthy, in plain English for ordinary ratepayers rather than accountants. Rand amounts always with two decimals. Dates in South African style (8 Dec 2026). Every finding says what is wrong, how much it costs the user, and what to do next.

## 14. How to work

1. Save this brief to /docs/BRIEF.md and create /docs/DECISIONS.md.
2. Reply with your understanding in 10 lines or fewer, a milestone plan for Phase 1, and any questions that block milestone 1. Then wait for my go-ahead.
3. Build one milestone at a time. After each one, report what was built, how to run it, what was tested and what is left, and update DECISIONS.md.
4. Suggested milestone order:
   - **M1 Scaffold:** monorepo, Flutter shell with go_router and Provider, Express API, MongoDB connection, Firebase token verification, Sentry on both sides, env config, health endpoint, README.
   - **M2 Data and tariff engine:** models, seed data, tariff engine with tests.
   - **M3 Upload and extraction:** Spaces, extraction pipeline, reconciliation and checks, eval harness.
   - **M4 Audit and chat:** findings, Utility Audit AI with streaming and append-only storage, AI usage logging and spend caps.
   - **M5 Outputs:** property dashboards, saved reports, manual audit, letters and PDFs, email hand-off.
   - **M6 Public side:** sample report, tips, free trial, valuation request and objection helper.
   - **M7 Payments:** PayFast subscription and entitlements.
   - **M8 Follow-through:** disputes, escalation letters, meter readings, monthly reminders via FCM.
   - **M9 Account and admin:** export, delete, settings, admin back office.
   - **M10 Hardening:** tests, rate limits, deploy scripts, store builds.
5. Ask before adding any dependency outside the stack in section 2. Never guess API details for PayFast, Firebase, OpenAI, Google or DigitalOcean; check their official documentation.
