export type ChatSender = 'user' | 'bot'

export type ChatLanguage = 'en' | 'bn'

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
  kind: 'secure' | 'external' | 'onboarding'
  url: string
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
  sources?: ChatCitation[]
  timestamp: Date
  isVoice?: boolean
}

export type IntentId =
  | 'greeting'
  | 'aboutBank'
  | 'account'
  | 'savings'
  | 'fixedDeposit'
  | 'loan'
  | 'homeLoan'
  | 'card'
  | 'branch'
  | 'contact'
  | 'rates'
  | 'app'
  | 'payroll'
  | 'islamic'
  | 'sme'
  | 'remittance'
  | 'document'
  | 'thanks'
  | 'bye'
  | 'fallback'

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
  /** The language the user selected for replies ('en' | 'bn'). */
  language?: ChatLanguage
  /** Previous conversation turns (oldest → newest), before the current message. */
  history?: ChatTurn[]
  /** Attachments on the current message, for engines that can read them. */
  attachments?: ChatAttachment[]
  /** Authenticated user (null/undefined when the visitor is logged out). */
  user?: ChatUser | null
  /** Retrieved document context for grounded (RAG) answers. */
  context?: ChatRetrievalContext
}

export interface ChatEngineResponse {
  text: string
  language: ChatLanguage
  actions?: ChatAction[]
  sources?: ChatCitation[]
}

/**
 * Contract every reply engine must implement.
 * The UI only talks to the engine through the configured service, so swapping
 * the mock for a real API later is a configuration change, not a UI rewrite.
 */
export interface ChatEngine {
  respond(request: ChatEngineRequest): Promise<ChatEngineResponse>
}