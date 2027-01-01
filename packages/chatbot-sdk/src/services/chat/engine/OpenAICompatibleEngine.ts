import type {
  ChatEngine,
  ChatEngineRequest,
  ChatEngineResponse,
  ChatEngineStreamChunk,
} from '../types'

export interface OpenAICompatibleConfig {
  /** Base URL (e.g. 'https://api.openai.com/v1', 'https://api.groq.com/openai/v1', 'http://localhost:11434/v1'). */
  baseUrl?: string
  apiKey?: string
  model?: string
  systemPrompt?: string
  headers?: Record<string, string>
  temperature?: number
  maxTokens?: number
}

const DEFAULT_BASE_URL = 'https://api.openai.com/v1'
const DEFAULT_MODEL = 'gpt-4o-mini'
const DEFAULT_SYSTEM_PROMPT =
  'You are a helpful, concise customer-support assistant. Answer clearly in the user’s language.'

interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

const buildMessages = (
  request: ChatEngineRequest,
  systemPrompt: string,
): OpenAIMessage[] => {
  const messages: OpenAIMessage[] = [{ role: 'system', content: systemPrompt }]

  if (request.context?.chunks.length) {
    const contextText = request.context.chunks
      .map((c, i) => `[${i + 1}] ${c.title} (${c.sourceUrl}): ${c.body}`)
      .join('\n\n')
    messages.push({
      role: 'system',
      content: `Use the following reference context to answer accurately:\n\n${contextText}`,
    })
  }

  for (const turn of (request.history ?? []).slice(-12)) {
    if (!turn.text.trim()) continue
    messages.push({
      role: turn.role === 'model' ? 'assistant' : 'user',
      content: turn.text,
    })
  }

  messages.push({ role: 'user', content: request.text })
  return messages
}

/**
 * Connects any OpenAI-compatible AI provider (OpenAI, Groq, OpenRouter,
 * Together, Mistral, Ollama, vLLM, etc.). Supports both standard and streaming responses.
 */
export class OpenAICompatibleEngine implements ChatEngine {
  private readonly config: OpenAICompatibleConfig

  constructor(config: OpenAICompatibleConfig = {}) {
    this.config = config
  }

  private get endpoint(): string {
    const base = (this.config.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '')
    return `${base}/chat/completions`
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(this.config.headers ?? {}),
    }
    if (this.config.apiKey?.trim()) {
      headers.Authorization = `Bearer ${this.config.apiKey.trim()}`
    }
    return headers
  }

  async respond(request: ChatEngineRequest): Promise<ChatEngineResponse> {
    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        model: this.config.model ?? DEFAULT_MODEL,
        messages: buildMessages(request, this.config.systemPrompt ?? DEFAULT_SYSTEM_PROMPT),
        temperature: this.config.temperature ?? 0.4,
        max_tokens: this.config.maxTokens ?? 1024,
        stream: false,
      }),
    })

    if (!response.ok) {
      const detail = await response.text()
      throw new Error(`AI API error (${response.status}): ${detail.slice(0, 200)}`)
    }

    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[]
    }
    const text = data.choices?.[0]?.message?.content?.trim()
    if (!text) {
      throw new Error('AI API returned an empty response.')
    }

    return {
      text,
      language: request.language ?? 'en',
      sources: (request.context?.chunks ?? []).map((chunk) => ({
        title: chunk.title,
        url: chunk.sourceUrl,
      })),
    }
  }

  async *respondStream(request: ChatEngineRequest): AsyncIterable<ChatEngineStreamChunk> {
    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        model: this.config.model ?? DEFAULT_MODEL,
        messages: buildMessages(request, this.config.systemPrompt ?? DEFAULT_SYSTEM_PROMPT),
        temperature: this.config.temperature ?? 0.4,
        max_tokens: this.config.maxTokens ?? 1024,
        stream: true,
      }),
    })

    if (!response.ok || !response.body) {
      const detail = await response.text()
      throw new Error(`AI API error (${response.status}): ${detail.slice(0, 200)}`)
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { value, done } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''

      for (const rawLine of lines) {
        const line = rawLine.trim()
        if (!line.startsWith('data:')) continue
        const payload = line.slice(5).trim()
        if (payload === '[DONE]') {
          yield {
            done: true,
            language: request.language ?? 'en',
            sources: (request.context?.chunks ?? []).map((chunk) => ({
              title: chunk.title,
              url: chunk.sourceUrl,
            })),
          }
          return
        }
        try {
          const parsed = JSON.parse(payload) as {
            choices?: { delta?: { content?: string } }[]
          }
          const delta = parsed.choices?.[0]?.delta?.content
          if (delta) {
            yield { textDelta: delta, language: request.language ?? 'en' }
          }
        } catch {
          // Ignore malformed SSE chunks
        }
      }
    }

    yield { done: true, language: request.language ?? 'en' }
  }
}
