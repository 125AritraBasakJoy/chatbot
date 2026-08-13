import type { ChatEngine, ChatEngineRequest, ChatEngineResponse } from '@125aritrabasakjoy/chatbot-sdk'
import { RagEngine } from '../services/chat/engine/RagEngine'
import { AuthedEngine } from '../services/chat/engine/AuthedEngine'

/**
 * TBL reply engine: Tier-2 authenticated agent for logged-in customers,
 * Tier-1 grounded RAG assistant for everyone else. Injected into the widget
 * via initChat({ engine }), so the SDK stays generic while all bank-specific
 * logic (content corpus, journeys, secure links) lives here.
 */
export const createTblChatService = (): ChatEngine => {
  const rag = new RagEngine()
  const authed = new AuthedEngine()
  return {
    async respond(request: ChatEngineRequest): Promise<ChatEngineResponse> {
      if (request.user) return authed.respond(request)
      return rag.respond(request)
    },
  }
}