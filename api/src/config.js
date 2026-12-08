import { loadEnvFile } from 'node:process';
import { z } from 'zod';

try {
  loadEnvFile();
} catch {
  // Hosts that inject environment variables, and tests, have no .env file.
}

const blank = (value) => (value === undefined || value === '' ? undefined : value);

const schema = z.object({
  port: z.coerce.number().int().positive().default(3000),
  nodeEnv: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  mongodbUri: z.string().min(1).optional(),
  mongodbDb: z.string().min(1).default('uap_dev'),
  firebaseServiceAccountPath: z.string().min(1).optional(),
  sentryDsn: z.string().min(1).optional(),
  sentryRelease: z.string().min(1).optional(),
  sentryEnvironment: z.string().min(1).optional(),
  assistantName: z.string().min(1).default('Utility Audit AI'),
  subscriptionPriceZar: z.coerce.number().positive().default(99),
  escalationDays: z.coerce.number().int().positive().default(30),
  corsOrigins: z.string().default(''),
  dnsServers: z.string().default(''),
});

export function loadConfig(env = process.env) {
  const parsed = schema.safeParse({
    port: blank(env.PORT),
    nodeEnv: blank(env.NODE_ENV),
    mongodbUri: blank(env.MONGODB_URI),
    mongodbDb: blank(env.MONGODB_DB),
    firebaseServiceAccountPath: blank(env.FIREBASE_SERVICE_ACCOUNT_PATH),
    sentryDsn: blank(env.SENTRY_DSN),
    sentryRelease: blank(env.SENTRY_RELEASE),
    sentryEnvironment: blank(env.SENTRY_ENVIRONMENT),
    assistantName: blank(env.ASSISTANT_NAME),
    subscriptionPriceZar: blank(env.SUBSCRIPTION_PRICE_ZAR),
    escalationDays: blank(env.ESCALATION_DAYS),
    corsOrigins: env.CORS_ORIGINS ?? '',
    dnsServers: env.DNS_SERVERS ?? '',
  });

  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => issue.path.join('.') || 'config').join(', ');
    throw new Error(`Invalid API configuration: ${details}`);
  }

  const data = parsed.data;
  return {
    ...data,
    corsOriginList: data.corsOrigins.split(',').map((origin) => origin.trim()).filter(Boolean),
    dnsServers: data.dnsServers.split(',').map((server) => server.trim()).filter(Boolean),
  };
}

export const config = loadConfig();
