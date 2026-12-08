import { readFileSync } from 'node:fs';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { config } from './config.js';

let status = 'not_configured';

export function firebaseStatus() {
  return status;
}

export function initFirebase() {
  if (getApps().length > 0) {
    status = 'configured';
    return getAuth();
  }

  if (!config.firebaseServiceAccountPath) {
    status = 'not_configured';
    return null;
  }

  try {
    const serviceAccount = JSON.parse(readFileSync(config.firebaseServiceAccountPath, 'utf8'));
    initializeApp({ credential: cert(serviceAccount) });
    status = 'configured';
    return getAuth();
  } catch (error) {
    status = 'error';
    console.error('Firebase Admin failed to start');
    throw error;
  }
}

export async function verifyIdToken(idToken) {
  const auth = initFirebase();
  if (!auth) {
    const error = new Error('auth_not_configured');
    error.code = 'auth_not_configured';
    throw error;
  }
  return auth.verifyIdToken(idToken);
}
