import { intents as enIntents } from '../replies.en'
import { intents as bnIntents } from '../replies.bn'
import type { ChatLanguage, IntentId } from '../types'

const BANGLA_RANGE = /[\u0980-\u09FF]/

export const containsBangla = (text: string): boolean => BANGLA_RANGE.test(text)

/** Detects a request to show/change the chat language (English or Bangla). */
export const isLanguageSelectionRequest = (text: string): boolean => {
  const lower = text.toLowerCase().trim()
  return (
    /\b(select|choose|change|switch|pick)\s+(a\s+|the\s+|your\s+|my\s+)?language\b/i.test(
      lower,
    ) || lower.includes('ভাষা')
  )
}

const matchIntent = (text: string, set: { id: IntentId; keywords: string[] }[]): IntentId | null => {
  const lower = text.toLowerCase()
  for (const intent of set) {
    if (intent.keywords.some((keyword) => lower.includes(keyword.toLowerCase()))) {
      return intent.id
    }
  }
  return null
}

export interface IntentResult {
  id: IntentId
  language: ChatLanguage
}

/**
 * Resolves the intent and the reply language.
 * Priority: Bangla script → Bangla keywords; then Banglish keywords (Bangla in
 * Latin script); then English keywords; otherwise fallback.
 */
export const detectIntent = (text: string): IntentResult => {
  const lower = (text ?? '').trim()
  if (!lower) return { id: 'fallback', language: 'en' }

  if (containsBangla(lower)) {
    return { id: matchIntent(lower, bnIntents) ?? 'fallback', language: 'bn' }
  }

  // Banglish — scanned before English so "kivabe account khulbo" replies in Bangla.
  const banglish = matchIntent(lower, bnIntents)
  if (banglish) return { id: banglish, language: 'bn' }

  const english = matchIntent(lower, enIntents)
  if (english) return { id: english, language: 'en' }

  return { id: 'fallback', language: 'en' }
}