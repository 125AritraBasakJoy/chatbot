export type ChatErrorCode =
  | 'AUTH_ERROR'
  | 'RATE_LIMIT'
  | 'TIMEOUT'
  | 'NETWORK_ERROR'
  | 'VALIDATION_ERROR'
  | 'ABORTED'
  | 'API_ERROR'

export class ChatSdkError extends Error {
  readonly code: ChatErrorCode
  readonly status?: number

  constructor(code: ChatErrorCode, message: string, status?: number) {
    super(message)
    this.name = 'ChatSdkError'
    this.code = code
    this.status = status
  }
}
