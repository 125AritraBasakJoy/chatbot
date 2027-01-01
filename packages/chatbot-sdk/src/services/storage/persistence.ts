import type { ChatLanguage, ChatMessage } from '../chat/types'

export interface PersistedChatState {
  language: ChatLanguage | null
  messages: ChatMessage[]
}

export interface PersistenceConfig {
  enabled?: boolean
  storage?: 'local' | 'session'
  storageKey?: string
  maxMessages?: number
}

const DEFAULT_STORAGE_KEY = 'chatbot_sdk_state'
const DEFAULT_MAX_MESSAGES = 50

const getStorage = (kind: 'local' | 'session'): Storage | null => {
  if (typeof window === 'undefined') return null
  try {
    return kind === 'session' ? window.sessionStorage : window.localStorage
  } catch {
    return null
  }
}

export const loadChatState = (config: PersistenceConfig): PersistedChatState | null => {
  if (!config.enabled) return null
  const store = getStorage(config.storage ?? 'local')
  if (!store) return null

  try {
    const raw = store.getItem(config.storageKey ?? DEFAULT_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as {
      language?: ChatLanguage | null
      messages?: Array<Omit<ChatMessage, 'timestamp'> & { timestamp: string }>
    }
    const messages: ChatMessage[] = (parsed.messages ?? []).map((msg) => ({
      ...msg,
      timestamp: new Date(msg.timestamp),
    }))
    return {
      language: parsed.language ?? null,
      messages,
    }
  } catch {
    return null
  }
}

export const saveChatState = (
  config: PersistenceConfig,
  state: PersistedChatState,
): void => {
  if (!config.enabled) return
  const store = getStorage(config.storage ?? 'local')
  if (!store) return

  try {
    const max = config.maxMessages ?? DEFAULT_MAX_MESSAGES
    const trimmed = state.messages
      .filter((m) => !m.isStreaming)
      .slice(-max)
      .map((m) => ({
        ...m,
        timestamp: m.timestamp instanceof Date ? m.timestamp.toISOString() : m.timestamp,
      }))
    store.setItem(
      config.storageKey ?? DEFAULT_STORAGE_KEY,
      JSON.stringify({ language: state.language, messages: trimmed }),
    )
  } catch {
    // Ignore storage quota / private-browsing errors
  }
}

export const clearChatState = (config: PersistenceConfig): void => {
  const store = getStorage(config.storage ?? 'local')
  if (!store) return
  try {
    store.removeItem(config.storageKey ?? DEFAULT_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}
