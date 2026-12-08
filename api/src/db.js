import dns from 'node:dns';
import mongoose from 'mongoose';
import { config } from './config.js';
import { captureError } from './sentry.js';

if (config.dnsServers.length > 0) {
  dns.setServers(config.dnsServers);
}

let status = config.mongodbUri ? 'connecting' : 'not_configured';

export function mongoStatus() {
  return status;
}

export async function connectDb() {
  if (!config.mongodbUri) {
    status = 'not_configured';
    return;
  }

  status = 'connecting';
  try {
    await mongoose.connect(config.mongodbUri, {
      dbName: config.mongodbDb,
      serverSelectionTimeoutMS: 8000,
    });
    status = 'connected';
  } catch (error) {
    status = 'error';
    const reason = String(error.message || error.name).replace(/\/\/[^@\s]+@/g, '//redacted@').split('\n')[0];
    console.error(`MongoDB connection failed: ${reason}`);
    captureError(error);
  }
}
