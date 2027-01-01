import type {
  ChatEngine,
  ChatEngineRequest,
  ChatEngineResponse,
  ChatLanguage,
} from '../types'

export type RuleMatcher =
  | RegExp
  | string[]
  | ((request: ChatEngineRequest) => boolean)

export interface ChatRule {
  id: string
  match: RuleMatcher
  handle: (request: ChatEngineRequest) => ChatEngineResponse | Promise<ChatEngineResponse>
}

export interface RuleEngineConfig {
  rules: ChatRule[]
  fallback?: (request: ChatEngineRequest) => ChatEngineResponse | Promise<ChatEngineResponse>
}

const matchesRule = (matcher: RuleMatcher, request: ChatEngineRequest): boolean => {
  if (typeof matcher === 'function') return matcher(request)
  if (matcher instanceof RegExp) return matcher.test(request.text)
  const lower = request.text.toLowerCase()
  return matcher.some((keyword) => lower.includes(keyword.toLowerCase()))
}

const defaultFallback = (language: ChatLanguage): ChatEngineResponse => ({
  text:
    language === 'bn'
      ? 'দুঃখিত, এই প্রশ্নের জন্য কোনো নিয়ম বা তথ্য পাওয়া যায়নি।'
      : "I couldn't find a matching command or data for that query. Try asking in another way.",
  language,
})

/**
 * Deterministic, zero-AI engine for structured queries, e-commerce admin
 * analytics (e.g. "last month sales"), order status lookups, and FAQs.
 */
export class RuleEngine implements ChatEngine {
  private readonly rules: ChatRule[]
  private readonly fallback?: RuleEngineConfig['fallback']

  constructor(config: RuleEngineConfig) {
    this.rules = config.rules
    this.fallback = config.fallback
  }

  async respond(request: ChatEngineRequest): Promise<ChatEngineResponse> {
    for (const rule of this.rules) {
      if (matchesRule(rule.match, request)) {
        return rule.handle(request)
      }
    }
    if (this.fallback) {
      return this.fallback(request)
    }
    return defaultFallback(request.language ?? 'en')
  }
}
