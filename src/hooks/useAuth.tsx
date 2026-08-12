import { ReactNode, createContext, useCallback, useContext, useMemo, useState } from 'react'
import { authService } from '../services/auth/AuthService'
import { AuthUser } from '../services/auth/types'

interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  login: (username: string, password: string) => Promise<{ ok: boolean; user?: AuthUser; error?: string }>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(() => authService.getCurrentUser())

  const login = useCallback(async (username: string, password: string) => {
    const result = await authService.login(username, password)
    if (result.ok) {
      setUser(result.user)
      return { ok: true, user: result.user }
    }
    return { ok: false, error: result.error }
  }, [])

  const logout = useCallback(() => {
    authService.logout()
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: user !== null, login, logout }),
    [user, login, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}