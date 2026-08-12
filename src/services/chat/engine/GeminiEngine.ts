import { containsBangla } from '../intents/classifier'
import { SYSTEM_PROMPT } from './geminiPrompt'
import type { ChatEngine, ChatEngineRequest, ChatEngineResponse, ChatTurn } from '../types'

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta'
const MAX_INLINE_BYTES = 10 * 1024 * 1024
const MAX_HISTORY_TURNS = 12

interface GeminiPart {
  text?: string
  inlineData?: { mimeType: string; data: string }
}

interface GeminiContent {
  role?: string
  parts: GeminiPart[]
}

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[]
  error?: { message?: string }
}

const contentForTurn = (turn: ChatTurn): GeminiContent => ({
  role: turn.role,
  parts: turn.text ? [{ text: turn.text }] : [],
})

const contentType = (mimeType: string): string =>
  mimeType || 'application/octet-stream'

const contextParts = (
  text: string,
  attachments: ChatEngineRequest['attachments'],
): GeminiPart[] => {
  const parts: GeminiPart[] = []
  if (text) parts.push({ text })

  for (const attachment of attachments ?? []) {
    if (!attachment.dataUrl || attachment.size > MAX_INLINE_BYTES) continue
    const data = attachment.dataUrl.split(',')[1]
    if (!data) continue
    parts.push({ inlineData: { mimeType: contentType(attachment.type), data } })
  }

  return parts
}

const buildContents = (request: ChatEngineRequest): GeminiContent[] => {
  const contents: GeminiContent[] = (request.history ?? [])
    .slice(-MAX_HISTORY_TURNS)
    .filter((turn) => Boolean(turn.text.trim()))
    .map(contentForTurn)

  contents.push({ role: 'user', parts: contextParts(request.text, request.attachments) })
  return contents
}

const detectLanguageHint = (text: string): ChatEngineResponse['language'] =>
  containsBangla(text) ? 'bn' : 'en'

const languageInstruction = (language?: ChatEngineRequest['language']): string =>
  language === 'bn'
    ? 'The customer selected Bangla. Reply only in Bangla (Bengali script, Unicode).'
    : 'The customer selected English. Reply only in English.'

const groundingInstruction = (request: ChatEngineRequest): string => {
  const chunks = request.context?.chunks ?? []
  if (chunks.length === 0) return ''
  const excerpts = chunks
    .map(
      (c, i) =>
        `[${i + 1}] Title: ${c.title}\nSource: ${c.sourceUrl}\nExcerpt: ${c.body}`,
    )
    .join('\n\n')
  return `You are in grounded-answer mode. Use ONLY the document excerpts below to answer.\n` +
    `- Answer strictly from the excerpts; if the excerpts do not contain the answer, say you are not sure and suggest the call center (16201 / 09611016201) or a branch.\n` +
    `- Never invent rates, fees, limits or promises.\n` +
    `- At the very end of your reply, list the sources you used on separate lines, formatted exactly as: Source: <url>\n\n` +
    `DOCUMENT EXCERPTS:\n${excerpts}`
}

/**
 * Live answer engine powered by Google's Gemini API.
 * Supports plain chat (no context) and grounded RAG answers (context present).
 * Temporary integration — when a real backend/own model is ready, stop setting
 * VITE_GEMINI_API_KEY (or switch VITE_CHAT_ENGINE=api) and remove this file.
 */
export class GeminiEngine implements ChatEngine {
  private readonly apiKey: string
  private readonly model: string

  constructor() {
    this.apiKey = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim() ?? ''
    this.model = (import.meta.env.VITE_GEMINI_MODEL as string | undefined) ?? 'gemini-3.6-flash'
  }

  private get isConfigured(): boolean {
    return this.apiKey.length > 0
  }

  async respond(request: ChatEngineRequest): Promise<ChatEngineResponse> {
    if (!this.isConfigured) {
      throw new Error(
        'Gemini API key is not configured. Add VITE_GEMINI_API_KEY to your .env file.',
      )
    }

    const systemParts = [SYSTEM_PROMPT, languageInstruction(request.language)]
    const grounded = groundingInstruction(request)
    if (grounded) systemParts.push(grounded)
    const combinedSystemPrompt = systemParts.join('\n\n')

    // Try 1: Modern Gemini Interactions API
    try {
      const modelName = this.model.startsWith('models/') ? this.model : `models/${this.model}`
      const userPrompt = `${combinedSystemPrompt}\n\nUser query: ${request.text}`

      const interactionRes = await fetch(`${API_BASE}/interactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': this.apiKey,
        },
        body: JSON.stringify({
          model: modelName,
          input: userPrompt,
        }),
      })

      if (interactionRes.ok) {
        const interactionData = await interactionRes.json()
        const textStep = interactionData.steps?.find((step: any) => step.type === 'model_output')
        const replyText = textStep?.content?.[0]?.text?.trim()
        if (replyText) {
          return {
            text: replyText,
            language: request.language ?? detectLanguageHint(request.text),
            sources: (request.context?.chunks ?? []).map((chunk) => ({
              title: chunk.title,
              url: chunk.sourceUrl,
            })),
          }
        }
      }
    } catch {
      // Fall back to generateContent below
    }

    // Try 2: Legacy generateContent API
    const endpoint = `${API_BASE}/models/${this.model}:generateContent`

    let data: GeminiResponse
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': this.apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: systemParts.map((text) => ({ text })),
          },
          contents: buildContents(request),
          generationConfig: { temperature: 0.4, maxOutputTokens: 1024 },
        }),
      })

      if (!response.ok) {
        const detail = await response.text()
        throw new Error(`Gemini API error (${response.status}): ${detail.slice(0, 200)}`)
      }

      data = (await response.json()) as GeminiResponse
    } catch (error) {
      if (error instanceof Error && error.message.startsWith('Gemini API error')) throw error
      throw new Error('Network error while contacting the Gemini API.')
    }

    if (data.error?.message) {
      throw new Error(`Gemini API error: ${data.error.message}`)
    }

    const text = data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? '')
      .join('')
      .trim()

    if (!text) {
      throw new Error('Gemini returned an empty response.')
    }

    return {
      text,
      language: request.language ?? detectLanguageHint(request.text),
      sources: (request.context?.chunks ?? []).map((chunk) => ({
        title: chunk.title,
        url: chunk.sourceUrl,
      })),
    }
  }
}

export const isGeminiConfigured = (): boolean =>
  Boolean((import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim())