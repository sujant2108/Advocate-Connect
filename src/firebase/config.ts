
import { initializeApp, getApps, getApp, type FirebaseOptions } from 'firebase/app';

// This is a lazy-initialized singleton to ensure we only initialize the app once.
let app: import('firebase/app').FirebaseApp;

function getFirebaseApp() {
  if (!getApps().length) {
    // This check ensures we have the config before initializing.
    // The environment variables are guaranteed to be available in this context.
    const firebaseConfig: FirebaseOptions = {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    };
    app = initializeApp(firebaseConfig);
  } else {
    app = getApp();
  }
  return app;
}

export { getFirebaseApp };
