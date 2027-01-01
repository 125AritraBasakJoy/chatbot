const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:'])

/**
 * Sanitizes URLs rendered in action buttons, citations, and markdown links.
 * Allows relative paths ('/', '#') and safe protocols ('http:', 'https:', 'mailto:').
 * Blocks 'javascript:', 'vbscript:', 'data:', etc.
 */
export const sanitizeUrl = (raw?: string): string | undefined => {
  if (!raw) return undefined
  const trimmed = raw.trim()
  if (!trimmed) return undefined

  if (trimmed.startsWith('#') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return trimmed
  }

  try {
    const parsed = new URL(trimmed, 'https://placeholder.invalid')
    if (trimmed.startsWith('//')) return undefined
    if (SAFE_PROTOCOLS.has(parsed.protocol)) {
      return trimmed
    }
  } catch {
    return undefined
  }

  return undefined
}
