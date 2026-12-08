import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = '';
process.env.FIREBASE_SERVICE_ACCOUNT_PATH = '';
process.env.SENTRY_DSN = '';
process.env.ASSISTANT_NAME = 'Utility Audit AI';
process.env.SUBSCRIPTION_PRICE_ZAR = '99';
process.env.ESCALATION_DAYS = '30';

const { createApp } = await import('../src/app.js');

async function withServer(fn) {
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    await fn(server.address().port);
  } finally {
    server.closeAllConnections?.();
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

test('health reports an unconfigured local process', async () => {
  await withServer(async (port) => {
    const response = await fetch(`http://127.0.0.1:${port}/health`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.ok, true);
    assert.equal(body.service, 'utility-audit-pro-api');
    assert.equal(body.mongo, 'not_configured');
    assert.equal(body.firebase, 'not_configured');
    assert.equal(body.sentry, 'not_configured');
  });
});

test('public config exposes the assistant name and price', async () => {
  await withServer(async (port) => {
    const response = await fetch(`http://127.0.0.1:${port}/api/config`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.assistantName, 'Utility Audit AI');
    assert.equal(body.subscriptionPriceZar, 99);
    assert.equal(body.escalationDays, 30);
  });
});

test('signed-in routes reject a missing token', async () => {
  await withServer(async (port) => {
    const response = await fetch(`http://127.0.0.1:${port}/api/me`);
    assert.equal(response.status, 401);
    const body = await response.json();
    assert.equal(body.error, 'missing_token');
  });
});

test('signed-in routes report when Firebase is not configured', async () => {
  await withServer(async (port) => {
    const response = await fetch(`http://127.0.0.1:${port}/api/me`, {
      headers: { authorization: 'Bearer not-a-token' },
    });
    assert.equal(response.status, 503);
    const body = await response.json();
    assert.equal(body.error, 'auth_not_configured');
  });
});
