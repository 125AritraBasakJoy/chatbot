import { AuthUser } from './types'

// Dummy credentials for the demo. Replace with real backend / Keycloak auth later.
export const mockUsers: Record<
  string,
  { password: string } & Omit<AuthUser, 'username'>
> = {
  admin: { password: 'admin', role: 'admin', displayName: 'Admin' },
  joy: { password: 'joy2436', role: 'user', displayName: 'Joy' },
}