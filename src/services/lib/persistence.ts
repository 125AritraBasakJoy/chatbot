const PREFIX = 'tbl-demo:'

const key = (name: string) => `${PREFIX}${name}`

/**
 * Namespaced localStorage adapter. This is the swap point for a future
 * backend-backed store — keep these signatures stable and replace the
 * implementation with HTTP calls later.
 */
export const storageGet = <T>(name: string): T | null => {
  try {
    const raw = localStorage.getItem(key(name))
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export const storageSet = <T>(name: string, value: T): void => {
  try {
    localStorage.setItem(key(name), JSON.stringify(value))
  } catch {
    // storage full or unavailable — ignore in demo
  }
}

export const storageRemove = (name: string): void => {
  try {
    localStorage.removeItem(key(name))
  } catch {
    // ignore
  }
}