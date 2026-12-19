import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { notify } from '../utils/notify.js'
import { getMe, getToken, loginUser, registerUser, setToken, setUnauthorizedHandler } from '../api/client.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // "checking" while a saved token is being confirmed with the server on page load
  const [status, setStatus] = useState(() => (getToken() ? 'checking' : 'ready'))

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
    setStatus('ready')
  }, [])

  // If any request answers 401 (expired or bad token), log out
  useEffect(() => {
    // Fires only when a saved token was sent and refused, so someone was logged in
    setUnauthorizedHandler(() => {
      logout()
      notify.info('Your session ran out. Please log in again.', { id: 'session' })
    })
    return () => setUnauthorizedHandler(null)
  }, [logout])

  // On page load, turn a saved token back into a user
  useEffect(() => {
    if (!getToken()) return
    const controller = new AbortController()
    getMe({ signal: controller.signal })
      .then((data) => {
        setUser(data.user)
        setStatus('ready')
      })
      .catch((error) => {
        if (error.name === 'AbortError') return
        // 401 already logged out through the handler; for other errors
        // (server down) keep the token and let the user carry on as a guest
        setStatus('ready')
      })
    return () => controller.abort()
  }, [])

  const value = useMemo(() => {
    async function signIn(request, details) {
      const data = await request(details)
      setToken(data.token)
      setUser(data.user)
      setStatus('ready')
      return data.user
    }
    return {
      user,
      status,
      login: (details) => signIn(loginUser, details),
      register: (details) => signIn(registerUser, details),
      // After the profile page changes the name or email
      updateUser: (nextUser) => setUser(nextUser),
      // After a password change: the server sends a new token (older ones stop working)
      replaceToken: (token, nextUser) => {
        setToken(token)
        setUser(nextUser)
      },
      logout,
    }
  }, [user, status, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
