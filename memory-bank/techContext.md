# Tech context

- Client: Flutter (iOS, Android, web), Provider, go_router, sentry_flutter.
- API: Node LTS, Express, ESM JavaScript (no TypeScript), zod, Mongoose, firebase-admin, @aws-sdk/client-s3, @sentry/node, Resend.
- AI: OpenAI for chat, Gemini Flash for bill/meter reading; model names from env.
- Payments: PayFast recurring (sandbox in staging).
- Hosting: DO Droplet, Nginx, PM2, Let's Encrypt; staging + production; manual deploys. GitHub.
- Dev machine: Windows, PowerShell. Node v24.18.0, npm 11.16.0, git 2.55 installed. `flutter --version` returned nothing on 8 Dec 2026 (not on PATH or not installed). Workspace is in OneDrive (watch for file-lock/sync issues with node_modules and Flutter build dirs).
- Rule: ask before adding any dependency outside the stack; check official docs for PayFast/Firebase/OpenAI/Google/DO APIs.
