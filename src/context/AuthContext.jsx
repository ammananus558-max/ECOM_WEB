import { useEffect, useMemo, useState } from 'react'
import { isFirebaseConfigured } from '../services/firebase'
import { AuthContext } from './contexts'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (isFirebaseConfigured) return null
    try { return JSON.parse(localStorage.getItem('maison-user') || sessionStorage.getItem('maison-user')) } catch { return null }
  })
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined
    let active = true
    let unsubscribe
    import('../services/authService')
      .then(({ watchAuth }) => watchAuth((firebaseUser) => setUser(firebaseUser ? {
        name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Maison customer',
        email: firebaseUser.email || '',
        phone: firebaseUser.phoneNumber || '',
        remember: true,
      } : null)))
      .then((cleanup) => {
        if (active) unsubscribe = cleanup
        else cleanup?.()
      })
      .catch((error) => { if (active) setAuthError(error.message) })
    return () => { active = false; unsubscribe?.() }
  }, [])

  useEffect(() => {
    if (isFirebaseConfigured) return
    localStorage.removeItem('maison-user')
    sessionStorage.removeItem('maison-user')
    if (user) (user.remember ? localStorage : sessionStorage).setItem('maison-user', JSON.stringify(user))
  }, [user])

  const register = async (profile) => {
    const { registerAccount } = await import('../services/authService')
    const account = await registerAccount(profile)
    setUser({ name: account.displayName || profile.name, email: account.email || profile.email, phone: account.phoneNumber || profile.phone, remember: true })
  }

  const login = async (email, password, remember) => {
    const { signIn } = await import('../services/authService')
    const account = await signIn(email, password, remember)
    setUser({ name: account.displayName || account.email?.split('@')[0] || 'Maison customer', email: account.email, phone: account.phoneNumber || '', remember })
  }

  const logout = async () => {
    const { signOutAccount } = await import('../services/authService')
    await signOutAccount()
    setUser(null)
  }

  const googleLogin = async () => {
    const { signInWithGoogle } = await import('../services/authService')
    const account = await signInWithGoogle()
    setUser({ name: account.displayName || account.email?.split('@')[0] || 'Maison customer', email: account.email, phone: account.phoneNumber || '', remember: true })
  }

  const resetPassword = async (email) => {
    const { sendPasswordReset } = await import('../services/authService')
    return sendPasswordReset(email)
  }

  const value = useMemo(() => ({ user, authError, login, register, logout, googleLogin, resetPassword }), [user, authError])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
