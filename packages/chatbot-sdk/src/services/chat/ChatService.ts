import { ApiEngine } from './engine/ApiEngine'
import { GeminiEngine } from './engine/GeminiEngine'
import { MockEngine } from './engine/MockEngine'
import type { ChatEngine, ChatEngineRequest, ChatEngineResponse } from './types'

export interface ChatService {
  mode: string
  isLive: boolean
  respond(request: ChatEngineRequest): Promise<ChatEngineResponse>
}

export interface ChatServiceOptions {
  /** Custom engine — highest priority. Pass your own for per-project logic. */
  engine?: ChatEngine
  /** Built-in engine selection used when no custom `engine` is given. */
  engineMode?: 'mock' | 'api' | 'gemini'
  /** ApiEngine endpoint (engineMode: 'api'). */
  apiUrl?: string
  /** GeminiEngine API key (engineMode: 'gemini'). */
  apiKey?: string
  /** GeminiEngine model (engineMode: 'gemini'). */
  model?: string
  /** Optional system prompt for GeminiEngine. */
  systemPrompt?: string
}

/**
 * Builds the reply service used by the widget. Prefer injecting your own
 * `engine` (your RAG / LLM / backend logic). The built-in modes are convenient
 * defaults for quick experiments.
 */
export const createChatService = (options: ChatServiceOptions = {}): ChatService => {
  if (options.engine) {
    const engine = options.engine
    return { mode: 'custom', isLive: true, respond: (request) => engine.respond(request) }
  }

  if (options.engineMode === 'api') {
    const engine = new ApiEngine(options.apiUrl)
    return { mode: 'api', isLive: true, respond: (request) => engine.respond(request) }
  }

  if (options.engineMode === 'gemini') {
    const engine = new GeminiEngine({
      apiKey: options.apiKey,
      model: options.model,
      systemPrompt: options.systemPrompt,
    })
    const isLive = Boolean(options.apiKey?.trim())
    return { mode: 'gemini', isLive, respond: (request) => engine.respond(request) }
  }

  const engine = new MockEngine()
  return { mode: 'mock', isLive: false, respond: (request) => engine.respond(request) }
}