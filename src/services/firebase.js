const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const isFirebaseConfigured = Object.values(config).every(Boolean)
let appPromise

async function getApp() {
  if (!isFirebaseConfigured) throw new Error('Firebase is not configured for this project.')
  if (!appPromise) {
    appPromise = import('firebase/app').then(({ getApp, getApps, initializeApp }) => (
      getApps().length ? getApp() : initializeApp(config)
    ))
  }
  return appPromise
}

export async function getFirebaseAuth() {
  const [{ getAuth }, app] = await Promise.all([import('firebase/auth'), getApp()])
  return getAuth(app)
}

export async function getFirebaseFirestore() {
  const [{ getFirestore }, app] = await Promise.all([import('firebase/firestore'), getApp()])
  return getFirestore(app)
}

export async function getFirebaseStorage() {
  const [{ getStorage }, app] = await Promise.all([import('firebase/storage'), getApp()])
  return getStorage(app)
}
