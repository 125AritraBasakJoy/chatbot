import { ApiEngine } from './engine/ApiEngine'
import { GeminiEngine } from './engine/GeminiEngine'
import { MockEngine } from './engine/MockEngine'
import { RagEngine } from './engine/RagEngine'
import { AuthedEngine } from './engine/AuthedEngine'
import type { ChatEngineRequest, ChatEngineResponse } from './types'

// Engine selection:
// - VITE_CHAT_ENGINE=api   → your future backend (ApiEngine)
// - VITE_CHAT_ENGINE=gemini → plain live Gemini chat (temporary; no RAG)
// - VITE_CHAT_ENGINE=mock  → legacy rule-based MockEngine (offline fallback)
// - otherwise (default)    → Tier 1 RAG (RagEngine) for visitors,
//                            Tier 2 authentic agent (AuthedEngine) for
//                            logged-in customers.
const envMode = (import.meta.env.VITE_CHAT_ENGINE as string | undefined)?.trim()

const isLegacyMode = (): boolean => envMode === 'mock'
const isPlainGeminiMode = (): boolean => envMode === 'gemini'

const geminiEngine = new GeminiEngine()
const apiEngine = new ApiEngine()
const mockEngine = new MockEngine()
const ragEngine = new RagEngine()
const authedEngine = new AuthedEngine()

export const chatService = {
  mode: envMode === 'api' ? 'api' : envMode === 'gemini' ? 'gemini' : envMode === 'mock' ? 'mock' : 'rag',
  isLive: envMode === 'api' || envMode === 'gemini',

  async respond(request: ChatEngineRequest): Promise<ChatEngineResponse> {
    if (envMode === 'api') return apiEngine.respond(request)
    if (isPlainGeminiMode()) return geminiEngine.respond(request)
    if (isLegacyMode()) return mockEngine.respond(request)

    if (request.user) return authedEngine.respond(request)
    return ragEngine.respond(request)
  },
}