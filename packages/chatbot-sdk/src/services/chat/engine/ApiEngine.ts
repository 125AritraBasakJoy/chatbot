import type { ChatEngine, ChatEngineRequest, ChatEngineResponse } from '../types'

/**
 * Placeholder for the future backend chat API.
 * POSTs `request` to the endpoint and expects a ChatEngineResponse JSON body.
 */
export class ApiEngine implements ChatEngine {
  private readonly endpoint: string

  constructor(endpoint = '/api/chat') {
    this.endpoint = endpoint
  }

  async respond(request: ChatEngineRequest): Promise<ChatEngineResponse> {
    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    })

    if (!response.ok) {
      throw new Error(`Chat API error (${response.status})`)
    }

    return (await response.json()) as ChatEngineResponse
  }
}