import { createChatProxyHandler } from '@125aritrabasakjoy/chatbot-sdk/server'

const handler = createChatProxyHandler({
  provider: process.env.OPENAI_API_KEY ? 'openai' : 'gemini',
  apiKey: process.env.GEMINI_API_KEY ?? process.env.OPENAI_API_KEY ?? '',
  model: process.env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite',
  systemPrompt:
    'You are a helpful, concise AI assistant. Answer in the user’s language (English, Bangla, or Banglish).',
})

export default handler
