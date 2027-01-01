export { initChat } from './init'
export type { ChatInstance, ChatApi } from './init'
export { createChatService } from './services/chat/ChatService'
export type { ChatService, ChatServiceOptions } from './services/chat/ChatService'

export { MockEngine } from './services/chat/engine/MockEngine'
export type { MockEngineConfig, IntentReply } from './services/chat/engine/MockEngine'
export { RuleEngine } from './services/chat/engine/RuleEngine'
export type { ChatRule, RuleEngineConfig, RuleMatcher } from './services/chat/engine/RuleEngine'
export { ApiEngine } from './services/chat/engine/ApiEngine'
export type { ApiEngineConfig } from './services/chat/engine/ApiEngine'
export { GeminiEngine } from './services/chat/engine/GeminiEngine'
export type { GeminiEngineConfig } from './services/chat/engine/GeminiEngine'
export { OpenAICompatibleEngine } from './services/chat/engine/OpenAICompatibleEngine'
export type { OpenAICompatibleConfig } from './services/chat/engine/OpenAICompatibleEngine'

export {
  detectIntent,
  containsBangla,
  isLanguageSelectionRequest,
} from './services/chat/intents/classifier'
export type { DetectIntentOptions, IntentResult } from './services/chat/intents/classifier'

export { intents as enIntents, fallbackReplies as enFallbackReplies } from './services/chat/replies.en'
export { intents as bnIntents, fallbackReplies as bnFallbackReplies } from './services/chat/replies.bn'

export type {
  ChatAction,
  ChatAttachment,
  ChatCard,
  ChatCitation,
  ChatEngine,
  ChatEngineRequest,
  ChatEngineResponse,
  ChatEngineStreamChunk,
  ChatLanguage,
  ChatMessage,
  ChatRetrievalContext,
  ChatSender,
  ChatTurn,
  ChatUser,
  IntentId,
} from './services/chat/types'

export type {
  ChatSdkConfig,
  ChatBranding,
  ChatCallbacks,
  ChatFeatures,
  LanguageLabel,
  ResolvedChatConfig,
} from './config'
export type { PersistenceConfig } from './services/storage/persistence'
export { sanitizeUrl } from './utils/sanitize'
export { ChatSdkError } from './utils/errors'
export type { ChatErrorCode } from './utils/errors'
export { DEFAULT_THEME } from './theme'
export type { ThemeVars } from './theme'
