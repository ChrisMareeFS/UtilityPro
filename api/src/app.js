import express from 'express';
import { corsMiddleware } from './middleware/cors.js';
import { initFirebase } from './firebase.js';
import { healthRouter } from './routes/health.js';
import { meRouter } from './routes/me.js';
import { captureError } from './sentry.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(corsMiddleware);
  app.use(express.json({ limit: '1mb' }));

  try {
    initFirebase();
  } catch (error) {
    captureError(error);
  }

  app.use(healthRouter);
  app.use(meRouter);

  app.use((req, res) => {
    res.status(404).json({ error: 'not_found' });
  });

  app.use((error, req, res, next) => {
    if (res.headersSent) {
      next(error);
      return;
    }
    captureError(error);
    res.status(500).json({ error: 'internal_error' });
  });

  return app;
}
