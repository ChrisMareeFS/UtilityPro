# Project brief

Full rebuild of Utility Audit Pro (utilityauditpro.org) for Fan to Flame Web Solutions; client Ben and Johan.
The authoritative brief is `docs/BRIEF.md`. Read it in full before any work. Open decisions are in `docs/DECISIONS.md`.

Core: SA ratepayers upload municipal statements; the app extracts every field, checks charges against a deterministic
tariff engine (8 metros; electricity, water, sanitation, rates), explains findings via "Utility Audit AI", and drafts disputes.

Non-negotiables: AI never does arithmetic; tariffs are versioned data; chat is append-only; entitlement only from payment;
no hardcoded people; never invent facts; AI cost logged and capped; independence rule (no municipal affiliation implied).
