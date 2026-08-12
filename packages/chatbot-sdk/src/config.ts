import type { ChatEngine, ChatLanguage } from './services/chat/types'
import type { ChatUser } from './services/chat/types'
import { createChatService, type ChatService } from './services/chat/ChatService'
import { botGreeting as enGreeting, languageConfirm as enConfirm } from './services/chat/replies.en'
import { botGreeting as bnGreeting, languageConfirm as bnConfirm } from './services/chat/replies.bn'
import type { ThemeVars } from './theme'

export type { ChatUser } from './services/chat/types'

/** Per-project identity + copy. Everything here is overridable per host. */
export interface ChatBranding {
  name?: string
  avatarUrl?: string
  statusText?: string
  greeting?: Partial<Record<ChatLanguage, string>>
  languageConfirm?: Partial<Record<ChatLanguage, string>>
  voiceWelcome?: Partial<Record<ChatLanguage, string>>
  quickReplies?: Partial<Record<ChatLanguage, string[]>>
  liveLabel?: string
  demoLabel?: string
}

/** Cheap layout toggles — covers most design variations without new components. */
export interface ChatFeatures {
  voice?: boolean
  languageSelect?: boolean
  quickReplies?: boolean
}

export interface ChatSdkConfig {
  /** CSS selector or element to mount the widget into. */
  container: string | HTMLElement
  /** Custom reply engine (your logic). Highest priority. */
  engine?: ChatEngine
  /** Built-in engine: 'mock' | 'api' | 'gemini'. Ignored when `engine` is set. */
  engineMode?: 'mock' | 'api' | 'gemini'
  apiUrl?: string
  apiKey?: string
  model?: string
  systemPrompt?: string
  /** Resolve the current user for personalization, or omit for guests. */
  getUser?: () => ChatUser | null
  branding?: ChatBranding
  /** CSS custom-property overrides, e.g. { '--chatbot-primary': '#00838f' }. */
  theme?: { vars?: ThemeVars }
  languages?: ChatLanguage[]
  features?: ChatFeatures
  position?: 'bottom-right' | 'bottom-left'
  zIndex?: number
  /** Force the header status tag to "live" (defaults to the engine's isLive). */
  isLive?: boolean
}

export interface ResolvedChatConfig {
  service: ChatService
  getUser?: () => ChatUser | null
  branding: {
    name: string
    avatarUrl?: string
    statusText: string
    greeting: Record<ChatLanguage, string>
    languageConfirm: Record<ChatLanguage, string>
    voiceWelcome: Record<ChatLanguage, string>
    quickReplies: Record<ChatLanguage, string[]>
    liveLabel: string
    demoLabel: string
  }
  theme: { vars?: ThemeVars }
  languages: ChatLanguage[]
  features: {
    voice: boolean
    languageSelect: boolean
    quickReplies: boolean
  }
  position: 'bottom-right' | 'bottom-left'
  zIndex: number
  isLive: boolean
  engineMode: string
}

const DEFAULT_LANGUAGES: ChatLanguage[] = ['en', 'bn']
const DEFAULT_LIVE_LABEL = 'AI Live'
const DEFAULT_DEMO_LABEL = 'Demo'

const DEFAULT_QUICK_REPLIES: Record<ChatLanguage, string[]> = {
  en: ['Account opening', 'Loan', 'Credit card', 'Branch / ATM', 'Rates', 'Call Center'],
  bn: ['একাউন্ট খোলা', 'লোন', 'ক্রেডিট কার্ড', 'ব্রাঞ্চ / এটিএম', 'রেট', 'কল সেন্টার'],
}

const DEFAULT_VOICE_WELCOME: Record<ChatLanguage, string> = {
  en: 'Hello! I am TBL Nondini, your virtual assistant for Trust Bank. How can I help you today?',
  bn: 'হ্যালো! আমি টিবিএল নন্দিনী, ট্রাস্ট ব্যাংকের ভার্চুয়াল সহকারী। আপনাকে কীভাবে সাহায্য করতে পারি?',
}

export const resolveConfig = (input: ChatSdkConfig): ResolvedChatConfig => {
  const languages = input.languages?.length ? input.languages : DEFAULT_LANGUAGES
  const service = createChatService({
    engine: input.engine,
    engineMode: input.engineMode,
    apiUrl: input.apiUrl,
    apiKey: input.apiKey,
    model: input.model,
    systemPrompt: input.systemPrompt,
  })
  const branding = input.branding ?? {}

  return {
    service,
    getUser: input.getUser,
    branding: {
      name: branding.name ?? 'TBL Nondini',
      avatarUrl: branding.avatarUrl,
      statusText: branding.statusText ?? 'Online',
      greeting: {
        en: branding.greeting?.en ?? enGreeting,
        bn: branding.greeting?.bn ?? bnGreeting,
      },
      languageConfirm: {
        en: branding.languageConfirm?.en ?? enConfirm,
        bn: branding.languageConfirm?.bn ?? bnConfirm,
      },
      voiceWelcome: {
        en: branding.voiceWelcome?.en ?? DEFAULT_VOICE_WELCOME.en,
        bn: branding.voiceWelcome?.bn ?? DEFAULT_VOICE_WELCOME.bn,
      },
      quickReplies: {
        en: branding.quickReplies?.en ?? DEFAULT_QUICK_REPLIES.en,
        bn: branding.quickReplies?.bn ?? DEFAULT_QUICK_REPLIES.bn,
      },
      liveLabel: branding.liveLabel ?? DEFAULT_LIVE_LABEL,
      demoLabel: branding.demoLabel ?? DEFAULT_DEMO_LABEL,
    },
    theme: input.theme ?? {},
    languages,
    features: {
      voice: input.features?.voice ?? true,
      languageSelect: input.features?.languageSelect ?? true,
      quickReplies: input.features?.quickReplies ?? true,
    },
    position: input.position ?? 'bottom-right',
    zIndex: input.zIndex ?? 1000,
    isLive: input.isLive ?? service.isLive,
    engineMode: service.mode,
  }
}