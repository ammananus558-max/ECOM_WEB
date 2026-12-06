import { getFirebaseAuth, isFirebaseConfigured } from './firebase'

function getAccounts() {
  try { return JSON.parse(localStorage.getItem('maison-demo-accounts') || '[]') } catch { return [] }
}

async function hashPassword(password, salt) {
  if (!globalThis.crypto?.subtle) throw new Error('Secure browser storage is unavailable. Use a modern browser on localhost or HTTPS.')
  const saltBytes = salt ? new Uint8Array(salt) : globalThis.crypto.getRandomValues(new Uint8Array(16))
  const key = await globalThis.crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const digest = await globalThis.crypto.subtle.deriveBits({ name: 'PBKDF2', salt: saltBytes, iterations: 210000, hash: 'SHA-256' }, key, 256)
  return { salt: Array.from(saltBytes).join(','), hash: Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('') }
}

export async function registerAccount(profile) {
  if (isFirebaseConfigured) {
    const [{ createUserWithEmailAndPassword, updateProfile }, auth] = await Promise.all([import('firebase/auth'), getFirebaseAuth()])
    const result = await createUserWithEmailAndPassword(auth, profile.email, profile.password)
    await updateProfile(result.user, { displayName: profile.name })
    return result.user
  }
  const accounts = getAccounts()
  if (accounts.some((account) => account.email === profile.email)) throw new Error('An account with this email already exists on this device.')
  const credential = await hashPassword(profile.password)
  localStorage.setItem('maison-demo-accounts', JSON.stringify([...accounts, { name: profile.name, email: profile.email, phone: profile.phone, ...credential }]))
  return { displayName: profile.name, email: profile.email, phoneNumber: profile.phone }
}

export async function signIn(email, password, remember = true) {
  if (isFirebaseConfigured) {
    const [{ browserLocalPersistence, browserSessionPersistence, setPersistence, signInWithEmailAndPassword }, auth] = await Promise.all([import('firebase/auth'), getFirebaseAuth()])
    await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence)
    const result = await signInWithEmailAndPassword(auth, email, password)
    return result.user
  }
  const account = getAccounts().find((entry) => entry.email === email)
  if (!account) throw new Error('No matching demo account was found. Register first on this device.')
  const credential = await hashPassword(password, account.salt.split(',').map(Number))
  if (credential.hash !== account.hash) throw new Error('The password does not match this local demo account.')
  return { displayName: account.name, email: account.email, phoneNumber: account.phone }
}

export async function signInWithGoogle() {
  if (!isFirebaseConfigured) throw new Error('Google sign-in is unavailable until Firebase Authentication is configured.')
  const [{ GoogleAuthProvider, signInWithPopup }, auth] = await Promise.all([import('firebase/auth'), getFirebaseAuth()])
  return (await signInWithPopup(auth, new GoogleAuthProvider())).user
}

export async function sendPasswordReset(email) {
  if (!isFirebaseConfigured) throw new Error('Password reset requires Firebase Authentication. This local demo does not send emails.')
  const [{ sendPasswordResetEmail }, auth] = await Promise.all([import('firebase/auth'), getFirebaseAuth()])
  return sendPasswordResetEmail(auth, email)
}

export async function signOutAccount() {
  if (isFirebaseConfigured) {
    const [{ signOut }, auth] = await Promise.all([import('firebase/auth'), getFirebaseAuth()])
    await signOut(auth)
  }
}

export async function watchAuth(callback) {
  if (!isFirebaseConfigured) return undefined
  const [{ onAuthStateChanged }, auth] = await Promise.all([import('firebase/auth'), getFirebaseAuth()])
  return onAuthStateChanged(auth, callback)
}
