import { loadEnvFile } from 'node:process';
import * as Sentry from '@sentry/node';

try {
  loadEnvFile();
} catch {
  // Hosts that inject environment variables, and tests, have no .env file.
}

const dsn = process.env.SENTRY_DSN;
if (dsn) {
  const sampleRate = Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? 0);
  Sentry.init({
    dsn,
    release: process.env.SENTRY_RELEASE || undefined,
    environment: process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV,
    tracesSampleRate: Number.isFinite(sampleRate) ? sampleRate : 0,
    dataCollection: {
      userInfo: false,
    },
  });
}
