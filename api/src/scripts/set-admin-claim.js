import { loadEnvFile } from 'node:process';

try {
  loadEnvFile();
} catch {
  // Environment variables may already be injected by the host.
}

const uid = process.argv[2];
if (!uid) {
  console.error('Usage: node src/scripts/set-admin-claim.js <firebaseUid>');
  process.exit(1);
}

const { initFirebase } = await import('../firebase.js');
const { getAuth } = await import('firebase-admin/auth');

const auth = initFirebase();
if (!auth) {
  console.error('Firebase is not configured. Set FIREBASE_SERVICE_ACCOUNT_PATH.');
  process.exit(1);
}

await getAuth().setCustomUserClaims(uid, { admin: true });
console.log(`Admin claim set for ${uid}. The user must sign in again before it applies.`);
