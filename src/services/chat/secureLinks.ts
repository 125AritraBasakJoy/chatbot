import { storageGet, storageSet } from '../lib/persistence'
import { JourneyId } from './journeys'

export interface SecureAction {
  id: string
  token: string
  journeyId: JourneyId
  username: string
  createdAt: string
  updatedAt: string
  status: 'prepared'
}

const STORAGE_KEY = 'secure-actions'

const load = (): Record<string, SecureAction> =>
  storageGet<Record<string, SecureAction>>(STORAGE_KEY) ?? {}

const persist = (actions: Record<string, SecureAction>) => storageSet(STORAGE_KEY, actions)

// Mock HMAC-style signer — demo only. In production, token issuance moves to
// the bank's backend with a real signing key.
const sign = (data: string): string => {
  let h = 0
  const input = `${data}:tbl-demo-secret`
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) | 0
  }
  return Math.abs(h).toString(36) + Date.now().toString(36)
}

export interface PreparedSecureAction {
  action: SecureAction
  url: string
}

/**
 * Prepares a sensitive action (PIN change, card block, ...) and returns a
 * signed mock link. This prepares the request only — it NEVER executes it.
 * The link leads to the bank's (mock) authenticated channel.
 */
export const prepareSecureAction = (
  journeyId: JourneyId,
  username: string,
): PreparedSecureAction => {
  const actions = load()
  const id = `${journeyId}-${Date.now().toString(36)}`
  const action: SecureAction = {
    id,
    token: sign(id),
    journeyId,
    username,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'prepared',
  }
  actions[id] = action
  persist(actions)
  return { action, url: `/secure/action/${id}?token=${action.token}` }
}

export const findSecureAction = (id: string, token: string): SecureAction | undefined => {
  const action = load()[id]
  if (!action || action.token !== token) return undefined
  return action
}