/**
 * Firebase setup — gracefully disabled if env vars are missing.
 *
 * To enable cross-device sync:
 * 1. Create a free Firebase project at https://console.firebase.google.com
 * 2. Enable Firestore Database (start in test mode)
 * 3. Enable Authentication → Google sign-in provider
 * 4. Add your config to .env (see .env.example)
 */

const hasFirebase = !!(
  import.meta.env.VITE_FIREBASE_API_KEY &&
  import.meta.env.VITE_FIREBASE_PROJECT_ID
);

let app = null, auth = null, db = null;

if (hasFirebase) {
  const { initializeApp }  = await import('firebase/app');
  const { getAuth }        = await import('firebase/auth');
  const { getFirestore }   = await import('firebase/firestore');

  app  = initializeApp({
    apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId:             import.meta.env.VITE_FIREBASE_APP_ID,
  });

  auth = getAuth(app);
  db   = getFirestore(app);
}

export { app, auth, db, hasFirebase };
