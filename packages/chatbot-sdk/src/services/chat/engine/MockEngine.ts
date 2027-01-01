import { detectIntent } from '../intents/classifier'
import { intents as defaultEnIntents, fallbackReplies as defaultEnFallbacks, type IntentReply } from '../replies.en'
import { intents as defaultBnIntents, fallbackReplies as defaultBnFallbacks } from '../replies.bn'
import { RuleEngine, type ChatRule } from './RuleEngine'
import type { ChatEngine, ChatEngineRequest, ChatEngineResponse, ChatLanguage, IntentId } from '../types'

export type { IntentReply }

export interface MockEngineConfig {
  intents?: Partial<Record<string, IntentReply[]>>
  fallbackReplies?: Partial<Record<string, string[]>>
  /** Optional deterministic rules evaluated before keyword matching. */
  rules?: ChatRule[]
}

const pickIntent = (set: IntentReply[], id: IntentId): IntentReply | undefined =>
  set.find((entry) => entry.id === id)

const attachmentAck = (language: ChatLanguage): string =>
  language === 'bn'
    ? 'আপনার ফাইলটি পেয়েছি 📎 আমাদের টিম এটি যাচাই করে শীঘ্রই আপনার সাথে যোগাযোগ করবে।'
    : 'Thanks, I received your attachment 📎 Our team will review it and get back to you shortly.'

/**
 * Rule-based offline engine — works with zero AI keys.
 * Supports custom intents, dynamic rule handlers (e.g. e-commerce order/sales
 * lookups), and bilingual defaults (English / Bangla / Banglish).
 */
export class MockEngine implements ChatEngine {
  private readonly customIntents?: Partial<Record<string, IntentReply[]>>
  private readonly customFallbacks?: Partial<Record<string, string[]>>
  private readonly ruleEngine?: RuleEngine

  constructor(config: MockEngineConfig = {}) {
    this.customIntents = config.intents
    this.customFallbacks = config.fallbackReplies
    if (config.rules && config.rules.length > 0) {
      this.ruleEngine = new RuleEngine({ rules: config.rules })
    }
  }

  async respond(request: ChatEngineRequest): Promise<ChatEngineResponse> {
    const text = request.text.trim()
    const language = request.language ?? 'en'

    if (this.ruleEngine) {
      const ruleResult = await this.ruleEngine.respond(request)
      // RuleEngine returns a matching rule's result; if it fell back, continue to intents.
      const isDefaultFallback =
        ruleResult.text ===
        "I couldn't find a matching command or data for that query. Try asking in another way." ||
        ruleResult.text === 'দুঃখিত, এই প্রশ্নের জন্য কোনো নিয়ম বা তথ্য পাওয়া যায়নি।'
      if (!isDefaultFallback) {
        return ruleResult
      }
    }

    const enSet = this.customIntents?.en ?? defaultEnIntents
    const bnSet = this.customIntents?.bn ?? defaultBnIntents
    const { id } = detectIntent(text, { en: enSet, bn: bnSet })

    const activeSet = this.customIntents?.[language] ?? (language === 'bn' ? bnSet : enSet)
    const matched = pickIntent(activeSet, id)

    if (matched?.handler) {
      return matched.handler(request)
    }

    const fallbacks =
      this.customFallbacks?.[language] ??
      (language === 'bn' ? defaultBnFallbacks : defaultEnFallbacks)
    let reply = matched?.replies[0] ?? fallbacks[0] ?? ''

    if (request.hasAttachments) {
      const ack = attachmentAck(language)
      reply = text ? `${ack}\n\n${reply}` : ack
    }

    return { text: reply, language }
  }
}
