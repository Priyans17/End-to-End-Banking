import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, tokenStore, USER_STORAGE_KEY } from '../lib/api'

const AuthContext = createContext(null)

// Persistent login — restore the saved session before the first page shows.
function restoreSession() {
  try {
    const stored = localStorage.getItem(USER_STORAGE_KEY)
    if (stored && tokenStore.get()) return JSON.parse(stored)
  } catch { /* corrupt entry: fall through to the login page */ }
  return null
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(restoreSession)
  // The session is read synchronously above, so there is never a loading state.
  const loading = false

  const login = useCallback((userData, token) => {
    tokenStore.set(token)
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData))
    setUser(userData)
  }, [])

  const updateUser = useCallback((patch) => {
    setUser((current) => {
      const next = { ...current, ...patch }
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const logout = useCallback(() => {
    tokenStore.clear()
    setUser(null)
  }, [])

  // Refresh KYC status / avatar from the server once a session exists.
  useEffect(() => {
    if (!user) return
    api.getProfile()
      .then((p) => updateUser({ fullName: p.fullName, kycStatus: p.kycStatus, avatarUrl: p.avatarUrl || undefined }))
      .catch(() => { })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
