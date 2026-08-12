import { AuthService, AuthUser, LoginResult } from './types'
import { mockUsers } from './mockUsers'

const SESSION_KEY = 'tbl-demo-auth-user'

// Client-side mock auth. Implements the same contract a future backend +
// Keycloak integration should expose (login / logout / getCurrentUser).
class MockAuthService implements AuthService {
  login(username: string, password: string): Promise<LoginResult> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const record = mockUsers[username.trim().toLowerCase()]
        if (!record) {
          resolve({ ok: false, error: 'Error: unrecognized username.' })
          return
        }
        if (record.password !== password) {
          resolve({ ok: false, error: 'Error: the password you have entered is incorrect.' })
          return
        }
        const user: AuthUser = { username: username.trim(), role: record.role, displayName: record.displayName }
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(user))
        resolve({ ok: true, user })
      }, 300)
    })
  }

  logout(): void {
    sessionStorage.removeItem(SESSION_KEY)
  }

  getCurrentUser(): AuthUser | null {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as AuthUser
    } catch {
      return null
    }
  }
}

export const authService: AuthService = new MockAuthService()