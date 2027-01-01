import type {
  ChatAction,
  ChatEngine,
  ChatLanguage,
  ChatMessage,
  ChatUser,
} from './services/chat/types'
import { createChatService, type ChatService } from './services/chat/ChatService'
import type { ApiEngineConfig } from './services/chat/engine/ApiEngine'
import type { ChatRule } from './services/chat/engine/RuleEngine'
import { botGreeting as enGreeting, languageConfirm as enConfirm } from './services/chat/replies.en'
import { botGreeting as bnGreeting, languageConfirm as bnConfirm } from './services/chat/replies.bn'
import type { PersistenceConfig } from './services/storage/persistence'
import type { ThemeVars } from './theme'

export type { ChatUser } from './services/chat/types'

export interface LanguageLabel {
  native: string
  note?: string
}

/** Per-project identity + copy. Everything here is overridable per host. */
export interface ChatBranding {
  /** Bot display name shown in the header and avatar fallback. */
  name?: string
  avatarUrl?: string
  statusText?: string
  greeting?: Partial<Record<string, string>>
  languageConfirm?: Partial<Record<string, string>>
  voiceWelcome?: Partial<Record<string, string>>
  quickReplies?: Partial<Record<string, string[]>>
  placeholders?: Partial<Record<string, string>>
  languageLabels?: Partial<Record<string, LanguageLabel>>
  liveLabel?: string
  demoLabel?: string
}

/** Feature toggles — covers most UX variations without custom components. */
export interface ChatFeatures {
  voice?: boolean
  languageSelect?: boolean
  quickReplies?: boolean
  attachments?: boolean
  clearChat?: boolean
}

/** Lifecycle and analytics hooks for host applications. */
export interface ChatCallbacks {
  onOpen?: () => void
  onClose?: () => void
  onMessageSend?: (message: ChatMessage) => void
  onMessageReceive?: (message: ChatMessage) => void
  onActionClick?: (action: ChatAction) => void
  onLanguageChange?: (language: ChatLanguage) => void
  onError?: (error: Error) => void
}

export interface ChatSdkConfig extends ChatCallbacks {
  /** CSS selector or element to mount the widget into. */
  container: string | HTMLElement
  /** Custom reply engine (your logic). Highest priority. */
  engine?: ChatEngine
  /** Built-in engine: 'mock' | 'rules' | 'api' | 'gemini' | 'openai'. Ignored when `engine` is set. */
  engineMode?: 'mock' | 'rules' | 'api' | 'gemini' | 'openai'
  apiUrl?: string
  headers?: ApiEngineConfig['headers']
  timeoutMs?: number
  retries?: number
  baseUrl?: string
  apiKey?: string
  model?: string
  systemPrompt?: string
  rules?: ChatRule[]
  /** Resolve the current user for personalization, or omit for guests. */
  getUser?: () => ChatUser | null
  branding?: ChatBranding
  /** CSS custom-property overrides, e.g. { '--chatbot-primary': '#0f62fe' }. */
  theme?: { vars?: ThemeVars }
  languages?: ChatLanguage[]
  features?: ChatFeatures
  persistence?: PersistenceConfig
  position?: 'bottom-right' | 'bottom-left'
  zIndex?: number
  /** Mount inside Shadow DOM for full CSS isolation (default: true). */
  shadowDom?: boolean
  /** Text direction for RTL/LTR layouts (default: 'auto'). */
  dir?: 'ltr' | 'rtl' | 'auto'
  /** Max size per attachment in bytes (default: 5 MB). */
  maxAttachmentSizeBytes?: number
  /** Optional MIME type / extension allowlist (e.g. ['image/*', '.pdf']). */
  allowedAttachmentTypes?: string[]
  /** Force the header status tag to "live" (defaults to the engine's isLive). */
  isLive?: boolean
}

export interface ResolvedChatConfig extends ChatCallbacks {
  service: ChatService
  getUser?: () => ChatUser | null
  branding: {
    name: string
    avatarUrl?: string
    statusText: string
    greeting: Record<string, string>
    languageConfirm: Record<string, string>
    voiceWelcome: Record<string, string>
    quickReplies: Record<string, string[]>
    placeholders: Record<string, string>
    languageLabels: Record<string, LanguageLabel>
    liveLabel: string
    demoLabel: string
  }
  theme: { vars?: ThemeVars }
  languages: ChatLanguage[]
  features: {
    voice: boolean
    languageSelect: boolean
    quickReplies: boolean
    attachments: boolean
    clearChat: boolean
  }
  persistence: Required<PersistenceConfig>
  position: 'bottom-right' | 'bottom-left'
  zIndex: number
  shadowDom: boolean
  dir: 'ltr' | 'rtl' | 'auto'
  maxAttachmentSizeBytes: number
  allowedAttachmentTypes?: string[]
  isLive: boolean
  engineMode: string
}

const DEFAULT_LANGUAGES: ChatLanguage[] = ['en', 'bn']
const DEFAULT_LIVE_LABEL = 'AI Live'
const DEFAULT_DEMO_LABEL = 'Demo'

const DEFAULT_QUICK_REPLIES: Record<string, string[]> = {
  en: ['Help', 'Pricing', 'Order status', 'Contact support'],
  bn: ['সাহায্য', 'দাম জানুন', 'অর্ডার স্ট্যাটাস', 'যোগাযোগ'],
}

const DEFAULT_VOICE_WELCOME: Record<string, string> = {
  en: 'Hello! I am your virtual assistant. How can I help you today?',
  bn: 'হ্যালো! আমি আপনার ভার্চুয়াল সহকারী। আজ আপনাকে কীভাবে সাহায্য করতে পারি?',
}

const DEFAULT_PLACEHOLDERS: Record<string, string> = {
  en: 'Type your message...',
  bn: 'আপনার বার্তা লিখুন...',
}

const DEFAULT_LANGUAGE_LABELS: Record<string, LanguageLabel> = {
  en: { native: 'English', note: 'English' },
  bn: { native: 'বাংলা', note: 'Bangla' },
}

export const resolveConfig = (input: ChatSdkConfig): ResolvedChatConfig => {
  const languages = input.languages?.length ? input.languages : DEFAULT_LANGUAGES
  const service = createChatService({
    engine: input.engine,
    engineMode: input.engineMode,
    apiUrl: input.apiUrl,
    headers: input.headers,
    timeoutMs: input.timeoutMs,
    retries: input.retries,
    baseUrl: input.baseUrl,
    apiKey: input.apiKey,
    model: input.model,
    systemPrompt: input.systemPrompt,
    rules: input.rules,
  })
  const branding = input.branding ?? {}

  const customLangLabels: Record<string, LanguageLabel> = {}
  for (const [k, v] of Object.entries(branding.languageLabels ?? {})) {
    if (v) customLangLabels[k] = v
  }

  return {
    service,
    getUser: input.getUser,
    branding: {
      name: branding.name ?? 'Support Assistant',
      avatarUrl: branding.avatarUrl,
      statusText: branding.statusText ?? 'Online',
      greeting: {
        en: enGreeting,
        bn: bnGreeting,
        ...(branding.greeting as Record<string, string> | undefined),
      },
      languageConfirm: {
        en: enConfirm,
        bn: bnConfirm,
        ...(branding.languageConfirm as Record<string, string> | undefined),
      },
      voiceWelcome: {
        ...DEFAULT_VOICE_WELCOME,
        ...(branding.voiceWelcome as Record<string, string> | undefined),
      },
      quickReplies: {
        ...DEFAULT_QUICK_REPLIES,
        ...(branding.quickReplies as Record<string, string[]> | undefined),
      },
      placeholders: {
        ...DEFAULT_PLACEHOLDERS,
        ...(branding.placeholders as Record<string, string> | undefined),
      },
      languageLabels: {
        ...DEFAULT_LANGUAGE_LABELS,
        ...customLangLabels,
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
      attachments: input.features?.attachments ?? true,
      clearChat: input.features?.clearChat ?? true,
    },
    persistence: {
      enabled: input.persistence?.enabled ?? false,
      storage: input.persistence?.storage ?? 'local',
      storageKey: input.persistence?.storageKey ?? 'chatbot_sdk_state',
      maxMessages: input.persistence?.maxMessages ?? 50,
    },
    position: input.position ?? 'bottom-right',
    zIndex: input.zIndex ?? 1000,
    shadowDom: input.shadowDom ?? true,
    dir: input.dir ?? 'auto',
    maxAttachmentSizeBytes: input.maxAttachmentSizeBytes ?? 5 * 1024 * 1024,
    allowedAttachmentTypes: input.allowedAttachmentTypes,
    isLive: input.isLive ?? service.isLive,
    engineMode: service.mode,
    onOpen: input.onOpen,
    onClose: input.onClose,
    onMessageSend: input.onMessageSend,
    onMessageReceive: input.onMessageReceive,
    onActionClick: input.onActionClick,
    onLanguageChange: input.onLanguageChange,
    onError: input.onError,
  }
}
