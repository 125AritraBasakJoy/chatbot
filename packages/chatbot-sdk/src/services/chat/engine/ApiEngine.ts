import type {
  ChatEngine,
  ChatEngineRequest,
  ChatEngineResponse,
  ChatEngineStreamChunk,
} from '../types'

export interface ApiEngineConfig {
  endpoint?: string
  headers?:
    | Record<string, string>
    | (() => Record<string, string> | Promise<Record<string, string>>)
  timeoutMs?: number
  retries?: number
}

/**
 * Production backend chat API engine.
 * POSTs `request` to `endpoint` with configurable auth headers, timeouts, and retries.
 */
export class ApiEngine implements ChatEngine {
  private readonly endpoint: string
  private readonly headersProvider?: ApiEngineConfig['headers']
  private readonly timeoutMs: number
  private readonly retries: number

  constructor(configOrEndpoint: string | ApiEngineConfig = '/api/chat') {
    if (typeof configOrEndpoint === 'string') {
      this.endpoint = configOrEndpoint
      this.timeoutMs = 30000
      this.retries = 0
    } else {
      this.endpoint = configOrEndpoint.endpoint ?? '/api/chat'
      this.headersProvider = configOrEndpoint.headers
      this.timeoutMs = configOrEndpoint.timeoutMs ?? 30000
      this.retries = configOrEndpoint.retries ?? 0
    }
  }

  private async resolveHeaders(): Promise<Record<string, string>> {
    const dynamic =
      typeof this.headersProvider === 'function'
        ? await this.headersProvider()
        : (this.headersProvider ?? {})
    return {
      'Content-Type': 'application/json',
      ...dynamic,
    }
  }

  private async fetchWithTimeout(body: string): Promise<Response> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), this.timeoutMs)
    try {
      const headers = await this.resolveHeaders()
      return await fetch(this.endpoint, {
        method: 'POST',
        headers,
        body,
        signal: controller.signal,
      })
    } finally {
      clearTimeout(timer)
    }
  }

  async respond(request: ChatEngineRequest): Promise<ChatEngineResponse> {
    const body = JSON.stringify(request)
    let lastError: unknown

    for (let attempt = 0; attempt <= this.retries; attempt++) {
      try {
        const response = await this.fetchWithTimeout(body)
        if (!response.ok) {
          throw new Error(`Chat API error (${response.status})`)
        }
        return (await response.json()) as ChatEngineResponse
      } catch (error) {
        lastError = error
      }
    }

    throw lastError instanceof Error ? lastError : new Error('Chat API request failed')
  }

  async *respondStream(request: ChatEngineRequest): AsyncIterable<ChatEngineStreamChunk> {
    const response = await this.fetchWithTimeout(JSON.stringify({ ...request, stream: true }))
    if (!response.ok) {
      throw new Error(`Chat API error (${response.status})`)
    }

    const contentType = response.headers.get('content-type') ?? ''
    if (!contentType.includes('text/event-stream') || !response.body) {
      const data = (await response.json()) as ChatEngineResponse
      yield {
        textDelta: data.text,
        actions: data.actions,
        cards: data.cards,
        sources: data.sources,
        language: data.language,
        done: true,
      }
      return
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
          yield { done: true }
          return
        }
        try {
          yield JSON.parse(payload) as ChatEngineStreamChunk
        } catch {
          // Ignore malformed SSE chunks
        }
      }
    }

    yield { done: true }
  }
}
