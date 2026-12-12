import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { getMe, login as apiLogin, logout as apiLogout, register as apiRegister } from '../api/account'
import { getToken } from '../api/client'
import type { User } from '../types/venue'
import { syncSavedWithServer } from '../utils/savedStorage'
import { AuthContext, type AuthStatus, type AuthValue } from './authContext'

/**
 * Owns the login session. On start, a stored token is checked with GET /me, so a
 * reload keeps the user logged in. If the token is expired or invalid, the API
 * client clears it (401) and the user is simply signed out.
 */
export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>(() => (getToken() ? 'loading' : 'signedOut'))
  // While login() or register() runs, the 'auth-changed' event they cause must not trigger a second GET /me.
  const busy = useRef(false)
  // Ignores the answer of an older GET /me when a newer one has started.
  const restoreId = useRef(0)

  const restore = useCallback(() => {
    const id = ++restoreId.current
    if (!getToken()) {
      setUser(null)
      setStatus('signedOut')
      return
    }
    setStatus('loading')
    getMe()
      .then((me) => {
        if (id !== restoreId.current) return
        setUser(me)
        setStatus('signedIn')
      })
      .catch(() => {
        if (id !== restoreId.current) return
        // 401 already cleared the token. After a network error the token is kept, but the user is shown as signed out.
        setUser(null)
        setStatus('signedOut')
      })
  }, [])

  // Restore the session on start.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore() only starts a request and updates state when it ends
    restore()
  }, [restore])

  // After login (or session restore), bring the saved places in line with the account.
  useEffect(() => {
    if (status === 'signedIn') void syncSavedWithServer()
  }, [status])

  // The API client announces every token change, including a token cleared after a 401.
  useEffect(() => {
    const onChange = () => {
      if (busy.current) return
      restore()
    }
    window.addEventListener('auth-changed', onChange)
    return () => window.removeEventListener('auth-changed', onChange)
  }, [restore])

  const login = useCallback(async (email: string, password: string) => {
    busy.current = true
    try {
      const result = await apiLogin(email, password)
      restoreId.current++ // drop any older GET /me still running
      setUser(result.user)
      setStatus('signedIn')
    } finally {
      busy.current = false
    }
  }, [])

  const register = useCallback(async (name: string, email: string, password: string) => {
    busy.current = true
    try {
      const result = await apiRegister(name, email, password)
      let me = result.user
      // The API contract says registering returns a token. If an older API did not send one,
      // log in with the same details instead of showing the user as signed in without a session.
      if (!getToken()) me = (await apiLogin(email, password)).user
      restoreId.current++
      setUser(me)
      setStatus('signedIn')
    } finally {
      busy.current = false
    }
  }, [])

  const logout = useCallback(() => {
    restoreId.current++
    apiLogout()
    setUser(null)
    setStatus('signedOut')
  }, [])

  const value = useMemo<AuthValue>(
    () => ({ user, status, login, register, logout }),
    [user, status, login, register, logout],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}