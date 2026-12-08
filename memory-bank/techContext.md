# Tech context

- Client: Flutter (iOS, Android, web), Provider, go_router, sentry_flutter.
- API: Node LTS, Express, ESM JavaScript (no TypeScript), zod, Mongoose, firebase-admin, @aws-sdk/client-s3, @sentry/node, Resend.
- AI: OpenAI for chat, Gemini Flash for bill/meter reading; model names from env.
- Payments: PayFast recurring (sandbox in staging).
- Hosting: DO Droplet, Nginx, PM2, Let's Encrypt; staging + production; manual deploys. GitHub.
- Dev machine: Windows, PowerShell. Node v24.18.0, npm 11.16.0, git 2.55 installed. Flutter 3.47.0 stable (Dart 3.13) installed 8 Dec 2026 at `C:\src\flutter` via git clone, `C:\src\flutter\bin` on user PATH. Chrome and Android SDK 35 present; Android licences not yet accepted (user must run `flutter doctor --android-licenses`). Visual Studio not installed (not needed; no Windows desktop target). iOS builds need a Mac.
- Repo stays in OneDrive folder per user. Local git on `main`. GitHub CLI authed as `ChrisAFN` (orgs: Farmspace-Dev only).
- Firebase: ONE shared project for staging + production (user decision). Bundle/package ID: `za.co.fantoflame.utilityauditpro`. Workspace is in OneDrive (watch for file-lock/sync issues with node_modules and Flutter build dirs).
- Rule: ask before adding any dependency outside the stack; check official docs for PayFast/Firebase/OpenAI/Google/DO APIs.
