export type ChatSender = 'user' | 'bot'

/** Language code (e.g. 'en', 'bn', 'es', 'ar'). */
export type ChatLanguage = string

/** Intent identifier (built-in or custom). */
export type IntentId = string

/** Lightweight identity passed to engines. Host apps are free to attach more. */
export interface ChatUser {
  username: string
  displayName?: string
  role?: string
}

export interface ChatAttachment {
  id: string
  name: string
  type: string
  size: number
  url?: string
  dataUrl?: string
}

export interface ChatAction {
  id: string
  label: string
  kind: 'primary' | 'secondary' | 'secure' | 'external' | 'onboarding'
  url?: string
  /** Optional structured payload passed to `onActionClick` for in-page actions (e.g. add_to_cart). */
  payload?: Record<string, unknown>
}

export interface ChatCard {
  id: string
  title: string
  subtitle?: string
  price?: string
  badge?: string
  imageUrl?: string
  actions?: ChatAction[]
}

export interface ChatCitation {
  title: string
  url: string
}

export interface ChatMessage {
  id: string
  sender: ChatSender
  text?: string
  attachments?: ChatAttachment[]
  actions?: ChatAction[]
  cards?: ChatCard[]
  sources?: ChatCitation[]
  timestamp: Date
  isVoice?: boolean
  isStreaming?: boolean
  isError?: boolean
  retryText?: string
}

export interface ChatTurn {
  role: 'user' | 'model'
  text: string
}

/** Retrieved document excerpts passed to an LLM engine for grounded answers. */
export interface ChatRetrievalContext {
  chunks: { title: string; body: string; sourceUrl: string }[]
}

export interface ChatEngineRequest {
  text: string
  hasAttachments: boolean
  attachmentNames: string[]
  /** The language the user selected for replies (e.g. 'en' | 'bn'). */
  language?: ChatLanguage
  /** Previous conversation turns (oldest -> newest), before the current message. */
  history?: ChatTurn[]
  /** Attachments on the current message, for engines that can read them. */
  attachments?: ChatAttachment[]
  /** Authenticated user (null/undefined when the visitor is logged out). */
  user?: ChatUser | null
  /** Retrieved document context for grounded (RAG) answers. */
  context?: ChatRetrievalContext
  /** Optional AbortSignal to cancel in-flight requests. */
  signal?: AbortSignal
}

export interface ChatEngineResponse {
  text: string
  language: ChatLanguage
  actions?: ChatAction[]
  cards?: ChatCard[]
  sources?: ChatCitation[]
}

export interface ChatEngineStreamChunk {
  textDelta?: string
  done?: boolean
  language?: ChatLanguage
  actions?: ChatAction[]
  cards?: ChatCard[]
  sources?: ChatCitation[]
}

/**
 * Contract every reply engine must implement.
 * Implement `respond` for standard request/response, and optionally
 * `respondStream` for token-by-token streaming.
 */
export interface ChatEngine {
  respond(request: ChatEngineRequest): Promise<ChatEngineResponse>
  respondStream?(request: ChatEngineRequest): AsyncIterable<ChatEngineStreamChunk>
}
