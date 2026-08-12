import { contentRepository } from '../../content/ContentRepository'
import { retrieveDocuments, snippet } from '../retrieval/retrieval'
import { containsBangla } from '../intents/classifier'
import type { ChatEngine, ChatEngineRequest, ChatEngineResponse } from '../types'

const FALLBACK_EN =
  'I could not find an answer to that in Trust Bank\u2019s documents. For accurate help, please call our 24/7 call center at 16201 or 09611016201, or visit the nearest branch.'
const FALLBACK_BN =
  'আপনার প্রশ্নের উত্তর ট্রাস্ট ব্যাংকের নথিতে পাইনি। সঠিক তথ্যের জন্য ২৪/৭ কল সেন্টার ১৬২০১ বা ০৯৬১১০১৬২০১ নম্বরে কল করুন, নয়তো নিকটস্থ শাখায় আসুন।'

const NONE_FOUND_EN =
  'I could not find a document that matches that topic in the current knowledge base. Please check Trust Bank\u2019s website or call 16201 / 09611016201 for help.'
const NONE_FOUND_BN =
  'বর্তমান নলেজ বেসে এ বিষয়ে কোনো নথি খুঁজে পাইনি। সহায়তার জন্য ট্রাস্ট ব্যাংকের ওয়েবসাইট দেখুন বা ১৬২০১ / ০৯৬১১০১৬২০১ কল করুন।'

/**
 * Offline RAG fallback — answers using the single best retrieved document
 * excerpt, with sources. Used when no LLM API key is configured.
 */
export class DocumentAnswerEngine implements ChatEngine {
  async respond(request: ChatEngineRequest): Promise<ChatEngineResponse> {
    const language: ChatEngineResponse['language'] =
      request.language ?? (containsBangla(request.text) ? 'bn' : 'en')

    const docs = contentRepository.published()
    const hits = retrieveDocuments(request.text, docs, 1)
    const sources = hits.map((hit) => ({ title: hit.item.title, url: hit.item.sourceUrl }))

    if (hits.length === 0) {
      return { text: language === 'bn' ? NONE_FOUND_BN : NONE_FOUND_EN, language, sources }
    }

    const top = hits[0]
    const text =
      language === 'bn' && top.item.lang === 'en'
        ? `এ বিষয়ে ট্রাস্ট ব্যাংকের নথি থেকে: ${snippet(top.item.body)}\n\nসোর্স দেখুন:`
        : snippet(top.item.body)
    return { text, language, sources }
  }
}

export { FALLBACK_EN, FALLBACK_BN }