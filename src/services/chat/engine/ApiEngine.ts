import type { ChatEngine, ChatEngineRequest, ChatEngineResponse } from '../types'

/**
 * Placeholder for the future backend chat API.
 * When the API is ready, implement by POSTing `request` to the endpoint.
 * Enable via env: VITE_CHAT_ENGINE=api
 */
export class ApiEngine implements ChatEngine {
  private readonly endpoint: string

  constructor() {
    this.endpoint = (import.meta.env.VITE_CHAT_API_URL as string | undefined) || '/api/chat'
  }

  async respond(_request: ChatEngineRequest): Promise<ChatEngineResponse> {
    // Not implemented yet — swap in the real fetch here.
    throw new Error(`ApiEngine is a stub (would POST to ${this.endpoint})`)
  }
}