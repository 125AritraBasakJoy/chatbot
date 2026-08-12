export { initChat } from './init'
export type { ChatInstance, ChatApi } from './init'
export { createChatService } from './services/chat/ChatService'
export type { ChatService, ChatServiceOptions } from './services/chat/ChatService'

export { MockEngine } from './services/chat/engine/MockEngine'
export { ApiEngine } from './services/chat/engine/ApiEngine'
export { GeminiEngine } from './services/chat/engine/GeminiEngine'
export type { GeminiEngineConfig } from './services/chat/engine/GeminiEngine'

export { detectIntent, containsBangla, isLanguageSelectionRequest } from './services/chat/intents/classifier'

export { intents as enIntents, fallbackReplies as enFallbackReplies } from './services/chat/replies.en'
export { intents as bnIntents, fallbackReplies as bnFallbackReplies } from './services/chat/replies.bn'

export type {
  ChatAction,
  ChatAttachment,
  ChatCitation,
  ChatEngine,
  ChatEngineRequest,
  ChatEngineResponse,
  ChatLanguage,
  ChatMessage,
  ChatRetrievalContext,
  ChatSender,
  ChatTurn,
  ChatUser,
  IntentId,
} from './services/chat/types'

export type { ChatSdkConfig, ChatBranding, ChatFeatures, ResolvedChatConfig } from './config'
export { DEFAULT_THEME } from './theme'
export type { ThemeVars } from './theme'