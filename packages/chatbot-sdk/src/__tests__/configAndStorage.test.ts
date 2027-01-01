import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resolveConfig } from '../config'
import { applyTheme, DEFAULT_THEME } from '../theme'
import { injectStyles } from '../styles'
import { clearChatState, loadChatState, saveChatState } from '../services/storage/persistence'

describe('config, theme, styles, and persistence', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  it('resolves neutral defaults with no Trust Bank references', () => {
    const cfg = resolveConfig({ container: '#chat' })
    expect(cfg.branding.name).toBe('Support Assistant')
    expect(cfg.branding.name).not.toMatch(/trust|nondini|tbl/i)
    expect(cfg.features.attachments).toBe(true)
    expect(cfg.features.clearChat).toBe(true)
    expect(cfg.persistence.enabled).toBe(false)
  })

  it('merges custom branding, languages, languageLabels, and callbacks', () => {
    const onOpen = vi.fn()
    const cfg = resolveConfig({
      container: '#chat',
      languages: ['en', 'es'],
      branding: {
        name: 'ShopBot',
        languageLabels: {
          es: { native: 'Español', note: 'Spanish' },
          fr: undefined,
        },
        placeholders: { es: 'Escribe...' },
      },
      onOpen,
    })
    expect(cfg.branding.name).toBe('ShopBot')
    expect(cfg.languages).toEqual(['en', 'es'])
    expect(cfg.branding.languageLabels.es?.native).toBe('Español')
    expect(cfg.branding.placeholders.es).toBe('Escribe...')
    cfg.onOpen?.()
    expect(onOpen).toHaveBeenCalledTimes(1)
  })

  it('applies theme variables and injects styles once', () => {
    const el = document.createElement('div')
    applyTheme(el)
    expect(el.style.getPropertyValue('--chatbot-primary')).toBe(DEFAULT_THEME['--chatbot-primary'])

    applyTheme(el, { '--chatbot-primary': '#0f62fe' })
    expect(el.style.getPropertyValue('--chatbot-primary')).toBe('#0f62fe')

    injectStyles()
    injectStyles()
    expect(document.querySelectorAll('style[data-chatbot-sdk]').length).toBe(1)
  })

  it('persists, loads, trims, and clears chat state safely', () => {
    expect(loadChatState({ enabled: false })).toBeNull()
    saveChatState({ enabled: false }, { language: 'en', messages: [] })

    const cfg = { enabled: true, storage: 'local' as const, storageKey: 'test_key', maxMessages: 2 }
    expect(loadChatState(cfg)).toBeNull()

    const now = new Date('2027-01-01T12:00:00Z')
    saveChatState(cfg, {
      language: 'en',
      messages: [
        { id: '1', sender: 'user', text: 'a', timestamp: now },
        { id: '2', sender: 'bot', text: 'b', timestamp: now },
        { id: '3', sender: 'user', text: 'c', timestamp: now },
        { id: '4', sender: 'bot', text: 'streaming', timestamp: now, isStreaming: true },
      ],
    })

    const loaded = loadChatState(cfg)
    expect(loaded?.language).toBe('en')
    expect(loaded?.messages).toHaveLength(2)
    expect(loaded?.messages[0].id).toBe('2')

    const sessionCfg = { enabled: true, storage: 'session' as const, storageKey: 'sess_key' }
    saveChatState(sessionCfg, { language: 'bn', messages: [] })
    expect(loadChatState(sessionCfg)?.language).toBe('bn')
    clearChatState(sessionCfg)
    expect(loadChatState(sessionCfg)).toBeNull()

    localStorage.setItem('test_key', '{bad json')
    expect(loadChatState(cfg)).toBeNull()
  })

  it('handles storage errors gracefully', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceeded')
    })
    const rmSpy = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('Blocked')
    })
    expect(() =>
      saveChatState({ enabled: true }, { language: null, messages: [] }),
    ).not.toThrow()
    expect(() => clearChatState({ enabled: true })).not.toThrow()
    spy.mockRestore()
    rmSpy.mockRestore()

    const desc = Object.getOwnPropertyDescriptor(window, 'localStorage')
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('SecurityError')
      },
    })
    expect(loadChatState({ enabled: true })).toBeNull()
    if (desc) Object.defineProperty(window, 'localStorage', desc)
  })
})
