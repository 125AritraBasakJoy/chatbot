import { afterEach, describe, expect, it, vi } from 'vitest'
import { createChatService } from '../services/chat/ChatService'
import { MockEngine } from '../services/chat/engine/MockEngine'
import { RuleEngine } from '../services/chat/engine/RuleEngine'
import { ApiEngine } from '../services/chat/engine/ApiEngine'
import { GeminiEngine } from '../services/chat/engine/GeminiEngine'
import { OpenAICompatibleEngine } from '../services/chat/engine/OpenAICompatibleEngine'

const makeSseStream = (chunks: string[]) => {
  const encoder = new TextEncoder()
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const c of chunks) {
        controller.enqueue(encoder.encode(c))
      }
      controller.close()
    },
  })
}

describe('Chat engines & ChatService', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('RuleEngine matches regex, keywords, functions, and fallback', async () => {
    const engine = new RuleEngine({
      rules: [
        {
          id: 'sales',
          match: /last month sales/i,
          handle: () => ({ text: 'Revenue: $48,920', language: 'en' }),
        },
        {
          id: 'orders',
          match: ['order'],
          handle: () => ({ text: 'Order #1042 shipped', language: 'en' }),
        },
        {
          id: 'vip',
          match: (req) => req.user?.role === 'admin',
          handle: () => ({ text: 'Admin view', language: 'en' }),
        },
      ],
    })

    expect((await engine.respond({ text: 'last month sales', hasAttachments: false, attachmentNames: [] })).text).toBe('Revenue: $48,920')
    expect((await engine.respond({ text: 'check order', hasAttachments: false, attachmentNames: [] })).text).toBe('Order #1042 shipped')
    expect((await engine.respond({ text: 'hi', hasAttachments: false, attachmentNames: [], user: { username: 'a', role: 'admin' } })).text).toBe('Admin view')
    expect((await engine.respond({ text: 'unknown', hasAttachments: false, attachmentNames: [], language: 'bn' })).text).toContain('দুঃখিত')

    const customFallbackEngine = new RuleEngine({
      rules: [],
      fallback: () => ({ text: 'Custom fallback', language: 'en' }),
    })
    expect((await customFallbackEngine.respond({ text: 'x', hasAttachments: false, attachmentNames: [] })).text).toBe('Custom fallback')
  })

  it('MockEngine supports rules, custom intents, handlers, and attachments', async () => {
    const engine = new MockEngine({
      rules: [
        {
          id: 'sales',
          match: ['last month sell'],
          handle: () => ({ text: 'Sales: $12,000', language: 'en' }),
        },
      ],
      intents: {
        en: [
          {
            id: 'custom',
            keywords: ['custom'],
            replies: [],
            handler: () => ({ text: 'Handled dynamically', language: 'en' }),
          },
        ],
      },
      fallbackReplies: { en: ['Custom fallback'] },
    })

    expect((await engine.respond({ text: 'last month sell', hasAttachments: false, attachmentNames: [] })).text).toBe('Sales: $12,000')
    expect((await engine.respond({ text: 'custom', hasAttachments: false, attachmentNames: [] })).text).toBe('Handled dynamically')
    expect((await engine.respond({ text: 'other', hasAttachments: false, attachmentNames: [] })).text).toBe('Custom fallback')
    expect((await engine.respond({ text: 'unmatched', hasAttachments: false, attachmentNames: [], language: 'bn' })).text).toContain('ধন্যবাদ')

    const basic = new MockEngine()
    const withAtt = await basic.respond({ text: 'hi', hasAttachments: true, attachmentNames: ['a.png'], language: 'en' })
    expect(withAtt.text).toContain('received your attachment')
    const bnAtt = await basic.respond({ text: '', hasAttachments: true, attachmentNames: ['a.png'], language: 'bn' })
    expect(bnAtt.text).toContain('ফাইলটি পেয়েছি')
  })

  it('ApiEngine handles respond, retries, headers, errors, and SSE/JSON streams', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    fetchMock
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ text: 'ok', language: 'en' }),
      })

    const api = new ApiEngine({
      endpoint: '/api/chat',
      headers: async () => ({ Authorization: 'Bearer tok' }),
      retries: 1,
      timeoutMs: 5000,
    })
    const res = await api.respond({ text: 'hi', hasAttachments: false, attachmentNames: [] })
    expect(res.text).toBe('ok')

    fetchMock.mockResolvedValueOnce({ ok: false, status: 500 })
    const simpleApi = new ApiEngine('/api/chat')
    await expect(
      simpleApi.respond({ text: 'hi', hasAttachments: false, attachmentNames: [] }),
    ).rejects.toThrow('Chat API error (500)')

    // JSON fallback stream
    fetchMock.mockResolvedValueOnce({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ text: 'single', language: 'en' }),
    })
    const chunks1 = []
    for await (const c of simpleApi.respondStream({ text: 'hi', hasAttachments: false, attachmentNames: [] })) {
      chunks1.push(c)
    }
    expect(chunks1[0].textDelta).toBe('single')

    // SSE stream
    fetchMock.mockResolvedValueOnce({
      ok: true,
      headers: new Headers({ 'content-type': 'text/event-stream' }),
      body: makeSseStream([
        'data: {"textDelta":"Hel"}\n\n',
        'data: bad-json\n',
        'data: {"textDelta":"lo"}\n',
        'data: [DONE]\n',
      ]),
    })
    const chunks2 = []
    for await (const c of simpleApi.respondStream({ text: 'hi', hasAttachments: false, attachmentNames: [] })) {
      chunks2.push(c)
    }
    expect(chunks2.map((c) => c.textDelta ?? '').join('')).toBe('Hello')

    fetchMock.mockResolvedValueOnce({ ok: false, status: 502 })
    await expect(
      (async () => {
        for await (const c of simpleApi.respondStream({ text: 'hi', hasAttachments: false, attachmentNames: [] })) {
          void c
        }
      })(),
    ).rejects.toThrow('Chat API error (502)')
  })

  it('OpenAICompatibleEngine handles respond, errors, and streaming', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const engine = new OpenAICompatibleEngine({
      baseUrl: 'https://api.openai.com/v1/',
      apiKey: 'sk-test',
      model: 'gpt-4o-mini',
    })

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ choices: [{ message: { content: 'AI reply' } }] }),
    })
    const res = await engine.respond({
      text: 'hi',
      hasAttachments: false,
      attachmentNames: [],
      history: [{ role: 'user', text: 'prev' }, { role: 'model', text: 'ok' }, { role: 'user', text: ' ' }],
      context: { chunks: [{ title: 'Doc', body: 'Body', sourceUrl: 'https://example.com' }] },
    })
    expect(res.text).toBe('AI reply')

    fetchMock.mockResolvedValueOnce({ ok: false, status: 401, text: async () => 'Unauthorized' })
    await expect(engine.respond({ text: 'hi', hasAttachments: false, attachmentNames: [] })).rejects.toThrow('AI API error (401)')

    fetchMock.mockResolvedValueOnce({ ok: true, json: async () => ({ choices: [] }) })
    await expect(engine.respond({ text: 'hi', hasAttachments: false, attachmentNames: [] })).rejects.toThrow('empty response')

    fetchMock.mockResolvedValueOnce({
      ok: true,
      body: makeSseStream([
        'data: {"choices":[{"delta":{"content":"Hi "}}]}\n',
        'data: {bad}\n',
        'data: {"choices":[{"delta":{"content":"there"}}]}\n',
        'data: [DONE]\n',
      ]),
    })
    const deltas: string[] = []
    for await (const c of engine.respondStream({ text: 'hi', hasAttachments: false, attachmentNames: [] })) {
      if (c.textDelta) deltas.push(c.textDelta)
    }
    expect(deltas.join('')).toBe('Hi there')

    fetchMock.mockResolvedValueOnce({ ok: false, status: 500, text: async () => 'Err' })
    await expect(
      (async () => {
        for await (const c of engine.respondStream({ text: 'hi', hasAttachments: false, attachmentNames: [] })) {
          void c
        }
      })(),
    ).rejects.toThrow('AI API error (500)')
  })

  it('GeminiEngine handles unconfigured, Interactions API, generateContent fallback, and errors', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const unconfigured = new GeminiEngine()
    await expect(
      unconfigured.respond({ text: 'hi', hasAttachments: false, attachmentNames: [] }),
    ).rejects.toThrow('not configured')

    const gemini = new GeminiEngine({ apiKey: 'g-key', model: 'gemini-2.5-flash' })

    // Interactions API success
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ steps: [{ type: 'model_output', content: [{ text: 'Gemini interaction' }] }] }),
    })
    const r1 = await gemini.respond({
      text: 'hi',
      hasAttachments: false,
      attachmentNames: [],
      context: { chunks: [{ title: 'T', body: 'B', sourceUrl: 'https://x.com' }] },
    })
    expect(r1.text).toBe('Gemini interaction')

    // Fallback to generateContent
    fetchMock
      .mockRejectedValueOnce(new Error('no interactions'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ candidates: [{ content: { parts: [{ text: 'Fallback reply' }] } }] }),
      })
    const r2 = await gemini.respond({
      text: 'hi',
      hasAttachments: true,
      attachmentNames: ['img.png'],
      attachments: [{ id: '1', name: 'img.png', type: 'image/png', size: 10, dataUrl: 'data:image/png;base64,AAAA' }],
      history: [{ role: 'user', text: 'prev' }],
      language: 'bn',
    })
    expect(r2.text).toBe('Fallback reply')

    // Error handling
    fetchMock
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({ ok: false, status: 403, text: async () => 'Forbidden' })
    await expect(gemini.respond({ text: 'hi', hasAttachments: false, attachmentNames: [] })).rejects.toThrow('Gemini API error (403)')
  })

  it('createChatService selects all modes properly', async () => {
    expect(createChatService().mode).toBe('mock')
    expect(createChatService({ engineMode: 'rules', rules: [] }).mode).toBe('rules')
    expect(createChatService({ engineMode: 'api', apiUrl: '/api' }).mode).toBe('api')
    expect(createChatService({ engineMode: 'gemini', apiKey: 'k' }).isLive).toBe(true)
    expect(createChatService({ engineMode: 'gemini' }).isLive).toBe(false)
    expect(createChatService({ engineMode: 'openai', apiKey: 'k', headers: () => ({ X: '1' }) }).mode).toBe('openai')
    const custom = createChatService({
      engine: { respond: async () => ({ text: 'hi', language: 'en' }) },
    })
    expect(custom.mode).toBe('custom')
    expect((await custom.respond({ text: 'x', hasAttachments: false, attachmentNames: [] })).text).toBe('hi')
  })
})
