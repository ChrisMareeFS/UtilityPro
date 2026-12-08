import { Router } from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import { mongoStatus } from '../db.js';
import { firebaseStatus } from '../firebase.js';
import { sentryStatus } from '../sentry.js';

const healthSchema = z.object({
  ok: z.boolean(),
  service: z.literal('utility-audit-pro-api'),
  mongo: z.enum(['connecting', 'connected', 'not_configured', 'error']),
  firebase: z.enum(['configured', 'not_configured', 'error']),
  sentry: z.enum(['configured', 'not_configured']),
});

export const healthRouter = Router();

healthRouter.get('/health', (req, res) => {
  const body = healthSchema.parse({
    ok: true,
    service: 'utility-audit-pro-api',
    mongo: mongoStatus(),
    firebase: firebaseStatus(),
    sentry: sentryStatus(),
  });
  res.json(body);
});

const publicConfigSchema = z.object({
  assistantName: z.string(),
  subscriptionPriceZar: z.number(),
  escalationDays: z.number(),
});

healthRouter.get('/api/config', (req, res) => {
  res.json(publicConfigSchema.parse({
    assistantName: config.assistantName,
    subscriptionPriceZar: config.subscriptionPriceZar,
    escalationDays: config.escalationDays,
  }));
});
