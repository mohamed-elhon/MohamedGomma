import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  getFirestore,
  setLogLevel,
  Firestore,
} from 'firebase/firestore';
const env = (import.meta as any).env || {};

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'AIzaSyAkcC29ykh7y7vTdZ7O6sawenh6j8pmc_A',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'mohameed-gomaa.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'mohameed-gomaa',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'mohameed-gomaa.firebasestorage.app',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '1006510286347',
  appId: env.VITE_FIREBASE_APP_ID || '1:1006510286347:web:ef24d87a5de1b95a7c890e',
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID || 'G-PNZH025YYV',
  firestoreDatabaseId: env.VITE_FIREBASE_DATABASE_ID || '(default)',
};

export const isRealFirebaseApiKey = Boolean(
  firebaseConfig.apiKey &&
    !firebaseConfig.apiKey.includes('DummyKey') &&
    !firebaseConfig.apiKey.includes('placeholder') &&
    firebaseConfig.apiKey.startsWith('AIza') &&
    firebaseConfig.apiKey.length > 25
);

// Suppress non-fatal Firestore network timeout messages in iframe/offline mode
try {
  setLogLevel('silent');
} catch {
  // Ignore
}

// Initialize Firebase App
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Authentication
export const auth = getAuth(app);

// Initialize Firestore with robust local caching and force long-polling for seamless iframe/proxy network resilience
let dbInstance: Firestore;
try {
  dbInstance = initializeFirestore(
    app,
    {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
      experimentalForceLongPolling: true,
    },
    firebaseConfig.firestoreDatabaseId || '(default)'
  );
} catch {
  dbInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');
}

export const db = dbInstance;


