import { detectIntent } from '../intents/classifier'
import { intents as enIntents, fallbackReplies as enFallbackReplies } from '../replies.en'
import { intents as bnIntents, fallbackReplies as bnFallbackReplies } from '../replies.bn'
import type { ChatEngine, ChatEngineRequest, ChatEngineResponse, ChatLanguage, IntentId } from '../types'

export interface IntentReply {
  id: IntentId
  keywords: string[]
  replies: string[]
}

const pickReply = (set: IntentReply[], id: IntentId): string | undefined => {
  const intent = set.find((entry) => entry.id === id)
  if (!intent || intent.replies.length === 0) return undefined
  return intent.replies[0]
}

const pickFallback = (language: ChatLanguage): string =>
  (language === 'bn' ? bnFallbackReplies[0] : enFallbackReplies[0]) ?? ''

const attachmentAck = (language: ChatLanguage): string =>
  language === 'bn'
    ? 'আপনার ফাইলটি পেয়েছি 📎 আমাদের টিম এটি যাচাই করে শীঘ্রই আপনার সাথে যোগাযোগ করবে।'
    : 'Thanks, I received your attachment 📎 Our team will review it and get back to you shortly.'

/**
 * Rule-based offline engine — bilingual (English / Bangla / Banglish).
 * Replies in the user-selected language (`request.language`); the intent is
 * detected from the typed text via the shipped keyword dataset. Swap in a real
 * LLM / backend by providing your own `engine` to initChat().
 */
export class MockEngine implements ChatEngine {
  async respond(request: ChatEngineRequest): Promise<ChatEngineResponse> {
    const text = request.text.trim()
    const { id } = detectIntent(text)
    const language = request.language ?? 'en'
    const set = language === 'bn' ? bnIntents : enIntents

    let reply = pickReply(set, id) ?? pickFallback(language)

    if (request.hasAttachments) {
      const ack = attachmentAck(language)
      reply = text ? `${ack}\n\n${reply}` : ack
    }

    return { text: reply, language }
  }
}