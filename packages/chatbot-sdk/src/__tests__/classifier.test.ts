import { describe, expect, it } from 'vitest'
import {
  containsBangla,
  detectIntent,
  isLanguageSelectionRequest,
} from '../services/chat/intents/classifier'

describe('classifier', () => {
  it('detects Bangla Unicode characters', () => {
    expect(containsBangla('হ্যালো')).toBe(true)
    expect(containsBangla('Hello')).toBe(false)
  })

  it('detects language selection requests in English and Bangla', () => {
    expect(isLanguageSelectionRequest('change language')).toBe(true)
    expect(isLanguageSelectionRequest('Select your language please')).toBe(true)
    expect(isLanguageSelectionRequest('ভাষা পরিবর্তন')).toBe(true)
    expect(isLanguageSelectionRequest('show sneakers')).toBe(false)
  })

  it('detects intents across Bangla, Banglish, English, empty, and custom sets', () => {
    expect(detectIntent('')).toEqual({ id: 'fallback', language: 'en' })
    expect(detectIntent(undefined as unknown as string)).toEqual({ id: 'fallback', language: 'en' })
    expect(detectIntent('হ্যালো কেমন আছেন')).toEqual({ id: 'greeting', language: 'bn' })
    expect(detectIntent('বাংলা অজানা প্রশ্ন')).toEqual({ id: 'fallback', language: 'bn' })
    expect(detectIntent('kivabe order korbo')).toEqual({ id: 'help', language: 'bn' })
    expect(detectIntent('hi there')).toEqual({ id: 'greeting', language: 'en' })
    expect(detectIntent('completely unknown query')).toEqual({ id: 'fallback', language: 'en' })

    const custom = {
      en: [{ id: 'sales', keywords: ['revenue'] }],
      bn: [{ id: 'sales', keywords: ['বিক্রি'] }],
    }
    expect(detectIntent('monthly revenue', custom)).toEqual({ id: 'sales', language: 'en' })
    expect(detectIntent('মাসিক বিক্রি', custom)).toEqual({ id: 'sales', language: 'bn' })
  })
})
