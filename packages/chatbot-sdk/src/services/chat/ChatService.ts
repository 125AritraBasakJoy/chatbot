import { ApiEngine, type ApiEngineConfig } from './engine/ApiEngine'
import { GeminiEngine } from './engine/GeminiEngine'
import { MockEngine } from './engine/MockEngine'
import { OpenAICompatibleEngine } from './engine/OpenAICompatibleEngine'
import { RuleEngine, type ChatRule } from './engine/RuleEngine'
import type {
  ChatEngine,
  ChatEngineRequest,
  ChatEngineResponse,
  ChatEngineStreamChunk,
} from './types'

export interface ChatService {
  mode: string
  isLive: boolean
  respond(request: ChatEngineRequest): Promise<ChatEngineResponse>
  respondStream?(request: ChatEngineRequest): AsyncIterable<ChatEngineStreamChunk>
}

export interface ChatServiceOptions {
  /** Custom engine — highest priority. Pass your own for per-project logic. */
  engine?: ChatEngine
  /** Built-in engine selection used when no custom `engine` is given. */
  engineMode?: 'mock' | 'rules' | 'api' | 'gemini' | 'openai'
  /** ApiEngine endpoint (engineMode: 'api'). */
  apiUrl?: string
  /** Optional headers for ApiEngine or OpenAICompatibleEngine. */
  headers?: ApiEngineConfig['headers']
  /** Optional request timeout in ms for ApiEngine. */
  timeoutMs?: number
  /** Optional retry count for ApiEngine. */
  retries?: number
  /** Base URL for OpenAI-compatible AI providers (engineMode: 'openai'). */
  baseUrl?: string
  /** API key for GeminiEngine or OpenAICompatibleEngine. */
  apiKey?: string
  /** Model name for GeminiEngine or OpenAICompatibleEngine. */
  model?: string
  /** Optional system prompt for AI engines. */
  systemPrompt?: string
  /** Deterministic rules for 'mock' or 'rules' mode (no AI required). */
  rules?: ChatRule[]
}

const wrapEngine = (mode: string, isLive: boolean, engine: ChatEngine): ChatService => ({
  mode,
  isLive,
  respond: (request) => engine.respond(request),
  ...(engine.respondStream
    ? { respondStream: (request) => engine.respondStream!(request) }
    : {}),
})

/**
 * Builds the reply service used by the widget.
 * Supports custom engines, deterministic rules (no AI), REST/SSE backends,
 * Gemini, and any OpenAI-compatible AI provider.
 */
export const createChatService = (options: ChatServiceOptions = {}): ChatService => {
  if (options.engine) {
    return wrapEngine('custom', true, options.engine)
  }

  if (options.engineMode === 'api') {
    const engine = new ApiEngine({
      endpoint: options.apiUrl,
      headers: options.headers,
      timeoutMs: options.timeoutMs,
      retries: options.retries,
    })
    return wrapEngine('api', true, engine)
  }

  if (options.engineMode === 'gemini') {
    const engine = new GeminiEngine({
      apiKey: options.apiKey,
      model: options.model,
      systemPrompt: options.systemPrompt,
    })
    const isLive = Boolean(options.apiKey?.trim())
    return wrapEngine('gemini', isLive, engine)
  }

  if (options.engineMode === 'openai') {
    const staticHeaders =
      typeof options.headers === 'function' ? undefined : options.headers
    const engine = new OpenAICompatibleEngine({
      baseUrl: options.baseUrl,
      apiKey: options.apiKey,
      model: options.model,
      systemPrompt: options.systemPrompt,
      headers: staticHeaders,
    })
    const isLive = Boolean(options.apiKey?.trim() || options.baseUrl?.trim())
    return wrapEngine('openai', isLive, engine)
  }

  if (options.engineMode === 'rules') {
    const engine = new RuleEngine({ rules: options.rules ?? [] })
    return wrapEngine('rules', true, engine)
  }

  const engine = new MockEngine({ rules: options.rules })
  return wrapEngine('mock', false, engine)
}
