export type UserRole = 'admin' | 'user'

export interface AuthUser {
  username: string
  role: UserRole
  displayName: string
}

export type LoginResult =
  | { ok: true; user: AuthUser }
  | { ok: false; error: string }

export interface AuthService {
  login(username: string, password: string): Promise<LoginResult>
  logout(): void
  getCurrentUser(): AuthUser | null
}