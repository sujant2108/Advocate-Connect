
import { initializeApp, getApps, App, cert } from 'firebase-admin/app';

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : undefined;

// This is a singleton to ensure we only initialize the app once.
let adminApp: App | undefined;

export function initAdmin(): App {
  if (adminApp) {
    return adminApp;
  }

  if (getApps().length > 0) {
    adminApp = getApps()[0];
    return adminApp;
  }

  if (!serviceAccount) {
    throw new Error(
      'FIREBASE_SERVICE_ACCOUNT environment variable is not set. ' +
      'Please provide the service account key as a JSON string.'
    );
  }

  adminApp = initializeApp({
    credential: cert(serviceAccount),
    // You might not need databaseURL if you're only using Firestore
    // databaseURL: `https://${serviceAccount.project_id}.firebaseio.com`, 
  });

  return adminApp;
}
