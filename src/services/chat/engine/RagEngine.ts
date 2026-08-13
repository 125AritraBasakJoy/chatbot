import { contentRepository } from '../../content/ContentRepository'
import { retrieveDocuments } from '../retrieval/retrieval'
import { DocumentAnswerEngine } from './DocumentAnswerEngine'
import { SYSTEM_PROMPT } from './geminiPrompt'
import { GeminiEngine, containsBangla, type ChatEngine, type ChatEngineRequest, type ChatEngineResponse } from '@125aritrabasakjoy/chatbot-sdk'

import { isCompetitorBankQuery } from '../retrieval/retrieval'

const geminiApiKey = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim()

const NO_EVIDENCE_EN =
  'I could not find a specific answer to that in Trust Bank\u2019s documents yet. Please call 16201 / 09611016201 (24/7) or visit a branch for precise help.'
const NO_EVIDENCE_BN =
  'ট্রাস্ট ব্যাংকের নথিতে এ প্রশ্নের নির্দিষ্ট উত্তর এখনও পাইনি। সঠিক সহায়তার জন্য ১৬২০১ / ০৯৬১১০১৬২০১ (২৪/৭) কল করুন বা শাখায় আসুন।'

const COMPETITOR_DISCLAIMER_EN =
  'I am the official Trust Bank PLC virtual assistant. I can only provide information and services related to Trust Bank PLC. For information regarding other banks, please visit their official website or contact their customer support.'
const COMPETITOR_DISCLAIMER_BN =
  'আমি ট্রাস্ট ব্যাংক পিএলসির অফিশিয়াল ভার্চুয়াল সহকারী। আমি শুধুমাত্র ট্রাস্ট ব্যাংক পিএলসির সেবা ও পণ্য সংক্রান্ত তথ্য প্রদান করতে পারি। অন্যান্য ব্যাংকের তথ্যের জন্য অনুগ্রহ করে তাদের নিজস্ব ওয়েবসাইট বা কাস্টমার কেয়ারে যোগাযোগ করুন।'

/**
 * Tier 1 — Public Information Assistant (RAG).
 * Retrieves relevant content from the (Admin-Cockpit-managed) corpus and either:
 *  - grounds a Gemini answer on the excerpts (live, with citations), or
 *  - falls back to a cited document excerpt when no API key is configured.
 * Always bilingual and grounded only in TBL's own documents.
 */
export class RagEngine implements ChatEngine {
  async respond(request: ChatEngineRequest): Promise<ChatEngineResponse> {
    const language: ChatEngineResponse['language'] =
      request.language ?? (containsBangla(request.text) ? 'bn' : 'en')

    if (isCompetitorBankQuery(request.text)) {
      return {
        text: language === 'bn' ? COMPETITOR_DISCLAIMER_BN : COMPETITOR_DISCLAIMER_EN,
        language,
      }
    }

    const docs = contentRepository.published()
    const hits = retrieveDocuments(request.text, docs, 3)

    if (hits.length === 0) {
      return {
        text: language === 'bn' ? NO_EVIDENCE_BN : NO_EVIDENCE_EN,
        language,
      }
    }

    const context = {
      chunks: hits.map((hit) => ({
        title: hit.item.title,
        body: hit.item.body,
        sourceUrl: hit.item.sourceUrl,
      })),
    }

    if (geminiApiKey) {
      try {
        const gemini = new GeminiEngine({
          apiKey: geminiApiKey,
          model: (import.meta.env.VITE_GEMINI_MODEL as string | undefined)?.trim() || undefined,
          systemPrompt: SYSTEM_PROMPT,
        })
        return await gemini.respond({ ...request, context })
      } catch (err) {
        console.warn('[RagEngine] Gemini API call failed, falling back to document engine:', err)
      }
    }

    const documentEngine = new DocumentAnswerEngine()
    return documentEngine.respond({ ...request, context })
  }
}