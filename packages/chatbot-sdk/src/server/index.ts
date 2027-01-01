import { GeminiEngine } from '../services/chat/engine/GeminiEngine'
import { OpenAICompatibleEngine } from '../services/chat/engine/OpenAICompatibleEngine'
import type { ChatEngineRequest } from '../services/chat/types'

export interface ChatProxyConfig {
  provider: 'gemini' | 'openai'
  apiKey: string
  model?: string
  baseUrl?: string
  systemPrompt?: string
  allowedOrigins?: string[]
}

const corsHeaders = (origin: string | null, allowed?: string[]): Record<string, string> => {
  const allowOrigin =
    !allowed || allowed.length === 0
      ? '*'
      : origin && allowed.includes(origin)
        ? origin
        : allowed[0]
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  }
}

/**
 * Standard Web Request -> Response proxy handler for Netlify Functions,
 * Next.js App Router, Cloudflare Workers, Deno, and Bun.
 * Keeps LLM API keys strictly on the server.
 */
export const createChatProxyHandler = (config: ChatProxyConfig) => {
  return async (request: Request): Promise<Response> => {
    const origin = request.headers.get('origin')
    const headers = corsHeaders(origin, config.allowedOrigins)

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers })
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...headers, 'Content-Type': 'application/json' },
      })
    }

    if (!config.apiKey?.trim()) {
      return new Response(JSON.stringify({ error: 'Server API key is not configured' }), {
        status: 500,
        headers: { ...headers, 'Content-Type': 'application/json' },
      })
    }

    let body: ChatEngineRequest & { stream?: boolean }
    try {
      body = (await request.json()) as ChatEngineRequest & { stream?: boolean }
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON request body' }), {
        status: 400,
        headers: { ...headers, 'Content-Type': 'application/json' },
      })
    }

    const engine =
      config.provider === 'gemini'
        ? new GeminiEngine({
            apiKey: config.apiKey,
            model: config.model,
            systemPrompt: config.systemPrompt,
          })
        : new OpenAICompatibleEngine({
            apiKey: config.apiKey,
            baseUrl: config.baseUrl,
            model: config.model,
            systemPrompt: config.systemPrompt,
          })

    if (body.stream && engine.respondStream) {
      const encoder = new TextEncoder()
      const stream = new ReadableStream<Uint8Array>({
        async start(controller) {
          try {
            for await (const chunk of engine.respondStream!(body)) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`))
            }
            controller.enqueue(encoder.encode('data: [DONE]\n\n'))
          } catch (err) {
            const message = err instanceof Error ? err.message : 'Stream error'
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ error: message, done: true })}\n\n`),
            )
          } finally {
            controller.close()
          }
        },
      })

      return new Response(stream, {
        status: 200,
        headers: {
          ...headers,
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
        },
      })
    }

    try {
      const result = await engine.respond(body)
      return new Response(JSON.stringify(result), {
        status: 200,
        headers: { ...headers, 'Content-Type': 'application/json' },
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upstream AI error'
      return new Response(JSON.stringify({ error: message }), {
        status: 502,
        headers: { ...headers, 'Content-Type': 'application/json' },
      })
    }
  }
}
