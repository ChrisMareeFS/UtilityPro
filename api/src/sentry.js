import * as Sentry from '@sentry/node';

export function sentryStatus() {
  return Sentry.getClient() ? 'configured' : 'not_configured';
}

export function captureError(error) {
  if (Sentry.getClient()) {
    Sentry.captureException(error);
  }
}
